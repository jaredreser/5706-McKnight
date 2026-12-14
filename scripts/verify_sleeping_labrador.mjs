#!/usr/bin/env node
// Real geometry and state checks for the Baby/Child-visible neighbor Labrador.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';
import {applyPropertyColor} from '../dist/js/property-color.js';

const model=buildNeighborhood(THREE,site),grounds=buildGrounds(THREE,site),dog=model.group.getObjectByName('Sleeping black Labrador on west neighbor lawn'),metadata=model.metadata.sleepingLabrador;
const checks=[],meshes=[];dog.traverse(object=>{if(object.isMesh)meshes.push(object);});
const visible=object=>{for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;return true;};
function check(name,test){test();checks.push(name);console.log(`PASS ${name}`);}
function inside(x,z,points){let result=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,az]=points[i],[bx,bz]=points[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)result=!result;}return result;}
const actualBounds=()=>{const box=new THREE.Box3(),vertex=new THREE.Vector3();dog.updateWorldMatrix(true,true);for(const mesh of meshes){const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++)box.expandByPoint(vertex.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld));}return box;};

check('the smaller side-sleeping dog lies inside the western neighbor’s fenced backyard',()=>{
  assert(dog&&metadata);assert.equal(metadata.hostLotId,'north-west-1');
  const host=site.neighborhood.lots.find(lot=>lot.id===metadata.hostLotId),nearest=site.neighborhood.lots.filter(lot=>lot.side==='north'&&lot.centerX<site.lot.x0).sort((a,b)=>b.centerX-a.centerX)[0];assert.equal(host,nearest);
  assert.equal(metadata.scale,.6);assert.equal(metadata.pose,'sleeping-on-side');
  const bounds=actualBounds();assert(bounds.min.x>host.centerX-host.lotWidth/2&&bounds.max.x<host.centerX+host.lotWidth/2);
  assert(bounds.min.z>site.lot.z0+.5&&bounds.max.z<(site.drivewayGate?.z??site.fenceWestFrontZ)-.5,'The entire dog must be north of the open gate, inside the enclosed backyard');
  assert(bounds.min.x>host.houseX+host.width/2+.10,'The body remains east of the neighboring house wall');
  assert(bounds.max.x<site.lot.x0-.25,'The dog must lie wholly west of the shared chain link with space around its body');
  const vertex=new THREE.Vector3();for(const mesh of meshes){const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){vertex.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);assert(!inside(vertex.x,vertex.z,host.walkway.points));assert(!inside(vertex.x,vertex.z,host.driveway.points));}}
  for(const year of [1981,1987,2026]){model.setEra(year);grounds.setEra(year);for(const c of [...model.colliders,...grounds.colliders])assert(bounds.max.x<=c.minX||bounds.min.x>=c.maxX||bounds.max.y<=c.minY||bounds.min.y>=c.maxY||bounds.max.z<=c.minZ||bounds.min.z>=c.maxZ,'The dog intersects a tree, building, boundary or open gate');}
});

check('the original interaction range reaches Onyx through the open mesh from our driveway',()=>{
  const target=model.interactives.find(t=>t.id==='neighbor-onyx'),point=target.viewingPoint;
  assert(point);assert.equal(target.range,1.8);assert.deepEqual(target.visibleThroughSections,['west-chain-link']);
  assert(point.x>site.lot.x0&&inside(point.x,point.z,site.driveway.points),'The viewing point must remain on the family driveway');
  assert(Math.hypot(point.x-target.x,point.z-target.z)<target.range-.1);
  const fence=grounds.group.getObjectByName('west-low-chain-link-fence');assert(fence);
  const bounds=actualBounds(),targetPoint=bounds.getCenter(new THREE.Vector3()),ray=new THREE.Raycaster();
  for(const role of ['baby','child']){
    const profile=getPerspectiveProfile(1987,role),eye=new THREE.Vector3(point.x,site.yardHeight+.018+profile.eyeHeight,point.z);
    for(const c of [...grounds.colliders,...model.colliders])assert(point.x+profile.radius<=c.minX||point.x-profile.radius>=c.maxX||point.z+profile.radius<=c.minZ||point.z-profile.radius>=c.maxZ,'The viewer must have standing/crawling clearance on our side');
    // Sample the actual visible body vertices through the actual mesh. The
    // fence remains solid to movement but its diamond openings remain empty.
    let clear=0,total=0;fence.updateWorldMatrix(true,true);
    for(const mesh of meshes){const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i+=43){
      targetPoint.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);const direction=targetPoint.clone().sub(eye),distance=direction.length();
      ray.set(eye,direction.normalize());ray.far=distance-.005;total++;
      if(!ray.intersectObject(fence,true).length)clear++;
    }}
    assert(clear/total>.72,`${role}: too much of Onyx is obscured by the chain link (${clear}/${total})`);
  }
});

