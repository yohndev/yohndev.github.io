import {bulbPosition,shelf} from './layout.js';
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Matrix3,MathUtils,Mesh,MeshBasicMaterial,Vector3} from './vendor/three.core.min.js';

const smooth=MathUtils.smoothstep;
const lamp=new Vector3(...bulbPosition);
const windowFill=new Vector3(-.68,.64,.36).normalize();

// Bake both light states before batching. A broad amber source rakes across
// the left side while the lamp is on. The monitor and LEDs carry the dark scene.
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
      const amber=sideLight*(1-.74*smooth(p.x,-1.05,.60));
      const contact=.51+.49*smooth(p.y,-.012,.085);
      const recess=mesh.parent.userData.shelf
        ? .52+.48*smooth(p.z,shelf.back,shelf.front):1;
      // A little occlusion beneath the heads, and where the feet meet the shelf.
      const height=figure?(p.y-figure.position.y)/figure.scale.y:0;
      const neck=phosphor ? .08 : 0;
      const occlusion=figure?(.56+.44*smooth(height,-.505,-.415))*
        (1-.29*(1-smooth(Math.abs(height-neck),.006,.095))):1;
      if(figure){
        const keySide=Math.max(0,n.dot(key));
        const base=(.26+.32*up+.21*front+.24*sideLight)*occlusion;
        const light=base+(.55*keySide+.14*amber)*occlusion;
        if(phosphor){
          const resin=.125+.655*light;
          lit.setXYZ(i,resin*1.03,resin,resin*(.89+.34*up));
          const glow=.27+.76*base;
          dim.setXYZ(i,glow*.76,glow*1.09,glow*.61);
        }else{
          lit.setXYZ(i,light*1.17,light*1.02,light*.87);
          dim.setXYZ(i,base*.12,base*.19,base*.24);
        }
        continue;
      }
      const visibility=occlusion*contact*(.79+.21*smooth(p.z,-.17,.24))*recess;
      const ambient=visibility*(.119+.355*sideLight+.148*front+.104*up);
      // The teal panel illuminates the keys and the inward faces of nearby props.
      const screen=Math.max(0,1-Math.abs(p.z)*2.6)*Math.max(0,1-Math.abs(p.x)*1.42)*
        (.58*up+.22*Math.max(0,-n.z)+.12*Math.max(0,-n.x*Math.sign(p.x)));
      const r=ambient*.585+screen*.055;
      const g=ambient*.738+screen*.51;
      const b=ambient*.995+screen*.47;
      dim.setXYZ(i,ambient*.09+screen*.058,ambient*.15+screen*.58,ambient*.22+screen*.53);

      // The hood shades the upper wall. Soft cutoffs and a broad secondary
      // source on the walnut keep the undersides warm without flattening them.
      const down=.30+.70*smooth(key.y,-.15,.53);
      const direct=recess*down*Math.max(0,(n.dot(key)+.105)/1.105)/(.29+2.23*distanceSq);
      const poolDistance=(p.x-lamp.x)**2+(p.z-.20)**2;
      const reflected=(.35+.65*Math.max(0,-n.y))/
        (1+2.45*poolDistance+7.1*p.y*p.y);
      const spill=visibility*(.125+.084*front+.10*sideLight+.09*up+.44*reflected);
      // Thin edges transmit the fill even when the blade faces away.
      // Each leaf occupies the inner 94% of one of three atlas columns.
      let transmission=0;
      if(leaf){
        const u=mesh.geometry.attributes.uv.getX(i)*3;
        const edge=smooth(Math.abs(u-Math.floor(u)-.5),.23,.47);
        transmission=edge*(.18+.52*Math.abs(n.dot(windowFill)));
      }
      const fill=visibility*(amber*(.35+.18*up)+transmission);
      lit.setXYZ(i,r+spill+fill+direct*1.73,
        g+spill*.66+fill*.64+direct*1.02,b+spill*.35+fill*.31+direct*.51);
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

export function lightSwitch(scene,frame,shade){
  const bakes=[],surfaces=new Map();
  const cool=new Color('#455972');
  scene.traverse(m=>{
    if(!m.isMesh)return;
    const {color,lampOff}=m.geometry.attributes;
    if(lampOff){
      bakes.push({geometry:m.geometry,color,lampOff});
      return;
    }
    if(m.userData.artwork||m.parent===scene||m.parent===frame||m.name.startsWith('Print ')||m===shade||
      m.name==='Tape'||m.name==='Key legends'||m.name==='Palm rest'){
      surfaces.set(m.material,m.material.color.clone());
    }
  });
  return on=>{
    for(const {geometry,color,lampOff} of bakes)geometry.setAttribute('color',on?color:lampOff);
    for(const [material,original] of surfaces){
      material.color.copy(original);
      if(!on)material.color.multiply(cool);
    }
  };
}
