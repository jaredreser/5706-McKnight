#!/usr/bin/env node
// Inspect real batched geometry and collisions. These checks do not claim a
// native WebGL visual review or historically measured neighboring footprints.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {applyPropertyColor} from '../dist/js/property-color.js';

const baselineSite={...site,neighborhood:{...site.neighborhood,rearLots:[],rearFences:[]}};
const baseline=buildNeighborhood(THREE,baselineSite),model=buildNeighborhood(THREE,site);
const grounds=buildGrounds(THREE,site),backyard=buildBackyardMemories(THREE,site);
const rearIds=new Set([...site.neighborhood.rearLots,...site.neighborhood.rearFences].map(item=>item.id));
const records=new Map(),resources=[],meshes=[];
model.group.updateMatrixWorld(true);
const point=new THREE.Vector3();
model.group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  meshes.push(mesh);
  for(const range of mesh.userData.rearContextRanges??[]){
    if(!records.has(range.id))records.set(range.id,{bounds:new THREE.Box3(),ranges:[],materials:new Set()});
    const record=records.get(range.id),position=mesh.geometry.attributes.position;
    for(let i=range.start;i<range.start+range.count;i++)record.bounds.expandByPoint(point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));
    record.ranges.push({mesh,...range});record.materials.add(mesh.material);
    resources.push({mesh,geometry:mesh.geometry,material:mesh.material,start:range.start,count:range.count,
      positions:new Float32Array(position.array.slice(range.start*3,(range.start+range.count)*3))});
  }
});
let passed=0;
const check=(name,fn)=>{fn();passed++;console.log(`PASS ${name}`);};
const close=(a,b,tolerance=1e-5)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ&&a.minY<b.maxY&&a.maxY>b.minY;
const blocked=(x,z,colliders,radius=.22)=>{
  const ground=surfaceHeight(x,z);
  return colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>ground+.055&&(c.minY??-Infinity)<ground+1.50&&
    x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
};
const segmentClear=(a,b,colliders)=>{
  const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);
  for(let i=0;i<=steps;i++){const t=i/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    assert(x>=site.bounds.x0+.22&&x<=site.bounds.x1-.22&&z>=site.bounds.z0+.22&&z<=site.bounds.z1-.22);
    assert(!blocked(x,z,colliders),`Walking route blocked at ${x.toFixed(3)}, ${z.toFixed(3)}`);
  }
};

check('three rear homes occupy the north, northwest and northeast positions without new street drives',()=>{
  assert.deepEqual(site.neighborhood.rearLots.map(lot=>lot.id),['rear-north','rear-northwest','rear-northeast']);
  assert.equal(baseline.metadata.houseCount,19);assert.equal(model.metadata.houseCount,22);assert.equal(model.metadata.rearHouseCount,3);
  close(site.neighborhood.rearLots[0].houseX,(site.lot.x0+site.lot.x1)/2);
  assert(site.neighborhood.rearLots[1].houseX<site.lot.x0);assert(site.neighborhood.rearLots[2].houseX>site.lot.x1);
  assert.equal(site.neighborhood.lots.length,19);assert.equal(site.neighborhood.paving.length,38);
  assert.deepEqual(model.metadata.mailboxes,baseline.metadata.mailboxes);
  for(const lot of site.neighborhood.rearLots){
    assert.equal(lot.facing,-1);assert.equal(lot.side,'rear');assert.deepEqual(lot.eras,[1981,1987,2026]);
    assert.equal(lot.estimated,true);assert(!lot.address&&!lot.surname&&!lot.driveway);
  }
});

check('actual roofs, back doors and fences stay beyond the family parcel and within the world',()=>{
  assert.equal(records.size,9);
  for(const [id,{bounds,ranges}]of records){
    assert(ranges.length>0);assert(bounds.min.y>=site.yardHeight-1e-6);
    assert(bounds.max.z<site.lot.z0-.20,`${id} encroaches the established north fence`);
    assert(bounds.min.x>site.bounds.x0&&bounds.max.x<site.bounds.x1&&bounds.min.z>site.bounds.z0);
    if(site.neighborhood.rearLots.some(lot=>lot.id===id)){
      assert(bounds.max.z<site.lot.z0-6.5,'Rear houses need a real garden setback');
      assert(bounds.max.y>4.3&&bounds.max.y<5.5,'The low ranch roof must read above the garden fence');
      const roofRanges=ranges.filter(({mesh})=>/shingles/.test(mesh.material.name));assert(roofRanges.length);
    }
  }
  assert.equal(model.colliders.filter(c=>rearIds.has(c.itemId)&&c.type==='neighborhood-building').length,3);
  assert.equal(model.colliders.filter(c=>rearIds.has(c.itemId)&&c.type==='neighborhood-fence').length,6);
});

