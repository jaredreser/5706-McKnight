// Headless geometry and viewing checks for the single closet toy scene.
// This does not validate or claim completion of the final image pixels.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {walkView} from '../dist/js/walk-view.js';
import {buildInterior} from '../dist/js/interior.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {buildClosetToyShelf,closetToyShelfLayout,toySceneContain} from '../dist/js/closet-toy-shelf.js';
import {toyFigureCatalog,toySceneArtwork} from '../dist/js/closet-toy-assets.js';

const args=process.argv.slice(2);
assert(args.length===0||(args.length===2&&args[0]==='--output'&&args[1]),
  'Usage: node scripts/verify_closet_toys.mjs [--output report.json]');
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,a+' differs from '+b);
const expectedIds=['rancor','wicket','tie-pilot','buzz-off','hordak','he-man','battle-armor-skeletor',
  'condor','granite','batman','superman','cy-kill','serpentor','recondo','copperhead','twin-twist','pretender-bumblebee'];
const model=buildClosetToyShelf(THREE,site,floorPlan);
const furnishings=buildFurnishings(THREE,site,floorPlan),interior=buildInterior(THREE,site,floorPlan);
const shelf=model.items.find(item=>item.id==='child-closet-toy-shelf');
const display=model.items.find(item=>item.id==='child-closet-toy-scene');
const imageMeshes=model.group.children.filter(object=>object.material?.userData?.role==='closet-toy-scene');
const scene=new THREE.Group();scene.add(furnishings.group,interior.group);
scene.updateMatrixWorld(true);model.group.updateMatrixWorld(true);
const results=[],viewChecks=[];
const check=(name,fn)=>{fn();results.push(name);console.log('PASS '+name);};
let garmentClearance=0,triangles=0,supportRays=0;

check('one image surface replaces all individual cards and the intermediate shelf',()=>{
  assert.equal(model.items.length,2);assert(shelf&&display);assert.equal(imageMeshes.length,1);
  const image=imageMeshes[0];
  assert.equal(image.geometry.index?.count??image.geometry.attributes.position.count,6);
  assert.deepEqual(image.userData.parts,['single complete toy collection image']);
  const parts=model.group.children.flatMap(mesh=>mesh.userData.parts||[]);
  assert.equal(parts.filter(name=>name==='single lower wooden toy tray').length,1);
  assert.equal(parts.filter(name=>name==='one continuous white toy scene backing').length,1);
  assert(!parts.some(name=>/upper.*shelf|individual.*card|photographic display/.test(name)));
  assert(!model.group.children.some(mesh=>mesh.material?.userData?.role==='closet-toy-photograph'));
  const uv=image.geometry.attributes.uv;
  close(Math.min(...Array.from({length:uv.count},(_,i)=>uv.getX(i))),0);
  close(Math.max(...Array.from({length:uv.count},(_,i)=>uv.getX(i))),1);
  close(Math.min(...Array.from({length:uv.count},(_,i)=>uv.getY(i))),0);
  close(Math.max(...Array.from({length:uv.count},(_,i)=>uv.getY(i))),1);
});

check('all 17 original catalog IDs remain metadata for the one scene',()=>{
  assert.equal(toyFigureCatalog.length,17);assert.equal(model.collectionMembers.length,17);
  assert.deepEqual(new Set(model.collectionMembers.map(member=>member.toyId)),new Set(expectedIds));
  assert.deepEqual(new Set(model.collectionMembers.map(member=>member.id)),new Set(expectedIds.map(id=>'child-closet-toy-'+id)));
  assert.equal(display.collectionMembers,model.collectionMembers);
  assert.equal(model.group.userData.collectionMembers,model.collectionMembers);
  for(const member of model.collectionMembers){
    assert.equal(member.sceneId,display.id);assert.equal(member.individualGeometry,false);
    assert.deepEqual(member.eras,[1987]);
    assert(!model.items.some(item=>item.id===member.id));
  }
  const bumblebee=model.collectionMembers.find(member=>member.toyId==='pretender-bumblebee');
  assert.equal(bumblebee.intentionalMemoryException,true);assert.equal(bumblebee.releaseYear,1989);
});

