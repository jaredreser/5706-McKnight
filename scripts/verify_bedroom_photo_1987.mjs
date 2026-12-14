#!/usr/bin/env node
/**
 * Focused checks for the photographed wall painting and headboard keepsakes.
 * Uses real decoded image pixels, a deferred Image harness, and the actual
 * batched room geometry. It does not claim native WebGL or visual equivalence
 * to portions of the historical painting hidden in the source photograph.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {lacquerBoxArt,airplaneArtwork,bedroomFolkPainting,comicArtwork,keepsakeArt,createBedroomPhotoAssets} from '../dist/js/bedroom-photo-assets.js';
import {buildChildhoodBedroom} from '../dist/js/childhood-bedroom.js';
import {buildChildhoodKeepsakes} from '../dist/js/childhood-keepsakes.js';

const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const results=[],hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const check=async(name,fn)=>{await fn();results.push(name);console.log(`PASS ${name}`);};
const close=(actual,expected,tolerance=1e-6,message='Values match')=>assert(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,`${message}: ${actual} versus ${expected}`);
const pixel=(image,x,y)=>[...image.getContext('2d').getImageData(x,y,1,1).data];
const pixelHash=image=>hash(image.getContext('2d').getImageData(0,0,image.width,image.height).data);
function meshes(group){const found=[];group.traverse(mesh=>{if(mesh.isMesh)found.push(mesh);});return found;}
function visible(mesh){for(let node=mesh;node;node=node.parent)if(!node.visible)return false;return true;}
function item(model,id){const record=model.items.find(record=>record.id===id);assert(record,`Missing ${id}`);return record;}
function batches(model,id){const found=meshes(model.group).filter(mesh=>mesh.userData.furnishingIds?.includes(id));assert(found.length,`Missing geometry for ${id}`);return found;}
function assertVisible(model,id,expected){for(const mesh of batches(model,id))assert.equal(visible(mesh),expected,`${id} visibility`);}
async function settled(promise,message){
  let timer;
  try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),5000);})]);}
  finally{clearTimeout(timer);}
}

const paintingId='child-headboard-wall-textile',shelfId='child-headboard-shelves';
const upperIds=['child-yellow-drummer-lamp','child-model-tug','child-small-wood-case','child-model-sailboat','child-gray-cat-figure'];
const lowerIds=['child-blue-globe-toy','child-headboard-books','child-pale-owl','child-bedside-radio'];
const source=JSON.parse(await fs.readFile(path.join(root,'dist/assets/bedroom/folk-painting-1987-source.json'),'utf8'));
let referenceCanvas;

await check('painting provenance and the real decoded asset agree with the 1987 reference and native aspect',async()=>{
  assert.equal(source.reference,'IMG_0055.jpeg');assert.equal(source.confirmedYear,1987);
  assert.equal(bedroomFolkPainting.reference,source.reference);
  assert.equal(bedroomFolkPainting.evidence.confirmedYear,1987);
  assert(bedroomFolkPainting.evidence.sources.includes(source.reference));
  assert.deepEqual(source.dimensions,[bedroomFolkPainting.width,bedroomFolkPainting.height]);
  assert.equal(source.addedFrame,false);assert.equal(source.mirrored,false);
  for(const [relative,expected] of [[source.sourceArchive,source.sourceSha256],[source.generatedArchive,source.generatedSha256],['dist/'+source.runtimeAsset,source.runtimeSha256]]){
    assert.match(expected,/^[a-f0-9]{64}$/);assert.equal(hash(await fs.readFile(path.join(root,relative))),expected,`${relative} hash`);
  }
  const image=await canvas.loadImage(fileURLToPath(bedroomFolkPainting.url));
  assert.equal(image.width,bedroomFolkPainting.width);assert.equal(image.height,bedroomFolkPainting.height);
  referenceCanvas=canvas.createCanvas(image.width,image.height);referenceCanvas.getContext('2d').drawImage(image,0,0);
  const pixels=referenceCanvas.getContext('2d').getImageData(0,0,image.width,image.height).data;
  let dark=0,light=0;
  for(let i=0;i<pixels.length;i+=4){assert.equal(pixels[i+3],255,'The painting is opaque');const sum=pixels[i]+pixels[i+1]+pixels[i+2];if(sum<160)dark++;if(sum>600)light++;}
  assert(dark>1000&&light>1000,'The real artwork must contain dark ground and pale painted details');
});

// Return actual native Image objects so drawImage uses decoded pixels. Their
// src setters queue requests until the test releases them, like slow downloads.
const previousDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
const previousImage=Object.getOwnPropertyDescriptor(globalThis,'Image');
const nativeSrc=Object.getOwnPropertyDescriptor(canvas.Image.prototype,'src').set,requests=[];
class DeferredImage{
  constructor(){
    const image=new canvas.Image();let requested='';
    Object.defineProperty(image,'src',{configurable:true,get:()=>requested,set:url=>{
      requested=String(url);requests.push({image,url:requested,releases:0});
    }});
    return image;
  }
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return canvas.createCanvas(1,1);}};
globalThis.Image=DeferredImage;
async function release(request,{fail=false}={}){
  assert.equal(request.releases++,0,'An image request is released once');
  if(fail){request.image.onerror?.(new Error('Expected missing-painting fixture'));return;}
  nativeSrc.call(request.image,await fs.readFile(fileURLToPath(request.url)));
}
function restoreGlobal(name,descriptor){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}
const assets=createBedroomPhotoAssets(THREE),paintingTexture=assets.folkPaintingTexture;
const assetKeys=['airplaneTexture','folkPaintingTexture','timeMachineTexture','offOnACometTexture','lacquerBoxTexture',...keepsakeArt.map(art=>art.textureKey)];
const assetTextures=assetKeys.map(key=>assets[key]),initialVersion=paintingTexture.version;
const bedroom=buildChildhoodBedroom(THREE,site,floorPlan,assets);
const keepsakes=buildChildhoodKeepsakes(THREE,site,floorPlan,bedroom.anchors);
const painting=item(bedroom,paintingId),shelf=item(bedroom,shelfId);
const faces=batches(bedroom,paintingId).filter(mesh=>mesh.material.name==='child headboard folk textile');
assert.equal(faces.length,1,'The painting has one dedicated image surface');
const face=faces[0],imageCanvas=paintingTexture.image;
const resources=[...meshes(bedroom.group),...meshes(keepsakes.group)].map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,map:mesh.material.map}));
const originalItems=[...bedroom.items,...keepsakes.items],originalColliders=[...bedroom.colliders,...keepsakes.colliders];

try{
  await check('the actual room holds one stable painting texture before its delayed image arrives',async()=>{
    assert.equal(requests.length,assetKeys.length);assert.equal(new Set(requests.map(request=>request.url)).size,assetKeys.length);
    assert.deepEqual(new Set(requests.map(request=>request.url)),new Set([airplaneArtwork.url,lacquerBoxArt.url,bedroomFolkPainting.url,...[...Object.values(comicArtwork),...keepsakeArt].map(art=>art.url)].map(url=>url.href)));
    for(const texture of assetTextures){assert(texture?.isCanvasTexture);assert.equal(texture.colorSpace,THREE.SRGBColorSpace);assert.notEqual(texture.userData.loaded,true);}
    assert.equal(face.material.map,paintingTexture);assert.equal(paintingTexture.userData.reference,'IMG_0055.jpeg');
    assert.deepEqual(pixel(imageCanvas,100,100),[48,40,36,255]);
    let ready=false;assets.ready.then(()=>{ready=true;});
    await Promise.all(requests.filter(request=>request.url!==bedroomFolkPainting.url.href).map(request=>release(request)));
    for(let i=0;i<16;i++)await Promise.resolve();
    assert.equal(ready,false,'The combined ready promise waits for the painting');
    assert.equal(face.material.map,paintingTexture);assert.equal(paintingTexture.image,imageCanvas);
  });

  await check('the deferred load fills that same canvas with every real painting pixel without mirroring or resampling',async()=>{
    await release(requests.find(request=>request.url===bedroomFolkPainting.url.href));
    assert.equal(await settled(assets.ready,'Bedroom artwork did not finish loading'),true);
    assert.equal(paintingTexture.image,imageCanvas);assert.equal(face.material.map,paintingTexture);
    assert(paintingTexture.version>initialVersion);assert.equal(paintingTexture.userData.loaded,true);
    assert.equal(imageCanvas.width,bedroomFolkPainting.width);assert.equal(imageCanvas.height,bedroomFolkPainting.height);
    assert.equal(pixelHash(imageCanvas),pixelHash(referenceCanvas),'All displayed canvas pixels equal the decoded WebP');
    assert.equal(paintingTexture.flipY,true);assert.deepEqual(paintingTexture.repeat.toArray(),[1,1]);
    assert.deepEqual(paintingTexture.offset.toArray(),[0,0]);assert.equal(paintingTexture.rotation,0);
    assetKeys.forEach((key,index)=>assert.equal(assets[key],assetTextures[index]));
  });

  await check('the painting faces north with upright unmirrored UVs and the photographed aspect',async()=>{
    bedroom.group.updateMatrixWorld(true);
    const positions=face.geometry.attributes.position,uvs=face.geometry.attributes.uv,normals=face.geometry.attributes.normal;
    assert.equal(face.geometry.index?.count??positions.count,6,'A single rectangle displays the complete artwork');
    const corners=[];
    for(let i=0;i<positions.count;i++){
      const point=new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(face.matrixWorld);
      const normal=new THREE.Vector3().fromBufferAttribute(normals,i).transformDirection(face.matrixWorld);
      assert(normal.z<-.9999,'The image surface faces north into the bedroom');
      corners.push({point,u:uvs.getX(i),v:uvs.getY(i)});
    }
    const mean=(key,value,axis)=>{const points=corners.filter(corner=>corner[key]===value);assert(points.length);return points.reduce((sum,corner)=>sum+corner.point[axis],0)/points.length;};
    assert(mean('u',0,'x')>mean('u',1,'x'),'Photograph-left maps to world east');
    assert(mean('v',1,'y')>mean('v',0,'y'),'The photograph remains upright');
    const width=mean('u',0,'x')-mean('u',1,'x'),height=mean('v',1,'y')-mean('v',0,'y');
    close(width/height,bedroomFolkPainting.width/bedroomFolkPainting.height,1e-5,'No artwork aspect distortion');
    const center=new THREE.Box3().setFromObject(face).getCenter(new THREE.Vector3());
    const northRay=new THREE.Raycaster(new THREE.Vector3(center.x,center.y,center.z-1),new THREE.Vector3(0,0,1));
    assert(northRay.intersectObject(face,false).length>0,'The surface is visible from the room side');
  });

  await check('the smaller lower painting fits the fixed bed and shelf composition beside the drummer shade',async()=>{
    const expectedHeight=.81*bedroomFolkPainting.height/bedroomFolkPainting.width;
    close(painting.x,6.94);close(painting.width,.81);close(painting.height,expectedHeight);close(painting.bottom,1.33);
    close(painting.geometryBounds.min[1],floorPlan.floorY+1.33);
    close(painting.geometryBounds.max[1],floorPlan.floorY+1.33+expectedHeight);
    assert.equal(painting.artworkTexture,'assets/bedroom/folk-painting-1987.webp');
    close(shelf.x,7.10);close(shelf.z,-1.995);close(shelf.width,1.27);close(shelf.depth,.27);close(shelf.height,1.13);
    close(bedroom.anchors.headboard.lowerY,.73);close(bedroom.anchors.headboard.upperY,1.13);
    const bed=item(bedroom,'child-bed');close(bed.x,7.10);close(bed.z,-3.18);close(bed.width,1.02);close(bed.depth,1.98);
    assert(painting.geometryBounds.max[0]<item(keepsakes,'child-yellow-drummer-lamp').geometryBounds.min[0]-.004,'The image and drummer shade retain positive horizontal clearance');
    assert(painting.geometryBounds.max[2]-painting.geometryBounds.min[2]<.009,'Only the thin backing sits behind the artwork');
  });

  await check('both shelf rows retain their photograph order and every keepsake rests on its physical support',async()=>{
    const bounds=shelf.geometryBounds;
    const room=floorPlan.rooms.find(room=>room.id==='child'),xs=room.polygon.map(point=>point[0]),zs=room.polygon.map(point=>point[1]);
    // The room's finish planes sit 3 mm inside the existing room boundary.
    const roomBounds={minX:Math.min(...xs)+.003,maxX:Math.max(...xs)-.003,minZ:Math.min(...zs)+.003,maxZ:Math.max(...zs)-.003};
    for(const [ids,surfaceY] of [[upperIds,1.13],[lowerIds,.73]]){
      let previous=Infinity;
      for(const id of ids){
        const record=item(keepsakes,id),b=record.geometryBounds;
        assert(record.x<previous,`${id}: photograph-left to right means decreasing world X`);previous=record.x;
        assert.equal(record.supportId,shelfId);close(record.supportSurfaceY,surfaceY);close(b.min[1],floorPlan.floorY+surfaceY);
        // A lampshade may overhang the shelf. Its physical base must remain
        // supported, while the complete lamp must clear the room and painting.
        const isDrummer=id==='child-yellow-drummer-lamp';
        const supported=isDrummer?(record.supportGeometryBounds??record.baseGeometryBounds):b;
        assert(supported?.min?.length===3&&supported?.max?.length===3,`${id}: measured physical support bounds`);
        close(supported.min[1],floorPlan.floorY+surfaceY);
        for(let axis=0;axis<3;axis++)assert(supported.min[axis]>=b.min[axis]-1e-6&&supported.max[axis]<=b.max[axis]+1e-6,`${id}: support bounds belong to the actual object`);
        assert(supported.min[0]>=bounds.min[0]-1e-6&&supported.max[0]<=bounds.max[0]+1e-6,`${id}: supported east/west bounds`);
        assert(supported.min[2]>=bounds.min[2]-1e-6&&supported.max[2]<=bounds.max[2]+1e-6,`${id}: supported north/south bounds`);
        if(isDrummer){
          assert(b.min[0]>=roomBounds.minX+.003&&b.max[0]<=roomBounds.maxX-.003,`${id}: complete shade clears the side walls`);
          assert(b.min[2]>=roomBounds.minZ+.003&&b.max[2]<=roomBounds.maxZ-.003,`${id}: complete shade clears the south wall`);
          assert(b.max[1]<floorPlan.wallTop-.01,`${id}: complete shade clears the ceiling`);
          assert(b.min[0]>painting.geometryBounds.max[0]+.004,`${id}: wider shade clears the painting`);
          close(b.max[1]-b.min[1],.5756333238990234,1e-6,'The larger shade preserves total lamp height');
        }else assert(b.max[2]<painting.geometryBounds.min[2]-.005,`${id}: remains in front of the wall painting`);
        if(surfaceY===.73)assert(b.max[1]<floorPlan.floorY+1.13-.034,`${id}: clears the board above`);
        assert.deepEqual(record.eras,[1987]);assert.equal(record.collide,false);assert.equal(record.facingDirection,'north');
      }
    }
    assert.equal(keepsakes.colliders.length,0,'Decorative shelf geometry adds no walking obstacles');
    assert(!bedroom.colliders.some(collider=>collider.furnishingId===paintingId),'The wall painting is non-blocking');
    for(const id of ['child-yellow-drummer-lamp','child-blue-soldier-lamp','child-yellow-drummer-lamp-1982','child-blue-soldier-lamp-1982'])close(item(keepsakes,id).uniformScale,.82);
  });

  await check('shared artwork and 1987 shelf objects honor year, comparison visibility, and cutaway together',async()=>{
    assert.deepEqual(painting.eras,[1981,1987]);
    const wallMeshes=meshes(bedroom.group).filter(mesh=>mesh.material.name==='child white bedroom wall finish');assert(wallMeshes.length);
    for(const year of [1987,1981,1987,1981,1987]){
      bedroom.setEra(year);keepsakes.setEra(year);
      assertVisible(bedroom,paintingId,true);assertVisible(bedroom,shelfId,year===1987);
      for(const id of [...upperIds,...lowerIds])assertVisible(keepsakes,id,year===1987);
      for(const id of ['child-yellow-drummer-lamp-1982','child-blue-soldier-lamp-1982'])assertVisible(keepsakes,id,year===1981);
      bedroom.setCutaway(true);assert(wallMeshes.every(mesh=>!visible(mesh)));assertVisible(bedroom,paintingId,true);
      bedroom.setVisible(false);keepsakes.setVisible(false);
      assertVisible(bedroom,paintingId,false);for(const id of upperIds)assertVisible(keepsakes,id,false);
      bedroom.setVisible(true);keepsakes.setVisible(true);assert(wallMeshes.every(mesh=>!visible(mesh)));
      bedroom.setCutaway(false);assert(wallMeshes.every(visible));assertVisible(bedroom,paintingId,true);
      for(const collider of bedroom.colliders)assert.equal(collider.enabled,collider.eras.includes(year));
    }
  });

  await check('loading and era changes preserve mesh, material, texture, item, and collider identities',async()=>{
    const current=[...meshes(bedroom.group),...meshes(keepsakes.group)];assert.equal(current.length,resources.length);
    resources.forEach(({mesh,geometry,material,map},index)=>{assert.equal(current[index],mesh);assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);assert.equal(mesh.material.map,map);});
    [...bedroom.items,...keepsakes.items].forEach((record,index)=>assert.equal(record,originalItems[index]));
    [...bedroom.colliders,...keepsakes.colliders].forEach((record,index)=>assert.equal(record,originalColliders[index]));
    assetKeys.forEach((key,index)=>assert.equal(assets[key],assetTextures[index]));
    assert.equal(requests.length,assetKeys.length);assert(requests.every(request=>request.releases===1));
  });

  await check('a missing painting settles on its stable placeholder without retrying or replacing the texture',async()=>{
    const offset=requests.length,failed=createBedroomPhotoAssets(THREE),texture=failed.folkPaintingTexture,placeholder=texture.image;
    const failedRequests=requests.slice(offset);assert.equal(failedRequests.length,assetKeys.length);
    await Promise.all(failedRequests.map(request=>release(request,{fail:request.url===bedroomFolkPainting.url.href})));
    assert.equal(await settled(failed.ready,'Missing painting did not settle'),false);
    assert.equal(failed.folkPaintingTexture,texture);assert.equal(texture.image,placeholder);assert.equal(texture.userData.loaded,false);
    assert.deepEqual(pixel(placeholder,100,100),[48,40,36,255]);assert.equal(requests.length,offset+assetKeys.length);
    assetKeys.forEach(key=>failed[key].dispose());
  });

  console.log(JSON.stringify({checks:results.length,paintingPixels:[imageCanvas.width,imageCanvas.height],paintingSizeMetres:[painting.width,painting.height],supportedShelfObjects:upperIds.length+lowerIds.length,years:[1981,1987],nativeWebGLVerified:false},null,2));
}finally{
  restoreGlobal('document',previousDocument);restoreGlobal('Image',previousImage);
  assetTextures.forEach(texture=>texture.dispose());
}
