/* The two remembered pieces stand on opposite faces of the short room divider.
 * Jared supplies their names and positions. IMG_0071(2) supplies the Lincoln
 * desk's dark long top, scalloped apron and curved legs behind the chairs.
 * livingWorkshop builds these local details in millimetres.
 */
import {buildRoundCabinet} from './living-furniture.js';

export function buildFrontCornerPieces(w,plan){
  const {part,box,pad,panel,lathe,ball,tube,ring,material,wood,edge,dark,shadow,gold,T}=w;
  const divider=plan.frontRoomLayout.dividerX,wallHalf=plan.wallThickness/2;
  const cornerZ=plan.frontRoomLayout.northZ+.67;
  // The desk's back meets the living face of the divider. Its writing side
  // faces east into the room; the long dimension follows the north-south wall.
  const deskPlace=[divider+wallHalf+.30,cornerZ,Math.PI/2];
  const desk=part('lincoln-desk','Lincoln desk',deskPlace,[1180,558,792],null,{
    sourcePhoto:'IMG_0071(2).jpeg',sourcePhotos:['IMG_0071(2).jpeg'],source:'Jared’s supplied photograph and confirmed room placement',
    category:'furniture',symbol:'desk',collide:true,confirmedPlacement:true,
    notes:'Jared places the Lincoln desk in the northwest corner of the living room, against the living face of the short dividing wall. IMG_0071(2) shows a dark polished long top, layered edge, hanging scalloped apron and curved legs behind the chairs. These replace the provisional three-drawer desk and cylindrical turned legs. Its established room position and 1.18 by .558 m footprint are retained; obscured joinery is interpreted.'
  });
  const deskWood=material('Lincoln desk deep reddish mahogany',0x48271d,{wood:true,roughness:.31});
  const deskTop=material('Lincoln desk polished dark mahogany top',0x573225,{wood:true,roughness:.27});
  const deskEdge=material('Lincoln desk carved edge highlights',0x69402d,{wood:true,roughness:.34});
  // The exposed leg at the left of the reference bends at the knee and
  // narrows toward a shaped foot. It is not a stack of turned cylinders.
  const legShape=new T.Shape();
  legShape.moveTo(-30,736);legShape.lineTo(30,736);
  legShape.bezierCurveTo(47,710,51,678,35,645);
  legShape.bezierCurveTo(4,591,-18,540,-12,473);
  legShape.bezierCurveTo(-8,370,0,259,9,154);
  legShape.bezierCurveTo(13,96,37,56,34,22);
  legShape.bezierCurveTo(29,2,-14,-1,-29,13);
  legShape.bezierCurveTo(-40,31,-29,54,-20,76);
  legShape.bezierCurveTo(-8,110,-8,135,-13,176);
  legShape.bezierCurveTo(-32,316,-43,461,-44,535);
  legShape.bezierCurveTo(-44,599,-54,650,-38,693);
  legShape.lineTo(-30,736);legShape.closePath();
  for(const side of [-1,1])for(const z of [-201,201]){
    const leg=panel(desk,'Lincoln desk curved mahogany leg',deskWood,legShape,side*502,0,z-28,56,3);
    leg.scale.x=side;
    tube(desk,'Lincoln desk carved knee curl',deskEdge,
      [[side*513,710,z+31],[side*531,687,z+32],[side*526,664,z+32],[side*513,657,z+32],[side*509,670,z+32]],3.2,14);
  }
  const apron=new T.Shape();
  apron.moveTo(-548,738);apron.lineTo(548,738);apron.lineTo(548,687);
  apron.bezierCurveTo(548,665,527,645,505,653);
  apron.bezierCurveTo(488,627,467,632,447,655);
  apron.bezierCurveTo(422,678,365,679,331,669);
  apron.bezierCurveTo(295,650,267,655,240,669);
  apron.bezierCurveTo(184,685,100,679,68,661);
  apron.bezierCurveTo(48,644,23,638,0,636);
  apron.bezierCurveTo(-23,638,-48,644,-68,661);
  apron.bezierCurveTo(-100,679,-184,685,-240,669);
  apron.bezierCurveTo(-267,655,-295,650,-331,669);
  apron.bezierCurveTo(-365,679,-422,678,-447,655);
  apron.bezierCurveTo(-467,632,-488,627,-505,653);
  apron.bezierCurveTo(-527,645,-548,665,-548,687);apron.closePath();
  for(const z of [-249,231])panel(desk,'Lincoln desk broad scalloped apron',deskWood,apron,0,0,z,18,2);
  for(const side of [-1,1]){
    const end=panel(desk,'Lincoln desk shaped end apron',deskWood,apron,side*524,0,0,18,2);
    end.scale.x=.40;end.rotation.y=side*Math.PI/2;
  }
  for(const side of [-1,1])tube(desk,'Lincoln desk subtle center apron carving',deskEdge,
    [[0,655,252],[side*22,665,252],[side*44,687,252],[side*27,700,252],[side*12,688,252]],3.8,15);
  pad(desk,'Lincoln desk layered lower top molding',deskWood,0,744,0,1153,18,528,7,4);
  pad(desk,'Lincoln desk polished long top',deskTop,0,772,0,1180,38,550,9,5);
  box(desk,'Lincoln desk fine dark edge bead',1167,5,539,0,754,0,deskEdge);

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
