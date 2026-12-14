import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';

const grounds=buildGrounds(THREE,site),neighborhood=buildNeighborhood(THREE,site);
grounds.group.updateMatrixWorld(true);neighborhood.group.updateMatrixWorld(true);
const hit=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,30,z),new THREE.Vector3(0,-1,0)).intersectObject(grounds.group,true).filter(h=>h.object.isMesh)[0];
assert.equal(site.street.z1-site.street.z0,7.6);
assert.deepEqual(site.lot,{x0:-12.38,x1:9.24,z0:-29.78,z1:9.24});
assert.equal(neighborhood.metadata.houseCount,22);
assert.equal(neighborhood.metadata.rearHouseCount,3);
let triangles=0;
const neighborhoodMeshes=[];neighborhood.group.traverse(object=>{if(object.isMesh)neighborhoodMeshes.push(object);});
for(const mesh of neighborhoodMeshes){
  if(mesh.userData.keepColor)assert.equal(mesh.parent.name,'Clinky wooden bicycle ramp in 1987');
  else assert.equal(mesh.userData.monochrome,true);
  triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*(mesh.isInstancedMesh?mesh.count:1);
  for(const attr of Object.values(mesh.geometry.attributes))for(const value of attr.array)assert.ok(Number.isFinite(value));
}
assert.ok(neighborhoodMeshes.length<80);assert.ok(triangles<350000);
for(const c of neighborhood.colliders){
  const overlap=Math.min(c.maxX,site.lot.x1)-Math.max(c.minX,site.lot.x0)>.001&&Math.min(c.maxZ,site.lot.z1)-Math.max(c.minZ,site.lot.z0)>.001;
  assert.ok(!overlap,`${c.name} enters the original parcel`);
  assert.ok(!(10.55>c.minX-.25&&10.55<c.maxX+.25&&-25.35>c.minZ-.25&&-25.35<c.maxZ+.25),'New structure or tree overlaps the existing cable-support tree');
}
for(const lot of site.neighborhood.lots){
  const p=lot.driveway;
  for(const z of[p.curbZ+(p.side==='north'?-.03:.03),p.walkRoadEdge+(p.side==='north'?-1:1)]){
    const surface=hit(lot.driveX,z);assert.ok(surface,lot.id+' missing driveway surface');
    assert.ok(Math.abs(surface.point.y-surfaceHeight(lot.driveX,z))<.012,lot.id+' driveway geometry differs from walking height');
  }
}
for(const x of[-10.065,.8])for(const z of[12.57,12.63])assert.ok(hit(x,z).point.y<.04,'Original driveway or front path is covered');
for(const [x,z]of[[39.3,-40],[39.3,-10],[39.3,45],[39.3,70],[-150,16.45],[0,16.45],[65,16.45]]){
  assert.ok(hit(x,z).point.y<.04,'Road is covered by a higher surface');
  assert.ok(!neighborhood.colliders.some(c=>x>c.minX-.25&&x<c.maxX+.25&&z>c.minZ-.25&&z<c.maxZ+.25),'Phantom obstacle in street');
}
for(const [era,height,crown]of[['1981',1.524,1.04],['1987',2.7432,1.80]]){
  grounds.setEra(era);grounds.group.updateMatrixWorld(true);const bounds=new THREE.Box3(),matrix=new THREE.Matrix4(),world=new THREE.Matrix4(),v=new THREE.Vector3();
  grounds.group.getObjectByName('front-oak-sapling').traverse(mesh=>{
    if(!mesh.isMesh)return;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,matrix);world.multiplyMatrices(mesh.matrixWorld,matrix);}else world.copy(mesh.matrixWorld);
      for(let j=0;j<mesh.geometry.attributes.position.count;j++)bounds.expandByPoint(v.fromBufferAttribute(mesh.geometry.attributes.position,j).applyMatrix4(world));
    }
  });
  const size=bounds.getSize(new THREE.Vector3());
  assert.ok(Math.abs(size.y-height)<1e-9);assert.ok(Math.abs(Math.max(size.x,size.z)-crown)<1e-9);assert.ok(Math.abs(bounds.min.y-site.yardHeight)<1e-9);assert.equal(grounds.getEra(),era);
}
for(const mesh of grounds.group.children.filter(m=>m.userData.keepColor)){
  // The photographed family-owned boundary fence was deliberately exempted
  // in the earlier backyard-photo update, even where its boards straddle X.
  if(mesh.name==='photographed-east-fence'){
    const b=new THREE.Box3().setFromObject(mesh);
    assert.ok(Math.abs((b.min.x+b.max.x)/2-site.lot.x1)<.15,'Fence exemption moved away from the family boundary');
    continue;
  }
  if(mesh.name==='photographed-north-fence'||mesh.name==='restored-early-north-woven-fence'){
    const b=new THREE.Box3().setFromObject(mesh);
    assert.ok(Math.abs((b.min.z+b.max.z)/2-site.lot.z0)<.15,'North fence exemption moved away from the family boundary');
    continue;
  }
  if(mesh.name==='photographed-west-driveway-boundary'){
    const b=new THREE.Box3().setFromObject(mesh),detail=mesh.userData.westDrivewayBoundary;
    assert.ok(detail,'Photographed west boundary is missing its placement details');
    const brickX=site.house.main.x0+(site.house.wallInset??.34),gate=detail.gate;
    assert.ok(detail.chainLink.path.every(p=>Math.abs(p[0]-site.lot.x0)<1e-9),'Chain link moved off the west boundary');
    assert.ok(b.min.x>=site.lot.x0-.15&&b.max.x<=brickX,'Boundary exemption extends outside the driveway frontage');
    assert.ok(b.min.z>=site.lot.z0-.15&&b.max.z<=gate.z+Math.max(...gate.leaves.map(l=>l.width))+.20,'Boundary exemption extends beyond the open gate leaves');
    assert.ok(detail.chainLink.height<=1.25&&gate.height<=1.25,'Photographed low fences became privacy fences');
    const lane=gate.opening.pavedLane;
    assert.ok(!detail.collisionSections.some(c=>c.maxX>lane.minX&&c.minX<lane.maxX),'Open driveway gate obstructs the paved lane');
    assert.equal(gate.opening.pavedLaneUnobstructed,true);
    continue;
  }
  assert.ok(/lawn|grass|McKnight-Street|Landsdowne-junction|pavement-joints/.test(mesh.name),'Non-road paving was exempted from monochrome');
}
console.log(JSON.stringify({passed:true,houses:neighborhood.metadata.houseCount,buildings:neighborhood.metadata.buildings.length,trees:neighborhood.metadata.treeCount,drawMeshes:neighborhoodMeshes.length,triangles,colliders:neighborhood.colliders.length,newDrivewayRamps:site.neighborhood.lots.length,eras:['1981','1987']}));
