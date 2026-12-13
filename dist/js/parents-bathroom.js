// IMG_0133 to IMG_0137, facing south. Local +X is west, +Z is north.
// The counter is divided around an actual opening for the drop-in basin.
import {masterSuiteLayout} from './floorplan.js';
export const bathMirrorName='Parents bathroom south wall glass';
export const bathPicture={
  name:'Floral picture from the vanity',textureKey:'bathPictureTexture',
  url:new URL('../assets/bedroom/bathroom-flowers.webp',import.meta.url),
  width:312,height:272,reference:'IMG_0133.jpeg',placeholder:'#e0ac57',
  corners:[[547,447],[958,422],[982,777],[562,809]],
};

const pi=Math.PI, sinkX=6.50, southShift=masterSuiteLayout.bathVanityShiftZ,stoolZ=-10.714+southShift, slide=.31;
export function addParentsVanity(T,kit,assets,h){
  const {box,mesh,cylinder,material:mat}=kit;
  const {roundedOutline:outline,loft,cap,flatRing,tube,sphere,drain,chrome,porcelain,shadow}=h;
  function group(o,x,y,z,angle=0){
    const a=new T.Group();o.add(a);a.position.set(x,y,z);a.rotation.y=angle;return a;
  }
  function ring(o,label,r,wire,x,y,z,m,count=40){
    const obj=mesh(o,label,new T.TorusGeometry(r,wire,6,count),m,x,y,z);
    obj.rotation.x=pi/2;return obj;
  }
  const half=1.32,top=.836,mid=6.35-sinkX,module=.108;
  const v=kit.item({id:'master-vanity',name:'Blue tiled vanity and wall mirror',roomId:'ensuite',
    x:6.35,z:-10.512+southShift,yaw:pi,width:2*half,depth:.584,height:2.17,category:'bathroom',symbol:'sink',
    notes:'South wall. Diagonal tile, two straight courses of blue backsplash, framed picture, plant, powder jar, brushes and an open stool bay.'});
  const cream=mat('Enamel vanity ivory',0xf2dfb3,{roughness:.41});
  const line=mat('Shaded inset below the tile',0x876945);
  const brass=mat('Champagne brass trim',0xd6a15d,{metalness:.55,roughness:.29});
  const grout=mat('Ivory bathroom grout',0xfff6e7);
  const glaze=mat('Powder blue glazed wall tile',0x8bc2d8,{roughness:.24});
  const edge=mat('Rounded sky blue tile edge',0xa5d1e2,{roughness:.22});
  const field=mat('Pale blue glazed counter diamonds',0xb1d7e1,{roughness:.24});
  const blush=mat('Warm cream washbasin',0xffebd6,{roughness:.2,side:T.DoubleSide});
  const rose=mat('Pink vanity milk glass',0xf3afa9,{roughness:.26});
  const amber=mat('Apricot vanity set',0xe99750,{roughness:.35});
  const ivory=mat('Warm white cane',0xe6c388);
  const cane=mat('Caramel rattan',0xb58452);
  const straw=mat('Sunlit wicker',0xffe0aa);
  const steel=mat('Beveled tap trim',0xbfcfd1,{roughness:.2,metalness:.63});

  // Two cupboards either side of a clear, recessed knee space.
  const bay=.405;
  box(v,'Back of dressing recess',.82,.73,.016,mid,.372,-.273,cream);
  for(const [x0,x1] of [[-half+.014,mid-bay],[mid+bay,half-.014]]){
    const x=(x0+x1)/2,w=x1-x0;
    box(v,'Recessed toe kick',w-.015,.09,.47,x,.052,-.047,line);
    box(v,'Vanity base',w,.682,.517,x,.426,-.023,cream);
    box(v,'Fine reveal behind fronts',w-.013,.665,.008,x,.427,.238,line);
    for(let i=0;i<2;i++){
      const s=i*2-1,dx=x+s*w/4;
      for(const [y,height,knob] of [[.355,.52,.558],[.69,.14,.69]]){
        box(v,'Pale slab front',w/2-.006,height,.024,dx,y,.254,cream);
        const k=height>.2?x+s*.049:dx;
        cylinder(v,'Small round base',.012,.012,.015,k,knob,.272,brass,12).rotation.x=pi/2;
        sphere(v,'Cream knob',k,knob,.283,.014,.014,.014,porcelain);
      }
    }
  }
  box(v,'Low shallow apron over the wicker stool',bay*2,.074,.043,mid,.731,.233,cream);
  box(v,'Line at the base of the bullnose',2*half-.01,.022,.034,0,.767,.249,cream);
  // Keep the basin hollow all the way through the tiled deck.
  const rects=[[-half,mid-.28,-.29,.28],[mid+.28,half,-.29,.28],
               [mid-.28,mid+.28,-.29,-.228],[mid-.28,mid+.28,.228,.28]];
  // Clip each diamond to the four deck pieces. A narrow gap reveals the
  // grout bed and keeps the joints continuous through all four corners.
  function trim(poly,axis,limit,sign){
    const out=[];
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length],da=sign*(a[axis]-limit),db=sign*(b[axis]-limit);
      if(da>=0)out.push(a);
      if(da*db<0)out.push(a.map((q,k)=>q+(b[k]-q)*da/(da-db)));
    }
    return out;
  }
  const p=[],pitch=module/Math.SQRT2,r=pitch-.00232;
  for(const [x0,x1,z0,z1] of rects){
    box(v,'Ivory joints below diamonds',x1-x0,.057,z1-z0,(x1+x0)/2,top-.0288,(z0+z1)/2,grout);
    for(let i=-19;i<=19;i++)for(let j=-5;j<=5;j++){
      if((i+j)%2)continue;
      const x=i*pitch,z=j*pitch;
      if(x+r<=x0||x-r>=x1||z+r<=z0||z-r>=z1)continue;
      let face=[[x+r,z],[x,z+r],[x-r,z],[x,z-r]];
      for(const [axis,limit,sign] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]])face=trim(face,axis,limit,sign);
      for(let k=2;k<face.length;k++)for(const pt of [face[0],face[k],face[k-1]])p.push(pt[0],top,pt[1]);
    }
  }
  const diamonds=new T.BufferGeometry();
  diamonds.setAttribute('position',new T.Float32BufferAttribute(p,3));diamonds.computeVertexNormals();
  mesh(v,'Diagonal square tiles around sink cutout',diamonds,field);
  // Rounded counter lip, straight square splash and bullnose rail returning
  // along the end walls. The two fittings line up with the second course.
  for(let i=0;i<24;i++){
    const w=2*half/24-.0018,x=(i-11.5)*half/12;
    box(v,'Counter edge tile',w,.046,.018,x,top-.036,.281,edge);
    cylinder(v,'Rounded counter lip',.014,.014,w,x,top-.014,.278,edge,16).rotation.z=pi/2;
  }
  function splash(parent,length,n){
    box(parent,'Pale joints',length,.264,.0188,0,.132,.0094,grout);
    const w=length/n;
    for(let i=0;i<n;i++){
      const x=(i+.5)*w-length/2;
      for(let j=0;j<2;j++)box(parent,'Square blue backsplash',w-.0036,module-.0036,.008,x,(j+.5)*module,.015,glaze);
      box(parent,'Blue cove',w-.0036,.039,.008,x,.237,.015,edge);
      cylinder(parent,'Rounded splash cap',.01,.01,w-.0024,x,.257,.01,edge,12).rotation.z=pi/2;
    }
  }
  splash(group(v,0,top,-.292),half*2,24);
  for(const s of [-1,1])splash(group(v,s*half,top,-.008,-s*pi/2),.568,5);

  // Mirror UVs follow the virtual camera looking north (screen right = east).
  const glass=new T.PlaneGeometry(2*half-.032,1.06),uv=glass.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  box(v,'Silvered edge behind the sheet',2*half-.025,1.069,.012,0,1.633,-.28,steel);
  mesh(v,bathMirrorName,glass,mat(bathMirrorName,0xeff6f6,{metalness:1,roughness:.022}),0,1.633,-.272).castShadow=false;

  // Drop-in sink with a low metal edging strip, sloping china and drain.
  const sink=group(v,mid,top,0);
  const outside=outline(.596,.488,.044),lip=outline(.578,.47,.04);
  const opening=outline(.51,.316,.072).map(([x,z])=>[x,z+.052]);
  const bottom=outline(.24,.13,.06).map(([x,z])=>[x,z+.018]);
  mesh(sink,'Steel rim',loft([{points:outside,y:-.004},{points:outside,y:.008},{points:lip,y:.012}]),steel);
  mesh(sink,'Porcelain washstand deck',flatRing(lip,opening,.012),blush);
  mesh(sink,'Recessed rectangular bowl',loft([{points:bottom,y:-.141},
    {points:outline(.4,.225,.09).map(([x,z])=>[x,z+.041]),y:-.105},
    {points:outline(.495,.303,.069).map(([x,z])=>[x,z+.052]),y:-.014},
    {points:opening,y:.012}],true),blush);
  mesh(sink,'Bottom of washbasin',cap(bottom,-.141),blush);
  drain(sink,0,-.137,-.002,.024);
  tube(sink,'Chrome trap under basin',[[0,-.14,0],[0,-.27,0],[0,-.29,-.065],[0,-.237,-.108],[0,-.237,-.25]],.017,chrome);
  box(sink,'Chrome faucet base',.265,.016,.066,0,.021,-.17,steel);
  tube(sink,'Low sweep of the spout',[[0,.028,-.17],[0,.092,-.161],[0,.107,-.102],[0,.095,-.032],[0,.078,-.015]],.017,chrome);
  cylinder(sink,'Aerator',.014,.014,.013,0,.073,-.015,steel);
  for(const s of [-1,1]){
    const x=s*.101;
    cylinder(sink,'Knob escutcheon',.034,.037,.013,x,.035,-.169,chrome);
    cylinder(sink,'Faceted clear knob',.038,.026,.041,x,.059,-.169,steel,12);
    cylinder(sink,'Knob crown',.024,.038,.012,x,.085,-.169,porcelain,12);
    cylinder(sink,'Index dot',.006,.006,.002,x,.092,-.169,s>0?glaze:rose,12);
    const holder=group(sink,s*.22,.159,-.268);
    box(holder,'Inset ceramic back',.115,.111,.017,0,0,0,blush);
    box(holder,'Ceramic projection',.12,.022,.089,0,-.039,.044,blush);
    for(let k=-2;k<=2;k++)box(holder,'Draining rib',.005,.006,.057,k*.016,-.026,.042,porcelain);
    if(s<0)sphere(holder,'White bar of soap',0,-.012,.04,.045,.02,.03,porcelain);
    else{
      cylinder(holder,'Blue tumbler',.037,.03,.095,0,.023,.045,glaze,24);
      cylinder(holder,'Shaded inside of cup',.033,.033,.002,0,.071,.045,shadow);
      ring(holder,'Rolled cup rim',.035,.002,0,.072,.045,edge);
    }
    for(let k=0;k<5;k++)box(sink,'Molded drainboard',.006,.004,.058,s*(.17+k*.019),.014,-.17,porcelain);
  }

  // Home movie close-up, from picture to washbasin.
  const plant=group(v,-1.102,top,-.104);
  const pot=mat('Pear green ceramic',0xb1ba60,{roughness:.24});
  const greens=[0x4f953a,0x34713d,0x75a943].map((c,i)=>mat('Broad vanity leaf '+i,c,{side:T.DoubleSide,roughness:.44}));
  sphere(plant,'Round glazed cachepot',0,.091,0,.109,.104,.107,pot);
  cylinder(plant,'Flat base',.081,.069,.024,0,.012,0,pot);
  cylinder(plant,'Dark potting soil',.089,.089,.01,0,.166,0,line);
  ring(plant,'Ceramic rim',.092,.008,0,.17,0,pot);
  // Each blade has its own arched midrib, folded sides and taper.
  for(let k=0;k<17;k++){
    const a=k*2.4,leaf=group(plant,0,.161,0,a),high=k>=10;
    const reach=(high?.151:.233)*(.86+.15*Math.cos(4*k))*(Math.cos(a)<0?.68:1);
    const height=(high?.235:.081)+.072*Math.sin(k*4),blade=[],tri=[];
    for(let i=0;i<=10;i++){
      const t=i/10,bow=Math.sin(t*pi),w=.061*Math.pow(bow,.72)+.0003;
      for(let j=-2;j<=2;j++){
        const x=j/2;
        blade.push(x*w,height*t+bow*(high?.045:.102)+x*x*.022*bow+.003*Math.sin(19*t+k)*x,reach*t);
        if(i>0&&j>-2){const n=blade.length/3-1;tri.push(n-6,n-1,n,n-6,n,n-5);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(blade,3));
    g.setIndex(tri);g.computeVertexNormals();
    mesh(leaf,'Arching leaf',g,greens[k%3]);
    tube(leaf,'Pale midrib',[0,1,2,3,4,5,6,7,8].map(i=>[0,blade[i*15+7]+.001,i*reach/10]),.00115,greens[2]);
  }
  const picture=group(v,-.916,top+.108,.088,.23);picture.rotation.x=-.19;
  box(picture,'Floral frame body',.246,.216,.014,0,0,0,brass);
  const print=mat('Vanity floral frame and miniature',assets.bathPictureTexture?0xffffff:0xf6b967,{roughness:.54});
  if(assets.bathPictureTexture)print.map=assets.bathPictureTexture;
  mesh(picture,'Picture with yellow and orange flowers',new T.PlaneGeometry(.241,.21),print,0,0,.0075);
  box(picture,'Easel foot',.05,.156,.008,0,-.043,-.042,line).rotation.x=.55;
  for(const [x,z,angle,color] of [[-.772,.126,-.47,amber],[-.667,.106,-.37,porcelain]]){
    const brush=group(v,x,top,z,angle);
    sphere(brush,'Oval paddle',0,.02,0,.049,.01,.061,color);
    sphere(brush,'Brush pad',0,.013,0,.045,.009,.057,line);
    tube(brush,'Rounded paddle handle',[[0,.022,.035],[0,.019,.08],[0,.014,.142]],.0115,color);
    sphere(brush,'Handle end',0,.014,.143,.013,.013,.013,color);
    for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++)if(i*i/13+j*j/21<=1)
      cylinder(brush,'Bristle cluster',.003,.003,.011,i*.011,.006,j*.011,ivory,5);
  }
  const powder=group(v,-.561,top,-.028);
  cylinder(powder,'Foot of powder jar',.075,.065,.016,0,.008,0,rose,40);
  cylinder(powder,'Fluted powder jar',.085,.078,.074,0,.051,0,rose,36);
  for(let i=0;i<36;i++){
    const rib=group(powder,0,0,0,i*pi/18);
    cylinder(rib,'Pink rib',.004,.004,.073,0,.051,.081,rose,6).rotation.x=.09;
  }
  ring(powder,'Thin band at lid',.084,.002,0,.089,0,brass);
  sphere(powder,'Domed pink lid',0,.096,0,.086,.031,.086,rose);
  sphere(powder,'Small lid finial',0,.13,0,.018,.013,.018,rose);
  const pump=group(v,.287,top,-.16);
  cylinder(pump,'Soap bottle',.041,.045,.123,0,.062,0,edge);
  sphere(pump,'Shoulder',0,.123,0,.041,.021,.041,edge);
  cylinder(pump,'Pump neck',.015,.015,.029,0,.154,0,porcelain);
  tube(pump,'Pump head',[[0,.163,0],[0,.176,0],[-.039,.174,.015]],.006,porcelain);

  // The mirror shows a towel on a bar opposite the vanity.
  const towel=mat('Soft pale yellow terry',0xf3d488);
  const rail=kit.item({id:'master-towel',name:'Butter yellow towel and bar',roomId:'ensuite',
    x:6.323,z:-12.163,bottom:1.07,width:.554,depth:.136,height:.54,collide:false,category:'bathroom',symbol:'towel'});
  tube(rail,'Towel bar',[[-.249,.48,-.069],[-.249,.48,.025],[-.208,.48,.033],[.209,.48,.033],[.249,.48,.025],[.249,.48,-.069]],.01,steel);
  box(rail,'Folded bath linen',.328,.457,.024,0,.263,.042,towel);
  box(rail,'Woven end band',.329,.02,.025,0,.084,.043,cream);
  for(let i=0;i<2;i++)box(rail,'Narrow stripe',.329,.005,.027,0,.066+i*.036,.043,cream);
  cylinder(rail,'Rolled fold at top',.019,.019,.328,0,.486,.036,towel).rotation.z=pi/2;

  // Radiating, over-under cane seat with a plaited rim and bound leg joints.
  const stool=kit.item({id:'master-wicker-stool',name:'Round wicker stool',roomId:'ensuite',
    x:sinkX,z:stoolZ,width:.409,depth:.409,height:.475,category:'bathroom',symbol:'wicker-stool',
    collide:false,motion:'wicker-stool',notes:'Light movable cane stool beneath the sink. Pull forward and tuck back with Interact.'});
  const weave=mat('Sunburst woven rattan top',0xffffff,{roughness:.73});
  if(!weave.map&&typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=c.height=512;
    const ctx=c.getContext('2d');
    if(ctx){
      ctx.fillStyle='#996738';ctx.fillRect(0,0,512,512);
      ctx.translate(256,256);
      for(let row=0;row<36;row++){
        const n=row<7?20:row<16?40:80,rad=6+row*7,arc=pi*2/n;
        for(let i=0;i<n;i++){
          const a=i*arc,odd=(i+row)%2;
          function curve(offset,width,color){
            ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
            ctx.arc(0,0,rad+offset,a,a+arc+.001);ctx.stroke();
          }
          curve(0,6.6,odd?'#f2cf92':'#c69559');
          curve(-1.6,1.8,odd?'#ffebbf':'#dfb571');
          ctx.rotate(a);
          ctx.fillStyle=(i%4)?'#f1c886':'#ffdf9e';
          ctx.fillRect(rad-3.5,-1.65,7,3.3);ctx.rotate(-a);
        }
      }
      weave.map=new T.CanvasTexture(c);weave.map.colorSpace=T.SRGBColorSpace;weave.map.anisotropy=4;
    }
  }
  const seatG=new T.SphereGeometry(1,48,12,0,2*pi,0,pi/2);
  const pos=seatG.attributes.position;
  for(let i=0;i<pos.count;i++)seatG.attributes.uv.setXY(i,.5+pos.getX(i)*.496,.5+pos.getZ(i)*.496);
  mesh(stool,'Woven radial seat',seatG,weave,0,.432,0).scale.set(.201,.036,.201);
  cylinder(stool,'Center knot',.013,.015,.005,0,.468,0,straw,24);
  cylinder(stool,'Reed seat skirt',.198,.177,.064,0,.399,0,cane,40);
  for(let i=0;i<9;i++)ring(stool,'Wicker rim course',.177+.022*Math.sin(i*pi/16),.0044,0,.369+i*.0077,0,i%3?ivory:straw,52);
  for(let i=0;i<32;i++){
    const binding=group(stool,0,0,0,i*pi/16);
    tube(binding,'Vertical binding over rim',[[0,.37,.18],[0,.403,.2],[0,.434,.202],[0,.444,.193]],.0038,ivory);
  }
  ring(stool,'Foot stretcher',.155,.009,0,.169,0,ivory);
  for(let i=0;i<4;i++){
    const leg=group(stool,0,0,0,i*pi/2+.24);
    tube(leg,'Splayed cane leg',[[0,.025,.186],[0,.166,.155],[0,.263,.145],[0,.375,.13]],.017,ivory);
    for(const s of [-1,1])tube(leg,'Bent cane brace',[[0,.166,.155],[s*.044,.287,.137],[s*.114,.359,.08]],.008,ivory);
    for(const [y,z] of [[.027,.185],[.166,.155],[.35,.133]]){
      for(let j=-2;j<=2;j++)ring(leg,'Rattan lashing',.017,.0036,0,y+j*.006,z-j*.001,j%2?cane:straw,12);
    }
    sphere(leg,'Wrapped foot',0,.025,.186,.021,.019,.021,ivory);
  }
}

export function enableWickerStool(bath,floorY){
  const pieces=bath.group.children.filter(o=>o.userData.motion==='wicker-stool');
  // Like the little toys, this lightweight item does not seal off the aisle.
  let open=false,t=0;
  bath.interactives=[{
    id:'bath-wicker-stool',x:sinkX,y:floorY+.45,z:stoolZ-.13,range:1.46,
    furnishingIds:['master-wicker-stool','master-vanity'],
    getPrompt:()=>open?'Tuck stool back':'Pull out stool',
    getState:()=>({open,offset:pieces[0].position.z}),
    activate(){open=!open;},
  }];
  bath.update=dt=>{
    if(t===Number(open))return;
    t=Math.max(0,Math.min(1,t+(open?1:-1)*dt*1.95));
    for(const obj of pieces)obj.position.z=-slide*t*t*(3-2*t);
  };
}
