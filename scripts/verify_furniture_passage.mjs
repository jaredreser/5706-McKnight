// Actual room, patio and garage inventories exercise pass-through behavior.
// Selection follows furnishing types and named exceptions, independently of
// the production name classifier, so a missed type cannot silently pass.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildGarageContents} from '../dist/js/garage-contents.js';

const furnishings=buildFurnishings(THREE,site,floorPlan);
const models=[['rooms',furnishings],['backyard',buildBackyardMemories(THREE,site)],['garage',buildGarageContents(THREE,site)]];
const types=new Set(['table','desk','chair','stool','wicker-stool','bench','sofa','couch']);
const named=new Set(['dining-decanter-table','garage-workbench','garage-hanging-folded-chair-1','garage-hanging-folded-chair-2']);
const allTargets=new Set();
const visible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
const blocks=(x,z)=>furnishings.colliders.some(c=>c.enabled!==false&&c.maxY>floorPlan.floorY+.06&&c.minY<floorPlan.floorY+1.85&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22);
let states=0;
for(const [area,model]of models){
  const targets=model.items.filter(i=>types.has(i.symbol)||named.has(i.id));
  assert(targets.length>0,area+' must exercise its actual tables or seating');
  for(const item of targets)allTargets.add(item.id);
  for(const year of [1981,1987,2026,1981,1987])for(const show of [false,true]){
    model.setEra(year);model.setVisible(show);states++;
    for(const item of targets){
      assert.equal(item.collide,false,`${area}: ${item.id} is still a solid furnishing`);
      assert.equal(item.walkThrough,true,`${area}: ${item.id} is missing its passage policy`);
      assert(!model.colliders.some(c=>(c.furnishingId??c.itemId)===item.id),`${area}: ${item.id} regained a collision volume in ${year}`);
      const meshes=[];
      model.group.traverse(node=>{if(node.isMesh&&node.userData.furnishingIds?.includes(item.id))meshes.push(node);});
      assert(meshes.length>0,item.id+' must retain its visual furniture');
      assert.equal(meshes.some(visible),show&&item.eras.includes(year),`${area}: ${item.id} lost its era/visibility behavior`);
    }
  }
}
for(const id of ['dining-table','dining-chair-north','living-lincoln-desk','family-green-padded-chair','master-wicker-stool','backyard-child-picnic-table','backyard-blue-patio-chair-1-1987',...named]){
  assert(allTargets.has(id),'The regression must include '+id);
}

// Sample the player's complete path across the dining table and its chairs,
// not just metadata. Other room furnishings keep their real collision boxes.
const table=furnishings.items.find(i=>i.id==='dining-table');
for(const year of [1981,1987]){
  furnishings.setEra(year);furnishings.setVisible(true);
  assert(furnishings.colliders.some(c=>c.furnishingId==='living-chest'&&c.enabled),'Unrequested cabinets/chests remain solid');
  for(const axis of ['x','z'])for(let i=0;i<=80;i++){
    const offset=(i/80-.5)*((axis==='x'?table.width:table.depth)+.60);
    const x=table.x+(axis==='x'?offset:0),z=table.z+(axis==='z'?offset:0);
    assert(!blocks(x,z),`${year}: the real walking path through the dining table is blocked on ${axis}`);
  }
}
console.log(JSON.stringify({passed:true,furnishings:allTargets.size,eraVisibilityStates:states,walkingProbes:324,scope:'Actual geometry inventories and collision arrays, without WebGL rendering'},null,2));
