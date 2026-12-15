/* Objects reconstructed from Jared's childhood photographs.
 * Original metre-scale geometry, with no family-photo pixels redistributed.
 * Their appearance follows the photographs; dimensions and resting positions
 * remain practical estimates rather than surveyed historical measurements.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {addMothersBicycle} from './mothers-bicycle.js';
import {addYardToys} from './yard-toys.js';
import {prepareCycleModel} from './cycle-model.js';

export function buildPhotoProps(THREE,site){
  const kit=createFurnishingKit(THREE,{floorY:0},'Childhood photograph objects');
  const colliders=[],yardY=site.yardHeight??.15,roadY=site.roadY??0;
  const m={
    red:kit.material('Photographed bicycle red enamel',0xb82d26,{roughness:.42,metalness:.22}),
    redDark:kit.material('Photographed toy dark red trim',0x933a31,{roughness:.51,metalness:.08}),
    pouch:kit.material('Child bicycle faded red fabric carrying pouch',0xab5140,{roughness:.94,side:THREE.DoubleSide,wood:false}),
    pouchEdge:kit.material('Child bicycle tan pouch binding',0xb99570,{roughness:.96,wood:false}),
    pouchStrap:kit.material('Child bicycle dark woven pouch straps',0x493b31,{roughness:1,side:THREE.DoubleSide,wood:false}),
    silver:kit.material('Photographed toy satin chrome',0xb4b9b5,{roughness:.30,metalness:.75}),
    steel:kit.material('Photographed toy suspension steel',0x747b76,{roughness:.38,metalness:.70}),
    dark:kit.material('Photographed toy dark chassis',0x303734,{roughness:.55,metalness:.40}),
    tire:kit.material('Photographed bicycle and pram rubber',0x252925,{roughness:.95}),
    horse:kit.material('Photographed spring horse warm white',0xeee6d6,{roughness:.48}),
    mane:kit.material('Photographed spring horse ivory mane',0xded1b8,{roughness:.63}),
    saddle:kit.material('Photographed spring horse cream saddle',0xd2b993,{roughness:.60}),
    saddleLine:kit.material('Photographed spring horse molded saddle detail',0x997b57,{roughness:.65}),
    hoof:kit.material('Photographed spring horse dark hooves',0x51493e,{roughness:.68}),
    eye:kit.material('Photographed spring horse painted eyes',0x222725,{roughness:.28}),
    navy:kit.material('Photographed pram deep navy body',0x1c2c3e,{roughness:.64}),
    hood:kit.material('Photographed pram navy fabric hood',0x202d3d,{roughness:.91,side:THREE.DoubleSide}),
    cream:kit.material('Photographed pram cream panels and spokes',0xe8dfc8,{roughness:.59}),
    lining:kit.material('Photographed pram cream hood lining',0xe5ddc6,{roughness:.94,side:THREE.DoubleSide}),
    mattress:kit.material('Photographed pram pale mattress',0xdad5c3,{roughness:.98}),
  };
  const v=a=>new THREE.Vector3(...a);
  function item(id,name,x,z,width,depth,height,floor,extra={}){
    return kit.item({id,name,x,z,width,depth,height,bottom:floor,roomId:'backyard',category:'photo-prop',collide:false,spatialScope:'lot',...extra});
  }
  const box=(p,n,w,h,d,x,y,z,mat)=>kit.box(p,n,w,h,d,x,y,z,mat);
  const mesh=(p,n,g,mat,x=0,y=0,z=0)=>kit.mesh(p,n,g,mat,x,y,z);
  function blob(p,n,x,y,z,sx,sy,sz,mat){
    const o=mesh(p,n,new THREE.SphereGeometry(1,20,12),mat,x,y,z);o.scale.set(sx,sy,sz);return o;
  }
  function rod(p,n,a,b,r,mat,segments=10,endRadius=r){
    const start=v(a),end=v(b),delta=end.clone().sub(start);
    const o=mesh(p,n,new THREE.CylinderGeometry(endRadius,r,delta.length(),segments),mat);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function tube(p,n,points,r,mat,segments=28,closed=false){
    return mesh(p,n,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v),closed,'centripetal'),segments,r,7,closed),mat);
  }
  function torus(p,n,x,y,z,r,t,mat,axis='x',segments=48){
    const o=mesh(p,n,new THREE.TorusGeometry(r,t,8,segments),mat,x,y,z);
    if(axis==='x')o.rotation.y=Math.PI/2;if(axis==='y')o.rotation.x=-Math.PI/2;return o;
  }
  function localCollider(p,id,name,x,z,w,d,y0,y1){
    // These photo props use a uniform scale about their ground-level origin.
    // Apply that exact scale to their collision parts as well as their meshes.
    const scale=p.scale.x;x*=scale;z*=scale;w*=scale;d*=scale;y0*=scale;y1*=scale;
    const a=p.rotation.y,c=Math.cos(a),s=Math.sin(a),wx=p.position.x+x*c+z*s,wz=p.position.z-x*s+z*c;
    const hx=(Math.abs(w*c)+Math.abs(d*s))/2,hz=(Math.abs(d*c)+Math.abs(w*s))/2;
    colliders.push({name,type:'photo-prop',itemId:id,furnishingId:id,roomId:p.userData.roomId,eras:p.userData.eras,enabled:true,
      minX:wx-hx,maxX:wx+hx,minZ:wz-hz,maxZ:wz+hz,minY:p.position.y+y0,maxY:p.position.y+y1});
  }
  function wheel(p,label,x,y,z,r,width,spokes,rimMat=m.silver){
    torus(p,`${label} black tire`,x,y,z,r-width,width,m.tire);
    torus(p,`${label} light wheel rim`,x,y,z,r-width*2.12,width*.43,rimMat);
    rod(p,`${label} hub`,[x-.035,y,z],[x+.035,y,z],.021,m.silver);
    for(let i=0;i<spokes;i++){
      const a=i*Math.PI*2/spokes;
      rod(p,`${label} spoke`,[x+(i%2?.019:-.019),y,z],[x,y+Math.cos(a)*(r-width*2.1),z+Math.sin(a)*(r-width*2.1)],spokes>18?.0034:.005,rimMat,6);
    }
  }

  // IMG_0230 resolves the item hanging from the high bars as a soft carrying
  // pouch, as Jared confirms. The frame, black saddle and silver spokes are
  // visible; the pouch's unseen seams and attachment construction are inferred.
  {
    const id='photo-red-bicycle';
    const p=item(id,'Jared’s red childhood bicycle',2.35,5.15,.61,1.37,.98,yardY,{
      yaw:Math.PI/2,roomId:'front-yard',spatialScope:'lot',symbol:'bicycle',photoReference:'IMG_9964(1).jpeg',sourcePhotos:['IMG_9964(1).jpeg','IMG_0230.jpeg'],eras:[1987],motion:'cycle-red-bicycle-body',
      eraBasis:'Jared confirms that the red bicycle belongs only in the 1987 view, on the front grass east of the walkway.',
      keepColor:true,
      notes:'IMG_0230 refines the red diamond frame, high chrome bars with a padded crossbar, narrow black saddle, silver spokes and black tires. Jared confirms the red object is a carrying pouch: it has real depth, a dark top opening, sewn binding and two straps over the bar. Exact fabric shades, concealed attachment and dimensions remain estimates. Approximate 0.51 m wheel diameter; the 1987-only bicycle stands on the front grass east of the walkway at its established position.'
    });
    const r=.255,rear=[0,r,.42],front=[0,r,-.42],bottom=[0,.285,.045],seat=[0,.615,.16],head=[0,.655,-.29];
    for(const [label,w] of [['Red bicycle rear wheel',rear],['Red bicycle front wheel',front]]){
      const firstPart=p.children.length;
      wheel(p,label,0,w[1],w[2],r,.022,32);
      // Small tire lugs remain inside the ground-touching outer radius.
      for(let i=0;i<40;i++){
        const a=i*Math.PI/20,tread=box(p,`${label} shallow rubber tread`,.049,.009,.017,0,w[1]+.250*Math.cos(a),w[2]+.250*Math.sin(a),m.tire);
        tread.rotation.x=a;
      }
      for(const part of p.children.slice(firstPart))part.userData.motion=w===front?'cycle-red-bicycle-front-wheel':'cycle-red-bicycle-rear-wheel';
    }
    for(const [a,b] of [[bottom,seat],[seat,head],[head,bottom]])rod(p,'Red bicycle main frame tube',a,b,.022,m.red,12);
    rod(p,'Red bicycle steering head',[0,.585,-.315],[0,.70,-.27],.027,m.red,12);
    for(const s of [-1,1]){
      tube(p,'Red bicycle curved fork',[[s*.045,.618,-.30],[s*.048,.42,-.35],[s*.045,.255,-.42]],.014,m.red,18);
      rod(p,'Red bicycle rear seat stay',[s*.045,.255,.42],[s*.033,.603,.16],.012,m.red);
      rod(p,'Red bicycle rear chain stay',[s*.045,.255,.42],[s*.045,.285,.045],.013,m.red);
      for(const z of [-.42,.42])blob(p,'Red bicycle axle cap',s*.052,r,z,.018,.018,.018,m.silver);
    }
    rod(p,'Red bicycle seat post',[0,.59,.16],[0,.705,.16],.015,m.silver);
    const saddleShape=new THREE.Shape();saddleShape.moveTo(0,-.145);
    saddleShape.bezierCurveTo(-.033,-.145,-.034,-.105,-.038,-.061);
    saddleShape.bezierCurveTo(-.047,-.006,-.102,.015,-.102,.073);
    saddleShape.bezierCurveTo(-.102,.132,.102,.132,.102,.073);
    saddleShape.bezierCurveTo(.102,.015,.047,-.006,.038,-.061);
    saddleShape.bezierCurveTo(.034,-.105,.033,-.145,0,-.145);saddleShape.closePath();
    const saddle=mesh(p,'Red bicycle tapered black saddle',new THREE.ExtrudeGeometry(saddleShape,{depth:.030,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:14}),m.tire,0,.752,.17);saddle.rotation.x=Math.PI/2;
    for(const x of [-.034,.034])tube(p,'Red bicycle saddle support rail',[[x,.702,.080],[x,.695,.17],[x,.711,.253]],.0045,m.silver,15);
    rod(p,'Red bicycle chrome handlebar stem',[0,.665,-.28],[0,.829,-.29],.016,m.silver);
    tube(p,'Red bicycle high chrome handlebars',[[-.275,.921,-.17],[-.244,.925,-.27],[-.177,.855,-.32],[0,.842,-.335],[.177,.855,-.32],[.244,.925,-.27],[.275,.921,-.17]],.014,m.silver,36);
    rod(p,'Red bicycle handlebar crossbar',[-.204,.890,-.303],[.204,.890,-.303],.009,m.silver);
    rod(p,'Red bicycle orange-red crossbar pad',[-.151,.890,-.303],[.151,.890,-.303],.023,m.pouch,16);
    for(const x of [-.112,.112])torus(p,'Crossbar pad dark retaining band',x,.890,-.303,.024,.003,m.pouchStrap,'x',20);
    for(const s of [-1,1]){
      rod(p,'Red bicycle dark hand grip',[s*.247,.924,-.263],[s*.277,.921,-.163],.022,m.tire);
      rod(p,'Red bicycle brake lever',[s*.233,.906,-.248],[s*.211,.892,-.166],.007,m.silver,8);
    }
    // A softly bowed, rounded fabric bag replaces the former flat panel.
    // Its forward face is toward -Z, with an opening visible from above.
    const pouchShape=new THREE.Shape();pouchShape.moveTo(-.121,.125);pouchShape.quadraticCurveTo(0,.133,.121,.125);
    pouchShape.bezierCurveTo(.142,.090,.145,-.080,.114,-.113);
    pouchShape.quadraticCurveTo(0,-.139,-.114,-.113);pouchShape.bezierCurveTo(-.145,-.080,-.142,.090,-.121,.125);pouchShape.closePath();
    const pouchSwell=(x,y)=>Math.max(0,1-(x/.15)**2)*Math.max(0,1-(y/.145)**2);
    for(const frontFace of [true,false]){
      const geometry=new THREE.ShapeGeometry(pouchShape,20),positions=geometry.attributes.position;
      for(let i=0;i<positions.count;i++)positions.setZ(i,frontFace?-.014*pouchSwell(positions.getX(i),positions.getY(i)):.090);
      geometry.computeVertexNormals();mesh(p,frontFace?'Red bicycle soft pouch bowed front':'Red bicycle soft pouch back',geometry,m.pouch,0,.748,-.474);
    }
    const outline=pouchShape.getPoints(20),pouchSides=[];
    for(let i=0;i<outline.length-1;i++){
      const a=outline[i],b=outline[i+1];
      if(a.y>.124&&b.y>.124)continue; // The mouth is genuinely open above the bag.
      const af=[a.x,a.y,-.014*pouchSwell(a.x,a.y)],ab=[a.x,a.y,.090],bf=[b.x,b.y,-.014*pouchSwell(b.x,b.y)],bb=[b.x,b.y,.090];
      pouchSides.push(...af,...ab,...bf,...ab,...bb,...bf);
    }
    const sideGeometry=new THREE.BufferGeometry();sideGeometry.setAttribute('position',new THREE.Float32BufferAttribute(pouchSides,3));sideGeometry.computeVertexNormals();
    mesh(p,'Red bicycle pouch soft sides and closed bottom',sideGeometry,m.pouch,0,.748,-.474);
    tube(p,'Pouch sewn tan front edge',[[0,.873,-.486],[-.118,.866,-.486],[-.135,.812,-.488],[-.132,.677,-.487],[-.108,.632,-.485],[0,.616,-.485],[.108,.632,-.485],[.132,.677,-.487],[.135,.812,-.488],[.118,.866,-.486],[0,.873,-.486]],.0035,m.pouchEdge,72,true);
    box(p,'Dark bottom lining inside open bicycle pouch',.195,.003,.068,0,.634,-.430,m.pouchStrap);
    for(const z of [-.478,-.384])tube(p,'Pouch softly rolled opening hem',[[-.121,.873,z],[0,.878,z],[.121,.873,z]],.005,m.pouchEdge,24);
    // Flat ribbons run over the handlebar and continue down the bag front.
    function pouchStrap(x){
      const path=new THREE.CatmullRomCurve3([[x,.665,-.493],[x,.810,-.497],[x,.872,-.469],[x,.924,-.323],[x,.919,-.279],[x,.874,-.282],[x,.843,-.381]].map(v));
      const positions=[],indices=[];
      for(let i=0;i<=36;i++){
        const q=path.getPoint(i/36);positions.push(q.x-.011,q.y,q.z,q.x+.011,q.y,q.z);
        if(i){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
      }
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
      mesh(p,'Pouch woven strap over handlebar',geometry,m.pouchStrap);
      for(const y of [.685,.835])box(p,'Pouch strap tan reinforcement stitch',.018,.002,.002,x,y,-.499,m.pouchEdge);
    }
    for(const x of [-.075,.075])pouchStrap(x);
    // The light unmarked patch is visible in the still, but its print is unreadable.
    const patch=box(p,'Pouch small unmarked pale fabric patch',.067,.041,.003,0,.785,-.499,m.cream);patch.rotation.z=-.075;
    tube(p,'Red bicycle brake cable',[[.205,.906,-.246],[.177,.773,-.481],[.168,.640,-.478],[.09,.569,-.435],[.015,.559,-.425]],.0033,m.dark,30);
    // The cable terminates at a small caliper that is physically attached to
    // both fork blades, with pads meeting the upper portion of the front rim.
    rod(p,'Red bicycle fork brake bridge',[-.048,.545,-.318],[.048,.545,-.318],.008,m.silver,9);
    rod(p,'Red bicycle brake mounting bolt',[0,.545,-.318],[0,.548,-.425],.007,m.silver,9);
    rod(p,'Red bicycle brake cable ferrule',[.015,.549,-.425],[.015,.570,-.425],.0065,m.silver,9);
    for(const s of [-1,1]){
      tube(p,'Red bicycle front brake caliper',[[s*.012,.552,-.425],[s*.061,.530,-.425],[s*.050,.487,-.425],[s*.027,.467,-.425]],.007,m.silver,16);
      box(p,'Red bicycle front brake pad',.014,.022,.047,s*.025,.467,-.425,m.tire);
    }
    torus(p,'Red bicycle chainring',.047,.285,.045,.078,.010,m.silver);
    torus(p,'Red bicycle rear sprocket',.047,.255,.42,.031,.006,m.steel);
    tube(p,'Red bicycle chain upper',[[.054,.359,.045],[.054,.327,.22],[.054,.285,.42]],.0045,m.dark,15);
    tube(p,'Red bicycle chain lower',[[.054,.210,.045],[.054,.212,.22],[.054,.226,.42]],.0045,m.dark,15);
    for(const s of [-1,1]){
      rod(p,'Red bicycle crank arm',[s*.054,.285,.045],[s*.076,.285+s*.061,.045+s*.071],.010,m.silver);
      box(p,'Red bicycle rubber pedal',.11,.029,.065,s*.126,.285+s*.061,.045+s*.071,m.tire);
      box(p,'Red bicycle pedal reflector',.075,.013,.004,s*.126,.285+s*.061,.080+s*.071,m.cream);
    }
    tube(p,'Red bicycle kickstand',[[-.052,.285,.065],[-.105,.16,.11],[-.205,.010,.18]],.010,m.dark,16).userData.motion='cycle-red-bicycle-kickstand';
    torus(p,'Red bicycle rear reflector seat-post clamp',0,.663,.16,.018,.004,m.silver,'y',20);
    rod(p,'Red bicycle rear reflector silver stalk',[0,.663,.16],[0,.603,.295],.006,m.silver,9);
    box(p,'Red bicycle rear reflector bracket',.065,.035,.018,0,.603,.30,m.silver);
    box(p,'Red bicycle red rear reflector',.052,.024,.010,0,.603,.314,m.redDark);
    localCollider(p,id,'Red bicycle rear wheel',0,.42,.065,.51,0,.51);
    localCollider(p,id,'Red bicycle front wheel',0,-.42,.065,.51,0,.51);
    localCollider(p,id,'Red bicycle frame and saddle',0,.045,.22,.79,.24,.77);
    localCollider(p,id,'Red bicycle handlebar',0,-.255,.61,.23,.80,.96);
    localCollider(p,id,'Red bicycle soft handlebar carrying pouch',0,-.434,.30,.15,.60,.89);
    localCollider(p,id,'Red bicycle kickstand',-.139,.13,.145,.14,.01,.28);
  }

  // White spring horse: rounded molded body, raised forelegs, detailed head,
  // cream saddle and four real coil springs within a silver tubular frame.
  {
    const id='photo-spring-horse';
    const scale=.76;
    // Face due west across the center of the lawn. Measure the two-foot
    // gap from the back foot of the frame, not from its midpoint.
    const eastEdge=site.lot.x1-.61-.687*scale;
    const p=item(id,'White spring rocking horse',eastEdge,-22.35,1.02*scale,1.56*scale,1.43*scale,yardY,{
      yaw:Math.PI/2,symbol:'spring-horse',photoReference:'IMG_9959.jpeg',modelScale:scale,eras:[1981],eraBasis:'1981-only placement requested by Jared.',
      notes:'White molded horse, dark hooves, cream decorative saddle, red handgrips and silver spring frame follow the photograph. Approximately 1.08 m tall and 1.05 m long including frame; the rear frame is about two feet from the east fence.'
    });
    p.scale.setScalar(scale);
    // Two rounded A-shaped end frames support the four springs. Red lower
    // cross rails and black foot sleeves are visible in the reference photo.
    for(const z of [-.61,.61]){
      tube(p,'Spring horse silver end frame',[[-.47,.030,z],[-.435,.30,z],[-.365,.77,z],[-.315,.833,z],[.315,.833,z],[.365,.77,z],[.435,.30,z],[.47,.030,z]],.019,m.silver,34);
      rod(p,'Spring horse red lower cross rail',[-.463,.075,z],[.463,.075,z],.020,m.redDark);
      for(const x of [-.47,.47])rod(p,'Spring horse black frame foot',[x,.022,z-.055],[x,.022,z+.055],.022,m.tire,10);
    }
    for(const s of [-1,1]){
      rod(p,'Spring horse side stabilizer',[s*.46,.08,-.61],[s*.46,.08,.61],.014,m.steel);
      for(const z of [-.34,.34]){
        const a=v([s*.215,.75,z]),b=v([s*.365,.809,z<0?-.61:.61]),dir=b.clone().sub(a).normalize();
        const u=new THREE.Vector3(0,1,0).cross(dir).normalize(),w=dir.clone().cross(u).normalize(),points=[];
        for(let i=0;i<=96;i++){
          const t=i/96,angle=t*Math.PI*2*9,center=a.clone().lerp(b,t),r=.025*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.03)/.94)))*.38+.017;
          const q=center.addScaledVector(u,Math.cos(angle)*r).addScaledVector(w,Math.sin(angle)*r);points.push(q.toArray());
        }
        tube(p,'Spring horse visible metal coil',points,.0058,m.steel,100);
        torus(p,'Spring horse attachment eye',s*.211,.75,z,.021,.006,m.silver,'z',18);
      }
    }
    blob(p,'Spring horse rounded molded torso',0,.785,.055,.215,.228,.379,m.horse);
    blob(p,'Spring horse rounded chest',0,.876,-.231,.183,.218,.197,m.horse);
    blob(p,'Spring horse rear quarters',0,.779,.294,.207,.206,.185,m.horse);
    // A custom changing-section neck joins the torso to the head without the
    // straight tube or disconnected ball shape of a placeholder animal.
    const rings=[
      [.856,-.23,.151,.155],[.924,-.238,.151,.151],[1.008,-.265,.134,.145],
      [1.085,-.312,.111,.126],[1.155,-.355,.089,.104],[1.202,-.398,.078,.086]
    ];
    const pos=[],uv=[],ix=[],sides=24;
    for(let j=0;j<rings.length;j++){
      const [cy,cz,rx,ry]=rings[j],a=rings[Math.max(0,j-1)],b=rings[Math.min(rings.length-1,j+1)],dy=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dy,dz);
      for(let k=0;k<=sides;k++){
        const angle=k*Math.PI*2/sides;pos.push(Math.cos(angle)*rx,cy+Math.sin(angle)*ry*(-dz/length),cz+Math.sin(angle)*ry*(dy/length));uv.push(k/sides,j/(rings.length-1));
      }
      if(j)for(let k=0;k<sides;k++){const q=j*(sides+1)+k,o=q-sides-1;ix.push(o,q,o+1,q,q+1,o+1);}
    }
    for(const j of [0,rings.length-1]){
      const center=pos.length/3;pos.push(0,rings[j][0],rings[j][1]);uv.push(.5,.5);
      for(let k=0;k<sides;k++){const q=j*(sides+1)+k;j?ix.push(center,q,q+1):ix.push(center,q+1,q);}
    }
    const neck=new THREE.BufferGeometry();neck.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));neck.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));neck.setIndex(ix);neck.computeVertexNormals();mesh(p,'Spring horse shaped arched neck',neck,m.horse);
    const head=blob(p,'Spring horse long head',0,1.207,-.447,.099,.131,.162,m.horse);head.rotation.x=-.31;
    blob(p,'Spring horse projecting muzzle',0,1.123,-.575,.083,.072,.101,m.horse);
    blob(p,'Spring horse lower jaw',0,1.123,-.482,.074,.090,.084,m.horse);
    for(const s of [-1,1]){
      const ear=blob(p,'Spring horse pointed upright ear',s*.063,1.328,-.397,.029,.087,.039,m.horse);ear.rotation.z=s*.19;ear.rotation.x=-.14;
      const inner=blob(p,'Spring horse ear inset',s*.065,1.331,-.423,.015,.055,.006,m.mane);inner.rotation.z=s*.19;
      blob(p,'Spring horse painted eye',s*.096,1.240,-.470,.009,.014,.019,m.eye);
      blob(p,'Spring horse eye glint',s*.102,1.245,-.479,.004,.004,.005,m.cream);
      blob(p,'Spring horse nostril',s*.067,1.139,-.635,.006,.012,.016,m.hoof);
      tube(p,'Spring horse cheek bridle',[[s*.091,1.275,-.432],[s*.10,1.206,-.49],[s*.08,1.104,-.588]],.006,m.saddleLine,16);
    }
    tube(p,'Spring horse muzzle bridle',[[-.076,1.146,-.614],[0,1.18,-.650],[.076,1.146,-.614],[.070,1.092,-.605],[0,1.082,-.628],[-.070,1.092,-.605]],.006,m.saddleLine,26,true);
    rod(p,'Spring horse handgrip bar',[-.224,1.222,-.427],[.224,1.222,-.427],.015,m.silver);
    for(const s of [-1,1])rod(p,'Spring horse red hand grip',[s*.123,1.222,-.427],[s*.231,1.222,-.427],.024,m.redDark,12);
    // The molded mane consists of flowing ivory ridges along the back of neck.
    for(let i=-2;i<=2;i++){
      const x=i*.020;
      tube(p,'Spring horse flowing molded mane',[[x,1.306,-.372],[x+.006,1.236,-.291],[x-.009,1.150,-.228],[x+.007,1.063,-.145],[x,1.004,-.137]],.018,m.mane,28);
    }
    // Distinct bent legs preserve the rearing silhouette in the photograph.
    for(const s of [-1,1]){
      const near=s<0,hip=[s*.148,.764,.269],hock=[s*.168,.497,.414],ankle=[s*.158,.323,.191],foot=[s*.16,.261,.275];
      rod(p,'Spring horse rear thigh',hip,hock,.090,m.horse,14,.055);
      blob(p,'Spring horse rear knee',...hock,.058,.064,.065,m.horse);
      rod(p,'Spring horse folded rear shin',hock,ankle,.047,m.horse,12,.033);
      rod(p,'Spring horse rear fetlock',ankle,foot,.034,m.horse,12,.039);
      const hoof=blob(p,'Spring horse dark rear hoof',s*.16,.253,.291,.052,.043,.071,m.hoof);hoof.rotation.x=-.18;
      const shoulder=[s*.139,.859,-.246],knee=[s*.159,near?.722:.808,near?-.493:-.478],fetlock=[s*.159,near?.530:.591,near?-.543:-.611];
      rod(p,'Spring horse raised front upper leg',shoulder,knee,.065,m.horse,14,.049);
      blob(p,'Spring horse front knee',...knee,.048,.055,.052,m.horse);
      rod(p,'Spring horse bent front shin',knee,fetlock,.037,m.horse,12,.026);
      blob(p,'Spring horse dark front hoof',fetlock[0],fetlock[1]-.017,fetlock[2]-.026,.044,.047,.059,m.hoof);
    }
    for(let i=-2;i<=2;i++){
      const x=i*.023;
      tube(p,'Spring horse flowing tail',[[x,.833,.403],[x+.010,.744,.501],[x-.010,.570,.553],[x+.012,.389,.530],[x,.285,.565]],.025,m.mane,30);
      tube(p,'Spring horse tail tip',[[x,.348,.545],[x+.008,.289,.563],[x-.006,.256,.579]],.020,m.hoof,12);
    }
    // A pale saddle, skirt, embossed border and medallion echo the toy molding.
    const saddle=blob(p,'Spring horse cream saddle seat',0,1.004,.065,.156,.038,.196,m.saddle);saddle.rotation.x=.05;
    for(const z of [-.113,.235])blob(p,'Spring horse raised saddle edge',0,1.022,z,.155,.041,.031,m.saddle);
    for(const s of [-1,1]){
      const skirt=new THREE.Shape();skirt.moveTo(-.16,.960);skirt.lineTo(.235,.948);skirt.lineTo(.213,.755);skirt.quadraticCurveTo(.04,.690,-.13,.786);skirt.closePath();
      const sk=mesh(p,'Spring horse decorative saddle skirt',new THREE.ExtrudeGeometry(skirt,{depth:.014,bevelEnabled:true,bevelSize:.008,bevelThickness:.005,bevelSegments:2}),m.saddle,s>0?.217:-.231,0,0);sk.rotation.y=Math.PI/2;
      tube(p,'Spring horse saddle skirt piping',[[s*.240,.952,.160],[s*.240,.942,-.235],[s*.240,.765,-.213],[s*.240,.735,-.045],[s*.240,.790,.13],[s*.240,.952,.160]],.006,m.saddleLine,26);
      torus(p,'Spring horse saddle medallion',s*.247,.835,-.055,.041,.007,m.saddleLine,'x',22);
      for(let k=0;k<6;k++){const a=k*Math.PI/3;blob(p,'Spring horse saddle rosette',s*.253,.835+Math.cos(a)*.023,-.055+Math.sin(a)*.023,.006,.009,.009,m.mane);}
    }
    localCollider(p,id,'Spring horse west frame',-.435,0,.11,1.43,.01,.86);
    localCollider(p,id,'Spring horse east frame',.435,0,.11,1.43,.01,.86);
    localCollider(p,id,'Spring horse north end frame',0,-.61,.97,.11,.02,.86);
    localCollider(p,id,'Spring horse south end frame',0,.61,.97,.11,.02,.86);
    localCollider(p,id,'Spring horse body and raised head',0,-.025,.47,1.35,.23,1.42);
  }

  // The baby carriage is a separate object in the hammock photograph: a deep
  // navy bassinet, curved cream decoration, folding hood and large spoked wheels.
  {
    const id='photo-baby-carriage';
    const scale=.87;
    const p=item(id,'Navy and cream baby carriage',-3.48,-20.62,.84*scale,1.68*scale,1.39*scale,yardY,{
      symbol:'pram',yaw:Math.PI,photoReference:'IMG_9952.jpeg',modelScale:scale,eras:[1981],eraBasis:'1981-only placement requested by Jared; the source album photograph is labeled March 1982.',
      notes:'Dark navy/cream body, curved side decoration, high hood, large pale spokes and thin tires follow the March 1982 photograph. Approximately 1.19 m tall, 1.29 m long including handle and 0.69 m wide. IMG_0103 places it by the garage corner on the near side of the pedestrian door. The exact clearance is inferred.'
    });
    p.scale.setScalar(scale);
    const radius=.248;
    for(const x of [-.363,.363])for(const z of [-.407,.407]){
      wheel(p,'Baby carriage large spoked wheel',x,radius,z,radius,.018,18,m.cream);
      torus(p,'Baby carriage fine rim stripe',x,radius,z,.238,.004,m.cream);
    }
    for(const z of [-.407,.407])rod(p,'Baby carriage transverse axle',[-.383,.248,z],[.383,.248,z],.014,m.dark);
    for(const s of [-1,1]){
      tube(p,'Baby carriage curved underframe',[[s*.30,.248,-.407],[s*.265,.41,-.33],[s*.244,.473,0],[s*.265,.41,.33],[s*.30,.248,.407]],.016,m.dark,24);
      tube(p,'Baby carriage bowed spring',[[s*.27,.28,-.39],[s*.255,.222,-.14],[s*.25,.233,.15],[s*.27,.30,.40]],.010,m.steel,24);
      rod(p,'Baby carriage body suspension',[s*.252,.36,-.24],[s*.27,.591,.23],.013,m.dark);
      rod(p,'Baby carriage crossed suspension',[s*.252,.36,.24],[s*.27,.591,-.23],.013,m.dark);
    }
    // Rounded rectangle bassinet loft, open at the top, with a lighter lining.
    function roundedRing(rx,rz,corner,y){
      const out=[];
      for(let quadrant=0;quadrant<4;quadrant++){
        const a0=quadrant*Math.PI/2,xc=(quadrant===0||quadrant===3?1:-1)*(rx-corner),zc=(quadrant<2?1:-1)*(rz-corner);
        for(let i=0;i<12;i++){const a=a0+i*Math.PI/24;out.push([xc+Math.cos(a)*corner,y,zc+Math.sin(a)*corner]);}
      }
      return out;
    }
    function basin(name,levels,mat,closeBottom=true){
      const positions=[],uvs=[],indices=[],n=48;
      for(let j=0;j<levels.length;j++){
        const [rx,rz,c,y]=levels[j],ring=roundedRing(rx,rz,c,y);
        for(let i=0;i<n;i++){positions.push(...ring[i]);uvs.push(i/n,j/(levels.length-1));}
        if(j)for(let i=0;i<n;i++){const next=(i+1)%n,a=(j-1)*n+i,b=j*n+i,c=(j-1)*n+next,d=j*n+next;indices.push(a,b,c,b,d,c);}
      }
      if(closeBottom){const center=positions.length/3;positions.push(0,levels[0][3],0);uvs.push(.5,.5);for(let i=0;i<n;i++)indices.push(center,(i+1)%n,i);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();mesh(p,name,g,mat);
    }
    basin('Baby carriage rounded navy bassinet',[[.225,.425,.10,.515],[.275,.505,.12,.585],[.313,.552,.13,.803],[.310,.551,.13,.904]],m.navy);
    basin('Baby carriage cream inner bassinet',[[.220,.419,.10,.550],[.264,.496,.12,.610],[.294,.533,.12,.895]],m.lining);
    tube(p,'Baby carriage cream rolled top rim',roundedRing(.314,.555,.133,.912),.014,m.cream,100,true);
    box(p,'Baby carriage mattress',.48,.063,.87,0,.765,-.015,m.mattress);
    for(const s of [-1,1]){
      // Cream sweeping upper edge and scalloped lower panel are strong visual
      // cues in the photograph, modeled as real shaped pieces on both sides.
      const panel=new THREE.Shape();panel.moveTo(-.46,.842);panel.bezierCurveTo(-.31,.907,-.18,.813,-.03,.800);panel.bezierCurveTo(.13,.774,.32,.825,.47,.897);panel.lineTo(.454,.652);panel.bezierCurveTo(.360,.685,.343,.551,.267,.627);panel.bezierCurveTo(.173,.691,.157,.541,.072,.609);panel.bezierCurveTo(-.023,.677,-.064,.556,-.139,.624);panel.bezierCurveTo(-.24,.706,-.329,.625,-.423,.687);panel.closePath();
      const decoration=mesh(p,'Baby carriage cream scalloped side panel',new THREE.ExtrudeGeometry(panel,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:2,curveSegments:16}),m.cream,s*.313,0,0);decoration.rotation.y=Math.PI/2;
      tube(p,'Baby carriage cream upper side sweep',[[s*.327,.842,.46],[s*.329,.875,.28],[s*.329,.812,.04],[s*.329,.820,-.27],[s*.327,.897,-.47]],.011,m.cream,28);
    }
    // Quarter-cylinder canopy with an open front, actual cream inner surface,
    // fan-shaped side cheeks, fine piping and folding-frame pivots.
    const hoodAngle=2.10,hoodBase=.925,hoodCenter=.155,hoodY=.425,hoodZ=.397,halfWidth=.320;
    function hoodSurface(name,mat,offset=0){
      const positions=[],uvs=[],indices=[],rows=24,cols=16;
      for(let j=0;j<=rows;j++){
        const a=j/rows*hoodAngle;
        for(let i=0;i<=cols;i++){
          const u=i/cols,x=(u-.5)*2*(halfWidth-offset),bulge=.024*Math.sin(Math.PI*u);
          positions.push(x,hoodBase+(hoodY-offset+bulge)*Math.sin(a),hoodCenter+(hoodZ-offset)*Math.cos(a));uvs.push(u,j/rows);
          if(i&&j){const q=j*(cols+1)+i,o=q-cols-1;indices.push(o-1,q-1,o,o,q-1,q);}
        }
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();mesh(p,name,g,mat);
    }
    hoodSurface('Baby carriage navy folding hood',m.hood);
    hoodSurface('Baby carriage visible cream hood lining',m.lining,.008);
    for(const s of [-1,1]){
      const side=new THREE.Shape();side.moveTo(hoodCenter,hoodBase);
      for(let j=0;j<=32;j++){const a=j/32*hoodAngle;side.lineTo(hoodCenter+hoodZ*Math.cos(a),hoodBase+hoodY*Math.sin(a));}side.closePath();
      const cheek=mesh(p,'Baby carriage navy canopy side',new THREE.ShapeGeometry(side,32),m.hood,s*halfWidth,0,0);cheek.rotation.y=Math.PI/2;
      // Side geometry is expressed in longitudinal z, so its orientation mirrors
      // the equivalent top surface's profile through the local rotation.
      cheek.scale.x=-1;
      const edge=[];for(let j=0;j<=24;j++){const a=j/24*hoodAngle;edge.push([s*(halfWidth+.006),hoodBase+hoodY*Math.sin(a),hoodCenter+hoodZ*Math.cos(a)]);}tube(p,'Baby carriage cream hood side piping',edge,.010,m.cream,30);
      blob(p,'Baby carriage folding hood pivot',s*.330,hoodBase,hoodCenter,.017,.025,.025,m.silver);
      for(const a of [.45,.9,1.35,1.8])rod(p,'Baby carriage canopy side rib',[s*.325,hoodBase,hoodCenter],[s*.325,hoodBase+(hoodY-.01)*Math.sin(a),hoodCenter+(hoodZ-.01)*Math.cos(a)],.004,m.cream,7);
    }
    const hoodFront=[];
    for(let i=0;i<=16;i++){const u=i/16;hoodFront.push([(u-.5)*2*halfWidth,hoodBase+(hoodY+.024*Math.sin(Math.PI*u))*Math.sin(hoodAngle),hoodCenter+hoodZ*Math.cos(hoodAngle)]);}tube(p,'Baby carriage pale hood opening lip',hoodFront,.013,m.cream,24);
    for(const s of [-1,1])tube(p,'Baby carriage rising push handle',[[s*.27,.43,.40],[s*.29,.73,.69],[s*.30,1.045,.805],[s*.30,1.09,.78]],.015,m.dark,22);
    tube(p,'Baby carriage curved cross handle',[[-.30,1.09,.78],[-.265,1.113,.80],[0,1.12,.81],[.265,1.113,.80],[.30,1.09,.78]],.019,m.dark,24);
    rod(p,'Baby carriage lower parcel rail',[-.245,.36,-.24],[.245,.36,-.24],.011,m.dark);
    localCollider(p,id,'Baby carriage body and hood',0,.015,.66,1.13,.50,1.39);
    for(const x of [-.363,.363])for(const z of [-.407,.407])localCollider(p,id,'Baby carriage wheel',x,z,.065,.496,0,.496);
    localCollider(p,id,'Baby carriage push handle',0,.77,.65,.13,.43,1.14);
  }

  // Mom's bicycle now rests inside the garage. This collection uses a zero
  // floor origin, so the helper supplies the garage's absolute support Y.
  const mothersBicycle=addMothersBicycle(THREE,kit,site,localCollider,{kitFloorY:0});
  const yardToys=addYardToys(THREE,kit,site,localCollider);
  const result=kit.finish();
  const rideables=[prepareCycleModel(THREE,{source:result,id:'photo-red-bicycle',colliders,kind:'bicycle',wheelbase:.84,
    wheels:[
      {name:'Red bicycle front wheel rotation',motion:'cycle-red-bicycle-front-wheel',center:[0,.255,-.42],radius:.255},
      {name:'Red bicycle rear wheel rotation',motion:'cycle-red-bicycle-rear-wheel',center:[0,.255,.42],radius:.255}
    ],foldingParts:[{name:'Red bicycle folding kickstand',motion:'cycle-red-bicycle-kickstand',center:[-.052,.285,.065],axis:'x',ridingAngle:-1.17}]
  })];
  // The family's red bike keeps its authored paint on the front lawn. Tag the
  // finished batches because the furnishing kit replaces the original groups.
  // Its 1987-only batches are separate from the other 1981 photograph objects.
  result.group.traverse(batch=>{if(batch.isMesh&&batch.userData.furnishingIds?.includes('photo-red-bicycle'))batch.userData.keepColor=true;});
  Object.assign(result.items.find(item=>item.id===mothersBicycle.id),mothersBicycle.measurements);
  for(const details of yardToys)Object.assign(result.items.find(item=>item.id===details.id),details);
  let visible=true;
  function applyColliderEra(){for(const collider of colliders)collider.enabled=visible&&collider.eras.includes(result.getEra());}
  function setEra(year){result.setEra(year);applyColliderEra();return result.getEra();}
  function setVisible(on){visible=Boolean(on);result.setVisible(visible);applyColliderEra();}
  applyColliderEra();
  result.group.userData.note='3D reconstructions of the photographed bicycles, spring horse, baby carriage, red plastic bat and Radio Flyer wagon, plus Jared’s requested white plastic ball. Dimensions and exact placement are estimated; no people or uploaded photo pixels are included. The wagon uses official vector logo outlines.';
  return {...result,colliders,rideables,setEra,setVisible,notes:[
    'The red bicycle starts on the front lawn east of the walkway in 1987 and can be ridden by the child. Its existing geometry, rolling wheels and collision parts move together; it stays where the rider parks it. IMG_0230 refines its black saddle, silver spokes, tire treads and padded crossbar. Jared identifies the handlebar object as a fabric carrying pouch; its bowed panels, open top, bound edges and suspension straps replace the earlier mistaken flat shield. Bag construction and exact dimensions are inferred.',
    'The spring horse and baby carriage are separate backyard objects, matching their separate photographs.',
    mothersBicycle.notes,
    'The big red bat and white plastic ball lie together on the backyard grass in 1987. A red Radio Flyer wagon with pale wheels and readable white logos stands in the front yard west of the walkway. Their 1987 assignment and precise resting positions are inferred from the new patio request.',
    'The carriage, spring horse and Mom’s green bicycle appear only in 1981. Jared confirms the red bicycle only in 1987. Their existing mesh and collision parts switch together without rebuilding.',
    'Equipment dimensions, unphotographed surfaces and resting positions remain inferred. Photo references are documented by filename only.'
  ]};
}
