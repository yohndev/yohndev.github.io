import {plant as pot,mug as cup} from './layout.js';
import * as T from './vendor/three.core.min.js';
import {paint, randomStream, label} from './surfaces.js';

// The lathe seam sits behind the vessel. The two narrow bands follow the
// sweep of glaze facing the lamp and the much dimmer screen reflection.
function glaze(clay){
  return paint(512,256,(c,w,h)=>{
    const rng=randomStream(clay?95:35);
    const g=c.createLinearGradient(0,0,w,0);
    const stops=clay
      ? [[0,'#895035'],[.34,'#a66542'],[.49,'#be744e'],[.62,'#e3986a'],[.73,'#a05d47'],[1,'#895035']]
      : [[0,'#968877'],[.29,'#d1c7b4'],[.38,'#fff8e5'],[.43,'#e1d4be'],[.56,'#efe8cd'],[.645,'#fffefa'],[.66,'#fffff5'],[.68,'#e4d8bf'],[1,'#968877']];
    for(const [x,color] of stops)g.addColorStop(x,color);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<(clay?4200:850);i++){
      c.fillStyle=rng()>.5?'#ffe6bf40':'#43230d36';
      c.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng());
    }
    if(clay){
      // Uneven throwing lines, with two small grooves under the rolled lip.
      for(let y=18;y<218;y+=4+rng()*9){
        c.fillStyle=rng()>.5?'#ffdeaa14':'#64361f12';
        c.fillRect(0,y,w,.5+rng());
      }
      for(const y of [108,113]){
        c.fillStyle='#602b1970';c.fillRect(0,y,w,1.5);
        c.fillStyle='#ffdda259';c.fillRect(0,y+1.5,w,1);
      }
    }else{
      // A thin honey-colored edge follows the porcelain rim above the decal.
      c.fillStyle='#a6794c83';c.fillRect(0,37,w,2);
      c.fillStyle='#fff9ddb8';c.fillRect(0,39,w,1);
    }
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#34160866');shade.addColorStop(.25,'#34160800');
    shade.addColorStop(.75,'#34160800');shade.addColorStop(1,'#341608b3');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
  });
}

// A rolled cork edge, compressed side band and a contact ring under the foot.
function cork(){
  return paint(512,160,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [at,color] of [[0,'#331c10'],[.22,'#6c4026'],[.36,'#be8753'],
      [.5,'#cc935c'],[.61,'#dfae73'],[.70,'#9e693b'],[.88,'#855130'],[1,'#4d301e']]){
      g.addColorStop(at,color);
    }
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const rng=randomStream(50);
    for(let i=0;i<6500;i++){
      c.fillStyle=rng()<.55?'#48270d55':'#ffdea945';
      c.fillRect(rng()*w,rng()*h,1+rng()*2,1+rng()*1.4);
    }
  });
}

