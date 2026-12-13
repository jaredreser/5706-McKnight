/**
 * Keep the remembered property in color and desaturate its surroundings.
 * A shared uniform restores the whole neighborhood's color in the future.
 * This is a material-local final-output operation, not a screen/HUD effect.
 * World positions follow morph/skinning, batching, instancing, and modelMatrix.
 * Sources for the injection points are the repository's Three.js r160 chunks.
 */
export const PROPERTY_COLOR_SCHEMA='mcknight-property-color-v1';
export const PROPERTY_GRAY_WEIGHTS=Object.freeze([.2126,.7152,.0722]);
const patchedMaterials=new WeakMap();
const vertexMarker='// MCKNIGHT_PROPERTY_WORLD_POSITION';
const fragmentMarker='// MCKNIGHT_PROPERTY_FINAL_COLOR';

function readLot(lot){
  const result={x0:Number(lot?.x0),x1:Number(lot?.x1),z0:Number(lot?.z0),z1:Number(lot?.z1)};
  if(!Object.values(result).every(Number.isFinite)||result.x1<result.x0||result.z1<result.z0)throw new TypeError('Property color requires finite, ordered x0/x1/z0/z1 lot bounds.');
  return Object.freeze(result);
}
function coordinates(position){
  const array=Array.isArray(position)||ArrayBuffer.isView(position);
  const x=Number(array?position[0]:position?.x),z=Number(array?(position.length===2?position[1]:position[2]):position?.z);
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Property color requires a finite world X/Z position.');
  return{x,z};
}
function modeOption(options){
  const mode=options.mode??'outside-lot';
  if(!['outside-lot','always-gray','keep-color'].includes(mode))throw new TypeError(`Unknown property color mode: ${mode}`);
  return options.keepColor?'keep-color':mode;
}

/** CPU equivalent of the final fragment mask, for offline rendering/tests. */
export function samplePropertyMask(worldPosition,lot,options={}){
  const bounds=readLot(lot),mode=modeOption(options),{x,z}=coordinates(worldPosition);
  if(options.enabled===false||mode==='keep-color')return 0;
  if(mode==='always-gray')return 1;
  return x>=bounds.x0&&x<=bounds.x1&&z>=bounds.z0&&z<=bounds.z1?0:1;
}

/**
 * Input/output RGB is the final display color, after lighting, tone mapping,
 * output color conversion and fog. A fourth alpha component is preserved.
 * This function does not mutate the input color or any texture pixels.
 */
export function samplePropertyColor(rgb,worldPosition,lot,options={}){
  const result=Array.isArray(rgb)||ArrayBuffer.isView(rgb)?Array.from(rgb):[rgb?.r,rgb?.g,rgb?.b];
  if(result.length<3||!result.slice(0,3).every(Number.isFinite))throw new TypeError('Property color requires finite RGB components.');
  if(samplePropertyMask(worldPosition,lot,options)){
    const gray=result[0]*PROPERTY_GRAY_WEIGHTS[0]+result[1]*PROPERTY_GRAY_WEIGHTS[1]+result[2]*PROPERTY_GRAY_WEIGHTS[2];
    result[0]=result[1]=result[2]=gray;
  }
  return result;
}

