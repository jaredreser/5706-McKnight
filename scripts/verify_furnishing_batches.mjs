// Check the actual batcher against the original rendered triangle stream.
// Includes curved UV seams, reflected joinery, mixed indexed/flat sources,
// moving linkages and a frozen child carried by a moving parent. No WebGL.
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createFurnishingKit} from '../dist/js/furnishing-kit.js';

const results=[];
const check=(name,fn)=>{fn();results.push(name);console.log('PASS '+name);};
const kit=createFurnishingKit(THREE,{floorY:.465},'Batch preservation fixture');
const mat=kit.material('fixture smooth glazed surface',0x527786,{wood:false,roughness:.25});
const staticItem=kit.item({id:'fixture-static',roomId:'test',x:2,z:-3,yaw:.37,width:2,depth:2,height:2});
const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.5,0,0),new THREE.Vector3(0,.7,.2),new THREE.Vector3(.4,.5,-.1)]);
const tube=kit.mesh(staticItem,'curved tube with UV seam',new THREE.TubeGeometry(curve,20,.04,9,false),mat,.1,.5,.2);
tube.rotation.set(.1,.3,.2);tube.scale.set(.8,1.1,.9);
const reflected=kit.mesh(staticItem,'reflected rounded detail',new THREE.SphereGeometry(.23,16,12),mat,-.2,.35,-.1);
reflected.rotation.set(.2,.1,-.3);reflected.scale.set(-1.1,.7,1.3);
const flat=new THREE.BufferGeometry();flat.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.2,0,0,0,.15,0],3));
const plain=kit.mesh(staticItem,'reflected flat triangle without UV or normal',flat,mat,.3,.8,0);plain.scale.x=-1;
const movingItem=kit.item({id:'fixture-linkage',roomId:'test',x:-1,z:1,width:1,depth:1,height:1,motion:'fixture-linkage',eras:[1987]});
const moving=kit.mesh(movingItem,'animated reflected curved hinge',new THREE.TorusGeometry(.2,.04,9,18),mat,0,.5,0);
moving.scale.set(-1,.8,1.1);moving.rotation.set(.3,.1,.2);

// Preserve the pre-optimization draw stream as the reference: expansion
// before transform and reflection, exactly as existing models were rendered.
kit.group.updateMatrixWorld(true);
const expected=new Map();
kit.group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const key=mesh===moving?'fixture-linkage':'',entry=expected.get(key)??{positions:[],normals:[],uvs:[],sourceVertices:0,parts:[]};
  const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);
  const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,flip=mesh.matrixWorld.determinant()<0;
  for(let i=0;i<p.count;i++){
    const j=flip?(i%3===0?i+1:i%3===1?i-1:i):i;
    entry.positions.push(p.getX(j),p.getY(j),p.getZ(j));
    entry.normals.push(n?.getX(j)??0,n?.getY(j)??1,n?.getZ(j)??0);
    entry.uvs.push(uv?.getX(j)??0,uv?.getY(j)??0);
  }
  entry.sourceVertices+=mesh.geometry.attributes.position.count;entry.parts.push(mesh.name);expected.set(key,entry);g.dispose();
});
const built=kit.finish(),meshes=built.group.children;
const expand=(geometry,key)=>{
  const a=geometry.attributes[key],index=geometry.index,out=new Float32Array(index.count*a.itemSize);
  for(let i=0;i<index.count;i++)for(let j=0;j<a.itemSize;j++)out[i*a.itemSize+j]=a.array[index.getX(i)*a.itemSize+j];
  return out;
};

check('curved and reflected triangles keep exact positions, normals, UVs and material boundaries',()=>{
  assert.equal(meshes.length,2);
  for(const mesh of meshes){
    const reference=expected.get(mesh.userData.motion),g=mesh.geometry;
    assert(g.index);assert.equal(g.attributes.position.count,reference.sourceVertices);
    assert.equal(g.index.count,reference.positions.length/3);
    for(const [key,values]of [['position',reference.positions],['normal',reference.normals],['uv',reference.uvs]])
      assert.deepEqual(expand(g,key),new Float32Array(values),key+' changed in '+mesh.userData.motion);
    assert.deepEqual(mesh.userData.parts,reference.parts);assert.equal(mesh.material,mat);
    assert(mesh.castShadow&&mesh.receiveShadow&&mesh.frustumCulled);
    for(const value of g.index.array)assert(value>=0&&value<g.attributes.position.count);
    assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius));
  }
});

