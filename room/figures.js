import {paint} from "./surfaces.js";
import {TorusGeometry,SphereGeometry,BufferGeometry,Float32BufferAttribute} from './vendor/three.core.min.js';

export const figureArt=['riddler','laptopDoll','sleepyDoll'].map(id=>'./art/'+id+'.png');

// A profile describes horizontal cross sections in the reference image:
// [height from top, left edge, right edge, depth radius, optional depth offset].
// Sweep closed rings through the profile. All parts share the same projected
// texture coordinates but have independent contours, curvature and depth.
function sculpt(parent,mesh,map,[width,height,cx,top,bottom],finish){
  const groups=new Map(),scale=1/(bottom-top);
  function part(rows,depth=0,roundness=1,material=finish,relief=null){
    if(!groups.has(material))groups.set(material,{points:[],uv:[],index:[]});
    const {points,uv,index}=groups.get(material);
    const start=points.length/3;
    const sides=20;
    const signed=v=>Math.sign(v)*Math.abs(v)**roundness;
    let count=0;
    function ring(y,left,right,radius,offset=0){
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides;
        const x=(left+right+(right-left)*signed(Math.cos(angle)))/2;
        const front=signed(Math.sin(angle));
        const z=depth+offset+radius*front+(relief&&front>0?relief(x,y)*front:0);
        points.push((x-cx)*scale,((top+bottom)/2-y)*scale,z*scale);
        uv.push(x/width,1-y/height);
        if(count){
          const a=start+(count-1)*sides+j,b=start+(count-1)*sides+(j+1)%sides;
          index.push(a,b,a+sides,b,b+sides,a+sides);
        }
      }
      count++;
    }
    // Cubic interpolation rounds shoulders, cheekbones and sleeve bends.
    for(let i=0;i<rows.length-1;i++){
      const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
      const steps=Math.min(4,Math.ceil((c[0]-b[0])/11));
      for(let j=0;j<steps;j++){
        const t=j/steps;
        const at=k=>{
          const u=b[k]||0,v=c[k]||0;
          const l=(v-(a[k]||0))*.5,r=((d[k]||0)-u)*.5;
          return u+(v-u)*t*t*(3-2*t)+t*(1-t)*((1-t)*l-t*r);
        };
        ring(b[0]+(c[0]-b[0])*t,at(1),at(2),Math.max(0,at(3)),at(4));
      }
    }
    ring(...rows.at(-1));
    for(let j=1;j<sides-1;j++){
      const end=start+(count-1)*sides;
      index.push(start,start+j+1,start+j,end,end+j,end+j+1);
    }
  }
  function finishModel(){
    for(const [name,{points,uv,index}] of groups){
      const geometry=new BufferGeometry();
      geometry.setAttribute('position',new Float32BufferAttribute(points,3));
      geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
      geometry.setIndex(index);geometry.computeVertexNormals();
      const m=mesh(parent,geometry,'#ffffff',0,0,0,map);
      m.userData.finish=name;
      m.material.alphaTest=.48;
    }
  }
  return {part,finishModel};
}

