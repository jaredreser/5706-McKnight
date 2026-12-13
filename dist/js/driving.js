/* Compact arcade driving for the era-specific family vehicles.
 * Metres and seconds; vehicle noses point -Z. Positive input.steer turns right.
 * Space/keyboard/touch handling and view selection belong to app.js.
 */
export const drivingTuning=Object.freeze({
  forwardSpeed:6,boostSpeed:12,reverseSpeed:3,
  acceleration:3.8,reverseAcceleration:2.8,braking:9,coasting:2.1,
  lowSpeedSteer:.59,highSpeedSteer:.28,steerResponse:3.6,
  avatarRadius:.22,entryDistance:1.8,collisionMargin:.018,maxFrameTime:.25,
});

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const toward=(value,target,amount)=>value<target?Math.min(value+amount,target):Math.max(value-amount,target);
const finiteInput=value=>Number.isFinite(value)?clamp(value,-1,1):0;

function inPolygon(x,z,points){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    if((points[i][1]>z)!==(points[j][1]>z)&&x<(points[j][0]-points[i][0])*(z-points[i][1])/(points[j][1]-points[i][1])+points[i][0])inside=!inside;
  }
  return inside;
}

// Parameter of the first intersection with an expanded axis-aligned box.
// The optional y range makes the same slab test useful for chase-camera rays.
function segmentHit(a,b,box,pad=0,threeD=false){
  let near=0,far=1;
  const axes=threeD?['x','y','z']:['x','z'];
  for(const axis of axes){
    const key=axis.toUpperCase(),lo=(box['min'+key]??-Infinity)-pad,hi=(box['max'+key]??Infinity)+pad;
    const delta=b[axis]-a[axis];
    if(Math.abs(delta)<1e-9){if(a[axis]<lo||a[axis]>hi)return null;continue;}
    let t0=(lo-a[axis])/delta,t1=(hi-a[axis])/delta;
    if(t0>t1)[t0,t1]=[t1,t0];
    near=Math.max(near,t0);far=Math.min(far,t1);
    if(near>far)return null;
  }
  return near<=1&&far>=0?Math.max(near,0):null;
}

function shapeAt(vehicle,x,z,yaw){
  const b=vehicle.localBounds,c=Math.cos(yaw),s=Math.sin(yaw);
  const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
  const hw=(b.max.x-b.min.x)/2,hl=(b.max.z-b.min.z)/2;
  const centerX=x+c*cx+s*cz,centerZ=z-s*cx+c*cz;
  const ex=Math.abs(c)*hw+Math.abs(s)*hl,ez=Math.abs(s)*hw+Math.abs(c)*hl;
  return {x:centerX,z:centerZ,c,s,hw,hl,minX:centerX-ex,maxX:centerX+ex,minZ:centerZ-ez,maxZ:centerZ+ez};
}

// Four separating axes: the world's X/Z axes and the vehicle's own X/Z axes.
// This avoids a rotated car being stopped by the empty corners of its AABB.
function overlaps(shape,box,margin=0){
  if(shape.maxX+margin<=box.minX||shape.minX-margin>=box.maxX||shape.maxZ+margin<=box.minZ||shape.minZ-margin>=box.maxZ)return false;
  const dx=(box.minX+box.maxX)/2-shape.x,dz=(box.minZ+box.maxZ)/2-shape.z;
  const bx=(box.maxX-box.minX)/2,bz=(box.maxZ-box.minZ)/2,c=Math.abs(shape.c),s=Math.abs(shape.s);
  return Math.abs(dx*shape.c-dz*shape.s)<shape.hw+bx*c+bz*s+margin&&
    Math.abs(dx*shape.s+dz*shape.c)<shape.hl+bx*s+bz*c+margin;
}

