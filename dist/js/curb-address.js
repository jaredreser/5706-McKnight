/** Black 5706 on a white painted curb patch, from Jared's IMG_0045.jpeg.
 * The lettering and placement are photo-informed estimates. The paint follows
 * the existing rolled curb; this does not introduce a sign or a raised object.
 */
export function buildCurbAddress(THREE,{x,streetZ,yardY,roadY=0}){
  const group=new THREE.Group();group.name='photographed-5706-curb-paint';
  const width=.72,profile=[[-.060,yardY+.008-(.04/.065)*.020],[-.035,yardY-.012],
    [.035,roadY+.062],[.110,roadY+.062-(.075/.105)*.044]];
  const distances=[0];
  for(let i=1;i<profile.length;i++)distances.push(distances[i-1]+Math.hypot(profile[i][0]-profile[i-1][0],profile[i][1]-profile[i-1][1]));
  const length=distances.at(-1),positions=[],uvs=[],indices=[];
  for(let row=0;row<profile.length;row++)for(const side of [-1,1]){
    const [z,y]=profile[row];positions.push(x+side*width/2,y+.0015,streetZ+z+.0005);
    uvs.push((side+1)/2,1-distances[row]/length);
  }
  for(let row=0;row<profile.length-1;row++){
    const a=row*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const paint=new THREE.MeshStandardMaterial({color:0xf2f0e8,roughness:1,
    transparent:true,alphaTest:.45,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  paint.name='Weathered black 5706 stencil on white curb paint';
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.clearRect(0,0,512,160);ctx.fillStyle='#f2f0e8';
      ctx.beginPath();ctx.moveTo(4,4);ctx.lineTo(508,2);ctx.lineTo(510,156);ctx.lineTo(2,158);ctx.closePath();ctx.fill();
      ctx.fillStyle='#191a18';ctx.font='900 132px "Arial Black", Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      const centers=[102,204,306,408];
      for(let i=0;i<4;i++)ctx.fillText('5706'[i],centers[i],88,91);
      // Narrow bridges through the closed counters suggest the painted stencil
      // seen in the print. Sparse pinholes keep the digits easily readable.
      ctx.fillStyle='#f2f0e8';
      ctx.fillRect(304,23,4,130);ctx.fillRect(405,70,4,82);
      let seed=5706;
      const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      for(let i=0;i<125;i++)ctx.fillRect(40+random()*432,17+random()*128,.5+random()*1.8,.6+random()*1.5);
      const texture=new THREE.CanvasTexture(canvas);texture.name='Original 5706 curb stencil artwork';
      texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;paint.map=texture;paint.color.set(0xffffff);
    }
  }
  const mesh=new THREE.Mesh(geometry,paint);mesh.name='5706 painted on rolled curb';mesh.receiveShadow=true;group.add(mesh);
  group.userData.curbAddress={sourcePhoto:'IMG_0045.jpeg',number:'5706',x,streetZ,width,
    profile,paintOffsetMetres:.0015,faces:'south toward the street',eraAssignment:[1982,1986],
    walkingCollision:false,note:'Black stenciled digits on a white painted rectangle just east of the driveway. Patch size, exact lettering and position are estimates from the photograph.'};
  return group;
}