function foliage(plant,{mesh,rod,geo}){
  // Stem end, blade tip, half width, arch, roll. Vary the silhouette so
  // there is space between blades and enough of the pot's mouth stays visible.
  const blades=[
    [-.02,.50,-.05,-.12,.64,-.08,.065,.04,-.42],
    [.04,.46,-.06,.219,.591,-.086,.069,.052,-.65],
    [-.10,.396,-.04,-.26,.39,.01,.066,.055,.45],
    [.02,.54,-.01,.142,.437,.022,.08,.055,-.27],
    [-.059,.451,.005,-.177,.528,.005,.064,.041,.35],
    [.064,.386,-.054,.099,.254,-.044,.064,.042,.39],
    [-.102,.33,.015,-.239,.235,.063,.063,.041,-.49],
    [.01,.409,.014,-.07,.310,.104,.078,.057,.58],
    [.054,.354,.056,.098,.198,.133,.055,.046,-.09],
    [-.081,.418,.088,-.218,.38,.153,.065,.057,.19],
    [.043,.455,.076,.121,.351,.112,.06,.031,.36],
    [-.058,.342,.124,-.113,.19,.165,.068,.042,-.26],
    [.008,.324,.086,.061,.231,.195,.052,.035,.21],
    [.048,.298,-.05,.125,.204,-.076,.044,.039,-.5]
  ];
  const atlas=paint(768,256,(c,w,h)=>{
    const rng=randomStream(276);
    for(let i=0;i<3;i++){
      c.save();c.translate(i*256,0);
      const g=c.createLinearGradient(0,0,256,0);
      const colors=[['#626427','#a49d47','#697326'],['#324227','#7a8b35','#415523'],['#697128','#b2ae57','#858935']][i];
      g.addColorStop(0,colors[0]);g.addColorStop(.47,colors[1]);g.addColorStop(.52,colors[2]);g.addColorStop(1,colors[0]);
      c.fillStyle=g;c.fillRect(0,0,256,h);
      const lengthwise=c.createLinearGradient(0,0,0,h);
      lengthwise.addColorStop(0,'#19311a63');
      lengthwise.addColorStop(.44,'#ccd46914');
      lengthwise.addColorStop(1,'#c3aa4942');
      c.fillStyle=lengthwise;c.fillRect(0,0,256,h);
      for(const side of [-1,1])for(let j=0;j<8;j++){
        const y=j*31+rng()*8;
        const bend=48+28*rng();
        c.beginPath();c.moveTo(128,y);
        c.quadraticCurveTo(128+side*96,y+22,128+side*127,y+bend);
        c.strokeStyle='#e7dd9157';c.lineWidth=2;c.stroke();
        c.quadraticCurveTo(128+side*92,y+38,128,y+5);
        c.fillStyle=rng()<.33?'#e7d67447':'#221e1520';c.fill();
        // Shorter secondary veins fade into the blade.
        for(let k=1;k<=3;k++){
          const offset=y+k*7;
          c.beginPath();c.moveTo(128,offset);
          c.quadraticCurveTo(128+side*60,offset+14,128+side*98,offset+bend*.57);
          c.strokeStyle='#ecf4af1d';c.lineWidth=1;c.stroke();
        }
      }
      c.beginPath();c.moveTo(125,0);c.lineTo(128,h);c.lineTo(131,0);
      c.fillStyle='#d7c785cf';c.fill();c.restore();
    }
  });
  const vertices=[],indices=[],uv=[];
  blades.forEach(([x,y,z,tx,ty,tz,width,arch,roll],index)=>{
    const start=new T.Vector3(x,y,z),end=new T.Vector3(tx,ty,tz);
    const dir=end.clone().sub(start).normalize();
    const across=new T.Vector3(0,.45,1).cross(dir).normalize().applyAxisAngle(dir,roll);
    const normal=dir.clone().cross(across);
    const root=[x*.28,.196,z*.28],joint=[x*.34,(.19+y)*.5,z*.46];
    rod(plant,root,joint,.004,'#586125',5);
    rod(plant,joint,start.toArray(),.003,'#838338',5);
    const base=vertices.length;
    const outline=[.08,.83,1,.91,.72,.44,.23,.012];
    for(let j=0;j<outline.length;j++){
      const t=j/(outline.length-1);
      const p=start.clone().lerp(end,t);
      p.y+=arch*Math.sin(t*Math.PI);
      for(let k=0;k<5;k++){
        const a=(k-2)*.5;
        const ripple=Math.sin(11*t+index*2+a)*.055*a*a;
        const point=p.clone().addScaledVector(across,a*width*outline[j]);
        point.addScaledVector(normal,width*outline[j]*(.22-.26*Math.abs(a)+a*t*roll+ripple));
        vertices.push(point.toArray());
        uv.push(((index%3)+.03+k*.235)/3,.99-t*.98);
        if(k&&j){
          const n=base+5*j+k;
          indices.push(n-6,n-1,n-5,n-5,n-1,n);
        }
      }
    }
  });
  const geometry=geo(vertices,indices);
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh(plant,geometry,'#ffffff',0,0,0,atlas).userData.finish='leaf';
}

