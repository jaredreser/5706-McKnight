#!/usr/bin/env node
// Exercise the real Three.js playset, its moving meshes and property colliders.
// These are headless behavior checks; they do not claim a WebGL visual review.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';
import {createBackyardPlayController} from '../dist/js/backyard-play.js';

let passed=0;
const check=(name,fn)=>{fn();passed++;console.log(`PASS ${name}`);};
const near=(a,b,tolerance=.0001)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const materials={};
for(const name of ['roof','brick','trim','siding','glass','dark','concrete','metal','wood','screen','grass','soil','bark','leaf']){
  materials[name]=new THREE.MeshStandardMaterial({color:0x999999});materials[name].userData.role=name;
}
const house=buildHouse(THREE,site,materials),grounds=buildGrounds(THREE,site,materials),backyard=buildBackyardMemories(THREE,site);
const neighborhood=buildNeighborhood(THREE,site,materials),interior=buildInterior(THREE,site,floorPlan),vehicles=buildVehicles(THREE,site);
const furnishings=buildFurnishings(THREE,site,floorPlan),photoProps=buildPhotoProps(THREE,site);
const models=[house,grounds,neighborhood,interior,vehicles,furnishings,backyard,photoProps];
const colliders=models.flatMap(model=>model.colliders);
const fort=backyard.play.fort;
const world=(x,y,z)=>{
  const c=Math.cos(fort.yaw),s=Math.sin(fort.yaw);
  return {x:fort.x+x*c+z*s,y:fort.floorY+y,z:fort.z-x*s+z*c};
};
const local=point=>{
  const c=Math.cos(fort.yaw),s=Math.sin(fort.yaw);
  return {x:(point.x-fort.x)*c-(point.z-fort.z)*s,z:(point.x-fort.x)*s+(point.z-fort.z)*c};
};
const snapshot=()=>{
  const meshes=[];backyard.group.traverse(object=>{if(object.isMesh)meshes.push({object,geometry:object.geometry,material:object.material});});
  return {meshes,colliders:[...colliders]};
};
const original=snapshot();
let person,controller,player;
function fixture(year=1987,role='child'){
  controller?.release();backyard.setVisible(true);for(const model of models)model.setEra?.(year);
  person=getPerspectiveProfile(year,role);
  controller=createBackyardPlayController({THREE,site,backyard,colliders,surfaceHeight,getProfile:()=>person});
  const ground=world(...fort.ladder.ground);player={...ground,y:ground.y+person.eyeHeight,yaw:fort.yaw,pitch:0};
  return controller;
}
function tick(seconds,input={}){
  const count=Math.ceil(seconds*120),dt=seconds/count;
  for(let i=0;i<count;i++){
    const pose=controller.update(dt,{yaw:player.yaw,pitch:player.pitch,...input},player);
    if(pose)player=pose;
  }
  return player;
}
function target(label){const action=controller.interactionTarget(player);assert(action,`Missing action ${label}`);assert.match(action.label,label);return action;}
function climb(){const action=target(/Climb the fort ladder/);assert.equal(action.activate(player),true);tick(person.year===1981?5.1:3.2);assert.equal(controller.getState().mode,'fort');}
function atSwing(id){
  const swing=backyard.play.swings.find(item=>item.id===id);assert(swing);
  const expected=id==='playset-glider'?'Ride wooden glider':`Swing on ${swing.name.toLowerCase()}`;
  // Find a genuine standing approach using the production profile and every
  // active app collider. The foot bar is now passable.
  for(const radius of [.90,1.05,.75,1.15])for(let i=0;i<32;i++){
    const angle=swing.yaw+Math.PI+i*Math.PI/16;
    const point={x:swing.restSeat.x+Math.sin(angle)*radius,z:swing.restSeat.z+Math.cos(angle)*radius,yaw:swing.yaw,pitch:0};
    point.y=surfaceHeight(point.x,point.z)+person.eyeHeight;
    if(!clear(point)||controller.interactionTarget(point)?.label!==expected)continue;
    player=point;return swing;
  }
  assert.fail(`${person.year} ${id} needs a clear, grounded and reachable approach`);
}
function clear(point){
  const floor=surfaceHeight(point.x,point.z),r=person.radius;
  return !colliders.some(solid=>solid.enabled!==false&&(solid.maxY??Infinity)>floor+.055&&(solid.minY??-Infinity)<floor+person.bodyHeight&&
    point.x>solid.minX-r&&point.x<solid.maxX+r&&point.z>solid.minZ-r&&point.z<solid.maxZ+r);
}
function rayBelow(point,parts){
  backyard.group.updateMatrixWorld(true);
  const meshes=original.meshes.map(record=>record.object).filter(mesh=>mesh.visible&&mesh.userData.parts?.some(part=>parts.test(part)));
  const ray=new THREE.Raycaster(new THREE.Vector3(point.x,point.y,point.z),new THREE.Vector3(0,-1,0));
  return ray.intersectObjects(meshes,false)[0];
}

