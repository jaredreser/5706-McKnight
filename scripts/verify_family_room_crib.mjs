#!/usr/bin/env node
// Focused v33 family-room inventory, real-mesh and circulation checks.
// Node examines assembled geometry and colliders; it does not claim WebGL coverage.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan,pointInPolygon} from '../dist/js/floorplan.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildFamilyRoomCrib,familyRoomCribLayout} from '../dist/js/family-room-crib.js';

const model=buildFurnishings(THREE,site,floorPlan),cribModel=buildFamilyRoomCrib(THREE,site,floorPlan);
const later=['family-green-padded-chair','family-chair-chevron-afghan','family-telephone-table','family-cream-corded-telephone','family-telephone-coiled-cord','family-glass-reading-lamp','family-telephone-table-stemmed-glass','family-drawing-portrait','family-drawing-landscape','family-drawing-abstract'];
const shared=['family-corner-hex-table','family-corner-brass-urn-lamp','family-corner-ceramic-jar','family-corner-patterned-dish','family-corner-branching-ornament','family-corner-dried-bouquet','family-corner-small-coaster'];
const early=['family-wooden-crib-1981','family-crib-star-cloud-mobile-1981'];
const checks=[],routes=[],floor=floorPlan.floorY,base=floor+familyRoomCribLayout.bottom;
const check=(name,fn)=>{fn();checks.push(name);console.log(`PASS ${name}`);};
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const item=id=>{const record=model.items.find(candidate=>candidate.id===id);assert(record,`Missing ${id}`);return record;};
function meshes(id,root=model.group){const found=[];root.traverse(node=>{if(node.isMesh&&node.userData.furnishingIds?.includes(id))found.push(node);});assert(found.length,`No mesh for ${id}`);return found;}
const visible=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const crib=item(early[0]),mobile=item(early[1]),solid=model.colliders.find(c=>c.furnishingId===crib.id);
const ray=new THREE.Raycaster(),hits=(origin,direction,targets)=>{ray.set(new THREE.Vector3(...origin),new THREE.Vector3(...direction));return ray.intersectObjects(targets,false);};
const overlap=(a,b)=>a.minX<b.maxX-1e-8&&a.maxX>b.minX+1e-8&&a.minZ<b.maxZ-1e-8&&a.maxZ>b.minZ+1e-8;

check('the two eras have distinct corner inventories and retain the shared brass lamp',()=>{
  for(const id of later)assert.deepEqual(item(id).eras,[1987]);
  for(const id of early){assert.deepEqual(item(id).eras,[1981]);assert.equal(item(id).sourcePhoto,'IMG_0049.jpeg');assert.equal(item(id).placementInferred,true);}
  for(const id of shared)assert.deepEqual(item(id).eras,[1981,1987]);
  assert.equal(crib.empty,true);assert.equal(crib.roomId,'family');assert.equal(mobile.supportId,crib.id);
  const bedroom=item('child-crib-1982');assert.equal(bedroom.roomId,'child');assert.deepEqual(bedroom.eras,[1981]);
  for(const year of [1981,1987]){
    model.setEra(year);model.setVisible(true);model.setCutaway(false);
    for(const id of [...later,...shared,...early]){
      const expected=item(id).eras.includes(year);assert.equal(item(id).active,expected);assert(meshes(id).every(mesh=>visible(mesh)===expected),`${id} mesh visibility in ${year}`);
      if(item(id).supportId)assert.equal(item(item(id).supportId).active||!expected,true,`${id} must never float without its support`);
    }
    assert.equal(bedroom.active,year===1981);
    const cushion=meshes('family-green-padded-chair').filter(mesh=>/Photographed (chair small clear blue cushion|blue cushion sewn seam)/.test(mesh.material.name));
    assert.equal(cushion.length,2);assert(cushion.every(mesh=>visible(mesh)===(year===1987)));
  }
});

