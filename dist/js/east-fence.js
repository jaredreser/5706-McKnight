/** The east boundary visible in IMG_0023.jpeg and IMG_0024.jpeg.
 * Board widths, fence height and unseen fastening details are provisional.
 * The existing aerial-derived boundary and collision volume stay unchanged.
 */
export function buildEastFence(THREE, {x, z0, z1, groundY, height}) {
  const group = new THREE.Group();
  group.name = 'photographed-east-fence';
  // This boundary structure belongs to the remembered property, including
  // its narrow outer faces. Neighbor trees and buildings remain monochrome.
  group.userData.keepColor = true;
  group.userData.sourcePhotos = ['IMG_0023.jpeg', 'IMG_0024.jpeg'];
  group.userData.notes = 'Natural vertical timber with clipped tops, narrow uneven gaps and two supporting rails. Dimensions follow the existing boundary; exact board spacing is inferred.';
  const rng = seed => () => {seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296;};
  const random = rng(23624), grainRandom = rng(8236);
  const wood = new THREE.MeshStandardMaterial({color:0xc5a078, roughness:.97});
  wood.name = 'East fence sun-faded natural cedar';
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#c7a57d'; ctx.fillRect(0,0,256,1024);
      for (let i=0;i<520;i++) {
        const px=grainRandom()*256, py=grainRandom()*1024, length=40+grainRandom()*430;
        ctx.strokeStyle = i%3 ? 'rgba(99,66,41,.12)' : 'rgba(251,231,192,.25)';
        ctx.lineWidth = .45+grainRandom()*2.3; ctx.beginPath(); ctx.moveTo(px,py);
        ctx.bezierCurveTo(px-4,py+length*.3,px+4,py+length*.7,px+(grainRandom()-.5)*8,py+length);ctx.stroke();
      }
      for (const [cx,cy] of [[73,255],[181,719]]) {
        for (let ring=1;ring<=5;ring++) {
          ctx.strokeStyle='rgba(100,66,42,.15)';ctx.lineWidth=1;
          ctx.beginPath();ctx.ellipse(cx,cy,ring*2.0,ring*5.7,.04,0,Math.PI*2);ctx.stroke();
        }
      }
      const texture=new THREE.CanvasTexture(canvas);
      texture.name='Original east-fence vertical grain';texture.colorSpace=THREE.SRGBColorSpace;
      texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
      wood.color.set(0xffffff);wood.map=texture;wood.bumpMap=texture;wood.bumpScale=.005;
    }
  }
  const railWood=wood.clone();railWood.name='East fence weathered supporting rails';railWood.color.set(0xa98b6d);
  const hardware=new THREE.MeshStandardMaterial({color:0x74695b,roughness:.84,metalness:.4});
  hardware.name='Small weathered fence nail heads';
  const length=Math.abs(z1-z0), direction=Math.sign(z1-z0)||1;
  const count=Math.max(1,Math.round(length/.153));
  const spacing=length/count;
  const boardShape=new THREE.Shape();
  boardShape.moveTo(-.5,0);boardShape.lineTo(.5,0);boardShape.lineTo(.5,.98);
  boardShape.lineTo(.34,1);boardShape.lineTo(-.34,1);boardShape.lineTo(-.5,.98);boardShape.closePath();
  const geometry=new THREE.ExtrudeGeometry(boardShape,{depth:1,bevelEnabled:false,curveSegments:1});
  geometry.translate(0,0,-.5);
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getZ(i))>.5?p.getX(i)+.5:p.getZ(i)+.5,p.getY(i));
  const boards=new THREE.InstancedMesh(geometry,wood,count);
  boards.name='east-fence-clipped-vertical-boards';boards.castShadow=true;boards.receiveShadow=true;
  const nails=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0032,.0032,.0024,6),hardware,count*2);
  nails.name='east-fence-board-fastenings';
  const dummy=new THREE.Object3D(),tint=new THREE.Color();
  for(let i=0;i<count;i++) {
    const dz=(i+.5)*spacing,boardHeight=height-.036+(random()-.5)*.020;
    const offset=(random()-.5)*.008;
    dummy.position.set(x-.014+offset,groundY+.028,z0+direction*dz);
    dummy.rotation.set(0,-direction*Math.PI/2,0);
    dummy.scale.set(spacing-.009-random()*.007,boardHeight,.024);
    dummy.updateMatrix();boards.setMatrixAt(i,dummy.matrix);
    const tone=.83+random()*.23;tint.setRGB(tone,tone*(.97+random()*.04),tone*(.92+random()*.06));boards.setColorAt(i,tint);
    for(let rail=0;rail<2;rail++) {
      dummy.position.set(x-.027+offset,groundY+[.36,1.17][rail],z0+direction*dz);
      dummy.rotation.set(0,0,Math.PI/2);dummy.scale.set(1,1,1);dummy.updateMatrix();nails.setMatrixAt(i*2+rail,dummy.matrix);
    }
  }
  group.add(boards,nails);
  const postCount=Math.ceil(length/2.35),unitBox=new THREE.BoxGeometry(1,1,1);
  const posts=new THREE.InstancedMesh(unitBox,railWood,postCount+1);
  posts.name='east-fence-square-posts';posts.castShadow=true;posts.receiveShadow=true;
  for(let i=0;i<=postCount;i++) {
    dummy.position.set(x+.035,groundY+height/2,z0+direction*length*i/postCount);
    dummy.rotation.set(0,0,0);dummy.scale.set(.085,height+.035,.085);dummy.updateMatrix();posts.setMatrixAt(i,dummy.matrix);
  }
  group.add(posts);
  for(const railY of [.36,1.17]) {
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.042,.09,length),railWood);
    rail.name='east-fence-horizontal-support';rail.position.set(x+.021,groundY+railY,(z0+z1)/2);
    rail.castShadow=true;rail.receiveShadow=true;group.add(rail);
  }
  group.userData.boardCount=count;group.userData.heightMetres=height;
  return group;
}
