// The two small drawings and fish-pillow fabric use their documented crops.
// The central framed painting, shelf plate and living-room painting use complete supplied WebPs.
// Other full photographs use the separate television slideshow.
export const tvRoomArtwork={
  portrait:{filename:'drawing-portrait.webp',width:192,height:272,textureKey:'drawingPortraitTexture',aspectKey:'drawingPortraitAspect',name:'Original childhood portrait drawing',reference:'IMG_9961.jpeg'},
  landscape:{filename:'central-childhood-painting.webp',width:1448,height:1086,textureKey:'drawingLandscapeTexture',aspectKey:'drawingLandscapeAspect',name:'Central framed childhood watercolor',reference:'92B3B11A-1887-4B3F-83F7-179837DF3A45.webp'},
  abstract:{filename:'drawing-abstract.webp',width:256,height:200,textureKey:'drawingAbstractTexture',aspectKey:'drawingAbstractAspect',name:'Original childhood abstract drawing',reference:'IMG_9961.jpeg'},
  fishPillow:{filename:'fish-pillow.webp',width:208,height:200,textureKey:'fishPillowTexture',aspectKey:'fishPillowAspect',name:'Photographed fish-pillow fabric',reference:'IMG_9946.jpeg'},
  herculesPlate:{filename:'hercules-lion-plate.webp',width:1254,height:1254,textureKey:'herculesPlateTexture',aspectKey:'herculesPlateAspect',name:'Original Hercules and lion display plate image',reference:'7B13DB9D-CE4E-4A3A-9DE3-5701322BE587.webp'},
  livingPainting:{filename:'village-painting.webp',url:new URL('../assets/living/village-painting.webp',import.meta.url),width:1448,height:1086,textureKey:'livingPaintingTexture',aspectKey:'livingPaintingAspect',name:'Gold-framed village painting with green mat',reference:'8A665EE0-B29C-45FD-8813-CA35A38A0E3C.webp'},
};
for(const entry of Object.values(tvRoomArtwork))entry.url??=new URL(`../assets/tv-room/${entry.filename}`,import.meta.url);

export function createTVRoomPhotoAssets(THREE){
  const assets={ready:Promise.resolve(false)};
  for(const entry of Object.values(tvRoomArtwork)){
    assets[entry.textureKey]=null;
    assets[entry.aspectKey]=entry.width/entry.height;
  }
  if(typeof document==='undefined'||typeof Image==='undefined')return assets;
  const pending=[];
  for(const entry of Object.values(tvRoomArtwork)){
    const canvas=document.createElement('canvas');canvas.width=entry.width;canvas.height=entry.height;
    const ctx=canvas.getContext('2d');if(!ctx)continue;
    ctx.fillStyle=entry.textureKey==='fishPillowTexture'?'#292923':'#e9d8ac';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    texture.name=entry.name;texture.userData={reference:entry.reference,loaded:false,originalPixels:true};
    assets[entry.textureKey]=texture;
    pending.push(new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>{
        canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
        ctx.drawImage(image,0,0);texture.needsUpdate=true;
        texture.userData.loaded=true;resolve(true);
      };
      image.onerror=()=>resolve(false);
      image.src=entry.url.href;
    }));
  }
  assets.ready=Promise.all(pending).then(results=>results.length===Object.keys(tvRoomArtwork).length&&results.every(Boolean));
  return assets;
}
