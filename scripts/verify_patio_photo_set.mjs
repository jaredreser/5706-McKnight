#!/usr/bin/env node
// Inspect the actual batched patio cushions, tuft support and unchanged routes.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildHouse} from '../dist/js/house.js';

const model=buildBackyardMemories(THREE,site),house=buildHouse(THREE,site,{});
const meta=model.group.userData.patioPhotoSet,results=[];
const allMeshes=[];model.group.traverse(o=>{if(o.isMesh)allMeshes.push(o);});
const records=new Map(model.items.map(i=>[i.id,i]));
const oldIds=['backyard-patio-table',...Array.from({length:4},(_,i)=>`backyard-patio-chair-${i+1}`)];
const batches=id=>allMeshes.filter(m=>m.userData.furnishingIds.includes(id));
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
function check(name,fn){fn();results.push(name);console.log(`PASS ${name}`);}
function close(a,b,tolerance=1e-6){assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);}
const clothMeshes=allMeshes.filter(m=>m.material.name==='1987 patio light gray cushion fabric');
const buttonMeshes=allMeshes.filter(m=>m.material.name==='1987 patio cushion muted rose tuft button');
model.group.updateMatrixWorld(true);
function cushionFrame(record,cushion){
  const chair=new THREE.Matrix4().compose(new THREE.Vector3(record.x,site.yardHeight+record.bottom,record.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),record.yaw),new THREE.Vector3(1,1,1));
  return chair.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...cushion.position),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),cushion.rotationX),new THREE.Vector3(1,1,1)));
}
function localSurface(meshes,matrix,x,y,side){
  const origin=new THREE.Vector3(x,y,side*.20).applyMatrix4(matrix),direction=new THREE.Vector3(0,0,-side).transformDirection(matrix);
  const hit=new THREE.Raycaster(origin,direction,0,.40).intersectObjects(meshes)[0];
  assert(hit,`Missing actual cushion surface at ${x}, ${y}`);return hit.point.clone().applyMatrix4(matrix.clone().invert());
}

check('photo set keeps the table anchor and separates seven new objects from the earlier set',()=>{
  assert.equal(meta.sourcePhoto,'IMG_0053.jpeg');assert.deepEqual(meta.center,{x:-.8,z:-13.65});assert.equal(meta.itemIds.length,7);
  for(const id of meta.itemIds){const i=records.get(id);assert(i);assert.deepEqual(i.eras,[1987]);assert.deepEqual(i.sourcePhotos,['IMG_0053.jpeg']);}
  for(const id of oldIds)assert.deepEqual(records.get(id).eras,[1981]);
  assert.deepEqual(records.get('backyard-green-folding-chair').eras,[1981,1987]);
  const table=records.get('backyard-blue-patio-table-1987');close(table.geometryBounds.max[0]-table.geometryBounds.min[0],1.258,1e-5);
});

