import {dresserGlass} from './living-dresser.js';
import {hallMirrorName} from './entrance-desk.js';
import {bathMirrorName} from './parents-bathroom.js';
import {mirrorName} from './parents-bedroom.js';
import {pointInPolygon} from './floorplan.js';

// Look west (bedroom) or north (bathroom) from the reflected eye and use
// the glass itself as the projection window. The near plane cuts away the
// wall and the back of the frame. The arched mesh supplies the silhouette.
// Local +X on the glass is south, hence the reversed U in parents-bedroom.
export function projectMirror(camera,eye,bounds,south=false){
  const {min,max}=bounds,plane=south?min.z:min.x,d=plane-(south?eye.z:eye.x);
  if(d<.02)return false;
  const near=d+.002,scale=near/d,far=18;
  if(south)camera.position.set(eye.x,eye.y,plane+d);
  else camera.position.set(plane+d,eye.y,eye.z);
  camera.rotation.set(0,south?0:Math.PI/2,0);
  const left=south?min.x-eye.x:eye.z-max.z, right=south?max.x-eye.x:eye.z-min.z;
  camera.near=near;camera.far=far;
  camera.projectionMatrix.makePerspective(left*scale,right*scale,
    (max.y-eye.y)*scale,(min.y-eye.y)*scale,near,far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld(true);
  return true;
}

export function createBedroomMirror(T,renderer,scene,furnishings,plan){
  return createMirror(T,renderer,scene,furnishings,plan,false);
}
export function createBathroomMirror(T,renderer,scene,furnishings,plan){
  return createMirror(T,renderer,scene,furnishings,plan,true);
}
export function createHallMirror(T,renderer,scene,furnishings,plan){
  return createMirror(T,renderer,scene,furnishings,plan,false,true);
}
export function createDresserMirror(T,renderer,scene,furnishings,plan){
  return createMirror(T,renderer,scene,furnishings,plan,true,false,true);
}
function createMirror(T,renderer,scene,furnishings,plan,south,hall=false,dresser=false){
  // The living room and entrance share an open sightline across the hall.
  const ids=(hall||dresser)?['entry','living','dining']:[south?'ensuite':'master'];
  const rooms=plan.rooms.filter(r=>ids.includes(r.id));
  const name=dresser?dresserGlass:hall?hallMirrorName:south?bathMirrorName:mirrorName;
  const width=dresser?512:south?768:384,height=dresser?320:south?312:hall?608:512;
  let glass;
  furnishings.group.traverse(o=>{if(o.isMesh&&o.material.name===name)glass=o;});
  if(!glass||!renderer.getRenderTarget||!renderer.setRenderTarget)return {update(){},dispose(){}};
  const bounds=new T.Box3().setFromObject(glass);
  const camera=new T.PerspectiveCamera(),frustum=new T.Frustum(),matrix=new T.Matrix4();
  const previous=new T.Vector3(),silver=glass.material;
  let target,reflective,lastState,quality,valid=false;
  function update(observer,walking,lowQuality,state){
    const eye=observer.position;
    if(!walking||!furnishings.group.visible||!glass.visible||!rooms.some(room=>pointInPolygon(eye.x,eye.z,room.polygon))){
      if(reflective)glass.material=silver;
      valid=false;return;
    }
    // Turning in place does not move the eye relative to this fixed glass.
    if(valid&&lastState===state&&quality===lowQuality&&previous.distanceToSquared(eye)<1e-8)return;
    observer.updateMatrixWorld(true);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(observer.projectionMatrix,observer.matrixWorldInverse));
    if(!frustum.intersectsBox(bounds)||!projectMirror(camera,eye,bounds,south))return;
    if(!target){
      target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,stencilBuffer:false});
      target.texture.name=name+' reflection';
      reflective=new T.MeshBasicMaterial({name,map:target.texture,color:0xf5fbfa});
    }
    if(quality!==lowQuality){
      quality=lowQuality;target.setSize(quality?width/2:width,quality?height/2:height);
    }
    const active=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
    valid=false;
    try{
      // No recursion, feedback from the target, or duplicate shadow maps.
      glass.visible=false;renderer.shadowMap.autoUpdate=false;
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      glass.material=reflective;previous.copy(eye);lastState=state;valid=true;
    }finally{
      renderer.setRenderTarget(active);renderer.shadowMap.autoUpdate=shadow;
      glass.visible=true;
    }
  }
  function dispose(){
    glass.material=silver;target?.dispose();reflective?.dispose();
    target=reflective=quality=undefined;valid=false;
  }
  return {update,dispose};
}
