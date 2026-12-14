/** Export the actual browser model for offline Blender preview rendering. */
import {bathPicture} from '../dist/js/parents-bathroom.js';
import {shipPaintingArtwork} from '../dist/js/parents-bedroom.js';
import {livingMaterials} from '../dist/js/living-dresser.js';
import {hallPrints} from '../dist/js/entrance-desk.js';
import {keepsakeArt,lacquerBoxArt,bedroomVideoArt} from '../dist/js/bedroom-photo-assets.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site,calibration} from '../dist/js/site.js';
import {makeMaterials} from '../dist/js/materials.js';
import {buildHouse} from '../dist/js/house.js';
import {buildGrounds} from '../dist/js/grounds.js';
import {buildNeighborhood} from '../dist/js/neighborhood.js';
import {applyPropertyColor} from '../dist/js/property-color.js';
import {buildInterior} from '../dist/js/interior.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildVehicles} from '../dist/js/vehicles.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {buildPhotoProps} from '../dist/js/photo-props.js';
import {utilityPosterArtwork} from '../dist/js/kitchen-utility.js';
import {airplaneArtwork,comicArtwork,bedroomFolkPainting} from '../dist/js/bedroom-photo-assets.js';
import {tvRoomArtwork} from '../dist/js/tv-room-photo-assets.js';
import {createTVPhotoSlideshow} from '../dist/js/tv-photo-slideshow.js';
import {tvPhotoSlides} from '../dist/js/tv-photo-catalog.js';
import {buildChildhoodWardrobe} from '../dist/js/childhood-wardrobe.js';
import {createClosetToyAssets,toyPhotoCatalog,toySceneArtwork} from '../dist/js/closet-toy-assets.js';
import {createDisneyVHSAssets} from '../dist/js/disney-vhs-assets.js';
import {createFamilyDetailAssets} from '../dist/js/family-detail-photo-assets.js';
import {buildClosetToyShelf} from '../dist/js/closet-toy-shelf.js';
import {daylightSky,buildDaylightSky} from '../dist/js/sky.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const arg=(flag,fallback)=>{const i=process.argv.indexOf(flag);return i<0?fallback:process.argv[i+1];};
const output=path.resolve(arg('--output','/tmp/mcknight-preview/scene.json'));
const year=Number(arg('--year','1987'));
if(![1981,1987].includes(year))throw new Error('Preview --year must be 1981 or 1987.');
const interiorView=process.argv.includes('--interior');
const vehiclesOnly=process.argv.includes('--vehicles-only');
const garageView=process.argv.includes('--garage');
const garageDoorState=arg('--garage-doors','open');
if(!['open','closed'].includes(garageDoorState))throw new Error('Preview --garage-doors must be open or closed.');
const roomPhotoView=process.argv.includes('--room-photos');
const furnitureDetails=process.argv.includes('--with-patio');
const bathView=process.argv.includes('--parents-bath');
const officeView=process.argv.includes('--office');
const childView=process.argv.includes('--child-details');
const livingView=process.argv.includes('--living-details');
const deskView=livingView||process.argv.includes('--hall-desk');
const tvRoomView=deskView||childView||officeView||bathView||process.argv.includes('--tv-room');
const propertyDetails=process.argv.includes('--property-details');
const eastElevation=process.argv.includes('--east-elevation');
const hallView=process.argv.includes('--entrance-hall');
const frontEntryView=process.argv.includes('--front-entry')||hallView;
const rearWindowView=process.argv.includes('--rear-windows');
const tvPhotoIndex=Number(arg('--tv-photo-index','0'));
const wardrobeOnly=process.argv.includes('--wardrobe-only');
const closetToysOnly=process.argv.includes('--closet-toys-only');
const includeLabels=process.argv.includes('--labels');
const focusRooms=new Set(arg('--focus-rooms','').split(',').map(s=>s.trim()).filter(Boolean));
const texturesDir=path.join(path.dirname(output),'textures');
await fs.mkdir(texturesDir,{recursive:true});
const require=createRequire(import.meta.url);
let canvas;
try{canvas=require('@napi-rs/canvas');}
catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
globalThis.document={createElement(tag){if(tag!=='canvas')throw new Error('Canvas-only preview DOM');return canvas.createCanvas(1,1);}};
const mats=makeMaterials(THREE,{capabilities:{getMaxAnisotropy:()=>8}});
for(const [name,mat] of Object.entries(mats)){mat.name=name;mat.userData.previewKind=name;}
const group=new THREE.Group();
const house=buildHouse(THREE,site,mats),grounds=buildGrounds(THREE,site,mats);
const neighborhood=buildNeighborhood(THREE,site,mats);
const interior=buildInterior(THREE,site,floorPlan);
const vehicles=buildVehicles(THREE,site);
vehicles.setEra(year);
const artworkImage=await canvas.loadImage(fileURLToPath(airplaneArtwork.url));
const artworkCanvas=canvas.createCanvas(artworkImage.width,artworkImage.height);
artworkCanvas.getContext('2d').drawImage(artworkImage,0,0);
const airplaneTexture=new THREE.CanvasTexture(artworkCanvas);airplaneTexture.colorSpace=THREE.SRGBColorSpace;airplaneTexture.name='Photographed airplane needlepoint';
const photoAssets={airplaneTexture,airplaneAspect:airplaneArtwork.width/airplaneArtwork.height};
{
  const image=await canvas.loadImage(fileURLToPath(bedroomFolkPainting.url));
  if(image.width!==bedroomFolkPainting.width||image.height!==bedroomFolkPainting.height)throw new Error('Bedroom painting texture dimensions changed.');
  const target=canvas.createCanvas(image.width,image.height);target.getContext('2d').drawImage(image,0,0);
  const texture=new THREE.CanvasTexture(target);texture.colorSpace=THREE.SRGBColorSpace;texture.name=bedroomFolkPainting.name;
  photoAssets[bedroomFolkPainting.textureKey]=texture;photoAssets.folkPaintingAspect=image.width/image.height;
}
for(const art of [...Object.values(comicArtwork), ...bedroomVideoArt, ...hallPrints, ...livingMaterials, ...keepsakeArt, lacquerBoxArt, bathPicture, shipPaintingArtwork, utilityPosterArtwork]){
  const image=await canvas.loadImage(fileURLToPath(art.url));
  const target=canvas.createCanvas(image.width,image.height);target.getContext('2d').drawImage(image,0,0);
  const texture=new THREE.CanvasTexture(target);texture.colorSpace=THREE.SRGBColorSpace;texture.name=art.name ?? `Printed cover: ${art.title}`;
  photoAssets[art.textureKey]=texture;
}
for(const art of Object.values(tvRoomArtwork)){
  const image=await canvas.loadImage(fileURLToPath(art.url));
  if(image.width!==art.width||image.height!==art.height)throw new Error(`TV-room crop dimensions changed: ${art.filename}`);
  const target=canvas.createCanvas(image.width,image.height);target.getContext('2d').drawImage(image,0,0);
  const texture=new THREE.CanvasTexture(target);texture.colorSpace=THREE.SRGBColorSpace;texture.name=art.name;
  photoAssets[art.textureKey]=texture;photoAssets[art.aspectKey]=art.width/art.height;
}
const tvSlideshow=createTVPhotoSlideshow(THREE,{slides:tvPhotoSlides,initialIndex:tvPhotoIndex,now:()=>0,createCanvas:(w,h)=>canvas.createCanvas(w,h),loadImage:url=>canvas.loadImage(fileURLToPath(url))});
if(!await tvSlideshow.ready)throw new Error('Could not load the television photograph for preview.');
const closetToyAssets=createClosetToyAssets(THREE,{createCanvas:(w,h)=>canvas.createCanvas(w,h),loadImage:url=>canvas.loadImage(fileURLToPath(url))});
if(!await closetToyAssets.ready)throw new Error('Could not load the unified childhood toy scene for preview.');
const disneyVHSAssets=createDisneyVHSAssets(THREE,{createCanvas:(w,h)=>canvas.createCanvas(w,h),loadImage:url=>canvas.loadImage(fileURLToPath(url))});
if(!await disneyVHSAssets.ready)throw new Error('Could not load the original Disney VHS packaging for preview.');
const familyDetailAssets=createFamilyDetailAssets(THREE,{createCanvas:(w,h)=>canvas.createCanvas(w,h),loadImage:url=>canvas.loadImage(fileURLToPath(url))});
if(!await familyDetailAssets.ready)throw new Error('Could not load the book, VHS and Care Bears reference artwork.');
const furnishings=buildFurnishings(THREE,site,floorPlan,{...photoAssets,...closetToyAssets,...disneyVHSAssets,...familyDetailAssets,tvSlideshow});
tvSlideshow.setPlaying(false,0);
const backyard=buildBackyardMemories(THREE,site,undefined,familyDetailAssets);
const photoProps=buildPhotoProps(THREE,site);
house.setEra(year);furnishings.setEra(year);photoProps.setEra(year);grounds.setEra(year);backyard.setEra(year);
house.garage?.controls.setOpen(garageDoorState==='open',{immediate:true});
if(garageView&&house.garage?.roofGroup)house.garage.roofGroup.visible=false;
if(hallView||(frontEntryView&&process.argv.includes('--front-entry-open')))house.setDoorsOpen(true);
if(roomPhotoView||tvRoomView){house.roofGroup.visible=false;house.ceilingGroup.visible=false;interior.ceilingGroup.visible=deskView||bathView||childView;house.setDoorsOpen(true);}
if(interiorView){
  house.roofGroup.visible=false;house.ceilingGroup.visible=false;
  house.setDoorsOpen(true);interior.setCutaway(true);furnishings.setCutaway(true);
}
// Floating labels help interactive review; clean model renders omit them unless
// requested. The separate generated floor plan provides annotated dimensions.
interior.labelsGroup.visible=interiorView&&includeLabels;
if(closetToysOnly){
  // Product review at the real shelf coordinates, without doorway occlusion.
  // The separate walking view keeps the complete room and real eye height.
  const display=buildClosetToyShelf(THREE,site,floorPlan,closetToyAssets);
  display.setEra(year);group.add(display.group);
  const backing=new THREE.MeshStandardMaterial({color:0xe8e5dc,roughness:.95});
  const wall=new THREE.Mesh(new THREE.BoxGeometry(3,1.20,.03),backing);
  wall.position.set(4.6,floorPlan.floorY+2.04,-5.54);wall.receiveShadow=true;group.add(wall);
}else if(wardrobeOnly){
  // Isolated review of the authored clothes at their actual closet positions.
  // A neutral floor/backing makes details visible without the doorway piers.
  const wardrobe=buildChildhoodWardrobe(THREE,site,floorPlan,photoAssets);wardrobe.setEra(year);group.add(wardrobe.group);
  const backing=new THREE.MeshStandardMaterial({color:0xc9cbc2,roughness:.95});
  const floor=new THREE.Mesh(new THREE.BoxGeometry(3,.03,2.8),backing);floor.position.set(4.6,floorPlan.floorY-.015,-4.5);floor.receiveShadow=true;group.add(floor);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(3,2.5,.03),backing);wall.position.set(4.6,floorPlan.floorY+1.25,-5.54);wall.receiveShadow=true;group.add(wall);
}else if(vehiclesOnly){
  // Product-style detail views use the unchanged authored car geometry and
  // placements with a plain floor, so house walls cannot obscure the side view.
  group.add(vehicles.group);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,100),new THREE.MeshStandardMaterial({color:0xb9b7aa,roughness:.88}));
  floor.name='Neutral vehicle review floor';floor.rotation.x=-Math.PI/2;floor.position.set(0,0,0);floor.receiveShadow=true;group.add(floor);
  // The Volvo's driveway is 171 mm above the street in the real scene.
  const plinth=new THREE.Mesh(new THREE.BoxGeometry(6,.171,8),new THREE.MeshStandardMaterial({color:0xb9b7aa,roughness:.88}));
  plinth.name='Driveway-height vehicle review floor';plinth.position.set(-10.065,.171/2,-6.25);plinth.receiveShadow=true;group.add(plinth);
}else if(rearWindowView){
  // Clear the camera's sightline for the window comparison with IMG_0079.
  group.add(house.group,grounds.group,interior.group,furnishings.group);
}else if(hallView){
  group.add(house.group,interior.group,furnishings.group);
}else if(frontEntryView||eastElevation){
  // Close doorway reviews keep the real porch, shell and interior wall faces.
  // Omit unrelated furnishings and landscaping from this offline export only.
  group.add(house.group,interior.group);
}else if(tvRoomView||roomPhotoView){
  // Actual house, room shell and furnishings; unrelated street and garden
  // objects are omitted from the interior review export to reduce render work.
  group.add(house.group,interior.group,furnishings.group);
  if(furnitureDetails)group.add(grounds.group,backyard.group);
}else if(propertyDetails){
  // Close property reviews retain the actual lot, exterior and photo props;
  // distant generic neighbors are omitted to reduce offline render memory.
  group.add(house.group,grounds.group,vehicles.group,backyard.group,photoProps.group);
  if(!process.argv.includes('--outdoor-only'))group.add(interior.group,furnishings.group);
}else group.add(house.group,grounds.group,neighborhood.group,interior.group,vehicles.group,furnishings.group,backyard.group,photoProps.group);
if(!roomPhotoView&&!tvRoomView&&!interiorView&&!vehiclesOnly&&!wardrobeOnly&&!closetToysOnly&&!frontEntryView&&!eastElevation&&!rearWindowView)group.add(buildDaylightSky(THREE));
const propertyColor=vehiclesOnly||wardrobeOnly||closetToysOnly?null:applyPropertyColor(THREE,group,site.lot,{keepColorObjects:[house.group,interior.group,furnishings.group]});
// Optional focused review keeps actual geometry and authored transforms while
// omitting unrelated furniture batches from large interior preview exports.
if(focusRooms.size){
  const ids=new Set(furnishings.items.filter(item=>focusRooms.has(item.roomId)).map(item=>item.id));
  furnishings.group.traverse(object=>{
    if(object.isMesh&&object.userData.furnishingIds?.length&&!object.userData.furnishingIds.some(id=>ids.has(id)))object.visible=false;
  });
}
group.updateMatrixWorld(true);
const payload={
  format:'three-mesh-preview-v1',
  description:'Actual scene geometry, transforms, UVs, instance colors and textures, including isolated original-pixel artwork, the reference-guided 1987 painting recreation and printed comic covers. Three Y-up converted to Blender Z-up at import.',
  sceneMode:closetToysOnly?'closet-toy-display-details':wardrobeOnly?'wardrobe-details':hallView?'entrance-hall':frontEntryView?'front-entry-details':eastElevation?'east-elevation':rearWindowView?'rear-window-review':livingView?'living-review':deskView?'desk-review':childView?'child-review':officeView?'office-review':bathView?'parents-bath-review':tvRoomView?'tv-room-photo-review':roomPhotoView?'room-photo-review':vehiclesOnly?'vehicle-details':garageView?'garage-cutaway':interiorView?'interior-cutaway':propertyDetails?'property-details':'exterior',includeLabels,
  year,sky:daylightSky,garageDoors:house.garage?.controls.getState()||null,propertyColor:propertyColor?.getState()||null,neighborhood:neighborhood.metadata,
  calibration,site,floorPlan,furnishings:furnishings.items,backyard:backyard.items,photoProps:photoProps.items,televisionSlideshow:tvSlideshow.getState(),garage:house.garage?.items||[],materials:[],meshes:[],lines:[],sourceHashes:{},
};
for(const name of (await fs.readdir(path.join(root,'dist/js'))).filter(name=>name.endsWith('.js')).sort()) {
  const data=await fs.readFile(path.join(root,'dist/js',name));payload.sourceHashes[name]=createHash('sha256').update(data).digest('hex');
}
payload.assetHashes={'assets/bedroom/airplane-needlepoint.webp':createHash('sha256').update(await fs.readFile(fileURLToPath(airplaneArtwork.url))).digest('hex')};
for(const art of livingMaterials)payload.assetHashes['assets/living/'+art.filename]=createHash('sha256').update(await fs.readFile(fileURLToPath(art.url))).digest('hex');
for(const art of hallPrints)payload.assetHashes['assets/hall/'+art.filename]=createHash('sha256').update(await fs.readFile(fileURLToPath(art.url))).digest('hex');
for(const art of bedroomVideoArt)payload.assetHashes['assets/bedroom/'+art.filename]=createHash('sha256').update(await fs.readFile(fileURLToPath(art.url))).digest('hex');
payload.assetHashes['assets/bedroom/bathroom-flowers.webp']=createHash('sha256').update(await fs.readFile(fileURLToPath(bathPicture.url))).digest('hex');
payload.assetHashes['assets/bedroom/ship-painting.webp']=createHash('sha256').update(await fs.readFile(fileURLToPath(shipPaintingArtwork.url))).digest('hex');
payload.assetHashes['assets/bedroom/russian-box-lid.webp']=createHash('sha256').update(await fs.readFile(fileURLToPath(lacquerBoxArt.url))).digest('hex');
payload.assetHashes['assets/utility/big-city-four.webp']=createHash('sha256').update(await fs.readFile(fileURLToPath(utilityPosterArtwork.url))).digest('hex');
payload.assetHashes['assets/bedroom/'+bedroomFolkPainting.filename]=createHash('sha256').update(await fs.readFile(fileURLToPath(bedroomFolkPainting.url))).digest('hex');
for(const [id,art] of Object.entries(comicArtwork))payload.assetHashes[`assets/comics/${path.basename(fileURLToPath(art.url))}`]=createHash('sha256').update(await fs.readFile(fileURLToPath(art.url))).digest('hex');
for(const art of Object.values(tvRoomArtwork))payload.assetHashes[`assets/tv-room/${art.filename}`]=createHash('sha256').update(await fs.readFile(fileURLToPath(art.url))).digest('hex');
for(const slide of tvPhotoSlides)payload.assetHashes[`assets/tv-slideshow/${slide.filename}`]=createHash('sha256').update(await fs.readFile(fileURLToPath(slide.url))).digest('hex');
for(const atlas of toyPhotoCatalog)payload.assetHashes[`assets/closet-toys/${atlas.filename}`]=createHash('sha256').update(await fs.readFile(path.join(root,'dist/assets/closet-toys',atlas.filename))).digest('hex');
payload.assetHashes[`assets/closet-toys/${toySceneArtwork.filename}`]=createHash('sha256').update(await fs.readFile(path.join(root,'dist/assets/closet-toys',toySceneArtwork.filename))).digest('hex');
const materialIds=new Map(),textureIds=new Map();
async function textureInfo(texture) {
  if(!texture)return null;
  if(textureIds.has(texture.uuid))return textureIds.get(texture.uuid);
  const file=path.join(texturesDir,`texture-${textureIds.size}.png`);
  const image=texture.image;
  if(!image?.toBuffer)return null;
  await fs.writeFile(file,image.toBuffer('image/png'));
  if(texture.matrixAutoUpdate)texture.updateMatrix();
  const item={file,repeat:texture.repeat.toArray(),offset:texture.offset.toArray(),rotation:texture.rotation,matrix:texture.matrix.toArray(),flipY:texture.flipY,colorSpace:texture.colorSpace};
  textureIds.set(texture.uuid,item);return item;
}
async function materialInfo(mat) {
  if(materialIds.has(mat.uuid))return materialIds.get(mat.uuid);
  const id=payload.materials.length;materialIds.set(mat.uuid,id);
  const item={id,name:mat.name||mat.userData.previewKind||`material-${id}`,kind:mat.userData.previewKind||null,
    color:mat.color?.toArray()||[1,1,1],roughness:mat.roughness??0.9,metalness:mat.metalness??0,unlit:Boolean(mat.isMeshBasicMaterial),
    opacity:mat.opacity??1,transparent:mat.transparent??false,side:mat.side??0,
    clearcoat:mat.clearcoat??0,clearcoatRoughness:mat.clearcoatRoughness??0.1,bumpScale:mat.bumpScale??0,
    map:await textureInfo(mat.map),bumpMap:await textureInfo(mat.bumpMap),
    propertyColor:mat.userData.propertyColor||null,
  };
  payload.materials.push(item);return id;
}
const objects=[];group.traverseVisible(o=>{if(o.isMesh||o.isLine)objects.push(o);});
const vector=new THREE.Vector3(),normal=new THREE.Vector3();
const instance=new THREE.Matrix4(),matrix=new THREE.Matrix4(),normalMatrix=new THREE.Matrix3();
let triangleCount=0;
for(const object of objects) {
  // A batch can span several rooms. Keep shared batches and the house shell.
  const owners=object.userData.furnishingIds;
  if(deskView&&owners?.length&&!owners.some(id=>/^(entry-|living-|dining-|front-living-|front-dining-)/.test(id)))continue;
  if(childView&&owners?.length&&!owners.some(id=>id.startsWith("child-")))continue;
  if(officeView&&owners?.length&&!owners.some(id=>id.startsWith('office-')))continue;
  if(object.isLine){
    const a=object.geometry.attributes.position,points=[];
    for(let i=0;i<a.count;i++){vector.fromBufferAttribute(a,i).applyMatrix4(object.matrixWorld);points.push(...vector.toArray());}
    payload.lines.push({name:object.name,points,color:object.material.color.toArray()});continue;
  }
  const geometry=object.geometry;
  const attributes=geometry.attributes;
  const sourceIndices=geometry.index?Array.from(geometry.index.array):Array.from({length:attributes.position.count},(_,i)=>i);
  const mesh={name:object.name||'mesh',material:await materialInfo(object.material),positions:[],normals:[],uvs:[],colors:[],triangles:[],parts:object.userData.parts||[]};
  const count=object.isInstancedMesh?object.count:1;
  for(let inst=0;inst<count;inst++){
    if(object.isInstancedMesh){object.getMatrixAt(inst,instance);matrix.multiplyMatrices(object.matrixWorld,instance);}
    else matrix.copy(object.matrixWorld);
    normalMatrix.getNormalMatrix(matrix);
    const offset=mesh.positions.length/3;
    let tint=[1,1,1];
    if(object.instanceColor){const color=new THREE.Color();object.getColorAt(inst,color);tint=color.toArray();}
    for(let i=0;i<attributes.position.count;i++){
      vector.fromBufferAttribute(attributes.position,i).applyMatrix4(matrix);mesh.positions.push(...vector.toArray());
      if(attributes.normal){normal.fromBufferAttribute(attributes.normal,i).applyMatrix3(normalMatrix).normalize();mesh.normals.push(...normal.toArray());}
      else mesh.normals.push(0,1,0);
      mesh.uvs.push(attributes.uv?.getX(i)??0,attributes.uv?.getY(i)??0);
      const c=attributes.color;
      mesh.colors.push((c?.getX(i)??1)*tint[0],(c?.getY(i)??1)*tint[1],(c?.getZ(i)??1)*tint[2],1);
    }
    for(const index of sourceIndices)mesh.triangles.push(index+offset);
  }
  triangleCount+=mesh.triangles.length/3;payload.meshes.push(mesh);
}
await fs.writeFile(output,JSON.stringify(payload));
console.log(JSON.stringify({output,year,sceneMode:payload.sceneMode,includeLabels,meshes:payload.meshes.length,materials:payload.materials.length,triangles:triangleCount,textures:textureIds.size,sourceHashes:payload.sourceHashes}));