function insertBeforeMainEnd(source,code){
  // Ignore braces in comments, and locate main rather than assuming it is the
  // last function. An existing compile hook may append helper functions.
  const visible=source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n\r]*/g,match=>' '.repeat(match.length));
  const main=/\bvoid\s+main\s*\(\s*(?:void\s*)?\)\s*\{/.exec(visible);
  if(!main)throw new Error('Property color could not find a GLSL main function.');
  let depth=1;
  for(let i=main.index+main[0].length;i<visible.length;i++){
    if(visible[i]==='{')depth++;
    else if(visible[i]==='}'&&--depth===0)return source.slice(0,i)+code+'\n'+source.slice(i);
  }
  throw new Error('Property color could not find the end of GLSL main.');
}
function installShader(shader,lotUniform,forceGray,enabledUniform){
  if(shader.vertexShader.includes(vertexMarker)||shader.fragmentShader.includes(fragmentMarker))throw new Error('Property color must be installed once per material shader.');
  const project='#include <project_vertex>';
  if(!shader.vertexShader.includes(project))throw new Error('Property color requires the Three.js project_vertex chunk.');
  shader.uniforms.mcknightLotBounds={value:lotUniform};
  shader.uniforms.mcknightForceGray={value:forceGray};
  shader.uniforms.mcknightGrayEnabled=enabledUniform;
  shader.vertexShader='varying vec2 vMcknightPropertyXZ;\n'+shader.vertexShader.replace(project,`${project}
${vertexMarker}
vec4 mcknightWorldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  mcknightWorldPosition = batchingMatrix * mcknightWorldPosition;
#endif
#ifdef USE_INSTANCING
  mcknightWorldPosition = instanceMatrix * mcknightWorldPosition;
#endif
mcknightWorldPosition = modelMatrix * mcknightWorldPosition;
vMcknightPropertyXZ = mcknightWorldPosition.xz;
`);
  shader.fragmentShader='varying vec2 vMcknightPropertyXZ;\nuniform vec4 mcknightLotBounds;\nuniform float mcknightForceGray;\nuniform float mcknightGrayEnabled;\n'+insertBeforeMainEnd(shader.fragmentShader,`
${fragmentMarker}
float mcknightInsideLot = step( mcknightLotBounds.x, vMcknightPropertyXZ.x )
  * step( vMcknightPropertyXZ.x, mcknightLotBounds.y )
  * step( mcknightLotBounds.z, vMcknightPropertyXZ.y )
  * step( vMcknightPropertyXZ.y, mcknightLotBounds.w );
float mcknightGrayMask = mcknightGrayEnabled * max( mcknightForceGray, 1.0 - mcknightInsideLot );
float mcknightGray = dot( gl_FragColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
gl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( mcknightGray ), mcknightGrayMask );
`);
}
function supportedMaterial(material){
  return Boolean(material&&(material.isMeshStandardMaterial||material.isMeshPhysicalMaterial||material.isMeshBasicMaterial
    ||material.isMeshLambertMaterial||material.isMeshPhongMaterial||material.isMeshToonMaterial||material.isMeshMatcapMaterial
    ||material.isLineBasicMaterial||material.isLineDashedMaterial||material.isPointsMaterial));
}

/**
 * Explicit keepColor tags or option lists preserve whole objects/materials.
 * Inherited monochrome=true forces an entire neighbor object to gray, even if
 * a branch overhangs the remembered lot. All remaining objects use world X/Z.
 *
 * Material clones avoid modifying a shared material elsewhere in the scene.
 * Exempt live interactive groups (such as furnishings) so their existing
 * controllers can keep updating their original material references.
 */
