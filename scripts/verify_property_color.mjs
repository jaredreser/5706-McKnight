#!/usr/bin/env node
/**
 * Deterministic material/shader and CPU-reference checks. Uses the real local
 * Three.js r160 shader sources and transforms, without claiming a WebGL render.
 */
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {vehiclePlacements,buildVehicles} from '../dist/js/vehicles.js';
import {buildBackyardMemories} from '../dist/js/backyard-memories.js';
import {applyPropertyColor,samplePropertyColor,samplePropertyMask,PROPERTY_COLOR_SCHEMA,PROPERTY_GRAY_WEIGHTS} from '../dist/js/property-color.js';

const results=[];
function check(name,fn){fn();results.push(name);console.log(`PASS ${name}`);}
function near(actual,expected,tolerance=1e-9){assert(Math.abs(actual-expected)<=tolerance,`${actual} approximately equals ${expected}`);}
function mesh(material=new THREE.MeshStandardMaterial({color:0xa87532}),name='fixture'){
  const object=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),material);object.name=name;return object;
}
function shader(material,key){
  const original=THREE.ShaderLib[key];
  const result={vertexShader:original.vertexShader,fragmentShader:original.fragmentShader,uniforms:THREE.UniformsUtils.clone(original.uniforms)};
  material.onBeforeCompile(result,{fixture:true});return result;
}

check('canonical lot corners, edges, outside points, and parked family vehicles',()=>{
  const {x0,x1,z0,z1}=site.lot;
  for(const x of [x0,(x0+x1)/2,x1])for(const z of [z0,(z0+z1)/2,z1])assert.equal(samplePropertyMask([x,100,z],site.lot),0,'The inclusive lot rectangle stays in color at every height');
  for(const point of [[x0-.0001,0,z0],[x1+.0001,0,z1],[0,0,z0-.0001],[0,0,z1+.0001]])assert.equal(samplePropertyMask(point,site.lot),1);
  for(const vehicle of vehiclePlacements)assert.equal(samplePropertyMask(vehicle,site.lot),vehicle.id==='volvo'?0:1,`${vehicle.id} follows its actual driveway/street position`);
  assert.equal(samplePropertyMask([-.60,0,15.40],site.lot),1,'The photographed bicycle on McKnight Street is outside the lot');
  assert.equal(samplePropertyMask([site.lot.x1+1,2,-20],site.lot),1,'East neighbor tree position is outside');
});

check('final-output grayscale removes warm lighting/fog tints while preserving inside color and alpha',()=>{
  const warmFinalColor=[.94,.48,.17,.37],copy=warmFinalColor.slice();
  const gray=samplePropertyColor(warmFinalColor,[0,2,15],site.lot);
  const expected=warmFinalColor.slice(0,3).reduce((sum,value,index)=>sum+value*PROPERTY_GRAY_WEIGHTS[index],0);
  assert.deepEqual(gray,[expected,expected,expected,.37]);
  assert.deepEqual(samplePropertyColor(warmFinalColor,[0,2,-5],site.lot),warmFinalColor);
  assert.deepEqual(warmFinalColor,copy,'Sampling never rewrites source colors');
  assert.deepEqual(samplePropertyColor(warmFinalColor,[50,0,50],site.lot,{keepColor:true}),copy,'Grass/street exemptions retain their final color');
  assert.equal(samplePropertyMask([0,2,-5],site.lot,{mode:'always-gray'}),1,'Neighbor branches remain grayscale over the lot');
  assert.equal(samplePropertyMask([0,2,-5],site.lot,{mode:'always-gray',keepColor:true}),0,'Explicit color exemptions have priority');
  assert.deepEqual(samplePropertyColor(new THREE.Color().setRGB(.1,.5,.8),[0,2,-5],site.lot),[.1,.5,.8]);
});

