/* IMG_0359.jpeg shows a broad green wheelbarrow used as a geranium planter,
 * with worn white handles/frame, a single dark wheel and visible garden soil.
 * The concealed frame, dimensions and flower distribution are estimates.
 * Local -Z is the wheel; +Z is the handles. All dimensions below are metres.
 */
import {createFurnishingKit} from './furnishing-kit.js';

const sourcePhoto='IMG_0359.jpeg';
const eras=[1981];
const tau=Math.PI*2;

export function buildWheelbarrowPlanter(THREE,plan={},options={}){
  const {
    x=0,z=0,yaw=0,floorY=plan.yardHeight??plan.floorY??.15,scale=1,
    id='wheelbarrow-geranium-planter',roomId='yard',
  }=options;
  if(![x,z,yaw,floorY,scale].every(Number.isFinite)||scale<=0)throw new Error('Wheelbarrow placement and positive scale must be finite.');
  const kit=createFurnishingKit(THREE,{floorY},'Photographed green wheelbarrow planter');
  const green=kit.material('Wheelbarrow worn green painted steel tray',0x4d8654,{roughness:.71,metalness:.14,wood:false});
  const greenEdge=kit.material('Wheelbarrow green rolled edge and handle wear',0x6c9c70,{roughness:.74,metalness:.08,wood:false});
  const white=kit.material('Wheelbarrow aged white painted frame',0xd8ddd1,{roughness:.79,metalness:.08,wood:false});
  const dark=kit.material('Wheelbarrow dark rubber tyre and end grips',0x252b26,{roughness:.94,wood:false});
  const iron=kit.material('Wheelbarrow weathered axle bolts and wheel hub',0x686c61,{roughness:.74,metalness:.55,wood:false});
  const soil=kit.material('Wheelbarrow exposed dark garden soil',0x40382b,{roughness:1,wood:false});
  const soilLight=kit.material('Wheelbarrow loose earth clods',0x554a37,{roughness:1,wood:false});
  const stem=kit.material('Wheelbarrow geranium fleshy green stems and veins',0x54773a,{roughness:.95,wood:false});
  const leafMats=[0x345e2b,0x457832,0x608d40].map((c,i)=>kit.material(`Wheelbarrow geranium scalloped foliage ${i}`,c,{roughness:.98,side:THREE.DoubleSide,wood:false}));
  const petalMats=[0xececdf,0xe7d8d6].map((c,i)=>kit.material(`Wheelbarrow pale geranium petals ${i}`,c,{roughness:.88,side:THREE.DoubleSide,wood:false}));
  const pollen=kit.material('Wheelbarrow small cream geranium flower centres',0xc7bc86,{roughness:.96,wood:false});
  const barrow=kit.item({
    id,name:'Green and white wheelbarrow filled with geraniums',roomId,x,z,yaw,
    width:.94*scale,depth:1.84*scale,height:1.30*scale,bottom:0,
    eras,category:'garden',symbol:'planter',collide:false,sourcePhoto,sourcePhotos:[sourcePhoto],
    dimensionsEstimated:true,ownership:'own-property',
    wheelDirection:'local -Z',handleDirection:'local +Z',groundSurfaceWorldY:floorY,
    notes:'The 1981 photograph shows a shallow green wheelbarrow tray filled with earth and geraniums, white painted handles/frame with green wear, and a single dark wheel. The supporting frame, exact size, planting distribution and placement are inferred. No collision or interaction is added.',
  });
  barrow.scale.setScalar(scale);
  let seed=3591981;
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  const V=p=>new THREE.Vector3(...p);
  function rod(name,a,b,r,mat,rEnd=r,segments=6){
    const av=V(a),bv=V(b),d=bv.clone().sub(av),m=kit.mesh(barrow,name,new THREE.CylinderGeometry(rEnd,r,d.length(),segments),mat);
    m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
  }
  function beam(name,a,b,w,d,mat){
    const av=V(a),bv=V(b),delta=bv.clone().sub(av),m=kit.box(barrow,name,w,delta.length(),d,0,0,0,mat);
    m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  }
  function round(name,pos,radii,mat,detail=0){
    const m=kit.mesh(barrow,name,new THREE.IcosahedronGeometry(1,detail),mat,...pos);m.scale.set(...radii);return m;
  }
  function surface(name,positions,indices,mat){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return kit.mesh(barrow,name,g,mat);
  }
  function perimeter(rx,rz,y,centerZ=-.10,raiseFront=0,segments=48){
    return Array.from({length:segments},(_,i)=>{
      const a=i*tau/segments,c=Math.cos(a),s=Math.sin(a);
      return [rx*Math.sign(c)*Math.pow(Math.abs(c),.62),y+raiseFront*(1-s)/2,centerZ+rz*Math.sign(s)*Math.pow(Math.abs(s),.62)];
    });
  }

  // A genuinely open, tapered pressed-steel tray with an inward lip and
  // closed bottom. Its rolled rim remains visible above the earth.
  const trayRings=[perimeter(.254,.315,.425),perimeter(.268,.334,.446),perimeter(.388,.486,.677,-.10,.024),perimeter(.380,.478,.675,-.10,.024),perimeter(.250,.310,.439)];
  const trayPoints=trayRings.flat(),trayIndices=[],n=48;
  for(let j=0;j<trayRings.length-1;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;trayIndices.push(a,d,b,b,d,c);
  }
  for(const [ring,y,reverse] of [[0,.425,true],[4,.439,false]]){
    const center=trayPoints.length;trayPoints.push([0,y,-.10]);
    for(let i=0;i<n;i++){const a=ring*n+i,b=ring*n+(i+1)%n;trayIndices.push(...(reverse?[center,a,b]:[center,b,a]));}
  }
  surface('Shallow open green steel wheelbarrow tray',trayPoints.flat(),trayIndices,green);
  const lipPath=new THREE.CatmullRomCurve3(perimeter(.386,.484,.679,-.10,.024).map(V),true,'centripetal');
  kit.mesh(barrow,'Continuous softly rolled green tray rim',new THREE.TubeGeometry(lipPath,96,.010,6,true),greenEdge);

  // Paired rectangular white runners continue into the handles, with small
  // green worn sections near the ends as visible in the old photograph.
  for(const side of [-1,1]){
    const p=[[-.195*side,.231,-.605],[-.225*side,.445,-.205],[-.285*side,.552,.275],[-.337*side,.655,.715],[-.354*side,.692,.895]];
    for(let j=0;j<p.length-1;j++)beam('White painted wheelbarrow frame and handle',p[j],p[j+1],.040,.047,white);
    beam('Worn green paint on rear handle grip',[-.342*side,.666,.767],[-.354*side,.692,.895],.042,.050,greenEdge);
    beam('Small dark end of handle grip',[-.353*side,.689,.883],[-.355*side,.694,.906],.043,.051,green);
    // Each continuous support has a flat foot resting on the same ground
    // plane as the tyre; two diagonal stays keep the tray visibly supported.
    beam('White wheelbarrow supporting leg',[-.272*side,.475,.175],[-.316*side,.022,.355],.030,.036,white);
    beam('Low white wheelbarrow resting foot',[-.316*side,.018,.355],[-.316*side,.018,.205],.035,.036,white);
    beam('White diagonal wheelbarrow leg stay',[-.316*side,.060,.335],[-.221*side,.421,-.200],.024,.027,white);
    beam('Green wear on lower support',[-.316*side,.027,.342],[-.316*side,.027,.276],.037,.018,green);
    rod('White tray-to-frame front support',[-.215*side,.328,-.444],[-.310*side,.527,-.400],.014,white,.014,8);
    for(const zz of [-.285,.165])round('Round exposed tray fixing bolt',[-.352*side,.591,zz],[.008,.008,.005],iron);
  }
  beam('White transverse tray support',[-.279,.474,.080],[.279,.474,.080],.035,.040,white);
  rod('Single wheel exposed steel axle',[-.242,.215,-.605],[.242,.215,-.605],.016,iron,.016,10);

  // One real wheel, with a rubber torus, recessed solid steel rim and an
  // exposed hub on both faces. Its lowest tyre vertices meet local Y=0.
  const tyre=kit.mesh(barrow,'Single dark rubber wheel',new THREE.TorusGeometry(.175,.040,10,48),dark,0,.215,-.605);
  tyre.rotation.y=Math.PI/2;tyre.scale.z=1.27;
  const disk=kit.cylinder(barrow,'Recessed weathered green wheel rim',.145,.145,.071,0,.215,-.605,green,32);disk.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
    const hub=kit.cylinder(barrow,'Round metal wheel hub',.042,.046,.010,side*.041,.215,-.605,iron,20);hub.rotation.z=Math.PI/2;
    for(let k=0;k<6;k++){
      const a=k*tau/6,p=[side*.037,.215+Math.cos(a)*.094,-.605+Math.sin(a)*.094];
      const relief=kit.cylinder(barrow,'Dark shallow relief in wheel rim',.016,.016,.001,...p,dark,8);relief.rotation.z=Math.PI/2;
    }
  }

  // The soil is a slightly uneven surface, rather than a rectangular lid.
  const earth=[[0,.651,-.10]],earthIndices=[];
  for(let j=1;j<=3;j++)for(const p of perimeter(.366*j/3,.453*j/3,.649)){
    p[1]+=(random()-.5)*.015+(j===1?.012:0);earth.push(p);
  }
  for(let i=0;i<n;i++)earthIndices.push(0,1+(i+1)%n,1+i);
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const a=1+j*n+i,b=1+j*n+(i+1)%n,c=b+n,d=a+n;earthIndices.push(a,b,c,a,c,d);
  }
  surface('Visible uneven dark soil inside wheelbarrow',earth.flat(),earthIndices,soil);
  for(let i=0;i<46;i++){
    const a=random()*tau,r=Math.sqrt(random())*.91,xx=Math.cos(a)*r*.340,zz=-.10+Math.sin(a)*r*.420;
    const s=.011+random()*.021;
    const clod=round('Small irregular clod of garden soil',[xx,.650+random()*.007,zz],[s,s*.45,s*.79],i%3===0?soilLight:soil);
    clod.rotation.y=random()*tau;
  }

  // Geranium leaves are broad, shallow-cupped seven-lobed fans. The double
  // sided, curved leaf surfaces and short petioles leave gaps in the mound.
  function leaf(pos,radius,angle,tilt,matIndex){
    const points=[[0,.16,0]],indices=[];
    for(let i=0;i<28;i++){
      const a=i*tau/28,r=.88+.12*Math.cos(a*7);
      points.push([Math.cos(a)*r,.035*Math.cos(a*2)-.045,Math.sin(a)*r]);
    }
    for(let i=0;i<28;i++)indices.push(0,1+(i+1)%28,1+i);
    const m=surface('Rounded scalloped geranium leaf',points.flat(),indices,leafMats[matIndex%leafMats.length]);
    m.position.set(...pos);m.scale.set(radius,radius,radius);m.rotation.set(tilt,angle,Math.sin(angle)*.30);
    // Three short central ridges are separate tiny geometry, shared in the
    // stem batch. They help the foliage read as veined leaves at close range.
    m.updateMatrix();
    for(const a of [0,2.2,4.2]){
      const a0=new THREE.Vector3(0,.165,0).applyMatrix4(m.matrix),a1=new THREE.Vector3(Math.cos(a)*.72,.005,Math.sin(a)*.72).applyMatrix4(m.matrix);
      rod('Fine geranium leaf vein',a0.toArray(),a1.toArray(),.0008,stem,.00035,3);
    }
  }
  const plants=[
    [-.22,-.32,.36],[-.025,-.31,.43],[.195,-.29,.31],
    [-.230,-.075,.34],[.005,-.065,.44],[.230,-.060,.32],
    [-.185,.190,.30],[.080,.205,.34],
  ];
  let leafCount=0;
  for(let j=0;j<plants.length;j++){
    const [px,pz,h]=plants[j];
    for(let shoot=0;shoot<3;shoot++){
      const a=j*.84+shoot*tau/3,b=[px,.650,pz],top=[px+Math.cos(a)*.058,.660+h*(.83+shoot*.065),pz+Math.sin(a)*.058];
      rod('Thick green geranium shoot',b,top,.008,stem,.004,6);
      for(let k=0;k<4;k++){
        const t=.27+k*.205,aa=a+k*2.3999,reach=.040+k*.017;
        const attach=[b[0]+(top[0]-b[0])*t,b[1]+(top[1]-b[1])*t,b[2]+(top[2]-b[2])*t];
        const center=[attach[0]+Math.cos(aa)*reach,attach[1]+.012,attach[2]+Math.sin(aa)*reach];
        rod('Short geranium leaf petiole',attach,center,.003,stem,.002,5);
        leaf(center,.054+random()*.027,aa,(random()-.5)*.50,j+k+shoot);leafCount++;
      }
    }
  }
  // A few low outward leaves spill just above the lip without hiding the
  // green tray, its soil or the white frame underneath.
  for(let i=0;i<16;i++){
    const a=i*tau/16,base=[Math.cos(a)*.275,.654,-.10+Math.sin(a)*.330],pos=[Math.cos(a)*.357,.720,-.10+Math.sin(a)*.432];
    rod('Low geranium stem over soil',base,pos,.004,stem,.0025,5);
    leaf(pos,.063+random()*.014,a,Math.sin(a)*.35,i);leafCount++;
  }

  // Small five-petalled flowers form the rounded umbels seen above and
  // beside the leaves. Their cream and faintly blush petals remain separate
  // curved surfaces, not coloured balls or camera-facing pictures.
  function floret(center,normal,radius,tint){
    const orientation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),V(normal).normalize());
    const positions=[],indices=[];
    for(let petal=0;petal<5;petal++){
      const a=petal*tau/5,side=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),across=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));
      const shape=[[.10,0,.04],[.54,-.34,.14],[1,-.24,.21],[1.10,0,.24],[1,.24,.21],[.54,.34,.14]];
      const offset=positions.length/3;
      for(const [along,w,up] of shape){const p=side.clone().multiplyScalar(along*radius).addScaledVector(across,w*radius);p.y=up*radius;p.applyQuaternion(orientation).add(V(center));positions.push(...p.toArray());}
      for(let k=1;k<shape.length-1;k++)indices.push(offset,offset+k+1,offset+k);
    }
    surface('Five soft pale geranium flower petals',positions,indices,petalMats[tint]);
    round('Tiny cream centre of geranium flower',center,[.003,.003,.003],pollen);
  }
  const flowers=[
    [-.270,1.075,-.270,.055],[-.065,1.187,-.280,.058],[.165,1.085,-.285,.048],
    [-.260,1.040,-.035,.052],[.020,1.205,-.025,.058],[.205,1.055,-.015,.052],
    [-.225,.925,.215,.048],[.075,1.060,.220,.053],[-.350,.900,-.385,.042],
  ];
  let flowerCount=0;
  for(let j=0;j<flowers.length;j++){
    const [fx,fy,fz,r]=flowers[j],stemBase=[fx*.68,.671,-.10+(fz+.10)*.68],branch=[fx,fy-.04,fz];
    rod('Upright geranium flower stalk',stemBase,branch,.005,stem,.0025,6);
    for(let k=0;k<9;k++){
      const a=k*2.39996+j*.4,dist=k===0?0:Math.sqrt(k/8)*r;
      const center=[fx+Math.cos(a)*dist,fy+Math.sqrt(Math.max(0,r*r-dist*dist))*.55,fz+Math.sin(a)*dist];
      rod('Fine branch of clustered geranium flowers',branch,center,.0017,stem,.0008,4);
      floret(center,[Math.cos(a)*dist/r*.55,1,Math.sin(a)*dist/r*.55],.013+random()*.0035,j===3||j===6?1:0);flowerCount++;
    }
  }

  // Capture accurate local vertices before kit.finish bakes the placement.
  barrow.updateMatrixWorld(true);
  const inverse=barrow.matrixWorld.clone().invert(),localBounds=new THREE.Box3();
  const point=new THREE.Vector3();let sourceVertices=0;
  barrow.traverse(m=>{if(!m.isMesh)return;const a=m.geometry.attributes.position,transform=inverse.clone().multiply(m.matrixWorld);for(let i=0;i<a.count;i++){point.fromBufferAttribute(a,i).applyMatrix4(transform);localBounds.expandByPoint(point);sourceVertices++;}});
  const result=kit.finish(),bounds=new THREE.Box3().setFromObject(result.group,true);
  let triangles=0,vertices=0,batches=0;
  result.group.traverse(m=>{if(!m.isMesh)return;batches++;const count=m.geometry.attributes.position.count;vertices+=count;triangles+=(m.geometry.index?.count??count)/3;});
  result.items[0].geometryBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
  const metadata={
    id,sourcePhoto,eras:[...eras],dimensionsEstimated:true,ownership:'own-property',
    x,z,yaw,scale,groundSurfaceWorldY:floorY,
    localBounds:{min:localBounds.min.toArray(),max:localBounds.max.toArray()},
    localDimensions:localBounds.getSize(new THREE.Vector3()).toArray(),
    geometryBounds:result.items[0].geometryBounds,
    wheelDirection:'local -Z',handleDirection:'local +Z',
    soilSurfaceAboveGround:.65*scale,trayRimAboveGround:[.677*scale,.703*scale],
    wheelCount:1,leafCount,flowerClusters:flowers.length,flowerCount,
    sourceVertices,vertices,triangles,batches,
  };
  result.items[0].model=metadata;
  result.group.userData={...result.group.userData,eras:[...eras],ownership:'own-property',sourcePhoto,wheelbarrow:metadata};
  return {...result,metadata};
}