check('each backrest has four real buttons in one square, anchored in four depressed cloth tufts',()=>{
  assert.equal(meta.clarificationPhoto,'IMG_0053(1).jpeg');assert.equal(meta.cushionDetails.length,4);
  const parts=buttonMeshes.flatMap(m=>m.userData.parts);assert.equal(parts.length,16);assert.equal(new Set(parts).size,16);
  assert(allMeshes.every(m=>!m.userData.parts.some(p=>/printed.*grid|four dots|Four-dot|central.*button/i.test(p))));
  assert(allMeshes.every(m=>!/cushion.*(dots|grid)/i.test(m.material.name)));
  for(const chair of meta.cushionDetails){
    const record=records.get(chair.id),back=chair.back,matrix=cushionFrame(record,back);
    assert.equal(chair.printedPattern,false);assert.equal(record.cushionDetails.back.buttonCount,4);assert.equal(chair.seat.buttonCount,0);
    assert.equal(back.buttons.length,4);assert.equal(parts.filter(p=>p.endsWith(chair.id)).length,4);
    const xs=[...new Set(back.buttons.map(b=>b.x))].sort((a,b)=>a-b),ys=[...new Set(back.buttons.map(b=>b.y))].sort((a,b)=>a-b);
    assert.equal(xs.length,2);assert.equal(ys.length,2);close(xs[1]-xs[0],ys[1]-ys[0]);close(xs[1]-xs[0],.210);
    for(const button of back.buttons){
      assert(parts.includes(button.partName));
      const cloth=localSurface(clothMeshes,matrix,button.x,button.y,-1),crown=localSurface(buttonMeshes,matrix,button.x,button.y,-1),stem=localSurface(buttonMeshes,matrix,button.x,button.y,1);
      close(cloth.z,button.clothZ,3e-6);close(crown.z,button.crownZ,3e-6);close(stem.z,button.stemZ,3e-6);
      assert(cloth.z-crown.z>.007&&cloth.z-crown.z<.010,'The button crown must rise above the cloth');
      assert(stem.z-cloth.z>.0005&&stem.z-cloth.z<.002,'The real button stem must enter the cloth');
      const beside=localSurface(clothMeshes,matrix,button.x-Math.sign(button.x)*.060,button.y,-1);
      assert(cloth.z-beside.z>.014,'The tuft must pull the real cushion inward');
    }
    const ray=new THREE.Raycaster(new THREE.Vector3(0,0,-.20).applyMatrix4(matrix),new THREE.Vector3(0,0,1).transformDirection(matrix),0,.40);
    assert.equal(ray.intersectObjects(buttonMeshes).length,0,'There must be no fifth central button');
  }
  for(const mesh of buttonMeshes){assert.deepEqual(mesh.userData.eras,[1987]);assert.equal(mesh.material.userData.keepColor,true);}
});

check('plump backs and seats become thicker inside the unchanged blue frame and footprint',()=>{
  for(const chair of meta.cushionDetails){
    const record=records.get(chair.id),bounds=record.geometryBounds,sideways=Math.abs(Math.sin(record.yaw))>.5;
    close(bounds.max[0]-bounds.min[0],sideways?.62055258:.59899998,1e-5);
    close(bounds.max[2]-bounds.min[2],sideways?.59899998:.62055258,1e-5);
    close(bounds.max[1]-bounds.min[1],1.03133309,1e-5);
    for(const [key,expected]of [['back',.120],['seat',.112]]){
      const cushion=chair[key],matrix=cushionFrame(record,cushion),front=localSurface(clothMeshes,matrix,0,0,1),back=localSurface(clothMeshes,matrix,0,0,-1);
      close(front.z-back.z,expected,1e-4);
      const edge=localSurface(clothMeshes,matrix,.220,0,1);assert(front.z-edge.z>.012,'The cushion needs a rounded, inflated surface');
      for(let axis=0;axis<3;axis++){assert(cushion.geometryBounds.min[axis]>=bounds.min[axis]-1e-6);assert(cushion.geometryBounds.max[axis]<=bounds.max[axis]+1e-6);}
    }
    assert.equal(record.walkThrough,true);assert.equal(record.collide,false);
    assert(!model.colliders.some(c=>c.itemId===chair.id),'Patio chairs must allow the user to pass through');
  }
});

check('table is circular transparent glass with a true pole opening and a supported planter',()=>{
  const glass=allMeshes.filter(m=>m.material.name==='1987 patio clear circular glass tabletop');assert(glass.length);
  for(const mesh of glass){assert(mesh.material.transparent);assert(mesh.material.opacity<.6);}
  model.group.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(new THREE.Vector3(-.50,1.5,-13.65),new THREE.Vector3(0,-1,0));
  const hit=ray.intersectObjects(glass,true)[0];assert(hit);close(hit.point.y,site.yardHeight+.755);
  ray.set(new THREE.Vector3(-.8,1.5,-13.65),new THREE.Vector3(0,-1,0));assert.equal(ray.intersectObjects(glass,true).length,0,'Glass cannot fill the umbrella opening');
  const pot=records.get('backyard-umbrella-planter-1987');close(pot.geometryBounds.min[1],site.yardHeight+.755);assert.equal(pot.supportId,'backyard-blue-patio-table-1987');
  close(pot.x,-.8);close(pot.z,-13.65);assert(pot.planter.innerDiameter>.040);
});