check('world masks follow an unexempt movable object without replacing its material or texture',()=>{
  const group=new THREE.Group(),car=mesh();group.add(car);
  car.position.set(-4.5,.5,13.77);
  const effect=applyPropertyColor(THREE,group,site.lot),material=car.material,point=new THREE.Vector3(0,0,0);
  group.updateMatrixWorld(true);assert.equal(effect.sampleMask(car.localToWorld(point.clone())),1);
  car.position.set(-10.065,.7,-6.25);car.rotation.y=Math.PI;
  group.updateMatrixWorld(true);assert.equal(effect.sampleMask(car.localToWorld(point.clone())),0);
  assert.equal(car.material,material,'Driving needs no material swap or per-frame color rewrite');
  car.position.set(site.lot.x1,0,-4);car.rotation.y=0;group.updateMatrixWorld(true);
  assert.equal(effect.sampleMask(car.localToWorld(new THREE.Vector3(-.4,0,0))),0);
  assert.equal(effect.sampleMask(car.localToWorld(new THREE.Vector3(.4,0,0))),1,'A straddling car uses each visible fragment’s world location');
  effect.dispose();
});

check('real family cars and yellow cable grips retain source colors while the neighbor tree stays gray',()=>{
  const root=new THREE.Group(),vehicles=buildVehicles(THREE,site),backyard=buildBackyardMemories(THREE,site);
  root.add(vehicles.group,backyard.group);
  assert.equal(vehicles.group.userData.keepColor,true,'A family-vehicle ancestor supplies the exemption while driving');
  const authored=[];
  vehicles.group.traverse(object=>{if(object.isMesh)for(const material of Array.isArray(object.material)?object.material:[object.material])authored.push({object,material,color:material.color?.clone(),map:material.map});});
  const yellow=[];backyard.group.traverse(object=>{if(object.isMesh&&object.material.name==='Cable car yellow molded body')yellow.push({object,material:object.material,color:object.material.color.clone()});});
  assert(yellow.length>0,'The real cable handhold geometry must be included');
  for(const entry of yellow)assert.equal(entry.material.userData.keepColor,true,'Yellow is exempt even when its batch inherits cross-property gray scope');
  const neighbors=[];backyard.group.traverse(object=>{if(object.isMesh&&object.userData.furnishingIds?.includes('backyard-cable-tree'))neighbors.push(object);});
  assert(neighbors.length>0,'Verify the real east neighbor tree rather than a placeholder');
  const effect=applyPropertyColor(THREE,root,site.lot);
  function authoredVehiclesUnchanged(){
    for(const {object,material,color,map} of authored){
      assert((Array.isArray(object.material)?object.material:[object.material]).includes(material),'Family-car meshes retain authored materials');
      assert.equal(material.userData.propertyColor,undefined,'No location mask is applied to the family cars');
      if(color)assert(material.color.equals(color),'The color exemption never repaints a car');assert.equal(material.map,map);
    }
  }
  authoredVehiclesUnchanged();
  for(const entry of yellow){assert.equal(entry.object.material,entry.material);assert(entry.material.color.equals(entry.color));assert.equal(entry.material.userData.propertyColor,undefined);}
  for(const object of neighbors)assert.equal(object.material.userData.propertyColor?.mode,'always-gray','Neighbor trunk and branches stay gray even where a branch crosses the property line');
  // Driving remains exempt on the road, far beyond the lot, and back home.
  for(const pose of [{x:60,z:15,yaw:.2},{x:-10.065,z:-6.25,yaw:Math.PI}]){
    vehicles.updatePose('volvo',pose);authoredVehiclesUnchanged();
  }
  const retained=[.94,.48,.17];
  assert.deepEqual(effect.sampleColor(retained,[site.lot.x1+2,2,-25],{keepColor:true}),retained,'Boundary-exempt yellow keeps its full final color');
  const gray=effect.sampleColor(retained,[site.lot.x1-1,3,-25],{mode:'always-gray'});assert.equal(gray[0],gray[1]);assert.equal(gray[1],gray[2]);
  effect.dispose();authoredVehiclesUnchanged();
});

