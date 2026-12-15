#!/usr/bin/env node
// Validate the expanded suite from its actual room slabs, walls, doors and
// furnishings. The route search remains indoors and uses the game's avatar.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,surfaceHeight} from '../dist/js/site.js';
import {floorPlan,pointInPolygon,roomArea} from '../dist/js/floorplan.js';
import {buildHouse} from '../dist/js/house.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings,findRoomWalkPoint} from '../dist/js/furnishings.js';
import {getPerspectiveProfile,perspectiveRoles} from '../dist/js/walk-view.js';

let count=0;const check=(name,fn)=>{fn();count++;console.log('PASS '+name);};
const near=(actual,expected,tolerance=1e-6)=>assert(Math.abs(actual-expected)<=tolerance,`${actual} should equal ${expected}`);
const rooms=new Map(floorPlan.rooms.map(room=>[room.id,room]));
function onEdge(x,z,poly,tolerance=1e-7){
  return poly.some(([ax,az],i)=>{const [bx,bz]=poly[(i+1)%poly.length],dx=bx-ax,dz=bz-az,length=dx*dx+dz*dz;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/length));return Math.hypot(x-ax-t*dx,z-az-t*dz)<=tolerance;});
}
const inside=(x,z,room)=>pointInPolygon(x,z,room.polygon)||onEdge(x,z,room.polygon,.015);

check('Every exact floor-plan cell belongs to one room inside the unchanged exterior',()=>{
  const polygons=[floorPlan.footprint,...floorPlan.rooms.map(r=>r.polygon)],vertices=polygons.flat();
  for(const polygon of polygons)polygon.forEach(([x,z],i)=>{const next=polygon[(i+1)%polygon.length];assert(x===next[0]||z===next[1],'The exact cell partition assumes orthogonal wall lines');});
  const xs=[...new Set(vertices.map(p=>p[0]))].sort((a,b)=>a-b),zs=[...new Set(vertices.map(p=>p[1]))].sort((a,b)=>a-b);
  // These are all induced rectangular cells, rather than an approximate grid
  // that could miss a narrow gap or overlapping sliver beside a moved wall.
  for(let xi=1;xi<xs.length;xi++)for(let zi=1;zi<zs.length;zi++){
    const x=(xs[xi-1]+xs[xi])/2,z=(zs[zi-1]+zs[zi])/2,containing=floorPlan.rooms.filter(r=>pointInPolygon(x,z,r.polygon));
    assert.equal(containing.length,pointInPolygon(x,z,floorPlan.footprint)?1:0,`Floor cell (${x},${z}) has ${containing.map(r=>r.id).join(', ')||'no room'}`);
  }
  near(floorPlan.rooms.reduce((sum,r)=>sum+roomArea(r),0),roomArea({polygon:floorPlan.footprint}));
  assert.equal(rooms.size,17);for(const room of rooms.values())assert(pointInPolygon(...room.label,room.polygon),`${room.id} label belongs inside its own room`);
});

const mats={};
for(const [name,color]of Object.entries({roof:0x777b7a,brick:0xb38c70,trim:0xe8e6d7,siding:0xe8e6d7,glass:0x637876,dark:0x263232,concrete:0xb9b5a5,metal:0x77705b,wood:0xa59c86,screen:0x424c43,grass:0x71934a,soil:0x675240,bark:0x756048,leaf:0x527443})){
  mats[name]=new THREE.MeshStandardMaterial({color,roughness:.9});mats[name].name='suite-check-'+name;mats[name].userData.role=name;
}
const house=buildHouse(THREE,site,mats),interior=buildInterior(THREE,site,floorPlan),furnishings=buildFurnishings(THREE,site,floorPlan);
const scene=new THREE.Group();scene.add(house.group,interior.group,furnishings.group);scene.updateMatrixWorld(true);
const colliders=[...house.colliders,...interior.colliders,...furnishings.colliders];
const floorMeshes=interior.group.children.filter(mesh=>mesh.isMesh&&mesh.userData.roomId),ray=new THREE.Raycaster();
const occupied=(x,z,solids,radius)=>solids.some(c=>x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);

