import {lamp} from './layout.js';
import {BackSide,FrontSide,AdditiveBlending,TorusGeometry,LatheGeometry,Vector2,CylinderGeometry,TubeGeometry,CatmullRomCurve3,Vector3} from './vendor/three.core.min.js';
import {paint,randomStream} from './surfaces.js';

export function addLamp(scene,{group,box,cylinder,rod,mesh,face}){
  const stand=group(scene,lamp.x-.918*lamp.scale,0,lamp.z+.088*lamp.scale);
  stand.scale.setScalar(lamp.scale);
  const bronze='#ae623f',brass='#dfb272';
  cylinder(stand,.918,.009,-.088,.128,.126,.018,'#3a2521',40);
  cylinder(stand,.918,.023,-.088,.121,.128,.019,bronze,40);
  cylinder(stand,.918,.036,-.088,.099,.12,.009,'#c47a4b',40);
  cylinder(stand,.918,.047,-.088,.042,.054,.016,brass,28);
  // Two shallow steps seat the Bakelite switch in its brass ferrule.
  cylinder(stand,.97,.043,-.038,.018,.019,.005,brass,24);
  cylinder(stand,.97,.049,-.038,.014,.015,.011,'#442e24',20);
  box(stand,.97,.055,-.038,.015,.002,.002,'#e2ca9a');
  mesh(stand,new TorusGeometry(.12,.0017,4,40),brass,.918,.033,-.088).rotation.x=Math.PI/2;
  const arm=[[.918,.045,-.088],[.918,.132,-.088],[1.035,.342,-.109],[.830,.526,-.11]];
  const cable=new CatmullRomCurve3([[.92,.047,-.12],[.94,.15,-.123],[1.055,.342,-.145],[.84,.548,-.132],[.78,.55,-.11]].map(p=>new Vector3(...p)));
  mesh(stand,new TubeGeometry(cable,36,.004,6,false),'#382420',0,0,0);
  arm.forEach(([x,y,z],i)=>{
    if(i){
      for(const dz of [-.016,.016]){
        const [a,b,c]=arm[i-1];
        rod(stand,[a,b,c+dz],[x,y,z+dz],.011,bronze,14);
        rod(stand,[a-.008,b+.004,c+dz+.005],[x-.008,y+.004,z+dz+.005],.002,brass,8);
      }
    }
    if(!i)return;
    rod(stand,[x,y,z-.031],[x,y,z+.031],.026,bronze,24);
    rod(stand,[x,y,z+.031],[x,y,z+.033],.020,'#633626',24);
    rod(stand,[x,y,z+.033],[x,y,z+.036],.017,brass,24);
    rod(stand,[x,y,z+.036],[x,y,z+.039],.008,'#66422e',12);
    box(stand,x,y,z+.039,.012,.002,.001,'#261813').rotation.z=i*.85;
  });
  const head=group(stand,.747,.511,-.084);
  head.rotation.order='ZXY';head.rotation.z=-.32;head.rotation.x=-.28;
  rod(stand,arm[3],[.765,.564,-.104],.018,bronze,20);
  cylinder(head,0,.075,0,.036,.041,.045,bronze,32);
  cylinder(head,0,.092,0,.036,.036,.006,brass,32);
  cylinder(head,0,.084,0,.037,.038,.004,'#642e1e',32);
  const copper=paint(768,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    for(const [u,tone] of [[0,'#6d331e'],[.18,'#44201b'],[.32,'#874228'],[.406,'#b06548'],
      [.426,'#c88259'],[.445,'#da9c71'],[.46,'#d28d64'],[.50,'#9c4e32'],[.60,'#562820'],
      [.67,'#d09056'],[.71,'#42211b'],[1,'#6d331e']])g.addColorStop(u,tone);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const patina=c.createLinearGradient(0,0,0,h);
    patina.addColorStop(0,'#230d0688');patina.addColorStop(.46,'#2a100500');patina.addColorStop(1,'#ffad6038');
    c.fillStyle=patina;c.fillRect(0,0,w,h);
    // The punched vents and fine spun bands share the shade's copper atlas.
    for(let x=8;x<w;x+=24){
      c.fillStyle='#ffce9870';
      c.fillRect(x,19,14,10);
      c.fillStyle='#39171b';
      c.fillRect(x,17,14,9);
    }
    for(const y of [35,232,241]){
      c.fillStyle='#38140e66';c.fillRect(0,y,w,2);
      c.fillStyle='#ffdea782';c.fillRect(0,y+2,w,1);
    }
    const random=randomStream(781);
    for(let i=0;i<460;i++){
      c.fillStyle=random()>.4?'#43170b14':'#ffe3bd18';
      c.fillRect(random()*w,random()*h,random()*w*.3,.65);
    }
  });
  const shade=mesh(head,new CylinderGeometry(.052,.146,.147,48,1,true,Math.PI),'#ffffff',0,0,0,copper,false);
  shade.material.side=FrontSide;
  shade.userData.finish='copper';
  const reflector=paint(128,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#fff0cf');g.addColorStop(.63,'#f6af81');g.addColorStop(1,'#bd684a');
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const inside=mesh(head,shade.geometry,'#ffffff',0,0,0,reflector,false);
  inside.material.side=BackSide;
  cylinder(head,0,.073,0,.049,.052,.006,bronze,40);
  mesh(head,new TorusGeometry(.146,.003,6,48),brass,0,-.0735,0).rotation.x=Math.PI/2;
  // Keep a flat centre on the frosted diffuser, with a rolled glass edge.
  const diffuser=[[0,-.011],[.049,-.011],[.056,-.009],[.059,-.004],[.059,.011],[0,.011]];
  const bulb=mesh(head,new LatheGeometry(diffuser.map(([r,y])=>new Vector2(r,y)),36),
    '#fff4c0',0,-.075,0,null,false);
  const glow=face(stand,.713,.43,.096,.76,.56,paint(384,256,(c,w,h)=>{
    c.scale(w,h);
    const g=c.createRadialGradient(.5,.5,0,.5,.5,.5);
    g.addColorStop(0,'#fff5cf88');
    g.addColorStop(.17,'#ffd78750');
    g.addColorStop(.42,'#ffb8651d');
    g.addColorStop(.72,'#ff9d6404');
    g.addColorStop(1,'#ff975d00');
    c.fillStyle=g;c.fillRect(0,0,1,1);
  }));
  Object.assign(glow.material,{transparent:true,blending:AdditiveBlending,depthWrite:false});
  stand.traverse(part=>{
    if(part.isMesh&&part.material.vertexColors&&part.geometry.type!=='TubeGeometry'){
      part.userData.finish='metal';
    }
  });
  return {stand,shade,glow,bulb,inside};
}
