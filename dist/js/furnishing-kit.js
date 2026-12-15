/* Shared geometry and placement helpers for the first furnishing pass.
 * Dimensions are in metres. Each item has one documented footprint; visual
 * details are batched by material after its real bounds have been recorded.
 */
const materialCaches=new WeakMap();
const rememberedEras=[1981,1987];
const supportedEras=[...rememberedEras,2026];
// All tables and seating are visual furnishings, with free movement through
// them in every era. Room walls, cabinets and other solid objects still block.
export function isWalkThroughFurniture(def){
  return /\b(table|desk|chair|stool|bench|workbench|sofa|couch)\b/i.test(
    [def.symbol,def.name,def.id].filter(Boolean).join(' '));
}
// Untagged belongings remain historical. Only explicitly tagged permanent
// objects or vegetation can appear after the visit to 2026.
function eraList(value=rememberedEras){
  if(!Array.isArray(value)||!value.length||value.some(year=>!supportedEras.includes(year)))throw new Error('Furnishing eras must contain 1981 or 1987, or 2026.');
  return [...new Set(value)].sort();
}

function woodTexture(THREE){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=512;
  const c=canvas.getContext('2d');if(!c)return null;
  c.fillStyle='#eee6d6';c.fillRect(0,0,128,512);
  let seed=7056;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return(seed>>>0)/4294967296;};
  for(let i=0;i<170;i++){
    const x=rand()*128;c.strokeStyle=`rgba(88,57,30,${.018+rand()*.055})`;c.lineWidth=.3+rand()*1.4;c.beginPath();
    for(let y=0;y<=512;y+=8){const px=x+Math.sin(y*.015+i)*(.5+rand()*2);if(y===0)c.moveTo(px,y);else c.lineTo(px,y);}c.stroke();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;return texture;
}

