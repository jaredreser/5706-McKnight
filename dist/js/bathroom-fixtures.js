/* Bathroom geometry from Jared's drawing and family photographs.
 * The drawing fixes the bathroom locations. IMG_9954 resolves the hall tub's
 * white square wall tiles and central ceramic soap holder; other fittings
 * retain their practical first-pass layouts.
 * Local fixture front is +Z; all dimensions are metres.
 */
import {addParentsVanity,enableWickerStool} from './parents-bathroom.js';
import {createFurnishingKit} from './furnishing-kit.js';

export function buildBathrooms(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Bathroom fixtures');
  const porcelain=kit.material('warm ivory bathroom porcelain',0xece9d9,{roughness:.23});
  const inner=kit.material('ivory basin interior',0xe4e4d7,{roughness:.22,side:THREE.DoubleSide});
  const seat=kit.material('ivory toilet seat and shower curtain',0xf4f0df,{roughness:.48,side:THREE.DoubleSide});
  const chrome=kit.material('bathroom chrome fittings',0xb8c3c4,{metalness:.87,roughness:.19});
  const shadow=kit.material('drain holes and cabinet recess',0x35423e,{roughness:.65});
  const wood=kit.material('bathroom honey oak cabinetry',0x8b603b,{roughness:.61});
  const doorWood=kit.material('bathroom oak raised panels',0xa3794e,{roughness:.58});
  const laminate=kit.material('cream vanity laminate',0xd4ccb6,{roughness:.43});
  const mirror=kit.material('bathroom mirror silver',0xb2c8ca,{metalness:.96,roughness:.09});
  const glass=kit.material('clear shower glass',0xc3dbd5,{roughness:.12,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide});
  const lamp=kit.material('bathroom opal lamp globes',0xfff2d1,{roughness:.42,emissive:0xffe1a1,emissiveIntensity:.18});
  const orangePlastic=kit.material('photographed orange bath cup plastic',0xcf641f,{roughness:.39});
  const orangeInside=kit.material('orange bath cup shaded inside',0xb85518,{roughness:.46,side:THREE.DoubleSide});
  const turquoisePlastic=kit.material('photographed pale turquoise pouring container',0x8ab9b8,{roughness:.38});
  const turquoiseInside=kit.material('turquoise bath container inside',0x72a5a6,{roughness:.44,side:THREE.DoubleSide});

  function tileMaterial(name,color,grout){
    const mat=kit.material(name,color,{roughness:.67});
    if(!mat.map&&typeof document!=='undefined'){
      const c=document.createElement('canvas');c.width=c.height=256;
      const ctx=c.getContext('2d');
      if(ctx){
        ctx.fillStyle=grout;ctx.fillRect(0,0,256,256);
        for(let y=0;y<8;y++)for(let x=0;x<8;x++){
          ctx.fillStyle=(x+y)%3===0?'#f4f0e5':'#ebe9df';ctx.fillRect(x*32+1.2,y*32+1.2,29.6,29.6);
          ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(x*32+2,y*32+2,28,1);
        }
        const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;mat.map=map;
      }
    }
    return mat;
  }
  const tile=tileMaterial('bathroom pale glazed square tile',0xd8e0d6,'#aab3aa');
  const floorTile=tileMaterial('bathroom small cream floor tile',0xd4d0ba,'#a09e91');
  const border=kit.material('muted sage tile border',0x7c9990,{roughness:.5});
  const whiteTubTile=kit.material('photographed white glazed tub tile',0xffffff,{roughness:.28});
  const whiteCeramic=kit.material('photographed white ceramic soap holder',0xf0efe7,{roughness:.22});
  if(!whiteTubTile.map&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const c=canvas.getContext('2d');
    if(c){
      c.fillStyle='#b9bdb9';c.fillRect(0,0,128,128);
      c.fillStyle='#f0f0e9';c.fillRect(1.05,1.05,125.9,125.9);
      c.fillStyle='rgba(255,255,255,.32)';c.fillRect(2.1,2.1,123.8,1.2);c.fillRect(2.1,2.1,1.2,123.8);
      c.fillStyle='rgba(130,136,130,.10)';c.fillRect(2.1,124.8,123.8,1.0);c.fillRect(124.8,2.1,1.0,123.8);
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
      map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(1/.108,1/.108);whiteTubTile.map=map;
    }
  }

  // Every outline has the same winding. Lofted rings form true recesses,
  // leaving the bathtub, sinks, toilet bowls and shower tray visibly hollow.
  function roundedOutline(w,d,r,segments=8){
    const pts=[],hw=w/2,hd=d/2,rr=Math.min(r,hw,hd);
    const corners=[[hw-rr,hd-rr,0],[-hw+rr,hd-rr,Math.PI/2],[-hw+rr,-hd+rr,Math.PI],[hw-rr,-hd+rr,Math.PI*1.5]];
    for(const [cx,cz,a] of corners)for(let i=0;i<=segments;i++){const q=a+i/segments*Math.PI/2;pts.push([cx+rr*Math.cos(q),cz+rr*Math.sin(q)]);}
    return pts;
  }
  function ellipse(w,d,n=48){return Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2)*w/2,Math.sin(i/n*Math.PI*2)*d/2]);}
  function loft(rings,inward=false){
    const positions=[],uvs=[],indices=[],n=rings[0].points.length;
    rings.forEach((r,j)=>r.points.forEach(([x,z],i)=>{positions.push(x,r.y,z);uvs.push(i/n,j/(rings.length-1));}));
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<n;i++){
      const j=(i+1)%n,a=row*n+i,b=(row+1)*n+i,c=(row+1)*n+j,d=row*n+j;
      if(inward)indices.push(a,c,b,a,d,c);else indices.push(a,b,c,a,c,d);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function flatRing(outer,inside,y,up=true){
    const p=[],uv=[],idx=[],n=outer.length;
    for(const list of [outer,inside])for(const [x,z] of list){p.push(x,y,z);uv.push(x+.5,z+.5);}
    for(let i=0;i<n;i++){const j=(i+1)%n;if(up)idx.push(i,n+i,n+j,i,n+j,j);else idx.push(i,n+j,n+i,i,j,n+j);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  function cap(outline,y){
    const p=[0,y,0],uv=[.5,.5],idx=[];
    outline.forEach(([x,z])=>{p.push(x,y,z);uv.push(x+.5,z+.5);});
    for(let i=0;i<outline.length;i++)idx.push(0,(i+1)%outline.length+1,i+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
  }
  function roundedSolid(parent,name,w,d,y0,y1,r,mat){
    const o=roundedOutline(w,d,r);kit.mesh(parent,name+' sides',loft([{points:o,y:y0},{points:o,y:y1}]),mat);kit.mesh(parent,name+' top',cap(o,y1),mat);
  }
  function tube(parent,name,points,radius,mat=chrome){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,Math.max(8,points.length*5),radius,8,false),mat);
  }
  function sphere(parent,name,x,y,z,sx,sy,sz,mat){const mesh=kit.mesh(parent,name,new THREE.SphereGeometry(1,20,14),mat,x,y,z);mesh.scale.set(sx,sy,sz);return mesh;}
  function disc(parent,name,x,y,z,r,mat=chrome){return kit.cylinder(parent,name,r,r,.008,x,y,z,mat,24);}
  function drain(parent,x,y,z,r=.026){
    disc(parent,'chrome drain flange',x,y,z,r);disc(parent,'dark drain opening',x,y+.004,z,r*.61,shadow);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;disc(parent,'drain perforation',x+Math.cos(a)*r*.69,y+.005,z+Math.sin(a)*r*.69,r*.095,shadow);}
  }
  function faucet(parent,y,z){
    kit.box(parent,'faucet escutcheon',.285,.012,.063,0,y,z,chrome);
    tube(parent,'curved faucet spout',[[0,y,z],[0,y+.12,z],[0,y+.16,z+.055],[0,y+.14,z+.13],[0,y+.10,z+.14]],.012);
    for(const x of [-.105,.105]){
      kit.cylinder(parent,'tap stem',.013,.017,.045,x,y+.028,z,chrome,16);
      kit.box(parent,'crosshead faucet handle',.066,.012,.018,x,y+.056,z,porcelain);
      kit.box(parent,'crosshead faucet handle',.018,.012,.066,x,y+.056,z,porcelain);
      disc(parent,'tap cap',x,y+.065,z,.011,chrome);
    }
  }
  function tilePanel(parent,name,w,h,d,x,y,z){
    kit.box(parent,name,w,h,d,x,y,z,tile);
  }
  function photoTilePanel(parent,name,w,h,d,x,y,z){
    const geometry=new THREE.BoxGeometry(w,h,d),p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
    // UV coordinates are metres, keeping the estimated 108 mm modules square
    // on both the long wall and end wall rather than stretching an 8x8 image.
    for(let i=0;i<p.count;i++){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));
      if(nx>.5)uv.setXY(i,p.getZ(i)+z+.414,p.getY(i)+y-.455);
      else if(ny>.5)uv.setXY(i,p.getX(i)+x+.9,p.getZ(i)+z+.414);
      else uv.setXY(i,p.getX(i)+x+.9,p.getY(i)+y-.455);
    }
    kit.mesh(parent,name,geometry,whiteTubTile,x,y,z);
  }
  function roundedRect(w,h,r){
    const s=new THREE.Shape(),x=w/2,y=h/2;
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
    s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);
    s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s;
  }
  function photographedSoapHolder(parent){
    const holder=new THREE.Group();holder.name='Photographed central ceramic tub soap holder';
    holder.position.set(0,1.12,-.402);parent.add(holder);
    const plate=new THREE.ExtrudeGeometry(roundedRect(.278,.237,.031),{depth:.018,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:3,curveSegments:8});
    kit.mesh(holder,'soap holder rounded ceramic wall flange',plate,whiteCeramic);
    const positions=[],uvs=[],indices=[],nx=18,ny=14;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx*2-1,v=j/ny*2-1;
      positions.push(u*.112,v*.074-.003,.023+.059*(Math.pow(Math.abs(u),2.5)+Math.pow(Math.abs(v),3))*.5);
      uvs.push(i/nx,j/ny);
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,a+1,b,a+1,b+1,b);
    }
    const bowl=new THREE.BufferGeometry();bowl.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));bowl.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));bowl.setIndex(indices);bowl.computeVertexNormals();
    kit.mesh(holder,'soap holder shallow concave ceramic recess',bowl,whiteCeramic);
    // The broad rounded upper lip and the curved lower dish are the distinctive
    // profile visible beside Jared in the bath photograph.
    tube(holder,'soap holder curved upper grab lip',[
      [-.123,.075,.019],[-.133,.098,.063],[-.105,.107,.100],
      [0,.112,.109],[.105,.107,.100],[.133,.098,.063],[.123,.075,.019]
    ],.024,whiteCeramic);
    for(const s of [-1,1])tube(holder,'soap holder curved ceramic side',[
      [s*.123,.076,.035],[s*.117,.025,.063],[s*.115,-.035,.058],[s*.127,-.080,.077]
    ],.012,whiteCeramic);
    const tray=new THREE.Group();tray.position.set(0,-.102,.062);holder.add(tray);
    roundedSolid(tray,'soap holder rounded lower tray',.272,.125,0,.023,.025,whiteCeramic);
    tube(holder,'soap holder rounded front tray rim',[[-.123,-.082,.102],[-.09,-.079,.123],[0,-.079,.126],[.09,-.079,.123],[.123,-.082,.102]],.009,whiteCeramic);
    for(const x of [-.065,0,.065])tube(holder,'soap dish shallow drainage ridge',[[x,-.075,.039],[x,-.074,.068],[x,-.075,.104]],.0035,whiteCeramic);
  }
  // Cover just the inward-facing plaster. Neither the shared partitions
  // nor the blue tile, window reveal and white woodwork need repainting.
  function masterWallPaint(){
    const [[x0,z0],[right],[,south],[west],[,jog]]=plan.rooms.find(r=>r.id==='ensuite').polygon;
    const inset=plan.wallThickness/2+.003,lo=x0+inset,hi=right-.012;
    const left=west+inset,north=z0+inset,turn=jog+inset,end=south-inset;
    const height=plan.wallTop-plan.floorY,cx=(left+hi)/2,cz=(north+end)/2;
    const yellow=kit.material('Master bath light butter yellow paint',0xffea98,{roughness:.94});
    const walls=kit.item({id:'ensuite-yellow-walls',name:'Light yellow master bathroom walls',
      roomId:'ensuite',category:'wall-finish',symbol:'wall',collide:false,
      x:cx,z:cz,width:hi-left,depth:end-north,height});
    function panel(side,fixed,a,b,bottom=0,top=height){
      const across=side==='north'||side==='south',mid=(a+b)/2;
      const face=kit.mesh(walls,'Master bath '+side+' paint',new THREE.PlaneGeometry(b-a,top-bottom),
        yellow,(across?mid:fixed)-cx,(top+bottom)/2,(across?fixed:mid)-cz);
      face.rotation.y={north:0,south:Math.PI,west:Math.PI/2,east:-Math.PI/2}[side];
      face.castShadow=false;
    }
    const partition=plan.walls.find(w=>w.id==='master-south');
    const door=partition.openings.find(o=>o.id==='ensuite-entry');
    const dx=partition.a[0]+door.center,d0=dx-door.width/2,d1=dx+door.width/2;
    panel('north',north,lo,d0);
    panel('north',north,d0,d1,door.height);
    panel('north',north,d1,hi);
    panel('west',lo,north,turn);
    panel('north',turn,left,lo);
    panel('west',left,turn,end);
    panel('south',end,left,hi);
    const win=site.house.exteriorOpenings.eastWindows.find(w=>w.room==='ensuite');
    const a=win.z-win.width/2,b=win.z+win.width/2;
    panel('east',hi,north,a);
    panel('east',hi,b,end);
    panel('east',hi,a,b,0,win.sillAboveFloor);
    panel('east',hi,a,b,win.sillAboveFloor+win.height);
  }
  function bathFloor(roomId,x,z,w,d,suffix=''){
    const o=kit.item({id:roomId+'-tile-floor'+suffix,name:roomId==='hall-bath'?'Hall bathroom tile floor':'Master bathroom tile floor',roomId,x,z,width:w,depth:d,height:.006,bottom:.002,category:'bathroom',symbol:'floor',collide:false});
    kit.box(o,'small square floor tiles',w,.006,d,0,.003,0,floorTile);
  }

  function bathtub(){
    const o=kit.item({id:'hall-bathtub',name:'Hall bath tub and shower',roomId:'hall-bath',x:2.88,z:-13.45,width:1.80,depth:.85,height:2.16,category:'bathroom',symbol:'bathtub',notes:'Tub/shower across the north wall retains the approved position. IMG_9954 supplies white square wall tiles and the ceramic soap holder centered along its long wall; exact tile size and mounting height are estimates.'});
    const shellBottom=roundedOutline(1.69,.70,.11),shellTop=roundedOutline(1.76,.77,.12),opening=roundedOutline(1.51,.54,.16),bottom=roundedOutline(1.25,.35,.13);
    kit.mesh(o,'tub apron and rounded exterior',loft([{points:shellBottom,y:.025},{points:shellBottom,y:.10},{points:shellTop,y:.51}]),porcelain);
    kit.mesh(o,'tub hollow sloping basin',loft([{points:bottom,y:.16},{points:roundedOutline(1.35,.42,.15),y:.22},{points:opening,y:.51}],true),inner);
    kit.mesh(o,'tub bottom',cap(bottom,.16),inner);
    kit.mesh(o,'tub flat rim',flatRing(shellTop,opening,.51),porcelain);
    kit.box(o,'tub apron lower seam',1.54,.018,.015,0,.09,.359,laminate);
    drain(o,-.51,.167,0,.029);
    photoTilePanel(o,'photographed white tiled tub back wall',1.80,1.65,.018,0,1.28,-.414);
    photoTilePanel(o,'photographed white tiled shower end wall',.018,1.65,.82,-.889,1.28,0);
    photographedSoapHolder(o);
    // The fixtures sit on the west end, with the shower head aimed into the tub.
    tube(o,'tub wall shower riser',[[-.858,.72,-.10],[-.858,1.87,-.10],[-.82,1.99,-.10],[-.67,1.98,-.10]],.012);
    const head=kit.cylinder(o,'tub shower head',.065,.043,.07,-.65,1.95,-.10,chrome,24);head.rotation.z=.75;
    const face=kit.cylinder(o,'tub shower spray face',.060,.060,.006,-.622,1.922,-.10,shadow,24);face.rotation.z=.75;
    for(const z of [-.20,.03]){const knob=kit.cylinder(o,'tub tap handle',.033,.033,.045,-.833,.84,z,porcelain,20);knob.rotation.z=Math.PI/2;}
    tube(o,'tub filler spout',[[-.86,.66,-.085],[-.70,.66,-.085],[-.66,.62,-.085]],.020);
    const overflow=kit.cylinder(o,'tub overflow plate',.025,.025,.009,-.736,.39,0,chrome,24);overflow.rotation.z=Math.PI/2;
    tube(o,'shower curtain rod',[[-.85,2.10,.354],[.85,2.10,.354]],.012);
    // A small gathered curtain makes the shower readable without hiding the tub.
    const pts=[],uv=[],indices=[],nx=24,ny=5;
    for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){const xx=-.81+x/nx*.285,zz=.342+Math.cos(x/nx*Math.PI*10)*.018;pts.push(xx,.50+y/ny*1.55,zz);uv.push(x/nx,y/ny);}
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
    const curtain=new THREE.BufferGeometry();curtain.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));curtain.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));curtain.setIndex(indices);curtain.computeVertexNormals();kit.mesh(o,'gathered ivory shower curtain',curtain,seat);
    for(let i=0;i<6;i++){const ring=kit.mesh(o,'curtain ring',new THREE.TorusGeometry(.026,.003,6,16),chrome,-.79+i*.047,2.077,.354);ring.rotation.y=Math.PI/2;}
  }

  function bathPlayCups(){
    // Both photographed cups rest on the long back rim, close to the central
    // soap holder. Their small bases fit within the real flat porcelain ring.
    const cup=kit.item({id:'hall-bath-orange-cup',name:'Orange plastic bath cup',roomId:'hall-bath',x:2.58,z:-13.78,width:.098,depth:.098,height:.124,bottom:.51,category:'detail',symbol:'cup',collide:false,supportId:'hall-bathtub',photoReference:'IMG_9954.jpeg',
      notes:'Small open orange beaker from the bath photograph. The resting position on the back tub rim and estimated 12 cm height are inferred; no unseen handle is added.'});
    const outerBase=ellipse(.064,.064,40),outerTop=ellipse(.092,.092,40),innerBase=ellipse(.054,.054,40),innerTop=ellipse(.084,.084,40);
    kit.mesh(cup,'orange cup tapered outside wall',loft([{points:outerBase,y:0},{points:outerBase,y:.008},{points:outerTop,y:.120}]),orangePlastic);
    kit.mesh(cup,'orange cup hollow inside wall',loft([{points:innerBase,y:.005},{points:innerTop,y:.120}],true),orangeInside);
    kit.mesh(cup,'orange cup interior bottom',cap(innerBase,.005),orangeInside);
    kit.mesh(cup,'orange cup flat underside',cap(outerBase,0),orangePlastic);
    const lip=kit.mesh(cup,'orange cup rounded drinking rim',new THREE.TorusGeometry(.044,.003,7,40),orangePlastic,0,.120,0);lip.rotation.x=Math.PI/2;

    const pour=kit.item({id:'hall-bath-turquoise-container',name:'Pale turquoise bath pouring container',roomId:'hall-bath',x:3.12,z:-13.777,width:.182,depth:.146,height:.186,bottom:.51,yaw:0,category:'detail',symbol:'cup',collide:false,supportId:'hall-bathtub',photoReference:'IMG_9954.jpeg',
      notes:'The photograph shows a broad, nearly square mouth and tapered pale turquoise sides. The open vessel follows those visible features; it has no guessed handle, label or decorative motif. Position on the back tub rim is inferred.'});
    const base=roundedOutline(.116,.082,.013,6),mouth=roundedOutline(.176,.140,.020,6),insideBase=roundedOutline(.105,.071,.009,6),insideMouth=roundedOutline(.167,.131,.016,6);
    kit.mesh(pour,'turquoise container tapered outside walls',loft([{points:base,y:0},{points:base,y:.009},{points:mouth,y:.182}]),turquoisePlastic);
    kit.mesh(pour,'turquoise container hollow inner walls',loft([{points:insideBase,y:.005},{points:insideMouth,y:.182}],true),turquoiseInside);
    kit.mesh(pour,'turquoise container flat interior bottom',cap(insideBase,.005),turquoiseInside);
    kit.mesh(pour,'turquoise container flat underside',cap(base,0),turquoisePlastic);
    kit.mesh(pour,'turquoise container broad open lip',flatRing(mouth,insideMouth,.182),turquoisePlastic);
    const rimPath=mouth.map(([x,z])=>[x,.182,z]);rimPath.push(rimPath[0]);
    tube(pour,'turquoise container softly rounded square rim',rimPath,.0022,turquoisePlastic);
    const bottomEdge=base.map(([x,z])=>[x,.006,z]);bottomEdge.push(bottomEdge[0]);
    tube(pour,'turquoise container molded base seam',bottomEdge,.0013,turquoisePlastic);
  }

  function vanity({id,roomId,x,z,width,yaw}){
    const depth=.54,o=kit.item({id,name:roomId==='hall-bath'?'Hall bathroom sink and vanity':'Master bathroom sink and vanity',roomId,x,z,width,depth,height:2.09,yaw,category:'bathroom',symbol:'sink',notes:'Wood vanity, recessed ivory basin, mirror and globe lights are provisional finishes.'});
    const bodyW=width-.04,bodyD=depth-.08;
    kit.box(o,'vanity recessed toe kick',bodyW-.09,.10,bodyD-.07,0,.055,-.025,shadow);
    kit.box(o,'vanity bottom shelf',bodyW,.035,bodyD,0,.12,0,wood);
    for(const sx of [-1,1])kit.box(o,'vanity side panel',.026,.66,bodyD,sx*(bodyW/2-.013),.445,0,wood);
    kit.box(o,'vanity back panel',bodyW,.66,.025,0,.445,-bodyD/2+.0125,wood);
    kit.box(o,'vanity front frame',bodyW,.67,.025,0,.445,bodyD/2-.0125,wood);
    for(const sx of [-1,1]){
      const dw=bodyW/2-.027;
      kit.box(o,'vanity cabinet door',dw,.54,.022,sx*(bodyW/4),.43,bodyD/2+.009,doorWood);
      kit.box(o,'raised inset door panel',dw-.085,.42,.012,sx*(bodyW/4),.43,bodyD/2+.025,wood);
      tube(o,'cabinet curved pull',[[sx*.055,.46,bodyD/2+.017],[sx*.055,.48,bodyD/2+.028],[sx*.055,.56,bodyD/2+.028],[sx*.055,.58,bodyD/2+.017]],.006);
    }
    const outer=roundedOutline(width,depth,.023),cutout=roundedOutline(.49,.345,.15).map(([a,b])=>[a,b+.02]);
    kit.mesh(o,'laminate countertop rim',flatRing(outer,cutout,.825),laminate);
    kit.mesh(o,'countertop outside edge',loft([{points:outer,y:.793},{points:outer,y:.825}]),laminate);
    const lower=roundedOutline(.31,.19,.08).map(([a,b])=>[a,b+.02]);
    kit.mesh(o,'sink sloping hollow bowl',loft([{points:lower,y:.65},{points:roundedOutline(.39,.26,.11).map(([a,b])=>[a,b+.02]),y:.69},{points:cutout,y:.825}],true),inner);
    const bottom=kit.mesh(o,'sink bowl floor',cap(roundedOutline(.31,.19,.08),.65),inner,0,0,.02);
    const rimOuter=roundedOutline(.53,.38,.16).map(([a,b])=>[a,b+.02]);kit.mesh(o,'ivory sink lip',flatRing(rimOuter,cutout,.829),porcelain);
    drain(o,0,.658,.02,.020);
    faucet(o,.837,-.19);
    kit.box(o,'short laminate backsplash',width,.085,.023,0,.868,-.253,laminate);
    const mw=width-.12;
    kit.box(o,'mirror metal frame',mw+.035,.735,.025,0,1.48,-.251,chrome);
    kit.box(o,'silver mirror face',mw,.70,.009,0,1.48,-.232,mirror);
    kit.box(o,'globe light wall plate',mw*.76,.105,.026,0,1.994,-.250,chrome);
    for(const xx of [-1,0,1]){
      kit.box(o,'lamp bracket',.025,.025,.07,xx*mw*.30,1.994,-.20,chrome);
      sphere(o,'opal globe vanity light',xx*mw*.30,1.994,-.15,.065,.065,.065,lamp);
    }
  }

  function toilet({id,roomId,x,z,yaw}){
    const o=kit.item({id,name:roomId==='hall-bath'?'Hall bathroom toilet':'Master bathroom toilet',roomId,x,z,width:.44,depth:.72,height:.96,yaw,category:'bathroom',symbol:'toilet',notes:'Conventional tank toilet, provisional position.'});
    const base=ellipse(.24,.40),baseTop=ellipse(.235,.33);
    kit.mesh(o,'toilet pedestal foot',loft([{points:base,y:.009},{points:base,y:.052},{points:baseTop,y:.27}]),porcelain,0,0,.045);
    const outerLower=ellipse(.27,.36),outerMiddle=ellipse(.415,.585),outerTop=ellipse(.405,.575);
    kit.mesh(o,'sculpted toilet bowl outside',loft([{points:outerLower,y:.19},{points:outerMiddle,y:.32},{points:outerTop,y:.405}]),porcelain,0,0,.055);
    const insideTop=ellipse(.29,.445),insideLower=ellipse(.125,.205);
    kit.mesh(o,'toilet bowl recessed interior',loft([{points:insideLower,y:.24},{points:ellipse(.21,.32),y:.285},{points:insideTop,y:.405}],true),inner,0,0,.055);
    kit.mesh(o,'toilet bowl bottom',cap(insideLower,.241),inner,0,0,.055);
    drain(o,0,.248,.063,.029);
    kit.mesh(o,'porcelain toilet bowl rim',flatRing(outerTop,insideTop,.405),porcelain,0,0,.055);
    const seatOuter=ellipse(.435,.595),seatInner=ellipse(.29,.445);
    kit.mesh(o,'open toilet seat top',flatRing(seatOuter,seatInner,.438),seat,0,0,.055);
    kit.mesh(o,'toilet seat rounded edge',loft([{points:seatOuter,y:.416},{points:seatOuter,y:.438}]),seat,0,0,.055);
    kit.mesh(o,'toilet seat inside edge',loft([{points:seatInner,y:.416},{points:seatInner,y:.438}],true),seat,0,0,.055);
    const tank=new THREE.Group();tank.position.z=-.245;o.add(tank);
    roundedSolid(tank,'rounded cistern',.385,.20,.35,.795,.027,porcelain);
    roundedSolid(tank,'cistern lid',.406,.218,.795,.825,.031,seat);
    const handle=kit.box(o,'flush lever',.060,.017,.014,-.12,.729,-.132,chrome);handle.rotation.z=-.14;
    // The lid is raised, exposing the hollow bowl in cutaway and walking views.
    const lid=sphere(o,'raised oval toilet lid',0,.679,-.168,.208,.263,.018,seat);lid.rotation.x=-.075;
    for(const xx of [-.12,.12]){const hinge=kit.cylinder(o,'seat hinge',.019,.019,.047,xx,.44,-.165,chrome,16);hinge.rotation.z=Math.PI/2;}
    tube(o,'toilet supply pipe',[[.17,.11,-.245],[.17,.22,-.245],[.16,.35,-.245]],.008,chrome);
  }

  function shower(){
    const w=.94,d=.95,o=kit.item({id:'master-shower',name:'Master bathroom shower',roomId:'ensuite',x:5.50,z:-11.75,width:w,depth:d,height:2.14,yaw:0,category:'bathroom',symbol:'shower',notes:'Compact stand-alone shower in the northwest corner, with a glass door facing south. Position estimated.'});
    const outside=roundedOutline(w,d,.025),inside=roundedOutline(w-.10,d-.10,.025),bottom=roundedOutline(w-.14,d-.14,.028);
    kit.mesh(o,'shower tray apron',loft([{points:outside,y:.01},{points:outside,y:.12}]),porcelain);
    kit.mesh(o,'shower tray rim',flatRing(outside,inside,.12),porcelain);
    kit.mesh(o,'recessed shower tray',loft([{points:bottom,y:.045},{points:inside,y:.12}],true),inner);
    kit.mesh(o,'shower tray floor',cap(bottom,.045),inner);drain(o,0,.052,0,.038);
    tilePanel(o,'shower tiled back',w-.018,2.04,.018,0,1.10,-d/2+.014);
    tilePanel(o,'shower tiled side',.018,2.04,d-.018,-w/2+.014,1.10,0);
    kit.box(o,'shower back sage border',w-.025,.055,.020,0,1.62,-d/2+.026,border);
    kit.box(o,'shower side sage border',.020,.055,d-.025,-w/2+.026,1.62,0,border);
    // Framed front door and side screen remain transparent, so the fittings read.
    kit.box(o,'clear shower front door',w-.10,1.82,.008,0,1.055,d/2-.023,glass);
    kit.box(o,'clear shower side screen',.008,1.82,d-.075,w/2-.022,1.055,.003,glass);
    for(const x of [-w/2+.020,w/2-.020])kit.box(o,'shower front vertical frame',.024,1.93,.024,x,1.06,d/2-.021,chrome);
    for(const y of [.11,2.015]){
      kit.box(o,'shower front horizontal frame',w-.018,.025,.027,0,y,d/2-.022,chrome);
      kit.box(o,'shower side horizontal frame',.025,.025,d-.035,w/2-.022,y,0,chrome);
    }
    kit.box(o,'shower side rear frame',.025,1.93,.025,w/2-.022,1.06,-d/2+.022,chrome);
    tube(o,'shower door pull',[[.285,.91,d/2-.030],[.285,.93,d/2-.020],[.285,1.10,d/2-.020],[.285,1.12,d/2-.030]],.010);
    tube(o,'shower wall riser',[[0,.96,-d/2+.05],[0,1.87,-d/2+.05],[0,1.99,-.33],[0,1.94,-.23]],.012);
    const head=kit.cylinder(o,'shower head',.065,.045,.065,0,1.925,-.21,chrome,24);head.rotation.x=-.75;
    const face=kit.cylinder(o,'shower spray face',.059,.059,.007,0,1.900,-.188,shadow,24);face.rotation.x=-.75;
    for(const x of [-.12,.12]){
      const esc=kit.cylinder(o,'shower tap escutcheon',.047,.047,.012,x,1.02,-d/2+.038,chrome,24);esc.rotation.x=Math.PI/2;
      const tap=kit.cylinder(o,'shower crosshead tap',.030,.030,.035,x,1.02,-d/2+.059,porcelain,20);tap.rotation.x=Math.PI/2;
    }
    kit.box(o,'small shower soap shelf',.19,.023,.10,-.20,1.22,-d/2+.07,porcelain);
  }

  bathFloor('hall-bath',2.89265,-12.60,1.875,2.56);
  masterWallPaint();
  bathFloor('ensuite',6.35298,-10.575,2.666,3.31);
  bathFloor('ensuite',4.32,-9.50,1.40,1.16,'-extension');
  bathtub();
  bathPlayCups();
  toilet({id:'hall-toilet',roomId:'hall-bath',x:2.31,z:-12.60,yaw:Math.PI/2});
  vanity({id:'hall-vanity',roomId:'hall-bath',x:2.22,z:-11.84,width:.85,yaw:Math.PI/2});
  addParentsVanity(THREE,kit,assets,{roundedOutline,loft,cap,flatRing,tube,sphere,drain,chrome,porcelain,shadow});
  toilet({id:'master-toilet',roomId:'ensuite',x:6.29,z:-11.865,yaw:0});
  shower();
  const result=kit.finish();
  enableWickerStool(result,plan.floorY);
  result.notes=[
    'IMG_9954 establishes the hall tub’s white square glazed tiles and projecting ceramic soap holder centered along the long wall. The estimated tile module is 108 mm; the holder center is 1.12 m above the bathroom floor.',
    'The orange beaker and pale turquoise pouring container from IMG_9954 are hollow plastic geometry resting on the back tub rim near the soap holder. Both remain in the two remembered years, add no collision, and contain no guessed handles or brands.',
    'IMG_0133 to IMG_0137 establish the south vanity, light blue tiles, large mirror, plant, picture and wicker stool. The face of the floral frame is sampled from IMG_0133.',
    'Hall bath: tub/shower on north wall, toilet and sink on west wall. Master bath: south vanity, estimated north toilet and northwest shower.',
    'The en suite extends south and west into the former closet and hall junction. Its blue vanity and working wicker stool follow the new south wall. The north shower, toilet and exterior window retain their positions. The hall bath now opens from its south side.'
  ];
  return result;
}
