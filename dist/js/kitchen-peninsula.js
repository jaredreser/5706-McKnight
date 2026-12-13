/* West-attached kitchen peninsula and the suspended cupboard return.
 * The two remembered plans establish the connection; IMG_0197–0202 show
 * the pale worktop and cupboards with an open gap underneath. Dimensions
 * are fitted estimates. Jared's correction extends the projection by another
 * cabinet length, to the center of the room, with its own upper cabinet.
 */
export function addKitchenPeninsula(T,kit,{B,C,M,group,doorFace,counter,wood,dark,ivory,chrome,glass}){
  const previousTip=-6.48;
  const top={west:-7.0225,east:-5.65,north:-10.31,south:-9.61,height:.900};
  const base={west:-7.045,east:-5.68,depth:.64,height:.865};
  const centerZ=-9.96,centerX=(base.west+top.east)/2;
  const topCenterX=(top.west+top.east)/2-centerX;
  const baseCenterX=(base.west+base.east)/2-centerX;
  // The plan footprint includes the countertop and the small south-facing
  // pull projections. The west edge overlaps the existing prep cabinet by
  // only its joining stile, leaving no gap that could read as an island.
  const peninsula=kit.item({
    id:'kitchen-peninsula',name:'West-attached kitchen peninsula with pale worktop',
    roomId:'kitchen',x:centerX,z:centerZ,width:top.east-base.west,depth:.76,height:.90,
    category:'kitchen',symbol:'counter',sourcePhoto:'IMG_0197.jpeg, IMG_0200.jpeg, IMG_0202.jpeg',
    notes:'Jared requested more than twice the previous eastward projection and another cabinet length toward the room center. The projecting worktop is now 1.3725 m beyond the existing west worktop, about 2.53 times its former 0.5425 m projection. The nook is arranged north of it. Absolute dimensions remain estimates.'
  });
  B(peninsula,'Peninsula recessed toe space',base.east-base.west-.06,.10,.56,baseCenterX,.05,-.025,dark);
  B(peninsula,'Peninsula oak base cabinet',base.east-base.west,.765,base.depth,baseCenterX,.4825,0,wood);
  const doorWidth=(base.east-base.west-.045)/4;
  for(let i=0;i<4;i++){
    const x=baseCenterX+(i-1.5)*doorWidth;
    doorFace(peninsula,x,.397,.324,doorWidth-.014,.555,i%2?1:-1);
    doorFace(peninsula,x,.764,.324,doorWidth-.014,.149,0);
  }
  counter(peninsula,'Smooth pale peninsula worktop',top.east-top.west,.035,top.south-top.north,topCenterX,.8825,0,false,'smooth');

  const upperSpan={west:-7.37,east:top.east,bottom:1.48,top:2.20,depth:.36};
  const upperSections=[
    {id:'kitchen-peninsula-upper',west:upperSpan.west,east:previousTip,name:'Suspended wood cupboards above the peninsula'},
    {id:'kitchen-peninsula-upper-end',west:previousTip,east:upperSpan.east,name:'Additional overhead cabinet above the extended peninsula'},
  ];
  for(const section of upperSections){
  const upperWidth=section.east-section.west;
  const upper=kit.item({
    id:section.id,name:section.name,
    roomId:'kitchen',x:(section.west+section.east)/2,z:centerZ,width:upperWidth,
    depth:upperSpan.depth,height:upperSpan.top-upperSpan.bottom,bottom:upperSpan.bottom,
    category:'cabinet',symbol:'wall-cabinet',sourcePhoto:'IMG_0198.jpeg, IMG_0199.jpeg, IMG_0201.jpeg',
    notes:'The upper cupboard return joins the west cabinets and extends over the peninsula. The gap below remains open toward the breakfast nook. Both doors rest closed; photographs of opened doors guide their plain slab construction and dark exposed hardware. Dimensions are estimated.'
  });
  B(upper,'Peninsula upper cupboard wood case',upperWidth-.002,.72,.29,0,.36,0,wood);
  // The broad wood slab fronts and restrained hardware are shared with the
  // photographed west cabinets. Their pulls fit within the 360 mm envelope.
  const upperDoorWidth=(upperWidth-.040)/2;
  for(let i=0;i<2;i++)doorFace(upper,(i-.5)*upperDoorWidth,.36,.128,upperDoorWidth-.014,.66,i?1:-1,true);
  }

  return {
    itemIds:['kitchen-peninsula','kitchen-peninsula-upper','kitchen-peninsula-upper-end'],
    sourcePlans:['IMG_0255(1).jpeg','IMG_0257(1).webp'],
    sourcePhotos:['IMG_0197.jpeg','IMG_0198.jpeg','IMG_0199.jpeg','IMG_0200.jpeg','IMG_0201.jpeg','IMG_0202.jpeg'],
    eras:[1981,1987],dimensionsEstimated:true,
    worktopSpan:top,baseSpan:base,upperSpan,
    attachment:'West prep counter',projectionDirection:'east',
    counterFinish:'Smooth pale worktop',openGapAboveCounter:.58,
    previousProjection:previousTip-top.west,projection:top.east-top.west,
    projectionRatio:(top.east-top.west)/(previousTip-top.west),
    addedCabinetLength:top.east-previousTip,upperCabinetCount:2,
    notes:'The extended tip reaches the central part of the room, leaving circulation around its eastern end. A separate matching upper cabinet sits over the added length. The breakfast table sits farther north in the same position and size in both years. There are no floor posts below the suspended cabinets.'
  };
}
