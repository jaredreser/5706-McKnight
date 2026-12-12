#!/usr/bin/env node
// Focused shape, placement and era checks for the photographed 1981 toys.
// Uses the actual batched meshes; no browser or WebGL result is claimed.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan,pointInPolygon} from '../dist/js/floorplan.js';
import {buildBabyPlayroomToys} from '../dist/js/baby-playroom-toys.js';
import {buildFurnishings} from '../dist/js/furnishings.js';

const toyModel=buildBabyPlayroomToys(THREE,site,floorPlan),checks=[];
const ids=['baby-wooden-rocking-horse','baby-colored-ring-stack','baby-loose-yellow-ring'];
const check=(name,fn)=>{fn();checks.push(name);console.log(`PASS ${name}`);};
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const item=id=>{const value=toyModel.items.find(record=>record.id===id);assert(value,`Missing ${id}`);return value;};
const meshes=id=>toyModel.group.children.filter(mesh=>mesh.isMesh&&mesh.userData.furnishingIds?.includes(id));
const visible=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const horse=item(ids[0]),stack=item(ids[1]),loose=item(ids[2]),floor=floorPlan.floorY+.008;
const ray=new THREE.Raycaster();
const hits=(origin,direction,targets)=>{ray.set(new THREE.Vector3(...origin),new THREE.Vector3(...direction));return ray.intersectObjects(targets,false);};

check('the integrated 1981 inventory contains the two photographed toys and their separate loose ring',()=>{
  assert.deepEqual(toyModel.items.map(record=>record.id),ids);
  assert.equal(horse.sourcePhoto,'IMG_0051.jpeg');assert.equal(stack.sourcePhoto,'IMG_0048(1).jpeg');assert.equal(loose.sourcePhoto,stack.sourcePhoto);
  for(const record of toyModel.items){assert.deepEqual(record.eras,[1981]);assert.equal(record.roomId,'family');assert.equal(record.placementInferred,true);}
  assert.equal(toyModel.getEra(),1987);assert(toyModel.items.every(record=>!record.active));
  const integrated=buildFurnishings(THREE,site,floorPlan);integrated.setEra(1981);
  for(const id of ids)assert.equal(integrated.items.filter(record=>record.id===id&&record.active).length,1);
  assert.match(integrated.getRoomSummary('family'),/wooden rocking horse/);
  const horseSolid=integrated.colliders.find(collider=>collider.furnishingId===horse.id);assert(horseSolid?.enabled);
  for(const other of integrated.colliders.filter(collider=>collider.roomId==='family'&&collider.enabled&&collider!==horseSolid)){
    const overlap=horseSolid.minX<other.maxX&&horseSolid.maxX>other.minX&&horseSolid.minZ<other.maxZ&&horseSolid.maxZ>other.minZ;
    assert(!overlap,`The rocker overlaps ${other.furnishingId}`);
  }
  integrated.setEra(1987);for(const id of ids)assert.equal(integrated.items.find(record=>record.id===id).active,false);
  assert.equal(horseSolid.enabled,false);
});

toyModel.setEra(1981);toyModel.group.updateMatrixWorld(true);
check('the rocker has two deep swept panels, a genuinely curved neck opening, and the photographed painted details',()=>{
  const horseMeshes=meshes(horse.id),parts=horseMeshes.flatMap(mesh=>mesh.userData.parts||[]);
  assert.equal(parts.filter(name=>/deep swept wooden rocker panel/.test(name)).length,2);
  assert.equal(parts.filter(name=>name==='individual ivory painted mane stripe').length,44);
  assert.equal(parts.filter(name=>name==='ivory almond-shaped painted horse eye').length,2);
  assert.equal(parts.filter(name=>name==='upturned curved wooden hand grip').length,2);
  const panelHits=hits([horse.x+1,floor+.20,horse.z],[-1,0,0],horseMeshes);
  assert(panelHits.some(hit=>hit.point.x>horse.x+.13),'The near deep side panel is real geometry');
  assert(panelHits.some(hit=>hit.point.x<horse.x-.13),'The far deep side panel is real geometry');
  assert(!panelHits.some(hit=>Math.abs(hit.point.x-horse.x)<.10),'The paired rocker panels leave their center open');
  assert(hits([horse.x+1,floor+.666,horse.z+.402],[-1,0,0],horseMeshes).length,'The downward-curved horse head is present');
  assert.equal(hits([horse.x+1,floor+.54,horse.z+.265],[-1,0,0],horseMeshes).length,0,'The curved head/neck silhouette preserves its open throat');
  let lowEnd=Infinity;
  for(const mesh of horseMeshes){
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){const point=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);if(Math.abs(point.z-horse.z)>.50)lowEnd=Math.min(lowEnd,point.y);}
  }
  assert(lowEnd>floor+.09,'Both long rocker ends rise above the center contact');
});

