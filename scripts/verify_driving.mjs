#!/usr/bin/env node
// Headless behavior checks against the authored cars and real property geometry.
// These exercise movement and collision results, not keyboard implementation.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {createDrivingController,drivingTuning} from '../dist/js/driving.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildInterior} from '../dist/js/interior.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';

let passed=0;
function check(name,fn){fn();passed++;console.log(`PASS ${name}`);}
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<=tol,`${a} should be within ${tol} of ${b}`);
const vehicles=buildVehicles(THREE,site),flatSite={bounds:{x0:-500,x1:500,z0:-500,z1:500},yardHeight:0,roadY:0};
function sidePoint(vehicle){
  const c=vehicle.collider;
  return {x:c.minX-.32,z:(c.minZ+c.maxZ)/2};
}
function fixture(id='mustang',extra=[],bounds=flatSite.bounds){
  vehicles.setEra(id==='duster'?1981:1987);
  for(const [i,car]of vehicles.instances.entries())vehicles.updatePose(car,{x:200+i*12,z:200,y:0,yaw:0});
  const vehicle=vehicles.instances.find(v=>v.id===id);
  vehicles.updatePose(vehicle,{x:0,z:0,y:0,yaw:0});
  const colliders=[...vehicles.colliders,...extra];
  const controller=createDrivingController({THREE,site:{...flatSite,bounds},vehicles,colliders,surfaceHeight:()=>0});
  assert.equal(controller.enter(vehicle,sidePoint(vehicle)),true,'driver can enter from a clear side');
  return {controller,vehicle,colliders};
}
function run(controller,seconds,input){
  const count=Math.round(seconds*120);
  for(let i=0;i<count;i++)controller.update(1/120,input);
}
function outsideWalkingBox(point,c,r=.22){
  return point.x+r<=c.minX||point.x-r>=c.maxX||point.z+r<=c.minZ||point.z-r>=c.maxZ;
}
function restoreParked(){
  vehicles.setEra(1987);
  for(const car of vehicles.instances){
    const p=car.placement;
    vehicles.updatePose(car,{x:p.x,z:p.z,y:p.id==='volvo'?site.yardHeight+.021:site.roadY,yaw:p.yaw});
    car.group.userData.driving=false;car.group.userData.parked=true;
  }
}

check('Only a parent can discover, enter or move a family car',()=>{
  const {controller:fixtureController,vehicle,colliders}=fixture();fixtureController.release();
  let canDriveCars=false;
  const controller=createDrivingController({THREE,site:flatSite,vehicles,colliders,surfaceHeight:()=>0,
    getProfile:()=>({canDriveCars,bodyHeight:canDriveCars?2.005:.4048})});
  const approach=sidePoint(vehicle);
  assert.equal(controller.nearestVehicle(approach),null);
  assert.equal(controller.enter(vehicle,approach),false);
  assert.equal(controller.enter(vehicle.id,approach),false);
  canDriveCars=true;
  assert.equal(controller.nearestVehicle(approach),vehicle);
  assert(controller.enter(vehicle,approach));run(controller,.3,{forward:1});
  assert(controller.active.speed>0);
  canDriveCars=false;
  const position=vehicle.group.position.clone();run(controller,.3,{forward:1});
  assert(vehicle.group.position.equals(position),'Revoked permission cannot keep moving a car');
  assert.equal(controller.active.speed,0);
  assert(controller.exit(),'A safe exit stays available even after permission is revoked');
});

check('Duster, Mustang, Volvo and Jeep accelerate in their own visible eras',()=>{
  for(const id of ['duster','mustang','volvo','jeep']){
    const {controller,vehicle}=fixture(id);
    run(controller,2,{forward:1,steer:0});
    assert.ok(vehicle.group.position.z<-6,`${id} moves forward`);
    near(vehicle.group.position.x,0);
    near(controller.active.speed,drivingTuning.forwardSpeed);
    controller.release();
  }
});

check('right and left steering rotate the car with the correct sign, including reverse',()=>{
  for(const steer of [-1,1]){
    const {controller,vehicle}=fixture();
    run(controller,.6,{forward:1});run(controller,1,{forward:1,steer});
    assert.ok(vehicle.group.rotation.y*steer<-.15,'right reduces yaw; left increases it');
    assert.ok(vehicle.group.position.x*steer>.3,'the car follows its turning nose');
    controller.release();
  }
  const {controller,vehicle}=fixture();
  run(controller,1.6,{forward:-1,steer:1});
  assert.ok(vehicle.group.rotation.y>.2,'reversing reverses the steering yaw');
  assert.ok(vehicle.group.position.z>1,'reverse travels behind the car');
  controller.release();
});

