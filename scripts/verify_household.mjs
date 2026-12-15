// Run with node scripts/verify_household.mjs. No DOM or network needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildHouseholdProducts} from '../dist/js/household-products.js';
import {familyDetailArtwork} from '../dist/js/family-detail-photo-assets.js';

const file=p=>readFileSync(new URL('../'+p,import.meta.url));
const catalog=JSON.parse(file('docs/household-packaging.json'));
const image=file('dist/assets/family-detail-photos/'+familyDetailArtwork.household.filename);
assert.equal(image.subarray(8,12).toString(),'WEBP');
assert.deepEqual(Object.values(catalog).map(c=>c.slot).sort((a,b)=>a-b),Array.from({length:30},(_,i)=>i));
const householdTexture=new T.Texture();
const set=buildHouseholdProducts(T,site,floorPlan,{householdTexture});
assert.equal(set.items.length,26);
assert.equal(set.colliders.length,0);
const labels=set.group.children.filter(m=>m.material?.map===householdTexture);
assert(labels.length>0);
for(const m of labels){
  const uv=m.geometry.attributes.uv;
  assert(uv.array.every(f=>Number.isFinite(f)&&f>=0&&f<=1));
  const slots=new Set();
  for(let i=0;i<uv.count;i++)slots.add(Math.floor(uv.getX(i)*2048/340)+6*Math.floor((1-uv.getY(i))*2048/408));
  assert.deepEqual(slots,new Set(m.userData.parts.map(p=>catalog[p.replace('Photographed panel ','')].slot)));
}
const shared='clorox windex formula pine-sol salt heinz frenchs crest crest-master wd40 pennzoil miracle-gro'.split(' ');
for(const year of [1981,1987,2026,1981]){
  set.setEra(year);
  const expected=year===2026?[]:[...shared,...['tide','cheerios','kraft','geographic','kodak'].map(s=>s+'-'+year),...(year===1981?['pampers','fisher-price-1981']:['crayola','elmers'])];
  const active=set.items.filter(i=>i.active);
  assert.deepEqual(new Set(active.map(i=>i.id)),new Set(expected.map(id=>'package-'+id)));
  assert.deepEqual(new Set(labels.filter(m=>m.visible).flatMap(m=>m.userData.furnishingIds)),new Set(active.map(i=>i.id)));
  for(const [n,i] of active.entries()){
    assert(i.supportId);
    const {min,max}=i.geometryBounds;
    assert(Math.abs(min[1]-floorPlan.floorY-i.bottom)<.003,i.id+' on its surface');
    for(const other of active.slice(n+1)){
      const b=other.geometryBounds;
      assert(min.some((v,k)=>v>=b.max[k]||max[k]<=b.min[k]),i.id+' intersects '+other.id);
    }
  }
  set.setVisible(false);
  assert(!labels.some(m=>m.visible));
  set.setVisible(true);
}
console.log('PASS: package placement, year-specific labels, panel sources and visibility.');
