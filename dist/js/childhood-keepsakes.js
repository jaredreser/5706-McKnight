/* Bedroom keepsakes reconstructed from Jared's early family photographs.
 * Positions are attached to the bedroom builder's shelf, bed and carpet surfaces.
 * The south headboard faces north, so photograph-left is world east (+X).
 * All models are original geometry and optional procedural canvas textures.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {childhoodCribMattress} from './childhood-crib.js';

export function buildChildhoodKeepsakes(THREE,site,plan,anchors={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood keepsakes');
  const shelf={x:7.10,z:-1.995,width:1.27,depth:.27,upperY:1.13,lowerY:.73,...anchors.headboard};
  const bed={x:7.10,z:-3.18,width:1.02,depth:1.98,topY:.60,quilt:{z:-3.94,depth:.34,topY:.66},...anchors.bed};
  const west={x:2.63,z:-2.984,width:.36,depth:1.69,topY:1.44,...anchors.westShelf};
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
    cat:kit.material('gray long eared figure mottled coat',0x837e70,{roughness:.87}),
    catDark:kit.material('gray long eared figure darker grooves',0x5c5b52,{roughness:.90}),
    animalPale:kit.material('gray long eared figure pale fur ridges',0xb8b4aa,{roughness:.90}),
    globe:kit.material('blue globe toy enamel',0x4e8fa8,{roughness:.32}),
    lateYellow:kit.material('1987 drummer photographed golden yellow coat',0xe2b044,{roughness:.46}),
    lateShade:kit.material('1987 drummer photographed yellow shade',0xe9c468,{roughness:.87,side:THREE.DoubleSide,emissive:0x6c481d,emissiveIntensity:.025}),
    caseDark:kit.material('photographed handled case dark brown finish',0x4e3226,{roughness:.56}),
    caseTrim:kit.material('photographed handled case pale edge binding',0xc8b99c,{roughness:.62}),
    caseFace:kit.material('photographed handled case worn figured face',0x78624f,{roughness:.90,wood:false}),
    radioCase:kit.material('photographed radio deep red brown casing',0x71372a,{roughness:.40}),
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
      category:'detail',symbol:'keepsake',collide:false,photoReference:reference,eras:[1987],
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
  function fitHeadboardItem(p,surfaceY){
    fitSupportedItem(p,{surfaceY,support:surfaceY===shelf.upperY?'south headboard upper shelf':'south headboard lower shelf',supportId:'child-headboard-shelves'});
  }
  function pleatedShade(p,label,bottom=.49,top=.70,shadeMaterial=m.shade,profile=null){
    const positions=[],uvs=[],indices=[],n=80,lowerRadius=profile?.lowerRadius??.148,upperRadius=profile?.upperRadius??.086;
    for(let ring=0;ring<2;ring++)for(let i=0;i<=n;i++){
      const a=i/n*Math.PI*2,r=(ring?upperRadius:lowerRadius)+(i%2?.0035:-.0020);
      positions.push(Math.sin(a)*r,ring?top:bottom+(profile?(i%2?-.002:.002):0),Math.cos(a)*r);uvs.push(i/n,ring);
    }
    for(let i=0;i<n;i++){const a=i,b=i+1,c=n+2+i,d=n+1+i;indices.push(a,b,d,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
    if(profile){
      const folds=g.toNonIndexed();folds.computeVertexNormals();g.dispose();kit.mesh(p,label+' folded fabric shade',folds,shadeMaterial);
      const edge=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=lowerRadius+(i%2?.0035:-.0020);edge.push(new THREE.Vector3(Math.sin(a)*r,bottom+(i%2?-.002:.002),Math.cos(a)*r));}
      kit.mesh(p,label+' scalloped bound lower shade edge',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge,true),160,.0028,6,true),shadeMaterial);
    }else{
      kit.mesh(p,label+' folded fabric shade',g,shadeMaterial);
      torus(p,label+' lower bound shade rim',0,bottom,0,lowerRadius,.0028,shadeMaterial,'y',80);
    }
    torus(p,label+' upper bound shade rim',0,top,0,upperRadius,.0023,shadeMaterial,'y',80);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3,supportY=profile?bottom+.003:.493,supportRadius=profile?lowerRadius-.012:.136;
      rod(p,label+' fine shade support',[0,supportY,0],[Math.sin(a)*supportRadius,supportY,Math.cos(a)*supportRadius],.0018,m.steel,6);
    }
  }
  function soldierLamp({id,name,x,z,bottom,blue=false,eras=[1987],support,supportId,eraBasis,facing='north',reference,notes,portraitDetail=false}){
    const p=item(id,name,x,z,.312,.312,.706,bottom,reference??(blue?'IMG_9948.jpeg':'IMG_9956.jpeg'),
      notes??(blue?'Blue uniform, red cap, white band and yellow pleated shade follow the close photograph. The 1987 lamp sits on the north desk.':'Yellow drummer, green hat and base, front drum and pleated yellow shade follow the headboard photograph.'),{eras,eraBasis});
    const yellowPaint=portraitDetail?m.lateYellow:m.yellow;
    if(portraitDetail){
      kit.box(p,'1987 drummer broad dark rectangular base',.188,.014,.129,0,.007,0,m.dark);
      kit.box(p,'1987 drummer inset upper base step',.162,.010,.108,0,.019,0,m.dark);
    }else{
      const base=kit.cylinder(p,'round dark soldier lamp base',.092,.103,.022,0,.011,0,m.dark,32);base.scale.z=.86;
    }
    kit.box(p,'green rectangular soldier plinth',.132,.025,.086,0,.034,0,m.green);
    const baseParts=[...p.children],figureStart=p.children.length,headParts=[];
    for(const side of [-1,1]){
      kit.cylinder(p,'toy soldier high black boot',.020,.023,.128,side*.029,.112,0,m.dark,14);
      blob(p,'toy soldier rounded boot toe',side*.029,.056,.018,.024,.020,.036,m.dark);
      kit.cylinder(p,portraitDetail?'1987 drummer white upper trouser leg':'toy soldier golden trouser leg',.019,.019,.055,side*.029,.203,0,portraitDetail?m.white:m.yellow,12);
    }
    kit.cylinder(p,'painted soldier jacket',.053,.049,.142,0,.298,0,blue?m.blue:yellowPaint,20);
    kit.cylinder(p,'toy soldier neck',.018,.018,.024,0,.380,0,m.skin,12);
    const headStart=p.children.length;
    blob(p,'round painted toy soldier face',0,.415,.002,.048,.048,.043,m.skin);
    for(const side of [-1,1]){
      blob(p,'painted toy soldier eye',side*.015,.424,.041,.0039,.0046,.0028,m.dark,12);
      blob(p,'painted toy soldier ear',side*.046,.413,.001,.008,.012,.010,m.skin,12);
    }
    blob(p,'round red painted nose',0,.412,.046,.006,.006,.005,m.red,12);
    if(portraitDetail){
      kit.box(p,'1987 drummer straight dark mouth',.023,.003,.002,0,.397,.045,m.dark);
      kit.box(p,'1987 drummer carved pale chin',.032,.023,.014,0,.383,.032,m.skin);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        blob(p,'1987 drummer white side hair curl',side*(.043+(i%2)*.002),.438-i*.008,-.001,.008,.008,.011,m.white,8);
      }
    }else tube(p,'toy soldier painted smile',[[-.013,.399,.042],[0,.396,.045],[.013,.399,.042]],.0018,m.dark,10);
    kit.cylinder(p,'white toy soldier hair and hat band',.047,.047,.018,0,.453,0,m.white,24);
    if(portraitDetail)headParts.push(...p.children.slice(headStart));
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
      const hatStart=p.children.length;
      kit.cylinder(p,'green drummer hat brim',.056,.056,.009,0,.470,0,m.green,24);
      kit.cylinder(p,'tapered green drummer hat',.020,.039,.065,0,.501,0,m.green,24);
      if(portraitDetail)headParts.push(...p.children.slice(hatStart));
      for(const side of [-1,1]){
        rod(p,'drummer yellow upper sleeve',[side*.058,.346,0],[side*.073,.303,.043],.017,yellowPaint);
        rod(p,'drummer yellow bent forearm',[side*.073,.303,.043],[side*.040,.300,.088],.016,yellowPaint);
        blob(p,'drummer cream hand',side*.033,.302,.091,.015,.013,.013,m.skin,12);
        rod(p,'wood drum stick',[side*.033,.305,.100],[-side*.010,.293,.133],.003,m.wood,6);
      }
      kit.cylinder(p,'small drummer white drum',.046,.046,.057,0,.266,.092,m.white,24);
      kit.cylinder(p,'drum upper dark hoop',.049,.049,.006,0,.296,.092,m.dark,24);
      kit.cylinder(p,'drum lower dark hoop',.049,.049,.006,0,.235,.092,m.dark,24);
      for(let i=0;i<5;i++)patch(p,'drum red triangular decoration',[[i*.018-.045,.289],[i*.018-.036,.247],[i*.018-.027,.289]],m.red,.136);
      for(const y of portraitDetail?[.288,.307,.326,.345,.361]:[.305,.330,.354])blob(p,'drummer black coat button',0,y,.052,.0038,.0038,.002,m.dark,10);
      if(portraitDetail){
        kit.box(p,'1987 drummer dark waist belt',.101,.015,.011,0,.235,.044,m.dark);
        for(const side of [-1,1])kit.box(p,'1987 drummer white shoulder accent',.018,.029,.018,side*.048,.352,.017,m.white);
      }
    }
    if(portraitDetail){
      const body=new THREE.Group();body.name='1987 drummer compressed lower figure';
      const head=new THREE.Group();head.name='1987 drummer full proportion head';
      for(const part of p.children.slice(figureStart))(headParts.includes(part)?head:body).add(part);
      body.scale.y=.70;body.position.y=.0465*(1-.70);head.position.y=-.100;p.add(body,head);
    }
    rod(p,'lamp central stem',[0,portraitDetail?.365:.46,0],[0,portraitDetail?.535:.563,0],.005,m.brass);
    const shadeStart=p.children.length;
    pleatedShade(p,blue?'blue soldier lamp':'yellow drummer lamp',portraitDetail?.37:.49,.70,portraitDetail?m.lateShade:m.shade,portraitDetail?{lowerRadius:.2175,upperRadius:.110}:null);
    const shadeParts=p.children.slice(shadeStart);
    tube(p,'short lamp cord resting on shelf',[[.024,.016,-.040],[.045,.004,-.083],[.067,.003,-.114]],.0025,m.dark,12);
    fitSupportedItem(p,{scale:.82,facing,surfaceY:bottom,
      support:support??(blue?'north desk top':'south headboard upper shelf'),supportId:supportId??(blue?'child-north-desk':'child-headboard-shelves')});
    if(portraitDetail){
      const measure=parts=>{const bounds=new THREE.Box3();for(const part of parts)bounds.union(new THREE.Box3().setFromObject(part,true));return {min:bounds.min.toArray(),max:bounds.max.toArray()};};
      const baseGeometryBounds=measure(baseParts),shadeGeometryBounds=measure(shadeParts);
      Object.assign(fittedItems.at(-1),{baseGeometryBounds,shadeGeometryBounds,
        lampSilhouette:{figureVerticalScale:.70,headProportionsPreserved:true,shadeBottom:.37,shadeTop:.70,
          shadeWidth:shadeGeometryBounds.max[0]-shadeGeometryBounds.min[0],shadeHeight:shadeGeometryBounds.max[1]-shadeGeometryBounds.min[1],centerShiftX:.03}});
    }
  }
  soldierLamp({id:'child-yellow-drummer-lamp',name:'Yellow drummer soldier lamp',x:7.54+sx,z:shelf.z,bottom:shelf.upperY,portraitDetail:true,reference:'IMG_0055.jpeg',
    notes:'The 1987 portrait resolves a broad tall pleated yellow shade above a compact green-capped drummer. The body is shortened vertically while the face remains round; white side hair, coat buttons, white upper trousers, black boots, red-triangle drum and stepped base remain modeled. Overall height and 82% scale are preserved. The base shifts 0.03 m east along the same shelf; the shade overhangs north while clearing both walls and the painting.'});
  soldierLamp({id:'child-blue-soldier-lamp',name:'Blue soldier lamp',x:6.838,z:-4.525,bottom:.82,blue:true,eras:[1987],facing:'south',supportId:'child-north-desk',support:'north desk top',reference:'IMG_0162.jpeg',notes:'At the right end of the north desk beside the Kachina.'});
  soldierLamp({id:'child-blue-soldier-lamp-1982',name:'Blue soldier lamp beside the changing dresser in 1981',x:nurseryStand.x,z:nurseryStand.z,bottom:nurseryStand.topY,blue:true,eras:[1981],facing:'east',reference:'IMG_0043.jpeg',
    support:'small pale cabinet beside the changing dresser',supportId:nurseryStand.id,eraBasis:'The supplied infant-era photograph shows the blue soldier lamp on the separate pale support beside the changing surface.',
    notes:'The existing blue soldier lamp faces into the room from the pale cabinet beside the photographed changing dresser. Its earlier close-up supplies the finer paint and shade details.'});
  soldierLamp({id:'child-yellow-drummer-lamp-1982',name:'Yellow drummer lamp on the drawer chest in 1981',x:5.98,z:-4.45,bottom:.82,eras:[1981],facing:'south',
    support:'north drawer chest top, inferred 1981 placement',supportId:'child-drawers',eraBasis:'The retained lamp uses an inferred supported position on the existing drawer chest; the new photograph establishes the west-wall changing furniture and blue lamp.'});

  function boat(id,name,x,{tallProw=false}={}){
    const length=tallProw?.202:.244,depth=tallProw?.085:.104;
    const p=item(id,name,x+sx,shelf.z,length,depth,tallProw?.152:.280,shelf.upperY,'IMG_0055.jpeg',
      tallProw?'White open hull with red gunwale, small painted side marks and a tall swept red prow. The clearer portrait shows no sail or jib. The tiny dark deck detail and hidden side are not fully resolved.':'White cabin boat with dark vertical windows, red roof and hull line, brown mast and fine rigging. The partly occluded deck and hidden side remain estimates.');
    const L=length/2-.005,D=depth*.37,points=[[-L,0],[-L+.015,-D],[L-.046,-D],[L,0],[L-.046,D],[-L+.015,D]];
    const bottom=points.map(([x,z])=>[x*.90,.003,z*.52]),outer=points.map(([x,z])=>[x,.042,z]);
    const inner=points.map(([x,z])=>[x*.88,.042,z*.78]),floor=points.map(([x,z])=>[x*.83,.018,z*.67]);
    const vertices=[],uvs=[];
    function quad(a,b,c,d){for(const point of [a,b,c,a,c,d]){vertices.push(...point);uvs.push(point[0]/length+.5,point[1]/.045);}}
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;quad(bottom[i],outer[i],outer[j],bottom[j]);quad(outer[i],inner[i],inner[j],outer[j]);quad(floor[i],floor[j],inner[j],inner[i]);
    }
    const hull=new THREE.BufferGeometry();hull.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));hull.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));hull.computeVertexNormals();
    kit.mesh(p,'photographed open white model boat hull',hull,m.white);
    const deckVertices=[];for(let i=0;i<floor.length;i++)deckVertices.push(0,.018,0,...floor[(i+1)%floor.length],...floor[i]);
    const deck=new THREE.BufferGeometry();deck.setAttribute('position',new THREE.Float32BufferAttribute(deckVertices,3));deck.computeVertexNormals();kit.mesh(p,'recessed brown boat interior',deck,m.wood);
    tube(p,'red boat gunwale',outer.concat([outer[0]]),.0026,m.red,30);
    tube(p,'red lower hull waterline',points.concat([points[0]]).map(([x,z])=>[x*.95,.013,z*.68]),.0020,m.red,30);
    if(tallProw){
      const prow=new THREE.Shape();prow.moveTo(L-.036,.035);prow.quadraticCurveTo(L-.010,.063,L-.005,.143);prow.lineTo(L+.005,.150);prow.quadraticCurveTo(L+.008,.100,L-.001,.037);prow.closePath();
      kit.mesh(p,'tall swept red model boat prow',new THREE.ExtrudeGeometry(prow,{depth:.013,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1,steps:1,curveSegments:6}),m.red,0,0,-.0065);
      for(const xx of [-.058,-.014,.030]){
        rod(p,'little painted hull stem mark',[xx,.018,D*.89],[xx,.028,D*.94],.0018,xx<0?m.blue:m.red,5);
        for(const side of [-1,1])blob(p,'little colored boat side mark',xx+side*.004,.027,D*.94,.003,.0025,.0014,m.red,8);
      }
      kit.box(p,'low red cross seat inside prow boat',.030,.006,.054,.022,.042,0,m.red);
      blob(p,'small dark photographed deck detail',.017,.058,0,.008,.012,.008,m.dark,10);
      blob(p,'small tan photographed deck detail top',.017,.072,.003,.006,.006,.006,m.wood,10);
    }else{
      kit.box(p,'model cabin white cabin',.076,.062,.053,-.043,.078,0,m.white);
      kit.box(p,'model cabin red flat roof',.089,.008,.064,-.043,.113,0,m.red);
      for(const xx of [-.067,-.045,-.023])kit.box(p,'model cabin tall dark window',.009,.028,.002,xx,.083,.0275,m.dark);
      kit.box(p,'model cabin narrow end window',.002,.025,.017,-.082,.083,.007,m.dark);
      rod(p,'model boat brown mast',[.033,.019,0],[.033,.267,0],.0035,m.wood,8);
      for(const [yy,span]of [[.139,.075],[.189,.061],[.233,.044]])rod(p,'photographed mast cross spar',[.033-span/2,yy,0],[.033+span/2,yy,0],.0023,m.wood,6);
      rod(p,'pale mast top cap',[.024,.266,0],[.042,.266,0],.0017,m.white,6);
      for(const zz of [-.023,.023]){
        tube(p,'fine model boat side rigging',[[-.099,.043,zz],[.033,.263,0],[.105,.044,zz]],.0008,m.dark,16);
        rod(p,'fine mast inner stay',[.033,.233,0],[-.048,.117,zz],.0007,m.steel,5);
      }
      blob(p,'small red shape beside cabin boat',.049,.046,.024,.023,.013,.014,m.red,12);
      tube(p,'red deck shape folded ridge',[[.029,.046,.032],[.046,.062,.026],[.064,.047,.028]],.0025,m.yellow,10);
    }
    fitHeadboardItem(p,shelf.upperY);
  }
  boat('child-model-tug','Red and white cabin boat with rigging',7.245);
  boat('child-model-sailboat','Red and white tall-prowed boat',6.795,{tallProw:true});
  {
    const p=item('child-small-wood-case','Dark brown handled shelf case',6.995+sx,shelf.z,.160,.100,.153,shelf.upperY,'IMG_0055.jpeg',
      'The portrait resolves a dark rectangular case, pale edge binding, a loop handle, an upper lid band and a mottled lower front panel. The worn panel motif and hidden surfaces remain unspecified.');
    kit.box(p,'dark brown handled shelf case body',.155,.112,.088,0,.056,0,m.caseDark);
    kit.box(p,'handled case raised dark lid',.158,.022,.092,0,.123,0,m.caseDark);
    kit.box(p,'handled case worn lower front',.143,.084,.002,0,.054,.046,m.caseFace);
    for(const yy of [.009,.101,.111,.132])kit.box(p,'pale horizontal case binding',.157,.0027,.003,0,yy,.048,m.caseTrim);
    for(const xx of [-.077,.077])kit.box(p,'pale vertical case edge binding',.0027,.126,.003,xx,.070,.048,m.caseTrim);
    for(let i=0;i<15;i++){
      const xx=-.067+i*.0095,yy=.017+(i%4)*.006;
      tube(p,'restrained irregular worn case-face streak',[[xx,yy,.0475],[xx-.002,.044+(i%3)*.009,.0475],[xx+.003,.073+(i%2)*.014,.0475]],.00065,i%3?m.caseTrim:m.caseDark,5);
    }
    kit.box(p,'tiny dark case latch',.011,.009,.005,0,.110,.050,m.brass);
    tube(p,'dark loop case carrying handle',[[-.017,.133,0],[-.016,.145,0],[0,.150,0],[.016,.145,0],[.017,.133,0]],.0024,m.caseDark,16);
    fitHeadboardItem(p,shelf.upperY);
  }
  {
    const p=item('child-gray-cat-figure','Gray long-eared animal figure',6.620+sx,shelf.z,.174,.132,.302,shelf.upperY,'IMG_0055.jpeg',
      'A seated gray figure has long upright ears, a narrow chest, short bent forepaws, broad haunches and an extended tail toward photo-right. These visible features replace the former cat interpretation; species, material and hidden side remain uncertain.',
      {identity:'unidentified gray long-eared animal figure',legacyId:'child-gray-cat-figure',tailDirection:'photo-right, world west',shelfOriginShiftX:.025});
    const cx=-.022;
    blob(p,'gray figure broad seated haunches',cx,.060,-.008,.041,.055,.044,m.cat);
    blob(p,'gray figure tall narrow chest',cx-.004,.132,.001,.030,.084,.031,m.cat);
    blob(p,'gray figure narrow neck',cx-.009,.190,.006,.021,.039,.026,m.cat);
    blob(p,'gray figure long alert head',cx-.014,.225,.012,.026,.032,.030,m.cat);
    blob(p,'gray figure projecting pale muzzle',cx-.014,.215,.037,.017,.015,.022,m.animalPale,12);
    blob(p,'gray figure small dark muzzle tip',cx-.014,.218,.056,.005,.004,.003,m.dark,10);
    for(const side of [-1,1]){
      const ex=cx-.014+side*.015,top=side<0?.297:.289;
      patch(p,'gray figure long upright outer ear',[[ex-.008,.242],[ex-.010,.270],[ex+side*.007,top],[ex+.007,.272],[ex+.006,.241]],m.cat,.005);
      patch(p,'gray figure pale inner ear',[[ex-.004,.251],[ex-.005,.270],[ex+side*.005,top-.008],[ex+.003,.268]],m.animalPale,.007);
      blob(p,'gray figure small dark eye',cx-.014+side*.010,.231,.037,.0037,.0036,.0022,m.dark,10);
      rod(p,'gray figure short bent forearm',[cx+side*.022,.165,.019],[cx+side*.026,.131,.041],.007,m.cat,8);
      rod(p,'gray figure tucked forepaw',[cx+side*.026,.131,.041],[cx+side*.016,.140,.051],.006,m.cat,8);
      blob(p,'gray figure long resting hind foot',cx+side*.023,.012,.025,.015,.012,.034,m.cat,12);
    }
    const tail=[[-.003,.048,-.016],[.036,.025,-.009],[.071,.011,.003],[.095,.006,.010]],radii=[.014,.011,.006,.002];
    for(let i=0;i<tail.length-1;i++){
      const start=v(tail[i]),end=v(tail[i+1]),delta=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5);
      const part=kit.cylinder(p,'gray figure long tapered tail',radii[i+1],radii[i],delta.length(),...mid.toArray(),m.cat,8);part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    }
    for(let i=0;i<13;i++){
      const xx=cx-.025+(i%5)*.012,yy=.075+Math.floor(i/5)*.042;
      tube(p,'gray figure narrow pale fur ridge',[[xx,yy+.035,.025],[xx+.003,yy+.017,.034],[xx-.002,yy,.027]],.0016,i%3?m.animalPale:m.catDark,7);
    }
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const tuft=kit.cylinder(p,'gray figure pointed shaggy side tuft',.008,0,.030,cx+side*(.026+i%2*.005),.087+i*.030,.014,m.cat,5);tuft.rotation.z=-side*.30;
    }
    fitHeadboardItem(p,shelf.upperY);
  }
  {
    const p=item('child-blue-globe-toy','Blue globe and suspended-boat toy',7.51+sx,shelf.z-.015,.166,.142,.298,shelf.lowerY,'IMG_0055.jpeg',
      'A glossy blue orb stands above a reddish central support and two suspended boatlike cradles, on a flared blue-red base with pale markings. Its exact identity and operating mechanism are not established.');
    const profile=[[.073,0],[.073,.014],[.065,.026],[.054,.034]].map(([x,y])=>new THREE.Vector2(x,y));
    kit.mesh(p,'globe toy flared blue base',new THREE.LatheGeometry(profile,24),m.blue);
    torus(p,'globe toy red curved base band',0,.026,0,.061,.004,m.red,'y',28);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;blob(p,'globe base irregular pale painted fleck',Math.sin(a)*.065,.017+(i%3)*.003,Math.cos(a)*.065,.004,.003,.003,m.white,8);
    }
    kit.cylinder(p,'globe toy central tapered red pedestal',.007,.017,.179,0,.122,0,m.red,12);
    rod(p,'globe toy brown cross support',[-.064,.228,0],[.064,.228,0],.004,m.wood,8);
    for(const side of [-1,1])tube(p,'globe toy short curved side arm',[[side*.047,.228,0],[side*.061,.237,0],[side*.068,.229,0]],.003,m.red,10);
    blob(p,'glossy blue globe',0,.247,0,.041,.041,.041,m.globe,18);
    kit.cylinder(p,'globe top finial',.003,.004,.012,0,.292,0,m.brass,8);
    for(const side of [-1,1]){
      const xx=side*.052;
      for(const zz of [-.012,.012])rod(p,'globe toy fine hanging string',[side*.063,.229,zz],[xx,.087,zz],.0010,m.steel,5);
      const shape=new THREE.Shape();shape.moveTo(-.026,0);shape.lineTo(-.016,-.013);shape.lineTo(.017,-.013);shape.lineTo(.027,0);shape.lineTo(.017,.013);shape.lineTo(-.016,.013);shape.closePath();
      const hull=new THREE.ExtrudeGeometry(shape,{depth:.011,bevelEnabled:false,steps:1});hull.rotateX(Math.PI/2);hull.translate(xx,.084,0);
      kit.mesh(p,'small white suspended boat cradle',hull,m.white);
      kit.box(p,'suspended boat small brown seat',.027,.004,.019,xx,.087,0,m.wood);
      for(const offset of [-.010,.010])rod(p,'suspended cradle fine upright',[xx+offset,.084,-.008],[xx+offset,.103,-.008],.0012,m.brass,5);
      rod(p,'suspended cradle tiny top rail',[xx-.012,.102,-.008],[xx+.012,.102,-.008],.0013,m.white,5);
      blob(p,'small unresolved dark cradle occupant',xx,.094,.003,.004,.006,.004,m.blue,8);
    }
    fitHeadboardItem(p,shelf.lowerY);
  }
  {
    const p=item('child-headboard-books','Books behind the pillow',7.255+sx,shelf.z-.015,.244,.164,.055,shelf.lowerY,'IMG_9956.jpeg','Small stack of books on the lower headboard shelf; no invented publication titles.');
    for(let i=0;i<3;i++){
      const w=.232-i*.015,d=.15-i*.008,y=.009+i*.017;
      kit.box(p,'old book page block',w-.008,.012,d,0,y,0,m.paper);
      for(const yy of [y-.007,y+.007])kit.box(p,'cloth book cover',w,.002,d+.006,0,yy,0,[m.navy,m.red,m.wood][i]);
      kit.box(p,'book cloth spine',w,.016,.005,0,y,.075-i*.004,[m.navy,m.red,m.wood][i]);
    }
    fitHeadboardItem(p,shelf.lowerY);
  }
  {
    const p=item('child-pale-owl','Pale owl keepsake',6.985+sx,shelf.z-.015,.170,.130,.232,shelf.lowerY,'IMG_0055.jpeg','The pale broad-headed owl beside the radio has small dark eyes, soft side wings and low rounded ear tufts. Its exact fabric or ceramic surface is unresolved.');
    blob(p,'pale owl pear-shaped body',0,.104,0,.061,.100,.047,m.plushCream);
    blob(p,'pale owl rounded head',0,.177,.012,.061,.046,.044,m.plushCream);
    for(const side of [-1,1]){
      const wing=blob(p,'folded owl wing',side*.052,.103,0,.018,.071,.037,m.white);wing.rotation.z=-side*.18;
      blob(p,'owl pale facial disk',side*.025,.181,.045,.025,.029,.009,m.white,14);
      blob(p,'owl small dark eye',side*.022,.183,.053,.0055,.006,.002,m.wood,10);
      const ear=blob(p,'owl soft rounded ear tuft',side*.040,.211,.006,.010,.014,.012,m.plushCream,10);ear.rotation.z=-side*.18;
    }
    const beak=kit.cylinder(p,'owl small beak',0,.006,.018,0,.167,.058,m.wood,4);beak.rotation.x=Math.PI/2;
    for(const side of [-1,1])blob(p,'owl little foot',side*.022,.006,.019,.015,.006,.019,m.wood,10);
    for(const side of [-1,1])tube(p,'owl shallow face and chest seam',[[side*.036,.195,.048],[side*.030,.158,.045],[side*.014,.137,.042]],.0010,m.white,9);
    fitHeadboardItem(p,shelf.lowerY);
  }
  {
    const p=item('child-bedside-radio','Low red-brown bedside radio',6.720+sx,shelf.z-.015,.227,.102,.105,shelf.lowerY,'IMG_0055.jpeg',
      'Low red-brown rounded case with a long dark front and a pale rectangle at photo-right. Fine grille, tuning marks and unseen controls remain restrained interpretations; no brand or display text is invented.');
    const outline=new THREE.Shape();outline.moveTo(-.108,.006);outline.lineTo(.108,.006);outline.lineTo(.108,.076);outline.quadraticCurveTo(.106,.096,.088,.096);outline.lineTo(-.088,.096);outline.quadraticCurveTo(-.106,.096,-.108,.076);outline.closePath();
    kit.mesh(p,'photographed low red brown radio case',new THREE.ExtrudeGeometry(outline,{depth:.086,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:1,steps:1,curveSegments:5}),m.radioCase,0,0,-.043);
    kit.box(p,'radio long recessed dark front',.191,.039,.003,0,.045,.047,m.dark);
    kit.box(p,'radio small cream rectangle at photo right',.031,.022,.004,.071,.047,.051,m.white);
    for(let i=0;i<12;i++)kit.box(p,'radio fine dark speaker grille',.0012,.023,.001,-.080+i*.005,.044,.049,m.steel);
    kit.box(p,'radio narrow muted tuning line',.047,.002,.002,.011,.058,.050,m.brass);
    for(let i=0;i<6;i++)kit.box(p,'radio tiny unlabeled tuning tick',.0009,.003,.001,-.007+i*.007,.056,.051,m.paper);
    kit.box(p,'radio shallow red front lower lip',.198,.006,.007,0,.021,.049,m.radioCase);
    fitHeadboardItem(p,shelf.lowerY);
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
    const p=item('child-small-brown-plush','Small brown plush toy',6.820+bx,bed.z-bed.depth/2-.24,.236,.184,.280,.006,'IMG_9955.jpeg','The existing small brown bear sits inside the crib in 1981. In 1987 it retains its carpet position against the east wall beyond the bed foot, facing west, so the quilt and pillow remain clear.',{eras:[1981,1987],motion:'child-brown-bear-era-pose',eraBasis:'Jared requests this existing bear on the crib mattress in 1981; its later carpet pose is retained.'});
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
      {eras:[1987],support:'bedroom carpet beside bed',supportId:'child-photo-carpet',identity:'unidentified photographed upright toy',eraBasis:'Visible with the later-childhood racing layout; assigned to 1987.'});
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
  // Keep one bear and one set of indexed geometry. Only its placement changes
  // when the year changes; its frozen matrices do no work between transitions.
  const bear=result.items.find(item=>item.id==='child-small-brown-plush');
  const bearMeshes=result.group.children.filter(mesh=>mesh.userData.motion==='child-brown-bear-era-pose');
  const poseFields=['x','z','bottom','support','supportId','supportSurfaceY','placementOrigin','footprint','geometryBounds'];
  const floorPose=Object.fromEntries(poseFields.map(key=>[key,bear[key]]));
  const cribOffset={x:bed.x+.10-bear.x,y:childhoodCribMattress.topY-bear.bottom,z:bed.z-.28-bear.z};
  const shiftPoint=point=>[point[0]+cribOffset.x,point[1]+cribOffset.y,point[2]+cribOffset.z];
  const cribPose={x:floorPose.x+cribOffset.x,z:floorPose.z+cribOffset.z,bottom:childhoodCribMattress.topY,
    support:'1981 crib mattress',supportId:'child-crib-1982',supportSurfaceY:childhoodCribMattress.topY,
    placementOrigin:{x:floorPose.placementOrigin.x+cribOffset.x,y:floorPose.placementOrigin.y+cribOffset.y,z:floorPose.placementOrigin.z+cribOffset.z},
    footprint:floorPose.footprint.map(([x,z])=>[x+cribOffset.x,z+cribOffset.z]),
    geometryBounds:{min:shiftPoint(floorPose.geometryBounds.min),max:shiftPoint(floorPose.geometryBounds.max)}};
  function applyBearEra(year){
    const inCrib=year===1981;
    for(const mesh of bearMeshes){
      mesh.position.set(inCrib?cribOffset.x:0,inCrib?cribOffset.y:0,inCrib?cribOffset.z:0);
      mesh.updateMatrix();mesh.matrixAutoUpdate=false;
    }
    Object.assign(bear,inCrib?cribPose:floorPose);
  }
  applyBearEra(result.getEra());
  result.group.userData={...result.group.userData,photoReferences:['IMG_9956.jpeg','IMG_9955.jpeg','IMG_9948.jpeg','IMG_9962.jpeg','IMG_0043.jpeg','IMG_0055.jpeg'],
    northFacing:true,headboardSide:'south',lampScale:.82,plushFacing:'west',supportAnchors:{headboard:shelf,bed,westShelf:west,carpetTopY:.006,eastWall},
    latestHeadboardRefinement:{sourcePhoto:'IMG_0055.jpeg',era:1987,shelfAnchorsChanged:false,lampScale:.82,
      upperShelfEastToWest:['child-yellow-drummer-lamp','child-model-tug','child-small-wood-case','child-model-sailboat','child-gray-cat-figure'],
      lowerShelfEastToWest:['child-blue-globe-toy','child-headboard-books','child-pale-owl','child-bedside-radio'],
      identifiedFeatures:['yellow drummer with white trousers and green cap','windowed white cabin boat and mast rigging','dark handled case with pale binding','low painted boat with tall red prow','gray long-eared figure with bent forepaws and long tail','blue globe over suspended boatlike cradles','pale owl','red-brown radio with pale rectangle at photo-right'],
      uncertainty:'Animal species, globe-toy mechanism, worn case-front motif, tiny boat deck detail, exact materials, dimensions and hidden surfaces are not resolved.'},
    note:'Photographed keepsakes and toys; dimensions and unobserved surfaces are modeled estimates. No family portraits are used as textures.'};
  return {...result,setEra(year){result.setEra(year);applyBearEra(year);return result.getEra();},notes:[
    'Jared faces north while sitting on the bed, so the photographed headboard and its keepsakes stand on the south side. Photograph-left maps to world east.',
    'Yellow drummer and blue soldier lamps, four plush toys, two boats, handled case, gray long-eared animal figure, pale owl, globe toy, books and radio follow the supplied photographs.',
    'IMG_0055 refines the 1987 shelf: the second boat has a tall red prow without the previously inferred sail, and the gray figure has long ears, bent forepaws and an extended tail without assigning a species. The radio pale rectangle is on photo-right.',
    'Both soldier lamps are 82% of their previous size, scaled about their supported shelf bases.',
    'All four plush faces look west from the east side of the room. In 1987 the tiger and rag doll sit on the mattress, the yellow cloth animal on the quilt, and the small brown bear on the carpet beyond the bed foot. The same bear rests on the crib mattress in 1981.',
    'A small cream/tan upright toy with a red top and yellow curved piece rests on the carpet beside the bed in 1987. Its identity and hidden construction remain unspecified.',
    'Visible transformed vertex bounds determine all nine headboard keepsake footprints and support heights, as well as the resized lamps and relocated plush toys. They add no separate walking collision volumes.',
    'In 1981 the later headboard keepsakes and yellow-bed toys are hidden. The blue soldier lamp rests on the pale cabinet beside the changing dresser shown in IMG_0043. The yellow drummer lamp uses an inferred position on the existing north drawer chest. The existing brown bear is inside the crib, supported by its low yellow mattress.',
    'Toy identities, exact dimensions, reverse sides and the blue lamp’s resting location remain inferred.',
  ]};
}
