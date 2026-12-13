// IMG_0110. A smooth, inflated inner tube with a clock and a hand-lettered board.
export function drivewayTimeMachine(T,kit,{makeItem,box,cylinder,torus,rod,floorY},travel){
  const x=-9.26,z=4.55;
  const p=makeItem('driveway-time-machine','Time Machine',x,z,1.46,2.12,1.07,{
    roomId:'driveway',category:'toy',symbol:'time-machine',sourcePhotos:['IMG_0110.jpeg'],bottom:.018,eras:[1987],
    notes:'Smooth dark inner tube on a small wheeled timber frame, a clock and childlike chalk lettering. A linked bicycle handlebar, fork and front wheel steer together. Jared confirms this toy was absent in 1981 and can now be driven by the child before traveling to 2026.'});
  const rubber=kit.material('Inflated charcoal rubber',0x242126,{roughness:.41});
  const edge=kit.material('Faint vulcanized seam',0x353036,{roughness:.56});
  const red=kit.material('Red enamel alarm clock',0xa02d24,{roughness:.29,metalness:.19});
  const ivory=kit.material('Enamel clock face',0xffefcc,{roughness:.48});
  const black=kit.material('Dark clock hands',0x231f22);
  const metal=kit.material('Brass clock hardware',0xdaa95b,{roughness:.29,metalness:.68});
  const timber=kit.material('Sign wood',0xa2744a);
  const chrome=kit.material('Time Machine bicycle steering chrome',0xb8c1c2,{metalness:.75,roughness:.30,wood:false});
  const frameWood=kit.material('Time Machine little timber cart frame',0x9f7953,{roughness:.88});
  const ring=kit.mesh(p,'Smooth black inner tube',new T.TorusGeometry(.518,.195,36,88),rubber,0,.339,0);
  ring.rotation.x=-Math.PI/2;ring.scale.z=.927;
  for(const side of [-1,1]){
    const seam=kit.mesh(p,'Rubber mold line',new T.TorusGeometry(.712,.0022,6,88),edge,0,.339+side*.023,0);
    seam.rotation.x=-Math.PI/2;
  }
  rod(p,'Inner tube valve',[.24,.38,.24],[.193,.407,.193],.011,rubber);
  for(const side of [-1,1]){
    box(p,'Timber cart side rail',.075,.065,1.30,side*.40,.11,-.05,frameWood);
    const rearWheel=torus(p,'Small rear cart rubber wheel',.112,.024,side*.57,.13,.40,rubber,false,28);rearWheel.rotation.y=Math.PI/2;
    const hub=cylinder(p,'Rear cart wheel hub',.033,.033,.073,side*.57,.13,.40,chrome,16);hub.rotation.z=Math.PI/2;
  }
  rod(p,'Rear cart axle',[-.61,.13,.40],[.61,.13,.40],.016,chrome);
  box(p,'Timber cart front crossbar',.88,.065,.09,0,.11,-.62,frameWood);
  box(p,'Timber cart rear crossbar',.88,.065,.09,0,.11,.48,frameWood);
  const clock=new T.Group();p.add(clock);clock.position.set(0,.704,-.456);clock.rotation.x=-.37;
  function disc(name,r,h,z,m){
    const mesh=cylinder(clock,name,r,r,h,0,0,z,m,64);mesh.rotation.x=Math.PI/2;return mesh;
  }
  disc('Alarm clock shell',.182,.112,0,red);disc('Cream dial',.166,.012,.056,ivory);
  torus(clock,'Polished rim',.170,.009,0,0,.064,metal,false,64);
  for(const s of [-1,1]){
    rod(clock,'Short clock foot',[s*.086,-.124,0],[s*.108,-.201,0],.012,metal);
    rod(clock,'Alarm bell stem',[s*.09,.119,0],[s*.132,.202,0],.008,metal);
    const bell=kit.mesh(clock,'Twin alarm bell',new T.SphereGeometry(.068,28,14,0,Math.PI*2,0,Math.PI/2),red,s*.117,.171,0);
    bell.scale.y=.76;bell.rotation.z=-s*.55;
  }
  rod(clock,'Striker',[0,.163,0],[0,.220,0],.006,metal);
  box(clock,'Alarm hammer',.068,.017,.022,0,.22,0,metal);
  function ink(name,width,height,draw){
    const mat=kit.material(name,0xffffff,{roughness:.72});
    if(!mat.map&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const c=canvas.getContext('2d');draw(c);mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
    }
    return mat;
  }
  const dial=ink('Twelve numeral dial',512,512,c=>{
    c.fillStyle='#fff0cc';c.fillRect(0,0,512,512);c.translate(256,256);c.fillStyle='#27211e';c.font='bold 60px serif';c.textAlign='center';c.textBaseline='middle';
    for(let k=0;k<60;k++){
      c.save();c.rotate(k*Math.PI/30);c.fillRect(k%5?-1:-3,-247,k%5?2:6,k%5?11:21);c.restore();
      if(!(k%5))c.fillText(String(k/5||12),189*Math.sin(k*Math.PI/30),-189*Math.cos(k*Math.PI/30)+3);
    }
  });
  kit.mesh(clock,'Numbered clock face',new T.CircleGeometry(.164,64),dial,0,0,.0635);
  for(const [angle,len,width,m,h] of [[-1,.082,.014,black,.067],[1.05,.116,.010,black,.071],[3.32,.128,.004,red,.075]]){
    box(clock,'Clock hand',width,len,.004,Math.sin(angle)*len/2,Math.cos(angle)*len/2,h,m).rotation.z=-angle;
  }
  disc('Pivot',.012,.013,.076,metal);
  const label=ink('Time Machine child handwriting in white chalk',768,204,c=>{
    c.fillStyle='#26362e';c.fillRect(0,0,768,204);
    let seed=5706;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<1700;i++){c.fillStyle=`rgba(218,224,205,${.015+random()*.035})`;c.fillRect(random()*768,random()*204,1+random()*2,1+random()*2);}
    // Draw uneven letter strokes directly, so this never becomes a typeset
    // serif label when the browser has a different set of installed fonts.
    const glyphs={
      T:[.74,[[.02,.04],[.75,.02]],[[.39,.03],[.35,.98]]],
      i:[.23,[[.12,.38],[.10,.97]],[[.12,.16],[.13,.18]]],
      m:[.86,[[.02,.98],[.05,.37],[.07,.61],[.24,.36],[.40,.44],[.40,.99]],[[.40,.62],[.58,.36],[.77,.43],[.81,.99]]],
      e:[.58,[[.04,.65],[.50,.60],[.47,.43],[.31,.35],[.13,.41],[.04,.63],[.08,.85],[.26,.98],[.49,.91]]],
      M:[.86,[[.03,.98],[.04,.03],[.44,.64],[.82,.01],[.83,.98]]],
      a:[.60,[[.49,.51],[.35,.38],[.17,.39],[.06,.59],[.08,.85],[.22,.97],[.43,.86],[.50,.59]],[[.50,.38],[.50,.96],[.60,.94]]],
      c:[.58,[[.51,.44],[.35,.35],[.17,.41],[.06,.60],[.06,.81],[.22,.97],[.46,.92]]],
      h:[.60,[[.08,.02],[.04,.98]],[[.05,.61],[.23,.38],[.40,.40],[.50,.54],[.52,.98]]],
      n:[.61,[[.06,.98],[.05,.39],[.08,.60],[.25,.37],[.44,.42],[.51,.58],[.52,.99]]],
    };
    const word='Time Machine',scale=83,spacing=12,total=[...word].reduce((n,letter)=>n+(letter===' '?.36:glyphs[letter][0])*scale+spacing,0)-spacing;
    let left=(768-total)/2;
    c.lineCap='round';c.lineJoin='round';
    for(const [index,letter]of [...word].entries()){
      if(letter===' '){left+=.36*scale+spacing;continue;}
      const [width,...strokes]=glyphs[letter];c.save();c.translate(left,54+Math.sin(index*2.3)*8);c.rotate(Math.sin(index*1.7)*.055);
      for(const stroke of strokes)for(let pass=0;pass<3;pass++){
        c.strokeStyle=pass===0?'rgba(246,242,219,.72)':'rgba(255,252,232,.25)';c.lineWidth=pass===0?6.3:3.6;
        c.beginPath();stroke.forEach(([px,py],i)=>{const xx=px*scale+(random()-.5)*2.0,yy=py*scale+(random()-.5)*2.0;i?c.lineTo(xx,yy):c.moveTo(xx,yy);});c.stroke();
      }
      c.restore();left+=width*scale+spacing;
    }
  });
  const board=new T.Group();p.add(board);board.position.set(0,.476,.66);board.rotation.x=-.68;
  box(board,'Painted plywood board',.604,.166,.017,0,0,0,timber);
  kit.mesh(board,'Time Machine sign',new T.PlaneGeometry(.595,.158),label,0,0,.009);
  // The bicycle fork and handlebar are one isolated moving assembly. The kit
  // may batch its materials, but bindModel below restores a common pivot.
  const steering=new T.Group();steering.name='Time Machine linked bicycle steering';p.add(steering);
  const steeringPivot=new T.Vector3(0,.288,-.88);
  rod(p,'Steering head support',[0,.11,-.60],[0,.58,-.82],.029,frameWood);
  rod(steering,'Bicycle steering stem',[0,.28,-.88],[0,.79,-.78],.020,chrome);
  rod(steering,'Bicycle handlebar rise',[0,.79,-.78],[0,.86,-.67],.018,chrome);
  rod(steering,'Bicycle swept handlebar left',[0,.86,-.67],[-.25,.83,-.58],.016,chrome);
  rod(steering,'Bicycle swept handlebar right',[0,.86,-.67],[.25,.83,-.58],.016,chrome);
  for(const side of [-1,1]){
    rod(steering,'Black bicycle handle grip',[side*.20,.83,-.58],[side*.34,.82,-.56],.026,rubber,.026,16);
    rod(steering,'Bicycle fork blade',[side*.043,.55,-.83],[side*.043,.22,-.92],.013,chrome);
  }
  rod(steering,'Bicycle front wheel axle',[-.068,.22,-.92],[.068,.22,-.92],.011,chrome);
  const frontWheel=torus(steering,'Steerable bicycle front tire',.195,.025,0,.22,-.92,rubber,false,36);frontWheel.rotation.y=Math.PI/2;
  const wheelRim=torus(steering,'Bicycle front metal wheel rim',.174,.009,0,.22,-.92,chrome,false,32);wheelRim.rotation.y=Math.PI/2;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;rod(steering,'Bicycle front wheel spoke',[0,.22,-.92],[0,.22+Math.sin(a)*.17,-.92+Math.cos(a)*.17],.0025,chrome);
  }
  p.traverse(mesh=>{if(mesh.isMesh)mesh.userData.motion='time-machine-body';});
  steering.traverse(mesh=>{if(mesh.isMesh)mesh.userData.motion='time-machine-steering';});
  const pose={x,y:floorY,z,yaw:0,steering:0},bounds=new T.Box3(),localBounds=new T.Box3();
  const solid={name:'Time Machine wheeled frame',itemId:'driveway-time-machine',type:'time-machine',eras:[1987],enabled:true};
  let movable=null,steeringRoot=null,riding=false,discovered=true,record=null;
  const isAvailable=year=>discovered&&kit.group.visible&&travel.year()===1987&&(year===undefined||year===1987);
  function updateBounds(){
    if(!movable)return;
    movable.updateMatrixWorld(true);bounds.setFromObject(movable);
    Object.assign(solid,{minX:bounds.min.x,maxX:bounds.max.x,minY:pose.y+.02,maxY:pose.y+.56,minZ:bounds.min.z,maxZ:bounds.max.z,enabled:isAvailable()&&!riding});
  }
  function setPose(next={}){
    for(const key of ['x','y','z','yaw'])if(Number.isFinite(next[key]))pose[key]=next[key];
    if(Number.isFinite(next.steering))pose.steering=Math.max(-.65,Math.min(.65,next.steering));
    if(movable){movable.position.set(pose.x,pose.y,pose.z);movable.rotation.y=pose.yaw;steeringRoot.rotation.y=pose.steering;updateBounds();}
    return {...pose};
  }
  function bindModel(model){
    if(movable)return;
    record=model.items.find(item=>item.id==='driveway-time-machine');
    movable=new T.Group();movable.name='Driveable childhood Time Machine';movable.userData={furnishingId:'driveway-time-machine',eras:[1987],keepColor:true};
    steeringRoot=new T.Group();steeringRoot.name='Linked front wheel fork and handlebars';steeringRoot.position.copy(steeringPivot);movable.add(steeringRoot);
    const inverse=p.matrixWorld.clone().invert();
    for(const mesh of [...model.group.children])if(mesh.userData.motion?.startsWith('time-machine-')){
      mesh.geometry.applyMatrix4(inverse).translate(0,.018,0);
      if(mesh.userData.motion==='time-machine-steering'){mesh.geometry.translate(-steeringPivot.x,-steeringPivot.y,-steeringPivot.z);steeringRoot.add(mesh);}
      else movable.add(mesh);
      mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
    }
    model.group.add(movable);movable.updateMatrixWorld(true);localBounds.setFromObject(movable);setPose(pose);
  }
  function syncEra(){if(movable)movable.visible=isAvailable();solid.enabled=isAvailable()&&!riding;if(record)record.active=discovered&&travel.year()===1987;}
  return {id:'driveway-travel',name:'Time Machine',kind:'time-machine',get x(){return pose.x;},get y(){return pose.y+.55;},get z(){return pose.z;},get yaw(){return pose.yaw;},get group(){return movable;},bounds,localBounds,colliders:[solid],
    width:1.46,length:2.12,wheelbase:1.32,radius:.78,eras:[1987],bindModel,setPose,getPose:()=>({...pose}),setSteering:value=>setPose({steering:value}),
    setRiding:on=>{riding=Boolean(on);if(movable)movable.userData.parked=!riding;solid.enabled=isAvailable()&&!riding;},
    syncEra,setDiscovered:value=>{discovered=Boolean(value);syncEra();},get discovered(){return discovered;},range:2.12,isAvailable,
    destinationYear:2026,seatedEyeHeight:.60,furnishingIds:['driveway-time-machine'],
    getPrompt:()=> 'Enter Time Machine',
    activate:()=>isAvailable()?travel.go(2026):null};
}
