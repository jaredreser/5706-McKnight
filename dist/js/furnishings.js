import {buildBathrooms} from './bathroom-fixtures.js';
import {buildKitchenUtility} from './kitchen-utility.js';
import {buildTablesStorage} from './tables-storage.js';
import {buildRememberedInterior} from './remembered-interior.js';
import {buildChildhoodBedroom} from './childhood-bedroom.js';
import {buildChildhoodKeepsakes} from './childhood-keepsakes.js';
import {buildChildhoodWardrobe} from './childhood-wardrobe.js';
import {buildTVRoomFurniture} from './tv-room-furniture.js';
import {buildTVRoomShell} from './tv-room-shell.js';
import {airplaneArtwork} from './bedroom-photo-assets.js';
import {pointInPolygon} from './floorplan.js';

export const furnishingRoomSummaries={
  'hall-bath':'White tiled tub and shower with the photographed ceramic soap holder, toilet, and sink vanity.',
  ensuite:'Shower, toilet, and sink vanity.',
  kitchen:'Navy tiled counters with light grout, sink, appliances, pantry, breakfast table, and children’s table.',
  utility:'Washer, dryer, water heater, and sewing table.',
  dining:'Oval dining table and chairs.',
  living:'Coffee table, front-wall buffet, and corner armchair.',
  family:'Blue ribbed sofa and fish pillow, striped wooden armchairs, small table, paneled walls with childhood drawings, and the console TV playing a five-second family-photo slideshow.',
  child:'Yellow bed and ribboned bolster, headboard shelves, soldier lamps, stuffed animals, The Time Machine on the low wooden table, rocking chair, red curtains, and airplane needlepoint.',
  'child-closet':'Mirrored RESER shirt, striped bicycle shirt, taekwondo uniform with yin-yang patches, and a comic stack topped by Off on a Comet.',
  master:'Bed with pillows, cover, and wooden headboard.',
  office:'L-shaped desk with CRT computer, keyboard, printer, answering machine, chair, and shelves.',
};

export function buildFurnishings(THREE,site,plan,assets={}){
  const bedroom=buildChildhoodBedroom(THREE,site,plan,{airplaneAspect:airplaneArtwork.width/airplaneArtwork.height,...assets});
  const parts=[buildBathrooms(THREE,site,plan),buildKitchenUtility(THREE,site,plan),buildTablesStorage(THREE,site,plan),buildRememberedInterior(THREE,site,plan,{...assets,childTableHeight:bedroom.anchors.table.topY}),bedroom,buildChildhoodKeepsakes(THREE,site,plan,bedroom.anchors),buildChildhoodWardrobe(THREE,site,plan),buildTVRoomFurniture(THREE,site,plan,assets),buildTVRoomShell(THREE,site,plan,assets)];
  const group=new THREE.Group();group.name='Remembered interior furnishings';
  group.add(...parts.map(part=>part.group));
  const items=parts.flatMap(part=>part.items),colliders=parts.flatMap(part=>part.colliders);
  const seen=new Set();for(const item of items){if(seen.has(item.id))throw new Error(`Duplicate furnishing ${item.id}`);seen.add(item.id);}
  group.userData={itemCount:items.length,source:'Jared’s layout and family photographs',note:'The sketch establishes room relationships; family photographs refine the child bedroom, closet clothes, hall bath, TV-room furniture and paneling, and kitchen counter finishes. Some dimensions and positions remain estimates.'};
  return {group,items,colliders,bedroomAnchors:bedroom.anchors,interactives:parts.flatMap(part=>part.interactives||[]),notes:parts.flatMap(part=>part.notes||[]),setCutaway(on){for(const part of parts)part.setCutaway?.(on);},setVisible(on){group.visible=Boolean(on);for(const c of colliders)c.enabled=Boolean(on);}};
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
