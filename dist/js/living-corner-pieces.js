/* The two remembered pieces stand on opposite faces of the short room divider.
 * Jared supplies their names and positions. The new photograph supports the
 * curved wood cabinet form; the Lincoln desk's unseen joinery is provisional.
 * livingWorkshop builds these local details in millimetres.
 */
import {buildRoundCabinet} from './living-furniture.js';

export function buildFrontCornerPieces(w,plan){
  const {part,box,pad,lathe,ball,tube,ring,material,wood,edge,dark,shadow,gold,T}=w;
  const divider=plan.frontRoomLayout.dividerX,wallHalf=plan.wallThickness/2;
  const cornerZ=plan.frontRoomLayout.northZ+.67;
  // The desk's back meets the living face of the divider. Its writing side
  // faces east into the room; the long dimension follows the north-south wall.
  const deskPlace=[divider+wallHalf+.30,cornerZ,Math.PI/2];
  const desk=part('lincoln-desk','Lincoln desk',deskPlace,[1180,558,792],null,{
    sourcePhoto:null,sourcePhotos:[],source:'Jared’s recollection and corrected room placement',
    category:'furniture',symbol:'desk',collide:true,confirmedPlacement:true,
    notes:'Jared places the Lincoln desk in the northwest corner of the living room, against the living face of the short dividing wall. The walnut writing top, drawers and turned legs are a restrained provisional interpretation because the supplied views do not show this desk clearly. Exact dimensions and joinery remain estimates.'
  });
  for(const x of [-505,505])for(const z of [-201,201]){
    lathe(desk,'Lincoln desk turned walnut leg',dark,x,0,z,
      [[0,0],[23,0],[28,15],[23,34],[25,71],[20,108],[20,519],[31,549],[34,582],[27,617],[28,730],[0,730]],20);
    for(const y of [75,543,594])ring(desk,'Desk leg turned collar',edge,x,y,z,y===75?25:32,3,20).rotation.x=Math.PI/2;
  }
  box(desk,'Lincoln desk rear apron',1058,155,23,0,665,-224,wood);
  for(const x of [-532,532])box(desk,'Lincoln desk side apron',23,155,448,x,665,0,wood);
  box(desk,'Desk drawer recess',1065,125,10,0,676,232,shadow);
  for(const [x,width] of [[-382,287],[0,449],[382,287]]){
    pad(desk,'Lincoln desk framed drawer front',wood,x,677,245,width,116,20,7,4);
    pad(desk,'Desk drawer raised field',edge,x,677,257,width-31,83,5,2,3);
    for(const pullX of (width>400?[-119,119]:[0])){
      ball(desk,'Desk brass pull backplate',gold,x+pullX,678,262,21,12,3,12);
      tube(desk,'Desk brass swing pull',gold,[[x+pullX-14,681,266],[x+pullX-15,671,271],[x+pullX,665,274],
        [x+pullX+15,671,271],[x+pullX+14,681,266]],2.8,10);
    }
  }
  pad(desk,'Lincoln desk lower top molding',dark,0,738,0,1153,22,528,8,4);
  pad(desk,'Lincoln desk polished walnut writing top',wood,0,766,0,1180,48,550,11,5);
  box(desk,'Desk narrow perimeter inlay',1140,.6,510,0,790.3,0,edge);
  box(desk,'Desk inset walnut center',1127,.5,497,0,790.6,0,wood);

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