check('existing trees, street buildings, mailboxes and their collision bounds remain unchanged',()=>{
  for(const year of [1981,1987,2026]){
    baseline.setEra(year);model.setEra(year);backyard.setEra(year);
    assert.deepEqual(model.metadata.trees,baseline.metadata.trees);
    assert.deepEqual(model.metadata.vegetation,baseline.metadata.vegetation);
    assert.deepEqual(model.colliders.filter(c=>!rearIds.has(c.itemId)),baseline.colliders);
    const existing=[...baseline.colliders,...backyard.colliders].filter(c=>c.enabled!==false);
    for(const added of model.colliders.filter(c=>rearIds.has(c.itemId)))for(const old of existing)
      assert(!overlaps(added,old),`${year}: ${added.itemId} overlaps ${old.itemId??old.name}`);
  }
});

check('original backyard walkable space and the street-to-rear-house approaches remain reachable',()=>{
  for(const year of [1981,1987,2026]){
    model.setEra(year);baseline.setEra(year);grounds.setEra(String(year));backyard.setEra(year);
    const own=[...grounds.colliders,...backyard.colliders],old=[...own,...baseline.colliders],current=[...own,...model.colliders];
    for(let x=site.lot.x0;x<=site.lot.x1;x+=.25)for(let z=site.lot.z0;z<=site.lot.z1;z+=.25)
      assert.equal(blocked(x,z,current),blocked(x,z,old),`${year}: original walkable area changed at ${x}, ${z}`);
    const route=[...grounds.colliders,...model.colliders];
    segmentClear([33,16.45],[33,-48.68],route);
    for(const lot of site.neighborhood.rearLots){
      segmentClear([33,-48.68],[lot.doorX,-48.68],route);
      segmentClear([lot.doorX,-48.68],[lot.doorX,lot.frontZ-.45],route);
    }
  }
});

check('the added houses reuse material batches and survive era changes without reallocating geometry',()=>{
  const baselineMeshes=[];baseline.group.traverse(object=>{if(object.isMesh)baselineMeshes.push(object);});
  assert.equal(meshes.length,baselineMeshes.length+1,'Only the new cedar fence material adds a draw mesh');
  for(const year of [1981,1987,2026,1981,2026,1987]){
    model.setEra(year);
    for(const saved of resources){
      assert.equal(saved.mesh.geometry,saved.geometry);assert.equal(saved.mesh.material,saved.material);assert(saved.mesh.visible);
      assert.deepEqual(saved.geometry.attributes.position.array.slice(saved.start*3,(saved.start+saved.count)*3),saved.positions);
    }
    for(const collider of model.colliders.filter(c=>rearIds.has(c.itemId)))assert.equal(collider.enabled,true);
  }
});

check('rear homes and fences follow historical grayscale and full future color',()=>{
  const effect=applyPropertyColor(THREE,model.group,site.lot),sample=[.78,.43,.24,1];
  for(const saved of resources){assert.equal(saved.mesh.userData.monochrome,true);assert.equal(saved.mesh.material.userData.propertyColor.mode,'always-gray');}
  for(const year of [1981,1987,2026]){
    effect.setEra(year);
    for(const lot of site.neighborhood.rearLots){
      const color=effect.sampleColor(sample,[lot.houseX,2,lot.frontZ],{mode:'always-gray'});
      if(year===2026)assert.deepEqual(color,sample);else{close(color[0],color[1]);close(color[1],color[2]);}
    }
  }
  effect.dispose();
});

check('neighborhood forwards Baby, Child and Parent roles without changing the selected role',()=>{
  for(const year of [1981,1987,2026])for(const role of ['baby','child','parent']){
    model.setEra(year);assert.equal(model.setPerspective(role),role);assert.equal(model.getPerspective(),role);
    assert.equal(model.metadata.perspective,role);assert.equal(model.metadata.sleepingLabrador.perspective,role);
    // Perspective no longer hides Onyx. Visibility optimizations must
    // preserve the interaction and respect a genuinely hidden parent.
    const dog=model.interactives.find(item=>item.id==='neighbor-onyx');
    assert.equal(dog.isAvailable(),true);
    model.group.visible=false;assert.equal(dog.isAvailable(),false);
    model.group.visible=true;assert.equal(dog.isAvailable(),true);
  }
  assert.throws(()=>model.setPerspective('visitor'),/parent, child or baby/);
});

console.log(JSON.stringify({passed,houseCount:model.metadata.houseCount,rearHouses:model.metadata.buildings.filter(item=>item.row==='rear'),
  realBounds:[...records].filter(([id])=>site.neighborhood.rearLots.some(lot=>lot.id===id)).map(([id,{bounds}])=>({id,min:bounds.min.toArray(),max:bounds.max.toArray()})),
  addedDrawMeshes:1,nativeWebGLVerified:false}));
