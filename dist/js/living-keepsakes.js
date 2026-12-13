// Miniatures in the family video. The folds, faces and glazes are estimates.
export function buildCarriage(w,place){
  const {part,group,pi,material,ball,rod,ring,lathe,tube,pad,box,gold,pearl}=w;
  const p=part('carriage','Family with horse and carriage',place,[455,223,272],'0184',{supportId:'living-buffet'});
  const glaze=(label,color)=>material('Carriage '+label,color,{roughness:.34});
  const clay=glaze('terracotta',0x9f5d40),claret=glaze('claret',0x8c3941),umber=glaze('umber',0x543329),
    indigo=glaze('trousers',0x435363),willow=glaze('meadow',0x83865c),wheat=glaze('straw',0xd6ac64),
    linen=glaze('warm linen',0xe9d9bd),skin=glaze('blush',0xe4b58e),sage=glaze('sage',0x587268),ink=glaze('eyes',0x32251e);
  function dot(g,m,x,y,z,r,h=r,d=r){return ball(g,'Enamel detail',m,x,y,z,r,h,d,9);}
  const plinth=lathe(p,'Glazed plinth',linen,0,0,0,[[0,0],[211,0],[223,4],[225,10],[217,14],[201,20],[0,20]],48);
  plinth.scale.z=.488;
  ring(p,'Gold base line',gold,0,6,0,224,1.6,48).rotation.x=pi/2;
  p.children.at(-1).scale.y=.488;
  ball(p,'Grassy mound',willow,0,19,0,204,9,97,28);
  // Wagon, two wheels, side rails and cargo.
  const cart=group(p,92,0,-21);
  for(const s of [-1,1]){
    const z=s*67;
    ring(cart,'Wooden rim',clay,0,84,z,59,5,36);
    ring(cart,'Iron tire',umber,0,84,z,64,2,36);
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      rod(cart,'Spoke',wheat,[0,84,z],[58*Math.sin(a),84+58*Math.cos(a),z],2.5,2,7);
    }
    rod(cart,'Hub',clay,[0,84,z-9],[0,84,z+9],10);
    dot(cart,gold,0,84,z+s*10,5);
    for(const x of [-58,0,63])rod(cart,'Stake',clay,[x,91,s*43],[x,146,s*52],3.4);
    for(const y of [102,118,135])box(cart,'Side plank',143,12,5,1,y,s*(44+(y-92)*.17),wheat);
    rod(cart,'Shaft',clay,[-41,95,s*44],[-246,94,s*34],4,3);
  }
  box(cart,'Cart floor',148,10,90,0,91,0,umber);
  box(cart,'Tailboard',8,48,92,70,118,0,clay);
  for(let i=0;i<3;i++){
    const x=7+i*20,z=(i-1)*22;
    dot(cart,wheat,x,143,z,25,22,23);
    for(let j=0;j<7;j++)dot(cart,j%2?claret:clay,x+15*Math.cos(j*2),164+j%3*4,z+14*Math.sin(j*2),6.2);
  }
  // A grazing horse, head lowered to the left.
  const horse=group(p,-101,0,-18);
  ball(horse,'Horse body',linen,0,108,0,72,33,30,22);
  ball(horse,'Croup',linen,40,107,0,30,36,32,18);
  ball(horse,'Shoulder',linen,-43,107,0,26,31,29,18);
  for(const s of [-1,1])for(const j of [-1,1]){
    const x=45*j,z=s*18,t=x+7*s+6*j;
    rod(horse,'Horse leg',linen,[x,105,z],[t,63,z],12,5);
    dot(horse,linen,t,62,z,6.5);
    rod(horse,'Fetlock',pearl,[t,64,z],[t-6,33,z],5,4);
    dot(horse,umber,t-8,29,z,8,6,6);
  }
  ball(horse,'Lowered neck',linen,-68,96,0,21,49,21).rotation.z=-.64;
  ball(horse,'Head',linen,-94,63,0,18,30,15).rotation.z=.15;
  dot(horse,clay,-91,38,2,13,10,13);
  for(let s of [-1,1]){
    dot(horse,ink,-98,68,s*13,2.5);
    rod(horse,'Ear',linen,[-98,84,s*5],[-111,96,s*10],5,1);
    tube(horse,'Bridle',claret,[[-95,47,s*12],[-92,68,s*15],[-76,90,s*19],[-32,115,s*32],[54,102,s*32]],2.1);
  }
  for(let i=-2;i<=2;i++){
    tube(horse,'Mane',i%2?clay:umber,[[-31,134,i*3],[-64,133,i*6],[-95,100,i*5],[-105,80,i*3]],4,11);
    tube(horse,'Horse tail',umber,[[50,130,i*3],[74,111,i*4],[75,72,i*4],[83,38,i*5]],4,10);
  }
  ring(horse,'Harness',claret,-29,107,0,33,4).rotation.y=pi/2;
  function head(g,x,y,z,hat,k=1){
    const h=group(g,x,y,z);h.scale.setScalar(k);
    ball(h,'Face',skin,0,0,0,15,19,15);
    ball(h,'Hair',umber,0,6,-4,16,16,15);
    for(const s of [-1,1]){
      dot(h,ink,5*s,1,14.5,1.1,1.4,1.1);dot(h,skin,15*s,-2,1,2,4,2);
      dot(h,umber,s*13,7,6,3,7,4);
    }
    dot(h,skin,0,-2,15,2.2,3,2.2);
    tube(h,'Smile',claret,[[-4,-7,14],[0,-8,14],[4,-7,14]],.7,5);
    if(hat){
      const cap=lathe(h,'Brimmed hat',hat,0,0,0,[[0,12],[26,12],[27,14],[17,16],[15,28],[9,30],[0,30]],19);
      cap.rotation.z=.15;
      ring(h,'Hat band',claret,-2,18,0,16,1.7).rotation.x=pi/2;
    }
  }
  function arm(g,m,a,b,c){
    rod(g,'Sleeve',m,a,b,9,7);dot(g,m,...b,7.3);
    rod(g,'Cuff',m,b,c,7,5);dot(g,skin,...c,6,7,5);
  }
  const mother=group(p,-5,23,63);mother.rotation.y=.58;
  lathe(mother,'Pleated skirt',claret,0,0,0,[[0,0],[33,0],[34,17],[26,69],[17,92],[0,92]],22);
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    rod(mother,'Skirt folds',clay,[Math.cos(a)*31,5,Math.sin(a)*31],[Math.cos(a)*19,86,Math.sin(a)*19],2.5,1.1,6);
  }
  pad(mother,'Apron',linen,0,45,25,35,81,7,3,3).rotation.x=-.16;
  ball(mother,'Bodice',sage,0,114,0,22,34,15);
  ball(mother,'Bow',linen,0,140,10,15,6,7);
  dot(mother,skin,0,149,0,9,10,9);
  for(const s of [-1,1]){
    arm(mother,linen,[s*18,131,0],[s*23,108,9],[s*7,96,23]);
    for(let j=0;j<5;j++)dot(mother,linen,s*17,158+j*5,0,5.8);
  }
  head(mother,0,165,0,null);dot(mother,linen,0,177,-7,19,17,18);
  const father=group(p,118,19,63);father.rotation.y=-.78;
  for(const s of [-1,1]){
    dot(father,umber,11*s,7,4,10,8,15);
    rod(father,'Trouser leg',indigo,[s*12,11,0],[s*13,104,0],9,13);
    arm(father,linen,[s*20,156,1],[s*26,128,12],[s*13,135,40]);
  }
  pad(father,'Trousers',indigo,0,102,0,49,28,31,11);
  ball(father,'Shirt',linen,0,134,0,26,40,16);
  for(const s of [-1,1])tube(father,'Braces',umber,[[s*14,108,13],[s*14,136,14],[s*14,161,9],[s*14,164,-7],[s*8,107,-14]],2.7,10);
  dot(father,skin,0,170,0,9,11,9);head(father,0,187,1,wheat);
  const child=group(p,54,141,-19);child.rotation.y=-.48;
  ball(child,'Son in cart',claret,0,24,0,18,28,13);
  head(child,0,64,0,wheat,.86);
  for(const s of [-1,1])arm(child,claret,[s*12,40,0],[s*16,19,13],[s*16,11,39]);
  for(let i=0;i<18;i++){
    const a=i*pi/9;
    dot(p,sage,184*Math.cos(a),24,84*Math.sin(a),9,5,6);
    if(i%3===0)dot(p,claret,184*Math.cos(a),28,84*Math.sin(a),4.5);
  }
}

