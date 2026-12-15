#!/usr/bin/env node
// Reads the actual assembled room. No source mutations or WebGL are required.
// Run from the repository root:
// node scripts/verify_tv_room_layout.mjs --baseline docs/reference/tv-room-layout-v28.json --verify
// Optional: --repo PATH for another checkout, --output report.json for saved results.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const args=process.argv.slice(2),value=name=>args[args.indexOf(name)+1];
const root=path.resolve(args.includes('--repo')?value('--repo'):process.cwd());
const imported=rel=>import(pathToFileURL(path.join(root,rel)).href);
const [THREE,{site},{floorPlan},{buildFurnishings},{buildInterior}]=await Promise.all([
 imported('dist/vendor/three.module.min.js'),imported('dist/js/site.js'),imported('dist/js/floorplan.js'),imported('dist/js/furnishings.js'),imported('dist/js/interior.js')
]);
const furnishing=buildFurnishings(THREE,site,floorPlan),interior=buildInterior(THREE,site,floorPlan);
const room=floorPlan.rooms.find(r=>r.id==='family'),xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]),t=floorPlan.wallThickness;
const {wallX,shiftX}=floorPlan.kitchenFamilyLayout;
const finished={minX:Math.min(...xs)+t/2+.006,maxX:Math.max(...xs)-t/2-.006,minZ:Math.min(...zs)+.012,maxZ:Math.max(...zs)-t/2-.006};
const overlap=(a,b,e=1e-8)=>a.minX<b.maxX-e&&a.maxX>b.minX+e&&a.minZ<b.maxZ-e&&a.maxZ>b.minZ+e;
function largest(solids,minW=1.2,minD=1.2){
 const a=[finished.minX,finished.maxX,...solids.flatMap(c=>[Math.max(finished.minX,c.minX),Math.min(finished.maxX,c.maxX)])].sort((a,b)=>a-b);
 const b=[finished.minZ,finished.maxZ,...solids.flatMap(c=>[Math.max(finished.minZ,c.minZ),Math.min(finished.maxZ,c.maxZ)])].sort((a,b)=>a-b);let best=null;
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const width=a[j]-a[i];if(width<minW)continue;
  for(let k=0;k<b.length;k++)for(let l=k+1;l<b.length;l++){const depth=b[l]-b[k],area=width*depth;if(depth<minD||area<=(best?.area||0))continue;
   const rect={minX:a[i],maxX:a[j],minZ:b[k],maxZ:b[l],width,depth,area};if(!solids.some(c=>overlap(c,rect)))best=rect;
  }
 }return best;
}
function route(solids,radius){
 const all=solids.concat(interior.colliders).filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floorPlan.floorY+.06&&(c.minY??-Infinity)<floorPlan.floorY+1.85);
 const step=.01,x0=wallX-.95,z0=-11.32,nx=Math.round((1.12-x0)/step)+1,nz=Math.round((-6.80-z0)/step)+1;
 const blocked=(x,z)=>all.some(c=>x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
 const start=[.90,-7.60],end=[wallX-.50,-10.25],idx=(x,z)=>Math.round((z-z0)/step)*nx+Math.round((x-x0)/step),src=idx(...start),dst=idx(...end),seen=new Uint8Array(nx*nz),queue=[src];seen[src]=1;let reached=false;
 for(let p=0;p<queue.length;p++){const n=queue[p];if(n===dst){reached=true;break;}const ix=n%nx,iz=(n-ix)/nx;
  for(const [dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=ix+dx,b=iz+dz;if(a<0||b<0||a>=nx||b>=nz)continue;const j=b*nx+a;
   if(!seen[j]&&!blocked(x0+a*step,z0+b*step)){seen[j]=1;queue.push(j);}
  }
 }return{radius,diameter:radius*2,step,start,end,reached,startBlocked:blocked(...start),endBlocked:blocked(...end)};
}
const inset={minX:-2.55+shiftX,maxX:-.45,minZ:-10.45,maxZ:-8.66};
function kitchenSightlines(){
 const origin=new THREE.Vector3(room.label[0],floorPlan.floorY+1.50,room.label[1]),meshes=[];
 for(const group of [interior.group,furnishing.group]){group.updateMatrixWorld(true);group.traverseVisible(object=>{if(object.isMesh)meshes.push(object);});}
 const counter=furnishing.items.find(item=>item.id==='kitchen-cookie-counter');
 const table=furnishing.items.find(item=>item.id==='kitchen-breakfast-table');
 return [['cookie jar',[counter.x-.012,floorPlan.floorY+1.05,counter.z]],['blue counter',[counter.x+.14,floorPlan.floorY+.90,counter.z-.12]],['breakfast table',[table.x+.35,floorPlan.floorY+table.height,table.z+.25]]].map(([target,point])=>{
  const end=new THREE.Vector3(...point),ray=new THREE.Raycaster(origin,end.clone().sub(origin).normalize(),0,origin.distanceTo(end)+.03);
  const hit=ray.intersectObjects(meshes,false)[0];
  return {target,origin:origin.toArray(),furnishingIds:hit?.object.userData.furnishingIds||[],firstSurface:hit?.object.material.name??null,distance:hit?.distance??null};
 });
}
const report={kind:'Actual assembled family-room audit',roomPolygon:room.polygon,finishedBounds:finished,ceilingAboveFloor:floorPlan.wallTop-floorPlan.floorY,sourceSha256:{},years:{},checks:[]};
for(const rel of ['dist/js/site.js','dist/js/floorplan.js','dist/js/furnishings.js','dist/js/tv-room-furniture.js','dist/js/tv-room-corner.js','dist/js/tv-room-shell.js','dist/js/family-room-crib.js','dist/js/baby-playroom-toys.js','dist/js/tv-room-layout.js','dist/js/tv-room-stereo.js','dist/js/tables-storage.js','dist/js/remembered-interior.js','dist/js/furnishing-kit.js'])report.sourceSha256[rel]=createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex');
for(const year of [1981,1987]){
 furnishing.setEra(year);
 // The 1981 crib extends 20 mm past the old chair inset; the photographed
 // rocking horse occupies its northern edge. Measure the remaining clear floor.
 const eraInset=year===1981?{minX:-3.16,maxX:-.45,minZ:-9.93,maxZ:-7.80}:inset;
 const active=furnishing.colliders.filter(c=>c.enabled!==false),solid=active.filter(c=>c.roomId==='family'),items=furnishing.items.filter(i=>i.roomId==='family'&&i.active);
 const pairs=[];for(let i=0;i<solid.length;i++)for(let j=i+1;j<solid.length;j++)if(overlap(solid[i],solid[j]))pairs.push([solid[i].furnishingId,solid[j].furnishingId]);
 report.years[year]={items:items.map(i=>({id:i.id,name:i.name,x:i.x,z:i.z,width:i.width,depth:i.depth,height:i.height,yaw:i.yaw,symbol:i.symbol,collide:i.collide,supportId:i.supportId,bottom:i.bottom,geometryBounds:i.geometryBounds})),solids:solid.map(c=>({...c})),colliderFootprintArea:solid.reduce((a,c)=>a+(c.maxX-c.minX)*(c.maxZ-c.minZ),0),overlaps:pairs,
  largestRectangle:largest(solid),minimumRequestedRectangle:largest(solid,1.7,1.6),insetPlayRectangle:{...eraInset,width:eraInset.maxX-eraInset.minX,depth:eraInset.maxZ-eraInset.minZ,hits:solid.filter(c=>overlap(c,eraInset)).map(c=>c.furnishingId)},routes:[route(active,.22),route(active,.35)],kitchenSightlines:kitchenSightlines()};
}
const baseline=args.includes('--baseline')?JSON.parse(fs.readFileSync(value('--baseline'),'utf8')):null;
function check(name,fn){try{fn();report.checks.push({name,pass:true});}catch(error){report.checks.push({name,pass:false,error:error.message});}}
const close=(a,b,label,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<=tolerance,`${label}: ${a} versus ${b}`);
if(args.includes('--verify')){
 check('Only the family-room west boundary moves; room depth and height retain their scale',()=>{assert(baseline,'Pass --baseline to verify an integrated model');const oldWest=Math.min(...baseline.roomPolygon.map(p=>p[0]));assert.equal(report.roomPolygon.length,baseline.roomPolygon.length);for(let i=0;i<report.roomPolygon.length;i++){const [x,z]=baseline.roomPolygon[i];close(report.roomPolygon[i][0],x+(x===oldWest?shiftX:0),'room boundary x');close(report.roomPolygon[i][1],z,'room boundary z');}assert.ok(shiftX<0);close(report.ceilingAboveFloor,baseline.ceilingAboveFloor,'ceiling');});
 // The archived v28 baseline retains its original year keys; compare the
 // corresponding early/later arrangements after the v30 date correction.
 for(const year of [1981,1987]){const r=report.years[year],before=baseline?.years[year===1981?1982:1986],byId=new Map(r.items.map(i=>[i.id,i]));
  check(`${year}: dated chairs, tables and crib match the requested inventory`,()=>{assert.equal(r.items.filter(i=>i.collide&&i.symbol==='chair').length,year===1981?2:3);assert.equal(byId.has('family-wooden-crib-1981'),year===1981);const tables=r.items.filter(i=>i.symbol==='table');assert.equal(tables.length,year===1981?2:4);assert.ok(tables.every(i=>!i.collide));assert.ok(tables.every(i=>!r.solids.some(c=>c.furnishingId===i.id)));});
  check(`${year}: furniture does not overlap`,()=>assert.deepEqual(r.overlaps,[]));
  check(`${year}: the expanded central floor is clear and has more usable area`,()=>{assert.deepEqual(r.insetPlayRectangle.hits,[]);assert.ok(r.minimumRequestedRectangle?.width>=1.7&&r.minimumRequestedRectangle?.depth>=1.6);assert.ok(r.largestRectangle.area>before.largestRectangle.area);});
  check(`${year}: hall-to-kitchen route clears actual avatar and 70 cm probe`,()=>{for(const route of r.routes)assert.ok(route.reached&&!route.startBlocked&&!route.endBlocked,`Failed diameter ${route.diameter}`);});
  check(`${year}: the cookie jar and blue counter are visible from the middle of the TV room`,()=>{assert.match(r.kitchenSightlines[0].firstSurface??'',/cookie jar warm tan ceramic/);assert.match(r.kitchenSightlines[1].firstSurface??'',year===1981?/light blue laminate/:/navy glazed counter tile/);});
  check(`${year}: the breakfast table can be seen from the middle of the TV room`,()=>assert(r.kitchenSightlines[2].furnishingIds.includes('kitchen-breakfast-table'),JSON.stringify(r.kitchenSightlines[2])));
  check(`${year}: west seating follows the wall without scaling, with the striped east chair fixed and the narrower TV on its stand`,()=>{const tv=byId.get('family-console-tv');
    close(tv.width,.82,'TV stand width');close(tv.depth,.538,'TV stand depth');close(tv.x,-1.78,'CRT x');close(tv.z,-10.91,'CRT z');
    assert.equal(byId.has('family-armchair-west'),year===1981);assert.equal(byId.has('family-window-chair'),year===1987);
    for(const [id,dx]of[['family-sofa',shiftX],['family-armchair-east',0],['family-end-table',shiftX],['family-corner-hex-table',shiftX],['family-green-padded-chair',shiftX],['family-telephone-table',shiftX]]){if(year===1981&&['family-green-padded-chair','family-telephone-table'].includes(id)){assert(!byId.has(id),id+' is absent in 1981');continue;}if(year===1987&&id==='family-armchair-west')continue;const a=byId.get(id),b=before?.items.find(i=>i.id===id);assert(a&&b,id);for(const key of ['width','depth','height','z','yaw'])close(a[key],b[key],id+' '+key);close(a.x,b.x+dx,id+' x');}});
  check(`${year}: supported details keep their offsets and the center table holds the matching magazine`,()=>{assert(before);assert.deepEqual(r.items.filter(i=>i.supportId==='family-end-table').map(i=>i.id),['package-geographic-'+year]);for(const old of before.items.filter(i=>i.supportId&&byId.has(i.supportId))){if(old.supportId==='family-end-table'||(year===1987&&old.id==='family-sofa-panda')){assert(!byId.has(old.id),old.id+' was explicitly removed');continue;}const now=byId.get(old.id),oldSupport=before.items.find(i=>i.id===old.supportId),newSupport=byId.get(old.supportId);assert(now&&oldSupport&&newSupport,old.id);close(now.x-newSupport.x,old.x-oldSupport.x,old.id+' relative x');close(now.z-newSupport.z,old.z-oldSupport.z,old.id+' relative z');close(now.bottom,old.bottom,old.id+' support height');}});
 }
}
report.passed=report.checks.every(c=>c.pass);
if(args.includes('--output'))fs.writeFileSync(value('--output'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({passed:report.passed,checks:report.checks,years:Object.fromEntries(Object.entries(report.years).map(([year,r])=>[year,{items:r.items.length,solids:r.solids.length,largestRectangle:r.largestRectangle,minimumRequestedRectangle:r.minimumRequestedRectangle,insetPlayRectangle:r.insetPlayRectangle,routes:r.routes}]))},null,2));
if(!report.passed)process.exitCode=1;
