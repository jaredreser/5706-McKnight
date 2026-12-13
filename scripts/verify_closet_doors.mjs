import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';

const interior=buildInterior(THREE,site,floorPlan),furnishings=buildFurnishings(THREE,site,floorPlan);
const system=interior.closetDoors,doors=system.doors,floor=floorPlan.floorY;
const group=new THREE.Group();group.add(interior.group,furnishings.group);group.updateMatrixWorld(true);
const checks=[],check=(name,fn)=>{fn();checks.push(name);console.log('PASS '+name);};
const blocked=(x,z,colliders=interior.colliders)=>colliders.some(c=>c.enabled!==false&&c.maxY>floor+.06&&c.minY<floor+1.85&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22);
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);
const ray=new THREE.Raycaster();
const at=(door,outward,along=0)=>{
  const {center,normal}=door.getState();
  return {x:center[0]+normal[0]*outward+normal[1]*along,z:center[1]+normal[1]*outward-normal[0]*along};
};

check('three missing closets start closed with real paneled geometry and stable solid leaves',()=>{
  assert.deepEqual(doors.map(d=>d.roomId),['child-closet','office-closet','upper-closet']);
  assert.deepEqual(doors.map(d=>d.colliders.length),[4,4,1]);
  assert(interior.closet&&interior.bedroomCloset,'Existing hall and parents closet controls remain');
  for(const door of doors){
    assert.equal(door.getState().open,false);assert.equal(door.getState().phase,0);
    const {center,normal}=door.getState();assert(blocked(...center));
    const offsets=door.kind==='folding'?[-.44,-.15,.15,.44]:[-.23,0,.23];
    for(const offset of offsets){
      const p=at(door,.70,offset);ray.set(new THREE.Vector3(p.x,floor+1.10,p.z),new THREE.Vector3(-normal[0],0,-normal[1]));
      assert(ray.intersectObject(door.group,true).some(hit=>hit.distance<.85),'The closed aperture has an invisible leaf');
    }
    door.group.traverse(object=>{
      assert(object.matrixWorld.elements.every(Number.isFinite));
      if(object.isMesh)for(const attribute of Object.values(object.geometry.attributes))assert([...attribute.array].every(Number.isFinite));
    });
  }
});

check('open doors clear the avatar path and stay clear of the actual closet belongings',()=>{
  const identities=doors.flatMap(d=>d.colliders);
  for(const year of [1981,1987]){
    furnishings.setEra(year);system.setAllOpen(true);group.updateMatrixWorld(true);
    for(const door of doors){
      for(const outward of [-.26,-.12,0,.12,.30,.52]){
        const p=at(door,outward);
        assert(!blocked(p.x,p.z,[...interior.colliders,...furnishings.colliders]),`${year}: ${door.roomId} blocks its central walking path at ${outward}`);
      }
      const {normal}=door.getState(),p=at(door,.70);
      ray.set(new THREE.Vector3(p.x,floor+1.10,p.z),new THREE.Vector3(-normal[0],0,-normal[1]));
      assert(!ray.intersectObject(door.group,true).some(hit=>hit.distance<1.1),'Open door still fills the opening');
      for(const collider of door.colliders)for(const item of furnishings.items.filter(i=>i.active&&i.roomId===door.roomId)){
        const {min,max}=item.geometryBounds;
        const overlaps=collider.maxX>min[0]&&collider.minX<max[0]&&collider.maxZ>min[2]&&collider.minZ<max[2]&&collider.maxY>min[1]&&collider.minY<max[1];
        assert(!overlaps,`${door.roomId} open leaf intersects ${item.id}`);
      }
    }
  }
  assert.deepEqual(doors.flatMap(d=>d.colliders),identities,'Era changes should not replace collider objects');
});

check('controls animate both directions and prevent closing onto a visitor',()=>{
  for(const door of doors){
    const outside=at(door,1.0),inside=at(door,-.25),target=door.interactives[0];
    door.setOpen(false);target.activate(outside);door.update(outside,.20);
    assert(door.getState().phase>0&&door.getState().phase<1,'Door did not animate after activation');
    door.update(outside,1);near(door.getState().phase,1);
    const message=target.activate(inside);assert.equal(typeof message,'string');assert(door.getState().open,'A visitor inside can be trapped');
    target.activate(outside);door.update(outside,.15);assert(door.getState().phase<1);
    door.update(inside,.04);assert(door.getState().open,'A closing leaf did not reverse for the visitor');
    door.update(inside,1);near(door.getState().phase,1);
    target.activate(outside);door.update(outside,1);near(door.getState().phase,0);assert(!door.getState().open);
    system.ensureExit(inside);assert(door.getState().open);near(door.getState().phase,1);
  }
});

check('folding pulls move to their jambs and leave the central clothes interaction usable',()=>{
  for(const door of doors.filter(d=>d.kind==='folding')){
    door.setOpen(false);const closed=door.interactives.map(t=>[t.x,t.z,t.range]);
    door.setOpen(true);const open=door.interactives.map(t=>[t.x,t.z,t.range]);
    assert(open.every((p,i)=>Math.hypot(p[0]-closed[i][0],p[1]-closed[i][1])>.20));
    const centerView=at(door,.745);
    assert(door.interactives.every(t=>Math.hypot(t.x-centerView.x,t.z-centerView.z)>t.range));
    for(const pull of door.interactives){
      const {normal}=door.getState(),p={x:pull.x+normal[0]*.40,z:pull.z+normal[1]*.40};
      assert(Math.hypot(p.x-pull.x,p.z-pull.z)<pull.range);
      assert(!door.occupied(p),'The open pull cannot be approached from a safe closing point');
    }
  }
});

console.log(JSON.stringify({passed:true,checks:checks.length,doors:system.getState(),scope:'Actual Three.js geometry and controller checks; no WebGL rendering claim'},null,2));
process.exit(0);
