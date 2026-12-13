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

check('the child closet starts fully open while the other closets start closed',()=>{
  assert.deepEqual(doors.map(d=>d.roomId),['child-closet','office-closet','upper-closet']);
  assert.deepEqual(doors.map(d=>d.colliders.length),[4,4,1]);
  assert(interior.closet&&interior.bedroomCloset,'Existing hall and parents closet controls remain');
  for(const door of doors){
    const child=door.roomId==='child-closet';
    assert.equal(door.getState().open,child);assert.equal(door.getState().phase,child?1:0);
    if(child){
      assert(door.colliders.every(c=>c.enabled===false),'The default open child closet cannot retain a solid doorway');
      assert(!blocked(...door.getState().center),'The child can enter the closet immediately after startup');
    }
    // The closed form remains a real barrier when manually selected.
    door.setOpen(false);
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
    if(child)door.setOpen(true);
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

check('a folded or moving leaf cannot grab an overlapping visitor or obstruct their exit',()=>{
  const all=[...interior.colliders,...furnishings.colliders];
  for(const year of [1981,1987])for(const door of doors){
    furnishings.setEra(year);door.setOpen(false);
    const outside=at(door,1.0),inside=at(door,-.20);
    door.interactives[0].activate(outside);door.update(outside,.12);
    assert(door.getState().phase>0&&door.getState().phase<1);
    assert(door.colliders.every(c=>c.enabled===false),'Moving panels must not push or trap the visitor');
    door.update(outside,1);
    // Exercise points inside the old leaf AABBs, where the original bug pinned
    // a visitor against the jamb despite the center of the opening being free.
    for(const leaf of door.colliders){
      const overlap={x:(leaf.minX+leaf.maxX)/2,z:(leaf.minZ+leaf.maxZ)/2};
      assert(!blocked(overlap.x,overlap.z,door.colliders),'An open leaf regained collision at its own location');
    }
    const exit=at(door,.70);
    for(let i=0;i<=36;i++){
      const t=i/36,p={x:inside.x+(exit.x-inside.x)*t,z:inside.z+(exit.z-inside.z)*t};
      door.update(p,1/60);
      assert(!blocked(p.x,p.z,all),`${year} ${door.roomId}: the visitor cannot leave through the open aperture`);
    }
    door.setOpen(false);system.ensureExit(inside);
    assert(door.colliders.every(c=>c.enabled===false),'Recovery from inside a closet must release every folded panel');
    assert(!blocked(inside.x,inside.z,all));
    door.setOpen(false);assert(door.colliders.every(c=>c.enabled===true),'Closed closet barriers remain solid');
  }
});

check('hall and parents closet leaves also release visitors while preserving closed barriers',()=>{
  for(const [door,normal]of [[interior.closet,[0,1]],[interior.bedroomCloset,[1,0]]]){
    door.setOpen(false);
    const c=door.collider,center={x:(c.minX+c.maxX)/2,z:(c.minZ+c.maxZ)/2};
    const outside={x:center.x+normal[0],z:center.z+normal[1]},inside={x:center.x-normal[0]*.25,z:center.z-normal[1]*.25};
    assert(door.occupied(inside),'The escape fixture must actually be inside this closet');
    const closedRotation=door.door.rotation.y;
    for(const dt of [-4,NaN,Infinity]){door.update(outside,dt);assert.equal(door.door.rotation.y,closedRotation);assert(c.enabled);}
    door.interactives[0].activate(outside);door.update(outside,.12);
    assert.equal(c.enabled,false,'A moving legacy closet leaf is still solid');
    door.setOpen(true);
    assert(!blocked((c.minX+c.maxX)/2,(c.minZ+c.maxZ)/2,[c]),'An open legacy leaf can capture a visitor');
    assert.equal(typeof door.interactives[0].activate(inside),'string');
    assert.equal(door.interactives[0].getPrompt(),'Close closet','A visitor inside must not be able to close the door on themselves');
    door.setOpen(false);assert(c.enabled);
    door.update(inside,.02);assert.equal(c.enabled,false,'An inside visitor must be released on the next valid update');
    door.update(inside,1);assert.equal(c.enabled,false);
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
