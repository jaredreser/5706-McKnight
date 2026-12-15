#!/usr/bin/env node
// Focused production-model checks for the breakfast corner, highchair and Play-Doh.
// No DOM, browser, renderer, image download, or unrelated scene tests are used.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {floorPlan,pointInPolygon} from '../dist/js/floorplan.js';
import {breakfastNookLayout} from '../dist/js/breakfast-layout.js';
import {buildHouse} from '../dist/js/house.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {getPerspectiveProfile} from '../dist/js/walk-view.js';

const results=[],measurements={};
const check=(name,fn)=>{fn();results.push(name);console.log('PASS '+name);};
const near=(a,b,epsilon=1e-4)=>assert(Number.isFinite(a)&&Math.abs(a-b)<=epsilon,`${a} differs from ${b}`);
const visible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
const materialNames=['roof','brick','trim','siding','glass','dark','concrete','metal','wood','screen','grass','soil','bark','leaf'];
const materials=Object.fromEntries(materialNames.map(name=>{const m=new THREE.MeshStandardMaterial({color:0x888888});m.name=name;return[name,m];}));
const photoTexture=new THREE.Texture();
const house=buildHouse(THREE,site,materials),interior=buildInterior(THREE,site,floorPlan);
const furnishings=buildFurnishings(THREE,site,floorPlan,{playDohTexture:photoTexture});
const scene=new THREE.Group();scene.add(house.group,interior.group,furnishings.group);scene.updateMatrixWorld(true);
const colliders=[...house.colliders,...interior.colliders,...furnishings.colliders];
const allMeshes=[];furnishings.group.traverse(o=>{if(o.isMesh)allMeshes.push(o);});
const item=id=>{const matches=furnishings.items.filter(i=>i.id===id);assert.equal(matches.length,1,id+' must have one item');return matches[0];};
const meshes=id=>allMeshes.filter(m=>m.userData.furnishingIds?.includes(id));
const box=i=>new THREE.Box3(new THREE.Vector3(...i.geometryBounds.min),new THREE.Vector3(...i.geometryBounds.max));
const corners=b=>[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]];
const table=item('kitchen-kids-table'),playTable=item('child-table'),can=item('child-play-doh-can');
const highchair=item('kitchen-breakfast-highchair'),tray=item('kitchen-highchair-tray'),mainTable=item('kitchen-breakfast-table');
const chairIds=['kitchen-child-chair-west','kitchen-child-chair-south'];
const stoolIds=['kitchen-child-stool-west','kitchen-child-stool-south'];
const feedingIds=['kitchen-child-water-cup','kitchen-child-food-cup'];
const headIds=[highchair.id,tray.id];
const nookIds=[table.id,...chairIds,...stoolIds,...feedingIds,...headIds];
const years=[1981,1987];
const setEra=year=>{house.setEra(year);furnishings.setEra(year);scene.updateMatrixWorld(true);};
check('The pewter bowl rests on the blue placemat with a level openwork handle',()=>{
  setEra(1981);
  const metal=meshes(mainTable.id).find(m=>m.userData.parts.includes('Hollow pewter breakfast bowl'));
  assert(metal.material.metalness>.5);
  const b=new THREE.Box3().setFromObject(metal);
  near(b.min.y,floorPlan.floorY+.757);
  const p=metal.geometry.attributes.position,outer=[];
  for(let i=0;i<p.count;i++)if(p.getX(i)<mainTable.x+.30)outer.push(p.getY(i));
  assert(outer.length>100&&Math.max(...outer)-Math.min(...outer)<.003);
  const hit=(x,z)=>new THREE.Raycaster(new THREE.Vector3(mainTable.x+x,2,mainTable.z+z),
    new THREE.Vector3(0,-1,0)).intersectObject(metal).length>0;
  assert(hit(.383-.109,0)&&!hit(.383-.118,0),'Solid handle and pierced tip');
});
function expectVisible(id,on){const parts=meshes(id);assert(parts.length,id+' has no real mesh');for(const m of parts)assert.equal(visible(m),on&&m.userData.eras.includes(furnishings.getEra()),id+' batch visibility');}
function surfaceAt(support,x,z){
  const top=floorPlan.floorY+(support.bottom??0)+support.height;
  const ray=new THREE.Raycaster(new THREE.Vector3(x,top+.30,z),new THREE.Vector3(0,-1,0),0,.50);
  const hit=ray.intersectObjects(meshes(support.id).filter(visible),false)[0];
  assert(hit,support.id+' is missing its real supporting surface');return hit;
}
function containedBySupport(prop,support){
  const b=box(prop),yaw=support.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [x,z] of corners(b)){
    const dx=x-support.x,dz=z-support.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
    assert(Math.abs(lx)<=support.width/2+.001&&Math.abs(lz)<=support.depth/2+.001,prop.id+' overhangs its support');
  }
  const hit=surfaceAt(support,prop.x,prop.z);
  near(b.min.y,hit.point.y,.001);
  assert.equal(prop.supportId,support.id);
  if(prop.supportTopAboveFloor!==undefined)near(prop.supportTopAboveFloor,hit.point.y-floorPlan.floorY,.001);
}

