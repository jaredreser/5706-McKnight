#!/usr/bin/env node
// Actual rendered vertices and stable collider checks for the two requested
// grounds corrections. This does not construct a WebGL renderer.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {applyPropertyColor} from '../dist/js/property-color.js';

const grounds=buildGrounds(THREE,site),young=grounds.group.getObjectByName('front-oak-sapling');
const mature=grounds.group.getObjectByName('Mature front oak at original sapling anchor');
const early=grounds.group.getObjectByName('restored-early-north-woven-fence'),later=grounds.group.getObjectByName('photographed-north-fence');
assert(young&&mature&&early&&later);
const visible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
const meshes=root=>{const result=[];root.traverse(object=>{if(object.isMesh)result.push(object);});return result;};
function actualBounds(root){
  root.updateWorldMatrix(true,true);
  const bounds=new THREE.Box3(),instance=new THREE.Matrix4(),matrix=new THREE.Matrix4(),vertex=new THREE.Vector3();
  for(const mesh of meshes(root)){
    const position=mesh.geometry.attributes.position;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,instance);matrix.multiplyMatrices(mesh.matrixWorld,instance);}else matrix.copy(mesh.matrixWorld);
      for(let j=0;j<position.count;j++){
        vertex.fromBufferAttribute(position,j).applyMatrix4(matrix);assert(vertex.toArray().every(Number.isFinite));bounds.expandByPoint(vertex);
      }
    }
  }
  return bounds;
}
function geometryHash(root){
  const hash=createHash('sha256');
  for(const mesh of meshes(root)){
    for(const attribute of [...Object.values(mesh.geometry.attributes),mesh.geometry.index,mesh.instanceMatrix,mesh.instanceColor].filter(Boolean))
      hash.update(new Uint8Array(attribute.array.buffer,attribute.array.byteOffset,attribute.array.byteLength));
  }
  return hash.digest('hex');
}
function near(a,b,tolerance=1e-8){assert(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);}
let passed=0;const measurements={};
function check(name,fn){fn();passed++;console.log(`PASS ${name}`);}
const fenceColliders=grounds.colliders.filter(c=>c.type==='fence');
const fenceSnapshot=fenceColliders.map(c=>({...c}));

check('the young oak is exactly five feet and nine feet from rendered ground to top',()=>{
  const raw=geometryHash(young);
  for(const [year,height,width]of [[1981,1.524,1.04],[1987,2.7432,1.80]]){
    grounds.setEra(year);const bounds=actualBounds(young),size=bounds.getSize(new THREE.Vector3());
    near(bounds.min.y,site.yardHeight);near(size.y,height);near(Math.max(size.x,size.z),width);
    near(young.position.x,site.sapling.x);near(young.position.z,site.sapling.z);
    assert(visible(young)&&!visible(mature));assert.equal(geometryHash(young),raw);
    assert(bounds.min.x>site.lot.x0&&bounds.max.x<site.lot.x1&&bounds.min.z>site.lot.z0&&bounds.max.z<site.lot.z1);
    assert(!grounds.colliders.some(c=>c.itemId==='front-oak-2026'&&c.enabled));
    measurements[year]={height:size.y,crownWidth:Math.max(size.x,size.z),ground:bounds.min.y,root:[young.position.x,site.yardHeight,young.position.z]};
  }
});

check('the restored red weave and later gray-brown boards have exclusive era visibility and matching north collision height',()=>{
  const boards=early.getObjectByName('backyard-rear-woven-fence'),uprights=early.getObjectByName('woven-fence-uprights');
  assert(boards?.isInstancedMesh&&uprights?.isInstancedMesh);assert.equal(boards.userData.weave.courses,15);
  assert.equal(boards.material.color.getHex(),0xa83f39);assert.equal(uprights.material.color.getHex(),0x963e34);
  assert.equal(early.userData.restoredFromCommit,'63746f41114fe56e6eb933fb7cd24926a46cdb65');
  const earlyBox=actualBounds(early),laterBox=actualBounds(later);
  near(earlyBox.min.y,site.yardHeight,1e-6);near(earlyBox.max.y-site.yardHeight,1.60,1e-6);
  near(laterBox.max.y-site.yardHeight,1.95,1e-6);
  near((earlyBox.min.z+earlyBox.max.z)/2,site.lot.z0,1e-5);
  for(const year of [1981,1987,2026,1981,2026,1987]){
    grounds.setEra(year);assert.equal(visible(early),year===1981);assert.equal(visible(later),year!==1981);
    for(let i=0;i<fenceColliders.length;i++){
      const c=fenceColliders[i],before=fenceSnapshot[i];assert(grounds.colliders.includes(c));
      for(const field of ['minX','maxX','minZ','maxZ','minY','enabled'])assert.equal(c[field],before[field]);
      if(c.boundary==='north')near(c.maxY,site.yardHeight+(year===1981?1.60:1.95));
      else assert.equal(c.maxY,before.maxY,'Other boundaries must keep their collision height.');
    }
  }
  measurements.northFence={earlyHeight:earlyBox.max.y-site.yardHeight,laterHeight:laterBox.max.y-site.yardHeight,courses:15,fenceColliderCount:fenceColliders.length};
});

check('repeated era switching preserves mesh resources, future oak geometry and property-color behavior',()=>{
  const resources=[young,mature,early,later].flatMap(meshes).map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material}));
  const initial=[young,mature,early,later].map(geometryHash),matureBounds=actualBounds(mature);
  const color=applyPropertyColor(THREE,grounds.group,site.lot);
  for(const year of [1981,1987,2026,1981,1987,2026]){
    grounds.setEra(year);color.setEra(year);
    assert.deepEqual([young,mature,early,later].map(geometryHash),initial);
    assert.equal(visible(mature),year===2026);assert.equal(visible(young),year!==2026);
    assert.equal(grounds.colliders.find(c=>c.itemId==='front-oak-2026').enabled,year===2026);
    for(const mesh of [...meshes(early),...meshes(later)]){
      assert.equal(mesh.material.userData.keepColor,true);
      const original=resources.find(r=>r.mesh===mesh).material;assert.equal(mesh.material,original,'Boundary stains must remain colored across the parcel line.');
    }
    for(const mesh of meshes(young))assert.equal(mesh.material.userData.propertyColor.mode,'outside-lot');
    assert.equal(color.sampleMask([site.sapling.x,site.yardHeight,site.sapling.z]),0);
    assert.equal(color.sampleMask([site.lot.x1+1,site.yardHeight,0]),year===2026?0:1);
    for(const {mesh,geometry}of resources)assert.equal(mesh.geometry,geometry);
  }
  color.dispose();
  for(const {mesh,material}of resources)assert.equal(mesh.material,material);
  const finalBounds=actualBounds(mature);assert.deepEqual(finalBounds.min.toArray(),matureBounds.min.toArray());assert.deepEqual(finalBounds.max.toArray(),matureBounds.max.toArray());
  assert.deepEqual(mature.position.toArray(),[site.sapling.x,site.yardHeight,site.sapling.z]);
  measurements.futureOakBounds={min:finalBounds.min.toArray(),max:finalBounds.max.toArray()};
});

console.log(JSON.stringify({passed,measurements}));
