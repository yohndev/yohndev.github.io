import {artwork} from './collection.js';
import {deskControls} from './desk-controls.js';
import {deskInput} from './input.js';
import {createSurface} from './surface.js';
import {PerspectiveCamera,TextureLoader,SRGBColorSpace,CanvasTexture} from './vendor/three.module.min.js';
import {buildRoom, prints, photo, wallpaper, icons} from './model.js';
import {positionCamera,fitPlant} from './camera.js';

export async function createView(scene,frame,focusLaptop) {
  const loader=new TextureLoader();
  const maps={};
  await Promise.all([...prints.map(([file])=>file),photo,wallpaper,icons,...artwork].map(async file=>{
    try{
      maps[file]=await loader.loadAsync(new URL(file,import.meta.url).href);
    }catch(error){
      // A broken print shouldn't disable the whole desk.
      console.warn('Could not load room artwork',file,error);
      if(file===wallpaper||file===icons)return;
      const paper=document.createElement('canvas');
      paper.width=file===photo?140:80;paper.height=100;
      const ctx=paper.getContext('2d');
      ctx.fillStyle='#c1a080';ctx.fillRect(0,0,paper.width,paper.height);
      maps[file]=new CanvasTexture(paper);
    }
    maps[file].colorSpace=SRGBColorSpace;
  }));
  const surface=createSurface(false,schedule);
  for(const map of Object.values(maps))map.anisotropy=surface.anisotropy;
  const room=buildRoom(maps,Math.floor(Math.random()*4294967296));
  const camera=new PerspectiveCamera(34,1,.02,12);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width:700px)');
  let width=0,height=0,request=0,last=0,active=false;
  let amount=0,from=0,target=0,start=0;
  let x=0,y=0,goalX=0,goalY=0;
  const crop={x:0,y:0,size:1};
  scene.prepend(surface.domElement);
  const props=room.userData.desk;
  let backgroundValid=false;
  const controls=deskControls(scene,props,schedule,camera,requestDraw);
  const {viewer}=controls;
  const input=deskInput(scene,room,camera,controls,focusLaptop,
    ()=>active&&!target&&amount<.01&&!viewer.active,
    (a,b)=>{goalX=a;goalY=b;schedule()},reduce,mobile);

  function schedule(){
    backgroundValid=false;
    requestDraw();
  }
  function requestDraw(){
    if(!request&&active&&!document.hidden)request=requestAnimationFrame(draw);
  }
  function draw(now){
    request=0;
    if(!active||document.hidden)return;
    const delta=Math.min(60,now-last);last=now;
    const phase=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/750));
    amount=from+(target-from)*phase*phase*(3-2*phase);
    // Avoid a long tail of slow animation frames on the CPU path.
    const k=reduce.matches?1:1-Math.exp(-delta/(surface.isSoftware?32:90));
    viewer.advance(now);
    if(viewer.active){input.release();goalX=x;goalY=y}
    x+=(goalX-x)*k;y+=(goalY-y)*k;
    // Interpolate all three coordinates together to keep the cursor anchored.
    let focusing=false;
    if(!viewer.active)for(const key of ['x','y','size']){
      const diff=input.crop[key]-crop[key];
      if(Math.abs(diff)<.00002)crop[key]=input.crop[key];
      else {crop[key]+=diff*k;focusing=true}
    }
    const rect=positionCamera(camera,width,height,amount,x,y,viewer.clock,crop);
    // Project the original desktop without remounting windows, changing focus or resampling text.
    frame.style.setProperty('--panel-transform',
      'translate3d('+rect.x+'px,'+rect.y+'px,0) scale('+rect.w/1080+','+rect.h/648+')');
    controls.project(camera,width,height,!target&&amount<.01&&!viewer.active);
    const moving=controls.animate(now,reduce.matches);
    const inspecting=viewer.render(width,height,delta);
    // The lifted frame has its own transparent canvas. Keep the room's last
    // composite while it turns, unless a clock tick, resize or animation intervenes.
    const stationary=viewer.holdingFrame&&!moving&&phase===1;
    const changing=focusing||moving||phase<1||Math.abs(goalX-x)+Math.abs(goalY-y)>(surface.isSoftware ? .0007 : .00005);
    if(!stationary||!backgroundValid)surface.render(room,camera,width,height,changing||inspecting);
    backgroundValid=stationary;
    scene.classList.add('room-ready');
    if(inspecting||changing)requestDraw();
  }
  function sync(){
    active=document.documentElement.dataset.mode!=='simple'&&(!mobile.matches||scene.classList.contains('inspect'));
    if(!active){
      input.reset();viewer.restore();
      scene.classList.remove('room-ready');cancelAnimationFrame(request);request=0;return;
    }
    const w=scene.clientWidth,h=scene.clientHeight;
    if(w<1||h<1)return;
    const resized=w!==width||h!==height;
    if(resized){
      width=w;height=h;
      fitPlant(props.plant,camera,w,h);
    }
    const next=Number(!mobile.matches&&scene.classList.contains('zoomed'));
    if(next!==target){input.reset();from=amount;target=next;start=performance.now();}
    if(resized){input.reset();Object.assign(crop,input.crop);x=y=0;}
    schedule();
  }
  new ResizeObserver(sync).observe(scene);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  return sync;
}
