import {livingWorkshop} from './living-workshop.js';
import {buildChest,buildClubChair,buildServingTable,buildRoundCabinet} from './living-furniture.js';
import {buildDresser} from './living-dresser.js';
import {buildBird,buildCarriage,buildCrystal} from './living-keepsakes.js';
import {buildFrontCornerPieces} from './living-corner-pieces.js';

export function buildLivingRoom(T,plan,assets={}){
  const w=livingWorkshop(T,plan);
  // Turning from the entrance jamb to the street window, then west toward dining.
  const south=Math.PI;
  buildChest(w,[.181,-2.649,-south/2]);
  buildClubChair(w,[-.628,-2.538,-south+.24]);
  buildServingTable(w,[-1.577,-2.284,south]);
  const dresser=[-2.679,-2.218,south];
  buildDresser(w,dresser,assets);
  buildCrystal(w,dresser);
  buildCarriage(w,w.at(dresser,0,100,904));
  // Separate drum cabinet, just west of the dresser at the dining end.
  const drum=[-3.733,-2.285,0];
  buildRoundCabinet(w,drum);
  buildBird(w,[drum[0],drum[1]-.02,south,765]);
  buildFrontCornerPieces(w,plan);
  return w.kit.finish();
}
