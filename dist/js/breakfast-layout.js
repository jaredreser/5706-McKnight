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
    tray:Object.freeze({width:.52,depth:.37,centerZ:.205,bottom:.733,thickness:.020,rimHeight:.026,rimWidth:.018}),
  }),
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
