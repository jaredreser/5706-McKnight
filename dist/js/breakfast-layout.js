/* Shared transforms for the photographed breakfast nook. North is -Z.
 * The 1986 video informs the application's later (1987) state; the table
 * footprint is intentionally identical in both supported years.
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
  childTable:Object.freeze({x:-5.02+.3048,z:-12.08,width:.66,depth:.58,height:.52,yaw:0}),
  childChairs:Object.freeze([
    {id:'kitchen-child-chair-west',x:-5.40+.3048,z:-12.06,yaw:Math.PI/2},
    {id:'kitchen-child-chair-south',x:-4.94+.3048,z:-11.64,yaw:Math.PI},
  ]),
  utilityDoorX:-5.82,
  photoYear:1986,
});