export function buildBird(w,place){
  const {part,T,pi,mesh,ball,pearl,tube,rod,material,group}=w;
  const p=part('hatchling','Painted bird emerging from an egg',place,[213,146,193],'0185',{supportId:'living-round-cabinet',roomId:'dining'});
  const ivory=material('Eggshell glaze',0xf0e4c3,{roughness:.27,side:T.DoubleSide});
  const robin=material('Bird breast',0xb86539,{roughness:.31}),feather=material('Slate blue feathers',0x437080,{roughness:.29}),
    down=material('Blue green feathers',0x72a59e,{roughness:.31}),dark=material('Bird markings',0x24373c),beak=material('Honey beak',0xd0993f);
  const positions=[],faces=[],steps=48,rim=[];
  // The surviving back of the egg rises on the right, with a broken lip in front.
  for(let j=0;j<=12;j++)for(let i=0;i<=steps;i++){
    const a=i*2*pi/steps;
    const edge=1.69+.53*Math.cos(a)-.28*Math.sin(a)+(i%2 ? .073 : -.061)+.047*Math.sin(7*a);
    const b=.36+(edge-.36)*j/12;
    const xyz=[10+70*Math.cos(a)*Math.sin(b),82-87*Math.cos(b),63*Math.sin(a)*Math.sin(b)];
    if(j===12)rim.push(xyz);
    positions.push(...xyz);
    const k=j*(steps+1)+i;if(i<steps&&j<12)faces.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2);
  }
  const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(positions,3));shell.setIndex(faces);shell.computeVertexNormals();
  mesh(p,'Open eggshell',shell,ivory);ball(p,'Flat foot',ivory,10,2,0,26,2,24);
  tube(p,'Broken rim',pearl,rim,1.65,120,true,6);
  const g=group(p,-1,0,0);g.rotation.y=.19;
  ball(g,'Body',robin,-16,94,0,56,36,34,22).rotation.z=-.24;
  ball(g,'Throat',pearl,-57,120,0,28,40,26,20).rotation.z=.34;
  ball(g,'Head',feather,-70,152,0,29,27,26,20);
  rod(g,'Bill',beak,[-93,151,1],[-116,147,4],7,.5);
  for(const s of [-1,1]){
    ball(g,'Pale cheek',pearl,-73,148,22*s,17,15,6);
    tube(g,'Eye stripe',dark,[[-96,155,10*s],[-80,158,24*s],[-63,161,26*s],[-49,150,17*s]],3.1);
    ball(g,'Bead eye',dark,-81,157,s*26,4.7,4.7,3.1);
    ball(g,'Catchlight',pearl,-82,159,s*29,1,1,1,8);
    ball(g,'Wing',down,1,113,23*s,37,23,12,20).rotation.z=.18;
    for(let i=0;i<5;i++)ball(g,'Layered wing feather',i%2?down:feather,6+i*3,103+i*5,s*(34-Math.abs(i-2)),24-i,4,3,12).rotation.z=.34;
  }
  for(let i=-1;i<=1;i++)ball(g,'Tail feather',feather,34,116,i*8,30,5,6).rotation.z=.67;
}

