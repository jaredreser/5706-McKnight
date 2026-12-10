// Shared keyboard and touch intent. A short forward tap followed by a held
// second press gives the same 2× movement gesture on foot and in a car.
export function createGameInput({tapMs=280,repeatMs=360}={}){
  const keys=new Set();
  let stickX=0,stickY=0,heldBoost=false,forwardHeld=false;
  let pressedAt=0,lastShortRelease=-Infinity,doubleTapBoost=false;
  const clamp=n=>Math.max(-1,Math.min(1,n));
  const rawForward=()=>clamp((keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-stickY);
  function edge(now){
    const next=rawForward()>.45;
    if(next===forwardHeld)return;
    if(next){
      doubleTapBoost=now-lastShortRelease<=repeatMs;
      lastShortRelease=-Infinity;pressedAt=now;
    }else{
      lastShortRelease=now-pressedAt<=tapMs?now:-Infinity;
      doubleTapBoost=false;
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
      return {forward,steer,boost:forward>0&&(doubleTapBoost||heldBoost||keys.has('ShiftLeft')||keys.has('ShiftRight'))};
    },
    clear(){
      keys.clear();stickX=stickY=0;heldBoost=forwardHeld=doubleTapBoost=false;
      pressedAt=0;lastShortRelease=-Infinity;
    }
  };
}
