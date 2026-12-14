/* IMG_0112. Positions are relative to the upper open bay of the west bookcase. */
export function familyShelf(T,kit,assets,red){
  const y=.08+2*(1.08-.13)/3+.0105;
  const p=kit.item({id:'child-family-portraits',name:'Three linked family portraits and DM Reser glass paperweight',
    roomId:'child',x:2.65,z:-3.14,bottom:y,width:1.15,depth:.286,height:.244,yaw:Math.PI/2,eras:[1987],
    category:'detail',symbol:'keepsake',supportId:'child-shelf',sourcePhoto:'IMG_0112.jpeg',collide:false,
    notes:'From left to right, great-grandmother, paternal grandparents and maternal grandfather. Only the visible portion of the last portrait survives in the reference.'});
  const blue=kit.material('Cobalt molded frame',0x16418c,{roughness:.26});
  const cherry=kit.material('Cherry red molded frames',0xab211d,{roughness:.24});
  const brass=kit.material('Picture hinges and gold flecks',0xd7a55a,{metalness:.61,roughness:.24});
  const dark=kit.material('Deep brown picture recess',0x292020);
  kit.box(p,'Red lacquered cubby back',.82,.239,.009,0,.120,-.127,red);
  function round(w,h,r,K=T.Shape){
    const s=new K(),x=w/2,b=h/2;
    s.moveTo(-x+r,-b);s.lineTo(x-r,-b);s.quadraticCurveTo(x,-b,x,-b+r);
    s.lineTo(x,b-r);s.quadraticCurveTo(x,b,x-r,b);s.lineTo(-x+r,b);
    s.quadraticCurveTo(-x,b,-x,b-r);s.lineTo(-x,-b+r);s.quadraticCurveTo(-x,-b,-x+r,-b);s.closePath();return s;
  }
  function portrait(x,w,h,turn,mat,key,role){
    const q=new T.Group();p.add(q);q.rotation.y=turn;q.position.set(x,h/2+.009,-.054+(turn?.021:0));
    const a=w-.049,b=h-.049;
    kit.box(q,'Portrait backing',w-.023,h-.023,.009,0,0,-.010,dark);
    const outline=round(w-.018,h-.018,.034);
    outline.holes.push(round(a+.016,b+.016,.029,T.Path));
    const bezel=new T.ExtrudeGeometry(outline,{depth:.012,bevelEnabled:true,bevelSize:.008,bevelThickness:.010,bevelSegments:5,curveSegments:8});
    kit.mesh(q,role+' rounded surround',bezel,mat);
    const map=assets[key],photo=kit.material(role+' portrait',map?0xffffff:0x7c6a54,{roughness:.55});
    if(map)photo.map=map;
    // The far edge of the last photograph is behind a red upright. Keep its
    // original proportions in a narrow mat, with no substitute face.
    const pw=key==='maternalGrandfather'?b*122/192:a;
    const geo=new T.ShapeGeometry(round(pw,b,.020),10),uv=geo.attributes.uv,pos=geo.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/pw+.5,pos.getY(i)/b+.5);
    kit.mesh(q,role+' family photograph',geo,photo,0,0,.01);
    for(const s of [-1,1])kit.box(q,'Soft felt foot',.036,.010,.039,s*w*.25,-h/2-.004,0,dark);
  }
  portrait(-.255,.215,.216,.20,blue,'greatGrandmother','Great-grandmother');
  portrait(-.022,.245,.207,0,cherry,'paternalGrandparents','Paternal grandparents');
  portrait(.211,.215,.207,-.20,cherry,'maternalGrandfather','Maternal grandfather');
  for(const x of [-.146,.102])for(const dy of [.052,.157])
    kit.cylinder(p,'Frame hinge barrel',.006,.006,.042,x,dy,-.051,brass,12);
  // Local +X is the viewer's right, toward world north on this west bookcase.
  // Move only the glass eight inches; the linked portraits stay in place.
  const globe=new T.Group();globe.name='DM Reser glass paperweight';p.add(globe);globe.position.set(.296+.2032,.052,.074);globe.rotation.y=-.24;
  const glass=kit.material('Clear domed art glass',0xcde5ef,{transparent:true,opacity:.19,roughness:.08,metalness:.13,depthWrite:false});
  const colors=[0x8c2625,0x126063,0xd38c2a,0x172968,0x3a1611].map((c,i)=>kit.material('Glass ribbon '+i,c,{roughness:.18,metalness:.22}));
  const radius=.061;
  kit.mesh(globe,'Clear glass sphere with flat foot',new T.SphereGeometry(radius,48,32,0,Math.PI*2,0,Math.acos(-.052/radius)),glass);
  kit.cylinder(globe,'Polished flat base',.034,.031,.003,0,-.0505,0,colors[4]);
  for(let j=0;j<9;j++){
    const path=[];
    for(let k=0;k<18;k++){
      const t=k/17,angle=j*2.40+t*2.45,r=.021+.026*t;
      path.push(new T.Vector3(r*Math.cos(angle),-.044+t*.026+.005*Math.sin(t*7+j),r*Math.sin(angle)));
    }
    kit.mesh(globe,'Colored swirl within the base',new T.TubeGeometry(new T.CatmullRomCurve3(path),24,.005,7,false),colors[j%5]);
  }
  for(let i=0;i<37;i++){
    const a=i*2.4,r=.033+.016*Math.sin(i*1.6);
    kit.mesh(globe,'Gold fleck',new T.IcosahedronGeometry(.0016,0),brass,r*Math.cos(a),-.021+.01*Math.cos(a*3),r*Math.sin(a));
  }
  const label=kit.material('DM Reser white label',0xffffff,{roughness:.65});
  if(typeof document!=='undefined'&&!label.map){
    const c=document.createElement('canvas');c.width=448;c.height=116;const ctx=c.getContext('2d');
    ctx.fillStyle='#fffdf1';ctx.fillRect(0,0,448,116);ctx.textAlign='center';ctx.fillStyle='#201a22';
    ctx.font='italic bold 76px serif';ctx.fillText('DM Reser',224,84,422);
    label.map=new T.CanvasTexture(c);label.map.colorSpace=T.SRGBColorSpace;
  }
  kit.mesh(globe,'DM Reser inscription inside the glass',new T.PlaneGeometry(.078,.0202),label,0,.008,.018).rotation.x=-.42;
  const pencil=kit.material('Short blue pencil lacquer',0x236299);
  const stick=kit.cylinder(p,'Blue pencil',.004,.004,.151,-.069,.004,.073,pencil,6);stick.rotation.z=Math.PI/2;stick.rotation.y=.18;
  const tip=kit.cylinder(p,'Sharpened pencil',0,.004,.014,-.15,.004,.088,brass,6);tip.rotation.z=Math.PI/2;tip.rotation.y=.18;
}
