#!/usr/bin/env node
// Focused checks for era batching, stable collision state, and real supports.
// Uses the model builders without a DOM, WebGL context, source photos or network.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {createFurnishingKit} from '../dist/js/furnishing-kit.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildHouse} from '../dist/js/house.js';
import {buildInterior} from '../dist/js/interior.js';

const results=[];
function check(name,fn){fn();results.push(name);console.log(`PASS ${name}`);}
function close(actual,expected,tolerance=1e-6){assert(Math.abs(actual-expected)<=tolerance,`${actual} differs from ${expected}`);}
function meshes(root){const found=[];root.traverse(object=>{if(object.isMesh)found.push(object);});return found;}
function effectiveVisible(object){for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;}
function batchesFor(model,id){return meshes(model.group).filter(mesh=>mesh.userData.furnishingIds?.includes(id));}
function item(model,id){const found=model.items.find(record=>record.id===id);assert(found,`Missing ${id}`);return found;}
function visible(model,id,on){const batches=batchesFor(model,id);assert(batches.length,`Missing geometry for ${id}`);for(const mesh of batches)assert.equal(effectiveVisible(mesh),on,`${id}: batch visibility`);}
function eraState(model,year,shown=true){
  assert.equal(model.getEra(),year);
  for(const record of model.items)assert.equal(record.active,record.eras.includes(year)&&(record.visibleTo!=='child'||model.getPerspective()!=='parent'),`${record.id}: item era state`);
  for(const collider of model.colliders)assert.equal(collider.enabled,shown&&collider.eras.includes(year),`${collider.furnishingId}: collision era state`);
  for(const mesh of meshes(model.group))if(!shown)assert.equal(effectiveVisible(mesh),false,`${mesh.name}: comparison-hidden geometry`);
}
function footprintBounds(record){const x=record.footprint.map(point=>point[0]),z=record.footprint.map(point=>point[1]);return {minX:Math.min(...x),maxX:Math.max(...x),minZ:Math.min(...z),maxZ:Math.max(...z)};}
function horizontalOverlap(a,b){return a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;}

check('same-material meshes separate by era and neighbor ownership before batching',()=>{
  const kit=createFurnishingKit(THREE,{floorY:0},'Era batching fixture');
  const shared=kit.material('Era verification shared paint',0xaa7744);
  for(const [id,eras,spatialScope,x] of [['both',undefined,'lot',0],['baby',[1981],'lot',2],['child',[1987],'lot',4],['neighbor',undefined,'east-neighbor',6]]){
    const object=kit.item({id,roomId:'fixture',x,z:0,width:1,depth:1,height:1,eras,spatialScope});
    kit.box(object,`${id} solid`,1,1,1,0,.5,0,shared);
  }
  const model=kit.finish();assert.equal(model.group.children.length,4);
  for(const year of [1987,1981,1987]){
    model.setEra(year);eraState(model,year);
    for(const record of model.items)visible(model,record.id,record.eras.includes(year));
  }
  assert.equal(batchesFor(model,'neighbor')[0].userData.monochrome,true);
  for(const id of ['both','baby','child'])assert.equal(batchesFor(model,id)[0].userData.monochrome,false);
  model.setVisible(false);model.setEra(1981);eraState(model,1981,false);
  model.setVisible(true);eraState(model,1981);
  for(const bad of [1982,1984,1986,'1981',null])assert.throws(()=>model.setEra(bad),/1981 or 1987/);
  assert.equal(model.getEra(),1981);
});

