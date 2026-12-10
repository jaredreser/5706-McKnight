/* Galleria-style facing direction and degree readout.
 * World north is -Z. The caller supplies clockwise radians from north,
 * derived from the viewing camera so orbiting and driving agree with walking.
 */
const directions=['N','NE','E','SE','S','SW','W','NW'];
const names=['north','northeast','east','southeast','south','southwest','west','northwest'];

export function compassBearing(yaw){
  if(!Number.isFinite(yaw))return null;
  return (Math.round(yaw*180/Math.PI)%360+360)%360;
}

export function createCompass({element,direction,bearing}){
  let previous=null;
  return {
    update(yaw){
      const degrees=compassBearing(yaw);
      if(degrees===null||degrees===previous)return;
      previous=degrees;
      const index=Math.round(degrees/45)%8;
      const label=`Facing ${names[index]}, ${degrees} degrees clockwise from north`;
      direction.textContent=directions[index];
      bearing.textContent=String(degrees).padStart(3,'0')+'°';
      element.setAttribute('aria-label',label);
      element.title=label;
    },
  };
}
