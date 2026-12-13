#!/usr/bin/env node
// Verify the supplied image, asynchronous texture upload and actual shelf face.
// Uses native decoded pixels and real Three.js geometry; no WebGL claim is made.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildTablesStorage} from '../dist/js/tables-storage.js';
import {createTVRoomPhotoAssets,tvRoomArtwork} from '../dist/js/tv-room-photo-assets.js';

const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const pixelHash=image=>hash(image.getContext('2d').getImageData(0,0,image.width,image.height).data);
const results=[];
async function check(name,fn){await fn();results.push(name);console.log(`PASS ${name}`);}
const close=(actual,expected,tolerance=4e-6)=>assert(Math.abs(actual-expected)<=tolerance,`${actual} versus ${expected}`);
function visible(mesh){for(let n=mesh;n;n=n.parent)if(!n.visible)return false;return true;}
const art=tvRoomArtwork.herculesPlate;
const source=JSON.parse(await fs.readFile(new URL('../dist/assets/tv-room/hercules-lion-plate-source.json',import.meta.url),'utf8'));
let reference;

await check('the shipped plate is the exact original 1254-square WebP',async()=>{
  const bytes=await fs.readFile(art.url);
  const originalHash='23180d0bd78c54d29327edad0efafa3c992f1fde5e1a0a53b6eca3eef1a74d81';
  assert.equal(hash(bytes),originalHash);assert.equal(source.sourceSha256,originalHash);
  assert.equal(source.runtimeSha256,originalHash);assert.equal(bytes.length,312796);
  assert.equal(art.reference,'7B13DB9D-CE4E-4A3A-9DE3-5701322BE587.webp');
  assert.equal(source.reference,art.reference);
  const image=await canvas.loadImage(fileURLToPath(art.url));
  assert.deepEqual([image.width,image.height],[1254,1254]);
  assert.deepEqual([art.width,art.height],source.dimensions);
  reference=canvas.createCanvas(image.width,image.height);reference.getContext('2d').drawImage(image,0,0);
});

