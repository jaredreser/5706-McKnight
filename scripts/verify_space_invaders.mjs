import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import path from 'node:path';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan as plan} from '../dist/js/floorplan.js';
import {buildRememberedInterior} from '../dist/js/remembered-interior.js';
import {createSpaceInvaders,SPACE_INVADERS_COLORS} from '../dist/js/space-invaders.js';

const require=createRequire(import.meta.url);
let createCanvas;
try{({createCanvas}=require('@napi-rs/canvas'));}
catch{({createCanvas}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas')));}
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name);}
function run(game,seconds,input={}){for(let i=0;i<Math.round(seconds*120);i++)game.update(1/120,input);}
function seeded(seed){return()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
function palette(canvas){
  const {data}=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height),colors=new Set();
  for(let i=0;i<data.length;i+=4)colors.add(`${data[i]},${data[i+1]},${data[i+2]},${data[i+3]}`);
  return [...colors].sort();
}
const expectedPalette=['16,45,204,255','255,255,255,255'];

check('headless engine starts ready and returns detached state',()=>{
  const game=createSpaceInvaders(null,{random:seeded(1)}),before=game.getState();
  assert.equal(game.canvas,null);assert.equal(game.texture,null);
  assert.equal(before.status,'ready');assert.equal(before.paused,false);
  assert.equal(before.aliens.length,40);assert.equal(before.lives,3);
  assert.equal(game.update(5,{fire:true}),false);assert.deepEqual(game.getState(),before);
  before.player.x=-999;before.aliens[0].alive=false;
  assert.equal(game.getState().player.x,256);assert.equal(game.getState().aliens[0].alive,true);
  game.start();assert.equal(game.getState().status,'playing');
});

check('movement stops at the arena edges, held fire has a cooldown',()=>{
  const game=createSpaceInvaders(null,{random:()=>0});game.start();
  run(game,2,{move:-1});assert.equal(game.getState().player.x,35.5);
  run(game,3,{move:1});assert.equal(game.getState().player.x,476.5);
  game.restart();run(game,1,{fire:true});
  const state=game.getState();assert(state.shotsFired>=4&&state.shotsFired<=5);
  assert(state.playerShots.length<=4);assert(state.aliensDestroyed>0);assert(state.score>0);
});

check('large dt is bounded, invalid dt ignored, pause has no catch-up',()=>{
  const game=createSpaceInvaders(null);game.start();
  game.update(60,{move:1,fire:true});
  assert(game.getState().elapsed<=.100001);assert(game.getState().player.x<277);
  const before=game.getState();game.update(Infinity);game.update(NaN);game.update(-1);
  assert.deepEqual(game.getState(),before);
  assert.equal(game.pause(),true);const paused=game.getState();
  assert.equal(paused.status,'paused');assert.equal(paused.paused,true);
  run(game,12,{move:1,fire:true});assert.deepEqual(game.getState(),paused);
  game.start();game.update(1/120,{move:-1});
  assert.equal(game.getState().status,'playing');
  assert(Math.abs(game.getState().elapsed-before.elapsed-1/120)<1e-8);
});

check('seeded simulation and fixed steps are deterministic',()=>{
  const a=createSpaceInvaders(null,{random:seeded(814)}),b=createSpaceInvaders(null,{random:seeded(814)});
  a.start();b.start();
  for(let i=0;i<120*9;i++){
    const input={move:i%360<180?-1:1,fire:i%100<80};
    a.update(1/120,input);b.update(1/120,input);
  }
  assert.deepEqual(a.getState(),b.getState());
  assert(a.getState().enemyShotsFired>0);assert(a.getState().formation.drops>0);
});

check('formation reverses and drops, then invading aliens end the game',()=>{
  const game=createSpaceInvaders(null,{random:()=>0});game.start();
  run(game,12,{move:1});assert(game.getState().formation.drops>0);
  assert.equal(game.getState().formation.direction,-1);
  for(let i=0;i<120*180&&game.getState().status==='playing';i++)game.update(1/120,{move:1});
  const state=game.getState();assert.equal(state.status,'gameover');
  assert.equal(state.lives,3,'The untouched ship loses by invasion, not enemy fire');
  assert(state.formation.drops>=10);
});

check('enemy projectiles remove lives and game over is restartable',()=>{
  const game=createSpaceInvaders(null,{random:()=>.5});game.start();
  let previousLives=3,hits=0;
  for(let i=0;i<120*80&&game.getState().status==='playing';i++){
    const state=game.getState(),shot=state.enemyShots.reduce((best,value)=>!best||value.y>best.y?value:best,null);
    const destination=shot?shot.x+2:state.player.x;
    game.update(1/120,{move:Math.abs(destination-state.player.x)>1.8?Math.sign(destination-state.player.x):0});
    const after=game.getState();if(after.lives<previousLives){hits++;previousLives=after.lives;}
  }
  assert.equal(game.getState().status,'gameover');assert.equal(game.getState().lives,0);assert.equal(hits,3);
  const stopped=game.getState();game.update(.1,{fire:true});assert.deepEqual(game.getState(),stopped);
  game.restart();const restarted=game.getState();
  assert.equal(restarted.status,'playing');assert.equal(restarted.lives,3);assert.equal(restarted.score,0);
  assert.equal(restarted.wave,1);assert.equal(restarted.shotsFired,0);assert.equal(restarted.elapsed,0);
  assert.equal(restarted.aliens.filter(a=>a.alive).length,40);
});

