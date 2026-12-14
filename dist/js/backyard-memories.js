/* Backyard objects remembered in Jared's layout drawing.
 * All dimensions are metres. Existing aerial-calibrated buildings, paths and
 * parcel edges remain authoritative. Object sizes and finishes are provisional.
 * Front planting and its modern palm-like plant are handled by grounds.js.
 */
import {addPlaysetDetails} from './playset-details.js';
import {drivewayTimeMachine} from './driveway-time-machine.js';
import {createFurnishingKit} from './furnishing-kit.js';
import {buildPhotographedPatio} from './patio-photo-set.js';
import {addPatioGardenDetails} from './patio-garden-details.js';
import {anchoredBatchGrowth} from './landscape-growth.js';
import {addTexasBluebonnets} from './texas-bluebonnets.js';
import {addBrickCornerGarden} from './brick-corner-garden.js';
import {addFloralInflatablePool} from './floral-inflatable-pool.js';
import {addCareBearsSwimRing} from './care-bears-swim-ring.js';
import {addDunkItHoop} from './dunk-it-hoop.js';
import {buildWheelbarrowPlanter} from './wheelbarrow-planter.js';
import {bindPlaysetEraLayout,playsetLayoutIds} from './playset-era-layout.js';
import {buildToddlerFourWheelCycle} from './toddler-four-wheel-cycle.js';
import {buildBackyardRoseGardens} from './backyard-rose-gardens.js';

