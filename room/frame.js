import {BufferGeometry,Float32BufferAttribute} from './vendor/three.core.min.js';
import {paint,randomStream} from './surfaces.js';

// Page corners in the source photo, clockwise from top left. The original shot
// cuts through three corners, so only extend the edge pixels of the print.
export function pageUV(u,v){
  const left=-38+85*v, right=705+147*v;
  const top=Math.max(2,63-101*u), bottom=589-120*u;
  return [(left+(right-left)*u)/807,1-(top+(bottom-top)*v)/580];
}

// A continuous walnut pattern, with shorter pores following the long fibers.
function grain(c,w,h,seed,amount){
  const rng=randomStream(seed);
  for(let i=0;i<amount;i++){
    const y=rng()*h,x=rng()*w-w*.26,len=w*(.02+rng()**3*.44);
    c.strokeStyle=rng()<.54?'#34140624':'#ffce821e';
    c.lineWidth=.3+rng()**2*2.5;
    c.beginPath();
    for(let j=0;j<len;j+=6){
      const a=x+j;
      c.lineTo(a,y+2.6*Math.sin(a*.012+y*.019)+1.5*Math.cos(.027*a-y*.034)+rng()*.55);
    }
    c.stroke();
  }
  for(let i=0;i<amount*3;i++){
    c.fillStyle=rng()<.54?'#39180838':'#ffdfa629';
    c.fillRect(rng()*w,rng()*h,1+rng()**3*18,.3+rng());
  }
}

// Coordinates describe the center lines of the individual cuts in Yohan<3Mari.
const cuts=[
  [[[0,0],[28,45],[58,-6]],[[28,42],[24,104]]],
  [[[44,43],[26,34],[5,52],[1,82],[15,99],[41,94],[52,61],[43,39]]],
  [[[6,-3],[3,56],[0,103]],[[3,71],[28,37],[43,42],[49,98]]],
  [[[44,46],[28,34],[8,49],[0,83],[12,98],[33,89],[44,59]],[[49,32],[43,91],[56,100]]],
  [[[3,28],[2,100]],[[4,69],[31,34],[43,38],[51,99]]],
  [[[60,11],[2,56],[56,96]]],
  [[[2,13],[48,7],[18,49],[45,45],[57,66],[49,91],[21,104],[-1,91]]],
  [[[0,100],[5,0],[39,59],[72,-6],[76,100]]],
  [[[43,40],[23,33],[4,56],[1,85],[15,101],[38,84],[45,51]],[[48,31],[43,95],[56,101]]],
  [[[0,31],[4,100]],[[3,62],[22,36],[44,32]]],
  [[[4,31],[0,98]],[[4,1],[9,10]]]
];

function incise(c,rng,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  const nx=-dy/len,ny=dx/len;
  const side=ny-.45*nx>0?1:-1;
  const width=2.9+2*rng(),steps=Math.ceil(len/4);
  const left=[],right=[],valley=[],edge=[];
  for(let i=-1;i<=steps+1;i++){
    const t=i/steps,offset=(rng()-.5)*1.45;
    const r=(i<0||i>steps)?0:width*(.48+.49*Math.sin(Math.PI*t)+.4*rng());
    const x=a[0]+dx*t,y=a[1]+dy*t;
    const pt=d=>[x+nx*(offset+d*side),y+ny*(offset+d*side)];
    left.push(pt(-r));valley.push(pt((rng()-.62)*r*.48));
    right.push(pt(r));edge.push(pt(r*1.34));
  }
  function facet(one,two,color){
    c.fillStyle=color;c.beginPath();
    for(const p of one)c.lineTo(...p);
    for(let i=two.length-1;i>=0;i--)c.lineTo(...two[i]);
    c.closePath();c.fill();
  }
  facet(left,edge,'#f1b36bc4');
  facet(left,right,'#32150bee');
  facet(valley,right,'#96512bce');
  c.strokeStyle='#2f1209da';c.lineWidth=1.5;c.beginPath();
  for(const p of valley)c.lineTo(...p);
  c.stroke();
  for(let i=0;i<4;i++){
    const off=(rng()-.5)*width*3,t=rng()*.75;
    c.strokeStyle=i%2?'#43150799':'#ffcf89aa';c.lineWidth=.45+rng();
    c.beginPath();c.moveTo(a[0]+nx*off+dx*t,a[1]+ny*off+dy*t);
    c.lineTo(b[0]+nx*off+(rng()-.5)*8,b[1]+ny*off+(rng()-.5)*8);c.stroke();
  }
}

