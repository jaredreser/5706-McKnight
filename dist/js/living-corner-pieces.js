/* The two remembered pieces stand on opposite faces of the short room divider.
 * Jared supplies their names and positions. IMG_0270 and IMG_0271 correct
 * the Lincoln desk to a tall walnut secretary with a closed fall-front.
 * livingWorkshop builds these local details in millimetres.
 */
import {buildRoundCabinet} from './living-furniture.js';

export function buildFrontCornerPieces(w,plan){
  const {part,box,pad,panel,lathe,ball,tube,ring,material,wood,edge,dark,shadow,gold,T}=w;
  const divider=plan.frontRoomLayout.dividerX,wallHalf=plan.wallThickness/2;
  const cornerZ=plan.frontRoomLayout.northZ+.67;
  // The desk's back meets the living face of the divider. Its writing side
  // faces east into the room; the long dimension follows the north-south wall.
  const deskEnlargement=1.4,deskDepth=.3906*deskEnlargement;
  const deskPlace=[divider+wallHalf+deskDepth/2+.0147,cornerZ,Math.PI/2];
  const desk=part('lincoln-desk','Lincoln secretary desk',deskPlace,[826*deskEnlargement,390.6*deskEnlargement,1190*deskEnlargement],null,{
    sourcePhoto:'IMG_0270.jpeg',sourcePhotos:['IMG_0270.jpeg','IMG_0271.jpeg'],source:'Jared’s corrected photographs and confirmed room placement',
    category:'furniture',symbol:'desk',collide:true,confirmedPlacement:true,
    notes:'The corrected front and oblique photographs show a tall warm reddish walnut secretary: broad cornice, upper drawer with keyhole, large recessed fall-front with a hanging tassel, projecting writing shelf, one lower drawer with two wood knobs, and tall angular legs with turned collars and feet. Jared requests a uniform 40% enlargement from the previous reduced version, giving an estimated 1.1564 by .54684 m footprint and 1.666 m height. The back remains clear of the living-room divider; concealed joinery remains estimated.'
  });
  desk.scale.setScalar(.0007*deskEnlargement);
  const deskWood=material('Lincoln secretary warm reddish walnut',0x70452e,{wood:true,roughness:.38});
  const deskPanel=material('Lincoln secretary softly polished walnut panels',0x784a31,{wood:true,roughness:.34});
  const deskEdge=material('Lincoln secretary shaped walnut edges',0x865638,{wood:true,roughness:.36});
  const deskRecess=material('Lincoln secretary narrow dark joinery',0x44281d,{wood:true,roughness:.47});
  const tarnished=material('Lincoln secretary old brass keyhole',0x75603d,{metalness:.48,roughness:.52,wood:false});
  const tassel=material('Lincoln secretary gray olive tassel',0x777e72,{roughness:1,wood:false});
  const tasselLight=material('Lincoln secretary tassel thread highlights',0x93978a,{roughness:1,wood:false});
  // The long rectangular shafts have chamfered corners. Only their collars
  // and rounded feet are turned, matching the clearly visible front legs.
  const legShape=new T.Shape();
  legShape.moveTo(-27,102);legShape.lineTo(27,102);legShape.lineTo(39,132);
  legShape.lineTo(44,480);legShape.lineTo(31,516);legShape.lineTo(-31,516);
  legShape.lineTo(-44,480);legShape.lineTo(-39,132);legShape.closePath();
  for(const x of [-500,500])for(const z of [-199,199]){
    panel(desk,'Lincoln secretary tall chamfered leg shaft',deskWood,legShape,x,0,z-29,58,5);
    lathe(desk,'Lincoln secretary rounded turned foot',deskWood,x,0,z,
      [[0,0],[15,0],[25,10],[28,27],[25,44],[18,59],[19,75],[25,91],[26,108]],16);
    lathe(desk,'Lincoln secretary turned upper leg collar',deskEdge,x,0,z,
      [[29,506],[34,519],[35,533],[29,543],[29,552],[37,558],[38,573],[31,585],[30,599],[34,610]],18);
    box(desk,'Lincoln secretary square leg shoulder',80,88,80,x,628,z,deskWood);
  }
  // One full-width drawer below the working ledge, with the two wood pulls
  // well forward of its face and ample open space beneath the desk.
  box(desk,'Lincoln secretary lower drawer body',1088,164,470,0,702,-2,deskWood);
  box(desk,'Lincoln secretary lower drawer dark inset',1076,137,10,0,703,237,deskRecess);
  pad(desk,'Lincoln secretary lower drawer broad front',deskPanel,0,705,247,1038,113,17,4,3);
  for(const x of [-372,372]){
    const knob=lathe(desk,'Lincoln secretary lower drawer round wood knob',deskWood,x,705,258,
      [[0,0],[12,0],[13,8],[23,13],[26,20],[24,28],[13,33],[0,34]],16);
    knob.rotation.x=Math.PI/2;
  }
  pad(desk,'Lincoln secretary broad projecting writing ledge',deskPanel,0,800,0,1180,30,550,4,3);
  box(desk,'Lincoln secretary writing ledge fine front lip',1162,13,17,0,789,270,deskEdge);
  for(const x of [-580,580]){
    const end=lathe(desk,'Lincoln secretary writing ledge rounded end',deskRecess,x,794,271,
      [[0,0],[8,0],[10,4],[9,10],[0,12]],12);
    end.rotation.x=Math.PI/2;
  }
  // The narrow upper case occupies the back half of the writing surface.
  // Its large closed door reads as a single wood panel rather than shelves.
  box(desk,'Lincoln secretary upper case back',1100,854,22,0,1242,-244,deskWood);
  for(const x of [-538,538])box(desk,'Lincoln secretary upper case side',32,854,242,x,1242,-118,deskWood);
  box(desk,'Lincoln secretary upper case bottom',1044,32,242,0,831,-118,deskWood);
  box(desk,'Lincoln secretary upper drawer dark joint',1090,196,17,0,1557,6,deskRecess);
  pad(desk,'Lincoln secretary single upper drawer',deskPanel,0,1558,18,1078,182,24,3,3);
  box(desk,'Lincoln secretary upper drawer lower bead shadow',1132,8,260,0,1453,-105,deskRecess);
  for(const y of [1458,1443])pad(desk,'Lincoln secretary paired horizontal rounded molding',deskEdge,0,y,-105,1148,12,274,5,3);
  box(desk,'Lincoln secretary fall-front deep inset reveal',1091,586,18,0,1139,7,deskRecess);
  // Broad stiles and rails surround the slightly recessed center board.
  for(const x of [-499,499])box(desk,'Lincoln secretary fall-front broad side stile',93,569,28,x,1139,23,deskWood);
  for(const y of [886,1392])box(desk,'Lincoln secretary fall-front horizontal rail',905,63,28,0,y,23,deskWood);
  box(desk,'Lincoln secretary fall-front recessed central panel',905,444,20,0,1139,12,deskPanel);
  for(const x of [-456,456])box(desk,'Lincoln secretary inset panel thin inner bead',9,452,13,x,1139,23,deskEdge);
  for(const y of [912,1366])box(desk,'Lincoln secretary inset panel horizontal inner bead',914,8,13,0,y,23,deskEdge);
  for(const x of [-335,335]){
    box(desk,'Lincoln secretary fall-front brass hinge',54,10,24,x,836,30,tarnished);
    tube(desk,'Lincoln secretary hinge pin',tarnished,[[x-27,841,43],[x+27,841,43]],3.2,4);
  }
  pad(desk,'Lincoln secretary upper cornice lower bead',deskEdge,0,1666,-109,1154,19,281,5,3);
  pad(desk,'Lincoln secretary broad rounded cornice',deskPanel,0,1688,-109,1180,24,300,9,4);
  // Two small keyholes and the original soft gray-green hanging tassel are
  // visible details from the corrected close-up, not added desk ornaments.
  function keyhole(y){
    const escutcheon=new T.Shape();
    escutcheon.moveTo(-12,-16);escutcheon.lineTo(-18,-8);escutcheon.lineTo(-15,11);
    escutcheon.quadraticCurveTo(0,29,15,11);escutcheon.lineTo(18,-8);escutcheon.lineTo(12,-16);escutcheon.closePath();
    panel(desk,'Lincoln secretary small brass keyhole surround',tarnished,escutcheon,0,y,34,2,1);
    ball(desk,'Lincoln secretary round keyhole opening',deskRecess,0,y+6,38,5,6,1.2,10);
    box(desk,'Lincoln secretary narrow keyhole stem',5,15,2.5,0,y-5,38,deskRecess);
  }
  keyhole(1505);keyhole(1392);
  tube(desk,'Lincoln secretary old key and tassel tie',tarnished,[[1,1395,39],[8,1404,48],[17,1408,49],[22,1403,48]],3.1,9);
  tube(desk,'Lincoln secretary hanging tassel cord',tassel,[[-1,1395,47],[-12,1379,51],[-13,1346,53],[-10,1314,56],[-9,1285,56]],2.2,14);
  lathe(desk,'Lincoln secretary woven tassel neck',tasselLight,-9,0,56,
    [[4,1246],[11,1250],[10,1262],[7,1268],[7,1281],[4,1285]],14);
  lathe(desk,'Lincoln secretary tapered tassel fringe',tassel,-9,0,56,
    [[19,1150],[17,1185],[11,1230],[10,1250]],18);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,cs=Math.cos(a),sn=Math.sin(a);
    tube(desk,'Lincoln secretary individual tassel thread',i%3===0?tasselLight:tassel,
      [[-9+cs*10,1250,56+sn*10],[-9+cs*12,1216,56+sn*12],[-9+cs*18,1153+(i%3)*3,56+sn*18]],.85,7,false,4);
  }

  // The small table stands directly across the divider, to the right of the
  // kitchen doorway when looking north. Its compact diameter leaves that
  // doorway and the route around the divider open for the full avatar.
  const tablePlace=[divider-wallHalf-.29,cornerZ,-Math.PI/2];
  const tableTop=.72*(765.4/765);
  buildRoundCabinet(w,tablePlace,{
    id:'decanter-table',recordId:'dining-decanter-table',name:'Small rounded wood table for the decanter',roomId:'dining',
    horizontalScale:520/610,verticalScale:720/765,
    // Override the default living-room prefix to identify its actual room.
    sourcePhoto:'IMG_0186(2).jpeg',sourcePhotos:['IMG_0186(2).jpeg'],confirmedPlacement:true,
    notes:'Jared places the little decanter table in the northeast corner of the dining room, opposite the Lincoln desk across the dividing wall. The rounded top, curved wood panels and low feet use the supplied IMG_0186 cabinet form at an estimated 0.52 m diameter and 0.72 m height. This is a separate piece from the bird cabinet in the living room.'
  });
  // A separate item records a real supporting surface and keeps the crystal
  // nonblocking. Its cut-glass shape reuses the dresser decanter vocabulary.
  const decanter=part('dining-decanter','Crystal decanter on the dining corner table',
    [tablePlace[0],tablePlace[1],0,tableTop*1000],[130,130,288],null,{
      id:'dining-corner-decanter',roomId:'dining',sourcePhoto:null,sourcePhotos:[],
      source:'Jared’s recollection',supportId:'dining-decanter-table',confirmedPlacement:true,
      notes:'The decanter belongs on this little table according to Jared. The faceted glass body and stopper are an interpretation; the supplied close-up does not resolve the decanter itself.'
    });
  const glass=material('Dining corner cut crystal',0xd2e5e3,{flatShading:true,metalness:.08,roughness:.08,
    transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide,wood:false});
  const clear=material('Dining decanter clear glass edges',0xf2f7fb,{metalness:.12,roughness:.11,
    transparent:true,opacity:.65,depthWrite:false,wood:false});
  lathe(decanter,'Dining decanter faceted body',glass,0,0,0,
    [[0,0],[44,0],[55,11],[59,104],[53,136],[24,168],[18,197],[23,209],[21,215],[14,214],[11,185]],14).castShadow=false;
  ring(decanter,'Dining decanter crystal rim',clear,0,212,0,21,2).rotation.x=Math.PI/2;
  lathe(decanter,'Dining decanter stopper plug',glass,0,0,0,[[14,192],[14,231]],10);
  ball(decanter,'Dining decanter crystal stopper',clear,0,252,0,34,36,34,10).castShadow=false;
  return {deskPlace,tablePlace,tableTop};
}