check('umbrella trim clears an adult and only its real narrow pole collides',()=>{
  const meshes=allMeshes.filter(m=>/^1987 patio (blue umbrella cloth|alternating blue umbrella cloth|white umbrella piping)$/.test(m.material.name));assert(meshes.length>=3);
  let lowest=Infinity;for(const mesh of meshes){const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i++)lowest=Math.min(lowest,a.getY(i));}
  assert(lowest>site.yardHeight+1.85,`Low umbrella trim at ${lowest}`);
  const colliders=model.colliders.filter(c=>c.itemId==='backyard-blue-patio-umbrella-1987');assert.equal(colliders.length,1);close(colliders[0].maxX-colliders[0].minX,.052);close(colliders[0].maxZ-colliders[0].minZ,.052);
  const frame=allMeshes.filter(m=>m.material.name==='1987 patio saturated blue enamel frame');assert(frame.length);for(const mesh of frame){const c=mesh.material.color;assert(c.b>c.r*2&&c.g>c.r);assert.equal(mesh.material.userData.keepColor,true);}
});

check('the hanging fern occupies the southeast patio corner beside the small window',()=>{
  const fern=model.group.userData.patioGardenDetails.fern,record=records.get(fern.id),east=site.house.eastWing.x0+(site.house.wallInset??.34),south=site.house.main.z0+(site.house.wallInset??.34);
  close(fern.basketCenter[0],east-.525);close(fern.basketCenter[2],south-.55);close(fern.basketCenter[1],2.20);
  const bounds=record.geometryBounds;assert(bounds.max[0]<east&&bounds.max[2]<south,'Fern geometry must clear both brick wall faces');
  assert(bounds.min[0]>east-1.15&&bounds.min[2]>south-1.12,'The fern must remain in the southeast corner');
  assert(!model.colliders.some(c=>c.itemId===fern.id),'The hanging fern must not obstruct walking');
});

check('the 1981 wheelbarrow is centered lengthwise on the east wall and clears the patio furniture',()=>{
  const wall=house.colliders.find(c=>c.name==='east courtyard return pier');
  const barrow=records.get('wheelbarrow-geranium-planter');
  const {min,max}=barrow.geometryBounds;
  close((min[2]+max[2])/2,(wall.minZ+wall.maxZ)/2,.001);
  close(barrow.yaw,0);close(min[1],site.yardHeight);
  assert(wall.minX-max[0]>.04&&wall.minX-max[0]<.10,'Leave a small gap beside the brick');
  for(const id of [...oldIds,'backyard-yellow-booster-1981','backyard-green-folding-chair','backyard-flower-pot']){
    const b=records.get(id).geometryBounds;
    assert(b.max[0]<min[0]||b.min[0]>max[0]||b.max[2]<min[2]||b.min[2]>max[2],id);
  }
  assert.deepEqual(barrow.eras,[1981]);
  assert(!model.colliders.some(c=>c.itemId===barrow.id));
});

check('the new set stays inside the courtyard and clear of existing green chair and rear planters',()=>{
  const buildings=[site.house.main,site.house.westWing,site.house.eastWing,site.garage];
  for(const id of meta.itemIds){const {min,max}=records.get(id).geometryBounds;
    for(const b of buildings)assert(max[0]<b.x0||min[0]>b.x1||max[2]<b.z0||min[2]>b.z1,`${id} overlaps a building roof`);
    assert(min[0]>site.lot.x0&&max[0]<site.lot.x1&&min[2]>site.lot.z0&&max[2]<site.lot.z1);
  }
  const solidIds=meta.itemIds.filter(id=>id.includes('chair')||id.includes('table'));
  for(const id of solidIds)for(const otherId of ['backyard-green-folding-chair','backyard-raised-planter','backyard-flower-pot']){
    const a=records.get(id).geometryBounds,b=records.get(otherId).geometryBounds;
    assert(a.max[0]<=b.min[0]||a.min[0]>=b.max[0]||a.max[2]<=b.min[2]||a.min[2]>=b.max[2],`${id} intersects ${otherId}`);
  }
});

