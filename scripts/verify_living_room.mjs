import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildLivingRoom} from '../dist/js/living-room.js';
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
assert.equal(m.items.length,15);
near(bounds('chest').max[1]-floorPlan.floorY,3*.3048);
const hall=floorPlan.walls.find(w=>w.id==='living-entry-hall');
const door=hall.openings.find(o=>o.id==='living-entry');
assert(bounds('chest').min[2]>hall.a[1]+door.center+door.width/2);
for(const year of [1981,1987]){
  m.setEra(year);
  assert(m.items.every(i=>i.active));
  assert(m.group.children.every(o=>o.visible));
  assert.deepEqual(new Set(m.colliders.filter(c=>c.enabled).map(c=>c.furnishingId)),new Set(furniture.map(k=>'living-'+k)));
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
