import {buildAlphie} from './childhood-alphie.js';
// The west unit has three upper compartments, a tall left opening and
// unequal shelves below. The existing hinged family frame fits the middle bay.
export function buildRedShelves(parts){
  const {T,item,material,box,cylinder,mesh,group,oval,rod,arc,plaque,flat,print,red,blue,green,yellow,cream,black,navy,wood,brown,brass,white,dark}=parts;
  const shelf=item({id:'child-shelf',name:'Big red shelving system',x:2.63,z:-2.984,width:1.69,depth:.36,height:1.44,yaw:Math.PI/2,
    sourcePhoto:'IMG_0166.jpeg',category:'furniture',symbol:'shelf',collide:true,notes:'Heights estimated around the linked family portraits, Alphie and the airplane. Open back as visible through the left bay.'});
  for(const s of [-1,1])box(shelf,'Red end upright',.042,1.43,.346,s*.824,.715,0,red);
  function level(y,l=-.84,r=.84){
    box(shelf,'Red shelf',r-l,.034,.338,(l+r)/2,y-.017,-.005,red);
    rod(shelf,'Rolled lacquer edge',red,[l,y-.017,.163],[r,y-.017,.163],.017,.017,16);
  }
  const portrait=.08+2*(1.08-.13)/3+.0105;
  for(const y of [.09,.36,1.035,1.44])level(y);
  level(portrait,-.246,.84);
  box(shelf,'Off-center upright',.038,1.001,.34,-.227,.536,0,red);
  box(shelf,'Bottom upright',.033,.24,.34,.214,.21,0,red);
  for(const x of [-.282,.282])box(shelf,'Upper partition',.035,.379,.34,x,1.222,0,red);
  for(let i=0;i<7;i++){
    const h=.136+(i*31%70)/1000;
    const x=-.747+i*.062,m=[blue,green,yellow,brown,cream,navy,green][i];
    box(shelf,'Books in lower bay',.059,h,.192,x,.09+h/2,-.012,m);
    for(const v of [.029,h-.026])box(shelf,'Book spine bands',.059,.004,.002,x,.09+v,.085,brass);
  }
  oval(shelf,'Red ball',red,-.16,.19,.014,.099,.099,.099,18);
  oval(shelf,'Yellow ball',yellow,.071,.174,-.005,.083,.083,.083,18);
  box(shelf,'Toy box',.411,.205,.258,-.511,.463,-.02,blue);
  box(shelf,'Box lid',.427,.022,.265,-.511,.57,-.02,cream);
  box(shelf,'Inset label',.159,.046,.005,-.511,.47,.111,cream);
  mesh(shelf,'Curved carry handle',new T.TorusGeometry(.093,.008,7,24,Math.PI),brown,-.51,.582,-.018);
  const toy=(id,name,x,y,z,w,h,d,source='IMG_0168.jpeg')=>item({id:'child-'+id,name,x:2.63+z,z:-2.984-x,width:w,height:h,depth:d,yaw:Math.PI/2,
    bottom:y,supportId:'child-shelf',sourcePhoto:source});
  // Motor and airplane pictures in the three upper bays. Original subjects
  // are indistinct, so these are simple period-style prints, without names.
  // Alphie replaces the green car in the right upper bay; that framed car
  // moves to his old lower position beside the rabbit.
  for(let j=0;j<3;j++){
    const x=(j-1)*.538,y=1.169;
    const picture=print('Toy transport print '+j,360,220,c=>{
      c.fillStyle=['#edd6ac','#a8cdd0','#ede4c7'][j];c.fillRect(0,0,360,220);
      c.fillStyle='#ece7d1';c.fillRect(0,148,360,72);
      function oval(x,y,a,b,col){
        c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
      }
      const ink='#252f3b',paint=['#356682','#b33227','#467057'][j];
      if(j===0){
        c.translate(175,115);c.rotate(-.2);
        oval(-91,-27,22,33,ink);oval(0,0,123,21,paint);oval(105,0,9,54,ink);
        c.fillStyle=ink;c.fillRect(-8,-51,5,66);c.fillRect(48,-51,5,66);
        oval(12,-49,77,8,'#b62e32');oval(10,11,83,8,'#b62e32');oval(29,36,16,16,ink);
      }else{
        c.fillStyle=paint;c.fillRect(53,107,250,48);c.fillRect(116,59,110,53);
        c.fillStyle=ink;c.fillRect(106,53,132,10);c.fillRect(70,95,17,18);
        for(const x of [126,177]){c.fillStyle='#fbecd1';c.fillRect(x,68,40,35);}
        for(const x of [102,253]){oval(x,155,34,34,ink);oval(x,155,24,24,'#f8edd0');oval(x,155,15,15,paint);}
      }
    });
    if(j===2){
      const car=toy('green-car-box','Green car box beside the rabbit',.201,.36,-.084,.42,.268,.028);
      box(car,'Green car box surround',.42,.268,.024,0,.134,0,wood);
      flat(car,'Green car picture on the box',picture,.397,.246,0,.134,.014);
    }else{
      box(shelf,'Upper print surround',.42,.268,.024,x,y,-.084,j===0?dark:wood);
      flat(shelf,'Framed toy transport art',picture,.397,.246,x,y,-.07);
    }
  }
  makeDinosaur(parts,toy('brontosaurus','Plywood Brontosaurus skeleton',-.475,1.44,.002,.679,.276,.187,'IMG_0167.jpeg'));
  const b=toy('barn','Grandpa’s handmade red barn',.092,1.44,-.018,.399,.338,.293,'IMG_0167.jpeg');
  const roof=material('Barn roof stained wood',0x503729),barn=material('Barn painted wood',0xba2e2d);
  box(b,'Barn body',.368,.208,.242,0,.104,0,barn);
  for(const s of [-1,1]){
    plaque(b,'Gable end',barn,[[-.121,0],[0,.097],[.121,0]],.018,s*.175,.208,0).rotation.y=Math.PI/2;
    box(b,'Overhanging roof',.403,.019,.176,0,.253,s*.069,roof).rotation.x=s*.656;
    for(let i=0;i<10;i++)box(b,'Roof board seam',.002,.003,.175,-.18+.04*i,.262,s*.075,dark).rotation.x=s*.656;
    box(b,'Sliding barn door',.078,.152,.011,s*.041,.076,.127,red);
    rod(b,'Door cross brace',wood,[s*.004,.012,.135],[s*.077,.146,.135],.005);
    rod(b,'Door cross brace',wood,[s*.004,.146,.135],[s*.077,.012,.135],.005);
    for(const y of [.007,.15])box(b,'Door cross rail',.078,.009,.009,s*.041,y,.135,wood);
    for(let i=0;i<4;i++)box(b,'Red board and batten',.006,.2,.006,s*(.092+.029*i),.101,.123,red);
  }
  box(b,'Ridge cap',.41,.014,.022,0,.308,0,brown);
  box(b,'Door runner',.263,.01,.014,0,.164,.132,dark);
  const shoes=toy('moccasins','Pair of beaded moccasins',.4,1.44,.035,.20,.152,.24,'IMG_0166.jpeg');
  for(const s of [-1,1]){
    const q=group(shoes,'Suede moccasin',s*.046,0,0,s*.061);
    oval(q,'Leather sole',brown,0,.012,0,.044,.012,.105);
    oval(q,'Soft upper',wood,0,.035,0,.045,.03,.106);
    oval(q,'Beaded vamp',green,0,.058,.048,.034,.009,.047);
    for(let i=-3;i<=3;i++)oval(q,'Toe beads',i%2?yellow:red,i*.008,.067,.04+.008*Math.abs(i),.005,.003,.005,8);
    oval(q,'Rolled cuff',brown,0,.083,-.047,.044,.046,.05);
    oval(q,'Ankle band',green,0,.102,-.047,.046,.023,.054);
    oval(q,'Suede trim',cream,0,.122,-.045,.045,.008,.05);
    oval(q,'Opening',dark,0,.124,-.045,.032,.01,.038);
    for(let i=-2;i<=2;i++)oval(q,'Cuff bead',red,i*.013,.099,.005-Math.abs(i)*.004,.006,.006,.005,8);
  }
  for(const s of [-1,1]){
    const x=.397+s*.011;
    arc(shelf,'Hanging moccasin lace',brown,[[x,1.54,.043],[x,1.505,.129],[x,1.46,.187],[x+.011,1.39,.191],[x-.005,1.30,.184]],.0035);
    oval(shelf,'End bead',brass,x-.005,1.3,.184,.007,.014,.008);
  }
  // IMG_0367 shows one continuous sweep of lavender glass up to the forehead.
  // Stagger the pair so the tails clear both the other bird and the moccasins.
  const crystal=material('Polished translucent lavender crystal bird',0xb18cbe,{wood:false,roughness:.12,metalness:.08,transparent:true,opacity:.78,depthWrite:false}),
    light=material('Pale lavender crystal foot and tail',0xd2bdda,{wood:false,roughness:.10,metalness:.06,transparent:true,opacity:.73,depthWrite:false}),
    wing=material('Deep violet molded wing relief',0x73448b,{wood:false,roughness:.15,metalness:.07,transparent:true,opacity:.78,depthWrite:false});
  const birds=toy('crystal-birds','Two purple crystal birds',.68,1.44,0,.32,.204,.247,'IMG_0367(1).jpeg');
  const earlyBirds=item({id:'child-crystal-birds-1981',name:'Two purple crystal birds on the nursery drawer chest',x:5.52,z:-4.45,
    width:.32,depth:.247,height:.204,bottom:.82,eras:[1981],supportId:'child-drawers',
    sourcePhoto:'IMG_0367(1).jpeg',notes:'Early placement inferred on the existing chest, clear of the changing dresser and soldier lamp.'});
  // Radius, elevation and forward offset for each glass cross section.
  const profile=[[0,.052,-.018],[.015,.056,-.018],[.025,.064,-.016],[.033,.079,-.011],
    [.037,.098,-.003],[.037,.116,.005],[.034,.134,.013],[.031,.151,.021],
    [.029,.166,.029],[.028,.177,.034],[.025,.187,.037],[.019,.196,.038],[.011,.201,.038],[0,.203,.038]];
  const glassBody=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24);
  const pos=glassBody.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)*1.19+profile[i%profile.length][2]);
  glassBody.computeVertexNormals();
  for(const pair of [birds,earlyBirds])for(const small of [false,true]){
    const q=group(pair,'Smooth purple glass bird',small?.074:-.064,0,small?.065:-.041,small?1.22:.98);
    if(small)q.scale.setScalar(.81);
    mesh(q,'Swept glass body and head',glassBody,crystal).castShadow=false;
    const stem=[[0,0],[.039,0],[.042,.004],[.041,.011],[.029,.017],[.019,.023],[.015,.043],[.020,.064],[0,.072]];
    mesh(q,'Clear flared pedestal and stem',new T.LatheGeometry(stem.map(v=>new T.Vector2(...v)),20),light).castShadow=false;
    const tail=new T.SphereGeometry(1,18,10),p=tail.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=(1-p.getZ(i))/2;
      p.setXYZ(i,p.getX(i)*(.026-.014*t),p.getY(i)*(.016-.009*t)+.064+.012*(t-.6)**2,-.019-.100*t);
    }
    tail.computeVertexNormals();mesh(q,'Tapering glass tail',tail,light).castShadow=false;
    rod(q,'Small clear glass beak',light,[0,.177,.063],[0,.171,.081],.009,.001,12).castShadow=false;
    for(const side of [-1,1]){
      const x=side*.034;
      oval(q,'Molded wing',crystal,x,.12,.002,.008,.049,.022,16).rotation.x=.46;
      arc(q,'Violet inset feather',wing,[[x,.083,-.024],[x*1.21,.105,-.016],[x*1.22,.132,-.002],[x*.91,.155,.016]],.003).castShadow=false;
      oval(q,'Small dark eye',black,side*.023,.182,.049,.0035,.0035,.0035,8).castShadow=false;
    }
  }
  buildAlphie(parts,toy);
  makeLowerToys(parts,toy);
}

