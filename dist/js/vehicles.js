/* Family vehicles, drawn in the same metre scale as the house.
 * Local model noses point -Z. Placement is independent of vehicle geometry.
 */
import {buildMustang,buildVolvo} from './period-cars.js';
import {buildJeep} from './army-jeep.js';
import {buildPlymouthDuster} from './plymouth-duster.js';

export const vehiclePlacements=[
  {id:'mustang',name:'1977 Mustang II',shortName:'Mustang',color:'tan',builder:'mustang',bodyStyle:'coupe',eras:[1987],x:-4.50,z:13.77,y:0,yaw:Math.PI/2,location:'curb in front of the house'},
  {id:'duster',name:'1973 Plymouth Duster',shortName:'Duster',color:'yellow with black racing stripe',builder:'duster',bodyStyle:'fastback coupe',eras:[1981],x:-4.50,z:13.77,y:0,yaw:Math.PI/2,location:'curb in front of the house'},
  {id:'volvo',name:'1982 Volvo 240',shortName:'Volvo',color:'tan',builder:'volvo',bodyStyle:'sedan',eras:[1981,1987],x:-10.065,z:-6.25,y:.171,yaw:Math.PI,location:'driveway beside the house'},
  {id:'jeep',name:'WWII army Jeep',shortName:'Jeep',color:'olive green',builder:'jeep',eras:[1981,1987],x:4.30,z:13.72,y:0,yaw:Math.PI/2,location:'curb in front of the house'},
];

export function buildVehicles(THREE,site){
  const group=new THREE.Group();group.name='family vehicles';
  // These are the family's own cars even when parked/driven beyond the lot.
  // Inherited exemption preserves the authored paint, chrome and decals.
  group.userData.keepColor=true;
  const builders={mustang:buildMustang,volvo:buildVolvo,jeep:buildJeep,duster:buildPlymouthDuster};
  const colliders=[],instances=[],poseCache=new WeakMap();
  for(const placement of vehiclePlacements){
    const model=builders[placement.builder](THREE,{bodyStyle:placement.bodyStyle});
    const car=model.group;car.name=`parked-${placement.id}`;
    car.updateWorldMatrix(true,true);
    // Cache the full authored outline, including bumpers, spare tire and mirrors.
    // Driving rotates this box without rebuilding or changing the period models.
    const localBounds=new THREE.Box3().setFromObject(car);
    car.position.set(placement.x,placement.id==='volvo'?site.yardHeight+.021:site.roadY,placement.z);
    car.rotation.y=placement.yaw;
    car.userData={...car.userData,id:placement.id,displayName:placement.name,location:placement.location,dimensions:model.dimensions,parked:true};
    group.add(car);car.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(car);
    // Each parked vehicle is a solid obstacle to the walking avatar. Camera
    // movement uses the same world-space bounds as the visible model.
    const collider={name:`parked ${placement.name}`,type:'vehicle',vehicleId:placement.id,
      minX:bounds.min.x,maxX:bounds.max.x,minZ:bounds.min.z,maxZ:bounds.max.z,
      minY:bounds.min.y,maxY:bounds.max.y,enabled:true};
    colliders.push(collider);
    instances.push({id:placement.id,name:placement.name,shortName:placement.shortName,group:car,placement,dimensions:model.dimensions,localBounds,
      referenceNotes:model.referenceNotes||[],bounds:bounds.clone(),collider,
      turretGroup:model.turretGroup,setPerspective:model.setPerspective});
  }
  function updatePose(vehicle,pose){
    const instance=typeof vehicle==='string'?instances.find(v=>v.id===vehicle):vehicle;
    if(!instance||!instances.includes(instance))return false;
    const car=instance.group;
    const x=pose.x??car.position.x,y=pose.y??car.position.y,z=pose.z??car.position.z,yaw=pose.yaw??car.rotation.y;
    let synced=poseCache.get(instance);
    if(synced)car.parent?.updateWorldMatrix(true,false);
    // A seated driver still submits a pose while stopped. Keep the first sync
    // and any changed transform, but avoid revisiting every mesh at rest.
    if(synced&&x===car.position.x&&y===car.position.y&&z===car.position.z&&yaw===car.rotation.y&&
      synced.position.equals(car.position)&&synced.quaternion.equals(car.quaternion)&&synced.scale.equals(car.scale)&&
      synced.parent===car.parent&&(!car.parent||synced.parentMatrix.equals(car.parent.matrixWorld)))return true;
    car.position.set(x,y,z);car.rotation.y=yaw;
    car.updateWorldMatrix(true,true);
    instance.bounds.copy(instance.localBounds).applyMatrix4(car.matrixWorld);
    // Do not replace these objects: the walking and driving worlds share them.
    const b=instance.bounds,c=instance.collider;
    Object.assign(c,{minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z,minY:b.min.y,maxY:b.max.y});
    if(!synced){synced={position:new THREE.Vector3(),quaternion:new THREE.Quaternion(),scale:new THREE.Vector3(),parentMatrix:new THREE.Matrix4()};poseCache.set(instance,synced);}
    synced.position.copy(car.position);synced.quaternion.copy(car.quaternion);synced.scale.copy(car.scale);
    synced.parent=car.parent;if(car.parent)synced.parentMatrix.copy(car.parent.matrixWorld);
    return true;
  }
  let year=1987,perspective='parent';
  function setPerspective(role){
    if(!['baby','child','parent'].includes(role))throw new RangeError('Choose Baby, Child or Parent.');
    for(const instance of instances)instance.setPerspective?.(role);
    perspective=role;group.userData.perspective=role;return role;
  }
  function setEra(next){
    if(![1981,1987,2026].includes(next))throw new RangeError('Choose 1981, 1987 or 2026.');
    year=next;group.visible=next!==2026;group.userData.currentYear=next;
    for(const instance of instances){
      const present=group.visible&&instance.placement.eras.includes(next);
      instance.group.visible=present;instance.collider.enabled=present;
    }
    return year;
  }
  setPerspective(perspective);
  setEra(year);
  group.userData.note='The yellow 1973 Plymouth Duster replaces the tan Mustang in 1981; the Mustang appears in 1987. Each car keeps its own parked or driven pose. All family vehicles retain their original colors on and off the property. The Jeep turret appears in Baby and Child views; its complete body and collision envelope are unchanged between perspectives. Family vehicles are absent in 2026.';
  return {group,colliders,instances,updatePose,setEra,getEra:()=>year,setPerspective,getPerspective:()=>perspective};
}
