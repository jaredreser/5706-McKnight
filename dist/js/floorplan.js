/* First room-layout interpretation of Jared's IMG_3787.jpeg sketch.
 * The measured exterior is fixed. Interior dimensions, door widths and the
 * corridor jog are working estimates, not recovered architectural drawings.
 * All coordinates are metres. Front/porch is +Z; backyard is -Z.
 */
import {site} from './site.js';
import {breakfastNookLayout} from './breakfast-layout.js';

const h=site.house,t=.20,p=.12;
const L=h.main.x0+h.wallInset+t,R=h.main.x1-h.wallInset-t;
const F=h.main.z1-h.porchDepth-t,B=h.main.z0+h.wallInset+t;
const W=h.westWing.x1-h.wallInset-t,WB=h.westWing.z0+h.wallInset+t;
const E=h.eastWing.x0+h.wallInset+t,EB=h.eastWing.z0+h.wallInset+t;
const sharedWallX=-4.05,previousSharedWallX=-3.4;
const nookCorner=breakfastNookLayout.childCorner;
// Jared's room-proportion correction moves only the kitchen/family divider.
// Wall-attached furnishings use this same offset without changing their scale.
export const kitchenFamilyLayout=Object.freeze({
  wallX:sharedWallX,previousWallX:previousSharedWallX,shiftX:sharedWallX-previousSharedWallX,
  northZ:B,southZ:-6.75,eastX:.49,centerX:(sharedWallX+.49)/2,
  northReturnZ:B-p/2,northReturnEndX:W,
  kidsTableShiftX:-.25,
});
// The front pair shares the kitchen/family dividing axis. The return length
// is an estimate from Jared's description, pending the new wall photograph.
export const frontRoomLayout=Object.freeze({
  dividerX:sharedWallX,previousDividerX:previousSharedWallX,
  westX:L,eastX:.49,northZ:-6.75,southZ:F,returnEndZ:-5.10,
  diningCenterX:(L+sharedWallX)/2,livingCenterX:(sharedWallX+.49)/2,
});
// The photo fixes the window location. This short return is an inferred
// interior detail that lets the full window face into the bedroom.
const closetReturnX=3.04, closetReturnZ=-15.49;
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const room=(id,name,polygon,label,kind,labelWidth,dimensionLabel='')=>({id,name,polygon,label,kind,labelWidth,dimensionLabel});
const horizontal=(id,z,x0,x1,openings=[])=>({id,a:[x0,z],b:[x1,z],openings:openings.map(([id,x,width,kind='door'])=>({id,center:x-x0,width,height:kind==='paneled'?entrance.closetHeight:2.04,kind}))});
const vertical=(id,x,z0,z1,openings=[])=>({id,a:[x,z0],b:[x,z1],openings:openings.map(([id,z,width,kind='door'])=>({id,center:z-z0,width,height:2.04,kind}))});

// Both small side passages finish against the photographed closet wall.
// The face and light share the front door axis. The closet depth is inferred.
const entryEnd=-8.25,closetBack=entryEnd-.94;
const entrance=Object.freeze({
  west:.49,east:2.35,front:F,end:entryEnd,closetBack,axis:h.frontDoorX,
  lightZ:-5.13,closetWidth:.61,closetHeight:2.015,
});

// Reclaim the oversized rear hall as usable suite space. The bedroom gains
// a southwest entrance bay; the bath continues south through the former
// upper closet. That closet now occupies the unused western hall pocket.
// The photographed exterior windows and all exterior walls stay in place.
export const masterSuiteLayout=Object.freeze({
  bedroomEntryZ:-11.25,bathNorthZ:-12.3,bathSouthZ:-8.85,
  bathWestX:4.95,bathExtensionWestX:3.55,bathExtensionNorthZ:-10.15,
  bathVanityShiftZ:1.30,hallWestX:2.35,hallEastX:3.55,
  hallBathDoorX:3.20,upperClosetDoorZ:-10.12,
});

