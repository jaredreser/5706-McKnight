/* Jared's requested toy collection, displayed as photographs on two
 * shallow wooden shelves. Shelf placement and toy sizes are working estimates.
 * The requested later Bumblebee remains with the collection in the 1986 view.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {closetToyArtwork} from './closet-toy-assets.js';

export const closetToyShelfLayout=Object.freeze({
  x:4.60,z:-5.325,width:1.88,depth:.33,bottom:1.88,height:.455,cleatHeight:.30,
  boardDepth:.30,boardThickness:.020,lowerTop:1.90,upperTop:2.18,
  photoZ:-5.168,backFaceZ:-5.49,frontEdgeZ:-5.16,
  viewPoint:Object.freeze({x:4.60,z:-4.70}),
});

// Target heights convey the relative toy scales. Width-limited fitting can
// reduce a broad photographed object, but never stretches its source pixels.
// Repeated Granite and Serpentor requests are deliberately one entry each.
export const closetToyEntries=Object.freeze([
  {id:'rancor',label:'Rancor',row:'lower',height:.240,slot:.300,aspect:1.04},
  {id:'wicket',label:'Wicket',row:'lower',height:.065,slot:.120,aspect:.60},
  {id:'tie-pilot',label:'TIE pilot',row:'lower',height:.095,slot:.130,aspect:.55},
  {id:'condor',label:'Condor',row:'lower',height:.105,slot:.280,aspect:2.05},
  {id:'buzz-off',label:'Buzz-Off',row:'lower',height:.140,slot:.220,aspect:.92},
  {id:'hordak',label:'Hordak',row:'lower',height:.140,slot:.200,aspect:.78},
  {id:'he-man',label:'He-Man',row:'lower',height:.140,slot:.200,aspect:.76},
  {id:'battle-armor-skeletor',label:'Battle Armor Skeletor',row:'lower',height:.140,slot:.220,aspect:.82},
  {id:'granite',label:'Granite',row:'upper',height:.120,slot:.180,aspect:.74},
  {id:'batman',label:'Batman',row:'upper',height:.125,slot:.180,aspect:.72},
  {id:'superman',label:'Superman',row:'upper',height:.125,slot:.180,aspect:.65},
  {id:'cy-kill',label:'Cy-Kill',row:'upper',height:.130,slot:.190,aspect:.86},
  {id:'serpentor',label:'Serpentor',row:'upper',height:.130,slot:.260,aspect:1.75},
  {id:'recondo',label:'Recondo',row:'upper',height:.095,slot:.140,aspect:.60},
  {id:'copperhead',label:'Copperhead',row:'upper',height:.095,slot:.140,aspect:.56},
  {id:'twin-twist',label:'Twin Twist',row:'upper',height:.100,slot:.200,aspect:.91},
  {id:'pretender-bumblebee',label:'Pretender Bumblebee',row:'upper',height:.140,slot:.200,aspect:.77},
].map(entry=>Object.freeze(entry)));

export function buildClosetToyShelf(THREE,site,plan,options={}){
  const kit=createFurnishingKit(THREE,plan,'Child closet photographic toy collection');
  const layout=closetToyShelfLayout;
  const wood=kit.material('child closet toy shelf warm oak',0x96734f,{wood:true,roughness:.75});
  const edge=kit.material('child closet toy shelf end grain',0x7b5c3e,{wood:true,roughness:.82});
  const backing=kit.material('child closet photo display warm off-white backing',0xe7e4de,{wood:false,roughness:1});
  const screws=kit.material('child closet toy shelf small steel fixings',0x787b75,{roughness:.50,metalness:.55});
  const shelf=kit.item({id:'child-closet-toy-shelf',name:'Two-tier closet toy display shelf',roomId:'child-closet',
    x:layout.x,z:layout.z,width:layout.width,depth:layout.depth,height:layout.height,bottom:layout.bottom,symbol:'shelf',
    eras:[1982,1986],spatialScope:'overhead-closet-display',supportWall:'office-south',
    supportSurfacesAboveFloor:{lower:layout.lowerTop,upper:layout.upperTop},
    notes:'Two shallow wooden shelves are mounted above the existing clothes and rail. The lower board underside is 1.88 m above the floor, leaving the normal 1.85 m walking body clear. The empty shelf is shared by both years; all 17 requested photographic toys appear together in 1986. The shelf and positions are practical estimates, not details recovered from a family photograph.'});
  for(const [row,top]of [['lower',layout.lowerTop],['upper',layout.upperTop]]){
    kit.box(shelf,`${row} shallow wooden toy shelf`,layout.width,layout.boardThickness,layout.boardDepth,
      0,top-layout.bottom-layout.boardThickness/2,.015,wood);
    kit.box(shelf,`${row} wooden shelf front edge`,layout.width,.014,.004,
      0,top-layout.bottom-.009,.163,edge);
    const backHeight=row==='lower'?.258:.155;
    kit.box(shelf,`${row} warm off-white photographic backboard`,layout.width-.06,backHeight,.008,
      0,top-layout.bottom+backHeight/2,-.131,backing);
  }
  // The rear faces touch the room's actual inside wall at Z -5.49. Cleats
  // connect the two boards without introducing supports at floor level.
  for(const x of [-.86,0,.86]){
    kit.box(shelf,'rear wall-mounted shelf cleat',.045,layout.cleatHeight,.030,x,layout.cleatHeight/2,-.150,wood);
    for(const y of [.038,.252]){
      const screw=kit.cylinder(shelf,'small visible shelf fixing',.0034,.0034,.0018,x,y,-.1339,screws,10);
      screw.rotation.x=Math.PI/2;
    }
  }

  const photoMaterials=new Map(),placement=[];
  function photographMaterial(art,id){
    const texture=art.texture||null,atlas=art.atlas||id,alpha=(art.transparent??art.transparency??false)!==false;
    const key=`${atlas}:${texture?.uuid||'headless'}:${Number(alpha)}`;
    if(photoMaterials.has(key))return photoMaterials.get(key);
    // Clone the kit's cached material so a later headless build cannot clear
    // textures from an existing live scene. Shared source images reuse a batch.
    const mat=kit.material(`closet toy photographs ${atlas}`,0xffffff,{wood:false,roughness:1,
      metalness:0,side:THREE.DoubleSide,transparent:alpha,alphaTest:alpha?.15:0,depthWrite:true}).clone();
    mat.name=`closet toy photographs ${atlas}`;
    mat.map=texture;mat.color.setHex(texture?0xffffff:0xe7e0d3);
    mat.userData={...mat.userData,role:'closet-toy-photograph',atlas,alphaCutout:alpha};
    mat.needsUpdate=true;photoMaterials.set(key,mat);return mat;
  }
  function sourceAspect(art,fallback){
    if(Number.isFinite(art.aspect)&&art.aspect>0)return art.aspect;
    if(Number.isFinite(art.width)&&Number.isFinite(art.height)&&art.width>0&&art.height>0)return art.width/art.height;
    return fallback;
  }
  function uvRectangle(art){
    const r=art.uvRect??[0,0,1,1];
    if(!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]<0||r[1]<0||r[2]>1||r[3]>1||r[2]<=r[0]||r[3]<=r[1])
      throw new Error(`Invalid toy artwork UV rectangle for ${art.id||art.label||'unnamed entry'}`);
    return [...r];
  }
  for(const row of ['lower','upper']){
    const entries=closetToyEntries.filter(entry=>entry.row===row);
    let cursor=layout.x-entries.reduce((sum,entry)=>sum+entry.slot,0)/2;
    for(const entry of entries){
      const art={...(closetToyArtwork[entry.id]||{}),...(options.toyArtwork?.[entry.id]||{})};
      const aspect=sourceAspect(art,entry.aspect),uvRect=uvRectangle(art);
      const maxWidth=entry.slot-.024,height=Math.min(entry.height,maxWidth/aspect),width=height*aspect;
      const x=cursor+entry.slot/2;cursor+=entry.slot;
      const bottom=row==='lower'?layout.lowerTop:layout.upperTop,id=`child-closet-toy-${entry.id}`;
      const intentionalMemoryException=entry.id==='pretender-bumblebee';
      const item=kit.item({id,name:art.label||entry.label,roomId:'child-closet',x,z:layout.photoZ,width,depth:.002,height,bottom,
        category:'detail',symbol:'toy',collide:false,eras:[1986],toyId:entry.id,collectionId:'child-closet-toy-collection',displayRow:row,
        support:'wooden closet display shelf',supportId:'child-closet-toy-shelf',supportSurfaceY:plan.floorY+bottom,
        photographicRepresentation:true,artworkAspect:aspect,artworkUVRect:uvRect,artworkAtlas:art.atlas||null,
        artworkSource:art.source||null,artworkSourceId:art.atlas||entry.id,requestedHeight:entry.height,widthFitScale:height/entry.height,
        facingDirection:'south',intentionalMemoryException,
        eraBasis:intentionalMemoryException?
          'The requested 1989 Pretender Bumblebee is intentionally kept with the remembered collection in the 1986 view. This is a memory-display exception, not a historical availability claim.':
          'The requested toy collection is shown together in the later childhood view; individual acquisition dates are not established.',
        notes:'Fixed photographic display panel, bottom-aligned to its physical shelf. The original source-photo crop aspect is preserved; broad images are uniformly reduced to fit their cell. Original photographic backgrounds remain visible. Display size and shelf position are estimates. No additional walking collider is created.'});
      const geometry=new THREE.PlaneGeometry(width,height),uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uvRect[0]+uv.getX(i)*(uvRect[2]-uvRect[0]),uvRect[1]+uv.getY(i)*(uvRect[3]-uvRect[1]));
      const photo=kit.mesh(item,`${entry.label} photographic display`,geometry,photographMaterial(art,entry.id),0,height/2,0);
      photo.castShadow=Boolean(art.texture);photo.receiveShadow=true;
      placement.push({id,toyId:entry.id,row,x,z:layout.photoZ,width,height,bottomAboveFloor:bottom,
        topAboveFloor:bottom+height,aspect,uvRect,supportId:'child-closet-toy-shelf'});
    }
  }
  const result=kit.finish();
  result.group.userData={...result.group.userData,collectionId:'child-closet-toy-collection',uniqueToyCount:17,
    shelfLayout:{...layout},photographicDisplays:true,placement,
    historicalStatus:'Shelf dimensions and positions are inferred. The user-requested collection is shown together in 1986, including the intentional later Pretender Bumblebee memory exception.'};
  return {...result,placements:placement,notes:[
    'All 17 distinct requested toys are represented by fixed original-photo display panels on two physical closet shelves, with thin warm off-white backboards. Repeated Granite and Serpentor mentions are deduplicated.',
    'The lower shelf top is 1.90 m above the floor and the upper shelf top is 2.18 m. Their rear cleats meet the closet wall, above the existing garments and comics.',
    'The shelf remains empty in 1982. All toy photographs appear in 1986, including the intentionally grouped 1989 Pretender Bumblebee.',
    'Rancor is much larger than Wicket and the TIE pilot; the MOTU figures use a larger target height than the smaller G.I. Joe figures. These are display estimates, with each image fitted uniformly to preserve its aspect ratio.',
  ]};
}
