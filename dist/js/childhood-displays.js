// Later childhood, IMG_0160 through IMG_0170 and IMG_0256. Dimensions are in metres.
// Local +Z faces the viewer. All surfaces use room light, never the tape tint.
import {createFurnishingKit} from './furnishing-kit.js';
import {deskPainting} from './bedroom-photo-assets.js';
import {buildRedShelves} from './childhood-shelves.js';
import {buildDeskPlush} from './childhood-plush.js';
import {buildGamesDisplay} from './childhood-games.js';

export function buildChildhoodDisplays(T,site,plan,assets={}){
  const kit=createFurnishingKit(T,plan,'Childhood displays');
  const {box,cylinder,mesh,material}=kit;
  const item=d=>kit.item({roomId:'child',eras:[1987],collide:false,category:'detail',symbol:'keepsake',...d});
  function group(p,name,x=0,y=0,z=0,yaw=0){
    const q=new T.Group();q.name=name;p.add(q);q.position.set(x,y,z);q.rotation.y=yaw;return q;
  }
  function oval(p,label,m,x,y,z,a,b,c,n=12){
    const q=mesh(p,label,new T.SphereGeometry(1,n,Math.max(5,n/2)),m,x,y,z);
    q.scale.set(a,b,c);return q;
  }
  function rod(p,label,m,a,b,r,t=r,n=10){
    const u=new T.Vector3(...a),v=new T.Vector3(...b),mid=u.clone().lerp(v,.5);
    const q=cylinder(p,label,t,r,u.distanceTo(v),...mid.toArray(),m,n);
    q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return q;
  }
  function arc(p,label,m,points,r,n=12){
    return mesh(p,label,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),n,r,6),m);
  }
  function plaque(p,label,m,pts,d,x,y,z){
    const s=new T.Shape(pts.map(v=>new T.Vector2(...v)));
    return mesh(p,label,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,x,y,z-d/2);
  }
  function flat(p,label,m,w,h,x,y,z){
    return mesh(p,label,new T.PlaneGeometry(w,h),m,x,y,z);
  }
  function photo(label,key){
    const m=material(label,assets[key]?0xffffff:0xb6a389,{roughness:.94,wood:false});
    if(assets[key])m.map=assets[key];return m;
  }
  function print(label,w,h,draw){
    const m=material(label,0xffffff,{wood:false,roughness:.76});
    if(!m.map&&typeof document!=='undefined'){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const ctx=c.getContext('2d');
      if(ctx){draw(ctx,w,h);m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.map.name=label;m.map.anisotropy=4;}
    }
    return m;
  }
  const red=material('Child shelf red lacquer',0xb8222b,{roughness:.34}),blue=material('Toy cobalt',0x215a9d),
    green=material('Painted pine green',0x1d483c),yellow=material('Enamel yellow',0xf4b83d),pink=material('Rose pink',0xe49296),
    cream=material('Warm ivory',0xfff7e3),black=material('Soft black paint',0x23232d),navy=material('Painted midnight blue',0x1b314c),
    wood=material('Maple wood toy',0xd29b60),brown=material('Toasted walnut',0x86502f),brass=material('Antique brass pulls',0xcf9b43,{metalness:.52,roughness:.36}),
    white=material('Frost white enamel',0xfbfaf5,{roughness:.37}),dark=material('Desk walnut',0x573929,{roughness:.41});
  const parts={T,item,material,box,cylinder,mesh,group,oval,rod,arc,plaque,flat,photo,print,red,blue,green,yellow,pink,cream,black,navy,wood,brown,brass,white,dark};
  function frame(p,w,h,d,m,b){
    for(const s of [-1,1]){
      box(p,'Frame rail',w,b,d,0,h/2+s*(h-b)/2,0,m);
      box(p,'Frame stile',b,h-2*b,d,s*(w-b)/2,h/2,0,m);
    }
  }
  const board=item({id:'child-bulletin',name:'Schoolwork and clock over the bed',x:7.723,z:-2.797,yaw:-Math.PI/2,
    bottom:1.015,width:1.12,height:.926,depth:.064,category:'wall-art',symbol:'picture',sourcePhoto:'IMG_0160.jpeg',
    notes:'The snowman, bunny, chick, other cutouts, schoolwork and dinosaur calendar are sampled from the tape.'});
  frame(board,1.12,.926,.034,brown,.023);
  box(board,'Cork panel',1.084,.89,.012,0,.463,-.006,brown);
  flat(board,'Original pinned artwork',photo('East board papers','boardArt'),1.076,.882,0,.463,.001);
  for(const [u,v,m] of [[66,34,blue],[291,161,red],[376,77,black],[18,312,red],[196,289,red],[432,293,yellow],[575,274,black],[350,363,navy]]){
    oval(board,'Pushpin',m,(u/650-.5)*1.076,.463+(.5-v/531)*.882,.008,.007,.007,.008,8);
  }
  const clock=group(board,'Round red classroom clock',.409,.75,.016);
  const face=print('Clock numerals',320,320,c=>{
    c.fillStyle='#fff8e4';c.fillRect(0,0,320,320);c.translate(160,160);
    c.fillStyle='#242c3a';c.font='bold 31px Arial';c.textAlign='center';c.textBaseline='middle';
    for(let k=0;k<60;k++){
      const a=k*Math.PI/30;c.save();c.rotate(a);c.fillRect(-1.5,-153,3,k%5?6:13);c.restore();
      if(k%5===0)c.fillText(String(k/5||12),Math.sin(a)*119,-Math.cos(a)*119);
    }
  });
  rod(clock,'Clock case',red,[0,0,-.014],[0,0,.021],.124,.121,48);
  mesh(clock,'Clock dial',new T.CircleGeometry(.102,48),face,0,0,.022);
  mesh(clock,'Bullnose bezel',new T.TorusGeometry(.112,.010,10,48),red,0,0,.02);
  rod(clock,'Short clock hand',black,[0,0,.025],[.05,.026,.025],.005,.003);
  rod(clock,'Long clock hand',black,[0,0,.028],[.079,0,.028],.004,.002);
  oval(clock,'Clock spindle',brass,0,0,.03,.007,.007,.005);
  const win=site.house.exteriorOpenings.eastWindows.find(w=>w.room==='child');
  const drapes=item({id:'child-east-drapes',name:'Tied red side-window curtains',x:7.68,z:win.z,yaw:-Math.PI/2,bottom:.72,
    width:win.width+.098,depth:.13,height:1.51,category:'wall-art',sourcePhoto:'IMG_0161.jpeg'});
  rod(drapes,'Side curtain rod',black,[-.607,1.475,0],[.607,1.475,0],.011);
  const cloth=material('Side window cotton',0xbd2934,{side:T.DoubleSide,roughness:1});
  for(const s of [-1,1]){
    const g=new T.PlaneGeometry(1,1,32,24),a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      const t=a.getY(i)+.5,u=a.getX(i)+.5,fold=Math.sin(10*Math.PI*u);
      const spread=.078+.248*Math.pow(Math.abs(t-.39)/.61,1.25);
      a.setXYZ(i,s*(.579-u*spread),1.47*t+.01*fold*(1-t),.006+.028*fold+.048*Math.sin(t*Math.PI));
    }
    g.computeVertexNormals();mesh(drapes,'Gathered side curtain',g,cloth);
    oval(drapes,'Black velvet tie',black,s*.54,.573,.055,.057,.029,.043);
  }
  const desk=item({id:'child-north-desk',name:'Walnut kneehole desk with brass pulls',x:6.205,z:-4.495,width:1.62,depth:.53,height:.82,
    category:'furniture',collide:true,symbol:'desk',sourcePhoto:'IMG_0162.jpeg',notes:'At the foot of the bed. Drawer layout below the visible top row is estimated.'});
  box(desk,'Desktop',1.62,.039,.53,0,.8005,0,dark);
  box(desk,'Desk underlip',1.59,.015,.51,0,.776,0,brown);
  function drawer(x,y,w,h){
    box(desk,'Panelled walnut drawer',w,h,.039,x,y,.225,dark);
    box(desk,'Raised drawer panel',w-.035,h-.032,.013,x,y,.247,dark);
    for(const s of [-1,1]){
      oval(desk,'Brass escutcheon',brass,x+s*.045,y+.009,.258,.021,.017,.005);
      oval(desk,'Bail pivot',brass,x+s*.041,y+.008,.266,.009,.009,.008);
    }
    arc(desk,'Curved drawer bail',brass,[[x-.041,y+.008,.266],[x-.042,y-.009,.279],[x,y-.024,.282],[x+.042,y-.009,.279],[x+.041,y+.008,.266]],.004);
    oval(desk,'Diamond keyhole plate',brass,x,y+.011,.256,.012,.018,.004);
  }
  drawer(0,.686,.646,.157);
  for(const s of [-1,1]){
    const x=s*.558;
    box(desk,'Drawer pedestal',.457,.715,.451,x,.418,-.022,dark);
    box(desk,'Desk foot',.448,.068,.46,x,.034,-.009,dark);
    drawer(x,.686,.442,.157);drawer(x,.48,.442,.234);drawer(x,.216,.442,.272);
  }
  // The painted border is part of the supplied artwork. Keep the walnut
  // rails outside it, clear of the needlepoint on the left and lamp on the right.
  const artWidth=.63,artHeight=artWidth*deskPainting.height/deskPainting.width,rail=.012;
  const wallZ=plan.walls.find(w=>w.id==='child-north').a[1]+plan.wallThickness/2;
  const painting=item({id:'child-desk-painting',name:deskPainting.name,x:6.34,z:wallZ+.017,
    width:artWidth+rail*2,height:artHeight+rail*2,depth:.024,bottom:1.29,
    category:'wall-art',symbol:'picture',sourcePhoto:deskPainting.reference,
    artworkTexture:'assets/bedroom/'+deskPainting.filename,artworkAspect:artWidth/artHeight});
  frame(painting,artWidth+rail*2,artHeight+rail*2,.024,dark,rail);
  box(painting,'Painting backing',artWidth,artHeight,.009,0,rail+artHeight/2,-.004,dark);
  const printFace=flat(painting,'Full painted floral border and village scene',
    photo('Child desk painting',deskPainting.textureKey),artWidth,artHeight,0,rail+artHeight/2,.006);
  printFace.castShadow=false;

  const display=(id,name,x,z,width,height,depth,yaw=0)=>item({id:'child-'+id,name,x,z,bottom:.82,width,height,depth,yaw,supportId:'child-north-desk',sourcePhoto:'IMG_0162.jpeg'});
  const duck=display('duck','Carved bird on a wooden box',5.612,-4.59,.333,.21,.15,-.06);
  box(duck,'Rectangular bird base',.317,.061,.135,0,.0305,0,brown);
  box(duck,'Bird box lid',.32,.01,.139,0,.066,0,wood);
  oval(duck,'Decoy body',black,0,.103,0,.106,.038,.049);
  oval(duck,'Cream shoulder stripe',cream,.012,.108,0,.052,.035,.051);
  oval(duck,'Duck wing',navy,-.043,.11,0,.066,.03,.047);
  rod(duck,'Pointed duck tail',black,[-.071,.099,0],[-.135,.125,0],.025,.003);
  arc(duck,'Curved neck',green,[[.048,.11,0],[.075,.135,0],[.07,.166,0],[.085,.179,0]],.022);
  oval(duck,'Mallard head',green,.086,.177,0,.034,.027,.027);
  oval(duck,'Duck bill',wood,.129,.171,.004,.035,.007,.014);
  for(const s of [-1,1])oval(duck,'Glass eye',brass,.095,.182,.024*s,.004,.004,.004);
  buildShells(parts,display('shells','Conch and two groups of shells',6.204,-4.362,.90,.193,.256));
  buildDolls(parts,display('pinocchio','Pinocchio',6.29,-4.608,.145,.325,.133,.38),display('kachina','Kachina',6.52,-4.62,.203,.367,.146,-.09));
  buildRedShelves(parts);
  buildDeskPlush(parts);
  buildGamesDisplay(parts);
  return kit.finish();
}

