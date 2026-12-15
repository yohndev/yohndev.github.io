import {Vector3} from './vendor/three.core.min.js';
import {panel} from './model.js';

// A shifted frustum keeps the HTML and the screen plane parallel through the entire dolly.
export function positionCamera(camera,width,height,t,dx=0,dy=0) {
  const aspect=width/height;
  const focusSpan=Math.max(panel.height/.894,panel.width/(aspect*.88));
  const deskSpan=Math.max(1.24,2.14/aspect);
  const span=deskSpan+(focusSpan-deskSpan)*t;
  const distance=span/(2*Math.tan(camera.fov*Math.PI/360));
  const y=.499+(.356-.499)*t;
  camera.position.set(dx*(1-t),y+dy*(1-t),distance+panel.z);
  camera.aspect=aspect;
  camera.setViewOffset(width,height,-camera.position.x*height/span,(y-(.295+.057*t))*height/span,width,height);
  camera.updateMatrixWorld();
  const a=new Vector3(-panel.width/2,panel.y+panel.height/2,panel.z).project(camera);
  const b=new Vector3(panel.width/2,panel.y-panel.height/2,panel.z).project(camera);
  return {x:(a.x+1)*width/2,y:(1-a.y)*height/2,w:(b.x-a.x)*width/2,h:(a.y-b.y)*height/2};
}
