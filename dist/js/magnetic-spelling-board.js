/* Original supplied board pixels on a shallow metal board. The small UV
 * inset follows the taped perimeter and excludes the beige surroundings.
 * Its kitchen location and dimensions are fitted estimates.
 */
import {breakfastNookLayout} from './breakfast-layout.js';
import {createFurnishingKit} from './furnishing-kit.js';

export const spellingBoardArtwork={
  name:'Original metal magnetic spelling board with duct-tape border',
  textureKey:'spellingBoardTexture',
  url:new URL('../assets/bedroom/magnetic-spelling-board-reference.webp',import.meta.url),
  width:1536,
  height:1024,
  reference:'719A71D4-9F83-4253-8017-A9D397A4CA51.webp',
  placeholder:'#969a93',
  treatment:'Unmodified supplied WEBP. Quadrilateral UVs select the board and its original silver tape, preserving both rows of colored letters.',
};

// Top-left image coordinates. A small inset avoids the photographed shadow
// and beige background at the irregular outer edge of the folded tape.
const photoCorners={topLeft:[82,80],topRight:[1446,80],bottomRight:[1448,949],bottomLeft:[75,949]};

export function buildMagneticSpellingBoard(THREE,plan,{
  spellingBoardTexture=null,x=breakfastNookLayout.childTable.x,z=breakfastNookLayout.childCorner.partitionZ+plan.wallThickness/2+.0175,width=.68,height=width*.435/.68,
  depth=.015,bottom=.72,yaw=0,roomId='kitchen',id='kitchen-magnetic-spelling-board',
}={}){
  if(![x,z,width,height,depth,bottom,yaw,plan.floorY].every(Number.isFinite)||Math.min(width,height,depth)<=0)throw new Error('The magnetic spelling board requires finite placement and positive dimensions.');
  const kit=createFurnishingKit(THREE,plan,'Magnetic spelling board beside the child breakfast table');
  const metal=kit.material('Spelling board dull gray metal back',0x95988e,{roughness:.68,metalness:.32,wood:false});
  const tape=kit.material('Spelling board wrapped silver duct-tape edges',0x777f80,{roughness:.58,metalness:.12,wood:false});
  const spacer=kit.material('Spelling board discreet gray backing pads',0x77776d,{roughness:.92,wood:false});
  // The synchronous CanvasTexture is updated in place by the photo loader.
  // Isolating its cache key prevents a no-image inspection from changing a
  // previously loaded photographic material, or the reverse.
  const print=spellingBoardTexture?kit.material(`Spelling board original photographed face ${spellingBoardTexture.uuid}`,0xffffff,{roughness:.78,metalness:0,wood:false}):metal;
  if(spellingBoardTexture&&print.map!==spellingBoardTexture){print.map=spellingBoardTexture;print.needsUpdate=true;}
  const uvCorners=Object.fromEntries(Object.entries(photoCorners).map(([key,[px,py]])=>[key,[px/spellingBoardArtwork.width,1-py/spellingBoardArtwork.height]]));
  const photoSampling={
    sourceWidth:spellingBoardArtwork.width,sourceHeight:spellingBoardArtwork.height,
    sourcePixelCorners:Object.fromEntries(Object.entries(photoCorners).map(([key,p])=>[key,[...p]])),
    uvCorners,uvBounds:{min:[75/1536,1-949/1024],max:[1448/1536,1-80/1024]},
    method:'Continuous bilinear quadrilateral UVs, with a small inward margin around the original folded tape. No beige surroundings, photographed shadow, added lettering, raster crop, or resampling.',
  };
  const board=kit.item({
    id,name:'Metal spelling board with silver taped borders and colorful magnetic letters',
    roomId,x,z,width,height,depth,bottom,yaw,eras:[1981,1987],
    category:'wall-art',symbol:'art',collide:false,sourcePhoto:spellingBoardArtwork.reference,
    sourceImageUnmodified:true,photoSampling,mountingWallId:'utility-kitchen',
    placementStatus:'Inferred interior placement beside the child breakfast table; the supplied image establishes the board itself.',
    displayedWords:['LEARNING','TO SPELL'],
    notes:'A shallow gray metal board has silver duct tape folded around all four edges and the original colorful letters LEARNING / TO SPELL. It hangs on the north wall above the child table in both childhood years, clear of the door and below the wood cap rail.',
  });
  kit.box(board,'Shallow rigid metal board backing',width,height,depth*.72,0,height/2,-depth/30,metal);
  const sideTape=width*.035,topTape=height*.058;
  for(const sign of [-1,1]){
    kit.box(board,'Duct tape folded around vertical board edge',sideTape,height,depth*.80,sign*(width-sideTape)/2,height/2,-depth/15,tape);
    kit.box(board,'Duct tape folded around horizontal board edge',width,topTape,depth*.80,0,sign<0?topTape/2:height-topTape/2,-depth/15,tape);
    for(const vertical of [-1,1])kit.box(board,'Small backing pad behind the metal board',.018,.018,depth*.22,sign*width*.35,height/2+vertical*height*.32,-depth*.39,spacer);
  }

  // The photographed tape is the visible front border, with a subtle 1.7 mm
  // rise above the central metal. A continuous surface keeps the original
  // lettering and folded corners aligned, without a second frame.
  const xs=[0,.022,.043,.957,.978,1],ys=[0,.030,.064,.936,.970,1];
  const positions=[],uvs=[],indices=[];
  const mix=(a,b,t)=>a+(b-a)*t;
  for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length;i++){
    const u=xs[i],v=ys[j],edge=Math.min(u,1-u)/.043,vertical=Math.min(v,1-v)/.064;
    const rim=1-Math.min(1,edge,vertical);
    positions.push((u-.5)*width,v*height,depth*(.3866666667+.1133333333*rim));
    const top=[mix(photoCorners.topLeft[0],photoCorners.topRight[0],u),mix(photoCorners.topLeft[1],photoCorners.topRight[1],u)];
    const low=[mix(photoCorners.bottomLeft[0],photoCorners.bottomRight[0],u),mix(photoCorners.bottomLeft[1],photoCorners.bottomRight[1],u)];
    const px=mix(low[0],top[0],v),py=mix(low[1],top[1],v);
    uvs.push(px/spellingBoardArtwork.width,1-py/spellingBoardArtwork.height);
    if(i<xs.length-1&&j<ys.length-1){const a=j*xs.length+i,b=a+1,c=a+xs.length+1,d=a+xs.length;indices.push(a,b,c,a,c,d);}
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const face=kit.mesh(board,'Original taped spelling board and magnetic letter photograph',geometry,print);
  face.castShadow=false;
  const result=kit.finish();
  result.group.userData.spellingBoard={
    id,eras:[1981,1987],sourcePhoto:spellingBoardArtwork.reference,sourceImageUnmodified:true,
    dimensions:{width,height,depth},center:[x,plan.floorY+bottom+height/2,z],bottomAboveFloor:bottom,
    mountingWallId:'utility-kitchen',placementInferred:true,photoSampling,
    textureSupplied:!!spellingBoardTexture,colliderCount:0,
  };
  return {...result,notes:[
    'The supplied magnetic spelling board is mapped from its original unmodified WEBP onto a shallow metal body with wrapped silver tape edges. The photographed letters and tape are preserved.',
    'Its .68 m width and position above the child breakfast table are inferred. It appears in 1981 and 1987, remains below the wainscot cap, and adds no collider.',
  ]};
}
