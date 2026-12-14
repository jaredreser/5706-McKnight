/* Small kitchen snacks, with authored reconstructions of period package art.
 * Goldfish: family photograph IMG_9955.jpeg, before the 1997 smiling cracker.
 * Nilla: peach-torte advertisement attributed to 1983, not a modern carton.
 * Barnum's: an inferred household brand, using an original 1970s carton scan.
 * Exact 1981/1987 package editions are unverified; visibility follows placement.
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
// Preserve the tall, narrow letterforms of the old package signs rather than
// shrinking their height whenever the available printed panel is narrow.
function condensedPrint(ctx,text,x,y,width,size,font,color){
  ctx.save();ctx.font=`${size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.translate(x,y);ctx.scale(Math.min(1,width/ctx.measureText(text).width),1);
  ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
}
function nabiscoOval(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/4);ctx.scale(size,size);
  ctx.strokeStyle='#fff5db';ctx.lineWidth=.027;
  ctx.beginPath();ctx.ellipse(0,.02,.46,.215,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-.20);ctx.lineTo(0,-.46);
  ctx.moveTo(-.14,-.29);ctx.lineTo(.14,-.29);ctx.moveTo(-.11,-.39);ctx.lineTo(.11,-.39);ctx.stroke();
  condensedPrint(ctx,'NABISCO',0,.023,.76,.19,'bold Arial, sans-serif','#fff5db');ctx.restore();
}
function farmVignette(ctx,x,y,width,height,ink){
  ctx.save();ctx.translate(x,y);ctx.scale(width,height);ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=.021;
  ctx.beginPath();ctx.moveTo(.025,.88);ctx.lineTo(.975,.88);ctx.moveTo(.12,.84);ctx.lineTo(.12,.27);
  ctx.lineTo(.49,.11);ctx.lineTo(.69,.30);ctx.lineTo(.69,.83);ctx.moveTo(.49,.12);ctx.lineTo(.49,.83);
  ctx.moveTo(.12,.28);ctx.lineTo(.49,.31);ctx.lineTo(.69,.30);ctx.moveTo(.10,.29);ctx.lineTo(.49,.07);ctx.lineTo(.73,.29);
  ctx.moveTo(.53,.15);ctx.lineTo(.53,.02);ctx.lineTo(.59,.02);ctx.lineTo(.59,.19);ctx.stroke();
  for(const xx of [.20,.34,.55])for(const yy of [.39,.61])ctx.strokeRect(xx,yy,.075,.13);
  ctx.strokeRect(.37,.64,.095,.20);ctx.beginPath();ctx.arc(.76,.69,.18,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<10;i++){const a=i*Math.PI/5;ctx.beginPath();ctx.moveTo(.76,.69);ctx.lineTo(.76+Math.cos(a)*.18,.69+Math.sin(a)*.18);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(.03,.95);ctx.quadraticCurveTo(.32,.87,.50,.94);ctx.quadraticCurveTo(.74,1.02,.98,.92);ctx.stroke();ctx.restore();
}
function wagonAnimal(ctx,kind,x,y,w,h){
  // Ink-like animal drawings for the printed wagon, separate from the actual
  // biscuit meshes. They are original outlines, not reused scan pixels.
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.lineWidth=.014;ctx.strokeStyle='#3c3220';
  const fill=kind==='elephant'?'#a5c6a3':kind==='rhino'?'#9c9562':kind==='hippo'?'#a2ab79':'#86492f';
  ctx.fillStyle=fill;ctx.beginPath();
  ctx.moveTo(.10,.64);ctx.bezierCurveTo(.03,.36,.15,.19,.43,.20);ctx.bezierCurveTo(.61,.17,.67,.24,.73,.36);
  if(kind==='elephant'){
    ctx.quadraticCurveTo(.91,.20,.96,.41);ctx.lineTo(.98,.83);ctx.quadraticCurveTo(.91,.98,.84,.82);ctx.lineTo(.88,.75);ctx.lineTo(.91,.79);ctx.lineTo(.89,.52);ctx.lineTo(.80,.58);
  }else if(kind==='rhino'){
    ctx.lineTo(.84,.33);ctx.lineTo(.91,.18);ctx.lineTo(.93,.40);ctx.lineTo(1,.46);ctx.quadraticCurveTo(.98,.62,.82,.61);
  }else if(kind==='hippo'){
    ctx.lineTo(.79,.37);ctx.lineTo(.87,.18);ctx.quadraticCurveTo(1,.14,.98,.28);ctx.lineTo(.90,.42);ctx.lineTo(1,.50);ctx.quadraticCurveTo(1,.64,.83,.61);
  }else{
    ctx.quadraticCurveTo(.75,.18,.84,.27);ctx.quadraticCurveTo(.96,.28,.96,.40);ctx.lineTo(1,.44);ctx.lineTo(.96,.53);ctx.lineTo(.82,.55);
  }
  ctx.lineTo(.78,.89);ctx.lineTo(.67,.89);ctx.lineTo(.64,.61);ctx.lineTo(.36,.64);ctx.lineTo(.30,.91);ctx.lineTo(.18,.91);ctx.lineTo(.19,.66);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(.11,.42);ctx.quadraticCurveTo(.015,.46,.02,.72);ctx.stroke();
  ctx.fillStyle='#302a1b';ctx.beginPath();ctx.arc(kind==='elephant'?.88:.86,kind==='hippo'?.38:.39,.017,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#4f4930';ctx.beginPath();ctx.moveTo(.31,.31);ctx.quadraticCurveTo(.26,.52,.31,.66);ctx.moveTo(.57,.30);ctx.quadraticCurveTo(.54,.49,.58,.63);ctx.stroke();
  if(kind==='elephant'){
    ctx.fillStyle='#b9d1af';ctx.beginPath();ctx.ellipse(.71,.42,.105,.18,-.35,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f4e9b8';ctx.beginPath();ctx.moveTo(.83,.55);ctx.quadraticCurveTo(.92,.64,.97,.52);ctx.lineTo(.89,.54);ctx.closePath();ctx.fill();
  }else if(kind==='rhino'){
    ctx.beginPath();ctx.moveTo(.72,.31);ctx.lineTo(.72,.19);ctx.lineTo(.78,.31);ctx.stroke();
    ctx.beginPath();ctx.moveTo(.54,.22);ctx.quadraticCurveTo(.43,.45,.52,.61);ctx.stroke();
  }else if(kind==='bear'){
    ctx.beginPath();ctx.arc(.79,.25,.045,Math.PI,0);ctx.stroke();
  }else{
    ctx.fillStyle='#7e4d35';ctx.beginPath();ctx.moveTo(.86,.29);ctx.lineTo(.95,.22);ctx.lineTo(.88,.42);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f2e4b2';ctx.fillRect(.90,.29,.022,.08);
  }
  ctx.restore();
}
function wagonWheel(ctx,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#ece29a';ctx.strokeStyle='#323829';ctx.lineWidth=r*.10;
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#28705a';ctx.beginPath();ctx.arc(0,0,r*.77,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f4dd70';ctx.lineWidth=r*.13;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*.70,Math.sin(a)*r*.70);ctx.stroke();}
  ctx.strokeStyle='#ba2828';ctx.lineWidth=r*.075;ctx.beginPath();ctx.arc(0,0,r*.88,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#b42325';ctx.beginPath();ctx.arc(0,0,r*.19,0,Math.PI*2);ctx.fill();ctx.restore();
}
function artwork(THREE){
  const goldfish=canvasTexture(THREE,'Period Goldfish cream paper bag from IMG_9955',384,640,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#f4edd9',9955);
    const red='#9e402d',ink='#33261f';
    farmVignette(ctx,w*.35,h*.137,w*.30,h*.10,red);
    condensedPrint(ctx,'PEPPERIDGE',w*.5,h*.29,w*.72,39,'"Times New Roman", Georgia, serif',ink);
    condensedPrint(ctx,'FARM',w*.5,h*.347,w*.40,37,'"Times New Roman", Georgia, serif',ink);
    condensedPrint(ctx,'CHEDDAR',w*.5,h*.421,w*.69,28,'"Times New Roman", Georgia, serif',red);
    condensedPrint(ctx,'Goldfish',w*.5,h*.522,w*.86,85,'"Times New Roman", Georgia, serif',ink);
    print(ctx,'CRACKERS',w*.5,h*.618,w*.52,16,'"Times New Roman", Georgia, serif',ink);
    for(const [px,py,sz,ang] of [[.30,.689,.19,-.2],[.69,.708,.18,.17],[.47,.779,.17,-.13],[.73,.838,.15,.2],[.27,.851,.15,-.15]]){
      ctx.save();ctx.translate(w*px,h*py);ctx.rotate(ang);animalDrawing(ctx,fishPath,0,0,w*sz,'#ca8c39','#a6662c');
      ctx.fillStyle='#a2692c';ctx.beginPath();ctx.arc(w*sz*.31,-w*sz*.055,1.2,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.strokeStyle=red;ctx.lineWidth=h*.018;
    for(const y of [.928,.970]){ctx.beginPath();ctx.moveTo(-w*.05,h*y);ctx.bezierCurveTo(w*.2,h*(y+.045),w*.65,h*(y+.012),w*1.05,h*(y-.065));ctx.stroke();}
  });
  const animal=canvasTexture(THREE,'Period Barnums Animals red yellow circus wagon reconstruction',512,384,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#b82428',1973);
    ctx.fillStyle='#f0df80';ctx.fillRect(w*.033,h*.205,w*.934,h*.59);
    ctx.fillStyle='#43836b';for(const y of [.445,.765])ctx.fillRect(w*.036,h*y,w*.928,h*.038);
    wagonAnimal(ctx,'bear',w*.07,h*.257,w*.34,h*.22);
    wagonAnimal(ctx,'hippo',w*.56,h*.255,w*.34,h*.22);
    wagonAnimal(ctx,'elephant',w*.07,h*.563,w*.34,h*.22);
    wagonAnimal(ctx,'rhino',w*.56,h*.563,w*.34,h*.22);
    ctx.strokeStyle='#463f28';ctx.lineWidth=1.1;
    for(let i=0;i<=22;i++){
      const xx=w*(.035+i*.04225);ctx.beginPath();ctx.moveTo(xx,h*.225);ctx.lineTo(xx,h*.795);ctx.stroke();
    }
    ctx.fillStyle='#b82428';ctx.fillRect(w*.02,h*.485,w*.96,h*.083);ctx.fillRect(w*.02,h*.795,w*.96,h*.028);
    ctx.strokeStyle='#edc775';ctx.lineWidth=1.4;ctx.strokeRect(w*.024,h*.201,w*.952,h*.615);
    // The original sign is a shallow arch, with narrow white capitals.
    ctx.fillStyle='#b82428';ctx.beginPath();ctx.moveTo(w*.157,h*.132);ctx.quadraticCurveTo(w*.56,h*.037,w*.96,h*.153);ctx.lineTo(w*.96,h*.270);ctx.quadraticCurveTo(w*.56,h*.175,w*.157,h*.26);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#f3e4a6';ctx.lineWidth=2.2;ctx.stroke();
    const words="BARNUM'S ANIMALS",size=44;
    ctx.font=`bold ${size}px Arial, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    const glyphWidths=[...words].map(ch=>ctx.measureText(ch).width),total=glyphWidths.reduce((a,b)=>a+b,0),scale=w*.77/total;
    let cursor=-total/2;
    for(let i=0;i<words.length;i++){
      const center=(cursor+glyphWidths[i]/2)*scale,normalized=center/(w*.385),yy=h*(.174+.040*normalized*normalized);
      ctx.save();ctx.translate(w*.558+center,yy);ctx.rotate(normalized*.075);ctx.scale(scale,1);ctx.fillStyle='#fff2d0';ctx.fillText(words[i],0,0);ctx.restore();cursor+=glyphWidths[i];
    }
    nabiscoOval(ctx,w*.078,h*.112,w*.115);
    condensedPrint(ctx,'CRACKERS',w*.5,h*.526,w*.64,31,'bold Arial, sans-serif','#fff2d0');
    for(const [label,xx,yy] of [['BROWN BEAR',.41,.318],['HIPPOPOTAMUS',.79,.442],['ELEPHANT',.40,.640],['RHINOCEROS',.78,.603]]){
      condensedPrint(ctx,label,w*xx,h*yy,w*.15,10,'bold Arial, sans-serif','#342d22');
    }
    wagonWheel(ctx,w*.19,h*.829,h*.117);wagonWheel(ctx,w*.81,h*.829,h*.117);
    condensedPrint(ctx,'BARNUM’S ANIMALS',w*.5,h*.945,w*.44,13,'Arial, sans-serif','#f7e7b8');
  });
  const nilla=canvasTexture(THREE,'Period Nilla Wafers clear large diagonal title carton from attributed 1983 ad',384,640,(ctx,w,h)=>{
    paperGrain(ctx,w,h,'#e9c63d',1983);
    const scene=ctx.createLinearGradient(0,h*.32,0,h);scene.addColorStop(0,'#b99c45');scene.addColorStop(1,'#d0a64b');ctx.fillStyle=scene;ctx.fillRect(w*.035,h*.25,w*.93,h*.72);
    // A milk glass above a loose pile of wafers is visible in the period ad.
    ctx.fillStyle='rgba(104,84,44,.24)';ctx.beginPath();ctx.ellipse(w*.69,h*.565,w*.23,h*.035,0,0,Math.PI*2);ctx.fill();
    const milk=ctx.createLinearGradient(w*.5,0,w*.88,0);milk.addColorStop(0,'#dfdfc4');milk.addColorStop(.3,'#fffbe4');milk.addColorStop(1,'#e4e5ce');
    ctx.fillStyle=milk;ctx.beginPath();ctx.moveTo(w*.50,h*.343);ctx.lineTo(w*.55,h*.542);ctx.quadraticCurveTo(w*.70,h*.577,w*.83,h*.54);ctx.lineTo(w*.88,h*.343);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#eee8bc';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#f7f5dc';ctx.beginPath();ctx.ellipse(w*.69,h*.344,w*.19,h*.026,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(const [xx,yy,rr,aa] of [[.22,.567,.155,.17],[.52,.594,.16,-.08],[.81,.602,.16,.20],[.30,.662,.17,-.20],[.68,.689,.18,.12],[.10,.765,.17,-.17],[.46,.76,.18,.12],[.84,.798,.18,-.10],[.23,.873,.18,-.13],[.60,.90,.18,.19],[.90,.949,.17,.05]])drawWafer(ctx,w*xx,h*yy,w*rr,aa);
    // Keep the period diagonal band, with a larger, darker two-line title
    // that stays legible on the small carton at ordinary walking distance.
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.translate(w*.48,h*.25);ctx.rotate(-.48);
    ctx.fillStyle='#fff1be';ctx.fillRect(-w*.79,-h*.145,w*1.58,h*.29);
    ctx.fillStyle='#a92d20';ctx.fillRect(-w*.79,-h*.145,w*1.58,h*.009);ctx.fillRect(-w*.79,h*.138,w*1.58,h*.007);
    condensedPrint(ctx,'NILLA',0,-h*.043,w*.92,99,'bold Georgia, "Times New Roman", serif','#8d2018');
    condensedPrint(ctx,'Wafers',0,h*.066,w*.85,66,'bold Georgia, "Times New Roman", serif','#282515');ctx.restore();
    ctx.fillStyle='#bd3827';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w*.31,0);ctx.lineTo(0,h*.187);ctx.closePath();ctx.fill();
    nabiscoOval(ctx,w*.072,h*.048,w*.105);
    ctx.strokeStyle='#f6df73';ctx.lineWidth=3;ctx.strokeRect(w*.012,h*.008,w*.976,h*.984);
  });
  const crumb=canvasTexture(THREE,'Authored fine baked cracker grain',128,128,(ctx,w,h)=>{
    ctx.fillStyle='#f2e5c4';ctx.fillRect(0,0,w,h);let seed=5706;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<1600;i++){ctx.fillStyle=i%6?'rgba(125,86,33,.08)':'rgba(115,70,26,.23)';ctx.beginPath();ctx.arc(random()*w,random()*h,.3+random()*1.1,0,Math.PI*2);ctx.fill();}
  },{repeat:true});
  return {goldfish,animal,nilla,crumb};
}

export function addKitchenSnacks(THREE,kit,{x=-6.55,z=-12.175,top=.900,rimMaterial=null,supportId='kitchen-buffet',placements={},includePlate=true}={}){
  const maps=artwork(THREE);
  const material=(name,color,options={})=>kit.material(name,color,{roughness:.76,wood:false,...options});
  const paper=material('Snack package warm cream paper',0xeee4c9,{roughness:.92});
  const paperFold=material('Snack package folded paper edges',0xd4c5a4,{roughness:.92});
  const cartonRed=material('Animal cracker carton red paperboard',0xb82428);
  const cartonYellow=material('Nilla carton yellow paperboard',0xe9c63d);
  const printMat=(name,map,fallback)=>{
    const mat=material(name,map?0xffffff:fallback,{roughness:.81});
    if(map){mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;}return mat;
  };
  const goldfishPrint=printMat('Goldfish cream bag authored printing',maps.goldfish,0xeee4c9);
  const animalPrint=printMat('Animal crackers authored circus printing',maps.animal,0xb82428);
  const nillaPrint=printMat('Nilla Wafers authored yellow red printing',maps.nilla,0xe9c63d);
  const biscuit=(name,color)=>{const mat=material(name,color,{roughness:.94});if(maps.crumb){mat.map=maps.crumb;mat.needsUpdate=true;}return mat;};
  const gold=biscuit('Cheddar goldfish baked cracker surface',0xd89832),tan=biscuit('Animal cracker baked biscuit surface',0xd6ae70),wafer=biscuit('Nilla wafer golden baked surface',0xe2ba74);
  const bakedMark=material('Small baked biscuit dimples',0xa77a42,{roughness:1});
  const plateMaterial=material('Kitchen snack plate warm ivory glaze',0xe8e1ce,{roughness:.28});
  const rim=rimMaterial||material('Kitchen snack plate narrow blue rim',0x26485c,{roughness:.28});
  const B=(parent,name,w,h,d,px,py,pz,mat)=>kit.box(parent,name,w,h,d,px,py,pz,mat);
  const M=(parent,name,geometry,mat,px=0,py=0,pz=0)=>kit.mesh(parent,name,geometry,mat,px,py,pz);
  const definitions=[];
  function item(def){
    const complete={roomId:'kitchen',bottom:top,category:'detail',symbol:'snack',collide:false,eras:[1981,1987],supportId,supportTopAboveFloor:top,...def,...placements[def.id]};
    definitions.push({id:complete.id,x:complete.x,z:complete.z,width:complete.width,depth:complete.depth,height:complete.height,bottom:complete.bottom,yaw:complete.yaw||0,eras:complete.eras,supportId:complete.supportId,belowItemId:complete.belowItemId});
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
    notes:'Cream/red/black paper-bag artwork, condensed serif branding and red base waves follow IMG_9955.jpeg. No smiling cracker or modern mascot. Shared period reconstruction, not a verified exact-year edition; dimensions and placement are estimates.'});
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

  const animal=item({id:'kitchen-animal-cracker-carton',name:'Red and yellow Barnums Animals wagon carton',x:x-.02,z:z-.075,width:.173,depth:.067,height:.154,yaw:-.04,
    notes:'Barnum’s Animals is an inferred household brand. Red/yellow cage wagon, arched white title, small oval Nabisco mark, animals and spoked wheels follow a surviving 1970s carton scan. Exact 1981/1987 editions are unverified; the existing carry cord, size and placement are retained.'});
  carton(animal,.165,.108,.060,cartonRed,animalPrint,'Animal cracker');
  const handle=new THREE.CatmullRomCurve3([new THREE.Vector3(-.047,.109,0),new THREE.Vector3(-.043,.139,0),new THREE.Vector3(0,.150,0),new THREE.Vector3(.043,.139,0),new THREE.Vector3(.047,.109,0)]);
  M(animal,'Animal cracker carton pale carry cord',new THREE.TubeGeometry(handle,24,.0017,5,false),paper);
  for(const side of [-1,1])B(animal,'Animal carton handle attachment tab',.012,.008,.005,side*.047,.108,0,paper);

  const nilla=item({id:'kitchen-nilla-wafers-box',name:'Yellow and red Nilla Wafers box',x:x+.42,z:z-.065,width:.158,depth:.080,height:.239,yaw:.55,
    notes:'Yellow carton with a diagonal cream title band, enlarged dark-red NILLA lettering, dark Wafers, small Nabisco corner seal, milk glass and wafer pile follows the peach-torte advertisement attributed to 1983. The printed face turns toward the kitchen and family-room approach for readability. Authored reconstruction shared across both years, not a verified 1981/1987 edition; size and placement are estimates.'});
  carton(nilla,.152,.235,.074,cartonYellow,nillaPrint,'Nilla Wafer');

  if(includePlate){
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
  }
  return {
    sourcePhoto:'IMG_9955.jpeg',artwork:'Authored period package reconstructions: the family photograph for Goldfish, a Nilla advertisement attributed to 1983, and a surviving 1970s Barnum’s Animals carton. Exact 1981/1987 editions are unverified.',
    packageReferences:{
      sharedAcrossYears:definitions.every(item=>item.eras.includes(1981)&&item.eras.includes(1987)),exactYearEditionsVerified:false,animalCrackerBrandInferred:true,
      goldfish:{source:'IMG_9955.jpeg',history:'https://www.pepperidgefarm.com/our-story/',smilingCrackerIntroduced:1997},
      nilla:{source:'https://www.ebay.com/itm/224103291031',attributedYear:1983,dateBasis:'Seller attribution; coupon fine print is too soft to independently verify the ad date.'},
      animalCrackers:{source:'https://www.flickr.com/photos/jasonliebigstuff/3867905996',attributedPeriod:'1970s',dateBasis:'Collector provenance for an original carton; use in 1981 and 1987 is an approximation.'},
    },
    supportId,supportTopAboveFloor:top,eras:[...new Set(definitions.flatMap(item=>item.eras))],items:definitions,
    crackerCounts:includePlate?{goldfish:7,animalCrackers:3,nillaWafers:4}:{goldfish:0,animalCrackers:0,nillaWafers:0},
    camera:{position:[x+.08,2.03,z+1.25],target:[x,1.47,z+.015]},
  };
}
