#!/usr/bin/env node
/**
 * Deterministic controller, canvas-pixel, and catalog checks for the in-room TV.
 * These use the actual slideshow controller and Three.js CanvasTexture, with an
 * injected clock/loader and a real software 2D canvas. They do not claim WebGL,
 * browser layout, or visual fidelity of the complete room.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createTVPhotoSlideshow} from '../dist/js/tv-photo-slideshow.js';
import {tvPhotoSlides} from '../dist/js/tv-photo-catalog.js';

const require=createRequire(import.meta.url);
let canvasModule;
try{canvasModule=require('@napi-rs/canvas');}
catch{
  const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
  canvasModule=require(path.join(runtime,'@napi-rs/canvas'));
}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const results=[];
async function check(name,fn){await fn();results.push(name);console.log(`PASS ${name}`);}
function close(a,b,tolerance=1e-7,message='Values match'){
  assert(Number.isFinite(a)&&Math.abs(a-b)<=tolerance,`${message}: ${a} versus ${b}`);
}
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};}
async function flush(turns=96){for(let i=0;i<turns;i++)await Promise.resolve();}
async function settled(promise,message){
  let timer;
  try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),1500);})]);}
  finally{clearTimeout(timer);}
}
function slides(count){return Array.from({length:count},(_,i)=>({id:`fixture-${i}`,url:`fixture:${i}`,sourceFilename:`source-${i}.jpeg`,width:200,height:100}));}
function solid(color='#426991',width=80,height=50){
  const canvas=canvasModule.createCanvas(width,height),ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,width,height);return canvas;
}
function quadrants(width,height){
  const canvas=canvasModule.createCanvas(width,height),ctx=canvas.getContext('2d');
  for(const [color,x,y] of [['#ff0000',0,0],['#0000ff',width/2,0],['#00ff00',0,height/2],['#ffff00',width/2,height/2]]){
    ctx.fillStyle=color;ctx.fillRect(x,y,width/2,height/2);
  }
  return canvas;
}
function pixel(canvas,x,y){return [...canvas.getContext('2d').getImageData(Math.floor(x),Math.floor(y),1,1).data];}
function assertRGB(actual,expected,message){
  for(let i=0;i<3;i++)assert(Math.abs(actual[i]-expected[i])<=3,`${message}: ${actual} versus ${expected}`);
  assert.equal(actual[3],255,`${message}: opaque displayed pixel`);
}
function harness(options={}){
  let time=options.startTime??0;
  const stats={loads:[],textures:[],canvases:[],textureDisposals:0};
  class ObservedTexture extends THREE.CanvasTexture{
    constructor(...args){super(...args);stats.textures.push(this);}
    dispose(){stats.textureDisposals++;super.dispose();}
  }
  const fixtureSlides=options.slides??slides(3);
  const controller=createTVPhotoSlideshow({...THREE,CanvasTexture:ObservedTexture},{
    slides:fixtureSlides,intervalMs:options.intervalMs??5000,initialIndex:options.initialIndex??0,now:()=>time,
    createCanvas:(width,height)=>{const canvas=canvasModule.createCanvas(width,height);stats.canvases.push(canvas);return canvas;},
    loadImage:(url,slide)=>{
      stats.loads.push({url,id:slide.id});
      return options.loadImage?options.loadImage(url,slide):Promise.resolve(solid());
    },
  });
  return {
    controller,stats,
    clock(value){time=value;},
    at(value){time=value;return controller.update(time);},
    playing(on,value=time){time=value;return controller.setPlaying(on,time);},
    state:()=>controller.getState(),
  };
}
async function ready(h){assert.equal(await settled(h.controller.ready,'First photo did not settle'),true);await flush();return h.state();}

await check('57 unique photo entries, documented print crops and duplicate reuploads match their on-disk hashes and provenance',async()=>{
  const manifest=JSON.parse(await fs.readFile(path.join(root,'dist/assets/tv-slideshow/manifest.json'),'utf8'));
  assert.equal(tvPhotoSlides.length,57);assert.equal(manifest.slides.length,tvPhotoSlides.length);
  assert.equal(manifest.slideCount,tvPhotoSlides.length);assert.equal(manifest.secondsPerSlide,5);assert.equal(manifest.loopDurationSeconds,tvPhotoSlides.length*5);
  assert.equal(new Set(tvPhotoSlides.map(slide=>slide.id)).size,tvPhotoSlides.length);
  assert.equal(new Set(tvPhotoSlides.map(slide=>slide.url)).size,tvPhotoSlides.length);
  assert.equal(new Set(manifest.slides.map(slide=>slide.sourceSha256)).size,tvPhotoSlides.length,'Each source photograph appears once');
  assert(tvPhotoSlides.some(slide=>slide.id==='mothers-bicycle'&&slide.sourceFilename==='IMG_9950.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='backyard-playset'&&slide.sourceFilename==='IMG_0023.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='childs-outdoor-table'&&slide.sourceFilename==='IMG_0024.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='front-room-curtains'&&slide.sourceFilename==='IMG_0026.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='tv-room-cabinet-rug'&&slide.sourceFilename==='IMG_0027.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='tandem-wooden-swing'&&slide.sourceFilename==='IMG_9945.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='historical-front-house'&&slide.sourceFilename==='IMG_0031.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='historical-front-street'&&slide.sourceFilename==='IMG_0033.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='historical-rear-courtyard'&&slide.sourceFilename==='IMG_0032.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='ceramic-cookie-jar'&&slide.sourceFilename==='IMG_0035.jpeg'));
  assert(tvPhotoSlides.some(slide=>slide.id==='colored-table-bins'&&slide.sourceFilename==='IMG_0036.jpeg'));
  for(const [id,sourceFilename]of [
    ['childhood-toy-collection','IMG_0034.jpeg'],['rancor-toy','IMG_0038.jpeg'],
    ['wicket-toy','IMG_0037.jpeg'],['tie-pilot-toy','IMG_0039.png'],
    ['tv-room-green-chair-family','IMG_0040.jpeg'],['tv-room-chair-telephone','IMG_0041.jpeg'],
    ['baby-wicker-bassinet','IMG_0042.jpeg'],['baby-changing-table-mobile','IMG_0043.jpeg'],['baby-super-coupe-walker','IMG_0044.jpeg'],
    ['front-house-curb-garage','IMG_0045.jpeg'],
    ['family-front-door','IMG_0046.jpeg'],['bedroom-headboard-1987','IMG_0055.jpeg'],
    ['wooden-rocking-horse','IMG_0051.jpeg'],['red-plastic-bat','IMG_0056.jpeg'],
    ['radio-flyer-wagon','IMG_0062.jpeg'],['patio-table-umbrella','IMG_0053.jpeg'],
    ['stacking-rings','IMG_0048(1).jpeg'],
    ['family-crib-1981','IMG_0049.jpeg'],
  ])assert(tvPhotoSlides.some(slide=>slide.id===id&&slide.sourceFilename===sourceFilename));
  const landscapeCrop={sourceDimensions:[1536,1152],outputDimensions:[960,640],ratio:[3,2]};
  const portraitCrop={sourceDimensions:[1152,1536],outputDimensions:[640,960],ratio:[2,3]};
  const narrowPortraitCrop={sourceDimensions:[1536,1152],outputDimensions:[480,960],ratio:[1,2]};
  const expectedCrops=new Map([
    ['IMG_0040.jpeg',landscapeCrop],['IMG_0041.jpeg',landscapeCrop],
    ['IMG_0042.jpeg',landscapeCrop],['IMG_0043.jpeg',landscapeCrop],
    ['IMG_0044.jpeg',landscapeCrop],['IMG_0045.jpeg',landscapeCrop],
    ['IMG_0046.jpeg',portraitCrop],['IMG_0055.jpeg',landscapeCrop],
    ['IMG_0051.jpeg',landscapeCrop],['IMG_0056.jpeg',narrowPortraitCrop],
    ['IMG_0053.jpeg',landscapeCrop],['IMG_0048(1).jpeg',portraitCrop],
    ['IMG_0049.jpeg',landscapeCrop],
  ]);
  const croppedSources=[...expectedCrops.keys()];
  assert.deepEqual(manifest.settings.croppedSources,croppedSources);
  assert.equal(manifest.settings.sourceOriginalsModified,false);
  assert.deepEqual(manifest.slides.filter(slide=>slide.sourceTreatment).map(slide=>slide.sourceFilename),croppedSources,'Only the thirteen explicitly documented prints are cropped');
  const wagon=manifest.slides.find(slide=>slide.sourceFilename==='IMG_0062.jpeg');
  assert.equal(wagon.sourceTreatment,undefined,'The already close-cropped wagon retains its complete supplied frame');
  assert.deepEqual([wagon.sourceWidth,wagon.sourceHeight],[1320,1464]);
  assert.deepEqual([wagon.width,wagon.height],[866,960]);
  assert.equal(manifest.duplicates.length,3);
  assert(manifest.duplicates.some(alias=>alias.sourceFilename==='IMG_0053(1).jpeg'&&alias.duplicateOf==='IMG_0053.jpeg'),'The identical patio reupload is recorded once as an alias');
  for(const alias of manifest.duplicates){
    const original=manifest.slides.find(slide=>slide.sourceFilename===alias.duplicateOf);
    assert(original);assert.equal(alias.sourceSha256,original.sourceSha256,'An omitted reupload is an exact copy of a displayed photo');
    assert(!manifest.slides.some(slide=>slide.sourceFilename===alias.sourceFilename),'Duplicate reuploads do not occupy a second TV slot');
  }
  let totalBytes=0;
  for(let i=0;i<tvPhotoSlides.length;i++){
    const slide=tvPhotoSlides[i],record=manifest.slides[i];
    for(const key of ['id','filename','width','height','sourceFilename'])assert.equal(slide[key],record[key],`${key} agrees for slide ${i}`);
    assert.match(record.sourceSha256,/^[a-f0-9]{64}$/);assert.match(record.outputSha256,/^[a-f0-9]{64}$/);
    assert(slide.width>0&&slide.height>0&&Math.max(slide.width,slide.height)<=960);
    assert(record.sourceWidth>0&&record.sourceHeight>0&&record.sourceBytes>0);
    if(record.sourceTreatment){
      const treatment=record.sourceTreatment,expected=expectedCrops.get(record.sourceFilename);
      assert(expected,`${slide.id} has an explicitly accepted source crop`);
      assert.equal(treatment.method,'manual-photo-quadrilateral');
      assert.equal(treatment.sourceOriginalModified,false);
      assert.deepEqual([record.sourceWidth,record.sourceHeight],expected.sourceDimensions);
      assert.deepEqual(treatment.outputAspectRatio,expected.ratio);
      assert.deepEqual([slide.width,slide.height],expected.outputDimensions);
      assert.deepEqual([treatment.rectifiedWidth,treatment.rectifiedHeight],expected.outputDimensions);
      assert.equal(treatment.quadrilateral.length,4);
      for(const [x,y] of treatment.quadrilateral)assert(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<record.sourceWidth&&y>=0&&y<record.sourceHeight,'Crop corner lies inside the original photograph');
      close(slide.width/slide.height,expected.ratio[0]/expected.ratio[1],1e-7,`${slide.id} uses its documented rectified print ratio`);
    }else close(slide.height,record.sourceHeight*slide.width/record.sourceWidth,1.1,`${slide.id} preserves the full source aspect ratio`);
    const target=fileURLToPath(slide.url);
    assert.equal(path.basename(target),slide.filename);
    assert.equal(path.dirname(target),path.join(root,'dist/assets/tv-slideshow'));
    const bytes=await fs.readFile(target);totalBytes+=bytes.byteLength;
    assert.equal(bytes.byteLength,record.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),record.outputSha256,`${slide.id} optimized asset hash`);
  }
  assert.equal(totalBytes,manifest.outputTotalBytes);
});

await check('five-second boundaries, the complete photo count, wrap, and large time jumps',async()=>{
  const total=tvPhotoSlides.length,h=harness({slides:slides(total)});await ready(h);
  assert.equal(h.state().index,0);assert.equal(h.state().playing,true);close(h.state().remainingMs,5000);
  h.at(4999);assert.equal(h.state().index,0);close(h.state().remainingMs,1);
  for(let step=1;step<=total;step++){
    h.at(step*5000);assert.equal(h.state().index,step%total,`Expected source-order slide at ${step*5000}ms`);
    close(h.state().remainingMs,5000,1e-7,'New photo receives a full interval');
    assert.equal(h.state().slideId,`fixture-${step%total}`);
    assert(h.state().cacheSize<=2,'Only current and next decoded images are retained');
    await flush();
    h.at(step*5000+4999);assert.equal(h.state().index,step%total);
  }
  h.at(1_000_000);assert.equal(h.state().index,1,'A long frame advances once instead of flashing through missed images');
  close(h.state().remainingMs,5000);
  h.controller.dispose();
});

await check('a slow next image leaves the current photo visible and gets its own full dwell',async()=>{
  const next=deferred(),first=solid('#cc3333'),second=solid('#3366cc');
  const h=harness({loadImage:(_,slide)=>slide.id==='fixture-1'?next.promise:Promise.resolve(first)});await ready(h);
  const before=pixel(h.controller.texture.image,384,245);
  h.at(5000);assert.equal(h.state().index,0);assert.deepEqual(pixel(h.controller.texture.image,384,245),before);
  h.at(12000);assert.equal(h.state().index,0);close(h.state().remainingMs,0);
  h.clock(12000);next.resolve(second);await flush();
  assert.equal(h.state().index,0,'Async prefetch does not swap outside update()');
  h.at(12000);assert.equal(h.state().index,1);close(h.state().remainingMs,5000);
  assertRGB(pixel(h.controller.texture.image,384,245),[51,102,204],'Slow-loaded second image');
  await flush();
  h.at(16999);assert.equal(h.state().index,1);h.at(17000);assert.equal(h.state().index,2);
  h.controller.dispose();
});

await check('pause and resume preserve the current image and remaining interval',async()=>{
  const h=harness();await ready(h);h.at(2000);
  h.playing(false);assert.equal(h.state().playing,false);close(h.state().remainingMs,3000);
  h.at(90000);assert.equal(h.state().index,0);close(h.state().elapsedMs,2000);close(h.state().remainingMs,3000);
  h.playing(true,90000);assert.equal(h.state().playing,true);
  h.at(92999);assert.equal(h.state().index,0);close(h.state().remainingMs,1);
  h.at(93000);assert.equal(h.state().index,1);close(h.state().remainingMs,5000);
  h.controller.dispose();
});

await check('power can pause before the first photo finishes loading',async()=>{
  const first=deferred();
  const h=harness({loadImage:(_,slide)=>slide.id==='fixture-0'?first.promise:Promise.resolve(solid())});
  h.playing(false,1000);h.clock(2000);first.resolve(solid());await ready(h);
  assert.equal(h.state().playing,false);close(h.state().elapsedMs,0);
  h.at(60000);assert.equal(h.state().index,0);close(h.state().remainingMs,5000);
  h.playing(true,60000);h.at(64999);assert.equal(h.state().index,0);h.at(65000);assert.equal(h.state().index,1);
  h.controller.dispose();
});

await check('portrait and landscape pixels remain upright, uncropped, and inside the rounded CRT',async()=>{
  const images=[quadrants(200,400),quadrants(400,200)];
  const h=harness({slides:slides(2),loadImage:(_,slide)=>Promise.resolve(images[Number(slide.id.split('-')[1])])});await ready(h);
  const texture=h.controller.texture,canvas=texture.image;
  assert.equal(canvas.width,768);assert.equal(canvas.height,490);
  assert.equal(texture.flipY,true);close(texture.repeat.x,1);close(texture.repeat.y,1);close(texture.rotation,0);
  for(let index=0;index<2;index++){
    if(index)h.at(5000);
    const frame=h.state().frame,source=images[index];
    assert(frame,'The actual display rectangle is observable');
    assert.equal(frame.imageWidth,source.width);assert.equal(frame.imageHeight,source.height);
    close(frame.width/frame.height,source.width/source.height,.005,'Contain retains source proportions');
    close(frame.x+frame.width/2,canvas.width/2,1,'Horizontal centering');
    close(frame.y+frame.height/2,canvas.height/2,1,'Vertical centering');
    assert(frame.x>=canvas.width*.065-1&&frame.y>=canvas.height*.065-1);
    assert(frame.x+frame.width<=canvas.width*.935+1&&frame.y+frame.height<=canvas.height*.935+1);
    const expectedScale=Math.min(canvas.width*.87/source.width,canvas.height*.87/source.height);
    close(frame.width,source.width*expectedScale,1);close(frame.height,source.height*expectedScale,1);
    for(const [u,v,rgb] of [[.25,.25,[255,0,0]],[.75,.25,[0,0,255]],[.25,.75,[0,255,0]],[.75,.75,[255,255,0]]]){
      assertRGB(pixel(canvas,frame.x+u*frame.width,frame.y+v*frame.height),rgb,`${index?'Landscape':'Portrait'} quadrant ${u},${v}`);
    }
    assertRGB(pixel(canvas,1,1),[0,0,0],'Black CRT margin');
    // The physical curved screen uses sign(cos/sin)*abs(cos/sin)^.37.
    // Its inside test is therefore |x|^(2/.37)+|y|^(2/.37)<=1.
    for(const x of [frame.x,frame.x+frame.width])for(const y of [frame.y,frame.y+frame.height]){
      const u=x/canvas.width*2-1,v=y/canvas.height*2-1;
      assert(Math.abs(u)**(2/.37)+Math.abs(v)**(2/.37)<=1.001,'Every photo corner fits the physical CRT silhouette');
    }
  }
  h.controller.dispose();
});

await check('one GPU texture and a bounded current/next image cache across repeated cycles',async()=>{
  const h=harness({slides:slides(7)});await ready(h);
  const texture=h.controller.texture,canvas=texture.image;
  for(let step=1;step<=70;step++){
    h.at(step*5000);await flush();
    assert.equal(h.controller.texture,texture);assert.equal(texture.image,canvas);
    assert(h.state().cacheSize<=2);assert.equal(h.stats.textures.length,1);
  }
  assert.equal(h.stats.canvases.length,2,'Display and staging canvases are reused');
  h.controller.dispose();assert.equal(h.stats.textureDisposals,1);
});

await check('a failed image is skipped in order and is not retried every cycle',async()=>{
  const h=harness({loadImage:(_,slide)=>slide.id==='fixture-1'?Promise.reject(new Error('Fixture decode failure')):Promise.resolve(solid())});await ready(h);
  h.at(5000);await flush();assert.equal(h.state().index,2);
  h.at(10000);await flush();assert.equal(h.state().index,0);
  h.at(15000);await flush();assert.equal(h.state().index,2);
  assert.deepEqual(h.state().failedIndices,[1]);
  assert.equal(h.stats.loads.filter(load=>load.id==='fixture-1').length,1);
  h.controller.dispose();
});

await check('a draw failure does not erase the current picture while another candidate loads',async()=>{
  const later=deferred(),first=solid('#629553');
  const h=harness({loadImage:(_,slide)=>{
    if(slide.id==='fixture-1')return Promise.resolve({width:120,height:80});
    if(slide.id==='fixture-2')return later.promise;
    return Promise.resolve(first);
  }});await ready(h);
  const before=pixel(h.controller.texture.image,384,245);
  h.at(5000);await flush();assert.equal(h.state().index,0);
  assert.deepEqual(pixel(h.controller.texture.image,384,245),before,'Staging keeps the previous visible pixels intact');
  assert(h.state().failedIndices.includes(1));
  h.clock(7000);later.resolve(solid('#b66e43'));await flush();h.at(7000);
  assert.equal(h.state().index,2);close(h.state().remainingMs,5000);
  h.controller.dispose();
});

await check('all-failed and empty catalogs settle without an advancing retry loop',async()=>{
  const failed=harness({slides:slides(4),loadImage:()=>Promise.reject(new Error('Fixture unavailable'))});
  assert.equal(await settled(failed.controller.ready,'All-failed catalog never settled'),false);await flush();
  assert.equal(failed.state().index,null);assert.equal(failed.state().loading,false);assert.equal(failed.state().failedIndices.length,4);
  assert.equal(failed.stats.loads.length,4);
  for(let time=5000;time<=50000;time+=5000){failed.at(time);await flush();}
  assert.equal(failed.stats.loads.length,4,'Failed sources are never requested again');failed.controller.dispose();
  const empty=harness({slides:[]});assert.equal(await settled(empty.controller.ready,'Empty catalog never settled'),false);
  empty.at(50000);assert.equal(empty.stats.loads.length,0);assert.equal(empty.state().index,null);empty.controller.dispose();
});

await check('dispose settles first-load readiness and ignores late first and prefetched images',async()=>{
  const first=deferred(),h=harness({loadImage:()=>first.promise});
  const version=h.controller.texture.version;
  h.controller.dispose();assert.equal(await settled(h.controller.ready,'Disposed first-load readiness did not settle'),false);
  first.resolve(solid());await flush();h.at(90000);
  assert.equal(h.state().disposed,true);assert.equal(h.state().index,null);assert.equal(h.state().displayedCount,0);
  assert.equal(h.controller.texture.version,version);assert.equal(h.stats.loads.length,1);assert.equal(h.stats.textureDisposals,1);
  const next=deferred(),loaded=harness({loadImage:(_,slide)=>slide.id==='fixture-1'?next.promise:Promise.resolve(solid('#885533'))});await ready(loaded);
  const before=pixel(loaded.controller.texture.image,384,245),loadedVersion=loaded.controller.texture.version;
  loaded.controller.dispose();next.resolve(solid('#33aa99'));await flush();loaded.at(90000);
  assert.deepEqual(pixel(loaded.controller.texture.image,384,245),before);
  assert.equal(loaded.controller.texture.version,loadedVersion);assert.equal(loaded.state().displayedCount,1);
});

await check('default construction is safe without browser image or canvas globals',async()=>{
  assert.equal(typeof document,'undefined');assert.equal(typeof Image,'undefined');
  const controller=createTVPhotoSlideshow(THREE,{slides:slides(2)});
  assert.equal(await settled(controller.ready,'Headless controller did not settle'),false);
  assert.equal(controller.getState().supported,false);
  assert.doesNotThrow(()=>{controller.update(10000);controller.setPlaying(false,10000);controller.setPlaying(true,15000);controller.dispose();});
});

console.log(JSON.stringify({passed:true,checks:results.length,slides:tvPhotoSlides.length,intervalMs:5000,scope:'Actual controller with deterministic clock/loaders, real canvas pixels, and catalog/asset hashes; no browser/WebGL render claim',results},null,2));
