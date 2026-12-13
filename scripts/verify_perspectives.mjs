import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getPerspectiveProfile, perspectiveRoles, walkView, walkingFov } from '../dist/js/walk-view.js';
import { createPerspectiveControls } from '../dist/js/perspective-controls.js';

const expected = [
  { year: 1981, role: 'parent', height: 1.6764, speed: 1.75, boost: 2 },
  { year: 1981, role: 'child', height: .3048, speed: .35, boost: 1 },
  { year: 1987, role: 'parent', height: 1.905, speed: 1.75, boost: 2 },
  { year: 1987, role: 'child', height: 1.143, speed: 1.25, boost: 2 },
];

assert.deepEqual(perspectiveRoles, ['parent', 'child']);
for (const { year, role, height, speed, boost } of expected) {
  const profile = getPerspectiveProfile(year, role);
  assert.equal(profile.year, year);
  assert.equal(profile.role, role);
  assert.equal(profile.eyeHeight, height, `${year} ${role} has the requested floor-relative camera height`);
  assert.equal(profile.bodyHeight, height + .10);
  assert.equal(profile.radius, .22);
  assert.equal(profile.walkSpeed, speed);
  assert.equal(profile.boostMultiplier, boost);
  assert.equal(profile.turnSpeed, 1.85);
  assert.equal(profile.canDriveCars, role === 'parent');
  assert.equal(profile.canRideCycles, role === 'child');
  assert.equal(profile.canPlay, role === 'child');
  assert.equal(profile.isCrawling, year === 1981 && role === 'child');
  assert(Object.isFrozen(profile));
  assert.equal(getPerspectiveProfile(String(year), role), profile);
}
assert.equal(walkView.eyeHeight, 1.905);
assert.equal(getPerspectiveProfile(), getPerspectiveProfile(1987, 'parent'));
assert.throws(() => getPerspectiveProfile(1986, 'child'), RangeError);
assert.throws(() => getPerspectiveProfile(1987, 'driver'), RangeError);
assert(Math.abs(walkingFov(16 / 9) - 60) < 1e-10, 'Walking lens stays unchanged in landscape');
assert.equal(walkingFov(390 / 844), 82, 'Walking lens keeps its established portrait limit');

const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const markup = [...html.matchAll(/<button\b[^>]*data-perspective="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
assert.equal(markup.length, 2, 'Only Parent and Child perspective buttons are rendered');
assert.deepEqual(markup.map(match => match[1]), ['parent', 'child']);
assert(markup[0][2].includes('<strong>Parent</strong>'));
assert(markup[1][2].includes('<strong>Child</strong>'));

class Button {
  constructor(role) {
    this.dataset = { perspective: role };
    this.attributes = new Map();
    this.events = new Map();
    this.classes = new Set();
    this.classList = {
      toggle: (name, value) => value ? this.classes.add(name) : this.classes.delete(name),
    };
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name); }
  addEventListener(name, handler) { this.events.set(name, handler); }
  click() { this.events.get('click')?.(); }
}

const buttons = markup.map(match => new Button(match[1]));
const details = new Map(perspectiveRoles.map(role => [`#perspective-${role}-detail`, { textContent: '' }]));
for (const id of details.keys()) assert(html.includes(`id="${id.slice(1)}"`));
const document = {
  body: { dataset: {} },
  querySelectorAll: selector => selector === 'button[data-perspective]' ? buttons : [],
  querySelector: selector => details.get(selector) || null,
};

let year = 1987;
let allowChange = true;
const events = [];
const activations = [];
const controls = createPerspectiveControls({
  document,
  getYear: () => year,
  beforeChange: (next, previous) => {
    events.push(['before', next, previous]);
    return allowChange;
  },
  onChange: (next, previous) => events.push(['change', next, previous]),
  onActivate: (role, outcome) => { events.push(['activate', role]); activations.push({role, ...outcome}); },
});

function selected(role) {
  assert.equal(document.body.dataset.perspective, role);
  assert.equal(controls.getPerspective(), role);
  assert.equal(controls.getProfile(), getPerspectiveProfile(year, role));
  assert.equal(buttons.filter(button => button.getAttribute('aria-pressed') === 'true').length, 1);
  for (const button of buttons) {
    assert.equal(button.getAttribute('aria-pressed'), String(button.dataset.perspective === role));
    assert.equal(button.classes.has('selected'), button.dataset.perspective === role);
    assert(button.getAttribute('aria-label').endsWith(String(year)));
  }
}

selected('parent');
assert.equal(events.length, 0, 'Initial painting does not change application state');
assert.equal(details.get('#perspective-parent-detail').textContent, 'Father · 6′3″');
assert.equal(details.get('#perspective-child-detail').textContent, 'Child · 45″');
assert.equal(controls.setPerspective('child'), true);
selected('child');
assert.deepEqual(events.splice(0), [['before', 'child', 'parent'], ['change', 'child', 'parent']]);

year = 1981;
assert.equal(controls.refresh(), getPerspectiveProfile(1981, 'child'));
selected('child');
assert.equal(events.length, 0, 'Refreshing a year preserves the role without another role change');
assert.equal(details.get('#perspective-parent-detail').textContent, 'Mother · 5′6″');
assert.equal(details.get('#perspective-child-detail').textContent, 'Baby · 12″');
assert.match(buttons[1].getAttribute('aria-label'), /Baby crawling, 12 inches above the floor/);

allowChange = false;
assert.equal(controls.setPerspective('parent'), false);
selected('child');
assert.deepEqual(events.splice(0), [['before', 'parent', 'child']], 'An unsafe transition is not painted or published');
buttons[0].click();
selected('child');
assert.deepEqual(events.splice(0), [['before', 'parent', 'child'], ['activate', 'child']]);
assert.deepEqual(activations.pop(), {role:'child', accepted:false}, 'A rejected button action lets the app preserve its explanation and restore scene focus');

allowChange = true;
buttons[0].click();
selected('parent');
assert.deepEqual(events.splice(0), [['before', 'parent', 'child'], ['change', 'parent', 'child'], ['activate', 'parent']]);
buttons[0].click();
assert.deepEqual(events.splice(0), [['activate', 'parent']], 'Pressing the active role can return to walking without another state transition');

assert.equal(controls.setPerspective('child', { notify: false }), true);
selected('child');
assert.deepEqual(events.splice(0), [['before', 'child', 'parent']]);
allowChange = false;
assert.equal(controls.setPerspective('parent', { notify: false }), false);
selected('child');
assert.deepEqual(events.splice(0), [['before', 'parent', 'child']], 'Silent changes still require a safe transition');
assert.equal(controls.setPerspective('driver'), false);
assert.equal(events.length, 0);
selected('child');

year = 1987;
controls.refresh();
selected('child');
assert.equal(details.get('#perspective-child-detail').textContent, 'Child · 45″');
assert.equal(controls.getProfile().walkSpeed, 1.25);

console.log('Perspective profiles and controls passed: exact heights, movement, permissions, accessible state, live year labels, and guarded role changes.');
