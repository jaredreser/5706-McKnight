#!/usr/bin/env node
// Geometry checks for the source-derived plan and the actual assembled meshes.
// No WebGL context, DOM, source photos, or network access is required.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site, calibration, fromPixel} from '../dist/js/site.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';

const results = [];
function check(name, fn) { fn(); results.push(name); console.log(`PASS ${name}`); }
function close(actual, expected, tolerance, message) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual-expected) <= tolerance,
    `${message}: expected ${expected} +/- ${tolerance}, got ${actual}`);
}
const mats = {};
for (const [name, color] of Object.entries({roof:0x777b7a,brick:0xb38c70,trim:0xe8e6d7,
  siding:0xe8e6d7,glass:0x637876,dark:0x263232,concrete:0xb9b5a5,metal:0x77705b,
  wood:0xa59c86,screen:0x424c43,grass:0x71934a,soil:0x675240,bark:0x756048,leaf:0x527443})) {
  const material = new THREE.MeshStandardMaterial({color,roughness:0.9});
  material.name = `verification-${name}`;
  material.userData.role = name;
  mats[name] = material;
}
const house = buildHouse(THREE,site,mats);
const grounds = buildGrounds(THREE,site,mats);
const scene = new THREE.Group(); scene.add(house.group, grounds.group); scene.updateMatrixWorld(true);
const colliders = [...house.colliders, ...grounds.colliders];
const ray = new THREE.Raycaster();
function hitsAt(x,z,root=scene) {
  ray.set(new THREE.Vector3(x,30,z),new THREE.Vector3(0,-1,0));
  // Decorative lines use a screen/picking proximity threshold, not a surface hit.
  return ray.intersectObject(root,true).filter(hit=>hit.object.isMesh);
}
function heightAt(x,z,root=scene) {
  const hits=hitsAt(x,z,root); assert.ok(hits.length,`No surface beneath (${x}, ${z})`);
  return hits[0].point.y;
}
function bounds(object) {
  object.updateWorldMatrix(true,true);
  return new THREE.Box3().setFromObject(object);
}
function vertexBounds(object) {
  // Rotating an instance's local AABB can substantially overestimate foliage.
  // Inspect transformed vertices when checking the visible planting height.
  object.updateWorldMatrix(true,true);
  const result=new THREE.Box3(),instance=new THREE.Matrix4(),world=new THREE.Matrix4(),v=new THREE.Vector3();
  object.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,instance);else instance.identity();
      world.multiplyMatrices(mesh.matrixWorld,instance);
      for(let j=0;j<positions.count;j++)result.expandByPoint(v.fromBufferAttribute(positions,j).applyMatrix4(world));
    }
  });
  return result;
}

check('uniform scale and independent scale-bar conversion',()=>{
  const origin=fromPixel(369,964), east=fromPixel(505,964), south=fromPixel(369,1100);
  close(Math.hypot(...origin),0,1e-10,'origin');
  close(Math.hypot(...east),20*0.3048,0.004,'136 pixels east');
  close(Math.hypot(...south),20*0.3048,0.004,'136 pixels south');
  close(east[0],south[1],1e-10,'equal ground-axis scale');
  assert.ok(calibration.estimatedScaleUncertainty>=0.03,'Do not imply survey precision');
});

check('reference roof bounds and plan ratios',()=>{
  const outline=site.house.outline;
  close(Math.min(...outline.map(p=>p[0])),-8.2511,0.002,'west roof eave');
  close(Math.max(...outline.map(p=>p[0])),8.2960,0.002,'east roof eave');
  close(Math.min(...outline.map(p=>p[1])),-16.4126,0.002,'north roof eave');
  close(Math.max(...outline.map(p=>p[1])),0,1e-10,'front roof eave');
  const roofWidth=site.house.main.x1-site.house.main.x0;
  close(roofWidth/(site.lot.x1-site.lot.x0),0.766,0.002,'roof/yard width ratio');
  close((site.house.main.z1-site.house.main.z0)/roofWidth,264/369,1e-9,'main roof depth/width');
});

let meshCount=0, vertexCount=0, instanceCount=0;
check('constructed mesh coordinates, indices, transforms, and bounds are finite',()=>{
  scene.traverse(object=>{
    for(const value of object.matrixWorld.elements) assert.ok(Number.isFinite(value),`${object.name}: invalid transform`);
    if(!object.isMesh && !object.isLine)return;
    meshCount++;
    const geometry=object.geometry;
    for(const [name,attribute] of Object.entries(geometry.attributes)) {
      for(const value of attribute.array)assert.ok(Number.isFinite(value),`${object.name}: invalid ${name}`);
    }
    const count=geometry.attributes.position.count;vertexCount+=count;
    if(geometry.index)for(const index of geometry.index.array)assert.ok(Number.isInteger(index)&&index>=0&&index<count,`${object.name}: invalid triangle index`);
    if(object.isInstancedMesh){
      instanceCount+=object.count;
      for(const value of object.instanceMatrix.array)assert.ok(Number.isFinite(value),`${object.name}: invalid instance`);
      object.computeBoundingBox();
    }
    const b=bounds(object);
    for(const value of [...b.min.toArray(),...b.max.toArray()])assert.ok(Number.isFinite(value)&&Math.abs(value)<1000,`${object.name}: implausible bounds`);
  });
  assert.ok(meshCount>10 && vertexCount>1000,'The actual scene must be constructed');
  for(const c of colliders)for(const key of ['minX','maxX','minZ','maxZ'])assert.ok(Number.isFinite(c[key]),`Invalid collider ${key}`);
});

