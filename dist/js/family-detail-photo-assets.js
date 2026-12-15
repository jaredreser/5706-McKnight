// Original supplied cover images and the matching vintage Care Bears print.
// UV selection belongs to each physical model; source photographs stay intact.
export const familyDetailArtwork={
  battleBones:{id:'battle-bones',textureKey:'battleBonesTexture',filename:'battle-bones.jpeg',width:1320,height:808,maxSize:1320,
    title:'Battle Bones collector’s carry case',source:'Jared’s supplied IMG_0391.jpeg'},
  household:{id:'household-packages',textureKey:'householdTexture',filename:'household-packages.webp',width:2048,height:2048,maxSize:2048,
    title:'Printed packaging and magazine covers',source:'docs/household-packaging.json'},
  poolPrint:{id:'1981-pool-print',textureKey:'poolPrint',filename:'pool-print.webp',width:1812,height:206,maxSize:1812,
    title:'White inflatable pool cartoon border',source:'Printed vinyl only, IMG_0382.jpeg'},
  officeFamily:{id:'office-family-photo',textureKey:'officeFamilyTexture',filename:'office-family.jpg',width:1152,height:1536,maxSize:1024,
    title:'Family photograph above the office telephone',source:'IMG_0379.jpeg'},
  chameleonBook:{id:'a-spell-for-chameleon',textureKey:'chameleonBookTexture',filename:'a-spell-for-chameleon.jpg',width:726,height:1222,maxSize:1024,
    title:'A Spell for Chameleon',source:'Jared’s supplied IMG_0304.jpeg',quad:[[2,3],[724,3],[724,1219],[2,1219]]},
  neverendingVHS:{id:'the-neverending-story-vhs',textureKey:'neverendingStoryVHSTexture',filename:'the-neverending-story-vhs.jpg',width:900,height:1200,maxSize:1024,
    title:'The NeverEnding Story',source:'Jared’s supplied IMG_0314.jpeg',quad:[[145,157],[773,86],[798,1161],[178,1133]]},
  careBearsRing:{id:'care-bears-swim-ring',textureKey:'careBearsRingTexture',filename:'care-bears-ring.jpg',width:1000,height:1000,maxSize:1024,
    title:'Original Care Bears inflatable-ring printing',source:'https://poshmark.com/listing/Vintage-Carebears-Inflatable-Ring-6951a20ddc3b460abebb18e6'},
};

export function createFamilyDetailAssets(THREE,options={}){
  const assets={textures:[],failures:[],ready:Promise.resolve(false)};
  for(const entry of Object.values(familyDetailArtwork))assets[entry.textureKey]=null;
  const makeCanvas=options.createCanvas??((width,height)=>{
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;return canvas;
  });
  const loadImage=options.loadImage??(url=>new Promise((resolve,reject)=>{
    if(typeof Image==='undefined'){reject(new Error('Image loading unavailable'));return;}
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Remembered object image unavailable'));image.src=url;
  }));
  if(!options.createCanvas&&(typeof document==='undefined'||typeof Image==='undefined'))return assets;
  const jobs=[];
  for(const entry of Object.values(familyDetailArtwork)){
    const scale=Math.min(1,entry.maxSize/Math.max(entry.width,entry.height));
    const canvas=makeCanvas(Math.round(entry.width*scale),Math.round(entry.height*scale)),ctx=canvas?.getContext('2d');
    if(!ctx){assets.failures.push({id:entry.id,message:'Canvas unavailable'});continue;}
    ctx.fillStyle=entry.id==='care-bears-swim-ring'?'#3568c3':'#e9e4d8';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const texture=new THREE.CanvasTexture(canvas);texture.name=entry.title;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    texture.userData={photoBased:true,id:entry.id,source:entry.source,loaded:false};
    assets[entry.textureKey]=texture;assets.textures.push(texture);
    jobs.push(Promise.resolve().then(()=>loadImage(new URL(`../assets/family-detail-photos/${entry.filename}`,import.meta.url).href,entry)).then(image=>{
      const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
      if(width!==entry.width||height!==entry.height)throw new Error('Unexpected source image dimensions');
      ctx.drawImage(image,0,0,canvas.width,canvas.height);texture.needsUpdate=true;texture.userData.loaded=true;return true;
    }).catch(error=>{assets.failures.push({id:entry.id,message:error.message});return false;}));
  }
  assets.ready=Promise.all(jobs).then(results=>results.length===Object.keys(familyDetailArtwork).length&&results.every(Boolean));
  return assets;
}
