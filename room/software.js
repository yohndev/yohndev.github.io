import {AdditiveBlending,BackSide,FrontSide,Matrix4} from './vendor/three.core.min.js';

// Canvas fallback for machines without a working WebGL context. Keep the
// same geometry, baked lighting, camera and hit tests. Cap moving frames,
// then resolve at higher detail when idle.
const textures=new WeakMap();
function pixels(map){
  const prev=textures.get(map);
  if(prev?.version===map.version)return prev;
  let source=map.image;
  if(!source.getContext){
    const copy=document.createElement('canvas');
    copy.width=source.width;copy.height=source.height;
    copy.getContext('2d').drawImage(source,0,0);
    source=copy;
  }
  const {width,height}=source;
  const data=source.getContext('2d').getImageData(0,0,width,height).data;
  const tex={data,width,height,version:map.version};
  textures.set(map,tex);
  return tex;
}
const srgb=Float32Array.from({length:4097},(_,i)=>Math.pow(i/1024,1/2.2));
function encode(v){return srgb[Math.min(4096,Math.max(0,Math.round(v*1024)))]}

export function softwareRenderer(canvas){
  const ctx=canvas.getContext('2d');
  const projection=new Matrix4(),matrix=new Matrix4();
  let width,height,depth,image,vertices=new Float32Array(0);
  // Use small, filtered highlights for the fallback. The separate held photo
  // and the HTML desktop never pass through this composite.
  const highlights=document.createElement('canvas'),halo=document.createElement('canvas');
  function bloom(){
    const w=Math.ceil(width/5),h=Math.ceil(height/5);
    if(highlights.width!==w||highlights.height!==h){
      highlights.width=halo.width=w;highlights.height=halo.height=h;
    }
    const mask=highlights.getContext('2d'),blur=halo.getContext('2d');
    if(!('filter' in blur))return;
    mask.filter='brightness(72%) contrast(295%)';
    mask.drawImage(canvas,0,0,w,h);
    blur.filter='blur(3px)';
    blur.clearRect(0,0,w,h);
    blur.drawImage(highlights,0,0);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=.25;
    ctx.drawImage(halo,0,0,width,height);
    ctx.restore();
  }
  function draw(mesh){
    const {material:m,geometry:g}=mesh;
    const {position,uv,color}=g.attributes;
    const idx=g.index?.array,tex=m.map&&pixels(m.map);
    const tint=m.color,add=m.blending===AdditiveBlending;
    const output=image.data;
    matrix.multiplyMatrices(projection,mesh.matrixWorld);
    const a=matrix.elements;
    if(vertices.length<position.count*8)vertices=new Float32Array(position.count*8);
    const v=vertices;
    for(let i=0,k=0;i<position.count;i++,k+=8){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      const q=1/(a[3]*x+a[7]*y+a[11]*z+a[15]);
      v[k]=(1+q*(a[0]*x+a[4]*y+a[8]*z+a[12]))*.5*width;
      v[k+1]=(1-q*(a[1]*x+a[5]*y+a[9]*z+a[13]))*.5*height;
      v[k+2]=q;
      if(tex){
        v[k+3]=uv.getX(i)*q*tex.width;
        v[k+4]=(1-uv.getY(i))*q*tex.height;
      }
      v[k+5]=encode(tint.r*(color?color.getX(i):1));
      v[k+6]=encode(tint.g*(color?color.getY(i):1));
      v[k+7]=encode(tint.b*(color?color.getZ(i):1));
    }
    const count=idx?idx.length:position.count;
    for(let i=0;i<count;i+=3){
      const A=8*(idx?idx[i]:i),B=8*(idx?idx[i+1]:i+1),C=8*(idx?idx[i+2]:i+2);
      const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1];
      const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if(Math.abs(det)<1e-6||(m.side===FrontSide&&det>0)||(m.side===BackSide&&det<0))continue;
      // Samples are taken at (x+.5,y+.5). Skip subpixel details that cover no sample center.
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
      if(x1<x0)continue;
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
      if(y1<y0)continue;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const s=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det;
        if(s<0)continue;
        const t=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,u=1-s-t;
        if(t<0||u<0)continue;
        const q=s*v[A+2]+t*v[B+2]+u*v[C+2],p=y*width+x;
        if(q<depth[p])continue;
        let alpha=m.opacity,j=0;
        if(tex){
          const tx=(s*v[A+3]+t*v[B+3]+u*v[C+3])/q;
          const ty=(s*v[A+4]+t*v[B+4]+u*v[C+4])/q;
          j=4*(Math.min(tex.width-1,Math.max(0,tx|0))+tex.width*Math.min(tex.height-1,Math.max(0,ty|0)));
          alpha*=tex.data[j+3]/255;
        }
        if(alpha<m.alphaTest||alpha===0)continue;
        if(m.depthWrite)depth[p]=q;
        for(let ch=0;ch<3;ch++){
          const light=s*v[A+5+ch]+t*v[B+5+ch]+u*v[C+5+ch];
          output[p*4+ch]=output[p*4+ch]*(add?1:1-alpha)+alpha*light*(tex?tex.data[j+ch]:255);
        }
        output[p*4+3]=255;
      }
    }
  }
  return (scene,camera,w,h,moving)=>{
    const ratio=Math.min(1.4,Math.sqrt((moving?200000:1550000)/(w*h)));
    const nextW=Math.max(1,Math.round(w*ratio)),nextH=Math.max(1,Math.round(h*ratio));
    if(width!==nextW||height!==nextH){
      canvas.width=width=nextW;canvas.height=height=nextH;
      depth=new Float32Array(width*height);image=ctx.createImageData(width,height);
    }
    depth.fill(0);image.data.fill(0);
    scene.updateMatrixWorld(true);
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const overlay=[];
    scene.traverseVisible(o=>{
      if(!o.isMesh)return;
      if(o.material.transparent)overlay.push(o);else draw(o);
    });
    for(const o of overlay)draw(o);
    ctx.putImageData(image,0,0);
    if(scene.background)bloom();
  };
}
