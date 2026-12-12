/* The natural-wood family-room crib in IMG_0049, distinct from the bedroom
 * crib. Jared assigns this empty crib and its star/cloud mobile to 1981.
 * Dimensions, concealed construction and the exact corner placement are
 * estimates. No people or family-portrait textures are included.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const familyRoomCribLayout=Object.freeze({
  x:-3.53,z:-8.47,yaw:Math.PI/2,width:1.30,depth:.70,height:.91,bottom:.008,
  frontDirection:'east',mattressTopAboveBase:.270,
});

export function buildFamilyRoomCrib(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Photographed 1981 family-room crib'),eras=[1981],layout=familyRoomCribLayout;
  const m={
    wood:kit.material('family crib light natural honey wood',0xbb9465,{roughness:.43}),
    edge:kit.material('family crib warm exposed wood end grain',0x9d764a,{roughness:.48}),
    rail:kit.material('family crib pale polished wooden top rails',0xc4a477,{roughness:.36}),
    blue:kit.material('family crib photographed rich blue cotton bedding',0x345ca5,{roughness:1,wood:false,side:THREE.DoubleSide}),
    fold:kit.material('family crib darker blue folded fabric edge',0x284782,{roughness:1,wood:false}),
    ticking:kit.material('family crib pale woven mattress ticking',0xddd4b4,{roughness:1,wood:false}),
    weave:kit.material('family crib warm tan mattress weave',0xb9aa88,{roughness:1,wood:false}),
    wheel:kit.material('family crib small dark caster tires',0x49473e,{roughness:.76,wood:false}),
    hub:kit.material('family crib pale caster hubs',0xbcb9a5,{roughness:.42,wood:false}),
    metal:kit.material('family crib aged metal caster forks and screws',0x8b8068,{roughness:.42,metalness:.64,wood:false}),
    stand:kit.material('family crib pale curved mobile stand',0xe2e0d5,{roughness:.42,wood:false}),
    clamp:kit.material('family crib mobile stand pale clamp',0xc6c4b7,{roughness:.52,wood:false}),
    string:kit.material('family crib thin mobile hanging cord',0xd6d6cd,{roughness:.90,wood:false}),
    star:kit.material('family crib soft muted yellow star',0xcbb260,{roughness:.91,wood:false}),
    cloud:kit.material('family crib white patterned cloth cloud',0xe1e5e3,{roughness:.98,wood:false}),
    dots:kit.material('family crib small blue cloud print',0x718bab,{roughness:1,wood:false}),
  };
  function roundShape(w,h,r){
    const s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.closePath();return s;
  }
  function rounded(parent,name,w,h,d,x,y,z,material,r=.006){
    const b=Math.min(.0025,w/8,h/8,d/8),shape=roundShape(w-2*b,h-2*b,Math.max(.001,r-b));
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+b);
    return kit.mesh(parent,name,g,material,x,y,z);
  }
  const vec=point=>new THREE.Vector3(...point);
  function tube(parent,name,points,r,material,segments=32){return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(vec),false,'centripetal'),segments,r,8,false),material);}
  function rod(parent,name,a,b,r,material){
    const start=vec(a),end=vec(b),direction=end.clone().sub(start),mesh=kit.cylinder(parent,name,r,r,direction.length(),...start.clone().add(end).multiplyScalar(.5).toArray(),material,10);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return mesh;
  }
  const crib=kit.item({id:'family-wooden-crib-1981',name:'Natural wooden family-room crib',roomId:'family',...layout,eras,symbol:'crib',sourcePhoto:'IMG_0049.jpeg',empty:true,placementInferred:true,
    supportId:'family-geometric-rug',supportSurfaceY:layout.bottom,
    notes:'Light natural wood, open vertical slats, taller far rail, lower room-facing rail, blue fabric, pale mattress edge and low casters follow IMG_0049. The empty crib replaces the green-chair/telephone-table corner only in 1981. Dimensions and hidden joints are estimated; the separate bedroom crib remains unchanged.'});

  for(const x of [-.602,.602])for(const z of [-.303,.303]){
    rounded(crib,'slender natural wood crib corner post',.043,.808,.043,x,.478,z,m.wood,.006);
    rounded(crib,'softly rounded wood crib post cap',.047,.017,.047,x,.886,z,m.rail,.008);
    const tire=kit.cylinder(crib,'low dark rolling crib caster',.024,.024,.015,x,.024,z,m.wheel,24);tire.rotation.x=Math.PI/2;
    for(const side of [-1,1]){
      const hub=kit.cylinder(crib,'small pale crib caster hub',.010,.010,.0018,x,.024,z+side*.0085,m.hub,16);hub.rotation.x=Math.PI/2;
      kit.box(crib,'narrow metal crib caster fork',.013,.037,.003,x,.043,z+side*.011,m.metal);
    }
    kit.cylinder(crib,'short vertical crib caster pin',.0045,.0045,.038,x,.067,z,m.metal,12);
  }
  const lowerRailY=.155,lowerRailTop=.178,nearTop=.674,farTop=.864;
  for(const z of [-.303,.303]){
    const top=z>0?nearTop:farTop;
    rounded(crib,z>0?'lower room-facing natural crib top rail':'tall wall-side natural crib top rail',1.245,.036,.038,0,top,z,m.rail,.008);
    rounded(crib,'solid natural wood lower crib side rail',1.245,.046,.036,0,lowerRailY,z,m.edge,.005);
    for(let i=0;i<16;i++){
      const x=-.550+i*1.10/15,bottom=lowerRailTop,height=top-.018-bottom;
      rounded(crib,'individual open vertical crib side slat',.016,height,.021,x,bottom+height/2,z,m.wood,.0025);
    }
  }
  for(const x of [-.602,.602]){
    rounded(crib,'natural wood high crib end rail',.038,.036,.614,x,farTop,0,m.rail,.007);
    rounded(crib,'natural wood crib lower end rail',.036,.046,.614,x,lowerRailY,0,m.edge,.005);
    for(let i=0;i<7;i++){
      const z=-.250+i*.50/6,height=farTop-.018-lowerRailTop;
      rounded(crib,'individual open vertical crib end slat',.021,height,.016,x,lowerRailTop+height/2,z,m.wood,.0025);
    }
    for(const z of [-.303,.303]){
      const screw=kit.cylinder(crib,'small recessed crib rail fixing',.0035,.0035,.0015,x,.157,z+Math.sign(z)*.021,m.metal,12);screw.rotation.x=Math.PI/2;
    }
  }
  rounded(crib,'low crib mattress support frame',1.166,.025,.552,0,.1975,0,m.edge,.008);
  rounded(crib,'pale fabric covered crib mattress',1.164,.060,.551,0,.240,0,m.ticking,.022);
  // A visible woven edge and soft blue cover are authored geometry. The
  // empty bedding does not reproduce the people or hidden shapes in the photo.
  for(let i=0;i<30;i++){
    const x=-.557+i*1.114/29;
    kit.box(crib,'fine tan woven mattress edge stitch',.0025,.039,.0013,x,.239,.2765,m.weave);
  }
  for(const y of [.223,.234,.245,.256])kit.box(crib,'fine horizontal woven mattress edge',1.13,.0015,.0014,0,y,.277,m.weave);
  const positions=[],uv=[],index=[],nx=46,nz=24;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=(i/nx-.5)*1.152,z=(j/nz-.5)*.540;
    const rise=.004+.005*Math.sin(x*15+z*8)+.004*Math.cos(z*30-x*5)+.024*Math.exp(-(((x-.40)/.11)**2));
    positions.push(x,.280+rise,z);uv.push(i/nx,j/nz);
    if(i<nx&&j<nz){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,b,a+1,a+1,b,b+1);}
  }
  const cover=new THREE.BufferGeometry();cover.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));cover.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cover.setIndex(index);cover.computeVertexNormals();kit.mesh(crib,'soft blue cotton blanket across the empty mattress',cover,m.blue);
  rounded(crib,'blue fabric folded along the far mattress edge',1.104,.116,.057,0,.329,-.242,m.fold,.022);
  rounded(crib,'small folded blue blanket end',.247,.039,.503,.411,.309,0,m.blue,.016);
  for(let i=0;i<5;i++)tube(crib,'soft fold in blue blanket edge',[[-.56+i*.23,.287,.261],[-.53+i*.23,.262,.274],[-.50+i*.23,.220,.275]],.006,m.blue,12);

  // The mobile is a separate supported detail, so its year assignment and
  // disappearance can be verified independently of the crib's solid volume.
  const mobileOffset={x:.30,z:.16,y:.60},co=Math.cos(layout.yaw),si=Math.sin(layout.yaw);
  const mobile=kit.item({id:'family-crib-star-cloud-mobile-1981',name:'Curved pale crib mobile with star and cloud',roomId:'family',
    x:layout.x+mobileOffset.x*co+mobileOffset.z*si,z:layout.z-mobileOffset.x*si+mobileOffset.z*co,yaw:layout.yaw,width:.58,depth:.364,height:.94,bottom:layout.bottom+mobileOffset.y,
    eras,category:'detail',symbol:'mobile',collide:false,sourcePhoto:'IMG_0049.jpeg',supportId:'family-wooden-crib-1981',supportMode:'clamped',placementInferred:true,
    notes:'The pale curved stand, suspended muted yellow star and blue-patterned white cloud follow IMG_0049. Hidden clamp construction, hanging cord positions and small cloth motifs are interpreted. The mobile disappears with the 1981 family-room crib.'});
  const q=([x,y,z])=>[x-mobileOffset.x,y-mobileOffset.y,z-mobileOffset.z];
  tube(mobile,'single pale curved crib mobile arm',[[.536,.621,.315],[.536,.914,.315],[.528,1.207,.302],[.479,1.391,.247],[.359,1.472,.153],[.199,1.488,.068],[.080,1.465,.029]].map(q),.0072,m.stand,64);
  for(const y of [.624,.671]){
    const p=q([.536,y,.313]);rounded(mobile,'small pale mobile clamp around crib corner',.065,.036,.055,...p,m.clamp,.006);
  }
  const joint=q([.534,1.055,.313]);kit.cylinder(mobile,'short mobile stand joining sleeve',.0095,.0095,.052,...joint,m.stand,16);
  rod(mobile,'thin cord above the yellow mobile star',q([.082,1.465,.029]),q([.079,1.394,.029]),.00115,m.string);
  rod(mobile,'thin cord above the patterned mobile cloud',q([.281,1.485,.106]),q([.280,1.265,.106]),.00115,m.string);
  const starShape=new THREE.Shape();
  for(let i=0;i<16;i++){const a=Math.PI/2+i*Math.PI/8,r=i%2?.038:.064,x=Math.cos(a)*r,y=Math.sin(a)*r;i?starShape.lineTo(x,y):starShape.moveTo(x,y);}starShape.closePath();
  const starGeo=new THREE.ExtrudeGeometry(starShape,{depth:.010,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:4});starGeo.translate(0,0,-.005);
  kit.mesh(mobile,'soft eight-point yellow hanging star',starGeo,m.star,...q([.079,1.329,.029]));
  const cloudShape=new THREE.Shape();
  cloudShape.moveTo(-.112,-.026);cloudShape.bezierCurveTo(-.132,-.008,-.116,.033,-.089,.030);
  cloudShape.bezierCurveTo(-.087,.066,-.045,.069,-.025,.044);cloudShape.bezierCurveTo(-.001,.067,.035,.049,.039,.030);
  cloudShape.bezierCurveTo(.064,.050,.113,.042,.116,.010);cloudShape.bezierCurveTo(.123,-.017,.083,-.034,.060,-.018);
  cloudShape.bezierCurveTo(.037,-.039,.016,-.023,-.005,-.019);cloudShape.bezierCurveTo(-.027,-.046,-.064,-.025,-.079,-.034);cloudShape.bezierCurveTo(-.093,-.051,-.111,-.047,-.112,-.026);cloudShape.closePath();
  const cloudGeo=new THREE.ExtrudeGeometry(cloudShape,{depth:.018,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:3,curveSegments:16});cloudGeo.translate(0,0,-.009);
  const cloudCenter=q([.280,1.194,.106]);kit.mesh(mobile,'small rounded white cloth cloud',cloudGeo,m.cloud,...cloudCenter);
  for(const side of [-1,1])for(let row=0;row<3;row++)for(let col=0;col<9;col++){
    const x=-.089+col*.021+(row%2)*.006,y=-.014+row*.020;
    if(Math.abs(x)>.091&&row!==1)continue;
    const dot=kit.mesh(mobile,'tiny blue printed stitch on cloud cloth',new THREE.CircleGeometry(.0018,6),m.dots,cloudCenter[0]+x,cloudCenter[1]+y,cloudCenter[2]+side*.0135);if(side<0)dot.rotation.y=Math.PI;
  }
  const result=kit.finish();
  result.group.userData.photoDetails={sourcePhoto:'IMG_0049.jpeg',eras,layout,empty:true,wood:'light natural honey wood',casters:4,longSideSlats:16,endSlats:7,
    bedding:'pale mattress ticking with soft blue cotton cover and folded blue fabric',mobile:{id:'family-crib-star-cloud-mobile-1981',starPoints:8,cloud:true,curvedStand:true},
    placementBasis:'Jared requests the natural crib in the 1981 corner vacated by the later green chair and small telephone table. The nearby hex table and large brass urn lamp remain in both years. Exact dimensions and placement are inferred from the photograph and existing room circulation.'};
  return {...result,notes:[
    'IMG_0049 establishes the separate family-room crib with natural wooden rails and slats, blue fabric, low casters and a pale curved star/cloud mobile. The crib is empty and distinct from the existing bedroom crib.',
    'The crib and mobile appear only in 1981. Their placement uses the vacated green-chair/telephone-table corner, without changing walls, openings, the shared hex table, or the large brass urn lamp.',
    'The crib has one conservative floor collision volume. Its mobile is a non-blocking supported detail; both reuse stable geometry across era changes. Precise size and concealed construction remain estimates.',
  ]};
}
