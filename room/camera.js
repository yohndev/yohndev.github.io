import {Vector3,MathUtils} from './vendor/three.core.min.js';
import {clock as alarm,plant as pot} from './layout.js';
import {panel,frontZ} from './model.js';

const mix=MathUtils.lerp;
const restingSpan=aspect=>Math.max(1.265,2.22/aspect);

// Fit once on resize. Keep the pot fixed in the world during drags and zooms.
export function fitPlant(plant,camera,width,height){
  const aspect=width/height;
  const span=restingSpan(aspect)-2*(pot.z-panel.z)*Math.tan(camera.fov*Math.PI/360);
  // The foliage reaches farther left than right of the pot center.
  plant.position.x=-span*aspect/2+.024;
}

// Keep the screen parallel to the image plane. Off-axis projection lets the
// camera travel around the desk without skewing the interactive HTML.
export function positionCamera(camera,width,height,t,dx=0,dy=0,clock=0){
  const aspect=width/height;
  const focal=1/(2*Math.tan(camera.fov*Math.PI/360));
  const deskSpan=restingSpan(aspect);
  const focusSpan=Math.max(panel.height/.894,panel.width/(aspect*.88));
  const span=mix(deskSpan,focusSpan,t);
  const distance=span*focal;
  const depth=frontZ-panel.z;
  // Project the front edge at 94% of the resting view.
  const eye=(.44*deskSpan-.295)*(deskSpan*focal-depth)/depth;
  const x=dx*(1-t),y=mix(eye+dy,.356,t);
  const aimX=dx*.17*(1-t),aimY=mix(.295-dy*.18,.352,t);
  const zoom=alarm.scale/.88;
  const nearSpan=Math.max(.30,.43/aspect)*zoom;
  const z=mix(distance+panel.z,alarm.z+nearSpan*focal,clock);
  const cx=mix(x,alarm.x-.114*zoom,clock),cy=mix(y,.161*zoom,clock);
  const targetZ=mix(panel.z,alarm.z,clock);
  const plane=(z-targetZ)/focal;
  camera.position.set(cx,cy,z);
  camera.aspect=aspect;
  camera.setViewOffset(width,height,(mix(aimX,alarm.x,clock)-cx)*height/plane,
    (cy-mix(aimY,.051*zoom,clock))*height/plane+clock*.145*height,width,height);
  camera.updateMatrixWorld();
  const a=new Vector3(-panel.width/2,panel.y+panel.height/2,panel.z).project(camera);
  const b=new Vector3(panel.width/2,panel.y-panel.height/2,panel.z).project(camera);
  return {x:(a.x+1)*width/2,y:(1-a.y)*height/2,w:(b.x-a.x)*width/2,h:(a.y-b.y)*height/2};
}
