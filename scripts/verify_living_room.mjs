import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {floorPlan,pointInPolygon} from '../dist/js/floorplan.js';
import {site} from '../dist/js/site.js';
import {buildLivingRoom} from '../dist/js/living-room.js';
import {buildTVRoomFurniture} from '../dist/js/tv-room-furniture.js';
import {livingMaterials,dresserGlass} from '../dist/js/living-dresser.js';
import {projectMirror} from '../dist/js/bedroom-mirror.js';

const maps={};
for(const art of livingMaterials){
  const data=await readFile(art.url);
  assert.equal(data.toString('ascii',8,12),'WEBP');
  maps[art.textureKey]=new T.Texture();
}
const m=buildLivingRoom(T,floorPlan,maps);
const item=k=>m.items.find(i=>i.id==='living-'+k);
const bounds=k=>item(k).geometryBounds;
const mesh=name=>m.group.children.find(o=>o.material.name===name);
const near=(a,b,e=.002)=>assert(Math.abs(a-b)<e,a+' should equal '+b);
const furniture=['chest','accent-chair','serving-table','buffet','round-cabinet'];
assert.equal(m.items.length,18);
near(bounds('chest').max[1]-floorPlan.floorY,3*.3048);
const hall=floorPlan.walls.find(w=>w.id==='living-entry-hall');
const door=hall.openings.find(o=>o.id==='living-entry');
assert(bounds('chest').min[2]>hall.a[1]+door.center+door.width/2);
for(const year of [1981,1987]){
  m.setEra(year);
  assert(m.items.every(i=>i.active));
  assert(m.group.children.every(o=>o.visible));
  assert.deepEqual(new Set(m.colliders.filter(c=>c.enabled).map(c=>c.furnishingId)),
    new Set(['living-chest','living-buffet','living-round-cabinet']));
  for(const id of ['living-accent-chair','living-serving-table','living-lincoln-desk','dining-decanter-table']){
    assert.equal(m.items.find(i=>i.id===id).walkThrough,true,id+' stays visible but passable');
    assert(!m.colliders.some(c=>c.furnishingId===id),id+' must not regain a collision box after an era change');
  }
}
// The two restored pieces occupy the north corners on opposite sides of
// the short divider; the decanter is supported by its own dining-room table.
const desk=item('lincoln-desk'),decanterTable=m.items.find(i=>i.id==='dining-decanter-table'),
  diningDecanter=m.items.find(i=>i.id==='dining-corner-decanter');
assert(desk&&decanterTable&&diningDecanter);
near(desk.z,decanterTable.z);
near(desk.yaw,Math.PI/2);near(decanterTable.yaw,-Math.PI/2);
assert(desk.x<floorPlan.frontRoomLayout.livingCenterX&&desk.z<floorPlan.frontRoomLayout.northZ+1);
assert(decanterTable.x>floorPlan.frontRoomLayout.diningCenterX&&decanterTable.z<floorPlan.frontRoomLayout.northZ+1);
assert(desk.geometryBounds.min[0]>floorPlan.frontRoomLayout.dividerX+floorPlan.wallThickness/2);
assert(decanterTable.geometryBounds.max[0]<floorPlan.frontRoomLayout.dividerX-floorPlan.wallThickness/2);
assert.equal(diningDecanter.supportId,decanterTable.id);
near(diningDecanter.geometryBounds.min[1],decanterTable.geometryBounds.max[1],.00001);
for(const record of [desk,decanterTable,diningDecanter]){
  const room=floorPlan.rooms.find(r=>r.id===record.roomId);
  assert(record.footprint.every(([x,z])=>pointInPolygon(x,z,room.polygon)),record.id+' belongs inside its room');
}
const televisionFurniture=buildTVRoomFurniture(T,site,floorPlan,maps);
const earlySofa=televisionFurniture.items.find(i=>i.id==='family-sofa'),
  movedSofa=televisionFurniture.items.find(i=>i.id==='living-former-family-sofa');
