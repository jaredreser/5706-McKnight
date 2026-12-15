#!/usr/bin/env node
// Geometry checks for the source-derived plan and the actual assembled meshes.
// No WebGL context, DOM, source photos, or network access is required.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site, calibration, fromPixel, surfaceHeight} from '../dist/js/site.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildInterior} from '../dist/js/interior.js';
import {floorPlan, pointInPolygon, roomArea} from '../dist/js/floorplan.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {buildFurnishings,findRoomWalkPoint} from '../dist/js/furnishings.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';

const results = [];
function check(name, fn) { fn(); results.push(name); console.log(`PASS ${name}`); }
function close(actual, expected, tolerance, message) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual-expected) <= tolerance,
    `${message}: expected ${expected} +/- ${tolerance}, got ${actual}`);
}
const mats = {};
for (const [name, color] of Object.entries({roof:0x777b7a,brick:0xb38c70,trim:0xe8e6d7,
  siding:0xe8e6d7,glass:0x637876,dark:0x263232,concrete:0xb9b5a5,metal:0x77705b,
  wood:0xa59c86,screen:0x424c43,grass:0x71934a,soil:0x675240,bark:0x756048,leaf:0x527443})) {
  const material = new THREE.MeshStandardMaterial({color,roughness:0.9});
  material.name = `verification-${name}`;
  material.userData.role = name;
  mats[name] = material;
}
const house = buildHouse(THREE,site,mats);
const grounds = buildGrounds(THREE,site,mats);
const interior = buildInterior(THREE,site,floorPlan);
const vehicles = buildVehicles(THREE,site);
// A sentinel texture exercises the real TV material wiring without requiring
// browser image facilities in these geometry checks.
const tvSlideshow={texture:new THREE.Texture()},tvPowerStates=[];
const furnishings = buildFurnishings(THREE,site,floorPlan,{tvSlideshow,onTVPowerChange:on=>tvPowerStates.push(on)});
const backyard = buildBackyardMemories(THREE,site);
const photoProps = buildPhotoProps(THREE,site);
const scene = new THREE.Group(); scene.add(house.group, grounds.group, interior.group,vehicles.group,furnishings.group,backyard.group,photoProps.group); scene.updateMatrixWorld(true);
const colliders = [...house.colliders, ...grounds.colliders, ...interior.colliders,...vehicles.colliders,...furnishings.colliders,...backyard.colliders,...photoProps.colliders];
const defaultYear=1987,eraYears=[1987,1981];
const activeItems=model=>model.items.filter(item=>item.active!==false);
function setSceneEra(year){furnishings.setEra(year);photoProps.setEra(year);backyard.setEra(year);vehicles.setEra(year);}
assert.equal(furnishings.getEra(),defaultYear);assert.equal(photoProps.getEra(),defaultYear);
const ray = new THREE.Raycaster();
function hitsAt(x,z,root=scene) {
  ray.set(new THREE.Vector3(x,30,z),new THREE.Vector3(0,-1,0));
  // Decorative lines use a screen/picking proximity threshold, not a surface hit.
  return ray.intersectObject(root,true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
}
function heightAt(x,z,root=scene) {
  const hits=hitsAt(x,z,root); assert.ok(hits.length,`No surface beneath (${x}, ${z})`);
  return hits[0].point.y;
}
function bounds(object) {
  object.updateWorldMatrix(true,true);
  return new THREE.Box3().setFromObject(object);
}
function vertexBounds(object) {
  // Rotating an instance's local AABB can substantially overestimate foliage.
  // Inspect transformed vertices when checking the visible planting height.
  object.updateWorldMatrix(true,true);
  const result=new THREE.Box3(),instance=new THREE.Matrix4(),world=new THREE.Matrix4(),v=new THREE.Vector3();
  object.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,instance);else instance.identity();
      world.multiplyMatrices(mesh.matrixWorld,instance);
      for(let j=0;j<positions.count;j++)result.expandByPoint(v.fromBufferAttribute(positions,j).applyMatrix4(world));
    }
  });
  return result;
}

check('uniform scale and independent scale-bar conversion',()=>{
  const origin=fromPixel(369,964), east=fromPixel(505,964), south=fromPixel(369,1100);
  close(Math.hypot(...origin),0,1e-10,'origin');
  close(Math.hypot(...east),20*0.3048,0.004,'136 pixels east');
  close(Math.hypot(...south),20*0.3048,0.004,'136 pixels south');
  close(east[0],south[1],1e-10,'equal ground-axis scale');
  assert.ok(calibration.estimatedScaleUncertainty>=0.03,'Do not imply survey precision');
});

check('reference roof bounds and plan ratios',()=>{
  const outline=site.house.outline;
  close(Math.min(...outline.map(p=>p[0])),-8.2511,0.002,'west roof eave');
  close(Math.max(...outline.map(p=>p[0])),8.2960,0.002,'east roof eave');
  close(Math.min(...outline.map(p=>p[1])),-16.4126,0.002,'north roof eave');
  close(Math.max(...outline.map(p=>p[1])),0,1e-10,'front roof eave');
  const roofWidth=site.house.main.x1-site.house.main.x0;
  close(roofWidth/(site.lot.x1-site.lot.x0),0.766,0.002,'roof/yard width ratio');
  close((site.house.main.z1-site.house.main.z0)/roofWidth,264/369,1e-9,'main roof depth/width');
});

let meshCount=0, vertexCount=0, instanceCount=0,totalMeshCount=0,totalVertexCount=0,totalInstanceCount=0;
check('constructed mesh coordinates, indices, transforms, and bounds are finite',()=>{
  scene.traverse(object=>{
    for(const value of object.matrixWorld.elements) assert.ok(Number.isFinite(value),`${object.name}: invalid transform`);
    if(!object.isMesh && !object.isLine)return;
    totalMeshCount++;if(isVisible(object))meshCount++;
    const geometry=object.geometry;
    for(const [name,attribute] of Object.entries(geometry.attributes)) {
      for(const value of attribute.array)assert.ok(Number.isFinite(value),`${object.name}: invalid ${name}`);
    }
    const count=geometry.attributes.position.count;totalVertexCount+=count;if(isVisible(object))vertexCount+=count;
    if(geometry.index)for(const index of geometry.index.array)assert.ok(Number.isInteger(index)&&index>=0&&index<count,`${object.name}: invalid triangle index`);
    if(object.isInstancedMesh){
      totalInstanceCount+=object.count;if(isVisible(object))instanceCount+=object.count;
      for(const value of object.instanceMatrix.array)assert.ok(Number.isFinite(value),`${object.name}: invalid instance`);
      object.computeBoundingBox();
    }
    const b=bounds(object);
    for(const value of [...b.min.toArray(),...b.max.toArray()])assert.ok(Number.isFinite(value)&&Math.abs(value)<1000,`${object.name}: implausible bounds`);
  });
  assert.ok(meshCount>10 && vertexCount>1000,'The actual scene must be constructed');
  for(const c of colliders)for(const key of ['minX','maxX','minZ','maxZ'])assert.ok(Number.isFinite(c[key]),`Invalid collider ${key}`);
});

check('actual roof occupies the traced wings and leaves the rear recess open',()=>{
  // Test the architectural roof itself. The courtyard now intentionally
  // contains the tall 1987 patio umbrella, which is separate outdoor furniture.
  for(const [x,z] of [[0,-0.12],[-5.61,-14.65],[4.82,-16.25],[8.15,-15.3]]) {
    assert.ok(heightAt(x,z,house.roofGroup)>site.house.eaveY-0.15,`Missing roof at (${x},${z})`);
  }
  for(const [x,z] of [[6,0.35],[8.6,-15.3],[4.82,-16.75],[-0.8,-13]]) {
    assert.equal(hitsAt(x,z,house.roofGroup).length,0,`Roof incorrectly extends beyond traced outline at (${x},${z})`);
  }
});

check('rear wing ridges continue through the former isolated-cap seam',()=>{
  for(const wing of [site.house.westWing,site.house.eastWing]){
    const x=(wing.x0+wing.x1)/2;
    const north=heightAt(x,site.house.main.z0-0.2);
    const south=heightAt(x,site.house.main.z0+0.2);
    assert.ok(Math.min(north,south)>site.house.eaveY+0.7,'A rear wing has collapsed to a low isolated hip cap');
    close(north,south,0.10,'continuous north-south ridge at roof join');
  }
});

check('garage is an independent northwest structure with an open approach',()=>{
  const g=site.garage, h=site.house, gx=(g.x0+g.x1)/2, gz=(g.z0+g.z1)/2;
  assert.ok(gx<(h.main.x0+h.main.x1)/2,'Garage should be west');
  assert.ok(g.z1<h.westWing.z0-5,'Garage should be detached north of the house');
  assert.ok(heightAt(gx,gz)>g.eaveY+0.5,'Garage roof missing');
  assert.ok(heightAt(gx,(g.z1+h.westWing.z0)/2)<1,'Garage and house were accidentally connected');
});

check('four-year oak growth and fuller period shrubs preserve the porch view',()=>{
  const tree=grounds.group.getObjectByName('front-oak-sapling');assert.ok(tree,'Missing oak sapling');
  const expectedHeight=site.sapling.height;
  const b=bounds(tree);close(b.max.y-b.min.y,expectedHeight,0.04,'conservative oak bounding-box height');
  close(b.min.y,site.yardHeight,0.001,'conservative sapling ground bound');
  const visibleTree=vertexBounds(tree);
  close(visibleTree.min.y,site.yardHeight,0.00001,'visible sapling ground contact');
  close(visibleTree.max.y-visibleTree.min.y,expectedHeight,0.005,'visible oak vertex height');
  const names=[];let foliageCount=0;
  grounds.group.traverse(o=>{
    for(let ancestor=o;ancestor;ancestor=ancestor.parent)if(!ancestor.visible)return;
    names.push(o.name);
    if(o.isMesh && o.material.userData.role==='leaf'){
      foliageCount++;
      const bb=vertexBounds(o);
      assert.ok(bb.max.y<=site.yardHeight+expectedHeight+.02,'A mature canopy has been added to the period planting');
    }
  });
  assert.ok(foliageCount>=2,'Expected oak leaves and foundation shrubs');
  assert.ok(!names.some(n=>/palm|cycad|mature.?tree/i.test(n)),'Unexpected modern planting');
  const shrubs=grounds.group.getObjectByName('low-period-shrubs');assert.ok(shrubs,'Missing low shrubs');
  const shrubBounds=vertexBounds(shrubs);
  // Jared requested the fuller pre-v19 bushes, including their earlier scale.
  assert.ok(shrubBounds.max.y>site.yardHeight+.72,'Restored bushes are too small');
  assert.ok(shrubBounds.max.y<=site.yardHeight+1.02,'Restored bushes should retain the earlier low crown scale');
});

