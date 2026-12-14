/* Original metre-scale 1982 U.S. Volvo 240 geometry, with no downloaded model assets. */
import {carTools} from './vehicle-kit.js';

const VOLVO_PRESS_KIT='https://www.240.se/litteratur/pressrelease1982.pdf';
const VOLVO_US_BROCHURE='https://www.auto-brochures.com/makes/Volvo/240/Volvo_US%20240_1982.pdf';

export function buildVolvo(THREE,options={}){
  const wagon=options.bodyStyle==='wagon';
  const c=carTools(THREE,'1982 tan Volvo 240',0xc8b58a),m=c.mats;
  const wb=2.64922,zs=[-1.36,-1.36+wb],r=.319;
  const roofY=wagon?1.4605:1.42748;

  // Small exterior fittings use a lower subdivision count than hero bodywork.
  function softBox(label,x,y,z,w,h,d,radius,material){
    radius=Math.min(radius,w*.49,h*.49,d*.49);
    const geometry=new THREE.BoxGeometry(w,h,d,3,3,3),position=geometry.attributes.position,normal=geometry.attributes.normal;
    const point=new THREE.Vector3(),core=new THREE.Vector3(),direction=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i);
      core.set(THREE.MathUtils.clamp(point.x,-w/2+radius,w/2-radius),THREE.MathUtils.clamp(point.y,-h/2+radius,h/2-radius),THREE.MathUtils.clamp(point.z,-d/2+radius,d/2-radius));
      direction.copy(point).sub(core).normalize();point.copy(core).addScaledVector(direction,radius);
      position.setXYZ(i,point.x,point.y,point.z);normal.setXYZ(i,direction.x,direction.y,direction.z);
    }
    const mesh=c.add(label,geometry,material);mesh.position.set(x,y,z);return mesh;
  }

  // The rear name and trim marks are individual shallow raised letters.
  // Their simple paths also keep the lettering visible without a canvas DOM.
  function raisedWord(label,text,x,y,z,width,height,material=m.chrome){
    const widths={V:1,O:.95,L:.76,D:.95},gap=.22;
    const total=[...text].reduce((n,ch)=>n+widths[ch],0)+gap*(text.length-1),sx=width/total;
    function oval(Path,left,bottom,right,top,r){
      const p=new Path();p.moveTo(left+r,bottom);p.lineTo(right-r,bottom);
      p.quadraticCurveTo(right,bottom,right,bottom+r);p.lineTo(right,top-r);
      p.quadraticCurveTo(right,top,right-r,top);p.lineTo(left+r,top);
      p.quadraticCurveTo(left,top,left,top-r);p.lineTo(left,bottom+r);
      p.quadraticCurveTo(left,bottom,left+r,bottom);p.closePath();return p;
    }
    let cursor=-width/2;
    for(const ch of text){
      let shape=new THREE.Shape();
      if(ch==='O'){
        shape=oval(THREE.Shape,0,0,.95,1,.24);
        shape.holes.push(oval(THREE.Path,.18,.18,.77,.82,.13));
      }else if(ch==='D'){
        shape.moveTo(0,0);shape.lineTo(.43,0);shape.bezierCurveTo(.78,0,.95,.18,.95,.5);
        shape.bezierCurveTo(.95,.82,.78,1,.43,1);shape.lineTo(0,1);shape.closePath();
        const hole=new THREE.Path();hole.moveTo(.18,.18);hole.lineTo(.40,.18);
        hole.bezierCurveTo(.65,.18,.76,.28,.76,.5);hole.bezierCurveTo(.76,.72,.65,.82,.40,.82);
        hole.lineTo(.18,.82);hole.closePath();shape.holes.push(hole);
      }else{
        const points=ch==='V'?[[0,1],[.20,1],[.50,.19],[.80,1],[1,1],[.61,0],[.39,0]]:
          [[0,1],[.18,1],[.18,.18],[.76,.18],[.76,0],[0,0]];
        shape.moveTo(...points[0]);for(const p of points.slice(1))shape.lineTo(...p);shape.closePath();
      }
      const geometry=new THREE.ExtrudeGeometry(shape,{depth:.0018,bevelEnabled:true,bevelSize:.005,bevelThickness:.00025,bevelSegments:1,curveSegments:4});
      geometry.scale(sx,height,1);geometry.translate(cursor,-height/2,0);
      const letter=c.add(label+' '+ch,geometry,material);letter.position.set(x,y,z);
      cursor+=(widths[ch]+gap)*sx;
    }
  }

  // +Y is up; the radiator is at -Z. Winding is made explicit on body skins.
  function outward(label,points,material,hint){
    const a=new THREE.Vector3(...points[0]),b=new THREE.Vector3(...points[1]),d=new THREE.Vector3(...points[2]);
    if(b.sub(a).cross(d.sub(a)).dot(new THREE.Vector3(...hint))<0)points=[...points].reverse();
    return c.face(label,points,material);
  }
  function roundedLoop(points,amount=.09){
    const loop=[];
    for(let i=0;i<points.length;i++){
      const p=new THREE.Vector3(...points[i]);
      const a=p.clone().lerp(new THREE.Vector3(...points[(i+points.length-1)%points.length]),amount);
      const b=p.clone().lerp(new THREE.Vector3(...points[(i+1)%points.length]),amount);
      for(let k=0;k<4;k++){
        const t=k/3,q=a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(p,2*(1-t)*t).addScaledVector(b,t*t);
        loop.push(q.toArray());
      }
    }
    return loop;
  }
  function glass(label,points,normal,round=.08){
    const loop=roundedLoop(points,round);
    outward(label,loop,m.glass,normal);
    c.lineLoop(label+' rubber glazing gasket',loop,.024,m.black);
    const bright=loop.map(p=>p.map((v,i)=>v+normal[i]*.007));
    c.lineLoop(label+' fine chrome glazing surround',bright,.008,m.chrome);
  }
  function loft(label,sections,material=m.paint){
    const points=sections.flat(),width=sections[0].length,indices=[];
    for(let row=0;row<sections.length-1;row++)for(let col=0;col<width-1;col++){
      const a=row*width+col,b=a+1,d=a+width,e=d+1;
      indices.push(a,d,b,b,d,e);
    }
    return c.surface(label,points,indices,material);
  }
  function sidePoint(sign,z,y,offset=0){
    return [sign*(.751-(y-.976)*.080/.40+offset),y,z];
  }
  function sideWindow(label,sign,zy){glass(label,zy.map(([z,y])=>sidePoint(sign,z,y,.002)),[sign,0,0],.065);}

  const profile=[
    {z:-2.31,w:.77,y:.878},{z:-2.11,w:.851,y:.916},
    {z:-1.33,w:.8547,y:.937},{z:-.67,w:.845,y:.958},
    {z:1.28,w:.845,y:.945},{z:2.10,w:.835,y:.913},
    {z:2.31,w:.78,y:.878}
  ];
  c.box('Volvo underbody',0,.35,0,1.29,.14,4.42,m.black);
  c.sidePanels(profile,zs,r,.374,.31);

  // A broad, gently raised hood centre and dropped outer fender shoulders are
  // more characteristic of the pre-1986 240 than a featureless rectangular slab.
  const hoodSections=profile.slice(0,4).map(p=>[
    [-p.w,p.y,p.z],[-p.w+.035,p.y+.009,p.z],[-.61,p.y+.011,p.z],
    [-.55,p.y+.010,p.z],[-.51,p.y+.029,p.z],[-.45,p.y+.034,p.z],
    [0,p.y+.037,p.z],[.45,p.y+.034,p.z],[.51,p.y+.029,p.z],
    [.55,p.y+.010,p.z],[.61,p.y+.011,p.z],[p.w-.035,p.y+.009,p.z],[p.w,p.y,p.z]
  ]);
  loft('Volvo raised bonnet and rounded fender shoulders',hoodSections);
  outward('Volvo hood leading rolled edge',[
    [-.77,.878,-2.31],[.77,.878,-2.31],[.72,.900,-2.31],[.50,.907,-2.31],
    [0,.915,-2.31],[-.50,.907,-2.31],[-.72,.900,-2.31]
  ],m.paint,[0,0,-1]);
  for(const s of [-1,1]){
    c.beam('Volvo raised hood shoulder crease',[s*.525,.910,-2.24],[s*.525,.985,-.735],.005,m.paintShadow);
    c.beam('Volvo hood shut line',[s*.563,.902,-2.23],[s*.563,.973,-.73],.005,m.seam);
  }
  c.beam('Volvo rear bonnet shut line',[-.56,.981,-.725],[.56,.981,-.725],.005,m.seam);
  softBox('Volvo cowl ventilation recess',0,.991,-.719,1.06,.015,.090,.006,m.paintShadow);
  for(let k=-25;k<=25;k++)c.box('Volvo cowl ventilation slot',k*.019,.999,-.718,.004,.002,.055,m.black);

  const rearBase=wagon?2.15:1.30;
  const trunkSlices=[{z:rearBase,w:.835,y:.945},{z:2.10,w:.835,y:.922},{z:2.25,w:.811,y:.912},{z:2.31,w:.78,y:.882}];
  if(wagon)trunkSlices.splice(1,1);
  loft('Volvo softly rolled luggage deck',trunkSlices.map(p=>[
    [-p.w,p.y-.018,p.z],[-p.w+.027,p.y+.001,p.z],[-.68,p.y+.016,p.z],
    [0,p.y+.021,p.z],[.68,p.y+.016,p.z],[p.w-.027,p.y+.001,p.z],[p.w,p.y-.018,p.z]
  ]));
  softBox('Volvo full width front panel',0,.748,-2.289,1.55,.320,.075,.018,m.paint);
  softBox('Volvo full width rear panel',0,.744,2.289,1.55,.324,.075,.018,m.paint);
  c.box('Volvo front lower valance',0,.50,-2.28,1.51,.27,.09,m.paint);
  c.box('Volvo rear lower valance',0,.50,2.28,1.51,.27,.09,m.paint);

  for(const s of [-1,1]){
    c.box('Volvo inner door upholstery',s*.775,.66,.25,.035,.42,1.83,m.interiorDark);
    outward('Volvo rounded window shoulder',[
      [s*.845,.947,-.66],[s*.792,.965,-.66],[s*.751,.976,-.66],
      [s*.751,.976,rearBase],[s*.793,.953,rearBase],[s*.835,.931,rearBase]
    ],m.paint,[s,1,0]);
    // The period's narrow black-and-bright side moulding sits below the handles.
    c.beam('Volvo side protection moulding',[s*.854,.838,-2.11],[s*.847,.838,2.10],.019,m.black,.013);
    c.beam('Volvo side moulding chrome insert',[s*.862,.844,-2.11],[s*.855,.844,2.10],.006,m.chrome,.007);
    c.beam('Volvo dark rocker edge',[s*.850,.332,-.88],[s*.850,.332,.91],.030,m.black,.016);
    for(const z of [-.67,.32])c.beam('Volvo four-door panel shut line',[s*.856,.944,z],[s*.856,.350,z],.0055,m.seam);
    const rearDoor=[[s*.854,.943,1.27],[s*.855,.823,1.19],[s*.856,.708,1.07],[s*.856,.586,.946],[s*.856,.350,.912]];
    for(let k=1;k<rearDoor.length;k++)c.beam('Volvo rear door curved wheel-arch shut line',rearDoor[k-1],rearDoor[k],.0055,m.seam);
    c.beam('Volvo door sill seam',[s*.854,.349,-.67],[s*.854,.349,.91],.0055,m.seam);
    for(const z of [.16,1.075]){
      softBox('Volvo recessed door handle',s*.864,.880,z,.022,.049,.139,.008,m.black);
      c.box('Volvo door handle bright upper lip',s*.879,.891,z,.009,.013,.116,m.chrome);
      c.box('Volvo door handle finger grip',s*.880,.880,z,.010,.010,.106,m.dullMetal);
    }
    c.cylinder('Volvo front door key barrel',s*.868,.818,.14,.010,.010,m.chrome,'x',12);
    c.cylinder('Volvo door key slot',s*.875,.818,.14,.004,.002,m.black,'x',8);

    // The factory rectangular mirrors are black, mounted on short angled bases.
    c.beam('Volvo black mirror stalk',[s*.760,1.004,-.551],[s*.869,1.040,-.521],.038,m.black,.046);
    const mirror=softBox('Volvo black rectangular mirror housing',s*.908,1.054,-.520,.139,.091,.146,.016,m.black);
    mirror.rotation.y=s*.13;
    const mirrorGlass=softBox('Volvo inset mirror glass',s*.906,1.056,-.443,.111,.059,.006,.002,m.dullMetal);
    mirrorGlass.rotation.y=s*.13;
  }

  // The roof has a rolled perimeter and a shallow transverse crown. The glass
  // opening is independent of the broad painted C-pillar, including the little
  // fixed quarter pane behind each rear door's winding window.
  const rearRoof=wagon?1.99:.91;
  const roofZ=[-.30,-.24,-.08,wagon?1.77:.69,wagon?1.96:.86,rearRoof+.01];
  const crown=[roofY-.035,roofY-.010,roofY,roofY-.001,roofY-.016,roofY-.040];
  const xProfile=[-.714,-.706,-.685,-.640,-.49,0,.49,.640,.685,.706,.714];
  const drop=[.054,.035,.017,.006,.001,0,.001,.006,.017,.035,.054];
  loft('Volvo smoothly crowned steel roof',roofZ.map((z,i)=>xProfile.map((x,j)=>[x,crown[i]-drop[j],z])));
  const sideTop=roofY-.067;
  for(const s of [-1,1]){
    outward('Volvo painted A pillar',[
      sidePoint(s,-.706,.977),sidePoint(s,-.286,sideTop+.010),
      sidePoint(s,-.201,sideTop),sidePoint(s,-.626,.977)
    ],m.paint,[s,0,0]);
    c.beam('Volvo slender black B pillar',sidePoint(s,.32,.978,.005),sidePoint(s,.32,sideTop,.005),.042,m.black,.033);
    sideWindow('Volvo front door window',s,[[-.622,.982],[-.207,sideTop], [.293,sideTop],[.293,.982]]);
    const rearDoorTop=wagon?.940:.710,quarterTop=wagon?1.185:.791,quarterBottom=wagon?1.24:1.211;
    sideWindow('Volvo rear door winding window',s,[[.351,.982],[.351,sideTop],[rearDoorTop,sideTop],[.929,.982]]);
    sideWindow('Volvo rear door fixed quarter light',s,[[.953,.982],[rearDoorTop+.023,sideTop],[quarterTop,sideTop-.007],[quarterBottom,.982]]);
    c.beam('Volvo rear quarter light divider',sidePoint(s,.940,.983,.006),sidePoint(s,rearDoorTop+.010,sideTop,.006),.018,m.black);
    const cBase=wagon?2.15:1.30;
    if(wagon){
      outward('Volvo wagon painted C pillar',[
        sidePoint(s,1.251,.977),sidePoint(s,1.206,sideTop),sidePoint(s,1.290,sideTop),sidePoint(s,1.315,.977)
      ],m.paint,[s,0,0]);
      outward('Volvo wagon painted D pillar',[
        sidePoint(s,2.087,.977),sidePoint(s,1.968,sideTop),[s*.708,sideTop+.005,2.0],[s*.785,.956,2.24],[s*.751,.976,2.15]
      ],m.paint,[s,0,0]);
    }else{
      outward('Volvo broad painted C pillar',[
        sidePoint(s,quarterBottom+.025,.977),sidePoint(s,quarterTop+.021,sideTop),
        [s*.708,sideTop+.005,rearRoof+.01],[s*.785,.956,cBase+.09],[s*.751,.976,cBase]
      ],m.paint,[s,0,0]);
    }
    c.beam('Volvo chrome roof rain gutter',[s*.713,sideTop+.025,-.245],[s*.713,sideTop+.025,rearRoof-.03],.010,m.chrome);
    c.beam('Volvo window sill bright trim',[s*.757,.974,-.647],[s*.757,.974,cBase],.015,m.chrome,.015);
    if(wagon){
      sideWindow('Volvo wagon cargo quarter glass',s,[[1.287,.982],[1.271,sideTop],[1.948,sideTop-.006],[2.073,.982]]);
      c.beam('Volvo wagon rear door pillar',sidePoint(s,1.26,.978),sidePoint(s,1.245,sideTop),.042,m.paint);
    }
  }
  const windshield=[[-.732,.991,-.685],[.732,.991,-.685],[.666,roofY-.064,-.276],[-.666,roofY-.064,-.276]];
  glass('Volvo broad curved-corner windshield',windshield,[0,0,-1],.08);
  const rearGlass=wagon?
    [[-.668,roofY-.067,2.005],[.668,roofY-.067,2.005],[.731,.988,2.153],[-.731,.988,2.153]]:
    [[-.659,roofY-.071,.922],[.659,roofY-.071,.922],[.733,.976,1.30],[-.733,.976,1.30]];
  glass('Volvo rear window',rearGlass,[0,0,1],.09);
  if(!wagon){
    for(let k=0;k<8;k++){
      const f=.15+k*.085,y=(roofY-.071)*(1-f)+.976*f,z=.923*(1-f)+1.301*f;
      c.beam('Volvo rear glass heater filament',[-.619-.05*f,y,z+.004],[.619+.05*f,y,z+.004],.0016,m.paintShadow);
    }
    for(const s of [-1,1])c.beam('Volvo trunk lid side seam',[s*.675,.965,1.34],[s*.675,.934,2.21],.005,m.seam);
    c.beam('Volvo trunk lid rear seam',[-.675,.929,2.23],[.675,.929,2.23],.005,m.seam);
  }
  for(const x of [-.39,.25]){
    c.cylinder('Volvo windshield wiper pivot',x,.999,-.692,.014,.015,m.black,'y',12);
    c.beam('Volvo windshield wiper arm',[x,1.010,-.690],[x+.19,1.058,-.639],.010,m.black);
    c.beam('Volvo windshield wiper blade',[x+.09,1.056,-.648],[x+.36,1.056,-.648],.014,m.black);
  }
  c.box('Volvo inside rear-view mirror',0,roofY-.14,-.13,.184,.052,.032,m.black);
  c.seats({frontZ:-.05,rearZ:.76,width:.51,seatY:.56,headY:1.18});
  c.dashboard(.919,-.58);
  c.badge('Volvo steering wheel lettering','VOLVO',-.39,1.019,-.227,.057,.014,{color:'#deded2',font:'600 80px sans-serif'});

  // 1982 U.S. cars have FOUR wide rectangular sealed beams. The bright lower
  // trim panel and outer vertical parking/indicator lenses complete this face.
  softBox('Volvo black radiator grille',0,.752,-2.329,.690,.286,.040,.015,m.black);
  for(const x of [-.355,.355])softBox('Volvo grille bright side rim',x,.752,-2.355,.019,.297,.020,.008,m.chrome);
  for(const y of [.604,.901])softBox('Volvo grille bright cross rim',0,y,-2.355,.719,.019,.020,.008,m.chrome);
  for(let k=-9;k<=9;k++)c.box('Volvo narrow vertical grille bar',k*.0345,.752,-2.358,.006,.271,.010,m.dullMetal);
  for(const y of [.667,.837])c.box('Volvo grille recessed horizontal brace',0,y,-2.350,.681,.006,.008,m.black);
  c.beam('Volvo diagonal grille slash',[.328,.624,-2.372],[-.328,.879,-2.372],.021,m.chrome,.013);
  softBox('Volvo period grille emblem backing',0,.752,-2.384,.080,.090,.013,.005,m.black);
  c.torus('Volvo ironmark ring',0,.747,-2.396,.026,.0037,m.chrome,'z',24);
  c.beam('Volvo ironmark arrow',[.015,.765,-2.397],[-.030,.785,-2.397],.005,m.chrome,.005);
  c.beam('Volvo ironmark arrow upper tip',[-.030,.785,-2.397],[-.016,.784,-2.397],.004,m.chrome,.004);
  c.beam('Volvo ironmark arrow side tip',[-.030,.785,-2.397],[-.029,.772,-2.397],.004,m.chrome,.004);
  c.badge('Volvo grille name badge','VOLVO',0,.754,-2.401,.070,.020,{rotation:[0,Math.PI,0],background:'#202523',color:'#d6dacf',font:'700 90px Georgia,serif'});
  for(const s of [-1,1]){
    softBox('Volvo paired headlamp black housing',s*.575,.753,-2.323,.410,.277,.039,.014,m.black);
    softBox('Volvo paired headlamp bright bezel',s*.575,.753,-2.346,.396,.262,.017,.007,m.chrome);
    for(const offset of [-.097,.097]){
      const x=s*.575+offset;
      softBox('Volvo rectangular sealed beam dark gasket',x,.791,-2.360,.184,.150,.023,.009,m.black);
      softBox('Volvo rectangular sealed beam chrome lip',x,.791,-2.371,.175,.139,.016,.007,m.chrome);
      softBox('Volvo wide rectangular sealed beam glass',x,.791,-2.380,.160,.117,.026,.011,m.lamp);
      c.beam('Volvo headlamp horizontal reflector',[x-.060,.781,-2.394],[x+.060,.781,-2.394],.013,m.plate,.002);
      for(let k=-3;k<=3;k++)c.box('Volvo sealed beam vertical lens fluting',x+k*.020,.792,-2.394,.0015,.101,.002,m.dullMetal);
      for(const y of [.768,.813])c.box('Volvo sealed beam horizontal lens fluting',x,y,-2.394,.145,.0015,.002,m.dullMetal);
    }
    softBox('Volvo lower headlamp bright trim panel',s*.575,.661,-2.361,.370,.054,.023,.006,m.chrome);
    for(let k=-6;k<=6;k++)c.box('Volvo lower headlamp trim fluting',s*.575+k*.025,.661,-2.374,.0015,.042,.002,m.dullMetal);
    softBox('Volvo front corner light black surround',s*.800,.751,-2.306,.075,.276,.063,.012,m.black);
    softBox('Volvo front corner clear indicator lens',s*.800,.770,-2.345,.058,.220,.030,.010,m.lamp);
    softBox('Volvo front corner amber lower lens',s*.800,.669,-2.347,.058,.051,.032,.008,m.amber);
    softBox('Volvo front side amber reflector',s*.842,.684,-2.207,.019,.071,.092,.007,m.amber);
  }

  // The long aluminium impact rails have thick black rubber faces and soft end
  // returns, rather than the short painted bumpers of the later 240 facelift.
  for(const end of [-1,1]){
    softBox('Volvo black impact bumper body',0,.469,end*2.3545,1.680,.184,.1745,.025,m.black);
    softBox('Volvo exposed aluminium bumper upper rail',0,.530,end*2.419,1.651,.038,.044,.015,m.chrome);
    c.box('Volvo broad bumper rubber rubbing strip',0,.474,end*2.4415,1.652,.057,.0065,m.rubber);
    c.box('Volvo bumper lower fine bright edge',0,.398,end*2.431,1.617,.007,.008,m.dullMetal);
    for(const s of [-1,1]){
      softBox('Volvo rounded bumper end return',s*.814,.469,end*2.268,.075,.184,.286,.022,m.black);
      softBox('Volvo bumper side bright upper edge',s*.851,.530,end*2.285,.009,.032,.230,.004,m.chrome);
    }
    for(const x of [-.354,.354])softBox('Volvo rubber bumper vertical impact block',x,.470,end*2.432,.054,.147,.025,.009,m.black);
  }
  if(wagon){
    for(const s of [-1,1]){
      softBox('Volvo wagon vertical rear lamp housing',s*.749,.796,2.325,.163,.386,.036,.012,m.black);
      for(let k=0;k<3;k++)softBox('Volvo wagon rear lamp lens',s*.749,.681+k*.115,2.348,.137,.105,.016,.006,k===2?m.amber:m.red);
    }
    c.box('Volvo wagon tailgate handle',0,.925,2.333,.22,.035,.029,m.black);
    c.beam('Volvo rear wiper',[-.02,1.05,2.174],[.30,1.17,2.174],.012,m.black);
  }else{
    for(const s of [-1,1]){
      softBox('Volvo six-segment tail lamp black border',s*.566,.747,2.320,.445,.222,.035,.011,m.black);
      for(let row=0;row<2;row++)for(let col=0;col<3;col++){
        const material=row===1&&col===2?m.amber:row===1&&col===0?m.lamp:m.red;
        softBox('Volvo six-segment tail lamp lens',s*(.424+col*.139),.694+row*.106,2.344,.128,.096,.018,.006,material);
        for(let k=-2;k<=2;k++)c.box('Volvo rear lens horizontal prism line',s*(.424+col*.139),.694+row*.106+k*.015,2.354,.115,.0015,.002,m.dullMetal);
      }
      softBox('Volvo tail lamp side wrap',s*.819,.747,2.234,.025,.206,.148,.010,m.red);
    }
    c.cylinder('Volvo trunk push button lock',0,.878,2.332,.014,.015,m.chrome,'z',16);
  }
  // IMG_0312 and Jared's account place VOLVO above the left rear lamp and
  // the DL trim mark on the right, as seen while standing behind the car.
  raisedWord('Volvo rear VOLVO chrome badge','VOLVO',-.499,.880,2.327,.295,.035);
  raisedWord('Volvo rear DL chrome badge','DL',.596,.880,2.327,.070,.035);
  softBox('Volvo rear registration light plinth',0,.823,2.327,.345,.024,.029,.006,m.black);
  c.textPlate('Volvo front plate','493-8TH',0,.449,-2.445,.305,.114,Math.PI);
  c.textPlate('Volvo rear plate','493-8TH',0,.747,2.357,.305,.114);
  const fuel=[[.843,.862,1.756],[.843,.862,1.958],[.843,.695,1.958],[.843,.695,1.756]];
  c.lineLoop('Volvo right rear quarter fuel flap seam',roundedLoop(fuel,.12),.004,m.seam);
  c.box('Volvo fuel flap finger recess',.848,.775,1.940,.008,.024,.012,m.black);
  c.cylinder('Volvo rear aerial base',-.695,.956,1.829,.022,.024,m.black,'y',16);
  c.beam('Volvo telescopic radio aerial',[-.695,.967,1.829],[-.706,1.534,1.843],.006,m.chrome);
  c.sphere('Volvo aerial rounded tip',-.706,1.536,1.843,.007,.007,.007,m.black);
  c.cylinder('Volvo exhaust tailpipe',-.53,.24,2.17,.028,.42,m.dullMetal,'z',12);
  c.wheels(zs,1.418,r,.184,{capStyle:'dish',capLabel:'VOLVO'});

  // Thin white rubber flaps follow Jared's correction. The two rear flaps
  // have a small dark footer so the specified white VOLVO letters read clearly.
  // Mounts stay behind the tire sweep and inside the existing body/mirror box.
  const flapWhite=c.material('Volvo white rubber mudflaps',0xe8e8dd,.87);
  const flapLetters=c.material('Volvo mudflap white lettering',0xf6f6ef,.77);
  for(const [axle,wheelZ] of zs.entries())for(const side of [-1,1]){
    const x=side*.731,z=wheelZ+.350,rear=axle===1;
    const flap=new THREE.Shape();flap.moveTo(-.120,.465);flap.lineTo(.120,.465);
    flap.lineTo(.120,.114);flap.quadraticCurveTo(.120,.102,.108,.102);
    flap.lineTo(-.108,.102);flap.quadraticCurveTo(-.120,.102,-.120,.114);flap.closePath();
    const geometry=new THREE.ExtrudeGeometry(flap,{depth:.006,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,curveSegments:4});
    geometry.translate(0,0,-.003);
    const panel=c.add('Volvo '+(rear?'rear':'front')+' white mudflap',geometry,flapWhite);panel.position.set(x,0,z);
    c.box('Volvo mudflap upper mounting strip',x,.462,z,.246,.016,.014,m.black);
    if(rear){
      softBox('Volvo rear mudflap dark footer',x,.126,z+.0045,.221,.040,.003,.001,m.black);
      raisedWord('Volvo rear mudflap bottom VOLVO','VOLVO',x,.126,z+.0062,.185,.022,flapLetters);
    }
  }

  const dimensions={length:4.8895,width:1.70942,height:roofY,wheelbase:wb,widthWithMirrors:1.96225};
  const model=c.finish(dimensions,[
    {url:VOLVO_PRESS_KIT,source:'Volvo of America Corporation, 1982 passenger-car press kit, Dimensions page',
      basis:'192.5 in length, 67.3 in body width, 104.3 in wheelbase, 56.2 in sedan or 57.5 in wagon roof height. Radio aerial extends above the quoted body height.'},
    {url:VOLVO_US_BROCHURE,source:'Volvo of America Corporation, original 1982 U.S. 240 brochure, pages 3 and 5',
      basis:'Raised bonnet, U.S. quad rectangular sealed beams and lower bright trim panels, narrow vertical grille with diagonal slash and ironmark, large aluminium/rubber impact bumpers, black mirrors, four-door quarter glazing, chrome window surrounds and bright steel wheelcaps.'},
    {source:'Jared’s corrections and rear-view photograph IMG_0312.jpeg',basis:'Registration 493-8TH, white mudflaps with white VOLVO lettering at the bottom of the rear pair, and chrome VOLVO at upper left with DL at upper right. The narrow dark mudflap footer provides contrast for the requested white lettering; exact fitting dimensions are estimated.'},
    {note:`Tan 1982 Volvo 240 DL ${wagon?'station wagon':'four-door sedan'} is the current family-car interpretation. The engine and exact paint shade remain unconfirmed. No sunroof is assumed. Detail geometry is original and uses no redistributed reference photographs.`}
  ]);
  model.group.userData.vehicle.familyDetails={registration:'493-8TH',rearBadges:{left:'VOLVO',right:'DL'},mudflaps:{color:'white',count:4,rearFooterText:'VOLVO',letterColor:'white'},sourcePhoto:'IMG_0312.jpeg'};
  for(const mesh of model.group.children)if(mesh.userData.parts?.some(part=>/^Volvo (front|rear) plate$/.test(part)))mesh.material.name='Family Volvo Texas registration 493-8TH';
  return model;
}
