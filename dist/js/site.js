// One uniform calibration for both ground axes. All model coordinates are meters.
// Reference: supplied IMG_9930.webp (close aerial), cross-checked against IMG_9929.webp.
export const calibration = Object.freeze({
  pixelsPerMeter: 22.3,
  originPixel: [369, 964],
  scaleBar: { pixels: 136, feet: 20 },
  estimatedScaleUncertainty: 0.05,
  note: 'Image-derived dimensions, not a boundary survey. Canopy-obscured edges are approximate.'
});

export const fromPixel = (u, v) => [(u - 369) / 22.3, (v - 964) / 22.3];
const boxFromPixels = (u0, v0, u1, v1) => {
  const [x0, z0] = fromPixel(u0, v0);
  const [x1, z1] = fromPixel(u1, v1);
  return { x0, x1, z0, z1 };
};

// Generic block context follows the photographed lot rhythm. These neighbors
// are not surveyed reconstructions and carry no invented address numbers.
function contextLot(id,side,centerX,variant,overrides={}){
  const facing=side==='north'?1:-1,driveSide=variant%3===1?1:-1;
  const attached=variant%4===2;
  const frontZ=side==='north'?[-.25,.15,-.55][variant%3]:[33.0,33.5,32.7][variant%3];
  const houseX=centerX-driveSide*.75,width=15.4+(variant%3)*.35,depth=10.2+(variant%4)*.45;
  const lot={id,side,centerX,lotWidth:21.6,houseX,frontZ,width,depth,facing,variant,
    roof:variant%3===2?'hip':'gable',frontGable:variant%4===0,porch:variant%3!==2,
    garageType:attached?'attached':variant%3===0||variant<2?'detached':'none',driveSide,...overrides};
  lot.driveX=overrides.driveX??(lot.garageType==='attached'?lot.houseX+lot.driveSide*(lot.width/2-2.85):centerX+lot.driveSide*9.0);
  lot.garageX=lot.driveX-lot.driveSide*1.35;
  lot.garageFrontZ=side==='north'?-21.3:54.1;
  lot.doorX=lot.houseX+(lot.garageType==='attached'?-lot.driveSide*2.1:.5);
  const curb=side==='north'?12.65:20.25,walkRoadEdge=side==='north'?10.31:22.59;
  const driveHalf=lot.garageType==='attached'?2.65:1.55;
  const end=lot.garageType==='attached'?lot.frontZ:lot.garageType==='detached'?lot.garageFrontZ:lot.frontZ-facing*(lot.depth+1.3);
  const apron=end+facing*3.5;
  const laneLeft=lot.driveX-driveHalf,laneRight=lot.driveX+driveHalf;
  lot.driveway={id:id+'-drive',type:'driveway',side,curbZ:curb,walkRoadEdge,
    points:lot.garageType==='detached'?[
      [lot.driveX-driveHalf-.16,curb],[lot.driveX+driveHalf+.16,curb],[laneRight,walkRoadEdge],[laneRight,apron],
      [lot.garageX+3.12,apron],[lot.garageX+3.12,end],[lot.garageX-3.12,end],[lot.garageX-3.12,apron],[laneLeft,apron],[laneLeft,walkRoadEdge]
    ]:[[lot.driveX-driveHalf-.16,curb],[lot.driveX+driveHalf+.16,curb],[laneRight,walkRoadEdge],[laneRight,end],[laneLeft,end],[laneLeft,walkRoadEdge]]};
  const walkEnd=side==='north'?9.24:23.66,walkStart=lot.frontZ+facing*.12;
  lot.walkway={id:id+'-walk',type:'walkway',side,points:[[lot.doorX-.46,walkStart],[lot.doorX+.46,walkStart],[lot.doorX+.58,walkEnd],[lot.doorX-.34,walkEnd]]};
  return lot;
}
const contextLots=[
  ...Array.from({length:7},(_,i)=>contextLot(`north-west-${i+1}`,'north',-23.19-i*21.6,i,{frontGable:i===0||i===4})),
  contextLot('north-east-corner','north',20.0,1,{houseX:19.3,driveX:30.0,driveSide:1,garageType:'detached',width:16.1,roof:'gable',porch:true}),
  ...Array.from({length:9},(_,i)=>contextLot(`south-${i+1}`,'south',21.0-i*21.6,i+2)),
  contextLot('beyond-junction-north','north',64.0,5,{garageType:'none'}),
  contextLot('beyond-junction-south','south',64.0,6,{garageType:'attached'})
];
// Rear neighbors are approximate context requested by Jared. They face north,
// with their back gardens beyond the established family fence. Keeping them
// separate from the street lots prevents an invented driveway across 5706.
const rearContextLots=[
  {id:'rear-north',centerX:-1.57,houseX:-1.57,frontZ:-47.5,width:15.4,depth:10.4,variant:3,roof:'gable'},
  {id:'rear-northwest',centerX:-23.19,houseX:-23.19,frontZ:-47.9,width:15.75,depth:10.4,variant:4,roof:'gable'},
  {id:'rear-northeast',centerX:20.05,houseX:18.4,frontZ:-47.2,width:14.8,depth:10.1,variant:5,roof:'hip'},
].map(lot=>({...lot,side:'rear',row:'rear',lotWidth:21.62,facing:-1,driveSide:-1,
  garageType:'none',frontGable:false,porch:false,doorX:lot.houseX+.5,
  eras:[1981,1987,2026],estimated:true}));