check('normal speed, held boost, braking, reverse and coasting stay bounded',()=>{
  let {controller}=fixture();
  run(controller,4,{forward:1});near(controller.active.speed,6);
  run(controller,4,{forward:1,boost:true});near(controller.active.speed,12);
  run(controller,2,{forward:1,boost:false});near(controller.active.speed,6);
  run(controller,.3,{forward:-1});
  assert.ok(controller.active.speed>0&&controller.active.speed<4,'reverse input first brakes forward motion');
  run(controller,2,{forward:-1});near(controller.active.speed,-3);
  run(controller,2,{});near(controller.active.speed,0);
  controller.release();
});

check('moved cars update the existing shared bounds and collider objects',()=>{
  const {controller,vehicle}=fixture('volvo'),boundsRef=vehicle.bounds,colliderRef=vehicle.collider;
  const oldMin=colliderRef.minZ;
  run(controller,1.8,{forward:1,steer:.65});
  assert.strictEqual(vehicle.bounds,boundsRef);assert.strictEqual(vehicle.collider,colliderRef);
  assert.ok(Math.abs(colliderRef.minZ-oldMin)>3);
  near(boundsRef.min.x,colliderRef.minX);near(boundsRef.max.z,colliderRef.maxZ);
  const actual=new THREE.Box3().setFromObject(vehicle.group);
  assert.ok(boundsRef.min.x<=actual.min.x+.001&&boundsRef.max.x>=actual.max.x-.001);
  assert.ok(boundsRef.min.z<=actual.min.z+.001&&boundsRef.max.z>=actual.max.z-.001);
  const parked=vehicle.group.position.clone();
  assert.ok(controller.exit());
  assert.equal(controller.active,null);assert.ok(vehicle.group.userData.parked);
  assert.ok(vehicle.group.position.equals(parked),'getting out does not reset a moved car');
});

check('oriented body collision stops a diagonal car at a thin wall',()=>{
  const wall={name:'test thin wall',minX:-30,maxX:30,minZ:-8,maxZ:-7.96,minY:0,maxY:3};
  const {controller,vehicle}=fixture('volvo',[wall]);
  vehicles.updatePose(vehicle,{yaw:Math.PI/6});
  run(controller,4,{forward:1,boost:true});
  assert.ok(vehicle.bounds.min.z>=wall.maxZ-.001,'the rotated front corner stays in front of the wall');
  assert.equal(controller.active.speed,0);assert.equal(controller.active.blocked,true);
  assert.equal(controller.active.lastObstacle,wall.name);
  controller.release();
});

check('a harmless obstacle in an empty AABB corner does not stop a rotated car',()=>{
  const corner={minX:1.85,maxX:2.02,minZ:1.85,maxZ:2.02,minY:0,maxY:2};
  const {controller,vehicle}=fixture('mustang',[corner]);
  vehicles.updatePose(vehicle,{yaw:Math.PI/4});
  assert.ok(vehicle.collider.maxX>corner.minX&&vehicle.collider.maxZ>corner.minZ,'obstacle overlaps broad-phase box');
  run(controller,.2,{forward:1});
  assert.ok(controller.active.speed>.6);assert.equal(controller.active.blocked,false);
  controller.release();
});

check('large frames and boosted travel cannot tunnel through a narrow wall',()=>{
  const {controller,vehicle,colliders}=fixture();
  run(controller,2,{forward:1,boost:true});
  const face=vehicle.bounds.min.z-.65;
  colliders.push({name:'late wall',minX:-20,maxX:20,minZ:face-.025,maxZ:face,minY:0,maxY:4});
  controller.update(2,{forward:1,boost:true});
  assert.ok(vehicle.bounds.min.z>=face-.001);
  assert.equal(controller.active.speed,0);
  controller.release();
});

check('other cars block driving and their old locations clear after they move',()=>{
  const {controller,vehicle}=fixture();
  const other=vehicles.instances.find(v=>v.id==='volvo');
  vehicles.updatePose(other,{x:0,z:-8,y:0,yaw:0});
  run(controller,3,{forward:1});
  const stoppedZ=vehicle.group.position.z;
  assert.ok(vehicle.bounds.min.z>=other.bounds.max.z-.001);assert.equal(controller.active.speed,0);
  vehicles.updatePose(other,{x:30,z:30});
  run(controller,2,{forward:1});
  assert.ok(vehicle.group.position.z<stoppedZ-6);
  controller.release();
});

