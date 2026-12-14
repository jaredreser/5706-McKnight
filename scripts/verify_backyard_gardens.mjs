#!/usr/bin/env node
// Focused production-model checks for the historical gardens and toddler cycle.
// The separate play verification owns climbing and swing interaction behavior.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildHouse} from '../dist/js/house.js';
import {samplePropertyMask} from '../dist/js/property-color.js';

const backyard=buildBackyardMemories(THREE,site),materials={};
for(const name of ['roof','brick','trim','siding','glass','dark','concrete','metal','wood','screen'])materials[name]=new THREE.MeshStandardMaterial();
const house=buildHouse(THREE,site,materials);
const garden=backyard.group.getObjectByName('Backyard roses and low brick flower beds by era');
assert(garden,'The integrated garden group must exist.');
const gardenItems=backyard.items.filter(item=>garden.children.some(mesh=>mesh.userData.furnishingIds?.includes(item.id)));
const cycle=backyard.items.find(item=>item.id==='toddler-four-wheel-cycle');
assert(cycle,'The integrated toddler cycle must exist.');
const gardenIds=new Set(gardenItems.map(item=>item.id)),newIds=new Set([...gardenIds,cycle.id]);
const meshes=[];backyard.group.traverse(mesh=>{if(mesh.isMesh&&mesh.userData.furnishingIds?.some(id=>newIds.has(id)))meshes.push(mesh);});
const shown=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
const boxOf=item=>new THREE.Box3(new THREE.Vector3(...item.geometryBounds.min),new THREE.Vector3(...item.geometryBounds.max));
const distance=(a,b)=>Math.hypot(Math.max(0,a.min.x-b.max.x,b.min.x-a.max.x),Math.max(0,a.min.y-b.max.y,b.min.y-a.max.y),Math.max(0,a.min.z-b.max.z,b.min.z-a.max.z));
const overlaps=(a,b)=>a.min.x<b.max.x-1e-6&&a.max.x>b.min.x+1e-6&&a.min.y<b.max.y-1e-6&&a.max.y>b.min.y+1e-6&&a.min.z<b.max.z-1e-6&&a.max.z>b.min.z+1e-6;
function triangles(root,predicate=()=>true){
  root.updateMatrixWorld(true);const result=[],point=new THREE.Vector3();
  root.traverse(mesh=>{
    if(!mesh.isMesh||!predicate(mesh))return;
    const p=mesh.geometry.attributes.position,index=mesh.geometry.index,count=index?.count??p.count;
    for(let i=0;i<count;i+=3){
      const bounds=new THREE.Box3();
      for(let k=0;k<3;k++)bounds.expandByPoint(point.fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld));
      result.push({bounds,mesh});
    }
  });return result;
}
function resourceSignature(){
  const hash=createHash('sha256');
  for(const mesh of meshes){
    for(const attribute of Object.values(mesh.geometry.attributes))hash.update(new Uint8Array(attribute.array.buffer,attribute.array.byteOffset,attribute.array.byteLength));
    hash.update(JSON.stringify(mesh.matrixWorld.elements));
  }
  return hash.digest('hex');
}
let passed=0;const metrics={};
function check(name,fn){fn();passed++;console.log(`PASS ${name}`);}

check('unique IDs, finite in-property geometry, grounding and nonblocking additions',()=>{
  assert.equal(new Set(backyard.items.map(item=>item.id)).size,backyard.items.length);
  assert(!backyard.items.some(item=>/^backyard-rose-\d+$/.test(item.id)),'The superseded inferred rose shrubs must be removed.');
  assert(!backyard.colliders.some(c=>newIds.has(c.itemId??c.furnishingId)),'Gardens and the parked cycle must not add invisible blockers.');
  const point=new THREE.Vector3();backyard.group.updateMatrixWorld(true);
  let vertices=0;
  for(const mesh of meshes){
    assert.equal(mesh.userData.monochrome,false);
    assert.notEqual(mesh.userData.keepColor,true);
    for(const attribute of Object.values(mesh.geometry.attributes))for(const value of attribute.array)assert(Number.isFinite(value));
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
      assert.equal(samplePropertyMask(point,site.lot),0,'New visible geometry must remain on the remembered property.');
      assert(point.y>=site.yardHeight-1e-5,'Garden and cycle geometry must not sink below the lawn.');vertices++;
    }
  }
  assert(Math.abs(cycle.geometryBounds.min[1]-site.yardHeight)<1e-5);
  metrics.checkedVertices=vertices;
});

check('early lawn plants, later brick beds and future absence survive repeated era and visibility changes',()=>{
  const references=meshes.map(mesh=>[mesh,mesh.geometry,mesh.material]);
  const original=resourceSignature();
  const corner=backyard.items.find(item=>item.id==='backyard-corner-garden');
  assert(corner);
  for(const year of [1981,1987,2026,1981,2026,1987,1981]){
    backyard.setVisible(true);backyard.setEra(year);backyard.group.updateMatrixWorld(true);
    for(const item of [...gardenItems,cycle])assert.equal(item.active,item.eras.includes(year),`${item.id} in ${year}`);
    for(const mesh of meshes)assert.equal(shown(mesh),mesh.userData.eras.includes(year));
    assert.equal(corner.active,year===1987,'The triangular brick garden belongs only to the later view.');
    if(year===1981){
      assert(gardenItems.filter(item=>item.active).length>=6,'The early lawn needs separate small rose plants.');
      assert(gardenItems.filter(item=>item.active).every(item=>item.geometryBounds.max[1]-site.yardHeight<.35));
      assert(!garden.children.some(mesh=>shown(mesh)&&/soil|brick/i.test(mesh.material?.name??'')),'The early lawn must have no visible soil beds or brick borders.');
    }
    if(year===1987)assert.equal(gardenItems.filter(item=>item.active&&item.category==='garden').length,2);
    if(year===2026)assert(!garden.children.some(shown));
    backyard.setVisible(false);backyard.setEra(year);
    assert(meshes.every(mesh=>!shown(mesh)),'Switching era must not resurrect hidden outdoor additions.');
    backyard.setVisible(true);backyard.group.updateMatrixWorld(true);
    assert.equal(resourceSignature(),original,'Era changes must not mutate the garden/cycle geometry or transforms.');
    for(const [mesh,geometry,material]of references){assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);}
  }
  metrics.eraSwitches=7;
});