check('New bedroom bay, enlarged bath and relocated closet have their own continuous floor surfaces',()=>{
  for(const [id,x,z] of [['master',4.43,-11.75],['ensuite',4.15,-9.50],['ensuite',6.0,-9.70],['upper-closet',1.42,-10.15],['hall',2.95,-10.7]]){
    const room=rooms.get(id);assert(pointInPolygon(x,z,room.polygon),`${id} owns its reclaimed floor`);
    const floor=floorMeshes.find(mesh=>mesh.userData.roomId===id);assert(floor);
    ray.set(new THREE.Vector3(x,floorPlan.floorY+.04,z),new THREE.Vector3(0,-1,0));ray.far=.10;
    const hit=ray.intersectObject(floor,false)[0];assert(hit,`${id} floor must face upward at the new space`);near(hit.point.y,floorPlan.floorY,1e-5);near(surfaceHeight(x,z),floorPlan.floorY);
  }
  assert(roomArea(rooms.get('master'))>15);assert(roomArea(rooms.get('ensuite'))>11);
  assert(roomArea(rooms.get('hall'))<10,'The former broad junction is reclaimed');
});

check('Bathroom fittings remain in their rooms and the south-wall vanity has a clear frontal approach',()=>{
  for(const item of furnishings.items.filter(item=>['master','ensuite','hall-bath'].includes(item.roomId))){
    const room=rooms.get(item.roomId);
    let points=item.footprint;
    if(item.id==='ensuite-yellow-walls'){
      // The bounding rectangle spans the entrance bay. Check the L-shaped
      // wall finish at the panel vertices, including both sides of its jog.
      points=[];
      furnishings.group.traverse(mesh=>{
        if(!mesh.isMesh||!mesh.userData.furnishingIds?.includes(item.id))return;
        const attr=mesh.geometry.attributes.position;
        for(let i=0;i<attr.count;i++){
          const v=new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);
          points.push([v.x,v.z]);
        }
      });
      assert(points.length>0,'Missing en-suite wall panels');
    }
    for(const [x,z] of points)assert(inside(x,z,room),`${item.id} leaves ${item.roomId} at ${x},${z}`);
    assert(item.geometryBounds.max[1]<=floorPlan.wallTop+.025,`${item.id} exceeds the ceiling`);
  }
  const vanity=furnishings.items.find(item=>item.id==='master-vanity'),shower=furnishings.items.find(item=>item.id==='master-shower'),toilet=furnishings.items.find(item=>item.id==='master-toilet');
  near(vanity.z,-9.212);near(shower.z,-11.75);near(toilet.z,-11.865);
  const southWall=floorPlan.walls.find(w=>w.id==='office-north');
  assert(vanity.geometryBounds.max[2]<=southWall.a[1]-floorPlan.wallThickness/2+.012,'Vanity remains in front of the new south wall');
  const upper=interior.closetDoors.doors.find(door=>door.roomId==='upper-closet');assert(upper);
  near(upper.getState().center[0],2.35);near(upper.getState().center[1],-10.12);
  assert.deepEqual(upper.getState().normal,[1,0],'Relocated closet leaf opens inward to the west, clear of the hall');
});

