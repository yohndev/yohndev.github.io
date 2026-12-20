import {frame} from './layout.js';
import {paint,randomStream} from './surfaces.js';

// A shared layout positions the moulded keys and a single printed legend texture.
function keyboard(laptop,box,face){
  const caps=[
    ['esc',...Array.from({length:12},(_,i)=>'F'+(i+1)),'ins','del'],
    ['`',...'1234567890-=', 'backspace'],
    ['tab',...'QWERTYUIOP[]','\\'],
    ['caps',...'ASDFGHJKL;', "'",'enter'],
    ['shift',...'ZXCVBNM,./','shift'],
    ['ctrl','fn','opt','alt','','alt','←','↑↓','→']
  ];
  const shifted=['~',...'!@#$%^&*()_+'];
  const widths=[
    Array(15).fill(1),[1,...Array(12).fill(1),2],[1.5,...Array(12).fill(1),1.5],
    [1.8,...Array(11).fill(1),2.2],[2.2,...Array(10).fill(1),2.8],[1.2,1,1.3,1.3,5.4,1.3,1.3,1.1,1.1]
  ];
  function key(x,z,w,d,color){
    const cap=box(laptop,x,.071,z,w,.022,d,color,.004);
    // Taper the sides towards the top of the key, preserving a flat typing surface.
    const {position,normal}=cap.geometry.attributes;
    const taperX=.005/w,taperZ=.004/d;
    for(let i=0;i<position.count;i++){
      const t=(position.getY(i)+.011)/.022;
      const x=position.getX(i),z=position.getZ(i);
      const sx=1-t*taperX,sz=1-t*taperZ;
      position.setXYZ(i,x*sx,position.getY(i),z*sz);
      const nx=normal.getX(i)/sx,nz=normal.getZ(i)/sz;
      const ny=normal.getY(i)+(nx*x*taperX+nz*z*taperZ)/.022;
      normal.setXYZ(i,nx,ny,nz);
    }
    cap.geometry.normalizeNormals();
  }
  const legends=paint(1536,480,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';
    function ink(label,x,y,size,maxWidth){
      c.font='bold '+size+'px monospace';
      c.fillStyle='#221a1799';c.fillText(label,x,y+2,maxWidth);
      c.fillStyle='#f1e6d3';c.fillText(label,x,y,maxWidth);
    }
    widths.forEach((row,i)=>{
      let left=0;
      row.forEach((units,j)=>{
        const label=caps[i][j],u=(left+units/2)/15;
        const px=u*w,py=(i+.5)*h/6;
        const x=(u-.5)*.92,z=.089+i*.048;
        const width=units*.92/15-.004;
        left+=units;
        if(label==='↑↓'){
          for(const sign of [-1,1]){
            key(x,z+sign*.012,width,.021,'#473936');
            ink(sign<0?'↑':'↓',px,py+sign*20,22,52);
          }
          return;
        }
        const modifier=units>1||i===0||i===5;
        let color=modifier?'#403532':'#574944';
        if(label==='esc')color='#a45132';
        if(label==='enter')color='#77503e';
        key(x,z,width,.044,color);
        if(i===1&&shifted[j]){
          ink(label,px-13,py+6,28,36);
          ink(shifted[j],px+16,py-8,18,27);
        }else{
          ink(label,px,py,label.length===1?31:20,units*72);
        }
        if(label==='F'||label==='J')box(laptop,x,.0823,z+.011,.013,.0013,.0018,'#8e7869');
      });
    });
  });
  const print=face(laptop,0,.0824,.209,.92,.288,legends);
  print.rotation.x=-Math.PI/2;
  Object.assign(print.material,{transparent:true,opacity:.87,depthWrite:false});
  print.name='Key legends';
}

export function laptopDetails(laptop,{box,face,cylinder}){
  keyboard(laptop,box,face);
  const rng=randomStream(14);
  const finish=paint(1536,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);
    for(const [stop,color] of [[0,'#785b4b'],[.28,'#ad8f76'],[.53,'#9b806d'],[.82,'#ddb384'],[1,'#c88f62']])g.addColorStop(stop,color);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<6400;i++){
      c.fillStyle=rng()>.5?'#47241c13':'#fff5cc17';
      c.fillRect(rng()*w,rng()*h,4+rng()*83,.5);
    }
    // Recessed speaker holes with light catching just the lower lip.
    for(const x of [55,w-151]){
      for(let i=0;i<13;i++)for(let j=0;j<7;j++){
        const cx=x+j*16,cy=39+i*10;
        c.fillStyle='#ffe4b766';c.fillRect(cx,cy+2,6,6);
        c.fillStyle='#372521c9';c.fillRect(cx,cy,6,5);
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
  // Separate click bar and a narrow perimeter gasket along the glass.
  box(laptop,0,.0606,.531,.371,.0006,.0016,'#775f51');
  box(laptop,0,.0606,.543,.0016,.0006,.022,'#775f51');
  for(const side of [-1,1]){
    box(laptop,side*.387,.641,.0135,.042,.006,.0025,'#64554d',.001);
    box(laptop,side*.487,.173,.0135,.006,.034,.0025,'#64554d',.001);
  }
  for(const x of [-.41,.41]){
    for(let i=0;i<4;i++)box(laptop,x+i*.008,.073,.023,.003,.009,.003,'#564039');
  }
  cylinder(laptop,.014,.641,.014,.002,.002,.004,'#483528',10).rotation.x=Math.PI/2;
  const lens=cylinder(laptop,0,.641,.0166,.0046,.0046,.0014,'#15272c',16);
  lens.rotation.x=Math.PI/2;
  lens.userData.finish='glass';
  face(laptop,-.0012,.6426,.0174,.002,.0014,null,'#88b7b8');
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