check('playset seats, Time Machine and zip line follow their years without invisible interactions',()=>{
  const travelledYears=[],backyard=buildBackyardMemories(THREE,site,year=>travelledYears.push(year)),originalColliders=[...backyard.colliders];
  const travel=backyard.interactives.find(control=>control.id==='driveway-travel');assert(travel);
  for(const year of [1987,1981,1987,1981]){
    backyard.setEra(year);eraState(backyard,year);
    // The timber frame is present in both years. The belt itself is early only.
    const frame=batchesFor(backyard,'backyard-fort-swings');
    assert(frame.some(effectiveVisible));
    for(const mesh of frame)assert.equal(effectiveVisible(mesh),mesh.userData.eras.includes(year));
    visible(backyard,'backyard-toddler-swing',year===1981);
    visible(backyard,'backyard-horse-swing',year===1987);
    visible(backyard,'backyard-child-picnic-table',true);
    visible(backyard,'driveway-time-machine',year===1987);
    visible(backyard,'backyard-cable-car',year===1987);
    visible(backyard,'backyard-cable-tree',true);
    assert.equal(travel.isAvailable(),year===1987);
    if(year===1981){assert.equal(travel.activate(),null);assert.deepEqual(travelledYears,[]);}
    visible(backyard,'backyard-yellow-booster-1981',year===1981);
    for(const id of ['backyard-toddler-swing','backyard-horse-swing']){
      assert(!backyard.colliders.some(c=>c.itemId===id),id+' remains passable in both years');
    }
    assert.equal(backyard.colliders.length,originalColliders.length);
    backyard.colliders.forEach((c,i)=>assert.equal(c,originalColliders[i]));
  }
  backyard.setVisible(false);backyard.setEra(1987);eraState(backyard,1987,false);
  assert.equal(travel.isAvailable(),false,'A hidden Time Machine has no active prompt');
  backyard.setVisible(true);eraState(backyard,1987);
  travel.activate();assert.deepEqual(travelledYears,[2026]);
  assert.throws(()=>backyard.setEra(1984),/1981 or 1987/);
  assert.equal(backyard.getEra(),1987);
});

const tvTexture=new THREE.Texture(),powerCalls=[];
const furnishings=buildFurnishings(THREE,site,floorPlan,{tvSlideshow:{texture:tvTexture},onTVPowerChange:on=>powerCalls.push(on)});
const props=buildPhotoProps(THREE,site);
const laterIds=['breakfast-chair-east','kitchen-child-chair-west','kitchen-child-chair-south','family-window-chair-right','family-mcintosh-right','family-mcintosh','family-window-chair','family-remote-table','family-magazine-rack','child-closet-craft-shelf','child-battle-bones','child-play-doh-can','family-green-padded-chair','family-chair-chevron-afghan','family-telephone-table','family-cream-corded-telephone','family-telephone-coiled-cord','family-glass-reading-lamp','family-telephone-table-stemmed-glass','family-drawing-portrait','family-drawing-landscape','family-drawing-abstract','child-bed','child-patchwork-quilt','child-headboard-shelves','child-yellow-drummer-lamp','child-shelf','child-blue-soldier-lamp','child-stuffed-tiger','child-red-yarn-rag-doll','child-yellow-cloth-animal','child-reser-shirt','child-painted-shirt','child-family-portraits','child-taekwondo-uniform','child-comic-stack','child-table-comic','child-slot-car-racing-set','child-racing-controller','child-racing-controller-cord','child-cream-upright-toy'];
const babyIds=['kitchen-breakfast-highchair','kitchen-highchair-tray','kitchen-child-stool-west','kitchen-child-stool-south','family-armchair-west','family-armchair-tv-right','family-sofa-panda','family-wooden-crib-1981','family-crib-star-cloud-mobile-1981','child-crib-1982','child-yellow-drummer-lamp-1982','child-blue-soldier-lamp-1982','child-changing-dresser-1982','child-changing-top-cloth-1982','child-changing-pad-1982','child-baby-powder-1982','child-nursery-lamp-stand-1982','child-rainbow-mobile-1982','baby-woven-bassinet-1982','baby-walker-1982'];
const sharedIds=['living-village-painting','child-airplane-needlepoint','family-corner-hex-table','family-corner-brass-urn-lamp','child-photo-carpet','child-small-brown-plush','child-table','hall-bath-orange-cup','hall-bath-turquoise-container','family-yamaha','family-record-console','living-lincoln-desk','dining-decanter-table','dining-corner-decanter','kitchen-buffet','breakfast-chair-north','breakfast-chair-south','kitchen-peninsula-upper-end'];

