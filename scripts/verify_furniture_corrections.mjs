// Exercise the corrected secretary and low garage platform as real geometry.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {livingWorkshop} from '../dist/js/living-workshop.js';
import {buildFrontCornerPieces} from '../dist/js/living-corner-pieces.js';
import {createFurnishingKit} from '../dist/js/furnishing-kit.js';
import {addGarageStorageDetails} from '../dist/js/garage-storage-details.js';
import {buildGarageContents} from '../dist/js/garage-contents.js';
import {buildHouse} from '../dist/js/house.js';

const near=(a,b,e=2e-5)=>assert(Math.abs(a-b)<e,`${a} should equal ${b}`);
const checks=[];
function check(name,fn){fn();checks.push(name);console.log('PASS '+name);}
const w=livingWorkshop(T,floorPlan);buildFrontCornerPieces(w,floorPlan);
const desk=w.kit.group.children.find(o=>o.userData.furnishingId==='living-lincoln-desk');
w.kit.group.updateMatrixWorld(true);
const parts=name=>desk.children.filter(o=>o.name===name);
const bounds=o=>new T.Box3().setFromObject(o);
check('photo-corrected secretary has a tall case above the working ledge and four angular legs',()=>{
  const b=bounds(desk),size=b.getSize(new T.Vector3());
  near(size.y,1.666*.85);assert(size.y>1.4*size.z,'The silhouette must be tall, not a low table');
  const ledge=bounds(parts('Lincoln secretary broad projecting writing ledge')[0]);
  const centerPanel=bounds(parts('Lincoln secretary fall-front recessed central panel')[0]);
  const upperDrawer=bounds(parts('Lincoln secretary single upper drawer')[0]);
  const cornice=bounds(parts('Lincoln secretary broad rounded cornice')[0]);
  const lowerDrawer=bounds(parts('Lincoln secretary lower drawer broad front')[0]);
  assert(lowerDrawer.max.y<ledge.min.y&&centerPanel.min.y>ledge.max.y);
  assert(upperDrawer.min.y>centerPanel.max.y&&cornice.min.y>upperDrawer.max.y);
  assert(ledge.max.x>centerPanel.max.x+.20,'The writing ledge projects toward the room');
  assert.equal(parts('Lincoln secretary tall chamfered leg shaft').length,4);
  assert.equal(parts('Lincoln secretary turned upper leg collar').length,4);
  assert.equal(parts('Lincoln secretary rounded turned foot').length,4);
  assert.equal(parts('Lincoln secretary lower drawer round wood knob').length,2);
  assert.equal(parts('Lincoln secretary small brass keyhole surround').length,2);
  assert(parts('Lincoln secretary tapered tassel fringe').length===1);
  assert(!desk.children.some(p=>/scalloped|curved mahogany leg/.test(p.name)),'The incorrect earlier table is removed');
  assert(b.min.x>floorPlan.frontRoomLayout.dividerX+floorPlan.wallThickness/2);
  assert(b.min.z>floorPlan.frontRoomLayout.northZ+floorPlan.wallThickness/2);
});
const living=w.kit.finish(),deskRecord=living.items.find(i=>i.id==='living-lincoln-desk');
check('secretary stays passable in both childhood eras and disappears in the future',()=>{
  assert.deepEqual(deskRecord.sourcePhotos,['IMG_0270.jpeg','IMG_0271.jpeg']);
  for(const year of [1981,1987,2026]){
    living.setEra(year);assert.equal(deskRecord.active,year!==2026);
    assert.equal(deskRecord.walkThrough,true);
    assert(!living.colliders.some(c=>c.furnishingId===deskRecord.id));
  }
});
const g=site.garage,gi=g.wallInset??.25;
const room={left:g.x0+gi+.18,right:g.x1-gi-.18,back:g.z0+gi+.18,front:g.z1-gi-.18};
const kit=createFurnishingKit(T,{floorY:g.wallY},'Test garage timber storage');
const storage=addGarageStorageDetails(T,kit,site,room);
const rack=kit.group.children.find(o=>o.userData.furnishingId==='garage-ceiling-timber-storage-shelf');
kit.group.updateMatrixWorld(true);
check('actual timber deck is exactly three feet above the floor, with long hangers and no floor legs',()=>{
  const planks=rack.children.filter(o=>o.name==='overhead shelf individual wood deck plank');
  assert.equal(planks.length,8);
  for(const plank of planks)near(bounds(plank).max.y-g.wallY,.9144);
  const hangers=rack.children.filter(o=>o.name==='overhead shelf long vertical timber ceiling hanger');
  assert.equal(hangers.length,4);
  for(const hanger of hangers){const b=bounds(hanger);assert(b.max.y-b.min.y>1.60);near(b.max.y,g.eaveY-.15);assert(b.min.y>g.wallY+.70);}
  assert(rack.children.some(o=>o.name==='overhead shelf west wall timber ledger'));
  assert.equal(storage.overheadShelf.floorPosts,0);
  near(storage.overheadShelf.deckAboveFloor,.9144);
  assert(bounds(rack).min.y>g.wallY+.75,'No support post reaches the floor');
});
const garage=buildGarageContents(T,site),shelf=garage.items.find(i=>i.id==='garage-ceiling-timber-storage-shelf');
const aabb=i=>new T.Box3(new T.Vector3(...i.geometryBounds.min),new T.Vector3(...i.geometryBounds.max));
check('the whole platform is near the west wall and clears the bench, saw, tricycle and wall ladder',()=>{
  const b=aabb(shelf);
  assert(b.min.x>=room.left-.01&&b.min.x<room.left+.04);
  const bench=garage.items.find(i=>i.id==='garage-workbench');
  assert(b.max.x<bench.geometryBounds.min[0]-.60,'Every shelf component must stay west of the workbench');
  for(const id of ['garage-workbench','garage-saw','garage-tricycle','garage-horizontal-aluminum-ladder']){
    assert(!b.intersectsBox(aabb(garage.items.find(i=>i.id===id))),`Platform intersects ${id}`);
  }
  for(const year of [1981,1987,2026]){
    garage.setEra(year);assert.equal(shelf.active,year!==2026);
    assert(!garage.colliders.some(c=>c.furnishingId===shelf.id));
  }
});
check('both moving garage doors remain clear of the lowered platform throughout travel',()=>{
  const house=buildHouse(T,site,{}),doors=house.garage.controls;
  const b=aabb(shelf);
  doors.setOpen(false,{immediate:true});doors.setOpen(true);
  for(let i=0;i<=100;i++){
    doors.update(.04);doors.group.updateMatrixWorld(true);
    doors.group.traverse(o=>{if(o.isMesh)assert(!b.intersectsBox(bounds(o)),`${o.name} hits the timber platform`);});
  }
});
console.log(`\n${checks.length} furniture correction groups passed.`);
