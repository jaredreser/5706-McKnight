#!/usr/bin/env node
// State-machine tests for the child-only entry, reveal, and interruption paths.
import assert from 'node:assert/strict';
import {createTimeTravelController} from '../dist/js/time-travel.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';

let profile=getPerspectiveProfile(1987,'child'),visible=true,arrivals=0,finishes=[];
const floor=.15,source={x:-9.26,z:4.55};
const machine={...source,range:2.12,seatedEyeHeight:.60,id:'driveway-travel',furnishingIds:['driveway-time-machine'],
  isAvailable:()=>visible&&profile.year===1987,getPrompt:()=>'Enter Time Machine'};
const player=()=>({x:-8.78,z:6.08,y:floor+profile.eyeHeight,yaw:.30,pitch:-.2});
const obstacles=[];
const controller=createTimeTravelController({machine,getProfile:()=>profile,surfaceHeight:()=>floor,colliders:obstacles,
  bounds:{x0:-20,x1:20,z0:-40,z1:30},onTravel:()=>{
    assert(controller.committing,'The app can distinguish the internal year transition from a manual request.');
    arrivals++;profile=getPerspectiveProfile(2026,'child');
    return {x:source.x,z:source.z,y:floor+profile.eyeHeight,yaw:-1.02,pitch:0};
  },onFinish:arrived=>finishes.push(arrived)});
const step=(seconds,target=controller)=>{for(let i=0;i<Math.ceil(seconds/.02);i++)target.update(.02);};
const results=[];
function check(name,fn){fn();results.push(name);console.log('PASS '+name);}

check('only the later child can enter the visible machine from reachable ground',()=>{
  for(const [year,role] of [[1981,'baby'],[1987,'baby'],[2026,'baby'],[1981,'child'],[1981,'parent'],[1987,'parent'],[2026,'child'],[2026,'parent']]){
    profile=getPerspectiveProfile(year,role);assert.equal(controller.begin(player()),false);
  }
  profile=getPerspectiveProfile(1987,'child');visible=false;assert.equal(controller.begin(player()),false);visible=true;
  assert.equal(controller.begin({...player(),x:100}),false);
  assert.equal(controller.begin({...player(),y:5}),false);
  assert.equal(controller.begin({...player(),z:NaN}),false);
  obstacles.push({minX:-9.15,maxX:-8.85,minZ:5.1,maxZ:5.55,minY:0,maxY:2,enabled:true});
  assert.equal(controller.begin(player()),false,'A blocked approach does not bypass the wall/collider.');
  obstacles[0].enabled=false;assert(controller.canEnter(player()));
});
check('entry moves into the actual ring before a single future commit',()=>{
  assert(controller.begin(player()));assert.equal(controller.begin(player()),false);assert.equal(arrivals,0);
  const before=controller.getState();step(.5);const entering=controller.getState();
  assert.equal(entering.phase,'entering');assert(entering.pose.y<before.pose.y);
  assert(Math.hypot(entering.pose.x-source.x,entering.pose.z-source.z)<Math.hypot(before.pose.x-source.x,before.pose.z-source.z));
  step(.8);assert.equal(controller.getState().phase,'departing');assert.equal(arrivals,0);
  assert.equal(controller.getState().pose.x,source.x);assert.equal(controller.getState().pose.z,source.z);
  assert.equal(controller.getState().pose.y,floor+machine.seatedEyeHeight);
  step(.6);assert.equal(arrivals,1);assert.equal(profile.year,2026);assert.equal(controller.getState().phase,'arriving');
  assert.equal(controller.getState().pose.y,floor+1.016);
  step(1.2);assert.equal(arrivals,1);assert.equal(controller.active,false);assert.deepEqual(finishes,[true]);
});
check('zero or invalid time does not advance a paused trip',()=>{
  profile=getPerspectiveProfile(1987,'child');assert(controller.begin(player()));
  step(.4);const before=controller.getState();
  for(const dt of [0,-1,NaN,Infinity])controller.update(dt);
  assert.deepEqual(controller.getState(),before);
  const cancelled=controller.cancel();assert.deepEqual(cancelled,player());assert.equal(arrivals,1);
  assert.equal(controller.getState().opacity,0);
});
check('leaving the view before crossing restores the approach without unlocking',()=>{
  assert(controller.begin(player()));step(1.3);const before=arrivals;
  assert.deepEqual(controller.cancel(),player());step(3);
  assert.equal(arrivals,before);assert.equal(profile.year,1987);assert.equal(controller.active,false);
});
check('cancelling after crossing keeps the new world and safe standing pose',()=>{
  assert(controller.begin(player()));step(2.0);assert.equal(profile.year,2026);
  const pose=controller.cancel();assert.equal(pose.y,floor+1.016);assert.equal(pose.x,source.x);
  assert.equal(controller.active,false);assert.equal(controller.getState().opacity,0);
});
check('reduced motion reveals the same destination without a long camera move',()=>{
  profile=getPerspectiveProfile(1987,'child');let arrived=0;
  const reduced=createTimeTravelController({machine,getProfile:()=>profile,surfaceHeight:()=>floor,reducedMotion:true,
    onTravel:()=>{arrived++;return {...player(),x:source.x,z:source.z};}});
  assert(reduced.begin(player()));step(.02,reduced);assert.equal(reduced.getState().pose.x,source.x);
  step(1,reduced);assert.equal(arrived,1);assert.equal(reduced.active,false);
});
check('a rejected destination clears the transition without stranding the camera',()=>{
  let accepted;
  const blocked=createTimeTravelController({machine,getProfile:()=>profile,surfaceHeight:()=>floor,onTravel:()=>null,onFinish:result=>accepted=result});
  assert(blocked.begin(player()));let pose;
  for(let i=0;i<100;i++){const next=blocked.update(.02);if(next)pose=next;}
  assert.equal(blocked.active,false);assert.deepEqual(pose,player());assert.equal(accepted,false);
});
check('a failed world update cancels once instead of retrying behind an opaque overlay',()=>{
  let attempts=0,failures=0;
  const failed=createTimeTravelController({machine,getProfile:()=>profile,surfaceHeight:()=>floor,
    onTravel:()=>{attempts++;throw new Error('Scene update fixture failure');},onFinish:arrived=>{assert.equal(arrived,false);failures++;}});
  assert(failed.begin(player()));step(4,failed);
  assert.equal(attempts,1);assert.equal(failures,1);assert.equal(failed.active,false);assert.equal(failed.committing,false);
  assert.equal(failed.getState().opacity,0);
});
console.log(`\n${results.length} Time Machine lifecycle checks passed.`);
