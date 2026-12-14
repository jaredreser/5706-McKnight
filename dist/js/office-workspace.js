// Desk return and wall furniture from the second set of home-video frames.
// Local +Z faces the reader. The writing return faces north and the CRT east.
// Both front panels face local +Z. Share a single opaque nameplate texture
// independent of the live monitor canvas and of the computer's power state.
export function addATTNameplate(T,kit,parent,x,y,z,width){
  const ink=kit.material('AT&T white lettering on black',0x101114,{roughness:.78,wood:false});
  if(!ink.map&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=672;canvas.height=144;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#08090a';ctx.fillRect(0,0,672,144);
      // The striped globe on the left shares the white ink of the wordmark.
      // Narrow the bands over the highlight to give the sphere its curvature.
      ctx.save();ctx.translate(76,72);ctx.fillStyle='#fff';
      ctx.beginPath();ctx.arc(0,0,63,0,Math.PI*2);ctx.clip();
      for(let row=0;row<12;row++){
        const y=(row-5.5)*10.6;
        const gleam=Math.exp(-(((y+21)/34)**2));
        const edge=x=>3.8-2.35*gleam*Math.exp(-(((x+24)/31)**2));
        ctx.beginPath();
        for(let x=-64;x<=64;x+=2)ctx.lineTo(x,y-edge(x));
        for(let x=64;x>=-64;x-=2)ctx.lineTo(x,y+edge(x));
        ctx.closePath();ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle='#ffffff';ctx.font='bold 147px Arial, Helvetica, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='alphabetic';
      const metrics=ctx.measureText('AT&T');
      ctx.fillText('AT&T',409,72+((metrics.actualBoundingBoxAscent||104)-(metrics.actualBoundingBoxDescent||0))/2,472);
      ink.map=new T.CanvasTexture(canvas);ink.map.colorSpace=T.SRGBColorSpace;
      ink.map.name='AT&T';ink.map.anisotropy=4;ink.color.setHex(0xffffff);ink.needsUpdate=true;
    }
  }
  const label=kit.mesh(parent,'Lower left AT&T nameplate',new T.PlaneGeometry(width*672/512,width*144/512),ink,x+width*80/512,y,z);
  label.castShadow=false;
}

