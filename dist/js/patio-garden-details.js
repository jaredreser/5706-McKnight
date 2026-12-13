/* Patio garden details from IMG_0243 / IMG_0244 and Jared's recollection.
 * The fern and coiled hose are photographed. Jared separately confirmed that
 * the small wooden bug box with a mesh wall belonged ON the patio shelf.
 * Dimensions and concealed construction are estimates. No photo pixels,
 * browser canvas, remote assets, or new walking colliders are required.
 */
export function addPatioGardenDetails(THREE,kit,site){
  const floorY=site.yardHeight??.15;
  const wallX=site.house.westWing.x1-(site.house.wallInset??.34);
  const shelfTop=site.house.wallY+.035+1.39+.0205;
  const sourcePhotos=['IMG_0243.jpeg','IMG_0244.jpeg'];
  const mat={
    fern:[0x345c35,0x4b7740,0x648b45].map((color,i)=>kit.material(
      'Patio fern narrow leaflets '+i,color,{wood:false,roughness:.91,side:THREE.DoubleSide})),
    stem:kit.material('Patio fern slender green rachis',0x567640,{wood:false,roughness:.94}),
    basket:kit.material('Patio fern mostly hidden brown coir basket',0x75583d,{wood:false,roughness:1}),
    wire:kit.material('Patio garden fine galvanized wire',0x5a625b,{wood:false,roughness:.56,metalness:.52}),
    wood:kit.material('Patio bug box honey wood',0xb68a50,{wood:true,roughness:.83}),
    woodEdge:kit.material('Patio bug box darker wood frame',0x936a3d,{wood:true,roughness:.91}),
    hose:kit.material('Photographed patio dark blue garden hose',0x254c62,{wood:false,roughness:.77}),
    brass:kit.material('Patio hose aged brass coupling',0x9d8550,{wood:false,roughness:.46,metalness:.60})
  };
  const makeItem=(id,name,x,z,width,depth,height,bottom,extra={})=>kit.item({
    id,name,roomId:'backyard',category:'detail',x,z,width,depth,height,bottom,
    collide:false,eras:[1981,1987],...extra
  });
  function tube(parent,name,points,r,material,segments=20,radial=5){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>p.isVector3?p:new THREE.Vector3(...p)));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,segments,r,radial,false),material);
  }
  function rod(parent,name,a,b,r,material,radial=6){
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);
    const mesh=kit.mesh(parent,name,new THREE.CylinderGeometry(r,r,delta.length(),radial),material);
    mesh.position.copy(av.add(bv).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;
  }

  // The basket hangs close to the brick corner. Its foliage spreads mainly
  // into the courtyard, so rear fronds cannot pass through the masonry.
  const eastWallX=site.house.eastWing.x0+(site.house.wallInset??.34),southWallZ=site.house.main.z0+(site.house.wallInset??.34);
  const basketX=eastWallX-.525,basketZ=southWallZ-.55,basketY=2.20;
  const fernItemX=basketX,fernBottom=1.40;
  const soffitY=site.house.eaveY-.225;
  const fern=makeItem('backyard-patio-hanging-fern','Large cascading patio fern',
    fernItemX,basketZ,1.10,.98,soffitY-fernBottom+.008,fernBottom-floorY,{
      symbol:'plant',sourcePhotos,spatialScope:'patio-under-eave',
      notes:'Jared places the hanging fern in the southeast patio corner, where the south wall meets the east wall beside the small hall window. Paired narrow leaflets, concealed basket, hanger and exact offsets are interpreted. Natural fern greens replace the video color cast.'
    });
  const bx=basketX-fernItemX,by=basketY-fernBottom;
  kit.cylinder(fern,'Brown hanging basket under fern crown',.132,.082,.177,bx,by-.022,0,mat.basket,24);
  const rim=kit.mesh(fern,'Thin basket rim',new THREE.TorusGeometry(.131,.006,5,28),mat.basket,bx,by+.064,0);
  rim.rotation.x=-Math.PI/2;
  const hangerX=eastWallX-.30-fernItemX,hangerY=soffitY-fernBottom;
  kit.box(fern,'Small fern hook plate under soffit',.040,.008,.036,hangerX,hangerY-.004,0,mat.wire);
  tube(fern,'Fern suspension hook',[[hangerX,hangerY-.007,0],[hangerX,hangerY-.025,0],
    [hangerX+.010,hangerY-.038,0],[hangerX+.020,hangerY-.025,0]],.0022,mat.wire,13,5);
  for(let i=0;i<3;i++){
    const angle=i*Math.PI*2/3+.25;
    rod(fern,'Slender fern basket suspension wire',
      [bx+Math.cos(angle)*.118,by+.062,Math.sin(angle)*.118],
      [hangerX+.012,hangerY-.030,0],.0018,mat.wire,5);
  }

  // Use actual pinnate fronds rather than broad spherical leaves. Each leaf
  // is a narrow tapered, lightly folded blade paired along a curved rachis.
  // Three accumulated geometries keep hundreds of leaflets inexpensive.
  const leafVertices=[[],[],[]];let leafletCount=0,frondCount=0;
  function leaflet(base,tip,width,colorIndex){
    const direction=tip.clone().sub(base),side=new THREE.Vector3(-direction.z,0,direction.x).normalize();
    const fractions=[0,.34,.72,1],widths=[0,1,.62,0],rows=[];
    for(let i=0;i<fractions.length;i++){
      const t=fractions[i],center=base.clone().addScaledVector(direction,t);
      center.y+=Math.sin(Math.PI*t)*.0032;
      const left=center.clone().addScaledVector(side,width*widths[i]/2),
        right=center.clone().addScaledVector(side,-width*widths[i]/2);
      left.y-=.002*Math.sin(Math.PI*t);right.y-=.002*Math.sin(Math.PI*t);
      rows.push([left,center,right]);
    }
    const output=leafVertices[colorIndex];
    const triangle=(a,b,c)=>output.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(let i=0;i<rows.length-1;i++){
      const [al,ac,ar]=rows[i],[bl,bc,br]=rows[i+1];
      triangle(al,bl,ac);triangle(ac,bl,bc);
      triangle(ac,bc,ar);triangle(ar,bc,br);
    }
    leafletCount++;
  }
  function frond(angle,radial,drop,rise,pairs,index){
    const dx=Math.cos(angle),dz=Math.sin(angle),reachX=(dx<0?.52:.245)*radial,reachZ=.36*radial;
    const point=t=>new THREE.Vector3(
      bx+dx*reachX*t,
      2.270-fernBottom+rise*Math.sin(Math.PI*t)-drop*Math.pow(t,1.38),
      dz*reachZ*t
    );
    const points=Array.from({length:13},(_,i)=>point(i/12));
    tube(fern,'Arching narrow fern rachis with paired leaflets',points,.0017,mat.stem,18,5);
    for(let j=0;j<pairs;j++){
      const t=.085+j*(.845/(pairs-1)),base=point(t);
      const forward=point(Math.min(1,t+.012)).sub(base).normalize();
      const lateral=new THREE.Vector3(-forward.z,0,forward.x).normalize();
      const length=(.013+.068*Math.sin(Math.PI*Math.pow(t,.84)))*(.78+.22*radial);
      for(const side of [-1,1]){
        const root=point(Math.min(.98,t+(side>0?.005:0)));
        const tip=root.clone().addScaledVector(lateral,side*length).addScaledVector(forward,length*.24);
        tip.y-=.013*(.4+t);
        leaflet(root,tip,.0115+.0085*Math.sin(Math.PI*t),(index+j+(side>0?1:0))%3);
      }
    }
    const base=point(.93),tip=point(1);
    leaflet(base,tip,.012,index%3);frondCount++;
  }
  for(let i=0;i<16;i++)frond(i*Math.PI/8+.13, .96+.06*Math.sin(i*2.1), .72+.03*(i%4), .22, 15,i);
  for(let i=0;i<10;i++)frond(i*Math.PI/5+.31, .70+.07*Math.sin(i*1.8), .39+.035*(i%4), .20, 13,i+16);
  for(let i=0;i<6;i++)frond(i*Math.PI/3+.55, .40+.035*Math.cos(i*2), .14+.015*(i%3), .13, 10,i+26);
  leafVertices.forEach((positions,i)=>{
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    kit.mesh(fern,'Many paired tapered fern leaflets '+i,geometry,mat.fern[i]);
  });

  // The shelf itself is built by house.js. This small cage rests directly on
  // its middle, leaving room for the photographed blue object and tan pot.
  const boxWidth=.28,boxDepth=.19,boxHeight=.222;
  const bug=makeItem('backyard-patio-bug-box','Small wooden screened bug box on patio shelf',
    wallX+.132,-13.38,boxWidth,boxDepth,boxHeight,shelfTop-floorY,{
      yaw:Math.PI/2,symbol:'keepsake',sourcePhotos,spatialScope:'patio-under-eave',
      supportId:'courtyard-plant-shelf',supportSurfaceY:shelfTop,
      placementConfirmedByUser:true,
      notes:'Jared confirmed the small wooden bug box with a mesh viewing wall belonged on the patio shelf. The rectangular honey-wood frame, lift lid, fine wire mesh and estimated dimensions are reconstructed from his description. The yellow object by the tree is not used as bug-box evidence.'
    });
  kit.box(bug,'Bug box wooden base',.28,.014,.19,0,.007,0,mat.wood);
  for(const sx of [-1,1]){
    // Simple wooden end panels remain thin; both long viewing walls are open mesh.
    kit.box(bug,'Bug box thin wooden end board',.009,.162,.174,sx*.1355,.095,0,mat.wood);
    for(const sz of [-1,1])kit.box(bug,'Bug box corner frame',.016,.162,.014,sx*.132,.095,sz*.088,mat.woodEdge);
  }
  for(const sz of [-1,1]){
    for(const y of [.021,.169])kit.box(bug,'Bug box viewing-wall horizontal rail',.25,.014,.012,0,y,sz*.088,mat.woodEdge);
    for(let i=0;i<=30;i++){
      const wire=kit.box(bug,'Open bug-box mesh vertical wire',.00085,.140,.00085,-.12+i*.008,.095,sz*.089,mat.wire);
      wire.castShadow=false;
    }
    for(let i=0;i<=18;i++){
      const wire=kit.box(bug,'Open bug-box mesh horizontal wire',.242,.00085,.00085,0,.025+i*(.14/18),sz*.089,mat.wire);
      wire.castShadow=false;
    }
  }
  kit.box(bug,'Bug box lift lid',.28,.016,.19,0,.184,0,mat.wood);
  for(const x of [-.092,.092])kit.box(bug,'Small bug box lid hinge',.024,.003,.028,x,.193,-.076,mat.wire);
  tube(bug,'Small raised bug box lid handle',[[-.036,.194,0],[-.031,.213,0],
    [0,.217,0],[.031,.213,0],[.036,.194,0]],.0031,mat.wire,18,6);
  // A single twig and fallen leaf keep the visible interior essentially empty.
  rod(bug,'Single twig inside empty bug box',[-.048,.018,-.024],[.056,.021,.030],.0025,mat.woodEdge,6);
  rod(bug,'Small side branch of twig',[-.004,.020,.001],[.015,.026,-.020],.0015,mat.woodEdge,5);
  const fallenLeaf=new THREE.Shape();fallenLeaf.moveTo(-.017,0);
  fallenLeaf.quadraticCurveTo(0,.009,.019,0);fallenLeaf.quadraticCurveTo(0,-.008,-.017,0);fallenLeaf.closePath();
  const leaf=kit.mesh(bug,'One little fallen leaf inside bug box',new THREE.ShapeGeometry(fallenLeaf,8),mat.fern[1],.025,.017,-.035);
  leaf.rotation.x=-Math.PI/2;leaf.rotation.z=.30;

  // IMG_0243 clearly shows a dark blue hose coiled on the paving by this corner.
  // Its compact footprint stays beside the wall and away from the doorway.
  const hose=makeItem('backyard-patio-hose','Coiled dark blue patio garden hose',
    wallX+.38,-14.38,.64,.49,.058,.002,{
      symbol:'garden',sourcePhotos:['IMG_0243.jpeg'],spatialScope:'patio-under-eave',
      notes:'A dark blue hose is visibly coiled on the patio beside the corner in IMG_0243. Coil size and exact resting position are estimates; it does not add a walking collider.'
    });
  const coil=[];
  for(let i=0;i<=180;i++){
    const t=i/180,angle=t*Math.PI*8+.22,r=.126+t*.118;
    coil.push([Math.cos(angle)*r,.013+.0025*Math.sin(angle*2),Math.sin(angle)*r*.76]);
  }
  tube(hose,'Continuous loosely coiled blue garden hose',coil,.0085,mat.hose,220,6);
  const last=coil[coil.length-1];
  const tail=[[...last],[.267,.015,.060],[.290,.014,.092],[.285,.013,.128]];
  tube(hose,'Short loose blue hose end',tail,.0085,mat.hose,18,6);
  rod(hose,'Small brass hose coupling',[.285,.013,.128],[.280,.013,.151],.011,mat.brass,10);

  return {
    sourcePhotos,eras:[1981,1987],estimatedDimensions:true,
    fern:{id:'backyard-patio-hanging-fern',basketCenter:[basketX,basketY,basketZ],
      soffitAttachment:[eastWallX-.30,soffitY,basketZ],frondCount,leafletCount,
      foliage:'Natural green pinnate fronds with many paired narrow leaflets; no spherical broad-leaf substitute.',
      placement:'Southeast patio corner between the south and east walls, beside the small hall window.'},
    bugBox:{id:'backyard-patio-bug-box',placementConfirmedByUser:true,
      location:'On the patio shelf',center:[wallX+.132,shelfTop,-13.38],
      localDimensions:[boxWidth,boxHeight,boxDepth],yaw:Math.PI/2,
      viewingWall:'Actual open fine wire lattice on both long sides',
      interpretation:'Wood frame and mesh wall supplied by Jared; exact construction and dimensions estimated.'},
    hose:{id:'backyard-patio-hose',sourcePhoto:'IMG_0243.jpeg',center:[wallX+.38,floorY+.002,-14.38]},
    collisionsAdded:0
  };
}
