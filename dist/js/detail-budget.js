// Limit physical drawing-buffer pixels independently of CSS and input
// coordinates. Measure sustained demand during continuous draws only.
export const detailModes=['auto','light','high'];
export function createDetailBudget({desktop,mode='auto',constrained=false}){
  let width=1,height=1,dpr=1,step=0,last=null,sum=0,frames=0,ignoreUntil=0;
  if(!detailModes.includes(mode))mode='auto';
  const scales=[1,.86,.73,.62];
  const maxPixels=desktop?2350000:960000;
  function ratio(){
    const native=Math.min(dpr,desktop?1.75:1.5);
    const full=Math.min(native,Math.sqrt((desktop?4500000:1650000)/(width*height)));
    const auto=Math.min(full,Math.sqrt(maxPixels*(constrained ? .72 : 1)/(width*height)));
    const low=Math.min(auto,.9,Math.sqrt((desktop?980000:480000)/(width*height)));
    const scale=mode==='high'?full:mode==='light'?low:auto*scales[step];
    return Math.min(scale,4096/Math.max(width,height));
  }
  function reset(){last=null;sum=0;frames=0;}
  function size(w,h,pixels){
    width=Math.max(1,w);height=Math.max(1,h);dpr=pixels>0?pixels:1;
    reset();return ratio();
  }
  function cycle(){
    mode=detailModes[(detailModes.indexOf(mode)+1)%detailModes.length];
    step=0;ignoreUntil=0;reset();return mode;
  }
  function sample(now,continuous){
    if(!continuous||mode!=='auto'||now<ignoreUntil){reset();return false;}
    const dt=now-last;
    const valid=last!==null&&dt>0&&dt<=150;
    last=now;
    if(!valid){frames=0;sum=0;return false;}
    frames++;sum+=dt;
    // A slow second can lower resolution one notch. Recovery takes longer
    // to avoid resizing repeatedly around a borderline frame rate.
    if(sum<1300||frames<12)return false;
    const mean=sum/frames,old=ratio();
    if(mean>26&&step<scales.length-1)step++;
    else if(mean<18.8&&step>0&&sum>=6500)step--;
    else if(mean<18.8&&step>0)return false;
    sum=0;frames=0;
    if(Math.abs(old-ratio())<.0001)return false;
    ignoreUntil=now+1100;reset();return true;
  }
  return {size,cycle,reset,sample,ratio,get mode(){return mode;},get step(){return step;}};
}