check('low curbs are traversable while walls and the full-car world boundary stop motion',()=>{
  let {controller,vehicle}=fixture('jeep',[{type:'curb',minX:-5,maxX:5,minZ:-3,maxZ:-2.9,minY:0,maxY:.14}]);
  run(controller,2,{forward:1});assert.ok(vehicle.group.position.z<-6);controller.release();
  ({controller,vehicle}=fixture('mustang',[],{x0:-10,x1:10,z0:-10,z1:10}));
  vehicles.updatePose(vehicle,{x:6,z:0,yaw:-Math.PI/2});
  run(controller,3,{forward:1,boost:true});
  assert.ok(vehicle.bounds.max.x<=10+.001,'entire vehicle stays inside world bounds');
  assert.equal(controller.active.lastObstacle,'site boundary');controller.release();
});

check('exiting rotated cars clears the walking avatar collider and retains the new pose',()=>{
  for(const id of ['duster','mustang','volvo','jeep']){
    const {controller,vehicle}=fixture(id);
    vehicles.updatePose(vehicle,{x:3,z:2,yaw:Math.PI/4});
    const position=vehicle.group.position.clone(),yaw=vehicle.group.rotation.y;
    const exit=controller.exit();assert.ok(exit);
    assert.ok(outsideWalkingBox(exit,vehicle.collider),`${id} exit is outside AABB plus avatar radius`);
    assert.ok(vehicle.group.position.equals(position));near(vehicle.group.rotation.y,yaw);
    near(exit.yaw,yaw);
  }
});

check('a blocked exit stays in the car until a genuinely clear path is available',()=>{
  const {controller,vehicle,colliders}=fixture();
  const c=vehicle.collider;
  const walls=[
    {name:'west exit wall',minX:c.minX-.30,maxX:c.minX-.18,minZ:-5,maxZ:5},
    {name:'east exit wall',minX:c.maxX+.18,maxX:c.maxX+.30,minZ:-5,maxZ:5},
    {name:'front exit wall',minX:-5,maxX:5,minZ:c.minZ-.30,maxZ:c.minZ-.18},
    {name:'rear exit wall',minX:-5,maxX:5,minZ:c.maxZ+.18,maxZ:c.maxZ+.30},
  ];
  colliders.push(...walls);
  assert.equal(controller.exit(),null);assert.ok(controller.active,'blocked exit preserves driver');
  walls[0].enabled=false;
  const exit=controller.exit();assert.ok(exit);assert.ok(exit.x<c.minX-.22);
});

check('entry requires proximity and cannot pass through a wall or fence',()=>{
  const {controller,vehicle,colliders}=fixture();controller.release();
  const player=sidePoint(vehicle),c=vehicle.collider;
  assert.equal(controller.nearestVehicle({x:20,z:20}),null);
  const wall={type:'fence',minX:c.minX-.19,maxX:c.minX-.14,minZ:-4,maxZ:4,minY:0,maxY:2};
  colliders.push(wall);
  assert.equal(controller.nearestVehicle(player),null);assert.equal(controller.enter(vehicle,player),false);
  wall.enabled=false;
  assert.strictEqual(controller.nearestVehicle(player),vehicle);assert.equal(controller.enter(vehicle,player),true);
  controller.release();
});

check('pause preserves the selected car, explicit release parks it, and camera pose is finite',()=>{
  const {controller,vehicle}=fixture('jeep');run(controller,1,{forward:1});
  const pose=controller.cameraPose();
  for(const value of [...pose.position.toArray(),...pose.target.toArray()])assert.ok(Number.isFinite(value));
  controller.pause();assert.strictEqual(controller.active.vehicle,vehicle);assert.equal(controller.active.speed,0);
  const before=vehicle.group.position.clone();controller.release();
  assert.equal(controller.active,null);assert.ok(vehicle.group.position.equals(before));assert.ok(vehicle.group.userData.parked);
});

// Build the actual property for the important narrow-driveway and window tests.
const mats={};
for(const [name,color]of Object.entries({roof:0x777b7a,brick:0xb38c70,trim:0xe8e6d7,siding:0xe8e6d7,glass:0x637876,dark:0x263232,concrete:0xb9b5a5,metal:0x77705b,wood:0xa59c86,screen:0x424c43,grass:0x71934a,soil:0x675240,bark:0x756048,leaf:0x527443})){
  mats[name]=new THREE.MeshStandardMaterial({color,roughness:.9});mats[name].name='driving-check-'+name;mats[name].userData.role=name;
}
const house=buildHouse(THREE,site,mats),grounds=buildGrounds(THREE,site,mats),interior=buildInterior(THREE,site,floorPlan),furnishings=buildFurnishings(THREE,site,floorPlan),backyard=buildBackyardMemories(THREE,site),photoProps=buildPhotoProps(THREE,site);
house.setDoorsOpen(true);
const worldColliders=[...house.colliders,...grounds.colliders,...interior.colliders,...vehicles.colliders,...furnishings.colliders,...backyard.colliders,...photoProps.colliders];
function propertyController(year=1987){
  restoreParked();
  for(const part of [vehicles,house,grounds,furnishings,backyard,photoProps])part.setEra?.(year);
  house.setDoorsOpen(true);
  return createDrivingController({THREE,site,vehicles,colliders:worldColliders,surfaceHeight});
}

