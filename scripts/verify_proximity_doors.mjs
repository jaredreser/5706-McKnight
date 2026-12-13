// Regression for a first RAF timestamp older than the completed scene setup.
// Exercise the production door controller and an actual Three.js hinge.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {proximityDoor,singleDoor,trigger,release} from '../dist/js/proximity-door.js';

let checks=0;
const check=(name,fn)=>{fn();checks++;console.log('PASS '+name);};
const near={x:0,z:0},far={x:0,z:release+1};
const invalid=[-9,-.016,NaN,Infinity,-Infinity];

check('negative and nonfinite first-frame deltas never move closed doors',()=>{
  for(const walker of [near,far])for(const dt of invalid){
    const poses=[];const door=proximityDoor(0,0,value=>poses.push(value));
    door.setOpen(false);door.update(walker,dt);
    assert.deepEqual(poses,[0],`Startup delta ${dt} changed a closed hinge`);
  }
});

check('opening and closing stay bounded and do not reverse when an invalid delta arrives',()=>{
  let pose=0;const door=proximityDoor(0,0,value=>{assert(value>=0&&value<=1&&Number.isFinite(value));pose=value;});
  door.setOpen(false);
  for(let i=0;i<80;i++){
    const before=pose;door.update(near,.016);assert(pose>=before);
    for(const dt of invalid){const current=pose;door.update(near,dt);assert.equal(pose,current);}
  }
  assert.equal(pose,1);
  for(let i=0;i<90;i++){
    const before=pose;door.update(far,.016);assert(pose<=before);
    for(const dt of invalid){const current=pose;door.update(far,dt);assert.equal(pose,current);}
  }
  assert.equal(pose,0);
});

check('the dead band retains the previous state instead of fluttering at the opening radius',()=>{
  let pose=0;const door=proximityDoor(0,0,value=>{pose=value;});
  door.setOpen(true);
  for(let i=0;i<180;i++)door.update({x:0,z:trigger+.01+(release-trigger-.02)*(i%2)},1/60);
  assert.equal(pose,1,'An open door fluttered inside the closing dead band');
  door.setOpen(false);
  for(let i=0;i<180;i++)door.update({x:0,z:trigger+.01+(release-trigger-.02)*(i%2)},1/60);
  assert.equal(pose,0,'A closed door fluttered without crossing the opening radius');
});

check('the real hinge and collision bounds stay finite through startup and a complete approach',()=>{
  const hinge=new THREE.Group();hinge.position.set(1,0,0);
  const closed={enabled:true},swing={enabled:false};
  const door=singleDoor(hinge,closed,swing,{x:0,z:0,normal:[0,0,1],width:1,side:1,outward:true});
  door.setOpen(false);
  for(const dt of invalid)door.update(far,dt);
  assert.equal(hinge.rotation.y,0);assert(closed.enabled&&!swing.enabled);
  for(let i=0;i<80;i++){
    door.update(near,.016);
    assert(hinge.rotation.y>=0&&hinge.rotation.y<=Math.PI/2);
    assert(hinge.matrixWorld.elements.every(Number.isFinite));
    assert([swing.minX,swing.maxX,swing.minZ,swing.maxZ].every(Number.isFinite));
  }
  assert(Math.abs(hinge.rotation.y-Math.PI/2)<1e-9);
  assert(!closed.enabled&&swing.enabled);
});

console.log(`${checks} proximity-door regression groups passed.`);