check('one blue 1981 set and one wooden 1987 set switch without duplicate or invisible furniture',()=>{
  const expected=new Map([[table.id,years],[playTable.id,years],[can.id,[1987]],...chairIds.map(id=>[id,[1987]]),...stoolIds.map(id=>[id,[1981]]),...feedingIds.map(id=>[id,[1981]]),...headIds.map(id=>[id,[1981]]),['breakfast-chair-east',[1987]]]);
  for(const [id,eras] of expected)assert.deepEqual(item(id).eras,eras,id+' era assignment');
  for(const year of [1987,1981,1987,2026,1981,1987]){
    setEra(year);
    for(const [id,eras] of expected){assert.equal(item(id).active,eras.includes(year),id+' item activity');expectVisible(id,eras.includes(year));}
    const setting=meshes(mainTable.id).filter(visible).flatMap(m=>m.userData.parts);
    for(const piece of ['Hollow pewter breakfast bowl','Flat pierced pewter handle'])
      assert.equal(setting.includes(piece),year===1981,piece+' on main table in 1981 only');
    const visibleParts=meshes(table.id).filter(visible).flatMap(m=>m.userData.parts??[]);
    assert.equal(visibleParts.includes('Dark blue child table softly eased square-corner top'),year===1981);
    assert.equal(visibleParts.includes('Child table rounded natural wood top'),year===1987);
    for(const name of ['Pencil cup hollow pale ceramic body','Booklet pale page','Green book plain cover'])assert.equal(visibleParts.includes(name),year===1987,name+' era');
    if(year!==2026){
      const hit=surfaceAt(table,table.x,table.z-.23),color=hit.object.material.color;
      near(hit.point.y,floorPlan.floorY+table.height,.001);
      if(year===1981)assert(color.b>color.r*1.25&&color.b>color.g*1.15,'Earlier tabletop must be visibly blue');
      else assert(color.r>color.b*1.25,'Later tabletop must retain its warm wood finish');
    }
  }
  for(const id of stoolIds){const stool=item(id),height=box(stool).max.y-box(stool).min.y;assert(stool.symbol==='stool'&&height>.25&&height<.36,id+' is not a low backless stool');}
  for(const id of [...nookIds,can.id])assert(!furnishings.colliders.some(c=>c.furnishingId===id),id+' unexpectedly blocks movement');
  furnishings.setVisible(false);setEra(1981);for(const id of [...nookIds,can.id])expectVisible(id,false);
  furnishings.setVisible(true);for(const id of [...nookIds,can.id])expectVisible(id,item(id).eras.includes(1981));
});

