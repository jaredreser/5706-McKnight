#!/usr/bin/env node
/** Focused soldier-lamp direction checks using actual batched nose vertices.
 * No DOM, WebGL, photographs or broad room/era suite is required.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildChildhoodKeepsakes} from '../dist/js/childhood-keepsakes.js';

const model=buildChildhoodKeepsakes(THREE,site,floorPlan);
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const specifications=[
  {id:'child-yellow-drummer-lamp-1982',year:1981,facing:'south',yaw:0,x:5.98,z:-4.45,top:.82,support:'child-drawers',axis:2,sign:1,headDrop:0},
  {id:'child-blue-soldier-lamp-1982',year:1981,facing:'east',yaw:Math.PI/2,x:2.68,z:-3.91,top:.82,support:'child-nursery-lamp-stand-1982',axis:0,sign:1,headDrop:0},
  {id:'child-yellow-drummer-lamp',year:1987,facing:'north',yaw:Math.PI,x:7.54,z:-1.995,top:1.13,support:'child-headboard-shelves',axis:2,sign:-1,headDrop:.100},
  {id:'child-blue-soldier-lamp',year:1987,facing:'north',yaw:Math.PI,x:2.65,z:-2.92,top:1.08,support:'child-shelf',axis:2,sign:-1,headDrop:0},
];
const records={};
for(const spec of specifications){
  const item=model.items.find(record=>record.id===spec.id);assert(item);
  assert.deepEqual(item.eras,[spec.year]);assert.equal(item.facingDirection,spec.facing);
  close(item.yaw,spec.yaw);close(item.uniformScale,.82);assert.equal(item.supportId,spec.support);
  close(item.placementOrigin.x,spec.x);close(item.placementOrigin.z,spec.z);
  close(item.supportSurfaceY,spec.top);close(item.geometryBounds.min[1],floorPlan.floorY+spec.top);
  assert(!model.colliders.some(c=>c.furnishingId===spec.id));
  const allVertices=[],noseVertices=[],origin=item.placementOrigin;
  const noseY=origin.y+(.412-spec.headDrop)*.82;
  model.group.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.userData.furnishingIds?.includes(spec.id))return;
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const point=[p.getX(i),p.getY(i),p.getZ(i)];
      if(!point.every((value,axis)=>value>=item.geometryBounds.min[axis]-.00001&&value<=item.geometryBounds.max[axis]+.00001))continue;
      allVertices.push(...point);
      if(mesh.material.name==='keepsake warm red paint'&&Math.abs(point[1]-noseY)<.006)noseVertices.push(point);
    }
  });
  assert(noseVertices.length>20,`${spec.id}: actual red nose is present`);
  const center=[0,0,0];for(const point of noseVertices)for(let axis=0;axis<3;axis++)center[axis]+=point[axis]/noseVertices.length;
  const actualOffset=center[spec.axis]-(spec.axis===0?origin.x:origin.z);
  assert(actualOffset*spec.sign>.03&&actualOffset*spec.sign<.045,`${spec.id}: actual face points ${spec.facing}`);
  const crossAxis=spec.axis===0?2:0;close(center[crossAxis],crossAxis===0?origin.x:origin.z,.003);
  records[spec.id]={item,vertexHash:createHash('sha256').update(new Float32Array(allVertices)).digest('hex'),noseCenter:center};
}

for(const year of [1981,1987]){
  model.setEra(year);
  for(const spec of specifications){
    assert.equal(records[spec.id].item.active,spec.year===year);
    model.group.traverse(mesh=>{if(mesh.isMesh&&mesh.userData.furnishingIds?.includes(spec.id))assert.equal(mesh.visible,spec.year===year);});
  }
}

const baselineFlag=process.argv.indexOf('--baseline');
if(baselineFlag!==-1){
  const baseline=JSON.parse(await fs.readFile(process.argv[baselineFlag+1],'utf8'));
  for(const spec of specifications){
    const before=baseline[spec.id],after=records[spec.id];assert(before);
    if(spec.id==='child-yellow-drummer-lamp-1982'){
      assert.notEqual(after.vertexHash,before.vertexHash);
      for(const key of ['placementOrigin','uniformScale','supportId','supportSurfaceY','width','depth','height','bottom'])assert.deepEqual(after.item[key],before.item[key],`${key} must remain fixed for the turned lamp`);
      close(Math.abs(before.item.yaw-after.item.yaw),Math.PI);
    }else{
      assert.equal(after.vertexHash,before.vertexHash,`${spec.id}: geometry unchanged`);
      assert.deepEqual(JSON.parse(JSON.stringify(after.item)),before.item,`${spec.id}: serialized metadata unchanged`);
    }
  }
}

console.log(JSON.stringify({passed:true,lamps:4,scope:'Actual batched nose vertices, support/origin/scale metadata and era visibility in the keepsake builder',
  comparedWithBeforeSnapshot:baselineFlag!==-1,
  directions:Object.fromEntries(specifications.map(spec=>[spec.id,{facing:spec.facing,origin:records[spec.id].item.placementOrigin,noseCenter:records[spec.id].noseCenter}]))},null,2));
