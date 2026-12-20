import {CatmullRomCurve3,PlaneGeometry,TubeGeometry,Vector3} from './vendor/three.core.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {paint,randomStream} from './surfaces.js';
import {mouse} from './layout.js';

// Small instant prints of a sunset and a moonlit ridge, with grain in the emulsion.
function landscape(night){
  return paint(320,384,(c,w,h)=>{
    const rng=randomStream(night?481:729);
    c.fillStyle='#f4e6ce';c.fillRect(0,0,w,h);
    c.save();c.translate(16,16);c.beginPath();c.rect(0,0,288,292);c.clip();
    const sky=c.createLinearGradient(0,0,0,292);
    sky.addColorStop(0,night?'#11152c':'#744366');
    sky.addColorStop(.56,night?'#425b81':'#f08056');
    sky.addColorStop(1,night?'#e59a91':'#ffdc8f');
    c.fillStyle=sky;c.fillRect(0,0,288,292);
    c.fillStyle='#fff1bf';
    if(night)for(let j=0;j<120;j++)c.fillRect(rng()*288,rng()*170,1+rng()*2,2);
    c.beginPath();c.arc(night?188:116,night?91:155,night?25:57,0,2*Math.PI);c.fill();
    if(night){c.fillStyle='#273854';c.beginPath();c.arc(199,83,23,0,2*Math.PI);c.fill()}
    for(let j=0;j<4;j++){
      c.fillStyle=['#704452','#48334b','#272338','#151729'][j];
      c.beginPath();c.moveTo(0,300);
      for(let x=0;x<=300;x+=6)c.lineTo(x,175+27*j+Math.sin(x*.022+2*j)*28-rng()*10);
      c.lineTo(300,300);c.fill();
    }
    c.restore();
    for(let i=0;i<10000;i++){
      c.fillStyle=rng()>.48?'#fecea81c':'#2e102720';c.fillRect(w*rng(),h*rng(),2,2);
    }
  });
}

export function addDesktopDetails(parent,{group,box,mesh,face,rod},tapeMap){
  for(const [i,x,y,a] of [[0,1.223,.702,.122],[1,1.324,.594,-.13]]){
    const print=group(parent,x,y,-.352+i*.013);
    print.rotation.z=a;
    const shadow=face(print,-.008,-.01,-.003,.155,.185,null,'#21130f');
    Object.assign(shadow.material,{transparent:true,depthWrite:false,opacity:.46});
    mesh(print,new PlaneGeometry(.155,.186),'#fff5df',0,0,0,landscape(i===1));
    const tape=face(print,.002,.092,.001,.072,.022,tapeMap,'#e9c68d');
    tape.name='Tape';
    tape.rotation.z=i===0?-.19:.14;
    Object.assign(tape.material,{transparent:true,depthWrite:false,opacity:.84});
  }

  const station=group(parent,mouse.x,0,mouse.z);
  station.name='Wired mouse';station.rotation.y=mouse.yaw;
  const cloth=paint(480,560,(c,w,h)=>{
    const rng=randomStream(611);
    c.fillStyle='#4c5137';c.fillRect(0,0,w,h);
    for(let j=0;j<24000;j++){
      c.fillStyle=rng()<.5?'#15180a32':'#a5af7e30';c.fillRect(w*rng(),h*rng(),2,1);
    }
    c.strokeStyle='#a8a87c';c.setLineDash([6,4]);c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);
    const shadow=c.createRadialGradient(w*.55,h*.48,38,w*.55,h*.48,187);
    shadow.addColorStop(0,'#0c0905e8');shadow.addColorStop(1,'#0c090500');
    c.fillStyle=shadow;c.fillRect(0,0,w,h);
  });
  box(station,0,.003,0,.268,.006,.333,'#302e1e',.003);
  const mat=mesh(station,new PlaneGeometry(.263,.328),'#ffefd8',0,.0062,0,cloth);
  mat.rotation.x=-Math.PI/2;
  const shell=group(station,.005,.007,0);
  box(shell,0,.012,0,.117,.024,.189,'#44372f',.011);
  box(shell,0,.022,.003,.123,.023,.192,'#967a62',.011);
  // Arch the palm shell and taper the sides toward the two separate buttons.
  const hood=new RoundedBoxGeometry(.125,.065,.192,2,.028);
  const {position}=hood.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const arch=Math.max(0,1-(z/.096)**2);
    position.setX(i,x*(.96+.04*arch));
    position.setY(i,y+(.007*arch-.009*Math.max(0,-z/.068))*(y/.065+.5));
  }
  mesh(shell,hood,'#cab493',0,.051,.009).userData.finish='plastic';
  box(shell,0,.066,-.056,.113,.032,.085,'#49382e',.015);
  for(const side of [-1,1]){
    const key=box(shell,side*.029,.072,-.055,.055,.027,.083,'#e0c9a8',.009);
    key.rotation.x=-.12;key.userData.finish='plastic';
  }
  // Three enamel bars wrap the back of the cream shell.
  for(const [i,color] of ['#963925','#c28035','#2e695e'].entries()){
    box(shell,(i-1)*.009,.048,.105,.007,.013,.0015,color);
  }
  box(shell,0,.086,-.053,.003,.003,.071,'#3d3028',.001).rotation.x=-.12;
  box(shell,0,.087,-.056,.018,.006,.032,'#745e49',.003).rotation.x=-.12;
  rod(shell,[-.006,.088,-.056],[.006,.088,-.056],.011,'#392e27',18);
  for(let i=-3;i<=3;i++){
    const a=i*.34;
    box(shell,0,.088+.011*Math.cos(a),-.056+.011*Math.sin(a),.012,.0015,.0016,'#786859').rotation.x=a;
  }
  rod(shell,[0,.028,-.089],[0,.024,-.112],.007,'#514438');
  box(shell,0,.090,-.014,.095,.003,.003,'#46372b',.001);

  function cable(points,radius){
    const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)));
    mesh(parent,new TubeGeometry(curve,points.length*5,radius,7,false),'#2b201c',0,0,0);
  }
  const start=station.localToWorld(new Vector3(.005,.034,-.091));
  cable([start.toArray(),[.914,.022,.306],[.986,.01,.27],[1.046,.006,.189],
    [1.018,.006,.124],[.946,.006,.126],[.897,.006,.19],[.938,.014,.248],
    [1.021,.016,.235],[1.104,.006,.124],[1.122,.006,-.059],[1.255,.008,-.12]],.0045);
  cable([[-.499,.028,.096],[-.543,.015,.042],[-.565,.006,-.046],
    [-.472,.005,-.105],[-.432,.005,-.198],[-.527,.005,-.308],[-.572,.005,-.42]],.004);
}
