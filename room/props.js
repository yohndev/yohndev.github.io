import {clock as alarm,robot as bot} from './layout.js';
import {CircleGeometry,Group} from './vendor/three.core.min.js';
import {paint} from './surfaces.js';

export const manilaTime = new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});

// Seven segments, starting at the top and going clockwise, then the middle.
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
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
      const on=lit.includes('abcdefg'[j]);
      c.fillStyle=on?'#ffad68':'#422021';
      c.shadowColor='#ff3512';
      c.shadowBlur=on?13:0;
      c.fillRect(x+a,b,w,h);
    });
  }
  c.fillStyle='#ff9958';c.shadowBlur=10;
  for(const y of [39,94])c.fillRect(230,y,14,14);
  if(armed)c.fillRect(466,4,14,14);
  c.restore();
  const glass=c.createLinearGradient(0,0,62,184);
  glass.addColorStop(0,'#ffddb72d');glass.addColorStop(.48,'#e4c4a112');
  glass.addColorStop(.5,'#47221603');glass.addColorStop(1,'#0e000815');
  c.fillStyle=glass;c.fillRect(0,0,512,184);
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
  for(const x of [.05,.079])cylinder(clock,x,.108,-.003,.01,.011,.009,'#342222');
  // Molded grooves in the snooze switch and a sliver of brass below the lens.
  for(let i=-3;i<=3;i++){
    box(clock,-.021+i*.009,.1134,-.003,.0015,.0005,.019,'#b98c62');
  }
  box(clock,0,.018,.047,.185,.0015,.001,'#d9a062').userData.finish='metal';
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
    cylinder(robot,x,.017,0,.009,.010,.034,'#392925');
    box(robot,x,.007,.005,.022,.014,.033,'#251e1f',.005);
  }
  const body=new Group();
  robot.add(body);
  body.position.y=.094;
  body.rotation.x=-.12;
  box(body,0,0,0,.128,.132,.094,'#fff1c5',.016).userData.finish='plastic';
  box(body,0,.068,0,.032,.009,.019,'#332525',.004);
  const bezel=cylinder(body,0,.004,.047,.048,.049,.005,'#a3815c',36);
  bezel.rotation.x=Math.PI/2;
  bezel.userData.finish='metal';
  for(const side of [-1,1])for(let i=-2;i<=2;i++){
    box(body,side*.064,-.032,.006*i,.0005,.021,.002,'#6a4e36');
  }
  mesh(body,new CircleGeometry(.046,40),'#090e18',0,.004,.050,null,false);
  const eyes=paint(256,256,()=>{});
  mesh(body,new CircleGeometry(.045,40),'#ffffff',0,.004,.051,eyes,false).userData.finish='display';
  function expression(happy){
    const c=eyes.image.getContext('2d');
    c.fillStyle='#090e18';c.fillRect(0,0,256,256);
    c.save();
    c.shadowColor='#00caff';c.shadowBlur=22;
    c.strokeStyle=c.fillStyle='#5ce5ff';c.lineWidth=14;c.lineCap='round';
    for(const x of [94,162]){
      c.beginPath();
      if(happy){c.arc(x,137,19,Math.PI,2*Math.PI);c.stroke();}
      else {c.roundRect(x-23,106,46,46,10);c.fill();}
    }
    c.restore();
    const glint=c.createRadialGradient(66,22,2,66,22,110);
    glint.addColorStop(0,'#d3f7ff65');glint.addColorStop(1,'#80a2b100');
    c.fillStyle=glint;c.fillRect(0,0,256,256);
    eyes.needsUpdate=true;
  }
  expression(false);
  return {clock,robot,body,expression,updateClock};
}
