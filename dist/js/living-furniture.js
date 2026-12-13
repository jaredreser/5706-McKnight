// Sequence around the corner just inside the living room.
export function buildChest(w,place){
  const {part,at,group,box,ball,pad,lathe,ring,tube,rod,material,wood,edge,dark,gold,shadow,pi,T,mesh}=w;
  const p=part('chest','Short-legged chest',place,[980,423,914],'0177(1)',{
    symbol:'cabinet',category:'storage',collide:true,notes:'About three feet tall. The drawer layout below the lamp is inferred from the visible side and top.'});
  for(const x of [-395,395])for(const z of [-146,146])
    lathe(p,'Short ogee foot',dark,x,0,z,[[0,0],[28,0],[32,14],[26,24],[36,54],[40,89],[0,94]]);
  box(p,'Chest case',918,772,375,0,475,-9,wood);
  for(const [y,d,h,b,m] of [[104,400,42,950,dark],[132,399,16,946,edge],[846,395,25,942,dark],[867,403,18,957,edge],[895,423,38,980,wood]])
    pad(p,'Chest molding',m,0,y,0,b,h,d,7,3);
  for(let j=0;j<4;j++){
    const y=226+j*174;
    box(p,'Dovetail drawer',850,163,16,0,y,184,dark);
    pad(p,'Beaded drawer face',wood,0,y,193,833,147,17,6,3);
    for(const x of [-247,247]){
      ball(p,'Brass backplate',gold,x,y,205,36,21,5);
      tube(p,'Swing handle',gold,[[x-24,y,208],[x-26,y-12,216],[x,y-24,219],[x+26,y-12,216],[x+24,y,208]],3.8);
    }
    ball(p,'Key slot',shadow,0,y+29,204,5,10,3);
  }
  const bronzed=material('Carved pear wood',0x845637,{roughness:.6,wood:false});
  const hat=material('Stained carving',0x593c2c,{roughness:.62});
  const grain=material('Carved beard',0xae8251,{roughness:.6});
  const supportId='living-chest';
  const man=part('woodcarving','Old man with hat and walking stick',at(place,-300,27,914),[181,165,388],'0177(1)',{supportId});
  const g=group(man);g.rotation.y=.24;
  lathe(g,'Carved oval base',hat,0,0,0,[[0,0],[83,0],[88,7],[85,15],[68,20],[0,20]]).scale.z=.86;
  for(const s of [-1,1]){
    ball(g,'Boot',hat,s*29,32,7,22,15,37);
    rod(g,'Trouser leg',bronzed,[s*30,32,-3],[s*24,157,-11],18,24);
    ball(g,'Shoulder',bronzed,s*39,232,-7,20,26,26);
  }
  lathe(g,'Long jacket',bronzed,0,0,-9,[[0,121],[56,124],[54,154],[45,189],[51,227],[44,249],[25,263],[0,264]],16).scale.z=.76;
  for(const s of [-1,1])tube(g,'Lapel',hat,[[s*25,253,16],[s*17,231,27],[s*5,201,31]],3);
  for(let j=0;j<4;j++)ball(g,'Button',hat,2,139+16*j,31,3,3,2,8);
  rod(g,'Left sleeve',bronzed,[46,234,-8],[55,149,2],19,13);
  ball(g,'Hand',grain,56,137,6,11,19,11);
  rod(g,'Right sleeve',bronzed,[-43,236,-10],[-50,183,7],19,16);
  rod(g,'Bent elbow',bronzed,[-50,183,7],[-34,193,48],16,12);
  ball(g,'Hand over cane',grain,-32,194,51,14,13,15);
  tube(g,'Walking stick',hat,[[-42,17,53],[-36,165,58],[-35,192,56],[-21,194,49],[-21,182,49]],5);
  ball(g,'Face',bronzed,0,292,1,37,47,32);
  ball(g,'Whiskers',grain,0,266,19,30,39,25);
  for(let j=-3;j<=3;j++)tube(g,'Carved beard curl',bronzed,[[j*8,270,41-Math.abs(j)*3],[j*7,253,43-Math.abs(j)*3],[j*5,239+Math.abs(j)*3,34]],2.1,6);
  for(const s of [-1,1]){
    ball(g,'Ear',bronzed,35*s,295,0,7,11,5);
    ball(g,'Eyebrow',hat,14*s,306,30,11,4,4).rotation.z=.18*s;
    ball(g,'Eye',shadow,14*s,300,31,3,3,3,8);
    ball(g,'Moustache',grain,s*12,277,42,15,6,8).rotation.z=-.35*s;
  }
  ball(g,'Nose',bronzed,0,289,36,7,14,11);
  lathe(g,'Felt hat',hat,0,0,0,[[0,315],[51,315],[57,319],[55,324],[40,325],[38,353],[30,364],[0,370]],20).rotation.z=-.03;
  lathe(g,'Hatband',bronzed,0,0,0,[[40,325],[40,336]],20);
  const books=part('books','Two upright volumes',at(place,-57,-8,914),[167,227,293],'0177(1)',{supportId});
  const pages=material('Cream page edges',0xd3b889);
  for(const s of [-1,1]){
    const binding=material('Bottle green binding',s===1?0x203d37:0x294538);
    const x=s*39;
    box(books,'Page block',69,282,198,x,145,-4,pages);
    for(const a of [-1,1])box(books,'Cloth cover',4,293,211,x+a*36,146.5,-4,binding);
    pad(books,'Rounded spine',binding,x,146.5,99,76,293,23,9,5);
    for(const y of [20,28,205,249,265])box(books,'Gold tooling',62,2,1,x,y,111,gold);
    for(const [y,len] of [[232,41],[224,53],[215,23]])box(books,'Faded lettering',len,2.4,1,x,y,111,gold);
  }
  const lamp=part('lamp','Small urn lamp',at(place,252,-16,914),[336,336,523],'0177(1)',{supportId});
  const copper=material('Glazed bronze lamp',0x805234,{metalness:.39,roughness:.22});
  lathe(lamp,'Lamp foot',dark,0,0,0,[[0,0],[66,0],[70,7],[69,22],[59,30],[0,30]]);
  lathe(lamp,'Ginger jar',copper,0,0,0,[[0,27],[51,27],[43,43],[39,79],[47,109],[65,143],[72,179],[70,203],[60,220],[40,231],[38,248],[0,249]],32);
  for(const [y,r] of [[30,54],[222,56],[246,39]])ring(lamp,'Gilt band',gold,0,y,0,r,3).rotation.x=pi/2;
  rod(lamp,'Socket',gold,[0,243,0],[0,346,0],17);
  const silk=material('Illuminated ivory silk',0xffebbc,{side:T.DoubleSide,emissive:0xffd490,emissiveIntensity:.57});
  const braid=material('Shade binding',0xba9466);
  mesh(lamp,'Tapered lamp shade',new T.CylinderGeometry(95,165,211,36,1,true),silk,0,389,0).castShadow=false;
  for(const [y,r] of [[283,165],[495,95]])ring(lamp,'Bound edge',braid,0,y,0,r,2.3,36).rotation.x=pi/2;
  for(let i=0;i<10;i++){
    const x=Math.sin(i*pi/5),z=Math.cos(i*pi/5);
    rod(lamp,'Shade seam',braid,[166*x,283,166*z],[96*x,495,96*z],1.5);
  }
  ball(lamp,'Lamp finial',gold,0,508,0,9,15,9);
}

