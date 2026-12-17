import {bulbPosition} from './layout.js';
import {Vector3,Vector4} from './vendor/three.core.min.js';

// Exponent, key strength, broad reflection, and glass sheen. These are in
// linear light and intentionally small, except on polished highlights.
const finishes={
  ceramic:[112,.57,.26,0],
  clay:[20,.07,.038,0],
  metal:[88,.49,.23,0],
  copper:[60,.34,.30,0],
  phosphor:[23,.08,.06,0],
  vinyl:[46,.27,.13,0],
  paper:[16,.024,.016,0],
  plastic:[48,.17,.085,0],
  leaf:[42,.25,.15,0],
  wood:[22,.10,.055,0],
  glass:[144,.23,.09,.21],
  display:[120,.07,.033,.035]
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
  float localLamp = deskLamp*(1.0-smoothstep(.45,1.15,length(lampDelta)));
  float attenuation = localLamp/(.68 + .86*dot(lampDelta,lampDelta));
  float shine = pow(max(0.0,dot(nDesk,normalize(eyeDesk+lampDir))),deskFinish.x);
  float beam = attenuation*deskFinish.y*shine*max(0.0,dot(nDesk,lampDir));
  // The broad window reflection remains when the task light goes out.
  float soft = max(0.0,dot(mirrorDir,normalize(vec3(-.62,.41,-.72))));
  float band = smoothstep(.67,1.0,soft)*(.35+.65*smoothstep(.42,.64,-mirrorDir.x));
  float grazing = 1.0-clamp(dot(nDesk,eyeDesk),0.0,1.0);
  grazing *= grazing;
  grazing *= grazing;
  vec3 rim = vec3(.36,.52,.74) + vec3(.35,.17,.04)*localLamp;
  outgoingLight += beam*vec3(1.0,.77,.53) + rim*deskFinish.z*(band+.32*grazing);
  if(deskFinish.w>0.0){
    // A narrow reflection moves across the glass as the user turns it.
    float stripe = 1.0-smoothstep(.02,.13,abs(mirrorDir.x+.45*mirrorDir.y+.34));
    float glare = deskFinish.w*(.32*stripe+.24*grazing)*(.57+.43*localLamp);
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
