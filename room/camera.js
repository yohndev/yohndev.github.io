import {Vector3,MathUtils} from './vendor/three.core.min.js';
import {clock as alarm,plant as pot} from './layout.js';
import {panel,frontZ} from './model.js';

const mix=MathUtils.lerp;
// Keep the keyboard and foreground controls in shot as the lens tightens.
export const restingSpan=aspect=>Math.max(1.077,2.44/aspect);
// Balance the taller plant against the radio and mouse at the right edge.
const deskCenter=.045;
const baseFocal=1/(2*Math.tan(34*Math.PI/360));
const restingFocal=span=>Math.max(baseFocal,2.62/span);

// Stop in front of the clock and desk lip, even after a lateral drag.
export function closestDistance(aspect){
  const span=restingSpan(aspect);
  return (frontZ+.355-panel.z)/(span*restingFocal(span));
}

// Fit once on resize. Keep the pot fixed in the world during drags and zooms.
export function fitPlant(plant,camera,width,height){
  const aspect=width/height;
  const heightAtLid=restingSpan(aspect);
  const span=heightAtLid-(pot.z-panel.z)/restingFocal(heightAtLid);
  // The foliage reaches farther left than right of the pot center.
  plant.position.x=-span*aspect/2+.024+deskCenter*(span/heightAtLid);
}

// Keep the screen parallel to the image plane. Off-axis projection lets the
// camera travel around the desk without skewing the interactive HTML.
export function positionCamera(camera,width,height,t,dx=0,dy=0,clock=0,crop={x:0,y:0,size:1}){
  const aspect=width/height;
  const deskSpan=restingSpan(aspect);
  const deskFocal=restingFocal(deskSpan);
  const focal=mix(baseFocal,deskFocal,(1-t)*(1-clock));
  camera.fov=360/Math.PI*Math.atan(.5/focal);
  const focusSpan=Math.max(panel.height/.894,panel.width/(aspect*.88));
  const span=mix(deskSpan,focusSpan,t);
  const distance=span*focal;
  const depth=frontZ-panel.z;
  // Project the front edge at 94% of the resting view.
  const eye=(.44*deskSpan-.295)*(deskSpan*deskFocal-depth)/depth;
  const x=dx*(1-t),y=mix(eye+dy,.356,t);
  const aimX=(deskCenter+dx*.38)*(1-t),aimY=mix(.295-dy*.48,.352,t);
  const zoom=alarm.scale/.88;
  const nearSpan=Math.max(.30,.43/aspect)*zoom;
  const z=mix(distance+panel.z,alarm.z+nearSpan*focal,clock);
  const cx=mix(x,alarm.x-.114*zoom,clock),cy=mix(y,.161*zoom,clock);
  const targetZ=mix(panel.z,alarm.z,clock);
  const plane=(z-targetZ)/focal;

  camera.aspect=aspect;
  const weight=(1-clock)*(1-t);

  const left=(mix(aimX,alarm.x,clock)-cx)*height/plane;
  const top=(cy-mix(aimY,.051*zoom,clock))*height/plane+clock*.145*height;
  // Advance along the pointer ray. A fixed projection lets foreground
  // objects move faster than the wall and keeps the HTML panel aligned.
  const travel=1-crop.size;
  const shiftX=(aimX-x)*travel+(crop.x-travel/2)*aspect*deskSpan;
  const shiftY=(aimY-y)*travel-(crop.y-travel/2)*deskSpan;
  camera.position.set(
    cx+weight*shiftX,
    mix(cy,Math.max(.115,cy+shiftY),weight),
    z-weight*travel*distance
  );
  camera.setViewOffset(width,height,left,top,width,height);
  camera.updateMatrixWorld();
  const a=new Vector3(-panel.width/2,panel.y+panel.height/2,panel.z).project(camera);
  const b=new Vector3(panel.width/2,panel.y-panel.height/2,panel.z).project(camera);
  return {x:(a.x+1)*width/2,y:(1-a.y)*height/2,w:(b.x-a.x)*width/2,h:(a.y-b.y)*height/2};
}
