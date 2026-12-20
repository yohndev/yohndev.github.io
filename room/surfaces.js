import {mug,robot,clock,radio,mouse,lamp,bulbPosition,shelf} from './layout.js';
import { CanvasTexture, SRGBColorSpace } from './vendor/three.core.min.js';

export function randomStream(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export function paint(w,h,draw) {
  const canvas = document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d');
  draw(c,w,h);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// One strip shared by the prints, with torn ends and a faint paper grain.
export function maskingTape(){
  return paint(192,56,(c,w,h)=>{
    const rng=randomStream(294);
    const edge=c.createLinearGradient(0,0,0,h);
    edge.addColorStop(0,'#ffffff');edge.addColorStop(.1,'#f9f7eb');
    edge.addColorStop(.88,'#ede9db');edge.addColorStop(1,'#b8aa99');
    c.fillStyle=edge;
    for(let y=0;y<h;y++){
      const cut=(y%4)*1.2;
      c.fillRect(cut+2*rng(),y,w-5-3*rng(),1);
    }
    tooth(c,w,h,22,rng);
  });
}

// Soft pools and contact shadows in surface space so they stay anchored during a dolly.
function pool(c,x,y,rx,ry,color,angle=0) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
}
function tooth(c,w,h,amount,rng) {
  const buffer=c.getImageData(0,0,w,h),data=buffer.data;
  for(let i=0;i<data.length;i+=4){
    const delta=(rng()-.5)*amount;
    for(let j=0;j<3;j++) data[i+j]+=delta;
  }
  c.putImageData(buffer,0,0);
}

// One monochrome texture block gives plaster its pores and fine sanding marks.
// Reusing the same seed keeps the grain stationary when the lamp changes.
function patina(c,w,h,seed,octaves){
  const rng=randomStream(seed), layer=document.createElement('canvas');
  c.save();c.globalCompositeOperation='soft-light';
  for(const [width,height,opacity] of octaves){
    layer.width=width;layer.height=height;
    const ctx=layer.getContext('2d'),img=ctx.createImageData(width,height);
    for(let i=0;i<img.data.length;i+=4){
      img.data[i]=img.data[i+1]=img.data[i+2]=rng()*255;
      img.data[i+3]=255;
    }
    ctx.putImageData(img,0,0);
    c.globalAlpha=opacity;c.drawImage(layer,0,0,w,h);
  }
  c.restore();
}

export function wall(lit=true) {
  return paint(1536,768,(c,pw,ph)=>{
    const w=2048,h=1024;
    c.scale(pw/w,ph/h);
    const wash=c.createLinearGradient(0,480,0,h);
    wash.addColorStop(0,lit?'#523832':'#272736');wash.addColorStop(.68,lit?'#906045':'#555061');
    wash.addColorStop(1,lit?'#80533c':'#453d47');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    pool(c,694,710,498,403,lit?'#f6cba245':'#82b6ef68');
    pool(c,612,886,239,265,'#211b2178');
    // Foliage shadows belong to the permanent window wash.
    for(const [x,y,angle] of [[481,821,-.64],[524,777,.51],[591,762,-.83],
      [564,843,.57],[643,815,-.62],[684,852,.72],[623,879,-.38]]){
      pool(c,x,y,83,37,'#18223a69',angle);
    }
    if(lit){
      // Amber spill and a smaller diffuse highlight below the shade.
      c.save();c.translate((bulbPosition[0]-.721)*2048/4.8,(.438-bulbPosition[1])*1024/2.4);
      pool(c,1319,829,530,425,'#ffaf65bb');
      pool(c,1390,900,308,256,'#ffc173d2');
      pool(c,1388,911,180,154,'#fff2afe5');
      c.restore();
    }
    pool(c,975,935,360,252,'#281814ad');
    const seam=c.createLinearGradient(0,940,0,h);
    seam.addColorStop(0,'#26171200');seam.addColorStop(.73,'#26171230');
    seam.addColorStop(1,'#160c09b8');c.fillStyle=seam;c.fillRect(0,940,w,h-940);
    patina(c,w,h,310,[[55,29,.064],[246,145,.066],[967,503,.098]]);
    tooth(c,pw,ph,9,randomStream(516));
  });
}

// Bands of early and late growth bend around the same grain lines.
// Generate the fibers once at a smaller resolution for both lighting states.
let fibers;
function walnutGrain(){
  if(fibers)return fibers;
  fibers=document.createElement('canvas');
  const w=fibers.width=1024,h=fibers.height=640;
  const ctx=fibers.getContext('2d'),img=ctx.createImageData(w,h),rng=randomStream(43);
  const rings=new Float32Array(2048);
  for(let i=0;i<rings.length;i++)rings[i]=rng()-.5;
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
      const z=y+3.3*Math.sin(x*.017+y*.043)+1.7*Math.cos(x*.030-y*.112)
        +2.5*Math.sin(x*.006-y*.056)+.25*rng();
      const band=rings[Math.floor((z+16)*2)];
      const t=124+Math.sin(z*.32)*18+Math.sin(.144*z)*20+band*71+38*(rng()-.5);
      const j=4*(y*w+x);
      img.data[j]=img.data[j+1]=img.data[j+2]=t;img.data[j+3]=255;
    }
  }
  ctx.putImageData(img,0,0);
  return fibers;
}

