/* IMG_0303 resolves the little pool as two white inflated vinyl tubes with
 * large blue/purple flowers and mint leaves. The print is authored directly
 * into a deterministic RGBA texture, so browser and no-document previews use
 * identical pixels. The photograph is a reference, never a texture source.
 */
const TAU=Math.PI*2;
const poolSize={diameter:1.80,height:.312,ringCount:2,waterHeight:.140,waterDepth:.126};
const majorRadius=.791,tubeRadius=.108,tubeHalfHeight=.078;
const circumference=TAU*majorRadius;
const tubeCircumference=Math.PI*(3*(tubeRadius+tubeHalfHeight)-Math.sqrt((3*tubeRadius+tubeHalfHeight)*(tubeRadius+3*tubeHalfHeight)));

function floralVinylTexture(THREE){
  const width=2048,height=512,pixels=new Uint8Array(width*height*4);
  const ivory=[244,243,230],blue=[[40,65,172],[58,91,197],[38,44,111],[83,63,164],[91,138,209]];
  const mint=[[132,194,153],[156,207,165],[112,178,143]],paleBlue=[166,195,226];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const n=((Math.imul(x+17,1103515245)^Math.imul(y+31,12345))>>>12)%3-1,index=(y*width+x)*4;
    for(let c=0;c<3;c++)pixels[index+c]=ivory[c]+n;
    pixels[index+3]=255;
  }
  const feather=circumference/width*.64;
  const coverage=distance=>Math.max(0,Math.min(1,.5+distance/feather));
  function blend(x,y,color,alpha=1){
    if(alpha<=0)return;
    const xx=(x%width+width)%width,yy=(y%height+height)%height,index=(yy*width+xx)*4;
    for(let c=0;c<3;c++)pixels[index+c]=Math.round(pixels[index+c]*(1-alpha)+color[c]*alpha);
  }
  function region(u,v,rx,ry,paint){
    const left=Math.floor((u-rx/circumference)*width)-1,right=Math.ceil((u+rx/circumference)*width)+1;
    const low=Math.floor((v-ry/tubeCircumference)*height)-1,high=Math.ceil((v+ry/tubeCircumference)*height)+1;
    for(let y=low;y<=high;y++)for(let x=left;x<=right;x++){
      const result=paint(((x+.5)/width-u)*circumference,((y+.5)/height-v)*tubeCircumference);
      if(result)blend(x,y,result[0],result[1]);
    }
  }
  function leaf(u,v,angle,length,leafWidth,color){
    const co=Math.cos(angle),si=Math.sin(angle),radius=length*.58;
    region(u,v,radius,radius,(x,y)=>{
      const along=(x*co+y*si)/length+.5,across=-x*si+y*co;
      if(along<=0||along>=1)return null;
      const limit=leafWidth*.5*Math.pow(Math.sin(along*Math.PI),.8),a=coverage(limit-Math.abs(across));
      if(a<=0)return null;
      // A pale vein is printed into the leaf, not raised above the vinyl.
      const ink=Math.abs(across)<.00085&&along>.12&&along<.88?mint[1]:color;
      return [ink,a];
    });
  }
  function sprig(u,v,angle,index){
    for(const side of [-1,1]){
      const turn=angle+side*.62,length=.059+(index%3)*.006;
      const dx=Math.cos(turn)*length*.30,dy=Math.sin(turn)*length*.30;
      leaf(u+dx/circumference,v+dy/tubeCircumference,turn,length,.033+(index%2)*.006,mint[index%mint.length]);
    }
  }
  function flower({u,v,r,index,phase=0}){
    const petals=index%3===0?7:6,outer=blue[index%blue.length],center=blue[(index+2)%blue.length];
    region(u,v,r+.002,r+.002,(x,y)=>{
      const distance=Math.hypot(x,y),angle=Math.atan2(y,x)+phase;
      const outline=r*(.84+.16*Math.cos(petals*angle)),alpha=coverage(outline-distance);
      if(alpha<=0)return null;
      const centerEdge=r*(.39+.022*Math.cos(petals*angle));
      let color=outer;
      if(index%3===0){
        if(distance<centerEdge+r*.052)color=ivory;
        if(distance<centerEdge-r*.040)color=blue[(index+1)%blue.length];
        if(distance<r*.16)color=paleBlue;
      }else if(index%3===1){
        if(distance<centerEdge)color=center;
        if(distance<r*.235)color=paleBlue;
        if(distance<r*.105)color=outer;
      }else{
        if(distance<centerEdge)color=ivory;
        if(distance<r*.285)color=center;
        if(distance<r*.12)color=paleBlue;
      }
      return [color,alpha];
    });
  }
  const flowers=[];
  // Outer-wall flowers are large. Smaller offset blossoms continue over the
  // upper shoulder and inner face, with no obvious short repeating tile.
  for(let i=0;i<18;i++){
    const u=(i+.09*Math.sin(i*2.2))/18,v=.015*Math.sin(i*1.7);
    sprig((i+.50)/18,.055+(i%2)*.015,.50+i*.85,i);
    flowers.push({u,v,r:.067+(i%4)*.007,index:i,phase:i*.44});
  }
  for(let i=0;i<14;i++){
    const u=(i+.44)/14,v=.25+.018*Math.sin(i*2.1);
    sprig((i+.88)/14,.245,-.75+i*.62,i+18);
    flowers.push({u,v,r:.053+(i%3)*.007,index:i+18,phase:i*.67});
  }
  for(let i=0;i<12;i++){
    const u=(i+.18)/12,v=.49+.018*Math.cos(i*1.8);
    sprig((i+.63)/12,.48,.8+i*.71,i+32);
    flowers.push({u,v,r:.048+(i%3)*.007,index:i+32,phase:i*.81});
  }
  for(const bloom of flowers)flower(bloom);
  const texture=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat,THREE.UnsignedByteType);
  texture.name='Authored cobalt floral pool vinyl from IMG_0303';
  texture.colorSpace=THREE.SRGBColorSpace;texture.flipY=false;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.anisotropy=4;
  texture.unpackAlignment=1;texture.needsUpdate=true;
  texture.userData={reference:'IMG_0303.jpeg',authoredPrint:true,flowersPerTube:flowers.length,leafSprigsPerTube:44};
  return texture;
}