check('fort travel landmarks match the real deck, rear treads and slide in both era poses',()=>{
  for(const year of [1981,1987]){
    fixture(year);
    const deck=rayBelow(world(0,2.0,0),/Fort upper deck plank/);assert(deck);near(deck.point.y,fort.deckY);
    for(let i=0;i<5;i++){
      const yy=.24+i*.24,origin=world(0,yy,1.8),direction=new THREE.Vector3(-Math.sin(fort.yaw),0,-Math.cos(fort.yaw));
      const meshes=original.meshes.map(record=>record.object).filter(mesh=>mesh.visible&&mesh.userData.parts?.includes('Fort rear fixed climbing plank'));
      const step=new THREE.Raycaster(new THREE.Vector3(origin.x,origin.y,origin.z),direction).intersectObjects(meshes,false)[0];
      assert(step);near(local(step.point).z,1.0525,.001);near(step.point.y,fort.floorY+yy,.001);
    }
    for(const t of [.2,.5,.8]){
      const z=-1.03-2.67*t,hit=rayBelow(world(0,2.5,z),/Photographed uninterrupted flat blue slide bed/);assert(hit);
      near(hit.point.y,fort.floorY+1.35-1.22*t,.004);
    }
    assert(clear(world(...fort.ladder.ground)),'Rear ladder landing must have body clearance');
    assert(clear(world(...fort.slide.ground)),'Slide landing must have body clearance');
  }
});

check('walk across the bench, pool, ring, slide and swing seats with the whole property loaded',()=>{
  for(const year of [1981,1987])for(const role of ['parent','child']){
    fixture(year,role);
    for(const name of ['child-picnic-table','pool','care-bears-ring','tire-swing','child-swing',
      'fort-swings','toddler-swing','yellow-trapeze','horse-swing']){
      const item=backyard.items.find(i=>i.id==='backyard-'+name);assert(item?.walkThrough,name);
      assert(!colliders.some(c=>c.itemId===item.id),name+' must have no collision volume');
      if(!item.active||['fort-swings','toddler-swing','yellow-trapeze','horse-swing'].includes(name))continue;
      for(let i=-10;i<=10;i++){
        const offset=i*item.depth*.05;
        assert(clear({x:item.x+Math.sin(item.yaw)*offset,z:item.z+Math.cos(item.yaw)*offset}),year+' '+role+' '+name+' '+i);
      }
    }
    for(const swing of backyard.play.swings)if(swing.isAvailable())assert(clear(swing.restSeat),swing.name);
    assert(!colliders.some(c=>c.itemId===fort.id&&/slide/i.test(c.name)));
    assert(colliders.some(c=>c.itemId===fort.id&&c.enabled),'The fort itself remains solid');
    for(let i=-10;i<=10;i++)assert(clear(world(i*.07,0,-2.65)),year+' slide crossing '+i);
  }
  fixture(1987);
});

