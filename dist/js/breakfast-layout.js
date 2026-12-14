/* Shared transforms for the photographed breakfast nook. North is -Z.
 * The 1986 video informs the application's later (1987) state. The main
 * breakfast table stays fixed; the small child's set has era-specific seats.
 * Measurements are fitted estimates, not recovered survey dimensions.
 */
export const breakfastNookLayout=Object.freeze({
  table:Object.freeze({x:-6.78,z:-11.24,width:1.42,depth:.86,height:.75,yaw:0}),
  chairs:Object.freeze([
    {id:'breakfast-chair-north',x:-6.31,z:-11.68,yaw:0},
    {id:'breakfast-chair-south',x:-6.40,z:-10.72,yaw:Math.PI},
    {id:'breakfast-chair-east',x:-5.84,z:-11.04,yaw:-Math.PI/2},
  ]),
  buffet:Object.freeze({x:-6.98,z:-12.205,width:1.28,depth:.52,height:1.68,yaw:0}),
  // The fitted interior pocket puts the little table left of the backyard
  // door, with both seats on its west side of the inward-opening leaf.
  childCorner:Object.freeze({westX:-4.55,northZ:-13.23,partitionZ:-12.55,waterHeaterX:-5.00}),
  childTable:Object.freeze({x:-3.88,z:-12.83,width:.66,depth:.58,height:.52,yaw:0}),
  childChairs:Object.freeze([
    {id:'kitchen-child-chair-west',x:-4.26,z:-12.86,yaw:Math.PI/2},
    {id:'kitchen-child-chair-south',x:-4.22,z:-12.39,yaw:Math.PI},
  ]),
  childStools:Object.freeze([
    {id:'kitchen-child-stool-west',x:-4.26,z:-12.86,yaw:0},
    {id:'kitchen-child-stool-south',x:-4.22,z:-12.39,yaw:0},
  ]),
  utilityDoorX:-5.82,
  photoYear:1986,
});
