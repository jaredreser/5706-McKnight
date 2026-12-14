/** Scheduler and actual Three state-cache checks. No GPU/layout assertions. */
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.min.js';
import {createFrameBudget} from '../dist/js/frame-budget.js';
import {createRenderStateTracker} from '../dist/js/render-state.js';

const checks=[];
function check(name,run){run();checks.push(name);}
function sampleBudget(hz,{active=true,wake=false,seconds=4}={}){
  const budget=createFrameBudget(),accepted=[];
  for(let i=0;i<hz*seconds;i++){
    const now=i*1000/hz;if(wake)budget.wake(now);
    const tick=budget.step(now,{active});if(tick)accepted.push({now,...tick});
  }
  return {budget,accepted};
}
check('60 Hz active cap at 60/120/144/240 Hz, including continuous 144 Hz pointer wake',()=>{
  for(const hz of [60,120,144,240]){
    const {accepted}=sampleBudget(hz);
    assert(accepted.length>=239&&accepted.length<=241,`${hz} Hz: ${accepted.length} accepted`);
    assert(accepted.every(t=>t.dt>=0&&t.dt<=.04));
    const elapsed=accepted.reduce((sum,t)=>sum+t.dt,0);
    assert(Math.abs(elapsed-(accepted.at(-1).now-accepted[0].now)/1000)<1e-9,'Accepted dt preserves elapsed movement time');
  }
  const {accepted}=sampleBudget(144,{wake:true,active:false});
  assert(accepted.length>=239&&accepted.length<=241,`144 Hz wake cap: ${accepted.length}`);
});
check('30 Hz idle sampling, prompt bounded wake, hold and hidden-tab clock reset',()=>{
  const {accepted}=sampleBudget(144,{active:false});assert.equal(accepted.length,120);
  const b=createFrameBudget();assert.equal(b.step(0).dt,0);
  b.wake(1);assert.equal(b.step(7),null);assert(b.step(17),'Wake advances an idle deadline to the active interval');
  b.keepActive(300);assert.equal(b.step(320).active,true);
  assert.equal(b.step(700).active,false);
  assert.equal(b.step(710,{hidden:true}),null);assert.equal(b.step(30000,{hidden:true}),null);
  assert.equal(b.step(60000).dt,0,'No hidden-time catch-up jump');
  assert.equal(b.step(61000,{active:true}).dt,.04,'Long visible stalls retain the safety dt clamp');
});

