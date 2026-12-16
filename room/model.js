import {pageUV,engraving,buildRails,mat} from './frame.js';
import {addProps} from './props.js';
import * as T from './vendor/three.core.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { randomStream, paint, wall, walnut, label, speckle, idleScreen } from './surfaces.js';

export const frontZ=.935;
export const prints = [
  ['../assets/poster-voyager.webp',  -.992,.591,.343,  4],
  ['./art/spiderverse.png',         -.680,.766,.352, -4],
  ['./art/reflections.png',         -.357,.763,.219,  4],
  ['./art/cyberpunk.png',            -.065,.809,.269, -2],
  ['../assets/poster-pinoy-music.webp',.241,.714,.282, 5],
  ['./art/apricot.png',              .547,.812,.231, -5],
  ['./art/coding.png',               .927,.621,.344,  3]
];
export const photo='./art/keepsake.png';
export const panel={width:.928,height:.526,y:.352,z:.019};

export function collage(seed) {
  const rng=randomStream(seed), vary=a=>(rng()-.5)*2*a;
  const layout=prints.map(([file,x,y,width,tilt])=>({
    file,x:x+vary(.029),y:y+vary(.034),width:width*(1+vary(.085)),
    angle:T.MathUtils.degToRad(tilt+vary(3.4))
  }));
  // Let prints with similar proportions exchange slots without flipping the artwork.
  for (const [a,b] of [[0,6],[1,4],[3,5]]) {
    if (rng()<.5) [layout[a].file,layout[b].file]=[layout[b].file,layout[a].file];
  }
  return layout;
}

