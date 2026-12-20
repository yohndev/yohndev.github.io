import {addHardware,addBadge} from './hardware.js';
import {addFigures} from './figures.js';
import {PlaneGeometry} from './vendor/three.core.min.js';
import {shelf} from './layout.js';
import {paint,randomStream} from './surfaces.js';

export const artwork=['cats','batman','nightwing','uno','esp32','summit'].map(id=>'./art/'+id+'.png');

// Models use local dimensions before being placed on the shelf.
export function addCollection(scene,images,tools){
  const {group,mesh,box,face}=tools;
  const top=shelf.high+shelf.board/2;
  const shadow=paint(128,96,c=>{
    c.translate(64,48);c.scale(64,48);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#190d08ed');g.addColorStop(.32,'#25140baa');
    g.addColorStop(.65,'#23140838');g.addColorStop(1,'#23140800');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
  });
  // Soft rectangular contacts follow the corners of each book and PCB.
  const flatShadow=paint(128,128,c=>{
    c.shadowColor='#271708c4';c.shadowBlur=7;
    c.fillStyle='#211209be';c.fillRect(11,11,106,106);
  });
  function item(name,x,y,z,height,width,depth,yaw=0,contact=shadow){
    const prop=group(scene,x,y+height/2,z);
    prop.name=name;prop.scale.setScalar(height);prop.rotation.y=yaw;
    if(depth){
      const shade=face(scene,x,y+.0004,z,width,depth,contact);
      shade.rotation.x=-Math.PI/2;shade.rotation.z=yaw;
      Object.assign(shade.material,{transparent:true,depthWrite:false});
    }
    return prop;
  }
  // Sample a photographed rectangular surface by its four image-space corners.
  function print(parent,index,w,h,z,corners){
    const plane=new PlaneGeometry(w,h,16,20),uv=plane.attributes.uv;
    if(corners)for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i);
      const [a,b,c,d]=corners;
      const sample=k=>(1-v)*(a[k]*(1-u)+b[k]*u)+v*(d[k]*(1-u)+c[k]*u);
      uv.setXY(i,sample(0),1-sample(1));
    }
    const map=images[artwork[index]];
    const sheet=mesh(parent,plane,map?'#fffaf2':'#ac9175',0,0,z,map,false);
    sheet.userData.artwork=true;
    return sheet;
  }
  const pages=paint(512,96,(c,w,h)=>{
    const rng=randomStream(400);
    c.fillStyle='#dec59a';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y++){
      c.fillStyle=rng()<.44?'#94673957':'#fff4da77';
      c.fillRect(0,y,w*rng()+w*.35,1);
    }
    const edge=c.createLinearGradient(0,0,0,h);
    edge.addColorStop(0,'#362113a3');edge.addColorStop(.22,'#36211300');
    edge.addColorStop(.87,'#36211300');edge.addColorStop(1,'#36211380');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
  });
  const books=[
    ['If Cats Disappeared from the World',-.982,.225,.650,.104,'#f2dda0',.127],
    ['Absolute Batman — The Zoo',-.991,.269,.665,.113,'#26272b',-.039],
    ['Nightwing — Leaping Into the Light',-1.0,.246,.647,.094,'#172c4e',-.095]
  ];
  let level=top;
  // Largest book on the bottom. The spine points out and the cover faces up.
  for(const i of [1,2,0]){
    const [title,x,h,w,d,tint,angle]=books[i];
    const p=item(title,x,level,[-.227,-.231,-.224][i],h,h*1.2,h*w*1.2,angle,flatShadow);
    p.position.y=level+h*d/2;
    p.rotation.set(-Math.PI/2,Math.PI/2+angle,0,'YXZ');
    level+=h*(d+.001);
    box(p,0,0,0,w-.024,.98,d-.014,'#eadbb8',.004);
    for(const side of [-1,1])box(p,0,0,side*(d-.008)/2,w,1,.008,tint,.003);
    box(p,-w/2+.009,0,0,.025,1,d,tint,.01);
    for(let j=1;j<6;j++)box(p,w/2-.011,0,d*(j/6-.5),.002,.968,.0018,'#b9a47f');
    const exposed=face(p,0,-.4905,0,w-.026,d-.014,pages,'#d6c6ad');
    exposed.rotation.x=Math.PI/2;
    exposed.userData.artwork=true;
    print(p,i,w,1,d/2+.0007).userData.finish='paper';
    const spine=paint(640,72,c=>{
      c.fillStyle=tint;c.fillRect(0,0,640,72);
      const shade=c.createLinearGradient(0,0,0,72);
      shade.addColorStop(0,'#17101bc9');shade.addColorStop(.17,'#ffebbf36');
      shade.addColorStop(.48,'#f8e9da09');shade.addColorStop(1,'#1c1125c7');
      c.fillStyle=shade;c.fillRect(0,0,640,72);
      // Printed cloth, worn folds and a different binding for each volume.
      const noise=randomStream(721+i);
      for(let j=0;j<1500;j++){
        c.fillStyle=noise()<.5?'#fff4da15':'#190c1717';
        c.fillRect(noise()*640,noise()*72,1+noise()*4,1);
      }
      c.textAlign='center';
      if(i===0){
        c.fillStyle='#604622';
        c.font='bold 31px Georgia, serif';
        c.fillText(title,320,47,535);
        for(const x of [19,25,614,620])c.fillRect(x,5,2,62);
      }else{
        c.fillStyle=i===1?'#e48243':'#56b6ee';
        c.fillRect(12,6,8,60);
        c.fillRect(620,6,8,60);
        c.font='900 36px Arial, sans-serif';
        c.fillText(i===1?'ABSOLUTE BATMAN':'NIGHTWING',216,49,342);
        c.fillStyle='#f6eee0';
        c.font='bold 22px Arial, sans-serif';
        c.fillText(i===1?'THE ZOO':'LEAPING INTO THE LIGHT',500,45,190);
      }
    });
    const binding=new PlaneGeometry(.98,d*.87,1,8);
    const points=binding.attributes.position;
    for(let j=0;j<points.count;j++){
      const offset=2*binding.attributes.uv.getY(j)-1;
      points.setZ(j,.005*(1-offset*offset));
    }
    binding.computeVertexNormals();
    const label=mesh(p,binding,'#f2e8d9',-w/2-.004,0,0,spine,false);
    label.userData.artwork=true;label.userData.finish='paper';
    label.rotation.order='YXZ';label.rotation.y=-Math.PI/2;label.rotation.z=-Math.PI/2;
  }
  addFigures({item,top,bookTop:level,tools});
  addHardware({item,print,tools,flatShadow});
  addBadge({scene,item,print,tools});
}