check('cloned materials preserve shared sources and texture pixels, with separate ownership modes',()=>{
  const pixels=new Uint8Array([255,72,20,255]),texture=new THREE.DataTexture(pixels,1,1),source=new THREE.MeshStandardMaterial({map:texture,color:0xe77733});
  const sourceColor=source.color.clone(),sourceHook=source.onBeforeCompile,sourceKey=source.customProgramCacheKey,textureVersion=texture.version;
  const root=new THREE.Group(),first=mesh(source,'dynamic-a'),second=mesh(source,'dynamic-b'),untouched=mesh(source,'outside-the-applied-root');
  const neighbor=new THREE.Group();neighbor.userData.monochrome=true;const branch=mesh(source,'neighbor-branch');neighbor.add(branch);
  const grass=mesh(source,'grass');grass.userData.keepColor=true;root.add(first,second,neighbor,grass);
  const effect=applyPropertyColor(THREE,root,site.lot);
  assert.notEqual(first.material,source);assert.equal(first.material,second.material,'Compatible object batches reuse one clone');
  assert.notEqual(branch.material,first.material,'Forced neighbor gray has its own uniform state');
  assert.equal(first.material.userData.propertyColor.mode,'outside-lot');assert.equal(branch.material.userData.propertyColor.mode,'always-gray');
  assert.equal(grass.material,source);assert.equal(untouched.material,source);
  assert.equal(first.material.map,texture);assert.equal(branch.material.map,texture);
  assert.equal(source.onBeforeCompile,sourceHook);assert.equal(source.customProgramCacheKey,sourceKey);assert(source.color.equals(sourceColor));
  assert.equal(source.userData.propertyColor,undefined);assert.equal(texture.version,textureVersion);assert.deepEqual([...pixels],[255,72,20,255]);
  assert.equal(effect.getState().patchedMaterials,2);effect.dispose();
  assert.equal(first.material,source);assert.equal(second.material,source);assert.equal(branch.material,source);
});

check('inherited keep-color tags and object/material options take priority over neighbor tags',()=>{
  const root=new THREE.Group();root.userData.monochrome=true;
  const branch=mesh(),taggedGrass=new THREE.Group();taggedGrass.userData.keepColor=true;const grass=mesh();taggedGrass.add(grass);
  const explicitGroup=new THREE.Group(),tv=mesh(new THREE.MeshBasicMaterial());explicitGroup.add(tv);
  const namedObject=mesh(undefined,'public-sidewalk'),namedMaterial=mesh();namedMaterial.material.name='retained street material';
  const materialObject=mesh(),materialReference=materialObject.material;
  const materialTagObject=mesh();materialTagObject.material.userData.keepColor=true;
  const originals=[grass,tv,namedObject,namedMaterial,materialObject,materialTagObject].map(object=>object.material);
  root.add(branch,taggedGrass,explicitGroup,namedObject,namedMaterial,materialObject,materialTagObject);
  const effect=applyPropertyColor(THREE,root,site.lot,{keepColorObjects:[explicitGroup],keepColorObjectNames:['public-sidewalk'],keepColorMaterialNames:['retained street material'],keepColorMaterials:[materialReference]});
  assert.equal(branch.material.userData.propertyColor.mode,'always-gray');
  [grass,tv,namedObject,namedMaterial,materialObject,materialTagObject].forEach((object,index)=>assert.equal(object.material,originals[index]));
  assert.equal(effect.getState().patchedMaterials,1);effect.dispose();
});

