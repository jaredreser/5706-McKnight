/* Backyard objects remembered in Jared's layout drawing.
 * All dimensions are metres. Existing aerial-calibrated buildings, paths and
 * parcel edges remain authoritative. Object sizes and finishes are provisional.
 * Front planting is configured separately in site.js; no palm is introduced.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {buildPhotographedPatio} from './patio-photo-set.js';

export function buildBackyardMemories(THREE,site){
  const floorY=site.yardHeight??.15;
  const kit=createFurnishingKit(THREE,{floorY},'Backyard memories');
  const colliders=[];
  const materials={
    timber:kit.material('Backyard weathered cedar wood',0x8b694a,{roughness:.9}),
    endgrain:kit.material('Backyard warm cedar trim wood',0xa88158,{roughness:.85}),
    darkwood:kit.material('Backyard shaded wood',0x67513d,{roughness:.94}),
    fortWood:[0xb9946a,0xc3a078,0xad835d,0xcaae88].map((color,i)=>kit.material(`Photographed natural fort wood ${i}`,color,{roughness:.93})),
    fortFrame:kit.material('Photographed pale rough timber frame wood',0xb59168,{roughness:.94}),
    fortKnot:kit.material('Fort small dark timber knots',0x79593c,{roughness:1,wood:false}),
    childTableYellow:kit.material('Photographed child table warm yellow plastic',0xefbd22,{roughness:.5,wood:false}),
    childTableOrange:kit.material('Photographed child table orange red plastic',0xcf4c27,{roughness:.53,wood:false}),
    beltBlack:kit.material('Photographed black flexible belt swing',0x20231f,{roughness:.87,wood:false}),
    metal:kit.material('Backyard galvanized metal',0xa6b2b1,{roughness:.35,metalness:.65}),
    darkmetal:kit.material('Backyard dark metal',0x424b44,{roughness:.6,metalness:.5}),
    cream:kit.material('Backyard cream enamel',0xddd9ba,{roughness:.52,metalness:.2}),
    rope:kit.material('Backyard natural rope',0xb8a17b,{roughness:1}),
    rubber:kit.material('Backyard tire rubber',0x292c28,{roughness:.98}),
    hammockRope:kit.material('Photographed hammock cream cotton rope',0xd6c4a1,{roughness:1}),
    chairCream:kit.material('Patio chair ivory webbing',0xe4dfcc,{roughness:.86,side:THREE.DoubleSide}),
    chairBlue:kit.material('Photographed patio chair pale turquoise webbing',0x6fa9b3,{roughness:.84,side:THREE.DoubleSide}),
    chairArm:kit.material('Photographed folding chair pale molded armrests',0xbcd4c4,{roughness:.58}),
    planterGreen:kit.material('Photographed sage green metal planter',0x85976d,{roughness:.73,metalness:.08}),
    terracotta:kit.material('Photographed terracotta flower pot',0xad7052,{roughness:.97}),
    flowerRed:kit.material('Patio red flower petals',0xb64032,{roughness:.9}),
    poolLiner:kit.material('Small inflatable pool pale liner',0xc3ddda,{roughness:.44,side:THREE.DoubleSide}),
    poolRim:kit.material('Small inflatable pool soft white vinyl',0xf2f0e5,{roughness:.36}),
    poolPrint:kit.material('Pool original little blue aquatic illustrations',0x7194aa,{roughness:.52}),
    poolPrintDark:kit.material('Pool illustration dark blue accents',0x4c728e,{roughness:.55}),
    water:kit.material('Small pool shallow pale water',0x9fcfd1,{roughness:.25,metalness:.025,transparent:true,opacity:.88,depthWrite:false}),
    ripple:kit.material('Small pool soft water reflection',0xd6e7dc,{roughness:.3}),
    bark:kit.material('Backyard rough tree bark',0x71614d,{roughness:1}),
    barkLight:kit.material('Backyard bark ridges',0x8b785a,{roughness:1}),
    leaves:[0x496e3e,0x5a7d44,0x63864b,0x42633b].map((color,i)=>kit.material(`Backyard leaf ${i}`,color,{roughness:1})),
    soil:kit.material('Backyard garden soil',0x584538,{roughness:1}),
    orange:kit.material('Backyard orange basketball',0xb36e37,{roughness:1}),
    ballSeam:kit.material('Basketball black recessed channels',0x171a16,{roughness:.97}),
    horseBrown:kit.material('Photographed weathered brown tandem swing wood',0x8f6f4d,{roughness:.91}),
    horseDark:kit.material('Photographed tandem swing endgrain wood',0x71573c,{roughness:.94}),
    backboard:kit.material('Backyard pale backboard',0xe2e0cd,{roughness:.85}),
    rim:kit.material('Backyard red basketball rim',0x9f4834,{roughness:.6,metalness:.4}),
    yellow:kit.material('Cable car yellow molded body',0xf4c526,{roughness:.43}),
    toyBlue:kit.material('Toy basketball hoop blue plastic',0x418eb3,{roughness:.56}),
    toyRed:kit.material('Toy basketball hoop red plastic',0xd4543e,{roughness:.51}),
    redGlass:[0xbb242d,0x8b1524,0xe13c36].map((color,i)=>kit.material(`Broken ruby glass ${i}`,color,{roughness:.18,metalness:.06,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide})),
  };
  // This dedicated material is used only by the yellow handhold/trolley.
  // Its exemption survives geometry batching and overrides the cable assembly's
  // cross-property scope, without keeping the neighboring tree in color.
  materials.yellow.userData.keepColor=true;
  // The timber grows darker between the two remembered years. Keep these
  // property-owned materials live so year changes update the rendered color
  // without rebuilding the playset or losing references in the color filter.
  const playsetFinishes=[
    [materials.fortWood[0],0xb9946a,0x98744f],
    [materials.fortWood[1],0xc3a078,0xa27e57],
    [materials.fortWood[2],0xad835d,0x8d6746],
    [materials.fortWood[3],0xcaae88,0xac8d66],
    [materials.fortFrame,0xb59168,0x92704d],
    [materials.fortKnot,0x79593c,0x6f5037],
  ];
  for(const [material] of playsetFinishes)material.userData.keepColor=true;
  let seed=57061984;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const v=p=>new THREE.Vector3(...p);
  const makeItem=(id,name,x,z,width,depth,height,extra={})=>kit.item({id,name,roomId:'backyard',category:'backyard',x,z,width,depth,height,collide:false,...extra});
  const box=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const cylinder=(p,n,rt,rb,h,x,y,z,m,s=16)=>kit.cylinder(p,n,rt,rb,h,x,y,z,m,s);
  function rod(parent,name,a,b,r,mat,endRadius=r,segments=8){
    const av=v(a),bv=v(b),direction=bv.clone().sub(av);
    const mesh=kit.mesh(parent,name,new THREE.CylinderGeometry(endRadius,r,direction.length(),segments),mat);
    mesh.position.copy(av.add(bv).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    return mesh;
  }
  function sphere(parent,name,r,x,y,z,mat,sx=1,sy=1,sz=1){
    const mesh=kit.mesh(parent,name,new THREE.SphereGeometry(r,10,7),mat,x,y,z);mesh.scale.set(sx,sy,sz);return mesh;
  }
  function torus(parent,name,r,t,x,y,z,mat,flat=true,segments=40){
    const mesh=kit.mesh(parent,name,new THREE.TorusGeometry(r,t,6,segments),mat,x,y,z);if(flat)mesh.rotation.x=-Math.PI/2;return mesh;
  }
  function curveRod(parent,name,points,r,mat,segments=24){
    const curve=new THREE.CatmullRomCurve3(points.map(v));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,segments,r,6,false),mat);
  }
  function roundedBlock(parent,name,w,h,d,r,x,y,z,mat){
    // Rounded molding is actual geometry, rather than sharp boxes painted plastic.
    const geometry=new THREE.BoxGeometry(w,h,d,6,6,6),positions=geometry.attributes.position;
    const radius=Math.min(r,w/2-.0001,h/2-.0001,d/2-.0001),half=[w/2,h/2,d/2];
    for(let i=0;i<positions.count;i++){
      const point=new THREE.Vector3(positions.getX(i),positions.getY(i),positions.getZ(i));
      const core=new THREE.Vector3(...point.toArray().map((value,axis)=>Math.max(-half[axis]+radius,Math.min(half[axis]-radius,value))));
      point.sub(core).normalize().multiplyScalar(radius).add(core);positions.setXYZ(i,point.x,point.y,point.z);
    }
    geometry.computeVertexNormals();return kit.mesh(parent,name,geometry,mat,x,y,z);
  }
  function woodenToddlerSeat(parent,{seatY=.58,topY=2.70,prefix='Child swing'}={}){
    for(let j=0;j<4;j++)box(parent,`${prefix} seat slat`,.40,.032,.075,0,seatY,-.135+j*.09,materials.fortWood[j%4]);
    for(const xx of [-.175,.175]){
      box(parent,`${prefix} back upright`,.027,.36,.027,xx,seatY+.17,.184,materials.fortFrame);
      box(parent,`${prefix} wooden side arm`,.041,.039,.39,xx,seatY+.21,.005,materials.fortWood[1]);
      box(parent,`${prefix} front upright`,.025,.22,.025,xx,seatY+.115,-.15,materials.fortFrame);
      for(const zz of [-.13,.16])rod(parent,`${prefix} pale suspension rope`,[xx,seatY+.025,zz],[xx,topY,0],.0058,materials.hammockRope,.0058,6);
      for(const zz of [-.14,.17]){
        const fastening=torus(parent,`${prefix} rope eye`,.014,.004,xx,seatY+.035,zz,materials.metal,false,10);fastening.rotation.y=Math.PI/2;
      }
    }
    for(let j=0;j<3;j++)box(parent,`${prefix} broad back slat`,.39,.065,.024,0,seatY+.12+j*.085,.197,materials.fortWood[(j+1)%4]);
    box(parent,`${prefix} front safety rail`,.39,.035,.035,0,seatY+.21,-.185,materials.fortFrame);
    // The light strap hanging from the front bar is visible in the new photograph.
    const strap=box(parent,`${prefix} ivory front strap`,.024,.235,.008,.015,seatY+.09,-.204,materials.chairCream);strap.rotation.z=.045;
  }
  // Colliders represent actual solid parts, never tree canopies or hanging cable.
  function collision(id,name,x,z,w,d,y0,y1,yaw=0){
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
    const halfX=(w*c+d*s)/2,halfZ=(d*c+w*s)/2;
    colliders.push({name,type:'backyard',itemId:id,roomId:'backyard',enabled:true,minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ,minY:floorY+y0,maxY:floorY+y1});
  }
  function localCollision(id,name,parent,x,z,w,d,y0,y1){
    const a=parent.rotation.y,c=Math.cos(a),s=Math.sin(a);
    collision(id,name,parent.position.x+x*c+z*s,parent.position.z-x*s+z*c,w,d,y0,y1,a);
  }

  // IMG_9949 and Jared's recollection establish a small, very low white
  // inflatable pool. Diameter and height are inferred, not surveyed dimensions.
  {
    const p=makeItem('backyard-pool','Small white inflatable childhood pool',1.55,-26.35,1.80,1.80,.20,{
      symbol:'pool',confirmedPlacement:true,sourcePhotos:['IMG_9949.jpeg'],
      notes:'Photograph and Jared confirm a tiny, low white inflatable pool. Modeled outer diameter 1.80 m, rim height 0.20 m and shallow water depth about 0.10 m are provisional visual estimates. Original blue aquatic motifs echo the print without using photo pixels.'
    });
    cylinder(p,'Soft pool liner floor',.735,.735,.016,0,.018,0,materials.poolLiner,72);
    kit.mesh(p,'Short inner pool liner',new THREE.CylinderGeometry(.73,.735,.10,72,1,true),materials.poolLiner,0,.066,0);
    // An oval tube section supplies the soft bulging inflatable edge. There are
    // no metal uprights, rigid sidewall or coping rails.
    const inflatedRim=new THREE.TorusGeometry(.81,.09,14,80);
    inflatedRim.rotateX(-Math.PI/2);inflatedRim.scale(1,1.0555556,1);
    kit.mesh(p,'White inflated vinyl ring',inflatedRim,materials.poolRim,0,.105,0);
    const seam=torus(p,'Subtle vinyl weld seam',.899,.0015,0,.105,0,materials.poolRim,true,80);seam.castShadow=false;
    // These little flat fish and boats are authored marks, not reproduced
    // photographs. They follow the curved inner vinyl face just above water.
    function printPolygon(parent,name,points,mat){
      const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
      const g=new THREE.ShapeGeometry(shape),mesh=kit.mesh(parent,name,g,mat);mesh.castShadow=false;return mesh;
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,stamp=new THREE.Group();stamp.name='Small original aquatic print';
      stamp.position.set(Math.cos(a)*.7215,.117,Math.sin(a)*.7215);stamp.rotation.y=-a-Math.PI/2;p.add(stamp);
      // ShapeGeometry is in XY and faces inward toward the water.
      if(i%3===0){
        printPolygon(stamp,'Blue toy sailboat hull',[[-.045,0],[.045,0],[.029,-.015],[-.026,-.015]],materials.poolPrintDark);
        printPolygon(stamp,'Blue toy sail',[[-.002,.005],[-.002,.052],[-.038,.005]],materials.poolPrint);
        printPolygon(stamp,'Little pale-blue jib',[[.003,.005],[.003,.043],[.03,.005]],materials.poolPrint);
      }else{
        const fish=kit.mesh(stamp,'Printed little blue fish',new THREE.CircleGeometry(.019,18),materials.poolPrint,0,.015,0);fish.scale.set(1.75,.72,1);fish.castShadow=false;
        printPolygon(stamp,'Printed fish tail',[[-.025,.014],[-.047,.031],[-.047,-.002]],materials.poolPrint);
        const eye=kit.mesh(stamp,'Printed fish eye',new THREE.CircleGeometry(.0023,8),materials.poolPrintDark,.018,.018,.0005);eye.castShadow=false;
      }
      const wave=curveRod(stamp,'Printed blue ripple',[[-.048,-.021,.0005],[-.024,-.017,.0005],[0,-.021,.0005],[.024,-.017,.0005],[.048,-.021,.0005]],.0012,materials.poolPrint,16);wave.castShadow=false;
      // Bend each tiny mark onto the round inner tube, so the high sail tips
      // do not appear to float in front of the inflatable vinyl.
      stamp.traverse(object=>{
        if(!object.isMesh)return;
        object.updateMatrix();const geometry=object.geometry.clone().applyMatrix4(object.matrix),positions=geometry.attributes.position;
        for(let k=0;k<positions.count;k++){
          const xx=positions.getX(k),yy=positions.getY(k)+.117;
          const innerRadius=.81-Math.sqrt(Math.max(.00001,.09*.09-Math.pow((yy-.105)/1.0555556,2)));
          positions.setZ(k,.7215-Math.sqrt(Math.max(.00001,innerRadius*innerRadius-xx*xx))+.0008+positions.getZ(k));
        }
        geometry.computeVertexNormals();object.geometry.dispose();object.geometry=geometry;
        object.position.set(0,0,0);object.rotation.set(0,0,0);object.scale.set(1,1,1);
      });
    }
    const water=kit.mesh(p,'Shallow water close to the ground',new THREE.CircleGeometry(.727,72),materials.water,0,.113,0);water.rotation.x=-Math.PI/2;
    water.castShadow=false;
    for(const [r,x,z] of [[.17,.18,-.13],[.27,.18,-.13],[.12,-.36,.23]]){
      const ring=torus(p,'Fine shallow water reflection',r,.0022,x,.116,z,materials.ripple,true,40);ring.scale.set(1,.78,1);ring.castShadow=false;
    }
    // Narrow strips follow the smaller visible circle, avoiding the previous
    // pool's large invisible perimeter after the diameter correction.
    for(let i=0;i<9;i++){
      const zz=-.8+i*.2,halfWidth=Math.sqrt(.9*.9-zz*zz);
      collision('backyard-pool','Small inflatable pool strip '+i,1.55,-26.35+zz,halfWidth*2,.20,0,.20);
    }
  }

  function backyardTree(id,name,x,z,height,spread,extra={}){
    const tree=makeItem(id,name,x,z,spread*2.15,spread*2.15,height,{symbol:'tree',notes:'Backyard tree location follows the memory drawing; species, age and crown shape are provisional. Only its trunk blocks movement.',...extra});
    const trunkHeight=height*.58;
    cylinder(tree,'Tapered backyard trunk',.095,.18,trunkHeight,0,trunkHeight/2,0,materials.bark,11);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      rod(tree,'Exposed root',[0,.23,0],[Math.cos(a)*(.39+random()*.17),.025,Math.sin(a)*(.39+random()*.17)],.07,materials.bark,.017,7);
      rod(tree,'Bark ridge',[Math.cos(a)*.167,.12,Math.sin(a)*.167],[Math.cos(a)*.103,trunkHeight-.15,Math.sin(a)*.103],.012,materials.barkLight,.006,5);
    }
    for(let i=0;i<9;i++){
      const a=i*2.39996,r=spread*(.48+random()*.19),endY=height*(.62+random()*.22);
      const start=[0,trunkHeight*(.66+random()*.32),0],end=[Math.cos(a)*r,endY,Math.sin(a)*r];
      rod(tree,'Spreading tree limb',start,end,.075,materials.bark,.019,8);
      for(let k=0;k<3;k++){
        const aa=a+(k-1)*.53;
        rod(tree,'Small tree branch',end,[end[0]+Math.cos(aa)*.4,end[1]+.35,end[2]+Math.sin(aa)*.4],.019,materials.bark,.005,6);
      }
    }
    // Uneven overlapping crown clusters stay within the intended crown envelope.
    for(let i=0;i<40;i++){
      const a=i*2.39996,r=Math.sqrt(random())*spread*.68;
      const xx=Math.cos(a)*r,zz=Math.sin(a)*r,yy=height*.72+random()*height*.18;
      sphere(tree,'Leafy backyard crown',.53,xx,yy,zz,materials.leaves[i%4],.8+random()*.25,.74+random()*.45,.8+random()*.25);
    }
    collision(id,`${name} trunk`,x,z,.42,.42,0,trunkHeight);
    return tree;
  }
  const tireTree=backyardTree('backyard-tire-tree','Tree beside the tire swing',-.8,-19.65,5.2,1.9);
  const cableTreeX=site.lot.x1+1.31,cableTreeZ=-25.35;
  backyardTree('backyard-cable-tree','Cable support tree in the east neighbor’s yard',cableTreeX,cableTreeZ,5.7,1.65,{
    spatialScope:'east-neighbor',confirmedPlacement:true,
    notes:'Jared confirmed that the east cable-support tree stood in the neighbor’s yard. Its trunk is now 1.31 m beyond the east fence; species, crown and exact offset are provisional.'
  });
  // A low horizontal limb gives the tire a believable attachment.
  rod(tireTree,'Tire-swing support limb',[0,2.6,0],[1.65,2.85,.12],.085,materials.bark,.04,9);
  {
    const p=makeItem('backyard-tire-swing','Rope and tire swing',.76,-19.53,.67,.30,2.85,{symbol:'swing',eras:[1987],notes:'Static tire swing attached to the middle backyard tree, present only in 1987 as Jared confirms.'});
    const tire=torus(p,'Old vertical tire',.245,.079,0,.83,0,materials.rubber,false,36);tire.scale.z=.85;
    torus(p,'Outer tire sidewall bead',.255,.016,0,.83,.064,materials.rubber,false,36);
    torus(p,'Inner tire sidewall bead',.194,.009,0,.83,-.064,materials.rubber,false,36);
    for(let i=0;i<22;i++){
      const a=i*Math.PI*2/22;
      const tread=box(p,'Tire tread block',.045,.025,.125,Math.cos(a)*.315,.83+Math.sin(a)*.315,0,materials.rubber);tread.rotation.z=a-Math.PI/2;
    }
    rod(p,'Tire swing rope',[0,1.16,0],[0,2.82,0],.012,materials.rope,.012,6);
    for(let i=0;i<4;i++)torus(p,'Rope binding around tire',.022,.006,0,1.14+i*.014,0,materials.rope,true,12);
    collision('backyard-tire-swing','Hanging tire',.76,-19.53,.66,.22,.5,1.18);
  }

  // The family photographs show an open rope-net hammock fixed to the garage,
  // not a cloth hammock on a separate post. This span reaches both real anchors.
  {
    // Anchor to the solid strip between the pedestrian door and bay corner.
    const wallX=site.garage.x1-site.garage.wallInset,wallAnchor=[wallX+.031,site.garage.z1-site.garage.wallInset-.20];
    const treeCenter=[-.80,-19.65],dx=treeCenter[0]-wallAnchor[0],dz=treeCenter[1]-wallAnchor[1],distance=Math.hypot(dx,dz);
    const treeAnchor=[treeCenter[0]-dx/distance*.14,treeCenter[1]-dz/distance*.14];
    const span=distance-.14,halfSpan=span/2,yaw=-Math.atan2(dz,dx);
    const x=(wallAnchor[0]+treeAnchor[0])/2,z=(wallAnchor[1]+treeAnchor[1])/2;
    const p=makeItem('backyard-hammock','Rope-net hammock attached to the garage',x,z,span+.20,1.12,1.92,{
      yaw,symbol:'hammock',confirmedPlacement:true,spatialScope:'garage-wall-mounted',sourcePhotos:['IMG_9952.jpeg','IMG_9951.jpeg'],
      attachments:{garage:[wallAnchor[0],floorY+1.85,wallAnchor[1]],tree:[treeCenter[0],floorY+1.82,treeCenter[1]]},
      notes:'The photos confirm cream cotton diamond net, wood spreaders and a garage-to-tree attachment. The separate support post is removed. The 2.28 by 1.04 m net bed, anchor heights and diagonal offset are provisional, retaining the established tree and garage locations.'
    });
    const halfLength=1.14,halfWidth=.52;
    const bedY=(xx,zz)=>.56+.74*Math.pow(Math.abs(xx)/halfLength,1.75)+.10*Math.pow(zz/halfWidth,2)*(1-Math.pow(xx/halfLength,2));
    // Two crossing families of thin curved cords leave genuine diamond holes.
    // Every line is clipped to the bed rectangle before its catenary-like sag.
    for(const slope of [-.66,.66])for(let offset=-1.25;offset<=1.251;offset+=.10){
      const ends=[(-halfWidth-offset)/slope,(halfWidth-offset)/slope];
      const x0=Math.max(-halfLength,Math.min(...ends)),x1=Math.min(halfLength,Math.max(...ends));
      if(x1-x0<.015)continue;
      const points=[];
      for(let j=0;j<=16;j++){
        const xx=x0+(x1-x0)*j/16,zz=slope*xx+offset;
        points.push([xx,bedY(xx,zz)+(slope>0?.0015:0),zz]);
      }
      curveRod(p,'Open diamond hammock net cord',points,.0048,materials.hammockRope,22);
    }
    for(const side of [-1,1]){
      const anchorY=side<0?1.85:1.82;
      box(p,'Photographed wooden hammock spreader',.050,.044,1.12,side*halfLength,1.30,0,materials.endgrain);
      for(let j=0;j<13;j++){
        const zz=-halfWidth+j*(2*halfWidth/12);
        rod(p,'Fan of hammock suspension cords',[side*halfLength,1.30,zz],[side*halfSpan,anchorY,0],.005,materials.hammockRope,.005,6);
        const knot=torus(p,'Spreader rope binding',.025,.005,side*halfLength,1.30,zz,materials.hammockRope,false,10);knot.rotation.y=Math.PI/2;
      }
      const edge=[];for(let j=0;j<=24;j++){const xx=-halfLength+j*halfLength/12;edge.push([xx,bedY(xx,side*halfWidth)+.004,side*halfWidth]);}
      curveRod(p,'Thicker hammock edge rope',edge,.009,materials.hammockRope,28);
    }
    // Mounting plate lies against the real east-facing garage wall. The eye
    // projects outside the siding, and the far suspension reaches trunk wraps.
    const plate=box(p,'Garage hammock anchor plate',.012,.17,.10,-halfSpan-.024*Math.cos(yaw),1.85,-.024*Math.sin(yaw),materials.darkmetal);plate.rotation.y=-yaw;
    const eye=torus(p,'Garage wall hammock eye bolt',.031,.008,-halfSpan,1.85,0,materials.metal,false,16);eye.rotation.y=Math.PI/2-yaw;
    for(const yy of [1.79,1.91]){
      const bolt=cylinder(p,'Hammock plate bolt',.009,.009,.017,-halfSpan-.015*Math.cos(yaw),yy,-.015*Math.sin(yaw),materials.metal,8);bolt.rotation.z=Math.PI/2;bolt.rotation.y=-yaw;
    }
    for(let j=0;j<3;j++)torus(p,'Hammock rope binding around tree',.137,.009,halfSpan+.14,1.80+j*.018,0,materials.hammockRope,true,30);
    const treeLoop=torus(p,'Tree-side hammock loop',.026,.007,halfSpan,1.82,0,materials.hammockRope,false,14);treeLoop.rotation.y=Math.PI/2;
    // Jared requested a walk-through hammock. Its visible rope bed and anchors
    // stay intact, while the separate garage-wall and tree-trunk colliders stay solid.
  }

  // The March 1982 photo also shows a little slatted child swing beside the
  // hammock. It hangs separately from the retained tire-swing branch.
  {
    rod(tireTree,'Child-swing supporting branch',[0,2.56,0],[.8,2.72,-1.25],.066,materials.bark,.029,8);
    for(const xx of [.625,.975])rod(tireTree,'Child-swing forked attachment limb',[.60,2.65,-1.0],[xx,2.72,-1.25],.033,materials.bark,.020,7);
    const p=makeItem('backyard-child-swing','Small wooden child swing',0,-20.90,.43,.42,2.72,{
      symbol:'swing',eras:[1981],confirmedPlacement:true,sourcePhotos:['IMG_9952.jpeg','IMG_0023.jpeg'],
      notes:'The March 1982 photo establishes this separate swing beside the hammock tree. Jared confirms that the chair swing is present only in 1981 and is replaced by the tire swing in 1987. Slatted wood, arms, back and pale suspension ropes follow the backyard seat photograph. Seat dimensions and height remain inferred.'
    });
    woodenToddlerSeat(p);
    collision('backyard-child-swing','Small suspended child seat',0,-20.90,.43,.42,.55,.97);
  }

  // The raised timber fort is a visible memory prop. Elevated movement is not
  // enabled; the platform and ladder are solid instead of walk-through geometry.
  const fort=makeItem('backyard-fort','Natural timber fort with slide',6.0,-20.7,2.16,5.12,3.20,{yaw:.55,symbol:'fort',sourcePhotos:['IMG_0023.jpeg'],notes:'Natural light tan vertical-board sides, visible posts, slatted platform and lower open entrance follow the new backyard photograph. The existing 2.0 m footprint, 1.30 m deck, north-facing slide and partly open canopy are retained estimates. Hidden construction is inferred; elevated climbing is not enabled.'});
  {
    const p=fort,deck=1.3;
    for(const x of [-.91,.91])for(const z of [-.91,.91]){
      box(p,'Fort substantial square timber post',.135,3.05,.135,x,1.525,z,materials.fortFrame);
      localCollision('backyard-fort','Fort timber post',p,x,z,.15,.15,0,3.05);
    }
    for(let i=0;i<13;i++)box(p,'Fort upper deck plank',1.98,.075,.145,0,deck,-.90+i*.15,materials.fortWood[i%4]);
    for(const x of [-.84,.84])box(p,'Fort deck bearer',.12,.18,2.04,x,deck-.12,0,materials.fortFrame);
    for(const z of [-.84,.84])box(p,'Fort deck cross bearer',2.03,.18,.12,0,deck-.20,z,materials.fortFrame);
    // Broad long boards replace the earlier thin picket interpretation. The
    // photographed side is enclosed, while the ends still open onto the ladder
    // and slide. Narrow uneven gaps keep individual pieces of lumber readable.
    for(const x of [-1.0,1.0]){
      for(let i=0;i<12;i++){
        const z=-.913+i*.166,height=2.08+(i%3)*.019;
        box(p,'Fort rough vertical side board',.045,height,.153,x,.10+height/2,z,materials.fortWood[(i+(x>0?1:0))%4]);
        if(i%4===1){
          const knot=sphere(p,'Fort small visible board knot',1,x+Math.sign(x)*.025,.54+(i%3)*.43,z,materials.fortKnot,.002,.027,.012);knot.castShadow=false;
        }
        for(const y of [.38,1.23,2.05]){
          const nail=cylinder(p,'Fort weathered board nail',.0032,.0032,.003,x+Math.sign(x)*.024,y,z,materials.darkmetal,6);nail.rotation.z=Math.PI/2;nail.castShadow=false;
        }
      }
      for(const y of [.38,1.20,2.08])box(p,'Fort visible inner wall rail',.065,.10,2.04,x-Math.sign(x)*.050,y,0,materials.fortFrame);
      box(p,'Fort side top rail',.09,.085,2.09,x,2.23,0,materials.fortWood[1]);
      localCollision('backyard-fort','Fort solid boarded side',p,x,0,.055,2.04,.10,2.24);
    }
    // A small low slatted landing at the open end echoes the platform visible
    // next to the adult in IMG_0023; its hidden depth is an interpretation.
    for(let i=0;i<7;i++)box(p,'Fort lower open entrance landing',1.78,.055,.145,0,.115,.06+i*.15,materials.fortWood[(i+1)%4]);
    // Both slide and ladder have a real gap in the front/back handrail.
    for(const z of [-1,1])for(const x of [-.73,.73]){
      box(p,'Fort short end handrail',.55,.09,.08,x,2.13,z,materials.fortWood[1]);
      for(const dx of [-.18,0,.18])box(p,'Fort end rail picket',.055,.74,.045,x+dx,1.72,z,materials.fortFrame);
    }
    // A light slatted roof supplies shade without hiding the platform in aerial view.
    for(let i=0;i<14;i++){
      const x=-1.06+i*.163,y=3.05+.18*(1-Math.abs(x)/1.14);
      box(p,'Fort slatted timber canopy',.13,.045,2.24,x,y,0,materials.fortWood[1]);
    }
    for(const z of [-1.04,1.04]){
      rod(p,'Fort roof frame',[-1.12,3.04,z],[0,3.24,z],.04,materials.fortFrame,.04,5);
      rod(p,'Fort roof frame',[0,3.24,z],[1.12,3.04,z],.04,materials.fortFrame,.04,5);
    }
    // Five shallow wooden ladder treads lean toward the south opening.
    for(const x of [-.37,.37])rod(p,'Fort ladder stringer',[x,.06,2.02],[x,1.32,1.01],.044,materials.fortFrame,.044,6);
    for(let i=0;i<5;i++){const t=(i+1)/5;box(p,'Fort ladder tread',.78,.055,.18,0,.06+t*1.24,2.02-t*1.01,materials.fortWood[1]);}
    localCollision('backyard-fort','Raised fort platform',p,0,0,2.03,2.03,1.18,1.4);
    localCollision('backyard-fort','Fort ladder',p,0,1.52,.84,1.15,0,1.36);
    // A galvanized slide has a rolled bottom, turned-up sides and top handles.
    const slidePoints=[[0,1.32,-1.02],[0,1.26,-1.28],[0,.75,-2.12],[0,.17,-3.12],[0,.12,-3.7]];
    for(let i=0;i<slidePoints.length-1;i++){
      const a=slidePoints[i],b=slidePoints[i+1],length=v(b).sub(v(a)).length();
      const panel=box(p,'Galvanized slide bed',.59,.035,length,0,(a[1]+b[1])/2,(a[2]+b[2])/2,materials.metal);
      panel.rotation.x=-Math.atan2(b[1]-a[1],b[2]-a[2]);
    }
    for(const x of [-.315,.315]){
      curveRod(p,'Raised slide side',slidePoints.map(q=>[x,q[1]+.055,q[2]]),.035,materials.metal,28);
      curveRod(p,'Slide hand grip',[[x,1.3,-1.35],[x,1.9,-1.25],[x,2.05,-.90],[x,1.75,-.67]],.018,materials.metal,18);
    }
    rod(p,'Slide lower support',[-.26,.02,-2.85],[-.26,.33,-2.85],.022,materials.metal);
    rod(p,'Slide lower support',[.26,.02,-2.85],[.26,.33,-2.85],.022,materials.metal);
    localCollision('backyard-fort','Fort slide upper half',p,0,-1.73,.73,1.47,.2,1.38);
    localCollision('backyard-fort','Fort slide runout',p,0,-3.12,.73,1.32,0,.62);
  }
  {
    const p=makeItem('backyard-fort-swings','Two-place playset frame and black belt swing',6.0,-20.7,4.70,1.82,2.47,{
      yaw:.55,symbol:'swing',confirmedPlacement:true,sourcePhotos:['IMG_0023.jpeg'],
      notes:'The regular seat is a deeply curved black belt on silver chains, as photographed. The existing two-place beam and footprint are preserved. Its other slot has the photographed wood toddler seat in 1981 and the remembered brown horse glider in 1987; this age-based assignment is provisional because the new image is undated.'
    });
    box(p,'Swing beam',3.56,.14,.14,-2.65,2.36,.1,materials.fortFrame);
    for(const z of [-.70,.90]){
      rod(p,'Swing end A-frame',[-4.34,.03,z],[-4.34,2.38,.1],.065,materials.fortFrame,.065,8);
      localCollision('backyard-fort-swings','Swing A-frame foot',p,-4.34,z,.18,.18,0,.55);
    }
    rod(p,'Swing A-frame brace',[-4.34,.85,-.42],[-4.34,.85,.62],.035,materials.fortWood[1],.035,6);
    {
      const x=-2.02,half=.285,seatY=xx=>.52+.24*Math.pow(Math.abs(xx)/half,2.35),shape=new THREE.Shape();
      for(let i=0;i<=32;i++){const xx=-half+i*half/16;i?shape.lineTo(xx,seatY(xx)):shape.moveTo(xx,seatY(xx));}
      for(let i=32;i>=0;i--){const xx=-half+i*half/16;shape.lineTo(xx,seatY(xx)-.015);}shape.closePath();
      const belt=new THREE.ExtrudeGeometry(shape,{depth:.205,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:24});
      kit.mesh(p,'Photographed U-shaped black rubber belt seat',belt,materials.beltBlack,x,0,-.0025);
      for(const side of [-1,1]){
        const xx=x+side*.279;
        const clip=box(p,'Belt seat galvanized end clip',.060,.014,.212,xx,.754,.10,materials.metal);clip.rotation.z=side*.92;
        // Alternating oval links make the chains legible even close to the seat.
        for(let k=0;k<38;k++){
          const link=torus(p,'Alternating silver swing chain link',.012,.0029,xx,.792+k*.040,.10,materials.metal,false,10);
          link.scale.y=1.62;link.rotation.y=(k%2)*Math.PI/2;
        }
        torus(p,'Swing beam eye bolt',.025,.007,xx,2.315,.10,materials.darkmetal,false,12);
      }
      localCollision('backyard-fort-swings','Curved black belt swing seat',p,x,.1,.60,.23,.50,.80);
    }
  }
  const secondSwingX=6.0-3.32*Math.cos(.55)+.10*Math.sin(.55);
  const secondSwingZ=-20.7+3.32*Math.sin(.55)+.10*Math.cos(.55);
  {
    const p=makeItem('backyard-toddler-swing','Wooden slatted playset toddler swing',secondSwingX,secondSwingZ,.45,.44,2.34,{
      yaw:.55,symbol:'swing',sourcePhotos:['IMG_0023.jpeg'],eras:[1981],
      notes:'Wooden seat with broad back slats, side arms, pale ropes and a light front strap follows IMG_0023. Shares the second playset position with the 1987 horse glider so the original two-seat beam is retained. The 1981 assignment is a provisional age-based interpretation of an undated photo; the separate tree swing remains at its earlier photographed anchor.'
    });
    woodenToddlerSeat(p,{seatY:.49,topY:2.31,prefix:'Playset toddler swing'});
    for(const xx of [-.175,.175])torus(p,'Toddler swing beam eye bolt',.024,.007,xx,2.31,0,materials.darkmetal,false,12);
    localCollision('backyard-toddler-swing','Wooden playset toddler seat',p,0,0,.43,.43,.46,.88);
  }
  {
    // IMG_9945 shows a board-built tandem swing. Its long shared seat and
    // simple flat upright replace the earlier, unsupported molded animal body.
    const horseScale=.78,seatY=.61;
    const horsePoint=([x,y,z])=>[x*horseScale,seatY+(y-seatY)*horseScale,z*horseScale];
    const horse=makeItem('backyard-horse-swing','Photographed wooden tandem horse swing',secondSwingX,secondSwingZ,.94*horseScale,1.18*horseScale,2.34,{
      yaw:.55+Math.PI,symbol:'swing',eras:[1987],confirmedPlacement:true,sourcePhotos:['IMG_9945.jpeg'],
      notes:'IMG_9945 shows two children sharing a brown timber swing: a flat front horse-head/upright board, long plank seat, transverse wooden handle with circular discs, and four silver chains. Jared requests a smaller horse in 1987: its timber body is 78 percent of the previous size, about 0.73 m wide and 0.92 m long, with the seat still 0.61 m above the lawn and the upright about 1.05 m high. Chains reconnect the smaller body to the unchanged beam. The second-slot position and confirmed facing remain; dimensions are reconstruction estimates.'
    });
    // Two adjacent long planks make one simple shared straddle seat. End-grain
    // edges, a broad rear cross seat and low rails follow the visible timberwork.
    for(const x of [-.0825,.0825])box(horse,'Long shared tandem seat plank',.155,.060,1.10,x,.61,-.025,materials.horseBrown);
    for(const x of [-.113,.113])box(horse,'Tandem seat underside timber rail',.045,.075,1.08,x,.547,-.025,materials.horseDark);
    box(horse,'Broad rear wooden cross seat',.53,.060,.20,0,.61,-.46,materials.horseBrown);
    for(const x of [-.225,.225])box(horse,'Short rear seat upright',.035,.21,.035,x,.713,-.51,materials.horseDark);
    box(horse,'Low wooden rear seat back',.53,.13,.035,0,.79,-.525,materials.horseBrown);
    // A sawn profile has real flat timber sides. Small angled cuts suggest the
    // remembered horse head without adding painted eyes or sculpted anatomy.
    const outline=[[-.070,.19],[.070,.19],[.085,.60],[.105,.88],[.210,.955],[.222,1.025],[.153,1.09],[.068,1.12],[.024,1.17],[-.018,1.14],[-.060,1.10],[-.080,.91]];
    const shape=new THREE.Shape();outline.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();
    const upright=new THREE.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:1});
    upright.translate(0,0,-.0375);upright.rotateY(-Math.PI/2);
    kit.mesh(horse,'Flat sawn timber horse-head upright',upright,materials.horseBrown,0,0,.27);
    const handle=cylinder(horse,'Long horizontal wooden tandem hand grip',.028,.028,.90,0,1.015,.325,materials.horseDark,18);handle.rotation.z=Math.PI/2;
    for(const side of [-1,1]){
      const disc=cylinder(horse,'Circular wooden handle end disc',.058,.058,.026,side*.395,1.015,.325,materials.horseBrown,24);disc.rotation.z=Math.PI/2;
      const cap=cylinder(horse,'Wooden handle rounded outer end',.030,.030,.018,side*.458,1.015,.325,materials.horseBrown,16);cap.rotation.z=Math.PI/2;
    }
    box(horse,'Low plain wooden foot crossbar',.57,.045,.14,0,.255,.31,materials.horseDark);
    // Shrink only the wooden body about its seat height. The suspension still
    // reaches the existing overhead beam rather than floating below it.
    for(const part of horse.children){
      part.position.fromArray(horsePoint(part.position.toArray()));
      part.scale.multiplyScalar(horseScale);
    }
    // Four separate silver chains hang from the retained two-place beam. The
    // front pair ends on the hand-grip tips; the rear pair supports the back seat.
    function linkedChain(a,b,label){
      const start=v(a),end=v(b),axis=end.clone().sub(start),length=axis.length();axis.normalize();
      const pitch=.039,count=Math.max(2,Math.round(length/pitch));
      const orientation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis);
      for(let i=0;i<=count;i++){
        const at=start.clone().lerp(end,i/count),link=torus(horse,label,.012,.0029,at.x,at.y,at.z,materials.metal,false,10);
        link.scale.y=1.65;link.quaternion.copy(orientation);
        if(i%2)link.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis,Math.PI/2));
      }
    }
    for(const side of [-1,1]){
      linkedChain(horsePoint([side*.448,1.015,.325]),[side*.205,2.30,.04],'Front silver tandem-swing chain link');
      linkedChain(horsePoint([side*.245,.805,-.505]),[side*.205,2.30,-.04],'Rear silver tandem-swing chain link');
      for(const z of [-.04,.04])torus(horse,'Tandem chain upper beam eye',.025,.006,side*.205,2.30,z,materials.darkmetal,false,12);
      for(const anchor of [[side*.445,1.015,.325],[side*.245,.805,-.505]]){
        const [x,y,z]=horsePoint(anchor);torus(horse,'Tandem chain lower attachment ring',.022,.005,x,y,z,materials.metal,false,14);
      }
      for(const z of [-.46,.37]){
        const [bx,by,bz]=horsePoint([side*.09,.644,z]);
        const bolt=cylinder(horse,'Tandem seat small flush bolt',.008*horseScale,.008*horseScale,.006*horseScale,bx,by,bz,materials.metal,8);bolt.castShadow=false;
      }
    }
    // Only the physical timber body blocks movement, never the chain envelope.
    localCollision('backyard-horse-swing','Wooden tandem shared seat and rear back',horse,0,-.04*horseScale,.56*horseScale,1.14*horseScale,horsePoint([0,.50,0])[1],horsePoint([0,.87,0])[1]);
    localCollision('backyard-horse-swing','Wooden tandem front upright and hand grip',horse,0,.345*horseScale,.94*horseScale,.34*horseScale,horsePoint([0,.19,0])[1],horsePoint([0,1.19,0])[1]);
  }

  // IMG_0024 clearly shows a chunky yellow tabletop and rounded orange-red
  // ends. The lower bench structure is partly cropped, so this stays a simple
  // child-sized interpretation rather than inventing a manufacturer or model.
  {
    const p=makeItem('backyard-child-picnic-table','Orange and yellow child table with benches',5.25,-26.10,1.35,1.10,.57,{
      yaw:-.14,symbol:'table',sourcePhotos:['IMG_0024.jpeg'],
      notes:'The thick yellow top and rounded orange-red ends follow IMG_0024. Two low yellow bench seats, their hidden braces, estimated 0.55 m tabletop height and lawn location are interpreted from the cropped view. The set remains outdoors in both years; its food bowl and handled water cup are separately placed in the kitchen as requested.'
    });
    roundedBlock(p,'Thick rounded yellow child tabletop',1.20,.085,.62,.035,0,.525,0,materials.childTableYellow);
    for(const x of [-.61,.61]){
      roundedBlock(p,'Orange rounded table end cap',.17,.17,.69,.064,x,.485,0,materials.childTableOrange);
      roundedBlock(p,'Orange lower bench support crossbar',.15,.10,1.05,.040,x,.235,0,materials.childTableOrange);
      for(const side of [-1,1]){
        const leg=roundedBlock(p,'Orange splayed molded child table leg',.15,.43,.19,.055,x,.235,side*.29,materials.childTableOrange);leg.rotation.x=side*.27;
        roundedBlock(p,'Orange rounded child table foot',.18,.065,.27,.029,x,.040,side*.357,materials.childTableOrange);
      }
    }
    for(const side of [-1,1]){
      roundedBlock(p,'Yellow child bench seat',1.20,.072,.235,.030,0,.300,side*.43,materials.childTableYellow);
      roundedBlock(p,'Orange bench underside brace',1.10,.052,.12,.023,0,.252,side*.43,materials.childTableOrange);
    }
    localCollision('backyard-child-picnic-table','Child picnic table top and rounded end supports',p,0,0,1.36,.70,0,.57);
    for(const side of [-1,1])localCollision('backyard-child-picnic-table','Low yellow outdoor child bench',p,0,side*.43,1.22,.24,0,.34);
  }

  // Jared's cable car was a yellow triangle with two hand grips. The trolley
  // hangs directly from the cable, and there is no seat underneath the rider.
  {
    const x0=-.8,z0=-19.65,x1=cableTreeX,z1=cableTreeZ;
    const p=makeItem('backyard-cable-car','Yellow triangular cable car and two handles',(x0+x1)/2,(z0+z1)/2,x1-x0+.1,5.9,3.12,{
      symbol:'cable',spatialScope:'cable-to-east-neighbor',confirmedPlacement:true,
      notes:'Jared confirmed a yellow triangular hanging handhold with two handles and no seat. Its dedicated yellow material retains its original color across the property boundary; the support tree beyond the east fence stays monochrome. Cable height, trolley details and handle dimensions are provisional; the prop is static.'
    });
    const a=[x0-p.position.x,2.80,z0-p.position.z],b=[x1-p.position.x,3.02,z1-p.position.z];
    const mid=[(a[0]+b[0])/2,2.63,(a[2]+b[2])/2];
    const cableCurve=new THREE.CatmullRomCurve3([v(a),v(mid),v(b)]);
    kit.mesh(p,'Cable reaching the neighbor’s tree',new THREE.TubeGeometry(cableCurve,56,.010,6,false),materials.darkmetal);
    // Sample the same actual curve for the trolley to keep its wheel on the wire.
    const trolleyAt=cableCurve.getPoint(.66),tangent=cableCurve.getTangent(.66).normalize();
    const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
    const frame=new THREE.Group();frame.name='Yellow triangular hanging handhold';frame.position.copy(trolleyAt);
    frame.rotation.y=Math.atan2(side.z*-1,side.x);p.add(frame);
    const wheel=torus(frame,'Cable trolley flanged wheel',.052,.015,0,.043,0,materials.metal,false,20);wheel.rotation.y=Math.PI/2;
    for(const s of [-1,1]){
      box(frame,'Yellow trolley side plate',.015,.154,.145,s*.035,-.012,0,materials.yellow);
      const axle=cylinder(frame,'Trolley axle cap',.018,.018,.015,s*.046,.041,0,materials.darkmetal,12);axle.rotation.z=Math.PI/2;
      rod(frame,'Trolley lower cheek',[s*.035,-.065,0],[s*.015,-.17,0],.015,materials.yellow,.015,8);
    }
    rod(frame,'Short yellow hanging link',[0,-.13,0],[0,-.31,0],.022,materials.yellow,.022,10);
    const top=[0,-.30,0],left=[-.185,-.61,0],right=[.185,-.61,0];
    for(const [start,end] of [[top,left],[left,right],[right,top]])rod(frame,'Yellow triangular handhold frame',start,end,.031,materials.yellow,.031,10);
    for(const s of [-1,1]){
      rod(frame,'Yellow hand grip',[s*.17,-.61,0],[s*.34,-.61,0],.043,materials.yellow,.043,12);
      const stop=cylinder(frame,'Rounded yellow hand grip end stop',.047,.047,.019,s*.345,-.61,0,materials.yellow,12);stop.rotation.z=Math.PI/2;
      for(let j=0;j<5;j++){
        const grip=torus(frame,'Molded hand grip ridge',.043,.0025,s*(.21+j*.024),-.61,0,materials.yellow,false,16);grip.rotation.y=Math.PI/2;
      }
    }
    // Straps wrap the supporting trunks at the cable's two attachment heights.
    for(const endpoint of [a,b]){
      torus(p,'Cable anchor strap around tree',.132,.012,endpoint[0],endpoint[1],endpoint[2],materials.darkmetal,true,24);
      rod(p,'Cable anchor eye',[endpoint[0],endpoint[1],endpoint[2]],[endpoint[0]-.12,endpoint[1],endpoint[2]],.016,materials.metal,.016,8);
    }
  }

  {
    const p=makeItem('backyard-corner-garden','Small corner garden',7.8,-28.4,2.5,2.20,.8,{symbol:'garden',notes:'Triangular rear-east garden bed follows the sketch. Soil, edging and young vegetables are inferred.'});
    const shape=new THREE.Shape();shape.moveTo(-1.17,1.05);shape.lineTo(1.17,1.05);shape.lineTo(1.17,-1.05);shape.closePath();
    const soil=kit.mesh(p,'Triangular cultivated soil',new THREE.ShapeGeometry(shape),materials.soil,0,.065,0);soil.rotation.x=-Math.PI/2;
    const corners=[[-1.17,.1,-1.05],[1.17,.1,-1.05],[1.17,.1,1.05]];
    for(let i=0;i<3;i++)rod(p,'Low timber garden edging',corners[i],corners[(i+1)%3],.05,materials.timber,.05,5);
    for(const [x,z] of [[-.66,-.80],[-.10,-.80],[.48,-.80],[.98,-.80],[.48,-.23],[.98,-.23],[.98,.39]]){
      cylinder(p,'Vegetable stem',.008,.012,.28,x,.21,z,materials.leaves[0],5);
      for(let k=0;k<5;k++){
        const a=k*2.4;
        const leaf=sphere(p,'Garden vegetable leaf',.11,x+Math.cos(a)*.12,.17+k*.035,z+Math.sin(a)*.12,materials.leaves[k%4],1,.35,.7);leaf.rotation.z=Math.sin(a)*.45;
      }
    }
    // Low edging is visible but stepping into the garden is left unrestricted.
  }

  // Retain the earlier remembered set in 1981. IMG_0053 supplies the separate
  // blue metal, glass and cushioned set used at this same anchor in 1987.
  {
    const p=makeItem('backyard-patio-table','Round patio table in 1981',-.8,-13.65,1.25,1.25,.76,{eras:[1981],symbol:'table',notes:'Round patio table is drawn here. The earlier cream metal frame and slatted tabletop remain provisional; the photo-supported blue glass set replaces it in 1987.'});
    cylinder(p,'Patio tabletop rim',.61,.61,.045,0,.73,0,materials.cream,48);
    for(let i=0;i<9;i++){
      const z=(i-4)*.128,length=2*Math.sqrt(Math.max(0,.575*.575-z*z));
      box(p,'Patio table slat',length,.016,.113,0,.763,z,materials.endgrain);
    }
    for(const x of [-.32,.32])for(const z of [-.32,.32])rod(p,'Patio table metal leg',[x,.02,z],[x*.78,.71,z*.78],.017,materials.cream,.017,8);
    rod(p,'Patio table cross brace',[-.33,.19,-.33],[.33,.19,.33],.012,materials.cream);
    rod(p,'Patio table cross brace',[-.33,.19,.33],[.33,.19,-.33],.012,materials.cream);
    collision('backyard-patio-table','Round patio table',-.8,-13.65,1.20,1.20,0,.79);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,x=-.8+Math.sin(a)*1.05,z=-13.65+Math.cos(a)*1.05;
      const chair=makeItem(`backyard-patio-chair-${i+1}`,'Pale blue and cream patio web chair in 1981',x,z,.52,.56,.85,{eras:[1981],yaw:a,symbol:'chair',sourcePhotos:['IMG_9958.jpeg'],notes:'Pale turquoise/blue and cream webbing follows the visible backyard lawn chair. Retained in 1981; the four-chair arrangement around the remembered round table remains inferred.'});
      for(const xx of [-.23,.23]){
        for(const zz of [-.22,.22])rod(chair,'Patio chair tubular leg',[xx,.03,zz],[xx,.43,zz],.014,materials.cream,.014,7);
        rod(chair,'Patio chair back upright',[xx,.40,.23],[xx,.85,.29],.014,materials.cream,.014,7);
        rod(chair,'Patio chair seat edge',[xx,.43,-.23],[xx,.43,.23],.014,materials.cream,.014,7);
      }
      rod(chair,'Patio chair top rail',[-.23,.85,.29],[.23,.85,.29],.014,materials.cream,.014,7);
      for(let j=0;j<5;j++)box(chair,'Patio chair vinyl seat strap',.43,.014,.066,0,.45,-.17+j*.085,j%2?materials.chairCream:materials.chairBlue);
      for(let j=0;j<4;j++)box(chair,'Patio chair vinyl back strap',.43,.055,.014,0,.55+j*.083,.25+j*.012,j%2?materials.chairCream:materials.chairBlue);
      for(const xx of [-.13,0,.13]){
        box(chair,'Interwoven pale chair seat band',.027,.005,.44,xx,.460,0,materials.chairCream);
        const backBand=box(chair,'Interwoven pale chair back band',.027,.30,.005,xx,.677,.270,materials.chairCream);backBand.rotation.x=.14;
      }
      collision(`backyard-patio-chair-${i+1}`,'Patio chair',x,z,.5,.55,0,.87,a);
    }
  }
  const patioPhotoSet=buildPhotographedPatio(THREE,{kit,makeItem,collision,localCollision,
    helpers:{box,cylinder,rod,sphere,torus,curveRod,roundedBlock}});

  // These two modest patio accents are visible behind the pool in IMG_9949.
  // Their placements fit the established walls and leave the table approaches.
  {
    const p=makeItem('backyard-raised-planter','Sage green planter on folding legs',-.87,-11.95,1.14,.42,.84,{
      symbol:'planter',confirmedPlacement:true,spatialScope:'rear-wall-planter',sourcePhotos:['IMG_9949.jpeg'],
      notes:'The pool photograph shows a low rectangular sage-green planter on thin metal legs beside the rear window. This 1.10 m long interpretation sits under the large family-room window, shifted east to leave the newly confirmed kitchen exit and its landing clear. It stays clear of the courtyard chairs and flower pot; exact placement and plants are provisional.'
    });
    // Sloped trough walls leave an actual soil-filled opening at the top.
    box(p,'Planter trough bottom',.94,.035,.26,0,.455,0,materials.planterGreen);
    for(const zz of [-.163,.163]){
      const wall=box(p,'Sloping green planter long wall',1.10,.22,.018,0,.555,zz,materials.planterGreen);wall.rotation.x=(zz<0?-1:1)*.27;
      rod(p,'Green rolled planter long rim',[-.56,.67,zz*1.12],[.56,.67,zz*1.12],.012,materials.planterGreen,.012,8);
    }
    for(const xx of [-.517,.517]){
      const wall=box(p,'Sloping green planter end wall',.018,.22,.34,xx,.555,0,materials.planterGreen);wall.rotation.z=(xx<0?1:-1)*.31;
      rod(p,'Green rolled planter end rim',[xx*1.08,.67,-.18],[xx*1.08,.67,.18],.012,materials.planterGreen,.012,8);
    }
    box(p,'Dark soil in green planter',1.045,.014,.31,0,.645,0,materials.soil);
    for(const xx of [-.39,.39])for(const side of [-1,1])rod(p,'Folding planter X leg',[xx,.02,side*.21],[xx,.47,-side*.13],.009,materials.darkmetal,.009,6);
    for(const zz of [-.21,.21])rod(p,'Planter lower frame rail',[-.4,.035,zz],[.4,.035,zz],.008,materials.darkmetal,.008,6);
    for(let j=0;j<6;j++){
      const xx=-.43+j*.172,zz=Math.sin(j*2.7)*.065;
      rod(p,'Planter leafy stem',[xx,.65,zz],[xx+.02,.81,zz],.006,materials.leaves[0],.003,5);
      for(let k=0;k<4;k++){
        const a=k*2.4+j*.5,leaf=sphere(p,'Small planter leaf',.065,xx+Math.cos(a)*.053,.71+k*.029,zz+Math.sin(a)*.054,materials.leaves[(k+j)%4],1,.32,.62);leaf.rotation.z=Math.sin(a)*.45;
      }
    }
    collision('backyard-raised-planter','Raised green planter and frame',-.87,-11.95,1.14,.42,0,.69);
  }
  {
    const p=makeItem('backyard-flower-pot','Terracotta pot with red flowers',.55,-12.05,.43,.43,.73,{
      symbol:'planter',confirmedPlacement:true,spatialScope:'rear-wall-planter',sourcePhotos:['IMG_9949.jpeg'],
      notes:'A terracotta pot and red flower appear beside the rear window in the pool photo. The 0.30 m pot and plant silhouette are interpreted; no exact plant species is assumed.'
    });
    cylinder(p,'Tapered terracotta pot',.145,.095,.27,0,.145,0,materials.terracotta,28);
    torus(p,'Terracotta pot upper lip',.145,.018,0,.28,0,materials.terracotta,true,32);
    cylinder(p,'Visible flower pot soil',.129,.129,.014,0,.274,0,materials.soil,28);
    torus(p,'Terracotta saucer rim',.118,.012,0,.018,0,materials.terracotta,true,28);
    for(let j=0;j<5;j++){
      const a=j*2.4,xx=Math.cos(a)*.070,zz=Math.sin(a)*.070,top=.59+(j%3)*.045;
      rod(p,'Potted flower green stem',[0,.28,0],[xx,top,zz],.007,materials.leaves[0],.004,5);
      for(let k=0;k<3;k++){
        const aa=a+k*2.2,leaf=sphere(p,'Potted flower leaf',.077,Math.cos(aa)*.085,.36+k*.06,Math.sin(aa)*.085,materials.leaves[(j+k)%4],1,.32,.72);leaf.rotation.z=Math.cos(aa)*.45;
      }
      for(let k=0;k<5;k++){
        const aa=k*Math.PI*2/5;sphere(p,'Small red flower petal',.024,xx+Math.cos(aa)*.020,top,zz+Math.sin(aa)*.020,materials.flowerRed,1,.42,.8);
      }
      sphere(p,'Red flower center',.014,xx,top+.009,zz,materials.orange,1,.5,1);
    }
    collision('backyard-flower-pot','Terracotta flower pot',.55,-12.05,.33,.33,0,.32);
  }

  // IMG_0101 is sideways. Upright, five colored bands run over the top
  // rail and the lighter cross straps alternate in front of and behind them.
  {
    const id='backyard-green-folding-chair';
    const p=makeItem(id,'Striped aluminum folding lawn chair',.70,-15.30,.64,.66,.91,{
      yaw:.12,symbol:'chair',sourcePhotos:['IMG_0032.jpeg','IMG_0101.jpeg'],
      notes:'Rounded aluminum frame, mint armrests and woven straps from the close photograph. The partly hidden seat repeats the back pattern. Position and presence in both years follow the earlier courtyard reconstruction.'
    });
    const alloy=kit.material('Lawn chair brushed aluminum',0xc6cfcc,{roughness:.37,metalness:.44});
    const web=(name,color)=>kit.material('Lawn chair '+name,color,{roughness:.91,wood:false,side:THREE.DoubleSide});
    const green=[web('sage webbing',0x8faf91),web('pine edging',0x467963)];
    const yellow=[web('butter yellow webbing',0xe5d49a),web('gold edging',0xc29b45)];
    const coral=[web('faded coral webbing',0xd9907b),web('red edging',0xb45142)];
    const cross=[web('ivory cross straps',0xe9e6cf),web('seafoam woven stripe',0x94b6a6)];
    const bands=[green,yellow,coral,yellow,green];
    for(const x of [-.267,.267]){
      // Opposing diagonal legs are the recognizable folding X when seen sideways.
      rod(p,'Folding chair aluminum front diagonal leg',[x,.025,-.284],[x,.465,.210],.0125,alloy,.0125,8);
      rod(p,'Folding chair aluminum rear diagonal leg',[x,.025,.295],[x,.455,-.215],.0125,alloy,.0125,8);
      rod(p,'Folding chair short arm upright',[x,.445,-.205],[x,.610,-.205],.0115,alloy,.0115,8);
      rod(p,'Folding chair arm to back brace',[x,.605,.170],[x,.475,.218],.0105,alloy,.0105,8);
      roundedBlock(p,'Pale rounded folding chair armrest',.062,.029,.468,.012,x,.618,-.008,materials.chairArm);
      for(const z of [-.284,.295]){
        cylinder(p,'Folding chair small dark foot',.0165,.018,.026,x,.019,z,materials.darkmetal,8);
        localCollision(id,'Folding lawn chair narrow leg',p,x,z,.045,.045,0,.46);
      }
      const pivot=cylinder(p,'Folding chair round hinge cap',.021,.021,.009,x+(x<0?-.009:.009),.246,.013,alloy,12);pivot.rotation.z=Math.PI/2;
      localCollision(id,'Folding lawn chair narrow armrest',p,x,-.018,.072,.445,.59,.64);
    }
    curveRod(p,'Folding chair rounded U back tube',[
      [-.25,.448,.205],[-.25,.795,.284],[-.242,.861,.298],[-.194,.887,.304],[-.11,.889,.304],
      [.11,.889,.304],[.194,.887,.304],[.242,.861,.298],[.25,.795,.284],[.25,.448,.205]
    ],.0125,alloy,38);
    curveRod(p,'Folding chair rounded U seat tube',[
      [-.25,.443,.213],[-.25,.443,-.200],[-.230,.443,-.245],[-.190,.443,-.258],
      [.190,.443,-.258],[.230,.443,-.245],[.25,.443,-.200],[.25,.443,.213]
    ],.0125,alloy,32);
    rod(p,'Folding chair lower rear rail',[-.267,.095,.235],[.267,.095,.235],.0105,alloy,.0105,8);
    rod(p,'Lawn chair webbing support rail',[-.25,.449,.208],[.25,.449,.208],.0125,alloy);
    // Build a continuous strip from paired edge points. The hems and
    // pinstripes share boundaries, so both faces read clearly at close range.
    function strip(name,path,lo,hi,material){
      const vertices=[],index=[];
      for(const [i,point]of path.entries()){
        vertices.push(...point(lo),...point(hi));
        if(i){const k=i*2;index.push(k-2,k-1,k,k,k-1,k+1);}
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geo.setIndex(index);geo.computeVertexNormals();
      kit.mesh(p,name,geo,material);
    }
    for(const back of [true,false]){
      const label='Lawn chair '+(back?'back':'seat');
      // Positive lift points toward the sitter. In the gap between two
      // cross straps each long ribbon changes from over to under.
      const point=(x,t,lift)=>back?[x,.449+.44*t+lift*.21,.208+.096*t-lift]:
        [x,.444+lift+.005*t,-.258+.466*t];
      for(const [column,pair]of bands.entries()){
        const center=(column-2)*.082;
        const path=[];
        const add=(t,lift)=>path.push(offset=>point(center+offset,t,lift));
        add(0,.013);
        for(let row=0;row<4;row++){
          const t=(row+1)/5,lift=(row+column)%2?-.005:.005;
          add(t-.077,lift);add(t+.077,lift);
        }
        add(1,.013);
        // Wrap the free ends over the top tube and front seat tube.
        for(let i=1;i<=8;i++){
          const a=i*Math.PI/8,reach=.013*Math.sin(a),rise=.013*Math.cos(a);
          const t=back?1+reach/.44:-reach/.466;
          const edge=offset=>point(center+offset,t,rise);
          if(back)path.push(edge);else path.unshift(edge);
        }
        for(const [a,b,m] of [[-.032,-.026,pair[1]],[-.026,.026,pair[0]],[.026,.032,pair[1]]])
          strip(label+' lengthwise webbing',path,a,b,m);
      }
      for(let row=0;row<4;row++){
        const t=(row+1)/5,span=back?.44:.466;
        const path=[-.25,-.208,.208,.25].map(x=>offset=>point(x,t+offset/span,0));
        for(const [lo,hi,mat]of [[-.033,-.027,1],[-.027,-.005,0],[-.005,.005,1],[.005,.027,0],[.027,.033,1]])
          strip(label+' horizontal striped webbing',path,lo,hi,cross[mat]);
      }
    }
    localCollision(id,'Folding lawn chair seat',p,0,-.017,.49,.49,.425,.465);
    localCollision(id,'Folding lawn chair back frame',p,0,.263,.51,.105,.46,.90);
  }

  function hoop(id,name,x,z,rimHeight,scale,{toy=false}={}){
    // Both boards lie in the X/Y plane; their target and rim project toward +Z,
    // which is the street in the aerial-calibrated property coordinate system.
    const p=makeItem(id,name,x,z,1.20*scale,.9*scale,rimHeight+.63*scale,{
      symbol:'hoop',confirmedPlacement:true,spatialScope:toy?'lot':'garage-mounted',facing:'south-to-street',
      notes:toy?'Jared confirmed a small toy basketball hoop facing the street. A low plastic base, post, 0.48 m board and 0.92 m rim are provisional size and color interpretations.':'Jared confirmed the large hoop was fixed to the center of the garage, facing the street. Metal brackets connect it to the front-center pier/header; the two door bays remain open beneath it. Board dimensions and rim height are provisional.'
    });
    const faceMaterial=toy?materials.toyRed:materials.rim;
    const rimRadius=.225*scale,boardY=rimHeight+.25*scale,boardZ=0;
    if(toy){
      // A little molded toy, not a scaled-down regulation steel goal.
      const base=box(p,'Toy hoop low plastic base',.47,.075,.43,0,.042,-.105,materials.toyBlue);
      cylinder(p,'Toy hoop rounded base cap',.17,.20,.035,0,.095,-.10,materials.toyBlue,24);
      cylinder(p,'Toy hoop plastic upright',.023,.037,rimHeight+.15*scale,0,(rimHeight+.15*scale)/2,-.13,materials.toyRed,12);
      rod(p,'Toy backboard support',[0,rimHeight+.14*scale,-.13],[0,boardY,-.018],.025,materials.toyRed,.025,9);
      collision(id,'Toy hoop low plastic base',x,z-.105,.47,.43,0,.115);
      collision(id,'Toy basketball upright',x,z-.13,.09,.09,.10,rimHeight+.15*scale);
      base.userData.toy=true;
    }else{
      // The roof is not moved. A compact bracket rises from the existing center
      // pier/header just in front of the eave, clear of both open door portals.
      const garage=site.garage,wallFront=garage.z1-garage.wallInset;
      const pierZ=wallFront+.06-z,attachY=2.55-floorY;
      for(const xx of [-.10,.10]){
        box(p,'Garage hoop mounting plate',.09,.20,.024,xx,attachY,pierZ,materials.darkmetal);
        rod(p,'Garage-mounted vertical hoop bracket',[xx,attachY-.05,pierZ],[xx,boardY+.22*scale,-.065],.028,materials.darkmetal,.028,10);
        rod(p,'Garage hoop diagonal brace',[xx,attachY,pierZ],[xx,boardY-.15*scale,-.065],.025,materials.darkmetal,.025,10);
        for(const dy of [-.062,.062]){
          const bolt=cylinder(p,'Garage mounting bolt',.014,.014,.012,xx,attachY+dy,pierZ+.018,materials.metal,8);bolt.rotation.x=Math.PI/2;
        }
      }
      box(p,'Garage hoop rear cross bracket',.66*scale,.055,.055,0,boardY,-.065,materials.darkmetal);
      collision(id,'Garage-mounted backboard',x,z,1.18*scale,.055*scale,boardY-.365*scale,boardY+.365*scale);
    }
    box(p,toy?'Toy basketball backboard':'Garage basketball backboard',1.18*scale,.73*scale,.045*scale,0,boardY,boardZ,materials.backboard);
    for(const xx of [-.573,.573])box(p,'Backboard colored edge',.022*scale,.73*scale,.012*scale,xx*scale,boardY,.026*scale,faceMaterial);
    for(const yy of [boardY-.354*scale,boardY+.354*scale])box(p,'Backboard colored edge',1.18*scale,.022*scale,.012*scale,0,yy,.026*scale,faceMaterial);
    for(const xx of [-.22,.22])box(p,'South-facing backboard target stripe',.016*scale,.28*scale,.009*scale,xx*scale,rimHeight+.22*scale,.027*scale,faceMaterial);
    for(const yy of [rimHeight+.08*scale,rimHeight+.36*scale])box(p,'South-facing backboard target stripe',.46*scale,.016*scale,.009*scale,0,yy,.027*scale,faceMaterial);
    rod(p,'South-facing basketball rim mount',[0,rimHeight,.025*scale],[0,rimHeight,.13*scale],.022*scale,faceMaterial);
    const rimZ=.335*scale;
    torus(p,'South-facing basketball hoop rim',rimRadius,.014*scale,0,rimHeight,rimZ,faceMaterial,true,32);
    for(let i=0;i<12;i++){
      const a=i*Math.PI*2/12,b=a+Math.PI/6;
      rod(p,'Basketball net cord',[Math.cos(a)*.22*scale,rimHeight-.015*scale,rimZ+Math.sin(a)*.22*scale],[Math.cos(b)*.135*scale,rimHeight-.34*scale,rimZ+Math.sin(b)*.135*scale],.0037*scale,materials.rope,.0037*scale,4);
    }
    torus(p,'Basketball net lower loop',.135*scale,.0037*scale,0,rimHeight-.34*scale,rimZ,materials.rope,true,24);
  }
  hoop('backyard-large-hoop','Basketball hoop fixed to the garage center',(site.garage.x0+site.garage.x1)/2,site.garage.z1+.22,3.05,1);
  hoop('backyard-small-hoop','Little toy basketball hoop',-11.80,-17.75,.92,.40,{toy:true});
  {
    const p=makeItem('backyard-basketball','Basketball beside the drive',-11.52,-18.65,.24,.24,.24,{symbol:'ball',notes:'A small loose basketball makes the two remembered hoops readable.'});
    kit.mesh(p,'Smooth orange basketball',new THREE.SphereGeometry(.12,40,28),materials.orange,0,.12,0);
    // Channels follow the actual sphere surface, so their edges cannot detach
    // from the formerly coarse ball facets. Two great circles plus the curved
    // paired panel seam make the familiar eight-panel basketball pattern.
    const seamRadius=.1196,seamWidth=.0021;
    for(const angle of [0,Math.PI/2]){
      const seam=torus(p,'Basketball black great-circle channel',seamRadius,seamWidth,0,.12,0,materials.ballSeam,false,80);seam.rotation.y=angle;
    }
    const panels=[];
    for(let i=0;i<=160;i++){
      const a=i*Math.PI*2/160,lat=.48*Math.cos(a*2),r=Math.cos(lat)*seamRadius;
      panels.push([Math.cos(a)*r,.12+Math.sin(lat)*seamRadius,Math.sin(a)*r]);
    }
    const channelCurve=new THREE.CatmullRomCurve3(panels.slice(0,-1).map(v),true,'centripetal');
    kit.mesh(p,'Basketball curved black panel channel',new THREE.TubeGeometry(channelCurve,160,seamWidth,6,true),materials.ballSeam);
  }

  // Small angular pieces of remembered red glass lie in the narrow strip north
  // of the garage. They remain a visual detail, without movement or damage code.
  {
    const garage=site.garage,x=(garage.x0+garage.x1)/2,z=(site.lot.z0+garage.z0)/2;
    const p=makeItem('backyard-red-glass','Broken red glass behind the garage',x,z,4.10,.72,.065,{
      symbol:'glass',confirmedPlacement:true,spatialScope:'behind-garage',
      notes:'Jared remembers broken red shards of glass behind the garage. The angular translucent pieces are placed north of its rear wall; quantity, size and exact scatter are interpreted.'
    });
    for(let i=0;i<34;i++){
      const xx=(random()-.5)*3.90,zz=(random()-.5)*.60,size=.035+random()*.095;
      const y=.008+random()*.009,thickness=.004+random()*.004;
      const points=[[-size,y,-size*.42],[size*.84,y+random()*.015,-size*.23],[size*.22,y+random()*.012,size*.68]];
      const vertices=[],indices=[];
      for(const dy of [0,thickness])for(const point of points)vertices.push(point[0],point[1]+dy,point[2]);
      indices.push(0,2,1,3,4,5);
      for(let j=0;j<3;j++){const k=(j+1)%3;indices.push(j,k,k+3,j,k+3,j+3);}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
      const shard=kit.mesh(p,'Angular broken red glass shard',geometry,materials.redGlass[i%3],xx,0,zz);shard.rotation.y=random()*Math.PI*2;shard.castShadow=false;
    }
  }

  const result=kit.finish();
  // Metadata stays useful after batching, including real geometry bounds and
  // an explicit confidence label instead of implying measurements from a sketch.
  for(const item of result.items){
    const {min,max}=item.geometryBounds;
    const actualFootprint=[[min[0],min[2]],[max[0],min[2]],[max[0],max[2]],[min[0],max[2]]];
    item.metadata={
      source:item.sourcePhotos?'Jared’s annotated childhood layout and supplied family photographs':'Jared’s annotated childhood layout',
      sourcePhotos:item.sourcePhotos||[],
      status:item.sourcePhotos?'photo-supported-feature-with-provisional-dimensions':item.confirmedPlacement?'user-confirmed-feature-with-provisional-dimensions':'provisional-memory-placement',
      spatialScope:item.spatialScope||'lot',
      footprint:actualFootprint,
      footprintKind:'World-axis bounds of all visible geometry, including overhanging and hanging parts. Movement uses the separate solid-part colliders.',
      bounds:item.geometryBounds,
      notes:item.notes,
    };
    // Some assemblies extend to one side of their construction anchor. Record
    // that full extent, rather than a misleading centred nominal rectangle.
    item.nominalFootprint=item.footprint;
    item.footprint=actualFootprint;
  }
  result.group.userData={...result.group.userData,source:'Jared’s childhood layout and family photographs',frontYardUnchanged:true,patioPhotoSet};
  let outdoorVisible=true;
  for(const collider of colliders)collider.eras=[...result.items.find(item=>item.id===collider.itemId).eras];
  const applyColliderEra=()=>{for(const collider of colliders)collider.enabled=outdoorVisible&&collider.eras.includes(result.getEra());};
  const setEra=year=>{
    const activeYear=result.setEra(year);
    for(const [material,fresh,weathered] of playsetFinishes)material.color.setHex(activeYear===1981?fresh:weathered);
    result.group.userData.playsetFinish=activeYear===1981?'Fresh light natural wood':'Darker weathered wood in the later view';
    applyColliderEra();return activeYear;
  };
  const setVisible=on=>{outdoorVisible=Boolean(on);result.setVisible(on);applyColliderEra();};
  setEra(result.getEra());
  return {...result,colliders,setEra,setVisible,notes:[
    'Outdoor objects follow the hand-drawn layout, later recollections and family photographs. Dimensions and concealed placement details remain provisional.',
    'The white inflatable pool follows IMG_9949, with an estimated 1.80 m outside diameter, 0.20 m rim height and about 0.10 m of shallow water. Original little blue fish and boat marks evoke its printed vinyl.',
    'The photographed hammock is an open cotton rope net with wooden spreaders, anchored directly to the garage east wall and nearby tree. Jared requested that its bed allow walking through; the garage wall and tree trunk remain solid. A small slatted child swing hangs nearby as in the March 1982 image.',
    'The 1981 patio retains the earlier pale turquoise/cream web chairs and slatted table. In 1987, IMG_0053 replaces that set with blue metal armchairs, thick gray cushions with exactly four tuft buttons in a square on each backrest, a circular glass table, a large blue umbrella with white trim, and a flower planter surrounding its pole. The remembered table center stays fixed; exact dimensions, open canopy profile and concealed bracing remain estimates.',
    'IMG_0032 and IMG_0101 show a striped woven lawn chair with a tubular aluminum frame. Its lawn position, dimensions and presence in both years are inferred. It leaves existing patio furniture, wall planting and the 1981 spring horse clear.',
    'The fort keeps its established 2.0 m footprint and 1.30 m deck, with light natural vertical-board sides and an open lower entrance from IMG_0023. Its regular swing is a black curved belt on silver chains. The other slot has a wooden toddler seat in 1981 and the flat wooden tandem horse swing from IMG_9945 in 1987; that age-based allocation is provisional. Elevated climbing is not enabled.',
    'The orange-and-yellow child table and low benches from IMG_0024 sit on the backyard lawn in both years. The tabletop color, thick rounded edge and orange ends are photo-supported; dimensions, hidden bench structure and placement are inferred. The matching food bowl and cup belong in the kitchen.',
    'Both basketball hoops face the street. The large hoop is mounted at the center of the garage; the other is a low plastic toy.',
    'The yellow cable car is a triangular hanging handhold with two handles, without a seat. Yellow handhold and trolley pieces keep their original color even across the boundary; the east support tree in the neighboring yard stays monochrome.',
    'Red glass fragments lie behind the garage. Their scatter is decorative and does not block movement.',
    'Only solid trunks, pool water/sidewalls, play-structure parts and furniture block movement. The hammock, tree crowns, suspension ropes and cable allow walking through.',
    'The aerial-calibrated house, garage, paving and lot remain unchanged. Grounds separately applies Jared’s taller 1.3716 m front oak and fuller historical bushes; no palm is included.'
  ]};
}
