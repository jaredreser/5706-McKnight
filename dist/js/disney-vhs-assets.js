import {disneyVHSCatalog,pinocchioVHSArtwork} from './disney-vhs-catalog.js';
export {disneyVHSCatalog,pinocchioVHSArtwork};

// The game loads two compact textures sampled from original package scans.
// All eleven spines share one texture/material; Pinocchio has a full front.
// Source mode is used only by the preparation script and offline verification.
const atlasWidth=1024,atlasHeight=512,slotWidth=92,padding=6;
const labelWidth=80,labelHeight=500;
function spineRect(slot){
  const x=slot*slotWidth+padding;
  return [x/atlasWidth,padding/atlasHeight,(x+labelWidth)/atlasWidth,(padding+labelHeight)/atlasHeight];
}

export function createDisneyVHSAssets(THREE,options={}){
  const assets={
    disneyVHSSpinesTexture:null,pinocchioVHSCoverTexture:null,pinocchioVHSCoverRect:[0,0,1,1],
    disneyVHSCases:disneyVHSCatalog.map((item,index)=>({...item,spineRect:spineRect(index)})),
    pinocchioVHSCase:{...pinocchioVHSArtwork,spineRect:spineRect(10)},
    ready:Promise.resolve(false),textures:[],failures:[],
  };
  const makeCanvas=options.createCanvas??((width,height)=>{
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;return canvas;
  });
  const loadImage=options.loadImage??(url=>new Promise((resolve,reject)=>{
    if(typeof Image==='undefined'){reject(new Error('Image loading unavailable'));return;}
    const image=new Image();image.onload=()=>resolve(image);
    image.onerror=()=>reject(new Error('VHS package image unavailable'));image.src=url;
  }));
  if(!options.createCanvas&&(typeof document==='undefined'||typeof Image==='undefined'))return assets;
  const atlas=makeCanvas(atlasWidth,atlasHeight),cover=makeCanvas(320,512);
  const atlasContext=atlas?.getContext('2d'),coverContext=cover?.getContext('2d');
  if(!atlasContext||!coverContext)return assets;
  for(const [ctx,canvas]of [[atlasContext,atlas],[coverContext,cover]]){
    ctx.fillStyle='#efebe0';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  }
  function texture(canvas,name){
    const value=new THREE.CanvasTexture(canvas);value.colorSpace=THREE.SRGBColorSpace;
    value.name=name;value.anisotropy=4;value.userData={photoBased:true,loaded:false,loadedItems:[]};
    assets.textures.push(value);return value;
  }
  const atlasTexture=texture(atlas,'Original Disney VHS spine scans');
  const coverTexture=texture(cover,'Pinocchio original 1986 VHS front');
  assets.disneyVHSSpinesTexture=atlasTexture;assets.pinocchioVHSCoverTexture=coverTexture;
  assets.pinocchioVHSCase.spineTexture=atlasTexture;
  if(!options.useSourceScans){
    const packed=[
      {id:'disney-vhs-spines',filename:'original-spines.png',canvas:atlas,ctx:atlasContext,texture:atlasTexture,
        members:[...disneyVHSCatalog.map(item=>item.id),pinocchioVHSArtwork.id]},
      {id:'pinocchio-front',filename:'pinocchio-1986-front.png',canvas:cover,ctx:coverContext,texture:coverTexture,
        members:[pinocchioVHSArtwork.id]},
    ];
    assets.ready=Promise.all(packed.map(async entry=>{
      try{
        const image=await loadImage(new URL(`../assets/disney-vhs/${entry.filename}`,import.meta.url).href,entry);
        const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
        if(width!==entry.canvas.width||height!==entry.canvas.height)throw new Error('Unexpected packed VHS texture dimensions');
        entry.ctx.drawImage(image,0,0);entry.texture.needsUpdate=true;
        entry.texture.userData.loaded=true;entry.texture.userData.loadedItems=entry.members;return true;
      }catch(error){assets.failures.push({id:entry.id,message:error.message});return false;}
    })).then(results=>results.every(Boolean));
    return assets;
  }
  const jobs=[...disneyVHSCatalog.map((item,slot)=>({item,art:item.spine,slot})),
    {item:pinocchioVHSArtwork,art:pinocchioVHSArtwork.spine,slot:10},
    {item:pinocchioVHSArtwork,art:pinocchioVHSArtwork.front,front:true}];
  assets.ready=Promise.all(jobs.map(async({item,art,slot,front})=>{
    try{
      const url=new URL(`../../references/disney-vhs/${art.filename}`,import.meta.url).href;
      const image=await loadImage(url,{...item,...art});
      const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
      if(width!==art.width||height!==art.height)throw new Error('Unexpected VHS scan dimensions');
      const [x0,y0,x1,y1]=art.crop;
      if(x0<0||y0<0||x1>width||y1>height||x1<=x0||y1<=y0)throw new Error('Invalid VHS scan sampling rectangle');
      if(front){
        coverContext.drawImage(image,x0,y0,x1-x0,y1-y0,0,0,cover.width,cover.height);
        coverTexture.needsUpdate=true;coverTexture.userData.loaded=true;coverTexture.userData.loadedItems.push(item.id);
      }else{
        // Pad every slot with its own edge pixels to avoid adjacent-title bleed
        // at distant mip levels. This samples the scan without repainting it.
        const dx=slot*slotWidth+padding,dy=padding;
        atlasContext.drawImage(image,x0,y0,x1-x0,y1-y0,dx,dy,labelWidth,labelHeight);
        atlasContext.drawImage(image,x0,y0,1,y1-y0,dx-padding,dy,padding,labelHeight);
        atlasContext.drawImage(image,x1-1,y0,1,y1-y0,dx+labelWidth,dy,padding,labelHeight);
        atlasContext.drawImage(image,x0,y0,x1-x0,1,dx,0,labelWidth,padding);
        atlasContext.drawImage(image,x0,y1-1,x1-x0,1,dx,dy+labelHeight,labelWidth,padding);
        atlasTexture.needsUpdate=true;atlasTexture.userData.loadedItems.push(item.id);
        atlasTexture.userData.loaded=atlasTexture.userData.loadedItems.length===11;
      }
      return true;
    }catch(error){assets.failures.push({id:item.id,face:front?'front':'spine',message:error.message});return false;}
  })).then(results=>results.every(Boolean));
  return assets;
}
