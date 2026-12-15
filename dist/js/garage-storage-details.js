/* Hanging storage reconstructed from Jared's garage photographs and memory.
 * These objects join the existing garage furnishing kit so their static
 * geometry is batched with the rest of the room. All heights are in metres
 * above the garage floor, not above the exterior ground plane. */
export function addGarageStorageDetails(THREE,kit,site,bounds){
  const {left,right,back,front}=bounds;
  const floorY=site.garage.wallY;
  const ceilingHeight=site.garage.eaveY-.15-floorY;
  const mat={
    chairWood:kit.material('Garage folded chair dark wood',0x584631,{roughness:.86}),
    chairEdge:kit.material('Garage folded chair worn wood edges',0x776044,{roughness:.9}),
    canvas:kit.material('Garage folded chair faded blue canvas',0x557982,{roughness:1,wood:false}),
    canvasFold:kit.material('Garage folded chair blue fabric seams',0x3c5964,{roughness:1,wood:false}),
    timber:kit.material('Garage overhead shelf pale unfinished wood',0xb79667,{roughness:.94}),
    timberEdge:kit.material('Garage overhead shelf timber end grain',0x92724d,{roughness:.94}),
    darkMetal:kit.material('Garage hanging storage dark steel hooks',0x414848,{roughness:.66,metalness:.55,wood:false}),
    aluminum:kit.material('Garage ladder brushed aluminum',0xbac4c6,{roughness:.36,metalness:.78,wood:false}),
    aluminumEdge:kit.material('Garage ladder bright aluminum edges',0xd6dddd,{roughness:.3,metalness:.8,wood:false}),
    aluminumRecess:kit.material('Garage ladder recessed rail channels',0x747f83,{roughness:.52,metalness:.65,wood:false}),
    rubber:kit.material('Garage ladder dark rubber end caps',0x303635,{roughness:.96,wood:false}),
    blanket:kit.material('Garage overhead folded navy blanket',0x424e5b,{roughness:1,wood:false}),
    blanketEdge:kit.material('Garage overhead blanket woven cream stripe',0xbdb7a4,{roughness:1,wood:false}),
    cardboard:kit.material('Garage overhead small cardboard carton',0xa78b62,{roughness:1,wood:false}),
    tape:kit.material('Garage overhead carton paper tape',0xc4aa80,{roughness:.95,wood:false}),
  };
  function box(p,name,x,y,z,w,h,d,m){return kit.box(p,name,w,h,d,x,y,z,m);}
  function rod(p,name,a,b,r,m,segments=8){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=kit.mesh(p,name,new THREE.CylinderGeometry(r,r,delta.length(),segments),m);
    o.position.copy(start.add(end).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function beam(p,name,a,b,w,d,m){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=box(p,name,0,0,0,w,delta.length(),d,m);
    o.position.copy(start.add(end).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  const common={roomId:'garage',category:'garage',collide:false,eras:[1981,1987],estimated:true};

  // Both chairs are folded flat against the east wall. Their bottoms clear
  // the existing bicycles; no full-height collider is added underneath them.
  const chairBottom=1.18,chairHeight=1.22,chairWidth=.52,chairDepth=.18;
  const chairs=[back+2.35,back+3.18].map((z,i)=>{
    const def={...common,id:`garage-hanging-folded-chair-${i+1}`,
      name:`East wall hanging folded chair ${i+1}`,x:right-.11,z,
      width:chairWidth,depth:chairDepth,height:chairHeight,bottom:chairBottom,yaw:-Math.PI/2,
      sourcePhotos:['IMG_0232.jpeg'],
      notes:'Two folded dark timber chairs with faded blue fabric, following the photograph. Shallow east-wall mounting above the bicycles; exact dimensions and hanging height are estimated.'};
    const p=kit.item(def);
    for(const sign of [-1,1]){
      // A tall back frame and a separate, folded leg frame remain readable
      // from an oblique walk-through view, even with the seats folded up.
      beam(p,'folded chair long back stile',[sign*.222,.025,-.015],[sign*.229,1.115,-.032],.044,.04,mat.chairWood);
      beam(p,'folded chair forward leg',[sign*.193,.026,.048],[sign*.219,.718,.018],.04,.04,mat.chairEdge);
      beam(p,'folded chair nested seat side',[sign*.211,.565,.038],[sign*.205,.843,.058],.035,.035,mat.chairWood);
      rod(p,'folded chair steel hinge',[sign*.229,.61,-.022],[sign*.254,.61,-.022],.018,mat.darkMetal,8);
    }
    box(p,'folded chair top timber rail',0,1.108,-.027,.514,.052,.048,mat.chairEdge);
    box(p,'folded chair low cross stretcher',0,.258,-.01,.458,.043,.042,mat.chairWood);
    box(p,'folded chair nested leg stretcher',0,.16,.05,.396,.031,.032,mat.chairEdge);
    box(p,'folded chair seat hinge rail',0,.598,.015,.443,.037,.043,mat.chairWood);
    box(p,'folded chair faded blue canvas back',0,.958,-.006,.414,.218,.017,mat.canvas);
    box(p,'folded chair back upper stitched hem',0,1.059,.005,.407,.014,.008,mat.canvasFold);
    box(p,'folded chair back lower stitched hem',0,.856,.005,.407,.013,.008,mat.canvasFold);
    const seat=box(p,'folded chair raised fabric seat',0,.734,.047,.387,.224,.018,mat.canvas);
    seat.rotation.x=-.065;
    box(p,'folded chair seat fold',0,.733,.061,.386,.017,.012,mat.canvasFold);
    // Leave the mounting hardware behind when the chairs go outside.
    p.traverse(o=>{if(o.isMesh)o.userData.motion='folded-garage-chairs';});
    // Two small bent hooks support the top rail, with visible wall plates.
    for(const x of [-.143,.143]){
      box(p,'folded chair wall mounting plate',x,1.174,-.081,.035,.08,.012,mat.darkMetal);
      rod(p,'folded chair projecting wall hook',[x,1.184,-.078],[x,1.184,.046],.007,mat.darkMetal);
      rod(p,'folded chair turned hook tip',[x,1.184,.046],[x,1.137,.046],.007,mat.darkMetal);
      rod(p,'folded chair mounting screw',[x,1.202,-.087],[x,1.202,-.07],.006,mat.aluminum,7);
    }
    return {id:def.id,x:def.x,z:def.z,wall:'east',bottom:chairBottom,top:chairBottom+chairHeight,
      width:chairWidth,projection:chairDepth,sourcePhotos:def.sourcePhotos,estimated:true};
  });

  // The ladder is remembered but not photographed. West-wall placement is
  // an explicit reconstruction choice; its long axis is horizontal and the
  // middle between its two rails is exactly five feet above the floor.
  const ladderCenterline=1.524,ladderHeight=.52,ladderLength=2.8;
  const ladderDef={...common,id:'garage-horizontal-aluminum-ladder',
    name:'West wall horizontal aluminum ladder',x:left+.11,z:back+4.3,
    width:ladderLength,depth:.18,height:ladderHeight,bottom:ladderCenterline-ladderHeight/2,yaw:Math.PI/2,
    source:'Jared remembers an aluminum ladder hanging horizontally about five feet up; it is not pictured.',
    notes:'The west wall is an estimated placement. Centerline is 1.524 m above the floor. It hangs immediately south of the lowered timber platform so neither its rails nor the shelf ceiling hangers intersect. Wall hooks are shallow, with no invisible floor obstruction.'};
  const ladder=kit.item(ladderDef);
  for(const y of [.07,.45]){
    box(ladder,'horizontal aluminum ladder side rail',0,y,.017,2.76,.07,.054,mat.aluminum);
    box(ladder,'ladder recessed longitudinal rail channel',0,y,.047,2.68,.023,.006,mat.aluminumRecess);
    for(const dy of [-.029,.029])box(ladder,'ladder bright extruded rail lip',0,y+dy,.048,2.72,.006,.009,mat.aluminumEdge);
    for(const x of [-1.38,1.38])box(ladder,'ladder protective rubber end cap',x,y,.017,.039,.077,.063,mat.rubber);
  }
  for(let i=0;i<10;i++){
    const x=-1.26+i*.28;
    rod(ladder,'horizontal ladder evenly spaced rung',[x,.07,.018],[x,.45,.018],.018,mat.aluminum,8);
    box(ladder,'ladder rung tread ridge',x,.26,.035,.009,.31,.007,mat.aluminumEdge);
  }
  for(const x of [-.84,.84]){
    box(ladder,'ladder wall hanger mounting plate',x,.30,-.077,.05,.26,.012,mat.darkMetal);
    rod(ladder,'ladder wall hook lower support',[x,.025,-.077],[x,.025,.068],.009,mat.darkMetal);
    rod(ladder,'ladder wall hook stem',[x,.025,-.077],[x,.34,-.077],.009,mat.darkMetal);
    rod(ladder,'ladder wall hook turned end',[x,.025,.068],[x,.123,.068],.009,mat.darkMetal);
    for(const y of [.20,.40])rod(ladder,'ladder wall hanger fixing',[x,y,-.088],[x,y,-.065],.007,mat.aluminum,7);
  }

  // Jared places the substantial platform all the way against the west
  // wall, wholly west of the workbench, with the DECK three feet high.
  // Its modest depth leaves the parked tricycle behind it and the horizontal
  // ladder immediately south. Long ceiling hangers and a wall ledger carry it.
  const deckAboveFloor=.9144,deckTop=.148,rackBottom=deckAboveFloor-deckTop;
  const rackHeight=ceilingHeight-rackBottom,rackWidth=2.10,rackDepth=1.20;
  const rackDef={...common,id:'garage-ceiling-timber-storage-shelf',
    name:'West wall ceiling-supported timber garage storage platform',x:left+.02+rackWidth/2,z:back+.60,
    width:rackWidth,depth:rackDepth,height:rackHeight,bottom:rackBottom,
    sourcePhotos:['IMG_0239.jpeg','IMG_0240.jpeg'],
    notes:'Jared’s correction lowers the top of the wooden deck to three feet (.9144 m) above the garage floor and places the entire built-in platform on the west side, completely left of the workbench. Long wood ceiling hangers, bolted corner braces and a wall ledger support the heavy timber deck without floor posts. The deck now meets the north back wall as well as the west wall, completely west of the saw and bench.'};
  const rack=kit.item(rackDef);
  for(const z of [-.55,.55])box(rack,'overhead shelf long timber rim beam',0,.055,z,rackWidth,.11,.10,mat.timberEdge);
  for(const x of [-.96,-.48,0,.48,.96])box(rack,'overhead shelf underside timber cross bearer',x,.06,0,.09,.10,1.10,mat.timberEdge);
  for(let i=0;i<8;i++)box(rack,'overhead shelf individual wood deck plank',0,.134,-.525+i*.15,rackWidth,.028,.141,mat.timber);
  // This ledger meets the west lining; it is a structural connection, not
  // another leg or a barrier projected across the garage floor.
  box(rack,'overhead shelf west wall timber ledger',-.999,.055,0,.102,.11,1.00,mat.timberEdge);
  box(rack,'overhead shelf rear wall timber ledger',0,.055,-.55,2.00,.11,.10,mat.timberEdge);
  for(const z of [-.43,0,.43])rod(rack,'overhead shelf wall ledger fixing',[-1.048,.055,z],[-.938,.055,z],.010,mat.darkMetal,8);
  for(const x of [-.96,.96])for(const z of [-.52,.52]){
    const start=.08,finish=rackHeight;
    box(rack,'overhead shelf long vertical timber ceiling hanger',x,(start+finish)/2,z,.076,finish-start,.076,mat.timber);
    box(rack,'overhead shelf timber ceiling cleat',x,finish-.022,z,.16,.044,.15,mat.timberEdge);
    const inward=x>0?-1:1;
    beam(rack,'overhead shelf upper diagonal timber corner brace',[x,finish-.49,z],[x+inward*.31,finish-.055,z],.052,.052,mat.timber);
    beam(rack,'overhead shelf lower diagonal timber corner brace',[x,.43,z],[x+inward*.24,.14,z],.052,.052,mat.timber);
    for(const y of [.115,.41,finish-.075])rod(rack,'overhead shelf hanger bolt',[x,y,z-.044],[x,y,z+.044],.009,mat.darkMetal,8);
  }
  // Small stored belongings sit directly on the lowered deck.
  box(rack,'overhead shelf folded navy blanket lower fold',-.40,.18,-.28,.72,.06,.42,mat.blanket);
  box(rack,'overhead shelf folded navy blanket upper fold',-.39,.229,-.28,.69,.038,.40,mat.blanket);
  box(rack,'overhead shelf blanket woven edge',-.39,.236,-.071,.67,.013,.012,mat.blanketEdge);
  box(rack,'overhead shelf small cardboard carton',.49,.215,-.32,.47,.13,.34,mat.cardboard);
  box(rack,'overhead shelf carton taped top seam',.49,.282,-.32,.035,.004,.342,mat.tape);

  return {
    estimated:true,
    sourcePhotos:['IMG_0232.jpeg','IMG_0239.jpeg','IMG_0240.jpeg'],
    chairs,
    ladder:{id:ladderDef.id,wall:'west',x:ladderDef.x,z:ladderDef.z,length:ladderLength,
      centerlineAboveFloor:ladderCenterline,projection:ladderDef.depth,placementEstimated:true,
      source:'Jared’s unpictured memory; horizontal aluminum ladder about five feet above the floor.'},
    overheadShelf:{id:rackDef.id,x:rackDef.x,z:rackDef.z,width:rackWidth,depth:rackDepth,
      wall:'west',undersideAboveFloor:rackBottom,deckAboveFloor,topAboveFloor:ceilingHeight,suspension:'long wood ceiling hangers and west wall ledger',
      floorPosts:0,placementEstimated:true,sourcePhotos:rackDef.sourcePhotos},
    limits:{floorY,ceilingHeightAboveFloor:ceilingHeight,frontDoorTravelZoneStartsAt:front-2.8,
      shelfSouthEdge:rackDef.z+rackDepth/2,wallItemsBlockFloor:false},
  };
}
