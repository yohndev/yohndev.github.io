import {drawFace} from './robot-face.js';
import {clock as alarm,robot as bot} from './layout.js';
import {CircleGeometry,Group,RingGeometry,TorusGeometry} from './vendor/three.core.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {paint} from './surfaces.js';

export const manilaTime = new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});

// Seven segments, starting at the top and going clockwise, then the middle.
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
// Each LED has chamfered ends under the smoked acrylic.
function segment(c,x,y,w,h,on){
  const vertical=h>w;
  const half=Math.min(w,h)/2;
  const length=Math.max(w,h);
  c.save();
  c.translate(x+w/2,y+h/2);
  if(vertical)c.rotate(Math.PI/2);
  const end=length/2;
  c.beginPath();
  c.moveTo(-end,0);
  c.lineTo(-end+half,-half);
  c.lineTo(end-half,-half);
  c.lineTo(end,0);
  c.lineTo(end-half,half);
  c.lineTo(-end+half,half);
  c.closePath();
  c.fillStyle=on?'#ffad68':'#422021';
  c.shadowColor='#ff3512';
  c.shadowBlur=on?13:0;
  c.fill();
  c.restore();
}

function clockFace(c,time,armed){
  c.fillStyle='#1b1114';
  c.fillRect(0,0,512,184);
  c.save();
  c.transform(1,0,-.07,1,22,18);
  const segments=[[9,0,61,11],[69,8,11,60],[69,80,11,60],[9,137,61,11],
                  [0,80,11,60],[0,8,11,60],[9,69,61,11]];
  for(const [i,x] of [23,125,0,268,370].entries()){
    if(i===2)continue;
    const lit=digits[Number(time[i])];
    segments.forEach(([a,b,w,h],j)=>{
      segment(c,x+a,b,w,h,lit.includes('abcdefg'[j]));
    });
  }
  c.fillStyle='#ff9958';c.shadowColor='#ff3512';c.shadowBlur=10;
  for(const y of [39,94])c.fillRect(230,y,14,14);
  if(armed)c.fillRect(466,4,14,14);
  c.restore();
  const glass=c.createLinearGradient(0,0,62,184);
  glass.addColorStop(0,'#ffddb72d');glass.addColorStop(.4,'#e4c4a112');
  glass.addColorStop(.49,'#47221603');glass.addColorStop(1,'#0e000815');
  c.fillStyle=glass;c.fillRect(0,0,512,184);
  const inset=c.createLinearGradient(0,0,0,184);
  inset.addColorStop(0,'#0f080ba6');inset.addColorStop(.1,'#0f080b00');
  inset.addColorStop(.9,'#0f080b00');inset.addColorStop(1,'#ffbf811c');
  c.fillStyle=inset;c.fillRect(0,0,512,184);
}

// Bow the LED cover slightly for a curved highlight. Planar UVs keep the
// pixel artwork in its original position through the robot's reactions.
function robotLens(){
  const radius=.045, depth=.004;
  const lens=new RingGeometry(0,radius,48,4);
  const {position,normal}=lens.attributes;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i)/radius,v=position.getY(i)/radius;
    position.setZ(i,depth*(1-u*u-v*v));
    normal.setXYZ(i,2*depth*u,2*depth*v,radius);
  }
  lens.normalizeNormals();
  return lens;
}