check('the continuous backing and lower tray fit without changing clothes or walking clearance',()=>{
  const bounds=shelf.geometryBounds,picture=display.geometryBounds;
  close(bounds.min[0],3.66);close(bounds.max[0],5.54);
  close(bounds.min[2],-5.49);close(bounds.max[2],-5.16);
  close(bounds.min[1],floorPlan.floorY+1.88);close(bounds.max[1],floorPlan.floorY+2.335);
  close(picture.min[0],3.69);close(picture.max[0],5.51);
  close(picture.min[1],floorPlan.floorY+1.90);close(picture.max[1],floorPlan.floorY+2.335);
  close(picture.min[2],-5.168);close(picture.max[2],-5.168);
  assert(floorPlan.wallTop-bounds.max[1]>.019);
  const white=model.group.children.find(mesh=>mesh.material?.name==='child closet continuous white scene backing');
  const whiteBounds=new THREE.Box3().setFromObject(white);
  close(whiteBounds.max.z,-5.170);close(picture.min[2]-whiteBounds.max.z,.002);
  const garments=furnishings.items.filter(item=>item.roomId==='child-closet'&&/shirt|sweater|polo|tracksuit|uniform|clothes-rail/.test(item.id));
  assert.deepEqual(garments.map(item=>item.id).sort(),['child-closet-clothes-rail','child-painted-shirt','child-glider-sweater','child-red-striped-polo','child-reser-shirt','child-taekwondo-uniform'].sort());
  garmentClearance=bounds.min[1]-Math.max(...garments.map(item=>item.geometryBounds.max[1]));
  assert(garmentClearance>.08);
  assert.equal(model.colliders.length,1);assert(model.colliders[0].minY>floorPlan.floorY+1.85);
  for(const x of [display.x-display.width*.45,display.x,display.x+display.width*.45]){
    const ray=new THREE.Raycaster(new THREE.Vector3(x,display.supportSurfaceY+.008,display.z),new THREE.Vector3(0,-1,0),0,.020);
    const hit=ray.intersectObject(model.group,true).find(result=>result.object.userData.furnishingIds.includes(shelf.id));
    assert(hit,'The image has no lower tray below it');close(hit.point.y,display.supportSurfaceY);supportRays++;
  }
  for(const mesh of model.group.children){
    if(!mesh.isMesh)continue;
    triangles+=(mesh.geometry.index?.count||mesh.geometry.attributes.position.count)/3;
    for(const attribute of Object.values(mesh.geometry.attributes))assert([...attribute.array].every(Number.isFinite));
  }
});

check('the full-white canvas contains wide and tall source scenes without changing their proportions',()=>{
  close(toySceneArtwork.canvasWidth/toySceneArtwork.canvasHeight,display.width/display.height,1e-12);
  for(const [width,height]of [[3000,1000],[6000,1000],[1000,1600]]){
    const content=toySceneContain({...toySceneArtwork,width,height});
    assert(content);close(content.width/content.height,width/height);
    close(content.canvasRect.width/content.canvasRect.height,width/height);
    assert(content.width<=display.width+1e-10&&content.height<=display.height+1e-10);
    const [u0,v0,u1,v1]=content.uvRect;
    assert(u0>=0&&v0>=0&&u1<=1&&v1<=1);close(u0,1-u1);close(v0,1-v1);
    assert(Math.abs(content.width-display.width)<1e-8||Math.abs(content.height-display.height)<1e-8);
  }
  const threeToOne=toySceneContain({...toySceneArtwork,width:3000,height:1000});
  close(threeToOne.width,1.305);close(threeToOne.height,.435);
  close((display.width-threeToOne.width)/2,.2575);
  assert.equal(toySceneContain({...toySceneArtwork,width:0,height:0}),null);
});