export function buildClubChair(w,place){
  const {T,pi,part,ball,box,lathe,tube,material,pad,group,mesh}=w;
  const p=part('accent-chair','Olive green club chair',place,[877,919,1020],'0178',{
    category:'furniture',collide:true,symbol:'chair',notes:'A high olive back, rolled arms and broad fitted seat. The sheen and exact green are inferred.'});
  const hide=material('Olive leather',0x61713d,{roughness:.37});
  const piping=material('Leather welt',0x454d2c,{roughness:.38});
  const cushion=material('Green cushion',0x71804b,{roughness:.39});
  for(const x of [-352,352])for(const z of [-343,342])lathe(p,'Bun foot',w.dark,x,0,z,[[0,0],[44,0],[46,18],[34,52],[47,72],[0,73]],14);
  pad(p,'Upholstered seat box',hide,0,169,10,833,213,826,56,9);
  pad(p,'Seat',cushion,0,345,86,592,171,715,63,11);
  const back=group(p,0,592,-300);back.rotation.x=-.17;
  pad(back,'High back',hide,0,0,0,804,824,177,80,11);
  pad(back,'Padded center',cushion,0,63,72,625,690,160,78,11);
  tube(back,'Back piping',piping,[[-300,-200,114],[-314,260,116],[-286,374,119],[0,397,114],[286,374,119],[314,260,116],[300,-200,114]],5,44);
  for(const s of [-1,1]){
    const x=s*347;
    pad(p,'Arm panel',hide,x,339,24,157,446,787,49,9);
    pad(p,'Outer bolster',hide,x,743,-279,139,482,202,67,9).rotation.x=-.27;
    // Rolled arm sweeps down from the shoulder into a tighter scroll at the front.
    const path=new T.CatmullRomCurve3([[s*341,925,-322],[s*350,800,-221],[x,640,-82],[x,595,114],[x,593,352]].map(a=>new T.Vector3(...a)));
    const arm=mesh(p,'Rolled arm',new T.TubeGeometry(path,24,77,16),hide);
    ball(p,'Rounded arm cap',hide,x,593,351,78,77,57,18);
    const seam=[[x,358,413],[x+s*14,450,405],[x-s*30,517,400],[x-s*66,569,388],[x-s*56,633,387],
      [x,663,389],[x+s*60,627,388],[x+s*63,560,388],[x+s*33,527,398]];
    tube(p,'Scrolled piping',piping,seam,4,27);
    tube(p,'Seat welt',piping,[[s*290,345,-203],[s*294,345,339],[s*267,345,424],[s*187,345,444],[0,345,444]],4.2,25);
  }
}

