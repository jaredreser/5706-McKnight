import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildHouse} from '../dist/js/house.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {createBirthdaySeating,circleCenters} from '../dist/js/birthday-seating.js';

const yard=buildBackyardMemories(T,site),house=buildHouse(T,site,{});
const seats=createBirthdaySeating(T,site,yard,house.garage);
const items=yard.items.filter(item=>yard.ranges.has(item.id));
const batches=new Map();
for(const spans of yard.ranges.values())for(const {geometry} of spans){
  if(!batches.has(geometry))batches.set(geometry,['position','normal'].map(k=>geometry.attributes[k].array.slice()));
}
const stored=house.garage.group.children.filter(m=>m.userData.motion==='folded-garage-chairs');
assert(stored.length>0);
const hooks=house.garage.group.children.find(m=>m.userData.parts?.includes('folded chair projecting wall hook'));
const original=items.map(i=>[i.x,i.z,i.yaw,i.geometryBounds]);
const close=(v,w,tol=.00001)=>assert(Math.abs(v-w)<tol,v+' differs from '+w);
assert.equal(items.length,10);
assert(!yard.colliders.some(c=>yard.ranges.has(c.itemId)));
const open=seats.group.children.find(m=>m.userData.parts?.includes('Canvas seat'));
assert.equal(open.userData.parts.filter(n=>n==='Canvas seat').length,2);

for(const year of [1987,1981,1987,1981]){
  yard.setEra(year);house.setEra(year);seats.arrange(year);
  const center=circleCenters[year],pts=[];
  assert(stored.every(m=>!m.visible)&&hooks.visible);
  for(const item of items.filter(i=>i.active&&i.symbol==='chair')){
    const {x,z,yaw,geometryBounds:{min,max}}=item;
    close(x-center.x,Math.sin(yaw)*1.57);close(z-center.z,Math.cos(yaw)*1.57);
    close(min[1],site.yardHeight);
    assert(max[1]>site.yardHeight+.8);
    assert(x>=min[0]&&x<=max[0]&&z>=min[2]&&z<=max[2]);
    pts.push([x,z]);
  }
  assert.equal(pts.length,5);
  if(year===1981){
    const booster=items.find(i=>i.symbol==='booster-seat'),chair=items.find(i=>i.id===booster.supportId);
    close(booster.x,chair.x);close(booster.z,chair.z);close(booster.yaw,chair.yaw);
    close(booster.geometryBounds.min[1]-chair.geometryBounds.min[1],.433);
  }
  // Recover both open chair positions from the actual canvas geometry.
  const p=open.geometry.attributes.position;
  seats.group.updateMatrixWorld(true);
  for(const side of [-1,1]){
    const box=new T.Box3();
    for(let i=0;i<p.count;i++)if(p.getY(i)<.5&&p.getX(i)*side>0)box.expandByPoint(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(open.matrixWorld));
    const point=box.getCenter(new T.Vector3());
    close(Math.hypot(point.x-center.x,point.z-center.z),1.557);
    pts.push([point.x,point.z]);
  }
  for(const [i,[x,z]] of pts.entries()){
    for(const [a,b] of pts.slice(i+1))assert(Math.hypot(x-a,z-b)>1.32);
    for(const item of yard.items.filter(o=>o.active&&/pool|tire-swing|toddler-four-wheel-cycle|fort-swings/.test(o.id))){
      const {min,max}=item.geometryBounds;
      assert(Math.hypot(Math.max(0,min[0]-x,x-max[0]),Math.max(0,min[2]-z,z-max[2]))>.47,item.id);
    }
  }
  const versions=[...batches].map(([g])=>g.attributes.position.version);
  seats.arrange(year);
  assert.deepEqual([...batches].map(([g])=>g.attributes.position.version),versions);
}
seats.arrange(null);
assert(stored.every(m=>m.visible)&&hooks.visible);
assert.deepEqual(items.map(i=>[i.x,i.z,i.yaw,i.geometryBounds]),original);
for(const [g,[positions,normals]] of batches){
  assert.deepEqual(g.attributes.position.array,positions);assert.deepEqual(g.attributes.normal.array,normals);
}
house.setEra(2026);yard.setEra(2026);seats.arrange(null);
assert(stored.every(m=>!m.visible)&&!hooks.visible);
console.log('PASS seven inward-facing chairs, grass height, booster, garage hooks, spacing and exact restoration');