export function buildBackyardMemories(THREE,site,travelTo,assets={}){
  const floorY=site.yardHeight??.15;
  const kit=createFurnishingKit(THREE,{floorY},'Backyard memories');
  const colliders=[];
  const movingPlaysetIds=new Set(playsetLayoutIds);
  const pendulumDefinitions=[],vegetationRoots=[];
  const materials={
    timber:kit.material('Backyard weathered cedar wood',0x8b694a,{roughness:.9}),
    endgrain:kit.material('Backyard warm cedar trim wood',0xa88158,{roughness:.85}),
    darkwood:kit.material('Backyard shaded wood',0x67513d,{roughness:.94}),
    fortWood:[0xb9946a,0xc3a078,0xad835d,0xcaae88].map((color,i)=>kit.material(`Photographed natural fort wood ${i}`,color,{roughness:.93})),
    fortFrame:kit.material('Photographed pale rough timber frame wood',0xb59168,{roughness:.94}),
    fortKnot:kit.material('Fort small dark timber knots',0x79593c,{roughness:1,wood:false}),
    fortRoof:[0x9f805d,0xab8962,0x937452].map((color,i)=>kit.material(`Fort overlapping timber roof course ${i}`,color,{roughness:.98})),
    fortSlideBlue:kit.material('Photographed fort flat blue slide surface',0x3449bb,{roughness:.4,metalness:.05,wood:false}),
    fortSand:kit.material('Remembered under-fort pale sandbox sand',0xd2bd8d,{roughness:1,wood:false}),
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
    [materials.fortRoof[0],0x9f805d,0x6f5c48],
    [materials.fortRoof[1],0xab8962,0x7b654d],
    [materials.fortRoof[2],0x937452,0x67533f],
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
  function timberBeam(parent,name,a,b,width,depth,mat){
    const av=v(a),bv=v(b),direction=bv.clone().sub(av);
    const mesh=box(parent,name,width,direction.length(),depth,0,0,0,mat);
    mesh.position.copy(av.add(bv).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return mesh;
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
  function woodenToddlerSeat(parent,{seatY=.58,topY=2.70,prefix='Child swing',motion=''}={}){
    const firstPart=parent.children.length;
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
    if(motion)for(const part of parent.children.slice(firstPart))part.traverse(object=>{if(object.isMesh)object.userData.motion=motion;});
  }
  // Colliders represent actual solid parts, never tree canopies or hanging cable.
  function collision(id,name,x,z,w,d,y0,y1,yaw=0){
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
    const halfX=(w*c+d*s)/2,halfZ=(d*c+w*s)/2;
    const solid={name,type:'backyard',itemId:id,roomId:'backyard',enabled:true,minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ,minY:floorY+y0,maxY:floorY+y1};
    if(movingPlaysetIds.has(id))solid.playsetRestShape={x,z,width:w,depth:d,yaw,minY:floorY+y0,maxY:floorY+y1};
    colliders.push(solid);
  }
  function localCollision(id,name,parent,x,z,w,d,y0,y1){
    const a=parent.rotation.y,c=Math.cos(a),s=Math.sin(a);
    collision(id,name,parent.position.x+x*c+z*s,parent.position.z-x*s+z*c,w,d,y0,y1,a);
  }

  // The closer corner photograph resolves the printed vinyl and both tubes.
  // The remembered lawn position remains fixed; dimensions are visual estimates.
  {
    const p=makeItem('backyard-pool','White floral two-ring inflatable pool',1.55,-26.35,1.80,1.80,.312,{
      symbol:'pool',footprintShape:'ellipse',confirmedPlacement:true,eras:[1987],sourcePhotos:['IMG_9949.jpeg','IMG_0303.jpeg'],
      ringCount:2,waterDepth:.126,
      notes:'Jared confirms there was no pool in 1981. The pool appears only in the later 1987 view, as two low white inflatable rings covered with large blue and purple-blue flowers and mint-green leaves in IMG_0303. The floral print wraps directly around the vinyl, with fine weld seams and shallow pale blue water inside. Outer diameter 1.80 m and total rim height about 0.31 m are visual estimates. The print is authored from the reference; no photo pixels, people or separate swim ring are included.'
    });
    const pool=addFloralInflatablePool(THREE,kit,p);
    for(const [index,strip] of pool.collisionStrips.entries()){
      collision('backyard-pool','Small inflatable pool strip '+index,p.position.x+strip.x,p.position.z+strip.z,
        strip.width,strip.depth,strip.minY,strip.maxY);
    }
  }

  {
    const ring=makeItem('backyard-care-bears-ring','Blue Care Bears inflatable swim ring',2.75,-25.60,.70,.70,.184,{
      symbol:'swim-ring',category:'detail',footprintShape:'ellipse',eras:[1987],sourcePhotos:['IMG_0305.jpeg'],
      notes:'A separate blue inflatable ring rests beside the floral pool. The original matching vintage Care Bears printing follows its curved upper vinyl surface, with four bears, rainbows, clouds, stars and the heart logo. The diameter and lawn placement are estimates.'
    });
    addCareBearsSwimRing(THREE,kit,ring,assets);
  }

  function backyardTree(id,name,x,z,height,spread,extra={}){
    const tree=makeItem(id,name,x,z,spread*2.15,spread*2.15,height,{symbol:'tree',category:'vegetation',eras:[1981,1987,2026],motion:`vegetation-${id}`,notes:'Backyard tree location follows the memory drawing; species, age and crown shape are provisional. Only its trunk blocks movement.',...extra});
    vegetationRoots.push({id,anchor:[x,floorY,z],scales:{1981:[.88,.88,.88],1987:[1,1,1],2026:[1.95,1.70,1.95]}});
    const trunkHeight=height*.58;
    const hammockTree=id==='backyard-tire-tree';
    if(hammockTree){
      // Wide, uneven buttresses give way to a much straighter grey trunk
      // in IMG_0103. The lashing goes around the straight section.
      const trunk=kit.material('Hammock tree ridged silver brown bark',0x796f63,{roughness:1,wood:false});
      const barkShade=kit.material('Hammock tree dark fissures',0x51483e,{roughness:1});
      const barkSilver=kit.material('Hammock tree silvery bark ridges',0x9b9080,{roughness:1});
      const ring=(y,a)=>{
        const r=.198-.0155*y+.012*Math.sin(a*9+y*1.6)+.005*Math.sin(a*22+y*5)
          +(.097+.048*Math.sin(5*a)+.027*Math.sin(3*a))*Math.exp(-y*6);
        return [.012*Math.sin(y*3)+r*Math.cos(a),y,.014*Math.cos(y*2.5)+r*Math.sin(a)];
      };
      const pos=[],idx=[],uv=[],ns=64,nr=36;
      for(let j=0;j<=nr;j++)for(let i=0;i<=ns;i++){
        pos.push(...ring(j*trunkHeight/nr,i*Math.PI*2/ns));
        uv.push(i/ns,j/nr);
        if(j<nr&&i<ns){const a=j*(ns+1)+i,b=a+1;idx.push(a,a+ns+1,b,b,a+ns+1,b+ns+1);}
      }
      const bark=new THREE.BufferGeometry();
      bark.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bark.setIndex(idx);bark.computeVertexNormals();
      bark.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      if(typeof document!=='undefined'&&!trunk.map){
        const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
        const ctx=canvas.getContext('2d');
        if(ctx){
          let state=103;
          const noise=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
          ctx.fillStyle='#a89f95';ctx.fillRect(0,0,512,1024);
          for(let j=0;j<16000;j++){
            const x=noise()*512,y=noise()*1090-66,len=3+noise()**3*69;
            ctx.strokeStyle=j%3?'rgba(44,36,33,.31)':'rgba(254,243,217,.48)';
            ctx.lineWidth=.6+noise()**2*3;
            ctx.beginPath();ctx.moveTo(x,y);
            for(let k=1;k<=5;k++)ctx.lineTo(x+Math.sin(y*.014+x*.037)*k+noise()*4-2,y+k*len/5);
            ctx.stroke();
          }
          const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
          trunk.map=map;trunk.color.setHex(0xd1cfd0);trunk.bumpMap=map;trunk.bumpScale=.008;
        }
      }
      kit.mesh(tree,'Flared bark and root collar',bark,trunk);
      // Broken vertical ridges follow the irregular surface instead of
      // running the full length of the trunk as straight poles.
      for(let i=0;i<205;i++){
        const a=i*2.399963,lo=.015+((i*i*19+31*i)%211)/211*2.66,hi=Math.min(2.98,lo+.06+.40*(i*19%37)/37);
        const points=Array.from({length:7},(_,j)=>ring(lo+(hi-lo)*j/6,a+.034*Math.sin(i+j*.79)));
        curveRod(tree,'Bark furrow',points,i%3?.004:.006,i%3?barkShade:barkSilver,7);
      }
      const branch=[[0,2.45,0],[-.32,2.58,.05],[-.63,2.57,-.01],[-1.14,2.81,-.03],[-1.51,3.20,.08]];
      for(let i=0;i<branch.length-1;i++){
        rod(tree,'Crooked west limb',branch[i],branch[i+1],.078-.017*i,trunk,.061-.017*i,10);
        const [x,y,z]=branch[i+1];
        rod(tree,'Fork above hammock',[x,y,z],[x-.18,y+.38,z+.20],.021,trunk,.005,7);
      }
    }else{
      cylinder(tree,'Tapered backyard trunk',.095,.18,trunkHeight,0,trunkHeight/2,0,materials.bark,11);
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7;
        rod(tree,'Exposed root',[0,.23,0],[Math.cos(a)*(.39+random()*.17),.025,Math.sin(a)*(.39+random()*.17)],.07,materials.bark,.017,7);
        rod(tree,'Bark ridge',[Math.cos(a)*.167,.12,Math.sin(a)*.167],[Math.cos(a)*.103,trunkHeight-.15,Math.sin(a)*.103],.012,materials.barkLight,.006,5);
      }
    }
    for(let i=0;i<9;i++){
      const a=i*2.39996,r=spread*(.48+random()*.19),endY=height*(.62+random()*.22);
      const start=[0,trunkHeight*((hammockTree?.82:.66)+random()*(hammockTree?.16:.32)),0],end=[Math.cos(a)*r,endY,Math.sin(a)*r];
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
  const treeX=-.8,treeZ=site.garage.sideDoor.z+.79;
  const tireTree=backyardTree('backyard-tire-tree','Hammock and swing tree',treeX,treeZ,5.2,1.9,{
    sourcePhotos:['IMG_0103.jpeg'],notes:'The flared trunk stands across from the garage entrance. Foreground perspective leaves the exact distance and species uncertain.'});
  const cableTreeX=site.lot.x1+1.31,cableTreeZ=-25.35;
  backyardTree('backyard-cable-tree','Cable support tree in the east neighbor’s yard',cableTreeX,cableTreeZ,5.7,1.65,{
    spatialScope:'east-neighbor',confirmedPlacement:true,
    notes:'Jared confirmed that the east cable-support tree stood in the neighbor’s yard. Its trunk is now 1.31 m beyond the east fence; species, crown and exact offset are provisional.'
  });
  // A low horizontal limb gives the tire a believable attachment.
  rod(tireTree,'Tire-swing support limb',[0,2.6,0],[1.16,2.85,.12],.085,materials.bark,.04,9);
  {
    const p=makeItem('backyard-tire-swing','Rope and tire swing',treeX+1.05,treeZ+.12,.67,.30,2.85,{symbol:'swing',eras:[1987],notes:'Static tire swing attached to the middle backyard tree, present only in 1987 as Jared confirms.'});
    const tire=torus(p,'Old vertical tire',.245,.079,0,.83,0,materials.rubber,false,36);tire.scale.z=.85;
    torus(p,'Outer tire sidewall bead',.255,.016,0,.83,.064,materials.rubber,false,36);
    torus(p,'Inner tire sidewall bead',.194,.009,0,.83,-.064,materials.rubber,false,36);
    for(let i=0;i<22;i++){
      const a=i*Math.PI*2/22;
      const tread=box(p,'Tire tread block',.045,.025,.125,Math.cos(a)*.315,.83+Math.sin(a)*.315,0,materials.rubber);tread.rotation.z=a-Math.PI/2;
    }
    rod(p,'Tire swing rope',[0,1.16,0],[0,2.82,0],.012,materials.rope,.012,6);
    for(let i=0;i<4;i++)torus(p,'Rope binding around tire',.022,.006,0,1.14+i*.014,0,materials.rope,true,12);
    collision('backyard-tire-swing','Hanging tire',treeX+1.05,treeZ+.12,.66,.22,.5,1.18);
  }

  // The family photographs show an open rope-net hammock fixed to the garage,
  // not a cloth hammock on a separate post. This span reaches both real anchors.
  {
    // The short chain starts just north of the door, past its latch jamb.
    const wallX=site.garage.x1-site.garage.wallInset,wallAnchor=[wallX+.031,site.garage.sideDoor.z-site.garage.sideDoor.width/2-.23];
    const treeCenter=[treeX,treeZ],dx=treeCenter[0]-wallAnchor[0],dz=treeCenter[1]-wallAnchor[1],distance=Math.hypot(dx,dz);
    const treeAnchor=[treeCenter[0]-dx/distance*.18,treeCenter[1]-dz/distance*.18];
    const span=distance-.18,halfSpan=span/2,yaw=-Math.atan2(dz,dx);
    const x=(wallAnchor[0]+treeAnchor[0])/2,z=(wallAnchor[1]+treeAnchor[1])/2;
    const p=makeItem('backyard-hammock','Rope-net hammock attached to the garage',x,z,span+.20,1.12,2.10,{
      yaw,symbol:'hammock',confirmedPlacement:true,spatialScope:'garage-wall-mounted',sourcePhotos:['IMG_0103.jpeg','IMG_9952.jpeg','IMG_9951.jpeg'],
      attachments:{garage:[wallAnchor[0],floorY+2.02,wallAnchor[1]],tree:[treeCenter[0],floorY+1.84,treeCenter[1]]},
      notes:'The photos confirm cream cotton diamond net, wood spreaders and a garage-to-tree attachment. A short chain starts north of the garage side door and the other end wraps around the tree. The offset, heights and 2.28 by 1.04 m bed are estimates.'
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
      const cordX=side<0?-halfSpan+.229:halfSpan-.072;
      const anchorY=side<0?1.746:1.789;
      box(p,'Photographed wooden hammock spreader',.050,.044,1.12,side*halfLength,1.30,0,materials.endgrain);
      for(let j=0;j<13;j++){
        const zz=-halfWidth+j*(2*halfWidth/12);
        rod(p,'Fan of hammock suspension cords',[side*halfLength,1.30,zz],[cordX,anchorY,0],.005,materials.hammockRope,.005,6);
        const knot=torus(p,'Spreader rope binding',.025,.005,side*halfLength,1.30,zz,materials.hammockRope,false,10);knot.rotation.y=Math.PI/2;
      }
      const edge=[];for(let j=0;j<=24;j++){const xx=-halfLength+j*halfLength/12;edge.push([xx,bedY(xx,side*halfWidth)+.004,side*halfWidth]);}
      curveRod(p,'Thicker hammock edge rope',edge,.009,materials.hammockRope,28);
    }
    // Mounting plate lies against the real east-facing garage wall. The eye
    // projects outside the siding, and the far suspension reaches trunk wraps.
    const plate=box(p,'Garage hammock anchor plate',.012,.13,.078,-halfSpan-.024*Math.cos(yaw),2.02,-.024*Math.sin(yaw),materials.darkmetal);plate.rotation.y=-yaw;
    torus(p,'Garage wall hammock eye bolt',.024,.006,-halfSpan,2.02,0,materials.metal,false,16);
    for(const yy of [1.971,2.069]){
      const bolt=cylinder(p,'Hammock plate bolt',.008,.008,.017,-halfSpan-.015*Math.cos(yaw),yy,-.015*Math.sin(yaw),materials.metal,8);
      bolt.rotation.order='YXZ';bolt.rotation.y=-yaw;bolt.rotation.z=Math.PI/2;
    }
    const chainStart=v([-halfSpan,2.02,0]),chainEnd=v([-halfSpan+.229,1.746,0]);
    const axis=chainEnd.clone().sub(chainStart).normalize();
    for(let i=1;i<=13;i++){
      const link=torus(p,'Garage hammock chain link',.009,.0031,0,0,0,materials.darkmetal,false,12);
      link.position.copy(chainStart).lerp(chainEnd,i/13);link.scale.y=1.93;
      link.quaternion.setFromUnitVectors(v([0,1,0]),axis);
      if(i%2)link.rotateY(Math.PI/2);
    }
    torus(p,'Garage suspension ring',.022,.005,-halfSpan+.229,1.746,0,materials.darkmetal,false,20);
    for(let j=0;j<3;j++)torus(p,'Dark hammock binding around tree',.182,.010,halfSpan+.18,1.819+j*.021,0,materials.darkmetal,true,36);
    rod(p,'Tree strap end',[halfSpan+.012,1.84,0],[halfSpan-.072,1.789,0],.018,materials.darkmetal);
    torus(p,'Tree-side hammock loop',.026,.007,halfSpan-.072,1.789,0,materials.darkmetal,false,16);
    // Jared requested a walk-through hammock. Its visible rope bed and anchors
    // stay intact, while the separate garage-wall and tree-trunk colliders stay solid.
  }

  // The March 1982 photo also shows a little slatted child swing beside the
  // hammock. It hangs separately from the retained tire-swing branch.
  {
    rod(tireTree,'Child-swing supporting branch',[0,2.56,0],[.8,2.72,-1.25],.066,materials.bark,.029,8);
    for(const xx of [.625,.975])rod(tireTree,'Child-swing forked attachment limb',[.60,2.65,-1.0],[xx,2.72,-1.25],.033,materials.bark,.020,7);
    const p=makeItem('backyard-child-swing','Small wooden child swing',treeX+.8,treeZ-1.25,.43,.42,2.72,{
      symbol:'swing',eras:[1981],confirmedPlacement:true,sourcePhotos:['IMG_9952.jpeg','IMG_0023.jpeg'],
      notes:'The March 1982 photo establishes this separate swing beside the hammock tree. Jared confirms that the chair swing is present only in 1981 and is replaced by the tire swing in 1987. Slatted wood, arms, back and pale suspension ropes follow the backyard seat photograph. Seat dimensions and height remain inferred.'
    });
    woodenToddlerSeat(p);
    collision('backyard-child-swing','Small suspended child seat',treeX+.8,treeZ-1.25,.43,.42,.55,.97);
  }

  // The child play controller follows these same deck, ladder and slide surfaces.
  // Their solid parts remain intact for ordinary ground-level walking.
  const fort=makeItem('backyard-fort','Timber fort with blue slide and sandbox',6.0,-20.7,2.46,5.86,3.40,{
    yaw:.55,symbol:'fort',motion:'era-fort-body',sourcePhotos:['IMG_0023.jpeg','IMG_0247.jpeg','IMG_0250.jpeg','IMG_0252.jpeg','IMG_0253.jpeg','IMG_0360.jpeg'],
    photoRefinements:{roof:'Low gable with overlapping horizontal timber courses and overhanging eaves',
      slide:'Straight flat blue bed between raised wooden side rails',sandbox:'Pale sand within a low timber border under the raised deck',
      ladder:'Horizontal plank rungs fixed directly to the rear fort posts',dimensionsEstimated:true},
    notes:'The photographs establish the low pitched timber roof, broad boarded sides, open upper windows and straight blue slide with thick wooden rails. Jared confirms a sandbox below the deck and a rear ladder. IMG_0360 places the 1981 assembly behind and east of the backyard tree, facing south toward the house with its back to the north fence. The established later position and rotation remain in 1987. The 2.0 m platform and 1.30 m deck remain; exact early placement, roof overhang, sand depth and concealed construction are estimates. Timber is lighter in 1981 and darker in 1987. In Child view, Space climbs the rear ladder; the child can move on the deck and separately choose the slide or climb down.'
  });
  {
    const p=fort,deck=1.3;
    for(const x of [-.91,.91])for(const z of [-.91,.91]){
      box(p,'Fort substantial square timber post',.135,3.05,.135,x,1.525,z,materials.fortFrame);
      localCollision('backyard-fort','Fort timber post',p,x,z,.15,.15,0,3.05);
    }
    for(let i=0;i<13;i++)box(p,'Fort upper deck plank',1.98,.075,.145,0,deck,-.90+i*.15,materials.fortWood[i%4]);
    for(const x of [-.84,.84])box(p,'Fort deck bearer',.12,.18,2.04,x,deck-.12,0,materials.fortFrame);
    for(const z of [-.84,.84])box(p,'Fort deck cross bearer',2.03,.18,.12,0,deck-.20,z,materials.fortFrame);
    // Long, broad boards enclose the two sides below wide open upper windows.
    // The front and rear stay open below the deck, making the sand bed visible.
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
      box(p,'Fort open upper window lintel',.11,.12,2.07,x,2.955,0,materials.fortFrame);
      localCollision('backyard-fort','Fort solid boarded side',p,x,0,.055,2.04,.10,2.24);
    }
    // The low rectangular frame under the deck contains sand rather than a
    // second timber floor. Only the four real border boards have colliders.
    for(const x of [-.84,.84]){
      box(p,'Fort sandbox timber side border',.10,.18,1.78,x,.09,0,materials.fortWood[1]);
      localCollision('backyard-fort','Sandbox timber side border',p,x,0,.10,1.78,0,.18);
    }
    for(const z of [-.84,.84]){
      box(p,'Fort sandbox timber end border',1.58,.18,.10,0,.09,z,materials.fortWood[2]);
      localCollision('backyard-fort','Sandbox timber end border',p,0,z,1.58,.10,0,.18);
    }
    const sandGeometry=new THREE.PlaneGeometry(1.58,1.58,14,14);sandGeometry.rotateX(-Math.PI/2);
    const sandPositions=sandGeometry.attributes.position;
    for(let i=0;i<sandPositions.count;i++){
      const xx=sandPositions.getX(i),zz=sandPositions.getZ(i);
      sandPositions.setY(i,.068+.006*Math.sin(xx*11+zz*5)*Math.cos(zz*13)+.012*Math.exp(-((xx+.30)**2+(zz-.20)**2)*13));
    }
    sandGeometry.computeVertexNormals();kit.mesh(p,'Visible pale sand bed beneath fort deck',sandGeometry,materials.fortSand);
    // Broad end rails frame the upper openings, with central gaps for the
    // slide and rear ladder. The lower openings remain visibly empty.
    for(const z of [-1,1])for(const x of [-.71,.71]){
      box(p,'Fort broad upper end guard rail',.58,.14,.075,x,2.12,z,materials.fortWood[1]);
      box(p,'Fort broad lower end guard rail',.58,.12,.075,x,1.48,z,materials.fortWood[2]);
      for(const offset of [-.255,.255])box(p,'Fort end opening square rail upright',.065,.69,.068,x+offset,1.80,z,materials.fortFrame);
      localCollision('backyard-fort','Fort end guard frame',p,x,z,.58,.08,1.42,2.19);
    }
    // IMG_0252 shows a low pitched roof, not a pergola. Its horizontal wood
    // courses overlap, and its open underside retains visible square rafters.
    const roofRidge=3.32,roofPitch=Math.atan(.32/1.20);
    for(const z of [-.91,.91])box(p,'Fort roof eave support beam',2.13,.14,.11,0,2.994,z,materials.fortFrame);
    box(p,'Fort timber roof ridge beam',2.42,.085,.09,0,3.285,0,materials.fortFrame);
    for(const x of [-1.18,-.60,0,.60,1.18])for(const side of [-1,1]){
      timberBeam(p,'Fort exposed rectangular roof rafter',[x,roofRidge-.04,0],[x,2.96,side*1.20],.065,.09,materials.fortFrame);
    }
    for(const side of [-1,1])for(let row=0;row<6;row++){
      const zz=side*(.11+row*.196),yy=roofRidge-Math.abs(zz)*.32/1.20+(5-row)*.003;
      const course=box(p,'Fort overlapping horizontal timber roof course',2.40,.033,.233,0,yy,zz,materials.fortRoof[(row+(side>0?1:0))%3]);
      course.rotation.x=side*roofPitch;
    }
    for(const side of [-1,1]){
      const cap=box(p,'Fort timber ridge cap',2.44,.035,.13,0,3.34,side*.038,materials.fortRoof[1]);cap.rotation.x=side*roofPitch;
      box(p,'Fort low roof eave fascia',2.44,.09,.05,0,2.987,side*1.20,materials.fortRoof[2]);
    }
    for(const x of [-1.195,1.195])for(const side of [-1,1]){
      timberBeam(p,'Fort gable verge timber trim',[x,3.335,0],[x,3.007,side*1.22],.055,.055,materials.fortRoof[0]);
    }
    // The remembered ladder is simply boards nailed across the fort's rear
    // posts. There is no freestanding ladder or backward-projecting stringer.
    for(let i=0;i<5;i++){
      const yy=.24+i*.24,zz=1.015;
      box(p,'Fort rear fixed climbing plank',1.95,.115,.075,0,yy,zz,materials.fortWood[1]);
      localCollision('backyard-fort','Rear ladder fixed climbing plank',p,0,zz,1.95,.075,yy-.0575,yy+.0575);
      for(const xx of [-.91,.91]){
        const nail=cylinder(p,'Rear climbing plank nail',.004,.004,.004,xx,yy,zz+.039,materials.darkmetal,7);nail.rotation.x=Math.PI/2;
      }
    }
    localCollision('backyard-fort','Raised fort platform',p,0,0,2.03,2.03,1.18,1.4);
    // The photographed slide is one straight blue surface, edged with thick
    // raised timber rails. It has neither a molded curve nor metal grab hoops.
    const slideStart=[0,1.33,-1.03],slideEnd=[0,.11,-3.70],slideLength=v(slideEnd).sub(v(slideStart)).length();
    const slideBed=box(p,'Photographed uninterrupted flat blue slide bed',.62,.032,slideLength,0,.72,-2.365,materials.fortSlideBlue);
    slideBed.rotation.x=-Math.atan2(slideEnd[1]-slideStart[1],slideEnd[2]-slideStart[2]);
    for(const x of [-.35,.35]){
      timberBeam(p,'Photographed raised wooden slide side rail',[x,1.38,-1.03],[x,.16,-3.70],.075,.14,materials.fortWood[1]);
    }
    for(const x of [-.29,.29]){
      box(p,'Slide short timber ground support',.07,.255,.08,x,.1275,-3.36,materials.fortFrame);
      localCollision('backyard-fort','Slide timber ground support',p,x,-3.36,.07,.08,0,.255);
    }
    for(let i=0;i<8;i++){
      const t0=i/8,t1=(i+1)/8,y0=1.33-1.22*t0,y1=1.33-1.22*t1,z0=-1.03-2.67*t0,z1=-1.03-2.67*t1;
      localCollision('backyard-fort','Flat blue slide and timber rail segment',p,0,(z0+z1)/2,.78,Math.abs(z1-z0)+.04,y1-.028,y0+.12);
    }
  }
  {
    const p=makeItem('backyard-fort-swings','Two-place timber playset frame',6.0,-20.7,4.70,1.82,2.47,{
      yaw:.55,symbol:'swing',motion:'era-playset-frame',confirmedPlacement:true,sourcePhotos:['IMG_0023.jpeg','IMG_0245.jpeg','IMG_0247.jpeg','IMG_0251.jpeg','IMG_0360.jpeg'],
      notes:'Broad rectangular timber A-frame legs, three horizontal tie boards and the high beam follow the new photographs. The first bay holds a deeply curved black belt on silver chains in 1981 and a wooden trapeze on yellow rope in 1987. The established beam and swing anchors are preserved without an extension. Its other slot has the photographed wood toddler seat in 1981 and the remembered brown horse glider in 1987; the Summer 1984 photograph falls between the two walkthrough years.'
    });
    box(p,'Swing beam',3.56,.14,.14,-2.65,2.36,.1,materials.fortFrame);
    for(const z of [-.70,.90]){
      timberBeam(p,'Photographed broad rectangular swing A-frame leg',[-4.34,.04,z],[-4.34,2.38,.1],.075,.17,materials.fortFrame);
      for(let i=0;i<6;i++){
        const t0=i/6,t1=(i+1)/6,z0=z+(.1-z)*t0,z1=z+(.1-z)*t1;
        localCollision('backyard-fort-swings','Swing A-frame timber leg segment',p,-4.34,(z0+z1)/2,.085,Math.abs(z1-z0)+.17,Math.max(0,.04+2.34*t0-.03),.04+2.34*t1+.03);
      }
    }
    for(const [y,height,length] of [[.85,.15,1.18],[1.83,.15,.61],[2.22,.19,.42]]){
      box(p,'Photographed broad swing A-frame crossboard',.065,height,length,-4.40,y,.1,materials.fortWood[1]);
      localCollision('backyard-fort-swings','Swing A-frame solid timber crossboard',p,-4.40,.1,.065,length,y-height/2,y+height/2);
      for(const side of [-1,1]){
        const bolt=cylinder(p,'Swing A-frame crossboard fixing',.012,.012,.012,-4.438,y,.1+side*length*.34,materials.darkmetal,8);
        bolt.rotation.z=Math.PI/2;
      }
    }
    {
      const beltStart=p.children.length;
      const x=-2.02,half=.285,seatY=xx=>.52+.24*Math.pow(Math.abs(xx)/half,2.35),shape=new THREE.Shape();
      for(let i=0;i<=32;i++){const xx=-half+i*half/16;i?shape.lineTo(xx,seatY(xx)):shape.moveTo(xx,seatY(xx));}
      for(let i=32;i>=0;i--){const xx=-half+i*half/16;shape.lineTo(xx,seatY(xx)-.015);}shape.closePath();
      const belt=new THREE.ExtrudeGeometry(shape,{depth:.205,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:24});
      kit.mesh(p,'Photographed U-shaped black rubber belt seat',belt,materials.beltBlack,x,0,-.0025).userData.motion='play-belt-swing';
      for(const side of [-1,1]){
        const xx=x+side*.279;
        const clip=box(p,'Belt seat galvanized end clip',.060,.014,.212,xx,.754,.10,materials.metal);clip.rotation.z=side*.92;
        clip.userData.motion='play-belt-swing';
        // Alternating oval links make the chains legible even close to the seat.
        for(let k=0;k<38;k++){
          const link=torus(p,'Alternating silver swing chain link',.012,.0029,xx,.792+k*.040,.10,materials.metal,false,10);
          link.scale.y=1.62;link.rotation.y=(k%2)*Math.PI/2;
          link.userData.motion='play-belt-swing';
        }
        torus(p,'Swing beam eye bolt',.025,.007,xx,2.315,.10,materials.darkmetal,false,12);
      }
      localCollision('backyard-fort-swings','Curved black belt swing seat',p,x,.1,.60,.23,.50,.80);
      colliders.at(-1).eras=[1981];
      for(const mesh of p.children.slice(beltStart))mesh.traverse(part=>{if(part.isMesh)part.userData.eras=[1981];});
      pendulumDefinitions.push({id:'playset-belt',itemId:'backyard-fort-swings',name:'Black belt swing',motion:'play-belt-swing',parent:p,
        pivot:[x,2.315,.10],seat:[x,.5275,.10],eras:[1981],colliderName:'Curved black belt swing seat'});
    }
  }
  const secondSwingX=6.0-3.32*Math.cos(.55)+.10*Math.sin(.55);
  const secondSwingZ=-20.7+3.32*Math.sin(.55)+.10*Math.cos(.55);
  {
    const p=makeItem('backyard-toddler-swing','Wooden slatted playset toddler swing',secondSwingX,secondSwingZ,.45,.44,2.34,{
      yaw:.55,symbol:'swing',motion:'era-playset-toddler-hooks',sourcePhotos:['IMG_0023.jpeg'],eras:[1981],
      notes:'Wooden seat with broad back slats, side arms, pale ropes and a light front strap follows IMG_0023. The glider takes its place in 1987.'
    });
    woodenToddlerSeat(p,{seatY:.49,topY:2.31,prefix:'Playset toddler swing',motion:'play-toddler-swing'});
    for(const xx of [-.175,.175])torus(p,'Toddler swing beam eye bolt',.024,.007,xx,2.31,0,materials.darkmetal,false,12);
    localCollision('backyard-toddler-swing','Wooden playset toddler seat',p,0,0,.43,.43,.46,.88);
    pendulumDefinitions.push({id:'playset-toddler',itemId:'backyard-toddler-swing',name:'Wooden toddler swing',motion:'play-toddler-swing',parent:p,
      pivot:[0,2.31,0],seat:[0,.506,0],eras:[1981],colliderName:'Wooden playset toddler seat'});
  }
  const helpers={makeItem,box,rod,roundedBlock,curveRod,torus,cylinder,localCollision,materials,floorY,pendulumDefinitions};
  const startGlider=addPlaysetDetails(THREE,kit,helpers);
  const machine=drivewayTimeMachine(THREE,kit,helpers,{year:()=>result.getEra(),go:year=>travelTo?.(year)});

  // IMG_0024 clearly shows a chunky yellow tabletop and rounded orange-red
  // ends. The lower bench structure is partly cropped, so this stays a simple
  // child-sized interpretation rather than inventing a manufacturer or model.
  {
    const p=makeItem('backyard-child-picnic-table','Orange and yellow child table with benches',5.25,-26.10,1.35,1.10,.57,{
      yaw:-.14+Math.PI/4,symbol:'table',sourcePhotos:['IMG_0024.jpeg'],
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
    const x0=treeX,z0=treeZ,x1=cableTreeX,z1=cableTreeZ;
    const p=makeItem('backyard-cable-car','Yellow triangular cable car and two handles',(x0+x1)/2,(z0+z1)/2,x1-x0+.1,5.9,3.12,{
      symbol:'cable',spatialScope:'cable-to-east-neighbor',confirmedPlacement:true,eras:[1987],
      notes:'Jared confirms the cable and yellow triangular handhold were absent in 1981. The later setting has two handles and no seat. Its dedicated yellow material retains its original color across the property boundary; the support tree beyond the east fence stays monochrome in both years. Cable height, trolley details and handle dimensions are provisional; the prop is static.'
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
    const p=makeItem('backyard-corner-garden','Texas bluebonnets in the brick-edged triangular garden',7.8,-28.4,2.5,2.20,.8,{symbol:'garden',eras:[1987],sourcePhotos:['IMG_0286.jpeg','IMG_0303.jpeg'],brickCourses:2,notes:'Jared identifies Texas bluebonnets in the northeast triangular bed and confirms the low brickwork in IMG_0303. This later garden appears only in 1987; the 1981 lawn has small roses without brick beds. The existing soil and all flower clumps remain in place, surrounded by two low courses of weathered red and buff bricks with pale mortar. The blue clustered flower spikes, pale tips and palmate leaves follow IMG_0286. Brick dimensions, concealed bond, plant sizes and spacing are visual estimates.'});
    const shape=new THREE.Shape();shape.moveTo(-1.17,1.05);shape.lineTo(1.17,1.05);shape.lineTo(1.17,-1.05);shape.closePath();
    const soil=kit.mesh(p,'Triangular cultivated soil',new THREE.ShapeGeometry(shape),materials.soil,0,.065,0);soil.rotation.x=-Math.PI/2;
    addBrickCornerGarden(THREE,kit,p);
    addTexasBluebonnets(THREE,kit,p);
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
      // The north chair moves around to the northeast of the same table so
      // the photographed wheelbarrow clears both it and the projecting sill.
      const a=i===0?Math.PI/4:i*Math.PI/2,x=-.8+Math.sin(a)*1.05,z=-13.65+Math.cos(a)*1.05;
      const chair=makeItem(`backyard-patio-chair-${i+1}`,'Pale blue and cream patio web chair in 1981',x,z,.52,.56,.85,{eras:[1981],yaw:a,symbol:'chair',sourcePhotos:['IMG_9958.jpeg'],notes:'Pale turquoise/blue and cream webbing follows the visible backyard lawn chair. Retained in 1981; the four-chair arrangement around the remembered round table remains inferred. The north chair is set slightly around the table toward its northeast side to leave room for the photographed wheelbarrow and projecting window sill.'});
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
      if(i===1){
        const booster=makeItem('backyard-yellow-booster-1981','Yellow molded plastic child booster seat',x,z,.35,.35,.20,{
          eras:[1981],yaw:a,bottom:.463,category:'detail',symbol:'booster-seat',supportId:'backyard-patio-chair-2',collide:false,
          sourcePhotos:['IMG_0366(1).jpeg'],notes:'Photo-inspired yellow booster on one of the existing patio chairs. Dimensions and exact chair selection are estimated.'});
        const yellow=kit.material('1981 booster seat warm yellow molded plastic',0xf5c32e,{wood:false,roughness:.39});
        roundedBlock(booster,'Yellow rounded elevated booster base',.35,.075,.34,.030,0,.0375,0,yellow);
        roundedBlock(booster,'Yellow molded raised booster back',.35,.195,.057,.022,0,.102,.141,yellow);
        for(const side of [-1,1]){
          const arm=roundedBlock(booster,'Yellow molded booster side wall',.047,.126,.28,.020,side*.148,.089,.009,yellow);
          arm.rotation.x=.09;
        }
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
      symbol:'planter',confirmedPlacement:true,spatialScope:'rear-wall-planter',sourcePhotos:['IMG_9949.jpeg'],eras:[1987],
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
  const smallHoop=addDunkItHoop(THREE,kit,{x:-11.80,z:-17.75,floorY});
  colliders.push(...smallHoop.colliders);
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
      symbol:'glass',confirmedPlacement:true,spatialScope:'behind-garage',visibleTo:'child',motion:'child-only-red-glass',
      notes:'Jared remembers broken red shards of glass behind the garage, visible only through the Child perspective. The angular translucent pieces are placed north of its rear wall; quantity, size and exact scatter are interpreted.'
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

  const patioGardenDetails=addPatioGardenDetails(THREE,kit,site);
  // The future lawn remains open where the fort, pool and furniture used to
  // stand. Irregular overgrowth gathers at the fence and former garden edges.
  // Exact plant species and dimensions cannot be measured from the references.
  // Each crown can extend up to 1.82 m from its root. A 1.85 m margin
  // preserves the fences, garage roof, rear house roof and empty patio.
  const futureShrubRoots=[[-2.10,-27.9],[-.10,-27.9],[2.10,-27.8],[4.30,-27.9],[6.35,-27.9],
    [7.35,-26.5],[7.35,-24.4],[7.35,-22.2],[7.35,-20.05],[-2.10,-25.6],[-2.10,-23.3],[-2.10,-18.6],[3.45,-18.3]];
  {
    const p=makeItem('backyard-overgrowth-2026','Overgrown bushes around the empty future backyard',2.60,-23.1,12.7,13.0,2.55,{
      symbol:'shrub',category:'vegetation',eras:[2026],motion:'vegetation-future-overgrowth',sourcePhotos:['IMG_9930(1).webp'],
      notes:'The user requests an empty future backyard with only mature trees and overgrown bushes. Irregular shrubs fill its rear and side edges; the measured buildings, paving and fences are retained. Placement, species and sizes are estimates.'});
    for(const [index,[wx,wz]]of futureShrubRoots.entries()){
      const x=wx-p.position.x,z=wz-p.position.z,h=1.25+(index%4)*.29,w=.92+(index%3)*.14;
      for(let k=0;k<5;k++){const a=k*2.39996;rod(p,'Overgrown woody shrub stem',[x,.025,z],[x+Math.cos(a)*w*.46,h*.78,z+Math.sin(a)*w*.42],.035,materials.bark,.009,6);}
      for(let k=0;k<21;k++){
        const a=k*2.39996,r=Math.sqrt((k+.5)/21)*w,yy=.48+h*(.26+random()*.43);
        sphere(p,'Irregular overgrown green shrub crown',.46,x+Math.cos(a)*r,yy,z+Math.sin(a)*r,materials.leaves[(k+index)%4],.90+random()*.45,.70+random()*.45,.90+random()*.45);
      }
    }
  }
  const result=kit.finish();
  // The clearer 1981 photograph resolves the provisional green trough as
  // a wheelbarrow planter. Fit it along the same rear window with space
  // between the wall and the existing patio chair; retain the later trough.
  const wheelbarrow=buildWheelbarrowPlanter(THREE,{floorY},{x:-.95,z:-12.14,yaw:Math.PI/2,scale:.81,roomId:'backyard'});
  result.group.add(wheelbarrow.group);result.items.push(...wheelbarrow.items);
  const toddlerCycle=buildToddlerFourWheelCycle(THREE,site,{x:1.1,z:-17.35,yaw:-.35,roomId:'backyard',eras:[1981,1987]});
  result.group.add(toddlerCycle.group);result.items.push(...toddlerCycle.items);
  const roseGardens=buildBackyardRoseGardens(THREE,site);
  result.group.add(roseGardens.group);result.items.push(...roseGardens.items);
  machine.bindModel(result);colliders.push(...machine.colliders);
  // The kit's shared furniture policy also applies to outdoor hand-authored
  // collider lists, including the picnic benches, lawn chair and patio set.
  const walkThroughItems=new Set(result.items.filter(item=>item.walkThrough).map(item=>item.id));
  // Playground equipment remains fully rendered and interactive, but no longer
  // blocks ordinary ground-level walking. Keep the fort itself and tree trunks solid.
  const passablePlay=new Set(['backyard-pool','backyard-care-bears-ring','backyard-tire-swing',
    'backyard-child-swing','backyard-fort-swings','backyard-toddler-swing',
    'backyard-yellow-trapeze','backyard-horse-swing','backyard-child-picnic-table']);
  for(const item of result.items)if(passablePlay.has(item.id)){item.collide=false;item.walkThrough=true;}
  for(let i=colliders.length-1;i>=0;i--){
    const solid=colliders[i];
    if(walkThroughItems.has(solid.itemId)||passablePlay.has(solid.itemId)||
      (solid.itemId==='backyard-fort'&&/slide/i.test(solid.name)))colliders.splice(i,1);
  }
  const glider=startGlider(result,colliders);
  const play={
    fort:{id:'backyard-fort',eras:[1981,1987],isAvailable:()=>result.group.visible&&[1981,1987].includes(result.getEra()),x:6,z:-20.7,yaw:.55,floorY,deckY:floorY+1.3375,
      deck:{minX:-.75,maxX:.75,minZ:-.73,maxZ:.73},
      ladder:{ground:[0,0,2.10],approach:[0,0,1.48],foot:[0,.06,1.25],top:[0,1.3375,1.12],deck:[0,1.3375,.60]},
      slide:{start:[0,1.35,-1.03],end:[0,.13,-3.70],ground:[0,0,-4.48]}},
    swings:pendulumDefinitions.map(definition=>createSwingMotion(THREE,result,colliders,definition)),
  };
  play.swings.push({id:'playset-glider',itemId:'backyard-horse-swing',name:'Wooden glider',eras:[1987],yaw:.55,
    restSeat:glider.seatPose(0),meshes:glider.meshes,colliders:glider.colliders,restColliders:glider.colliders.map(collider=>({...collider})),
    setMotion:glider.setRidePose,seatPose:glider.seatPose,reset:glider.stop,isAvailable:()=>result.group.visible&&result.getEra()===1987});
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
  result.group.userData={...result.group.userData,furnishingCount:result.items.length,source:'Jared’s childhood layout and family photographs',drivewayTimeMachine:true,patioPhotoSet,patioGardenDetails,toddlerCycle:toddlerCycle.metadata,roseGardens:roseGardens.metadata,
    wheelbarrowPlanter:{id:'wheelbarrow-geranium-planter',sourcePhoto:'IMG_0359.jpeg',eras:[1981],replacesEarlierInferredPlanterIn1981:true,
      center:[-.95,floorY,-12.14],yaw:Math.PI/2,scale:.81,placement:'Under the large rear family-room window, clear of its projecting brick sill',dimensionsEstimated:true,
      nearbyChairAdjustment:{id:'backyard-patio-chair-1',angle:Math.PI/4,radius:1.05,reason:'Keep the wheelbarrow at a natural size while clearing the sill and patio seating'}}};
  const playsetLayout=bindPlaysetEraLayout(THREE,result,colliders,play);
  const vegetation=vegetationRoots.map(root=>anchoredBatchGrowth(THREE,result,root.id,root.anchor,colliders,root.scales));
  const stableMeshCount=(()=>{let count=0;result.group.traverse(object=>{if(object.isMesh)count++;});return count;})();
  let outdoorVisible=true,perspective='parent';
  // Isolated batches keep the shards out of every Parent view, including their
  // reflections and shadows, without affecting other objects sharing a finish.
  const childOnlyItems=result.items.filter(item=>item.visibleTo==='child');
  const childOnlyMeshes=result.group.children.filter(mesh=>mesh.userData.motion==='child-only-red-glass');
  for(const mesh of childOnlyMeshes)mesh.userData.visibleTo='child';
  const applyPerspective=()=>{
    const child=perspective!=='parent',year=result.getEra();
    for(const mesh of childOnlyMeshes)mesh.visible=outdoorVisible&&child&&mesh.userData.eras.includes(year);
    for(const item of childOnlyItems)item.active=child&&item.eras.includes(year);
    result.group.userData.perspective=perspective;
  };
  const setPerspective=role=>{
    if(!['baby','child','parent'].includes(role))return false;
    perspective=role;applyPerspective();return true;
  };
  for(const collider of colliders)collider.eras=[...(collider.eras??result.items.find(item=>item.id===collider.itemId).eras)];
  const applyColliderEra=()=>{for(const collider of colliders)collider.enabled=outdoorVisible&&collider.eras.includes(result.getEra());};
  const setEra=year=>{
    const activeYear=result.setEra(year);
    wheelbarrow.setEra(activeYear);
    toddlerCycle.setEra(activeYear);
    roseGardens.setEra(activeYear);
    playsetLayout.setEra(activeYear);
    for(const growth of vegetation)growth.setEra(activeYear);
    result.group.userData.vegetation={era:activeYear,trees:vegetation.map(growth=>growth.metadata),
      futureShrubCount:activeYear===2026?futureShrubRoots.length:0,futureShrubAnchors:futureShrubRoots.map(([x,z])=>[x,floorY,z]),
      stableMeshCount,stableColliderCount:colliders.length,dimensionsEstimated:true};
    for(const [material,fresh,weathered] of playsetFinishes)material.color.setHex(activeYear===1981?fresh:weathered);
    result.group.userData.playsetFinish=activeYear===1981?'Fresh light natural wood':'Darker weathered wood in the later view';
    glider.update(0);applyColliderEra();machine.syncEra();applyPerspective();return activeYear;
  };
  const setVisible=on=>{outdoorVisible=Boolean(on);result.setVisible(on);wheelbarrow.setVisible(on);toddlerCycle.setVisible(on);roseGardens.setVisible(on);applyColliderEra();machine.syncEra();applyPerspective();};
  setEra(result.getEra());
  return {...result,colliders,setEra,setVisible,setPerspective,getPerspective:()=>perspective,play,timeMachine:machine,update:glider.update,interactives:[glider.control,machine],notes:[
    'Outdoor objects follow the hand-drawn layout, later recollections and family photographs. Dimensions and concealed placement details remain provisional.',
    'IMG_0364 adds the little four-wheel toddler cycle beside the patio in both childhood years: four red molded wheels, a yellow saddle, pale chassis, blue front block and tall chrome handlebars with hanging ribbon streamers. Its size, exact parking place and presence in both childhood views are inferred. It is a separate static toy, and disappears with other belongings in 2026.',
    'In 1981, small separate rose plants grow directly in the grass without brick-edged beds. IMG_0361 through IMG_0363 supply the later north-fence and garage-east-wall rose beds: loose taller shrubs, low pink and lavender flowers, dark exposed soil and a single low brick border. The 1986 photographs are represented in the existing 1987 view. The garage entrance and step retain an unplanted access gap.',
    'IMG_0359 refines the 1981 rear-window planter as a green wheelbarrow with worn white frame and handles, one dark wheel, exposed soil, scalloped geranium leaves and pale flowers. It replaces the earlier inferred trough in 1981 only; the later planter remains in 1987. The compact size and placement are fitted estimates that leave the wall, patio chair and kitchen steps clear.',
    'IMG_0303 refines the little white inflatable pool with two stacked rings, large blue floral printing and mint leaves. Its existing lawn position remains, with an estimated 1.80 m diameter, 0.31 m rim height and shallow pale blue water. The northeast bluebonnet triangle has two low brick courses and recessed pale mortar from the same photograph in 1987 only; the early lawn has no brick beds.',
    'The photographed hammock is an open cotton rope net with wooden spreaders, anchored directly to the garage east wall and nearby tree. Jared requested that its bed allow walking through; the garage wall and tree trunk remain solid. A small slatted child swing hangs nearby as in the March 1982 image.',
    'The 1981 patio retains the earlier pale turquoise/cream web chairs and slatted table. In 1987, IMG_0053 replaces that set with blue metal armchairs, thick gray cushions with exactly four tuft buttons in a square on each backrest, a circular glass table, a large blue umbrella with white trim, and a flower planter surrounding its pole. The remembered table center stays fixed; exact dimensions, open canopy profile and concealed bracing remain estimates.',
    'IMG_0243 and IMG_0244 refine the fern, now placed in the southeast patio corner beside the small hall window, and the pale shelf with two curved brackets, blue container, tan plant pot and coiled patio hose. Jared confirms the small wooden mesh-sided bug box belongs on this shelf. Its exact dimensions and hidden structure are interpreted. The incorrect lantern near the garage hammock attachment is removed, following his correction and IMG_0246.',
    'IMG_0032 and IMG_0101 show a striped woven lawn chair with a tubular aluminum frame. Its lawn position, dimensions and presence in both years are inferred. It leaves existing patio furniture, wall planting and the 1981 spring horse clear.',
    'In 1981, the fort and swings face south toward the house, behind and to the east of the backyard tree as shown in IMG_0360. The later 1987 pose stays at its established position and angle. The 2.0 m platform and 1.30 m deck remain. IMG_0247 and IMG_0250 through IMG_0253 refine its low pitched timber roof, open upper windows, broad vertical sides and straight blue slide with wooden rails. Jared confirms the sand bed below the deck and wooden ladder behind it. The new A-frame has broad timber legs and three crossboards from IMG_0245. The timber remains light in 1981 and darker in 1987, with the black belt swing and toddler seat in 1981. The yellow-rope trapeze replaces the belt swing on the original beam in 1987, alongside the separate glider. The rear climbing planks are fixed directly across the fort posts. Child view can climb the rear ladder, explore the deck, choose the blue slide and ride the era-appropriate swing seats. Roof dimensions, sand depth and concealed construction are estimates.',
    'The orange-and-yellow child table and low benches from IMG_0024 sit on the backyard lawn in both years. The tabletop color, thick rounded edge and orange ends are photo-supported; dimensions, hidden bench structure and placement are inferred. The matching food bowl and cup belong in the kitchen.',
    'Both basketball hoops face the street. The large goal remains fixed to the garage center. IMG_0311 refines the small Dunk It goal at its existing lawn position with a rounded white board, blue emblem and pedestal, orange-red rim and open white net. Its .94 m rim height and the obscured lettering are interpreted from the photograph.',
    'The driveway Time Machine and the entire cable with its yellow triangular two-handled grip appear only in 1987, as Jared confirms they were absent in 1981. The Time Machine has a chalk-lettered sign, linked bicycle steering and a wheeled frame that the child can drive in 1987 before traveling to 2026. Yellow handhold and trolley pieces keep their original color across the boundary; the neighboring east support tree remains present and monochrome in both years.',
    'Red glass fragments lie behind the garage in both childhood years and are visible only in Child view. Their scatter is decorative and does not block movement. They remain absent in 2026.',
    'Solid trunks and the fort structure still block movement. The pool, swim ring, slide, swings, tables, chairs and benches allow walking through while retaining their visual geometry and play interactions.',
    'The aerial-calibrated house, garage, paving and lot remain unchanged. Grounds separately models the same front oak from sapling to mature tree, growing foundation hedges and the low palm-like plant in the 2026 reference photos.',
    'Trees grow at fixed roots between 1981, 1987 and 2026. In 2026 all childhood equipment, patio objects, pots and garden fixtures disappear, leaving the larger trees and overgrown perimeter bushes. Vegetation dimensions are visual estimates.'
  ]};
}

// Retain the exact authored seat, ropes and chains after the furnishing kit
// batches them. World-space geometry is transformed around its real beam pivot;
// no replacement seat, duplicate mesh or per-frame geometry is introduced.
function createSwingMotion(THREE,model,colliders,definition){
  const {parent,pivot,seat,motion,id,itemId,name,eras,colliderName}=definition;
  const authoredRest=parent.matrixWorld.clone(),rest=authoredRest.clone(),inverse=rest.clone().invert();
  const layout=new THREE.Matrix4(),renderTransform=new THREE.Matrix4();
  const meshes=model.group.children.filter(mesh=>mesh.userData.motion===motion);
  const solids=colliders.filter(collider=>collider.itemId===itemId&&collider.name===colliderName);
  const bounds=solids.map(collider=>new THREE.Box3(new THREE.Vector3(collider.minX,collider.minY,collider.minZ),new THREE.Vector3(collider.maxX,collider.maxY,collider.maxZ)));
  const local=new THREE.Matrix4(),world=new THREE.Matrix4(),seatTransform=rest.clone();
  const rotation=new THREE.Matrix4(),movedBounds=new THREE.Box3();
  const origin=new THREE.Vector3(...pivot),rotated=new THREE.Vector3();
  for(const mesh of meshes)mesh.matrixAutoUpdate=false;
  function setMotion(amount){
    const angle=Math.max(-1,Math.min(1,Number.isFinite(amount)?amount:0))*.34;
    rotation.makeRotationX(angle);rotated.copy(origin).applyMatrix4(rotation);
    local.copy(rotation).setPosition(origin.x-rotated.x,origin.y-rotated.y,origin.z-rotated.z);
    if(angle===0){world.identity();seatTransform.copy(rest);}
    else{world.copy(rest).multiply(local).multiply(inverse);seatTransform.copy(rest).multiply(local);}
    renderTransform.copy(world).multiply(layout);
    for(const mesh of meshes){mesh.matrix.copy(renderTransform);mesh.matrixWorldNeedsUpdate=true;}
    for(let i=0;i<solids.length;i++){
      movedBounds.copy(bounds[i]).applyMatrix4(world);
      Object.assign(solids[i],{minX:movedBounds.min.x,maxX:movedBounds.max.x,minY:movedBounds.min.y,maxY:movedBounds.max.y,minZ:movedBounds.min.z,maxZ:movedBounds.max.z});
    }
  }
  function seatPose(eyeOffset=0){
    const point=new THREE.Vector3(seat[0],seat[1]+eyeOffset,seat[2]).applyMatrix4(seatTransform);
    return {x:point.x,y:point.y,z:point.z};
  }
  const restSeat=seatPose(0);
  const motionModel={id,itemId,name,eras:[...eras],yaw:parent.rotation.y,restSeat,meshes,colliders:solids,restColliders:solids.map(collider=>({...collider})),
    setMotion,seatPose,setLayoutTransform,reset:()=>setMotion(0),isAvailable:()=>model.group.visible&&eras.includes(model.getEra())};
  function setLayoutTransform(delta,yawOffset){
    layout.copy(delta);rest.copy(delta).multiply(authoredRest);inverse.copy(rest).invert();
    motionModel.yaw=parent.rotation.y+yawOffset;
    // bindPlaysetEraLayout has already put the exact, unexpanded seat solids
    // at their new rest position. Swinging then tilts those current bounds.
    for(let i=0;i<solids.length;i++){
      const solid=solids[i];
      bounds[i].min.set(solid.minX,solid.minY,solid.minZ);bounds[i].max.set(solid.maxX,solid.maxY,solid.maxZ);
      Object.assign(motionModel.restColliders[i],solid);
    }
    setMotion(0);Object.assign(restSeat,seatPose(0));
  }
  return motionModel;
}
