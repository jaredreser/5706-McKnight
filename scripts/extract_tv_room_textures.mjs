/** Faithful photographic texture extraction requested by Jared.
 * Only the selected drawing/pillow pixels are published. No repainting,
 * inpainting, color replacement, people, or complete album photographs.
 * Usage: node scripts/extract_tv_room_textures.mjs /path/to/reference-photos [output-directory]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const inputDirectory=process.argv[2];
if(!inputDirectory)throw new Error('Pass the directory containing IMG_9961.jpeg and IMG_9946.jpeg.');
const outputDirectory=path.resolve(process.argv[3]||path.join(root,'dist/assets/tv-room'));
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

// Source coordinates are original-image pixels, clockwise TL, TR, BR, BL.
// The output aspects follow the visible pieces; they are not physical surveys.
const crops=[
  {key:'drawingPortraitTexture',file:'drawing-portrait.webp',source:'IMG_9961.jpeg',sourceDimensions:[1536,1152],
    corners:[[185,157],[435,166],[449,533],[177,530]],width:192,height:272,
    coverage:'Left portrait-format childhood drawing: dark smiling figure, purple cheeks and green/blue marks. Curled outer paper margins are trimmed.',
    limit:'Paper curvature and photographed lighting remain visible; no missing marks have been added.'},
  {key:'drawingLandscapeTexture',file:'drawing-landscape.webp',source:'IMG_9961.jpeg',sourceDimensions:[1536,1152],
    corners:[[538,170],[1038,174],[1050,518],[551,534]],width:384,height:272,
    coverage:'Middle landscape-format childhood drawing with pale colored marks and dark face at upper right. The crop follows the inside of the visible sheet.',
    limit:'The sheet is slightly curled and the album photograph has glare; both remain in the original pixels.'},
  {key:'drawingAbstractTexture',file:'drawing-abstract.webp',source:'IMG_9961.jpeg',sourceDimensions:[1536,1152],
    corners:[[1123,223],[1448,221],[1458,469],[1131,478]],width:256,height:200,
    coverage:'Right childhood painting with turquoise, green, yellow, orange and dark strokes, cropped just inside its visible edges.',
    limit:'Peripheral paper edges are trimmed; the photographed brush marks and colors are retained.'},
  {key:'fishPillowTexture',file:'fish-pillow.webp',source:'IMG_9946.jpeg',sourceDimensions:[1152,1536],
    corners:[[682,477],[893,451],[964,663],[720,686]],width:208,height:200,
    coverage:'Broad visible center/right area of the dark fish-pattern pillow behind the seated people, including the visible cream and gold fish motifs.',
    limit:'The left edge is partly obscured by hair and the child. That edge is excluded, not reconstructed, mirrored or extended. The photograph does not establish the pillow back or a complete fabric repeat.'},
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

const loaded=new Map(),outputs=[];
await fs.mkdir(outputDirectory,{recursive:true});
for(const crop of crops){
  if(!loaded.has(crop.source)){
    const bytes=await fs.readFile(path.join(inputDirectory,crop.source));
    const original=await canvas.loadImage(bytes);
    if(original.width!==crop.sourceDimensions[0]||original.height!==crop.sourceDimensions[1])throw new Error('Unexpected source dimensions for '+crop.source);
    const surface=canvas.createCanvas(original.width,original.height),context=surface.getContext('2d');
    context.drawImage(original,0,0);
    loaded.set(crop.source,{width:original.width,height:original.height,pixels:context.getImageData(0,0,original.width,original.height).data,sha256:sha256(bytes)});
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
      image.data[offset+c]=Math.round(at(x0,y0)*(1-fx)*(1-fy)+at(x0+1,y0)*fx*(1-fy)+at(x0,y0+1)*(1-fx)*fy+at(x0+1,y0+1)*fx*fy);
    }
    image.data[offset+3]=255;
  }
  context.putImageData(image,0,0);
  const bytes=output.toBuffer('image/webp',94);
  await fs.writeFile(path.join(outputDirectory,crop.file),bytes);
  outputs.push({key:crop.key,file:crop.file,url:'assets/tv-room/'+crop.file,
    sourceFile:crop.source,sourceSha256:source.sha256,sourceDimensions:crop.sourceDimensions,
    sourceQuadrilateral:crop.corners,cornerOrder:['top-left','top-right','bottom-right','bottom-left'],
    width:crop.width,height:crop.height,aspect:crop.width/crop.height,bytes:bytes.length,sha256:sha256(bytes),
    coverage:crop.coverage,limitations:crop.limit,peopleIncluded:false,albumBordersIncluded:false});
}
const provenance={version:1,
  method:'Original photographed pixels, perspective-rectified with an inverse homography and bilinear resampling, then encoded as WebP quality 94.',
  colorTreatment:'Original photographic colors, illumination, softness and glare retained. No color enhancement or generated content.',
  aspectNote:'Output ratios estimate the visible photographed pieces. They are not measurements of the original paper or the complete pillow.',
  originalPhotosPublished:false,peopleIncluded:false,albumBordersIncluded:false,unseenContentReconstructed:false,
  sources:[...loaded].map(([file,s])=>({file,width:s.width,height:s.height,sha256:s.sha256})),outputs};
await fs.writeFile(path.join(outputDirectory,'sources.json'),JSON.stringify(provenance,null,2)+'\n');
console.log(JSON.stringify({outputDirectory,textures:outputs.map(({file,width,height,aspect,bytes,sha256})=>({file,width,height,aspect,bytes,sha256})),totalBytes:outputs.reduce((n,o)=>n+o.bytes,0)}));