check('the existing swing bay changes from the belt to the trapeze without extending the beam',()=>{
  const belt=backyard.play.swings.find(swing=>swing.id==='playset-belt'),trapeze=backyard.play.swings.find(swing=>swing.id==='playset-trapeze'),glider=backyard.play.swings.find(swing=>swing.id==='playset-glider');
  near(belt.restSeat.x,trapeze.restSeat.x);near(belt.restSeat.z,trapeze.restSeat.z);
  assert(original.meshes.every(({object})=>object.userData.parts.every(part=>!/(beam extension|Outer diagonal brace)/i.test(part))));
  for(const year of [1981,1987,2026]){
    backyard.setEra(year);assert.equal(belt.isAvailable(),year===1981);assert.equal(trapeze.isAvailable(),year===1987);assert.equal(glider.isAvailable(),year===1987);
    for(const mesh of belt.meshes)assert.equal(mesh.visible,year===1981);
    for(const mesh of trapeze.meshes)assert.equal(mesh.visible,year===1987);
    for(const swing of backyard.play.swings)assert.equal(swing.colliders.length,0);
  }
});

check('only a grounded child can activate a real ladder or swing, including stale actions',()=>{
  for(const year of [1981,1987]){
    fixture(year);const climbAction=target(/Climb the fort ladder/);
    person=getPerspectiveProfile(year,'parent');assert.equal(controller.interactionTarget(player),null);assert.equal(climbAction.activate(player),false);
    person=getPerspectiveProfile(year,'child');
    const raised={...player,y:player.y+1.5};assert.equal(controller.interactionTarget(raised),null);assert.equal(climbAction.activate(raised),false);
    const wrongSide=world(0,person.eyeHeight,-1.6);assert.equal(controller.interactionTarget(wrongSide),null);
    atSwing(person.year===1981?'playset-belt':'playset-trapeze');const swingAction=target(/Swing on (black belt|yellow rope trapeze)/);
    person=getPerspectiveProfile(year,'parent');assert.equal(controller.interactionTarget(player),null);assert.equal(swingAction.activate(player),false);
    person=getPerspectiveProfile(year,'child');assert.equal(swingAction.activate({...player,y:player.y+1.5}),false);
  }
});

check('ladder and swing mounting cannot cross an intervening wall, fence or prop',()=>{
  fixture();const action=target(/Climb the fort ladder/);
  const center=world(...fort.ladder.approach),obstacle={name:'Test thin fence',minX:center.x-.20,maxX:center.x+.20,minZ:center.z-.06,maxZ:center.z+.06,minY:fort.floorY,maxY:fort.floorY+2,enabled:true};
  colliders.push(obstacle);assert.equal(controller.interactionTarget(player),null);assert.equal(action.activate(player),false);colliders.pop();
  const swing=atSwing(person.year===1981?'playset-belt':'playset-trapeze'),mount=target(/Swing on (black belt|yellow rope trapeze)/);
  const midpoint={x:(player.x+swing.restSeat.x)/2,z:(player.z+swing.restSeat.z)/2};
  const divider={...obstacle,minX:midpoint.x-.20,maxX:midpoint.x+.20,minZ:midpoint.z-.06,maxZ:midpoint.z+.06};
  colliders.push(divider);assert.equal(mount.activate(player),false);
  const other=controller.interactionTarget(player);assert(!other||!other.label.includes('trapeze'));
  colliders.pop();assert.equal(mount.activate(player),true);
});

