/* TV-room placement refined from IMG_0040/0041 and Jared's account.
 * Existing furniture keeps its metre dimensions. The new corner uses
 * photo-estimated sizes; interior partitions remain provisional.
 * The green chair is to the viewer's right when facing the south-wall sofa,
 * with the seating arrangement turning along the west wall.
 */
export const tvRoomLayout = Object.freeze({
  sofa:{x:-1.35,z:-7.32,yaw:Math.PI},
  eastChair:{x:0,z:-9.00,yaw:-Math.PI/2},
  snackTable:{x:-1.50,z:-8.30},
  corner:{
    hexTable:{x:-2.87,z:-7.25,yaw:0,width:.88,depth:.76,height:.59},
    chair:{x:-2.87,z:-8.25,yaw:Math.PI/2,width:.79,depth:.86,height:1.04},
    phoneTable:{x:-3.05,z:-8.95,yaw:0,width:.43,depth:.40,height:.55},
  },
});
