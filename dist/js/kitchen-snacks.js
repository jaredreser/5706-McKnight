/* Small kitchen snacks, with original authored package artwork.
 * IMG_9955.jpeg establishes the cream/red/black Goldfish paper-bag treatment.
 * Animal-cracker and Nilla cartons are recognizable period-inspired designs,
 * not claims to reproduce an exact archival package or package size.
 */
const textureCaches=new WeakMap();
const fishPath=[
  ['M',-.34,.11],['L',-.58,.32],['Q',-.65,0,-.58,-.32],['L',-.34,-.11],
  ['C',-.19,-.35,.28,-.32,.46,-.12],['Q',.57,0,.46,.12],
  ['C',.28,.32,-.19,.35,-.34,.11],['Z'],
];
const elephantPath=[
  ['M',-.44,.18],['Q',-.30,.34,.06,.28],['Q',.18,.35,.31,.24],
  ['Q',.47,.20,.48,.04],['L',.49,-.19],['Q',.42,-.29,.34,-.21],
  ['L',.36,-.12],['L',.39,-.14],['L',.38,.01],['L',.27,-.05],
  ['L',.22,-.30],['L',.09,-.30],['L',.08,-.09],['L',-.13,-.09],
  ['L',-.18,-.30],['L',-.32,-.30],['L',-.35,-.04],['L',-.45,.05],
  ['L',-.53,-.05],['L',-.58,-.01],['L',-.54,.17],['Z'],
];
const lionPath=[
  ['M',-.42,.15],['Q',-.25,.27,.06,.20],['Q',.14,.37,.28,.36],
  ['Q',.46,.37,.48,.17],['Q',.55,.10,.45,.04],['L',.32,.01],
  ['L',.29,-.28],['L',.15,-.28],['L',.12,-.06],['L',-.15,-.07],
  ['L',-.19,-.28],['L',-.32,-.28],['L',-.35,-.02],['Q',-.45,.01,-.46,.08],
  ['Q',-.60,.24,-.55,.37],['L',-.49,.36],['Q',-.53,.23,-.42,.15],['Z'],
];
const camelPath=[
  ['M',-.48,.13],['Q',-.33,.44,-.16,.19],['Q',.01,.44,.15,.17],
  ['L',.25,.43],['Q',.29,.51,.43,.46],['L',.50,.42],['L',.48,.34],
  ['L',.36,.34],['L',.28,.06],['L',.22,-.30],['L',.12,-.30],
  ['L',.08,-.06],['L',-.18,-.06],['L',-.27,-.30],['L',-.38,-.30],
  ['L',-.33,-.02],['L',-.47,.04],['L',-.56,-.10],['L',-.60,-.07],['Z'],
];

