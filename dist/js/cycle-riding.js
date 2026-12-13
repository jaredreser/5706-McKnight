/* Child-sized riding of the photographed bicycle and tricycle.
 * Existing geometry and shared colliders move together. Positive steering
 * turns right and forward travel follows the model's local -Z direction.
 */
export const cycleRidingTuning=Object.freeze({
  entryDistance:.92,avatarRadius:.22,collisionMargin:.014,maxFrameTime:.25,
  maxStep:.18,bicycleSpeed:2.8,bicycleBoost:5.6,bicycleFastest:8.4,tricycleSpeed:1.45,tricycleBoost:1.95,
  babySpeed:.42,babyReverse:.20,bicycleReverse:.75,tricycleReverse:.50,
  lowSpeedSteer:.64,highSpeedSteer:.36,steerResponse:2.9,gravity:9.81,
});
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
const toward=(value,target,amount)=>value<target?Math.min(value+amount,target):Math.max(value-amount,target);
const finiteInput=value=>Number.isFinite(value)?clamp(value,-1,1):0;

function segmentHit(a,b,box,pad=0){
  let near=0,far=1;
  for(const axis of ['x','z']){
    const key=axis.toUpperCase(),lo=box['min'+key]-pad,hi=box['max'+key]+pad,delta=b[axis]-a[axis];
    if(Math.abs(delta)<1e-9){if(a[axis]<lo||a[axis]>hi)return false;continue;}
    let t0=(lo-a[axis])/delta,t1=(hi-a[axis])/delta;
    if(t0>t1)[t0,t1]=[t1,t0];near=Math.max(near,t0);far=Math.min(far,t1);
    if(near>far)return false;
  }
  return near<=1&&far>=0;
}
function shapeAt(cycle,x,z,yaw,pitch=0){
  const b=cycle.localBounds,c=Math.cos(yaw),s=Math.sin(yaw),cx=(b.min.x+b.max.x)/2;
  const cy=(b.min.y+b.max.y)/2,localZ=(b.min.z+b.max.z)/2,cp=Math.cos(pitch),sp=Math.sin(pitch),cz=cy*sp+localZ*cp;
  const hw=Math.max(.20,(b.max.x-b.min.x)/2),hl=(b.max.z-b.min.z)/2*Math.abs(cp)+(b.max.y-b.min.y)/2*Math.abs(sp);
  const centerX=x+c*cx+s*cz,centerZ=z-s*cx+c*cz,ex=Math.abs(c)*hw+Math.abs(s)*hl,ez=Math.abs(s)*hw+Math.abs(c)*hl;
  return {x:centerX,z:centerZ,c,s,hw,hl,minX:centerX-ex,maxX:centerX+ex,minZ:centerZ-ez,maxZ:centerZ+ez};
}
function overlaps(shape,box,margin=0){
  if(shape.maxX+margin<=box.minX||shape.minX-margin>=box.maxX||shape.maxZ+margin<=box.minZ||shape.minZ-margin>=box.maxZ)return false;
  const dx=(box.minX+box.maxX)/2-shape.x,dz=(box.minZ+box.maxZ)/2-shape.z;
  const bx=(box.maxX-box.minX)/2,bz=(box.maxZ-box.minZ)/2,c=Math.abs(shape.c),s=Math.abs(shape.s);
  return Math.abs(dx*shape.c-dz*shape.s)<shape.hw+bx*c+bz*s+margin&&Math.abs(dx*shape.s+dz*shape.c)<shape.hl+bx*s+bz*c+margin;
}
function insidePolygon(x,z,points){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++)if((points[i][1]>z)!==(points[j][1]>z)&&x<(points[j][0]-points[i][0])*(z-points[i][1])/(points[j][1]-points[i][1])+points[i][0])inside=!inside;
  return inside;
}

