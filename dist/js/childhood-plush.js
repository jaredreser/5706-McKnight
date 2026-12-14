// IMG_0170, seated side by side at the door end of the north desk.
// The dimensions and fabric colors are estimates. All offsets are in metres.
export function buildDeskPlush({T,item,material,oval,mesh,group,arc,white}){
  const fabric=(name,c)=>material('Desk plush '+name,c,{roughness:.98});
  const gold=fabric('golden fleece',0xd79b50),tan=fabric('light pile',0xf4dba8),
    russet=fabric('ear lining',0xae643e),mane=fabric('chocolate mane',0x422924),
    maneTip=fabric('chestnut locks',0x553328),fur=fabric('dark pile',0x372a2a),
    muzzle=fabric('cinnamon muzzle',0xbd7349),red=fabric('red shirt',0xc92c32),
    trim=fabric('ribbing',0x99252b),thread=fabric('stitches',0x2b2020),
    cord=fabric('chin cord',0xffe1a0),eye=material('Plush shiny eyes',0x20191a,{roughness:.18});
  const seated=(id,name,x,z,width,depth,height,yaw,notes)=>item({
    id:'child-'+id,name,x,z,width,depth,height,yaw,bottom:.006,
    sourcePhoto:'IMG_0170.jpeg',supportId:'child-photo-carpet',notes
  });
  // Soft tapered pieces. Perturbations are continuous across the UV seam.
  function soft(p,name,m,x,y,z,rx,ry,rz,taper=0,pile=.012){
    const n=rx<.04?14:20;
    const g=new T.SphereGeometry(1,n,n-6),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const a=v.getX(i),b=v.getY(i),c=v.getZ(i);
      const t=1+pile*Math.sin(8*a+4*c)*Math.cos(6*b-3*a)*Math.sin(5*c+3*b);
      v.setXYZ(i,rx*a*t*(1-b*taper),ry*b*t,rz*c*t*(1-b*taper));
    }
    g.computeVertexNormals();
    return mesh(p,name,g,m,x,y,z);
  }
  function eyes(p,x,y,z,r){
    for(const s of [-1,1]){
      oval(p,'Domed eye',eye,s*x,y,z,r,r*1.18,r*.68,16);
      oval(p,'Catchlight',white,s*x-r*.25,y+r*.4,z+r*.59,r*.18,r*.18,r*.11,8);
    }
  }
  // Bring the lion forward and slightly west of the hatted toy so its mane
  // clears the closet's complete folding-door sweep and the desk pedestal.
  const lion=seated('plush-lion','Tawny stuffed lion',5.02,-4.01,.335,.414,.5,-1.36,
    'Seated forward of the hatted toy, clear of the closet doors and desk. Dark outline interpreted as a mane.');
  soft(lion,'Seated haunches',gold,0,.099,-.024,.111,.099,.096);
  soft(lion,'Soft belly',gold,0,.164,0,.102,.125,.095,.17);
  const head=group(lion,'Lion head',0,.332,-.015);
  head.rotation.z=.065;
  soft(head,'Mane',mane,0,.012,-.015,.14,.141,.105,0,.043);
  for(let i=0;i<16;i++){
    const t=Math.PI*i/8;
    soft(head,'Tuft',i%3?mane:maneTip,.113*Math.sin(t),.012+.111*Math.cos(t),.009,
      .036,.043+.004*Math.sin(i*4),.062,-.18,.066).rotation.z=-t;
  }
  soft(head,'Golden face',gold,0,-.006,.048,.089,.1,.078,.09);
  for(const s of [-1,1]){
    soft(head,'Round ear',gold,s*.049,.067,.068,.028,.033,.02).rotation.z=-s*.33;
    oval(head,'Ear lining',russet,s*.052,.07,.084,.015,.019,.006,16);
    arc(head,'Brow',mane,[[.023*s,.033,.118],[.035*s,.037,.114],[.049*s,.035,.108]],.0045);
    soft(head,'Split muzzle',tan,s*.033,-.049,.104,.052,.045,.043);
    arc(head,'Embroidered smile',thread,[[0,-.06,.139],[.015*s,-.07,.139],[.031*s,-.067,.144]],.002);
    soft(lion,'Floppy arm',gold,s*.1,.139,.003,.044,.09,.048,.07).rotation.z=s*.35;
    soft(lion,'Front paw',gold,s*.123,.081,.024,.047,.05,.054);
    const foot=group(lion,'Outstretched leg',s*.059,.064,.079,s*.34);
    soft(foot,'Leg',gold,0,.002,0,.056,.058,.091).rotation.x=.25;
    soft(foot,'Rounded hind paw',gold,0,.001,.065,.062,.065,.052,-.05).rotation.z=-s*.2;
    soft(foot,'Felt sole',gold,0,0,.099,.051,.053,.022);
    arc(foot,'Seam',russet,[[-.046,.024,.094],[-.026,.045,.098],[0,.053,.099],[.026,.045,.098],[.046,.024,.094]],.0012);
  }
  eyes(head,.036,.01,.119,.011);
  soft(head,'Large plush nose',mane,0,-.021,.138,.033,.038,.036,-.24);
  arc(head,'Nose seam',thread,[[0,-.049,.153],[0,-.056,.143],[0,-.061,.14]],.002);
  oval(lion,'Neck button',eye,0,.234,.07,.011,.011,.006);
  const pal=seated('plush-cowboy','Stuffed animal in a cowboy hat',5.23,-4.302,.326,.39,.426,-1.47,
    'Seated on the right, red shirt, raised paws and tied cord. Animal and original colors uncertain.');
  soft(pal,'Sitting plush',fur,0,.082,-.019,.092,.082,.08);
  soft(pal,'Red shirt',red,0,.176,0,.086,.105,.073,.17);
  soft(pal,'Shirt hem',trim,0,.11,.004,.085,.021,.063);
  for(const s of [-1,1]){
    const boot=group(pal,'Foot',.046*s,.048,.083,s*.095);
    soft(boot,'Dark leg',fur,0,.005,0,.045,.051,.097).rotation.x=.22;
    soft(boot,'Crimson foot',red,0,-.009,.084,.043,.039,.043);
    soft(pal,'Soft sleeve',red,.074*s,.189,0,.036,.055,.05).rotation.z=s*.62;
    soft(pal,'Raised arm',fur,.1*s,.209,.026,.035,.067,.039).rotation.z=-s*.54;
    soft(pal,'Paw',fur,.125*s,.248,.047,.038,.043,.037);
    soft(pal,'Red palm',red,.126*s,.25,.071,.03,.033,.018);
  }
  const face=group(pal,'Hatted head',0,.285,-.003);
  face.rotation.z=-.048;
  soft(face,'Plush head',fur,0,0,0,.093,.082,.081);
  for(const s of [-1,1]){
    soft(face,'Ear',fur,.083*s,.01,.002,.029,.035,.025);
    oval(face,'Ear lining',muzzle,.084*s,.011,.023,.018,.021,.007);
    soft(face,'Eye patch',muzzle,.03*s,.009,.072,.024,.023,.01);
  }
  eyes(face,.03,.009,.08,.008);
  soft(face,'Short muzzle',muzzle,0,-.024,.073,.05,.033,.029);
  soft(face,'Button nose',thread,0,-.012,.102,.015,.011,.009,-.18);
  arc(face,'Stitched mouth',thread,[[-.017,-.033,.101],[0,-.038,.1],[.017,-.033,.101]],.0018);
  makeHat({T,mesh,oval,arc,fabric,cord},face);
  for(const s of [-1,1]){
    arc(pal,'Chin tie',cord,[[s*.084,.32,.06],[s*.073,.264,.066],[s*.044,.237,.07],[0,.23,.077]],.0035);
    arc(pal,'Bow',cord,[[0,.23,.077],[s*.032,.236,.079],[s*.038,.225,.085],[s*.023,.221,.086],[0,.23,.077]],.003);
    arc(pal,'Loose end',cord,[[0,.23,.081],[s*.009,.214,.083],[s*.014,.184+.008*s,.079]],.0035);
  }
  oval(pal,'Knot',cord,0,.23,.082,.009,.008,.008);
}

