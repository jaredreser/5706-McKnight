/* Original, metre-scaled period vehicles for 5706 McKnight.
 * Local axes: X across the car, Y up, front toward -Z. Ground contact is Y=0.
 * Shapes are authored geometry, not downloaded vehicle meshes or photo decals.
 * Trim and body style are first-pass interpretations pending family references.
 */

const FORD_BROCHURE='https://ponynsnake.com/wp-content/uploads/2023/07/access-1977_Ford_Mustang_II_brochure_AR_96_212010_5031.pdf';
const VOLVO_PRESS_KIT='https://www.240.se/litteratur/pressrelease1982.pdf';

function carTools(THREE,name,paintColor){
  const work=new THREE.Group();work.name=name;
  const material=(label,color,roughness=.5,metalness=0)=>{
    const m=new THREE.MeshStandardMaterial({color,roughness,metalness});m.name=label;return m;
  };
  const mats={
    paint:material(name+' tan enamel',paintColor,.31,.26),
    paintShadow:material(name+' inset tan enamel',paintColor,.44,.14),
    chrome:material('polished period chrome',0xc4c7c3,.20,.88),
    dullMetal:material('satin wheel metal',0x969a95,.34,.73),
    rubber:material('tire rubber',0x181b1c,.93),
    tread:material('tire shoulder',0x25292a,.88),
    black:material('black trim and grille',0x202523,.76),
    seam:material('body panel shadow',0x5d594c,.78),
    interior:material('tan upholstery',0x9d7950,.92),
    interiorDark:material('brown dashboard and carpet',0x3f3428,.91),
    lamp:material('headlamp glass',0xdce6dd,.20,.2),
    amber:material('amber indicator lens',0xb86017,.32,.08),
    red:material('red tail lens',0x8e2016,.31,.10),
    whitewall:material('narrow whitewall',0xcac7b7,.83),
    plate:material('period plate ivory',0xe4dfc9,.6),
    badge:material('Volvo badge blue',0x194b77,.4,.2),
  };
  mats.paintShadow.color.multiplyScalar(.90);
  mats.lamp.emissive=new THREE.Color(0xc4d0bb);mats.lamp.emissiveIntensity=.13;
  mats.glass=new THREE.MeshStandardMaterial({color:0x78918b,roughness:.15,metalness:.18,transparent:true,opacity:.37,depthWrite:false,side:THREE.DoubleSide});
  mats.glass.name='subtle green tinted automobile glazing';
  function add(label,g,m,parent=work){const o=new THREE.Mesh(g,m);o.name=label;o.castShadow=!m.transparent;o.receiveShadow=true;parent.add(o);return o;}
  function box(label,x,y,z,w,h,d,m=mats.paint,parent=work){const o=add(label,new THREE.BoxGeometry(w,h,d),m,parent);o.position.set(x,y,z);return o;}
  function sphere(label,x,y,z,sx,sy,sz,m){const o=add(label,new THREE.SphereGeometry(1,12,8),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;}
  function face(label,points,m){
    const p=[],uv=[];for(let i=1;i<points.length-1;i++)for(const j of [0,i,i+1]){p.push(...points[j]);uv.push(points[j][0],points[j][1]+points[j][2]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return add(label,g,m);
  }
  function beam(label,a,b,width,m=mats.chrome,depth=width){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);const o=box(label,0,0,0,width,delta.length(),depth,m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;}
  function cylinder(label,x,y,z,radius,length,m,axis='x',segments=24){const o=add(label,new THREE.CylinderGeometry(radius,radius,length,segments),m);o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;else if(axis==='z')o.rotation.x=Math.PI/2;return o;}
  function torus(label,x,y,z,radius,tube,m,axis='x',segments=32){const o=add(label,new THREE.TorusGeometry(radius,tube,6,segments),m);o.position.set(x,y,z);if(axis==='x')o.rotation.y=Math.PI/2;else if(axis==='y')o.rotation.x=Math.PI/2;return o;}
  function lineLoop(label,points,width,m=mats.chrome){for(let i=0;i<points.length;i++)beam(label,points[i],points[(i+1)%points.length],width,m);}
  function interpolate(z,profile,key){let a=profile[0];for(let i=1;i<profile.length;i++){const b=profile[i];if(z<=b.z){const f=(z-a.z)/(b.z-a.z);return a[key]+(b[key]-a[key])*Math.max(0,Math.min(1,f));}a=b;}return a[key];}
  function sidePanels(profile,wheels,wheelY,archRadius,bottom){
    const shape=new THREE.Shape();shape.moveTo(profile[0].z,bottom);
    for(const p of profile)shape.lineTo(p.z,p.y);
    shape.lineTo(profile.at(-1).z,bottom);
    for(const cz of [...wheels].sort((a,b)=>b-a)){
      const angle=Math.asin((bottom-wheelY)/archRadius);
      shape.lineTo(cz+Math.cos(angle)*archRadius,bottom);
      for(let i=0;i<=22;i++){const a=angle+(Math.PI-2*angle)*i/22;shape.lineTo(cz+Math.cos(a)*archRadius,wheelY+Math.sin(a)*archRadius);}
    }
    shape.lineTo(profile[0].z,bottom);shape.closePath();
    for(const sign of [-1,1]){
      const g=new THREE.ShapeGeometry(shape),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);p.setXYZ(i,sign*interpolate(z,profile,'w'),y,z);}
      if(sign>0&&g.index)for(let i=0;i<g.index.count;i+=3){const b=g.index.getX(i+1);g.index.setX(i+1,g.index.getX(i+2));g.index.setX(i+2,b);}
      g.computeVertexNormals();add('sculpted side panel with wheel arches',g,mats.paint);
      for(const z of wheels){
        let previous=null;const angle=Math.asin((bottom-wheelY)/archRadius);
        for(let i=0;i<=22;i++){
          const a=angle+(Math.PI-2*angle)*i/22,zz=z+Math.cos(a)*archRadius;
          const point=[sign*(interpolate(zz,profile,'w')+.006),wheelY+Math.sin(a)*archRadius,zz];
          if(previous)beam('bright wheel arch moulding',previous,point,.012,mats.chrome);previous=point;
        }
      }
    }
  }
  function solidDeck(label,slices,bottom){
    // Four-point cross sections create the small hood shoulder and tapered ends.
    const cross=p=>[[-p.w,bottom,p.z],[-p.w,p.y-.028,p.z],[-p.w+.055,p.y,p.z],[p.w-.055,p.y,p.z],[p.w,p.y-.028,p.z],[p.w,bottom,p.z]];
    for(let i=0;i<slices.length-1;i++){
      const a=cross(slices[i]),b=cross(slices[i+1]);
      for(let j=0;j<a.length;j++)face(label,[a[j],b[j],b[(j+1)%a.length],a[(j+1)%a.length]],mats.paint);
    }
    face(label+' end',cross(slices[0]),mats.paint);face(label+' end',cross(slices.at(-1)).reverse(),mats.paint);
  }
  function wheels(zs,track,radius,width,{whitewall=false,spokes=8}={}){
    for(const z of zs)for(const s of [-1,1]){
      const x=s*track/2; cylinder('radial tire',x,radius,z,radius-.008,width,mats.rubber);
      for(const side of [-1,1])torus('rounded tire sidewall',x+side*(width/2-.026),radius,z,radius-.043,.043,mats.rubber);
      const ox=x+s*(width/2+.004);
      cylinder('steel wheel face',ox,radius,z,radius*.66,.012,mats.dullMetal);
      torus('bright wheel trim ring',ox+s*.012,radius,z,radius*.66,.012,mats.chrome);
      if(whitewall)torus('thin whitewall ring',ox+s*.003,radius,z,radius*.82,.009,mats.whitewall);
      cylinder('hub cap',ox+s*.018,radius,z,radius*.32,.028,mats.chrome);
      for(let k=0;k<spokes;k++){
        const a=k*Math.PI*2/spokes,r1=radius*.38,r2=radius*.60;
        beam('wheel slot',[ox+s*.011,radius+Math.cos(a)*r1,z+Math.sin(a)*r1],[ox+s*.011,radius+Math.cos(a)*r2,z+Math.sin(a)*r2],.023,mats.black,.015);
      }
      for(let k=0;k<5;k++){const a=k*Math.PI*2/5;cylinder('wheel lug',ox+s*.038,radius+Math.cos(a)*.053,z+Math.sin(a)*.053,.009,.012,mats.dullMetal,'x',8);}
      for(let k=0;k<36;k++){
        const a=k*Math.PI*2/36,rr=radius-.004;
        const o=box('tire tread block',x,radius+Math.cos(a)*rr,z+Math.sin(a)*rr,width*.91,.011,.024,mats.tread);o.rotation.x=a;
      }
    }
  }
  function cabin({frontBase,frontRoof,rearRoof,rearBase,baseY,roofY,baseHalf,roofHalf,bPillar,doorEnd,wagon=false}){
    const front=[[-baseHalf,baseY,frontBase],[baseHalf,baseY,frontBase],[roofHalf,roofY,frontRoof],[-roofHalf,roofY,frontRoof]];
    const rear=[[-roofHalf,roofY,rearRoof],[roofHalf,roofY,rearRoof],[baseHalf,baseY,rearBase],[-baseHalf,baseY,rearBase]];
    face('windshield',front,mats.glass);face('rear windshield',rear,mats.glass);
    lineLoop('windshield chrome surround',front,.017);lineLoop('rear glass chrome surround',rear,.016);
    solidDeck('painted roof',[{z:frontRoof-.025,w:roofHalf+.045,y:roofY+.025},{z:frontRoof+.15,w:roofHalf+.055,y:roofY+.035},{z:rearRoof-.08,w:roofHalf+.055,y:roofY+.035},{z:rearRoof+.035,w:roofHalf+.045,y:roofY+.02}],roofY-.015);
    for(const s of [-1,1]){
      const xb=s*baseHalf,xr=s*roofHalf;
      const frontSide=[[xb,baseY,frontBase+.045],[xr,roofY-.025,frontRoof+.04],[xr,roofY-.025,bPillar-.035],[xb,baseY,bPillar-.035]];
      face('front door side glass',frontSide,mats.glass);lineLoop('front side glass surround',frontSide,.014);
      const backTop=wagon?doorEnd-.16:Math.max(bPillar+.075,rearRoof-.065);
      const backBottom=wagon?doorEnd:rearBase-.105;
      const backSide=[[xb,baseY,bPillar+.035],[xr,roofY-.025,bPillar+.035],[xr,roofY-.025,backTop],[xb,baseY,backBottom]];
      face('rear side glass',backSide,mats.glass);lineLoop('rear side glass surround',backSide,.014);
      beam('A pillar',[xb,baseY,frontBase],[xr,roofY,frontRoof],.045,mats.paint,.050);
      beam('B pillar',[xb,baseY,bPillar],[xr,roofY,bPillar],.052,mats.black,.047);
      beam('C pillar',[xb,baseY,rearBase],[xr,roofY,rearRoof],wagon?.045:.105,mats.paint,wagon?.050:.12);
      beam('roof gutter',[xr+s*.035,roofY+.017,frontRoof],[xr+s*.035,roofY+.017,rearRoof],.018,mats.chrome);
      beam('window sill',[xb,baseY-.016,frontBase],[xb,baseY-.016,rearBase],.022,mats.chrome);
      if(wagon){
        const cargo=[[xb,baseY,doorEnd+.045],[xr,roofY-.025,doorEnd-.09],[xr,roofY-.025,rearRoof-.07],[xb,baseY,rearBase-.075]];
        face('wagon cargo side window',cargo,mats.glass);lineLoop('cargo glass surround',cargo,.014);
        beam('wagon rear door pillar',[xb,baseY,doorEnd],[xr,roofY,doorEnd-.13],.046,mats.paint);
      }
    }
    // Wipers are on the outside of the windshield, just above the cowl.
    for(const x of [-.38,.25])beam('windshield wiper',[x,baseY+.025,frontBase-.014],[x+.23,baseY+.085,frontBase+.07],.012,mats.black);
    box('inside rear-view mirror',0,roofY-.13,frontRoof+.14,.19,.056,.035,mats.black);
  }
  function seats({frontZ,rearZ,width=.52,seatY=.53,headY=1.11}){
    for(const x of [-.39,.39]){
      box('front seat cushion',x,seatY,frontZ,width,.14,.51,mats.interior);
      const back=box('front seat back',x,seatY+.27,frontZ+.21,width,.53,.14,mats.interior);back.rotation.x=-.12;
      box('front head restraint',x,headY,frontZ+.23,.30,.17,.12,mats.interior);
      for(const xx of [-.09,.09])beam('head restraint support',[x+xx,seatY+.48,frontZ+.22],[x+xx,headY-.06,frontZ+.23],.014,mats.chrome);
      for(let k=-2;k<=2;k++)box('seat upholstery pleat',x+k*.076,seatY+.077,frontZ,.009,.008,.37,mats.paintShadow);
    }
    box('rear seat cushion',0,seatY+.015,rearZ,1.28,.15,.45,mats.interior);
    box('rear seat backrest',0,seatY+.27,rearZ+.19,1.28,.43,.12,mats.interior);
    box('center console',0,.52,frontZ-.10,.15,.28,.62,mats.interiorDark);
    beam('gear lever',[0,.66,frontZ-.25],[0,.79,frontZ-.20],.018,mats.chrome);sphere('gear knob',0,.80,frontZ-.20,.033,.03,.033,mats.black);
  }
  function dashboard(y,z){
    box('dashboard',0,y,z,1.39,.16,.23,mats.interiorDark);
    box('instrument binnacle',-.38,y+.065,z+.12,.37,.12,.075,mats.black);
    for(const x of [-.47,-.30])cylinder('analog gauge',x,y+.07,z+.164,.053,.006,mats.dullMetal,'z',18);
    for(const x of [-.47,-.30])cylinder('gauge dark dial',x,y+.07,z+.170,.045,.006,mats.black,'z',18);
    const steer=torus('steering wheel',-.39,y+.10,z+.32,.135,.014,mats.black,'z',28);steer.rotation.x=-.25;
    for(const a of [Math.PI/2,Math.PI*7/6,Math.PI*11/6])beam('steering wheel spoke',[-.39,y+.10,z+.32],[-.39+.12*Math.cos(a),y+.10+.12*Math.sin(a),z+.32],.014,mats.dullMetal);
    cylinder('steering hub',-.39,y+.10,z+.32,.036,.03,mats.black,'z',14);
    box('radio face',.12,y-.015,z+.124,.23,.055,.018,mats.black);
    for(const x of [.04,.20])cylinder('radio knob',x,y-.015,z+.142,.014,.012,mats.chrome,'z',10);
  }
  function textPlate(label,text,x,y,z,width,height,rotation=0,color='#e5dfcb',ink='#34342d'){
    if(typeof document==='undefined')return;
    const c=document.createElement('canvas');c.width=512;c.height=192;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,192);
    ctx.strokeStyle=ink;ctx.lineWidth=8;ctx.strokeRect(8,8,496,176);ctx.fillStyle=ink;ctx.font='500 35px sans-serif';ctx.textAlign='center';ctx.fillText('TEXAS',256,48);ctx.font='600 78px monospace';ctx.fillText(text,256,136);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshStandardMaterial({map,roughness:.68});m.name='original fictitious Texas plate';
    const o=add(label,new THREE.PlaneGeometry(width,height),m);o.position.set(x,y,z);o.rotation.y=rotation;
  }
  function mirror(sign,z,y,bodyHalf){
    beam('mirror support',[sign*bodyHalf,y-.035,z],[sign*(bodyHalf+.12),y+.035,z],.035,mats.chrome);
    const shell=box('side mirror shell',sign*(bodyHalf+.13),y+.055,z,.14,.09,.15,mats.paint);shell.rotation.y=sign*.18;
    box('side mirror glass',sign*(bodyHalf+.13),y+.055,z+.078,.115,.06,.009,mats.dullMetal);
  }
  function finish(dimensions,referenceNotes){
    work.updateMatrixWorld(true);const batches=new Map();
    work.traverse(o=>{
      if(!o.isMesh)return;const key=o.material.uuid+'-'+Number(o.castShadow);let b=batches.get(key);
      if(!b){b={m:o.material,shadow:o.castShadow,p:[],n:[],uv:[],parts:[]};batches.set(key,b);}
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;b.parts.push(o.name);
      for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));b.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);}g.dispose();
    });
    const group=new THREE.Group();group.name=name;
    for(const b of batches.values()){
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));g.computeBoundingSphere();const mesh=new THREE.Mesh(g,b.m);mesh.name=name+' '+b.m.name;mesh.castShadow=b.shadow;mesh.receiveShadow=true;mesh.userData.parts=b.parts;group.add(mesh);
    }
    work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
    group.userData.vehicle={name,dimensions,referenceNotes,authoredGeometry:true};
    return {group,dimensions,referenceNotes};
  }
  return {mats,box,face,beam,sphere,cylinder,torus,lineLoop,sidePanels,solidDeck,wheels,cabin,seats,dashboard,textPlate,mirror,finish};
}