function riddler(parent,mesh,map,{box,rod}){
  const {part,finishModel}=sculpt(parent,mesh,map,[800,800,400,74,724],'vinyl');
  // Stitched hood with a raised nose, recessed vents and brow folds.
  part([[74,381,418,14],[80,309,491,79],[97,261,539,134],[128,227,573,160],
    [175,211,589,174],[237,204,596,182],[308,202,598,181],[356,212,588,170],
    [383,227,573,151],[396,250,550,119],[401,314,486,47]],-10,.56,'vinyl',(x,y)=>{
    const u=x-400;
    const bump=(w,h,cy)=>Math.exp(-(u*u/(w*w)+(y-cy)**2/(h*h)));
    return 39*bump(29,32,301)+12*bump(27,54,270)-5*bump(48,19,361)
      +4*bump(90,8,158)+3*bump(76,7,184);
  });
  // Smoke-tinted frames follow the asymmetric silhouette of the original.
  for(const side of [-1,1]){
    const mirror=rows=>side<0?rows:rows.map(([y,l,r,z])=>[y,800-r,800-l,z]);
    part(mirror([[204,274,308,3],[210,235,349,11],[223,208,366,16],
      [250,204,375,19],[291,215,361,17],[320,239,335,12],[335,267,310,5],
      [338,282,294,1]]),179,.72,'glass');
    part(mirror([[216,201,211,3],[229,185,221,12],[249,186,219,10],[257,206,211,2]]),145,.68,'glass');
  }
  part([[234,389,411,2],[239,369,431,10],[253,367,433,11],[259,372,428,4]],186,.6,'glass');
  part([[398,322,471,58],[426,314,482,78],[482,321,478,75],[552,317,482,80],[566,321,480,77]],0,.61);
  part([[404,276,316,13],[433,241,341,35],[468,246,330,40],[498,271,313,29],[506,286,302,9]],0);
  part([[404,452,489,14],[433,452,515,36],[453,477,537,38],[467,474,574,42],
    [493,493,581,39],[512,528,581,27],[517,561,579,9]],0);
  // Ring and shaft sit forward of the coat and behind the fingers.
  part([[401,275,285,5],[410,259,300,13],[429,252,308,20],[451,258,305,15],[465,271,293,5]],107);
  part([[433,305,309,3],[437,304,336,8],[446,304,394,12],[453,320,436,13],
    [461,369,489,13],[469,422,541,13],[476,471,576,13],[486,528,578,9],[493,574,578,3]],109,.62,'metal');
  part([[400,261,270,2],[409,248,278,13],[432,237,291,22],[458,240,268,15],[467,250,257,4]],130);
  part([[461,563,580,6],[474,553,604,20],[483,552,606,21],[497,547,592,19],
    [515,556,587,15],[520,576,581,3]],128);
  for(const side of [-1,1]){
    const mirror=rows=>side<0?rows:rows.map(([y,l,r,z])=>[y,800-r,800-l,z]);
    part(mirror([[561,326,399,49],[582,322,397,56],[607,315,389,55],[629,322,380,44]]));
    part(mirror([[625,320,379,44],[666,315,375,42],[679,307,373,51],[695,284,372,73],
      [714,280,370,76],[721,287,338,53]]),24,.66);
  }
  finishModel();
  // Give the lenses a raised, rounded rim and arms that wrap around the hood.
  for(const s of [-1,1]){
    const rim=mesh(parent,new TorusGeometry(.108,.009,6,24),'#b3c3ae',s*.171,.199,.298);
    rim.scale.set(1.11,.85,1);
    rim.userData.finish='glass';
    box(parent,s*.305,.244,.12,.024,.032,.286,'#9aaa96',.009).userData.finish='plastic';
    box(parent,s*.304,.244,.258,.04,.043,.049,'#adbaa5',.008).userData.finish='plastic';
  }
  box(parent,0,.23,.302,.102,.019,.024,'#acbda5',.008).userData.finish='glass';
  rod(parent,[-.148,-.069,.185],[.27,-.125,.185],.014,'#a6afa0').userData.finish='metal';
  for(let i=0;i<3;i++){
    mesh(parent,new SphereGeometry(.009,8,6),'#253021',.003,-.135-i*.046,.12).userData.finish='vinyl';
  }
}

function laptop(parent,mesh,map,{group,box,rod}){
  const {part,finishModel}=sculpt(parent,mesh,map,[736,736,370,8,732],'phosphor');
  part([[9,425,453,12],[16,387,494,49],[33,350,531,86],[65,314,567,125],
    [115,284,597,151],[167,275,605,163],[220,283,596,148],[266,307,572,119],
    [299,345,534,79],[321,395,483,42],[328,427,453,12]],0,1,'phosphor',
    (x,y)=>12*Math.exp(-(((x-338)/10)**2+((y-283)/17)**2)));
  part([[301,418,490,42],[340,393,525,69],[403,372,547,94],[516,335,543,98],
    [575,333,543,88],[600,375,528,66],[614,420,480,28]],-34);
  // Bent legs, with one foot tucked just behind the other.
  part([[514,327,407,33],[556,295,407,54],[604,257,376,53],[622,212,342,49],
    [646,202,341,52],[678,226,338,42],[699,277,315,24],[703,293,308,9]],10);
  part([[513,391,514,36],[566,359,543,64],[595,338,534,68],[623,326,454,60],
    [649,295,426,58],[685,287,407,55],[714,326,393,39],[730,372,382,6]],77);
  part([[319,498,515,8,0],[359,483,545,32,0],[422,480,559,45,12],
    [467,399,548,42,50],[486,399,524,34,68],[501,412,450,15,84]],22);
  finishModel();
  // The reference looks down on the seated toy. Flatten the seat and soles
  // onto the book while keeping the printed perspective of the legs.
  for(const {geometry} of parent.children){
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)*724+370,y=370-pos.getY(i)*724;
      const lift=Math.min(1,Math.max(0,(x-314)/130));
      const floor=706-94*lift;
      const t=Math.max(0,Math.min(1,(y-505)/(floor-505)));
      pos.setY(i,pos.getY(i)-Math.min(732-y,(732-floor)*t*t)/724);
    }
    geometry.computeVertexNormals();
  }
  // Hinge, key bed and lid occupy separate planes in front of the hands.
  const tray=group(parent,-.055,-.205,.178);
  tray.rotation.y=-.65;
  box(tray,0,0,0,.36,.018,.22,'#91bc56',.007).userData.finish='plastic';
  for(let row=0;row<3;row++)box(tray,0,.01,.02+row*.023,.293,.005,.016,'#558238');
  rod(tray,[-.153,.01,.098],[.153,.01,.098],.011,'#618835');
  const lid=group(tray,0,.006,.099);
  lid.rotation.x=.28;
  box(lid,0,.126,0,.36,.256,.021,'#92cb56',.009).userData.finish='plastic';
  box(lid,0,.126,-.011,.326,.22,.003,'#384a32');
  const emblem=mesh(lid,new SphereGeometry(.041,16,10),'#e4eea6',0,.127,.011);
  emblem.scale.z=.12;
  for(const side of [-1,1]){
    const eye=mesh(lid,new SphereGeometry(.004,8,6),'#455b32',side*.013,.132,.016);
    eye.scale.y=1.4;
  }
  box(lid,0,.113,.016,.015,.003,.002,'#455b32');
}

