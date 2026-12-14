#!/usr/bin/env node
// Actual procedural geometry, visibility, collision and reversibility checks.
// No WebGL, screenshots, source photos, network or synthetic rendered views.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';

const models=[buildGrounds(THREE,site),buildBackyardMemories(THREE,site),buildNeighborhood(THREE,site)];
const [grounds,backyard,neighborhood]=models,checks=[];
const meshes=root=>{const out=[];root.traverse(object=>{if(object.isMesh)out.push(object);});return out;};
const visible=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const itemMeshes=(model,id)=>meshes(model.group).filter(mesh=>mesh.userData.furnishingIds?.includes(id));
function close(a,b,tolerance=1e-5){assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);}
function check(name,test){test();checks.push(name);console.log(`PASS ${name}`);}
function vertexBounds(objects){
  const bounds=new THREE.Box3(),matrix=new THREE.Matrix4(),world=new THREE.Matrix4(),vertex=new THREE.Vector3();
  for(const mesh of objects){mesh.updateWorldMatrix(true,false);const p=mesh.geometry.attributes.position;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,matrix);world.multiplyMatrices(mesh.matrixWorld,matrix);}else world.copy(mesh.matrixWorld);
      for(let j=0;j<p.count;j++)bounds.expandByPoint(vertex.fromBufferAttribute(p,j).applyMatrix4(world));
    }
  }
  return bounds;
}
const size=bounds=>bounds.getSize(new THREE.Vector3());
const colliderBounds=c=>[c.minX,c.maxX,c.minY,c.maxY,c.minZ,c.maxZ];

check('the same anchored oak grows from the two approved young sizes into a broad forked future tree',()=>{
  const young=grounds.group.getObjectByName('front-oak-sapling'),mature=grounds.group.getObjectByName('Mature front oak at original sapling anchor');
  assert(young&&mature);
  for(const [year,height,width]of [[1981,1.524,1.04],[1987,2.7432,1.80]]){
    grounds.setEra(year);const bounds=vertexBounds(meshes(young)),extent=size(bounds);
    close(extent.y,height,1e-8);close(Math.max(extent.x,extent.z),width,1e-8);close(bounds.min.y,site.yardHeight,1e-8);
    assert(visible(young));assert(!visible(mature));assert.deepEqual(grounds.group.userData.vegetation.oak.anchor,[site.sapling.x,site.yardHeight,site.sapling.z]);
  }
  grounds.setEra(2026);assert(!visible(young));assert(visible(mature));
  assert.deepEqual(mature.position.toArray(),[site.sapling.x,site.yardHeight,site.sapling.z]);
  const extent=size(vertexBounds(meshes(mature)));assert(extent.x>14&&extent.y>9&&extent.z>12,'The mature oak must read as a large spreading shade tree');
  assert(mature.children.find(mesh=>mesh.name.includes('forked trunk'))?.geometry.attributes.position.count>3000,'Split limbs and roots are real 3D geometry');
  const trunk=grounds.colliders.find(c=>c.itemId==='front-oak-2026');assert(trunk.enabled);close((trunk.minX+trunk.maxX)/2,site.sapling.x);close((trunk.minZ+trunk.maxZ)/2,site.sapling.z);
});

check('the future palm-like plant has low spreading fronds on the other side of the walk',()=>{
  const palm=grounds.group.getObjectByName('Low radial palm-like front-yard plant');assert(palm&&visible(palm));
  const extent=size(vertexBounds(meshes(palm)));assert(extent.y>.8&&extent.y<1.8);assert(extent.x>2.7&&extent.z>2.7);
  assert(palm.position.x>site.house.frontDoorX&&site.sapling.x<site.house.frontDoorX);
  assert(palm.children.find(mesh=>mesh.name.includes('paired leaflets')).geometry.attributes.position.count>8000);
  for(const year of [1981,1987]){grounds.setEra(year);assert(!visible(palm));assert.equal(grounds.group.userData.vegetation.palm,null);assert(!grounds.colliders.find(c=>c.itemId==='front-palm-2026').enabled);}
});

