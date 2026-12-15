import {Vector3,MathUtils} from './vendor/three.core.min.js';
import {panel,frontZ} from './model.js';

const mix=MathUtils.lerp;


// Keep the screen parallel to the image plane. Off-axis projection lets the
// camera travel around the desk without skewing the interactive HTML.
export function positionCamera(camera,width,height,t,dx=0,dy=0,clock=0){
  const aspect=width/height;
  const focal=1/(2*Math.tan(camera.fov*Math.PI/360));
  const deskSpan=Math.max(1.36,2.14/aspect);
  const focusSpan=Math.max(panel.height/.894,panel.width/(aspect*.88));
  const span=mix(deskSpan,focusSpan,t);
  const distance=span*focal;
  const depth=frontZ-panel.z;
  // Project the front edge at 94% of the resting view.
  const eye=(.44*deskSpan-.295)*(deskSpan*focal-depth)/depth;
  const x=dx*(1-t),y=mix(eye+dy,.356,t);
  const aimX=dx*.17*(1-t),aimY=mix(.295-dy*.18,.352,t);
  const nearSpan=Math.max(.30,.43/aspect);
  const z=mix(distance+panel.z,.558+nearSpan*focal,clock);
  const cx=mix(x,.525,clock),cy=mix(y,.161,clock);
  const targetZ=mix(panel.z,.558,clock);
  const plane=(z-targetZ)/focal;
  camera.position.set(cx,cy,z);
  camera.aspect=aspect;
  camera.setViewOffset(width,height,(mix(aimX,.639,clock)-cx)*height/plane,
    (cy-mix(aimY,.051,clock))*height/plane+clock*.145*height,width,height);
  camera.updateMatrixWorld();
  const a=new Vector3(-panel.width/2,panel.y+panel.height/2,panel.z).project(camera);
  const b=new Vector3(panel.width/2,panel.y-panel.height/2,panel.z).project(camera);
  return {x:(a.x+1)*width/2,y:(1-a.y)*height/2,w:(b.x-a.x)*width/2,h:(a.y-b.y)*height/2};
}
