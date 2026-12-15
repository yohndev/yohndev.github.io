import {paint,randomStream} from './surfaces.js';

// Page corners in the source photo, clockwise from top left. The original shot
// cuts through three corners, so only extend the edge pixels of the print.
export function pageUV(u,v){
  const left=-38+85*v, right=705+147*v;
  const top=Math.max(2,63-101*u), bottom=589-120*u;
  return [(left+(right-left)*u)/807,1-(top+(bottom-top)*v)/580];
}

export function engraving(){
  return paint(1024,768,(c,w,h)=>{
    const rng=randomStream(78);
    const wood=c.createLinearGradient(0,0,0,h);
    wood.addColorStop(0,'#885333');wood.addColorStop(.46,'#bd8050');wood.addColorStop(1,'#955b39');
    c.fillStyle=wood;c.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){
      const y=rng()*h,x=rng()*w-220;
      c.strokeStyle=rng()<.5?'#52261722':'#ffdc9a27';
      c.lineWidth=.5+rng()*2;c.beginPath();
      for(let j=0;j<300;j+=8)c.lineTo(x+j,y+3*Math.sin(.017*(x+j)+y*.02)+rng());
      c.stroke();
    }
    c.strokeStyle='#55281199';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);
    for(const x of [44,w-44])for(const y of [44,h-44]){
      c.fillStyle='#573824';c.beginPath();c.arc(x,y,12,0,7);c.fill();
      c.fillStyle='#c79258';c.fillRect(x-8,y-2,16,4);
    }
    c.translate(w/2,h/2);c.rotate(-.06);
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold 105px "Segoe Print", cursive';
    for(const [dy,color] of [[4,'#f7bc80'],[-2,'#3a190d'],[0,'#602e17']]){
      c.fillStyle=color;c.fillText('Yohan<3Mari',0,dy,870);
    }
  });
}
