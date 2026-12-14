import {createFurnishingKit} from './furnishing-kit.js';

// The actual packaging images are supplied by the asset loader. Rectangles
// use normalized texture UVs [u0,v0,u1,v1], with V=0 at the image bottom.
// Separate spine scans and one shared atlas both use the same case geometry.
export function buildDisneyVHSBox(THREE,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Disney VHS collection beside the television');
  const eras=[1987],roomId='family',rugTop=.0078;
  const crateAnchor={x:-1.14,z:-10.65,yaw:0},flatAnchor={x:-.79,z:-10.64,yaw:.13};
  const crateWidth=.38,crateDepth=.18,baseThickness=.012,caseWidth=.135,caseHeight=.212,caseThickness=.030;
  const wood=kit.material('VHS box honey-colored solid wood',0xb68b58,{roughness:.64});
  const endWood=kit.material('VHS box exposed wood end grain',0xa77b49,{roughness:.69});
  const pegs=kit.material('VHS box small wooden joinery pegs',0x8e6239,{roughness:.73});
  const white=kit.material('Disney VHS warm white molded clamshell',0xf0ece0,{roughness:.46,wood:false});
  const black=kit.material('Disney VHS black molded clamshell',0x242422,{roughness:.43,wood:false});
  const whiteSeam=kit.material('White VHS narrow closing seam',0xa9a69e,{roughness:.66,wood:false});
  const blackSeam=kit.material('Black VHS narrow closing seam',0x101110,{roughness:.67,wood:false});
  const plainSleeve=kit.material('VHS unprinted paper insert fallback',0xe4dfd3,{roughness:.63,wood:false});
  function outline(w,h,r,Shape=THREE.Shape,cx=0,cy=0){
    const s=new Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);
    s.moveTo(cx-x+r,cy-y);s.lineTo(cx+x-r,cy-y);s.quadraticCurveTo(cx+x,cy-y,cx+x,cy-y+r);
    s.lineTo(cx+x,cy+y-r);s.quadraticCurveTo(cx+x,cy+y,cx+x-r,cy+y);s.lineTo(cx-x+r,cy+y);
    s.quadraticCurveTo(cx-x,cy+y,cx-x,cy+y-r);s.lineTo(cx-x,cy-y+r);s.quadraticCurveTo(cx-x,cy-y,cx-x+r,cy-y);s.closePath();return s;
  }
  function rounded(p,name,w,h,d,x,y,z,mat,r=.003){
    const bevel=Math.min(.0015,w/8,h/8,d/8);
    const g=new THREE.ExtrudeGeometry(outline(w-2*bevel,h-2*bevel,Math.max(.0005,r-bevel)),{
      depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:4});
    g.translate(0,0,-d/2+bevel);return kit.mesh(p,name,g,mat,x,y,z);
  }
  const artworkMaterials=new Map();
  function artworkMaterial(name,texture){
    if(!texture)return plainSleeve;
    if(artworkMaterials.has(texture))return artworkMaterials.get(texture);
    const mat=kit.material(name,0xffffff,{roughness:.57,wood:false});mat.map=texture;mat.needsUpdate=true;artworkMaterials.set(texture,mat);return mat;
  }
  function artwork(p,name,w,h,x,y,z,mat,rect=[0,0,1,1],yaw=0){
    const [u0,v0,u1,v1]=rect;
    if(![u0,v0,u1,v1].every(Number.isFinite)||u0<0||v0<0||u1>1||v1>1||u1<=u0||v1<=v0)throw new Error('Invalid VHS artwork UV rectangle: '+name);
    const g=new THREE.ShapeGeometry(outline(w,h,.0015),3),uv=g.attributes.uv,pos=g.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,u0+(pos.getX(i)/w+.5)*(u1-u0),v0+(pos.getY(i)/h+.5)*(v1-v0));
    const m=kit.mesh(p,name,g,mat,x,y,z);m.rotation.y=yaw;m.castShadow=false;return m;
  }
  const box=kit.item({id:'family-disney-vhs-box',name:'Small wooden box holding ten Disney VHS cases',roomId,eras,...crateAnchor,
    width:crateWidth,depth:crateDepth+.003,height:.122,bottom:rugTop,category:'detail',symbol:'box',collide:false,supportId:'family-geometric-rug',supportTopAboveFloor:rugTop,
    tapeCount:10,notes:'Jared’s requested wooden VHS box beside the television. The low front leaves the original spine labels visible. Estimated size and floor placement keep the television, right speaker and central room circulation clear.'});
  rounded(box,'Solid wood bottom of VHS box',crateWidth,baseThickness,crateDepth,0,baseThickness/2,0,wood,.0025);
  rounded(box,'Low front plank exposing VHS spines',crateWidth,.073,.009,0,baseThickness+.073/2,.0855,wood,.0025);
  rounded(box,'Taller rear plank of VHS box',crateWidth,.110,.009,0,baseThickness+.110/2,-.0855,wood,.0025);
  for(const side of [-1,1]){
    const shape=outline(.160,.108,.002);
    shape.holes.push(outline(.061,.019,.008,THREE.Path,0,.028));
    const g=new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,curveSegments:6});g.translate(0,0,-.003);
    const end=kit.mesh(box,'Wooden box end with open handhold',g,endWood,side*.186,.067,0);end.rotation.y=Math.PI/2;
    for(const y of [.031,.066]){
      const plug=kit.cylinder(box,'Small flush wooden joinery peg',.0018,.0018,.0015,side*.170,y,.0904,pegs,8);plug.rotation.x=Math.PI/2;
    }
  }
  // One canonical upright cover shape has its printed front facing local +Z.
  // Rotating it puts the narrow labeled spine toward the middle of the room.
  function caseModel(p,descriptor,{flat=false,frontTexture=null,frontRect=null}={}){
    const q=new THREE.Group();q.name=descriptor.title+' clamshell case';p.add(q);
    if(flat){q.rotation.x=-Math.PI/2;q.position.y=caseThickness/2+.0002;}else{q.rotation.y=-Math.PI/2;q.position.y=caseHeight/2;}
    const dark=descriptor.caseColor==='black'||descriptor.caseColor===0x000000;
    const shell=dark?black:white,seam=dark?blackSeam:whiteSeam,gap=.0004,half=(caseThickness-gap)/2;
    for(const side of [-1,1])rounded(q,'Rounded '+(dark?'black':'white')+' VHS clamshell half',caseWidth,caseHeight,half,0,0,side*(caseThickness+gap)/4,shell,.0045);
    rounded(q,'Recessed clamshell closing seam',caseWidth-.004,caseHeight-.004,.00045,0,0,0,seam,.003);
    for(const y of [-.049,.049])kit.box(q,'Small VHS case closure recess',.001,.009,.005,-caseWidth/2+.0004,y,0,seam);
    const spineTexture=descriptor.spineTexture??(flat?null:assets.disneyVHSSpinesTexture);
    const spineMat=artworkMaterial('Original VHS spine: '+descriptor.id,spineTexture);
    artwork(q,descriptor.title+' original spine label',caseThickness-.0034,caseHeight-.010,caseWidth/2+.0002,0,0,spineMat,descriptor.spineRect,Math.PI/2);
    const cover=frontTexture??descriptor.frontTexture,coverRect=frontRect??descriptor.frontRect;
    artwork(q,descriptor.title+' original front cover',caseWidth-.009,caseHeight-.010,0,0,caseThickness/2+.0002,
      artworkMaterial('Original VHS front: '+descriptor.id,cover),coverRect);
    artwork(q,descriptor.title+' back insert',caseWidth-.009,caseHeight-.010,0,0,-caseThickness/2-.0002,
      artworkMaterial('Original VHS back: '+descriptor.id,descriptor.backTexture),descriptor.backRect,Math.PI);
    return {hasSpineArtwork:Boolean(spineTexture),hasFrontArtwork:Boolean(cover),hasBackArtwork:Boolean(descriptor.backTexture),caseColor:dark?'black':'white'};
  }
  const requestedTitles=[
    ['fox-and-the-hound','The Fox and the Hound'],['peter-pan','Peter Pan'],['dumbo','Dumbo'],['bambi','Bambi'],['the-jungle-book','The Jungle Book'],
    ['robin-hood','Robin Hood'],['alice-in-wonderland','Alice in Wonderland'],['sleeping-beauty','Sleeping Beauty'],['lady-and-the-tramp','Lady and the Tramp'],['the-sword-in-the-stone','The Sword in the Stone']
  ];
  const cases=requestedTitles.map(([id,title],index)=>{
    const supplied=assets.disneyVHSCases?.[index]??{};
    return {id,title,...supplied};
  });
  const inventory=[];
  for(const [index,descriptor]of cases.entries()){
    const p=kit.item({id:'family-disney-vhs-case-'+String(index+1).padStart(2,'0'),name:descriptor.title+' VHS case',roomId,eras,
      x:crateAnchor.x+(index-4.5)*.034,z:crateAnchor.z-.002,yaw:0,width:caseThickness+.001,depth:caseWidth+.001,height:caseHeight,
      bottom:rugTop+baseThickness,category:'detail',symbol:'videotape',collide:false,supportId:'family-disney-vhs-box',supportTopAboveFloor:rugTop+baseThickness,
      title:descriptor.title,slot:index+1,pose:'upright',packagingReleaseYear:descriptor.releaseYear??null,sourceURL:descriptor.sourceURL??descriptor.sourceUrl??null,
      notes:'Original supplied packaging pixels and typography are mapped to this upright clamshell. Case dimensions and wooden-box arrangement are estimates.'});
    const appearance=caseModel(p,descriptor);inventory.push({id:p.userData.furnishingId,title:descriptor.title,slot:index+1,...appearance});
  }
  const pinocchio={id:'pinocchio-face-up',title:'Pinocchio',caseColor:'white',...(assets.pinocchioVHSCase??{})};
  const flat=kit.item({id:'family-pinocchio-vhs-face-up',name:'Pinocchio VHS case lying face-up beside the wooden box',roomId,eras,...flatAnchor,
    width:caseWidth+.001,depth:caseHeight+.001,height:caseThickness+.001,bottom:rugTop,category:'detail',symbol:'videotape',collide:false,
    supportId:'family-geometric-rug',supportTopAboveFloor:rugTop,pose:'face-up',title:'Pinocchio',sourceURL:pinocchio.sourceURL??pinocchio.sourceUrl??null,
    notes:'One additional Pinocchio case lies face-up on the rug beside the ten upright tapes, with its original cover visible. This gives eleven physical cases in the requested display.'});
  const flatAppearance=caseModel(flat,pinocchio,{flat:true,frontTexture:assets.pinocchioVHSCoverTexture,frontRect:assets.pinocchioVHSCoverRect});
  const result=kit.finish();
  result.group.userData.disneyVHS={eras,boxId:'family-disney-vhs-box',uprightCount:10,faceUpCount:1,totalCases:11,inventory,
    faceUp:{id:'family-pinocchio-vhs-face-up',title:'Pinocchio',...flatAppearance},crateAnchor,flatAnchor,rugTopAboveFloor:rugTop,
    caseDimensions:{width:caseWidth,height:caseHeight,thickness:caseThickness},uvConvention:'Normalized [u0,v0,u1,v1], V=0 at bottom',
    notes:'The named films are Jared’s requested set; original scan UV rectangles and any title-order overrides come from the asset descriptors. Jared accepts the later packaging dates. No replacement lettering or cover art is drawn. The display belongs only to the later-childhood setting.'};
  return result;
}
