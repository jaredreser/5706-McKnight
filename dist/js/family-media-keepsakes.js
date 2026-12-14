import {createFurnishingKit} from './furnishing-kit.js';
import {familyDetailArtwork} from './family-detail-photo-assets.js';

export function buildFamilyMediaKeepsakes(THREE,plan,assets={},supports={}){
  const kit=createFurnishingKit(THREE,plan,'Remembered book and boxed VHS');
  const paper=kit.material('Chameleon paperback cream page edges',0xe2d3b1,{wood:false,roughness:.88});
  const pageLines=kit.material('Chameleon paperback fine page lines',0xc2ad85,{wood:false,roughness:.96});
  const red=kit.material('Chameleon paperback reddish printed cover edges',0x673624,{wood:false,roughness:.61});
  const white=kit.material('NeverEnding Story warm white VHS clamshell',0xf0ead6,{wood:false,roughness:.47});
  const seam=kit.material('NeverEnding Story recessed clamshell seam',0xb4ad9a,{wood:false,roughness:.65});
  function rounded(parent,name,w,h,d,x,y,z,material,r=.003){
    const geometry=new THREE.BoxGeometry(w,h,d,6,6,6),position=geometry.attributes.position;
    const half=[w/2,h/2,d/2];r=Math.min(r,...half.map(n=>n-.0001));
    for(let i=0;i<position.count;i++){
      const p=new THREE.Vector3(position.getX(i),position.getY(i),position.getZ(i));
      const core=new THREE.Vector3(...p.toArray().map((v,j)=>Math.max(-half[j]+r,Math.min(half[j]-r,v))));
      p.sub(core).normalize().multiplyScalar(r).add(core);position.setXYZ(i,p.x,p.y,p.z);
    }
    geometry.computeVertexNormals();return kit.mesh(parent,name,geometry,material,x,y,z);
  }
  function printedCover(parent,name,w,h,topY,texture,art){
    const mat=kit.material(name+' original printed artwork',0xffffff,{wood:false,roughness:.59});
    if(texture){mat.map=texture;mat.needsUpdate=true;}
    const geometry=new THREE.PlaneGeometry(w,h,12,18),uv=geometry.attributes.uv,pos=geometry.attributes.position;
    const [tl,tr,br,bl]=art.quad;
    for(let i=0;i<uv.count;i++){
      const u=pos.getX(i)/w+.5,v=pos.getY(i)/h+.5;
      const x=((1-u)*bl[0]+u*br[0])*(1-v)+((1-u)*tl[0]+u*tr[0])*v;
      const y=((1-u)*bl[1]+u*br[1])*(1-v)+((1-u)*tl[1]+u*tr[1])*v;
      uv.setXY(i,x/art.width,1-y/art.height);
    }
    const mesh=kit.mesh(parent,name+' photographed front cover',geometry,mat,0,topY,0);mesh.rotation.x=-Math.PI/2;mesh.castShadow=false;
  }
  const table=supports.decanterTable,decanter=supports.decanter;
  if(!table||!decanter)throw new Error('The Chameleon book needs its dining-room decanter table.');
  const tabletop=table.geometryBounds.max[1],bookWidth=.112,bookDepth=.1885,bookHeight=.026;
  const book=kit.item({id:'dining-a-spell-for-chameleon',name:'A Spell for Chameleon beside the crystal decanter',roomId:'dining',
    x:decanter.x+.145,z:decanter.z+.025,yaw:-.12,width:bookWidth,depth:bookDepth,height:bookHeight,
    bottom:tabletop-plan.floorY+.0005,category:'detail',symbol:'book',collide:false,eras:[1981,1987],
    supportId:table.id,sourcePhotos:['IMG_0304.jpeg'],title:'A Spell for Chameleon',author:'Piers Anthony',
    notes:'Jared’s supplied cover is face-up beside the decanter on its existing dining-room table. Paperback dimensions and thickness are estimates.'});
  rounded(book,'Paperback lower cover',bookWidth,.0016,bookDepth,0,.0008,0,red,.0006);
  rounded(book,'Paperback cream page block',bookWidth-.003,bookHeight-.0034,bookDepth-.002,-.0005,bookHeight/2,0,paper,.0007);
  rounded(book,'Paperback upper cover',bookWidth,.0014,bookDepth,0,bookHeight-.0007,0,red,.0005);
  rounded(book,'Paperback gently curved bound spine',.0035,bookHeight,bookDepth,-bookWidth/2+.0015,bookHeight/2,0,red,.0014);
  for(let i=1;i<14;i++){
    const y=.002+i*.00155;
    kit.box(book,'Fine individual page edges',.00025,.00013,bookDepth-.004,bookWidth/2-.0012,y,0,pageLines);
    kit.box(book,'Fine foot page edges',bookWidth-.005,.00013,.00025,0,y,bookDepth/2-.0009,pageLines);
  }
  printedCover(book,'A Spell for Chameleon',bookWidth-.001,bookDepth-.001,bookHeight+.00012,assets.chameleonBookTexture,familyDetailArtwork.chameleonBook);

  const vhs=kit.item({id:'family-neverending-story-vhs',name:'The NeverEnding Story in its VHS box beside the TV',roomId:'family',
    x:-.53,z:-10.27,yaw:-.12,width:.136,depth:.213,height:.031,bottom:.0078,category:'detail',symbol:'videotape',collide:false,eras:[1987],
    supportId:'family-geometric-rug',sourcePhotos:['IMG_0314.jpeg'],title:'The NeverEnding Story',pose:'face-up',
    notes:'A separate boxed VHS case beside the Disney collection and Pinocchio. Its supplied front artwork is selected with four-corner UVs to correct the photographed angle. Dimensions and placement are estimates.'});
  for(const y of [.0074,.0226])rounded(vhs,'White molded VHS clamshell half',.135,.0148,.212,0,y,0,white,.003);
  rounded(vhs,'Clamshell thin recessed closing joint',.132,.0006,.209,0,.015,0,seam,.0002);
  for(const z of [-.049,.049])kit.box(vhs,'Small VHS closure recess',.001,.005,.009,-.0675,.015,z,seam);
  printedCover(vhs,'The NeverEnding Story',.126,.202,.0302,assets.neverendingStoryVHSTexture,familyDetailArtwork.neverendingVHS);
  const result=kit.finish();result.group.userData.mediaKeepsakes={bookId:'dining-a-spell-for-chameleon',vhsId:'family-neverending-story-vhs',originalArtwork:true};
  return result;
}
