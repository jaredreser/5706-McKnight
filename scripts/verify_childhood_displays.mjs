import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {bedroomVideoArt} from '../dist/js/bedroom-photo-assets.js';

const assets={};
for(const art of bedroomVideoArt){
  const file=await readFile(art.url);
  assert.equal(file.toString('ascii',8,12),'WEBP');
  assert(file.length>1000);
  assets[art.textureKey]=new T.Texture();
}
const model=buildFurnishings(T,site,floorPlan,assets);
const get=key=>model.items.find(it=>it.id==='child-'+key);
const bounds=key=>get(key).geometryBounds;
const near=(a,b,e=.003)=>assert(Math.abs(a-b)<e,a+' must be close to '+b);
const y=key=>bounds(key).min[1]-floorPlan.floorY;
const groups={
  'north-desk':['duck','shells','pinocchio','kachina','blue-soldier-lamp'],
  shelf:['brontosaurus','barn','moccasins','crystal-birds','family-portraits','alphie','green-car-box','bunny','toy-airplane'],
  games:['soldiers'],
};
for(const [k,values] of Object.entries(groups)){
  const support=bounds(k);
  for(const id of values){
    const v=bounds(id);
    assert.equal(get(id).supportId,get(k).id);
    for(const i of [0,2]){
      assert(v.min[i]>=support.min[i]-.01&&v.max[i]<=support.max[i]+.01,'Supported '+id);
    }
    if(id!=='family-portraits')near(y(id),({alphie:1.035,'green-car-box':.36,bunny:.36,'toy-airplane':.09})[id]??get(k).height);
    else near(y(id),.72383);
  }
}
assert(bounds('north-desk').max[2]<bounds('bed').min[2]);
assert(bounds('bulletin').min[2]>bounds('east-drapes').max[2]);
assert(bounds('bulletin').max[2]<bounds('yellow-drummer-lamp').min[2]);
assert(bounds('games').min[0]>bounds('closet-comic-shelf').max[0]);
assert(bounds('smu').max[0]<5.2);
assert(bounds('smu').max[0]<bounds('battle-bones').min[0]&&bounds('smu').min[0]>bounds('play-doh-can').max[0]);
assert(bounds('brontosaurus').min[2]>bounds('barn').max[2]);
assert(get('moccasins').z>get('crystal-birds').z);
assert(get('alphie').z>get('bunny').z);
assert(bounds('alphie').max[1]<floorPlan.floorY+1.44-.034,'Alphie fits beneath the upper shelf');
assert(bounds('green-car-box').min[2]>bounds('bunny').max[2],'The relocated green car clears the rabbit');
// Check the real moving trousers, not just the outfit's original authored
// bounding box. All five rail positions must clear the larger photograph.
// The thicker base ends well below the trousers. Extending its depth
// over the paper photograph would make a false collision in empty space.
const stand=new T.Box3(new T.Vector3(...bounds('smu').min),new T.Vector3(...bounds('smu').max));
stand.max.y=stand.min.y+.030;
const cutout=new T.Box3();
model.group.traverse(o=>{if(o.material?.map===assets.footballArt)cutout.expandByObject(o);});
assert(!cutout.isEmpty());
cutout.min.z-=.002; // include the thin backing
assert(cutout.min.y>bounds('soldiers').max[1]);
const shelf=bounds('closet-craft-shelf');
near(stand.min.y,shelf.max[1]);
const boxes=[shelf];
for(const id of ['child-smu','child-battle-bones','child-play-doh-can','package-elmers','package-crayola']){
  const prop=model.items.find(i=>i.id===id);
  assert.equal(prop.supportId,'child-closet-craft-shelf');
  assert.deepEqual(prop.eras,[1987]);
  const {min,max}=prop.geometryBounds;
  near(min[1],shelf.max[1]);
  for(const dim of [0,2])assert(min[dim]>=shelf.min[dim]&&max[dim]<=shelf.max[dim],id+' overhangs shelf');
  boxes.push(prop.geometryBounds);
}
const shelfParts=boxes.map(b=>new T.Box3(new T.Vector3(...b.min),new T.Vector3(...b.max)));
const uniformMeshes=[];
model.group.traverse(o=>{if(o.isMesh&&o.userData.motion==='child-taekwondo-uniform')uniformMeshes.push(o);});
const rail=model.interactives.find(i=>i.id==='child-clothes-control');
const triangle=new T.Triangle(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
for(let change=0;change<5;change++){
  rail.activate();
  for(let frame=0;frame<20;frame++){
    model.update(.78/20);model.group.updateMatrixWorld(true);
    for(const mesh of uniformMeshes){
      if(!mesh.visible)continue;
      const p=mesh.geometry.attributes.position,index=mesh.geometry.index,count=index?.count??p.count;
      for(let i=0;i<count;i+=3){
        a.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
        b.fromBufferAttribute(p,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrixWorld);
        c.fromBufferAttribute(p,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrixWorld);
        triangle.set(a,b,c);
        for(const part of shelfParts)assert(!part.intersectsTriangle(triangle),'The moving uniform intersects the new shelf or contents');
        assert(!cutout.intersectsTriangle(triangle)&&!stand.intersectsTriangle(triangle),'The moving uniform intersects the cutout or stand');
      }
    }
  }
}
const robotParts=[];
model.group.traverse(o=>{
  if(o.userData.furnishingIds?.includes('child-alphie'))robotParts.push(...o.userData.parts);
});
for(const [part,count] of [['Answer key',10],['Green function key',6],['Blank key',1],['Bellows rib',12]]){
  assert.equal(robotParts.filter(k=>k===part).length,count,part);
}
const plush=['plush-lion','plush-cowboy'];
for(const key of plush){
  const toy=get(key),b=bounds(key),desk=bounds('north-desk');
  assert.equal(toy.supportId,'child-photo-carpet');
  assert.equal(toy.collide,false);
  near(floorPlan.floorY+toy.bottom,bounds('photo-carpet').max[1]);
  assert(b.max[0]<desk.min[0]&&Math.sin(toy.yaw)<-.95);
  if(key==='plush-lion'){
    assert(b.min[2]>desk.max[2]&&desk.min[0]-b.max[0]<.25,'The lion sits forward of the desk');
  }else{
    assert(desk.min[0]-b.max[0]<.05&&toy.z>desk.min[2]&&toy.z<desk.max[2],'The cowboy sits beside the desk');
    assert(b.min[0]>4.98&&b.min[2]>-4.85,'Clear of the closet');
  }
}
assert(get('plush-lion').z>get('plush-cowboy').z&&get('plush-lion').x<get('plush-cowboy').x);
assert.equal(get('north-painting'),undefined,'The removed landscape cannot remain above Pinocchio and the duck');
assert(!bedroomVideoArt.some(art=>art.textureKey==='northArt'),'The removed painting should not request its image');
const airplane=get('airplane-needlepoint'),rocker=get('rocking-chair');
const westWall=Math.min(...floorPlan.rooms.find(r=>r.id==='child').polygon.map(p=>p[0]))+floorPlan.wallThickness/2+.003;
const curtain=bounds('window-dressing').min[0];
near(airplane.geometryBounds.min[0]-westWall,curtain-airplane.geometryBounds.max[0],.005);
assert(airplane.geometryBounds.min[1]>rocker.geometryBounds.max[1]+.04,'Needlepoint clears the rocker');
assert(airplane.geometryBounds.min[2]>rocker.geometryBounds.max[2],'Frame on the south wall behind the rocker');
assert(airplane.geometryBounds.max[0]<bounds('window-dressing').min[0],'Frame fits beside the curtains');
assert(airplane.geometryBounds.max[1]<floorPlan.wallTop-.08,'The relocated frame clears the ceiling');
const painting=get('desk-painting'),art=painting.geometryBounds;
assert.equal(painting.artworkAspect,3/4);
assert(art.min[0]>bounds('airplane-needlepoint').max[0]&&art.max[0]<bounds('blue-soldier-lamp').min[0]);
assert(art.min[1]>bounds('kachina').max[1]&&art.max[1]<floorPlan.wallTop);
assert(art.min[0]>bounds('north-desk').min[0]&&art.max[0]<bounds('north-desk').max[0]);
const displayKeys=[...plush,'desk-painting','bulletin','east-drapes',...Object.keys(groups),...Object.values(groups).flat()];
for(const year of [1987,1981,1987]){
  model.setEra(year);
  for(const key of [...displayKeys,'drawers']){
    const shown=key==='drawers'?year===1981:year===1987;
    assert.equal(get(key).active,shown,key);
    const meshes=[];
    model.group.traverse(o=>{if(o.userData.furnishingIds?.includes(get(key).id))meshes.push(o);});
    assert(meshes.length>0&&meshes.every(o=>o.visible===shown),key);
  }
  const colors=new Set();
  model.group.traverse(o=>{
    if(o.userData.furnishingIds?.includes('child-photo-wall-finish')&&o.visible)colors.add(o.material.color.getHex());
  });
  assert.deepEqual([...colors],[0xfafafa]);
}
for(const [key,owner] of [['alphieFace','alphie'],['alphieTab','alphie'],['alphieCard','alphie'],['footballArt','smu'],['boardArt','bulletin'],['deskPaintingTexture','desk-painting']]){
  const owners=[];
  model.group.traverse(o=>{if(o.material?.map===assets[key])owners.push(...o.userData.furnishingIds);});
  assert.deepEqual(owners,['child-'+owner]);
}
console.log('Verified '+displayKeys.length+' later bedroom assemblies, support clearances, neutral walls, video textures and both eras.');
