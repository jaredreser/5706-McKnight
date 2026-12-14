// Check actual model batches, including browser-only canvas lettering.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {applyPropertyColor} from '../dist/js/property-color.js';
import {buildJeep} from '../dist/js/army-jeep.js';
import {buildHouse} from '../dist/js/house.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';

const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require((process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules')+'/@napi-rs/canvas');}
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' should equal '+b);
globalThis.document={createElement:()=>canvas.createCanvas(1,1)};
const block=buildNeighborhood(T,site),jeep=buildJeep(T);
delete globalThis.document;
const {corner,dogFence,sleepingLabrador}=block.metadata;
const {stop,hydrant,blades}=corner;
assert(stop.z>site.street.z1&&hydrant.z<site.street.z0);
assert(stop.x<site.neighborhood.junction.x-site.neighborhood.junction.width/2);
near(hydrant.x,stop.x);
const home=site.house.main;
near(stop.yaw,Math.atan2((home.x0+home.x1)/2-stop.x,home.z1-stop.z));
assert.deepEqual(blades.map(b=>b.label),['Lansdowne','McKnight 5700']);
near(Math.abs(blades[0].yaw-blades[1].yaw),Math.PI/2);
assert(blades[1].height>blades[0].height);
applyPropertyColor(T,block.group,site.lot);
const faces=block.group.children.filter(m=>m.userData.streetSign);
assert.equal(faces.length,5);
for(const face of faces){
  assert(face.material.map.isCanvasTexture);
  assert(!face.material.userData.propertyColor);
}
const octagon=block.group.getObjectByName('STOP sign face');
assert.equal(octagon.geometry.attributes.position.count,8);
near(octagon.rotation.y,stop.yaw);
const enamel=block.group.getObjectByName('Fire hydrant vermilion enamel').material;
assert(enamel.color.r>enamel.color.g*4&&!enamel.userData.propertyColor);
assert.equal(dogFence.hostLotId,sleepingLabrador.hostLotId);
const lot=site.neighborhood.lots.find(lot=>lot.id===dogFence.hostLotId);
assert.deepEqual(dogFence.route[0],[site.lot.x0,site.drivewayGate.z]);
const [x,z]=dogFence.route.at(-1);
near(z,lot.frontZ-lot.depth);
assert(Math.abs(x-lot.houseX)<=lot.width/2);
assert.equal(block.colliders.filter(c=>c.itemId?.startsWith('onyx-yard-')).length,2);
console.log('PASS street labels, direction, color and fence endpoints');

const decals=jeep.group.getObjectByName('Jeep exterior stars and lettering');
const labels=decals.children.flatMap(m=>m.userData.parts);
assert.equal(labels.filter(n=>n.includes('star')).length,3);
assert.equal(labels.filter(n=>n.includes('stencil')).length,2);
assert.equal(labels.filter(n=>n.includes('recognition ring')).length,1);
const can=jeep.bodyGroup.children.find(m=>m.userData.parts.includes('rounded red jerry can'));
assert(can.material.color.r>can.material.color.g*4);
for(const role of ['parent','child','baby','parent']){
  jeep.setPerspective(role);
  assert.equal(decals.visible,role!=='parent');
  assert.equal(jeep.turretGroup.visible,role!=='parent');
  assert(jeep.bodyGroup.visible&&can.visible);
}
console.log('PASS Jeep lettering, stars and rear can for all viewpoints');

const house=buildHouse(T,site,{}),yard=buildBackyardMemories(T,site);
const {windowShelf,bugShelf}=house.group.userData.rearPhotoDetails;
const {familyWindow}=site.house.exteriorOpenings;
for(const shelf of [windowShelf,bugShelf])near(shelf.topY-site.yardHeight,.9144);
assert(bugShelf.centerX-bugShelf.width/2>familyWindow.x+familyWindow.width/2);
const {bugBox,strawberry}=yard.group.userData.patioGardenDetails;
const contents=[bugBox,strawberry].map(({id})=>yard.items.find(i=>i.id===id));
for(const [index,shelf] of [bugShelf,windowShelf].entries()){
  assert.equal(contents[index].supportId,shelf.id);
  near(contents[index].geometryBounds.min[1],shelf.topY);
}
const boxBounds=contents[0].geometryBounds;
assert(boxBounds.min[0]>bugShelf.centerX-bugShelf.width/2&&boxBounds.max[0]<bugShelf.centerX+bugShelf.width/2);
near(contents[1].x,windowShelf.wallX+.124);
near(contents[1].z,windowShelf.centerZ+.335);
assert(windowShelf.contents.includes('potted strawberry'));
assert(bugShelf.contents.includes('small plant in a tan pot'));
const {plants,blooms}=yard.group.userData.roseGardens;
for(const prefix of ['north-','garage-']){
  const later=plants.filter(r=>r.id.startsWith(prefix)&&r.era===1987);
  assert(later.some(r=>r.variant==='full')&&later.some(r=>r.variant==='open'));
}
assert(blooms.every(b=>b.width<.125),'Rose heads must stay smaller than 12.5 cm');
for(const year of [1981,1987,2026,1987]){
  house.setEra(year);yard.setEra(year);
  assert.equal(house.group.getObjectByName('house-historicalPatioShelf').visible,year!==2026);
  for(const item of contents)assert.equal(item.active,year!==2026);
}
console.log('PASS three-foot patio shelves, flower beds and era switches');
