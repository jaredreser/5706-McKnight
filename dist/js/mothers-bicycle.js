/* Mom's green road bicycle and yellow rear child carrier from IMG_9950.jpeg.
 * Original authored geometry. Unseen details, dimensions and resting pose are
 * restrained estimates; no photograph pixels, logos or people are included.
 */
import {garageGreenBicycleSlot} from './garage-bicycle-placement.js';

export function addMothersBicycle(THREE,kit,site,localCollider,{kitFloorY=0}={}){
  const id='photo-mothers-bicycle',slot=garageGreenBicycleSlot(site),supportOffset=slot.supportY-kitFloorY;
  const p=kit.item({id,name:'Mom’s green bicycle with yellow child carrier',roomId:slot.roomId,
    x:slot.x,z:slot.z,width:.50,depth:1.84,height:1.25,bottom:supportOffset,yaw:slot.yaw,
    eras:[1981],category:'photo-prop',symbol:'bicycle',collide:false,spatialScope:'lot',
    photoReference:'IMG_9950.jpeg',eraBasis:'Jared places Mom’s photographed green bicycle with its yellow child carrier in the garage in 1981. The plain green bicycle occupies this slot in 1987.',
    support:'Garage floor in the existing green-bicycle slot',supportY:slot.supportY,
    garageSlotId:slot.id,eraReplacementId:'garage-child-bicycle',
    wheelDiameter:.69,wheelbase:1.11,frameStyle:'adult diamond road frame',handlebarStyle:'drop',
    carrier:{color:'yellow',position:'rear rack',construction:'molded high back with curved sides and deep leg guards',empty:true},
    notes:'Dark green diamond frame, narrow silver-spoked wheels, dark drop bars and saddle, silver rear rack, and large yellow molded child carrier follow the photograph. Jared places this complete bicycle in the existing garage green-bike slot in 1981. The plain green bike replaces it in 1987. Dimensions and hidden fittings remain inferred; no child figure is included.'});

  const m={
    green:kit.material('Mother bicycle dark green enamel',0x284e3d,{roughness:.43,metalness:.30,wood:false}),
    silver:kit.material('Mother bicycle silver rims and rack',0xb8c2bd,{roughness:.29,metalness:.78,wood:false}),
    spoke:kit.material('Mother bicycle fine silver spokes',0xc7cfca,{roughness:.34,metalness:.65,wood:false}),
    steel:kit.material('Mother bicycle dark drivetrain steel',0x676e65,{roughness:.47,metalness:.72,wood:false}),
    tire:kit.material('Mother bicycle narrow dark rubber',0x292b26,{roughness:.96,wood:false}),
    sidewall:kit.material('Mother bicycle aged narrow tire sidewall',0x796452,{roughness:.94,wood:false}),
    grip:kit.material('Mother bicycle dark handlebar tape',0x202723,{roughness:.87,wood:false}),
    saddle:kit.material('Mother bicycle dark brown saddle',0x3a2826,{roughness:.65,wood:false}),
    yellow:kit.material('Mother bicycle yellow molded child carrier',0xecc532,{roughness:.43,metalness:.02,wood:false}),
    yellowEdge:kit.material('Mother bicycle rounded yellow carrier edges',0xf1d05b,{roughness:.41,wood:false}),
    yellowRecess:kit.material('Mother bicycle yellow carrier molded recess',0xb79728,{roughness:.62,wood:false}),
    strap:kit.material('Mother bicycle black child carrier straps',0x252a24,{roughness:.91,side:THREE.DoubleSide,wood:false}),
    buckle:kit.material('Mother bicycle child carrier dark buckles',0x42473f,{roughness:.47,metalness:.10,wood:false}),
    reflector:kit.material('Mother bicycle small red rear reflector',0x982f25,{roughness:.26,wood:false}),
  };
  const mesh=(name,geometry,material,x=0,y=0,z=0)=>kit.mesh(p,name,geometry,material,x,y,z);
  const box=(name,w,h,d,x,y,z,material)=>kit.box(p,name,w,h,d,x,y,z,material);
  const v=point=>new THREE.Vector3(...point);
  function rod(name,a,b,r,material,segments=10){
    const from=v(a),to=v(b),delta=to.clone().sub(from);
    const object=mesh(name,new THREE.CylinderGeometry(r,r,delta.length(),segments),material);
    object.position.copy(from.add(to).multiplyScalar(.5));
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return object;
  }
  function tube(name,points,r,material,segments=28){
    return mesh(name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v)),segments,r,7,false),material);
  }
  function blob(name,x,y,z,rx,ry,rz,material){
    const object=mesh(name,new THREE.SphereGeometry(1,20,12),material,x,y,z);object.scale.set(rx,ry,rz);return object;
  }
  function ring(name,x,y,z,r,t,material,segments=64){
    const object=mesh(name,new THREE.TorusGeometry(r,t,8,segments),material,x,y,z);object.rotation.y=Math.PI/2;return object;
  }
  function ribbon(name,points,width,material){
    // Belts are thin strips resting on the shell, rather than round cables.
    const curve=new THREE.CatmullRomCurve3(points.map(v)),vertices=[],uv=[],indices=[],steps=28;
    for(let i=0;i<=steps;i++){
      const point=curve.getPoint(i/steps),tangent=curve.getTangent(i/steps),side=new THREE.Vector3(0,0,1).cross(tangent);
      if(side.lengthSq()<.01)side.set(1,0,0);else side.normalize();
      for(const sign of [-1,1]){const q=point.clone().addScaledVector(side,sign*width/2);vertices.push(...q.toArray());uv.push((sign+1)/2,i/steps);}
      if(i){const a=(i-1)*2,b=i*2;indices.push(a,b,a+1,b,b+1,a+1);}
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();return mesh(name,geometry,material);
  }
  function sidePanel(name,side,points,x,material,thickness=.024){
    // A real beveled shell panel in the Y/Z plane, mirrored through proper
    // rotations so both sides retain their outward winding after batching.
    const shape=new THREE.Shape();
    points.forEach(([z,y],index)=>index?shape.lineTo(-side*z,y):shape.moveTo(-side*z,y));shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:3,steps:1,curveSegments:12});
    geometry.rotateY(side*Math.PI/2);return mesh(name,geometry,material,side*x,0,0);
  }

  const radius=.345,rear=[0,radius,.55],front=[0,radius,-.56],bottom=[0,.315,0],seat=[0,.835,.18],head=[0,.872,-.385];
  for(const [label,center] of [['Mother bicycle rear wheel',rear],['Mother bicycle front wheel',front]]){
    const [,y,z]=center;
    ring(`${label} narrow black tire`,0,y,z,radius-.016,.016,m.tire,80);
    for(const side of [-1,1]){
      ring(`${label} warm thin sidewall`,side*.0115,y,z,radius-.0165,.0038,m.sidewall,72);
      ring(`${label} silver rim edge`,side*.009,y,z,.314,.0055,m.silver,72);
    }
    rod(`${label} silver hub`,[-.039,y,z],[.039,y,z],.019,m.silver,16);
    for(let i=0;i<36;i++){
      const angle=i/36*Math.PI*2,offset=i%2?.028:-.028;
      rod(`${label} fine crossed spoke`,[offset,y+Math.cos(angle+.18)*.014,z+Math.sin(angle+.18)*.014],[0,y+Math.cos(angle)*.313,z+Math.sin(angle)*.313],.0021,m.spoke,6);
    }
    for(const side of [-1,1]){
      blob(`${label} axle nut`,side*.045,y,z,.012,.014,.014,m.silver);
      rod(`${label} quick release lever`,[side*.049,y,z],[side*.052,y+.037,z-.025],.0038,m.silver,8);
    }
    rod(`${label} valve stem`,[0,y-.309,z],[0,y-.279,z],.0038,m.steel,8);
  }

  for(const [a,b] of [[bottom,seat],[seat,head],[head,bottom]])rod('Mother bicycle green diamond frame tube',a,b,.0165,m.green,16);
  rod('Mother bicycle green steering head',[0,.785,-.420],[0,.924,-.365],.021,m.green,16);
  for(const side of [-1,1]){
    rod('Mother bicycle narrow green rear seat stay',[side*.041,.345,.55],[side*.023,.826,.18],.009,m.green,12);
    rod('Mother bicycle narrow green chain stay',[side*.041,.345,.55],[side*.036,.315,0],.010,m.green,12);
    tube('Mother bicycle green fork shoulder',[[side*.032,.796,-.415],[side*.040,.648,-.447],[side*.045,.546,-.490]],.012,m.green,20);
    tube('Mother bicycle silver lower fork',[[side*.045,.552,-.488],[side*.045,.434,-.515],[side*.043,.345,-.560]],.0105,m.silver,20);
  }
  rod('Mother bicycle silver seat post',[0,.808,.18],[0,.944,.18],.012,m.silver,16);
  blob('Mother bicycle narrow dark saddle',0,.975,.205,.084,.027,.132,m.saddle);
  blob('Mother bicycle saddle long nose',0,.965,.073,.035,.020,.094,m.saddle);
  for(const side of [-1,1])rod('Mother bicycle saddle underside rail',[side*.025,.935,.095],[side*.025,.941,.292],.004,m.steel,8);
  const clamp=mesh('Mother bicycle seat post clamp',new THREE.TorusGeometry(.019,.004,7,24),m.silver,0,.829,.18);clamp.rotation.x=Math.PI/2;

  rod('Mother bicycle chrome quill handlebar stem',[0,.891,-.377],[0,1.039,-.363],.0125,m.silver,16);
  rod('Mother bicycle forward chrome bar stem',[0,1.039,-.363],[0,1.063,-.438],.011,m.silver,14);
  rod('Mother bicycle silver handlebar center',[-.09,1.063,-.438],[.09,1.063,-.438],.012,m.silver,14);
  for(const side of [-1,1]){
    const points=[[side*.075,1.063,-.438],[side*.155,1.063,-.440],[side*.206,1.054,-.480],[side*.214,1.012,-.565],[side*.210,.945,-.568],[side*.202,.921,-.512],[side*.195,.925,-.445]];
    tube('Mother bicycle dark taped drop handlebar',points,.015,m.grip,40);
    blob('Mother bicycle dark brake hood',side*.205,1.071,-.500,.020,.036,.035,m.grip);
    tube('Mother bicycle long silver brake lever',[[side*.224,1.078,-.511],[side*.228,1.021,-.558],[side*.226,.979,-.557]],.006,m.silver,18);
    tube('Mother bicycle pale brake cable',[[side*.209,1.084,-.494],[side*.175,1.009,-.643],[side*.058,.834,-.624],[side*.006,.703,-.560]],.0029,m.silver,28);
    blob('Mother bicycle handlebar end plug',side*.195,.925,-.444,.016,.015,.005,m.silver);
  }
  for(const [label,z,y,bridgeZ,bridgeY] of [['front',-.56,.658,-.445,.731],['rear',.55,.657,.365,.628]]){
    rod(`Mother bicycle ${label} brake mounting bridge`,[-.048,bridgeY,bridgeZ],[.048,bridgeY,bridgeZ],.007,m.silver,10);
    rod(`Mother bicycle ${label} brake mounting bolt`,[0,bridgeY,bridgeZ],[0,y+.037,z],.005,m.silver,10);
    for(const side of [-1,1]){
      tube(`Mother bicycle ${label} rim brake caliper`,[[0,y+.038,z],[side*.045,y+.028,z],[side*.042,y-.010,z],[side*.021,y-.021,z]],.0055,m.silver,18);
      box(`Mother bicycle ${label} dark rim brake shoe`,.012,.020,.033,side*.022,y-.021,z,m.tire);
    }
  }

  for(const [radius,x] of [[.100,.059],[.086,.067]])ring('Mother bicycle silver front chainring',x,.315,0,radius,.0055,m.silver,48);
  for(let i=0;i<5;i++)ring('Mother bicycle rear gear cluster',.044+i*.005,.345,.55,.037-i*.004,.004,m.steel,36);
  tube('Mother bicycle fine upper chain',[[.077,.411,0],[.077,.400,.25],[.077,.379,.55]],.0034,m.steel,20);
  tube('Mother bicycle fine lower chain',[[.077,.221,0],[.077,.257,.29],[.077,.313,.55]],.0034,m.steel,20);
  for(const side of [-1,1]){
    rod('Mother bicycle chrome pedal crank',[side*.060,.315,0],[side*.084,.315+side*.095,side*.103],.008,m.silver,12);
    box('Mother bicycle narrow dark pedal',.105,.024,.071,side*.126,.315+side*.095,side*.103,m.tire);
    box('Mother bicycle silver pedal outer rim',.010,.026,.078,side*.179,.315+side*.095,side*.103,m.silver);
  }
  blob('Mother bicycle small rear derailleur',.064,.267,.568,.020,.035,.025,m.steel);
  rod('Mother bicycle rear derailleur arm',[.070,.285,.565],[.072,.214,.513],.007,m.silver,10);
  ring('Mother bicycle derailleur jockey wheel',.074,.211,.512,.020,.004,m.tire,24);
  tube('Mother bicycle slender parking kickstand',[[-.047,.315,.045],[-.104,.172,.100],[-.205,.010,.175]],.008,m.steel,20);
  box('Mother bicycle dark kickstand foot',.035,.012,.036,-.205,.006,.175,m.tire);

  // A visible metal rack and its stays physically support the molded carrier.
  for(const side of [-1,1]){
    tube('Mother bicycle silver rear rack side',[[side*.165,.758,.265],[side*.175,.770,.315],[side*.175,.770,.815],[side*.147,.745,.869]],.008,m.silver,28);
    rod('Mother bicycle silver rear rack axle stay',[side*.047,.345,.55],[side*.166,.759,.740],.007,m.silver,12);
    rod('Mother bicycle silver rack forward stay',[side*.028,.803,.180],[side*.159,.764,.320],.007,m.silver,12);
    tube('Mother bicycle exposed rear rack lower return',[[side*.147,.745,.869],[side*.178,.671,.835],[side*.170,.628,.705],[side*.060,.402,.590]],.007,m.silver,28);
  }
  for(const z of [.315,.47,.64,.805])rod('Mother bicycle silver rear rack crossbar',[-.169,.770,z],[.169,.770,z],.0065,m.silver,12);
  for(const x of [-.133,.133])for(const z of [.37,.66])box('Yellow carrier rack mounting block',.042,.085,.058,x,.814,z,m.buckle);

  // The pan is a broad, rounded yellow bucket. It stays visibly separate from
  // the bicycle saddle and is empty, with the restraint resting in the shell.
  const pan=new THREE.Shape();pan.moveTo(-.186,-.166);pan.quadraticCurveTo(-.226,-.177,-.229,-.244);pan.lineTo(-.210,-.668);pan.quadraticCurveTo(-.195,-.750,-.130,-.757);pan.lineTo(.130,-.757);pan.quadraticCurveTo(.195,-.750,.210,-.668);pan.lineTo(.229,-.244);pan.quadraticCurveTo(.226,-.177,.186,-.166);pan.closePath();
  const panGeometry=new THREE.ExtrudeGeometry(pan,{depth:.029,bevelEnabled:true,bevelSize:.010,bevelThickness:.009,bevelSegments:3,curveSegments:16});panGeometry.rotateX(-Math.PI/2);
  mesh('Yellow child carrier rounded seat pan',panGeometry,m.yellow,0,.859,0);
  tube('Yellow child carrier rounded front seat lip',[[-.205,.901,.205],[-.15,.904,.166],[0,.905,.155],[.15,.904,.166],[.205,.901,.205]],.011,m.yellowEdge,30);

  // Beveled high back with two true rounded strap/hand openings. A gentle warp
  // reclines the top and curls its sides forward, avoiding a flat sign-board.
  const back=new THREE.Shape();back.moveTo(-.190,.872);back.lineTo(-.225,1.276);back.quadraticCurveTo(-.223,1.388,-.154,1.402);back.quadraticCurveTo(0,1.429,.154,1.402);back.quadraticCurveTo(.223,1.388,.225,1.276);back.lineTo(.190,.872);back.closePath();
  for(const x of [-.105,.105]){const hole=new THREE.Path();hole.absellipse(x,1.234,.043,.074,0,Math.PI*2,true);back.holes.push(hole);}
  const backGeometry=new THREE.ExtrudeGeometry(back,{depth:.023,bevelEnabled:true,bevelSize:.008,bevelThickness:.007,bevelSegments:3,curveSegments:20});
  const bp=backGeometry.attributes.position;
  for(let i=0;i<bp.count;i++){const x=bp.getX(i),y=bp.getY(i);bp.setZ(i,bp.getZ(i)+.735+(y-.90)*.145-.041*(x/.225)**2);}
  backGeometry.computeVertexNormals();mesh('Yellow child carrier high curved back with openings',backGeometry,m.yellow);
  for(const side of [-1,1]){
    sidePanel('Yellow child carrier raised curved side wing',side,[[.742,1.293],[.625,1.150],[.466,1.056],[.250,1.041],[.190,.985],[.202,.893],[.686,.876]],.204,m.yellow);
    tube('Yellow child carrier rounded arm rim',[[side*.217,1.289,.733],[side*.224,1.149,.618],[side*.227,1.065,.458],[side*.228,1.050,.260],[side*.224,.988,.196]],.011,m.yellowEdge,32);

    // Deep solid spoke/leg guards are the defining shape in the photograph.
    // These broad shells descend well below the seat on both sides of the
    // rear tire; they are not a modern pair of tiny separate foot pegs.
    sidePanel('Yellow child carrier deep integrated leg guard',side,[[.674,.902],[.285,.932],[.164,.873],[.098,.725],[-.030,.468],[-.009,.421],[.181,.404],[.289,.461],[.395,.646],[.598,.792]],.197,m.yellow);
    tube('Yellow child carrier leg guard raised outer rib',[[side*.228,.930,.286],[side*.229,.866,.166],[side*.229,.722,.098],[side*.229,.495,-.017],[side*.226,.439,-.008]],.012,m.yellowEdge,28);
    sidePanel('Yellow child carrier foot-well inner wall',side,[[.267,.711],[.140,.724],[.013,.464],[.029,.435],[.195,.432],[.276,.478]],.111,m.yellowRecess,.015);
    box('Yellow child carrier deep foot cup floor',.106,.033,.215,side*.174,.432,.118,m.yellow);
    box('Yellow child carrier foot cup raised toe',.110,.085,.028,side*.174,.470,.009,m.yellowEdge);
    ribbon('Yellow child carrier black foot restraint',[[side*.119,.487,.110],[side*.165,.500,.108],[side*.222,.491,.110]],.025,m.strap);
    box('Yellow child carrier small foot strap buckle',.028,.012,.035,side*.205,.495,.110,m.buckle);

    ribbon('Yellow child carrier resting black shoulder strap',[[side*.105,1.270,.751],[side*.105,1.160,.756],[side*.083,1.018,.716],[side*.052,.904,.556],[side*.026,.901,.389]],.027,m.strap);
    box('Yellow child carrier black strap adjuster',.038,.046,.015,side*.101,1.174,.750,m.buckle);
    ribbon('Yellow child carrier lap restraint',[[side*.207,.960,.338],[side*.154,.921,.335],[side*.075,.902,.330],[0,.903,.327]],.030,m.strap);
    blob('Yellow child carrier visible mounting rivet',side*.235,.913,.520,.005,.012,.012,m.silver);
  }
  box('Yellow child carrier central black buckle',.063,.022,.043,0,.914,.326,m.buckle);
  box('Yellow child carrier buckle center tongue',.020,.005,.022,0,.928,.326,m.steel);
  box('Mother bicycle rear rack reflector bracket',.068,.045,.016,0,.708,.871,m.silver);
  box('Mother bicycle small red rear reflector',.053,.033,.010,0,.709,.883,m.reflector);

  // In the photograph the back rises only a little above the adult's bars.
  // Keep the generous lower leg shields, but proportion the upper shell and
  // its attached straps together above the pan instead of making a highchair.
  const point=new THREE.Vector3(),inverse=new THREE.Matrix4();
  for(const object of p.children){
    if(!object.isMesh||!object.name.startsWith('Yellow child carrier'))continue;
    object.updateMatrix();inverse.copy(object.matrix).invert();
    const positions=object.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(object.matrix);
      if(point.y>.90)point.y=.90+(point.y-.90)*.62;
      point.applyMatrix4(inverse);positions.setXYZ(i,point.x,point.y,point.z);
    }
    positions.needsUpdate=true;object.geometry.computeVertexNormals();object.geometry.boundingBox=null;object.geometry.boundingSphere=null;
  }

  localCollider(p,id,'Mother bicycle rear wheel',0,.55,.070,.69,0,.69);
  localCollider(p,id,'Mother bicycle front wheel',0,-.56,.070,.69,0,.69);
  localCollider(p,id,'Mother bicycle diamond frame and saddle',0,.035,.20,.96,.29,1.005);
  localCollider(p,id,'Mother bicycle drop handlebars',0,-.505,.49,.25,.90,1.11);
  localCollider(p,id,'Mother bicycle yellow child carrier',0,.421,.49,.83,.40,1.24);
  localCollider(p,id,'Mother bicycle parking kickstand',-.133,.113,.18,.16,0,.32);

  p.updateWorldMatrix(true,true);
  const bounds=new THREE.Box3().setFromObject(p,true),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  return {id,measurements:{x:center.x,z:center.z,width:size.x,depth:size.z,height:size.y,bottom:bounds.min.y-kitFloorY,
    placementOrigin:{x:p.position.x,y:p.position.y,z:p.position.z},
    footprint:[[bounds.min.x,bounds.min.z],[bounds.max.x,bounds.min.z],[bounds.max.x,bounds.max.z],[bounds.min.x,bounds.max.z]],
    geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}},
    notes:'Mom’s adult green road bicycle is parked inside the garage only in 1981, in the existing slot used by the plain green bicycle in 1987. Its yellow rear child carrier retains the high curved back, real openings, rounded sides, deep leg/spoke guards, foot wells and black restraints, supported by the silver rack. The complete photographed model and its collision parts move together onto the garage floor; its static behavior is unchanged.'};
}
