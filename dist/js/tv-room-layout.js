/* TV-room placement refined from IMG_0040/0041 and Jared's account.
 * Existing furniture keeps its metre dimensions. The sofa-side group follows
 * the westward kitchen partition correction without changing its relative gaps.
 * The green chair is to the viewer's right when facing the south-wall sofa,
 * with the seating arrangement turning along the west wall.
 */
import {kitchenFamilyLayout} from './floorplan.js';

const westShift=kitchenFamilyLayout.shiftX;
export const tvRoomLayout = Object.freeze({
  sofa:{x:-1.35+westShift,z:-7.32,yaw:Math.PI},
  eastChair:{x:0,z:-9.00,yaw:-Math.PI/2},
  northChair:{x:-2.78+westShift},
  snackTable:{x:-1.50+westShift,z:-8.30},
  rug:{x:-1.46+westShift/2,z:-9.02},
  drawingsCenterX:(kitchenFamilyLayout.previousWallX+kitchenFamilyLayout.eastX)/2+westShift,
  corner:{
    hexTable:{x:-2.87+westShift,z:-7.25,yaw:0,width:.88,depth:.76,height:.59},
    chair:{x:-2.87+westShift,z:-8.25,yaw:Math.PI/2,width:.79,depth:.86,height:1.04},
    phoneTable:{x:-3.05+westShift,z:-8.95,yaw:0,width:.43,depth:.40,height:.55},
  },
});