check('the original feeding dishes rest inside the highchair tray and later art stays on the child table',()=>{
  setEra(1981);
  for(const id of feedingIds){
    const prop=item(id);containedBySupport(prop,tray);
    assert(!box(prop).intersectsBox(box(table)),'Feeding piece remains at the blue child table');
    const c=Math.cos(tray.yaw),s=Math.sin(tray.yaw),rimWidth=breakfastNookLayout.highchair.tray.rimWidth;
    for(const [x,z]of corners(box(prop))){
      const dx=x-tray.x,dz=z-tray.z,lx=dx*c-dz*s,lz=dx*s+dz*c;
      assert(Math.abs(lx)<tray.width/2-rimWidth-.003&&Math.abs(lz)<tray.depth/2-rimWidth-.003,prop.id+' intersects the raised tray rim');
    }
  }
  assert(!box(item(feedingIds[0])).intersectsBox(box(item(feedingIds[1]))),'Cup and bowl must remain separate');
  measurements.feedingPieces={support:tray.id,supportTopAboveFloor:tray.surfaceAboveFloor,ids:feedingIds,
    trayBounds:tray.geometryBounds,cupBounds:item(feedingIds[0]).geometryBounds,bowlAndSpoonBounds:item(feedingIds[1]).geometryBounds};
  setEra(1987);
  const top=floorPlan.floorY+table.height,region=box(table).clone();region.min.y=top-.002;region.max.y=top+.25;region.expandByVector(new THREE.Vector3(.15,0,.15));
  let inspected=0;
  for(const name of ['Pencil cup hollow pale ceramic body','Booklet pale page','Green book plain cover']){
    const batches=meshes(table.id).filter(m=>visible(m)&&m.userData.parts?.includes(name));assert(batches.length,name+' missing');
    let nearby=0;
    for(const m of batches){const p=m.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(!region.containsPoint(v))continue;
        nearby++;inspected++;
        assert(v.y>=top-.001,name+' sinks below the table');
        assert(Math.abs(v.x-table.x)<=table.width/2+.001&&Math.abs(v.z-table.z)<=table.depth/2+.001,name+' overhangs the table');
      }
    }
    assert(nearby>0,name+' did not move into the new corner');
  }
  measurements.supportedArtVertices=inspected;
});

check('the 1981 highchair occupies the east table head with a supported tray and no duplicate chair',()=>{
  assert(mainTable.width>mainTable.depth,'Main table long axis must be east/west');
  near(mainTable.yaw,0);near(highchair.z,mainTable.z);near(highchair.yaw,-Math.PI/2);
  assert.equal(highchair.replacesItemId,'breakfast-chair-east');assert.equal(highchair.tableHead,'east');
  assert(highchair.x>mainTable.x+mainTable.width/2,'Highchair is not at the east head');
  near(box(highchair).min.y,floorPlan.floorY,1e-6);assert.equal(tray.supportId,highchair.id);
  const tableGap=box(tray).min.x-box(mainTable).max.x;
  assert(tableGap>.035&&tableGap<.05,'Eating tray must stay clear and close to the main table end');
  assert(tray.height>=.02&&tray.width>.45&&tray.depth>.30,'Missing the full-size wooden eating tray');
  for(const id of ['breakfast-chair-north','breakfast-chair-south','kitchen-buffet']){
    const other=item(id);for(const part of [highchair,tray])assert(!box(part).intersectsBox(box(other)),part.id+' overlaps '+id);
  }
  for(const year of [1981,1987,1981,2026,1987]){
    setEra(year);
    const east=item('breakfast-chair-east');assert.equal(east.active,year===1987);assert.equal(highchair.active,year===1981);assert.equal(tray.active,year===1981);
    for(const def of breakfastNookLayout.chairs){const chair=item(def.id);near(chair.x,def.x);near(chair.z,def.z);near(chair.yaw,def.yaw);}
  }
  for(const id of headIds)for(const mesh of meshes(id))for(const attribute of Object.values(mesh.geometry.attributes))for(const value of attribute.array)assert(Number.isFinite(value),id+' has a nonfinite vertex');
  measurements.highchair={position:[highchair.x,highchair.z],yaw:highchair.yaw,head:highchair.tableHead,replaces:highchair.replacesItemId,trayToTableGap:tableGap};
});