// Hold real Image requests until the model is built. This catches textures
// that arrive after construction but never reach the final batched material.
const oldDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
const oldImage=Object.getOwnPropertyDescriptor(globalThis,'Image');
const nativeSrc=Object.getOwnPropertyDescriptor(canvas.Image.prototype,'src').set,requests=[];
class DeferredImage{
  constructor(){
    const image=new canvas.Image();let url='';
    Object.defineProperty(image,'src',{configurable:true,get:()=>url,set:value=>{url=String(value);requests.push({image,url});}});
    return image;
  }
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas.createCanvas(1,1);}};
globalThis.Image=DeferredImage;
function restore(name,descriptor){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}
try{
  const assets=createTVRoomPhotoAssets(THREE),texture=assets.herculesPlateTexture;
  const model=buildTablesStorage(THREE,site,floorPlan,assets),meshes=[];
  model.group.updateMatrixWorld(true);model.group.traverse(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
  const faces=meshes.filter(mesh=>mesh.userData.parts?.includes('Hercules and lion plate photographic face'));
  assert.equal(faces.length,1,'Only the middle plate uses the supplied image');
  const face=faces[0],before=texture.version,geometry=face.geometry;

  await check('late loading preserves every decoded pixel and fills the same plate texture',async()=>{
    assert.equal(face.material.map,texture);assert.equal(texture.userData.loaded,false);
    assert.equal(requests.filter(request=>request.url===art.url.href).length,1);
    await Promise.all(requests.map(async request=>nativeSrc.call(request.image,await fs.readFile(fileURLToPath(request.url)))));
    let timer;
    try{assert.equal(await Promise.race([assets.ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('TV-room image loading timed out')),5000);})]),true);}
    finally{clearTimeout(timer);}
    assert.equal(face.material.map,texture);assert.equal(face.geometry,geometry);
    assert(texture.version>before);assert.equal(texture.userData.loaded,true);
    assert.equal(pixelHash(texture.image),pixelHash(reference),'No repaint, recolor, rescale or pixel crop');
    assert.deepEqual([texture.image.width,texture.image.height],[1254,1254]);
    assert.equal(texture.colorSpace,THREE.SRGBColorSpace);assert.equal(texture.flipY,true);
    assert.deepEqual(texture.repeat.toArray(),[1,1]);assert.deepEqual(texture.offset.toArray(),[0,0]);assert.equal(texture.rotation,0);
    assert.equal(face.material.color.getHex(),0xffffff,'No colored material tint is applied to the image');
  });

  await check('the circular image stays upright on the original middle shelf and faces the room',()=>{
    assert.deepEqual(face.userData.furnishingIds,['family-bookshelf']);
    const cabinet=model.items.find(item=>item.id==='family-bookshelf');
    assert.deepEqual([cabinet.x,cabinet.z,cabinet.width,cabinet.depth,cabinet.height],[.20,-9.944,1.02,.42,2.23]);
    close(cabinet.yaw,-Math.PI/2);
    const cabinetMatrix=new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(.20,floorPlan.floorY,-9.944);
    const plateMatrix=new THREE.Matrix4().makeRotationX(-.18).setPosition(-.286,1.516+.109+.009,.024);
    const expected=cabinetMatrix.multiply(plateMatrix).multiply(new THREE.Matrix4().makeTranslation(0,0,.008));
    const inverse=expected.clone().invert(),normal=new THREE.Vector3(0,0,1).transformDirection(expected);
    const {position,uv}=geometry.attributes,radius=.109;
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(let i=0;i<position.count;i++){
      const local=new THREE.Vector3().fromBufferAttribute(position,i).applyMatrix4(face.matrixWorld).applyMatrix4(inverse);
      close(local.z,0);assert(Math.hypot(local.x,local.y)<=radius+4e-6);
      close(uv.getX(i),(local.x/radius+1)/2);close(uv.getY(i),(local.y/radius+1)/2);
      minX=Math.min(minX,local.x);maxX=Math.max(maxX,local.x);minY=Math.min(minY,local.y);maxY=Math.max(maxY,local.y);
    }
    close(maxX-minX,radius*2);close(maxY-minY,radius*2);
    assert(normal.x<-.98&&normal.y>0,'The upright face leans back toward the bookcase and faces west into the room');
    const center=new THREE.Vector3().applyMatrix4(expected);
    const ray=new THREE.Raycaster(center.clone().addScaledVector(normal,.6),normal.clone().negate(),0,.61);
    assert.equal(ray.intersectObject(model.group,true).filter(hit=>visible(hit.object))[0]?.object,face,'The image is visible from in front without a plate or ornament covering it');
    const b=new THREE.Box3().setFromObject(face);
    assert(b.min.y>=floorPlan.floorY+1.516&&b.min.y<floorPlan.floorY+1.534,'Plate rests on its existing easel just above the middle shelf');
    assert(b.max.y<floorPlan.floorY+1.846,'Plate clears the shelf above');
    const parts=meshes.flatMap(mesh=>mesh.userData.parts??[]);
    assert.equal(parts.filter(name=>name==='Display plate').length,2);
    assert.equal(parts.filter(name=>name==='Painted plate rings').length,3,'Only the upper plate retains procedural rings');
    assert.equal(parts.filter(name=>name==='Painted rosette').length,8,'Only the upper plate retains procedural decoration');
  });

  await check('the original plate remains with the bookcase in both childhood years',()=>{
    for(const year of [1981,1987,2026,1987]){
      model.setEra(year);assert.equal(visible(face),year!==2026);
      assert.equal(face.material.map,texture);assert.equal(face.geometry,geometry);
    }
  });
}finally{
  restore('document',oldDocument);restore('Image',oldImage);
}
console.log(JSON.stringify({result:'passed',checks:results.length,assetBytes:312796,scope:'Original image pixels, runtime texture binding, circular face orientation, unchanged shelf placement and era visibility. No native WebGL rendering or final lighting comparison.'},null,2));
