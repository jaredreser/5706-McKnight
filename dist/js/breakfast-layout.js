/* Shared transforms for the photographed breakfast nook. North is -Z.
 * The 1986 video informs the application's later (1987) state. The main
 * breakfast table stays fixed; the small child's set has era-specific seats.
 * Measurements are fitted estimates, not recovered survey dimensions.
 */
const mainTable=Object.freeze({x:-6.78,z:-11.24,width:1.42,depth:.86,height:.75,yaw:0});

export const breakfastNookLayout=Object.freeze({
  table:mainTable,
  chairs:Object.freeze([
    {id:'breakfast-chair-north',x:-6.31,z:-11.68,yaw:0},
    {id:'breakfast-chair-south',x:-6.40,z:-10.72,yaw:Math.PI},
    {id:'breakfast-chair-east',x:-5.84,z:-11.04,yaw:-Math.PI/2},
  ]),
  // The long table axis is east/west. Jared's 1981 highchair is centered
  // at its east head, with a 40 mm gap between the tray and table edge.
  highchair:Object.freeze({
    x:mainTable.x+mainTable.width/2+.43,z:mainTable.z,yaw:-Math.PI/2,bottom:0,
    replacesItemId:'breakfast-chair-east',head:'east',
    tray:Object.freeze({width:.52,depth:.37,centerZ:.205,bottom:.733,thickness:.020,rimHeight:.003,rimWidth:.018}),
  }),
  buffet:Object.freeze({x:-6.98,z:-12.31,width:1.28,depth:.52,height:1.68,yaw:0}),
  // One straight partition from the buffet to the backyard door. The
  // children's set sits between the two casings, beyond the door swing.
  childCorner:Object.freeze({partitionZ:-12.66,waterHeaterX:-3.925}),
  childTable:Object.freeze({x:-4.98,z:-12.265,width:.62,depth:.58,height:.52,yaw:0}),
  childChairs:Object.freeze([
    {id:'kitchen-child-chair-west',x:-5.19,z:-12.30,yaw:Math.PI/2},
    {id:'kitchen-child-chair-south',x:-4.96,z:-11.95,yaw:Math.PI},
  ]),
  childStools:Object.freeze([
    {id:'kitchen-child-stool-west',x:-5.202,z:-12.30,yaw:0},
    {id:'kitchen-child-stool-south',x:-4.90,z:-12.004,yaw:0},
  ]),
  // Retain the buffet-side jamb, with a 32-inch clear opening.
  utilityDoorX:-5.8636,utilityDoorWidth:.8128,
  photoYear:1986,
});

// Shared by the chair mesh and the existing cup/bowl. Their support remains
// explicit even though furniture and its small details are separate batches.
export function breakfastHighchairTrayPlacement(placement=breakfastNookLayout.highchair){
  const {x,z,yaw,bottom=0}=placement,tray=breakfastNookLayout.highchair.tray;
  return {
    id:'kitchen-highchair-tray',x:x+tray.centerZ*Math.sin(yaw),z:z+tray.centerZ*Math.cos(yaw),yaw,
    bottom:bottom+tray.bottom,width:tray.width,depth:tray.depth,height:tray.thickness+tray.rimHeight,
    surfaceAboveFloor:bottom+tray.bottom+tray.thickness,
  };
}
