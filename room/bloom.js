import {
  Mesh, NoBlending, OrthographicCamera, PlaneGeometry, ShaderMaterial,
  SRGBColorSpace, Vector2, WebGLRenderTarget
} from './vendor/three.module.min.js';

const vertexShader = `
  varying vec2 coord;
  void main(){
    coord = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

// Threshold each tap before averaging: subpixel clock segments should still
// scatter light when the surrounding face is dark. Peak helps colored LEDs.
const extract = `
  varying vec2 coord;
  uniform sampler2D source;
  uniform vec2 stepUV;
  vec3 bright(vec2 offset){
    vec3 c = texture2D(source, coord + stepUV * offset).rgb;
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float peak = max(c.r, max(c.g,c.b));
    return c * smoothstep(0.63, 0.95, mix(luma, peak, 0.57));
  }
  void main(){
    vec3 sum = bright(vec2(-1.,-1.)) + bright(vec2(1.,-1.))
             + bright(vec2(-1., 1.)) + bright(vec2(1., 1.));
    gl_FragColor = vec4(sum * 0.25, 1.);
  }`;

// A separable tent evaluated in a single pass per octave. Each sample is
// bilinear, so the wider levels remain smooth when magnified.
const spread = `
  varying vec2 coord;
  uniform sampler2D source;
  uniform vec2 stepUV;
  void main(){
    vec3 sum = vec3(0.);
    for(int y=-1; y<=1; y++){
      for(int x=-1; x<=1; x++){
        float weight = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.);
        sum += texture2D(source, coord + vec2(float(x),float(y)) * stepUV).rgb * weight;
      }
    }
    gl_FragColor = vec4(sum / 16., 1.);
  }`;

const composite = `
  varying vec2 coord;
  uniform sampler2D baseImage, tight, nearGlow, mediumGlow, wide, veil;
  void main(){
    vec3 original = texture2D(baseImage, coord).rgb;
    vec3 light = texture2D(tight, coord).rgb * 0.20
               + texture2D(nearGlow, coord).rgb * 0.24
               + texture2D(mediumGlow, coord).rgb * 0.25
               + texture2D(wide, coord).rgb * 0.23
               + texture2D(veil, coord).rgb * 0.18;
    gl_FragColor = vec4(original + light * (1.0 - original), 1.0);
    #include <colorspace_fragment>
  }`;

function pass(fragmentShader, textures){
  const uniforms={};
  for(const [name,value] of Object.entries(textures))uniforms[name]={value};
  return new ShaderMaterial({
    vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false,
    blending:NoBlending,toneMapped:false
  });
}

export function createBloom(renderer){
  const gl=renderer.getContext();
  const direct=(room,camera)=>renderer.render(room,camera);
  // Allow a single-sample scene buffer on GPUs with no shared MSAA counts.
  const samplesFor=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
  const depthSamples=samplesFor(gl.DEPTH_COMPONENT24);
  const samples=samplesFor(gl.SRGB8_ALPHA8)?.find(n=>n>=2&&n<=4&&depthSamples?.includes(n));


  // sRGB storage keeps precision in the shadows on 8-bit devices. The GPU
  // decodes samples to linear light, which is where all filtering happens.
  const base=new WebGLRenderTarget(1,1,{samples:samples||0,colorSpace:SRGBColorSpace});
  const levels=Array.from({length:6},()=>new WebGLRenderTarget(1,1,{
    colorSpace:SRGBColorSpace,depthBuffer:false
  }));
  const bright=pass(extract,{source:base.texture,stepUV:new Vector2()});
  const blur=pass(spread,{source:null,stepUV:new Vector2()});
  const combine=pass(composite,{
    baseImage:base.texture,tight:levels[1].texture,nearGlow:levels[2].texture,
    mediumGlow:levels[3].texture,wide:levels[4].texture,veil:levels[5].texture
  });
  const camera2D=new OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new Mesh(new PlaneGeometry(2,2),bright);
  quad.frustumCulled=false;
  let failed=false;

  function dispose(){
    for(const resource of [base,...levels,bright,blur,combine,quad.geometry])resource.dispose();
  }
  function blit(material,target){
    quad.material=material;
    renderer.setRenderTarget(target);
    renderer.render(quad,camera2D);
  }
  function render(room,camera){
    if(failed)return direct(room,camera);
    const {width,height}=renderer.domElement;
    if(base.width!==width||base.height!==height){
      base.setSize(width,height);
      levels.forEach((target,i)=>{
        const scale=Math.min(.5,540/height)/2**i;
        target.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)));
      });
      bright.uniforms.stepUV.value.set(.25/levels[0].width,.25/levels[0].height);
      renderer.setRenderTarget(base);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        renderer.setRenderTarget(null);
        failed=true;
        dispose();
        return direct(room,camera);
      }
    }
    renderer.setRenderTarget(base);
    renderer.render(room,camera);
    blit(bright,levels[0]);
    for(let i=1;i<levels.length;i++){
      const source=levels[i-1];
      blur.uniforms.source.value=source.texture;
      blur.uniforms.stepUV.value.set(1.45/source.width,1.45/source.height);
      blit(blur,levels[i]);
    }
    blit(combine,null);
  }
  return {render,dispose};
}