const rearContextFences=[
  {id:'rear-northwest-back-fence',from:[-34,-30.04],to:[-12.50,-30.04]},
  {id:'rear-northeast-back-fence',from:[9.36,-30.04],to:[30.86,-30.04]},
  ...[-34,-12.50,9.36,30.86].map((x,i)=>({id:`rear-garden-side-fence-${i+1}`,from:[x,-30.04],to:[x,-37.55]})),
].map(fence=>({...fence,height:1.52,eras:[1981,1987,2026],estimated:true}));
const contextJunction={x:39.3,width:7.6,z0:-60,z1:85,cornerRadius:3.2,status:'Approximate Lansdowne Drive junction from the supplied aerial; not a surveyed intersection.'};
function cornerRoadCut(cx,cz,start,end){
  const radius=contextJunction.cornerRadius,points=[];
  for(let i=0;i<=16;i++){const a=start+(end-start)*i/16;points.push([cx+Math.cos(a)*radius,cz+Math.sin(a)*radius]);}
  points.push([points[0][0]+points.at(-1)[0]-cx,points[0][1]+points.at(-1)[1]-cz]);
  return points;
}
const crossX0=contextJunction.x-contextJunction.width/2,crossX1=contextJunction.x+contextJunction.width/2,corner=contextJunction.cornerRadius;
const junctionPaving=[
  [[crossX0,contextJunction.z0],[crossX1,contextJunction.z0],[crossX1,contextJunction.z1],[crossX0,contextJunction.z1]],
  cornerRoadCut(crossX0-corner,12.65-corner,0,Math.PI/2),
  cornerRoadCut(crossX1+corner,12.65-corner,Math.PI/2,Math.PI),
  cornerRoadCut(crossX0-corner,20.25+corner,-Math.PI/2,0),
  cornerRoadCut(crossX1+corner,20.25+corner,Math.PI,Math.PI*1.5)
];
// A single joined cutout avoids coincident edges between separate holes when
// the broad lawn/verge polygons are triangulated around the intersection.
const junctionLawnCut=[[crossX0,contextJunction.z0],[crossX1,contextJunction.z0]];
const cutArc=(cx,cz,a,b)=>{for(let i=0;i<=16;i++){const angle=a+(b-a)*i/16;junctionLawnCut.push([cx+Math.cos(angle)*corner,cz+Math.sin(angle)*corner]);}};
cutArc(crossX1+corner,12.65-corner,Math.PI,Math.PI/2);
cutArc(crossX1+corner,20.25+corner,Math.PI*1.5,Math.PI);
junctionLawnCut.push([crossX1,contextJunction.z1],[crossX0,contextJunction.z1]);
cutArc(crossX0-corner,20.25+corner,0,-Math.PI/2);
cutArc(crossX0-corner,12.65-corner,Math.PI/2,0);

