import {deskControls} from './desk-controls.js';
import { WebGLRenderer, PerspectiveCamera, TextureLoader, SRGBColorSpace, Raycaster, Vector2 } from './vendor/three.module.min.js';
import {buildRoom, prints, photo} from './model.js';
import {positionCamera} from './camera.js';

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
  const controls=deskControls(scene,props,schedule);

  function schedule(){
    if(!request&&active&&!lost&&!document.hidden)request=requestAnimationFrame(draw);
  }
  function draw(now){
    request=0;
    if(!active||lost||document.hidden)return;
    const delta=Math.min(60,now-last);last=now;
    const phase=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/750));
    amount=from+(target-from)*phase*phase*(3-2*phase);
    const k=reduce.matches?1:1-Math.exp(-delta/105);
    x+=(goalX-x)*k;y+=(goalY-y)*k;
    const rect=positionCamera(camera,width,height,amount,x,y);
    // Project the original desktop without remounting windows, changing focus or resampling text.
    frame.style.setProperty('--panel-transform',
      'translate3d('+rect.x+'px,'+rect.y+'px,0) scale('+rect.w/1080+','+rect.h/648+')');
    controls.project(camera,width,height,!target&&amount<.01);
    const moving=controls.animate(now,reduce.matches);
    renderer.render(room,camera);
    scene.classList.add('room-ready');
    if(moving||phase<1||Math.abs(goalX-x)+Math.abs(goalY-y)>.00005)schedule();
  }
  function sync(){
    active=document.documentElement.dataset.mode!=='simple'&&(!mobile.matches||scene.classList.contains('inspect'));
    if(!active){
      scene.classList.remove('room-ready');cancelAnimationFrame(request);request=0;return;
    }
    const w=scene.clientWidth,h=scene.clientHeight;
    if(w<1||h<1)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(3500000/(w*h))));
      renderer.setSize(w,h,false);
    }
    const next=Number(!mobile.matches&&scene.classList.contains('zoomed'));
    if(next!==target){from=amount;target=next;start=performance.now();}
    if(reduce.matches||mobile.matches){x=y=goalX=goalY=0;}
    schedule();
  }
  function hit(e){
    const r=canvas.getBoundingClientRect();
    pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    raycaster.setFromCamera(pointer,camera);
    if(raycaster.intersectObject(props.stand,true).some(hit=>!hit.object.material.transparent))return 'lamp';
    return raycaster.intersectObject(laptop,true).length?'laptop':null;
  }
  canvas.addEventListener('pointermove',e=>{
    if(!active||mobile.matches||target||e.pointerType!=='mouse')return;
    const object=hit(e);
    canvas.style.cursor=object==='lamp'?'pointer':object?'zoom-in':'default';
    if(reduce.matches)return;
    goalX=pointer.x*.034;goalY=pointer.y*.015;schedule();
  });
  scene.addEventListener('pointerleave',()=>{goalX=goalY=0;schedule()});
  canvas.addEventListener('click',e=>{
    if(target||amount>.01)return;
    const object=hit(e);
    if(object==='lamp')controls.light.click();
    if(object==='laptop'&&!mobile.matches){canvas.style.cursor='default';focusLaptop();}
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();lost=true;scene.classList.remove('room-ready');
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;sync()});
  new ResizeObserver(sync).observe(scene);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  return sync;
}
