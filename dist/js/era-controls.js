/** Remembered years and an earned visit to the future, without rebuilding. */
export const rememberedYears=Object.freeze([1981,1987]);
export const futureYear=2026;
export const supportedYears=Object.freeze([...rememberedYears,futureYear]);
export const FUTURE_UNLOCK_STORAGE_KEY='mcknight.future2026.unlocked.v1';

export function createEraControls({document,initialYear=1987,storage,beforeChange=()=>true,onChange=()=>{},onActivate=()=>{}}){
  let futureUnlocked=false,unlockStorage=null,visitingFuture=false;
  // Accessing localStorage itself can throw in a restricted browsing context.
  // The visit still works for this session when persistence is unavailable.
  try{
    unlockStorage=storage===undefined?(document.defaultView?.localStorage??globalThis.localStorage):storage;
    futureUnlocked=unlockStorage?.getItem(FUTURE_UNLOCK_STORAGE_KEY)==='1';
  }catch{}
  const isAvailable=value=>rememberedYears.includes(value)||(value===futureYear&&futureUnlocked);
  let year=isAvailable(Number(initialYear))?Number(initialYear):1987;
  const buttons=[...document.querySelectorAll('button[data-year]')];
  function paint(){
    document.body.dataset.year=String(year);
    document.body.dataset.futureUnlocked=String(futureUnlocked);
    const label=document.querySelector('#identity-era');
    if(label)label.textContent=String(year);
    for(const button of buttons){
      const value=Number(button.dataset.year),selected=value===year;
      if(value===futureYear){
        button.hidden=!futureUnlocked;
        button.disabled=!futureUnlocked;
        button.setAttribute('aria-hidden',String(!futureUnlocked));
      }
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-pressed',String(selected));
    }
  }
  function persistUnlock(){
    try{unlockStorage?.setItem(FUTURE_UNLOCK_STORAGE_KEY,'1');}catch{}
  }
  function unlockFuture(){
    const changed=!futureUnlocked;
    futureUnlocked=true;
    persistUnlock();
    paint();
    return changed;
  }
  function setYear(next,{notify=true}={}){
    const value=Number(next);
    if(!isAvailable(value))return false;
    if(value===year){paint();return false;}
    const previous=year;
    if(beforeChange(value,previous)===false){paint();return false;}
    year=value;paint();
    if(notify)onChange(year,previous);
    return true;
  }
  function visitFuture(){
    if(visitingFuture)return false;
    if(year===futureYear&&futureUnlocked)return true;
    const previousYear=year,previousUnlock=futureUnlocked;
    visitingFuture=true;
    // Permit the guarded transition in memory first. The durable unlock is
    // written only after the application has successfully applied the era.
    futureUnlocked=true;
    function restore(cause){
      const attemptedYear=year,restoreScene=year!==previousYear;
      year=previousYear;futureUnlocked=previousUnlock;paint();
      if(restoreScene){
        try{onChange(previousYear,attemptedYear);}
        catch(error){throw new AggregateError(cause?[cause,error]:[error],'The future visit failed and the previous era could not be fully restored.');}
      }
    }
    try{
      paint();
      let accepted;
      try{accepted=setYear(futureYear);}
      catch(error){restore(error);return false;}
      if(!accepted||year!==futureYear){restore();return false;}
      persistUnlock();
      return true;
    }finally{visitingFuture=false;}
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    if(button.disabled||!isAvailable(Number(button.dataset.year)))return;
    setYear(button.dataset.year);
    onActivate(year);
  });
  paint();
  return {getYear:()=>year,setYear,getFutureUnlocked:()=>futureUnlocked,unlockFuture,visitFuture};
}
