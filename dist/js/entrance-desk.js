import {createFurnishingKit} from './furnishing-kit.js';
import {makeCentaur,makeCrystalBowl} from './hall-porcelain.js';

export const hallMirrorName='Entrance hall arched mirror';
export const hallPrints=['left','right'].map((side,i)=>({
  filename:'partridges-'+side+'.webp',textureKey:'partridges'+i,
  reference:'IMG_017'+(i+1)+'.jpeg',name:'Hall birds '+side,
  url:new URL('../assets/hall/partridges-'+side+'.webp',import.meta.url),
  width:440,height:320,placeholder:'#ece6d3'
}));

// Front elevation, looking east. The hall stays open along the front-door axis.
// All positions follow the opposite cased opening, including both works on paper.
export function buildEntranceDesk(T,plan,assets={}){
  const kit=createFurnishingKit(T,plan,'Entrance hall furnishings');
  const {mesh,box,cylinder,material}=kit,pi=Math.PI;
  const opening=plan.walls.find(w=>w.id==='living-entry-hall');
  const center=opening.a[1]+opening.openings.find(o=>o.id==='living-entry').center;
  const wall=plan.entrance.east-plan.wallThickness/2;
  const item=(id,name,dz,inset,bottom,width,depth,height,extra={})=>kit.item({
    id:'entry-'+id,name,roomId:'entry',x:wall-inset,z:center+dz,yaw:-pi/2,
    bottom,width,height,depth,collide:false,category:'detail',symbol:'keepsake',
    sourcePhoto:'IMG_0175.jpeg',...extra
  });
  const polished=(name,color,r=.3)=>material(name,color,{roughness:r,wood:true});
  const walnut=polished('Hall walnut',0x553121),edge=polished('Polished walnut edge',0x71422b,.25),
    shade=polished('Dark wood molding',0x38211a),veneer=polished('Matched walnut veneer',0x663921,.21);
  const brass=material('Aged brass buttons',0xb38a46,{metalness:.57,roughness:.31}),
    ivory=material('Ivory piping',0xe6d6b2),seat=material('Champagne woven seat',0xd1b683,{roughness:.95});
  function ellipse(p,n,m,x,y,z,w,h,d,steps=20){
    const o=mesh(p,n,new T.SphereGeometry(1,steps,Math.max(6,steps/2)),m,x,y,z);
    o.scale.set(w,h,d);return o;
  }
  function line(p,n,m,pts,r,segments=16,loop=false){
    const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),loop);
    return mesh(p,n,new T.TubeGeometry(curve,segments,r,7,loop),m);
  }
  function lathe(p,n,m,x,y,z,profile,steps=24){
    return mesh(p,n,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),steps),m,x,y,z);
  }
  function slab(p,n,m,s,h,x,y,z,b=.002){
    const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:26});
    g.rotateX(-pi/2);return mesh(p,n,g,m,x,y+b,z);
  }
  function bow(p,n,m,w,d,y,h,curve=.097,b=.002){
    const s=new T.Shape(),a=w/2,bk=d/2,side=-bk+curve;
    s.moveTo(-a,bk);s.lineTo(-a,side);s.bezierCurveTo(-.53*a,side-curve*4/3,.53*a,side-curve*4/3,a,side);
    s.lineTo(a,bk);s.closePath();return slab(p,n,m,s,h,0,y,0,b);
  }
  // One wide, shallow drawer follows the curved apron between the corner posts.
  const desk=item('desk','Bow-front hall desk',0,.244,.004,.862,.452,.764,{
    category:'furniture',symbol:'desk',collide:true,
    notes:'Opposite the living room. The drawer depth and the turned profile follow the proportions of IMG_0173 through IMG_0176.'
  });
  bow(desk,'Lower rounded rail',edge,.836,.428,.587,.018);
  bow(desk,'Apron shadow',shade,.821,.414,.603,.12);
  bow(desk,'Drawer face',walnut,.742,.426,.613,.096,.079);
  bow(desk,'Drawer inset',veneer,.685,.432,.621,.081,.067);
  bow(desk,'Upper edge',edge,.84,.433,.718,.014);
  bow(desk,'Lip shadow',shade,.847,.44,.731,.007);
  bow(desk,'Polished bow top',veneer,.852,.442,.738,.026,.1,.004);
  for(const s of [-1,1]){
    const x=s*.274;
    ellipse(desk,'Escutcheon',brass,x,.662,.179,.021,.017,.006);
    ellipse(desk,'Drawer knob',brass,x,.662,.189,.013,.013,.011);
    box(desk,'Inset corner post',.043,.121,.044,s*.381,.664,.122,walnut);
    box(desk,'Raised side trim',.009,.032,.321,s*.412,.777,-.05,edge);
    ellipse(desk,'Gallery terminal',brass,s*.412,.792,.108,.006,.006,.006);
  }
  box(desk,'Raised back edge',.829,.033,.012,0,.778,-.208,edge);
  function legs(p,w,back,front,h){
    for(const s of [-1,1])for(const z of [back,front]){
      const x=s*w;
      lathe(p,'Turned tapered leg',walnut,x,0,z,[[0,0],[.011,0],[.012,.014],[.010,.028],
        [.017,h-.131],[.018,h-.117],[.024,h-.105],[.024,h-.092],[.021,h-.088],
        [.023,h-.08],[.027,h-.066],[.026,h-.047],[.018,h-.026],[.02,h-.015],[.022,h],[0,h]],20);
      cylinder(p,'Turned band',.023,.023,.007,x,h-.086,z,edge,20);
      cylinder(p,'Brass toe',.011,.0115,.014,x,.007,z,brass,16);
    }
  }
  legs(desk,.384,-.185,.112,.595);
  const stool=item('stool','Upholstered oval stool',0,.272,.004,.657,.368,.479,{
    symbol:'chair',category:'furniture',sourcePhoto:'IMG_0174.jpeg',supportId:'entry-stone'
  });
  legs(stool,.21,-.107,.107,.367);
  const seatPart=(n,m,profile)=>lathe(stool,n,m,0,0,0,profile,56).scale.z=.56;
  seatPart('Oval seat rail',walnut,[[0,.348],[.302,.348],[.316,.352],[.321,.362],[.321,.404],[.31,.414],[0,.414]]);
  seatPart('Carved seat rim',edge,[[.311,.352],[.325,.355],[.325,.362],[.32,.366]]);
  seatPart('Padded seat',seat,[[.304,.401],[.318,.409],[.327,.427],[.325,.451],[.305,.465],[.26,.474],[.15,.478],[0,.479]]);
  seatPart('Welt',ivory,[[.325,.43],[.329,.432],[.329,.436],[.325,.438]]);
  // A round arch over straight sides, with a narrow bevel caught inside the frame.
  const mirror=item('mirror','Arched hall mirror',0,.036,.89,.685,.064,1.025,{
    sourcePhoto:'IMG_0173.jpeg',category:'wall-art',symbol:'art'
  });
  function arched(w,h){
    const r=w/2,s=new T.Shape();
    s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,pi,false);s.closePath();return s;
  }
  function layer(name,m,w,h,y,z,d){
    const g=new T.ExtrudeGeometry(arched(w,h),{depth:d,bevelSize:.003,bevelThickness:.002,bevelSegments:3,curveSegments:28});
    mesh(mirror,name,g,m,0,y,z);
  }
  layer('Arched walnut frame',walnut,.677,1.021,.003,-.029,.03);
  layer('Raised dark edge',shade,.659,1.003,.012,.002,.011);
  layer('Beveled molding',edge,.643,.987,.02,.014,.006);
  layer('Gilt sight edge',brass,.61,.954,.036,.021,.004);
  const g=new T.ShapeGeometry(arched(.598,.942),32),v=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<v.count;i++)uv.setXY(i,.5-v.getX(i)/.598,v.getY(i)/.942);
  const glass=material(hallMirrorName,0xe8efee,{roughness:.025,metalness:1});
  mesh(mirror,'Hall mirror glass',g,glass,0,.042,.028).castShadow=false;
  // Small matching frames with a dark olive-grey mat and pale inner bevel.
  const mat=material('Warm grey olive mats',0x555748,{roughness:1});
  for(const [i,art] of hallPrints.entries()){
    const panel=item('birds-'+(i?'right':'left'),i?'Partridges, standing bird on left':'Partridges, standing bird on right',
      i ? .831 : -.831,.026,1.36,.457,.052,.342,{category:'wall-art',symbol:'art',sourcePhoto:art.reference});
    box(panel,'Walnut picture frame',.457,.342,.026,0,.171,-.01,walnut);
    box(panel,'Molding highlight',.446,.331,.011,0,.171,.008,edge);
    box(panel,'Rebate',.43,.316,.01,0,.171,.013,shade);
    box(panel,'Card mat',.411,.301,.005,0,.171,.017,mat);
    box(panel,'Recess bevel',.296,.217,.003,0,.171,.02,ivory);
    const paper=material(art.name,assets[art.textureKey]?0xffffff:0xf0e6d1,{roughness:.85});
    if(assets[art.textureKey])paper.map=assets[art.textureKey];
    mesh(panel,'Paired bird study',new T.PlaneGeometry(.288,.2095),paper,0,.171,.022);
    for(const s of [-1,1]){
      box(panel,'Fine gilt vertical',.003,.31,.004,.212*s,.171,.019,brass);
      box(panel,'Fine gilt horizontal',.426,.003,.004,0,.171+s*.155,.019,brass);
    }
  }
  const parts={T,mesh,box,cylinder,material,line,ellipse,lathe,brass,ivory};
  const onDesk={supportId:'entry-desk',sourcePhoto:'IMG_0176.jpeg'};
  makeCentaur(parts,item('centaur','Porcelain centaur with fruit basket and seated companion',-.161,.247,.768,.29,.168,.36,{
    ...onDesk,sourcePhoto:'IMG_0287.jpeg',placementReference:'IMG_0176.jpeg',
    notes:'The supplied close reference establishes the white glazed centaur, chestnut horse patches, small seated companion, raised arm supporting a woven fruit basket, grape clusters and cream-and-gold decorated plinth. Its position follows the original hallway photograph; unseen surfaces and exact dimensions are estimated.'
  }));
  makeCrystalBowl(parts,item('incense','Cut crystal bowl with incense',.14,.224,.768,.338,.314,.093,onDesk));
  finishHall(T,kit,plan,wall,center);
  return kit.finish();
}

