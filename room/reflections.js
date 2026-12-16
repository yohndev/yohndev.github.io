import {bulbPosition} from './layout.js';
import {Vector3,Vector4} from './vendor/three.core.min.js';

// Exponent, key strength, broad reflection, and glass sheen. These are in
// linear light and intentionally small, except on polished highlights.
const finishes={
  ceramic:[132,.62,.23,0],
  clay:[20,.09,.042,0],
  metal:[90,.53,.22,0],
  copper:[64,.36,.37,0],
  phosphor:[23,.10,.10,0],
  vinyl:[48,.35,.19,0],
  paper:[16,.035,.028,0],
  plastic:[52,.22,.10,0],
  leaf:[68,.36,.13,0],
  wood:[30,.075,.042,0],
  glass:[160,.34,.16,.45],
  display:[132,.105,.06,.065]
};

const varyings=`
  varying vec3 deskPoint;
  varying vec3 deskNormal;
`;
const gloss=`
  vec3 nDesk = normalize(deskNormal);
  vec3 eyeDesk = normalize(cameraPosition - deskPoint);
  if (dot(nDesk,eyeDesk)<0.0) nDesk=-nDesk;
  vec3 lampDelta = deskBulb - deskPoint;
  vec3 lampDir = normalize(lampDelta);
  vec3 mirrorDir = reflect(-eyeDesk,nDesk);
  float attenuation = deskLamp/(.68 + .86*dot(lampDelta,lampDelta));
  float shine = pow(max(0.0,dot(nDesk,normalize(eyeDesk+lampDir))),deskFinish.x);
  float beam = attenuation*deskFinish.y*shine*max(0.0,dot(nDesk,lampDir));
  // A large source beyond the desk gives vertical glints on glazed curves.
  float soft = max(0.0,dot(mirrorDir,normalize(vec3(-.78,.38,.65))));
  float band = pow(soft,9.0)*(.38+.62*exp(-70.0*pow(abs(mirrorDir.x+.66),2.0)));
  float grazing = pow(1.0-clamp(dot(nDesk,eyeDesk),0.0,1.0),4.0);
  vec3 rim = mix(vec3(.37,.57,.7),vec3(1.0,.86,.63),deskLamp);
  outgoingLight += beam*vec3(1.0,.73,.44) + rim*deskFinish.z*(band+.4*grazing);
  if(deskFinish.w>0.0){
    // A narrow reflection moves across the glass as the user turns it.
    float stripe = 1.0-smoothstep(.02,.13,abs(mirrorDir.x+.45*mirrorDir.y+.34));
    float glare = deskFinish.w*(.42*stripe+.34*grazing)*(.44+.56*deskLamp);
    outgoingLight += glare*rim;
    diffuseColor.a += (1.0-diffuseColor.a)*glare;
  }
`;

// Augment the diffuse bake without introducing per-frame material updates.
// The shader runs with the current camera in both scene and inspection views.
export function applyReflections(scene){
  const lamp={value:1},bulb={value:new Vector3(...bulbPosition)};
  const variants=new Map();
  scene.traverse(object=>{
    const finish=object.userData.finish;
    if(!object.isMesh||!finishes[finish]||!object.geometry.attributes.normal)return;
    const original=object.material;
    if(!variants.has(original))variants.set(original,new Map());
    const group=variants.get(original);
    if(!group.has(finish)){
      // Solids can share the same base tint but have different finishes.
      const material=original.clone();
      const profile=new Vector4(...finishes[finish]);
      material.customProgramCacheKey=()=>'desk-reflections-v1';
      material.onBeforeCompile=shader=>{
        shader.uniforms.deskLamp=lamp;
        shader.uniforms.deskBulb=bulb;
        shader.uniforms.deskFinish={value:profile};
        shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          deskPoint=(modelMatrix*vec4(transformed,1.0)).xyz;
          deskNormal=inverseTransformDirection(normalMatrix*normal,viewMatrix);
        `);
        shader.fragmentShader=varyings+'uniform vec3 deskBulb; uniform float deskLamp; uniform vec4 deskFinish;\n'+
          shader.fragmentShader.replace('#include <opaque_fragment>',gloss+'\n#include <opaque_fragment>');
      };
      group.set(finish,material);
    }
    object.material=group.get(finish);
  });
  return on=>{lamp.value=on?1:0};
}
