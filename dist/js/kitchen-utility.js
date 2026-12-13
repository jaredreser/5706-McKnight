/* Kitchen and utility furnishings interpreted from Jared's plan and photographs.
 * IMG_0187–0206 distinguish smooth west worktops from a separate tiled counter,
 * and show the cooktop and the cupboard return over the attached peninsula.
 * Dimensions, concealed surfaces and the dates of finish changes are estimates.
 */
import {kitchenDetails} from './kitchen-photo-details.js';
import {createFurnishingKit} from './furnishing-kit.js';
import {addKitchenSnacks} from './kitchen-snacks.js';
import {addKitchenVideoProps} from './kitchen-video-props.js';
import {addKitchenPeninsula} from './kitchen-peninsula.js';

export const utilityPosterArtwork = {
  name: 'Big City Four',
  reference: 'IMG_0091.jpeg',
  url: new URL('../assets/utility/big-city-four.webp', import.meta.url),
  width: 750, height: 983,
  textureKey: 'utilityPosterTexture'
};

export function buildKitchenUtility(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Kitchen and utility furnishings');
  const wood=kit.material('kitchen warm oak wood',0xc3894c,{roughness:.58});
  const blue=kit.material('Kitchen light blue laminate',0xa5c7d1,{roughness:.32});
  const smoothTop=kit.material('Photographed pale smooth kitchen worktops',0xcbd5d5,{roughness:.32,wood:false});
  const edge=kit.material('kitchen cabinet edge wood',0xad7949,{roughness:.62});
  const dark=kit.material('appliance seams and toe recesses',0x282b29,{roughness:.70});
  const almond=kit.material('almond enamel appliances',0xd7cbb1,{roughness:.32,metalness:.10});
  const ivory=kit.material('warm ivory appliance panels',0xe7dfc9,{roughness:.34,metalness:.06});
  const laminate=kit.material('warm utility equipment label',0xcfc5aa,{roughness:.48});
  const tileGrout=kit.material('Photographed kitchen ivory tile grout',0xd7d0ba,{roughness:.86});
  const navyTiles=[0x172f43,0x142c3e,0x1b3549].map((color,i)=>kit.material(`Photographed deep navy glazed counter tile ${i+1}`,color,{roughness:.27,metalness:.025}));
  const chrome=kit.material('brushed chrome kitchen fittings',0xb8c1bf,{roughness:.28,metalness:.80});
  const steel=kit.material('stainless steel sink bowls',0xa9b4b1,{roughness:.35,metalness:.70});
  const black=kit.material('black appliance glass',0x1f2b2b,{roughness:.25,metalness:.16});
  const glass=kit.material('clear blender pitcher',0xaac2bd,{roughness:.16,transparent:true,opacity:.29,depthWrite:false});
  const copper=kit.material('utility pipe fittings',0x9e7c51,{roughness:.44,metalness:.55});
  const red=kit.material('small red indicator lamp',0xb8523c,{roughness:.32});
  const green=kit.material('small green clock display',0x94b08a,{roughness:.52});
  const B=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const C=(p,n,rt,rb,h,x,y,z,m,s=24)=>kit.cylinder(p,n,rt,rb,h,x,y,z,m,s);
  const M=(p,n,g,m,x=0,y=0,z=0)=>kit.mesh(p,n,g,m,x,y,z);
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  function pipe(parent,name,points,radius=.012,mat=chrome){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return M(parent,name,new THREE.TubeGeometry(curve,Math.max(12,points.length*5),radius,7,false),mat);
  }
  function knob(parent,x,y,z,r=.021,mat=dark){const k=C(parent,'round appliance control',r,r,.022,x,y,z,mat,16);k.rotation.x=Math.PI/2;B(parent,'control marker',.003,.015,.003,x,y+.004,z+.013,ivory);}
  function handle(parent,x,y,z,w=.13){
    B(parent,'cabinet handle',w,.016,.022,x,y,z,chrome);
    for(const side of [-1,1])B(parent,'handle post',.014,.017,.020,x+side*w*.38,y,z-.017,chrome);
  }
  const {doorFace,taps,microwave,pasta,wallDetails}=kitchenDetails(THREE,kit,{B,C,M,group,pipe,chrome,dark,wood,glass,navyTiles,tileGrout,blue:smoothTop});
  const smoothWorktops=new Set(['kitchen-microwave-counter','kitchen-range-landing','kitchen-stove','kitchen-sink','kitchen-dishwasher','kitchen-prep-counter','kitchen-peninsula']);
  function counter(parent,label,w,h,d,x,y,z,laterOnly=false,finish=smoothWorktops.has(parent.userData.furnishingId)?'smooth':'period'){
    if(finish==='smooth'){
      B(parent,label+' smooth pale surface',w,h,d,x,y,z,smoothTop);
      if(z+d/2>.20){
        B(parent,label+' pale finished front',w,h-.007,.008,x,y-.003,z+d/2+.002,smoothTop);
        C(parent,label+' softly rounded front edge',.007,.007,w,x,y+h/2-.007,z+d/2,smoothTop,12).rotation.z=Math.PI/2;
      }
      return;
    }
    if(!laterOnly)B(parent,label+' pale blue slab',w,h,d,x,y,z,blue).userData.eras=[1981];
    const start=parent.children.length;
    const module=.10,grout=.0024,cap=.0032,yaw=parent.rotation.y;
    // Grid coordinates come from the item origin projected onto its own axes.
    // Adjacent runs therefore keep a physical 100 mm pitch rather than
    // stretching a texture independently across each cabinet or sink strip.
    const phaseX=parent.position.x*Math.cos(yaw)-parent.position.z*Math.sin(yaw);
    const phaseZ=parent.position.x*Math.sin(yaw)+parent.position.z*Math.cos(yaw);
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
    B(parent,`${label} ivory grout substrate`,w-.0004,h-cap,d-.0004,x,y-cap/2,z,tileGrout);
    const cells=(lo,hi,phase)=>{
      const out=[];
      for(let i=Math.floor((lo+phase)/module);i<=Math.floor((hi+phase)/module);i++){
        const a=Math.max(lo,i*module-phase+grout/2),b=Math.min(hi,(i+1)*module-phase-grout/2);
        if(b-a>.0008)out.push({a,b,index:i});
      }
      return out;
    };
    const columns=cells(x0,x1,phaseX),rows=cells(z0,z1,phaseZ);
    for(const col of columns)for(const row of rows){
      const tw=col.b-col.a,td=row.b-row.a,g=new THREE.BoxGeometry(tw,cap,td),pos=g.attributes.position;
      const bevel=Math.min(.0008,tw*.15,td*.15);
      for(let i=0;i<pos.count;i++)if(pos.getY(i)>0)pos.setXYZ(i,pos.getX(i)-Math.sign(pos.getX(i))*bevel,pos.getY(i),pos.getZ(i)-Math.sign(pos.getZ(i))*bevel);
      g.computeVertexNormals();
      M(parent,`${label} navy ceramic top tile`,g,navyTiles[Math.abs(col.index*7+row.index*11)%3],(col.a+col.b)/2,y+h/2-cap/2,(row.a+row.b)/2);
    }
    // The light rolled front in the sink photograph runs across the joints.
    if(z1>.20){
      B(parent,label+' ivory face',w,h-.005,.006,x,y-.002,z1+.002,ivory);
      C(parent,label+' rounded nosing',.006,.006,w,x,y+h/2-.006,z1+.001,ivory,12).rotation.z=Math.PI/2;
    }
    for(const part of parent.children.slice(start))part.userData.eras=[1987];
  }
  function cabinet(parent,w,h=.865,d=.60,doors=2,top=true){
    B(parent,'cabinet recessed plinth',w-.05,.10,d-.08,0,.05,-.02,dark);
    if(top){
      B(parent,'cabinet carcass',w,h-.10,d,0,(h+.10)/2,0,wood);
    }else{
      // The sink cabinet is open beneath the countertop. A solid carcass box
      // here would put a wooden horizontal plane through the lowered basins.
      for(const side of [-1,1])B(parent,'sink cabinet side',.022,h-.10,d,side*(w/2-.011),(h+.10)/2,0,wood);
      B(parent,'sink cabinet bottom',w-.044,.028,d-.044,0,.114,0,wood);
      B(parent,'sink cabinet back',w-.044,h-.10,.022,0,(h+.10)/2,-d/2+.011,wood);
      B(parent,'sink cabinet front rail',w-.044,.065,.022,0,h-.0325,d/2-.011,wood);
    }
    const dw=(w-.035)/doors;
    for(let i=0;i<doors;i++){
      const x=-w/2+.0175+dw*(i+.5);
      doorFace(parent,x,.397,d/2+.012,dw-.012,.555,i%2?1:-1);
      if(top)doorFace(parent,x,.764,d/2+.012,dw-.012,.149,0);
      else B(parent,'Oak sink apron',dw-.012,.155,.029,x,.765,d/2+.014,wood);
    }
    if(top)counter(parent,'Cabinet countertop',w+.025,.035,d+.035,0,h+.0175,.005);
  }
  function roundedPath(w,d,r,Path=THREE.Shape){
    const s=new Path(),x=-w/2,z=-d/2;
    s.moveTo(x+r,z);s.lineTo(x+w-r,z);s.quadraticCurveTo(x+w,z,x+w,z+r);
    s.lineTo(x+w,z+d-r);s.quadraticCurveTo(x+w,z+d,x+w-r,z+d);
    s.lineTo(x+r,z+d);s.quadraticCurveTo(x,z+d,x,z+d-r);
    s.lineTo(x,z+r);s.quadraticCurveTo(x,z,x+r,z);return s;
  }
  function enamelBody(parent,name,w,h,d,x,y,z,mat){
    const shape=roundedPath(w,h,.025);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d-.022,bevelEnabled:true,bevelThickness:.011,bevelSize:.007,bevelSegments:2,steps:1,curveSegments:3});
    geo.translate(0,0,-(d-.022)/2);
    return M(parent,name,geo,mat,x,y,z);
  }
  function sinkBowl(parent,cx,topY){
    const outline=roundedPath(.46,.415,.055).getPoints(4),n=outline.length-1;
    const pos=[],indices=[];
    for(let row=0;row<2;row++)for(let i=0;i<n;i++){
      const p=outline[i],scale=row?.73:1;pos.push(cx+p.x*scale,topY-(row?.205:0),-p.y*scale);
    }
    for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(i,j,n+j,i,n+j,n+i);}
    pos.push(cx,topY-.205,0);const center=n*2;
    for(let i=0;i<n;i++)indices.push(n+i,n+(i+1)%n,center);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
    M(parent,'recessed stainless sink bowl',geo,steel);
    C(parent,'sink drain dark recess',.027,.027,.005,cx,topY-.201,0,dark,20);
    C(parent,'sink drain chrome rim',.032,.032,.003,cx,topY-.202,0,chrome,20);
    for(const off of [-.014,0,.014])B(parent,'sink drain strainer slot',.003,.003,.040,cx+off,topY-.197,0,dark);
  }
  function faucet(parent,y,z=-.205){
    pipe(parent,'arched mixer faucet',[[0,y,z],[0,y+.25,z],[0,y+.32,z+.07],[0,y+.29,z+.20],[0,y+.23,z+.23]],.012,chrome);
    C(parent,'faucet base',.032,.037,.022,0,y,z,chrome);
    taps(parent,y,z);
    for(const x of [-.14,.14]){
      C(parent,'mixer tap base',.025,.028,.021,x,y,z,chrome,18);
      C(parent,'mixer tap stem',.009,.009,.04,x,y+.024,z,chrome,14);
      B(parent,'cross faucet handle',.065,.010,.012,x,y+.043,z,chrome);
      B(parent,'cross faucet handle',.012,.010,.065,x,y+.043,z,chrome);
    }
  }

  // The microwave sits diagonally between the south cooktop and west sink.
  // The separate wall oven remains in the east appliance bank.
  const westYaw=Math.PI/2;
  const kitchenWalls=wallDetails(site.house.main.x0+site.house.wallInset+.20);
  const corner=kit.item({id:'kitchen-microwave-counter',name:'Diagonal corner microwave and glass pasta jars',roomId:'kitchen',x:-7.34,z:-7.25,width:.87,depth:.74,height:1.26,yaw:westYaw,category:'kitchen',symbol:'counter',sourcePhoto:'IMG_0188.jpeg',
    notes:'IMG_0188 shows the broad dark microwave facing diagonally into the corner between cooktop and sink. Quasar remains the apparent brand from the earlier photograph; exact model, angle, dimensions and dates are uncertain.'});
  B(corner,'Blind corner plinth',.83,.10,.53,0,.05,-.02,dark);
  B(corner,'Oak corner cabinet',.856,.765,.68,0,.4825,0,wood);
  doorFace(corner,.323,.485,.352,.192,.718,1);
  counter(corner,'Corner counter',.870,.035,.715,0,.8825,.005);
  const cornerMicrowave=group(corner,'Diagonal Quasar microwave',-.092,.90,0);
  cornerMicrowave.rotation.y=Math.PI/4;cornerMicrowave.scale.setScalar(.94);
  microwave(cornerMicrowave);
  pasta(corner);
  const cornerUpper=kit.item({id:'kitchen-corner-upper',name:'Upper cabinets over Quasar',roomId:'kitchen',x:-7.50,z:-7.325,width:1.00,depth:.38,height:.71,bottom:1.48,yaw:westYaw,category:'cabinet',symbol:'wall-cabinet'});
  B(cornerUpper,'Oak corner wall cabinet',1,.70,.32,0,.35,-.018,wood);
  for(const side of [-1,1])doorFace(cornerUpper,side*.244,.35,.154,.476,.66,side,true);
  const landing=kit.item({id:'kitchen-range-landing',name:'Short counter beside range',roomId:'kitchen',x:-6.825,z:-7.151,width:.305,depth:.625,height:.90,yaw:Math.PI,category:'kitchen',symbol:'counter'});
  cabinet(landing,.280,.865,.59,1);
  const stove=kit.item({id:'kitchen-stove',name:'Four-coil electric cooktop in oak base cabinet',roomId:'kitchen',x:-6.29,z:-7.185,width:.79,depth:.74,height:.99,yaw:Math.PI,category:'appliance',symbol:'stove',sourcePhoto:'IMG_0187.jpeg',notes:'Four electric coil burners and four controls on the horizontal cooktop follow IMG_0187. The south-wall cooktop is separate from the east wall oven. Its unseen lower cabinet and exact dimensions are reconstructed estimates.'});
  cabinet(stove,.735,.865,.62,2,true);
  B(stove,'Pale inset electric cooktop',.75,.018,.64,0,.909,-.005,ivory);
  for(const [x,z,radius] of [[-.22,-.17,.108],[.22,-.17,.102],[-.22,.15,.118],[.22,.15,.108]]){
    C(stove,'Recessed round burner drip pan',radius+.007,radius+.007,.009,x,.923,z,chrome,28);
    C(stove,'Dark burner recess',radius-.003,radius-.003,.003,x,.928,z,dark,28);
    for(const ratio of [.28,.51,.74,.94]){const coil=M(stove,'Electric coil burner ring',new THREE.TorusGeometry(radius*ratio,.006,5,28),black,x,.934,z);coil.rotation.x=Math.PI/2;}
  }
  for(const x of [-.052,.052])for(const z of [.035,.185]){
    C(stove,'Cooktop control chrome foot',.024,.026,.005,x,.923,z,chrome,18);
    C(stove,'Small tapered surface control',.010,.020,.023,x,.937,z,dark,18);
    B(stove,'Surface control silver marker',.003,.002,.013,x,.950,z-.002,ivory);
  }

  const sink=kit.item({id:'kitchen-sink',name:'Double kitchen sink and base cabinet',roomId:'kitchen',x:-7.34,z:-8.28,width:1.19,depth:.72,height:1.26,yaw:westYaw,category:'kitchen',symbol:'sink'});
  cabinet(sink,1.16,.865,.59,2,false);
  // A real open countertop aperture surrounds the two lowered basins.
  for(const x of [-.563,.563])counter(sink,'Sink countertop end strip',.064,.035,.64,x,.8825,0);
  for(const z of [-.287,.287])counter(sink,'Sink countertop front/back strip',1.062,.035,.066,0,.8825,z);
  const rim=roundedPath(1.075,.53,.055);
  for(const cx of [-.2675,.2675]){const hole=roundedPath(.46,.415,.055,THREE.Path);for(const curve of hole.curves){for(const key of ['v0','v1','v2','v3'])if(curve[key])curve[key].x+=cx;}rim.holes.push(hole);}
  const rimGeo=new THREE.ExtrudeGeometry(rim,{depth:.017,bevelEnabled:false,curveSegments:6});rimGeo.rotateX(-Math.PI/2);M(sink,'double sink metal rim',rimGeo,chrome,0,.901,0);
  sinkBowl(sink,-.2675,.913);sinkBowl(sink,.2675,.913);faucet(sink,.923,-.23);

  const dishwasher=kit.item({id:'kitchen-dishwasher',name:'Dishwasher to the right of the sink',roomId:'kitchen',x:-7.34,z:-9.20,width:.62,depth:.70,height:.90,yaw:westYaw,category:'appliance',symbol:'dishwasher'});
  enamelBody(dishwasher,'dishwasher body',.59,.81,.59,0,.46,-.01,ivory);
  B(dishwasher,'dishwasher toe recess',.57,.10,.54,0,.05,-.015,dark);
  B(dishwasher,'dishwasher control strip',.57,.105,.014,0,.802,.292,dark);
  knob(dishwasher,.195,.806,.308,.030);handle(dishwasher,-.05,.736,.335,.23);
  counter(dishwasher,'Dishwasher countertop',.6625,.035,.64,.00625,.8825,0);

  const prep=kit.item({id:'kitchen-prep-counter',name:'Kitchen preparation counter with blender and toaster',roomId:'kitchen',x:-7.34,z:-9.96,width:.85,depth:.72,height:1.36,yaw:westYaw,category:'kitchen',symbol:'counter'});
  cabinet(prep,.82,.865,.59,2,true);

  const upper=kit.item({id:'kitchen-upper-cabinet',name:'Upper kitchen wall cabinets',roomId:'kitchen',x:-7.48,z:-9.55,width:1.57,depth:.39,height:.71,bottom:1.48,yaw:westYaw,category:'cabinet',symbol:'wall-cabinet'});
  B(upper,'upper cabinet box',1.56,.70,.29,0,.35,-.018,wood);
  // Two accessible south doors and a narrow north end panel leave the
  // peninsula cupboard junction free of buried handles or overlapping leaves.
  for(const [x,hinge] of [[-.517,-1],[.005,1]])doorFace(upper,x,.35,.140,.503,.66,hinge,true);
  B(upper,'West upper return end panel',.207,.66,.025,.669,.35,.140,wood);
  const hood=kit.item({id:'kitchen-hood',name:'Wooden cooktop canopy and upper cupboards',roomId:'kitchen',x:-6.29,z:-7.085,width:1.20,depth:.48,height:.75,bottom:1.48,yaw:Math.PI,category:'cabinet',symbol:'wall-cabinet',sourcePhoto:'IMG_0189.jpeg',notes:'Broad wood fascia and simple upper cupboards above the hanging pans follow IMG_0189–0191; the concealed vent and dimensions are estimates.'});
  B(hood,'Broad wooden cooktop fascia',1.17,.19,.44,0,.105,.005,wood);
  B(hood,'Canopy lower wood lip',1.18,.024,.45,0,.018,.006,edge);
  B(hood,'Concealed hood underside grille',.58,.006,.24,0,.004,.02,dark);
  for(const x of [-.19,.19])B(hood,'Small recessed hood light',.10,.006,.06,x,.002,.14,ivory);
  B(hood,'Upper cooking wall cupboard',1.17,.52,.30,0,.475,-.06,wood);
  for(const x of [-.291,.291])doorFace(hood,x,.474,.096,.558,.48,Math.sign(x),true);

  const peninsulaDetails=addKitchenPeninsula(THREE,kit,{B,C,M,group,doorFace,counter,wood,dark,ivory,chrome,glass});
  const videoDetails=addKitchenVideoProps(THREE,kit,{B,C,M,group,pipe,chrome,dark,wood,ivory,glass,steel,corner,sink,prep,southWall:kitchenWalls.south});

  // EAST APPLIANCE BANK remains entirely south of the wide kitchen-family
  // opening. It follows the shared divider west without shrinking any
  // appliance. The cookie jar stays at the remembered north end of this run.
  const eastYaw=-Math.PI/2,eastBankShiftX=plan.kitchenFamilyLayout?.shiftX??0,eastBankX=-3.84+eastBankShiftX;
  const pantry=kit.item({id:'kitchen-pantry',name:'Tall kitchen pantry',roomId:'kitchen',x:eastBankX,z:-7.12,width:.50,depth:.71,height:2.14,yaw:eastYaw,category:'cabinet',symbol:'pantry'});
  B(pantry,'pantry toe recess',.47,.085,.52,0,.0425,-.015,dark);B(pantry,'pantry cabinet',.48,2.04,.59,0,1.105,-.01,wood);
  for(const [y,h] of [[.58,.94],[1.62,.99]])doorFace(pantry,0,y,.298,.455,h,1,y>1);
  const oven=kit.item({id:'kitchen-wall-oven',name:'Wall oven in wood cabinet',roomId:'kitchen',x:eastBankX,z:-7.72,width:.65,depth:.74,height:2.14,yaw:eastYaw,category:'appliance',symbol:'oven'});
  B(oven,'wall oven wood housing',.63,2.10,.59,0,1.05,-.012,wood);
  doorFace(oven,0,.28,.292,.60,.43,0);
  doorFace(oven,0,1.78,.292,.60,.55,1,true);
  B(oven,'wall oven enamel frame',.575,.91,.018,0,1.00,.298,almond);
  B(oven,'wall oven dark control fascia',.53,.13,.014,0,1.377,.314,dark);
  knob(oven,-.18,1.375,.330,.029);knob(oven,.18,1.375,.330,.029);B(oven,'oven timer display',.16,.048,.008,0,1.377,.326,green);
  B(oven,'wall oven glass door',.47,.39,.014,0,.94,.319,black);handle(oven,0,1.20,.352,.44);
  B(oven,'oven lower vent strip',.49,.025,.012,0,.634,.323,dark);
  const fridge=kit.item({id:'kitchen-fridge',name:'Top freezer refrigerator',roomId:'kitchen',x:eastBankX-.01,z:-8.47,width:.78,depth:.76,height:1.82,yaw:eastYaw,category:'appliance',symbol:'fridge'});
  enamelBody(fridge,'almond refrigerator body',.745,1.75,.635,0,.915,-.030,almond);
  B(fridge,'refrigerator recessed base',.68,.05,.56,0,.025,-.02,dark);
  enamelBody(fridge,'lower refrigerator door',.73,1.10,.05,0,.635,.307,ivory);
  enamelBody(fridge,'top freezer door',.73,.56,.05,0,1.49,.307,ivory);
  B(fridge,'freezer dark gasket',.721,.016,.012,0,1.194,.335,dark);
  for(const [y,h] of [[.938,.37],[1.443,.30]]){B(fridge,'refrigerator vertical handle',.023,h,.042,-.275,y,.365,chrome);for(const side of [-1,1])B(fridge,'fridge handle bracket',.026,.025,.030,-.275,y+side*(h/2-.015),.343,chrome);}
  B(fridge,'small fridge badge',.10,.025,.005,.21,1.70,.336,chrome);
  const cookie=kit.item({id:'kitchen-cookie-counter',name:'Counter with cookie jar',roomId:'kitchen',x:eastBankX,z:-9.09,width:.43,depth:.88,height:1.24,yaw:eastYaw,category:'kitchen',symbol:'counter',sourcePhoto:'IMG_0035.jpeg',
    notes:'The photographed rounded tan glazed cookie crock rests on its original-size counter, which follows the shared kitchen/TV-room divider west with the appliance bank. Dark reddish-brown rim, stepped lid, disk-topped knob and small ceramic side lugs follow the photograph. Dimensions, hidden reverse and glaze colors are estimates; no maker or date is asserted.'});
  cabinet(cookie,.405,.865,.58,1,true);
  // IMG_0121 looks past the jar to the breakfast table. Complete the
  // short paneled return on the den side without moving the wall jambs.
  const bar=kit.item({id:'kitchen-serving-ledge',roomId:'kitchen',name:'Tiled serving ledge on iron brackets',eras:[1987],
    x:eastBankX+.073,z:-9.519,width:.732,depth:.428,height:.90,category:'kitchen',symbol:'counter',
    sourcePhoto:'IMG_0121.jpeg',notes:'The short return projects toward the family room. Its depth is estimated from the jar and the kitchen opening.'});
  B(bar,'Oak breakfast return',.573,.865,.399,-.065,.4325,.013,wood);
  counter(bar,'Serving ledge',.732,.035,.428,0,.8825,0,true);
  // A continuous paneled back runs under the overhang on both cabinets.
  // Local negative Z on the jar unit faces the TV room.
  counter(cookie,'Extended jar ledge',.430,.035,.136,0,.8825,-.371,true);
  for(const [unit,x,z,rot] of [[bar,.226,.013,Math.PI/2],[cookie,0,-.297,Math.PI]]){
    const finish=group(unit,'Pass-through panel and bracket',x,0,z);
    finish.rotation.y=rot;
    for(let j=-1;j<=1;j++)B(finish,'Vertical matched oak apron',.132,.861,.011,j*.134,.432,0,wood);
    B(finish,'Bracket wall strip',.021,.174,.012,0,.775,.011,dark);
    B(finish,'Bracket top strip',.021,.011,.132,0,.858,.071,dark);
    B(finish,'Diagonal bracket',.016,.174,.013,0,.787,.067,dark).rotation.x=.66;
    finish.traverse(o=>{if(o.isMesh)o.userData.eras=[1987];});
  }
  // IMG_0035 shows a squat glazed pottery crock, not the earlier ochre
  // cylinder with a label. Keep its remembered counter and horizontal center.
  const jar=group(cookie,'Photographed rounded ceramic cookie jar',0,.900,.012);
  const jarBody=kit.material('Photographed cookie jar warm tan ceramic glaze',0xc2a17b,{roughness:.27,wood:false});
  const jarLid=kit.material('Photographed cookie jar pale tan stepped lid',0xc4ae8b,{roughness:.30,wood:false});
  const jarRim=kit.material('Photographed cookie jar reddish brown glazed rim',0x694438,{roughness:.24,wood:false});
  const jarKnob=kit.material('Photographed cookie jar gray brown pedestal knob',0x8b8272,{roughness:.28,wood:false});
  function cookieGlaze(kind){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
    const context=canvas.getContext('2d');if(!context)return null;
    const pixels=context.createImageData(canvas.width,canvas.height);
    let seed=kind==='body'?3501:kind==='lid'?3517:3533;
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return(seed>>>0)/4294967296;};
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
      const u=x/canvas.width,v=1-y/(canvas.height-1),angle=u*Math.PI*2;
      const cloud=Math.sin(angle*3+v*5)*Math.sin(angle*7-v*8)*2.6;
      const grain=(random()-.5)*5.0,throwing=Math.sin(v*Math.PI*26+Math.sin(angle*3)*.10)*1.8;
      const streak=Math.sin(angle*19+Math.sin(v*4)*.26)*Math.sin(angle*31)*1.5;
      let color;
      if(kind==='body'){
        const shoulder=Math.max(0,Math.min(1,(v-.66)/.28)),foot=Math.max(0,1-v/.08);
        color=[190+shoulder*10-foot*27,154+shoulder*22-foot*14,113+shoulder*31+foot*4];
      }else if(kind==='lid')color=[197-v*4,174-v*3,136-v*2];
      else{
        const stem=Math.max(0,1-Math.abs(v-.33)/.40);
        color=[143-stem*25,131-stem*11,110+stem*4];
      }
      const value=cloud+grain+throwing+streak,offset=(y*canvas.width+x)*4;
      for(let channel=0;channel<3;channel++)pixels.data[offset+channel]=Math.max(0,Math.min(255,color[channel]+value));
      pixels.data[offset+3]=255;
    }
    context.putImageData(pixels,0,0);
    const texture=new THREE.CanvasTexture(canvas);texture.name='Original procedural cookie jar '+kind+' glaze';
    texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;texture.anisotropy=4;
    return texture;
  }
  for(const [material,kind]of [[jarBody,'body'],[jarLid,'lid'],[jarKnob,'knob']]){
    if(!material.map){const texture=cookieGlaze(kind);if(texture){material.map=texture;material.bumpMap=texture;material.bumpScale=.00020;material.color.setHex(0xffffff);material.needsUpdate=true;}}
  }
  function cookieShell(name,profile,material,low,high){
    const geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),48),position=geometry.attributes.position,uv=geometry.attributes.uv;
    // Height-based UVs keep the cream shoulder and fine concentric glaze
    // bands at the same physical level despite unequal profile segments.
    for(let i=0;i<uv.count;i++)uv.setY(i,(position.getY(i)-low)/(high-low));
    return M(jar,name,geometry,material);
  }
  const bodyOutline=[[.091,0],[.100,.0015],[.106,.006],[.110,.015],[.119,.034],[.129,.060],[.139,.088],[.146,.112],[.148,.135],[.147,.152],[.143,.172],[.138,.188],[.131,.203],[.126,.213],[.125,.221],[.123,.224]];
  const curvedBody=new THREE.SplineCurve(bodyOutline.map(([r,y])=>new THREE.Vector2(r,y))).getPoints(64).map(p=>{
    const y=Math.max(0,Math.min(.224,p.y)),weight=Math.min(1,y/.024)*Math.min(1,(.224-y)/.024);
    return [p.x+Math.sin(y*Math.PI*2/.018)*.00022*weight,y];
  });
  cookieShell('Cookie jar rounded wheel-thrown body',[[0,0],...curvedBody,[0,.224]],jarBody,0,.224);
  cookieShell('Cookie jar dark reddish brown neck and rim',[[0,.208],[.126,.208],[.129,.214],[.130,.222],[.127,.226],[0,.226]],jarRim,.208,.226);
  cookieShell('Cookie jar gently conical stepped lid',[[0,.221],[.128,.221],[.137,.224],[.139,.228],[.137,.231],[.130,.235],[.125,.240],[.113,.246],[.109,.250],[.090,.255],[.065,.261],[.035,.265],[.018,.267],[0,.267]],jarLid,.221,.267);
  const lidEdge=M(jar,'Cookie jar thin brown rolled lid edge',new THREE.TorusGeometry(.1378,.0011,6,48),jarRim,0,.2268,0);lidEdge.rotation.x=Math.PI/2;
  for(const [radius,y]of [[.129,.236],[.113,.246]]){
    const ring=M(jar,'Cookie jar subtle concentric lid ridge',new THREE.TorusGeometry(radius,.00065,5,48),jarLid,0,y,0);ring.rotation.x=Math.PI/2;
  }
  cookieShell('Cookie jar broad disk and short pedestal knob',[[0,.266],[.024,.266],[.020,.271],[.017,.283],[.019,.291],[.033,.294],[.037,.297],[.038,.301],[.037,.306],[.032,.309],[.025,.309],[.024,.306],[0,.306]],jarKnob,.266,.309);
  const knobRing=M(jar,'Cookie jar inset ring on knob top',new THREE.TorusGeometry(.025,.00055,5,36),jarRim,0,.3075,0);knobRing.rotation.x=Math.PI/2;
  C(jar,'Cookie jar shallow tan knob center',.0235,.0235,.0008,0,.3065,0,jarLid,36);
  for(const side of [-1,1]){
    const geometry=new THREE.SphereGeometry(1,24,12);geometry.scale(.030,.015,.027);geometry.rotateZ(-side*.18);
    const position=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(position.getY(i)+.131)/.224);
    M(jar,'Cookie jar small molded ceramic lug handle',geometry,jarBody,side*.145,.131,0);
  }

  const buffet=kit.item({id:'kitchen-buffet',name:'Kitchen buffet',roomId:'kitchen',x:-6.55,z:-12.175,width:1.50,depth:.62,height:.96,category:'cabinet',symbol:'buffet'});
  cabinet(buffet,1.47,.865,.49,3,true);
  B(buffet,'buffet back upstand',1.49,.055,.025,0,.920,-.255,edge);
  const snackDetails=addKitchenSnacks(THREE,kit,{x:buffet.position.x,z:buffet.position.z,top:.900,rimMaterial:navyTiles[0]});

  // IMG_9960 shows a pair of tall dark wooden stools and several rounded
  // brown counter objects. The approved plan has no bar across its family
  // room opening, so the stools tuck beside the existing buffet instead.
  // No counter, appliance, doorway or snack package is moved for this detail.
  const stoolWood=kit.material('Photographed dark brown wooden counter stools',0x4c3525,{roughness:.47});
  function stoolRod(parent,name,a,b,r0=.016,r1=.016){
    const p0=new THREE.Vector3(...a),p1=new THREE.Vector3(...b),delta=p1.clone().sub(p0);
    const object=C(parent,name,r1,r0,delta.length(),...p0.add(p1).multiplyScalar(.5).toArray(),stoolWood,10);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return object;
  }
  const counterStoolIds=['kitchen-counter-stool-west','kitchen-counter-stool-east'];
  for(const [index,x] of [-7.04,-6.47].entries()){
    const stool=kit.item({id:counterStoolIds[index],name:index?'East dark wooden kitchen counter stool':'West dark wooden kitchen counter stool',roomId:'kitchen',x,z:-11.66,width:.43,depth:.39,height:1.035,yaw:Math.PI,category:'furniture',symbol:'chair',collide:true,
      notes:'Pair of tall dark wooden stools visible at the counter in IMG_9960. Seat height is 0.665 m for the existing 0.900 m buffet. Their placement along this buffet is inferred so the remembered kitchen-family passage stays open.'});
    enamelBody(stool,'Dark wooden counter stool rounded square seat',.366,.034,.340,0,.641,0,stoolWood);
    for(const sideX of [-1,1])for(const sideZ of [-1,1]){
      const foot=[sideX*.186,.003,sideZ*.166],top=[sideX*.147,.618,sideZ*.126];
      stoolRod(stool,'Counter stool slightly splayed dark wooden leg',foot,top,.016,.020);
      C(stool,'Counter stool foot in contact with floor',.016,.016,.004,sideX*.186,.002,sideZ*.166,stoolWood,10);
      // Modest collars suggest the turned wood visible in the photograph.
      C(stool,'Counter stool turned leg collar',.021,.021,.025,sideX*.157,.475,sideZ*.136,stoolWood,12);
    }
    for(const side of [-1,1]){
      stoolRod(stool,'Counter stool low side foot stretcher',[side*.170,.245,-.148],[side*.170,.245,.148],.014,.014);
      stoolRod(stool,'Counter stool front and rear foot stretcher',[-.170,.290,side*.148],[.170,.290,side*.148],.014,.014);
      stoolRod(stool,'Counter stool tall back upright',[side*.158,.610,-.140],[side*.169,1.010,-.167],.019,.018);
    }
    B(stool,'Counter stool dark seat apron',.320,.074,.022,0,.580,.140,stoolWood);
    for(const y of [.824,.981])enamelBody(stool,'Counter stool broad wooden back rail',.334,.044,.032,0,y,-.162,stoolWood);
  }
  const potteryBrown=kit.material('Photographed rounded brown kitchen pottery',0x795d45,{roughness:.40,wood:false});
  const potteryDark=kit.material('Photographed dark brown glazed pottery lids',0x382e24,{roughness:.29,wood:false});
  function potteryItem(def){return kit.item({roomId:'kitchen',bottom:.900,category:'detail',symbol:'bowl',collide:false,supportId:'kitchen-buffet',supportTopAboveFloor:.900,sourcePhoto:'IMG_9960.jpeg',...def});}
  function potteryShell(parent,name,profile,mat){return M(parent,name,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),28),mat);}
  const crock=potteryItem({id:'kitchen-counter-brown-crock',name:'Rounded brown pottery crock on the kitchen counter',x:-6.80,z:-12.305,width:.214,depth:.214,height:.257,
    notes:'Rounded brown pottery silhouette partly visible on the counter in IMG_9960. Its size, rim, unseen reverse and buffet placement are estimates; no maker or contents are assumed.'});
  potteryShell(crock,'Brown pottery broad rounded body',[[0,0],[.061,0],[.070,.008],[.092,.042],[.104,.102],[.102,.160],[.086,.209],[.071,.230],[.074,.243],[.078,.247],[.076,.253],[.068,.253],[.065,.242],[.067,.232],[.079,.209],[.094,.158],[.096,.104],[.084,.046],[.062,.012],[0,.012]],potteryBrown);
  const crockLip=M(crock,'Brown pottery softly rolled rim',new THREE.TorusGeometry(.072,.005,6,32),potteryBrown,0,.251,0);crockLip.rotation.x=Math.PI/2;
  C(crock,'Brown crock shaded inner base',.061,.061,.003,0,.014,0,potteryDark,24);

  const smallJar=potteryItem({id:'kitchen-counter-small-lidded-jar',name:'Small rounded brown jar with a dark lid',x:-6.33,z:-12.325,width:.148,depth:.148,height:.215,
    notes:'The small rounded brown counter object and dark top in IMG_9960 guide this plain glazed vessel. Exact lid profile, dimensions and placement are inferred.'});
  potteryShell(smallJar,'Small brown jar rounded body',[[0,0],[.045,0],[.052,.009],[.070,.039],[.073,.100],[.062,.158],[.046,.176],[.044,.181],[0,.181]],potteryBrown);
  potteryShell(smallJar,'Small jar dark domed lid',[[0,.178],[.048,.178],[.052,.182],[.050,.188],[.036,.195],[0,.199]],potteryDark);
  M(smallJar,'Small dark pottery lid knob',new THREE.SphereGeometry(.011,12,8),potteryDark,0,.203,0);

  const liddedDish=potteryItem({id:'kitchen-counter-dark-lidded-dish',name:'Low dark lidded dish on the kitchen counter',x:-7.05,z:-12.040,width:.190,depth:.190,height:.078,
    notes:'A low dark lid-like counter object appears between the rounded vessels in IMG_9960. This small covered dish is an estimated interpretation, with no assumed brand or function.'});
  potteryShell(liddedDish,'Low dark rounded covered dish',[[0,0],[.058,0],[.068,.005],[.084,.018],[.090,.033],[.093,.039],[0,.039]],potteryDark);
  potteryShell(liddedDish,'Low dish shallow domed lid',[[0,.039],[.092,.039],[.094,.042],[.087,.047],[.060,.056],[.020,.062],[0,.062]],potteryDark);
  C(liddedDish,'Dark dish small lid handle stem',.007,.009,.010,0,.065,0,potteryDark,10);
  const lidKnob=M(liddedDish,'Dark dish oval lid knob',new THREE.SphereGeometry(1,12,8),potteryDark,0,.072,0);lidKnob.scale.set(.015,.006,.011);

  // IMG_0024 resolves Jared's two small feeding pieces: a handled cup
  // and a rounded orange-red dish on a light base. They move indoors at his
  // request, onto the existing low kids table rather than the busy buffet.
  // Jared confirms that the cup is silver. The photograph does not identify
  // a brand, contents, metal alloy or precise dimensions.
  const childCupSilver=kit.material('Remembered silver child water cup',0x8c959e,{roughness:.26,metalness:.76,wood:false});
  const childCupLip=kit.material('Child cup softly rolled polished silver rim',0xb0bac3,{roughness:.18,metalness:.88,wood:false});
  const childCupWater=kit.material('Still water inside child handled cup',0x7d9c99,{roughness:.20,transparent:true,opacity:.43,depthWrite:false,wood:false});
  const childDishRed=kit.material('Photographed orange red child food dish',0xcb492a,{roughness:.33,wood:false});
  const childDishLid=kit.material('Photographed red domed food dish lid',0xd7482e,{roughness:.30,wood:false});
  const childDishSeam=kit.material('Child food dish fine lid seam',0xb73723,{roughness:.43,wood:false});
  const childDishBase=kit.material('Photographed pale food dish base',0xeee7d4,{roughness:.41,wood:false});
  const childSpoon=kit.material('Small pale feeding spoon',0xe8dfca,{roughness:.36,wood:false});
  const childTableTop=.520,childTableShiftX=plan.kitchenFamilyLayout?.kidsTableShiftX??0;
  function feedingPiece(def){return kit.item({roomId:'kitchen',bottom:childTableTop,category:'detail',symbol:'bowl',collide:false,eras:[1981,1987],supportId:'kitchen-kids-table',supportTopAboveFloor:childTableTop,sourcePhoto:'IMG_0024.jpeg',...def});}
  const waterCup=feedingPiece({id:'kitchen-child-water-cup',name:'Silver handled childhood water cup',x:-5.19+childTableShiftX,z:-12.030,width:.130,depth:.092,height:.091,
    notes:'The loop-handled cup in IMG_0024, with silver finish confirmed by Jared, placed on the existing kitchen kids table as requested. Hollow 86 mm body, rolled lip and small loop handle are modeled; dimensions, water level and indoor placement are estimates. No brand or metal alloy is assumed.'});
  const cupBodyX=.017;
  const cupProfile=[[0,0],[.027,0],[.032,.003],[.034,.014],[.039,.065],[.042,.078],[.044,.082],[.043,.087],[.038,.087],[.036,.082],[.035,.074],[.030,.019],[.027,.010],[0,.010]];
  M(waterCup,'Child water cup hollow tapered silver body',new THREE.LatheGeometry(cupProfile.map(p=>new THREE.Vector2(...p)),32),childCupSilver,cupBodyX,0,0);
  const cupRim=M(waterCup,'Child water cup rounded thin lip',new THREE.TorusGeometry(.0409,.0022,7,32),childCupLip,cupBodyX,.0861,0);cupRim.rotation.x=Math.PI/2;
  pipe(waterCup,'Child water cup curved silver loop handle',[[-.036+cupBodyX,.068,0],[-.061+cupBodyX,.072,0],[-.073+cupBodyX,.055,0],[-.069+cupBodyX,.034,0],[-.040+cupBodyX,.024,0]],.0045,childCupSilver);
  const waterSurface=M(waterCup,'Child water cup still water surface',new THREE.CircleGeometry(.0342,32),childCupWater,cupBodyX,.062,0);waterSurface.rotation.x=-Math.PI/2;

  const foodCup=feedingPiece({id:'kitchen-child-food-cup',name:'Orange-red childhood food cup with pale base',x:-4.96+childTableShiftX,z:-12.030,width:.290,depth:.182,height:.118,
    notes:'Rounded red-orange feeding dish and pale pedestal/base visible in IMG_0024. The low domed top is interpreted as a lid, with a small spoon beside it. The 172 mm dish diameter and exact base profile are estimates; the asymmetrical spoon is contained on the existing kids table. No product identity or contents are inferred.'});
  potteryShell(foodCup,'Child food dish broad pale resting base',[[0,0],[.047,0],[.060,.0015],[.066,.004],[.064,.010],[.049,.014],[.042,.021],[.043,.028],[0,.028]],childDishBase);
  potteryShell(foodCup,'Child food dish rounded orange red bowl',[[0,.022],[.045,.022],[.050,.028],[.065,.036],[.078,.052],[.083,.071],[.084,.078],[.081,.083],[0,.083]],childDishRed);
  potteryShell(foodCup,'Child food dish smooth low red domed top',[[0,.083],[.078,.083],[.085,.084],[.086,.088],[.082,.094],[.073,.103],[.056,.110],[.031,.114],[0,.116]],childDishLid);
  const foodSeam=M(foodCup,'Child food cup narrow darker lid seam',new THREE.TorusGeometry(.083,.0015,6,32),childDishSeam,0,.084,0);foodSeam.rotation.x=Math.PI/2;
  // A short pale spoon rests alongside the bowl, with a slightly cupped head.
  // Its dimensions and resting angle are inferred from the slender utensil
  // visible behind the red cup, without adding another floor obstacle.
  const spoon=group(foodCup,'Small spoon beside the red child food cup',.101,.004,-.018);spoon.rotation.y=-.18;
  const spoonHandle=M(spoon,'Small feeding spoon rounded handle',new THREE.SphereGeometry(1,16,8),childSpoon,0,.004,.013);spoonHandle.scale.set(.006,.0035,.040);
  const spoonBowl=M(spoon,'Small feeding spoon oval head',new THREE.SphereGeometry(1,16,8),childSpoon,0,.005,-.034);spoonBowl.scale.set(.012,.004,.017);

  // UTILITY: IMG_0032 establishes the screened north exterior entrance.
  // Keep the sketch's laundry at the west end, now against the south
  // partition, leaving a route past the sewing table to the kitchen doorway.
  function laundryItem(id,name,x,isDryer){
    const item=kit.item({id,name,roomId:'utility',x,z:-12.94,width:.70,depth:.66,height:1.10,yaw:Math.PI,category:'appliance',symbol:isDryer?'dryer':'washer',notes:'Placed at the west end against the south utility partition, facing north, to keep the photo-confirmed north exterior door usable. The equipment remains at the west end shown in the sketch; exact positions are inferred.'});
    enamelBody(item,'laundry enamel body',.67,.90,.605,0,.47,-.015,ivory);
    B(item,'laundry toe shadow',.61,.045,.55,0,.023,-.015,dark);
    B(item,'laundry machine top',.685,.035,.625,0,.937,-.014,almond);
    B(item,'laundry back controls',.67,.125,.066,0,1.025,-.267,almond);
    B(item,'laundry control inset',.58,.075,.014,0,1.026,-.225,dark);
    knob(item,-.20,1.028,-.210,.026);knob(item,.19,1.028,-.210,.036);
    for(const x of [-.07,.02])B(item,'laundry setting slider',.035,.008,.006,x,1.026,-.203,ivory);
    if(isDryer){
      const ring=M(item,'dryer round door seam',new THREE.TorusGeometry(.195,.012,7,32),dark,0,.51,.292);
      C(item,'dryer door panel',.185,.185,.022,0,.51,.302,almond,32).rotation.x=Math.PI/2;
      B(item,'dryer door grip',.12,.025,.028,.032,.66,.307,chrome);
    }else{
      B(item,'top loader lid dark seam',.515,.009,.445,0,.959,-.010,dark);
      B(item,'closed washer lid',.492,.012,.423,0,.966,-.012,ivory);
      B(item,'washer lid grip',.16,.013,.025,0,.978,.167,chrome);
    }
    return item;
  }
  laundryItem('utility-washer','Top loading washing machine',-7.34,false);
  laundryItem('utility-dryer','Clothes dryer',-6.53,true);

  // The washer and dryer back onto the south partition. The room is on its north side.
  const partition = plan.walls.find(wall => wall.id === 'utility-kitchen');
  const northSurface = partition.a[1] - (partition.thickness ?? plan.wallThickness) / 2;
  const inch = 0.0254;
  const width = 24 * inch, height = 32 * inch, depth = 0.018;
  const poster = kit.item({
    id: 'utility-big-city-four', name: 'Framed Big City Four poster',
    roomId: 'utility', category: 'wall-art', symbol: 'art', collide: false,
    x: (-7.34 - 6.53) / 2, z: northSurface - depth / 2 - 0.001,
    width, height, depth, bottom: 1.30, yaw: Math.PI
  });
  const blackFrame = kit.material('Big City Four black frame', 0x151515, {roughness: 0.67});
  kit.box(poster, 'Thin black poster backing', width, height, depth, 0, height / 2, 0, blackFrame);
  const print = kit.material('Big City Four printed face', 0xffffff, {roughness: 0.94});
  print.map = assets.utilityPosterTexture ?? null;
  print.needsUpdate = true;
  const faceWidth = width - 0.002;
  const faceHeight = faceWidth * utilityPosterArtwork.height / utilityPosterArtwork.width;
  const face = kit.mesh(poster, 'North-facing Big City Four print',
    new THREE.PlaneGeometry(faceWidth, faceHeight), print, 0, height / 2, depth / 2 + 0.0006);
  face.castShadow = false;

  // The photographed exit occupies the former sewing-table bay. A shallow
  // table fits beneath the north window with walking space at the machines.
  const sewing=kit.item({id:'utility-sewing-table',name:'Sewing table and sewing machine',
    roomId:'utility',x:site.house.exteriorOpenings.utilityWindow.x,z:-13.995,
    width:1.06,depth:.48,height:1.18,category:'table',symbol:'table',
    notes:'Estimated position beneath the utility window, west of the north entrance.'});
  B(sewing,'sewing cabinet top',1.05,.04,.47,0,.755,0,wood);
  for(const x of [-.46,.46])for(const z of [-.18,.18])B(sewing,'sewing table leg',.045,.725,.045,x,.3625,z,wood);
  B(sewing,'sewing table apron',.98,.12,.025,0,.68,.19,wood);handle(sewing,.30,.68,.219,.14);
  const machine=group(sewing,'ivory sewing machine',-.04,.78,.015);
  B(machine,'sewing machine base',.46,.035,.205,0,.0175,0,ivory);
  enamelBody(machine,'sewing motor column',.115,.265,.16,.15,.161,-.008,ivory);
  enamelBody(machine,'sewing horizontal arm',.35,.095,.14,-.005,.281,-.01,ivory);
  enamelBody(machine,'sewing needle head',.09,.20,.13,-.155,.213,-.01,ivory);
  B(machine,'needle shaft',.006,.072,.006,-.155,.072,.017,chrome);
  B(machine,'needle plate',.13,.004,.13,-.155,.039,.017,chrome);
  const wheel=C(machine,'sewing hand wheel',.068,.068,.027,.227,.228,-.01,chrome,24);wheel.rotation.z=Math.PI/2;
  C(machine,'thread spool',.023,.023,.042,.06,.351,-.005,ivory,16);
  C(machine,'spool pin',.003,.003,.064,.06,.36,-.005,chrome,10);
  knob(machine,.106,.215,.077,.023);
  pipe(machine,'needle thread line',[[.06,.374,-.005],[-.155,.328,.045],[-.155,.09,.025]],.0014,ivory);
  B(sewing,'sewing foot pedal',.14,.025,.19,0,.018,.16,dark);
  pipe(sewing,'sewing pedal cable',[[.1,.045,.10],[.22,.04,-.10],[.25,.65,-.20]],.005,dark);

  const heater=kit.item({id:'utility-water-heater',name:'Cylindrical water heater',roomId:'utility',x:-3.94,z:-13.88,width:.64,depth:.68,height:2.22,category:'utility',symbol:'water-heater'});
  for(const angle of [0,Math.PI*2/3,Math.PI*4/3])C(heater,'water heater support foot',.032,.032,.05,Math.sin(angle)*.21,.025,Math.cos(angle)*.21,almond,12);
  C(heater,'water heater cylindrical tank',.270,.270,1.48,0,.80,0,ivory,40);
  C(heater,'water heater top cap',.272,.266,.07,0,1.565,0,almond,40);
  C(heater,'water heater base ring',.277,.277,.055,0,.065,0,almond,40);
  B(heater,'water heater control cover',.14,.12,.040,0,.29,.272,almond);
  knob(heater,0,.29,.302,.025);
  B(heater,'small water heater label',.118,.19,.004,0,1.11,.271,laminate);
  for(const y of [1.06,1.09,1.12,1.15])B(heater,'water heater label rule',.085,.003,.003,0,y,.275,dark);
  C(heater,'water heater flue collar',.087,.12,.08,0,1.64,0,chrome,24);
  C(heater,'water heater vertical vent',.067,.067,.45,0,1.89,0,chrome,24);
  pipe(heater,'water heater vent elbow',[[0,2.09,0],[0,2.14,-.08],[0,2.14,-.20]],.067,chrome);
  for(const x of [-.16,.16])pipe(heater,'short utility service pipe',[[x,1.59,0],[x,1.77,0],[x,1.81,-.22]],.012,copper);
  C(heater,'water heater drain cock',.015,.015,.065,0,.17,.293,copper,12).rotation.x=Math.PI/2;
  kit.group.updateMatrixWorld(true);
  const jarBounds=new THREE.Box3().setFromObject(jar),jarCenter=jar.getWorldPosition(new THREE.Vector3());
  const jarDimensions=new THREE.Vector3();jarBounds.getSize(jarDimensions);
  const result=kit.finish();
  result.group.userData.cookieJar={sourcePhoto:'IMG_0035.jpeg',supportId:'kitchen-cookie-counter',eras:[1981,1987],
    worldCenter:[jarCenter.x,jarCenter.y,jarCenter.z],supportTopAboveFloor:.900,supportTopWorld:plan.floorY+.900,
    geometryBounds:{min:jarBounds.min.toArray(),max:jarBounds.max.toArray()},worldDimensions:jarDimensions.toArray(),
    estimatedBodyDiameter:.296,lidDiameter:.278,knobDiameter:.076,height:.309,
    details:['Rounded tan glazed ceramic body','Dark reddish-brown neck and fine lid edge','Gently conical stepped lid','Short gray-brown pedestal with broad disk knob','Two small side lug handles','Restrained throwing rings and irregular glaze'],
    counterGeometryChanged:false,counterColliderChanged:eastBankShiftX!==0,counterTranslationX:eastBankShiftX,separateCollider:false,labelRemoved:true,
    uncertainty:'Visible shape and finish follow the photograph. Absolute size, concealed reverse handle and glaze variation are estimates. No manufacturer or historical production date is inferred.'};
  result.group.userData.counterFinish={
    westWorktops:'Smooth pale surfaces on the microwave corner, sink, dishwasher, small-appliance counter and peninsula, from IMG_0188 and IMG_0192–0202',
    backsplash:'Blue square vertical tiles on the west and south cooking walls in both reconstruction eras',
    separateCounter:'Dark horizontal tiles confirmed by IMG_0205–0206; established eastern counter placement and existing era treatment retained because the cropped photographs do not establish a remodel date',
    tilePitchMetres:.10,groutWidthMetres:.0024,floorChanged:false};
  result.group.userData.layoutAdjustment={eastBankShiftX,kidsTableShiftX:childTableShiftX,cooktopOnSouthReturn:true,separateEastWallOven:true,microwaveYaw:3*Math.PI/4,tableDimensionsChanged:false,westWorkRunMoved:false,northBuffetMoved:false};
  result.group.userData.peninsula=peninsulaDetails;
  result.group.userData.videoProps=videoDetails;
  result.group.userData.snacks=snackDetails;
  result.group.userData.photoCounterDetails={sourcePhoto:'IMG_9960.jpeg',eras:[1981,1987],stoolIds:counterStoolIds,stoolSeatAboveFloor:.665,counterTopAboveFloor:.900,supportId:'kitchen-buffet',
    potteryIds:['kitchen-counter-brown-crock','kitchen-counter-small-lidded-jar','kitchen-counter-dark-lidded-dish'],
    placement:'Two stools along the south edge of the existing north buffet and pottery in unused counter space. Placement is inferred; the approved floor plan and wide kitchen-family opening are retained.',
    collisions:'Stools have their own compact floor colliders. Pottery is nonblocking on the already-solid buffet.'};
  result.group.userData.childFeedingPieces={sourcePhoto:'IMG_0024.jpeg',eras:[1981,1987],itemIds:['kitchen-child-water-cup','kitchen-child-food-cup'],supportId:'kitchen-kids-table',supportTopAboveFloor:childTableTop,
    placement:'Silver handled water cup to the left of the red food dish on the existing low kitchen kids table, as requested. Jared confirms the cup finish; their indoor location and dimensions are inferred from the backyard photograph.',
    collisions:'Nonblocking tabletop details use the existing kids table collider. The outside orange-and-yellow table/bench is built separately in the backyard.'};
  return {...result,notes:[
    'The twenty kitchen stills IMG_0187–0206 resolve smooth pale worktops along the west cooking/sink run and peninsula, with blue square tiles on the vertical backsplash. IMG_0205–0206 confirm a separate tiled horizontal counter; assigning that cropped view to the established east bank remains an inference. The images do not establish new dates or exact colors.',
    'The west-attached peninsula and overhead cupboard return follow both north-up sketches and IMG_0198–0202. Their open gap preserves the view toward the breakfast area. The free eastern tip leaves the kitchen-family circulation route open. Dimensions and concealed construction are estimates; the breakfast furniture is reserved for a separate pass.',
    'IMG_0187 resolves the south cooking unit as a four-coil electric cooktop with four small surface controls, separate from the east wall oven. IMG_0188 guides the diagonal microwave, and IMG_0189–0191 guide the broad wooden canopy and hanging pans. Both reconstruction eras use these geometry corrections.',
    'Simple wood doors, dark bow handles and exposed hinges, the double sink, pasta jars and the earlier Quasar interpretation are retained. Added details include the ribbed chrome blender, toaster, pale appliance base, paper-towel roll, wire sink rack with utensil cup, soap pump, cutting board and pale lidded canister. Their proportions follow the photographs; exact brands and concealed surfaces are not inferred.',
    'IMG_0035 resolves the cookie jar as rounded tan glazed pottery with a dark reddish-brown rim, stepped lid, broad disk-topped knob and small side lugs. It replaces the ochre cylinder and cream label on the same counter. Its approximately 0.296 m body diameter and 0.309 m height are estimates; the foot rests directly on the unchanged counter top in both eras.',
    'Cream/red/black Goldfish packaging follows the family photograph; yellow Nilla packaging follows a print ad attributed to 1983; the red/yellow Barnum’s Animals wagon is an inferred household brand based on older carton artwork. Shared period reconstructions serve both years; exact 1981/1987 editions are unverified.',
    'IMG_9960 supplies two tall dark wooden stools and partially visible brown pottery/dark lidded counter objects. The stools use a 0.665 m seat height for the existing 0.900 m buffet; this counter placement is inferred to preserve the approved kitchen-family passage. All remain in both eras, and the snack packages are unchanged.',
    'IMG_0024 supplies a loop-handled water cup and a rounded red-orange food dish with a light base. Jared confirms that the water cup is silver. Both sit on the existing 0.520 m-high kitchen kids table in both eras, with a small pale spoon. Their broad silhouettes follow the photo; size, hidden surfaces, water level and the lid interpretation are estimates.'
  ]};
}
