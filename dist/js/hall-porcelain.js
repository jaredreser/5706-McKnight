// Tabletop objects in millimetres. The details behind the flowers and
// folded legs are interpretations of the silhouette in IMG_0174 to 0176.
export function makeCentaur({T,mesh,box,line,ellipse,material,brass},p){
  const glaze=(n,c)=>material('Porcelain '+n,c,{roughness:.26});
  const china=glaze('ivory',0xf5e6d0),skin=glaze('blush',0xf1cfb0),
    chestnut=glaze('chestnut',0xbd8054),mane=glaze('auburn',0x7d4c34),
    dark=glaze('umber',0x50312a),sash=glaze('petrol blue',0x397878),
    leaf=glaze('foliage',0x49734c),light=glaze('sage',0x92a977),pink=glaze('rose',0xca616b),
    coral=glaze('peach',0xe89277),pollen=glaze('gold',0xe4b149);
  const a=new T.Group();p.add(a);a.scale.setScalar(.001);
  const ball=(g,n,m,pos,r,k=16)=>ellipse(g,n,m,...pos,...r,k);
  const stroke=(g,n,m,pts,r,k=8)=>line(g,n,m,pts,r,k);
  function vector(v){return new T.Vector3(...v);}
  function limb(g,n,m,from,to,r,t=r){
    const d=vector(to).sub(vector(from)),mid=vector(from).lerp(vector(to),.5);
    const q=mesh(g,n,new T.CylinderGeometry(t,r,d.length(),14),m,...mid.toArray());
    q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }
  function base(n,m,w,d,y,h,b){
    const s=new T.Shape(),x=w/2,z=d/2;
    s.moveTo(-x+b,-z);s.lineTo(x-b,-z);s.quadraticCurveTo(x,-z,x,-z+b);
    s.lineTo(x,z-b);s.quadraticCurveTo(x,z,x-b,z);s.lineTo(-x+b,z);
    s.quadraticCurveTo(-x,z,-x,z-b);s.lineTo(-x,-z+b);s.quadraticCurveTo(-x,-z,-x+b,-z);
    const shape=new T.ExtrudeGeometry(s,{depth:h-2,bevelSize:1,bevelThickness:1,bevelSegments:2});
    shape.rotateX(-Math.PI/2);mesh(a,n,shape,m,-5,y+1,0);
  }
  base('Oblong plinth',china,243,140,0,17,8);
  base('Gold band',brass,244,141,13,4,9);
  base('Raised base',china,233,132,17,11,11);
  ball(a,'Grassy bank',light,[-7,28,0],[112,11,63],26);
  // Horse in repose, croup at the left. Near and far legs fold forward.
  ball(a,'Barrel',chestnut,[-17,89,0],[77,42,37],26).rotation.z=.13;
  ball(a,'Hindquarters',chestnut,[-66,88,-1],[39,43,39],24);
  ball(a,'Withers',chestnut,[34,106,0],[35,43,35],24);
  for(const side of [-1,1]){
    const z=side*29;
    ball(a,'Folded haunch',chestnut,[-54,72,z],[37,29,15],20).rotation.z=-.5;
    limb(a,'Hock',chestnut,[-37,61,z],[-74,43,z],14,8);
    ball(a,'Heel',chestnut,[-74,43,z],[9,9,9]);
    limb(a,'Rear pastern',china,[-74,43,z],[-22,39,z+side*5],7,6);
    ball(a,'Rear hoof',dark,[-16,39,z+side*5],[10,6,7]);
    ball(a,'Shoulder',chestnut,[35,90,z*.69],[22,31,15]).rotation.z=.33;
    const x=side>0?83:72;
    limb(a,'Forearm',chestnut,[37,80,z*.8],[x,45,z],14,9);
    ball(a,'Bent foreknee',chestnut,[x,45,z],[10,11,10]);
    limb(a,'Folded foreleg',china,[x,43,z],[35,37,z],8,6);
    ball(a,'Front hoof',dark,[29,37,z],[10,6,7]);
    for(let i=0;i<5;i++)ball(a,'Painted dapple',china,[-76+i*8,87+(i%2)*9,z*1.36],[2.4,2.6,2],8);
  }
  for(let i=0;i<6;i++){
    const z=(i-2.5)*4;
    stroke(a,'Swept tail',i%2?mane:dark,[[-86,107,z],[-104,101,z],[-112,71,z+7],[-107,46,z+17],[-89,37,z+24]],5.1,14);
  }
  // The torso turns slightly towards the viewer while the horse faces right.
  const b=new T.Group();a.add(b);b.position.set(33,125,0);b.rotation.y=.98;
  const torso=new T.LatheGeometry([[26,0],[28,14],[24,32],[23,46],[27,64],[31,78],[29,87],[20,91],[11,95],[10,110]]
    .map(v=>new T.Vector2(...v)),24);
  mesh(b,'Porcelain torso',torso,skin).scale.z=.76;
  ball(b,'Folded sash',sash,[0,12,0],[30,13,26],22);
  for(let j=-1;j<=1;j++)stroke(b,'Sash fold',j?light:brass,[[-28,16+j*4,6],[-12,9+j*4,23],[6,6+j*4,25],[27,10+j*4,11]],1.2);
  ball(b,'Sash knot',sash,[-25,12,13],[9,9,9]);
  stroke(b,'Sash end',sash,[[-25,12,14],[-31,-4,20],[-42,-16,26],[-48,-22,22]],5.5);
  const head=new T.Group();b.add(head);head.position.set(0,123,2);head.rotation.x=-.12;head.rotation.y=-.64;head.rotation.z=-.08;
  ball(head,'Face',skin,[0,0,0],[24,29,23],28);
  ball(head,'Chin',skin,[0,-12,6],[19,16,17],22);
  ball(head,'Hair',mane,[0,7,-5],[27,27,25],22);
  for(let i=0;i<14;i++){
    const t=i*Math.PI/7;
    ball(head,'Sculpted curl',i%3?mane:chestnut,[22*Math.cos(t),10+10*Math.sin(t),-2+20*Math.sin(t)],[8,9,8],12);
  }
  for(const side of [-1,1]){
    ball(head,'Ear',skin,[side*23,-2,0],[4,7,4]);
    for(let j=0;j<3;j++)ball(head,'Temple curl',mane,[side*(22-j),9-j*7,7-j*4],[6,7,6],12);
    stroke(head,'Eyelid',dark,[[side*5,0,22.6],[side*9,1.4,21.6],[side*14,1.6,18.9]],.75);
    ball(head,'Painted eye',dark,[side*9,.3,21.5],[1.25,1.55,1.1],10);
    stroke(head,'Brow',mane,[[side*6,5,22],[side*11,6,20],[side*14,5,18.5]],.85);
    const shoulder=[side*26,79,0],elbow=[side*33,59+side*7,28],hand=[side*6,88+side*7,59];
    ball(b,'Shoulder',skin,shoulder,[11,12,11]);
    limb(b,'Upper arm',skin,shoulder,elbow,11,8);
    ball(b,'Elbow',skin,elbow,[8,8,8]);
    limb(b,'Forearm',skin,elbow,hand,8.2,5.7);
    ball(b,'Hand holding stems',skin,hand,[8,10,8]);
    ball(b,'Thumb',skin,[side*4,hand[1]+6,63],[5,6,4]);
    for(let j=0;j<3;j++)ball(b,'Fingers',skin,[side*5,hand[1]-5+j*3,65],[5,2,2.7],10);
  }
  ball(head,'Nose',skin,[0,-4,22],[3.5,5,4]);
  stroke(head,'Smile',pink,[[-5,-12,22.3],[0,-13.4,23.1],[5,-12,22.3]],.84);
  function flower(g,pos,m,size,angle){
    const q=new T.Group();g.add(q);q.position.set(...pos);q.scale.setScalar(size);
    q.rotation.set(-.36,angle,.32*angle);
    for(let i=0;i<6;i++){
      const t=Math.PI*i/3;
      ball(q,'Fluted petal',m,[Math.sin(t)*6,Math.cos(t)*6,0],[4.7,7.4,3],10).rotation.z=-t;
    }
    ball(q,'Pollen',pollen,[0,0,3],[4.8,4.8,3],10);
  }
  // A tied spray of individual blossoms with fine painted stems and leaves.
  const spray=[[-36,129,78],[-23,147,85],[-7,156,74],[10,166,79],[29,150,76],[35,130,84],
    [13,140,97],[-11,133,97],[5,119,90],[-31,159,63],[22,159,57]];
  spray.forEach((v,i)=>{
    v=[v[0]*.84,v[1],v[2]+14];
    const [x,y,z]=v,k=(i%5)-2;
    stroke(b,'Flower stem',leaf,[[k*3,58,46+k*2],[k,86,59],[x*.62,y-20,z-4],v],1.3);
    const m=i%2?leaf:light;
    ball(b,'Leaf',m,[x*.74+k*4,y-15,z-7],[5.5,15,4],12).rotation.z=-.48*k;
    flower(b,v,[pink,china,coral,pink,china][i%5],.83+(i%3)*.16,k*.47);
  });
  for(let j=0;j<6;j++){
    const x=-95+j*37;
    ball(a,'Leaf at base',leaf,[x,35,49],[14,5,7],12).rotation.z=.28;
    flower(a,[x+9,38,54],j%2?coral:china,.63,j*.24-.6);
  }
}

