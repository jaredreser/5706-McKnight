/**
 * Focused record-browser integration checks using the actual app, UI, data,
 * Three.js geometry, collision volumes and animation/input handlers.
 *
 * WebGLRenderer/PMREM and ordinary scene photo I/O are fixtures. A small DOM
 * implements the APIs used by the real UI, including event propagation and
 * focus. Native dialog, browser layout, browser key defaults and GPU rendering
 * are not tested. Actual packaged album images are separately decoded.
 *
 * Default: coarse-pointer HUD, also exercising real keyboard handlers.
 * Optional --desktop changes only matchMedia to a fine-pointer environment.
 * Run: node scripts/verify_record_collection.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dist=path.join(root,'dist'),require=createRequire(import.meta.url);
let canvasModule;
try{canvasModule=require('@napi-rs/canvas');}
catch{canvasModule=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
const {recordAlbums}=await import(pathToFileURL(path.join(dist,'js/record-collection-data.js')).href);
const {surfaceHeight}=await import(pathToFileURL(path.join(dist,'js/site.js')).href);
const albumCount=19,trackTotal=230;
assert.equal(recordAlbums[0].id,'hall-and-oates-rock-n-soul-part-1');
assert.equal(recordAlbums.length,albumCount,'All nineteen supplied selections are present');
assert.equal(new Set(recordAlbums.map(a=>a.id)).size,albumCount,'Album IDs are unique');
assert.equal(recordAlbums.reduce((n,a)=>n+a.trackGroups.reduce((s,g)=>s+g.tracks.length,0),0),trackTotal,'The verified editions contain 230 tracks');
const verified=[
  ['Wild Things Run Fast',1982,[5,6]],['American Beauty',1970,[5,5]],
  ['Boston',1976,[3,5]],['The Wall',1979,[6,7,6,7]],
  ['The Dark Side of the Moon',1973,[5,5]],
  ['Silk Degrees',1976,[5,5]],['Always in My Heart',1964,[6,6]],
  ['Led Zeppelin IV',1971,[4,4]],['Yessongs',1973,[3,2,3,2,1,2]],
  ['The Best of Carly Simon',1975,[5,5]],['There Is Only One Roy Orbison',1965,[6,6]],
  ['Buddy Holly',1958,[6,6]],['Best of the Beach Boys',1966,[6,6]],
  ['Glass Houses',1980,[5,5]],['Rock ’n Soul Part 1 (Greatest Hits)',1983,[7,5]],
];
for(const [title,year,counts]of verified){
  const album=recordAlbums.find(a=>a.title===title);assert(album,title+' is present');
  assert.equal(album.year,year,title+' has its verified original year');
  assert.deepEqual(album.trackGroups.map(g=>g.tracks.length),counts,title+' retains original LP sides');
}
const wall=recordAlbums.find(a=>a.title==='The Wall');
assert.equal(wall.trackGroups[3].tracks[5],'The Trial','The unnumbered official-page track is not omitted');
assert.equal(wall.trackGroups[3].tracks[6],'Outside the Wall');
const yessongs=recordAlbums.find(a=>a.title==='Yessongs');
assert.equal(yessongs.trackGroups[1].tracks[1],'And You and I','The original sleeve corrects the omission on the current band page');
assert.equal(yessongs.trackGroups[2].tracks[0],'Mood for a Day','The original second LP begins with Mood for a Day');
assert.match(recordAlbums.find(a=>a.artist==='Buddy Holly').editionNote,/2015.*1958/,'The later pictured sleeve is distinguished from the original program year');
const coverChecks=await Promise.all(recordAlbums.map(async album=>{
  assert(album.artist&&album.title&&album.year,'Every selection has visible identity and year');
  assert(album.trackGroups.length&&album.trackGroups.every(g=>g.label&&g.tracks.length&&g.tracks.every(t=>typeof t==='string'&&t.trim())),'Every group has named tracks');
  assert(album.sources?.length&&album.sources.every(s=>/^https?:\/\//.test(s.url)),'Edition sources are linked');
  const url=new URL(album.cover,pathToFileURL(path.join(dist,'index.html')));
  assert.equal(url.protocol,'file:','Covers are packaged for deployment');
  const filename=fileURLToPath(url);assert(filename.startsWith(dist+path.sep));
  const source=await fs.readFile(filename),image=await canvasModule.loadImage(source);
  assert(image.width>100&&image.height>100,album.title+' cover decodes at useful size');
  return {id:album.id,width:image.width,height:image.height,bytes:source.length};
}));

let clock=1000;
const frameQueue=[];
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true});

// This deliberately implements only the DOM surface used by app/UI handlers.
class ElementMock{
  constructor(tag='div',id=''){
    this.tagName=tag.toUpperCase();this.id=id;this.dataset={};this.hidden=false;
    this.style={};this.children=[];this.attributes={};this.events={};this.disabled=false;
    this.className='';this._text='';this.scrollTop=0;this.clientHeight=480;this.scrollHeight=1500;
    const values=()=>new Set(this.className.split(/\s+/).filter(Boolean));
    this.classList={
      add:(...names)=>{const set=values();for(const name of names)set.add(name);this.className=[...set].join(' ');},
      remove:(...names)=>{const set=values();for(const name of names)set.delete(name);this.className=[...set].join(' ');},
      contains:name=>values().has(name),
      toggle:(name,on)=>{const set=values();const next=on??!set.has(name);if(next)set.add(name);else set.delete(name);this.className=[...set].join(' ');return next;},
    };
  }
  get parentElement(){return this.parentNode;}
  get isConnected(){let node=this;while(node){if(node===document.body||node===document.documentElement)return true;node=node.parentNode;}return false;}
  get tabIndex(){if(this._tabIndex!==undefined)return this._tabIndex;return ['BUTTON','INPUT','SELECT','TEXTAREA','SUMMARY'].includes(this.tagName)||(this.tagName==='A'&&this.href)?0:-1;}
  set tabIndex(value){this._tabIndex=Number(value);this.attributes.tabindex=String(value);}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  set textContent(value){this._text=String(value??'');for(const child of this.children)child.parentNode=null;this.children=[];}
  set innerHTML(value){this.textContent=String(value).replace(/<[^>]+>/g,'');}
  get innerHTML(){return this.textContent;}
  get open(){return this._open??Object.hasOwn(this.attributes,'open');}
  set open(value){this._open=Boolean(value);}
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
  setAttribute(key,value){
    this.attributes[key]=String(value);
    if(key==='id')this.id=String(value);else if(key==='class')this.className=String(value);
    else if(key==='tabindex')this._tabIndex=Number(value);
    else if(key.startsWith('data-'))this.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);
  }
  getAttribute(key){if(key==='id')return this.id||null;if(key==='class')return this.className||null;if(key==='href')return this.href??this.attributes.href??null;return this.attributes[key]??null;}
  hasAttribute(key){return this.getAttribute(key)!==null;}
  removeAttribute(key){delete this.attributes[key];if(key==='open')this._open=false;}
  append(...children){for(const child of children){if(child.parentNode)child.remove();this.children.push(child);child.parentNode=this;}}
  appendChild(child){this.append(child);return child;}
  prepend(...children){for(const child of children.slice().reverse()){if(child.parentNode)child.remove();this.children.unshift(child);child.parentNode=this;}}
  replaceChildren(...children){this.textContent='';this.append(...children);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}
  contains(other){for(let node=other;node;node=node.parentNode)if(node===this)return true;return false;}
  matches(selector){return selector.split(',').some(part=>{
    const value=part.trim();
    if(value.startsWith('#'))return this.id===value.slice(1);
    if(value.startsWith('.'))return this.classList.contains(value.slice(1));
    const match=value.match(/^([\w-]+)?(?:\[([^=\]]+)(?:=["']?([^\]"']+)["']?)?\])?$/);
    if(!match)return false;
    if(match[1]&&this.tagName!==match[1].toUpperCase())return false;
    return !match[2]||(match[3]===undefined?this.hasAttribute(match[2]):this.getAttribute(match[2])===match[3]);
  });}
  closest(selector){for(let node=this;node;node=node.parentNode)if(node.matches(selector))return node;return null;}
  querySelectorAll(selector){const found=[];for(const child of this.children){if(child.matches(selector))found.push(child);found.push(...child.querySelectorAll(selector));}return found;}
  querySelector(selector){return this.querySelectorAll(selector)[0]??null;}
  getClientRects(){
    if(!this.isConnected)return [];
    for(let node=this;node;node=node.parentNode){
      if(node.hidden||node.style.display==='none')return [];
      if(node.tagName==='DETAILS'&&!node.open&&this!==node&&!this.closest('summary'))return [];
    }
    return [this.getBoundingClientRect()];
  }
  getBoundingClientRect(){return this.id==='joystick'?{left:28,top:569,x:28,y:569,width:108,height:108}:{left:0,top:0,x:0,y:0,width:190,height:65};}
  setPointerCapture(){}
  scrollIntoView(){}
  focus(options={}){
    this.lastFocusOptions={...options};
    if(document.activeElement===this)return;
    document.activeElement?.fire('blur',{bubbles:false});document.activeElement=this;
    this.fire('focusin');
  }
  fire(type,args={}){
    const event={type,target:this,currentTarget:this,bubbles:true,repeat:false,defaultPrevented:false,
      preventDefault(){this.defaultPrevented=true;},stopPropagation(){this.stopped=true;},...args};
    if(type==='click'&&this.disabled)return event;
    const nodes=[this];if(event.bubbles){for(let p=this.parentNode;p;p=p.parentNode)nodes.push(p);nodes.push(document,window);}
    for(const node of nodes){
      event.currentTarget=node;
      for(const fn of node.events?.[type]||[])fn(event);
      if(type==='click')node.onclick?.(event);
      if(type==='change')node.onchange?.(event);
      if(event.stopped)break;
    }
    return event;
  }
}
class CanvasMock extends ElementMock{
  constructor(){super('canvas');this.canvas=canvasModule.createCanvas(1,1);}
  get width(){return this.canvas.width;}set width(value){this.canvas.width=value;}
  get height(){return this.canvas.height;}set height(value){this.canvas.height=value;}
  getContext(kind){return this.canvas.getContext(kind);}
}
globalThis.Element=ElementMock;
const html=await fs.readFile(path.join(dist,'index.html'),'utf8'),elements=new Map();
globalThis.document={
  activeElement:null,body:new ElementMock('body'),documentElement:new ElementMock('html'),hidden:false,events:{},baseURI:'http://localhost/',
  createElement:tag=>tag==='canvas'?new CanvasMock():new ElementMock(tag),
  createElementNS:(_namespace,tag)=>new ElementMock(tag),
  querySelector:selector=>elements.get(selector)||document.body.querySelector(selector),
  querySelectorAll:selector=>document.body.querySelectorAll(selector),
  addEventListener(type,fn){(this.events[type]??=[]).push(fn);},
};
for(const match of html.matchAll(/<([a-z-]+)[^>]*?\bid="([^"]+)"[^>]*>/g)){
  const node=new ElementMock(match[1],match[2]);node.hidden=/\shidden(?:\s|>)/.test(match[0]);
  elements.set('#'+match[2],node);document.body.append(node);
}
for(const attribute of ['view','year','perspective'])for(const match of html.matchAll(new RegExp('<button[^>]+data-'+attribute+'="([^"]+)"[^>]*>([\\s\\S]*?)<\\/button>','g'))){
  const node=new ElementMock('button');node.setAttribute('data-'+attribute,match[1]);node.textContent=match[2].replace(/<[^>]+>/g,'').trim();document.body.append(node);
}
const scale=new ElementMock('div');elements.set('#scale-bar div',scale);document.body.append(scale);
globalThis.window=globalThis;window.events={};window.addEventListener=(type,fn)=>(window.events[type]??=[]).push(fn);
const finePointer=process.argv.includes('--desktop');
globalThis.matchMedia=query=>({matches:query==='(pointer:fine)'&&finePointer});
// An already-earned future unlock allows testing the real year controls without
// replaying the unrelated time-machine activity.
const savedState=new Map([['mcknight.future2026.unlocked.v1','1']]);
globalThis.localStorage={getItem:key=>savedState.get(key)??null,setItem:(key,value)=>savedState.set(key,String(value))};
globalThis.innerWidth=finePointer?1280:390;globalThis.innerHeight=finePointer?800:844;globalThis.devicePixelRatio=1;
globalThis.location={href:'http://localhost/?view=turntable&year=1987'};
globalThis.requestAnimationFrame=fn=>frameQueue.push(fn);
const fixturePhoto=canvasModule.createCanvas(80,50);
const tvProbe={controller:null,loadImage:async()=>fixturePhoto,createCanvas:(width,height)=>canvasModule.createCanvas(width,height)};
globalThis.__recordBrowserTVFixture=tvProbe;

const temporary=await fs.mkdtemp(path.join(os.tmpdir(),'mcknight-records-'));
try{
  let app=await fs.readFile(path.join(dist,'js/app.js'),'utf8');
  const slideshowImport="import {createTVPhotoSlideshow} from './tv-photo-slideshow.js';";
  assert(app.includes(slideshowImport),'Actual app imports the existing slideshow');
  app=app.replace(slideshowImport,`
    import {createTVPhotoSlideshow as realTVSlideshow} from './tv-photo-slideshow.js';
    const createTVPhotoSlideshow=(THREE,options={})=>{
      const fixture=globalThis.__recordBrowserTVFixture;
      return fixture.controller=realTVSlideshow(THREE,{...options,loadImage:fixture.loadImage,createCanvas:fixture.createCanvas,now:()=>performance.now()});
    };
  `);
  const threeImport="import * as THREE from '../vendor/three.module.min.js';";
  assert(app.includes(threeImport),'Actual app imports Three.js');
  app=app.replace(threeImport,`
    import * as RealTHREE from ${JSON.stringify(pathToFileURL(path.join(dist,'vendor/three.module.min.js')).href)};
    class MockRenderer{
      constructor(){this.domElement=document.createElement('canvas');this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>8};this.info={render:{calls:0,triangles:0},memory:{textures:0,geometries:0}};}
      setSize(w,h){this.domElement.width=w;this.domElement.height=h;}setPixelRatio(){}
      setRenderTarget(target){this.target=target;}getRenderTarget(){return this.target??null;}
      render(){this.info.render.calls++;}
    }
    class MockPMREM{fromEquirectangular(){return{texture:new RealTHREE.Texture()};}dispose(){}}
    const THREE={...RealTHREE,WebGLRenderer:MockRenderer,PMREMGenerator:MockPMREM};
  `);
  app=app.replaceAll(/from '\.\/([^']+)'/g,(_,name)=>`from ${JSON.stringify(pathToFileURL(path.join(dist,'js',name)).href)}`);
  const entry=path.join(temporary,'actual-app-with-renderer-fixture.mjs');await fs.writeFile(entry,app);await import(pathToFileURL(entry).href);

  const model=window.mcknight;assert(model?.recordCollection,'Actual app creates and exposes the record browser');
  const browser=model.recordCollection,canvas=model.renderer.domElement;
  const tick=(count=1)=>{for(let i=0;i<count;i++){clock+=16;assert(frameQueue.length,'Actual RAF continues');frameQueue.shift()(clock);}};
  const key=(code,down=true,extra={})=>(document.activeElement||canvas).fire(down?'keydown':'keyup',{code,key:code==='Space'?' ':code,...extra});
  // Approach from the south, clear of the furniture in both years.
  const go=(x=-.82,z=-9.34)=>{model.chooseView('walk',[x,z]);tick(9);};
  const pose=()=>model.pose;
  const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-9,message);
  const still=(expected,message)=>{const actual=pose();for(const name of ['x','y','z','yaw','pitch'])near(actual[name],expected[name],message+' '+name);};
  const step=(code='KeyW',frames=4)=>{key(code);tick(frames);key(code,false);};
  const clickInteract=()=>document.querySelector('#interact').fire('click');
  const recordPlayer=model.furnishings.interactives.find(item=>item.id==='family-record-collection');
  assert(recordPlayer,'The real Yamaha has an interaction target');
  const playerItem=model.furnishings.items.find(item=>item.id==='family-yamaha');
  assert(playerItem&&recordPlayer.furnishingIds.includes(playerItem.id));
  near(recordPlayer.x,playerItem.x,'Interaction follows the actual player X');near(recordPlayer.z,playerItem.z,'Interaction follows the actual player Z');
  const solids=[...model.house.colliders,...model.grounds.colliders,...model.neighborhood.colliders,...model.interior.colliders,...model.vehicles.colliders,...model.furnishings.colliders,...model.backyard.colliders,...model.photoProps.colliders];
  const occupied=(x,z)=>solids.some(c=>c.enabled!==false&&(c.maxY??Infinity)>surfaceHeight(x,z)+.06&&(c.minY??-Infinity)<surfaceHeight(x,z)+model.profile.bodyHeight&&x>c.minX-model.profile.radius&&x<c.maxX+model.profile.radius&&z>c.minZ-model.profile.radius&&z<c.maxZ+model.profile.radius);
  const results=[];
  function expectAlbum(index){
    const album=recordAlbums[index],state=browser.getState();
    assert.equal(state.index,index);assert.equal(state.selectedId,album.id);assert.equal(state.count,albumCount);
    const dialog=document.querySelector('#record-collection');assert(dialog&&!dialog.hidden);
    assert.equal(dialog.querySelector('.record-artist').textContent,album.artist);
    assert.equal(dialog.querySelector('.record-album-title').textContent,album.title);
    assert.equal(dialog.querySelector('.record-year').textContent,String(album.year));
    assert.equal(dialog.querySelector('.record-cover').src,album.cover);
    assert.deepEqual(dialog.querySelectorAll('.record-track-group').map(group=>({label:group.querySelector('h5')?.textContent,tracks:group.querySelectorAll('li').map(track=>track.textContent)})),album.trackGroups,'Every original group and track is rendered in sequence');
    const count=album.trackGroups.reduce((n,group)=>n+group.tracks.length,0);
    assert.equal(dialog.querySelector('.record-track-count').textContent,`${count} tracks`);
    assert.equal(dialog.querySelector('.record-counter').textContent,`${index+1} of ${albumCount}`);
    const selected=dialog.querySelectorAll('.record-thumbnail').filter(node=>node.getAttribute('aria-pressed')==='true');
    assert.equal(selected.length,1);assert.equal(selected[0].dataset.recordId,album.id);
    const links=dialog.querySelector('.record-sources').querySelectorAll('a');
    assert.deepEqual(links.map(link=>link.href),album.sources.map(source=>new URL(source.url).href));
    return dialog;
  }

  // Reachable with each avatar in both remembered eras, including later albums.
  for(const year of [1981,1987])for(const role of ['parent','child','baby']){
    model.setYear(year);model.setPerspective(role);go();
    assert(!occupied(model.player.x,model.player.z),`${year} ${role} has a clear approach`);
    assert(recordPlayer.isAvailable());assert.equal(document.querySelector('#interact-label').textContent,'Browse records');
    key('Space');key('Space',false);assert(browser.active,`${year} ${role} opens with Space`);
    assert.equal(document.body.dataset.mode,'records');assert.equal(browser.getState().count,albumCount);
    const escaped=key('Escape');key('Escape',false);assert(escaped.defaultPrevented&&escaped.stopped);
    assert(!browser.active);assert.equal(model.view,'walk','Escape returns to the room, not aerial');
    assert.equal(document.activeElement,canvas,'Close returns keyboard focus to the world');
    results.push({year,role,reachable:true});
  }

  model.setPerspective('parent');go();clickInteract();assert(browser.active,'Touch Interact opens the same browser');
  const dialog=expectAlbum(0);assert.equal(dialog.querySelectorAll('.record-thumbnail').length,albumCount);
  for(let index=0;index<albumCount;index++){expectAlbum(index);key('ArrowRight');key('ArrowRight',false);}
  expectAlbum(0);key('ArrowLeft');key('ArrowLeft',false);expectAlbum(albumCount-1);
  const next=dialog.querySelectorAll('button').find(node=>node.getAttribute('aria-label')==='Next album');
  const previous=dialog.querySelectorAll('button').find(node=>node.getAttribute('aria-label')==='Previous album');
  next.fire('click');expectAlbum(0);previous.fire('click');expectAlbum(albumCount-1);
  for(const [index,thumbnail]of dialog.querySelectorAll('.record-thumbnail').entries()){thumbnail.fire('click');expectAlbum(index);}
  key('Home');key('Home',false);expectAlbum(0);key('End');key('End',false);expectAlbum(albumCount-1);
  const focusBefore=document.activeElement;key('Tab');key('Tab',false);
  assert(dialog.contains(document.activeElement)&&document.activeElement!==focusBefore,'Tab stays inside the open panel');
  assert.equal(document.activeElement.lastFocusOptions.preventScroll,false,'Tab permits the browser to reveal an offscreen focused control');
  canvas.focus();assert(dialog.contains(document.activeElement),'Focus cannot escape to game controls while open');
  const scroll=dialog.querySelector('.record-collection-scroll');scroll.focus();key('ArrowDown');key('ArrowDown',false);assert(scroll.scrollTop>0,'Reading keys scroll the tracklist');
  const closeButton=dialog.querySelector('.record-close');closeButton.fire('click');assert(!browser.active);
  assert(document.body.children.filter(node=>node!==dialog).every(node=>!node.hasAttribute('inert')),'Fallback modality is fully restored on close');
  results.push({navigation:'Nineteen albums, wrap in both directions, buttons, sleeves, Home/End',tracks:trackTotal,focus:'Contained and restored'});

  // Opening during a real held movement clears it; browsing cannot move/turn.
  go();const beforeWalk=pose();key('KeyW');tick(4);assert(Math.hypot(pose().x-beforeWalk.x,pose().z-beforeWalk.z)>.01,'Fresh keyboard movement works before opening');
  key('Space');key('Space',false);assert(browser.active);expectAlbum(0);const paused=pose(),camera=model.camera.quaternion.toArray();
  tick(30);key('KeyW',true,{repeat:true});key('ArrowRight');key('ArrowRight',false);key('ArrowUp');key('ArrowUp',false);
  canvas.fire('pointerdown',{pointerId:11,button:0,clientX:100,clientY:100});canvas.fire('pointermove',{pointerId:11,clientX:180,clientY:200});canvas.fire('pointerup',{pointerId:11});
  canvas.fire('wheel',{deltaY:-100});tick(12);still(paused,'Browsing pauses held movement and camera');
  assert.deepEqual(model.camera.quaternion.toArray(),camera,'Pointer and wheel cannot move the camera behind the dialog');
  key('Escape');key('Escape',false);assert.equal(model.view,'walk');tick(12);still(paused,'Close does not revive held W');
  key('KeyW',true,{repeat:true});tick(8);still(paused,'A repeated W event after closing cannot revive movement');
  key('KeyW',false);step();assert(Math.hypot(pose().x-paused.x,pose().z-paused.z)>.01,'A fresh press resumes normal walking');
  const stopped=pose();tick(8);still(stopped,'Release stops walking normally');

  // A touch already held before opening must also be cleared and remain clear.
  go();const joystick=document.querySelector('#joystick'),rect=joystick.getBoundingClientRect();
  assert.equal(joystick.hidden,finePointer);
  const touch={pointerId:21,clientX:rect.left+rect.width/2,clientY:rect.top+10};
  const beforeTouch=pose();joystick.fire('pointerdown',touch);tick(4);assert(Math.abs(pose().z-beforeTouch.z)>.01);
  clickInteract();assert(browser.active);const touchPaused=pose();
  joystick.fire('pointermove',touch);joystick.fire('pointerdown',{...touch,pointerId:22});tick(12);still(touchPaused,'Open panel clears and blocks touch movement');
  closeButton.fire('click');tick(12);still(touchPaused,'Closing does not revive the old touch');
  joystick.fire('pointercancel',touch);joystick.fire('pointerdown',{...touch,pointerId:23});tick(4);joystick.fire('pointerup',{...touch,pointerId:23});
  assert(Math.abs(pose().z-touchPaused.z)>.01,'A new touch resumes walking');
  const touchStopped=pose();tick(8);still(touchStopped,'New touch release stops cleanly');
  results.push({movement:'Keyboard and touch pause, stale repeat/held state stays cleared, fresh input resumes',camera:'Pointer and wheel paused'});

  // Availability uses the actual target and line-of-sight, not panel state alone.
  go(recordPlayer.x+.95,recordPlayer.z);assert(Math.hypot(model.player.x-recordPlayer.x,model.player.z-recordPlayer.z)<recordPlayer.range);
  assert.equal(browser.open(),false,'The record player cannot be opened through the family/hall wall');
  assert.notEqual(document.querySelector('#interact-label').textContent,'Browse records');
  go(-.82,-14.65);assert.equal(browser.open(),false,'Outside the house, beyond the player, cannot open it');
  go();model.chooseView('aerial');assert.equal(browser.open(),false,'Orbit mode cannot open a nearby player');
  go();clickInteract();assert(browser.active);model.setYear(1981);assert(!browser.active,'Changing historical eras closes the activity');
  go();clickInteract();assert(browser.active);model.setYear(2026);assert.equal(model.year,2026);assert(!browser.active);
  assert.equal(recordPlayer.isAvailable(),false,'The absent future record player is unavailable');go();
  assert.equal(browser.open(),false,'The browser cannot open in 2026');assert.notEqual(document.querySelector('#interact-label').textContent,'Browse records');
  model.setYear(1987);go();clickInteract();assert(browser.active);
  document.querySelector('#show-furnishings').fire('change',{target:{checked:false}});assert(!browser.active);assert.equal(browser.open(),false,'Hidden furnishings cannot be browsed');
  document.querySelector('#show-furnishings').fire('change',{target:{checked:true}});go();clickInteract();assert(browser.active);
  model.chooseView('front');assert(!browser.active,'Leaving walk closes the browser');
  results.push({availability:'1981/1987 present; through wall, exterior distance, orbit, hidden furnishings and 2026 blocked'});

  console.log(JSON.stringify({passed:true,pointerMode:finePointer?'fine':'coarse',scope:'Actual app and UI handlers with real scene geometry; renderer, scene photo I/O and DOM are fixtures',limitations:['No browser layout or GPU rendering','No native dialog top-layer/default keyboard activation','The script decodes packaged covers but does not screenshot them'],coverChecks,results},null,2));
}finally{
  tvProbe.controller?.dispose();delete globalThis.__recordBrowserTVFixture;
  await fs.rm(temporary,{recursive:true,force:true});
}
