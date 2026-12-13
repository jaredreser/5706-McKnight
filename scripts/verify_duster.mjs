#!/usr/bin/env node
// Exercise the actual Duster geometry and the era-specific driving/collision path.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildPlymouthDuster} from '../dist/js/plymouth-duster.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {createDrivingController} from '../dist/js/driving.js';

const meshes=group=>{const result=[];group.traverse(o=>{if(o.isMesh)result.push(o);});return result;};
const visible=o=>{for(let n=o;n;n=n.parent)if(!n.visible)return false;return true;};
const near=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<=tol,`${a} differs from ${b}`);
let checks=0;const check=(name,fn)=>{fn();checks++;console.log('PASS '+name);};
const model=buildPlymouthDuster(THREE),all=meshes(model.group),parts=all.flatMap(o=>o.userData.parts||[]);
const bounds=new THREE.Box3().setFromObject(model.group),size=bounds.getSize(new THREE.Vector3());

check('Duster has complete metre-scale geometry in bounded static material batches',()=>{
  assert(size.z>4.8&&size.z<5.2);assert(size.x>1.95&&size.x<2.2);assert(size.y>1.3&&size.y<1.5);
  assert(Math.abs(bounds.min.y)<.004,'Tires contact street level');
  assert.equal(model.dimensions.wheelbase,2.743);
  assert(all.length<=20,'Independent static pieces are merged by material');
  let triangles=0;for(const mesh of all){for(const a of Object.values(mesh.geometry.attributes))for(const value of a.array)assert(Number.isFinite(value));triangles+=mesh.geometry.attributes.position.count/3;}
  assert(triangles<36000,'Photo-based body remains economical');
  const paint=all.find(o=>o.material.name==='Duster warm yellow enamel').material.color;
  assert.equal(paint.getHex(),0xf2cc40);
  assert(model.referenceNotes[0].source.includes('IMG_0266'));
});

check('Both actual side stripes span the coupe and rise on the rear quarters',()=>{
  const stripes=all.find(o=>o.material.name==='Duster black side racing stripe');assert(stripes);
  assert.equal(stripes.userData.parts.filter(name=>name==='Duster broad black shoulder racing stripe').length,2);
  assert.equal(stripes.userData.parts.filter(name=>name==='Duster fine black lower racing stripe').length,2);
  const p=stripes.geometry.attributes.position,left=[],right=[];
  for(let i=0;i<p.count;i++)(p.getX(i)<0?left:right).push([p.getX(i),p.getY(i),p.getZ(i)]);
  for(const side of [left,right]){
    assert(Math.max(...side.map(p=>p[2]))-Math.min(...side.map(p=>p[2]))>4.4);
    const middle=side.filter(p=>Math.abs(p[2]-.35)<.001),quarter=side.filter(p=>Math.abs(p[2]-1.40)<.001);
    assert(Math.max(...quarter.map(p=>p[1]))>Math.max(...middle.map(p=>p[1]))+.06,'Rear stripe follows the raised shoulder');
  }
  assert.equal(stripes.material.transparent,false,'Stripes are ordinary geometry, with no photo background or reflection pass');
});

check('Recognition details include fastback glass, two round lamps, rectangular rear lights and ivory cabin',()=>{
  for(const name of ['Duster smoothly crowned fastback roof','Duster long sloping rear windshield','Duster rounded triangular rear quarter glass','Duster black recessed grille','Duster wide black front bumper','Duster ivory rear bench back'])assert(parts.includes(name),`Missing ${name}`);
  assert.equal(parts.filter(p=>p==='Duster convex round headlamp glass').length,2);
  assert.equal(parts.filter(p=>p==='Duster rectangular red tail lens').length,2);
  assert.equal(parts.filter(p=>p==='Duster broad five spoke alloy wheel').length,20);
  assert(!parts.some(p=>/Mustang|pony/i.test(p)),'No former-car pieces remain in Duster model');
  assert(all.find(o=>o.material.name==='Duster pale ivory upholstery').material.color.r>.5);
});

