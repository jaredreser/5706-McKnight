// Original procedural architectural textures interpreted from family photographs.
export function makeMaterials(THREE, renderer) {
  const rand = seed => () => { seed = (Math.imul(1664525, seed) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
  function tex(kind, size=512) {
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
    const c=canvas.getContext('2d'), r=rand(kind.split('').reduce((a,s)=>a+s.charCodeAt(0),37));
    if(kind==='brick') {
      // The backyard and new front photographs show muted reddish brick and
      // pale recessed mortar. The older orange-tan interpretation was too
      // saturated beside the off-white porch in IMG_0031 and IMG_0033.
      // One repeat is 0.92 x 0.90 m: four 230 mm modules and twelve
      // 75 mm courses. Even row/column counts keep the running bond seamless.
      c.fillStyle='#b8aba0';c.fillRect(0,0,size,size);
      const rows=12,cols=4,h=size/rows,w=size/cols,joint=size*.0085;
      const palette=['#a87365','#9c695e','#ac7769','#a16b5d','#b27d6d','#a97160','#a47568'];
      for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++) {
        const xx=col*w+(row%2)*w/2,yy=row*h;
        c.fillStyle=palette[(row*11+((col+cols)%cols)*5+Math.floor(row/3))%palette.length];
        c.fillRect(xx+joint/2,yy+joint/2,w-joint,h-joint);
        for(let k=0;k<95;k++){
          c.fillStyle=r()>.5?'rgba(225,198,181,.13)':'rgba(78,46,38,.10)';
          c.fillRect(xx+joint/2+r()*(w-joint),yy+joint/2+r()*(h-joint),r()*8+1,r()*2.4+1);
        }
        c.strokeStyle='rgba(77,48,41,.20)';c.lineWidth=1.5;
        c.strokeRect(xx+joint/2,yy+joint/2,w-joint,h-joint);
        c.fillStyle='rgba(222,206,191,.20)';c.fillRect(xx+joint/2,yy+joint/2,w-joint,1.4);
      }
    } else if(kind==='roof'||kind==='futureRoof') {
      // Jared remembers a darker brown roof than the first photo-based pass.
      // Preserve the shingle scale and irregular lower edges while reducing
      // the light tan values introduced by sun and the aged prints' warm cast.
      // IMG_0031/0033 also resolve a subdued reddish-brown cast. Preserve the
      // remembered darker roof without reproducing the aged print's pink cast.
      // The supplied modern street views show cool gray shingles in 2026.
      // Keep the calibrated roof geometry and shingle dimensions unchanged.
      const future=kind==='futureRoof';
      c.fillStyle=future?'#626b70':'#39271e';c.fillRect(0,0,size,size);
      const rows=8,cols=4,h=size/rows,w=size/cols;
      const palette=future?['#929a9d','#9ca4a6','#899297','#a1a8aa','#91999d','#97a0a3','#858f94']:
        ['#533a2d','#5e4131','#4d352a','#624434','#51392c','#593d2e','#493229'];
      for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++) {
        const x=col*w+(row%2)*w/2,y=row*h;
        c.fillStyle=palette[(row*5+((col+cols)%cols)*3+Math.floor(row/2))%palette.length];c.fillRect(x,y,w,h-2);
        for(let k=0;k<85;k++){
          c.fillStyle=r()>.45?(future?'rgba(215,223,224,.15)':'rgba(170,139,122,.13)'):
            (future?'rgba(53,65,71,.18)':'rgba(37,26,23,.20)');
          const sx=x+r()*w,sy=y+r()*h;
          c.fillRect(sx,sy,.6+r()*1.5,3+r()*20);
        }
        c.fillStyle=future?'rgba(43,54,61,.38)':'rgba(31,23,18,.48)';c.fillRect(x,y+h-4,w,4);
        for(let k=0;k<12;k++)c.fillRect(x+r()*w,y+h-5-r()*4,5+r()*14,5);
        c.fillStyle=future?'rgba(51,64,70,.27)':'rgba(40,28,20,.32)';c.fillRect(x,y+h*.48,2.1,h*.52);
        c.fillStyle=future?'rgba(225,232,233,.20)':'rgba(180,150,132,.16)';c.fillRect(x,y,w,1.4);
      }
    } else if(kind==='siding') {
      // The garage close-up shows broad cream overlapping courses with a
      // vertically grained face. Four courses per metre is a photo estimate.
      c.fillStyle='#e1d9c3';c.fillRect(0,0,size,size);
      const h=size/4;
      for(let row=0;row<4;row++) {
        const y=row*h,g=c.createLinearGradient(0,y,0,y+h);
        g.addColorStop(0,'#e9e2ce');g.addColorStop(.90,'#dfd7c0');g.addColorStop(.97,'#d3c9b1');g.addColorStop(1,'#b4a990');
        c.fillStyle=g;c.fillRect(0,y,size,h);
        for(let k=0;k<650;k++){
          const x=r()*size,yy=y+r()*h;
          c.strokeStyle=r()>.5?'rgba(255,248,222,.14)':'rgba(123,110,85,.15)';
          c.lineWidth=.45+r()*.8;c.beginPath();c.moveTo(x,yy);c.lineTo(x+r()*.8,Math.min(y+h-2,yy+7+r()*42));c.stroke();
        }
      }
    } else if(kind==='grass') {
      c.fillStyle='#71834b';c.fillRect(0,0,size,size);
      for(let i=0;i<26000;i++) {
        const v=r(), x=r()*size,y=r()*size;
        c.strokeStyle=v<.22?'rgba(182,175,112,.35)':v<.55?'rgba(62,94,43,.42)':'rgba(138,161,76,.38)';
        c.lineWidth=.5+r()*1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*5-2.5,y-r()*7-2);c.stroke();
      }
    } else if(kind==='wood') {
      c.fillStyle='#a59b81';c.fillRect(0,0,size,size);
      for(let i=0;i<1800;i++) {const v=80+Math.floor(r()*80);c.strokeStyle=`rgba(${v},${v-5},${v-18},.16)`;c.beginPath();const x=r()*size,y=r()*size;c.moveTo(x,y);c.bezierCurveTo(x+3,y+40,x-3,y+100,x+r()*8-4,y+220);c.stroke();}
    } else {
      c.fillStyle=kind==='road'?'#c1bfad':kind==='soil'?'#665843':kind==='bark'?'#81715b':'#c6c5b7';c.fillRect(0,0,size,size);
    }
    const im=c.getImageData(0,0,size,size),d=im.data;
    const strength=kind==='grass'?12:(kind==='roof'||kind==='futureRoof')?13:kind==='brick'?10:kind==='road'?9:6;
    for(let i=0;i<d.length;i+=4){const n=(r()-.5)*strength;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
    c.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    if(kind==='brick')t.repeat.set(1/.92,1/.90);
    if(kind==='roof'||kind==='futureRoof')t.repeat.set(1/1.20,1/1.04);
    return t;
  }
  const maps={brick:tex('brick',1024),roof:tex('roof',1024),futureRoof:tex('futureRoof',1024),siding:tex('siding'),grass:tex('grass',1024),concrete:tex('concrete'),road:tex('road'),wood:tex('wood'),soil:tex('soil'),bark:tex('bark')};
  const mat=(map,roughness=1,bump=0)=>new THREE.MeshStandardMaterial({map,roughness,metalness:0,bumpMap:bump?map:null,bumpScale:bump});
  return {
    brick:mat(maps.brick,.94,.008),roof:mat(maps.roof,.95,.012),futureRoof:mat(maps.futureRoof,.94,.012),siding:mat(maps.siding,.85,.008),
    grass:mat(maps.grass,.99,.017),concrete:mat(maps.concrete,.96,.006),asphalt:mat(maps.road,.98,.008),
    wood:mat(maps.wood,.94,.012),soil:mat(maps.soil,1,.02),bark:mat(maps.bark,1,.014),
    trim:new THREE.MeshStandardMaterial({color:0xeee9db,roughness:.70}),
    glass:new THREE.MeshPhysicalMaterial({color:0x66828b,roughness:.19,metalness:.24,clearcoat:.8,clearcoatRoughness:.1}),
    dark:new THREE.MeshStandardMaterial({color:0x293a36,roughness:.83}),
    metal:new THREE.MeshStandardMaterial({color:0x6c6653,roughness:.46,metalness:.65}),
    screen:new THREE.MeshStandardMaterial({color:0x536963,roughness:.8,transparent:true,opacity:.55}),
    leaf:new THREE.MeshStandardMaterial({color:0x54763c,roughness:.95,side:THREE.DoubleSide}),
  };
}
