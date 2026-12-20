import {Raycaster,BufferGeometry,Float32BufferAttribute,IcosahedronGeometry,TorusGeometry,CatmullRomCurve3,TubeGeometry,Vector3} from './vendor/three.core.min.js';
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
    // Broad molded surfaces catch a continuous highlight between the facets.
    const detail=a>.18 ? 3 : a>.024 ? 1 : 0;
    const m=mesh(p,facet(new IcosahedronGeometry(1,detail),a>.06 ? .48 : .8),tint,x,y,z);
    m.scale.set(a,b,c);return m;
  }
  function curve(p,points,r,tint){
    const path=new CatmullRomCurve3(points.map(a=>new Vector3(...a)));
    return mesh(p,facet(new TubeGeometry(path,6,r,7,false),r>.04 ? .45 : .88),tint,0,0,0);
  }
  function ring(p,x,y,z,r,t,tint){
    return mesh(p,facet(new TorusGeometry(r,t,6,16)),tint,x,y,z);
  }
  const p=item('Riddler vinyl figure',-.775,top,-.203,.14,.113,.096,.025);
  const mask='#617c58',coat='#546947',black='#252d21',boots='#43503d',trim='#a7b9a7';
  p.userData.figure=true;
  // Horizontal sections run from the hem to the crown. The cheek bulge,
  // narrowing brow and domed top each get their own planes.
  function sculpt(rows,tint,x=0,z=0,round=.55){
    const points=[],indices=[],sides=24;
    const power=v=>Math.sign(v)*Math.abs(v)**round;
    rows.forEach(([y,w,d,offset=0],row)=>{
      for(let i=0;i<sides;i++){
        const a=i*Math.PI*2/sides;
        points.push(w*power(Math.sin(a)),y,d*power(Math.cos(a))+offset);
        if(!row)continue;
        const j=(row-1)*sides+i,k=(row-1)*sides+(i+1)%sides;
        indices.push(j,k,j+sides,k,k+sides,j+sides);
      }
    });
    const top=(rows.length-1)*sides;
    for(let i=1;i<sides-1;i++)indices.push(0,i+1,i,top,top+i,top+i+1);
    const shape=new BufferGeometry();
    shape.setAttribute('position',new Float32BufferAttribute(points,3));
    shape.setIndex(indices);
    shape.computeVertexNormals();
    return mesh(p,facet(shape,.56),tint,x,0,z);
  }
  const hood=sculpt([[-.005,.22,.151],[.005,.254,.188],[.032,.28,.209],
    [.077,.299,.219],[.148,.308,.226],[.254,.302,.222],[.336,.29,.215],
    [.39,.278,.205],[.436,.252,.182],[.468,.212,.148],[.488,.158,.101],
    [.497,.094,.054],[.5,.035,.023]],mask);
  hood.userData.finish='plastic';
  // Stitched darts follow the crown down to a fork in the fabric.
  const needle=new Raycaster();
  function stitchPoint(x,angle){
    // Intersect the hood in model space before the shelf transform is applied.
    const direction=new Vector3(0,Math.cos(angle),Math.sin(angle));
    needle.ray.origin.set(x,.24,0).add(direction);
    needle.ray.direction.copy(direction).negate();
    const hit=needle.intersectObject(hood,false)[0];
    return hit.point.addScaledVector(direction,.001).toArray();
  }
  for(let i=-2;i<=2;i++){
    const x=i*.099;
    const seam=Array.from({length:7},(_,j)=>stitchPoint(x,j*.12));
    curve(p,seam,.0033,boots);
    for(const sign of [-1,1])curve(p,[seam[6],stitchPoint(x+sign*.007,.753),
      stitchPoint(x+sign*.014,.787)],.0027,boots);
  }
  curve(p,[[-.171,.34,.211],[-.105,.383,.208],[-.012,.407,.202],[.107,.393,.201]],.008,'#728961');
  curve(p,[[-.054,.376,.209],[.035,.381,.21],[.142,.361,.207]],.005,'#46593e');
  curve(p,[[-.092,.341,.213],[0,.347,.215],[.082,.343,.213]],.006,'#485e40');
  sculpt([[.111,.05,.011],[.123,.056,.028],[.145,.045,.035],
    [.174,.031,.023],[.219,.018,.009]],'#526849',0,.239,.83);
  for(const s of [-1,1]){
    oval(p,s*.021,.123,.264,.012,.005,.006,black);
    curve(p,[[s*.092,.083,.218],[s*.137,.088,.218],[s*.195,.102,.206]],.006,'#758962');
    curve(p,[[s*.092,.057,.218],[s*.152,.053,.208],[s*.205,.064,.193]],.005,'#435b3d');
  }
  sculpt([[.015,.081,.01],[.022,.09,.016],[.088,.098,.017],[.096,.089,.01]],boots,0,.218);
  sculpt([[.021,.079,.006],[.086,.09,.007],[.09,.08,.005]],mask,0,.232);
  for(let row=0;row<2;row++)for(let i=0;i<6-2*row;i++)
    oval(p,(i-2.5+row)*.026,.069-row*.033,.239,.011,.011,.004,'#10140e');
  curve(p,[[-.052,.224,.259],[0,.233,.253],[.052,.224,.259]],.016,trim);
  sculpt([[-.254,.12,.08],[-.244,.127,.085],[-.18,.122,.083],[-.111,.119,.081],
    [-.055,.14,.081],[-.012,.114,.068],[.004,.09,.063]],coat);
  box(p,-.015,-.153,.085,.003,.19,.003,boots);
  box(p,0,-.238,.08,.211,.004,.004,boots);
  for(const y of [-.126,-.17,-.214])oval(p,0,y,.087,.01,.01,.007,black);
  const mark=paint(96,128,c=>{
    c.fillStyle='#eee4c9';c.font='bold 94px serif';c.fillText('?',22,99);
    for(const [x,y] of [[11,53],[76,73],[44,5],[43,113]]){c.fillRect(x,y,9,2);c.fillRect(x+3,y-3,2,9)}
  });
  const decal=face(p,.064,-.151,.085,.059,.079,mark);
  Object.assign(decal.material,{transparent:true,depthWrite:false});
  for(const s of [-1,1]){
    const x=s*.169;
    curve(p,[[s*.098,-.023,.071],[s*.056,-.06,.087],[0,-.085,.087]],.011,mask);
    curve(p,[[s*.093,-.033,.077],[s*.06,-.072,.084],[s*.018,-.088,.084]],.005,'#394e32');
    box(p,s*.079,-.103,.083,.067,.015,.009,mask,.004);
    oval(p,x,.195,.223,.101,.075,.032,'#f0cbb4');
    oval(p,x,.195,.252,.053,.055,.018,'#141713').userData.finish='glass';
    oval(p,x-.016,.216,.27,.008,.008,.002,'#bdc9b6');
    oval(p,x+.022,.176,.266,.004,.004,.002,'#81918b');
    // Thicker at the brow, tapering toward the lower cheek.
    function frame(scale,radius,depth,color){
      const path=[];
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8,u=Math.cos(a),v=Math.sin(a);
        const dx=.115*Math.sign(u)*Math.abs(u)**.78*(1+.09*v);
        path.push(new Vector3(x+scale*(dx-s*.009*v),.197+scale*.088*Math.sign(v)*Math.abs(v)**.83,
          depth-.012*s*u));
      }
      const loop=new CatmullRomCurve3(path,true);
      mesh(p,facet(new TubeGeometry(loop,24,radius,7,true),.64),color,0,0,0).userData.finish='plastic';
    }
    // Recess the lens inside a darker inner gasket and a rounded outer rim.
    frame(1,.019,.256,trim);
    frame(.84,.008,.266,'#718371');
    curve(p,[[x-.077,.267,.273],[x-.02,.28,.277],[x+.046,.277,.274]],.0026,'#e2ebdb');
    oval(p,s*.297,.25,.263,.006,.006,.004,'#edf3e3');
    box(p,s*.286,.249,.233,.052,.035,.053,trim,.009);
    box(p,s*.286,.249,.26,.025,.008,.003,'#778473');
    oval(p,s*.286,.249,.263,.005,.005,.003,'#c4c6b9').userData.finish='metal';
    const lens=oval(p,x,.197,.268,.105,.079,.016,'#cfe5de');
    lens.material=lens.material.clone();
    Object.assign(lens.material,{transparent:true,opacity:.12,depthWrite:false});
    lens.userData.finish='glass';
    box(p,s*.303,.239,.092,.023,.034,.31,trim,.009);
    box(p,s*.087,-.208,.087,.057,.056,.01,mask,.004);
    box(p,s*.085,-.189,.094,.063,.018,.006,'#394e32',.002);
    box(p,s*.085,-.185,.098,.064,.015,.009,coat,.002);
    sculpt([[-.353,.052,.055],[-.342,.066,.068],[-.32,.062,.067],
      [-.306,.067,.072],[-.281,.061,.064],[-.252,.062,.067],[-.24,.053,.06]],boots,s*.066);
    curve(p,[[s*.025,-.293,.062],[s*.07,-.309,.071],[s*.11,-.311,.06]],.005,'#526149');
    cylinder(p,s*.069,-.368,0,.056,.055,.02,'#303829');
    cylinder(p,s*.069,-.407,0,.052,.057,.144,black);
    oval(p,s*.08,-.46,.036,.065,.037,.106,black);
    box(p,s*.08,-.49,.038,.12,.02,.192,'#191e18',.009);
    curve(p,[[s*.08-.049,-.477,.097],[s*.08,-.477,.131],[s*.08+.049,-.477,.097]],.004,boots);
    for(let j=0;j<3;j++)for(const sign of [-1,1]){
      const y=-.384-j*.016;
      tools.rod(p,[s*.069-.024,y,.055],[s*.069+.024,y+sign*.014,.055],.003,'#626956',5);
    }
  }
  for(const [s,y] of [[-1,-.066],[1,-.15]]){
    curve(p,[[s*.088,-.057,0],[s*.164,-.13,.03],[s*.235,y,.116]],.049,coat);
    oval(p,s*.235,y,.119,.047,.045,.039,black);
    for(let j=0;j<3;j++)oval(p,s*.239,y+.026-j*.02,.155,.033,.012,.017,black);
  }
  ring(p,-.191,-.068,.139,.036,.011,'#b9bcb6').userData.finish='metal';
  tools.rod(p,[-.154,-.075,.139],[.289,-.15,.139],.013,'#a3aba1');

  p.traverse(m=>{
    if(!m.isMesh||m.userData.finish||m.material.map)return;
    m.userData.finish=m.material.color.getHex()===0xa3aba1?'metal':'vinyl';
  });

  const skin='#eaf59e',ink='#31482b';
  for(const seated of [true,false]){
    const size=seated ? .101 : .108;
    // Place the hips just inside the slanted spine. Keep the contact shadow
    // on the cover while the shins and feet hang below its top surface.
    const doll=item(seated?'Smiski with laptop':'Sleepy Smiski',seated?-.974:-.921,bookTop,
      seated?-.164:-.181,size,.064,seated ? .031:.064,seated ? -.16:.095);
    doll.userData.figure=true;
    if(seated)doll.position.y=bookTop+.345*size;
    const head=group(doll,seated ? 0:-.023,seated ? .268:.282,seated ? .038:.006);
    head.rotation.z=seated?-.045:.29;head.rotation.x=seated ? .235:.045;
    head.rotation.y=seated?-.07:-.045;
    // Taper the lower cheeks while keeping the forehead broad and round.
    const skull=oval(head,0,0,0,seated ? .236 : .222,.218,.21,skin);
    const positions=skull.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      const cheek=Math.min(0,positions.getY(i));
      positions.setX(i,positions.getX(i)*(1-.13*cheek*cheek));
    }
    for(const s of [-1,1]){
      if(seated)oval(head,s*.07,-.032,.195,.019,.018,.013,ink);
      else curve(head,[[s*.069-.021,-.03,.196],[s*.069,-.024,.199],[s*.069+.02,-.03,.196]],.006,ink);
    }
    oval(head,0,-.099,.185,.032,.009,.009,ink);
    oval(head,0,-.072,.199,.014,.021,.017,skin);
    oval(doll,0,seated ? -.105:-.119,0,.152,seated ? .202:.217,.132,skin);
    for(const s of [-1,1]){
      const x=s*.073;
      if(seated){
        curve(doll,[[x,-.269,.01],[x,-.27,.115],[x,-.306,.193],[x,-.425,.264]],.074,skin);
        oval(doll,x,-.432,.288,.078,.066,.096,skin);
        curve(doll,[[s*.079,.008,.003],[s*.135,-.099,.067],[s*.123,-.139,.137],[x,-.151,.204]],.061,skin);
        oval(doll,x,-.15,.213,.066,.049,.061,skin);
      }else{
        oval(doll,x,-.341,0,.081,.165,.083,skin);
        oval(doll,x,-.445,.014,.074,.056,.083,skin);
      }
    }
    if(seated){
      oval(doll,0,-.242,.018,.149,.105,.13,skin);
      box(doll,0,-.2,.216,.361,.018,.233,'#81bc48',.008);
      box(doll,0,-.189,.165,.108,.004,.065,'#b5d67b');
      for(let i=0;i<3;i++)for(let j=-4;j<=4;j++){
        box(doll,j*.034,-.188,.235+.023*i,.029,.006,.017,'#527f32');
      }
      box(doll,0,-.188,.213,.125,.006,.016,'#527f32');
      const lid=group(doll,0,-.195,.325);lid.rotation.x=.33;
      box(lid,0,.122,0,.365,.245,.017,'#659b36',.007);
      box(lid,0,.122,.007,.357,.237,.007,'#8ac94e',.003);
      box(lid,0,.123,-.009,.339,.221,.003,'#304835');
      tools.rod(doll,[-.151,-.192,.322],[.151,-.192,.322],.009,'#709e3d');
      oval(lid,0,.122,.012,.04,.04,.004,skin);
      curve(lid,[[-.01,.105,.017],[0,.108,.017],[.01,.105,.017]],.002,ink);
      for(const s of [-1,1])oval(lid,s*.011,.126,.016,.003,.005,.002,ink);
    }else{
      const pillow=group(doll,-.027,-.151,.137);pillow.rotation.z=-.25; pillow.scale.set(1.1,1.12,1.12);
      // Puff up the rolled cushion between its two stitched edges.
      const fabric=new RoundedBoxGeometry(.218,.276,.084,2,.04);
      const surface=fabric.attributes.position;
      for(let i=0;i<surface.count;i++){
        const u=surface.getX(i)/.109,v=surface.getY(i)/.138;
        surface.setZ(i,surface.getZ(i)*(1+.25*(1-u*u)*(1-v*v)));
      }
      fabric.computeVertexNormals();
      mesh(pillow,fabric,'#78a42d',0,0,0);
      for(const side of [-1,1]){
        curve(pillow,[[-.085,side*.11,.037],[0,side*.117,.043],[.085,side*.11,.037]],.003,'#668c23');
      }
      for(const side of [-1,1]){
        curve(pillow,[[side*.088,-.10,.034],[side*.09,0,.04],[side*.088,.10,.034]],.003,'#9bbd47');
      }
      for(let j=-2;j<=2;j++)for(const s of [-1,1])oval(pillow,j*.038,s*.134,0,.02,.02,.026,'#496d16');
      curve(doll,[[-.09,.003,0],[-.163,-.105,.104],[-.142,-.157,.175],[-.077,-.169,.21]],.063,skin);
      curve(doll,[[.086,-.024,0],[.158,.072,.077],[.159,.127,.131],[.119,.201,.176]],.065,skin);
      oval(doll,.118,.205,.174,.069,.081,.064,skin);
      oval(doll,-.074,-.165,.208,.077,.065,.06,skin);
    }
    doll.traverse(m=>{
      if(m.isMesh)m.userData.finish=m.material.color.getHex()===0xeaf59e?'phosphor':'plastic';
    });
  }
}
