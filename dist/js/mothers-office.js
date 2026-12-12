import {createFurnishingKit} from './furnishing-kit.js';
import {officeEnamel} from './office-enamel.js';

const TAU=2*Math.PI, burnerX=4.08,burnerZ=-7.13;
export function buildMothersOffice(T,site,plan){
  const kit=createFurnishingKit(T,plan,'Mother’s office');
  const {box,cylinder,mesh,material}=kit;
  const object=def=>kit.item({roomId:'office',collide:false,symbol:'decor',...def});
  const gilt=material('Burnished gilt trim',0xe2ab54,{roughness:.26,metalness:.49});
  const bronze=material('Aged bronze cover',0x67522e,{metalness:.66,roughness:.32,side:T.DoubleSide});
  const blue=material('Blue-black metal ferrules',0x333249,{roughness:.23,metalness:.46});
  const red=material('Deep red glazed feet',0x882219,{roughness:.24,metalness:.17});
  const ink=material('Ebonized stand',0x201617,{roughness:.31});
  const silver=material('Tarnished silver relief',0xafa99c,{metalness:.62,roughness:.32});
  const dark=material('Deep recess',0x181414);
  const paper=material('Old ivory paper',0xe7d8bc);
  function stroke(p,name,points,r,mat){
    const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
    return mesh(p,name,new T.TubeGeometry(path,Math.max(6,points.length*3),r,6,false),mat);
  }
  function surface(p,name,segments,rows,vertex,mat,flip=false){
    const pos=[],uv=[],tri=[];
    for(let j=0;j<=rows;j++)for(let k=0;k<=segments;k++){
      const [x,y,z,u,v]=vertex(j,k/segments);
      pos.push(x,y,z);uv.push(u,v);
      if(j===rows||k===segments)continue;
      const a=j*(segments+1)+k,b=a+segments+1;
      if(flip)tri.push(a,b,a+1,b,b+1,a+1);
      else tri.push(a,a+1,b,b,a+1,b+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(tri);g.computeVertexNormals();
    return mesh(p,name,g,mat);
  }
  // Radii and heights were taken as proportions of the belly diameter.
  function lathe(p,name,profile,mat,n=48){
    return surface(p,name,n,profile.length-1,(j,u)=>{
      const [r,h]=profile[j],a=TAU*(u-.5);
      return [r*.001*Math.sin(a),h*.001,r*.001*Math.cos(a),u,(h-profile[0][1])/(profile.at(-1)[1]-profile[0][1])];
    },mat);
  }
  function ring(p,name,radius,section,y,mat){
    const m=mesh(p,name,new T.TorusGeometry(radius,section,7,48),mat,0,y,0);m.rotation.x=Math.PI/2;return m;
  }
  function bowl(){
    const p=object({id:'office-bowl',name:'Scalloped blossom bowl on a carved stand',x:6.317,z:-8.535,bottom:1.052,width:.244,depth:.16,height:.259,
      notes:'Upright in the left bay, third shelf from the top. Branches and pink flowers are redrawn from the close-up.'});
    const paint=officeEnamel(T,kit,'blossom');
    const pearl=material('Pearlescent back of bowl',0xbfa8a0,{roughness:.25,side:T.DoubleSide});
    const lip=material('Champagne enamel edge',0xffe0a4,{metalness:.32,roughness:.22,side:T.DoubleSide});
    // Concentric rings get gradually more fluted as they rise to the lip.
    const samples=[[.0001,0],[.15,.001],[.31,.002],[.45,.003],[.54,.005],[.61,.008],[.68,.012],[.75,.017],[.82,.023],[.89,.031],[.94,.038],[.98,.044],[1,.047]];
    const dish=new T.Group();p.add(dish);dish.position.set(0,.132,-.018);dish.rotation.x=-.19;
    function skin(name,profile,mat,flip){
      surface(dish,name,144,profile.length-1,(j,t)=>{
        const [s,d]=profile[j],a=t*TAU,flute=Math.cos(a*12+.27)*s**4;
        const r=s*(1+.016*flute),x=r*Math.cos(a),y=r*Math.sin(a);
        return [.114*x,.114*y,d+.002*flute,.5+x*.488,.5+y*.488];
      },mat,flip);
    }
    skin('Concave flowering plum enamel',samples,paint,true);
    skin('Porcelain underside',samples.map(([r,z])=>[r+.007,z-.004]),pearl,false);
    skin('Scalloped rolled gilt rim',[[.983,.0446],[.993,.0476],[1.003,.0476],[1.011,.045],[1.007,.043]],lip,true);
    for(const sign of [-1,1]){
      const x=.049*sign;
      stroke(p,'Splayed stand foot',[[x,.005,-.055],[x,.012,0],[x,.004,.042],[x,.009,.057],[x,.038,.059],[x,.042,.05]],.005,ink);
      stroke(p,'Sloped dish rest',[[x,.008,-.045],[x*.87,.079,-.026],[x*.65,.16,-.039]],.006,ink);
      stroke(p,'Gilt cradle tip',[[x,.035,.059],[x,.042,.05],[x,.042,.045]],.0052,gilt);
    }
    box(p,'Stand brace',.1,.009,.012,0,.013,.007,ink);
  }
  function incense(){
    const tray=object({id:'office-stand',name:'Polished tray and spare ring stand',x:burnerX,z:-7.045,bottom:.75,width:.445,depth:.313,height:.051,yaw:Math.PI/2});
    box(tray,'Polished tray',.443,.008,.31,0,.004,0,ink);
    box(tray,'Inlaid edge',.444,.0016,.311,0,.005,0,gilt);
    ring(tray,'Empty dark wood ring',.057,.009,.038,ink).position.x=-.116;
    for(let j=0;j<4;j++)cylinder(tray,'Stand foot',.008,.012,.024,-.116+.05*Math.sin(j*TAU/4),.02,.05*Math.cos(j*TAU/4),ink,12);
    const p=object({id:'office-incense',name:'Tripod Chinese dragon incense burner',motion:'office-incense',x:burnerX,z:burnerZ,width:.18,depth:.18,height:.218,bottom:.758,yaw:1.86,
      notes:'The close-ups show three feet, a red body and a bronze vented lid. The spot on the return is inferred.'});
    lathe(p,'Oxblood vessel with a gilded dragon',[[0,49],[38,53],[56,59],[69,68],[78,80],[84,95],[85,108],[83,117],[78,124],[70,130],[57,132],[0,133]],officeEnamel(T,kit,'dragon'),80);
    for(let i=0;i<3;i++){
      const a=(i+.5)*TAU/3,leg=new T.Group();p.add(leg);leg.rotation.y=a;
      const foot=new T.Group();leg.add(foot);foot.position.z=.057;
      lathe(foot,'Curved tripod leg',[[11,6],[10,18],[11,29],[15,43],[17,52],[16,60],[12,68],[5,72]],red,24);
      cylinder(foot,'Indigo boot',.010,.011,.007,0,.0035,0,blue);
      ring(foot,'Brass ferrule piping',.010,.0009,.007,gilt);
      for(const s of [-1,1])stroke(foot,'Gilded flame on foot',[[0,.015,.010],[s*.004,.026,.010],[s*.001,.041,.0148],[s*.007,.052,.016],[0,.06,.016]],.00095,gilt);
    }
    ring(p,'Lower gold fillet',.054,.0018,.058,gilt);
    cylinder(p,'Blue enamel collar',.06,.063,.009,0,.133,0,blue,64);
    ring(p,'Fine beaded neck rim',.061,.0015,.137,gilt);
    cylinder(p,'Throat',.059,.061,.007,0,.14,0,red,64);
    cylinder(p,'Brass lid rim',.065,.062,.008,0,.146,0,gilt,64);
    cylinder(p,'Dark inner cover',.038,.053,.029,0,.164,0,dark,32);
    // Eight sloped panels, with actual openings through the metal.
    const side=r=>r*Math.tan(Math.PI/8);
    for(let i=0;i<8;i++){
      const a=TAU*i/8+.22,face=new T.Group();p.add(face);face.rotation.y=a;
      const point=(t,u)=>{const r=.0602-.019*t;return [side(r)*u,.149+.03*t,r];};
      for(const [s,e,l,h] of [[0,.15,-1,1],[.15,.79,-1,-.135],[.15,.79,.135,1],[.79,1,-1,1]]){
        surface(face,'Pierced bronze lid panel',1,1,(j,k)=>[...point(j?e:s,k?h:l),k,j],bronze);
      }
    }
    cylinder(p,'Faceted domed lid crown',.039,.0447,.004,0,.181,0,bronze,8).rotation.y=.22+Math.PI/8;
    ring(p,'Narrow crown bead',.038,.0012,.183,gilt);
    lathe(p,'Pointed bronze finial',[[11,182],[9,186],[4,191],[5,194],[8,199],[8.5,203],[7,207],[3,211],[0,217]],bronze,32);
    ring(p,'Gilt finial base',.009,.001,.185,gilt);
  }

  function bookcases(){
    const veneer=material('Amber teak bookcases',0xb56432,{roughness:.42});
    const back=material('Shaded teak shelf backing',0x74401f);
    const edge=material('Honey wood shelf edges',0xcb773a,{roughness:.4});
    const covers=[0xd88675,0x394961,0xefdbaf,0x86352d,0xd65432,0x535a51,0xd09b52,0xdeb7a6,0x464140,0x6e8993,0x37433a,0x4e3541].map((color,i)=>material('Bookcloth '+i,color,{roughness:.8}));
    let seed=123;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
    function casework(id,name,x,w,count){
      const h=.06+.325*count+.017;
      const p=object({id,name,x,z:-8.59,width:w,depth:.31,height:h,category:'storage',collide:true,symbol:'shelf'});
      box(p,'Veneer back',w-.01,h-.06,.014,0,(h+.06)/2,-.148,back);
      box(p,'Recessed toe kick',w-.04,.06,.26,0,.03,-.012,back);
      for(const side of [-1,1])box(p,'Thin case end',.018,h,.31,side*(w/2-.009),h/2,0,veneer);
      if(count===6)box(p,'Center divider',.018,h-.075,.30,0,(h+.045)/2,0,veneer);
      for(let n=0;n<=count;n++){
        box(p,'Shelf',w-.036,.017,.303,0,.0685+.325*n,-.0035,veneer);
        box(p,'Narrow shelf nosing',w-.036,.017,.008,0,.0685+.325*n,.151,edge);
      }
      return p;
    }
    const low=casework('office-low-shelf','Three-tier office bookcase by door',5.425,.89,3);
    const tall=casework('office-shelf','Six-tier double office bookcase',6.48,1.22,6);
    // A row can have a rising or falling skyline. Widths are normalized to
    // leave a deliberate opening for each picture, box or piece of pottery.
    function row(p,n,l,r,colors,h1=.24,h2=.25,series=false,lean=0){
      const widths=colors.map(()=>series?1:.5+rand());
      const sum=widths.reduce((a,b)=>a+b,0);
      let x=l+Math.max(0,-lean*.29);
      widths.forEach((weight,i)=>{
        const w=weight/sum*(r-l-Math.abs(lean)*.29);
        const h=h1+(h2-h1)*i/(widths.length-1)+(series?0:.033*(rand()-.5));
        const d=series ? .195+.004*(i%3) : .154+rand()*.086;
        const book=new T.Group();p.add(book);
        book.position.set(x+w/2,.077+n*.325+Math.abs(lean)*w/2,-.103+d/2+(series?0:rand()*.018));book.rotation.z=-lean;
        const mat=covers[colors[i]];
        box(book,'Bound volume',w-.001,h,d,0,h/2,0,mat);
        box(book,'Paper block',w*.82,.001,d-.013,0,h,-.001,paper);
        if(series){
          box(book,'Orange lower spine label',w-.002,.091,.001,0,.046,d/2,covers[6]);
          box(book,'Binding groove',.002,h,.002,w/2-.001,h/2,d/2,ink);
          for(const y of [.016,.077,.093])box(book,'Series border',w*.94,.002,.0012,0,y,d/2+.0004,y>.08?paper:back);
          for(let j=0;j<3;j++)box(book,'Series spine detail',w*.6,.003,.001,0,.045+.006*j,d/2+.001,back);
        }else{
          const foil=[1,3,5,8,10,11].includes(colors[i])?gilt:ink;
          const y=h*(.51+rand()*.27);
          for(let j=0;j<2+i%3;j++)box(book,'Spine print',w*(.33+rand()*.43),.002,.001,0,y-j*.005,d/2,foil);
          box(book,'Spine colophon',Math.min(w*.35,.012),.01,.001,0,.023,d/2,foil);
          if(i%3===0)for(const y of [.043,h-.018])box(book,'Foil rule',w*.94,.002,.001,0,y,d/2,foil);
        }
        x+=w;
      });
    }
    function frame(n,x,w){
      const f=new T.Group();tall.add(f);
      f.position.set(x,.077+.325*n+.055,.058);f.rotation.x=-.15;
      box(f,'Small framed miniature',w,.11,.014,0,0,0,gilt);
      box(f,'Pale mat',w-.009,.101,.004,0,0,.008,paper);
      box(f,'Recessed print',w-.042,.062,.002,0,0,.011,covers[7]);
      for(let i=-2;i<=2;i++){
        const u=i*(w-.054)/5;
        box(f,'Tiny printed motif',.018,.022+.009*rand(),.001,u,-.009,.012,covers[(n+i+9)%11]);
        mesh(f,'Round miniature motif',new T.SphereGeometry(.0085,8,6),covers[6],u,.011,.012).scale.z=.22;
      }
    }
    row(tall,5,-.59,-.202,[2,3,7,5,7,0,0,4,4,8,2,5,7],.25,.146);
    frame(5,-.106,.164);frame(5,.132,.195);
    row(tall,5,.245,.589,[7,2,1,5,8,2,1,5,8,6,2],.173,.27,false,.05);
    frame(4,-.492,.16);
    row(tall,4,-.397,-.014,[2,9,6,2,0,7,1,0,8,3,7,9],.162,.25,false,-.085);
    row(tall,4,.014,.345,[0,7,9,8,2,4,6,2,1,7,3],.263,.141);
    row(tall,3,-.59,-.31,[6,0,7,0,9,3,7,2],.27,.17,false,.08);
    frame(3,.117,.18);
    row(tall,3,.218,.586,[6,2,4,9,1,8,7,9,11,0],.192,.26,false,-.05);
    row(tall,2,-.417,-.014,[6,10,10,10,10,8,7,5,0,2],.215,.244);
    row(tall,2,.017,.594,[9,10,0,7,2,3,5,7,0,11,3,2,0,9,7,4],.251,.23,false,.1);
    box(tall,'Small silver case',.129,.041,.094,-.509,.747,.06,silver);
    box(tall,'Silver case catch',.02,.015,.005,-.509,.747,.108,gilt);
    row(tall,1,-.569,-.022,[2,9,4,0,1,3,6,7,9,1,2],.206,.26);
    row(tall,1,.05,.585,[3,10,6,8,1,0,4,2,6,2,9],.252,.232);
    row(tall,0,-.586,-.018,[8,0,2,6,5,7,6,8,9,2,5,8],.25,.283);
    row(tall,0,.075,.581,[8,0,4,11,5,3,8,9,5,1],.25,.23,false,.09);
    for(let j=0;j<17;j++)box(tall,'Spiral notebook loop',.014,.003,.01,-.444,.094+j*.014,.146,silver);
    row(low,2,-.06,.407,[2,6,2,8,1,10,9,0,2,10,2,4],.241,.261,false,-.04);
    row(low,1,-.42,.029,Array(15).fill(10),.242,.242,true,.135);
    box(low,'Dark plum slipcase',.14,.235,.204,.115,.5195,.009,covers[11]);
    box(low,'Slipcase seam',.14,.005,.002,.115,.548,.112,ink);
    for(const x of [.07,.16])box(low,'Slipcase latch',.013,.011,.003,x,.55,.114,silver);
    row(low,1,.205,.423,Array(6).fill(10),.242,.242,true);
    row(low,0,.102,.41,[7,11,2,8,6,7,8,0,3,5],.22,.25,false,.07);
    let y=.077;
    for(const i of [2,10,7,8,0,2]){
      const h=.03+.018*rand(),x=-.231+.015*rand();
      box(low,'Folio laid flat',.36,h,.254,x,y+h/2,.004,covers[i]);
      box(low,'Folio leaf edges',.002,h*.82,.237,x+.18,y+h/2,.004,paper);
      for(let j=0;j<4;j++)box(low,'Folio spine print',.05*rand()+.013,.006,.002,x-.095+j*.057,y+h/2,.132,i>6?paper:ink);
      y+=h+.001;
    }
    const pot=new T.Group();low.add(pot);pot.position.set(-.245,.727,.014);
    lathe(pot,'Round dark pottery',[[52,0],[78,20],[99,72],[93,120],[60,146],[56,161],[49,161],[47,135]],material('Forest glaze',0x26332e,{roughness:.2,side:T.DoubleSide}));
    cylinder(pot,'Vessel interior',.05,.04,.008,0,.132,0,ink);
    ring(pot,'Glazed lip',.054,.003,.161,bronze);
    for(let k=0;k<13;k++){
      const a=(k-6)*.09,drop=.022+.052*rand();
      const m=mesh(pot,'Glaze splash',new T.SphereGeometry(1,10,8),k%3===0?paper:covers[4],.095*Math.sin(a),.104-drop*.32,.095*Math.cos(a));
      m.scale.set(.01,drop*.65,.009);m.rotation.y=a;
    }
    const top=1.052;
    box(low,'Pink book',.25,.043,.289,-.273,top+.0215,0,covers[0]);
    box(low,'White pages',.245,.035,.289,-.273,top+.0215,.002,paper);
    box(low,'Small red box',.156,.04,.235,-.011,top+.02,.007,covers[3]);
    box(low,'Rose lid',.16,.013,.239,-.011,top+.046,.007,covers[0]);
    box(low,'Embossed casket',.19,.084,.175,.279,top+.042,.016,silver);
    box(low,'Casket lid',.198,.014,.183,.279,top+.085,.016,silver);
    for(let k=-3;k<=3;k++)for(const j of [0,1]){
      const m=mesh(low,'Raised silver rosette',new T.TorusGeometry(.012,.003,4,8),silver,.279+k*.025,top+.024+j*.031,.105);
      m.rotation.z=.4;
    }
    box(low,'Gold clasp',.019,.025,.009,.279,top+.066,.11,gilt);
  }

  function windowPlant(){
    const p=object({id:'office-plant',name:'Long leaves by the bookcases',x:7.361,z:-8.101,width:.64,depth:.65,height:1.32});
    cylinder(p,'Stoneware planter',.152,.112,.297,0,.1485,0,bronze);
    ring(p,'Planter rim',.15,.012,.292,bronze);
    cylinder(p,'Soil',.14,.14,.01,0,.293,0,dark);
    const greens=[0x376143,0x688354,0x486f4f].map(v=>material('Broad green frond',v,{side:T.DoubleSide}));
    for(let i=0;i<23;i++){
      const a=i*2.4,h=.41+.59*(i%6)/5,r=.27-.14*(i%6)/5;
      const leaf=surface(p,'Arching lance-shaped leaf',2,12,(j,u)=>{
        const t=j/12,w=Math.sin(Math.PI*t)*.064;
        return [(u-.5)*2*w,.294+h*t-.29*t**6*(1.02-h),r*(.08+t*t)+w*(u===.5 ? .25 : 0),u,t];
      },greens[i%3]);leaf.rotation.y=a;
    }
  }
  function deskDetails(){
    const p=object({id:'office-pinboard',category:'wall-art',name:'Wood-framed corkboard',x:4.755,z:-5.65,width:1.42,height:.83,depth:.066,bottom:1.103,yaw:Math.PI});
    box(p,'Corkboard frame',1.42,.83,.03,0,.415,0,material('Teak corkboard frame',0x9b572d));
    box(p,'Cork',1.36,.77,.012,0,.415,.017,material('Burnt sienna cork',0xb57647));
    for(const [x,y,w,h,r] of [[-.47,.5,.182,.216,.07],[.012,.571,.197,.288,-.05],[.395,.354,.258,.32,.018],[-.213,.293,.128,.10,-.13]]){
      box(p,'Pinned note',w,h,.002,x,y,.026,paper).rotation.z=r;
      cylinder(p,'Thumbtack',.007,.007,.007,x,y+h/2-.012,.03,red,8).rotation.x=Math.PI/2;
    }
    const pencil=object({id:'office-pencil',name:'Yellow pencil by the keyboard',x:4.607,z:-6.086,width:.02,height:.016,depth:.174,bottom:.75,yaw:.13});
    for(const [y,len,r,r0,m] of [[0,.14,.0046,.0046,material('Pencil paint',0xefaa23)],[.073,.009,.0047,.0047,silver],[.08,.006,.0045,.0045,red],[-.076,.012,.0046,.001,paper],[-.083,.003,.001,0,dark]]){
      cylinder(pencil,'Sharpened pencil',r,r0,len,0,.005,y,m,6).rotation.x=Math.PI/2;
    }
    const bin=object({id:'office-basket',name:'Cream wastebasket',x:4.708,z:-5.865,width:.272,height:.34,depth:.245});
    for(const s of [-1,1]){
      box(bin,'Wastebasket side',.007,.34,.235,s*.124,.17,0,paper).rotation.z=-s*.064;
      box(bin,'Wastebasket front',.248,.34,.007,0,.17,s*.115,paper).rotation.x=s*.065;
    }
    box(bin,'Wastebasket bottom',.24,.009,.22,0,.0045,0,paper);
  }
  bookcases();bowl();incense();deskDetails();windowPlant();
  const result=kit.finish();
  // Batches are in world coordinates. Only the vessel turns on the tray.
  const pivot=new T.Group();pivot.position.set(burnerX,0,burnerZ);pivot.name='Turn the Chinese incense burner';
  for(const child of [...result.group.children])if(child.userData.motion==='office-incense'){
    child.position.sub(pivot.position);pivot.add(child);
  }
  result.group.add(pivot);
  let target=0;
  result.update=dt=>{
    if(pivot.rotation.y===target)return;
    const delta=target-pivot.rotation.y;
    pivot.rotation.y+=Math.sign(delta)*Math.min(Math.abs(delta),dt*Math.PI*1.6);
  };
  result.interactives=[{id:'office-incense-turn',name:'Chinese incense burner',roomId:'office',x:burnerX,z:burnerZ,y:plan.floorY+.866,
    range:1.08,furnishingIds:['office-desk-return','office-stand','office-incense'],
    getPrompt:()=> 'Turn incense burner',getState:()=>({angle:pivot.rotation.y}),
    activate(){target=target===0?Math.PI:0;return 'Turning the incense burner.';}
  }];
  return result;
}