check('the rear ladder ends on the fort deck and waits for a separate slide decision in both years',()=>{
  for(const year of [1981,1987]){
    fixture(year);const mount=target(/Climb the fort ladder/);assert.equal(mount.activate(player),true);assert.equal(mount.activate(player),false);
    assert.equal(controller.interactionTarget(player),null,'No second action starts while climbing');
    const heights=[];
    for(let i=0;i<(year===1981?510:320);i++){tick(.01);heights.push(player.y);}
    assert.equal(controller.getState().mode,'fort');near(player.y,fort.deckY+person.eyeHeight);near(local(player).z,.60,.005);
    for(let i=1;i<heights.length;i++)assert(heights[i]>=heights[i-1]-.00001,'Climbing must not snap back to the ground');
    const before={...player};tick(6);assert.equal(controller.getState().mode,'fort');near(player.x,before.x);near(player.z,before.z);near(player.y,before.y);
    assert.match(target(/Climb down/).label,/ladder/);
    tick(1.2/person.walkSpeed,{forward:1});assert(local(player).z<-.34);near(player.y,fort.deckY+person.eyeHeight);
    const slide=target(/Slide down the blue slide/);assert.equal(slide.activate(player),true);assert.equal(slide.activate(player),false);
    tick(3);assert.equal(controller.active,null);near(player.y,surfaceHeight(player.x,player.z)+person.eyeHeight);assert(clear(player));
    assert(local(player).z<-4.0,'The slide exits beyond its actual end');
  }
});

check('Child keeps the same deck walking speed across eras and supports a separate descent',()=>{
  fixture(1981);climb();const earlyStart={...player};tick(.5,{forward:1});const earlyDistance=Math.hypot(player.x-earlyStart.x,player.z-earlyStart.z);near(earlyDistance,getPerspectiveProfile(1981,'child').walkSpeed*.5,.002);
  fixture(1987);climb();const childStart={...player};tick(.5,{forward:1});near(Math.hypot(player.x-childStart.x,player.z-childStart.z),earlyDistance,.002);
  for(const yaw of [fort.yaw,fort.yaw+Math.PI/2,fort.yaw+Math.PI,fort.yaw-Math.PI/2]){
    player.yaw=yaw;tick(8,{forward:1});const p=local(player);assert(Math.abs(p.x)<.70&&Math.abs(p.z)<.70);near(player.y,fort.deckY+person.eyeHeight);
  }
  player={...world(0,fort.deckY-fort.floorY+person.eyeHeight,.60),yaw:fort.yaw,pitch:0};
  assert.equal(target(/Climb down/).activate(player),true);tick(3.1);assert.equal(controller.active,null);assert(clear(player));near(player.y,fort.floorY+person.eyeHeight);
});

check('one persistent controller follows repeated era poses without retaining old landings or deck axes',()=>{
  fixture(1987);
  const persistentController=controller,fortReference=backyard.play.fort;
  let previousPlayer={...player},previousClimb=target(/Climb the fort ladder/);
  for(const year of [1981,1987,1981,1987]){
    for(const model of models)model.setEra?.(year);
    person=getPerspectiveProfile(year,'child');
    assert.strictEqual(controller,persistentController);assert.strictEqual(backyard.play.fort,fortReference);
    near(fort.x,year===1981?2.8:6);near(fort.z,year===1981?-24.2:-20.7);near(fort.yaw,year===1981?Math.PI:.55);
    assert.equal(previousClimb.activate(previousPlayer),false,'An old ground prompt cannot mount the relocated fort');
    const entry=world(...fort.ladder.ground);
    player={...entry,y:entry.y+person.eyeHeight,yaw:fort.yaw,pitch:0};
    climb();
    const deckStart=local(player);tick(.5,{forward:1});
    near(local(player).x,deckStart.x);near(local(player).z,deckStart.z-person.walkSpeed*.5);
    tick(.5,{forward:1});assert(target(/Slide down/).activate(player));tick(3);
    assert.equal(controller.active,null);assert(clear(player));
    const landing=world(...fort.slide.ground);near(player.x,landing.x);near(player.z,landing.z);
    player={...entry,y:entry.y+person.eyeHeight,yaw:fort.yaw,pitch:0};
    climb();assert(target(/Climb down/).activate(player));tick(3.1);
    assert.equal(controller.active,null);assert(clear(player));near(player.x,entry.x);near(player.z,entry.z);
    previousPlayer={...player};previousClimb=target(/Climb the fort ladder/);
  }
});

