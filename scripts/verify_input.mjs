import assert from 'node:assert/strict';
import {createGameInput} from '../dist/js/game-input.js';

const checks=[];
function check(name,fn){fn();checks.push(name);console.log(`PASS ${name}`);}
const press=(i,kind,on,time)=>kind==='keyboard'?i.setKey('ArrowUp',on,time):i.setJoystick(0,on?-1:0,time);
function taps(i,kind,count){
  for(let n=0;n<count;n++){press(i,kind,true,n*150);if(n<count-1)press(i,kind,false,n*150+65);}
}
check('Left and right supply turning without sideways movement',()=>{
  const i=createGameInput();i.setKey('ArrowRight',true,0);
  assert.deepEqual(i.sample(),{forward:0,steer:1,boost:false,boostMultiplier:1});
  i.clear();i.setKey('KeyA',true,0);assert.equal(i.sample().steer,-1);
});
check('keyboard and touch double taps hold exactly 2× until release',()=>{
  for(const kind of ['keyboard','touch']){
    const i=createGameInput();taps(i,kind,2);assert.equal(i.sample().boostMultiplier,2);assert.equal(i.sample().boost,true);
    press(i,kind,true,6000);assert.equal(i.sample().boostMultiplier,2,'Repeated held events cannot increment the tap tier');
    press(i,kind,false,6100);assert.equal(i.sample().boost,false);assert.equal(i.sample().boostMultiplier,1);
    press(i,kind,true,6200);assert.equal(i.sample().boostMultiplier,1,'Releasing a long hold starts a fresh sequence');
  }
});
check('keyboard and touch triple taps select 3× and further short taps stay capped at 3×',()=>{
  for(const kind of ['keyboard','touch']){
    const i=createGameInput();taps(i,kind,3);assert.equal(i.sample().boostMultiplier,3);
    press(i,kind,false,365);press(i,kind,true,450);assert.equal(i.sample().boostMultiplier,3);
    press(i,kind,true,8000);assert.equal(i.sample().boostMultiplier,3);
    press(i,kind,false,8100);assert.deepEqual(i.sample(),{forward:0,steer:0,boost:false,boostMultiplier:1});
  }
});
check('a long press, expired tap gap and keyboard autorepeat cannot start or retain a faster tier',()=>{
  for(const kind of ['keyboard','touch']){
    const i=createGameInput();press(i,kind,true,0);press(i,kind,true,400);assert.equal(i.sample().boostMultiplier,1);
    press(i,kind,false,800);press(i,kind,true,900);assert.equal(i.sample().boostMultiplier,1);
    i.clear();press(i,kind,true,0);press(i,kind,false,60);press(i,kind,true,421);assert.equal(i.sample().boostMultiplier,1,'361ms gap expires');
    i.clear();taps(i,kind,2);press(i,kind,false,215);press(i,kind,true,576);assert.equal(i.sample().boostMultiplier,1,'An expired third tap restarts at normal speed');
    i.clear();press(i,kind,true,0);press(i,kind,false,60);press(i,kind,true,420);assert.equal(i.sample().boostMultiplier,2,'A gap at the configured limit is accepted');
  }
});
check('W and Up aliases count only separate forward holds',()=>{
  const i=createGameInput();i.setKey('KeyW',true,0);i.setKey('ArrowUp',true,40);
  i.setKey('KeyW',false,90);assert.equal(i.sample().boostMultiplier,1);
  i.setKey('KeyW',true,140);i.setKey('ArrowUp',false,200);assert.equal(i.sample().boostMultiplier,1);
  i.setKey('KeyW',false,600);i.setKey('ArrowUp',true,680);assert.equal(i.sample().boostMultiplier,1);
  i.clear();i.setKey('KeyW',true,0);i.setKey('KeyW',false,60);i.setKey('ArrowUp',true,140);
  assert.equal(i.sample().boostMultiplier,2,'A genuine release followed by the other forward key is a valid second tap');
});
check('mixed keyboard and touch holds do not create false additional taps',()=>{
  const i=createGameInput();i.setKey('ArrowUp',true,0);i.setJoystick(0,-1,40);i.setKey('ArrowUp',false,80);
  assert.equal(i.sample().boostMultiplier,1);
  i.setKey('ArrowUp',true,120);i.setJoystick(0,0,160);assert.equal(i.sample().boostMultiplier,1);
  i.setKey('ArrowUp',false,200);i.setJoystick(0,-1,260);assert.equal(i.sample().boostMultiplier,2);
});
check('reverse cancellation never counts as releasing and repressing a held forward key',()=>{
  for(const reverse of ['ArrowDown','KeyS']){
    const i=createGameInput();i.setKey('ArrowUp',true,0);i.setKey(reverse,true,50);
    assert.equal(i.sample().forward,0);assert.equal(i.sample().boostMultiplier,1);
    i.setKey(reverse,false,100);assert.equal(i.sample().boostMultiplier,1,'Forward was never physically released');
    i.setKey(reverse,true,150);i.setKey(reverse,false,200);assert.equal(i.sample().boostMultiplier,1);
  }
  const i=createGameInput();i.setKey('ArrowUp',true,0);i.setJoystick(0,1,50);i.setJoystick(0,0,100);
  assert.equal(i.sample().boostMultiplier,1,'Reverse touch input cannot fake a new forward tap');
});
check('an intervening reverse gesture cancels pending forward taps on keyboard and touch',()=>{
  for(const kind of ['keyboard','touch']){
    const i=createGameInput();press(i,kind,true,0);press(i,kind,false,60);
    if(kind==='keyboard'){i.setKey('ArrowDown',true,100);i.setKey('ArrowDown',false,140);}
    else{i.setJoystick(0,1,100);i.setJoystick(0,0,140);}
    press(i,kind,true,200);assert.equal(i.sample().boostMultiplier,1);
  }
});
check('Shift and the explicit touch boost provide 2× without overriding a valid triple tap',()=>{
  for(const shortcut of ['ShiftLeft','ShiftRight','button']){
    const i=createGameInput(),hold=on=>shortcut==='button'?i.setBoost(on):i.setKey(shortcut,on,700);
    i.setJoystick(.3,-.8,0);hold(true);assert.equal(i.sample().boostMultiplier,2);assert.equal(i.sample().steer,.3);
    hold(false);assert.equal(i.sample().boostMultiplier,1);
    i.clear();taps(i,'keyboard',3);hold(true);assert.equal(i.sample().boostMultiplier,3);hold(false);assert.equal(i.sample().boostMultiplier,3);
    i.clear();hold(true);i.setKey('KeyS',true,0);assert.equal(i.sample().boostMultiplier,1);
  }
});
check('reverse remains unboosted and simultaneous axes stay bounded',()=>{
  const i=createGameInput();i.setBoost(true);i.setKey('KeyS',true,0);i.setJoystick(1,1,100);
  assert.deepEqual(i.sample(),{forward:-1,steer:1,boost:false,boostMultiplier:1});i.setKey('KeyD',true,200);assert.equal(i.sample().steer,1);
});
check('clear stops touch, keys, explicit boost and pending double or triple taps',()=>{
  for(const count of [1,2,3]){
    const i=createGameInput();taps(i,'keyboard',count);i.setJoystick(.4,-1,400);i.setBoost(true);i.clear();
    assert.deepEqual(i.sample(),{forward:0,steer:0,boost:false,boostMultiplier:1});
    i.setKey('ArrowUp',true,500);assert.equal(i.sample().boostMultiplier,1);
  }
});
check('Space interaction reports one fresh press, regardless of autorepeat',()=>{
  const i=createGameInput();assert.equal(i.setKey('Space',true,0),true);
  assert.equal(i.setKey('Space',true,500),false);i.setKey('Space',false,600);
  assert.equal(i.setKey('Space',true,700),true);assert.equal(i.sample().boostMultiplier,1);
});
console.log(`${checks.length} input checks passed.`);
