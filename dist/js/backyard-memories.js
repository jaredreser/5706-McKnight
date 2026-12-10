/* Backyard objects remembered in Jared's layout drawing.
 * All dimensions are metres. Existing aerial-calibrated buildings, paths and
 * parcel edges remain authoritative. Object sizes and finishes are provisional.
 * Nothing here changes the 0.762 m front-yard oak or introduces a palm.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildBackyardMemories(THREE,site){
  const floorY=site.yardHeight??.15;
  const kit=createFurnishingKit(THREE,{floorY},'Backyard memories');
  const colliders=[];
  const materials={
    timber:kit.material('Backyard weathered cedar wood',0x8b694a,{roughness:.9}),
    endgrain:kit.material('Backyard warm cedar trim wood',0xa88158,{roughness:.85}),
    darkwood:kit.material('Backyard shaded wood',0x67513d,{roughness:.94}),
    metal:kit.material('Backyard galvanized metal',0xa6b2b1,{roughness:.35,metalness:.65}),
    darkmetal:kit.material('Backyard dark metal',0x424b44,{roughness:.6,metalness:.5}),
    cream:kit.material('Backyard cream enamel',0xddd9ba,{roughness:.52,metalness:.2}),
    rope:kit.material('Backyard natural rope',0xb8a17b,{roughness:1}),
    rubber:kit.material('Backyard tire rubber',0x292c28,{roughness:.98}),
    canvas:kit.material('Backyard hammock canvas',0xcfc9a0,{roughness:.97,side:THREE.DoubleSide}),
    canvasStripe:kit.material('Backyard hammock sage stripe',0x7b956c,{roughness:.98,side:THREE.DoubleSide}),
    poolWall:kit.material('Backyard pool pale blue wall',0x80b7c1,{roughness:.48,side:THREE.DoubleSide}),
    poolLiner:kit.material('Backyard pool blue liner',0x63a2b6,{roughness:.4,side:THREE.DoubleSide}),
    poolRim:kit.material('Backyard pool white rim',0xe5e4cf,{roughness:.5}),
    water:kit.material('Backyard pool water',0x4f9faf,{roughness:.23,metalness:.12}),
    ripple:kit.material('Backyard pool reflected light',0xa4d3d1,{roughness:.3}),
    bark:kit.material('Backyard rough tree bark',0x71614d,{roughness:1}),
    barkLight:kit.material('Backyard bark ridges',0x8b785a,{roughness:1}),
    leaves:[0x496e3e,0x5a7d44,0x63864b,0x42633b].map((color,i)=>kit.material(`Backyard leaf ${i}`,color,{roughness:1})),
    soil:kit.material('Backyard garden soil',0x584538,{roughness:1}),
    orange:kit.material('Backyard orange basketball',0xb36e37,{roughness:1}),
    backboard:kit.material('Backyard pale backboard',0xe2e0cd,{roughness:.85}),
    rim:kit.material('Backyard red basketball rim',0x9f4834,{roughness:.6,metalness:.4}),
    yellow:kit.material('Cable car yellow molded body',0xf4c526,{roughness:.43}),
    toyBlue:kit.material('Toy basketball hoop blue plastic',0x418eb3,{roughness:.56}),
    toyRed:kit.material('Toy basketball hoop red plastic',0xd4543e,{roughness:.51}),
    redGlass:[0xbb242d,0x8b1524,0xe13c36].map((color,i)=>kit.material(`Broken ruby glass ${i}`,color,{roughness:.18,metalness:.06,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide})),
  };
  let seed=57061984;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const v=p=>new THREE.Vector3(...p);
  const makeItem=(id,name,x,z,width,depth,height,extra={})=>kit.item({id,name,roomId:'backyard',category:'backyard',x,z,width,depth,height,collide:false,...extra});
  const box=(p,n,w,h,d,x,y,z,m)=>kit.box(p,n,w,h,d,x,y,z,m);
  const cylinder=(p,n,rt,rb,h,x,y,z,m,s=16)=>kit.cylinder(p,n,rt,rb,h,x,y,z,m,s);
  function rod(parent,name,a,b,r,mat,endRadius=r,segments=8){
    const av=v(a),bv=v(b),direction=bv.clone().sub(av);
    const mesh=kit.mesh(parent,name,new THREE.CylinderGeometry(endRadius,r,direction.length(),segments),mat);
    mesh.position.copy(av.add(bv).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    return mesh;
  }
  function sphere(parent,name,r,x,y,z,mat,sx=1,sy=1,sz=1){
    const mesh=kit.mesh(parent,name,new THREE.SphereGeometry(r,10,7),mat,x,y,z);mesh.scale.set(sx,sy,sz);return mesh;
  }
  function torus(parent,name,r,t,x,y,z,mat,flat=true,segments=40){
    const mesh=kit.mesh(parent,name,new THREE.TorusGeometry(r,t,6,segments),mat,x,y,z);if(flat)mesh.rotation.x=-Math.PI/2;return mesh;
  }
  function curveRod(parent,name,points,r,mat,segments=24){
    const curve=new THREE.CatmullRomCurve3(points.map(v));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,segments,r,6,false),mat);
  }
  // Colliders represent actual solid parts, never tree canopies or hanging cable.
  function collision(id,name,x,z,w,d,y0,y1,yaw=0){
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
    const halfX=(w*c+d*s)/2,halfZ=(d*c+w*s)/2;
    colliders.push({name,type:'backyard',itemId:id,roomId:'backyard',enabled:true,minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ,minY:floorY+y0,maxY:floorY+y1});
  }
  function localCollision(id,name,parent,x,z,w,d,y0,y1){
    const a=parent.rotation.y,c=Math.cos(a),s=Math.sin(a);
    collision(id,name,parent.position.x+x*c+z*s,parent.position.z-x*s+z*c,w,d,y0,y1,a);
  }

  // The sketch specifies a pool but no dimensions or construction type. This
  // deliberately low, round wading pool is easy to replace after more photos.
  {
    const p=makeItem('backyard-pool','Round childhood pool',1.55,-26.35,3.1,3.1,.46,{symbol:'pool',notes:'Unmeasured sketch circle: provisional 3.0 m diameter, 0.44 m sidewall, shallow round pool.'});
    cylinder(p,'Pool blue floor',1.47,1.47,.035,0,.03,0,materials.poolLiner,64);
    kit.mesh(p,'Open pool sidewall',new THREE.CylinderGeometry(1.5,1.5,.42,64,1,true),materials.poolWall,0,.24,0);
    kit.mesh(p,'Inner blue pool liner',new THREE.CylinderGeometry(1.464,1.464,.40,64,1,true),materials.poolLiner,0,.23,0);
    torus(p,'Continuous pale pool coping',1.485,.033,0,.445,0,materials.poolRim,true,72);
    torus(p,'Pool base rail',1.5,.024,0,.045,0,materials.poolRim,true,72);
    for(let i=0;i<24;i++){
      const a=i*Math.PI*2/24;
      cylinder(p,'Pool upright seam',.009,.009,.36,Math.cos(a)*1.505,.24,Math.sin(a)*1.505,materials.poolRim,5);
    }
    const water=kit.mesh(p,'Still shallow water',new THREE.CircleGeometry(1.46,72),materials.water,0,.335,0);water.rotation.x=-Math.PI/2;
    water.castShadow=false;
    for(const [r,x,z] of [[.42,.25,-.15],[.65,.25,-.15],[.32,-.56,.51]]){
      const ring=torus(p,'Fine water reflection',r,.0045,x,.34,z,materials.ripple,true,48);ring.scale.set(1,.78,1);ring.castShadow=false;
    }
    // Four strips plus a central square approximate the circle more closely than
    // one large square, allowing people to pass its otherwise empty corners.
    collision('backyard-pool','Pool water and sidewall',1.55,-26.35,2.2,2.2,0,.48);
    collision('backyard-pool','Pool north curve',1.55,-27.6,1.7,.55,0,.48);
    collision('backyard-pool','Pool south curve',1.55,-25.1,1.7,.55,0,.48);
    collision('backyard-pool','Pool west curve',.3,-26.35,.55,1.7,0,.48);
    collision('backyard-pool','Pool east curve',2.8,-26.35,.55,1.7,0,.48);
  }

  function backyardTree(id,name,x,z,height,spread,extra={}){
    const tree=makeItem(id,name,x,z,spread*2.15,spread*2.15,height,{symbol:'tree',notes:'Backyard tree location follows the memory drawing; species, age and crown shape are provisional. Only its trunk blocks movement.',...extra});
    const trunkHeight=height*.58;
    cylinder(tree,'Tapered backyard trunk',.095,.18,trunkHeight,0,trunkHeight/2,0,materials.bark,11);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      rod(tree,'Exposed root',[0,.23,0],[Math.cos(a)*(.39+random()*.17),.025,Math.sin(a)*(.39+random()*.17)],.07,materials.bark,.017,7);
      rod(tree,'Bark ridge',[Math.cos(a)*.167,.12,Math.sin(a)*.167],[Math.cos(a)*.103,trunkHeight-.15,Math.sin(a)*.103],.012,materials.barkLight,.006,5);
    }
    for(let i=0;i<9;i++){
      const a=i*2.39996,r=spread*(.48+random()*.19),endY=height*(.62+random()*.22);
      const start=[0,trunkHeight*(.66+random()*.32),0],end=[Math.cos(a)*r,endY,Math.sin(a)*r];
      rod(tree,'Spreading tree limb',start,end,.075,materials.bark,.019,8);
      for(let k=0;k<3;k++){
        const aa=a+(k-1)*.53;
        rod(tree,'Small tree branch',end,[end[0]+Math.cos(aa)*.4,end[1]+.35,end[2]+Math.sin(aa)*.4],.019,materials.bark,.005,6);
      }
    }
    // Uneven overlapping crown clusters stay within the intended crown envelope.
    for(let i=0;i<40;i++){
      const a=i*2.39996,r=Math.sqrt(random())*spread*.68;
      const xx=Math.cos(a)*r,zz=Math.sin(a)*r,yy=height*.72+random()*height*.18;
      sphere(tree,'Leafy backyard crown',.53,xx,yy,zz,materials.leaves[i%4],.8+random()*.25,.74+random()*.45,.8+random()*.25);
    }
    collision(id,`${name} trunk`,x,z,.42,.42,0,trunkHeight);
    return tree;
  }
  const tireTree=backyardTree('backyard-tire-tree','Tree beside the tire swing',-.8,-19.65,5.2,1.9);
  const cableTreeX=site.lot.x1+1.31,cableTreeZ=-25.35;
  backyardTree('backyard-cable-tree','Cable support tree in the east neighbor’s yard',cableTreeX,cableTreeZ,5.7,1.65,{
    spatialScope:'east-neighbor',confirmedPlacement:true,
    notes:'Jared confirmed that the east cable-support tree stood in the neighbor’s yard. Its trunk is now 1.31 m beyond the east fence; species, crown and exact offset are provisional.'
  });
  // A low horizontal limb gives the tire a believable attachment.
  rod(tireTree,'Tire-swing support limb',[0,2.6,0],[1.65,2.85,.12],.085,materials.bark,.04,9);
  {
    const p=makeItem('backyard-tire-swing','Rope and tire swing',.76,-19.53,.67,.30,2.85,{symbol:'swing',notes:'Static tire swing attached to the middle backyard tree.'});
    const tire=torus(p,'Old vertical tire',.245,.079,0,.83,0,materials.rubber,false,36);tire.scale.z=.85;
    torus(p,'Outer tire sidewall bead',.255,.016,0,.83,.064,materials.rubber,false,36);
    torus(p,'Inner tire sidewall bead',.194,.009,0,.83,-.064,materials.rubber,false,36);
    for(let i=0;i<22;i++){
      const a=i*Math.PI*2/22;
      const tread=box(p,'Tire tread block',.045,.025,.125,Math.cos(a)*.315,.83+Math.sin(a)*.315,0,materials.rubber);tread.rotation.z=a-Math.PI/2;
    }
    rod(p,'Tire swing rope',[0,1.16,0],[0,2.82,0],.012,materials.rope,.012,6);
    for(let i=0;i<4;i++)torus(p,'Rope binding around tire',.022,.006,0,1.14+i*.014,0,materials.rope,true,12);
    collision('backyard-tire-swing','Hanging tire',.76,-19.53,.66,.22,.5,1.18);
  }

  // Canvas follows a shallow catenary-like sag, with spreader bars and ropes.
  {
    const p=makeItem('backyard-hammock','Canvas hammock beside the tree',-2.13,-18.62,3.33,1.02,1.48,{yaw:.63,symbol:'hammock',notes:'Canvas hammock between the remembered tree and an inferred timber support. Placement and finish provisional.'});
    cylinder(p,'Hammock garden post',.065,.075,1.52,-1.57,.76,0,materials.timber,10);
    const clothWidth=.82,clothLength=2.15;
    function clothStrip(name,z0,z1,mat){
      const positions=[],uvs=[],indices=[],segments=24;
      for(let i=0;i<=segments;i++){
        const t=i/segments,x=(t-.5)*clothLength,y=.53+.49*Math.pow(Math.abs(t-.5)*2,1.75);
        for(const z of [z0,z1]){positions.push(x,y+.045*Math.pow(z/(clothWidth/2),2),z);uvs.push(t,(z+clothWidth/2)/clothWidth);}
      }
      for(let i=0;i<segments;i++){const j=i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();kit.mesh(p,name,geo,mat);
    }
    for(let i=0;i<7;i++){const z0=-clothWidth/2+i*clothWidth/7;clothStrip('Woven hammock canvas',z0,z0+clothWidth/7,i%3===0?materials.canvasStripe:materials.canvas);}
    for(const side of [-1,1]){
      rod(p,'Wooden hammock spreader',[side*1.075,1.05,-.47],[side*1.075,1.05,.47],.022,materials.endgrain,.022,8);
      for(let i=0;i<9;i++)rod(p,'Hammock suspension cord',[side*1.075,1.05,-.42+i*.105],[side*1.55,1.43,0],.005,materials.rope,.005,5);
      curveRod(p,'Reinforced hammock edge',[[-1.075,1.07,side*.41],[-.5,.67,side*.41],[0,.57,side*.41],[.5,.67,side*.41],[1.075,1.07,side*.41]],.007,materials.rope,24);
    }
    localCollision('backyard-hammock','Hammock support post',p,-1.57,0,.17,.17,0,1.52);
    localCollision('backyard-hammock','Hammock canvas',p,0,0,2.15,.82,.51,1.08);
  }

  // The raised timber fort is a visible memory prop. Elevated movement is not
  // enabled; the platform and ladder are solid instead of walk-through geometry.
  const fort=makeItem('backyard-fort','Wooden fort with slide',6.0,-20.7,2.16,5.12,3.20,{yaw:.55,symbol:'fort',notes:'Provisional 2.0 m square timber fort, deck 1.30 m high, with north-facing metal slide. Decorative, not climbable in this pass.'});
  {
    const p=fort,deck=1.3;
    for(const x of [-.91,.91])for(const z of [-.91,.91]){
      box(p,'Fort square timber post',.115,3.05,.115,x,1.525,z,materials.timber);
      localCollision('backyard-fort','Fort timber post',p,x,z,.14,.14,0,3.05);
    }
    for(let i=0;i<13;i++)box(p,'Fort deck plank',1.98,.075,.145,0,deck,-.90+i*.15,i%3===0?materials.endgrain:materials.timber);
    for(const x of [-.84,.84])box(p,'Fort deck bearer',.12,.18,2.04,x,deck-.12,0,materials.darkwood);
    for(const z of [-.84,.84])box(p,'Fort deck cross bearer',2.03,.18,.12,0,deck-.20,z,materials.darkwood);
    for(const x of [-1.0,1.0]){
      box(p,'Fort side handrail',.08,.09,2.08,x,2.13,0,materials.endgrain);
      for(let i=0;i<10;i++)box(p,'Fort side rail picket',.045,.74,.055,x,1.72,-.90+i*.2,materials.timber);
      rod(p,'Fort diagonal brace',[x*.90,.22,-.90],[x*.90,1.2,.10],.038,materials.timber,.038,5);
    }
    // Both slide and ladder have a real gap in the front/back handrail.
    for(const z of [-1,1])for(const x of [-.73,.73]){
      box(p,'Fort short end handrail',.55,.09,.08,x,2.13,z,materials.endgrain);
      for(const dx of [-.18,0,.18])box(p,'Fort end rail picket',.055,.74,.045,x+dx,1.72,z,materials.timber);
    }
    // A light slatted roof supplies shade without hiding the platform in aerial view.
    for(let i=0;i<14;i++){
      const x=-1.06+i*.163,y=3.05+.18*(1-Math.abs(x)/1.14);
      box(p,'Fort slatted timber canopy',.13,.045,2.24,x,y,0,materials.endgrain);
    }
    for(const z of [-1.04,1.04]){
      rod(p,'Fort roof frame',[-1.12,3.04,z],[0,3.24,z],.04,materials.timber,.04,5);
      rod(p,'Fort roof frame',[0,3.24,z],[1.12,3.04,z],.04,materials.timber,.04,5);
    }
    // Five shallow wooden ladder treads lean toward the south opening.
    for(const x of [-.37,.37])rod(p,'Fort ladder stringer',[x,.06,2.02],[x,1.32,1.01],.044,materials.timber,.044,6);
    for(let i=0;i<5;i++){const t=(i+1)/5;box(p,'Fort ladder tread',.78,.055,.18,0,.06+t*1.24,2.02-t*1.01,materials.endgrain);}
    localCollision('backyard-fort','Raised fort platform',p,0,0,2.03,2.03,1.18,1.4);
    localCollision('backyard-fort','Fort ladder',p,0,1.52,.84,1.15,0,1.36);
    // A galvanized slide has a rolled bottom, turned-up sides and top handles.
    const slidePoints=[[0,1.32,-1.02],[0,1.26,-1.28],[0,.75,-2.12],[0,.17,-3.12],[0,.12,-3.7]];
    for(let i=0;i<slidePoints.length-1;i++){
      const a=slidePoints[i],b=slidePoints[i+1],length=v(b).sub(v(a)).length();
      const panel=box(p,'Galvanized slide bed',.59,.035,length,0,(a[1]+b[1])/2,(a[2]+b[2])/2,materials.metal);
      panel.rotation.x=-Math.atan2(b[1]-a[1],b[2]-a[2]);
    }
    for(const x of [-.315,.315]){
      curveRod(p,'Raised slide side',slidePoints.map(q=>[x,q[1]+.055,q[2]]),.035,materials.metal,28);
      curveRod(p,'Slide hand grip',[[x,1.3,-1.35],[x,1.9,-1.25],[x,2.05,-.90],[x,1.75,-.67]],.018,materials.metal,18);
    }
    rod(p,'Slide lower support',[-.26,.02,-2.85],[-.26,.33,-2.85],.022,materials.metal);
    rod(p,'Slide lower support',[.26,.02,-2.85],[.26,.33,-2.85],.022,materials.metal);
    localCollision('backyard-fort','Fort slide upper half',p,0,-1.73,.73,1.47,.2,1.38);
    localCollision('backyard-fort','Fort slide runout',p,0,-3.12,.73,1.32,0,.62);
  }
  {
    const p=makeItem('backyard-fort-swings','Two swings beside the fort',6.0,-20.7,4.70,1.82,2.47,{yaw:.55,symbol:'swing',notes:'Two simple rope swings hang on a beam attached to the wooden fort; positions inferred from the drawing.'});
    box(p,'Swing beam',3.56,.14,.14,-2.65,2.36,.1,materials.timber);
    for(const z of [-.70,.90]){
      rod(p,'Swing end A-frame',[-4.34,.03,z],[-4.34,2.38,.1],.065,materials.timber,.065,8);
      localCollision('backyard-fort-swings','Swing A-frame foot',p,-4.34,z,.18,.18,0,.55);
    }
    rod(p,'Swing A-frame brace',[-4.34,.85,-.42],[-4.34,.85,.62],.035,materials.endgrain,.035,6);
    for(const x of [-2.02,-3.32]){
      box(p,'Wooden swing seat',.48,.045,.23,x,.53,.1,materials.darkwood);
      for(const dx of [-.20,.20]){
        rod(p,'Swing hanging rope',[x+dx,.55,.10],[x+dx,2.31,.10],.009,materials.rope,.009,6);
        torus(p,'Swing eye bolt',.025,.007,x+dx,2.3,.10,materials.darkmetal,false,12);
      }
      localCollision('backyard-fort-swings','Suspended swing seat',p,x,.1,.5,.27,.49,.59);
    }
  }

  // Jared's cable car was a yellow triangle with two hand grips. The trolley
  // hangs directly from the cable, and there is no seat underneath the rider.
  {
    const x0=-.8,z0=-19.65,x1=cableTreeX,z1=cableTreeZ;
    const p=makeItem('backyard-cable-car','Yellow triangular cable car and two handles',(x0+x1)/2,(z0+z1)/2,x1-x0+.1,5.9,3.12,{
      symbol:'cable',spatialScope:'cable-to-east-neighbor',confirmedPlacement:true,
      notes:'Jared confirmed a yellow triangular hanging handhold with two handles and no seat. The cable now reaches the support tree beyond the east fence. Cable height, trolley details and handle dimensions are provisional; the prop is static.'
    });
    const a=[x0-p.position.x,2.80,z0-p.position.z],b=[x1-p.position.x,3.02,z1-p.position.z];
    const mid=[(a[0]+b[0])/2,2.63,(a[2]+b[2])/2];
    const cableCurve=new THREE.CatmullRomCurve3([v(a),v(mid),v(b)]);
    kit.mesh(p,'Cable reaching the neighbor’s tree',new THREE.TubeGeometry(cableCurve,56,.010,6,false),materials.darkmetal);
    // Sample the same actual curve for the trolley to keep its wheel on the wire.
    const trolleyAt=cableCurve.getPoint(.66),tangent=cableCurve.getTangent(.66).normalize();
    const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
    const frame=new THREE.Group();frame.name='Yellow triangular hanging handhold';frame.position.copy(trolleyAt);
    frame.rotation.y=Math.atan2(side.z*-1,side.x);p.add(frame);
    const wheel=torus(frame,'Cable trolley flanged wheel',.052,.015,0,.043,0,materials.metal,false,20);wheel.rotation.y=Math.PI/2;
    for(const s of [-1,1]){
      box(frame,'Yellow trolley side plate',.015,.154,.145,s*.035,-.012,0,materials.yellow);
      const axle=cylinder(frame,'Trolley axle cap',.018,.018,.015,s*.046,.041,0,materials.darkmetal,12);axle.rotation.z=Math.PI/2;
      rod(frame,'Trolley lower cheek',[s*.035,-.065,0],[s*.015,-.17,0],.015,materials.yellow,.015,8);
    }
    rod(frame,'Short yellow hanging link',[0,-.13,0],[0,-.31,0],.022,materials.yellow,.022,10);
    const top=[0,-.30,0],left=[-.185,-.61,0],right=[.185,-.61,0];
    for(const [start,end] of [[top,left],[left,right],[right,top]])rod(frame,'Yellow triangular handhold frame',start,end,.031,materials.yellow,.031,10);
    for(const s of [-1,1]){
      rod(frame,'Yellow hand grip',[s*.17,-.61,0],[s*.34,-.61,0],.043,materials.yellow,.043,12);
      const stop=cylinder(frame,'Rounded yellow hand grip end stop',.047,.047,.019,s*.345,-.61,0,materials.yellow,12);stop.rotation.z=Math.PI/2;
      for(let j=0;j<5;j++){
        const grip=torus(frame,'Molded hand grip ridge',.043,.0025,s*(.21+j*.024),-.61,0,materials.yellow,false,16);grip.rotation.y=Math.PI/2;
      }
    }
    // Straps wrap the supporting trunks at the cable's two attachment heights.
    for(const endpoint of [a,b]){
      torus(p,'Cable anchor strap around tree',.132,.012,endpoint[0],endpoint[1],endpoint[2],materials.darkmetal,true,24);
      rod(p,'Cable anchor eye',[endpoint[0],endpoint[1],endpoint[2]],[endpoint[0]-.12,endpoint[1],endpoint[2]],.016,materials.metal,.016,8);
    }
  }

  {
    const p=makeItem('backyard-corner-garden','Small corner garden',7.8,-28.4,2.5,2.20,.8,{symbol:'garden',notes:'Triangular rear-east garden bed follows the sketch. Soil, edging and young vegetables are inferred.'});
    const shape=new THREE.Shape();shape.moveTo(-1.17,1.05);shape.lineTo(1.17,1.05);shape.lineTo(1.17,-1.05);shape.closePath();
    const soil=kit.mesh(p,'Triangular cultivated soil',new THREE.ShapeGeometry(shape),materials.soil,0,.065,0);soil.rotation.x=-Math.PI/2;
    const corners=[[-1.17,.1,-1.05],[1.17,.1,-1.05],[1.17,.1,1.05]];
    for(let i=0;i<3;i++)rod(p,'Low timber garden edging',corners[i],corners[(i+1)%3],.05,materials.timber,.05,5);
    for(const [x,z] of [[-.66,-.80],[-.10,-.80],[.48,-.80],[.98,-.80],[.48,-.23],[.98,-.23],[.98,.39]]){
      cylinder(p,'Vegetable stem',.008,.012,.28,x,.21,z,materials.leaves[0],5);
      for(let k=0;k<5;k++){
        const a=k*2.4;
        const leaf=sphere(p,'Garden vegetable leaf',.11,x+Math.cos(a)*.12,.17+k*.035,z+Math.sin(a)*.12,materials.leaves[k%4],1,.35,.7);leaf.rotation.z=Math.sin(a)*.45;
      }
    }
    // Low edging is visible but stepping into the garden is left unrestricted.
  }

  // Round patio table and four matching strap chairs fit between the two wings.
  {
    const p=makeItem('backyard-patio-table','Round patio table',-.8,-13.65,1.25,1.25,.76,{symbol:'table',notes:'Round patio table is drawn here. Cream metal frame and slatted tabletop are provisional.'});
    cylinder(p,'Patio tabletop rim',.61,.61,.045,0,.73,0,materials.cream,48);
    for(let i=0;i<9;i++){
      const z=(i-4)*.128,length=2*Math.sqrt(Math.max(0,.575*.575-z*z));
      box(p,'Patio table slat',length,.016,.113,0,.763,z,materials.endgrain);
    }
    for(const x of [-.32,.32])for(const z of [-.32,.32])rod(p,'Patio table metal leg',[x,.02,z],[x*.78,.71,z*.78],.017,materials.cream,.017,8);
    rod(p,'Patio table cross brace',[-.33,.19,-.33],[.33,.19,.33],.012,materials.cream);
    rod(p,'Patio table cross brace',[-.33,.19,.33],[.33,.19,-.33],.012,materials.cream);
    collision('backyard-patio-table','Round patio table',-.8,-13.65,1.20,1.20,0,.79);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,x=-.8+Math.sin(a)*1.05,z=-13.65+Math.cos(a)*1.05;
      const chair=makeItem(`backyard-patio-chair-${i+1}`,'Patio strap chair',x,z,.52,.56,.85,{yaw:a,symbol:'chair',notes:'Chair arrangement inferred around the remembered round patio table.'});
      for(const xx of [-.23,.23]){
        for(const zz of [-.22,.22])rod(chair,'Patio chair tubular leg',[xx,.03,zz],[xx,.43,zz],.014,materials.cream,.014,7);
        rod(chair,'Patio chair back upright',[xx,.40,.23],[xx,.85,.29],.014,materials.cream,.014,7);
        rod(chair,'Patio chair seat edge',[xx,.43,-.23],[xx,.43,.23],.014,materials.cream,.014,7);
      }
      rod(chair,'Patio chair top rail',[-.23,.85,.29],[.23,.85,.29],.014,materials.cream,.014,7);
      for(let j=0;j<5;j++)box(chair,'Patio chair vinyl seat strap',.43,.014,.066,0,.45,-.17+j*.085,j%2?materials.canvasStripe:materials.canvas);
      for(let j=0;j<4;j++)box(chair,'Patio chair vinyl back strap',.43,.055,.014,0,.55+j*.083,.25+j*.012,j%2?materials.canvasStripe:materials.canvas);
      collision(`backyard-patio-chair-${i+1}`,'Patio chair',x,z,.5,.55,0,.87,a);
    }
  }

  function hoop(id,name,x,z,rimHeight,scale,{toy=false}={}){
    // Both boards lie in the X/Y plane; their target and rim project toward +Z,
    // which is the street in the aerial-calibrated property coordinate system.
    const p=makeItem(id,name,x,z,1.20*scale,.9*scale,rimHeight+.63*scale,{
      symbol:'hoop',confirmedPlacement:true,spatialScope:toy?'lot':'garage-mounted',facing:'south-to-street',
      notes:toy?'Jared confirmed a small toy basketball hoop facing the street. A low plastic base, post, 0.48 m board and 0.92 m rim are provisional size and color interpretations.':'Jared confirmed the large hoop was fixed to the center of the garage, facing the street. Metal brackets connect it to the front-center pier/header; the two door bays remain open beneath it. Board dimensions and rim height are provisional.'
    });
    const faceMaterial=toy?materials.toyRed:materials.rim;
    const rimRadius=.225*scale,boardY=rimHeight+.25*scale,boardZ=0;
    if(toy){
      // A little molded toy, not a scaled-down regulation steel goal.
      const base=box(p,'Toy hoop low plastic base',.47,.075,.43,0,.042,-.105,materials.toyBlue);
      cylinder(p,'Toy hoop rounded base cap',.17,.20,.035,0,.095,-.10,materials.toyBlue,24);
      cylinder(p,'Toy hoop plastic upright',.023,.037,rimHeight+.15*scale,0,(rimHeight+.15*scale)/2,-.13,materials.toyRed,12);
      rod(p,'Toy backboard support',[0,rimHeight+.14*scale,-.13],[0,boardY,-.018],.025,materials.toyRed,.025,9);
      collision(id,'Toy hoop low plastic base',x,z-.105,.47,.43,0,.115);
      collision(id,'Toy basketball upright',x,z-.13,.09,.09,.10,rimHeight+.15*scale);
      base.userData.toy=true;
    }else{
      // The roof is not moved. A compact bracket rises from the existing center
      // pier/header just in front of the eave, clear of both open door portals.
      const garage=site.garage,wallFront=garage.z1-garage.wallInset;
      const pierZ=wallFront+.06-z,attachY=2.55-floorY;
      for(const xx of [-.10,.10]){
        box(p,'Garage hoop mounting plate',.09,.20,.024,xx,attachY,pierZ,materials.darkmetal);
        rod(p,'Garage-mounted vertical hoop bracket',[xx,attachY-.05,pierZ],[xx,boardY+.22*scale,-.065],.028,materials.darkmetal,.028,10);
        rod(p,'Garage hoop diagonal brace',[xx,attachY,pierZ],[xx,boardY-.15*scale,-.065],.025,materials.darkmetal,.025,10);
        for(const dy of [-.062,.062]){
          const bolt=cylinder(p,'Garage mounting bolt',.014,.014,.012,xx,attachY+dy,pierZ+.018,materials.metal,8);bolt.rotation.x=Math.PI/2;
        }
      }
      box(p,'Garage hoop rear cross bracket',.66*scale,.055,.055,0,boardY,-.065,materials.darkmetal);
      collision(id,'Garage-mounted backboard',x,z,1.18*scale,.055*scale,boardY-.365*scale,boardY+.365*scale);
    }
    box(p,toy?'Toy basketball backboard':'Garage basketball backboard',1.18*scale,.73*scale,.045*scale,0,boardY,boardZ,materials.backboard);
    for(const xx of [-.573,.573])box(p,'Backboard colored edge',.022*scale,.73*scale,.012*scale,xx*scale,boardY,.026*scale,faceMaterial);
    for(const yy of [boardY-.354*scale,boardY+.354*scale])box(p,'Backboard colored edge',1.18*scale,.022*scale,.012*scale,0,yy,.026*scale,faceMaterial);
    for(const xx of [-.22,.22])box(p,'South-facing backboard target stripe',.016*scale,.28*scale,.009*scale,xx*scale,rimHeight+.22*scale,.027*scale,faceMaterial);
    for(const yy of [rimHeight+.08*scale,rimHeight+.36*scale])box(p,'South-facing backboard target stripe',.46*scale,.016*scale,.009*scale,0,yy,.027*scale,faceMaterial);
    rod(p,'South-facing basketball rim mount',[0,rimHeight,.025*scale],[0,rimHeight,.13*scale],.022*scale,faceMaterial);
    const rimZ=.335*scale;
    torus(p,'South-facing basketball hoop rim',rimRadius,.014*scale,0,rimHeight,rimZ,faceMaterial,true,32);
    for(let i=0;i<12;i++){
      const a=i*Math.PI*2/12,b=a+Math.PI/6;
      rod(p,'Basketball net cord',[Math.cos(a)*.22*scale,rimHeight-.015*scale,rimZ+Math.sin(a)*.22*scale],[Math.cos(b)*.135*scale,rimHeight-.34*scale,rimZ+Math.sin(b)*.135*scale],.0037*scale,materials.rope,.0037*scale,4);
    }
    torus(p,'Basketball net lower loop',.135*scale,.0037*scale,0,rimHeight-.34*scale,rimZ,materials.rope,true,24);
  }
  hoop('backyard-large-hoop','Basketball hoop fixed to the garage center',(site.garage.x0+site.garage.x1)/2,site.garage.z1+.22,3.05,1);
  hoop('backyard-small-hoop','Little toy basketball hoop',-11.80,-17.75,.92,.40,{toy:true});
  {
    const p=makeItem('backyard-basketball','Basketball beside the drive',-11.52,-18.65,.24,.24,.24,{symbol:'ball',notes:'A small loose basketball makes the two remembered hoops readable.'});
    sphere(p,'Orange basketball',.12,0,.12,0,materials.orange);
    for(const angle of [0,Math.PI/2]){const seam=torus(p,'Basketball dark seam',.1205,.0025,0,.12,0,materials.rubber,false,24);seam.rotation.y=angle;}
    torus(p,'Basketball equator seam',.1205,.0025,0,.12,0,materials.rubber,true,24);
  }

  // Small angular pieces of remembered red glass lie in the narrow strip north
  // of the garage. They remain a visual detail, without movement or damage code.
  {
    const garage=site.garage,x=(garage.x0+garage.x1)/2,z=(site.lot.z0+garage.z0)/2;
    const p=makeItem('backyard-red-glass','Broken red glass behind the garage',x,z,4.10,.72,.065,{
      symbol:'glass',confirmedPlacement:true,spatialScope:'behind-garage',
      notes:'Jared remembers broken red shards of glass behind the garage. The angular translucent pieces are placed north of its rear wall; quantity, size and exact scatter are interpreted.'
    });
    for(let i=0;i<34;i++){
      const xx=(random()-.5)*3.90,zz=(random()-.5)*.60,size=.035+random()*.095;
      const y=.008+random()*.009,thickness=.004+random()*.004;
      const points=[[-size,y,-size*.42],[size*.84,y+random()*.015,-size*.23],[size*.22,y+random()*.012,size*.68]];
      const vertices=[],indices=[];
      for(const dy of [0,thickness])for(const point of points)vertices.push(point[0],point[1]+dy,point[2]);
      indices.push(0,2,1,3,4,5);
      for(let j=0;j<3;j++){const k=(j+1)%3;indices.push(j,k,k+3,j,k+3,j+3);}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
      const shard=kit.mesh(p,'Angular broken red glass shard',geometry,materials.redGlass[i%3],xx,0,zz);shard.rotation.y=random()*Math.PI*2;shard.castShadow=false;
    }
  }

  const result=kit.finish();
  // Metadata stays useful after batching, including real geometry bounds and
  // an explicit confidence label instead of implying measurements from a sketch.
  for(const item of result.items){
    const {min,max}=item.geometryBounds;
    const actualFootprint=[[min[0],min[2]],[max[0],min[2]],[max[0],max[2]],[min[0],max[2]]];
    item.metadata={
      source:'Jared’s annotated childhood layout',
      status:item.confirmedPlacement?'user-confirmed-feature-with-provisional-dimensions':'provisional-memory-placement',
      spatialScope:item.spatialScope||'lot',
      footprint:actualFootprint,
      footprintKind:'World-axis bounds of all visible geometry, including overhanging and hanging parts. Movement uses the separate solid-part colliders.',
      bounds:item.geometryBounds,
      notes:item.notes,
    };
    // Some assemblies extend to one side of their construction anchor. Record
    // that full extent, rather than a misleading centred nominal rectangle.
    item.nominalFootprint=item.footprint;
    item.footprint=actualFootprint;
  }
  result.group.userData={...result.group.userData,source:'Jared’s childhood layout',frontYardUnchanged:true};
  return {...result,colliders,notes:[
    'Pool, fort, swings, hammock, cable car, garden, patio furniture and hoops follow the hand-drawn layout; their dimensions, exact positions and finishes are provisional.',
    'The round pool is interpreted as a 3.0 m diameter, 0.44 m high shallow pool pending photographs or dimensions.',
    'The fort is a 2.0 m timber platform with a 1.30 m deck, metal slide and two rope swings. It is a static object; elevated climbing is not enabled.',
    'Both basketball hoops face the street. The large hoop is mounted at the center of the garage; the other is a low plastic toy.',
    'The yellow cable car is a triangular hanging handhold with two handles, without a seat. Its east support tree stands beyond the fence in the neighboring yard.',
    'Red glass fragments lie behind the garage. Their scatter is decorative and does not block movement.',
    'Only solid trunks, pool water/sidewalls, play-structure parts and furniture block movement. Tree crowns, suspension ropes and the cable are visual.',
    'The aerial-calibrated house, garage, paving and lot remain unchanged. The front oak remains a 0.762 m sapling and there is no palm.'
  ]};
}