check('era and comparison changes switch both furniture and collisions without allocation',()=>{
  const references=allMeshes.map(m=>[m,m.geometry,m.material]),colliders=[...model.colliders];
  for(const year of [1981,1987,1981,1987]){
    model.setEra(year);for(const id of [...oldIds,...meta.itemIds,'wheelbarrow-geranium-planter']){
      const on=records.get(id).eras.includes(year);assert.equal(records.get(id).active,on);for(const mesh of batches(id))assert.equal(visible(mesh),on);
      for(const collider of model.colliders.filter(c=>c.itemId===id))assert.equal(collider.enabled,on);
      if(records.get(id).walkThrough)assert(!model.colliders.some(c=>c.itemId===id));
    }
    allMeshes.forEach((m,i)=>{assert.equal(m,references[i][0]);assert.equal(m.geometry,references[i][1]);assert.equal(m.material,references[i][2]);});model.colliders.forEach((c,i)=>assert.equal(c,colliders[i]));
  }
  model.setVisible(false);assert(model.colliders.every(c=>!c.enabled));assert(allMeshes.every(m=>!visible(m)));model.setVisible(true);
});

check('a 44 cm visitor reaches both rear door landings and every patio chair in both eras',()=>{
  house.setDoorsOpen(true);
  const x0=-8.6,x1=2.0,z0=-16.2,z1=-11.45,step=.08,radius=.22,nx=Math.floor((x1-x0)/step)+1,nz=Math.floor((z1-z0)/step)+1;
  const point=index=>[x0+(index%nx)*step,z0+Math.floor(index/nx)*step];
  for(const year of [1981,1987]){
    model.setEra(year);const colliders=[...house.colliders,...model.colliders].filter(c=>c.enabled!==false),valid=new Uint8Array(nx*nz),seen=new Uint8Array(nx*nz),queue=[];
    for(let i=0;i<valid.length;i++){
      const [x,z]=point(i),floor=surfaceHeight(x,z);valid[i]=!colliders.some(c=>(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
    }
    const start=Math.round((-15.9-z0)/step)*nx+Math.round((-2.6-x0)/step);assert(valid[start]);seen[start]=1;queue.push(start);
    for(let k=0;k<queue.length;k++){const i=queue[k],x=i%nx,z=Math.floor(i/nx),next=[];if(x)next.push(i-1);if(x<nx-1)next.push(i+1);if(z)next.push(i-nx);if(z<nz-1)next.push(i+nx);for(const n of next)if(valid[n]&&!seen[n]){seen[n]=1;queue.push(n);}}
    for(const [name,door]of [['kitchen',site.house.exteriorOpenings.kitchenDoor],['utility',site.house.exteriorOpenings.utilityDoor]]){
      const target=[door.x+door.normal[0]*.32,door.z+door.normal[2]*.32];assert(queue.some(i=>{const p=point(i);return Math.hypot(p[0]-target[0],p[1]-target[1])<.14;}),`${year}: ${name} landing unreachable`);
    }
    const chairIds=year===1981?oldIds.slice(1):meta.itemIds.filter(id=>id.includes('chair'));
    for(const id of chairIds){const {min,max}=records.get(id).geometryBounds;assert(queue.some(i=>{const [x,z]=point(i);return Math.hypot(Math.max(min[0]-x,0,x-max[0]),Math.max(min[2]-z,0,z-max[2]))<.42;}),`${year}: ${id} has no side approach`);}
  }
  model.setEra(1987);
});

console.log(`Verified ${results.length} patio photo groups.`);