check('the original dense bushes alternate with lighter canes and keep normal size blossoms',()=>{
  const {plants,blooms,earlyPlantCount,laterRoseCount}=backyard.group.userData.roseGardens;
  assert.equal(earlyPlantCount,11);
  assert.equal(laterRoseCount,16);
  for(const [prefix,axis,count] of [['north-','x',11],['garage-','z',5]]){
    const row=plants.filter(p=>p.era===1987&&p.id.startsWith(prefix)).sort((a,b)=>a[axis]-b[axis]);
    assert.equal(row.length,count);
    row.forEach((p,i)=>assert.equal(p.variant,i%2?'full':'open'));
    for(const p of row.filter(p=>p.variant==='full')){
      const {min,max}=p.geometryBounds;
      assert(max[1]-min[1]>1.07&&max[0]-min[0]>.69&&max[2]-min[2]>.82);
    }
  }
  assert.equal(blooms.filter(b=>b.variant==='cupped').length,70);
  assert.equal(blooms.filter(b=>b.variant==='open').length,18);
  assert(blooms.every(b=>b.width>.06&&b.width<.125));
  const petals=garden.children.filter(o=>o.material?.name.includes('Rose blossom petal'));
  assert.equal(new Set(petals.map(o=>o.material.color.getHex())).size,5);
  metrics.maxFlowerWidth=Math.max(...blooms.map(b=>b.width));
});

check('both garage-door sweep and the existing landing remain clear of real garden geometry',()=>{
  const door=site.garage.sideDoor,leaf=house.group.getObjectByName('house-garageSideDoor');assert(leaf);
  const gap=backyard.group.userData.roseGardens.garageEastBed.doorGap;
  assert(gap.z0<door.z-(door.width+.20)/2&&gap.z1>door.z+(door.width+.20)/2);
  let minimum=Infinity;
  for(const year of [1981,1987]){
    backyard.setEra(year);house.setEra(year);house.setDoorsOpen(false);
    const planted=triangles(garden,shown);
    for(let phase=0;phase<=200;phase++){
      if(phase)house.updateDoors({x:door.x,z:door.z},.55/200);
      house.group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(leaf,true);
      for(const part of planted){
        assert(!overlaps(bounds,part.bounds),`${year}: garden overlaps the garage door at opening sample ${phase}.`);
        minimum=Math.min(minimum,distance(bounds,part.bounds));
      }
    }
    const landing=new THREE.Box3(new THREE.Vector3(door.x,site.yardHeight,door.z-(door.width+.20)/2),
      new THREE.Vector3(door.x+door.landingDepth+door.stepDepth,site.garage.wallY+.01,door.z+(door.width+.20)/2));
    for(const part of planted)assert(!overlaps(landing,part.bounds),'The existing landing and steps need an unplanted gap.');
  }
  assert(minimum>.02,'The moving door needs a visible physical margin.');
  metrics.doorSweepSamples=402;metrics.minimumDoorGardenGap=minimum;
});

check('the open garage service entrance retains a full walking approach in both childhood years',()=>{
  const door=site.garage.sideDoor,radius=.22,bodyHeight=1.50;
  let minimum=Infinity;
  for(const year of [1981,1987]){
    backyard.setEra(year);house.setEra(year);house.setDoorsOpen(true);
    const planted=triangles(garden,shown),colliders=[...house.colliders,...backyard.colliders];
    for(let i=0;i<=160;i++){
      const x=door.x-.35+2.50*i/160,z=door.z,floor=surfaceHeight(x,z);
      assert(!colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.055&&(c.minY??-Infinity)<floor+bodyHeight&&
        x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius),`${year}: service entrance blocked at ${x}.`);
      const body=new THREE.Box3(new THREE.Vector3(x-radius,floor+.005,z-radius),new THREE.Vector3(x+radius,floor+bodyHeight,z+radius));
      for(const part of planted){assert(!overlaps(body,part.bounds),'Plants must leave physical walking space, despite having no colliders.');minimum=Math.min(minimum,distance(body,part.bounds));}
    }
  }
  metrics.walkSamples=322;metrics.minimumWalkingGardenGap=minimum;
});

check('the parked cycle stays clear of the house, equipment and plantings in both childhood layouts',()=>{
  const bounds=boxOf(cycle),building=triangles(house.group);
  let minimum=Infinity,nearest='';
  for(const part of building)assert(!overlaps(bounds,part.bounds),'Cycle intersects actual house or garage geometry.');
  for(const year of [1981,1987]){
    backyard.setEra(year);backyard.group.updateMatrixWorld(true);
    for(const item of backyard.items){
      if(!item.active||item.id===cycle.id)continue;
      const other=boxOf(item),gap=distance(bounds,other);
      assert(!overlaps(bounds,other),`${year}: the cycle overlaps ${item.id}.`);
      if(gap<minimum){minimum=gap;nearest=item.id;}
    }
  }
  metrics.cycleBounds=cycle.geometryBounds;metrics.nearestCycleObject=nearest;metrics.minimumCycleObjectGap=minimum;
});

console.log(JSON.stringify({passed,metrics}));
