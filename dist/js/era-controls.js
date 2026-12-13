/** Two remembered years, switched without rebuilding the scene. */
export const rememberedYears=Object.freeze([1981,1987]);

export function createEraControls({document,initialYear=1987,beforeChange=()=>true,onChange=()=>{},onActivate=()=>{}}){
  let year=rememberedYears.includes(Number(initialYear))?Number(initialYear):1987;
  const buttons=[...document.querySelectorAll('button[data-year]')];
  function paint(){
    document.body.dataset.year=String(year);
    const label=document.querySelector('#identity-era');
    if(label)label.textContent=String(year);
    for(const button of buttons){
      const selected=Number(button.dataset.year)===year;
      button.classList.toggle('selected',selected);
      button.setAttribute('aria-pressed',String(selected));
    }
  }
  function setYear(next,{notify=true}={}){
    const value=Number(next);
    if(!rememberedYears.includes(value))return false;
    if(value===year){paint();return false;}
    const previous=year;
    if(beforeChange(value,previous)===false){paint();return false;}
    year=value;paint();
    if(notify)onChange(year,previous);
    return true;
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    setYear(button.dataset.year);
    onActivate(year);
  });
  paint();
  return {getYear:()=>year,setYear};
}
