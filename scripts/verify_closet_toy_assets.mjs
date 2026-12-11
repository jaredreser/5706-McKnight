#!/usr/bin/env node
/** Decode the real unified artwork and check its one-texture runtime contract. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createClosetToyAssets,toyPhotoCatalog,toyFigureCatalog,toySceneArtwork} from '../dist/js/closet-toy-assets.js';
import {buildClosetToyShelf} from '../dist/js/closet-toy-shelf.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
const require=createRequire(import.meta.url);
let canvas;try{canvas=require('@napi-rs/canvas');}catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),folder=path.join(root,'dist/assets/closet-toys');
const originals=JSON.parse(await fs.readFile(path.join(folder,'sources.json'),'utf8'));
const composition=JSON.parse(await fs.readFile(path.join(folder,'unified-scene.json'),'utf8'));
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const checks=[],check=async(name,fn)=>{await fn();checks.push(name);console.log(`PASS ${name}`);};
const ids=['rancor','wicket','tie-pilot','condor','buzz-off','hordak','he-man','battle-armor-skeletor','granite','batman','superman','cy-kill','serpentor','recondo','copperhead','twin-twist','pretender-bumblebee'];
await check('All 17 toys have preserved original sources and a verified derived cutout in the single scene',async()=>{
 assert.deepEqual(new Set(toyFigureCatalog.map(f=>f.id)),new Set(ids));assert.equal(toyFigureCatalog.length,17);
 assert.equal(toyPhotoCatalog.length,16);assert.equal(originals.uniqueToyCount,17);assert.equal(originals.generatedImagesUsed,false);
 assert.equal(composition.generatedImagesUsed,false);assert.equal(composition.manualImageEditingAuthorized,true);
 assert.equal(composition.toys.length,17);assert.deepEqual(new Set(composition.toys.map(t=>t.id)),new Set(ids));
 let total=0;
 for(const p of toyPhotoCatalog){
  const record=originals.photos.find(v=>v.id===p.id);assert(record);const raw=await fs.readFile(path.join(folder,p.filename));total+=raw.byteLength;
  assert.equal(hash(raw),record.sha256);assert.equal(raw.byteLength,record.bytes);assert.equal(record.originalBytesPreserved,true);
 }
 assert.equal(total,originals.totalPhotoBytes);
 for(const toy of composition.toys){
  const raw=await fs.readFile(path.join(root,toy.cutout.path));assert.equal(hash(raw),toy.cutout.sha256);
  const image=await canvas.loadImage(raw);assert.equal(image.width,toy.cutout.width);assert.equal(image.height,toy.cutout.height);
  const p=toy.placement;assert(p.x>=0&&p.y>=0&&p.width>0&&p.height>0);
  assert(p.x+p.width<=toySceneArtwork.width&&p.y+p.height<=toySceneArtwork.height);
  assert(Math.abs(p.width/p.height-image.width/image.height)<.02,`${toy.id}: no aspect distortion`);
 }
 const raw=await fs.readFile(path.join(folder,toySceneArtwork.filename));
 assert.equal(hash(raw),composition.scene.sha256);assert.equal(raw.byteLength,composition.scene.bytes);
 const image=await canvas.loadImage(raw);assert.equal(image.width,toySceneArtwork.width);assert.equal(image.height,toySceneArtwork.height);
 assert.equal(image.width/image.height,toySceneArtwork.canvasWidth/toySceneArtwork.canvasHeight);
});
let loads=0;
const assets=createClosetToyAssets(THREE,{createCanvas:canvas.createCanvas,loadImage:url=>{loads++;assert.equal(new URL(url).protocol,'file:');assert.equal(path.basename(fileURLToPath(url)),toySceneArtwork.filename);return canvas.loadImage(fileURLToPath(url));}});
const identities=assets.textures.map(t=>t.uuid);
await check('One real photograph scene fills one bounded stable opaque texture on pure white',async()=>{
 assert.equal(assets.textures.length,1);assert.equal(await assets.ready,true);assert.equal(loads,1);assert.deepEqual(assets.textures.map(t=>t.uuid),identities);
 const texture=assets.toySceneTexture,c=texture.image;assert.equal(texture,assets.textures[0]);
 assert.equal(texture.userData.loaded,true);assert.equal(c.width,2184);assert.equal(c.height,522);assert.equal(texture.colorSpace,THREE.SRGBColorSpace);
 assert.deepEqual(new Set(texture.userData.collectionMembers),new Set(ids));
 const ctx=c.getContext('2d'),pixels=ctx.getImageData(0,0,c.width,c.height).data;let dark=0,bright=0;
 for(let i=0;i<pixels.length;i+=4){if(pixels[i]+pixels[i+1]+pixels[i+2]<400)dark++;if(pixels[i]+pixels[i+1]+pixels[i+2]>740)bright++;assert.equal(pixels[i+3],255);}
 assert(dark>1000&&bright>c.width*c.height*.25,'Photographic subjects on a continuous white field must be present');
 for(const [x,y] of [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]])assert.deepEqual([...ctx.getImageData(x,y,1,1).data],[255,255,255,255]);
});
await check('The actual closet uses one unlit image mesh and keeps its texture through era changes',async()=>{
 const shelf=buildClosetToyShelf(THREE,site,floorPlan,assets),photos=[];
 shelf.group.traverse(m=>{if(m.material?.userData?.role==='closet-toy-scene')photos.push(m);assert.notEqual(m.material?.userData?.role,'closet-toy-photograph');});
 assert.equal(photos.length,1);assert.equal(shelf.items.length,2);
 const mesh=photos[0];assert.equal(mesh.material.map,assets.toySceneTexture);assert.equal(mesh.material.transparent,false);assert.equal(mesh.material.toneMapped,false);
 assert.equal(mesh.geometry.index?.count??mesh.geometry.attributes.position.count,6);
 for(const year of [1982,1986,1982,1986]){shelf.setEra(year);assert.equal(mesh.visible,year===1986);assert(shelf.collectionMembers.every(m=>m.active===(year===1986)));}
 assert.deepEqual(assets.textures.map(t=>t.uuid),identities);assert.equal(loads,1);
});
await check('Missing or malformed artwork settles on white without retries; unsupported mode makes no requests',async()=>{
 let attempts=0;
 const failed=createClosetToyAssets(THREE,{createCanvas:canvas.createCanvas,loadImage:()=>{attempts++;return Promise.reject(new Error('Expected fixture failure'));}});
 assert.equal(await failed.ready,false);assert.equal(attempts,1);assert.equal(failed.toySceneTexture.userData.loaded,false);
 assert.deepEqual([...failed.toySceneTexture.image.getContext('2d').getImageData(0,0,1,1).data],[255,255,255,255]);
 const wrongSize=createClosetToyAssets(THREE,{createCanvas:canvas.createCanvas,loadImage:()=>Promise.resolve(canvas.createCanvas(10,10))});
 assert.equal(await wrongSize.ready,false);assert.equal(wrongSize.toySceneTexture.userData.loaded,false);
 const unsupported=createClosetToyAssets(THREE);assert.equal(await unsupported.ready,false);assert.equal(unsupported.textures.length,0);
 [...failed.textures,...wrongSize.textures].forEach(t=>t.dispose());
});
const baseTextureBytes=assets.textures.reduce((sum,t)=>sum+t.image.width*t.image.height*4,0);
console.log(JSON.stringify({checks:checks.length,toys:17,sceneImagesLoaded:loads,originalReferencePhotographs:16,originalBytes:originals.totalPhotoBytes,sceneBytes:composition.scene.bytes,baseTextureBytes,textureBytesWithMipmapsEstimate:Math.ceil(baseTextureBytes*4/3),nativeWebGLVerified:false},null,2));
assets.textures.forEach(t=>t.dispose());
