// Exercise the actual geometry, projection and render targets with a stub GPU.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildBathrooms} from '../dist/js/bathroom-fixtures.js';
import {bathMirrorName as mirrorName} from '../dist/js/parents-bathroom.js';
import {createBathroomMirror} from '../dist/js/bedroom-mirror.js';
import {buildInterior} from '../dist/js/interior.js';

const room=buildBathrooms(T,site,floorPlan),shell=buildInterior(T,site,floorPlan);
const scene=new T.Scene();scene.add(room.group,shell.group);scene.updateMatrixWorld(true);
const item=id=>room.items.find(i=>i.id==='master-'+id);
const near=(a,b)=>assert(Math.abs(a-b)<.00002,a+' != '+b);
const seat=item('wicker-stool'),vanity=item('vanity'),wc=item('toilet'),shower=item('shower');
assert(seat&&wc&&shower&&vanity);
near(vanity.yaw,Math.PI);
assert(seat.z<vanity.z&&Math.abs(seat.x-vanity.x)<.2);
assert(vanity.z>shower.z+1&&vanity.z>wc.z+1);
assert(wc.x+wc.width/2<6.64&&shower.x+shower.width/2<wc.x-wc.width/2);
const stool=room.interactives.find(t=>t.id==='bath-wicker-stool');
const pieces=room.group.children.filter(p=>p.userData.motion==='wicker-stool');
const partNames=room.group.children.flatMap(p=>p.userData.parts);
for(const label of ['Woven radial seat','Picture with yellow and orange flowers','Recessed rectangular bowl',
  'White bar of soap','Domed pink lid','Arching leaf','Diagonal square tiles around sink cutout'])assert(partNames.includes(label),label);
assert.equal(partNames.filter(n=>n==='Splayed cane leg').length,4);
assert.equal(partNames.filter(n=>n==='Square blue backsplash').length,68);
const paint=room.group.children.find(m=>m.material.name==='Master bath light butter yellow paint');
assert(paint&&paint.material.color.r>paint.material.color.g&&paint.material.color.g>paint.material.color.b);
const ray=(x,y,z,dx,dz)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),.01,6).intersectObject(paint).length;
assert(ray(6.3,1.6,-10.5,1,0)&&ray(6.3,1.6,-10.5,-1,0));
assert(ray(6.3,1.6,-10.5,0,1)&&ray(6.3,1.6,-10.5,0,-1));
assert(ray(4.2,1.6,-9.5,-1,0)&&ray(4.2,1.6,-9.5,0,-1));
assert(!ray(7.05,1.6,-10.5,0,-1)&&!ray(6.3,2.2,-11.64,1,0),'Door and window stay open');
for(const year of [1981,1987]){
  room.setEra(year);
  assert(room.items.filter(i=>i.roomId==='ensuite').every(i=>i.active));
  assert(room.colliders.every(c=>c.enabled));
  assert(pieces.length>0&&pieces.every(p=>p.visible));
  stool.activate();room.update(.22);assert(stool.getState().offset<0&&stool.getState().offset>-.31);
  room.update(.4);for(const p of pieces)near(p.position.z,-.31);
  assert(seat.z+seat.depth/2+stool.getState().offset<vanity.z-vanity.depth/2);
  stool.activate();room.update(.55);for(const p of pieces)near(p.position.z,0);
}
const glass=room.group.children.find(m=>m.material.name===mirrorName),silver=glass.material;
const {min,max}=new T.Box3().setFromObject(glass),{position,uv,normal}=glass.geometry.attributes;
near(min.z,max.z);assert(max.x-min.x>2.60);near(min.y-floorPlan.floorY,1.103);
for(let i=0;i<position.count;i++){
  near(normal.getZ(i),-1);
  near(uv.getX(i),(position.getX(i)-min.x)/(max.x-min.x));
  near(uv.getY(i),(position.getY(i)-min.y)/(max.y-min.y));
}
const eye=new T.PerspectiveCamera(60,1.5,.08,100),originalTarget={};
let calls=0,rendered;
const renderer={
  target:originalTarget,shadowMap:{autoUpdate:true},
  getRenderTarget(){return this.target;},setRenderTarget(t){this.target=t;},
  render(s,camera){
    calls++;assert.equal(s,scene);assert(!glass.visible);assert(!this.shadowMap.autoUpdate);
    assert(this.target.isWebGLRenderTarget);rendered=camera;
  },
};
const mirror=createBathroomMirror(T,renderer,scene,room,floorPlan);
for(const [x,z] of [[6.785,-11.742],[7.21,-11.076],[6.22,-11.20]]){
  eye.position.set(x,1.965,z);eye.lookAt(6.35,1.95,-10.24);const before=calls;
  mirror.update(eye,true,false,1987);
  assert.equal(calls,before+1);assert.equal(glass.material.map.image.width,768);
  assert(glass.visible&&renderer.shadowMap.autoUpdate);assert.equal(renderer.target,originalTarget);
  // Compare the projection to the physical intersection of each reflected
  // sight line with the glass, including angles outside the visible frame.
  for(const point of [new T.Vector3(6.33,1.74,-12.13),new T.Vector3(5.76,1.5,-11.72),new T.Vector3(7.47,1.70,-10.48)]){
    const virtual=point.clone();virtual.z=2*min.z-point.z;
    const at=eye.position.clone().lerp(virtual,(min.z-z)/(virtual.z-z));
    const ndc=point.clone().project(rendered);
    near((1+ndc.x)/2,(at.x-min.x)/(max.x-min.x));
    near((1+ndc.y)/2,(at.y-min.y)/(max.y-min.y));
    assert(ndc.z>-1&&ndc.z<1);
  }
  assert(new T.Vector3(6.35,1.9,min.z+.04).project(rendered).z< -1,'Wall behind glass clipped');
  mirror.update(eye,true,false,1987);assert.equal(calls,before+1);
}
mirror.update(eye,true,true,1981);assert.equal(glass.material.map.image.width,384);
const total=calls;
room.setVisible(false);mirror.update(eye,true,true,1981);room.setVisible(true);
eye.lookAt(6.22,1.9,-14.4);mirror.update(eye,true,false,1987);
eye.position.set(7.05,1.96,-13);eye.lookAt(6.35,1.95,-10.24);mirror.update(eye,true,false,1987);
assert.equal(calls,total);assert.equal(glass.material,silver);
mirror.dispose();

console.log('Both years passed for the vanity, sliding cane stool, south-facing projection, glass UVs, visibility and target restoration.');
