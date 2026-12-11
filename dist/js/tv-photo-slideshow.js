/* One reusable TV texture, with an ordered two-image cache and a RAF-driven
 * clock. Photo preparation and the catalog belong to separate modules.
 * No timers, overlays, color treatments or cropping are applied here.
 */
export function createTVPhotoSlideshow(THREE,options={}){
  const slides=Array.isArray(options.slides)?options.slides.slice():[];
  const width=768,height=490,safeMargin=.065;
  const intervalMs=Number.isFinite(options.intervalMs)&&options.intervalMs>0?options.intervalMs:5000;
  const count=slides.length;
  const requestedIndex=Number.isFinite(options.initialIndex)?Math.trunc(options.initialIndex):0;
  const initialIndex=count?((requestedIndex%count)+count)%count:0;
  const defaultNow=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
  const now=typeof options.now==='function'?options.now:defaultNow;
  const clock=()=>{const value=now();return Number.isFinite(value)?value:defaultNow();};
  const time=value=>Number.isFinite(value)?value:clock();
  const browserDOM=typeof document!=='undefined'&&typeof document.createElement==='function'&&typeof Image==='function';
  const createCanvas=typeof options.createCanvas==='function'?options.createCanvas:browserDOM?((w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;}):null;
  const loadImage=typeof options.loadImage==='function'?options.loadImage:browserDOM?((url)=>new Promise((resolve,reject)=>{
    const image=new Image();image.decoding='async';
    image.onload=()=>{image.onload=null;image.onerror=null;resolve(image);};
    image.onerror=()=>{image.onload=null;image.onerror=null;reject(new Error('Photo could not be loaded.'));};
    image.src=url;
  })):null;
  let canvas=null,context=null,staging=null,stagingContext=null,texture=null,supported=false;
  let playing=true,disposed=false,firstDisplayed=false,currentIndex=null,nextIndex=null;
  let elapsedMs=0,lastTick=null,displayedCount=0,frame=null,lastError=null;
  const cache=new Map(),failed=new Map();
  let settleReady,readySettled=false;
  const ready=new Promise(resolve=>{settleReady=resolve;});
  const finishReady=value=>{if(!readySettled){readySettled=true;settleReady(value);}};

  function imageSize(image){
    const w=Number(image?.naturalWidth||image?.videoWidth||image?.width);
    const h=Number(image?.naturalHeight||image?.videoHeight||image?.height);
    if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw new Error('Photo has no drawable dimensions.');
    return{width:w,height:h};
  }
  function release(image){
    if(!image||[...cache.values()].some(entry=>entry.image===image))return;
    if(typeof image.close==='function')try{image.close();}catch{}
  }
  function evict(index){
    const entry=cache.get(index);if(!entry)return;
    cache.delete(index);release(entry.image);
  }
  function resetContext(ctx){
    if(typeof ctx.setTransform==='function')ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  }
  function drawPhoto(image){
    const size=imageSize(image),innerWidth=width*(1-safeMargin*2),innerHeight=height*(1-safeMargin*2);
    const scale=Math.min(innerWidth/size.width,innerHeight/size.height);
    const drawWidth=size.width*scale,drawHeight=size.height*scale;
    const nextFrame={x:(width-drawWidth)/2,y:(height-drawHeight)/2,width:drawWidth,height:drawHeight,imageWidth:size.width,imageHeight:size.height};
    // Compose off-screen first. A bad drawable cannot erase the current photo.
    // The staging canvas is CPU-side only; the visible CanvasTexture is reused.
    resetContext(stagingContext);stagingContext.fillStyle='#000000';stagingContext.fillRect(0,0,width,height);
    stagingContext.drawImage(image,nextFrame.x,nextFrame.y,drawWidth,drawHeight);
    resetContext(context);context.drawImage(staging,0,0,width,height);
    texture.needsUpdate=true;frame=nextFrame;
  }
  function availableFrom(start){
    for(let n=0;n<count;n++){const index=(start+n)%count;if(!failed.has(index))return index;}
    return null;
  }
  function fail(index,error,entry){
    if(disposed||cache.get(index)!==entry)return;
    lastError=error instanceof Error?error.message:String(error);
    failed.set(index,lastError);evict(index);
    if(nextIndex===index)nextIndex=null;
    if(failed.size===count){playing=false;lastTick=null;finishReady(false);return;}
    prefetch();
  }
  function display(index,at){
    const entry=cache.get(index);if(disposed||entry?.status!=='loaded')return false;
    if(index!==currentIndex||!firstDisplayed){
      try{drawPhoto(entry.image);}catch(error){fail(index,error,entry);return false;}
    }
    const previous=currentIndex;currentIndex=index;nextIndex=null;
    elapsedMs=0;lastTick=playing?at:null;displayedCount++;firstDisplayed=true;
    if(previous!==null&&previous!==index)evict(previous);
    finishReady(true);prefetch();return true;
  }
  function startLoad(index){
    const entry={index,status:'loading',image:null};cache.set(index,entry);
    let pending;
    try{
      const url=slides[index]?.url??slides[index]?.href;
      if(typeof url!=='string'||!url)throw new Error('Photo has no URL.');
      pending=loadImage(url,slides[index]);
    }catch(error){pending=Promise.reject(error);}
    Promise.resolve(pending).then(image=>{
      if(disposed||cache.get(index)!==entry){release(image);return;}
      try{imageSize(image);}catch(error){release(image);fail(index,error,entry);return;}
      entry.image=image;entry.status='loaded';
      // The first successful photo establishes time zero, even if loading was
      // slow. Later loaded photos wait for update(), preserving RAF ownership.
      if(currentIndex===null)display(index,clock());
    },error=>fail(index,error,entry));
  }
  function prefetch(){
    if(disposed||!supported||!count)return;
    const start=currentIndex===null?initialIndex:(currentIndex+1)%count;
    const candidate=availableFrom(start);
    if(candidate===null){nextIndex=null;playing=false;lastTick=null;finishReady(false);return;}
    nextIndex=candidate;
    for(const index of [...cache.keys()])if(index!==currentIndex&&index!==candidate)evict(index);
    if(!cache.has(candidate))startLoad(candidate);
  }
  function advanceClock(at){
    if(!playing||currentIndex===null)return;
    if(lastTick===null){lastTick=at;return;}
    if(at>=lastTick){elapsedMs=Math.min(intervalMs,elapsedMs+at-lastTick);lastTick=at;}
  }
  function getState(){
    const loading=[...cache.values()].some(entry=>entry.status==='loading');
    let status;
    if(disposed)status='disposed';
    else if(!supported)status='unsupported';
    else if(!count)status='empty';
    else if(currentIndex===null)status=failed.size===count?'failed':'loading';
    else if(!playing)status='paused';
    else if(elapsedMs>=intervalMs&&cache.get(nextIndex)?.status!=='loaded')status='waiting';
    else status='playing';
    const slide=currentIndex===null?null:slides[currentIndex];
    return{supported,status,playing,disposed,ready:firstDisplayed,index:currentIndex,
      slideId:slide?.id??null,sourceFilename:slide?.sourceFilename??slide?.filename??null,
      total:count,intervalMs,elapsedMs,remainingMs:Math.max(0,intervalMs-elapsedMs),
      nextIndex,loading,cacheSize:cache.size,failedIndices:[...failed.keys()].sort((a,b)=>a-b),
      displayedCount,frame:frame?{...frame}:null,width,height,safeMargin,lastError};
  }
  function update(nowMs){
    if(disposed||!supported)return getState();
    const at=time(nowMs);advanceClock(at);
    // Never catch up by skipping photos. A long wait or large clock jump can
    // advance only once, and the newly displayed photo receives a full dwell.
    if(playing&&currentIndex!==null&&elapsedMs>=intervalMs&&cache.get(nextIndex)?.status==='loaded')display(nextIndex,at);
    return getState();
  }
  function setPlaying(on,nowMs){
    if(disposed)return getState();
    const at=time(nowMs);advanceClock(at);
    playing=Boolean(on);lastTick=playing&&currentIndex!==null?at:null;
    return getState();
  }
  function dispose(){
    if(disposed)return;
    disposed=true;playing=false;lastTick=null;nextIndex=null;
    for(const index of [...cache.keys()])evict(index);
    if(texture&&typeof texture.dispose==='function')texture.dispose();
    finishReady(false);
  }

  // Without usable canvas and image facilities, do not start any request.
  // Explicit injection supports deterministic tests and offline preview export.
  try{
    if(!createCanvas||!loadImage||typeof THREE?.CanvasTexture!=='function')throw new Error('Canvas/image facilities are unavailable.');
    canvas=createCanvas(width,height);staging=createCanvas(width,height);
    if(!canvas||!staging)throw new Error('A canvas could not be created.');
    canvas.width=staging.width=width;canvas.height=staging.height=height;
    context=canvas.getContext?.('2d');stagingContext=staging.getContext?.('2d');
    if(!context||!stagingContext||typeof context.drawImage!=='function'||typeof context.fillRect!=='function'||typeof stagingContext.drawImage!=='function'||typeof stagingContext.fillRect!=='function')throw new Error('A 2D canvas context is unavailable.');
    resetContext(context);context.fillStyle='#000000';context.fillRect(0,0,width,height);
    texture=new THREE.CanvasTexture(canvas);texture.name='TV family-photo slideshow';
    if(THREE.SRGBColorSpace!==undefined)texture.colorSpace=THREE.SRGBColorSpace;
    if(THREE.LinearFilter!==undefined)texture.minFilter=texture.magFilter=THREE.LinearFilter;
    texture.generateMipmaps=false;supported=true;
  }catch(error){
    lastError=error instanceof Error?error.message:String(error);texture=null;playing=false;finishReady(false);
  }
  if(supported){if(count)prefetch();else{playing=false;finishReady(false);}}
  return{texture,ready,update,setPlaying,getState,dispose};
}
