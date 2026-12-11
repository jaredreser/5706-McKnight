/* The 1982 west-wall changing arrangement from IMG_0043.jpeg.
 * Only the furniture, cloth, pad, powder and hanging ornaments are rebuilt.
 * Existing soldier-lamp geometry is supplied by the keepsakes builder.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const childChangingTableDefaults=Object.freeze({
  dresser:Object.freeze({x:2.75,z:-2.96,yaw:Math.PI/2,width:1.40,depth:.56,height:.86}),
  lampStand:Object.freeze({x:2.68,z:-3.91,yaw:Math.PI/2,width:.44,depth:.42,height:.82}),
});

export function buildChildhoodChangingTable(THREE,site,plan,{layout={}}={}){
  const kit=createFurnishingKit(THREE,plan,'1982 photographed changing dresser and mobile');
  const sourcePhoto='IMG_0043.jpeg',eras=[1982],roomId='child';
  const dresser={...childChangingTableDefaults.dresser,...layout.dresser,id:'child-changing-dresser-1982'};
  const stand={...childChangingTableDefaults.lampStand,...layout.lampStand,id:'child-nursery-lamp-stand-1982'};
  for(const [name,p] of [['dresser',dresser],['lampStand',stand]])if(!['x','z','yaw','width','depth','height'].every(k=>Number.isFinite(p[k]))||Math.min(p.width,p.depth,p.height)<=0)throw new Error(`Invalid changing-room ${name} layout`);
  const wood=kit.material('1982 changing dresser dark warm walnut wood',0x4b2e22,{roughness:.46});
  const woodEdge=kit.material('1982 changing dresser polished dark wood edges',0x352116,{roughness:.39});
  const drawerWood=kit.material('1982 changing dresser dark brown drawer veneer wood',0x54372a,{roughness:.47});
  const shadow=kit.material('1982 changing dresser dark narrow drawer reveals',0x211a16,{roughness:.90,wood:false});
  const bronze=kit.material('1982 changing dresser aged metal drop handles',0x827153,{metalness:.58,roughness:.48,wood:false});
  const cloth=kit.material('Photographed pale gray-lilac changing dresser cloth',0xd9d4ce,{roughness:1,side:THREE.DoubleSide,wood:false});
  const clothHem=kit.material('Changing cloth fine darker hem',0xbcb6ad,{roughness:1,wood:false});
  const padWhite=kit.material('Photographed warm white contoured changing pad',0xeeeade,{roughness:.79,wood:false});
  const padSeam=kit.material('White changing pad soft stitched perimeter',0xd9d7cb,{roughness:.93,wood:false});
  const standPaint=kit.material('Photographed nursery lamp cabinet warm pale paint',0xe3dfd2,{roughness:.63,wood:false});
  const standEdge=kit.material('Photographed pale cabinet recessed panel shade',0xc8c5b8,{roughness:.77,wood:false});
  const powderCream=kit.material('Photographed baby powder warm white container',0xe6e1d3,{roughness:.42,wood:false});
  const powderPink=kit.material('Photographed baby powder muted pink lid',0xbd7b8b,{roughness:.48,wood:false});
  const powderLabel=kit.material('Photographed powder faded plum label marks',0x9a7180,{roughness:.72,wood:false});
  const thread=kit.material('Nursery mobile fine pale suspension threads',0xcecbc0,{roughness:.90,wood:false});
  const wire=kit.material('Nursery mobile thin neutral support wire',0x9a9688,{roughness:.51,metalness:.32,wood:false});
  const outline=kit.material('Photographed hanging ornaments dark warm edge',0x594034,{roughness:.64,wood:false});
  const cream=kit.material('Nursery mobile small warm cream face details',0xe1cba3,{roughness:.70,wood:false});
  const colors={
    rust:kit.material('Nursery mobile muted red rainbow band',0xad5846,{roughness:.70,wood:false}),
    gold:kit.material('Nursery mobile golden rainbow band',0xc9a455,{roughness:.70,wood:false}),
    pale:kit.material('Nursery mobile light rainbow band',0xd8c9a7,{roughness:.72,wood:false}),
    green:kit.material('Nursery mobile sage green painted detail',0x6c8664,{roughness:.71,wood:false}),
    blue:kit.material('Nursery mobile faded blue painted detail',0x658e9b,{roughness:.71,wood:false}),
    plum:kit.material('Nursery mobile plum painted figure',0x806274,{roughness:.72,wood:false}),
    brown:kit.material('Nursery mobile brown painted figure',0x8b6750,{roughness:.72,wood:false}),
  };

  function shapeRect(w,h,r){
    const s=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
    s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();return s;
  }
  function rounded(parent,name,w,h,d,x,y,z,mat,r=.012){
    const b=Math.min(.004,w/12,h/5,d/5),g=new THREE.ExtrudeGeometry(shapeRect(w-2*b,h-2*b,r),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5});
    g.translate(0,0,-d/2+b);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function ellipsoid(parent,name,x,y,z,sx,sy,sz,mat,segments=12){const m=kit.mesh(parent,name,new THREE.SphereGeometry(1,segments,8),mat,x,y,z);m.scale.set(sx,sy,sz);return m;}
  function rod(parent,name,a,b,r,mat,segments=8){
    const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),delta=vb.clone().sub(va);
    const m=kit.cylinder(parent,name,r,r,delta.length(),...va.add(vb).multiplyScalar(.5).toArray(),mat,segments);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  }
  function rail(parent,name,points,r,mat,{segments=24,radial=5,closed=false}={}){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'catmullrom',.32);
    return kit.mesh(parent,name,new THREE.TubeGeometry(path,segments,r,radial,closed),mat);
  }
  function lathe(parent,name,profile,mat,x=0,y=0,z=0,segments=32){return kit.mesh(parent,name,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments),mat,x,y,z);}
  function at(p,x,z){const co=Math.cos(p.yaw),si=Math.sin(p.yaw);return {x:p.x+x*co+z*si,z:p.z-x*si+z*co};}
  function supported(def,surface,localX,localZ,build){
    const p=kit.item({roomId,eras,category:'detail',collide:false,sourcePhoto,symbol:'object',...def,...at(surface,localX,localZ),yaw:surface.yaw,bottom:surface.height,supportId:surface.id,supportTopAboveFloor:surface.height});build(p);return p;
  }

  const d=kit.item({roomId,eras,...dresser,name:'1982 photographed dark wooden changing dresser',symbol:'dresser',sourcePhoto,
    notes:'Dark brown dresser top, front edge and small metal handles follow IMG_0043. The lower cabinet is cropped in the photo; the six recessed drawers, feet and exact 1.40×.56×.86 m construction are estimates. The front faces east from the west wall.'});
  for(const x of [-1,1])for(const z of [-1,1])rounded(d,'Changing dresser short dark wood foot',.071,.069,.072,x*(dresser.width/2-.091),.0345,z*(dresser.depth/2-.078),woodEdge,.009);
  rounded(d,'Changing dresser enclosed dark wood body',dresser.width-.042,dresser.height-.104,dresser.depth-.080,0,(dresser.height+.034)/2,0,wood,.009);
  rounded(d,'Changing dresser thick projecting wood top',dresser.width,.036,dresser.depth,0,dresser.height-.018,0,woodEdge,.012);
  rounded(d,'Changing dresser fine upper walnut moulding',dresser.width-.010,.018,dresser.depth-.011,0,dresser.height-.044,0,wood,.007);
  rounded(d,'Changing dresser low dark plinth',dresser.width-.018,.041,dresser.depth-.018,0,.069,0,woodEdge,.007);
  const revealY=.106,revealTop=dresser.height-.075,front=dresser.depth/2-.036;
  kit.box(d,'Changing dresser recessed dark front field',dresser.width-.079,revealTop-revealY,.010,0,(revealTop+revealY)/2,front,shadow);
  const columnWidth=(dresser.width-.112)/3,rowHeight=(revealTop-revealY-.024)/2;
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const x=(col-1)*(columnWidth+.009),y=revealY+.006+rowHeight/2+row*(rowHeight+.012);
    rounded(d,'Changing dresser recessed dark drawer front',columnWidth,rowHeight,.016,x,y,front+.009,drawerWood,.010);
    rounded(d,'Changing dresser shallow inner drawer field',columnWidth-.047,rowHeight-.042,.003,x,y,front+.018,wood,.006);
    for(const side of [-1,1]){
      const pin=kit.cylinder(d,'Changing dresser small handle mounting rosette',.0105,.0105,.005,x+side*.060,y+.015,front+.022,bronze,12);pin.rotation.x=Math.PI/2;
    }
    rail(d,'Changing dresser modest hanging metal bail handle',[[x-.060,y+.014,front+.024],[x-.047,y-.009,front+.029],[x,y-.020,front+.030],[x+.047,y-.009,front+.029],[x+.060,y+.014,front+.024]],.0032,bronze,{segments:24,radial:6});
  }

  const clothTop=dresser.height+.004,clothBottom=dresser.height-.035,cw=dresser.width+.010,cd=dresser.depth+.012;
  const cover=kit.item({id:'child-changing-top-cloth-1982',name:'Pale cloth draped over the changing dresser',roomId,eras,x:dresser.x,z:dresser.z,yaw:dresser.yaw,width:cw+.004,depth:cd+.010,height:clothTop-clothBottom+.002,bottom:clothBottom,collide:false,category:'detail',symbol:'textile',sourcePhoto,supportId:dresser.id,supportMode:'draped',
    notes:'Thin pale gray-lilac cloth and softly uneven front hem are visible beneath the white pad. Small drape depths and unseen rear edge are inferred.'});
  const coverPlane=new THREE.PlaneGeometry(cw,cd,32,12),cp=coverPlane.attributes.position;
  for(let i=0;i<cp.count;i++){const x=cp.getX(i),z=cp.getY(i);cp.setZ(i,.00045*Math.sin(x*19)*Math.cos(z*22));}coverPlane.computeVertexNormals();
  const top=kit.mesh(cover,'Pale changing cloth softly rippled top',coverPlane,cloth,0,clothTop-clothBottom,0);top.rotation.x=-Math.PI/2;
  function clothDrop(axis,fixed,length,drop){
    const pos=[],uv=[],idx=[],n=42;
    for(let row=0;row<2;row++)for(let i=0;i<=n;i++){
      const u=i/n,t=(u-.5)*length,y=clothTop-clothBottom-(row?(drop+.004*Math.cos(u*Math.PI*14)):.0005),out=fixed+(row?Math.sign(fixed)*.002*Math.sin(u*Math.PI*12):0);
      pos.push(...(axis==='x'?[t,y,out]:[out,y,t]));uv.push(u,row);
      if(row===0&&i<n){const a=i,b=i+1,c=i+n+2,e=i+n+1;idx.push(a,b,c,a,c,e);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();kit.mesh(cover,'Changing cloth short loose '+axis+' edge',g,cloth);
    const hem=[];for(let i=0;i<=n;i++){const k=((n+1)+i)*3;hem.push(pos.slice(k,k+3));}rail(cover,'Changing cloth fine undulating hem',hem,.0010,clothHem,{segments:48,radial:4});
  }
  clothDrop('x',cd/2,cw,.027);clothDrop('z',-cw/2,cd,.020);clothDrop('z',cw/2,cd,.020);

  const surface={...dresser,height:clothTop,id:'child-changing-top-cloth-1982'},padWidth=Math.min(.91,dresser.width*.65),padDepth=Math.min(.475,dresser.depth-.065),padOffset=-dresser.width*.125;
  supported({id:'child-changing-pad-1982',name:'Photographed white contoured changing pad',width:padWidth+.002,depth:padDepth+.002,height:.110,symbol:'changing-pad',
    notes:'Broad warm-white pad with a shallow center, softly raised sides and slightly higher end follows IMG_0043. It is empty; contour dimensions and concealed underside are inferred.'},surface,padOffset,.012,pad=>{
    const p=[],uv=[],idx=[],nx=36,nz=18;
    function point(u,v){
      const ax=Math.abs(u-.5)*2,az=Math.abs(v-.5)*2;
      const x=(u-.5)*padWidth*(1-.035*az**10),z=(v-.5)*padDepth*(1-.035*ax**10);
      const y=.039+.042*az**4+.020*ax**8+.007*(1-u)**10;return [x,y,z];
    }
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz;p.push(...point(u,v));uv.push(u,v);if(j<nz&&i<nx){const a=j*(nx+1)+i,b=a+1,c=a+nx+2,e=a+nx+1;idx.push(a,c,b,a,e,c);}}
    const topG=new THREE.BufferGeometry();topG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));topG.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));topG.setIndex(idx);topG.computeVertexNormals();kit.mesh(pad,'White changing pad shallow concave quilted top',topG,padWhite);
    const perimeter=[];for(let i=0;i<nx;i++)perimeter.push(point(i/nx,0));for(let j=0;j<nz;j++)perimeter.push(point(1,j/nz));for(let i=nx;i>0;i--)perimeter.push(point(i/nx,1));for(let j=nz;j>0;j--)perimeter.push(point(0,j/nz));
    const sides=[],suv=[],si=[];
    for(let i=0;i<perimeter.length;i++){
      const a=perimeter[i],b=perimeter[(i+1)%perimeter.length],k=sides.length/3;sides.push(...a,...b,b[0],0,b[2],a[0],0,a[2]);suv.push(0,1,1,1,1,0,0,0);si.push(k,k+1,k+2,k,k+2,k+3);
    }
    const sideG=new THREE.BufferGeometry();sideG.setAttribute('position',new THREE.Float32BufferAttribute(sides,3));sideG.setAttribute('uv',new THREE.Float32BufferAttribute(suv,2));sideG.setIndex(si);sideG.computeVertexNormals();kit.mesh(pad,'White changing pad softly tapered enclosed sides',sideG,padWhite);
    kit.box(pad,'White changing pad flat supported underside',padWidth*.96,.006,padDepth*.96,0,.003,0,padWhite);
    rail(pad,'Changing pad narrow stitched perimeter seam',perimeter.map(([x,y,z])=>[x,y-.007,z]),.0018,padSeam,{closed:true,segments:100,radial:4});
  });
  supported({id:'child-baby-powder-1982',name:'Photographed white powder tub with pink lid',width:.111,depth:.111,height:.192,symbol:'powder',
    notes:'White cylindrical powder container and pink lid follow IMG_0043. Faded plum label blocks are approximate; the small print and manufacturer cannot be verified.'},surface,dresser.width*.365,.005,p=>{
    lathe(p,'White powder tub rounded cylindrical body',[[0,0],[.044,0],[.048,.004],[.050,.014],[.050,.158],[.047,.171],[.043,.176],[0,.176]],powderCream,0,0,0,36);
    lathe(p,'Powder tub broad muted pink screw lid',[[0,.169],[.049,.169],[.054,.173],[.054,.187],[.051,.192],[0,.192]],powderPink,0,0,0,36);
    for(let i=0;i<34;i++){
      const a=i*Math.PI*2/34;rod(p,'Powder lid fine molded grip rib',[Math.sin(a)*.054,.175,Math.cos(a)*.054],[Math.sin(a)*.054,.185,Math.cos(a)*.054],.00065,powderPink,4);
    }
    // The photographed label is too small for reliable wording. Its muted
    // border, little oval and short blocks reproduce the visual structure.
    const panel=kit.mesh(p,'Powder tub pale front label stock',new THREE.CylinderGeometry(.0504,.0504,.129,24,1,true,-.47,.94),cloth,0,.085,0);panel.castShadow=false;
    for(const y of [.024,.146]){
      const pts=[];for(let i=0;i<=15;i++){const a=-.43+i/15*.86;pts.push([Math.sin(a)*.0508,y,Math.cos(a)*.0508]);}rail(p,'Powder label fine plum horizontal border',pts,.0008,powderLabel,{segments:16,radial:4});
    }
    for(const a of [-.43,.43])rod(p,'Powder label fine plum vertical border',[Math.sin(a)*.0508,.024,Math.cos(a)*.0508],[Math.sin(a)*.0508,.146,Math.cos(a)*.0508],.0008,powderLabel,4);
    const oval=kit.mesh(p,'Powder label small unlettered oval',new THREE.TorusGeometry(.011,.0011,4,20),powderLabel,0,.128,.051);oval.scale.x=.82;
    for(let i=0;i<6;i++)rounded(p,'Powder label short faded plum text-like mark',i%2?.023:.030,.0022,.001,0,.101-i*.010,.051,powderLabel,.0006);
  });

  const cabinet=kit.item({roomId,eras,...stand,name:'Photographed small pale nursery lamp cabinet',symbol:'cabinet',sourcePhoto,
    notes:'The pale cabinet beside the dresser is partially visible under the blue soldier lamp in IMG_0043. Estimated .44×.42×.82 m size, single small drawer, lower panel and hidden feet are restrained interpretations. This module supplies the support, not another lamp.'});
  for(const x of [-1,1])for(const z of [-1,1])rounded(cabinet,'Pale nursery cabinet short square foot',.047,.060,.047,x*(stand.width/2-.054),.030,z*(stand.depth/2-.056),standPaint,.004);
  rounded(cabinet,'Pale nursery cabinet enclosed case',stand.width-.028,stand.height-.083,stand.depth-.028,0,(stand.height+.023)/2,0,standPaint,.008);
  rounded(cabinet,'Pale nursery cabinet projecting top',stand.width,.031,stand.depth,0,stand.height-.0155,0,standPaint,.010);
  rounded(cabinet,'Pale nursery cabinet subtle recessed front',stand.width-.056,stand.height-.154,.007,0,(stand.height+.005)/2,stand.depth/2-.014,standEdge,.006);
  const frontZ=stand.depth/2-.012;
  rounded(cabinet,'Pale nursery cabinet upper drawer face',stand.width-.071,.123,.009,0,stand.height-.103,frontZ,standPaint,.005);
  rounded(cabinet,'Pale nursery cabinet lower inset panel',stand.width-.091,stand.height-.300,.008,0,(stand.height-.149)/2,frontZ,standPaint,.007);
  const pull=kit.cylinder(cabinet,'Pale nursery cabinet small plain drawer knob',.007,.007,.009,0,stand.height-.106,stand.depth/2-.0045,bronze,12);pull.rotation.x=Math.PI/2;
  rounded(cabinet,'Pale nursery cabinet shallow lower plinth',stand.width-.018,.031,stand.depth-.018,0,.063,0,standPaint,.005);

  const mobileBottom=1.50,mobileTop=Math.min(2.325,plan.wallTop-plan.floorY-.030),mobileAnchor=at(dresser,-.05,.055);
  if(mobileTop<2.20)throw new Error('The photographed nursery mobile needs its documented ceiling clearance.');
  const mobile=kit.item({id:'child-rainbow-mobile-1982',name:'Photographed hanging rainbows and little figures',roomId,eras,...mobileAnchor,yaw:dresser.yaw,width:.88,depth:.43,height:mobileTop-mobileBottom,bottom:mobileBottom,collide:false,category:'detail',symbol:'mobile',sourcePhoto,supportMode:'suspended',
    notes:'Three small rainbow arcs and four indistinct little hanging figure silhouettes follow IMG_0043. Rainbow widths are enlarged to .16–.20 m and figures to .14–.16 m for readability at Jared’s request. Exact figures and the mostly unseen overhead support are inferred.'});
  const Y=y=>y-mobileBottom,barY=mobileTop-.082;
  const hook=kit.mesh(mobile,'Nursery mobile tiny upper suspension loop',new THREE.TorusGeometry(.006,.0012,4,18),wire,0,Y(mobileTop-.0072),0);
  rod(mobile,'Nursery mobile short central hanging thread',[0,Y(mobileTop-.013),0],[0,Y(barY),0],.0010,thread,6);
  const ornaments=[
    {kind:'rainbow',x:.250,z:-.040,bottom:2.065,size:.190,angle:.19,tilt:.16},
    {kind:'rainbow',x:-.250,z:.080,bottom:1.807,size:.200,angle:-.20,tilt:-.18},
    {kind:'rainbow',x:.105,z:.135,bottom:1.580,size:.160,angle:.48,tilt:.22},
    {kind:'figure',x:.012,z:-.115,bottom:1.900,size:.155,angle:.10,coat:colors.blue,hat:colors.plum},
    {kind:'figure',x:.335,z:.075,bottom:1.760,size:.145,angle:-.30,coat:colors.plum,hat:colors.brown},
    {kind:'figure',x:-.145,z:.118,bottom:1.560,size:.145,angle:.19,coat:colors.brown,hat:colors.pale},
    {kind:'figure',x:.340,z:-.095,bottom:1.555,size:.160,angle:.33,coat:colors.green,hat:colors.rust},
  ];
  function arcShape(ro,ri){
    const shape=new THREE.Shape();shape.absarc(0,0,ro,0,Math.PI,false);shape.lineTo(-ri,0);shape.absarc(0,0,ri,Math.PI,0,true);shape.closePath();return shape;
  }
  function rainbow(parent,width){
    const ro=width/2,ri=ro*.43,border=.0024;
    const body=new THREE.ExtrudeGeometry(arcShape(ro,ri),{depth:.007,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0007,bevelSegments:1,curveSegments:18});body.translate(0,0,-.0035);kit.mesh(parent,'Small hanging rainbow dark molded edge',body,outline);
    const bands=[colors.rust,colors.gold,colors.pale,colors.green,colors.blue],step=(ro-ri-2*border)/bands.length;
    bands.forEach((m,i)=>{
      const r0=ro-border-i*step,r1=r0-step+.0003;
      for(const side of [-1,1]){const face=kit.mesh(parent,'Small rainbow painted color band',new THREE.ShapeGeometry(arcShape(r0,r1),20),m,0,0,side*.0045);if(side<0)face.rotation.y=Math.PI;}
    });
  }
  function littleFigure(parent,height,coat,hat){
    const s=height/.150;
    // These are small suspended toy silhouettes, not a reconstruction of the
    // people in the photograph or a claim about a particular character.
    const body=rounded(parent,'Mobile little figure painted coat',.047*s,.057*s,.014*s,0,.071*s,0,coat,.013*s);
    ellipsoid(parent,'Mobile little figure dark hood outline',0,.118*s,0,.027*s,.026*s,.010*s,outline,12);
    ellipsoid(parent,'Mobile little figure pale round face',0,.118*s,.010*s,.019*s,.019*s,.005*s,cream,12);
    ellipsoid(parent,'Mobile little figure small painted hat',0,.140*s,0,.026*s,.010*s,.012*s,hat,12);
    for(const side of [-1,1]){
      rod(parent,'Mobile little figure short dangling leg',[side*.012*s,.015*s,0],[side*.011*s,.046*s,0],.006*s,coat,7);
      ellipsoid(parent,'Mobile little figure small dark boot',side*.013*s,.008*s,.003*s,.011*s,.008*s,.009*s,outline,10);
      rod(parent,'Mobile little figure short hanging arm',[side*.026*s,.081*s,0],[side*.035*s,.056*s,.001*s],.0055*s,coat,7);
      ellipsoid(parent,'Mobile little figure tiny cream hand',side*.036*s,.053*s,.002*s,.006*s,.006*s,.006*s,cream,9);
      ellipsoid(parent,'Mobile little figure tiny dark eye',side*.006*s,.120*s,.015*s,.0014*s,.0018*s,.0012*s,outline,7);
    }
    ellipsoid(parent,'Mobile little figure small warm nose',0,.113*s,.015*s,.003*s,.002*s,.002*s,colors.rust,8);
    body.rotation.z=.035;
  }
  for(const [index,o] of ornaments.entries()){
    const p=new THREE.Group();p.name=`Nursery mobile ${o.kind} ${index+1}`;p.position.set(o.x,Y(o.bottom),o.z);p.rotation.y=o.angle;if(o.tilt)p.rotation.z=o.tilt;mobile.add(p);
    if(o.kind==='rainbow')rainbow(p,o.size);else littleFigure(p,o.size,o.coat,o.hat);
    rod(mobile,'Nursery mobile fine spreading upper wire',[0,Y(barY),0],[o.x,Y(barY-.012),o.z],.0014,wire,6);
    const attachY=o.bottom+(o.kind==='rainbow'?o.size*.49:o.size);
    rod(mobile,'Nursery mobile thin vertical ornament thread',[o.x,Y(barY-.012),o.z],[o.x,Y(attachY),o.z],.0010,thread,5);
  }

  const result=kit.finish();
  const dresserAnchor={...dresser,topY:dresser.height,topAboveFloor:dresser.height},standAnchor={...stand,topY:stand.height,topAboveFloor:stand.height};
  const anchors={dresser: dresserAnchor,lampStand:standAnchor,blueLampSupport:{id:stand.id,x:stand.x,z:stand.z,topY:stand.height,topAboveFloor:stand.height},
    pad:{...at(dresser,padOffset,.012),width:padWidth,depth:padDepth,bottomAboveFloor:clothTop,highestPointAboveFloor:clothTop+.110},
    mobile:{...mobileAnchor,topAboveFloor:mobileTop,bottomAboveFloor:mobileBottom,ornamentCount:ornaments.length,rainbowWidths:[.19,.20,.16],sourcePhoto}};
  result.group.userData.photoDetails={sourcePhoto,eras,anchors,visibleLampId:'child-blue-soldier-lamp-1982',createsLampGeometry:false,
    evidence:'Dark dresser, pale cloth, white contoured pad, white/pink powder tub, small pale lamp cabinet, hanging rainbows and tiny figures are visible in the supplied photograph.',
    uncertainty:'Exact dimensions, lower drawers, feet, cabinet internals, small label wording, mobile identities and overhead support construction are inferred. Mobile elements are intentionally enlarged for readability.'};
  return {...result,anchors,notes:[
    'IMG_0043 supplies the 1982 west-wall changing dresser, pale cloth, white pad, pink-lidded powder container, adjacent pale cabinet and suspended rainbows with small figures. The existing blue soldier lamp is supported by the cabinet through returned anchors; no second lamp is built here.',
    'All six records and both furniture colliders belong only to 1982. The dresser front faces east, its pad and powder share the cloth-covered top, and the mobile remains above the pad and below the ceiling. Exact measurements and cropped lower construction remain estimates.',
    'The mobile rainbows are .16–.20 m wide and its simple toy figures are .145–.160 m high, deliberately somewhat larger for viewing. Their identities are unresolved, and the powder label avoids invented manufacturer names or text.',
  ]};
}
