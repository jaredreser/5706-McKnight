#!/usr/bin/env node
// Exercise the actual assembled house and its moving garage doors without WebGL.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildHouse} from '../dist/js/house.js';

const house=buildHouse(THREE,site,{}),garage=house.garage,doors=garage?.controls;
assert.ok(doors,'House must install the operating garage doors after static batching');
const results=[];
const check=(name,fn)=>{fn();results.push(name);console.log('PASS '+name);};
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<=t,`${a} differs from ${b}`);
const blocked=(x,z)=>house.colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>garage.floorY+.06&&(c.minY??-Infinity)<garage.floorY+1.85&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22);
const bounds=o=>{o.updateWorldMatrix(true,true);return new THREE.Box3().setFromObject(o);};
const raycaster=new THREE.Raycaster();

check('detached garage initially preserves both open walking routes',()=>{
  assert.ok(garage.doorsOpen&&doors.isOpen());
  assert.equal(doors.leaves.length,2);assert.equal(doors.colliders.length,2);
  assert.ok(doors.colliders.every(c=>house.colliders.includes(c)&&!c.enabled),'Use live collider objects in the house collision array');
  for(const bay of garage.doorways){
    for(let dz=-.65;dz<=.66;dz+=.08)assert.ok(!blocked(bay.centerX,garage.frontZ+dz),`${bay.id} is not passable when raised`);
    const leaf=doors.leaves.find(l=>l.id===bay.id),b=bounds(leaf.group);
    assert.ok(b.min.y-garage.floorY>2.1,'Open leaf hangs too low');
    assert.ok(b.max.z<garage.frontZ,'Open leaf should be on its overhead track');
  }
});

check('closed doors block both openings and preserve existing shell bounds',()=>{
  doors.setOpen(false,{immediate:true});assert.ok(doors.getState().closed);assert.equal(garage.doorsOpen,false);
  for(const bay of garage.doorways){
    assert.ok(blocked(bay.centerX,garage.frontZ),'Closed leaf should block walking');
    const leaf=doors.leaves.find(l=>l.id===bay.id),b=bounds(leaf.group);
    near(b.min.y,garage.floorY+.001,2e-3);
    assert.ok(b.max.y<=garage.floorY+bay.clearHeight+.01);
    assert.ok(b.min.x>=bay.minX-.10&&b.max.x<=bay.maxX+.10,'Hardware extends beyond jamb and track allowance');
  }
});

check('each photographed leaf has four real glass apertures, visible from both sides',()=>{
  house.group.updateMatrixWorld(true);
  for(const leaf of doors.leaves){
    assert.equal(leaf.windows.length,4);
    const heights=leaf.windows.map(p=>p.getWorldPosition(new THREE.Vector3()).y);
    assert.ok(heights.every(y=>y>garage.floorY+1.0&&y<garage.floorY+1.8));
    for(const pane of leaf.windows){
      const center=pane.getWorldPosition(new THREE.Vector3());
      for(const sign of [-1,1]){
        raycaster.set(center.clone().add(new THREE.Vector3(0,0,sign*.25)),new THREE.Vector3(0,0,-sign));
        const hits=raycaster.intersectObject(leaf.group,true).filter(hit=>hit.distance<.40);
        assert.ok(hits.length,'The actual pane is missing');
        assert.ok(hits.every(hit=>hit.object.userData.garageWindow),'An opaque panel covers a glass aperture');
        assert.ok(hits[0].object.material.transparent&&hits[0].object.material.opacity<1);
      }
    }
  }
});

check('sectional leaves move continuously from the opening onto the ceiling tracks',()=>{
  doors.setOpen(false,{immediate:true});doors.setOpen(true);
  let previous=0,curvedPoseSeen=false;
  for(let i=0;i<80;i++){
    const state=doors.update(.04);assert.ok(state.openness>=previous);previous=state.openness;
    for(const leaf of doors.leaves){
      for(const section of leaf.sections){
        const direction=new THREE.Vector3(0,1,0).applyQuaternion(section.quaternion);
        if(direction.y>.05&&direction.y<.95)curvedPoseSeen=true;
        const b=bounds(section);
        for(const v of [...b.min.toArray(),...b.max.toArray()])assert.ok(Number.isFinite(v));
        assert.ok(b.max.y<site.garage.eaveY-.10,'Moving section intersects the ceiling');
        assert.ok(b.max.z<garage.frontZ+.15,'Door swings out over the driveway');
      }
      for(let k=0;k<leaf.sections.length-1;k++){
        const a=leaf.sections[k],b=leaf.sections[k+1],half=leaf.height/8;
        const upper=new THREE.Vector3(0,half,0).applyQuaternion(a.quaternion).add(a.position);
        const lower=new THREE.Vector3(0,-half,0).applyQuaternion(b.quaternion).add(b.position);
        assert.ok(upper.distanceTo(lower)<1e-5,'Adjacent panels separate at the bend');
      }
    }
  }
  assert.ok(curvedPoseSeen,'The door must bend through the tracks, not disappear');assert.ok(doors.isOpen());
});

