import {Raycaster,Vector2} from './vendor/three.module.min.js';

const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v));
// The opening composition is the left stop. Apply it to both stored drag
// offsets and mouse parallax so repeated gestures cannot expose the far shelf.
const limitLeft=x=>Math.max(0,x);
const desktopUI='button:not(.desk-action),a,input,textarea,select,.window,.taskbar,#startMenu';

// Capture on the original target so an ordinary tap still reaches the native
// button. A real drag owns just its own trailing click, even over the laptop.
export function deskInput(scene,room,camera,controls,focusLaptop,available,move,reduce,mobile){
  const props=room.userData.desk,laptop=room.getObjectByName('Laptop');
  const ray=new Raycaster(),pointer=new Vector2();
  const roots=[props.stand,laptop,props.mug,props.plant,props.shelf,props.details,
    props.frame,props.clock,props.robot];
  const actions=new Map(controls.actions);
  actions.set(props.stand,controls.light);
  let press=null,blocked=false,panX=0,panY=0,hoverX=0,hoverY=0;
  // Normalized bounds in the current desk view. A crop never extends past
  // the original frame, including when the mouse rests at the left edge.
  const crop={x:0,y:0,size:1};
  function setCrop(x,y,size){
    crop.size=size;
    crop.x=Math.max(0,Math.min(1-size,x));
    crop.y=Math.max(0,Math.min(1-size,y));
    // Freeze parallax while magnified without adding it to the saved pan.
    move(limitLeft(panX+hoverX),panY+hoverY);
  }
  scene.addEventListener('wheel',e=>{
    if(!available()||press||e.ctrlKey||e.metaKey||!e.deltaY||
      e.target.closest('.window,.taskbar,#startMenu,input,textarea,select'))return;
    e.preventDefault();
    const rect=scene.getBoundingClientRect();
    const unit=e.deltaMode===1?16:e.deltaMode===2?rect.height:1;
    const size=Math.max(.2,Math.min(1,crop.size*Math.exp(e.deltaY*unit*.002)));
    if(size===crop.size)return;
    const diff=crop.size-size;
    setCrop(crop.x+diff*(e.clientX-rect.left)/rect.width,
      crop.y+diff*(e.clientY-rect.top)/rect.height,size);
  },{passive:false});
  function pick(e){
    const r=scene.getBoundingClientRect();
    pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(roots,true).find(h=>h.object.visible&&!h.object.material.transparent);
    let root=hit?.object;
    while(root&&root.parent!==room)root=root.parent;
    return root;
  }
  function release(){
    const p=press;
    if(!p)return;
    press=null;
    scene.classList.remove('panning');
    if(p.target.hasPointerCapture?.(p.id))p.target.releasePointerCapture(p.id);
  }
  function reset(){
    release();
    panX=panY=hoverX=hoverY=0;
    setCrop(0,0,1);
  }
  scene.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||e.button!==0||press)return;
    blocked=false;
    if(!available()||e.target.closest(desktopUI))return;
    press={cropX:crop.x,cropY:crop.y,id:e.pointerId,target:e.target,x:e.clientX,y:e.clientY,panX:limitLeft(panX+hoverX),panY:panY+hoverY};
    e.target.setPointerCapture?.(e.pointerId);
  },true);
  scene.addEventListener('pointermove',e=>{
    if(!available())return;
    if(press){
      if(e.pointerId!==press.id)return;
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      if(!blocked&&Math.hypot(dx,dy)<(e.pointerType==='touch'?9:6))return;
      blocked=true;
      scene.classList.add('panning');
      if(crop.size<1){
        setCrop(press.cropX-dx*crop.size/scene.clientWidth,
          press.cropY-dy*crop.size/scene.clientHeight,crop.size);
        return;
      }
      hoverX=hoverY=0;
      panX=limitLeft(Math.min(.5,press.panX-dx/scene.clientWidth*1.75));
      panY=clamp(press.panY-dy/scene.clientHeight*.88,.24);
      move(panX,panY);
      return;
    }
    if(e.pointerType!=='mouse'||e.buttons||mobile.matches||!e.target.matches('.room-canvas'))return;
    const root=pick(e);
    e.target.style.cursor=actions.has(root)?'pointer':root===laptop?'zoom-in':'grab';
    if(crop.size===1&&!reduce.matches){
      hoverX=pointer.x*.056;hoverY=pointer.y*.022;
      move(limitLeft(panX+hoverX),panY+hoverY);
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    scene.addEventListener(type,e=>{
      if(press?.id===e.pointerId)release();
    },true);
  }
  window.addEventListener('blur',release);
  scene.addEventListener('pointerleave',()=>{
    if(crop.size<1)return;
    hoverX=hoverY=0;
    if(!press&&available())move(panX,panY);
  });
  scene.addEventListener('click',e=>{
    if(blocked&&e.detail!==0){
      blocked=false;e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(!available()||!e.target.matches('.room-canvas'))return;
    const root=pick(e);
    if(actions.has(root))actions.get(root).click();
    else if(root===laptop&&!mobile.matches)focusLaptop();
  },true);
  scene.addEventListener('dblclick',e=>{
    if(!available()||!e.target.matches('.room-canvas'))return;
    const root=pick(e);
    if(root!==props.robot&&(crop.size<1||!root))reset();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&available()&&!e.target.closest?.(desktopUI))reset();
  });
  return {reset,release,crop};
}
