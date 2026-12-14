/* Remembered furniture and early-1980s everyday objects from IMG_9940.jpeg.
 * The drawing establishes positions and relationships. Upholstery, bed sizes,
 * computer details and individual furniture designs are provisional originals.
 * Measurements are metres; positive Z is the front/porch side of the house.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {addATTNameplate} from './office-workspace.js';
import {comicArtwork} from './bedroom-photo-assets.js';
import {createSpaceInvaders} from './space-invaders.js';
import {createHerculesDOS} from './hercules-dos.js';

export function buildRememberedInterior(THREE,site,plan,{childTableHeight=.36,timeMachineTexture=null,offOnACometTexture=null,tvSlideshow=null,onTVPowerChange=null,spaceInvadersOptions={}}={}){
  const kit=createFurnishingKit(THREE,plan,'Remembered furniture and electronics');
  const wood=kit.material('remembered walnut furniture',0x79563c,{roughness:.53});
  const trim=kit.material('remembered dark walnut edges',0x4c3829,{roughness:.57});
  const dark=kit.material('remembered cabinet and equipment recesses',0x252824,{roughness:.82});
  const brass=kit.material('remembered small aged brass details',0xa88e59,{roughness:.39,metalness:.64});
  const cream=kit.material('remembered ivory electronic housings',0xc7be9e,{roughness:.56});
  const keycaps=kit.material('remembered light ivory keyboard caps',0xe4ddc3,{roughness:.61});
  const keyDark=kit.material('remembered grey keyboard keys',0x8a8b7d,{roughness:.68});
  const paper=kit.material('remembered warm paper edges',0xe1d7b9,{roughness:.93});
  const uniformSeam=kit.material('remembered karate lapels and belt',0xbfb9a4,{roughness:.98});
  const metal=kit.material('remembered dark equipment hardware',0x686d68,{roughness:.43,metalness:.60});
  const sage=kit.material('remembered moss seating fabric',0x7e8161,{roughness:.97});
  const woven=kit.material('remembered warm striped sofa fabric',0xb09b76,{roughness:.98});
  // The picture itself is unlit, so room lighting cannot wash out the photos.
  // A single mutable canvas texture stays on this existing curved CRT surface.
  const tvScreen=new THREE.MeshBasicMaterial({color:0x283632,toneMapped:false});
  tvScreen.name='remembered television curved glass';
  const computerScreen=new THREE.MeshBasicMaterial({color:0x373c46,toneMapped:false,fog:false});
  computerScreen.name='remembered computer curved phosphor glass';
  const tvLamp=kit.material('remembered television power lamp',0x493b2b,{roughness:.38,emissive:0x000000});
  const computerLamp=kit.material('remembered computer power lamp',0x38492b,{roughness:.38,emissive:0x000000});

  // Canvas is optional. Geometry and interactions also work in headless Node.
  function canvasTexture(width,height,draw){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d');if(!c)return null;draw(c,width,height);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  }
  function textile(mat,style){
    if(mat.map)return;
    const texture=canvasTexture(128,128,(c,w,h)=>{
      c.fillStyle='#eee9df';c.fillRect(0,0,w,h);
      if(style==='checks'){
        c.fillStyle='rgba(45,63,73,.20)';for(let i=0;i<128;i+=32){c.fillRect(i,0,9,h);c.fillRect(0,i,w,9);}
        c.fillStyle='rgba(244,237,211,.58)';for(let i=16;i<128;i+=32){c.fillRect(i,0,3,h);c.fillRect(0,i,w,3);}
      }else if(style==='stripes'){
        c.fillStyle='rgba(91,66,35,.16)';for(let i=8;i<128;i+=32)c.fillRect(i,0,7,h);
        c.fillStyle='rgba(138,109,65,.20)';for(let i=19;i<128;i+=32)c.fillRect(i,0,2,h);
      }else{
        c.strokeStyle='rgba(107,87,63,.13)';c.lineWidth=2;
        for(let y=-64;y<192;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(128,y+128);c.stroke();}
      }
      for(let i=0;i<128;i+=3){c.fillStyle=i%2?'rgba(24,28,20,.028)':'rgba(255,255,255,.16)';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);}
    });
    if(texture){texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2,2);mat.map=texture;mat.needsUpdate=true;}
  }
  textile(woven,'stripes');textile(sage,'weave');

  function roundedShape(w,h,r){
    const s=new THREE.Shape(),x=w/2,y=h/2; r=Math.min(r,x,y);
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
    s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);
    s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();return s;
  }
  function roundedBox(parent,name,w,h,d,x,y,z,mat,r=.035){
    const bevel=Math.min(.006,w/20,h/20,d/10);
    const g=new THREE.ExtrudeGeometry(roundedShape(w-2*bevel,h-2*bevel,r),{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});
    g.translate(0,0,-d/2+bevel);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function rod(parent,name,a,b,r,mat,segments=8){
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),v=to.clone().sub(from);
    const m=kit.cylinder(parent,name,r,r,v.length(),...(from.clone().add(to).multiplyScalar(.5).toArray()),mat,segments);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;
  }
  function curvedScreen(parent,name,w,h,bulge,x,y,z,mat){
    // A gently convex superellipse has the rounded rectangular CRT silhouette.
    const positions=[0,0,bulge],uv=[.5,.5],indices=[],rings=7,n=40;
    for(let r=1;r<=rings;r++)for(let i=0;i<n;i++){
      const angle=i*Math.PI*2/n,c=Math.cos(angle),s=Math.sin(angle),k=r/rings;
      const px=Math.sign(c)*Math.pow(Math.abs(c),.37)*w*.5*k,py=Math.sign(s)*Math.pow(Math.abs(s),.37)*h*.5*k;
      positions.push(px,py,bulge*(1-k*k));uv.push(px/w+.5,py/h+.5);
    }
    for(let i=0;i<n;i++)indices.push(0,1+i,1+(i+1)%n);
    for(let r=1;r<rings;r++)for(let i=0;i<n;i++){
      const a=1+(r-1)*n+i,b=1+r*n+i,c=1+r*n+(i+1)%n,d=1+(r-1)*n+(i+1)%n;
      indices.push(a,b,c,a,c,d);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function upholsteredSeat(def,{sofa=false,mat=sage}={}){
    const {width:w,depth:d,height:h}=def,p=kit.item({category:'furniture',symbol:sofa?'sofa':'chair',...def});
    for(const sx of [-1,1])for(const sz of [-1,1])kit.box(p,'tapered wooden seat foot',.045,.12,.045,sx*(w/2-.11),.06,sz*(d/2-.12),trim);
    roundedBox(p,'upholstered seat base',w-.07,.24,d-.08,0,.26,0,mat,.055);
    roundedBox(p,'padded full chair back',w-.05,h-.39,.18,0,.39+(h-.39)/2,-d/2+.11,mat,.065);
    const arm=.14;
    for(const sx of [-1,1])roundedBox(p,'rounded upholstered arm',arm,.33,d-.07,sx*(w/2-arm/2-.009),.44,0,mat,.055);
    const count=sofa?3:1,seatW=(w-2*arm-.055)/count;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*seatW;
      roundedBox(p,'separate seat cushion',seatW-.013,.12,d-.25,x,.435,.075,mat,.045);
      roundedBox(p,'separate back cushion',seatW-.014,.30,.13,x,.66,-d/2+.235,mat,.045);
      kit.box(p,'fine seat cushion piping',seatW-.035,.008,.008,x,.476,d/2-.055,uniformSeam);
    }
    kit.box(p,'wood trim along seat apron',w-.16,.035,.025,0,.19,d/2-.038,trim);
    return p;
  }

  // IMG_0119 separates the tabletop CRT from its open two-tier stand.
  const tv=kit.item({id:'family-console-tv',name:'Curved CRT, low stand and planter',roomId:'family',x:-1.78,z:-10.91,width:.82,depth:.538,height:1.175,symbol:'television',sourcePhoto:'IMG_0119.jpeg',
    notes:'The dark set has a vertical control panel and a low open stand. The five-second photo slideshow and Space power control remain on the curved tube.'});
  const housing=kit.material('Television smoked walnut veneer',0x4d372e,{roughness:.54});
  const rim=kit.material('CRT pewter reveal',0x746e65,{roughness:.33,metalness:.44});
  const ebony=kit.material('Stained television stand',0x3a3029,{roughness:.42});
  for(const sx of [-1,1])for(const sz of [-1,1]){
    kit.box(tv,'Stand square post',.043,.284,.043,sx*.315,.142,sz*.184,ebony);
    kit.box(tv,'Stand ferrule',.045,.025,.045,sx*.315,.018,sz*.184,metal);
  }
  for(const y of [.094,.274])kit.box(tv,'Open television stand shelf',.716,.026,.45,0,y,0,ebony);
  for(let i=0;i<3;i++)kit.box(tv,'Cassette box on stand',.19,.025,.108,.181,.1195+i*.026,.075, i===1?trim:dark);
  roundedBox(tv,'Dark woodgrain television cabinet',.804,.505,.492,0,.5395,-.011,housing,.017);
  roundedBox(tv,'Television front dark inset',.785,.487,.018,0,.54,.236,dark,.013);
  roundedBox(tv,'Television pewter surround',.594,.449,.014,-.078,.54,.246,rim,.044);
  roundedBox(tv,'Television screen rubber bezel',.58,.435,.014,-.078,.54,.251,dark,.053);
  curvedScreen(tv,'convex television picture tube',.548,.405,.021,-.078,.54,.259,tvScreen);
  kit.box(tv,'Control panel metal lip',.144,.446,.014,.301,.54,.245,rim);
  for(const y of [.435,.658])kit.box(tv,'Recessed tuning panel',.132,.202,.009,.301,y,.253,dark);
  for(let i=0;i<16;i++)kit.box(tv,'CRT side speaker grille',.11,.0025,.005,.301,.385+i*.008,.260,ebony);
  for(const y of [.615,.705]){
    kit.cylinder(tv,'CRT tuning wheel',.032,.032,.016,.302,y,.264,metal,18).rotation.x=Math.PI/2;
    kit.box(tv,'Channel index',.003,.019,.003,.302,y+.011,.273,paper);
  }
  kit.box(tv,'Power pushbutton',.031,.022,.009,.306,.361,.261,rim);
  kit.box(tv,'television power indicator',.009,.005,.006,.269,.362,.262,tvLamp);
  const crock=kit.material('Brown earthenware planter',0x5a4034,{roughness:.42});
  const greens=[0x476241,0x607849,0x344c35].map((c,i)=>kit.material('Trailing TV plant '+i,c,{side:THREE.DoubleSide,roughness:.77}));
  kit.cylinder(tv,'Pot on the television',.119,.087,.142,.069,.863,-.034,crock,26);
  kit.cylinder(tv,'Ceramic pot rim',.129,.129,.024,.069,.932,-.034,crock,26);
  kit.cylinder(tv,'Potting soil',.119,.119,.005,.069,.945,-.034,dark,24);
  for(let i=0;i<16;i++){
    const a=i*2.4,len=.11+.026*(i%6),rise=.08+.025*(i%5);
    const pt=t=>[.069+Math.cos(a)*len*t,.945+rise*t-.22*(i%2)*t*t,-.034+Math.sin(a)*len*t];
    for(let j=1;j<=4;j++){
      const v=pt(j/4);rod(tv,'Trailing green stem',pt((j-1)/4),v,.0023,greens[2],5);
      const leaf=kit.mesh(tv,'Pointed oval leaf',new THREE.SphereGeometry(1,7,4),greens[(i+j)%3],...v);
      leaf.scale.set(.059,.006,.026);leaf.rotation.set(0,-a+(j%2?1:-1),.43-(i%2)*j*.32,'YXZ');
    }
  }

  const computer=kit.item({id:'office-computer',name:'Office CRT computer',roomId:'office',x:3.90,z:-6.767,width:.46,depth:.43,height:.397,bottom:.75,yaw:Math.PI/2,collide:false,symbol:'computer',
    notes:'Ivory CRT on the low base seen in the office footage. Space launches the remembered blue-screen Space Invaders with white characters.'});
  roundedBox(computer,'CRT swivel pedestal',.325,.026,.274,0,.013,-.015,cream,.012);
  kit.cylinder(computer,'Swivel joint',.122,.132,.021,0,.035,0,keyDark);
  const bezel=kit.material('Graphite bezel and drive fronts',0x25272a,{roughness:.54});
  roundedBox(computer,'CRT tilted base',.366,.032,.31,0,.061,.017,cream,.01);
  roundedBox(computer,'Stepped tube cover',.34,.22,.22,0,.172,-.092,cream,.018);
  const crtCase=new THREE.BoxGeometry(.443,.329,.205);
  const cp=crtCase.attributes.position;
  for(let i=0;i<cp.count;i++)if(cp.getZ(i)<0){
    cp.setX(i,cp.getX(i)*.79);cp.setY(i,cp.getY(i)*.74-.037);
  }
  crtCase.computeVertexNormals();kit.mesh(computer,'Tapered ivory monitor housing',crtCase,cream,0,.228,.055);
  roundedBox(computer,'CRT face frame',.447,.334,.035,0,.228,.166,cream,.015);
  roundedBox(computer,'CRT dark face recess',.427,.313,.013,0,.229,.184,bezel,.009);
  roundedBox(computer,'Glass reveal',.38,.279,.005,0,.235,.191,dark,.025);
  curvedScreen(computer,'Convex CRT glass',.368,.269,.014,0,.235,.194,computerScreen);
  addATTNameplate(THREE,kit,computer,-.163,.085,.1918,.064);
  kit.box(computer,'CRT power indicator',.011,.004,.004,-.097,.086,.192,computerLamp);
  kit.box(computer,'CRT brightness switch',.024,.009,.008,.177,.085,.193,keyDark);
  for(const side of [-1,1])for(let i=0;i<11;i++)
    kit.box(computer,'CRT side cooling vent',.002,.058,.005,side*.17,.222,-.18+i*.011,metal);

  const keyboard=kit.item({id:'office-keyboard',name:'Office keyboard',roomId:'office',x:4.24,z:-6.767,width:.54,depth:.15,height:.048,bottom:.75,yaw:Math.PI/2,collide:false,symbol:'computer'});
  roundedBox(keyboard,'ivory keyboard case',.54,.027,.15,0,.0135,0,cream,.012);
  // Separate the numeric pad and reserve an uninterrupted space-bar slot.
  for(const [x,w] of [[-.06,.388],[.199,.11]])kit.box(keyboard,'Key well',w,.002,.131,x,.027,0,metal);
  for(let row=0;row<5;row++){
    for(let col=0;col<15;col++){
      if(row===4&&col>=3&&col<=10)continue;
      const x=-.2385+col*.0255,z=-.051+row*.0255;
      const modifier=col===0||col===14||row===4;
      roundedBox(keyboard,'Individual keyboard key',.022,.012,.022,x,.034,z,modifier?keyDark:keycaps,.003);
      kit.box(keyboard,'Key legend',modifier ? .011 : .005,.0006,.003,x-.003,.0402,z-.004,metal);
    }
    for(let col=0;col<4;col++){
      const x=.1605+col*.0255,z=-.051+row*.0255;
      roundedBox(keyboard,'Numeric keypad',.022,.012,.022,x,.034,z,row===0||col===3?keyDark:keycaps,.003);
      kit.box(keyboard,'Keypad legend',.004,.0006,.004,x,.0402,z,metal);
    }
  }
  roundedBox(keyboard,'Keyboard space bar',.2,.012,.022,-.07275,.034,.051,keycaps,.003);

  const chrome=kit.material('Printer trim',0xb9babc,{roughness:.29,metalness:.65});
  const printer=kit.item({id:'office-printer',name:'Toshiba dot-matrix printer',roomId:'office',x:3.991,z:-7.36,width:.548,depth:.424,height:.299,bottom:.75,yaw:Math.PI/2,collide:false,symbol:'computer'});
  roundedBox(printer,'Dot-matrix printer housing',.488,.158,.396,0,.086,.005,cream,.014);
  for(const x of [-.201,.201])for(const z of [-.14,.14])kit.cylinder(printer,'Rubber pad',.021,.021,.011,x,.0055,z,keyDark,10);
  kit.box(printer,'Carriage well',.403,.008,.161,0,.166,-.034,dark);
  kit.cylinder(printer,'Black platen',.02,.02,.383,0,.179,-.074,dark,24).rotation.z=Math.PI/2;
  kit.cylinder(printer,'Print-head rail',.005,.005,.378,0,.18,.003,chrome,12).rotation.z=Math.PI/2;
  kit.box(printer,'Print head',.046,.026,.033,-.127,.179,-.013,keyDark);
  kit.box(printer,'Continuous paper entering platen',.344,.131,.002,0,.24,-.133,paper).rotation.x=-.525;
  for(let i=0;i<9;i++)for(const sx of [-1,1]){
    const t=i*.014-.056;
    const hole=kit.cylinder(printer,'Tractor feed hole',.0023,.0023,.001,sx*.164,.241+t*Math.cos(.525),-.1318-t*Math.sin(.525),keyDark,8);
    hole.rotation.x=Math.PI/2-.525;
  }
  roundedBox(printer,'Carriage hood',.409,.015,.069,0,.204,-.08,cream,.006);
  kit.box(printer,'Paper release lever',.008,.031,.012,-.211,.18,-.062,dark);
  kit.box(printer,'Cover seam',.484,.002,.002,0,.135,.203,metal);
  const badge=kit.material('Printed Toshiba nameplate',0x292b2c);
  if(!badge.map){
    const label=canvasTexture(256,48,(c,w,h)=>{
      c.fillStyle='#c7be9e';c.fillRect(0,0,w,h);
      c.fillStyle='#303337';c.font='bold 42px sans-serif';c.fillText('TOSHIBA',5,39,245);
    });
    if(label){badge.map=label;badge.color.setHex(0xffffff);}
  }
  kit.mesh(printer,'TOSHIBA',new THREE.PlaneGeometry(.084,.016),badge,-.169,.113,.204);
  kit.box(printer,'Recessed printer controls',.107,.072,.006,.141,.077,.205,dark);
  for(let j=0;j<4;j++){
    kit.box(printer,'Printer key',.016,.025,.007,.108+j*.022,.064,.21,keycaps);
    kit.box(printer,'Printer indicator',.008,.004,.002,.108+j*.022,.094,.21,j===0?paper:keyDark);
  }
  kit.cylinder(printer,'Printer platen knob',.027,.027,.028,.252,.116,-.076,keyDark,18).rotation.z=Math.PI/2;
  kit.cylinder(printer,'Silver knob center',.013,.013,.007,.268,.116,-.076,chrome,16).rotation.z=Math.PI/2;
  for(let i=0;i<9;i++)kit.box(printer,'Printer ventilation',.002,.034,.004,.244,.087,.021+i*.011,keyDark);

  // Small local textures preserve the printed artwork without scan margins.
  // The artwork occupies only the top face, leaving visible paper and spines.
  function printedComicMaterial(name,map,fallback){
    const mat=kit.material(`printed comic cover ${name}`,0xffffff,{roughness:.80,wood:false});
    if(map){mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;}
    else if(!mat.map)mat.color.setHex(fallback);
    return mat;
  }
  const timeCover=printedComicMaterial('The Time Machine',timeMachineTexture,0xd8a159);
  const cometCover=printedComicMaterial('Off on a Comet',offOnACometTexture,0x9e5a32);
  const coverEdges=[
    kit.material('comic faded red paper cover',0xa54f40,{roughness:.89}),
    kit.material('comic muted blue paper cover',0x526d82,{roughness:.89}),
    kit.material('comic golden paper cover',0xc49c43,{roughness:.89}),
  ];
  function comicStack(def,count,art,mat){
    const p=kit.item({category:'detail',symbol:'books',collide:false,...def});
    const width=.218,depth=width*art.height/art.width;
    for(let i=0;i<count;i++){
      const offset=i===count-1?0:(i%3-1)*.003,y=.003+i*.006;
      const edge=coverEdges[i%coverEdges.length];
      kit.box(p,'thin comic cream page block',width-.006,.0045,depth-.006,offset,y,0,paper);
      kit.box(p,'thin colored comic back cover',width,.0007,depth,offset,y-.0025,0,edge);
      kit.box(p,'thin colored comic front cover',width,.0007,depth,offset,y+.0025,0,edge);
      kit.box(p,'folded comic spine',.003,.006,depth,offset-width/2+.0015,y,0,edge);
      if(i===count-1){
        const cover=kit.mesh(p,`${art.title} printed front cover`,new THREE.PlaneGeometry(width,depth),mat,0,y+.00295,0);
        cover.rotation.x=-Math.PI/2;
      }
    }
    return p;
  }
  const comicShelf=kit.item({id:'child-closet-comic-shelf',name:'Low closet comic shelf',roomId:'child-closet',x:4.00,z:-5.17,width:.62,depth:.40,height:.28,symbol:'shelf',
    notes:'A low inferred wooden shelf beneath the short shirts supports the requested comic stack and keeps the closet entry clear.'});
  kit.box(comicShelf,'low wooden comic shelf top',.62,.028,.40,0,.266,0,wood);
  for(const x of [-.277,.277])kit.box(comicShelf,'low wooden comic shelf side',.036,.252,.38,x,.126,0,wood);
  comicStack({id:'child-comic-stack',name:'Comics topped by Off on a Comet',roomId:'child-closet',eras:[1987],x:4.14,z:-5.17,width:.23,depth:.325,height:.037,bottom:.28,yaw:0,
    notes:'Six thin comics in the child closet, topped by the full-bleed Classics Illustrated Off on a Comet cover. The exact owned printing is not established.'},6,comicArtwork.offOnAComet,cometCover);
  const childEntryWall=plan.walls.find(wall=>wall.openings?.some(opening=>opening.id==='child-entry'));
  const childEntry=childEntryWall.openings.find(opening=>opening.id==='child-entry');
  const entryDx=childEntryWall.b[0]-childEntryWall.a[0],entryDz=childEntryWall.b[1]-childEntryWall.a[1];
  const entryDistance=Math.hypot(entryDx,entryDz);
  const childDoor=[childEntryWall.a[0]+entryDx*childEntry.center/entryDistance,childEntryWall.a[1]+entryDz*childEntry.center/entryDistance];
  const tableComic={x:5.05,z:-3.015};
  // Plane UV v=1 (the printed title edge) points along local -Z after the X
  // rotation in comicStack. Its v=0 bottom edge must therefore point toward
  // the reader standing at the actual room door, rather than toward the bed.
  const comicYaw=Math.atan2(childDoor[0]-tableComic.x,childDoor[1]-tableComic.z);
  comicStack({id:'child-table-comic',name:'The Time Machine on child’s desk table',roomId:'child',eras:[1987],...tableComic,width:.23,depth:.325,height:.007,bottom:childTableHeight,yaw:comicYaw,
    facingOpeningId:'child-entry',coverReaderPosition:childDoor,
    notes:'The unchanged Classics Illustrated cover faces the actual bedroom doorway. The comic moves .14 m west and .04 m north into the clear front-center table area so the rotated corners remain supported and clear of the racing circuit. Original size, cover proportions, support height and 1987 visibility are retained.'},1,comicArtwork.timeMachine,timeCover);

  // The photographed wardrobe is built in childhood-wardrobe.js.

  const televisionImage=tvSlideshow?.texture||null;
  const computerGame=createSpaceInvaders(THREE,spaceInvadersOptions);
  const dos=createHerculesDOS(THREE,spaceInvadersOptions);
  const computerImage=dos.texture;
  function powerSwitch({id,name,roomId,x,z,y,range,furnishingIds,screen,lamp,texture,offColor,onColor,label,initialOn=false,onPowerChange=null}){
    let on=Boolean(initialOn);
    function apply(){
      screen.color.setHex(on?(texture?0xffffff:onColor):offColor);screen.map=on?texture:null;
      if(screen.emissive){screen.emissive.setHex(on?(texture?0xffffff:onColor):0x000000);screen.emissiveIntensity=on?.32:0;screen.emissiveMap=on?texture:null;}
      screen.needsUpdate=true;
      lamp.color.setHex(on?0x9bb66a:0x3d4130);lamp.emissive.setHex(on?0x789c3e:0x000000);lamp.emissiveIntensity=on?.65:0;lamp.needsUpdate=true;
      onPowerChange?.(on);
    }
    apply();
    function setOn(value){const next=Boolean(value);if(next!==on){on=next;apply();}return on;}
    return {id,name,roomId,x,z,y,range,furnishingIds,actionLabel:'Power',getPrompt(){return `Turn ${label} ${on?'off':'on'}`;},getState(){return {on};},setOn,activate(){setOn(!on);return `${name} ${on?'on':'off'}.`;}};
  }
  const interactives=[
    powerSwitch({id:'family-tv-power',name:'Family-room television',label:'TV',roomId:'family',x:-1.858,z:-10.63,y:plan.floorY+.54,range:2.2,furnishingIds:['family-console-tv'],screen:tvScreen,lamp:tvLamp,texture:televisionImage,offColor:0x283632,onColor:0x101512,initialOn:true,onPowerChange:onTVPowerChange||((on)=>tvSlideshow?.setPlaying(on))}),
    powerSwitch({id:'office-computer-power',name:'Office computer',label:'computer',roomId:'office',x:4.108,z:-6.767,y:plan.floorY+.974,range:1.65,furnishingIds:['office-computer','office-desk-main','office-keyboard'],screen:computerScreen,lamp:computerLamp,texture:computerImage,offColor:0x373c46,onColor:0x102dcc,initialOn:true,onPowerChange:on=>{if(!on)computerGame.pause();}}),
  ];
  const model=kit.finish(),officePower=interactives.find(target=>target.id==='office-computer-power');
  officePower.game=computerGame;officePower.dos=dos;
  officePower.showDOS=()=>{if(officePower.getState().on){computerScreen.map=dos.texture;computerScreen.color.setHex(dos.texture?0xffffff:0x102dcc);computerScreen.needsUpdate=true;}};
  officePower.showArcade=()=>{if(officePower.getState().on){computerScreen.map=computerGame.texture;computerScreen.color.setHex(computerGame.texture?0xffffff:0x102dcc);computerScreen.needsUpdate=true;}};
  officePower.isAvailable=()=>model.group.visible&&[1981,1987].includes(model.getEra());
  function setEra(year){
    const previous=model.getEra(),result=model.setEra(year);
    if(year!==previous||year===2026)computerGame.pause();
    return result;
  }
  function setVisible(on){model.setVisible(on);if(!on)computerGame.pause();}
  return {...model,setEra,setVisible,interactives,notes:[
    'The family couch and paired armchairs, console TV, and comics follow IMG_9940.jpeg. Office equipment follows the home video. The photographed child bedroom and closet have dedicated builders.',
    'Furniture models and textiles are authored interpretations. The television alone displays the full reference photographs. The office CRT shows a playable original Space Invaders interpretation with white pixel characters on saturated blue.',
    'The child drawer chest moves 0.72 m west along the same wall to provide access beside the east-wall bed. No room geometry changes.',
    'The television starts on with a silent, five-second looping photo slideshow. Space pauses it by turning the TV off, and resumes it when switched back on. The office computer starts on in the reconstructed Hercules thesis DOS directory; Space Invaders remains optional. Its game and the enlarged player share one canvas texture, and leaving the game pauses it.',
  ]};
}
