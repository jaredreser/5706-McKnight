// The two door faces are 62 cm behind the south brickwork. Dimensions are
// estimates from the family pictures and the straight-on 2022 porch photo.
export function buildFrontEntry(THREE,{x,y,wallZ,width,height,recess,jamb,head,paint,panelPaint,casing,glass,threshold,paving}){
  const z=wallZ-recess,half=width/2,thick=.045,leafWidth=half-.009;
  const group=new THREE.Group();group.name='photographed paired front entrance';
  group.position.set(x,y,z);
  const fixed=new THREE.Group();fixed.name='fixed front entrance frame';fixed.userData.category='shell';group.add(fixed);
  const hinges=[],panels=[],lights=[],handles=[];
  let leaf;
  const brass=new THREE.MeshStandardMaterial({color:0x614630,roughness:.42,metalness:.54});
  brass.name='Front entry aged bronze hardware';
  const numberMetal=new THREE.MeshStandardMaterial({color:0x79593a,roughness:.46,metalness:.36});
  numberMetal.name='Front entry 5706 bronze numerals';
  const seam=new THREE.MeshStandardMaterial({color:0x211c1b,roughness:.68});
  seam.name='Front entry fine dark join and hardware recess';
  const bronze=new THREE.MeshStandardMaterial({color:0x342a24,roughness:.44,metalness:.5});
  bronze.name='Front entrance dark patinated plates';
  const groove=new THREE.MeshStandardMaterial({color:0xa3947e,roughness:.97});
  groove.name='Fine shadow in painted wood joints';
  const wood=new THREE.MeshStandardMaterial({color:0xd7c8af,roughness:.83});
  wood.name='Front entry cream boarded returns';
  for(const material of [brass,numberMetal,seam,bronze,wood,groove])material.userData.keepColor=true;
  function mesh(name,geometry,material,parent=leaf,shadow=true){
    const item=new THREE.Mesh(geometry,material);item.name=name;item.castShadow=shadow;item.receiveShadow=true;
    item.userData.category=parent.userData.category;parent.add(item);return item;
  }
  function box(name,cx,cy,cz,w,h,d,material,parent=leaf,shadow=true){
    const item=mesh(name,new THREE.BoxGeometry(w,h,d),material,parent,shadow);item.position.set(cx,cy,cz);return item;
  }
  function ring(name,cx,cy,w,h,border,outerZ,innerZ,material){
    const outer=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
    const inner=[[-w/2+border,-h/2+border],[w/2-border,-h/2+border],[w/2-border,h/2-border],[-w/2+border,h/2-border]];
    const vertices=[],uvs=[];
    for(let i=0;i<4;i++){
      const next=(i+1)%4,corners=[[...outer[i],outerZ],[...outer[next],outerZ],[...inner[next],innerZ],[...inner[i],innerZ]];
      for(const index of [0,1,2,0,2,3]){const [dx,dy,dz]=corners[index];vertices.push(cx+dx,cy+dy,dz);uvs.push(dx/w+.5,dy/h+.5);}
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();
    return mesh(name,geometry,material);
  }
  function disk(name,cx,cy,cz,radius,depth,material,segments=12,parent=leaf){
    const item=mesh(name,new THREE.CylinderGeometry(radius,radius,depth,segments),material,parent);
    item.rotation.x=Math.PI/2;item.position.set(cx,cy,cz);return item;
  }
  function tube(name,points,radius,material){
    return mesh(name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),20,radius,8,false),material);
  }

  // The proportions follow the centers of the four small panes, the two
  // rows of panels and the wide lock rail in IMG_0076.
  const lightWidth=half*.303,lightHeight=height*.102,lightY=height*.898,columnOffset=half*.219;
  const lightBottom=lightY-lightHeight/2,lightTop=lightY+lightHeight/2;
  const mailX=-width*.25,mailY=height*.416,deadboltY=height*.514,pullOffset=.066;
  for(const side of [-1,1]){
    const sideName=side<0?'left':'right',cx=side*(half/2-.0005),label='front '+sideName;
    const hinge=new THREE.Group();
    hinge.name=side<0?'frontLeft':'frontRight';
    hinge.position.set(x+side*(half-.005),y,z-thick);
    hinges.push(hinge);
    // house.js batches these meshes about the corresponding hinge.
    leaf=new THREE.Group();leaf.userData.category=hinge.name;group.add(leaf);
    box(label+' entrance leaf body',cx,(lightBottom+.008)/2,-thick/2,leafWidth,lightBottom-.008,thick,paint);
    box(label+' entrance leaf top rail',cx,(lightTop+height)/2,-thick/2,leafWidth,height-lightTop,thick,paint);
    let edge=cx-leafWidth/2;
    for(const [column,offset]of [-columnOffset,columnOffset].entries()){
      const xx=cx+offset,start=xx-lightWidth/2,end=xx+lightWidth/2;
      box(label+' upper light stile '+(column+1),(edge+start)/2,lightY,-thick/2,start-edge,lightHeight,thick,paint);
      box(label+' upper glass '+(column+1),xx,lightY,-.021,lightWidth,lightHeight,.009,glass,leaf,false);
      ring(label+' upper glass beveled bead '+(column+1),xx,lightY,lightWidth+.034,lightHeight+.034,.020,.004,-.016,paint);
      lights.push({leaf:sideName,column:column+1,x:x+xx,y:y+lightY,z:z-.021,width:lightWidth,height:lightHeight});edge=end;
    }
    const leafEnd=cx+leafWidth/2;
    box(label+' outer upper light stile',(edge+leafEnd)/2,lightY,-thick/2,leafEnd-edge,lightHeight,thick,paint);
    for(const [row,cy,ph] of [['middle',height*.622,height*.353],['lower',height*.225,height*.281]]){
      for(const [column,offset]of [-columnOffset,columnOffset].entries()){
        const xx=cx+offset,pw=half*.337,name=label+' '+row+' panel '+(column+1);
        // Mitred outer bevel, shadow line and a shallow raised center.
        ring(name+' raised beveled molding',xx,cy,pw,ph,.010,.0004,.015,paint);
        ring(name+' inside bevel',xx,cy,pw-.020,ph-.020,.010,.015,.002,panelPaint);
        ring(name+' molded shadow',xx,cy,pw-.040,ph-.040,.003,.002,.001,bronze);
        ring(name+' inner field bevel',xx,cy,pw-.046,ph-.046,.009,.001,.006,paint);
        box(name+' recessed field',xx,cy,.003,pw-.064,ph-.064,.006,panelPaint);
        box(name+' inside wood field',xx,cy,-.048,pw-.03,ph-.03,.008,panelPaint);
        panels.push({leaf:sideName,row,column:column+1,x:x+xx,y:y+cy,z:z+.006,width:pw,height:ph});
      }
    }
    const hx=side*pullOffset,top=height*.44,bottom=height*.302;
    disk(label+' lock escutcheon',hx,deadboltY,.006,.040,.012,bronze,8);
    disk(label+' leaf brass deadbolt',hx,deadboltY,.017,.027,.014,brass,20);
    disk(label+' key recess',hx,deadboltY,.025,.006,.003,seam);
    box(label+' leaf deadbolt keyhole',hx,deadboltY-.007,.026,.004,.014,.003,seam,leaf,false);
    for(const [end,cy,r,stretch] of [['upper',top,.036,1.92],['lower',bottom,.025,1.56]]){
      disk(label+' brass pull '+end+' plate',hx,cy,.010,r,.018,bronze,8).scale.z=stretch;
      disk(label+' pull '+end+' bevel',hx,cy,.021,r*.78,.008,brass,8).scale.z=stretch;
    }
    tube(label+' curved brass pull',[[hx,top,.021],[hx,top-.025,.064],[hx,top-.093,.072],[hx,bottom+.036,.064],[hx,bottom,.021]],.0125,bronze);
    box(label+' brass thumb latch',hx,top+.020,.046,.029,.014,.053,brass);
    disk(label+' interior rose',hx,top,-.053,.037,.015,bronze,16);
    disk(label+' interior knob stem',hx,top,-.073,.014,.03,brass);
    const knob=mesh(label+' round interior knob',new THREE.SphereGeometry(.026,16,10),brass);
    knob.position.set(hx,top,-.096);
    handles.push({leaf:sideName,x:x+hx,topY:y+top,bottomY:y+bottom,style:'bowed vertical pull with octagonal upper plate'});
    if(side<0){
      box('front door central meeting stile',-.011,height/2,.004,.022,height-.006,.009,paint);
      box('front door fine visible central join',-.002,height/2,.009,.004,height-.006,.002,seam,leaf,false);
      box('front left leaf brass mail-slot surround',mailX,mailY,.006,.31,.084,.012,bronze);
      box('front left leaf dark mail-slot opening',mailX,mailY,.014,.277,.058,.005,seam,leaf,false);
      box('front left leaf brass mail-slot flap',mailX,mailY+.005,.017,.270,.044,.007,brass);
    }else{
      disk('front right oval plate',-mailX,mailY,.006,.064,.012,bronze,28).scale.z=.55;
      disk('front right oval inset',-mailX,mailY,.013,.054,.005,brass,28).scale.z=.52;
    }
  }

  const headHeight=head,headY=height+head/2,portal=width+2*jamb,fullHeight=height+head;
  box('front pale cream numbered head casing',0,headY,-.016,portal,head,.08,casing,fixed);
  for(let i=0;i<8;i++){
    box('front reeded header',0,height+.012+(head-.024)*i/7,.028,width,.012,.009,casing,fixed);
  }
  for(const side of [-1,1]){
    const jx=side*(half+jamb/2);
    box('front pale cream door jamb',jx,height/2,-.016,jamb,height,.08,casing,fixed);
    for(let i=-2;i<=2;i++)box('front fluted casing',jx+.015*i,height/2,.028,.008,height,.009,casing,fixed);
    for(const cy of [height+head*.25,height+head*.75]){
      box('front header corner block',jx,cy,.035,jamb,head/2-.004,.022,casing,fixed);
      disk('front header rosette border',jx,cy,.048,.034,.008,wood,24,fixed);
      disk('front header rosette',jx,cy,.054,.026,.009,casing,24,fixed);
      disk('front header rosette center',jx,cy,.059,.013,.006,wood,20,fixed);
    }
    for(const cy of [.24,height/2,height-.24]){
      const pin=mesh('front door hinge barrel',new THREE.CylinderGeometry(.007,.007,.095,12),brass,fixed);
      pin.position.set(side*(half-.004),cy,-thick);
    }
    const returnX=side*portal/2;
    box('front recess side wall',returnX+side*.048,fullHeight/2,(recess-.078)/2,.098,fullHeight,recess+.038,groove,fixed);
    const board=recess/6;
    for(let i=0;i<6;i++)box('front return vertical tongue and groove',returnX-side*.006,fullHeight/2,(i+.5)*board,.012,fullHeight,board-.006,casing,fixed);
    box('front reveal crown',returnX-side*.014,fullHeight-.055,recess/2,.029,.11,recess,casing,fixed);
    box('front reveal edge trim',returnX-side*.009,fullHeight/2,recess-.012,.021,fullHeight,.028,casing,fixed);
  }
  const bellX=half+jamb/2,bellY=height*.49;
  disk('front doorbell oval backplate',bellX,bellY,.04,.022,.015,bronze,20,fixed).scale.z=3;
  disk('front bell bezel',bellX,bellY,.051,.015,.009,brass,20,fixed);
  disk('front ivory bell push',bellX,bellY,.058,.010,.009,casing,16,fixed);
  box('front recessed porch ceiling',0,fullHeight+.015,recess/2-.01,portal,.031,recess-.02,casing,fixed).userData.category='ceiling';
  box('front reveal lintel trim',0,fullHeight-.009,recess-.02,portal,.039,.055,casing,fixed).userData.category='ceiling';
  box('front porch recessed paving',0,-.037,recess/2,portal,.088,recess,paving,fixed);
  box('front dark metal threshold',0,.004,-.013,width,.013,.15,threshold,fixed);
  const digitWidth=.062,digitHeight=.090,digitGap=.020,strokeRadius=.004;
  const numberWidth=4*digitWidth+3*digitGap,numberZ=.042,digitCenters=[];
  function numeral(char,index){
    const startX=-numberWidth/2+index*(digitWidth+digitGap),startY=headY-digitHeight/2;
    const point=(u,v)=>new THREE.Vector3(startX+u*digitWidth,startY+v*digitHeight,numberZ);
    const path=new THREE.CurvePath();let previous;
    const move=(u,v)=>{previous=point(u,v);};
    const line=(u,v)=>{const next=point(u,v);path.add(new THREE.LineCurve3(previous,next));previous=next;};
    const curve=(a,b,c,d,e,f)=>{const next=point(e,f);path.add(new THREE.CubicBezierCurve3(previous,point(a,b),point(c,d),next));previous=next;};
    if(char==='5'){
      move(.88,.97);line(.19,.97);line(.13,.55);curve(.32,.64,.90,.63,.90,.31);curve(.90,-.04,.30,-.05,.10,.15);
    }else if(char==='7'){
      move(.09,.96);line(.91,.96);curve(.73,.71,.36,.31,.31,.04);
    }else if(char==='0'){
      move(.50,.98);curve(.02,.98,.02,.02,.50,.02);curve(.98,.02,.98,.98,.50,.98);
    }else if(char==='6'){
      move(.84,.92);curve(.50,1.18,.10,.73,.10,.36);curve(.10,-.08,.91,-.08,.91,.33);curve(.91,.68,.11,.71,.11,.34);
    }
    const item=mesh(`house number 5706 digit ${char}`,new THREE.TubeGeometry(path,48,strokeRadius,7,false),numberMetal,fixed);
    item.userData.numberCharacter=char;digitCenters.push({character:char,x:x+startX+digitWidth/2,y:y+headY,z:z+numberZ});
  }
  [...'5706'].forEach(numeral);
  // Keep the same collider objects for the lifetime of the app. The two
  // narrow obstacles follow the hinges even when the leaves are fully open.
  const trigger=3.048,release=3.42;
  const closed={name:'closed front entrance',minX:x-half,maxX:x+half,minZ:z-thick,maxZ:z,minY:y,maxY:y+height,enabled:true};
  const swing=hinges.map(hinge=>({name:'swinging '+hinge.name,minY:y,maxY:y+height}));
  const returns=[-1,1].map(side=>({name:'front entry return',minX:x+side*(half+.085)-.085,maxX:x+side*(half+.085)+.085,
    minZ:z-.06,maxZ:wallZ,minY:y,maxY:y+fullHeight}));
  let progress=0,targetOpen=false;
  function pose(t){
    progress=t;
    const angle=Math.PI/2*t*t*(3-2*t);
    closed.enabled=t===0;
    for(let i=0;i<2;i++){
      const hinge=hinges[i],side=i===0?-1:1,base=hinge.position,tip=base.x-side*leafWidth*Math.cos(angle);
      hinge.rotation.y=-side*angle;
      hinge.updateMatrixWorld(true);
      const c=swing[i];
      c.enabled=t>0;
      c.minX=Math.min(base.x,tip)-.024;c.maxX=Math.max(base.x,tip)+.024;
      c.minZ=base.z-leafWidth*Math.sin(angle)-.006;c.maxZ=base.z+thick;
    }
  }
  function setOpen(open){
    targetOpen=!!open;
    pose(targetOpen?1:0);
  }
  function update(walker,dt,immediate=false){
    const distance=Math.hypot(walker.x-x,walker.z-z);
    if(immediate){setOpen(distance<=trigger);return;}
    // Separate open and close radii prevent flutter at the ten-foot line.
    if(distance<=trigger)targetOpen=true;
    else if(distance>release)targetOpen=false;
    const t=targetOpen?Math.min(1,progress+dt/.55):Math.max(0,progress-dt/.74);
    if(t!==progress)pose(t);
  }
  return {group,hinges,colliders:[closed,...swing,...returns],setOpen,update,
    details:{sourcePhoto:'IMG_0046.jpeg',references:['IMG_0095.webp','IMG_0094.webp','IMG_0076.webp'],
    x,y,z,wallZ,recess,width,height,leaves:2,leafWidth,trigger,release,
    upperLights:lights.length,upperLightsPerLeaf:2,lights,decorativeLowerPanels:true,
    middlePanels:4,lowerPanels:4,panelsPerLeaf:{middle:2,lower:2},panels,centralJoinWidth:.004,
    handles,mailSlot:{leaf:'left',x:x+mailX,y:y+mailY,width:.31},deadbolt:{leaf:'right',x:x+pullOffset,y:y+deadboltY},
    bell:{x:x+bellX,y:y+bellY,z:z+.058},
    casing:{finish:'pale cream',headWidth:portal,headHeight,headCenter:{x,y:y+headY,z:z+.024},headTop:y+height+headHeight},
    houseNumber:{text:'5706',construction:'three-dimensional stroke geometry',mountedOn:'fixed pale cream head casing',category:'shell',
      center:{x,y:y+headY,z:z+numberZ},width:numberWidth+strokeRadius*2,height:digitHeight+strokeRadius*2,digits:digitCenters},
    paintByYear:{1981:'dark charcoal blue',1987:'warm white'},openingChanged:true,dimensionsStatus:'Door width, trim and recess depth estimated from the family photos and 2022 close-up.'}};
}
