import {buildHouseholdProducts} from './household-products.js';
import {buildLivingRoom} from './living-room.js';
import {buildDiningRoomShell} from './dining-room-shell.js';
import {buildEntranceDesk} from './entrance-desk.js';
import {buildChildhoodDisplays} from './childhood-displays.js';
import {buildMothersOffice} from './mothers-office.js';
import {buildOfficeWorldBookShelf} from './office-world-book-shelf.js';
import {buildDisneyVHSBox} from './disney-vhs-box.js';
import {buildFamilyMediaKeepsakes} from './family-media-keepsakes.js';
import {buildParentsBedroom} from './parents-bedroom.js';
import {buildBathrooms} from './bathroom-fixtures.js';
import {buildKitchenUtility} from './kitchen-utility.js';
import {buildBreakfastNookShell} from './breakfast-nook-shell.js';
import {buildBreakfastHighchair} from './breakfast-highchair.js';
import {buildMagneticSpellingBoard} from './magnetic-spelling-board.js';
import {buildTablesStorage} from './tables-storage.js';
import {buildRememberedInterior} from './remembered-interior.js';
import {buildChildhoodBedroom} from './childhood-bedroom.js';
import {buildBedroomRacingSet} from './bedroom-racing-set.js';
import {buildChildhoodCrib} from './childhood-crib.js';
import {buildChildhoodChangingTable} from './childhood-changing-table.js';
import {buildBabyPhotoProps} from './baby-photo-props.js';
import {buildBabyPlayroomToys} from './baby-playroom-toys.js';
import {buildFamilyRoomCrib} from './family-room-crib.js';
import {buildChildhoodKeepsakes} from './childhood-keepsakes.js';
import {buildCharacterSlippers} from './child-character-slippers.js';
import {buildHobbyHorse} from './child-hobby-horse.js';
import {buildChildBackpackSailboat} from './child-backpack-sailboat.js';
import {buildCraftShelf} from './closet-craft-shelf.js';
import {buildChildPlayDoh} from './child-play-doh.js';
import {buildLivingWoodenCity} from './living-wooden-city.js';
import {buildLivingReadingBooks} from './living-reading-books.js';
import {buildChildhoodPersonalItems} from './childhood-personal-items.js';
import {buildChildhoodWardrobe} from './childhood-wardrobe.js';
import {buildClosetToyShelf} from './closet-toy-shelf.js';
import {buildTVRoomFurniture} from './tv-room-furniture.js';
import {buildTVRoomCorner} from './tv-room-corner.js';
import {tvRoomLayout} from './tv-room-layout.js';
import {buildTVRoomShell} from './tv-room-shell.js';
import {buildFrontRoomCurtains} from './front-room-curtains.js';
import {airplaneArtwork} from './bedroom-photo-assets.js';
import {pointInPolygon} from './floorplan.js';

