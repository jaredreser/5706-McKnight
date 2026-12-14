/* Three mature front-yard pines from IMG_0354.jpeg. The photograph establishes
 * exposed trunks, irregular lateral limbs and high, open needle crowns.
 * Positions, complete heights and unseen crown branches remain estimates.
 * This module owns its random stream and changes only visibility by era.
 */
import {landscapeEra} from './landscape-growth.js';

const defaultTrees=[
  {id:'front-pine-west-1981',x:3.25,z:4.75,height:11,crownRadius:2.30,trunkRadius:.17,variation:0},
  {id:'front-pine-center-1981',x:6.10,z:5.90,height:12.8,crownRadius:2.60,trunkRadius:.28,variation:1},
  {id:'front-pine-east-1981',x:7.25,z:3.70,height:11.7,crownRadius:1.80,trunkRadius:.16,variation:2},
];

function seedFor(text){let seed=57061981;for(let i=0;i<text.length;i++)seed=(Math.imul(seed,31)+text.charCodeAt(i))>>>0;return seed;}

export function buildFrontPines1981(THREE,{trees=defaultTrees,floorY=.15,bark=null,foliage=null}={}){
  if(!Number.isFinite(floorY)||!Array.isArray(trees))throw new Error('Front pines require a finite ground height and tree array.');
  const group=new THREE.Group();group.name='front-pines-1981';group.visible=false;
  group.userData={eras:[1981],ownership:'own-property',sourcePhoto:'IMG_0354.jpeg',dimensionsEstimated:true};
  const barkMat=bark?.clone()??new THREE.MeshStandardMaterial();
  barkMat.name='1981 front pines rough gray-brown bark';barkMat.color.setHex(barkMat.map?0xb0a996:0x80796a);barkMat.roughness=1;barkMat.vertexColors=true;
  const crownMat=foliage?.clone()??new THREE.MeshStandardMaterial();
  crownMat.name='1981 front pines open green needle tuft cores';crownMat.color.setHex(0x4f6b3f);crownMat.roughness=1;
  const needleMat=crownMat.clone();needleMat.name='1981 front pines fine green needle sprays';needleMat.color.setHex(0x6b8550);needleMat.side=THREE.DoubleSide;
  const treeGroups=[],records=[];

  // A small rough tuft supplies depth, while narrow, genuinely separated
  // needles break its edges. Neither geometry is a cone or a solid crown.
  const tuftGeometry=new THREE.IcosahedronGeometry(1,1),tp=tuftGeometry.attributes.position;
  for(let i=0;i<tp.count;i++){
    const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),r=.85+.15*Math.sin(x*13+y*17-z*19)*Math.cos(x*23+z*11);
    tp.setXYZ(i,x*r,y*r,z*r);
  }
  tuftGeometry.computeVertexNormals();tuftGeometry.computeBoundingBox();tuftGeometry.computeBoundingSphere();
  const needles=[];
  for(let i=0;i<14;i++){
    const a=i*2.399963,r=.16+(i%5)*.023,up=.035+(i%4)*.028,w=.0038+(i%3)*.0012,c=Math.cos(a),s=Math.sin(a);
    // Fine triangular blades are less than 12 mm wide before instance scale.
    needles.push(-s*w,0,c*w,c*r,up,s*r,s*w,0,-c*w);
  }
  const needleGeometry=new THREE.BufferGeometry();needleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(needles,3));needleGeometry.computeVertexNormals();
  needleGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(needles.length/3*2),2));
  needleGeometry.computeBoundingBox();needleGeometry.computeBoundingSphere();

  function merge(parts,parent,name){
    const positions=[],normals=[],colors=[],uvs=[];
    for(const source of parts){
      const g=source.index?source.toNonIndexed():source,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,uv=g.attributes.uv;
      for(let i=0;i<p.count;i++){
        positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));
        colors.push(c?.getX(i)??1,c?.getY(i)??1,c?.getZ(i)??1);uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);
      }
      if(g!==source)g.dispose();source.dispose();
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,barkMat);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }

  function limb(parts,points,r0,r1,segments=7,radial=7,phase=0){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    const frames=curve.computeFrenetFrames(segments,false),positions=[],colors=[],uvs=[],indices=[];
    for(let j=0;j<=segments;j++){
      const t=j/segments,p=curve.getPoint(t),radius=r0*(1-t)+r1*t;
      for(let k=0;k<=radial;k++){
        const a=k*Math.PI*2/radial;
        const ridge=1+.055*Math.sin(a*7+phase)+.035*Math.cos(a*11+t*9+phase);
        const v=p.clone().addScaledVector(frames.normals[j],Math.cos(a)*radius*ridge).addScaledVector(frames.binormals[j],Math.sin(a)*radius*ridge);
        positions.push(v.x,Math.max(0,v.y),v.z);uvs.push(k/radial,t*points.at(-1)[1]*.6);
        const shade=.77+.10*Math.sin(a*7+phase)+.075*Math.sin(t*41+a*9+phase);
        colors.push(shade,shade*1.01,shade*.97);
        if(j<segments&&k<radial){const n=j*(radial+1)+k;indices.push(n,n+1,n+radial+1,n+1,n+radial+2,n+radial+1);}
      }
    }
    const start=positions.length/3;positions.push(...points[0],...points.at(-1));colors.push(.70,.70,.67,.79,.79,.75);uvs.push(.5,0,.5,1);
    for(let k=0;k<radial;k++){indices.push(start,k+1,k);const n=segments*(radial+1)+k;indices.push(start+1,n,n+1);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);geometry.computeVertexNormals();parts.push(geometry);
  }

  function eachVertex(root,visit){
    root.updateWorldMatrix(true,true);
    const instance=new THREE.Matrix4(),world=new THREE.Matrix4(),v=new THREE.Vector3();
    root.traverse(mesh=>{
      if(!mesh.isMesh)return;const p=mesh.geometry.attributes.position;
      for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
        if(mesh.isInstancedMesh){mesh.getMatrixAt(i,instance);world.multiplyMatrices(mesh.matrixWorld,instance);}else world.copy(mesh.matrixWorld);
        for(let j=0;j<p.count;j++)visit(v.fromBufferAttribute(p,j).applyMatrix4(world));
      }
    });
  }
  function bounds(root){const box=new THREE.Box3();eachVertex(root,p=>box.expandByPoint(p));return box;}

  for(const [index,supplied]of trees.entries()){
    const d={...defaultTrees[index%defaultTrees.length],...supplied};
    if(!d.id||![d.x,d.z,d.height,d.crownRadius,d.trunkRadius].every(Number.isFinite)||Math.min(d.height,d.crownRadius,d.trunkRadius)<=0)throw new Error('Invalid 1981 front pine descriptor.');
    const variation=d.variation??index,tree=new THREE.Group();tree.name=d.id;
    tree.userData={id:d.id,vegetationId:d.id,kind:'mature-open-crown-pine',eras:[1981],ownership:'own-property',sourcePhoto:'IMG_0354.jpeg',dimensionsEstimated:true};
    const crown=new THREE.Group();crown.name=d.id+' high asymmetric crown';tree.add(crown);
    const trunkParts=[],branchParts=[],tufts=[],sprays=[];
    let seed=d.seed??seedFor(d.id);const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const height=d.height,rad=d.crownRadius,lean=[[.18,-.12],[.42,.10],[-.17,.16]][((variation%3)+3)%3];
    const stem=t=>[lean[0]*(.20*t+.80*t*t)+Math.sin(t*6+variation)*.035*t,height*t,lean[1]*t*t];
    const stemPoints=[0,.16,.34,.55,.74,.93].map(stem);
    limb(trunkParts,stemPoints,d.trunkRadius*1.13,d.trunkRadius*.14,22,18,variation*.83);
    // Low root flares are shallow and remain above the yard's exact Y plane.
    for(let i=0;i<5;i++){
      const a=i*2.39996+variation*.6,r=d.trunkRadius*(1.65+random()*.55);
      limb(trunkParts,[[Math.cos(a)*d.trunkRadius*.30,.14,Math.sin(a)*d.trunkRadius*.30],
        [Math.cos(a)*r*.72,.045,Math.sin(a)*r*.72],[Math.cos(a)*r,.008,Math.sin(a)*r]],d.trunkRadius*.33,.009,5,6,a);
    }
    // A few short old limbs keep the lower crown open and visibly uneven.
    for(let i=0;i<3;i++){
      const t=.29+i*.060+(variation%2)*.012,a=i*2.24+variation*.71,start=stem(t),reach=rad*(.19+i*.055);
      limb(trunkParts,[start,[start[0]+Math.cos(a)*reach*.65,start[1]-.08,start[2]+Math.sin(a)*reach*.65],
        [start[0]+Math.cos(a)*reach,start[1]+.07,start[2]+Math.sin(a)*reach]],d.trunkRadius*.25,.015,5,6,a);
    }
    function tuft(point,angle,scale=1){
      const size=(.24+random()*.13)*scale;
      tufts.push({point,angle,scale:[size*(1.05+random()*.40),size*(.54+random()*.22),size*(.95+random()*.30)],tone:.79+random()*.20});
      for(let i=0;i<7;i++){
        const a=angle+i*2.39996,r=size*(.45+random()*.65),s=.72+random()*.55;
        sprays.push({point:[point[0]+Math.cos(a)*r,point[1]+(random()-.38)*size,point[2]+Math.sin(a)*r],angle:a,scale:s,tone:.79+random()*.20,tilt:(random()-.5)*1.5});
      }
    }
    for(let i=0;i<16;i++){
      const t=.43+i*.028+(random()-.5)*.014,start=stem(t),a=i*2.39996+variation*.69+(random()-.5)*.36;
      // Radius does not taper to a conical point: several upper limbs remain
      // broad, with different reaches and genuine gaps between branch ends.
      const reach=rad*(.56+random()*.31)*(i>12?.83:1),dx=Math.cos(a),dz=Math.sin(a);
      const mid=[start[0]+dx*reach*.48,start[1]-.10-random()*.13,start[2]+dz*reach*.48];
      const end=[start[0]+dx*reach,start[1]+.30+random()*.34,start[2]+dz*reach];
      limb(branchParts,[start,mid,end],d.trunkRadius*(.29-t*.16),.008,7,7,a);
      for(const side of [-1,1]){
        const aa=a+side*(.23+random()*.17),length=reach*(.79+random()*.22);
        const tip=[start[0]+Math.cos(aa)*length,end[1]+(random()-.40)*.34,start[2]+Math.sin(aa)*length];
        limb(branchParts,[mid,[tip[0]*.87+mid[0]*.13,tip[1]-.11,tip[2]*.87+mid[2]*.13],tip],.022,.0045,4,5,aa);
        tuft(tip,aa,.85+random()*.27);
      }
    }
    // A loose offset upper spray closes the silhouette without a sharp apex.
    for(let i=0;i<6;i++){
      const a=i*2.39996+variation*.51,r=rad*(.14+random()*.21),base=stem(.85);
      const tip=[lean[0]+Math.cos(a)*r,height*(.905+random()*.055),lean[1]+Math.sin(a)*r];
      limb(branchParts,[base,[tip[0]*.76,height*.90,tip[2]*.76],tip],.028,.0045,5,5,a);
      tuft(tip,a,.92);
    }
    const trunkMesh=merge(trunkParts,tree,d.id+' exposed rough trunk, root flare and old limbs');
    const branchMesh=merge(branchParts,crown,d.id+' asymmetric lateral branches and fine twigs');
    function instanceMesh(name,geometry,material,entries,isNeedle){
      const mesh=new THREE.InstancedMesh(geometry,material,entries.length),dummy=new THREE.Object3D(),tint=new THREE.Color();
      entries.forEach((entry,i)=>{
        dummy.position.set(...entry.point);dummy.rotation.set(isNeedle?entry.tilt:(i%4)*.10,entry.angle,isNeedle?Math.sin(i)*.5:(i%3-.8)*.17);
        if(isNeedle)dummy.scale.setScalar(entry.scale);else dummy.scale.set(...entry.scale);
        dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);tint.setRGB(entry.tone,Math.min(1,entry.tone+.06),entry.tone*.91);mesh.setColorAt(i,tint);
      });
      mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();crown.add(mesh);return mesh;
    }
    const cores=instanceMesh(d.id+' separated green needle tufts',tuftGeometry,crownMat,tufts,false);
    const fine=instanceMesh(d.id+' airy long green needle sprays',needleGeometry,needleMat,sprays,true);
    // Keep every crown, including individual needle tips, within its requested
    // radius from the fixed root. Exposed trunk thickness is not rescaled.
    let maxRadius=0;eachVertex(crown,p=>{maxRadius=Math.max(maxRadius,Math.hypot(p.x,p.z));});
    const crownScale=rad/maxRadius;crown.scale.set(crownScale,1,crownScale);
    const unscaled=bounds(tree),heightScale=height/(unscaled.max.y-unscaled.min.y);
    tree.scale.y=heightScale;tree.position.set(d.x,floorY-unscaled.min.y*heightScale,d.z);group.add(tree);treeGroups.push(tree);
    for(const mesh of [trunkMesh,branchMesh,cores,fine])mesh.userData={vegetationId:d.id,eras:[1981],ownership:'own-property',sourcePhoto:'IMG_0354.jpeg'};
    const actual=bounds(tree),size=actual.getSize(new THREE.Vector3()),crownBounds=bounds(crown);
    const triangleCount=[trunkMesh,branchMesh,cores,fine].reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1),0);
    const record={id:d.id,anchor:[d.x,floorY,d.z],x:d.x,z:d.z,kind:'mature-open-crown-pine',ownership:'own-property',eras:[1981],active:false,
      height:size.y,width:size.x,depth:size.z,requestedHeight:height,crownRadius:rad,trunkRadius:d.trunkRadius,
      geometryBounds:{min:actual.min.toArray(),max:actual.max.toArray()},crownBounds:{min:crownBounds.min.toArray(),max:crownBounds.max.toArray()},
      crownScale,heightScale,tuftCount:tufts.length,needleSprayCount:sprays.length,triangles:triangleCount,batches:4,
      sourcePhoto:'IMG_0354.jpeg',dimensionsEstimated:true,variation,seed:d.seed??seedFor(d.id)};
    tree.userData.metadata=record;records.push(record);
  }
  const metadata={era:1987,eras:[1981],visible:false,treeCount:records.length,trees:records,colliderCount:0,
    sourcePhoto:'IMG_0354.jpeg',dimensionsEstimated:true,ownership:'own-property',
    triangles:records.reduce((sum,t)=>sum+t.triangles,0),batches:treeGroups.length*4,
    interpretation:'Three mature pines on the family front lawn in 1981. Exposed gray-brown trunks, uneven lateral branches and high open green crowns follow the supplied photograph. Pine species, measurements and cropped upper branches are not established.'};
  group.userData.metadata=metadata;
  let era=1987;
  function setEra(value){
    era=landscapeEra(value);const active=era===1981;group.visible=active;
    for(let i=0;i<treeGroups.length;i++){treeGroups[i].visible=active;records[i].active=active;}
    metadata.era=era;metadata.visible=active;group.userData.currentYear=era;return era;
  }
  setEra(1987);
  return {group,treeGroups,colliders:[],metadata,setEra,getEra:()=>era};
}
