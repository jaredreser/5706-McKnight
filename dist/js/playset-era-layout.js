/* Keep the photographed early playset pose and the later remembered pose on
 * one set of meshes. The kit bakes world geometry, so each era applies a rigid
 * delta to those batches, their solid parts and the existing play controls.
 */
export const playsetEraPoses=Object.freeze({
  // From the prior early pose: eight feet west and ten feet north.
  1981:Object.freeze({x:.3616,z:-27.248,yaw:Math.PI}),
  1987:Object.freeze({x:6,z:-20.7,yaw:.55}),
});
export const playsetLayoutIds=Object.freeze(['backyard-fort','backyard-fort-swings','backyard-toddler-swing']);

export function bindPlaysetEraLayout(THREE,model,colliders,play){
  const ids=new Set(playsetLayoutIds),base=playsetEraPoses[1987],floorY=play.fort.floorY;
  // The relocated early slide ends beside the separate tree-hung child seat.
  // A small step east on dismount clears that seat without moving either toy.
  const slideGroundByEra={1981:[-.20,0,-4.48],1987:[...play.fort.slide.ground]};
  const matrixAt=pose=>new THREE.Matrix4().makeRotationY(pose.yaw).setPosition(pose.x,floorY,pose.z);
  const inverseBase=matrixAt(base).invert();
  const transforms=new Map(Object.entries(playsetEraPoses).map(([year,pose])=>[
    Number(year),Number(year)===1987?new THREE.Matrix4():matrixAt(pose).multiply(inverseBase)
  ]));
  const items=model.items.filter(item=>ids.has(item.id));
  const meshes=[];
  model.group.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.userData.furnishingIds?.some(id=>ids.has(id)))return;
    if(mesh.userData.furnishingIds.length!==1)throw new Error('Moving playset parts need dedicated material batches.');
    meshes.push(mesh);
  });
  const swings=play.swings.filter(swing=>['playset-belt','playset-toddler'].includes(swing.id));
  const moving=new Set(swings.flatMap(swing=>swing.meshes));
  const fixedMeshes=meshes.filter(mesh=>!moving.has(mesh));
  for(const mesh of fixedMeshes)mesh.matrixAutoUpdate=false;
  const solids=colliders.filter(collider=>ids.has(collider.itemId));
  for(const solid of solids)if(!solid.playsetRestShape)throw new Error(`Missing exact playset shape: ${solid.name}`);

  // Compute each early bound from the actual vertices, not a rotated world
  // bounding box. The later records retain their exact established bounds.
  const records=new Map();
  const point=new THREE.Vector3();
  for(const item of items){
    const source={x:item.x,z:item.z,yaw:item.yaw,geometryBounds:item.geometryBounds,
      footprint:item.footprint,nominalFootprint:item.nominalFootprint};
    const earlyBounds=new THREE.Box3();
    for(const mesh of meshes.filter(mesh=>mesh.userData.furnishingIds.includes(item.id))){
      const positions=mesh.geometry.attributes.position;
      for(let i=0;i<positions.count;i++){
        point.fromBufferAttribute(positions,i).applyMatrix4(transforms.get(1981));earlyBounds.expandByPoint(point);
      }
    }
    const center=new THREE.Vector3(source.x,floorY,source.z).applyMatrix4(transforms.get(1981));
    const bounds={min:earlyBounds.min.toArray(),max:earlyBounds.max.toArray()};
    const {min,max}=bounds;
    const footprint=[[min[0],min[2]],[max[0],min[2]],[max[0],max[2]],[min[0],max[2]]];
    const nominalFootprint=source.nominalFootprint.map(([x,z])=>{
      point.set(x,floorY,z).applyMatrix4(transforms.get(1981));return [point.x,point.z];
    });
    records.set(item,{1987:source,1981:{x:center.x,z:center.z,yaw:source.yaw+Math.PI-base.yaw,
      geometryBounds:bounds,footprint,nominalFootprint}});
    item.eraPlacement={1981:{...records.get(item)[1981]},1987:{...source}};
  }
  const metadata={sourcePhoto:'IMG_0360.jpeg',dimensionsEstimated:true,
    placements:{1981:{...playsetEraPoses[1981],facing:'south, toward the house',back:'north fence',
        shiftFromPreviousEarlyPose:{westFeet:8,northFeet:10},slideDismountStepEastMeters:.20},
      1987:{...base,facing:'established later position'}},era:1987};
  function setEra(year){
    const poseYear=year===1981?1981:1987,pose=playsetEraPoses[poseYear],delta=transforms.get(poseYear);
    const yawOffset=pose.yaw-base.yaw;
    for(const mesh of fixedMeshes){mesh.matrix.copy(delta);mesh.matrixWorldNeedsUpdate=true;}
    for(const solid of solids){
      const shape=solid.playsetRestShape;
      point.set(shape.x,0,shape.z).applyMatrix4(delta);
      const yaw=shape.yaw+yawOffset,c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
      const halfX=(shape.width*c+shape.depth*s)/2,halfZ=(shape.depth*c+shape.width*s)/2;
      Object.assign(solid,{minX:point.x-halfX,maxX:point.x+halfX,minZ:point.z-halfZ,maxZ:point.z+halfZ,
        minY:shape.minY,maxY:shape.maxY});
    }
    for(const swing of swings)swing.setLayoutTransform(delta,yawOffset);
    for(const item of items){
      Object.assign(item,records.get(item)[poseYear]);
      if(item.metadata)Object.assign(item.metadata,{bounds:item.geometryBounds,footprint:item.footprint,
        eraPlacement:item.eraPlacement});
    }
    Object.assign(play.fort,pose);
    play.fort.slide.ground=slideGroundByEra[poseYear];
    metadata.era=year;metadata.current={...pose};
    model.group.userData.playsetLayout=metadata;
    return year;
  }
  return {setEra,metadata,meshes,colliders:solids};
}