model.setEra(1981);model.group.updateMatrixWorld(true);cribModel.setEra(1981);cribModel.group.updateMatrixWorld(true);
check('the crib has genuine open slats, unequal side rails, four low casters and blue bedding',()=>{
  const targets=meshes(crib.id),parts=targets.flatMap(mesh=>mesh.userData.parts||[]);
  assert.equal(parts.filter(name=>name==='individual open vertical crib side slat').length,32);
  assert.equal(parts.filter(name=>name==='individual open vertical crib end slat').length,14);
  assert.equal(parts.filter(name=>name==='low dark rolling crib caster').length,4);
  assert.equal(hits([crib.x+1,base+.50,crib.z],[-1,0,0],targets).length,0,'The visible gap between middle slats is open through both sides');
  assert(hits([crib.x+1,base+.50,crib.z-.55],[-1,0,0],targets).length>0,'A neighboring upright is real solid geometry');
  const nearRail=hits([crib.x+1,base+.674,crib.z],[-1,0,0],targets)[0];
  const farRail=hits([crib.x+1,base+.864,crib.z],[-1,0,0],targets)[0];
  assert(nearRail&&farRail);assert(nearRail.point.x>crib.x+.28&&farRail.point.x<crib.x-.28,'The lower long side faces east into the room');
  assert(hits([crib.x+1,base+.024,crib.z-.602],[-1,0,0],targets).length>0,'The caster wheels occupy the low floor region');
  const blue=targets.filter(mesh=>/blue .*fabric|blue cotton bedding/.test(mesh.material.name));assert(blue.length>=2);
  assert(blue.every(mesh=>mesh.material.color.b>mesh.material.color.r));
  assert(parts.includes('soft blue cotton blanket across the empty mattress'));assert(parts.includes('pale fabric covered crib mattress'));
});

check('the curved mobile contains suspended star and cloud geometry attached to the crib',()=>{
  const targets=meshes(mobile.id),parts=targets.flatMap(mesh=>mesh.userData.parts||[]);
  for(const name of ['single pale curved crib mobile arm','soft eight-point yellow hanging star','small rounded white cloth cloud','thin cord above the yellow mobile star','thin cord above the patterned mobile cloud'])assert(parts.includes(name),name);
  assert(parts.filter(name=>name==='tiny blue printed stitch on cloud cloth').length>=36);
  assert.equal(parts.filter(name=>name==='small pale mobile clamp around crib corner').length,2);
  assert.equal(mobile.supportMode,'clamped');assert.equal(mobile.collide,false);
  assert(hits([crib.x+1,base+1.329,crib.z-.079],[-1,0,0],targets).some(hit=>/yellow star/.test(hit.object.material.name)),'The yellow star is visible from the open room side');
  assert(hits([crib.x+1,base+1.194,crib.z-.280],[-1,0,0],targets).some(hit=>/cloth cloud/.test(hit.object.material.name)),'The cloth cloud is visible from the same side');
  assert(mobile.geometryBounds.max[1]>floor+1.48&&mobile.geometryBounds.max[1]<floorPlan.wallTop);
  for(const y of [.624,.671])assert(hits([crib.x+1,base+y,crib.z-.55],[-1,0,0],meshes(crib.id)).length,'Each clamp level has an adjacent slat or rail');
});

check('the conservative crib collision volume encloses its body and stays clear of other furniture',()=>{
  const room=floorPlan.rooms.find(record=>record.id==='family');assert(solid);assert.equal(cribModel.colliders.length,1);
  assert.equal(cribModel.colliders[0].furnishingId,crib.id);assert(!model.colliders.some(c=>c.furnishingId===mobile.id));
  close(crib.geometryBounds.min[1],base);assert(base-floor<=.01,'The caster base uses the existing thin-rug clearance');
  for(const record of [crib,mobile]){
    for(const point of record.footprint)assert(pointInPolygon(...point,room.polygon),`${record.id} remains in the family room`);
    const xs=record.footprint.map(p=>p[0]),zs=record.footprint.map(p=>p[1]),b=record.geometryBounds;
    assert(b.min[0]>=Math.min(...xs)-1e-6&&b.max[0]<=Math.max(...xs)+1e-6&&b.min[2]>=Math.min(...zs)-1e-6&&b.max[2]<=Math.max(...zs)+1e-6,'The footprint contains the actual model');
  }
  const b=crib.geometryBounds;assert(b.min[0]>=solid.minX&&b.max[0]<=solid.maxX&&b.min[2]>=solid.minZ&&b.max[2]<=solid.maxZ&&b.max[1]<=solid.maxY);
  for(const year of [1981,1987]){
    model.setEra(year);const active=model.colliders.filter(c=>c.enabled&&c.roomId==='family');
    for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++)assert(!overlap(active[i],active[j]),`${year}: ${active[i].furnishingId} overlaps ${active[j].furnishingId}`);
    assert.equal(solid.enabled,year===1981);
  }
});