check('static local matrices stay frozen while their parent can move and rotate',()=>{
  const mesh=meshes.find(m=>!m.userData.motion);
  assert.equal(mesh.matrixAutoUpdate,false);assert.equal(mesh.matrixWorldAutoUpdate,true);
  let compositions=0;const update=mesh.updateMatrix;
  mesh.updateMatrix=function(){compositions++;return update.call(this);};
  const vertex=new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,0);
  built.group.position.set(.7,1.1,-.4);built.group.rotation.y=.63;built.group.updateMatrixWorld(true);
  const actual=vertex.clone().applyMatrix4(mesh.matrixWorld),wanted=vertex.clone().applyMatrix4(built.group.matrixWorld);
  assert(actual.distanceTo(wanted)<1e-12);
  for(let i=0;i<5;i++)built.group.updateMatrixWorld();
  assert.equal(compositions,0,'A static batch recomposed its unchanged local matrix');
  mesh.updateMatrix=update;
});

check('motion-tagged batches still accept transform properties and explicit animated matrices',()=>{
  const mesh=meshes.find(m=>m.userData.motion);
  assert.equal(mesh.matrixAutoUpdate,true);
  mesh.position.set(.2,.4,-.1);mesh.rotation.set(.1,.2,.3);mesh.scale.set(.9,1.1,.8);built.group.updateMatrixWorld(true);
  const local=new THREE.Matrix4().compose(mesh.position,mesh.quaternion,mesh.scale);
  assert.deepEqual(mesh.matrix.toArray(),local.toArray());
  assert.deepEqual(mesh.matrixWorld.toArray(),new THREE.Matrix4().multiplyMatrices(built.group.matrixWorld,local).toArray());
  mesh.matrixAutoUpdate=false;mesh.matrix.makeRotationX(.48);mesh.matrix.setPosition(.3,-.2,.1);mesh.matrixWorldNeedsUpdate=true;
  built.group.updateMatrixWorld(true);
  assert.deepEqual(mesh.matrixWorld.toArray(),new THREE.Matrix4().multiplyMatrices(built.group.matrixWorld,mesh.matrix).toArray());
});

check('era switching and visibility reuse the same batches, materials and colliders',()=>{
  const resources=meshes.map(m=>({mesh:m,geometry:m.geometry,material:m.material})),solids=[...built.colliders];
  for(const year of [1981,1987,2026,1981,1987]){
    built.setEra(year);
    for(const {mesh,geometry,material}of resources){assert.equal(mesh.geometry,geometry);assert.equal(mesh.material,material);assert.equal(mesh.visible,mesh.userData.eras.includes(year));}
    for(const solid of solids){assert(built.colliders.includes(solid));assert.equal(solid.enabled,solid.eras.includes(year));}
  }
  built.setVisible(false);assert(meshes.every(mesh=>!mesh.visible));assert(solids.every(solid=>!solid.enabled));
  built.setVisible(true);assert(meshes.every(mesh=>mesh.visible));
});

check('a batch beyond 65,535 vertices retains valid 32-bit indices',()=>{
  const large=createFurnishingKit(THREE,{floorY:0},'Large index fixture');
  const owner=large.item({id:'large-index-fixture',roomId:'test',x:0,z:0,width:1,depth:1,height:1,collide:false});
  const data=new Float32Array(65538*3);data[3]=1;data[65537*3+1]=1;
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(data,3));geometry.setIndex([0,1,65537]);
  large.mesh(owner,'large source geometry',geometry,mat);
  const result=large.finish(),mesh=result.group.children[0];
  assert(mesh.geometry.index.array instanceof Uint32Array);assert.deepEqual([...mesh.geometry.index.array],[0,1,65537]);
  assert.equal(mesh.geometry.attributes.position.count,65538);
  const hits=new THREE.Raycaster(new THREE.Vector3(.2,.2,1),new THREE.Vector3(0,0,-1)).intersectObject(mesh);
  assert.equal(hits.length,1,'Indexed triangles remain pickable');
});

const oldBytes=[...expected.values()].reduce((sum,e)=>sum+(e.positions.length+e.normals.length+e.uvs.length)*4,0);
const newBytes=meshes.reduce((sum,m)=>sum+Object.values(m.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)+m.geometry.index.array.byteLength,0);
assert(newBytes<oldBytes*.6);
console.log(JSON.stringify({passed:results.length,referenceBytes:oldBytes,indexedBytes:newBytes,storageReduction:1-newBytes/oldBytes,scope:'Exact geometry and transform checks; no measured GPU frame-rate claim.'}));
