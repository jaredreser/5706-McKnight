// Detail the hall seen through the four front-door lights. All dimensions
// below are in metres. The door slab pivots independently of the jambs.
export function buildEntranceHall(THREE,{plan,trim,wallsGroup,headerGroup,ceilingGroup,colliders,addMesh,batchChildren}){
  const {west,east,front,end,closetBack,axis,lightZ,closetWidth:width,closetHeight:height}=plan.entrance;
  const floor=plan.floorY,top=plan.wallTop,half=plan.wallThickness/2;
  function finish(name,color,roughness=.72,metalness=0,extra={}){
    return new THREE.MeshStandardMaterial({name,color,roughness,metalness,...extra});
  }
  const enamel=finish('Hall closet creamy enamel',0xeee7d9,.54);
  const chamfer=finish('Hall closet panel bevel',0xd7cebc,.61);
  const reveal=finish('Hall joinery shadow line',0x776758,.92);
  const lining=finish('Hall door lining in shadow',0xc6beac,.82);
  const brass=finish('Aged brass closet hardware',0x78542d,.29,.68);
  const dark=finish('Antique bronze canopy and roses',0x473625,.37,.58);
  const crown=finish('Hall crown satin white',0xf6f1e7,.61,0,{side:THREE.DoubleSide});
  const milk=finish('Hall fixture opal diffuser',0xc8c4b5,.42,.04);
  const crystal=finish('Hall pressed glass',0xc7ccc5,.12,.20,{
    flatShading:true,transparent:true,opacity:.62,depthWrite:false,
  });
  function box(parent,name,m,x,y,z,w,h,d){
    const obj=addMesh(name,new THREE.BoxGeometry(w,h,d),m,parent);
    obj.position.set(x,y,z);return obj;
  }
  function cylinder(parent,name,m,x,y,z,r1,r2,length,horizontal=false){
    const obj=addMesh(name,new THREE.CylinderGeometry(r1,r2,length,32),m,parent);
    obj.position.set(x,y,z);if(horizontal)obj.rotation.x=Math.PI/2;return obj;
  }
  function ball(parent,name,m,x,y,z,r,stretch=1){
    const obj=addMesh(name,new THREE.SphereGeometry(r,24,14),m,parent);
    obj.position.set(x,y,z);obj.scale.z=stretch;return obj;
  }

  // Each row continues around the corners with a mitred joint. The lower
  // lip, ogee, small fillet and upper step catch light at different angles.
  const profile=[[0,.101],[.012,.101],[.014,.097],[.014,.090],[.022,.089],
    [.028,.084],[.030,.078],[.029,.073],[.022,.067],[.024,.063],
    [.034,.061],[.039,.053],[.042,.044],[.046,.036],[.054,.030],
    [.067,.026],[.074,.026],[.074,.019],[.084,.018],[.087,.014],[.087,0]];
  const perimeter=([inset,drop])=>{
    const a=west+half+inset,b=east-half-inset,c=end+half+inset,d=front-inset,y=top-drop;
    return [[a,y,c],[b,y,c],[b,y,d],[a,y,d]];
  };
  const crownVerts=[];
  for(let i=1;i<profile.length;i++){
    const a=perimeter(profile[i-1]),b=perimeter(profile[i]);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      crownVerts.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j]);
    }
  }
  function facets(parent,name,mat,verts){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
    geo.computeVertexNormals();return addMesh(name,geo,mat,parent);
  }
  facets(ceilingGroup,'foyer continuous profiled crown molding',crown,crownVerts);

  // Pressed glass bowl with a diamond-cut band above a fluted lower bowl.
  // Its dark scalloped ceiling plate and small drop finial are from IMG_0098.
  const lamp=(name,m,drop,r1,r2,h)=>cylinder(ceilingGroup,'foyer '+name,m,axis,top-drop,lightZ,r1,r2,h);
  lamp('bronze canopy',dark,.011,.081,.079,.022);
  lamp('rolled canopy lip',brass,.024,.079,.075,.006);
  lamp('stepped canopy',dark,.036,.075,.047,.018);
  lamp('canopy neck',dark,.051,.046,.046,.017);
  lamp('shade collar',brass,.062,.052,.054,.007);
  lamp('glass rim',crystal,.073,.064,.065,.012);
  const diffuser=ball(ceilingGroup,'foyer opal core',milk,axis,top-.124,lightZ,.076);
  diffuser.scale.y=.9;
  const rows=[
    [.060,.064,0],[.067,.078,0],[.083,.087,.5],[.096,.097,0],[.109,.103,.5],
    [.125,.105,0],[.132,.108,0],[.139,.105,0],[.15,.101,0],[.165,.088,0],
    [.187,.060,0],[.197,.033,0],[.201,.012,0],
  ];
  const verts=[],steps=48;
  function point(row,i){
    const [drop,r,shift]=rows[row],a=(i+shift)*2*Math.PI/steps;
    const radius=r+((i%2===0?1:-1)*(row>7?.004:row>1&&row<6?.0025:0));
    return [axis+Math.cos(a)*radius,top-drop,lightZ+Math.sin(a)*radius];
  }
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<steps;i++){
    const a=point(j,i),b=point(j,i+1),c=point(j+1,i+1),d=point(j+1,i);
    if(j%2)verts.push(...a,...b,...d,...b,...c,...d);
    else verts.push(...a,...b,...c,...a,...c,...d);
  }
  facets(ceilingGroup,'foyer faceted glass bowl',crystal,verts).castShadow=false;
  lamp('bottom cap',brass,.202,.021,.009,.009);
  lamp('finial stem',dark,.215,.007,.006,.018);
  ball(ceilingGroup,'foyer brass drop finial',brass,axis,top-.228,lightZ,.010);

  // A stepped stop and a small round bead run along the three cased
  // passages. Both cutaway and walking views share the same clear gaps.
  for(const wall of plan.walls)for(const opening of wall.openings){
    if(!['living-entry','family-entry','hall-junction'].includes(opening.id))continue;
    const normal=wall.a[0]===west?1:-1;
    const x=wall.a[0]+normal*(half+.027),mid=wall.a[1]+opening.center;
    const head=floor+opening.height,hw=opening.width/2;
    for(const side of [-1,1]){
      box(wallsGroup,opening.id+' casing bead',trim,x,floor+opening.height/2,mid+side*(hw+.046),.009,opening.height,.012);
      box(wallsGroup,opening.id+' jamb lining',lining,wall.a[0],floor+opening.height/2,mid+side*(hw-.003),half*2+.002,opening.height,.007);
    }
    box(headerGroup,opening.id+' header lining',lining,wall.a[0],head-.003,mid,half*2+.006,.007,opening.width);
    box(headerGroup,opening.id+' head bead',trim,x,head+.046,mid,.009,.012,opening.width+.104);
  }

  const left=axis-width/2,right=axis+width/2,face=end+half;
  for(const [sign,x] of [[-1,left],[1,right]]){
    box(wallsGroup,'hall closet frame quirk',chamfer,x+sign*.010,floor+height/2,face+.025,.007,height,.005);
    box(wallsGroup,'hall closet stepped casing',trim,x+sign*.048,floor+height/2,face+.024,.016,height,.013);
    box(wallsGroup,'hall closet stop',trim,x-sign*.007,floor+height/2,end+.041,.015,height,.014);
  }
  box(headerGroup,'hall closet stepped lintel',trim,axis,floor+height+.048,face+.024,width+.112,.016,.013);
  box(headerGroup,'hall closet top stop',trim,axis,floor+height-.006,end+.041,width-.032,.013,.014);
  // Both interior closet doors use this moulding profile and knob.
  function makeLeaf(width,height,location,rightHinge=false){
    const door=new THREE.Group();door.name='hinged six-panel '+location;
    const leafWidth=width-.008,thick=.039;
    box(door,location+' six-panel leaf',enamel,leafWidth/2,height/2+.003,thick/2,leafWidth,height-.017,thick);
    // Four mitred bevels surround each inset. The little square panels are
    // over two long, narrow panels and a shorter pair at the foot.
    function bevel(name,m,x,y,w,h,border,z0,z1){
      const rect=(inset,z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sy])=>[x+sx*(w/2-inset),y+sy*(h/2-inset),z]);
      const a=rect(0,z0),b=rect(border,z1),tri=[];
      for(let i=0;i<4;i++){
        const k=(i+1)%4;tri.push(...a[i],...a[k],...b[k],...a[i],...b[k],...b[i]);
      }
      facets(door,name,m,tri);
    }
    for(const [name,lo,hi] of [['upper',1.729,1.908],['middle',.892,1.631],['lower',.155,.715]]){
      for(const sign of [-1,1]){
        const x=leafWidth/2+sign*(.119+(width-.61)/4),y=(lo+hi)/2,w=.147+(width-.61)/2,h=hi-lo;
        bevel('closet '+name+' outer molded bead',enamel,x,y,w,h,.009,thick+.0004,thick+.010);
        bevel('closet '+name+' recessed bevel',chamfer,x,y,w-.018,h-.018,.013,thick+.010,thick+.001);
        bevel('closet '+name+' fine line',reveal,x,y,w-.044,h-.044,.003,thick+.001,thick+.002);
        bevel('closet '+name+' raised bevel',enamel,x,y,w-.050,h-.050,.009,thick+.002,thick+.007);
        box(door,'closet '+name+' panel field',enamel,x,y,thick+.0035,w-.068,h-.068,.007);
      }
    }
    const hinge=rightHinge?leafWidth-.001:.001;
    for(const y of [.215,.995,1.79]){
      cylinder(door,'brass closet hinge',brass,hinge,y,thick,.006,.006,.087);
      cylinder(door,'hinge painted barrel',trim,hinge,y,thick,.0065,.0065,.072);
    }
    const knobX=rightHinge?.060:leafWidth-.060,knobY=.925;
    for(const sign of [-1,1]){
      const knob=(label,m,dist,r,h)=>cylinder(door,'closet '+label,m,knobX,knobY,thick/2+sign*(thick/2+dist),r,r,h,true);
      knob('rose',dark,.005,.049,.010);knob('brass face',brass,.012,.041,.006);
      knob('stem',dark,.023,.016,.028);
      ball(door,'closet round brass knob',brass,knobX,knobY,thick/2+sign*(thick/2+.052),.033,.91);
    }
    // Merge in hinge-local coordinates before placing the pivot in the hall.
    batchChildren(door);
    if(rightHinge)for(const child of door.children)child.geometry.translate(-leafWidth,0,0);
    return door;
  }
  const door=makeLeaf(width,height,'hall closet');
  const hingeX=left+.004,hingeZ=end-.009,leafWidth=width-.008,thick=.039;
  door.position.set(hingeX,floor,hingeZ);
  // Keep the closet closed in the view from the street. Only the knob
  // interaction moves it. A visitor can always leave the closet.
  const collider={name:'hall closet door',minY:floor,maxY:floor+height,enabled:true};
  colliders.push(collider);
  let t=0,open=false;
  function pose(value){
    t=value;const angle=Math.PI/2*t*t*(3-2*t);
    door.rotation.y=angle;
    door.updateMatrixWorld(true);
    collider.minX=hingeX;
    collider.maxX=hingeX+leafWidth*Math.cos(angle)+thick*Math.sin(angle);
    collider.minZ=hingeZ-leafWidth*Math.sin(angle);
    collider.maxZ=hingeZ+thick*Math.cos(angle);
    collider.enabled=t===0;
  }
  function setOpen(value){
    open=!!value;pose(open?1:0);
  }
  function occupied(walker){
    return walker&&walker.x>west&&walker.x<east&&walker.z>closetBack&&walker.z<end+.26;
  }
  function update(walker,dt){
    if(occupied(walker))open=true;
    const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
    const next=Math.max(0,Math.min(1,t+(open?1:-1)*elapsed/.48));
    if(next!==t)pose(next);
  }
  setOpen(false);
  const target={
    id:'entry-closet',name:'Hall closet',x:hingeX+leafWidth-.060,y:floor+.925,z:face+.026,range:1.16,
    getPrompt:()=>open?'Close closet':'Open closet',
    activate(walker){
      if(open&&occupied(walker))return 'Step into the hall to close the closet.';
      open=!open;
    }
  };
  return {door,setOpen,update,occupied,interactives:[target],collider,makeLeaf};
}