check('every kitchen counter and backsplash switches between white in 1981 and navy tile in 1987',()=>{
  const batches=meshes(furnishings.group);
  const count=part=>batches.filter(effectiveVisible).reduce((n,m)=>n+(m.userData.parts||[]).filter(s=>s.includes(part)).length,0);
  for(const year of [1987,1981,1987]){
    furnishings.setEra(year);
    const surfaces=['sink-wall','range-wall','microwave-counter','range-landing','stove','sink','dishwasher','prep-counter','peninsula','cookie-counter','serving-ledge'];
    const ledge=item(furnishings,'kitchen-serving-ledge');
    assert(ledge.active);
    assert(batches.filter(effectiveVisible).some(m=>m.userData.parts?.includes('Oak breakfast return')));
    const finish=year===1981?/kitchen white laminate/:/navy glazed counter tile/;
    const owners=new Set(batches.filter(m=>effectiveVisible(m)&&finish.test(m.material.name)).flatMap(m=>m.userData.furnishingIds));
    assert.deepEqual(owners,new Set(surfaces.map(id=>'kitchen-'+id)));
    for(const part of ['white slab','White backsplash','Early white riser'])assert.equal(count(part)>0,year===1981,part);
    for(const part of ['navy ceramic top tile','rounded nosing','Blue square backsplash tile','Ivory backsplash joints','Raised step dark ceramic riser tile'])assert.equal(count(part)>0,year===1987,part);
    assert.equal(count('Unbroken blue backsplash'),0,'Video references show square vertical tiles');
    assert.equal(count('raised stove control panel'),0,'Cooktop controls sit on the horizontal surface');
    for(const part of ['Quasar nameplate','White faucet aerator','Slender auxiliary tap','Tall coral key'])assert.equal(count(part),1,part);
    assert.equal(count('Clear glass with rolled shoulder'),3);
    assert.equal(count('Blue placemat'),year===1981?4:0);
    assert.equal(count('Brass bud vase'),year===1981?1:0);
    assert(count('H hinge leaf')>20&&count('Curved iron grip')>10);
    const sink=item(furnishings,'kitchen-sink');
    assert(item(furnishings,'kitchen-microwave-counter').z>sink.z);
    assert(item(furnishings,'kitchen-dishwasher').z<sink.z);
    assert.match(furnishings.getRoomSummary('kitchen'),/peninsula/);
  }
});

check('breakfast table footprint is identical in both years and the full peninsula clears the nook',()=>{
  const table=item(furnishings,'kitchen-breakfast-table');
  const reference={x:table.x,z:table.z,width:table.width,depth:table.depth,height:table.height,yaw:table.yaw};
  assert.deepEqual(table.eras,[1981,1987]);
  for(const year of [1981,1987]){
    furnishings.setEra(year);
    const now=item(furnishings,'kitchen-breakfast-table');
    for(const [key,value] of Object.entries(reference))close(now[key],value);
    assert(now.active);
    for(const id of ['kitchen-breakfast-table','kitchen-kids-table']){
      const batches=batchesFor(furnishings,id);
      if(id==='kitchen-breakfast-table')assert(batches.some(mesh=>mesh.userData.eras.length===2),`${id}: shared furniture geometry`);
      else assert(batches.every(mesh=>mesh.userData.eras.length===1),`${id}: blue and wooden table geometry have distinct eras`);
      for(const mesh of batches)assert.equal(effectiveVisible(mesh),mesh.userData.eras.includes(year),`${id}: tabletop era visibility`);
    }
    const parts=meshes(furnishings.group).filter(effectiveVisible).flatMap(mesh=>mesh.userData.parts??[]);
    assert.equal(parts.includes('Dark blue child table softly eased square-corner top'),year===1981);
    assert.equal(parts.includes('Child table rounded natural wood top'),year===1987);
    for(const name of ['Basket horizontal woven strand','Caddy pale raised hand grip','Magazine cover pale ground','Pencil cup hollow pale ceramic body'])assert.equal(parts.includes(name),year===1987,`${name}: later tabletop only`);
    for(const id of ['kitchen-child-water-cup','kitchen-child-food-cup'])visible(furnishings,id,year===1981);
    const peninsula=item(furnishings,'kitchen-peninsula');
    assert(!horizontalOverlap(footprintBounds(now),footprintBounds(peninsula)),'Table must sit north of the full peninsula');
    assert(peninsula.geometryBounds.max[0]>floorPlan.rooms.find(r=>r.id==='kitchen').label[0],'Peninsula reaches the room center');
    const prep=item(furnishings,'kitchen-prep-counter');
    assert(peninsula.geometryBounds.max[0]-prep.geometryBounds.max[0]>1.085,'Projecting part exceeds twice the prior 0.5425 m');
    const upper=item(furnishings,'kitchen-peninsula-upper-end');
    assert(upper.bottom>peninsula.height+.45,'Added upper cabinet leaves an open gap');
    assert(upper.geometryBounds.max[0]>=peninsula.geometryBounds.max[0]-.03,'Own upper cabinet reaches the extended tip');
    const child=item(furnishings,'kitchen-kids-table'),buffet=item(furnishings,'kitchen-buffet');
    assert(child.x>now.x&&child.z<now.z&&buffet.x<now.x&&buffet.z<now.z,'NE child table and NW buffet');
    const wall=floorPlan.walls.find(w=>w.id==='utility-kitchen'),door=wall.openings.find(o=>o.id==='utility-entry');
    assert(wall.a[0]+door.center+door.width/2<child.x-child.width/2,'Utility entry stays west of the child table');
  }
  furnishings.setEra(1987);
});