check('a straight paneled partition supports the spelling board and separates the child set from the utility room',()=>{
  const kitchen=floorPlan.rooms.find(r=>r.id==='kitchen'),utility=floorPlan.rooms.find(r=>r.id==='utility');
  assert(kitchen&&utility);
  const wall=floorPlan.walls.find(w=>w.id==='utility-kitchen'),opening=wall.openings.find(o=>o.id==='utility-entry');
  assert.equal(utility.polygon.length,4);
  const partition=utility.polygon.filter(([x,z])=>z===wall.a[1]).map(([x])=>x).sort((a,b)=>a-b);
  assert.deepEqual(partition,[wall.a[0],wall.b[0]]);near(wall.a[1],wall.b[1]);
  assert(!floorPlan.walls.some(w=>w.id.startsWith('child-nook-')));
  near(opening.width,.8128);near(wall.a[0]+opening.center,-5.8636);
  const face=wall.a[1]+floorPlan.wallThickness/2,board=item('kitchen-magnetic-spelling-board');
  near(board.x,table.x);near(box(board).min.z,face+.01);
  assert(box(table).min.z>face+.028);
  const rightJamb=wall.a[0]+opening.center+opening.width/2;
  for(const id of [table.id,...chairIds,...stoolIds,board.id])assert(box(item(id)).min.x>rightJamb+.06,id+' crosses the jamb');
  for(const id of ['utility-washer','utility-dryer','utility-water-heater','utility-laundry-upper']){
    const b=box(item(id));
    assert(b.max.z<wall.a[1]-floorPlan.wallThickness/2,id+' crosses the partition');
    for(const [x,z] of corners(b))assert(pointInPolygon(x,z,utility.polygon),id+' exceeds the utility floor');
  }
  const floorMeshes=[];interior.group.traverse(m=>{if(m.isMesh&&m.userData.roomId==='kitchen')floorMeshes.push(m);});
  assert(floorMeshes.length,'Kitchen floor geometry missing');
  for(const year of years){setEra(year);
    for(const id of [table.id,...(year===1981?stoolIds:chairIds)]){
      const record=item(id),b=box(record);
      for(const [x,z] of corners(b))assert(pointInPolygon(x,z,kitchen.polygon),id+' protrudes outside the kitchen floor');
      for(const solid of interior.colliders.filter(c=>c.enabled!==false&&c.maxY>floorPlan.floorY+.05)){
        const wallBox=new THREE.Box3(new THREE.Vector3(solid.minX,solid.minY??floorPlan.floorY,solid.minZ),new THREE.Vector3(solid.maxX,solid.maxY??floorPlan.wallTop,solid.maxZ));
        assert(!b.intersectsBox(wallBox),id+' intersects '+(solid.wallId??solid.name));
      }
    }
  }
  for(const [dx,dz] of [[0,0],[-.20,-.18],[.20,-.18],[-.20,.18],[.20,.18]]){
    const ray=new THREE.Raycaster(new THREE.Vector3(table.x+dx,floorPlan.floorY+.02,table.z+dz),new THREE.Vector3(0,-1,0),0,.10);
    const hit=ray.intersectObjects(floorMeshes,false)[0];assert(hit,'New nook has no actual kitchen floor');near(hit.point.y,floorPlan.floorY,.01);
  }
});

