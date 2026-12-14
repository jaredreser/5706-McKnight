/* Original procedural black Labrador, resting on a neighbor's lawn.
 * The relaxed pose and dimensions are modeled interpretations, not a scan.
 */
export function buildSleepingLabrador(THREE,{x,y,z,yaw=-.30,hostLotId}){
  if(![x,y,z,yaw].every(Number.isFinite)||!hostLotId)throw new Error('A sleeping Labrador needs a finite lawn anchor and host lot.');
  const group=new THREE.Group();group.name='Sleeping black Labrador on west neighbor lawn';group.position.set(x,y,z);group.rotation.y=yaw;
  // Jared's size correction applies equally to the body, head, paws and tail.
  group.scale.setScalar(.60);
  group.userData={id:'west-neighbor-sleeping-labrador',visibleTo:'all',monochrome:true,hostLotId};
  const material=(name,color,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.81,...extra});m.name=name;m.userData.monochrome=true;return m;};
  const coat=material('Sleeping Labrador soft black coat',0x171b1c);
  const earCoat=material('Sleeping Labrador darker floppy ears and paw details',0x101314);
  const features=material('Sleeping Labrador dark nose and closed eyelids',0x050708,{roughness:.37});
  const batches=new Map(),transform=new THREE.Object3D();
  function add(label,geometry,mat,position=[0,0,0],scale=[1,1,1],rotation=[0,0,0]){
    transform.position.set(...position);transform.scale.set(...scale);transform.rotation.set(...rotation);transform.updateMatrix();
    const g=geometry.index?geometry.toNonIndexed():geometry.clone();g.applyMatrix4(transform.matrix);
    const positions=g.attributes.position,normals=g.attributes.normal,uv=g.attributes.uv;
    if(!batches.has(mat))batches.set(mat,{positions:[],normals:[],uvs:[],parts:[]});
    const b=batches.get(mat);
    for(let i=0;i<positions.count;i++){b.positions.push(positions.getX(i),positions.getY(i),positions.getZ(i));b.normals.push(normals.getX(i),normals.getY(i),normals.getZ(i));b.uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);}
    b.parts.push(label);g.dispose();geometry.dispose();
  }
  function oval(label,position,scale,mat=coat,rotation=[0,0,0],segments=18){add(label,new THREE.SphereGeometry(1,segments,10),mat,position,scale,rotation);}
  function curve(label,points,radius,mat=coat,segments=18){add(label,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),segments,radius,7,false),mat);}
  function tail(points){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),segments=26,radial=10,frames=path.computeFrenetFrames(segments,false),positions=[],indices=[];
    for(let i=0;i<=segments;i++){
      const t=i/segments,p=path.getPoint(t),radius=.073*Math.pow(1-t,.68)+.006;
      for(let j=0;j<=radial;j++){const a=j*Math.PI*2/radial,v=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*radius).addScaledVector(frames.binormals[i],Math.sin(a)*radius);v.y=Math.max(.005,v.y);positions.push(v.x,v.y,v.z);if(i<segments&&j<radial){const n=i*(radial+1)+j;indices.push(n,n+1,n+radial+1,n+1,n+radial+2,n+radial+1);}}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();add('Relaxed tapered otter tail lying beside the body',g,coat);
    oval('Soft rounded tail tip',points.at(-1),[.012,.012,.012],coat,[0,0,0],10);
  }

  // Side sleeping, rather than a sphinx pose: a flattened flank and shoulder,
  // cheek on the grass, and all four relaxed legs visible on the same side.
  oval('Low relaxed Labrador rib cage',[-.17,.205,0],[.48,.190,.29],coat,[-.12,0,0]);
  oval('Rounded resting shoulder',[.17,.190,.02],[.255,.177,.252]);
  oval('Rounded hindquarters',[-.51,.190,.025],[.255,.174,.258]);
  oval('Near relaxed hind thigh',[-.47,.135,.215],[.235,.117,.138],coat,[0,-.33,.03]);
  oval('Far relaxed hind thigh',[-.58,.103,.195],[.222,.085,.125],coat,[0,-.28,-.03]);
  oval('Near stretched hind lower leg',[-.38,.080,.385],[.074,.055,.187],coat,[0,.34,0]);
  oval('Far stretched hind lower leg',[-.56,.061,.346],[.068,.047,.171],coat,[0,.18,0]);
  oval('Near hind paw',[-.32,.049,.555],[.112,.043,.087],coat,[0,-.40,0]);
  oval('Far hind paw',[-.53,.043,.494],[.106,.037,.083],coat,[0,-.24,0]);
  oval('Near relaxed foreleg',[.35,.093,.302],[.078,.065,.253],coat,[0,.36,0]);
  oval('Far relaxed foreleg',[.16,.068,.290],[.072,.050,.234],coat,[0,.28,0]);
  oval('Near broad front paw',[.447,.048,.522],[.128,.042,.091]);
  oval('Far broad front paw',[.224,.042,.496],[.122,.036,.084]);
  oval('Neck relaxed sideways on the grass',[.331,.166,.035],[.218,.150,.190],coat,[.25,0,-.16]);
  oval('Broad Labrador head resting low',[.553,.147,.060],[.204,.135,.158],coat,[.30,-.10,-.10]);
  oval('Short broad upper muzzle',[.731,.091,.111],[.192,.080,.120],coat,[.22,-.15,-.035]);
  oval('Relaxed lower jaw on the grass',[.731,.050,.110],[.165,.040,.103],earCoat);
  oval('Broad dark wet nose',[.888,.097,.135],[.061,.047,.081],features,[.16,-.15,-.06],16);
  for(const side of [-1,1]){
    // Rounded hanging ears are solid, bevelled, drooping surfaces.
    const shape=new THREE.Shape();shape.moveTo(-.067,.019);shape.bezierCurveTo(-.13,-.023,-.16,-.119,-.105,-.178);shape.bezierCurveTo(-.067,-.216,.019,-.178,.033,-.125);shape.bezierCurveTo(.069,-.060,.039,.021,-.067,.019);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.028,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2,curveSegments:12,steps:1});
    geometry.translate(0,0,-.014);
    add(side===1?'Near floppy rounded Labrador ear':'Far floppy rounded Labrador ear',geometry,earCoat,[.455,.241,side*.146+.045],[1,.89,1],[side*-.22,side*.07,-.12]);
    const zz=side*.130+.060;
    curve(side===1?'Near peacefully closed eyelid':'Far peacefully closed eyelid',[[.590,.186,zz],[.621,.175,zz+side*.006],[.653,.179,zz-side*.004]],.0043,features,12);
    curve('Relaxed closed mouth line',[[.691,.063,side*.091+.111],[.778,.057,side*.098+.111],[.848,.071,side*.071+.111]],.0028,features,12);
    // A few shallow divisions make the extended front paws readable.
    const pawX=side===1?.447:.224,pawZ=side===1?.522:.496;
    for(const offset of [-.025,.025])curve('Subtle front paw toe division',[[pawX+offset,.074,pawZ+.048],[pawX+offset,.052,pawZ+.084]],.0025,earCoat,5);
  }
  tail([[-.64,.133,-.039],[-.87,.082,-.122],[-.94,.045,-.318],[-.77,.028,-.413],[-.52,.022,-.405],[-.40,.018,-.362]]);

  for(const [mat,b]of batches){
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,mat);mesh.name=mat.name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={id:'west-neighbor-sleeping-labrador',visibleTo:'all',monochrome:true,parts:b.parts};group.add(mesh);
  }
  group.updateMatrixWorld(true);const bounds=new THREE.Box3(),vertex=new THREE.Vector3();
  for(const mesh of group.children){const position=mesh.geometry.attributes.position;for(let i=0;i<position.count;i++)bounds.expandByPoint(vertex.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld));}
  const extent=bounds.getSize(new THREE.Vector3());
  const metadata={id:'west-neighbor-sleeping-labrador',name:'Onyx',hostLotId,anchor:[x,y,z],yaw,visibleTo:'all',perspective:'parent',active:true,
    eras:[1981,1987,2026],pose:'sleeping-on-side',scale:.60,features:['soft black coat','floppy ears','closed eyes','cheek resting on grass','four relaxed legs to one side','relaxed tapered otter tail'],
    dimensions:{width:extent.x,height:extent.y,depth:extent.z},bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},drawMeshes:group.children.length,
    estimated:true,source:'User request; original procedural Labrador anatomy and sleeping pose. No particular dog photograph was supplied.',collision:false,interaction:true};
  group.userData.metadata=metadata;
  let perspective='parent';
  function setPerspective(role){
    if(!['baby','child','parent'].includes(role))throw new Error('Choose Baby, Child or Parent.');
    // Onyx remains in the neighbor's yard when the visitor switches height.
    perspective=role;group.visible=true;metadata.perspective=role;metadata.active=group.visible;return perspective;
  }
  setPerspective('parent');
  const isAvailable=()=>{
    for(let node=group;node;node=node.parent)if(!node.visible)return false;
    return true;
  };
  const interactives=[{id:'neighbor-onyx',name:'Onyx',x,y:y+.13,z,range:1.8,
    getPrompt:()=> 'Check on Onyx',isAvailable,activate:()=>isAvailable()?'Onyx is sleeping.':null}];
  return {group,metadata,setPerspective,getPerspective:()=>perspective,colliders:[],interactives};
}
