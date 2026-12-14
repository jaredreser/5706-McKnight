import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildEntranceDesk,hallPrints,hallMirrorName} from '../dist/js/entrance-desk.js';
import {projectMirror} from '../dist/js/bedroom-mirror.js';

const assets={},prints=[];
for(const art of hallPrints){
  const data=await readFile(art.url);
  assert.equal(data.toString('ascii',8,12),'WEBP');
  assert(data.length>1000);
  prints.push(data);
  assets[art.textureKey]=new T.Texture();
}
assert(!prints[0].equals(prints[1]));
const m=buildEntranceDesk(T,floorPlan,assets);
const item=k=>m.items.find(it=>it.id==='entry-'+k);
const b=k=>item(k).geometryBounds;
const near=(a,v,e=.002)=>assert(Math.abs(a-v)<e,a+' should equal '+v);
const across=floorPlan.walls.find(w=>w.id==='living-entry-hall');
const axis=across.a[1]+across.openings.find(o=>o.id==='living-entry').center;
assert.equal(m.items.length,9);
for(const year of [1981,1987]){
  m.setEra(year);
  assert(m.items.every(it=>it.roomId==='entry'&&it.active));
  assert(m.group.children.every(o=>o.visible));
  assert.equal(m.colliders.length,0,'The entry desk and stool allow walking through the passage');
  assert(item('desk').walkThrough&&item('stool').walkThrough);
  assert(b('desk').min[0]>floorPlan.entrance.axis+.22);
}
for(const name of ['desk','stool','mirror'])near(item(name).z,axis);
for(const name of ['desk','stool'])near(b(name).min[1],b('stone').max[1]);
assert(b('stool').max[1]<b('desk').min[1]+.587);
for(const name of ['stool','centaur','incense']){
  for(const i of [0,2])assert(b(name).min[i]>=b('desk').min[i]&&b(name).max[i]<=b('desk').max[i]);
  if(name!=='stool'){
    near(b(name).min[1],b('desk').min[1]+item('desk').height);
    assert.equal(item(name).supportId,'entry-desk');
  }
}
assert(b('centaur').max[2]<b('incense').min[2]);
assert(b('birds-left').max[2]<b('mirror').min[2]&&b('birds-right').min[2]>b('mirror').max[2]);
near((item('birds-left').z+item('birds-right').z)/2,axis);
const mesh=name=>m.group.children.find(o=>o.material.name===name);
assert.equal(mesh('Entrance white paint').material.color.getHex(),0xfafafa);
for(const art of hallPrints)assert.equal(mesh(art.name).material.map,assets[art.textureKey]);
let triangles=0;
for(const o of m.group.children){
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name);
  triangles+=o.geometry.attributes.position.count/3;
}
const glass=mesh(hallMirrorName),bounds=new T.Box3().setFromObject(glass);
const {position,uv}=glass.geometry.attributes;
const camera=new T.PerspectiveCamera();
for(const z of [axis-.54,axis,axis+.38]){
  const eye=new T.Vector3(1.05,1.8,z);
  assert(projectMirror(camera,eye,bounds));
  near(camera.position.x,2*bounds.min.x-eye.x);
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(position,i).project(camera);
    near(.5+.5*p.x,uv.getX(i));near(.5+.5*p.y,uv.getY(i));
  }
}
m.setVisible(false);assert(!m.group.visible&&m.colliders.every(c=>!c.enabled));
console.log({passed:true,items:m.items.length,triangles});
