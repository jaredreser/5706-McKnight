#!/usr/bin/env node
/** Focused model, collision, provenance and vector-shape checks for the v32 yard toys.
 * Uses the actual Three.js builders and software canvas. No WebGL or browser claim.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {createFurnishingKit} from '../dist/js/furnishing-kit.js';
import {addYardToys} from '../dist/js/yard-toys.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {radioFlyerMarkShapes} from '../dist/js/radio-flyer-mark.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ids=['photo-red-plastic-bat','photo-large-white-softball','photo-radio-flyer-wagon'];
const kit=createFurnishingKit(THREE,{floorY:0},'Unbatched yard-toy inspection');
addYardToys(THREE,kit,site,()=>{});kit.group.updateMatrixWorld(true);
const groups=new Map(kit.group.children.map(group=>[group.userData.furnishingId,group]));
const model=buildPhotoProps(THREE,site);model.group.updateMatrixWorld(true);
const records=new Map(ids.map(id=>[id,model.items.find(item=>item.id===id)]));
const results=[],metrics={};
const check=async(name,fn)=>{await fn();results.push(name);console.log(`PASS ${name}`);};
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<=tolerance,`${a} differs from ${b}`);
const meshes=group=>{const all=[];group.traverse(object=>{if(object.isMesh)all.push(object);});return all;};
const points=group=>meshes(group).flatMap(mesh=>{
  const a=mesh.geometry.attributes.position,out=[];
  for(let i=0;i<a.count;i++)out.push(new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld));
  return out;
});
const bounds=group=>new THREE.Box3().setFromPoints(points(group));
const visible=object=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;};
const batches=id=>meshes(model.group).filter(mesh=>mesh.userData.furnishingIds?.includes(id));
const toyColliders=()=>model.colliders.filter(c=>ids.includes(c.itemId));
const rawBounds=new Map(ids.map(id=>[id,bounds(groups.get(id))]));

await check('three identified yard toys have the intended 1987-only records and source limitations',()=>{
  for(const id of ids){
    assert.equal(model.items.filter(item=>item.id===id).length,1);
    const record=records.get(id);assert(record);assert.deepEqual(record.eras,[1987]);
    assert.equal(record.spatialScope,'lot');assert.match(record.eraBasis,/not securely dated/);
    assert(batches(id).length,`${id} has rendered geometry after integration`);
  }
  assert.equal(records.get(ids[0]).photoReference,'IMG_0056.jpeg');
  assert.equal(records.get(ids[1]).photoReference,undefined,'The requested ball is not falsely attributed to a photo');
  assert.equal(records.get(ids[2]).photoReference,'IMG_0062.jpeg');
  assert.match(records.get(ids[2]).notes,/does not establish the exact historical decal/);
});

await check('all actual geometry buffers and indices are finite and fit the declared item envelopes',()=>{
  let vertices=0,triangles=0;
  for(const id of ids){
    const group=groups.get(id),record=records.get(id);assert(group);
    const inverse=group.matrixWorld.clone().invert();
    for(const mesh of meshes(group)){
      const geometry=mesh.geometry,p=geometry.attributes.position;assert(p.count>=3);
      for(const attribute of Object.values(geometry.attributes))for(const value of attribute.array)assert(Number.isFinite(value),`${mesh.name} has a nonfinite attribute`);
      if(geometry.index)for(const value of geometry.index.array)assert(Number.isInteger(value)&&value>=0&&value<p.count,`${mesh.name} has an invalid index`);
      assert.equal((geometry.index?.count??p.count)%3,0);
      vertices+=p.count;triangles+=(geometry.index?.count??p.count)/3;
    }
    for(const vertex of points(group)){
      const local=vertex.clone().applyMatrix4(inverse);
      assert(Math.abs(local.x)<=record.width/2+.003,`${id} exceeds its declared width`);
      assert(Math.abs(local.z)<=record.depth/2+.003,`${id} exceeds its declared depth`);
      assert(local.y>=-.00001&&local.y<=record.height+.003,`${id} exceeds its declared height`);
    }
    const exact=rawBounds.get(id),reported=record.geometryBounds;
    for(let axis=0;axis<3;axis++){
      assert(reported.min[axis]<=exact.min.getComponent(axis)+.00001);
      assert(reported.max[axis]>=exact.max.getComponent(axis)-.00001);
    }
  }
  metrics.geometry={vertices,triangles};
});

await check('red bat and white ball rest together on backyard grass without blocking walking',()=>{
  const bat=groups.get(ids[0]),ball=groups.get(ids[1]),batPoints=points(bat),ballBounds=rawBounds.get(ids[1]);
  for(const id of ids.slice(0,2)){
    const b=rawBounds.get(id),record=records.get(id);
    assert.equal(record.roomId,'backyard');assert.equal(record.solidCollision,false);
    assert(!model.colliders.some(c=>c.itemId===id),'The low toys remain walk-through');
    assert(b.min.x>site.lot.x0&&b.max.x<site.lot.x1&&b.min.z>site.lot.z0);
    const northernPavingEdge=site.house.westWing.z0+(site.house.wallInset??.34)-.86;
    assert(b.max.z<northernPavingEdge-.5,'The toys stand beyond the rear concrete strip');
    for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])close(surfaceHeight(x,z),site.yardHeight);
    assert(b.min.y>=site.yardHeight-.00001&&b.min.y<=site.yardHeight+.004,'Actual vertices must meet the grass');
  }
  let longest=0;
  for(let i=0;i<batPoints.length;i++)for(let j=0;j<i;j++)longest=Math.max(longest,batPoints[i].distanceToSquared(batPoints[j]));
  longest=Math.sqrt(longest);assert(longest>.85&&longest<.92,'The bat is approximately 0.88 m long');
  const ballSize=ballBounds.getSize(new THREE.Vector3());
  for(const value of ballSize.toArray())close(value,.18,.002);
  const center=ballBounds.getCenter(new THREE.Vector3());
  close(bat.position.x,-1,.001);close(bat.position.z,-16.8,.001);
  assert(center.z<bat.position.z&&center.x<bat.position.x,'The softball lies north and a little left of the stationary bat');
  const gap=Math.min(...batPoints.map(point=>point.distanceTo(center)))-.09;
  assert(gap>.03&&gap<.35,'Ball and bat are adjacent but do not intersect');
  const white=meshes(ball).find(mesh=>/smooth white plastic softball/.test(mesh.name));
  assert(white&&Math.min(white.material.color.r,white.material.color.g,white.material.color.b)>.75);
  metrics.batBall={batLongestSpanMetres:longest,ballDiameterMetres:ballSize.toArray(),minimumSurfaceGapMetres:gap,
    batGroundClearanceMetres:rawBounds.get(ids[0]).min.y-site.yardHeight,ballGroundClearanceMetres:ballBounds.min.y-site.yardHeight};
});

await check('wagon has an open metal tray, four grounded tires and four centered pale wheel discs',()=>{
  const wagon=groups.get(ids[2]),parts=meshes(wagon);
  const tires=parts.filter(mesh=>/wheel black rubber tire$/.test(mesh.name));
  const discs=parts.filter(mesh=>/wheel solid pale pressed-metal disc$/.test(mesh.name));
  assert.equal(tires.length,4);assert.equal(discs.length,4);
  const centers=tires.map(mesh=>wagon.worldToLocal(mesh.getWorldPosition(new THREE.Vector3())));
  assert.equal(new Set(centers.map(p=>p.x.toFixed(4))).size,2);
  assert.equal(new Set(centers.map(p=>p.z.toFixed(4))).size,2);
  for(const tire of tires){
    const b=bounds(tire);close(b.min.y,site.yardHeight,.00001);close(b.max.y-b.min.y,.24,.001);
    const disc=discs.find(mesh=>mesh.name.startsWith(tire.name.replace(' black rubber tire','')));assert(disc);
    close(disc.getWorldPosition(new THREE.Vector3()).distanceTo(tire.getWorldPosition(new THREE.Vector3())),0);
    assert(Math.min(disc.material.color.r,disc.material.color.g,disc.material.color.b)>.6);
  }
  const tray=parts.find(mesh=>/rounded pressed steel outer tray$/.test(mesh.name));assert(tray);
  const localBounds=new THREE.Box3().setFromBufferAttribute(tray.geometry.attributes.position);
  close(localBounds.max.x-localBounds.min.x,.440,.001);close(localBounds.max.z-localBounds.min.z,.928,.001);
  assert(tray.material.metalness>.1);
  const origin=wagon.localToWorld(new THREE.Vector3(0,2,0));
  const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(wagon,true)[0];
  assert(hit&&hit.object.name==='Radio Flyer flat red tray floor','An actual downward ray sees the open tray floor');
  close(hit.point.y,site.yardHeight+.244,.001);
  metrics.wagon={trayWidthMetres:.440,trayLengthMetres:.928,wheelDiameterMetres:.24,
    exactWorldBounds:{min:rawBounds.get(ids[2]).min.toArray(),max:rawBounds.get(ids[2]).max.toArray()}};
});

await check('the complete archived official mark is preserved and reads outward on both wagon sides',async()=>{
  const source=await fs.readFile(path.join(root,'assets/source/yard-toys/radio-flyer-official-logo.svg'));
  const svg=source.toString(),pathCount=(svg.match(/<path\b/g)||[]).length;
  const official=radioFlyerMarkShapes(THREE,.56),wagon=groups.get(ids[2]),parts=meshes(wagon);
  assert.equal(pathCount,16);assert.equal(official.length,pathCount,'Every archived official path has geometry');
  const wordmarkBounds=new THREE.Box3();official.forEach(g=>wordmarkBounds.union(new THREE.Box3().setFromBufferAttribute(g.attributes.position)));
  assert(wordmarkBounds.max.x-wordmarkBounds.min.x>.55&&wordmarkBounds.max.x-wordmarkBounds.min.x<.57);
  assert(wordmarkBounds.max.y-wordmarkBounds.min.y>.048,'The full mark has useful lettering height');
  for(const side of [-1,1]){
    const label=side<0?'left':'right';
    const logos=parts.filter(mesh=>mesh.name.includes(`official white side logo ${label} outline`));
    assert.equal(logos.length,pathCount,`Complete official mark on ${label} side`);
    for(let index=0;index<logos.length;index++){
      const mesh=logos[index],p=mesh.geometry.attributes.position,reference=official[index].attributes.position;
      assert.equal(p.count,reference.count);assert.deepEqual([...mesh.geometry.index.array],[...official[index].index.array]);
      const normal=new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.normal,0).normalize();
      assert(normal.x*side>.97&&normal.y<0,'Mark faces outward along the sloping tray wall');
      const horizontal=new THREE.Vector3(0,0,-side),up=normal.clone().cross(horizontal).normalize();
      assert(up.y>.97);
      for(let i=0;i<p.count;i++){
        const vertex=new THREE.Vector3().fromBufferAttribute(p,i);
        close(vertex.dot(horizontal),reference.getX(i),1e-6);
        close(vertex.dot(up),reference.getY(i),1e-6);
        const local=vertex.add(mesh.position);
        const sideWall=.195+(local.y-.235)*(.025/.132),separation=side*local.x-sideWall;
        assert(separation>.001&&separation<.004,'Decal sits outside the metal without embedding or floating');
        assert(Math.abs(local.z)<.40&&local.y>.245&&local.y<.36,'Full mark fits the straight long-side panel');
      }
    }
  }
  // Compare the actual triangulated silhouette to an independent SVG decoder.
  const require=createRequire(import.meta.url);let canvas;
  try{canvas=require('@napi-rs/canvas');}catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
  const width=1396,height=127,referenceCanvas=canvas.createCanvas(width,height),geometryCanvas=canvas.createCanvas(width,height);
  const decoded=await canvas.loadImage(Buffer.from(svg.replace('<svg ','<svg width="1396" height="127" ')));
  const refContext=referenceCanvas.getContext('2d'),geometryContext=geometryCanvas.getContext('2d');
  refContext.drawImage(decoded,0,0,width,height);geometryContext.fillStyle='#fff';
  for(const geometry of official){
    const p=geometry.attributes.position,index=geometry.index;
    for(let i=0;i<index.count;i+=3){
      geometryContext.beginPath();
      for(let j=0;j<3;j++){
        const k=index.getX(i+j),x=(p.getX(k)/.56+.5)*width,y=(.5-p.getY(k)/(.56*31.67/348.9))*height;
        if(j===0)geometryContext.moveTo(x,y);else geometryContext.lineTo(x,y);
      }
      geometryContext.closePath();geometryContext.fill();
    }
  }
  const a=refContext.getImageData(0,0,width,height).data,b=geometryContext.getImageData(0,0,width,height).data;
  let intersection=0,union=0;
  for(let i=3;i<a.length;i+=4){const left=a[i]>100,right=b[i]>100;if(left&&right)intersection++;if(left||right)union++;}
  const agreement=intersection/union;assert(agreement>.96,`Triangulated logo differs from archived official silhouette: ${agreement}`);
  metrics.logo={pathsPerSide:pathCount,widthMetres:.56,silhouetteIntersectionOverUnion:agreement,sourceSha256:createHash('sha256').update(source).digest('hex')};
  official.forEach(g=>g.dispose());
});

await check('wagon is on front grass west of the curving walkway and leaves the route clear',()=>{
  const record=records.get(ids[2]),b=rawBounds.get(ids[2]),solids=toyColliders();
  assert.equal(record.roomId,'front-yard');assert.equal(record.solidCollision,true);assert.equal(solids.length,2);
  assert(b.min.x>site.lot.x0&&b.max.x<site.lot.x1&&b.min.z>site.house.main.z1&&b.max.z<site.lot.z1);
  const curve=new THREE.CatmullRomCurve3(site.walkway.points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');
  let minEdgeClearance=Infinity;
  for(let i=0;i<=1000;i++){
    const p=curve.getPoint(i/1000);
    for(const c of solids){
      const dx=Math.max(c.minX-p.x,0,p.x-c.maxX),dz=Math.max(c.minZ-p.z,0,p.z-c.maxZ);
      minEdgeClearance=Math.min(minEdgeClearance,Math.hypot(dx,dz)-site.walkway.width/2);
      assert(!(p.x>c.minX-.22&&p.x<c.maxX+.22&&p.z>c.minZ-.22&&p.z<c.maxZ+.22),'Actual 0.22 m walking radius remains clear');
    }
    if(p.z>=b.min.z&&p.z<=b.max.z)assert(b.max.x<p.x-site.walkway.width/2-.22,'The entire wagon is west of the path');
  }
  assert(minEdgeClearance>.22);
  for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z])close(surfaceHeight(x,z),site.yardHeight);
  assert(b.min.x>Math.max(...site.driveway.points.map(([x])=>x))+.22,'The wagon does not occupy the driveway');
  for(const point of points(groups.get(ids[2])))assert(solids.some(c=>point.x>=c.minX-.01&&point.x<=c.maxX+.01&&point.z>=c.minZ-.01&&point.z<=c.maxZ+.01&&point.y>=c.minY-.01&&point.y<=c.maxY+.01),'Actual wagon geometry is covered by its two collision parts');
  metrics.walkway={minimumColliderClearanceFromPathEdgeMetres:minEdgeClearance,playerRadiusMetres:.22};
});

await check('1981 has no hidden toy collisions and repeated era/visibility switches preserve resources',()=>{
  const objects=meshes(model.group),resources=objects.map(mesh=>[mesh,mesh.geometry,mesh.material]);
  const oldItems=[...model.items],oldColliders=[...model.colliders];
  function state(year,shown=true){
    for(const id of ids){
      assert.equal(records.get(id).active,year===1987);
      for(const mesh of batches(id))assert.equal(visible(mesh),shown&&year===1987);
    }
    for(const collider of toyColliders()){assert.deepEqual(collider.eras,[1987]);assert.equal(collider.enabled,shown&&year===1987);}
    assert.equal(model.items.length,oldItems.length);assert.equal(model.colliders.length,oldColliders.length);
    oldItems.forEach((item,i)=>assert.equal(model.items[i],item));oldColliders.forEach((c,i)=>assert.equal(model.colliders[i],c));
    assert.deepEqual(meshes(model.group),objects);
    for(const [mesh,geometry,material] of resources){assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);}
  }
  for(let i=0;i<20;i++)for(const year of [1981,1987]){model.setEra(year);state(year);}
  model.setVisible(false);model.setEra(1981);state(1981,false);model.setEra(1987);state(1987,false);
  model.setVisible(true);state(1987);model.setEra(1981);state(1981);
  assert.throws(()=>model.setEra(1982),/1981 or 1987/);state(1981);
  model.setEra(1987);state(1987);
  metrics.era={cycles:20,toyColliders:toyColliders().length,hidden1981Colliders:0,resourcesStable:true};
});

console.log(JSON.stringify({passed:true,checks:results.length,scope:'Actual yard-toy geometry, photo-prop integration, collision state and software-rasterized official logo; no browser/WebGL claim',results,metrics},null,2));
