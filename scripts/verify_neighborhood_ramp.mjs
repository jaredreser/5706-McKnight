#!/usr/bin/env node
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {NEIGHBOR_MAILBOXES} from '../dist/js/neighborhood-details.js';
import {applyPropertyColor} from '../dist/js/property-color.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {buildGarageContents} from '../dist/js/garage-contents.js';
import {createCycleRidingController} from '../dist/js/cycle-riding.js';
import {createGameInput} from '../dist/js/game-input.js';

const close=(actual,expected,tolerance=.001)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} != ${expected} within ${tolerance}`);
let passed=0;function check(name,fn){fn();passed++;console.log('PASS '+name);}
const neighborhood=buildNeighborhood(THREE,site),photoProps=buildPhotoProps(THREE,site),garage=buildGarageContents(THREE,site);
const cycles=[...photoProps.rideables,...garage.rideables],ramp=neighborhood.ramps[0];
let profile={role:'child',year:1987,eyeHeight:1.143};
function fixture(kind='bicycle',options={}){
  profile={role:'child',year:1987,eyeHeight:1.143};neighborhood.setEra(1987);photoProps.setVisible(true);garage.setVisible(true);photoProps.setEra(1987);garage.setEra(1987);
  cycles.forEach((cycle,index)=>{cycle.setRiding(false);cycle.updatePose({x:60+index*8,y:site.yardHeight,z:70,yaw:0,pitch:0});});
  const cycle=cycles.find(c=>c.kind===kind),x=options.x??ramp.x+ramp.length/2+4.5,z=options.z??ramp.z,yaw=options.yaw??ramp.yaw;
  cycle.updatePose({x,y:surfaceHeight(x,z),z,yaw,pitch:0});
  const colliders=[...cycles.flatMap(c=>c.colliders),...neighborhood.colliders,...(options.extras||[])];
  const controller=createCycleRidingController({THREE,site,photoProps,garage,colliders,surfaceHeight,getProfile:()=>profile,ramps:neighborhood.ramps});
  const player={x:x+Math.cos(yaw)*.82,z:z-Math.sin(yaw)*.82};player.y=surfaceHeight(player.x,player.z)+profile.eyeHeight;
  if(options.mount!==false)assert.equal(controller.enter(cycle,player),true,'ramp approach is reachable');
  return {cycle,controller,colliders,player};
}
function until(controller,predicate,{seconds=10,dt=1/120,input={forward:1}}={}){
  for(let i=0;i<Math.ceil(seconds/dt);i++){controller.update(dt,input);if(predicate(controller.getState()))return controller.getState();}
  assert.fail('Expected riding state was not reached: '+JSON.stringify(controller.getState()));
}

check('the four exact surnames occupy the confirmed north and south homes',()=>{
  assert.deepEqual(NEIGHBOR_MAILBOXES,[{surname:'Cluckman',lotId:'south-2'},{surname:'Christman',lotId:'south-4'},{surname:'Clinky',lotId:'north-west-2'},{surname:'Gold',lotId:'north-west-4'}]);
  assert.equal(neighborhood.metadata.mailboxes.length,4);
  const parts=[];neighborhood.group.traverse(mesh=>{if(mesh.isMesh)parts.push(...(mesh.userData.parts||[]));});
  for(const mailbox of neighborhood.metadata.mailboxes){
    const lot=site.neighborhood.lots.find(l=>l.id===mailbox.lotId),[x,y,z]=mailbox.anchor;
    close(x,lot.doorX+1.25);assert.equal(mailbox.displayText,mailbox.surname);
    assert(parts.includes(mailbox.surname+' rounded-top mailbox'));
    assert(parts.filter(p=>p.startsWith('Surname '+mailbox.surname+':')).length>120,'lettering is real geometry on both sides');
    assert.equal(parts.filter(p=>p===mailbox.surname+' dark surname plate').length,2,'only side plates remain');
    assert(z<site.street.z0||z>site.street.z1,'curbside box leaves the road clear');
    const post=neighborhood.colliders.find(c=>c.itemId===mailbox.id&&/post$/.test(c.name));
    close((post.minZ+post.maxZ)/2,z-.1*Math.cos(mailbox.yaw));close(post.minY,y);
  }
});

check('the colored timber ramp slopes westward in the street beside Clinky’s curb',()=>{
  assert.equal(ramp.hostLotId,'north-west-2');close(ramp.x,-41.6);close(ramp.z,site.street.z0+.88);close(ramp.y,site.roadY);close(ramp.yaw,Math.PI/2);
  const group=neighborhood.group.getObjectByName('Clinky wooden bicycle ramp in 1987');group.updateWorldMatrix(true,true);
  for(let i=0;i<10;i++){
    const t=(i+.5)/10,x=ramp.x+ramp.length/2-t*ramp.length;
    const hit=new THREE.Raycaster(new THREE.Vector3(x,4,ramp.z),new THREE.Vector3(0,-1,0)).intersectObject(group,true)[0];
    assert(hit,'each tread is solid rendered geometry');close(hit.point.y,ramp.y+ramp.startHeight+t*ramp.rise,.003);
  }
  const box=new THREE.Box3().setFromObject(group),lot=site.neighborhood.lots.find(l=>l.id===ramp.hostLotId);
  assert(box.min.z>site.street.z0+.20&&box.max.z<site.street.z0+1.55,'ramp is in the road close to the north curb');
  const materials=[];group.traverse(mesh=>{if(mesh.isMesh)materials.push([mesh,mesh.material]);});
  const colors=applyPropertyColor(THREE,neighborhood.group,site.lot);
  for(const [mesh,material]of materials){assert.equal(mesh.material,material,'all ramp surfaces retain original color materials');assert.equal(mesh.userData.keepColor,true);}
  colors.dispose();
  const refs=neighborhood.colliders.filter(c=>c.rampId===ramp.id);assert.equal(refs.length,12);
  for(const year of [1981,2026,1987,1981,1987]){
    neighborhood.setEra(year);assert.equal(group.visible,year===1987);assert.equal(ramp.isAvailable(year),year===1987);
    assert(refs.every(c=>c.enabled===(year===1987)));assert.equal(neighborhood.ramps[0],ramp);
  }
});

check('the bicycle climbs on its real wheels, launches without Space and lands with gravity',()=>{
  const {controller,cycle}=fixture(),cameraStart=controller.cameraPose().position.y,resources=cycle.batches.map(m=>[m,m.geometry,m.material]),colliders=[...cycle.colliders];
  let maxY=cycle.group.position.y,maxCameraY=cameraStart,slopeSamples=0,airFrames=0,positiveVelocity=false,negativeVelocity=false;
  until(controller,state=>{
    maxY=Math.max(maxY,cycle.group.position.y);maxCameraY=Math.max(maxCameraY,controller.cameraPose().position.y);
    if(state.phase==='ramp'&&state.pitch>.15){
      slopeSamples++;
      for(const wheel of cycle.wheels){
        const center=wheel.pivot.getWorldPosition(new THREE.Vector3()),t=(ramp.x+ramp.length/2-center.x)/ramp.length;
        const tangentClearance=wheel.radius*(Math.hypot(1,ramp.rise/ramp.length)-1);
        if(t>.04&&t<.96)close(center.y-wheel.radius,ramp.y+ramp.startHeight+t*ramp.rise+tangentClearance,.006);
      }
    }
    if(state.airborne){airFrames++;positiveVelocity ||= state.verticalVelocity>0;negativeVelocity ||=state.verticalVelocity<0;}
    return state.landingCount>0;
  });
  assert(slopeSamples>20&&airFrames>20);assert(positiveVelocity&&negativeVelocity,'the launch ascends and descends');
  assert(maxY>ramp.y+.62&&maxCameraY>cameraStart+.56,'model and first-person camera actually rise');
  assert.equal(controller.getState().jumpCount,1);assert.equal(controller.getState().phase,'ground');close(cycle.group.rotation.x,0);
  close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
  for(let i=0;i<resources.length;i++){assert.equal(cycle.batches[i],resources[i][0]);assert.equal(resources[i][0].geometry,resources[i][1]);assert.equal(resources[i][0].material,resources[i][2]);}
  colliders.forEach((c,i)=>assert.equal(cycle.colliders[i],c));
  const actual=new THREE.Box3().setFromObject(cycle.group,true);assert(actual.min.y>=cycle.bounds.min.y-.001&&actual.max.y<=cycle.bounds.max.y+.001);
  assert(cycle.group.position.x<ramp.x-ramp.length/2-.5);assert(controller.exit());
});

check('double and triple tap bicycle speeds still climb, launch and land safely at the real street ramp',()=>{
  for(const tier of [2,3])for(const dt of [1/30,1/120]){
    // A sufficiently long run-up reaches the selected speed before the ramp.
    const {controller,cycle}=fixture('bicycle',{x:ramp.x+ramp.length/2+30});
    const input=createGameInput();
    for(let i=0;i<tier;i++){
      input.setKey('ArrowUp',true,i*150);if(i<tier-1)input.setKey('ArrowUp',false,i*150+65);
    }
    assert.equal(input.sample().boostMultiplier,tier);
    let launchSpeed=null,highest=cycle.group.position.y;
    until(controller,state=>{
      highest=Math.max(highest,cycle.group.position.y);
      assert([cycle.group.position.x,cycle.group.position.y,cycle.group.position.z,state.speed,state.pitch].every(Number.isFinite));
      if(state.airborne&&launchSpeed===null)launchSpeed=state.speed;
      return state.landingCount>0;
    },{seconds:20,dt,input:input.sample()});
    close(launchSpeed,2.8*tier,.02);assert(highest>ramp.y+.70);
    assert.equal(controller.getState().jumpCount,1);assert.equal(controller.getState().phase,'ground');
    close(cycle.group.rotation.x,0);close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
    assert(cycle.group.position.x<ramp.x-ramp.length/2-1);
    assert(controller.exit(),'A boosted jump must leave a safe dismount');
  }
  const wallX=ramp.x-ramp.length/2-2.3;
  const wall={name:'Fast jump thin wall',minX:wallX-.02,maxX:wallX,minZ:ramp.z-2,maxZ:ramp.z+2,minY:0,maxY:3};
  const {controller,cycle}=fixture('bicycle',{x:ramp.x+ramp.length/2+30,extras:[wall]});
  until(controller,s=>s.jumpCount>0&&s.landingCount>0,{seconds:20,dt:.25,input:{forward:1,boost:true,boostMultiplier:3}});
  assert(cycle.bounds.min.x>=wall.maxX-.001,'A 3× airborne bike cannot tunnel through a narrow wall');
  close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
  assert(controller.exit(),'The blocked boosted landing must recover to a safe dismount');
});

check('tricycles stop at the wedge and off-axis bicycles cannot use it as a launch',()=>{
  let run=fixture('tricycle');for(let i=0;i<1200;i++)run.controller.update(1/120,{forward:1});
  assert.equal(run.controller.getState().jumpCount,0);assert.equal(run.controller.getState().airborne,false);
  assert.equal(run.controller.getState().lastObstacle,'Clinky wooden bicycle ramp');assert(run.cycle.group.position.x>ramp.x);
  run.controller.release();
  run=fixture('bicycle',{x:ramp.x,z:ramp.z+3,yaw:0});for(let i=0;i<600;i++)run.controller.update(1/120,{forward:1});
  assert.equal(run.controller.getState().jumpCount,0);assert.equal(run.controller.getState().lastObstacle,'Clinky wooden bicycle ramp');
  run.controller.release();
});

check('an airborne pause preserves the trajectory and valid input resumes it safely',()=>{
  const {controller,cycle}=fixture();until(controller,s=>s.airborne&&s.verticalVelocity<.2);
  const before=cycle.group.position.clone(),vy=controller.getState().verticalVelocity;
  controller.pause();for(let i=0;i<100;i++)controller.update(.1,{});
  assert(cycle.group.position.equals(before));close(controller.getState().verticalVelocity,vy);assert(controller.getState().paused);
  for(const dt of [NaN,Infinity,-1,0])controller.update(dt,{forward:1});assert(cycle.group.position.equals(before));
  until(controller,s=>s.landingCount>0,{seconds:3});assert(!controller.getState().paused);close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
  controller.release();
});

check('dismount, navigation and stale era or role changes do not leave floating bicycles',()=>{
  for(const phase of ['ramp','airborne'])for(const action of ['exit','release','parent','era']){
    const {controller,cycle}=fixture();until(controller,s=>s.phase===phase&&s.groundClearance>.3);
    if(action==='exit')assert(controller.exit());
    else if(action==='release')assert.equal(controller.release(),cycle);
    else {profile={...profile,...(action==='parent'?{role:'parent'}:{year:1981,eyeHeight:.3048})};if(action==='era'){photoProps.setEra(1981);neighborhood.setEra(1981);}controller.update(.02,{forward:1});}
    assert.equal(controller.active,null);assert(cycle.group.userData.parked);close(cycle.group.rotation.x,0);close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
  }
});

check('a tall obstacle stops an airborne bike without tunneling or a suspended landing',()=>{
  const wallX=ramp.x-ramp.length/2-1.60;
  const wall={name:'Jump landing wall',minX:wallX-.025,maxX:wallX,minZ:ramp.z-2,maxZ:ramp.z+2,minY:0,maxY:3};
  const {controller,cycle}=fixture('bicycle',{extras:[wall]});until(controller,s=>s.jumpCount>0&&s.landingCount>0);
  assert(cycle.bounds.min.x>=wall.maxX-.001);close(cycle.group.position.y,surfaceHeight(cycle.group.position.x,cycle.group.position.z));
  assert(controller.getState().jumpCount===1);assert(controller.exit());
});

check('reasonable frame rates produce the same jump and very large frames remain bounded',()=>{
  const outcomes=[];
  for(const dt of [1/30,1/120]){
    const {controller,cycle}=fixture();for(let elapsed=0;elapsed<5.8-dt/2;elapsed+=dt)controller.update(dt,{forward:1});
    outcomes.push([cycle.group.position.x,cycle.group.position.y,controller.getState().jumpCount,controller.getState().landingCount]);controller.release();
  }
  close(outcomes[0][0],outcomes[1][0],.04);close(outcomes[0][1],outcomes[1][1],.02);assert.deepEqual(outcomes[0].slice(2),[1,1]);assert.deepEqual(outcomes[1].slice(2),[1,1]);
  const {controller,cycle}=fixture();until(controller,s=>s.airborne);const p=cycle.group.position.clone();controller.update(60,{forward:1});
  assert(cycle.group.position.distanceTo(p)<1.1,'suspended tabs cannot advance a whole minute in one update');controller.release();
});

console.log(JSON.stringify({passed,mailboxes:neighborhood.metadata.mailboxes.map(m=>({name:m.surname,lot:m.lotId})),ramp:{anchor:[ramp.x,ramp.y,ramp.z],length:ramp.length,width:ramp.width,rise:ramp.rise,eras:ramp.eras},nativeWebGLVerified:false},null,2));