// Straw hat with rolled sides, dipped front, creased top and a ribbon.
function makeHat({T,mesh,oval,arc,fabric,cord},p){
  const straw=fabric('honey straw',0xe7bd70),weave=fabric('woven brim',0xc79248),
    band=fabric('hat ribbon',0x91432a);
  const ring=(r,y,curl=0,dent=0)=>t=>[
    r*Math.sin(t),y+curl*Math.sin(t)**4-dent*Math.cos(t)**4,r*.86*Math.cos(t)
  ];
  function shell(name,m,rings,n=48){
    const g=new T.BufferGeometry(),xyz=[],idx=[];
    rings.forEach((f,i)=>{
      for(let j=0;j<n;j++){
        xyz.push(...f(2*Math.PI*j/n));
        const a=i*n+j,b=i*n+(j+1)%n;
        if(i)idx.push(a-n,b-n,a,b-n,b,a);
      }
    });
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setIndex(idx);g.computeVertexNormals();mesh(p,name,g,m);
  }
  shell('Rolled cowboy brim',straw,[ring(.035,.043),ring(.112,.042,.008,.004),
    ring(.14,.041,.029,.006),ring(.145,.046,.036,.006),ring(.143,.05,.035,.006),
    ring(.111,.05,.01,.004),ring(.05,.052)]);
  shell('Crown',straw,[ring(.09,.045),ring(.088,.063),ring(.064,.128,.003,.003),
    ring(.059,.133,.003,.003),ring(.052,.134,.001,.004),ring(.034,.119),ring(0,.117)]);
  shell('Hatband',band,[ring(.091,.051),ring(.087,.068)]);
  for(const [r,y,c,d] of [[.143,.05,.035,.006],[.137,.048,.029,.005],[.128,.049,.022,.005],[.12,.05,.015,.004],[.087,.069,0,0]]){
    const f=ring(r,y,c,d);
    arc(p,'Woven edge',r>.14?cord:weave,Array.from({length:33},(_,i)=>f(i*Math.PI/16)),.0014,56);
  }
  for(let row=0;row<3;row++){
    const f=ring(.082-row*.004,.082+row*.011);
    for(let k=0;k<30;k++){
      const t=Math.PI*(2*k+row)/30;
      oval(p,'Straw openwork',weave,...f(t),.0037,.004,.0026,6).rotation.y=t;
    }
  }
}
