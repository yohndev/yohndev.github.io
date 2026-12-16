import {addHardware,addBadge} from './hardware.js';
import {addFigures} from './figures.js';
import {PlaneGeometry} from './vendor/three.core.min.js';
import {shelf} from './layout.js';
import {paint} from './surfaces.js';

export const artwork=['cats','batman','nightwing','uno','esp32','summit'].map(id=>'./art/'+id+'.png');

// Models use local dimensions before being placed on the shelf.
export function addCollection(scene,images,tools){
  const {group,mesh,box,face}=tools;
  const top=shelf.high+shelf.board/2,mid=shelf.low+shelf.board/2;
  const shadow=paint(128,96,c=>{
    c.translate(64,48);c.scale(64,48);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#190d08ef');g.addColorStop(.48,'#25140ba6');g.addColorStop(1,'#23140800');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
  });
  function item(name,x,y,z,height,width,depth,yaw=0){
    const prop=group(scene,x,y+height/2,z);
    prop.name=name;prop.scale.setScalar(height);prop.rotation.y=yaw;
    if(depth){
      const shade=face(scene,x,y+.0004,z,width,depth,shadow);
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
  const books=[
    ['If Cats Disappeared from the World',-2.333,.249,.650,.104,'#f2dda0',.127],
    ['Absolute Batman — The Zoo',-2.355,.305,.665,.113,'#26272b',-.039],
    ['Nightwing — Leaping Into the Light',-2.366,.273,.647,.094,'#172c4e',-.095]
  ];
  let level=top;
  // Largest book on the bottom. The spine points out and the cover faces up.
  for(const i of [1,2,0]){
    const [title,x,h,w,d,tint,angle]=books[i];
    const p=item(title,x,level,[-.242,-.246,-.238][i],h,.353,.229,angle);
    p.position.y=level+h*d/2;
    p.rotation.set(-Math.PI/2,Math.PI/2+angle,0,'YXZ');
    level+=h*(d+.001);
    box(p,0,0,0,w-.024,.98,d-.014,'#eadbb8',.004);
    for(const side of [-1,1])box(p,0,0,side*(d-.008)/2,w,1,.008,tint,.003);
    box(p,-w/2+.009,0,0,.025,1,d,tint,.01);
    for(let j=1;j<6;j++)box(p,w/2-.011,0,d*(j/6-.5),.002,.968,.0018,'#b9a47f');
    print(p,i,w,1,d/2+.0007);
    const spine=paint(640,72,c=>{
      c.fillStyle=tint;c.fillRect(0,0,640,72);
      c.fillStyle=i?'#e6f4ff':'#58432a';c.font='bold 32px serif';c.textAlign='center';
      c.fillText(title,320,48,590);
    });
    const label=face(p,-w/2-.004,0,0,.98,d*.8,spine);
    label.rotation.order='YXZ';label.rotation.y=-Math.PI/2;label.rotation.z=-Math.PI/2;
  }
  addFigures({item,top,mid,tools});
  addHardware({item,print,tools});
  addBadge({scene,item,print,tools});
}
