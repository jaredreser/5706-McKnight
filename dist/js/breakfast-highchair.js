/* IMG_0358.jpeg shows the pale peach/tan padded highchair back at the main
 * breakfast table. The blue-and-white hood behind it is a separate carriage.
 * Upholstery outline follows the visible chair; the hidden frame, footrest,
 * exact dimensions and finish shades are restrained fitted estimates. Jared
 * specifies the table's head position and a proper eating tray with his cup
 * and red bowl; the tray's concealed shape is a fitted approximation.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {breakfastNookLayout,breakfastHighchairTrayPlacement} from './breakfast-layout.js';

const headSeat=breakfastNookLayout.highchair;

export const breakfastHighchairSize=Object.freeze({
  width:.49,depth:.54,height:1.055,seatTop:.595,footrestTop:.300,
});

/** Local +Z faces the table at its east head. Only the 1981 head chair is replaced. */
export function buildBreakfastHighchair(THREE,plan,{
  x=headSeat.x,z=headSeat.z,yaw=headSeat.yaw,bottom=headSeat.bottom,
}={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed breakfast highchair');
  const {width,depth,height}=breakfastHighchairSize;
  const chair=kit.item({
    id:'kitchen-breakfast-highchair',name:'Pale peach padded childhood breakfast highchair',
    roomId:'kitchen',category:'furniture',symbol:'chair',x,z,yaw,bottom,
    width,depth,height,collide:false,eras:[1981],sourcePhoto:'IMG_0358.jpeg',
    replacesItemId:headSeat.replacesItemId,tableHead:headSeat.head,
    notes:'Rounded peach-tan padded back and dark sewn edge follow IMG_0358. Jared specifies the head of the main breakfast table and a proper eating tray for the existing silver cup and red bowl. This highchair is centered at the east end of the table, replacing its ordinary chair in 1981. The seat, slender splayed frame, arms, tray and lower footrest are fitted period approximations where the photo is obscured. The separate hooded carriage is outside this furnishing.',
  });
  const vinyl=kit.material('Highchair pale peach tan vinyl padding',0xd0b091,{roughness:.58,wood:false});
  const shell=kit.material('Highchair warm ivory molded seat and back shell',0xc4b79a,{roughness:.49,wood:false});
  const piping=kit.material('Highchair narrow darker tan sewn binding',0x997959,{roughness:.75,wood:false});
  const frame=kit.material('Highchair satin pale metal tubular frame',0xbdbcb0,{roughness:.42,metalness:.50,wood:false});
  const fittings=kit.material('Highchair small aged metal frame fittings',0x94958d,{roughness:.45,metalness:.66,wood:false});
  const rubber=kit.material('Highchair dark gray floor ferrules',0x53564f,{roughness:.84,wood:false});
  const trayFinish=kit.material('Highchair warm ivory eating tray with rounded raised lip',0xe3d4b8,{roughness:.36,metalness:.06,wood:false});
  const B=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const M=(p,n,g,m,x=0,y=0,z=0)=>kit.mesh(p,n,g,m,x,y,z);
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  function rod(parent,name,a,b,r,material=frame,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const object=kit.cylinder(parent,name,r,r,delta.length(),...(start.add(end).multiplyScalar(.5).toArray()),material,segments);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return object;
  }
  function tube(parent,name,points,r,material=frame,segments=30){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    return M(parent,name,new THREE.TubeGeometry(curve,segments,r,7,false),material);
  }
  function roundedOutline(w,h,r){
    const shape=new THREE.Shape(),a=-w/2,b=-h/2;
    shape.moveTo(a+r,b);shape.lineTo(a+w-r,b);shape.quadraticCurveTo(a+w,b,a+w,b+r);
    shape.lineTo(a+w,b+h-r);shape.quadraticCurveTo(a+w,b+h,a+w-r,b+h);
    shape.lineTo(a+r,b+h);shape.quadraticCurveTo(a,b+h,a,b+h-r);
    shape.lineTo(a,b+r);shape.quadraticCurveTo(a,b,a+r,b);shape.closePath();return shape;
  }
  function slab(parent,name,w,d,h,y,z,material,r=.022){
    const bevel=Math.min(.004,h*.20),shape=roundedOutline(w-2*bevel,d-2*bevel,r);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:h-2*bevel,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:5,steps:1});
    geometry.rotateX(-Math.PI/2);
    return M(parent,name,geometry,material,0,y+bevel,z);
  }
  // A closed rounded cushion, including the concealed back, rather than an
  // image plane or an inflated oval that loses the photographed shoulders.
  function cushion(parent,name,shape,centerY,maxPuff){
    const outline=shape.getPoints(6);if(outline[0].distanceTo(outline.at(-1))<1e-7)outline.pop();
    if(!THREE.ShapeUtils.isClockWise(outline))outline.reverse();
    const rings=[
      [0,-.011],[.60,-.011],[.94,-.010],[1,.004],
      [.988,.017],[.945,maxPuff*.62],[.77,maxPuff*.89],[.43,maxPuff],[0,maxPuff],
    ];
    const position=[],indices=[],n=outline.length;
    for(const [scale,zz]of rings)for(const p of outline)position.push(p.x*scale,centerY+(p.y-centerY)*scale,zz);
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<n;i++){
      const j=(i+1)%n,a=row*n+i,b=row*n+j,c=(row+1)*n+j,d=(row+1)*n+i;
      indices.push(a,d,c,a,c,b);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    M(parent,name,geometry,vinyl);
    const seamPoints=outline.map(p=>new THREE.Vector3(p.x*.985,centerY+(p.y-centerY)*.985,.019));
    const seam=new THREE.CatmullRomCurve3(seamPoints,true,'centripetal');
    M(parent,name+' narrow sewn perimeter',new THREE.TubeGeometry(seam,100,.0018,5,true),piping);
  }

  // Four lightly splayed tubes leave a clear opening beneath the raised seat.
  for(const side of [-1,1]){
    rod(chair,'Highchair slender splayed front leg',[side*.226,.016,.242],[side*.174,.551,.128],.0125);
    rod(chair,'Highchair slender splayed rear leg',[side*.226,.016,-.235],[side*.174,.551,-.132],.0125);
    rod(chair,'Highchair backrest supporting upright',[side*.174,.535,-.132],[side*.183,.991,-.192],.0105);
    rod(chair,'Highchair compact folding-frame side brace',[side*.204,.223,.197],[side*.184,.465,-.155],.0065,fittings,8);
    for(const zz of [.242,-.235]){
      kit.cylinder(chair,'Highchair rubber foot resting on floor',.0155,.0165,.018,side*.226,.009,zz,rubber,12);
    }
    tube(chair,'Highchair small bent side arm support',[
      [side*.174,.549,.120],[side*.192,.665,.117],[side*.195,.711,.070],
      [side*.191,.711,-.104],[side*.182,.764,-.153],
    ],.0105,frame,25);
    const arm=group(chair,'Highchair short rounded arm pad',side*.194,0,0);
    slab(arm,'Highchair padded tan armrest',.043,.214,.027,.699,-.015,vinyl,.019);
    const pivot=kit.cylinder(chair,'Highchair small flush frame pivot',.013,.013,.007,side*.185,.463,-.151,fittings,12);
    pivot.rotation.z=Math.PI/2;
  }
  for(const zz of [-.133,.132])rod(chair,'Highchair crossbar beneath the seat',[-.174,.543,zz],[.174,.543,zz],.0115);
  rod(chair,'Highchair lower front frame tie',[-.204,.220,.197],[.204,.220,.197],.007,fittings,8);

  slab(chair,'Highchair rounded seat support shell',.374,.326,.022,.531,.012,shell,.048);
  const seat=group(chair,'Highchair softly padded raised seat',0,.550,.012);seat.rotation.x=-Math.PI/2;
  cushion(seat,'Highchair plump pale tan seat cushion',roundedOutline(.358,.310,.047),0,.045);

  // Broad rounded shoulders taper slightly toward the cushion's bottom.
  const backShape=new THREE.Shape();
  backShape.moveTo(-.153,0);backShape.quadraticCurveTo(-.187,.002,-.194,.044);
  backShape.bezierCurveTo(-.205,.145,-.218,.272,-.210,.350);
  backShape.quadraticCurveTo(-.204,.428,-.159,.461);
  backShape.quadraticCurveTo(-.123,.479,0,.479);
  backShape.quadraticCurveTo(.123,.479,.159,.461);
  backShape.quadraticCurveTo(.204,.428,.210,.350);
  backShape.bezierCurveTo(.218,.272,.205,.145,.194,.044);
  backShape.quadraticCurveTo(.187,.002,.153,0);backShape.closePath();
  const back=group(chair,'Highchair rounded reclining padded back',0,.554,-.145);back.rotation.x=-.085;
  const backShell=new THREE.ExtrudeGeometry(backShape,{depth:.014,bevelEnabled:true,bevelThickness:.004,bevelSize:.003,bevelSegments:2,curveSegments:5,steps:1});
  backShell.translate(0,0,-.025);
  M(back,'Highchair thin warm ivory back support',backShell,shell);
  cushion(back,'Highchair photographed peach tan rounded back cushion',backShape,.236,.056);

  for(const side of [-1,1])tube(chair,'Highchair narrow footrest support',[
    [side*.128,.540,.122],[side*.128,.427,.161],[side*.128,.291,.216],
  ],.0085,frame,18);
  slab(chair,'Highchair small lower rounded footrest',.278,.100,.018,.282,.215,shell,.018);
  for(const zz of [.197,.212,.227])B(chair,'Highchair subtle footrest grip groove',.228,.0008,.002,0,.3004,zz,piping);

  // A visible shallow tray rests on the side-arm mounts. A continuous raised
  // rounded rim encloses a flat recessed eating surface supporting the dishes.
  const traySpec=headSeat.tray,trayPose=breakfastHighchairTrayPlacement({x,z,yaw,bottom});
  const tray=kit.item({
    ...trayPose,name:'Rounded ivory eating tray on Jared’s highchair',roomId:'kitchen',category:'detail',symbol:'tray',
    collide:false,eras:[1981],supportId:'kitchen-breakfast-highchair',sourcePhoto:'IMG_0358.jpeg',
    notes:'Jared specifies a proper highchair eating tray carrying the silver handled cup and red bowl. The rounded ivory tray, shallow raised edge and under-arm mounts are fitted estimates; it remains separate from and clear of the main table.',
  });
  slab(tray,'Highchair broad flat rounded eating tray',traySpec.width,traySpec.depth,traySpec.thickness,0,0,trayFinish,.055);
  const lipBevel=.002,lipBottom=traySpec.thickness-.002,lipHeight=traySpec.rimHeight+.002;
  const rimShape=roundedOutline(traySpec.width-2*lipBevel,traySpec.depth-2*lipBevel,.055-lipBevel);
  const opening=roundedOutline(traySpec.width-2*traySpec.rimWidth+2*lipBevel,traySpec.depth-2*traySpec.rimWidth+2*lipBevel,.055-traySpec.rimWidth+lipBevel);
  rimShape.holes.push(new THREE.Path(opening.getPoints(8)));
  const rimGeometry=new THREE.ExtrudeGeometry(rimShape,{depth:lipHeight-2*lipBevel,bevelEnabled:true,bevelSegments:2,bevelSize:lipBevel,bevelThickness:lipBevel,curveSegments:8,steps:1});
  rimGeometry.rotateX(-Math.PI/2);
  M(tray,'Highchair continuous raised rounded tray lip',rimGeometry,trayFinish,0,lipBottom+lipBevel,0);
  for(const side of [-1,1]){
    B(chair,'Highchair tray mounting plate above arm',.041,.015,.174,side*.194,.731,.084,fittings);
    rod(chair,'Highchair short tray support above arm',[side*.194,.711,.066],[side*.194,.730,.145],.008,frame,10);
  }

  kit.group.updateMatrixWorld(true);
  const bounds=new THREE.Box3();
  const localBounds=new THREE.Box3();
  for(const root of [chair,tray])root.traverse(object=>{if(!object.isMesh)return;const p=object.geometry.attributes.position;for(let i=0;i<p.count;i++){
    const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(object.matrixWorld);
    bounds.expandByPoint(v);
    chair.worldToLocal(v);localBounds.expandByPoint(v);
  }});
  const result=kit.finish();
  result.group.userData.breakfastHighchair={
    id:'kitchen-breakfast-highchair',eras:[1981],sourcePhotos:['IMG_0358.jpeg'],
    replacesItemId:headSeat.replacesItemId,tableHead:headSeat.head,dimensionsEstimated:true,
    position:[x,plan.floorY+bottom,z],yaw,
    seatTopAboveFloor:bottom+breakfastHighchairSize.seatTop,
    footrestTopAboveFloor:bottom+breakfastHighchairSize.footrestTop,
    tray:{...trayPose,supportTopAboveFloor:trayPose.surfaceAboveFloor,topY:plan.floorY+trayPose.surfaceAboveFloor},
    geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},
    localGeometryBounds:{min:localBounds.min.toArray(),max:localBounds.max.toArray()},
    tabletopUse:'The highchair sits on the main table’s long axis at its east head. Its eating tray holds Jared’s silver cup and red bowl and leaves a 40 mm gap to the main table.',
    observed:'Pale tan-peach padded back with rounded shoulders and a darker sewn edge.',
    estimated:'Seat, compact pale tubular frame, arms, rounded tray profile and fittings, footrest, hidden reverse and absolute dimensions.',
  };
  result.anchors={tray:{...trayPose,topY:plan.floorY+trayPose.surfaceAboveFloor}};
  return result;
}