check('foundation bushes grow in actual instance geometry while their individual roots stay fixed',()=>{
  const shrubs=grounds.group.getObjectByName('low-period-shrubs'),states=[];
  for(const year of [1981,1987,2026]){grounds.setEra(year);states.push({extent:size(vertexBounds([shrubs])),roots:grounds.group.userData.vegetation.shrubs.map(s=>s.anchor)});}
  assert(states[0].extent.y<states[1].extent.y*.85);assert(states[2].extent.y>states[1].extent.y*2);
  assert.deepEqual(states[0].roots,states[1].roots);assert.deepEqual(states[1].roots,states[2].roots);
  const door=site.house.frontDoorX;
  assert(!grounds.colliders.some(c=>c.enabled&&c.type==='tree'&&door>c.minX-.22&&door<c.maxX+.22&&.6>c.minZ-.22&&.6<c.maxZ+.22),'The front entrance stays open');
});

check('the future backyard contains only larger natural trees and overgrown bushes',()=>{
  backyard.setEra(2026);
  assert.deepEqual(backyard.items.filter(item=>item.active).map(item=>item.id).sort(),['backyard-cable-tree','backyard-overgrowth-2026','backyard-tire-tree']);
  for(const mesh of meshes(backyard.group).filter(visible))for(const id of mesh.userData.furnishingIds||[])assert.equal(backyard.items.find(item=>item.id===id).category,'vegetation');
  for(const collider of backyard.colliders.filter(c=>c.enabled))assert(['backyard-cable-tree','backyard-tire-tree'].includes(collider.itemId));
  for(const id of ['backyard-fort','backyard-fort-swings','backyard-hammock','backyard-pool','driveway-time-machine','backyard-child-picnic-table']){
    const batches=itemMeshes(backyard,id);assert(batches.length);assert(batches.every(mesh=>!visible(mesh)),`${id} leaked into 2026`);
  }
  assert.equal(backyard.play.fort.isAvailable(),false);for(const swing of backyard.play.swings)assert.equal(swing.isAvailable(),false);
  assert(backyard.group.userData.vegetation.futureShrubCount>=10);
  const {min,max}=backyard.items.find(item=>item.id==='backyard-overgrowth-2026').geometryBounds;
  assert(min[0]>=site.lot.x0&&max[0]<=site.lot.x1&&min[2]>=site.lot.z0&&max[2]<=site.lot.z1,'Overgrowth crown geometry stays inside our fences');
  for(const building of [site.house.main,site.house.westWing,site.house.eastWing,site.garage])assert(max[0]<=building.x0||min[0]>=building.x1||max[2]<=building.z0||min[2]>=building.z1,'Overgrowth stays clear of permanent buildings');
  backyard.setVisible(false);backyard.setEra(1987);backyard.setEra(2026);assert(meshes(backyard.group).every(mesh=>!visible(mesh)));
  backyard.setVisible(true);assert(itemMeshes(backyard,'backyard-overgrowth-2026').every(visible));
});

check('backyard tree geometry and its existing solid trunks grow together at fixed roots',()=>{
  for(const id of ['backyard-tire-tree','backyard-cable-tree']){
    const extents=[],solids=[];
    for(const year of [1981,1987,2026]){backyard.setEra(year);extents.push(size(vertexBounds(itemMeshes(backyard,id))));solids.push(colliderBounds(backyard.colliders.find(c=>c.itemId===id)));}
    close(extents[0].x/extents[1].x,.88);close(extents[0].y/extents[1].y,.88);close(extents[2].x/extents[1].x,1.95);close(extents[2].y/extents[1].y,1.70);
    close((solids[2][1]-solids[2][0])/(solids[1][1]-solids[1][0]),1.95);
    close((solids[2][3]-solids[2][2])/(solids[1][3]-solids[1][2]),1.70);
    for(const bounds of solids){close((bounds[0]+bounds[1])/2,backyard.items.find(item=>item.id===id).x);close((bounds[4]+bounds[5])/2,backyard.items.find(item=>item.id===id).z);}
  }
});