export function engraving(){
  return paint(1400,1050,(c,w,h)=>{
    const wood=c.createLinearGradient(0,0,0,h);
    for(const [stop,color] of [[0,'#60331f'],[.1,'#965732'],[.43,'#b77546'],[.8,'#a56739'],[1,'#61311d']])wood.addColorStop(stop,color);
    c.fillStyle=wood;c.fillRect(0,0,w,h);
    grain(c,w,h,78,5300);
    const rng=randomStream(73);
    c.save();c.translate(141,492);c.rotate(-.054);c.scale(1.34,1.34);
    const starts=[0,68,138,205,278,360,438,524,615,687,753];
    cuts.forEach((letter,i)=>{
      c.save();c.translate(starts[i],rng()*15-7);c.rotate((rng()-.5)*.15);
      c.scale(1,.9+rng()*.2);
      for(const path of letter)for(let j=1;j<path.length;j++)incise(c,rng,path[j-1],path[j]);
      c.restore();
    });
    c.restore();
    const shade=c.createRadialGradient(w*.5,h*.49,w*.22,w*.5,h*.49,w*.61);
    shade.addColorStop(0,'#2f120600');shade.addColorStop(1,'#210d0582');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
  });
}


// Each rail follows this bevel profile from the back, around the outside,
// and down into the recessed mat. The ends meet at 45-degree miters.
const profile=[
  [.013,-.0118,'#391e14'],[.011,-.016,'#865031'],[.003,-.016,'#693920'],
  [0,-.013,'#482416'],[0,.011,'#673418'],[.0015,.015,'#c58450'],
  [.003,.016,'#9b5b30'],[.0068,.0165,'#884529'],[.0085,.016,'#793a1d'],
  [.0095,.015,'#472011'],[.010,.0158,'#ecd09a'],
  [.0105,.016,'#d69b59'],[.0125,.016,'#ae7240'],[.015,.012,'#4a2114'],
  [.015,-.0118,'#2c130b'],[.013,-.0118,'#391e14']
];
export function buildRails(frame,{mesh,box,cylinder}){
  const signs=[[-1,1],[1,1],[1,-1],[-1,-1]];
  for(let side=0;side<4;side++){
    const positions=[],uv=[],index=[];
    const wood=paint(1024,256,(c,w,h)=>{
      const shade=c.createLinearGradient(0,0,0,h);
      profile.forEach((p,i)=>shade.addColorStop(i/(profile.length-1),p[2]));
      c.fillStyle=shade;c.fillRect(0,0,w,h);grain(c,w,h,392+side,1200);
      // Tiny nicks catch light along the raised outside bead.
      const wear=randomStream(side+45);
      for(let n=0;n<38;n++){
        const x=wear()*w,y=h*(.33+wear()*.09),length=1+wear()**2*10;
        c.fillStyle='#3917094d';c.fillRect(x,y,length,2);
        c.fillStyle='#ffe6b45c';c.fillRect(x,y+2,length,1);
      }
      c.fillStyle='#2c100992';c.fillRect(0,0,5,h);
      c.fillStyle='#f4b36a65';c.fillRect(w-3,0,3,h);
    });
    profile.forEach(([inset,z],i)=>{
      for(let end=0;end<2;end++){
        const [dx,dy]=signs[(side+end)%4];
        positions.push(dx*(.143-inset),dy*(.111-inset),z);
        uv.push(end,1-i/(profile.length-1));
      }
      const j=i*2;
      if(i)index.push(j-2,j-1,j,j-1,j+1,j);
    });
    const geometry=new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
    geometry.setIndex(index);geometry.computeVertexNormals();
    mesh(frame,geometry,['#ffe3c3','#e4bb96','#f8c793','#ffdbaf'][side],0,0,0,wood,false).userData.finish='wood';
  }
  // Brass retaining tabs fasten the wooden backing.
  for(const x of [-.091,.091])for(const sign of [-1,1]){
    const y=sign*.103;
    box(frame,x,sign*.096,-.017,.011,.025,.0026,'#ac793f',.0012).userData.finish='metal';
    const screw=cylinder(frame,x,y,-.019,.0035,.0035,.002,'#e4b878',14);
    screw.userData.finish='metal';
    screw.rotation.x=Math.PI/2;
    box(frame,x,y,-.0203,.0052,.0009,.0005,'#3d271b').rotation.z=sign*.6+x*6;
  }
}

export function mat(){
  return paint(640,480,(c,w,h)=>{
    c.fillStyle='#efdab2';c.fillRect(0,0,w,h);
    c.strokeStyle='#6c4529';c.lineWidth=4;c.shadowColor='#462111';c.shadowBlur=20;
    c.strokeRect(3,3,w-6,h-6);c.shadowBlur=0;
    // The mat's bevel changes from shadow to exposed paper around the print.
    c.strokeStyle='#a07b56';c.lineWidth=2;c.strokeRect(20,24,w-40,h-48);
    c.strokeStyle='#fff3d4';c.lineWidth=3;
    c.beginPath();c.moveTo(21,h-25);c.lineTo(w-21,h-25);c.lineTo(w-21,25);c.stroke();
    c.strokeStyle='#75472199';
    c.beginPath();c.moveTo(22,h-25);c.lineTo(22,25);c.lineTo(w-22,25);c.stroke();
    const rng=randomStream(40);
    for(let i=0;i<18000;i++){
      c.fillStyle=rng()<.5?'#fffce83a':'#80532522';
      c.fillRect(rng()*w,rng()*h,1,1);
    }
  });
}
