/* One continuous white-background scene for the complete remembered collection.
 * Reference photographs remain in the provenance catalog, but only this single
 * scene texture is loaded by the game. Its identity stays fixed across eras.
 */
import {toyPhotoCatalog,toyFigureCatalog,toySceneArtwork} from './closet-toy-catalog.js';
export {toyPhotoCatalog,toyFigureCatalog,toySceneArtwork};
export const closetToyArtwork=Object.fromEntries(toyFigureCatalog.map(item=>[item.id,{...item}]));

export function createClosetToyAssets(THREE,options={}){
  const assets={toySceneTexture:null,toySceneArtwork,ready:Promise.resolve(false),textures:[]};
  const makeCanvas=options.createCanvas??((w,h)=>{
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
  });
  const loadImage=options.loadImage??(url=>new Promise((resolve,reject)=>{
    if(typeof Image==='undefined'){reject(new Error('Image loading unavailable'));return;}
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Toy scene unavailable'));image.src=url;
  }));
  if(!options.createCanvas&&(typeof document==='undefined'||typeof Image==='undefined'))return assets;
  const canvas=makeCanvas(toySceneArtwork.canvasWidth,toySceneArtwork.canvasHeight),ctx=canvas?.getContext('2d');
  if(!ctx)return assets;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.name='Complete childhood toy collection on white';texture.anisotropy=4;
  texture.userData={photoId:'unified-toy-scene',loaded:false,photoBased:true,collectionMembers:toyFigureCatalog.map(f=>f.id)};
  assets.toySceneTexture=texture;assets.textures.push(texture);
  const url=new URL(`../assets/closet-toys/${toySceneArtwork.filename}`,import.meta.url).href;
  assets.ready=Promise.resolve().then(()=>loadImage(url,toySceneArtwork)).then(image=>{
    const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
    if(width!==toySceneArtwork.width||height!==toySceneArtwork.height)throw new Error('Unexpected unified toy scene dimensions');
    const scale=Math.min(canvas.width/width,canvas.height/height),w=width*scale,h=height*scale;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
    texture.needsUpdate=true;texture.userData.loaded=true;return true;
  }).catch(()=>false);
  return assets;
}
