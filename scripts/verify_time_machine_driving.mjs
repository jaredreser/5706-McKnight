#!/usr/bin/env node
// Exercise the authored cart, its linked steering, and the shared ride/travel
// controllers. Flat ground and simple walls isolate movement from yard decor.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {buildGarageContents} from '../dist/js/garage-contents.js';
import {createCycleRidingController,cycleRidingTuning} from '../dist/js/cycle-riding.js';
import {createTimeMachineRideable} from '../dist/js/time-machine-rideable.js';
import {createTimeTravelController} from '../dist/js/time-travel.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';

const yard=buildBackyardMemories(THREE,site);
const photoProps=buildPhotoProps(THREE,site),garage=buildGarageContents(THREE,site);
const machine=yard.timeMachine,cart=createTimeMachineRideable(machine);
const bicycles=[...photoProps.rideables,...garage.rideables];
const flatSite={bounds:{x0:-200,x1:200,z0:-200,z1:200},yardHeight:0};
let profile=getPerspectiveProfile(1987,'child'),passed=0;
const failures=[];
const close=(actual,expected,tolerance=.001)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} is not within ${tolerance} of ${expected}`);
function check(name,test){
  try{test();passed++;console.log(`PASS ${name}`);}
  catch(error){failures.push({name,error});console.error(`FAIL ${name}: ${error.message}`);}
}
function run(controller,seconds,input={forward:1}){
  for(let index=0;index<Math.ceil(seconds*120);index++)controller.update(1/120,input);
}
function side(cycle=cart){return {x:cycle.bounds.min.x-.32,y:profile.eyeHeight,z:cycle.group.position.z};}
function clearOf(point,boxes,radius=cycleRidingTuning.avatarRadius){
  return boxes.every(box=>box.enabled===false||point.x+radius<=box.minX||point.x-radius>=box.maxX||point.z+radius<=box.minZ||point.z-radius>=box.maxZ);
}
function fixture(extras=[],options={}){
  profile=getPerspectiveProfile(options.year??1987,options.role??'child');
  yard.setVisible(true);photoProps.setVisible(true);garage.setVisible(true);
  yard.setEra(profile.year);photoProps.setEra(profile.year);garage.setEra(profile.year);
  machine.setRiding(false);machine.setPose({x:0,y:0,z:0,yaw:0,steering:0});
  bicycles.forEach((cycle,index)=>{
    cycle.setRiding(false);cycle.updatePose({x:100+index*10,y:0,z:100,yaw:0,pitch:0});
  });
  const colliders=[...cart.colliders,...bicycles.flatMap(cycle=>cycle.colliders),...extras];
  const controller=createCycleRidingController({THREE,site:{...flatSite,...options.site},photoProps,garage,
    extraRideables:[cart],colliders,surfaceHeight:()=>0,getProfile:()=>profile});
  if(options.mount!==false)assert(controller.enter(cart,side()),'the child can reach the real cart from its side');
  return {controller,colliders};
}
function cameraPlayer(controller){
  const camera=controller.cameraPose();
  return {x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.yaw,pitch:-.14};
}

check('the existing bicycle, tricycle and authored Time Machine coexist',()=>{
  const {controller}=fixture();
  assert.equal(controller.cycles.length,3);
  assert.deepEqual(new Set(controller.cycles.map(cycle=>cycle.kind)),new Set(['bicycle','tricycle','time-machine']));
  assert.strictEqual(controller.cycles.at(-1),cart);
  assert.strictEqual(cart.group,machine.group);assert.strictEqual(cart.bounds,machine.bounds);
  assert.strictEqual(cart.localBounds,machine.localBounds);assert.strictEqual(cart.colliders,machine.colliders);
  const steer=cart.group.getObjectByName('Linked front wheel fork and handlebars');
  assert(steer&&steer.children.length>1,'the actual fork and handlebars have a shared moving pivot');
  const parts=steer.children.flatMap(mesh=>mesh.userData.parts||[]);
  for(const name of ['Bicycle steering stem','Bicycle swept handlebar left','Bicycle swept handlebar right',
    'Black bicycle handle grip','Bicycle fork blade','Steerable bicycle front tire'])assert(parts.includes(name),name);
  assert(steer.children.every(mesh=>mesh.userData.motion==='time-machine-steering'));
  controller.release();
});

check('only the 1987 child can mount the visible machine from reachable ground',()=>{
  const {controller}=fixture([],{mount:false});
  const approach=side(),prompt=controller.interactionTarget(approach);
  assert(prompt&&/Drive Time Machine/.test(prompt.label));
  for(const [year,role]of [[1981,'baby'],[1987,'baby'],[2026,'baby'],[1981,'child'],[1981,'parent'],[1987,'parent'],[2026,'child'],[2026,'parent']]){
    profile=getPerspectiveProfile(year,role);yard.setEra(year);
    assert.equal(controller.enter(cart,{...approach,y:profile.eyeHeight}),false);
    assert.equal(prompt.activate(),false,'a stale prompt cannot bypass the current visitor profile');
  }
  profile=getPerspectiveProfile(1987,'child');yard.setEra(1987);yard.setVisible(false);
  assert.equal(controller.enter(cart,approach),false);assert.equal(controller.interactionTarget(approach),null);
  yard.setVisible(true);
  assert.equal(controller.enter(cart,{...approach,x:10}),false,'distant mounting is rejected');
  assert.equal(controller.enter(cart,{...approach,y:approach.y+2}),false,'an elevated visitor cannot teleport onto the cart');
  assert(controller.enter(cart,approach));controller.release();
  const wall={name:'Approach wall',minX:cart.bounds.min.x-.22,maxX:cart.bounds.min.x-.18,minZ:-3,maxZ:3,minY:0,maxY:3};
  const blocked=fixture([wall],{mount:false});
  assert.equal(blocked.controller.enter(cart,side()),false,'solid walls remain solid during entry');
});

check('driving turns the actual front wheel and handlebars toward the turn',()=>{
  const {controller}=fixture();
  const parkedBicycles=bicycles.map(cycle=>cycle.group.position.clone());
  const resources=[];cart.group.traverse(mesh=>{if(mesh.isMesh)resources.push([mesh,mesh.geometry,mesh.material]);});
  const colliderRefs=[...cart.colliders],boundsRef=cart.bounds;
  run(controller,2.5);
  assert(machine.z<-2,'forward input moves the cart along its authored nose');
  close(controller.active.speed,cycleRidingTuning.tricycleSpeed);
  run(controller,.9,{forward:1,steer:1});
  assert(machine.x>.12&&machine.yaw<-.2,'right input produces a rightward curve');
  const steer=cart.group.getObjectByName('Linked front wheel fork and handlebars');
  assert(steer.rotation.y<-.15,'the fork turns right for the local -Z forward direction');
  const forkForward=new THREE.Vector3(0,0,-1).applyQuaternion(steer.getWorldQuaternion(new THREE.Quaternion()));
  const bodyRight=new THREE.Vector3(1,0,0).applyQuaternion(cart.group.getWorldQuaternion(new THREE.Quaternion()));
  assert(forkForward.dot(bodyRight)>.15,'the front wheel points toward the right-hand curve');
  run(controller,.7,{forward:1,steer:-1});assert(steer.rotation.y>.15,'left input reverses the linked steering');
  close(machine.getPose().y,0);close(cart.group.position.y,0);
  assert.strictEqual(cart.bounds,boundsRef);
  colliderRefs.forEach((box,index)=>assert.strictEqual(cart.colliders[index],box));
  const currentMeshes=[];cart.group.traverse(mesh=>{if(mesh.isMesh)currentMeshes.push(mesh);});
  assert.equal(currentMeshes.length,resources.length);
  for(const [mesh,geometry,material]of resources){assert(currentMeshes.includes(mesh));assert.strictEqual(mesh.geometry,geometry);assert.strictEqual(mesh.material,material);}
  bicycles.forEach((cycle,index)=>assert(cycle.group.position.equals(parkedBicycles[index]),'driving the cart does not move another cycle'));
  controller.release();
});

check('the cart coasts, brakes, reverses and remains still during pause',()=>{
  const {controller}=fixture();run(controller,3,{forward:1,boost:true});
  close(controller.active.speed,cycleRidingTuning.tricycleBoost);
  run(controller,.25,{forward:-1});
  assert(controller.active.speed>0&&controller.active.speed<1.5,'reverse input first brakes forward momentum');
  run(controller,2,{forward:-1});close(controller.active.speed,-cycleRidingTuning.tricycleReverse);
  const reverseStart=machine.z;run(controller,.6,{forward:-1});assert(machine.z>reverseStart,'reversing moves backward');
  run(controller,2,{});close(controller.active.speed,0);
  const stopped=machine.getPose();run(controller,1,{});assert.deepEqual(machine.getPose(),stopped,'an idle cart does not drift');
  run(controller,.7,{forward:1,steer:.6});controller.pause();
  const paused=machine.getPose();run(controller,2,{});assert.deepEqual(machine.getPose(),paused);
  close(controller.active.speed,0);assert(controller.getState().paused);
  for(const dt of [0,-1,NaN,Infinity])controller.update(dt,{forward:1});
  assert.deepEqual(machine.getPose(),paused);
  controller.release();
});

check('thin walls and site edges stop the cart without tunneling or height drift',()=>{
  const wall={name:'Thin solid wall',minX:-20,maxX:20,minZ:-4,maxZ:-3.98,minY:0,maxY:3};
  const {controller}=fixture([wall]);run(controller,5,{forward:1,boost:true});
  assert(cart.bounds.min.z>=wall.maxZ-.001);
  assert.equal(controller.active.lastObstacle,wall.name);close(controller.active.speed,0);
  close(machine.getPose().y,0);close(cart.group.position.y,0);
  const stopped=machine.getPose();
  for(let index=0;index<5;index++)controller.update(3,{forward:1,boost:true});
  assert.deepEqual(machine.getPose(),stopped,'repeated blocked frames preserve the grounded pose');
  controller.release();
  const edge=fixture([],{site:{bounds:{x0:-5,x1:5,z0:-3,z1:5}}});run(edge.controller,5);
  assert(cart.bounds.min.z>=-3);assert.equal(edge.controller.active.lastObstacle,'Site boundary');
  close(machine.getPose().y,0);edge.controller.release();
});

check('shared walking colliders follow the cart and restore only after a clear exit',()=>{
  const {controller}=fixture();
  assert(cart.colliders.every(box=>box.enabled===false),'the seated child cannot collide with the cart frame');
  run(controller,1.4,{forward:1,steer:.8});
  const pose=machine.getPose(),camera=controller.cameraPose();
  close(camera.position.x,pose.x);close(camera.position.z,pose.z);close(camera.position.y,pose.y+machine.seatedEyeHeight);
  close(camera.yaw,pose.yaw);
  const actual=new THREE.Box3().setFromObject(cart.group,true);
  for(const box of cart.colliders){
    close(box.minX,cart.bounds.min.x);close(box.maxX,cart.bounds.max.x);
    close(box.minZ,cart.bounds.min.z);close(box.maxZ,cart.bounds.max.z);
    assert(box.minX<=actual.min.x+.001&&box.maxX>=actual.max.x-.001&&box.minZ<=actual.min.z+.001&&box.maxZ>=actual.max.z-.001,
      'the shared walking footprint conservatively contains the rotated geometry');
  }
  const exit=controller.exit();assert(exit&&clearOf(exit,cart.colliders));
  assert.equal(controller.active,null);assert.equal(controller.cameraPose(),null);
  assert(cart.colliders.every(box=>box.enabled));assert.deepEqual(machine.getPose(),pose,'dismount parks the cart where it was driven');
  const blocked=fixture();
  const b=cart.bounds;
  const enclosure=[
    {minX:b.min.x-.8,maxX:b.min.x+.025,minZ:b.min.z-.8,maxZ:b.max.z+.8},
    {minX:b.max.x-.025,maxX:b.max.x+.8,minZ:b.min.z-.8,maxZ:b.max.z+.8},
    {minX:b.min.x-.8,maxX:b.max.x+.8,minZ:b.min.z-.8,maxZ:b.min.z+.025},
    {minX:b.min.x-.8,maxX:b.max.x+.8,minZ:b.max.z-.025,maxZ:b.max.z+.8},
  ].map(box=>({...box,name:'Exit enclosure',minY:0,maxY:3}));
  blocked.colliders.push(...enclosure);
  assert.equal(blocked.controller.exit(),null);assert(blocked.controller.active,'the child stays seated when every exit is blocked');
  close(blocked.controller.active.speed,0);assert(cart.colliders.every(box=>box.enabled===false));
  enclosure[1].enabled=false;
  const safe=blocked.controller.exit();assert(safe&&safe.x>cart.bounds.max.x);
  assert(clearOf(safe,[...cart.colliders,...enclosure]),'the available opposite side clears both frame and obstacles');
});

check('hiding the yard or changing role or era stops the ride and preserves its parking place',()=>{
  for(const change of ['hidden','baby','parent','1981','2026']){
    const {controller}=fixture();run(controller,.9,{forward:1,steer:.5});const parked=machine.getPose();
    if(change==='hidden')yard.setVisible(false);
    else if(change==='baby'||change==='parent')profile=getPerspectiveProfile(1987,change);
    else {profile=getPerspectiveProfile(Number(change),'child');yard.setEra(profile.year);}
    controller.update(.2,{forward:1});
    assert.equal(controller.active,null);assert.deepEqual(machine.getPose(),parked);
    if(change==='baby'||change==='parent')assert(cart.colliders.every(box=>box.enabled));
    else {assert.equal(cart.group.visible,false);assert(cart.colliders.every(box=>box.enabled===false));}
    profile=getPerspectiveProfile(1987,'child');yard.setEra(1987);yard.setVisible(true);
    assert(cart.group.visible);assert(cart.colliders.every(box=>box.enabled));assert.deepEqual(machine.getPose(),parked);
  }
});

check('separate time travel starts at the driven location and preserves its steered heading',()=>{
  const {controller,colliders}=fixture();run(controller,2);run(controller,.8,{forward:1,steer:.8});
  const moved=machine.getPose(),parkedBicycles=bicycles.map(cycle=>cycle.group.position.clone());
  assert(Math.hypot(moved.x,moved.z)>2&&Math.abs(moved.yaw)>.1);
  const player=cameraPlayer(controller);let arrivals=0;const finishes=[];
  const options={machine,getProfile:()=>profile,surfaceHeight:()=>0,colliders,bounds:flatSite.bounds};
  const standingOnly=createTimeTravelController(options);
  assert.equal(standingOnly.canEnter(player),false,'the seated eye height requires the explicit seated path');
  const travel=createTimeTravelController({...options,isSeated:()=>controller.active?.cycle===cart,
    onTravel:seated=>{
      assert(travel.committing);arrivals++;
      close(seated.x,moved.x);close(seated.z,moved.z);close(seated.y,machine.seatedEyeHeight);close(seated.yaw,moved.yaw);
      profile=getPerspectiveProfile(2026,'child');yard.setEra(2026);photoProps.setEra(2026);garage.setEra(2026);
      controller.update(0,{});
      return {...seated,y:profile.eyeHeight};
    },onFinish:arrived=>finishes.push(arrived)});
  assert(travel.begin(player));assert.equal(travel.begin(player),false);controller.pause();
  for(let index=0;index<150;index++){controller.update(.02,{});travel.update(.02);}
  assert.equal(arrivals,1);assert.deepEqual(finishes,[true]);assert.equal(travel.active,false);
  assert.equal(controller.active,null);assert.equal(cart.group.visible,false);assert(cart.colliders.every(box=>box.enabled===false));
  assert.deepEqual(machine.getPose(),moved,'the transition retains the cart pose while its era is hidden');
  bicycles.forEach((cycle,index)=>assert(cycle.group.position.equals(parkedBicycles[index])));
  profile=getPerspectiveProfile(1987,'child');yard.setEra(1987);photoProps.setEra(1987);garage.setEra(1987);
  assert.deepEqual(machine.getPose(),moved);assert(cart.colliders.every(box=>box.enabled));
  for(const cycle of bicycles){
    assert(controller.enter(cycle,side(cycle)),`the ${cycle.kind} remains independently rideable`);
    const before=cycle.group.position.clone();run(controller,.8);assert(cycle.group.position.distanceTo(before)>.1);
    assert(controller.exit());assert.deepEqual(machine.getPose(),moved,'riding another cycle does not move the cart');
  }
});

console.log(JSON.stringify({passed,failed:failures.length,actualModel:true,nativeWebGLVerified:false},null,2));
if(failures.length){for(const {name,error}of failures)console.error(`${name}\n${error.stack}`);process.exitCode=1;}
