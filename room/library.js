import {PlaneGeometry,SphereGeometry} from './vendor/three.core.min.js';
import {paint,randomStream} from './surfaces.js';
import {shelf} from './layout.js';

const titles=[
  ['ELOQUENT JS','#af4e30'],['GRID SYSTEMS','#253f49'],['TYPE','#e7b96b'],
  ['CODE','#435c49'],['DESIGN','#772d27'],['GRAPHICS','#354975'],
  ['SMALL WORLDS','#a8402b'],['THE NIGHT SKY','#234e53'],['FIELD NOTES','#d29b53']
];

function covers(){
  return paint(576,576,(c,w,h)=>{
    const rng=randomStream(19);
    titles.forEach(([title,tone],i)=>{
      c.save();c.translate(0,i*64);
      c.fillStyle=tone;c.fillRect(0,0,w,64);
      c.fillStyle=i===2||i===8?'#3d2c27':'#ffe6b9';
      c.font='bold 39px monospace';c.textBaseline='middle';
      c.fillText(title,62,33,415);c.fillRect(26,0,4,64);
      c.fillRect(507,0,3,64);c.fillRect(516,0,2,64);
      c.fillRect(537,22,18,18);
      for(let j=0;j<230;j++){
        c.fillStyle=rng()>.45?'#efdcbc40':'#130e1230';
        c.fillRect(rng()*w,64*rng(),3+rng()*14,2);
      }
      c.restore();
    });
  });
}

export function addLibrary(parent,{group,box,mesh,geo,cylinder,rod,face}){
  const library=group(parent,0,0,0),map=covers();
  library.name='Books and orbital model';
  function book(index,x,y,z,length,height,angle){
    const spine=group(library,x,y,z);
    spine.rotation.z=angle;
    const tint=titles[index][1];
    box(spine,0,0,0,length,height-.005,.144,'#cbb696',.002);
    for(const s of [-1,1])box(spine,0,s*(height-.003)/2,0,length+.003,.003,.15,tint);
    box(spine,0,0,.072,length,height,.009,tint,.003);
    const sheet=new PlaneGeometry(length-.003,height-.002),uv=sheet.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,1-(index+1-.94*uv.getY(i)-.03)/titles.length);
    mesh(spine,sheet,'#ffffff',0,0,.0766,map);
  }
  const top=shelf.high+shelf.board/2;
  const contact=paint(128,64,(c,w,h)=>{
    c.shadowColor='#170c07';c.shadowBlur=8;c.fillStyle='#27150fbd';
    c.fillRect(8,6,w-16,h-12);
  });
  for(const [x,y,w] of [[-1.033,top,.32],[-.76,top,.147],[-1.01,shelf.low+shelf.board/2,.35]]){
    const shade=face(library,x,y+.0006,-.21,w,.186,contact);
    shade.rotation.x=-Math.PI/2;
    Object.assign(shade.material,{transparent:true,depthWrite:false});
  }
  let x=shelf.support+shelf.board/2+.042;
  const thickness=[.046,.04,.031,.05,.042,.038];
  [.253,.276,.227,.262,.249,.223].forEach((length,i)=>{
    const w=thickness[i];
    book(i,x+w/2,top+length/2,-.211+(i%3)*.009,length,w,-Math.PI/2);
    x+=w+.002;
  });
  let y=shelf.low+shelf.board/2;
  for(let i=0;i<3;i++){
    const h=[.039,.034,.029][i];
    book(i+6,-1.01+.006*i,y+h/2,-.213+i*.009,.314-.02*i,h,0);
    y+=h+.002;
  }

  // The orbiter sits on a small angled display stand on the top shelf.
  const stand=group(library,-.76,top,-.218);
  cylinder(stand,0,.008,0,.063,.071,.016,'#302627',32);
  rod(stand,[0,.014,0],[0,.10,0],.006,'#c69453');
  const orbiter=group(stand,0,.125,.01);
  orbiter.rotation.z=-.39;orbiter.rotation.y=-.18;
  const ivory='#fff7de',black='#201f23';
  cylinder(orbiter,0,0,0,.021,.031,.162,ivory,16);
  function oval(y,z,a,b,d,color){
    const piece=mesh(orbiter,new SphereGeometry(1,16,10),color,0,y,z);
    piece.scale.set(a,b,d);
  }
  oval(.079,0,.021,.039,.022,ivory);
  oval(.076,.014,.020,.012,.012,black);
  oval(.113,0,.011,.008,.012,black);
  for(const side of [-1,1]){
    const wing=geo([[0,.05,0],[side*.102,-.061,.005],[side*.10,-.078,.005],[0,-.075,0]],
      [0,2,1,0,3,2]);
    mesh(orbiter,wing,ivory,0,0,0);
    rod(orbiter,[side*.024,.024,0],[side*.101,-.061,.005],.003,black,6);
    rod(orbiter,[side*.025,-.076,0],[side*.10,-.078,.005],.004,black,6);
    box(orbiter,side*.049,-.046,.005,.021,.009,.003,side<0?'#ba4830':'#244574');
  }
  for(let i=-1;i<=1;i++)cylinder(orbiter,i*.021,-.09,0,.007,.012,.02,black,10);
  box(orbiter,0,-.041,.034,.008,.074,.016,black,.003);
}