function buildShells({T,oval,rod,mesh,material,cream,white,pink,green},p){
  const peach=material('Fluted conch',0xf5b690,{roughness:.51}),inside=material('Apricot shell lip',0xd9845d,{side:T.DoubleSide});
  // Flared, corrugated mouth around the spiral body.
  for(let i=0;i<8;i++){
    const t=i/8;
    oval(p,'Conch whorl',i%2?cream:peach,-.221+.141*t,.074-.035*t,-.048-t*.034,.07-.048*t,.073-.059*t,.061-.043*t,16);
  }
  const g=new T.PlaneGeometry(1,1,64,12),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
    const u=(a.getX(i)+.5)*2*Math.PI,v=a.getY(i)+.5;
    const r=Math.pow(v,.69)*(1+.067*v*Math.sin(13*u));
    a.setXYZ(i,-.221+.083*r*Math.cos(u)+.025*r*Math.sin(u),.084+.071*r*Math.sin(u),-.041+.072*v+.012*v*Math.sin(u));
  }
  g.computeVertexNormals();mesh(p,'Wide apricot inner shell',g,inside);
  for(let i=0;i<39;i++){
    const u=i/39*Math.PI*2,r=1+.067*Math.sin(13*u);
    oval(p,'Waved shell lip',peach,-.221+.083*r*Math.cos(u)+.025*r*Math.sin(u),.084+.071*r*Math.sin(u),.031+.012*Math.sin(u),.011,.011,.008,8);
  }
  for(const [x,z,r,m] of [[-.366,.086,.042,peach],[-.275,.082,.029,cream],[-.178,.085,.052,pink],[-.11,.035,.027,white],[.166,.053,.056,cream],[.292,.082,.042,peach],[.346,.022,.038,pink],[.39,-.006,.024,white]]){
    oval(p,'Scallop',m,x,r*.31,z,r,r*.33,r*.78);
    for(let i=-4;i<=4;i++)rod(p,'Fan rib',m,[x,r*.5,z-r*.6],[x+Math.sin(i*.33)*r,r*.41,z+Math.cos(i*.33)*r*.8],.0018,r*.11,6);
  }
  for(const x of [-.30,.227])for(let k=-2;k<=2;k++)oval(p,'Pressed sea greenery',green,x+k*.014,.023,.023,.013,.008,.042).rotation.y=k*.47;
}

