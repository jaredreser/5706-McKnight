/* IMG_0383 reveals the hardwood scroll back, wide round-front tray,
 * side hardware and webbing. Retain the table position and feeding dishes.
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
    id:'kitchen-breakfast-highchair',name:'Honey wood highchair with shaped back and rounded tray',
    roomId:'kitchen',category:'furniture',symbol:'chair',x,z,yaw,bottom,
    width,depth,height,collide:false,eras:[1981],sourcePhoto:'IMG_0383.jpeg',
    replacesItemId:headSeat.replacesItemId,tableHead:headSeat.head,
    notes:'Shaped maple back, rounded dark wood tray and striped waist strap follow IMG_0383. Lower frame and footrest are estimated.',
  });
  const maple=kit.material('Highchair honey maple wood',0xbb7846,{roughness:.47});
  const walnut=kit.material('Highchair polished dark cherry wood',0x854326,{roughness:.36});
  const trayFinish=kit.material('Highchair varnished chestnut wood',0x9b5635,{roughness:.36});
  const fittings=kit.material('Highchair patinated tray runners',0x735746,{roughness:.39,metalness:.65});
  const strap=kit.material('Highchair woven cotton belt',0xead9b6,{roughness:.95});
  const stripe=kit.material('Highchair red woven stripe',0x983c30,{roughness:.95});
  const B=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const M=(p,n,g,m,x=0,y=0,z=0)=>kit.mesh(p,n,g,m,x,y,z);
  function group(parent,name,x=0,y=0,z=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  function rod(parent,name,a,b,r,material=maple,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const object=kit.cylinder(parent,name,r,r,delta.length(),...(start.add(end).multiplyScalar(.5).toArray()),material,segments);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return object;
  }
  function tube(parent,name,points,r,material=maple,segments=30){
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
  for(const side of [-1,1]){
    for(const dir of [-1,1]){
      const foot=[side*.217,.014,dir*.22],knee=[side*.169,.547,dir*.134];
      rod(chair,'Splayed maple leg',foot,knee,.019,maple,14);
      kit.cylinder(chair,'Rounded foot',.020,.018,.029,foot[0],.0145,foot[2],walnut,16);
      for(const t of [.22,.76,.84]){
        const ring=kit.mesh(chair,'Turned bead',new THREE.SphereGeometry(.024,12,7),maple,...foot.map((v,i)=>v+t*(knee[i]-v)));
        ring.scale.y=.74;
      }
    }
    rod(chair,'Side stretcher',[side*.198,.22,-.19],[side*.198,.22,.19],.011);
    for(const z of [.128,-.139])rod(chair,'Wood arm support',[side*.183,.578,z],[side*.187,.718,z],.016);
    B(chair,'Solid wood arm',.047,.029,.362,side*.187,.706,.015,walnut);
    B(chair,'Tray runner',.039,.013,.204,side*.187,.726,.113,fittings);
    for(const z of [.052,.183])rod(chair,'Round brass button',[side*.205,.726,z],[side*.212,.726,z],.007,fittings);
    rod(chair,'Footboard support',[side*.144,.545,.122],[side*.144,.289,.214],.012);
  }
  rod(chair,'Rear stretcher',[-.20,.22,-.19],[.20,.22,-.19],.013);
  slab(chair,'Rounded maple seat',.408,.355,.042,.553,.012,maple,.059);
  slab(chair,'Wooden footrest',.328,.104,.024,.276,.214,trayFinish,.023);
  const back=group(chair,'Carved maple chair back',0,.552,-.153);back.rotation.x=-.10;
  const profile=new THREE.Shape();
  profile.moveTo(-.169,0);profile.bezierCurveTo(-.12,.12,-.22,.14,-.21,.33);
  profile.bezierCurveTo(-.206,.423,-.135,.36,-.093,.446);
  profile.bezierCurveTo(-.057,.515,.057,.515,.093,.446);
  profile.bezierCurveTo(.135,.36,.206,.423,.21,.33);
  profile.bezierCurveTo(.22,.14,.12,.12,.169,0);profile.closePath();
  const panel=new THREE.ExtrudeGeometry(profile,{depth:.019,bevelThickness:.005,bevelSize:.005,bevelSegments:3,curveSegments:12});
  const uv=panel.attributes.uv,pos=panel.attributes.position;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+.23)*3,pos.getY(i)*1.9);
  M(back,'Shaped maple backboard',panel,maple);
  tube(back,'Dark rounded edge',profile.getPoints(14).map(p=>[p.x,p.y,.016]),.005,walnut,128);
  const belt=[[-.176,.659,-.14],[-.174,.649,.122],[0,.64,.157],[.174,.649,.122],[.176,.659,-.14]];
  for(const [i,point] of belt.entries()){
    if(i===0)continue;
    const prev=belt[i-1],a=point[0]-prev[0],b=point[2]-prev[2];
    const section=group(chair,'Cotton safety strap',(point[0]+prev[0])/2,(point[1]+prev[1])/2,(point[2]+prev[2])/2);
    section.rotation.y=-Math.atan2(b,a);section.rotation.z=Math.atan2(point[1]-prev[1],Math.hypot(a,b));
    B(section,'Cream webbing',Math.hypot(a,b),.035,.004,0,0,0,strap);
    for(const dy of [-.012,.012])B(section,'Red stripe',Math.hypot(a,b),.002,.005,0,dy,0,stripe);
  }
  const traySpec=headSeat.tray,trayPose=breakfastHighchairTrayPlacement({x,z,yaw,bottom});
  const tray=kit.item({
    ...trayPose,name:'Rounded wooden eating tray on Jared’s highchair',roomId:'kitchen',category:'detail',symbol:'tray',
    collide:false,eras:[1981],supportId:'kitchen-breakfast-highchair',sourcePhoto:'IMG_0383.jpeg',
    notes:'Jared specifies a proper highchair eating tray carrying the silver handled cup and red bowl. The round-front wood tray, shallow raised edge and under-arm mounts are fitted estimates; it remains separate from and clear of the main table.',
  });
  const outline=new THREE.Shape();
  outline.moveTo(-.25,-.136);outline.quadraticCurveTo(-.25,-.178,-.202,-.178);
  outline.bezierCurveTo(-.061,-.178,-.05,-.153,0,-.153);
  outline.bezierCurveTo(.05,-.153,.061,-.178,.202,-.178);
  outline.quadraticCurveTo(.25,-.178,.25,-.136);outline.lineTo(.25,.047);
  outline.bezierCurveTo(.25,.225,-.25,.225,-.25,.047);outline.closePath();
  const board=new THREE.ExtrudeGeometry(outline,{depth:traySpec.thickness-.008,bevelSize:.007,bevelThickness:.004,bevelSegments:3,curveSegments:14});
  board.rotateX(Math.PI/2);board.rotateZ(Math.PI);
  M(tray,'Wide round-front wooden tray',board,trayFinish,0,.004,0);
  const lip=outline.getPoints(18).slice(0,-1).map(p=>new THREE.Vector3(-p.x,.018,p.y));
  M(tray,'Rounded chestnut tray edge',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lip,true),108,.005,6,true),walnut);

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
    id:'kitchen-breakfast-highchair',eras:[1981],sourcePhotos:['IMG_0383.jpeg'],
    replacesItemId:headSeat.replacesItemId,tableHead:headSeat.head,dimensionsEstimated:true,
    position:[x,plan.floorY+bottom,z],yaw,
    seatTopAboveFloor:bottom+breakfastHighchairSize.seatTop,
    footrestTopAboveFloor:bottom+breakfastHighchairSize.footrestTop,
    tray:{...trayPose,supportTopAboveFloor:trayPose.surfaceAboveFloor,topY:plan.floorY+trayPose.surfaceAboveFloor},
    geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},
    localGeometryBounds:{min:localBounds.min.toArray(),max:localBounds.max.toArray()},
    tabletopUse:'The highchair sits on the main table’s long axis at its east head. Its eating tray holds Jared’s silver cup and red bowl and leaves a 40 mm gap to the main table.',
    observed:'Golden maple with a high curved back, wood tray and side runners.',
    estimated:'Lower frame, footrest and dimensions.',
  };
  result.anchors={tray:{...trayPose,topY:plan.floorY+trayPose.surfaceAboveFloor}};
  return result;
}
