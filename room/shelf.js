import {shelf} from './layout.js';
import {paint,randomStream} from './surfaces.js';

// Open-backed, offset bays. The origin stays on the desk, with the wall
// visible between boards so future objects can sit on either level.
export function addShelf(scene,{group,box,face}){
  const rack=group(scene,0,0,0);
  rack.name='Ivory bookshelf';
  rack.userData.shelf=true;
  const {left,right,back,front,height,board:t,divider,support}=shelf;
  const depth=front-back,mid=(front+back)/2;
  const {low,high}=shelf;
  const finish=paint(256,128,(c,w,h)=>{
    const rng=randomStream(361);
    const shade=c.createLinearGradient(0,0,0,h);
    // A narrow polished lip, then a softer ochre edge on the underside.
    shade.addColorStop(0,'#e3d8c6');
    shade.addColorStop(.09,'#fffdf5');
    shade.addColorStop(.26,'#fff9ee');
    shade.addColorStop(.89,'#f8ecd8');
    shade.addColorStop(1,'#d4c0a8');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    const grain=c.createLinearGradient(0,0,w,0);
    grain.addColorStop(0,'#6d4e3730');
    grain.addColorStop(.07,'#70503900');
    grain.addColorStop(.93,'#70503900');
    grain.addColorStop(1,'#6d4e3730');
    c.fillStyle=grain;c.fillRect(0,0,w,h);
    for(let i=0;i<520;i++){
      c.fillStyle=rng()>.5?'#fffdea16':'#7659400b';
      c.fillRect(rng()*w,rng()*h,2+rng()*24,1);
    }
  });
  let ivory;
  function panel(x,y,w,h){
    const piece=box(rack,x,y,mid,w,h,depth,'#fff8e8',.0035);
    if(!ivory){
      ivory=piece.material.clone();
      ivory.color.multiplyScalar(1.22);
      ivory.map=finish;
    }
    piece.material=ivory;
    piece.userData.finish='wood';
  }
  panel(left+t/2,height/2,t,height);
  panel(right-t/2,height/2,t,height);
  panel(divider,(high-t/2)/2,t,high-t/2);
  panel(support,(height+low+t/2)/2,t,height-low-t/2);
  // The remaining bays extend past the left edge, including on wide displays.
  for(const x of shelf.extraSupports)panel(x,(low-t/2)/2,t,low-t/2);
  panel((left+t+divider-t/2)/2,low,divider-t/2-left-t,t);
  panel((support+t/2+right-t)/2,high,right-t-support-t/2,t);

  // A translucent shadow just behind the open bays falls over the posters too.
  const occlusion=paint(1280,448,(c,w,h)=>{
    const sx=w/(right-left+.16),sy=h/(height+.08);
    c.fillStyle='#23171244';
    c.shadowColor='#22130c96';c.shadowBlur=24;
    c.fillRect(.08*sx,.08*sy,(right-left)*sx,height*sy);
    c.fillStyle='#170e0b8c';c.shadowColor='#140a08';c.shadowBlur=22;
    c.shadowOffsetX=-9;c.shadowOffsetY=7;
    for(const piece of rack.children){
      const {x,y}=piece.position;
      const {width,height:ph}=piece.geometry.parameters;
      c.fillRect((x-left+.08-width/2)*sx,h-(y+ph/2)*sy,width*sx,ph*sy);
    }
  });
  const shade=face(rack,(left+right)/2,(height+.08)/2,back-.006,
    right-left+.16,height+.08,occlusion);
  Object.assign(shade.material,{transparent:true,depthWrite:false});
  return rack;
}
