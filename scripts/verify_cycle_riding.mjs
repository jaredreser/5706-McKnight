#!/usr/bin/env node
// Behavioral checks use the authored meshes, colliders and real property.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {buildGarageContents} from '../dist/js/garage-contents.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {createCycleRidingController,cycleRidingTuning} from '../dist/js/cycle-riding.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';
import {createGameInput} from '../dist/js/game-input.js';

const close=(actual,expected,tolerance=.001)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} is not within ${tolerance} of ${expected}`);
let passed=0;
function check(name,test){test();passed++;console.log(`PASS ${name}`);}
const photoProps=buildPhotoProps(THREE,site),garage=buildGarageContents(THREE,site);
const cycles=[...photoProps.rideables,...garage.rideables];
const flatSite={bounds:{x0:-200,x1:200,z0:-200,z1:200},yardHeight:0};
let profile=getPerspectiveProfile(1987,'child');
function run(controller,seconds,input={forward:1}){for(let index=0;index<Math.ceil(seconds*120);index++)controller.update(1/120,input);}
function runInput(controller,seconds,input){for(let index=0;index<Math.ceil(seconds*120);index++)controller.update(1/120,input.sample());}
function forwardGesture(controller,kind,count){
  const input=createGameInput(),press=(on,time)=>kind==='keyboard'?input.setKey('ArrowUp',on,time):input.setJoystick(0,on?-1:0,time);
  for(let i=0;i<count;i++){
    press(true,i*160);
    if(i<count-1){runInput(controller,.08,input);press(false,i*160+80);runInput(controller,.08,input);}
  }
  return input;
}
function side(cycle,offset=.32){return {x:cycle.bounds.min.x-offset,z:cycle.group.position.z,y:profile.eyeHeight};}
function fixture(kind='bicycle',extras=[],options={}){
  profile=getPerspectiveProfile(options.year||1987,options.role||'child');
  photoProps.setVisible(true);garage.setVisible(true);photoProps.setEra(profile.year);garage.setEra(profile.year);
  cycles.forEach((cycle,index)=>{cycle.setRiding(false);cycle.updatePose({x:100+index*10,y:0,z:100,yaw:0});});
  const cycle=cycles.find(entry=>entry.kind===kind);cycle.updatePose({x:0,y:0,z:0,yaw:0});
  const colliders=[...cycles.flatMap(entry=>entry.colliders),...extras];
  const controller=createCycleRidingController({THREE,site:{...flatSite,...options.site},photoProps,garage,colliders,surfaceHeight:options.surfaceHeight||(()=>0),getProfile:()=>profile});
  if(options.mount!==false)assert.equal(controller.enter(cycle,side(cycle)),true);
  return {controller,cycle,colliders};
}
function clearOfSelf(point,cycle){return cycle.colliders.every(box=>point.x+.22<=box.minX||point.x-.22>=box.maxX||point.z+.22<=box.minZ||point.z-.22>=box.maxZ);}

check('the real bicycle and tricycle have isolated, persistent moving geometry',()=>{
  assert.equal(cycles.length,2);
  for(const cycle of cycles){
    assert.ok(cycle.batches.length>3);
    assert.equal(cycle.wheels.length,cycle.kind==='bicycle'?2:3);
    assert(cycle.batches.every(batch=>batch.userData.furnishingIds.length===1&&batch.userData.furnishingIds[0]===cycle.id));
    assert.equal(cycle.group.userData.riding,false);
    assert(cycle.batches.every(batch=>batch.userData.keepColor));
    assert(cycle.colliders.every(box=>box.cycleId===cycle.id),'garage-door occupancy can identify every cycle collision part');
  }
  const bicycle=cycles[0],parts=bicycle.batches.flatMap(batch=>batch.userData.parts);
  for(const name of ['Red bicycle soft pouch bowed front','Red bicycle pouch soft sides and closed bottom','Pouch woven strap over handlebar'])assert(parts.includes(name));
  assert.deepEqual(bicycle.item.eras,[1987]);assert.deepEqual(cycles[1].item.eras,[1981,1987]);
});

check('both cycles accelerate, steer, coast, brake and reverse at child-sized speeds',()=>{
  for(const kind of ['bicycle','tricycle']){
    const {controller,cycle}=fixture(kind);
    run(controller,3);
    assert(cycle.group.position.z<-2);
    close(controller.active.speed,kind==='bicycle'?cycleRidingTuning.bicycleSpeed:cycleRidingTuning.tricycleSpeed);
    run(controller,1,{forward:1,steer:1});
    assert(cycle.group.rotation.y<-.2&&cycle.group.position.x>.15,'right steering follows the nose');
    run(controller,5,{});close(controller.active.speed,0);
    run(controller,2,{forward:-1});assert(controller.active.speed<-.4);
    controller.release();
  }
  const {controller}=fixture();run(controller,5,{forward:1,boost:true});close(controller.active.speed,cycleRidingTuning.bicycleBoost);
  const before=controller.active.speed;
  run(controller,.25,{forward:-1});assert(controller.active.speed>0&&controller.active.speed<before,'reverse input initially brakes');
});

check('actual keyboard and touch gestures produce sustained normal, exactly double and exactly triple bicycle speed',()=>{
  const speeds={keyboard:[],touch:[]};
  for(const kind of ['keyboard','touch'])for(const tier of [1,2,3]){
    const {controller,cycle}=fixture('bicycle');
    const input=forwardGesture(controller,kind,tier);assert.equal(input.sample().boostMultiplier,tier);
    runInput(controller,7,input);
    close(controller.active.speed,cycleRidingTuning.bicycleSpeed*tier);
    const before=cycle.group.position.clone();runInput(controller,1.25,input);
    const distance=before.distanceTo(cycle.group.position);
    close(distance,cycleRidingTuning.bicycleSpeed*tier*1.25,.004);
    speeds[kind].push(controller.active.speed);
    if(kind==='keyboard')input.setKey('ArrowUp',false,8000);else input.setJoystick(0,0,8000);
    const moving=controller.active.speed;runInput(controller,.5,input);
    assert(controller.active.speed>0&&controller.active.speed<moving,'Releasing forward should coast down, not stay in powered boost');
    input.setKey('ArrowDown',true,8600);assert.equal(input.sample().boostMultiplier,1);
    const coasting=controller.active.speed;runInput(controller,.25,input);
    assert(controller.active.speed>=0&&controller.active.speed<coasting,'Down brakes before reversing');
    runInput(controller,4,input);close(controller.active.speed,-cycleRidingTuning.bicycleReverse);
    controller.release();
  }
  for(const values of Object.values(speeds)){close(values[1],values[0]*2);close(values[2],values[0]*3);}
  close(speeds.keyboard[1],cycleRidingTuning.bicycleBoost);close(speeds.keyboard[2],cycleRidingTuning.bicycleFastest);
});

check('ordinary boost remains 2× and excessive bicycle multipliers are bounded at 3×',()=>{
  for(const [input,expected]of [[{forward:1,boost:true},5.6],[{forward:1,boost:true,boostMultiplier:100},8.4],[{forward:1,boost:false,boostMultiplier:3},2.8]]){
    const {controller}=fixture();run(controller,7,input);close(controller.active.speed,expected);controller.release();
  }
});

check('Baby rides the tricycle slowly in either era while Child keeps ordinary riding speed',()=>{
  for(const year of [1981,1987]){
    const {controller,cycle}=fixture('tricycle',[],{year,role:'baby'});
    const input=forwardGesture(controller,'touch',3);
    assert.equal(input.sample().boostMultiplier,3);
    runInput(controller,4,input);close(controller.active.speed,cycleRidingTuning.babySpeed);
    assert(cycle.group.position.z> -1.5&&cycle.group.position.z<-.9);
    run(controller,2,{forward:-1});close(controller.active.speed,-cycleRidingTuning.babyReverse);
    const camera=controller.cameraPose();assert(camera.position.y<.55&&camera.position.y>.40);
    controller.release();
    const child=fixture('tricycle',[],{year,role:'child'});run(child.controller,3,{forward:1,boost:true,boostMultiplier:3});
    close(child.controller.active.speed,cycleRidingTuning.tricycleBoost);
    profile=getPerspectiveProfile(year,'baby');child.controller.update(.01,{forward:1,boost:true,boostMultiplier:3});
    assert(child.controller.active.speed<=cycleRidingTuning.babySpeed);child.controller.release();
  }
  const bicycle=fixture('bicycle',[],{role:'baby',mount:false});
  assert.equal(bicycle.controller.interactionTarget(side(bicycle.cycle)),null);
  assert.equal(bicycle.controller.enter(bicycle.cycle,side(bicycle.cycle)),false,'Baby cannot ride the child bicycle');
});

check('parents, hidden cycles, stale actions and absent eras cannot authorize a ride',()=>{
  const {controller,cycle}=fixture('bicycle',[],{mount:false});
  const prompt=controller.interactionTarget(side(cycle));assert(prompt&&/Ride/.test(prompt.label));
  profile={...profile,role:'parent'};
  assert.equal(controller.interactionTarget(side(cycle)),null);assert.equal(prompt.activate(),false);assert.equal(controller.enter(cycle,side(cycle)),false);
  profile={...profile,role:'child'};photoProps.setVisible(false);assert.equal(controller.enter(cycle,side(cycle)),false);
  photoProps.setVisible(true);photoProps.setEra(1981);profile=getPerspectiveProfile(1981,'child');
  assert.equal(controller.enter(cycle,side(cycle)),false);
  photoProps.setEra(1987);profile=getPerspectiveProfile(1987,'child');assert(controller.enter(cycle,side(cycle)));
  run(controller,.5);const before=cycle.group.position.clone();profile={...profile,role:'parent'};
  controller.update(.2,{forward:1});assert.equal(controller.active,null);assert(cycle.group.position.equals(before));
  profile={...profile,role:'child'};assert(controller.enter(cycle,{...side(cycle),z:cycle.group.position.z}));
  photoProps.setEra(1981);profile={...profile,year:1981};controller.update(.1,{forward:1});
  assert.equal(controller.active,null);assert(cycle.batches.every(batch=>!batch.visible));
});

check('mounting requires a nearby unobstructed approach at ground level',()=>{
  const wall={name:'Access wall',minX:-.49,maxX:-.45,minZ:-2,maxZ:2,minY:0,maxY:3};
  const {controller,cycle}=fixture('bicycle',[wall],{mount:false});
  assert.equal(controller.enter(cycle,side(cycle)),false,'a thin wall cannot be crossed to mount');
  assert.equal(controller.enter(cycle,{x:0,z:5,y:profile.eyeHeight}),false,'distant calls cannot teleport onto a cycle');
  assert.equal(controller.enter(cycle,{x:.65,z:0,y:profile.eyeHeight+1.8}),false,'the fort cannot be used to mount a cycle below');
  assert(controller.enter(cycle,{x:.65,z:0,y:profile.eyeHeight}),'clear opposite side is reachable');
});

check('thin walls and other parked objects stop moving cycles without tunneling',()=>{
  const wall={name:'Thin wall',minX:-20,maxX:20,minZ:-4,maxZ:-3.98,minY:0,maxY:3};
  for(const kind of ['bicycle','tricycle']){
    const {controller,cycle}=fixture(kind,[wall]);run(controller,5,{forward:1,boost:true});
    assert(cycle.bounds.min.z>=wall.maxZ-.003);assert.equal(controller.active.speed,0);assert.equal(controller.active.lastObstacle,'Thin wall');
    const stopped=cycle.group.position.clone();controller.update(3,{forward:1,boost:true});assert(cycle.group.position.equals(stopped));
  }
  const car={name:'Parked car',vehicleId:'test-car',minX:-1,maxX:1,minZ:-5,maxZ:-3,minY:0,maxY:1.6};
  const {controller,cycle}=fixture('bicycle',[car]);run(controller,4);assert(cycle.bounds.min.z>=car.maxZ);
  car.minX=8;car.maxX=10;run(controller,2);assert(cycle.group.position.z<-5,'moving another shared collider opens the route');
});

check('full 3× bicycle speed cannot tunnel through a thin wall at normal, low or stalled frame rates',()=>{
  const wall={name:'High-speed thin wall',minX:-20,maxX:20,minZ:-40,maxZ:-39.98,minY:0,maxY:3};
  for(const dt of [1/120,1/30,.25,3]){
    const {controller,cycle}=fixture('bicycle',[wall]);
    const input=forwardGesture(controller,'keyboard',3);runInput(controller,7,input);
    close(controller.active.speed,cycleRidingTuning.bicycleFastest);
    assert(cycle.bounds.min.z>wall.maxZ,'The test must reach full speed before the barrier');
    for(let i=0;i<Math.ceil(3/Math.min(dt,.25));i++)controller.update(dt,input.sample());
    assert(cycle.bounds.min.z>=wall.maxZ-.003,`${dt}s frames tunneled through the barrier`);
    close(controller.active.speed,0);assert.equal(controller.active.lastObstacle,wall.name);
    const stopped=cycle.group.position.clone();controller.update(60,input.sample());assert(cycle.group.position.equals(stopped));
    controller.release();
  }
});

check('stairs, house interiors, overhead obstacles and site edges block riding appropriately',()=>{
  let fixtureResult=fixture('tricycle',[],{surfaceHeight:(x,z)=>z<-1?.45:0});
  run(fixtureResult.controller,4);assert(fixtureResult.cycle.group.position.z>=-1);assert.equal(fixtureResult.controller.active.lastObstacle,'Step is too high');
  const house={main:{x0:-2,x1:2,z0:-5,z1:-2},wallInset:.2,porchDepth:0};
  fixtureResult=fixture('bicycle',[],{site:{house}});run(fixtureResult.controller,4);assert(fixtureResult.cycle.bounds.min.z>=-2);
  fixtureResult=fixture('bicycle',[{name:'Low rail',minX:-4,maxX:4,minZ:-2,maxZ:-1.95,minY:1.02,maxY:1.3}]);
  run(fixtureResult.controller,3);assert.equal(fixtureResult.controller.active.lastObstacle,'Low rail','head clearance includes the seated rider');
  fixtureResult=fixture('bicycle',[],{site:{bounds:{x0:-10,x1:10,z0:-3,z1:10}}});
  run(fixtureResult.controller,4);assert(fixtureResult.cycle.bounds.min.z>=-3);assert.equal(fixtureResult.controller.active.lastObstacle,'Site boundary');
});

check('moving preserves all resources and collider references while wheels roll',()=>{
  const {controller,cycle}=fixture('bicycle');
  const resources=cycle.batches.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material})),solidRefs=[...cycle.colliders],boundsRef=cycle.bounds,record=cycle.item;
  const oldFootprint=record.footprint.map(point=>[...point]);run(controller,2,{forward:1,steer:.35});
  assert(cycle.wheels.every(wheel=>Math.abs(wheel.pivot.rotation.x)>.02));
  assert.notDeepEqual(record.footprint,oldFootprint);assert.strictEqual(cycle.bounds,boundsRef);
  assert.strictEqual(photoProps.items.find(item=>item.id===cycle.id),record);
  for(const [index,resource] of resources.entries()){
    assert.strictEqual(cycle.batches[index],resource.mesh);assert.strictEqual(resource.mesh.geometry,resource.geometry);assert.strictEqual(resource.mesh.material,resource.material);
  }
  for(const [index,solid] of solidRefs.entries())assert.strictEqual(cycle.colliders[index],solid);
  const actual=new THREE.Box3().setFromObject(cycle.group,true);
  assert(actual.min.x>=record.geometryBounds.min[0]-.001&&actual.max.z<=record.geometryBounds.max[2]+.001);
  assert(cycle.colliders.some(box=>box.minZ<-2),'shared walking colliders follow the moving bicycle');
  const parked=cycle.group.position.clone();assert(controller.exit());assert(cycle.group.position.equals(parked));
  for(const year of [1981,1987,1981,1987])photoProps.setEra(year);
  assert(cycle.batches.every(mesh=>mesh.visible));assert(cycle.group.position.equals(parked));assert(cycle.colliders.every(box=>box.enabled));
});

check('the camera stays first-person and dismount finds a clear walking location',()=>{
  const {controller,cycle}=fixture('bicycle');run(controller,1,{forward:1,steer:.8});
  const camera=controller.cameraPose();assert(camera.position.distanceTo(cycle.group.position)<1.3);close(camera.yaw,cycle.group.rotation.y);
  assert(camera.target.y<camera.position.y);const position=cycle.group.position.clone();
  const target=controller.interactionTarget();assert(/Get off/.test(target.label));const exit=target.activate();
  assert(exit&&clearOfSelf(exit,cycle));assert.equal(controller.active,null);assert(cycle.group.position.equals(position));
  assert(cycle.group.userData.parked&&!cycle.group.userData.riding);assert.equal(controller.cameraPose(),null);
});

check('a trapped rider stops and remains mounted until a safe exit is available',()=>{
  const {controller,cycle,colliders}=fixture('tricycle');
  const enclosure=[
    {minX:-1,maxX:-.4,minZ:-2,maxZ:2}, {minX:.4,maxX:1,minZ:-2,maxZ:2},
    {minX:-1,maxX:1,minZ:-1,maxZ:-.65}, {minX:-1,maxX:1,minZ:.65,maxZ:1}
  ].map(box=>({...box,name:'Dismount enclosure',minY:0,maxY:3}));
  colliders.push(...enclosure);assert.equal(controller.exit(),null);assert(controller.active);close(controller.active.speed,0);
  enclosure[0].enabled=false;const exit=controller.exit();assert(exit&&clearOfSelf(exit,cycle));
});

check('pause and explicit navigation leave a parked cycle where the child moved it',()=>{
  const {controller,cycle}=fixture();run(controller,1);const parked=cycle.group.position.clone();
  controller.pause();close(controller.active.speed,0);controller.update(.2,{});assert(cycle.group.position.equals(parked));
  assert.strictEqual(controller.release(),cycle);controller.update(1,{forward:1});assert(cycle.group.position.equals(parked));
  assert.equal(controller.getState().active,false);assert(cycle.group.userData.parked);
});

check('new era obstacles relocate a parked cycle while retaining stable collision records',()=>{
  const {controller,cycle,colliders}=fixture('bicycle');controller.release();
  const obstruction={name:'New era furniture',minX:-.4,maxX:.4,minZ:-.8,maxZ:.8,minY:0,maxY:2};colliders.push(obstruction);
  const refs=[...cycle.colliders],parked=cycle.group.position.clone();
  photoProps.setEra(1981);profile=getPerspectiveProfile(1981,'child');
  assert.deepEqual(controller.clearNewObstacles([obstruction]),[]);assert(cycle.group.position.equals(parked),'hidden 1987 bicycle keeps its parking location');
  photoProps.setEra(1987);profile=getPerspectiveProfile(1987,'child');
  assert.deepEqual(controller.clearNewObstacles([obstruction]),[cycle.id]);
  assert(cycle.bounds.max.x<obstruction.minX||cycle.bounds.min.x>obstruction.maxX||cycle.bounds.max.z<obstruction.minZ||cycle.bounds.min.z>obstruction.maxZ);
  refs.forEach((record,index)=>assert.strictEqual(cycle.colliders[index],record));
});

check('the real garage tricycle stops at its closed door and rides outside when it opens',()=>{
  const house=buildHouse(THREE,site,{}),grounds=buildGrounds(THREE,site),vehicles=buildVehicles(THREE,site);
  const cycle=house.garage.rideables[0],actualPhoto=buildPhotoProps(THREE,site);
  profile=getPerspectiveProfile(1987,'child');
  const controller=createCycleRidingController({THREE,site,photoProps:actualPhoto,garage:house.garage,
    colliders:[...house.colliders,...grounds.colliders,...vehicles.colliders,...actualPhoto.colliders],surfaceHeight,getProfile:()=>profile});
  // The tricycle now starts outdoors. Verify the pump clears its front
  // wheel, then ride from inside to test the working garage door.
  const pump=house.garage.items.find(i=>i.id==='garage-blue-foot-pump');
  assert(!pump.collide&&pump.geometryBounds.min[0]>cycle.home.x+cycle.item.width/2);
  assert(pump.geometryBounds.min[2]>cycle.home.z+cycle.item.depth/2);
  cycle.updatePose({x:site.garage.x0+1.7,y:site.garage.wallY,z:site.garage.z1-1.8,yaw:Math.PI});
  const access={x:cycle.group.position.x+.70,z:cycle.group.position.z,y:site.garage.wallY+profile.eyeHeight};
  assert(controller.enter(cycle,access),'inside garage the tricycle has a reachable side');
  house.garage.controls.setOpen(false,{immediate:true});run(controller,7);
  const stopped=cycle.group.position.clone();assert(controller.active.blocked);assert(/door/i.test(controller.active.lastObstacle),controller.active.lastObstacle);
  assert(stopped.z<site.garage.z1);
  house.garage.controls.setOpen(true,{immediate:true});run(controller,3);
  assert(cycle.group.position.z>stopped.z+1,'an open garage door clears the real shared collider');
  const exit=controller.exit();assert(exit&&clearOfSelf(exit,cycle));
});

console.log(JSON.stringify({passed,cycles:cycles.map(cycle=>({id:cycle.id,kind:cycle.kind,rollingWheels:cycle.wheels.length,eras:cycle.item.eras})),nativeWebGLVerified:false},null,2));
