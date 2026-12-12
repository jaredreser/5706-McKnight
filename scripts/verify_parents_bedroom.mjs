// Exercise the actual geometry, projection and render targets with a stub GPU.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildParentsBedroom,mirrorName} from '../dist/js/parents-bedroom.js';
import {createBedroomMirror} from '../dist/js/bedroom-mirror.js';
import {buildInterior} from '../dist/js/interior.js';

const room=buildParentsBedroom(T,site,floorPlan),shell=buildInterior(T,site,floorPlan);
const scene=new T.Scene();scene.add(room.group,shell.group);scene.updateMatrixWorld(true);
const item=id=>room.items.find(i=>i.id==='master-'+id);
const near=(a,b)=>assert(Math.abs(a-b)<.00002,a+' != '+b);
const chest=item('tall-chest'),bed=item('bed'),vanity=item('east-dresser');
near(chest.height,1.3716);near(vanity.yaw,-Math.PI/2);
assert(item('pine').z<vanity.z&&item('hamper').z>vanity.z);
assert(item('pine').x>bed.x&&item('needlepoint').x<bed.x);
assert(item('west-stand').x<bed.x&&item('east-stand').x>bed.x);
assert(chest.z-chest.depth/2-(bed.z+bed.depth/2)>.7);
for(const year of [1981,1987]){
  room.setEra(year);
  assert(room.items.every(i=>i.active&&i.roomId==='master'));
  assert(room.colliders.every(c=>c.enabled));
}
const glass=room.group.children.find(m=>m.material.name===mirrorName),silver=glass.material;
const {min,max}=new T.Box3().setFromObject(glass),{position,uv,normal}=glass.geometry.attributes;
near(min.x,max.x);
for(let i=0;i<position.count;i++){
  near(normal.getX(i),-1);
  near(uv.getX(i),(max.z-position.getZ(i))/(max.z-min.z));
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
const mirror=createBedroomMirror(T,renderer,scene,room,floorPlan);
for(const [x,z] of [[5.86,-13.143],[6.879,-14.195],[4.45,-14.4]]){
  eye.position.set(x,1.965,z);eye.lookAt(7.608,1.944,-13.82);const before=calls;
  mirror.update(eye,true,false,1987);
  assert.equal(calls,before+1);assert.equal(glass.material.map.image.width,384);
  assert(glass.visible&&renderer.shadowMap.autoUpdate);assert.equal(renderer.target,originalTarget);
  // Compare the projection to the physical intersection of each reflected
  // sight line with the glass, including angles outside the visible frame.
  for(const point of [new T.Vector3(4.27,1.21,-15.4),new T.Vector3(5.76,1.5,-15.72),new T.Vector3(5.7,1.83,-12.6)]){
    const virtual=point.clone();virtual.x=2*min.x-point.x;
    const at=eye.position.clone().lerp(virtual,(min.x-x)/(virtual.x-x));
    const ndc=point.clone().project(rendered);
    near((1+ndc.x)/2,(max.z-at.z)/(max.z-min.z));
    near((1+ndc.y)/2,(at.y-min.y)/(max.y-min.y));
    assert(ndc.z>-1&&ndc.z<1);
  }
  assert(new T.Vector3(7.75,1.9,-13.82).project(rendered).z< -1,'Wall behind glass clipped');
  mirror.update(eye,true,false,1987);assert.equal(calls,before+1);
}
mirror.update(eye,true,true,1981);assert.equal(glass.material.map.image.width,192);
const total=calls;
room.setVisible(false);mirror.update(eye,true,true,1981);room.setVisible(true);
eye.lookAt(0,1.9,-14.4);mirror.update(eye,true,false,1987);
eye.position.set(3,1.96,-14.8);eye.lookAt(7.608,1.944,-13.82);mirror.update(eye,true,false,1987);
assert.equal(calls,total);assert.equal(glass.material,silver);
mirror.dispose();

const closet=shell.bedroomCloset;
const closed=new T.Box3().setFromObject(closet.door);
assert(closed.max.x-closed.min.x<.28&&closed.max.z-closed.min.z>.8);
closet.setOpen(true);
const open=new T.Box3().setFromObject(closet.door);
assert(open.max.x-open.min.x>.8&&open.max.z-open.min.z<.28);
assert(closet.collider.maxZ<item('needlepoint').geometryBounds.max[2]+.06&&closet.collider.minX>3.04);
closet.interactives[0].activate({x:3.36,z:-14.8});closet.update({x:3.36,z:-14.8},1);
assert.equal(closet.interactives[0].getPrompt(),'Close closet');
console.log('Bedroom arrangement, closet swing, projected mirror UVs, clipping, visibility and target restoration passed.');
