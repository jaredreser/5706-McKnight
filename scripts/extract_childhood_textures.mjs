/** UV samples for isolated printed surfaces. Run with a local directory
 * containing the video frames and the supplied Alphie reference. Only the interior of each
 * surface is bundled. The full footage stays outside the web build.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const inputDirectory=process.argv[2];
if(!inputDirectory)throw new Error('Pass the directory containing IMG_0160.jpeg, IMG_0162.jpeg, IMG_0164.jpeg and IMG_0256.jpeg.');
const outputDirectory=path.resolve(process.argv[3]||path.join(root,'dist/assets/bedroom'));
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}

// Source coordinates are original-image pixels, clockwise TL, TR, BR, BL.
// The output aspects follow the visible pieces; they are not physical surveys.
const robot={source:'IMG_0256.jpeg',size:[1320,1170],gain:[1,1,1]};
const crops=[
  // Just the printed parts of the toy. All plastic parts and buttons are meshes.
  {...robot,file:'alphie-display.webp',corners:[[517,142],[827,137],[824,344],[525,351]],width:310,height:210},
  {...robot,file:'alphie-addition.webp',corners:[[517,533],[847,527],[858,910],[522,915]],width:336,height:384},
  {...robot,file:'alphie-tab.webp',corners:[[517,395],[841,389],[844,465],[516,470]],width:330,height:76},
  {file:'east-bulletin.webp',source:'IMG_0160.jpeg',corners:[[396,158],[1033,173],[1040,661],[397,733]],width:650,height:531,gain:[.985,1.06,1.23]},
  {file:'north-painting.webp',source:'IMG_0162.jpeg',corners:[[489,71],[737,76],[749,463],[503,496]],width:250,height:404,gain:[.99,1.04,1.11]},
  {file:'smu-standee.webp',source:'IMG_0164.jpeg',corners:[[1020,230],[1160,230],[1160,551],[1020,551]],width:141,height:322,gain:[1.10,1.23,1.41]},
];
function homography(corners){
  const equations=[];
  for(const [[u,v],[x,y]] of [[[0,0],corners[0]],[[1,0],corners[1]],[[1,1],corners[2]],[[0,1],corners[3]]]){
    equations.push([u,v,1,0,0,0,-x*u,-x*v,x]);
    equations.push([0,0,0,u,v,1,-y*u,-y*v,y]);
  }
  for(let i=0;i<8;i++){
    let pivot=i;for(let r=i+1;r<8;r++)if(Math.abs(equations[r][i])>Math.abs(equations[pivot][i]))pivot=r;
    [equations[i],equations[pivot]]=[equations[pivot],equations[i]];
    const divisor=equations[i][i];
    if(Math.abs(divisor)<1e-12)throw new Error('Degenerate crop quadrilateral.');
    for(let c=i;c<=8;c++)equations[i][c]/=divisor;
    for(let r=0;r<8;r++)if(r!==i){const factor=equations[r][i];for(let c=i;c<=8;c++)equations[r][c]-=factor*equations[i][c];}
  }
  return equations.map(row=>row[8]);
}

const loaded=new Map();
await fs.mkdir(outputDirectory,{recursive:true});
for(const crop of crops){
  if(!loaded.has(crop.source)){
    const bytes=await fs.readFile(path.join(inputDirectory,crop.source));
    const original=await canvas.loadImage(bytes);
    const [w,h]=crop.size||[1536,1152];
    if(original.width!==w||original.height!==h)throw new Error('Unexpected source dimensions for '+crop.source);
    const surface=canvas.createCanvas(original.width,original.height),context=surface.getContext('2d');
    context.drawImage(original,0,0);
    loaded.set(crop.source,{width:original.width,height:original.height,pixels:context.getImageData(0,0,original.width,original.height).data});
  }
  const source=loaded.get(crop.source),h=homography(crop.corners);
  const output=canvas.createCanvas(crop.width,crop.height),context=output.getContext('2d');
  const image=context.createImageData(crop.width,crop.height);
  for(let y=0;y<crop.height;y++)for(let x=0;x<crop.width;x++){
    const u=x/(crop.width-1),v=y/(crop.height-1),den=h[6]*u+h[7]*v+1;
    const sx=(h[0]*u+h[1]*v+h[2])/den,sy=(h[3]*u+h[4]*v+h[5])/den;
    const x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0,offset=(y*crop.width+x)*4;
    if(x0<0||y0<0||x0+1>=source.width||y0+1>=source.height)throw new Error('Crop samples outside source photograph.');
    for(let c=0;c<3;c++){
      const at=(xx,yy)=>source.pixels[(yy*source.width+xx)*4+c];
      image.data[offset+c]=Math.round(crop.gain[c]*(at(x0,y0)*(1-fx)*(1-fy)+at(x0+1,y0)*fx*(1-fy)+at(x0,y0+1)*(1-fx)*fy+at(x0+1,y0+1)*fx*fy));
    }
    image.data[offset+3]=255;
  }
  context.putImageData(image,0,0);
  const bytes=output.toBuffer('image/webp',94);
  await fs.writeFile(path.join(outputDirectory,crop.file),bytes);
}