check('a player in the kitchen cannot enter the Volvo through the exterior wall',()=>{
  const controller=propertyController(),volvo=vehicles.instances.find(v=>v.id==='volvo');
  const player={x:site.house.main.x0+site.house.wallInset+.38,z:volvo.group.position.z};
  assert.ok(player.x-volvo.collider.maxX<drivingTuning.entryDistance,'car is nominally within interaction distance');
  assert.equal(controller.nearestVehicle(player),null);assert.equal(controller.enter(volvo,player),false);
});

check('the1981 Volvo clears the real driveway and reaches McKnight Street',()=>{
  // The movable Time Machine occupies this straight-line route in1987. Use
  // the earlier year for a genuinely clear approach, retaining real colliders.
  const controller=propertyController(1981),volvo=vehicles.instances.find(v=>v.id==='volvo');
  const player={x:volvo.collider.maxX+.34,z:volvo.group.position.z};
  assert.strictEqual(controller.nearestVehicle(player),volvo);assert.equal(controller.enter(volvo,player),true);
  run(controller,4.6,{forward:1});controller.stop();
  near(volvo.group.position.x,volvo.placement.x,.005);
  assert.ok(volvo.bounds.min.z>site.street.z0,'rear bumper has cleared the driveway ramp');
  assert.ok(volvo.bounds.max.z<site.street.z1,'front bumper remains on the street');
  near(volvo.group.position.y,site.roadY,.01);
  const exit=controller.exit();assert.ok(exit);assert.ok(outsideWalkingBox(exit,volvo.collider));
});

check('the1987 Volvo stops at the parked Time Machine instead of driving through its frame',()=>{
  const controller=propertyController(1987),volvo=vehicles.instances.find(v=>v.id==='volvo');
  assert(controller.enter(volvo,{x:volvo.collider.maxX+.34,z:volvo.group.position.z}));
  run(controller,4.6,{forward:1});
  assert.equal(controller.active.speed,0);assert.equal(controller.active.lastObstacle,'Time Machine wheeled frame');
  const frame=backyard.colliders.find(c=>c.name==='Time Machine wheeled frame');assert(frame?.enabled);
  assert(volvo.bounds.max.z<=frame.minZ-.001,'Volvo stays behind the real movable frame');controller.release();
});

check('the real backyard pool remains solid even though low street curbs are drivable',()=>{
  const controller=propertyController(),jeep=vehicles.instances.find(v=>v.id==='jeep');
  vehicles.updatePose(jeep,{x:1.55,z:-22,y:site.yardHeight,yaw:0});
  assert.equal(controller.enter(jeep,sidePoint(jeep)),true);
  run(controller,2,{forward:1,boost:true});
  assert.equal(controller.active.speed,0);
  const poolColliders=backyard.colliders.filter(c=>c.itemId==='backyard-pool');
  assert.ok(poolColliders.some(c=>c.name===controller.active.lastObstacle),'The collision must come from the actual pool');
  const poolSouth=Math.max(...poolColliders.map(c=>c.maxZ));
  assert.ok(jeep.bounds.min.z>poolSouth-.001,'Jeep stays outside the resized pool south edge');
  controller.release();
});

check('a car can pass through each open garage bay without a hidden volume barrier',()=>{
  for(const bay of house.garage.doorways){
    const controller=propertyController(),volvo=vehicles.instances.find(v=>v.id==='volvo');
    // The small green bicycle occupies the east edge of the east bay. Keep
    // its real collision and use the clear approach through the same doorway.
    const approachX=bay.centerX-(bay.id==='garage-east-bay'?.32:0);
    vehicles.updatePose(volvo,{x:approachX,z:house.garage.frontZ+3.1,y:site.yardHeight,yaw:0});
    assert.equal(controller.enter(volvo,sidePoint(volvo)),true,'Driver can approach on the clear garage apron');
    run(controller,1.8,{forward:1});controller.stop();
    assert.ok(volvo.group.position.z<house.garage.frontZ-1,`${bay.id} remains blocked by an old garage volume`);
    near(volvo.group.position.x,approachX,.005);
    near(volvo.group.position.y,house.garage.floorY,.01);
    controller.release();
  }
});

restoreParked();
console.log(`\n${passed} driving checks passed.`);