export function applyPropertyColor(THREE,root,lot,options={}){
  if(!root?.traverse||typeof THREE?.Vector4!=='function')throw new TypeError('Property color requires Three.js and an Object3D root.');
  const bounds=readLot(lot),lotUniform=new THREE.Vector4(bounds.x0,bounds.x1,bounds.z0,bounds.z1);
  // Every material and already-compiled program shares this same object.
  // Switching eras never replaces a material, recompiles a shader or repaints
  // source colors, so repeated trips restore the authored colors exactly.
  const enabledUniform={value:options.enabled===false?0:1};
  const keptObjects=new Set(options.keepColorObjects||[]),keptMaterials=new Set(options.keepColorMaterials||[]);
  const keptObjectNames=new Set(options.keepColorObjectNames||[]),keptMaterialNames=new Set(options.keepColorMaterialNames||[]);
  const assignments=[],clones=new Map(),unsupported=[],skippedObjects=[];
  let affectedObjectCount=0,keptObjectCount=0,disposed=false;
  const metadata=Object.freeze({schema:PROPERTY_COLOR_SCHEMA,lot:bounds,weights:PROPERTY_GRAY_WEIGHTS,stage:'final-output-after-fog',boundary:'inclusive',alpha:'preserve'});

  function objectFlags(object){
    let keep=false,monochrome=false;
    for(let node=object;node;node=node.parent){
      keep ||= node.userData?.keepColor===true||keptObjects.has(node)||keptObjectNames.has(node.name);
      monochrome ||= node.userData?.monochrome===true;
      if(node===root)break;
    }
    return{keep,monochrome};
  }
  function materialFor(material,flags){
    if(!material||flags.keep||material.userData?.keepColor===true||keptMaterials.has(material)||keptMaterialNames.has(material.name))return material;
    if(!supportedMaterial(material)){
      unsupported.push({name:material?.name||'',type:material?.type||'unknown'});return material;
    }
    const mode=flags.monochrome||material.userData?.monochrome===true?'always-gray':'outside-lot';
    // Reapplying to a previously treated tree starts from its original source
    // material, so wrappers never recursively inject the same varying/uniform.
    const source=patchedMaterials.get(material)?.source||material;
    let modes=clones.get(source);if(!modes){modes=new Map();clones.set(source,modes);}
    if(modes.has(mode))return modes.get(mode);
    const clone=source.clone(),previousCompile=source.onBeforeCompile,previousKey=source.customProgramCacheKey;
    const materialMetadata=Object.freeze({...metadata,mode});
    clone.userData={...clone.userData,propertyColor:materialMetadata};
    clone.onBeforeCompile=function(shader,renderer){
      if(typeof previousCompile==='function')previousCompile.call(this,shader,renderer);
      installShader(shader,lotUniform,mode==='always-gray'?1:0,enabledUniform);
    };
    clone.customProgramCacheKey=function(){
      // The source context preserves Three's default onBeforeCompile key and
      // any custom upstream key without referring recursively to this wrapper.
      const previous=typeof previousKey==='function'?previousKey.call(source):'';
      return `${previous}|${PROPERTY_COLOR_SCHEMA}`;
    };
    clone.needsUpdate=true;
    patchedMaterials.set(clone,{source,mode});modes.set(mode,clone);return clone;
  }
  root.traverse(object=>{
    if(!object.material)return;
    if(!(object.isMesh||object.isLine||object.isPoints)){skippedObjects.push({name:object.name,type:object.type});return;}
    const flags=objectFlags(object),original=object.material;
    const installed=Array.isArray(original)?original.map(material=>materialFor(material,flags)):materialFor(original,flags);
    const changed=Array.isArray(original)?original.some((material,index)=>material!==installed[index]):original!==installed;
    if(!changed){keptObjectCount++;return;}
    object.material=installed;assignments.push({object,original,installed,expected:Array.isArray(installed)?installed.slice():installed});affectedObjectCount++;
  });

  function getState(){
    return{schema:PROPERTY_COLOR_SCHEMA,disposed,enabled:enabledUniform.value===1,affectedObjects:affectedObjectCount,keptObjects:keptObjectCount,
      patchedMaterials:[...clones.values()].reduce((sum,modes)=>sum+modes.size,0),
      unsupportedMaterials:unsupported.map(item=>({...item})),skippedObjects:skippedObjects.map(item=>({...item})),metadata};
  }
  function setEnabled(enabled){
    if(typeof enabled!=='boolean')throw new TypeError('Property color enabled state must be a boolean.');
    if(disposed)return false;
    const value=enabled?1:0,changed=value!==enabledUniform.value;
    enabledUniform.value=value;
    return changed;
  }
  function setEra(year){
    const value=Number(year);
    if(![1981,1987,2026].includes(value))throw new RangeError('Property color requires 1981, 1987 or 2026.');
    return setEnabled(value!==2026);
  }
  function sampleOptionsForState(sampleOptions){
    return{...sampleOptions,enabled:enabledUniform.value===1&&sampleOptions.enabled!==false};
  }
  function dispose(){
    if(disposed)return;disposed=true;
    for(const {object,original,installed,expected} of assignments){
      if(object.material!==installed)continue;
      if(Array.isArray(installed))object.material=installed.map((material,index)=>material===expected[index]?original[index]:material);
      else object.material=original;
    }
    for(const modes of clones.values())for(const material of modes.values())material.dispose();
  }
  return{metadata,getState,setEnabled,setEra,
    sampleMask:(worldPosition,sampleOptions={})=>samplePropertyMask(worldPosition,bounds,sampleOptionsForState(sampleOptions)),
    sampleColor:(rgb,worldPosition,sampleOptions={})=>samplePropertyColor(rgb,worldPosition,bounds,sampleOptionsForState(sampleOptions)),
    dispose};
}