check('neighbor trees and hedges grow without moving any building or street furniture',()=>{
  const crowns=neighborhood.group.getObjectByName('Batched mature gray oak crowns'),hedges=neighborhood.group.getObjectByName('Batched low gray foundation hedges');
  const unchanged=neighborhood.colliders.filter(c=>c.type!=='neighborhood-tree').map(colliderBounds),states=[];
  for(const year of [1981,1987,2026]){
    neighborhood.setEra(year);states.push({trees:structuredClone(neighborhood.group.userData.vegetation.trees),crownHeight:size(vertexBounds([crowns])).y,hedgeHeight:size(vertexBounds([hedges])).y});
    assert.deepEqual(neighborhood.colliders.filter(c=>c.type!=='neighborhood-tree').map(colliderBounds),unchanged);
  }
  assert(states[0].crownHeight<states[1].crownHeight);assert(states[1].crownHeight<states[2].crownHeight);
  assert(states[0].hedgeHeight<states[1].hedgeHeight);assert(states[1].hedgeHeight<states[2].hedgeHeight);
  for(let i=0;i<states[0].trees.length;i++){
    assert.deepEqual(states[0].trees[i].anchor,states[1].trees[i].anchor);assert.deepEqual(states[1].trees[i].anchor,states[2].trees[i].anchor);
    assert(states[0].trees[i].dimensions.height<states[1].trees[i].dimensions.height);assert(states[1].trees[i].dimensions.height<states[2].trees[i].dimensions.height);
  }
});

check('neighbor foliage and architecture have natural source colors beneath the historical filter',()=>{
  const leaves=meshes(neighborhood.group).find(mesh=>mesh.material.name==='Neighbor green oak leaf clusters');assert(leaves.material.color.g>leaves.material.color.r&&leaves.material.color.g>leaves.material.color.b);
  const brick=meshes(neighborhood.group).find(mesh=>mesh.material.name==='Neighbor warm brick');assert(brick.material.color.r>brick.material.color.b);
  for(const mesh of meshes(neighborhood.group))assert.equal(mesh.userData.monochrome,true,'Historical ownership tags remain available to the property filter');
});

check('all era changes are reversible with stable geometry, materials, collider identities and clear future arrival',()=>{
  for(const model of models)model.setEra(1987);
  const snapshots=models.map(model=>({meshes:meshes(model.group).map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,positions:new Float32Array(mesh.geometry.attributes.position.array),instances:mesh.isInstancedMesh?new Float32Array(mesh.instanceMatrix.array):null})),colliders:[...model.colliders],bounds:model.colliders.map(colliderBounds)}));
  for(let repeat=0;repeat<4;repeat++)for(const year of [1981,2026,1987])for(const model of models)model.setEra(year);
  models.forEach((model,index)=>{
    const saved=snapshots[index],current=meshes(model.group);assert.deepEqual(current,saved.meshes.map(record=>record.mesh));assert.deepEqual(model.colliders,saved.colliders);assert.deepEqual(model.colliders.map(colliderBounds),saved.bounds);
    for(const record of saved.meshes){assert.equal(record.mesh.geometry,record.geometry);assert.equal(record.mesh.material,record.material);assert.deepEqual(record.geometry.attributes.position.array,record.positions);if(record.instances)assert.deepEqual(record.mesh.instanceMatrix.array,record.instances);}
  });
  for(const model of models)model.setEra(2026);
  for(const c of models.flatMap(model=>model.colliders).filter(c=>c.enabled!==false))assert(!(-9.26>c.minX-.22&&-9.26<c.maxX+.22&&4.55>c.minZ-.22&&4.55<c.maxZ+.22),'A new landscape solid blocks future arrival');
  for(const model of models){const era=model.getEra();assert.throws(()=>model.setEra(1986),/1981 or 1987/);assert.equal(model.getEra(),era);}
});

console.log(JSON.stringify({passed:true,groups:checks.length,frontOak:grounds.group.userData.vegetation.oak,backyardFutureItems:backyard.items.filter(item=>item.active).map(item=>item.id),neighborhoodTrees:neighborhood.metadata.treeCount,neighborhoodShrubs:neighborhood.metadata.shrubCount}));