check('both real push buttons toggle the shared mechanism and reverse while moving',()=>{
  doors.setOpen(true,{immediate:true});assert.equal(doors.interactives.length,2);
  const outside=doors.interactives.find(i=>i.id.endsWith('outside')),inside=doors.interactives.find(i=>i.id.endsWith('inside'));
  assert.ok(outside.z>garage.frontZ&&inside.z<garage.frontZ-garage.wallThickness);
  assert.equal(outside.getPrompt(),'Close garage doors');assert.equal(outside.activate(),'Closing garage doors.');
  doors.update(.7);assert.equal(doors.getState().phase,'closing');
  assert.equal(inside.getPrompt(),'Open garage doors');assert.equal(inside.activate(),'Opening garage doors.');
  doors.update(3);assert.ok(doors.isOpen());
  assert.equal(inside.activate(),'Closing garage doors.');doors.update(3);assert.ok(doors.getState().closed);
  for(const leaf of doors.leaves)assert.equal(leaf.group.userData.openness,0);
});

check('avatar or vehicle in either doorway reverses a closing door',()=>{
  for(const bay of garage.doorways){
    doors.setOpen(true,{immediate:true});doors.setOpen(false);doors.update(.4);
    const before=doors.getState().openness,calls=[];
    const state=doors.update(.04,{occupied:zone=>{calls.push(zone.id);return zone.id===bay.id;}});
    assert.ok(calls.includes(bay.id));assert.ok(state.obstructed&&state.targetOpen);
    assert.ok(state.openness>before,'Reopening must raise the obstructed door');
    doors.update(3,{occupied:true});assert.ok(doors.isOpen());
    assert.ok(!doors.getState().obstructed,'Obstruction notification is a single transition');
  }
  doors.setOpen(false);const state=doors.update(.04,{occupied:true});assert.ok(state.open&&state.targetOpen&&state.obstructed);
});

check('closing updates collision height and reopening restores both routes',()=>{
  const identities=[...doors.colliders];doors.setOpen(true,{immediate:true});doors.setOpen(false);
  for(let i=0;i<80;i++){
    doors.update(.04);assert.ok(doors.colliders.every((c,k)=>c===identities[k]));
    for(const c of doors.colliders){assert.ok(c.enabled);assert.ok(c.minY>=garage.floorY);assert.ok(c.maxY>c.minY);}
  }
  assert.ok(doors.getState().closed);
  for(const bay of garage.doorways)assert.ok(blocked(bay.centerX,garage.frontZ));
  doors.setOpen(true);doors.update(3);
  for(const bay of garage.doorways)assert.ok(!blocked(bay.centerX,garage.frontZ));
});

check('door and button state survives ordinary house cutaway changes',()=>{
  doors.setOpen(false,{immediate:true});house.setDoorsOpen(true);assert.ok(doors.getState().closed);
  house.setDoorsOpen(false);assert.ok(doors.getState().closed);
  assert.equal(doors.interactives[0].getPrompt(),'Open garage doors');
  assert.ok(doors.group.visible,'House exterior-door visibility must not hide garage controls');
  assert.doesNotThrow(()=>JSON.stringify(doors.group.userData));
  assert.equal(doors.group.userData.photoReference.source,'IMG_0045.jpeg');
  assert.ok(doors.group.userData.photoReference.footprintChanged===false);
});

check('entering 2026 closes both garage doors immediately and childhood restores the open routes',()=>{
  const identities=[...doors.colliders];
  for(const childhood of [1981,1987]){
    house.setEra(childhood);doors.setOpen(true,{immediate:true});
    // Enter the future while a door is moving, as well as from its open rest.
    doors.setOpen(false);doors.update(.20);
    assert(doors.getState().openness>0&&doors.getState().openness<1);
    house.setEra(2026);
    const future=doors.getState();
    assert(future.closed&&!future.targetOpen);near(future.openness,0);
    assert.equal(garage.doorsOpen,false);
    for(const bay of garage.doorways)assert(blocked(bay.centerX,garage.frontZ),'Future garage opening remains physically closed');
    for(const leaf of doors.leaves)near(leaf.group.userData.openness,0);
    house.setEra(childhood);
    assert(doors.isOpen()&&garage.doorsOpen);
    for(const bay of garage.doorways)assert(!blocked(bay.centerX,garage.frontZ),'Returning to childhood restores the original open garage');
    assert(doors.colliders.every((c,i)=>c===identities[i]),'Era changes retain live collision references');
  }
  // Choosing a childhood year again must preserve a deliberate manual close.
  doors.setOpen(false,{immediate:true});house.setEra(1981);house.setEra(1987);
  assert(doors.getState().closed,'Ordinary childhood changes must not force the garage open');
});

doors.setOpen(true,{immediate:true});
console.log(`\n${results.length} garage-door groups passed.`);
