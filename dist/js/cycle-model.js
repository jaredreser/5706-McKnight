/* Turn isolated furnishing batches into one movable, persistent cycle.
 * The source meshes and materials are reused. Era switches still own the
 * same finished batches, including the wheel meshes nested below pivots.
 */
export function prepareCycleModel(THREE,{source,id,colliders,kind,wheelbase,wheels=[],foldingParts=[]}){
  const item=source.items.find(entry=>entry.id===id);
  if(!item)throw new Error(`Missing rideable cycle ${id}`);
  const batches=[];
  source.group.traverse(mesh=>{
    if(mesh.isMesh&&mesh.userData.furnishingIds?.includes(id))batches.push(mesh);
  });
  if(!batches.length||batches.some(mesh=>mesh.userData.furnishingIds.length!==1))throw new Error(`Cycle ${id} requires isolated motion batches`);
  const ownColliders=colliders.filter(box=>(box.furnishingId||box.itemId)===id);
  for(const box of ownColliders)box.cycleId=id;
  const home={x:item.x,y:Math.min(...ownColliders.map(box=>box.minY)),z:item.z,yaw:item.yaw};
  const group=new THREE.Group();group.name=item.name;
  group.position.set(home.x,home.y,home.z);group.rotation.order='YXZ';group.rotation.y=home.yaw;
  group.userData={furnishingId:id,cycleId:id,kind,keepColor:true,parked:true,riding:false,
    eras:[...item.eras],parts:batches.flatMap(mesh=>mesh.userData.parts||[])};
  source.group.add(group);group.updateMatrixWorld(true);
  const inverseHome=group.matrixWorld.clone().invert();
  const localSolids=ownColliders.map(box=>({box,local:new THREE.Box3(
    new THREE.Vector3(box.minX,box.minY,box.minZ),new THREE.Vector3(box.maxX,box.maxY,box.maxZ)
  ).applyMatrix4(inverseHome)}));
  const wheelPivots=wheels.map(wheel=>{
    const pivot=new THREE.Group();pivot.name=wheel.name;
    pivot.position.fromArray(wheel.center);group.add(pivot);
    return {...wheel,pivot,angle:0};
  });
  const foldingPivots=foldingParts.map(part=>{
    const pivot=new THREE.Group();pivot.name=part.name;pivot.position.fromArray(part.center);group.add(pivot);
    return {...part,pivot};
  });
  for(const mesh of batches){
    mesh.geometry.applyMatrix4(inverseHome);
    const part=[...wheelPivots,...foldingPivots].find(candidate=>candidate.motion===mesh.userData.motion);
    if(part){
      mesh.geometry.translate(-part.center[0],-part.center[1],-part.center[2]);
      part.pivot.add(mesh);
    }else group.add(mesh);
    mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
    mesh.userData.keepColor=true;mesh.userData.cycleId=id;
  }
  group.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(group);
  // Authored cycles rest on cardinal axes, so the inverse starting bounds
  // retain their exact local footprint. It also includes the folded stand.
  const localBounds=bounds.clone().applyMatrix4(inverseHome);
  const transformed=new THREE.Box3();
  const syncedPosition=new THREE.Vector3(),syncedQuaternion=new THREE.Quaternion(),syncedScale=new THREE.Vector3(),syncedParentMatrix=new THREE.Matrix4();
  let riding=false,syncedParent=null;
  function sync(){
    group.updateMatrixWorld(true);
    // Rolling a circular wheel must not inflate its extent to the diagonal
    // of a rotated bounding-box square. The fixed local envelope contains
    // every rolling angle and the frame, without per-frame vertex scans.
    bounds.copy(localBounds).applyMatrix4(group.matrixWorld);
    for(const {box,local} of localSolids){
      transformed.copy(local).applyMatrix4(group.matrixWorld);
      Object.assign(box,{minX:transformed.min.x,maxX:transformed.max.x,minY:transformed.min.y,maxY:transformed.max.y,minZ:transformed.min.z,maxZ:transformed.max.z});
    }
    const {x,z}=group.position,yaw=group.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    item.x=x;item.z=z;item.yaw=yaw;
    for(let index=0;index<4;index++){
      const lx=(index===0||index===3?-1:1)*item.width/2,lz=(index<2?-1:1)*item.depth/2;
      item.footprint[index][0]=x+lx*c+lz*s;item.footprint[index][1]=z-lx*s+lz*c;
    }
    bounds.min.toArray(item.geometryBounds.min);bounds.max.toArray(item.geometryBounds.max);
    syncedPosition.copy(group.position);syncedQuaternion.copy(group.quaternion);syncedScale.copy(group.scale);
    syncedParent=group.parent;if(group.parent)syncedParentMatrix.copy(group.parent.matrixWorld);
  }
  function updatePose({x=group.position.x,y=group.position.y,z=group.position.z,yaw=group.rotation.y,pitch=group.rotation.x,distance=0}={}){
    if(![x,y,z,yaw,pitch,distance].every(Number.isFinite))throw new TypeError('Cycle pose must be finite.');
    group.parent?.updateWorldMatrix(true,false);
    // Wheel travel and mounting still synchronize the authored moving parts.
    // An exact stationary pose needs no matrix, collider or footprint rewrite.
    if(distance===0&&x===group.position.x&&y===group.position.y&&z===group.position.z&&yaw===group.rotation.y&&pitch===group.rotation.x&&group.rotation.z===0&&
      syncedPosition.equals(group.position)&&syncedQuaternion.equals(group.quaternion)&&syncedScale.equals(group.scale)&&
      syncedParent===group.parent&&(!group.parent||syncedParentMatrix.equals(group.parent.matrixWorld)))return;
    group.position.set(x,y,z);group.rotation.set(pitch,yaw,0,'YXZ');
    for(const wheel of wheelPivots){
      wheel.angle=(wheel.angle-distance/wheel.radius)%(Math.PI*2);wheel.pivot.rotation.x=wheel.angle;
    }
    sync();
  }
  function setRiding(on){
    riding=Boolean(on);group.userData.riding=riding;group.userData.parked=!riding;
    for(const part of foldingPivots)part.pivot.rotation[part.axis||'x']=riding?part.ridingAngle:0;
    sync();
  }
  function isAvailable(year){
    if(!item.eras.includes(year)||!item.active)return false;
    for(let ancestor=group;ancestor;ancestor=ancestor.parent)if(!ancestor.visible)return false;
    return batches.some(mesh=>mesh.visible);
  }
  sync();
  item.rideable=true;item.rideableRole='child';item.rideableKind=kind;
  return {id,kind,name:item.name,group,item,batches,colliders:ownColliders,bounds,localBounds,home,wheelbase,
    wheels:wheelPivots,updatePose,setRiding,isAvailable,get riding(){return riding;}};
}
