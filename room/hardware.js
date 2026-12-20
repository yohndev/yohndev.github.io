import {paint} from './surfaces.js';
import {shelf} from './layout.js';

export function addHardware({item,print,tools,flatShadow}){
  const {box,rod,cylinder}=tools;
  const metal='#c5c9c6',ink='#202329',gold='#d9b65a';
  const floor=shelf.low+shelf.board/2;
  for(const uno of [true,false]){
    const x=uno?-1.015:-.878,h=uno ? .12 : .124,w=uno?1.31:.56;
    const yaw=uno?-.23:.16;
    const p=item(uno?'Arduino Uno':'ESP32-WROOM-32UE',x,floor,uno?-.214:-.204,h,
      h*w*1.22,h*1.22,yaw,flatShadow);
    // The Uno rests on the board, the ESP on its two rows of pins.
    p.position.y=floor+h*(uno ? .0175 : .125);
    p.rotation.set(-Math.PI/2,yaw,0,'YXZ');
    box(p,0,0,0,w,1,.035,uno?'#084e87':'#1d2426',.014);
    const art=uno?[[.07,.448],[.591,.119],[.95,.464],[.437,.834]]:
      [[.27,.083],[.73,.083],[.73,.896],[.27,.896]];
    print(p,uno?3:4,w,.992,.0185,art).userData.finish='plastic';
    const pin=(x,y,r,tint,z)=>{
      const m=cylinder(p,x,y,z,r,r,.007,tint,8);
      m.rotation.x=Math.PI/2;
    };
    if(uno){
      for(const s of [-1,1]){
        const count=s<0?14:18;
        for(let j=0;j<count;j++){
          const x=.567-j*.052-(j>=8?.024:0);
          box(p,x,s*.439,.08,.051,.059,.123,ink);
          pin(x,s*.439,.016,gold,.143);
          pin(x,s*.439,.012,'#070809',.148);
        }
      }
      box(p,-.625,.229,.124,.31,.225,.218,metal,.014);
      // Stamped socket tabs and the square reset switch between the headers.
      for(const y of [.175,.283])box(p,-.676,y,.234,.068,.026,.003,'#71787b');
      box(p,-.36,.342,.047,.115,.096,.055,metal);
      pin(-.36,.342,.035,'#b64132',.078);
      box(p,-.782,.229,.125,.008,.169,.149,ink);
      box(p,-.79,.229,.113,.01,.11,.054,'#ebeee8');
      box(p,-.603,-.301,.088,.256,.174,.137,ink,.012);
      rod(p,[-.761,-.301,.125],[-.513,-.301,.125],.083,ink,16);
      rod(p,[-.763,-.301,.125],[-.767,-.301,.125],.055,'#090909',16);
      for(const x of [-.337,-.215]){
        rod(p,[x,-.28,.018],[x,-.28,.13],.053,ink,16);
        pin(x,-.28,.051,metal,.13);
      }
      box(p,.196,-.174,.045,.519,.136,.051,ink,.008);
      pin(-.028,-.174,.012,'#52585c',.071);
      for(let j=0;j<14;j++)for(const s of [-1,1])
        box(p,-.044+j*.037,-.174+s*.079,.035,.014,.034,.026,metal);
      for(let j=0;j<3;j++)for(const x of [.49,.546])
        box(p,x,.094+j*.051,.082,.017,.017,.123,gold);
    }else{
      // Insulating strips sit above the exposed gold tails on each side.
      for(const s of [-1,1])box(p,s*.25,0,-.044,.049,.998,.05,ink);
      for(let j=0;j<19;j++)for(const s of [-1,1]){
        const x=s*.25,y=.48-j*.053;
        pin(x,y,.018,metal,.021);pin(x,y,.01,'#111619',.026);
        box(p,x,y,-.065,.016,.016,.12,gold);
      }
      // Raise the shield while keeping the original silkscreen and product text.
      box(p,-.008,.292,.034,.313,.374,.034,metal,.005);
      const shield=print(p,4,.313,.374,.052,[[.373,.09],[.619,.09],[.619,.394],[.373,.394]]);
      shield.position.set(-.002,.303,.052);
      box(p,.037,-.256,.034,.125,.126,.03,ink);
      for(const side of [-1,1])for(let j=0;j<5;j++){
        box(p,.037+side*.068,-.303+j*.023,.026,.016,.011,.01,metal);
      }
      box(p,0,-.452,.049,.141,.132,.064,metal,.008);
      box(p,0,-.52,.051,.115,.01,.039,ink);
      for(let j=-2;j<=2;j++)box(p,j*.018,-.525,.047,.008,.003,.006,gold);
      for(const s of [-1,1]){
        box(p,s*.162,-.429,.034,.071,.087,.031,metal);
        pin(s*.162,-.429,.026,ink,.051);
      }
    }
    p.traverse(part=>{
      if(!part.isMesh||part.material.map)return;
      const color=part.material.color.getHex();
      part.userData.finish=(color===0xc5c9c6||color===0xd9b65a)?'metal':'plastic';
    });
  }
}

// Defocus just the printed insert once at load time. The bands follow the
// slant of the source photo, before print() corrects its perspective.
function badgePrint(source){
  if(!source?.width || !source.height)return null;
  const {width,height}=source;
  const soft=paint(Math.ceil(width/9),Math.ceil(height/9),(c,w,h)=>{
    c.imageSmoothingQuality='high';
    c.drawImage(source,0,0,w,h);
  });
  const result=paint(width,height,(c,w,h)=>{
    c.drawImage(source,0,0);
    const mask=c.createLinearGradient(0,0,h*.15,h);
    for(const [stop,alpha] of [[0,0],[.27,0],[.3,1],[.408,1],[.435,0],
      [.616,0],[.636,1],[.722,1],[.756,0],[.963,0],[.985,1],[1,1]]){
      mask.addColorStop(stop,'rgba(0,0,0,'+alpha+')');
    }
    c.globalCompositeOperation='destination-out';
    c.fillStyle=mask;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-over';
    c.drawImage(soft.image,0,0,w,h);
  });
  soft.dispose();
  return result;
}

