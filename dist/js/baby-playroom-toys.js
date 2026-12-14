/* The photographed wooden rocker and ring stack, assigned to the 1981 view.
 * These are static, empty toys. Their family-room placement and dimensions
 * are inferred; the original photographs establish the visible construction.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const babyPlayroomToyLayout=Object.freeze({
  // Jared swaps the horse with the SuperCoupe walker's former position in 1981.
  // Its longer runners need .25 m southward clearance from the north wall.
  horse:Object.freeze({x:-.87,z:-10.65,yaw:Math.PI/2,width:1.20,depth:.46,height:.77,bottom:.008}),
  rings:Object.freeze({x:-2.61,z:-9.58,yaw:0,width:.23,depth:.23,height:.326,bottom:.008}),
  looseRing:Object.freeze({x:-2.33,z:-9.52,yaw:0,width:.118,depth:.118,height:.027,bottom:.008}),
});

export function buildBabyPlayroomToys(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Photographed 1981 playroom toys'),eras=[1981];
  const m={
    wood:kit.material('polished reddish brown rocking-horse hardwood',0x864428,{roughness:.28}),
    edge:kit.material('dark polished rocking-horse wood edges',0x61301c,{roughness:.31}),
    grain:kit.material('subtle warm rocking-horse wood grain',0x6e361f,{roughness:.36}),
    paint:kit.material('rocking-horse ivory painted eye and mane',0xefe6cd,{roughness:.55,wood:false}),
    pupil:kit.material('rocking-horse dark painted eye center',0x352a21,{roughness:.44,wood:false}),
    brass:kit.material('rocking-horse recessed brass fasteners',0x8b7146,{roughness:.37,metalness:.65,wood:false}),
    white:kit.material('ring stack warm white molded square base',0xe9e7dc,{roughness:.34,wood:false}),
    baseSeam:kit.material('ring stack pale recessed base seam',0xc7c5ba,{roughness:.50,wood:false}),
    red:kit.material('ring stack glossy red tapered post',0xb82720,{roughness:.26,wood:false}),
    pink:kit.material('ring stack broad pink bottom donut',0xc53c78,{roughness:.29,wood:false}),
    orange:kit.material('ring stack orange donut',0xc75a20,{roughness:.29,wood:false}),
    ringRed:kit.material('ring stack red donut',0xbe3026,{roughness:.29,wood:false}),
    blue:kit.material('ring stack blue donut',0x274d95,{roughness:.29,wood:false}),
    green:kit.material('ring stack green top donut',0x32865e,{roughness:.29,wood:false}),
    yellow:kit.material('ring stack loose golden yellow donut',0xd6b847,{roughness:.31,wood:false}),
  };
  const v=point=>new THREE.Vector3(...point);
  function tube(parent,name,points,radius,material,{closed=false,segments=32,radial=7}={}){
    return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v),closed,'centripetal'),segments,radius,radial,closed),material);
  }
  function rod(parent,name,a,b,radius,material,segments=16){
    const start=v(a),end=v(b),direction=end.clone().sub(start);
    const mesh=kit.cylinder(parent,name,radius,radius,direction.length(),...start.clone().add(end).multiplyScalar(.5).toArray(),material,segments);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return mesh;
  }
  function profile(parent,name,shape,thickness,z,material,{bevel=.005,horizontalGrain=false}={}){
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:32});
    geometry.translate(0,0,-thickness/2);
    if(horizontalGrain){const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.6,uv.getX(i)*1.1);}
    return kit.mesh(parent,name,geometry,material,0,0,z);
  }
  function roundedRectangle(width,depth,radius){
    const s=new THREE.Shape(),x=-width/2,z=-depth/2;
    s.moveTo(x+radius,z);s.lineTo(x+width-radius,z);s.quadraticCurveTo(x+width,z,x+width,z+radius);
    s.lineTo(x+width,z+depth-radius);s.quadraticCurveTo(x+width,z+depth,x+width-radius,z+depth);
    s.lineTo(x+radius,z+depth);s.quadraticCurveTo(x,z+depth,x,z+depth-radius);
    s.lineTo(x,z+radius);s.quadraticCurveTo(x,z,x+radius,z);s.closePath();return s;
  }
  function horizontalSlab(parent,name,width,depth,thickness,radius,x,bottom,z,material,bevel=.003){
    const g=new THREE.ExtrudeGeometry(roundedRectangle(width,depth,radius),{depth:thickness,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:12});
    g.rotateX(-Math.PI/2);return kit.mesh(parent,name,g,material,x,bottom+bevel,z);
  }
  function floorContact(object,bottom){
    object.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(object,true);
    object.position.y+=plan.floorY+bottom-bounds.min.y;
  }
  function toy(id,name,layout,sourcePhoto,extra={}){
    return kit.item({id,name,roomId:'family',...layout,eras,category:'photo-prop',sourcePhoto,
      supportId:'family-geometric-rug',supportSurfaceY:.008,placementInferred:true,
      eraBasis:'Jared requests this photographed toy in the 1981 view only.',...extra});
  }

  const horse=toy('baby-wooden-rocking-horse','Polished wooden rocking horse',babyPlayroomToyLayout.horse,'IMG_0051.jpeg',{
    symbol:'rocking-horse',collide:true,headDirection:'south',empty:true,
    notes:'Reddish polished wood, long deep side rocker panels with swept ends, curved head and neck, ivory painted eye and mane strokes, small saddle and paired hand grips follow IMG_0051. Jared swaps the rocker into the SuperCoupe walker’s former TV-room position in 1981. The longer rocker sits 0.25 m farther south to preserve the walker’s previous north-wall clearance without touching the television. Dimensions and concealed surfaces remain estimates. No child figure is included.'});
  // Deep cut-out side panels are the rocker itself, rather than thin runners
  // with four invented legs. Their lower arcs touch the rug near the middle.
  const rocker=new THREE.Shape();
  rocker.moveTo(-.555,.217);
  rocker.bezierCurveTo(-.590,.253,-.590,.300,-.551,.316);
  rocker.bezierCurveTo(-.516,.332,-.490,.285,-.476,.247);
  rocker.bezierCurveTo(-.450,.183,-.385,.157,-.319,.186);
  rocker.bezierCurveTo(-.256,.214,-.235,.291,-.207,.342);
  rocker.bezierCurveTo(-.100,.354,.166,.356,.329,.369);
  rocker.bezierCurveTo(.433,.378,.503,.414,.554,.466);
  rocker.bezierCurveTo(.578,.489,.594,.474,.589,.440);
  rocker.bezierCurveTo(.577,.291,.507,.161,.383,.098);
  rocker.bezierCurveTo(.268,.038,.135,.007,0,.006);
  rocker.bezierCurveTo(-.209,.008,-.427,.058,-.526,.158);
  rocker.bezierCurveTo(-.544,.178,-.550,.197,-.555,.217);rocker.closePath();
  for(const side of [-1,1]){
    profile(horse,side<0?'left deep swept wooden rocker panel':'right deep swept wooden rocker panel',rocker,.027,side*.158,m.wood,{horizontalGrain:true});
    for(const [x,y] of [[-.193,.304],[.279,.314],[.004,.086]]){
      const screw=kit.cylinder(horse,'small recessed rocker-panel brass screw',.0042,.0042,.0018,x,y,side*.177,m.brass,12);screw.rotation.x=Math.PI/2;
    }
    // The dark exposed end-grain and a few restrained grain streaks emphasize
    // the broad polished boards without adding decorative invented carving.
    tube(horse,'subtle grain along solid rocker side',[[-.455,.145,side*.1775],[-.232,.102,side*.1775],[.024,.092,side*.1775],[.278,.144,side*.1775],[.476,.271,side*.1775]],.0008,m.grain,{segments:40,radial:4});
    horizontalSlab(horse,'small projecting wooden foot rest',.095,.059,.020,.008,.115,.105,side*.185,m.edge,.002);
  }
  for(const x of [-.273,.300])kit.box(horse,'solid transverse rocker brace',.070,.055,.302,x,.153,0,m.edge);

  const head=new THREE.Shape();
  head.moveTo(-.214,.252);
  head.bezierCurveTo(-.243,.359,-.176,.442,-.207,.552);
  head.bezierCurveTo(-.221,.600,-.254,.625,-.293,.622);
  head.bezierCurveTo(-.321,.612,-.326,.551,-.343,.510);
  head.bezierCurveTo(-.354,.491,-.400,.486,-.424,.505);
  head.bezierCurveTo(-.442,.534,-.440,.581,-.453,.619);
  head.bezierCurveTo(-.476,.670,-.469,.710,-.424,.739);
  head.bezierCurveTo(-.382,.766,-.330,.757,-.278,.731);
  head.bezierCurveTo(-.182,.687,-.112,.622,-.069,.548);
  head.bezierCurveTo(-.023,.480,.071,.449,.167,.427);
  head.lineTo(.176,.329);head.bezierCurveTo(.050,.302,-.112,.272,-.214,.252);head.closePath();
  profile(horse,'pronounced curved wooden horse head and neck',head,.073,0,m.wood,{bevel:.006});
  // Painted marks sit just outside each polished face. Both sides use the
  // same observed motif; the hidden side is an explicitly mirrored inference.
  for(const side of [-1,1]){
    const z=side*.0433;
    tube(horse,'ivory almond-shaped painted horse eye',Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return[-.402+.018*Math.cos(a),.666+.011*Math.sin(a),z];}),.0020,m.paint,{closed:true,segments:28,radial:5});
    const pupil=kit.mesh(horse,'dark pupil inside painted horse eye',new THREE.CircleGeometry(.0049,16),m.pupil,-.401,.666,z+side*.0014);if(side<0)pupil.rotation.y=Math.PI;
    for(const x of [-.417,-.404])tube(horse,'short ivory painted muzzle stroke',[[x,.506,z],[x-.001,.519,z],[x+.001,.537,z]],.0018,m.paint,{segments:10,radial:5});
    const mane=new THREE.CubicBezierCurve3(v([-.424,.739,z]),v([-.308,.772,z]),v([-.149,.668,z]),v([-.074,.558,z]));
    for(let i=0;i<22;i++){
      const t=.035+i/22*.94,p=mane.getPoint(t),tangent=mane.getTangent(t),inward=new THREE.Vector3(tangent.y,-tangent.x,0).normalize();
      const start=p.clone().addScaledVector(inward,.006),mid=p.clone().addScaledVector(inward,.025).addScaledVector(tangent,-.004),end=p.clone().addScaledVector(inward,.043).addScaledVector(tangent,-.007);
      tube(horse,'individual ivory painted mane stripe',[start.toArray(),mid.toArray(),end.toArray()],.0018,m.paint,{segments:10,radial:5});
    }
  }
  horizontalSlab(horse,'small polished wooden riding seat',.364,.286,.025,.043,.228,.373,0,m.wood,.005);
  for(const side of [-1,1]){
    tube(horse,'upturned curved wooden hand grip',[[.116,.397,side*.096],[.074,.431,side*.110],[.039,.482,side*.115],[.044,.512,side*.115]],.0175,m.edge,{segments:24,radial:12});
    const end=kit.mesh(horse,'rounded end of wooden hand grip',new THREE.SphereGeometry(.0187,16,10),m.edge,.044,.512,side*.115);end.scale.y=1.08;
  }
  floorContact(horse,babyPlayroomToyLayout.horse.bottom);

  function donut(parent,name,outerRadius,innerRadius,height,bottom,material){
    const middle=(outerRadius+innerRadius)/2,radial=(outerRadius-innerRadius)/2,points=[];
    for(let i=0;i<=24;i++){const a=-Math.PI/2+i/24*Math.PI*2;points.push(new THREE.Vector2(middle+radial*Math.cos(a),bottom+height/2+height/2*Math.sin(a)));}
    return kit.mesh(parent,name,new THREE.LatheGeometry(points,64),material);
  }
  const stack=toy('baby-colored-ring-stack','Colored donut rings on a red stacking cone',babyPlayroomToyLayout.rings,'IMG_0048(1).jpeg',{
    symbol:'stacking-rings',collide:false,ringColorsBottomToTop:['pink','orange','red','blue','green'],stackedRingCount:5,
    notes:'The photograph shows a white square base, red tapered post, broad pink bottom ring, then orange, red, blue and green rings, with a loose yellow ring on the floor. The upright orientation and family-room rug placement are inferred; the photographed toy rests sideways on upholstery. Small floor toys remain non-blocking.'});
  horizontalSlab(stack,'white square molded stacking-toy base',.220,.220,.020,.013,0,0,0,m.white,.004);
  kit.box(stack,'small recessed seam around white toy base',.210,.002,.210,0,.005,0,m.baseSeam);
  kit.cylinder(stack,'red molded post collar',.039,.041,.013,0,.033,0,m.red,40);
  kit.cylinder(stack,'tall red tapered stacking cone',.0085,.037,.286,0,.176,0,m.red,48);
  const cap=kit.mesh(stack,'rounded red stacking cone tip',new THREE.SphereGeometry(.0085,20,12),m.red,0,.319,0);cap.scale.y=.70;
  for(const y of [.263,.277,.291,.305]){
    const r=.0085+(.319-y)/.286*(.037-.0085);
    const seam=kit.mesh(stack,'fine molded ridge on exposed red post',new THREE.TorusGeometry(r+.0003,.0007,5,32),m.red,0,y,0);seam.rotation.x=Math.PI/2;
  }
  const ringDefinitions=[
    {color:'pink',outer:.105,inner:.036,height:.047},
    {color:'orange',outer:.095,inner:.032,height:.045},
    {color:'red',outer:.084,inner:.028,height:.043},
    {color:'blue',outer:.074,inner:.024,height:.041},
    {color:'green',outer:.063,inner:.020,height:.039},
  ];
  let ringBottom=.028;
  for(const ring of ringDefinitions){
    donut(stack,`${ring.color} broad rounded stacking donut`,ring.outer,ring.inner,ring.height,ringBottom,ring.color==='red'?m.ringRed:m[ring.color]);
    ring.bottom=ringBottom;ringBottom+=ring.height-.001;
  }
  floorContact(stack,babyPlayroomToyLayout.rings.bottom);
  const loose=toy('baby-loose-yellow-ring','Loose yellow donut ring beside the stack',babyPlayroomToyLayout.looseRing,'IMG_0048(1).jpeg',{
    symbol:'toy-ring',category:'detail',collide:false,relatedItemId:'baby-colored-ring-stack',
    notes:'The loose yellow ring remains separate from the five stacked colors, as visible near the child’s foot in the photograph. Its exact floor position is inferred.'});
  donut(loose,'separate golden yellow donut with open center',.058,.024,.026,0,m.yellow);
  floorContact(loose,babyPlayroomToyLayout.looseRing.bottom);

  const result=kit.finish();
  result.group.userData.photoDetails={sourcePhotos:['IMG_0051.jpeg','IMG_0048(1).jpeg'],eras,layout:babyPlayroomToyLayout,
    rockingHorse:{id:'baby-wooden-rocking-horse',empty:true,static:true,deepSideRockers:2,paintedEyes:2,paintedManeStrokesPerSide:22,handGrips:2,hiddenSideInferred:true},
    ringStack:{id:'baby-colored-ring-stack',stackedRings:ringDefinitions,looseRingId:'baby-loose-yellow-ring',uprightPlacementInferred:true},
    locationBasis:'Jared exchanges the rocker and SuperCoupe walker positions in the 1981 family room. The ring stack retains its existing location; the photograph establishes the paneled room but not an exact coordinate.'};
  return {...result,notes:[
    'IMG_0051 supplies the polished reddish wooden rocking horse, curved head, white painted eye/mane/muzzle, deep swept rocker panels, small seat and hand grips. Its empty hidden side and dimensions are reconstructed.',
    'IMG_0048(1) supplies the white-based red post with pink, orange, red, blue and green donuts, plus the loose yellow ring. The displayed upright stack is an inferred resting orientation.',
    'Both toys appear only in 1981. The horse has one conservative collision footprint; the small ring stack and loose ring are non-blocking details on the existing family-room rug. All geometry and colliders switch with the era without rebuilding.',
  ]};
}