export const floorPlan={
  version:13,
  source:'Floor sketch, furnishing plan and entrance views IMG_0081 and IMG_0097 through IMG_0099',
  status:'The hall openings follow the view through the front doors. Dimensions are estimates.',
  floorY:h.wallY+.035,
  wallTop:h.eaveY-.16,
  wallThickness:p,
  exteriorThickness:t,
  kitchenFamilyLayout,frontRoomLayout,entrance,masterSuiteLayout,
  footprint:[[L,F],[R,F],[R,EB],[E,EB],[E,B],[W,B],[W,WB],[L,WB]],
  rooms:[
    room('dining','Dining',rect(L,-6.75,sharedWallX,F),[frontRoomLayout.diningCenterX,-4.05],'living',2.7),
    room('living','Living',rect(sharedWallX,-6.75,.49,F),[frontRoomLayout.livingCenterX,-4.05],'living',2.7),
    room('kitchen','Kitchen',[[L,nookCorner.partitionZ],[nookCorner.westX,nookCorner.partitionZ],[nookCorner.westX,nookCorner.northZ],[W,nookCorner.northZ],[W,B],[sharedWallX,B],[sharedWallX,-6.75],[L,-6.75]],[(L+sharedWallX)/2,-9.3],'service',2.7),
    room('utility','Utility',[[L,WB],[W,WB],[W,nookCorner.northZ],[nookCorner.westX,nookCorner.northZ],[nookCorner.westX,nookCorner.partitionZ],[L,nookCorner.partitionZ]],[-5.60,-13.40],'service',2.7),
    room('family','Family room',rect(sharedWallX,B,.49,-6.75),[kitchenFamilyLayout.centerX,-9.3],'living',3),
    room('entry','Entrance hall',rect(.49,entryEnd,2.35,F),[entrance.axis,-4.93],'hall',1.65),
    room('hall','Private hall',[
      [2.35,-11.25],[4.95,-11.25],[4.95,-10.15],[3.55,-10.15],[3.55,-4.85],[2.35,-4.85]
    ],[2.95,-8.95],'hall',1.05),
    room('child','Child’s room',rect(2.35,-4.85,R,F),[5.10,-3.22],'bedroom',3.3),
    room('child-closet','Child closet',rect(3.55,-5.55,5.65,-4.85),[4.60,-5.20],'closet',1.65),
    room('office-closet','Office closet',rect(5.65,-5.55,R,-4.85),[6.73,-5.20],'closet',1.65),
    room('office','Office',rect(3.55,-8.85,R,-5.55),[5.67,-7.17],'bedroom',3),
    room('upper-closet','Closet',[[.49,B],[E,B],[E,-11.25],[2.35,-11.25],[2.35,closetBack],[.49,closetBack]],[1.42,-10.18],'closet',1.5),
    room('ensuite','Master bath',[[4.95,-12.3],[R,-12.3],[R,-8.85],[3.55,-8.85],[3.55,-10.15],[4.95,-10.15]],[6.12,-10.64],'service',2.25),
    room('master','Master bedroom',[[closetReturnX,EB],[R,EB],[R,-12.3],[4.95,-12.3],[4.95,-11.25],[3.9,-11.25],[3.9,closetReturnZ],[closetReturnX,closetReturnZ]],[5.83,-14.15],'bedroom',3.2),
    room('master-closet','Master closet',[[E,EB],[closetReturnX,EB],[closetReturnX,closetReturnZ],[3.9,closetReturnZ],[3.9,-13.95],[E,-13.95]],[2.90,-14.92],'closet',1.7),
    room('hall-bath','Hall bath',rect(E,-13.95,3.9,-11.25),[2.9,-12.65],'service',1.8),
    room('linen','Hall closet',rect(.49,closetBack,2.35,entryEnd),[entrance.axis,(entryEnd+closetBack)/2],'closet',1.54),
  ],
  walls:[
    // The child table sits north/left of the courtyard door. A short fitted
    // interior pocket creates that corner without moving either exterior door.
    horizontal('utility-kitchen',nookCorner.partitionZ,L,nookCorner.westX,[['utility-entry',breakfastNookLayout.utilityDoorX,.90]]),
    vertical('child-nook-west-return',nookCorner.westX,nookCorner.northZ,nookCorner.partitionZ),
    horizontal('child-nook-north',nookCorner.northZ,nookCorner.westX,W),
    // Keep the north jamb, but extend the opening 0.50 m toward the cookie
    // counter so its navy tiles and jar are visible from the TV-room center.
    vertical('kitchen-family',sharedWallX,kitchenFamilyLayout.northReturnZ,-6.75,[['kitchen-family-opening',-10.00,2.25,'opening']]),
    // The enlarged room reaches under the fixed west wing. Close its short
    // north edge with a real wall whose south face meets the courtyard face B.
    horizontal('family-kitchen-north-return',kitchenFamilyLayout.northReturnZ,sharedWallX,W),
    horizontal('kitchen-dining',-6.75,L,sharedWallX,[['kitchen-dining-entry',-4.31+kitchenFamilyLayout.shiftX,1.10]]),
    vertical('dining-return',frontRoomLayout.dividerX,frontRoomLayout.northZ,frontRoomLayout.returnEndZ),
    horizontal('family-living',-6.75,sharedWallX,.49),
    vertical('living-entry-hall',.49,-6.75,F,[['living-entry',-4.17,1.94,'opening']]),
    // Preserve the confirmed full-height wall north of the bookcase.
    vertical('family-hall',.49,B,-6.75,[['family-entry',-7.545,1.16]]),
    vertical('entry-private-divider',2.35,closetBack,F,[['hall-junction',-7.615,1.02]]),
    horizontal('closet-end-wall',entryEnd,.49,2.35,[['linen-entry',entrance.axis,entrance.closetWidth,'paneled']]),
    horizontal('closet-back',closetBack,.49,2.35),
    vertical('private-hall-west',2.35,-11.25,closetBack,[['upper-closet-entry',masterSuiteLayout.upperClosetDoorZ,.80]]),
    vertical('office-hall',3.55,-8.85,-4.85,[['office-entry',-8.15,.90]]),
    horizontal('child-north',-4.85,2.35,R,[['child-entry',2.95,.90],['child-closet-entry',4.60,1.20]]),
    horizontal('office-south',-5.55,3.55,R,[['office-closet-entry',6.70,1.20]]),
    vertical('paired-closet-divider',5.65,-5.55,-4.85),
    horizontal('office-north',-8.85,3.55,R),
    vertical('east-bath-hall',4.95,-12.3,-10.15),
    horizontal('bath-hall-return',-10.15,3.55,4.95),
    vertical('bath-hall-west',3.55,-10.15,-8.85),
    horizontal('master-south',-12.3,4.95,R,[['ensuite-entry',7.05,.82]]),
    horizontal('master-entrance-bay',-11.25,3.9,4.95,[['master-entry',4.43,.86]]),
    vertical('master-window-recess-side',closetReturnX,EB,closetReturnZ),
    horizontal('master-window-recess-back',closetReturnZ,closetReturnX,3.9),
    vertical('master-service-wall',3.9,closetReturnZ,-11.25,[['master-closet-entry',-14.69,.82]]),
    horizontal('master-closet-bath',-13.95,E,3.9),
    horizontal('hall-bath-south',-11.25,E,3.9,[['hall-bath-entry',masterSuiteLayout.hallBathDoorX,.82]]),
    vertical('hall-bath-return',E,h.main.z0+h.wallInset,-11.25),
  ],
  connections:[
    ['outside','entry','front-entrance'],['outside','kitchen','kitchen-exterior-entry'],['outside','utility','utility-exterior-entry'],
    ['entry','living','living-entry'],['entry','hall','hall-junction'],
    ['living','dining','open-living-dining'],['dining','kitchen','kitchen-dining-entry'],
    ['kitchen','utility','utility-entry'],['kitchen','family','kitchen-family-opening'],
    ['entry','family','family-entry'],['hall','child','child-entry'],
    ['hall','office','office-entry'],['child','child-closet','child-closet-entry'],
    ['office','office-closet','office-closet-entry'],['hall','upper-closet','upper-closet-entry'],
    ['hall','master','master-entry'],['master','ensuite','ensuite-entry'],
    ['master','master-closet','master-closet-entry'],['hall','hall-bath','hall-bath-entry'],
    ['entry','linen','linen-entry'],
  ],
  reviewNotes:[
    'IMG_0348 and IMG_0349 and Jared’s correction place the dark blue child table and low square stools immediately left of the backyard door in 1981; the light wood table and chairs remain in 1987. A fitted 0.68 m northward pocket in the eastern 1.05 m of the interior utility partition lets the small set sit in that corner. The utility water heater shifts west within its southeast corner; both exterior doors, the utility doorway, main breakfast table and china hutch keep their positions. This small interior adjustment is inferred to reconcile the photographed arrangement with the measured exterior.',
    'Room positions and connections follow the sketch; wall lines have been squared inside the existing exterior.',
    'The living room matches the family-room width, and the dining room matches the main kitchen width. Their shared dividing axis continues south as a short wall, with a broad passage around its tip. The kitchen doorway opens from the dining room. The return length is an estimate pending the new wall photograph.',
    'Jared confirmed a solid wall beside the television, north of the family-room bookcase. The family/hall partition now meets the courtyard wall, closing the extra 1.40 m northern bypass while retaining the hall doorway and the kitchen opening.',
    'The entrance ends at the six-panel closet door. A broad cased opening leads left to the living room. The far openings lead left to the family room and right to the bedrooms. The hidden closet depth and interior wall lengths are inferred.',
    'The parents’ closet door opens from the west side of the bedroom just south of the needlepoint chair. Its exact hinge position and swing into the closet are estimates.',
    'The west rear bathroom is interpreted as the hall bath; the east bathroom is entered from the master bedroom.',
    'The two closets between office and child’s room are interpreted as opening into opposite rooms.',
    'Jared identified the broad empty rear junction as wasted space. The master bedroom now has a southwest entrance bay, the en-suite bathroom extends south and west through the former upper closet, and that closet moves into the western hall pocket. A compact L-shaped hallway still reaches the child room, office, hall bath, master bedroom and relocated closet. The hall bath now opens through its south wall. Exterior windows and the original hall-closet location are preserved.',
    'Jared confirmed a large family-room window facing the courtyard, with no outside door there.',
    'Jared identified the left glass-paneled door in IMG_0032 as the kitchen door and the right screened door as the utility door. The kitchen now opens through the west courtyard return and the utility through the projecting wing north wall. The former inferred west driveway opening is closed. Exact positions and dimensions remain estimates.',
    'The first furnishings follow IMG_9940.jpeg. Exact fixture sizes, bathroom arrangements, and finishes are provisional.',
    'Jared remembers seeing the blue kitchen counter and cookie jar from the middle of the TV room. The 2.25 m kitchen-family opening retains its north and south jamb positions along the wall while the wall and its cookie counter move west together.',
    'Jared identifies the kitchen as too large and the family room as too small. Moving their shared wall 0.65 m west transfers about 2.96 square metres to the family room without changing the calibrated exterior or other rooms. The east kitchen appliance bank and west family seating follow that wall. A short north return closes the corner under the west wing, and the 1.10 m dining doorway shifts west by the same amount.',
  ],
};

export function pointInPolygon(x,z,polygon){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [xi,zi]=polygon[i],[xj,zj]=polygon[j];
    if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;
  }
  return inside;
}
export function roomAt(x,z){return floorPlan.rooms.find(room=>pointInPolygon(x,z,room.polygon));}
export function roomArea(room){return Math.abs(room.polygon.reduce((sum,[x,z],i)=>{const q=room.polygon[(i+1)%room.polygon.length];return sum+x*q[1]-q[0]*z;},0))/2;}