function hull(points){
  const p=[...new Map(points.map(v=>[`${v[0].toFixed(8)},${v[1].toFixed(8)}`,v])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lower=[],upper=[];
  for(const v of p){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),v)<=0)lower.pop();lower.push(v);}
  for(const v of p.toReversed()){while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),v)<=0)upper.pop();upper.push(v);}
  return lower.slice(0,-1).concat(upper.slice(0,-1));
}
function pointSegment(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz,t=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/d)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);}
function polygonGap(a,b){
  let separated=false;
  for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
    const p=polygon[i],q=polygon[(i+1)%polygon.length],nx=p[1]-q[1],nz=q[0]-p[0];
    const pa=a.map(v=>v[0]*nx+v[1]*nz),pb=b.map(v=>v[0]*nx+v[1]*nz);
    if(Math.max(...pa)<Math.min(...pb)||Math.max(...pb)<Math.min(...pa))separated=true;
  }
  if(!separated)return 0;
  let gap=Infinity;for(const [points,edges] of [[a,b],[b,a]])for(const p of points)for(let i=0;i<edges.length;i++)gap=Math.min(gap,pointSegment(p,edges[i],edges[(i+1)%edges.length]));return gap;
}

check('the actual kitchen leaf and hardware clear both sets through the entire opening sweep',()=>{
  const door=house.group.userData.kitchenDoor,leaf=house.group.getObjectByName('house-kitchenDoor');assert(door&&leaf);
  const closed=house.colliders.find(c=>c.name==='closed kitchen exterior door'),swing=house.colliders.find(c=>c.name==='swinging kitchen exterior door');assert(closed&&swing);
  house.setDoorsOpen(false);scene.updateMatrixWorld(true);
  const inverse=leaf.matrixWorld.clone().invert(),points=[];
  leaf.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)points.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(inverse));});
  assert(points.length>100,'Door mesh inspection did not include its real leaf and fittings');
  assert(points.every(v=>v.toArray().every(Number.isFinite)),'Nonfinite kitchen-door geometry');
  const steps=200,maxRadius=Math.max(...points.map(v=>Math.hypot(v.x,v.z)));
  // Smoothstep has maximum derivative 1.5. This upper bound on one complete
  // interval of vertex travel also covers every unsampled intermediate pose.
  const betweenPoseMargin=maxRadius*(Math.PI/2)*1.5/steps;
  const summaries={};
  for(const year of years){setEra(year);house.setDoorsOpen(false);let meshGap=Infinity,colliderGap=Infinity;
    const active=[table.id,...(year===1981?stoolIds:chairIds),...[...feedingIds,...headIds].filter(id=>item(id).active)].map(id=>({id,polygon:corners(box(item(id)))}));
    for(let phase=0;phase<=steps;phase++){
      if(phase)house.updateDoors({x:door.x,z:door.z},.55/steps);
      leaf.updateWorldMatrix(true,true);
      const polygon=hull(points.map(v=>{const p=v.clone().applyMatrix4(leaf.matrixWorld);return[p.x,p.z];}));
      assert.equal(closed.enabled,phase===0);assert.equal(swing.enabled,phase>0);
      for(const target of active){
        const gap=polygonGap(polygon,target.polygon);meshGap=Math.min(meshGap,gap);
        assert(gap>betweenPoseMargin,`${year}: ${target.id} enters the actual door sweep at phase ${phase}/${steps}`);
        if(phase){const c=[[swing.minX,swing.minZ],[swing.maxX,swing.minZ],[swing.maxX,swing.maxZ],[swing.minX,swing.maxZ]],cg=polygonGap(c,target.polygon);colliderGap=Math.min(colliderGap,cg);assert(cg>0,`${year}: ${target.id} intersects the moving door collider`);}
      }
    }
    near(Math.abs(leaf.rotation.y),Math.PI/2,1e-8);
    summaries[year]={poses:steps+1,minMeshGap:meshGap,minColliderGap:colliderGap,betweenPoseMargin};
  }
  measurements.doorSweep=summaries;
});

