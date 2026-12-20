import {PlaneGeometry} from './vendor/three.core.min.js';
import {radio} from './layout.js';
import {paint,randomStream} from './surfaces.js';

function speaker(){
  return paint(320,384,(c,w,h)=>{
    c.fillStyle='#1b1514';c.fillRect(0,0,w,h);
    const rng=randomStream(710);
    for(let i=0;i<w;i+=6){
      c.fillStyle=rng()<.5?'#9b7045':'#755239';c.fillRect(i,0,3,h);
    }
    for(let y=0;y<h;y+=5){
      c.fillStyle='#cb9d65';c.fillRect(0,y,w,2);
      for(let x=(y%2)*6;x<w;x+=12){
        c.fillStyle='#593b28';c.fillRect(x,y-1,3,4);
      }
    }
    const shade=c.createRadialGradient(w/2,h/2,10,w/2,h/2,218);
    shade.addColorStop(0,'#09060485');shade.addColorStop(.52,'#160c0459');
    shade.addColorStop(.64,'#71462d16');shade.addColorStop(1,'#1c1109a8');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
  });
}

function tuner(){
  return paint(520,120,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [n,color] of [[0,'#753515'],[.32,'#ffac4e'],[.73,'#ffc46b'],[1,'#ac4922']])g.addColorStop(n,color);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#4b2416';c.font='bold 24px monospace';c.fillText('FM',12,44);
    for(let i=0;i<=50;i++){
      const x=66+8.6*i;
      c.fillRect(x,59,2,i%5?11:26);
      if(i%10===0)c.fillText(String(88+i*.4),x-14,46);
    }
    c.fillRect(8,54,504,2);c.fillStyle='#fff9c4';c.fillRect(302,0,8,h);
    c.fillStyle='#c12612';c.fillRect(305,0,3,h);
    // Upper edge of the tuner glass casts a narrow shadow over the dial.
    c.fillStyle='#27100965';c.fillRect(0,0,w,10);
    c.fillStyle='#fff2c461';c.fillRect(0,10,w,3);
    c.fillStyle='#ffe9bb39';
    c.beginPath();c.moveTo(68,0);c.lineTo(160,0);c.lineTo(108,h);c.lineTo(16,h);c.fill();
  });
}

function cassette(side,number){
  return paint(320,198,(c,w,h)=>{
    c.fillStyle='#211d1e';c.fillRect(0,0,w,h);
    c.fillStyle='#e5ce9b';c.fillRect(14,12,292,134);
    c.fillStyle='#bf4f35';c.fillRect(14,56,292,34);
    c.fillStyle='#261f1e';c.font='bold 25px monospace';c.fillText(side+'    MIX  '+number,26,44);
    c.font='bold 18px monospace';c.fillText('C60',253,43);
    c.fillRect(53,64,214,64);
    for(const x of [87,233]){
      for(const [r,color] of [[21,'#cab896'],[13,'#332b23']]){
        c.fillStyle=color;c.beginPath();c.arc(x,96,r,0,Math.PI*2);c.fill();
      }
    }
    c.fillStyle='#4c4643';c.fillRect(115,80,90,30);
    c.fillStyle='#13110f';c.fillRect(130,83,60,24);
    c.fillStyle='#d3be9f';
    for(let x=137;x<=185;x+=12)c.fillRect(x,84,2,8);
    for(const x of [87,233]){
      c.save();c.translate(x,96);
      for(let tooth=0;tooth<6;tooth++){
        c.fillRect(-2,-14,5,7);
        c.rotate(Math.PI/3);
      }
      c.restore();
    }
    c.fillStyle='#514740';c.fillRect(66,158,188,36);
    c.fillStyle='#15100e';
    for(const x of [88,133,187,232]){
      c.beginPath();c.arc(x,177,6,0,Math.PI*2);c.fill();
    }
    for(const x of [10,310])for(const y of [10,188]){
      c.fillStyle='#ab9679';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();
      c.fillStyle='#29201f';c.fillRect(x-4,y-1,8,2);
    }
    c.strokeStyle='#e5daba6b';c.lineWidth=2;c.strokeRect(2,2,w-4,h-4);
  });
}

