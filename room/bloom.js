import {
  Mesh, NoBlending, OrthographicCamera, PlaneGeometry, ShaderMaterial,
  HalfFloatType, SRGBColorSpace, Vector2, WebGLRenderTarget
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
    // Catch the softer pool of reflected lamp light without lifting blacks.
    float highlight = smoothstep(0.63, 0.95, mix(luma, peak, 0.57));
    float spill = smoothstep(0.26, 0.72, luma);
    return c * (0.88 * highlight + 0.12 * spill) * (2.5 / max(2.5, peak));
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
  uniform sampler2D baseImage, tight, nearGlow, mediumGlow, wide, veil, halo;
  uniform vec2 pixel;
  vec3 lens(){
    // Subpixel dispersion grows towards the corners and vanishes at center.
    vec2 radial = coord * 2.0 - 1.0;
    float falloff = min(dot(radial, radial), 1.0);
    vec2 fringe = pixel * radial * (0.18 * falloff);
    vec3 sharp = vec3(texture2D(baseImage, coord + fringe).r,
                      texture2D(baseImage, coord).g,
                      texture2D(baseImage, coord - fringe).b);
    vec2 d = pixel * 0.85;
    vec3 soft = texture2D(baseImage, coord + d).rgb
              + texture2D(baseImage, coord - d).rgb
              + texture2D(baseImage, coord + vec2(d.x,-d.y)).rgb
              + texture2D(baseImage, coord + vec2(-d.x,d.y)).rgb;
    return mix(sharp, soft * 0.25, 0.19 + 0.25 * falloff);
  }
  void main(){
    vec3 original = lens();
    // Concentrate diffusion near the emitter so the shadows keep their depth.
    vec3 light = texture2D(tight, coord).rgb * 0.13
               + texture2D(nearGlow, coord).rgb * 0.19
               + texture2D(mediumGlow, coord).rgb * 0.25
               + texture2D(wide, coord).rgb * 0.26
               + texture2D(veil, coord).rgb * 0.19
               + texture2D(halo, coord).rgb * 0.11;
    vec3 film = original + light * (1.0 - 0.88 * min(original, 1.0));
    // Unit slope at the shoulder; preserve the scene's midtones.
    vec3 excess = max(film - 0.78, 0.0);
    film = min(film, 0.78) + 0.22 * (1.0 - exp(-excess / 0.22));
    gl_FragColor = vec4(film, 1.0);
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
  const samplesFor=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
  const depthSamples=samplesFor(gl.DEPTH_COMPONENT24);
  const shared=format=>{
    const counts=samplesFor(format);
    return [2,4].find(n=>counts?.includes(n)&&depthSamples?.includes(n))||0;
  };
  const sdrSamples=shared(gl.SRGB8_ALPHA8);
  const halfFloat=gl.getExtension?.('EXT_color_buffer_float')||gl.getExtension?.('EXT_color_buffer_half_float');
  const hdrSamples=halfFloat?shared(gl.RGBA16F):0;
  // Favor antialiasing on hardware that only supports MSAA for 8-bit buffers.
  const formats=[];
  if(halfFloat&&(hdrSamples||!sdrSamples))formats.push({type:HalfFloatType,samples:hdrSamples});
  if(sdrSamples)formats.push({colorSpace:SRGBColorSpace,samples:sdrSamples});
  formats.push({colorSpace:SRGBColorSpace,samples:0});
  let pipeline;
  function render(room,camera){
    while(formats.length){
      pipeline??=makePipeline(renderer,formats[0]);
      if(pipeline.render(room,camera))return;
      pipeline.dispose();
      pipeline=null;
      formats.shift();
    }
    renderer.render(room,camera);
  }
  return {render,dispose:()=>pipeline?.dispose()};
}

function makePipeline(renderer,{samples,...format}){
  const gl=renderer.getContext();
  // sRGB storage keeps precision in the shadows on 8-bit devices. The GPU
  // decodes samples to linear light, which is where all filtering happens.
  const base=new WebGLRenderTarget(1,1,{samples,...format});
  const levels=Array.from({length:7},()=>new WebGLRenderTarget(1,1,{
    ...format,depthBuffer:false
  }));
  const bright=pass(extract,{source:base.texture,stepUV:new Vector2()});
  const blur=pass(spread,{source:null,stepUV:new Vector2()});
  const combine=pass(composite,{
    baseImage:base.texture,tight:levels[1].texture,nearGlow:levels[2].texture,
    mediumGlow:levels[3].texture,wide:levels[4].texture,veil:levels[5].texture,
    halo:levels[6].texture,pixel:new Vector2()
  });
  const camera2D=new OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new Mesh(new PlaneGeometry(2,2),bright);
  quad.frustumCulled=false;

  function dispose(){
    for(const resource of [base,...levels,bright,blur,combine,quad.geometry])resource.dispose();
  }
  function blit(material,target){
    quad.material=material;
    renderer.setRenderTarget(target);
    renderer.render(quad,camera2D);
  }
  function render(room,camera){
    const {width,height}=renderer.domElement;
    if(base.width!==width||base.height!==height){
      base.setSize(width,height);
      levels.forEach((target,i)=>{
        const scale=Math.min(.5,540/height)/2**i;
        target.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)));
      });
      bright.uniforms.stepUV.value.set(.25/levels[0].width,.25/levels[0].height);
      combine.uniforms.pixel.value.set(1/width,1/height);
      for(const target of [base,...levels]){
        renderer.setRenderTarget(target);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          renderer.setRenderTarget(null);
          return false;
        }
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
    return true;
  }
  return {render,dispose};
}
