// Geometry and interaction checks for the actual miniature racing set.
// No browser or WebGL is claimed by this model-level check.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {racingLanePoint} from '../dist/js/bedroom-racing-set.js';

const model=buildFurnishings(THREE,site,floorPlan),table=model.items.find(item=>item.id==='child-table');
const control=model.interactives.find(item=>item.id==='child-racing-control');
assert(control,'The actual furnishings expose the racing controller');
const results=[];
const check=(name,fn)=>{fn();results.push(name);console.log(`PASS ${name}`);};
const close=(a,b,tolerance=1e-5)=>assert(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);
const bounds=item=>({x0:Math.min(...item.footprint.map(p=>p[0])),x1:Math.max(...item.footprint.map(p=>p[0])),z0:Math.min(...item.footprint.map(p=>p[1])),z1:Math.max(...item.footprint.map(p=>p[1]))});
const support=bounds(table);
const raceIds=['child-slot-car-racing-set','child-racing-controller','child-racing-controller-cord'];
const raceMeshes=[];model.group.traverse(object=>{if(object.isMesh&&object.userData.furnishingIds?.some(id=>raceIds.includes(id)))raceMeshes.push(object);});
const visible=object=>{for(let n=object;n;n=n.parent)if(!n.visible)return false;return true;};

check('racing set, controller, lead and comic remain supported by the original table',()=>{
  for(const id of [...raceIds,'child-table-comic']){
    const item=model.items.find(item=>item.id===id);assert(item,`Missing ${id}`);
    const b=item.geometryBounds;
    assert(b.min[0]>=support.x0-.0001&&b.max[0]<=support.x1+.0001,`${id} overhangs the table east/west`);
    assert(b.min[2]>=support.z0-.0001&&b.max[2]<=support.z1+.0001,`${id} overhangs the table north/south`);
    assert(b.min[1]>=floorPlan.floorY+table.height-.001,`${id} sinks into the tabletop`);
    assert.deepEqual(item.eras,[1986]);
    assert(!model.colliders.some(c=>c.furnishingId===id),`${id} must use the table's existing collision only`);
  }
  // A door-facing diagonal comic can overlap the circuit's bounding box
  // while remaining in its open center gap. Compare the printed rectangle
  // with the actual projected track/controller triangles instead.
  model.group.updateMatrixWorld(true);
  let cover;model.group.traverse(mesh=>{if(mesh.isMesh&&mesh.material.name==='printed comic cover The Time Machine')cover=mesh;});
  assert(cover,'The original Time Machine cover is still present');
  const positions=cover.geometry.attributes.position,uv=cover.geometry.attributes.uv,corners=[],edges=[[],[]];
  for(let i=0;i<positions.count;i++){
    const p=new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(cover.matrixWorld);
    if(!corners.some(q=>q.distanceToSquared(p)<1e-12)){corners.push(p);edges[uv.getY(i)<.5?0:1].push(p);}
  }
  const average=points=>points.reduce((sum,p)=>sum.add(p),new THREE.Vector3()).multiplyScalar(1/points.length);
  const center=average(corners),bottomDirection=average(edges[0]).sub(average(edges[1])).normalize();
  const doorway=floorPlan.walls.find(wall=>wall.openings?.some(opening=>opening.id==='child-entry'));
  const opening=doorway.openings.find(opening=>opening.id==='child-entry'),wallDirection=new THREE.Vector2(doorway.b[0]-doorway.a[0],doorway.b[1]-doorway.a[1]).normalize();
  const door=new THREE.Vector3(doorway.a[0]+wallDirection.x*opening.center,center.y,doorway.a[1]+wallDirection.y*opening.center);
  assert(bottomDirection.dot(door.sub(center).normalize())>.9999,'The printed cover must read upright from the bedroom door');
  const polygon=corners.sort((a,b)=>Math.atan2(a.z-center.z,a.x-center.x)-Math.atan2(b.z-center.z,b.x-center.x));
  function separated(a,b){
    for(const shape of [a,b])for(let i=0;i<shape.length;i++){
      const p=shape[i],q=shape[(i+1)%shape.length],dx=q.x-p.x,dz=q.z-p.z,length=Math.hypot(dx,dz);if(length<1e-9)continue;
      const project=points=>points.map(v=>(-dz*v.x+dx*v.z)/length),pa=project(a),pb=project(b);
      if(Math.min(...pa)-Math.max(...pb)>.005||Math.min(...pb)-Math.max(...pa)>.005)return true;
    }
    return false;
  }
  for(const mesh of raceMeshes){
    const geometry=mesh.geometry,p=geometry.attributes.position,index=geometry.index,count=index?index.count:p.count;
    for(let i=0;i<count;i+=3){
      const triangle=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld));
      assert(separated(polygon,triangle),`The comic intersects or touches ${mesh.material.name}`);
    }
  }
});

