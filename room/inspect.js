import {WebGLRenderer,Scene,PerspectiveCamera,Group} from './vendor/three.module.min.js';

// Move the real prop into a transparent foreground scene. The original scene
// retains the laptop and its live HTML, including the current window state.
export function inspector(schedule){
  const modal=document.createElement('dialog');
  modal.className='prop-view';
  modal.innerHTML=`<div class="prop-stack">
    <button type="button" class="prop-close" aria-label="Return to desk">×</button>
    <canvas tabindex="0"></canvas>
    <form>
      <label>Alarm · Philippine time<input type="time" required></label>
      <button type="submit">Set alarm</button>
      <button type="button" hidden>Clear</button>
      <p role="status"></p>
    </form>
  </div>`;
  document.body.append(modal);
  const canvas=modal.querySelector('canvas'),form=modal.querySelector('form');
  const closeButton=modal.querySelector('button');
  const stage=new Scene(),pivot=new Group(),camera=new PerspectiveCamera(34,1,.01,3);
  stage.add(pivot);
  camera.position.z=.68;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let renderer,current,origin,flight,drag,angle=0,settle=0,closing=false;

  function draw(){
    if(!current)return;
    pivot.rotation.y=angle;
    renderer.render(stage,camera);
  }
  function fit(){
    if(!current)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const frame=form.hidden;
    camera.aspect=w/h;
    camera.zoom=2*camera.position.z*Math.tan(camera.fov*Math.PI/360)/
      Math.max(frame ? .268 : .133,(frame ? .337 : .244)/camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.setSize(w,h,false);
    draw();
  }
  new ResizeObserver(fit).observe(canvas);

  function travel(back){
    flight?.cancel();
    const a=origin.button.getBoundingClientRect(),b=canvas.getBoundingClientRect();
    if(reduced.matches||!a.width||!b.width)return;
    const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
    const small='translate('+dx+'px,'+dy+'px) scale('+(a.width/b.width)+')';
    flight=canvas.animate([{transform:small},{transform:'none'}],{
      duration:back?310:460,easing:'cubic-bezier(.24,.75,.24,1)',direction:back?'reverse':'normal'
    });
    return flight;
  }
  function restore(){
    if(!current)return;
    cancelAnimationFrame(settle);flight?.cancel();
    origin.parent.add(current);
    current.position.copy(origin.position);
    current.quaternion.copy(origin.rotation);
    current.updateMatrixWorld(true);
    current=null;drag=null;closing=false;
    modal.close();schedule();
  }
  function dismiss(){
    if(closing||!current)return;
    closing=true;drag=null;cancelAnimationFrame(settle);
    if(form.hidden)turn(Math.round(angle/(2*Math.PI))*2*Math.PI);
    const animation=travel(true);
    if(animation)animation.onfinish=restore;
    else restore();
  }
  function open(object,button,frame){
    if(current===object&&!closing){draw();return;}
    if(current)restore();
    renderer??=new WebGLRenderer({canvas,alpha:true,antialias:true});
    origin={parent:object.parent,position:object.position.clone(),rotation:object.quaternion.clone(),button};
    current=object;
    pivot.add(object);
    object.rotation.set(0,0,0);
    object.position.set(0,frame?0:-.051,0);
    pivot.rotation.x=frame?0:.10;
    angle=0;
    form.hidden=frame;
    modal.classList.toggle('photo-view',frame);
    modal.setAttribute('aria-label',frame?'My Why':'Alarm clock');
    canvas.setAttribute('aria-label',frame?'Framed photograph':'Philippine clock');
    canvas.tabIndex=frame?0:-1;
    modal.showModal();
    fit();schedule();travel(false);
    if(frame)canvas.focus({preventScroll:true});
  }

  function turn(target){
    cancelAnimationFrame(settle);
    const start=performance.now(),from=angle;
    function step(now){
      const t=reduced.matches?1:Math.min(1,Math.max(0,now-start)/300);
      angle=from+(target-from)*(1-(1-t)**3);
      draw();
      if(t<1)settle=requestAnimationFrame(step);
    }
    step(start);
  }
  canvas.onpointerdown=e=>{
    if(!form.hidden||closing||drag||e.button!==0)return;
    cancelAnimationFrame(settle);
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,angle};
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    angle=drag.angle+(e.clientX-drag.x)*Math.PI/(canvas.clientWidth*.55);
    draw();
  };
  canvas.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    drag=null;
    turn(Math.round(angle/Math.PI)*Math.PI);
  };
  modal.onkeydown=e=>{
    if(e.key==='Escape')e.stopPropagation();
    if(form.hidden&&!drag&&!closing&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      turn((Math.round(angle/Math.PI)+(e.key==='ArrowLeft'?-1:1))*Math.PI);
    }
  };
  modal.oncancel=e=>{e.preventDefault();dismiss()};
  closeButton.onclick=dismiss;
  modal.onclick=e=>{if(e.target===modal)dismiss()};
  return {form,open,dismiss,draw};
}
