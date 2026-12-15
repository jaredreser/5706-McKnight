// A solid section of wall casts a rectangular cone from the eye. Only a
// box completely beyond the wall and inside all four sides can be hidden.
// Each pier stands alone, so gaps, doors and glazing always remain open.
export function createWallCulling(T,interior,house){
  const walls=[];
  function wall(c,axis){
    const x=axis==='x',width=x?c.maxZ-c.minZ:c.maxX-c.minX;
    if(width<.1||c.maxY-c.minY<.1)return;
    const pad=.012;
    walls.push({x,plane:x?(c.minX+c.maxX)/2:(c.minZ+c.maxZ)/2,
      left:(x?c.minZ:c.minX)+pad,right:(x?c.maxZ:c.maxX)-pad,
      bottom:c.minY+pad,top:c.maxY-pad});
  }
  for(const c of interior.colliders){
    if(c.wallId&&c.name.endsWith(' wall'))wall(c,c.maxX-c.minX<c.maxZ-c.minZ?'x':'z');
  }
  for(const c of house.colliders)if(c.opaqueAxis)wall(c,c.opaqueAxis);

  const frustum=new T.Frustum(),matrix=new T.Matrix4(),hidden=[],cache=new WeakMap();
  const stats={passes:0,wallCulled:0,boxCulled:0,skipped:0};
  const cones=walls.map(()=>({})),eye=new T.Vector3();
  let count=0;
  function prepare(camera){
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    eye.setFromMatrixPosition(camera.matrixWorld);
    const p=camera.projectionMatrix.elements;
    // Keep any wall that might be cut by the near plane out of the test.
    const minDepth=camera.near*Math.hypot(1,1/p[0],1/p[5])+.14;
    count=0;
    for(const w of walls){
      const delta=w.plane-(w.x?eye.x:eye.z),depth=Math.abs(delta);
      if(depth<minDepth)continue;
      const lateral=w.x?eye.z:eye.x,c=cones[count++];
      c.x=w.x;c.sign=delta>0?1:-1;c.depth=depth;
      c.left=(w.left-lateral)/depth;c.right=(w.right-lateral)/depth;
      c.bottom=(w.bottom-eye.y)/depth;c.top=(w.top-eye.y)/depth;
    }
  }
  function covered({min,max}){
    const x0=min.x-eye.x,x1=max.x-eye.x,z0=min.z-eye.z,z1=max.z-eye.z;
    const y0=min.y-eye.y,y1=max.y-eye.y;
    for(let i=0;i<count;i++){
      const c=cones[i];
      const a=c.x?x0:z0,b=c.x?x1:z1;
      const near=c.sign>0?a:-b;
      if(near<=c.depth)continue;
      const far=c.sign>0?b:-a;
      if((c.x?z0:x0)<=c.left*(c.left>0?far:near)||
         (c.x?z1:x1)>=c.right*(c.right<0?far:near))continue;
      if(y0>c.bottom*(c.bottom>0?far:near)&&y1<c.top*(c.top<0?far:near))return true;
    }
    return false;
  }
  function consider(o){
    // Only rigid leaves with normal depth testing. Never reject a group,
    // a displaced vertex, an overlay or an independently moving instance.
    if(!o.isMesh||o.children.length||!o.frustumCulled||o.isInstancedMesh||
      o.isSkinnedMesh||o.isBatchedMesh||o.morphTargetInfluences)return;
    const m=o.material,g=o.geometry,position=g?.attributes.position;
    if(!m?.depthTest||!position||m.displacementMap||m.isShaderMaterial||m.clippingPlanes)return;
    let data=cache.get(o);
    if(!data){data={box:new T.Box3(),matrix:new T.Matrix4()};cache.set(o,data);}
    const version=position.version??position.data?.version;
    const changed=data.position!==position||data.version!==version;
    if(changed||!data.matrix.equals(o.matrixWorld)){
      if(changed){
        data.position=position;data.version=version;
        if(!g.boundingBox||data.local)g.computeBoundingBox();
        data.local=g.boundingBox;
      }
      data.matrix.copy(o.matrixWorld);
      data.box.copy(data.local).applyMatrix4(data.matrix).expandByScalar(.002);
    }
    if(!frustum.intersectsBox(data.box))stats.boxCulled++;
    else if(covered(data.box))stats.wallCulled++;
    else return;
    hidden.push(o);o.visible=false;
  }
  function render(renderer,scene,camera,walk){
    stats.boxCulled=stats.wallCulled=0;
    // Shadow casters outside the camera view still matter to the sun.
    // Leave the entire scene alone on depth refreshes and in overview modes.
    const shadow=renderer.shadowMap;
    if(!walk||!camera.isPerspectiveCamera||camera.view?.enabled||camera.filmOffset||
      !interior.group.visible||!house.group.visible||
      (shadow.enabled&&(shadow.autoUpdate||shadow.needsUpdate))){
      stats.skipped++;return renderer.render(scene,camera);
    }
    stats.passes++;
    try{
      prepare(camera);
      scene.traverseVisible(consider);
      return renderer.render(scene,camera);
    }finally{
      // Preserve the original year's visibility, actions and shadow cache.
      for(let i=0;i<hidden.length;i++)hidden[i].visible=true;
      hidden.length=0;
    }
  }
  return {render,stats};
}