function makeDinosaur({T,material,rod,oval,box,plaque,mesh,brown,dark},p){
  const ply=material('Cut birch plywood',0xe6c189),edge=material('Plywood end grain',0xbb874b);
  box(p,'Long dinosaur plinth',.636,.017,.144,0,.009,0,brown);
  const spine=new T.CatmullRomCurve3([[-.329,.067,0],[-.227,.096,0],[-.115,.161,0],[-.045,.182,0],[.07,.165,0],[.154,.173,0],[.224,.233,0],[.285,.24,0]].map(a=>new T.Vector3(...a)));
  const path=spine.getSpacedPoints(38);
  for(let i=0;i<38;i++){
    const v=path[i],t=i/38,scale=.004+.014*Math.sin(Math.PI*t)**2;
    rod(p,'Connecting spine',edge,v.toArray(),path[i+1].toArray(),scale*.6,scale*.65,7);
    const disc=oval(p,'Interlocking vertebra',ply,...v.toArray(),.005,scale*1.25,scale,8);
    disc.rotation.z=Math.atan2(path[i+1].y-v.y,path[i+1].x-v.x);
    if(i%2===0)rod(p,'Vertebral ridge',ply,v.toArray(),[v.x-.005,v.y+1.67*scale,0],.004,.002,5);
  }
  // Flat arc-shaped ribs slotted perpendicular to the spine, like a wood puzzle.
  for(let i=0;i<10;i++){
    const x=-.085+.019*i,y=.179-.032*i/19,r=.046+.029*Math.sin(i*Math.PI/9),outline=[];
    for(const d of [r,r-.008])for(let j=0;j<21;j++){
      const a=(-.81+1.62*(d===r?j:20-j)/20)*Math.PI;
      outline.push([.79*d*Math.sin(a),d*Math.cos(a)-r+.008]);
    }
    plaque(p,'Curved rib plate',ply,outline,.007,x,y,0).rotation.y=Math.PI/2;
  }
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const x=j*.082,z=s*.044;
      plaque(p,'Cutout dinosaur leg',ply,[[-.024,.12],[-.022,.153],[.012,.143],[.021,.12],[.004,.079],[.009,.026],[.027,.02],[.029,.01],[-.01,.01],[-.016,.08]],.011,x,.008,z);
      rod(p,'Shoulder dowel',edge,[x,.156,0],[x,.144,z],.013,.016);
    }
  }
  plaque(p,'Long skull',ply,[[-.027,0],[-.014,.021],[.008,.021],[.042,.004],[.04,-.007],[.009,-.006],[-.003,-.015]],.024,.285,.237,0);
  for(const s of [-1,1])oval(p,'Eye socket',dark,.282,.243,s*.012,.006,.006,.001,8);
}

