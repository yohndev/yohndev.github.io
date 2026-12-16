import {frame} from './layout.js';
import {paint,randomStream} from './surfaces.js';

// One print over the keytops keeps the legends in register at any camera angle.
export function laptopDetails(laptop,rows,{box,face,cylinder}){
  const caps=[
    ['esc',...Array.from({length:12},(_,i)=>'F'+(i+1)),'ins','del'],
    ['~',...'1234567890-=', 'back'],
    ['tab',...'QWERTYUIOP[]','|'],
    ['caps',...'ASDFGHJKL;', "'",'enter'],
    ['shift',...'ZXCVBNM,./','shift'],
    ['ctrl','fn','alt','opt','','alt','<','^','>']
  ];
  const legends=paint(1536,480,(c,w,h)=>{
    c.fillStyle='#ddd3bc';c.textAlign='center';c.textBaseline='middle';
    rows.forEach((row,i)=>{
      let x=0;
      row.forEach((units,j)=>{
        const label=caps[i][j];
        c.font='bold '+(label.length===1?33:21)+'px monospace';
        c.fillText(label,(x+units/2)*w/15,(i+.5)*h/6,units*72);x+=units;
      });
    });
  });
  const print=face(laptop,0,.0824,.209,.92,.288,legends);
  print.rotation.x=-Math.PI/2;
  Object.assign(print.material,{transparent:true,opacity:.72,depthWrite:false});
  print.name='Key legends';
  const rng=randomStream(14);
  const finish=paint(1536,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);
    for(const [stop,color] of [[0,'#785b4b'],[.28,'#ad8f76'],[.53,'#9b806d'],[.82,'#ddb384'],[1,'#c88f62']])g.addColorStop(stop,color);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<6400;i++){
      c.fillStyle=rng()>.5?'#47241c13':'#fff5cc17';
      c.fillRect(rng()*w,rng()*h,4+rng()*83,.5);
    }
    for(const x of [55,w-162]){
      for(let i=0;i<14;i++)for(let j=0;j<7;j++){
        c.fillStyle='#452e28ac';c.fillRect(x+j*16,39+i*9,5,4);
      }
    }
    c.fillStyle='#503b32';
    c.font='bold 23px monospace';c.fillText('YH   /   01',w-265,h-45);
  });
  const palm=face(laptop,0,.0578,.471,.974,.207,finish);
  palm.rotation.x=-Math.PI/2;
  palm.name='Palm rest';
  palm.userData.finish='metal';
  box(laptop,0,.019,.588,.995,.003,.004,'#4d362e',.001);
  box(laptop,.411,.031,.596,.027,.006,.002,'#2e251b',.001);
  face(laptop,.411,.031,.598,.019,.0035,null,'#78ffbe');
  for(const x of [-.41,.41]){
    for(let i=0;i<4;i++)box(laptop,x+i*.008,.073,.023,.003,.009,.003,'#564039');
  }
  cylinder(laptop,.014,.641,.014,.002,.002,.004,'#483528',10).rotation.x=Math.PI/2;
  face(laptop,-.002,.643,.017,.003,.002,null,'#788b98');
}

export function frameShadow(scene,{face}){
  const tex=paint(384,180,(c,w,h)=>{
    for(const [x,y,rx,ry,color] of [[.42,.48,.48,.45,'#281007a3'],[.51,.51,.36,.24,'#1e0b07dd']]){
      c.save();c.translate(x*w,y*h);c.scale(rx*w,ry*h);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,color);g.addColorStop(.62,color);g.addColorStop(1,'transparent');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
    }
  });
  const s=face(scene,frame.x-.013*frame.scale,.001,frame.z+.031*frame.scale,.435*frame.scale,.18*frame.scale,tex);
  s.rotation.order='YXZ';s.rotation.y=-.22;s.rotation.x=-Math.PI/2;
  Object.assign(s.material,{transparent:true,depthWrite:false});
  return s;
}
