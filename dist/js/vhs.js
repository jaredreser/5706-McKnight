export const tapeFragment=`
uniform sampler2D picture;
uniform vec2 pixel;
uniform float field;
uniform float lineScale;

float noise(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

// Compress scene-linear highlights before filtering, to keep bright lamps
// from overpowering the darker pixels next to them.
vec3 signalAt(vec2 p){
  return sqrt(clamp(texture2D(picture,p).rgb,0.,4.));
}

void main(){
  vec2 uv=gl_FragCoord.xy*pixel;
  vec2 raster=gl_FragCoord.xy/lineScale;
  float line=floor(raster.y);
  float grain=noise(floor(raster*1.3)+vec2(field,field*.37))-.5;
  float drift=noise(vec2(line,field))-.5;
  // Slight time-base error and the narrow head-switching strip at the foot.
  // Keep the centre steady enough to read labels and pick up objects.
  float edge=1.-smoothstep(1.,5.,raster.y);
  float slip=.28*drift+.19*sin(line*.032+field*.13)+edge*(drift*7.-2.);
  vec2 dx=vec2(pixel.x*lineScale,0.);
  vec2 p=uv+dx*slip;
  vec3 mid=signalAt(p);
  vec3 left=signalAt(p-dx*.96);
  vec3 right=signalAt(p+dx*.96);
  vec3 trail=signalAt(p-dx*3.1);
  vec3 lead=signalAt(p+dx*2.5);
  // On tape the colour signal is much softer and slightly delayed relative
  // to luminance. Keep a little of the original edge so small details survive.
  const vec3 weights=vec3(.299,.587,.114);
  float y=dot(.51*mid+.245*(left+right),weights);
  vec3 colour=.22*mid+.30*left+.14*right+.22*trail+.12*lead;
  vec3 c=vec3(y)+.92*(colour-vec3(dot(colour,weights)));
  c.r+=.075*(left.r-right.r);
  c.b+=.065*(right.b-left.b);
  c=max(c,vec3(0.));
  gl_FragColor=vec4(c*c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  c=gl_FragColor.rgb;
  // A warm white point, gentle black lift, and restrained alternating lines.
  c=c*vec3(.998,.963,.925)+vec3(.029,.023,.029);
  c+=.024*smoothstep(.62,1.,dot(trail,weights));
  c*=1.-.032*mod(line,2.);
  vec2 corner=uv*(1.-uv);
  c*=.88+.12*smoothstep(0.,.046,corner.x*corner.y);
  c+=grain*(.059+edge*.19)+drift*.013;
  gl_FragColor=vec4(c,1.);
}`;

export function tapeRatio(normal,w,h,mode,desktop,step=0){
  // Never increase the pixel count chosen by adaptive detail.
  const limit=mode==='light'?420000:mode==='high'?1250000:desktop?880000:510000;
  // A large monitor may still be above the tape budget after Auto steps
  // down. Let that feedback reduce the tape target as well.
  const adaptive=mode==='auto'?Math.pow(.87,step):1;
  return Math.min(normal,adaptive*Math.sqrt(limit/Math.max(1,w*h)),1600/Math.max(1,w,h));
}

