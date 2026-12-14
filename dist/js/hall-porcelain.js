// Tabletop porcelain is modeled in millimetres. The centaur follows the
// clearer IMG_0287 reference; its reverse side remains reconstructed.
export function makeCentaur({T,mesh,box,line,ellipse,material,brass},p){
  const glaze=(n,c,r=.20)=>material('Centaur porcelain '+n,c,{roughness:r,wood:false});
  const china=glaze('warm glazed white',0xf6f3e9),skin=glaze('white figure glaze',0xf9f6ef),
    chestnut=glaze('chestnut overglaze',0x9e663d),ochre=glaze('soft ochre overglaze',0xbd9563),
    hair=glaze('dark brown curls',0x484039),childHair=glaze('golden brown child curls',0xa88a55),
    dark=glaze('fine painted facial details',0x4b443a),rose=glaze('soft rose lips',0xc9928b),
    gold=material('Centaur fine gold decoration',0xb6a16b,{metalness:.38,roughness:.26,wood:false}),
    leaf=glaze('soft green vine leaves',0x7c9c55),leafLight=glaze('pale green leaf edges',0xc4d09b),
    purple=glaze('purple grape glaze',0x805184),purpleLight=glaze('lighter grape glaze',0xa075a1),
    blue=glaze('painted blue floral decoration',0x4b609a),yellow=glaze('flower centers',0xc4a94d),
    fruitGreen=glaze('pale green fruit',0xb8c57a),fruitBrown=glaze('russet fruit',0xa9694b);
  const a=new T.Group();a.name='Kneeling centaur, companion and fruit basket';p.add(a);a.scale.setScalar(.001);
  const ball=(g,n,m,pos,r,k=16)=>ellipse(g,n,m,...pos,...r,k);
  const stroke=(g,n,m,pts,r,k=8)=>line(g,n,m,pts,r,k);
  const paintDot=(g,n,m,pos,r)=>{const q=mesh(g,n,new T.CircleGeometry(1,10),m,...pos);q.scale.set(r[0],r[1],1);return q;};
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  function limb(g,n,m,from,to,r,t=r){
    const v=new T.Vector3(...to).sub(new T.Vector3(...from)),mid=new T.Vector3(...from).lerp(new T.Vector3(...to),.5);
    const q=mesh(g,n,new T.CylinderGeometry(t,r,v.length(),12),m,...mid.toArray());q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return q;
  }
  function plinth(n,w,d,y,h){
    const s=new T.Shape(),x=w/2-.65,z=d/2-.65,r=3;
    s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);
    s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
    const geo=new T.ExtrudeGeometry(s,{depth:h-1.3,bevelSize:.65,bevelThickness:.65,bevelSegments:1,curveSegments:5});
    geo.rotateX(-Math.PI/2);mesh(a,n,geo,china,-5,y+.65,0);
  }
  plinth('Rectangular cream porcelain plinth',243,140,0,18);
  plinth('Raised cream porcelain base lip',236,134,18,8);
  const gilt=(name,w,h,x,y,z,yaw=0)=>{const q=mesh(a,name,new T.PlaneGeometry(w,h),gold,x,y,z);q.rotation.y=yaw;};
  for(const side of [-1,1]){
    for(let x=-121;x<=111;x+=3.3)gilt('Fine vertical gilt plinth line',.55,11.8,x,10.1,side*70.12,side<0?Math.PI:0);
    for(let x=-119;x<=109;x+=8.2)gilt('Small gold block along lower plinth border',5.6,2.6,x,3.4,side*70.15,side<0?Math.PI:0);
    for(let z=-65;z<=65;z+=3.3)gilt('Fine gilt line around plinth side',.55,11.8,-5+side*121.62,10.1,z,side*Math.PI/2);
    gilt('Narrow gilt lower border',239,.65,-5,1.8,side*70.15,side<0?Math.PI:0);
  }
  ball(a,'White sculpted bank above plinth',china,[-5,28,0],[111,12,61],24);

  // Paint patches are curved films attached to the porcelain surfaces, not
  // brown replacement body parts or scattered raised colored balls.
  function paint(target,n,mat,phi,theta,u,v,rings=3,sides=20){
    const vertices=[],indices=[],point=(r,t)=>{
      const edge=1+.075*Math.sin(t*5+.6)+.045*Math.cos(t*3);
      const ph=phi+r*Math.cos(t)*u*edge,th=theta+r*Math.sin(t)*v*edge;
      return [1.006*Math.sin(th)*Math.cos(ph),1.006*Math.cos(th),1.006*Math.sin(th)*Math.sin(ph)];
    };
    vertices.push(...point(0,0));
    for(let j=1;j<=rings;j++)for(let i=0;i<sides;i++)vertices.push(...point(j/rings,2*Math.PI*i/sides));
    for(let i=0;i<sides;i++)indices.push(0,1+i,1+(i+1)%sides);
    for(let j=1;j<rings;j++)for(let i=0;i<sides;i++){
      const a=1+(j-1)*sides+i,b=1+j*sides+i,c=1+j*sides+(i+1)%sides,d=1+(j-1)*sides+(i+1)%sides;indices.push(a,b,c,a,c,d);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
    mesh(target,n,geo,mat);
  }
  const barrel=ball(a,'Cream-white horse barrel',china,[-20,90,0],[76,39,36],28);barrel.rotation.z=.12;
  const rump=ball(a,'Rounded white horse hindquarters',china,[-69,86,-1],[38,40,38],26);
  const withers=ball(a,'White horse withers and rising chest',china,[35,111,0],[31,43,31],26);
  paint(rump,'Large chestnut patch on rounded croup',chestnut,1.85,1.28,.88,.83);
  paint(barrel,'Chestnut patch across upper flank',chestnut,1.05,1.02,.54,.72);
  paint(barrel,'Warm ochre edge of flank patch',ochre,1.91,1.10,.28,.42,2,16);
  paint(withers,'Chestnut overglaze at lower horse shoulder',ochre,1.62,1.83,.46,.57);
  for(let i=0;i<16;i++)paint(barrel,'Small chestnut dapples',i%3?ochre:chestnut,.73+(i%6)*.24,1.56+Math.floor(i/6)*.21,.025+(i%3)*.010,.035,1,8);
  for(const side of [-1,1]){
    const z=side*28;
    const haunch=ball(a,'Folded pale horse haunch',china,[-56,66,z],[32,25,13],20);haunch.rotation.z=-.40;
    if(side>0)paint(haunch,'Painted chestnut on folded haunch',ochre,1.6,.9,.60,.75,2,16);
    limb(a,'Folded hind hock',china,[-40,58,z],[-74,41,z],11,7);
    ball(a,'Rounded hind ankle',china,[-74,41,z],[7,7,7],12);
    limb(a,'White folded hind pastern',china,[-73,39,z],[-29,35,z+side*5],6.5,5.2);
    ball(a,'Pale porcelain hind hoof',china,[-23,35,z+side*5],[10,5,7],14);
    const front=side>0?99:82;
    ball(a,'Sculpted white shoulder',china,[39,88,z*.72],[19,26,13],20).rotation.z=.24;
    limb(a,'Bent white forearm',china,[42,77,z*.8],[front,57,z],11.5,8.0);
    ball(a,'Rounded bent foreknee',china,[front,57,z],[9,10,9],16);
    limb(a,'White folded foreleg',china,[front,54,z],[65,34,z+side*5],7.8,5.4);
    ball(a,'Cream porcelain front hoof',china,[60,33,z+side*5],[10,5,7],14);
    for(let i=0;i<4;i++)stroke(a,'Fine gilt fetlock curls',gold,[[61+i*2,38,z+side*5],[59+i*2,35,z+side*7],[62+i*2,32,z+side*7]],.45,5);
  }
  // A broad pale tail with separately modeled long waves drapes onto the base.
  ball(a,'Soft white mass of tail',china,[-112,58,2],[22,32,21],20).rotation.z=-.20;
  for(let i=0;i<13;i++){
    const z=(i-6)*3;
    stroke(a,'Long wavy cream porcelain tail',i%4===0?leafLight:china,[[-90,98,z*.55],[-111,88,z],[-120,63,z+3],[-116,43,z+10],[-131,31,z+16],[-119,25,z+25]],2.4+(i%3)*.35,13);
  }
  for(let i=0;i<7;i++)stroke(a,'Delicate golden tail striation',gold,[[-101,91,(i-3)*5],[-117,69,(i-3)*5+3],[-115,46,(i-3)*5+10],[-128,32,(i-3)*5+15]],.45,10);

  const adult=group(a,'White centaur upper figure',37,132,0);adult.rotation.y=.08;
  const torso=new T.LatheGeometry([[24,0],[25,12],[22,27],[21,40],[24,57],[28,72],[30,83],[24,91],[11,97],[9.5,108]].map(v=>new T.Vector2(...v)),24);
  mesh(adult,'Smooth tapered white porcelain torso',torso,skin).scale.z=.73;
  ball(adult,'White abdominal transition',skin,[0,35,12],[17,25,5.3],18);

  // The light floral drape is behind the companion and left shoulder.
  const clothVerts=[],clothIndices=[];
  const clothPath=[[-22,91,-5],[-29,74,3],[-30,47,11],[-34,20,14],[-42,1,20]];
  clothPath.forEach(([x,y,z],i)=>{for(const s of [-1,1])clothVerts.push(x+s*(10-i*.7),y,z+Math.sin(i*1.4+s)*3);if(i){const k=2*i;clothIndices.push(k-2,k-1,k+1,k-2,k+1,k);}});
  const clothGeo=new T.BufferGeometry();clothGeo.setAttribute('position',new T.Float32BufferAttribute(clothVerts,3));clothGeo.setIndex(clothIndices);clothGeo.computeVertexNormals();
  mesh(adult,'White draped cloth with painted flowers',clothGeo,material('Centaur white floral drape',0xf3f1e9,{roughness:.22,side:T.DoubleSide,wood:false}));
  for(let i=0;i<4;i++){
    const [x,y,z]=clothPath[i];
    for(let j=0;j<5;j++){const t=j*Math.PI*2/5;paintDot(adult,'Tiny blue flower on white drape',blue,[x+Math.cos(t)*2.3,y+Math.sin(t)*2.3,z+3.4],[1.4,1.5,.45],8);}
    paintDot(adult,'Gold center on draped flower',yellow,[x,y,z+3.9],[.9,.9,.4],8);
  }
  function curl(parent,mat,x,y,z,size=1){
    stroke(parent,'Modeled porcelain ringlet',mat,[[x-3*size,y,z],[x-5*size,y+4*size,z+size],[x,y+7*size,z+2*size],[x+4*size,y+3*size,z+3*size],[x+size,y+size,z+4*size],[x-size,y+3*size,z+4*size]],1.8*size,8);
  }
  function face(parent,child=false){
    const s=child?.56:1;
    ball(parent,'White porcelain face',skin,[0,0,0],[22*s,27*s,20.5*s],24);
    ball(parent,'Soft white chin',skin,[0,-13*s,4*s],[17*s,13*s,15*s],18);
    ball(parent,'Sculpted curled hair cap',child?childHair:hair,[0,12*s,-6*s],[25*s,21*s,22*s],20);
    for(let i=0;i<9;i++)curl(parent,child?childHair:hair,(i-4)*5.0*s,(15+4*Math.sin(i*.75))*s,(14+2*Math.cos(i*.8))*s,s);
    for(const side of [-1,1]){
      ball(parent,'Porcelain ear',skin,[side*21*s,-1*s,0],[3.5*s,6*s,3.6*s],12);
      for(let j=0;j<3;j++)curl(parent,child?childHair:hair,side*(22-j*.5)*s,(10-j*7)*s,(1-j*4)*s,s*.8);
      stroke(parent,'Fine painted eyebrow',dark,[[side*5*s,6*s,19.5*s],[side*10*s,7*s,18.3*s],[side*15*s,5.8*s,15.6*s]],.55*s,5);
      stroke(parent,'Soft painted upper eyelid',dark,[[side*5*s,.5*s,20.4*s],[side*9*s,1.2*s,19.6*s],[side*13*s,.8*s,17.9*s]],.45*s,5);
      ball(parent,'Small painted porcelain eye',dark,[side*9*s,.4*s,20*s],[.9*s,1.2*s,.65*s],8);
    }
    ball(parent,'Small white nose bridge',skin,[0,-3*s,20.3*s],[2.8*s,5.4*s,3.3*s],14);
    ball(parent,'Rounded white nose tip',skin,[0,-5.5*s,22.5*s],[3.1*s,2.1*s,2.3*s],12);
    stroke(parent,'Subtle rose porcelain smile',rose,[[-4.3*s,-12*s,19.6*s],[0,-13*s,20.4*s],[4.3*s,-12*s,19.6*s]],.55*s,6);
  }
  const head=group(adult,'Dark-curled centaur head',0,120,4);head.rotation.set(-.06,-.18,-.08);face(head);

  function hand(parent,at,raised=false){
    const g=group(parent,raised?'Raised supporting hand':'Lowered hand beside companion',...at);
    g.rotation.z=raised?-.15:.20;
    ball(g,'White porcelain palm',skin,[0,0,0],[5.7,8.5,4.0],16);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*2.3;
      if(raised)stroke(g,'Raised hand individual finger',skin,[[x,4,0],[x-1,10,-2],[x-3,13,-5],[x-4,10,-7]],1.35,6);
      else stroke(g,'Relaxed individual finger',skin,[[x,-4,2],[x,-10,4],[x+1,-14,3]],1.3,5);
    }
    stroke(g,'Curved porcelain thumb',skin,[[4,1,1],[8,3,1],[8,7,-1]],1.8,6);
  }
  const raisedShoulder=[25,80,0],raisedElbow=[48,110,12],raisedWrist=[34,159,-6];
  ball(adult,'Raised-side white shoulder',skin,raisedShoulder,[10,12,10],18);
  limb(adult,'Upward white upper arm',skin,raisedShoulder,raisedElbow,9.8,7.6);
  ball(adult,'Bent raised elbow',skin,raisedElbow,[7.8,8.2,7.8],16);
  limb(adult,'Raised white forearm supporting basket',skin,raisedElbow,raisedWrist,7.5,4.9);hand(adult,raisedWrist,true);
  const lowShoulder=[-25,78,1],lowElbow=[-36,45,24],lowWrist=[-25,18,45];
  ball(adult,'Lowered-side white shoulder',skin,lowShoulder,[10,12,10],18);
  limb(adult,'Lowered white upper arm',skin,lowShoulder,lowElbow,9.6,7.1);
  ball(adult,'Lower white elbow',skin,lowElbow,[7,7.5,7],14);
  limb(adult,'Forearm beside small companion',skin,lowElbow,lowWrist,6.9,4.6);hand(adult,lowWrist);

  function leafShape(parent,x,y,z,scale=1,angle=0,mat=leaf){
    const s=new T.Shape();s.moveTo(0,-8);s.bezierCurveTo(-8,-5,-10,1,-4,4);s.quadraticCurveTo(-5,9,0,12);s.quadraticCurveTo(6,8,5,4);s.bezierCurveTo(11,1,8,-5,0,-8);
    const g=new T.ExtrudeGeometry(s,{depth:1.0,bevelEnabled:true,bevelSize:.5,bevelThickness:.4,bevelSegments:1,curveSegments:3});
    const q=mesh(parent,'Glazed modeled grape-vine leaf',g,mat,x,y,z);q.scale.setScalar(scale);q.rotation.z=angle;
    stroke(q,'Pale leaf vein',leafLight,[[0,-6,1.5],[0,2,1.7],[0,9,1.4]],.45,4);return q;
  }
  const child=group(a,'Small seated porcelain companion',-43,126,25);child.rotation.y=-.23;
  ball(child,'Small companion seated hips',skin,[0,0,0],[14,10,10],18);
  const smallTorso=new T.LatheGeometry([[10,0],[10.5,9],[8.5,20],[12,30],[10,35],[4.5,39]].map(v=>new T.Vector2(...v)),16);mesh(child,'Small companion tapered white torso',smallTorso,skin).scale.z=.70;
  const childHead=group(child,'Golden-curled companion head',0,47,1);childHead.rotation.set(-.03,-.55,.06);face(childHead,true);
  for(const side of [-1,1]){
    const shoulder=[side*10,31,0],elbow=[side*16,18,8],wrist=[side*14,5,14];
    limb(child,'Companion upper arm',skin,shoulder,elbow,4.5,3.4);ball(child,'Small companion elbow',skin,elbow,[3.5,3.5,3.5],12);limb(child,'Companion little forearm',skin,elbow,wrist,3.3,2.7);ball(child,'Companion tiny hand',skin,wrist,[3.4,4,3],12);
  }
  limb(child,'Companion outstretched thigh',skin,[-7,1,1],[-23,-11,17],6.7,4.8);
  ball(child,'Companion outward knee',skin,[-23,-11,17],[5.2,5.2,5.2],14);
  limb(child,'Companion extended lower leg',skin,[-23,-11,17],[-42,-17,22],4.4,2.7);
  ball(child,'Companion small outstretched foot',skin,[-46,-18,25],[7,3.3,4.3],14);
  limb(child,'Companion dangling thigh',skin,[7,1,3],[16,-11,17],6.7,4.7);
  ball(child,'Companion hanging knee',skin,[16,-11,17],[5,5,5],14);
  limb(child,'Companion dangling calf',skin,[16,-11,17],[17,-30,25],4.4,2.7);
  ball(child,'Companion dangling bare foot',skin,[18,-33,29],[4,3.5,7],14);
  leafShape(child,-9,54,11,.48,.50,leafLight);leafShape(child,-15,45,8,.44,-.65);leafShape(child,-11,38,10,.40,.3);

  function grapes(parent,label,x,y,z,scale=1){
    const g=group(parent,label,x,y,z);g.scale.setScalar(scale);
    const rows=[[0,3],[6,3],[12,2],[18,1]];
    rows.forEach(([yy,n],r)=>{for(let i=0;i<n;i++)ball(g,'Individual glazed purple grape',i%3?purple:purpleLight,[(i-(n-1)/2)*6,-yy,(r%2)*1.5],[3.7,4.3,3.8],10);});
    stroke(g,'Grape-cluster pale stem',leafLight,[[0,5,-1],[1,10,-1],[5,13,-2]],.85,6);return g;
  }
  grapes(a,'Purple bunch beside the companion',-2,150,43,1.10);
  grapes(a,'Dangling grape cluster on horse flank',-7,119,48,.90);
  grapes(a,'Small grape bunch by companion foot',-60,85,51,.65);
  for(const v of [[-11,155,42,.65,.7],[8,132,44,.65,-.3],[-15,112,47,.55,.8],[-60,96,48,.65,-.4]])leafShape(a,...v);
  stroke(a,'Curling pale green vine on flank',leafLight,[[-65,95,44],[-75,81,45],[-68,72,50],[-55,74,53],[-59,80,53]],1.5,12);

  const basket=group(a,'Overhead woven fruit basket',35,276,-13);
  const shell=new T.LatheGeometry([[0,0],[25,0],[27,4],[29,12],[35,31],[42,38],[44,42],[38,44],[32,35],[25,8],[0,8]].map(v=>new T.Vector2(...v)),26);
  mesh(basket,'Cream glazed woven basket form',shell,china);
  for(const sense of [-1,1])for(let i=0;i<12;i++){
    const pts=[];for(let j=0;j<=7;j++){const yy=4+j*4.6,r=27+(yy-4)*.43,t=i*Math.PI/6+sense*yy*.035;pts.push([(r+.65)*Math.cos(t),yy,(r+.65)*Math.sin(t)]);}
    stroke(basket,'Diagonal gold basket weave',gold,pts,.65,8);
  }
  for(const phase of [0,Math.PI]){
    const pts=[];for(let i=0;i<=80;i++){const t=i*Math.PI/40,w=phase+t*26;pts.push([(43+2.1*Math.cos(w))*Math.cos(t),41+2.1*Math.sin(w),(43+2.1*Math.cos(w))*Math.sin(t)]);}
    stroke(basket,'Twisted cream and gold basket rim',phase?gold:china,pts,1.7,80);
  }
  for(const [i,[x,y,z]]of [[-25,51,-6],[0,53,-17],[24,51,-5],[-17,49,18],[12,51,20]].entries()){
    const fruit=ball(basket,'Russet and cream glazed fruit',fruitBrown,[x,y,z],[12,14,12],16);
    paint(fruit,'Cream highlight on painted fruit',china,1.8,.65,.20,.55,2,12);
    stroke(basket,'Fruit stem',ochre,[[x,y+12,z],[x+1,y+15,z-1]],.9,4);
  }
  for(const [i,[x,y,z]]of [[-9,69,0],[8,69,0],[0,75,-2],[-2,65,12],[14,63,-10],[-17,62,-9]].entries()){
    ball(basket,'Pale green fruit at basket crown',fruitGreen,[x,y,z],[7.5,8,7.5],12);
    ball(basket,'Tiny fruit indentation',ochre,[x,y+7.8,z],[1.2,.4,1.2],8);
  }
  for(const [x,y,z,s]of [[-40,39,2,.88],[-26,38,34,.92],[13,37,39,.98],[39,39,12,.92]])grapes(basket,'Grape bunch hanging from basket rim',x,y,z,s);
  for(const v of [[-33,48,26,.65,.6],[-10,45,40,.67,-.6],[25,48,33,.72,.5],[40,48,2,.63,-.7],[-41,48,0,.60,.5],[2,50,38,.60,.2]])leafShape(basket,...v);

  // Sparse painted foliage and small blue-purple flowers decorate the white bank.
  for(let i=0;i<12;i++){
    const x=-89+i*15,z=47+(i%3)*4,y=34+(i%2)*2;
    stroke(a,'Fine green painted grass on white base',leaf,[[x,y-5,z],[x+2,y+1,z-1],[x+1,y+6,z-2]],.45,4);
    if(i%2===0){
      const q=group(a,'Small painted flower on base',x+4,y+1,z+1);q.rotation.x=-.35;
      for(let j=0;j<5;j++){const t=j*Math.PI*2/5;paintDot(q,'Small painted blue-purple petal',i%4?purple:blue,[Math.cos(t)*2.2,Math.sin(t)*2.2,0],[1.5,1.5,.45],8);}
      paintDot(q,'Small golden flower center',yellow,[0,0,.5],[.9,.9,.4],8);
    }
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
