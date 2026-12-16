import {WebGLRenderer} from './vendor/three.module.min.js';
import {createBloom} from './bloom.js';
import {softwareRenderer} from './software.js';

// A failed GPU initialization or lost context must not remove the controls.
// Both renderers consume the same live scene, including the held frame.
export function createSurface(overlay,refresh){
  const gpu=document.createElement('canvas');
  gpu.className=overlay?'held-frame':'room-canvas';
  gpu.setAttribute('aria-hidden','true');
  let canvas=gpu,renderer,bloom,software,w=0,h=0;
  function swap(next){
    next.hidden=canvas.hidden;
    if(canvas.parentNode)canvas.replaceWith(next);
    canvas=next;w=h=0;
  }
  function fallback(error){
    if(software)return;
    console.warn('Using interactive Canvas rendering.',error);
    const backup=document.createElement('canvas');
    backup.className=gpu.className;backup.setAttribute('aria-hidden','true');
    software=softwareRenderer(backup);
    swap(backup);
  }
  try{
    const context=gpu.getContext('webgl2',{antialias:overlay,alpha:overlay});
    if(!context)throw new Error('WebGL 2 unavailable');
    renderer=new WebGLRenderer({canvas:gpu,context,antialias:overlay,alpha:overlay});
    if(!overlay)bloom=createBloom(renderer);
    gpu.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      bloom?.dispose();bloom=null;
      fallback('WebGL context lost');refresh();
    });
    gpu.addEventListener('webglcontextrestored',()=>{
      try{
        if(!overlay)bloom=createBloom(renderer);
        swap(gpu);software=null;refresh();
      }catch(error){fallback(error)}
    });
  }catch(error){fallback(error)}
  return {
    get domElement(){return canvas},
    get isSoftware(){return Boolean(software)},
    get anisotropy(){return software?1:Math.min(4,renderer.capabilities.getMaxAnisotropy())},
    render(scene,camera,width,height,moving){
      if(!software){
        try{
          if(width!==w||height!==h){
            const ratio=Math.min(devicePixelRatio||1,overlay?2:1.6,Math.sqrt(3500000/(width*height)));
            renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
            w=width;h=height;
          }
          (bloom||renderer).render(scene,camera);
          return;
        }catch(error){fallback(error)}
      }
      software(scene,camera,width,height,moving);
    }
  };
}