export const site = {
  yardHeight: 0.15,
  roadY: 0,
  lot: { x0: -12.38, x1: 9.24, z0: -29.78, z1: 9.24 },
  // IMG_0307/0309/0310 show the low west boundary ending at the open timber
  // driveway gate, just north of the buffet window's north jamb (-11.88 m).
  // Heights, exact line and open angle are photograph-based estimates.
  fenceWestFrontZ: -12.00,
  fenceWestHeight: 1.07,
  drivewayGate: {z:-12.00,height:1.10,groundClearance:.06,openDegrees:87,eastPostOffsetFromBrick:.30},
  street: { x0: -186, x1: 86, z0: 12.65, z1: 20.25 },
  sidewalk: { x0: -186, x1: 86, z0: 9.24, z1: 10.31, width: 1.07 },
  berm: { x0: -186, x1: 86, z0: 10.31, z1: 12.65 },
  neighborhood: {
    lots:contextLots,paving:contextLots.flatMap(lot=>[lot.driveway,lot.walkway]),
    rearLots:rearContextLots,rearFences:rearContextFences,
    oppositeSidewalk:{z0:22.59,z1:23.66,width:1.07},oppositeBerm:{z0:20.25,z1:22.59},
    junction:contextJunction,junctionPaving,junctionLawnCut,
    status:'Photographed street character with generic neighboring ranch houses, plus three rear-row houses requested by Jared. Positions, rear gardens and trees are approximate; no historical rear addresses or owners are asserted.'
  },
  house: {
    main: boxFromPixels(185, 700, 554, 964),
    westWing: boxFromPixels(185, 634, 303, 700),
    eastWing: boxFromPixels(399, 598, 554, 700),
    outline: [[185, 964], [554, 964], [554, 598], [399, 598], [399, 700], [303, 700], [303, 634], [185, 634]].map(([u, v]) => fromPixel(u, v)),
    wallY: 0.43, wallHeight: 2.47, eaveY: 2.98, ridgeY: 4.86,
    ridgeZ: (810 - 964) / 22.3,
    porchDepth: 1.6, frontDoorX: 1.35, wallInset: 0.34,
    // Condenser body dimensions are a period estimate. Offset is measured
    // from the outside brick face to the center of its pad.
    eastCondenser: {z:-9.18, offset:.393, width:.61, depth:.77, height:.74, padWidth:.67, padDepth:.86},
    exteriorOpenings: {
      // IMG_0076 shows the two leaves behind a paneled porch recess.
      // Width, height and depth are estimates fitted to the entrance hall.
      frontDoor: {width:1.524,height:2.06,recess:.62,jamb:.085,head:.20},
      // IMG_0045 resolves the narrow west, broader middle and moderate east
      // openings, with brick visibly separating their paired shutters.
      // Fixed widths are photo estimates; centers and room bounds stay put.
      // Jared confirms six panes at the right, dark blue-green shutters in
      // 1981 and white shutters by 1987.
      frontWindows: {
        west:{centerFraction:.135,width:1.40,height:1.48,sillAboveBase:.53,columns:2,rows:3,shutterWidth:.38},
        middle:{centerFraction:.355,width:1.90,height:1.48,sillAboveBase:.53,columns:2,rows:3,shutterWidth:.38},
        east:{centerFraction:.80,width:1.70,height:1.48,sillAboveBase:.53,columns:2,rows:3,shutterWidth:.42},
      },
      // Jared confirmed the family room had a large window here, not a door.
      // Both heads line up under the eave in IMG_0080. IMG_0032 shows
      // three equal bays reaching nearly to the floor of the family room.
      familyWindow: {x:-1.12,width:2.70,height:1.88,sillAboveFloor:.24},
      hallWindow: {x:1.12,width:.48,height:.76,sillAboveFloor:1.36},
      // IMG_0082 looks up the driveway. The high single light lines up with
      // the sink, and the deeper two-light opening fits beyond the wall cabinets.
      westWindows: [
        {room:'kitchen', location:'sink', z:-8.28, width:.86, height:1.10, sillAboveFloor:1.04, panels:1, shutterWidth:.34},
        {room:'kitchen', location:'buffet', z:-11.08, width:1.60, height:1.43, sillAboveFloor:.71, panels:2, shutterWidth:.35},
      ],
      // IMG_0074/75 look north; IMG_0078 looks south from the northeast corner.
      // Street-to-yard order is visible. Room identities and dimensions are inferred.
      eastWindows: [
        {room:'child',  z:-3.99, width:1.13, height:1.32, sillAboveFloor:.82, panels:1},
        {room:'office', z:-7.53, width:1.82, height:1.37, sillAboveFloor:.77, panels:2},
        {room:'ensuite',z:-11.64,width:.82,  height:.77,  sillAboveFloor:1.37,panels:1},
        {room:'master', z:-15.10,width:1.10, height:1.36, sillAboveFloor:.865,panels:1},
      ],
      // IMG_0079, viewed from the yard: east is on the left. Frame centers
      // fall 18% and 69% across the 6.27 m brick face from the east corner.
      // These are wall cutouts. The casing adds about 7 cm in width and 11 cm in height.
      masterRearWindows: {centers:[3.65,6.83],width:.93,height:1.36,sillAboveFloor:.865},
      // IMG_0032 and Jared identify the glass kitchen door on the courtyard
      // return and the screened utility door on the projecting rear wing.
      // Positions and widths are estimated within the calibrated shell.
      kitchenDoor: {x:(303-369)/22.3-.34,z:-12.00,width:.82,height:2.04,
        normal:[1,0,0],axis:'z',landingDepth:.50,stepDepth:.32},
      // IMG_0080 shows about two door widths from the patio corner to the
      // center of the door. The earlier estimated window is in the hidden bay.
      utilityWindow: {x:-6.99,width:1.20,height:1.12,sillAboveFloor:.885},
      utilityDoor: {x:-5.20,z:(634-964)/22.3+.34,width:.90,height:2.04,
        normal:[0,0,-1],axis:'x',landingDepth:.50,stepDepth:.32},
    },
  },
  garage: {
    ...boxFromPixels(110, 331, 278, 490),
    wallY: 0.22, wallHeight: 2.45, eaveY: 2.85, ridgeY: 4.28,
    wallInset: 0.25,
    // East-facing pedestrian entrance near the south corner, IMG_0096.
    sideDoor:{x:fromPixel(278,490)[0]-.25,z:fromPixel(278,490)[1]-.25-.94,
      width:.86,height:2.04,axis:'z',normal:[1,0,0],landingDepth:.92,stepDepth:.60},
  },
  driveway: {
    points: [
      [-12.1, 12.65], [-7.95, 12.65], [-8.48, 10.31], [-8.48, -17.05],
      [-4.35, -17.05], [-4.35, -21.5], [-11.65, -21.5], [-11.65, 10.31]
    ],
    laneWidth: 3.17,
  },
  walkway: {
    width: 1.02,
    points: [[1.35, -0.75], [1.35, 0.55], [0.95, 2.2], [0.1, 4.2], [0.15, 6.4], [0.8, 8.2], [0.8, 10.31], [0.8, 12.65]],
  },
  // Jared specifies exact visible heights of five feet in 1981 and nine feet
  // in 1987. Crowns enlarge proportionally around the unchanged root.
  sapling: { x: -5.65, z: 4.75, height: 2.7432, crownWidth: 1.80, earlyHeight: 1.524, earlyCrownWidth: 1.04 },
  // IMG_0354 and Jared's correction put all three mature pines on the family's
  // east front lawn in 1981. The cropped tops and absolute sizes are estimates.
  frontPines1981: [
    {id:'front-pine-west-1981',x:3.25,z:4.75,height:11.0,crownRadius:2.30,trunkRadius:.17,variation:0},
    {id:'front-pine-center-1981',x:6.10,z:5.90,height:12.8,crownRadius:2.60,trunkRadius:.28,variation:1},
    {id:'front-pine-east-1981',x:7.25,z:3.70,height:11.7,crownRadius:1.80,trunkRadius:.16,variation:2},
  ],
  // Restore the fuller leafy bushes Jared preferred before the pointed sprays.
  shrubs: { height: 0.98, width: 0.98, depth: 0.86 },
  bounds: { x0: -180, x1: 78, z0: -49, z1: 72 },
};