export function addProps(scene,{group,box,mesh,cylinder,face}){
  const clock=group(scene,alarm.x,0,alarm.z);
  clock.name='Alarm clock';
  clock.rotation.y=-.32;
  clock.scale.setScalar(alarm.scale);
  for(const x of [-.078,.078])box(clock,x,.007,0,.036,.014,.057,'#281b1b',.005);
  box(clock,0,.058,0,.224,.098,.085,'#a74728',.014).userData.finish='plastic';
  box(clock,0,.058,.041,.207,.084,.013,'#351e18',.006).userData.finish='metal';
  box(clock,0,.058,.043,.203,.08,.011,'#251b19',.005).userData.finish='plastic';
  box(clock,-.021,.109,-.003,.092,.009,.031,'#f6ce91',.004).userData.finish='plastic';
  for(const x of [.05,.079]){
    cylinder(clock,x,.107,-.003,.012,.013,.002,'#582a1e',16);
    cylinder(clock,x,.11,-.003,.009,.010,.006,'#342222',16);
    box(clock,x,.1132,-.003,.009,.0006,.0014,'#d7b182');
    if(x>.06)box(clock,x,.1132,-.003,.0014,.0006,.009,'#d7b182');
  }
  // Thin speaker slots and the joint between the two halves of the shell.
  for(const side of [-1,1]){
    box(clock,side*.112,.058,-.021,.0005,.068,.0012,'#763020');
    for(let j=-2;j<=2;j++){
      box(clock,side*.112,.057,.004+j*.007,.0006,.034,.0028,'#54231c');
    }
  }
  // Molded grooves in the snooze switch and a sliver of brass below the lens.
  for(let i=-3;i<=3;i++){
    box(clock,-.021+i*.009,.1134,-.003,.0015,.0005,.019,'#b98c62');
  }
  box(clock,0,.0185,.048,.185,.0015,.001,'#d9a062').userData.finish='metal';
  const display=paint(512,184,()=>{});
  face(clock,0,.058,.049,.186,.067,display).userData.finish='display';
  let previous='';
  function updateClock(date,armed=false){
    const time=manilaTime.format(date);
    if(previous===time+armed)return;
    previous=time+armed;
    clockFace(display.image.getContext('2d'),time,armed);
    display.needsUpdate=true;
  }
  updateClock(new Date());

  const robot=group(scene,bot.x,0,bot.z);
  robot.scale.setScalar(bot.scale);
  robot.name='Tiny robot';
  robot.rotation.y=.32;
  for(const x of [-.039,.039]){
    cylinder(robot,x,.017,0,.009,.010,.034,'#433733');
    cylinder(robot,x,.025,0,.012,.011,.007,'#675344');
    box(robot,x,.008,.005,.022,.013,.033,'#392f2f',.005);
    box(robot,x,.002,.005,.0225,.004,.0335,'#1f1b20',.0018);
  }
  const body=new Group();
  robot.add(body);
  body.position.y=.094;
  body.rotation.x=-.12;
  const shell=new RoundedBoxGeometry(.128,.132,.094,2,.017);
  mesh(body,shell,'#fff1c5',0,0,0).userData.finish='plastic';
  // The button sits in a shallow molded socket.
  box(body,0,.065,0,.038,.004,.024,'#ad916d',.002);
  box(body,0,.068,0,.032,.009,.019,'#453734',.004).userData.finish='plastic';
  for(const x of [-.007,0,.007])box(body,x,.0724,0,.0015,.0007,.009,'#756057');

  // Rolled champagne trim catches the window light above the rubber gasket.
  const bezel=cylinder(body,0,.004,.047,.048,.050,.005,'#8e7157',48);
  bezel.rotation.x=Math.PI/2;
  bezel.userData.finish='metal';
  mesh(body,new TorusGeometry(.048,.00165,6,48),'#dfbd89',0,.004,.049).userData.finish='metal';
  mesh(body,new TorusGeometry(.046,.0011,6,48),'#342c2b',0,.004,.0498).userData.finish='plastic';
  for(const side of [-1,1]){
    box(body,side*.064,0,-.022,.0004,.098,.001,'#c0a982');
    const screw=cylinder(body,side*.064,.031,.004,.003,.003,.0009,'#ac9066',10);
    screw.rotation.z=Math.PI/2;
    screw.userData.finish='metal';
    box(body,side*.0646,.031,.004,.0005,.004,.0008,'#5a5046').rotation.x=.7*side;
    for(let i=-2;i<=2;i++){
      box(body,side*.064,-.032,.006*i,.0006,.022,.003,'#c0a17b');
      box(body,side*.0644,-.0315,.006*i,.0005,.020,.002,'#554233');
    }
  }
  mesh(body,new CircleGeometry(.046,48),'#090e18',0,.004,.050,null,false);
  const eyes=paint(256,256,()=>{});
  mesh(body,robotLens(),'#ffffff',0,.004,.051,eyes,false).userData.finish='display';
  const expression=(mode,t)=>drawFace(eyes,mode,t);
  expression();
  return {clock,robot,body,expression,updateClock};
}
