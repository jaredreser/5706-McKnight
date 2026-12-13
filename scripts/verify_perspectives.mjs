import assert from 'node:assert/strict';
import fs from 'node:fs';
import {getPerspectiveProfile,perspectiveRoles,walkView,walkingFov} from '../dist/js/walk-view.js';
import {createPerspectiveControls} from '../dist/js/perspective-controls.js';

const roles={
  baby:{label:'Baby',height:.3048,speed:.35,boost:1},
  child:{label:'Child',height:1.016,speed:1.25,boost:2},
  parent:{label:'Parent',height:1.397,speed:1.75,boost:2},
};
assert.deepEqual(perspectiveRoles,['baby','child','parent']);
for(const year of [1981,1987,2026])for(const [role,{label,height,speed,boost}]of Object.entries(roles)){
  const profile=getPerspectiveProfile(year,role);
  assert.equal(profile.year,year);assert.equal(profile.role,role);assert.equal(profile.label,label);
  assert.equal(profile.eyeHeight,height,`${year} ${role} retains its floor-relative height`);
  assert.equal(profile.bodyHeight,height+.10);assert.equal(profile.radius,.22);
  assert.equal(profile.walkSpeed,speed);assert.equal(profile.boostMultiplier,boost);assert.equal(profile.turnSpeed,1.85);
  assert.equal(profile.canDriveCars,role==='parent');
  assert.equal(profile.canRideCycles,role!=='parent');assert.equal(profile.canPlay,role!=='parent');
  assert.equal(profile.isCrawling,role==='baby');assert(Object.isFrozen(profile));
  assert.strictEqual(getPerspectiveProfile(String(year),role),profile);
}
assert.equal(walkView.eyeHeight,1.397);
assert.strictEqual(getPerspectiveProfile(),getPerspectiveProfile(1987,'parent'));
assert.throws(()=>getPerspectiveProfile(1986,'child'),RangeError);
assert.throws(()=>getPerspectiveProfile(1987,'driver'),RangeError);
assert(Math.abs(walkingFov(16/9)-60)<1e-10);
assert.equal(walkingFov(390/844),82,'The established responsive walking lens remains unchanged');

const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const markup=[...html.matchAll(/<button\b[^>]*data-perspective="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
const textOf=match=>match[2].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
assert.deepEqual(markup.map(match=>match[1]),['baby','child','parent']);
assert.deepEqual(markup.map(textOf),['Baby','Child','Parent'],'Role buttons show only the three requested labels');
assert(!html.includes('perspective-parent-detail')&&!html.includes('perspective-child-detail')&&!html.includes('perspective-baby-detail'),
  'The former height and family-member detail captions are removed');

class Button{
  constructor(role,label){
    this.dataset={perspective:role};this.textContent=label;this.attributes=new Map();this.events=new Map();this.classes=new Set();
    this.classList={toggle:(name,value)=>value?this.classes.add(name):this.classes.delete(name)};
  }
  setAttribute(name,value){this.attributes.set(name,String(value));}
  getAttribute(name){return this.attributes.get(name);}
  addEventListener(name,handler){this.events.set(name,handler);}
  click(){this.events.get('click')?.();}
}
const buttons=markup.map(match=>new Button(match[1],textOf(match)));
const buttonFor=role=>buttons.find(button=>button.dataset.perspective===role);
const document={body:{dataset:{}},querySelectorAll:selector=>selector==='button[data-perspective]'?buttons:[],querySelector:()=>null};
let year=1987,allowChange=true;
const events=[],activations=[];
const controls=createPerspectiveControls({document,getYear:()=>year,
  beforeChange:(next,previous)=>{events.push(['before',next,previous]);return allowChange;},
  onChange:(next,previous)=>events.push(['change',next,previous]),
  onActivate:(role,outcome)=>{events.push(['activate',role]);activations.push({role,...outcome});},
});
function selected(role){
  assert.equal(document.body.dataset.perspective,role);assert.equal(controls.getPerspective(),role);
  assert.strictEqual(controls.getProfile(),getPerspectiveProfile(year,role));
  assert.equal(buttons.filter(button=>button.getAttribute('aria-pressed')==='true').length,1);
  for(const button of buttons){
    const expected=button.dataset.perspective===role,label=roles[button.dataset.perspective].label;
    assert.equal(button.getAttribute('aria-pressed'),String(expected));assert.equal(button.classes.has('selected'),expected);
    assert.equal(button.textContent,label);
    assert(button.getAttribute('aria-label').includes(label),'The accessible name identifies its role');
    assert.doesNotMatch(button.getAttribute('aria-label'),/inches|feet|[′″]|\b(?:mother|father|mom|dad)\b/i);
  }
}
selected('parent');assert.equal(events.length,0);
for(const [next,previous]of [['baby','parent'],['child','baby'],['parent','child']]){
  assert.equal(controls.setPerspective(next),true);selected(next);
  assert.deepEqual(events.splice(0),[['before',next,previous],['change',next,previous]]);
}
for(const role of perspectiveRoles){
  controls.setPerspective(role);events.length=0;
  const {height,speed,boost}=roles[role];
  for(year of [1981,1987,2026,1981]){
    assert.strictEqual(controls.refresh(),getPerspectiveProfile(year,role));selected(role);
    assert.equal(controls.getProfile().eyeHeight,height);assert.equal(controls.getProfile().walkSpeed,speed);
    assert.equal(controls.getProfile().boostMultiplier,boost);
    assert.equal(events.length,0,'Era refresh keeps the role without publishing a role change');
  }
}
controls.setPerspective('baby');events.length=0;allowChange=false;
assert.equal(controls.setPerspective('parent'),false);selected('baby');
assert.deepEqual(events.splice(0),[['before','parent','baby']]);
buttonFor('parent').click();selected('baby');
assert.deepEqual(events.splice(0),[['before','parent','baby'],['activate','baby']]);
assert.deepEqual(activations.pop(),{role:'baby',accepted:false},'A rejected role change preserves the accepted role and focus outcome');
allowChange=true;buttonFor('parent').click();selected('parent');
assert.deepEqual(events.splice(0),[['before','parent','baby'],['change','parent','baby'],['activate','parent']]);
buttonFor('parent').click();assert.deepEqual(events.splice(0),[['activate','parent']]);
assert.equal(controls.setPerspective('child',{notify:false}),true);selected('child');
assert.deepEqual(events.splice(0),[['before','child','parent']]);
allowChange=false;assert.equal(controls.setPerspective('baby',{notify:false}),false);selected('child');
assert.deepEqual(events.splice(0),[['before','baby','child']],'Silent requests still require a safe transition');
assert.equal(controls.setPerspective('driver'),false);assert.equal(events.length,0);selected('child');
console.log('Perspective profiles and controls passed: all 9 role/era combinations, fixed heights and movement, plain labels, accessible selection and guarded role changes.');