export function addBadge({scene,item,print,tools}){
  const {box,rod,face}=tools;
  const x=shelf.right-.022,z=shelf.front+.038;
  rod(scene,[x,.639,shelf.front],[x,.639,z],.006,'#a57638').userData.finish='metal';
  rod(scene,[x,.639,z],[x,.639,z+.006],.01,'#d7ac67').userData.finish='metal';
  rod(scene,[x,.639,z+.006],[x,.639,z+.007],.0075,'#b08544').userData.finish='metal';
  box(scene,x,.639,z+.0075,.01,.0015,.001,'#6e4c2b').rotation.z=.5;
  const p=item('Poland–Philippines IT Business Summit · Hackathon badge',x,.296,z,.342,0,0);
  p.rotation.z=-.034;
  const weave=paint(32,384,c=>{
    c.fillStyle='#f7bc28';c.fillRect(0,0,32,384);
    const fold=c.createLinearGradient(0,0,32,0);
    fold.addColorStop(0,'#7038129c');
    fold.addColorStop(.3,'#fff4a964');
    fold.addColorStop(.86,'#e5972200');
    fold.addColorStop(1,'#79391796');
    c.fillStyle=fold;c.fillRect(0,0,32,384);
    for(let j=0;j<384;j+=4){
      c.fillStyle='#fff4be4d';c.fillRect(0,j,32,1);
      c.fillStyle='#83401899';c.fillRect(3,j,2,3);c.fillRect(27,j,2,3);
    }
  });
  for(const side of [-1,1]){
    const strap=box(p,side*.023,.324,0,.031,.355,.006,side<0?'#eab725':'#ffd542',.002);
    strap.rotation.z=-side*.068;
    const stitch=box(p,side*.035,.324,.0033,.002,.354,.001,'#b67e17');
    stitch.rotation.z=strap.rotation.z;
    const ribbon=face(p,side*.023,.324,.0035,.03,.353,weave,'#dec69f');
    ribbon.rotation.z=strap.rotation.z;ribbon.userData.artwork=true;
  }
  const sleeve=box(p,0,-.149,0,.492,.701,.016,'#abc6ee',.007);
  sleeve.material=sleeve.material.clone();
  Object.assign(sleeve.material,{transparent:true,opacity:.3,depthWrite:false});
  sleeve.userData.finish='glass';
  box(p,0,-.189,.009,.462,.594,.006,'#142e60');
  const card=print(p,5,.461,.59,.013,[[.033,.275],[.785,.181],[.97,.967],[.087,.991]]);
  card.position.y=-.19;
  const insert=badgePrint(card.material.map?.image);
  if(insert)card.material.map=insert;
  for(const s of [-1,1]){
    box(p,s*.24,-.15,.011,.005,.68,.005,'#889bb9');
    rod(p,[s*.162,.16,.006],[s*.162,.16,.012],.016,'#c3cee0',16);
    rod(p,[s*.162,.16,.012],[s*.162,.16,.014],.011,'#383633',16);
  }
  box(p,0,.116,.014,.48,.009,.007,'#7087ac');
  box(p,0,.175,.016,.071,.083,.028,'#718fd4',.01).rotation.z=.24;
  box(p,0,.207,.031,.041,.065,.012,'#839edb',.005).userData.finish='plastic';
  rod(p,[0,.185,.036],[0,.185,.039],.013,'#475064',16).userData.finish='metal';
  rod(p,[0,.185,.038],[0,.185,.043],.009,'#d1c9b8',20).userData.finish='metal';
  const reflection=paint(256,320,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h*.48);
    for(const [t,color] of [[0,'#ddf7ff00'],[.25,'#ddf7ff23'],[.27,'#ddf7ff06'],
      [.64,'#ffffff00'],[.83,'#fffbdc24'],[.85,'#ffffff00'],[1,'#ffffff0b']])g.addColorStop(t,color);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    // The heat-sealed edge catches light in short ridges.
    c.fillStyle='#cae1ff55';
    for(let y=6;y<h-5;y+=4){
      c.fillRect(4,y,2,2);
      c.fillRect(w-6,y,2,2);
    }
    c.strokeStyle='#e1f3ff82';c.lineWidth=2;c.strokeRect(2,2,w-4,h-4);
  });
  const shine=face(p,0,-.19,.0175,.472,.604,reflection);
  Object.assign(shine.material,{transparent:true,depthWrite:false});
  const gloss=box(p,0,-.19,.016,.46,.59,.002,'#c4dfff');
  gloss.material=gloss.material.clone();
  Object.assign(gloss.material,{transparent:true,opacity:.06,depthWrite:false});
  gloss.userData.finish='glass';
  const shadow=paint(32,128,(c,w,h)=>{
    c.shadowColor='#251718';
    c.shadowBlur=7;
    c.fillStyle='#251718';
    c.fillRect(5,6,w-10,h-12);
  });
  const shade=face(scene,x+.009,.402,shelf.front+.001,.131,.225,shadow);
  shade.material=shade.material.clone();
  Object.assign(shade.material,{transparent:true,opacity:.17,depthWrite:false});
  shade.scale.x=.20;
}
