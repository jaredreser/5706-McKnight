/* Observe the already-updated scene, without touching its transforms or
 * allocating vertex copies. Camera changes need a color pass; only changes
 * to the depth-casting scene need another shadow pass. Private uniforms held
 * inside onBeforeCompile closures and uncommon material pipeline flags require
 * material.needsUpdate or the caller's explicit invalidate, as used by the
 * app's era/property-color and quality controls. Poll the fields and resource
 * bindings that can change in this scene instead of every Three material API.
 */
const colorFields=['color','emissive','specular','specularColor','attenuationColor','sheenColor','blendColor'];
const mapFields=['map','alphaMap','envMap','lightMap','aoMap','bumpMap','normalMap','displacementMap','emissiveMap','roughnessMap','metalnessMap','specularMap','specularColorMap','specularIntensityMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','transmissionMap','thicknessMap','iridescenceMap','iridescenceThicknessMap','sheenColorMap','sheenRoughnessMap','anisotropyMap','gradientMap','matcap'];

function state(){return {values:[],cursor:0,changed:false};}
function begin(s){s.cursor=0;s.changed=false;return s;}
function put(s,value){const i=s.cursor++;if(s.values[i]!==value){s.values[i]=value;s.changed=true;}}
function end(s){if(s.values.length!==s.cursor){s.values.length=s.cursor;s.changed=true;}return s.changed;}
function array(s,values){const n=values?.length??0;put(s,n);const start=s.cursor;s.cursor+=n;for(let i=0;i<n;i++)if(s.values[start+i]!==values[i]){s.values[start+i]=values[i];s.changed=true;}}
function matrix(s,value){array(s,value?.elements);}
function color(s,value){put(s,value?.r);put(s,value?.g);put(s,value?.b);}
function vector(s,value){put(s,value?.x);put(s,value?.y);put(s,value?.z);put(s,value?.w);}
function attribute(s,a){put(s,a);if(a){put(s,a.version);put(s,a.count);put(s,a.itemSize);put(s,a.normalized);put(s,a.array);put(s,a.data);put(s,a.data?.version);}}
function planes(s,items){put(s,items?.length??0);if(items)for(const p of items){vector(s,p.normal);put(s,p.constant);}}