const vehicles=buildVehicles(THREE,site),duster=vehicles.instances.find(v=>v.id==='duster'),mustang=vehicles.instances.find(v=>v.id==='mustang');
check('Only the Duster is at the shared curb position in1981; only Mustang in1987; all absent in2026',()=>{
  assert.equal(vehicles.instances.length,4);assert(duster&&mustang);
  near(duster.group.position.x,mustang.group.position.x);near(duster.group.position.z,mustang.group.position.z);
  for(const year of [1981,1987,2026,1981])for(const role of ['parent','child','baby']){
    vehicles.setEra(year);vehicles.setPerspective(role);
    const present=vehicles.instances.filter(v=>visible(v.group));assert.equal(present.length,year===2026?0:3);
    for(const car of vehicles.instances){assert.equal(visible(car.group),car.placement.eras.includes(year));assert.equal(car.collider.enabled,visible(car.group));}
    assert.equal(visible(duster.group),year===1981);assert.equal(visible(mustang.group),year===1987);
  }
});

const flat={bounds:{x0:-500,x1:500,z0:-500,z1:500},yardHeight:0,roadY:0};
let canDriveCars=true;
const driving=createDrivingController({THREE,site:flat,vehicles,colliders:vehicles.colliders,surfaceHeight:()=>0,getProfile:()=>({canDriveCars,bodyHeight:1.497})});
const approach=car=>({x:car.collider.minX-.34,z:(car.collider.minZ+car.collider.maxZ)/2});
const run=(seconds,input)=>{for(let i=0;i<seconds*120;i++)driving.update(1/120,input);};

check('Inactive Mustang cannot be entered or invisibly block the1981 Duster',()=>{
  vehicles.setEra(1981);
  for(const [i,car] of vehicles.instances.entries())vehicles.updatePose(car,{x:50+i*10,y:0,z:50,yaw:0});
  vehicles.updatePose(duster,{x:0,y:0,z:0,yaw:0});vehicles.updatePose(mustang,{x:0,y:0,z:0,yaw:0});
  const point=approach(duster);
  assert.equal(driving.enter(mustang,point),false);assert.equal(driving.nearestVehicle(point),duster);
  canDriveCars=false;assert.equal(driving.nearestVehicle(point),null);assert.equal(driving.enter(duster,point),false);
  canDriveCars=true;assert(driving.enter(duster,point));
  run(2,{forward:1,steer:0});assert(duster.group.position.z<-6);near(driving.active.speed,6);
  assert.equal(driving.active.blocked,false);const exit=driving.exit();assert(exit);
  assert(exit.x+.22<=duster.collider.minX||exit.x-.22>=duster.collider.maxX||exit.z+.22<=duster.collider.minZ||exit.z-.22>=duster.collider.maxZ);
});

check('Car poses, bounds and shared colliders survive era switches independently',()=>{
  const savedDuster=duster.group.position.clone(),savedMustang=mustang.group.position.clone(),dc=duster.collider,mc=mustang.collider,db=duster.bounds,mb=mustang.bounds;
  vehicles.setEra(1987);assert.equal(driving.nearestVehicle(approach(mustang)),mustang);assert(driving.enter(mustang,approach(mustang)));
  run(.5,{forward:1});const moved=mustang.group.position.clone();driving.release();
  assert(!moved.equals(savedMustang));vehicles.setEra(1981);
  assert(duster.group.position.equals(savedDuster));assert(mustang.group.position.equals(moved));
  assert.strictEqual(duster.collider,dc);assert.strictEqual(mustang.collider,mc);assert.strictEqual(duster.bounds,db);assert.strictEqual(mustang.bounds,mb);
  assert.equal(dc.enabled,true);assert.equal(mc.enabled,false);
});

check('Direct API hiding of an active car stops motion until the app completes its safe exit',()=>{
  assert(driving.enter(duster,approach(duster)));run(.25,{forward:1});
  const before=duster.group.position.clone();vehicles.setEra(1987);run(.5,{forward:1,boost:true});
  assert(duster.group.position.equals(before));assert.equal(driving.active.speed,0);driving.release();
});

console.log(`\n${checks} Duster geometry, era and driving checks passed.`);