const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(60,1,.1,100);
const parent=new THREE.Group(),geometry=new THREE.BoxGeometry(1,1,1),material=new THREE.MeshStandardMaterial();
const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;parent.add(mesh);scene.add(parent);
const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.position.set(4,8,3);scene.add(sun,sun.target);
const tracker=createRenderStateTracker({scene});
const scan=()=>{scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);return tracker.sample(camera);};
function expected(visualChanged,shadowsChanged,label=''){assert.deepEqual(scan(),{visualChanged,shadowsChanged},label);}
function mutation(fn,visual=true,shadows=true){fn();expected(visual,shadows);expected(false,false,'Repeated unchanged state is reusable');}
check('Initial frame invalidates once; identical scene reuses both passes',()=>{expected(true,true);expected(false,false);});
check('Camera motion and lens changes redraw color while preserving fixed-light shadows',()=>{
  mutation(()=>camera.position.x++,true,false);mutation(()=>{camera.fov=50;camera.updateProjectionMatrix();},true,false);
});
check('Parent door transforms, effective visibility, and structural add/remove invalidate shadows',()=>{
  mutation(()=>parent.rotation.y=.3);mutation(()=>parent.visible=false);mutation(()=>parent.visible=true);
  const added=new THREE.Mesh(geometry,material);added.castShadow=true;
  mutation(()=>scene.add(added));mutation(()=>scene.remove(added));
  const decoration=new THREE.Mesh(geometry,material);mutation(()=>scene.add(decoration),true,false);mutation(()=>scene.remove(decoration),true,false);
  assert.equal(tracker.stats.trackedObjects,1,'Removed objects leave no retained scene record');
});
check('Drawable layers follow Three filtering independently of parent layers',()=>{
  mutation(()=>parent.layers.set(4),false,false);
  mutation(()=>mesh.layers.set(4));mutation(()=>camera.layers.enable(4));mutation(()=>camera.layers.disable(4));mutation(()=>mesh.layers.set(0));
});
check('Opaque photos and material color changes do not regenerate shadow maps',()=>{
  const photo=new THREE.CanvasTexture({width:8,height:8});mutation(()=>material.map=photo,true,false);
  mutation(()=>photo.needsUpdate=true,true,false);mutation(()=>material.color.set(0x88aaff),true,false);
  mutation(()=>material.emissive.set(0x101010),true,false);mutation(()=>material.roughness=.35,true,false);
  mutation(()=>material.map=new THREE.Texture(),true,false);
});
check('Alpha/depth/displacement, texture UV and shadow-side changes invalidate relevant shadows',()=>{
  mutation(()=>material.alphaTest=.4);mutation(()=>material.map.needsUpdate=true);
  mutation(()=>material.map.offset.x=.1);
  mutation(()=>material.alphaMap=new THREE.Texture());mutation(()=>material.alphaMap.needsUpdate=true);
  mutation(()=>material.displacementMap=new THREE.Texture());mutation(()=>material.displacementMap.needsUpdate=true);
  mutation(()=>material.displacementScale=.1);mutation(()=>material.shadowSide=THREE.DoubleSide,false,true);
  mutation(()=>mesh.customDepthMaterial=new THREE.MeshDepthMaterial({alphaTest:.5,map:material.map}),false,true);
  mutation(()=>mesh.customDepthMaterial.alphaTest=.25,false,true);
});
check('Geometry updates and draw ranges plus instance transforms/counts invalidate both passes',()=>{
  mutation(()=>geometry.attributes.position.needsUpdate=true);mutation(()=>geometry.index.needsUpdate=true);
  mutation(()=>geometry.setDrawRange(0,12));
  const instances=new THREE.InstancedMesh(geometry,material,3);instances.castShadow=true;scene.add(instances);expected(true,true);expected(false,false);
  mutation(()=>{instances.setMatrixAt(1,new THREE.Matrix4().makeTranslation(3,0,0));instances.instanceMatrix.needsUpdate=true;});
  mutation(()=>instances.count=2);mutation(()=>scene.remove(instances));
});
check('Scene colors and lighting color/intensity reuse depth; sun/target/camera changes refresh it',()=>{
  mutation(()=>scene.background=new THREE.Color(0xabcdef),true,false);
  mutation(()=>scene.fog=new THREE.Fog(0xabcdef,10,80),true,false);mutation(()=>scene.fog.far=90,true,false);
  mutation(()=>sun.color.set(0xffffee),true,false);mutation(()=>sun.intensity=3,true,false);
  mutation(()=>sun.position.x++);mutation(()=>sun.target.position.z++);
  mutation(()=>sun.shadow.camera.left=-7,false,true);
});
check('Public shader uniforms and explicit invalidation cannot leave a frozen visible state',()=>{
  const shader=new THREE.ShaderMaterial({uniforms:{phase:{value:0},tint:{value:new THREE.Vector3(1,1,1)}}});
  mutation(()=>mesh.material=shader);mutation(()=>shader.uniforms.phase.value=1);mutation(()=>shader.uniforms.tint.value.y=.5);
  tracker.invalidate({shadows:false});expected(true,false);expected(false,false);
  tracker.invalidate();expected(true,true);expected(false,false);
});
check('Sampling never updates scene/camera transforms or reallocates scene geometry',()=>{
  const before=mesh.geometry,attributes=mesh.geometry.attributes.position;
  const s=scene.updateMatrixWorld,c=camera.updateMatrixWorld;let updates=0;
  scene.updateMatrixWorld=()=>updates++;camera.updateMatrixWorld=()=>updates++;
  try{for(let i=0;i<30;i++)assert.deepEqual(tracker.sample(camera),{visualChanged:false,shadowsChanged:false});}
  finally{scene.updateMatrixWorld=s;camera.updateMatrixWorld=c;}
  assert.equal(updates,0);assert.equal(mesh.geometry,before);assert.equal(mesh.geometry.attributes.position,attributes);
});
console.log(JSON.stringify({passed:true,scope:'Scheduler timing and real Three scene change detection, no mocked GPU performance claims',checks,tracker:tracker.stats},null,2));
