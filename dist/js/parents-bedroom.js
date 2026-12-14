// Parents' bedroom. The casing and the window and door openings belong to
// the house. These are freestanding fittings at the same scale in both years.
import {createFurnishingKit} from './furnishing-kit.js';

export const mirrorName='East dresser arched silver glass';
export const chestHeight=4.5*.3048;
export const shipPaintingArtwork={
  url:new URL('../assets/bedroom/ship-painting.webp',import.meta.url),
  width:1448,height:1086,
  reference:'9290F2DB-1904-4790-86FE-449B743E9D0F.webp',
  textureKey:'shipPaintingTexture',
  name:'Parents bedroom supplied gold-framed ship painting',
};

export function buildParentsBedroom(T,site,plan,{lacquerBoxTexture=null,shipPaintingTexture=null}={}){
  const kit=createFurnishingKit(T,plan,'Parents bedroom');
  const {box,cylinder:cyl,mesh,material:mat}=kit, pi=Math.PI, sides=[-1,1];
  const walnut=mat('Bedroom figured walnut',0x865032,{roughness:.38});
  const mahogany=mat('Bedroom dark walnut',0x58311f,{roughness:.37});
  const lip=mat('Cabinet polished walnut edge',0xb27549,{roughness:.31});
  const shadow=mat('Carved walnut recess',0x362119,{roughness:.43});
  const brass=mat('Bedroom antique brass',0xc28a44,{metalness:.63,roughness:.28});
  const gold=mat('Bedroom bright gilt',0xffd37d,{metalness:.58,roughness:.22});
  const bronze=mat('Bedroom chased bronze',0x644322,{metalness:.47,roughness:.4});
  const ivory=mat('Glazed ivory',0xf6e9cc,{roughness:.27});
  const rose=mat('Rose enamel',0xc65448,{roughness:.3});
  const navy=mat('Midnight blue',0x313c48);
  const linen=mat('Pale blue percale',0xb3c9d4,{roughness:.96});
  const sheet=mat('Cloud pillow cotton',0xcbdbe2,{roughness:.97});
  const apricot=mat('Salmon orange bed throw from IMG_0127',0xe39876,{roughness:.96,wood:false});
  const amber=mat('Golden apricot pillow',0xf1ae65,{roughness:.96});
  const cream=mat('Cream shade silk',0xffdfa3,{roughness:.83,emissive:0x5e3614});
  const paper=mat('Book page block',0xe4cca1);
  function item(id,name,x,z,width,depth,height,symbol,notes,extra={}){
    return kit.item({id:'master-'+id,name,roomId:'master',x,z,width,depth,height,symbol,notes,...extra});
  }
  function group(p,x,y,z,yaw=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;p.add(g);return g;
  }
  function oval(p,n,x,y,z,a,b,c,m,k=16){
    const o=mesh(p,n,new T.SphereGeometry(1,k,Math.max(7,k/2)),m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function cord(p,n,points,r,m,closed=false,res=18){
    const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed);
    return mesh(p,n,new T.TubeGeometry(curve,res,r,7,closed),m);
  }
  function turn(p,n,x,y,z,profile,m,steps=24){
    return mesh(p,n,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),steps),m,x,y,z);
  }
  function arch(w,h,rise){
    const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-rise);
    s.absellipse(0,h-rise,w/2,rise,0,pi,false);s.closePath();return s;
  }
  function plate(p,n,s,d,x,y,z,m,b=.004){
    const geo=new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:22});
    return mesh(p,n,geo,m,x,y,z);
  }
  function archBead(p,n,w,h,rise,y,z,r,m){
    const pts=[[-w/2,y,z],[w/2,y,z],[w/2,y+h-rise,z]];
    for(let i=1;i<=32;i++)pts.push([w/2*Math.cos(pi*i/32),y+h-rise+rise*Math.sin(pi*i/32),z]);
    const path=new T.CurvePath();
    pts.forEach((a,i)=>path.add(new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...pts[(i+1)%pts.length]))));
    mesh(p,n,new T.TubeGeometry(path,160,r,7,true),m);
  }
  function canvasMap(m,w,h,draw){
    if(m.map||typeof document==='undefined')return;
    const surface=document.createElement('canvas');surface.width=w;surface.height=h;
    const c=surface.getContext('2d');if(!c)return;
    draw(c);m.map=new T.CanvasTexture(surface);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;
  }
  // A grid with consistent UVs, also used to wrap the face veneer and bedding.
  function patch(p,n,cols,rows,f,m){
    const xyz=[],uv=[],idx=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows;xyz.push(...f(u,v));uv.push(u,v);
      if(j&&i){const a=j*(cols+1)+i;idx.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();return mesh(p,n,g,m);
  }
  function book(parent,x,y,z,w,d,h,m,yaw=0){
    const p=group(parent,x,y,z,yaw);
    box(p,'Cream page edges',w-.008,h-.006,d-.01,0,h/2,0,paper);
    for(const py of [.002,h-.002])box(p,'Book cover',w,.004,d,0,py,0,m);
    box(p,'Cloth spine',.007,h,d,-w/2,h/2,0,m);
  }
  // One convex profile runs continuously through the two doors, top drawer,
  // shelf and mouldings. Both photographed pieces have rounded front corners.
  function dresser(p,w,d,h){
    const a=w/2-.028,b=d/2-.035;
    const face=x=>b-.108*(x/a)**2;
    function course(name,y,thickness,over,m){
      const shape=new T.Shape(),r=a+over,back=d/2-.029+over;
      shape.moveTo(-r,back);shape.lineTo(r,back);shape.lineTo(r,-face(a)-over+.078);
      shape.quadraticCurveTo(r,-face(a)-over+.019,r-.075,-face(a-.075)-over);
      for(let i=1;i<=32;i++){
        const x=(r-.075)*(1-i/16);shape.lineTo(x,-face(x*(a-.075)/(r-.075))-over);
      }
      shape.quadraticCurveTo(-r,-face(a)-over+.019,-r,-face(a)-over+.078);shape.closePath();
      plate(p,name,shape,thickness,0,y,0,m,.003).rotation.x=-pi/2;
    }
    const foot=h>1?.14:.165,divider=h-.212;
    for(const sx of sides)for(const sz of sides){
      const x=sx*(a-.077),z=sz===1?face(x)-.052:-d/2+.097;
      turn(p,'Turned tapered foot',x,0,z,[[.013,0],[.021,.012],[.016,.032],[.029,foot-.05],[.035,foot-.044],[.03,foot-.032],[.038,foot-.027],[.038,foot]],mahogany,14);
      cyl(p,'Brass foot ferrule',.018,.02,.009,x,.016,z,brass,14);
    }
    course('Bowed cabinet',foot,h-foot-.047,0,mahogany);
    course('Base ledge',foot,.032,.012,walnut);
    course('Lower bead',foot+.033,.008,.018,lip);
    course('Waist bead',divider,.022,.01,walnut);
    course('Top shadow edge',h-.065,.021,.006,shadow);
    course('Rolled cornice',h-.046,.018,.016,mahogany);
    course('Polished bowed top',h-.028,.025,.024,walnut);
    function field(x0,x1,y0,y1,m){
      const f=(u,v,dist)=>{const x=x0+(x1-x0)*u;return [x,y0+(y1-y0)*v,face(x)+dist];};
      patch(p,'Bookmatched walnut panel',20,1,(u,v)=>f(u,v,.006),m);
      for(const edge of [0,1]){
        const xs=Array.from({length:9},(_,i)=>f(i/8,edge,.009));
        cord(p,'Bowed raised border',xs,.007,walnut);
        cord(p,'Inlaid border',[f(edge,0,.009),f(edge,1,.009)],.007,walnut,false,2);
        cord(p,'Fine panel stringing',xs.map(([x,y,z])=>[x,y+(edge?-.014:.014),z-.002]),.0017,lip);
      }
    }
    field(-a+.095,a-.095,divider+.032,h-.078,walnut);
    for(const s of sides){
      const x=s*a*.48,y=(divider+foot)/2+.041;
      field(s<0?-a+.095:.024,s<0?-.024:a-.095,foot+.064,divider-.024,walnut);
      const pull=group(p,x,y,face(x)+.011,s*.15);
      oval(pull,'Oval escutcheon',0,0,0,.048,.078,.01,bronze);
      for(const sign of sides)oval(pull,'Escutcheon finial',0,sign*.077,.006,.014,.02,.008,brass);
      oval(pull,'Ring attachment',0,.029,.02,.016,.015,.022,gold);
      cord(pull,'Hanging ring pull',[[0,.03,.033],[-.026,.008,.034],[-.033,-.024,.033],[0,-.05,.03],[.033,-.024,.033],[.026,.008,.034]],.005,brass,true,24);
      const k=s*a*.65;
      oval(p,'Top drawer knob stem',k,h-.132,face(k)+.018,.011,.011,.02,bronze);
      oval(p,'Top drawer brass knob',k,h-.132,face(k)+.035,.019,.019,.013,brass);
    }
  }
  const vanity=item('east-dresser','Bow-front dresser and arched mirror',7.445,-13.82,1.35,.53,2.036,'cabinet',
    'IMG_0122 to IMG_0125. The glass faces west. The lacquer miniature uses only the picture within the box lid.',{yaw:-pi/2});
  dresser(vanity,1.35,.53,.887);
  const top=group(vanity,0,.887,0);
  box(top,'Mirror ledge',1.19,.052,.12,0,.027,-.183,mahogany);
  box(top,'Ledge lip',1.21,.012,.136,0,.058,-.183,lip);
  plate(top,'Arched walnut back',arch(.835,1.065,.4175),.045,0,.065,-.218,mahogany);
  archBead(top,'Outer mirror rim',.818,1.048,.409,.073,-.165,.011,walnut);
  archBead(top,'Gilt inner mirror rim',.762,.994,.381,.099,-.162,.005,brass);
  const glass=new T.ShapeGeometry(arch(.759,.992,.3795),36);
  const pos=glass.attributes.position,uv=glass.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,.5-pos.getX(i)/.759,pos.getY(i)/.992);
  const mirror=mat(mirrorName,0xeaf1f0,{roughness:.022,metalness:1});
  mesh(top,mirrorName,glass,mirror,0,.1,-.163).castShadow=false;

  const black=mat('Black lacquer',0x20191b,{roughness:.2});
  const lacquer=group(top,-.395,.002,.054,-.13);
  box(lacquer,'Russian lacquer box',.225,.053,.151,0,.0265,0,black);
  box(lacquer,'Gilt rim',.226,.003,.152,0,.049,0,gold);
  box(lacquer,'Lacquer lid',.231,.017,.157,0,.062,0,black);
  box(lacquer,'Gold picture border',.215,.002,.138,0,.071,0,brass);
  const art=mat('Lacquer miniature from IMG_0124',0xffffff,{roughness:.43});
  if(lacquerBoxTexture)art.map=lacquerBoxTexture;
  mesh(lacquer,'Russian landscape on the lid',new T.PlaneGeometry(.207,.1294),art,0,.0725,0).rotation.x=-pi/2;
  for(let i=-10;i<=10;i++)for(const s of sides)oval(lacquer,'Gold dot edging',i*.01,.072,s*.067,.002,.0008,.0012,gold,6);
  box(lacquer,'Tiny clasp',.023,.014,.004,0,.046,.077,brass);
  const tray=oval(top,'Silver vanity tray',.032,.012,.03,.179,.012,.117,bronze,30);
  oval(top,'Inlaid tray',tray.position.x,.02,.03,.166,.006,.106,gold,30);
  for(const [x,z,r,y,m] of [[-.049,.063,.049,.024,rose],[.201,.121,.041,.001,ivory]]){
    cyl(top,'Powder compact',r,r,.02,x,y+.01,z,m);
    cyl(top,'Gilt compact seam',r+.001,r+.001,.004,x,y+.02,z,gold);
    oval(top,'Enamel compact lid',x,y+.023,z,r,.009,r,ivory);
  }
  const tube=group(top,-.207,.015,.132,-.45);
  cyl(tube,'Coral lipstick',.014,.014,.089,0,0,0,rose).rotation.z=pi/2;
  cyl(tube,'Lipstick gold collar',.0145,.0145,.015,-.02,0,0,gold).rotation.z=pi/2;
  const glassMat=mat('Cut crystal',0xe7f8fa,{roughness:.09,metalness:.18,transparent:true,opacity:.34,depthWrite:false,flatShading:true});
  const facets=mat('Crystal bevels',0xe2ebe7,{roughness:.13,metalness:.4,flatShading:true});
  const honey=mat('Eau de parfum',0xeab17a,{roughness:.18,metalness:.19});
  function bottle(x,z,y,r,h,round,m){
    const base=group(top,x,y,z,-.18);
    // Diamond-cut surface with staggered facets and a narrow neck.
    const count=round?14:12,steps=round?7:9;
    const profile=t=>round?.3+.72*Math.sin(pi*t)**.65:Math.min(1,.8+3*t,.5+4*(1-t));
    const vertex=(u,v)=>{const a=(u+(v%2)*.5)*2*pi/count,t=v/steps,rad=r*profile(t);
      return [rad*Math.sin(a),t*h,rad*Math.cos(a)];};
    const vertices=[];
    for(let j=0;j<steps;j++)for(let i=0;i<count;i++){
      const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
      vertices.push(...(j%2?[...a,...b,...c,...a,...c,...d]:[...a,...b,...d,...b,...c,...d]));
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
    mesh(base,'Cut crystal flacon',geo,glassMat).castShadow=false;
    if(round)oval(base,'Perfume reservoir',0,h*.43,0,r*.76,h*.366,r*.76,m,12);
    else cyl(base,'Perfume reservoir',r*.76,r*.76,h*.65,0,h*.385,0,m,10);
    for(let j=1;j<steps;j+=2)for(let i=0;i<count;i++){
      const [a,b,c]=vertex(i,j);
      const gem=mesh(base,'Diamond cut',new T.OctahedronGeometry(.0045),facets,a,b,c);gem.scale.y=1.56;
    }
    cyl(base,'Crystal foot',r*.77,r*.72,.009,0,.005,0,facets,12);
    cyl(base,'Gold perfume collar',r*.41,r*.59,.015,0,h,0,gold);
    cyl(base,'Stopper stem',r*.45,r*.32,.022,0,h+.015,0,bronze);
    oval(base,'Dark gilt ball stopper',0,h+.041,0,r*.61,.029,r*.61,brass);
    return base;
  }
  bottle(.058,.017,.025,.058,.096,true,ivory);
  bottle(.20,-.045,0,.042,.148,false,honey);
  bottle(.322,.047,0,.054,.175,false,honey);
  const atom=bottle(.459,-.033,0,.055,.161,true,facets);
  cord(atom,'Atomizer loop',[[.01,.16,.009],[.063,.141,.042],[.08,.064,.053],[.053,.028,.068],[.004,.065,.073]],.0035,cream);
  oval(atom,'Gold atomizer bulb',.001,.098,.072,.027,.043,.024,brass);

  const hamper=item('hamper','Laundry hamper with woven sides',7.485,-12.824,.448,.406,.705,'cabinet',
    'Lidded hamper to the right when facing the east dresser.',{yaw:-pi/2});
  const weave=mat('Lavender grey woven hamper',0xb4b1c2,{roughness:.93});
  canvasMap(weave,128,192,c=>{
    c.fillStyle='#c3c0ba';c.fillRect(0,0,128,192);
    for(let j=0;j<192;j+=4)for(let i=(j%8);i<128;i+=8){
      c.fillStyle='#fef6e6';c.fillRect(i,j,4,3);c.fillStyle='#9896a0';c.fillRect(i+4,j+2,4,1);
    }
  });
  box(hamper,'Basket',.416,.642,.368,0,.341,0,weave);
  for(const sx of sides)for(const sz of sides)box(hamper,'Basket binding',.019,.65,.019,sx*.206,.337,sz*.179,navy);
  for(const y of [.028,.637])box(hamper,'Woven edge binding',.434,.044,.387,0,y,0,navy);
  box(hamper,'Honey coloured lid',.445,.04,.402,0,.681,0,lip);
  box(hamper,'Lid tab',.072,.021,.032,0,.665,.20,brass);

  const high=item('tall-chest','Four-and-a-half-foot walnut chest',5.746,-12.64,1.28,.495,chestHeight,'cabinet',
    'IMG_0132, on the south wall between the two open doorways.',{yaw:pi});
  dresser(high,1.28,.495,chestHeight);
  for(const x of [-.463,-.305]){
    const plaque=group(high,x,chestHeight+.078,-.086);plaque.rotation.x=-.22;
    oval(plaque,'Round keepsake frame',0,0,0,.072,.079,.014,brass,24);
    oval(plaque,'Cameo',0,0,.008,.064,.069,.009,navy,24);
    oval(plaque,'Cameo relief',0,.009,.016,.025,.033,.004,ivory);
    oval(plaque,'Cameo shoulders',0,-.026,.015,.041,.014,.005,ivory);
  }
  book(high,.303,chestHeight,.006,.29,.184,.034,bronze,-.13);
  const dish=group(high,.295,chestHeight+.034,.01);
  turn(dish,'Footed china bowl',0,0,0,[[0,0],[.048,0],[.04,.013],[.073,.027],[.09,.067],[.083,.067],[.066,.032],[0,.017]],ivory).scale.z=.68;
  turn(dish,'Gilded lip',0,.064,0,[[.089,0],[.091,.004],[.081,.004]],gold).scale.z=.68;
  cord(dish,'Looped china handle',[[.069,.022,0],[.115,.044,0],[.12,.078,0],[.089,.06,0]],.007,ivory);
  oval(high,'Trinket dish',-.043,chestHeight+.018,.03,.087,.019,.062,bronze);

  // Curved, piped cushions. Each side bulges gently out from its perimeter.
  function cushion(p,name,w,h,d,x,y,z,m,seam,printed=false){
    const obj=group(p,x,y,z);
    const pow=(q,k)=>Math.sign(q)*Math.pow(Math.abs(q),k);
    function edge(a){
      const u=pow(Math.cos(a),.31),v=pow(Math.sin(a),.31);
      return [w*.5*u*(1-.048*(1-v*v)),h*.5*v*(1-.072*(1-u*u)),d*.045*Math.sin(3*a)];
    }
    for(const s of sides){
      const surface=patch(obj,name,48,9,(u,v)=>{
        const [xx,yy,zz]=edge(s*u*2*pi),f=Math.cos(v*pi/2);
        return [xx*f,yy*f,zz*f+s*d*.5*Math.sin(v*pi/2)**.73];
      },m);
      if(printed){
        const {position,uv}=surface.geometry.attributes;
        for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/w,.5+position.getY(i)/h);
      }
    }
    cord(obj,name+' welt',Array.from({length:48},(_,i)=>edge(2*pi*i/48)),.004,seam,true,80);
    return obj;
  }
  const bed=item('bed','Bed with arched headboard',5.76,-14.722,1.54,2.09,1.248,'bed',
    'IMG_0126 and IMG_0127(2). Pale blue spread and pillows, salmon-orange shams with a broad red-orange center band, and a salmon-peach folded blanket at the foot. The new supplied still sets the color arrangement.');
  plate(bed,'Dark walnut headboard',arch(1.512,.986,.364),.063,0,.242,-1.026,mahogany,.011);
  plate(bed,'Recessed arch',arch(1.425,.903,.312),.018,0,.273,-.96,walnut,.005);
  archBead(bed,'Headboard raised rim',1.455,.937,.325,.261,-.944,.015,mahogany);
  archBead(bed,'Headboard fine bead',1.408,.898,.314,.262,-.937,.004,lip);
  for(const sx of sides)for(const sz of sides)cyl(bed,'Tapered bed foot',.034,.022,.242,sx*.675,.121,sz*.88,mahogany);
  box(bed,'Bed rails',1.469,.166,1.965,0,.24,.045,mahogany);
  box(bed,'Cotton ticking',1.475,.268,1.923,0,.442,.04,sheet);
  // A draped surface follows both sides and rolls over the foot of the bed.
  function cover(n,z0,end,drop,lift,m){
    patch(bed,n,66,36,(u,v)=>{
      const a=(u*2-1),side=Math.max(0,(Math.abs(a)-.85)/.15),foot=Math.max(0,(.86-v)/.86);
      const t=Math.min(1,(1-v)/.86),low=Math.max(0,(.14-v)/.14);
      const x=Math.sign(a)*(.681*Math.min(1,Math.abs(a)/.85)+(.064+lift*.32)*Math.sin(side*1.79));
      const z=z0+t*(end-z0)+(.073+lift*.46)*Math.sin(low*1.77);
      const sag=Math.max(side,low),pleat=Math.sin(46*z+13*x)+.6*Math.cos(22*x-9*z);
      const y=.615+lift-drop*(1-Math.cos(sag*1.57))+.003*pleat+.006*Math.cos(7*x)*foot;
      return [x+Math.sign(x)*.009*pleat*side,y,z+.008*pleat*low];
    },m);
  }
  cover('Draped blue-grey spread',-.919,.954,.381,0,linen);
  cover('Salmon orange blanket folded across foot',.38,.958,.391,.024,apricot);
  const peachEdge=mat('Soft peach blanket fold and sham piping',0xf0ae8d,{roughness:.96,wood:false});
  cover('Soft peach folded blanket edge',.39,.421,.39,.029,peachEdge);
  const bandedSham=mat('Salmon orange sham with vermilion center band',0xe39876,{roughness:.97,wood:false});
  canvasMap(bandedSham,512,256,c=>{
    c.fillStyle='#e39876';c.fillRect(0,0,512,256);
    // The reference's broad red middle stripe is fabric color, not a shadow
    // or an additional loose pillow. A small irregularity follows the cloth.
    c.fillStyle='#ed503e';c.beginPath();c.moveTo(0,91);
    c.bezierCurveTo(158,87,354,98,512,91);c.lineTo(512,180);
    c.bezierCurveTo(348,174,164,183,0,177);c.closePath();c.fill();
    for(let y=0;y<256;y+=3){c.fillStyle=y%2?'#ffffff08':'#66342406';c.fillRect(0,y,512,1);}
  });
  if(bandedSham.map)bandedSham.color.setHex(0xffffff);
  for(const s of sides){
    const pillow=cushion(bed,'Large blue pillow',.734,.437,.213,s*.366,.807,-.753,linen,sheet);
    pillow.rotation.set(-.29,s*.052,s*.048);
    const warm=cushion(bed,'Salmon sham with broad red-orange stripe',.644,.368,.205,s*.36,.769,-.54,bandedSham,peachEdge,true);
    warm.rotation.set(-.36,-s*.068,s*.086);
  }
  cushion(bed,'Low pale blue pillow',.593,.265,.192,.01,.719,-.316,sheet,linen).rotation.set(-.32,.105,-.04);

  function bedside(west){
    const p=item(west?'west-stand':'east-stand',west?'West nightstand and lamp':'East nightstand and lamp',
      west?4.79:6.789,-15.472,.379,.446,1.33,'table','Dark bedside cabinet, books and a lamp with a parchment shade.');
    box(p,'Recessed plinth',.318,.069,.384,0,.035,0,shadow);
    box(p,'Night table cabinet',.357,.54,.404,0,.335,0,mahogany);
    for(const y of [.187,.403,.548]){
      box(p,'Drawer',.33,y===.548?.078:.194,.018,0,y,.208,walnut);
      oval(p,'Drawer button',0,y,.233,.017,.017,.016,brass);
    }
    box(p,'Bedside lip',.378,.034,.44,0,.621,0,walnut);
    box(p,'Bedside moulding',.374,.009,.437,0,.603,0,lip);
    const lamp=group(p,west?.048:-.045,.64,-.066);
    turn(lamp,'Lamp turned base',0,0,0,[[0,0],[.089,0],[.094,.014],[.087,.029],[.067,.034],[.066,.042],[0,.044]],brass);
    turn(lamp,'Sculpted porcelain lamp',0,.044,0,[[0,0],[.06,0],[.055,.021],[.04,.048],[.053,.118],[.035,.156],[.021,.172],[.025,.209],[.014,.236],[0,.236]],ivory);
    for(const s of sides)cord(lamp,'Swan scroll',[[s*.042,.11,0],[s*.076,.165,0],[s*.069,.209,0],[s*.046,.204,0],[s*.047,.174,0]],.009,brass);
    cyl(lamp,'Tall lamp stem',.008,.012,.403,0,.454,0,brass);
    for(const y of [.049,.22,.282])cyl(lamp,'Gilded collar',.03,.033,.007,0,y,0,gold);
    const shade=mesh(lamp,'Flared parchment shade',new T.CylinderGeometry(.081,.18,.298,52,1,true),cream,0,.498,0);
    shade.material.side=T.DoubleSide;
    for(const [y,r] of [[.349,.18],[.648,.081]])mesh(lamp,'Shade binding',new T.TorusGeometry(r,.0035,6,44),amber,0,y).rotation.x=pi/2;
    oval(lamp,'Lamp finial',0,.667,0,.012,.016,.012,brass);
    book(p,west?-.053:.054,.638,.133,.204,.137,.034,west?navy:rose,.08);
    if(west){
      book(p,-.041,.672,.122,.18,.134,.033,bronze,-.11);
      book(p,-.049,.705,.13,.163,.13,.026,lip,.13);
      cord(p,'Lamp cord',[[.011,.643,-.154],[-.18,.641,-.165],[-.205,.575,-.16],[-.194,.237,-.163],[-.174,.013,-.179],[-.104,.013,-.253]],.0035,paper);
    }else book(p,.052,.672,.123,.149,.104,.021,amber,-.23);
  }
  bedside(true);bedside(false);
  // The print above the headboard remains inferred from its surviving edge.
  // Jared has supplied the actual framed ship painting for the opposite wall.
  const print=mat('Muted landscape study',0xffffff);
  canvasMap(print,512,256,c=>{
    const sky=c.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#9fbdc2');sky.addColorStop(.58,'#fbe1b2');sky.addColorStop(1,'#ece3c5');c.fillStyle=sky;c.fillRect(0,0,512,256);
    c.fillStyle='#f4b26d';c.beginPath();c.arc(355,123,24,0,2*pi);c.fill();
    ['#b4a594','#959c8a','#777c67','#486153'].forEach((color,i)=>{
      c.fillStyle=color;c.beginPath();c.moveTo(0,256);
      for(let x=0;x<=512;x+=2)c.lineTo(x,124+31*i+17*Math.sin(x/56+i)+19*Math.sin(x/128+2*i)+3*Math.sin(x/5+i));
      c.lineTo(512,256);c.fill();
    });
  });
  const bedPrint=item('bed-print','Framed landscape',5.76,-15.834,.76,.042,.452,'art',
    'Frame position inferred from the edge above the furniture. Landscape is illustrative.',{collide:false,bottom:1.53});
  box(bedPrint,'Walnut picture frame',.76,.45,.027,0,.226,0,mahogany);
  box(bedPrint,'Gilt frame lining',.737,.427,.008,0,.226,.014,brass);
  box(bedPrint,'Paper mat',.722,.41,.005,0,.226,.019,ivory);
  mesh(bedPrint,'Small landscape',new T.PlaneGeometry(.62,.31),print,0,.226,.022);

  // The complete supplied image already contains its gold frame. A thin
  // backing gives it real depth without adding a second visible frame.
  const shipWidth=.88,shipHeight=shipWidth*shipPaintingArtwork.height/shipPaintingArtwork.width;
  const southWall=plan.walls?.find(w=>w.id==='master-south');
  const shipZ=(southWall?.a[1]??-12.3)-(southWall?.thickness??plan.wallThickness??.12)/2-.017;
  const ship=item('ship-painting','Gold-framed ship painting above the tall chest',high.position.x,shipZ,
    shipWidth,.029,shipHeight,'art',
    'Jared supplied the complete ship painting with its gold frame for the wall opposite the bed. Original pixels and 4:3 proportions are preserved. The estimated 0.88 m width is centered above the tall walnut chest, clear of its keepsakes and the ceiling.',
    {collide:false,yaw:pi,bottom:1.62,category:'wall-art',eras:[1981,1987],
      sourceImage:shipPaintingArtwork.reference,centeredAboveId:'master-tall-chest',facesId:'master-bed',
      suppliedFramePreserved:true,dimensionsEstimated:true});
  const shipEdge=mat('Ship painting shallow gilt edge',0x9a6e2e,{roughness:.52,metalness:.32,wood:false});
  box(ship,'Thin backing behind the supplied ship frame',shipWidth,shipHeight,.028,0,shipHeight/2,0,shipEdge);
  const shipFace=mat('Original ship painting and complete gold frame',shipPaintingTexture?0xffffff:0x9aafb6,{roughness:.9,wood:false});
  if(shipPaintingTexture){shipFace.map=shipPaintingTexture;shipFace.needsUpdate=true;}
  mesh(ship,'Complete supplied gold frame and ship painting',new T.PlaneGeometry(shipWidth,shipHeight),shipFace,0,shipHeight/2,.015).castShadow=false;

  const chair=item('needlepoint','Floral needlepoint armchair',4.292,-15.411,.552,.592,.965,'chair',
    'The chair turns toward the foot of the bed just north of the closet opening. Rose pattern interpreted from IMG_0130 and IMG_0131.',{yaw:.237});
  const upholstery=mat('Needlepoint rose wreath on ivory canvas',0xfff8ec,{roughness:.97});
  canvasMap(upholstery,480,480,c=>{
    // Lay out small stitches on a counted ground. Individual clusters form
    // the leaves, blossoms, curling sprays and the central bouquet.
    c.fillStyle='#e8d5b7';c.fillRect(0,0,480,480);
    const stitch=(x,y,color)=>{
      c.fillStyle=color;c.fillRect(4*x,4*y,4,4);
      c.fillStyle='#ffffff26';c.fillRect(4*x,4*y,3,1);c.fillRect(4*x,4*y+1,1,2);
      c.fillStyle='#37182433';c.fillRect(4*x+1,4*y+3,3,1);
    };
    for(let x=0;x<120;x++)for(let y=0;y<120;y++)stitch(x,y,(x+y)%2?'#e1ccad':'#e6d5bb');
    function leaf(cx,cy,r,a){
      for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){
        const u=x*Math.cos(a)+y*Math.sin(a),v=y*Math.cos(a)-x*Math.sin(a);
        if(Math.abs(u)+2*Math.abs(v)<r)stitch(Math.round(cx+x),Math.round(cy+y),v<0?'#526045':'#84925a');
      }
    }
    function roseAt(cx,cy,r,peach){
      const colors=peach?['#8e5140','#cb7755','#e89272','#ffcf92']:['#6a2936','#9c4044','#c86162','#ea9b93'];
      for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){
        const d=Math.hypot(x,y)/r,a=Math.atan2(y,x);
        if(d<.95+.09*Math.sin(6*a))stitch(Math.round(cx+x),Math.round(cy+y),colors[Math.max(0,Math.min(3,Math.floor(d*3.3+.8*Math.sin(a*3+12*d)-y/r*.62)))]);
      }
    }
    for(let i=0;i<92;i++){
      const a=i*2*pi/92,x=60+39*Math.cos(a),y=60+43*Math.sin(a);
      if(i%2===0)leaf(x,y,6,a+(i%4?.62:-.62));
      stitch(Math.round(x),Math.round(y),'#677743');
    }
    for(let i=0;i<12;i++){
      const a=i*pi/6;roseAt(60+39*Math.cos(a),60+43*Math.sin(a),i%3===0?6:3,i%3!==0);
    }
    for(let i=0;i<17;i++)leaf(60+17*Math.cos(2.4*i),58+16*Math.sin(2.4*i),8,2.4*i+.3);
    for(const [x,y,r,p] of [[52,49,7,1],[68,49,8,0],[48,63,6,0],[69,66,6,1],[60,59,9,0]])roseAt(x,y,r,p);
    for(const s of sides)for(let i=0;i<14;i++)stitch(60+s*Math.round(i*.42),72+i,'#637342');
  });
  const blush=mat('Pale rose velvet',0xddba99,{roughness:.93});
  for(const s of sides){
    cord(chair,'Curved front leg',[[s*.208,.014,.225],[s*.199,.108,.185],[s*.225,.282,.19],[s*.225,.372,.199]],.019,mahogany);
    cord(chair,'Swept back leg',[[s*.213,.014,-.25],[s*.2,.36,-.191],[s*.197,.66,-.218],[s*.219,.871,-.246]],.018,mahogany);
    cord(chair,'Carved arm rest',[[s*.204,.597,-.225],[s*.239,.627,-.056],[s*.253,.613,.158],[s*.246,.594,.208],[s*.232,.558,.187],[s*.226,.38,.177]],.017,walnut);
    oval(chair,'Upholstered elbow rest',s*.246,.634,.059,.025,.015,.119,blush).rotation.x=.066;
    oval(chair,'Arm scroll',s*.248,.592,.19,.024,.025,.025,lip);
    oval(chair,'Front toe',s*.208,.016,.225,.023,.016,.025,walnut);
  }
  const back=group(chair,0,.399,-.182);back.rotation.x=-.142;
  plate(back,'Scalloped walnut chair back',arch(.435,.535,.099),.035,0,0,-.05,mahogany,.011);
  archBead(back,'Curved chair rail',.424,.522,.094,.008,-.01,.014,walnut);
  const pad=plate(back,'Padded tapestry back',arch(.386,.485,.077),.042,0,.027,-.017,upholstery,.009);
  const pts=pad.geometry.attributes.position,tc=pad.geometry.attributes.uv;
  for(let i=0;i<pts.count;i++)tc.setXY(i,.5+pts.getX(i)/.406,pts.getY(i)/.505);
  archBead(back,'Gimp braid',.396,.496,.085,.022,.027,.004,amber);
  const seat=group(chair,0,.402,.023);
  const edge=a=>[.24*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.53,0,.227*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.57];
  const path=Array.from({length:46},(_,i)=>edge(i*2*pi/46));
  cord(seat,'Curved chair apron',path.map(([x,,z])=>[x*.95,-.052,z*.97]),.027,walnut,true,64);
  cord(seat,'Seat cord',path,.006,amber,true,64);
  for(const side of sides){
    const surface=patch(seat,'Needlepoint seat',48,9,(u,v)=>{
      const [x,,z]=edge(-side*2*pi*u),t=Math.cos(pi*v/2);
      return [x*t,side*.062*Math.sin(pi*v/2)**.67,z*t];
    },side===1?upholstery:blush);
    const p=surface.geometry.attributes.position,uv=surface.geometry.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/.49,.5-p.getZ(i)/.46);
  }
  const curtains=mat('Mauve grey bedroom drapes',0x947c78,{side:T.DoubleSide,roughness:1});
  for(const [i,x] of site.house.exteriorOpenings.masterRearWindows.centers.entries()){
    const p=item('drapes-'+i,'Gathered window drapes',x,-15.785,1.155,.14,1.52,'curtain',
      'Folded fabric at the north jambs.',{collide:false,bottom:.788});
    cyl(p,'Curtain rod',.011,.011,1.149,0,1.492,0,bronze).rotation.z=pi/2;
    for(const s of sides){
      oval(p,'Curtain finial',s*.58,1.492,0,.021,.018,.018,brass);
      patch(p,'Gathered drape',40,8,(u,v)=>[s*.472+(u-.5)*(.183+.027*(1-v)),v*1.481+.006*Math.cos(24*u),.025*Math.cos(10*pi*u+.15*Math.sin(v*6))+.027*(1-v)],curtains);
    }
  }

  const tree=item('pine','Tall potted plant',7.365,-15.262,.699,.728,2.173,'plant',
    'One tiered, feathery indoor tree between the right bedside table and the left end of the dresser.');
  const clay=mat('Dark glazed stoneware',0x343a3b,{roughness:.34});
  turn(tree,'Plant pot',0,0,0,[[0,0],[.14,0],[.157,.027],[.182,.273],[.196,.274],[.196,.31],[.172,.31],[.17,.246]],clay);
  cyl(tree,'Potting soil',.17,.17,.014,0,.284,0,shadow);
  cyl(tree,'Pine trunk',.006,.022,1.864,0,1.219,0,walnut,12);
  const fronds=[0x214f30,0x426e39,0x628444].map((color,i)=>mat('Pine sprays '+i,color,{side:T.DoubleSide}));
  // Whorls of wispy branchlets with short tapered tips. Batch the foliage
  // directly to avoid separate objects for each needle.
  const sprays=[[],[],[]];
  for(let tier=0;tier<9;tier++)for(let branch=0;branch<8;branch++){
    const a=tier*1.92+branch*pi/4+.1*Math.sin(tier+branch),h=.58+tier*.186+.031*Math.sin(7*a);
    const len=(.389-.024*tier)*(.94+.084*Math.cos(a*4));
    const pos=(u,v,lift)=>[u*len*Math.cos(a)-v*Math.sin(a),h+.074*Math.sin(pi*u)-len*.28*u+lift,u*len*Math.sin(a)+v*Math.cos(a)];
    cord(tree,'Pine bough',[pos(0,0,0),pos(.5,0,0),pos(1,0,0)],.0035,fronds[0],false,7);
    for(const sign of sides)for(let i=0;i<21;i++){
      const u=i/22,w=sign*(.057+.05*Math.sin(3.7*u))*(1-tier*.056)*(1+.2*Math.cos(97*u+a));
      const v=sprays[(i+branch+tier)%3];
      v.push(...pos(u,0,0),...pos(u+.037,0,.004),...pos(u+.107,w,-.06-.016*Math.sin(i)));
      v.push(...pos(u,0,0),...pos(u+.05,0,0),...pos(u+.094,w*.61,.018*Math.sin(i+a)));
    }
  }
  sprays.forEach((vertices,i)=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
    mesh(tree,'Tiered evergreen sprays',g,fronds[i]);
  });
  return kit.finish();
}
