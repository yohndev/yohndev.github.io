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

// Soft pools and contact shadows in surface space so they stay anchored during a dolly.
function pool(c,x,y,rx,ry,color,angle=0) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color); g.addColorStop(1,'transparent');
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

export function wall(lit=true) {
  return paint(2048,1024,(c,w,h)=>{
    const rng=randomStream(310);
    c.fillStyle='#4f3025'; c.fillRect(0,0,w,h);
    pool(c,1024,635,780,650,'#ad6746');
    if(lit)pool(c,1460,805,345,320,'#ec7e31');
    if(lit)pool(c,1430,841,190,144,'#ffb34a');
    pool(c,630,820,225,255,'#261917c9');
    pool(c,1000,1030,1280,86,'#180f0be0');
    tooth(c,w,h,15,rng);
  });
}

export function walnut(lit=true) {
  return paint(3072,1280,(c,w,h)=>{
    const rng=randomStream(43);
    c.fillStyle='#814328'; c.fillRect(0,0,w,h);
    pool(c,1550,484,1120,720,'#bc6936');
    if(lit)pool(c,2025,375,323,433,'#ffad4f');
    if(lit)pool(c,2010,493,153,395,'#ffb3539e');
    for(let i=0;i<6100;i++){
      const y=rng()*h,x=rng()*w-320,length=42+550*rng();
      c.strokeStyle=rng()>.42?'#39170929':'#ffd49720';
      c.lineWidth=.4+rng()*2.1;
      c.beginPath();
      for(let j=0;j<=length;j+=12){
        const u=x+j;
        c.lineTo(u,y+3*Math.sin(.018*u+.05*y)+7*Math.sin(.005*u+y*.014)+rng());
      }
      c.stroke();
    }
    for(const y of [150,383,640,856]){
      c.fillStyle='#361d1880'; c.fillRect(0,y,w,2);
      c.fillStyle='#f7be8033'; c.fillRect(0,y+2,w,1);
    }
    // Desk runs from z = -.42 to 1.58, width 4.8.
    c.translate(w/2,269); c.scale(640,640);
    for(const [x,z,rx,rz] of [[-.87,-.10,.14,.13],[-.62,.14,.105,.105],[.67,.074,.15,.068],[.918,-.088,.125,.115],[-.702,.43,.077,.061],[.639,.558,.118,.057]]){
      pool(c,x-.075,z+.01,rx*2,rz*1.6,'#170d0dd9',-.22);
      pool(c,x,z,rx*1.28,rz*1.25,'#120707');
      pool(c,x,z,rx*1.12,rz*1.10,'#130908');
    }
    c.fillStyle='#160b0a'; c.shadowColor='#1b0806'; c.shadowBlur=28;
    c.fillRect(-.507,-.005,1.007,.535);
    c.shadowBlur=10; c.fillRect(-.505,-.005,1.01,.543);
    c.resetTransform(); tooth(c,w,h,12,rng);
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
export function idleScreen(){
  return paint(1080,648,(c,w,h)=>{
    const gradient=c.createRadialGradient(675,210,0,675,210,780);
    gradient.addColorStop(0,'#116c66');gradient.addColorStop(1,'#075653');
    c.fillStyle=gradient;c.fillRect(0,0,w,h);
    c.fillStyle='#ddd7bb';c.fillRect(96,26,54,44);c.fillRect(116,69,14,7);c.fillRect(92,76,62,7);
    c.fillStyle='#123b3d';c.fillRect(102,32,42,31);
    c.fillStyle='#f4eed5';c.font='bold 18px monospace';c.fillText('</>',106,54);
    c.font='bold 43px "Courier New",monospace';c.fillText('Hi I am Yohan Hubilla_',179,68);
    c.textAlign='center';
    ['Projects','Techstack','About Me','GitHub','Contacts'].forEach((title,i)=>{
      const y=126+i*90;
      c.fillStyle='#143337';c.fillRect(32,y,49,44);
      c.fillStyle=['#eebd61','#bbc4b6','#e4dcc7','#1b2a36','#d5ac6e'][i];
      c.fillRect(34,y+2,44,39);
      if(!i){c.fillRect(34,y-6,21,8);c.fillStyle='#ffe3a2';c.fillRect(34,y+11,44,28)}
      c.fillStyle=i===3?'#fffce2':'#194943';c.font='bold 26px monospace';
      c.fillText(['','*','YH','{}','@'][i],56,y+31);
      c.font='bold 16px monospace';c.fillStyle='#fffbea';c.fillText(title,56,y+64);
    });
    c.fillStyle='#dedac7';c.fillRect(0,h-44,w,44);
    c.fillStyle='#30372f';c.font='bold 20px monospace';c.fillText('+ YH',48,633);
    c.font='bold 16px monospace';c.fillText('Desk view   PC view',939,633);
  });
}