export function walnut(lit=true) {
  return paint(2304,960,(c,pw,ph)=>{
    const w=3072,h=1280;
    c.scale(pw/w,ph/h);
    const finish=c.createLinearGradient(0,0,0,880);
    finish.addColorStop(0,lit?'#593426':'#362c34');finish.addColorStop(.08,lit?'#925437':'#62454a');
    finish.addColorStop(.65,lit?'#a96642':'#71504c');finish.addColorStop(1,lit?'#8b4829':'#573939');
    c.fillStyle=finish;c.fillRect(0,0,w,h);

    // The texture covers z = -.42 to 1.58. Its visible front edge is at .935.
    c.save();c.translate(w/2,269);c.scale(640,640);
    pool(c,-.76,.07,.73,.81,'#321c1470');
    pool(c,-.52,.35,.47,.64,'#64bbbb48');
    pool(c,0,.57,.63,.32,'#75d9d348');
    // A broad, cool reflection runs through the grain in both states.
    pool(c,-.94,.31,.82,.74,lit?'#ffbd7552':'#83b6ec63',-.18);
    pool(c,-.88,.61,.22,.42,lit?'#ffdda834':'#c4deff39',-.18);
    pool(c,-.72,.76,.59,.066,'#cfebff21');
    if(lit){
      c.save();c.translate(bulbPosition[0]-.721,bulbPosition[2]+.067);
      pool(c,.72,.05,.92,.89,'#ea8843d4');
      pool(c,.735,.165,.51,.69,'#ffc57dec');
      pool(c,.724,.28,.25,.61,'#ffedb9d0',.09);
      pool(c,.765,.09,.192,.23,'#fff6d1bc');
      // Light grazes the varnish beside the clock and spreads toward the front.
      pool(c,.778,.525,.086,.48,'#ffdd9971',-.06);
      pool(c,.744,.8,.31,.23,'#ed935223');
      c.restore();
    }
    // Short directional shadow behind the hinge, then a much softer wedge
    // farther from the feet. The cool screen still reaches the near-left edge.
    pool(c,.025,-.015,.84,.16,'#2a18167d');
    pool(c,-.37,.125,.63,.25,'#27131974',-.17);
    pool(c,-.503,.391,.178,.42,'#2515107e',.18);
    if(lit){
      pool(c,clock.x,clock.z+.14,.146,.22,'#471d1270',.28);
    }
    pool(c,robot.x,robot.z+.13,.067,.168,'#54d2f324',.12);
    pool(c,clock.x-.03,clock.z+.16,.158,.158,'#ff70342b',.24);
    c.restore();
    c.save();
    c.globalCompositeOperation='soft-light';c.globalAlpha=.64;
    c.drawImage(walnutGrain(),0,0,w,h);
    c.restore();
    patina(c,w,h,705,[[160,480,.136],[571,785,.103]]);
    const rng=randomStream(128);
    for(let i=0;i<5500;i++){
      const x=rng()*w,y=rng()*h;
      c.fillStyle=rng()<.58?'#36180e3c':'#ffe1ab2c';
      c.fillRect(x,y,2+46*rng()**3,.35+rng());
    }
    for(const y of [151,382,649,856]){
      c.fillStyle='#371e155c';c.fillRect(0,y,w,1.4);
      c.fillStyle='#ffd8982e';c.fillRect(0,y+1.5,w,.85);
    }

    c.save();c.translate(w/2,269);c.scale(640,640);
    // Soft angled penumbrae and a much tighter contact at each footprint.
    c.save();c.translate(mouse.x,mouse.z);c.rotate(-mouse.yaw);
    c.fillStyle='#180f0cb8';c.shadowColor='#160a09ce';c.shadowBlur=10;
    c.fillRect(-.135,-.165,.269,.335);c.restore();
    pool(c,radio.x,radio.z,.31,.148,'#130a08be',-radio.yaw);
    pool(c,radio.x,radio.z,.245,.108,'#120a08ec',-radio.yaw);
    const rackZ=(shelf.front+shelf.back)/2;
    pool(c,(shelf.left+shelf.right)/2,rackZ,(shelf.right-shelf.left)*.61,.20,'#21120dca');
    for(const x of [shelf.left+shelf.board/2,shelf.right-shelf.board/2,shelf.divider,...shelf.extraSupports]){
      pool(c,x,rackZ,.043,.176,'#190e09e8');
    }
    for(const [{x,z,scale},width,depth,turn] of [[mug,.109,.108,0],
      [lamp,.131,.128,0],[robot,.078,.062,-.32],[clock,.143,.069,.32]]){
      const rx=width*scale,rz=depth*scale;
      const a=Math.atan2(z-bulbPosition[2],x-bulbPosition[0]);
      if(lit&&x>0)pool(c,x+.076*Math.cos(a),z+.076*Math.sin(a),rx*1.93,rz*1.40,'#25130fbb',a);
      pool(c,x,z,rx*1.66,rz*1.65,'#1d0e0cc5',turn);
      pool(c,x,z,rx*1.27,rz*1.28,'#100708ed',turn);
      pool(c,x,z,rx*1.04,rz*1.04,'#12090a',turn);
    }
    for(const sign of [-1,1]){
      pool(c,robot.x+sign*.037*robot.scale,robot.z-sign*.012*robot.scale,.028,.036,'#100606');
      pool(c,clock.x+sign*.074*clock.scale,clock.z+sign*.024*clock.scale,.036,.05,'#100606');
    }
    c.fillStyle='#1d0f0c';c.shadowColor='#210e0bce';c.shadowBlur=28;
    c.shadowOffsetX=4;c.shadowOffsetY=3;
    c.fillRect(-.50,-.005,1,.545);
    c.shadowBlur=8;c.shadowColor='#150805f0';c.shadowOffsetX=-1;
    c.fillRect(-.505,-.005,1.01,.552);
    c.restore();
    tooth(c,pw,ph,9,randomStream(57));
  });
}