check('both lanes close continuously and the crossing clears the lower cars',()=>{
  for(const lane of [-1,1]){
    const a=racingLanePoint(0,lane),b=racingLanePoint(Math.PI*2,lane);
    a.forEach((v,i)=>close(v,b[i]));
    for(let i=0;i<=720;i++)assert(racingLanePoint(i/720*Math.PI*2,lane).every(Number.isFinite));
  }
  const bridge=racingLanePoint(0)[1],under=racingLanePoint(Math.PI)[1];
  assert(bridge-.008>under+.030,'Bridge underside must clear the low car body');
  model.group.updateMatrixWorld(true);
  const track=model.items.find(item=>item.id===raceIds[0]),ray=new THREE.Raycaster(new THREE.Vector3(track.x,2,track.z),new THREE.Vector3(0,-1,0));
  const surfaces=ray.intersectObject(model.group,true).filter(hit=>hit.object.material?.name==='slot track charcoal plastic');
  assert(surfaces.length>=2,'Both upward-facing crossing surfaces are visible to a real raycaster');
  close(surfaces[0].point.y,floorPlan.floorY+table.height+bridge,.001);
});

check('start and stop move two real cars without rebuilding their resources',()=>{
  assert.equal(control.getState().running,false);assert.equal(control.isAvailable(),true);
  const frozen=control.getState().carPositions;model.update(.1);assert.deepEqual(control.getState().carPositions,frozen);
  const resources=raceMeshes.map(mesh=>[mesh,mesh.geometry,mesh.material]);
  assert.equal(control.getPrompt(),'Start toy cars');control.activate();assert.equal(control.getPrompt(),'Stop toy cars');
  for(let i=0;i<1200;i++){
    model.update(1/60);
    const state=control.getState();
    for(const p of state.carPositions){
      assert(p.every(Number.isFinite));
      assert(p[0]>support.x0+.02&&p[0]<support.x1-.02&&p[2]>support.z0+.02&&p[2]<support.z1-.02,'Moving car left the tabletop');
    }
  }
  const moving=control.getState();assert.notDeepEqual(moving.carPositions,frozen);assert(moving.lapCounts.every(laps=>laps>=1));
  control.activate();const stopped=control.getState().carPositions;model.update(.1);assert.deepEqual(control.getState().carPositions,stopped);
  resources.forEach(([mesh,g,m])=>{assert.equal(mesh.geometry,g);assert.equal(mesh.material,m);});
});

check('1982 hides and disables the whole racing set and cannot leave a running toy behind',()=>{
  control.activate();model.setEra(1982);
  assert.equal(control.isAvailable(),false);assert.equal(control.getState().running,false);assert.equal(control.activate(),null);
  assert(raceMeshes.length&&raceMeshes.every(mesh=>!visible(mesh)));
  const old=control.getState().carPositions;model.update(.1);assert.deepEqual(control.getState().carPositions,old);
  model.setEra(1986);assert.equal(control.isAvailable(),true);assert.equal(control.getState().running,false);assert(raceMeshes.every(visible));
  control.activate();model.setVisible(false);assert.equal(control.isAvailable(),false);assert.equal(control.getState().running,false);assert(raceMeshes.every(mesh=>!visible(mesh)));
  model.setEra(1982);model.setVisible(true);assert(raceMeshes.every(mesh=>!visible(mesh)));
  model.setEra(1986);assert(raceMeshes.every(visible));
});

console.log(`\n${results.length} racing-set checks passed.`);
