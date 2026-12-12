/** Photographic assets for the existing television slideshow.
 * Usage: node scripts/prepare_tv_slideshow.mjs /path/to/original-uploads [--append] [--verify]
 * --verify checks source hashes, reproducible output bytes, dimensions, manifest
 * and catalog without writing files. Original uploads are always read-only.
 * --append retains and verifies existing assets whose originals are unavailable,
 * then prepares new sources. It never regenerates an already recorded asset.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceDirectory=process.argv[2],verifyOnly=process.argv.includes('--verify'),appendOnly=process.argv.includes('--append');
if(!sourceDirectory)throw new Error('Pass the directory containing the original house photographs.');
if(process.argv.slice(3).some(value=>!['--verify','--append'].includes(value)))throw new Error('Only --append and --verify are supported after the input directory.');
const outputDirectory=path.join(root,'dist/assets/tv-slideshow');
const catalogPath=path.join(root,'dist/js/tv-photo-catalog.js');
const manifestPath=path.join(outputDirectory,'manifest.json');
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const maxEdge=960,quality=86;

// Jared authorized manual border cropping. Only these explicitly listed
// prints are rectified. Append mode preserves every previously recorded asset.
// Points are observed source-pixel print corners, inset a few pixels to exclude
// the surrounding desk/speaker. Print aspect ratios are visual estimates.
const photoCrops=new Map([
  ['IMG_0040.jpeg',[[13,137],[1458,155],[1318,984],[140,999]]],
  ['IMG_0041.jpeg',[[40,187],[1511,134],[1433,1032],[150,1098]]],
  ['IMG_0042.jpeg',[[42,137],[1484,112],[1436,991],[155,1067]]],
  ['IMG_0043.jpeg',[[2,177],[1486,160],[1431,1079],[75,1149]]],
  ['IMG_0044.jpeg',[[2,139],[1432,146],[1339,1016],[93,1036]]],
  ['IMG_0045.jpeg',[[2,264],[1468,252],[1348,950],[59,964]]],
  ['IMG_0046.jpeg',[[100,385],[877,376],[839,1332],[196,1360]]],
  ['IMG_0055.jpeg',[[2,46],[1533,3],[1533,1036],[155,1083]]],
  ['IMG_0051.jpeg',[[2,138],[1409,104],[1332,973],[94,1071]]],
  ['IMG_0056.jpeg',[[255,59],[833,54],[805,1135],[334,1150]]],
  ['IMG_0053.jpeg',[[34,152],[1484,128],[1394,996],[131,1070]]],
  ['IMG_0048(1).jpeg',[[2,124],[1075,108],[902,1345],[160,1366]]],
  ['IMG_0049.jpeg',[[2,128],[1477,134],[1395,1014],[104,1091]]],
]);
// Keep every earlier print preparation byte-for-byte reproducible. Source-specific
// dimensions and scope distinguish portrait prints and already-clipped edges.
const photoCropFormats=new Map([
  ['IMG_0046.jpeg',{sourceWidth:1152,sourceHeight:1536,width:640,height:960,
    outputAspectRatio:[2,3],aspectBasis:'Visual estimate of the portrait print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the print boundaries. Original photographed adult, baby, blue front doors and 5706 address retained. No invented pixels, recoloring or retouching.'}],
  ['IMG_0055.jpeg',{sourceWidth:1536,sourceHeight:1152,width:960,height:640,
    outputAspectRatio:[3,2],aspectBasis:'Visual estimate of the landscape print, not a measured original size.',
    scope:'Surrounding modern speaker, desktop and dark margin removed at the visible print boundaries. Jared, the 1987 bedroom painting, headboard shelves, lamp and keepsakes retain their photographed appearance. Some print edges were already outside the uploaded frame and are not reconstructed. No invented pixels, recoloring or retouching.'}],
  ['IMG_0051.jpeg',{sourceWidth:1536,sourceHeight:1152,width:960,height:640,
    outputAspectRatio:[3,2],aspectBasis:'Visual estimate of the landscape print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the visible print boundaries. The photographed child, wooden rocking horse and room retain their appearance. The print already reaches beyond the uploaded left edge; missing content is not reconstructed. No invented pixels, recoloring or retouching.'}],
  ['IMG_0056.jpeg',{sourceWidth:1536,sourceHeight:1152,width:480,height:960,
    outputAspectRatio:[1,2],aspectBasis:'Visual estimate of the unusually narrow portrait print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the visible print boundaries. Both photographed people, the red plastic bat, yard and fence retain their appearance. The narrow print shape is retained; its lower-left edge already meets the uploaded frame. No invented pixels, recoloring or retouching.'}],
  ['IMG_0053.jpeg',{sourceWidth:1536,sourceHeight:1152,width:960,height:640,
    outputAspectRatio:[3,2],aspectBasis:'Visual estimate of the landscape print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the visible print boundaries. The glass patio table, blue umbrella, padded chairs, flowers and house background retain their photographed appearance. No invented pixels, recoloring or retouching.'}],
  ['IMG_0048(1).jpeg',{sourceWidth:1152,sourceHeight:1536,width:640,height:960,
    outputAspectRatio:[2,3],aspectBasis:'Visual estimate of the portrait print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the visible print boundaries. The photographed child, stacking rings, striped chair and surrounding room retain their appearance. The print already reaches beyond the uploaded left edge; missing content is not reconstructed. No invented pixels, recoloring or retouching.'}],
  ['IMG_0049.jpeg',{sourceWidth:1536,sourceHeight:1152,width:960,height:640,
    outputAspectRatio:[3,2],aspectBasis:'Visual estimate of the landscape print, not a measured original size.',
    scope:'Surrounding modern display, speaker and desktop removed at the visible print boundaries. Both photographed people, wooden crib, mobile, striped chair and room retain their appearance. The print already reaches beyond the uploaded left edge; missing content is not reconstructed. No invented pixels, recoloring or retouching.'}],
]);
const rectifyPhotoPython=String.raw`
import io,json,sys
from PIL import Image
spec=json.loads(sys.argv[1]);width,height=spec['width'],spec['height']
corners=spec['quadrilateral']
destination=((0,0),(width-1,0),(width-1,height-1),(0,height-1))
rows=[]
for (u,v),(x,y) in zip(destination,corners):
    rows.append([u,v,1,0,0,0,-x*u,-x*v,x])
    rows.append([0,0,0,u,v,1,-y*u,-y*v,y])
for column in range(8):
    pivot=max(range(column,8),key=lambda row:abs(rows[row][column]))
    rows[column],rows[pivot]=rows[pivot],rows[column]
    scale=rows[column][column]
    if abs(scale)<1e-12:raise ValueError('Degenerate photo quadrilateral')
    rows[column]=[value/scale for value in rows[column]]
    for row in range(8):
        if row==column:continue
        factor=rows[row][column]
        rows[row]=[a-factor*b for a,b in zip(rows[row],rows[column])]
coefficients=[row[8] for row in rows]
image=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
result=image.transform((width,height),Image.Transform.PERSPECTIVE,coefficients,Image.Resampling.BICUBIC)
result.save(sys.stdout.buffer,format='PNG')
`;
async function prepareImage(sourceBytes,sourceFilename){
  const source=await canvas.loadImage(sourceBytes),quadrilateral=photoCrops.get(sourceFilename);
  let image=source,treatment=null;
  if(quadrilateral){
    const format=photoCropFormats.get(sourceFilename)??{sourceWidth:1536,sourceHeight:1152,width:960,height:640,
      outputAspectRatio:[3,2],aspectBasis:'Visual estimate of the landscape print, not a measured original size.',
      scope:'Surrounding display margins removed; original photographed people and room content retained. No invented pixels, recoloring or retouching.'};
    assert.equal(source.width,format.sourceWidth);assert.equal(source.height,format.sourceHeight);
    for(const [x,y] of quadrilateral)assert(x>=0&&x<source.width&&y>=0&&y<source.height);
    const spec={quadrilateral,width:format.width,height:format.height};
    const python=process.env.CODEX_PRIMARY_RUNTIME_PYTHON||'python3';
    const converted=spawnSync(python,['-c',rectifyPhotoPython,JSON.stringify(spec)],{input:sourceBytes,maxBuffer:16*1024*1024});
    assert.equal(converted.status,0,'Photo rectification failed: '+(converted.stderr?.toString()||converted.error||sourceFilename));
    image=await canvas.loadImage(converted.stdout);
    treatment={method:'manual-photo-quadrilateral',quadrilateral,
      pointOrder:'top-left, top-right, bottom-right, bottom-left; source pixels',
      outputAspectRatio:format.outputAspectRatio,aspectBasis:format.aspectBasis,
      rectifiedWidth:format.width,rectifiedHeight:format.height,
      interpolation:'Pillow bicubic projective transform, followed by the existing Canvas WebP encoder.',
      scope:format.scope,
      sourceOriginalModified:false};
  }
  const scale=Math.min(1,maxEdge/Math.max(image.width,image.height));
  const width=Math.max(1,Math.round(image.width*scale)),height=Math.max(1,Math.round(image.height*scale));
  const output=canvas.createCanvas(width,height),context=output.getContext('2d');
  context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';
  context.drawImage(image,0,0,width,height);
  return {bytes:output.toBuffer('image/webp',quality),width,height,sourceWidth:source.width,sourceHeight:source.height,treatment};
}

// Every unique original attachment appears once. The two layout photographs
// differ in framing and bytes, so both are intentionally retained. Known
// byte-identical reuploads are recorded without repeating them on the TV.
const sourcePlan=[
  ['aerial-block','IMG_9929.webp','exterior-aerial','Aerial view of McKnight Street'],
  ['aerial-lot','IMG_9930.webp','exterior-aerial','Aerial view of the house and backyard'],
  ['front-walk','IMG_9931.webp','exterior-aerial','Front porch and curving walk'],
  ['front-house','IMG_9924.webp','exterior-aerial','Front of 5706 McKnight'],
  ['front-yard','IMG_9923.webp','exterior-aerial','Front yard and driveway'],
  ['house-side','IMG_9925.webp','exterior-aerial','Side of the house from the street'],
  ['driveway-garage','IMG_9926.webp','exterior-aerial','Driveway and detached garage'],
  ['street-east','IMG_9927.webp','exterior-aerial','Looking east along McKnight Street'],
  ['street-west','IMG_9928.webp','exterior-aerial','Looking west along McKnight Street'],
  ['red-bicycle','IMG_9964(1).jpeg','exterior-aerial','Red bicycle in front of the house'],
  ['layout-original','IMG_3787.jpeg','layout','Remembered house and yard layout'],
  ['layout-detail','IMG_9940.jpeg','layout','A closer view of the remembered layout'],
  ['backyard-gathering','IMG_9958.jpeg','backyard','Gathering in the backyard'],
  ['spring-horse','IMG_9959.jpeg','backyard','White spring horse beside the house'],
  ['hammock-carriage','IMG_9952.jpeg','backyard','Hammock, baby carriage and swing'],
  ['hammock-family','IMG_9951.jpeg','backyard','Family photograph in the hammock'],
  ['inflatable-pool','IMG_9949.jpeg','backyard','Small inflatable pool in the backyard'],
  ['bedroom-wide','IMG_9962.jpeg','bedroom-bath','Bedroom, low play table and curtains'],
  ['bedroom-headboard','IMG_9956.jpeg','bedroom-bath','Bed and headboard keepsakes'],
  ['bedroom-stuffed-animals','IMG_9955.jpeg','bedroom-bath','Stuffed animals in the bedroom'],
  ['bedroom-lamp','IMG_9948.jpeg','bedroom-bath','Blue soldier lamp and patchwork quilt'],
  ['bedroom-airplanes','IMG_9963(1).jpeg','bedroom-bath','Airplane needlepoint beside the curtains'],
  ['bathroom-white-tiles','IMG_9954.jpeg','bedroom-bath','Bath and white tile soap holder'],
  ['tv-room-table','IMG_9960.jpeg','tv-room','Family around the TV-room table'],
  ['tv-room-striped-chair','IMG_9944.jpeg','tv-room','Striped chair photographs in the album'],
  ['tv-room-panda','IMG_9947.jpeg','tv-room','Panda on the ribbed sofa'],
  ['tv-room-fish-pillow','IMG_9946.jpeg','tv-room','Fish-pattern pillow in the TV room'],
  ['tv-room-drawings','IMG_9961.jpeg','tv-room','Childhood drawings on the paneled wall'],
  ['mothers-bicycle','IMG_9950.jpeg','backyard','Mom’s green bicycle with the yellow child seat'],
  ['backyard-playset','IMG_0023.jpeg','backyard','Wooden playset, swings and the east fence'],
  ['childs-outdoor-table','IMG_0024.jpeg','backyard','Yellow child’s table, food dish and water cup'],
  ['front-room-curtains','IMG_0026.jpeg','front-room','Family in front of the living and dining room curtains'],
  ['tv-room-cabinet-rug','IMG_0027.jpeg','tv-room','TV-room cabinet, striped chair and patterned rug'],
  ['tandem-wooden-swing','IMG_9945.jpeg','backyard','Two children on the wooden tandem swing'],
  ['historical-front-house','IMG_0031.jpeg','exterior-aerial','Historical front porch, shrubs and tall pine trees'],
  ['historical-front-street','IMG_0033.jpeg','exterior-aerial','Historical street view of the house and front lawn'],
  ['historical-rear-courtyard','IMG_0032.jpeg','backyard','Historical rear courtyard, window and green chair'],
  ['ceramic-cookie-jar','IMG_0035.jpeg','object-reference','Reference photograph of the kitchen ceramic cookie jar'],
  ['colored-table-bins','IMG_0036.jpeg','object-reference','Reference photograph of the red, yellow and blue table-support bins'],
  ['childhood-toy-collection','IMG_0034.jpeg','object-reference','Reference photograph of the remembered franchise toy collection'],
  ['rancor-toy','IMG_0038.jpeg','object-reference','Reference photograph of the large Star Wars Rancor toy'],
  ['wicket-toy','IMG_0037.jpeg','object-reference','Reference photograph of Wicket the Ewok toy'],
  ['tie-pilot-toy','IMG_0039.png','object-reference','Reference photograph of the Imperial TIE Fighter Pilot toy'],
  ['tv-room-green-chair-family','IMG_0040.jpeg','tv-room','Family in the green chair beside the TV-room end table'],
  ['tv-room-chair-telephone','IMG_0041.jpeg','tv-room','Family in the green chair beside the telephone and globe lamp'],
  ['baby-wicker-bassinet','IMG_0042.jpeg','baby-memories','Baby in the white wicker bassinet with a colorful liner'],
  ['baby-changing-table-mobile','IMG_0043.jpeg','baby-memories','Baby on the changing table below the hanging mobile'],
  ['baby-super-coupe-walker','IMG_0044.jpeg','baby-memories','Baby in the white Super Coupe walker'],
  ['front-house-curb-garage','IMG_0045.jpeg','exterior-aerial','1982 front of the house, 5706 curb number and garage door windows'],
  ['family-front-door','IMG_0046.jpeg','exterior-aerial','Early family photograph at the 5706 front door'],
  ['bedroom-headboard-1987','IMG_0055.jpeg','bedroom-bath','1987 bedroom, painting and headboard keepsakes'],
  ['wooden-rocking-horse','IMG_0051.jpeg','baby-memories','Wooden rocking horse (1981 scene reference)'],
  ['red-plastic-bat','IMG_0056.jpeg','backyard','Family with the red plastic bat (1987 scene reference)'],
  ['radio-flyer-wagon','IMG_0062.jpeg','backyard','Red Radio Flyer wagon (1987 scene reference)'],
  ['patio-table-umbrella','IMG_0053.jpeg','backyard','Patio table, umbrella and padded chairs (1987 scene reference)'],
  ['stacking-rings','IMG_0048(1).jpeg','baby-memories','Colorful stacking rings beside the striped chair (1981 scene reference)'],
  ['family-crib-1981','IMG_0049.jpeg','baby-memories','Family beside the wooden crib in 1981'],
];

const duplicateAliases=new Map([['IMG_9949(1).jpeg','IMG_9949.jpeg'],['IMG_9959(1).jpeg','IMG_9959.jpeg'],['IMG_0053(1).jpeg','IMG_0053.jpeg']]);
assert.equal(sourcePlan.length,57,'Expected all 57 unique supplied photographs.');
assert.equal(new Set(sourcePlan.map(item=>item[0])).size,sourcePlan.length,'Slide IDs must be unique.');
assert.equal(new Set(sourcePlan.map(item=>item[1])).size,sourcePlan.length,'Source filenames must appear once.');
const found=(await fs.readdir(sourceDirectory)).filter(name=>/\.(?:jpe?g|png|webp)$/i.test(name)).sort();
const expectedSources=new Set(sourcePlan.map(item=>item[1]));
if(appendOnly)assert(found.every(name=>expectedSources.has(name)||duplicateAliases.has(name)),'Append input may contain only known source photographs and duplicate reuploads.');
else assert.deepEqual(found.filter(name=>!duplicateAliases.has(name)),sourcePlan.map(item=>item[1]).sort(),'Unique input images and the full catalog must match exactly.');

let previous=null;
try{previous=JSON.parse(await fs.readFile(manifestPath,'utf8'));}
catch(error){if(error.code!=='ENOENT')throw error;if(verifyOnly||appendOnly)throw new Error('An existing slideshow manifest is required to verify or append.');}
const previousSlides=new Map(previous?.slides?.map(slide=>[slide.sourceFilename,slide])||[]);
const duplicates=[];
for(const [alias,original]of duplicateAliases){
  const recordedAlias=appendOnly?previous?.duplicates?.find(item=>item.sourceFilename===alias):null;
  if(!found.includes(alias)&&!recordedAlias)continue;
  const aliasHash=found.includes(alias)?hash(await fs.readFile(path.join(sourceDirectory,alias))):recordedAlias.sourceSha256;
  const originalHash=found.includes(original)?hash(await fs.readFile(path.join(sourceDirectory,original))):previousSlides.get(original)?.sourceSha256;
  assert.equal(aliasHash,originalHash,'A known duplicate must remain byte-identical: '+alias);
  duplicates.push({sourceFilename:alias,duplicateOf:original,sourceSha256:aliasHash,reason:'Byte-identical reupload; the original already appears once in the slideshow.'});
}

const previousSources=new Map(previous?.slides?.map(slide=>[slide.sourceFilename,slide.sourceSha256])||[]);
const slides=[],sourceHashes=new Map();
let retainedAssets=0,resizedSources=0;
if(!verifyOnly)await fs.mkdir(outputDirectory,{recursive:true});

for(const [index,[id,sourceFilename,section,title]] of sourcePlan.entries()){
  const filename=String(index+1).padStart(2,'0')+'-'+id+'.webp',target=path.join(outputDirectory,filename);
  const retained=appendOnly?previousSlides.get(sourceFilename):null;
  if(retained){
    for(const [key,value]of Object.entries({id,index,sourceFilename,section,title,filename,url:'assets/tv-slideshow/'+filename}))assert.equal(retained[key],value,'Retained slide metadata must match: '+key+' of '+sourceFilename);
    const stored=await fs.readFile(target),decoded=await canvas.loadImage(stored);
    assert.equal(hash(stored),retained.outputSha256,'Retained asset bytes changed: '+filename);
    assert.equal(stored.length,retained.bytes);assert.equal(decoded.width,retained.width);assert.equal(decoded.height,retained.height);
    assert.ok(Math.max(decoded.width,decoded.height)<=maxEdge);
    if(found.includes(sourceFilename)){
      const sourceBytes=await fs.readFile(path.join(sourceDirectory,sourceFilename));
      assert.equal(hash(sourceBytes),retained.sourceSha256,'Original source has changed: '+sourceFilename);
      if(verifyOnly){
        const prepared=await prepareImage(sourceBytes,sourceFilename);
        assert.deepEqual(stored,prepared.bytes,'Retained output differs from a fresh documented preparation: '+filename);
        assert.deepEqual(retained.sourceTreatment??null,prepared.treatment,'Retained crop provenance differs: '+filename);
        resizedSources++;
      }
    }
    if(sourceHashes.has(retained.sourceSha256))throw new Error('Retained photographs must have unique source hashes: '+sourceFilename);
    sourceHashes.set(retained.sourceSha256,sourceFilename);slides.push(retained);retainedAssets++;continue;
  }
  const sourceBytes=await fs.readFile(path.join(sourceDirectory,sourceFilename)),sourceSha256=hash(sourceBytes);
  if(previousSources.has(sourceFilename))assert.equal(sourceSha256,previousSources.get(sourceFilename),'Original source has changed: '+sourceFilename);
  if(sourceHashes.has(sourceSha256))throw new Error('Byte-identical sources require explicit review: '+sourceFilename+' and '+sourceHashes.get(sourceSha256));
  sourceHashes.set(sourceSha256,sourceFilename);
  const prepared=await prepareImage(sourceBytes,sourceFilename);
  const {bytes,width,height,sourceWidth,sourceHeight,treatment}=prepared;resizedSources++;
  if(verifyOnly)assert.deepEqual(await fs.readFile(target),bytes,'Output differs from a fresh documented preparation: '+filename);
  else await fs.writeFile(target,bytes);
  const stored=await fs.readFile(target),decoded=await canvas.loadImage(stored);
  assert.equal(decoded.width,width);assert.equal(decoded.height,height);
  assert.ok(Math.max(width,height)<=maxEdge);
  if(!treatment){
    const scale=Math.min(1,maxEdge/Math.max(sourceWidth,sourceHeight));
    assert.ok(Math.abs(width-sourceWidth*scale)<=.5&&Math.abs(height-sourceHeight*scale)<=.5,'Only integer-pixel rounding may change the uncropped ratio.');
  }
  slides.push({id,index,section,title,sourceFilename,sourceSha256,sourceBytes:sourceBytes.length,
    sourceWidth,sourceHeight,filename,url:'assets/tv-slideshow/'+filename,
    width,height,bytes:stored.length,outputSha256:hash(stored),...(treatment?{sourceTreatment:treatment}:{})});
}

const manifest={version:1,slideCount:slides.length,secondsPerSlide:5,loopDurationSeconds:slides.length*5,
  settings:{format:'image/webp',maxEdge,quality,resize:'Complete source frame fitted to the maximum edge unless sourceTreatment records an authorized print-boundary crop and perspective correction.',
    colorTreatment:'Original image colors retained through normal image decoding and WebP encoding; no color enhancements or creative edits.',
    cropping:true,perspectiveCorrection:true,albumFramesPreserved:false,sourceOriginalsModified:false,
    croppedSources:[...photoCrops.keys()],retainedFrames:'The first 56 slides retain their existing frames, encoded bytes and per-slide records. The first 43 and the already close-cropped IMG_0062.jpeg wagon preserve their complete supplied frames; the twelve existing print crops remain unchanged. Only the new IMG_0049.jpeg family/crib print is rectified in this extension. The byte-identical IMG_0053(1).jpeg patio reupload is recorded as a duplicate alias without another slide.'},
  display:'Existing in-scene television only; slideshow timing and framing are handled by the television runtime.',
  duplicates,uniqueSourceHashes:sourceHashes.size,sourceTotalBytes:slides.reduce((sum,slide)=>sum+slide.sourceBytes,0),
  outputTotalBytes:slides.reduce((sum,slide)=>sum+slide.bytes,0),slides};
const manifestText=JSON.stringify(manifest,null,2)+'\n';
const catalogText='/* Generated by scripts/prepare_tv_slideshow.mjs. Supplied photographs for the television. */\nexport const tvPhotoSlides = [\n'+slides.map(slide=>{
  const entry={id:slide.id,filename:slide.filename,width:slide.width,height:slide.height,sourceFilename:slide.sourceFilename,title:slide.title};
  return '  '+JSON.stringify(entry).slice(0,-1)+',url:new URL('+JSON.stringify('../assets/tv-slideshow/'+slide.filename)+',import.meta.url).href},';
}).join('\n')+'\n];\n';
if(verifyOnly){
  assert.equal(await fs.readFile(manifestPath,'utf8'),manifestText,'Manifest must reproduce exactly.');
  assert.equal(await fs.readFile(catalogPath,'utf8'),catalogText,'Catalog must reproduce exactly.');
}else{
  await fs.writeFile(manifestPath,manifestText);
  await fs.writeFile(catalogPath,catalogText);
}
const outputFiles=(await fs.readdir(outputDirectory)).filter(name=>name.endsWith('.webp')).sort();
assert.deepEqual(outputFiles,slides.map(slide=>slide.filename).sort(),'Unexpected or missing slideshow image files.');
console.log(JSON.stringify({mode:verifyOnly?'verified':'prepared and verified',slideCount:slides.length,
  retainedAssets,resizedSources,
  uniqueSourceHashes:sourceHashes.size,secondsPerSlide:5,loopDurationSeconds:slides.length*5,
  sourceTotalBytes:manifest.sourceTotalBytes,outputTotalBytes:manifest.outputTotalBytes,
  manifestSha256:hash(Buffer.from(manifestText)),catalogSha256:hash(Buffer.from(catalogText)),
  sections:Object.fromEntries([...new Set(slides.map(slide=>slide.section))].map(section=>[section,slides.filter(slide=>slide.section===section).length]))}));