export function addRadio(parent,{group,box,mesh,face,cylinder,rod}){
  const unit=group(parent,radio.x,.056,radio.z);
  unit.name='Cassette radio';unit.rotation.y=radio.yaw;
  const cabinet=group(unit,0,0,0);cabinet.scale.y=1.18;
  const dark='#241b19',brass='#d8a76a';
  for(const x of [-.147,.147])box(cabinet,x,.01,0,.052,.02,.118,dark,.006);
  box(cabinet,0,.143,0,.402,.25,.157,'#6b3524',.014).userData.finish='wood';
  box(cabinet,0,.143,.079,.389,.238,.009,brass,.008).userData.finish='metal';
  box(cabinet,0,.143,.083,.381,.228,.008,'#332420',.006);
  const wood=paint(704,80,(c,w,h)=>{
    const rng=randomStream(987);
    c.fillStyle='#8e4a2e';c.fillRect(0,0,w,h);
    for(let i=0;i<300;i++){
      c.fillStyle=rng()<.48?'#f8bc793d':'#2a0e0c47';
      c.fillRect(w*rng(),h*rng(),w*rng()*.53,.65);
    }
  });
  for(const y of [.04,.246])mesh(cabinet,new PlaneGeometry(.375,.016),'#fff7ea',0,y,.0875,wood);
  box(cabinet,-.103,.143,.087,.161,.187,.005,'#ab7447',.006).userData.finish='metal';
  box(cabinet,-.103,.143,.088,.155,.181,.006,'#1b1410',.004);
  mesh(cabinet,new PlaneGeometry(.146,.172),'#ffffff',-.103,.143,.0915,speaker());
  box(cabinet,.085,.199,.091,.181,.053,.014,dark,.004);
  const dial=face(cabinet,.085,.199,.0985,.166,.039,tuner());
  dial.material.color.multiplyScalar(1.45);
  dial.userData.finish='display';
  const tape=cassette('A','01');
  const secondTape=cassette('B','02');
  box(cabinet,.049,.112,.091,.119,.091,.015,'#171315',.005);
  mesh(cabinet,new PlaneGeometry(.105,.066),'#caad8d',.049,.115,.099,tape).userData.finish='display';
  box(cabinet,.048,.061,.090,.114,.016,.005,'#0e0d0d',.002);
  for(let i=0;i<5;i++){
    const key=box(cabinet,.006+i*.021,.061,i===1 ? .093 : .095,.017,.011,.019,
      i===0?'#c94929':'#e4ceb0',.002);
    key.userData.finish='plastic';
  }
  for(const y of [.086,.143]){
    for(const [r,z,color] of [[.026,.098,dark],[.021,.112,brass],[.017,.116,'#44312a']]){
      const knob=cylinder(cabinet,.143,y,z,r,r,.012,color,28);
      knob.rotation.x=Math.PI/2;knob.userData.finish='metal';
    }
    // Tick marks and pointers make the two knobs readable in a close-up.
    const angle=y<.1 ? -2.36 : .35;
    box(cabinet,.143+.011*Math.sin(angle),y+.011*Math.cos(angle),.123,.002,.01,.002,'#ffedc8').rotation.z=-angle;
    const arc=y<.1 ? -1 : 1;
    for(let tick=-3;tick<=3;tick++){
      const a=tick*Math.PI/6;
      box(cabinet,.143+.029*Math.sin(a),y+arc*.029*Math.cos(a),.088,.0014,.004,.001,'#d8b482').rotation.z=-arc*a;
    }
  }
  cylinder(cabinet,.042,.27,-.053,.007,.01,.009,brass,14).userData.finish='metal';
  rod(cabinet,[-.045,.477,-.054],[-.047,.483,-.054],.003,brass,10).userData.finish='metal';
  rod(cabinet,[.042,.263,-.053],[-.008,.386,-.054],.0025,'#e0c79d');
  rod(cabinet,[-.008,.386,-.054],[-.046,.479,-.054],.0016,'#bba785');
  // Jewel cases raise the cabinet. Two loose tapes rest on top.
  const cases=[['#ac5033','SIDE B'],['#d5b56f','LOOP'],['#316060','AFTER HOURS']];
  cases.forEach(([tone,title],i)=>{
    const album=group(unit,.009-i*.009,-.046+.018*i,0);
    album.rotation.y=[.06,-.04,.115][i];
    box(album,0,0,0,.376,.018,.168,'#483934',.002);
    const spine=paint(384,32,(c,w,h)=>{
      c.fillStyle=tone;c.fillRect(0,0,w,h);
      c.fillStyle=i===1?dark:'#fff2d8';c.font='bold 24px monospace';c.fillText(title,25,25);
      c.fillRect(352,4,17,24);
    });
    mesh(album,new PlaneGeometry(.369,.015),'#ffffff',0,0,.0845,spine);
  });
  for(const [x,z,angle] of [[-.108,.005,-.13],[.108,.029,-.16]]){
    // Rest the low corner of each angled tape on the top of the cabinet.
    const height=.0425*Math.cos(angle)+.0105*Math.abs(Math.sin(angle));
    const mix=group(unit,x,.268*cabinet.scale.y+height,z);
    mix.rotation.x=angle;mix.rotation.y=x<0?-.12:.1;
    box(mix,0,0,0,.137,.085,.021,dark,.004);
    const label=mesh(mix,new PlaneGeometry(.133,.081),x<0?'#96d6df':'#ffffff',0,0,.011,x<0?secondTape:tape);
    label.userData.finish='plastic';
  }
}