check('actual roof occupies the traced wings and leaves the rear recess open',()=>{
  for(const [x,z] of [[0,-0.12],[-5.61,-14.65],[4.82,-16.25],[8.15,-15.3]]) {
    assert.ok(heightAt(x,z)>site.house.eaveY-0.15,`Missing roof at (${x},${z})`);
  }
  for(const [x,z] of [[6,0.35],[8.6,-15.3],[4.82,-16.75],[-0.8,-13]]) {
    assert.ok(heightAt(x,z)<2.2,`Roof incorrectly extends beyond traced outline at (${x},${z})`);
  }
});

check('rear wing ridges continue through the former isolated-cap seam',()=>{
  for(const wing of [site.house.westWing,site.house.eastWing]){
    const x=(wing.x0+wing.x1)/2;
    const north=heightAt(x,site.house.main.z0-0.2);
    const south=heightAt(x,site.house.main.z0+0.2);
    assert.ok(Math.min(north,south)>site.house.eaveY+0.7,'A rear wing has collapsed to a low isolated hip cap');
    close(north,south,0.10,'continuous north-south ridge at roof join');
  }
});

check('garage is an independent northwest structure with an open approach',()=>{
  const g=site.garage, h=site.house, gx=(g.x0+g.x1)/2, gz=(g.z0+g.z1)/2;
  assert.ok(gx<(h.main.x0+h.main.x1)/2,'Garage should be west');
  assert.ok(g.z1<h.westWing.z0-5,'Garage should be detached north of the house');
  assert.ok(heightAt(gx,gz)>g.eaveY+0.5,'Garage roof missing');
  assert.ok(heightAt(gx,(g.z1+h.westWing.z0)/2)<1,'Garage and house were accidentally connected');
});

check('sapling actual total height is 0.762 m and period foliage remains low',()=>{
  const tree=grounds.group.getObjectByName('front-oak-sapling');assert.ok(tree,'Missing oak sapling');
  const b=bounds(tree);close(b.max.y-b.min.y,0.762,0.00001,'actual oak bounding-box height');
  close(b.min.y,site.yardHeight,0.00001,'sapling ground contact');
  const visibleTree=vertexBounds(tree);
  close(visibleTree.max.y-visibleTree.min.y,0.762,0.005,'visible oak vertex height');
  const names=[];let foliageCount=0;
  grounds.group.traverse(o=>{
    names.push(o.name);
    if(o.isMesh && o.material.userData.role==='leaf'){
      foliageCount++;
      const bb=vertexBounds(o);
      assert.ok(bb.max.y<=site.yardHeight+0.78,'A mature canopy has been added to the period planting');
    }
  });
  assert.ok(foliageCount>=2,'Expected oak leaves and foundation shrubs');
  assert.ok(!names.some(n=>/palm|cycad|mature.?tree/i.test(n)),'Unexpected modern planting');
  const shrubs=grounds.group.getObjectByName('low-period-shrubs');assert.ok(shrubs,'Missing low shrubs');
  assert.ok(vertexBounds(shrubs).max.y<=site.yardHeight+0.51,'Shrubs block the period facade');
});

check('west driveway provides a clear walking corridor from street to garage',()=>{
  const x=-10.065, radius=0.3;
  for(let z=site.street.z0+0.4;z>=site.garage.z1+0.55;z-=0.25){
    for(const c of colliders){
      const blocked=x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius;
      assert.ok(!blocked,`Driveway blocked near z=${z.toFixed(2)} by ${c.name||c.type||'collider'}`);
    }
  }
});

check('driveway and front path cross the curb through actual low openings',()=>{
  for(const [label,x] of [['driveway',-10.065],['front path',0.8]]){
    for(const z of [site.street.z0-0.08,site.street.z0-0.02]){
      const hits=hitsAt(x,z,grounds.group);
      assert.ok(hits.length,`${label} has no surface at the curb`);
      assert.ok(hits[0].point.y<site.roadY+0.04,`${label} is covered by grass or raised curb`);
      assert.ok(!hits.some(h=>h.object.name==='rolled-curb'),`${label} intersects a curb barrier`);
    }
  }
  assert.ok(hitsAt(-4,site.street.z0,grounds.group).some(h=>h.object.name==='rolled-curb'),'Expected curb remains outside the openings');
});

console.log(JSON.stringify({result:'passed',checks:results.length,meshesAndLines:meshCount,vertices:vertexCount,instances:instanceCount,
  scope:'Geometry only; browser rendering, performance, and survey accuracy are not established.'},null,2));
