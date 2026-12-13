#!/usr/bin/env node
// Actual Jeep batches, visibility, shadows and persistent vehicle bounds.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildJeep} from '../dist/js/army-jeep.js';
import {buildVehicles} from '../dist/js/vehicles.js';

const meshes=root=>{const result=[];root.traverse(object=>{if(object.isMesh)result.push(object);});return result;};
const visible=object=>{for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;return true;};
const parts=root=>meshes(root).flatMap(mesh=>mesh.userData.parts||[]);
const isTurretPart=name=>/^decorative |^barrel jacket surface recess$/.test(name);
const result=[];
const check=(name,fn)=>{fn();result.push(name);console.log('PASS '+name);};
const model=buildJeep(THREE),turret=model.turretGroup,body=model.bodyGroup;

check('all turret components are isolated from the ordinary body despite shared paint and steel',()=>{
  assert(turret&&body);assert.equal(turret.userData.visibleTo,'child');
  assert.equal(model.getPerspective(),'parent');assert.equal(turret.visible,false);
  assert(parts(turret).length>20);
  assert(parts(turret).every(isTurretPart));assert(!parts(body).some(isTurretPart));
  for(const name of ['decorative mount base','decorative pedestal','decorative receiver support','decorative barrel','decorative dark muzzle cap','barrel jacket surface recess','decorative rear grip','decorative ammunition box','decorative ammunition box latch'])assert(parts(turret).includes(name),`Missing ${name}`);
  for(const name of ['cabin floor','front bumper','rear body wall','windscreen top','steering wheel rim','road wheel tire carcass'])assert(parts(body).includes(name),`Normal body lost ${name}`);
  const shared=new Set(meshes(body).map(mesh=>mesh.material));
  assert(meshes(turret).filter(mesh=>shared.has(mesh.material)).length>=4,'Exercise shared paint, trim, steel and dark detail materials');
  assert(meshes(turret).length<=5,'A static decorative assembly should require only its five material batches');
});

check('Parent removes the actual gun surfaces and their shadows while Baby and Child reveal them',()=>{
  const ray=new THREE.Raycaster(new THREE.Vector3(0,3,.62),new THREE.Vector3(0,-1,0),0,1.05);
  const originalBody=meshes(body),bodyResources=originalBody.map(mesh=>[mesh,mesh.geometry,mesh.material]);
  for(const role of ['parent','baby','child','parent','baby']){
    model.setPerspective(role);model.group.updateMatrixWorld(true);assert.equal(model.getPerspective(),role);
    assert(originalBody.every(visible));
    assert(meshes(turret).every(mesh=>visible(mesh)===(role!=='parent')));
    const hits=ray.intersectObject(model.group,true).filter(hit=>visible(hit.object));
    assert.equal(hits.length>0,role!=='parent','Ray through the overhead receiver sees it in Baby and Child views');
    const casting=meshes(model.group).filter(mesh=>visible(mesh)&&mesh.castShadow);
    assert.equal(casting.some(mesh=>mesh.userData.vehicleAssembly==='turret'),role!=='parent');
    assert.deepEqual(originalBody.map(mesh=>[mesh,mesh.geometry,mesh.material]),bodyResources);
  }
});

const vehicles=buildVehicles(THREE,site),jeep=vehicles.instances.find(instance=>instance.id==='jeep');
const references=vehicles.instances.map(instance=>({instance,collider:instance.collider,bounds:instance.bounds,localBounds:instance.localBounds,
  boundsValue:instance.bounds.clone(),colliderValue:{...instance.collider},position:instance.group.position.clone(),rotation:instance.group.rotation.clone(),meshes:meshes(instance.group)}));

check('perspective changes preserve all cached bounds, colliders, vehicle poses and sibling cars',()=>{
  assert.equal(vehicles.getPerspective(),'parent');assert.equal(jeep.turretGroup.visible,false);
  for(const role of ['baby','child','parent','baby','parent']){
    assert.equal(vehicles.setPerspective(role),role);assert.equal(vehicles.getPerspective(),role);
    assert.equal(jeep.turretGroup.visible,role!=='parent');
    for(const saved of references){
      const car=saved.instance;
      assert.equal(car.collider,saved.collider);assert.equal(car.bounds,saved.bounds);assert.equal(car.localBounds,saved.localBounds);
      assert.deepEqual(car.collider,saved.colliderValue);assert(car.bounds.equals(saved.boundsValue));
      assert(car.group.position.equals(saved.position));assert(car.group.rotation.equals(saved.rotation));
      assert.deepEqual(meshes(car.group),saved.meshes);
      if(car!==jeep)assert(saved.meshes.every(mesh=>visible(mesh)===car.placement.eras.includes(vehicles.getEra())),'Each era car retains its complete model and existing visibility across perspectives');
    }
  }
  assert.throws(()=>vehicles.setPerspective('driver'),RangeError);assert.equal(vehicles.getPerspective(),'parent');
});

check('era changes retain the selected perspective and 2026 keeps every car and shadow hidden',()=>{
  for(const role of ['baby','child','parent']){
    vehicles.setPerspective(role);
    for(const year of [1981,2026,1987,2026,1981]){
      vehicles.setEra(year);assert.equal(vehicles.getPerspective(),role);
      assert.equal(jeep.turretGroup.visible,role!=='parent');
      assert.equal(visible(jeep.turretGroup),role!=='parent'&&year!==2026);
      for(const car of vehicles.instances)assert.equal(car.collider.enabled,car.placement.eras.includes(year));
      if(year===2026)assert(meshes(vehicles.group).every(mesh=>!visible(mesh)));
    }
  }
  vehicles.setEra(2026);vehicles.setPerspective('child');
  assert(meshes(vehicles.group).every(mesh=>!visible(mesh)),'Changing role cannot reveal future cars');
  assert(vehicles.colliders.every(collider=>!collider.enabled));
  vehicles.setEra(1987);assert(visible(jeep.turretGroup));
});

check('moving the Jeep carries the isolated turret without changing its collision envelope by role',()=>{
  vehicles.updatePose(jeep,{x:2,y:.2,z:-3,yaw:-.7});
  const bounds=jeep.bounds.clone(),solid={...jeep.collider};
  const actual=new THREE.Box3().setFromObject(jeep.group);
  // Driving rotates the complete cached local envelope, which is deliberately
  // conservative compared with a union of individually rotated material boxes.
  assert(bounds.clone().expandByScalar(1e-6).containsBox(actual));
  const parent=jeep.turretGroup.parent;assert.equal(parent,jeep.group);
  for(const role of ['parent','baby','child']){
    vehicles.setPerspective(role);assert(jeep.bounds.equals(bounds));assert.deepEqual(jeep.collider,solid);
  }
  assert(visible(jeep.turretGroup));
});

console.log(`\n${result.length} Jeep perspective checks passed. Turret: ${parts(turret).length} isolated parts in ${meshes(turret).length} material batches.`);
