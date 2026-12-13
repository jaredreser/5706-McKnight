import {carTools} from './vehicle-kit.js';

/* Jared's yellow 1973 Duster, interpreted from IMG_0266, IMG_0268 and IMG_0269.
 * Metre dimensions are approximate. The body is independent of the later
 * Mustang: long coupe doors, a rounded fastback roof and raised rear quarters.
 * Nose is local -Z. No live reflections or external model assets are needed. */
export function buildPlymouthDuster(THREE){
  const c=carTools(THREE,'1973 yellow Plymouth Duster',0xf2cc40),m=c.mats;
  m.paint.name='Duster warm yellow enamel';m.paintShadow.name='Duster inset yellow enamel';
  m.black.color.setHex(0x171b1b);m.seam.color.setHex(0x625730);
  m.interior.color.setHex(0xcccdbd);m.interior.name='Duster pale ivory upholstery';
  m.interiorDark.color.setHex(0x343735);m.interiorDark.name='Duster charcoal dashboard and carpet';
  m.glass.color.setHex(0x99aaa2);m.glass.opacity=.30;
  const stripe=c.material('Duster black side racing stripe',0x111617,.66,.08);
  const pleat=c.material('Duster ivory seat stitching',0xaeb3a4,.92);
  const wheelMetal=c.material('Duster five spoke satin alloy',0x858c8a,.29,.74);
  const wb=2.743,wheelZ=[-wb/2,wb/2],radius=.325;
  const round=(label,x,y,z,w,h,d,r,mat=m.paint)=>c.roundedBox(label,x,y,z,w,h,d,r,mat);
  function outward(mesh,axis,sign=1){
    const g=mesh.geometry,p=g.attributes.position;
    if(!g.index)g.setIndex(Array.from({length:p.count},(_,i)=>i));
    const a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3();
    for(let k=0;k<g.index.count;k+=3){
      const ia=g.index.getX(k),ib=g.index.getX(k+1),ic=g.index.getX(k+2);
      a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib).sub(a);d.fromBufferAttribute(p,ic).sub(a);
      if(b.cross(d)[axis]*sign<0){g.index.setX(k+1,ic);g.index.setX(k+2,ib);}
    }
    g.computeVertexNormals();return mesh;
  }
  function patch(label,rows,mat=m.paint,axis='y',sign=1){
    const points=rows.flat(),indices=[],columns=rows[0].length;
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<columns-1;j++){
      const a=i*columns+j,b=a+columns;indices.push(a,b,a+1,b,b+1,a+1);
    }
    return outward(c.surface(label,points,indices,mat),axis,sign);
  }
  const profile=[
    {z:-2.36,w:.828,y:.947},{z:-2.17,w:.899,y:.982},{z:-1.76,w:.925,y:.997},
    {z:-1.37,w:.929,y:1.004},{z:-.68,w:.907,y:1.008},{z:.35,w:.908,y:1.004},
    {z:.89,w:.925,y:1.032},{z:1.40,w:.936,y:1.057},{z:1.92,w:.914,y:1.029},{z:2.35,w:.849,y:.974},
  ];
  const sample=(z,key)=>{
    for(let i=1;i<profile.length;i++)if(z<=profile[i].z){const a=profile[i-1],b=profile[i],t=(z-a.z)/(b.z-a.z);return a[key]+(b[key]-a[key])*t;}
    return profile.at(-1)[key];
  };
  c.box('Duster low underbody',0,.32,0,1.44,.13,4.55,m.black);
  c.sidePanels(profile.map(p=>({...p,y:p.y-.06})),wheelZ,radius,.389,.288);
  for(const s of [-1,1]){
    patch('Duster rounded shoulder and raised rear quarter',profile.map(p=>[
      [s*p.w,p.y-.063,p.z],[s*(p.w-.004),p.y-.018,p.z],[s*(p.w-.048),p.y,p.z],
    ]),m.paint,'x',s);
  }
  function deck(label,slices,crown=.018){
    const us=[-1,-.95,-.80,-.56,0,.56,.80,.95,1];
    const rows=slices.map(p=>us.map(u=>[u*(p.w-.047),p.y+crown*(1-u*u)-.010*Math.exp(-(((Math.abs(u)-.77)/.12)**2)),p.z]));
    patch(label,rows);
    for(const row of [rows[0],rows.at(-1)])outward(c.face(label+' end return',[...row,[row.at(-1)[0],.76,row.at(-1)[2]],[row[0][0],.76,row[0][2]]],m.paint),'z',row===rows[0]?-1:1);
  }
  deck('Duster broad crowned hood',profile.filter(p=>p.z<=-.68));
  deck('Duster short rear luggage deck',[{z:1.65,w:sample(1.65,'w'),y:sample(1.65,'y')},...profile.filter(p=>p.z>1.65)],.010);
  round('Duster yellow front lower valance',0,.455,-2.34,1.64,.27,.12,.030);
  round('Duster yellow rear lower valance',0,.467,2.34,1.63,.27,.12,.030);

  for(const s of [-1,1]){
    // A broad main stripe and fine lower stripe follow the curved body, including
    // the rear-quarter rise. Their pointed nose ends match the side references.
    const stripeZ=[-2.25,-2.09,-1.76,-1.37,-.68,.35,.65,.89,1.14,1.40,1.92,2.26];
    const top=z=>sample(z,'y')-.085+(z>.45?.018:0);
    const span=z=>z< -2.1?.010:z< -2.0?.040:.067;
    patch('Duster broad black shoulder racing stripe',stripeZ.map(z=>[
      [s*(sample(z,'w')+.006),top(z),z],[s*(sample(z,'w')+.006),top(z)-span(z),z],
    ]),stripe,'x',s);
    patch('Duster fine black lower racing stripe',stripeZ.map(z=>[
      [s*(sample(z,'w')+.006),top(z)-span(z)-.020,z],[s*(sample(z,'w')+.006),top(z)-span(z)-.031,z],
    ]),stripe,'x',s);
    // Large two-door openings and the small lower rocker seam distinguish the
    // coupe from a four-door sedan without drawing heavy outlines everywhere.
    for(const z of [-.68,.77])c.beam('Duster long coupe door vertical shut line',[s*(sample(z,'w')+.008),.99,z],[s*(sample(z,'w')+.008),.342,z],.0055,m.seam);
    c.beam('Duster long coupe door lower shut line',[s*.916,.342,-.68],[s*.916,.342,.77],.0055,m.seam);
    c.beam('Duster rocker sill',[s*.915,.311,-.95],[s*.928,.311,.96],.022,m.paintShadow,.027);
    round('Duster chrome door pull',s*.927,.927,.56,.027,.030,.178,.008,m.chrome);
    c.cylinder('Duster door key barrel',s*.932,.881,.64,.010,.010,m.chrome,'x',10);
    round('Duster amber front side marker',s*.901,.474,-2.12,.012,.055,.177,.006,m.amber);
    round('Duster red rear side marker',s*.894,.507,2.08,.012,.050,.134,.005,m.red);
    c.beam('Duster painted mirror pedestal',[s*.804,1.005,-.52],[s*.961,1.062,-.52],.027,m.paint,.030);
    round('Duster yellow rounded mirror',s*.971,1.090,-.52,.150,.085,.168,.033);
    round('Duster side mirror dark gasket',s*.971,1.090,-.430,.129,.068,.012,.020,m.black);
    round('Duster side mirror silver face',s*.971,1.090,-.423,.114,.053,.006,.016,m.dullMetal);
    c.badge('Duster front fender script','Duster',s*.929,.752,-.98,.23,.048,{rotation:[0,s*Math.PI/2,0],color:'#c6c9be',font:'italic 600 82px Georgia,serif'});
  }

  // The Duster's curved fastback has long sloping back glass and a wide metal
  // sail panel around the rounded triangular rear quarter window.
  const baseY=1.014,roofY=1.343,frontBase=-.68,frontRoof=-.21,rearRoof=.69,rearBase=1.66,baseHalf=.792,roofHalf=.673;
  const roof=[];
  for(let i=0;i<=8;i++){
    const f=i/8,z=frontRoof-.035+(rearRoof-frontRoof+.070)*f,w=roofHalf+.021+.016*Math.sin(Math.PI*f);
    const row=[];for(let j=0;j<=14;j++){const u=-1+j/7;row.push([u*w,roofY+.009+.028*(1-u*u)+.010*Math.sin(Math.PI*f),z]);}roof.push(row);
  }
  patch('Duster smoothly crowned fastback roof',roof);
  for(const s of [-1,1])patch('Duster curved roof edge',roof.map(row=>{const p=row[s<0?0:row.length-1];return [[p[0],p[1],p[2]],[p[0]-s*.014,p[1]-.030,p[2]]];}),m.paint,'x',s);
  const windshield=[[-baseHalf,baseY,frontBase],[baseHalf,baseY,frontBase],[roofHalf,roofY,frontRoof],[-roofHalf,roofY,frontRoof]];
  c.face('Duster broad raked windshield',windshield,m.glass);c.lineLoop('Duster windshield black seal',windshield,.025,m.black);c.lineLoop('Duster windshield chrome surround',windshield,.011,m.chrome);
  const rearGlass=[[-roofHalf,roofY,rearRoof],[roofHalf,roofY,rearRoof],[.770,1.043,rearBase],[-.770,1.043,rearBase]];
  c.face('Duster long sloping rear windshield',rearGlass,m.glass);c.lineLoop('Duster rear glass black seal',rearGlass,.025,m.black);c.lineLoop('Duster rear glass thin chrome',rearGlass,.011,m.chrome);
  for(const s of [-1,1]){
    const door=[[s*.792,1.018,-.623],[s*.673,1.310,-.163],[s*.673,1.310,.452],[s*.792,1.018,.528]];
    c.face('Duster long front door glass',door,m.glass);c.lineLoop('Duster front glass black seal',door,.025,m.black);c.lineLoop('Duster thin front glass chrome',door,.010,m.chrome);
    c.beam('Duster body colored A pillar',[s*.802,1.012,frontBase],[s*.687,1.344,frontRoof],.044,m.paint,.050);
    c.beam('Duster slim B pillar',[s*.791,1.018,.564],[s*.677,1.344,.486],.044,m.black,.046);
    const quarter=[[s*.792,1.027,.612],[s*.681,1.307,.534],[s*.688,1.304,.720],[s*.719,1.238,.918],[s*.759,1.116,1.189],[s*.787,1.039,1.218]];
    c.face('Duster rounded triangular rear quarter glass',quarter,m.glass);c.lineLoop('Duster quarter window black gasket',quarter,.028,m.black);c.lineLoop('Duster quarter window fine chrome',quarter,.010,m.chrome);
    const outer=[[s*.850,1.003,.587],[s*.695,1.345,.490],[s*.706,1.345,.735],[s*.800,1.232,1.130],[s*.903,1.096,1.550],[s*.894,1.030,1.711]];
    for(let i=0;i<quarter.length;i++){const j=(i+1)%quarter.length;outward(c.face('Duster broad fastback sail panel',[outer[i],outer[j],quarter[j],quarter[i]],m.paint),'x',s);}
    outward(c.face('Duster C pillar to rear glass',[[s*.706,1.345,.735],[s*.673,1.343,.690],[s*.770,1.043,1.660],[s*.894,1.030,1.711],[s*.903,1.096,1.550],[s*.800,1.232,1.130]],m.paint),'x',s);
    patch('Duster window sill shoulder',[
      [[s*.792,1.014,-.68],[s*.859,1.007,-.68]],
      [[s*.792,1.014,.50],[s*.871,1.002,.50]],
      [[s*.794,1.035,1.20],[s*.887,1.046,1.20]],
    ]);
    c.beam('Duster roof rain gutter',[s*.703,1.345,-.245],[s*.703,1.345,.725],.012,m.chrome);
    c.beam('Duster chrome window sill',[s*.800,1.006,-.65],[s*.801,1.022,1.25],.015,m.chrome);
    round('Duster ivory door upholstery',s*.806,.771,.04,.035,.38,1.31,.012,m.interior);
    round('Duster door arm rest',s*.779,.805,.13,.057,.052,.37,.014,m.interiorDark);
  }
  for(const x of [-.42,.27]){
    c.beam('Duster windshield wiper arm',[x,1.034,-.682],[x+.13,1.080,-.596],.010,m.black);
    c.beam('Duster windshield wiper blade',[x+.025,1.047,-.658],[x+.27,1.115,-.531],.014,m.black);
  }
  for(let i=-14;i<=14;i++)c.beam('Duster cowl air slot',[i*.047,1.014,-.736],[i*.047,1.012,-.807],.005,m.black,.004);
  for(const s of [-1,1])c.beam('Duster long hood seam',[s*.653,.970,-2.24],[s*.705,1.016,-.80],.005,m.seam,.004);
  round('Duster inside rear view mirror',0,1.224,-.055,.185,.051,.031,.008,m.black);

  for(const x of [-.40,.40]){
    round('Duster ivory front bucket cushion',x,.555,.02,.575,.145,.56,.038,m.interior);
    const back=round('Duster ivory high back bucket seat',x,.849,.250,.575,.619,.145,.052,m.interior);back.rotation.x=-.10;
    for(let k=-3;k<=3;k++)c.beam('Duster front seat vertical pleat',[x+k*.067,.600,.166],[x+k*.067,1.103,.216],.006,pleat,.004);
  }
  round('Duster ivory rear bench cushion',0,.571,1.04,1.39,.14,.48,.035,m.interior);
  round('Duster ivory rear bench back',0,.838,1.255,1.39,.49,.14,.043,m.interior);
  for(let i=-8;i<=8;i++)c.beam('Duster rear bench vertical pleat',[i*.074,.630,1.181],[i*.074,1.045,1.181],.006,pleat,.004);
  c.dashboard(.934,-.48);
  c.box('Duster center tunnel',0,.455,.02,.19,.16,1.22,m.interiorDark);
  c.beam('Duster gear lever',[0,.539,-.10],[0,.734,-.04],.017,m.chrome);c.sphere('Duster gear knob',0,.746,-.038,.032,.028,.032,m.black);

  // Square recessed lamp buckets around round lamps flank the broad 1973 nose.
  round('Duster black recessed grille',0,.789,-2.387,1.205,.275,.032,.014,m.black);
  const border=[[-.616,.942,-2.419],[.616,.942,-2.419],[.604,.631,-2.437],[-.604,.631,-2.437]];
  c.lineLoop('Duster chrome grille perimeter',border,.016,m.chrome);
  for(let row=0;row<7;row++)c.beam('Duster horizontal grille slat',[-.586,.657+row*.042,-2.412],[.586,.657+row*.042,-2.412],.009,m.dullMetal,.013);
  for(const x of [-.29,0,.29])c.beam('Duster grille upright',[x,.651,-2.416],[x,.924,-2.416],.009,m.black,.013);
  for(const s of [-1,1]){
    const x=s*.747;
    round('Duster square yellow headlight pocket',x,.786,-2.355,.342,.376,.112,.039);
    round('Duster rectangular chrome lamp bezel',x,.786,-2.415,.305,.348,.024,.030,m.chrome);
    round('Duster dark recessed headlight well',x,.786,-2.430,.271,.311,.014,.033,m.black);
    c.cylinder('Duster round headlight reflector',x,.786,-2.442,.116,.009,m.dullMetal,'z',32);
    c.sphere('Duster convex round headlamp glass',x,.786,-2.451,.110,.110,.011,m.lamp);
    c.torus('Duster round headlight retaining ring',x,.786,-2.464,.118,.006,m.chrome,'z',32);
    for(let k=-4;k<=4;k++){const dx=k*.022,h=Math.sqrt(.106*.106-dx*dx);c.beam('Duster headlamp lens flute',[x+dx,.786-h,-2.462],[x+dx,.786+h,-2.462],.0015,m.dullMetal,.001);}
    round('Duster inner rectangular signal surround',s*.468,.791,-2.425,.158,.196,.020,.017,m.chrome);
    round('Duster inner signal dark inset',s*.468,.791,-2.439,.132,.167,.010,.012,m.lamp);
    round('Duster front black bumper corner',s*.866,.491,-2.338,.099,.179,.276,.032,m.black);
    round('Duster rear chrome bumper corner',s*.864,.475,2.318,.094,.159,.271,.027,m.chrome);
  }
  round('Duster wide black front bumper',0,.491,-2.431,1.795,.179,.142,.032,m.black);
  c.beam('Duster front bumper polished top edge',[-.874,.575,-2.481],[.874,.575,-2.481],.021,m.chrome,.022);
  for(const x of [-.69,-.32,.32,.69])c.cylinder('Duster front bumper silver bolt',x,.502,-2.507,.011,.006,m.chrome,'z',10);
  c.badge('Duster PLYMOUTH nose letters','P L Y M O U T H',0,.964,-2.420,.36,.032,{rotation:[0,Math.PI,0],color:'#d0d3c9',font:'500 80px Arial,sans-serif'});
  round('Duster rear chrome bumper',0,.475,2.420,1.79,.159,.125,.027,m.chrome);
  round('Duster rear bumper dark inset',0,.463,2.485,1.56,.045,.008,.004,m.black);
  round('Duster recessed yellow rear panel',0,.789,2.355,1.59,.267,.030,.022,m.paintShadow);
  for(const s of [-1,1]){
    round('Duster rectangular tail lamp chrome frame',s*.584,.798,2.384,.386,.204,.028,.023,m.chrome);
    round('Duster tail lamp black seal',s*.584,.798,2.401,.356,.179,.013,.018,m.black);
    round('Duster rectangular red tail lens',s*.584,.798,2.412,.328,.154,.015,.013,m.red);
    c.box('Duster tail lamp center separator',s*.584,.798,2.423,.011,.153,.006,m.chrome);
    for(let k=-3;k<=3;k++)c.box('Duster tail lens shallow rib',s*.584,.798+k*.018,2.423,.314,.0018,.002,m.paintShadow);
  }
  c.badge('Duster rear script','Duster',.19,.895,2.377,.20,.046,{color:'#c8cbbc',font:'italic 600 80px Georgia,serif'});
  c.textPlate('Duster illustrative rear Texas plate','73-5706',0,.626,2.426,.30,.11);
  c.textPlate('Duster illustrative front Texas plate','73-5706',0,.416,-2.510,.30,.11,Math.PI);
  c.cylinder('Duster rear exhaust pipe',-.62,.241,2.31,.026,.29,m.dullMetal,'z',12);

  for(const z of wheelZ)for(const s of [-1,1]){
    const x=s*.774,outer=x+s*.119;
    c.cylinder('Duster radial black tire',x,radius,z,radius-.008,.220,m.rubber,'x',28);
    for(const side of [-1,1])c.torus('Duster rounded tire shoulder',x+side*.083,radius,z,radius-.043,.043,m.rubber,'x',28);
    c.cylinder('Duster dark alloy wheel barrel',outer,radius,z,.229,.015,m.black,'x',28);
    c.torus('Duster bright alloy wheel rim',outer+s*.014,radius,z,.224,.017,m.chrome,'x',32);
    for(let k=0;k<5;k++){
      const a=k*Math.PI*2/5+.12;
      c.beam('Duster broad five spoke alloy wheel',[outer+s*.022,radius+Math.cos(a)*.065,z+Math.sin(a)*.065],[outer+s*.010,radius+Math.cos(a+.12)*.209,z+Math.sin(a+.12)*.209],.047,wheelMetal,.039);
      c.cylinder('Duster wheel lug nut',outer+s*.040,radius+Math.cos(a)*.050,z+Math.sin(a)*.050,.009,.012,m.chrome,'x',8);
    }
    c.cylinder('Duster wheel center cap',outer+s*.037,radius,z,.045,.020,wheelMetal,'x',20);
    c.torus('Duster molded tire sidewall bead',outer-s*.013,radius,z,.286,.002,m.tread,'x',32);
    for(let k=0;k<30;k++){const a=k*Math.PI*2/30,block=c.box('Duster tire tread block',x,radius+Math.cos(a)*.322,z+Math.sin(a)*.322,.197,.009,.026,m.tread);block.rotation.x=a;}
  }
  const model=c.finish({length:5.03,width:1.872,height:1.390,widthWithMirrors:2.092,wheelbase:wb},[
    {source:'Jared\'s supplied Duster reference photographs IMG_0266.jpeg, IMG_0268.jpeg and IMG_0269.jpeg',basis:'Yellow two-door fastback, long hood, broad rounded rear quarters, black paired side racing stripe, recessed round front lamps, rectangular rear lamps and pale cabin. Dimensions and concealed geometry are estimated.'},
    {note:'The five-spoke wheels and black front bumper follow the supplied front and side views. The exact engine and trim package are unspecified. License plates are illustrative.'},
  ]);
  model.group.userData.recognitionFeatures=['yellow fastback two-door coupe','long black shoulder stripe with rear quarter rise','fine lower side stripe','square recesses around round headlights','broad black grille and bumper','rectangular rear tail lamps','ivory pleated cabin','five spoke silver wheels'];
  return model;
}