export function label(kind){
  return paint(384,384,(c,w,h)=>{
    if(kind==='note'){
      c.fillStyle='#f5ce76';c.fillRect(0,0,w,h);
      c.fillStyle='#ffdf93';c.fillRect(0,0,w,36);
      c.fillStyle='#573328';c.font='bold italic 82px "Segoe Print", cursive';
      c.textAlign='center';c.fillText('(M)y',192,172,315);c.fillText('Wh(y)',192,274,320);
      tooth(c,w,h,10,randomStream(75));
    }else{
      c.fillStyle='#18335e';c.beginPath();c.arc(192,192,173,0,Math.PI*2);c.fill();
      const rng=randomStream(64);
      c.fillStyle='#fff6de';
      for(let i=0;i<145;i++){
        const x=rng()*384,y=rng()*384;
        if(Math.hypot(x-192,y-192)<165)c.fillRect(x,y,2,2);
      }
      c.strokeStyle='#efdcb8';c.lineWidth=3;c.beginPath();c.ellipse(193,197,164,52,.91,0,7);c.stroke();
      c.fillStyle='#dc442b';c.beginPath();c.moveTo(2,292);c.bezierCurveTo(176,196,282,195,382,42);c.quadraticCurveTo(351,176,2,292);c.fill();
      c.fillStyle='#fff2d5';c.font='bold 94px Georgia,serif';c.textAlign='center';c.fillText('NASA',192,225,307);
    }
  });
}

export function speckle(){
  return paint(384,192,(c,w,h)=>{
    c.fillStyle='#e3c49c';c.fillRect(0,0,w,h);
    const rng=randomStream(50);
    for(let i=0;i<1500;i++){
      c.fillStyle=rng()<.5?'#57372259':'#fffad235';
      c.fillRect(rng()*w,rng()*h,1+rng()*1.5,1+rng()*1.5);
    }
    tooth(c,w,h,18,rng);
  });
}

// The phone's desk preview has a non-interactive display. On desktop the live OS sits over it.
export function idleScreen(wallpaper,icons){
  return paint(1080,648,(c,w,h)=>{
    c.fillStyle='#045b58';
    c.fillRect(0,0,w,h);
    if(wallpaper){
      // Match the live desktop's bottom-aligned cover crop.
      const height=w*wallpaper.height/wallpaper.width;
      c.drawImage(wallpaper,0,h-44-height,w,height);
    }
    // Match the order of the pixel art in yohan-os.svg and the live shortcuts.
    c.imageSmoothingEnabled=false;
    const icon=(slot,x,y,size)=>{
      if(icons)c.drawImage(icons,32*slot,0,32,32,x,y,size,size);
    };
    icon(0,92,20,64);
    c.fillStyle='#f4eed5';c.font='bold 36px "Courier New",monospace';
    c.fillText('Hi I am Yohan Hubilla_',179,65);
    c.textAlign='center';
    ['Projects','Techstack','About Me','GitHub','Contacts'].forEach((title,i)=>{
      const y=122+i*91;
      icon(i+1,31,y,48);
      c.font='bold 14px monospace';
      const width=c.measureText(title).width+10;
      c.fillStyle='#e6dfc5';
      c.fillRect(55-width/2,y+53,width,22);
      c.fillStyle='#153332';
      c.fillText(title,55,y+69);
    });
    c.fillStyle='#dedac7';c.fillRect(0,h-44,w,44);
    c.fillStyle='#30372f';c.font='bold 20px monospace';c.fillText('+ YH',48,633);
    c.font='bold 16px monospace';c.fillText('Desk view   PC view',939,633);
  });
}
