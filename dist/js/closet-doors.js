import {pointInPolygon} from './floorplan.js';

// The broad, shallow closets use paired folding leaves. Their footprint stays
// in front of the jambs when open, leaving the existing clothes and toys clear.
// Door styling and hidden hardware are interpreted; room openings stay fixed.
export function buildClosetDoors(THREE,{plan,colliders,makeLeaf,batchChildren}){
  const group=new THREE.Group();group.name='Additional working closet doors';
  const enamel=new THREE.MeshStandardMaterial({name:'Closet folding door warm white enamel',color:0xeee7d9,roughness:.58});
  const inset=new THREE.MeshStandardMaterial({name:'Closet folding door recessed panel shade',color:0xd7cebc,roughness:.72});
  const brass=new THREE.MeshStandardMaterial({name:'Closet folding door aged brass pulls',color:0x856439,roughness:.34,metalness:.65});
  const trackMetal=new THREE.MeshStandardMaterial({name:'Closet folding door upper track',color:0x8e938d,roughness:.5,metalness:.42});
  const doors=[],floor=plan.floorY,bodyRadius=.22;
  const mesh=(parent,name,geometry,material,x=0,y=0,z=0)=>{
    const object=new THREE.Mesh(geometry,material);object.name=name;object.position.set(x,y,z);
    object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;
  };
  const box=(p,n,w,h,d,x,y,z,m)=>mesh(p,n,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function opening(id){
    for(const wall of plan.walls){
      const entry=wall.openings.find(item=>item.id===id);if(!entry)continue;
      const dx=wall.b[0]-wall.a[0],dz=wall.b[1]-wall.a[1],length=Math.hypot(dx,dz);
      return {...entry,wall,x:wall.a[0]+dx/length*entry.center,z:wall.a[1]+dz/length*entry.center};
    }
    throw new Error('Missing existing closet opening '+id);
  }
  function panel(width,height,label,handle=false){
    const leaf=new THREE.Group();leaf.name=label;
    box(leaf,label+' flat leaf',width-.003,height-.022,.028,width/2,height/2,0,enamel);
    // Two tall inset fields on both faces match the restrained paneled doors
    // elsewhere in the house without crowding these narrow folding leaves.
    for(const side of [-1,1])for(const [low,high]of [[.13,.91],[1.03,height-.13]]){
      const w=width-.084,h=high-low,y=(low+high)/2,z=side*.015;
      box(leaf,label+' inset field',w,h,.003,width/2,y,z,inset);
      box(leaf,label+' raised center panel',w-.020,h-.024,.004,width/2,y,z+side*.002,enamel);
      for(const xx of [width/2-w/2,width/2+w/2])box(leaf,label+' vertical molded bead',.008,h+.007,.007,xx,y,z+side*.003,enamel);
      for(const yy of [low,high])box(leaf,label+' horizontal molded bead',w+.008,.008,.007,width/2,yy,z+side*.003,enamel);
    }
    if(handle){
      const pull=mesh(leaf,label+' round brass pull',new THREE.SphereGeometry(.019,12,8),brass,width*.72,.95,.045);pull.scale.z=.7;
      const stem=mesh(leaf,label+' brass pull stem',new THREE.CylinderGeometry(.007,.007,.032,10),brass,width*.72,.95,.028);stem.rotation.x=Math.PI/2;
    }
    batchChildren(leaf);return leaf;
  }
  function bodyCollider(doorId,name,leaf,localBounds){
    const solid={name,doorId,minY:floor+.008,maxY:floor+localBounds.max.y,enabled:true};
    colliders.push(solid);
    return {solid,leaf,localBounds};
  }
  function updateBounds(parts){
    for(const {solid,leaf,localBounds}of parts){
      const b=localBounds.clone().applyMatrix4(leaf.matrixWorld);
      Object.assign(solid,{minX:b.min.x,maxX:b.max.x,minY:b.min.y,maxY:b.max.y,minZ:b.min.z,maxZ:b.max.z});
    }
  }
  function controls(spec){
    const {id,roomId,name,assembly,parts,pose,anchors,center,normal,width,kind}=spec;
    const room=plan.rooms.find(r=>r.id===roomId);let targetOpen=false,phase=0,obstructions=0;
    const inside=p=>Boolean(p&&pointInPolygon(p.x,p.z,room.polygon));
    const inSweep=p=>{
      if(!p)return false;
      const dx=p.x-center[0],dz=p.z-center[1];
      const along=dx*normal[1]-dz*normal[0],outward=dx*normal[0]+dz*normal[1];
      if(kind==='folding')return Math.abs(along)<width/2+bodyRadius&&outward>-.26&&outward<.54;
      return Math.abs(along)<width/2+bodyRadius&&outward>-.92&&outward<.28;
    };
    const occupied=p=>inside(p)||inSweep(p);
    function setPose(value){
      phase=value;pose(value*value*(3-2*value));assembly.updateMatrixWorld(true);updateBounds(parts);
      // Folded or moving leaves must not sweep a collider through the player
      // and pin them against the jamb. Only the fully closed doorway is solid.
      for(const {solid}of parts)solid.enabled=phase===0;
      for(const anchor of anchors)anchor.node.getWorldPosition(anchor.position);
    }
    function setOpen(on){targetOpen=Boolean(on);setPose(targetOpen?1:0);}
    function update(p,dt){
      if(inside(p)&&!targetOpen){targetOpen=true;obstructions++;}
      if(!targetOpen&&phase>0&&occupied(p)){targetOpen=true;obstructions++;}
      const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
      const next=THREE.MathUtils.clamp(phase+(targetOpen?1:-1)*elapsed/.62,0,1);
      if(next!==phase)setPose(next);
    }
    const interactives=anchors.map((anchor,index)=>({
      id:id+(anchors.length>1?'-'+(index?'right':'left'):''),doorId:id,name,
      get x(){return anchor.position.x;},get y(){return anchor.position.y;},get z(){return anchor.position.z;},
      // Once folded, the pulls stay at the jambs. Approach a pull to close;
      // a visitor looking into the middle can still select the clothes rail.
      get range(){return targetOpen?(kind==='folding'?.58:1.60):1.18;},
      getPrompt:()=>targetOpen?'Close closet':'Open closet',
      activate(p){
        if(targetOpen&&occupied(p))return 'Step clear of the closet doors to close them.';
        targetOpen=!targetOpen;
      }
    }));
    // Jared keeps the child's closet open when the game starts. Other closets
    // retain their closed default; the same controls can still close this one.
    setOpen(roomId==='child-closet');
    return {id,roomId,name,kind,group:assembly,colliders:parts.map(p=>p.solid),interactives,
      inside,occupied,setOpen,update,
      getState:()=>({open:targetOpen,phase,obstructions,roomId,kind,center:[...center],normal:[...normal],width})};
  }
  function folding(roomId,openingId,name,normal){
    const o=opening(openingId),assembly=new THREE.Group();assembly.name=name+' folding doors';
    assembly.position.set(o.x,floor,o.z);assembly.rotation.y=normal[1]>0?0:Math.PI;group.add(assembly);
    const half=o.width/2-.015,span=half/2,id=roomId+'-doors',pairs=[],parts=[],anchors=[];
    for(const side of [-1,1]){
      const pair=new THREE.Group();pair.position.x=side*half;pair.scale.x=-side;assembly.add(pair);
      const firstPivot=new THREE.Group();pair.add(firstPivot);
      const outer=panel(span,o.height,name+' outer folding leaf',true);firstPivot.add(outer);
      const secondPivot=new THREE.Group();secondPivot.position.x=span;firstPivot.add(secondPivot);
      const inner=panel(span,o.height,name+' inner folding leaf');secondPivot.add(inner);
      pairs.push({firstPivot,secondPivot});
      for(const leaf of [outer,inner])parts.push(bodyCollider(id,name+' folding door leaf',leaf,
        new THREE.Box3(new THREE.Vector3(.0015,.011,-.014),new THREE.Vector3(span-.0015,o.height-.011,.014))));
      const node=new THREE.Object3D();node.position.set(span*.72,.95,.045);outer.add(node);anchors.push({node,position:new THREE.Vector3()});
      for(const y of [.24,1.01,1.80]){
        const hinge=mesh(firstPivot,name+' small folding hinge',new THREE.CylinderGeometry(.004,.004,.055,8),brass,span,y,.017);hinge.castShadow=false;
      }
    }
    box(assembly,name+' slim upper sliding track',o.width-.012,.017,.035,0,o.height-.005,0,trackMetal);
    for(const side of [-1,1])box(assembly,name+' narrow jamb stop',.010,o.height,.020,side*(o.width/2-.005),o.height/2,-.016,enamel);
    const pose=t=>{for(const pair of pairs){const a=t*Math.PI*86/180;pair.firstPivot.rotation.y=-a;pair.secondPivot.rotation.y=2*a;}};
    doors.push(controls({id,roomId,name,assembly,parts,pose,anchors,center:[o.x,o.z],normal,width:o.width,kind:'folding'}));
  }
  folding('child-closet','child-closet-entry','Child closet',[0,1]);
  folding('office-closet','office-closet-entry','Office closet',[0,-1]);

  // The deeper upper closet uses an inward-opening leaf. Derive its side
  // from the room polygon so the relocated west closet still clears the hall.
  {
    const roomId='upper-closet',o=opening('upper-closet-entry'),id=roomId+'-door',name='Upper hall closet';
    const room=plan.rooms.find(r=>r.id===roomId),inwardSign=pointInPolygon(o.x+.20,o.z,room.polygon)?1:-1;
    const assembly=new THREE.Group();assembly.name=name+' doorway';group.add(assembly);
    const leaf=makeLeaf(o.width,o.height,'upper hall closet',true);
    leaf.position.set(o.x+.008*inwardSign,floor,o.z-o.width/2+.005);assembly.add(leaf);
    const w=o.width-.008,localBounds=new THREE.Box3(new THREE.Vector3(-w,0,0),new THREE.Vector3(0,o.height,.039));
    const parts=[bodyCollider(id,name+' swinging door leaf',leaf,localBounds)];
    const node=new THREE.Object3D();node.position.set(-w+.060,.925,-.052*inwardSign);leaf.add(node);
    const anchors=[{node,position:new THREE.Vector3()}];
    const pose=t=>{leaf.rotation.y=Math.PI/2+inwardSign*t*Math.PI/2;};
    doors.push(controls({id,roomId,name,assembly,parts,pose,anchors,center:[o.x,o.z],normal:[-inwardSign,0],width:o.width,kind:'hinged'}));
  }
  const byRoom=new Map(doors.map(door=>[door.roomId,door]));
  group.userData={roomIds:doors.map(door=>door.roomId),eras:[1981,1987],
    note:'Requested closet doors fit the existing openings. Paneled folding leaves and inward upper-closet swing are inferred construction details.'};
  return {group,doors,interactives:doors.flatMap(door=>door.interactives),
    setOpen(roomId,on){byRoom.get(roomId)?.setOpen(on);},
    setAllOpen(on){for(const door of doors)door.setOpen(on);},
    ensureExit(p){for(const door of doors)if(door.inside(p))door.setOpen(true);},
    update(p,dt){for(const door of doors)door.update(p,dt);},
    getState:()=>doors.map(door=>door.getState())};
}
