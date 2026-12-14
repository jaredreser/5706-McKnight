/**
 * Application event/state integration checks.
 *
 * DISCLAIMER: this runs the actual app.js and real Three.js geometry against a
 * minimal DOM and mocked WebGLRenderer/PMREMGenerator. It checks initialization,
 * input handlers, movement, view transitions and reachable interaction prompts.
 * The real TV controller receives fixture image I/O and a real software canvas;
 * its update calls are observed to verify the actual app RAF/power wiring.
 * It is not a browser layout, native keyboard-default-action or WebGL rendering
 * test. No screenshots or visual-quality claims are produced.
 *
 * No Playwright browser download is needed. The procedural textures use the
 * same @napi-rs/canvas dependency/runtime fallback as export_preview_scene.mjs.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist');
const require=createRequire(import.meta.url);
let canvasModule;
try{canvasModule=require('@napi-rs/canvas');}
catch{
  const runtime=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules';
  canvasModule=require(path.join(runtime,'@napi-rs/canvas'));
}
let clock=1000;
const frameQueue=[];
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true});

class ElementMock{
  constructor(tag='div',id=''){
    this.tagName=tag.toUpperCase();this.id=id;this.dataset={};this.hidden=false;
    this.style={};this.children=[];this.attributes={};this.events={};this.disabled=false;
    const values=new Set();
    this.classList={add:s=>values.add(s),remove:s=>values.delete(s),toggle:(s,on)=>on?values.add(s):values.delete(s),contains:s=>values.has(s)};
  }
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
  setAttribute(key,value){this.attributes[key]=String(value);}
  getAttribute(key){return this.attributes[key];}
  append(child){this.children.push(child);child.parent=this;}
  remove(){this.removed=true;}
  focus(){
    const previous=document.activeElement;
    if(previous&&previous!==this)previous.fire('blur');
    document.activeElement=this;
  }
  closest(){
    for(let node=this;node;node=node.parent){
      if(['BUTTON','INPUT','SELECT','TEXTAREA','A'].includes(node.tagName))return node;
    }
    return null;
  }
  setPointerCapture(){}
  getBoundingClientRect(){
    return this.id==='joystick'?{left:28,top:569,x:28,y:569,width:108,height:108}:{left:0,top:0,x:0,y:0,width:190,height:65};
  }
  fire(type,args={}){
    const event={type,target:this,currentTarget:this,repeat:false,preventDefault(){this.defaultPrevented=true;},...args};
    for(const fn of this.events[type]||[])fn(event);
    if(type==='click')this.onclick?.(event);
    if(type==='keydown'||type==='keyup')for(const fn of window.events[type]||[])fn(event);
    return event;
  }
}
class CanvasMock extends ElementMock{
  constructor(){super('canvas');this.canvas=canvasModule.createCanvas(1,1);}
  get width(){return this.canvas.width;}set width(value){this.canvas.width=value;}
  get height(){return this.canvas.height;}set height(value){this.canvas.height=value;}
  getContext(kind){return this.canvas.getContext(kind);}
}

const html=await fs.readFile(path.join(dist,'index.html'),'utf8');
const elements=new Map();
for(const match of html.matchAll(/<([a-z-]+)[^>]*?\bid="([^"]+)"[^>]*>/g)){
  const element=new ElementMock(match[1],match[2]);
  element.hidden=/\shidden(?:\s|>)/.test(match[0]);
  elements.set('#'+match[2],element);
}
const views=[...html.matchAll(/<button[^>]+data-view="([^"]+)"[^>]*>/g)].map(match=>{
  const element=new ElementMock('button');element.dataset.view=match[1];return element;
});
const years=[...html.matchAll(/<button[^>]+data-year="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)].map(match=>{
  const element=new ElementMock('button');element.dataset.year=match[1];element.textContent=match[2].replace(/<[^>]+>/g,'').trim();return element;
});
const perspectives=[...html.matchAll(/<button[^>]+data-perspective="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)].map(match=>{
  const element=new ElementMock('button');element.dataset.perspective=match[1];element.textContent=match[2].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();return element;
});
elements.set('#scale-bar div',new ElementMock('div'));
globalThis.Element=ElementMock;
globalThis.document={
  activeElement:null,body:new ElementMock('body'),documentElement:new ElementMock('html'),hidden:false,events:{},
  createElement:tag=>tag==='canvas'?new CanvasMock():new ElementMock(tag),
  querySelector:selector=>elements.get(selector),
  querySelectorAll(selector){
    if(selector==='[data-view]')return views;
    if(selector==='button[data-year]')return years;
    if(selector==='button[data-perspective]')return perspectives;
    if(selector==='[data-year]')return this.body.dataset.year?[this.body,...years]:years;
    return [];
  },
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);},
};
globalThis.window=globalThis;window.events={};
window.addEventListener=(type,fn)=>(window.events[type]??=[]).push(fn);
const touchMode=process.argv.includes('--touch');
globalThis.matchMedia=query=>({matches:query==='(pointer:fine)'&&!touchMode});
const savedState=new Map();
globalThis.localStorage={getItem:key=>savedState.get(key)??null,setItem:(key,value)=>savedState.set(key,String(value))};
const resize=(width,height)=>{globalThis.innerWidth=width;globalThis.innerHeight=height;for(const fn of window.events.resize||[])fn({type:'resize'});};
globalThis.innerWidth=1280;globalThis.innerHeight=800;globalThis.devicePixelRatio=1;
const explicitAerial=process.argv.includes('--aerial');
const entryLink=process.argv.includes('--entry');
const photoTargets={
  'living':[-1.67,-2.42],
  'lincoln-desk':[-3.69,-6.08],
  'decanter-table':[-4.40,-6.08],
  'living-north':[-1.76,-6.13],
  'carving':[0.15,-2.702],
  'green-chair':[-0.607,-2.57],
  'silver':[-1.577,-2.252],
  'dresser':[-2.679,-2.215],
  'carriage':[-2.679,-2.319],
  'hatchling':[-3.716,-2.305],
  'round-cabinet':[-3.731,-2.28],
  'hall-desk':[2.1,-4.17],
  'hall-keepsakes':[2.025,-4.176],
  'centaur':[2.047,-4.329],
  'crystal-bowl':[2.05,-4.027],
  'birds-left':[2.256,-5.001],
  'birds-right':[2.256,-3.339],
  'child-room':[7.4,-3.31],
  'bulletin':[7.735,-2.8],
  'child-desk':[6.26,-4.54],
  'dolls':[6.403,-4.5],
  'red-shelves':[2.6,-3.057],
  'barn':[2.65,-3.035],
  'alphie':[2.653,-3.522],
  'closet-games':[4.815,-5.166],
  'smu':[4.64,-5.060],
  'dinosaur':[2.63,-2.532],
  'toy-plane':[2.65,-3.466],
  'desk-toys':[5.21,-4.475],
  'office-bowl':[6.317,-8.535],
  'office-desk':[4.56,-6.288],
  'office-computer':[4.04,-6.715],
  'office-phone':[5.328,-6.023],
  'office-hutch':[4.923,-5.869],
  'office-printer':[3.99,-7.36],
  'office-incense':[5.241,-8.547],
  'office':[6.024,-8.58],
  'parents-bath':[6.514,-9.2],'bath-counter':[6.709,-9.194],
  'bath-picture':[7.295,-9.227],'bath-stool':[6.5,-9.507],parents:[5.68,-15.37],vanity:[7.50,-13.82],needlepoint:[4.292,-15.411],
  'lacquer-box':[7.391,-14.16],flacons:[7.40,-13.54],'tall-chest':[5.746,-12.64],
  'tv-east':[.05,-9.545],'front-brass':[1.35,-2.22],hammock:[-2.20,-22.55],
  'window-shelf':[-3.118,-13.38],'tv-sofa':[-1.845,-7.39],'tv-window':[-2.17,-10.91],turntable:[.18,-9.944],'tv-breakfast':[-5.81,-10.29]};
const photoView=Object.keys(photoTargets).find(id=>process.argv.includes('--'+id));
const furnitureLink=['dining','lawn-chair','kitchen','breakfast'].find(id=>process.argv.includes('--'+id));
const yardLink=['courtyard','garage-side'].find(id=>process.argv.includes('--'+id));
globalThis.location={href:photoView?'http://localhost/?view='+photoView:furnitureLink?'http://localhost/?view='+furnitureLink:yardLink?'http://localhost/?view='+yardLink:entryLink?'http://localhost/?view=entry':explicitAerial?'http://localhost/?view=aerial':'http://localhost/'};
globalThis.requestAnimationFrame=fn=>frameQueue.push(fn);
const fixturePhoto=canvasModule.createCanvas(80,50),fixtureContext=fixturePhoto.getContext('2d');
fixtureContext.fillStyle='#8f7054';fixtureContext.fillRect(0,0,80,50);
const tvProbe={controller:null,updateTimes:[],loadImage:async()=>fixturePhoto,createCanvas:(width,height)=>canvasModule.createCanvas(width,height)};
globalThis.__tvAppProbe=tvProbe;

const temp=await fs.mkdtemp(path.join(os.tmpdir(),'mcknight-dom-'));
async function verifyRuntimePerformance(model){
  const checks=[],renderer=model.renderer,canvas=renderer.domElement;
  const run=(duration,hz=144,beforeFrame)=>{
    const start=clock,n=Math.round(duration*hz/1000);
    for(let i=1;i<=n;i++){clock=start+i*1000/hz;beforeFrame?.(i);assert(frameQueue.length,'App keeps one RAF callback scheduled');frameQueue.shift()(clock);}
  };
  const key=(code,down=true)=>canvas.fire(down?'keydown':'keyup',{code});
  const hidden=on=>{document.hidden=on;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange',target:document});};
  assert.equal(await tvProbe.controller.ready,true);for(let i=0;i<16;i++)await Promise.resolve();
  model.tvSlideshow.setPlaying(false,clock);
  assert.equal(model.scene.matrixWorldAutoUpdate,false);assert.equal(renderer.shadowMap.autoUpdate,false);
  let worldUpdates=0;const originalUpdate=model.scene.updateMatrixWorld;
  model.scene.updateMatrixWorld=function(...args){worldUpdates++;return originalUpdate.apply(this,args);};
  run(1000);const settled=model.performance;assert(settled.rendered>=3,'Initial loading gets three frames');
  const idleUpdates=worldUpdates;run(1000);const idle=model.performance;
  assert.equal(idle.rendered,settled.rendered,'A static actual house stops requesting WebGL draws');
  assert.equal(idle.shadowRefreshes,settled.shadowRefreshes,'A static actual house reuses shadows');
  assert.equal(worldUpdates-idleUpdates,idle.ticks-settled.ticks,'Exactly one explicit scene matrix update per accepted tick');
  assert(idle.ticks-settled.ticks<=31);checks.push('Actual static scene skips color and shadow draws after loading, with one matrix update and 30 Hz idle sampling');
  const beforeDrag=model.performance,oldYaw=model.player.yaw;
  canvas.fire('pointerdown',{pointerId:9,clientX:400,clientY:300,button:0});
  run(1000,144,i=>canvas.fire('pointermove',{pointerId:9,clientX:400+i/10,clientY:300,button:0}));
  canvas.fire('pointerup',{pointerId:9,clientX:415,clientY:300,button:0});
  assert.notEqual(model.player.yaw,oldYaw);assert(model.performance.rendered-beforeDrag.rendered<=61);
  assert.equal(model.performance.shadowRefreshes,beforeDrag.shadowRefreshes,'Camera drag reuses the unchanged sun depth map');
  checks.push('Continuous 144 Hz pointer input redraws at most 60 Hz and reuses shadows');
  const sidewalk=(model.site.sidewalk.z0+model.site.sidewalk.z1)/2;
  model.chooseView('walk',[model.site.house.frontDoorX,sidewalk]);run(500);
  const start=model.player,walkBefore=model.performance;key('ArrowUp');run(1000);key('ArrowUp',false);
  const distance=start.z-model.player.z;
  assert(Math.abs(distance-model.profile.walkSpeed)<model.profile.walkSpeed*.04,`Elapsed-time walk distance ${distance} vs ${model.profile.walkSpeed}`);
  assert(model.performance.rendered-walkBefore.rendered<=61);checks.push('Walking speed is preserved at 144 Hz despite capped rendering');
  const door=model.house.group.getObjectByName('frontLeft');
  model.chooseView('walk',[model.site.house.frontDoorX,model.house.group.userData.frontDoor.z+3.5]);
  const doorAngle=door.rotation.y,doorBefore=model.performance;key('ArrowUp');run(1200);key('ArrowUp',false);
  assert(Math.abs(door.rotation.y-doorAngle)>.1,'Actual entrance door moves near the walker');
  assert(model.performance.shadowRefreshes>doorBefore.shadowRefreshes,'Moving door refreshes its shadow');
  model.chooseView('walk',[model.site.house.frontDoorX,sidewalk]);run(1600);
  const stopped=model.performance;run(500);assert.equal(model.performance.shadowRefreshes,stopped.shadowRefreshes);
  checks.push('Actual automatic door refreshes shadows during motion and settles back to reuse');
  for(const year of [1981,1987,1981,1987]){
    const before=model.performance;model.setYear(year);model.tvSlideshow.setPlaying(false,clock);run(700);
    assert.equal(model.year,year);assert(model.performance.rendered>before.rendered);assert(model.performance.shadowRefreshes>before.shadowRefreshes);
  }
  checks.push('Repeated era changes redraw geometry/materials and regenerate shadows');
  document.querySelector('#quality-toggle').fire('click');run(100);
  assert.equal(renderer.shadowMap.enabled,false);const lighter=model.performance;run(300);assert.equal(model.performance.shadowRefreshes,lighter.shadowRefreshes);
  document.querySelector('#quality-toggle').fire('click');run(100);assert.equal(renderer.shadowMap.enabled,true);assert(model.performance.shadowRefreshes>lighter.shadowRefreshes);
  checks.push('Quality toggle refreshes restored shadows and does no disabled shadow work');
  run(700);const beforeTexture=model.performance;
  model.tvSlideshow.texture.needsUpdate=true;run(100);
  assert(model.performance.rendered>beforeTexture.rendered);assert.equal(model.performance.shadowRefreshes,beforeTexture.shadowRefreshes);
  checks.push('Actual opaque TV CanvasTexture update redraws its photo without a shadow pass');
  key('ArrowUp');hidden(true);const beforeHidden=model.performance,pose={...model.player},tvCalls=tvProbe.updateTimes.length;
  run(15000);
  assert.equal(model.performance.rendered,beforeHidden.rendered);assert.equal(model.performance.shadowRefreshes,beforeHidden.shadowRefreshes);
  assert.equal(tvProbe.updateTimes.length,tvCalls);assert.deepEqual(model.player,pose);
  hidden(false);run(100);assert.equal(model.player.x,pose.x);assert.equal(model.player.z,pose.z);
  checks.push('Hidden tab does no TV/simulation/render work and resumes without a walking jump or stuck key');
  model.tvSlideshow.setPlaying(false,clock);run(600);
  assert.equal(renderer.shadowPasses,model.performance.shadowRefreshes,'Mock consumes shadow needsUpdate like WebGL');
  console.log(JSON.stringify({passed:true,scope:'Actual app and real scene under DOM/WebGL mocks, no GPU timing or visual-quality claim',checks,walkDistance:distance,statistics:model.performance},null,2));
}
try{
  let app=await fs.readFile(path.join(dist,'js/app.js'),'utf8');
  const slideshowImport="import {createTVPhotoSlideshow} from './tv-photo-slideshow.js';";
  assert(app.includes(slideshowImport),'The actual app imports the TV slideshow controller');
  app=app.replace(slideshowImport,`
    import {createTVPhotoSlideshow as actualCreateTVPhotoSlideshow} from './tv-photo-slideshow.js';
    const createTVPhotoSlideshow=(THREE,options={})=>{
      const probe=globalThis.__tvAppProbe;
      const controller=actualCreateTVPhotoSlideshow(THREE,{...options,loadImage:probe.loadImage,createCanvas:probe.createCanvas,now:()=>performance.now()});
      probe.controller=controller;
      return {...controller,update(nowMs){probe.updateTimes.push(nowMs);return controller.update(nowMs);}};
    };
  `);
  const threeURL=pathToFileURL(path.join(dist,'vendor/three.module.min.js')).href;
  assert(app.includes("import * as THREE from '../vendor/three.module.min.js';"),'Expected the app Three.js import');
  app=app.replace("import * as THREE from '../vendor/three.module.min.js';",`
    import * as RealTHREE from ${JSON.stringify(threeURL)};
    class MockRenderer{
      constructor(){this.domElement=document.createElement('canvas');this.shadowMap={autoUpdate:true,needsUpdate:false};this.shadowPasses=0;this.capabilities={getMaxAnisotropy:()=>8};this.info={render:{calls:0,triangles:0},memory:{textures:0,geometries:0}};}
      setSize(w,h){this.domElement.width=w;this.domElement.height=h;}
      setPixelRatio(){}
      setRenderTarget(target){this.target=target;}
      getRenderTarget(){return this.target??null;}
      render(scene,camera){
        if(scene.matrixWorldAutoUpdate)scene.updateMatrixWorld();
        if(this.shadowMap.enabled&&(this.shadowMap.autoUpdate||this.shadowMap.needsUpdate)){
          this.shadowPasses++;scene.traverse(o=>{if(o.isLight&&o.castShadow)o.shadow.updateMatrices(o);});this.shadowMap.needsUpdate=false;
        }
        this.info.render.calls++;
        if(this.target)this.mirrorPasses=(this.mirrorPasses||0)+1;
      }
    }
    class MockPMREM{fromEquirectangular(){return{texture:new RealTHREE.Texture()};}dispose(){}}
    const THREE={...RealTHREE,WebGLRenderer:MockRenderer,PMREMGenerator:MockPMREM};
  `);
  app=app.replaceAll(/from '\.\/([^']+)'/g,(_,name)=>`from ${JSON.stringify(pathToFileURL(path.join(dist,'js',name)).href)}`);
  const entry=path.join(temp,'app-mocked.mjs');await fs.writeFile(entry,app);await import(pathToFileURL(entry).href);
  const model=window.mcknight;
  if(process.argv.includes('--performance-only'))await verifyRuntimePerformance(model);
  else{
  assert(model&&model.view===(explicitAerial?'aerial':'walk'),'Actual app defaults to Walk and honors an explicit aerial link');
  assert.equal(document.body.dataset.mode,explicitAerial?'aerial':'walk');
  assert.deepEqual(views.filter(button=>button.getAttribute('aria-pressed')==='true').map(button=>button.dataset.view),[explicitAerial?'aerial':'walk']);
  assert(/data-view="walk" class="selected" aria-pressed="true"/.test(html),'The initial HTML also selects Walk');
  assert.deepEqual(years.map(button=>button.textContent),['1981','1987','2026'],'Year buttons show the year alone');
  assert.deepEqual(perspectives.map(button=>[button.dataset.perspective,button.textContent]),[['baby','Baby'],['child','Child'],['parent','Parent']],
    'The three role buttons have exactly the requested plain labels');
  assert.equal(model.futureUnlocked,false);assert.equal(model.setYear(2026),false);
  const futureButton=years.find(button=>button.dataset.year==='2026');
  assert(futureButton.hidden&&futureButton.disabled,'The future button stays unavailable until the actual child visit.');
  futureButton.fire('click');assert.equal(model.year,1987);
  const sky=model.scene.getObjectByName('blue-sky-dome');
  assert(sky?.isMesh&&sky.material.isMeshBasicMaterial,'Actual app uses the blue all-direction sky dome');
  assert.equal(sky.material.userData.propertyColor,undefined,'Sky is exempt from neighborhood grayscale');
  assert.equal(sky.material.toneMapped,false);assert.equal(sky.material.fog,false);
  assert.equal(model.scene.background.getHex(),0xb2dcf3);assert.equal(model.scene.fog.color.getHex(),0xb2dcf3);
  const skyColors=sky.geometry.attributes.color;
  for(let i=0;i<skyColors.count;i++)assert(skyColors.getZ(i)>skyColors.getY(i)&&skyColors.getY(i)>skyColors.getX(i),'Every direction on the sky dome is blue');
  if(explicitAerial)model.chooseView('walk');
  const sidewalkZ=(model.site.sidewalk.z0+model.site.sidewalk.z1)/2;
  if(!entryLink&&!yardLink&&!furnitureLink&&!photoView){
    assert.equal(model.player.z,sidewalkZ,'Walk starts on the front sidewalk');
    assert.equal(model.player.x,model.site.house.frontDoorX);
    assert.equal(model.player.yaw,0);
  }
  if(entryLink){
    assert.equal(model.player.x,model.site.house.frontDoorX);
    assert.equal(model.player.z,model.house.group.userData.frontDoor.z-.28);
    assert.equal(model.interior.closet.door.rotation.y,0);
    assert(model.house.group.getObjectByName('frontLeft').rotation.y>1.5);
    model.chooseView('walk',[1.35,sidewalkZ]);
  }
  assert(tvProbe.controller&&model.tvSlideshow,'The app creates and exposes its real slideshow controller');
  assert.equal(await tvProbe.controller.ready,true,'The actual app supplies a nonempty photo catalog');
  for(let i=0;i<16;i++)await Promise.resolve();
  assert.equal(model.tvSlideshow.getState().total,57,'All 57 unique photos reach the actual app controller');
  assert.equal(model.furnishings.interactives.length,7,'TV, computer, incense burner, clothes rail, vanity stool, racing set and named goldfish have independent interactions');
  const television=model.furnishings.interactives.find(target=>target.id==='family-tv-power');
  const computer=model.furnishings.interactives.find(target=>target.id==='office-computer-power');
  assert.equal(television.getState().on,true,'TV starts on');
  assert.equal(computer.getState().on,false,'Computer starts off');
  assert.equal(model.tvSlideshow.getState().playing,true,'TV slideshow starts playing');
  const screenMaterials=new Set();
  model.scene.traverse(object=>{for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[])screenMaterials.add(material);});
  const tvMaterial=[...screenMaterials].find(material=>material.name==='remembered television curved glass');
  const computerMaterial=[...screenMaterials].find(material=>material.name==='remembered computer curved phosphor glass');
  assert(tvMaterial?.isMeshBasicMaterial);assert.equal(tvMaterial.toneMapped,false);
  assert.equal(tvMaterial.map,tvProbe.controller.texture);assert.equal(computerMaterial.map,null);
  assert.deepEqual([...screenMaterials].filter(material=>material.map===tvProbe.controller.texture||material.emissiveMap===tvProbe.controller.texture),[tvMaterial],'Only the TV screen uses the slideshow texture');
  const tick=(count=1)=>{for(let i=0;i<count;i++){clock+=16;frameQueue.shift()?.(clock);}};
  const key=(code,down=true,repeat=false)=>document.activeElement.fire(down?'keydown':'keyup',{code,repeat});
  const player=()=>({...model.player});
  const near=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,`${a} approximately equals ${b}`);
  const spawn=()=>model.chooseView('walk',[1.35,sidewalkZ]);
  const visibleInScene=mesh=>{for(let object=mesh;object;object=object.parent)if(!object.visible)return false;return true;};
  const assertChildDetails=()=>{
    for(const [name,collection,historical]of [['red glass',model.backyard,true],['Jeep turret',model.vehicles,true],['sleeping Labrador',model.neighborhood,false]]){
      const detailMeshes=new Set();
      collection.group.traverse(object=>{if(object.userData.visibleTo==='child')object.traverse(part=>{if(part.isMesh)detailMeshes.add(part);});});
      assert(detailMeshes.size>0,`${name} has actual isolated scene geometry`);
      const expected=model.perspective!=='parent'&&(!historical||model.year!==2026);
      assert.equal(collection.getPerspective(),model.perspective,'Scene controllers retain the actual selected role');
      for(const mesh of detailMeshes)assert.equal(visibleInScene(mesh),expected,`${name} follows the accepted role and era`);
    }
  };
  const {surfaceHeight}=await import(pathToFileURL(path.join(dist,'js/site.js')).href);
  const {pointInPolygon}=await import(pathToFileURL(path.join(dist,'js/floorplan.js')).href);
  const solid=[...model.house.colliders,...model.grounds.colliders,...model.neighborhood.colliders,...model.interior.colliders,...model.vehicles.colliders,...model.furnishings.colliders,...model.backyard.colliders,...model.photoProps.colliders];
  const occupiesAvatar=(c,x,z)=>{
    const floor=surfaceHeight(x,z);
    return(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+model.profile.bodyHeight&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22;
  };
  const blocked=(x,z)=>solid.some(c=>c.enabled!==false&&occupiesAvatar(c,x,z));
  if(photoView){
    const {x,z,yaw}=player();
    for(const year of [1981,1987]){
      model.setYear(year);tick(12);
      assert(!blocked(x,z),'Clear photo viewpoint '+photoView+' in '+year);
      near(model.player.x,x);near(model.player.z,z);
      if(photoView==='front-brass')near(model.house.group.getObjectByName('frontLeft').rotation.y,0);
      if(photoView==='hammock')near(model.house.group.getObjectByName('house-garageSideDoor').rotation.y,0);
    }
    if(photoView==='dresser'||photoView==='hall-desk'||photoView==='vanity'||photoView==='parents-bath'){
      const count=model.renderer.mirrorPasses||0;
      assert.equal(count,0,'Mirror finishes must not add scene-camera rendering passes.');
      tick(5);assert.equal(model.renderer.mirrorPasses||0,0,'Moving or idle mirrors remain lightweight.');
      assert.equal(model.renderer.getRenderTarget(),null);
    }
    if(photoView==='bath-stool'||photoView==='parents-bath'){
      const stool=model.furnishings.interactives.find(i=>i.id==='bath-wicker-stool');
      assert.equal(stool.getPrompt(),'Pull out stool');
      key('Space');key('Space',false);tick(42);
      assert.equal(stool.getPrompt(),'Tuck stool back');near(stool.getState().offset,-.31);
      assert.equal(document.querySelector('#interact-label').textContent,'Tuck stool back');
      document.querySelector('#interact').fire('click');tick(42);near(stool.getState().offset,0);
    }
    if(photoView==='office-computer'){
      assert.equal(document.querySelector('#interact-label').textContent,'Play Space Invaders');
      key('Space');key('Space',false);tick(3);
      assert(computer.getState().on&&computerMaterial.map&&model.computerArcade.active);
      assert.equal(computerMaterial.map,computer.game.texture);
      assert.deepEqual([...computer.game.canvas.getContext('2d').getImageData(0,0,1,1).data],[16,45,204,255]);
      document.querySelector('#computer-game-close').fire('click');tick(3);
      assert.equal(model.computerArcade.active,false);assert.equal(computer.game.getState().status,'paused');
    }
    if(photoView==='office-incense'){
      const burner=model.furnishings.interactives.find(i=>i.id==='office-incense-turn');
      assert.equal(document.querySelector('#interact-label').textContent,'Turn incense burner');
      key('Space');key('Space',false);tick(64);near(burner.getState().angle,Math.PI);
      document.querySelector('#interact').fire('click');tick(64);near(burner.getState().angle,0);
      assert.equal(computer.getState().on,false);
    }
    if(photoView==='needlepoint'){
      const west=model.interior.bedroomCloset;
      assert.equal(west.interactives[0].getPrompt(),'Open closet');
      key('Space');key('Space',false);tick(43);
      assert.equal(west.interactives[0].getPrompt(),'Close closet');
      for(const z of [-14.8,-14.69,-14.56])for(const x of [4.3,4.1,3.9,3.7,3.5]){
        assert(!blocked(x,z),'Closet approach blocked at '+x+','+z);
      }
      key('Space');key('Space',false);tick(43);
      assert(blocked(3.90,-14.69),'Closed door stops the walker');
    }
    const [cx,cz]=photoTargets[photoView];
    near(yaw,Math.atan2(x-cx,z-cz));
    const pair={alphie:['alphie'],'desk-toys':['plush-lion','plush-cowboy']}[photoView];
    if(pair){
      for(const [w,h] of [[390,844],[768,768],[1280,800]]){
        resize(w,h);tick(2);model.camera.updateMatrixWorld(true);
        for(const key of pair){
          const b=model.furnishings.items.find(item=>item.id==='child-'+key).geometryBounds;
          for(const xx of [b.min[0],b.max[0]])for(const zz of [b.min[2],b.max[2]])for(const yy of [b.min[1],b.max[1]]){
            const v=model.camera.position.clone().set(xx,yy,zz).project(model.camera);
            assert(Math.abs(v.x)<1,key+' stays in frame at '+w+'x'+h+' (x = '+v.x+')');
          }
        }
      }
    }
    if(photoView==='living'){
      const surface=model.renderer.domElement;
      model.chooseView('rooms');tick(2);model.camera.updateMatrixWorld(true);
      const point=model.camera.position.clone().set(-1.48,.465,-4.05).project(model.camera);
      const event={clientX:(1+point.x)*innerWidth/2,clientY:(1-point.y)*innerHeight/2,pointerId:2};
      surface.fire('pointerdown',event);surface.fire('pointerup',event);
      const buttons=document.querySelector('#living-details');
      assert.equal(buttons.hidden,false);
      model.setYear(1981);tick(1);assert.equal(buttons.hidden,false);
      model.setYear(1987);tick(1);assert.equal(buttons.hidden,false);
      for(const [id,lens,height] of [["living",53,1.45],["lincoln-desk",56,1.20],["decanter-table",50,1.13],["living-north",58,1.22],["carving",39,1.409],["green-chair",50,1.055],["silver",36,1.229],["dresser",53,1.193],["carriage",35,1.157],["hatchling",23,0.977],["round-cabinet",47,0.957]]){
        model.chooseView('rooms');document.querySelector('#see-'+id).fire('click');tick(2);
        assert.equal(model.view,'walk',id+' enters walk mode');
        assert(!blocked(model.player.x,model.player.z),id+' has a clear review position');
        near(model.camera.fov,lens);
        near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
        const subjects={"living":["woodcarving","lamp","accent-chair","buffet","dresser-mirror","serving-table","round-cabinet","chest"],"lincoln-desk":["lincoln-desk"],"decanter-table":["dining-decanter-table","dining-corner-decanter"],"living-north":["former-family-sofa"],"carving":["woodcarving","books","lamp"],"green-chair":["accent-chair"],"silver":["silver"],"dresser":["buffet","dresser-mirror"],"carriage":["carriage"],"hatchling":["hatchling"],"round-cabinet":["round-cabinet","hatchling"]}[id];
        for(const [w,h] of [[390,844],[768,768],[1280,800]]){
          resize(w,h);tick(2);model.camera.updateMatrixWorld(true);
          for(const key of subjects){
            const target=key.startsWith('dining-')?key:'living-'+key,b=model.furnishings.items.find(item=>item.id===target).geometryBounds;
            const v=model.camera.position.clone();
            let max=0;
            // A rotated chair and the round cabinet have empty bounding-box corners.
            model.furnishings.group.traverse(o=>{
              if(!o.isMesh||!o.userData.furnishingIds?.includes(target))return;
              const pos=o.geometry.attributes.position;
              for(let i=0;i<pos.count;i++){
                v.fromBufferAttribute(pos,i);
                if([0,1,2].some(j=>v.getComponent(j)<b.min[j]-.0001||v.getComponent(j)>b.max[j]+.0001))continue;
                v.project(model.camera);max=Math.max(max,Math.abs(v.x),Math.abs(v.y));
              }
            });
            assert(max>0&&max<1,key+' projection '+max+' at '+w+'x'+h);
          }
        }
      }
    }
    if(photoView==='hall-desk'){
      const surface=model.renderer.domElement;
      model.chooseView('rooms');tick(2);model.camera.updateMatrixWorld(true);
      const point=model.camera.position.clone().set(1.35,.465,-4.17).project(model.camera);
      const event={clientX:(1+point.x)*innerWidth/2,clientY:(1-point.y)*innerHeight/2,pointerId:2};
      surface.fire('pointerdown',event);surface.fire('pointerup',event);
      const buttons=document.querySelector('#hall-details');
      assert.equal(buttons.hidden,false);
      model.setYear(1981);tick(1);assert.equal(buttons.hidden,false);
      model.setYear(1987);tick(1);assert.equal(buttons.hidden,false);
      for(const [id,lens,height] of [["hall-desk",61,1.179],["hall-keepsakes",36,1.112],["centaur",42,0.965],["crystal-bowl",29,1.047],["birds-left",33,1.544],["birds-right",33,1.544]]){
        model.chooseView('rooms');document.querySelector('#see-'+id).fire('click');tick(2);
        assert.equal(model.view,'walk',id+' enters walk mode');
        near(model.camera.fov,lens);
        near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
        const subjects={
          'living':[-1.67,-2.42],
  'carving':[0.15,-2.702],
  'green-chair':[-0.607,-2.57],
  'silver':[-1.577,-2.252],
  'dresser':[-2.679,-2.215],
  'carriage':[-2.679,-2.319],
  'hatchling':[-3.716,-2.305],
  'round-cabinet':[-3.731,-2.28],
  'hall-desk':['desk','stool','mirror','birds-left','birds-right'],
          'hall-keepsakes':['centaur','incense'],'centaur':['centaur'],'crystal-bowl':['incense'],
          'birds-left':['birds-left'],'birds-right':['birds-right']
        }[id];
        for(const [w,h] of [[390,844],[768,768],[1280,800]]){
          resize(w,h);tick(2);model.camera.updateMatrixWorld(true);
          for(const key of subjects){
            const bounds=model.furnishings.items.find(item=>item.id==='entry-'+key).geometryBounds;
            for(let i=0;i<8;i++){
              const corner=[0,1,2].map(d=>(i&(1<<d)?bounds.max:bounds.min)[d]);
              const pt=model.camera.position.clone().set(...corner).project(model.camera);
              assert(Math.max(Math.abs(pt.x),Math.abs(pt.y))<1,key+' in '+id+' at '+w+'x'+h+' ('+pt.x+', '+pt.y+')');
            }
          }
        }
      }
    }
    if(photoView==='child-room'){
      const surface=model.renderer.domElement;
      model.chooseView('rooms');tick(2);model.camera.updateMatrixWorld(true);
      const point=model.camera.position.clone().set(4.46,.465,-2.60).project(model.camera);
      const event={clientX:(1+point.x)*innerWidth/2,clientY:(1-point.y)*innerHeight/2,pointerId:2};
      surface.fire('pointerdown',event);surface.fire('pointerup',event);
      const buttons=document.querySelector('#child-details');
      assert.equal(buttons.hidden,false);
      model.setYear(1981);tick(1);assert.equal(buttons.hidden,true);
      model.setYear(1987);tick(1);assert.equal(buttons.hidden,false);
      for(const [id,lens,height] of [["child-room",60,model.profile.eyeHeight],["bulletin",37,1.61],["child-desk",56,1.407],["dolls",32,1.114],["red-shelves",68,1.2],["barn",48,1.685],["alphie",32,1.275],["closet-games",29,0.416],["smu",29,0.397],["dinosaur",28,1.704],["toy-plane",28,0.275],["desk-toys",42,0.409]]){
        model.chooseView('rooms');document.querySelector('#see-'+id).fire('click');tick(2);
        assert.equal(model.view,'walk',id+' enters walk mode');
        near(model.camera.fov,lens);
        near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
      }
    }
    if(photoView==='office'){
      const roomCanvas=model.renderer.domElement;
      model.chooseView('rooms');tick(2);
      model.camera.updateMatrixWorld(true);
      const officePoint=model.camera.position.clone().set(5.67,.465,-7.17).project(model.camera);
      const event={clientX:(1+officePoint.x)*innerWidth/2,clientY:(1-officePoint.y)*innerHeight/2,pointerId:1};
      assert.equal(document.querySelector('#office-details').hidden,true);
      roomCanvas.fire('pointerdown',event);roomCanvas.fire('pointerup',event);
      assert.equal(document.querySelector('#room-title').textContent,'Office');
      assert.equal(document.querySelector('#office-details').hidden,false);
      document.querySelector('#enter-room').fire('click');tick(2);
      near(model.player.x,x);near(model.player.z,z);
      for(const [id,lens,height] of [['bowl',42,1.255],['desk',60,model.profile.eyeHeight],['computer',42,1.225],['phone',36,1.226],['hutch',48,1.465],['printer',30,1.218],['incense',28,0.956]]){
        model.chooseView('rooms');document.querySelector('#see-'+id).fire('click');tick(2);
        assert.equal(model.view,'walk');near(model.camera.fov,lens);
        near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
        if(id!=='desk'){
          if(id==='bowl')roomCanvas.fire('wheel',{deltaY:120});
          else{key('ArrowDown');tick(3);key('ArrowDown',false);}
          tick(75);near(model.camera.fov,60);
          near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),model.profile.eyeHeight);
        }
      }
    }
    spawn();
  }
  if(furnitureLink){
    const id={dining:'dining-table','lawn-chair':'backyard-green-folding-chair',kitchen:'kitchen-sink',breakfast:'kitchen-breakfast-table'}[furnitureLink];
    const item=(furnitureLink==='lawn-chair'?model.backyard:model.furnishings).items.find(o=>o.id===id);
    assert(!blocked(model.player.x,model.player.z),'clear initial view of '+item.name);
    near(model.player.yaw,Math.atan2(model.player.x-item.x,model.player.z-item.z));
    assert(item.active);
    model.chooseView('walk',[1.35,sidewalkZ]);
  }
  if(yardLink){
    const garage=yardLink==='garage-side';
    const door=model.house.group.userData[garage?'garageSideDoor':'kitchenDoor'];
    assert.equal(blocked(model.player.x,model.player.z),false);
    assert(Math.hypot(model.player.x-door.x,model.player.z-door.z)>3.048);
    assert.equal(Math.abs(model.house.group.getObjectByName(garage?'house-garageSideDoor':'house-kitchenDoor').rotation.y),0);
    assert(Math.abs(model.player.yaw-(garage?Math.PI/2:Math.PI-.12))<.001);
    model.chooseView('walk',[1.35,sidewalkZ]);
  }
  const clickYear=year=>{
    const changed=model.year!==year;
    const button=years.find(candidate=>Number(candidate.dataset.year)===year);
    assert(button,`The actual HTML exposes the ${year} button`);button.focus();button.fire('click');
    assert(document.activeElement===model.renderer.domElement,'A year-button click returns keyboard focus to the 3D canvas');
    if(changed)assert.equal(document.querySelector('#interaction-message').textContent,String(year),'Year-change announcement contains only the year');
  };
  function assertYearUI(year){
    assert.deepEqual(years.filter(button=>!button.hidden).map(button=>Number(button.dataset.year)),model.futureUnlocked?[1981,1987,2026]:[1981,1987],'The future year appears only after the visit.');
    assert.equal(model.year,year);assert.equal(document.body.dataset.year,String(year));
    assert.equal(document.querySelector('#identity-era').textContent,String(year));
    assert.equal(document.querySelector('#room-drawing').getAttribute('href'),year===2026?'./previews/interior-plan.svg':year===1981?'./previews/furnished-plan-1981.svg':'./previews/furnished-plan.svg');
    if(model.view==='walk')assert.equal(document.querySelector('#location-eyebrow').textContent.split(' · ').at(-1),String(year));
    assert.equal(years.length,3);
    assert.equal(years.filter(button=>button.getAttribute('aria-pressed')==='true').length,1,'Exactly one year is pressed');
    assert.equal(years.filter(button=>button.classList.contains('selected')).length,1,'Exactly one year has the selected style');
    for(const button of years){
      const expected=Number(button.dataset.year)===year;
      assert.equal(button.getAttribute('aria-pressed'),String(expected));assert.equal(button.classList.contains('selected'),expected);
    }
  }
  function assertItemEra(collection,id,active){
    const item=collection.items.find(candidate=>candidate.id===id);assert(item,`Era item ${id} exists`);
    assert.equal(item.active,active,`${id} item activity matches the selected year`);
    const meshes=[];collection.group.traverse(object=>{if(object.isMesh&&object.userData.furnishingIds?.includes(id))meshes.push(object);});
    assert(meshes.length,`${id} has actual batched geometry`);
    assert(meshes.every(object=>visibleInScene(object)===(active&&object.userData.onRail!==false)),`${id} mesh visibility matches the selected year`);
    const colliders=collection.colliders.filter(c=>(c.furnishingId||c.itemId)===id);
    assert(colliders.every(c=>c.enabled===active),`${id} collision parts match its visible state`);
  }
  function assertEraItems(year){
    assertYearUI(year);assert.equal(model.furnishings.getEra(),year);assert.equal(model.photoProps.getEra(),year);assert.equal(Number(model.grounds.getEra()),year);
    for(const id of ['child-crib-1982','child-yellow-drummer-lamp-1982','child-blue-soldier-lamp-1982','child-changing-dresser-1982','child-changing-top-cloth-1982','child-changing-pad-1982','child-baby-powder-1982','child-nursery-lamp-stand-1982','child-rainbow-mobile-1982','baby-woven-bassinet-1982','baby-walker-1982'])assertItemEra(model.furnishings,id,year===1981);
    for(const id of ['child-bed','child-patchwork-quilt','child-headboard-shelves','child-yellow-drummer-lamp','child-shelf','child-blue-soldier-lamp','child-family-portraits','child-painted-shirt','child-glider-sweater','child-reser-shirt','child-red-striped-polo','child-taekwondo-uniform','child-comic-stack','child-table-comic','child-slot-car-racing-set','child-racing-controller','child-racing-controller-cord','child-cream-upright-toy'])assertItemEra(model.furnishings,id,year===1987);
    for(const id of ['child-small-brown-plush','hall-bath-orange-cup','hall-bath-turquoise-container'])assertItemEra(model.furnishings,id,true);
    for(const id of ['family-green-padded-chair','family-chair-chevron-afghan','family-telephone-table','family-cream-corded-telephone','family-telephone-coiled-cord','family-glass-reading-lamp','family-telephone-table-stemmed-glass','family-drawing-portrait','family-drawing-landscape','family-drawing-abstract'])assertItemEra(model.furnishings,id,year===1987);
    for(const id of ['family-wooden-crib-1981','family-crib-star-cloud-mobile-1981'])assertItemEra(model.furnishings,id,year===1981);
    for(const id of ['family-corner-hex-table','family-corner-brass-urn-lamp'])assertItemEra(model.furnishings,id,true);
    for(const id of ['photo-baby-carriage','photo-spring-horse','photo-mothers-bicycle'])assertItemEra(model.photoProps,id,year===1981);
    assertItemEra(model.photoProps,'photo-red-bicycle',year===1987);
    assert(model.furnishings.getRoomSummary('child').includes(year===1981?'crib':'bed'),'Room description follows the visible bed/crib era');
  }
  function switchPreservingState(year){
    const before={view:model.view,camera:model.camera,position:model.camera.position.clone(),quaternion:model.camera.quaternion.clone(),zoom:model.camera.zoom,
      player:player(),tv:model.tvSlideshow.getState(),tvPower:television.getState().on,computerPower:computer.getState().on,
      furnishings:model.furnishings.group,interactives:model.furnishings.interactives,cars:model.vehicles.instances.map(vehicle=>({vehicle,position:vehicle.group.position.clone(),yaw:vehicle.group.rotation.y}))};
    clickYear(year);assertYearUI(year);
    assert.equal(model.view,before.view);assert.equal(model.camera,before.camera);
    assert(model.camera.position.equals(before.position));assert(model.camera.quaternion.equals(before.quaternion));assert.equal(model.camera.zoom,before.zoom);
    assert.deepEqual(player(),before.player,'A clear avatar position survives a year change');
    assert.deepEqual(model.tvSlideshow.getState(),before.tv,'Year switching does not reset the current photo or its timer');
    assert.equal(television.getState().on,before.tvPower);assert.equal(computer.getState().on,before.computerPower);
    assert.equal(model.furnishings.group,before.furnishings);assert.equal(model.furnishings.interactives,before.interactives);
    const liveScreens=[];model.furnishings.group.traverse(object=>{if(object.material?.name==='remembered television curved glass')liveScreens.push(object.material);});
    assert.deepEqual(liveScreens,[tvMaterial],'Era/color handling retains the live television material reference');
    for(const pose of before.cars){assert(pose.vehicle.group.position.equals(pose.position),'A clear parked/active car retains its pose');near(pose.vehicle.group.rotation.y,pose.yaw);}
  }

  const firstUpdateCount=tvProbe.updateTimes.length,initialElapsed=model.tvSlideshow.getState().elapsedMs;
  tick(2);const start=player();
  assert.equal(tvProbe.updateTimes.length,firstUpdateCount+2,'Every actual app frame updates the slideshow');
  assert.equal(tvProbe.updateTimes.at(-1),clock,'The RAF clock reaches the slideshow unchanged');
  near(model.tvSlideshow.getState().elapsedMs,initialElapsed+32);
  assert.equal(document.querySelector('#boost'),undefined,'Removed speed button has no remaining DOM or event dependency');
  assert.equal(document.querySelector('#hint').hidden,true,'Walking does not show the arrow-key tutorial');
  assert.equal(document.querySelector('#joystick').hidden,!touchMode,'The plain movement pad remains available on touch screens only');
  assert.equal(document.querySelector('#location-name').textContent,'Front sidewalk','The larger location plaque updates from actual player position');
  assertEraItems(1987);
  assertChildDetails();
  assert.equal(tvMaterial.userData.propertyColor,undefined,'TV material stays exempt from the exterior color treatment');
  const coloredGround=[],boundaryGround=[],roadJointBatches=[],neighborMeshes=[],neighborTree=[];
  model.grounds.group.traverse(object=>{
    if(!object.isMesh)return;
    if(/^(?:north-lawn|south-lawn|grass-berms?|opposite-grass-berm|McKnight-Street|approximate-Landsdowne-junction)$/i.test(object.name))coloredGround.push(object);
    else if(/sidewalk|curb|driveway|walk|neighborhood-paving|rear-courtyard-(?:low-lawn|return-low|utility-low)-edge|photographed-rear-courtyard-concrete/i.test(object.name))boundaryGround.push(object);
    if(object.name==='pavement-joints')roadJointBatches.push(object);
  });
  model.neighborhood.group.traverse(object=>{if(object.isMesh)neighborMeshes.push(object);});
  model.backyard.group.traverse(object=>{if(object.isMesh&&object.userData.furnishingIds?.includes('backyard-cable-tree'))neighborTree.push(object);});
  assert(coloredGround.length&&neighborMeshes.length&&neighborTree.length,'Ground, neighborhood, and the east neighbor tree are integrated');
  for(const object of coloredGround){assert.equal(object.userData.keepColor,true,`${object.name} retains ground color`);assert.equal(object.material.userData.propertyColor,undefined);}
  assert(boundaryGround.length,'Sidewalks, curbs, and driveways are separate from the road-color exception');
  for(const object of boundaryGround)assert.equal(object.material.userData.propertyColor?.mode,'outside-lot',`${object.name} uses the lot boundary`);
  assert(roadJointBatches.some(object=>object.userData.keepColor&&object.material.userData.propertyColor===undefined),'Road-joint batches retain color');
  assert(roadJointBatches.some(object=>object.material.userData.propertyColor?.mode==='outside-lot'),'Other pavement-joint batches use the property boundary');
  const keepsColor=object=>{for(let node=object;node;node=node.parent)if(node.userData.keepColor===true)return true;return object.material?.userData.keepColor===true;};
  for(const object of [...neighborMeshes,...neighborTree]){
    if(keepsColor(object))assert.equal(object.material.userData.propertyColor,undefined);
    else assert.equal(object.material.userData.propertyColor?.mode,'always-gray',`${object.name} is a complete grayscale neighbor object`);
  }
  for(const object of neighborTree)assert.equal(object.userData.monochrome,true,'Neighbor-tree ownership survives geometry batching');
  for(const vehicle of model.vehicles.instances){
    const treated=[];vehicle.group.traverse(object=>{if(object.isMesh)treated.push(object);});
    assert(treated.length&&treated.every(object=>object.material.userData.propertyColor===undefined),'Family cars retain their authored colors inside and outside the parcel');
    assert.equal(model.propertyColor.sampleMask(vehicle.group.position),vehicle.id==='volvo'?0:1);
  }
  const redBikeMeshes=[];model.photoProps.group.traverse(object=>{
    if(object.isMesh&&object.userData.furnishingIds?.includes('photo-red-bicycle'))redBikeMeshes.push(object);
  });
  assert(redBikeMeshes.length&&redBikeMeshes.every(object=>object.userData.keepColor&&object.material.userData.propertyColor===undefined),'The child’s bicycle retains color on the street');
  assert(redBikeMeshes.some(object=>object.material.color.getHex()===0xb82d26),'The original red enamel remains visible');
  for(const removed of ['child-window-fan-hanging','child-blue-shirt-suspenders','child-navy-tracksuit']){
    assert(!model.furnishings.items.some(item=>item.id===removed),`${removed} was removed from the bedroom`);
  }
  assert(!model.backyard.items.some(item=>item.id==='backyard-drooping-garden-plant'),'The patio plant was removed');
  assert(!model.backyard.colliders.some(c=>c.furnishingId==='backyard-drooping-garden-plant'),'The removed plant leaves no stalk collider');

  const setHidden=hidden=>{document.hidden=hidden;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange',target:document});};
  setHidden(true);
  assert.equal(model.tvSlideshow.getState().playing,false,'A hidden page pauses the TV clock');
  const hiddenState=model.tvSlideshow.getState();clock+=6000;tick(2);
  assert.equal(model.tvSlideshow.getState().index,hiddenState.index);
  near(model.tvSlideshow.getState().elapsedMs,hiddenState.elapsedMs);
  setHidden(false);assert.equal(model.tvSlideshow.getState().playing,true,'A visible page resumes an on TV');tick(2);
  near(model.tvSlideshow.getState().elapsedMs,hiddenState.elapsedMs+32);
  const compassDirection=document.querySelector('#compass-direction'),compassBearing=document.querySelector('#compass-bearing');
  assert.equal(compassDirection.textContent,'N');assert.equal(compassBearing.textContent,'000°');
  key('ArrowRight');tick(10);key('ArrowRight',false);
  const turned=player();near(turned.x,start.x);near(turned.z,start.z);assert(turned.yaw<0,'Right turns clockwise without strafing');
  assert(parseInt(compassBearing.textContent)>0&&parseInt(compassBearing.textContent)<45,'Turning right from north increases the clockwise compass bearing');
  key('ArrowUp');tick(10);key('ArrowUp',false);
  assert(model.player.x>start.x&&model.player.z<start.z,'Forward follows the turned heading');

  spawn();key('ArrowUp');tick(20);key('ArrowUp',false);const normalDistance=sidewalkZ-model.player.z;
  spawn();key('ArrowUp');tick(3);key('ArrowUp',false);tick(4);const beforeSecond=player();
  key('ArrowUp');tick(20);key('ArrowUp',false);
  near(beforeSecond.z-model.player.z,normalDistance*2);

  function approachCar(id){
    const vehicle=model.vehicles.instances.find(v=>v.id===id),b=vehicle.collider;
    const points=[[b.minX-.4,(b.minZ+b.maxZ)/2],[b.maxX+.4,(b.minZ+b.maxZ)/2],[(b.minX+b.maxX)/2,b.minZ-.4],[(b.minX+b.maxX)/2,b.maxZ+.4]];
    for(const point of points){
      model.chooseView('walk',point);
      if(model.driving.nearestVehicle(model.player)?.id===id)return vehicle;
    }
    assert.fail(`No reachable entry point for ${id}`);
  }
  approachCar('mustang');key('Space');tick(2);assert.equal(model.driving.active?.vehicle.id,'mustang');
  assert.equal(compassDirection.textContent,'W');assert.equal(compassBearing.textContent,'270°','The west-facing parked Mustang and chase camera agree');
  key('Space',true,true);tick(2);assert.equal(model.driving.active?.vehicle.id,'mustang','Held Space repeat must not exit');key('Space',false);
  const car=model.driving.active.vehicle,startYaw=car.group.rotation.y;
  key('ArrowUp');tick(4);assert(model.driving.active.speed>0);
  clickYear(1981);tick(2);assert.equal(model.driving.active,null,'Changing to 1981 safely exits the disappearing Mustang');
  assert.equal(car.group.visible,false);assert.equal(car.collider.enabled,false);assert(!blocked(model.player.x,model.player.z));
  const pausedYearPose=car.group.position.clone();tick(8);
  assert(car.group.position.equals(pausedYearPose),'A held throttle is cleared by year switching');
  key('ArrowUp',false);
  const duster=approachCar('duster');assert.equal(document.querySelector('#interact-label').textContent,'Drive Duster');
  key('Space');key('Space',false);tick(2);assert.equal(model.driving.active?.vehicle.id,'duster');
  key('ArrowUp');tick(4);assert(model.driving.active.speed>0);
  clickYear(1987);tick(2);assert.equal(model.driving.active,null,'Changing to 1987 safely exits the disappearing Duster');
  assert.equal(duster.group.visible,false);assert.equal(duster.collider.enabled,false);assert(!blocked(model.player.x,model.player.z));
  key('ArrowUp',false);approachCar('mustang');key('Space');key('Space',false);tick(2);
  assert.equal(model.driving.active?.vehicle,car);
  key('ArrowUp');key('ArrowRight');tick(45);key('ArrowRight',false);key('ArrowUp',false);
  assert(model.driving.active.speed>0&&car.group.rotation.y<startYaw,'Car accelerates and steers right');
  model.chooseView('aerial');assert.equal(model.driving.active.speed,0,'Changing view parks motion');
  model.chooseView('walk');tick(2);assert.equal(model.driving.active.vehicle.id,'mustang');assert.equal(document.body.dataset.mode,'drive');
  key('Space');key('Space',false);tick(2);assert.equal(model.driving.active,null,'Space exits the car');

  // Removing the speed button must leave the keyboard boost shortcuts usable.
  spawn();key('ShiftLeft');key('ArrowUp');tick(20);
  near(sidewalkZ-model.player.z,normalDistance*2);
  key('ArrowUp',false);key('ShiftLeft',false);
  const afterBoost=player();key('ArrowUp');tick(20);key('ArrowUp',false);near(afterBoost.z-model.player.z,normalDistance);

  spawn();const joystick=document.querySelector('#joystick'),rect=joystick.getBoundingClientRect();
  joystick.fire('pointerdown',{pointerId:7,clientX:rect.left+rect.width/2,clientY:rect.top+10});tick(20);
  near(sidewalkZ-model.player.z,normalDistance);joystick.fire('pointercancel',{pointerId:7});
  const cancelled=player();tick(20);near(cancelled.z,model.player.z);

  // The same quick forward tap, release, then hold gesture supplies touch boost
  // now that the separate 2x button and arrow overlay have been removed.
  spawn();
  const touchForward={clientX:rect.left+rect.width/2,clientY:rect.top+10};
  joystick.fire('pointerdown',{pointerId:8,...touchForward});tick(3);
  joystick.fire('pointerup',{pointerId:8});tick(4);const beforeTouchBoost=player();
  joystick.fire('pointerdown',{pointerId:9,...touchForward});tick(20);
  near(beforeTouchBoost.z-model.player.z,normalDistance*2);
  joystick.fire('pointerup',{pointerId:9});const stoppedTouchBoost=player();tick(8);near(model.player.z,stoppedTouchBoost.z);

  // Explicit room navigation must leave the paused car parked, then move the
  // visitor on foot. It is different from returning to Walk to resume driving.
  const parkedCar=approachCar('mustang');key('Space');key('Space',false);tick(2);
  model.chooseView('rooms');tick(1);assert(model.driving.active);assert.equal(model.driving.active.speed,0);
  assert.equal(compassDirection.textContent,'N');assert.equal(compassBearing.textContent,'000°','Orthographic room view remains north-up');
  const parkedPosition=parkedCar.group.position.clone();document.querySelector('#enter-room').fire('click');tick(2);
  assert.equal(model.driving.active,null);assert.equal(model.view,'walk');assert.equal(document.body.dataset.mode,'walk');
  assert.equal(parkedCar.group.userData.parked,true);assert(parkedCar.group.position.equals(parkedPosition));

  // Use the HTML button handlers, with the same built scene and live TV. A
  // year change preserves clear visitor/car poses and the selected camera view.
  spawn();tick(2);switchPreservingState(1981);assertEraItems(1981);
  switchPreservingState(1987);assertEraItems(1987);
  for(const view of ['rooms','front','walk']){
    model.chooseView(view);tick(2);switchPreservingState(1981);switchPreservingState(1987);
  }
  spawn();key('ArrowUp');tick(4);clickYear(1981);const stoppedByYear=player();tick(12);
  assert.deepEqual(player(),stoppedByYear,'Changing years clears a held walking key');key('ArrowUp',false);clickYear(1987);
  joystick.fire('pointerdown',{pointerId:20,...touchForward});tick(4);clickYear(1981);const stoppedTouchByYear=player();tick(12);
  assert.deepEqual(player(),stoppedTouchByYear,'Changing years clears held touch movement');joystick.fire('pointerup',{pointerId:20});clickYear(1987);

  // Stand in currently free space that will become occupied. These points are
  // found from the actual colliders, rather than inventing a synthetic obstacle.
  const recoveredWalkers=[];
  for(const {from,to,id,collection} of [
    {from:1981,to:1987,id:'child-bed',collection:model.furnishings},
    {from:1987,to:1981,id:'photo-baby-carriage',collection:model.photoProps},
    {from:1987,to:1981,id:'family-wooden-crib-1981',collection:model.furnishings},
  ]){
    clickYear(from);
    const future=collection.colliders.filter(c=>(c.furnishingId||c.itemId)===id);
    assert(future.length&&future.every(c=>c.enabled===false),`${id} is absent before its year`);
    const room=id==='child-bed'?model.floorPlan.rooms.find(room=>room.id==='child'):id.startsWith('family-')?model.floorPlan.rooms.find(room=>room.id==='family'):null;
    let freePoint=null;
    for(const obstacle of future){
      for(let x=obstacle.minX-.20;!freePoint&&x<=obstacle.maxX+.20;x+=.06){
        for(let z=obstacle.minZ-.20;z<=obstacle.maxZ+.20;z+=.06){
          if(!occupiesAvatar(obstacle,x,z)||blocked(x,z)||(room&&!pointInPolygon(x,z,room.polygon)))continue;
          freePoint=[x,z];break;
        }
      }
      if(freePoint)break;
    }
    assert(freePoint,`${id} has a free prior-year point that becomes occupied`);
    model.chooseView('walk',freePoint);tick(2);assert.equal(blocked(model.player.x,model.player.z),false);
    const beforeRecovery=player();clickYear(to);
    assert.equal(blocked(model.player.x,model.player.z),false,`${id} cannot trap the avatar when it appears`);
    assert(Math.hypot(model.player.x-beforeRecovery.x,model.player.z-beforeRecovery.z)>.001,'The overlapping visitor is moved to clear space');
    if(room)assert(pointInPolygon(model.player.x,model.player.z,room.polygon),'Furniture recovery stays in the same room');
    recoveredWalkers.push(id);
  }

  // Park the existing Jeep over the later bicycle's currently empty street
  // position, then make the bicycle appear through the real year button.
  spawn();clickYear(1981);
  const jeep=model.vehicles.instances.find(vehicle=>vehicle.id==='jeep'),bike=model.photoProps.items.find(item=>item.id==='photo-red-bicycle');
  const savedJeep={x:jeep.group.position.x,y:jeep.group.position.y,z:jeep.group.position.z,yaw:jeep.group.rotation.y};
  const unchangedCars=model.vehicles.instances.filter(vehicle=>vehicle!==jeep).map(vehicle=>({vehicle,position:vehicle.group.position.clone(),yaw:vehicle.group.rotation.y}));
  model.vehicles.updatePose(jeep,{x:bike.x,y:surfaceHeight(bike.x,bike.z),z:bike.z,yaw:0});
  const overlappingCarPose=jeep.group.position.clone();
  const bikeColliders=model.photoProps.colliders.filter(c=>(c.furnishingId||c.itemId)==='photo-red-bicycle');
  const carOverlaps=box=>{
    const c=jeep.collider,p=jeep.group.position;
    return(box.maxY??Infinity)>p.y+.18&&(box.minY??-Infinity)<p.y+jeep.localBounds.max.y&&c.maxX>box.minX&&c.minX<box.maxX&&c.maxZ>box.minZ&&c.minZ<box.maxZ;
  };
  assert(bikeColliders.some(carOverlaps),'Recovery setup overlaps the actual future bicycle collision parts');
  clickYear(1987);
  assert(!jeep.group.position.equals(overlappingCarPose),'A newly appearing bicycle relocates an overlapping parked car');
  assert(bikeColliders.every(box=>!carOverlaps(box)),'The recovered Jeep clears every active bicycle part');
  for(const pose of unchangedCars){assert(pose.vehicle.group.position.equals(pose.position));near(pose.vehicle.group.rotation.y,pose.yaw);}
  model.vehicles.updatePose(jeep,savedJeep);spawn();tick(2);assertEraItems(1987);

  // Exercise the app's view transition against the actual batched meshes. A
  // hidden ancestor also counts, so hiding the whole bedroom cannot pass.
  const bedroom=model.furnishings.group.children.find(group=>group.userData.bedHeadDirection==='south');
  assert(bedroom,'The photographed bedroom is present in the live scene');
  const bedroomMeshes=[];bedroom.traverse(object=>{if(object.isMesh)bedroomMeshes.push(object);});
  const wallFinish=bedroomMeshes.filter(mesh=>mesh.material.name==='child white bedroom wall finish');
  const bedroomProps=bedroomMeshes.filter(mesh=>!wallFinish.includes(mesh)&&(!mesh.userData.eras||mesh.userData.eras.includes(model.year)));
  assert(wallFinish.length&&bedroomProps.length,'The bedroom contains wall finishes and independent prop geometry');
  const bedroomViewStates=['walk','rooms','cutaway','walk'].map(view=>{
    model.chooseView(view);tick(1);
    return {view:model.view,walls:wallFinish.map(visibleInScene),propsVisible:bedroomProps.every(visibleInScene)};
  });
  assert.deepEqual(bedroomViewStates,[
    {view:'walk',walls:Array(wallFinish.length).fill(true),propsVisible:true},
    {view:'rooms',walls:Array(wallFinish.length).fill(false),propsVisible:true},
    {view:'cutaway',walls:Array(wallFinish.length).fill(false),propsVisible:true},
    {view:'walk',walls:Array(wallFinish.length).fill(true),propsVisible:true},
  ],'Bedroom walls hide in Rooms and Cutaway, restore in Walk, and leave every bedroom prop visible');

  assert.deepEqual(model.photoProps.items.map(item=>item.id).sort(),[
    'photo-red-bicycle','photo-spring-horse','photo-baby-carriage','photo-mothers-bicycle',
    'photo-red-plastic-bat','photo-large-white-softball','photo-radio-flyer-wagon'
  ].sort(),'The photographed bicycles, horse, pram, red bat, white ball and Radio Flyer wagon are integrated into the actual app');
  const reachablePrompts=[];
  const rail=model.furnishings.interactives.find(i=>i.id==='child-clothes-control');
  const visibleHangers=()=>{
    const ids=new Set();
    model.furnishings.group.traverseVisible(o=>{if(o.isMesh&&o.userData.onRail)ids.add(o.userData.motion);});
    return ids;
  };
  const promptAt=(x,z,label)=>{
    assert(!blocked(x,z),'Unobstructed approach to '+label);
    model.chooseView('walk',[x,z]);tick(9);
    assert.equal(document.querySelector('#interact-label').textContent,label);
  };
  const space=()=>{key('Space');key('Space',false);};
  const faceDirection=(dx,dz)=>{
    const desired=Math.atan2(-dx,-dz),frames=Math.round(Math.abs(desired)/(1.85*.016));
    if(frames){const code=desired>0?'ArrowLeft':'ArrowRight';key(code);tick(frames);key(code,false);}
  };
  // The three previously open closets now have real operating doors. Exercise
  // their actual Space/touch handlers, movement, and the closet-detail links.
  const additionalClosets=model.interior.closetDoors;
  assert.equal(additionalClosets.doors.length,3);
  for(const year of [1981,1987]){
    clickYear(year);
    for(const door of additionalClosets.doors){
      const {center,normal}=door.getState();door.setOpen(false);
      const start=[center[0]+normal[0]*.72,center[1]+normal[1]*.72];
      promptAt(...start,'Open closet');assert(blocked(...center));
      space();tick(44);near(door.getState().phase,1);assert(door.getState().open);
      faceDirection(-normal[0],-normal[1]);key('ArrowUp');
      for(let frame=0;frame<34;frame++){tick();assert(!blocked(model.player.x,model.player.z),`${year}: walking through ${door.roomId} crosses a solid`);}
      key('ArrowUp',false);
      let inward=(model.player.x-center[0])*normal[0]+(model.player.z-center[1])*normal[1];
      assert(inward<-.18,`${year}: visitor could not enter ${door.roomId}`);
      const pull=door.interactives[0];
      const closingPoint=door.kind==='folding'?[pull.x+normal[0]*.40,pull.z+normal[1]*.40]:start;
      model.chooseView('walk',closingPoint);model.setPerspective('parent');
      promptAt(...closingPoint,'Close closet');
      document.querySelector('#interact').fire('click');tick(44);
      near(door.getState().phase,0);assert(!door.getState().open);assert(blocked(...center));
    }
  }
  for(const id of ['closet-games','smu']){
    additionalClosets.setOpen('child-closet',false);
    document.querySelector('#see-'+id).fire('click');tick(2);
    assert.equal(model.view,'walk');assert(additionalClosets.getState().find(d=>d.roomId==='child-closet').open,`${id} must open the closet doors`);
    assert(!blocked(model.player.x,model.player.z));
  }
  additionalClosets.setOpen('child-closet',false);
  promptAt(4.53,-4.105,'Open closet');space();tick(44);
  promptAt(4.53,-4.105,'Next outfit');
  assert.equal(rail.getState().center,'child-painted-shirt');
  const centers=new Set();
  for(let i=0;i<5;i++){
    centers.add(rail.getState().center);
    if(i%2)document.querySelector('#interact').fire('click');else space();
    for(let j=0;j<5;j++){tick(10);assert.equal(visibleHangers().size,3);}
  }
  assert.equal(centers.size,5);assert.equal(rail.getState().center,'child-painted-shirt');
  clickYear(1981);tick(10);assert.equal(visibleHangers().size,0);assert(!rail.isAvailable());
  clickYear(1987);assert.equal(visibleHangers().size,3);
  assert(!blocked(3.55,-3.355),'Clear approach to portrait shelf');
  const glide=model.backyard.interactives.find(i=>i.id==='glider-push');
  model.chooseView('walk',[3.11,-20.56]);tick(9);
  assert(!/glider/i.test(document.querySelector('#interact-label').textContent),'The parent cannot use the glider');
  model.setPerspective('child');
  // Approach beside the glider, clear of its projecting handle/foot bars.
  promptAt(3.0747026091,-17.9019436059,'Ride wooden glider');
  const post=model.backyard.group.children.find(o=>o.userData.motion==='glider-post');
  const rest=post.matrix.clone();space();tick(90);
  assert.equal(model.play.active?.id,'playset-glider');assert(!rest.equals(post.matrix),'Riding animates the actual glider');
  document.querySelector('#interact').fire('click');tick(2);assert(!model.play.active);assert(!glide.getState().running);
  assert(!blocked(model.player.x,model.player.z));model.setPerspective('parent');
  const timeMachine=model.backyard.interactives.find(i=>i.id==='driveway-travel');
  model.chooseView('walk',[-8.78,6.08]);tick(9);
  assert.notEqual(document.querySelector('#interact-label').textContent,'Drive Time Machine','The child drives the Time Machine.');
  space();tick(9);assertYearUI(1987);assert(!model.timeTravel.active);assert(!model.futureUnlocked);
  model.setPerspective('child');
  model.chooseView('walk',[timeMachine.x,timeMachine.z+2.02]);tick(9);
  assert.equal(model.cycles.nearestCycle(model.pose),null,'The approach is just beyond mounting range');
  assert(model.timeTravel.canEnter(model.pose),'This approach lies within the old direct time-travel range');
  assert.notEqual(document.querySelector('#interact-label').textContent,'Enter Time Machine','Approaching cannot bypass driving with the old automatic trip');
  space();tick(2);assert(!model.timeTravel.active);
  promptAt(-8.78,6.08,'Drive Time Machine');
  const travelControl=document.querySelector('#time-machine-travel');
  assert(travelControl.hidden,'The travel control only appears while riding the Time Machine');
  if(touchMode)document.querySelector('#interact').fire('click');else space();
  tick(2);assert.equal(model.cycles.active?.cycle.id,'driveway-time-machine');
  assert(!model.timeTravel.active&&!model.futureUnlocked,'Getting in does not automatically trigger time travel');
  assert(!travelControl.hidden);assert.equal(document.querySelector('#interact-label').textContent,'Get out of Time Machine');
  const parkedMachine={x:timeMachine.x,z:timeMachine.z,yaw:timeMachine.yaw};
  key('ArrowUp');key('ArrowRight');tick(36);key('ArrowRight',false);tick(36);key('ArrowUp',false);
  assert(Math.hypot(timeMachine.x-parkedMachine.x,timeMachine.z-parkedMachine.z)>.15,'The child drives the real Time Machine across the driveway');
  assert(timeMachine.yaw<parkedMachine.yaw,'Right steering turns the cart right');
  travelControl.fire('click');tick(30);assert(model.timeTravel.active);assert(!model.futureUnlocked);assertYearUI(1987);
  assert(travelControl.hidden,'The separate travel action hides while the trip runs');
  assert(model.pose.y<surfaceHeight(model.pose.x,model.pose.z)+model.profile.eyeHeight,'Entry lowers the actual first-person camera into the tube.');
  for(const role of ['baby','parent'])assert.equal(model.setPerspective(role),false,'Role switching cannot interrupt the entry pose.');
  assert.equal(model.setYear(1981),false,'A manual era switch cannot interrupt the trip.');
  const pausedTrip=model.timeTravel.getState();
  document.hidden=true;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange'});tick(40);
  assert.deepEqual(model.timeTravel.getState(),pausedTrip,'A background tab does not advance time travel.');
  document.hidden=false;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange'});
  model.chooseView('aerial');assert(!model.timeTravel.active);assert(!model.futureUnlocked);
  assert(document.querySelector('#time-travel-transition').hidden,'Explicit navigation clears a cancelled transition.');
  model.chooseView('walk');tick(2);assert.equal(model.cycles.active?.cycle.id,'driveway-time-machine');
  assert(!travelControl.hidden,'Returning to the parked cart restores its travel control');
  travelControl.fire('click');
  tick(200);
  assertYearUI(2026);assert(model.futureUnlocked);assert(!model.timeTravel.active);
  assert.equal(model.cycles.active,null,'The child steps out of the Time Machine in 2026');
  assert(travelControl.hidden);
  assert.equal(savedState.get('mcknight.future2026.unlocked.v1'),'1','The completed discovery persists.');
  assert(!futureButton.hidden&&!futureButton.disabled);assert(document.querySelector('#time-travel-transition').hidden);
  assert.equal(model.perspective,'child');near(model.pose.y-surfaceHeight(model.pose.x,model.pose.z),1.016);
  assertChildDetails();
  assert(!blocked(model.player.x,model.player.z),'The future arrival is clear ground.');
  near(model.player.x,timeMachine.x);near(model.player.z,timeMachine.z);
  assert.equal(model.propertyColor.getState().enabled,false);
  assert.deepEqual(model.propertyColor.sampleColor([.7,.2,.1],[model.site.lot.x1+10,0,0],{mode:'always-gray'}),[.7,.2,.1]);
  const oak=model.grounds.group.userData.vegetation.oak;
  assert(oak.height>10);near(oak.anchor[0],model.site.sapling.x);near(oak.anchor[2],model.site.sapling.z);
  assert(model.grounds.group.userData.vegetation.palm);
  for(const collection of [model.furnishings,model.photoProps]){
    assert(collection.items.every(item=>!item.active));assert(collection.colliders.every(c=>c.enabled===false));
    collection.group.traverse(object=>{if(object.isMesh)assert(!visibleInScene(object),'No historical furniture or loose props are visible in2026.');});
  }
  assert.deepEqual(model.backyard.items.filter(item=>item.active).map(item=>item.id).sort(),['backyard-cable-tree','backyard-overgrowth-2026','backyard-tire-tree']);
  assert(model.house.garage.items.every(item=>!item.active));assert(model.house.garage.contentColliders?.every(c=>c.enabled===false)??true);
  assert(!model.backyard.play.fort.isAvailable());assert.equal(model.play.interactionTarget(model.pose),null);assert.equal(model.cycles.interactionTarget(model.pose),null);
  assert(!timeMachine.isAvailable());assert.equal(model.vehicles.group.visible,false);assert(model.vehicles.colliders.every(c=>c.enabled===false));
  assert.equal(model.tvSlideshow.getState().playing,false,'The absent TV is paused in the future.');
  const futureTV=model.tvSlideshow.getState().elapsedMs;tick(30);near(model.tvSlideshow.getState().elapsedMs,futureTV);
  document.hidden=true;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange'});
  document.hidden=false;for(const fn of document.events.visibilitychange||[])fn({type:'visibilitychange'});
  assert.equal(model.tvSlideshow.getState().playing,false,'Tab visibility cannot revive the absent TV.');
  assert(model.setPerspective('parent'));near(model.pose.y-surfaceHeight(model.pose.x,model.pose.z),1.397);
  assertChildDetails();
  assert.equal(model.driving.nearestVehicle(model.pose),null,'The future has no invisible historical cars to drive.');
  clickYear(1987);assertYearUI(1987);assert(timeMachine.isAvailable());assert.equal(model.propertyColor.getState().enabled,true);
  assertChildDetails();
  assert(model.furnishings.group.visible);assert(model.vehicles.group.visible);assert.equal(model.tvSlideshow.getState().playing,television.getState().on);
  clickYear(2026);assertYearUI(2026);assert.equal(model.perspective,'parent','Either visitor may use the earned future button.');
  clickYear(1981);assertYearUI(1981);assert(!glide.isAvailable());
  assert(!timeMachine.isAvailable(),'The Time Machine does not exist in 1981');
  model.chooseView('walk',[-8.78,6.08]);tick(9);
  assert.equal(document.querySelector('#interact-label').textContent,'Interact');
  assert(document.querySelector('#interact').disabled,'The absent Time Machine has no invisible return prompt');
  space();document.querySelector('#interact').fire('click');tick(9);assertYearUI(1981);
  clickYear(1987);assertYearUI(1987);assert(timeMachine.isAvailable());
  reachablePrompts.push(rail.id,glide.id,'driveway-travel');
  for(const target of model.furnishings.interactives.filter(item=>item.id==='family-tv-power')){
    let point=null;
    for(let x=target.x-target.range;!point&&x<=target.x+target.range;x+=.30){
      for(let z=target.z-target.range;z<=target.z+target.range;z+=.30){
        if(Math.hypot(x-target.x,z-target.z)>target.range||blocked(x,z))continue;
        model.chooseView('walk',[x,z]);
        if(!document.querySelector('#interact').disabled&&document.querySelector('#interact-label').textContent===target.getPrompt()){point=[x,z];break;}
      }
    }
    assert(point,`${target.id} has a collision-free reachable interaction prompt`);
    const before=target.getPrompt(),initiallyOn=target.getState().on;key('Space');key('Space',false);tick(2);
    assert.notEqual(target.getPrompt(),before,`${target.id} activates with Space`);
    assert.equal(target.getState().on,!initiallyOn);
    if(target.id==='family-tv-power'){
      assert.equal(model.tvSlideshow.getState().playing,false,'Space turns the TV off and pauses the slideshow');
      assert.equal(tvMaterial.map,null,'The switched-off screen does not display its photo');
      const paused=model.tvSlideshow.getState();tick(10);
      near(model.tvSlideshow.getState().remainingMs,paused.remainingMs);
      assert.equal(model.tvSlideshow.getState().index,paused.index);
      setHidden(true);setHidden(false);
      assert.equal(model.tvSlideshow.getState().playing,false,'Visibility cannot restart a TV that is switched off');
      switchPreservingState(1981);switchPreservingState(1987);
      assert.equal(television.getState().on,false);assert.equal(tvMaterial.map,null,'Changing years keeps a switched-off TV off');
    }else{
      assert(computerMaterial.map,'Space retains the computer’s separate terminal texture');
      assert.notEqual(computerMaterial.map,tvProbe.controller.texture,'The computer never shows TV photos');
      assert.equal(model.tvSlideshow.getState().playing,true,'Computer power does not pause the television');
    }
    key('Space',true,true);key('Space',false);tick(1);
    assert.equal(target.getState().on,!initiallyOn,'Repeated Space does not toggle power again');
    key('Space');key('Space',false);tick(2);
    assert.equal(target.getState().on,initiallyOn,`${target.id} switches back to its startup state`);
    assert.equal(target.getPrompt(),before);
    if(target.id==='family-tv-power'){
      assert.equal(model.tvSlideshow.getState().playing,true,'Space resumes the same slideshow');
      assert.equal(tvMaterial.map,tvProbe.controller.texture,'Power restores the existing single texture');
    }else assert.equal(computerMaterial.map,null);
    reachablePrompts.push(target.id);
  }
  const openComputer=()=>{
    document.querySelector('#see-computer').onclick();tick(9);
    assert.equal(document.querySelector('#interact-label').textContent,'Play Space Invaders');
    if(touchMode)document.querySelector('#interact').fire('click');else space();tick(2);
    assert(model.computerArcade.active);assert(!document.querySelector('#computer-arcade').hidden);
    assert.equal(document.activeElement,computer.game.canvas,'The game receives focus instead of the house controls');
  };
  openComputer();
  assert(computer.getState().on);assert.equal(computer.game.getState().status,'playing');
  assert(computerMaterial.isMeshBasicMaterial);assert.equal(computerMaterial.map,computer.game.texture);
  assert.equal(computer.game.texture.image,computer.game.canvas,'Physical CRT and playable close view use one live canvas');
  assert.notEqual(computerMaterial.map,tvProbe.controller.texture);
  assert.equal(model.tvSlideshow.getState().playing,true,'The computer has no effect on TV playback');
  const seatedPose=model.pose,shipStart=computer.game.getState().player.x;
  key('ArrowRight');tick(15);key('ArrowRight',false);
  assert(computer.game.getState().player.x>shipStart);
  const fired=computer.game.getState().shotsFired;key('Space');tick(30);key('Space',false);
  assert(computer.game.getState().shotsFired>fired,'Space fires within the game');
  key('KeyW');tick(15);key('KeyW',false);assert.deepEqual(model.pose,seatedPose,'Game keys cannot walk or turn the visitor');
  const pixels=computer.game.canvas.getContext('2d').getImageData(0,0,512,384).data;
  let whitePixels=0;
  for(let i=0;i<pixels.length;i+=4){
    const white=pixels[i]===255&&pixels[i+1]===255&&pixels[i+2]===255;
    assert(white||(pixels[i]===16&&pixels[i+1]===45&&pixels[i+2]===204),'The remembered screen uses only blue and white');
    if(white)whitePixels++;
  }
  assert(whitePixels>500,'White invaders, player and score are drawn');
  document.querySelector('#computer-game-pause').fire('click');const pausedGame=computer.game.getState();tick(30);
  assert.equal(pausedGame.status,'paused');assert.deepEqual(computer.game.getState(),pausedGame);
  document.querySelector('#computer-game-pause').fire('click');assert.equal(computer.game.getState().status,'playing');
  const leftButton=document.querySelector('#computer-game-left'),fireButton=document.querySelector('#computer-game-fire'),beforeTouch=computer.game.getState();
  leftButton.fire('pointerdown',{pointerId:201});fireButton.fire('pointerdown',{pointerId:202});tick(20);
  leftButton.fire('pointerup',{pointerId:201});fireButton.fire('pointerup',{pointerId:202});
  assert(computer.game.getState().player.x<beforeTouch.player.x);assert(computer.game.getState().shotsFired>beforeTouch.shotsFired);
  const releasedGame=computer.game.getState();
  leftButton.fire('click',{detail:1});fireButton.fire('click',{detail:1});
  assert.equal(computer.game.getState().player.x,releasedGame.player.x,'The native click after pointerup adds no extra movement');
  tick(20);assert.equal(computer.game.getState().shotsFired,releasedGame.shotsFired,'The native click after pointerup adds no extra firing');
  fireButton.fire('pointerdown',{pointerId:203});tick(10);fireButton.fire('pointercancel',{pointerId:203});
  const cancelledShots=computer.game.getState().shotsFired;tick(20);assert.equal(computer.game.getState().shotsFired,cancelledShots);
  setHidden(true);const hiddenGame=computer.game.getState();tick(80);assert.deepEqual(computer.game.getState(),hiddenGame);
  setHidden(false);tick(5);assert.equal(computer.game.getState().status,'paused','Returning to the tab waits for Resume');
  document.querySelector('#computer-game-restart').fire('click');assert.equal(computer.game.getState().score,0);assert.equal(computer.game.getState().lives,3);
  key('Tab');assert.equal(document.activeElement,leftButton,'Tab stays within the computer activity');
  key('Escape');key('Escape',true,true);assert.equal(model.view,'walk','Holding Escape closes the game without changing the world view');
  key('Escape',false);assert.equal(model.computerArcade.active,false);assert.equal(model.view,'walk');
  assert.equal(document.activeElement,model.renderer.domElement);assert.deepEqual(model.pose,seatedPose);
  openComputer();key('KeyD');tick(4);document.querySelector('#computer-game-close').fire('click');
  const mouseExitPose={...model.pose};key('KeyD',true,true);tick(20);assert.deepEqual(model.pose,mouseExitPose,'Held game movement cannot restart world movement after a pointer exit');key('KeyD',false);
  openComputer();clickYear(1981);assert(!model.computerArcade.active);assert.equal(computer.game.getState().status,'paused');
  for(const role of ['child','baby']){
    openComputer();assert(model.setPerspective(role));assert(!model.computerArcade.active,'A role change leaves the computer safely');
    assert(!blocked(model.player.x,model.player.z));near(model.pose.y-surfaceHeight(model.pose.x,model.pose.z),model.profile.eyeHeight);
  }
  openComputer();clickYear(2026);assert(!model.computerArcade.active);assert(!computer.isAvailable());assert.equal(model.computerArcade.open(),false);
  clickYear(1987);model.setPerspective('parent');computer.setOn(false);assert.equal(computerMaterial.map,null);
  reachablePrompts.push('office-computer-power');
  assert(reachablePrompts.includes('family-tv-power')&&reachablePrompts.includes('office-computer-power'));

  const onyx=model.neighborhood.interactives.find(target=>target.id==='neighbor-onyx');assert(onyx);
  for(const year of [1981,1987,2026])for(const role of ['baby','child']){
    clickYear(year);model.setPerspective(role);model.chooseView('walk',[onyx.viewingPoint.x,onyx.viewingPoint.z]);tick(9);
    assert.equal(document.querySelector('#interact-label').textContent,'Check on Onyx');
    if(touchMode)document.querySelector('#interact').fire('click');else space();tick(1);
    assert.equal(document.querySelector('#interaction-message').textContent,'Onyx is sleeping.');assert(!document.querySelector('#interaction-message').hidden);
    model.setPerspective('parent');tick(9);assert.notEqual(document.querySelector('#interact-label').textContent,'Check on Onyx');
  }
  clickYear(1987);spawn();reachablePrompts.push(onyx.id);
  const racing=model.furnishings.interactives.find(target=>target.id==='child-racing-control');
  assert(racing&&racing.isAvailable(),'1987 racing controller is enabled');
  let racingPoint=null;
  for(let x=racing.x-racing.range;!racingPoint&&x<=racing.x+racing.range;x+=.20){
    for(let z=racing.z-racing.range;z<=racing.z+racing.range;z+=.20){
      if(Math.hypot(x-racing.x,z-racing.z)>racing.range||blocked(x,z))continue;
      model.chooseView('walk',[x,z]);
      if(!document.querySelector('#interact').disabled&&document.querySelector('#interact-label').textContent===racing.getPrompt()){racingPoint=[x,z];break;}
    }
  }
  assert(racingPoint,'Racing controller has a clear walking approach');
  const parkedRacers=racing.getState().carPositions;
  key('Space');key('Space',false);tick(20);
  assert.equal(racing.getState().running,true);assert.notDeepEqual(racing.getState().carPositions,parkedRacers,'Actual app RAF drives both toy cars');
  key('Space',true,true);key('Space',false);assert.equal(racing.getState().running,true,'Holding Space does not repeatedly toggle the cars');
  const beforeHidden=racing.getState().carPositions;setHidden(true);tick(20);assert.deepEqual(racing.getState().carPositions,beforeHidden,'Hidden page pauses toy animation');setHidden(false);
  document.querySelector('#interact').fire('click');tick(3);
  assert.equal(racing.getState().running,false,'The existing touch Interact button stops the toy cars');
  const stoppedRacers=racing.getState().carPositions;tick(20);assert.deepEqual(racing.getState().carPositions,stoppedRacers);
  document.querySelector('#interact').fire('click');assert.equal(racing.getState().running,true);
  clickYear(1981);tick(2);assert.equal(racing.isAvailable(),false);assert.equal(racing.getState().running,false);
  assert.notEqual(document.querySelector('#interact-label').textContent,racing.getPrompt(),'No unavailable racing prompt in 1981');
  clickYear(1987);model.chooseView('walk',racingPoint);tick(2);assert.equal(racing.getState().running,false);assert.equal(document.querySelector('#interact-label').textContent,'Start toy cars');
  const furnishingsSwitch=document.querySelector('#show-furnishings');furnishingsSwitch.onchange({target:{checked:false}});assert.equal(racing.isAvailable(),false);assert.equal(document.querySelector('#interact').disabled,true);furnishingsSwitch.onchange({target:{checked:true}});
  reachablePrompts.push(racing.id);
  model.chooseView('walk',[-1.58,-12.15]);assert.equal(document.querySelector('#interact').disabled,true,'Cannot operate the TV through the rear window');
  const hammock=model.backyard.items.find(item=>item.id==='backyard-hammock');
  model.chooseView('walk',[hammock.x,hammock.z+1.10]);key('ArrowUp');tick(80);key('ArrowUp',false);
  assert(model.player.z<hammock.z-1.05,'The real walking controller can cross the visible hammock without stopping');
  model.chooseView('front');tick(2);assert.equal(compassBearing.textContent,'000°','Front viewpoint looks north toward the house');
  assert.equal(document.querySelector('#hint').hidden,false,'Orbit controls still have their useful drag and zoom hint');
  model.chooseView('yard');tick(2);assert.equal(compassDirection.textContent,'S');
  assert(parseInt(compassBearing.textContent)>135&&parseInt(compassBearing.textContent)<225,'Backyard viewpoint looks south toward the house');
  assert(document.querySelector('#compass').getAttribute('aria-label').includes('south'),'Compass direction is accessible');

  // Exercise the clear central route past the seating and side tables with
  // the real walking controller and unchanged avatar radius in both years.
  for(const year of [1981,1987]){
    clickYear(year);model.chooseView('walk',[-.80,-8.15]);
    assert.equal(blocked(model.player.x,model.player.z),false);
    key('ArrowUp');tick(55);key('ArrowUp',false);
    assert(model.player.z<-9.65,`The open TV-room floor is walkable in ${year}`);
    near(model.player.x,-.80);
  }

  // Exercise the confirmed rear entrances through the actual view handlers,
  // key events, RAF movement and furnished collision set in both eras.
  const rearDoors=[['kitchenDoor','kitchen',[1,0,0]],['utilityDoor','utility',[0,0,-1]],['garageSideDoor','garage',[1,0,0]]];
  const doorCategories=['frontDoor','kitchenDoor','utilityDoor','garageSideDoor'].map(id=>{
    const group=model.house.group.getObjectByName('house-'+id);assert(group,`Actual house exposes ${id} visibility`);return group;
  });
  const closedDoorColliders=['closed front entrance','closed kitchen exterior door','closed utility exterior door','closed garageSide exterior door'].map(name=>{
    const collider=model.house.colliders.find(c=>c.name===name);assert(collider,`Missing ${name}`);return collider;
  });
  for(const year of [1981,1987]){
    clickYear(year);
    for(const view of ['front','rooms','yard','cutaway','walk']){
      model.chooseView(view,view==='walk'?[1.35,sidewalkZ]:undefined);tick(1);
      const open=['rooms','cutaway'].includes(view);
      for(const group of doorCategories.slice(1))assert.equal(visibleInScene(group),true,`${year}: ${group.name} follows actual ${view} visibility`);
      for(const collider of closedDoorColliders.slice(1))assert.equal(collider.enabled,!open,`${year}: ${collider.name} follows actual ${view} collision state`);
    }
    const entry=model.house.group.userData.frontDoor;
    const [leftDoor,rightDoor]=doorCategories[0].children;
    model.chooseView('walk',[entry.x,entry.z+3.2]);tick();
    assert(visibleInScene(leftDoor)&&visibleInScene(rightDoor));
    assert(closedDoorColliders[0].enabled,'Distant front door should start closed in walk mode');
    key('ArrowUp');tick(3);assert.equal(Math.abs(leftDoor.rotation.y),0);
    tick(10);assert(leftDoor.rotation.y>0&&leftDoor.rotation.y<Math.PI/2);
    near(leftDoor.rotation.y,-rightDoor.rotation.y);
    tick(45);near(leftDoor.rotation.y,Math.PI/2);
    tick(197);key('ArrowUp',false);tick(70);
    assert(model.player.z<entry.z-3.42,'Walked through the recessed front entrance into the hall');
    assert(closedDoorColliders[0].enabled,'Doors closed behind the walker');
    key('ArrowDown');tick(80);near(leftDoor.rotation.y,Math.PI/2);
    tick(185);key('ArrowDown',false);tick(70);
    assert(model.player.z>entry.z+3.42,'Walked back through both front leaves onto the porch');
    assert(closedDoorColliders[0].enabled,'Doors closed again on the way out');
    spawn();key('ShiftLeft');key('ArrowUp');tick(140);
    assert(closedDoorColliders[0].enabled,'The entry stays closed on the front path');
    tick(25);assert(leftDoor.rotation.y>0&&leftDoor.rotation.y<Math.PI/2);
    tick(68);key('ArrowUp',false);key('ShiftLeft',false);
    near(model.player.z,sidewalkZ-233*.016*3.5);
    assert(model.player.z<entry.z-.9,'The front leaves clear the boosted walker without a pause');
    const hall=model.floorPlan.entrance,closet=model.interior.closet;
    for(const [z,dx,room] of [[-4.17,-1,'living'],[-7.6,-1,'family'],[-7.65,1,'hall']]){
      model.chooseView('walk',[hall.axis,z]);faceDirection(dx,0);
      key('ArrowUp');tick(48);key('ArrowUp',false);
      assert(pointInPolygon(model.player.x,model.player.z,model.floorPlan.rooms.find(r=>r.id===room).polygon),year+' walk through '+room);
    }
    model.chooseView('walk',[hall.axis,hall.end+1]);
    key('ArrowUp');tick(42);key('ArrowUp',false);tick(8);
    near(closet.door.rotation.y,0);
    assert(model.player.z>hall.end+.21,'Closed hall closet blocks entry');
    assert.equal(document.querySelector('#interact-label').textContent,'Open closet');
    key('Space');key('Space',false);tick(36);
    near(closet.door.rotation.y,Math.PI/2);
    key('ArrowUp');tick(25);key('ArrowUp',false);tick(8);
    assert(model.player.z<hall.end-.32,'Can reach inside the hall closet');
    document.querySelector('#interact').fire('click');tick(38);
    near(closet.door.rotation.y,Math.PI/2);
    key('ArrowDown');tick(43);key('ArrowDown',false);tick(8);
    document.querySelector('#interact').fire('click');tick(36);
    near(closet.door.rotation.y,0);
    for(const [keyName,roomId,normal]of rearDoors){
      const door=model.house.group.userData[keyName];assert(door,`Missing ${keyName} metadata`);assert.deepEqual(door.normal,normal);
      const room=model.floorPlan.rooms.find(room=>room.id===roomId),start=[door.x+normal[0]*.78,door.z+normal[2]*.78];
      model.chooseView('walk',start);
      assert.equal(blocked(...start),false,`${year}: outside ${roomId} approach is blocked`);
      faceDirection(-normal[0],-normal[2]);
      key('ArrowUp');for(let frame=0;frame<54;frame++){tick();assert.equal(blocked(model.player.x,model.player.z),false,`${year}: full avatar overlaps a solid while entering ${roomId}`);}key('ArrowUp',false);
      const progress=(model.player.x-door.x)*normal[0]+(model.player.z-door.z)*normal[2];
      assert(progress<-.62,`${year}: real walking stops before crossing the ${roomId} threshold`);
      if(roomId==='garage'){
        const {x0,x1,z0,z1}=model.house.garage.innerBounds;
        assert(model.player.x>x0&&model.player.x<x1&&model.player.z>z0&&model.player.z<z1);
      }else assert(pointInPolygon(model.player.x,model.player.z,room.polygon),`${year}: ${keyName} enters a room other than ${roomId}`);
      key('ArrowDown');for(let frame=0;frame<54;frame++){tick();assert.equal(blocked(model.player.x,model.player.z),false,`${year}: full avatar overlaps a solid while leaving ${roomId}`);}key('ArrowDown',false);
      const outward=(model.player.x-door.x)*normal[0]+(model.player.z-door.z)*normal[2];
      assert(outward>.65,`${year}: real walking cannot leave through ${keyName}`);
    }
    const west=model.site.house.main.x0+model.site.house.wallInset,oldDoorZ=-13.35;
    model.chooseView('walk',[west-.65,oldDoorZ]);faceDirection(1,0);key('ArrowUp');tick(55);key('ArrowUp',false);
    assert(model.player.x<west-.20,`${year}: real walking still passes through the superseded west utility opening`);
    const window=model.house.group.userData.familyWindow;
    model.chooseView('walk',[window.x,window.z-.70]);faceDirection(0,1);key('ArrowUp');tick(55);key('ArrowUp',false);
    assert(model.player.z<window.z-.20,`${year}: the family-room window incorrectly admits the avatar`);
  }

  // The physical garage buttons use the same reachable interaction routing on
  // desktop and touch, while door animation follows the actual app RAF.
  const garage=model.house.garage,garageControls=garage.controls;
  assert.equal(garage.interactives.length,2,'Garage can be operated from both sides');
  const outsideButton=garage.interactives.find(target=>target.id==='garage-door-button-outside');
  const insideButton=garage.interactives.find(target=>target.id==='garage-door-button-inside');
  const garageSolids=[...garageControls.colliders];
  const shutterMaterial=[...screenMaterials].find(material=>material.name==='Front window era shutter paint');
  assert(shutterMaterial,'Actual app retains the era-controlled shutter material');
  const entranceMaterial=[...screenMaterials].find(material=>material.name==='Front entrance era leaf paint');
  const entranceCasing=[...screenMaterials].find(material=>material.name==='Front entrance fixed pale cream casing');
  assert(entranceMaterial&&entranceCasing,'Actual app retains separately controlled door leaves and fixed casing');
  for(const year of [1981,1987]){
    clickYear(year);assert.equal(model.house.getEra(),year);
    assert.equal(shutterMaterial.color.getHex(),year===1981?0x293e40:0xf1eee5,'Year button changes the live shutter paint');
    assert.equal(entranceMaterial.color.getHex(),year===1981?0x414654:0xf1eee5,'Year button changes the live entrance leaves');
    assert.equal(entranceCasing.color.getHex(),0xe9e3d2,'Door frame remains pale in both years');
    garageControls.setOpen(true,{immediate:true});
    model.chooseView('walk',[outsideButton.x,garage.frontZ+.85]);tick(10);
    assert.equal(document.querySelector('#interact-label').textContent,'Close garage doors','Outside button is reachable');
    key('Space');key('Space',false);tick(185);
    assert.equal(garageControls.getState().closed,true,'Space closes the animated garage doors');
    assert(garageSolids.every(c=>c.enabled),'Closed doors have live colliders');
    const bay=garage.doorways[0];
    model.chooseView('walk',[bay.centerX,garage.frontZ+.80]);key('ArrowUp');tick(55);key('ArrowUp',false);
    assert(model.player.z>garage.frontZ+.20,'Walking cannot pass through a closed garage door');
    model.chooseView('front');tick(2);assert.equal(garageControls.getState().closed,true,'Changing the view does not reset the garage doors');
    model.chooseView('walk',[outsideButton.x,garage.frontZ+.85]);tick(10);
    assert.equal(document.querySelector('#interact-label').textContent,'Open garage doors');
    document.querySelector('#interact').fire('click');tick(185);
    assert.equal(garageControls.isOpen(),true,'The touch Interact button opens the animated garage doors');
    assert(garageSolids.every(c=>!c.enabled),'Raised doors remove their doorway barriers');
    model.chooseView('walk',[bay.centerX,garage.frontZ+.80]);key('ArrowUp');tick(55);key('ArrowUp',false);
    assert(model.player.z<garage.frontZ-.60,'Walking enters the open garage bay');
    model.chooseView('walk',[insideButton.x,garage.frontZ-.85]);tick(10);
    assert.equal(document.querySelector('#interact-label').textContent,'Close garage doors','Inside button remains reachable');
    garageSolids.forEach((collider,index)=>assert.equal(garageControls.colliders[index],collider));
  }
  const bay=garage.doorways[0],beforeObstructions=garageControls.getState().obstructionCount;
  model.chooseView('walk',[bay.centerX,garage.frontZ+.15]);
  garageControls.setOpen(false);tick(5);
  assert(garageControls.getState().targetOpen,'A visitor in the doorway reverses a closing door');
  assert(garageControls.getState().obstructionCount>beforeObstructions);
  assert(!blocked(model.player.x,model.player.z),'Door obstruction reversal keeps the visitor clear');
  model.chooseView('walk',[outsideButton.x,garage.frontZ+.85]);
  garageControls.setOpen(false);tick(25);
  const pausedGarage=garageControls.getState().openness;
  setHidden(true);tick(30);assert.equal(garageControls.getState().openness,pausedGarage,'Hidden page pauses garage motion');setHidden(false);
  garageControls.setOpen(true,{immediate:true});
  reachablePrompts.push(outsideButton.id,insideButton.id);

  // The walking lens responds to actual view transitions and viewport changes.
  // These are camera/projection checks, not a claim of live-browser rendering.
  const horizontalFov=()=>2*Math.atan(Math.tan(model.camera.fov*Math.PI/360)*model.camera.aspect)*180/Math.PI;
  model.chooseView('walk',[1.35,-2.5]);tick(2);
  near(model.camera.position.y-surfaceHeight(1.35,-2.5),model.profile.eyeHeight);
  near(model.camera.fov,60);
  const roomPose=model.camera.position.clone();
  resize(390,844);
  assert(model.camera.fov>=80&&model.camera.fov<=82,'Portrait walking view widens within the distortion cap');
  assert(horizontalFov()>43,'Portrait walking view retains useful horizontal context');
  assert(model.camera.position.equals(roomPose),'Changing the viewport does not resize or move the room/visitor');
  resize(2560,720);
  near(horizontalFov(),96);
  model.chooseView('front');tick(2);near(model.camera.fov,47);
  model.chooseView('cutaway');tick(2);near(model.camera.fov,47);
  resize(1280,800);spawn();tick(2);near(model.camera.fov,60);
  approachCar('mustang');key('Space');key('Space',false);tick(2);
  assert(model.driving.active);near(model.camera.fov,47);
  key('Space');key('Space',false);tick(2);
  assert.equal(model.driving.active,null);near(model.camera.fov,60);
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),model.profile.eyeHeight);

  // Exercise the new perspectives through the actual buttons, input handlers,
  // scene controllers and RAF. Heights are relative to the current floor.
  const selectPerspective=role=>{
    perspectives.find(button=>button.dataset.perspective===role).fire('click');tick(2);
    assert.equal(model.perspective,role);assert.equal(document.body.dataset.perspective,role);
    assertChildDetails();
    assert.equal(document.activeElement,model.renderer.domElement,'Role buttons return keyboard control to the scene');
    for(const button of perspectives)assert.equal(button.getAttribute('aria-pressed'),String(button.dataset.perspective===role));
  };
  const roleProfiles={baby:{height:.3048,speed:.35},child:{height:1.016,speed:1.25},parent:{height:1.397,speed:1.75}};
  for(const year of [1981,1987,2026])for(const [role,{height,speed}]of Object.entries(roleProfiles)){
    spawn();clickYear(year);selectPerspective(role);
    near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
    assert.equal(model.profile.canDriveCars,role==='parent');assert.equal(model.profile.canPlay,role!=='parent');
    const walkStart=player();key('ArrowUp');tick(30);key('ArrowUp',false);
    near(walkStart.z-model.player.z,speed*.016*30);
    if(role==='baby'){
      spawn();key('ShiftLeft');key('ArrowUp');tick(30);key('ArrowUp',false);key('ShiftLeft',false);
      near(sidewalkZ-model.player.z,speed*.016*30);
      assert(!document.querySelector('#walk-location').classList.contains('boosting'));
    }
  }
  for(const [role,{height}]of Object.entries(roleProfiles)){
    spawn();selectPerspective(role);
    for(const year of [1981,1987,2026,1987]){
      clickYear(year);assertChildDetails();near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),height);
      assert.equal(model.perspective,role,'An era switch keeps the selected role');
    }
    for(const view of ['aerial','front','walk']){model.chooseView(view);tick(2);assertChildDetails();}
  }
  // Public controls keep role-dependent meshes synchronized even with a silent option.
  spawn();selectPerspective('child');
  assert(model.setPerspective('parent',{notify:false}));assertChildDetails();
  clickYear(1981);
  for(const role of ['baby','child']){
    selectPerspective('parent');approachCar('duster');selectPerspective(role);
    assert.equal(model.driving.nearestVehicle(model.pose),null);space();tick(2);assert.equal(model.driving.active,null,role+' cannot enter a car');
    selectPerspective('parent');space();tick(2);assert(model.driving.active,'Parent can enter the same car');
    selectPerspective(role);assert.equal(model.driving.active,null,'Changing role safely leaves the parent car');
    assert(!blocked(model.player.x,model.player.z));
    near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),roleProfiles[role].height);
  }

  clickYear(1987);selectPerspective('child');
  const approachCycle=kind=>{
    const cycle=model.cycles.cycles.find(item=>item.kind===kind),b=cycle.bounds;
    const candidates=[[b.min.x-.36,(b.min.z+b.max.z)/2],[b.max.x+.36,(b.min.z+b.max.z)/2],[(b.min.x+b.max.x)/2,b.min.z-.36],[(b.min.x+b.max.x)/2,b.max.z+.36]];
    for(const point of candidates){
      if(blocked(...point))continue;
      model.chooseView('walk',point);tick(2);
      if(model.cycles.nearestCycle(model.pose)===cycle){assert.equal(document.querySelector('#interact-label').textContent,'Ride the '+kind);return cycle;}
    }
    assert.fail('No grounded clear approach to '+kind);
  };
  const bicycle=approachCycle('bicycle');space();tick(3);assert.equal(model.cycles.active?.cycle,bicycle);
  assert(model.camera.position.distanceTo(bicycle.group.position)<1.8,'The cycle camera sits with the rider rather than behind the bicycle');
  const parkedBike=bicycle.group.position.clone(),wheelAngle=bicycle.wheels[0].angle;
  key('ArrowUp');tick(40);key('ArrowUp',false);
  assert(bicycle.group.position.distanceTo(parkedBike)>.05,'The original bicycle moves under keyboard control');assert.notEqual(bicycle.wheels[0].angle,wheelAngle);
  const movingBike=bicycle.group.position.clone();setHidden(true);tick(25);assert(bicycle.group.position.equals(movingBike));setHidden(false);
  model.chooseView('aerial');tick(10);assert(bicycle.group.position.equals(movingBike));model.chooseView('walk');
  document.querySelector('#interact').fire('click');tick(3);assert.equal(model.cycles.active,null);assert(!blocked(model.player.x,model.player.z));
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.016);
  approachCycle('bicycle');space();tick(2);assert.equal(model.cycles.active?.cycle,bicycle);
  selectPerspective('baby');assert.equal(model.cycles.active,null);assert(!blocked(model.player.x,model.player.z));
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),.3048);
  assert.equal(model.cycles.nearestCycle(model.pose),null,'Baby cannot remount the bicycle');
  selectPerspective('child');

  const clinkyRamp=model.neighborhood.ramps.find(item=>item.id==='clinky-bicycle-ramp');
  assert(clinkyRamp?.isAvailable(1987),'The actual neighborhood exposes Clinky’s later-era ramp to cycling');
  const restoredBikePose={x:bicycle.group.position.x,y:bicycle.group.position.y,z:bicycle.group.position.z,yaw:bicycle.group.rotation.y,pitch:0};
  bicycle.updatePose({x:clinkyRamp.x+3.8,y:surfaceHeight(clinkyRamp.x+3.8,clinkyRamp.z),z:clinkyRamp.z,yaw:Math.PI/2,pitch:0});
  approachCycle('bicycle');if(touchMode)document.querySelector('#interact').fire('click');else space();tick(2);
  assert.equal(model.cycles.active?.cycle,bicycle);
  let sawRampSlope=false,sawBicycleAirborne=false;
  key('ArrowUp');
  for(let frame=0;frame<480&&model.cycles.active.landingCount===0;frame++){
    tick(1);sawRampSlope ||= bicycle.group.rotation.x>.12;sawBicycleAirborne ||= model.cycles.active.phase==='airborne';
  }
  key('ArrowUp',false);
  assert(sawRampSlope&&sawBicycleAirborne,'The actual app raises the wheels onto the slope and launches at its lip');
  assert.equal(model.cycles.active.jumpCount,1);assert.equal(model.cycles.active.landingCount,1);
  assert(bicycle.group.position.x<clinkyRamp.x-clinkyRamp.length/2,'The westward jump lands beyond the wooden lip');
  if(touchMode)document.querySelector('#interact').fire('click');else space();tick(2);
  assert.equal(model.cycles.active,null);assert(!blocked(model.player.x,model.player.z));
  bicycle.updatePose(restoredBikePose);

  approachCycle('bicycle');document.querySelector('#interact').fire('click');tick(3);assert(model.cycles.active);
  clickYear(1981);tick(3);assert.equal(model.cycles.active,null);assert.equal(bicycle.isAvailable(1981),false);
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.016);
  selectPerspective('baby');
  for(const year of [1981,1987]){
    clickYear(year);near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),.3048);
    const tricycle=approachCycle('tricycle');document.querySelector('#interact').fire('click');tick(3);assert.equal(model.cycles.active?.cycle,tricycle);
    key('ShiftLeft');key('ArrowUp');tick(70);key('ArrowUp',false);key('ShiftLeft',false);assert(model.cycles.active.speed<=.42,'Baby tricycle speed remains slow in either era');
    selectPerspective('parent');assert.equal(model.cycles.active,null);assert(!blocked(model.player.x,model.player.z));
    assert.equal(model.cycles.nearestCycle(model.pose),null,'Parent cannot remount the tricycle');selectPerspective('baby');
  }

  clickYear(1987);selectPerspective('parent');
  const fort=model.backyard.play.fort,fortCos=Math.cos(fort.yaw),fortSin=Math.sin(fort.yaw),[lx,,lz]=fort.ladder.ground;
  const ladderPoint=[fort.x+lx*fortCos+lz*fortSin,fort.z-lx*fortSin+lz*fortCos];
  model.chooseView('walk',ladderPoint);tick(9);assert(!/ladder|swing|glider/i.test(document.querySelector('#interact-label').textContent));
  selectPerspective('child');assert.equal(document.querySelector('#interact-label').textContent,'Climb the fort ladder');
  space();tick(205);assert.equal(model.play.active?.kind,'fort');
  near(model.camera.position.y,fort.deckY+1.016);
  const deckPosition=model.camera.position.clone();tick(80);assert.equal(model.play.active?.kind,'fort');assert(model.camera.position.equals(deckPosition),'Climbing waits for a separate decision at the top');
  setHidden(true);const playClock=model.play.getState().time;tick(25);near(model.play.getState().time,playClock);setHidden(false);
  key('ArrowUp');tick(65);key('ArrowUp',false);tick(9);assert.equal(document.querySelector('#interact-label').textContent,'Slide down the blue slide');
  document.querySelector('#interact').fire('click');tick(185);assert.equal(model.play.active,null);
  assert(!blocked(model.player.x,model.player.z));near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.016);
  model.chooseView('walk',ladderPoint);space();tick(40);assert.equal(model.play.active?.kind,'climbing');
  selectPerspective('parent');assert.equal(model.play.active,null);assert(!blocked(model.player.x,model.player.z));
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.397);
  selectPerspective('child');model.chooseView('walk',ladderPoint);space();tick(205);assert.equal(model.play.active?.kind,'fort');
  clickYear(1981);tick(3);assert.equal(model.play.active,null);assert(!blocked(model.player.x,model.player.z));
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.016);
  selectPerspective('baby');model.chooseView('walk',ladderPoint);tick(9);
  assert.notEqual(document.querySelector('#interact-label').textContent,'Climb the fort ladder','Baby cannot climb the fort');

  model.chooseView('walk',[2.7514688036,-19.6466980176]);
  tick(9);assert.match(document.querySelector('#interact-label').textContent,/Swing on wooden toddler/);
  space();tick(90);assert.equal(model.play.active?.id,'playset-toddler');
  const swingPose=model.camera.position.clone();tick(25);assert(!model.camera.position.equals(swingPose),'The first-person baby moves with the toddler swing');
  selectPerspective('parent');assert.equal(model.play.active,null);assert(!blocked(model.player.x,model.player.z));
  near(model.camera.position.y-surfaceHeight(model.player.x,model.player.z),1.397);

  assert.equal(tvProbe.updateTimes.at(-1),clock,'The slideshow stays wired to the app RAF through all view transitions');
  const checks=[
    'default Walk startup, explicit aerial link, simplified HUD and live location title',
    'year-only button text and switch announcement, with blue sky and haze in every direction',
    '1987 default and real year-button handlers with exclusive aria/header/drawing states and canvas focus',
    'Baby and Child see red glass, Jeep turret and sleeping western-neighbor Labrador; Parent remains distinct across eras and views',
    'Onyx offers his sleeping message to nearby Baby and Child across both remembered years and the future',
    'playable blue-and-white Space Invaders shares the physical CRT canvas, captures keyboard/touch input, pauses safely and exits on role/year changes',
    'child-only Time Machine driving and steering, separate travel control, camera lowering, hidden-tab pause and cancellation before discovery',
    '2026 stays locked until arrival, persists its unlock and retains each selected role and height',
    'future furniture, garage contents, cycles and historical cars are invisible and non-colliding while only backyard vegetation remains',
    'full neighborhood color in2026, original oak anchor, mature vegetation and reversible childhood restoration',
    'the absent future television remains paused through tab visibility changes',
    'crib, bed, lamps, wardrobe, comics, horse, pram, and bicycle era visibility/colliders',
    'year switching preserves camera/view, TV timer/live material, and clear vehicle poses',
    '1981 Duster and 1987 Mustang visibility, safe exits before era replacement, and cleared keyboard/touch movement',
    'new bed, pram, family crib and green chair recover an overlapping visitor into clear space',
    'new bicycle recovers an overlapping parked Jeep without moving other cars',
    'grass/road and family-car color exceptions, world-masked paving, and grayscale neighboring trees',
    'TV on and computer off at startup',
    'racing set reachable with Space and touch, real car movement, repeat protection, hidden-page pause and 1981 suppression',
    '57-photo slideshow on the TV screen only',
    'slideshow updates from the actual app RAF',
    'hidden-page pause and visible-page resume respect TV power',
    'year switching preserves an off TV and its paused slideshow',
    'turn rather than strafe','forward heading','tap then hold 2x',
    'Space enter and safe exit','no repeated Space activation','car acceleration and right steering',
    'pause/resume across views','Shift speed shortcut without a speed button',
    'touch cancellation','touch tap then hold speed and release','room navigation releases paused car',
    'bedroom wall cutaway visibility respects active-year props and restores walking walls',
    'reachable TV and computer Space prompts with independent power','window blocks interaction','walk through the hammock',
    'Galleria compass across walking, driving, plans and orbit views',
    'three exact role heights across all nine role/era combinations, responsive walking lens and unchanged orbit/driving lens',
    'plain Baby/Child/Parent button labels, canvas focus, fixed walking speeds and Baby crawling without boost in every era',
    'parent-only cars and safe role switching from a car to Baby or Child',
    'Space/touch riding of the actual bicycle and tricycle, moving wheels, hidden/view pause and safe dismounts',
    'the actual bicycle climbs Clinky’s wooden ramp, jumps from its lip and lands through the application animation loop',
    'era changes dismount the child before hiding the bicycle; Baby cannot ride bicycles and rides tricycles slowly in both historical years',
    'Space climbs the real rear ladder and waits on the platform for a separate slide decision',
    'touch starts the blue slide and returns the child to clear ground at the correct eye height',
    'Parent or year changes from the ladder, fort or toddler swing return to safe ground',
    'both eras allow actual walking through the TV-room central floor beside all three chairs and tables',
    'both eras walk through the real kitchen and relocated utility doors with full avatar collision',
    'the paired front doors open from either side, close after passage and clear a boosted approach from the street',
    'the three cased hall passages enter the correct rooms and the closet can be opened and closed from the hall',
    'child, office and upper closets have operating doors in both years, with clear walking passages and accessible closet detail links',
    'rear exterior doors and colliders follow Walk, orbit and cutaway transitions',
    'the old west utility opening and family-room window remain impassable in both eras',
    'live exterior shutter and double-door paint follow both corrected era buttons',
    'garage wall controls operate with Space and touch and retain state across views',
    'closed garage doors block walking and raised doors allow entry in both eras',
    'garage motion pauses with a hidden page and reverses for a visitor in the opening',
  ];
  console.log(JSON.stringify({passed:true,pointer:touchMode?'coarse':'fine',scope:'Actual app event/state integration with mocked DOM/renderer and fixture slideshow image I/O, not a WebGL or browser-layout test',checks,reachablePrompts,recoveredWalkers,recoveredCar:'jeep'},null,2));
  }
}finally{
  tvProbe.controller?.dispose();delete globalThis.__tvAppProbe;
  await fs.rm(temp,{recursive:true,force:true});
}
