/* West-attached kitchen peninsula and the suspended cupboard return.
 * The two remembered plans establish the connection; IMG_0197–0202 show
 * the pale worktop and cupboards with an open gap underneath. Dimensions
 * are fitted estimates; a small placeholder-table shift preserves circulation.
 */
export function addKitchenPeninsula(T,kit,{B,C,M,group,doorFace,counter,wood,dark,ivory,chrome,glass}){
  const top={west:-7.0225,east:-6.48,north:-10.31,south:-9.61,height:.900};
  const base={west:-7.045,east:-6.51,depth:.64,height:.865};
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
    notes:'A short eastward counter return attaches to the west prep run, as shown in both remembered plans. Its smooth pale top and cupboard front follow the video frames. Length and depth are estimates fitted around the existing breakfast furniture.'
  });
  B(peninsula,'Peninsula recessed toe space',base.east-base.west-.06,.10,.56,baseCenterX,.05,-.025,dark);
  B(peninsula,'Peninsula oak base cabinet',base.east-base.west,.765,base.depth,baseCenterX,.4825,0,wood);
  const doorWidth=(base.east-base.west-.035)/2;
  for(let i=0;i<2;i++){
    const x=baseCenterX+(i-.5)*doorWidth;
    doorFace(peninsula,x,.397,.324,doorWidth-.014,.555,i?1:-1);
    doorFace(peninsula,x,.764,.324,doorWidth-.014,.149,0);
  }
  counter(peninsula,'Smooth pale peninsula worktop',top.east-top.west,.035,top.south-top.north,topCenterX,.8825,0,false,'smooth');

  const upperSpan={west:-7.37,east:top.east,bottom:1.48,top:2.20,depth:.36};
  const upperWidth=upperSpan.east-upperSpan.west;
  const upper=kit.item({
    id:'kitchen-peninsula-upper',name:'Suspended wood cupboards above the peninsula',
    roomId:'kitchen',x:(upperSpan.west+upperSpan.east)/2,z:centerZ,width:upperWidth,
    depth:upperSpan.depth,height:upperSpan.top-upperSpan.bottom,bottom:upperSpan.bottom,
    category:'cabinet',symbol:'wall-cabinet',sourcePhoto:'IMG_0198.jpeg, IMG_0199.jpeg, IMG_0201.jpeg',
    notes:'The upper cupboard return joins the west cabinets and extends over the peninsula. The gap below remains open toward the breakfast nook. Both doors rest closed; photographs of opened doors guide their plain slab construction and dark exposed hardware. Dimensions are estimated.'
  });
  B(upper,'Peninsula upper cupboard wood case',upperWidth,.72,.29,0,.36,0,wood);
  // The broad wood slab fronts and restrained hardware are shared with the
  // photographed west cabinets. Their pulls fit within the 360 mm envelope.
  const upperDoorWidth=(upperWidth-.040)/2;
  for(let i=0;i<2;i++)doorFace(upper,(i-.5)*upperDoorWidth,.36,.128,upperDoorWidth-.014,.66,i?1:-1,true);

  return {
    itemIds:['kitchen-peninsula','kitchen-peninsula-upper'],
    sourcePlans:['IMG_0255(1).jpeg','IMG_0257(1).webp'],
    sourcePhotos:['IMG_0197.jpeg','IMG_0198.jpeg','IMG_0199.jpeg','IMG_0200.jpeg','IMG_0201.jpeg','IMG_0202.jpeg'],
    eras:[1981,1987],dimensionsEstimated:true,
    worktopSpan:top,baseSpan:base,upperSpan,
    attachment:'West prep counter',projectionDirection:'east',
    counterFinish:'Smooth pale worktop',openGapAboveCounter:.58,
    existingBreakfastChairClearanceX:.79,existingBreakfastTableClearanceX:.505,
    breakfastClearanceShiftX:.40,breakfastFurnitureMoved:true,
    notes:'The free eastern end remains open for circulation. The existing breakfast table and its south chair shift 0.40 m east solely for clearance; the north chair, buffet, children’s table and all nook details keep their prior placements. No stools or floor posts are added. The shape is shared by both year settings without inferring a remodel date.'
  };
}
