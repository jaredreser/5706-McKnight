/* IMG_0307, IMG_0309 and IMG_0310 resolve two different low barriers:
 * galvanized chain link on the west shared boundary and the family's wooden
 * double gate across the driveway. Both gate leaves stand open toward the
 * street in the photographs. The hidden rear continuation, exact sizes and
 * concealed fittings are inferred; the parcel and paved drive are unchanged. */
export function buildWestDrivewayFence(THREE,site,{groundY=site.yardHeight??.15}={}){
  const group=new THREE.Group();group.name='photographed-west-driveway-boundary';
  group.userData.keepColor=true;
  const cfg=site.drivewayGate??{},x=site.lot.x0,z0=site.lot.z0;
  const gateZ=cfg.z??site.fenceWestFrontZ??-12.00,chainHeight=site.fenceWestHeight??1.07;
  const gateHeight=cfg.height??1.10,clearance=cfg.groundClearance??.06,openDegrees=cfg.openDegrees??87;
  const wallX=site.house.main.x0+(site.house.wallInset??.34);
  const eastX=wallX-(cfg.eastPostOffsetFromBrick??.30),angle=openDegrees*Math.PI/180;
  const sourcePhotos=['IMG_0307.jpeg','IMG_0309.jpeg','IMG_0310.jpeg'];
  const eras=[1981,1987,2026],colliders=[];
  let seed=3070910;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function material(name,color,roughness,metalness=0){
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=name;m.userData.keepColor=true;return m;
  }
  const mat={
    zinc:material('West low fence weathered galvanized steel',0xa4aaa5,.52,.62),
    wire:material('West low fence fine galvanized chain-link wire',0x9da59e,.59,.57),
    wood:material('Driveway gate warm brown timber',0x93613c,.96),
    frame:material('Driveway gate darker brown rear timber braces',0x6e472e,.96),
    post:material('Driveway gate dark brown timber posts',0x513524,.94),
    iron:material('Driveway gate dark iron hinges and latch',0x3a403b,.68,.55),
    nail:material('Driveway gate recessed galvanized fastenings',0x727b73,.61,.56),
  };
  // The grain is a subtle material detail, independent of grounds.js's
  // planting random stream. Geometry and layout work without a canvas too.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=512;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#a77850';ctx.fillRect(0,0,128,512);
      for(let i=0;i<240;i++){
        const xx=random()*128,yy=random()*512,h=25+random()*235;
        ctx.strokeStyle=i%3?'rgba(62,36,20,.18)':'rgba(226,184,137,.24)';ctx.lineWidth=.35+random()*1.1;
        ctx.beginPath();ctx.moveTo(xx,yy);ctx.bezierCurveTo(xx-2,yy+h*.32,xx+2,yy+h*.75,xx+random()*3-1.5,yy+h);ctx.stroke();
      }
      const texture=new THREE.CanvasTexture(canvas);texture.name='Driveway gate restrained vertical wood grain';
      texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
      mat.wood.map=texture;mat.wood.color.setHex(0xe9d1b6);mat.wood.bumpMap=texture;mat.wood.bumpScale=.002;
      mat.frame.map=texture;mat.frame.color.setHex(0xc8ac8b);
      mat.post.map=texture;mat.post.color.setHex(0x9c775a);
    }
  }
  // Board variation uses a separate fixed seed so a no-DOM geometry audit
  // sees the very same layout as the browser that paints the optional grain.
  seed=3100307;
  const mesh=(p,n,g,m)=>{const o=new THREE.Mesh(g,m);o.name=n;o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
  function box(p,n,w,h,d,xx,yy,zz,m){const o=mesh(p,n,new THREE.BoxGeometry(w,h,d),m);o.position.set(xx,yy,zz);return o;}
  function rod(p,n,a,b,r,m,s=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=mesh(p,n,new THREE.CylinderGeometry(r,r,delta.length(),s),m);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function beam(p,n,a,b,width,depth,m){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=box(p,n,width,delta.length(),depth,0,0,0,m);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function instanceSegments(parent,name,segments,geometry,material){
    const batch=new THREE.InstancedMesh(geometry,material,segments.length),dummy=new THREE.Object3D();
    const up=new THREE.Vector3(0,1,0),start=new THREE.Vector3(),end=new THREE.Vector3(),delta=new THREE.Vector3();
    batch.name=name;batch.castShadow=true;batch.receiveShadow=true;
    segments.forEach((s,i)=>{
      start.fromArray(s.a);end.fromArray(s.b);delta.copy(end).sub(start);
      dummy.position.copy(start).add(end).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,delta.clone().normalize());
      dummy.scale.set(s.radius,delta.length(),s.radius);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
    });parent.add(batch);return batch;
  }
  // Each strand is a real thin cylinder. The space between the diamond
  // wires is empty: no background plane, alpha mask or opaque fence panel.
  const chain=new THREE.Group();chain.name='west-low-chain-link-fence';group.add(chain);
  const meshStart=z0+.015,meshEnd=gateZ-.047,length=meshEnd-meshStart;
  const bottom=.050,top=chainHeight-.053,meshHeight=top-bottom,pitch=.080,wireRadius=.00165,wires=[];
  for(let b=Math.floor(-meshHeight/pitch)*pitch;b<=length+meshHeight+pitch/2;b+=pitch){
    for(const slope of [1,-1]){
      const lo=slope===1?Math.max(0,b):Math.max(0,b-meshHeight);
      const hi=slope===1?Math.min(length,b+meshHeight):Math.min(length,b);
      if(hi-lo<.003)continue;
      const y=u=>slope===1?u-b:b-u,xx=x+slope*.0018;
      wires.push({a:[xx,groundY+bottom+y(lo),meshStart+lo],b:[xx,groundY+bottom+y(hi),meshStart+hi],radius:wireRadius});
    }
  }
  const fabric=instanceSegments(chain,'west-fence-chain-link-wires',wires,new THREE.CylinderGeometry(1,1,1,5,1,true),mat.wire);
  fabric.castShadow=false;
  const totalLength=gateZ-z0,bays=Math.ceil(totalLength/2.25),railY=groundY+chainHeight-.040;
  const posts=[],shafts=[],caps=[];
  for(let i=0;i<=bays;i++){
    const zz=z0+i*totalLength/bays;
    if(i>0&&i<bays){
      posts.push({x,z:zz,height:chainHeight});
      shafts.push({a:[x,groundY,zz],b:[x,groundY+chainHeight-.017,zz],radius:.024});
      caps.push([x,groundY+chainHeight-.020,zz]);
    }
    if(i<bays)shafts.push({a:[x,railY,zz],b:[x,railY,z0+(i+1)*totalLength/bays],radius:.018});
  }
  shafts.push({a:[x,groundY+.052,meshStart],b:[x,groundY+.052,meshEnd],radius:.0022});
  instanceSegments(chain,'west-fence-galvanized-posts-and-top-rail',shafts,new THREE.CylinderGeometry(1,1,1,12),mat.zinc);
  const capMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,7),mat.zinc,caps.length),dummy=new THREE.Object3D();
  capMesh.name='west-fence-rounded-post-caps';capMesh.castShadow=true;capMesh.receiveShadow=true;
  caps.forEach((p,i)=>{dummy.position.fromArray(p);dummy.rotation.set(0,0,0);dummy.scale.set(.0295,.019175,.0295);dummy.updateMatrix();capMesh.setMatrixAt(i,dummy.matrix);});chain.add(capMesh);
  for(const zz of [meshStart,meshEnd])box(chain,'West chain-link end tension bar',.007,top-bottom+.012,.016,x,groundY+(top+bottom)/2,zz,mat.zinc);
  colliders.push({name:'Low west shared chain-link boundary',type:'fence',boundary:'west',sectionId:'west-chain-link',
    minX:x-.033,maxX:x+.033,minZ:z0-.015,maxZ:gateZ+.015,minY:groundY,maxY:groundY+chainHeight,eras:[...eras],enabled:true});

  const gate=new THREE.Group();gate.name='open-wooden-driveway-gate';group.add(gate);
  const postWidth=.11,postTop=gateHeight+.070,postMetadata=[];
  for(const [side,xx] of [['west',x],['east',eastX]]){
    box(gate,`${side} driveway gate dark timber hinge post`,postWidth,postTop,postWidth,xx,groundY+postTop/2,gateZ,mat.post);
    box(gate,`${side} driveway gate dark post cap`,.118,.012,.118,xx,groundY+postTop-.006,gateZ,mat.iron);
    const c={name:`${side} wooden driveway gate hinge post`,type:'fence',boundary:'driveway-gate',sectionId:`driveway-gate-${side}-post`,
      minX:xx-.060,maxX:xx+.060,minZ:gateZ-.060,maxZ:gateZ+.060,minY:groundY,maxY:groundY+postTop,eras:[...eras],enabled:true};
    colliders.push(c);postMetadata.push({side,x:xx,z:gateZ,width:.118,topY:groundY+postTop,bounds:{min:[c.minX,c.minY,c.minZ],max:[c.maxX,c.maxY,c.maxZ]}});
  }
  const closedSpan=eastX-x,start=.066,end=closedSpan/2-.018,leafLength=end-start;
  const leafDefinitions=[{id:'driveway-gate-west-leaf',side:'west',x,yaw:-angle,back:-1},
    {id:'driveway-gate-east-leaf',side:'east',x:eastX,yaw:Math.PI+angle,back:1}];
  const leafMetadata=[];
  function batchStatic(parent){
    const buckets=new Map();
    for(const child of [...parent.children]){
      if(!child.isMesh||child.isInstancedMesh)continue;
      child.updateMatrix();const m=child.material;let b=buckets.get(m.uuid);
      if(!b){b={material:m,positions:[],normals:[],uvs:[],parts:[]};buckets.set(m.uuid,b);}
      const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();g.applyMatrix4(child.matrix);
      b.positions.push(...g.attributes.position.array);b.normals.push(...g.attributes.normal.array);b.uvs.push(...g.attributes.uv.array);b.parts.push(child.name);
      parent.remove(child);g.dispose();child.geometry.dispose();
    }
    for(const b of buckets.values()){
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));g.computeBoundingSphere();
      const o=mesh(parent,parent.name+': '+b.material.name,g,b.material);o.userData.parts=b.parts;
    }
  }
  function preciseBounds(object){
    object.updateWorldMatrix(true,true);const bounds=new THREE.Box3(),m=new THREE.Matrix4(),world=new THREE.Matrix4(),v=new THREE.Vector3();
    object.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh){o.getMatrixAt(i,m);world.multiplyMatrices(o.matrixWorld,m);}else world.copy(o.matrixWorld);
        for(let j=0;j<a.count;j++)bounds.expandByPoint(v.fromBufferAttribute(a,j).applyMatrix4(world));
      }});return{min:bounds.min.toArray(),max:bounds.max.toArray()};
  }
  const boardShape=new THREE.Shape();boardShape.moveTo(-.5,0);boardShape.lineTo(.5,0);boardShape.lineTo(.5,.990);
  boardShape.lineTo(.42,1);boardShape.lineTo(-.42,1);boardShape.lineTo(-.5,.990);boardShape.closePath();
  const boardGeometry=new THREE.ExtrudeGeometry(boardShape,{depth:1,bevelEnabled:false});boardGeometry.translate(0,0,-.5);
  const bp=boardGeometry.attributes.position,bn=boardGeometry.attributes.normal,buv=boardGeometry.attributes.uv;
  for(let i=0;i<bp.count;i++)buv.setXY(i,Math.abs(bn.getZ(i))>.5?bp.getX(i)+.5:bp.getZ(i)+.5,bp.getY(i));
  for(const def of leafDefinitions){
    const leaf=new THREE.Group();leaf.name=def.id;leaf.position.set(def.x,groundY,gateZ);leaf.rotation.y=def.yaw;gate.add(leaf);
    const count=Math.round(leafLength/.14),spacing=leafLength/count,boards=new THREE.InstancedMesh(boardGeometry,mat.wood,count),tint=new THREE.Color();
    boards.name=def.id+'-vertical-boards';boards.castShadow=true;boards.receiveShadow=true;
    for(let i=0;i<count;i++){
      dummy.position.set(start+(i+.5)*spacing,clearance,0);dummy.rotation.set(0,0,0);
      dummy.scale.set(spacing-.0045,gateHeight-clearance-.012+random()*.012,.024);dummy.updateMatrix();boards.setMatrixAt(i,dummy.matrix);
      const c=.83+random()*.18;tint.setRGB(c,c*(.98+random()*.02),c*(.94+random()*.03));boards.setColorAt(i,tint);
    }leaf.add(boards);
    const backZ=def.back*.035,lowRail=clearance+.15,upperRail=gateHeight-.24;
    for(const yy of [lowRail,upperRail])box(leaf,def.side+' gate horizontal back rail',leafLength-.02,.094,.046,(start+end)/2,yy,backZ,mat.frame);
    for(const xx of [start+.046,end-.046])box(leaf,def.side+' gate upright rear stile',.076,upperRail-lowRail+.08,.043,xx,(lowRail+upperRail)/2,def.back*.034,mat.frame);
    beam(leaf,def.side+' gate diagonal timber back brace',[start+.07,lowRail+.025,def.back*.037],[end-.07,upperRail-.025,def.back*.037],.088,.044,mat.frame);
    const nails=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0031,.0031,.002,6),mat.nail,count*2);
    nails.name=def.id+'-board-fasteners';const nailDirection=new THREE.Vector3(0,0,def.back);
    for(let i=0;i<count;i++)for(let j=0;j<2;j++){
      dummy.position.set(start+(i+.5)*spacing,[lowRail,upperRail][j],def.back*.060);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),nailDirection);dummy.scale.set(1,1,1);dummy.updateMatrix();nails.setMatrixAt(i*2+j,dummy.matrix);
    }leaf.add(nails);
    for(const yy of [lowRail,upperRail]){
      box(leaf,def.side+' gate dark strap hinge',.31,.040,.006,start+.13,yy,def.back*.062,mat.iron);
      rod(leaf,def.side+' gate vertical hinge barrel',[.027,yy-.052,0],[.027,yy+.052,0],.010,mat.iron,10);
      box(leaf,def.side+' gate hinge knuckle arm',.085,.025,.033,.050,yy,def.back*.021,mat.iron);
      for(const xx of [start+.045,start+.14,start+.24])rod(leaf,def.side+' gate small hinge bolt',[xx,yy,def.back*.063],[xx,yy,def.back*.069],.005,mat.nail,8);
    }
    box(leaf,def.side+' gate small latch plate',.067,.115,.006,end-.042,.63,def.back*.063,mat.iron);
    rod(leaf,def.side+' gate latch bar',[end-.10,.645,def.back*.070],[end+.012,.645,def.back*.070],.006,mat.iron,8);
    if(def.side==='east'){
      rod(leaf,'Driveway gate lifted drop bolt',[end-.045,.14,def.back*.066],[end-.045,.40,def.back*.066],.005,mat.iron,8);
      rod(leaf,'Driveway gate turned drop bolt handle',[end-.045,.40,def.back*.066],[end-.09,.40,def.back*.066],.005,mat.iron,8);
    }
    batchStatic(leaf);
    // The engine uses AABBs, so short overlapping slices follow each open
    // leaf instead of placing an invisible full-width barrier across the drive.
    const collisionStart=.008,collisionEnd=end+.019,segments=Math.ceil((collisionEnd-collisionStart)/.16);
    const depth0=def.back<0?-.078:-.015,depth1=def.back<0?.015:.078,co=Math.cos(def.yaw),si=Math.sin(def.yaw);
    const world=(u,v)=>[def.x+u*co+v*si,gateZ-u*si+v*co];
    for(let i=0;i<segments;i++){
      const a=collisionStart+(collisionEnd-collisionStart)*i/segments,b=collisionStart+(collisionEnd-collisionStart)*(i+1)/segments;
      const corners=[world(a,depth0),world(a,depth1),world(b,depth0),world(b,depth1)];
      colliders.push({name:def.side+' open wooden driveway gate leaf',type:'fence',boundary:'driveway-gate',sectionId:def.id,leafId:def.id,segment:i,
        minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1])),
        minY:groundY+clearance-.012,maxY:groundY+gateHeight+.003,eras:[...eras],enabled:true});
    }
    const bounds=preciseBounds(leaf);
    const leafInfo={id:def.id,side:def.side,hinge:[def.x,groundY,gateZ],yaw:def.yaw,openDegrees,opensToward:'south / +Z / street',
      width:leafLength,height:gateHeight-clearance,groundClearance:clearance,boardCount:count,backRails:2,diagonalBraces:1,
      polygon:[world(start,-.012),world(end,-.012),world(end,.012),world(start,.012)],bounds,colliderSegments:segments};
    leaf.userData={keepColor:true,gateLeaf:leafInfo,eras:[...eras],staticOpen:true};leafMetadata.push(leafInfo);
  }
  batchStatic(chain);batchStatic(gate);
  const west=leafMetadata[0],east=leafMetadata[1];
  const westLimit=Math.max(west.bounds.max[0],x+.060),eastLimit=Math.min(east.bounds.min[0],eastX-.060);
  const pavedLane={minX:-11.65,maxX:-8.48,width:3.17};
  const collisionWestLimit=Math.max(...colliders.filter(c=>c.leafId===west.id||c.sectionId==='driveway-gate-west-post').map(c=>c.maxX));
  const collisionEastLimit=Math.min(...colliders.filter(c=>c.leafId===east.id||c.sectionId==='driveway-gate-east-post').map(c=>c.minX));
  const metadata={id:'west-driveway-boundary',sourcePhotos,dimensionsEstimated:true,parcelChanged:false,eras,
    chainLink:{id:'west-chain-link',path:[[x,z0],[x,gateZ]],groundY,height:chainHeight,topY:groundY+chainHeight,
      meshPath:[[x,meshStart],[x,meshEnd]],meshBottomY:groundY+bottom,meshTopY:groundY+top,diamondPitch:pitch,wireRadius,
      strandCount:wires.length,posts,opaqueBackground:false,sharedNorthPost:'Existing north timber fence corner post',sharedSouthPost:'West wooden driveway gate hinge post',
      visiblePhotoBasis:'Low chain-link boundary north of the open timber gate',hiddenRearContinuationInferred:true},
    gate:{id:'wooden-driveway-gate',z:gateZ,height:gateHeight,groundY,closedSpan,finish:'Warm brown natural timber',staticOpen:true,interactive:false,posts:postMetadata,leaves:leafMetadata,
      opening:{visualMinX:westLimit,visualMaxX:eastLimit,visualClearWidth:eastLimit-westLimit,
        colliderMinX:collisionWestLimit,colliderMaxX:collisionEastLimit,colliderClearWidth:collisionEastLimit-collisionWestLimit,
        pavedLane,pavedLaneUnobstructed:collisionWestLimit<pavedLane.minX&&collisionEastLimit>pavedLane.maxX},
      endpointBasis:'Gate line at -12.00 m, just north of the buffet window north jamb at -11.88 m; exact photograph alignment is estimated'},
    collisionSections:colliders,
    notes:'The overlong solid west fence is replaced, with no fence continuing toward the street south of the gate line apart from the two photographed open leaves. Both low barriers persist with the existing boundary-era behavior. Heights, hidden construction and the rear continuation remain inferred.'};
  group.userData={...group.userData,westDrivewayBoundary:metadata,sourcePhotos:[...sourcePhotos],eras:[...eras]};
  chain.userData.boundaryFence={id:'west-fence',path:[[x,z0],[x,gateZ]],groundY,height:chainHeight,finish:'Open galvanized chain link',sourcePhotos:[...sourcePhotos],collisionSections:colliders.filter(c=>c.boundary==='west')};
  gate.userData.drivewayGate=metadata.gate;
  return{group,colliders,metadata};
}
