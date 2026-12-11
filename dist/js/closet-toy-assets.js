/* Original locally hosted photographs for the 17 closet toys.
 * Source bytes are retained. UV windows select the complete figures without
 * repainting them; each shared source has one stable, size-limited GPU texture.
 */
import {toyPhotoCatalog,toyFigureCatalog} from './closet-toy-catalog.js';

export {toyPhotoCatalog,toyFigureCatalog};
export const closetToyArtwork=Object.fromEntries(toyFigureCatalog.map(item=>[item.id,{...item}]));

export function createClosetToyAssets(THREE,options={}){
  const artwork=Object.fromEntries(toyFigureCatalog.map(item=>[item.id,{...item,texture:null}]));
  const assets={toyArtwork:artwork,ready:Promise.resolve(false),textures:[]};
  const makeCanvas=options.createCanvas??((w,h)=>{
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
  });
  const loadImage=options.loadImage??(url=>new Promise((resolve,reject)=>{
    if(typeof Image==='undefined'){reject(new Error('Image loading unavailable'));return;}
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Toy photograph unavailable'));image.src=url;
  }));
  if(!options.createCanvas&&(typeof document==='undefined'||typeof Image==='undefined'))return assets;
  const pending=[];
  for(const photo of toyPhotoCatalog){
    const scale=Math.min(1,(photo.maxTextureEdge??512)/Math.max(photo.width,photo.height));
    const canvas=makeCanvas(Math.max(1,Math.round(photo.width*scale)),Math.max(1,Math.round(photo.height*scale))),ctx=canvas?.getContext('2d');
    if(!ctx)continue;
    ctx.fillStyle='#e7e0d3';ctx.fillRect(0,0,canvas.width,canvas.height);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    texture.name=`Childhood toy photograph: ${photo.id}`;texture.anisotropy=4;
    texture.userData={photoId:photo.id,loaded:false,photoBased:true};assets.textures.push(texture);
    for(const figure of toyFigureCatalog)if(figure.atlas===photo.id)artwork[figure.id].texture=texture;
    const url=new URL(`../assets/closet-toys/${photo.filename}`,import.meta.url).href;
    pending.push(Promise.resolve().then(()=>loadImage(url,photo)).then(image=>{
      const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
      if(width!==photo.width||height!==photo.height)throw new Error(`Unexpected toy photograph dimensions: ${photo.id}`);
      ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
      texture.needsUpdate=true;texture.userData.loaded=true;return true;
    }).catch(()=>{texture.userData.loaded=false;return false;}));
  }
  assets.ready=Promise.all(pending).then(results=>results.length===toyPhotoCatalog.length&&results.every(Boolean));
  return assets;
}