check('an externally changed era releases an active fort onto the current clear landing',()=>{
  for(const [from,to]of [[1987,1981],[1981,1987]]){
    fixture(from);climb();
    for(const model of models)model.setEra?.(to);
    person=getPerspectiveProfile(to,'child');
    const landed=controller.update(.016,{},player);assert(landed);assert.equal(controller.active,null);assert(clear(landed));
    const ground=world(...fort.ladder.ground);near(landed.x,ground.x);near(landed.z,ground.z);
    near(landed.y,surfaceHeight(landed.x,landed.z)+person.eyeHeight);
  }
});

check('Baby can use the 1981 toddler seat but cannot mount the fort or the later swings',()=>{
  for(const year of [1981,1987]){
    fixture(year,'baby');assert.equal(controller.interactionTarget(player),null,'Baby has no fort climb prompt');
  }
  fixture(1981,'baby');atSwing('playset-toddler');assert(target(/Swing on wooden toddler/).activate(player));tick(1.2);
  assert.equal(controller.active?.id,'playset-toddler');const exit=controller.exit(player);assert(exit&&clear(exit));
  fixture(1987);atSwing('playset-glider');const oldMount=target(/Ride wooden glider/);
  person=getPerspectiveProfile(1987,'baby');player.y=surfaceHeight(player.x,player.z)+person.eyeHeight;
  assert.equal(controller.interactionTarget(player),null);assert.equal(oldMount.activate(player),false,'A stale child prompt cannot let Baby mount the glider');
});

check('both swing years move existing seats, suspension and eye position together, then dismount clearly',()=>{
  for(const [year,id]of [[1981,'playset-belt'],[1981,'playset-toddler'],[1987,'playset-trapeze'],[1987,'playset-glider']]){
    fixture(year);const swing=atSwing(id),action=target(id==='playset-glider'?/Ride wooden glider/:/Swing on/);
    const mesh=swing.meshes.find(mesh=>mesh.userData.motion==='glider-seat')||swing.meshes[0],restMatrix=mesh.matrix.clone();
    assert(clear(swing.restSeat),'The player can stand directly in the resting swing');
    assert.equal(action.activate(player),true);assert.equal(action.activate(player),false);tick(1.50);
    assert.equal(controller.active.kind,'swing');assert(!mesh.matrix.equals(restMatrix));
    assert(!colliders.some(c=>c.itemId===swing.itemId),'Movement must not reintroduce a swing barrier');
    const motion=mesh.matrix.clone().multiply(restMatrix.clone().invert());
    const movedSeat=new THREE.Vector3(swing.restSeat.x,swing.restSeat.y,swing.restSeat.z).applyMatrix4(motion);
    const seat=swing.seatPose(0);near(movedSeat.x,seat.x);near(movedSeat.y,seat.y);near(movedSeat.z,seat.z);
    const offset=Math.min(.72,Math.max(.25,person.eyeHeight*.68));
    near(new THREE.Vector3(player.x,player.y,player.z).distanceTo(new THREE.Vector3(seat.x,seat.y,seat.z)),offset);
    const leave=target(/Get off/).activate(player);assert(leave);assert.equal(controller.active,null);assert(clear(leave));
    assert(mesh.matrix.equals(restMatrix),'Existing mesh returns to its rest transform');
    assert(clear(swing.restSeat),'The dismounted seat stays passable');
  }
});

check('glider riding takes ownership from its free push without fighting the existing articulation',()=>{
  fixture();const swing=atSwing('playset-glider'),push=backyard.interactives.find(item=>item.id==='glider-push');
  push.activate();backyard.update(.05);assert(push.getState().running);
  target(/Ride wooden glider/).activate(player);assert(!push.getState().running);tick(1.3);
  const matrices=swing.meshes.map(mesh=>mesh.matrix.clone());push.activate();backyard.update(.05);
  assert(!push.getState().running);swing.meshes.forEach((mesh,i)=>assert(mesh.matrix.equals(matrices[i])));
});