export function buildServingTable(w,place){
  const {T,pi,part,at,pad,box,lathe,material,ring,ball,tube,rod,mesh,dark,edge,wood,shadow}=w;
  const table=part('serving-table','Two-tier oval serving table',place,[717,494,736],'0180',{
    symbol:'table',category:'furniture',collide:true,footprintShape:'ellipse',
    notes:'A shallow drawer over two open compartments. The curved ends and shelves follow the home video.'});
  function shelf(y,r,h,m){
    const o=lathe(table,'Oval shelf',m,0,y,0,[[0,0],[r-7,0],[r,6],[r,h-5],[r-3,h],[0,h]],48);
    o.scale.z=.69;
  }
  shelf(0,330,48,shadow);shelf(42,347,30,dark);shelf(72,345,14,wood);
  shelf(323,340,22,dark);shelf(575,348,21,dark);shelf(593,345,109,wood);
  shelf(700,353,14,dark);shelf(714,358,22,edge);
  for(const s of [-1,1]){
    const side=new T.CylinderGeometry(336,336,517,20,1,true,pi*s/2-.799,1.598);
    const m=material('Bent walnut end',0x4d2819,{side:T.DoubleSide,wood:true});
    mesh(table,'Solid curved end panel',side,m,0,332,0).scale.z=.69;
    for(const z of [-166,166])pad(table,'End stile',dark,s*238,330,z,39,520,36,6,3);
  }
  ball(table,'Drawer pull',w.gold,0,648,247,16,13,14);
  const tray=part('silver','Handled silver tray and pouring service',at(place,0,0,736),[755,415,305],'0180',{supportId:'living-serving-table'});
  const silver=material('Polished sterling',0xeeeae3,{metalness:.87,roughness:.145});
  const trim=material('Chased silver',0xb7b7b8,{metalness:.72,roughness:.25});
  pad(tray,'Silver tray',silver,0,9,0,621,17,377,8,5);
  function rim(x,z,y,r){
    const s=new T.Shape();s.moveTo(x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);
    s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);s.lineTo(x-r,-z);
    s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);
    tube(tray,'Gadrooned tray edge',trim,s.getPoints(6).slice(0,-1).map(v=>[v.x,y,v.y]),5,74,true);
  }
  rim(305,184,19,24);rim(295,174,22,25);
  for(const s of [-1,1])tube(tray,'Tray handle',silver,[[s*301,21,-76],[s*351,50,-70],[s*366,54,0],[s*351,50,70],[s*301,21,76]],7.3,22);
  function pot(x,z,k,angle,spout,lid){
    const g=w.group(tray,x,17.5,z);g.scale.setScalar(k);g.rotation.y=angle;
    lathe(g,'Footed vessel',silver,0,0,0,[[0,0],[52,0],[54,6],[46,11],[32,18],[25,33],[40,41],[63,52],[82,84],
      [87,119],[82,151],[67,178],[53,191],[55,202],[65,211],[64,218],[58,218],[55,211],[49,201],[48,183],[0,155]],32);
    for(const [y,r] of [[6,53],[45,47],[185,62],[213,65]])ring(g,'Beaded collar',trim,0,y,0,r,3).rotation.x=pi/2;
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      tube(g,'Petal chasing',trim,[[47,45],[78,74],[87,111],[85,135],[77,159]].map(([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)]),1.7,6,false,5);
    }
    for(const s of (spout?[-1]:[-1,1])){
      tube(g,'Scrolled handle',silver,[[s*70,78,0],[s*108,107,0],[s*134,175,0],[s*111,208,0],[s*57,194,0]],8.4,19);
      ball(g,'Thumb rest',trim,s*118,207,0,13,8,9,10);
    }
    if(spout){
      const curve=new T.CatmullRomCurve3([[63,80,0],[98,106,0],[116,157,0],[138,186,0],[157,192,0]].map(a=>new T.Vector3(...a)));
      const geo=new T.TubeGeometry(curve,24,1,13,false),v=geo.attributes.position;
      for(let i=0;i<v.count;i++){
        const t=Math.floor(i/14)/24,q=curve.getPointAt(t),f=new T.Vector3().fromBufferAttribute(v,i);
        f.sub(q).multiplyScalar(12+24*(1-t)**2+8*t**14).add(q);v.setXYZ(i,f.x,f.y,f.z);
      }
      geo.computeVertexNormals();mesh(g,'Swan neck spout',geo,silver);
      ring(g,'Spout lip',trim,157,192,0,20,2.3).rotation.y=pi/2;
      ball(g,'Mouth',shadow,156,192,0,1,17,16);
    }
    if(lid){
      lathe(g,'Domed lid',silver,0,0,0,[[0,218],[60,218],[61,222],[48,226],[32,241],[10,248],[8,256],[0,259]]);
      ball(g,'Lid finial',trim,0,262,0,12,15,12,12);
    }
  }
  pot(-168,-55,1,.19,true,true);pot(111,-67,.85,-.16,true,true);
  pot(-22,95,.545,-.07,false,true);pot(175,97,.44,.08,true,false);
}


