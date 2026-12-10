/* Original procedural WWII Willys MB-style Jeep for Jared's childhood home.
 * Local metres: X across body, Y up from ground, front points toward -Z.
 * The overhead gun is a fixed decorative game mesh, without firing behavior.
 * Dimensions and silhouettes are reference-led approximations, not a scan.
 */
export function buildJeep(THREE) {
  const work=new THREE.Group();work.name='WWII army Jeep';
  const material=(name,color,roughness=.8,metalness=.15,extra={})=>{
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});m.name=name;return m;
  };
  const olive=material('Jeep olive drab steel',0x586147,.76,.22);
  const oliveEdge=material('Jeep exposed olive edges',0x6b7254,.73,.25);
  const recess=material('Jeep panel recess',0x283326,.92,.1);
  const steel=material('Jeep undercarriage',0x31382e,.82,.42);
  const rubber=material('Jeep black rubber',0x242521,.98,0);
  const canvas=material('Jeep faded canvas seats',0x747957,.99,0);
  const seam=material('Jeep canvas seams',0x858965,.95,0);
  const gunmetal=material('Jeep decorative gun dark steel',0x39413a,.62,.52);
  const white=material('Jeep painted stars',0xe0dfc9,.9,0);
  const silver=material('Jeep instrument and mirror metal',0x959c8f,.32,.65);
  const black=material('Jeep black instruments',0x151c17,.65,.18);
  const red=material('Jeep rear lamp lenses',0x7c2920,.35,.05);
  const lamp=material('Jeep headlamp glass',0xd1cbae,.24,.12,{emissive:0x4d4732,emissiveIntensity:.06});
  const glass=material('Jeep windshield glass',0x9eb5af,.14,.1,{transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide});

  function mesh(name,geometry,mat,parent=work,cast=true){const o=new THREE.Mesh(geometry,mat);o.name=name;o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;}
  function box(name,x,y,z,w,h,d,mat,parent=work){const o=mesh(name,new THREE.BoxGeometry(w,h,d),mat,parent);o.position.set(x,y,z);return o;}
  function sphere(name,x,y,z,r,mat){const o=mesh(name,new THREE.SphereGeometry(r,10,6),mat);o.position.set(x,y,z);return o;}
  function cylinder(name,a,b,r,mat,segments=14,r2=r){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=mesh(name,new THREE.CylinderGeometry(r2,r,delta.length(),segments),mat);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function beam(name,a,b,w,d,mat){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=box(name,0,0,0,w,delta.length(),d,mat);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function face(name,points,mat){
    const vertices=[],uvs=[];
    for(let i=1;i<points.length-1;i++)for(const j of [0,i,i+1]){vertices.push(...points[j]);uvs.push(points[j][0],points[j][1]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeVertexNormals();return mesh(name,g,mat);
  }
  function sidePanel(name,x,outline,mat,depth=.035){
    const shape=new THREE.Shape();outline.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,steps:1,curveSegments:1});g.rotateY(-Math.PI/2);g.translate(x+depth/2,0,0);return mesh(name,g,mat);
  }
  function torus(name,x,y,z,r,tube,mat,axis='x',radial=8,tubular=28){
    const o=mesh(name,new THREE.TorusGeometry(r,tube,radial,tubular),mat);o.position.set(x,y,z);if(axis==='x')o.rotation.y=Math.PI/2;else if(axis==='y')o.rotation.x=Math.PI/2;return o;
  }
  function star(name,size,mat){
    const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?size*.42:size,x=Math.sin(a)*r,y=Math.cos(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();return mesh(name,new THREE.ShapeGeometry(shape),mat);
  }

  // Exposed ladder frame, axle housings, and leaf-spring silhouettes.
  for(const x of [-.42,.42])box('ladder frame rail',x,.31,0,.08,.13,2.88,steel);
  for(const z of [-1.02,-.22,.63,1.24])box('frame cross member',0,.30,z,.98,.09,.08,steel);
  for(const z of [-1.016,1.016]){
    cylinder('axle tube',[-.66,.355,z],[.66,.355,z],.045,steel);
    sphere('differential housing',0,.35,z,.105,steel);
    for(const x of [-.41,.41])for(let layer=0;layer<3;layer++)box('leaf spring',x,.278-layer*.016,z,.045,.018,.65-layer*.10,steel);
  }
  cylinder('driveshaft',[0,.29,-.92],[0,.29,.97],.035,steel);
  cylinder('exhaust pipe',[.33,.22,-.37],[.33,.22,1.30],.025,steel);
  box('exhaust silencer',.33,.23,.61,.14,.13,.40,steel);

  // All five wheels use the same tire, rim, hub, and nondirectional block tread.
  function wheel(name,x,y,z,axis='x'){
    const parent=new THREE.Group();parent.name=name;parent.position.set(x,y,z);if(axis==='z')parent.rotation.y=Math.PI/2;work.add(parent);
    const add=(n,g,m)=>mesh(name+' '+n,g,m,parent);
    const tire=add('tire carcass',new THREE.CylinderGeometry(.344,.344,.20,28),rubber);tire.rotation.z=Math.PI/2;
    for(const side of [-1,1]){
      const sidewall=add('rounded shoulder',new THREE.TorusGeometry(.290,.054,5,28),rubber);sidewall.rotation.y=Math.PI/2;sidewall.position.x=side*.070;
      const rim=add('olive combat wheel',new THREE.CylinderGeometry(.207,.207,.025,24),olive);rim.rotation.z=Math.PI/2;rim.position.x=side*.109;
      const lip=add('rim lip',new THREE.TorusGeometry(.192,.012,4,24),oliveEdge);lip.rotation.y=Math.PI/2;lip.position.x=side*.126;
      const hub=add('hub',new THREE.CylinderGeometry(.075,.082,.075,12),olive);hub.rotation.z=Math.PI/2;hub.position.x=side*.148;
      for(let j=0;j<5;j++){
        const a=j*Math.PI*2/5,bolt=add('lug nut',new THREE.CylinderGeometry(.014,.014,.022,6),silver);bolt.rotation.z=Math.PI/2;bolt.position.set(side*.145,Math.cos(a)*.112,Math.sin(a)*.112);
        const slot=add('rim recess',new THREE.CylinderGeometry(.022,.022,.005,8),recess);slot.rotation.z=Math.PI/2;slot.position.set(side*.125,Math.cos(a+.42)*.162,Math.sin(a+.42)*.162);
      }
    }
    for(let i=0;i<28;i++){
      const a=i*Math.PI*2/28;
      const tread=add('military tread bar',new THREE.BoxGeometry(.225,.024,.072),rubber);tread.position.set(0,.343*Math.cos(a),.343*Math.sin(a));tread.rotation.x=a;
    }
    return parent;
  }
  for(const x of [-.622,.622])for(const z of [-1.016,1.016])wheel('road wheel',x,.356,z);

  // Flat fenders, compact hood, and the open steel tub distinguish the WWII MB.
  box('cabin floor',0,.514,.54,1.28,.055,1.77,olive);
  box('front floor',0,.50,-.24,1.15,.055,.66,olive);
  box('firewall',0,.813,-.315,1.20,.57,.055,olive);
  box('cowl top',0,1.082,-.254,1.20,.075,.19,olive);
  box('hood engine recess',0,.805,-.90,.98,.34,1.12,recess);
  box('hood left skirt',-.532,.922,-.905,.027,.255,1.075,olive);
  box('hood right skirt',.532,.922,-.905,.027,.255,1.075,olive);
  face('hood left top',[[-.56,1.075,-.36],[0,1.092,-.36],[0,1.075,-1.445],[-.55,1.059,-1.445]],olive);
  face('hood right top',[[0,1.092,-.36],[.56,1.075,-.36],[.55,1.059,-1.445],[0,1.075,-1.445]],olive);
  cylinder('hood center hinge',[0,1.094,-.35],[0,1.078,-1.43],.009,oliveEdge,8);
  for(const side of [-1,1]){
    const sx=side*.638;
    box('flat front fender',sx,.864,-.959,.298,.045,1.066,olive);
    box('fender outer lip',side*.778,.825,-.959,.030,.098,1.066,olive);
    box('fender inner skirt',side*.50,.683,-.96,.035,.32,1.03,olive);
    box('fender rear brace',side*.639,.70,-.42,.28,.30,.045,olive);
    for(const z of [-1.20,-.55]){
      cylinder('hood latch stem',[side*.554,.86,z],[side*.554,1.04,z],.009,steel,8);
      box('hood latch clasp',side*.566,.97,z,.020,.045,.055,oliveEdge);
    }
    // Side entrances remain open down to a narrow sill.
    sidePanel('cowl side return',side*.637,[[-.34,.53],[-.34,1.045],[-.13,1.045],[-.035,.76],[.08,.57],[.22,.53]],olive);
    box('entry step',side*.681,.492,.095,.205,.045,.65,olive);
    beam('entry sill edge',[side*.79,.52,-.22],[side*.79,.52,.42],.025,.025,oliveEdge);
    const quarter=[[.30,.50],[.30,1.03],[1.43,1.03],[1.43,.50]];
    // The upper semicircle is a real cutout in the rear side panel.
    for(let i=0;i<=18;i++){
      const a=.375+(Math.PI-.75)*i/18;quarter.push([1.016+.395*Math.cos(a),.355+.395*Math.sin(a)]);
    }
    quarter.push([.30,.50]);sidePanel('rear quarter with wheel arch',side*.665,quarter,olive,.040);
    box('rear wheelhouse top',side*.498,.794,1.012,.329,.040,.84,olive);
    box('rear wheelhouse inner side',side*.350,.662,1.012,.035,.26,.84,olive);
    box('rear body top rolled edge',side*.671,1.044,.865,.047,.027,1.13,oliveEdge);
    cylinder('rear grab handle',[side*.714,.998,.57],[side*.714,.998,.87],.014,oliveEdge,8);
    for(const z of [.57,.87])cylinder('grab handle standoff',[side*.674,.998,z],[side*.714,.998,z],.012,oliveEdge,8);
  }
  box('rear body wall',0,.778,1.43,1.33,.545,.045,olive);
  box('rear top rolled edge',0,1.058,1.435,1.36,.030,.035,oliveEdge);
  box('front bumper',0,.453,-1.598,1.575,.105,.13,olive);
  box('rear bumper cross member',0,.395,1.422,1.20,.105,.11,olive);
  for(const side of [-1,1]){
    box('rear bumperette',side*.55,.47,1.51,.145,.21,.075,olive);
    box('front bumper mounting plate',side*.44,.465,-1.49,.13,.055,.18,steel);
    torus('front tow ring',side*.39,.43,-1.674,.044,.011,steel,'z',6,16);
    cylinder('front bumper bolt',[side*.67,.46,-1.668],[side*.67,.46,-1.682],.019,oliveEdge,6);
  }
  cylinder('rear towing pintle stem',[0,.39,1.45],[0,.39,1.62],.035,steel,10);
  torus('rear towing eye',0,.39,1.632,.053,.013,steel,'z',6,16);

  // Stamped nine-slot grille with recessed round lamps.
  box('front stamped grille',0,.795,-1.440,1.112,.548,.045,olive);
  for(let i=-4;i<=4;i++){
    const x=i*.074,shape=new THREE.Shape(),r=.022,y0=.60,y1=.973;
    shape.moveTo(x-r,y0+r);shape.lineTo(x-r,y1-r);shape.absarc(x,y1-r,r,Math.PI,0,true);shape.lineTo(x+r,y0+r);shape.absarc(x,y0+r,r,0,Math.PI,true);shape.closePath();
    const slot=mesh('grille vertical slot',new THREE.ShapeGeometry(shape),recess);slot.position.z=-1.465;slot.rotation.y=Math.PI;
    // Shape coordinates are mirrored by the front-facing rotation, remaining symmetric.
  }
  for(const side of [-1,1]){
    const x=side*.443;
    cylinder('headlamp olive bucket',[x,.928,-1.448],[x,.928,-1.485],.119,oliveEdge,24);
    cylinder('headlamp dark reveal',[x,.928,-1.488],[x,.928,-1.496],.099,recess,24);
    cylinder('headlamp lens',[x,.928,-1.497],[x,.928,-1.505],.086,lamp,24);
    for(let i=-2;i<=2;i++){
      const yy=.928+i*.026,half=Math.sqrt(Math.max(0,.075*.075-(yy-.928)**2));
      beam('headlamp glass rib',[x-half,yy,-1.510],[x+half,yy,-1.510],.004,.003,silver);
    }
    cylinder('small blackout lamp casing',[side*.494,.665,-1.468],[side*.494,.665,-1.492],.043,oliveEdge,16);
    box('small blackout lamp slit',side*.494,.665,-1.497,.049,.012,.006,black);
  }

  // Canvas front seats and rear bench are visible through the open cabin.
  for(const x of [-.325,.325]){
    for(const xx of [x-.19,x+.19])cylinder('front seat frame',[xx,.55,.06],[xx,.65,.39],.014,steel,8);
    box('front canvas seat cushion',x,.687,.18,.495,.125,.49,canvas);
    const seatback=box('front canvas seat back',x,.930,.456,.495,.425,.10,canvas);seatback.rotation.x=.12;
    for(const side of [-1,1])box('seat stitched edge',x+side*.220,.753,.18,.010,.006,.42,seam);
    box('seat cushion front seam',x,.722,-.064,.435,.008,.008,seam);
    for(const yy of [.81,1.07])box('seat back horizontal stitching',x,yy,.395,.42,.007,.006,seam);
  }
  box('rear bench canvas cushion',0,.813,1.111,.94,.105,.40,canvas);
  const rearback=box('rear bench canvas back',0,1.006,1.326,.95,.31,.08,canvas);rearback.rotation.x=.06;
  for(const x of [-.42,.42])box('rear bench stitching',x,.869,1.11,.009,.006,.33,seam);
  box('dashboard',0,1.004,-.241,1.13,.267,.045,olive);
  for(const [x,y,r] of [[-.13,1.035,.066],[.06,1.044,.036],[.17,1.044,.036],[.06,.953,.031],[.17,.953,.031]]){
    cylinder('dashboard gauge rim',[x,y,-.210],[x,y,-.195],r,silver,18);
    cylinder('dashboard gauge dial',[x,y,-.191],[x,y,-.185],r*.83,black,18);
    beam('dashboard gauge needle',[x,y,-.178],[x-r*.45,y+r*.35,-.178],.004,.003,white);
  }
  for(const x of [.31,.42,.49])sphere('dashboard switch',x,.995,-.185,.015,black);
  cylinder('steering column',[-.352,.85,-.20],[-.352,1.087,.145],.018,steel,12);
  const steering=new THREE.Group();steering.name='Jeep steering wheel';steering.position.set(-.352,1.087,.145);steering.rotation.x=-.43;work.add(steering);
  mesh('steering wheel rim',new THREE.TorusGeometry(.177,.013,7,28),black,steering);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,spoke=mesh('steering wheel spoke',new THREE.BoxGeometry(.012,.177,.012),steel,steering);spoke.position.set(Math.sin(a)*.0885,Math.cos(a)*.0885,0);spoke.rotation.z=-a;
  }
  mesh('steering wheel center',new THREE.SphereGeometry(.029,10,6),olive,steering);
  for(const [x,z,height] of [[.025,.13,.995],[.12,.28,.875],[.20,.26,.855]]){
    cylinder('gear lever',[x,.545,z],[x,height,z-.06],.009,steel,8);sphere('gear knob',x,height,z-.06,.025,black);
  }
  for(const x of [-.43,-.32,-.19])box('driver pedal',x,.62,-.12,.062,.018,.09,black);

  // Upright split windscreen, with real open top and two translucent panes.
  const lowerY=1.164,upperY=1.720,lowerZ=-.300,upperZ=-.112;
  const slopeZ=y=>lowerZ+(y-lowerY)/(upperY-lowerY)*(upperZ-lowerZ);
  for(const x of [-.61,0,.61])beam('windscreen upright',[x,lowerY,lowerZ],[x,upperY,upperZ],.035,.038,olive);
  beam('windscreen top',[-.63,upperY,upperZ],[.63,upperY,upperZ],.034,.040,olive);
  beam('windscreen bottom',[-.63,lowerY,lowerZ],[.63,lowerY,lowerZ],.046,.046,olive);
  const solidBottom=face('windscreen lower steel panel',[[-.60,lowerY,lowerZ],[.60,lowerY,lowerZ],[.60,1.285,slopeZ(1.285)],[-.60,1.285,slopeZ(1.285)]],olive);
  solidBottom.material=olive.clone();solidBottom.material.side=THREE.DoubleSide;
  for(const [x0,x1] of [[-.59,-.025],[.025,.59]]){
    face('split windscreen glass',[[x0,1.292,slopeZ(1.292)],[x1,1.292,slopeZ(1.292)],[x1,1.695,slopeZ(1.695)],[x0,1.695,slopeZ(1.695)]],glass);
    const pivot=(x0+x1)/2;
    beam('windscreen wiper',[pivot,1.677,slopeZ(1.677)-.014],[pivot+.13,1.47,slopeZ(1.47)-.014],.010,.008,steel);
    beam('wiper blade',[pivot+.04,1.49,slopeZ(1.49)-.020],[pivot+.22,1.45,slopeZ(1.45)-.020],.014,.009,black);
  }
  for(const side of [-1,1]){
    cylinder('windscreen pivot',[side*.60,1.155,-.29],[side*.67,1.155,-.29],.037,oliveEdge,12);
    cylinder('folding windshield stay',[side*.655,1.155,-.29],[side*.655,.96,-.12],.013,oliveEdge,8);
  }
  cylinder('driver mirror arm',[-.65,1.17,-.23],[-.87,1.48,-.20],.010,steel,8);
  cylinder('driver mirror housing',[-.875,1.49,-.208],[-.875,1.49,-.185],.072,olive,20);
  cylinder('driver mirror reflective face',[-.875,1.49,-.181],[-.875,1.49,-.177],.062,silver,20);

  // Rear mounted spare, fuel can, rear lamps, and small body details.
  box('spare carrier',-.255,.947,1.490,.27,.20,.14,olive);
  wheel('rear spare',-.255,.947,1.560,'z');
  box('jerry can carrier',.441,.787,1.498,.335,.075,.21,steel);
  box('olive jerry can',.441,.963,1.493,.293,.405,.158,oliveEdge);
  beam('jerry can pressed rib',[.33,.80,1.578],[.55,1.12,1.578],.018,.012,olive);
  beam('jerry can pressed rib',[.55,.80,1.578],[.33,1.12,1.578],.018,.012,olive);
  for(const x of [.39,.44,.49]){
    cylinder('jerry can top handle',[x,1.154,1.448],[x,1.208,1.448],.011,olive,8);
    cylinder('jerry can top handle',[x,1.208,1.448],[x,1.208,1.535],.011,olive,8);
    cylinder('jerry can top handle',[x,1.208,1.535],[x,1.154,1.535],.011,olive,8);
  }
  box('jerry can retaining strap',.441,.965,1.584,.028,.40,.009,steel);
  for(const x of [-.574,.574]){
    cylinder('rear lamp body',[x,.703,1.452],[x,.703,1.477],.050,steel,16);
    cylinder('rear lamp lens',[x,.710,1.479],[x,.710,1.486],.028,red,16);
    box('rear blackout strip',x,.685,1.488,.044,.009,.005,black);
  }
  cylinder('fuel cap',[-.683,.848,.493],[-.710,.848,.493],.055,oliveEdge,16);
  box('fuel cap latch',-.716,.848,.493,.011,.020,.074,steel);

  // A stylized fixed display mount, honoring the requested family recollection.
  cylinder('decorative mount base',[0,.55,.665],[0,.60,.665],.138,olive,18);
  cylinder('decorative pedestal',[0,.60,.665],[0,1.895,.665],.036,gunmetal,14);
  for(const x of [-.075,.075])beam('decorative receiver support',[0,1.79,.665],[x,1.974,.665],.026,.024,gunmetal);
  box('decorative gun receiver',0,2.005,.620,.145,.136,.43,gunmetal);
  box('decorative gun top cover',0,2.081,.605,.157,.018,.37,steel);
  cylinder('decorative barrel jacket',[0,2.014,.415],[0,2.044,-.06],.043,gunmetal,16);
  cylinder('decorative barrel',[0,2.044,-.06],[0,2.068,-.78],.025,gunmetal,14);
  cylinder('decorative muzzle end',[0,2.068,-.78],[0,2.070,-.82],.029,steel,14);
  cylinder('decorative dark muzzle cap',[0,2.070,-.821],[0,2.070,-.825],.016,black,12);
  for(let i=0;i<6;i++)for(const side of [-1,1]){
    const z=.35-i*.064;box('barrel jacket surface recess',side*.043,2.019+( .415-z )*.063,z,.003,.017,.026,black);
  }
  box('decorative rear grips crossbar',0,2.018,.869,.23,.028,.035,gunmetal);
  for(const x of [-.099,.099])box('decorative rear grip',x,1.979,.875,.033,.135,.045,black);
  box('decorative ammunition box',-.183,1.985,.555,.215,.210,.29,olive);
  box('decorative ammunition box lid',-.183,2.10,.555,.231,.025,.307,oliveEdge);
  box('decorative ammunition box latch',-.300,1.985,.555,.012,.057,.055,steel);

  // Painted insignia use authored geometry, with no external image assets.
  const hoodStar=star('white star on hood',.274,white);hoodStar.rotation.x=-Math.PI/2;hoodStar.position.set(0,1.089,-.965);
  const hoodRing=torus('white hood star ring',0,1.090,-.965,.326,.008,white,'y',5,48);
  // Follow the slight hood slope so neither the star nor ring floats above it.
  hoodStar.rotation.x=-Math.PI/2-.016;hoodRing.rotation.x=Math.PI/2-.016;
  for(const side of [-1,1]){
    const bodyStar=star('small white rear-quarter star',.127,white);bodyStar.position.set(side*.688,.891,1.080);bodyStar.rotation.y=side*Math.PI/2;
  }
  if(typeof document!=='undefined'){
    function lettering(name,text,width,height,x,y,z,rotation){
      const c=document.createElement('canvas');c.width=768;c.height=128;const ctx=c.getContext('2d');if(!ctx)return;
      ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#dedfc7';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 75px monospace';ctx.fillText(text,384,65,742);
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      const m=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.95,side:THREE.DoubleSide});m.name='Jeep authored stencil lettering';
      const label=mesh(name,new THREE.PlaneGeometry(width,height),m);label.position.set(x,y,z);label.rotation.y=rotation;
    }
    lettering('left hood decorative serial','U.S.A. 2035706',.82,.096,-.551,.941,-.90,-Math.PI/2);
    lettering('right hood decorative serial','U.S.A. 2035706',.82,.096,.551,.941,-.90,Math.PI/2);
  }

  // Batch static geometry while retaining material and transparent-glass groups.
  work.updateMatrixWorld(true);
  const before=new THREE.Box3().setFromObject(work),groundOffset=-before.min.y;
  const batches=new Map();
  work.traverse(o=>{
    if(!o.isMesh)return;
    const key=o.material.uuid+'-'+Number(o.castShadow)+'-'+Number(o.receiveShadow);
    if(!batches.has(key))batches.set(key,{material:o.material,cast:o.castShadow,receive:o.receiveShadow,parts:[],positions:[],normals:[],uvs:[]});
    const batch=batches.get(key),g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);g.translate(0,groundOffset,0);
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;batch.parts.push(o.name);
    for(let i=0;i<p.count;i++){batch.positions.push(p.getX(i),p.getY(i),p.getZ(i));batch.normals.push(n.getX(i),n.getY(i),n.getZ(i));batch.uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);}
    g.dispose();
  });
  const group=new THREE.Group();group.name='WWII green army Jeep';
  for(const batch of batches.values()){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));g.computeBoundingSphere();
    const o=new THREE.Mesh(g,batch.material);o.name=batch.parts[0];o.userData.parts=batch.parts;o.castShadow=batch.cast;o.receiveShadow=batch.receive;group.add(o);
  }
  work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  const bounds=new THREE.Box3().setFromObject(group),size=bounds.getSize(new THREE.Vector3());
  const dimensions={length:size.z,width:size.x,height:size.y,wheelbase:2.032,bodyWidth:1.575,nominalLength:3.35};
  const referenceNotes=[
    {source:'Jeep official 1940s history',url:'https://www.jeep.com/history/1940s.html',note:'Willys MB identity, 1941–45 period, compact open body, and historical vehicle-mounted guns.'},
    {source:'Estrella Warbirds Museum, 1941 Willys MB',url:'https://ewarbirds.org/exhibits/vehicles/1941-willys-mb-jeep/',note:'132.25-inch overall length and 80-inch wheelbase used as approximate scale anchors. Museum width figures vary, so the 1.575 m body width remains a modeling estimate.'},
    {source:'Tucson Military Vehicle Museum, Willys MB',url:'https://www.tucsonmilitaryvehicle.org/exhibit/willys-mb-%C2%BC-ton-4x4-jeep/',note:'Period exhibit and open cabin arrangement. Overall mesh bounds include the mirror, spare tire, and decorative gun.'},
    {source:'Modeling note',note:'Original authored geometry and insignia. Imagined hood serial, exact shade, accessories, and decorative gun silhouette are not claimed to match Jared’s particular Jeep.'},
  ];
  group.userData.vehicle='WWII Willys MB-style army Jeep';group.userData.dimensions=dimensions;group.userData.referenceNotes=referenceNotes;group.userData.decorativeGun=true;
  group.userData.localBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
  return {group,dimensions,referenceNotes};
}
