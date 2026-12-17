import {bulbPosition,shelf} from './layout.js';
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Matrix3,MathUtils,Mesh,MeshBasicMaterial,Vector3} from './vendor/three.core.min.js';

const smooth=MathUtils.smoothstep;
const lamp=new Vector3(...bulbPosition);
const windowFill=new Vector3(-.68,.64,.36).normalize();

// Both bakes share the same dusk exposure. Direct light falls off faster than the reflected light.
function lampWeight(distanceSq){
  return 1-smooth(Math.sqrt(distanceSq),.45,1.15);
}

export function bakeLight(scene){
  scene.updateMatrixWorld(true);
  const p=new Vector3(),n=new Vector3(),key=new Vector3();
  scene.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.material.vertexColors||mesh.name.startsWith('Print '))return;
    const {position,normal}=mesh.geometry.attributes;
    let figure=mesh.parent;
    while(figure&&!figure.userData.figure)figure=figure.parent;
    const leaf=mesh.userData.finish==='leaf';
    const phosphor=mesh.userData.finish==='phosphor';
    const lit=new Float32BufferAttribute(position.count*3,3);
    const dim=new Float32BufferAttribute(position.count*3,3);
    const matrix=new Matrix3().getNormalMatrix(mesh.matrixWorld);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(matrix);
      key.subVectors(lamp,p);
      const distanceSq=key.lengthSq();
      key.normalize();
      const up=Math.max(n.y,0),front=Math.max(n.z,0);
      const sideLight=Math.max(0,n.dot(windowFill));
      const sky=sideLight*(1-.74*smooth(p.x,-1.05,.60));
      const contact=.51+.49*smooth(p.y,-.012,.085);
      const recess=mesh.parent.userData.shelf
        ? .52+.48*smooth(p.z,shelf.back,shelf.front):1;
      // A little occlusion beneath the heads, and where the feet meet the shelf.
      const height=figure?(p.y-figure.position.y)/figure.scale.y:0;
      const neck=phosphor ? .08 : 0;
      const occlusion=figure?(.56+.44*smooth(height,-.505,-.415))*
        (1-.29*(1-smooth(Math.abs(height-neck),.006,.095))):1;
      // The collection catches diffuse bounce from the wall.
      if(figure){
        const base=(.21+.27*up+.18*front+.34*sideLight)*occlusion;
        if(phosphor){
          const glow=.28+.72*base;
          dim.setXYZ(i,glow*.85,glow*1.06,glow*.67);
        }else{
          dim.setXYZ(i,base*.58,base*.78,base*1.14);
        }
        const bounce=base*(phosphor ? .22:.47);
        lit.setXYZ(i,dim.getX(i)+bounce,dim.getY(i)+bounce*.50,dim.getZ(i)+bounce*.18);
        continue;
      }
      const visibility=occlusion*contact*(.79+.21*smooth(p.z,-.17,.24))*recess;
      const ambient=visibility*(.119+.355*sideLight+.148*front+.104*up);
      // The teal panel illuminates the keys and the inward faces of nearby props.
      const screen=Math.max(0,1-Math.abs(p.z)*2.6)*Math.max(0,1-Math.abs(p.x)*1.42)*
        (.58*up+.22*Math.max(0,-n.z)+.12*Math.max(0,-n.x*Math.sign(p.x)));
      const weight=lampWeight(distanceSq);
      const down=.30+.70*smooth(key.y,-.15,.53);
      const direct=recess*down*Math.max(0,(n.dot(key)+.105)/1.105)/(.29+2.23*distanceSq);
      const poolDistance=(p.x-lamp.x)**2+(p.z-.20)**2;
      const reflected=(.35+.65*Math.max(0,-n.y))/
        (1+2.45*poolDistance+7.1*p.y*p.y);
      const spill=visibility*(.08+.08*front+.09*up+.44*reflected);
      // Thin edges transmit the fill even when the blade faces away.
      // Each leaf occupies the inner 94% of one of three atlas columns.
      let transmission=0;
      if(leaf){
        const u=mesh.geometry.attributes.uv.getX(i)*3;
        const edge=smooth(Math.abs(u-Math.floor(u)-.5),.23,.47);
        transmission=edge*(.18+.52*Math.abs(n.dot(windowFill)));
      }
      const fill=visibility*(sky*(.27+.12*up)+transmission*.65);
      const r=ambient*.55+screen*.055+fill*.38;
      const g=ambient*.76+screen*.51+fill*.66;
      const b=ambient*1.16+screen*.47+fill*1.04;
      dim.setXYZ(i,r,g,b);
      // Warm bounce reaches shaded surfaces, with the strongest pool below the bulb.
      const bounce=visibility*(.16+.19*front+.24*up+.14*sideLight+.32*reflected);
      const beam=weight*(spill+direct);
      lit.setXYZ(i,r+bounce+beam*2.04,
        g+bounce*.50+beam*1.21,b+bounce*.18+beam*.54);
    }
    mesh.geometry.setAttribute('color',lit);
    mesh.geometry.setAttribute('lampOff',dim);
  });
}

