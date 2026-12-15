// Scene and placement regressions using the production Three.js models.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildBirthday} from '../dist/js/birthday.js';
import {buildChristmas} from '../dist/js/christmas.js';
import {earlyPoolCenter} from '../dist/js/early-pool.js';
import {playsetEraPoses} from '../dist/js/playset-era-layout.js';
import {createGroundSnow,createSkyLighting} from '../dist/js/sky-lighting.js';
import {buildDaylightSky,daylightSky} from '../dist/js/sky.js';

const mockHouse={group:new T.Group()};
for(const name of ['frontLeft','frontRight']){
  const hinge=new T.Group();hinge.name=name;mockHouse.group.add(hinge);
}
const winter=buildChristmas(T,site,floorPlan,mockHouse);
assert.deepEqual(winter.wreaths.map(w=>w.parent.name),['frontLeft','frontRight']);
winter.show(false);
assert(winter.wreaths.every(w=>!w.visible));
winter.show(true);
const {train,radius}=winter.railway;
const start=train[0].position.clone();winter.update(1);
assert(train[0].position.distanceTo(start)>.45);
for(let i=0;i<120;i++){
  winter.update(.12);
  for(const car of train){
    const {x,z}=car.position;
    assert(Math.abs(Math.hypot(x,z)-radius)<.01);
    assert(Math.abs(x)>.65+.09||Math.abs(z)>.36+.09);
  }
}
function countParts(root,name){
  let count=0;
  root.traverse(o=>{count+=o.userData.parts?.filter(part=>part===name).length??0;});
  return count;
}
assert.equal(countParts(winter.group,'Felt stocking'),4);
assert.equal(countParts(winter.group,'Candy cane'),10);
assert(countParts(winter.group,'Folded star')>=9);
assert(countParts(winter.group,'Paper snowflake')>=6);
assert.equal(countParts(winter.group,'Velvet sash'),2);
const markup=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
assert.doesNotMatch(markup,/id="(?:birthday-jumps|visit-birthday|visit-cake|draw-crayons)"/);
assert.match(markup,/id="crayon-pad"/);
assert.match(markup,/id="visit-train"/);
const party=buildBirthday(T);
assert.equal(countParts(party.party,'Happy Birthday'),0);
assert.equal(countParts(party.group,'Happy Birthday'),4);
assert(countParts(party.group,'Party balloon')>55);
assert(countParts(party.group,'Pleated paper rosette')>=20);
assert(countParts(party.group,'Crepe paper streamer')>=15);
assert.equal(countParts(party.party,'Crayon'),16);
assert.equal(countParts(party.serving,'Folding tabletop'),1);
party.show(false);assert(!party.group.visible);
party.show(true);assert(party.group.visible);
for(const year of [1981,1987,1981]){
  party.setYear(year);
  const {x,z}=playsetEraPoses[year];
  assert.equal(party.fort.position.x,x);assert.equal(party.fort.position.z,z);
  const bounds=new T.Box3().setFromObject(party.cake);
  const table=new T.Box3().setFromObject(party.serving);
  const writing=new T.Box3().setFromObject(party.party);
  const gap=Math.hypot(writing.min.x-table.max.x,table.min.z-writing.max.z);
  assert(gap>.9&&gap<1.5,'About four feet of grass between the two tables');
  assert(Math.abs(bounds.min.y-(table.min.y+.736))<.002);
  assert(bounds.max.x-bounds.min.x>.71,'Keep the full-size cake in both years');
  assert(bounds.min.z>table.min.z&&bounds.max.z<table.max.z&&bounds.min.x>table.min.x&&bounds.max.x<table.max.x);
  assert(bounds.max.z<-16,'The cake stays off the patio');
}
assert(earlyPoolCenter.x-.72>playsetEraPoses[1981].x+1.24);
assert(earlyPoolCenter.z-.72>playsetEraPoses[1981].z+.9);
const snow=createGroundSnow(T,site),p=snow.geometry.attributes.position;
assert(snow.isMesh&&!snow.castShadow&&snow.geometry.index&&p.usage===T.StaticDrawUsage);
for(let i=0;i<p.count;i++){
  assert(p.getY(i)>site.yardHeight&&p.getY(i)<site.yardHeight+.016);
  assert(p.getZ(i)<site.sidewalk.z0);
  for(const b of [site.house.main,site.house.eastWing,site.house.westWing,site.garage]){
    assert(p.getX(i)<b.x0||p.getX(i)>b.x1||p.getZ(i)<b.z0||p.getZ(i)>b.z1);
  }
}
function triangles(root){
  let n=0;
  root.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  return n;
}
// Hold the entire decoration sets within the original geometry budgets.
assert(triangles(winter.group)+triangles(snow)<=103228);
assert(triangles(party.group)<=76427);
const scene=new T.Scene(),sky=buildDaylightSky(T),sun=new T.DirectionalLight(),fill=new T.DirectionalLight();
scene.background=new T.Color(daylightSky.horizon);scene.fog=new T.Fog(daylightSky.horizon,135,340);
scene.add(sky,sun,fill,new T.HemisphereLight(),new T.AmbientLight());
const before=sky.geometry.attributes.color.array.slice();
const lighting=createSkyLighting(T,scene,sun,fill);
lighting.apply('night');assert(scene.getObjectByName('Moon').parent.visible);
const orion=scene.getObjectByName('Orion');
assert(orion.parent.visible&&orion.isMesh&&!orion.castShadow&&!orion.material.depthWrite);
const directions=Object.fromEntries(orion.userData.stars.map(s=>[s.name,s.vector]));
assert.equal(Object.keys(directions).length,22);
assert.equal(orion.geometry.index.count,22*6);
const {Alnitak,Alnilam,Mintaka,Betelgeuse,Bellatrix,Rigel,Saiph}=directions;
assert(Alnitak.x>Alnilam.x&&Alnilam.x>Mintaka.x&&Alnitak.y<Alnilam.y&&Alnilam.y<Mintaka.y);
for(const star of [Mintaka,Alnitak])assert(star.angleTo(Alnilam)>.021&&star.angleTo(Alnilam)<.026);
assert(Betelgeuse.x>Bellatrix.x&&Saiph.x>Rigel.x&&Bellatrix.y>Mintaka.y&&Rigel.y<Alnitak.y);
assert(Alnilam.z>0&&Alnilam.y>0);
lighting.apply('sunset');assert(!scene.getObjectByName('Moon').parent.visible&&!orion.parent.visible);
lighting.apply('night');assert.equal(scene.getObjectByName('Orion'),orion);
lighting.apply('sunset');
assert.equal(scene.background.getHex(),0xffb054);
lighting.apply('day');assert.deepEqual(sky.geometry.attributes.color.array,before);
assert.equal(scene.background.getHex(),daylightSky.horizon);
console.log('PASS Christmas train, door wreaths, outdoor snow, stockings, candy canes, signs, balloons, crayon table, fort, pool, cake table clearance and light transitions');
