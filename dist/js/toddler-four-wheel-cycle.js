/* The small four-wheel ride-on in IMG_0364.jpeg has red molded wheels, a low
 * yellow seat, pale metal chassis, a blue steering block, and very long
 * chrome handlebars with hanging streamers. Concealed structure and size
 * are estimated from the photograph. Local -Z is forward, +Z is the rear.
 */
import {createFurnishingKit} from './furnishing-kit.js';

const tau=Math.PI*2;
const photo='IMG_0364.jpeg';

export function buildToddlerFourWheelCycle(THREE,plan={},options={}){
  const {
    x=0,z=0,yaw=0,floorY=plan.yardHeight??plan.floorY??.15,scale=1,
    eras=[1981,1987],id='toddler-four-wheel-cycle',roomId='yard',
  }=options;
  if(![x,z,yaw,floorY,scale].every(Number.isFinite)||scale<=0)throw new TypeError('Toddler cycle placement and positive scale must be finite.');
  const kit=createFurnishingKit(THREE,{floorY},'Photographed four-wheel toddler riding cycle');
  const m={
    red:kit.material('Toddler cycle warm red molded plastic wheels',0xd74725,{roughness:.56,wood:false}),
    redRim:kit.material('Toddler cycle red wheel molded edge',0xe6532e,{roughness:.53,wood:false}),
    redRecess:kit.material('Toddler cycle recessed red wheel molding',0x913325,{roughness:.75,wood:false}),
    yellow:kit.material('Toddler cycle sunny yellow molded saddle',0xe9c32d,{roughness:.44,wood:false}),
    yellowShade:kit.material('Toddler cycle yellow saddle underside',0xc5a32a,{roughness:.60,wood:false}),
    blue:kit.material('Toddler cycle blue steering housing',0x286dc0,{roughness:.47,wood:false}),
    pale:kit.material('Toddler cycle pale painted metal chassis',0xd6dbcf,{roughness:.60,metalness:.23,wood:false}),
    chrome:kit.material('Toddler cycle long chrome handlebars and axles',0xc0c9c5,{roughness:.25,metalness:.80,wood:false}),
    darkSteel:kit.material('Toddler cycle small dark axle washers',0x69756d,{roughness:.58,metalness:.60,wood:false}),
    grip:kit.material('Toddler cycle pale mint cream handle grips',0xc8dec8,{roughness:.76,wood:false}),
    streamerCream:kit.material('Toddler cycle cream ribbon streamers',0xe8dfac,{roughness:.79,side:THREE.DoubleSide,wood:false}),
    streamerRed:kit.material('Toddler cycle red ribbon streamers',0xc94d3b,{roughness:.72,side:THREE.DoubleSide,wood:false}),
    streamerBlue:kit.material('Toddler cycle blue ribbon streamers',0x6d9cb6,{roughness:.75,side:THREE.DoubleSide,wood:false}),
  };
  const cycle=kit.item({
    id,name:'Little four-wheel riding cycle with streamers',roomId,x,z,yaw,
    width:.60*scale,depth:.72*scale,height:.66*scale,bottom:0,eras,
    category:'toy',symbol:'ride-on',collide:false,rideable:false,
    sourcePhoto:photo,dimensionsEstimated:true,ownership:'own-property',
    groundSurfaceWorldY:floorY,forward:'local -Z',wheelCount:4,
    notes:'IMG_0364 shows a toddler-scale four-wheel ride-on with two front and two rear red plastic wheels, a yellow saddle, blue steering block, pale chassis and long chrome handlebars with streamers. Unseen structure, exact dimensions, streamer colors and resting placement are inferred. This is a static prop in both childhood years, with no rider figure or new controls.',
  });
  cycle.scale.setScalar(scale);
  const V=p=>new THREE.Vector3(...p);
  const mesh=(name,geometry,mat,pos=[0,0,0])=>kit.mesh(cycle,name,geometry,mat,...pos);
  const box=(name,w,h,d,pos,mat)=>kit.box(cycle,name,w,h,d,...pos,mat);
  function rod(name,a,b,r,mat,segments=10,rTop=r){
    const from=V(a),to=V(b),delta=to.clone().sub(from),o=mesh(name,new THREE.CylinderGeometry(rTop,r,delta.length(),segments),mat);
    o.position.copy(from.add(to).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function tube(name,points,r,mat,steps=24,radial=8){
    return mesh(name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V)),steps,r,radial,false),mat);
  }
  function roundedBox(name,w,h,d,pos,mat,bevel=.006){
    const shape=new THREE.Shape(),a=w/2-bevel,b=h/2-bevel;
    shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1,curveSegments:2});
    g.translate(0,0,-d/2+bevel);return mesh(name,g,mat,pos);
  }
  function axialDisk(name,center,radius,thickness,mat,segments=28){
    const o=kit.cylinder(cycle,name,radius,radius,thickness,...center,mat,segments);o.rotation.z=Math.PI/2;return o;
  }

  const wheels=[
    {id:'front-left',x:-.135,y:.095,z:-.252,radius:.095,width:.047},
    {id:'front-right',x:.135,y:.095,z:-.252,radius:.095,width:.047},
    {id:'rear-left',x:-.155,y:.085,z:.252,radius:.085,width:.043},
    {id:'rear-right',x:.155,y:.085,z:.252,radius:.085,width:.043},
  ];
  // These are four small solid plastic wheels, not bicycle tyres, spokes or
  // training wheels. The shallow molded faces and rims echo the photograph.
  for(const w of wheels){
    const label=`Toddler cycle ${w.id} wheel`,r=w.radius,half=w.width/2;
    const profile=[
      [0,-half+.004],[r*.74,-half+.004],[r*.89,-half],
      [r*.97,-half+.004],[r,-half+.010],[r,half-.010],
      [r*.97,half-.004],[r*.89,half],[r*.74,half-.004],[0,half-.004],
    ];
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),40);g.rotateZ(Math.PI/2);
    mesh(label+' rounded solid red body',g,m.red,[w.x,w.y,w.z]);
    for(const side of [-1,1]){
      const xx=w.x+side*(half-.002);
      const rim=mesh(label+' raised concentric molding',new THREE.TorusGeometry(r*.81,.0025,5,36),m.redRim,[xx,w.y,w.z]);rim.rotation.y=Math.PI/2;
      for(let i=0;i<5;i++){
        const a=i*tau/5+.31;
        axialDisk(label+' shallow oval molded recess',[xx+side*.0005,w.y+Math.cos(a)*r*.54,w.z+Math.sin(a)*r*.54],r*.10,.0012,m.redRecess,10);
      }
      axialDisk(label+' central red hub boss',[w.x+side*half,w.y,w.z],r*.245,.006,m.redRim,24);
      axialDisk(label+' pale push-on axle cap',[w.x+side*(half+.004),w.y,w.z],.0105,.004,m.pale,16);
    }
  }
  // An uncomplicated low chassis joins the pairs. The broad pale front
  // housing is visible between the front wheels in the supplied photograph.
  rod('Toddler cycle front transverse metal axle',[-.177,.095,-.252],[.177,.095,-.252],.009,m.chrome,12);
  rod('Toddler cycle rear transverse metal axle',[-.187,.085,.252],[.187,.085,.252],.008,m.chrome,12);
  for(const side of [-1,1]){
    tube('Toddler cycle low pale side frame',[[side*.083,.113,-.252],[side*.082,.128,-.185],[side*.070,.148,.055],[side*.098,.128,.206],[side*.137,.096,.252]],.013,m.pale,24,8);
    rod('Toddler cycle short rear axle stay',[side*.070,.149,.045],[side*.143,.086,.252],.007,m.chrome,8);
    // The reference feet sit beside the front pair. Small smooth axle ends
    // are retained, without inventing a chain drive or adult bicycle pedals.
    rod('Toddler cycle short outside front foot peg',[side*.160,.095,-.252],[side*.224,.095,-.252],.011,m.pale,12);
    axialDisk('Toddler cycle front axle washer',[side*.164,.095,-.252],.015,.003,m.darkSteel,12);
  }
  roundedBox('Toddler cycle pale central front axle cover',.165,.081,.090,[0,.125,-.252],m.pale,.008);
  rod('Toddler cycle pale longitudinal frame spine',[0,.143,-.212],[0,.162,.235],.018,m.pale,12);
  roundedBox('Toddler cycle blue steering block',.113,.104,.087,[0,.226,-.242],m.blue,.008);
  rod('Toddler cycle blue neck mounting post',[0,.145,-.252],[0,.220,-.242],.025,m.blue,16);
  axialDisk('Toddler cycle visible steering block fixing',[-.059,.222,-.242],.009,.003,m.chrome,16);
  axialDisk('Toddler cycle visible steering block fixing',[.059,.222,-.242],.009,.003,m.chrome,16);

  // A low molded saddle with a narrow nose and a wider rounded rear. Its
  // shallow cup is warped in actual geometry rather than made from a ball.
  const saddle=new THREE.Shape();
  saddle.moveTo(-.029,.055);saddle.quadraticCurveTo(0,.069,.029,.055);
  saddle.quadraticCurveTo(.045,.024,.056,-.021);saddle.quadraticCurveTo(.104,-.083,.095,-.162);
  saddle.quadraticCurveTo(.089,-.207,.050,-.219);saddle.quadraticCurveTo(0,-.232,-.050,-.219);
  saddle.quadraticCurveTo(-.089,-.207,-.095,-.162);saddle.quadraticCurveTo(-.104,-.083,-.056,-.021);
  saddle.quadraticCurveTo(-.045,.024,-.029,.055);saddle.closePath();
  const saddleGeometry=new THREE.ExtrudeGeometry(saddle,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3,steps:1,curveSegments:10});
  saddleGeometry.rotateX(-Math.PI/2);
  const sp=saddleGeometry.attributes.position;
  for(let i=0;i<sp.count;i++){
    const xx=sp.getX(i),zz=sp.getZ(i),curl=.011*(xx/.10)**2+.012*Math.max(0,(zz-.08)/.15)**2;
    sp.setY(i,sp.getY(i)+curl);
  }
  saddleGeometry.computeVertexNormals();mesh('Toddler cycle curved low yellow saddle',saddleGeometry,m.yellow,[0,.263,0]);
  roundedBox('Toddler cycle molded yellow saddle underside',.100,.021,.174,[0,.253,.111],m.yellowShade,.006);
  rod('Toddler cycle short pale seat support',[0,.151,.106],[0,.253,.106],.020,m.pale,12);
  for(const side of [-1,1]){
    rod('Toddler cycle saddle support rail',[side*.028,.252,.028],[side*.028,.252,.195],.004,m.chrome,8);
    axialDisk('Toddler cycle small saddle clamp fastener',[side*.024,.232,.106],.008,.004,m.chrome,12);
  }

  // The long, spreading chrome arms are the defining proportion. There is
  // no large adult-style top tube, steering head or diamond bicycle frame.
  for(const side of [-1,1]){
    tube('Toddler cycle tall swept chrome handlebar arm',[
      [side*.031,.258,-.242],[side*.053,.329,-.225],[side*.112,.488,-.172],
      [side*.166,.598,-.125],[side*.192,.626,-.104],[side*.226,.628,-.103],
    ],.0095,m.chrome,34,9);
    rod('Toddler cycle pale horizontal hand grip',[side*.173,.628,-.103],[side*.257,.628,-.103],.014,m.grip,20);
    axialDisk('Toddler cycle rounded pale grip end',[side*.259,.628,-.103],.0144,.006,m.grip,20);
    for(let k=0;k<6;k++){
      const xx=side*(.181+k*.0115),rib=mesh('Toddler cycle subtle molded grip ring',new THREE.TorusGeometry(.0141,.0007,4,16),m.grip,[xx,.628,-.103]);rib.rotation.y=Math.PI/2;
    }
  }
  // Thin, independently curved strips hang from the grip ends. Their
  // varying lengths and a slight curl keep them readable from both sides.
  let streamerCount=0;
  const ribbonMaterials=[m.streamerCream,m.streamerRed,m.streamerCream,m.streamerBlue,m.streamerCream,m.streamerRed];
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const length=.215+j*.014+(side>0?.009:0),phase=j*.94+side*.3,attach=[side*.262,.626,-.103+(j-2.5)*.0022];
    const points=[];
    for(let k=0;k<6;k++){
      const t=k/5;points.push([attach[0]+side*(.013*t+.013*Math.sin(t*5+phase)*t),attach[1]-length*t,attach[2]+.014*Math.sin(t*5+phase)*t+.030*t*t]);
    }
    const curve=new THREE.CatmullRomCurve3(points.map(V)),positions=[],uvs=[],indices=[],steps=22,width=.0028+(j%2)*.0006;
    for(let k=0;k<=steps;k++){
      const t=k/steps,p=curve.getPoint(t),tangent=curve.getTangent(t),across=new THREE.Vector3(Math.cos(t*2.4+phase),.10,Math.sin(t*2.4+phase));
      across.addScaledVector(tangent,-across.dot(tangent)).normalize();
      for(const direction of [-1,1]){const q=p.clone().addScaledVector(across,width*direction/2);positions.push(...q.toArray());uvs.push((direction+1)/2,t);}
      if(k){const a=(k-1)*2,b=k*2;indices.push(a,b,a+1,a+1,b,b+1);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
    mesh('Toddler cycle hanging handlebar ribbon streamer',g,ribbonMaterials[j]);streamerCount++;
  }

  cycle.updateMatrixWorld(true);
  const inverse=cycle.matrixWorld.clone().invert(),localBounds=new THREE.Box3(),point=new THREE.Vector3();
  cycle.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position,transform=inverse.clone().multiply(o.matrixWorld);for(let i=0;i<a.count;i++)localBounds.expandByPoint(point.fromBufferAttribute(a,i).applyMatrix4(transform));});
  const result=kit.finish(),bounds=new THREE.Box3().setFromObject(result.group,true);
  let vertices=0,triangles=0,batches=0;
  result.group.traverse(o=>{if(!o.isMesh)return;batches++;const count=o.geometry.attributes.position.count;vertices+=count;triangles+=(o.geometry.index?.count??count)/3;});
  result.items[0].geometryBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
  const metadata={
    id,sourcePhoto:photo,dimensionsEstimated:true,ownership:'own-property',eras:[...result.items[0].eras],
    x,z,yaw,scale,groundSurfaceWorldY:floorY,forward:'local -Z',static:true,
    localBounds:{min:localBounds.min.toArray(),max:localBounds.max.toArray()},
    localDimensions:localBounds.getSize(new THREE.Vector3()).toArray(),
    geometryBounds:result.items[0].geometryBounds,wheelCount:4,wheelbase:.504*scale,
    wheels:wheels.map(w=>({...w,center:[w.x,w.y,w.z],coordinates:'unscaled local'})),
    saddleHeightAboveGround:.29*scale,gripHeightAboveGround:.628*scale,streamerCount,
    vertices,triangles,batches,
  };
  result.items[0].model=metadata;
  result.group.userData={...result.group.userData,eras:[...metadata.eras],sourcePhoto:photo,ownership:'own-property',toddlerCycle:metadata};
  return {...result,metadata};
}