function buildDolls({box,oval,rod,cylinder,arc,plaque,material,cream,red,yellow,black,white,wood,navy,green},p,k){
  const mask=material('Turquoise mask paint',0x409b97),collar=material('Slate collar',0x768ca1),
    vermilion=material('Vermilion ear discs',0xc34720),face=material('Varnished carved faces',0xe3aa6e,{roughness:.36});
  cylinder(p,'Turned figure stand',.046,.048,.012,0,.006,0,wood);
  cylinder(p,'Buttoned red jacket',.035,.028,.084,0,.136,0,red);
  cylinder(p,'White collar',.024,.039,.017,0,.186,0,white);
  for(let j=0;j<3;j++)oval(p,'Yellow jacket button',yellow,0,.113+.024*j,.031+j*.002,.005,.005,.004);
  oval(p,'Black painted hair',black,0,.232,-.009,.044,.042,.038);
  oval(p,'Wooden puppet face',face,0,.222,.008,.04,.038,.04,20);
  cylinder(p,'Pointed red hat',.001,.043,.064,0,.287,0,red);
  cylinder(p,'Hat brim',.046,.049,.01,0,.256,0,red);
  rod(p,'Long wooden nose',wood,[0,.22,.041],[0,.233,.093],.009,.004);
  arc(p,'Painted smile',black,[[-.013,.208,.043],[0,.204,.043],[.014,.209,.043]],.0016);
  cylinder(k,'Kachina base',.056,.06,.012,0,.006,0,wood);
  cylinder(k,'Forest green shirt',.048,.036,.091,0,.202,0,green);
  cylinder(k,'White kilt',.038,.049,.064,0,.123,0,cream);
  cylinder(k,'Painted belt',.041,.04,.009,0,.154,0,mask);
  box(k,'Woven apron',.052,.055,.006,0,.12,.049,navy);
  for(let i=-2;i<=2;i++)box(k,'Kilt stripe',.005,.039,.004,.010*i,.12,.053,i%2?cream:vermilion);
  arc(k,'Diagonal band',wood,[[-.036,.243,.031],[-.018,.227,.042],[0,.208,.044],[.024,.185,.033],[.036,.172,.02]],.003);
  oval(k,'Blue gray ruff',collar,0,.253,0,.052,.017,.048);
  cylinder(k,'Painted mask',.04,.036,.063,0,.295,0,cream,16);
  cylinder(k,'Turquoise brow band',.042,.041,.018,0,.326,0,mask);
  cylinder(k,'Dark cap',.039,.043,.008,0,.338,0,black);
  rod(k,'Projecting mouth',black,[0,.281,.028],[0,.281,.056],.014,.012);
  rod(k,'Painted lip',vermilion,[0,.281,.055],[0,.281,.059],.012,.01);
  for(const s of [-1,1]){
    const x=.019*s;
    oval(p,'Round ear',face,.042*s,.222,0,.01,.012,.009);
    oval(p,'Sideburn',black,.034*s,.237,.019,.009,.017,.007);
    oval(p,'White eye',white,s*.014,.232,.043,.009,.01,.004);
    oval(p,'Dark pupil',black,s*.014,.232,.046,.004,.005,.002);
    rod(p,'Puppet shin',face,[x,.022,0],[x,.092,0],.01);
    oval(p,'Short trousers',navy,x,.086,0,.019,.024,.023);
    oval(p,'Green shoe',green,x,.024,.011,.016,.013,.031);
    oval(p,'Jointed shoulder',red,s*.043,.16,0,.016,.017,.017);
    rod(p,'Lacquer sleeve',red,[s*.043,.161,0],[s*.05,.125,.002],.015,.011);
    rod(p,'Forearm',face,[s*.05,.126,0],[s*.053,.085,.013],.01,.008);
    oval(p,'Wooden hand',wood,s*.053,.083,.013,.011,.015,.011);
    rod(k,'Painted leg',black,[x*1.21,.021,0],[x*1.21,.102,0],.011,.015);
    oval(k,'Moccasin',black,x*1.21,.024,.01,.016,.013,.03);
    oval(k,'Shoulder',green,s*.045,.228,0,.017,.019,.02);
    rod(k,'Ochre upper arm',vermilion,[s*.049,.221,0],[s*.065,.189,0],.014,.017);
    rod(k,'Carved arm',black,[s*.066,.191,0],[s*.088,.137,.017],.013,.009);
    oval(k,'Carved hand',black,s*.089,.131,.018,.011,.015,.012);
    rod(k,'Red ear disc',vermilion,[s*.047,.295,-.009],[s*.047,.295,.009],.021);
    rod(k,'Black eye line',black,[s*.009,.306,.04],[s*.03,.31,.027],.0035);
    for(let i=0;i<3;i++)rod(k,'Mask stripes',black,[s*.016,.293-i*.005,.036],[s*.031,.287-i*.006,.025],.0014);
    oval(k,'Swept crest',green,.027*s,.343,0,.034,.006,.012).rotation.z=-s*.22;
    oval(k,'White tuft',white,.008*s,.348,0,.007,.013,.007).rotation.z=-s*.43;
  }
}
