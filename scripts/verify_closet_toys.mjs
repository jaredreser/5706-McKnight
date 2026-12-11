// Actual shelf geometry, source-photo windows, era visibility and walking views.
// The separate asset check decodes originals and exercises their runtime loader.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {walkView} from '../dist/js/walk-view.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildClosetToyShelf,closetToyShelfLayout} from '../dist/js/closet-toy-shelf.js';
import {closetToyArtwork,toyPhotoCatalog} from '../dist/js/closet-toy-assets.js';

const args=process.argv.slice(2);
assert(args.length===0||(args.length===2&&args[0]==='--output'&&args[1]),
  'Usage: node scripts/verify_closet_toys.mjs [--output report.json]');
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);
const expectedIds=['rancor','wicket','tie-pilot','buzz-off','hordak','he-man','battle-armor-skeletor',
  'condor','granite','batman','superman','cy-kill','serpentor','recondo','copperhead','twin-twist','pretender-bumblebee'];
const model=buildClosetToyShelf(THREE,site,floorPlan);
const furnishings=buildFurnishings(THREE,site,floorPlan),interior=buildInterior(THREE,site,floorPlan);
const shelf=model.items.find(item=>item.id==='child-closet-toy-shelf');
const toys=model.items.filter(item=>item.toyId),scene=new THREE.Group();
scene.add(furnishings.group,interior.group);scene.updateMatrixWorld(true);model.group.updateMatrixWorld(true);
const results=[];
const check=(name,fn)=>{fn();results.push(name);console.log(`PASS ${name}`);};
const photoBatches=model.group.children.filter(object=>object.material?.userData?.role==='closet-toy-photograph');
const usedSources=new Set(Object.values(closetToyArtwork).map(art=>art.atlas||art.id));
let supportRays=0,uvChecks=0,triangles=0,garmentClearance=0;
const viewChecks=[];

check('17 unique requested toys and the intentional later Bumblebee are present',()=>{
  assert.equal(model.items.length,18);assert.equal(toys.length,17);
  assert.deepEqual(new Set(toys.map(item=>item.toyId)),new Set(expectedIds));
  assert.deepEqual(new Set(Object.keys(closetToyArtwork)),new Set(expectedIds));
  assert.equal(toys.filter(item=>item.displayRow==='lower').length,8);
  assert.equal(toys.filter(item=>item.displayRow==='upper').length,9);
  assert.equal(toys.find(item=>item.toyId==='pretender-bumblebee').intentionalMemoryException,true);
  assert.equal(closetToyArtwork['pretender-bumblebee'].releaseYear,1989);
});

check('shelves meet their back wall and clear the clothes, walking body and ceiling',()=>{
  const bounds=shelf.geometryBounds;
  close(bounds.min[0],3.66);close(bounds.max[0],5.54);
  close(bounds.min[2],-5.49);close(bounds.max[2],-5.16);
  close(bounds.min[1],floorPlan.floorY+closetToyShelfLayout.bottom);
  close(bounds.max[1],floorPlan.floorY+closetToyShelfLayout.bottom+closetToyShelfLayout.height);
  close(bounds.max[1],floorPlan.floorY+2.335);
  assert(floorPlan.wallTop-bounds.max[1]>.019);
  const garments=furnishings.items.filter(item=>item.roomId==='child-closet'&&/shirt|polo|tracksuit|uniform|clothes-rail/.test(item.id));
  assert(garments.length>=6);
  garmentClearance=bounds.min[1]-Math.max(...garments.map(item=>item.geometryBounds.max[1]));
  assert(garmentClearance>.08);
  assert.equal(model.colliders.length,1);
  assert(model.colliders[0].minY>floorPlan.floorY+1.85);
});

check('every photo keeps its source aspect and rests on a real board',()=>{
  for(const toy of toys){
    const bounds=toy.geometryBounds,art=closetToyArtwork[toy.toyId];
    const source=toyPhotoCatalog.find(photo=>photo.id===art.atlas);assert(source);
    assert.equal(art.transparent,false);assert.deepEqual(toy.eras,[1986]);assert.equal(toy.collide,false);
    close(bounds.max[0]-bounds.min[0],toy.width);close(bounds.max[1]-bounds.min[1],toy.height);
    close(toy.width/toy.height,toy.artworkAspect);close(toy.artworkAspect,art.width/art.height);
    const [u0,v0,u1,v1]=toy.artworkUVRect;
    close((u1-u0)*source.width,art.width);close((v1-v0)*source.height,art.height);
    close(bounds.min[1],toy.supportSurfaceY);
    assert(bounds.max[1]<floorPlan.wallTop-.02);
    assert(bounds.min[0]>3.66&&bounds.max[0]<5.54&&bounds.min[2]>-5.49&&bounds.max[2]<-5.16);
    if(toy.displayRow==='lower')assert(bounds.max[1]<floorPlan.floorY+2.16-.01);
    const ray=new THREE.Raycaster(new THREE.Vector3(toy.x,toy.supportSurfaceY+.008,toy.z),new THREE.Vector3(0,-1,0),0,.020);
    const hit=ray.intersectObject(model.group,true).find(result=>result.object.userData.furnishingIds.includes('child-closet-toy-shelf'));
    assert(hit,`${toy.toyId} has no board underneath`);close(hit.point.y,toy.supportSurfaceY);supportRays++;
  }
  const toy=id=>toys.find(item=>item.toyId===id);
  assert(toy('rancor').height>toy('tie-pilot').height*2);
  assert(toy('rancor').height>toy('wicket').height*3);
  for(const id of ['buzz-off','hordak','he-man','battle-armor-skeletor'])assert(toy(id).height>toy('recondo').height*1.3);
  close(toy('twin-twist').requestedHeight,.10);
});

