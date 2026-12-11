#!/usr/bin/env node
/** Real image decoding, source integrity and stable texture lifetime checks. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createClosetToyAssets,toyPhotoCatalog,toyFigureCatalog} from '../dist/js/closet-toy-assets.js';
import {buildClosetToyShelf} from '../dist/js/closet-toy-shelf.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
const require=createRequire(import.meta.url);
let canvas;try{canvas=require('@napi-rs/canvas');}catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),folder=path.join(root,'dist/assets/closet-toys');
const manifest=JSON.parse(await fs.readFile(path.join(folder,'sources.json'),'utf8'));
const checks=[],check=async(name,fn)=>{await fn();checks.push(name);console.log(`PASS ${name}`);};
const ids=['rancor','wicket','tie-pilot','condor','buzz-off','hordak','he-man','battle-armor-skeletor','granite','batman','superman','cy-kill','serpentor','recondo','copperhead','twin-twist','pretender-bumblebee'];
await check('All 17 requested toys have one valid complete-source UV window and original-file provenance',async()=>{
 assert.deepEqual(new Set(toyFigureCatalog.map(f=>f.id)),new Set(ids));assert.equal(toyFigureCatalog.length,17);
 assert.equal(toyPhotoCatalog.length,16);assert.equal(manifest.uniqueToyCount,17);assert.equal(manifest.generatedImagesUsed,false);
 let total=0;
 for(const p of toyPhotoCatalog){
  const record=manifest.photos.find(v=>v.id===p.id);assert(record);const raw=await fs.readFile(path.join(folder,p.filename));total+=raw.byteLength;
  assert.equal(createHash('sha256').update(raw).digest('hex'),record.sha256);assert.equal(raw.byteLength,record.bytes);assert.equal(record.originalBytesPreserved,true);
  const image=await canvas.loadImage(raw);assert.equal(image.width,p.width);assert.equal(image.height,p.height);
 }
 assert.equal(total,manifest.totalPhotoBytes);
 for(const f of toyFigureCatalog){
  const p=toyPhotoCatalog.find(v=>v.id===f.atlas);assert(p);const[x0,y0,x1,y1]=f.pixelBounds;
  assert(x0>=0&&y0>=0&&x1<=p.width&&y1<=p.height&&x1>x0&&y1>y0);
  assert.deepEqual(f.uvRect,[x0/p.width,1-y1/p.height,x1/p.width,1-y0/p.height]);
  assert.equal(f.aspect,(x1-x0)/(y1-y0));assert.equal(f.transparent,false);assert.deepEqual(f.eras,[1986]);
 }
});
let loads=0;
const assets=createClosetToyAssets(THREE,{createCanvas:canvas.createCanvas,loadImage:url=>{loads++;assert.equal(new URL(url).protocol,'file:');return canvas.loadImage(fileURLToPath(url));}});
const identities=assets.textures.map(t=>t.uuid);
await check('Real photograph decoding fills 16 stable bounded textures and shares the collection photo',async()=>{
 assert.equal(await assets.ready,true);assert.equal(loads,16);assert.deepEqual(assets.textures.map(t=>t.uuid),identities);
 assert.equal(assets.toyArtwork.condor.texture,assets.toyArtwork.serpentor.texture);
 for(const texture of assets.textures){
  const p=toyPhotoCatalog.find(v=>v.id===texture.userData.photoId),c=texture.image;
  assert.equal(texture.userData.loaded,true);assert(Math.max(c.width,c.height)<=p.maxTextureEdge);assert.equal(texture.colorSpace,THREE.SRGBColorSpace);
  const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,bright=0;
  for(let i=0;i<pixels.length;i+=4){if(pixels[i]+pixels[i+1]+pixels[i+2]<400)dark++;if(pixels[i]+pixels[i+1]+pixels[i+2]>600)bright++;}
  assert(dark>10&&bright>10,`${p.id} must contain real photographic pixels, not a blank placeholder`);
 }
});
await check('Actual shelf materials keep the decoded sources through repeated era changes',async()=>{
 const shelf=buildClosetToyShelf(THREE,site,floorPlan,assets);
 const photos=shelf.group.children.filter(m=>m.material?.userData?.role==='closet-toy-photograph');assert.equal(photos.length,16);
 for(const mesh of photos){assert(assets.textures.includes(mesh.material.map));assert.equal(mesh.material.transparent,false);}
 for(const year of [1982,1986,1982,1986]){shelf.setEra(year);assert(photos.every(m=>m.visible===(year===1986)));}
 assert.deepEqual(assets.textures.map(t=>t.uuid),identities);assert.equal(loads,16);
});
await check('A failed source settles without retries while other photos still load; unsupported mode makes no requests',async()=>{
 let attempts=0;
 const partial=createClosetToyAssets(THREE,{createCanvas:canvas.createCanvas,loadImage:(url,p)=>{attempts++;return p.id==='rancor'?Promise.reject(new Error('Expected fixture failure')):canvas.loadImage(fileURLToPath(url));}});
 assert.equal(await partial.ready,false);assert.equal(attempts,16);assert.equal(partial.textures.filter(t=>t.userData.loaded).length,15);
 const blank=partial.toyArtwork.rancor.texture.image.getContext('2d').getImageData(0,0,1,1).data;assert.equal(blank[3],255);
 const unsupported=createClosetToyAssets(THREE);assert.equal(await unsupported.ready,false);assert.equal(unsupported.textures.length,0);
 partial.textures.forEach(t=>t.dispose());
});
const baseTextureBytes=assets.textures.reduce((sum,t)=>sum+t.image.width*t.image.height*4,0);
console.log(JSON.stringify({checks:checks.length,toys:17,sourcePhotographs:16,sourceBytes:manifest.totalPhotoBytes,baseTextureBytes,textureBytesWithMipmapsEstimate:Math.ceil(baseTextureBytes*4/3),nativeWebGLVerified:false},null,2));
assets.textures.forEach(t=>t.dispose());
