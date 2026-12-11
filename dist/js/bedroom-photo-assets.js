// Only the isolated wall artwork is shipped. The family portraits remain
// reference material, outside the public site's source and asset bundle.
export const airplaneArtwork={
  url:new URL('../assets/bedroom/airplane-needlepoint.webp',import.meta.url),
  width:256,
  height:840,
  reference:'IMG_9963(1).jpeg',
  description:'Four unobstructed upper airplanes extracted from the supplied family photograph',
};

export const comicArtwork={
  timeMachine:{url:new URL('../assets/comics/the-time-machine.webp',import.meta.url),width:384,height:562,title:'The Time Machine',textureKey:'timeMachineTexture'},
  offOnAComet:{url:new URL('../assets/comics/off-on-a-comet.webp',import.meta.url),width:384,height:564,title:'Off on a Comet',textureKey:'offOnACometTexture'},
};

export function createBedroomPhotoAssets(THREE){
  const assets={airplaneTexture:null,airplaneAspect:airplaneArtwork.width/airplaneArtwork.height,timeMachineTexture:null,offOnACometTexture:null,ready:Promise.resolve(false)};
  if(typeof document==='undefined'||typeof Image==='undefined')return assets;
  const pending=[];
  function loadTexture(info,key,name){
    const canvas=document.createElement('canvas');canvas.width=info.width;canvas.height=info.height;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.fillStyle='#d9cbb0';ctx.fillRect(0,0,canvas.width,canvas.height);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    texture.name=name;texture.userData={reference:info.reference||info.url.pathname};
    assets[key]=texture;
    pending.push(new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>{
        canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
        ctx.drawImage(image,0,0);texture.needsUpdate=true;
        texture.userData.loaded=true;resolve(true);
      };
      image.onerror=()=>{texture.userData.loaded=false;resolve(false);};
      image.src=info.url.href;
    }));
  }
  loadTexture(airplaneArtwork,'airplaneTexture','Photographed airplane needlepoint');
  for(const info of Object.values(comicArtwork))loadTexture(info,info.textureKey,`Printed cover: ${info.title}`);
  assets.ready=Promise.all(pending).then(results=>results.every(Boolean));
  return assets;
}
