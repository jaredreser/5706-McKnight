/* Shared original geometry helpers for the metre-scale family cars. */
export function carTools(THREE,name,paintColor){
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
  function roundedBox(label,x,y,z,w,h,d,r,m=mats.paint){
    r=Math.max(0,Math.min(r,w*.49,h*.49,d*.49));
    if(r<1e-5)return box(label,x,y,z,w,h,d,m);
    const g=new THREE.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,n=g.attributes.normal;
    const v=new THREE.Vector3(),center=new THREE.Vector3(),normal=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);center.set(THREE.MathUtils.clamp(v.x,-w/2+r,w/2-r),THREE.MathUtils.clamp(v.y,-h/2+r,h/2-r),THREE.MathUtils.clamp(v.z,-d/2+r,d/2-r));
      normal.copy(v).sub(center).normalize();v.copy(center).addScaledVector(normal,r);
      p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);
    }
    const o=add(label,g,m);o.position.set(x,y,z);return o;
  }
  function surface(label,points,indices,m=mats.paint){
    const g=new THREE.BufferGeometry(),flat=Array.isArray(points[0])?points.flat():points;
    g.setAttribute('position',new THREE.Float32BufferAttribute(flat,3));
    if(indices)g.setIndex(Array.isArray(indices[0])?indices.flat():indices);
    const uv=[];for(let i=0;i<flat.length;i+=3)uv.push(flat[i],flat[i+2]);
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return add(label,g,m);
  }
  function badge(label,text,x,y,z,w,h,options={}){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.min(256,Math.round(512*h/w)));
    const ctx=c.getContext('2d');if(!ctx)return null;
    const {rotation=[0,0,0],background='transparent',color='#e4e7e0',font,borderColor}=options;
    if(background&&background!=='transparent'){ctx.fillStyle=background;ctx.fillRect(0,0,c.width,c.height);}
    if(borderColor){ctx.strokeStyle=borderColor;ctx.lineWidth=3;ctx.strokeRect(2,2,c.width-4,c.height-4);}
    ctx.font=font||`600 ${Math.floor(c.height*.70)}px Georgia,serif`;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    const lines=String(text).split('\n'),fontHeight=c.height/lines.length;
    for(let i=0;i<lines.length;i++){
      ctx.save();ctx.translate(c.width/2,fontHeight*(i+.5));
      const measured=ctx.measureText(lines[i]).width;ctx.scale(Math.min(1,(c.width-18)/Math.max(measured,1)),Math.min(1,1/lines.length));
      ctx.fillText(lines[i],0,0);ctx.restore();
    }
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.04,roughness:options.roughness??.36,metalness:options.metalness??.15,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    mat.name=label+' original lettering';
    const o=add(label,new THREE.PlaneGeometry(w,h),mat);o.position.set(x,y,z);o.rotation.set(...rotation);o.castShadow=false;return o;
  }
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
  function wheels(zs,track,radius,width,{whitewall=false,spokes=8,capStyle='slotted',capLabel=''}={}){
    for(const z of zs)for(const s of [-1,1]){
      const x=s*track/2; cylinder('radial tire',x,radius,z,radius-.008,width,mats.rubber);
      for(const side of [-1,1])torus('rounded tire sidewall',x+side*(width/2-.026),radius,z,radius-.043,.043,mats.rubber);
      const ox=x+s*(width/2+.004);
      cylinder('steel wheel face',ox,radius,z,radius*.66,.012,mats.dullMetal);
      torus('bright wheel trim ring',ox+s*.012,radius,z,radius*.66,.012,mats.chrome);
      if(whitewall)torus('thin whitewall ring',ox+s*.003,radius,z,radius*.82,.009,mats.whitewall);
      if(capStyle==='dish'){
        for(let k=0;k<12;k++){
          const a=k*Math.PI*2/12,rr=radius*.53;
          sphere('steel wheel cooling aperture',ox+s*.014,radius+Math.cos(a)*rr,z+Math.sin(a)*rr,.004,.019,.026,mats.black);
        }
        sphere('rounded bright full wheelcap',ox+s*.018,radius,z,.030,radius*.43,radius*.43,mats.chrome);
        torus('wheelcap concentric pressing',ox+s*.041,radius,z,radius*.33,.004,mats.dullMetal);
        cylinder('wheelcap center medallion',ox+s*.050,radius,z,.045,.006,mats.black,'x',24);
        if(capLabel)badge('wheelcap '+capLabel,capLabel,ox+s*.055,radius,z,.073,.020,{rotation:[0,s*Math.PI/2,0],color:'#e4e4d8',font:'700 80px Georgia,serif'});
      }else{
        sphere('domed period hub cap',ox+s*.018,radius,z,.035,radius*.32,radius*.32,mats.chrome);
        for(let k=0;k<spokes;k++){
          const a=k*Math.PI*2/spokes,r1=radius*.38,r2=radius*.60;
          beam('wheel slot',[ox+s*.011,radius+Math.cos(a)*r1,z+Math.sin(a)*r1],[ox+s*.011,radius+Math.cos(a)*r2,z+Math.sin(a)*r2],.023,mats.black,.015);
        }
        for(let k=0;k<5;k++){const a=k*Math.PI*2/5;cylinder('wheel lug',ox+s*.046,radius+Math.cos(a)*.053,z+Math.sin(a)*.053,.009,.012,mats.dullMetal,'x',8);}
      }
      for(const fraction of [.74,.94])torus('molded tire sidewall bead',ox-s*.008,radius,z,radius*fraction,.0016,mats.tread,'x',36);
      const valveAngle=.75;
      beam('black tire valve stem',[ox+s*.009,radius+Math.cos(valveAngle)*radius*.59,z+Math.sin(valveAngle)*radius*.59],[ox+s*.038,radius+Math.cos(valveAngle)*radius*.62,z+Math.sin(valveAngle)*radius*.62],.008,mats.black);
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
      if(!b){b={m:o.material,shadow:o.castShadow,p:[],n:[],uv:[],indices:[],parts:[]};batches.set(key,b);}
      const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;b.parts.push(o.name);
      const offset=b.p.length/3,count=g.index?.count??p.count;
      for(let i=0;i<count;i++)b.indices.push(offset+(g.index?g.index.getX(i):i));
      for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));b.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);}g.dispose();
    });
    const group=new THREE.Group();group.name=name;
    for(const b of batches.values()){
      const g=new THREE.BufferGeometry();g.setIndex(b.indices);g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));g.computeBoundingSphere();const mesh=new THREE.Mesh(g,b.m);mesh.name=name+' '+b.m.name;mesh.castShadow=b.shadow;mesh.receiveShadow=true;mesh.userData.parts=b.parts;group.add(mesh);
    }
    work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
    group.userData.vehicle={name,dimensions,referenceNotes,authoredGeometry:true};
    return {group,dimensions,referenceNotes};
  }
  return {mats,material,add,box,roundedBox,surface,badge,face,beam,sphere,cylinder,torus,lineLoop,sidePanels,solidDeck,wheels,cabin,seats,dashboard,textPlate,mirror,finish};
}

