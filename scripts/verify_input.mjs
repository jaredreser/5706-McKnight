import assert from 'node:assert/strict';
import {createGameInput} from '../dist/js/game-input.js';

const checks=[];
function check(name,fn){fn();checks.push(name);console.log(`PASS ${name}`);}
check('Left and right supply turning without sideways movement',()=>{
  const i=createGameInput();i.setKey('ArrowRight',true,0);
  assert.deepEqual(i.sample(),{forward:0,steer:1,boost:false});
  i.clear();i.setKey('KeyA',true,0);assert.equal(i.sample().steer,-1);
});
check('A quick forward tap and second hold gives 2× until release',()=>{
  const i=createGameInput();i.setKey('ArrowUp',true,0);i.setKey('ArrowUp',false,90);
  i.setKey('ArrowUp',true,240);assert.equal(i.sample().boost,true);
  i.setKey('ArrowUp',true,6000);assert.equal(i.sample().boost,true);
  i.setKey('ArrowUp',false,6100);assert.equal(i.sample().boost,false);
});
check('A long first press, late repeat, and key autorepeat cannot start a boost',()=>{
  const i=createGameInput();i.setKey('KeyW',true,0);i.setKey('KeyW',true,400);
  assert.equal(i.sample().boost,false);i.setKey('KeyW',false,800);i.setKey('KeyW',true,900);
  assert.equal(i.sample().boost,false);i.clear();i.setKey('KeyW',true,0);i.setKey('KeyW',false,60);
  i.setKey('KeyW',true,600);assert.equal(i.sample().boost,false);
});
check('W and Up aliases do not produce accidental double taps',()=>{
  const i=createGameInput();i.setKey('KeyW',true,0);i.setKey('ArrowUp',true,40);
  i.setKey('KeyW',false,90);assert.equal(i.sample().boost,false);
  i.setKey('KeyW',true,140);assert.equal(i.sample().boost,false);
});
check('Touch has the same double tap gesture and an explicit hold boost',()=>{
  const i=createGameInput();i.setJoystick(0,-1,0);i.setJoystick(0,0,80);i.setJoystick(.3,-.8,200);
  assert.equal(i.sample().boost,true);assert.equal(i.sample().steer,.3);
  i.setJoystick(0,0,600);assert.equal(i.sample().boost,false);
  i.setBoost(true);i.setJoystick(0,-1,800);assert.equal(i.sample().boost,true);
  i.setBoost(false);assert.equal(i.sample().boost,false);
});
check('Reverse remains unboosted and simultaneous axes stay bounded',()=>{
  const i=createGameInput();i.setBoost(true);i.setKey('KeyS',true,0);i.setJoystick(1,1,100);
  assert.deepEqual(i.sample(),{forward:-1,steer:1,boost:false});i.setKey('KeyD',true,200);
  assert.equal(i.sample().steer,1);
});
check('Clear stops touch, keys, boost, and pending double taps',()=>{
  const i=createGameInput();i.setKey('KeyW',true,0);i.setKey('KeyW',false,50);i.setBoost(true);
  i.clear();assert.deepEqual(i.sample(),{forward:0,steer:0,boost:false});
  i.setKey('KeyW',true,140);assert.equal(i.sample().boost,false);
});
check('Space interaction reports one fresh press, regardless of autorepeat',()=>{
  const i=createGameInput();assert.equal(i.setKey('Space',true,0),true);
  assert.equal(i.setKey('Space',true,500),false);i.setKey('Space',false,600);
  assert.equal(i.setKey('Space',true,700),true);
});
console.log(`${checks.length} input checks passed.`);
