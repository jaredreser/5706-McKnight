#!/usr/bin/env node
/** Future unlock, visitor profiles, and reversible neighborhood color state. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from '../dist/vendor/three.module.min.js';
import { createEraControls, rememberedYears, futureYear, supportedYears, FUTURE_UNLOCK_STORAGE_KEY } from '../dist/js/era-controls.js';
import { createPerspectiveControls } from '../dist/js/perspective-controls.js';
import { getPerspectiveProfile } from '../dist/js/walk-view.js';
import { applyPropertyColor, samplePropertyMask, samplePropertyColor } from '../dist/js/property-color.js';

const results=[];
function check(name,run){run();results.push(name);console.log(`PASS ${name}`);}
class Button {
  constructor(dataset){this.dataset=dataset;this.hidden=false;this.disabled=false;this.attributes=new Map();this.events=new Map();this.classes=new Set();this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name)};}
  setAttribute(name,value){this.attributes.set(name,String(value));}
  getAttribute(name){return this.attributes.get(name);}
  addEventListener(name,handler){this.events.set(name,handler);}
  click(){this.events.get('click')?.();}
}
function documentFixture(){
  const years=supportedYears.map(year=>new Button({year:String(year)}));
  const roles=['parent','child'].map(perspective=>new Button({perspective}));
  const labels=new Map(['#identity-era','#perspective-parent-detail','#perspective-child-detail'].map(id=>[id,{textContent:''}]));
  const document={body:{dataset:{}},querySelectorAll:selector=>selector==='button[data-year]'?years:selector==='button[data-perspective]'?roles:[],querySelector:selector=>labels.get(selector)||null};
  return{document,years,roles,labels};
}
function memoryStorage(entries=[]){
  const values=new Map(entries),writes=[];
  return{values,writes,getItem:key=>values.get(key)??null,setItem:(key,value)=>{writes.push([key,value]);values.set(key,value);}};
}
function eraFixture(options={}){
  const fixture=documentFixture(),events=[];
  const controls=createEraControls({document:fixture.document,storage:null,onChange:(year,previous)=>events.push(['change',year,previous]),onActivate:year=>events.push(['activate',year]),...options});
  return{...fixture,events,controls};
}

check('future cannot be entered through the initial year, setYear or a locked button',()=>{
  assert.deepEqual(rememberedYears,[1981,1987]);assert.equal(futureYear,2026);
  for(const initialYear of [undefined,2026,'2026',1986,2040]){
    const f=eraFixture({initialYear});
    assert.equal(f.controls.getYear(),1987);assert.equal(f.controls.getFutureUnlocked(),false);
    assert.equal(f.controls.setYear(2026),false);assert.equal(f.controls.setYear('2026',{notify:false}),false);
    f.years[2].click();assert.deepEqual(f.events,[]);
    assert.equal(f.years[2].hidden,true);assert.equal(f.years[2].disabled,true);assert.equal(f.years[2].getAttribute('aria-hidden'),'true');
    assert.equal(f.document.body.dataset.futureUnlocked,'false');assert.equal(f.labels.get('#identity-era').textContent,'1987');
  }
});

check('unlock reveals 2026 without changing year and supports repeat trips',()=>{
  const f=eraFixture();
  assert.equal(f.controls.unlockFuture(),true);assert.equal(f.controls.unlockFuture(),false);
  assert.equal(f.controls.getYear(),1987);assert.equal(f.controls.getFutureUnlocked(),true);assert.deepEqual(f.events,[]);
  assert.equal(f.years[2].hidden,false);assert.equal(f.years[2].disabled,false);assert.equal(f.years[2].getAttribute('aria-hidden'),'false');
  for(const year of [2026,1981,1987,2026,1981,2026]){
    assert.equal(f.controls.setYear(year),true);assert.equal(f.controls.getYear(),year);
    assert.equal(f.document.body.dataset.year,String(year));assert.equal(f.labels.get('#identity-era').textContent,String(year));
    assert.equal(f.years.filter(button=>button.getAttribute('aria-pressed')==='true').length,1);
    assert.equal(f.years.find(button=>Number(button.dataset.year)===year).classes.has('selected'),true);
    assert.equal(f.controls.getFutureUnlocked(),true);
  }
  f.controls.setYear(1987);f.years[2].click();assert.equal(f.controls.getYear(),2026);assert.deepEqual(f.events.at(-1),['activate',2026]);
});

check('future transitions still require beforeChange, including silent requests',()=>{
  let allowed=false;const calls=[];
  const f=eraFixture({beforeChange:(next,previous)=>{calls.push([next,previous]);return allowed;}});
  assert.equal(f.controls.setYear(2026),false);assert.deepEqual(calls,[],'Locked requests never reach the application transition');
  f.controls.unlockFuture();assert.equal(f.controls.setYear(2026),false);assert.equal(f.controls.setYear(2026,{notify:false}),false);
  assert.equal(f.controls.getYear(),1987);assert.deepEqual(calls,[[2026,1987],[2026,1987]]);assert.deepEqual(f.events,[]);
  allowed=true;assert.equal(f.controls.setYear(2026,{notify:false}),true);assert.deepEqual(f.events,[]);
  allowed=false;assert.equal(f.controls.setYear(1981),false);assert.equal(f.controls.getYear(),2026);
});

check('first discovery persists the unlock only after the future applies successfully',()=>{
  const storage=memoryStorage();let f,applications=0;
  f=eraFixture({storage,onChange:year=>{
    applications++;assert.equal(year,2026);assert.equal(f.controls.getFutureUnlocked(),true);
    assert.equal(storage.getItem(FUTURE_UNLOCK_STORAGE_KEY),null,'A failed application must not leave a durable unlock');
    assert.equal(f.controls.visitFuture(),false,'Reentrant discovery is rejected without another application');
  }});
  assert.equal(f.controls.visitFuture(),true);assert.equal(applications,1);assert.equal(f.controls.getYear(),2026);
  assert.equal(storage.getItem(FUTURE_UNLOCK_STORAGE_KEY),'1');assert.equal(f.years[2].hidden,false);
  assert.equal(f.controls.visitFuture(),true,'An already completed arrival is idempotent');assert.equal(applications,1);
});

check('vetoed discovery restores the locked year and makes no storage or scene changes',()=>{
  for(const reject of [()=>false,()=>{throw new Error('transition rejected');}]){
    const storage=memoryStorage([[FUTURE_UNLOCK_STORAGE_KEY,'0']]),f=eraFixture({storage,beforeChange:reject});
    assert.equal(f.controls.visitFuture(),false);assert.equal(f.controls.getYear(),1987);assert.equal(f.controls.getFutureUnlocked(),false);
    assert.equal(f.years[2].hidden,true);assert.equal(f.years[2].disabled,true);assert.deepEqual(f.events,[]);
    assert.deepEqual([...storage.values],[[FUTURE_UNLOCK_STORAGE_KEY,'0']]);assert.deepEqual(storage.writes,[]);
  }
});

check('a throwing future application restores the previous scene once and stays locked',()=>{
  const storage=memoryStorage(),calls=[];let displayedYear=1987,fail=true;
  const f=eraFixture({storage,onChange:(next,previous)=>{
    calls.push([next,previous]);displayedYear=next;
    if(next===2026&&fail)throw new Error('future apply failed');
  }});
  assert.equal(f.controls.visitFuture(),false);assert.deepEqual(calls,[[2026,1987],[1987,2026]]);
  assert.equal(displayedYear,1987);assert.equal(f.controls.getYear(),1987);assert.equal(f.controls.getFutureUnlocked(),false);
  assert.equal(f.document.body.dataset.year,'1987');assert.equal(f.document.body.dataset.futureUnlocked,'false');assert.equal(f.years[2].hidden,true);
  assert.deepEqual([...storage.values],[]);assert.deepEqual(storage.writes,[]);
  fail=false;assert.equal(f.controls.visitFuture(),true,'A later explicit attempt can succeed after the fault is removed');
  assert.equal(calls.length,3);assert.equal(displayedYear,2026);assert.equal(storage.getItem(FUTURE_UNLOCK_STORAGE_KEY),'1');
});

check('failed revisits never remove an existing unlock',()=>{
  for(const veto of [true,false]){
    const storage=memoryStorage([[FUTURE_UNLOCK_STORAGE_KEY,'1']]),calls=[];
    const f=eraFixture({storage,initialYear:1981,beforeChange:()=>!veto,onChange:(next,previous)=>{
      calls.push([next,previous]);if(next===2026)throw new Error('future unavailable');
    }});
    assert.equal(f.controls.visitFuture(),false);assert.equal(f.controls.getYear(),1981);assert.equal(f.controls.getFutureUnlocked(),true);
    assert.equal(f.years[2].hidden,false);assert.equal(f.years[2].disabled,false);
    assert.equal(storage.getItem(FUTURE_UNLOCK_STORAGE_KEY),'1');assert.deepEqual(storage.writes,[]);
    assert.deepEqual(calls,veto?[]:[[2026,1981],[1981,2026]]);
  }
});

check('a failed rollback surfaces once after restoring the control state',()=>{
  const storage=memoryStorage(),calls=[];
  const f=eraFixture({storage,onChange:year=>{calls.push(year);throw new Error(`failed ${year}`);}});
  assert.throws(()=>f.controls.visitFuture(),error=>error instanceof AggregateError&&error.errors.length===2);
  assert.deepEqual(calls,[2026,1987]);assert.equal(f.controls.getYear(),1987);assert.equal(f.controls.getFutureUnlocked(),false);
  assert.equal(f.years[2].hidden,true);assert.deepEqual(storage.writes,[]);
});

check('only the unlock persists, while the default visit still starts in 1987',()=>{
  const storage=memoryStorage(),first=eraFixture({storage});first.controls.unlockFuture();first.controls.setYear(1981);
  assert.deepEqual([...storage.values],[[FUTURE_UNLOCK_STORAGE_KEY,'1']]);
  const second=eraFixture({storage});assert.equal(second.controls.getYear(),1987);assert.equal(second.controls.getFutureUnlocked(),true);
  const future=eraFixture({storage,initialYear:2026});assert.equal(future.controls.getYear(),2026);assert.equal(future.years[2].hidden,false);
  const firstYear=eraFixture({storage,initialYear:1981});assert.equal(firstYear.controls.getYear(),1981);
  for(const value of ['false','0','true','2026','garbage']){
    const locked=eraFixture({storage:memoryStorage([[FUTURE_UNLOCK_STORAGE_KEY,value]]),initialYear:2026});
    assert.equal(locked.controls.getFutureUnlocked(),false);assert.equal(locked.controls.getYear(),1987);
  }
});

check('denied storage access or writes do not prevent an in-session trip',()=>{
  for(const storage of [null,{getItem(){throw new Error('denied');},setItem(){throw new Error('denied');}},{getItem:()=>null,setItem(){throw new Error('quota');}}]){
    const f=eraFixture({storage});f.controls.unlockFuture();assert.equal(f.controls.setYear(2026),true);
  }
  const f=documentFixture();f.document.defaultView={};
  Object.defineProperty(f.document.defaultView,'localStorage',{get(){throw new Error('security');}});
  const controls=createEraControls({document:f.document});assert.equal(controls.getFutureUnlocked(),false);
  controls.unlockFuture();assert.equal(controls.setYear(2026),true);
});

check('2026 visitors retain their 1987 heights, movement, roles and permissions',()=>{
  for(const role of ['parent','child']){
    const past=getPerspectiveProfile(1987,role),future=getPerspectiveProfile(2026,role);
    for(const key of ['eyeHeight','bodyHeight','radius','walkSpeed','boostMultiplier','turnSpeed','canDriveCars','canRideCycles','canPlay'])assert.equal(future[key],past[key],`${role}: ${key}`);
    assert.equal(future.year,2026);assert.equal(future.originYear,1987);assert.equal(future.isVisitor,true);assert.equal(future.isCrawling,false);assert.match(future.description,/Visitor/);
    assert(Object.isFrozen(future));
  }
  assert.equal(getPerspectiveProfile(2026,'child').eyeHeight,1.143);assert.equal(getPerspectiveProfile(2026,'parent').eyeHeight,1.905);
  assert.equal(getPerspectiveProfile(1981,'child').eyeHeight,.3048);assert.equal(getPerspectiveProfile(1981,'child').isVisitor,false);
  assert.throws(()=>getPerspectiveProfile(1986,'child'),RangeError);
});

check('perspective buttons explain the future visitor without changing the selected role',()=>{
  const f=documentFixture();let year=1987;
  const controls=createPerspectiveControls({document:f.document,getYear:()=>year,initialPerspective:'child'});
  year=2026;controls.refresh();assert.equal(controls.getPerspective(),'child');assert.equal(controls.getProfile().year,2026);
  for(const button of f.roles)assert.match(button.getAttribute('aria-label'),/visiting from 1987, .* above the floor, 2026$/);
  assert.equal(f.labels.get('#perspective-child-detail').textContent,'Visitor · 45″');
  assert.equal(f.labels.get('#perspective-parent-detail').textContent,'Visitor · 6′3″');
  controls.setPerspective('parent');assert.equal(controls.getProfile().eyeHeight,1.905);
  year=1981;controls.refresh();assert.equal(controls.getProfile().label,'Mother');
  controls.setPerspective('child');assert.equal(controls.getProfile().isCrawling,true);
});

const lot={x0:-10,x1:10,z0:-20,z1:5};
function compile(material){
  const source=THREE.ShaderLib.standard,shader={vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,uniforms:THREE.UniformsUtils.clone(source.uniforms)};
  material.onBeforeCompile(shader,{});return shader;
}
function colorFixture(options={}){
  const root=new THREE.Group(),source=new THREE.MeshStandardMaterial({color:0xb74b29});
  const outside=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),source),neighbor=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),source),kept=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),source);
  neighbor.userData.monochrome=true;kept.userData.keepColor=true;root.add(outside,neighbor,kept);
  const effect=applyPropertyColor(THREE,root,lot,options);
  return{root,source,outside,neighbor,kept,effect};
}

check('future color reaches both boundary-masked and always-gray materials through one live uniform',()=>{
  const f=colorFixture(),outside=compile(f.outside.material),neighbor=compile(f.neighbor.material);
  const uniform=outside.uniforms.mcknightGrayEnabled;
  assert.equal(uniform,neighbor.uniforms.mcknightGrayEnabled);assert.equal(uniform.value,1);
  assert.equal(outside.uniforms.mcknightForceGray.value,0);assert.equal(neighbor.uniforms.mcknightForceGray.value,1);
  assert.match(outside.fragmentShader,/mcknightGrayMask = mcknightGrayEnabled \* max\(/);
  const originals=[f.outside.material,f.neighbor.material,f.kept.material],versions=originals.map(material=>material.version),keys=originals.map(material=>material.customProgramCacheKey());
  const sourceColor=f.source.color.clone();
  for(const year of [2026,1981,2026,1987,2026,1981,1987]){
    f.effect.setEra(year);assert.equal(uniform.value,year===2026?0:1);assert.equal(f.effect.getState().enabled,year!==2026);
    assert.deepEqual([f.outside.material,f.neighbor.material,f.kept.material],originals);
    assert.deepEqual(originals.map(material=>material.version),versions,'Era changes do not request material/program updates');
    assert.deepEqual(originals.map(material=>material.customProgramCacheKey()),keys);
    assert(f.source.color.equals(sourceColor));assert.equal(f.kept.material,f.source);
  }
  f.effect.dispose();
});

check('CPU color and masks follow the current era for all locations and preserve alpha',()=>{
  const f=colorFixture(),color=[.91,.24,.08,.43],inside=[0,1,-4],outside=[15,1,12];
  for(const year of [1987,2026,1981,2026]){
    f.effect.setEra(year);
    for(const point of [inside,outside])for(const mode of ['outside-lot','always-gray','keep-color']){
      const expected=year===2026||mode==='keep-color'?0:mode==='always-gray'||point===outside?1:0;
      assert.equal(f.effect.sampleMask(point,{mode}),expected);
      const sampled=f.effect.sampleColor(color,point,{mode});assert.equal(sampled[3],color[3]);
      if(expected){assert.equal(sampled[0],sampled[1]);assert.equal(sampled[1],sampled[2]);}else assert.deepEqual(sampled,color);
    }
  }
  assert.deepEqual(color,[.91,.24,.08,.43]);assert.equal(f.effect.sampleMask(outside,{mode:'always-gray',enabled:true}),0,'A sample cannot override the full-color future state');
  assert.equal(samplePropertyMask(outside,lot,{mode:'always-gray',enabled:false}),0);
  assert.deepEqual(samplePropertyColor(color,outside,lot,{mode:'always-gray',enabled:false}),color);
  f.effect.dispose();
});

check('disabled initial state, later compilation, isolated effects and disposal are coherent',()=>{
  const f=colorFixture({enabled:false}),other=colorFixture();
  assert.equal(f.effect.getState().enabled,false);assert.equal(f.effect.sampleMask([20,0,20]),0);
  assert.equal(compile(f.neighbor.material).uniforms.mcknightGrayEnabled.value,0);
  assert.equal(f.effect.setEnabled(false),false);assert.equal(f.effect.setEnabled(true),true);
  f.effect.setEra(2026);assert.equal(other.effect.getState().enabled,true);assert.equal(other.effect.sampleMask([20,0,20]),1);
  assert.throws(()=>f.effect.setEnabled('false'),TypeError);assert.throws(()=>f.effect.setEra(1986),RangeError);assert.equal(f.effect.getState().enabled,false);
  f.effect.dispose();assert.equal(f.effect.setEnabled(true),false);assert.equal(f.effect.getState().disposed,true);
  assert.equal(f.outside.material,f.source);assert.equal(f.neighbor.material,f.source);other.effect.dispose();
});

check('HTML starts with a hidden unavailable future button and a noninteractive transition',()=>{
  const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  const button=html.match(/<button\b[^>]*data-year="2026"[^>]*>[\s\S]*?<\/button>/)?.[0];assert(button);
  assert.match(button,/\bhidden\b/);assert.match(button,/\bdisabled\b/);assert.match(button,/<strong>2026<\/strong>/);
  assert.match(html,/<div id="time-travel-transition" hidden aria-hidden="true"><span id="time-travel-year">2026<\/span><\/div>/);
  const css=fs.readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
  assert.match(css,/\.era-controls button\[hidden\]\{display:none\}/,'Flex styling must not reveal the locked future button');
  assert.match(css,/#time-travel-transition\{[^}]*pointer-events:none/);
  assert.match(css,/#time-travel-transition\[hidden\]\{display:none\}/);
});

console.log(JSON.stringify({passed:true,checks:results.length,scope:'DOM-state fixtures, real Three.js material/shader construction and live CPU color state; no WebGL render claim',results},null,2));