function finishHall(T,kit,plan,wall,center){
  const {item,material,mesh,box}=kit,{front,end,west,east}=plan.entrance;
  const ivory=material('Entrance white paint',0xfafafa,{roughness:.96});
  const w=east-west-plan.wallThickness,d=front-end-plan.wallThickness/2;
  const wallEnd=plan.walls.find(q=>q.id==='entry-private-divider');
  const stop=wallEnd.a[1]+wallEnd.openings[0].center+wallEnd.openings[0].width/2;
  const span=front-stop,high=plan.wallTop-plan.floorY-.107;
  const paint=item({id:'entry-desk-wall',roomId:'entry',name:'White wall opposite living room',
    category:'wall-finish',symbol:'art',x:wall-.002,z:front-span/2,width:.004,depth:span,bottom:.104,height:high,collide:false});
  box(paint,'White paint',.003,high,span,0,high/2,0,ivory);
  const hardware=material('Hall socket recess',0x675e4e);
  const outlet=center+1.008-(front-span/2);
  box(paint,'Receptacle plate',.009,.114,.07,-.005,.168,outlet,material('Bakelite wall plate',0xe9e0cd));
  for(const y of [.146,.19])for(const side of [-1,1])
    box(paint,'Socket',.003,.011,.003,-.0105,y,outlet+side*.006,hardware);
  const stone=item({id:'entry-stone',roomId:'entry',name:'Irregular stone entry floor',
    x:(west+east)/2,z:front-d/2,width:w,depth:d,bottom:.001,height:.003,collide:false,category:'floor',symbol:'floor',
    sourcePhoto:'IMG_0175.jpeg',notes:'The color mix and joints are estimated from the strip beneath the desk.'});
  box(stone,'Pale joints',w,.001,d,0,.0005,0,material('Warm stone grout',0xb7ad98));
  // A clipped cell around each irregularly spaced center, with fine grout lines.
  const stains=[0x626766,0x606561,0x767a74,0x76685f,0x595d60,0x6a6964,0x777877];
  let seed=175;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const sites=[];
  for(let i=0;i<4;i++)for(let j=0;j<13;j++)
    sites.push([w*((i+.12+.76*random())/4-.5),d*((j+.12+.76*random())/13-.5)]);
  sites.forEach(([x,z],i)=>{
    let poly=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
    sites.forEach(([a,b],j)=>{
      if(i===j)return;
      const l=a-x,k=b-z,mid=(a*a+b*b-x*x-z*z)/2-.003*Math.hypot(l,k);
      const at=([u,v])=>l*u+k*v-mid;
      const next=[];
      poly.forEach((p,n)=>{
        const q=poly[(n+1)%poly.length],r=at(p),s=at(q);
        if(r<=0)next.push(p);
        if((r<=0)!==(s<=0))next.push(p.map((v,c)=>v+(q[c]-v)*r/(r-s)));
      });
      poly=next;
    });
    const stamp=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)));
    const tile=new T.ShapeGeometry(stamp);
    tile.rotateX(-Math.PI/2);
    mesh(stone,'Slate',tile,material('Foyer flagstone',stains[Math.floor(random()*stains.length)],{roughness:.52}),0,.003,0);
  });
}