check('pause, zero or invalid time and repeated Space preserve a stable active pose',()=>{
  fixture();atSwing(person.year===1981?'playset-belt':'playset-trapeze');target(/Swing on/).activate(player);tick(1.45);
  const before=controller.getState(),swing=backyard.play.swings.find(item=>item.id==='playset-trapeze'),matrices=swing.meshes.map(mesh=>mesh.matrix.clone());
  controller.pause();assert.deepEqual(controller.getState(),before);
  for(const dt of [0,-1,NaN,Infinity])controller.update(dt,{yaw:player.yaw,pitch:player.pitch},player);
  assert.deepEqual(controller.getState(),before);swing.meshes.forEach((mesh,i)=>assert(mesh.matrix.equals(matrices[i])));
  controller.update(10,{yaw:player.yaw},player);near(controller.getState().time,before.time+.05);
  const leave=target(/Get off/);assert(leave.activate(player));assert.equal(leave.activate(player),false);
});

check('a failed exit leaves the moving seat and its rider in the same pose',()=>{
  fixture();const swing=atSwing(person.year===1981?'playset-belt':'playset-trapeze');target(/Swing on/).activate(player);tick(1.5);
  const matrices=swing.meshes.map(mesh=>mesh.matrix.clone()),before=controller.getState();
  const blocked={name:'Temporary complete exit obstruction',minX:-100,maxX:100,minZ:-100,maxZ:100,minY:0,maxY:10,enabled:true};colliders.push(blocked);
  assert.equal(controller.exit(player),null);assert.deepEqual(controller.getState(),before);
  swing.meshes.forEach((mesh,i)=>assert(mesh.matrix.equals(matrices[i])));colliders.pop();assert(controller.exit(player));
});

check('role changes, era changes and explicit navigation release play safely',()=>{
  fixture();climb();person=getPerspectiveProfile(1987,'parent');
  const parentPose=controller.update(.016,{},player);assert(parentPose);assert.equal(controller.active,null);near(parentPose.y,surfaceHeight(parentPose.x,parentPose.z)+1.397);assert(clear(parentPose));
  fixture(1987);const swing=atSwing('playset-glider');target(/Ride/).activate(player);tick(1.2);
  for(const model of models)model.setEra?.(1981);person=getPerspectiveProfile(1981,'child');
  const childPose=controller.update(.016,{},player);assert(childPose);assert.equal(controller.active,null);assert(clear(childPose));near(childPose.y,surfaceHeight(childPose.x,childPose.z)+1.016);
  assert(swing.meshes.every(mesh=>!mesh.visible),'No glider remains visible in 1981');
  fixture(1981);atSwing('playset-toddler');target(/Swing/).activate(player);tick(1.2);controller.release();assert.equal(controller.active,null);assert.equal(controller.update(.016,{},player),null);
});

check('repeated mounting and era changes preserve all original mesh, material and collider references',()=>{
  for(let i=0;i<8;i++){
    const year=i%2?1981:1987;fixture(year);atSwing(year===1981?'playset-toddler':'playset-glider');target(/Swing|Ride/).activate(player);tick(.9);assert(controller.exit(player));
  }
  const now=snapshot();assert.equal(now.meshes.length,original.meshes.length);assert.equal(now.colliders.length,original.colliders.length);
  now.meshes.forEach((record,i)=>{assert.strictEqual(record.object,original.meshes[i].object);assert.strictEqual(record.geometry,original.meshes[i].geometry);assert.strictEqual(record.material,original.meshes[i].material);});
  now.colliders.forEach((collider,i)=>assert.strictEqual(collider,original.colliders[i]));
  const timber=original.meshes.map(record=>record.material).find(material=>material.name==='Photographed pale rough timber frame wood');assert(timber);
  backyard.setEra(1981);assert.equal(timber.color.getHex(),0xb59168);backyard.setEra(1987);assert.equal(timber.color.getHex(),0x92704d);
});

console.log(`Verified ${passed} first-person backyard play behaviors against real scene geometry.`);
