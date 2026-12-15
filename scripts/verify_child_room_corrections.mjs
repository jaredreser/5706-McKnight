import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan,pointInPolygon} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {breakfastNookLayout} from '../dist/js/breakfast-layout.js';

const model=buildFurnishings(T,site,floorPlan),floor=floorPlan.floorY;
const item=id=>{const result=model.items.find(i=>i.id===id);assert(result,id);return result;};
const overlap=(a,b)=>[0,1,2].every(k=>a.geometryBounds.min[k]<b.geometryBounds.max[k]-.003&&a.geometryBounds.max[k]>b.geometryBounds.min[k]+.003);
const near=(a,b,tolerance=.0001)=>assert(Math.abs(a-b)<tolerance,`${a} != ${b}`);
const checks=[],check=(name,fn)=>{fn();checks.push(name);console.log('PASS '+name);};
const table=item('child-goldfish-table'),bowl=item('child-goldfish-bowl'),fish=model.items.filter(i=>i.goldfishIndex);

check('south-window fish table has clear physical space in both childhood arrangements',()=>{
  const window=item('child-window-dressing');
  assert(Math.abs(table.x-window.x)<.10,'The table is beside the southern window');
  assert(table.geometryBounds.max[2]<window.geometryBounds.min[2]-.05,'The table must not cut through the curtains');
  for(const id of ['child-rocking-chair','child-table','baby-woven-bassinet-1982','child-bed','child-headboard-shelves']){
    assert(!overlap(table,item(id)),'The new table overlaps '+id);
    assert(!overlap(bowl,item(id)),'The bowl overlaps '+id);
  }
  const room=floorPlan.rooms.find(r=>r.id==='child');
  for(const p of table.footprint)assert(pointInPolygon(...p,room.polygon),'The table leaves the room');
  assert.equal(table.collide,false);assert.equal(table.walkThrough,true);
  assert(!model.colliders.some(c=>['child-goldfish-table','child-goldfish-bowl',...fish.map(f=>f.id)].includes(c.furnishingId)),'The table or fish still block the visitor');
});

check('large open bowl rests on the tabletop and holds exactly two visible modeled goldfish',()=>{
  near(bowl.geometryBounds.min[1],table.geometryBounds.max[1]);
  assert.equal(bowl.supportId,table.id);assert.equal(bowl.fishCount,2);assert.equal(fish.length,2);
  assert(bowl.width>=.48&&bowl.height>=.50,'The photographed stemmed bowl includes its glass pedestal');
  assert.deepEqual(bowl.fishNames,['Sillundee','Killundee']);
  for(const f of fish){
    assert.equal(f.supportId,bowl.id);assert.equal(f.supportMode,'swimming');
    const fishWidth=f.geometryBounds.max[0]-f.geometryBounds.min[0];
    assert(fishWidth>.08&&fishWidth<.16,'Keep the approved small goldfish scale');
    assert(f.geometryBounds.min[1]>floor+.64+.175,'A fish intersects the red gravel');
    assert(f.geometryBounds.max[1]<floor+.64+bowl.waterLevel,'A fish protrudes above the waterline');
  }
  const names=[];
  model.group.traverse(o=>{if(o.userData.furnishingIds?.some(id=>fish.some(f=>f.id===id)))names.push(...o.userData.parts);});
  for(const i of [1,2])for(const part of ['plump oval body','upper fan tail','lower fan tail','dorsal fin','black pupil']){
    assert(names.includes(`Goldfish ${i} ${part}`),`Goldfish ${i} is missing its ${part}`);
  }
  const profile=bowl.waterProfile;
  const waterRadius=y=>{
    const j=profile.findIndex(([py])=>py>=y);assert(j>0,'Fish point outside the modeled water');
    const [ay,ar]=profile[j-1],[by,br]=profile[j];return ar+(br-ar)*(y-ay)/(by-ay);
  };
  model.group.traverse(o=>{
    if(!o.isMesh||!o.userData.furnishingIds?.some(id=>fish.some(f=>f.id===id)))return;
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-bowl.x,y=p.getY(i)-floor-.64,z=p.getZ(i)-bowl.z;
      assert(Number.isFinite(x+y+z));
      assert(Math.hypot(x,z)<waterRadius(y)+.002,'A goldfish cuts through the curved bowl wall');
    }
  });
});