check('both raised garage doors admit a walking route to the remembered belongings',()=>{
  const garage=house.garage;assert.ok(garage?.doorsOpen&&garage.doorways.length===2,'Both garage doors must be open');
  const radius=.22,inside=garage.innerBounds,step=.08;
  const blocked=(x,z)=>colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>garage.floorY+.06&&(c.minY??-Infinity)<garage.floorY+1.85&&x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
  for(const bay of garage.doorways){
    assert.ok(bay.maxX-bay.minX>2.8&&bay.raisedDoorBottom-bay.floorY>=2.1,'Raised panels or jambs obstruct the bay');
    for(let z=bay.outerZ+.6;z>=bay.innerZ-2.3;z-=.10)assert.equal(blocked(bay.centerX,z),false,`${bay.id} walking approach is blocked`);
    ray.set(new THREE.Vector3(bay.centerX,bay.floorY+1.25,bay.outerZ+.3),new THREE.Vector3(0,0,-1));ray.far=.8;
    assert.equal(ray.intersectObject(house.group,true).filter(h=>h.object.isMesh).length,0,'A hidden garage door or wall still fills the opening');
  }
  ray.far=Infinity;
  const nx=Math.floor((inside.x1-inside.x0)/step)+1,nz=Math.floor((inside.z1-inside.z0)/step)+1;
  const valid=new Uint8Array(nx*nz),seen=new Uint8Array(nx*nz),queue=[];
  const position=i=>[inside.x0+(i%nx)*step,inside.z0+Math.floor(i/nx)*step];
  for(let i=0;i<valid.length;i++){const [x,z]=position(i);valid[i]=!blocked(x,z);}
  function nearest(x,z){return Math.round((z-inside.z0)/step)*nx+Math.round((x-inside.x0)/step);}
  const seed=nearest(garage.doorways[0].centerX,inside.z1-.4);assert.ok(valid[seed]);seen[seed]=1;queue.push(seed);
  for(let head=0;head<queue.length;head++){
    const i=queue[head],x=i%nx,z=Math.floor(i/nx),next=[];
    if(x)next.push(i-1);if(x<nx-1)next.push(i+1);if(z)next.push(i-nx);if(z<nz-1)next.push(i+nx);
    for(const n of next)if(valid[n]&&!seen[n]){seen[n]=1;queue.push(n);}
  }
  assert.ok(seen[nearest(garage.doorways[1].centerX,inside.z1-.4)],'Garage bays must connect through the central interior');
  assert.ok(garage.items.length>=6,'Remembered garage belongings are missing');
  for(const item of garage.items){
    const {min,max}=item.geometryBounds;
    assert.ok(min[0]>=inside.x0-.03&&max[0]<=inside.x1+.03&&min[2]>=inside.z0-.03&&max[2]<=inside.z1+.03,`${item.id} crosses a garage wall`);
    const near=queue.some(i=>{const [x,z]=position(i);return Math.hypot(Math.max(min[0]-x,0,x-max[0]),Math.max(min[2]-z,0,z-max[2]))<.85;});
    assert.ok(near,`${item.name} has no accessible approach inside the garage`);
  }
});

check('west driveway retains a walking route around the Time Machine and parked Volvo',()=>{
  // The steerable Time Machine is now a real parked object. A straight line
  // through its frame is no longer a walking route, but the paved approach
  // must still connect the street to the garage with the same body clearance.
  const step=.10,radius=.30,drive=site.driveway.points;
  const x0=Math.min(...drive.map(p=>p[0])),x1=Math.max(...drive.map(p=>p[0]));
  const z0=site.garage.z1+.45,z1=site.street.z0+.40;
  const nx=Math.ceil((x1-x0)/step)+1,nz=Math.ceil((z1-z0)/step)+1;
  const position=i=>[x0+(i%nx)*step,z0+Math.floor(i/nx)*step];
  for(const year of eraYears){
    setSceneEra(year);
    const valid=new Uint8Array(nx*nz),seen=new Uint8Array(nx*nz),queue=[];
    const blocked=(x,z)=>{
      const floor=surfaceHeight(x,z);
      return colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&
        x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
    };
    for(let i=0;i<valid.length;i++){
      const [x,z]=position(i);
      const paved=pointInPolygon(x,z,drive)||(z>=site.street.z0&&x>=drive[0][0]&&x<=drive[1][0]);
      valid[i]=paved&&!blocked(x,z);
    }
    const nearest=(x,z)=>Math.round((z-z0)/step)*nx+Math.round((x-x0)/step);
    const seed=nearest(-10.065,site.street.z0+.30),target=nearest(-8.68,site.garage.z1+.55);
    assert.ok(valid[seed]&&valid[target],`${year}: driveway endpoint is blocked`);
    seen[seed]=1;queue.push(seed);
    for(let head=0;head<queue.length;head++){
      const i=queue[head],ix=i%nx,iz=Math.floor(i/nx),next=[];
      if(ix)next.push(i-1);if(ix<nx-1)next.push(i+1);if(iz)next.push(i-nx);if(iz<nz-1)next.push(i+nx);
      for(const n of next){
        if(!valid[n]||seen[n])continue;
        const a=position(i),b=position(n);
        if(blocked((a[0]+b[0])/2,(a[1]+b[1])/2))continue;
        seen[n]=1;queue.push(n);
      }
    }
    assert.ok(seen[target],`${year}: no paved walking route from street to garage around the parked objects`);
  }
  setSceneEra(defaultYear);
});

check('driveway and front path cross the curb through actual low openings',()=>{
  for(const [label,x] of [['driveway',-10.065],['front path',0.8]]){
    for(const z of [site.street.z0-0.08,site.street.z0-0.02]){
      const hits=hitsAt(x,z,grounds.group);
      assert.ok(hits.length,`${label} has no surface at the curb`);
      assert.ok(hits[0].point.y<site.roadY+0.04,`${label} is covered by grass or raised curb`);
      assert.ok(!hits.some(h=>h.object.name==='rolled-curb'),`${label} intersects a curb barrier`);
    }
  }
  assert.ok(hitsAt(-4,site.street.z0,grounds.group).some(h=>h.object.name==='rolled-curb'),'Expected curb remains outside the openings');
});

const floorMeshes=interior.group.children.filter(o=>o.isMesh&&o.userData.roomId);
const floorBounds={x0:Math.min(...floorPlan.footprint.map(p=>p[0])),x1:Math.max(...floorPlan.footprint.map(p=>p[0])),
  z0:Math.min(...floorPlan.footprint.map(p=>p[1])),z1:Math.max(...floorPlan.footprint.map(p=>p[1]))};