function trace(target,commands,scale=1){
  const methods={M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'};
  for(const [command,...values] of commands)target[methods[command]](...values.map(value=>value*scale));
}
function canvasTexture(THREE,key,width,height,draw,{repeat=false}={}){
  if(typeof document==='undefined')return null;
  if(!textureCaches.has(THREE))textureCaches.set(THREE,new Map());
  const cache=textureCaches.get(THREE);if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d');if(!context)return null;
  draw(context,width,height);
  const texture=new THREE.CanvasTexture(canvas);texture.name=key;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  if(repeat)texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  cache.set(key,texture);return texture;
}
function paperGrain(ctx,w,h,color,seed=57){
  ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<1800;i++){
    ctx.fillStyle=i%3?'rgba(71,49,25,.035)':'rgba(255,255,247,.13)';
    ctx.fillRect(random()*w,random()*h,1+random()*1.5,1+random()*2);
  }
}
function print(ctx,text,x,y,maxWidth,size,font,color){
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${size}px ${font}`;
  const measure=ctx.measureText(text).width;if(measure>maxWidth)ctx.font=`${size*maxWidth/measure}px ${font}`;
  ctx.fillText(text,x,y);
}
function animalDrawing(ctx,path,x,y,size,fill,stroke=null){
  ctx.save();ctx.translate(x,y);ctx.scale(size,-size);ctx.beginPath();trace(ctx,path);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.018;ctx.stroke();}ctx.restore();
}
function drawWafer(ctx,x,y,r,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,.74);
  ctx.fillStyle='#b87630';ctx.beginPath();ctx.ellipse(0,r*.10,r,r,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e6bc68';ctx.beginPath();ctx.ellipse(0,0,r*.96,r*.94,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#cc963e';ctx.lineWidth=r*.06;ctx.stroke();
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++)if(col*col+row*row<10){
    ctx.fillStyle=(row+col)%2?'#c79545':'#bf8837';ctx.beginPath();ctx.arc(col*r*.21,row*r*.21,r*.027,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
function artwork(THREE){
  const goldfish=canvasTexture(THREE,'Authored cream Pepperidge Farm Goldfish Cheddar bag',384,640,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#f2e9ce',9955);
    const red='#963e2c',ink='#30251f';
    // A restrained farm vignette and serif type recall the photographed bag.
    ctx.strokeStyle=red;ctx.lineWidth=2;ctx.beginPath();ctx.rect(w*.40,h*.16,w*.20,h*.073);
    ctx.moveTo(w*.405,h*.187);ctx.lineTo(w*.455,h*.163);ctx.lineTo(w*.505,h*.187);ctx.lineTo(w*.505,h*.227);
    ctx.moveTo(w*.418,h*.18);ctx.lineTo(w*.418,h*.227);ctx.moveTo(w*.43,h*.227);ctx.lineTo(w*.43,h*.20);ctx.lineTo(w*.474,h*.20);ctx.lineTo(w*.474,h*.227);
    ctx.moveTo(w*.53,h*.225);ctx.lineTo(w*.53,h*.174);ctx.quadraticCurveTo(w*.55,h*.151,w*.57,h*.174);ctx.lineTo(w*.57,h*.225);ctx.stroke();
    print(ctx,'PEPPERIDGE',w*.5,h*.288,w*.79,31,'Georgia, "Times New Roman", serif',red);
    print(ctx,'FARM',w*.5,h*.336,w*.56,30,'Georgia, "Times New Roman", serif',red);
    print(ctx,'CHEDDAR',w*.5,h*.413,w*.75,26,'Georgia, "Times New Roman", serif',red);
    print(ctx,'Goldfish',w*.5,h*.505,w*.88,69,'Georgia, "Times New Roman", serif',ink);
    print(ctx,'CRACKERS',w*.5,h*.577,w*.7,18,'Georgia, "Times New Roman", serif',ink);
    animalDrawing(ctx,fishPath,w*.32,h*.70,w*.17,'#c77f25','#9a581f');
    animalDrawing(ctx,fishPath,w*.66,h*.735,w*.16,'#df9c32','#a86b26');
    animalDrawing(ctx,fishPath,w*.47,h*.824,w*.17,'#d28a2c','#a96826');
    ctx.strokeStyle=red;ctx.lineWidth=h*.018;
    for(const y of [.922,.968]){ctx.beginPath();ctx.moveTo(-w*.05,h*y);ctx.bezierCurveTo(w*.2,h*(y-.055),w*.65,h*(y+.055),w*1.05,h*(y-.01));ctx.stroke();}
  });
  const animal=canvasTexture(THREE,'Authored red cream circus animal cracker carton',512,384,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#b74732',1982);
    ctx.fillStyle='#f0dfb9';ctx.fillRect(w*.035,h*.045,w*.93,h*.91);
    ctx.fillStyle='#bb4934';ctx.fillRect(w*.055,h*.49,w*.89,h*.42);
    for(let i=0;i<10;i++){
      const x=w*(.055+i*.089);ctx.fillStyle=i%2?'#f3dfb3':'#b74732';ctx.beginPath();ctx.moveTo(x,h*.065);ctx.lineTo(x+w*.089,h*.065);ctx.lineTo(x+w*.0445,h*.19);ctx.closePath();ctx.fill();
    }
    print(ctx,'ANIMAL',w*.5,h*.285,w*.84,70,'Georgia, "Times New Roman", serif','#a72f27');
    print(ctx,'CRACKERS',w*.5,h*.42,w*.84,42,'Georgia, "Times New Roman", serif','#563528');
    animalDrawing(ctx,elephantPath,w*.23,h*.705,w*.19,'#ecd6a5','#6b402b');
    animalDrawing(ctx,lionPath,w*.5,h*.71,w*.18,'#f3ddb2','#6b402b');
    animalDrawing(ctx,camelPath,w*.78,h*.70,w*.19,'#efd8a7','#6b402b');
    ctx.fillStyle='#ecd8ae';for(const x of [.12,.37,.64,.90]){ctx.beginPath();ctx.arc(w*x,h*.55,2.4,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#e9d1a4';ctx.lineWidth=3;ctx.strokeRect(w*.063,h*.50,w*.874,h*.40);
  });
  const nilla=canvasTexture(THREE,'Authored yellow red Nilla Wafers carton',384,640,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#edc341',1967);
    ctx.fillStyle='#b82723';ctx.fillRect(0,0,w,h*.085);ctx.fillRect(0,h*.92,w,h*.08);
    print(ctx,'NILLA',w*.5,h*.265,w*.87,92,'Georgia, "Times New Roman", serif','#b52624');
    print(ctx,'WAFERS',w*.5,h*.415,w*.88,61,'Georgia, "Times New Roman", serif','#b52624');
    print(ctx,'VANILLA',w*.5,h*.515,w*.66,23,'Georgia, "Times New Roman", serif','#6c3e25');
    drawWafer(ctx,w*.36,h*.72,w*.235,-.16);drawWafer(ctx,w*.66,h*.69,w*.235,.16);drawWafer(ctx,w*.51,h*.80,w*.235,-.02);
    print(ctx,'NILLA WAFERS',w*.5,h*.959,w*.84,21,'Georgia, "Times New Roman", serif','#f6e7b9');
  });
  const crumb=canvasTexture(THREE,'Authored fine baked cracker grain',128,128,(ctx,w,h)=>{
    ctx.fillStyle='#f2e5c4';ctx.fillRect(0,0,w,h);let seed=5706;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<1600;i++){ctx.fillStyle=i%6?'rgba(125,86,33,.08)':'rgba(115,70,26,.23)';ctx.beginPath();ctx.arc(random()*w,random()*h,.3+random()*1.1,0,Math.PI*2);ctx.fill();}
  },{repeat:true});
  return {goldfish,animal,nilla,crumb};
}

export function addKitchenSnacks(THREE,kit,{x=-6.55,z=-12.175,top=.900,rimMaterial=null}={}){
  const maps=artwork(THREE);
  const material=(name,color,options={})=>kit.material(name,color,{roughness:.76,wood:false,...options});
  const paper=material('Snack package warm cream paper',0xeee4c9,{roughness:.92});
  const paperFold=material('Snack package folded paper edges',0xd4c5a4,{roughness:.92});
  const cartonRed=material('Animal cracker carton red paperboard',0xb74732);
  const cartonYellow=material('Nilla carton yellow paperboard',0xedc341);
  const printMat=(name,map,fallback)=>{
    const mat=material(name,map?0xffffff:fallback,{roughness:.81});
    if(map){mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;}return mat;
  };
  const goldfishPrint=printMat('Goldfish cream bag authored printing',maps.goldfish,0xeee4c9);
  const animalPrint=printMat('Animal crackers authored circus printing',maps.animal,0xb74732);
  const nillaPrint=printMat('Nilla Wafers authored yellow red printing',maps.nilla,0xedc341);
  const biscuit=(name,color)=>{const mat=material(name,color,{roughness:.94});if(maps.crumb){mat.map=maps.crumb;mat.needsUpdate=true;}return mat;};
  const gold=biscuit('Cheddar goldfish baked cracker surface',0xd89832),tan=biscuit('Animal cracker baked biscuit surface',0xd6ae70),wafer=biscuit('Nilla wafer golden baked surface',0xe2ba74);
  const bakedMark=material('Small baked biscuit dimples',0xa77a42,{roughness:1});
  const plateMaterial=material('Kitchen snack plate warm ivory glaze',0xe8e1ce,{roughness:.28});
  const rim=rimMaterial||material('Kitchen snack plate narrow blue rim',0x26485c,{roughness:.28});
  const B=(parent,name,w,h,d,px,py,pz,mat)=>kit.box(parent,name,w,h,d,px,py,pz,mat);
  const M=(parent,name,geometry,mat,px=0,py=0,pz=0)=>kit.mesh(parent,name,geometry,mat,px,py,pz);
  const definitions=[];
  function item(def){
    const complete={roomId:'kitchen',bottom:top,category:'detail',symbol:'snack',collide:false,eras:[1982,1986],supportId:'kitchen-buffet',...def};
    definitions.push({id:complete.id,x:complete.x,z:complete.z,width:complete.width,depth:complete.depth,height:complete.height,bottom:complete.bottom,yaw:complete.yaw||0});
    return kit.item(complete);
  }
  function artworkFace(parent,name,w,h,d,mat,back=false){
    const face=M(parent,name,new THREE.PlaneGeometry(w-.0012,h-.0012),mat,0,h/2,(back?-1:1)*(d/2+.00035));
    if(back)face.rotation.y=Math.PI;return face;
  }
  function carton(parent,w,h,d,body,label,name){
    B(parent,`${name} folded carton body`,w,h,d,0,h/2,0,body);
    artworkFace(parent,`${name} front printed panel`,w,h,d,label);artworkFace(parent,`${name} back printed panel`,w,h,d,label,true);
    B(parent,`${name} top fold seam`,w-.006,.0007,.001,0,h+.00035,0,paperFold);
    for(const side of [-1,1])B(parent,`${name} fine vertical folded edge`,.0012,h-.003,.0012,side*(w/2-.0006),h/2,d/2+.0002,body);
  }

  const bag=item({id:'kitchen-goldfish-bag',name:'Cream Pepperidge Farm Goldfish Cheddar bag',x:x-.47,z:z-.065,width:.174,depth:.104,height:.272,yaw:.055,
    notes:'Original cream/red/black paper-bag artwork follows the bag visible in IMG_9955.jpeg. Dimensions and buffet placement are estimates; no modern mascot is used.'});
  // The printed front follows a gently full paper bag, with pinched upper
  // gussets, a flat bottom, and a folded paper seam rather than a rigid box.
  const rows=14,columns=16,bagHeight=.254;
  function bagWidth(t){return .147+.015*Math.sin(Math.PI*t)-.021*Math.pow(t,5);}
  function bagDepth(t){return .067+.022*Math.sin(Math.PI*t)-.040*Math.pow(t,5);}
  function facePoint(u,t,front){
    const px=(u-.5)*bagWidth(t),edge=Math.abs(u-.5)*2;
    const crease=Math.sin(t*28+u*12)*.0012*Math.pow(edge,3)*(t>.07?1:0);
    const pz=(front?1:-1)*(bagDepth(t)/2+.0032*(1-edge*edge)*Math.sin(Math.PI*t)+crease);
    return[px,t*bagHeight,pz];
  }
  for(const front of [true,false]){
    const positions=[],uv=[],indices=[];
    for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
      const u=col/columns,t=row/rows;positions.push(...facePoint(u,t,front));uv.push(u,t);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const a=row*(columns+1)+col,b=a+columns+1;
      if(front)indices.push(a,a+1,b,a+1,b+1,b);else indices.push(a,b,a+1,a+1,b,b+1);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
    M(bag,front?'Goldfish softly folded printed paper front':'Goldfish cream paper back',geometry,front?goldfishPrint:paper);
  }
  for(const side of [0,1]){
    const positions=[],indices=[];
    for(let row=0;row<=rows;row++){const t=row/rows;positions.push(...facePoint(side,t,false),...facePoint(side,t,true));}
    for(let row=0;row<rows;row++){const a=row*2;if(side)indices.push(a,a+1,a+2,a+1,a+3,a+2);else indices.push(a,a+2,a+1,a+1,a+2,a+3);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    M(bag,'Goldfish folded side paper gusset',geometry,paper);
  }
  B(bag,'Goldfish flat folded bag bottom',.145,.001,.065,0,.0005,0,paperFold);
  const seam=B(bag,'Goldfish folded top paper seam',.128,.014,.017,0,.260,0,paper);seam.rotation.z=-.018;
  B(bag,'Goldfish top fold crease',.122,.0015,.0015,0,.258,.009,paperFold);
  for(const side of [-1,1])for(const y of [.015,.026])B(bag,'Goldfish side red printed base band',.001,.004,.063,side*.073,y,0,cartonRed);

  const animal=item({id:'kitchen-animal-cracker-carton',name:'Red and cream animal-cracker carton',x:x-.02,z:z-.075,width:.173,depth:.067,height:.154,yaw:-.04,
    notes:'Generic authored circus-themed animal-cracker carton with elephant, lion and camel illustrations. Brand, exact package art, dimensions and placement are inferred.'});
  carton(animal,.165,.108,.060,cartonRed,animalPrint,'Animal cracker');
  const handle=new THREE.CatmullRomCurve3([new THREE.Vector3(-.047,.109,0),new THREE.Vector3(-.043,.139,0),new THREE.Vector3(0,.150,0),new THREE.Vector3(.043,.139,0),new THREE.Vector3(.047,.109,0)]);
  M(animal,'Animal cracker carton pale carry cord',new THREE.TubeGeometry(handle,24,.0017,5,false),paper);
  for(const side of [-1,1])B(animal,'Animal carton handle attachment tab',.012,.008,.005,side*.047,.108,0,paper);

  const nilla=item({id:'kitchen-nilla-wafers-box',name:'Yellow and red Nilla Wafers box',x:x+.42,z:z-.065,width:.158,depth:.080,height:.239,yaw:-.065,
    notes:'Original yellow/red NILLA WAFERS artwork with round wafer illustrations. Recognizable period-inspired treatment, not an exact archival carton; size and buffet placement are estimates.'});
  carton(nilla,.152,.235,.074,cartonYellow,nillaPrint,'Nilla Wafer');

  const plate=item({id:'kitchen-snack-plate',name:'Small plate of Goldfish, animal crackers and Nilla wafers',x:x-.02,z:z+.140,width:.226,depth:.226,height:.054,
    notes:'A 22 cm ivory dessert plate holds individually modeled fish-shaped cheddar crackers, elephant/lion/camel animal crackers, and round domed vanilla wafers. Contents and arrangement are inferred.'});
  const plateProfile=[[0,.004],[.086,.004],[.095,.006],[.105,.016],[.110,.018],[.112,.014],[.109,.009],[.096,.001],[.080,0],[0,0]].map(([r,y])=>new THREE.Vector2(r,y));
  M(plate,'Small shallow glazed snack plate',new THREE.LatheGeometry(plateProfile,48),plateMaterial);
  const rimRing=M(plate,'Narrow navy snack plate rim',new THREE.TorusGeometry(.108,.0012,5,48),rim,0,.0178,0);rimRing.rotation.x=Math.PI/2;
  function cracker(path,length,thickness,material,name,px,pz,yaw,y=.004){
    const shape=new THREE.Shape();trace(shape,path,length/1.15);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSize:.00065,bevelThickness:.00055,bevelSegments:1,curveSegments:3,steps:1});
    const positions=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<positions.count;i++)uv.setXY(i,positions.getX(i)/.025,positions.getY(i)/.025);
    geometry.rotateX(-Math.PI/2);
    const object=M(plate,name,geometry,material,px,y+.00055,pz);object.rotation.y=yaw;return object;
  }
  for(const [px,pz,yaw,y] of [[-.061,-.037,.4,.004],[-.037,-.047,-.4,.004],[-.014,-.045,.2,.004],[-.050,-.017,1.1,.004],[-.025,-.021,-1.0,.004],[-.055,.003,-.2,.004],[-.018,.001,.75,.004]]){
    const fish=cracker(fishPath,.024,.0036,gold,'Tiny baked fish-shaped cheddar cracker',px,pz,yaw,y);
    const eye=M(fish,'Fish cracker small baked eye dimple',new THREE.CircleGeometry(.0007,8),bakedMark,.0066,.00425,-.0020);eye.rotation.x=-Math.PI/2;
  }
  for(const [path,px,pz,yaw,name] of [[elephantPath,.024,-.041,-.4,'Elephant-shaped animal cracker'],[lionPath,.058,-.020,.5,'Lion-shaped animal cracker'],[camelPath,.028,-.009,-.65,'Camel-shaped animal cracker']]){
    cracker(path,.039,.0042,tan,name,px,pz,yaw);
  }
  const waferProfile=[[0,0],[.013,0],[.017,.0013],[.018,.003],[.017,.005],[.014,.007],[.007,.008],[0,.0083]].map(([r,y])=>new THREE.Vector2(r,y));
  for(const [px,pz,y] of [[-.029,.042,.004],[.011,.047,.004],[.049,.039,.004],[.006,.043,.0125]]){
    const round=M(plate,'Small round domed Nilla wafer',new THREE.LatheGeometry(waferProfile,28),wafer,px,y,pz);
    for(const [dx,dz] of [[0,0],[-.006,0],[.006,0],[0,-.006],[0,.006],[-.004,-.004],[.004,.004]]){
      const topY=.0083-.0003*Math.hypot(dx,dz)/.007;
      const mark=M(round,'Wafer tiny baked top dimple',new THREE.CircleGeometry(.00055,7),bakedMark,dx,topY+.00004,dz);mark.rotation.x=-Math.PI/2;
    }
  }
  return {
    sourcePhoto:'IMG_9955.jpeg',artwork:'Original procedural cream/red/black Goldfish bag artwork guided by the family photograph; other package designs are period-inspired interpretations, not archival reproductions.',
    supportId:'kitchen-buffet',supportTopAboveFloor:top,eras:[1982,1986],items:definitions,
    crackerCounts:{goldfish:7,animalCrackers:3,nillaWafers:4},
    camera:{position:[x+.08,2.03,z+1.25],target:[x,1.47,z+.015]},
  };
}