function opening(id){
  for(const wall of floorPlan.walls){const o=wall.openings.find(o=>o.id===id);if(!o)continue;
    const dx=wall.b[0]-wall.a[0],dz=wall.b[1]-wall.a[1],length=Math.hypot(dx,dz);
    return {id,x:wall.a[0]+dx*o.center/length,z:wall.a[1]+dz*o.center/length,normal:[-dz/length,dx/length],width:o.width};}
  throw Error('Missing doorway '+id);
}
const floorBounds={x0:Math.min(...floorPlan.footprint.map(p=>p[0])),x1:Math.max(...floorPlan.footprint.map(p=>p[0])),z0:Math.min(...floorPlan.footprint.map(p=>p[1])),z1:Math.max(...floorPlan.footprint.map(p=>p[1]))};
const navigationResults=[];
function verifyNavigation(year,role){
  house.setEra(year);furnishings.setEra(year);house.setDoorsOpen(true);
  interior.bedroomCloset.setOpen(true);interior.closet.setOpen(true);interior.closetDoors.setAllOpen(true);
  scene.updateMatrixWorld(true);
  const profile=getPerspectiveProfile(year,role),radius=profile.radius,step=.05;
  const active=colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floorPlan.floorY+.06&&(c.minY??-Infinity)<floorPlan.floorY+profile.bodyHeight);
  const nx=Math.ceil((floorBounds.x1-floorBounds.x0)/step)+1,nz=Math.ceil((floorBounds.z1-floorBounds.z0)/step)+1,total=nx*nz;
  const valid=new Uint8Array(total),visited=new Uint8Array(total),parents=new Int32Array(total);parents.fill(-1);
  const point=index=>[floorBounds.x0+(index%nx)*step,floorBounds.z0+Math.floor(index/nx)*step];
  for(let zi=0;zi<nz;zi++)for(let xi=0;xi<nx;xi++){
    const x=floorBounds.x0+xi*step,z=floorBounds.z0+zi*step;if(pointInPolygon(x,z,floorPlan.footprint))valid[zi*nx+xi]=1;
  }
  // Rasterize the same radius-expanded AABBs used by app.js. Their minimum
  // expanded width is 44 cm, far larger than this 5 cm four-neighbor step.
  // Thus a legal edge cannot jump a thin wall or diagonally clip a jamb.
  for(const c of active){
    const ix0=Math.max(0,Math.floor((c.minX-radius-floorBounds.x0)/step)),ix1=Math.min(nx-1,Math.ceil((c.maxX+radius-floorBounds.x0)/step));
    const iz0=Math.max(0,Math.floor((c.minZ-radius-floorBounds.z0)/step)),iz1=Math.min(nz-1,Math.ceil((c.maxZ+radius-floorBounds.z0)/step));
    for(let zi=iz0;zi<=iz1;zi++)for(let xi=ix0;xi<=ix1;xi++){
      const x=floorBounds.x0+xi*step,z=floorBounds.z0+zi*step;
      if(x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius)valid[zi*nx+xi]=0;
    }
  }
  function nearest(x,z){
    const xi=Math.round((x-floorBounds.x0)/step),zi=Math.round((z-floorBounds.z0)/step);let best=-1,distance=.09;
    for(let zz=zi-2;zz<=zi+2;zz++)for(let xx=xi-2;xx<=xi+2;xx++){
      if(xx<0||zz<0||xx>=nx||zz>=nz)continue;const id=zz*nx+xx;if(!valid[id])continue;const p=point(id),d=Math.hypot(x-p[0],z-p[1]);if(d<distance){distance=d;best=id;}
    }
    return best;
  }
  const seed=nearest(site.house.frontDoorX,Math.max(...rooms.get('entry').polygon.map(p=>p[1]))-.55);assert(seed>=0,'Front entrance has a safe start');
  const queue=new Int32Array(total);let head=0,tail=1;queue[0]=seed;visited[seed]=1;
  while(head<tail){
    const id=queue[head++],xi=id%nx,zi=Math.floor(id/nx);
    const neighbors=[];if(xi>0)neighbors.push(id-1);if(xi<nx-1)neighbors.push(id+1);if(zi>0)neighbors.push(id-nx);if(zi<nz-1)neighbors.push(id+nx);
    for(const next of neighbors)if(valid[next]&&!visited[next]){visited[next]=1;parents[next]=id;queue[tail++]=next;}
  }
  const reached=[];
  for(const room of rooms.values()){
    const p=findRoomWalkPoint(room,active,floorPlan.floorY,radius);assert(p,`${year} ${role}: ${room.id} has no safe standing point`);
    const id=nearest(...p);assert(id>=0&&visited[id],`${year} ${role}: no internal route from front entrance to ${room.id}`);reached.push(room.id);
  }
  for(const id of ['utility-entry','master-closet-entry','hall-junction','master-entry','ensuite-entry','hall-bath-entry','upper-closet-entry','office-entry','child-entry']){
    const door=opening(id);assert(door.width>radius*2+.1);
    for(const sign of [-1,1]){
      const x=door.x+sign*door.normal[0]*.36,z=door.z+sign*door.normal[1]*.36,target=nearest(x,z);
      assert(target>=0&&visited[target],`${year} ${role}: ${id} ${sign<0?'inside':'outside'} approach blocked`);
    }
    assert(!occupied(door.x,door.z,active,radius),`${year} ${role}: solid collider still spans ${id}`);
  }
  // Follow the recovered new entrance-bay route and check actual continuous
  // midpoints, rather than merely trusting the room connectivity metadata.
  for(const [x,z,label] of [[3.65,-15.45,'rear bedroom window'],[-5.82,-12.08,'nook aisle'],[4.43,-11.75,'new master bay'],[4.18,-9.50,'bath west annex'],[1.42,-10.15,'relocated closet'],[6.50,-9.90,'vanity approach']]){
    let id=nearest(x,z);assert(id>=0&&visited[id],`${year} ${role}: cannot reach ${label}`);
    while(parents[id]>=0){const previous=parents[id],a=point(id),b=point(previous);assert(!occupied((a[0]+b[0])/2,(a[1]+b[1])/2,active,radius),`${label} route crosses actual geometry`);id=previous;}
  }
  navigationResults.push({year,role,reached:reached.length,connectedNodes:tail,bodyHeight:profile.bodyHeight});
}
for(const year of [1981,1987,2026])for(const role of perspectiveRoles)check(`${year} ${role}: all17 spaces and changed suite doorways connect to the front entrance`,()=>verifyNavigation(year,role));

console.log(JSON.stringify({result:'passed',checks:count,roomCount:rooms.size,roomArea:roomArea({polygon:floorPlan.footprint}),navigation:navigationResults},null,2));
