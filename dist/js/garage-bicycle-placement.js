/* One existing garage slot is shared by the two era-specific green bicycles.
 * supportY is a world height. The garage kit uses it as floorY, whereas the
 * photograph-prop kit has floorY=0 and must use it as the item bottom.
 */
export function garageGreenBicycleSlot(site){
  const g=site.garage,inset=g.wallInset??.25;
  return {
    id:'garage-east-green-bicycle-slot',
    x:g.x1-inset-.18-.62,
    z:g.z0+inset+.18+4.12,
    yaw:0,supportY:g.wallY??.22,roomId:'garage',
  };
}
