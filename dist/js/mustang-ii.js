import {carTools} from './vehicle-kit.js';
const FORD_BROCHURE='https://ponynsnake.com/wp-content/uploads/2023/07/access-1977_Ford_Mustang_II_brochure_AR_96_212010_5031.pdf';

/* The family car remains the existing plain tan two-door hardtop. The sculpted
 * nose, inset grille, quarter glass and short trunk follow Ford's 1977 brochure.
 * The Ghia, Cobra and Mach 1 option packages are deliberately not assigned. */
export function buildMustang(THREE,options={}){
  const hatch=options.bodyStyle==='hatchback';
  const c=carTools(THREE,'1977 tan Ford Mustang II',0xc6a776),m=c.mats;
  const wb=2.44348,zs=[-wb/2,wb/2],r=.303;
  const rounded=(label,x,y,z,w,h,d,radius,mat)=>c.roundedBox?c.roundedBox(label,x,y,z,w,h,d,radius,mat):c.box(label,x,y,z,w,h,d,mat);
  function geometryMesh(label,g,mat){
    const mesh=c.face(label,[[0,0,0],[.001,0,0],[0,.001,0]],mat);
    mesh.geometry.dispose();mesh.geometry=g;return mesh;
  }
  function patch(label,rows,mat=m.paint){
    const p=[],uv=[],indices=[],n=rows[0].length;
    rows.forEach((row,i)=>row.forEach((v,j)=>{p.push(...v);uv.push(j/(n-1),i/(rows.length-1));}));
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<n-1;j++){
      const a=i*n+j,b=a+n;indices.push(a,b,a+1,b,b+1,a+1);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    return geometryMesh(label,g,mat);
  }
  function outward(mesh,axis,sign=1){
    const g=mesh.geometry,a=g.attributes.position;
    if(!g.index)g.setIndex(Array.from({length:a.count},(_,i)=>i));
    const u=new THREE.Vector3(),v=new THREE.Vector3(),w=new THREE.Vector3();
    for(let k=0;k<g.index.count;k+=3){
      const ia=g.index.getX(k),ib=g.index.getX(k+1),ic=g.index.getX(k+2);
      u.fromBufferAttribute(a,ia);v.fromBufferAttribute(a,ib).sub(u);w.fromBufferAttribute(a,ic).sub(u);
      if(v.cross(w)[axis]*sign<0){g.index.setX(k+1,ic);g.index.setX(k+2,ib);}
    }
    g.computeVertexNormals();return mesh;
  }
  function deck(label,slices,{crown=.012,fold=.012}={}){
    const u=[-1,-.96,-.84,-.72,-.42,0,.42,.72,.84,.96,1];
    const rows=slices.map(s=>u.map(a=>[s.w*a,s.y+crown*(1-a*a)-fold*Math.exp(-(((Math.abs(a)-.74)/.12)**2))-.025*Math.abs(a)**12,s.z]));
    patch(label,rows);
    for(const row of [rows[0],rows.at(-1)]){
      const front=row===rows[0];
      const points=[...row,[row.at(-1)[0],.69,row.at(-1)[2]],[row[0][0],.69,row[0][2]]];
      c.face(label+' end return',front?points:points.reverse(),m.paint);
    }
    return rows;
  }
  const badgeMaterials=new Map();
  function lettering(label,text,x,y,z,width,height,rotation=0,script=false){
    if(typeof document==='undefined')return;
    const key=text+script;let material=badgeMaterials.get(key);
    if(!material){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
      const ctx=canvas.getContext('2d');ctx.clearRect(0,0,768,144);
      ctx.font=script?'italic 600 105px Georgia,serif':'600 92px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=3;ctx.strokeStyle='#4b4a42';ctx.strokeText(text,384,77,746);ctx.fillStyle='#e3e3d9';ctx.fillText(text,384,73,746);
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
      material=new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.24,depthWrite:false,roughness:.25,metalness:.45,side:THREE.DoubleSide});material.name='Mustang original '+text+' lettering';badgeMaterials.set(key,material);
    }
    const mesh=geometryMesh(label,new THREE.PlaneGeometry(width,height),material);mesh.position.set(x,y,z);mesh.rotation.y=rotation;mesh.castShadow=false;
  }
  // The waist and gently crowned panels form one compact Mustang II body.
  const profile=[{z:-2.095,w:.795,y:.817},{z:-1.91,w:.864,y:.848},{z:-1.52,w:.888,y:.866},{z:-1.20,w:.8915,y:.873},{z:-.62,w:.868,y:.879},{z:.42,w:.864,y:.874},{z:.85,w:.884,y:.863},{z:1.35,w:.884,y:.852},{z:1.78,w:.854,y:.820},{z:2.10,w:.787,y:.789}];
  c.box('Mustang underbody',0,.33,0,1.29,.12,3.98,m.black);
  c.sidePanels(profile.map(p=>({...p,y:.706})),zs,r,.36,.285);
  for(const s of [-1,1]){
    const rows=profile.map(p=>[[s*p.w,.704,p.z],[s*(p.w+.002),.744,p.z],[s*(p.w-.004),p.y-.035,p.z],[s*(p.w-.014),p.y-.025,p.z]]);
    // Winding is reversed on the left to face outwards.
    outward(patch('Mustang rounded shoulder over fenders',rows),'x',s);
  }
  deck('Mustang sculpted long hood',[
    {z:-2.09,w:.781,y:.817},{z:-1.91,w:.850,y:.848},{z:-1.52,w:.874,y:.866},{z:-1.20,w:.8775,y:.873},{z:-.69,w:.854,y:.879},
  ],{crown:.012,fold:.016});
  const rearBase=hatch?1.57:1.29,rearRoof=hatch?.66:.79;
  deck('Mustang separate luggage deck',[
    {z:rearBase,w:.861,y:hatch?.845:.858},{z:Math.max(rearBase+.14,1.56),w:.860,y:.843},{z:1.81,w:.826,y:.816},{z:2.10,w:.773,y:.789},
  ],{crown:.008,fold:.006});
  rounded('Mustang front lower valance',0,.479,-2.055,1.55,.26,.09,.027,m.paint);
  rounded('Mustang rear lower valance',0,.476,2.055,1.55,.25,.09,.023,m.paint);
  for(const s of [-1,1]){
    c.box('Mustang door inner upholstery',s*.790,.59,.06,.045,.38,1.35,m.interiorDark);
    outward(patch('Mustang broad door shoulder',[
      [[s*.854,.855,-.65],[s*.80,.874,-.65],[s*.750,.883,-.65]],
      [[s*.850,.849,.48],[s*.80,.872,.48],[s*.750,.883,.48]],
      [[s*.870,.838,rearBase],[s*.80,.864,rearBase],[s*.750,.877,rearBase]],
    ]),'y');
    const bodyPoints=[[-1.99,.821],[-1.56,.888],[-.88,.882],[-.62,.875],[.49,.874],[.84,.892],[1.55,.875],[1.99,.811]];
    for(let i=1;i<bodyPoints.length;i++){
      const [za,xa]=bodyPoints[i-1],[zb,xb]=bodyPoints[i];
      // Long thin belt moulding makes the slight rear-quarter kick-up legible.
      c.beam('Mustang thin upper body crease',[s*xa,.728,za],[s*xb,.728,zb],.007,m.paintShadow,.005);
    }
    for(const [a,b] of [[-.83,.80],[1.65,2.03],[-2.03,-1.65]]){
      c.beam('Mustang black bodyside insert',[s*.881,.444,a],[s*.881,.444,b],.031,m.black,.016);
      c.beam('Mustang bright bodyside moulding',[s*.884,.465,a],[s*.884,.465,b],.010,m.chrome,.012);
      c.beam('Mustang lower moulding edge',[s*.884,.423,a],[s*.884,.423,b],.008,m.chrome,.012);
    }
    c.beam('Mustang rocker sill',[s*.868,.302,-.83],[s*.868,.302,.84],.018,m.chrome,.023);
    // The longer coupe door ends before the rear wheel arch.
    for(const z of [-.635,.67])c.beam('Mustang coupe door shut line',[s*.875,.850,z],[s*.875,.335,z],.006,m.seam);
    c.beam('Mustang bottom door shut line',[s*.876,.335,-.635],[s*.876,.335,.67],.006,m.seam);
    rounded('Mustang handle dark recess',s*.888,.794,.49,.014,.043,.174,.006,m.seam);
    rounded('Mustang chrome pull handle',s*.900,.802,.49,.025,.026,.143,.008,m.chrome);
    c.cylinder('Mustang round door lock',s*.897,.753,.56,.011,.010,m.chrome,'x',12);
    rounded('Mustang amber side marker surround',s*.845,.481,-1.93,.018,.066,.182,.008,m.chrome);
    c.box('Mustang amber side marker lens',s*.856,.481,-1.93,.007,.045,.154,m.amber);
    rounded('Mustang rear side marker surround',s*.829,.481,1.93,.018,.064,.176,.007,m.chrome);
    c.box('Mustang rear red side marker',s*.840,.481,1.93,.007,.044,.148,m.red);
    // Period mirrors have a rounded shell, a short pedestal and a dark rear seal.
    c.beam('Mustang mirror pedestal',[s*.793,.891,-.48],[s*.916,.953,-.48],.027,m.chrome,.023);
    const mirror=rounded('Mustang painted mirror shell',s*.925,.969,-.48,.137,.083,.150,.030,m.paint);mirror.rotation.y=s*.13;
    rounded('Mustang mirror glazing gasket',s*.925,.969,-.397,.119,.069,.012,.018,m.black);
    rounded('Mustang mirror reflective face',s*.925,.969,-.389,.106,.056,.006,.014,m.dullMetal);
    lettering('Mustang II front fender script','Mustang II',s*.888,.682,-.86,.24,.046,s<0?-Math.PI/2:Math.PI/2,true);
  }
  // Mustang hardtop roof and quarter glazing, built independently of the Volvo.
  const baseY=.884,roofY=1.244,frontBase=-.65,frontRoof=-.17,baseHalf=.75,roofHalf=.637;
  const roofRows=[];
  for(let k=0;k<=6;k++){
    const f=k/6,z=frontRoof-.032+(rearRoof-frontRoof+.064)*f,w=roofHalf+.014+.008*Math.sin(Math.PI*f),row=[];
    for(let j=0;j<=12;j++){
      const u=-1+j/6;row.push([w*u,roofY+.010+.022*(1-u*u)+.003*Math.sin(Math.PI*f),z]);
    }
    roofRows.push(row);
  }
  patch('Mustang softly crowned hardtop roof',roofRows);
  // Thin roof returns connect the crown to its gutters instead of leaving a slab.
  for(const s of [-1,1])patch('Mustang curved roof edge return',roofRows.map(row=>{
    const p=row[s<0?0:row.length-1];return s>0?[[p[0],p[1],p[2]],[p[0]-.015,p[1]-.033,p[2]]]:[[p[0]+.015,p[1]-.033,p[2]],[p[0],p[1],p[2]]];
  }));
  const frontGlass=[[-baseHalf,baseY,frontBase],[baseHalf,baseY,frontBase],[roofHalf,roofY,frontRoof],[-roofHalf,roofY,frontRoof]];
  c.face('Mustang raked windshield',frontGlass,m.glass);c.lineLoop('Mustang windshield rubber seal',frontGlass,.026,m.black);c.lineLoop('Mustang windshield bright trim',frontGlass,.012,m.chrome);
  const rearGlass=[[-roofHalf,roofY,rearRoof],[roofHalf,roofY,rearRoof],[.746,.875,rearBase],[-.746,.875,rearBase]];
  c.face('Mustang sloping rear backlight',rearGlass,m.glass);c.lineLoop('Mustang rear-window dark seal',rearGlass,.024,m.black);c.lineLoop('Mustang rear-window bright trim',rearGlass,.011,m.chrome);
  for(const s of [-1,1]){
    const xb=s*.75,xr=s*.637;
    const doorGlass=[[xb,.893,-.601],[xr,1.210,-.127],[xr,1.210,.428],[xb,.893,.428]];
    c.face('Mustang long front door glass',doorGlass,m.glass);c.lineLoop('Mustang door-window rubber seal',doorGlass,.022,m.black);c.lineLoop('Mustang door-window bright frame',doorGlass,.009,m.chrome);
    c.beam('Mustang painted A pillar',[s*.760,.885,-.651],[s*.646,1.245,-.173],.043,m.paint,.049);
    c.beam('Mustang slim black B pillar',[xb,.885,.466],[xr,1.244,.466],.040,m.black,.043);
    const qTop=hatch?.60:.690,qBottom=hatch?1.21:1.04;
    const quarter=[[s*.753,.893,.504],[s*.643,1.208,.504],[s*.643,1.208,qTop],[s*.753,.893,qBottom]];
    c.face('Mustang distinct hardtop rear quarter glass',quarter,m.glass);c.lineLoop('Mustang quarter-window rubber seal',quarter,.021,m.black);c.lineLoop('Mustang quarter-window chrome',quarter,.009,m.chrome);
    // The sail panel fills the complete metal region behind the small quarter
    // window, avoiding the disconnected triangular beam of the earlier model.
    const outer=[[s*.756,.877,.473],[s*.648,1.244,.473],[s*.650,1.249,rearRoof+.030],[s*.848,.850,rearBase+.073]];
    for(let i=0;i<4;i++){
      const j=(i+1)%4,points=[outer[i],outer[j],quarter[j],quarter[i]];
      outward(c.face('Mustang painted hardtop sail panel',points,m.paint),'x',s);
    }
    outward(c.face('Mustang C pillar joins rear glass',[[s*.650,1.249,rearRoof+.030],[s*.637,1.244,rearRoof],[s*.746,.875,rearBase],[s*.848,.850,rearBase+.073]],m.paint),'x',s);
    c.beam('Mustang polished roof gutter',[s*.668,1.245,frontRoof-.035],[s*.668,1.245,rearRoof+.03],.013,m.chrome);
    c.beam('Mustang glass belt moulding',[s*.758,.876,frontBase],[s*.758,.876,rearBase],.018,m.chrome);
    const panel=rounded('Mustang door armrest',s*.752,.702,.07,.055,.055,.36,.018,m.interior);panel.rotation.y=0;
    c.cylinder('Mustang interior window crank',s*.728,.668,-.16,.023,.025,m.chrome,'x',12);
  }
  for(const x of [-.39,.24]){
    c.beam('Mustang windshield wiper arm',[x,.903,-.647],[x+.17,.940,-.600],.011,m.black);
    c.beam('Mustang windshield wiper blade',[x+.095,.923,-.621],[x+.28,.967,-.566],.015,m.black);
  }
  rounded('Mustang inside rear view mirror',0,1.110,-.054,.177,.052,.031,.009,m.black);
  c.seats({frontZ:-.02,rearZ:.85,width:.52,seatY:.51,headY:1.09});c.dashboard(.835,-.47);
  // Stamped cowl slots and restrained bonnet seams remain visible at walking height.
  for(let i=-13;i<=13;i++)c.beam('Mustang cowl ventilation slot',[i*.045,.887,-.674],[i*.045,.879,-.730],.006,m.black,.005);
  for(const s of [-1,1])c.beam('Mustang hood shut line',[s*.641,.847,-1.95],[s*.680,.883,-.715],.005,m.seam,.004);
  c.beam('Mustang hood central crown',[0,.843,-1.98],[0,.891,-.705],.004,m.paintShadow);
  // A tapered, recessed grille is framed by body-colored nose metal. The round
  // headlights sit behind their chrome lips, rather than protruding as discs.
  const grilleOuter=[[-.493,.800,-2.125],[.493,.800,-2.125],[.452,.555,-2.157],[-.452,.555,-2.157]];
  const grilleInner=[[-.465,.779,-2.112],[.465,.779,-2.112],[.427,.577,-2.143],[-.427,.577,-2.143]];
  c.face('Mustang recessed trapezoidal black grille',grilleInner,m.black);c.lineLoop('Mustang tapered grille bright border',grilleOuter,.015,m.chrome);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;c.face('Mustang grille surround recess return',[grilleOuter[i],grilleOuter[j],grilleInner[j],grilleInner[i]],m.dullMetal);
  }
  for(let k=-5;k<=5;k++){
    const x=k*.080;c.beam('Mustang grille narrow vertical bars',[x,.588,-2.147],[x,.771,-2.117],.007,m.dullMetal,.008);
  }
  for(let k=0;k<5;k++){
    const t=k/4,y=.588+t*.183,w=.426+t*.033,z=-2.149+t*.030;
    c.beam('Mustang grille fine horizontal bars',[-w,y,z],[w,y,z],.006,m.dullMetal,.007);
  }
  for(const s of [-1,1]){
    const x=s*.669;
    rounded('Mustang sculpted painted lamp bucket',x,.697,-2.094,.310,.316,.089,.053,m.paint);
    rounded('Mustang recessed headlight chrome bezel',x,.697,-2.143,.272,.285,.022,.043,m.chrome);
    rounded('Mustang recessed headlight black well',x,.697,-2.158,.244,.259,.015,.044,m.black);
    c.cylinder('Mustang sealed-beam reflector',x,.697,-2.165,.107,.008,m.dullMetal,'z',40);
    c.sphere('Mustang gently convex headlamp glass',x,.697,-2.174,.102,.102,.009,m.lamp);
    c.torus('Mustang headlight chrome retainer',x,.697,-2.184,.108,.006,m.chrome,'z',40);
    for(let k=-4;k<=4;k++){
      const offset=k*.020,l=Math.sqrt(.098*.098-offset*offset);
      c.beam('Mustang fine headlamp lens fluting',[x+offset,.697-l,-2.183],[x+offset,.697+l,-2.183],.0012,m.dullMetal,.001);
    }
    for(const dy of [-.048,0,.048]){
      const w=Math.sqrt(.095*.095-dy*dy);
      c.beam('Mustang headlamp horizontal prisms',[x-w,.697+dy,-2.184],[x+w,.697+dy,-2.184],.0010,m.dullMetal,.001);
    }
    rounded('Mustang lower turn signal bezel',s*.587,.364,-2.110,.242,.071,.023,.011,m.chrome);
    c.box('Mustang lower amber turn signal',s*.587,.364,-2.125,.215,.047,.012,m.amber);
    for(let k=-4;k<=4;k++)c.box('Mustang turn signal rib',s*.587+k*.022,.364,-2.133,.0015,.045,.001,m.lamp);
  }
  // Flexible body-color bumpers with fine rubber and bright strips, wrapped
  // around the ends so the front silhouette is recognizably Mustang II.
  const bumperRows=[[-.854,.459,-2.120],[-.79,.459,-2.160],[0,.459,-2.164],[.79,.459,-2.160],[.854,.459,-2.120]];
  for(let i=1;i<bumperRows.length;i++){
    const a=bumperRows[i-1],b=bumperRows[i];
    c.beam('Mustang rounded body-color front bumper',a,b,.105,m.paint,.105);
    c.beam('Mustang front bumper rubber insert',[a[0],a[1],a[2]-.053],[b[0],b[1],b[2]-.053],.026,m.black,.008);
    c.beam('Mustang bright upper bumper strip',[a[0],.505,a[2]-.035],[b[0],.505,b[2]-.035],.009,m.chrome,.009);
  }
  for(const s of [-1,1]){
    rounded('Mustang front bumper end return',s*.853,.458,-2.065,.065,.106,.19,.026,m.paint);
    rounded('Mustang rear bumper chrome corner',s*.841,.438,2.077,.075,.116,.22,.022,m.chrome);
  }
  rounded('Mustang rear bright bumper',0,.438,2.165,1.72,.115,.115,.023,m.chrome);
  rounded('Mustang rear bumper rubber insert',0,.438,2.224,1.675,.028,.010,.004,m.black);
  // Separate three-section lenses and the dark inset rear panel are legible
  // from the chase camera, including small reverse-light inserts.
  rounded('Mustang inset rear tail panel',0,.680,2.102,1.52,.212,.030,.025,m.paintShadow);
  for(const s of [-1,1]){
    rounded('Mustang tail lamp bright frame',s*.549,.688,2.124,.457,.169,.029,.016,m.chrome);
    rounded('Mustang tail lamp black gasket',s*.549,.688,2.142,.427,.143,.015,.012,m.black);
    for(let k=-1;k<=1;k++){
      const x=s*.549+k*.136;
      rounded('Mustang individual red tail lens',x,.688,2.153,.124,.125,.014,.008,m.red);
      for(let row=-3;row<=3;row++)c.box('Mustang tail lens fine horizontal ridge',x,.688+row*.015,2.162,.114,.0018,.002,m.paintShadow);
    }
    c.box('Mustang clear reverse-lamp insert',s*.412,.660,2.165,.102,.036,.005,m.lamp);
  }
  lettering('Mustang II trunk script','Mustang II',-.52,.823,2.096,.30,.057,0,true);
  lettering('Mustang Ford nose letters','F O R D',0,.835,-2.108,.195,.035,Math.PI);
  c.cylinder('Mustang central rear fuel filler bezel',0,.711,2.137,.066,.024,m.chrome,'z',28);
  c.cylinder('Mustang rear fuel-cap inset',0,.711,2.152,.050,.009,m.black,'z',24);
  // Original silhouette of a running pony, using a concave outline so the legs
  // and mane read clearly instead of the earlier spheres and short sticks.
  const pony=new THREE.Shape();
  pony.moveTo(-.092,.013);pony.lineTo(-.053,.015);pony.bezierCurveTo(-.032,.040,.020,.039,.042,.022);
  pony.lineTo(.052,.057);pony.lineTo(.067,.070);pony.lineTo(.071,.058);pony.lineTo(.096,.048);pony.lineTo(.099,.036);
  pony.lineTo(.077,.035);pony.lineTo(.062,.015);pony.lineTo(.049,.001);pony.lineTo(.078,-.014);pony.lineTo(.100,-.006);pony.lineTo(.105,-.014);
  pony.lineTo(.078,-.026);pony.lineTo(.040,-.012);pony.lineTo(.025,-.013);pony.lineTo(.043,-.040);pony.lineTo(.032,-.045);pony.lineTo(.005,-.014);
  pony.lineTo(-.017,-.012);pony.lineTo(-.048,-.039);pony.lineTo(-.060,-.038);pony.lineTo(-.043,-.010);pony.lineTo(-.055,-.003);
  pony.lineTo(-.081,-.026);pony.lineTo(-.093,-.021);pony.lineTo(-.074,.007);pony.lineTo(-.107,.026);pony.lineTo(-.102,.033);pony.closePath();
  const ponyGeometry=new THREE.ShapeGeometry(pony,10);ponyGeometry.scale(-1,1,1);
  for(let i=0;i<ponyGeometry.index.count;i+=3){const b=ponyGeometry.index.getX(i+1);ponyGeometry.index.setX(i+1,ponyGeometry.index.getX(i+2));ponyGeometry.index.setX(i+2,b);}ponyGeometry.computeVertexNormals();
  const ponyMesh=geometryMesh('Mustang II running pony grille emblem',ponyGeometry,m.chrome);ponyMesh.position.set(0,.664,-2.164);ponyMesh.rotation.y=Math.PI;
  // The rear fuel-cap pony is a smaller second impression of the same emblem.
  const capPony=geometryMesh('Mustang running pony fuel cap',ponyGeometry.clone(),m.chrome);capPony.scale.setScalar(.40);capPony.position.set(0,.708,2.159);
  c.textPlate('Mustang front plate','77-5706',0,.337,-2.161,.29,.108,Math.PI);
  c.textPlate('Mustang rear plate','77-5706',0,.552,2.158,.29,.108);
  c.cylinder('Mustang exhaust tip',-.58,.245,2.04,.026,.30,m.dullMetal,'z',12);
  c.cylinder('Mustang aerial base',-.762,.887,-.78,.021,.018,m.chrome,'y',12);
  c.beam('Mustang thin radio aerial',[-.762,.895,-.78],[-.762,1.235,-.748],.003,m.chrome,.003);
  c.wheels(zs,1.435,r,.182,{whitewall:true,spokes:10,capLabel:'MUSTANG'});
  // Low-cost, genuinely three-dimensional wheel-center emblems remain visible
  // in both DOM-free geometry checks and the live renderer.
  for(const z of zs)for(const s of [-1,1]){
    c.cylinder('Mustang wheel-center dark medallion',s*.854,r,z,.039,.006,m.black,'x',18);
    c.torus('Mustang wheel-center bright ring',s*.858,r,z,.040,.003,m.chrome,'x',24);
    c.beam('Mustang center-cap pony body',[s*.863,r+.006,z-.023],[s*.863,r+.006,z+.019],.008,m.chrome,.006);
    c.beam('Mustang center-cap pony neck',[s*.863,r+.007,z-.019],[s*.863,r+.022,z-.025],.005,m.chrome,.005);
  }
  const dimensions={length:4.445,width:1.78308,height:hatch?1.270:1.27762,wheelbase:wb,widthWithMirrors:1.99};
  const model=c.finish(dimensions,[
    {url:FORD_BROCHURE,source:'Original Ford 1977 Mustang II brochure, exterior photographs and rear-cover dimensions',basis:'175.0 in length, 70.2 in body width, 96.2 in wheelbase and 50.3 in hardtop height. Nose, compact quarter glass, sculpted panels, lamps and mouldings interpreted from the original brochure.'},
    {note:`Tan ${hatch?'hatchback':'two-door hardtop coupe'} remains the family-car interpretation. Exact trim, body style and tan shade await family photographs. No Ghia vinyl roof, Cobra graphics or performance-package badges are inferred.`},
    {note:'Recognition pass: filled hardtop sail panels, softly crowned roof and hood, tapered recessed grille, recessed round sealed-beam lamps, running-pony emblems, Mustang II lettering, separate rear lenses, wrapped bumper ends, side markers, mirrors and cabin trim. License plate is illustrative.'},
  ]);
  model.group.userData.recognitionFeatures=['Mustang II recessed trapezoidal grille','running pony grille emblem','round sealed-beam headlights','compact coupe quarter windows and broad sail panels','short separate trunk','three-section tail lamps','Mustang II script badges','wrapped body-color front bumper'];
  return model;
}
