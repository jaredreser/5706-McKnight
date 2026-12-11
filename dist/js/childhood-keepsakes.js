/* Bedroom keepsakes reconstructed from Jared's early family photographs.
 * Positions are attached to the bedroom builder's shelf, bed and carpet surfaces.
 * The south headboard faces north, so photograph-left is world east (+X).
 * All models are original geometry and optional procedural canvas textures.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildhoodKeepsakes(THREE,site,plan,anchors={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood keepsakes');
  const shelf={x:7.10,z:-1.995,width:1.27,depth:.27,upperY:1.13,lowerY:.73,...anchors.headboard};
  const bed={x:7.10,z:-3.18,width:1.02,depth:1.98,topY:.60,quilt:{z:-3.94,depth:.34,topY:.66},...anchors.bed};
  const west={x:2.65,z:-2.92,width:.30,depth:1.35,topY:1.08,...anchors.westShelf};
  const nurseryStand={id:'child-nursery-lamp-stand-1982',x:2.68,z:-3.91,topY:.82,...anchors.nursery?.lampStand};
  const sx=shelf.x-7.10,bx=bed.x-7.10,bz=bed.z+3.18;
  const room=plan.rooms.find(r=>r.id==='child');
  const eastWall=Math.max(...room.polygon.map(p=>p[0]));
  const bedEastEdge=bed.x+bed.width/2-.02;
  const fittedItems=[];
  const m={
    dark:kit.material('keepsake dark painted details',0x202421,{roughness:.64}),
    green:kit.material('soldier lamp deep green plinth and hat',0x354b3a,{roughness:.43}),
    red:kit.material('keepsake warm red paint',0xa94130,{roughness:.46}),
    redLight:kit.material('rag doll red cheeks and smile',0xc35242,{roughness:1}),
    yellow:kit.material('soldier lamp golden yellow coat',0xd9ad43,{roughness:.46}),
    blue:kit.material('soldier lamp blue uniform',0x60949c,{roughness:.45}),
    skin:kit.material('toy soldier painted cream face',0xe9d9b7,{roughness:.50}),
    white:kit.material('keepsake warm white paint',0xede5d1,{roughness:.66}),
    shade:kit.material('pleated warm yellow lamp shade',0xe8cc83,{roughness:.87,side:THREE.DoubleSide,emissive:0x6c481d,emissiveIntensity:.025}),
    brass:kit.material('keepsake small brass details',0xa18b59,{roughness:.39,metalness:.68}),
    steel:kit.material('keepsake dark metal wires',0x56574f,{roughness:.47,metalness:.50}),
    wood:kit.material('keepsake brown wood cases',0x805738,{roughness:.65}),
    paper:kit.material('keepsake old book pages',0xd6c6a0,{roughness:.96}),
    navy:kit.material('keepsake dark blue book cloth',0x34485a,{roughness:.97}),
    orange:kit.material('stuffed tiger orange plush',0xc18339,{roughness:1}),
    furDark:kit.material('stuffed tiger dark plush markings',0x302920,{roughness:1}),
    plushCream:kit.material('stuffed animal soft cream cloth',0xe4d6b7,{roughness:1}),
    yarn:kit.material('rag doll orange red yarn hair',0x9c452b,{roughness:1}),
    dollBlue:kit.material('rag doll faded blue dress',0x79959c,{roughness:1}),
    clothYellow:kit.material('yellow cloth animal printed cotton',0xcfa43a,{roughness:1}),
    clothYellowPlain:kit.material('yellow cloth animal plain folds',0xd9ae47,{roughness:1}),
    brown:kit.material('small brown plush toy',0x90623c,{roughness:1}),
    cat:kit.material('gray cat figure mottled coat',0x837e70,{roughness:.87}),
    catDark:kit.material('gray cat figure darker markings',0x5c5b52,{roughness:.90}),
    globe:kit.material('blue globe toy enamel',0x4e8fa8,{roughness:.32}),
    toyCream:kit.material('photographed upright toy cream tan finish',0xd6bd94,{roughness:.68}),
    toyKnob:kit.material('photographed upright toy red top knob',0xba4d35,{roughness:.42}),
  };
  function canvasMap(mat,draw){
    if(mat.map||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
    const c=canvas.getContext('2d');if(!c)return;draw(c,128);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;mat.map=texture;mat.needsUpdate=true;
  }
  for(const mat of [m.orange,m.plushCream,m.brown,m.dollBlue])canvasMap(mat,(c,n)=>{
    c.fillStyle='#f4f0e8';c.fillRect(0,0,n,n);
    for(let i=0;i<n;i+=3){c.fillStyle='rgba(74,58,36,.075)';c.fillRect(i,0,1,n);c.fillStyle='rgba(255,255,255,.32)';c.fillRect(0,i,n,1);}
  });
  canvasMap(m.clothYellow,(c,n)=>{
    c.fillStyle='#f4e7b7';c.fillRect(0,0,n,n);
    for(let y=8;y<n;y+=16)for(let x=7;x<n;x+=16){
      const px=x+(y%32?3:0);c.fillStyle='#bd9958';c.fillRect(px,y,1.2,5);
      c.fillStyle='#ceaa60';c.beginPath();c.arc(px-1.5,y+1,1.3,0,Math.PI*2);c.arc(px+2,y+3,1.3,0,Math.PI*2);c.fill();
    }
  });
  canvasMap(m.cat,(c,n)=>{
    c.fillStyle='#ddd8c9';c.fillRect(0,0,n,n);
    for(let i=0;i<120;i++){
      const x=(i*43)%n,y=(i*71)%n;c.fillStyle=i%3?'rgba(70,67,61,.10)':'rgba(255,255,255,.15)';
      c.fillRect(x,y,2,6+(i%6));
    }
  });

  const v=p=>new THREE.Vector3(...p);
  function blob(p,label,x,y,z,rx,ry,rz,mat,segments=16){
    const mesh=kit.mesh(p,label,new THREE.SphereGeometry(1,segments,12),mat,x,y,z);mesh.scale.set(rx,ry,rz);return mesh;
  }
  function rod(p,label,a,b,r,mat,segments=10){
    const start=v(a),end=v(b),delta=end.clone().sub(start);
    const mesh=kit.cylinder(p,label,r,r,delta.length(),...start.clone().add(end).multiplyScalar(.5).toArray(),mat,segments);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;
  }
  function tube(p,label,points,r,mat,steps=20){
    return kit.mesh(p,label,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v)),steps,r,6,false),mat);
  }
  function patch(p,label,points,mat,z=0){
    const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
    return kit.mesh(p,label,new THREE.ExtrudeGeometry(s,{depth:.001,bevelEnabled:false,steps:1}),mat,0,0,z);
  }
  function torus(p,label,x,y,z,r,t,mat,axis='z',segments=32){
    const mesh=kit.mesh(p,label,new THREE.TorusGeometry(r,t,6,segments),mat,x,y,z);
    if(axis==='y')mesh.rotation.x=Math.PI/2;if(axis==='x')mesh.rotation.y=Math.PI/2;return mesh;
  }
  function item(id,name,x,z,width,depth,height,bottom,reference,notes,extra={}){
    return kit.item({id,name,roomId:'child',x,z,width,depth,height,bottom,yaw:Math.PI,
      category:'detail',symbol:'keepsake',collide:false,photoReference:reference,eras:[1986],
      support:'bedroom furniture surface',notes,...extra});
  }
  function fitSupportedItem(object,{scale=1,facing='north',surfaceY,support,supportId,eastEdge,northEdge,southEdge}){
    // Scale about the supported base, then align the actual transformed vertices.
    // In particular, rotated soft arms must not enlarge a toy's recorded footprint.
    object.scale.setScalar(scale);object.rotation.y=({north:Math.PI,south:0,east:Math.PI/2,west:-Math.PI/2})[facing]??Math.PI;
    object.updateWorldMatrix(true,true);
    const first=new THREE.Box3().setFromObject(object,true);
    object.position.y+=plan.floorY+surfaceY-first.min.y;
    if(Number.isFinite(eastEdge))object.position.x+=eastEdge-first.max.x;
    if(Number.isFinite(northEdge))object.position.z+=northEdge-first.min.z;
    if(Number.isFinite(southEdge))object.position.z+=southEdge-first.max.z;
    object.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(object,true);
    const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
    const yaw=object.rotation.y,sideways=facing==='west'||facing==='east',width=sideways?size.z:size.x,depth=sideways?size.x:size.z;
    const co=Math.cos(yaw),si=Math.sin(yaw);
    fittedItems.push({id:object.userData.furnishingId,x:center.x,z:center.z,width,depth,height:size.y,
      bottom:bounds.min.y-plan.floorY,yaw,uniformScale:scale,facingDirection:facing,support,supportId,supportSurfaceY:surfaceY,
      placementOrigin:{x:object.position.x,y:object.position.y,z:object.position.z},
      footprint:[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]].map(([x,z])=>[center.x+x*co+z*si,center.z-x*si+z*co]),
      geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
  }
  function pleatedShade(p,label,bottom=.49,top=.70){
    const positions=[],uvs=[],indices=[],n=80;
    for(let ring=0;ring<2;ring++)for(let i=0;i<=n;i++){
      const a=i/n*Math.PI*2,r=(ring?.086:.148)+(i%2?.0035:-.0020);
      positions.push(Math.sin(a)*r,ring?top:bottom,Math.cos(a)*r);uvs.push(i/n,ring);
    }
    for(let i=0;i<n;i++){const a=i,b=i+1,c=n+2+i,d=n+1+i;indices.push(a,b,d,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
    kit.mesh(p,label+' folded fabric shade',g,m.shade);
    torus(p,label+' lower bound shade rim',0,bottom,0,.148,.0028,m.shade,'y',80);
    torus(p,label+' upper bound shade rim',0,top,0,.086,.0023,m.shade,'y',80);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;rod(p,label+' fine shade support',[0,.493,0],[Math.sin(a)*.136,.493,Math.cos(a)*.136],.0018,m.steel,6);
    }
  }
  function soldierLamp({id,name,x,z,bottom,blue=false,eras=[1986],support,supportId,eraBasis,facing='north',reference,notes}){
    const p=item(id,name,x,z,.312,.312,.706,bottom,reference??(blue?'IMG_9948.jpeg':'IMG_9956.jpeg'),
      notes??(blue?'Blue uniform, red cap, white band and yellow pleated shade follow the close photograph. Position on west shelf is inferred.':'Yellow drummer, green hat and base, front drum and pleated yellow shade follow the headboard photograph.'),{eras,eraBasis});
    const base=kit.cylinder(p,'round dark soldier lamp base',.092,.103,.022,0,.011,0,m.dark,32);base.scale.z=.86;
    kit.box(p,'green rectangular soldier plinth',.132,.025,.086,0,.034,0,m.green);
    for(const side of [-1,1]){
      kit.cylinder(p,'toy soldier high black boot',.020,.023,.128,side*.029,.112,0,m.dark,14);
      blob(p,'toy soldier rounded boot toe',side*.029,.056,.018,.024,.020,.036,m.dark);
      kit.cylinder(p,'toy soldier golden trouser leg',.019,.019,.055,side*.029,.203,0,m.yellow,12);
    }
    kit.cylinder(p,'painted soldier jacket',.053,.049,.142,0,.298,0,blue?m.blue:m.yellow,20);
    kit.cylinder(p,'toy soldier neck',.018,.018,.024,0,.380,0,m.skin,12);
    blob(p,'round painted toy soldier face',0,.415,.002,.048,.048,.043,m.skin);
    for(const side of [-1,1]){
      blob(p,'painted toy soldier eye',side*.015,.424,.041,.0039,.0046,.0028,m.dark,12);
      blob(p,'painted toy soldier ear',side*.046,.413,.001,.008,.012,.010,m.skin,12);
    }
    blob(p,'round red painted nose',0,.412,.046,.006,.006,.005,m.red,12);
    tube(p,'toy soldier painted smile',[[-.013,.399,.042],[0,.396,.045],[.013,.399,.042]],.0018,m.dark,10);
    kit.cylinder(p,'white toy soldier hair and hat band',.047,.047,.018,0,.453,0,m.white,24);
    if(blue){
      kit.cylinder(p,'red soldier cap',.025,.043,.041,0,.483,0,m.red,24);
      for(const side of [-1,1]){
        blob(p,'brass toy soldier shoulder',side*.063,.352,0,.019,.023,.020,m.brass);
        rod(p,'blue soldier straight sleeve',[side*.064,.334,0],[side*.063,.236,.006],.015,m.blue);
        blob(p,'blue soldier cream hand',side*.063,.218,.007,.017,.019,.016,m.skin);
      }
      for(const y of [.270,.305,.339])kit.box(p,'blue jacket black horizontal braid',.054,.008,.005,0,y,.050,m.dark);
      kit.box(p,'soldier black belt',.101,.022,.014,0,.241,.042,m.dark);
      kit.box(p,'soldier brass belt buckle',.017,.016,.006,0,.241,.052,m.brass);
    }else{
      kit.cylinder(p,'green drummer hat brim',.056,.056,.009,0,.470,0,m.green,24);
      kit.cylinder(p,'tapered green drummer hat',.020,.039,.065,0,.501,0,m.green,24);
      for(const side of [-1,1]){
        rod(p,'drummer yellow upper sleeve',[side*.058,.346,0],[side*.073,.303,.043],.017,m.yellow);
        rod(p,'drummer yellow bent forearm',[side*.073,.303,.043],[side*.040,.300,.088],.016,m.yellow);
        blob(p,'drummer cream hand',side*.033,.302,.091,.015,.013,.013,m.skin,12);
        rod(p,'wood drum stick',[side*.033,.305,.100],[-side*.010,.293,.133],.003,m.wood,6);
      }
      kit.cylinder(p,'small drummer white drum',.046,.046,.057,0,.266,.092,m.white,24);
      kit.cylinder(p,'drum upper dark hoop',.049,.049,.006,0,.296,.092,m.dark,24);
      kit.cylinder(p,'drum lower dark hoop',.049,.049,.006,0,.235,.092,m.dark,24);
      for(let i=0;i<5;i++)patch(p,'drum red triangular decoration',[[i*.018-.045,.289],[i*.018-.036,.247],[i*.018-.027,.289]],m.red,.136);
      for(const y of [.305,.330,.354])blob(p,'drummer black coat button',0,y,.052,.0038,.0038,.002,m.dark,10);
    }
    rod(p,'lamp central stem',[0,.46,0],[0,.563,0],.005,m.brass);
    pleatedShade(p,blue?'blue soldier lamp':'yellow drummer lamp');
    tube(p,'short lamp cord resting on shelf',[[.024,.016,-.040],[.045,.004,-.083],[.067,.003,-.114]],.0025,m.dark,12);
    fitSupportedItem(p,{scale:.82,facing,surfaceY:bottom,
      support:support??(blue?'west shelf top':'south headboard upper shelf'),supportId:supportId??(blue?'child-shelf':'child-headboard-shelves')});
  }
  soldierLamp({id:'child-yellow-drummer-lamp',name:'Yellow drummer soldier lamp',x:7.51+sx,z:shelf.z,bottom:shelf.upperY});
  soldierLamp({id:'child-blue-soldier-lamp',name:'Blue soldier lamp',x:west.x,z:west.z,bottom:west.topY,blue:true,eras:[1986]});
  soldierLamp({id:'child-blue-soldier-lamp-1982',name:'Blue soldier lamp beside the changing dresser in 1982',x:nurseryStand.x,z:nurseryStand.z,bottom:nurseryStand.topY,blue:true,eras:[1982],facing:'east',reference:'IMG_0043.jpeg',
    support:'small pale cabinet beside the changing dresser',supportId:nurseryStand.id,eraBasis:'The supplied infant-era photograph shows the blue soldier lamp on the separate pale support beside the changing surface.',
    notes:'The existing blue soldier lamp faces into the room from the pale cabinet beside the photographed changing dresser. Its earlier close-up supplies the finer paint and shade details.'});
  soldierLamp({id:'child-yellow-drummer-lamp-1982',name:'Yellow drummer lamp on the drawer chest in 1982',x:5.98,z:-4.45,bottom:.82,eras:[1982],
    support:'north drawer chest top, inferred 1982 placement',supportId:'child-drawers',eraBasis:'The retained lamp uses an inferred supported position on the existing drawer chest; the new photograph establishes the west-wall changing furniture and blue lamp.'});

  function boat(id,name,x,{sailing=false}={}){
    const p=item(id,name,x+sx,shelf.z,.244,.104,.280,shelf.upperY,'IMG_9956.jpeg','Small painted model boat on the upper headboard shelf. Fine rigging and hull proportions are inferred.');
    const points=[[-.113,0],[-.098,-.038],[.060,-.038],[.116,0],[.060,.038],[-.098,.038]];
    const hull=new THREE.Shape();points.forEach(([x,z],i)=>i?hull.lineTo(x,z):hull.moveTo(x,z));hull.closePath();
    const g=new THREE.ExtrudeGeometry(hull,{depth:.038,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1,steps:1});g.rotateX(Math.PI/2);g.translate(0,.045,0);
    kit.mesh(p,'painted white model boat hull',g,m.white);
    rod(p,'red boat sheer line',[-.097,.045,.039],[.067,.045,.039],.003,m.red,6);
    rod(p,'dark blue lower hull line',[-.099,.014,.032],[.072,.014,.032],.003,m.navy,6);
    kit.box(p,'brown model boat deck',.174,.008,.057,-.014,.049,0,m.wood);
    if(sailing){
      rod(p,'little sailboat mast',[.020,.050,0],[.020,.240,0],.003,m.wood,6);
      patch(p,'red triangular model sail',[[.018,.228],[.018,.067],[-.073,.067]],m.red,.002);
      patch(p,'small cream jib',[[.028,.202],[.028,.067],[.095,.067]],m.white,.004);
      tube(p,'little boat rigging',[[-.098,.053,0],[.020,.238,0],[.100,.054,0]],.0011,m.dark,10);
      for(const x of [-.060,-.022,.022,.061])blob(p,'tiny painted hull motif',x,.032,.043,.006,.004,.0018,x<0?m.blue:m.red,10);
    }else{
      kit.box(p,'model tug white cabin',.070,.064,.052,-.035,.084,0,m.white);
      kit.box(p,'model tug red cabin roof',.082,.008,.061,-.035,.120,0,m.red);
      for(const x of [-.057,-.031])kit.box(p,'model tug dark cabin window',.012,.022,.002,x,.090,.027,m.dark);
      kit.cylinder(p,'model tug little stack',.008,.008,.048,-.021,.144,0,m.dark,10);
      rod(p,'model boat brown mast',[.045,.056,0],[.045,.269,0],.0035,m.wood,8);
      for(const y of [.146,.196,.238])rod(p,'little mast cross bar',[.006,y,0],[.073,y,0],.0025,m.wood,6);
      tube(p,'fine model boat side rigging',[[-.100,.055,0],[.045,.265,0],[.100,.055,0]],.0011,m.dark,10);
      blob(p,'red buoy on boat deck',.073,.061,.014,.017,.016,.014,m.red,12);
    }
  }
  boat('child-model-tug','Small red and white model boat',7.245);
  boat('child-model-sailboat','Little painted sailboat',6.795,{sailing:true});
  {
    const p=item('child-small-wood-case','Small handled shelf case',6.995+sx,shelf.z,.160,.100,.145,shelf.upperY,'IMG_9956.jpeg','Small brown case between the model boats; finish and latch details are inferred.');
    kit.box(p,'brown shelf case body',.155,.113,.088,0,.0565,0,m.wood);
    kit.box(p,'shelf case raised lid',.158,.014,.092,0,.120,0,m.wood);
    for(const y of [.018,.101])kit.box(p,'thin brass case band',.160,.003,.003,0,y,.046,m.brass);
    for(const x of [-.059,.059])kit.box(p,'vertical brass case strap',.003,.105,.003,x,.059,.046,m.brass);
    kit.box(p,'tiny shelf case latch',.013,.017,.004,0,.098,.049,m.brass);
    const handle=torus(p,'small case carrying handle',0,.133,0,.018,.0028,m.brass);handle.scale.y=.55;
  }
  {
    const p=item('child-gray-cat-figure','Gray cat figure',6.595+sx,shelf.z,.144,.132,.302,shelf.upperY,'IMG_9956.jpeg','A seated gray cat figure is visible at the right end of the photographed headboard.');
    blob(p,'seated gray cat body',0,.114,0,.046,.105,.050,m.cat);
    blob(p,'gray cat haunches',0,.063,-.009,.057,.057,.049,m.cat);
    for(const s of [-1,1])blob(p,'cat front paw',s*.020,.015,.034,.017,.014,.034,m.cat);
    blob(p,'gray cat alert head',0,.229,.012,.045,.045,.039,m.cat);
    for(const s of [-1,1]){
      const ear=kit.cylinder(p,'gray cat pointed ear',0,.017,.050,s*.029,.274,.003,m.cat,4);ear.rotation.z=-s*.18;
      blob(p,'cat gold eye',s*.017,.234,.046,.007,.0045,.0025,m.brass,10);
      blob(p,'cat eye pupil',s*.017,.234,.048,.0017,.0038,.001,m.dark,10);
    }
    blob(p,'cat pale muzzle',0,.217,.048,.019,.013,.009,m.plushCream,12);
    blob(p,'cat dark nose',0,.222,.056,.004,.003,.002,m.dark,10);
    tube(p,'cat curled tail',[[-.038,.033,-.023],[-.067,.023,.008],[-.061,.019,.048],[-.032,.016,.057]],.010,m.cat,24);
    for(const y of [.090,.123,.155])tube(p,'cat subtle tabby marking',[[-.040,y,.019],[-.025,y+.010,.045],[0,y+.012,.050]],.0027,m.catDark,12);
  }
  {
    const p=item('child-blue-globe-toy','Blue globe toy on a stand',7.51+sx,shelf.z-.015,.166,.142,.298,shelf.lowerY,'IMG_9956.jpeg','Blue orb and little suspended details on a round colorful stand, interpreted from the small object at the shelf’s left.');
    kit.cylinder(p,'blue globe toy round base',.069,.073,.018,0,.009,0,m.blue,28);
    kit.cylinder(p,'globe toy red base band',.069,.070,.009,0,.024,0,m.red,28);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;blob(p,'globe stand painted cream fleck',Math.sin(a)*.062,.026,Math.cos(a)*.062,.004,.003,.003,m.white,8);
    }
    for(const s of [-1,1])rod(p,'brown globe stand upright',[s*.056,.029,0],[s*.056,.228,0],.0045,m.wood,8);
    rod(p,'blue globe toy crossbar',[-.065,.224,0],[.065,.224,0],.0035,m.brass,8);
    blob(p,'glossy blue globe',0,.247,0,.041,.041,.041,m.globe,18);
    kit.cylinder(p,'globe top finial',.003,.004,.012,0,.292,0,m.brass,8);
    for(const s of [-1,1]){
      for(const offset of [-.012,.012])rod(p,'globe toy fine hanging string',[s*.056,.221,offset],[s*.054,.083,offset],.0012,m.white,5);
      const disk=kit.cylinder(p,'small suspended globe toy cradle',.022,.019,.008,s*.054,.079,0,m.yellow,12);disk.scale.z=.70;
      blob(p,'little blue suspended toy shape',s*.054,.091,0,.009,.011,.009,m.blue,10);
    }
    rod(p,'globe toy angled support',[-.052,.030,0],[0,.181,0],.003,m.red,6);
  }
  {
    const p=item('child-headboard-books','Books behind the pillow',7.255+sx,shelf.z-.015,.244,.164,.055,shelf.lowerY,'IMG_9956.jpeg','Small stack of books on the lower headboard shelf; no invented publication titles.');
    for(let i=0;i<3;i++){
      const w=.232-i*.015,d=.15-i*.008,y=.009+i*.017;
      kit.box(p,'old book page block',w-.008,.012,d,0,y,0,m.paper);
      for(const yy of [y-.007,y+.007])kit.box(p,'cloth book cover',w,.002,d+.006,0,yy,0,[m.navy,m.red,m.wood][i]);
      kit.box(p,'book cloth spine',w,.016,.005,0,y,.075-i*.004,[m.navy,m.red,m.wood][i]);
    }
  }
  {
    const p=item('child-pale-owl','Pale owl keepsake',6.985+sx,shelf.z-.015,.170,.130,.232,shelf.lowerY,'IMG_9956.jpeg','Small pale owl-like figure on the lower headboard shelf, beside the radio.');
    blob(p,'pale owl pear-shaped body',0,.104,0,.061,.100,.047,m.plushCream);
    blob(p,'pale owl rounded head',0,.177,.012,.061,.046,.044,m.plushCream);
    for(const side of [-1,1]){
      const wing=blob(p,'folded owl wing',side*.052,.103,0,.018,.071,.037,m.white);wing.rotation.z=-side*.18;
      blob(p,'owl pale facial disk',side*.025,.181,.045,.025,.029,.009,m.white,14);
      blob(p,'owl small dark eye',side*.022,.183,.053,.0055,.006,.002,m.wood,10);
      const ear=kit.cylinder(p,'owl little ear tuft',0,.012,.030,side*.040,.211,.006,m.plushCream,4);ear.rotation.z=-side*.18;
    }
    const beak=kit.cylinder(p,'owl small beak',0,.006,.018,0,.167,.058,m.wood,4);beak.rotation.x=Math.PI/2;
    for(const side of [-1,1])blob(p,'owl little foot',side*.022,.006,.019,.015,.006,.019,m.wood,10);
  }
  {
    const p=item('child-bedside-radio','Reddish bedside radio clock',6.720+sx,shelf.z-.015,.227,.102,.105,shelf.lowerY,'IMG_9956.jpeg','Low red-brown radio or alarm-clock case with a dark front and cream square control, as visible beside the owl.');
    kit.box(p,'red brown clock radio case',.221,.075,.088,0,.042,0,m.red);
    blob(p,'gently rounded radio top',0,.081,0,.111,.019,.044,m.red);
    kit.box(p,'radio long dark front inset',.191,.043,.005,0,.049,.046,m.dark);
    kit.box(p,'radio small cream control panel',.037,.027,.006,-.068,.048,.051,m.white);
    for(let i=0;i<12;i++)kit.box(p,'fine clock radio speaker grille',.002,.027,.002,.005+i*.005,.048,.051,m.steel);
    kit.box(p,'radio tuning scale',.057,.004,.003,.014,.063,.053,m.brass);
    kit.box(p,'radio top switch',.025,.006,.016,-.061,.101,-.006,m.dark);
  }

  function ellipsoidStripe(p,label,c,rx,ry,rz,points,r,mat=m.furDark){
    const q=points.map(([x,y])=>[c[0]+x,c[1]+y,c[2]+rz*Math.sqrt(Math.max(.01,1-x*x/(rx*rx)-y*y/(ry*ry)))+.002]);
    return tube(p,label,q,r,mat,16);
  }
  // The larger toys sit along the bed's east edge, with readable faces looking
  // west into the room. The small brown companion rests beyond the bed foot.
  {
    const p=item('child-stuffed-tiger','Large orange and black stuffed tiger',7.285+bx,-3.405+bz,.510,.365,.570,bed.topY,'IMG_9955.jpeg','Large orange tiger with dark stripes and broad white muzzle. Seated at the bed’s east edge, facing west into the room as requested.');
    blob(p,'stuffed tiger round orange torso',0,.202,0,.155,.188,.121,m.orange,20);
    for(const s of [-1,1]){
      blob(p,'tiger seated foot',s*.095,.044,.102,.069,.044,.081,m.orange);
      const arm=blob(p,'tiger floppy arm',s*.163,.185,.017,.055,.128,.059,m.orange);arm.rotation.z=s*.18;
      blob(p,'tiger dark ear outer',s*.123,.503,.002,.047,.049,.031,m.furDark);
      blob(p,'tiger warm ear inside',s*.123,.503,.023,.029,.031,.013,m.orange);
    }
    blob(p,'tiger dark plush head ruff',0,.407,-.009,.181,.151,.103,m.furDark,20);
    blob(p,'tiger orange round head',0,.418,.038,.153,.130,.104,m.orange,20);
    for(const s of [-1,1]){
      blob(p,'tiger large white cheek',s*.064,.370,.125,.079,.067,.041,m.plushCream,18);
      blob(p,'tiger eye cream patch',s*.062,.450,.126,.028,.027,.016,m.plushCream,14);
      blob(p,'tiger dark button eye',s*.062,.450,.140,.010,.013,.005,m.dark,12);
      blob(p,'tiger eye glint',s*.059,.454,.145,.0025,.003,.001,m.white,8);
      for(let i=0;i<3;i++)blob(p,'tiger stitched whisker dot',s*(.050+i*.018),.372-(i%2)*.015,.166,.0025,.0025,.001,m.furDark,8);
    }
    blob(p,'tiger broad dark nose',0,.397,.163,.038,.024,.014,m.furDark);
    tube(p,'tiger small stitched red mouth',[[-.025,.340,.156],[0,.349,.163],[.025,.340,.156]],.004,m.redLight,14);
    for(const s of [-1,1]){
      for(const y of [.12,.20,.28])ellipsoidStripe(p,'tiger curving body stripe',[0,.202,0],.155,.188,.121,[[s*.147,y-.202-.016],[s*.109,y-.202],[s*.072,y-.202+.010]],.008);
      for(const y of [.425,.467,.493])ellipsoidStripe(p,'tiger tapered cheek stripe',[0,.418,.038],.153,.130,.104,[[s*.140,y-.418-.013],[s*.111,y-.418],[s*.084,y-.418+.008]],.0065);
      for(const z of [.078,.113])tube(p,'tiger foot dark stripe',[[s*.145,.061,z],[s*.100,.082,z],[s*.052,.061,z]],.005,m.furDark,12);
    }
    for(const x of [-.046,0,.046])ellipsoidStripe(p,'tiger forehead stripe',[0,.418,.038],.153,.130,.104,[[x*.70,.117],[x,.097],[x*.82,.073]],.007);
    tube(p,'tiger curled plush tail',[[-.120,.046,-.059],[-.198,.040,-.085],[-.226,.027,-.018],[-.196,.023,.042]],.018,m.orange,24);
    for(const t of [0,1,2])blob(p,'dark tiger tail band',-.198-t*.008,.036-t*.004,-.067+t*.037,.020,.017,.011,m.furDark,12);
    blob(p,'small dark tiger belly spot',0,.225,.122,.021,.025,.004,m.furDark,12);
    fitSupportedItem(p,{facing:'west',surfaceY:bed.topY,support:'yellow mattress',supportId:'child-bed',eastEdge:bedEastEdge,southEdge:bed.z+.28});
  }
  {
    const p=item('child-red-yarn-rag-doll','Red yarn-haired rag doll',6.820+bx,-3.490+bz,.310,.274,.490,bed.topY,'IMG_9955.jpeg','Cloth rag doll with orange-red yarn hair, rosy cheeks, stitched smile and a faded blue dress.');
    for(const s of [-1,1]){
      blob(p,'rag doll cream seated leg',s*.051,.034,.063,.032,.030,.080,m.plushCream);
      for(let i=0;i<4;i++)kit.box(p,'rag doll red stocking stripe',.054,.004,.009,s*.051,.058,.031+i*.020,m.redLight);
      blob(p,'rag doll black shoe',s*.051,.027,.121,.036,.025,.028,m.dark);
      const arm=blob(p,'rag doll floppy cloth arm',s*.102,.201,.011,.030,.091,.029,m.plushCream);arm.rotation.z=s*.20;
    }
    const dress=kit.cylinder(p,'rag doll flared faded blue skirt',.062,.105,.153,0,.125,0,m.dollBlue,18);dress.scale.z=.70;
    blob(p,'rag doll dress bodice',0,.237,0,.075,.065,.048,m.dollBlue);
    blob(p,'rag doll soft cream face',0,.357,.010,.091,.091,.050,m.plushCream,20);
    for(const s of [-1,1]){
      blob(p,'rag doll painted rosy cheek',s*.052,.338,.056,.019,.016,.0025,m.redLight,12);
      blob(p,'rag doll black button eye',s*.032,.378,.057,.011,.013,.0025,m.dark,12);
      for(let i=0;i<3;i++)rod(p,'rag doll stitched eyelash',[s*.032,.386,.060],[s*(.033+i*.010),.398+i*.002,.061],.0013,m.dark,5);
    }
    patch(p,'rag doll small red triangle nose',[[-.010,.357],[.011,.357],[0,.347]],m.redLight,.062);
    tube(p,'rag doll broad stitched smile',[[-.030,.326,.058],[0,.312,.062],[.030,.326,.058]],.004,m.redLight,18);
    for(let i=0;i<22;i++){
      const x=-.105+i*.010,y=.411+Math.sqrt(Math.max(0,.011-(x*x)))*.32;
      tube(p,'rag doll individual red yarn lock',[[x*.73,.435,0],[x,y,.031],[x*1.12,.347-i%3*.019,.026],[x*1.14,.251+i%4*.014,.014]],.0053,m.yarn,16);
    }
    for(let i=0;i<7;i++)tube(p,'rag doll yarn top tuft',[[-.035+i*.011,.435,0],[-.037+i*.010,.466+(i%3)*.006,.013],[-.025+i*.010,.450,.028]],.0048,m.yarn,12);
    for(let i=0;i<5;i++){
      const x=-.062+i*.031;blob(p,'rag doll white gathered collar',x,.280,.033,.019,.020,.012,m.white,12);
    }
    kit.box(p,'rag doll pale apron',.116,.102,.006,0,.170,.056,m.plushCream);
    for(let i=0;i<5;i++)kit.box(p,'rag doll apron fine blue stripe',.003,.099,.002,-.046+i*.023,.170,.060,m.dollBlue);
    fitSupportedItem(p,{facing:'west',surfaceY:bed.topY,support:'yellow mattress',supportId:'child-bed',eastEdge:bedEastEdge,southEdge:bed.z-.225});
  }
  {
    const p=item('child-yellow-cloth-animal','Yellow floppy cloth animal',7.180+bx,-3.910+bz,.328,.270,.460,bed.quilt?.topY??.66,'IMG_9955.jpeg','Yellow printed-cloth animal with long drooping ears and a gathered dress. Its precise species is not established by the photograph.');
    for(const s of [-1,1])blob(p,'yellow cloth toy soft foot',s*.050,.023,.060,.038,.023,.065,m.clothYellowPlain);
    const skirt=kit.cylinder(p,'yellow toy gathered cloth skirt',.058,.119,.180,0,.115,-.003,m.clothYellow,24);skirt.scale.z=.69;
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;rod(p,'yellow skirt gathered fold',[Math.sin(a)*.060,.200,Math.cos(a)*.040],[Math.sin(a)*.113,.036,Math.cos(a)*.075],.0024,m.clothYellowPlain,6);
    }
    blob(p,'yellow cloth toy upper body',0,.237,0,.071,.073,.048,m.clothYellow);
    const head=blob(p,'yellow cloth toy leaning round head',.031,.365,.010,.087,.075,.057,m.clothYellow,20);head.rotation.z=-.22;
    blob(p,'yellow cloth toy soft projecting muzzle',.060,.332,.061,.050,.037,.040,m.clothYellowPlain);
    for(const s of [-1,1]){
      const ear=blob(p,'yellow cloth toy drooping long ear',.031+s*.067,.320,-.011,.024,.090,.019,m.clothYellowPlain);ear.rotation.z=s*.22-.18;
      const arm=blob(p,'yellow cloth toy floppy arm',s*.081,.220,.018,.022,.073,.023,m.clothYellowPlain);arm.rotation.z=s*.21;
    }
    torus(p,'yellow toy reddish eye surround',.032,.381,.064,.014,.0035,m.redLight,'z',20);
    blob(p,'yellow toy dark button eye',.032,.381,.066,.010,.012,.003,m.dark,12);
    blob(p,'yellow toy small mouth',.079,.320,.092,.011,.008,.002,m.redLight,10);
    patch(p,'yellow floppy cap fold',[[-.034,.421],[.113,.424],[.054,.451]],m.clothYellowPlain,-.004);
    kit.box(p,'yellow dress gathered waistband',.117,.017,.095,0,.210,0,m.clothYellowPlain);
    for(const s of [-1,1]){
      const bow=blob(p,'yellow cloth toy waist bow',s*.028,.213,.055,.033,.014,.008,m.clothYellowPlain);bow.rotation.z=s*.35;
    }
    const quilt=bed.quilt??{z:-3.94+bz,depth:.34,topY:.66};
    fitSupportedItem(p,{facing:'west',surfaceY:quilt.topY,support:'folded quilt',supportId:'child-patchwork-quilt',eastEdge:bedEastEdge,northEdge:quilt.z-quilt.depth/2+.014});
  }
  {
    const p=item('child-small-brown-plush','Small brown plush toy',6.820+bx,bed.z-bed.depth/2-.24,.236,.184,.280,.006,'IMG_9955.jpeg','Small brown plush companion based on the partially visible soft toy. It sits on the carpet against the east wall beyond the bed foot, facing west, so the quilt and pillow remain clear.',{eras:[1982,1986],eraBasis:'Floor-supported toy outside either sleeping surface; exact ownership date is unknown.'});
    blob(p,'small brown plush rounded body',0,.105,0,.072,.087,.053,m.brown);
    blob(p,'small brown plush round head',0,.207,.010,.073,.064,.052,m.brown);
    for(const s of [-1,1]){
      blob(p,'brown plush round ear',s*.057,.250,.001,.026,.025,.016,m.brown);
      blob(p,'brown plush darker ear center',s*.057,.250,.016,.015,.014,.003,m.wood,12);
      blob(p,'brown plush little arm',s*.079,.111,.015,.029,.053,.030,m.brown);
      blob(p,'brown plush seated foot',s*.041,.025,.040,.038,.025,.049,m.brown);
      blob(p,'brown plush dark eye',s*.024,.218,.059,.006,.007,.002,m.dark,10);
    }
    blob(p,'brown plush lighter muzzle',0,.190,.060,.036,.024,.018,m.plushCream,14);
    blob(p,'brown plush round nose',0,.200,.076,.011,.008,.004,m.dark,12);
    fitSupportedItem(p,{facing:'west',surfaceY:.006,support:'bedroom carpet beyond bed foot',supportId:'child-photo-carpet',eastEdge:eastWall-.08});
  }

  {
    const p=item('child-cream-upright-toy','Cream upright toy with red top and yellow curved piece',6.28+bx,-2.55+bz,.25,.18,.33,.006,'IMG_9962.jpeg',
      'The small object beside the bed has a cream/tan upright, a red rounded top and a yellow curved piece. Its hidden faces, dimensions and placement are estimated. No brand or operating mechanism is assigned.',
      {eras:[1986],support:'bedroom carpet beside bed',supportId:'child-photo-carpet',identity:'unidentified photographed upright toy',eraBasis:'Visible with the later-childhood racing layout; assigned to 1986.'});
    kit.box(p,'upright toy broad cream base',.205,.029,.145,0,.0145,0,m.toyCream);
    kit.box(p,'upright toy thin dark base seam',.183,.003,.126,0,.030,0,m.wood);
    kit.box(p,'upright toy tall cream post',.042,.250,.040,-.062,.155,-.019,m.toyCream);
    blob(p,'upright toy photographed red top knob',-.062,.299,-.019,.024,.024,.024,m.toyKnob,18);
    // Small face marks are visible but do not establish whether these are
    // holes, fasteners or painted detail, so they remain shallow dark insets.
    for(const y of [.088,.143,.207,.250])kit.box(p,'upright toy small dark face mark',.006,.009,.001,-.062,y,.0016,m.wood);
    for(const x of [.011,.080])kit.box(p,'upright toy short cream arch side',.023,.111,.049,x,.087,.012,m.toyCream);
    kit.box(p,'upright toy cream bridge over open recess',.093,.024,.049,.0455,.154,.012,m.toyCream);
    kit.box(p,'upright toy small cream foreground block',.036,.038,.031,-.005,.049,.052,m.toyCream);
    tube(p,'upright toy yellow curved piece',[
      [.081,.113,.008],[.111,.147,.008],[.113,.185,.007],
      [.094,.208,.004],[.068,.207,.003],[.060,.188,.004]
    ],.007,m.yellow,24);
    blob(p,'upright toy yellow curve rounded end',.060,.188,.004,.007,.007,.007,m.yellow,10);
    fitSupportedItem(p,{facing:'west',surfaceY:.006,support:'bedroom carpet beside bed',supportId:'child-photo-carpet'});
  }

  const result=kit.finish();
  // The shared kit records nominal dimensions before batching. Replace just the
  // resized/reoriented records with the matching visible geometry measurements.
  for(const fitted of fittedItems)Object.assign(result.items.find(item=>item.id===fitted.id),fitted);
  result.group.userData={...result.group.userData,photoReferences:['IMG_9956.jpeg','IMG_9955.jpeg','IMG_9948.jpeg','IMG_9962.jpeg'],
    northFacing:true,headboardSide:'south',lampScale:.82,plushFacing:'west',supportAnchors:{headboard:shelf,bed,westShelf:west,carpetTopY:.006,eastWall},
    note:'Photographed keepsakes and toys; dimensions and unobserved surfaces are modeled estimates. No family portraits are used as textures.'};
  return {...result,notes:[
    'Jared faces north while sitting on the bed, so the photographed headboard and its keepsakes stand on the south side. Photograph-left maps to world east.',
    'Yellow drummer and blue soldier lamps, four plush toys, two boats, handled case, gray cat, pale owl, globe toy, books and radio follow the supplied photographs.',
    'Both soldier lamps are 82% of their previous size, scaled about their supported shelf bases.',
    'All four plush faces look west from the east side of the room. Tiger and rag doll sit on the mattress, yellow cloth animal on the quilt, and small brown companion on the carpet beyond the bed foot.',
    'A small cream/tan upright toy with a red top and yellow curved piece rests on the carpet beside the bed in 1986. Its identity and hidden construction remain unspecified.',
    'Visible transformed vertex bounds determine the resized lamps and relocated plush footprints and heights. They add no separate walking collision volumes.',
    'In 1982 the later headboard keepsakes and mattress/quilt-supported toys are hidden. The blue soldier lamp rests on the pale cabinet beside the changing dresser shown in IMG_0043. The yellow drummer lamp uses an inferred position on the existing north drawer chest. The floor-supported brown toy remains.',
    'Toy identities, exact dimensions, reverse sides and the blue lamp’s resting location remain inferred.',
  ]};
}
