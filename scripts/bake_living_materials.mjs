// Local UV samples of the bare stone and inset burl on the family dresser.
// No part of the contemporary room or mirror belongs to the game textures.
import {createRequire} from 'node:module';
import {homography} from './print-projection.mjs';
import path from 'node:path';
import fs from 'node:fs/promises';
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const base=new URL('../dist/assets/living/',import.meta.url);
const photo=await canvas.loadImage(path.join(process.argv[2],'IMG_0183.jpeg'));
if(photo.width!==1152||photo.height!==1536)throw Error('Unexpected size for the dresser reference');
const ctx=canvas.createCanvas(photo.width,photo.height).getContext('2d');
ctx.drawImage(photo,0,0);
const pixels=ctx.getImageData(0,0,photo.width,photo.height).data;
await fs.mkdir(base,{recursive:true});
for(const [name,w,h,coords,repeat] of [
  ['marble',768,360,[[386,748],[769,725],[806,796],[377,834]],[2,3]],
  ['burl',240,312,[[783,1011],[909,1000],[895,1233],[773,1242]],[1,1]]
]){
  const m=homography(coords),surface=canvas.createCanvas(w,h),out=surface.getContext('2d'),img=out.createImageData(w,h);
  const fold=v=>1-Math.abs(1-(v%2));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=fold((x+.5)*repeat[0]/w),v=fold((y+.5)*repeat[1]/h),den=m[6]*u+m[7]*v+1;
    const sx=Math.round((m[0]*u+m[1]*v+m[2])/den),sy=Math.round((m[3]*u+m[4]*v+m[5])/den);
    const i=(sy*photo.width+sx)*4,j=(y*w+x)*4;
    img.data.set(pixels.subarray(i,i+4),j);
  }
  out.putImageData(img,0,0);
  await fs.writeFile(new URL(name+'.webp',base),surface.toBuffer('image/webp',91));
}