check('five broad hollow rings decrease in size and stack in the observed color order around the red cone',()=>{
  assert.deepEqual(stack.ringColorsBottomToTop,['pink','orange','red','blue','green']);assert.equal(stack.stackedRingCount,5);
  const names=['broad pink bottom donut','orange donut','red donut','blue donut','green top donut'];
  let previousRadius=Infinity,previousCenterY=-Infinity;
  for(const name of names){
    const found=meshes(stack.id).filter(mesh=>mesh.material.name.endsWith(name));assert.equal(found.length,1,`${name} uses a real colored ring mesh`);
    const mesh=found[0],p=mesh.geometry.attributes.position;let inner=Infinity,outer=0,minY=Infinity,maxY=-Infinity;
    for(let i=0;i<p.count;i++){const x=p.getX(i)-stack.x,z=p.getZ(i)-stack.z,r=Math.hypot(x,z);inner=Math.min(inner,r);outer=Math.max(outer,r);minY=Math.min(minY,p.getY(i));maxY=Math.max(maxY,p.getY(i));}
    assert(inner>.017,'Each donut retains an open center around the post');
    assert(outer<previousRadius&&outer>.06,'The colored rings taper toward the top');
    assert((minY+maxY)/2>previousCenterY&&maxY-minY>.035,'Chunky rings stack vertically rather than becoming flat painted bands');
    previousRadius=outer;previousCenterY=(minY+maxY)/2;
  }
  const redPost=meshes(stack.id).find(mesh=>mesh.material.name==='ring stack glossy red tapered post');assert(redPost);
  assert(new THREE.Box3().setFromObject(redPost).max.y>previousCenterY+.07,'The red cone remains visible above the top ring');
  assert.equal(hits([loose.x,2,loose.z],[0,-1,0],meshes(loose.id)).length,0,'The separate yellow ring has a real open center');
  assert(hits([loose.x+.044,2,loose.z],[0,-1,0],meshes(loose.id)).length>0,'The yellow donut body rests beside the stack');
});

check('the toys touch the rug, stay inside the family room, and only the large rocker adds a collider',()=>{
  const room=floorPlan.rooms.find(record=>record.id==='family');
  for(const record of toyModel.items){
    close(record.geometryBounds.min[1],floor);assert(record.geometryBounds.max[1]<floorPlan.wallTop);
    for(const point of record.footprint)assert(pointInPolygon(...point,room.polygon),`${record.id} stays inside the family room`);
  }
  assert.equal(toyModel.colliders.length,1);const solid=toyModel.colliders[0];assert.equal(solid.furnishingId,horse.id);
  const b=horse.geometryBounds;assert(b.min[0]>=solid.minX&&b.max[0]<=solid.maxX&&b.min[2]>=solid.minZ&&b.max[2]<=solid.maxZ);
  assert.equal(stack.collide,false);assert.equal(loose.collide,false);assert.equal(loose.relatedItemId,stack.id);
});

check('1981-only visibility and the rocker obstacle compose with comparison mode without rebuilding',()=>{
  const resources=toyModel.group.children.map(mesh=>[mesh,mesh.geometry,mesh.material]),records=[...toyModel.items],collider=toyModel.colliders[0];
  for(const year of [1981,1987,1981,1987,1981]){
    toyModel.setEra(year);for(const id of ids)assert(meshes(id).every(mesh=>visible(mesh)===(year===1981)));
    assert.equal(collider.enabled,year===1981);
    toyModel.setVisible(false);assert(toyModel.group.children.every(mesh=>!visible(mesh)));assert.equal(collider.enabled,false);
    toyModel.setVisible(true);assert.equal(collider.enabled,year===1981);
  }
  resources.forEach(([mesh,geometry,material],index)=>{assert.equal(toyModel.group.children[index],mesh);assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);});
  records.forEach((record,index)=>assert.equal(toyModel.items[index],record));assert.equal(toyModel.colliders[0],collider);
});

console.log(JSON.stringify({checks:checks.length,toyRecords:toyModel.items.length,colliders:toyModel.colliders.length,selectedEra:1981,horseBounds:horse.geometryBounds,nativeWebGLVerified:false},null,2));