check('Standard, Physical, Basic, line, and point shaders finish desaturation after color, fog, and dithering',()=>{
  assert.equal(THREE.REVISION,'160','Review shader injection points when upgrading Three.js');
  const materials=[
    [new THREE.MeshStandardMaterial(),'standard'],[new THREE.MeshPhysicalMaterial(),'physical'],[new THREE.MeshBasicMaterial(),'basic'],
    [new THREE.MeshLambertMaterial(),'lambert'],[new THREE.MeshPhongMaterial(),'phong'],[new THREE.MeshToonMaterial(),'toon'],
    [new THREE.MeshMatcapMaterial(),'matcap'],[new THREE.LineBasicMaterial(),'basic'],[new THREE.LineDashedMaterial(),'dashed'],[new THREE.PointsMaterial(),'points'],
  ];
  for(const [source,key] of materials){
    const root=new THREE.Group(),object=source.isLineBasicMaterial?new THREE.Line(new THREE.BufferGeometry(),source):source.isPointsMaterial?new THREE.Points(new THREE.BufferGeometry(),source):mesh(source);root.add(object);
    const effect=applyPropertyColor(THREE,root,site.lot),compiled=shader(object.material,key);
    const marker=compiled.fragmentShader.indexOf('// MCKNIGHT_PROPERTY_FINAL_COLOR');assert(marker>0);
    for(const chunk of ['tonemapping_fragment','colorspace_fragment','fog_fragment','premultiplied_alpha_fragment','dithering_fragment']){
      const index=compiled.fragmentShader.indexOf(`#include <${chunk}>`);if(index>=0)assert(marker>index,`${source.type}: grayscale must follow ${chunk}`);
    }
    assert.equal((compiled.fragmentShader.match(/gl_FragColor\.rgb = mix\(/g)||[]).length,1);
    assert(!compiled.fragmentShader.slice(marker).includes('gl_FragColor.a'),'The effect does not change transparency');
    assert.deepEqual(compiled.uniforms.mcknightLotBounds.value.toArray(),[site.lot.x0,site.lot.x1,site.lot.z0,site.lot.z1]);
    assert.equal(compiled.uniforms.mcknightForceGray.value,0);
    assert(compiled.vertexShader.includes('varying vec2 vMcknightPropertyXZ;'));assert(compiled.fragmentShader.includes('varying vec2 vMcknightPropertyXZ;'));
    const project=compiled.vertexShader.indexOf('#include <project_vertex>'),world=compiled.vertexShader.indexOf('// MCKNIGHT_PROPERTY_WORLD_POSITION');
    assert(world>project,'World coordinates are computed after deformed local geometry is projected');
    effect.dispose();
  }
});

check('instanced and batched geometry use local, instance, and world transforms in Three order',()=>{
  const root=new THREE.Group();root.position.set(-4,0,-5);root.rotation.y=Math.PI/2;
  const object=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial(),2);
  object.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,0,0));object.setMatrixAt(1,new THREE.Matrix4().makeTranslation(0,0,-30));root.add(object);root.updateMatrixWorld(true);
  const effect=applyPropertyColor(THREE,root,site.lot),compiled=shader(object.material,'standard'),text=compiled.vertexShader;
  const local=text.indexOf('vec4 mcknightWorldPosition = vec4( transformed, 1.0 )');
  const batch=text.indexOf('mcknightWorldPosition = batchingMatrix * mcknightWorldPosition');
  const instance=text.indexOf('mcknightWorldPosition = instanceMatrix * mcknightWorldPosition');
  const world=text.indexOf('mcknightWorldPosition = modelMatrix * mcknightWorldPosition');
  assert(local<batch&&batch<instance&&instance<world);
  const matrix=new THREE.Matrix4(),point=new THREE.Vector3();
  object.getMatrixAt(0,matrix);point.set(0,0,0).applyMatrix4(matrix).applyMatrix4(object.matrixWorld);near(point.x,-4);near(point.z,-5);assert.equal(effect.sampleMask(point),0);
  object.getMatrixAt(1,matrix);point.set(0,0,0).applyMatrix4(matrix).applyMatrix4(object.matrixWorld);near(point.x,-34);near(point.z,-5);assert.equal(effect.sampleMask(point),1);
  assert.equal(effect.getState().patchedMaterials,1,'Instances share the shader while using their own world positions');effect.dispose();
});

