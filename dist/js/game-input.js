// Shared keyboard and touch intent. Two or three quick forward presses select
// a held 2× or 3× bicycle speed. Walking and cars retain their ordinary boost.
export function createGameInput({tapMs=280,repeatMs=360}={}){
  const keys=new Set();
  let stickX=0,stickY=0,heldBoost=false,forwardHeld=false;
  let pressedAt=0,lastShortRelease=-Infinity,forwardTaps=0;
  const clamp=n=>Math.max(-1,Math.min(1,n));
  const rawForward=()=>clamp((keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stickY);
  function edge(now){
    const reversing=keys.has('KeyS')||keys.has('ArrowDown')||stickY>.45;
    // Releasing a cancelling reverse key is not a fresh forward tap. Reverse
    // also ends any tap sequence left over from a previous forward gesture.
    if(reversing){forwardTaps=0;lastShortRelease=-Infinity;pressedAt=now;}
    const next=rawForward()>.45;
    if(next===forwardHeld)return;
    if(next){
      forwardTaps=now-lastShortRelease<=repeatMs?Math.min(3,forwardTaps+1):1;
      lastShortRelease=-Infinity;pressedAt=now;
    }else{
      lastShortRelease=!reversing&&now-pressedAt<=tapMs?now:-Infinity;
      if(lastShortRelease===-Infinity)forwardTaps=0;
    }
    forwardHeld=next;
  }
  return {
    keys,
    setKey(code,pressed,now=performance.now()){
      const fresh=pressed&&!keys.has(code);
      if(pressed)keys.add(code);else keys.delete(code);
      edge(now);return fresh;
    },
    setJoystick(x,y,now=performance.now()){
      stickX=Math.abs(x)<.12?0:clamp(x);stickY=Math.abs(y)<.12?0:clamp(y);edge(now);
    },
    setBoost(held){heldBoost=Boolean(held);},
    sample(){
      const forward=rawForward();
      const steer=clamp((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stickX);
      const shortcut=heldBoost||keys.has('ShiftLeft')||keys.has('ShiftRight');
      const boostMultiplier=forward>0?Math.max(1,forwardTaps,shortcut?2:1):1;
      return {forward,steer,boost:boostMultiplier>1,boostMultiplier};
    },
    clear(){
      keys.clear();stickX=stickY=0;heldBoost=forwardHeld=false;
      pressedAt=0;lastShortRelease=-Infinity;forwardTaps=0;
    }
  };
}