function createPlayback(T,renderer){
  const uniforms={picture:{value:null},pixel:{value:new T.Vector2()},field:{value:0},lineScale:{value:1}};
  const material=new T.ShaderMaterial({
    name:'VHS playback',uniforms,depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped:true,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:tapeFragment
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const triangle=new T.Mesh(geometry,material),screen=new T.Scene(),camera=new T.Camera();
  triangle.frustumCulled=false;screen.add(triangle);
  // One non-multisampled, mip-free target. Standard mode never allocates it.
  // Use ordinary bytes on hardware without a colour-renderable float format.
  const hdr=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
  const source=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false
  });
  source.texture.name='VHS frame';
  uniforms.picture.value=source.texture;
  const size=new T.Vector2();
  function draw(now,still,drawWorld){
    renderer.getDrawingBufferSize(size);
    const w=size.x,h=size.y;
    if(!w||!h)return;
    if(source.width!==w||source.height!==h){
      source.setSize(w,h);
      uniforms.pixel.value.set(1/w,1/h);
      uniforms.lineScale.value=Math.max(.8,Math.min(w,h)/480);
    }
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(source);
      drawWorld();
    }finally{
      renderer.setRenderTarget(previous);
    }
    // No separate animation loop. Draw just one triangle on changed frames.
    uniforms.field.value=still?0:Math.floor(now*.03)%1024;
    const clear=renderer.autoClear,reset=renderer.info.autoReset;
    try{
      renderer.autoClear=false;renderer.info.autoReset=false;
      renderer.render(screen,camera);
    }finally{
      renderer.autoClear=clear;renderer.info.autoReset=reset;
    }
  }
  return {draw,dispose(){source.dispose();geometry.dispose();material.dispose();}};
}

export function tapeDate(year,occasion){
  if(year===1981||year===1987){
    if(occasion==='christmas')return 'DEC 25 '+year;
    if(occasion==='birthday')return 'OCT '+year;
  }
  return String(year);
}

// Small 5-by-7 character generator. The date changes with the memory instead
// of borrowing a clock from the visitor's device.
const glyphs={
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
  5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],
  8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],
  C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],
  O:[14,17,17,17,17,17,14],T:[31,4,4,4,4,4,4],
  P:[30,17,17,30,16,16,16],L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],
  Y:[17,17,10,4,4,4,4],'>':[16,24,28,30,28,24,16]
};
function writeDisplay(document,host,text){
  const canvas=host.firstElementChild||document.createElement('canvas');
  canvas.width=6*text.length;canvas.height=7;
  const c=canvas.getContext('2d');
  if(!c)return;
  c.fillStyle='#fffdeb';
  for(let i=0;i<text.length;i++){
    const glyph=glyphs[text[i]];if(!glyph)continue;
    for(let y=0;y<7;y++)for(let x=0;x<5;x++){
      if(glyph[y]&(16>>x))c.fillRect(6*i+x,y,1,1);
    }
  }
  if(!canvas.parentNode)host.append(canvas);
}

export function createVHS({T,renderer,document,params,onChange}){
  const $=id=>document.querySelector('#'+id);
  const normal=$('camera-standard'),tape=$('camera-vhs'),date=$('vhs-date');
  const overlay=$('vhs-display'),play=$('vhs-play'),stamp=$('vhs-stamp');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=params.get('vhs')==='1',playback,lastDate='',shown=false;
  date.checked=true;
  function controls(){
    normal.setAttribute('aria-pressed',String(!enabled));
    tape.setAttribute('aria-pressed',String(enabled));
    $('vhs-options').hidden=!enabled;
  }
  function release(){
    playback?.dispose();playback=undefined;
    overlay.hidden=true;shown=false;
  }
  function select(value){
    if(enabled!==value){
      enabled=value;
      if(!enabled)release();
      controls();onChange();
    }
    renderer.domElement.focus({preventScroll:true});
  }
  normal.onclick=()=>select(false);tape.onclick=()=>select(true);
  date.onchange=()=>{stamp.hidden=!date.checked;renderer.domElement.focus({preventScroll:true});};
  controls();
  function draw(now,year,occasion,drawWorld){
    if(!enabled)return drawWorld();
    if(!playback)playback=createPlayback(T,renderer);
    playback.draw(now,reduced.matches,drawWorld);
    const label=tapeDate(year,occasion);
    if(lastDate!==label){
      lastDate=label;writeDisplay(document,stamp,label);
    }
    if(!shown){
      writeDisplay(document,play,'PLAY >');
      stamp.hidden=!date.checked;overlay.hidden=false;shown=true;
    }
  }
  return {get enabled(){return enabled;},toggle:()=>select(!enabled),draw,release};
}
