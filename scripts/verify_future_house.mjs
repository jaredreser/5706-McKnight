#!/usr/bin/env node
// Exercise actual 2026 house materials, garage batches and door controls.
// These scene checks require no WebGL, DOM, source photographs or network.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildHouse} from '../dist/js/house.js';

const historicalMap=new THREE.Texture(),futureMap=new THREE.Texture();
const materials={
  roof:new THREE.MeshStandardMaterial({color:0x6e4e43,map:historicalMap,bumpMap:historicalMap,bumpScale:.012}),
  futureRoof:new THREE.MeshStandardMaterial({color:0xffffff,map:futureMap,bumpMap:futureMap,bumpScale:.012}),
  trim:new THREE.MeshStandardMaterial({color:0xeee9db})
};
const house=buildHouse(THREE,site,materials),garage=house.garage;
const results=[];
const check=(name,fn)=>{fn();results.push(name);console.log('PASS '+name);};
const meshes=root=>{const list=[];root.traverse(o=>{if(o.isMesh)list.push(o);});return list;};
const visible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
const roofMeshes=meshes(house.group).filter(o=>o.material.name==='House era shingle roof');
const solidRefs=[...house.colliders],garageSolids=new Set(garage.colliders);
const structuralSolids=house.colliders.filter(c=>!garageSolids.has(c)&&!c.garageDoorId);
const structuralSnapshot=structuralSolids.map(c=>({...c}));
const structureMeshes=meshes(house.group).filter(o=>!o.userData.furnishingIds);
const meshResources=structureMeshes.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material}));
const historicalFinishes=new Map(meshResources.map(({material})=>[material,material.color.getHex()]));

check('2026 changes the real roof texture and pale finishes while preserving the calibrated architecture',()=>{
  assert(roofMeshes.length>=2,'House and garage need visible shingle surfaces');
  const roofMaterial=roofMeshes[0].material;
  assert.notEqual(roofMaterial,materials.roof,'Era changes must not repaint shared neighborhood materials');
  house.setEra(2026);
  assert.equal(house.getEra(),2026);
  assert(garage.controls.getState().closed);
  assert(roofMeshes.every(mesh=>mesh.material===roofMaterial&&mesh.material.map===futureMap));
  assert.equal(roofMaterial.bumpMap,futureMap);
  assert.equal(house.group.userData.roofColor,'cool gray');
  assert.equal(house.group.userData.frontDoorColor,'pale cream');
  assert.equal(house.group.userData.westShutterColor,'charcoal');
  const sideShutter=structureMeshes.find(mesh=>mesh.material.name==='West window era shutter paint');
  const door=structureMeshes.find(mesh=>mesh.material.name==='Front entrance era leaf paint');
  assert(sideShutter&&door);
  assert(sideShutter.material.color.getHex()<0x555555,'The photographed driveway shutters are dark');
  assert(door.material.color.r>.65&&door.material.color.g>.65&&door.material.color.b>.5);
  for(const {mesh,geometry,material} of meshResources){assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);}
  structuralSolids.forEach((solid,index)=>assert.deepEqual(solid,structuralSnapshot[index]));
  solidRefs.forEach((solid,index)=>assert.equal(house.colliders[index],solid));
  assert.equal(materials.roof.map,historicalMap);
  assert.equal(materials.roof.color.getHex(),0x6e4e43);
  assert.equal(materials.trim.color.getHex(),0xeee9db);
  assert.equal(house.group.userData.futureExterior.footprintChanged,false);
  assert.equal(house.group.userData.futureExterior.openingsChanged,false);
  const shelf=house.group.getObjectByName('house-historicalPatioShelf');
  assert(shelf&&meshes(shelf).length>0);
  assert(meshes(shelf).every(mesh=>!visible(mesh)),'The old patio shelf and potted belongings cannot remain in 2026');
});

check('future garage has no contents, invisible collision obstacles or available cycles',()=>{
  house.setEra(1987);
  const tricycle=garage.rideables.find(cycle=>cycle.kind==='tricycle');assert(tricycle);
  assert(tricycle.isAvailable(1987));tricycle.setRiding(true);
  house.setEra(2026);
  assert.equal(garage.getEra(),2026);
  assert(garage.items.length>10,'Exercise the complete remembered garage inventory');
  assert(garage.items.every(item=>!item.active));
  assert(meshes(garage.group).every(mesh=>!visible(mesh)));
  assert(garage.colliders.every(collider=>collider.enabled===false));
  assert(garage.rideables.every(cycle=>!cycle.isAvailable(2026)&&!cycle.riding));
  assert.equal(garage.group.userData.emptyFuture,true);
});

check('garage shell and both operating doors remain usable in the empty future',()=>{
  const doors=garage.controls;
  assert(visible(doors.group));assert.equal(doors.interactives.length,2);
  assert(doors.leaves.every(leaf=>meshes(leaf.group).every(visible)));
  doors.setOpen(false,{immediate:true});assert(doors.getState().closed);
  assert(doors.colliders.every(collider=>collider.enabled));
  assert.equal(doors.interactives[0].activate(),'Opening garage doors.');
  doors.update(3);assert(doors.isOpen());
  assert(doors.colliders.every(collider=>!collider.enabled));
  assert(garage.items.every(item=>!item.active),'A door action must not restore belongings');
});

check('returning to childhood restores finishes, contents and the independent visibility preference',()=>{
  garage.setVisible(false);
  for(const year of [1981,2026,1987]){
    house.setEra(year);
    assert.equal(garage.group.visible,false);
    assert(meshes(garage.group).every(mesh=>!visible(mesh)));
    assert(garage.colliders.every(collider=>!collider.enabled));
  }
  for(const {material} of meshResources)assert.equal(material.color.getHex(),historicalFinishes.get(material));
  assert(roofMeshes.every(mesh=>mesh.material.map===historicalMap));
  assert(meshes(house.group.getObjectByName('house-historicalPatioShelf')).every(visible));
  garage.setVisible(true);
  assert(garage.items.every(item=>item.active===item.eras.includes(1987)));
  assert(meshes(garage.group).some(visible));
  assert(garage.rideables.every(cycle=>cycle.isAvailable(1987)));
  for(const year of [1981,2026,1987,2026,1981]){
    house.setEra(year);
    assert.equal(garage.getEra(),year);
    for(const collider of garage.colliders)assert.equal(collider.enabled,collider.eras.includes(year));
  }
  assert.equal(house.group.userData.frontDoorColor,'dark charcoal blue');
  assert.equal(house.group.userData.shutterColor,'dark blue-green');
  house.setEra(1987);
  assert.throws(()=>house.setEra(2025),/House era/);assert.equal(house.getEra(),1987);
});

console.log(`\n${results.length} future house checks passed. ${garage.items.length} garage records, ${garage.colliders.length} content colliders and both operating garage doors verified.`);
