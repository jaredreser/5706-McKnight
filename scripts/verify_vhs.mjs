// Exercise the live Three.js resources, control states, and render boundaries
// without creating a browser GL context. No frame rate is inferred here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {createVHS,tapeDate,tapeRatio,tapeViewport} from '../dist/js/vhs.js';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const elements=new Map();
const document={
  querySelector(id){
    assert(html.includes('id="'+id.slice(1)+'"'),id);
    if(!elements.has(id))elements.set(id,{
      hidden:true,attrs:{},setAttribute(k,v){this.attrs[k]=v;},
      append(canvas){canvas.parentNode=this;this.firstElementChild=canvas;}
    });
    return elements.get(id);
  },
  createElement(){return {getContext(){return {fillRect(){}};}};}
};
const $=id=>document.querySelector(id);
const reduced={matches:false};
globalThis.matchMedia=()=>reduced;
let changes=0,worlds=0,bound=null,draws=0,freed=0,last,field,width=1024,fail=false;
const renderer={
  autoClear:true,info:{autoReset:true},domElement:{focus(){}},
  getDrawingBufferSize(size){size.set(width,576);},
  capabilities:{isWebGL2:true},extensions:{has:()=>true},
  getRenderTarget(){return bound;},
  setRenderTarget(t){bound=t;},
  render(scene,camera){
    assert.equal(scene.children.length,1);
    const mesh=scene.children[0];
    assert.equal(mesh.geometry.attributes.position.count,3);
    assert(camera.isCamera&&!mesh.frustumCulled&&!mesh.material.depthTest);
    assert(!this.autoClear&&!this.info.autoReset);
    assert.equal(bound,null);assert.equal(mesh.material.uniforms.picture.value,last.texture);
    field=mesh.material.uniforms.field.value;draws++;
    if(fail)throw Error('fixture');
  }
};
function drawWorld(){
  worlds++;
  if(!bound)return;
  assert(bound.isWebGLRenderTarget&&bound.samples===0&&bound.depthBuffer&&!bound.stencilBuffer);
  assert.equal(bound.width,width);assert.equal(bound.height,576);
  assert(!bound.texture.generateMipmaps);
  assert.equal(bound.texture.type,renderer.capabilities.isWebGL2?T.HalfFloatType:T.UnsignedByteType);
  if(last!==bound)bound.addEventListener('dispose',()=>freed++);
  last=bound;
}
const options={T,document,renderer,params:new URLSearchParams(),onChange(){changes++;}};
const mode=createVHS(options);
mode.draw(1,1981,'everyday',drawWorld);
assert.equal(draws,0);assert.equal(worlds,1);assert(!last);assert(!mode.enabled);
assert.equal($('#camera-standard').attrs['aria-pressed'],'true');
$('#camera-vhs').onclick();assert(mode.enabled);
assert.equal($('#camera-vhs').attrs['aria-pressed'],'true');
assert.equal(changes,1);
mode.draw(50,1987,'christmas',drawWorld);
assert(!$('#vhs-display').hidden&&!$('#vhs-stamp').hidden);
assert.equal(field,1);
assert.equal($('#vhs-rec').firstElementChild.width,18);
const first=last;
mode.draw(100,1981,'birthday',drawWorld);assert.equal(field,3);assert.equal(first,last);
$('#vhs-date').checked=false;$('#vhs-date').onchange();assert($('#vhs-stamp').hidden);
width=650;reduced.matches=true;mode.draw(300,1981,'everyday',drawWorld);
assert.equal(field,0);assert.equal(first,last);assert.equal(freed,1);
assert.equal(worlds,4);assert.equal(draws,3);
fail=true;assert.throws(()=>mode.draw(400,1981,'everyday',drawWorld),/fixture/);
assert(renderer.autoClear&&renderer.info.autoReset);
fail=false;mode.release();assert.equal(freed,2);assert(mode.enabled);
mode.draw(510,2026,'birthday',drawWorld);assert($('#vhs-stamp').hidden);
$('#camera-standard').onclick();assert(!mode.enabled);
assert.equal(freed,3);assert($('#vhs-display').hidden);
mode.draw(610,1987,'everyday',drawWorld);assert.equal(worlds,7);assert.equal(draws,5);
assert(createVHS({...options,params:new URLSearchParams('vhs=1')}).enabled);
assert.equal(tapeDate(1981,'birthday'),'OCT 1981');
assert.equal(tapeDate(1987,'christmas'),'DEC 25 1987');
assert.equal(tapeDate(1987,'everyday'),'1987');
assert.equal(tapeDate(2026,'christmas'),'2026');
assert(tapeRatio(1,1920,1080,'auto',true,2)<tapeRatio(1,1920,1080,'auto',true,0));
for(const [w,h,desktop] of [[1920,1080,true],[390,844,false],[3440,1440,true],[844,390,false]]){
  const frame=tapeViewport(w,h,true);
  assert(Math.abs(frame.width/frame.height-4/3)<1e-9);
  assert.equal(frame.width+frame.left*2,w);
  assert.equal(frame.height+frame.top*2,h);
  assert(frame.left===0||frame.top===0);
  assert.deepEqual(tapeViewport(w,h,false),{width:w,height:h,left:0,top:0});
  for(const ratio of [.6,1,1.5])for(const quality of ['light','auto','high']){
    const r=tapeRatio(ratio,w,h,quality,desktop);
    const limit=quality==='light'?360000:quality==='high'?1000000:desktop?660000:420000;
    assert(r<=ratio&&r>0);assert(Math.floor(w*r)*Math.floor(h*r)<=limit);
  }
}
renderer.capabilities.isWebGL2=false;
const player=createVHS({...options,params:new URLSearchParams('vhs=1')});
player.draw(310,1987,'everyday',drawWorld);assert.equal(bound,null);
assert.throws(()=>player.draw(380,1987,'everyday',()=>{throw Error('failed draw');}),/failed draw/);
assert.equal(bound,null);player.release();
console.log('PASS VHS off, on, reduced motion, dates, resize, cleanup, renderer state and pixel limits');
