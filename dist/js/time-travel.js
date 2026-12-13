// Enter the photographed inner tube, then reveal the future at the same place.
// The application owns era switching and safe placement after the world changes.
export function createTimeTravelController({machine,getProfile,surfaceHeight,colliders=[],bounds,
  reducedMotion=false,isSeated=()=>false,onTravel=()=>null,onFinish=()=>{}}){
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const floor=(x,z)=>surfaceHeight?.(x,z)??0;
  const duration=reducedMotion?{enter:.12,cover:.28,reveal:.45}:{enter:1.15,cover:.65,reveal:1.0};
  let state=null,committing=false;

  function clearPath(player){
    const profile=getProfile(),r=profile.radius??.22;
    const count=Math.max(1,Math.ceil(Math.hypot(player.x-machine.x,player.z-machine.z)/.065));
    for(let i=0;i<=count;i++){
      const t=i/count,x=lerp(player.x,machine.x,t),z=lerp(player.z,machine.z,t),bottom=floor(x,z);
      if(bounds&&(x<bounds.x0+r||x>bounds.x1-r||z<bounds.z0+r||z>bounds.z1-r))return false;
      if(Math.abs(bottom-floor(player.x,player.z))>.18)return false;
      if(colliders.some(c=>c.enabled!==false&&!machine.furnishingIds?.includes(c.furnishingId||c.itemId)&&
        (c.maxY??Infinity)>bottom+.055&&(c.minY??-Infinity)<bottom+(profile.bodyHeight??1.25)&&
        x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r))return false;
    }
    return true;
  }
  function canEnter(player){
    const profile=getProfile();
    return !state&&profile.role==='child'&&profile.year===1987&&machine.isAvailable()&&
      player&&[player.x,player.y,player.z,player.yaw??0,player.pitch??0].every(Number.isFinite)&&
      (isSeated()||Math.abs(player.y-profile.eyeHeight-floor(player.x,player.z))<.18)&&
      Math.hypot(player.x-machine.x,player.z-machine.z)<=machine.range&&clearPath(player);
  }
  function begin(player){
    if(!canEnter(player))return false;
    const from={...player,yaw:player.yaw??0,pitch:player.pitch??0};
    const seated={x:machine.x,y:floor(machine.x,machine.z)+machine.seatedEyeHeight,z:machine.z,yaw:machine.yaw??0,pitch:-.14};
    state={phase:'entering',time:0,travelled:false,from,seated,pose:{...from},opacity:0};
    return true;
  }
  function interactionTarget(player){
    return canEnter(player)?{id:machine.id,label:machine.getPrompt(),activate:()=>begin(player)}:null;
  }
  function cancel(){
    if(!state)return null;
    const pose={...(state.travelled?state.arrival:state.from)};
    state=null;committing=false;return pose;
  }
  function update(dt){
    if(!state||!Number.isFinite(dt)||dt<=0)return state?{...state.pose}:null;
    const current=state;
    current.time+=Math.min(dt,.05);
    const {enter,cover,reveal}=duration;
    if(current.time<enter){
      const t=reducedMotion?1:ease(current.time/enter);
      current.pose={x:lerp(current.from.x,current.seated.x,t),y:lerp(current.from.y,current.seated.y,t),
        z:lerp(current.from.z,current.seated.z,t),yaw:angle(current.from.yaw,current.seated.yaw,t),pitch:lerp(current.from.pitch,current.seated.pitch,t)};
    }else if(!current.travelled){
      current.phase='departing';current.pose={...current.seated};
      current.opacity=ease((current.time-enter)/cover);
      if(current.time>=enter+cover){
        current.phase='crossing';committing=true;
        let arrival;
        try{arrival=onTravel({...current.seated});}
        catch(error){const pose=cancel();onFinish(false,error);return pose;}
        finally{committing=false;}
        if(!arrival){const pose=cancel();onFinish(false);return pose;}
        current.arrival={...arrival};current.pose={...arrival};current.travelled=true;
        current.phase='arriving';current.opacity=1;
      }
    }else{
      current.phase='arriving';current.opacity=1-ease((current.time-enter-cover)/reveal);
      current.pose={...current.arrival};
    }
    const pose={...current.pose};
    if(current.time>=enter+cover+reveal){state=null;onFinish(true);}
    return pose;
  }
  const getState=()=>state?{active:true,phase:state.phase,time:state.time,opacity:state.opacity,
    travelled:state.travelled,destinationYear:2026,pose:{...state.pose}}:{active:false,phase:'idle',opacity:0,travelled:false,destinationYear:2026};
  return {get active(){return Boolean(state);},get committing(){return committing;},begin,canEnter,interactionTarget,update,cancel,getState};
}
