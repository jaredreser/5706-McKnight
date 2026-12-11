// Only the isolated wall artwork is shipped. The family portraits remain
// reference material, outside the public site's source and asset bundle.
export const airplaneArtwork={
  url:new URL('../assets/bedroom/airplane-needlepoint.webp',import.meta.url),
  width:256,
  height:840,
  reference:'IMG_9963(1).jpeg',
  description:'Four unobstructed upper airplanes extracted from the supplied family photograph',
};

export function createBedroomPhotoAssets(THREE){
  const assets={airplaneTexture:null,airplaneAspect:airplaneArtwork.width/airplaneArtwork.height,ready:Promise.resolve(false)};
  if(typeof document==='undefined'||typeof Image==='undefined')return assets;
  const canvas=document.createElement('canvas');canvas.width=airplaneArtwork.width;canvas.height=airplaneArtwork.height;
  const ctx=canvas.getContext('2d');if(!ctx)return assets;
  ctx.fillStyle='#d9cbb0';ctx.fillRect(0,0,canvas.width,canvas.height);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.name='Photographed airplane needlepoint';texture.userData={reference:airplaneArtwork.reference};
  assets.airplaneTexture=texture;
  assets.ready=new Promise(resolve=>{
    const image=new Image();
    image.onload=()=>{
      canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
      ctx.drawImage(image,0,0);texture.needsUpdate=true;
      texture.userData.loaded=true;resolve(true);
    };
    image.onerror=()=>{texture.userData.loaded=false;resolve(false);};
    image.src=airplaneArtwork.url.href;
  });
  return assets;
}
