// First-person child play follows the existing modeled equipment. All positions
// returned by update are absolute eye positions, including above the fort deck.
export function createBackyardPlayController({THREE,site,backyard,colliders=[],surfaceHeight,getProfile}){
  const {fort,swings}=backyard.play;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  const profile=()=>getProfile?.()||{role:'parent',year:backyard.getEra(),eyeHeight:1.397};
  const floor=(x,z)=>surfaceHeight?.(x,z)??site.yardHeight??fort.floorY;
  // The same fort and controller survive an era change. Its render/collision
  // owner updates this pose in place, so never retain an earlier world basis.
  const world=([x,y,z])=>{
    const c=Math.cos(fort.yaw),s=Math.sin(fort.yaw);
    return {x:fort.x+x*c+z*s,y:fort.floorY+y,z:fort.z-x*s+z*c};
  };
  const local=point=>{
    const c=Math.cos(fort.yaw),s=Math.sin(fort.yaw);
    return {x:(point.x-fort.x)*c-(point.z-fort.z)*s,z:(point.x-fort.x)*s+(point.z-fort.z)*c};
  };
  const eyeHeight=()=>Math.max(.1,finite(profile().eyeHeight,1.016));
  const seatedHeight=()=>clamp(eyeHeight()*.68,.25,.72);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const copyPose=(point,yaw=fort.yaw)=>({x:point.x,y:point.y,z:point.z,yaw:finite(point.yaw,yaw),pitch:finite(point.pitch)});
  const ladderGround=()=>world(fort.ladder.ground),slideGround=()=>world(fort.slide.ground);
  // The centered climb follows the plank rungs and passes the deck edge. Their
  // rotated world bounds, and the low sandbox end board behind them, otherwise
  // overstate the occupied space and falsely reject this clear approach.
  const ladderSolids=new Set(colliders.filter(solid=>solid.itemId===fort.id&&(/^Rear ladder/.test(solid.name)||['Raised fort platform','Sandbox timber end border'].includes(solid.name))));
  let state=null,lastPlayer=null;

  function allowed(){
    const p=profile();
    if(p.role==='baby'&&state&&state.swing?.id!=='playset-toddler')return false;
    return ['baby','child'].includes(p.role)&&[1981,1987].includes(p.year)&&backyard.group.visible&&p.year===backyard.getEra();
  }
  function clearGround(point,ignored=new Set(),replacement=[]){
    const p=profile(),radius=Math.max(.12,finite(p.radius,.18));
    const height=Math.max(.38,finite(p.bodyHeight,eyeHeight()+.12)),ground=floor(point.x,point.z);
    const bounds=site.bounds;
    if(bounds&&(point.x<bounds.x0+radius||point.x>bounds.x1-radius||point.z<bounds.z0+radius||point.z>bounds.z1-radius))return false;
    const overlaps=solid=>solid.enabled!==false&&(solid.maxY??Infinity)>ground+.055&&(solid.minY??-Infinity)<ground+height&&
      point.x>solid.minX-radius&&point.x<solid.maxX+radius&&point.z>solid.minZ-radius&&point.z<solid.maxZ+radius;
    return !colliders.some(solid=>!ignored.has(solid)&&overlaps(solid))&&!replacement.some(overlaps);
  }
  function nearbyGround(preferred,backup,ignored,replacement){
    for(const point of [preferred,backup].filter(Boolean)){
      if(clearGround(point,ignored,replacement))return {x:point.x,z:point.z};
      for(let radius=.18;radius<=1.44;radius+=.18)for(let i=0;i<16;i++){
        const a=i*Math.PI/8,candidate={x:point.x+Math.cos(a)*radius,z:point.z+Math.sin(a)*radius};
        if(clearGround(candidate,ignored,replacement))return candidate;
      }
    }
    return null;
  }
  function release(){state?.swing?.reset();state=null;lastPlayer=null;}
  function exit(player=lastPlayer){
    if(!state)return null;
    let preferred=state.mode==='sliding'?slideGround():ladderGround();
    if(state.swing){
      const swing=state.swing;
      preferred={x:swing.restSeat.x+Math.sin(swing.yaw)*1.18,z:swing.restSeat.z+Math.cos(swing.yaw)*1.18};
    }
    const ignored=new Set(state.swing?.colliders||[]);
    const restSolids=(state.swing?.restColliders||[]).map(solid=>({...solid,enabled:true}));
    const safe=nearbyGround(preferred,state.groundEntry,ignored,restSolids);
    if(!safe)return null;
    const yaw=finite(player?.yaw,state.yaw??fort.yaw);
    release();return {...safe,yaw};
  }
  function groundPose(point,pitch=0){return {...point,y:floor(point.x,point.z)+eyeHeight(),pitch};}
  function grounded(player){
    const feet=player?.y-eyeHeight();
    return Number.isFinite(feet)&&Math.abs(feet-floor(player.x,player.z))<=.16&&Math.abs(feet-fort.floorY)<=.18;
  }
  function clearApproach(player,target,ignored){
    if(!grounded(player))return false;
    const p=profile(),radius=Math.max(.12,finite(p.radius,.18));
    const bottom=Math.min(floor(player.x,player.z),floor(target.x,target.z))+.055;
    const top=Math.max(floor(player.x,player.z),floor(target.x,target.z))+Math.max(.38,finite(p.bodyHeight,eyeHeight()+.12));
    return !colliders.some(solid=>{
      if(solid.enabled===false||ignored.has(solid)||(solid.maxY??Infinity)<=bottom||(solid.minY??-Infinity)>=top)return false;
      let enter=0,leave=1;
      for(const axis of ['x','z']){
        const min=solid[axis==='x'?'minX':'minZ']-radius,max=solid[axis==='x'?'maxX':'maxZ']+radius;
        const direction=target[axis]-player[axis];
        if(Math.abs(direction)<1e-9){if(player[axis]<=min||player[axis]>=max)return false;continue;}
        const a=(min-player[axis])/direction,b=(max-player[axis])/direction;
        enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));
        if(enter>=leave)return false;
      }
      return true;
    });
  }
  function canClimb(player){
    if(profile().role!=='child')return false;
    const at=local(player);
    return distance(player,ladderGround())<=.90&&at.z>=1.30&&Math.abs(at.x)<=.85&&clearApproach(player,world(fort.ladder.foot),ladderSolids);
  }
  function canMount(swing,player){
    if(profile().role==='baby'&&swing.id!=='playset-toddler')return false;
    return swing.isAvailable()&&swing.eras.includes(profile().year)&&distance(player,swing.restSeat)<=1.18&&
      clearApproach(player,swing.restSeat,new Set(swing.colliders));
  }
  function beginClimb(player){
    if(!allowed()||state||!player)return false;
    if(!canClimb(player))return false;
    state={mode:'climbing',year:profile().year,time:0,duration:eyeHeight()<.5?5.0:3.1,
      from:copyPose(player),yaw:fort.yaw,groundEntry:{x:player.x,z:player.z}};
    lastPlayer=copyPose(player);return true;
  }
  function onDeckTarget(player){
    const at=local(player);
    if(Math.abs(at.x)>.34)return null;
    if(at.z<-.34)return {label:'Slide down the blue slide',activate:(next=player)=>{
      if(!allowed()||state?.mode!=='fort')return false;
      const here=local(next);if(Math.abs(here.x)>.34||here.z>=-.34)return false;
      state={...state,mode:'sliding',time:0,duration:2.8,from:copyPose(next),yaw:fort.yaw};return true;
    }};
    if(at.z>.34)return {label:'Climb down the fort ladder',activate:(next=player)=>{
      if(!allowed()||state?.mode!=='fort')return false;
      const here=local(next);if(Math.abs(here.x)>.34||here.z<=.34)return false;
      state={...state,mode:'descending',time:0,duration:eyeHeight()<.5?4.4:2.9,from:copyPose(next),yaw:fort.yaw};return true;
    }};
    return null;
  }
  function mountSwing(swing,player){
    if(!allowed()||state||!player||!canMount(swing,player))return false;
    swing.reset();swing.setMotion(0);
    state={mode:'swinging',year:profile().year,time:0,swing,from:copyPose(player,swing.yaw),yaw:swing.yaw,
      groundEntry:{x:player.x,z:player.z}};
    lastPlayer=copyPose(player);return true;
  }
  function interactionTarget(player){
    if(!allowed()||!player)return null;
    if(state){
      if(state.mode==='fort')return onDeckTarget(player);
      if(state.mode==='swinging'&&state.time>=.55)return {label:'Get off the swing',activate:(next=player)=>{
        if(!allowed()||state?.mode!=='swinging')return false;
        return exit(next);
      }};
      return null;
    }
    if(canClimb(player))
      return {label:'Climb the fort ladder',activate:(next=player)=>beginClimb(next)};
    const swing=swings.filter(candidate=>canMount(candidate,player))
      .sort((a,b)=>distance(player,a.restSeat)-distance(player,b.restSeat))[0];
    if(!swing)return null;
    return {label:swing.id==='playset-glider'?'Ride wooden glider':`Swing on ${swing.name.toLowerCase()}`,activate:(next=player)=>mountSwing(swing,next)};
  }
  function interpolate(a,b,t){return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)};}
  function pathPose(points,progress){
    const value=clamp(progress,0,1)*(points.length-1),index=Math.min(points.length-2,Math.floor(value));
    return interpolate(points[index],points[index+1],value-index);
  }
  function finishOnGround(preferred,pitch){
    const point=nearbyGround(preferred,state.groundEntry);
    if(!point)return null;
    const yaw=state.yaw;
    release();return groundPose({...point,yaw},pitch);
  }
  function update(dt,input={},player=lastPlayer){
    if(!state)return null;
    if(player)lastPlayer=copyPose(player,state.yaw);
    const pitch=finite(input.pitch,finite(player?.pitch));
    if(!allowed()||state.year!==profile().year){
      const safe=exit(player);return safe?groundPose(safe,pitch):null;
    }
    const delta=clamp(finite(dt),0,.05);
    state.time+=delta;
    let pose;
    if(state.mode==='climbing'){
      const groundStart={...state.from,y:state.from.y-eyeHeight()};
      const points=[groundStart,world(fort.ladder.approach),world(fort.ladder.foot),world(fort.ladder.top),world(fort.ladder.deck)];
      pose=pathPose(points,ease(clamp(state.time/state.duration,0,1)));pose.y+=eyeHeight();
      pose.yaw=fort.yaw;
      if(state.time>=state.duration){state.mode='fort';state.time=0;state.at=local(pose);}
    }else if(state.mode==='fort'){
      const current=player?local(player):state.at;
      const yaw=finite(input.yaw,finite(player?.yaw,state.yaw))-clamp(finite(input.steer),-1,1)*1.8*delta;
      const speed=Math.max(.12,finite(profile().walkSpeed,1.1)),step=clamp(finite(input.forward),-1,1)*speed*delta;
      const dx=-Math.sin(yaw)*step,dz=-Math.cos(yaw)*step;
      const c=Math.cos(fort.yaw),s=Math.sin(fort.yaw);
      const radius=Math.max(.12,finite(profile().radius,.18));
      const limit=Math.min(.73,.8425-radius-.015);
      state.at={x:clamp(current.x+dx*c-dz*s,-limit,limit),z:clamp(current.z+dx*s+dz*c,-limit,limit)};
      pose=world([state.at.x,fort.deckY-fort.floorY,state.at.z]);pose.y+=eyeHeight();pose.yaw=yaw;state.yaw=yaw;
    }else if(state.mode==='descending'){
      const progress=ease(clamp(state.time/state.duration,0,1));
      const start={...state.from,y:state.from.y-eyeHeight()};
      const landing=ladderGround();
      pose=pathPose([start,world(fort.ladder.top),world(fort.ladder.foot),world(fort.ladder.approach),landing],progress);
      pose.y+=eyeHeight();pose.yaw=fort.yaw;
      if(state.time>=state.duration)return finishOnGround(landing,pitch);
    }else if(state.mode==='sliding'){
      const t=clamp(state.time/state.duration,0,1),start=world(fort.slide.start),end=world(fort.slide.end);
      const ground=slideGround();
      start.y+=seatedHeight();end.y+=seatedHeight();
      if(t<.20)pose=interpolate(state.from,start,ease(t/.20));
      else if(t<.83)pose=interpolate(start,end,((t-.20)/.63)**1.35);
      else{
        const landing={...ground,y:floor(ground.x,ground.z)+eyeHeight()};
        pose=interpolate(end,landing,ease((t-.83)/.17));
      }
      pose.yaw=fort.yaw;
      if(state.time>=state.duration)return finishOnGround(ground,pitch);
    }else if(state.mode==='swinging'){
      const elapsed=Math.max(0,state.time-.55),ramp=Math.min(1,elapsed/1.6);
      const amount=Math.sin(elapsed*Math.PI*2/2.9)*ease(ramp);
      state.swing.setMotion(amount);
      const seat=state.swing.seatPose(seatedHeight());
      pose=state.time<.55?interpolate(state.from,seat,ease(state.time/.55)):seat;
      pose.yaw=state.time<.55?state.swing.yaw:finite(input.yaw,finite(player?.yaw,state.yaw))-clamp(finite(input.steer),-1,1)*1.8*delta;
      state.yaw=pose.yaw;
    }
    if(!pose)return null;
    pose.pitch=pitch;lastPlayer=copyPose(pose);return pose;
  }
  function getState(){
    return {active:Boolean(state),mode:state?.mode??'idle',kind:state?.mode==='swinging'?'swing':state?.mode??null,
      year:state?.year??profile().year,swingId:state?.swing?.id??null,time:state?.time??0,
      position:lastPlayer?{...lastPlayer}:null,deckY:fort.deckY};
  }
  return {
    get active(){return state?{id:state.swing?.id??fort.id,kind:state.mode==='swinging'?'swing':state.mode,
      name:state.swing?.name??(state.mode==='fort'?'Fort platform':state.mode==='sliding'?'Blue slide':'Fort ladder'),phase:state.mode}:null;},
    interactionTarget,update,exit,tryLeave:exit,release,getState,
    // App pauses simply by omitting update. Keep the exact current pose, with no
    // clock debt or re-mount on resume; no separate resume call is needed.
    pause:()=>getState(),
  };
}
