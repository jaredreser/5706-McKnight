#!/usr/bin/env node
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';

const model=buildFurnishings(THREE,site,floorPlan);
const group=model.group.children.find(group=>group.name==='Childhood cap and Mickey plush');
assert(group,'The personal items are integrated into the actual furnishings');
const items=model.items.filter(item=>/child-(astros-cap|mickey-plush)/.test(item.id));
const meshes=[];group.traverse(object=>{if(object.isMesh)meshes.push(object);});
const allMeshes=[];model.group.traverse(object=>{if(object.isMesh)allMeshes.push(object);});
const record=id=>{const item=model.items.find(item=>item.id===id);assert(item,`Missing ${id}`);return item;};
const batches=id=>meshes.filter(mesh=>mesh.userData.furnishingIds.includes(id));
const parts=id=>batches(id).flatMap(mesh=>mesh.userData.parts);
const effectiveVisible=mesh=>{for(let node=mesh;node;node=node.parent)if(!node.visible)return false;return true;};
const box=item=>new THREE.Box3(new THREE.Vector3(...item.geometryBounds.min),new THREE.Vector3(...item.geometryBounds.max));
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const overlap=(a,b)=>['x','y','z'].every(axis=>Math.min(a.max[axis],b.max[axis])-Math.max(a.min[axis],b.min[axis])>1e-5);
const check=(name,fn)=>{fn();console.log(`PASS ${name}`);};
const capIds=['child-astros-cap-1981','child-astros-cap'],mickeyId='child-mickey-plush';
const initialResources=meshes.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material}));

check('one cap rests on the correct real furniture top in each historical era',()=>{
  assert.equal(items.length,3);
  for(const [year,id,supportId]of [[1981,capIds[0],'child-drawers'],[1987,capIds[1],'child-north-desk']]){
    model.setEra(year);const cap=record(id),support=record(supportId),bounds=box(cap);
    assert.equal(cap.supportId,supportId);assert(support.active);assert(cap.active);
    assert.equal(items.filter(item=>item.active&&item.id.startsWith('child-astros-cap')).length,1);
    assert(batches(id).every(effectiveVisible));
    assert(batches(capIds.find(other=>other!==id)).every(mesh=>!effectiveVisible(mesh)));
    close(bounds.min.y,floorPlan.floorY+support.bottom+support.height);
    assert(bounds.min.x>support.x-support.width/2+.02);assert(bounds.max.x<support.x+support.width/2-.02);
    assert(bounds.min.z>support.z-support.depth/2+.02);assert(bounds.max.z<support.z+support.depth/2,'The forward-facing bill must remain on the furniture top');
  }
  assert.deepEqual(record(capIds[0]).geometryBounds,record(capIds[1]).geometryBounds);
});

check('the curved cap keeps an open mesh back and readable embroidered star and H',()=>{
  model.setEra(1987);model.group.updateMatrixWorld(true);
  const cap=record(capIds[1]),capMeshes=batches(cap.id),allParts=parts(cap.id),origin=cap.placementOrigin;
  assert.equal(cap.photoReference,'IMG_0262.webp');assert.equal(group.userData.privatePhotoEmbedded,false);
  assert.equal(cap.facingDirection,'south','The H and star face into the room from the north desk');
  const meshBack=capMeshes.find(mesh=>mesh.material.name==='Astros cap open navy mesh back');
  const solidFront=capMeshes.find(mesh=>mesh.material.name==='Astros cap navy woven front and bill');
  assert(meshBack.material.alphaMap?.isDataTexture);assert.equal(meshBack.material.alphaTest,.5);
  const alpha=meshBack.material.alphaMap.image.data;
  assert(alpha.some((value,index)=>index%4===1&&value===0));assert(alpha.some((value,index)=>index%4===1&&value===255));
  assert.equal(solidFront.material.alphaMap,null,'Mesh perforations must not cut through the front');
  assert.equal(allParts.filter(name=>name==='curved parallel bill stitching').length,5);
  assert(allParts.includes('curved navy cap bill underside'));
  assert(allParts.includes('slanted orange five point Astros star'));assert(allParts.includes('white serif H over orange star'));
  const cast=(localX,localY)=>{
    const ray=new THREE.Raycaster(new THREE.Vector3(origin.x+localX,origin.y+localY,origin.z+.5),new THREE.Vector3(0,0,-1),0,1);
    return ray.intersectObjects(capMeshes.filter(effectiveVisible),false)[0];
  };
  for(const [x,y]of [[0,.062],[-.013,.076],[.013,.048]])assert.equal(cast(x,y)?.object.material.name,'Astros cap warm white embroidered H','The H must sit on the outside of the curved crown');
  assert.equal(cast(-.004,.096)?.object.material.name,'Astros cap orange embroidered star');
  const top=cast(.045,.09);assert(top&&top.face.normal.z>.25,'The solid crown must face outward after batching');
  assert(cap.height>.11&&cap.height<.15);assert(cap.width>.19&&cap.width<.22);assert(cap.depth>.26&&cap.depth<.30);
});

