// Isolated wall artwork and printed covers are loaded once for the room.
// Complete family photographs have a separate television-only slideshow.
export const airplaneArtwork={
  url:new URL('../assets/bedroom/airplane-needlepoint.webp',import.meta.url),
  width:256,
  height:840,
  reference:'IMG_9963(1).jpeg',
  description:'Four unobstructed upper airplanes extracted from the supplied family photograph',
};

export const bedroomFolkPainting={
  url:new URL('../assets/bedroom/folk-painting-1987.webp',import.meta.url),
  filename:'folk-painting-1987.webp',
  width:1616,
  height:973,
  reference:'IMG_0055.jpeg',
  textureKey:'folkPaintingTexture',
  name:'1987 bedroom village painting reconstructed from the family photograph',
  placeholder:'#302824',
  evidence:{
    sources:['IMG_0055.jpeg','IMG_9955.jpeg','IMG_9956.jpeg'],
    confirmedYear:1987,
    treatment:'Reference-guided image reconstruction of the specific photographed artwork, with a straight-on view and no room, child, glare or added frame.',
    observed:['navy sky strip','uneven pale clouds','orange sun','dark brown ground','pale green, teal and mustard trees','cream figures with red and patterned clothing','left and right village buildings','large green leaves and yellow motifs','gray and brown animals'],
    uncertain:'The small lower area hidden by the child, the cropped top edge and the flash-obscured patch are reconstructed. This is a close visual recreation, not an exact recovery of hidden original pixels. The artwork\'s 1981 presence follows the existing shared-era interpretation; this photograph confirms 1987 only.',
  },
};

export const comicArtwork={
  timeMachine:{url:new URL('../assets/comics/the-time-machine.webp',import.meta.url),width:384,height:562,title:'The Time Machine',textureKey:'timeMachineTexture'},
  offOnAComet:{url:new URL('../assets/comics/off-on-a-comet.webp',import.meta.url),width:384,height:564,title:'Off on a Comet',textureKey:'offOnACometTexture'},
};

// Isolated planes for the three linked frame openings and the painted fabric.
export const lacquerBoxArt={
  name:'Russian lacquer box miniature',textureKey:'lacquerBoxTexture',
  url:new URL('../assets/bedroom/russian-box-lid.webp',import.meta.url),
  width:384,height:240,reference:'IMG_0124.jpeg',placeholder:'#908231',
  corners:[[490,282],[1141,362],[1070,754],[424,694]],
};

export const keepsakeArt=[
  ['great-grandmother',246,288,'greatGrandmother'],['paternal-grandparents',272,252,'paternalGrandparents'],
  ['maternal-grandfather',122,192,'maternalGrandfather'],['painted-cotton',452,774,'paintedCotton'],
].map(([name,width,height,textureKey])=>({name,width,height,textureKey,
  reference:textureKey==='paintedCotton'?'IMG_0113.jpeg':'IMG_0112.jpeg',
  url:new URL('../assets/bedroom/'+name+'.webp',import.meta.url)}));

export const deskPainting={
  name:'Sun, palms and rainbow above the childhood desk',textureKey:'deskPaintingTexture',
  filename:'desk-painting.webp',url:new URL('../assets/bedroom/desk-painting.webp',import.meta.url),
  width:1086,height:1448,reference:'9C26219F-A020-468E-8BB1-EB2215DAB27A.webp',placeholder:'#e7bf6e',
};

export const bedroomVideoArt=[
  ['Alphie printed face','alphieFace','alphie-display.webp',310,210,'IMG_0256.jpeg'],
  ['Alphie arithmetic activity','alphieCard','alphie-addition.webp',336,384,'IMG_0256.jpeg'],
  ['Alphie card heading','alphieTab','alphie-tab.webp',330,76,'IMG_0256.jpeg'],
  ['Bulletin board over the bed','boardArt','east-bulletin.webp',650,531,'IMG_0160.jpeg'],
  ['SMU football photo','footballArt','smu-standee.webp',141,322,'IMG_0164.jpeg'],
].map(([name,textureKey,filename,width,height,reference])=>({name,textureKey,filename,width,height,reference,url:new URL('../assets/bedroom/'+filename,import.meta.url)})).concat(deskPainting);

export function createBedroomPhotoAssets(THREE, additionalArtwork = []){
  const assets={airplaneTexture:null,airplaneAspect:airplaneArtwork.width/airplaneArtwork.height,folkPaintingTexture:null,folkPaintingAspect:bedroomFolkPainting.width/bedroomFolkPainting.height,timeMachineTexture:null,offOnACometTexture:null,ready:Promise.resolve(false)};
  if(typeof document==='undefined'||typeof Image==='undefined')return assets;
  const pending=[];
  function loadTexture(info,key,name){
    const canvas=document.createElement('canvas');canvas.width=info.width;canvas.height=info.height;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.fillStyle=info.placeholder||'#d9cbb0';ctx.fillRect(0,0,canvas.width,canvas.height);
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
  loadTexture(bedroomFolkPainting,bedroomFolkPainting.textureKey,bedroomFolkPainting.name);
  for(const info of Object.values(comicArtwork))loadTexture(info,info.textureKey,`Printed cover: ${info.title}`);
  for (const art of [...keepsakeArt,lacquerBoxArt,...additionalArtwork]) loadTexture(art, art.textureKey, art.name);
  assets.ready=Promise.all(pending).then(results=>results.every(Boolean));
  return assets;
}
