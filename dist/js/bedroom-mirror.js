import {mirrorName} from './parents-bedroom.js';
import {pointInPolygon} from './floorplan.js';

// The east mirror is vertical. Look west from the reflected eye and use
// the glass itself as the projection window. The near plane cuts away the
// wall and the back of the frame. The arched mesh supplies the silhouette.
// Local +X on the glass is south, hence the reversed U in parents-bedroom.
export function projectMirror(camera,eye,bounds){
  const {min,max}=bounds,plane=min.x,d=plane-eye.x;
  if(d<.02)return false;
  const near=d+.002,scale=near/d,far=18;
  camera.position.set(plane+d,eye.y,eye.z);camera.rotation.set(0,Math.PI/2,0);
  camera.near=near;camera.far=far;
  camera.projectionMatrix.makePerspective((eye.z-max.z)*scale,(eye.z-min.z)*scale,
    (max.y-eye.y)*scale,(min.y-eye.y)*scale,near,far);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld(true);
  return true;
}

export function createBedroomMirror(T,renderer,scene,furnishings,plan){
  const room=plan.rooms.find(r=>r.id==='master');
  let glass;
  furnishings.group.traverse(o=>{if(o.isMesh&&o.material.name===mirrorName)glass=o;});
  if(!glass||!renderer.getRenderTarget||!renderer.setRenderTarget)return {update(){},dispose(){}};
  const bounds=new T.Box3().setFromObject(glass);
  const camera=new T.PerspectiveCamera(),frustum=new T.Frustum(),matrix=new T.Matrix4();
  const previous=new T.Vector3(),silver=glass.material;
  let target,reflective,lastState,quality,valid=false;
  function update(observer,walking,lowQuality,state){
    const eye=observer.position;
    if(!walking||!furnishings.group.visible||!glass.visible||!pointInPolygon(eye.x,eye.z,room.polygon)){
      if(reflective)glass.material=silver;
      valid=false;return;
    }
    // Turning in place does not move the eye relative to this fixed glass.
    if(valid&&lastState===state&&quality===lowQuality&&previous.distanceToSquared(eye)<1e-8)return;
    observer.updateMatrixWorld(true);
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(observer.projectionMatrix,observer.matrixWorldInverse));
    if(!frustum.intersectsBox(bounds)||!projectMirror(camera,eye,bounds))return;
    if(!target){
      target=new T.WebGLRenderTarget(384,512,{depthBuffer:true,stencilBuffer:false});
      target.texture.name='Parents room reflection';
      reflective=new T.MeshBasicMaterial({name:mirrorName,map:target.texture,color:0xf5fbfa});
    }
    if(quality!==lowQuality){
      quality=lowQuality;target.setSize(quality?192:384,quality?256:512);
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
