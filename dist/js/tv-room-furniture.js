/* TV-room furniture reconstructed from Jared's family photographs.
 * IMG_9947: dusty blue, fine vertical upholstery channels.
 * IMG_9946: sofa cushions, skirt and printed fish pillow.
 * IMG_9944 / IMG_9960: striped wooden armchairs, rug and little honey-wood table.
 * Metre dimensions and incomplete views remain calibrated interpretations.
 */
import {createFurnishingKit} from './furnishing-kit.js';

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
  // One repeat is 128 mm, giving four to five quiet stripe groups across a back.
  const stripes=canvasMap(THREE,'TV-room ivory blue-gray rose striped weave, 128 mm tile',512,512,(ctx,w,h)=>{
    ctx.fillStyle='#d5cab3';ctx.fillRect(0,0,w,h);
    for(const [x,width,color] of [[.115,.31,'#86979a'],[.095,.014,'#b4b6a7'],[.432,.017,'#f0e6ce'],[.462,.022,'#a7aaa0'],[.688,.044,'#ad8980'],[.744,.012,'#c4a49a'],[.820,.016,'#a3a79d']]){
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
  const stripe=fabric('TV-room ivory muted blue-gray and rose stripes',0xc6c1b0,maps.stripes);
  const plainBlue=fabric('TV-room plain dusty blue cushion',0x5d7980,maps.plain);
  const bluePiping=kit.material('TV-room blue upholstery welting',0x597b83,{roughness:.92,wood:false});
  const stripePiping=kit.material('TV-room warm ivory upholstery welting',0xbcb29b,{roughness:.93,wood:false});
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

  const sofa=kit.item({id:'family-sofa',name:'Photographed blue family-room sofa',roomId:'family',x:-1.59,z:-7.32,width:2.08,depth:.86,height:.98,yaw:Math.PI,symbol:'sofa',
    notes:'Dusty teal-blue narrow-channel woven upholstery, separate piped cushions and floor skirt from IMG_9946/9947. Existing south-wall position is retained; dimensions remain approximate.'});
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

  function stripedChair(def,{bluePillow=false}={}){
    const p=kit.item({roomId:'family',width:.74,depth:.80,height:1.19,symbol:'chair',...def});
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
      positions.push(x,y,z);uv.push(x/.128,y/.128);
      if(row<ny&&col<nx){const a=row*(nx+1)+col,b=a+1,c=a+nx+2,d=a+nx+1;indices.push(a,b,c,a,c,d);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();kit.mesh(p,'Chair high curved striped upholstered back',g,stripe);
    const back=g.clone();back.translate(0,0,-.033);const index=back.index;for(let i=0;i<index.count;i+=3){const b=index.getX(i+1);index.setX(i+1,index.getX(i+2));index.setX(i+2,b);}back.computeVertexNormals();kit.mesh(p,'Chair upholstered back reverse',back,stripe);
    const contour=[];
    for(let i=0;i<=nx;i++)contour.push(positions.slice(i*3,i*3+3));
    for(let row=1;row<=ny;row++){const i=(row*(nx+1)+nx)*3;contour.push(positions.slice(i,i+3));}
    for(let col=nx-1;col>=0;col--){const i=(ny*(nx+1)+col)*3;contour.push(positions.slice(i,i+3));}
    for(let row=ny-1;row>0;row--){const i=row*(nx+1)*3;contour.push(positions.slice(i,i+3));}
    rail(p,'Chair ivory piping against wooden back frame',contour,.0030,stripePiping,{closed:true,segments:80,radial:5});
    const seat=cushion(p,'Chair piped striped seat cushion',.538,.569,.116,stripe,{period:.128,piping:stripePiping,segments:14});seat.position.set(0,.431,.030);seat.rotation.x=-Math.PI/2;
    if(bluePillow){const pillow=cushion(p,'Chair plain blue throw cushion',.440,.307,.091,plainBlue,{piping:bluePiping,segments:12});pillow.position.set(0,.650,-.173);pillow.rotation.set(-.20,0,-.035);}
    return p;
  }
  const family=plan.rooms.find(r=>r.id==='family'),familyNorth=Math.min(...family.polygon.map(p=>p[1]));
  stripedChair({id:'family-armchair-west',name:'North-wall striped wooden armchair',x:-2.78,z:familyNorth+.43,
    notes:'High striped back, exposed curved walnut arms/frame/legs and plain blue cushion follow IMG_9944 and IMG_9960. North-wall location preserves the kitchen route.'},{bluePillow:true});
  stripedChair({id:'family-armchair-east',name:'Striped wooden armchair beside the sofa',x:-.46,z:-8.93,yaw:-2.75,
    notes:'Placed to the sofa’s right and forward, angled toward the TV. Its southern extent is north of z=-8.42, keeping the full hall opening clear.'});

  const tableX=-1.68,tableZ=-8.64,tableHeight=.51;
  const table=kit.item({id:'family-end-table',name:'Photographed small rectangular TV-room table',roomId:'family',x:tableX,z:tableZ,width:.70,depth:.55,height:tableHeight,symbol:'table',
    notes:'Honey-colored rectangular top, apron and four legs from IMG_9960. Estimated 0.70×0.55 m top, 0.51 m high. Approximately 0.615 m clear between the table and sofa.'});
  roundedBox(table,'Small table honey-wood top',.70,.032,.55,0,.494,0,honey,.012,{period:.22,woodAlongX:true});
  for(const x of [-.286,.286])for(const z of [-.213,.213])roundedBox(table,'Small table rounded square wooden leg',.046,.474,.046,x,.237,z,honeyEdge,.008);
  for(const z of [-.225,.225])roundedBox(table,'Small table long apron',.582,.094,.023,0,.425,z,honeyEdge,.004,{woodAlongX:true});
  for(const x of [-.298,.298])roundedBox(table,'Small table end apron',.023,.094,.438,x,.425,0,honeyEdge,.004);

  const glass=kit.material('TV-room clear glass snack bowl',0xdfe9e7,{roughness:.10,metalness:0,transparent:true,opacity:.27,depthWrite:false,side:THREE.DoubleSide,wood:false});
  const bowl=kit.item({id:'family-table-glass-bowl',name:'Clear glass bowl on the small table',roomId:'family',x:tableX-.10,z:tableZ-.035,width:.225,depth:.225,height:.145,bottom:tableHeight,category:'detail',symbol:'bowl',collide:false,
    notes:'Small clear snack bowl seen in IMG_9960. Contents are a sparse, understated interpretation.'});
  const profile=[[.039,0],[.055,.006],[.069,.028],[.087,.067],[.105,.119],[.109,.138],[.106,.142],[.103,.138],[.101,.119],[.083,.068],[.065,.031],[.050,.012],[.039,.008]].map(p=>new THREE.Vector2(...p));
  const bowlMesh=kit.mesh(bowl,'Thin clear glass bowl shell',new THREE.LatheGeometry(profile,32),glass);bowlMesh.castShadow=false;
  const rim=kit.mesh(bowl,'Rounded clear glass bowl lip',new THREE.TorusGeometry(.106,.0024,6,36),glass,0,.140,0);rim.rotation.x=Math.PI/2;rim.castShadow=false;
  const snack=kit.material('TV-room small ivory snack pieces',0xe5dab9,{roughness:.94,wood:false});
  for(let i=0;i<10;i++){const a=i*2.4,r=.025+.004*(i%4);ellipsoid(bowl,'Few small snack pieces',Math.cos(a)*r,.026+(i%3)*.009,Math.sin(a)*r,.009,.008,.010,snack,8);}
  const toyBrown=kit.material('TV-room miniature brown toy horse',0x6d4230,{roughness:.58,wood:false});
  const toyIvory=kit.material('TV-room miniature ivory toy horse',0xc9c5b0,{roughness:.62,wood:false});
  function tinyHorse(id,x,z,mat,yaw){
    const p=kit.item({id,name:'Tiny toy horse on the small table',roomId:'family',x,z,width:.108,depth:.052,height:.075,bottom:tableHeight,yaw,category:'detail',symbol:'toy',collide:false,
      notes:'Small original toy-horse form, inspired by the handful of miniatures on the photographed table.'});
    ellipsoid(p,'Toy horse small body',0,.043,0,.030,.014,.012,mat);
    for(const xx of [-.020,.020])for(const zz of [-.007,.007])rod(p,'Toy horse little leg',[xx,.005,zz],[xx*.85,.041,zz],.003,.004,mat,6);
    rod(p,'Toy horse neck',[-.022,.045,0],[-.033,.061,0],.009,.006,mat,8);
    ellipsoid(p,'Toy horse head',-.037,.062,0,.012,.007,.006,mat,8);
    rod(p,'Toy horse small ear',[-.032,.065,-.003],[-.032,.073,-.003],.003,.0015,mat,5);
    rail(p,'Toy horse tail',[[.026,.048,0],[.040,.041,0],[.047,.029,0]],.0022,mat,{segments:10,radial:5});
  }
  tinyHorse('family-table-toy-horse-brown',tableX+.19,tableZ+.13,toyBrown,.10);
  tinyHorse('family-table-toy-horse-ivory',tableX+.20,tableZ-.11,toyIvory,-.45);

  const rugMap=canvasMap(THREE,'TV-room interpreted blue-gray ivory geometric rug',1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#aaa99a';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#6e7d7e';ctx.fillRect(24,24,w-48,h-48);ctx.fillStyle='#b9b7a5';ctx.fillRect(50,50,w-100,h-100);
    ctx.strokeStyle='#5d6d70';ctx.lineWidth=7;ctx.strokeRect(68,68,w-136,h-136);
    for(let row=0;row<4;row++)for(let col=0;col<3;col++){
      const x=209+col*300,y=173+row*222;ctx.beginPath();
      ctx.moveTo(x,y-78);ctx.lineTo(x+95,y);ctx.lineTo(x,y+78);ctx.lineTo(x-95,y);ctx.closePath();ctx.fillStyle=(row+col)%2?'#809093':'#ced0bd';ctx.fill();
      ctx.beginPath();ctx.moveTo(x,y-40);ctx.lineTo(x+48,y);ctx.lineTo(x,y+40);ctx.lineTo(x-48,y);ctx.closePath();ctx.fillStyle='#a1aaa5';ctx.fill();
    }
    ctx.fillStyle='#546468';for(let y=79;y<h-79;y+=27)for(const x of [81,w-81]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x<w/2?18:-18),y+14);ctx.lineTo(x,y+27);ctx.closePath();ctx.fill();}
    for(let y=0;y<h;y+=3){ctx.fillStyle=y%2?'rgba(38,43,37,.025)':'rgba(247,243,214,.055)';ctx.fillRect(0,y,w,1);}
  },{repeat:false});
  const rugMat=fabric('TV-room muted geometric rug textile',0x9ca39b,rugMap),rugEdge=kit.material('TV-room rug bound edge',0x777e73,{roughness:1,wood:false});
  const rug=kit.item({id:'family-geometric-rug',name:'Muted geometric TV-room rug',roomId:'family',x:-1.46,z:-9.02,width:3.02,depth:3.14,height:.009,bottom:.001,category:'detail',symbol:'rug',collide:false,
    notes:'Low blue-gray, ivory and dark geometric rug interpreted from the visible borders and diamonds in IMG_9944/9946/9960; the full original motif is not visible.'});
  roundedBox(rug,'Low rug bound backing',3.02,.006,3.14,0,.003,0,rugEdge,.008);
  const top=kit.mesh(rug,'Woven geometric rug top',new THREE.PlaneGeometry(3.008,3.128),rugMat,0,.0068,0);top.rotation.x=-Math.PI/2;top.castShadow=false;

  const result=kit.finish();result.group.userData.note='TV-room seating and table from family photographs; estimated dimensions and documented source crops.';
  return {...result,notes:[
    'Blue sofa fabric, piped cushions and floor skirt follow IMG_9946.jpeg and IMG_9947.jpeg. The fish-pillow front is a cropped texture supplied by the asset loader.',
    'The striped high-back wood-framed chairs and plain blue cushion follow IMG_9944.jpeg and IMG_9960.jpeg. The right chair is moved north of the hall doorway to preserve circulation.',
    'The little honey-wood table is estimated at 0.70×0.55×0.51 m. The geometric rug and tiny table details are restrained interpretations of partially visible objects.',
  ]};
}
