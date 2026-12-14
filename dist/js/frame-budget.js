/* Bound GPU work independently of the monitor's refresh rate. Simulation uses
 * elapsed time between accepted ticks, so skipping a 120/144 Hz callback does
 * not slow walking or driving. A hidden document does no simulation/rendering
 * and resumes with a fresh clock instead of accumulating a catch-up jump.
 */
export function createFrameBudget({activeFps=60,idleFps=30,activityHoldMs=350,maxDt=.04}={}){
  if(!(activeFps>0&&idleFps>0&&idleFps<=activeFps&&maxDt>0))throw new Error('Invalid frame budget');
  let previousTick=null,nextDue=null,previousInterval=null,activeUntil=-Infinity;
  let ticks=0,skipped=0,hiddenTicks=0;
  const hold=now=>{if(Number.isFinite(now))activeUntil=Math.max(activeUntil,now+activityHoldMs);};
  function wake(now){
    hold(now);if(!Number.isFinite(now))return;
    // Pointer events can arrive at the display's full refresh rate. Wake from
    // idle promptly, but never bypass the active frame interval on each drag.
    const earliest=previousTick===null?now:Math.max(now,previousTick+1000/activeFps);
    nextDue=nextDue===null?earliest:Math.min(nextDue,earliest);
  }
  function step(now,{active=false,hidden=false}={}){
    if(hidden||!Number.isFinite(now)){
      previousTick=null;nextDue=null;previousInterval=null;activeUntil=-Infinity;
      hiddenTicks++;return null;
    }
    const fast=active||now<=activeUntil,interval=1000/(fast?activeFps:idleFps);
    if(previousTick!==null&&interval!==previousInterval)nextDue=previousTick+interval;
    previousInterval=interval;
    // A small tolerance absorbs fractional RAF timestamps without changing
    // the accumulated deadline or rendering on every high-refresh callback.
    if(nextDue!==null&&now+.35<nextDue){skipped++;return null;}
    const elapsed=previousTick===null?0:(now-previousTick)/1000;
    const dt=Math.max(0,Math.min(Number.isFinite(elapsed)?elapsed:0,maxDt));
    const boundary=nextDue===null||now-nextDue>interval?now:nextDue;
    previousTick=now;nextDue=boundary+interval;ticks++;
    return {dt,active:fast};
  }
  return {step,wake,keepActive:hold,
    getState:()=>({activeFps,idleFps,ticks,skipped,hiddenTicks,previousTick,nextDue})};
}