check('1987 defaults and 1981 substitutions show exactly the intended bedroom and family-room furniture, drawings and outfits',()=>{
  assert.equal(furnishings.getEra(),1987);assert.equal(props.getEra(),1987);
  for(const year of [1987,1981,1987]){
    furnishings.setEra(year);eraState(furnishings,year);
    for(const id of ['child-glider-sweater','child-red-striped-polo']){
      visible(furnishings,id,false);
      assert.equal(item(furnishings,id).active,year===1987);
    }
    for(const id of laterIds)visible(furnishings,id,year===1987);
    for(const id of babyIds)visible(furnishings,id,year===1981);
    for(const id of sharedIds)visible(furnishings,id,true);
    assert.match(furnishings.getRoomSummary('child'),year===1981?/crib/:/yellow bed/i);
    if(year===1981)assert.doesNotMatch(furnishings.getRoomSummary('child-closet'),/shirt|uniform|comic/i);
  }
  for(const record of furnishings.items.filter(record=>record.supportId==='child-bed'||record.supportId==='child-patchwork-quilt'||record.supportId==='child-headboard-shelves'))assert.deepEqual(record.eras,[1987],`${record.id}: hidden support cannot leave floating details`);
});

check('Home-video seating, original hi-fi and four book rows use the right years and positions',()=>{
  for(const year of [1981,1987,1981,1987]){
    furnishings.setEra(year);
    const get=id=>item(furnishings,'family-'+id);
    const parts=meshes(furnishings.group).filter(effectiveVisible).flatMap(m=>m.userData.parts??[]);
    const count=name=>parts.filter(s=>s===name).length;
    const late=year===1987;
    // Only the needlepoint pillows on the living room sofa change by year.
    const front=batchesFor(furnishings,'living-former-family-sofa').filter(effectiveVisible).flatMap(m=>m.userData.parts??[]);
    assert(front.includes('Continuous checked upholstered back')&&front.includes('Carved wood crest over the upholstered back'));
    assert.equal(front.includes('Original photographed fish and octopus needlepoint pillow soft front'),late);
    assert.equal(count('Pink end pillow soft front'),late?2:0);
    assert.equal(count('Loose powder blue back soft front'),late?3:0);
    assert.equal(count('Original photographed fish and octopus needlepoint pillow soft front'),1,'The needlepoint pillows move to the green living room sofa in 1987');
    assert.equal(count('Handheld remote'),late?2:0);
    assert.equal(count('Splayed magazine rack spindle'),late?18:0);
    assert.equal(count('Inset black loudspeaker cloth'),late?2:0);
    assert.equal(count('Oak shelf with rolled front edge'),6);
    assert.equal(count('Display plate'),2);
    assert.equal(count('Raised concentric textured ring'),3);
    assert.equal(count('Bent chrome S tonearm'),1);
    assert.equal(count('Power pushbutton'),1);
    const left=get(late?'window-chair':'armchair-west'),right=get(late?'window-chair-right':'armchair-tv-right');
    const tv=get('console-tv').geometryBounds;
    assert(left.geometryBounds.max[0]<tv.min[0]&&right.geometryBounds.min[0]>tv.max[0]);
    for(const dim of ['width','height','depth'])close(left[dim],right[dim]);
    assert(left.walkThrough&&right.walkThrough);
    const neighbor=late?get('mcintosh-right'):item(furnishings,'baby-wooden-rocking-horse');
    assert(right.geometryBounds.max[0]<neighbor.geometryBounds.min[0]);
    assert(neighbor.geometryBounds.max[0]<get('record-console').geometryBounds.min[0]);
    if(late)for(const tape of ['disney-vhs-box','pinocchio-vhs-face-up','neverending-story-vhs'])
      assert(right.geometryBounds.max[2]<get(tape).geometryBounds.min[2]);
    assert(get('mcintosh').x<get('window-chair').x&&get('window-chair').x<get('console-tv').x);
    assert(get('sofa').x<get('remote-table').x&&get('remote-table').x<get('magazine-rack').x);
    close(get('yamaha').z,get('bookshelf').z);
    assert.equal(get('yamaha').supportId,'family-bookshelf');
    assert.deepEqual(furnishings.items.filter(i=>i.active&&i.supportId==='family-end-table').map(i=>i.id),['package-geographic-'+year],'The center table holds only the matching issue');
    assert(get('bookshelf').height>2.18);
    close(get('yamaha').geometryBounds.min[1],floorPlan.floorY+get('yamaha').supportTopAboveFloor);
  }
});