check('real projectiles clear a complete wave and preserve earned score',()=>{
  let game;
  game=createSpaceInvaders(null,{random:()=>game?.getState().player.x<256?.999999:0});game.start();
  let sawClear=false;
  for(let i=0;i<120*90&&game.getState().wave===1;i++){
    const state=game.getState();assert.equal(state.status,'playing');
    const target=state.aliens.filter(alien=>alien.alive).reduce((best,alien)=>!best||Math.abs(alien.x+16-state.player.x)<Math.abs(best.x+16-state.player.x)?alien:best,null);
    let destination=target?target.x+16:256;
    const threat=state.enemyShots.find(shot=>shot.y>225&&Math.abs(shot.x+2-state.player.x)<34);
    if(threat)destination=state.player.x+(state.player.x>256?-65:65);
    const delta=destination-state.player.x;
    game.update(1/120,{move:Math.abs(delta)>2?Math.sign(delta):0,fire:true});
    sawClear||=game.getState().waveCleared;
  }
  const state=game.getState();assert(sawClear);assert.equal(state.wave,2);assert.equal(state.score,720);
  assert.equal(state.aliensDestroyed,40);assert.equal(state.aliens.filter(alien=>alien.alive).length,40);
  assert.equal(state.lives,3);assert.equal(state.status,'playing');
});

check('rendered ready, playing, and paused frames contain only opaque blue and white',()=>{
  const game=createSpaceInvaders(THREE,{createCanvas,random:seeded(3)});
  assert.equal(game.canvas.width,512);assert.equal(game.canvas.height,384);
  assert.equal(game.texture.image,game.canvas);assert.equal(game.texture.colorSpace,THREE.SRGBColorSpace);
  assert.equal(game.texture.magFilter,THREE.NearestFilter);assert.equal(game.texture.generateMipmaps,false);
  assert.equal(SPACE_INVADERS_COLORS.background,'#102dcc');
  assert.deepEqual(palette(game.canvas),expectedPalette);
  const version=game.texture.version;game.start();run(game,2,{move:-1,fire:true});
  assert(game.texture.version>version);assert.deepEqual(palette(game.canvas),expectedPalette);
  game.pause();assert.deepEqual(palette(game.canvas),expectedPalette);
});

check('office CRT owns the game texture, TV unchanged, future and hidden furniture pause',()=>{
  const tvTexture=new THREE.Texture(),powerChanges=[];
  const model=buildRememberedInterior(THREE,site,plan,{tvSlideshow:{texture:tvTexture,setPlaying:on=>powerChanges.push(on)},spaceInvadersOptions:{createCanvas,random:seeded(5)}});
  const office=model.interactives.find(target=>target.id==='office-computer-power');
  const tv=model.interactives.find(target=>target.id==='family-tv-power');
  const materials=new Set();model.group.traverse(object=>{if(object.isMesh)materials.add(object.material);});
  const computerMaterial=[...materials].find(material=>material.name==='remembered computer curved phosphor glass');
  const tvMaterial=[...materials].find(material=>material.name==='remembered television curved glass');
  assert.equal(office.getState().on,true);assert.equal(office.game.getState().status,'ready');
  assert.equal(computerMaterial.map,office.dos.texture);
  const badge=model.group.children.find(m=>m.userData.parts?.includes('Lower left AT&T nameplate'));
  assert(badge&&badge.material!==computerMaterial);
  assert.equal(tvMaterial.map,tvTexture);assert.equal(tv.getState().on,true);
  assert(computerMaterial.isMeshBasicMaterial);assert.equal(computerMaterial.toneMapped,false);
  office.showArcade();office.game.start();office.game.update(.1,{fire:true});
  assert.equal(computerMaterial.map,office.game.texture);assert.equal(computerMaterial.map.image,office.game.canvas);
  assert.equal(tvMaterial.map,tvTexture);assert.deepEqual(powerChanges,[true]);
  const materialVersion=computerMaterial.version;office.setOn(true);assert.equal(computerMaterial.version,materialVersion);
  office.activate();assert.equal(office.getState().on,false);assert.equal(computerMaterial.map,null);
  assert.equal(office.game.getState().status,'paused');
  for(const year of [1981,1987]){
    model.setEra(year);assert.equal(office.isAvailable(),true);
    office.setOn(true);office.game.start();model.setVisible(false);
    assert.equal(office.isAvailable(),false);assert.equal(office.game.getState().status,'paused');model.setVisible(true);
  }
  office.game.start();model.setEra(2026);
  assert.equal(office.isAvailable(),false);assert.equal(office.game.getState().status,'paused');
  assert.equal(model.items.find(item=>item.id==='office-computer').active,false);
  model.setEra(1987);assert.equal(office.isAvailable(),true);
  assert.equal(office.game.getState().status,'paused','Returning to an era does not resume play without opening the game');
});

console.log(`Space Invaders: ${checks} engine, palette, and actual CRT integration checks passed.`);
