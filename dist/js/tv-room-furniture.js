/* TV-room furniture reconstructed from Jared's family photographs.
 * IMG_9947: dusty blue, fine vertical upholstery channels and a plush panda.
 * IMG_9946: sofa cushions, skirt and printed fish pillow.
 * IMG_9944 / IMG_9960: striped wooden armchairs, rug and little honey-wood table.
 * IMG_0105 / IMG_0027: east-facing views of the geometric rug and chair upholstery.
 * Metre dimensions and incomplete views remain calibrated interpretations.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {tvRoomLayout} from './tv-room-layout.js';

const textureCaches=new WeakMap();
function canvasMap(THREE,key,width,height,draw,{linear=false,repeat=true}={}){
  if(typeof document==='undefined')return null;
  if(!textureCaches.has(THREE))textureCaches.set(THREE,new Map());
  const cache=textureCaches.get(THREE);if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  draw(ctx,width,height);const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=linear?THREE.NoColorSpace:THREE.SRGBColorSpace;
  if(repeat)map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=8;map.name=key;cache.set(key,map);return map;
}

function upholsteryMaps(THREE){
  // A tile covers 0.216 m: twelve understated channels at 18 mm spacing.
  const blue=canvasMap(THREE,'TV-room blue woven upholstery, 216 mm tile',432,432,(ctx,w,h)=>{
    const image=ctx.createImageData(w,h);let seed=5706;
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return(seed>>>0)/4294967296;};
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const channel=x%36,shadow=Math.exp(-(((channel-4)/1.15)**2))*-8,lip=Math.exp(-(((channel-7)/1.5)**2))*4;
      const weave=((x%3===0)?1.4:-.5)+((y%3===0)?1.2:-.4),grain=(random()-.5)*5;
      const n=shadow+lip+weave+grain,i=(y*w+x)*4;
      image.data[i]=Math.max(0,84+n);image.data[i+1]=Math.max(0,123+n);image.data[i+2]=Math.max(0,132+n);image.data[i+3]=255;
    }ctx.putImageData(image,0,0);
  });
  const blueBump=canvasMap(THREE,'TV-room fine channel and weave relief',432,432,(ctx,w,h)=>{
    const image=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const channel=x%36,n=139-24*Math.exp(-(((channel-4)/1.3)**2))+((x%3===0)?4:0)+((y%3===0)?4:0),i=(y*w+x)*4;
      image.data[i]=image.data[i+1]=image.data[i+2]=n;image.data[i+3]=255;
    }ctx.putImageData(image,0,0);
  },{linear:true});
  // IMG_0105: the center of each broad band runs down the back, across
  // the cushion and down the boxing. Two narrow cream welts flank a pinstripe.
  const stripes=canvasMap(THREE,'TV-room broad sage taupe and ivory ticking, 125 mm repeat',512,512,(ctx,w,h)=>{
    ctx.fillStyle='#877f6e';ctx.fillRect(0,0,w,h);
    for(const [x,width,color] of [[.230,.540,'#b79b7d'],[.258,.484,'#ecdabe'],[.275,.450,'#e8d5b6'],
      [.432,.136,'#cfad8d'],[.468,.064,'#a16856'],[.513,.014,'#895944'],[.229,.014,'#836c56'],[.755,.014,'#836c56']]){
      ctx.fillStyle=color;ctx.fillRect(x*w,0,width*w,h);
    }
    for(let x=0;x<w;x+=3){ctx.fillStyle=x%2?'rgba(44,49,44,.033)':'rgba(255,252,236,.065)';ctx.fillRect(x,0,1,h);}
    for(let y=0;y<h;y+=3){ctx.fillStyle=y%2?'rgba(43,45,39,.025)':'rgba(255,250,232,.055)';ctx.fillRect(0,y,w,1);}
  });
  const plain=canvasMap(THREE,'TV-room plain blue cushion weave',128,128,(ctx,w,h)=>{
    ctx.fillStyle='#5d7980';ctx.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=3){ctx.fillStyle='rgba(236,240,218,.07)';ctx.fillRect(i,0,1,h);ctx.fillStyle='rgba(28,40,43,.05)';ctx.fillRect(0,i,w,1);}
  });
  return {blue,blueBump,stripes,plain};
}

export function buildTVRoomFurniture(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed TV-room seating');
  const maps=upholsteryMaps(THREE);
  function fabric(label,fallback,map,bump=null){
    const mat=kit.material(label,map?0xffffff:fallback,{roughness:.96,wood:false});
    if(map){mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;}
    if(bump){mat.bumpMap=bump;mat.bumpScale=.00055;}
    return mat;
  }
  const blue=fabric('TV-room dusty teal blue woven sofa',0x547b84,maps.blue,maps.blueBump);
  const stripe=fabric('TV-room broad sage taupe stripes with ivory and thin russet pinstripes',0xc1ae90,maps.stripes);
  const plainBlue=fabric('TV-room plain dusty blue cushion',0x5d7980,maps.plain);
  const bluePiping=kit.material('TV-room blue upholstery welting',0x597b83,{roughness:.92,wood:false});
  const stripePiping=kit.material('TV-room dark corded cushion welting',0x805645,{roughness:.93,wood:false});
  const darkFabric=kit.material('TV-room fish-pillow dark textile sides',0x343a37,{roughness:.97,wood:false});
  const fishMat=kit.material('TV-room photographed fish-pillow front',assets.fishPillowTexture?0xffffff:0x383c36,{roughness:.94,wood:false});
  if(assets.fishPillowTexture){fishMat.map=assets.fishPillowTexture;fishMat.color.setHex(0xffffff);fishMat.needsUpdate=true;}
  const chairWood=kit.material('TV-room curved warm walnut chair frame',0x805332,{roughness:.43});
  const chairEdge=kit.material('TV-room dark chair wood moulding',0x573925,{roughness:.48});
  const honey=kit.material('TV-room honey wood little table',0xb17c3e,{roughness:.48});
  const honeyEdge=kit.material('TV-room warm table apron wood',0x9b6c38,{roughness:.53});
  const dark=kit.material('TV-room dark remote and feet',0x252a28,{roughness:.73,wood:false});
  const remoteEdge=kit.material('TV-room warm remote surround',0x766349,{roughness:.61,wood:false});
  const remoteKeys=kit.material('TV-room small charcoal remote keys',0x48514c,{roughness:.78,wood:false});

  function roundedShape(w,h,r){
    const shape=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);
    shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);shape.closePath();return shape;
  }
  function physicalUV(g,period=.216,woodAlongX=false){
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      if(ny>=nx&&ny>=nz)uv.setXY(i,(woodAlongX?z:x)/period,(woodAlongX?x:z)/period);
      else if(nx>nz)uv.setXY(i,z/period,y/period);
      else uv.setXY(i,x/period,y/period);
    }
  }
  function roundedBox(parent,name,w,h,d,x,y,z,mat,r=.02,{period=.216,woodAlongX=false}={}){
    const bevel=Math.min(.014,w/10,h/5,d/5),g=new THREE.ExtrudeGeometry(roundedShape(w-2*bevel,h-2*bevel,r),{
      depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:5,
    });
    g.translate(0,0,-d/2+bevel);physicalUV(g,period,woodAlongX);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function rail(parent,name,points,r,mat,{closed=false,segments=32,radial=8}={}){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'catmullrom',.45);
    const g=new THREE.TubeGeometry(curve,segments,r,radial,closed),uv=g.attributes.uv;
    // Wood fibers follow the curved rail instead of wrapping around it.
    if(mat===chairWood||mat===chairEdge)for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v*.8,u*curve.getLength()/.20);}
    return kit.mesh(parent,name,g,mat);
  }
  function rod(parent,name,a,b,r0,r1,mat,segments=10){
    const v0=new THREE.Vector3(...a),v1=new THREE.Vector3(...b),delta=v1.clone().sub(v0);
    const mesh=kit.cylinder(parent,name,r1,r0,delta.length(),...v0.add(v1).multiplyScalar(.5).toArray(),mat,segments);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;
  }
  function ellipsoid(parent,name,x,y,z,sx,sy,sz,mat,segments=12){
    const mesh=kit.mesh(parent,name,new THREE.SphereGeometry(1,segments,8),mat,x,y,z);mesh.scale.set(sx,sy,sz);return mesh;
  }
  function cushion(parent,name,w,h,d,mat,{frontMat=mat,period=.216,printed=false,piping=bluePiping,segments=14}={}){
    const body=new THREE.Group();body.name=name;parent.add(body);
    const seam=.008,faceDepth=d/2-seam,edgePoints=[];
    function point(u,v,sign){
      const x=(u-.5)*w*(1-.075*(Math.abs(v-.5)*2)**8),y=(v-.5)*h*(1-.075*(Math.abs(u-.5)*2)**8);
      const bulge=Math.max(0,Math.sin(Math.PI*u)*Math.sin(Math.PI*v))**.52;
      return [x,y,sign*(seam+faceDepth*bulge)];
    }
    for(const sign of [1,-1]){
      const positions=[],uv=[],indices=[];
      for(let j=0;j<=segments;j++)for(let i=0;i<=segments;i++){
        const u=i/segments,v=j/segments,p=point(u,v,sign);positions.push(...p);
        uv.push(...(printed&&sign===1?[u,v]:[p[0]/period,p[1]/period]));
      }
      for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){
        const a=j*(segments+1)+i,b=a+1,c=a+segments+2,e=a+segments+1;
        if(sign>0)indices.push(a,b,c,a,c,e);else indices.push(a,c,b,a,e,c);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
      kit.mesh(body,name+(sign>0?' soft front':' cloth back'),g,sign>0?frontMat:mat);
    }
    const perimeter=[];
    for(let i=0;i<segments;i++)perimeter.push([i/segments,0]);
    for(let j=0;j<segments;j++)perimeter.push([1,j/segments]);
    for(let i=segments;i>0;i--)perimeter.push([i/segments,1]);
    for(let j=segments;j>0;j--)perimeter.push([0,j/segments]);
    const pos=[],uv=[],idx=[];
    for(let i=0;i<perimeter.length;i++){
      const [u,v]=perimeter[i],a=point(u,v,1),b=point(u,v,-1);pos.push(...a,...b);uv.push(i*.05,0,i*.05,.06);edgePoints.push([a[0],a[1],0]);
      const k=i*2,n=((i+1)%perimeter.length)*2;idx.push(k,k+1,n+1,k,n+1,n);
    }
    const side=new THREE.BufferGeometry();side.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));side.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));side.setIndex(idx);side.computeVertexNormals();kit.mesh(body,name+' fabric edge gusset',side,mat);
    if(piping)rail(body,name+' continuous sewn piping',edgePoints,.0026,piping,{closed:true,segments:64,radial:5});
    return body;
  }

  const sofa=kit.item({id:'family-sofa',name:'Blue skirted sofa with year-specific upholstery',roomId:'family',...tvRoomLayout.sofa,width:2.08,depth:.86,height:.98,symbol:'sofa',
    sourcePhotos:['IMG_9946.jpeg','IMG_9947.jpeg','IMG_0116.jpeg'],notes:'Ribbed teal and fish cushion in 1981. In 1987 the lighter blue couch has three loose backs, a split skirt and rose cushions at both ends. Both use the established 2.08 m span.'});
  for(const x of [-.88,.88])for(const z of [-.29,.29])roundedBox(sofa,'Sofa concealed wooden foot',.052,.075,.052,x,.045,z,chairEdge,.008);
  roundedBox(sofa,'Sofa upholstered spring base',2.01,.25,.76,0,.25,.005,blue,.055);
  roundedBox(sofa,'Sofa upholstered supporting back',2.02,.61,.16,0,.635,-.325,blue,.065);
  for(const sign of [-1,1]){
    roundedBox(sofa,'Sofa softly rounded blue arm',.160,.35,.785,sign*.944,.475,.005,blue,.066);
    roundedBox(sofa,'Sofa rounded arm top',.166,.095,.77,sign*.944,.615,.005,blue,.043);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.594;
    const seat=cushion(sofa,'Sofa separate seat cushion '+(i+1),.577,.594,.14,blue);seat.position.set(x,.435,.070);seat.rotation.x=-Math.PI/2;
    const back=cushion(sofa,'Sofa separate back cushion '+(i+1),.580,.457,.164,blue);back.position.set(x,.719,-.233);back.rotation.x=-.055;
  }
  function skirt(side){
    const positions=[],uv=[],indices=[],n=72,width=side===0?2.01:.755;
    for(let row=0;row<3;row++)for(let i=0;i<=n;i++){
      const u=i/n,t=(u-.5)*width,drop=row/2,y=.363-drop*.344;
      const folds=.003*Math.cos(u*Math.PI*18)+.004*Math.exp(-(((u-.333)/.013)**2))+.004*Math.exp(-(((u-.667)/.013)**2));
      const out=(side===0?.396:1.004)+drop*(.007+folds);
      positions.push(...(side===0?[t,y,out]:[side*out,y,t+.005]));uv.push(t/.216,y/.216);
      if(row<2&&i<n){const a=row*(n+1)+i,b=a+1,c=a+n+2,d=a+n+1;if(side<=0)indices.push(a,c,b,a,d,c);else indices.push(a,b,c,a,c,d);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    kit.mesh(sofa,side===0?'Sofa front hanging fabric skirt':'Sofa side hanging fabric skirt',g,blue);
  }
  skirt(0);skirt(-1);skirt(1);
  rail(sofa,'Sofa skirt top welt',[[-1.005,.365,.398],[0,.365,.398],[1.005,.365,.398]],.003,bluePiping,{segments:24,radial:5});
  const pillowAspect=assets.fishPillowAspect||26/25;
  const fish=cushion(sofa,'Original photographed fish throw pillow',.42,.42/pillowAspect,.102,darkFabric,{frontMat:fishMat,printed:true,piping:darkFabric,segments:18});
  fish.position.set(.59,.717,-.075);fish.rotation.set(-.16,.075,.055);
  // The photographed handset stays a modest object on the sofa arm.
  const remote=new THREE.Group();remote.name='Small remote resting on sofa arm';remote.position.set(-.944,.668,.05);remote.rotation.y=.13;sofa.add(remote);
  roundedBox(remote,'Remote warm casing',.066,.024,.176,0,.012,0,remoteEdge,.011);
  roundedBox(remote,'Remote charcoal top',.053,.005,.157,0,.026,0,dark,.005);
  for(let row=0;row<7;row++)for(let col=0;col<3;col++)roundedBox(remote,'Remote small raised key',.009,.003,.012,(col-1)*.015,.030,-.054+row*.018,remoteKeys,.0015);

  // The replacement sofa keeps the same occupied floor area. The kit batches
  // individual meshes by year, so the two versions share one collider.
  const dateMeshes=(p,year)=>p.traverse(o=>{if(o.isMesh)o.userData.eras=[year];});
  dateMeshes(sofa,1981);
  const late=new THREE.Group();sofa.add(late);
  const cornflower=kit.material('Powder blue sofa fabric',0x8da7d4,{wood:false,roughness:.95});
  const cord=kit.material('Periwinkle cord',0x728cb6,{wood:false,roughness:.94});
  const rose=kit.material('Rose pink cotton throw pillows',0xeca8ac,{wood:false,roughness:.96});
  const blush=kit.material('Blush welt',0xf3c3bc,{wood:false,roughness:.97});
  const terracotta=kit.material('Apricot tub chair fabric',0xdc9575,{wood:false,roughness:.92});
  const peach=kit.material('Peach upholstery piping',0xe1ae8a,{wood:false,roughness:.96});
  for(const m of [cornflower,rose,terracotta]){m.bumpMap=maps.blueBump;m.bumpScale=.00014;}
  roundedBox(late,'Low padded sofa base',2.048,.286,.815,0,.186,0,cornflower,.031);
  roundedBox(late,'Upholstered back rail',2.016,.625,.139,0,.59,-.345,cornflower,.05);
  for(const side of [-1,1])roundedBox(late,'Low padded end',.12,.354,.763,side*.962,.441,0,cornflower,.055);
  function boxSeat(p,w,d,x,y,z,cloth,welt){

    // The cushion lies flat, with an eased top edge and stitched boxing.
    const outline=roundedShape(w-.061,d-.061,.045);
    const pad=kit.mesh(p,'Boxed loose seat',new THREE.ExtrudeGeometry(outline,{depth:.096,bevelSize:.0305,bevelThickness:.0305,bevelSegments:4,curveSegments:5}),cloth,x,y,z);
    pad.geometry.translate(0,0,-.048);pad.rotation.x=-Math.PI/2;physicalUV(pad.geometry);
    const u=w/2-.004,v=d/2-.004;
    for(const dy of [-.057,.057])rail(p,'Boxed seat piping',[[-u+.05,v],[0,v],[u-.05,v],[u,v-.05],[u,0],[u,-v+.05],[u-.05,-v],[0,-v],[-u+.05,-v],[-u,-v+.05],[-u,0],[-u,v-.05]].map(([a,b])=>[x+a,y+dy,z+b]),.0029,welt,{closed:true,segments:48,radial:5});
  }
  for(let i=-1;i<=1;i++){
    boxSeat(late,.589,.601,i*.597,.404,.105,cornflower,cord);
    const back=cushion(late,'Loose powder blue back',.617,.515,.194,cornflower,{piping:cord});
    back.position.set(i*.604,.699+(i===0?-.018:.009),-.193);back.rotation.set(-.145,i*-.032,.035*i+.022);
    const x=i*.683;
    // A narrow inverted box pleat between the three skirt panels.
    const skirt=roundedBox(late,'Sky blue kick pleat',.674,.303,.023,x,.179,.408,cornflower,.012);
    skirt.rotation.x=-.021;
  }
  for(const i of [-1,1]){
    const pillow=cushion(late,'Pink end pillow',.41,.354,.153,rose,{piping:blush,segments:16});
    pillow.position.set(i*.691,.671,-.014);pillow.rotation.set(-.22,-i*.29,-i*.124);
    const accent=cushion(late,'Outer blush pillow',.255,.316,.138,blush,{piping:rose});
    accent.position.set(i*.848,.646,.050);accent.rotation.set(-.12,-i*1.22,i*.045);
  }
  dateMeshes(late,1987);

  const tub=kit.item({id:'family-window-chair',name:'Apricot upholstered window chair with blue cushion',roomId:'family',eras:[1987],
    x:-2.753,z:-10.854,yaw:.106,width:.792,depth:.714,height:.875,symbol:'chair',sourcePhotos:['IMG_0115.jpeg','IMG_0120.jpeg'],
    notes:'The curved padded sides wrap around the loose blue back pillow. The home video gives the fabric a strong warm cast, so the apricot tone is approximate.'});
  roundedBox(tub,'Chair recessed foot',.65,.067,.573,0,.0335,0,chairEdge,.029);
  roundedBox(tub,'Apricot chair base',.743,.279,.664,0,.189,0,terracotta,.053);
  boxSeat(tub,.576,.511,0,.397,.078,terracotta,peach);
  // Sweep a soft, rising horseshoe around the seat. Each arm rolls into
  // the back in a continuous curve ending at the front of the cushion.
  const path=new THREE.CatmullRomCurve3([[-.339,.619,.28],[-.34,.65,.076],[-.331,.743,-.183],[-.251,.797,-.269],[0,.827,-.294],[.251,.797,-.269],[.331,.743,-.183],[.34,.65,.076],[.339,.619,.28]].map(v=>new THREE.Vector3(...v)));
  const positions=[],tri=[],piping=[],N=40;
  for(let i=0;i<=N;i++){
    const v=path.getPointAt(i/N),d=path.getTangentAt(i/N),n=new THREE.Vector3(-d.z,0,d.x).normalize();
    for(const [j,[r,h]] of [[-.051,.193],[-.055,v.y-.021],[-.044,v.y+.013],[-.024,v.y+.025],[.024,v.y+.025],[.044,v.y+.013],[.055,v.y-.021],[.051,.193]].entries()){
      positions.push(v.x+n.x*r,h,v.z+n.z*r);
      if(j===5)piping.push(positions.slice(-3));
      if(i>0){const a=(i-1)*8+j,b=(i-1)*8+(j+1)%8;tri.push(a,b,b+8,a,b+8,a+8);}
    }
  }
  for(const start of [0,8*N])for(let j=1;j<7;j++)tri.push(start,start+j,start+j+1);
  const wrap=new THREE.BufferGeometry();wrap.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));wrap.setIndex(tri);wrap.computeVertexNormals();
  wrap.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));physicalUV(wrap);
  terracotta.side=THREE.DoubleSide;
  kit.mesh(tub,'Continuous upholstered barrel arms',wrap,terracotta);
  rail(tub,'Sewn roll around chair arms',piping,.0045,peach,{segments:66});
  const bluePad=cushion(tub,'Oversize plain blue chair pillow',.501,.429,.146,plainBlue,{piping:bluePiping});
  bluePad.position.set(0,.679,-.147);bluePad.rotation.set(-.205,0,-.067);

  // The panda is a separate, nonblocking furnishing on the existing seat.
  // Its soft body, dark shoulder band, ears and eye patches are visible in
  // IMG_9947; its hidden back and seated pose are restrained interpretations.
  const plushWhite=kit.material('TV-room panda soft warm white plush',0xe9e7d7,{roughness:1,wood:false});
  const plushBlack=kit.material('TV-room panda soft charcoal black plush',0x222622,{roughness:1,wood:false});
  const panda=kit.item({id:'family-sofa-panda',eras:[1981],name:'Photographed black and white plush panda on the blue sofa',roomId:'family',x:tvRoomLayout.sofa.x+.55,z:tvRoomLayout.sofa.z-.05,width:.34,depth:.29,height:.425,bottom:.497,yaw:Math.PI,category:'detail',symbol:'toy',collide:false,supportId:'family-sofa',supportTopAboveFloor:.505,
    notes:'Black and white stuffed panda from IMG_9947, nestled on the opposite sofa cushion from the fish pillow. The reconstructed seated toy is approximately 42 cm tall; hidden shape and placement are inferred.'});
  ellipsoid(panda,'Panda soft white pear-shaped body',0,.146,-.018,.102,.129,.081,plushWhite,16);
  ellipsoid(panda,'Panda broad black plush shoulder band',0,.207,-.014,.113,.048,.084,plushBlack,16);
  for(const side of [-1,1]){
    const arm=ellipsoid(panda,'Panda dangling black stuffed arm',side*.111,.161,.037,.044,.096,.046,plushBlack,14);arm.rotation.z=side*.16;
    ellipsoid(panda,'Panda seated black plush foot',side*.064,.039,.062,.057,.039,.065,plushBlack,14);
  }
  ellipsoid(panda,'Panda round white head',0,.302,-.020,.114,.102,.090,plushWhite,18);
  for(const side of [-1,1]){
    ellipsoid(panda,'Panda rounded black ear',side*.084,.377,-.028,.041,.041,.023,plushBlack,14);
    const patch=ellipsoid(panda,'Panda black oval eye patch',side*.051,.316,.056,.028,.038,.016,plushBlack,14);patch.rotation.z=side*-.25;
    ellipsoid(panda,'Panda small dark button eye',side*.048,.320,.071,.008,.008,.005,dark,10);
    ellipsoid(panda,'Panda tiny button-eye glint',side*.048-.002,.323,.075,.0018,.0018,.001,plushWhite,7);
  }
  ellipsoid(panda,'Panda soft white muzzle',0,.277,.065,.058,.033,.036,plushWhite,14);
  ellipsoid(panda,'Panda black stitched nose',0,.292,.101,.017,.011,.008,dark,12);
  rail(panda,'Panda short stitched mouth',[[0,.287,.107],[0,.274,.102],[-.009,.268,.098]],.0015,plushBlack,{segments:10,radial:5});
  rail(panda,'Panda second stitched smile',[[0,.274,.102],[.008,.269,.098],[.014,.271,.093]],.0015,plushBlack,{segments:8,radial:5});
  ellipsoid(panda,'Panda small white rear tail',0,.087,-.098,.028,.029,.027,plushWhite,12);

  function stripedChair(def,{bluePillow=false}={}){
    // The earlier chair was taller than the photo-supported adult seat. A
    // measured local reduction keeps the seat at about 440 mm while retaining
    // the photographed narrow wood arms and striped high back. The sofa and
    // table keep their established metre dimensions.
    const p=kit.item({roomId:'family',width:.74*.94,depth:.80*.93,height:1.19*.90,symbol:'chair',...def});
    p.scale.set(.94,.90,.93);
    // Cabriole-like front legs and gently swept rear supports are visible wood.
    for(const s of [-1,1]){
      rail(p,'Chair shaped front wooden leg',[[s*.289,.016,.302],[s*.299,.090,.285],[s*.280,.254,.256],[s*.301,.402,.247]],.022,chairWood,{segments:24});
      rail(p,'Chair rear wooden leg',[[s*.268,.016,-.331],[s*.261,.160,-.300],[s*.255,.393,-.254]],.020,chairWood,{segments:18});
      rail(p,'Chair exposed curved arm',[[s*.294,.504,.292],[s*.333,.612,.307],[s*.333,.656,.235],[s*.324,.668,.032],[s*.300,.697,-.231]],.024,chairWood,{segments:36});
      rail(p,'Chair fine arm edge',[[s*.335,.658,.232],[s*.327,.676,.029],[s*.303,.704,-.220]],.004,chairEdge,{segments:22,radial:6});
      rail(p,'Chair curved back side frame',[[s*.250,.420,-.251],[s*.282,.627,-.299],[s*.307,.938,-.347],[s*.301,1.087,-.363]],.024,chairWood,{segments:36});
      rail(p,'Chair seat side rail',[[s*.282,.372,.294],[s*.287,.368,.025],[s*.257,.397,-.252]],.027,chairWood,{segments:22});
    }
    rail(p,'Chair gently arched top wood rail',[[-.301,1.087,-.363],[-.256,1.112,-.367],[-.153,1.118,-.369],[0,1.158,-.369],[.153,1.118,-.369],[.256,1.112,-.367],[.301,1.087,-.363]],.024,chairWood,{segments:48});
    rail(p,'Chair shaped front seat apron',[[-.282,.371,.293],[-.18,.355,.315],[0,.351,.321],[.18,.355,.315],[.282,.371,.293]],.033,chairWood,{segments:32});
    rail(p,'Chair apron fine dark moulding',[[-.256,.354,.319],[0,.337,.334],[.256,.354,.319]],.004,chairEdge,{segments:24,radial:6});
    // A contoured upholstered back, with an arched crown inside the wood frame.
    const positions=[],uv=[],indices=[],nx=18,ny=18;
    for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){
      const u=col/nx,v=row/ny,x=(u-.5)*(.487+.092*v);
      const crest=.059*Math.exp(-(((u-.5)/.26)**2)),y=.438+v*(.662+crest);
      const z=-.249-v*.103+.027*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      positions.push(x,y,z);uv.push(x/.125,y/.125);
      if(row<ny&&col<nx){const a=row*(nx+1)+col,b=a+1,c=a+nx+2,d=a+nx+1;indices.push(a,b,c,a,c,d);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();kit.mesh(p,'Chair high curved striped upholstered back',g,stripe);
    const back=g.clone();back.translate(0,0,-.033);const index=back.index;for(let i=0;i<index.count;i+=3){const b=index.getX(i+1);index.setX(i+1,index.getX(i+2));index.setX(i+2,b);}back.computeVertexNormals();kit.mesh(p,'Chair upholstered back reverse',back,stripe);
    const contour=[];
    for(let i=0;i<=nx;i++)contour.push(positions.slice(i*3,i*3+3));
    for(let row=1;row<=ny;row++){const i=(row*(nx+1)+nx)*3;contour.push(positions.slice(i,i+3));}
    for(let col=nx-1;col>=0;col--){const i=(ny*(nx+1)+col)*3;contour.push(positions.slice(i,i+3));}
    for(let row=ny-1;row>0;row--){const i=row*(nx+1)*3;contour.push(positions.slice(i,i+3));}
    rail(p,'Chair piping against wooden back frame',contour,.0030,stripePiping,{closed:true,segments:80,radial:5});
    // The squared cushion in the east view has two piped edges and a
    // deep striped front. Preserve the seat height and chair footprint.
    roundedBox(p,'Chair striped boxed cushion',.562,.111,.574,0,.436,.031,stripe,.026,{period:.125});
    roundedBox(p,'Striped apron under chair cushion',.535,.077,.086,0,.344,.265,stripe,.012,{period:.125});
    const welt=[[-.255,.317],[0,.320],[.255,.317],[.278,.298],[.281,.03],[.275,-.232],
      [.248,-.253],[0,-.256],[-.248,-.253],[-.275,-.232],[-.281,.03],[-.278,.298]];
    for(const y of [.391,.481])rail(p,'Chair cushion rolled welt',welt.map(([x,z])=>[x,y,z]),.0039,stripePiping,{closed:true,segments:64,radial:6});
    if(bluePillow){const pillow=cushion(p,'Chair plain blue throw cushion',.440,.307,.091,plainBlue,{piping:bluePiping,segments:12});pillow.position.set(0,.650,-.173);pillow.rotation.set(-.20,0,-.035);}
    return p;
  }
  const family=plan.rooms.find(r=>r.id==='family'),familyNorth=Math.min(...family.polygon.map(p=>p[1]));
  stripedChair({id:'family-armchair-west',eras:[1981],name:'North-wall striped wooden armchair',x:tvRoomLayout.northChair.x,z:familyNorth+.43,
    notes:'Striped back, exposed curved walnut arms/frame/legs and plain blue cushion follow IMG_9944, IMG_9960 and IMG_0027. The 0.696×0.744×1.071 m chair follows the west partition correction while keeping its north-wall setback and roughly 0.440 m seat height. The added short north return closes the enlarged room behind it; the kitchen route remains open.'},{bluePillow:true});
  stripedChair({id:'family-armchair-east',name:'East-wall striped wooden armchair',...tvRoomLayout.eastChair,
    notes:'The existing photo-scaled chair is squared against the east wall and faces across the open floor. Its former diagonal collision envelope took up excess circulation space. The book cabinet and hall doorway remain clear; exact placement is inferred.'});

  // Looking south, the left end of the couch is east. The open cubby
  // and flared magazine stand sit between the sofa arm and the hall.
  const sideTable=kit.item({id:'family-remote-table',roomId:'family',name:'Open honey oak remote table',eras:[1987],
    x:-.698,z:-7.207,yaw:Math.PI,width:.47,depth:.51,height:.56,symbol:'table',collide:false,
    sourcePhoto:'IMG_0117.jpeg',notes:'Two remotes rest above an open shelf. This small table and magazine rack keep the same walk-through behavior as the other TV-room side tables.'});
  for(const y of [.548,.385])roundedBox(sideTable,'End table oak shelf',.45,.024,.495,0,y,0,honey,.007,{woodAlongX:true});
  for(const x of [-.215,.215]){
    kit.box(sideTable,'Cubbyside',.019,.14,.49,x,.466,0,honey);
    for(const z of [-.183,.183])rod(sideTable,'Splayed oak table leg',[x,.006,z*1.23],[x*.764,.378,z],.013,.023,honeyEdge);
  }
  kit.box(sideTable,'Shadowed back of cubby',.414,.14,.019,0,.466,-.235,chairEdge);
  const magPaper=kit.material('Magazine pages',0xe6d6b7,{roughness:.84});
  const guide=kit.box(sideTable,'Programme guide on shelf',.178,.023,.235,.008,.413,.086,plainBlue);guide.rotation.y=-.26;
  const pages=kit.box(sideTable,'Programme guide paper',.174,.017,.236,.008,.413,.086,magPaper);pages.rotation.y=-.26;
  for(const [x,z,a,scale] of [[.073,.065,-1.12,1.17],[-.119,.120,.39,.83]]){
    const control=new THREE.Group();sideTable.add(control);control.position.set(x,.56,z);control.rotation.y=a;control.scale.setScalar(scale);
    roundedBox(control,'Handheld remote',.069,.027,.191,0,.0135,0,dark,.008);
    roundedBox(control,'Inset keypad',.062,.003,.171,0,.027,0,remoteEdge,.005);
    for(let r=0;r<6;r++)for(let k=-1;k<=1;k++)kit.box(control,'Remote key',.013,.004,.012,k*.018,.03,.057-r*.02,r===0&&k===1?terracotta:r<2?magPaper:remoteKeys);
    kit.box(control,'Remote rocker',.043,.005,.016,0,.03,-.068,magPaper);
  }
  const rack=kit.item({id:'family-magazine-rack',roomId:'family',name:'Slatted wooden magazine rack',eras:[1987],
    x:-.229,z:-7.269,yaw:Math.PI,width:.41,depth:.306,height:.358,symbol:'rack',collide:false,
    sourcePhoto:'IMG_0117.jpeg',notes:'Open spindle sides flare out from a narrow foot. The titles are unreadable.'});
  kit.box(rack,'Magazine trough bottom',.378,.032,.162,0,.027,0,honeyEdge);
  for(const sign of [-1,1]){
    roundedBox(rack,'Magazine stand hand rail',.406,.026,.026,0,.337,sign*.135,honey,.009,{woodAlongX:true});
    for(let i=-4;i<=4;i++)rod(rack,'Splayed magazine rack spindle',[i*.043,.033,.067*sign],[i*.048,.337,.135*sign],.006,.0075,honey);
    rod(rack,'Rack end brace',[sign*.19,.327,-.134],[sign*.19,.327,.134],.009,.009,honey);
  }
  for(let j=0;j<5;j++){
    const height=.24+.013*(j%3);
    const issue=kit.box(rack,'Magazine with tinted cover',.204,height,.012,.035*Math.sin(j*4),.043+height/2,(j-2)*.032,[chairWood,plainBlue,magPaper,chairEdge,terracotta][j]);
    issue.rotation.x=(j-2)*.159;
    kit.box(issue,'Magazine leaves',.199,height+.001,.008,0,0,0,magPaper);
    kit.box(issue,'Magazine masthead',.157,.024,.002,0,height*.38,.006,magPaper);
  }

  const tableX=tvRoomLayout.snackTable.x,tableZ=tvRoomLayout.snackTable.z,tableHeight=.51;
  const table=kit.item({id:'family-end-table',name:'Photographed small rectangular TV-room table',roomId:'family',x:tableX,z:tableZ,width:.70,depth:.55,height:tableHeight,symbol:'table',collide:false,
    notes:'Honey-colored rectangular top, apron and four legs from IMG_9960. The 0.70×0.55 m top and 0.51 m height are retained within seated reach of the sofa. Jared requested that the little TV-room tables remain visible but allow visitors to walk through them in both years.'});
  roundedBox(table,'Small table honey-wood top',.70,.032,.55,0,.494,0,honey,.012,{period:.22,woodAlongX:true});
  for(const x of [-.286,.286])for(const z of [-.213,.213])roundedBox(table,'Small table rounded square wooden leg',.046,.474,.046,x,.237,z,honeyEdge,.008);
  for(const z of [-.225,.225])roundedBox(table,'Small table long apron',.582,.094,.023,0,.425,z,honeyEdge,.004,{woodAlongX:true});
  for(const x of [-.298,.298])roundedBox(table,'Small table end apron',.023,.094,.438,x,.425,0,honeyEdge,.004);

  const glass=kit.material('TV-room clear glass snack bowl',0xdfe9e7,{roughness:.10,metalness:0,transparent:true,opacity:.27,depthWrite:false,side:THREE.DoubleSide,wood:false});
  const bowl=kit.item({id:'family-table-glass-bowl',name:'Clear glass bowl filled with popcorn on the small table',roomId:'family',x:tableX-.10,z:tableZ-.035,width:.225,depth:.225,height:.165,bottom:tableHeight,category:'detail',symbol:'bowl',collide:false,supportId:'family-end-table',supportTopAboveFloor:tableHeight,
    notes:'Clear glass popcorn bowl from IMG_9960. The original bowl footprint is retained, with a full mound of small irregular warm-white popcorn pieces inside the lip.'});
  const profile=[[.039,0],[.055,.006],[.069,.028],[.087,.067],[.105,.119],[.109,.138],[.106,.142],[.103,.138],[.101,.119],[.083,.068],[.065,.031],[.050,.012],[.039,.008]].map(p=>new THREE.Vector2(...p));
  const bowlMesh=kit.mesh(bowl,'Thin clear glass bowl shell',new THREE.LatheGeometry(profile,32),glass);bowlMesh.castShadow=false;
  const rim=kit.mesh(bowl,'Rounded clear glass bowl lip',new THREE.TorusGeometry(.106,.0024,6,36),glass,0,.140,0);rim.rotation.x=Math.PI/2;rim.castShadow=false;
  const snack=kit.material('TV-room warm white popcorn pieces',0xf0e5c7,{roughness:1,wood:false});
  const toasted=kit.material('TV-room popcorn toasted kernel and tiny toy faces',0xc5965d,{roughness:.90,wood:false});
  const fillProfile=[[0,.011],[.049,.014],[.063,.033],[.078,.066],[.093,.106],[.092,.123],[.066,.139],[.027,.145],[0,.144]].map(p=>new THREE.Vector2(...p));
  kit.mesh(bowl,'Popcorn packed body within clear glass shell',new THREE.LatheGeometry(fillProfile,24),snack);
  function popcornKernel(x,y,z,index){
    const seed=2.399963*index,scale=.87+(index%5)*.055;
    for(let lobe=0;lobe<3;lobe++){
      const a=seed+lobe*Math.PI*2/3,dx=Math.cos(a)*.0043,dz=Math.sin(a)*.0043;
      const kernel=kit.mesh(bowl,'Small irregular popped corn lobe',new THREE.SphereGeometry(1,7,5),snack,x+dx,y+(lobe===1?.0022:-.001),z+dz);
      kernel.scale.set(.0061*scale,.0065*scale,.0057*scale);kernel.rotation.y=a;
    }
    if(index%5===0)ellipsoid(bowl,'Tiny golden popcorn kernel center',x,y+.0048,z,.0017,.0020,.0018,toasted,7);
  }
  // A shallow spiral covers the mound, while two rings make recognizable
  // kernels visible through the glass instead of a featureless solid fill.
  for(let i=0;i<32;i++){
    const a=i*2.399963,r=.092*Math.sqrt((i+.5)/32),y=.142-.018*(r/.092)**2;
    popcornKernel(Math.cos(a)*r,y,Math.sin(a)*r,i);
  }
  for(let row=0;row<2;row++)for(let i=0;i<16;i++){
    const a=i*Math.PI/8+row*.18,r=row?.084:.071,y=row?.099:.063;
    popcornKernel(Math.cos(a)*r,y+(i%3)*.003,Math.sin(a)*r,32+row*16+i);
  }
  const toyRed=kit.material('TV-room miniature muted red paint',0x9b463b,{roughness:.56,wood:false});
  const toyBlue=kit.material('TV-room miniature dark blue paint',0x2c4354,{roughness:.56,wood:false});
  const whiteGlaze=kit.material('TV-room small white glazed decorated bowl',0xeee9dc,{roughness:.28,wood:false});
  const whiteBowl=kit.item({id:'family-table-white-bowl',name:'Small white bowl with colored decoration',roomId:'family',x:tableX+.13,z:tableZ-.145,width:.167,depth:.167,height:.080,bottom:tableHeight,category:'detail',symbol:'bowl',collide:false,supportId:'family-end-table',supportTopAboveFloor:tableHeight,
    notes:'The second white bowl and its small colored decoration are visible in IMG_9960. The exact motif and unseen interior are interpreted without assigning a brand.'});
  const whiteProfile=[[.029,0],[.035,.006],[.045,.020],[.063,.048],[.079,.071],[.081,.076],[.077,.079],[.074,.074],[.059,.049],[.041,.024],[.030,.009],[0,.009],[0,.003],[.029,0]].map(p=>new THREE.Vector2(...p));
  kit.mesh(whiteBowl,'Small white bowl open glazed shell',new THREE.LatheGeometry(whiteProfile,28),whiteGlaze);
  const decoratedRim=kit.mesh(whiteBowl,'White bowl fine muted red line below rim',new THREE.TorusGeometry(.0749,.0012,5,36),toyRed,0,.066,0);decoratedRim.rotation.x=Math.PI/2;
  for(const angle of [.20,2.30,4.40]){
    const x=Math.sin(angle),z=Math.cos(angle);
    ellipsoid(whiteBowl,'Small blue painted bowl accent',x*.0666,.052,z*.0666,.0033,.0048,.0033,toyBlue,7);
    for(const side of [-1,1])ellipsoid(whiteBowl,'Small red painted bowl accent',Math.sin(angle+side*.10)*.0666,.053,Math.cos(angle+side*.10)*.0666,.0023,.0030,.0023,toyRed,7);
  }
  const toyBrown=kit.material('TV-room miniature brown toy horse',0x6d4230,{roughness:.58,wood:false});
  const toyIvory=kit.material('TV-room miniature ivory toy horse',0xc9c5b0,{roughness:.62,wood:false});
  function tinyHorse(id,x,z,mat,yaw){
    const p=kit.item({id,name:'Tiny toy horse on the small table',roomId:'family',x,z,width:.108,depth:.052,height:.075,bottom:tableHeight,yaw,category:'detail',symbol:'toy',collide:false,supportId:'family-end-table',supportTopAboveFloor:tableHeight,
      notes:'Small original toy-horse form, inspired by the handful of miniatures on the photographed table.'});
    ellipsoid(p,'Toy horse small body',0,.043,0,.030,.014,.012,mat);
    for(const xx of [-.020,.020])for(const zz of [-.007,.007])rod(p,'Toy horse little leg',[xx,.005,zz],[xx*.85,.041,zz],.003,.004,mat,6);
    rod(p,'Toy horse neck',[-.022,.045,0],[-.033,.061,0],.009,.006,mat,8);
    ellipsoid(p,'Toy horse head',-.037,.062,0,.012,.007,.006,mat,8);
    rod(p,'Toy horse small ear',[-.032,.065,-.003],[-.032,.073,-.003],.003,.0015,mat,5);
    rail(p,'Toy horse tail',[[.026,.048,0],[.040,.041,0],[.047,.029,0]],.0022,mat,{segments:10,radial:5});
  }
  tinyHorse('family-table-toy-horse-brown',tableX+.19,tableZ+.13,toyBrown,.10);
  tinyHorse('family-table-toy-horse-ivory',tableX+.25,tableZ-.015,toyIvory,-.45);
  tinyHorse('family-table-toy-horse-black',tableX-.10,tableZ+.170,plushBlack,.18);
  function tinyFigure(id,x,z,coat,yaw){
    const figure=kit.item({id,name:'Tiny painted figure on the photographed table',roomId:'family',x,z,width:.039,depth:.034,height:.078,bottom:tableHeight,yaw,category:'detail',symbol:'toy',collide:false,supportId:'family-end-table',supportTopAboveFloor:tableHeight,
      notes:'Small painted figure interpreted from the miniatures in IMG_9960. Exact characters and manufacturers are not legible in the photograph.'});
    kit.cylinder(figure,'Toy figure small oval display base',.016,.017,.003,0,.0015,0,toyIvory,10).scale.z=.75;
    for(const side of [-1,1]){
      rod(figure,'Toy figure short dark leg',[side*.005,.005,0],[side*.005,.027,0],.0035,.0035,dark,6);
      ellipsoid(figure,'Toy figure little shoe',side*.006,.007,.003,.005,.004,.008,dark,7);
      rod(figure,'Toy figure little painted arm',[side*.008,.043,0],[side*.014,.029,.001],.0038,.0032,coat,6);
      ellipsoid(figure,'Toy figure small hand',side*.014,.028,.001,.0034,.0036,.0035,toasted,7);
    }
    kit.cylinder(figure,'Toy figure painted jacket',.009,.010,.022,0,.036,0,coat,8);
    ellipsoid(figure,'Toy figure small head',0,.055,0,.009,.010,.008,toasted,8);
    kit.cylinder(figure,'Toy figure dark hat brim',.012,.012,.002,0,.064,0,dark,10);
    kit.cylinder(figure,'Toy figure painted hat',.008,.009,.010,0,.070,0,coat,8);
  }
  tinyFigure('family-table-toy-figure-red',tableX+.265,tableZ+.205,toyRed,-.32);
  tinyFigure('family-table-toy-figure-blue',tableX+.035,tableZ+.145,toyBlue,.40);
  tinyFigure('family-table-toy-figure-ivory',tableX+.025,tableZ-.215,toyIvory,.10);

  const rugMap=canvasMap(THREE,'TV-room IMG_0105 stepped madder outlines and lozenges',1024,1152,(ctx,w,h)=>{
    // Image coordinates follow the floor: canvas right is east, down is
    // south. The long axes of the motifs run parallel to the book cabinet.
    ctx.fillStyle='#e3d3b7';ctx.fillRect(0,0,w,h);
    const path=points=>{
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
    };
    const patch=(points,fill)=>{path(points);ctx.closePath();ctx.fillStyle=fill;ctx.fill();};
    const diamond=(x,y,a,b,color)=>patch([[x-a,y],[x,y-b],[x+a,y],[x,y+b]],color);
    const madder='#743e31',slate='#635951',oat='#bdab91';
    // An angular outline rises and falls between the individual motifs,
    // leaving a patch of plain wool between adjacent red-brown lines.
    ctx.lineJoin='miter';
    for(const x of [.025,.975]){
      path([[x,.009],[x,.991]]);ctx.lineWidth=6;ctx.strokeStyle='#9c7557';ctx.stroke();
    }
    for(const sign of [-1,1]){
      const line=[];
      for(let k=0;k<3;k++){
        const c=(k+.5)/3;
        for(const [off,d]of [[-1/6,.14],[-.128,.14],[-.057,.231],[.057,.231],[.128,.14],[1/6,.14]]){
          line.push([.5+sign*d,c+off]);
        }
      }
      path(line);ctx.strokeStyle=madder;ctx.lineWidth=9;ctx.stroke();
    }
    function motif(x,y,size){
      const local=(pts,color)=>patch(pts.map(([u,v])=>[x+size*u,y+size*v]),color);
      diamond(x,y,.085*size,.094*size,oat);
      for(const s of [-1,1]){
        // Three tapered, staggered shuttle marks either side of the diamond.
        for(let j=0;j<3;j++){
          const u=.017+j*.026,a=.025+j*.020;
          local([[u-.009,s*a],[u-.009,s*(a+.060)],[u+.012,s*(a+.085)],[u+.012,s*(a+.022)]],j===1?'#564a43':slate);
        }
        local([[-.055,s*.02],[-.068,s*.077],[-.061,s*.101],[-.046,s*.042]],madder);
      }
      diamond(x,y,.025*size,.018*size,'#806451');
      diamond(x,y,.012*size,.010*size,'#eadabd');
    }
    function cross(x,y){
      patch([[-1,-.36],[-.4,-.36],[-.4,-1],[.4,-1],[.4,-.36],[1,-.36],[1,.36],[.4,.36],[.4,1],[-.4,1],[-.4,.36],[-1,.36]].map(([u,v])=>[x+u*.022,y+v*.018]),'#a09481');
      diamond(x,y,.008,.007,'#cfbea6');
    }
    for(let k=0;k<3;k++){
      const y=(k+.5)/3;
      motif(.5,y,.9);
      for(const x of [.122,.878])motif(x,y,.67);
      for(const x of [.193,.807])cross(x,y);
      for(const x of [.447,.553])diamond(x,y-.139,.019,.014,'#ac9a83');
    }
    for(const y of [1/3,2/3])for(const x of [.174,.5,.826])cross(x,y);
    // Short heathered flecks soften the color breaks in the pile.
    let seed=105;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<49000;i++){
      ctx.fillStyle=i%2?'rgba(85,49,33,.055)':'rgba(255,248,225,.14)';
      ctx.fillRect(rand()*w,rand()*h,1+rand()*4,.7+rand()*1.5);
    }
    for(let x=0;x<w;x+=3){ctx.fillStyle=x%2?'rgba(255,244,216,.08)':'rgba(96,67,39,.041)';ctx.fillRect(x,0,1,h);}
  },{repeat:false});
  const rugMat=fabric('TV-room cream tan brown geometric rug textile',0xd7c7aa,rugMap),rugEdge=kit.material('TV-room warm tan rug bound edge',0xa48b6d,{roughness:1,wood:false});
  const rug=kit.item({id:'family-geometric-rug',name:'Photographed cream and brown geometric TV-room rug',roomId:'family',...tvRoomLayout.rug,width:3.12,depth:3.50,height:.009,bottom:.001,category:'detail',symbol:'rug',collide:false,
    notes:'IMG_0105 and IMG_0027 show a cream rug with repeated angular red-brown bands, gray crosses and clusters of elongated marks around light diamonds. The fringed ends face east and west. The estimated 3.12×3.50 m rug retains its physical size and recenters 0.325 m west in the enlarged room. Hidden design is a restrained repeat of visible forms, not an exact photo crop.'});
  roundedBox(rug,'Low rug bound backing',3.004,.006,3.50,0,.003,0,rugEdge,.008);
  const top=kit.mesh(rug,'Woven geometric rug top',new THREE.PlaneGeometry(3.00,3.488),rugMat,0,.0068,0);top.rotation.x=-Math.PI/2;top.castShadow=false;

  const wool=kit.material('TV room knotted ivory rug fringe',0xd9c7a6,{roughness:1,wood:false});
  for(const s of [-1,1])for(let i=0;i<146;i++){
    const z=-1.722+i*.0237;
    const len=.045+.008*Math.cos(i*3.71);
    const tuft=kit.box(rug,'Knotted rug fringe',len,.004,.017,s*(1.496+len/2),.003,z,wool);
    tuft.rotation.y=.19*Math.sin(i*.79);tuft.castShadow=false;
  }
  const result=kit.finish();result.group.userData.note='TV-room seating and table from family photographs; estimated dimensions and documented source crops.';
  result.group.userData.photoDetails={sourcePhotos:['IMG_9947.jpeg','IMG_9960.jpeg','IMG_0105.jpeg','IMG_0027.jpeg'],eras:[1981,1987],pandaId:'family-sofa-panda',tableSupportId:'family-end-table',tableTopAboveFloor:tableHeight,
    tableDetailIds:['family-table-glass-bowl','family-table-white-bowl','family-table-toy-horse-brown','family-table-toy-horse-ivory','family-table-toy-horse-black','family-table-toy-figure-red','family-table-toy-figure-blue','family-table-toy-figure-ivory'],collisions:'The small table and its photographed tabletop details are walk-through. The sofa keeps its normal collider, with nonblocking details supported on its cushions.'};
  result.group.userData.scaleRefinement={sourcePhotos:['IMG_0027.jpeg','IMG_0040.jpeg','IMG_0041.jpeg'],globalScaleChanged:false,roomWallsChanged:true,existingFurnitureSizesRetained:true,
    sofa:tvRoomLayout.sofa,eastChair:tvRoomLayout.eastChair,snackTable:tvRoomLayout.snackTable,
    chairDimensions:[.74*.94,.80*.93,1.19*.90],sofaDimensions:[2.08,.86,.98],rugDimensions:[3.12,3.50],
    notes:'The west partition moves 0.65 m toward the kitchen. The sofa, snack table, west corner and north striped chair follow it with their sizes and relative gaps intact. The east chair and fixed TV stay in place, and the unchanged-size rug recenters within the larger room. Interior partition dimensions and object positions remain estimates.'};
  return {...result,notes:[
    'Blue sofa fabric, piped cushions and floor skirt follow IMG_9946.jpeg and IMG_9947.jpeg. The fish-pillow front is a cropped texture supplied by the asset loader.',
    'The two striped wood-framed chairs and plain blue cushion follow IMG_9944.jpeg, IMG_9960.jpeg and IMG_0027.jpeg. Their previously refined 0.696×0.744×1.071 m envelopes and roughly 0.440 m seat height are retained. The east chair now sits square against its wall, reducing its intrusion into the center of the room.',
    'The little honey-wood table retains its estimated 0.70×0.55×0.51 m dimensions and moves closer to the sofa for seated use. The 3.12×3.50 m cream/tan rug has the thin brown angular border and dark elongated arrow/diamond motifs from IMG_0027. Exact rug size and hidden design are estimates.',
    'IMG_9947 supplies the sofa’s black-and-white plush panda. IMG_9960 supplies a fuller clear popcorn bowl, second decorated white bowl, and a cluster of small painted figures and horses; their exact identities and placements are inferred. Both eras retain these general household objects.',
  ]};
}