check('source photographs share materials and their actual mesh UVs stay inside the declared crops',()=>{
  assert.equal(photoBatches.length,usedSources.size);
  for(const source of usedSources)assert(toyPhotoCatalog.some(photo=>photo.id===source));
  for(const mesh of model.group.children){
    if(!mesh.isMesh)continue;
    triangles+=(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3;
    for(const [name,attribute]of Object.entries(mesh.geometry.attributes))assert([...attribute.array].every(Number.isFinite),`Nonfinite ${name}`);
    if(!photoBatches.includes(mesh))continue;
    assert.equal(mesh.material.transparent,false);assert.equal(mesh.material.depthWrite,true);
    assert.equal(mesh.material.alphaTest,0);assert.equal(mesh.material.roughness,1);assert.equal(mesh.material.side,THREE.DoubleSide);
    assert.equal(mesh.geometry.attributes.position.count,mesh.userData.furnishingIds.length*6);
    for(let i=0;i<mesh.userData.furnishingIds.length;i++){
      const toy=toys.find(item=>item.id===mesh.userData.furnishingIds[i]);assert(toy);
      const uv=mesh.geometry.attributes.uv,us=[],vs=[];
      for(let vertex=0;vertex<6;vertex++){us.push(uv.getX(i*6+vertex));vs.push(uv.getY(i*6+vertex));}
      close(Math.min(...us),toy.artworkUVRect[0]);close(Math.min(...vs),toy.artworkUVRect[1]);
      close(Math.max(...us),toy.artworkUVRect[2]);close(Math.max(...vs),toy.artworkUVRect[3]);uvChecks++;
    }
  }
  assert.equal(uvChecks,17);
});

check('1982 has an empty shelf and 1986 restores all photographs without changing collisions',()=>{
  for(const era of [1982,1986]){
    model.setEra(era);assert.equal(model.items.filter(item=>item.active).length,era===1982?1:18);
    assert.equal(model.colliders[0].enabled,true);assert(photoBatches.every(mesh=>mesh.visible===(era===1986)));
  }
  model.setVisible(false);assert(model.group.children.every(mesh=>!mesh.visible));assert.equal(model.colliders[0].enabled,false);
  model.setEra(1982);model.setVisible(true);assert(photoBatches.every(mesh=>!mesh.visible));assert.equal(model.colliders[0].enabled,true);
  model.setEra(1986);assert(photoBatches.every(mesh=>mesh.visible));
});

check('a walking visitor can see every photo through the real doorway within the real pitch limit',()=>{
  const app=fs.readFileSync(new URL('../dist/js/app.js',import.meta.url),'utf8');
  const clamp=app.match(/walkPitch\s*=\s*THREE\.MathUtils\.clamp\([^,]+,\s*(-?[\d.]+),\s*([\d.]+)\)/);
  assert(clamp,'Could not read the current walking pitch limit');const maximumPitch=Number(clamp[2]);
  const visible=object=>{for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;return true;};
  const colliders=[...furnishings.colliders,...interior.colliders];
  for(const z of [-4.70,-4.65,-4.55]){
    const x=4.60,eye=new THREE.Vector3(x,floorPlan.floorY+walkView.eyeHeight,z);
    const blockers=colliders.filter(collider=>collider.enabled!==false&&(collider.maxY??Infinity)>floorPlan.floorY+.06&&
      (collider.minY??-Infinity)<floorPlan.floorY+1.85&&x>collider.minX-.22&&x<collider.maxX+.22&&z>collider.minZ-.22&&z<collider.maxZ+.22);
    assert.equal(blockers.length,0);let maxPitch=0,rays=0;
    for(const toy of toys)for(const [sx,sy]of [[0,.5],[0,.95],[-.45,.5],[.45,.5]]){
      const target=new THREE.Vector3(toy.x+sx*toy.width,floorPlan.floorY+toy.bottom+sy*toy.height,toy.z);
      const direction=target.clone().sub(eye),length=direction.length(),pitch=Math.atan2(direction.y,Math.hypot(direction.x,direction.z));
      assert(pitch<=maximumPitch,`${toy.toyId} exceeds the live walking pitch limit`);maxPitch=Math.max(maxPitch,pitch);
      const ray=new THREE.Raycaster(eye,direction.normalize(),.001,length+.0001);
      const hit=ray.intersectObject(scene,true).find(result=>visible(result.object));
      assert(hit&&hit.distance>=length-.0001,`${toy.toyId} obscured from ${z}: ${hit?.object.name}`);rays++;
    }
    viewChecks.push({eye:eye.toArray(),rays,maxPitchDegrees:maxPitch*180/Math.PI,allowedPitchDegrees:maximumPitch*180/Math.PI,avatarBlocked:false});
  }
});

const report={checks:results,uniqueToys:17,lowerTier:8,upperTier:9,shelfBounds:shelf.geometryBounds,
  garmentClearance,walkingBodyClearance:model.colliders[0].minY-(floorPlan.floorY+1.85),supportRays,uvChecks,
  materialBatches:model.group.children.length,photoSourceBatches:photoBatches.length,triangles,
  items:model.items.length,colliders:model.colliders.length,viewChecks,placements:model.placements,
  eraChecksPassed:true,finiteGeometry:true};
if(args.length){const filename=path.resolve(args[1]);fs.mkdirSync(path.dirname(filename),{recursive:true});fs.writeFileSync(filename,JSON.stringify(report,null,2)+'\n');}
console.log(`\n${results.length} closet-toy geometry and walking-view checks passed.`);
console.log(JSON.stringify({...report,checks:undefined,placements:undefined},null,2));
