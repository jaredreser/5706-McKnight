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
    this.classList={add:s=>values.add(s),remove:s=>values.delete(s),toggle:(s,on)=>on?values.add(s):values.delete(s)};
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
elements.set('#scale-bar div',new ElementMock('div'));
globalThis.Element=ElementMock;
globalThis.document={
  activeElement:null,body:new ElementMock('body'),documentElement:new ElementMock('html'),hidden:false,events:{},
  createElement:tag=>tag==='canvas'?new CanvasMock():new ElementMock(tag),
  querySelector:selector=>elements.get(selector),querySelectorAll:selector=>selector==='[data-view]'?views:[],
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);},
};
globalThis.window=globalThis;window.events={};
window.addEventListener=(type,fn)=>(window.events[type]??=[]).push(fn);
const touchMode=process.argv.includes('--touch');
globalThis.matchMedia=()=>({matches:!touchMode});
globalThis.innerWidth=1280;globalThis.innerHeight=800;globalThis.devicePixelRatio=1;
globalThis.location={href:'http://localhost/?view=walk'};
globalThis.requestAnimationFrame=fn=>frameQueue.push(fn);
const fixturePhoto=canvasModule.createCanvas(80,50),fixtureContext=fixturePhoto.getContext('2d');
fixtureContext.fillStyle='#8f7054';fixtureContext.fillRect(0,0,80,50);
const tvProbe={controller:null,updateTimes:[],loadImage:async()=>fixturePhoto,createCanvas:(width,height)=>canvasModule.createCanvas(width,height)};
globalThis.__tvAppProbe=tvProbe;

