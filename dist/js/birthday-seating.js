import {model,tau} from './occasion-model.js';

// The pool and fort trade ends of the yard between memories. Keep the
// circle in the open grass, clear of the slide landing and the tire swing.
export const circleCenters={
  1981:{x:2.67,z:-20.34},
  1987:{x:2.04,z:-22.85}
};
const radius=1.57;
const patioSlots=[0,2,3,5];
function place(slot){
  const yaw=slot*tau/7+.36;
  return {x:radius*Math.sin(yaw),z:radius*Math.cos(yaw),yaw};
}

// The blue chairs normally hang folded on the east wall. Give them a
// crossed timber frame, a tensioned canvas seat and stitched back when open.
function openChairs(T){
  return model(T,'Blue canvas chairs from the garage',({root,group,box,cyl})=>{
    const wood=0x584631,edge=0x776044,blue=0x557982,hem=0x3c5964;
    for(const slot of [1,4]){
      const {x,z,yaw}=place(slot);
      const seat=group(root,x,0,z);seat.rotation.y=yaw;
      const beam=(x,y0,z0,y1,z1,w,color)=>{
        const stick=box(seat,'Folding timber frame',color,x,(y0+y1)/2,(z0+z1)/2,w,Math.hypot(y1-y0,z1-z0),.034);
        stick.rotation.x=Math.atan2(z1-z0,y1-y0);
      };
      for(const d of [-1,1]){
        beam(d*.222,.012,-.247,.456,.21,.037,wood);
        beam(d*.222,.456,.21,1.013,.305,.037,wood);
        beam(d*.183,.012,.245,.448,-.223,.035,edge);
        beam(d*.209,.446,-.24,.446,.222,.032,wood);
        cyl(seat,'Steel pivot',0x414848,d*.207,.236,-.016,.019,.096,.019,8).rotation.z=Math.PI/2;
      }
      box(seat,'Timber top rail',edge,0,1.006,.305,.514,.048,.043);
      box(seat,'Front stretcher',wood,0,.132,-.123,.43,.034,.032);
      box(seat,'Rear stretcher',edge,0,.123,.126,.37,.031,.032);
      box(seat,'Canvas seat',blue,0,.46,-.013,.432,.026,.445);
      for(const z of [-.223,.196])box(seat,'Bound seat edge',hem,0,.463,z,.434,.028,.014);
      const back=group(seat,0,.843,.268);back.rotation.x=.169;
      box(back,'Blue canvas back',blue,0,0,0,.446,.224,.023);
      for(const d of [-1,1])box(back,'Stitched hem',hem,0,d*.103,0,.445,.014,.027);
    }
  });
}

export function createBirthdaySeating(T,site,yard,garage){
  const group=openChairs(T);
  const stored=garage.group.children.filter(o=>o.userData.motion==='folded-garage-chairs');
  const seats=yard.items.filter(item=>yard.ranges.has(item.id));
  // Capture the original positions once on the first birthday. Restore
  // those exact floats on every move so repeat visits never drift.
  const home=new Map(seats.map(item=>[item.id,{
    x:item.x,z:item.z,yaw:item.yaw,bounds:item.geometryBounds,footprint:item.footprint,
    parts:yard.ranges.get(item.id).map(({geometry,start,count})=>{
      const saved=key=>geometry.attributes[key].array.slice(3*start,3*(start+count));
      return {geometry,start,count,positions:saved('position'),normals:saved('normal')};
    })
  }]));
  const v=new T.Vector3(),rotation=new T.Matrix4(),dirty=new Set();
  let active=null;
  function arrange(year){
    // Era switches also reapply the garage's ordinary visibility rules.
    for(const mesh of stored)mesh.visible=!year&&garage.getEra()!==2026&&garage.group.visible;
    if(year===active)return;
    const center=circleCenters[year];
    if(center)group.position.set(center.x,site.yardHeight,center.z);
    for(const item of seats){
      if(!item.eras.includes(active)&&!item.eras.includes(year))continue;
      const base=home.get(item.id);
      const moved=center&&item.eras.includes(year);
      const chair=item.supportId||item.id;
      // Lower the web chairs to the grass, carrying the booster with its seat.
      const drop=home.get(chair).bounds.min[1]-site.yardHeight;
      const index=chair.match(/patio-chair-(\d)/);
      const slot=index?patioSlots[Number(index[1])-1]:6;
      const local=place(slot);
      const x=moved?center.x+local.x:base.x,z=moved?center.z+local.z:base.z;
      const yaw=moved?local.yaw:base.yaw;
      rotation.makeRotationY(yaw-base.yaw);
      const bounds=new T.Box3();
      for(const {geometry,start,count,positions,normals} of base.parts){
        const {position,normal}=geometry.attributes;
        if(moved){
          for(let j=0;j<count;j++){
            v.fromArray(positions,3*j);
            v.x-=base.x;v.y-=drop;v.z-=base.z;v.applyMatrix4(rotation);v.x+=x;v.z+=z;
            position.setXYZ(start+j,v.x,v.y,v.z);bounds.expandByPoint(v);
            v.fromArray(normals,3*j).transformDirection(rotation);
            normal.setXYZ(start+j,v.x,v.y,v.z);
          }
        }else{
          position.array.set(positions,3*start);normal.array.set(normals,3*start);
        }
        dirty.add(geometry);
      }
      const geometryBounds=moved?{min:bounds.min.toArray(),max:bounds.max.toArray()}:base.bounds;
      const {min,max}=geometryBounds;
      const footprint=moved?[[min[0],min[2]],[max[0],min[2]],[max[0],max[2]],[min[0],max[2]]]:base.footprint;
      Object.assign(item,{x,z,yaw,geometryBounds,footprint});
      Object.assign(item.metadata,{bounds:geometryBounds,footprint});
    }
    for(const g of dirty){
      g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;
      g.computeBoundingBox();g.computeBoundingSphere();
    }
    dirty.clear();active=year;
  }
  return {group,arrange};
}