export function createFurnishingKit(THREE,plan,name='Interior furnishings'){
  const group=new THREE.Group();group.name=name;
  const floorY=plan.floorY, pending=[],items=[],colliders=[];
  let currentYear=1987,visible=true;
  if(!materialCaches.has(THREE))materialCaches.set(THREE,new Map());
  const cache=materialCaches.get(THREE);
  function material(label,color,options={}){
    const {wood:woodOption,...rest}=options;
    const wood=woodOption??/wood|walnut|oak|teak/i.test(label);
    const key=JSON.stringify([label,color,rest,wood]);
    if(cache.has(key))return cache.get(key);
    const m=new THREE.MeshStandardMaterial({color,roughness:.62,...rest});m.name=label;
    if(wood&&!m.map){
      let texture=cache.get('__woodTexture');if(!texture){texture=woodTexture(THREE);if(texture)cache.set('__woodTexture',texture);}
      if(texture)m.map=texture;
    }
    cache.set(key,m);return m;
  }
  function item(def){
    const d={yaw:0,bottom:0,category:'furniture',collide:true,...def,eras:eraList(def.eras)};
    if(isWalkThroughFurniture(d)){d.collide=false;d.walkThrough=true;}
    d.monochrome=d.monochrome===true||/neighbor/i.test(d.spatialScope||'');
    if(!d.id||!d.roomId||![d.x,d.z,d.width,d.depth,d.height,d.bottom,d.yaw].every(Number.isFinite)||Math.min(d.width,d.depth,d.height)<=0)throw new Error(`Invalid furnishing ${d.id||d.name}`);
    const object=new THREE.Group();object.name=d.name||d.id;
    object.position.set(d.x,floorY+d.bottom,d.z);object.rotation.y=d.yaw;
    object.userData={furnishingId:d.id,roomId:d.roomId,eras:d.eras,monochrome:d.monochrome};group.add(object);pending.push({def:d,object});return object;
  }
  function mesh(parent,label,geometry,mat,x=0,y=0,z=0){
    const object=new THREE.Mesh(geometry,mat);object.name=label;object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;
  }
  function box(parent,label,width,height,depth,x,y,z,mat){return mesh(parent,label,new THREE.BoxGeometry(width,height,depth),mat,x,y,z);}
  function cylinder(parent,label,rTop,rBottom,height,x,y,z,mat,segments=24){return mesh(parent,label,new THREE.CylinderGeometry(rTop,rBottom,height,segments),mat,x,y,z);}
  function finish({trackItem}={}){
    // Optional ranges for rearranging individual items within a shared mesh.
    // Keep the normal material batches and draw count in both layouts.
    const ranges=new Map();
    group.updateMatrixWorld(true);
    const owners=new WeakMap();
    for(const {def:d,object} of pending){
      object.traverse(child=>{if(child.isMesh)owners.set(child,d);});
      const bounds=new THREE.Box3().setFromObject(object);
      if(bounds.isEmpty())throw new Error(`No geometry for furnishing ${d.id}`);
      const co=Math.cos(d.yaw),si=Math.sin(d.yaw);
      const ellipse=d.footprintShape==='ellipse';
      const outline=ellipse?Array.from({length:48},(_,i)=>[d.width/2*Math.cos(i*Math.PI/24),d.depth/2*Math.sin(i*Math.PI/24)]):
        [[-d.width/2,-d.depth/2],[d.width/2,-d.depth/2],[d.width/2,d.depth/2],[-d.width/2,d.depth/2]];
      const footprint=outline.map(([x,z])=>[d.x+x*co+z*si,d.z-x*si+z*co]);
      const xs=footprint.map(p=>p[0]),zs=footprint.map(p=>p[1]);
      const record={...d,active:d.eras.includes(currentYear),footprint,geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}};
      items.push(record);
      if(!d.collide)continue;
      const addSolid=(minX,maxX,minZ,maxZ)=>colliders.push({name:d.name||d.id,type:'furnishing',furnishingId:d.id,roomId:d.roomId,
        minX,maxX,minZ,maxZ,minY:floorY+d.bottom,maxY:floorY+d.bottom+d.height,eras:d.eras,enabled:d.eras.includes(currentYear)});
      if(ellipse&&d.yaw===0){
        // Overlapping centered rectangles follow the oval without blocking
        // the air at its four corners. Sample by angle for finer end caps.
        for(let i=0;i<12;i++){
          const rx=d.width/2*Math.cos(i*Math.PI/24),rz=d.depth/2*Math.sin((i+1)*Math.PI/24);
          addSolid(d.x-rx,d.x+rx,d.z-rz,d.z+rz);
        }
      }else addSolid(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs));
    }
    const batches=new Map(),source=[];
    group.traverse(object=>{
      if(!object.isMesh)return;
      if(Array.isArray(object.material))throw new Error(`Furnishing material arrays are unsupported: ${object.name}`);
      // A shared furnishing can change its surface without duplicating its collider.
      const owner=owners.get(object),monochrome=owner?.monochrome===true;
      const shared=owner?.eras||rememberedEras;
      const eras=object.userData.eras?eraList(object.userData.eras).filter(year=>shared.includes(year)):shared;
      // Keep each moving linkage or hanger together after batching by material.
      const motion=object.userData.motion||owner?.motion||'';
      const key=`${motion}:${eras.join(',')}:${Number(monochrome)}:${object.material.uuid}:${Number(object.castShadow)}:${Number(object.receiveShadow)}`;
      if(!batches.has(key))batches.set(key,{material:object.material,eras,monochrome,motion,furnishingIds:new Set(),cast:object.castShadow,receive:object.receiveShadow,positions:[],normals:[],uvs:[],indices:[],parts:[]});
      // Keep each primitive's own shared vertices and seams. Offsetting its
      // indices preserves the exact triangle order without welding surfaces.
      const b=batches.get(key),g=object.geometry.clone();g.applyMatrix4(object.matrixWorld);
      // Reflected joinery loses its negative scale when batched. Preserve the
      // front of each triangle and keep position, normals and UVs together.
      if(object.matrixWorld.determinant()<0){
        if(g.index){
          for(let i=0;i<g.index.count;i+=3){
            const first=g.index.getX(i);g.index.setX(i,g.index.getX(i+1));g.index.setX(i+1,first);
          }
        }else{
          for(const {array,itemSize:k,count} of Object.values(g.attributes)){
            for(let i=0;i<count;i+=3)for(let j=i*k;j<(i+1)*k;j++){
              const tmp=array[j];array[j]=array[j+k];array[j+k]=tmp;
            }
          }
        }
      }
      if(owner)b.furnishingIds.add(owner.id);
      const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,offset=b.positions.length/3;
      for(let i=0;i<p.count;i++){b.positions.push(p.getX(i),p.getY(i),p.getZ(i));b.normals.push(n?.getX(i)??0,n?.getY(i)??1,n?.getZ(i)??0);b.uvs.push(uv?.getX(i)??0,uv?.getY(i)??0);}
      if(owner&&trackItem?.(owner)){
        const parts=b.partsByItem??=new Map();
        const spans=parts.get(owner.id)??[];
        const last=spans.at(-1);
        if(last&&last.start+last.count===offset)last.count+=p.count;
        else spans.push({start:offset,count:p.count});
        parts.set(owner.id,spans);
      }
      const count=g.index?.count??p.count;
      for(let i=0;i<count;i++)b.indices.push(offset+(g.index?g.index.getX(i):i));
      b.parts.push(object.name);g.dispose();source.push(object);
    });
    for(const object of source){object.parent.remove(object);object.geometry.dispose();}
    for(const {object} of pending)group.remove(object);
    const renderBatches=[];
    for(const b of batches.values()){
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));geometry.setIndex(b.indices);geometry.computeBoundingSphere();
      if(b.partsByItem)for(const [id,spans] of b.partsByItem){
        const entries=ranges.get(id)??[];
        for(const span of spans)entries.push({geometry,...span});
        ranges.set(id,entries);
      }
      const object=new THREE.Mesh(geometry,b.material);object.name=`${name}: ${b.material.name}`;
      object.userData={motion:b.motion,parts:b.parts,eras:b.eras,monochrome:b.monochrome,furnishingIds:[...b.furnishingIds]};
      object.castShadow=b.cast;object.receiveShadow=b.receive;
      // Static batches have baked world-space geometry and an identity local
      // matrix. Their world matrices still follow a moving parent, including
      // the racing cars. Tagged linkages retain their existing motion path.
      if(!b.motion){object.updateMatrix();object.matrixAutoUpdate=false;}
      group.add(object);renderBatches.push(object);
    }
    function applyEra(){
      for(const object of renderBatches)object.visible=visible&&object.userData.eras.includes(currentYear);
      for(const item of items)item.active=item.eras.includes(currentYear);
      for(const collider of colliders)collider.enabled=visible&&collider.eras.includes(currentYear);
      group.userData.currentYear=currentYear;
    }
    function setEra(year){
      if(!supportedEras.includes(year))throw new Error('Choose the 1981 or 1987 furnishing era, or 2026.');
      currentYear=year;applyEra();return currentYear;
    }
    function setVisible(on){visible=Boolean(on);group.visible=visible;applyEra();}
    group.userData={...group.userData,furnishingCount:items.length,note:'Furnishings from Jared’s drawing and photographs; exact dimensions and era-specific appearances remain documented estimates.'};
    applyEra();
    return {group,items,colliders,ranges,setEra,getEra:()=>currentYear,setVisible};
  }
  return {group,material,item,mesh,box,cylinder,finish};
}
