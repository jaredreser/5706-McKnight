// Sample the two artworks in their own UV coordinates. The saturated red
// channel of the home movie carries most of the remaining feather detail.
// The light paper and the muted pigments are estimates for neutral lighting.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {homography} from './print-projection.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const input=process.argv[2],dest=process.argv[3]||path.join(root,'dist/assets/hall');
if(!input)throw new Error('Pass the directory containing IMG_0171.jpeg and IMG_0172.jpeg.');
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
await fs.mkdir(dest,{recursive:true});
const W=440,H=320;
const prints=[
  ['left','IMG_0171.jpeg',[[400,283],[1198,286],[1207,876],[406,863]]],
  ['right','IMG_0172.jpeg',[[369,303],[1346,235],[1396,903],[391,953]]],
];
const clamp=t=>Math.max(0,Math.min(1,t));
function blur(data,radius){
  const result=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){
    const x=i%W,y=Math.floor(i/W);
    let v=0,n=0;
    for(let j=-radius;j<=radius;j++)for(let k=-radius;k<=radius;k++){
      const u=x+k,t=y+j;
      if(u>=0&&u<W&&t>=0&&t<H){n++;v+=data[t*W+u];}
    }
    result[i]=v/n;
  }
  return result;
}
for(const [side,ref,corners] of prints){
  const im=await canvas.loadImage(path.join(input,ref)),h=homography(corners);
  if(im.width!==1536||im.height!==1152)throw new Error('Wrong frame size for '+ref);
  const surface=canvas.createCanvas(im.width,im.height),ctx=surface.getContext('2d');
  ctx.drawImage(im,0,0);
  const data=ctx.getImageData(0,0,im.width,im.height).data;
  const atlas=canvas.createCanvas(W,H),paint=atlas.getContext('2d'),img=paint.createImageData(W,H);
  const tone=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){
    const u=(i%W+.5)/W,v=(Math.floor(i/W)+.5)/H,d=h[6]*u+h[7]*v+1;
    const x=Math.round((h[0]*u+h[1]*v+h[2])/d),y=Math.round((h[3]*u+h[4]*v+h[5])/d);
    let value=0;
    // Average over the monitor dot pattern at each projected sample.
    for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
      const p=((y+j)*im.width+x+k)*4;
      value+=data[p]+.35*data[p+1]+.18*data[p+2];
    }
    tone[i]=value/81;
  }
  const low=blur(tone,1),broad=blur(low,7);
  for(let i=0;i<W*H;i++){
    const u=(i%W+.5)/W,v=(Math.floor(i/W)+.5)/H;
    const right=side==='right';
    const fade=clamp(Math.min(u-.062,.938-u,v-.09,.90-v)*10);
    const density=clamp(((right?267:275)-low[i]+(broad[i]-low[i])*1.5)/(right?120:163))*fade;
    const ink=Math.pow(density,right ? .72 : .81);
    const ground=clamp((v-.64)*9);
    const sky=clamp((v-.19)*7)*clamp((.71-v)*6)*fade;
    const paper=[245-sky*20,236-sky*8,211+sky*3],pigment=[66+ground*20,52+ground*34,41+ground*13];
    for(let c=0;c<3;c++)img.data[4*i+c]=Math.round(paper[c]*(1-ink)+pigment[c]*ink);
    img.data[4*i+3]=255;
  }
  paint.putImageData(img,0,0);
  await fs.writeFile(path.join(dest,'partridges-'+side+'.webp'),atlas.toBuffer('image/webp',94));
}
