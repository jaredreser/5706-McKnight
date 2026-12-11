/** Deterministic extraction requested by Jared: preserve the visible photograph,
 * not an invented replacement for the needlepoint. The lower-right of the full
 * panel is occluded, so this crop contains its four unobstructed upper airplanes.
 * Usage: node scripts/extract_bedroom_artwork.mjs /path/to/IMG_9963\(1\).jpeg
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const input=process.argv[2];if(!input)throw new Error('Pass the original airplane needlepoint photograph.');
const require=createRequire(import.meta.url);
let canvas;try{canvas=require('@napi-rs/canvas');}catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const sourceBytes=await fs.readFile(input),original=await canvas.loadImage(sourceBytes);
if(original.width!==1152||original.height!==1536)throw new Error('Expected the supplied 1152 × 1536 photograph.');
const source=canvas.createCanvas(original.width,original.height),sc=source.getContext('2d');sc.drawImage(original,0,0);
const pixels=sc.getImageData(0,0,original.width,original.height).data;
const corners=[[318,154],[551,161],[559,932],[324,926]];
const width=256,height=840;
// Map normalized destination coordinates to the four photographed art corners.
const equations=[];
for(const [[u,v],[x,y]] of [[[0,0],corners[0]],[[1,0],corners[1]],[[1,1],corners[2]],[[0,1],corners[3]]]){
  equations.push([u,v,1,0,0,0,-x*u,-x*v,x]);
  equations.push([0,0,0,u,v,1,-y*u,-y*v,y]);
}
for(let i=0;i<8;i++){
  let pivot=i;for(let r=i+1;r<8;r++)if(Math.abs(equations[r][i])>Math.abs(equations[pivot][i]))pivot=r;
  [equations[i],equations[pivot]]=[equations[pivot],equations[i]];
  const d=equations[i][i];if(Math.abs(d)<1e-12)throw new Error('Degenerate crop quadrilateral.');
  for(let c=i;c<=8;c++)equations[i][c]/=d;
  for(let r=0;r<8;r++)if(r!==i){const a=equations[r][i];for(let c=i;c<=8;c++)equations[r][c]-=a*equations[i][c];}
}
const h=equations.map(row=>row[8]);
const out=canvas.createCanvas(width,height),ctx=out.getContext('2d'),data=ctx.createImageData(width,height);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/(width-1),v=y/(height-1),den=h[6]*u+h[7]*v+1;
  const sx=(h[0]*u+h[1]*v+h[2])/den,sy=(h[3]*u+h[4]*v+h[5])/den;
  const x0=Math.floor(sx),y0=Math.floor(sy),fx=sx-x0,fy=sy-y0,index=(y*width+x)*4;
  for(let c=0;c<3;c++){
    const at=(xx,yy)=>pixels[(yy*original.width+xx)*4+c];
    data.data[index+c]=Math.round(at(x0,y0)*(1-fx)*(1-fy)+at(x0+1,y0)*fx*(1-fy)+at(x0,y0+1)*(1-fx)*fy+at(x0+1,y0+1)*fx*fy);
  }
  data.data[index+3]=255;
}
ctx.putImageData(data,0,0);
const directory=path.join(root,'dist/assets/bedroom');await fs.mkdir(directory,{recursive:true});
const output=path.join(directory,'airplane-needlepoint.webp');
await fs.writeFile(output,out.toBuffer('image/webp',100));
const provenance={reference:'IMG_9963(1).jpeg',sourceSha256:createHash('sha256').update(sourceBytes).digest('hex'),originalDimensions:[original.width,original.height],sourceQuadrilateral:corners,outputDimensions:[width,height],method:'Perspective-rectified photographic pixels with bilinear resampling. No generated or repainted content.',coverage:'Four upper airplanes, the largest complete unobstructed section. The two lower airplanes and occluded corner are outside this crop.',peopleIncluded:false};
await fs.writeFile(path.join(directory,'airplane-needlepoint-source.json'),JSON.stringify(provenance,null,2)+'\n');
console.log(JSON.stringify({output,width,height,bytes:(await fs.stat(output)).size,...provenance}));