export const furnishingRoomSummaries={
  entry:'The desk and stool face the living room. Two partridge paintings flank the arched mirror. A white porcelain centaur carries a fruit basket, with a small companion seated on its back, beside a crystal bowl of incense.',
  linen:'Six-panel hall closet opposite the front doors. Use Space or Interact at the knob to open it.',
  'hall-bath':'White tiled tub and shower with the photographed ceramic soap holder, orange bath cup and turquoise pouring cup, toilet, and a tube of Crest by the sink.',
  ensuite:'South wall mirror, light blue tiled counter, floral picture and plant. Use Interact by the sink to pull out the wicker stool.',
  kitchen:'Open the refrigerator for the mustard and ketchup. A long blue-tiled peninsula and matching overhead cupboards separate the cooking area from the breakfast nook. A blue-and-white china buffet and trailing plant stand in the northwest corner. A little light wood table and two matching chairs sit against the paneled wall to the left of the backyard door, with books and a pencil cup on top. The taped metal board above the little table spells LEARNING TO SPELL in colorful magnetic letters. Lower wood paneling and pale upper paint surround the nook, and the backyard door has a wood interior with a lower X and pale brass knob. The rectangular breakfast table keeps the same position in both years, with different tabletop belongings. Blue tiles cover the countertops and backsplash. A double sink, four-burner cooktop, diagonal microwave and separate wall oven complete the kitchen.',
  utility:'Maytag washer and dryer along the west wall beneath the open laundry cabinet with Tide, Clorox, Windex, Formula 409 and Pine-Sol. A brown sewing machine sits in the northeast corner, with a football on the shelf above. The cylindrical water heater stands in the southeast corner. The Big City Four poster remains on the south partition.',
  dining:'Tan walls and a white chair rail surround the oval mahogany table and six tucked-in carved chairs. The Bible and Science and Health by Mary Baker Eddy lie on the dining table. A little curved wooden table with a decanter and A Spell for Chameleon stands in the northeast corner, opposite the Lincoln desk across the short divider. The north doorway leads into the kitchen.',
  living:'A carving, two books and a lamp stand on the chest just inside the hall. Follow the green chair and silver service to the mirrored dresser and separate round cabinet with the hatching bird. The Lincoln desk stands beside the dining-room divider. A gold-framed painting hangs above the light green sofa with its carved wooden crest.',
  family:'Light blue sofa with pink pillows, remotes and magazine rack. Three childhood pictures hang above the sofa, with a framed watercolor in the center. Two apricot chairs flank the television, with a McIntosh speaker at each end. A little wooden box beside the TV holds ten Disney VHS tapes, with Pinocchio and The NeverEnding Story in their boxes lying face-up next to it. The March 1987 National Geographic lies on the center table. The Yamaha record player sits in the middle of the oak cupboard, with books at either side. The green chair and telephone are by the kitchen.',
  child:'A little Mickey Mouse sits on the yellow bed beneath the bulletin board. Ernie and Bert slippers sit beside the bed, and a pale hobby horse on a wooden pole leans near the north wall. The navy Astros cap is on the north desk, along with Pinocchio, the Kachina and the soldier lamp. The airplane needlepoint is centered on the wall beside the south window, and Sillundee and Killundee swim in a stemmed glass bowl with red gravel and green seaweed on the small table beside the south window. Across the room, Grandpa’s barn sits on top of the red shelves. A black backpack and a blue-and-red toy sailboat with a white sail and yellow mast rest nearby.',
  'child-closet':'The closet starts open. Use Next outfit to move the rail, or Space or Interact beside a door pull to close or reopen the doors. The rail holds the hand-painted T-shirt, mirrored RESER shirt, striped bicycle polo, patterned sweater and taekwondo uniform. Look below the outfits for the comics, board games, toy soldiers and Dad’s SMU football cutout. The shelf just above Dad holds Battle Bones, Crayola crayons, Elmer’s glue and Play-Doh. The toy collection is on the upper shelf.',
  'office-closet':'Use Space or Interact to open the folding closet doors from the office.',
  'upper-closet':'Use Space or Interact to open the paneled closet door from the upper hall.',
  master:'An arched mirror, crystal bottles and Russian lacquer box sit above a bow-front dresser. The bed faces a tall chest with the gold-framed ship painting above it. A needlepoint chair sits by the west closet. Use Space or Interact to open it.',
  office:'A family photograph sits on the shelf above the phone. Find the blossom bowl on the third shelf down and the dragon burner on the low case. A matching bookcase to the right of the window holds the cream-and-navy World Book encyclopedias, yearbooks and other books. Press Space or tap Interact to turn the burner. At the corner computer, explore the blue-and-white DOS Hercules thesis directory, or choose Space Invaders.',
};

