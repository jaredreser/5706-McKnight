/* Procedural, photo-informed planting. Positions and dimensions are metres.
 * These are modeled interpretations, never photo cutouts or surveyed trees.
 */
export const LANDSCAPE_ERAS=[1981,1987,2026];

export function landscapeEra(value){
  const year=Number(value);
  if(!LANDSCAPE_ERAS.includes(year))throw new Error('Choose the 1981 or 1987 planting era, or 2026.');
  return year;
}

// Furnishing batches have already baked their world coordinates. Moving their
// local origin once permits growth around a fixed root without making new
// geometry, materials or colliders whenever the year changes.
export function anchoredBatchGrowth(THREE,model,id,anchor,colliders,scales){
  const item=model.items.find(record=>record.id===id);
  if(!item)throw new Error(`Missing vegetation item ${id}`);
  const meshes=[];model.group.traverse(mesh=>{if(mesh.isMesh&&mesh.userData.furnishingIds?.includes(id))meshes.push(mesh);});
  if(!meshes.length||meshes.some(mesh=>mesh.userData.furnishingIds.length!==1))throw new Error(`Vegetation ${id} must have dedicated batches`);
  // Keep the kit's existing flat batch layout for picking, part inspection and
  // era visibility. Each dedicated mesh uses the same anchored local origin.
  for(const mesh of meshes){mesh.geometry.translate(-anchor[0],-anchor[1],-anchor[2]);mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();mesh.position.set(...anchor);}
  const sourceBounds={min:[...item.geometryBounds.min],max:[...item.geometryBounds.max]};
  const solids=colliders.filter(collider=>collider.itemId===id).map(collider=>({collider,base:{...collider}}));
  const base={width:item.width,depth:item.depth,height:item.height};
  const metadata={id,anchor:[...anchor],kind:item.symbol,scales,era:1987,dimensions:{},geometryBounds:item.geometryBounds};
  function setEra(value){
    const era=landscapeEra(value),scale=scales[era];
    if(!scale)throw new Error(`Missing ${era} growth scale for ${id}`);
    const [sx,sy,sz]=scale;
    for(const mesh of meshes){mesh.scale.set(sx,sy,sz);mesh.updateMatrixWorld(true);}
    const transform=point=>point.map((value,i)=>anchor[i]+(value-anchor[i])*scale[i]);
    item.geometryBounds={min:transform(sourceBounds.min),max:transform(sourceBounds.max)};
    const {min,max}=item.geometryBounds;
    item.footprint=[[min[0],min[2]],[max[0],min[2]],[max[0],max[2]],[min[0],max[2]]];
    item.width=base.width*sx;item.depth=base.depth*sz;item.height=base.height*sy;
    if(item.metadata){item.metadata.bounds=item.geometryBounds;item.metadata.footprint=item.footprint;}
    for(const {collider,base:c}of solids){
      collider.minX=anchor[0]+(c.minX-anchor[0])*sx;collider.maxX=anchor[0]+(c.maxX-anchor[0])*sx;
      collider.minY=anchor[1]+(c.minY-anchor[1])*sy;collider.maxY=anchor[1]+(c.maxY-anchor[1])*sy;
      collider.minZ=anchor[2]+(c.minZ-anchor[2])*sz;collider.maxZ=anchor[2]+(c.maxZ-anchor[2])*sz;
    }
    Object.assign(metadata,{era,scale:[...scale],dimensions:{width:max[0]-min[0],height:max[1]-min[1],depth:max[2]-min[2]},geometryBounds:item.geometryBounds});
    return era;
  }
  return {meshes,setEra,metadata};
}