check('actual low resting geometry includes floppy ears, closed eyes, paws and a tapered tail',()=>{
  const parts=meshes.flatMap(mesh=>mesh.userData.parts),bounds=actualBounds(),extent=bounds.getSize(new THREE.Vector3());
  assert.equal(parts.filter(part=>part.includes('floppy rounded Labrador ear')).length,2);assert.equal(parts.filter(part=>part.includes('peacefully closed eyelid')).length,2);
  for(const part of ['Low relaxed Labrador rib cage','Broad Labrador head resting low','Near broad front paw','Far broad front paw','Relaxed tapered otter tail lying beside the body'])assert(parts.includes(part));
  assert(extent.x>.50&&extent.x<.85);assert(extent.z>.9&&extent.z<1.30);assert(extent.y>.20&&extent.y<.35);assert(bounds.min.y>=site.yardHeight&&bounds.min.y<site.yardHeight+.015);
  assert.deepEqual(metadata.bounds,{min:bounds.min.toArray(),max:bounds.max.toArray()});
  for(const mesh of meshes)for(const attribute of Object.values(mesh.geometry.attributes))for(const value of attribute.array)assert(Number.isFinite(value));
  assert.equal(meshes.length,3);assert(meshes.reduce((n,mesh)=>n+mesh.geometry.attributes.position.count/3,0)<10000);
});

check('Baby and Child perspectives expose the entire dog and its shadows in every era',()=>{
  assert.equal(model.getPerspective(),'parent');assert.equal(dog.userData.visibleTo,'child');assert(!visible(dog));
  for(const role of ['baby','child','parent','baby','child']){
    assert.equal(model.setPerspective(role),role);
    for(const year of [1981,1987,2026]){model.setEra(year);assert.equal(model.getPerspective(),role);assert.equal(visible(dog),role!=='parent');assert.equal(metadata.active,role!=='parent');for(const mesh of meshes){assert.equal(visible(mesh),role!=='parent');assert(mesh.castShadow&&mesh.receiveShadow);}}
  }
  model.group.visible=false;assert(meshes.every(mesh=>!visible(mesh)));model.group.visible=true;
  assert.throws(()=>model.setPerspective('visitor'),/Choose the .*perspective/);assert.equal(model.getPerspective(),'child');assert(visible(dog));
});

check('era and role changes preserve geometry and add no animal collisions',()=>{
  const resources=meshes.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,positions:new Float32Array(mesh.geometry.attributes.position.array)})),colliders=[...model.colliders],bounds=actualBounds();
  for(let cycle=0;cycle<6;cycle++)for(const role of ['parent','baby','child'])for(const year of [1981,1987,2026]){model.setPerspective(role);model.setEra(year);}
  resources.forEach(({mesh,geometry,material,positions},i)=>{assert.equal(meshes[i],mesh);assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);assert.deepEqual(mesh.geometry.attributes.position.array,positions);});
  assert.deepEqual(actualBounds(),bounds);assert.equal(model.colliders.length,colliders.length);model.colliders.forEach((collider,i)=>assert.equal(collider,colliders[i]));
  assert(!model.colliders.some(c=>/dog|labrador/i.test(`${c.name} ${c.itemId}`)));assert.equal(metadata.collision,false);assert.equal(metadata.interaction,true);
});

check('a visible Baby/Child-view Onyx offers the exact sleeping message',()=>{
  const target=model.interactives.find(target=>target.id==='neighbor-onyx');assert(target);assert.equal(metadata.name,'Onyx');
  for(const year of [1981,1987,2026])for(const role of ['parent','baby','child']){
    model.setEra(year);model.setPerspective(role);assert.equal(target.isAvailable(),role!=='parent');
    assert.equal(target.activate(),role!=='parent'?'Onyx is sleeping.':null);
  }
  model.setPerspective('child');assert.equal(target.getPrompt(),'Check on Onyx');
  model.group.visible=false;assert(!target.isAvailable());assert.equal(target.activate(),null);model.group.visible=true;
});

check('neighbor ownership remains compatible with historical grayscale and full future color',()=>{
  for(const mesh of meshes){assert.equal(mesh.userData.monochrome,true);assert.equal(mesh.material.userData.monochrome,true);assert.equal(mesh.userData.visibleTo,'child');}
  const effect=applyPropertyColor(THREE,model.group,site.lot);
  for(const mesh of meshes)assert.equal(mesh.material.userData.propertyColor.mode,'always-gray');
  const sample=[.08,.095,.10,1],location=metadata.anchor;
  const historical=effect.sampleColor(sample,location,{mode:'always-gray'});assert.equal(historical[0],historical[1]);assert.equal(historical[1],historical[2]);
  effect.setEra(2026);assert.deepEqual(effect.sampleColor(sample,location,{mode:'always-gray'}),sample);
  effect.setEra(1987);assert.notDeepEqual(effect.sampleColor(sample,location,{mode:'always-gray'}),sample);effect.dispose();
});

console.log(JSON.stringify({passed:true,groups:checks.length,hostLotId:metadata.hostLotId,anchor:metadata.anchor,dimensions:metadata.dimensions,drawMeshes:metadata.drawMeshes,triangleCount:meshes.reduce((n,mesh)=>n+mesh.geometry.attributes.position.count/3,0)}));