function roomRoute(radius){
  const interior=buildInterior(THREE,site,floorPlan),all=model.colliders.concat(interior.colliders).filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85);
  const step=.02,x0=-5,z0=-11.32,nx=Math.round((1.12-x0)/step)+1,nz=Math.round((-6.8-z0)/step)+1;
  const blocked=(x,z)=>all.some(c=>x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
  const start=[.9,-7.6],end=[-4.55,-10.25],index=(x,z)=>Math.round((z-z0)/step)*nx+Math.round((x-x0)/step),source=index(...start),target=index(...end),seen=new Uint8Array(nx*nz),queue=[source];seen[source]=1;
  assert(!blocked(...start)&&!blocked(...end),'Hall and kitchen route endpoints are clear');
  for(let k=0;k<queue.length;k++){
    const n=queue[k];if(n===target)return true;const ix=n%nx,iz=(n-ix)/nx;
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=ix+dx,z=iz+dz;if(x<0||z<0||x>=nx||z>=nz)continue;const j=z*nx+x;
      if(!seen[j]&&!blocked(x0+x*step,z0+z*step)){seen[j]=1;queue.push(j);}}
  }
  return false;
}
check('both room arrangements preserve the hall-to-kitchen route for the avatar and a 70 cm probe',()=>{
  for(const year of [1981,1987]){model.setEra(year);for(const radius of [.22,.35]){const reached=roomRoute(radius);routes.push({year,diameter:radius*2,reached});assert(reached,`${year}: failed ${radius*2} m route`);}}
});

check('era, comparison and aerial cutaway changes preserve the new resources and collision state',()=>{
  const records=[...cribModel.items],collider=cribModel.colliders[0],resources=cribModel.group.children.map(mesh=>[mesh,mesh.geometry,mesh.material]);
  for(const year of [1981,1987,1981,1987,1981]){
    cribModel.setEra(year);model.setEra(year);model.setVisible(true);model.setCutaway(true);
    for(const id of early)assert(meshes(id).every(mesh=>visible(mesh)===(year===1981)),'Aerial cutaway retains the appropriate crib inventory');
    for(const id of later.filter(id=>id.startsWith('family-drawing-')))assert(meshes(id).every(mesh=>!visible(mesh)),'Aerial cutaway hides the wall art with its wall skin');
    cribModel.setVisible(false);assert(cribModel.group.children.every(mesh=>!visible(mesh)));assert.equal(collider.enabled,false);
    cribModel.setVisible(true);assert.equal(collider.enabled,year===1981);
    for(const id of early)assert(meshes(id,cribModel.group).every(mesh=>visible(mesh)===(year===1981)));
    model.setCutaway(false);model.setVisible(false);assert(meshes(crib.id).every(mesh=>!visible(mesh)));assert.equal(solid.enabled,false);model.setVisible(true);
  }
  resources.forEach(([mesh,geometry,material],i)=>{assert.equal(cribModel.group.children[i],mesh);assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);});
  records.forEach((record,i)=>assert.equal(cribModel.items[i],record));assert.equal(cribModel.colliders[0],collider);
});

check('the room description matches the selected arrangement instead of naming hidden furnishings',()=>{
  model.setEra(1981);const earlyText=model.getRoomSummary('family');assert.match(earlyText,/natural wooden crib/);assert.match(earlyText,/large brass urn lamp/);assert.doesNotMatch(earlyText,/green chair|telephone|drawings/);
  model.setEra(1987);const lateText=model.getRoomSummary('family');assert.match(lateText,/green chair/);assert.match(lateText,/telephone/);assert.doesNotMatch(lateText,/natural wooden crib/);
});

console.log(JSON.stringify({checks:checks.length,earlyIds:early,laterIds:later,sharedIds:shared,cribBounds:crib.geometryBounds,mobileBounds:mobile.geometryBounds,cribCollider:solid,routes,nativeWebGLVerified:false},null,2));
