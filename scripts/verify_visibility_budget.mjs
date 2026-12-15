// Renderer-independent checks. Count camera candidates, not GPU time.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createDetailBudget} from '../dist/js/detail-budget.js';
import {createWallCulling} from '../dist/js/visibility.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildHouse} from '../dist/js/house.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';

for(const desktop of [true,false]){
  const budget=createDetailBudget({desktop,mode:'invalid'});
  assert.equal(budget.mode,'auto');
  const w=desktop?3840:430,h=desktop?2160:932;
  const start=budget.size(w,h,3);
  assert(w*h*start**2<=(desktop?2350000:960000)+1);
  for(let i=0;i<180;i++)budget.sample(i*33,i%4!==0);
  assert.equal(budget.ratio(),start,'Pauses must not look like GPU load');
  for(let i=0;i<240;i++)budget.sample(6000+i*34,true);
  assert(budget.ratio()<start);
  for(let i=0;i<1800;i++)budget.sample(15000+i*16.67,true);
  assert.equal(budget.ratio(),start,'Sustained smooth rendering recovers resolution');
  assert.equal(budget.cycle(),'light');assert(budget.ratio()<start);
  assert.equal(budget.cycle(),'high');const high=budget.ratio();
  for(let i=0;i<240;i++)assert(!budget.sample(50000+i*50,true));
  assert.equal(budget.ratio(),high);assert.equal(budget.cycle(),'auto');
  assert.equal(budget.ratio(),start);
}
const camera=new T.PerspectiveCamera(64,1.5,.08,500);
function view(x,y,z,tx,ty,tz){
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.updateMatrixWorld(true);
}
{
  const group=new T.Group(),scene=new T.Scene();scene.add(group);
  const test=createWallCulling(T,{group,colliders:[]},{group,colliders:[
    {opaqueAxis:'z',minX:-2,maxX:2,minY:0,maxY:2,minZ:-2.1,maxZ:-1.9}
  ]});
  const mesh=new T.Mesh(new T.BoxGeometry(.2,.2,.2),new T.MeshBasicMaterial());
  group.add(mesh);mesh.position.set(0,1,-4);scene.updateMatrixWorld(true);view(0,1,0,0,1,-4);
  let seen;
  const renderer={shadowMap:{enabled:true,autoUpdate:false},render(){seen=mesh.visible;}};
  const check=(expected,walk=true)=>{
    test.render(renderer,scene,camera,walk);assert.equal(seen,expected);assert(mesh.visible);
  };
  check(false);check(true,false);
  renderer.shadowMap.needsUpdate=true;check(true);renderer.shadowMap.needsUpdate=false;
  assert.throws(()=>test.render({...renderer,render(){throw Error('draw failed');}},scene,camera,true),/draw failed/);
  assert(mesh.visible,'Visibility restored even on failed draws');
  mesh.position.x=4;scene.updateMatrixWorld(true);view(0,1,0,4,1,-4);check(true);
  mesh.position.x=0;scene.updateMatrixWorld(true);view(0,1,-1.97,0,1,-4);check(true);
}

const materials=Object.fromEntries(['roof','brick','trim','siding','glass','dark','concrete','metal','wood','screen','grass','soil','bark','leaf'].map(name=>[name,new T.MeshStandardMaterial({name})]));
const house=buildHouse(T,site,materials),interior=buildInterior(T,site,floorPlan);
const furniture=buildFurnishings(T,site,floorPlan),scene=new T.Scene();
scene.add(house.group,interior.group,furniture.group);
const pass=createWallCulling(T,interior,house);
const views=[
  [-1.52,1.76,-3.87,-1.76,1.47,-6.18],
  [-5.277,1.862,-10.68,-4.794,1.366,-12.27],
  [4.299,1.862,-13.536,3.804,1.806,-15.794],
  [-5.82,1.48,-11.84,-5.82,1.48,-14],
  [1.35,1.48,3,1.35,1.48,-3],
  [-1.75,1.481,-8.17,-1.825,1.07,-10.83]
];
const clip=new T.Frustum(),pv=new T.Matrix4(),ray=new T.Raycaster(),ndc=new T.Vector2();
let rays=0,hits=0,skipped=0,draws=0;
for(const year of [1981,1987]){
  house.setEra(year);furniture.setEra(year);
  for(const open of [true,false]){
    house.setDoorsOpen(open);interior.bedroomCloset.setOpen(open);
    scene.updateMatrixWorld(true);
    const enabled=[];
    scene.traverseVisible(o=>{if(o.isMesh)enabled.push(o);});
    for(const pose of views){
      view(...pose);
      clip.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const candidates=enabled.filter(o=>!o.frustumCulled||clip.intersectsObject(o));
      const nearest=new Set();
      // Independently find the first opaque surface along each screen ray.
      for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++){
        ray.setFromCamera(ndc.set(x*.226,y*.30),camera);ray.near=.08;rays++;
        const intersections=ray.intersectObjects(candidates,false);
        for(const hit of intersections){
          nearest.add(hit.object);hits++;
          if(!hit.object.material.transparent&&!hit.object.material.alphaTest)break;
        }
      }
      pass.render({shadowMap:{enabled:true,autoUpdate:false},render(){
        for(const mesh of nearest)assert(mesh.visible,year+' lost '+mesh.name+' from '+pose);
        skipped+=candidates.filter(o=>!o.visible).length;draws+=candidates.length;
      }},scene,camera,true);
      assert(enabled.every(o=>o.visible));
    }
  }
}
assert(skipped>draws*.15);assert(hits>rays*.8);
console.log(JSON.stringify({rays,hits,skipped,draws,scope:'Reference camera rays and mesh candidates, no GPU'}));