export function buildOfficeWorkspace(T,kit,assets={}){
  const {box,cylinder,mesh,material}=kit,pi=Math.PI;
  const item=(id,name,x,z,width,depth,height,extra={})=>kit.item({
    id:'office-'+id,roomId:'office',name,x,z,width,depth,height,
    symbol:'decor',yaw:pi,bottom:.75,collide:false,...extra
  });
  const group=(p,x,y,z)=>{
    const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
  };
  const curve=(p,name,pts,r,m,n=18,segments=7)=>{
    const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    return mesh(p,name,new T.TubeGeometry(path,n,r,segments),m);
  };
  function oval(p,name,x,y,z,w,h,d,m){
    const obj=mesh(p,name,new T.SphereGeometry(1,16,12),m,x,y,z);
    obj.scale.set(w/2,h/2,d/2);return obj;
  }
  // Use drawn impressions only for the prints without supplied artwork.
  function print(name,tint,w,h,draw){
    const m=material(name,tint);
    if(!m.map&&typeof document!=='undefined'){
      const a=document.createElement('canvas');a.width=w;a.height=h;
      const c=a.getContext('2d');
      if(c){
        c.fillStyle='#'+tint.toString(16).padStart(6,'0');c.fillRect(0,0,w,h);
        draw(c,w,h);
        m.map=new T.CanvasTexture(a);m.map.colorSpace=T.SRGBColorSpace;m.color.setHex(0xffffff);
      }
    }
    return m;
  }
  const teak=material('Reddish teak doors',0xaf5429,{roughness:.43});
  const walnut=material('Polished walnut chair',0x5d271a,{roughness:.32});
  const shade=material('Dark walnut reveal',0x48281a);
  const tan=material('Manila file',0xd39752);
  const orange=material('Copper orange disk jacket',0xbf632c);
  const pink=material('Coral folder',0xc65d56);
  const salmon=material('Peach memo paper',0xffb896);
  const bronze=material('Patinated bronze bust',0x4f4533,{metalness:.46,roughness:.38});
  const blue=material('Cobalt glass',0x1c3870,{roughness:.17,side:T.DoubleSide});
  const ivory=material('Ivory office plastic',0xd6ccb0,{roughness:.41});
  const paper=material('Letter paper',0xf4eedc);
  const silver=material('Desk lamp chrome',0xb8b8ae,{metalness:.68,roughness:.25,side:T.DoubleSide});
  const gold=material('Desk hardware brass',0xbc8b40,{metalness:.54,roughness:.34});
  const black=material('Bakelite black',0x19191a);
  const grey=material('Slate office equipment',0x45484a);
  const green=material('Moss reference volumes',0x2a3830);
  function chair(){
    const p=item('chair','Fan-back wood desk chair',4.93,-6.83,.49,.51,.96,{yaw:-1.06,bottom:0,symbol:'chair',collide:true});
    for(const s of [-1,1]){
      curve(p,'Carved hind leg and back post',[[s*.186,.012,-.213],[s*.175,.27,-.144],[s*.18,.45,-.153],[s*.207,.77,-.195],[s*.219,.903,-.211]],.017,walnut);
      cylinder(p,'Tapered front leg',.022,.012,.412,s*.185,.206,.171,walnut,12).rotation.x=.057;
      box(p,'Chair rail',.031,.064,.349,s*.18,.391,.002,walnut);
      curve(p,'Crest return',[[s*.219,.90,-.211],[s*.213,.924,-.215],[s*.156,.937,-.218],[s*.106,.913,-.22],[0,.876,-.222]],.021,walnut);
    }
    for(const z of [-.152,.164])box(p,'Chair apron',.373,.065,.032,0,.391,z,walnut);
    for(let j=0;j<6;j++){
      const a=j-2.5,x=a*.048;
      curve(p,'Fanned wooden spindle',[[x*.51,.426,-.163],[x*.49,.564,-.174],[x*.67,.746,-.203],[x,.872+.043*Math.abs(a/2.5),-.221]],.009,walnut);
    }
    curve(p,'Sculpted lower edge of crest',[[-.218,.897,-.212],[-.146,.89,-.218],[0,.845,-.222],[.146,.89,-.218],[.218,.897,-.212]],.017,walnut);
    const seat=material('Brown leather seat',0x35241e,{roughness:.47});
    const outline=new T.Shape();
    outline.moveTo(-.176,-.192);outline.quadraticCurveTo(-.208,-.19,-.21,-.15);
    outline.lineTo(-.222,.143);outline.quadraticCurveTo(-.222,.214,0,.212);
    outline.quadraticCurveTo(.222,.214,.222,.143);outline.lineTo(.21,-.15);
    outline.quadraticCurveTo(.208,-.19,.176,-.192);outline.closePath();
    const pad=new T.ExtrudeGeometry(outline,{depth:.032,bevelThickness:.012,bevelSize:.01,bevelSegments:3,curveSegments:9});
    mesh(p,'Shaped seat cushion',pad,seat,0,.465,.026).rotation.x=pi/2;
  }

  function systemUnit(){
    // A separate horizontal box with the drives on the right, angled across
    // the inside corner of the desk to face the chair.
    const p=item('system-unit','Desktop computer with two disk drives',4.04,-6.085,.523,.423,.19,{yaw:2.25,symbol:'computer'});
    box(p,'Recessed base',.493,.023,.396,0,.0115,0,black);
    box(p,'Cream system unit',.52,.151,.41,0,.094,0,ivory);
    box(p,'Dark computer front',.494,.126,.006,0,.094,.207,grey);
    box(p,'Drive bay',.19,.126,.008,.151,.094,.208,black);
    for(const y of [.064,.124]){
      box(p,'Floppy drive face',.183,.055,.008,.151,y,.215,grey);
      box(p,'Drive slot',.148,.008,.006,.152,y+.008,.22,black);
      box(p,'Drive latch',.026,.016,.008,.165,y-.006,.221,black);
      box(p,'Drive light',.009,.004,.004,.076,y-.006,.221,tan);
    }
    for(let i=0;i<10;i++)box(p,'Case ventilation',.002,.057,.005,.26,.11,-.143+i*.011,grey);
    addATTNameplate(T,kit,p,-.193,.055,.211,.084);
    box(p,'Silver badge',.036,.005,.002,.013,.052,.211,silver);
    box(p,'Power switch',.026,.023,.009,.209,.049,.223,ivory);
    const folder=group(p,.083,.17,.019);folder.rotation.y=-.113;
    box(folder,'Orange disk sleeve',.154,.006,.153,0,.003,0,orange);
    box(folder,'Disk label',.064,.001,.043,-.032,.0065,.033,paper);
    box(folder,'Sleeve window',.058,.001,.047,.031,.0065,.003,tan);
    box(folder,'Sleeve flap',.148,.002,.028,0,.007,-.06,tan);
    box(p,'Folded note',.12,.002,.095,-.144,.171,.019,paper).rotation.y=.2;
  }

  const phoneX=5.348;
  function telephone(){
    const holder=item('answering-machine','Cream corded phone with peach memo',phoneX,-6.049,.295,.39,.185,{symbol:'computer'});
    const p=group(holder,0,0,-.065);
    box(p,'Telephone base',.252,.053,.241,0,.029,0,black);
    const keys=group(p,.043,.055,0);keys.rotation.x=.148;
    box(keys,'Sloped dialing surface',.16,.019,.239,0,0,0,grey);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const x=-.054+j*.036,z=-.029+i*.035;
      box(keys,'Touch-tone key',.03,.011,.027,x,.014,z,ivory);
      box(keys,'Dial legend',.005,.001,.006,x,.02,z,grey);
    }
    for(let i=0;i<7;i++)box(keys,'Speed dial button',.03,.009,.019,.056,.014,-.08+i*.027,black);
    box(keys,'Number card',.101,.001,.034,-.018,.01,-.074,paper);
    for(const s of [-1,1]){
      box(p,'Handset cradle',.078,.027,.079,-.083,.064,s*.091,ivory);
      const end=group(p,-.083,.093,s*.098);end.rotation.x=s*.16;
      const body=new T.BoxGeometry(.081,.057,.078,6,6,6),v=body.attributes.position;
      for(let j=0;j<v.count;j++){
        const vertex=new T.Vector3().fromBufferAttribute(v,j);
        const center=vertex.clone().clamp(new T.Vector3(-.022,-.010,-.021),new T.Vector3(.022,.010,.021));
        vertex.sub(center).normalize().multiplyScalar(.018).add(center);
        v.setXYZ(j,vertex.x,vertex.y,vertex.z);
      }
      body.computeVertexNormals();
      mesh(end,'Rounded earpiece',body,ivory);
      cylinder(end,'Sound cup',.042,.038,.012,0,-.024,0,ivory,20);
    }
    curve(p,'Curved receiver',[[-.083,.1,-.094],[-.083,.113,-.069],[-.083,.118,0],[-.083,.113,.071],[-.083,.1,.097]],.022,ivory,18,12);
    for(let i=0;i<5;i++)box(p,'Receiver ridges',.001,.002,.039,-.123,.085+i*.004,.096,ivory);
    // Spring around a shallow U on the desk, from mouthpiece to base.
    const route=new T.CatmullRomCurve3([[-.084,.076,.128],[-.083,.019,.185],[-.048,.011,.235],[.032,.011,.249],[.087,.011,.211],[.103,.023,.116]].map(v=>new T.Vector3(...v)));
    const turns=39,steps=turns*7,frame=route.computeFrenetFrames(steps,false);
    const spiral=[];
    for(let k=0;k<=steps;k++){
      const a=k*turns*2*pi/steps;
      spiral.push(route.getPointAt(k/steps).addScaledVector(frame.normals[k],.008*Math.cos(a)).addScaledVector(frame.binormals[k],.008*Math.sin(a)).toArray());
    }
    curve(p,'Coiled telephone cord',spiral,.0023,ivory,steps,5);
    const note=box(p,'Peach memo on phone',.181,.001,.116,-.011,.118,-.049,salmon);
    note.rotation.set(.16,.024,-.164);
  }


  function writingArea(){
    const refs=item('reference-books','Desk reference books and files',4.807,-5.833,.676,.369,.352);
    box(refs,'Bookend',.02,.313,.233,-.325,.1565,-.043,teak);
    const spines=[tan,green,black,paper,shade,orange,grey,green,black,pink,paper,green,orange,black,ivory];
    let x=-.31;
    spines.forEach((mat,i)=>{
      const w=[.067,.039,.036,.054,.03,.038,.03,.032,.045,.053,.029,.062,.04,.031,.029][i],h=.236+.012*(i*7%8),d=.172+.01*(i*3%5);
      const u=x+w/2,v=d-.148;
      box(refs,'Desk reference book',w-.001,h,d,u,h/2,v-d/2,mat);
      box(refs,'Page edges',w-.006,.003,d-.016,u,h,v-d/2,paper);
      const foil=[paper,ivory,tan].includes(mat)?bronze:gold;
      for(const y of [.03,.035,h-.021])box(refs,'Binding rule',w*.92,.002,.001,u,y,v+.0005,foil);
      for(let j=0;j<6;j++)box(refs,'Small foil type',w*.45,.004+.002*(j%2),.001,u,h-.054-j*.01,v+.0005,foil);
      if(i===3)for(let j=0;j<23;j++)box(refs,'Spiral binder loop',.018,.002,.015,u,.012+j*.012,v,silver);
      x+=w;
    });
    box(refs,'Coral expanding file',.237,.178,.048,.071,.089,.126,pink);
    for(let i=0;i<3;i++)box(refs,'Vertical papers',.226,.021,.005,.071,.174+i*.006,.113-i*.005,i===1?salmon:paper);
    const still=item('desk-objects','Tumbler, calculator and desk notes',4.802,-6.132,.716,.325,.204);
    box(still,'Notepad',.125,.011,.091,-.262,.006,.021,salmon).rotation.y=.07;
    box(still,'Coaster',.107,.004,.107,-.136,.002,-.045,paper).rotation.y=.14;
    mesh(still,'Cobalt tumbler',new T.LatheGeometry([[0,0],[.034,0],[.041,.145],[.038,.145],[.031,.009],[0,.009]].map(v=>new T.Vector2(...v)),24),blue,-.136,.004,-.045);
    const calc=group(still,.311,.022,.006);calc.rotation.set(.116,.144,0,'YXZ');
    box(calc,'Calculator case',.091,.019,.153,0,0,0,tan);
    box(calc,'Calculator display',.08,.008,.049,0,.013,-.047,black);
    box(calc,'Dark LCD',.06,.002,.02,0,.018,-.044,green);
    for(let j=0;j<5;j++)for(let k=0;k<4;k++)
      box(calc,'Calculator key',.014,.007,.013,-.0285+.019*k,.013,-.006+.017*j,k===3?orange:grey);
    const bust=item('desk-bust','Small dark bronze portrait bust',4.34,-5.762,.205,.194,.31);
    box(bust,'Wood plinth',.183,.038,.132,0,.019,0,teak);
    cylinder(bust,'Bust base',.068,.07,.021,0,.047,0,bronze);
    oval(bust,'Shoulders',0,.098,0,.194,.11,.10,bronze);
    cylinder(bust,'Neck',.032,.036,.088,0,.158,0,bronze);
    const head=group(bust,0,.22,0);head.rotation.y=-.31;
    oval(head,'Head',0,0,0,.109,.144,.119,bronze);
    oval(head,'Chin',0,-.033,.018,.091,.083,.089,bronze);
    oval(head,'Hair',0,.032,-.016,.121,.099,.112,bronze);
    oval(head,'Nose',0,-.009,.059,.016,.036,.022,bronze);
    for(const sign of [-1,1]){
      oval(head,'Ear',.052*sign,-.005,0,.016,.032,.021,bronze);
      oval(head,'Brow',.022*sign,.008,.052,.036,.009,.012,bronze);
      curve(bust,'Lapel',[[.055*sign,.14,.018],[.064*sign,.108,.042],[0,.065,.046]],.005,bronze);
    }
    box(bust,'Small grey case',.129,.074,.041,-.013,.037,.089,ivory);
    box(bust,'Inset lid',.115,.06,.002,-.013,.037,.11,grey);
    for(const [id,x,z,yaw,n] of [['mail',5.699,-6.015,pi-.069,6],['files',4.726,-6.154,pi+.035,8]]){
      const f=item(id,'Manila files and loose papers',x,z,.31,.323,.087,{yaw});
      for(let j=0;j<n;j++){
        const g=group(f,.005*Math.sin(j),j*.009,0);g.rotation.y=Math.sin(5*j)*.057;
        box(g,'Folder',.253,.002,.302,0,.001,0,[salmon,tan,orange,green,pink][j%5]);
        box(g,'Fanned papers',.237,.007,.284,0,.0055,0,j%3?paper:ivory);
        box(g,'Folder tab',.084,.002,.019,.066-j*.018,.001,-.153,tan);
      }
      const sheet=new T.PlaneGeometry(.232,.287,9,10),pos=sheet.attributes.position;
      for(let j=0;j<pos.count;j++){
        const u=pos.getX(j),v=pos.getY(j);
        pos.setZ(j,.005*(1+Math.sin(23*u+7*v))+.009*Math.pow((.144-v)/.288,8));
      }
      sheet.computeVertexNormals();
      const top=mesh(f,'Curled top sheet',sheet,letter,.005,n*.009+.001,0);
      top.rotation.set(-pi/2,.052,0,'YXZ');
    }
    const lamp=item('reading-lamp','Adjustable chrome desk lamp',5.683,-5.819,.367,.346,.603);
    cylinder(lamp,'Lamp foot',.085,.093,.023,-.064,.0115,-.08,silver);
    curve(lamp,'Articulated arm',[[-.064,.02,-.08],[-.119,.284,-.082],[-.108,.468,-.026],[-.056,.50,.026]],.011,silver);
    oval(lamp,'Pivot',-.064,.491,.028,.061,.061,.061,grey);
    const cap=group(lamp,-.003,.457,.066);
    cap.rotation.set(-.48,0,1.01,'ZXY');
    cylinder(cap,'Lamp socket',.035,.04,.066,0,.048,0,silver);
    mesh(cap,'Flared lamp shade',new T.CylinderGeometry(.044,.102,.115,32,1,true),silver,0,-.033,0);
    oval(cap,'Bulb',0,-.045,0,.089,.111,.089,paper);
    mesh(cap,'Shade lip',new T.TorusGeometry(.102,.003,6,32),silver,0,-.09,0).rotation.x=pi/2;
  }

  // Faint strokes indicate the writing visible at the resolution of the tape.
  const letter=print('Office stationery',0xfbf5e9,192,232,(c,w,h)=>{
    c.fillStyle='#b3a69b';c.fillRect(19,21,45,3);c.fillRect(19,28,23,2);
    c.fillStyle='#aea397';
    for(let j=0;j<16;j++)for(let k=0;k<7;k++)
      if(j%6&&!(j%6===5&&k>3))c.fillRect(18+k*22,44+j*8,19-(j*k)%8,1.5);
    c.fillStyle='#a7acb7';c.fillRect(19,h-40,42,2);
  });
  function pinboard(){
    const p=item('pinboard','Seven notes on a corkboard',3.645,-6.93,1.29,.066,1.11,{bottom:1.025,yaw:pi/2,category:'wall-art'});
    const cork=print('Cinnamon cork',0xad713c,512,512,c=>{
      let state=617;
      const rnd=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
      for(let i=0;i<41000;i++){
        c.fillStyle=i%2?'rgba(58,22,12,.24)':'rgba(255,198,135,.27)';
        c.fillRect(512*rnd(),512*rnd(),2*rnd(),3*rnd());
      }
    });
    box(p,'Corkboard frame',1.29,1.11,.03,0,.555,0,teak);
    box(p,'Natural cork',1.248,1.069,.012,0,.555,.017,cork);
    function blot(c,x,y,w,h,tint){
      c.fillStyle=tint;c.beginPath();c.ellipse(x,y,w,h,-.23,0,2*pi);c.fill();
    }
    const drawing=print('Small violet sketch',0xf1dfd2,192,174,c=>{
      for(let i=0;i<26;i++){
        blot(c,88+Math.cos(i)*28,74+Math.sin(3*i)*39,8,13,'rgba(139,126,165,.23)');
        blot(c,67+i*2,126-i*.77+6*Math.cos(i),7,6,'rgba(165,93,55,.35)');
      }
    });
    const pair=print('Paired impressions',0xf6eada,192,174,c=>{
      for(const x of [73,121]){
        blot(c,x,74,16,21,'rgba(128,82,67,.24)');
        for(let j=0;j<5;j++)blot(c,x-15+j*7,55-6*Math.sin(j),2.6,6,'rgba(143,88,64,.42)');
        blot(c,x-5,82,8,16,'rgba(114,64,44,.22)');
      }
    });
    for(const [x,y,w,h,a,m] of [[-.456,.914,.265,.235,.007,drawing],[-.117,.923,.296,.246,-.016,pair],[.236,.911,.137,.25,.027,paper],[.006,.685,.097,.166,.066,salmon],[.302,.629,.326,.272,-.013,letter],[.012,.411,.118,.216,-.096,letter],[.301,.238,.337,.258,-.108,paper]]){
      const g=group(p,x,y,.026);g.rotation.z=a;
      box(g,'Pinned note',w,h,.002,0,0,0,paper);
      mesh(g,'Note face',new T.PlaneGeometry(w,h),m,0,0,.0012);
      for(const u of m===pair?[-.131,.131]:[0])cylinder(g,'Thumbtack',.005,.005,.007,u,h/2-.012,.005,bronze,10).rotation.x=pi/2;
    }
  }


  function cabinet(){
    const p=item('hutch','Teak wall cabinet and open picture shelf',4.91,-5.813,1.175,.361,.94,{bottom:1.177,category:'storage',symbol:'shelf'});
    box(p,'Hutch back',1.16,.936,.015,0,.47,-.157,shade);
    for(const s of [-1,1])box(p,'Hutch side',.022,.94,.33,s*.575,.47,0,teak);
    for(const y of [.011,.566,.929])box(p,'Hutch shelf',1.135,.022,.328,0,y,0,teak);
    box(p,'Cupboard reveal',1.145,.55,.025,0,.281,.134,shade);
    for(const s of [-1,1]){
      box(p,'Flush cupboard door',.58,.563,.022,s*.293,.285,.158,teak);
      cylinder(p,'Knob stem',.009,.009,.021,s*.046,.29,.179,gold).rotation.x=pi/2;
      oval(p,'Cabinet knob',s*.046,.29,.193,.033,.033,.029,walnut);
    }
    const note=group(p,-.175,.298,.172);
    note.rotation.z=.507;
    box(note,'Angled cream envelope',.217,.106,.002,0,0,0,ivory);
    for(const s of [-1,1])box(note,'Envelope flap seam',.117,.001,.001,s*.053,.023,.0012,tan).rotation.z=s*.42;
    // Miniatures follow the light and dark silhouettes on the upper shelf.
    function portrait(name,oval,count,tint){
      return print(name,tint,200,206,c=>{
        const dot=(x,y,w,h,color)=>{
          c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill();
        };
        if(oval){
          for(let i=0;i<24;i++){
            const x=100+87*Math.cos(i*pi/12),y=103+95*Math.sin(i*pi/12);
            dot(x,y,4,3,'#8b4c47');dot(x+4,y-4,3,2,'#798263');
          }
          dot(100,103,71,85,'#ae823b');
          c.beginPath();c.ellipse(100,103,68,82,0,0,2*pi);c.clip();
        }
        c.fillStyle='#635849';c.fillRect(6,5,188,195);
        for(let i=0;i<count;i++){
          const r=count===2?23:11,x=100+(i%5-(count===2 ? .5 : 2))*r*2.3,y=count===2?89+i*8:62+58*Math.floor(i/5)+5*Math.sin(i);
          dot(x,y,r*1.1,r*1.54,'#392e26');dot(x,y+3,.82*r,1.09*r,i%3?'#d59875':'#e1b49a');
          dot(x,y+3.55*r,r*1.72,r*2.35,['#ddc29d','#403636','#99544b','#7d8a83'][i%4]);
        }
      });
    }
    const family=portrait('Group miniature',false,10,0xb29d7c),pair=portrait('Oval miniature',true,2,0xf3e6d4);
    // This cabinet faces north, so local negative X is east, above the phone.
    // The supplied print already includes its gold mat. Keep the entire 3:4 image.
    const photo=material('Office family photograph',0xffffff,{roughness:.85,wood:false});
    photo.map=assets.officeFamilyTexture||null;
    photo.needsUpdate=true;
    for(const [x,z,w,h,yaw,frame,art] of [
      [p.position.x-phoneX,.069,.234,.306,.098,walnut,photo],
      [-.244,.081,.119,.145,.17,silver,grey],
      [-.009,.054,.302,.224,.08,walnut,family],
      [.37,.074,.218,.277,-.158,paper,pair]
    ]){
      const g=group(p,x,.578+h/2,z);g.rotation.set(-.147,yaw,0,'YXZ');
      box(g,'Shelf picture frame',w,h,.019,0,0,0,frame);
      const face=mesh(g,art===photo?'Family photograph above the telephone':'Portrait print',
        new T.PlaneGeometry(w-.018,h-.018),art,0,0,.01);
      face.castShadow=false;
      box(g,'Easel support',.027,h*.74,.01,0,-h*.13,-.039,walnut).rotation.x=.36;
    }
  }
  chair();systemUnit();telephone();writingArea();pinboard();cabinet();
}