assert(earlySofa&&movedSofa);
for(const dimension of ['width','depth'])near(movedSofa[dimension],earlySofa[dimension]);
assert(movedSofa.height>.98);
assert.match(movedSofa.name,/green sofa/);
const village=televisionFurniture.items.find(i=>i.id==='living-village-painting');
near(village.width,1.4*.8);near(village.height,1.05*.8);near(village.x,movedSofa.x);
assert(village.geometryBounds.min[1]>movedSofa.geometryBounds.max[1]);
assert.equal(movedSofa.roomId,'living');near(movedSofa.yaw,0);
assert(movedSofa.geometryBounds.min[2]>floorPlan.frontRoomLayout.northZ+floorPlan.wallThickness/2);
assert(movedSofa.geometryBounds.min[2]<floorPlan.frontRoomLayout.northZ+.15);
assert(movedSofa.geometryBounds.min[0]>desk.geometryBounds.max[0]+.50,'Relocated sofa clears the desk');
assert(!televisionFurniture.items.some(i=>i.supportId==='family-end-table'),'Center table is completely empty');
assert.deepEqual(televisionFurniture.group.userData.photoDetails.tableDetailIds,[]);
for(const year of [1981,1987]){
  televisionFurniture.setEra(year);
  assert.equal(earlySofa.active,true);
  assert(movedSofa.active&&village.active);
  assert.equal(movedSofa.walkThrough,true);
  assert(!televisionFurniture.colliders.some(c=>c.furnishingId===movedSofa.id),'The relocated sofa remains passable in either era');
}
for(let i=1;i<furniture.length;i++){
  assert(bounds(furniture[i]).max[0]<bounds(furniture[i-1]).min[0],furniture[i]+' order and separation');
}
for(const [base,contents] of [
  ['chest',['woodcarving','books','lamp']],
  ['serving-table',['silver']],
  ['buffet',['dresser-mirror','carriage','crystal-decanter','crystal-goblet','crystal-bowl']],
  ['round-cabinet',['hatchling']]
]){
  for(const name of contents){
    assert.equal(item(name).supportId,item(base).id);
    near(bounds(name).min[1],bounds(base).max[1],.006);
    assert(!item(name).collide);
    for(const j of [0,2]){
      assert(bounds(name).min[j]>=bounds(base).min[j]-.025&&bounds(name).max[j]<=bounds(base).max[j]+.025,name);
    }
  }
}
assert(bounds('woodcarving').max[2]<bounds('books').min[2]);
assert(bounds('books').max[2]<bounds('lamp').min[2]);
near(item('round-cabinet').x,item('hatchling').x);
const birdHeight=bounds('hatchling').max[1]-bounds('hatchling').min[1];
assert(birdHeight>.15&&birdHeight<.25);
for(const art of livingMaterials)assert.equal(mesh(art.name).material.map,maps[art.textureKey]);
for(const o of m.group.children){
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name);
}
// Both halves of the carved crest and each scalloped door must face out.
const {normal,position:pos}=mesh('Dresser burl').geometry.attributes;
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),fronts=[0,0,0,0];
for(let i=0;i<pos.count;i+=3){
  if(normal.getZ(i)>-.99||normal.getZ(i+1)>-.99||normal.getZ(i+2)>-.99)continue;
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2);
  const cross=b.sub(a).cross(c.sub(a));
  if(Math.abs(cross.z)<1e-10)continue;
  assert(cross.z<0,'Reflected burl panel winding');
  fronts[Number(a.x>item('buffet').x)+2*Number(a.y>bounds('buffet').max[1])]++;
}
assert(fronts.every(n=>n>0));
const glass=mesh(dresserGlass),frame=new T.Box3().setFromObject(glass);
const {position,uv}=glass.geometry.attributes;
const camera=new T.PerspectiveCamera();
for(const x of [-3.3,-2.679,-1.9]){
  const eye=new T.Vector3(x,1.62,-4.3);
  assert(projectMirror(camera,eye,frame,true));
  near(camera.position.z,2*frame.min.z-eye.z);
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(position,i).project(camera);
    near(.5+.5*p.x,uv.getX(i));near(.5+.5*p.y,uv.getY(i));
  }
}
m.setVisible(false);
assert(m.colliders.every(c=>!c.enabled));
console.log({passed:true,items:m.items.length,fronts});