export function buildMustang(THREE,options={}){
  const hatch=options.bodyStyle==='hatchback';
  const c=carTools(THREE,'1977 tan Ford Mustang II',0xc6a776),m=c.mats;
  const wb=2.44348,zs=[-wb/2,wb/2],r=.303;
  const profile=[{z:-2.095,w:.77,y:.765},{z:-1.90,w:.862,y:.83},{z:-1.20,w:.8915,y:.854},{z:-.60,w:.87,y:.87},{z:.75,w:.87,y:.865},{z:1.65,w:.861,y:.81},{z:2.10,w:.765,y:.765}];
  c.box('underbody',0,.33,0,1.29,.12,3.98,m.black);
  c.sidePanels(profile,zs,r,.36,.285);
  c.solidDeck('long Mustang hood',[profile[0],profile[1],{z:-.60,w:.87,y:.87}],.69);
  const rearBase=hatch?1.57:1.04;
  c.solidDeck('Mustang rear deck',[{z:rearBase,w:.85,y:.855},{z:1.82,w:.825,y:.79},profile.at(-1)],.69);
  c.box('front lower valance',0,.475,-2.06,1.52,.29,.08,m.paint);
  c.box('rear lower valance',0,.475,2.06,1.51,.29,.08,m.paint);
  for(const s of [-1,1]){
    c.box('door inner panel',s*.79,.59,.12,.045,.38,1.45,m.interiorDark);
    c.face('shoulder under side glass',[[s*.87,.86,-.57],[s*.75,.882,-.57],[s*.75,.882,rearBase],[s*.86,.85,rearBase]],m.paint);
    c.beam('side protective moulding',[s*.875,.435,-.84],[s*.875,.435,.83],.038,m.black,.017);
    c.beam('side moulding chrome edge',[s*.880,.461,-.84],[s*.880,.461,.83],.013,m.chrome);
    for(const z of [-.59,.72])c.beam('coupe door seam',[s*.878,.845,z],[s*.878,.33,z],.007,m.seam);
    c.beam('lower coupe door seam',[s*.878,.33,-.59],[s*.878,.33,.72],.007,m.seam);
    c.box('chrome door handle',s*.894,.80,.53,.036,.033,.15,m.chrome);
    c.box('door handle recess',s*.887,.798,.53,.028,.045,.18,m.seam);
    c.box('front side marker',s*.841,.48,-1.93,.016,.048,.17,m.amber);
    c.box('rear side marker',s*.830,.48,1.91,.016,.048,.16,m.red);
    c.mirror(s,-.47,.91,.79);
  }
  c.cabin({frontBase:-.59,frontRoof:-.15,rearRoof:.55,rearBase,baseY:.882,roofY:1.242,baseHalf:.749,roofHalf:.640,bPillar:.47,doorEnd:.71});
  c.seats({frontZ:.02,rearZ:.83,width:.52,seatY:.51,headY:1.09});c.dashboard(.835,-.47);
  // Broad recessed grille and round sealed-beam headlamps distinguish Mustang II.
  c.box('Mustang grille recess',0,.668,-2.107,1.02,.278,.032,m.black);
  for(const y of [.518,.816])c.box('Mustang grille chrome rim',0,y,-2.128,1.08,.023,.026,m.chrome);
  for(const x of [-.535,.535])c.box('Mustang grille side rim',x,.669,-2.128,.025,.30,.026,m.chrome);
  for(let i=-5;i<=5;i++)c.box('Mustang grille upright',i*.088,.668,-2.133,.009,.248,.009,m.dullMetal);
  for(let i=-2;i<=2;i++)c.box('Mustang grille crossbar',0,.668+i*.048,-2.135,1.00,.009,.010,m.dullMetal);
  for(const s of [-1,1]){
    c.box('Mustang headlight square bezel',s*.665,.674,-2.105,.318,.326,.055,m.chrome);
    c.box('Mustang headlight dark well',s*.665,.674,-2.140,.283,.287,.022,m.black);
    c.cylinder('round Mustang headlamp',s*.665,.674,-2.160,.130,.022,m.lamp,'z',28);
    c.torus('headlamp bright ring',s*.665,.674,-2.174,.134,.009,m.chrome,'z');
    for(let k=-3;k<=3;k++)c.beam('headlamp glass fluting',[s*.665+k*.026,.58,-2.178],[s*.665+k*.026,.77,-2.178],.003,m.dullMetal);
    c.box('front lower indicator',s*.55,.368,-2.11,.22,.057,.022,m.amber);
  }
  c.box('Mustang front bumper',0,.467,-2.166,1.724,.113,.113,m.paint);
  c.box('Mustang front chrome bumper edge',0,.510,-2.183,1.736,.023,.071,m.chrome);
  c.box('Mustang front bumper rubber strip',0,.462,-2.222,1.702,.025,.008,m.black);
  c.box('Mustang rear bumper',0,.439,2.167,1.724,.120,.111,m.chrome);
  c.box('Mustang rear bumper strip',0,.440,2.222,1.692,.030,.007,m.black);
  for(const s of [-1,1]){
    c.box('Mustang rear lamp chrome housing',s*.555,.683,2.112,.45,.165,.028,m.chrome);
    c.box('Mustang rear lamp red lens',s*.555,.683,2.133,.418,.136,.018,m.red);
    for(const dx of [-.068,.068])c.box('Mustang rear lens vertical divider',s*.555+dx,.683,2.145,.012,.137,.008,m.chrome);
  }
  // Small, original horse silhouette on the grille, assembled from metal shapes.
  c.sphere('Mustang grille pony body',0,.676,-2.160,.076,.024,.010,m.chrome);
  c.beam('pony neck',[.054,.681,-2.162],[.071,.722,-2.162],.020,m.chrome);
  c.beam('pony head',[.071,.723,-2.162],[.102,.713,-2.162],.016,m.chrome);
  for(const [a,b] of [[[-.043,.665],[-.077,.628]],[[-.015,.664],[.015,.632]],[[.036,.667],[.069,.642]],[[.050,.673],[.083,.682]],[[-.060,.680],[-.104,.698]]])c.beam('pony silhouette',[a[0],a[1],-2.162],[b[0],b[1],-2.162],.009,m.chrome);
  c.beam('hood center crease',[0,.843,-1.91],[0,.885,-.63],.006,m.paintShadow);
  c.textPlate('Mustang front plate','77-5706',0,.345,-2.160,.29,.108,Math.PI);
  c.textPlate('Mustang rear plate','77-5706',0,.66,2.139,.29,.108);
  c.cylinder('Mustang exhaust tip',-.58,.245,2.04,.026,.30,m.dullMetal,'z',12);
  c.wheels(zs,1.435,r,.182,{whitewall:true,spokes:10});
  const dimensions={length:4.445,width:1.78308,height:hatch?1.270:1.27762,wheelbase:wb,widthWithMirrors:1.98};
  return c.finish(dimensions,[{url:FORD_BROCHURE,source:'Original Ford 1977 Mustang II brochure, rear-cover dimensions',basis:'175.0in length,70.2in width,96.2in wheelbase,50.3in hardtop height; body contour and trim interpreted from brochure photographs.'},{note:`Tan ${hatch?'hatchback':'two-door hardtop coupe'} is the current family-car interpretation. Exact trim and tan shade remain provisional.`}]);
}

