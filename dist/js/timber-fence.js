// Shared construction for the photographed north/east timber boundaries.
// Distances run along the fixed parcel edge; each section has a level top.
export function buildTimberFence(THREE,{id,name,from,to,groundY,sections,finish='cedar',sourcePhotos=[],omitEndPost=false,cornerStartPost=false}){
  const group=new THREE.Group();group.name=name;
  const dx=to[0]-from[0],dz=to[1]-from[1],length=Math.hypot(dx,dz),tx=dx/length,tz=dz/length;
  const nx=-tz,nz=tx,yaw=Math.atan2(-dz,dx);
  const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const random=rng(finish==='weathered'?30331:23624),grainRandom=rng(finish==='weathered'?30317:8236);
  const weathered=finish==='weathered';
  const wood=new THREE.MeshStandardMaterial({color:weathered?0xa59c8c:0xc5a078,roughness:.97});
  wood.name=weathered?'North fence weathered gray-brown timber':'East fence sun-faded natural cedar';
  wood.userData.keepColor=true;
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle=weathered?'#a59c8c':'#c7a57d';ctx.fillRect(0,0,256,1024);
      for(let i=0;i<520;i++){
        const x=grainRandom()*256,y=grainRandom()*1024,h=40+grainRandom()*430;
        ctx.strokeStyle=i%3?(weathered?'rgba(68,61,51,.17)':'rgba(99,66,41,.12)'):(weathered?'rgba(232,227,210,.22)':'rgba(251,231,192,.25)');
        ctx.lineWidth=.45+grainRandom()*2.3;ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x-4,y+h*.3,x+4,y+h*.7,x+(grainRandom()-.5)*8,y+h);ctx.stroke();
      }
      for(const [x,y]of [[73,255],[181,719]])for(let r=1;r<=5;r++){
        ctx.strokeStyle=weathered?'rgba(66,60,52,.18)':'rgba(100,66,42,.15)';ctx.lineWidth=1;
        ctx.beginPath();ctx.ellipse(x,y,r*2,r*5.7,.04,0,Math.PI*2);ctx.stroke();
      }
      const texture=new THREE.CanvasTexture(canvas);texture.name=id+' original vertical timber grain';
      texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
      wood.color.set(0xffffff);wood.map=texture;wood.bumpMap=texture;wood.bumpScale=.005;
    }
  }
  const railWood=wood.clone();railWood.name=id+' weathered supporting timber';railWood.color.set(weathered?0x898374:0xa98b6d);railWood.userData.keepColor=true;
  const hardware=new THREE.MeshStandardMaterial({color:0x74695b,roughness:.84,metalness:.4});hardware.name=id+' small weathered nail heads';hardware.userData.keepColor=true;
  const shape=new THREE.Shape();
  shape.moveTo(-.5,0);shape.lineTo(.5,0);shape.lineTo(.5,.985);shape.lineTo(.34,1);shape.lineTo(-.34,1);shape.lineTo(-.5,.985);shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:1});geometry.translate(0,0,-.5);
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getZ(i))>.5?p.getX(i)+.5:p.getZ(i)+.5,p.getY(i));
  const layout=sections.map((section,index)=>({...section,index,length:section.end-section.start,boardCount:Math.max(1,Math.round((section.end-section.start)/.153))}));
  const count=layout.reduce((total,s)=>total+s.boardCount,0);
  const boards=new THREE.InstancedMesh(geometry,wood,count);
  boards.name=id+(weathered?'-weathered-vertical-boards':'-clipped-vertical-boards');boards.castShadow=true;boards.receiveShadow=true;
  const nails=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0032,.0032,.0024,6),hardware,count*2);nails.name=id+'-board-fastenings';
  const dummy=new THREE.Object3D(),tint=new THREE.Color(),normal=new THREE.Vector3(nx,0,nz);
  const position=(distance,offset,y)=>[from[0]+tx*distance+nx*offset,y,from[1]+tz*distance+nz*offset];
  let boardIndex=0;
  for(const section of layout){
    const spacing=section.length/section.boardCount;
    section.firstBoard=boardIndex;section.boardTopY=[Infinity,-Infinity];
    for(let i=0;i<section.boardCount;i++){
      const distance=section.start+(i+.5)*spacing,boardHeight=section.height-.032+(random()-.5)*.012,offset=.014+(random()-.5)*.008;
      dummy.position.set(...position(distance,offset,groundY+.026));dummy.rotation.set(0,yaw,0);
      dummy.scale.set(spacing-.009-random()*.007,boardHeight,.024);dummy.updateMatrix();boards.setMatrixAt(boardIndex,dummy.matrix);
      const tone=.83+random()*.23;tint.setRGB(tone,tone*(.97+random()*.04),tone*(.92+random()*.06));boards.setColorAt(boardIndex,tint);
      const topY=groundY+.026+boardHeight;section.boardTopY[0]=Math.min(section.boardTopY[0],topY);section.boardTopY[1]=Math.max(section.boardTopY[1],topY);
      for(let rail=0;rail<2;rail++){
        dummy.position.set(...position(distance,offset+.013,groundY+section.height*[.225,.73125][rail]));
        dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);dummy.scale.set(1,1,1);dummy.updateMatrix();nails.setMatrixAt(boardIndex*2+rail,dummy.matrix);
      }
      boardIndex++;
    }
  }
  group.add(boards,nails);
  // Adjacent height sections share one full-height post at the abrupt step.
  const stations=new Map();
  for(const section of layout){
    const bays=Math.max(1,Math.ceil(section.length/2.35));
    for(let i=0;i<=bays;i++){
      const distance=section.start+section.length*i/bays,key=distance.toFixed(8);
      if(omitEndPost&&Math.abs(distance-length)<1e-8)continue;
      const old=stations.get(key);
      if(!old||old.height<section.height)stations.set(key,{distance,height:section.height});
    }
  }
  const postList=[...stations.values()].sort((a,b)=>a.distance-b.distance);
  const unitBox=new THREE.BoxGeometry(1,1,1),posts=new THREE.InstancedMesh(unitBox,railWood,postList.length);
  posts.name=id+'-square-posts';posts.castShadow=true;posts.receiveShadow=true;
  postList.forEach((post,i)=>{
    const corner=cornerStartPost&&post.distance===0,width=corner?.10:.085,offset=corner?-.025:-.030;
    dummy.position.set(...position(post.distance,offset,groundY+post.height/2));dummy.rotation.set(0,yaw,0);dummy.scale.set(width,post.height,width);dummy.updateMatrix();posts.setMatrixAt(i,dummy.matrix);
    Object.assign(post,{width,center:position(post.distance,offset,groundY+post.height/2),topY:groundY+post.height});
  });
  const rails=new THREE.InstancedMesh(unitBox,railWood,layout.length*2);rails.name=id+'-horizontal-supports';rails.castShadow=true;rails.receiveShadow=true;
  layout.forEach((section,i)=>{
    for(let rail=0;rail<2;rail++){
      dummy.position.set(...position((section.start+section.end)/2,-.021,groundY+section.height*[.225,.73125][rail]));
      dummy.rotation.set(0,yaw,0);dummy.scale.set(section.length,.09,.042);dummy.updateMatrix();rails.setMatrixAt(i*2+rail,dummy.matrix);
    }
  });
  group.add(posts,rails);
  const collisionSections=layout.map((section,index)=>{
    // Keep the broad boundary solid. At a height step, the tall collision
    // extends only to the shared post edge rather than over the lower bay.
    const startPad=index===0?.075:.0425,endPad=index===layout.length-1?.075:.0425;
    const corners=[position(section.start-startPad,-.075,groundY),position(section.start-startPad,.075,groundY),position(section.end+endPad,-.075,groundY),position(section.end+endPad,.075,groundY)];
    return {name:section.name,sectionId:section.id,minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),minZ:Math.min(...corners.map(p=>p[2])),maxZ:Math.max(...corners.map(p=>p[2])),minY:groundY,maxY:groundY+section.height};
  });
  group.userData={keepColor:true,sourcePhotos:[...sourcePhotos],boardCount:count,heightMetres:Math.max(...layout.map(s=>s.height)),
    boundaryFence:{id,path:[from.slice(),to.slice()],groundY,length,finish,sourcePhotos:[...sourcePhotos],dimensionsEstimated:true,boundaryChanged:false,
      sections:layout.map(s=>({id:s.id,name:s.name,from:position(s.start,0,groundY),to:position(s.end,0,groundY),length:s.length,height:s.height,topY:groundY+s.height,firstBoard:s.firstBoard,boardCount:s.boardCount,boardTopY:s.boardTopY})),
      posts:postList,collisionSections,omitEndPost,cornerStartPost,
      notes:'Photo-informed vertical boards, subtle clipped corners, narrow timber gaps and supporting rails. Heights and the return length are estimates; the aerial parcel line is unchanged.'}};
  return group;
}