const temp=await fs.mkdtemp(path.join(os.tmpdir(),'mcknight-dom-'));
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
      constructor(){this.domElement=document.createElement('canvas');this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8};this.info={render:{calls:0,triangles:0},memory:{textures:0,geometries:0}};}
      setSize(w,h){this.domElement.width=w;this.domElement.height=h;}
      setPixelRatio(){}render(){this.info.render.calls++;}
    }
    class MockPMREM{fromEquirectangular(){return{texture:new RealTHREE.Texture()};}dispose(){}}
    const THREE={...RealTHREE,WebGLRenderer:MockRenderer,PMREMGenerator:MockPMREM};
  `);
  app=app.replaceAll(/from '\.\/([^']+)'/g,(_,name)=>`from ${JSON.stringify(pathToFileURL(path.join(dist,'js',name)).href)}`);
  const entry=path.join(temp,'app-mocked.mjs');await fs.writeFile(entry,app);await import(pathToFileURL(entry).href);
  const model=window.mcknight;
  assert(model&&model.view==='walk','Actual app initializes in Walk');
  assert(tvProbe.controller&&model.tvSlideshow,'The app creates and exposes its real slideshow controller');
  assert.equal(await tvProbe.controller.ready,true,'The actual app supplies a nonempty photo catalog');
  for(let i=0;i<16;i++)await Promise.resolve();
  assert.equal(model.tvSlideshow.getState().total,28,'All 28 photos reach the actual app controller');
  assert.equal(model.furnishings.interactives.length,2,'TV and computer retain their independent power interactions');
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
  const spawn=()=>model.chooseView('walk',[1.35,8.8]);

  const firstUpdateCount=tvProbe.updateTimes.length;
  tick(2);const start=player();
  assert.equal(tvProbe.updateTimes.length,firstUpdateCount+2,'Every actual app frame updates the slideshow');
  assert.equal(tvProbe.updateTimes.at(-1),clock,'The RAF clock reaches the slideshow unchanged');
  near(model.tvSlideshow.getState().elapsedMs,32);
  assert.equal(document.querySelector('#boost'),undefined,'Removed speed button has no remaining DOM or event dependency');
  assert.equal(document.querySelector('#hint').hidden,true,'Walking does not show the arrow-key tutorial');
  assert.equal(document.querySelector('#joystick').hidden,!touchMode,'The plain movement pad remains available on touch screens only');
  assert.equal(document.querySelector('#location-name').textContent,'House and yard','The larger location plaque updates from actual player position');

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

  spawn();key('ArrowUp');tick(20);key('ArrowUp',false);const normalDistance=8.8-model.player.z;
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
  key('ArrowUp');key('ArrowRight');tick(45);key('ArrowRight',false);key('ArrowUp',false);
  assert(model.driving.active.speed>0&&car.group.rotation.y<startYaw,'Car accelerates and steers right');
  model.chooseView('aerial');assert.equal(model.driving.active.speed,0,'Changing view parks motion');
  model.chooseView('walk');tick(2);assert.equal(model.driving.active.vehicle.id,'mustang');assert.equal(document.body.dataset.mode,'drive');
  key('Space');key('Space',false);tick(2);assert.equal(model.driving.active,null,'Space exits the car');

  // Removing the speed button must leave the keyboard boost shortcuts usable.
  spawn();key('ShiftLeft');key('ArrowUp');tick(20);
  near(8.8-model.player.z,normalDistance*2);
  key('ArrowUp',false);key('ShiftLeft',false);
  const afterBoost=player();key('ArrowUp');tick(20);key('ArrowUp',false);near(afterBoost.z-model.player.z,normalDistance);

  spawn();const joystick=document.querySelector('#joystick'),rect=joystick.getBoundingClientRect();
  joystick.fire('pointerdown',{pointerId:7,clientX:rect.left+rect.width/2,clientY:rect.top+10});tick(20);
  near(8.8-model.player.z,normalDistance);joystick.fire('pointercancel',{pointerId:7});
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

  // Exercise the app's view transition against the actual batched meshes. A
  // hidden ancestor also counts, so hiding the whole bedroom cannot pass.
  const bedroom=model.furnishings.group.children.find(group=>group.userData.bedHeadDirection==='south');
  assert(bedroom,'The photographed bedroom is present in the live scene');
  const bedroomMeshes=[];bedroom.traverse(object=>{if(object.isMesh)bedroomMeshes.push(object);});
  const wallFinish=bedroomMeshes.filter(mesh=>mesh.material.name==='child pale blue photo wall finish');
  const bedroomProps=bedroomMeshes.filter(mesh=>!wallFinish.includes(mesh));
  assert(wallFinish.length&&bedroomProps.length,'The bedroom contains wall finishes and independent prop geometry');
  const visibleInScene=mesh=>{for(let object=mesh;object;object=object.parent)if(!object.visible)return false;return true;};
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

  const {surfaceHeight}=await import(pathToFileURL(path.join(dist,'js/site.js')).href);
  assert.equal(model.photoProps.items.length,3,'Photo-based bike, horse and pram are integrated into the actual app');
  const solid=[...model.house.colliders,...model.interior.colliders,...model.vehicles.colliders,...model.furnishings.colliders,...model.backyard.colliders,...model.photoProps.colliders];
  const blocked=(x,z)=>{
    const floor=surfaceHeight(x,z);
    return solid.some(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+1.85&&x>c.minX-.22&&x<c.maxX+.22&&z>c.minZ-.22&&z<c.maxZ+.22);
  };
  const reachablePrompts=[];
  for(const target of model.furnishings.interactives||[]){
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
  assert(reachablePrompts.includes('family-tv-power')&&reachablePrompts.includes('office-computer-power'));
  model.chooseView('walk',[-1.58,-12.15]);assert.equal(document.querySelector('#interact').disabled,true,'Cannot operate the TV through the rear window');
  const hammock=model.backyard.items.find(item=>item.id==='backyard-hammock');
  model.chooseView('walk',[hammock.x,hammock.z+1.10]);key('ArrowUp');tick(80);key('ArrowUp',false);
  assert(model.player.z<hammock.z-1.05,'The real walking controller can cross the visible hammock without stopping');
  model.chooseView('front');tick(2);assert.equal(compassBearing.textContent,'000°','Front viewpoint looks north toward the house');
  assert.equal(document.querySelector('#hint').hidden,false,'Orbit controls still have their useful drag and zoom hint');
  model.chooseView('yard');tick(2);assert.equal(compassDirection.textContent,'S');
  assert(parseInt(compassBearing.textContent)>135&&parseInt(compassBearing.textContent)<225,'Backyard viewpoint looks south toward the house');
  assert(document.querySelector('#compass').getAttribute('aria-label').includes('south'),'Compass direction is accessible');

  assert.equal(tvProbe.updateTimes.at(-1),clock,'The slideshow stays wired to the app RAF through all view transitions');
  console.log(JSON.stringify({passed:true,pointer:touchMode?'coarse':'fine',scope:'Actual app event/state integration with mocked DOM/renderer and fixture slideshow image I/O, not a WebGL or browser-layout test',checks:['startup with simplified HUD and live location title','TV on and computer off at startup','28-photo slideshow on the TV screen only','slideshow updates from the actual app RAF','hidden-page pause and visible-page resume respect TV power','turn rather than strafe','forward heading','tap then hold 2x','Space enter and safe exit','no repeated Space activation','car acceleration and right steering','pause/resume across views','Shift speed shortcut without a speed button','touch cancellation','touch tap then hold speed and release','room navigation releases paused car','bedroom wall cutaway visibility and walking restoration','reachable TV and computer Space prompts with independent power','window blocks interaction','walk through the hammock','Galleria compass across walking, driving, plans and orbit views'],reachablePrompts},null,2));
}finally{
  tvProbe.controller?.dispose();delete globalThis.__tvAppProbe;
  await fs.rm(temp,{recursive:true,force:true});
}