check('the bowl uses simple transparent surfaces and the full addition follows the selected era',()=>{
  const materials=[];model.group.traverse(o=>{if(o.userData.furnishingIds?.includes(bowl.id))materials.push(o.material);});
  assert(materials.some(m=>m.name==='Goldfish bowl clear glass'&&m.transparent&&m.opacity<.2));
  assert(materials.some(m=>m.name==='Goldfish bowl pale clear water'&&m.transparent&&m.opacity<.2));
  assert(materials.some(m=>m.name==='Goldfish bowl red aquarium gravel'),'The bowl needs the photographed red gravel');
  assert(materials.some(m=>m.name==='Fishbowl green seaweed leaves'),'The bowl needs green seaweed');
  assert(materials.every(m=>m.isMeshStandardMaterial&&!m.transmission),'The fish bowl cannot add a costly transmission render');
  const names=model.interactives.find(target=>target.id==='child-goldfish-names');assert(names);
  for(const year of [1981,1987,2026]){
    model.setEra(year);
    assert.equal(names.isAvailable(),year!==2026);
    assert.equal(names.activate(),year!==2026?'These fish are named Sillundee and Killundee.':null);
    for(const i of [table,bowl,...fish])assert.equal(i.active,year!==2026);
    model.group.traverse(o=>{if(o.userData.furnishingIds?.some(id=>[table,bowl,...fish].some(i=>i.id===id)))assert.equal(o.visible,year!==2026);});
  }
});

check('the child breakfast set fits left of the backyard door and leaves the utility doorway clear',()=>{
  const kids=item('kitchen-kids-table'),corner=breakfastNookLayout.childCorner;
  near(kids.x,breakfastNookLayout.childTable.x);
  near(kids.z,breakfastNookLayout.childTable.z);
  const tray=item('kitchen-highchair-tray');
  for(const id of ['kitchen-child-water-cup','kitchen-child-food-cup']){
    const dish=item(id);
    assert(Math.abs(dish.x-tray.x)<tray.depth/2&&Math.abs(dish.z-tray.z)<tray.width/2,'Feeding dishes stay on the highchair tray');
  }
  const wall=floorPlan.walls.find(w=>w.id==='utility-kitchen'),door=wall.openings.find(o=>o.id==='utility-entry');
  const doorRight=wall.a[0]+door.center+door.width/2;
  const kitchen=floorPlan.rooms.find(r=>r.id==='kitchen');
  const exterior=site.house.exteriorOpenings.kitchenDoor;
  assert(kids.z<exterior.z&&kids.geometryBounds.max[0]<exterior.x-exterior.width-.25,'The tabletop sits left of the backyard door, outside its swing');
  assert(kids.geometryBounds.min[2]>corner.partitionZ+floorPlan.wallThickness/2+.03,'Table clears the straight partition');
  for(const i of [kids,...breakfastNookLayout.childChairs.map(c=>item(c.id)),...breakfastNookLayout.childStools.map(c=>item(c.id))]){
    assert(i.geometryBounds.min[0]>doorRight+.05,`${i.id} intrudes into the utility doorway`);
    assert(i.geometryBounds.max[0]<exterior.x-floorPlan.exteriorThickness-.02,`${i.id} intersects the exterior wall`);
    for(const p of i.footprint)assert(pointInPolygon(...p,kitchen.polygon),`${i.id} leaves the kitchen floor`);
    assert.equal(i.collide,false);
  }
  for(const year of [1981,1987]){
    model.setEra(year);
    for(const def of breakfastNookLayout.childStools)assert.equal(item(def.id).active,year===1981);
    for(const def of breakfastNookLayout.childChairs)assert.equal(item(def.id).active,year===1987);
  }
});

console.log(JSON.stringify({passed:true,checks:checks.length,fish:fish.map(f=>f.id),tableCenter:[table.x,table.z],scope:'Actual Three.js geometry, bounds, material and era checks'},null,2));
