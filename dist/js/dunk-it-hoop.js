/* The small Dunk It goal in IMG_0311 has its own molded toy silhouette:
 * rounded white board, blue pedestal and badge, orange-red rim and white
 * knotted net. Dimensions and the obscured lettering are interpretations;
 * the established lawn position and south-facing direction are retained. */
export function addDunkItHoop(THREE,kit,{x=-11.80,z=-17.75,floorY=.15,eras=[1981,1987]}={}){
  const id='backyard-small-hoop',rimHeight=.94,boardY=1.062,rimZ=.184;
  const p=kit.item({id,name:'Small blue-and-white Dunk It basketball hoop',roomId:'backyard',category:'backyard',
    x,z,width:.515,depth:.70,height:1.28,collide:false,eras,symbol:'hoop',confirmedPlacement:true,
    spatialScope:'lot',facing:'south-to-street',sourcePhotos:['IMG_0311.jpeg'],
    notes:'IMG_0311 refines the remembered small Dunk It goal: a rounded white molded backboard, blue panel with white lettering, blue tapered post and flared base, orange-red rim and white net. Its existing location and street-facing orientation are retained. The .94 m rim height, exact dimensions, hidden mounting and obscured lettering shape are interpreted.'});
  const mat={
    white:kit.material('Dunk It rounded white molded plastic',0xf1f0e7,{roughness:.51,wood:false}),
    blue:kit.material('Dunk It blue molded pedestal',0x358bcb,{roughness:.46,wood:false}),
    blueEdge:kit.material('Dunk It molded blue edge and collars',0x3377b3,{roughness:.49,wood:false}),
    badge:kit.material('Dunk It blue backboard emblem',0x284f98,{roughness:.57,wood:false}),
    red:kit.material('Dunk It orange red plastic rim',0xdd572d,{roughness:.44,wood:false}),
    net:kit.material('Dunk It white braided net',0xeae9dc,{roughness:.95,wood:false}),
    dark:kit.material('Dunk It dark adjustment socket',0x3d4550,{roughness:.68,wood:false}),
  };
  const mesh=(parent,n,g,m,x=0,y=0,z=0)=>kit.mesh(parent,n,g,m,x,y,z);
  const box=(parent,n,w,h,d,x,y,z,m)=>kit.box(parent,n,w,h,d,x,y,z,m);
  function rod(parent,n,a,b,r,m,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=mesh(parent,n,new THREE.CylinderGeometry(r,r,delta.length(),segments),m);
    o.position.copy(start.add(end).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function ring(n,r,tube,y,zz,m,segments=48){
    const o=mesh(p,n,new THREE.TorusGeometry(r,tube,7,segments),m,0,y,zz);o.rotation.x=-Math.PI/2;return o;
  }
  // A low, softly flared base supports the thicker blue post visible in the
  // still. Its actual bottom is on the lawn, without an added ground slab.
  const baseProfile=[[0,0],[.183,0],[.211,.008],[.222,.018],[.218,.032],[.194,.050],
    [.143,.063],[.101,.080],[.067,.103],[.049,.126],[.036,.132],[0,.132]];
  const base=mesh(p,'Dunk It rounded flared blue base',new THREE.LatheGeometry(baseProfile.map(a=>new THREE.Vector2(...a)),48),mat.blue,0,0,-.112);
  base.scale.z=.82;
  const footLip=ring('Dunk It molded base perimeter lip',.210,.005,.018,-.112,mat.blueEdge,48);footLip.scale.y=.82;
  kit.cylinder(p,'Dunk It thick blue tapered upright',.027,.035,.780,0,.505,-.112,mat.blue,20);
  kit.cylinder(p,'Dunk It upright lower molded collar',.037,.039,.029,0,.138,-.112,mat.blueEdge,20);
  kit.cylinder(p,'Dunk It upright sliding collar',.032,.033,.026,0,.555,-.112,mat.blueEdge,20);
  kit.cylinder(p,'Dunk It dark upper adjustment socket',.024,.026,.074,0,.912,-.112,mat.dark,16);
  rod(p,'Dunk It short blue upper support',[0,.925,-.112],[0,1.108,-.043],.023,mat.blue,16);
  for(const side of [-1,1])rod(p,'Dunk It backboard molded support arm',[0,1.045,-.060],[side*.094,1.114,-.016],.012,mat.white,10);
  // The actual board has a domed top and tucked lower corners. A rounded
  // extrusion retains that outline from the side and from behind the goal.
  const shape=new THREE.Shape();shape.moveTo(-.185,-.145);shape.lineTo(.185,-.145);
  shape.quadraticCurveTo(.250,-.125,.250,-.052);shape.lineTo(.250,.013);
  shape.bezierCurveTo(.244,.105,.173,.181,.085,.195);
  shape.quadraticCurveTo(0,.212,-.085,.195);
  shape.bezierCurveTo(-.173,.181,-.244,.105,-.250,.013);
  shape.lineTo(-.250,-.052);shape.quadraticCurveTo(-.250,-.125,-.185,-.145);shape.closePath();
  const boardGeometry=new THREE.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:3,curveSegments:14});
  boardGeometry.translate(0,0,-.007);
  mesh(p,'Dunk It rounded white backboard',boardGeometry,mat.white,0,boardY,0);
  // A shallow molded rib on the rear is distinct from the smooth front.
  for(const side of [-1,1])rod(p,'Dunk It rear molded board rib',[side*.070,boardY-.095,-.014],[side*.160,boardY+.100,-.014],.007,mat.white,8);
  const badge=box(p,'Dunk It tall blue logo panel',.165,.207,.0012,0,boardY+.004,.0126,mat.badge);
  badge.rotation.z=-.035;
  // The photograph obscures individual letter contours. These restrained
  // white vector strokes express Jared's supplied product name without
  // inventing another target box or pasting a photograph onto the goal.
  const logo=new THREE.Group();logo.name='Dunk It white lettering';logo.position.set(0,boardY+.004,.0135);logo.rotation.z=-.035;p.add(logo);
  const strokes={
    D:[[[0,0],[0,1]],[[0,1],[.60,1],[.94,.76],[.94,.24],[.60,0],[0,0]]],
    U:[[[0,1],[0,.22],[.20,0],[.72,0],[.94,.22],[.94,1]]],
    N:[[[0,0],[0,1],[.94,0],[.94,1]]],
    K:[[[0,0],[0,1]],[[.94,1],[0,.48],[.94,0]]],
    I:[[[0,1],[.94,1]],[[.47,1],[.47,0]],[[0,0],[.94,0]]],
    T:[[[0,1],[.94,1]],[[.47,1],[.47,0]]],
  };
  function word(text,y,height,width){
    const cell=width/text.length,glyphWidth=cell*.74,left=-width/2+cell*.13;
    for(let i=0;i<text.length;i++)for(const stroke of strokes[text[i]])for(let k=1;k<stroke.length;k++){
      const a=stroke[k-1],b=stroke[k],dx=(b[0]-a[0])*glyphWidth,dy=(b[1]-a[1])*height;
      const line=box(logo,'Dunk It raised white letter '+text[i],height*.12,Math.hypot(dx,dy)+height*.055,.0006,
        left+i*cell+(a[0]+b[0])*glyphWidth/2,y+(a[1]+b[1])*height/2,0,mat.white);
      line.rotation.z=-Math.atan2(dx,dy);
    }
  }
  word('DUNK',.025,.042,.145);word('IT',-.070,.070,.111);
  // The rim is child-sized, with a white open diamond net, not a solid cup.
  box(p,'Dunk It red rim mounting tongue',.096,.027,.102,0,rimHeight,.057,mat.red);
  ring('South-facing basketball hoop rim',.151,.0115,rimHeight,rimZ,mat.red,64);
  const netTop=rimHeight-.012,netDrop=.225;
  for(let i=0;i<12;i++)for(const direction of [-1,1]){
    const points=[];
    for(let row=0;row<=5;row++){
      const t=row/5,a=i*Math.PI/6+direction*row*Math.PI/12,r=.145*(1-t)+.089*t;
      points.push(new THREE.Vector3(Math.cos(a)*r,netTop-netDrop*t,rimZ+Math.sin(a)*r));
    }
    mesh(p,'Dunk It white open diamond net strand',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),20,.0023,4,false),mat.net);
  }
  ring('Dunk It white net upper tie cord',.146,.0025,netTop,rimZ,mat.net,48);
  ring('Dunk It white net open lower hem',.089,.003,netTop-netDrop,rimZ,mat.net,40);
  const colliders=[
    {name:'Dunk It rounded low plastic base',minX:x-.222,maxX:x+.222,minZ:z-.112-.184,maxZ:z-.112+.184,minY:floorY,maxY:floorY+.132},
    {name:'Dunk It blue upright',minX:x-.040,maxX:x+.040,minZ:z-.153,maxZ:z-.072,minY:floorY+.10,maxY:floorY+.950},
    {name:'Dunk It white backboard',minX:x-.255,maxX:x+.255,minZ:z-.016,maxZ:z+.016,minY:floorY+boardY-.150,maxY:floorY+1.274},
  ].map(c=>({...c,type:'backyard',itemId:id,roomId:'backyard',eras:[...eras],enabled:true}));
  const metadata={id,x,z,facing:'south-to-street',rimHeight,board:{width:.510,height:.357,shape:'Rounded domed top and tucked lower corners'},
    base:{width:.444,depth:.368,height:.132,color:'blue'},net:'White open diamond mesh',badge:'Blue panel with interpreted white DUNK IT lettering',
    sourcePhotos:['IMG_0311.jpeg'],dimensionsEstimated:true,eras:[...eras]};
  kit.group.userData.dunkItHoop=metadata;
  return {metadata,colliders};
}