check('existing compile and cache-key hooks are chained, including helper functions after main',()=>{
  const source=new THREE.MeshStandardMaterial();let calls=0,compileContext=null,keyContext=null;
  source.onBeforeCompile=function(compiled){
    calls++;compileContext=this;
    compiled.uniforms.upstream={value:7};
    compiled.fragmentShader=compiled.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\n// Ignore this brace: }\ngl_FragColor.rgb *= vec3( 1.2, 0.7, 0.5 );');
    compiled.fragmentShader+='\nfloat upstreamHelper() { return 1.0; }\n';
  };
  source.customProgramCacheKey=function(){keyContext=this;return 'upstream-variant-7';};
  const originalHook=source.onBeforeCompile,root=new THREE.Group(),object=mesh(source);root.add(object);
  const effect=applyPropertyColor(THREE,root,site.lot),compiled=shader(object.material,'standard');
  assert.equal(calls,1);assert.equal(compileContext,object.material);assert.equal(compiled.uniforms.upstream.value,7);
  assert.equal(object.material.customProgramCacheKey(),`upstream-variant-7|${PROPERTY_COLOR_SCHEMA}`);assert.equal(keyContext,source);
  const final=compiled.fragmentShader.indexOf('// MCKNIGHT_PROPERTY_FINAL_COLOR');
  assert(final>compiled.fragmentShader.indexOf('gl_FragColor.rgb *= vec3( 1.2'));
  assert(final<compiled.fragmentShader.indexOf('float upstreamHelper()'),'Grayscale belongs to main, not the appended helper');
  assert.equal(source.onBeforeCompile,originalHook);effect.dispose();
});

check('metadata is serializable and matches the offline mask/color sample contract',()=>{
  const root=new THREE.Group(),object=mesh();root.userData.monochrome=true;root.add(object);
  const effect=applyPropertyColor(THREE,root,site.lot),metadata=JSON.parse(JSON.stringify(object.material.userData.propertyColor));
  assert.equal(metadata.schema,PROPERTY_COLOR_SCHEMA);assert.equal(metadata.stage,'final-output-after-fog');assert.equal(metadata.boundary,'inclusive');assert.equal(metadata.alpha,'preserve');
  assert.deepEqual(metadata.lot,site.lot);assert.deepEqual(metadata.weights,[.2126,.7152,.0722]);assert.equal(metadata.mode,'always-gray');
  const color=[.8,.2,.1],point=[0,2,-3];
  assert.equal(effect.sampleMask(point,{mode:metadata.mode}),1);
  const cpu=effect.sampleColor(color,point,{mode:metadata.mode}),luma=color.reduce((sum,channel,index)=>sum+channel*metadata.weights[index],0);
  assert.deepEqual(cpu,[luma,luma,luma]);assert.equal(shader(object.material,'standard').uniforms.mcknightForceGray.value,1);
  effect.dispose();
});

check('material arrays, unsupported custom shaders, and disposal do not damage later edits',()=>{
  const sourceA=new THREE.MeshStandardMaterial(),sourceB=new THREE.MeshBasicMaterial(),root=new THREE.Group(),object=mesh([sourceA,sourceB]);
  const custom=new THREE.ShaderMaterial(),sky=mesh(custom,'external custom sky');root.add(object,sky);
  const effect=applyPropertyColor(THREE,root,site.lot);let disposals=0;
  object.material.forEach(material=>material.addEventListener('dispose',()=>disposals++));
  assert.equal(effect.getState().unsupportedMaterials.length,1);assert.equal(sky.material,custom);
  const laterReplacement=new THREE.MeshBasicMaterial();object.material[1]=laterReplacement;
  effect.dispose();effect.dispose();
  assert.equal(object.material[0],sourceA);assert.equal(object.material[1],laterReplacement,'A later material edit is preserved');
  assert.equal(disposals,2,'Only the two owned clones are disposed once');assert.equal(effect.getState().disposed,true);
});

check('invalid lot bounds and invalid samples fail clearly before scene mutation',()=>{
  const root=new THREE.Group(),object=mesh(),source=object.material;root.add(object);
  for(const lot of [{},{x0:2,x1:1,z0:0,z1:1},{x0:0,x1:1,z0:NaN,z1:1}])assert.throws(()=>applyPropertyColor(THREE,root,lot),/lot bounds/);
  assert.equal(object.material,source);
  assert.throws(()=>samplePropertyMask([NaN,0,0],site.lot),/world X\/Z/);
  assert.throws(()=>samplePropertyColor([NaN,1,1],[0,0,0],site.lot),/RGB/);
  assert.throws(()=>samplePropertyMask([0,0,0],site.lot,{mode:'unsupported'}),/mode/);
});

console.log(JSON.stringify({passed:true,checks:results.length,threeRevision:THREE.REVISION,scope:'Real Three.js shader construction, material/texture isolation, transform checks, and deterministic final-output CPU reference; no WebGL render claim',results},null,2));
