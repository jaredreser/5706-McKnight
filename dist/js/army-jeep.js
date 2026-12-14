/* Original procedural WWII Willys MB-style Jeep for Jared's childhood home.
 * Local metres: X across body, Y up from ground, front points toward -Z.
 * The exterior stars, stencils and fixed decorative gun are hidden in Parent view.
 * Dimensions and silhouettes are reference-led approximations, not a scan.
 */
export function buildJeep(THREE) {
  const work=new THREE.Group();work.name='WWII army Jeep';
  let assembly='body';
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
  const canRed=material('Jeep rear can red enamel',0xce2a1b,.40,.17);
  const white=material('Jeep instrument markings',0xe0dfc9,.9,0);
  const silver=material('Jeep instrument and mirror metal',0x959c8f,.32,.65);
  const black=material('Jeep black instruments',0x151c17,.65,.18);
  const red=material('Jeep rear lamp lenses',0x7c2920,.35,.05);
  const lamp=material('Jeep headlamp glass',0xd1cbae,.24,.12,{emissive:0x4d4732,emissiveIntensity:.06});
  const glass=material('Jeep windshield glass',0x9eb5af,.14,.1,{transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide});
  const wood=material('Jeep aged hand-tool ash handles',0x80613b,.95,0);
  const strap=material('Jeep olive webbing and tool straps',0x4c5037,.98,0);

  // Small original repeating fabric texture; no downloaded photographs or assets.
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
    if(ctx){
      const pixels=ctx.createImageData(128,128);
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        const i=(y*128+x)*4,grain=((x*73+y*131+x*y*17)%19)-9,weave=(x%3===0?6:0)+(y%3===0?-5:0);
        pixels.data.set([224+grain+weave,224+grain+weave,216+grain+weave,255],i);
      }
      ctx.putImageData(pixels,0,0);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(5,5);canvas.map=map;
    }
  }

  function mesh(name,geometry,mat,parent=work,cast=true){const o=new THREE.Mesh(geometry,mat);o.name=name;o.castShadow=cast;o.receiveShadow=true;o.userData.vehicleAssembly=assembly;parent.add(o);return o;}
  function box(name,x,y,z,w,h,d,mat,parent=work){const o=mesh(name,new THREE.BoxGeometry(w,h,d),mat,parent);o.position.set(x,y,z);return o;}
  function roundedBox(name,x,y,z,w,h,d,r,mat,parent=work){
    r=Math.min(r,w/2,h/2,d/2);const g=new THREE.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal;
    const v=new THREE.Vector3(),q=new THREE.Vector3(),normal=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);q.set(THREE.MathUtils.clamp(v.x,-w/2+r,w/2-r),THREE.MathUtils.clamp(v.y,-h/2+r,h/2-r),THREE.MathUtils.clamp(v.z,-d/2+r,d/2-r));
      normal.copy(v).sub(q).normalize();v.copy(q).addScaledVector(normal,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);
    }
    const o=mesh(name,g,mat,parent);o.position.set(x,y,z);return o;
  }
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
  function roundedRect(x,y,w,h,r){
    const s=new THREE.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
  }
  function tubePath(name,points,r,mat,closed=false){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
    return mesh(name,new THREE.TubeGeometry(path,Math.max(12,points.length*3),r,5,closed),mat);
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
      const dish=add('pressed wheel center dish',new THREE.CylinderGeometry(.163,.181,.031,24),olive);dish.rotation.z=-side*Math.PI/2;dish.position.x=side*.123;
      const lip=add('rim lip',new THREE.TorusGeometry(.192,.012,4,24),oliveEdge);lip.rotation.y=Math.PI/2;lip.position.x=side*.126;
      const bead=add('raised sidewall bead',new THREE.TorusGeometry(.264,.0035,4,28),rubber);bead.rotation.y=Math.PI/2;bead.position.x=side*.119;
      const hub=add('hub',new THREE.CylinderGeometry(.075,.082,.075,12),olive);hub.rotation.z=Math.PI/2;hub.position.x=side*.148;
      for(let j=0;j<5;j++){
        const a=j*Math.PI*2/5,bolt=add('lug nut',new THREE.CylinderGeometry(.014,.014,.022,6),silver);bolt.rotation.z=Math.PI/2;bolt.position.set(side*.145,Math.cos(a)*.112,Math.sin(a)*.112);
        const slot=add('wheel ventilation recess',new THREE.CylinderGeometry(.020,.020,.005,10),recess);slot.rotation.z=Math.PI/2;slot.position.set(side*.143,Math.cos(a+.42)*.158,Math.sin(a+.42)*.158);
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,bolt=add('combat wheel split-rim fastener',new THREE.CylinderGeometry(.009,.009,.012,6),oliveEdge);bolt.rotation.z=Math.PI/2;bolt.position.set(side*.142,Math.cos(a)*.185,Math.sin(a)*.185);
      }
      const valve=add('tire valve stem',new THREE.CylinderGeometry(.005,.005,.022,6),black);valve.rotation.z=Math.PI/2;valve.position.set(side*.143,.149,.088);
    }
    for(let i=0;i<28;i++){
      const a=i*Math.PI*2/28;
      const tread=add('military nondirectional tread bar',new THREE.BoxGeometry(.225,.024,.063),rubber);tread.position.set(0,.343*Math.cos(a),.343*Math.sin(a));tread.rotation.x=a;
      for(const side of [-1,1]){
        const cleat=add('tread shoulder cleat',new THREE.BoxGeometry(.025,.043,.057),rubber);cleat.position.set(side*.110,.322*Math.cos(a),.322*Math.sin(a));cleat.rotation.x=a;
      }
    }
    return parent;
  }
  for(const x of [-.622,.622])for(const z of [-1.016,1.016])wheel('road wheel',x,.356,z);

  // Flat fenders, compact hood, and the open steel tub distinguish the WWII MB.
  box('cabin floor',0,.514,.54,1.28,.055,1.77,olive);
  box('front floor',0,.50,-.24,1.15,.055,.66,olive);
  box('firewall',0,.813,-.315,1.20,.57,.055,olive);
  roundedBox('rounded steel cowl',0,1.082,-.285,1.20,.075,.130,.032,olive);
  box('hood engine recess',0,.805,-.90,.98,.34,1.00,recess);
  box('hood left skirt',-.532,.922,-.905,.027,.255,1.075,olive);
  box('hood right skirt',.532,.922,-.905,.027,.255,1.075,olive);
  face('hood left top',[[-.56,1.075,-.36],[0,1.092,-.36],[0,1.075,-1.445],[-.55,1.059,-1.445]],olive);
  face('hood right top',[[0,1.092,-.36],[.56,1.075,-.36],[.55,1.059,-1.445],[0,1.075,-1.445]],olive);
  cylinder('hood center hinge',[0,1.094,-.35],[0,1.078,-1.43],.009,oliveEdge,8);
  for(const side of [-1,1]){
    const sx=side*.638;
    roundedBox('thin flat front fender',sx,.864,-.959,.298,.027,1.066,.012,olive);
    box('fender folded outer lip',side*.778,.840,-.959,.020,.042,1.048,olive);
    cylinder('fender rolled outer edge',[side*.782,.865,-1.478],[side*.782,.865,-.441],.008,oliveEdge,8);
    box('fender inner skirt',side*.50,.683,-.96,.035,.32,1.03,olive);
    box('fender rear brace',side*.639,.70,-.42,.28,.30,.045,olive);
    for(const z of [-1.20,-.55]){
      cylinder('hood latch stem',[side*.554,.86,z],[side*.554,1.04,z],.009,steel,8);
      box('hood latch clasp',side*.566,.97,z,.020,.045,.055,oliveEdge);
      box('hood latch mounting foot',side*.553,.872,z,.016,.032,.062,olive);
      for(let k=0;k<4;k++)torus('hood latch spring coil',side*.555,.902+k*.012,z,.011,.0027,steel,'y',4,8);
      cylinder('hood latch pull tab',[side*.556,1.019,z-.023],[side*.556,1.019,z+.023],.007,oliveEdge,6);
    }
    // Side entrances remain open down to a narrow sill.
    const entry=[[-.34,.53],[-.34,1.045],[-.15,1.045],[-.116,1.032],[-.083,.972],[-.052,.84],[-.014,.70],[.037,.61],[.101,.565],[.17,.55],[.30,.55]];
    sidePanel('curved cowl side and open entrance',side*.637,entry,olive);
    tubePath('rounded entry lip',entry.slice(2).map(([z,y])=>[side*.657,y,z]),.011,oliveEdge);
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
    for(const z of [.39,1.35])cylinder('top bow stowage bracket',[side*.688,.96,z],[side*.707,.96,z],.025,olive,8);
    tubePath('folded canvas-top bow',[[side*.688,1.072,.39],[side*.688,1.097,.44],[side*.688,1.097,1.30],[side*.688,1.072,1.35]],.011,oliveEdge);
    for(const z of [.36,.52,1.36])cylinder('quarter panel spot fastener',[side*.687,.932,z],[side*.693,.932,z],.009,oliveEdge,6);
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

  // The stamped front is actual perforated steel. Each slot has a rounded
  // opening, visible thickness, and a separate radiator set behind it.
  const grilleShape=roundedRect(-.556,.521,1.112,.548,.045);
  for(let i=-4;i<=4;i++){
    const x=i*.074,hole=new THREE.Path(),r=.026,y0=.590,y1=1.015;
    hole.moveTo(x-r,y0+r);hole.lineTo(x-r,y1-r);hole.absarc(x,y1-r,r,Math.PI,0,true);hole.lineTo(x+r,y0+r);hole.absarc(x,y0+r,r,0,Math.PI,true);hole.closePath();grilleShape.holes.push(hole);
  }
  for(const x of [-.443,.443]){const hole=new THREE.Path();hole.absarc(x,.928,.103,0,Math.PI*2,true);grilleShape.holes.push(hole);}
  const grilleGeometry=new THREE.ExtrudeGeometry(grilleShape,{depth:.031,bevelEnabled:true,bevelThickness:.0025,bevelSize:.0025,bevelSegments:1,steps:1,curveSegments:5});grilleGeometry.translate(0,0,-1.471);
  mesh('formed nine-slot grille with through openings',grilleGeometry,olive);
  box('recessed black radiator core',0,.801,-1.413,.698,.449,.018,black);
  for(let i=0;i<34;i++)box('radiator fine vertical cooling fin',-.330+i*.020,.801,-1.425,.004,.432,.005,recess);
  for(let i=0;i<19;i++)box('radiator horizontal fin',0,.593+i*.023,-1.428,.672,.003,.004,steel);
  for(const x of [-.35,.35])box('radiator edge frame',x,.801,-1.416,.025,.466,.024,steel);
  for(const x of [-.362,.362])cylinder('grille lower fastening bolt',[x,.548,-1.474],[x,.548,-1.482],.008,oliveEdge,6);
  for(const side of [-1,1]){
    const x=side*.443;
    cylinder('recessed headlamp bucket',[x,.928,-1.422],[x,.928,-1.455],.098,recess,24);
    torus('headlamp rolled metal rim',x,.928,-1.464,.101,.010,oliveEdge,'z',6,28);
    torus('headlamp inner gasket',x,.928,-1.461,.089,.004,black,'z',5,24);
    const lens=mesh('recessed convex fluted headlamp glass',new THREE.SphereGeometry(.086,24,12),lamp);lens.position.set(x,.928,-1.454);lens.scale.z=.17;
    for(let i=-5;i<=5;i++){
      const dx=i*.013,half=Math.sqrt(Math.max(0,.078*.078-dx*dx));
      beam('headlamp fine lens flute',[x+dx,.928-half,-1.467],[x+dx,.928+half,-1.467],.0013,.001,silver);
    }
    cylinder('headlamp rim fastening screw',[x,1.028,-1.468],[x,1.028,-1.477],.006,steel,6);
    cylinder('small blackout lamp casing',[side*.494,.665,-1.468],[side*.494,.665,-1.492],.043,oliveEdge,16);
    box('small blackout lamp slit',side*.494,.665,-1.497,.049,.012,.006,black);
    for(const dx of [-.013,0,.013])box('blackout lamp aperture divider',side*.494+dx,.665,-1.501,.004,.014,.003,olive);
  }

  // Canvas front seats and rear bench are visible through the open cabin.
  for(const x of [-.325,.325]){
    for(const xx of [x-.19,x+.19])cylinder('front seat frame',[xx,.55,.06],[xx,.65,.39],.014,steel,8);
    roundedBox('rounded woven-canvas seat cushion',x,.687,.18,.495,.125,.49,.043,canvas);
    const seatback=roundedBox('rounded woven-canvas seat back',x,.930,.456,.495,.425,.10,.043,canvas);seatback.rotation.x=.12;
    tubePath('front cushion stitched piping',[[x-.215,.740,-.035],[x,.746,-.051],[x+.215,.740,-.035],[x+.232,.740,.18],[x+.215,.740,.396],[x,.746,.411],[x-.215,.740,.396],[x-.232,.740,.18]],.0027,seam,true);
    const piping=tubePath('seat back stitched perimeter',[[-.214,-.170,-.048],[0,-.190,-.050],[.214,-.170,-.048],[.231,0,-.048],[.214,.170,-.048],[0,.190,-.050],[-.214,.170,-.048],[-.231,0,-.048]],.0025,seam,true);piping.position.set(x,.930,.456);piping.rotation.x=.12;
    for(const side of [-1,1])tubePath('curved tubular seat back frame',[[x+side*.22,.563,.35],[x+side*.22,.77,.49],[x+side*.22,1.085,.485]],.013,olive);
    for(const dx of [-.11,.11]){
      const crease=box('seat fabric pressure crease',x+dx,.751,.15,.0025,.0015,.25,seam);crease.rotation.y=dx*.14;
    }
  }
  roundedBox('rear bench padded canvas cushion',0,.813,1.111,.94,.105,.40,.036,canvas);
  const rearback=roundedBox('rear bench rounded canvas back',0,1.006,1.326,.95,.31,.08,.035,canvas);rearback.rotation.x=.06;
  tubePath('rear bench cushion piping',[[-.43,.855,.936],[0,.861,.925],[.43,.855,.936],[.451,.855,1.11],[.43,.855,1.28],[0,.861,1.296],[-.43,.855,1.28],[-.451,.855,1.11]],.0025,seam,true);
  roundedBox('transmission tunnel cover',0,.568,-.065,.26,.09,.52,.032,olive);
  for(const side of [-1,1])for(let i=0;i<6;i++)box('pressed floor anti-slip rib',side*.36,.548,-.17+i*.065,.31,.008,.007,oliveEdge);
  box('dashboard',0,1.004,-.241,1.13,.267,.045,olive);
  let instrumentMaterial=null;
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');
    if(ctx){
      ctx.fillStyle='#18201b';ctx.fillRect(0,0,1024,512);
      const names=['MPH','FUEL','AMP','OIL','TEMP'];
      for(let j=0;j<5;j++){
        const cx=j*192+96,cy=96;ctx.strokeStyle='#dedec6';ctx.fillStyle='#dedec6';ctx.lineWidth=2;
        for(let i=0;i<=24;i++){
          const a=(.75+i/24*1.5)*Math.PI,r=i%4===0?57:64;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.lineTo(cx+Math.cos(a)*72,cy+Math.sin(a)*72);ctx.stroke();
        }
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=j?'20px sans-serif':'bold 19px sans-serif';ctx.fillText(names[j],cx,cy+31);
        ctx.font='15px monospace';for(let i=0;i<=6;i++){const a=(.75+i/6*1.5)*Math.PI;ctx.fillText(String(j?i*10:i*10),cx+Math.cos(a)*45,cy+Math.sin(a)*45);}
        if(j===0){ctx.font='13px monospace';ctx.fillText('05706',cx,cy+10);}
      }
      ctx.strokeStyle='#bfc6ad';ctx.lineWidth=3;ctx.strokeRect(9,218,490,128);ctx.strokeRect(521,218,490,128);
      ctx.fillStyle='#ccd0b9';ctx.textAlign='left';ctx.font='bold 24px monospace';ctx.fillText('WILLYS',29,247);ctx.fillText('SHIFT PATTERN',541,247);
      ctx.font='19px monospace';ctx.fillText('TRUCK 1/4 TON  4 x 4',29,278);ctx.fillText('R   2       FRONT AXLE',541,278);
      ctx.fillText('MODEL MB    U.S.A.',29,308);ctx.fillText('1   3       LOW / HIGH',541,308);
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;instrumentMaterial=material('Jeep authored instrument faces and data plates',0xffffff,.68,.06,{map});
    }
  }
  function atlasFace(name,geometry,x,y,z,rect){
    const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(rect[0]+uv.getX(i)*rect[2])/1024,1-(rect[1]+(1-uv.getY(i))*rect[3])/512);
    const p=mesh(name,geometry,instrumentMaterial);p.position.set(x,y,z);return p;
  }
  const gaugeList=[[-.13,1.035,.066],[.06,1.044,.036],[.17,1.044,.036],[.06,.953,.031],[.17,.953,.031]];
  for(const [j,[x,y,r]] of gaugeList.entries()){
    cylinder('dashboard gauge rim',[x,y,-.210],[x,y,-.195],r,silver,18);
    cylinder('dashboard gauge dial',[x,y,-.191],[x,y,-.185],r*.83,black,18);
    if(instrumentMaterial)atlasFace('readable instrument gauge dial',new THREE.CircleGeometry(r*.81,24),x,y,-.181,[j*192,0,192,192]);
    else for(let i=0;i<=8;i++){
      const a=(.75+i/8*1.5)*Math.PI;beam('gauge tick mark',[x+Math.cos(a)*r*.62,y-Math.sin(a)*r*.62,-.180],[x+Math.cos(a)*r*.75,y-Math.sin(a)*r*.75,-.180],.0018,.001,white);
    }
    beam('dashboard gauge needle',[x,y,-.178],[x-r*.45,y+r*.35,-.178],.004,.003,white);
    cylinder('gauge needle hub',[x,y,-.180],[x,y,-.173],r*.09,oliveEdge,8);
  }
  for(const x of [.31,.42,.49]){cylinder('dashboard switch bezel',[x,.995,-.216],[x,.995,-.191],.019,silver,10);sphere('dashboard control knob',x,.995,-.175,.015,black);}
  for(const [x,rect] of [[.325,[0,210,512,144]],[.325,[512,210,512,144]]]){
    const yy=rect[0]?1.050:.925;box('dashboard riveted data plate',x,yy,-.212,.260,.058,.008,black);
    if(instrumentMaterial)atlasFace('authored dashboard identification plate',new THREE.PlaneGeometry(.250,.054),x,yy,-.206,rect);
    for(const dx of [-.117,.117])cylinder('data plate rivet',[x+dx,yy,-.204],[x+dx,yy,-.199],.0036,silver,6);
  }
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
    for(const x of [x0,x1])beam('windshield rubber glazing seal',[x,1.296,slopeZ(1.296)-.002],[x,1.690,slopeZ(1.690)-.002],.010,.012,rubber);
    for(const y of [1.297,1.690])beam('windshield rubber horizontal seal',[x0,y,slopeZ(y)-.003],[x1,y,slopeZ(y)-.003],.009,.012,rubber);
    const pivot=(x0+x1)/2;
    cylinder('windshield vacuum wiper motor',[pivot,1.660,slopeZ(1.660)+.015],[pivot,1.660,slopeZ(1.660)+.052],.035,olive,14);
    cylinder('windshield wiper spindle',[pivot,1.677,slopeZ(1.677)-.032],[pivot,1.677,slopeZ(1.677)+.021],.014,steel,10);
    beam('windscreen wiper',[pivot,1.677,slopeZ(1.677)-.014],[pivot+.13,1.47,slopeZ(1.47)-.014],.010,.008,steel);
    beam('wiper blade',[pivot+.04,1.49,slopeZ(1.49)-.020],[pivot+.22,1.45,slopeZ(1.45)-.020],.014,.009,black);
    cylinder('wiper arm pivot cap',[pivot,1.677,slopeZ(1.677)-.034],[pivot,1.677,slopeZ(1.677)-.039],.017,oliveEdge,10);
    cylinder('windshield top hinge barrel',[pivot-.065,1.710,slopeZ(1.710)-.012],[pivot+.065,1.710,slopeZ(1.710)-.012],.014,oliveEdge,8);
    for(const xx of [pivot-.035,pivot+.035])box('windshield hinge leaf',xx,1.692,slopeZ(1.692)-.012,.035,.046,.012,olive);
    box('windshield glass lock',pivot,1.315,slopeZ(1.315)+.022,.055,.022,.018,oliveEdge);
    cylinder('windshield locking lever',[pivot,1.315,slopeZ(1.315)+.039],[pivot+.045,1.315,slopeZ(1.315)+.039],.006,steel,6);
  }
  tubePath('wiper vacuum tube',[[-.30,1.659,slopeZ(1.659)+.055],[-.30,1.694,slopeZ(1.694)+.030],[.30,1.694,slopeZ(1.694)+.030],[.30,1.659,slopeZ(1.659)+.055]],.004,rubber);
  for(const side of [-1,1]){
    cylinder('windscreen pivot',[side*.60,1.155,-.29],[side*.67,1.155,-.29],.037,oliveEdge,12);
    cylinder('folding windshield stay',[side*.655,1.155,-.29],[side*.655,.96,-.12],.013,oliveEdge,8);
    roundedBox('windshield hinge mounting plate',side*.646,1.103,-.288,.018,.103,.083,.007,olive);
    cylinder('windshield hinge bolt',[side*.674,1.155,-.29],[side*.687,1.155,-.29],.015,steel,6);
    cylinder('windshield stay wing nut',[side*.661,1.022,-.173],[side*.686,1.022,-.173],.018,oliveEdge,10);
    cylinder('windshield stay wing handle',[side*.687,.997,-.173],[side*.687,1.047,-.173],.006,oliveEdge,6);
    roundedBox('hood windshield rubber rest',side*.36,1.094,-.562,.070,.025,.060,.009,rubber);
    box('windshield hold-down foot',side*.36,1.078,-.562,.095,.009,.074,oliveEdge);
    cylinder('hood tie-down loop',[side*.36,1.099,-.591],[side*.36,1.099,-.533],.005,steel,6);
    for(const z of [-.298,-.261])cylinder('windshield hinge fixing screw',[side*.657,1.100,z],[side*.664,1.100,z],.006,steel,6);
  }
  cylinder('driver mirror arm',[-.65,1.17,-.23],[-.87,1.48,-.20],.010,steel,8);
  cylinder('mirror arm lower clamp',[-.666,1.192,-.228],[-.694,1.230,-.225],.018,oliveEdge,8);
  cylinder('driver mirror housing',[-.875,1.49,-.208],[-.875,1.49,-.185],.072,olive,20);
  cylinder('driver mirror reflective face',[-.875,1.49,-.181],[-.875,1.49,-.177],.062,silver,20);

  // Rear mounted spare, fuel can, rear lamps, and small body details.
  box('spare carrier',-.255,.947,1.490,.27,.20,.14,olive);
  wheel('rear spare',-.255,.947,1.560,'z');
  box('jerry can carrier',.441,.787,1.498,.335,.075,.21,steel);
  roundedBox('rounded red jerry can',.441,.963,1.493,.293,.405,.158,.024,canRed);
  beam('jerry can pressed rib',[.33,.80,1.578],[.55,1.12,1.578],.018,.012,canRed);
  beam('jerry can pressed rib',[.55,.80,1.578],[.33,1.12,1.578],.018,.012,canRed);
  for(const x of [.39,.44,.49]){
    cylinder('jerry can top handle',[x,1.154,1.448],[x,1.208,1.448],.011,canRed,8);
    cylinder('jerry can top handle',[x,1.208,1.448],[x,1.208,1.535],.011,canRed,8);
    cylinder('jerry can top handle',[x,1.208,1.535],[x,1.154,1.535],.011,canRed,8);
  }
  box('jerry can retaining strap',.441,.965,1.584,.028,.40,.009,steel);
  beam('jerry can retaining strap over top',[.441,1.170,1.584],[.441,1.188,1.535],.028,.009,strap);
  box('jerry can strap buckle',.441,1.045,1.593,.046,.044,.009,steel);
  box('jerry can buckle inset',.441,1.045,1.599,.027,.025,.004,recess);
  for(const y of [.782,1.143])box('jerry can rolled perimeter seam',.441,y,1.575,.245,.008,.012,canRed);
  cylinder('jerry can filler neck',[.348,1.151,1.49],[.348,1.175,1.49],.031,canRed,12);
  cylinder('jerry can filler cap',[.348,1.176,1.49],[.348,1.184,1.49],.036,canRed,12);
  cylinder('jerry can cap latch',[.325,1.187,1.49],[.373,1.187,1.49],.006,steel,6);
  for(const x of [.298,.585])box('jerry can carrier upright',x,.875,1.59,.018,.180,.018,steel);
  for(const x of [-.574,.574]){
    cylinder('rear lamp body',[x,.703,1.452],[x,.703,1.477],.050,steel,16);
    cylinder('rear lamp lens',[x,.710,1.479],[x,.710,1.486],.028,red,16);
    box('rear blackout strip',x,.685,1.488,.044,.009,.005,black);
  }
  // The early military tub has no modern exterior fuel door.
  cylinder('under-seat fuel tank filler',[-.48,.546,.105],[-.48,.565,.105],.038,oliveEdge,12);
  for(const side of [-1,1]){
    cylinder('rear-quarter reflector housing',[side*.685,.833,1.356],[side*.699,.833,1.356],.033,steel,12);
    cylinder('rear-quarter round reflector',[side*.701,.833,1.356],[side*.706,.833,1.356],.025,red,12);
    for(const y of [.54,.71])cylinder('rear bumperette attachment bolt',[side*.55,y,1.548],[side*.55,y,1.558],.010,oliveEdge,6);
  }

  // Pioneer hand tools follow the exposed left-side stowage visible in museum
  // MB photographs. Shovel, wood shaft, D-grip, axe and retaining clips are mesh.
  sidePanel('pressed shovel blade',-.720,[[-.566,.535],[-.587,.688],[-.531,.760],[-.396,.773],[-.289,.710],[-.312,.576],[-.425,.535]],steel,.024);
  sidePanel('shovel raised blade crease',-.735,[[-.527,.586],[-.516,.697],[-.432,.727],[-.329,.681],[-.409,.643]],olive,.007);
  cylinder('shovel ash shaft',[-.733,.641,-.324],[-.733,.641,.561],.014,wood,10);
  cylinder('shovel blade socket',[-.732,.641,-.380],[-.732,.641,-.225],.021,olive,10);
  tubePath('shovel D handle',[[-.733,.641,.532],[-.733,.710,.585],[-.733,.710,.707],[-.733,.574,.707],[-.733,.574,.585],[-.733,.641,.532]],.012,oliveEdge);
  cylinder('shovel D handle wooden grip',[-.733,.590,.705],[-.733,.696,.705],.015,wood,8);
  cylinder('axe curved ash handle',[-.743,.568,-.176],[-.743,.569,.565],.012,wood,10);
  sidePanel('stowed axe head',-.752,[[.512,.604],[.593,.612],[.689,.677],[.705,.524],[.605,.557],[.512,.549]],steel,.025);
  for(const z of [-.12,.46]){
    box('hand-tool mounting clip',-.725,.609,z,.024,.143,.045,olive);
    box('hand-tool webbing strap',-.762,.608,z,.010,.125,.025,strap);
    box('hand-tool strap buckle',-.770,.638,z,.008,.034,.037,oliveEdge);
  }
  cylinder('rolled canvas cover',[.535,1.143,.630],[.535,1.143,1.230],.067,canvas,18);
  for(const z of [.646,1.214]){
    torus('canvas roll concentric seam',.535,1.143,z,.044,.003,seam,'z',4,18);
    torus('canvas roll outer seam',.535,1.143,z,.060,.0025,seam,'z',4,18);
  }
  for(const z of [.760,1.100])torus('canvas roll securing webbing',.535,1.143,z,.068,.008,strap,'z',5,18);

  // The entire imagined assembly belongs to Child view, including its base,
  // support, shared-paint ammunition box and small dark barrel details.
  assembly='turret';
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
  assembly='body';

  // Painted insignia use authored geometry, with no external image assets.
  const hoodY=(x,z)=>1.092+(z+.36)/1.085*.017-Math.abs(x)/.56*.017;
  function projectHoodMark(mark){
    // Split triangles on the central hood fold before projecting, otherwise a
    // triangle spanning both hood halves can disappear beneath that fold.
    const source=mark.geometry.index?mark.geometry.toNonIndexed():mark.geometry.clone(),p=source.attributes.position,positions=[],uvs=[];
    for(let i=0;i<p.count;i+=3)for(const side of [-1,1]){
      const input=[0,1,2].map(j=>[p.getX(i+j),p.getY(i+j)]),out=[];
      for(let j=0;j<3;j++){
        const a=input[j],b=input[(j+1)%3],insideA=a[0]*side>=0,insideB=b[0]*side>=0;
        if(insideA)out.push(a);
        if(insideA!==insideB){const t=-a[0]/(b[0]-a[0]);out.push([0,a[1]+t*(b[1]-a[1])]);}
      }
      for(let j=1;j<out.length-1;j++){
        const a=out[0],b=out[j],c=out[j+1];if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-10)continue;
        for(const k of [0,j,j+1]){const [x,v]=out[k],z=-.965-v;positions.push(x,hoodY(x,z)+.0025,z);uvs.push(x,v);}
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeVertexNormals();source.dispose();mark.geometry.dispose();mark.geometry=g;return mark;
  }
  // Exterior insignia have their own batch so the instrument faces stay intact.
  assembly='markings';
  projectHoodMark(star('flat white painted hood star',.274,white));
  projectHoodMark(mesh('flat painted hood recognition ring',new THREE.RingGeometry(.318,.332,64),white));
  for(const side of [-1,1]){
    const bodyStar=star('small white rear-quarter star',.127,white);bodyStar.position.set(side*.688,.891,1.080);bodyStar.rotation.y=side*Math.PI/2;
  }
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=768;c.height=256;const ctx=c.getContext('2d');
    if(ctx){
      ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#dedfc7';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 75px monospace';ctx.fillText('U.S.A.',384,60,742);ctx.font='bold 110px monospace';ctx.fillText('2035706',384,173,742);
      // Subtle stencil bridges, with the family-inspired serial kept clear of
      // the physical hood latches on both sides.
      ctx.clearRect(165,22,3,72);ctx.clearRect(381,22,3,72);ctx.clearRect(589,22,3,72);
      for(const x of [89,187,286,384,482,581,679])ctx.clearRect(x,123,3,101);
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      const m=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.95,side:THREE.DoubleSide});m.name='Jeep authored stencil lettering';
      for(const side of [-1,1]){
        const label=mesh('unclipped two-line U.S.A. hood stencil',new THREE.PlaneGeometry(.540,.157),m,work,false);label.position.set(side*.552,.938,-.875);label.rotation.y=side*Math.PI/2;
      }
    }
  }

  // The turret must never share a batch with body parts, even when their
  // paint is identical. Hiding its parent then removes both render and shadows.
  work.updateMatrixWorld(true);
  const before=new THREE.Box3().setFromObject(work),groundOffset=-before.min.y;
  const batches=new Map();
  work.traverse(o=>{
    if(!o.isMesh)return;
    const part=o.userData.vehicleAssembly;
    const key=part+'-'+o.material.uuid+'-'+Number(o.castShadow)+'-'+Number(o.receiveShadow);
    if(!batches.has(key))batches.set(key,{part,material:o.material,cast:o.castShadow,receive:o.receiveShadow,parts:[],positions:[],normals:[],uvs:[]});
    const batch=batches.get(key),g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);g.translate(0,groundOffset,0);
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;batch.parts.push(o.name);
    for(let i=0;i<p.count;i++){batch.positions.push(p.getX(i),p.getY(i),p.getZ(i));batch.normals.push(n.getX(i),n.getY(i),n.getZ(i));batch.uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);}
    g.dispose();
  });
  const group=new THREE.Group();group.name='WWII green army Jeep';
  const bodyGroup=new THREE.Group();bodyGroup.name='Jeep body and driving fittings';
  const turretGroup=new THREE.Group();turretGroup.name='Child-view Jeep turret';
  turretGroup.userData={visibleTo:'child',vehicleAssembly:'turret',decorative:true};
  const markings=new THREE.Group();markings.name='Jeep exterior stars and lettering';
  markings.userData={visibleTo:'child',vehicleAssembly:'markings'};
  group.add(bodyGroup,turretGroup,markings);
  for(const batch of batches.values()){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));g.computeBoundingSphere();
    const o=new THREE.Mesh(g,batch.material);o.name=batch.parts[0];o.userData.parts=batch.parts;o.userData.vehicleAssembly=batch.part;o.castShadow=batch.cast;o.receiveShadow=batch.receive;
    (batch.part==='markings'?markings:batch.part==='turret'?turretGroup:bodyGroup).add(o);
  }
  work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  const bounds=new THREE.Box3().setFromObject(group),size=bounds.getSize(new THREE.Vector3());
  const dimensions={length:size.z,width:size.x,height:size.y,wheelbase:2.032,bodyWidth:1.575,nominalLength:3.35};
  const referenceNotes=[
    {source:'Jeep official 1940s history',url:'https://www.jeep.com/history/1940s.html',note:'Willys MB identity, 1941–45 period, compact open body, and historical vehicle-mounted guns.'},
    {source:'Estrella Warbirds Museum, 1941 Willys MB',url:'https://ewarbirds.org/exhibits/vehicles/1941-willys-mb-jeep/',note:'132.25-inch overall length and 80-inch wheelbase used as approximate scale anchors. Museum width figures vary, so the 1.575 m body width remains a modeling estimate.'},
    {source:'Tucson Military Vehicle Museum, Willys MB',url:'https://www.tucsonmilitaryvehicle.org/exhibit/willys-mb-%C2%BC-ton-4x4-jeep/',note:'Period exhibit and open cabin arrangement. Overall mesh bounds include the mirror, spare tire, and decorative gun.'},
    {source:'Matt Riesmeyer, 1943 Willys MB detail photographs',url:'https://warwheels.net/JeepWillysMBriesmeyer.html',note:'Photographed MB grille openings, recessed lamps, left-side shovel stowage, steel wheels, open tub edges, split windshield and wipers guided the authored visual detail. No reference photograph is embedded in the model.'},
    {source:'Patrick Keenan, First Infantry Division Museum Jeep photographs',url:'https://warwheels.net/JeepKEENAN.html',note:'Museum vehicle photographs consulted for the compact wartime silhouette and exterior fittings.'},
    {source:'Modeling note',note:'Original authored geometry, canvas weave, dial artwork and insignia. Imagined hood serial, gauge/data-plate layout, exact shade, stowed accessories, and decorative gun silhouette are not claimed to match Jared’s particular Jeep.'},
  ];
  group.userData.vehicle='WWII Willys MB-style army Jeep';group.userData.dimensions=dimensions;group.userData.referenceNotes=referenceNotes;group.userData.decorativeGun=true;
  group.userData.modelRevision='Detailed MB-style exterior and cabin, December 2026';
  group.userData.localBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
  group.userData.decorativeGunVisibility='child';
  let perspective='parent';
  function setPerspective(role){
    if(!['baby','child','parent'].includes(role))throw new RangeError('Choose Baby, Child or Parent.');
    perspective=role;markings.visible=turretGroup.visible=role!=='parent';group.userData.perspective=role;
    return role;
  }
  setPerspective(perspective);
  return {group,bodyGroup,turretGroup,dimensions,referenceNotes,setPerspective,getPerspective:()=>perspective};
}
