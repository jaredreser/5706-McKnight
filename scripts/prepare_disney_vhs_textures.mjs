// Prepare compact faithful package textures. This is not an application build.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createDisneyVHSAssets} from '../dist/js/disney-vhs-assets.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const assets=createDisneyVHSAssets(THREE,{
  useSourceScans:true,createCanvas:(w,h)=>canvas.createCanvas(w,h),loadImage:url=>canvas.loadImage(fileURLToPath(url)),
});
if(!await assets.ready)throw new Error(JSON.stringify(assets.failures));
const output=path.join(root,'dist/assets/disney-vhs');await fs.mkdir(output,{recursive:true});
const textures=[['original-spines.png',assets.disneyVHSSpinesTexture],['pinocchio-1986-front.png',assets.pinocchioVHSCoverTexture]];
const manifest=[];
for(const [filename,texture]of textures){
  const bytes=texture.image.toBuffer('image/png');await fs.writeFile(path.join(output,filename),bytes);
  manifest.push({filename,width:texture.image.width,height:texture.image.height,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
console.log(JSON.stringify({sourceImages:12,packagedTextures:manifest},null,2));
