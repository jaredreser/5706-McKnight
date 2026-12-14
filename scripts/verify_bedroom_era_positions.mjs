#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';

const model=buildFurnishings(THREE,site,floorPlan),meshes=[];
model.group.traverse(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
const record=id=>{const item=model.items.find(item=>item.id===id);assert(item,`Missing ${id}`);return item;};
const batches=id=>meshes.filter(mesh=>mesh.userData.furnishingIds?.includes(id));
const visible=mesh=>{for(let node=mesh;node;node=node.parent)if(!node.visible)return false;return true;};
const bounds=list=>{
  model.group.updateMatrixWorld(true);
  const result=new THREE.Box3();for(const mesh of list)result.union(new THREE.Box3().setFromObject(mesh,true));return result;
};
const near=(a,b,tolerance=2e-6)=>assert(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);
const check=(name,fn)=>{fn();console.log('PASS '+name);};
const bear=record('child-small-brown-plush'),bearMeshes=batches(bear.id);
const pose=()=>JSON.parse(JSON.stringify(Object.fromEntries(
  ['x','z','bottom','supportId','supportSurfaceY','geometryBounds','footprint','placementOrigin'].map(key=>[key,bear[key]]))));
const floorPose=pose();
const hashGeometry=mesh=>createHash('sha256').update(new Uint8Array(mesh.geometry.attributes.position.array.buffer))
  .update(new Uint8Array(mesh.geometry.index.array.buffer)).digest('hex');
const resources=bearMeshes.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,hash:hashGeometry(mesh)}));

check('the one existing brown bear sits fully inside the actual 1981 crib mattress',()=>{
  assert.equal(model.items.filter(item=>item.id===bear.id).length,1);
  assert(bearMeshes.length>0);
  for(const mesh of bearMeshes)assert.deepEqual(mesh.userData.furnishingIds,[bear.id],'Other furnishings cannot move with the bear');
  model.setEra(1981);
  const mattress=batches('child-crib-1982').filter(mesh=>mesh.material.name==='1981 crib flat yellow mattress cover');
  assert.equal(mattress.length,1);
  const support=bounds(mattress),actual=bounds(bearMeshes);
  near(actual.min.y,support.max.y);
  for(const axis of ['x','z']){
    assert(actual.min[axis]>support.min[axis]+.02,'Bear extends through the crib edge');
    assert(actual.max[axis]<support.max[axis]-.02,'Bear extends through the crib edge');
  }
  assert.equal(bear.supportId,'child-crib-1982');assert(bear.active);assert(bearMeshes.every(visible));
  actual.min.toArray().forEach((value,axis)=>near(value,bear.geometryBounds.min[axis]));
  actual.max.toArray().forEach((value,axis)=>near(value,bear.geometryBounds.max[axis]));
  assert(!model.colliders.some(collider=>collider.furnishingId===bear.id));
});

check('repeated era changes restore the carpet pose and reuse the same indexed bear geometry',()=>{
  for(const year of [1987,1981,2026,1987,1981,1987]){
    model.setEra(year);model.update(1/60);
    assert.equal(bear.active,year!==2026);
    assert(bearMeshes.every(mesh=>visible(mesh)===(year!==2026)));
    assert(bearMeshes.every(mesh=>mesh.matrixAutoUpdate===false),'Era placement should not add per-frame matrix work');
    const actual=bounds(bearMeshes);
    actual.min.toArray().forEach((value,axis)=>near(value,bear.geometryBounds.min[axis]));
    actual.max.toArray().forEach((value,axis)=>near(value,bear.geometryBounds.max[axis]));
    if(year===1987){assert.deepEqual(pose(),floorPose);near(actual.min.y,floorPlan.floorY+.006);}
  }
  for(const {mesh,geometry,material,hash} of resources){
    assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);assert.equal(hashGeometry(mesh),hash);
  }
});

check('the existing 1987 sailboat rests on the actual red rocking-chair cushion',()=>{
  model.setEra(1987);model.group.updateMatrixWorld(true);
  const boat=record('child-blue-sailboat'),seat=model.bedroomAnchors.rockerSeat;
  const boatBounds=bounds(batches(boat.id)),chairMeshes=batches('child-rocking-chair');
  assert.deepEqual(boat.eras,[1987]);assert.equal(boat.supportId,'child-rocking-chair');
  near(boatBounds.min.y,floorPlan.floorY+seat.topY);
  assert(boatBounds.min.x>seat.x-seat.width/2+.02&&boatBounds.max.x<seat.x+seat.width/2-.02);
  assert(boatBounds.min.z>seat.z-seat.depth/2+.02&&boatBounds.max.z<seat.z+seat.depth/2-.02);
  for(const [dx,dz] of [[0,0],[-.09,0],[.09,0],[0,-.025],[0,.025]]){
    const ray=new THREE.Raycaster(new THREE.Vector3(boat.x+dx,boatBounds.min.y+.02,boat.z+dz),new THREE.Vector3(0,-1,0),0,.08);
    const hit=ray.intersectObjects(chairMeshes,false)[0];
    assert(hit,'The hull is suspended above the actual chair');
    assert.equal(hit.object.material.name,'child rocker red upholstery');near(hit.point.y,boatBounds.min.y);
  }
  assert(!model.colliders.some(collider=>collider.furnishingId===boat.id));
  model.setEra(1981);assert(!boat.active);assert(batches(boat.id).every(mesh=>!visible(mesh)));
  assert(record('child-rocking-chair').active);
});

check('the 1981 table has no bowl, live fish, gravel, water, seaweed or goldfish greeting',()=>{
  const table=record('child-goldfish-table'),fishItems=model.items.filter(item=>item.goldfishIndex);
  assert.equal(fishItems.length,2);
  const bowlAndFish=[record('child-goldfish-bowl'),...fishItems];
  const greeting=model.interactives.find(item=>item.id==='child-goldfish-names');assert(greeting);
  for(const year of [1981,1987,2026,1981,1987]){
    model.setEra(year);
    assert.equal(table.active,year!==2026);
    for(const item of bowlAndFish){
      assert.equal(item.active,year===1987);
      assert(batches(item.id).every(mesh=>visible(mesh)===(year===1987)));
    }
    assert.equal(greeting.isAvailable(),year===1987);
    assert.equal(greeting.activate(),year===1987?'These fish are named Sillundee and Killundee.':null);
  }
  model.setVisible(false);assert(!greeting.isAvailable());assert.equal(greeting.activate(),null);
  model.setVisible(true);assert(greeting.isAvailable());
});

console.log('\n4 bedroom era-position checks passed using actual transformed geometry, support raycasts and resource identity.');