export function buildRoom(images,seed) {
  const scene=new T.Scene(), rng=randomStream(948);
  scene.background=new T.Color('#38241e');
  const plain=new Map();
  function group(parent,x,y,z) {
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function mesh(parent,geometry,color,x,y,z,map=null,lit=true) {
    const key=color+'-'+lit;
    if(!map&&!plain.has(key))plain.set(key,new T.MeshBasicMaterial({color,side:T.DoubleSide,vertexColors:lit}));
    const material=map?new T.MeshBasicMaterial({color,map,side:T.DoubleSide,vertexColors:lit}):plain.get(key);
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
  }
  function box(parent,x,y,z,w,h,d,color,r=0){
    return mesh(parent,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),color,x,y,z);
  }
  function face(parent,x,y,z,w,h,map,tint='#ffffff'){
    return mesh(parent,new T.PlaneGeometry(w,h),tint,x,y,z,map,false);
  }
  function cylinder(parent,x,y,z,top,bottom,h,color,n=16,map=null){
    return mesh(parent,new T.CylinderGeometry(top,bottom,h,n),color,x,y,z,map);
  }
  function rod(parent,a,b,r,color,n=10){
    const start=new T.Vector3(...a), end=new T.Vector3(...b), axis=end.clone().sub(start);
    const mid=start.lerp(end,.5);
    const m=cylinder(parent,...mid.toArray(),r,r,axis.length(),color,n);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());return m;
  }
  function geo(vertices,indices){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }

  const backdrop=face(scene,0,1.2,-.42,4.8,2.4,wall());
  // Keep the existing surface coordinates so all contact shadows stay put.
  const depth=frontZ+.42;
  const desk=face(scene,0,0,frontZ-depth/2,4.8,depth,walnut());
  const deskUV=desk.geometry.attributes.uv;
  for(let i=0;i<deskUV.count;i++)deskUV.setY(i,1-(1-deskUV.getY(i))*depth/2);
  // Extend the outer margins beyond the widest supported camera sweep.
  for(const surface of [desk,backdrop]){
    const {position,uv}=surface.geometry.attributes;
    for(let i=0;i<position.count;i++){
      position.setX(i,position.getX(i)*1.65);
      uv.setX(i,(uv.getX(i)-.5)*1.65+.5);
    }
  }
  box(scene,0,-.017,frontZ-.018,8,.033,.043,'#a35d35',.003);
  const lip=paint(3072,64,(c,w,h)=>{
    const grain=randomStream(148);
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#98532c');
    shade.addColorStop(.18,'#73391f');
    shade.addColorStop(.88,'#542b1a');
    shade.addColorStop(1,'#3c2114');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    for(let i=0;i<1700;i++){
      c.fillStyle=grain()<.55?'#30130027':'#f7ab6f1c';
      c.fillRect(w*grain(),h*grain(),grain()*132,1);
    }
  });
  face(scene,0,-.017,frontZ+.004,8,.029,lip);
  box(scene,0,-.036,frontZ-.03,8,.007,.04,'#452619',.002);
  face(scene,0,-.76,frontZ-.06,8,1.5,paint(4,128,c=>{
    const g=c.createLinearGradient(0,0,0,128);
    g.addColorStop(0,'#120b09');g.addColorStop(.14,'#291811');g.addColorStop(1,'#130d0b');
    c.fillStyle=g;c.fillRect(0,0,4,128);
  }));
  desk.rotation.x=-Math.PI/2;
  const props=addProps(scene,{group,box,mesh,cylinder,face});
  // A soft alpha shadow follows each print independently of the wall texture.
  const shadow=paint(128,128,c=>{
    c.shadowColor='#180b08';c.shadowBlur=9;c.fillStyle='#190c07';c.fillRect(10,10,108,108);
  });
  collage(seed).forEach(({file,x,y,width,angle},i)=>{
    const map=images[file],h=width*map.image.height/map.image.width;
    // Limit the top edge while letting tall prints tuck behind the display.
    const top = .99 - Math.abs(Math.sin(angle))*width/2 - Math.abs(Math.cos(angle))*h/2;
    const p=group(scene,x,Math.min(y,top-rng()*.019),-.403+i*.003);
    p.rotation.z=angle;
    const s=face(p,-.008,-.013,-.002,width*1.17,h*1.17,shadow);
    Object.assign(s.material,{transparent:true,opacity:.62,depthWrite:false});
    const paper=face(p,0,0,0,width,h,map,['#debfab','#e8c5b6','#f2d7ba','#edccb7','#ebcba8','#f1d6b8','#ebc29e'][i]);
    paper.name='Print '+file;
    if(i!==3){
      const side=i%2?1:-1;
      face(p,side*width*.44,h*.47,.0015,.083,.024,null,'#bc956c').rotation.z=-side*.57;
      if(i===0||i===6)face(p,-side*width*.45,-h*.46,.0015,.070,.021,null,'#ab855f').rotation.z=-side*.56;
    }
  });

  const laptop=group(scene,0,0,0);laptop.name='Laptop';
  const caseColor='#bda18e';
  box(laptop,0,.352,-.009,1,.61,.044,caseColor,.021);
  box(laptop,0,.352,.011,.952,.548,.014,'#281f1c',.007);
  face(laptop,0,panel.y,panel.z,panel.width,panel.height,idleScreen());
  cylinder(laptop,0,.641,.014,.007,.007,.005,'#282123').rotation.x=Math.PI/2;
  box(laptop,0,.031,.291,1.022,.053,.61,caseColor,.024);
  box(laptop,0,.016,.298,1.002,.023,.585,'#4c352c',.01);
  for(const x of [-.382,.382])rod(laptop,[x-.062,.056,.026],[x+.062,.056,.026],.022,'#8d786d');
  box(laptop,0,.058,.209,.932,.012,.296,'#30201a',.006);
  const rows=[
    Array(15).fill(1),[1,...Array(12).fill(1),2],[1.5,...Array(12).fill(1),1.5],
    [1.8,...Array(11).fill(1),2.2],[2.2,...Array(10).fill(1),2.8],[1.2,1,1.3,1.3,5.4,1.3,1.3,1.1,1.1]
  ];
  rows.forEach((row,i)=>{
    let x=-.46;
    for(const units of row){
      const w=units*.92/15;
      box(laptop,x+w/2,.071,.089+i*.048,w-.005,.022,.043,rng()>.45?'#54423a':'#4b3c37',.006);
      x+=w;
    }
  });
  box(laptop,0,.057,.468,.386,.004,.185,'#785e53',.002);
  box(laptop,0,.059,.468,.38,.003,.179,'#ad9787',.001);
  box(laptop,0,.046,.594,.159,.014,.007,'#765649',.003);

  // Inset the palm rest a little to keep the front edge visible at desk distance.
  const base=group(laptop,0,0,0);
  for(const part of [...laptop.children]){
    if(part!==base && part.position.y<.1)base.add(part);
  }
  base.scale.z=.937;
  const mug=group(scene,-.62,0,.14);
  cylinder(mug,0,.009,0,.101,.102,.018,'#926037',28,speckle());
  cylinder(mug,0,.106,0,.079,.075,.177,'#e3d4be',22);
  cylinder(mug,0,.195,0,.073,.073,.003,'#4e2417',22);
  mesh(mug,new T.TorusGeometry(.076,.005,6,22),'#ffe3bc',0,.196,0).rotation.x=Math.PI/2;
  mesh(mug,new T.TorusGeometry(.056,.012,7,16),'#e6d6be',-.078,.107,0).scale.set(.89,1.15,1);
  const decal=mesh(mug,new T.CylinderGeometry(.0787,.0767,.104,16,1,true,-.73,1.46),'#fff4e3',0,.107,0,label('nasa'));
  decal.material.alphaTest=.4;
  decal.rotation.y=.22;

  const plant=group(scene,-.87,0,-.10);
  cylinder(plant,0,.102,0,.119,.094,.204,'#bda184',14,speckle());
  cylinder(plant,0,.206,0,.121,.121,.018,'#bda184',14,speckle());
  cylinder(plant,0,.216,0,.113,.113,.004,'#382219',14);
  for(let i=0;i<31;i++){
    const a=i*2.39996, r=.035+.155*Math.sqrt(i/31),y=.51-.16*i/31+rng()*.055;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    rod(plant,[x*.14,.212,z*.14],[x,y,z],.0036,'#596021',5);
    const leaf=group(plant,x,y,z);
    leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;
    leaf.rotation.x=.21+rng()*.78;leaf.rotation.z=(rng()-.5)*.48;
    const w=.053+rng()*.03,l=.139+rng()*.059;
    const v=[[0,0,0],[-w*.67,.005,.012],[-w,-.012,l*.33],[-w*.69,-.044,l*.71],[0,-.112,l],
      [w*.69,-.044,l*.71],[w,-.012,l*.33],[w*.67,.005,.012],[0,.019,l*.31],[0,-.015,l*.68]];
    const g=geo(v,[0,1,8,1,2,8,2,9,8,2,3,9,3,4,9,0,8,7,7,8,6,6,8,9,6,9,5,5,9,4]).toNonIndexed();
    g.computeVertexNormals();
    mesh(leaf,g,['#838531','#747b27','#5d712d','#919139','#496026'][i%5],0,0,0);
    rod(leaf,v[0],v[8],.0016,'#b4ae55',4);rod(leaf,v[8],v[9],.001,'#a79e4f',4);
  }

  const frame=group(scene,.67,.113,.074);
  frame.rotation.y=-.22;frame.rotation.x=-.115;
  box(frame,0,0,0,.258,.194,.022,'#58301f',.001);
  buildRails(frame,{mesh,box,cylinder});
  face(frame,0,0,.0113,.257,.193,mat());
  const page=new T.PlaneGeometry(.238,.171,32,4);
  const uv=page.attributes.uv;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,...pageUV(uv.getX(i),1-uv.getY(i)));
  }
  mesh(frame,page,'#f8e5d5',0,0,.0117,images[photo],false);
  face(frame,0,0,-.0113,.259,.195,engraving()).rotation.y=Math.PI;
  const glass=face(frame,0,0,.0121,.252,.189,paint(128,128,c=>{
    const g=c.createLinearGradient(0,0,110,85);
    g.addColorStop(0,'#fff5ce7a');g.addColorStop(.45,'#fff9cf0d');g.addColorStop(1,'#ffb77016');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  }));
  glass.material.transparent=true;
  face(frame,.065,-.071,.021,.093,.096,label('note')).rotation.z=.085;

  const stand=group(scene,0,0,0);
  const bronze='#98562b',brass='#b37943';
  cylinder(stand,.918,.018,-.088,.124,.129,.036,bronze,24);
  cylinder(stand,.918,.039,-.088,.096,.121,.013,brass,24);
  const arm=[[.918,.045,-.088],[.918,.132,-.088],[1.035,.342,-.109],[.868,.464,-.086]];
  arm.forEach((point,i)=>{
    if(i)rod(stand,arm[i-1],point,.018,bronze);
    const [x,y,z]=point;
    rod(stand,[x,y,z-.029],[x,y,z+.029],.035,bronze,12);
    rod(stand,[x,y,z+.03],[x,y,z+.036],.022,brass,12);
  });
  const lamp=group(stand,.739,.501,-.086);lamp.rotation.z=-.256;
  const shade=box(lamp,0,0,0,.31,.069,.086,bronze,.03);
  const bulb=face(lamp,0,-.024,.041,.259,.025,null,'#fff4aa');
  bulb.rotation.x=.39;
  const glow=face(lamp,0,-.032,.055,.49,.195,paint(256,96,c=>poolGlow(c)));
  Object.assign(glow.material,{transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  function poolGlow(c){
    c.save();c.scale(1,.375);
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#ffad4caa');g.addColorStop(.46,'#fe852249');g.addColorStop(1,'#ff770000');
    c.fillStyle=g;c.fillRect(0,0,256,256);c.restore();
  }
  bakeLight(scene);
  // Batch static colored details per prop while retaining independent picking and transforms.
  for(const prop of [laptop,plant,mug])batchSolids(prop);
  const warm=[backdrop.material.map,desk.material.map];
  let dim;
  const tints=new Map();
  scene.traverse(m=>{
    if(m.isMesh && m!==bulb && m!==glow &&
      (m.material.vertexColors || m.parent===scene || m.parent===frame || m.name.startsWith('Print '))){
      tints.set(m.material,m.material.color.clone());
    }
  });
  function setLight(on){
    if(!on && !dim)dim=[wall(false),walnut(false)];
    [backdrop.material.map,desk.material.map]=on?warm:dim;
    glow.visible=on;
    bulb.material.color.set(on?'#fff4aa':'#816c61');
    const dusk=new T.Color('#7d91aa');
    for(const [material,tint] of tints){
      material.color.copy(tint);
      if(!on)material.color.multiply(dusk);
    }
  }
  scene.userData.desk={...props,frame,stand,shade,setLight,mug,plant};
  scene.updateMatrixWorld(true);
  return scene;
}

// Fixed warm key plus broad fill. Bake the diffuse response once, preserving faceted highlights.
function bakeLight(scene){
  scene.updateMatrixWorld(true);
  const p=new T.Vector3(),normal=new T.Vector3(),key=new T.Vector3(),lamp=new T.Vector3(.74,.47,-.055);
  const fill=new T.Vector3(-.65,.9,.64).normalize();
  scene.traverse(m=>{
    if(!m.isMesh||!m.material.vertexColors)return;
    const {position,normal:n}=m.geometry.attributes,colors=new Float32Array(position.count*3);
    const matrix=new T.Matrix3().getNormalMatrix(m.matrixWorld);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(matrix);
      key.subVectors(lamp,p);
      const attenuation=.64+key.lengthSq()*3.6;
      const strength=Math.max(0,normal.dot(key.normalize()))/attenuation;
      const base=.235+.39*Math.max(0,normal.dot(fill))+.09*normal.y;
      colors.set([base+strength*1.42,base*.83+strength*.79,base*.75+strength*.36],3*i);
    }
    m.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  });
}


function batchSolids(prop){
  const solids=[],positions=[],colors=[],indices=[];
  const inverse=prop.matrixWorld.clone().invert();
  const point=new T.Vector3();
  prop.traverse(m=>{
    if(!m.isMesh||m.material.map||!m.material.vertexColors)return;
    solids.push(m);
    const transform=new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld);
    const {position,color}=m.geometry.attributes;
    const tint=m.material.color,offset=positions.length/3;
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i).applyMatrix4(transform);
      positions.push(point.x,point.y,point.z);
      colors.push(color.getX(i)*tint.r,color.getY(i)*tint.g,color.getZ(i)*tint.b);
    }
    const index=m.geometry.index;
    for(let i=0;i<(index?index.count:position.count);i++)indices.push(offset+(index?index.getX(i):i));
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  for(const m of solids){m.removeFromParent();m.geometry.dispose();}
  prop.add(new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
}
