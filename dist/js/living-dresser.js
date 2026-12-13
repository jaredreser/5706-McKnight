export const dresserGlass='Living room dresser mirror';
export const livingMaterials=['marble','burl'].map((name,i)=>({
  name:'Dresser '+name,filename:name+'.webp',reference:'IMG_0183.jpeg',
  textureKey:'dresser'+name,url:new URL('../assets/living/'+name+'.webp',import.meta.url),
  width:i?240:768,height:i?312:360,placeholder:i?'#583020':'#b78c73'
}));

// Profile and joinery from IMG_0183. The glass, tassels, cornice and case
// are independent geometry, with no photographed reflection behind the glass.
export function buildDresser(w,place,assets){
  const {T,pi,mesh,group,material,part,at,box,ball,pad,panel,lathe,tube,ring,wood,dark,edge,gold,shadow}=w;
  const sample=(i,fallback)=>{
    const info=livingMaterials[i],map=assets[info.textureKey];
    const m=material(info.name,map?0xffffff:fallback,{roughness:i ? .33 : .23,wood:false});
    if(map)m.map=map;
    return m;
  };
  const marble=sample(0,0xbe9784),burl=sample(1,0x603623);
  const p=part('buffet','Marble-top dresser',place,[1280,540,904],'0183',{
    collide:true,category:'storage',symbol:'cabinet',notes:'The contemporary photograph supplies the dresser details alone. The room, placement and objects follow the family video.'});
  for(const s of [-1,1]){
    for(const z of [-190,190])box(p,'Block foot',104,44,82,545*s,22,z,dark);
  }
  box(p,'Cabinet',1202,775,465,0,471,-21,wood);
  for(const [y,h,d,m] of [[55,34,502,dark],[86,36,496,wood],[110,12,503,edge],[862,25,504,dark]])
    box(p,'Base rail',1238,h,d,0,y,-4,m);
  pad(p,'Veined slab',marble,0,888,0,1280,32,540,8,3);
  box(p,'Front reveal',1138,743,14,0,489,211,shadow);
  for(const s of [-1,1]){
    const x=s*282;
    box(p,'Corner stile',50,748,39,s*578,486,220,wood);
    box(p,'Outer bead',9,742,9,s*596,485,242,edge);
    box(p,'Drawer border',557,149,18,x,783,221,dark);
    box(p,'Drawer face',543,135,18,x,783,226,edge);
    box(p,'Drawer bevel',526,119,13,x,783,231,wood);
    // A semicircular recess dips below the keyhole between the two pulls.
    const face=new T.Shape();
    face.moveTo(-235,-37);face.lineTo(235,-37);face.lineTo(235,37);face.lineTo(43,37);
    face.bezierCurveTo(30,-15,-30,-15,-43,37);face.lineTo(-235,37);face.closePath();
    panel(p,'Burl drawer inset',burl,face,x,783,238,6,2);
    ring(p,'Escutcheon',gold,x,820,241,10,2.5);
    ball(p,'Lock',shadow,x,820,240,8,9,3);
    for(const k of [-1,1]){
      const dx=x+k*142;
      ball(p,'Knob collar',dark,dx,781,249,23,23,8);
      ball(p,'Turned knob',wood,dx,781,266,26,26,22);
    }
    const door=group(p,x,408,218);door.scale.x=s;
    box(door,'Framed door',534,571,20,0,0,10,wood);
    box(door,'Inner stile',34,570,13,-244,0,25,edge);
    const field=new T.Shape();
    field.moveTo(0,202);
    for(const k of [1,-1]){
      field.quadraticCurveTo(43*k,202*k,77*k,185*k);
      field.bezierCurveTo(142*k,226*k,200*k,159*k,154*k,104*k);
      field.bezierCurveTo(178*k,47*k,178*k,-48*k,154*k,-104*k);
      field.bezierCurveTo(202*k,-169*k,141*k,-221*k,77*k,-185*k);
      field.quadraticCurveTo(46*k,-202*k,0,-202*k);
    }
    panel(door,'Recessed figured wood',burl,field,0,0,20,4);
    const pts=field.getPoints(10).slice(0,-1);
    for(const [size,z,r,m] of [[1.055,23,11,dark],[1.075,28,6,edge],[1.008,26,4,wood]])
      tube(door,'Scalloped carving',m,pts.map(v=>[v.x*size,v.y*size,z]),r,76,true);
    for(const y of [-165,165])box(door,'Hinge',9,54,9,265,y,25,gold);
    const key=group(door,-193,10,23);
    ring(key,'Key escutcheon',dark,0,0,2,11,3);
    ring(key,'Key bow',gold,0,-8,19,9,2.5);
    const silk=material('Rose silk',0xcb9483,{roughness:.8});
    tube(key,'Braided key cord',silk,[[0,-14,19],[2,-44,17],[7,-87,15]],2.5);
    lathe(key,'Tassel',silk,7,-157,15,[[0,0],[24,0],[20,17],[7,48],[12,56],[7,67],[0,69]],16);
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      tube(key,'Silk fringe',j%2?gold:silk,[[7+7*Math.cos(a),-106,15+7*Math.sin(a)],[7+17*Math.cos(a),-139,15+17*Math.sin(a)],[7+24*Math.cos(a),-157,15+24*Math.sin(a)]],1.1,4);
    }
  }
  box(p,'Center stile',25,582,24,0,408,236,wood);
  for(const r of [9,21,30])ring(p,'Rosette',r===21?edge:dark,0,75,248,r,4);
  const top=part('dresser-mirror','Carved overmantel and mirror',at(place,0,-168,904),[1168,200,1056],'0181',{
    category:'wall-art',symbol:'art',supportId:'living-buffet'});
  box(top,'Mirror back',684,496,44,0,248,-68,dark);
  box(top,'Bottom crosspiece',684,78,33,0,39,-34,wood);
  box(top,'Top crosspiece',668,51,30,0,464,-32,wood);
  const glass=material(dresserGlass,0xf6f7f4,{roughness:.017,metalness:1});
  // The reflected camera looks north, so U increases toward the east.
  const plane=new T.PlaneGeometry(566,350);
  const uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  mesh(top,'Silvered glass',plane,glass,0,257,-21).castShadow=false;
  for(const s of [-1,1]){
    const g=group(top);g.scale.x=s;
    box(g,'Mirror upright',65,363,32,313,257,-33,wood);
    box(g,'Glass side bead',10,358,10,282,257,-16,edge);
    box(g,'Glass cross bead',290,10,10,141,257+s*175,-16,edge);
    const wing=new T.Shape();
    wing.moveTo(327,0);wing.lineTo(565,0);wing.lineTo(565,50);wing.lineTo(539,73);
    wing.bezierCurveTo(599,168,554,277,511,305);wing.bezierCurveTo(487,338,466,391,515,479);
    wing.lineTo(327,479);wing.closePath();
    panel(g,'Shaped wing',wood,wing,0,0,-78,33,4);
    const flute=new T.Shape();
    flute.moveTo(377,55);flute.lineTo(507,55);flute.bezierCurveTo(470,123,597,196,479,290);
    flute.quadraticCurveTo(451,322,459,388);flute.lineTo(407,388);
    flute.bezierCurveTo(412,277,333,238,377,55);
    panel(g,'Burl wing',burl,flute,0,0,-43,5,2);
    const strut=new T.Shape();
    strut.moveTo(-40,0);strut.lineTo(101,0);strut.lineTo(101,29);
    strut.bezierCurveTo(16,142,15,253,65,350);strut.quadraticCurveTo(101,390,97,467);
    strut.lineTo(-40,467);strut.closePath();
    const bracket=panel(g,'Scroll bracket',wood,strut,365,0,0,23,3);
    bracket.rotation.y=-pi/2;
    pad(g,'Bracket foot',dark,353,10,32,55,20,153,5,3);
  }
  for(const [y,d,h,b,m] of [[477,160,16,1058,dark],[492,180,14,1106,wood],[504,197,11,1146,edge]])
    pad(top,'Mantel ledge',m,0,y,1,b,h,d,4,3);
  const crown=new T.Shape();
  crown.moveTo(-445,510);crown.lineTo(-445,570);crown.quadraticCurveTo(-491,585,-504,680);
  crown.lineTo(-333,680);crown.bezierCurveTo(-124,921,124,921,333,680);
  crown.lineTo(504,680);crown.quadraticCurveTo(491,585,445,570);crown.lineTo(445,510);crown.closePath();
  panel(top,'Arched pediment',wood,crown,0,0,-78,54,3);
  for(const s of [-1,1]){
    const g=group(top);g.scale.x=s;
    const inset=new T.Shape();
    inset.moveTo(43,558);inset.lineTo(292,558);inset.lineTo(292,596);
    inset.quadraticCurveTo(228,673,130,710);inset.quadraticCurveTo(119,616,43,593);inset.closePath();
    panel(g,'Crest marquetry',burl,inset,0,0,-23,6,3);
    for(const [offset,r,m] of [[-22,11,dark],[-4,14,edge],[14,11,wood],[26,6,dark]]){
      const a=[];
      for(let i=0;i<=20;i++){const t=i/20;a.push([332*t,860-180*t*t+offset,-20]);}
      tube(g,'Arched molding',m,a,r,23);
      box(g,'Stepped cornice',182+offset,2*r,78,422+offset*.5,682+offset,-47,m);
    }
    box(g,'Keystone support',39,178,72,70,895,-3,edge);
    box(g,'Pendant foot',41,39,73,70,818,0,dark);
    lathe(g,'Pendant',dark,70,744,0,[[0,2],[10,9],[16,22],[12,33],[20,38],[20,44],[15,51],[0,55]],16);
    for(let j=0;j<3;j++)tube(g,'Acanthus leaf',j%2?dark:edge,[[0,727,7],[18,690-j*10,12],[43+j*7,675-j*11,5],[68-j*4,698-j*10,1]],9-j,13);
  }
  box(top,'Crown block',130,115,57,0,924,-28,wood);
  for(const [y,b,d,m] of [[978,202,103,dark],[998,224,120,wood],[1019,261,144,edge],[1041,275,153,dark]])
    pad(top,'Pediment cap',m,0,y,-11,b,23,d,4,3);
  const shield=new T.Shape();
  shield.moveTo(-43,931);shield.lineTo(43,931);shield.lineTo(43,834);shield.quadraticCurveTo(44,795,0,774);
  shield.quadraticCurveTo(-44,795,-43,834);shield.closePath();
  panel(top,'Carved shield',burl,shield,0,0,0,24,5);
  ball(top,'Drop carving',edge,0,679,-5,24,50,18);
}
