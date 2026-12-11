/* One continuous, white-background scene for Jared's complete toy collection.
 * A single image face replaces the individual cards and intermediate shelf.
 * The 17 original member IDs remain metadata, not overlapping scene objects.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {toyFigureCatalog,toySceneArtwork} from './closet-toy-assets.js';

export const closetToyShelfLayout=Object.freeze({
  x:4.60,z:-5.325,width:1.88,depth:.33,bottom:1.88,height:.455,cleatHeight:.30,
  boardDepth:.30,boardThickness:.020,lowerTop:1.90,
  sceneWidth:1.82,sceneHeight:.435,photoZ:-5.168,
  backingFaceZ:-5.170,backingThickness:.008,backFaceZ:-5.49,frontEdgeZ:-5.16,
  viewPoint:Object.freeze({x:4.60,z:-4.70}),
});

export const closetToyEntries=Object.freeze(toyFigureCatalog.map(figure=>Object.freeze({id:figure.id,label:figure.label})));

// The live loader places one contained image on a stable white canvas. These
// fractions use the physical panel aspect, avoiding canvas-rounding distortion.
// Unknown source dimensions leave the geometry usable during image preparation.
export function toySceneContain(art=toySceneArtwork){
  const width=art.width,height=art.height,layout=closetToyShelfLayout;
  if(!(Number.isFinite(width)&&width>0&&Number.isFinite(height)&&height>0))return null;
  const sourceAspect=width/height,displayAspect=layout.sceneWidth/layout.sceneHeight;
  const w=sourceAspect>displayAspect?1:sourceAspect/displayAspect;
  const h=sourceAspect>displayAspect?displayAspect/sourceAspect:1;
  const x=(1-w)/2,y=(1-h)/2;
  return {sourceAspect,displayAspect,uvRect:[x,y,x+w,y+h],
    width:layout.sceneWidth*w,height:layout.sceneHeight*h,
    canvasRect:{x:x*art.canvasWidth,y:y*art.canvasHeight,width:w*art.canvasWidth,height:h*art.canvasHeight}};
}

export function buildClosetToyShelf(THREE,site,plan,options={}){
  const kit=createFurnishingKit(THREE,plan,'Child closet unified toy scene'),layout=closetToyShelfLayout;
  const art={...toySceneArtwork,...options.toySceneArtwork};
  const contain=toySceneContain(art),sceneId='child-closet-toy-scene';
  const collectionMembers=[...new Map(toyFigureCatalog.map(figure=>[figure.id,figure])).values()].map(figure=>({
    id:'child-closet-toy-'+figure.id,toyId:figure.id,name:figure.label,sceneId,
    collectionId:'child-closet-toy-collection',eras:[1986],active:true,individualGeometry:false,
    source:figure.source||null,releaseYear:figure.releaseYear??null,
    intentionalMemoryException:figure.id==='pretender-bumblebee',
    eraBasis:figure.id==='pretender-bumblebee'?
      'The requested 1989 Pretender Bumblebee remains with the collection in the 1986 view as an intentional memory exception.':
      'The requested collection is displayed together in 1986; individual acquisition dates are not established.',
  }));
  const wood=kit.material('child closet toy shelf warm oak',0x96734f,{wood:true,roughness:.75});
  const edge=kit.material('child closet toy shelf end grain',0x7b5c3e,{wood:true,roughness:.82});
  const backing=kit.material('child closet continuous white scene backing',0xffffff,{wood:false,roughness:1});
  const screws=kit.material('child closet toy shelf small steel fixings',0x787b75,{roughness:.50,metalness:.55});
  const shelf=kit.item({id:'child-closet-toy-shelf',name:'Closet toy scene shelf and white backing',roomId:'child-closet',
    x:layout.x,z:layout.z,width:layout.width,depth:layout.depth,height:layout.height,bottom:layout.bottom,symbol:'shelf',
    eras:[1982,1986],spatialScope:'overhead-closet-display',supportWall:'office-south',
    supportSurfacesAboveFloor:{lower:layout.lowerTop},
    notes:'One lower wooden tray supports a continuous white board above the unchanged clothes and rail. The former intermediate shelf and individual photo cards are removed. The underside stays 1.88 m above the floor, clear of the normal walking body. The shelf and empty white backing appear in both years.'});
  kit.box(shelf,'single lower wooden toy tray',layout.width,layout.boardThickness,layout.boardDepth,
    0,layout.lowerTop-layout.bottom-layout.boardThickness/2,.015,wood);
  kit.box(shelf,'lower wooden tray front edge',layout.width,.014,.004,
    0,layout.lowerTop-layout.bottom-.009,.163,edge);
  kit.box(shelf,'one continuous white toy scene backing',layout.sceneWidth,layout.sceneHeight,layout.backingThickness,
    0,layout.lowerTop-layout.bottom+layout.sceneHeight/2,layout.backingFaceZ-layout.backingThickness/2-layout.z,backing);
  for(const x of [-.86,0,.86]){
    kit.box(shelf,'rear wall-mounted shelf cleat',.045,layout.cleatHeight,.030,x,layout.cleatHeight/2,-.150,wood);
    for(const y of [.038,.252]){
      const screw=kit.cylinder(shelf,'small visible shelf fixing',.0034,.0034,.0018,x,y,-.1339,screws,10);
      screw.rotation.x=Math.PI/2;
    }
  }
  // Short, hidden arms tie the upright board to the wall cleats. They are not
  // display tiers and remain behind the single continuous white face.
  for(const x of [-.84,.84])kit.box(shelf,'rear support arm for continuous backing',.025,.018,.282,x,.25,.006,wood);

  const display=kit.item({id:sceneId,name:'Complete childhood toy collection on white',roomId:'child-closet',
    x:layout.x,z:layout.photoZ,width:layout.sceneWidth,depth:.002,height:layout.sceneHeight,bottom:layout.lowerTop,
    category:'detail',symbol:'photo',collide:false,eras:[1986],collectionId:'child-closet-toy-collection',
    collectionMembers,representation:'one-continuous-image',imageSurfaceCount:1,
    supportId:'child-closet-toy-shelf',supportSurfaceY:plan.floorY+layout.lowerTop,facingDirection:'south',
    artworkFilename:art.filename,sourceImageDimensions:{width:art.width??null,height:art.height??null},
    canvasDimensions:{width:art.canvasWidth,height:art.canvasHeight},containedScene:contain,
    notes:'All 17 catalog members share one uninterrupted image on white. The complete source scene is contained without cropping or stretching on the stable canvas texture. Catalog member IDs are metadata only; there are no individual toy card meshes. The single image is hidden in 1982.'});
  const picture=new THREE.MeshBasicMaterial({color:0xffffff,map:options.toySceneTexture||null,
    side:THREE.DoubleSide,transparent:false,depthWrite:true,toneMapped:false});
  picture.name='one continuous white-background childhood toy scene';
  picture.userData={role:'closet-toy-scene',sourceScene:'unified-toy-scene',imageSurfaceCount:1};
  const face=kit.mesh(display,'single complete toy collection image',new THREE.PlaneGeometry(layout.sceneWidth,layout.sceneHeight),picture,0,layout.sceneHeight/2,0);
  face.castShadow=false;face.receiveShadow=false;
  const result=kit.finish();
  const placements=[{id:sceneId,x:layout.x,z:layout.photoZ,width:layout.sceneWidth,height:layout.sceneHeight,
    bottomAboveFloor:layout.lowerTop,topAboveFloor:layout.lowerTop+layout.sceneHeight,supportId:'child-closet-toy-shelf'}];
  result.group.userData={...result.group.userData,collectionId:'child-closet-toy-collection',uniqueToyCount:collectionMembers.length,
    collectionMembers,shelfLayout:{...layout},imageSurfaceCount:1,sceneArtwork:art,containedScene:contain,placements,
    historicalStatus:'Display geometry is inferred. The 1986 collection intentionally includes the requested later Pretender Bumblebee.'};
  function setEra(year){const current=result.setEra(year);for(const member of collectionMembers)member.active=member.eras.includes(current);return current;}
  return {...result,setEra,collectionMembers,placements,notes:[
    'The complete requested collection uses one image scene on a continuous white background, one white backing and one lower wooden tray.',
    'Seventeen unique catalog members retain their original IDs in metadata. There are exactly two physical furnishing records and one overhead collider.',
    'The existing closet footprint, clothes, comics, lower shelf height and clear walking approach are preserved. The intermediate shelf and separate image cards are removed.',
    'The shelf and blank white backing remain in 1982; the single collection scene appears in 1986, including the intentional later Bumblebee memory exception.',
  ]};
}
