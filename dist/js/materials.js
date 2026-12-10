// Original procedural surface textures. No reference photographs are redistributed.
export function makeMaterials(THREE, renderer) {
  const rand = seed => () => { seed = (Math.imul(1664525, seed) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
  function tex(kind, size=512) {
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
    const c=canvas.getContext('2d'), r=rand(kind.split('').reduce((a,s)=>a+s.charCodeAt(0),37));
    if(kind==='brick') {
      c.fillStyle='#a69985';c.fillRect(0,0,size,size);
      const rows=13, cols=4.4, h=size/rows, w=size/cols;
      for(let row=-1;row<rows+1;row++)for(let col=-1;col<6;col++) {
        const xx=col*w+(row%2)*w/2, yy=row*h, n=r();
        const palette=['#a87961','#ab816d','#ba9179','#997660','#b88b73','#ae8068','#c09a80'];
        c.fillStyle=palette[Math.floor(n*palette.length)]; c.fillRect(xx+2,yy+2,w-3,h-3);
        for(let k=0;k<70;k++){const a=r(); c.fillStyle=a>.5?'rgba(240,220,187,.11)':'rgba(65,47,37,.08)';c.fillRect(xx+r()*w,yy+r()*h,r()*8+1,r()*3+1);}
        c.strokeStyle='rgba(62,45,34,.12)';c.lineWidth=1;c.strokeRect(xx+3,yy+3,w-5,h-5);
      }
    } else if(kind==='roof') {
      c.fillStyle='#747a78';c.fillRect(0,0,size,size);
      const h=size/12,w=size/5;
      for(let row=-1;row<13;row++)for(let col=-1;col<6;col++) {
        const x=col*w+(row%2)*w/2,y=row*h,n=Math.floor(r()*19)+113;
        c.fillStyle=`rgb(${n-3},${n+1},${n})`;c.fillRect(x,y,w-.6,h-1);
        c.fillStyle='rgba(31,43,43,.21)';c.fillRect(x,y+h-2,w,2);
        c.fillStyle='rgba(220,227,216,.1)';c.fillRect(x,y,w,1);
      }
    } else if(kind==='siding') {
      c.fillStyle='#e2dfcc';c.fillRect(0,0,size,size);
      for(let y=0;y<size;y+=size/7) {
        const g=c.createLinearGradient(0,y,0,y+size/7);g.addColorStop(0,'#f0ead7');g.addColorStop(.95,'#dedbc9');g.addColorStop(1,'#b8baad');c.fillStyle=g;c.fillRect(0,y,size,size/7);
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
    const strength=kind==='grass'?12:kind==='roof'?13:kind==='brick'?10:kind==='road'?9:6;
    for(let i=0;i<d.length;i+=4){const n=(r()-.5)*strength;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}
    c.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
  }
  const maps={brick:tex('brick',1024),roof:tex('roof',1024),siding:tex('siding'),grass:tex('grass',1024),concrete:tex('concrete'),road:tex('road'),wood:tex('wood'),soil:tex('soil'),bark:tex('bark')};
  const mat=(map,roughness=1,bump=0)=>new THREE.MeshStandardMaterial({map,roughness,metalness:0,bumpMap:bump?map:null,bumpScale:bump});
  return {
    brick:mat(maps.brick,.94,.014),roof:mat(maps.roof,.95,.012),siding:mat(maps.siding,.85,.008),
    grass:mat(maps.grass,.99,.017),concrete:mat(maps.concrete,.96,.006),asphalt:mat(maps.road,.98,.008),
    wood:mat(maps.wood,.94,.012),soil:mat(maps.soil,1,.02),bark:mat(maps.bark,1,.014),
    trim:new THREE.MeshStandardMaterial({color:0xeae6d6,roughness:.64}),
    glass:new THREE.MeshPhysicalMaterial({color:0x66828b,roughness:.19,metalness:.24,clearcoat:.8,clearcoatRoughness:.1}),
    dark:new THREE.MeshStandardMaterial({color:0x293a36,roughness:.83}),
    metal:new THREE.MeshStandardMaterial({color:0x6c6653,roughness:.46,metalness:.65}),
    screen:new THREE.MeshStandardMaterial({color:0x536963,roughness:.8,transparent:true,opacity:.55}),
    leaf:new THREE.MeshStandardMaterial({color:0x54763c,roughness:.95,side:THREE.DoubleSide}),
  };
}