check('crib remains inside the existing bed footprint with a flat low mattress and clear floor toy',()=>{
  const crib=item(furnishings,'child-crib-1982'),bed=item(furnishings,'child-bed');
  const a=footprintBounds(crib),b=footprintBounds(bed);
  assert(a.minX>=b.minX&&a.maxX<=b.maxX&&a.minZ>=b.minZ&&a.maxZ<=b.maxZ);
  assert(crib.geometryBounds.min[0]>=a.minX-1e-6&&crib.geometryBounds.max[0]<=a.maxX+1e-6);
  assert(crib.geometryBounds.min[2]>=a.minZ-1e-6&&crib.geometryBounds.max[2]<=a.maxZ+1e-6);
  close(crib.geometryBounds.min[1],floorPlan.floorY);
  close(crib.geometryBounds.max[1],floorPlan.floorY+1.04);
  const batch=batchesFor(furnishings,crib.id),parts=batch.flatMap(mesh=>mesh.userData.parts);
  assert(parts.some(name=>name==='low flat yellow crib mattress'));
  assert(!parts.some(name=>/pillow|bolster|quilt|bumper|plush/i.test(name)));
  const mattress=batch.find(mesh=>mesh.material.name==='1981 crib flat yellow mattress cover');
  const bounds=new THREE.Box3().setFromObject(mattress);close(bounds.max.y,floorPlan.floorY+.37);
  assert(!horizontalOverlap(a,footprintBounds(item(furnishings,'child-small-brown-plush'))));
});

check('1981 lamps rest on the photographed pale cabinet and the northern drawer chest',()=>{
  const lamps=[];
  for(const [lampId,supportId] of [['child-blue-soldier-lamp-1982','child-nursery-lamp-stand-1982'],['child-yellow-drummer-lamp-1982','child-drawers']]){
    const lamp=item(furnishings,lampId),shelf=item(furnishings,supportId),support=footprintBounds(shelf),bounds=footprintBounds(lamp);lamps.push(lamp);
    assert.equal(lamp.supportId,shelf.id);
    assert(bounds.minX>=support.minX&&bounds.maxX<=support.maxX&&bounds.minZ>=support.minZ&&bounds.maxZ<=support.maxZ);
    close(lamp.geometryBounds.min[1],floorPlan.floorY+shelf.height);
    close(lamp.uniformScale,.82);
    assert.deepEqual(lamp.eras,[1981]);assert(shelf.eras.includes(1981));
  }
  assert(!horizontalOverlap(...lamps.map(footprintBounds)));
});

