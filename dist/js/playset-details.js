// The double chain sets and pivoted center post follow IMG_0106/0107.
// Coordinates on the glider use +Z toward the foot bars and +X along the beam.
export function addPlaysetDetails(T,kit,h){
  const {makeItem,box,rod,roundedBlock,curveRod,torus,cylinder,localCollision,materials:m,floorY,pendulumDefinitions}=h;
  const V=(...v)=>new T.Vector3(...v),v2=([y,z])=>new T.Vector2(y,z);
  const gold=kit.material('Yellow braided play rope',0xeabe38,{roughness:.84});
  const light=kit.material('Sunlit yellow braid',0xffdc69,{roughness:.9});
  const worn=kit.material('Weathered gray brown dowel wood',0x806b52,{roughness:.77});
  const yaw=.55;
  function point(x,z=.10){return [6+x*Math.cos(yaw)+z*Math.sin(yaw),-20.7-x*Math.sin(yaw)+z*Math.cos(yaw)];}
  const [tx,tz]=point(-2.02);
  const trap=makeItem('backyard-yellow-trapeze','Yellow rope trapeze',tx,tz,1.10,.19,2.44,{
    yaw,symbol:'swing',eras:[1987],sourcePhotos:['IMG_0108.jpeg','IMG_0107.jpeg'],
    notes:'A turned wooden bar on looped yellow ropes replaces the regular belt swing in its original bay in 1987. It hangs from the existing beam, with no added extension; the separate glider is retained.'});
  const barY=1.014;
  rod(trap,'Turned wood trapeze bar',[-.35,barY,0],[.35,barY,0],.025,m.horseBrown,.025,24);
  for(const s of [-1,1]){
    const x=s*.302;
    rod(trap,'Rounded wooden end stop',[s*.325,barY,0],[s*.35,barY,0],.032,m.horseDark,.031,20);
    torus(trap,'Trapeze bar clamp',.027,.004,x,barY,0,m.darkmetal,false,20).rotation.y=Math.PI/2;
    torus(trap,'Trapeze oval attachment',.028,.0043,x,barY+.062,0,m.darkmetal,false,18).scale.y=1.47;
    torus(trap,'Trapeze beam anchor',.024,.006,x,2.29,0,m.darkmetal,false,18);
    for(const side of [-1,1]){
      const a=x+side*.009;
      rod(trap,'Double yellow suspension rope',[a,barY+.105,0],[a,2.29,0],.008,gold,.008,10);
      const cord=[];
      for(let i=0;i<=164;i++){
        const angle=i*1.19;
        cord.push([a+.0065*Math.cos(angle),barY+.105+i*(2.29-barY-.105)/164,.0065*Math.sin(angle)]);
      }
      curveRod(trap,'Spiral fiber strand',cord,.0021,light,230);
    }
    for(const y of [barY+.106,2.29])torus(trap,'Small rope eye',.010,.006,x,y,0,gold,false,14).scale.y=1.36;
  }
  localCollision('backyard-yellow-trapeze','Wooden trapeze bar',trap,0,0,.70,.05,barY-.026,barY+.026);
  trap.traverse(mesh=>{if(mesh.isMesh)mesh.userData.motion='play-trapeze';});
  pendulumDefinitions.push({id:'playset-trapeze',itemId:'backyard-yellow-trapeze',name:'Yellow rope trapeze',motion:'play-trapeze',parent:trap,
    pivot:[0,2.29,0],seat:[0,.42,0],eras:[1987],colliderName:'Wooden trapeze bar'});

  const [gx,gz]=point(-3.32);
  const horse=makeItem('backyard-horse-swing','Summer 1984 wooden glider',gx,gz,.725,1.02,2.34,{
    yaw:yaw+Math.PI,symbol:'swing',eras:[1987],confirmedPlacement:true,sourcePhotos:['IMG_0106.jpeg','IMG_0107.jpeg','IMG_9945.jpeg'],
    notes:'Summer 84 print and side view show the through-grip, central pivot, two dowels, knotted rope, raised tail and four chains. The same bay holds the 1981 toddler seat.'});
  function part(name){
    const g=new T.Group();g.name=name;horse.add(g);return g;
  }
  const seat=part('glider-seat'),post=part('glider-post');
  const A=[.965,.298],B=[.564,-.408],P=[.538,.247],F=[2.298,.032],R=[2.298,-.032];
  for(const s of [-1,1]){
    roundedBlock(seat,'Glider side plank',.059,.133,.81,.009,s*.074,.538,-.086,m.horseBrown);
    roundedBlock(seat,'Narrow seat board',.093,.029,.635,.006,s*.048,.615,-.119,m.horseBrown);
    rod(seat,'Pivot bolt cap',[s*.09,...P],[s*.116,...P],.015,m.darkmetal,.015,16);
    rod(seat,'Rear eye pin',[s*.082,...B],[s*.126,...B],.007,m.darkmetal,.007,10);
    for(const z of [-.33,.101])cylinder(seat,'Flush fastener',.006,.006,.004,s*.057,.63,z,m.metal,12);
  }
  roundedBlock(seat,'Raised wood tail',.076,.198,.095,.015,0,.695,-.368,m.horseDark).rotation.x=-.17;
  roundedBlock(seat,'Tail end block',.204,.125,.079,.007,0,.54,-.452,m.horseBrown);
  roundedBlock(post,'Glider steering post',.076,.907,.096,.018,0,.557,.249,worn).rotation.x=.119;
  rod(post,'Hand bar through post',[-.325,...A],[.325,...A],.022,worn,.022,24);
  for(const [y,z,half] of [[.31,.219,.213],[.154,.201,.316]]){
    rod(post,'Foot bar through post',[-half,y,z],[half,y,z],.019,worn,.019,20);
  }
  for(const s of [-1,1]){
    rod(post,'Hand bar end pin',[s*.321,...A],[s*.353,...A],.006,m.darkmetal,.006,10);
    torus(post,'Front grip ring',.018,.004,s*.35,...A,m.darkmetal,false,16);
    torus(seat,'Rear swing ring',.018,.004,s*.129,...B,m.darkmetal,false,16);
  }
  for(let i=0;i<5;i++){
    const wrap=torus(post,'Wrapped yellow tow knot',.039,.006,0,.31+i*.008,.222,gold,true,18);
    wrap.scale.y=1.44;wrap.rotation.y=.09*i;
  }
  curveRod(post,'Yellow rope tied to footrest',[[-.04,.374,.277],[.01,.322,.285],[.05,.357,.266],[.016,.310,.267],[0,.18,.256],[-.022,.133,.249],[-.103,.126,.201],[-.192,.13,.184],[-.216,.163,.192],[-.229,.139,.234],[-.114,.126,.273]],.006,gold,54);
  function chain(name,top,bottom,x){
    const g=part(name),start=V(x,...top),end=V(x,...bottom),dir=end.clone().sub(start);
    const count=Math.round(dir.length()/.036),orientation=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
    const quarter=new T.Quaternion().setFromAxisAngle(dir,Math.PI/2);
    for(const s of [-1,1]){
      torus(horse,'Fixed chain eye',.022,.006,x*s,...top,m.darkmetal,false,16);
      for(let i=0;i<=count;i++){
        const at=start.clone().lerp(end,i/count);
        const link=torus(g,'Interlocked glider chain',.010,.0029,s*x,at.y,at.z,m.metal,false,12);
        link.scale.y=1.87;link.quaternion.copy(orientation);
        if(i%2)link.quaternion.premultiply(quarter);
      }
    }
  }
  chain('glider-front',F,A,.350);chain('glider-back',R,B,.129);
  for(const g of horse.children)if(g.isGroup)g.traverse(obj=>{if(obj.isMesh)obj.userData.motion=g.name;});
  localCollision('backyard-horse-swing','Timber glider seat',horse,0,-.086,.21,.81,.47,.80);
  localCollision('backyard-horse-swing','Pivoted handle and foot bars',horse,0,.248,.716,.19,.102,1.014);

  return function animateGlider(model,colliders){
    const rest=horse.matrixWorld.clone(),inverse=rest.clone().invert();
    const batch=new Map();
    for(const mesh of model.group.children){
      const key=mesh.userData.motion;if(!key?.startsWith('glider-'))continue;
      if(!batch.has(key))batch.set(key,[]);
      batch.get(key).push(mesh);mesh.matrixAutoUpdate=false;
    }
    const solids=colliders.filter(c=>c.itemId==='backyard-horse-swing');
    const restSolids=solids.map(solid=>({minX:solid.minX,maxX:solid.maxX,minY:solid.minY,maxY:solid.maxY,minZ:solid.minZ,maxZ:solid.maxZ}));
    const pivot=new T.Vector3(),rot=new T.Matrix4(),world=new T.Matrix4();
    const seatTransform=rest.clone();
    function pose(name,from,to,angle,bounds){
      // The kit bakes world coordinates, so conjugate local motion into world space.
      pivot.set(0,...from).applyAxisAngle(V(1,0,0),angle);
      rot.makeRotationX(angle).setPosition(0,to[0]-pivot.y,to[1]-pivot.z);
      world.copy(rest).multiply(rot).multiply(inverse);
      for(const mesh of batch.get(name)){mesh.matrix.copy(world);mesh.matrixWorldNeedsUpdate=true;}
      if(name==='glider-seat')seatTransform.copy(world).multiply(rest);
      if(bounds?.[0]){
        const [solid,lo,hi]=bounds;
        const box=new T.Box3(V(...lo),V(...hi)).applyMatrix4(world.multiply(rest));
        Object.assign(solid,{minX:box.min.x,maxX:box.max.x,minY:box.min.y,maxY:box.max.y,minZ:box.min.z,maxZ:box.max.z});
      }
    }
    const front=v2(F),rear=v2(R),handle=v2(A),tail=v2(B),hinge=v2(P);
    const postLen=hinge.distanceTo(handle),seatLen=hinge.distanceTo(tail);
    function move(t){
      // The pivot is the lower intersection of two circles. Both chain lengths
      // and both distances from the pivot remain fixed throughout the glide.
      const f=t*.142,r=t*.086;
      const a=handle.clone().rotateAround(front,f),b=tail.clone().rotateAround(rear,r);
      const axis=b.clone().sub(a),d=axis.length();axis.normalize();
      const along=(postLen**2-seatLen**2+d*d)/(2*d),offset=Math.sqrt(Math.max(0,postLen**2-along**2));
      const pin=a.clone().addScaledVector(axis,along).addScaledVector(new T.Vector2(axis.y,-axis.x),offset);
      const angle=(prev,next)=>pin.clone().sub(next).angle()-hinge.clone().sub(prev).angle();
      pose('glider-front',F,F,f);pose('glider-back',R,R,r);
      pose('glider-seat',B,b.toArray(),angle(tail,b),[solids[0],[-.105,.47,-.491],[.105,.80,.319]]);
      pose('glider-post',A,a.toArray(),angle(handle,a),[solids[1],[-.358,.102,.147],[.358,1.014,.348]]);
    }
    let elapsed=0,running=false,riding=false;
    const isAvailable=()=>model.group.visible&&model.getEra()===1987;
    const control={id:'glider-push',x:gx,y:floorY+1.02,z:gz,range:1.95,isAvailable,
      getPrompt:()=>running?'Stop glider':'Push glider',
      getState:()=>({running,elapsed}),
      activate(){if(!isAvailable()||riding)return;running=!running;elapsed=0;move(0);}};
    function restPose(){
      for(const meshes of batch.values())for(const mesh of meshes){mesh.matrix.identity();mesh.matrixWorldNeedsUpdate=true;}
      seatTransform.copy(rest);solids.forEach((solid,i)=>Object.assign(solid,restSolids[i]));
    }
    function stop(){elapsed=0;running=false;riding=false;restPose();}
    function setRidePose(amount){
      if(!isAvailable()){stop();return;}
      running=false;riding=true;elapsed=0;
      const value=Math.max(-1,Math.min(1,Number.isFinite(amount)?amount:0));
      if(value===0)restPose();else move(value);
    }
    function seatPose(eyeOffset=0){
      const point=V(0,.64+eyeOffset,-.12).applyMatrix4(seatTransform);
      return {x:point.x,y:point.y,z:point.z};
    }
    return {control,stop,setRidePose,seatPose,meshes:[...batch.values()].flat(),colliders:solids,update(dt){
      if(riding){if(!isAvailable())stop();return;}
      if(!running)return;
      elapsed+=Math.max(0,Math.min(.05,Number.isFinite(dt)?dt:0));
      if(!isAvailable()||elapsed>=12){elapsed=0;running=false;}
      move(Math.sin(elapsed*Math.PI*.84)*Math.exp(-elapsed*.26)*Math.min(1,12-elapsed));
    }};
  };
}