check('1981 shows the empty white backing and 1987 shows one stable unlit scene texture',()=>{
  const texture=new THREE.Texture();
  const textured=buildClosetToyShelf(THREE,site,floorPlan,{toySceneTexture:texture});
  const image=textured.group.children.find(mesh=>mesh.material?.userData?.role==='closet-toy-scene');
  assert(image.material.isMeshBasicMaterial);assert.equal(image.material.toneMapped,false);
  assert.equal(image.material.transparent,false);assert.equal(image.material.depthWrite,true);
  assert.equal(image.material.color.getHex(),0xffffff);
  assert.equal(image.castShadow,false);assert.equal(image.receiveShadow,false);
  for(const year of [1981,1987,1981,1987]){
    textured.setEra(year);
    assert.equal(textured.items.filter(item=>item.active).length,year===1981?1:2);
    assert.equal(image.visible,year===1987);
    assert(textured.collectionMembers.every(member=>member.active===(year===1987)));
    assert.equal(image.material.map,texture);assert.equal(textured.colliders[0].enabled,true);
  }
  textured.setVisible(false);assert(textured.group.children.every(mesh=>!mesh.visible));
  textured.setEra(1981);textured.setVisible(true);assert.equal(image.visible,false);
  assert(textured.group.children.filter(mesh=>mesh!==image).every(mesh=>mesh.visible));
  textured.setEra(1987);assert.equal(image.visible,true);
  texture.dispose();
});

check('the continuous scene remains visible through the actual doorway at walking height',()=>{
  interior.closetDoors.setOpen('child-closet',true);scene.updateMatrixWorld(true);
  const app=fs.readFileSync(new URL('../dist/js/app.js',import.meta.url),'utf8');
  const clamp=app.match(/walkPitch\s*=\s*THREE\.MathUtils\.clamp\([^,]+,\s*(-?[\d.]+),\s*([\d.]+)\)/);
  assert(clamp,'Could not read the current walking pitch limit');const maximumPitch=Number(clamp[2]);
  const visible=object=>{for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;return true;};
  const colliders=[...furnishings.colliders,...interior.colliders];
  for(const z of [-4.70,-4.65,-4.55]){
    const x=4.60,eye=new THREE.Vector3(x,floorPlan.floorY+walkView.eyeHeight,z);
    const blockers=colliders.filter(collider=>collider.enabled!==false&&(collider.maxY??Infinity)>floorPlan.floorY+.06&&
      (collider.minY??-Infinity)<floorPlan.floorY+1.85&&x>collider.minX-.22&&x<collider.maxX+.22&&z>collider.minZ-.22&&z<collider.maxZ+.22);
    assert.equal(blockers.length,0);let maxPitch=0,rays=0;
    for(const u of [.04,.50,.96])for(const v of [.04,.50,.96]){
      const target=new THREE.Vector3(display.x+(u-.5)*display.width,floorPlan.floorY+display.bottom+v*display.height,display.z);
      const direction=target.clone().sub(eye),length=direction.length(),pitch=Math.atan2(direction.y,Math.hypot(direction.x,direction.z));
      assert(pitch<=maximumPitch,'The scene exceeds the current walking pitch limit');maxPitch=Math.max(maxPitch,pitch);
      const ray=new THREE.Raycaster(eye,direction.normalize(),.001,length+.0001);
      const hit=ray.intersectObject(scene,true).find(result=>visible(result.object));
      assert(hit&&hit.distance>=length-.0001,'The continuous scene is obscured from Z '+z+': '+hit?.object.name);rays++;
    }
    viewChecks.push({eye:eye.toArray(),rays,maxPitchDegrees:maxPitch*180/Math.PI,allowedPitchDegrees:maximumPitch*180/Math.PI,avatarBlocked:false});
  }
});

const report={checks:results,physicalItems:model.items.length,collectionMembers:model.collectionMembers.length,
  imageSurfaces:imageMeshes.length,imageTriangles:(imageMeshes[0].geometry.index?.count??imageMeshes[0].geometry.attributes.position.count)/3,
  shelfBounds:shelf.geometryBounds,displayBounds:display.geometryBounds,garmentClearance,
  walkingBodyClearance:model.colliders[0].minY-(floorPlan.floorY+1.85),supportRays,
  materialBatches:model.group.children.length,triangles,colliders:model.colliders.length,
  canvasDimensions:display.canvasDimensions,configuredContain:display.containedScene,viewChecks,
  eraChecksPassed:true,finiteGeometry:true,imageContentValidated:false};
if(args.length){const filename=path.resolve(args[1]);fs.mkdirSync(path.dirname(filename),{recursive:true});fs.writeFileSync(filename,JSON.stringify(report,null,2)+'\n');}
console.log('\n'+results.length+' single-scene closet geometry and walking-view checks passed.');
console.log(JSON.stringify({...report,checks:undefined},null,2));