function onPolygonEdge(x,z,polygon,tolerance=1e-7){
  return polygon.some(([ax,az],i)=>{
    const [bx,bz]=polygon[(i+1)%polygon.length],dx=bx-ax,dz=bz-az,length2=dx*dx+dz*dz;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/length2));
    return Math.hypot(x-ax-t*dx,z-az-t*dz)<=tolerance;
  });
}
function isVisible(object){for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;}
const bodyBottom=floorPlan.floorY+.06,bodyTop=floorPlan.floorY+1.85,avatarRadius=.22;
function bodyColliders(){return colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>bodyBottom&&(c.minY??-Infinity)<bodyTop);}
function blockers(x,z,active=bodyColliders(),radius=avatarRadius){
  return active.filter(c=>x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
}

check('room polygons fill the fixed exterior shell without overlap or exterior spill',()=>{
  assert.ok(floorPlan.rooms.length>=12,'Expected the major rooms, halls, baths, and closets');
  const ids=new Set();
  for(const room of floorPlan.rooms){
    assert.ok(!ids.has(room.id),`Duplicate room ${room.id}`);ids.add(room.id);
    assert.ok(roomArea(room)>.4,`${room.id} has no usable floor area`);
    for(let i=0;i<room.polygon.length;i++){
      const p=room.polygon[i],q=room.polygon[(i+1)%room.polygon.length];
      for(const t of [0,.25,.5,.75]){
        const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;
        assert.ok(pointInPolygon(x,z,floorPlan.footprint)||onPolygonEdge(x,z,floorPlan.footprint),`${room.id} extends beyond the shell at (${x},${z})`);
      }
    }
    assert.ok(pointInPolygon(...room.label,room.polygon),`${room.id} label is outside its own floor`);
  }
  close(floorPlan.rooms.reduce((sum,room)=>sum+roomArea(room),0),roomArea({polygon:floorPlan.footprint}),1e-6,'total floor area equals fixed shell');
  for(let x=floorBounds.x0+.073;x<floorBounds.x1;x+=.17){
    for(let z=floorBounds.z0+.081;z<floorBounds.z1;z+=.17){
      const inShell=pointInPolygon(x,z,floorPlan.footprint);
      const count=floorPlan.rooms.filter(room=>pointInPolygon(x,z,room.polygon)).length;
      assert.equal(count,inShell?1:0,`Floor coverage ${count} at (${x.toFixed(2)},${z.toFixed(2)})`);
    }
  }
});

check('actual room slabs meet the walking floor without missing or inverted surfaces',()=>{
  assert.equal(floorMeshes.length,floorPlan.rooms.length,'Every room needs a floor mesh');
  for(const room of floorPlan.rooms){
    const floor=floorMeshes.find(mesh=>mesh.userData.roomId===room.id);
    const [x,z]=room.label;
    ray.set(new THREE.Vector3(x,floorPlan.floorY+.04,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObject(floor,false)[0];
    assert.ok(hit,`${room.id} has no upward-facing floor beneath its label`);
    close(hit.point.y,floorPlan.floorY,1e-5,`${room.id} floor height`);
    close(surfaceHeight(x,z),floorPlan.floorY,1e-8,`${room.id} navigation floor height`);
  }
});

check('front living and dining widths follow the kitchen-family divider inside the fixed exterior shell',()=>{
  const family=floorPlan.rooms.find(room=>room.id==='family');
  const kitchen=floorPlan.rooms.find(room=>room.id==='kitchen');
  const dining=floorPlan.rooms.find(room=>room.id==='dining');
  const living=floorPlan.rooms.find(room=>room.id==='living');
  const layout=floorPlan.kitchenFamilyLayout;
  close(layout.shiftX,-.65,1e-9,'requested westward divider correction');
  close(roomArea(family),20.65048520179372,1e-7,'enlarged family-room area');
  close(roomArea(kitchen),22.386503205373117,1e-7,'kitchen area to straight utility wall');
  close(roomArea(family)+roomArea(kitchen),43.03698840716685,1e-7,'combined kitchen-family floor area');
  const front=floorPlan.frontRoomLayout;
  close(front.dividerX,layout.wallX,1e-9,'front and rear room pairs share a dividing axis');
  close(Math.max(...dining.polygon.map(p=>p[0])),layout.wallX,1e-9,'dining east boundary matches the kitchen wall');
  close(Math.min(...living.polygon.map(p=>p[0])),layout.wallX,1e-9,'living west boundary matches the family room');
  close(roomArea(dining),(layout.wallX-front.westX)*(front.southZ-front.northZ),1e-7,'corrected dining-room area');
  close(roomArea(living),(layout.eastX-layout.wallX)*(front.southZ-front.northZ),1e-7,'corrected front living-room area');
  close(roomArea(dining)+roomArea(living),40.59554932735425,1e-7,'combined front-room area');
  const returnWall=interior.colliders.find(c=>c.wallId==='dining-return');
  assert.ok(returnWall,'Room divider needs visible and solid wall geometry');
  close((returnWall.minX+returnWall.maxX)/2,layout.wallX,1e-9,'short wall aligns with the rear divider');
  close(returnWall.minZ,front.northZ,1e-9,'short wall joins the kitchen-family junction');
  close(returnWall.maxZ,front.returnEndZ,1e-9,'short wall ends before the open front passage');
  assert.ok(front.southZ-returnWall.maxZ>2.5,'Keep a broad opening between the front rooms');
  const doorwayWall=floorPlan.walls.find(w=>w.id==='kitchen-dining');
  const doorway=doorwayWall.openings.find(o=>o.id==='kitchen-dining-entry');
  const doorwayX=doorwayWall.a[0]+doorway.center;
  assert.ok(doorwayX+doorway.width/2<layout.wallX-floorPlan.wallThickness/2,'Kitchen doorway stays completely on the dining side');
  assert.ok(pointInPolygon(doorwayX,-6.40,dining.polygon),'Kitchen approach belongs to the dining room');
  assert.ok(floorPlan.connections.some(([a,b,id])=>a==='dining'&&b==='kitchen'&&id===doorway.id));
  assert.ok(!floorPlan.connections.some(([a,b])=>new Set([a,b]).has('living')&&new Set([a,b]).has('kitchen')),'There must be no direct living-kitchen opening');
  // Inspect the actual floor triangles in the transferred strip. Metadata
  // changes alone must not leave kitchen tiles or a gap in the larger room.
  const x=(layout.previousWallX+layout.wallX)/2,z=(layout.northZ+layout.southZ)/2;
  const transferred=new THREE.Raycaster(new THREE.Vector3(x,floorPlan.floorY+.04,z),new THREE.Vector3(0,-1,0),0,.10);
  const familyFloor=floorMeshes.find(mesh=>mesh.userData.roomId==='family');
  const kitchenFloor=floorMeshes.find(mesh=>mesh.userData.roomId==='kitchen');
  assert.ok(transferred.intersectObject(familyFloor,false).length,'Transferred strip lacks the actual family-room floor');
  assert.equal(transferred.intersectObject(kitchenFloor,false).length,0,'Old kitchen floor overlaps the enlarged family room');
  const courtyard=house.group.userData.familyWindow;
  close(courtyard.x,-1.12,1e-9,'family window center toward kitchen');
  close(courtyard.z,-11.498565022421525,1e-9,'unchanged exterior courtyard wall');
  close(courtyard.width,2.70,1e-9,'three equal family window sections');
  close(house.group.userData.kitchenDoor.x,-3.299641255605381,1e-9,'unchanged kitchen exterior doorway');
  close(house.group.userData.kitchenDoor.z,-12,1e-9,'unchanged kitchen exterior doorway center');
});

check('the widened family-room north return has continuous visible and solid joins below the fixed courtyard face',()=>{
  const layout=floorPlan.kitchenFamilyLayout;
  const returned=interior.colliders.find(c=>c.wallId==='family-kitchen-north-return');
  assert.ok(returned,'The shifted divider needs a real northern return, not only a decorative skin');
  close(returned.maxZ,layout.northZ,1e-9,'Return south face aligns with courtyard interior face');
  close(returned.minY,floorPlan.floorY,1e-9,'Return starts at the walking floor');
  close(returned.maxY,floorPlan.wallTop,1e-9,'Return reaches the interior ceiling');
  const structural=[...house.colliders,...interior.colliders];
  // The short return crosses the old west-wing interior corner. Sampling
  // both joins detects a walk-through crack at either end of that new wall.
  for(let x=layout.wallX+.015;x<=layout.northReturnEndX+.10;x+=.015){
    const z=layout.northZ-.025,y=floorPlan.floorY+1.2;
    assert.ok(structural.some(c=>c.enabled!==false&&x>=c.minX-1e-7&&x<=c.maxX+1e-7&&z>=c.minZ-1e-7&&z<=c.maxZ+1e-7&&y>c.minY&&y<c.maxY),`Unclosed structural seam at the north return (${x}, ${z})`);
  }
  const xs=[layout.wallX+.09,(layout.wallX+layout.northReturnEndX)/2,layout.northReturnEndX-.025];
  for(const x of xs)for(const y of [.25,1.2,2.1]){
    const cast=new THREE.Raycaster(new THREE.Vector3(x,floorPlan.floorY+y,layout.northZ+.25),new THREE.Vector3(0,0,-1),0,.6);
    const hit=cast.intersectObject(interior.group,true).filter(h=>h.object.isMesh&&isVisible(h.object))[0];
    assert.ok(hit,'North return collision has no corresponding rendered wall');
    close(hit.point.z,layout.northZ,1e-5,'North return rendered face stays flush with the courtyard wall');
  }
  const skinRay=new THREE.Raycaster(new THREE.Vector3(xs[1],floorPlan.floorY+1.2,layout.northZ+.25),new THREE.Vector3(0,0,-1),0,.3);
  const skin=skinRay.intersectObject(furnishings.group,true).filter(h=>h.object.isMesh&&isVisible(h.object)&&/TV-room/.test(h.object.material.name))[0];
  assert.ok(skin&&skin.point.z>=layout.northZ&&skin.point.z<layout.northZ+.035,'North return oak finish must cover the actual wall at the existing interior face');
  const door=house.group.userData.kitchenDoor;
  assert.ok(returned.minZ>door.z+door.width/2+.048,'North return intrudes into the kitchen exterior door or its casing');
  // The broad connection keeps the same real aperture after moving west.
  for(const z of [-11.05,-10,-8.95]){
    const cast=new THREE.Raycaster(new THREE.Vector3(layout.wallX+.2,floorPlan.floorY+1.2,z),new THREE.Vector3(-1,0,0),0,.4);
    assert.equal(cast.intersectObject(interior.group,true).filter(h=>h.object.isMesh&&isVisible(h.object)).length,0,'Shifted kitchen-family doorway has a visible obstruction');
  }
});

check('roof-off review hides ceilings and door headers while preserving floors, partitions, and garage',()=>{
  assert.ok(house.roofGroup.children.length>0&&house.ceilingGroup.children.length>0,'Missing house visibility groups');
  let garageMesh=null;
  house.group.traverse(mesh=>{if(mesh.isMesh&&mesh.userData.parts?.includes('garage hip roof slope 0'))garageMesh=mesh;});
  assert.ok(garageMesh,'Garage roof missing from assembled geometry');
  house.roofGroup.visible=false;house.ceilingGroup.visible=false;interior.setCutaway(true);
  house.roofGroup.traverse(mesh=>{if(mesh.isMesh)assert.ok(!isVisible(mesh),'A main roof part stays visible');});
  interior.ceilingGroup.traverse(mesh=>{if(mesh.isMesh)assert.ok(!isVisible(mesh),'An interior ceiling stays visible');});
  interior.headerGroup.traverse(mesh=>{if(mesh.isMesh)assert.ok(!isVisible(mesh),'A door header obscures the cutaway opening');});
  for(const floor of floorMeshes)assert.ok(isVisible(floor),'Cutaway hides a room floor');
  const partition=interior.group.getObjectByName('interior partitions');
  assert.ok(partition.children.length>0&&partition.children.every(isVisible),'Cutaway hides the partitions');
  assert.ok(isVisible(garageMesh),'Hiding the house roof also hides the garage');
  house.roofGroup.visible=true;house.ceilingGroup.visible=true;interior.setCutaway(false);
});

check('closed exterior doors block and open apertures admit the full avatar below their headers',()=>{
  const names=['frontDoor','kitchenDoor','utilityDoor','garageSideDoor'];
  const doors=names.map(name=>{const door=house.group.userData[name];assert.ok(door,`Missing ${name}`);return door;});
  house.setDoorsOpen(false);
  for(const [index,door]of doors.entries()){
    assert.ok(blockers(door.x,door.z).some(c=>c.name.startsWith('closed')),`${names[index]} has no closed-door collision`);
    assert.ok(isVisible(house.group.getObjectByName('house-'+names[index])),`${names[index]} has no visible closed leaf`);
  }
  house.setDoorsOpen(true);
  for(const year of eraYears){
    setSceneEra(year);
    for(const [index,door]of doors.entries()){
      const normal=door.normal||[0,0,1],tangent=[normal[2],0,-normal[0]];
      for(const offset of [-.06,0,.06])for(let d=-.70;d<=.90;d+=.04){
        const x=door.x+normal[0]*d+tangent[0]*offset,z=door.z+normal[2]*d+tangent[2]*offset,floor=surfaceHeight(x,z);
        const blocked=colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&x>c.minX-avatarRadius&&x<c.maxX+avatarRadius&&z>c.minZ-avatarRadius&&z<c.maxZ+avatarRadius);
        assert.equal(blocked.length,0,`${year} ${names[index]} full avatar blocked by ${blocked.map(c=>c.name).join(', ')} at (${x},${z})`);
      }
      // Test actual visible triangles from both sides, at three body heights;
      // clear collider metadata alone cannot excuse an uncut brick/render face.
      for(const side of [-1,1])for(const offset of [-.12,0,.12])for(const y of [.35,1.10,1.78]){
        const origin=new THREE.Vector3(door.x+normal[0]*side*.45+tangent[0]*offset,(door.y??floorPlan.floorY)+y,door.z+normal[2]*side*.45+tangent[2]*offset);
        const cast=new THREE.Raycaster(origin,new THREE.Vector3(-normal[0]*side,0,-normal[2]*side),0,.90);
        const hits=cast.intersectObject(house.group,true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
        assert.equal(hits.length,0,`${year} ${names[index]} has a visible obstruction across its opening: ${hits.map(hit=>hit.object.name).join(', ')}`);
      }
    }
  }
  for(const name of names.slice(1)){
    const leaf=house.group.getObjectByName('house-'+name);
    assert.ok(isVisible(leaf)&&Math.abs(leaf.rotation.y)>1.56,name+' swings clear and stays visible');
  }
  setSceneEra(defaultYear);
});

check('yard doors open independently from either direction and close after passing',()=>{
  for(const id of ['kitchen','utility','garageSide']){
    const d=house.group.userData[id+'Door'],leaf=house.group.getObjectByName('house-'+id+'Door');
    const closed=colliders.find(c=>c.name==='closed '+id+' exterior door');
    const swinging=colliders.find(c=>c.name==='swinging '+id+' exterior door');
    for(const side of [-1,1]){
      const approach=(distance,dt)=>house.updateDoors({x:d.x+side*distance*d.normal[0],z:d.z+side*distance*d.normal[2]},dt);
      house.setDoorsOpen(false);
      approach(3.05,.8);assert(Math.abs(leaf.rotation.y)===0&&closed.enabled&&!swinging.enabled);
      approach(3.047,.2);assert(Math.abs(leaf.rotation.y)>.1&&Math.abs(leaf.rotation.y)<1);
      approach(.5,.45);assert(!closed.enabled&&swinging.enabled);
      close(Math.abs(leaf.rotation.y),Math.PI/2,1e-6,id+' opens');
      approach(-3.3,1);assert(!closed.enabled);
      approach(-3.5,1);assert(closed.enabled&&!swinging.enabled);
      close(Math.abs(leaf.rotation.y),0,1e-6,id+' closes');
    }
  }
  const garage=house.group.userData.garageSideDoor;
  const hook=backyard.items.find(item=>item.id==='backyard-hammock').attachments.garage;
  assert(hook[2]<garage.z-garage.width/2-.12,'hammock attaches to fixed siding north of the latch jamb');
  close(surfaceHeight(garage.x+.30,garage.z),site.garage.wallY,.001,'garage side stoop');
  house.setDoorsOpen(true);
});

check('large divided courtyard window and small sash are real openings into separate rooms',()=>{
  const {familyWindow:f,hallWindow:h,windowDetails}=house.group.userData;
  close(f.bottom-floorPlan.floorY,.24,.01,'low sill');
  close(f.bottom+f.height,h.bottom+h.height,1e-6,'matching heads');
  assert(h.x-h.width/2>f.x+f.width/2&&h.height<f.height/2);
  for(const [w,id,sections,columns,rows,name] of [[f,'family',3,3,5,'family room picture window'],[h,'upper-closet',1,1,2,'small courtyard hall window']]){
    const unit=windowDetails.find(v=>v.name===name);
    assert.equal(unit.units.length,sections);
    assert.equal(unit.divisions.columns,columns);
    assert.equal(unit.divisions.upperRows+unit.divisions.lowerRows,rows);
    assert.ok(blockers(w.x,w.z).some(c=>c.name.endsWith('window glazing')));
    const room=floorPlan.rooms.find(r=>r.id===id);
    for(const part of unit.units){
      close(part.width,w.width/sections,1e-6,'equal sash widths');
      const x=w.x-part.center;
      assert(pointInPolygon(x,w.z+.35,room.polygon));
      for(let j=0;j<rows;j++)for(let k=0;k<columns;k++){
        const y=w.bottom+(j+.5)*w.height/rows,px=x+((k+.5)/columns-.5)*part.width;
        const ray=new THREE.Raycaster(new THREE.Vector3(px,y,w.z-.43),new THREE.Vector3(0,0,1),0,.72);
        const hits=ray.intersectObjects([house.group,interior.group,furnishings.group],true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
        assert.equal(hits[0]?.object.material.name,id==='family'?'Family window light neutral glazing':'Rear window neutral glazing',name+' clear pane '+[j,k]);
        close(hits[0].object.material.opacity,id==='family'?.16:.27,1e-6,'glazing opacity');
        assert(!hits.some(hit=>/interior exterior-wall finish|oak paneling/.test(hit.object.material.name)),name+' backing is cut through');
      }
    }
  }
});

check('the bracketed patio shelf is visible through the family-room glass and clear of the door',()=>{
  const {windowShelf:shelf}=house.group.userData.rearPhotoDetails;
  const door=site.house.exteriorOpenings.kitchenDoor;
  close(shelf.wallX,door.x,.001,'Mounted to the courtyard wall');
  assert(shelf.centerZ+shelf.width/2<door.z-door.width/2);
  const parts=[];house.group.traverse(o=>parts.push(...(o.userData.parts??[])));
  assert.equal(parts.filter(x=>x==='Curled wrought iron shelf bracket').length,2);
  const eye=new THREE.Vector3(-1.33,1.755,-10.23);
  const visibleShelf=[-.40,-.22,0,.22,.40].filter(dz=>{
    const target=new THREE.Vector3(shelf.wallX+.252,shelf.height,shelf.centerZ+dz);
    const ray=new THREE.Raycaster(eye,target.clone().sub(eye).normalize(),0,eye.distanceTo(target)+.01);
    const hits=ray.intersectObjects([house.group,furnishings.group,interior.group],true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
    return hits[0]?.object.material.name==='Family window light neutral glazing'&&hits.some(hit=>hit.object.userData.parts?.includes('Pale plant ledge on courtyard brick'));
  });
  assert(visibleShelf.length>=2,'A clear view through at least two parts of the window must reach the shelf');
});

check('photographed kitchen and utility doors enter their named rooms while the family window stays a barrier',()=>{
  const window=house.group.userData.familyWindow;
  assert.ok(window&&window.width>2.3&&window.height>1.2,'Expected the large family-room window');
  assert.ok(blockers(window.x,window.z).length>0,'Former courtyard door remains passable');
  assert.ok(!house.group.userData.courtyardDoor,'Obsolete exterior door metadata remains');
  assert.ok(!floorPlan.connections.some(([a,b])=>a==='outside'&&b==='family'),'Plan still claims an exterior family doorway');
  for(const [key,id,normal,axis]of [['kitchenDoor','kitchen',[1,0,0],'z'],['utilityDoor','utility',[0,0,-1],'x']]){
    const door=house.group.userData[key],room=floorPlan.rooms.find(room=>room.id===id);
    assert.deepEqual(door.normal,normal,`${id} must face its photographed courtyard side`);assert.equal(door.axis,axis);
    assert.ok(pointInPolygon(door.x-normal[0]*.40,door.z-normal[2]*.40,room.polygon),`${id} exterior opening enters the wrong room`);
    assert.ok(!pointInPolygon(door.x+normal[0]*.40,door.z+normal[2]*.40,floorPlan.footprint),`${id} outer landing is not outside`);
    assert.ok(floorPlan.connections.some(([a,b])=>a==='outside'&&b===id),`${id} lacks its confirmed exterior connection`);
    close(surfaceHeight(door.x+normal[0]*.25,door.z+normal[2]*.25),floorPlan.floorY,1e-6,`${id} landing height`);
  }
  close(house.group.userData.kitchenDoor.z,-12.00,.001,'confirmed kitchen door is on the short west courtyard return');
  const utility=house.group.userData.utilityDoor;
  const corner=site.house.westWing.x1-site.house.wallInset;
  close(corner-utility.x,1.90,.01,'utility entrance about two door widths from the patio corner');
  const meter=house.group.userData.rearPhotoDetails.electricalService;
  assert.ok(meter.x<corner && meter.cabinetFaceBounds.minX>utility.x+utility.width/2,'Meter on the brick pier east of the door');
  assert.ok(house.colliders.some(c=>c.name==='west wing rear wall below window' && c.minX < -7.17 && c.maxX > -7.17),
    'The earlier door position has a solid wall below the utility window');
});

check('two screened kitchen apertures face the driveway, and both gables have vertical siding',()=>{
  const windows=house.group.userData.westWindows;
  assert.deepEqual(windows.map(w=>w.location),['sink','buffet']);
  assert.equal(house.colliders.filter(c=>c.name==='west exterior wall window glazing').length,2);
  const [sink,buffet]=windows;
  close(sink.z,furnishings.items.find(i=>i.id==='kitchen-sink').z,.001,'sink centered beneath window');
  assert.ok(sink.bottom>buffet.bottom && sink.width<buffet.width);
  close(sink.bottom+sink.height,buffet.bottom+buffet.height,.001,'aligned window heads');
  const kitchen=floorPlan.rooms.find(room=>room.id==='kitchen');
  const parts=house.group.children.flatMap(group=>group.children.flatMap(mesh=>mesh.userData.parts||[]));
  for(const w of windows){
    const name='west kitchen '+w.location+' window';
    assert.equal(parts.filter(part=>part===name+' shutter panel').length,2);
    for(const sign of [-1,1]){
      const z=w.z+sign*w.width*.44;
      assert.ok(pointInPolygon(w.x+.26,z,kitchen.polygon));
      for(const side of [-1,1]){
        const ray=new THREE.Raycaster(new THREE.Vector3(w.x+side*.42,w.bottom+.58,z),new THREE.Vector3(-side,0,0),0,.76);
        const hits=ray.intersectObjects([house.group,interior.group,furnishings.group],true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
        assert.equal(hits[0]?.object.material.name,'West wall screened glazing',name+' clear of cabinets and partitions');
      }
    }
  }
  for(const sign of [-1,1]){
    const x=sign<0?sink.x:house.group.userData.eastWindows[0].x;
    const cast=new THREE.Raycaster(new THREE.Vector3(x+sign*.7,3.42,-6.7),new THREE.Vector3(-sign,0,0),0,1);
    const hit=cast.intersectObject(house.roofGroup,true)[0];
    assert.match(hit.object.material.name,/gable board/);
  }
});

check('the superseded west driveway utility opening is a solid rendered and colliding wall',()=>{
  const x=site.house.main.x0+site.house.wallInset,z=-13.35;
  house.setDoorsOpen(true);
  for(const year of eraYears){
    setSceneEra(year);
    assert.ok(blockers(x,z).some(c=>!c.name.startsWith('closed')),'Opening all real doors reopens the old west utility hole');
    for(const side of [-1,1])for(const height of [.40,1.25,1.80]){
      const cast=new THREE.Raycaster(new THREE.Vector3(x+side*.42,floorPlan.floorY+height,z),new THREE.Vector3(-side,0,0),0,.84);
      const hits=cast.intersectObject(house.group,true).filter(hit=>hit.object.isMesh&&isVisible(hit.object)&&!hit.object.material.transparent);
      assert.ok(hits.length,`${year}: old west opening has no opaque wall at body height ${height}`);
      if(side<0)assert.equal(hits[0].object.material.userData.role,'brick','Old west opening must restore exterior brick, not a hidden door leaf');
    }
  }
  setSceneEra(defaultYear);
});

check('two master-bedroom openings face north and the east wall retains its brick pier',()=>{
  const windows=house.group.userData.masterRearWindows;
  const master=floorPlan.rooms.find(room=>room.id==='master');
  assert.equal(windows.length,2);
  const sample=(origin,direction)=>new THREE.Raycaster(new THREE.Vector3(...origin),new THREE.Vector3(...direction),0,1.2)
    .intersectObject(house.group,true).filter(hit=>hit.object.isMesh)[0];
  const eastCorner=site.house.eastWing.x1-site.house.wallInset;
  const wingWidth=eastCorner-(site.house.eastWing.x0+site.house.wallInset);
  const photoOrder=[...windows].sort((a,b)=>b.x-a.x);
  for(const [index,aperture] of photoOrder.entries()){
    close((eastCorner-aperture.x)/wingWidth,[.18,.69][index],.01,'center fraction from yard-left brick corner');
    close((aperture.width+.066)/wingWidth,.16,.007,'framed width relative to brick face');
    close((aperture.height+.11)/(aperture.width+.066),1.46,.035,'photo frame aspect');
    const headGap=site.house.eaveY-.225-(aperture.bottom+aperture.height+.055);
    assert.ok(headGap>=0 && headGap<.025,'Frame head clears the soffit');
    // Test both jambs at the bedroom face, including the inferred closet return.
    for(const end of [-1,1]){
      const x=aperture.x+end*(aperture.width/2+.035);
      assert.ok(pointInPolygon(x,aperture.z+.26,master.polygon),'Entire framed opening reaches the bedroom');
      assert.ok(!interior.colliders.some(c=>x>=c.minX&&x<=c.maxX&&c.minZ<=aperture.z+.26&&c.maxZ>=aperture.z+.20&&c.maxY>aperture.bottom),'No partition crosses the frame');
    }
    assert.deepEqual(aperture.normal,[0,0,-1]);
    assert(pointInPolygon(aperture.x,aperture.z+.40,master.polygon),'North aperture opens into the master bedroom');
    for(const side of [-1,1]){
      const hit=sample([aperture.x+.18,2.18,aperture.z+side*.8],[0,0,-side]);
      assert(hit&&hit.object.material.userData.role==='glass','Both sides of the real north opening must reach glazing');
    }
  }
  const right=site.house.main.x1-site.house.wallInset;
  const oldEastZ=(site.house.eastWing.z0+site.house.main.z0)/2;
  const oldEastHit=sample([right+.8,2.18,oldEastZ],[-1,0,0]);
  assert.equal(oldEastHit?.object.material.userData.role,'brick','Solid brick separates the master side window from the bath');
  const pierHit=sample([(windows[0].x+windows[1].x)/2,2.18,windows[0].z-.8],[0,0,1]);
  assert.equal(pierHit?.object.material.userData.role,'brick','The two north windows retain a solid pier between them');
});

check('the four east windows reach the inferred rooms and the condenser fits the side passage',()=>{
  const sideWindows=house.group.userData.eastWindows;
  assert.deepEqual(sideWindows.map(w=>w.room),['child','office','ensuite','master']);
  const glassBarriers=house.colliders.filter(c=>c.name==='east exterior wall window glazing');
  assert.equal(glassBarriers.length,4);
  const ac=house.group.userData.eastCondenser;
  const envelope=house.colliders.find(c=>c.name==='East side outdoor AC condenser');
  assert.ok(envelope && envelope.minX>sideWindows[0].x);
  assert.ok(envelope.maxZ<sideWindows[1].z-sideWindows[1].width/2);
  assert.ok(envelope.minZ>sideWindows[2].z+sideWindows[2].width/2);
  assert.ok(site.lot.x1-.075-envelope.maxX>2*avatarRadius,'Visitor fits between the concrete pad and the fence');
  for(const year of eraYears){
    setSceneEra(year);
    for(const w of sideWindows){
      const r=floorPlan.rooms.find(room=>room.id===w.room);
      for(const fraction of [-.47,.47])assert(pointInPolygon(w.x-.26,w.z+fraction*w.width,r.polygon),'Jamb clear of room partition');
      const z=w.z+w.width*.23,y=w.bottom+w.height*.55;
      const glass=glassBarriers.find(c=>z>c.minZ && z<c.maxZ && y>c.minY && y<c.maxY);
      assert.ok(glass,'Window retains collision');
      for(const sign of [-1,1]){
        const ray=new THREE.Raycaster(new THREE.Vector3(w.x+sign*.36,y,z),new THREE.Vector3(-sign,0,0),0,.65);
        const hits=ray.intersectObjects([house.group,interior.group,furnishings.group],true).filter(hit=>hit.object.isMesh&&isVisible(hit.object));
        assert.equal(hits[0]?.object.material.name,'East wall screened glazing',year+' '+w.room+' glazing visible from either side');
      }
    }
    const ray=new THREE.Raycaster(new THREE.Vector3(ac.x,ac.groundY+1.3,ac.z-.04),new THREE.Vector3(0,-1,0),0,1);
    const hit=ray.intersectObject(house.group,true).find(h=>h.object.isMesh&&isVisible(h.object));
    assert.equal(hit?.object.material.name,'Galvanized fan guard','Top grille present in both years');
  }
  setSceneEra(defaultYear);
});

check('front windows have separated shutters and the right opening has exactly six real glass panes',()=>{
  const windows=house.group.userData.windowDetails.filter(window=>window.name.startsWith('front '));
  assert.equal(windows.length,3);
  const east=windows.find(window=>window.name==='front east windows');
  assert.deepEqual([east.columns,east.rows,east.paneCount],[2,3,6]);
  close(east.width,1.70,.0001,'right front opening width');
  const parts=[];house.group.traverse(object=>{if(object.isMesh)parts.push(...(object.userData.parts||[]));});
  assert.equal(parts.filter(name=>name==='front east windows rectangular glass pane').length,6);
  assert.equal(parts.filter(name=>name==='front east windows fine upper vertical muntin').length,0);
  const sample=(x,y)=>new THREE.Raycaster(new THREE.Vector3(x,y,east.z+.55),new THREE.Vector3(0,0,-1),0,.90)
    .intersectObject(house.group,true).filter(hit=>hit.object.isMesh)[0];
  for(const dx of [-east.width/4,east.width/4])for(const row of [0,1,2]){
    const hit=sample(east.x+dx,east.bottom+east.height*(row+.5)/3);
    assert.equal(hit?.object.material.userData.role,'glass','Each of the six pane centers must reach visible glazing');
  }
  for(const window of windows){
    assert.equal(parts.filter(name=>name===window.name+' shutter panel').length,2,'Each front window needs both side shutters');
  }
  const front=house.group.userData.frontPhotoDetails.windows;
  assert.deepEqual(front.map(window=>window.width),[1.40,1.90,1.70]);
  const envelopes=front.map(window=>({min:window.x-window.width/2-.06-window.shutterWidth,max:window.x+window.width/2+.06+window.shutterWidth}));
  for(let i=1;i<envelopes.length;i++)assert(envelopes[i].min-envelopes[i-1].max>.75,'Separate window shutter pairs need visible brick space');
  const brickX=(envelopes[0].max+envelopes[1].min)/2;
  const brick=new THREE.Raycaster(new THREE.Vector3(brickX,1.65,east.z+.3),new THREE.Vector3(0,0,-1),0,.6).intersectObject(house.group,true)[0];
  assert.equal(brick?.object.material.userData.role,'brick','The space between shutter pairs must be brick wall');
  for(const window of windows){
    const edge=window.x+window.width/2+.022;
    const hit=new THREE.Raycaster(new THREE.Vector3(edge,1.7,window.z+.3),new THREE.Vector3(0,0,-1),0,.6).intersectObject(house.group,true)[0];
    assert(hit,'The narrowed aperture must restore physical wall/frame at its edge');
  }
});

check('exterior shutter paint changes by era without rebuilding openings or changing interior louvers',()=>{
  const shutterMeshes=[];house.group.traverse(object=>{if(object.isMesh&&/Front window era shutter paint|Front shutter shallow louver recess/.test(object.material.name))shutterMeshes.push(object);});
  assert(shutterMeshes.length>=2);
  const geometry=shutterMeshes.map(mesh=>mesh.geometry),solids=[...house.colliders];
  for(const year of [1981,1987,1981,1987]){
    house.setEra(year);assert.equal(house.getEra(),year);
    assert.equal(house.group.userData.shutterYear,year);
    for(const mesh of shutterMeshes){
      assert.equal(mesh.material.userData.keepColor,true);
      const c=mesh.material.color;
      if(year===1981){assert(Math.max(c.r,c.g,c.b)<.12);assert(c.g>c.r&&c.b>c.r,'1981 paint must retain its blue-green hue');}
      else assert(Math.min(c.r,c.g,c.b)>.56,'1987 exterior shutters must be white');
    }
    assert.deepEqual(shutterMeshes.map(mesh=>mesh.geometry),geometry);
    house.colliders.forEach((collider,index)=>assert.equal(collider,solids[index]));
  }
  assert.throws(()=>house.setEra(1984),/1981 or 1987/);
});

check('photographed double entry has four upper panes, eight molded panels and centered 5706 above the fixed frame',()=>{
  const detail=house.group.userData.frontPhotoDetails.door,number=detail.houseNumber;
  assert.equal(detail.sourcePhoto,'IMG_0046.jpeg');
  assert.equal(detail.leaves,2);assert.equal(detail.upperLights,4);
  assert.equal(detail.middlePanels,4);assert.equal(detail.lowerPanels,4);
  close(detail.width,site.house.exteriorOpenings.frontDoor.width,1e-12,'same entrance width');
  close(detail.height,site.house.exteriorOpenings.frontDoor.height,1e-12,'same entrance height');
  const meshes=[];house.group.traverse(object=>{if(object.isMesh)meshes.push(object);});
  const parts=meshes.flatMap(mesh=>mesh.userData.parts||[]);
  assert.equal(parts.filter(name=>/^front (left|right) entrance leaf body$/.test(name)).length,2);
  assert.equal(parts.filter(name=>/^front (left|right) upper glass [12]$/.test(name)).length,4);
  assert.equal(parts.filter(name=>/^front (left|right) (middle|lower) panel [12] recessed field$/.test(name)).length,8);
  assert.equal(parts.filter(name=>/^front (left|right) curved brass pull$/.test(name)).length,2);
  assert(parts.includes('front left leaf brass mail-slot surround'));
  assert.deepEqual(parts.filter(name=>/leaf brass deadbolt$/.test(name)),['front right leaf brass deadbolt']);
  assert(parts.includes('front right brass peephole'));
  assert(!parts.some(name=>name.includes('front right oval')));
  assert.equal(parts.filter(name=>name==='front mail flap horizontal rib').length,9);
  assert(parts.includes('front ivory bell push'));
  assert.equal(parts.filter(n=>n==='front return vertical tongue and groove').length,12);
  assert(!parts.some(n=>/front.*kick ?(plate|board)/i.test(n)));
  close(detail.z,house.group.userData.porch.z0-.62,1e-9,'Recess from the brick wall');
  assert(detail.bell.x>detail.x+detail.width/2,'Bell mounted on the right jamb');
  assert.equal(number.text,'5706');assert.equal(number.category,'shell');
  assert.deepEqual(number.digits.map(digit=>digit.character),['5','7','0','6']);
  close(number.center.x,site.house.frontDoorX,1e-12,'number centered over both leaves');
  const numerals=meshes.filter(mesh=>mesh.material.name==='Front entry 5706 bronze numerals');
  assert(numerals.length,'House number is real geometry without needing a canvas');
  const actualNumber=new THREE.Box3();for(const mesh of numerals)actualNumber.union(bounds(mesh));
  assert(actualNumber.min.y>detail.y+detail.height,'All numeral strokes sit above the door leaves');
  assert(actualNumber.max.y<detail.casing.headTop,'Numerals fit on the cream head casing');
  close(actualNumber.getCenter(new THREE.Vector3()).x,detail.x,.01,'rendered numeral group centered');
  house.setDoorsOpen(false);house.group.updateMatrixWorld(true);
  for(const pane of detail.lights){
    const hit=new THREE.Raycaster(new THREE.Vector3(pane.x,pane.y,detail.z+.6),new THREE.Vector3(0,0,-1),0,.9)
      .intersectObject(house.group,true).find(hit=>hit.object.isMesh&&isVisible(hit.object));
    assert.equal(hit?.object.material.name,'Historical front door four dark upper lights','Each real upper aperture reaches glass');
  }
});

check('front door paint follows 1981 and 1987 while its cream frame, number and open-state collision stay consistent',()=>{
  const meshes=[];house.group.traverse(object=>{if(object.isMesh)meshes.push(object);});
  const named=name=>meshes.filter(mesh=>mesh.material.name===name);
  const leaves=named('Front entrance era leaf paint'),panels=named('Front entrance era recessed panel paint');
  const casing=named('Front entrance fixed pale cream casing'),numerals=named('Front entry 5706 bronze numerals');
  assert(leaves.length&&panels.length&&casing.length&&numerals.length);
  const selected=[...leaves,...panels,...casing,...numerals],geometry=selected.map(mesh=>mesh.geometry),materials=selected.map(mesh=>mesh.material);
  const solids=[...house.colliders],doorSolid=solids.find(c=>c.name==='closed front entrance');
  for(const year of [1981,1987,1981,1987]){
    house.setEra(year);assert.equal(house.group.userData.frontDoorYear,year);
    for(const mesh of leaves)assert.equal(mesh.material.color.getHex(),year===1981?0x414654:0xf1eee5);
    for(const mesh of panels)assert.equal(mesh.material.color.getHex(),year===1981?0x3e4350:0xede9df);
    for(const mesh of casing)assert.equal(mesh.material.color.getHex(),0xe9e3d2);
    for(const open of [false,true]){
      house.setDoorsOpen(open);assert.equal(doorSolid.enabled,!open);
      assert(leaves.every(isVisible),'Both hinged leaves remain visible in their open positions');
      const pair=house.group.getObjectByName('house-frontDoor').children;
      assert.equal(pair.length,2);
      for(const [i,h] of pair.entries())close(h.rotation.y,open?(i===0?1:-1)*Math.PI/2:0,1e-9,'Door rotation');
      assert([...casing,...numerals].every(isVisible),'Fixed frame and number remain when the entrance is open');
    }
    assert.deepEqual(selected.map(mesh=>mesh.geometry),geometry);
    assert.deepEqual(selected.map(mesh=>mesh.material),materials);
    house.colliders.forEach((collider,index)=>assert.equal(collider,solids[index]));
  }
  for(const old of [1982,1986])assert.throws(()=>house.setEra(old),/1981 or 1987/);
  house.setEra(defaultYear);house.setDoorsOpen(false);
});

check('paired front doors open at ten feet, reverse smoothly and close beyond the approach',()=>{
  const {x,z}=house.group.userData.frontDoor;
  const [left,right]=house.group.getObjectByName('house-frontDoor').children;
  for(const side of [-1,1]){
    const move=(d,dt)=>house.updateFrontDoor({x,z:z+side*d},dt);
    house.setDoorsOpen(false);
    move(3.05,1);assert.equal(Math.abs(left.rotation.y),0);
    move(3.047,.24);assert(left.rotation.y>0&&left.rotation.y<Math.PI/2);
    close(left.rotation.y,-right.rotation.y,1e-9,'Symmetric swing');
    move(3.1,.14);close(left.rotation.y,Math.PI/4,1e-9,'Half-open after 380 ms');
    move(3.1,.38);close(left.rotation.y,Math.PI/2,1e-9,'No flutter at the opening radius');
    assert.equal(blockers(x,z).length,0);
    move(3.6,.52);const mid=left.rotation.y;close(mid,Math.PI/4,1e-9,'Half-shut after 520 ms');
    move(2.9,.03);assert(left.rotation.y>mid&&left.rotation.y<Math.PI/2);
    move(3.6,1);assert(blockers(x,z).some(c=>c.name==='closed front entrance'));
  }
});

check('the six-panel hall closet faces the front doors between two cased passages',()=>{
  const {axis,end,west,east,lightZ}=floorPlan.entrance;
  const door=interior.closet.door;
  const eye=new THREE.Vector3(house.group.userData.frontDoor.x,floorPlan.floorY+1.5,house.group.userData.frontDoor.z-.22);
  const center=new THREE.Raycaster(eye,new THREE.Vector3(0,0,-1)).intersectObject(interior.group,true)[0];
  assert(center.object.parent===door,'Forward sightline must hit the hall closet');
  close(center.point.z,end+.03,.01,'Door face');
  close(axis,eye.x,1e-9,'Hall and exterior door axes');
  const parts=group=>group.children.flatMap(m=>m.userData.parts||[]);
  assert.equal(parts(door).filter(p=>p.endsWith('panel field')).length,6);
  assert(parts(door).includes('closet round brass knob'));
  assert(parts(interior.ceilingGroup).includes('foyer continuous profiled crown molding'));
  const above=new THREE.Raycaster(new THREE.Vector3(axis,floorPlan.floorY+1.5,lightZ),new THREE.Vector3(0,1,0)).intersectObject(interior.ceilingGroup,true)[0];
  assert(above.point.y<floorPlan.wallTop-.2&&above.point.y>floorPlan.floorY+2.05,'Ceiling light at safe head height');
  for(const [id,x,z] of [['living-entry',west,-4.17],['family-entry',west,-7.6],['hall-junction',east,-7.65]]){
    const dir=x===west?-1:1;
    for(const offset of [-.15,0,.15])for(const h of [.25,1.5,1.93]){
      const ray=new THREE.Raycaster(new THREE.Vector3(x-dir*.32,floorPlan.floorY+h,z+offset),new THREE.Vector3(dir,0,0),0,.64);
      assert.equal(ray.intersectObject(interior.group,true).length,0,id+' passage has a visible obstruction');
      assert.equal(blockers(x,z+offset).length,0,id+' passage is blocked');
    }
    const header=new THREE.Raycaster(new THREE.Vector3(x-dir*.25,floorPlan.floorY+2.12,z),new THREE.Vector3(dir,0,0),0,.5);
    assert(header.intersectObject(interior.headerGroup,true).length,id+' is missing the header');
  }
  assert(blockers(axis,end).includes(interior.closet.collider),'Closed closet has a physical door');
  interior.closet.setOpen(true);
  assert.equal(blockers(axis,end).length,0,'Open closet blocks the walker');
  interior.closet.setOpen(false);
});

check('rear hall faces a white interior corner while courtyard faces remain brick',()=>{
  const origin=new THREE.Vector3(1.35,1.90,floorPlan.entrance.closetBack-.26);
  const opaque=hit=>hit.object.isMesh&&!hit.object.material.transparent;
  for(const x of [1.7053,1.7653,1.8253]){
    const target=new THREE.Vector3(x,1.90,-11.4986);
    const sightline=new THREE.Raycaster(origin,target.sub(origin).normalize());
    const hits=[...sightline.intersectObject(house.group,true),...sightline.intersectObject(interior.group,true)]
      .filter(opaque).sort((a,b)=>a.distance-b.distance);
    assert.equal(hits[0]?.object.material.name,'Warm white interior exterior-wall finish','Exposed brick cap remains visible from rear hall');
  }
  for(const [position,direction] of [[[1.30,1.5,-12.20],[0,0,1]],[[.9,1.9,-12.4],[1,0,0]]]){
    const outer=new THREE.Raycaster(new THREE.Vector3(...position),new THREE.Vector3(...direction),0,1.2);
    const outside=outer.intersectObject(house.group,true).filter(opaque)[0];
    assert.equal(outside?.object.material.userData.role,'brick','Courtyard exterior must keep its brick finish');
  }
});

check('parked vehicles fit their real-world scale and remain outside the house',()=>{
  assert.equal(vehicles.instances.length,4,'Expected era-specific Duster and Mustang, Volvo, and Jeep');
  assert.equal(vehicles.instances.filter(car=>car.group.visible).length,3,'Three family cars appear in either childhood year');
  for(const car of vehicles.instances){
    const b=bounds(car.group),size=b.getSize(new THREE.Vector3());
    const length=car.id==='volvo'?size.z:size.x;
    assert.ok(length>=car.dimensions.length*.90&&length<=car.dimensions.length*1.15,`${car.name} length is out of scale`);
    const ground=car.id==='volvo'?site.yardHeight+.021:site.roadY;
    close(b.min.y,ground,.045,`${car.name} tire contact with pavement`);
    assert.ok(size.y>.9&&size.y<2.8,`${car.name} implausible overall height`);
    const c=car.collider;
    for(const [x,z] of [[c.minX,c.minZ],[c.maxX,c.minZ],[c.minX,c.maxZ],[c.maxX,c.maxZ]])
      assert.ok(!pointInPolygon(x,z,floorPlan.footprint),`${car.name} intersects the house`);
    if(car.id!=='volvo'){
      assert.ok(b.min.z>site.street.z0+.05&&b.max.z<site.street.z1,'Curbside vehicle overlaps sidewalk or far curb');
      assert.ok(b.max.x<.8-site.walkway.width/2-.45||b.min.x>.8+site.walkway.width/2+.45,'Vehicle blocks the front-path curb opening');
      assert.ok(b.min.x>-7.45,'Vehicle obstructs the driveway entrance');
    }
  }
});

check('private corridor clear widths include actual partition thickness',()=>{
  const active=bodyColliders();
  function clearWidth(x,z){
    const crossing=active.filter(c=>z>c.minZ&&z<c.maxZ);
    const left=Math.max(...crossing.filter(c=>c.maxX<x).map(c=>c.maxX));
    const right=Math.min(...crossing.filter(c=>c.minX>x).map(c=>c.minX));
    assert.ok(Number.isFinite(left)&&Number.isFinite(right),'Corridor does not have enclosing walls');
    return right-left;
  }
  close(clearWidth(2.95,-6.30),1.08,.001,'lower private hall clear width');
  close(clearWidth(2.95,-9.50),1.08,.001,'upper private hall clear width');
});

check('the mahogany tabletop stays oval while the dining table and chairs allow passage in both years',()=>{
  const table=furnishings.items.find(i=>i.id==='dining-table');
  assert.equal(table.footprintShape,'ellipse');
  const rx=table.width/2,rz=table.depth/2;
  for(const year of eraYears){
    setSceneEra(year);
    assert.equal(activeItems(furnishings).filter(i=>i.id.startsWith('dining-chair-')).length,6);
    const seats=activeItems(furnishings).filter(i=>i.id.startsWith('dining-chair-'));
    for(const item of [table,...seats]){
      assert.equal(item.collide,false,`${year}: ${item.id} must allow walking through`);
      assert.ok(!furnishings.colliders.some(c=>c.furnishingId===item.id),`${item.id} regained a collision barrier`);
    }
    for(const [a,b,inside]of [[0,0,true],[.95,0,true],[0,.95,true],[.6,.7,true],[.88,.83,false],[.72,.9,false]]){
      for(const sign of [-1,1]){
        const x=table.x+sign*a*rx,z=table.z+b*rz;
        const ray=new THREE.Raycaster(new THREE.Vector3(x,floorPlan.floorY+1,z),new THREE.Vector3(0,-1,0),0,.295);
        const hits=ray.intersectObject(furnishings.group,true).filter(h=>isVisible(h.object));
        assert.equal(hits.length>0,inside,'oval top silhouette at '+[a,b]);
        assert.equal(blockers(x,z).length,0,'clear walking position through dining furniture at '+[a,b]);
      }
    }
  }
  setSceneEra(defaultYear);
});

check('the separate folding chair has five lengthwise bands and alternating cross straps',()=>{
  const chair=backyard.items.find(i=>i.id==='backyard-green-folding-chair');
  assert.deepEqual(chair.eras,[1981,1987]);
  assert(chair.sourcePhotos.includes('IMG_0101.jpeg'));
  const colors=new Map();
  backyard.group.traverse(o=>{
    if(!o.userData.furnishingIds?.includes(chair.id))return;
    const parts=o.userData.parts.filter(s=>s.endsWith('lengthwise webbing'));
    if(parts.length)colors.set(o.material.name,parts.length);
  });
  for(const [key,count]of [['sage',4],['butter yellow',4],['faded coral',2]]){
    assert.equal(colors.get('Lawn chair '+key+' webbing'),count);
  }
});

check('each era’s active furnishings remain in their assigned rooms at floor scale',()=>{
  const rooms=new Map(floorPlan.rooms.map(r=>[r.id,r]));
  for(const year of eraYears){
    setSceneEra(year);const current=activeItems(furnishings);
    assert.ok(current.length>=25,`${year}: expected bathrooms, kitchen, utility appliances, tables, and storage`);
    for(const item of current){
      const room=rooms.get(item.roomId);assert.ok(room,`Unknown furnishing room ${item.roomId}`);
      for(const [x,z] of item.footprint)assert.ok(pointInPolygon(x,z,room.polygon)||onPolygonEdge(x,z,room.polygon,.015),`${item.id} footprint leaves ${room.name} at (${x},${z})`);
      const b=item.geometryBounds;
      assert.ok(b.min[1]>=floorPlan.floorY+item.bottom-.025,`${item.id} sinks below its placement floor`);
      assert.ok(b.max[1]<=floorPlan.wallTop+.025,`${item.id} extends through the ceiling`);
      const xs=item.footprint.map(p=>p[0]),zs=item.footprint.map(p=>p[1]);
      assert.ok(b.min[0]>=Math.min(...xs)-.065&&b.max[0]<=Math.max(...xs)+.065&&b.min[2]>=Math.min(...zs)-.065&&b.max[2]<=Math.max(...zs)+.065,`${item.id} visible geometry leaves its placement footprint`);
    }
    for(const id of ['hall-bath','ensuite','kitchen','utility','dining','living','child','office','master','family','child-closet'])assert.ok(current.some(item=>item.roomId===id),`${year}: no requested furnishings in ${id}`);
  }
  setSceneEra(defaultYear);
});

check('furniture comparison hides both its meshes and its walking obstacles',()=>{
  furnishings.setVisible(false);
  assert.equal(furnishings.group.visible,false);
  assert.ok(furnishings.colliders.every(c=>c.enabled===false));
  furnishings.group.traverse(mesh=>{if(mesh.isMesh)assert.equal(isVisible(mesh),false,'Comparison-hidden furniture still renders');});
  furnishings.setVisible(true);
  assert.ok(furnishings.group.visible&&furnishings.colliders.every(c=>c.enabled===c.eras.includes(defaultYear)));
  furnishings.group.traverse(mesh=>{if(mesh.isMesh)assert.equal(isVisible(mesh),mesh.userData.eras.includes(defaultYear)&&mesh.userData.onRail!==false,'Restoring furniture ignores the selected era');});
});

check('TV starts on, computer starts off, and both power interactions survive geometry batching',()=>{
  assert.equal(furnishings.interactives.length,6);
  assert.ok(furnishings.interactives.some(t=>t.id==='bath-wicker-stool'));
  const expectedStartup=new Map([['family-tv-power',true],['office-computer-power',false]]);
  const powerTargets=furnishings.interactives.filter(target=>expectedStartup.has(target.id));
  assert.equal(powerTargets.length,2);
  for(const target of powerTargets){
    assert.ok(expectedStartup.has(target.id));
    const initiallyOn=expectedStartup.get(target.id);
    assert.equal(target.getState().on,initiallyOn);
    assert.ok(target.getPrompt().endsWith(initiallyOn?'off':'on'));
    target.activate();assert.equal(target.getState().on,!initiallyOn);
    assert.ok(target.getPrompt().endsWith(initiallyOn?'on':'off'));
    target.activate();assert.equal(target.getState().on,initiallyOn);
    assert.ok(target.furnishingIds.some(id=>activeItems(furnishings).some(item=>item.id===id)));
    assert.ok([target.x,target.y,target.z,target.range].every(Number.isFinite));
  }
  assert.deepEqual(tvPowerStates,[true,false,true],'The TV forwards startup, off, and resume states to its slideshow');
});

check('the unlit photo texture belongs only to the correctly oriented television screen',()=>{
  const materials=new Set(),screens=[];
  furnishings.group.traverse(object=>{
    for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[]){
      materials.add(material);
      if(material.name==='remembered television curved glass')screens.push(object);
    }
  });
  const tvMaterial=[...materials].find(material=>material.name==='remembered television curved glass');
  const computerMaterial=[...materials].find(material=>material.name==='remembered computer curved phosphor glass');
  assert(tvMaterial?.isMeshBasicMaterial,'Photographs use an unlit TV material');
  assert.equal(tvMaterial.toneMapped,false);assert.equal(tvMaterial.map,tvSlideshow.texture);
  assert(computerMaterial,'The separate computer screen material remains present');
  assert.equal(computerMaterial.map,null,'Computer starts with its screen off');
  assert.deepEqual([...materials].filter(material=>material.map===tvSlideshow.texture||material.emissiveMap===tvSlideshow.texture),[tvMaterial]);
  assert.equal(screens.length,1,'Only the TV picture tube carries the slideshow');
  const mesh=screens[0],position=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
  assert(position&&uv,'The physical CRT retains photo UV coordinates after batching');
  const left=[],right=[],top=[],bottom=[],point=new THREE.Vector3();
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
    if(uv.getX(i)<.1)left.push(point.x);if(uv.getX(i)>.9)right.push(point.x);
    if(uv.getY(i)<.1)bottom.push(point.y);if(uv.getY(i)>.9)top.push(point.y);
  }
  assert(left.length&&right.length&&top.length&&bottom.length);
  const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
  assert(mean(right)>mean(left),'TV photos are not horizontally mirrored');
  assert(mean(top)>mean(bottom),'TV photo top points toward the top of the physical CRT');
});

check('backyard placement respects the confirmed neighbor tree and garage hoop attachments',()=>{
  const h=site.house,g=site.garage,buildings=[h.main,h.westWing,h.eastWing,g];
  assert.ok(backyard.items.length>=14,'Expected the remembered pool, play equipment, garden and patio');
  for(const item of backyard.items){
    const {min,max}=item.geometryBounds;
    const neighborTree=item.id==='backyard-cable-tree',neighborCable=item.id==='backyard-cable-car';
    const eastLimit=neighborTree?site.lot.x1+3.05:neighborCable?site.lot.x1+1.50:site.lot.x1+.01;
    assert.ok(min[0]>=site.lot.x0-.01&&max[0]<=eastLimit&&min[2]>=site.lot.z0-.01&&max[2]<=site.lot.z1+.01,`${item.id} leaves its documented lot or east-neighbor placement`);
    if(neighborTree||neighborCable)assert.ok(max[0]>site.lot.x1,'The east support must extend past the fence');
    for(const building of buildings){
      if(item.id==='backyard-large-hoop'&&building===g){
        assert.ok(min[1]>=2.40,'Garage-mounted hoop hardware must clear the open bays');
        continue;
      }
      if(item.spatialScope==='garage-wall-mounted'&&building===g){
        assert.ok(min[0]>=g.x1-g.wallInset-.03&&max[1]<g.eaveY,'Hammock hardware should meet the outside east wall below the eave');
        continue;
      }
      if(item.spatialScope==='rear-wall-planter'&&building===h.westWing){
        assert.ok(min[0]>=building.x1-h.wallInset+.04&&max[1]<h.eaveY,'Planter must stand outside the courtyard wall under its eave');
        continue;
      }
      if(item.spatialScope==='rear-wall-planter'&&building===h.main){
        assert.ok(max[2]<=building.z0+h.wallInset-.04&&max[1]<h.eaveY,'Planter must stand outside the rear wall under its eave');
        continue;
      }
      if(item.id==='backyard-patio-hanging-fern'&&(building===h.eastWing||building===h.main)){
        // Jared moved the fern to the southeast patio corner. Its hook may
        // overlap either roof footprint while remaining beneath the soffit.
        const eastFace=h.eastWing.x0+h.wallInset,southFace=h.main.z0+h.wallInset;
        assert.ok(max[0]<=eastFace-.02,`${item.id} enters the east courtyard brick wall`);
        assert.ok(max[2]<=southFace-.02,`${item.id} enters the south courtyard brick wall`);
        assert.ok(min[0]>=eastFace-1.20&&min[2]>=southFace-1.20,`${item.id} leaves the southeast patio corner`);
        assert.ok(max[1]<=h.eaveY-.225+.0001,`${item.id} enters the roof or soffit`);
        continue;
      }
      if(item.spatialScope==='patio-under-eave'&&item.id!=='backyard-patio-hanging-fern'&&building===h.westWing){
        // The shelf and hose remain under the west wing overhang. Check the
        // actual brick face and soffit clearance instead of roof footprints.
        assert.ok(min[0]>=building.x1-h.wallInset+.02,`${item.id} enters the courtyard brick wall`);
        assert.ok(max[1]<=h.eaveY-.225+.0001,`${item.id} enters the roof or soffit`);
        assert.ok(min[2]>=building.z0&&max[2]<=building.z1,`${item.id} leaves the documented patio corner`);
        continue;
      }
      assert.ok(max[0]<=building.x0||min[0]>=building.x1||max[2]<=building.z0||min[2]>=building.z1,`${item.id} overlaps a building roof`);
    }
  }
  for(const c of backyard.colliders){
    assert.ok(backyard.items.some(i=>i.id===c.itemId),`Undocumented backyard collider ${c.name}`);
    const inDrive=c.maxX>-11&&c.minX<-9.1&&c.maxZ>site.garage.z1+.15&&c.minZ<9.2;
    // The driveable Time Machine intentionally parks on the driveway. The
    // street-to-garage route test above checks passage around its real frame.
    if(c.itemId!=='driveway-time-machine')assert.equal(inDrive,false,`${c.name} obstructs the driveway corridor`);
    if(/trunk/.test(c.name))assert.ok(c.maxX-c.minX<.6&&c.maxZ-c.minZ<.6,'A tree canopy became a solid barrier');
  }
  const eastTrunk=backyard.colliders.find(c=>c.itemId==='backyard-cable-tree'&&/trunk/.test(c.name));
  assert.ok(eastTrunk&&eastTrunk.minX>site.lot.x1,'Cable support tree trunk must stand in the east neighbor yard');
  const glass=backyard.items.find(i=>i.id==='backyard-red-glass');
  assert.ok(glass&&glass.geometryBounds.max[2]<g.z0&&glass.geometryBounds.min[2]>site.lot.z0,'Red glass belongs behind the garage, within the rear fence');
});

check('the taller vertical north fence meets the east fence through a distinct height step',()=>{
  const north=grounds.group.getObjectByName('photographed-north-fence');
  const northBoards=grounds.group.getObjectByName('north-fence-weathered-vertical-boards');
  const east=grounds.group.getObjectByName('photographed-east-fence');
  assert(north&&north.userData.keepColor&&northBoards.isInstancedMesh);
  const earlyNorth=grounds.group.getObjectByName('restored-early-north-woven-fence');
  assert(earlyNorth&&!earlyNorth.visible,'The early woven north fence must be hidden underneath the later replacement');
  assert(grounds.group.getObjectByName('east-fence-clipped-vertical-boards'));
  assert(vertexBounds(northBoards).max.y>site.yardHeight+1.9,'The north boards must be visibly taller');
  const step=east.userData.boundaryFence.step;
  close(step.drop,.35,.001,'East-to-north height step');
  close(step.returnLength,1.50,.001,'Raised return beside the northeast garden');
  assert(grounds.colliders.some(c=>c.type==='fence'&&Math.abs(c.minZ-site.lot.z0)<.10&&c.maxX-c.minX>20&&c.maxY>site.yardHeight+1.9),'The taller north fence needs a matching solid boundary');
  const parts=backyard.group.children.flatMap(obj=>obj.userData.parts||[]);
  assert.equal(parts.filter(s=>s==='Garage hammock chain link').length,13);
  assert(parts.includes('Flared bark and root collar'));
});

check('the oak cupboard sits left of the striped chair with its player within the shelf',()=>{
  const get=id=>furnishings.items.find(i=>i.id===id);
  const unit=get('family-bookshelf'),chair=get('family-armchair-east');
  assert(unit.z+unit.width/2<chair.z-chair.width/2);
  close(unit.yaw,-Math.PI/2,1e-8,'faces west');
  const parts=[];furnishings.group.traverse(o=>{if(o.userData.parts)parts.push(...o.userData.parts);});
  const count=name=>parts.filter(s=>s===name).length;
  assert.equal(count('Cupboard round brass knob'),2);
  assert.equal(count('Matching slim volume'),9,'Seven books give the player a clear center bay');
  const player=get('family-yamaha');
  assert.equal(player.supportId,unit.id);
  close(player.z,unit.z,1e-8,'Player centered in the cupboard');
  close(player.geometryBounds.min[1],floorPlan.floorY+.772,1e-6,'Player rests on the shelf');
  for(const axis of [0,2]){
    assert(player.geometryBounds.min[axis]>=unit.geometryBounds.min[axis]-1e-6,'Player overhangs its cupboard');
    assert(player.geometryBounds.max[axis]<=unit.geometryBounds.max[axis]+1e-6,'Player overhangs its cupboard');
  }
  assert.equal(count('Chair striped boxed cushion'),2);
  assert.equal(count('Knotted rug fringe'),292);
});

check('photographed pool and hammock fit their real ground and wall attachments',()=>{
  const pool=backyard.items.find(i=>i.id==='backyard-pool'),hammock=backyard.items.find(i=>i.id==='backyard-hammock');
  const pb=pool.geometryBounds;
  assert.ok(pb.max[0]-pb.min[0]<2.0&&pb.max[2]-pb.min[2]<2.0,'Inflatable pool must be much smaller than the former 3 m pool');
  assert.ok(pb.max[1]-site.yardHeight>.28&&pb.max[1]-site.yardHeight<.34,'The two photographed inflatable rings must remain a low paddling pool');
  for(const c of backyard.colliders.filter(c=>c.itemId===pool.id)){
    assert.ok(c.minX>=pb.min[0]-.02&&c.maxX<=pb.max[0]+.02&&c.minZ>=pb.min[2]-.02&&c.maxZ<=pb.max[2]+.02,'Old larger pool collision remains');
  }
  const a=hammock.attachments.garage,b=hammock.attachments.tree;
  close(a[0],site.garage.x1-site.garage.wallInset,.05,'Hammock meets garage east siding');
  assert.ok(a[2]>site.garage.z0+site.garage.wallInset&&a[2]<site.garage.z1-site.garage.wallInset,'Hammock anchor must lie along the garage wall');
  assert.ok(backyard.colliders.some(c=>/trunk/.test(c.name)&&b[0]>=c.minX&&b[0]<=c.maxX&&b[2]>=c.minZ&&b[2]<=c.maxZ),'Far hammock attachment must reach a real tree trunk');
  assert.ok(!backyard.colliders.some(c=>c.itemId===hammock.id&&/post/i.test(c.name)),'Obsolete hammock post collision remains');
  assert.ok(!backyard.colliders.some(c=>c.itemId===hammock.id),'The hammock must be walk-through, including its bed');
  for(let d=-.9;d<=.9;d+=.10){
    const x=hammock.x+Math.sin(hammock.yaw)*d,z=hammock.z+Math.cos(hammock.yaw)*d;
    assert.equal(blockers(x,z).length,0,'A solid collider still prevents walking across the middle of the hammock');
  }
});

check('each era’s photo props stand on the ground clear of cars and building walls',()=>{
  assert.equal(photoProps.items.length,7);
  for(const year of eraYears){
    setSceneEra(year);
    assert.equal(activeItems(photoProps).length,year===1981?3:4);
    for(const item of activeItems(photoProps)){
      const {min,max}=item.geometryBounds,floor=item.spatialScope==='street'?site.roadY:site.yardHeight;
      close(min[1],floor,.035,`${item.name} ground contact`);
      if(item.id==='photo-red-bicycle'||item.id==='photo-radio-flyer-wagon'){
        assert.equal(item.roomId,'front-yard');
        assert.deepEqual(item.eras,[1987]);
        assert.ok(min[0]>site.lot.x0&&max[0]<site.lot.x1&&min[2]>site.house.main.z1&&max[2]<site.lot.z1,`${item.name} must stand entirely on the front lawn`);
        const adjacentPath=site.walkway.points.filter((p,i,a)=>p[1]>=min[2]&&p[1]<=max[2]||(i<a.length-1&&p[1]<min[2]&&a[i+1][1]>min[2])||(i>0&&p[1]>max[2]&&a[i-1][1]<max[2]));
        assert.ok(adjacentPath.length>0);
        if(item.id==='photo-red-bicycle'){
          assert.ok(min[0]>Math.max(...adjacentPath.map(p=>p[0]))+site.walkway.width/2+.22,'Red bicycle must leave walking clearance east of the path');
          const bikeColliders=photoProps.colliders.filter(c=>c.itemId===item.id);
          close(Math.min(...bikeColliders.map(c=>c.minY)),site.yardHeight,.001,'Red bicycle wheel colliders must touch the lawn');
        }else{
          assert.ok(max[0]<Math.min(...adjacentPath.map(p=>p[0]))-site.walkway.width/2-.22,'Radio Flyer wagon must leave walking clearance west of the path');
        }
      }else assert.ok(min[0]>site.lot.x0&&max[0]<site.lot.x1&&min[2]>site.lot.z0&&max[2]<site.house.main.z0,'Backyard photo prop left its intended area');
      for(const vehicle of vehicles.instances){
        const b=vehicle.collider;
        assert.ok(max[0]<b.minX||min[0]>b.maxX||max[2]<b.minZ||min[2]>b.maxZ,`${item.name} overlaps a family car`);
      }
      for(const b of house.colliders.filter(c=>(c.maxY??0)>floor+1.5)){
        assert.ok(max[0]<=b.minX||min[0]>=b.maxX||max[2]<=b.minZ||min[2]>=b.maxZ,`${item.name} penetrates a building wall`);
      }
    }
    for(const c of photoProps.colliders.filter(c=>c.enabled!==false))assert.ok(activeItems(photoProps).some(i=>i.id===c.itemId),'Untracked active photograph prop collision');
  }
  setSceneEra(defaultYear);
});

function verifyOutdoorNavigation(year){
  setSceneEra(year);
  const step=.16,radius=.22,x0=site.lot.x0-.5,x1=site.lot.x1+.5,z0=site.lot.z0+.10,z1=site.street.z1-.4;
  const nx=Math.floor((x1-x0)/step)+1,nz=Math.floor((z1-z0)/step)+1,valid=new Uint8Array(nx*nz),seen=new Uint8Array(nx*nz),queue=[];
  const position=i=>[x0+(i%nx)*step,z0+Math.floor(i/nx)*step];
  for(let i=0;i<valid.length;i++){
    const [x,z]=position(i),floor=surfaceHeight(x,z);
    valid[i]=!colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
  }
  const seed=Math.round((12-z0)/step)*nx+Math.round((.8-x0)/step);assert.ok(valid[seed],'Front walk approach is blocked');seen[seed]=1;queue.push(seed);
  for(let head=0;head<queue.length;head++){
    const i=queue[head],x=i%nx,z=Math.floor(i/nx),next=[];
    if(x)next.push(i-1);if(x<nx-1)next.push(i+1);if(z)next.push(i-nx);if(z<nz-1)next.push(i+nx);
    for(const n of next)if(valid[n]&&!seen[n]){seen[n]=1;queue.push(n);}
  }
  const targets=[...activeItems(photoProps),...activeItems(backyard).filter(i=>['backyard-pool','backyard-hammock','backyard-child-swing','backyard-child-picnic-table','backyard-toddler-swing','backyard-horse-swing'].includes(i.id)||i.spatialScope==='rear-wall-planter')];
  for(const item of targets){
    const {min,max}=item.geometryBounds;
    assert.ok(queue.some(i=>{const [x,z]=position(i);return Math.hypot(Math.max(min[0]-x,0,x-max[0]),Math.max(min[2]-z,0,z-max[2]))<.75;}),`${item.name} has no reachable walking approach from the street`);
  }
}
for(const year of eraYears)check(`${year}: street and backyard routes reach the active photographed objects`,()=>verifyOutdoorNavigation(year));
setSceneEra(defaultYear);

check('both basketball hoops face the street and the small goal is toy-sized',()=>{
  for(const [x,y,z] of [[-11.8,1.17,-17.75],[(site.garage.x0+site.garage.x1)/2,3.45,site.garage.z1+.22]]){
    ray.set(new THREE.Vector3(x,y,z+1.5),new THREE.Vector3(0,0,-1));ray.far=1.7;
    const hit=ray.intersectObject(backyard.group,true).find(h=>h.object.isMesh);
    assert.ok(hit&&hit.face.normal.z>.9,'Backboard front must be visible from the street side');
    close(hit.point.z,z,.05,'backboard depth');
  }
  ray.far=Infinity;
  const toy=backyard.items.find(i=>i.id==='backyard-small-hoop');
  assert.ok(toy.geometryBounds.max[1]<1.45,'Toy hoop must remain below child-sized standing height');
  const mounted=backyard.colliders.filter(c=>c.itemId==='backyard-large-hoop');
  assert.ok(mounted.every(c=>c.minY>2.4),'Garage hoop must not create a freestanding pole or block bay access');
});

check('the family bookcase wall closes the unintended northern bypass',()=>{
  for(const z of [-10.05,-10.55,-11.15]){
    assert.ok(interior.colliders.some(c=>c.minX<.49&&c.maxX>.49&&c.minZ<z&&c.maxZ>z&&c.maxY>2),'Missing full-height wall above the bookcase');
    for(const side of [-1,1]){
      ray.set(new THREE.Vector3(.49+side*.6,1.45,z),new THREE.Vector3(-side,0,0));ray.far=.8;
      assert.ok(ray.intersectObject(interior.group,true).some(h=>h.object.isMesh),'Closed bypass has no visible wall face');
    }
  }
  ray.far=Infinity;
});

const eraResults={};
function verifyIndoorNavigation(year){
  interior.bedroomCloset.setOpen(true);
  interior.closet.setOpen(true);
  interior.closetDoors.setAllOpen(true);
  setSceneEra(year);
  let reachableRoomCount=0,navigationNodeCount=0,reachableFixtureCount=0;
  // Restrict this search to the indoor footprint. Going outside through one
  // door and re-entering another cannot conceal a disconnected internal plan.
  const step=.05,active=bodyColliders();
  const nx=Math.ceil((floorBounds.x1-floorBounds.x0)/step)+1,nz=Math.ceil((floorBounds.z1-floorBounds.z0)/step)+1;
  const valid=new Uint8Array(nx*nz),visited=new Uint8Array(nx*nz);
  const xy=index=>[floorBounds.x0+(index%nx)*step,floorBounds.z0+Math.floor(index/nx)*step];
  for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
    const x=floorBounds.x0+ix*step,z=floorBounds.z0+iz*step;
    if(pointInPolygon(x,z,floorPlan.footprint)&&blockers(x,z,active).length===0)valid[iz*nx+ix]=1;
  }
  function nearestValid(x,z){
    let best=-1,bestDistance=Infinity;
    const cx=Math.round((x-floorBounds.x0)/step),cz=Math.round((z-floorBounds.z0)/step);
    for(let iz=cz-2;iz<=cz+2;iz++)for(let ix=cx-2;ix<=cx+2;ix++){
      if(ix<0||iz<0||ix>=nx||iz>=nz)continue;
      const index=iz*nx+ix;if(!valid[index])continue;
      const p=xy(index),distance=Math.hypot(x-p[0],z-p[1]);
      if(distance<bestDistance){best=index;bestDistance=distance;}
    }
    return bestDistance<.11?best:-1;
  }
  const entry=floorPlan.rooms.find(room=>room.id==='entry');
  const seed=nearestValid(...entry.label);assert.ok(seed>=0,'Entry hall has no clear avatar position');
  const queue=new Int32Array(nx*nz);let head=0,tail=1;queue[0]=seed;visited[seed]=1;
  while(head<tail){
    const index=queue[head++],ix=index%nx,iz=Math.floor(index/nx);
    const candidates=[];
    if(ix>0)candidates.push(index-1);if(ix<nx-1)candidates.push(index+1);
    if(iz>0)candidates.push(index-nx);if(iz<nz-1)candidates.push(index+nx);
    for(const next of candidates){
      if(!valid[next]||visited[next])continue;
      // Four-neighbor edges cannot diagonally clip a door corner. Sampling
      // their midpoint additionally prevents crossing an unusually thin wall.
      const a=xy(index),b=xy(next);
      if(blockers((a[0]+b[0])/2,(a[1]+b[1])/2,active).length)continue;
      visited[next]=1;queue[tail++]=next;
    }
  }
  navigationNodeCount=tail;
  const failures=[];
  for(const room of floorPlan.rooms){
    const spawn=findRoomWalkPoint(room,active,floorPlan.floorY);
    if(!spawn){failures.push(`${room.name}: no free room-entry position`);continue;}
    const [x,z]=spawn,blocking=blockers(x,z,active);
    if(blocking.length){failures.push(`${room.name}: review point blocked by ${blocking.map(c=>c.name).join(', ')}`);continue;}
    const target=nearestValid(x,z);
    if(target<0||!visited[target])failures.push(`${room.name}: no route from entrance hall`);
    else reachableRoomCount++;
  }
  assert.equal(failures.length,0,failures.join('\n'));
  // The new rear entrances must join this same indoor-only component. A route
  // through the yard cannot conceal a washer blocking the utility threshold.
  for(const key of ['kitchenDoor','utilityDoor']){
    const door=house.group.userData[key],normal=door.normal;
    const target=nearestValid(door.x-normal[0]*.65,door.z-normal[2]*.65);
    assert.ok(target>=0&&visited[target],`${year}: ${key} cannot reach the entrance hall through the furnished interior`);
  }
  const utilityWall=floorPlan.walls.find(wall=>wall.id==='utility-kitchen');
  const utilityOpening=utilityWall.openings.find(opening=>opening.id==='utility-entry');
  assert.ok(utilityOpening,'The original utility-to-kitchen opening must remain');
  const utilityEntryX=utilityWall.a[0]+utilityOpening.center,utilityEntryZ=utilityWall.a[1];
  for(const side of [-1,1]){
    const target=nearestValid(utilityEntryX,utilityEntryZ+side*.35);
    assert.ok(target>=0&&visited[target],`${year}: relocated utility exterior door cannot reach the original utility-kitchen doorway`);
  }
  // Furnishings must also be approachable from the connected indoor floor.
  // This checks the actual collision grid rather than only item coordinates.
  for(const item of activeItems(furnishings).filter(i=>i.collide)){
    const c=furnishings.colliders.find(c=>c.furnishingId===item.id&&c.enabled!==false);assert.ok(c,`${item.name}: active furnishing has no enabled collision`);let nearest=Infinity;
    for(let i=0;i<tail;i++){
      const [x,z]=xy(queue[i]);
      const dx=Math.max(c.minX-x,0,x-c.maxX),dz=Math.max(c.minZ-z,0,z-c.maxZ);
      nearest=Math.min(nearest,Math.hypot(dx,dz));
      if(nearest<.50)break;
    }
    assert.ok(nearest<.90,`${item.name} has no reachable approach within 0.9 m`);reachableFixtureCount++;
  }
  let activeMeshes=0,activeVertices=0,activeInstances=0;
  scene.traverse(object=>{
    if((!object.isMesh&&!object.isLine)||!isVisible(object))return;
    activeMeshes++;activeVertices+=object.geometry.attributes.position.count;if(object.isInstancedMesh)activeInstances+=object.count;
  });
  eraResults[year]={reachableRooms:reachableRoomCount,reachableFurnishings:reachableFixtureCount,navigationNodes:navigationNodeCount,
    furnishingItems:activeItems(furnishings).length,furnishingColliders:furnishings.colliders.filter(c=>c.enabled!==false).length,
    photoProps:activeItems(photoProps).length,photoPropColliders:photoProps.colliders.filter(c=>c.enabled!==false).length,
    meshesAndLines:activeMeshes,vertices:activeVertices,instances:activeInstances};
}
for(const year of eraYears)check(`${year}: collision grid reaches every room, closet and active furnishing through the interior doorway network`,()=>verifyIndoorNavigation(year));
interior.closet.setOpen(false);
interior.bedroomCloset.setOpen(false);
interior.closetDoors.setAllOpen(false);
setSceneEra(defaultYear);

console.log(JSON.stringify({result:'passed',checks:results.length,defaultYear,meshesAndLines:eraResults[defaultYear].meshesAndLines,vertices:eraResults[defaultYear].vertices,instances:eraResults[defaultYear].instances,
  builtResources:{meshesAndLines:totalMeshCount,vertices:totalVertexCount,instances:totalInstanceCount,furnishingItems:furnishings.items.length,furnishingColliders:furnishings.colliders.length},
  reachableRooms:eraResults[defaultYear].reachableRooms,furnishingItems:eraResults[defaultYear].furnishingItems,backyardItems:activeItems(backyard).length,reachableFurnishings:eraResults[defaultYear].reachableFurnishings,navigationNodes:eraResults[defaultYear].navigationNodes,avatarRadius,gridResolution:.05,eras:eraResults,
  scope:'Geometry only; browser rendering, performance, and survey accuracy are not established.'},null,2));