export function addBotanics(scene,tools){
  const {group,mesh,cylinder}=tools;
  const plant=group(scene,pot.x,0,pot.z);
  plant.scale.setScalar(pot.scale);
  const mug=group(scene,cup.x,0,cup.z);
  mug.scale.setScalar(cup.scale);
  const vessel=(parent,profile,map,n)=>{
    const path=profile.map(([r,y])=>new T.Vector2(r,y));
    const geometry=new T.LatheGeometry(path,n,-Math.PI);
    if(parent===mug){
      // Map the outside by height so flecks stay round on the tall sidewall.
      const uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const j=i%profile.length;
        uv.setY(i,j<=9 ? .9*(profile[j][1]-.016)/.183 : .9+.1*(j-9)/3);
      }
    }
    mesh(parent,geometry,'#ffffff',0,0,0,map).userData.finish=parent===plant?'clay':'ceramic';
  };
  vessel(plant,[[.062,.002],[.083,.003],[.084,.012],[.079,.017],[.098,.043],[.122,.105],[.125,.13],[.121,.152],[.113,.172],[.113,.183],[.124,.185],[.125,.201],[.122,.207],[.111,.207],[.106,.201],[.106,.188]],glaze(true),26);
  cylinder(plant,0,.19,0,.108,.104,.008,'#402519',24);
  const rng=randomStream(301);
  for(let i=0;i<64;i++){
    const a=i*2.4,r=.102*Math.sqrt(rng());
    const pebble=mesh(plant,new T.IcosahedronGeometry(.003+rng()*.006),['#af8d62','#573f2c','#886448','#574732'][i%4],r*Math.cos(a),.195,r*Math.sin(a));
    pebble.scale.y=.7;
  }
  foliage(plant,tools);
  // Keep the pot grounded as the frame widens. Its shadow travels with it.
  const shadow=tools.face(plant,0,.001,0,.55,.46,paint(256,192,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/2,h/2);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#130906ff');g.addColorStop(.4,'#170b07ee');
    g.addColorStop(.64,'#21110c81');g.addColorStop(1,'#27181400');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);
  }));
  shadow.rotation.x=-Math.PI/2;
  Object.assign(shadow.material,{transparent:true,depthWrite:false});

  const coaster=[[.094,0],[.099,.001],[.101,.003],[.101,.012],[.100,.014],
    [.098,.0155],[.096,.016],[.088,.016],[.075,.016],[.065,.016],[.052,.016]];
  const corkShape=new T.LatheGeometry(coaster.map(([r,y])=>new T.Vector2(r,y)),40,-Math.PI);
  mesh(mug,corkShape,'#ffffff',0,0,0,cork());
  cylinder(mug,0,.014,0,.054,.054,.004,'#4e3425',24);
  vessel(mug,[[.054,.016],[.064,.017],[.065,.021],[.072,.025],[.076,.033],[.077,.044],[.079,.181],[.08,.193],[.079,.197],[.077,.199],[.074,.198],[.072,.195],[.071,.176]],glaze(false),48);
  const handle=new T.CatmullRomCurve3([[-.071,.164,0],[-.107,.164,0],[-.126,.145,0],[-.127,.093,0],[-.105,.062,0],[-.071,.055,0]].map(p=>new T.Vector3(...p)));
  mesh(mug,new T.TubeGeometry(handle,24,.011,12),'#f6e6cc',0,0,0).userData.finish='ceramic';
  for(const y of [.056,.164]){
    const joint=mesh(mug,new T.SphereGeometry(1,12,8),'#eee1c8',-.078,y,0);
    joint.scale.set(.011,.014,.013);
    joint.userData.finish='ceramic';
  }
  // A dark meniscus, a broken crema ring and a soft reflection of the window.
  const coffee=paint(256,256,(c,w,h)=>{
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#311b16');g.addColorStop(.88,'#43271f');
    g.addColorStop(.96,'#704125');g.addColorStop(1,'#29150d');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const rng=randomStream(96);
    for(let i=0;i<110;i++){
      const a=rng()*Math.PI*2,r=116+7*rng();
      c.fillStyle='#d994537a';
      c.beginPath();c.arc(128+r*Math.cos(a),128+r*Math.sin(a),.5+1.6*rng(),0,Math.PI*2);c.fill();
    }
    c.lineCap='round';
    for(const width of [12,4]){
      c.beginPath();c.arc(128,128,108,3.6,4.82);
      c.lineWidth=width;c.strokeStyle=width===12?'#cfe8ff22':'#f3eee899';c.stroke();
    }
  });
  const liquid=mesh(mug,new T.CircleGeometry(.0718,48),'#ffffff',0,.180,0,coffee);
  liquid.rotation.x=-Math.PI/2;
  liquid.userData.finish='ceramic';
  const decal=mesh(mug,new T.CylinderGeometry(.0796,.0782,.104,24,1,true,-.73,1.46),'#fff7e9',0,.107,0,label('nasa'));
  decal.userData.finish='ceramic';
  decal.material.alphaTest=.4;decal.rotation.y=.27;
  return {plant,mug};
}
