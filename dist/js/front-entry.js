// IMG_0046 resolves the paired front leaves, molded panels and centered 5706.
// All parts are regular meshes so the house can batch them without a canvas.
export function buildFrontEntry(THREE,{x,y,z,width,height,paint,panelPaint,casing,glass,threshold}){
  const group=new THREE.Group();group.name='photographed paired front entrance';
  group.position.set(x,y,z+.027);
  const fixed=new THREE.Group();fixed.name='fixed front entrance frame';group.add(fixed);
  const leaves=new THREE.Group();leaves.name='front door leaves';group.add(leaves);
  const brass=new THREE.MeshStandardMaterial({color:0xb9a16a,roughness:.34,metalness:.72});
  brass.name='Front entry paired aged brass hardware';
  const numberMetal=new THREE.MeshStandardMaterial({color:0x826441,roughness:.56,metalness:.42});
  numberMetal.name='Front entry 5706 bronze numerals';
  const seam=new THREE.MeshStandardMaterial({color:0x1e252a,roughness:.93});
  seam.name='Front entry fine dark join and hardware recess';
  for(const material of [brass,numberMetal,seam])material.userData.keepColor=true;
  function mesh(name,geometry,material,parent=leaves,shadow=true){
    const item=new THREE.Mesh(geometry,material);item.name=name;item.castShadow=shadow;item.receiveShadow=true;
    item.userData.category=parent===fixed?'shell':'frontDoor';parent.add(item);return item;
  }
  function box(name,cx,cy,cz,w,h,d,material,parent=leaves,shadow=true){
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
  function disk(name,cx,cy,cz,radius,depth,material,segments=12){
    const item=mesh(name,new THREE.CylinderGeometry(radius,radius,depth,segments),material);
    item.rotation.x=Math.PI/2;item.position.set(cx,cy,cz);return item;
  }
  function tube(name,points,radius,material){
    return mesh(name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),20,radius,8,false),material);
  }

  const half=width/2,leafWidth=half-.014;
  const lightWidth=half*.31,lightHeight=height*.105,lightY=height*.884,columnOffset=half*.215;
  const lightBottom=lightY-lightHeight/2,lightTop=lightY+lightHeight/2;
  const panels=[],lights=[],handles=[];
  // The two leaves have actual upper apertures; the dark glass sits behind
  // their four sloping painted beads, rather than on an unbroken slab.
  for(const side of [-1,1]){
    const sideName=side<0?'left':'right',cx=side*width/4;
    box(`front ${sideName} entrance leaf body`,cx,lightBottom/2,.045,leafWidth,lightBottom,.070,paint);
    box(`front ${sideName} entrance leaf top rail`,cx,(lightTop+height)/2,.045,leafWidth,height-lightTop,.070,paint);
    let edge=cx-leafWidth/2;
    for(const [column,offset]of [-columnOffset,columnOffset].entries()){
      const xx=cx+offset,start=xx-lightWidth/2,end=xx+lightWidth/2;
      box(`front ${sideName} upper light stile ${column+1}`,(edge+start)/2,lightY,.045,start-edge,lightHeight,.070,paint);
      box(`front ${sideName} upper glass ${column+1}`,xx,lightY,.049,lightWidth,lightHeight,.012,glass,leaves,false);
      ring(`front ${sideName} upper glass beveled bead ${column+1}`,xx,lightY,lightWidth+.031,lightHeight+.031,.017,.081,.064,paint);
      lights.push({leaf:sideName,column:column+1,x:x+xx,y:y+lightY,z:z+.076,width:lightWidth,height:lightHeight});edge=end;
    }
    const leafEnd=cx+leafWidth/2;
    box(`front ${sideName} outer upper light stile`,(edge+leafEnd)/2,lightY,.045,leafEnd-edge,lightHeight,.070,paint);
    for(const [row,cy,ph]of [['middle',height*.617,height*.36],['lower',height*.208,height*.232]]){
      for(const [column,offset]of [-columnOffset,columnOffset].entries()){
        const xx=cx+offset,pw=half*.348,name=`front ${sideName} ${row} panel ${column+1}`;
        box(name+' recessed field',xx,cy,.083,pw-.028,ph-.028,.009,panelPaint);
        ring(name+' raised beveled molding',xx,cy,pw,ph,.020,.081,.104,paint);
        panels.push({leaf:sideName,row,column:column+1,x:x+xx,y:y+cy,z:z+.131,width:pw,height:ph});
      }
    }
    const handleX=side*.048,handleTop=height*.432,handleBottom=height*.327;
    // Octagonal top plates and bowed vertical grips follow the photo's pulls.
    disk(`front ${sideName} brass pull upper plate`,handleX,handleTop,.105,.027,.015,brass,8);
    disk(`front ${sideName} brass pull lower plate`,handleX,handleBottom,.105,.016,.014,brass,8);
    tube(`front ${sideName} curved brass pull`,[[handleX,handleTop-.012,.114],[handleX,handleTop-.040,.153],[handleX,handleBottom+.035,.153],[handleX,handleBottom+.006,.115]],.010,brass);
    box(`front ${sideName} brass thumb latch`,handleX,handleTop-.019,.127,.016,.022,.024,brass);
    handles.push({leaf:sideName,x:x+handleX,topY:y+handleTop,bottomY:y+handleBottom,style:'bowed vertical brass pull with octagonal upper plate'});
  }
  box('front door central meeting stile',-.009,height/2,.090,.018,height,.020,paint);
  box('front door fine visible central join',.004,height/2,.102,.008,height,.003,seam,leaves,false);
  const mailX=-width*.255,mailY=height*.423;
  box('front left leaf brass mail-slot surround',mailX,mailY,.101,.245,.061,.018,brass);
  box('front left leaf dark mail-slot opening',mailX,mailY+.002,.112,.216,.028,.005,seam,leaves,false);
  box('front left leaf brass mail-slot flap',mailX,mailY+.004,.117,.216,.018,.006,brass);
  const deadboltY=height*.515;
  disk('front right leaf brass deadbolt',.048,deadboltY,.108,.026,.020,brass,8);
  box('front right leaf deadbolt keyhole',.048,deadboltY,.120,.004,.013,.004,seam,leaves,false);

  // The fixed cream head fits below the existing porch ceiling. Its number
  // remains in the shell category when the walking view hides the leaves.
  const headHeight=.13,headY=height+headHeight/2;
  for(const side of [-1,1])box('front pale cream door jamb',side*(width/2+.0525),height/2,.100,.105,height,.130,casing,fixed);
  box('front pale cream numbered head casing',0,headY,.100,width+.210,headHeight,.130,casing,fixed);
  box('front dark metal threshold',0,.012,.120,width+.15,.035,.25,threshold,fixed);
  const digitWidth=.062,digitHeight=.090,digitGap=.020,strokeRadius=.0034;
  const numberWidth=4*digitWidth+3*digitGap,numberZ=.171,digitCenters=[];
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
    item.userData.numberCharacter=char;digitCenters.push({character:char,x:x+startX+digitWidth/2,y:y+headY,z:z+.027+numberZ});
  }
  [...'5706'].forEach(numeral);
  return {group,details:{sourcePhoto:'IMG_0046.jpeg',x,y,z,width,height,leaves:2,leafWidth,
    upperLights:lights.length,upperLightsPerLeaf:2,lights,decorativeLowerPanels:true,
    middlePanels:4,lowerPanels:4,panelsPerLeaf:{middle:2,lower:2},panels,centralJoinWidth:.008,
    handles,mailSlot:{leaf:'left',x:x+mailX,y:y+mailY,width:.245},deadbolt:{leaf:'right',x:x+.048,y:y+deadboltY},
    casing:{finish:'pale cream',headWidth:width+.210,headHeight,headCenter:{x,y:y+headY,z:z+.127},headTop:y+height+headHeight},
    houseNumber:{text:'5706',construction:'three-dimensional stroke geometry',mountedOn:'fixed pale cream head casing',category:'shell',
      center:{x,y:y+headY,z:z+.027+numberZ},width:numberWidth+strokeRadius*2,height:digitHeight+strokeRadius*2,digits:digitCenters},
    paintByYear:{1981:'dark charcoal blue',1987:'warm white'},openingChanged:false,dimensionsStatus:'Existing opening retained; visible detailing estimated from IMG_0046.'}};
}