check('both years retain clear walking routes to the courtyard, utility exit and family room',()=>{
  // End the family connection 0.65 m inside that room. The separate 1981
  // rocking horse farther east is unrelated to the breakfast-corner aisle.
  // Start the family route on the clear aisle east of the head chair.
  const paths={courtyard:[[-4.43,-10.95],[-4.43,-12],[-2.45,-12]],utility:[[-5.82,-11.82],[-5.82,-13.7],[-5.2,-13.7],[-5.2,-15.1]],family:[[-5.05,-11.3],[-4.8,-10.4],[-3.4,-10]]};
  // Follow the diagonal gap between the two sets from the main aisle.
  const report={};
  for(const year of years){setEra(year);house.setDoorsOpen(true);
    const turn=year===1981?[[-4.96,-11.40],[-5.22,-11.665],[-5.32,-11.726],[-5.46,-11.775]]:[[-4.96,-11.40],[-5.20,-11.51],[-5.47,-11.735]];
    paths.approach=[[-4.92,-10.59],...turn,paths.utility[0]];
    const profile=getPerspectiveProfile(year,'parent'),r=profile.radius;
    const furniture=[...nookIds,'kitchen-breakfast-table','breakfast-chair-north','breakfast-chair-east','kitchen-buffet'].filter(id=>item(id).active).map(id=>({id,b:box(item(id))}));
    const routes={};
    for(const [name,waypoints] of Object.entries(paths)){let samples=0,minFurnitureGap=Infinity;
      for(let i=1;i<waypoints.length;i++){
        const a=waypoints[i-1],b=waypoints[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.01);
        for(let j=0;j<=count;j++){
          const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count,floor=surfaceHeight(x,z);samples++;
          const blocked=colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+profile.bodyHeight&&x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r);
          assert.equal(blocked.length,0,`${year} ${name} route blocked at ${x},${z}: ${blocked.map(c=>c.name).join(', ')}`);
          for(const {id,b:bounds} of furniture){
            // For the diagonal approach use the distance from a round body
            // to the furniture corner. Keep square margins on straight paths.
            const dx=Math.max(0,bounds.min.x-x,x-bounds.max.x),dz=Math.max(0,bounds.min.z-z,z-bounds.max.z);
            const gap=(name==='approach'?Math.hypot(dx,dz):Math.max(dx,dz))-r;
            minFurnitureGap=Math.min(minFurnitureGap,gap);assert(gap>0,`${year} ${name} route visually crosses ${id}`);
          }
        }
      }
      routes[name]={samples,minFurnitureGap};
    }
    report[year]=routes;
  }
  measurements.walkingRoutes=report;
});

check('the original-label Play-Doh can is supported, finite and clear of the bedroom toys',()=>{
  setEra(1981);expectVisible(can.id,false);
  setEra(1987);containedBySupport(can,item('child-closet-craft-shelf'));expectVisible(can.id,true);
  const b=box(can);near(b.max.y-b.min.y,.108,.001);
  const actual=new THREE.Box3();let vertices=0,labelMeshes=0;
  for(const m of meshes(can.id)){const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);assert(v.toArray().every(Number.isFinite));actual.expandByPoint(v);vertices++;}
    if(m.material.map===photoTexture){labelMeshes++;const uv=m.geometry.attributes.uv;assert(uv);
      for(let i=0;i<uv.count;i++)assert(Number.isFinite(uv.getX(i)+uv.getY(i))&&uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1,'Play-Doh label UV left its original image');
    }
  }
  assert(labelMeshes>0,'The supplied Play-Doh texture was not wired to its actual curved label');
  near(actual.min.y,b.min.y);near(actual.max.y,b.max.y);
  for(const id of ['child-slot-car-racing-set','child-racing-controller','child-racing-controller-cord','child-table-comic'])assert(!b.clone().expandByScalar(.005).intersectsBox(box(item(id))),'Play-Doh can intersects '+id);
  measurements.playDoh={vertices,bounds:{min:actual.min.toArray(),max:actual.max.toArray()},support:can.supportId};
});

setEra(1987);
console.log(JSON.stringify({passed:true,checks:results.length,...measurements,scope:'Production Three.js model, era state, tabletop supports, continuous door-sweep clearance and local walking routes'},null,2));