export function makeCrystalBowl({T,mesh,box,cylinder,material,line,lathe,brass,ivory},p){
  const a=new T.Group();p.add(a);a.scale.setScalar(.001);
  const crystal=(n,c,opacity)=>material(n,c,{roughness:.085,metalness:.19,flatShading:true,
    transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  const glass=crystal('Cut lead crystal',0xd7e8e7,.32),rim=crystal('Crystal rim',0xeaf5f3,.65),
    bevel=crystal('Crystal flutes',0x8da6aa,.47),shine=crystal('Wheel cut facets',0xfff7e5,.61);
  const vessel=new T.Group();vessel.position.set(0,0,25);a.add(vessel);
  // Alternate the facet direction with each row, closing the bowl on the inside.
  const rows=[[0,7,0],[65,7,0],[81,17,.5],[95,35,0],[104,56,.5],[109,77,0],
    [108,86,0],[101,86,0],[100,76,0],[95,55,.5],[83,35,0],[63,17,0],[0,17,0]];
  const strips=[[],[],[]],n=32;
  function pt(j,i){
    const [r,h,offset]=rows[j],t=(i+offset)*2*Math.PI/n;
    return [r*Math.cos(t),h,r*Math.sin(t)];
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
    const l=pt(j,i),r=pt(j,i+1),s=pt(j+1,i),t=pt(j+1,i+1);
    const band=j>0&&j<5;
    if(j%2){
      strips[band&&i%2?1:0].push(...l,...t,...r);
      strips[band&&i%2===0?2:0].push(...l,...s,...t);
    }else{
      strips[band&&i%2?2:0].push(...l,...s,...r);
      strips[band&&i%2===0?1:0].push(...s,...t,...r);
    }
  }
  strips.forEach((pts,i)=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
    mesh(vessel,'Staggered diamond cuts',g,[glass,bevel,shine][i]).castShadow=false;
  });
  lathe(vessel,'Crystal foot',rim,0,0,0,[[0,0],[63,0],[68,3],[66,8],[0,9]],32).castShadow=false;
  lathe(vessel,'Rolled rim',rim,0,0,0,[[108,79],[111,83],[110,87],[106,89],[102,88],[100,84],[100,80]],48).castShadow=false;
  const cedar=material('Incense sandalwood',0x765237),vermilion=material('Vermilion incense sleeve',0x973634);
  box(a,'Incense box',277,24,42,0,12,-113,vermilion);
  box(a,'Incense box lid',280,7,44,0,25,-113,vermilion);
  for(const s of [-1,1])box(a,'Gold sleeve strip',6,30,45,s*110,15,-113,brass);
  box(a,'Label',74,1,24,0,29,-113,ivory);
  const mix=[0x714335,0xb1805d,0x956447,0xb89763,0x994c39].map(c=>material('Dried incense',c));
  for(let i=0;i<51;i++){
    const t=i*2.39996,r=9.7*Math.sqrt(i),y=24+(i%4)*4;
    const q=mesh(vessel,'Dried incense',new T.IcosahedronGeometry(1,0),mix[i%5],r*Math.cos(t),y,r*Math.sin(t));
    q.scale.set(14,7,11);q.rotation.set(t,t/2,t/3);
  }
  for(let i=0;i<3;i++){
    const z=-34+i*13;
    line(vessel,'Incense stick',i===1?mix[4]:cedar,[[-119,91,z],[1,91,z+18],[104,91,z+35]],2.1,5);
    line(vessel,'Bare end',mix[3],[[104,91,z+35],[119,91,z+37],[146,91,z+41]],1.45,4);
  }
}
