import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';

const backyard=buildBackyardMemories(THREE,site),checks=[];
const shards=backyard.group.children.filter(mesh=>mesh.userData.furnishingIds?.includes('backyard-red-glass'));
const record=backyard.items.find(item=>item.id==='backyard-red-glass');
const visible=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const check=(name,run)=>{run();checks.push(name);};

check('all 34 original shards are isolated and hidden by default',()=>{
  assert.equal(backyard.getPerspective(),'parent');assert.equal(shards.length,3);
  assert.equal(shards.flatMap(mesh=>mesh.userData.parts).length,34);
  assert(shards.every(mesh=>mesh.userData.visibleTo==='child'&&!visible(mesh)));
  for(const mesh of shards)assert.deepEqual(mesh.userData.furnishingIds,['backyard-red-glass']);
  assert.equal(record.active,false);
});
check('roles combine with both childhood years and the empty future',()=>{
  for(const year of [1981,1987,2026,1987]){
    backyard.setEra(year);
    for(const role of ['baby','child','parent','baby']){
      backyard.setPerspective(role);assert.equal(backyard.getPerspective(),role);const expected=role!=='parent'&&year!==2026;
      assert(shards.every(mesh=>visible(mesh)===expected));assert.equal(record.active,expected);
    }
  }
});
check('hiding and restoring the backyard cannot revive Parent shards',()=>{
  for(const role of ['baby','child','parent']){
    backyard.setPerspective(role);backyard.setVisible(false);backyard.setEra(1981);
    assert(shards.every(mesh=>!visible(mesh)));
    backyard.setVisible(true);assert(shards.every(mesh=>visible(mesh)===(role!=='parent')));
  }
  assert.equal(backyard.setPerspective('unknown'),false);assert.equal(backyard.getPerspective(),'parent');
});
check('role switches leave all other backyard meshes and collision objects unchanged',()=>{
  const other=backyard.group.children.filter(mesh=>!shards.includes(mesh));
  const before=other.map(mesh=>({mesh,visible:mesh.visible,geometry:mesh.geometry}));
  const colliders=backyard.colliders.map(c=>({...c}));
  for(let i=0;i<8;i++)for(const role of ['baby','child','parent'])backyard.setPerspective(role);
  for(const state of before){assert.equal(state.mesh.visible,state.visible);assert.equal(state.mesh.geometry,state.geometry);}
  assert.deepEqual(backyard.colliders,colliders);
  assert(!backyard.colliders.some(c=>(c.itemId||c.furnishingId)==='backyard-red-glass'));
});
console.log(JSON.stringify({passed:true,checks},null,2));
