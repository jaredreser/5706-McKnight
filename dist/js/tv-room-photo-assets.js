// The two small drawings use their documented crops. Both needlepoint pillows
// retain the complete supplied WebPs; only the cloth mesh UVs exclude the
// cream photograph backgrounds. The original pixels are not repainted.
// The central framed painting, shelf plate and living-room painting use complete supplied WebPs.
// Other full photographs use the separate television slideshow.
export const tvRoomArtwork={
  portrait:{filename:'drawing-portrait.webp',width:192,height:272,textureKey:'drawingPortraitTexture',aspectKey:'drawingPortraitAspect',name:'Original childhood portrait drawing',reference:'IMG_9961.jpeg'},
  landscape:{filename:'central-childhood-painting.webp',width:1448,height:1086,textureKey:'drawingLandscapeTexture',aspectKey:'drawingLandscapeAspect',name:'Central framed childhood watercolor',reference:'92B3B11A-1887-4B3F-83F7-179837DF3A45.webp'},
  abstract:{filename:'drawing-abstract.webp',width:256,height:200,textureKey:'drawingAbstractTexture',aspectKey:'drawingAbstractAspect',name:'Original childhood abstract drawing',reference:'IMG_9961.jpeg'},
  fishPillow:{filename:'fish-needlepoint-pillow.webp',width:1254,height:1254,textureKey:'fishPillowTexture',aspectKey:'fishPillowAspect',name:'Original golden fish and octopus needlepoint pillow',reference:'E4BC01AD-1260-4D1B-AB99-259BDB1D0ECD.webp',
    fabricBoundary:{bounds:[60,65,1196,1196],
      top:[[90,65],[227,82],[364,104],[501,117],[638,123],[774,122],[911,113],[1048,91],[1185,70]],
      bottom:[[70,1139],[209,1144],[348,1146],[487,1149],[626,1155],[765,1164],[904,1174],[1043,1188],[1182,1195]],
      left:[[70,1139],[89,1005],[112,871],[120,736],[127,602],[120,468],[110,334],[96,199],[90,65]],
      right:[[1182,1195],[1170,1054],[1149,914],[1127,773],[1121,633],[1130,492],[1147,351],[1175,211],[1185,70]]}},
  greenYellowPillow:{filename:'green-yellow-needlepoint-pillow.webp',width:1312,height:1199,textureKey:'greenYellowPillowTexture',aspectKey:'greenYellowPillowAspect',name:'Original green and yellow patterned needlepoint pillow',reference:'DFF4A256-4051-4C81-AD97-CAC98602FE44.webp',
    fabricBoundary:{bounds:[80,65,1237,1121],
      top:[[106,65],[245,82],[383,114],[522,123],[660,134],[799,132],[937,118],[1076,88],[1214,76]],
      bottom:[[80,1113],[225,1114],[369,1109],[514,1104],[659,1105],[803,1108],[948,1115],[1092,1121],[1237,1107]],
      left:[[80,1113],[91,982],[120,851],[141,720],[151,589],[148,458],[135,327],[105,196],[106,65]],
      right:[[1237,1107],[1220,978],[1185,849],[1166,720],[1152,592],[1146,463],[1165,334],[1203,205],[1214,76]]}},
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
    ctx.fillStyle=entry.fabricBoundary?'#252a30':'#e9d8ac';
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
