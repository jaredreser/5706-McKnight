// Positive Z runs south. The house is northwest of the stop sign.
export function addStreetCorner(T,site,{group,box,addGeometry,collider,material,metal,Y}){
  const junction=site.neighborhood.junction;
  const x=junction.x-junction.width/2-1.25,sz=site.street.z1+1.25,hz=site.street.z0-1.25;
  const homeX=(site.house.main.x0+site.house.main.x1)/2;
  const yaw=Math.atan2(homeX-x,site.house.main.z1-sz);
  // Keep just the painted fixtures in color against the historical gray block.
  function paint(name,color,roughness=.49){
    const m=material(name,color,{roughness});
    m.userData.keepColor=true;
    return m;
  }
  const red=paint('Fire hydrant vermilion enamel',0xd32d1e);
  const stop=paint('Junction sign red rim',0xbf1d16);
  const green=paint('Enamel street name blades',0x075a45);
  const spec={stop:{x,z:sz,yaw,label:'STOP'},hydrant:{x,z:hz},blades:[]};
  function solid(name,geometry,m,px,py,pz,angle=0){
    geometry.rotateY(angle);geometry.translate(px,Y+py,pz);
    addGeometry(geometry,m,name);
  }
  function drum(name,r1,r2,h,y,m=red,segments=20,dx=0,dz=0){
    solid(name,new T.CylinderGeometry(r1,r2,h,segments),m,x+dx,y,hz+dz);
  }
  // Cast barrel, bell-shaped bonnet, flanged joints and three capped outlets.
  drum('Hydrant flared foot',.155,.192,.125,.0625);
  drum('Hydrant main casting',.123,.136,.60,.395);
  for(const [height,r] of [[.129,.164],[.174,.145],[.666,.165],[.705,.161]]){
    drum('Raised cast flange',r,r,.029,height);
  }
  const bonnet=[[.144,.711],[.133,.765],[.114,.796],[.077,.824],[.05,.831],[0,.831]];
  solid('Hydrant domed bonnet',new T.LatheGeometry(bonnet.map(p=>new T.Vector2(...p)),24),red,x,0,hz);
  drum('Crown nut',.045,.047,.054,.851,red,5);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    drum('Red flange bolt',.012,.012,.024,.727,red,6,.147*Math.cos(a),.147*Math.sin(a));
  }
  for(const angle of [-Math.PI/2,0,Math.PI/2]){
    const radius=angle===0?.089:.068;
    for(const [distance,r,depth,sides] of [[.15,radius,.111,16],[.201,radius+.012,.032,16],[.226,radius*.85,.029,16],[.255,.027,.033,5]]){
      const cylinder=new T.CylinderGeometry(r,r,depth,sides);cylinder.rotateX(Math.PI/2);
      solid('Hydrant outlet and cap',cylinder,red,x+Math.sin(angle)*distance,.461,hz+Math.cos(angle)*distance,angle);
    }
    const chain=new T.CatmullRomCurve3([new T.Vector3(0,.461,.238),new T.Vector3(.027,.285,.23),
      new T.Vector3(.078,.239,.165),new T.Vector3(.088,.388,.103)]);
    solid('Outlet cap tether',new T.TubeGeometry(chain,13,.0045,5),metal,x,0,hz,angle);
  }
  collider('junction-hydrant','Northwest fire hydrant',x-.175,x+.175,hz-.15,hz+.195,Y,Y+.88,'neighborhood-street-furniture');

  // A single galvanized post carries the octagon and both perpendicular blades.
  solid('Junction stop-sign post',new T.CylinderGeometry(.031,.037,3.12,12),metal,x,1.56,sz);
  collider('junction-sign','Slim junction sign post',x-.047,x+.047,sz-.047,sz+.047,Y,Y+3.12,'neighborhood-street-furniture');
  const outline=new T.Shape(),edge=.395;
  for(let i=0;i<8;i++){
    const a=Math.PI/8+i*Math.PI/4,r=edge/Math.cos(Math.PI/8);
    if(i)outline.lineTo(r*Math.cos(a),r*Math.sin(a));else outline.moveTo(r*Math.cos(a),r*Math.sin(a));
  }
  outline.closePath();
  solid('Red octagonal STOP sign',new T.ExtrudeGeometry(outline,{depth:.016,bevelEnabled:false}),
    stop,x+Math.sin(yaw)*.033,2.07,sz+Math.cos(yaw)*.033,yaw);
  function face(label,width,height,y,angle,gap,isStop){
    if(typeof document==='undefined')return;
    const c=document.createElement('canvas');c.width=isStop?512:1024;c.height=isStop?512:160;
    const ctx=c.getContext('2d');if(!ctx)return;
    const w=c.width,h=c.height;
    ctx.fillStyle=isStop?'#c81c16':'#065a44';ctx.strokeStyle='#fffcf1';
    ctx.fillRect(0,0,w,h);
    if(isStop){
      ctx.beginPath();
      const r=(w/2-20)/Math.cos(Math.PI/8);
      for(let i=0;i<8;i++){
        const a=Math.PI/8+i*Math.PI/4;
        ctx.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r);
      }
      ctx.closePath();ctx.lineWidth=12;ctx.stroke();
    }else{
      ctx.lineWidth=5;ctx.strokeRect(7,7,w-14,h-14);
    }
    ctx.fillStyle='#fffdf5';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='bold '+(isStop?175:128)+'px Arial, sans-serif';
    ctx.fillText(label,w/2,h*.535,w-(isStop?78:72));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=paint('Reflective '+label+' face',0xffffff,.72);m.map=map;
    // Match the face to the metal silhouette even in distant mip levels.
    const geometry=isStop?new T.ShapeGeometry(outline):new T.PlaneGeometry(width,height);
    if(isStop){
      const {position,uv}=geometry.attributes;
      for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/height);
    }
    for(const a of isStop?[angle]:[angle,angle+Math.PI]){
      const panel=new T.Mesh(geometry,m);
      panel.name=label+' sign face';panel.rotation.y=a;
      panel.position.set(x+Math.sin(a)*gap,Y+y,sz+Math.cos(a)*gap);
      panel.userData={monochrome:false,keepColor:true,streetSign:true};group.add(panel);
    }
  }
  face('STOP',edge*2,edge*2,2.07,yaw,.051,true);
  for(const [label,angle,height,width] of [['Lansdowne',Math.PI/2,2.696,1.48],['McKnight 5700',0,2.996,1.69]]){
    const depth=.076,h=.245;
    box(label+' enamel street blade',width,h,depth,x,Y+height,sz,green,angle);
    solid('Street blade post collar',new T.CylinderGeometry(.054,.054,.043,12),metal,x,height-.149,sz);
    face(label,width,h,height,angle,depth/2+.002,false);
    spec.blades.push({label,yaw:angle,height,width});
  }
  return spec;
}