check('Mickey is a small seated bed toy with a clear face, two ears and familiar cloth details',()=>{
  model.setEra(1987);model.group.updateMatrixWorld(true);
  const mickey=record(mickeyId),bounds=box(mickey),bed=record('child-bed'),bedAnchor=model.bedroomAnchors.bed;
  assert.equal(mickey.supportId,bed.id);assert.equal(mickey.facingDirection,'west');assert.deepEqual(mickey.eras,[1987]);
  close(bounds.min.y,floorPlan.floorY+bedAnchor.topY);assert(mickey.height>=.25&&mickey.height<=.30);
  assert(bounds.min.x>bed.x-bed.width/2+.03&&bounds.max.x<bed.x+bed.width/2-.03);
  assert(bounds.min.z>bed.z-bed.depth/2+.03&&bounds.max.z<bed.z+bed.depth/2-.03);
  const names=parts(mickeyId);
  for(const name of ['Mickey round black mouse ear','Mickey white shorts button','Mickey soft white mitten glove','Mickey oversized soft yellow shoe'])assert.equal(names.filter(part=>part===name).length,2,name);
  for(const mesh of batches(mickeyId))assert(mesh.material.roughness>=.7,'The toy should retain a cloth appearance');
  const ray=new THREE.Raycaster(new THREE.Vector3(bounds.min.x-.25,mickey.placementOrigin.y+.194,mickey.placementOrigin.z),new THREE.Vector3(1,0,0),0,.7);
  const hit=ray.intersectObjects(allMeshes.filter(effectiveVisible),false)[0];
  assert(hit?.object.userData.furnishingIds?.includes(mickeyId),'Mickey must be visible from the open room side');
  assert.equal(hit.object.material.name,'Mickey dark stitched eyes and nose');
});

check('the new belongings clear the existing desktop display, lamps, bed toys and pillow',()=>{
  const cap=box(record(capIds[1]));
  for(const id of ['child-duck','child-shells','child-pinocchio','child-kachina','child-blue-soldier-lamp','child-yellow-drummer-lamp-1982'])assert(!overlap(cap,box(record(id))),`Cap overlaps ${id}`);
  const mickey=box(record(mickeyId));
  for(const id of ['child-stuffed-tiger','child-red-yarn-rag-doll','child-yellow-cloth-animal','child-patchwork-quilt'])assert(!overlap(mickey,box(record(id))),`Mickey overlaps ${id}`);
  const bed=model.bedroomAnchors.bed;
  const pillow=new THREE.Box3(new THREE.Vector3(bed.x-.395,floorPlan.floorY+.60,bed.z+.55-.195),new THREE.Vector3(bed.x+.395,floorPlan.floorY+.73,bed.z+.55+.195));
  assert(!overlap(mickey,pillow));
  assert(!model.colliders.some(collider=>items.some(item=>item.id===collider.furnishingId)),'Small supported belongings must not create walking barriers');
});

check('nursery and future transitions hide the right items and restore without new resources',()=>{
  for(const year of [1981,2026,1987,2026,1981,1987]){
    model.setEra(year);
    for(const item of items){assert.equal(item.active,item.eras.includes(year));for(const mesh of batches(item.id))assert.equal(effectiveVisible(mesh),item.eras.includes(year));}
  }
  model.setVisible(false);model.setEra(1981);model.setEra(1987);
  assert(meshes.every(mesh=>!effectiveVisible(mesh)));
  model.setVisible(true);assert(batches(mickeyId).every(effectiveVisible));
  for(const {mesh,geometry,material}of initialResources){assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);}
  assert(meshes.filter(effectiveVisible).length<=14,'The details use a modest number of material batches');
  for(const mesh of meshes)for(const value of mesh.geometry.attributes.position.array)assert(Number.isFinite(value));
});

console.log('\n5 childhood personal-item checks passed. Mickey: 28.6 cm; one supported cap per historical era.');