export const furnishingEraRoomSummaries={
  1981:{
    kitchen:'Open the refrigerator for the mustard and ketchup. A long white peninsula and overhead cupboards separate the kitchen from the breakfast nook. The little dark blue table and two low, square blue stools sit against the paneled wall to the left of the backyard door. A taped metal board above the little table spells LEARNING TO SPELL in colorful magnetic letters. The china buffet stands to the west, beside the main breakfast table with blue placemats and a brass flower vase. Jared’s wooden highchair sits at the east head of the main table, replacing the ordinary chair. Its rounded wooden eating tray holds the silver handled cup, red feeding bowl and small spoon. The blue child tabletop is clear. Lower wood paneling and pale upper paint surround the nook. The backyard door has a wood interior with a lower X and a pale brass knob. Smooth white counters, a plain white backsplash, a double sink and the Quasar microwave complete the kitchen.',
    child:'Cream and wood crib, white woven bassinet, dark changing dresser on the west wall with a pale pad and pink-lidded powder tub, hanging rainbow mobile, blue soldier lamp on a pale side cabinet, yellow drummer lamp and navy Astros cap on the drawer chest, rocking chair, low wooden table on colored bins and a Fisher-Price school bus box on the chest, red curtains, airplane needlepoint and a south-window table with Sillundee and Killundee in a stemmed glass bowl with red gravel and green seaweed.',
    family:'Blue ribbed sofa with fish and green-and-yellow needlepoint pillows, two striped wooden chairs flanking the TV and a third on the east wall, six-sided wood table with the large brass urn lamp, natural wooden crib with blue bedding and a star/cloud mobile, cream and brown rug, oak bookcase with LPs and a centered Yamaha turntable, July 1981 National Geographic on the center table, cream wheeled baby walker, polished wooden rocking horse, colorful donut rings on a red stacking cone, and the TV’s five-second family-photo slideshow.',
    'child-closet':'Closet rail, drawer storage, low wooden shelf, and an empty upper display shelf with a white backing.',
  },
  1987:{child:furnishingRoomSummaries.child,'child-closet':furnishingRoomSummaries['child-closet'],
    living:furnishingRoomSummaries.living+' A wooden city with buildings, bridges and a little train sits on the center coffee table.'},
};

