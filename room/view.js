import {deskControls} from './desk-controls.js';
import {createBloom} from './bloom.js';
import { WebGLRenderer, PerspectiveCamera, TextureLoader, SRGBColorSpace, Raycaster, Vector2 } from './vendor/three.module.min.js';
import {buildRoom, prints, photo} from './model.js';
import {positionCamera,fitPlant} from './camera.js';

export async function createView(scene,frame,focusLaptop) {
  const canvas=document.createElement('canvas');
  canvas.className='room-canvas';
  canvas.setAttribute('aria-hidden','true');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
  if(!context) throw new Error('WebGL 2 unavailable');
  const renderer=new WebGLRenderer({canvas,context,antialias:true});
  const loader=new TextureLoader();
  const maps={};
  try{
    await Promise.all([...prints.map(([file])=>file),photo].map(async file=>{
      const map=await loader.loadAsync(new URL(file,import.meta.url).href);
      map.colorSpace=SRGBColorSpace;
      map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      maps[file]=map;
    }));
  }catch(error){
    renderer.dispose();
    throw error;
  }
  const room=buildRoom(maps,Math.floor(Math.random()*4294967296));
  let bloom=createBloom(renderer);
  const laptop=room.getObjectByName('Laptop');
  const camera=new PerspectiveCamera(34,1,.02,12);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width:700px)');
  const pointer=new Vector2(), raycaster=new Raycaster();
  let width=0,height=0,request=0,last=0,active=false,lost=false;
  let amount=0,from=0,target=0,start=0;
  let x=0,y=0,goalX=0,goalY=0;
  scene.prepend(canvas);
  const props=room.userData.desk;
  let backgroundValid=false;
  const controls=deskControls(scene,props,schedule,camera,requestDraw);
  const {viewer}=controls;

  function schedule(){
    backgroundValid=false;
    requestDraw();
  }
  function requestDraw(){
    if(!request&&active&&!lost&&!document.hidden)request=requestAnimationFrame(draw);
  }
  function draw(now){
    request=0;
    if(!active||lost||document.hidden)return;
    const delta=Math.min(60,now-last);last=now;
    const phase=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/750));
    amount=from+(target-from)*phase*phase*(3-2*phase);
    const k=reduce.matches?1:1-Math.exp(-delta/105);
    viewer.advance(now);
    if(viewer.active){goalX=x;goalY=y}
    const follow=returning&&!reduce.matches?1-Math.exp(-delta/360):k;
    x+=(goalX-x)*follow;y+=(goalY-y)*follow;
    const rect=positionCamera(camera,width,height,amount,x,y,viewer.clock);
    // Project the original desktop without remounting windows, changing focus or resampling text.
    frame.style.setProperty('--panel-transform',
      'translate3d('+rect.x+'px,'+rect.y+'px,0) scale('+rect.w/1080+','+rect.h/648+')');
    controls.project(camera,width,height,!target&&amount<.01&&!viewer.active);
    const moving=controls.animate(now,reduce.matches);
    const inspecting=viewer.render(width,height,delta);
    // The lifted frame has its own transparent canvas. Keep the room's last
    // composite while it turns, unless a clock tick, resize or animation intervenes.
    const stationary=viewer.holdingFrame&&!moving&&phase===1;
    if(!stationary||!backgroundValid)bloom.render(room,camera);
    backgroundValid=stationary;
    scene.classList.add('room-ready');
    if(inspecting||moving||phase<1||Math.abs(goalX-x)+Math.abs(goalY-y)>.00005)requestDraw();
  }
  function sync(){
    active=document.documentElement.dataset.mode!=='simple'&&(!mobile.matches||scene.classList.contains('inspect'));
    if(!active){
      viewer.restore();
      scene.classList.remove('room-ready');cancelAnimationFrame(request);request=0;return;
    }
    const w=scene.clientWidth,h=scene.clientHeight;
    if(w<1||h<1)return;
    if(w!==width||h!==height){
      width=w;height=h;
      fitPlant(props.plant,camera,w,h);
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(3500000/(w*h))));
      renderer.setSize(w,h,false);
    }
    const next=Number(!mobile.matches&&scene.classList.contains('zoomed'));
    if(next!==target){from=amount;target=next;start=performance.now();}
    if(reduce.matches||mobile.matches){x=y=goalX=goalY=0;}
    schedule();
  }
  let drag=null,suppressClick=false,returning=false;
  function available(){
    return active&&!target&&amount<.01&&!viewer.active;
  }
  function hit(e){
    const r=canvas.getBoundingClientRect();
    pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    raycaster.setFromCamera(pointer,camera);
    // Check the closest solid so clicking a prop can't toggle a lamp behind it.
    const hit=raycaster.intersectObjects([props.stand,laptop,props.mug,props.plant,
      props.shelf,props.details],true).find(h=>!h.object.material.transparent);
    if(!hit)return null;
    let root=hit.object;
    while(root.parent!==room)root=root.parent;
    return root===props.stand?'lamp':root===laptop?'laptop':'prop';
  }
  canvas.addEventListener('pointerdown',e=>{
    suppressClick=returning=false;
    if(!available()||drag||e.button!==0||hit(e))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,baseX:x,baseY:y};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!available())return;
    if(drag){
      if(drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!suppressClick&&Math.hypot(dx,dy)<5)return;
      suppressClick=true;
      canvas.style.cursor='grabbing';
      goalX=Math.max(-.46,Math.min(.46,drag.baseX-dx/width*1.3));
      goalY=Math.max(-.255,Math.min(.255,drag.baseY+dy/height*.72));
      schedule();return;
    }
    if(mobile.matches||e.pointerType!=='mouse'||e.buttons)return;
    const object=hit(e);
    canvas.style.cursor=object==='lamp'?'pointer':object==='laptop'?'zoom-in':object?'default':'grab';
    if(reduce.matches)return;
    returning=false;goalX=pointer.x*.102;goalY=pointer.y*.03;schedule();
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return;
    returning=suppressClick;drag=null;canvas.style.cursor='default';
    if(!viewer.active){goalX=goalY=0;schedule()}
  });
  scene.addEventListener('pointerleave',()=>{
    if(!drag&&!viewer.active){goalX=goalY=0;schedule()}
  });
  canvas.addEventListener('click',e=>{
    if(!available()||suppressClick||viewer.active)return;
    const object=hit(e);
    if(object==='lamp')controls.light.click();
    if(object==='laptop'&&!mobile.matches){canvas.style.cursor='default';focusLaptop();}
  });

  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();lost=true;bloom.dispose();viewer.restore();scene.classList.remove('room-ready');
  });
  canvas.addEventListener('webglcontextrestored',()=>{bloom=createBloom(renderer);lost=false;sync()});
  new ResizeObserver(sync).observe(scene);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  return sync;
}
