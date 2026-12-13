// Plan distance from the middle of each threshold, in metres. The wider
// closing radius keeps doors steady when someone pauses on the boundary.
export const trigger=3.048,release=3.42;
export function proximityDoor(x,z,pose,{openSeconds=.55,closeSeconds=.74}={}){
  let progress=0,targetOpen=false;
  function setProgress(value){
    progress=Math.max(0,Math.min(1,Number.isFinite(value)?value:progress));
    pose(progress);
  }
  function setOpen(open){
    targetOpen=!!open;
    setProgress(targetOpen?1:0);
  }
  function update(walker,dt,immediate=false){
    if(!walker||![walker.x,walker.z].every(Number.isFinite))return;
    const distance=Math.hypot(walker.x-x,walker.z-z);
    if(immediate){setOpen(distance<=trigger);return;}
    // Separate open and close radii prevent flutter at the ten-foot line.
    if(distance<=trigger)targetOpen=true;
    else if(distance>release)targetOpen=false;
    // RAF's first timestamp can predate setup's performance.now(). Never
    // advance a hinge backwards in time or outside its closed/open interval.
    const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
    const t=targetOpen?Math.min(1,progress+elapsed/openSeconds):Math.max(0,progress-elapsed/closeSeconds);
    if(t!==progress)setProgress(t);
  }
  return {setOpen,update};
}

// Leaf vertices have already been baked into world coordinates relative
// to the hinge. Project the moving edge along the jamb and the wall normal.
export function singleDoor(hinge,closed,swing,{x,z,normal,width,side,outward}){
  const [nx,,nz]=normal,sign=outward?1:-1;
  return proximityDoor(x,z,t=>{
    const angle=Math.PI/2*t*t*(3-2*t);
    hinge.rotation.y=sign*side*angle;
    hinge.updateMatrixWorld(true);
    closed.enabled=t===0;
    swing.enabled=t>0;
    const base=hinge.position,across=-side*width*Math.cos(angle),away=sign*width*Math.sin(angle);
    const tipX=base.x+across*nz+away*nx,tipZ=base.z-across*nx+away*nz;
    swing.minX=Math.min(base.x,tipX)-.065;
    swing.maxX=Math.max(base.x,tipX)+.065;
    swing.minZ=Math.min(base.z,tipZ)-.065;
    swing.maxZ=Math.max(base.z,tipZ)+.065;
  });
}