export function createCycleRidingController({THREE,site,photoProps,garage,colliders,surfaceHeight,getProfile,ramps=[],extraRideables=[]}){
  if(typeof getProfile!=='function')throw new TypeError('Cycle riding requires the current visitor profile.');
  const cycles=[...(photoProps?.rideables||[]),...(garage?.rideables||[]),...extraRideables],tuning=cycleRidingTuning;
  const bounds=site.bounds||site.lot,cameraPosition=new THREE.Vector3(),cameraTarget=new THREE.Vector3();
  let active=null,lastExit=null;
  const buildingVolumes=[],h=site.house;
  if(h?.main){
    const inset=h.wallInset??.34,rear=h.main.z0+inset;
    buildingVolumes.push({name:'House interior',minX:h.main.x0+inset,maxX:h.main.x1-inset,minZ:rear,maxZ:h.main.z1-h.porchDepth});
    for(const wing of [h.westWing,h.eastWing])if(wing)buildingVolumes.push({name:'House rear wing',minX:wing.x0+inset,maxX:wing.x1-inset,minZ:wing.z0+inset,maxZ:rear+.02});
  }
  const profile=()=>getProfile()||{};
  const allowed=cycle=>(profile().role==='child'||(profile().role==='baby'&&cycle.kind==='tricycle'))&&cycle.isAvailable(profile().year);
  const own=(box,cycle)=>box.furnishingId===cycle.id||box.itemId===cycle.id||box.cycleId===cycle.id;
  const usable=(box,cycle)=>box.enabled!==false&&!own(box,cycle);
  function inWorld(x,z,radius=0){return x-radius>=bounds.x0&&x+radius<=bounds.x1&&z-radius>=bounds.z0&&z+radius<=bounds.z1;}
  function ground(x,z){
    const y=surfaceHeight(x,z);
    if(site.driveway?.points&&site.sidewalk&&z<site.sidewalk.z0&&Math.abs(y-site.yardHeight)<.025&&insidePolygon(x,z,site.driveway.points))return site.yardHeight+.021;
    return y;
  }
  function toLocal(cycle,x,z){
    const p=cycle.group.position,c=Math.cos(cycle.group.rotation.y),s=Math.sin(cycle.group.rotation.y),dx=x-p.x,dz=z-p.z;
    return {x:dx*c-dz*s,z:dx*s+dz*c};
  }
  function toWorld(cycle,x,z){
    const p=cycle.group.position,c=Math.cos(cycle.group.rotation.y),s=Math.sin(cycle.group.rotation.y);
    return {x:p.x+x*c+z*s,z:p.z-x*s+z*c};
  }
  function eyeHeight(cycle){
    if(Number.isFinite(cycle.seatedEyeHeight))return cycle.seatedEyeHeight;
    const eye=Number.isFinite(profile().eyeHeight)?profile().eyeHeight:1.016;
    return cycle.kind==='bicycle'?.72+eye*.40:.33+eye*.50;
  }
  function pathClear(a,b,cycle,radius=tuning.avatarRadius){
    const fa=surfaceHeight(a.x,a.z),fb=surfaceHeight(b.x,b.z);
    if(!Number.isFinite(fa)||!Number.isFinite(fb)||Math.abs(fb-fa)>tuning.maxStep)return false;
    const floor=Math.min(fa,fb),top=Math.max(fa,fb)+Math.max(.40,profile().eyeHeight||1.016)+.12;
    for(const box of colliders){
      if(!usable(box,cycle)||(box.maxY??Infinity)<=floor+.045||(box.minY??-Infinity)>=top)continue;
      if(segmentHit(a,b,box,radius))return false;
    }
    for(const box of buildingVolumes)if(segmentHit(a,b,box,radius))return false;
    const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.08));let previous=fa;
    for(let index=1;index<=steps;index++){
      const t=index/steps,floorHere=surfaceHeight(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
      if(!Number.isFinite(floorHere)||Math.abs(floorHere-previous)>tuning.maxStep)return false;
      previous=floorHere;
    }
    return true;
  }
  function obstacleAt(cycle,x,z,yaw,y,pitch=0,ignoreRampId=null){
    if(!Number.isFinite(y))return 'Ground edge';
    const shape=shapeAt(cycle,x,z,yaw,pitch);
    if(shape.minX<bounds.x0||shape.maxX>bounds.x1||shape.minZ<bounds.z0||shape.maxZ>bounds.z1)return 'Site boundary';
    for(const box of buildingVolumes)if(overlaps(shape,box,tuning.collisionMargin))return box.name;
    const b=cycle.localBounds,cp=Math.cos(pitch),sp=Math.sin(pitch);
    const low=y+b.min.y*cp-Math.max(b.min.z*sp,b.max.z*sp)+.055;
    const high=y+Math.max(b.max.y*cp-Math.min(b.min.z*sp,b.max.z*sp),eyeHeight(cycle)+.12);
    for(const box of colliders){
      if(!usable(box,cycle)||(ignoreRampId&&box.rampId===ignoreRampId)||(box.maxY??Infinity)<=low||(box.minY??-Infinity)>=high)continue;
      if(overlaps(shape,box,tuning.collisionMargin))return box.name||box.type||'Obstacle';
    }
    return null;
  }
  function rampLocal(ramp,x,z){
    const dx=x-ramp.x,dz=z-ramp.z,c=Math.cos(ramp.yaw),s=Math.sin(ramp.yaw);
    return {across:dx*c-dz*s,progress:ramp.length/2-dx*s-dz*c};
  }
  function rampAvailable(ramp){
    const year=Number(profile().year);
    return (!ramp.eras||ramp.eras.includes(year))&&(!ramp.isAvailable||ramp.isAvailable(year));
  }
  function rampSupport(cycle,x,z,yaw,previousId=null){
    if(cycle.kind!=='bicycle')return null;
    for(const ramp of ramps){
      if(!rampAvailable(ramp)||![ramp.x,ramp.z,ramp.y,ramp.yaw,ramp.length,ramp.width,ramp.rise].every(Number.isFinite)||ramp.length<=0)continue;
      const alignment=Math.cos(yaw-ramp.yaw),center=rampLocal(ramp,x,z),half=cycle.wheelbase/2;
      const halfWidth=Math.max(.20,(cycle.localBounds.max.x-cycle.localBounds.min.x)/2);
      if(alignment<.78||Math.abs(center.across)>ramp.width/2-halfWidth-.025)continue;
      const forward=-Math.sin(yaw),ahead=-Math.cos(yaw),radius=cycle.wheels[0]?.radius||.255;
      const slope=ramp.rise/ramp.length*alignment,tangentClearance=radius*(Math.hypot(1,slope)-1);
      let pitch=0,front,rear,frontY,rearY;
      for(let iteration=0;iteration<5;iteration++){
        const span=half*Math.cos(pitch),shift=-radius*Math.sin(pitch);
        const fx=x+forward*(shift+span),fz=z+ahead*(shift+span),rx=x+forward*(shift-span),rz=z+ahead*(shift-span);
        front=rampLocal(ramp,fx,fz);rear=rampLocal(ramp,rx,rz);
        if(Math.abs(front.across)>ramp.width/2-.08||Math.abs(rear.across)>ramp.width/2-.08)break;
        const height=(point,px,pz)=>point.progress<0?ground(px,pz):ramp.y+(ramp.startHeight||0)+ramp.rise*point.progress/ramp.length+tangentClearance;
        // The front wheel follows the takeoff tangent while the rear wheel
        // still supports the bike. It must not dip down after passing the lip.
        frontY=height(front,fx,fz);rearY=height(rear,rx,rz);
        pitch=Math.asin(clamp((frontY-rearY)/cycle.wheelbase,-.65,.65));
      }
      if(!Number.isFinite(frontY)||front.progress<-.30||rear.progress>ramp.length+.12)continue;
      if(rear.progress>ramp.length&&previousId!==ramp.id)continue;
      return {ramp,pitch,y:(frontY+rearY)/2+radius*(1-Math.cos(pitch)),
        onSlope:front.progress>=0,takeoff:rear.progress>ramp.length,slope};
    }
    return null;
  }
  function launch(state,speed,yaw,verticalVelocity){
    state.phase='airborne';state.verticalVelocity=verticalVelocity;
    state.airVelocityX=-Math.sin(yaw)*speed;state.airVelocityZ=-Math.cos(yaw)*speed;
    state.departureRampId=state.rampId;state.rampId=null;state.jumpCount++;
  }
  function rememberGround(state,x,y,z,yaw){
    if(!obstacleAt(state.cycle,x,z,yaw,y,0))state.lastGroundedPose={x,y,z,yaw,pitch:0};
  }
  function settle(state){
    const cycle=state.cycle,p=cycle.group.position,yaw=cycle.group.rotation.y;
    if(state.phase==='ground'&&Math.abs(p.y-ground(p.x,p.z))<.05&&Math.abs(cycle.group.rotation.x)<.001)return true;
    let destination=null;
    const consider=(x,z)=>{const y=ground(x,z);if(!obstacleAt(cycle,x,z,yaw,y,0))destination={x,y,z,yaw,pitch:0};};
    consider(p.x,p.z);
    for(let radius=.20;radius<=3&&!destination;radius+=.20)for(let i=0;i<24&&!destination;i++)consider(p.x+Math.cos(i/24*Math.PI*2)*radius,p.z+Math.sin(i/24*Math.PI*2)*radius);
    if(!destination&&state.lastGroundedPose){const pose=state.lastGroundedPose;if(!obstacleAt(cycle,pose.x,pose.z,pose.yaw,pose.y,0))destination={...pose};}
    if(!destination)return false;
    cycle.updatePose(destination);state.phase='ground';state.pitch=0;state.rampId=null;state.departureRampId=null;
    state.verticalVelocity=0;state.airVelocityX=0;state.airVelocityZ=0;state.speed=0;state.steering=0;
    state.lastGroundedPose={...destination};return true;
  }
  function entryDistance(cycle,player){
    if(!allowed(cycle)||!player||![player.x,player.z].every(Number.isFinite)||!inWorld(player.x,player.z,tuning.avatarRadius))return Infinity;
    const floor=surfaceHeight(player.x,player.z);
    if(Number.isFinite(player.y)&&Math.abs(player.y-(profile().eyeHeight||1.016)-floor)>.42)return Infinity;
    const local=toLocal(cycle,player.x,player.z),b=cycle.localBounds;
    const edge=toWorld(cycle,clamp(local.x,b.min.x,b.max.x),clamp(local.z,b.min.z,b.max.z));
    const distance=Math.hypot(player.x-edge.x,player.z-edge.z);
    if(distance>tuning.entryDistance||!pathClear(player,edge,cycle,.16))return Infinity;
    return distance;
  }
  function nearestCycle(player){
    if(active||!['baby','child'].includes(profile().role))return null;
    let nearest=null,distance=tuning.entryDistance;
    for(const cycle of cycles){const d=entryDistance(cycle,player);if(d<=distance){nearest=cycle;distance=d;}}
    return nearest;
  }
  function enter(cycleOrId,player){
    if(active||!['baby','child'].includes(profile().role))return false;
    const cycle=typeof cycleOrId==='string'?cycles.find(entry=>entry.id===cycleOrId):cycleOrId;
    if(!cycle||!cycles.includes(cycle)||!allowed(cycle)||!Number.isFinite(entryDistance(cycle,player)))return false;
    active={cycle,vehicle:cycle,speed:0,steering:0,distance:0,blocked:false,lastObstacle:null,entrySide:toLocal(cycle,player.x,player.z).x>=0?1:-1,
      phase:'ground',rampId:null,departureRampId:null,pitch:0,verticalVelocity:0,airVelocityX:0,airVelocityZ:0,
      paused:false,pausedSpeed:0,jumpCount:0,landingCount:0,lastGroundedPose:{x:cycle.group.position.x,y:cycle.group.position.y,z:cycle.group.position.z,yaw:cycle.group.rotation.y,pitch:0}};
    lastExit=null;cycle.setRiding(true);return true;
  }
  function update(dt,input={}){
    if(!active)return;
    if(!allowed(active.cycle)){
      // The app exits before an era or role change. This guard also prevents
      // a stale interaction or direct controller call from keeping a ride.
      lastExit=exit();if(active)release();return;
    }
    if(!Number.isFinite(dt)||dt<=0)return;
    const state=active,cycle=state.cycle,p=cycle.group.position,baby=profile().role==='baby';
    const bike=cycle.kind==='bicycle',throttle=finiteInput(input.forward),steer=finiteInput(input.steer);
    if(state.paused){
      if(!throttle&&!steer&&!input.boost)return;
      state.paused=false;if(state.phase==='airborne')state.speed=state.pausedSpeed;
    }
    const bikeMultiplier=input.boost?clamp(Number(input.boostMultiplier)||2,2,3):1;
    const maxSpeed=baby?tuning.babySpeed:bike?tuning.bicycleSpeed*bikeMultiplier:(input.boost?tuning.tricycleBoost:tuning.tricycleSpeed);
    const reverse=baby?tuning.babyReverse:bike?tuning.bicycleReverse:tuning.tricycleReverse;
    if(baby)state.speed=clamp(state.speed,-reverse,maxSpeed);
    const acceleration=baby?.32:bike?1.5:.95,braking=baby?1.0:bike?3.7:2.5,coasting=baby?.38:bike?.68:.72;
    let remaining=Math.min(dt,tuning.maxFrameTime),x=p.x,y=p.y,z=p.z,yaw=cycle.group.rotation.y,pitch=cycle.group.rotation.x,distance=0;
    state.blocked=false;state.lastObstacle=null;
    while(remaining>1e-7){
      const step=Math.min(remaining,1/90,.025/Math.max(1,Math.abs(state.speed)*1.7));remaining-=step;
      if(state.phase==='airborne'){
        let nextX=x+state.airVelocityX*step,nextZ=z+state.airVelocityZ*step;
        let nextY=y+state.verticalVelocity*step-tuning.gravity*step*step/2;
        state.verticalVelocity-=tuning.gravity*step;
        const airSpeed=Math.hypot(state.airVelocityX,state.airVelocityZ);
        const desiredPitch=clamp(Math.atan2(state.verticalVelocity,Math.max(.4,airSpeed)),-.35,.35);
        const nextPitch=toward(pitch,desiredPitch,1.8*step),floor=ground(nextX,nextZ),landing=nextY<=floor;
        if(landing)nextY=floor;
        const obstacle=obstacleAt(cycle,nextX,nextZ,yaw,nextY,landing?0:nextPitch,landing?null:state.departureRampId);
        if(obstacle){
          state.speed=0;state.airVelocityX=0;state.airVelocityZ=0;state.blocked=true;state.lastObstacle=obstacle;
          nextX=x;nextZ=z;
          nextY=Math.max(ground(x,z),nextY);
          if(obstacleAt(cycle,x,z,yaw,nextY,landing?0:nextPitch,landing?null:state.departureRampId)){
            // A low obstacle under a descending wheel is not a landing pad.
            // Recover to the last clear grounded pose instead of parking
            // inside its collider or leaving the bicycle suspended.
            const safe=state.lastGroundedPose;
            x=safe.x;y=safe.y;z=safe.z;yaw=safe.yaw;pitch=0;
            state.phase='ground';state.rampId=null;state.departureRampId=null;state.verticalVelocity=0;state.landingCount++;break;
          }
        }
        const traveled=Math.hypot(nextX-x,nextZ-z);distance+=traveled;state.distance+=traveled;
        x=nextX;y=nextY;z=nextZ;pitch=nextPitch;
        const floorHere=ground(x,z);rememberGround(state,x,floorHere,z,yaw);
        if(y<=floorHere+.0001){
          y=floorHere;pitch=0;state.phase='ground';state.rampId=null;state.departureRampId=null;
          state.verticalVelocity=0;state.airVelocityX=0;state.airVelocityZ=0;state.landingCount++;
        }
        continue;
      }
      const before=state.speed;
      if(throttle>0)state.speed=state.speed<0?toward(state.speed,0,braking*step):toward(state.speed,maxSpeed*throttle,acceleration*step);
      else if(throttle<0)state.speed=state.speed>0?toward(state.speed,0,braking*step):toward(state.speed,reverse*throttle,acceleration*.8*step);
      else state.speed=toward(state.speed,0,coasting*step);
      const speed=(before+state.speed)/2,steerLimit=tuning.lowSpeedSteer+(tuning.highSpeedSteer-tuning.lowSpeedSteer)*clamp(Math.abs(speed)/Math.max(maxSpeed,1),0,1);
      state.steering=toward(state.steering,steer*steerLimit,tuning.steerResponse*step);
      const dyaw=-speed/cycle.wheelbase*Math.tan(state.steering)*step,mid=yaw+dyaw/2,nextYaw=yaw+dyaw;
      const nextX=x-Math.sin(mid)*speed*step,nextZ=z-Math.cos(mid)*speed*step;
      const support=rampSupport(cycle,nextX,nextZ,nextYaw,state.rampId);
      if(!support&&state.phase==='ramp'&&y-ground(x,z)>.07){
        launch(state,speed,yaw,0);remaining+=step;continue;
      }
      const nextY=support?support.y:ground(nextX,nextZ),nextPitch=support?support.pitch:0;
      const obstacle=Math.abs(nextY-y)>tuning.maxStep?'Step is too high':obstacleAt(cycle,nextX,nextZ,nextYaw,nextY,nextPitch,support?.ramp.id);
      if(obstacle){state.speed=0;state.blocked=true;state.lastObstacle=obstacle;break;}
      x=nextX;y=nextY;z=nextZ;yaw=nextYaw;pitch=nextPitch;distance+=speed*step;state.distance+=Math.abs(speed*step);
      if(support?.onSlope){
        state.phase='ramp';state.rampId=support.ramp.id;
        if(support.takeoff&&speed>0)launch(state,speed,yaw,speed*support.slope);
      }else {state.phase='ground';state.rampId=null;rememberGround(state,x,y,z,yaw);}
    }
    state.pitch=pitch;
    cycle.updatePose({x,y,z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,distance,steering:state.steering});
  }
  function exit(){
    if(!active)return null;
    const state=active,cycle=state.cycle,b=cycle.localBounds,r=tuning.avatarRadius,candidates=[];
    if(!settle(state)){pause();return null;}
    for(const side of [state.entrySide,-state.entrySide])for(const z of [.12,.35,-.25]){
      const edgeX=side<0?b.min.x:b.max.x,localZ=clamp(z,b.min.z,b.max.z);
      candidates.push({edge:{x:edgeX,z:localZ},point:{x:edgeX+side*(r+.10),z:localZ}});
    }
    for(const end of [1,-1]){
      const edgeZ=end<0?b.min.z:b.max.z;
      candidates.push({edge:{x:0,z:edgeZ},point:{x:0,z:edgeZ+end*(r+.12)}});
    }
    for(const candidate of candidates){
      const edge=toWorld(cycle,candidate.edge.x,candidate.edge.z),point=toWorld(cycle,candidate.point.x,candidate.point.z);
      const dx=point.x-edge.x,dz=point.z-edge.z,length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length,pad=r+.025;
      // Clear the walking system's axis-aligned shared colliders as well as
      // the narrower oriented body, even when parked on a diagonal.
      const box=cycle.bounds;
      const tx=Math.abs(nx)>1e-8?((nx>0?box.max.x+pad:box.min.x-pad)-edge.x)/nx:Infinity;
      const tz=Math.abs(nz)>1e-8?((nz>0?box.max.z+pad:box.min.z-pad)-edge.z)/nz:Infinity;
      const clearance=Math.max(length,Math.min(tx,tz));point.x=edge.x+nx*clearance;point.z=edge.z+nz*clearance;
      if(!inWorld(point.x,point.z,r)||!pathClear(edge,point,cycle,r))continue;
      const y=surfaceHeight(point.x,point.z);if(!Number.isFinite(y)||Math.abs(y-cycle.group.position.y)>tuning.maxStep)continue;
      state.speed=0;cycle.setRiding(false);active=null;lastExit={x:point.x,y,z:point.z,yaw:cycle.group.rotation.y};return {...lastExit};
    }
    pause();return null;
  }
  function pause(){if(active){if(!active.paused)active.pausedSpeed=active.speed;active.paused=true;active.speed=0;active.steering=0;}return Boolean(active);}
  function release(){
    if(!active)return null;
    const cycle=active.cycle;if(!settle(active)){pause();return null;}pause();cycle.setRiding(false);active=null;return cycle;
  }
  function interactionTarget(player){
    if(active)return {id:'cycle-dismount',label:active.cycle.dismountLabel||`Get off the ${active.cycle.kind}`,activate:exit};
    const cycle=nearestCycle(player);
    return cycle?{id:`ride-${cycle.id}`,label:cycle.rideLabel||`Ride the ${cycle.kind}`,activate:(currentPlayer=player)=>enter(cycle,currentPlayer)}:null;
  }
  function cameraPose(){
    if(!active||!allowed(active.cycle))return null;
    const cycle=active.cycle,p=cycle.group.position,yaw=cycle.group.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw),localZ=cycle.cameraZ??(cycle.kind==='bicycle'?.09:.17);
    cameraPosition.set(0,eyeHeight(cycle),localZ).applyQuaternion(cycle.group.quaternion).add(p);
    const pitch=-.14+cycle.group.rotation.x*.65;
    cameraTarget.set(cameraPosition.x-s*3,cameraPosition.y+Math.tan(pitch)*3,cameraPosition.z-c*3);
    return {position:cameraPosition,target:cameraTarget,yaw,pitch};
  }
  function clearNewObstacles(obstacles=[]){
    const moved=[];
    for(const cycle of cycles){
      if(!cycle.isAvailable(profile().year))continue;
      const p=cycle.group.position,yaw=cycle.group.rotation.y,shape=shapeAt(cycle,p.x,p.z,yaw);
      if(!obstacles.some(box=>usable(box,cycle)&&(box.maxY??Infinity)>p.y+.055&&(box.minY??-Infinity)<p.y+cycle.localBounds.max.y&&overlaps(shape,box,tuning.collisionMargin)))continue;
      let destination=null;
      for(let radius=.18;radius<=5&&!destination;radius+=.18){
        const steps=Math.max(24,Math.ceil(radius*Math.PI*2/.18));
        for(let index=0;index<steps;index++){
          const angle=index/steps*Math.PI*2,x=p.x+Math.cos(angle)*radius,z=p.z+Math.sin(angle)*radius,y=ground(x,z);
          if(!obstacleAt(cycle,x,z,yaw,y)){destination={x,y,z,yaw};break;}
        }
      }
      if(destination){cycle.updatePose({...destination,pitch:0});moved.push(cycle.id);}
    }
    return moved;
  }
  function getState(){
    return {active:Boolean(active),id:active?.cycle.id||null,kind:active?.cycle.kind||null,
      speed:active?.speed||0,steering:active?.steering||0,distance:active?.distance||0,blocked:active?.blocked||false,
      lastObstacle:active?.lastObstacle||null,lastExit:lastExit?{...lastExit}:null,
      position:active?active.cycle.group.position.toArray():null,yaw:active?.cycle.group.rotation.y??null,
      phase:active?.phase??null,airborne:active?.phase==='airborne',rampId:active?.rampId??null,
      pitch:active?.cycle.group.rotation.x??0,verticalVelocity:active?.verticalVelocity??0,
      jumpCount:active?.jumpCount??0,landingCount:active?.landingCount??0,paused:active?.paused??false,
      groundClearance:active?active.cycle.group.position.y-ground(active.cycle.group.position.x,active.cycle.group.position.z):0};
  }
  return {get active(){return active;},cycles,nearestCycle,enter,interactionTarget,update,cameraPose,exit,pause,release,clearNewObstacles,getState};
}