function sleepy(parent,mesh,map,{rod}){
  const {part,finishModel}=sculpt(parent,mesh,map,[900,600,520,170,505],'phosphor');
  part([[171,506,525,8],[175,491,540,24],[187,472,558,43],[209,455,578,60],
    [234,448,584,68],[257,451,580,63],[277,463,569,50],[294,486,547,29],
    [301,504,528,9]]);
  part([[293,502,539,16],[310,488,556,29],[352,478,571,43],[399,480,586,45],
    [433,488,580,39],[447,508,561,22]],-8);
  for(const x of [511,555]){
    part([[416,x-21,x+22,21],[445,x-24,x+24,24],[489,x-21,x+21,21],
      [501,x-20,x+19,22],[504,x-15,x+12,17]],0);
  }
  part([[239,546,559,5,22],[246,534,571,17,21],[263,529,579,22,17],
    [287,545,588,21,11],[303,554,591,18,0],[330,541,576,16,-15],[347,542,560,9,-24]],47);
  // Soft pillow with scalloped ends, held under the near arm.
  part([[323,500,512,5],[332,491,546,12],[343,488,559,15],[397,473,543,17],
    [422,465,536,14],[437,501,532,11],[443,521,528,4]],52,.58,'plastic');
  for(let i=0;i<5;i++){
    for(const [x,y] of [[502+i*13,322+i*3.4],[470+i*14,421+i*5.4]]){
      part([[y-6,x-1,x+1,2],[y,x-6,x+6,6],[y+6,x-2,x+2,2]],51,1,'plastic');
    }
  }
  part([[310,486,492,5,-35],[328,471,495,13,-28],[356,457,478,13,-18],
    [374,453,497,17,0],[391,457,508,19,9],[404,471,502,13,12],[407,488,495,5,11]],75);
  finishModel();
  // Emboss the sleepy expression along the curve of the cheek.
  const point=(x,y)=>[(x-520)/335,(337.5-y)/335,
    (68*Math.sqrt(1-((x-516)/68)**2-((y-234)/67)**2)+1)/335];
  for(const [x,y] of [[478,254],[520,239]]){
    const mid=point(x,y-1);
    rod(parent,point(x-6,y+3),mid,.005,'#343b20',6);
    rod(parent,mid,point(x+6,y-2),.005,'#343b20',6);
  }
  rod(parent,point(505,278),point(522,271),.006,'#343b20',6);
}

export function addFigures({item,top,bookTop,tools,images}){
  const models=[
    [riddler,item('Riddler vinyl figure',-.775,top,-.203,.17,.139,.117,.055)],
    [laptop,item('Smiski with laptop',-.996,bookTop,-.222,.121,.087,.111,.50)],
    [sleepy,item('Sleepy Smiski',-.916,bookTop,-.23,.131,.087,.111,.16)]
  ];
  models.forEach(([build,group],i)=>{
    group.userData.figure=true;
    // Keep the recognizable paint at miniature scale without full photo detail.
    const image=images[figureArt[i]]?.image;
    const map=image && paint(320,Math.round(320*image.height/image.width),(ctx,w,h)=>{
      ctx.imageSmoothingQuality='high';
      // Fill the transparent margins where the hood curves away from the print.
      if(build===riddler){
        ctx.fillStyle='#48583d';ctx.fillRect(0,0,w,h*.5);
        ctx.fillStyle='#2f3828';ctx.fillRect(0,h*.5,w,h*.5);
      }
      ctx.drawImage(image,0,0,w,h);
    });
    build(group,tools.mesh,map,tools);
  });
}