export function buildFurnishings(THREE,site,plan,assets={}){
  const bedroom=buildChildhoodBedroom(THREE,site,plan,{airplaneAspect:airplaneArtwork.width/airplaneArtwork.height,...assets});
  const nursery=buildChildhoodChangingTable(THREE,site,plan);
  const babyProps=buildBabyPhotoProps(THREE,site,plan);
  const parts=[buildLivingRoom(THREE,plan,assets),buildDiningRoomShell(THREE,site,plan),buildEntranceDesk(THREE,plan,assets),buildChildhoodDisplays(THREE,site,plan,assets),buildParentsBedroom(THREE,site,plan,assets),buildBathrooms(THREE,site,plan,assets),buildKitchenUtility(THREE,site,plan,assets),buildTablesStorage(THREE,site,plan,assets),buildMothersOffice(THREE,site,plan,assets),buildRememberedInterior(THREE,site,plan,{...assets,childTableHeight:bedroom.anchors.table.topY}),bedroom,buildBedroomRacingSet(THREE,site,plan,bedroom.anchors),buildChildhoodCrib(THREE,site,plan,bedroom.anchors),nursery,babyProps,buildBabyPlayroomToys(THREE,site,plan),buildFamilyRoomCrib(THREE,site,plan),buildChildhoodKeepsakes(THREE,site,plan,{...bedroom.anchors,nursery:nursery.anchors}),buildChildhoodWardrobe(THREE,site,plan,assets),buildClosetToyShelf(THREE,site,plan,assets),buildTVRoomFurniture(THREE,site,plan,assets),buildTVRoomCorner(THREE,site,plan,{layout:tvRoomLayout.corner}),buildTVRoomShell(THREE,site,plan,assets),buildFrontRoomCurtains(THREE,site,plan)];
  const board=buildMagneticSpellingBoard(THREE,plan,{spellingBoardTexture:assets.spellingBoardTexture});
  parts.push(buildBreakfastNookShell(THREE,site,plan),buildBreakfastHighchair(THREE,plan),board);
  parts.push(
    buildCharacterSlippers(THREE,plan,{x:bedroom.anchors.bed.x-bedroom.anchors.bed.width/2-.29,z:bedroom.anchors.bed.z+.03}),
    buildHobbyHorse(THREE,plan,{x:bedroom.anchors.bed.x+.18,z:bedroom.anchors.bed.z-bedroom.anchors.bed.depth/2-.46}),
    buildChildBackpackSailboat(THREE,plan,{
      backpack:{x:2.60,z:-4.22,yaw:Math.PI/2,bottom:.006,supportId:'child-photo-carpet'},
      sailboat:{x:3.12,z:-3.63,yaw:0,bottom:.006,supportId:'child-photo-carpet'}
    })
  );
  const coffeeTable=parts.flatMap(part=>part.items).find(item=>item.id==='living-coffee-table');
  parts.push(buildLivingWoodenCity(THREE,plan,{support:coffeeTable}));
  const diningTable=parts.flatMap(part=>part.items).find(item=>item.id==='dining-table');
  parts.push(buildLivingReadingBooks(THREE,plan,{support:diningTable}));
  parts.push(buildOfficeWorldBookShelf(THREE,plan));
  parts.push(buildDisneyVHSBox(THREE,plan,assets));
  parts.push(buildCraftShelf(THREE,plan,assets));
  const existingItems=parts.flatMap(part=>part.items);
  parts.push(buildChildPlayDoh(THREE,plan,{
    support:existingItems.find(item=>item.id==='child-closet-craft-shelf'),
    playDohTexture:assets.playDohTexture,
  }));
  parts.push(buildFamilyMediaKeepsakes(THREE,plan,assets,{
    decanterTable:existingItems.find(item=>item.id==='dining-decanter-table'),
    decanter:existingItems.find(item=>item.id==='dining-corner-decanter'),
  }));
  parts.push(buildChildhoodPersonalItems(THREE,site,plan,bedroom.anchors,parts.flatMap(part=>part.items)));
  parts.push(buildHouseholdProducts(THREE,site,plan,assets));
  const group=new THREE.Group();group.name='Remembered interior furnishings';
  group.add(...parts.map(part=>part.group));
  const items=parts.flatMap(part=>part.items),colliders=parts.flatMap(part=>part.colliders);
  const seen=new Set();for(const item of items){if(seen.has(item.id))throw new Error(`Duplicate furnishing ${item.id}`);seen.add(item.id);}
  let currentYear=1987,visible=true,cutaway=false;
  function applyCutaway(){for(const part of parts)part.setCutaway?.(cutaway);}
  function setEra(year){
    if(![1981,1987,2026].includes(year))throw new Error('Choose the 1981 or 1987 furnishing era, or 2026.');
    for(const part of parts)part.setEra?.(year);
    currentYear=year;group.userData.currentYear=year;group.visible=visible&&year!==2026;applyCutaway();return currentYear;
  }
  function setVisible(on){
    visible=Boolean(on);group.visible=visible&&currentYear!==2026;
    for(const part of parts)part.setVisible?.(visible);
    applyCutaway();
  }
  function setCutaway(on){cutaway=Boolean(on);applyCutaway();}
  const getRoomSummary=roomId=>currentYear===2026?'The room is empty in 2026. The childhood furniture and belongings are gone.':furnishingEraRoomSummaries[currentYear]?.[roomId]??furnishingRoomSummaries[roomId]??'';
  group.userData={itemCount:items.length,currentYear,source:'Jared’s layout and family photographs',note:'The sketch establishes room relationships; family photographs refine the child bedroom, closet clothes, hall bath, TV-room furniture and paneling, kitchen counter finishes, and front living/dining curtains. Some dimensions, positions and era-specific appearances remain estimates.'};
  const animatedParts=parts.filter(part=>typeof part.update==='function');
  function update(dt){if(currentYear!==2026&&visible)for(const part of animatedParts)part.update(dt);}
  return {group,items,colliders,setGreeting:board.setGreeting,bedroomAnchors:bedroom.anchors,interactives:parts.flatMap(part=>part.interactives||[]),notes:parts.flatMap(part=>part.notes||[]),setEra,getEra:()=>currentYear,getRoomSummary,setCutaway,setVisible,update};
}

// A table can occupy a room's old label center. Enter-room controls therefore
// choose a nearby free floor position instead of spawning inside furniture.
export function findRoomWalkPoint(room,colliders,floorY,radius=.22){
  if(!room)return null;
  const preferred=room.walkPoint||room.label;
  const active=colliders.filter(c=>c.enabled!==false&&(c.maxY??Infinity)>floorY+.06&&(c.minY??-Infinity)<floorY+1.85);
  const free=(x,z)=>pointInPolygon(x,z,room.polygon)&&!active.some(c=>x>c.minX-radius&&x<c.maxX+radius&&z>c.minZ-radius&&z<c.maxZ+radius);
  if(free(...preferred))return [...preferred];
  const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);
  let best=null,distance=Infinity;
  for(let x=Math.min(...xs)+radius+.015;x<Math.max(...xs)-radius;x+=.06){
    for(let z=Math.min(...zs)+radius+.015;z<Math.max(...zs)-radius;z+=.06){
      const d=(x-preferred[0])**2+(z-preferred[1])**2;
      if(d<distance&&free(x,z)){distance=d;best=[x,z];}
    }
  }
  return best;
}
