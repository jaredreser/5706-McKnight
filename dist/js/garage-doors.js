/* The detached garage stays in its calibrated northwest position. IMG_0045
 * shows a pale sectional door with four small dark lights in an upper section.
 * The photograph resolves one leaf; the existing matching second bay receives
 * the same treatment. Hardware and operating mechanism are interpretations. */
export function buildGarageDoors(THREE,site,garageInfo){
  const group=new THREE.Group();group.name='Working photographed garage doors';
  const colliders=[],interactives=[],leaves=[],buttonLights=[];
  const front=garageInfo.frontZ,floor=garageInfo.floorY;
  const sectionCount=4,windowRow=2,windowsPerDoor=4,bendRadius=.22;
  const duration=2.6,epsilon=1e-7;
  const material=(name,color,options={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.75,...options});m.name=name;return m;};
  const mat={
    paint:material('Garage door aged cream paint',0xe6e1d4),
    inset:material('Garage door shallow cream recess',0xd3cebf,{roughness:.80}),
    seal:material('Garage door fine rubber seals',0x3c403b,{roughness:.94}),
    glass:material('Garage door four dark glazed lights',0x344443,{roughness:.24,metalness:.10,transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide}),
    metal:material('Garage door satin galvanized fittings',0x8c918c,{roughness:.45,metalness:.65}),
    button:material('Garage door black push button',0x252b28,{roughness:.46}),
    indicator:material('Garage push button position light',0x548c56,{roughness:.40,emissive:0x548c56,emissiveIntensity:.25}),
  };
  function mesh(parent,name,geometry,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(geometry,m);o.name=name;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
  }
  const box=(parent,name,w,h,d,x,y,z,m)=>mesh(parent,name,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function rod(parent,name,a,b,r,m){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const o=mesh(parent,name,new THREE.CylinderGeometry(r,r,direction.length(),8),m);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return o;
  }
  function batchSection(section){
    // The sections move independently, but their boards and metal fittings do
    // not. Merge opaque pieces within each section to keep mobile draw calls
    // low. Individual glass panes retain their aperture metadata and sorting.
    const batches=new Map(),originals=[];
    for(const child of section.children){
      if(!child.isMesh||child.userData.garageWindow||child.material.transparent)continue;
      child.updateMatrix();
      const key=child.material.uuid+'-'+Number(child.castShadow)+'-'+Number(child.receiveShadow);
      let batch=batches.get(key);
      if(!batch){batch={material:child.material,cast:child.castShadow,receive:child.receiveShadow,parts:[],positions:[],normals:[],uvs:[]};batches.set(key,batch);}
      const geometry=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
      geometry.applyMatrix4(child.matrix);
      const p=geometry.attributes.position,n=geometry.attributes.normal,uv=geometry.attributes.uv;
      for(let i=0;i<p.count;i++){
        batch.positions.push(p.getX(i),p.getY(i),p.getZ(i));
        batch.normals.push(n.getX(i),n.getY(i),n.getZ(i));
        batch.uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
      }
      batch.parts.push(child.name);geometry.dispose();originals.push(child);
    }
    for(const child of originals){section.remove(child);child.geometry.dispose();}
    for(const batch of batches.values()){
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));
      geometry.computeBoundingSphere();
      const combined=new THREE.Mesh(geometry,batch.material);combined.name=batch.parts[0];
      combined.castShadow=batch.cast;combined.receiveShadow=batch.receive;combined.userData.parts=batch.parts;section.add(combined);
    }
    section.userData.batchedOpaqueParts=originals.length;
  }
  for(const bay of garageInfo.doorways){
    // minX/maxX exclude 15 mm jamb clearance at both sides in the shell.
    const width=bay.maxX-bay.minX+.030,height=bay.clearHeight,sectionHeight=height/sectionCount;
    const leaf=new THREE.Group();leaf.name=bay.id+' moving sectional leaf';group.add(leaf);
    const sections=[],windows=[];
    for(let row=0;row<sectionCount;row++){
      const section=new THREE.Group();section.name=bay.id+' section '+(row+1);leaf.add(section);sections.push(section);
      const h=sectionHeight-.012,d=.045;
      if(row===windowRow){
        const edge=.15,gap=.135,lightWidth=(width-edge*2-gap*3)/windowsPerDoor,lightHeight=.265;
        // Build the wooden frame around the panes, never a solid panel behind
        // them. The dark glazing can be seen from both sides of the door.
        const rail=(h-lightHeight)/2;
        for(const side of [-1,1])box(section,'glazed section horizontal rail',width,rail,d,0,side*(lightHeight/2+rail/2),0,mat.paint);
        for(const side of [-1,1])box(section,'glazed section end stile',edge,lightHeight,d,side*(width/2-edge/2),0,0,mat.paint);
        for(let col=0;col<windowsPerDoor;col++){
          const x=-width/2+edge+lightWidth/2+col*(lightWidth+gap);
          if(col<windowsPerDoor-1)box(section,'glazed section intermediate stile',gap,lightHeight,d,x+lightWidth/2+gap/2,0,0,mat.paint);
          const pane=box(section,'garage window '+(col+1),lightWidth-.018,lightHeight-.018,.008,x,0,0,mat.glass);
          pane.castShadow=false;pane.userData={garageWindow:true,bayId:bay.id,column:col,section:row,width:lightWidth-.018,height:lightHeight-.018};
          for(const side of [-1,1]){
            box(section,'window thin top and bottom seal',lightWidth,.009,.013,x,side*(lightHeight/2-.0045),.001,mat.seal);
            box(section,'window thin side seal',.009,lightHeight-.018,.013,x+side*(lightWidth/2-.0045),0,.001,mat.seal);
          }
          windows.push(pane);
        }
      }else{
        box(section,'cream sectional door panel',width,h,d,0,0,0,mat.paint);
        for(let col=0;col<4;col++){
          const x=-width/2+(col+.5)*width/4,w=width/4-.105,ht=h-.095;
          // A shallow inner plane and surrounding edges read as the original
          // restrained paneling, without contemporary raised decorative doors.
          box(section,'shallow rectangular panel field',w,ht,.006,x,0,.025,mat.inset);
          for(const side of [-1,1]){
            box(section,'panel horizontal molding',w+.018,.013,.011,x,side*(ht/2+.004),.027,mat.paint);
            box(section,'panel vertical molding',.013,ht,.011,x+side*(w/2+.004),0,.027,mat.paint);
          }
        }
      }
      // Interior hinge plates and rollers travel with the individual sections.
      for(const side of [-1,1]){
        const x=side*(width/2-.045);
        box(section,'moving door hinge plate',.045,.10,.008,x,-h/2+.058,-.028,mat.metal);
        rod(section,'moving garage roller axle',[x,-h/2+.043,-.038],[side*(width/2+.06),-h/2+.043,-.038],.011,mat.metal);
      }
      if(row===0)box(section,'moving garage door bottom seal',width,.020,.052,0,-sectionHeight/2+.011,0,mat.seal);
      if(row===1){
        for(const side of [-1,1])rod(section,'garage door handle fixing',[side*.065,-.06,.023],[side*.065,-.06,.061],.008,mat.metal);
        rod(section,'garage door lift handle',[-.065,-.06,.061],[.065,-.06,.061],.011,mat.metal);
      }
      batchSection(section);
    }
    const collider={name:bay.id+' movable garage door',garageDoorId:bay.id,
      minX:bay.minX-.012,maxX:bay.maxX+.012,minZ:front-.105,maxZ:front+.065,
      minY:floor,maxY:floor+height,enabled:false};
    colliders.push(collider);
    const verticalLength=height+.16-bendRadius,curveLength=bendRadius*Math.PI/2;
    // Roller path rises just inside the opening and curves under the existing
    // overhead tracks. Solving each panel's chord length keeps every section
    // rigid while its two hinges travel through the curved part of the track.
    function point(s){
      if(s<=verticalLength)return new THREE.Vector3(bay.centerX,floor+s,front-.02);
      const along=s-verticalLength;
      if(along<curveLength){const a=along/bendRadius;return new THREE.Vector3(bay.centerX,floor+verticalLength+Math.sin(a)*bendRadius,front-.02-(1-Math.cos(a))*bendRadius);}
      return new THREE.Vector3(bay.centerX,floor+height+.16,front-.02-bendRadius-(along-curveLength));
    }
    function pose(openness){
      let s=openness*(verticalLength+curveLength),p0=point(s);
      for(const section of sections){
        let low=s+sectionHeight,high=s+sectionHeight+bendRadius*Math.PI;
        for(let k=0;k<30;k++){const middle=(low+high)/2;if(point(middle).distanceTo(p0)<sectionHeight)low=middle;else high=middle;}
        const next=(low+high)/2,p1=point(next),direction=p1.clone().sub(p0).normalize();
        section.position.copy(p0).add(p1).multiplyScalar(.5);
        section.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
        s=next;p0=p1;
      }
      const bottom=point(openness*(verticalLength+curveLength));
      collider.enabled=openness<1-epsilon;
      collider.minY=Math.max(floor,bottom.y-.027);collider.maxY=floor+height+.19;
      leaf.userData.openness=openness;
    }
    leaves.push({id:bay.id,group:leaf,sections,windows,pose,collider,width,height});
  }
  let openness=1,targetOpen=true,wasObstructed=false,obstructionCount=0;
  const openingZones=garageInfo.doorways.map(bay=>({id:bay.id,minX:bay.minX-.12,maxX:bay.maxX+.12,minZ:front-.48,maxZ:front+.48,minY:floor,maxY:floor+bay.clearHeight}));
  function getState(){return {open:openness>=1-epsilon,closed:openness<=epsilon,targetOpen,openness,moving:Math.abs(openness-(targetOpen?1:0))>epsilon,
    phase:openness>=1-epsilon?'open':openness<=epsilon?'closed':targetOpen?'opening':'closing',obstructed:wasObstructed,obstructionCount,windowsPerDoor};}
  function applyPose(){
    for(const leaf of leaves)leaf.pose(openness);
    const color=targetOpen?0x548c56:0xb68138;
    for(const light of buttonLights){light.material.color.setHex(color);light.material.emissive.setHex(color);}
    group.userData.state=getState();
  }
  function setOpen(open,options={}){
    targetOpen=!!open;wasObstructed=false;
    if(options.immediate)openness=targetOpen?1:0;
    applyPose();return getState();
  }
  function toggle(){return setOpen(!targetOpen);}
  function update(dt,{occupied=false}={}){
    const before=openness,previousTarget=targetOpen;
    wasObstructed=false;
    if(!targetOpen&&openness>epsilon){
      const obstructed=typeof occupied==='function'?openingZones.some(occupied):occupied;
      if(obstructed){targetOpen=true;wasObstructed=true;obstructionCount++;}
    }
    const desired=targetOpen?1:0,step=Math.max(0,Number.isFinite(dt)?dt:0)/duration;
    openness=targetOpen?Math.min(desired,openness+step):Math.max(desired,openness-step);
    if(Math.abs(openness-desired)<epsilon)openness=desired;
    if(openness!==before||targetOpen!==previousTarget)applyPose();else group.userData.state=getState();
    return getState();
  }
  for(const inside of [false,true]){
    const sign=inside?-1:1,buttonGroup=new THREE.Group();buttonGroup.name=inside?'Inside garage push button':'Outside garage push button';
    buttonGroup.position.set(garageInfo.centerX,floor+1.15,inside?front-garageInfo.wallThickness-.047:front+.154);
    if(inside)buttonGroup.rotation.y=Math.PI;
    group.add(buttonGroup);
    box(buttonGroup,'garage push button ivory wall plate',.13,.23,.027,0,0,0,mat.paint);
    box(buttonGroup,'garage push button inset backing',.087,.151,.016,0,.005,.019,mat.metal);
    const push=mesh(buttonGroup,'round garage operating button',new THREE.CylinderGeometry(.027,.027,.022,20),mat.button,0,.012,.037);push.rotation.x=Math.PI/2;
    const indicator=mesh(buttonGroup,'garage door indicator',new THREE.SphereGeometry(.007,8,6),mat.indicator.clone(),0,-.046,.033);buttonLights.push(indicator);
    // Small embossed up/down triangles make the physical control readable.
    for(const side of [-1,1]){
      const shape=new THREE.Shape();shape.moveTo(-.012,0);shape.lineTo(.012,0);shape.lineTo(0,side*.013);shape.closePath();
      const arrow=mesh(buttonGroup,'garage button embossed arrow',new THREE.ShapeGeometry(shape),mat.button,0,side>0?.074:-.088,.015);arrow.castShadow=false;
    }
    const id=inside?'garage-door-button-inside':'garage-door-button-outside';
    interactives.push({id,name:'Garage doors',x:garageInfo.centerX,y:floor+1.15,z:buttonGroup.position.z+sign*.060,range:1.7,
      getPrompt:()=>targetOpen?'Close garage doors':'Open garage doors',
      activate:()=>{toggle();return targetOpen?'Opening garage doors.':'Closing garage doors.';}});
    buttonGroup.userData={id,inside,physicalControl:true};
  }
  group.userData.photoReference={source:'IMG_0045.jpeg',windowsPerDoor,windowSection:windowRow+1,
    description:'Four dark rectangular lights in an upper section of the pale garage door; paired doors use the same photographed treatment.',
    uncertain:'The photo resolves one leaf from the driveway. The matching second leaf and operating hardware are interpreted within the existing detached two-bay garage.',
    initialState:'open',eraAssignment:[1982,1986],footprintChanged:false};
  applyPose();
  return {group,colliders,interactives,openingZones,leaves,setOpen,toggle,update,isOpen:()=>openness>=1-epsilon,getState};
}
