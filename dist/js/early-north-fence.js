// Restore the actual oxide-red basket weave from grounds.js at commit
// 63746f41114fe56e6eb933fb7cd24926a46cdb65, before de52232 replaced it
// with the later photographed vertical fence. The parcel line stays fixed.
export function buildEarlyNorthFence(THREE,{from,to,groundY,height=1.60,woodMap=null,omitEndPost=false}){
  const group=new THREE.Group();group.name='restored-early-north-woven-fence';
  const dx=to[0]-from[0],dz=to[1]-from[1],length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
  const bays=Math.ceil(length/2.35),courses=15,span=length/bays,step=(height-.108)/courses;
  const stain=new THREE.MeshStandardMaterial({color:0xa83f39,roughness:.91,bumpMap:woodMap,bumpScale:.003});
  stain.name='Oxide red woven rear fence';stain.userData.keepColor=true;
  const postStain=stain.clone();postStain.name='Rear fence stained upright';postStain.color.set(0x963e34);postStain.userData.keepColor=true;
  const slat=new THREE.BoxGeometry(span+.002,step-.008,.015,48,1,1);
  const {position,uv}=slat.attributes;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i)/span+.5,v=position.getY(i)/step,bow=Math.cos(4*Math.PI*u);
    position.setZ(i,position.getZ(i)+.034*bow);position.setY(i,position.getY(i)+.007*bow);uv.setXY(i,v+.5,u);
  }
  slat.computeVertexNormals();
  const boards=new THREE.InstancedMesh(slat,stain,bays*courses),tint=new THREE.Color(),dummy=new THREE.Object3D();
  boards.name='backyard-rear-woven-fence';boards.castShadow=true;boards.receiveShadow=true;
  boards.userData.weave={courses,bays,source:'IMG_0103.jpeg'};group.add(boards);
  // The unchanged east fence already owns the shared northeast corner post.
  const uprightCount=bays*4+1-(omitEndPost?1:0);
  const uprights=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),postStain,uprightCount);
  uprights.name='woven-fence-uprights';uprights.receiveShadow=true;uprights.castShadow=true;group.add(uprights);
  for(let i=0;i<uprightCount;i++){
    const mainPost=i%4===0,t=i/(bays*4);
    dummy.position.set(from[0]+dx*t,groundY+height/2,from[1]+dz*t);
    dummy.rotation.set(0,yaw,0);dummy.scale.set(mainPost?.085:.042,height,mainPost?.10:.046);dummy.updateMatrix();uprights.setMatrixAt(i,dummy.matrix);
  }
  dummy.scale.set(1,1,1);
  for(let bay=0;bay<bays;bay++){
    const t=(bay+.5)/bays;
    for(let row=0;row<courses;row++){
      const i=bay*courses+row,value=.84+((i*19)%23)*.013;
      dummy.position.set(from[0]+dx*t,groundY+.033+(row+.5)*step,from[1]+dz*t);
      dummy.rotation.set(row%2?Math.PI:0,yaw,0,'YXZ');dummy.updateMatrix();boards.setMatrixAt(i,dummy.matrix);
      boards.setColorAt(i,tint.setRGB(value,value*.975,value*.96));
    }
  }
  const cap=new THREE.Mesh(new THREE.BoxGeometry(length,.075,.099),stain);
  cap.name='woven-fence-top-rail';cap.position.set((from[0]+to[0])/2,groundY+height-.0375,(from[1]+to[1])/2);
  cap.rotation.y=yaw;cap.castShadow=true;cap.receiveShadow=true;group.add(cap);
  group.userData={keepColor:true,eras:[1981],heightMetres:height,sourcePhotos:['IMG_0103.jpeg','IMG_9952.jpeg'],
    restoredFromCommit:'63746f41114fe56e6eb933fb7cd24926a46cdb65',
    restoration:'Original oxide-red colors, fifteen bowed horizontal courses, deterministic slat tints, stained uprights and flat cap restored from the earlier model. The east fence retains ownership of the shared corner post.',
    path:[from.slice(),to.slice()],courses,bays,omitEndPost,collisionAdded:false};
  group.visible=false;
  return group;
}