export function createDrivingController({THREE,site,vehicles,colliders,surfaceHeight,getProfile=()=>({canDriveCars:true,bodyHeight:1.75})}){
  const tuning=drivingTuning,instances=vehicles.instances;
  let active=null;
  const cameraPosition=new THREE.Vector3(),cameraTarget=new THREE.Vector3();
  const bounds=site.bounds;
  // An open doorway or a high window must never turn the house into drivable
  // ground when surfaceHeight reports its raised interior floor.
  const h=site.house,buildingVolumes=[];
  if(h?.main){
    const inset=h.wallInset??.34,rear=h.main.z0+inset;
    buildingVolumes.push({name:'house interior',minX:h.main.x0+inset,maxX:h.main.x1-inset,minZ:rear,maxZ:h.main.z1-h.porchDepth});
    for(const wing of [h.westWing,h.eastWing])if(wing)buildingVolumes.push({name:'house rear wing',minX:wing.x0+inset,maxX:wing.x1-inset,minZ:wing.z0+inset,maxZ:rear+.02});
  }
  function ground(x,z){
    const base=surfaceHeight(x,z);
    // The driveway's drawn concrete is 21 mm above the surrounding lawn.
    if(site.driveway?.points&&z<site.sidewalk.z0&&Math.abs(base-site.yardHeight)<.025&&inPolygon(x,z,site.driveway.points))return site.yardHeight+.021;
    return base;
  }
  function usable(box,vehicle){return box.enabled!==false&&box!==vehicle.collider&&box.vehicleId!==vehicle.id;}
  function inWorld(x,z,radius=0){return x-radius>=bounds.x0&&x+radius<=bounds.x1&&z-radius>=bounds.z0&&z+radius<=bounds.z1;}
  function toLocal(vehicle,x,z){
    const car=vehicle.group,c=Math.cos(car.rotation.y),s=Math.sin(car.rotation.y),dx=x-car.position.x,dz=z-car.position.z;
    return {x:dx*c-dz*s,z:dx*s+dz*c};
  }
  function toWorld(vehicle,x,z){
    const car=vehicle.group,c=Math.cos(car.rotation.y),s=Math.sin(car.rotation.y);
    return {x:car.position.x+x*c+z*s,z:car.position.z-x*s+z*c};
  }
  function pathClear(a,b,vehicle,radius=tuning.avatarRadius){
    const fa=surfaceHeight(a.x,a.z),fb=surfaceHeight(b.x,b.z);
    if(!Number.isFinite(fa)||!Number.isFinite(fb)||Math.abs(fb-fa)>.36)return false;
    const floor=Math.min(fa,fb),ceiling=Math.max(fa,fb)+(getProfile().bodyHeight??1.75);
    for(const box of colliders){
      if(!usable(box,vehicle)||(box.maxY??Infinity)<=floor+.07||(box.minY??-Infinity)>=ceiling)continue;
      if(segmentHit(a,b,box,radius)!==null)return false;
    }
    // Sample the short access path so an exit cannot leap across a raised area.
    const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12));
    let previous=fa;
    for(let i=1;i<=steps;i++){
      const floorHere=surfaceHeight(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps);
      if(!Number.isFinite(floorHere)||Math.abs(floorHere-previous)>.36)return false;
      previous=floorHere;
    }
    return true;
  }
  function entryDistance(vehicle,player,maxDistance){
    for(let node=vehicle.group;node;node=node.parent)if(!node.visible)return Infinity;
    if(vehicle.collider.enabled===false)return Infinity;
    if(!player||!Number.isFinite(player.x)||!Number.isFinite(player.z)||!inWorld(player.x,player.z,tuning.avatarRadius))return Infinity;
    const local=toLocal(vehicle,player.x,player.z),b=vehicle.localBounds;
    const edge=toWorld(vehicle,clamp(local.x,b.min.x,b.max.x),clamp(local.z,b.min.z,b.max.z));
    const distance=Math.hypot(player.x-edge.x,player.z-edge.z);
    if(distance>maxDistance||!pathClear(player,edge,vehicle,.16))return Infinity;
    return distance;
  }
  function obstacleAt(vehicle,x,z,yaw,y){
    const shape=shapeAt(vehicle,x,z,yaw);
    if(shape.minX<bounds.x0||shape.maxX>bounds.x1||shape.minZ<bounds.z0||shape.maxZ>bounds.z1)return 'site boundary';
    for(const box of buildingVolumes)if(overlaps(shape,box,tuning.collisionMargin))return box.name;
    const low=y+.18,high=y+vehicle.localBounds.max.y;
    for(const box of colliders){
      if(!usable(box,vehicle)||(box.maxY??Infinity)<=low||(box.minY??-Infinity)>=high)continue;
      if(overlaps(shape,box,tuning.collisionMargin))return box.name||box.type||'obstacle';
    }
    return null;
  }
  function nearestVehicle(player,maxDistance=tuning.entryDistance){
    if(active||!getProfile().canDriveCars)return null;
    let nearest=null,distance=maxDistance;
    for(const vehicle of instances){
      const d=entryDistance(vehicle,player,maxDistance);
      if(d<=distance){nearest=vehicle;distance=d;}
    }
    return nearest;
  }
  function enter(carOrId,player){
    if(active||!getProfile().canDriveCars)return false;
    const vehicle=typeof carOrId==='string'?instances.find(v=>v.id===carOrId):carOrId;
    if(!vehicle||!instances.includes(vehicle)||!Number.isFinite(entryDistance(vehicle,player,tuning.entryDistance)))return false;
    const side=toLocal(vehicle,player.x,player.z).x>=0?1:-1;
    active={vehicle,speed:0,steering:0,distance:0,blocked:false,lastObstacle:null,entrySide:side};
    vehicle.group.userData.parked=false;vehicle.group.userData.driving=true;
    return true;
  }
  function update(dt,input={}){
    if(!active||!Number.isFinite(dt)||dt<=0)return;
    if(!getProfile().canDriveCars||active.vehicle.collider.enabled===false||!active.vehicle.group.visible||!vehicles.group.visible){stop();return;}
    const state=active,vehicle=state.vehicle,car=vehicle.group;
    const throttle=finiteInput(input.forward),steer=finiteInput(input.steer),boost=Boolean(input.boost);
    const wheelbase=vehicle.dimensions.wheelbase||2.4;
    const radius=Math.hypot(vehicle.localBounds.max.x-vehicle.localBounds.min.x,vehicle.localBounds.max.z-vehicle.localBounds.min.z)/2;
    let remaining=Math.min(dt,tuning.maxFrameTime),x=car.position.x,z=car.position.z,y=car.position.y,yaw=car.rotation.y;
    state.blocked=false;state.lastObstacle=null;
    while(remaining>1e-7){
      // Keep the farthest body corner's movement below roughly 5 cm. The
      // bounded substeps also cover a large frame after a background-tab pause.
      const cornerSpeed=Math.abs(state.speed)*(1+Math.tan(tuning.lowSpeedSteer)*radius/wheelbase);
      const step=Math.min(remaining,1/90,.05/Math.max(1,cornerSpeed));
      remaining-=step;
      const previousSpeed=state.speed;
      if(throttle>0){
        state.speed=state.speed<0?toward(state.speed,0,tuning.braking*step):toward(state.speed,(boost?tuning.boostSpeed:tuning.forwardSpeed)*throttle,tuning.acceleration*step);
      }else if(throttle<0){
        state.speed=state.speed>0?toward(state.speed,0,tuning.braking*step):toward(state.speed,tuning.reverseSpeed*throttle,tuning.reverseAcceleration*step);
      }else state.speed=toward(state.speed,0,tuning.coasting*step);
      const speed=(previousSpeed+state.speed)/2;
      const maxSteer=tuning.lowSpeedSteer+(tuning.highSpeedSteer-tuning.lowSpeedSteer)*clamp(Math.abs(speed)/tuning.boostSpeed,0,1);
      state.steering=toward(state.steering,steer*maxSteer,tuning.steerResponse*step);
      const deltaYaw=-speed/wheelbase*Math.tan(state.steering)*step;
      const nextYaw=yaw+deltaYaw,midYaw=yaw+deltaYaw/2;
      const nextX=x-Math.sin(midYaw)*speed*step,nextZ=z-Math.cos(midYaw)*speed*step,nextY=ground(nextX,nextZ);
      const obstacle=obstacleAt(vehicle,nextX,nextZ,nextYaw,nextY);
      if(obstacle){state.speed=0;state.blocked=true;state.lastObstacle=obstacle;break;}
      x=nextX;z=nextZ;y=nextY;yaw=nextYaw;state.distance+=Math.abs(speed*step);
    }
    // Keep angles well conditioned after many circuits around the block.
    yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
    vehicles.updatePose(vehicle,{x,z,y,yaw});
  }
  function exit(){
    if(!active)return null;
    const state=active,vehicle=state.vehicle,b=vehicle.localBounds,r=tuning.avatarRadius;
    const doorZ=clamp(-.18,b.min.z+.6,b.max.z-.6),candidates=[];
    for(const side of [state.entrySide,-state.entrySide]){
      for(const z of [doorZ,doorZ+.65,doorZ-.65]){
        const edgeX=side<0?b.min.x:b.max.x;
        candidates.push({edge:{x:edgeX,z},point:{x:edgeX+side*(r+.19),z}});
      }
    }
    // If both sides are tight, a clear route beyond a bumper is preferable to
    // trapping the driver or teleporting them through a neighboring fence.
    for(const end of [1,-1]){
      const edgeZ=end<0?b.min.z:b.max.z;
      for(const x of [0,-.48,.48])candidates.push({edge:{x,z:edgeZ},point:{x,z:edgeZ+end*(r+.22)}});
    }
    for(const candidate of candidates){
      const point=toWorld(vehicle,candidate.point.x,candidate.point.z),edge=toWorld(vehicle,candidate.edge.x,candidate.edge.z);
      // Walking uses the vehicle's shared AABB. With a diagonal car, merely
      // clearing the oriented body can still leave the avatar inside that box.
      // Extend the same outward path until it clears both collision systems.
      const dx=point.x-edge.x,dz=point.z-edge.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length,box=vehicle.collider,pad=r+.035;
      const tx=Math.abs(nx)>1e-8?((nx>0?box.maxX+pad:box.minX-pad)-edge.x)/nx:Infinity;
      const tz=Math.abs(nz)>1e-8?((nz>0?box.maxZ+pad:box.minZ-pad)-edge.z)/nz:Infinity;
      const clearance=Math.max(length,Math.min(tx,tz));
      point.x=edge.x+nx*clearance;point.z=edge.z+nz*clearance;
      if(!inWorld(point.x,point.z,r)||!pathClear(edge,point,vehicle,r))continue;
      const floor=surfaceHeight(point.x,point.z);
      if(Math.abs(floor-vehicle.group.position.y)>.36)continue;
      state.speed=0;vehicle.group.userData.parked=true;vehicle.group.userData.driving=false;
      active=null;
      return {x:point.x,z:point.z,yaw:vehicle.group.rotation.y};
    }
    return null;
  }
  function stop(){if(active){active.speed=0;active.steering=0;}return Boolean(active);}
  function clearNewObstacles(obstacles=[]){
    const moved=[];
    for(const vehicle of instances){
      if(vehicle.collider.enabled===false)continue;
      const position=vehicle.group.position,yaw=vehicle.group.rotation.y;
      const shape=shapeAt(vehicle,position.x,position.z,yaw);
      if(!obstacles.some(box=>usable(box,vehicle)&&(box.maxY??Infinity)>position.y+.18&&(box.minY??-Infinity)<position.y+vehicle.localBounds.max.y&&overlaps(shape,box,tuning.collisionMargin)))continue;
      let destination=null;
      for(let radius=.25;radius<=8&&!destination;radius+=.25){
        const steps=Math.max(24,Math.ceil(radius*Math.PI*2/.25));
        for(let i=0;i<steps;i++){
          const angle=i/steps*Math.PI*2,x=position.x+Math.cos(angle)*radius,z=position.z+Math.sin(angle)*radius,y=ground(x,z);
          if(!obstacleAt(vehicle,x,z,yaw,y)){destination={x,y,z,yaw};break;}
        }
      }
      if(destination){vehicles.updatePose(vehicle,destination);moved.push(vehicle.id);}
    }
    return moved;
  }
  // Explicit navigation can move the visitor to another room. This is separate
  // from Space exit, whose safe-position check must never be bypassed.
  function release(){
    if(!active)return null;
    const vehicle=active.vehicle;
    stop();vehicle.group.userData.parked=true;vehicle.group.userData.driving=false;
    active=null;
    return vehicle;
  }
  function cameraPose(){
    if(!active)return null;
    const vehicle=active.vehicle,p=vehicle.group.position,yaw=vehicle.group.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw);
    cameraTarget.set(p.x-s*.9,p.y+.95,p.z-c*.9);
    cameraPosition.set(p.x+s*5.7,p.y+3.05,p.z+c*5.7);
    let fraction=1;
    for(const box of colliders){
      if(!usable(box,vehicle))continue;
      const hit=segmentHit(cameraTarget,cameraPosition,box,.12,true);
      if(hit!==null&&hit>0.015)fraction=Math.min(fraction,Math.max(.12,hit-.035));
    }
    if(fraction<1)cameraPosition.lerpVectors(cameraTarget,cameraPosition,fraction);
    cameraPosition.y=Math.max(cameraPosition.y,surfaceHeight(cameraPosition.x,cameraPosition.z)+.4);
    return {position:cameraPosition,target:cameraTarget};
  }
  return {get active(){return active;},nearestVehicle,enter,update,exit,stop,pause:stop,release,cameraPose,clearNewObstacles};
}
