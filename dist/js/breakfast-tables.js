/* Breakfast furniture interpreted from the 1986 kitchen video stills.
 * The application retains its 1981 / 1987 states. Jared explicitly keeps
 * the main table in the same place and at the same size in both states.
 */
export function addBreakfastTables(T,kit,{board,breakfastDetails,layout}){
  const B=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const C=(p,n,r,rb,h,x,y,z,m,s=16)=>kit.cylinder(p,n,r,rb,h,x,y,z,m,s);
  const M=(p,n,g,m,x=0,y=0,z=0)=>kit.mesh(p,n,g,m,x,y,z);
  const G=(p,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g;};
  const wood=kit.material('Breakfast table pale honey wood',0xc3a06b,{roughness:.40});
  const edge=kit.material('Breakfast table honey edge and apron',0xb18c58,{roughness:.46});
  const childWood=kit.material('Children breakfast chairs light natural wood',0xc6ae7f,{roughness:.57});
  const childBlue=kit.material('1981 child table and stools dark blue painted finish',0x203f64,{roughness:.56,wood:false});
  const childBlueEdge=kit.material('1981 child table dark blue painted edge and frame',0x193653,{roughness:.60,wood:false});
  const metal=kit.material('Breakfast furniture satin metal frames',0x90958e,{roughness:.38,metalness:.68});
  const dark=kit.material('Breakfast furniture small dark feet',0x3e413a,{roughness:.75,wood:false});
  const chairPanel=kit.material('Breakfast chair pale plain back panels',0xafa486,{roughness:.62,wood:false});
  const chairSeat=kit.material('Breakfast chair plain taupe seats',0xbbb5a0,{roughness:.70,wood:false});
  const cream=kit.material('Breakfast caddy and child pencil cup ivory',0xe8dfbd,{roughness:.50,wood:false});
  const paper=kit.material('Breakfast paper warm white',0xe7e3d4,{roughness:.95,wood:false});
  const paperEdge=kit.material('Breakfast paper stack shaded page edges',0xbdb9a5,{roughness:.95,wood:false});
  const printInk=kit.material('Breakfast indistinct printed paper marks',0x8b928c,{roughness:.95,wood:false});
  const coverBlue=kit.material('Breakfast magazine faded blue cover block',0x617796,{roughness:.88,wood:false});
  const coverRose=kit.material('Breakfast magazine faded rose illustration',0xbb8c82,{roughness:.88,wood:false});
  const bookGreen=kit.material('Child table green book cover',0x4e8053,{roughness:.71,wood:false});
  const wicker=[0x8d7852,0xa38a5d,0x6f654b].map((v,i)=>kit.material('Breakfast plant basket weave '+i,v,{roughness:.91,wood:false}));
  const soil=kit.material('Breakfast plant basket dark pot and soil',0x3a3b2b,{roughness:.96,wood:false});
  const leafMats=[0x426738,0x5b783c,0x78904b].map((v,i)=>kit.material('Breakfast leafy plant green '+i,v,{roughness:.78,side:T.DoubleSide,wood:false}));
  const stemMat=kit.material('Breakfast plant short green stems',0x4c6235,{roughness:.83,wood:false});
  const glass=kit.material('Breakfast clear small shaker glass',0xd1ded4,{roughness:.18,metalness:.04,transparent:true,opacity:.30,depthWrite:false,wood:false});
  const salt=kit.material('Breakfast shaker pale contents',0xe7e3d6,{roughness:.90,wood:false});
  const pepper=kit.material('Breakfast shaker dark contents',0x766c5d,{roughness:.90,wood:false});
  function rod(p,n,a,b,r,m){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),d=end.clone().sub(start),center=start.add(end).multiplyScalar(.5);
    const object=C(p,n,r,r,d.length(),...center.toArray(),m,10);
    object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return object;
  }
  function tagged(g,year){g.traverse(o=>{if(o.isMesh)o.userData.eras=[year];});}

  const t=layout.table;
  const breakfast=kit.item({id:'kitchen-breakfast-table',name:'Pale rectangular breakfast table with year-specific tabletop belongings',roomId:'kitchen',category:'furniture',symbol:'table',...t,
    sourcePhoto:'IMG_0211.jpeg, IMG_0212.jpeg, IMG_0213.jpeg, IMG_0214.jpeg, IMG_0215.jpeg',
    notes:'The 1986 video guides the pale rectangular top, substantial edge, slender legs and later tabletop arrangement. Jared specifies one shared table position and size for the 1981 and later views. Exact dimensions and finish shades are estimates.'});
  board(breakfast,'Breakfast table softly eased rectangular top',t.width,t.depth,.047,t.height-.047,wood,{radius:.014});
  const legX=t.width/2-.078,legZ=t.depth/2-.073;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    B(breakfast,'Breakfast table slender square leg',.033,t.height-.054,.033,sx*legX,(t.height-.054)/2,sz*legZ,metal);
    B(breakfast,'Breakfast table small dark foot',.034,.014,.034,sx*legX,.007,sz*legZ,dark);
  }
  for(const side of [-1,1]){
    B(breakfast,'Breakfast table long plain apron',t.width-.10,.069,.025,0,t.height-.079,side*(t.depth/2-.038),edge);
    B(breakfast,'Breakfast table short plain apron',.025,.069,t.depth-.10,side*(t.width/2-.038),t.height-.079,0,edge);
  }
  for(const def of layout.chairs){
    const p=kit.item({roomId:'kitchen',category:'furniture',symbol:'chair',width:.43,depth:.46,height:.84,name:'Breakfast chair with broad plain back and thin metal frame',...def,
      eras:def.id===layout.highchair.replacesItemId?[1987]:[1981,1987],
      sourcePhoto:'IMG_0212.jpeg, IMG_0214.jpeg, IMG_0215.jpeg',notes:'Broad rectangular back and seat with narrow metal-looking supports follow the video. Hidden joints and exact upholstery or panel material are estimates.'});
    for(const s of [-1,1]){
      rod(p,'Breakfast chair slim front leg',[s*.179,.009,.176],[s*.174,.440,.164],.010,metal);
      rod(p,'Breakfast chair slim rear leg',[s*.179,.009,-.173],[s*.174,.438,-.166],.010,metal);
      rod(p,'Breakfast chair back upright',[s*.174,.411,-.166],[s*.174,.812,-.214],.010,metal);
      B(p,'Breakfast chair side seat frame',.019,.024,.362,s*.174,.424,0,metal);
      B(p,'Breakfast chair dark floor tip',.023,.015,.023,s*.179,.0075,.176,dark);
      B(p,'Breakfast chair dark floor tip',.023,.015,.023,s*.179,.0075,-.173,dark);
    }
    B(p,'Breakfast chair front seat frame',.348,.021,.019,0,.425,.167,metal);
    board(p,'Breakfast chair broad flat seat',.408,.401,.030,.437,chairSeat,{radius:.022});
    const back=G(p,'Breakfast chair gently leaning panel',0,.704,-.199);back.rotation.x=-.12;
    B(back,'Breakfast chair broad rectangular back',.406,.213,.018,0,0,0,chairPanel);
    for(const sx of [-1,1])C(back,'Breakfast chair small back fastener',.003,.003,.002,sx*.168,-.056,.010,metal,8).rotation.x=Math.PI/2;
  }

  // A real mesh-level era assignment is required by the furnishing batcher.
  // The table and the north/south chairs remain shared. The 1981 highchair
  // is centered at the east head, with its ordinary chair returning in 1987.
  const earlier=G(breakfast,'1981 breakfast table placemats and vase');
  breakfastDetails(T,kit,earlier,board);tagged(earlier,1981);
  const later=G(breakfast,'1986 video breakfast tabletop arrangement');

  function leaf(p,n,base,tip,width,mat){
    const a=new T.Vector3(...base),b=new T.Vector3(...tip),v=b.clone().sub(a);
    const axis=new T.Vector3(-v.z,0,v.x).normalize().multiplyScalar(width);
    const mid=a.clone().lerp(b,.53).add(new T.Vector3(0,.010,0));
    const left=mid.clone().add(axis),right=mid.clone().sub(axis),ridge=mid.clone().add(new T.Vector3(0,.010,0));
    const pts=[a,left,ridge,a,ridge,right,left,b,ridge,ridge,b,right];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(q=>q.toArray()),3));g.computeVertexNormals();
    M(p,n,g,mat);
  }
  function basketPlant(x,z,phase){
    const p=G(later,'Small woven planter at the breakfast window end',x,t.height,z);
    C(p,'Basket slightly tapered woven body',.103,.079,.094,0,.047,0,wicker[2],24);
    C(p,'Basket dark recessed pot and soil',.092,.092,.005,0,.089,0,soil,24);
    for(let row=0;row<9;row++){
      const y=.008+row*.010,r=.079+.023*row/8;
      const ring=M(p,'Basket horizontal woven strand',new T.TorusGeometry(r,.0034,4,24),wicker[row%2],0,y,0);ring.rotation.x=Math.PI/2;
    }
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10;
      rod(p,'Basket upright weave strand',[.078*Math.cos(a),.004,.078*Math.sin(a)],[.102*Math.cos(a),.091,.102*Math.sin(a)],.0022,wicker[j%2]);
    }
    for(let j=0;j<19;j++){
      const a=j*2.399+phase,r=.055+(j%4)*.020,h=.116+(j%5)*.015;
      const base=[.026*Math.cos(a),.089,.026*Math.sin(a)],tip=[r*Math.cos(a),h,r*Math.sin(a)];
      rod(p,'Planter short leafy stem',base,[tip[0]*.70,h-.008,tip[2]*.70],.0018,stemMat);
      leaf(p,'Planter small broad green leaf',base,tip,.014+(j%3)*.004,leafMats[j%3]);
    }
  }
  basketPlant(-.54,-.235,.2);basketPlant(-.54,.235,1.1);
  const caddy=G(later,'Pale divided handled tabletop caddy',-.515,t.height,0);
  B(caddy,'Caddy rectangular bottom',.205,.010,.170,0,.005,0,cream);
  for(const s of [-1,1]){
    B(caddy,'Caddy long wall',.205,.065,.007,0,.041,s*.0815,cream);
    B(caddy,'Caddy end wall',.007,.065,.156,s*.099,.041,0,cream);
    B(caddy,'Caddy handle upright',.010,.137,.010,s*.074,.137/2+.068,0,cream);
  }
  B(caddy,'Caddy center divider',.193,.059,.005,0,.039,0,cream);
  B(caddy,'Caddy pale raised hand grip',.158,.014,.016,0,.204,0,cream);
  for(const [x,z] of [[-.056,-.041],[.021,.035]]){
    B(caddy,'Caddy folded paper packet',.038,.048,.006,x,.038,z,paper);
  }
  const stack=G(later,'Stack of breakfast papers and magazines',-.19,t.height+.001,.065);
  for(let i=0;i<6;i++){
    const sheet=G(stack,'Uneven magazine layer',(i%3-1)*.008,i*.0034,0);sheet.rotation.y=(i%2?1:-1)*(.025+i*.009);
    B(sheet,'Magazine page block',.345,.0034,.235,0,.0017,0,i%3?paper:paperEdge);
    if(i===5){
      B(sheet,'Magazine cover pale ground',.347,.001,.237,0,.0039,0,paper);
      B(sheet,'Magazine indistinct blue cover panel',.118,.0007,.228,-.111,.0048,0,coverBlue);
      B(sheet,'Magazine indistinct rose illustration',.125,.0007,.127,.038,.0048,.025,coverRose);
      for(let j=0;j<5;j++)B(sheet,'Magazine unreadable print line',.127-j*.008,.0005,.0025,.031,.0054,-.098+j*.012,printInk);
    }
  }
  const loose=G(later,'Loose breakfast papers',.365,t.height+.001,.230);loose.rotation.y=.055;
  for(let i=0;i<3;i++){
    B(loose,'Loose cream paper sheet',.280,.0012,.178,-i*.008,i*.0013+.0006,-i*.006,paper);
  }
  for(let j=0;j<7;j++)B(loose,'Unresolved small newspaper line',.093,.0004,.0024,.067,.0045,-.058+j*.011,printInk);
  B(loose,'Unresolved paper heading bar',.112,.0004,.006,.054,.0045,-.073,printInk);
  for(const [i,x,z] of [[0,.272,-.081],[1,.372,-.067]]){
    const shaker=G(later,'Small transparent breakfast shaker',x,t.height,z);
    const profile=[[0,0],[.019,0],[.023,.006],[.022,.043],[.016,.054],[.016,.058],[.011,.058],[.011,.052],[.017,.041],[.018,.008],[0,.008]];
    M(shaker,'Small clear shaker body',new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),16),glass);
    C(shaker,'Shaker visible contents',.016,.017,.027,0,.022,0,i?pepper:salt,16);
    C(shaker,'Shaker small pierced metal cap',.017,.017,.008,0,.059,0,metal,16);
    for(const [dx,dz] of [[0,0],[-.006,.003],[.006,.003],[0,-.006]])C(shaker,'Shaker tiny dark cap hole',.001,.001,.0006,dx,.0633,dz,dark,6);
  }
  tagged(later,1987);

  const k=layout.childTable;
  const kids=kit.item({id:'kitchen-kids-table',name:'Child’s corner table beside the backyard door',roomId:'kitchen',category:'furniture',symbol:'table',...k,
    sourcePhoto:'IMG_0348.jpeg, IMG_0349.jpeg, IMG_0207.jpeg, IMG_0216.jpeg',
    eraDescriptions:{1981:'Dark blue painted table with low square blue stools',1987:'Light natural wood table with small ladder-back chairs'},
    notes:'Jared places the small set fully in the corner immediately left of the backyard door. The earlier table and backless stools are dark blue, correcting the red VHS color cast. The later light wood table and chairs retain their photographed design. Dimensions and the fitted interior corner are estimates.'});
  const blueTable=G(kids,'1981 dark blue child table');
  board(blueTable,'Dark blue child table softly eased square-corner top',k.width,k.depth,.030,k.height-.030,childBlue,{radius:.015});
  const blueLegX=k.width/2-.048,blueLegZ=k.depth/2-.048;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    B(blueTable,'Dark blue child table straight square leg',.030,k.height-.030,.030,sx*blueLegX,(k.height-.030)/2,sz*blueLegZ,childBlueEdge);
  }
  for(const s of [-1,1]){
    B(blueTable,'Dark blue child table painted side apron',.022,.050,k.depth-.074,s*blueLegX,k.height-.058,0,childBlueEdge);
    B(blueTable,'Dark blue child table painted end apron',k.width-.074,.050,.022,0,k.height-.058,s*blueLegZ,childBlueEdge);
  }
  tagged(blueTable,1981);
  const woodenTable=G(kids,'1987 light wooden child table');
  board(woodenTable,'Child table rounded natural wood top',k.width,k.depth,.030,k.height-.030,childWood,{radius:.045});
  const childLegX=k.width/2-.058,childLegZ=k.depth/2-.056;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    C(woodenTable,'Child table straight rounded leg',.021,.017,k.height-.030,sx*childLegX,(k.height-.030)/2,sz*childLegZ,childWood,12);
  }
  for(const s of [-1,1]){
    B(woodenTable,'Child table narrow side apron',.023,.050,k.depth-.104,s*childLegX,k.height-.058,0,childWood);
    B(woodenTable,'Child table narrow end apron',k.width-.104,.050,.023,0,k.height-.058,s*childLegZ,childWood);
  }
  tagged(woodenTable,1987);
  for(const def of layout.childStools){
    const p=kit.item({roomId:'kitchen',category:'furniture',symbol:'stool',width:.29,depth:.29,height:.305,eras:[1981],name:'Low dark blue square child’s stool',...def,
      sourcePhoto:'IMG_0348.jpeg, IMG_0349.jpeg',notes:'Low backless stool with a flat dark blue square seat and four slender painted legs. The second matching stool is fitted beside the table; hidden joinery and dimensions are estimates.'});
    board(p,'Dark blue stool flat square seat',.29,.29,.025,.280,childBlue,{radius:.013});
    for(const sx of [-1,1])for(const sz of [-1,1]){
      B(p,'Dark blue stool straight square leg',.027,.280,.027,sx*.1135,.140,sz*.1135,childBlueEdge);
    }
    for(const s of [-1,1]){
      B(p,'Dark blue stool seat apron',.025,.035,.240,s*.1135,.2625,0,childBlueEdge);
      B(p,'Dark blue stool seat apron',.240,.035,.025,0,.2625,s*.1135,childBlueEdge);
      B(p,'Dark blue stool low side stretcher',.018,.020,.227,s*.1135,.115,0,childBlueEdge);
      B(p,'Dark blue stool low end stretcher',.227,.020,.018,0,.115,s*.1135,childBlueEdge);
    }
  }
  for(const def of layout.childChairs){
    const p=kit.item({roomId:'kitchen',category:'furniture',symbol:'chair',width:.34,depth:.36,height:.62,eras:[1987],name:'Small light wood ladder-back child’s chair',...def,
      sourcePhoto:'IMG_0207.jpeg, IMG_0216.jpeg',notes:'Two small chairs are visible, one west and one south of the child table. Round posts, broad ladder-back rails and low stretchers follow their silhouettes.'});
    for(const sx of [-1,1]){
      rod(p,'Child chair round front leg',[sx*.147,.008,.137],[sx*.130,.299,.123],.012,childWood);
      rod(p,'Child chair round rear leg',[sx*.147,.008,-.136],[sx*.136,.605,-.149],.012,childWood);
      for(const z of [.137,-.136])C(p,'Child chair wooden foot touching floor',.012,.012,.010,sx*.147,.005,z,childWood,10);
      C(p,'Child chair softly rounded back post cap',.012,.012,.015,sx*.136,.6125,-.149,childWood,10);
      rod(p,'Child chair low side stretcher',[sx*.142,.124,-.137],[sx*.142,.124,.132],.008,childWood);
    }
    for(const z of [-.138,.133])rod(p,'Child chair low cross stretcher',[-.141,.142,z],[.141,.142,z],.008,childWood);
    board(p,'Child chair softly shaped wooden seat',.307,.298,.028,.293,childWood,{radius:.035,z:.005});
    for(const y of [.389,.483,.580])B(p,'Child chair broad horizontal ladder rail',.265,.047,.020,0,y,-.146,childWood);
  }
  const art=G(kids,'Later child table drawing supplies');
  const pencilCup=G(art,'Pale child pencil and crayon cup',.235,k.height,-.185);
  const cupProfile=[[0,0],[.030,0],[.036,.006],[.037,.069],[.034,.072],[.030,.069],[.029,.009],[0,.009]];
  M(pencilCup,'Pencil cup hollow pale ceramic body',new T.LatheGeometry(cupProfile.map(a=>new T.Vector2(...a)),20),cream);
  const pencilColors=[0x435a67,0x934d37,0xc5a53b,0x497242,0x745f85].map((v,i)=>kit.material('Child crayon muted color '+i,v,{roughness:.75,wood:false}));
  for(let i=0;i<7;i++){
    const a=i*2.4,r=.010+(i%2)*.009,h=.105+(i%3)*.013;
    const pencil=G(pencilCup,'Child upright pencil or crayon',Math.cos(a)*r,.015,Math.sin(a)*r);pencil.rotation.z=(i-3)*.035;
    C(pencil,'Colored pencil narrow shaft',.003,.003,h,0,h/2,0,pencilColors[i%5],6);
    C(pencil,'Pencil light wooden point',0,.003,.011,0,h+.0055,0,childWood,6);
  }
  const openBook=G(art,'Small open child book or drawing pad',-.153,k.height+.002,-.084);openBook.rotation.y=-.12;
  B(openBook,'Open child booklet under-cover',.235,.003,.152,0,.0015,0,bookGreen);
  for(const s of [-1,1]){
    const page=G(openBook,'Open booklet half',s*.058,.009,0);page.rotation.z=s*.065;
    B(page,'Booklet pale page',.113,.004,.145,0,0,0,paper);
    B(page,'Booklet small indistinct picture',.074,.0007,.045,0,.0027,-.025,s<0?coverBlue:coverRose);
    for(let j=0;j<3;j++)B(page,'Booklet unreadable line',.080,.0007,.0025,0,.0027,.018+j*.012,printInk);
  }
  const closedBook=G(art,'Green child tabletop book',.079,k.height+.001,.103);closedBook.rotation.y=.08;
  B(closedBook,'Green book bottom cover',.214,.002,.143,0,.001,0,bookGreen);
  B(closedBook,'Green book pale page block',.205,.012,.135,.002,.008,0,paper);
  B(closedBook,'Green book plain cover',.214,.002,.143,0,.015,0,bookGreen);
  tagged(art,1987);
  return {
    itemIds:['kitchen-breakfast-table',...layout.chairs.map(c=>c.id),'kitchen-kids-table',...layout.childChairs.map(c=>c.id),...layout.childStools.map(c=>c.id)],
    sourcePhotos:['IMG_0348.jpeg','IMG_0349.jpeg','IMG_0207.jpeg','IMG_0211.jpeg','IMG_0212.jpeg','IMG_0213.jpeg','IMG_0214.jpeg','IMG_0215.jpeg','IMG_0216.jpeg'],
    sourceVideoYear:layout.photoYear,laterApplicationYear:1987,eras:[1981,1987],
    sharedTableTransform:{...t},sharedChildTableTransform:{...k},
    breakfastChairCount:layout.chairs.length,childChairCount:layout.childChairs.length,childStoolCount:layout.childStools.length,
    earlierHeadSeat:{id:'kitchen-breakfast-highchair',replacesItemId:layout.highchair.replacesItemId,
      x:layout.highchair.x,z:layout.highchair.z,yaw:layout.highchair.yaw,head:layout.highchair.head},
    earlierChildFurniture:'Dark blue painted table and two low square backless dark blue stools',
    laterChildFurniture:'Light natural wood table and two small ladder-back chairs',
    childCorner:{...layout.childCorner},
    earlierTabletop:'Blue placemats, pewter bowl with pierced handle, condiment tray and brass flower vase',
    laterTabletop:'Two woven plant baskets, pale handled caddy, papers and magazines, two small clear shakers',
    laterChildTabletop:'Small open book, plain green book, pencil and crayon cup',
    earlierTabletopParts:['Blue placemat','Brass bud vase','Breakfast tray','Hollow pewter breakfast bowl','Flat pierced pewter handle'],
    laterTabletopParts:['Basket horizontal woven strand','Caddy pale raised hand grip','Magazine cover pale ground','Loose cream paper sheet','Small clear shaker body'],
    laterChildTabletopParts:['Pencil cup hollow pale ceramic body','Booklet pale page','Green book plain cover'],
    dimensionsEstimated:true,
    notes:'The main breakfast table and its chairs retain their shared geometry and footprint, with year-specific tabletop belongings. The small child table occupies the fitted corner left of the backyard door in both years: dark blue with backless stools in 1981, light wood with ladder-back chairs in 1987. Both sets leave the door swing clear. The 1986 video informs the later-year state; unreadable print, brands and plant species are not asserted.'
  };
}