// Merge by surface finish so each draw retains the correct specular response.
export function batchSolids(prop){
  const groups=new Map(), inverse=prop.matrixWorld.clone().invert();
  prop.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material.transparent||mesh.material.map||!mesh.material.vertexColors)return;
    const finish=mesh.userData.finish||'matte';
    if(!groups.has(finish))groups.set(finish,[]);
    groups.get(finish).push(mesh);
  });
  const point=new Vector3(),n=new Vector3();
  for(const [finish,solids] of groups){
    const positions=[],normals=[],indices=[],warm=[],cool=[];
    for(const mesh of solids){
      const transform=inverse.clone().multiply(mesh.matrixWorld);
      const normalMatrix=new Matrix3().getNormalMatrix(transform);
      const {position,normal,color,lampOff}=mesh.geometry.attributes;
      const tint=mesh.material.color,offset=positions.length/3;
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i).applyMatrix4(transform);
        n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);
        positions.push(point.x,point.y,point.z);
        normals.push(n.x,n.y,n.z);
        warm.push(color.getX(i)*tint.r,color.getY(i)*tint.g,color.getZ(i)*tint.b);
        cool.push(lampOff.getX(i)*tint.r,lampOff.getY(i)*tint.g,lampOff.getZ(i)*tint.b);
      }
      const index=mesh.geometry.index;
      for(let i=0;i<(index?index.count:position.count);i++)indices.push(offset+(index?index.getX(i):i));
      mesh.removeFromParent();mesh.geometry.dispose();
    }
    const geometry=new BufferGeometry();
    geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new Float32BufferAttribute(warm,3));
    geometry.setAttribute('lampOff',new Float32BufferAttribute(cool,3));
    geometry.setIndex(indices);
    const batch=new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide,vertexColors:true}));
    batch.userData.finish=finish;
    prop.add(batch);
  }
}

export function lightSwitch(scene,frame,shade,backdrop,desk){
  const bakes=[],surfaces=new Map();
  const point=new Vector3();
  const dusk=new Color('#939fba');
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const {color,lampOff}=m.geometry.attributes;
    if(lampOff){
      bakes.push({geometry:m.geometry,color,lampOff});
      return;
    }
    if(m.userData.artwork||m.parent===scene||m.parent===frame||m.name.startsWith('Print ')||m===shade||
      m.name==='Tape'||m.name==='Key legends'||m.name==='Palm rest'){
      // Wall and tabletop have their lighting painted into the maps.
      if(m===backdrop||m===desk)return;
      const color=m.material.color;
      const off=color.clone().multiply(dusk);
      const weight=lampWeight(m.getWorldPosition(point).distanceToSquared(lamp));
      const on=color.clone().multiply(new Color(.83+.39*weight,.79+.27*weight,.76+.12*weight));
      surfaces.set(m.material,{on,off});
    }
  });
  return on=>{
    for(const {geometry,color,lampOff} of bakes)geometry.setAttribute('color',on?color:lampOff);
    for(const [material,state] of surfaces)material.color.copy(on?state.on:state.off);
  };
}