export function addFloralInflatablePool(THREE,kit,parent){
  const vinyl=kit.material('Photographed floral white inflatable pool vinyl',0xffffff,{wood:false,roughness:.37});
  if(!vinyl.map){vinyl.map=floralVinylTexture(THREE);vinyl.needsUpdate=true;}
  const seam=kit.material('Pool fine off-white heat-welded seams',0xe6e8da,{wood:false,roughness:.43});
  const liner=kit.material('Floral pool pale blue flexible floor',0xc5dedf,{wood:false,roughness:.44});
  const crease=kit.material('Pool faint submerged liner folds',0xaecbcb,{wood:false,roughness:.65});
  const water=kit.material('Floral pool shallow pale blue water',0xa7d4dd,{wood:false,roughness:.23,metalness:.025,transparent:true,opacity:.78,depthWrite:false});
  const reflection=kit.material('Pool soft broken water reflections',0xe2f0eb,{wood:false,roughness:.28,transparent:true,opacity:.40,depthWrite:false});
  const around=112,cross=24,arc=[0];
  // UV height follows the oval tube's arc length, keeping the printed petals
  // from stretching when they pass from the outside to the flattened crown.
  const speed=t=>Math.hypot(tubeRadius*Math.sin(t),tubeHalfHeight*Math.cos(t));
  for(let j=1;j<=cross;j++){
    let length=0;
    for(let step=0;step<8;step++){
      const a=((j-1)+step/8)*TAU/cross,b=((j-1)+(step+1)/8)*TAU/cross;
      length+=(b-a)*(speed(a)+4*speed((a+b)/2)+speed(b))/6;
    }
    arc.push(arc[j-1]+length);
  }
  function inflatedTube(centerY,index){
    const positions=[],normals=[],uvs=[],indices=[];
    for(let j=0;j<=cross;j++){
      const b=j/cross*TAU,co=Math.cos(b),si=Math.sin(b),radius=majorRadius+tubeRadius*co;
      const nr=co/tubeRadius,ny=si/tubeHalfHeight,norm=Math.hypot(nr,ny);
      for(let i=0;i<=around;i++){
        const a=i/around*TAU,ca=Math.cos(a),sa=Math.sin(a);
        positions.push(radius*ca,centerY+tubeHalfHeight*si,radius*sa);
        normals.push(nr/norm*ca,ny/norm,nr/norm*sa);
        uvs.push(i/around+index*.026,arc[j]/arc[cross]);
      }
    }
    for(let j=0;j<cross;j++)for(let i=0;i<around;i++){
      const a=j*(around+1)+i,b=a+1,c=a+around+1,d=c+1;indices.push(a,c,b,b,c,d);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);
    return kit.mesh(parent,index?'Upper flattened floral vinyl tube':'Lower flattened floral vinyl tube',geometry,vinyl);
  }
  const ringCenters=[.079,.233];
  for(const [index,center] of ringCenters.entries()){
    inflatedTube(center,index);
    const weld=kit.mesh(parent,'Fine outer vinyl weld on tube '+(index+1),new THREE.TorusGeometry(.899,.0006,4,around),seam,0,center,0);
    weld.rotation.x=-Math.PI/2;weld.castShadow=false;
  }
  const join=kit.mesh(parent,'Soft recessed join between the two inflated tubes',new THREE.TorusGeometry(majorRadius,.0011,4,around),seam,0,.156,0);
  join.rotation.x=-Math.PI/2;join.castShadow=false;
  kit.cylinder(parent,'Flexible pale blue pool floor',.786,.786,.014,0,.007,0,liner,96);
  for(let i=0;i<7;i++){
    const a=i*2.39996,points=[];
    for(let k=0;k<4;k++){
      const r=.54+k*.066,theta=a+Math.sin(k*1.3+i)*.015;
      points.push(new THREE.Vector3(Math.cos(theta)*r,.0145,Math.sin(theta)*r));
    }
    const fold=kit.mesh(parent,'Faint crease in submerged flexible liner',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),10,.00065,3,false),crease);
    fold.castShadow=false;
  }
  const innerAtWater=majorRadius-tubeRadius*Math.sqrt(1-Math.pow((poolSize.waterHeight-ringCenters[0])/tubeHalfHeight,2));
  const surface=kit.mesh(parent,'Shallow pale blue water inside the floral pool',new THREE.CircleGeometry(innerAtWater+.0005,96),water,0,poolSize.waterHeight,0);
  surface.rotation.x=-Math.PI/2;surface.castShadow=false;
  for(const [cx,cz,radius,start,end] of [[.18,-.15,.135,.2,4.8],[.18,-.15,.225,.45,4.45],[-.31,.22,.105,1.1,5.6]]){
    const points=[];
    for(let i=0;i<=26;i++){
      const a=start+(end-start)*i/26;
      points.push(new THREE.Vector3(cx+Math.cos(a)*radius,poolSize.waterHeight+.0012,cz+Math.sin(a)*radius*.82));
    }
    const ripple=kit.mesh(parent,'Thin broken highlight on shallow pool water',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),26,.00115,3,false),reflection);
    ripple.castShadow=false;
  }
  const collisionStrips=Array.from({length:9},(_,i)=>{
    const z=-.8+i*.2;
    return {x:0,z,width:2*Math.sqrt(.9*.9-z*z),depth:.20,minY:0,maxY:poolSize.height};
  });
  const result={...poolSize,radius:.9,ringCenters,waterRadius:innerAtWater+.0005,collisionStrips,
    sourcePhoto:'IMG_0303.jpeg',pattern:'Large cobalt, royal, navy and purple-blue flowers with mint leaves on white vinyl',
    flowersPerTube:44,leafSprigsPerTube:44,textureSize:[2048,512],textureType:'DataTexture',
    note:'Two gently flattened vinyl tubes, fine welds and shallow pale blue water. Authored floral print is shared by both tubes; no separate swim ring, aquatic motifs or person.'};
  parent.userData.floralPool=result;
  return result;
}