function makeLowerToys({T,box,cylinder,material,oval,group,rod,mesh,flat,print,plaque,cream,blue,black,white,red,pink,navy,yellow,brass},toy){
  const plush=material('Bunny fur',0xe5c3a2,{roughness:1});
  const q=toy('bunny','Bunny beside the green car box',.568,.36,.023,.174,.293,.186);
  oval(q,'Stuffed bunny',plush,0,.082,-.01,.07,.079,.06,16);
  oval(q,'Soft tummy',cream,0,.084,.029,.05,.063,.036);
  oval(q,'Bunny head',plush,0,.17,.004,.068,.059,.063,18);
  for(const s of [-1,1]){
    oval(q,'Bunny ear',plush,s*.035,.234,0,.022,.062,.016).rotation.z=-s*.29;
    oval(q,'Inner ear',pink,s*.036,.24,.012,.012,.048,.006).rotation.z=-s*.29;
    oval(q,'Bunny paw',plush,s*.054,.101,.043,.022,.045,.021).rotation.z=-s*.43;
    oval(q,'Bunny foot',plush,s*.043,.028,.044,.035,.028,.046);
    oval(q,'Button eye',black,s*.025,.181,.062,.007,.009,.006);
    oval(q,'Cheek',cream,s*.015,.154,.062,.022,.019,.012);
    oval(q,'Bow loop',red,s*.015,.128,.064,.018,.011,.008);
  }
  oval(q,'Pink nose',pink,0,.161,.076,.009,.006,.005);
  const f=toy('toy-airplane','Toy airplane below the rabbit and green car box',.49,.09,.003,.479,.192,.349);
  const plane=group(f,'Passenger plane',0,0,0,-.055);
  oval(plane,'White fuselage',white,0,.091,0,.068,.062,.163,20);
  oval(plane,'Cockpit glazing',navy,0,.115,.114,.058,.034,.048,16);
  oval(plane,'Nose',red,0,.084,.154,.042,.033,.024);
  for(const s of [-1,1]){
    const wing=box(plane,'Swept wing',.21,.02,.086,s*.12,.074,-.013,blue);wing.rotation.y=s*.26;
    box(plane,'Tailplane',.102,.013,.05,s*.045,.111,-.131,red);
    rod(plane,'Landing strut',black,[s*.061,.066,0],[s*.067,.026,0],.006);
    rod(plane,'Wheel',black,[s*.054,.022,0],[s*.077,.022,0],.022,.022,14);
    rod(plane,'Red nacelle',red,[s*.126,.047,-.022],[s*.126,.047,.063],.027,.024,14);
    for(let i=0;i<5;i++)oval(plane,'Plane window',navy,s*(.062-.002*Math.abs(i-2)),.105,-.061+.027*i,.006,.01,.01,8);
  }
  plaque(plane,'Tail fin',blue,[[-.04,0],[-.012,.074],[.027,.074],[.03,0]],.014,0,.113,-.117).rotation.y=Math.PI/2;
}