export function buildCrystal(w,place){
  const {part,lathe,ball,material,at,T,ring}=w;
  const glass=material('Faceted table crystal',0xc4dcdf,{flatShading:true,metalness:.16,roughness:.09,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide});
  const clear=material('Glass lip',0xf3f8ff,{metalness:.2,roughness:.13,transparent:true,opacity:.67,depthWrite:false});
  for(const [name,x,z,k] of [['decanter',-481,-19,0],['goblet',-352,82,1],['bowl',467,110,2]]){
    const p=part('crystal-'+name,'Crystal '+name,at(place,x,z,904),[k===2?154:130,k===2?154:124,[288,153,84][k]],'0181',{supportId:'living-buffet'});
    const profile=[[[0,0],[44,0],[55,11],[59,104],[53,136],[24,168],[18,197],[23,209],[21,215],[14,214],[11,185]],
      [[0,0],[39,0],[40,4],[8,10],[5,67],[26,81],[40,112],[44,150],[40,149],[35,109],[0,81]],
      [[0,0],[42,0],[46,11],[68,42],[75,81],[70,80],[63,43],[42,17],[0,15]]][k];
    lathe(p,'Cut glass',glass,0,0,0,profile,14).castShadow=false;
    ring(p,'Crystal rim',clear,0,[212,150,81][k],0,[21,44,75][k],2).rotation.x=Math.PI/2;
    if(!k){
      ball(p,'Stopper',clear,0,252,0,34,36,34,10);
      lathe(p,'Plug',glass,0,0,0,[[14,192],[14,231]],10);
    }
  }
}