export function buildFutureFrontPlanting(THREE,{oakX,oakZ,floorY,palmX=4.25,palmZ=5.10,bark,foliage,soil}){
  const group=new THREE.Group();group.name='Photo-informed 2026 front planting';group.visible=false;
  const oak=new THREE.Group();oak.name='Mature front oak at original sapling anchor';oak.position.set(oakX,floorY,oakZ);group.add(oak);
  const barkMat=bark.clone();barkMat.name='Mature front oak rough gray brown bark';barkMat.color.setHex(0x625e50);barkMat.roughness=1;
  const leaves=foliage.clone();leaves.name='Mature front oak deep green leaves';leaves.color.setHex(0x415a35);leaves.side=THREE.DoubleSide;leaves.roughness=1;
  const palmMat=leaves.clone();palmMat.name='Front palm-like plant green fronds';palmMat.color.setHex(0x516b37);
  const deadPalm=palmMat.clone();deadPalm.name='Front palm-like plant old brown fronds';deadPalm.color.setHex(0x75684d);
  let seed=57062026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const woodParts=[],palmGreen=[],palmBrown=[];
  function merge(parts,material,name,parent){
    const positions=[],normals=[],uvs=[];
    for(const part of parts){const g=part.index?part.toNonIndexed():part;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);const uv=g.attributes.uv;for(let i=0;i<g.attributes.position.count;i++)uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);if(g!==part)g.dispose();part.dispose();}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function limb(points,startRadius,endRadius,segments=10,radial=12){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),frames=curve.computeFrenetFrames(segments,false),positions=[],uv=[],indices=[];
    for(let j=0;j<=segments;j++){
      const t=j/segments,p=curve.getPoint(t),radius=startRadius*(1-t)+endRadius*t;
      for(let k=0;k<=radial;k++){
        const a=k*Math.PI*2/radial,r=radius*(1+.045*Math.sin(a*7+t*12)+.025*Math.sin(a*13-t*5));
        const v=p.clone().addScaledVector(frames.normals[j],Math.cos(a)*r).addScaledVector(frames.binormals[j],Math.sin(a)*r);
        positions.push(v.x,v.y,v.z);uv.push(k/radial,t*3);
        if(j<segments&&k<radial){const n=j*(radial+1)+k;indices.push(n,n+1,n+radial+1,n+1,n+radial+2,n+radial+1);}
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();woodParts.push(g);
  }
  // The photographed tree splits above a substantial flared base. Its mature
  // spreading limbs are a new life stage of this same anchored oak.
  limb([[0,.015,0],[.03,.7,0],[-.04,2.1,.04],[.18,3.4,.11]],.59,.36,16,32);
  for(let i=0;i<9;i++){const a=i*2.39996;limb([[.05,.40,.02],[Math.cos(a)*.70,.12,Math.sin(a)*.70],[Math.cos(a)*(1.12+random()*.38),.035,Math.sin(a)*(1.12+random()*.38)]],.20,.018,6,9);}
  limb([[.02,1.8,0],[-.65,3.8,-.24],[-1.45,6.1,-.3],[-2.4,8.35,-.4]],.35,.095,13,18);
  limb([[.13,2.2,.04],[.92,3.9,.17],[2.3,5.65,.08],[3.9,7.1,.6]],.32,.08,13,17);
  limb([[.12,3.2,.07],[.28,5.1,-.40],[-.36,7.3,-.54],[.12,9.2,-.3]],.27,.055,12,16);
  for(let i=0;i<10;i++){
    const a=i*2.39996+.18,reach=5.0+random()*2.3,tipY=7.0+random()*2.6;
    const start=[i%2?-.6:.65,3.2+(i%3)*.68,-.1];
    const mid=[Math.cos(a)*reach*.45,4.5+(i%4)*.45,Math.sin(a)*reach*.46];
    const tip=[Math.cos(a)*reach,tipY,Math.sin(a)*reach];
    limb([start,mid,[tip[0]*.77,tipY-.65,tip[2]*.85],tip],.21-i*.009,.028,11,10);
    for(const side of [-1,1]){const aa=a+side*.32;limb([mid,[Math.cos(aa)*reach*.8,tipY-.2,Math.sin(aa)*reach*.8],[Math.cos(aa)*reach*1.1,tipY+.8,Math.sin(aa)*reach*1.1]],.077,.012,7,7);}
  }
  merge(woodParts,barkMat,'Mature oak forked trunk, spreading boughs and root flare',oak);
  const clusterGeometry=new THREE.IcosahedronGeometry(1,2),p=clusterGeometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=.88+.12*Math.sin(x*19+y*17+z*27)*Math.cos(z*31-x*23);p.setXYZ(i,x*r,y*r,z*r);}clusterGeometry.computeVertexNormals();
  const crowns=new THREE.InstancedMesh(clusterGeometry,leaves,108),dummy=new THREE.Object3D(),tint=new THREE.Color();
  for(let i=0;i<108;i++){
    const a=i*2.39996,r=Math.sqrt((i+.5)/108)*6.95,y=8.05+Math.sqrt(Math.max(0,1-r*r/56))*(1.2+random()*.7)+(random()-.5)*.9;
    dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.90);dummy.rotation.set(random()*.7,a,random()*.4);dummy.scale.set(1.10+random()*.58,.78+random()*.38,1.05+random()*.48);dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);tint.setRGB(.72+random()*.26,.80+random()*.20,.66+random()*.24);crowns.setColorAt(i,tint);
  }
  crowns.name='Mature oak irregular broad crown clusters';crowns.castShadow=true;crowns.receiveShadow=true;oak.add(crowns);crowns.computeBoundingBox();crowns.computeBoundingSphere();
  const sprayPositions=[];
  for(let j=0;j<9;j++){const a=j*2.39996,c=Math.cos(a),s=Math.sin(a),h=(j%3)*.10;for(const [r,y,w]of [[0,h,0],[.20,h+.055,.045],[.44,h+.015,0],[0,h,0],[.44,h+.015,0],[.20,h-.045,-.045]])sprayPositions.push(c*r-s*w,y,s*r+c*w);}
  const sprayGeometry=new THREE.BufferGeometry();sprayGeometry.setAttribute('position',new THREE.Float32BufferAttribute(sprayPositions,3));sprayGeometry.computeVertexNormals();
  const sprays=new THREE.InstancedMesh(sprayGeometry,leaves,330);
  for(let i=0;i<330;i++){const a=i*2.39996,r=4.3+random()*3.5,y=7.1+random()*3.1;dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.90);dummy.rotation.set((random()-.5)*1.9,a,(random()-.5)*1.4);dummy.scale.setScalar(.9+random()*.5);dummy.updateMatrix();sprays.setMatrixAt(i,dummy.matrix);tint.setRGB(.75+random()*.28,.85+random()*.19,.66+random()*.22);sprays.setColorAt(i,tint);}
  sprays.name='Mature oak fine leaf silhouettes';sprays.castShadow=true;oak.add(sprays);sprays.computeBoundingBox();sprays.computeBoundingSphere();
  const rootSoil=new THREE.Mesh(new THREE.CircleGeometry(1.28,41),soil.clone());rootSoil.name='Bare earth around mature oak root flare';rootSoil.rotation.x=-Math.PI/2;rootSoil.position.y=.008;rootSoil.scale.set(1,.85,1);rootSoil.receiveShadow=true;oak.add(rootSoil);

  const palm=new THREE.Group();palm.name='Low radial palm-like front-yard plant';palm.position.set(palmX,floorY,palmZ);group.add(palm);
  const shortTrunk=new THREE.CylinderGeometry(.21,.34,.40,13,3);shortTrunk.translate(0,.20,0);palmBrown.push(shortTrunk);
  function leaflet(base,tip,width,target){
    const direction=tip.clone().sub(base),side=new THREE.Vector3(-direction.z,0,direction.x).normalize().multiplyScalar(width),mid=base.clone().lerp(tip,.47),crease=mid.clone().add(new THREE.Vector3(0,.018,0)),positions=[];
    const left=mid.clone().add(side),right=mid.clone().sub(side);
    for(const v of [base,left,crease,left,tip,crease,base,crease,right,crease,tip,right])positions.push(...v.toArray());
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();target.push(g);
  }
  for(let i=0;i<27;i++){
    const a=i*2.39996,c=Math.cos(a),s=Math.sin(a),old=i<8,length=old?1.45+random()*.28:1.14+random()*.64,peak=old?.30:.65+random()*.52;
    const points=[[0,.36,0],[c*length*.38,.36+peak,s*length*.38],[c*length*.76,.34+peak*.56,s*length*.76],[c*length,old?.05:.26,s*length]];
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),target=old?palmBrown:palmGreen;
    target.push(new THREE.TubeGeometry(curve,20,old?.009:.011,5,false));
    for(let j=0;j<24;j++){
      const t=.12+j*.033,base=curve.getPoint(t),tangent=curve.getTangent(t),sideVector=new THREE.Vector3(-s,0,c),bladeLength=(.10+Math.sin(t*Math.PI)*.31)*(old?.93:1);
      for(const side of [-1,1]){const tip=base.clone().addScaledVector(sideVector,side*bladeLength).addScaledVector(tangent,.12).add(new THREE.Vector3(0,-.05-t*.07,0));leaflet(base,tip,.018+(1-t)*.009,target);}
    }
  }
  merge(palmGreen,palmMat,'Arching radial green fronds with narrow paired leaflets',palm);
  merge(palmBrown,deadPalm,'Short central stem and drooping older fronds',palm);
  const palmSoil=new THREE.Mesh(new THREE.CircleGeometry(1.64,43),soil.clone());palmSoil.name='Low palm-like planting bed';palmSoil.rotation.x=-Math.PI/2;palmSoil.position.y=.009;palmSoil.scale.set(1,.88,1);palmSoil.receiveShadow=true;palm.add(palmSoil);
  group.updateMatrixWorld(true);
  const size=model=>{const b=new THREE.Box3().setFromObject(model);return{width:b.max.x-b.min.x,height:b.max.y-b.min.y,depth:b.max.z-b.min.z,bounds:{min:b.min.toArray(),max:b.max.toArray()}};};
  const metadata={era:2026,oak:{id:'front-oak',anchor:[oakX,floorY,oakZ],...size(oak),kind:'mature-spreading-oak'},palm:{id:'front-palm-like',anchor:[palmX,floorY,palmZ],...size(palm),kind:'low-radial-palm-like-plant'},sourcePhotos:['IMG_9923(1).webp','IMG_9924(1).webp'],basis:'Photo-supported silhouettes and user-confirmed continuity; dimensions and plant species are inferred.'};
  group.userData.vegetation=metadata;
  const colliders=[{name:'Mature front oak trunk',itemId:'front-oak-2026',type:'tree',minX:oakX-.54,maxX:oakX+.54,minZ:oakZ-.54,maxZ:oakZ+.54,minY:floorY,maxY:floorY+3.4,eras:[2026],enabled:false},{name:'Low palm-like plant central stem',itemId:'front-palm-2026',type:'tree',minX:palmX-.34,maxX:palmX+.34,minZ:palmZ-.34,maxZ:palmZ+.34,minY:floorY,maxY:floorY+.60,eras:[2026],enabled:false}];
  function setEra(value){const active=landscapeEra(value)===2026;group.visible=active;for(const collider of colliders)collider.enabled=active;}
  return{group,oak,palm,colliders,metadata,setEra};
}
