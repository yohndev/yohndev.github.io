import {IcosahedronGeometry,TorusGeometry,CatmullRomCurve3,TubeGeometry,Vector3} from './vendor/three.core.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {paint} from './surfaces.js';

// Bake the planes into the normals for both renderers. A little of the
// original curve keeps broad highlights connected across adjacent facets.
function facet(geometry,amount=.94){
  const flat=geometry.index?geometry.toNonIndexed():geometry;
  const smooth=flat.attributes.normal.clone();
  flat.computeVertexNormals();
  const normal=flat.attributes.normal;
  for(let i=0;i<normal.array.length;i++){
    normal.array[i]=amount*normal.array[i]+(1-amount)*smooth.array[i];
  }
  flat.normalizeNormals();
  return flat;
}

export function addFigures({item,top,bookTop,tools}){
  const {box,face,mesh,cylinder,group}=tools;
  function oval(p,x,y,z,a,b,c,tint){
    const m=mesh(p,facet(new IcosahedronGeometry(1,a>.18?2:a>.024?1:0)),tint,x,y,z);
    m.scale.set(a,b,c);return m;
  }
  function curve(p,points,r,tint){
    const path=new CatmullRomCurve3(points.map(a=>new Vector3(...a)));
    return mesh(p,facet(new TubeGeometry(path,6,r,7,false)),tint,0,0,0);
  }
  function ring(p,x,y,z,r,t,tint){
    return mesh(p,facet(new TorusGeometry(r,t,6,16)),tint,x,y,z);
  }
  const p=item('Riddler vinyl figure',-.775,top,-.203,.17,.139,.117,.025);
  const mask='#617c58',coat='#546947',black='#252d21',boots='#43503d',trim='#b2bdb1';
  p.userData.figure=true;
  const hood=mesh(p,new RoundedBoxGeometry(.611,.50,.448,1,.112),mask,0,.246,0);
  hood.userData.finish='plastic';
  const pos=hood.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    pos.setX(i,pos.getX(i)*(1-.078*Math.max(0,pos.getY(i)*4)));
  }
  // Preserve the smooth bevel normals across the UV seams.
  const normals=hood.geometry.attributes.normal;
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),x=pos.getX(i);
    normals.setXYZ(i,normals.getX(i)+x*.62,normals.getY(i)+y*.8,normals.getZ(i));
  }
  hood.geometry.normalizeNormals();
  hood.geometry=facet(hood.geometry,.85);
  for(let i=-2;i<=2;i++){
    const x=i*.103;
    curve(p,[[x,.498,-.13],[x,.498,.115],[x,.484,.176],[x+.009,.463,.201]],.0025,boots);
    for(const y of [.464,.474])curve(p,[[x-.007,y-.005,.21],[x+.006,y+.005,.201]],.0025,coat);
  }
  for(const y of [.353,.382])curve(p,[[-.124,y,.224],[0,y+.013,.227],[.117,y,.224]],.006,'#506643');
  oval(p,0,.154,.227,.049,.065,.053,coat);
  oval(p,0,.127,.252,.042,.016,.021,boots);
  for(const s of [-1,1]){
    oval(p,s*.019,.126,.272,.008,.004,.004,black);
    curve(p,[[s*.057,.156,.226],[s*.09,.116,.227],[s*.15,.117,.226]],.004,coat);
  }
  box(p,0,.064,.224,.185,.078,.019,boots,.009);
  box(p,0,.064,.235,.172,.067,.005,mask,.002);
  for(let row=0;row<2;row++)for(let i=0;i<6-2*row;i++)
    oval(p,(i-2.5+row)*.026,.079-row*.032,.239,.010,.010,.003,'#10140e');
  box(p,0,.223,.257,.095,.026,.029,trim,.009);
  box(p,0,-.133,0,.242,.244,.165,coat,.029);
  box(p,-.015,-.153,.083,.003,.19,.003,boots);
  box(p,0,-.238,.08,.211,.004,.004,boots);
  for(const y of [-.126,-.17,-.214])oval(p,0,y,.085,.009,.009,.007,black);
  const mark=paint(96,128,c=>{
    c.fillStyle='#eee4c9';c.font='bold 94px serif';c.fillText('?',22,99);
    for(const [x,y] of [[11,53],[76,73],[44,5],[43,113]]){c.fillRect(x,y,9,2);c.fillRect(x+3,y-3,2,9)}
  });
  const decal=face(p,.064,-.151,.085,.059,.079,mark);
  Object.assign(decal.material,{transparent:true,depthWrite:false});
  for(const s of [-1,1]){
    const x=s*.166;
    curve(p,[[s*.107,.104,.225],[s*.172,.116,.225],[s*.22,.118,.221]],.004,coat);
    curve(p,[[s*.098,-.023,.071],[s*.056,-.06,.087],[0,-.085,.087]],.011,mask);
    box(p,s*.079,-.103,.083,.067,.015,.009,mask,.004);
    oval(p,x,.202,.224,.097,.072,.027,'#f0cbb4');
    oval(p,x,.204,.252,.052,.054,.016,'#141713').userData.finish='glass';
    oval(p,x-.015,.226,.268,.009,.009,.002,'#bdc9b6');
    oval(p,x+.022,.176,.266,.004,.004,.002,'#81918b');
    curve(p,[[x-.085,.258,.272],[x-.048,.288,.274],[x+.006,.297,.272]],.003,'#e6ecdb');
    const rim=ring(p,x,.209,.258,.106,.016,trim);
    rim.scale.set(1.16,.86,1);
    const inner=ring(p,x,.209,.267,.089,.006,'#92a48e');
    inner.scale.set(1.17,.86,1);
    oval(p,s*.297,.25,.263,.006,.006,.004,'#edf3e3');
    box(p,s*.286,.249,.233,.052,.035,.053,trim,.009);
    const lens=oval(p,x,.209,.269,.118,.086,.014,'#cfe5de');
    lens.material=lens.material.clone();
    Object.assign(lens.material,{transparent:true,opacity:.18,depthWrite:false});
    lens.userData.finish='glass';
    box(p,s*.302,.239,.07,.028,.028,.333,trim,.009);
    box(p,s*.087,-.208,.085,.057,.056,.01,mask,.004);
    box(p,s*.087,-.187,.091,.064,.015,.009,coat,.002);
    box(p,s*.067,-.303,0,.124,.129,.13,boots,.024);
    cylinder(p,s*.069,-.407,0,.052,.057,.144,black);
    oval(p,s*.077,-.463,.029,.064,.037,.093,black);
    box(p,s*.077,-.49,.031,.116,.02,.161,black,.009);
    for(let j=0;j<3;j++)for(const sign of [-1,1]){
      const y=-.384-j*.016;
      tools.rod(p,[s*.069-.024,y,.055],[s*.069+.024,y+sign*.014,.055],.003,'#626956',5);
    }
  }
  for(const [s,y] of [[-1,-.066],[1,-.15]]){
    curve(p,[[s*.088,-.057,0],[s*.164,-.13,.03],[s*.235,y,.116]],.042,coat);
    oval(p,s*.235,y,.119,.047,.045,.039,black);
    for(let j=0;j<3;j++)oval(p,s*.239,y+.026-j*.02,.153,.032,.01,.016,black);
  }
  ring(p,-.191,-.068,.139,.036,.011,'#b9bcb6');
  tools.rod(p,[-.154,-.075,.139],[.289,-.15,.139],.013,'#a3aba1');

  p.traverse(m=>{
    if(!m.isMesh||m.userData.finish||m.material.map)return;
    m.userData.finish=m.material.color.getHex()===0xa3aba1?'metal':'vinyl';
  });

  const skin='#eaf59e',ink='#31482b';
  for(const seated of [true,false]){
    const doll=item(seated?'Smiski with laptop':'Sleepy Smiski',seated?-.986:-.919,bookTop,seated?-.222:-.23,
      seated ? .121 : .131,.087,.111,seated ? -.065:.12);
    doll.userData.figure=true;
    const head=group(doll,0,seated ? .286:.289,0);
    head.rotation.z=seated?-.045:.22;head.rotation.x=seated ? .19:.045;
    head.rotation.y=seated?-.04:-.03;
    oval(head,0,0,0,seated ? .229 : .21,.212,.206,skin);
    for(const s of [-1,1]){
      if(seated)oval(head,s*.07,-.032,.19,.019,.018,.013,ink);
      else curve(head,[[s*.069-.019,-.03,.19],[s*.069,-.024,.193],[s*.069+.018,-.03,.19]],.005,ink);
    }
    oval(head,0,-.099,.181,.032,.009,.009,ink);
    oval(head,0,-.072,.19,.012,.021,.017,skin);
    oval(doll,0,-.136,0,.142,.269,.119,skin);
    oval(doll,0,.045,0,.104,.099,.092,skin);
    for(const s of [-1,1]){
      const x=s*.066;
      if(seated){
        curve(doll,[[x,-.31,0],[x,-.34,.15],[x,-.44,.241]],.062,skin);
        oval(doll,x,-.45,.249,.06,.05,.081,skin);
        curve(doll,[[s*.092,.014,.015],[s*.128,-.135,.081],[x,-.172,.2]],.045,skin);
        oval(doll,x,-.172,.21,.052,.035,.049,skin);
      }else{
        oval(doll,x,-.332,0,.078,.172,.078,skin);
        oval(doll,x,-.449,.01,.068,.052,.077,skin);
      }
    }
    if(seated){
      oval(doll,0,-.38,.038,.147,.12,.127,skin);
      box(doll,0,-.218,.216,.361,.018,.233,'#81bc48',.008);
      box(doll,0,-.207,.165,.108,.004,.065,'#b5d67b');
      for(let i=0;i<3;i++)box(doll,0,-.206,.235+.023*i,.307,.006,.017,'#527f32');
      const lid=group(doll,0,-.213,.325);lid.rotation.x=.33;
      box(lid,0,.122,0,.365,.245,.017,'#8ac94e',.007);
      box(lid,0,.123,-.009,.339,.221,.003,'#304835');
      tools.rod(doll,[-.151,-.21,.322],[.151,-.21,.322],.009,'#709e3d');
      oval(lid,0,.122,.01,.04,.04,.004,skin);
      curve(lid,[[-.01,.105,.015],[0,.108,.015],[.01,.105,.015]],.002,ink);
      for(const s of [-1,1])oval(lid,s*.011,.126,.014,.003,.005,.002,ink);
    }else{
      const pillow=group(doll,-.027,-.132,.125);pillow.rotation.z=-.21;
      mesh(pillow,new RoundedBoxGeometry(.218,.276,.084,1,.04),'#78a42d',0,0,0);
      for(const side of [-1,1]){
        curve(pillow,[[-.085,side*.11,.037],[0,side*.117,.043],[.085,side*.11,.037]],.003,'#668c23');
      }
      for(const side of [-1,1])box(pillow,side*.09,0,.035,.004,.224,.005,'#9bbd47');
      for(let j=-2;j<=2;j++)for(const s of [-1,1])oval(pillow,j*.038,s*.134,0,.02,.02,.026,'#496d16');
      curve(doll,[[-.101,.01,0],[-.17,-.094,.117],[-.103,-.135,.186]],.048,skin);
      curve(doll,[[.095,.01,0],[.191,.115,.09],[.157,.222,.165]],.046,skin);
      oval(doll,.148,.221,.172,.058,.062,.045,skin);
      oval(doll,-.093,-.132,.182,.06,.054,.048,skin);
    }
    doll.traverse(m=>{
      if(m.isMesh)m.userData.finish=m.material.color.getHex()===0xeaf59e?'phosphor':'plastic';
    });
  }
}
