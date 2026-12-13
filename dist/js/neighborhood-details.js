/* Named neighboring mailboxes and Clinky's remembered bicycle ramp.
 * Names/relative homes follow Jared's confirmation. Sizes are interpretations.
 */
export const NEIGHBOR_MAILBOXES=Object.freeze([
  {surname:'Cluckman',lotId:'south-2'},{surname:'Christman',lotId:'south-4'},
  {surname:'Clinky',lotId:'north-west-2'},{surname:'Gold',lotId:'north-west-4'},
]);
const letters={
  A:['01110','10001','10001','11111','10001','10001','10001'],C:['01111','10000','10000','10000','10000','10000','01111'],
  D:['11110','10001','10001','10001','10001','10001','11110'],G:['01111','10000','10000','10111','10001','10001','01111'],
  H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],
  K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],
  M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],
  O:['01110','10001','10001','10001','10001','10001','01110'],R:['11110','10001','10001','11110','10100','10010','10001'],
  S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],
  U:['10001','10001','10001','10001','10001','10001','01110'],Y:['10001','10001','01010','00100','00100','00100','00100'],
};

export function buildNeighborhoodDetails(THREE,site){
  const group=new THREE.Group();group.name='Named neighborhood mailboxes and bicycle ramp';group.userData.monochrome=true;
  const mailGroup=new THREE.Group();mailGroup.name='Four remembered family mailboxes';mailGroup.userData.monochrome=true;group.add(mailGroup);
  const rampGroup=new THREE.Group();rampGroup.name='Clinky wooden bicycle ramp in 1987';rampGroup.userData={keepColor:true,eras:[1987]};group.add(rampGroup);
  const material=(name,color,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.78,...extra});m.name=name;m.userData.monochrome=true;return m;};
  const metal=material('Neighbor mailbox muted galvanized metal',0x6f7776,{metalness:.42,roughness:.55});
  const black=material('Neighbor mailbox dark name plates and seams',0x1e2626),white=material('Readable mailbox surname letters',0xf2eedb);
  const flag=material('Mailbox raised red signal flag',0x9e3b2d),wood=material('Weathered mailbox post timber',0x95816a);
  const rampWood=material('Clinky ramp warm timber planks',0xb18b5e),rampSide=material('Clinky ramp darker plywood and braces',0x8d714e);
  const batches=new Map(),dummy=new THREE.Object3D(),world=new THREE.Matrix4();
  function add(parent,label,geometry,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    parent.updateWorldMatrix(true,false);dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(1,1,1);dummy.updateMatrix();world.multiplyMatrices(parent.matrixWorld,dummy.matrix);
    const g=geometry.index?geometry.toNonIndexed():geometry.clone();g.applyMatrix4(world);
    const key=parent===rampGroup?'ramp:'+mat.uuid:'mail:'+mat.uuid;
    if(!batches.has(key))batches.set(key,{target:parent===rampGroup?rampGroup:mailGroup,mat,positions:[],normals:[],uvs:[],parts:[]});
    const b=batches.get(key),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){b.positions.push(p.getX(i),p.getY(i),p.getZ(i));b.normals.push(n.getX(i),n.getY(i),n.getZ(i));b.uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);}
    b.parts.push(label);g.dispose();geometry.dispose();
  }
  const box=(p,label,w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>add(p,label,new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  const colliders=[],mailboxes=[];
  function namePlate(parent,surname,x,y,z,width,yaw=0){
    const plane=new THREE.Group();plane.position.set(x,y,z);plane.rotation.y=yaw;parent.add(plane);plane.updateWorldMatrix(true,false);
    box(plane,`${surname} dark surname plate`,width,.102,.012,0,0,0,black);
    const word=surname.toUpperCase(),pixel=Math.min(.0116,(width-.035)/(word.length*6-1)),span=(word.length*6-1)*pixel;
    for(let i=0;i<word.length;i++)for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(letters[word[i]][row][col]==='1')add(plane,`Surname ${surname}: ${word[i]}`,new THREE.PlaneGeometry(pixel*.96,pixel*.96),white,-span/2+(i*6+col+.5)*pixel,(3-row)*pixel,.0068);
    parent.remove(plane);
  }
  for(const assignment of NEIGHBOR_MAILBOXES){
    const lot=site.neighborhood.lots.find(entry=>entry.id===assignment.lotId);if(!lot)continue;
    const x=lot.doorX+1.25,z=lot.side==='north'?site.street.z0-.50:site.street.z1+.50,y=site.yardHeight+.002,yaw=lot.facing===1?0:Math.PI;
    const p=new THREE.Group();p.position.set(x,y,z);p.rotation.y=yaw;mailGroup.add(p);
    box(p,`${assignment.surname} mailbox timber post`,.115,.94,.115,0,.47,-.10,wood);
    box(p,`${assignment.surname} mailbox support arm`,.12,.085,.64,0,.895,0,wood);
    const shape=new THREE.Shape();shape.moveTo(-.135,0);shape.lineTo(.135,0);shape.lineTo(.135,.14);shape.absarc(0,.14,.135,0,Math.PI,false);shape.lineTo(-.135,0);
    const shell=new THREE.ExtrudeGeometry(shape,{depth:.55,bevelEnabled:true,bevelSegments:1,bevelSize:.005,bevelThickness:.004,steps:1,curveSegments:14});shell.translate(0,0,-.275);
    add(p,`${assignment.surname} rounded-top mailbox`,shell,metal,0,.94,0);
    box(p,`${assignment.surname} hinged door lower seam`,.25,.012,.010,0,.949,.282,black);
    box(p,`${assignment.surname} small door latch`,.045,.022,.027,0,1.187,.291,metal);
    box(p,`${assignment.surname} flag stem`,.012,.17,.016,.147,1.055,-.03,flag);
    box(p,`${assignment.surname} red mail flag`,.016,.060,.092,.147,1.13,.006,flag);
    namePlate(p,assignment.surname,.142,1.046,0,.48,Math.PI/2);
    namePlate(p,assignment.surname,-.142,1.046,0,.48,-Math.PI/2);
    mailGroup.remove(p);
    const id=`mailbox-${assignment.surname.toLowerCase()}`;
    const postZ=z-.10*Math.cos(yaw);
    colliders.push({name:`${assignment.surname} mailbox post`,itemId:id,type:'neighborhood-mailbox',enabled:true,minX:x-.075,maxX:x+.075,minZ:postZ-.075,maxZ:postZ+.075,minY:y,maxY:y+.94},
      {name:`${assignment.surname} mailbox`,itemId:id,type:'neighborhood-mailbox',enabled:true,minX:x-.28,maxX:x+.28,minZ:z-.31,maxZ:z+.31,minY:y+.77,maxY:y+1.23});
    mailboxes.push({...assignment,id,anchor:[x,y,z],yaw,displayText:assignment.surname,lettering:'Readable uppercase vector lettering on the two sides only; no street-facing name sign',eras:[1981,1987,2026],estimatedPlacement:true});
  }

  const clinky=site.neighborhood.lots.find(lot=>lot.id==='north-west-2');
  const ramp={id:'clinky-bicycle-ramp',hostLotId:'north-west-2',x:clinky.houseX+3.94,z:site.street.z0+.88,y:site.roadY,yaw:Math.PI/2,
    length:2.10,width:1.18,rise:.58,startHeight:.025,eras:[1987],kind:'wooden-bicycle-jump',allowedKind:'bicycle'};
  rampGroup.position.set(ramp.x,ramp.y,ramp.z);rampGroup.rotation.y=ramp.yaw;
  const slope=ramp.rise/ramp.length,angle=Math.atan(slope),deckLength=Math.hypot(ramp.length,ramp.rise);
  for(let i=0;i<10;i++){
    const progress=(i+.5)/10,z=ramp.length/2-progress*ramp.length,y=ramp.startHeight+progress*ramp.rise-.017;
    box(rampGroup,'Timber ramp deck plank',ramp.width,.034,deckLength/10-.008,0,y,z,rampWood,angle);
    for(const side of [-1,1])add(rampGroup,'Small nail in wooden ramp',new THREE.CylinderGeometry(.005,.005,.003,8),metal,side*.48,y+.020,z,angle);
  }
  for(const x of [-.51,.51]){
    const v=[],idx=[];for(const dx of [-.018,.018])v.push(x+dx,0,ramp.length/2-.02,x+dx,0,-ramp.length/2+.02,x+dx,ramp.rise+.012,-ramp.length/2+.02);
    idx.push(0,2,1,3,4,5,0,1,4,0,4,3,1,2,5,1,5,4,2,0,3,2,3,5);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(rampGroup,'Triangular plywood ramp side',g,rampSide);
  }
  for(const z of [-.92,-.30,.40,.94]){
    const height=Math.max(.008,Math.min(.065,ramp.startHeight+(ramp.length/2-z-.043)*slope-.034));
    box(rampGroup,'Grounded ramp cross brace',1.06,height,.085,0,height/2,z,rampSide);
  }
  // Twelve short solids approximate the real wedge for pedestrians and cars.
  // Only a correctly aligned riding bicycle may follow its sloping surface.
  for(let i=0;i<12;i++){
    const a=i*ramp.length/12,b=(i+1)*ramp.length/12;
    const c=Math.cos(ramp.yaw),s=Math.sin(ramp.yaw);
    const corners=[[-ramp.width/2,ramp.length/2-a],[ramp.width/2,ramp.length/2-a],
      [-ramp.width/2,ramp.length/2-b],[ramp.width/2,ramp.length/2-b]]
      .map(([x,z])=>[ramp.x+x*c+z*s,ramp.z-x*s+z*c]);
    colliders.push({name:'Clinky wooden bicycle ramp',itemId:ramp.id,rampId:ramp.id,type:'bicycle-ramp',eras:[1987],enabled:true,
      minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1])),minY:ramp.y,maxY:ramp.y+ramp.startHeight+ramp.rise*(i+1)/12});
  }
  // World coordinates are baked into these small persistent batches.
  rampGroup.position.set(0,0,0);rampGroup.rotation.set(0,0,0);
  for(const b of batches.values()){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));g.computeBoundingBox();g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,b.mat);mesh.name=b.mat.name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={monochrome:b.target!==rampGroup,keepColor:b.target===rampGroup,parts:b.parts};b.target.add(mesh);
  }
  let era=1987;
  ramp.isAvailable=year=>{for(let node=rampGroup;node;node=node.parent)if(!node.visible)return false;return era===1987&&(year===undefined||year===1987);};
  function setEra(year){if(![1981,1987,2026].includes(Number(year)))throw new Error('Choose 1981, 1987 or 2026.');era=Number(year);rampGroup.visible=era===1987;for(const c of colliders)if(c.rampId)c.enabled=era===1987;return era;}
  const metadata={mailboxes,ramp:{...ramp,isAvailable:undefined,forward:[-1,0],slope,keepColor:true,placement:'In the street beside the north curb, launching westward',launch:'Automatic bicycle takeoff while riding up the wedge; no extra action key',dimensionsEstimated:true},source:'User-confirmed family surnames and relative homes; mailbox and ramp construction are procedural interpretations.'};
  group.userData.metadata=metadata;setEra(1987);
  return{group,colliders,ramps:[ramp],metadata,setEra};
}
