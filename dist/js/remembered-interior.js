/* Remembered furniture and early-1980s everyday objects from IMG_9940.jpeg.
 * The drawing establishes positions and relationships. Upholstery, bed sizes,
 * computer details and individual furniture designs are provisional originals.
 * Measurements are metres; positive Z is the front/porch side of the house.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {comicArtwork} from './bedroom-photo-assets.js';

export function buildRememberedInterior(THREE,site,plan,{childTableHeight=.36,timeMachineTexture=null,offOnACometTexture=null}={}){
  const kit=createFurnishingKit(THREE,plan,'Remembered furniture and electronics');
  const wood=kit.material('remembered walnut furniture',0x79563c,{roughness:.53});
  const trim=kit.material('remembered dark walnut edges',0x4c3829,{roughness:.57});
  const oak=kit.material('remembered honey oak bed',0xa07a4c,{roughness:.63});
  const dark=kit.material('remembered cabinet and equipment recesses',0x252824,{roughness:.82});
  const brass=kit.material('remembered small aged brass details',0xa88e59,{roughness:.39,metalness:.64});
  const cream=kit.material('remembered ivory electronic housings',0xc7be9e,{roughness:.56});
  const keycaps=kit.material('remembered light ivory keyboard caps',0xe4ddc3,{roughness:.61});
  const keyDark=kit.material('remembered grey keyboard keys',0x8a8b7d,{roughness:.68});
  const paper=kit.material('remembered warm paper edges',0xe1d7b9,{roughness:.93});
  const sheet=kit.material('remembered ivory sheets and pillows',0xe8e1ca,{roughness:.98});
  const uniformSeam=kit.material('remembered karate lapels and belt',0xbfb9a4,{roughness:.98});
  const metal=kit.material('remembered dark equipment hardware',0x686d68,{roughness:.43,metalness:.60});
  const sage=kit.material('remembered moss seating fabric',0x7e8161,{roughness:.97});
  const woven=kit.material('remembered warm striped sofa fabric',0xb09b76,{roughness:.98});
  const masterCover=kit.material('remembered master bed cover',0xb39470,{roughness:.99});
  const childCover=kit.material('remembered child blue checked cover',0x70858b,{roughness:.99});
  const tvScreen=kit.material('remembered television curved glass',0x283632,{roughness:.22,metalness:.06,emissive:0x000000});
  const computerScreen=kit.material('remembered computer curved phosphor glass',0x1d3027,{roughness:.24,metalness:.05,emissive:0x000000});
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
  textile(woven,'stripes');textile(sage,'weave');textile(masterCover,'weave');textile(childCover,'checks');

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
  function bed(def,{child=false}={}){
    const {width:w,depth:d}=def,p=kit.item({symbol:'bed',category:'furniture',...def}),frame=child?oak:wood;
    for(const sx of [-1,1])for(const sz of [-1,1])kit.box(p,'solid bed post',.065,.32,.065,sx*(w/2-.07),.16,sz*(d/2-.08),frame);
    kit.box(p,'bed frame side',.045,.17,d-.11,-w/2+.037,.255,0,frame);
    kit.box(p,'bed frame side',.045,.17,d-.11,w/2-.037,.255,0,frame);
    kit.box(p,'bed frame foot rail',w-.05,.18,.055,0,.25,d/2-.045,frame);
    roundedBox(p,'wood headboard',w-.02,.50,.07,0,.67,-d/2+.045,frame,.06);
    kit.box(p,'headboard inset panel',w-.20,.28,.014,0,.69,-d/2+.088,child?trim:oak);
    roundedBox(p,'box spring',w-.10,.16,d-.16,0,.365,.015,sheet,.035);
    roundedBox(p,'soft mattress',w-.115,.16,d-.17,0,.515,.018,sheet,.065);
    roundedBox(p,'textured bedspread',w-.095,.065,d*.69,0,.598,d*.12,child?childCover:masterCover,.045);
    roundedBox(p,'folded sheet at pillows',w-.125,.025,.18,0,.613,-d*.22,sheet,.012);
    const count=child?1:2,pw=child?.60:.62;
    for(let i=0;i<count;i++){
      const px=count===1?0:(i-.5)*.70;
      roundedBox(p,'plump ivory pillow',pw,.11,.38,px,.633,-d*.335,sheet,.07);
      kit.box(p,'pillowcase end seam',.005,.032,.33,px+pw*.42,.667,-d*.335,uniformSeam);
    }
    for(const sx of [-1,1])kit.box(p,'stitched cover border',.014,.012,d*.60,sx*(w/2-.087),.635,d*.13,sheet);
    return p;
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

  bed({id:'master-bed',name:'Master bed',roomId:'master',x:5.72,z:-14.69,width:1.68,depth:2.08,height:.94,
    notes:'Headboard against the north side as drawn. Queen-scale bed and subdued cover are provisional.'});
  upholsteredSeat({id:'family-sofa',name:'Family-room couch',roomId:'family',x:-1.59,z:-7.32,width:2.08,depth:.86,height:.91,yaw:Math.PI,
    notes:'Couch backs onto the living-room partition and faces the television across the family room.'},{sofa:true,mat:woven});
  const familyNorth=plan.rooms.find(room=>room.id==='family').polygon[0][1];
  const armchairZ=familyNorth+.76/2+.025;
  upholsteredSeat({id:'family-armchair-west',name:'Family-room west armchair',roomId:'family',x:-2.74,z:armchairZ,width:.72,depth:.76,height:.86,
    notes:'Back moved to the north window wall, with 25 mm footprint clearance. The south side preserves access from the kitchen.'});
  upholsteredSeat({id:'family-armchair-east',name:'Family-room east armchair',roomId:'family',x:-.16,z:armchairZ,width:.72,depth:.76,height:.86,
    notes:'Back moved to the north window wall, aligned with the other green armchair and clear of the east bookcase.'});
  upholsteredSeat({id:'living-accent-chair',name:'Living-room corner chair',roomId:'living',x:-.15,z:-2.46,width:.66,depth:.71,height:.86,yaw:-Math.PI*.75,
    notes:'Angled chair in the front-right corner follows the sketch and leaves the living-room entrance open.'},{mat:woven});
  const endTable=kit.item({id:'family-end-table',name:'Family-room small end table',roomId:'family',x:-2.97,z:-7.32,width:.50,depth:.50,height:.52,symbol:'table'});
  kit.cylinder(endTable,'hexagonal end-table top',.25,.25,.035,0,.5025,0,wood,6);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;kit.box(endTable,'end-table leg',.035,.485,.035,Math.sin(a)*.155,.2425,Math.cos(a)*.155,wood);}
  kit.cylinder(endTable,'end-table low shelf',.20,.20,.022,0,.16,0,trim,6);

  const tv=kit.item({id:'family-console-tv',name:'Wood console television',roomId:'family',x:-1.45,z:-10.92,width:1.16,depth:.57,height:.89,symbol:'television',
    notes:'Original wood console CRT below the family-room window. Space switches an authored test pattern on and off.'});
  for(const sx of [-1,1])for(const sz of [-1,1])kit.box(tv,'console television foot',.065,.11,.065,sx*.46,.055,sz*.20,trim);
  roundedBox(tv,'wood console television cabinet',1.14,.73,.51,0,.485,-.015,wood,.025);
  kit.box(tv,'television lower wood plinth',1.10,.065,.50,0,.1325,-.015,trim);
  kit.box(tv,'television front dark inset',1.055,.58,.022,0,.505,.247,dark);
  roundedBox(tv,'television screen outer trim',.80,.54,.018,-.13,.505,.252,brass,.055);
  roundedBox(tv,'television screen rubber bezel',.755,.497,.018,-.13,.505,.261,dark,.055);
  curvedScreen(tv,'convex television picture tube',.704,.449,.012,-.13,.505,.273,tvScreen);
  for(let i=0;i<10;i++)kit.box(tv,'television speaker grille slat',.14,.012,.013,.431,.285+i*.025,.267,wood);
  for(const y of [.68,.58]){const knob=kit.cylinder(tv,'television channel and volume knob',.035,.035,.024,.431,y,.267,metal,16);knob.rotation.x=Math.PI/2;kit.box(tv,'television knob index',.003,.022,.005,.431,y+.009,.281,paper);}
  kit.box(tv,'television power indicator',.016,.008,.005,.431,.745,.280,tvLamp);

  const computer=kit.item({id:'office-computer',name:'Office CRT and desktop computer',roomId:'office',x:4.95,z:-5.86,width:.58,depth:.43,height:.57,bottom:.75,yaw:Math.PI,collide:false,symbol:'computer',
    notes:'Beige desktop CPU and curved green-phosphor CRT on the existing L desk. Exact model is provisional; Space switches the screen on and off.'});
  roundedBox(computer,'desktop CPU case',.56,.15,.416,0,.075,0,cream,.012);
  kit.box(computer,'CPU front panel',.53,.108,.008,0,.079,.211,cream);
  for(let i=0;i<2;i++){
    kit.box(computer,'five-inch disk drive bezel',.18,.040,.006,.126,.05+i*.056,.211,dark);
    kit.box(computer,'disk drive shutter',.163,.014,.004,.126,.05+i*.056,.212,keyDark);
    kit.box(computer,'disk drive latch',.015,.027,.005,.177,.05+i*.056,.212,cream);
  }
  for(let i=0;i<6;i++)kit.box(computer,'CPU ventilation slot',.060,.004,.004,-.167,.043+i*.012,.212,dark);
  kit.box(computer,'CPU power indicator',.012,.007,.004,-.241,.109,.212,computerLamp);
  roundedBox(computer,'CRT swivel pedestal',.24,.045,.22,0,.173,-.015,keyDark,.025);
  const crtCase=new THREE.BoxGeometry(.45,.345,.325);
  const cp=crtCase.attributes.position;
  for(let i=0;i<cp.count;i++)if(cp.getZ(i)<0){cp.setX(i,cp.getX(i)*.73);cp.setY(i,cp.getY(i)*.78);}
  crtCase.computeVertexNormals();kit.mesh(computer,'tapered ivory monitor housing',crtCase,cream,0,.382,-.008);
  roundedBox(computer,'CRT face frame',.44,.337,.035,0,.382,.165,cream,.028);
  roundedBox(computer,'CRT dark face recess',.364,.278,.013,-.013,.391,.188,dark,.031);
  curvedScreen(computer,'convex green-phosphor CRT',.326,.239,.012,-.013,.391,.195,computerScreen);
  kit.box(computer,'CRT brightness switch',.023,.012,.008,.160,.246,.189,keyDark);
  for(const x of [-.205,.205])for(let i=0;i<5;i++)kit.box(computer,'CRT side cooling vent',.004,.055,.009,x,.38,-.075+i*.025,dark);

  const keyboard=kit.item({id:'office-keyboard',name:'Office keyboard',roomId:'office',x:4.95,z:-6.155,width:.54,depth:.15,height:.048,bottom:.75,yaw:Math.PI,collide:false,symbol:'computer'});
  roundedBox(keyboard,'ivory keyboard case',.54,.027,.15,0,.0135,0,cream,.012);
  for(let row=0;row<4;row++)for(let col=0;col<17;col++){
    if(row===3&&col>2&&col<9)continue;
    roundedBox(keyboard,'individual keyboard key',.024,.012,.021,-.238+col*.028,.033,-.051+row*.029,col>12?keyDark:keycaps,.003);
  }
  roundedBox(keyboard,'keyboard space bar',.192,.012,.021,-.07,.033,.036,keycaps,.003);

  const printer=kit.item({id:'office-printer',name:'Office dot-matrix printer',roomId:'office',x:4.075,z:-7.03,width:.46,depth:.40,height:.31,bottom:.75,yaw:Math.PI/2,collide:false,symbol:'computer'});
  roundedBox(printer,'dot-matrix printer housing',.45,.135,.37,0,.0675,.005,cream,.018);
  kit.box(printer,'printer carriage opening',.365,.013,.10,0,.14,-.052,dark);
  const roller=kit.cylinder(printer,'printer paper roller',.022,.022,.365,0,.152,-.083,dark,12);roller.rotation.z=Math.PI/2;
  kit.box(printer,'continuous paper rising from printer',.348,.148,.004,0,.233,-.112,paper);
  kit.box(printer,'continuous paper feed at carriage',.348,.004,.105,0,.145,-.046,paper);
  kit.box(printer,'folded printer paper on output tray',.348,.012,.095,0,.142,.107,paper);
  for(let i=0;i<8;i++){
    kit.box(printer,'printer paper perforation line',.32,.0015,.0045,0,.173+i*.016,-.108,keyDark);
    for(const sx of [-1,1]){const hole=kit.cylinder(printer,'tractor-feed paper hole',.003,.003,.001,sx*.164,.175+i*.016,-.108,dark,6);hole.rotation.x=Math.PI/2;}
  }
  for(let i=0;i<3;i++)kit.box(printer,'printer control key',.016,.008,.025,.194,.14,-.03+i*.04,keyDark);
  const platen=kit.cylinder(printer,'printer side platen knob',.024,.024,.025,.215,.118,-.078,keyDark,12);platen.rotation.z=Math.PI/2;

  const answer=kit.item({id:'office-answering-machine',name:'Office answering machine',roomId:'office',x:4.16,z:-5.95,width:.34,depth:.25,height:.115,bottom:.75,yaw:Math.PI,collide:false,symbol:'computer',
    notes:'Compact cassette-style answering machine beside the office computer, as labelled in the drawing.'});
  roundedBox(answer,'answering-machine case',.34,.09,.25,0,.045,0,cream,.022);
  kit.box(answer,'answering-machine cassette window',.14,.008,.105,-.055,.094,-.027,dark);
  for(const x of [-.092,-.018]){
    kit.cylinder(answer,'visible cassette reel',.025,.025,.005,x,.101,-.027,paper,14);
    kit.cylinder(answer,'cassette spindle',.008,.008,.006,x,.105,-.027,dark,8);
  }
  for(let i=0;i<6;i++)kit.box(answer,'answering-machine speaker grille',.066,.004,.003,.103,.094,-.069+i*.016,dark);
  for(let i=0;i<4;i++)roundedBox(answer,'answering-machine transport key',.039,.014,.036,-.092+i*.057,.101,.083,i===3?keyDark:keycaps,.004);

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
  comicStack({id:'child-comic-stack',name:'Comics topped by Off on a Comet',roomId:'child-closet',x:4.14,z:-5.17,width:.23,depth:.325,height:.037,bottom:.28,yaw:0,
    notes:'Six thin comics in the child closet, topped by the full-bleed Classics Illustrated Off on a Comet cover. The exact owned printing is not established.'},6,comicArtwork.offOnAComet,cometCover);
  comicStack({id:'child-table-comic',name:'The Time Machine on child’s desk table',roomId:'child',x:5.18,z:-3.24,width:.23,depth:.325,height:.007,bottom:childTableHeight,yaw:.09,
    notes:'The Time Machine painted Classics Illustrated cover on the existing low wooden table, with its original cover proportions and no white scan border.'},1,comicArtwork.timeMachine,timeCover);

  // The photographed wardrobe is built in childhood-wardrobe.js.

  const televisionImage=canvasTexture(384,288,(c,w,h)=>{
    const colors=['#bfc3b6','#c4b954','#66a6a4','#6e9b62','#ae6c97','#985748','#536e9b'];
    for(let i=0;i<colors.length;i++){c.fillStyle=colors[i];c.fillRect(i*w/colors.length,0,w/colors.length+1,h*.72);}
    c.fillStyle='#142528';c.fillRect(0,h*.72,w,h*.28);c.fillStyle='#d7d4b8';c.font='20px monospace';c.textAlign='center';c.fillText('CHANNEL 3',w/2,h*.87);
    c.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<h;y+=3)c.fillRect(0,y,w,1);
  });
  const computerImage=canvasTexture(384,288,(c,w,h)=>{
    c.fillStyle='#07160d';c.fillRect(0,0,w,h);c.fillStyle='#67cf76';c.font='20px monospace';
    for(const [i,text] of ['5706 MCKNIGHT','PERSONAL COMPUTER','','READY.','> _'].entries())c.fillText(text,24,42+i*35);
    c.fillStyle='rgba(0,0,0,.17)';for(let y=0;y<h;y+=3)c.fillRect(0,y,w,1);
  });
  function powerSwitch({id,name,roomId,x,z,y,range,furnishingIds,screen,lamp,texture,offColor,onColor,label}){
    let on=false;
    function apply(){
      screen.color.setHex(on?(texture?0xffffff:onColor):offColor);screen.map=on?texture:null;
      screen.emissive.setHex(on?(texture?0xffffff:onColor):0x000000);screen.emissiveIntensity=on?.32:0;screen.emissiveMap=on?texture:null;screen.needsUpdate=true;
      lamp.color.setHex(on?0x9bb66a:0x3d4130);lamp.emissive.setHex(on?0x789c3e:0x000000);lamp.emissiveIntensity=on?.65:0;lamp.needsUpdate=true;
    }
    apply();
    return {id,name,roomId,x,z,y,range,furnishingIds,actionLabel:'Power',getPrompt(){return `Turn ${label} ${on?'off':'on'}`;},getState(){return {on};},activate(){on=!on;apply();return `${name} ${on?'on':'off'}.`;}};
  }
  const interactives=[
    powerSwitch({id:'family-tv-power',name:'Family-room television',label:'TV',roomId:'family',x:-1.58,z:-10.63,y:plan.floorY+.505,range:2.2,furnishingIds:['family-console-tv'],screen:tvScreen,lamp:tvLamp,texture:televisionImage,offColor:0x283632,onColor:0x719d8b}),
    powerSwitch({id:'office-computer-power',name:'Office computer',label:'computer',roomId:'office',x:4.963,z:-6.07,y:plan.floorY+1.141,range:1.65,furnishingIds:['office-computer','office-desk-main','office-keyboard'],screen:computerScreen,lamp:computerLamp,texture:computerImage,offColor:0x1d3027,onColor:0x54b769}),
  ];
  return {...kit.finish(),interactives,notes:[
    'The master bed, family couch and paired armchairs, console TV, office equipment and comics follow IMG_9940.jpeg. The photographed child bedroom and closet have dedicated builders.',
    'Furniture models, textiles and electronic displays are original procedural interpretations; their exact early-1980s appearance remains provisional.',
    'The child drawer chest moves 0.72 m west along the same wall to provide access beside the east-wall bed. No room geometry changes.',
    'The television and office CRT power on with Space when approached. Both start off, have no autoplay audio, and support headless rendering.',
  ]};
}