check('comparison and cutaway remain independent of era without re-enabling hidden collisions',()=>{
  furnishings.setCutaway(true);
  for(const year of [1981,1987]){
    furnishings.setVisible(false);furnishings.setEra(year);eraState(furnishings,year,false);
    furnishings.setVisible(true);eraState(furnishings,year);
    visible(furnishings,'child-photo-wall-finish',false);
    visible(furnishings,'family-drawing-portrait',false);
    visible(furnishings,year===1981?'child-crib-1982':'child-bed',true);
  }
  furnishings.setCutaway(false);visible(furnishings,'child-photo-wall-finish',true);visible(furnishings,'family-drawing-portrait',true);
});

check('carriage, spring horse and Mom’s child-seat bicycle appear only in 1981 while the red bicycle appears only in 1987',()=>{
  const colliders=props.colliders,saved=[...colliders];
  for(const year of [1987,1981,1987]){
    props.setEra(year);eraState(props,year);
    visible(props,'photo-red-bicycle',year===1987);
    visible(props,'photo-baby-carriage',year===1981);
    close(item(props,'photo-baby-carriage').yaw,Math.PI);
    visible(props,'photo-spring-horse',year===1981);
    const horse=item(props,'photo-spring-horse');
    close(horse.yaw,Math.PI/2);
    assert(Math.abs(site.lot.x1-horse.geometryBounds.max[0]-.61)<.035);
    for(const c of colliders.filter(c=>c.itemId===horse.id))assert(c.minX>7.4&&c.maxX<site.lot.x1);
    visible(props,'photo-mothers-bicycle',year===1981);
    props.setVisible(false);props.setEra(year===1981?1987:1981);eraState(props,props.getEra(),false);
    props.setEra(year);props.setVisible(true);eraState(props,year);
  }
  assert.equal(props.colliders,colliders);assert.deepEqual(props.colliders,saved);
});

check('breakfast cereal, refrigerator contents and working hinge follow both kitchens',()=>{
  const door=furnishings.interactives.find(c=>c.id==='kitchen-fridge-door');
  const panel=batchesFor(furnishings,'kitchen-fridge').find(m=>m.userData.motion==='fridge-door');
  const fridge=item(furnishings,'kitchen-fridge');
  for(const year of [1981,1987]){
    furnishings.setEra(year);
    assert.equal(door.getState().progress,0);
    const cereal=item(furnishings,'package-cheerios-'+year);
    close(cereal.yaw,.48);
    close(Math.hypot(-6.316+7.465,-9.935+10.195)-Math.hypot(cereal.x+7.465,cereal.z+10.195),18*.0254);
    const stamped=year===1981?'package-fisher-price-1981':'child-battle-bones';
    assert(item(furnishings,stamped).active);
    for(const id of ['package-heinz','package-frenchs']){
      const p=item(furnishings,id);
      assert(p.active&&p.supportId===fridge.id);
      const ray=new THREE.Raycaster(new THREE.Vector3(p.x,p.geometryBounds.min[1]+.01,p.z),new THREE.Vector3(0,-1,0),0,.012);
      furnishings.group.updateMatrixWorld(true);
      const hit=ray.intersectObjects(batchesFor(furnishings,fridge.id).filter(effectiveVisible),false)[0];
      assert(hit&&Math.abs(hit.point.y-p.geometryBounds.min[1])<.0001);
    }
    door.activate();furnishings.update(.28);
    assert(panel.rotation.y>0&&panel.rotation.y<Math.PI/2);
    furnishings.update(.4);close(panel.rotation.y,Math.PI/2);
    door.activate();furnishings.update(.65);close(panel.rotation.y,0);
    door.setOpen(true);
  }
  furnishings.setEra(2026);assert(!door.isAvailable());close(panel.rotation.y,0);
  furnishings.setEra(1987);
});