// Close the gap from the brown hinge post around to the back wall of
// Onyx's house. The shared north-south fence and open gate stay in place.
export function closeDogYard(T,site,lot,{addGeometry,collider,metal,Y}){
  const x=site.lot.x0,z=site.drivewayGate.z,corner=lot.houseX+lot.width/2-.18;
  const back=lot.frontZ-lot.depth,H=site.fenceWestHeight??1.07,pitch=.080;
  const route=[[x,z],[corner,z],[corner,back]];
  function wire(a,b,r,n=5){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
    const g=new T.CylinderGeometry(r,r,delta.length(),n,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
    g.translate(...start.lerp(end,.5).toArray());
    addGeometry(g,metal,'Onyx chain-link fence');
  }
  for(let i=1;i<route.length;i++){
    const [ax,az]=route[i-1],[bx,bz]=route[i],length=Math.hypot(bx-ax,bz-az);
    const at=(t,h)=>[ax+(bx-ax)*t/length,Y+h,az+(bz-az)*t/length];
    const top=H-.054,bottom=.05;
    for(let b=bottom-length;b<=top+length;b+=pitch){
      for(const slope of [-1,1]){
        const a=(bottom-b)/slope,c=(top-b)/slope;
        const lo=Math.max(0,Math.min(a,c)),hi=Math.min(length,Math.max(a,c));
        if(hi-lo>.002)wire(at(lo,b+slope*lo),at(hi,b+slope*hi),.0017,4);
      }
    }
    wire(at(0,top),at(length,top),.018,10);
    wire(at(0,bottom),at(length,bottom),.004);
    for(const t of length>2?[length/2,length]:[length]){
      wire(at(t,0),at(t,H),.025,10);
      const cap=new T.SphereGeometry(.029,10,6);cap.translate(...at(t,H));addGeometry(cap,metal,'Onyx fence post cap');
    }
    collider('onyx-yard-'+i,'Chain-link return at the west gate',Math.min(ax,bx)-.025,Math.min(x,Math.max(ax,bx)+.025),
      Math.min(az,bz)-.025,Math.max(az,bz)+.025,Y,Y+H,'neighborhood-fence');
  }
  return {hostLotId:lot.id,route,height:H};
}