export function createRenderStateTracker({scene}){
  if(!scene?.isObject3D)throw new TypeError('Render tracking needs the actual Three.js scene.');
  const objects=new Map(),geometries=new WeakMap(),materials=new WeakMap(),textures=new WeakMap();
  const cameraState=state(),sceneState=state(),lightState=state(),shadowLightState=state();
  let serial=0,invalidation=0,forcedVisual=true,forcedShadows=true;
  const stats={samples:0,visualChanges:0,shadowChanges:0,trackedObjects:0,visibleCasters:0};
  function textureRevision(t){
    if(!t)return 0;
    let r=textures.get(t);if(!r){r={serial:-1,revision:0,matrix:state()};textures.set(t,r);}
    if(r.serial===serial)return r.revision;r.serial=serial;
    const source=t.source,image=t.image;
    let changed=r.version!==t.version||r.source!==source||r.sourceVersion!==source?.version||r.image!==image||
      r.x!==t.offset.x||r.y!==t.offset.y||r.rx!==t.repeat.x||r.ry!==t.repeat.y||r.cx!==t.center.x||r.cy!==t.center.y||r.rotation!==t.rotation||
      r.flipY!==t.flipY||r.colorSpace!==t.colorSpace||r.mapping!==t.mapping;
    if(changed){r.version=t.version;r.source=source;r.sourceVersion=source?.version;r.image=image;r.invalidation=invalidation;
      r.x=t.offset.x;r.y=t.offset.y;r.rx=t.repeat.x;r.ry=t.repeat.y;r.cx=t.center.x;r.cy=t.center.y;r.rotation=t.rotation;
      r.flipY=t.flipY;r.colorSpace=t.colorSpace;r.mapping=t.mapping;}
    if(t.matrixAutoUpdate===false){const m=begin(r.matrix);matrix(m,t.matrix);if(end(m))changed=true;}
    else if(r.matrix.values.length){r.matrix.values.length=0;changed=true;}
    if(changed)r.revision++;return r.revision;
  }
  function texture(s,t){put(s,t);put(s,textureRevision(t));}
  function uniform(s,value,depth=0){
    if(value==null||typeof value!=='object'){put(s,value);return;}
    if(value.isTexture){texture(s,value);return;}
    if(value.isColor){color(s,value);return;}
    if(value.isVector2||value.isVector3||value.isVector4||value.isQuaternion){vector(s,value);return;}
    if(value.isMatrix3||value.isMatrix4){matrix(s,value);return;}
    if(depth>=4){put(s,value);return;}
    if(Array.isArray(value)||ArrayBuffer.isView(value)){
      put(s,value.length);for(let i=0;i<value.length;i++)uniform(s,value[i],depth+1);return;
    }
    // Bounded traversal handles public ShaderMaterial uniform structs without
    // chasing arbitrary application objects or cyclic private shader state.
    put(s,value);
    for(const key in value){put(s,key);uniform(s,value[key],depth+1);}
  }
  function pollColors(previous,object,keys){
    let changed=false,index=0;
    for(let i=0;i<keys.length;i++){
      const c=object[keys[i]],r=c?.r,g=c?.g,b=c?.b;
      if(previous[index]!==r||previous[index+1]!==g||previous[index+2]!==b){previous[index]=r;previous[index+1]=g;previous[index+2]=b;changed=true;}index+=3;
    }
    return changed;
  }
  function materialRevision(m){
    if(!m)return null;
    let r=materials.get(m);
    if(!r){r={serial:-1,visualRevision:0,shadowRevision:0,version:-1,previous:{version:-1,visible:undefined,side:undefined,transparent:undefined,opacity:undefined,alphaTest:undefined,alphaHash:undefined,depthTest:undefined,depthWrite:undefined,wireframe:undefined,roughness:undefined,metalness:undefined,emissiveIntensity:undefined,envMapIntensity:undefined,displacementScale:undefined,displacementBias:undefined,size:undefined,linewidth:undefined,shadowSide:undefined,wireframeLinewidth:undefined,clipShadows:undefined,clipIntersection:undefined,depthPacking:undefined},colors:[],maps:[],mapVersions:[],shadowMaps:[],shadowMapVersions:[],uniform:state()};materials.set(m,r);}
    if(r.serial===serial)return r;r.serial=serial;
    if(r.version!==m.version||r.invalidation!==invalidation){
      r.version=m.version;r.invalidation=invalidation;
      r.colorKeys=colorFields.filter(key=>m[key]);
      r.mapKeys=mapFields.filter(key=>key==='map'||key==='alphaMap'||key==='displacementMap'||key==='emissiveMap'||m[key]);

    }
    const p=r.previous;
    let v=p.version!==m.version||p.visible!==m.visible||p.side!==m.side||p.transparent!==m.transparent||p.opacity!==m.opacity||p.alphaTest!==m.alphaTest||p.alphaHash!==m.alphaHash||p.depthTest!==m.depthTest||p.depthWrite!==m.depthWrite||p.wireframe!==m.wireframe||p.roughness!==m.roughness||p.metalness!==m.metalness||p.emissiveIntensity!==m.emissiveIntensity||p.envMapIntensity!==m.envMapIntensity||p.displacementScale!==m.displacementScale||p.displacementBias!==m.displacementBias||p.size!==m.size||p.linewidth!==m.linewidth,
      s=p.version!==m.version||p.visible!==m.visible||p.side!==m.side||p.shadowSide!==m.shadowSide||p.alphaTest!==m.alphaTest||p.alphaHash!==m.alphaHash||p.wireframe!==m.wireframe||p.wireframeLinewidth!==m.wireframeLinewidth||p.clipShadows!==m.clipShadows||p.clipIntersection!==m.clipIntersection||p.displacementScale!==m.displacementScale||p.displacementBias!==m.displacementBias||p.depthPacking!==m.depthPacking;
    if(v||s){p.version=m.version;p.visible=m.visible;p.side=m.side;p.transparent=m.transparent;p.opacity=m.opacity;p.alphaTest=m.alphaTest;p.alphaHash=m.alphaHash;p.depthTest=m.depthTest;p.depthWrite=m.depthWrite;p.wireframe=m.wireframe;p.roughness=m.roughness;p.metalness=m.metalness;p.emissiveIntensity=m.emissiveIntensity;p.envMapIntensity=m.envMapIntensity;p.displacementScale=m.displacementScale;p.displacementBias=m.displacementBias;p.size=m.size;p.linewidth=m.linewidth;p.shadowSide=m.shadowSide;p.wireframeLinewidth=m.wireframeLinewidth;p.clipShadows=m.clipShadows;p.clipIntersection=m.clipIntersection;p.depthPacking=m.depthPacking;}
    if(pollColors(r.colors,m,r.colorKeys))v=true;
    for(let i=0;i<r.mapKeys.length;i++){
      const t=m[r.mapKeys[i]],rev=textureRevision(t);
      if(r.maps[i]!==t||r.mapVersions[i]!==rev){r.maps[i]=t;r.mapVersions[i]=rev;v=true;}
    }
    for(let i=0;i<3;i++){
      const t=i===0?m.alphaMap:i===1?m.displacementMap:(m.alphaTest>0||m.alphaHash)?m.map:null,rev=textureRevision(t);
      if(r.shadowMaps[i]!==t||r.shadowMapVersions[i]!==rev){r.shadowMaps[i]=t;r.shadowMapVersions[i]=rev;s=true;}
    }
    if(r.transparent!==m.transparent||r.opacity!==(m.transparent?m.opacity:1))s=true;
    r.transparent=m.transparent;r.opacity=m.transparent?m.opacity:1;
    if(r.compile!==m.onBeforeCompile){r.compile=m.onBeforeCompile;s=true;v=true;}
    if(m.uniforms||m.clippingPlanes||m.normalMap){
      const u=begin(r.uniform);if(m.uniforms){uniform(u,m.uniforms);put(u,m.vertexShader);put(u,m.fragmentShader);}
      if(m.clippingPlanes)planes(u,m.clippingPlanes);if(m.normalMap)vector(u,m.normalScale);
      if(end(u)){v=true;if(m.uniforms||m.clipShadows)s=true;}
    }else if(r.uniform.values.length){r.uniform.values.length=0;v=true;s=true;}
    if(v)r.visualRevision++;if(s)r.shadowRevision++;return r;
  }
  function material(s,m,shadow=false){
    put(s,m);const r=materialRevision(m);put(s,r?(shadow?r.shadowRevision:r.visualRevision):0);
  }
  function attributeChanged(r,a){
    if(r.ref===a&&r.version===a?.version&&r.count===a?.count&&r.array===a?.array&&r.dataVersion===a?.data?.version)return false;
    r.ref=a;r.version=a?.version;r.count=a?.count;r.array=a?.array;r.dataVersion=a?.data?.version;return true;
  }
  function geometryRevision(g){
    if(!g)return 0;
    let r=geometries.get(g);if(!r){r={serial:-1,revision:0,index:{},attributes:Object.create(null),attributeKeys:[],groups:[],morph:state()};geometries.set(g,r);}
    if(r.serial===serial)return r.revision;r.serial=serial;
    let changed=attributeChanged(r.index,g.index),count=0;
    for(const key in g.attributes){if(r.attributeKeys[count]!==key){r.attributeKeys[count]=key;changed=true;}count++;let a=r.attributes[key];if(!a){a=r.attributes[key]={};changed=true;}if(attributeChanged(a,g.attributes[key]))changed=true;}
    if(r.attributeCount!==count){r.attributeCount=count;changed=true;}
    if(r.start!==g.drawRange.start||r.count!==g.drawRange.count){r.start=g.drawRange.start;r.count=g.drawRange.count;changed=true;}
    const groups=g.groups;
    if(r.groups.length!==groups.length*3){r.groups.length=groups.length*3;changed=true;}
    for(let i=0;i<groups.length;i++){
      const k=i*3,a=groups[i];
      if(r.groups[k]!==a.start||r.groups[k+1]!==a.count||r.groups[k+2]!==a.materialIndex){r.groups[k]=a.start;r.groups[k+1]=a.count;r.groups[k+2]=a.materialIndex;changed=true;}
    }
    const morph=begin(r.morph);put(morph,g.morphTargetsRelative);
    for(const key in g.morphAttributes){put(morph,key);const a=g.morphAttributes[key];put(morph,a.length);for(const part of a)attribute(morph,part);}
    if(end(morph))changed=true;
    if(changed)r.revision++;return r.revision;
  }
  function light(object,shown){
    const v=lightState,s=shadowLightState;
    put(v,object);put(v,shown);if(!shown)return;
    matrix(v,object.matrixWorld);color(v,object.color);color(v,object.groundColor);
    for(const key of ['intensity','distance','decay','angle','penumbra','width','height','castShadow'])put(v,object[key]);
    put(v,object.target);matrix(v,object.target?.matrixWorld);
    const shadow=object.shadow;if(!object.castShadow||!shadow)return;
    put(s,object);matrix(s,object.matrixWorld);put(s,object.target);matrix(s,object.target?.matrixWorld);
    for(const key of ['distance','angle','penumbra'])put(s,object[key]);
    for(const key of ['bias','normalBias','radius','blurSamples','focus','autoUpdate']){put(s,shadow[key]);put(v,shadow[key]);}
    vector(s,shadow.mapSize);put(s,shadow.camera);matrix(s,shadow.camera?.projectionMatrix);
    for(const key of ['left','right','top','bottom','near','far','fov','aspect','zoom'])put(s,shadow.camera?.[key]);
  }
  function sample(camera){
    if(!camera?.isCamera)throw new TypeError('Render tracking needs the active camera.');
    serial++;stats.samples++;let visualChanged=forcedVisual,shadowsChanged=forcedShadows,casters=0,visited=0;
    forcedVisual=false;forcedShadows=false;
    const c=begin(cameraState);put(c,camera);matrix(c,camera.matrixWorld);matrix(c,camera.projectionMatrix);put(c,camera.layers.mask);
    if(end(c))visualChanged=true;
    const sceneValues=begin(sceneState);uniform(sceneValues,scene.background);texture(sceneValues,scene.environment);
    put(sceneValues,scene.backgroundBlurriness);put(sceneValues,scene.backgroundIntensity);put(sceneValues,scene.environmentIntensity);
    vector(sceneValues,scene.backgroundRotation);vector(sceneValues,scene.environmentRotation);
    color(sceneValues,scene.fog?.color);put(sceneValues,scene.fog?.near);put(sceneValues,scene.fog?.far);put(sceneValues,scene.fog?.density);
    material(sceneValues,scene.overrideMaterial);
    if(end(sceneValues))visualChanged=true;
    begin(lightState);begin(shadowLightState);
    function visit(object,parentVisible){
      const shown=parentVisible&&object.visible!==false;
      // Three.js layers filter each drawable/light, not its descendants.
      const rendered=shown&&(object.layers.mask&camera.layers.mask)!==0;
      if(object.isLight)light(object,rendered);
      if(object.isMesh||object.isLine||object.isPoints||object.isSprite){
        visited++;let r=objects.get(object);
        if(!r){r={visual:state(),shadow:state(),extra:state(),world:new Float64Array(16),instance:{},instanceColor:{},shown:false,casts:false,seen:0,geometry:null,geometryRevision:0,frustumCulled:undefined,count:undefined,order:undefined,receiveShadow:undefined,material:null,materialVisual:0,materialShadow:0,depth:undefined,depthRevision:0,distance:undefined,distanceRevision:0,multi:undefined};objects.set(object,r);}r.seen=serial;
        const ms=object.material,materialVisible=Array.isArray(ms)?ms.some(m=>m?.visible!==false):ms?.visible!==false;
        const casts=rendered&&materialVisible&&object.castShadow===true;
        const multi=Array.isArray(ms);if(r.multi!==multi&&rendered){visualChanged=true;if(casts)shadowsChanged=true;}r.multi=multi;
        if(r.shown!==rendered)visualChanged=true;if(r.casts!==casts)shadowsChanged=true;
        if(rendered){
          const e=object.matrixWorld.elements;let shapeChanged=false;
          for(let i=0;i<16;i++)if(r.world[i]!==e[i]){r.world[i]=e[i];shapeChanged=true;}
          const revision=geometryRevision(object.geometry);
          if(r.geometry!==object.geometry||r.geometryRevision!==revision){r.geometry=object.geometry;r.geometryRevision=revision;shapeChanged=true;}
          if(r.frustumCulled!==object.frustumCulled||r.count!==object.count){r.frustumCulled=object.frustumCulled;r.count=object.count;shapeChanged=true;}
          if(attributeChanged(r.instance,object.instanceMatrix))shapeChanged=true;
          if(attributeChanged(r.instanceColor,object.instanceColor))visualChanged=true;
          if(shapeChanged){visualChanged=true;if(casts)shadowsChanged=true;}
          if(r.order!==object.renderOrder||r.receiveShadow!==object.receiveShadow){r.order=object.renderOrder;r.receiveShadow=object.receiveShadow;visualChanged=true;}
          if(Array.isArray(ms)){
            const v=begin(r.visual),s=begin(r.shadow);put(v,ms.length);if(casts)put(s,ms.length);
            for(const m of ms){material(v,m);if(casts)material(s,m,true);}
            if(end(v))visualChanged=true;if(end(s)&&casts)shadowsChanged=true;
          }else{
            const m=materialRevision(ms),vr=m?.visualRevision??0,sr=m?.shadowRevision??0;
            if(r.material!==ms||r.materialVisual!==vr){r.materialVisual=vr;visualChanged=true;}
            if(casts&&(r.material!==ms||r.materialShadow!==sr))shadowsChanged=true;
            r.material=ms;r.materialShadow=sr;
          }
          if(casts){
            casters++;
            const depth=object.customDepthMaterial,distance=object.customDistanceMaterial;
            if(depth||distance||r.depth||r.distance){
              const d=materialRevision(depth)?.shadowRevision??0,t=materialRevision(distance)?.shadowRevision??0;
              if(r.depth!==depth||r.depthRevision!==d||r.distance!==distance||r.distanceRevision!==t)shadowsChanged=true;
              r.depth=depth;r.depthRevision=d;r.distance=distance;r.distanceRevision=t;
            }
          }
          if(object.morphTargetInfluences||object.isSprite){
            const extra=begin(r.extra);array(extra,object.morphTargetInfluences);if(object.isSprite)vector(extra,object.center);
            if(end(extra)){visualChanged=true;if(casts)shadowsChanged=true;}
          }
        }
        // No skinned meshes exist in the house. If one is added, continuously
        // refresh it until a bone-palette-aware policy is supplied.
        if(object.isSkinnedMesh&&rendered){visualChanged=true;if(casts)shadowsChanged=true;}
        r.shown=rendered;r.casts=casts;
      }
      for(let i=0;i<object.children.length;i++)visit(object.children[i],shown);
    }
    visit(scene,true);
    if(objects.size!==visited)for(const [object,r]of objects)if(r.seen!==serial){if(r.shown)visualChanged=true;if(r.casts)shadowsChanged=true;objects.delete(object);}
    if(end(lightState))visualChanged=true;if(end(shadowLightState))shadowsChanged=true;
    stats.trackedObjects=objects.size;stats.visibleCasters=casters;
    if(visualChanged)stats.visualChanges++;if(shadowsChanged)stats.shadowChanges++;
    return {visualChanged,shadowsChanged};
  }
  function invalidate({shadows=true}={}){invalidation++;forcedVisual=true;if(shadows)forcedShadows=true;}
  return {sample,invalidate,stats};
}