check('era switching preserves renderer resources, stable collider objects and television power',()=>{
  const array=furnishings.colliders,colliderRefs=[...array],records=furnishings.items,recordRefs=[...records];
  const objects=meshes(furnishings.group),resources=objects.map(mesh=>({mesh,geometry:mesh.geometry,material:mesh.material,map:mesh.material.map}));
  const tv=furnishings.interactives.find(interactive=>interactive.id==='family-tv-power');assert(tv);
  assert.equal(tv.getState().on,true);assert(resources.some(resource=>resource.map===tvTexture));
  const firstCalls=powerCalls.length;
  for(const year of [1981,1987,1981,1987])furnishings.setEra(year);
  assert.equal(tv.getState().on,true);assert.equal(powerCalls.length,firstCalls);
  tv.activate();assert.equal(tv.getState().on,false);const offCalls=powerCalls.length;
  furnishings.setEra(1981);furnishings.setEra(1987);
  assert.equal(tv.getState().on,false);assert.equal(powerCalls.length,offCalls);
  tv.activate();assert.equal(tv.getState().on,true);
  assert.equal(furnishings.colliders,array);assert.equal(furnishings.items,records);
  colliderRefs.forEach((collider,index)=>assert.equal(furnishings.colliders[index],collider));
  recordRefs.forEach((record,index)=>assert.equal(furnishings.items[index],record));
  assert.deepEqual(meshes(furnishings.group),objects);
  for(const resource of resources){assert.equal(resource.mesh.geometry,resource.geometry);assert.equal(resource.mesh.material,resource.material);assert.equal(resource.mesh.material.map,resource.map);}
  assert.throws(()=>furnishings.setEra(1983),/1981 or 1987/);assert.equal(furnishings.getEra(),1987);
});

check('the actual east-neighbor cable tree has separate forced-monochrome batches',()=>{
  const backyard=buildBackyardMemories(THREE,site),tree=item(backyard,'backyard-cable-tree');
  assert.match(tree.spatialScope,/neighbor/i);
  for(const mesh of batchesFor(backyard,tree.id)){
    assert.equal(mesh.userData.monochrome,true);
    for(const id of mesh.userData.furnishingIds)assert.equal(item(backyard,id).monochrome,true);
  }
});

check('both eras retain clear furnished kitchen and utility entrances with stable door colliders and a sealed old opening',()=>{
  const materials={};
  for(const name of ['roof','brick','trim','siding','glass','dark','concrete','metal','wood','screen']){
    const material=new THREE.MeshStandardMaterial({color:0x777777});material.name=`era-door-${name}`;material.userData.role=name;materials[name]=material;
  }
  const house=buildHouse(THREE,site,materials),interior=buildInterior(THREE,site,floorPlan),backyard=buildBackyardMemories(THREE,site);
  const originalArray=house.colliders,originalReferences=[...originalArray];
  // This snapshot models app.js, which collects collider references once.
  const colliders=[...house.colliders,...interior.colliders,...furnishings.colliders,...props.colliders,...backyard.colliders];
  const blockers=(x,z)=>{
    const floor=surfaceHeight(x,z);
    return colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22);
  };
  const doors=[['kitchenDoor',[1,0,0]],['utilityDoor',[0,0,-1]],['garageSideDoor',[1,0,0]]];
  for(const year of [1987,1981,1987]){
    furnishings.setEra(year);props.setEra(year);backyard.setEra(year);
    for(const open of [false,true]){
      house.setDoorsOpen(open);
      assert.equal(house.colliders,originalArray);originalReferences.forEach((c,i)=>assert.equal(house.colliders[i],c,'Door toggles must update the originally registered collider objects'));
      for(const [key,normal]of doors){
        const door=house.group.userData[key],leaf=house.group.getObjectByName('house-'+key);assert(door&&leaf,`Missing ${key}`);assert.deepEqual(door.normal,normal);
        assert(effectiveVisible(leaf));
        assert.equal(Math.abs(leaf.rotation.y),open?Math.PI/2:0);
        if(!open)assert(blockers(door.x,door.z).some(c=>c.name.startsWith('closed')),`${year}: closed ${key} loses collision`);
        else for(let d=-.70;d<=.80;d+=.05){
          const hits=blockers(door.x+normal[0]*d,door.z+normal[2]*d);
          assert.equal(hits.length,0,`${year}: ${key} is blocked by active furniture or an obsolete wall: ${hits.map(c=>c.name).join(', ')}`);
        }
      }
      const west=site.house.main.x0+site.house.wallInset;
      assert(blockers(west,-13.35).some(c=>!c.name.startsWith('closed')),`${year}: door visibility state reopened the former driveway hole`);
    }
  }
});

console.log(`\n${results.length} era checks passed. Furnishings: ${furnishings.items.length} records and ${furnishings.colliders.length} stable colliders. Photo props: ${props.items.length} records and ${props.colliders.length} stable collision parts.`);
