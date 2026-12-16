import {WebGLRenderer,Scene,Vector2,Vector3,Raycaster,Quaternion,MathUtils} from './vendor/three.module.min.js';

// The transparent surface carries the frame above the live HTML desktop.
// Both layers use the same camera and world coordinates.
export function inspector(schedule,scene,camera,shadowFrame){
  const modal=document.createElement('dialog');
  modal.className='prop-view';
  modal.innerHTML=`<form>
    <label>Alarm · Philippine time<input type="time" required></label>
    <button type="submit">Set alarm</button>
    <button type="button" hidden>Clear</button>
    <p role="status"></p>
  </form>`;
  document.body.append(modal);
  const form=modal.querySelector('form');
  const foreground=new Scene(),ray=new Raycaster(),pointer=new Vector2();
  const axis=new Vector3(0,1,0),spin=new Quaternion(),straight=new Quaternion();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let renderer,item,home,drag,angle=0,goal=0,travel=0,direction=0,start=0,initial=0;
  let width=0,height=0;
  function restore(){
    if(!item)return;
    if(home.photo){
      shadowFrame.material.opacity=1;
      home.parent.add(item);
      item.position.copy(home.position);
      item.quaternion.copy(home.rotation);
      item.updateMatrixWorld(true);
      renderer.domElement.hidden=true;
    }
    item=null;drag=null;direction=travel=0;
    modal.close();
    schedule();
  }
  function open(object,button,photo){
    if(item===object&&direction>=0)return;
    if(item)restore();
    if(photo&&!renderer){
      renderer=new WebGLRenderer({alpha:true,antialias:true});
      renderer.domElement.className='held-frame';
      scene.append(renderer.domElement);
    }
    home={photo,parent:object.parent,position:object.position.clone(),rotation:object.quaternion.clone()};
    item=object;
    if(photo){
      foreground.add(item);
      renderer.domElement.hidden=false;
    }
    form.hidden=photo;
    form.style.opacity=scene.classList.contains('room-ready')?'0':'1';
    form.style.top='50%';
    modal.setAttribute('aria-label',photo?'Framed photograph':'Alarm clock');
    modal.showModal();
    outside=false;
    modal.style.cursor='default';
    initial=angle=goal=0;direction=1;start=performance.now();
    schedule();
  }
  function dismiss(){
    if(!item||direction<0)return;
    if(!scene.classList.contains('room-ready')){restore();return;}
    initial=travel;direction=-1;start=performance.now();drag=null;
    goal=Math.round(angle/(2*Math.PI))*2*Math.PI;
    schedule();
  }
  function advance(now){
    if(!item||!direction)return;
    const f=reduced.matches?1:MathUtils.clamp((now-start)/(direction>0?600:480),0,1);
    travel=MathUtils.lerp(initial,direction>0?1:0,f*f*(3-2*f));
    if(f===1){
      if(direction<0)restore();
      direction=0;
    }
  }
  function render(w,h,delta){
    if(!item)return false;
    if(!home.photo){
      const rect=scene.getBoundingClientRect();
      const bottom=item.localToWorld(new Vector3(0,0,.059)).project(camera);
      const target=rect.top+(1-bottom.y)*rect.height/2+12;
      form.style.top=Math.max(4,Math.min(target,innerHeight-form.offsetHeight-8))+'px';
      form.style.opacity=String(MathUtils.clamp((travel-.75)*4,0,1));
      return !!direction;
    }
    if(width!==w||height!==h){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      renderer.setSize(w,h,false);
    }
    if(!drag){
      angle=MathUtils.lerp(angle,goal,reduced.matches?1:1-Math.exp(-delta/64));
      if(Math.abs(angle-goal)<.001)angle=goal;
    }
    const eye=camera.position;
    const distance=item.scale.x*Math.max(.36,.43/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
    const center=new Vector3(0,0,0).unproject(camera).sub(eye);
    center.multiplyScalar(-distance/center.z).add(eye);
    // Lift clear of the keyboard first, then bring the print towards the eye.
    const p=travel;
    shadowFrame.material.opacity=Math.max(0,1-5*p);
    item.position.lerpVectors(home.position,center,p);
    item.position.y+=.135*Math.sin(Math.PI*p);
    item.position.z+=.12*Math.sin(Math.PI*p);
    item.quaternion.slerpQuaternions(home.rotation,straight,p);
    item.quaternion.multiply(spin.setFromAxisAngle(axis,angle));
    renderer.render(foreground,camera);
    return !!direction||(!drag&&angle!==goal);
  }
  function hit(e){
    const r=scene.getBoundingClientRect();
    pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
    ray.setFromCamera(pointer,camera);
    return ray.intersectObject(item,true).length>0;
  }
  let outside=false;
  modal.onpointerdown=e=>{
    outside=false;
    if(!item||e.target!==modal||drag||e.button!==0)return;
    outside=!hit(e);
    if(outside||!home.photo||direction)return;
    modal.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,last:e.timeStamp,velocity:0};
    modal.style.cursor='grabbing';
  };
  modal.onpointermove=e=>{
    if(!item)return;
    if(!drag){
      modal.style.cursor=home.photo&&hit(e)?'grab':'default';
      return;
    }
    if(drag.id!==e.pointerId)return;
    const da=(e.clientX-drag.x)*Math.PI/(Math.min(height*.61,width*.78)*.55);
    drag.velocity=da/Math.max(8,e.timeStamp-drag.last);
    drag.last=e.timeStamp;drag.x=e.clientX;angle+=da;schedule();
  };
  modal.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const speed=e.timeStamp-drag.last<90?drag.velocity:0;
    goal=Math.round((angle+MathUtils.clamp(speed*105,-1.45,1.45))/Math.PI)*Math.PI;
    drag=null;modal.style.cursor='grab';schedule();
  };
  modal.onclick=e=>{if(item&&outside&&e.target===modal&&!hit(e))dismiss()};
  modal.onkeydown=e=>{
    if(e.key==='Escape')e.stopPropagation();
    if(home.photo&&!drag&&!direction&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();goal+=e.key==='ArrowLeft'?-Math.PI:Math.PI;schedule();
    }
  };
  modal.oncancel=e=>{e.preventDefault();dismiss()};
  return {form,open,dismiss,advance,render,restore,
    get holdingFrame(){return !!item&&home.photo&&travel===1&&!direction},
    get active(){return Boolean(item)},get clock(){return item&&!home.photo?travel:0}};
}