// IMG_0186 shows a circular top with a broad rim and curved paneled doors.
export function buildRoundCabinet(w,place,options={}){
  const {part,lathe,pi,group,ball,tube,wood,edge,dark,gold,shadow,material,mesh,T}=w;
  const {id='round-cabinet',recordId,name='Round walnut cabinet',roomId='living',horizontalScale=1,verticalScale=1,
    notes='The bird belongs here. Diameter, height and location just beyond the mirrored dresser are estimates.',...extra}=options;
  const p=part(id,name,place,[610*horizontalScale,610*horizontalScale,765*verticalScale],'0186',{
    roomId,footprintShape:'ellipse',symbol:'cabinet',category:'storage',collide:true,notes,...(recordId?{id:recordId}:{}),...extra});
  p.scale.set(.001*horizontalScale,.001*verticalScale,.001*horizontalScale);
  for(let i=0;i<4;i++){
    const a=pi*(i+.5)/2;
    lathe(p,'Bun foot',dark,221*Math.cos(a),0,221*Math.sin(a),[[0,0],[19,0],[23,10],[23,20],[34,49],[32,63],[0,67]],14);
  }
  lathe(p,'Turned cabinet',wood,0,0,0,[[0,57],[274,57],[278,68],[270,85],[269,703],[281,726],[0,726]],56);
  for(const [h,r,m] of [[71,280,dark],[88,278,edge],[111,275,dark],[547,273,dark],[558,275,edge],[676,275,dark],[712,284,dark],[731,296,edge]]){
    lathe(p,'Ovolo molding',m,0,h,0,[[262,-8],[r-4,-7],[r,0],[r-4,7],[262,8]],56);
  }
  const marquetry=material('Cabinet figured veneer',0x774329,{wood:true,roughness:.36});
  const g=group(p);g.rotation.y=pi;
  const pt=(a,y,r=272)=>[r*Math.sin(a),y,r*Math.cos(a)];
  for(let i=0;i<6;i++){
    const a=i*pi/3;
    tube(g,'Door joint',shadow,[pt(a,110,269),pt(a,334,269),pt(a,548,269)],2.7,4);
    for(const [lo,hi] of [[143,511],[578,661]]){
      mesh(g,'Curved panel',new T.CylinderGeometry(270,270,hi-lo,14,1,true,a+.096,pi/3-.192),marquetry,0,(hi+lo)/2,0);
      const left=a+.094,right=a+pi/3-.094;
      for(const angle of [left,right])tube(g,'Stile',edge,[pt(angle,lo),pt(angle,(lo+hi)/2),pt(angle,hi)],4,3);
      for(const h of [lo,hi])tube(g,'Rail',edge,Array.from({length:6},(_,k)=>pt(left+(right-left)*k/5,h)),4,12);
    }
  }
  for(const s of [-1,1]){
    ball(g,'Small door knob',gold,...pt(.17*s,447,280),13,13,13);
    ball(g,'Small drawer knob',gold,...pt(.37*s,619,280),12,12,12);
  }
  lathe(p,'Wide bullnose top',wood,0,0,0,[[0,731],[298,731],[305,748],[302,759],[288,765],[251,765],[245,762],[0,762]],64);
  lathe(p,'Circular inlay',edge,0,0,0,[[251,765],[0,765]],64);
  lathe(p,'Fine stringing',gold,0,0,0,[[255,765.4],[251,765.4]],64);
}
