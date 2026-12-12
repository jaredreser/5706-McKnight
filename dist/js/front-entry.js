import {proximityDoor,trigger,release} from './proximity-door.js';

// The two door faces are 62 cm behind the south brickwork. Dimensions are
// estimates from the family pictures and the straight-on 2022 porch photo.
export function buildFrontEntry(THREE,{x,y,wallZ,width,height,recess,jamb,head,paint,panelPaint,casing,glass,threshold,paving}){
  const z=wallZ-recess,half=width/2,thick=.045,leafWidth=half-.009;
  const group=new THREE.Group();group.name='photographed paired front entrance';
  group.position.set(x,y,z);
  const fixed=new THREE.Group();fixed.name='fixed front entrance frame';fixed.userData.category='shell';group.add(fixed);
  const hinges=[],panels=[],lights=[],handles=[];
  let leaf;
  const brass=new THREE.MeshStandardMaterial({color:0xc19046,roughness:.33,metalness:.42});
  brass.name='Front entry satin brass hardware';
  const numberMetal=new THREE.MeshStandardMaterial({color:0xa8855f,roughness:.46,metalness:.32});
  numberMetal.name='Front entry 5706 bronze numerals';
  const seam=new THREE.MeshStandardMaterial({color:0x685644,roughness:.68});
  seam.name='Front entry fine dark join and hardware recess';
  const bronze=new THREE.MeshStandardMaterial({color:0x7d522f,roughness:.37,metalness:.37});
  bronze.name='Front entrance muted brass backplates';
  const glint=new THREE.MeshStandardMaterial({color:0xf5cf85,roughness:.24,metalness:.41});
  glint.name='Polished edges of the front brass';
  glint.userData.keepColor=true;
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
  // IMG_0104. The backplates have clipped corners, straight sides and a
  // second rolled rim. Sweep the changing grip profile around its curved axis.
  function plate(name,x,y,w,h,cut,depth,z,mat){
    const shape=new THREE.Shape(),a=w/2,b=h/2;
    shape.moveTo(-a+cut,-b);
    for(const [u,v] of [[a-cut,-b],[a,-b+cut],[a,b-cut],[a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut]])shape.lineTo(u,v);
    shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth,bevelSize:.0014,bevelThickness:.0014,bevelSegments:2});
    mesh(name,g,mat).position.set(x,y,z);
  }
  function pull(name,x,top,bottom){
    const at=t=>top+(bottom-top)*t;
    const profile=[[.09,.020,.009],[.115,.043,.010],[.160,.063,.013],[.21,.072,.013],
      [.26,.075,.010],[.32,.077,.0125],[.45,.078,.011],[.68,.075,.008],[.84,.068,.007],
      [.93,.055,.008],[.97,.032,.010],[.985,.016,.010]];
    const path=new THREE.CatmullRomCurve3(profile.map(([t,z])=>new THREE.Vector3(x,at(t),z)));
    const pos=[],idx=[],n=44,sides=16;
    for(let i=0;i<=n;i++){
      const p=path.getPoint(i/n),v=path.getTangent(i/n);
      const u=i/n*(profile.length-1),k=Math.min(profile.length-2,Math.floor(u));
      const r=THREE.MathUtils.lerp(profile[k][2],profile[k+1][2],u-k);
      for(let j=0;j<sides;j++){
        const theta=j*2*Math.PI/sides,s=Math.sin(theta)*r;
        pos.push(x+r*Math.cos(theta),p.y+s*v.z,p.z-s*v.y);
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        if(i<n)idx.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    mesh(name,g,brass);
  }

  // The proportions follow the centers of the four small panes, the two
  // rows of panels and the wide lock rail in IMG_0076.
  const lightWidth=half*.303,lightHeight=height*.102,lightY=height*.898,columnOffset=half*.219;
  const lightBottom=lightY-lightHeight/2,lightTop=lightY+lightHeight/2;
  const mailX=-width*.25,mailY=height*.418,deadboltY=height*.508,pullOffset=width*.046;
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
        // IMG_0100 shows a faint painted profile. Let shallow facets cast
        // their own shadow, keeping the metal finish off the woodwork.
        ring(name+' raised beveled molding',xx,cy,pw,ph,.010,.0004,.009,paint);
        ring(name+' inside bevel',xx,cy,pw-.020,ph-.020,.010,.009,.002,panelPaint);
        ring(name+' molded shadow',xx,cy,pw-.040,ph-.040,.003,.002,.001,panelPaint);
        ring(name+' inner field bevel',xx,cy,pw-.046,ph-.046,.009,.001,.006,paint);
        box(name+' recessed field',xx,cy,.003,pw-.064,ph-.064,.006,panelPaint);
        box(name+' inside wood field',xx,cy,-.048,pw-.03,ph-.03,.008,panelPaint);
        panels.push({leaf:sideName,row,column:column+1,x:x+xx,y:y+cy,z:z+.006,width:pw,height:ph});
      }
    }
    const hx=side*pullOffset,top=height*.424,bottom=height*.323;
    if(side>0){
      plate(label+' lock escutcheon',hx,deadboltY,.053,.062,.012,.008,.002,bronze);
      plate(label+' lock bevel',hx,deadboltY,.049,.057,.011,.004,.010,glint);
      disk(label+' lock spindle rim',hx,deadboltY,.017,.023,.006,bronze,32);
      disk(label+' leaf brass deadbolt',hx,deadboltY,.021,.020,.007,brass,32);
      disk(label+' tumbler lip',hx,deadboltY,.026,.013,.004,glint,24);
      disk(label+' tumbler',hx,deadboltY,.028,.011,.003,brass,24);
      disk(label+' key recess',hx,deadboltY+.002,.030,.0027,.002,seam);
      box(label+' leaf deadbolt keyhole',hx,deadboltY-.002,.031,.0027,.008,.002,seam,leaf,false);
      disk('front right brass peephole',hx-.009,height*.788,.003,.008,.006,brass,20);
      disk('front right peephole glass',hx-.009,height*.788,.007,.004,.003,seam,16);
    }
    for(const [end,cy,w,h] of [['upper',top,.059,.086],['lower',bottom,.035,.038]]){
      plate(label+' brass pull '+end+' plate',hx,cy,w,h,w*.24,.008,.002,bronze);
      plate(label+' pull '+end+' bevel',hx,cy,w-.005,h-.006,w*.23,.004,.010,glint);
      plate(label+' pull '+end+' field',hx,cy,w-.012,h-.014,w*.19,.003,.014,brass);
      disk(label+' pull '+end+' base',hx,end==='upper'?cy-.020:cy,.021,.011,.011,bronze,16);
    }
    pull(label+' curved brass pull',hx,top,bottom);
    box(label+' brass thumb latch',hx,top+.001,.038,.026,.009,.043,brass).rotation.x=.14;
    for(let j=0;j<4;j++)box(label+' thumb grooves',hx,top+.006-j*.0007,.040+j*.005,.025,.0016,.0015,glint);
    disk(label+' interior rose',hx,top,-.053,.037,.015,bronze,16);
    disk(label+' interior knob stem',hx,top,-.073,.014,.03,brass);
    const knob=mesh(label+' round interior knob',new THREE.SphereGeometry(.026,16,10),brass);
    knob.position.set(hx,top,-.096);
    handles.push({leaf:sideName,x:x+hx,topY:y+top,bottomY:y+bottom,style:'bowed vertical pull with octagonal upper plate'});
    if(side<0){
      box('front door central meeting stile',-.011,height/2,.004,.022,height-.006,.009,paint);
      box('front door fine visible central join',-.002,height/2,.009,.004,height-.006,.002,seam,leaf,false);
      box('front left leaf brass mail-slot surround',mailX,mailY,.006,.31,.084,.012,bronze);
      box('front left leaf dark mail-slot opening',mailX,mailY,.014,.291,.067,.005,seam,leaf,false);
      box('front left leaf brass mail-slot flap',mailX,mailY,.018,.286,.060,.007,brass);
      for(let k=-4;k<=4;k++){
        box('front mail flap horizontal rib',mailX,mailY+.0063*k,.022,.285,.003,.002,glint);
        box('front mail flap shadow',mailX,mailY+.0063*k-.002,.022,.285,.0011,.001,bronze);
      }
      for(const s of [-1,1])box('front mail slot polished rim',mailX,mailY+s*.037,.014,.31,.005,.006,brass);
    }
  }

  const headHeight=head,headY=height+head/2,portal=width+2*jamb,fullHeight=height+head;
  box('front pale cream numbered head casing',0,headY,-.016,portal,head,.08,casing,fixed);
  // The family photo shows a flat cream head and jamb face around the number.
  for(const side of [-1,1]){
    const jx=side*(half+jamb/2);
    box('front pale cream door jamb',jx,height/2,-.016,jamb,height,.08,casing,fixed);
    box('front jamb inner bead',jx-side*(jamb/2-.006),height/2,.025,.011,height,.009,casing,fixed);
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
  const bellX=half+jamb/2,bellY=height*.476;
  disk('front doorbell backplate',bellX,bellY,.030,.014,.013,seam,16,fixed).scale.z=2.55;
  for(const side of [-1,1])disk('front bell pointed tip',bellX,bellY+side*.031,.030,.010,.012,seam,4,fixed).scale.z=1.65;
  disk('front bell bezel',bellX,bellY,.040,.009,.009,bronze,20,fixed);
  disk('front ivory bell push',bellX,bellY,.046,.006,.009,casing,16,fixed);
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
  const closed={name:'closed front entrance',minX:x-half,maxX:x+half,minZ:z-thick,maxZ:z,minY:y,maxY:y+height,enabled:true};
  const swing=hinges.map(hinge=>({name:'swinging '+hinge.name,minY:y,maxY:y+height}));
  const returns=[-1,1].map(side=>({name:'front entry return',minX:x+side*(half+.085)-.085,maxX:x+side*(half+.085)+.085,
    minZ:z-.06,maxZ:wallZ,minY:y,maxY:y+fullHeight}));
  function pose(t){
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
  const timing={openSeconds:.76,closeSeconds:1.04};
  const {setOpen,update}=proximityDoor(x,z,pose,timing);
  return {group,hinges,colliders:[closed,...swing,...returns],setOpen,update,
    details:{sourcePhoto:'IMG_0046.jpeg',hardwareReference:'IMG_0104.jpeg',references:['IMG_0104.jpeg','IMG_0100.webp','IMG_0095.webp','IMG_0094.webp','IMG_0076.webp'],
    x,y,z,wallZ,recess,width,height,leaves:2,leafWidth,trigger,release,...timing,
    upperLights:lights.length,upperLightsPerLeaf:2,lights,decorativeLowerPanels:true,
    middlePanels:4,lowerPanels:4,panelsPerLeaf:{middle:2,lower:2},panels,centralJoinWidth:.004,
    handles,mailSlot:{leaf:'left',x:x+mailX,y:y+mailY,width:.31},deadbolt:{leaf:'right',x:x+pullOffset,y:y+deadboltY},
    bell:{x:x+bellX,y:y+bellY,z:z+.046},
    casing:{finish:'pale cream',headWidth:portal,headHeight,headCenter:{x,y:y+headY,z:z+.024},headTop:y+height+headHeight},
    houseNumber:{text:'5706',construction:'three-dimensional stroke geometry',mountedOn:'fixed pale cream head casing',category:'shell',
      center:{x,y:y+headY,z:z+numberZ},width:numberWidth+strokeRadius*2,height:digitHeight+strokeRadius*2,digits:digitCenters},
    paintByYear:{1981:'dark charcoal blue',1987:'warm white'},openingChanged:true,dimensionsStatus:'Door width, trim and recess depth estimated from the family photos and 2022 close-up.'}};
}