const insidePolygon=(x,z,points)=>{
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++)if((points[i][1]>z)!==(points[j][1]>z)&&x<(points[j][0]-points[i][0])*(z-points[i][1])/(points[j][1]-points[i][1])+points[i][0])inside=!inside;
  return inside;
};

export function surfaceHeight(x, z) {
  const g = site.garage;
  if (x > g.x0 + .25 && x < g.x1 - .25 && z > g.z0 + .25 && z < g.z1 - .25) return g.wallY;
  const side=g.sideDoor;
  if(Math.abs(z-side.z)<side.width/2+.10 && x>=side.x){
    if(x<=side.x+side.landingDepth)return g.wallY;
    if(x<=side.x+side.landingDepth+side.stepDepth)return (g.wallY+site.yardHeight+.018)/2;
  }
  const h = site.house;
  const inMain=x>h.main.x0+h.wallInset&&x<h.main.x1-h.wallInset&&z>h.main.z0+h.wallInset&&z<=h.main.z1-h.porchDepth;
  const inWing=[h.westWing,h.eastWing].some(b=>x>b.x0+h.wallInset&&x<b.x1-h.wallInset&&z>b.z0+h.wallInset&&z<h.main.z0+h.wallInset+.15);
  if(inMain||inWing)return h.wallY+.035;
  for(const door of [h.exteriorOpenings.kitchenDoor,h.exteriorOpenings.utilityDoor]){
    const dx=x-door.x,dz=z-door.z,n=door.normal;
    const outward=dx*n[0]+dz*n[2],across=dx*n[2]-dz*n[0];
    if(Math.abs(across)<door.width/2+.11){
      if(outward>=-.20&&outward<=door.landingDepth)return h.wallY+.035;
      if(outward>door.landingDepth&&outward<=door.landingDepth+door.stepDepth)
        return (site.yardHeight+.018+h.wallY+.035)/2;
    }
  }
  if (x > h.main.x0 + .34 && x < h.main.x1 - .34 && z > h.main.z1 - h.porchDepth && z < h.main.z1 - .20) return h.wallY + .035;
  if (Math.abs(x - h.frontDoorX) < .84 && z >= -.27 && z <= .21) return h.wallY;
  if (Math.abs(x - h.frontDoorX) < .89 && z > .21 && z < .58) return h.wallY * .60;
  const context=site.neighborhood,junction=context?.junction;
  if(context?.junctionPaving.some(p=>insidePolygon(x,z,p)))return site.roadY;
  if (z >= site.street.z0 && z <= site.street.z1) return site.roadY;
  const sidewalkRuns=!junction||Math.abs(x-junction.x)>=junction.width/2+2.34;
  if (sidewalkRuns&&z >= site.sidewalk.z0 && z <= site.sidewalk.z1) return site.yardHeight + .024;
  if(context&&sidewalkRuns&&z>=context.oppositeSidewalk.z0&&z<=context.oppositeSidewalk.z1)return site.yardHeight+.024;
  if(junction){
    const dx=Math.abs(x-junction.x),inner=junction.width/2+2.34;
    if(dx>=inner&&dx<=inner+1.07&&z>=junction.z0&&z<=junction.z1)return site.yardHeight+.024;
  }
  for(const paving of context?.paving||[])if(insidePolygon(x,z,paving.points)){
    if(paving.type==='walkway')return site.yardHeight+.018;
    const t=Math.max(0,Math.min(1,(z-paving.curbZ)/(paving.walkRoadEdge-paving.curbZ)));
    return .008+(site.yardHeight+.018-.008)*t;
  }
  if (z > site.sidewalk.z1 && z < site.street.z0) {
    let inDrive = false;
    const p = site.driveway.points;
    for (let i=0,j=p.length-1;i<p.length;j=i++) {
      if ((p[i][1]>z)!==(p[j][1]>z) && x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0]) inDrive=!inDrive;
    }
    if (inDrive || Math.abs(x-.8)<site.walkway.width/2) {
      return .008 + (site.yardHeight+.018-.008)*(site.street.z0-z)/(site.street.z0-site.sidewalk.z1);
    }
  }
  return site.yardHeight;
}
