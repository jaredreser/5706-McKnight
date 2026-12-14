import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';

const rooms=buildFurnishings(T,site,floorPlan),yard=buildBackyardMemories(T,site);
const things=new Map([...rooms.items,...yard.items].map(o=>[o.id,o]));
const bounds=id=>things.get(id).geometryBounds;
const near=(a,b)=>assert(Math.abs(a-b)<.002,a+' differs from '+b);
function checkDisplay(id,supportId){
  const object=things.get(id),box=bounds(id),support=bounds(supportId);
  assert.equal(object.supportId,supportId);assert(!object.collide);
  // The shelf's hanging laces extend above the real board. Test contact
  // with the flat board beneath the birds rather than those decorative tips.
  if(supportId==='child-shelf'){
    const surfaces=[];
    rooms.group.traverseVisible(m=>{if(m.userData.parts?.includes('Red shelf'))surfaces.push(m);});
    const ray=new T.Raycaster(new T.Vector3(object.x,box.min[1]+.01,object.z),new T.Vector3(0,-1,0));
    near(box.min[1],ray.intersectObjects(surfaces,false)[0].point.y);
  }else near(box.min[1],support.max[1]);
  for(const axis of [0,2])assert(box.min[axis]>=support.min[axis]&&box.max[axis]<=support.max[axis],id+' overhangs its support');
}
function visible(model,id,on){
  const meshes=[];
  model.group.traverseVisible(o=>{if(o.isMesh&&o.userData.furnishingIds?.includes(id))meshes.push(o);});
  assert.equal(meshes.length>0,on,id+' visibility');
  return meshes;
}
for(const year of [1981,1987,2026,1987,1981]){
  rooms.setEra(year);yard.setEra(year);
  for(const [id,y,support] of [['child-crystal-birds',1987,'child-shelf'],['child-crystal-birds-1981',1981,'child-drawers']]){
    const pair=visible(rooms,id,year===y);
    if(year!==y)continue;
    checkDisplay(id,support);
    assert.equal(pair.flatMap(m=>m.userData.parts).filter(p=>p==='Swept glass body and head').length,2);
    assert(pair.some(m=>m.material.transparent&&m.material.opacity<1));
  }
  visible(yard,'backyard-yellow-booster-1981',year===1981);
  if(year===1981){
    const seat=things.get('backyard-yellow-booster-1981'),chair=things.get(seat.supportId);
    near(seat.x,chair.x);near(seat.z,chair.z);near(seat.yaw,chair.yaw);
    near(bounds(seat.id).min[1],site.yardHeight+.4625);
    assert(!yard.colliders.some(c=>c.itemId===seat.id));
    assert(bounds('child-crystal-birds-1981').max[0]<bounds('child-yellow-drummer-lamp-1982').min[0]);
  }
  if(year===1987)assert(bounds('child-crystal-birds').max[2]<bounds('child-moccasins').min[2]);
  for(const id of ['living-holy-bible','living-science-and-health']){
    visible(rooms,id,year!==2026);
    checkDisplay(id,'dining-table');
    assert(bounds(id).max[1]-bounds(id).min[1]<.04);
  }
  const table=things.get('dining-table');
  const chairs=rooms.items.filter(i=>i.id.startsWith('dining-chair-')&&i.active);
  assert.equal(chairs.length,year===2026?0:6);
  for(const chair of chairs){
    const dx=Math.abs(chair.x-table.x),dz=Math.abs(chair.z-table.z);
    if(dx<.01)near(dz,1.16);else near(dx,.61);
  }
}
console.log('Verified six tucked chairs, both face-up books, both pairs of supported birds and the 1981 booster through five changes of year.');
