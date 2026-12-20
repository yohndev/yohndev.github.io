import {addCollection} from './collection.js';
import {addLibrary} from './library.js';
import {addRadio} from './radio.js';
import {addDesktopDetails} from './desktop-details.js';
import {addShelf} from './shelf.js';
import {frame as picture} from './layout.js';
import {applyReflections} from './reflections.js';
import {bakeLight,batchSolids,lightSwitch} from './lighting.js';
import {addBotanics} from './botanics.js';
import {addLamp} from './lamp.js';
import {frameShadow,laptopDetails} from './details.js';
import {pageUV,engraving,buildRails,mat} from './frame.js';
import {addProps} from './props.js';
import * as T from './vendor/three.core.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { randomStream, paint, maskingTape, wall, walnut, label, idleScreen } from './surfaces.js';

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
export const wallpaper='./art/skyline.png';
export const icons='./art/yohan-os.svg';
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
  scene.background=new T.Color('#242633');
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
  // Fold back the outer strip of each texture rather than stretching a single
  // edge pixel across the entire wall when looking down the shelf.
  for(const surface of [desk,backdrop]){
    const {width,height}=surface.geometry.parameters;
    const margin=new T.PlaneGeometry(width,height,3,1);
    const {position,uv}=margin.attributes;
    for(let i=0;i<position.count;i++){
      position.setX(i,[-4.25,-2.4,2.4,4.25][i%4]);
      uv.setX(i,[.22,0,1,.78][i%4]);
      uv.setY(i,surface.geometry.attributes.uv.getY(i<4?0:2));
    }
    surface.geometry.dispose();
    surface.geometry=margin;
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
  desk.userData.finish='wood';
  const props=addProps(scene,{group,box,mesh,cylinder,face});
  // A soft alpha shadow follows each print independently of the wall texture.
  const shadow=paint(128,128,c=>{
    c.shadowColor='#180b08';c.shadowBlur=9;c.fillStyle='#190c07';c.fillRect(10,10,108,108);
  });
  const tapeMap=maskingTape();
  collage(seed).forEach(({file,x,y,width,angle},i)=>{
    const map=images[file],h=width*map.image.height/map.image.width;
    // Limit the top edge while letting tall prints tuck behind the display.
    const top = .99 - Math.abs(Math.sin(angle))*width/2 - Math.abs(Math.cos(angle))*h/2;
    const p=group(scene,x,Math.min(y,top-rng()*.019),-.403+i*.003);
    p.rotation.z=angle;
    const s=face(p,-.008,-.013,-.002,width*1.17,h*1.17,shadow);
    Object.assign(s.material,{transparent:true,opacity:.62,depthWrite:false});
    // A loose paper edge catches a sliver of light. Keep taped corners flush
    // and all four UV corners intact, including the full title on each print.
    const sheet=new T.PlaneGeometry(width,h,18,16);
    const {position,uv}=sheet.attributes;
    const grain=new T.Float32BufferAttribute(position.count*3,3);
    const free=i%2?1:-1;
    for(let j=0;j<position.count;j++){
      const u=uv.getX(j),v=uv.getY(j);
      const side=free>0?u:1-u;
      const curl=Math.pow(side,6)*Math.pow(1-v,4);
      const wave=Math.sin(7*u+i)*Math.sin(Math.PI*v);
      const bent=(i===0||i===6)?0:curl;
      position.setZ(j,.006*bent+.00085*wave);
      const shade=1-.24*bent+.045*wave;
      grain.setXYZ(j,shade,shade,shade);
    }
    sheet.computeVertexNormals();
    sheet.setAttribute('color',grain);
    const paper=mesh(p,sheet,['#debfab','#e8c5b6','#f2d7ba','#edccb7','#ebcba8','#f1d6b8','#ebc29e'][i],0,0,0,map,false);
    paper.material.vertexColors=true;
    paper.name='Print '+file;
    if(i!==3){
      const side=i%2?1:-1;
      const tape=face(p,side*width*.44,h*.47,.0015,.083,.024,tapeMap,'#efca92');
      tape.rotation.z=-side*.57;
      Object.assign(tape.material,{transparent:true,opacity:.79,depthWrite:false});
      tape.name='Tape';
      if(i===0||i===6){
        const corner=face(p,-side*width*.45,-h*.46,.0015,.070,.021,tapeMap,'#bc986c');
        Object.assign(corner.material,{transparent:true,opacity:.86,depthWrite:false});
        corner.name='Tape';
        corner.rotation.z=-side*.56;
      }
    }
  });

  const laptop=group(scene,0,0,0);laptop.name='Laptop';
  const caseColor='#af9279';
  box(laptop,0,.352,-.009,1,.61,.044,caseColor,.021);
  box(laptop,0,.352,.011,.952,.548,.014,'#281f1c',.007);
  face(laptop,0,panel.y,panel.z,panel.width,panel.height,idleScreen(images[wallpaper]?.image,images[icons]?.image));
  cylinder(laptop,0,.641,.014,.007,.007,.005,'#282123').rotation.x=Math.PI/2;
  box(laptop,0,.031,.291,1.022,.053,.61,caseColor,.024);
  box(laptop,0,.016,.298,1.002,.023,.585,'#4c352c',.01);
  // Paired end sleeves sit just below the display opening.
  for(const x of [-.382,.382]){
    rod(laptop,[x-.066,.056,.026],[x+.066,.056,.026],.019,'#473833',16);
    rod(laptop,[x-.042,.056,.026],[x+.042,.056,.026],.021,'#968272',16);
    for(const sign of [-1,1]){
      rod(laptop,[x+sign*.046,.056,.026],[x+sign*.064,.056,.026],.0215,caseColor,16);
    }
  }
  box(laptop,0,.058,.209,.932,.012,.296,'#30201a',.006);
  box(laptop,0,.057,.468,.386,.004,.185,'#785e53',.002);
  box(laptop,0,.059,.468,.38,.003,.179,'#ad9787',.001);
  box(laptop,0,.046,.594,.159,.014,.007,'#765649',.003);

  // Inset the palm rest a little to keep the front edge visible at desk distance.
  laptopDetails(laptop,{box,face,cylinder});
  const base=group(laptop,0,0,0);
  for(const part of [...laptop.children]){
    if(part!==base && part.position.y<.1)base.add(part);
  }
  base.scale.z=.937;
  laptop.traverse(m=>{
    if(!m.isMesh||m.userData.finish)return;
    if(m.name==='Palm rest'||m.material.color.getHex()===0xaf9279||m.geometry.type==='CylinderGeometry'){
      m.userData.finish='metal';
    }else if(m.material.vertexColors)m.userData.finish='plastic';
  });
  const shelf=addShelf(scene,{group,box,face});
  const {plant,mug}=addBotanics(scene,{group,mesh,box,face,cylinder,rod,geo});
  const shadowFrame=frameShadow(scene,{face});
  const frame=group(scene,picture.x,.113*picture.scale,picture.z);
  frame.scale.setScalar(picture.scale);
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
  glass.userData.finish='glass';
  face(frame,.103,-.012,.021,.093,.096,label('note')).rotation.z=.085;

  const {stand,shade,glow,bulb,inside}=addLamp(scene,{group,box,cylinder,rod,mesh,face});
  const details=group(scene,0,0,0);
  details.name='Desk collection';
  const tools={group,box,mesh,cylinder,face,rod,geo};
  addLibrary(details,tools);
  addRadio(details,tools);
  addDesktopDetails(details,tools,tapeMap);
  addCollection(details,images,tools);
  bakeLight(scene);
  // Batch static colored details per prop while retaining independent picking and transforms.
  for(const prop of [laptop,plant,mug,stand,props.body,props.clock,details])batchSolids(prop);
  const setReflections=applyReflections(scene);
  const setDiffuse=lightSwitch(scene,frame,shade,backdrop,desk);
  const warm=[backdrop.material.map,desk.material.map];
  let dim;
  function setLight(on){
    if(!on && !dim)dim=[wall(false),walnut(false)];
    [backdrop.material.map,desk.material.map]=on?warm:dim;
    glow.visible=on;
    // Let the bulb drive the wide halo, even when the shade itself stays copper.
    bulb.material.color.set(on?'#fff4c0':'#353338').multiplyScalar(on?2.45:1);
    inside.material.color.set(on?'#ffffff':'#403a43');
    setDiffuse(on);
    setReflections(on);
  }
  setLight(true);
  scene.userData.desk={...props,details,shelf,frame,stand,shade,setLight,mug,plant,shadowFrame};
  scene.updateMatrixWorld(true);
  return scene;
}