export function buildVolvo(THREE,options={}){
  const wagon=options.bodyStyle==='wagon';
  const c=carTools(THREE,'1982 tan Volvo 240',0xc8b58a),m=c.mats;
  const wb=2.64922,zs=[-1.36,-1.36+wb],r=.319;
  const profile=[{z:-2.31,w:.77,y:.854},{z:-2.11,w:.851,y:.906},{z:-1.33,w:.8547,y:.932},{z:-.67,w:.845,y:.958},{z:1.28,w:.845,y:.945},{z:2.10,w:.835,y:.913},{z:2.31,w:.78,y:.865}];
  c.box('Volvo underbody',0,.35,0,1.29,.14,4.42,m.black);c.sidePanels(profile,zs,r,.374,.31);
  c.solidDeck('Volvo long square bonnet',[profile[0],profile[1],profile[2],profile[3]],.73);
  const rearBase=wagon?2.15:1.25,rearRoof=wagon?1.99:.84,roofY=wagon?1.4255:1.3925;
  c.solidDeck('Volvo luggage deck',[{z:rearBase,w:.835,y:.945},profile.at(-1)],.735);
  c.box('Volvo front lower valance',0,.50,-2.28,1.51,.30,.09,m.paint);
  c.box('Volvo rear lower valance',0,.50,2.28,1.51,.30,.09,m.paint);
  for(const s of [-1,1]){
    c.box('Volvo inner door upholstery',s*.775,.66,.25,.035,.42,1.83,m.interiorDark);
    c.face('Volvo window shoulder',[[s*.845,.946,-.66],[s*.754,.974,-.66],[s*.754,.974,rearBase],[s*.835,.931,rearBase]],m.paint);
    c.beam('Volvo black side protection',[s*.857,.646,-.85],[s*.857,.646,1.07],.032,m.black,.018);
    c.beam('Volvo side chrome beltline',[s*.850,.861,-2.11],[s*.850,.861,2.11],.009,m.chrome);
    for(const z of [-.67,.33,1.30])c.beam('Volvo door vertical seam',[s*.853,.941,z],[s*.853,.348,z],.0065,m.seam);
    c.beam('Volvo door sill seam',[s*.852,.347,-.67],[s*.852,.347,1.30],.007,m.seam);
    for(const z of [.16,1.08]){
      c.box('Volvo door handle black surround',s*.867,.872,z,.022,.045,.135,m.black);
      c.box('Volvo door handle silver lever',s*.882,.878,z,.014,.014,.102,m.chrome);
    }
    c.cylinder('Volvo door lock',s*.869,.823,.14,.014,.012,m.chrome,'x',12);
    c.mirror(s,-.56,.995,.777);
    c.box('Volvo front amber corner lamp',s*.827,.737,-2.211,.030,.164,.184,m.amber);
    c.box('Volvo rear wraparound tail lamp',s*.820,.745,2.226,.039,.210,.158,m.red);
  }
  c.cabin({frontBase:-.68,frontRoof:-.245,rearRoof,rearBase,baseY:.976,roofY,baseHalf:.751,roofHalf:.671,bPillar:.32,doorEnd:1.28,wagon});
  c.seats({frontZ:-.05,rearZ:.76,width:.51,seatY:.56,headY:1.18});c.dashboard(.919,-.58);
  // U.S. rectangular sealed-beam quad headlamp fascia and diagonal ironmark bar.
  c.box('Volvo black grille',0,.752,-2.329,.690,.280,.041,m.black);
  for(const x of [-.355,.355])c.box('Volvo grille bright side rim',x,.752,-2.356,.020,.300,.024,m.chrome);
  for(const y of [.604,.902])c.box('Volvo grille bright cross rim',0,y,-2.356,.725,.020,.024,m.chrome);
  for(let k=-7;k<=7;k++)c.box('Volvo grille vertical slat',k*.043,.752,-2.357,.011,.266,.012,m.dullMetal);
  c.beam('Volvo diagonal grille sash',[-.32,.622,-2.373],[.32,.882,-2.373],.028,m.chrome,.018);
  c.torus('Volvo ironmark circle',0,.752,-2.384,.052,.008,m.chrome,'z',20);
  c.box('Volvo blue grille badge',0,.752,-2.396,.110,.033,.010,m.badge);
  for(const s of [-1,1]){
    c.box('Volvo paired headlamp dark surround',s*.581,.756,-2.319,.420,.277,.037,m.black);
    c.box('Volvo paired headlamp bright surround',s*.581,.756,-2.347,.409,.264,.015,m.chrome);
    for(const offset of [-.103,.103]){
      c.box('Volvo rectangular sealed beam',s*.581+offset,.756,-2.361,.177,.207,.018,m.lamp);
      for(let k=-2;k<=2;k++)c.box('Volvo headlamp fluting',s*.581+offset+k*.028,.756,-2.374,.002,.187,.003,m.dullMetal);
    }
  }
  for(const end of [-1,1]){
    c.box('Volvo massive black impact bumper',0,.469,end*2.374,1.692,.171,.141,m.black);
    c.box('Volvo bumper polished top',0,.548,end*2.372,1.671,.020,.134,m.chrome);
    c.box('Volvo bumper front rubber rib',0,.465,end*2.447,1.670,.047,.008,m.rubber);
    for(const s of [-1,1])c.box('Volvo bumper side return',s*.831,.469,end*2.265,.051,.171,.29,m.black);
  }
  if(wagon){
    for(const s of [-1,1]){
      c.box('Volvo wagon vertical rear lamp housing',s*.749,.796,2.325,.163,.386,.036,m.black);
      for(let k=0;k<3;k++)c.box('Volvo wagon rear lamp lens',s*.749,.681+k*.115,2.348,.137,.105,.016,k===2?m.amber:m.red);
    }
    c.box('Volvo wagon tailgate handle',0,.925,2.333,.22,.035,.029,m.black);
    c.beam('Volvo rear wiper',[-.02,1.05,2.174],[.30,1.17,2.174],.012,m.black);
  }else{
    for(const s of [-1,1]){
      c.box('Volvo tail lamp black border',s*.566,.747,2.320,.445,.222,.035,m.black);
      for(let row=0;row<2;row++)for(let col=0;col<3;col++){
        const material=row===1&&col===0?m.amber:row===0&&col===1?m.lamp:m.red;
        c.box('Volvo six-panel rear lens',s*(.424+col*.139),.694+row*.106,2.344,.128,.096,.016,material);
      }
    }
  }
  c.textPlate('Volvo front plate','82-5706',0,.449,-2.458,.305,.114,Math.PI);
  c.textPlate('Volvo rear plate','82-5706',0,.747,2.344,.305,.114);
  c.beam('Volvo hood center crease',[0,.913,-2.05],[0,.963,-.71],.005,m.paintShadow);
  c.cylinder('Volvo exhaust tailpipe',-.53,.24,2.17,.028,.42,m.dullMetal,'z',12);
  c.wheels(zs,1.418,r,.184,{spokes:8});
  const dimensions={length:4.8895,width:1.70942,height:wagon?1.4605:1.42748,wheelbase:wb,widthWithMirrors:1.96};
  return c.finish(dimensions,[{url:VOLVO_PRESS_KIT,source:'Volvo of America Corporation, 1982 passenger-car press kit, Dimensions page',basis:'192.5in length,67.3in width,104.3in wheelbase,56.2in sedan or57.5in wagon height. Trim is an interpreted U.S.240-series configuration.'},{note:`Tan 1982 Volvo 240 ${wagon?'station wagon':'four-door sedan'} is the current family-car interpretation. Exact engine, trim and paint shade are not yet confirmed.`}]);
}
