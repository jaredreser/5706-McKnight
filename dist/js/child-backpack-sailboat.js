/* The dark backpack and blue toy sailboat from Jared's supplied home-video stills.
 * Front is +Z for the bag; the boat's long axis is X and its bow is +X.
 * Hidden construction, exact sizes and resting positions are estimates.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildBackpackSailboat(THREE,plan,{backpack,sailboat}={}){
  const kit=createFurnishingKit(THREE,plan,'Childhood backpack and toy sailboat');
  const bagAt={x:2.60,z:-4.22,yaw:Math.PI/2,bottom:.006,supportId:'child-photo-carpet',...backpack};
  const boatAt={x:3.65,z:-2.495,yaw:0,bottom:.5035,supportId:'child-rocking-chair',...sailboat};
  const material=(name,color,roughness=.85,options={})=>kit.material(name,color,{roughness,wood:false,...options});
  const fabric=material('Backpack charcoal woven fabric',0x292c2b,.97),
    pocketCloth=material('Backpack slightly lighter front pocket',0x343735,.96),
    strapCloth=material('Backpack dark padded straps',0x242826,.99),
    piping=material('Backpack faded tan-gray piping',0xa49b81,.91),
    zipper=material('Backpack dark zipper channel',0x181b19,.87),
    zipMetal=material('Backpack dull zipper pull metal',0x918a74,.55,{metalness:.3}),
    badge=material('Backpack pale cloth badge',0xc9c8ae,.97),
    badgeMark=material('Backpack indistinct badge stitching',0x777c6b,.98),
    hullBlue=material('Toy sailboat blue molded hull',0x287fc4,.43),
    deckBlue=material('Toy sailboat pale blue deck',0x59a3d3,.48),
    cockpitBlue=material('Toy sailboat recessed blue cockpit',0x245a8d,.6),
    hullRed=material('Toy sailboat red lower hull',0xb8343a,.49),
    sparYellow=material('Toy sailboat yellow mast and boom',0xe3b936,.44),
    sailWhite=material('Toy sailboat white sail fabric',0xf1eee0,.98,{side:THREE.DoubleSide}),
    seamWhite=material('Toy sailboat pale sail seams',0xc9c7b8,.99),
    cord=material('Toy sailboat fine rigging thread',0xa69c7e,.99);

  function tube(parent,name,mat,points,radius=.002,steps=32,closed=false){
    return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),steps,radius,6,closed),mat);
  }
  function rod(parent,name,mat,a,b,r=.003,segments=12){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const m=kit.cylinder(parent,name,r,r,delta.length(),...start.add(end).multiplyScalar(.5).toArray(),mat,segments);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  }
  function paddedShape(width,height,round=.035){
    const s=new THREE.Shape(),r=round,w=width/2;
    s.moveTo(-w+r,0);s.lineTo(w-r,0);s.quadraticCurveTo(w,0,w,r);
    s.lineTo(w,height-r*2);s.bezierCurveTo(w,height-r*.5,w*.58,height,0,height);
    s.bezierCurveTo(-w*.58,height,-w,height-r*.5,-w,height-r*2);
    s.lineTo(-w,r);s.quadraticCurveTo(-w,0,-w+r,0);s.closePath();return s;
  }
  function paddedCase(parent,name,shape,mat,thickness,x,y,z,bevel=.008){
    const g=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:10});
    g.translate(0,0,-thickness/2);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function strapRibbon(parent,name,points,width=.025){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),positions=[],indices=[],steps=22;
    for(let i=0;i<=steps;i++){
      const p=curve.getPoint(i/steps);
      for(const [dx,dz] of [[-width/2,-.0025],[width/2,-.0025],[width/2,.0025],[-width/2,.0025]])positions.push(p.x+dx,p.y,p.z+dz);
    }
    for(let i=0;i<steps;i++)for(let j=0;j<4;j++){
      const a=i*4+j,b=i*4+(j+1)%4,c=a+4,d=b+4;indices.push(a,b,c,b,d,c);
    }
    indices.push(0,2,1,0,3,2,steps*4,steps*4+1,steps*4+2,steps*4,steps*4+2,steps*4+3);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();return kit.mesh(parent,name,g,strapCloth);
  }

  const bag=kit.item({id:'child-black-backpack',name:'Dark childhood backpack with pale piping',roomId:'child',
    ...bagAt,width:.27,depth:.19,height:.37,category:'detail',symbol:'bag',collide:false,eras:[1987],
    sourcePhotos:['IMG_0282(1).jpeg','IMG_0285(1).jpeg'],
    notes:'The supplied views show a rounded dark backpack with pale piping, a large front zipper pocket, side thickness, shoulder straps and a light rectangular badge. The badge remains unreadable; no brand is assigned. Child-sized dimensions and hidden back construction are estimates.'});
  const outline=paddedShape(.248,.311,.043);
  paddedCase(bag,'Rounded charcoal backpack body',outline,fabric,.096,0,.009,0,.009);
  const border=outline.getPoints(28).map(p=>[p.x,p.y+.009,.058]);
  tube(bag,'Pale piping around backpack front panel',piping,border,.0025,72,true);
  const outerZip=[[-.120,.102,.052],[-.120,.229,.052],[-.105,.282,.052],[-.067,.311,.052],[0,.322,.052],[.067,.311,.052],[.105,.282,.052],[.120,.229,.052],[.120,.102,.052]];
  tube(bag,'Main arched zipper shadow',zipper,outerZip,.0031,58);
  tube(bag,'Main zipper pale stitched edge',piping,outerZip.map(([x,y,z])=>[x,y,z+.0022]),.0009,58);
  for(const side of [-1,1]){
    strapRibbon(bag,'Padded shoulder strap',[[side*.065,.305,-.050],[side*.078,.263,-.080],[side*.090,.177,-.088],[side*.100,.087,-.075],[side*.097,.043,-.046]]);
    kit.box(bag,'Shoulder strap lower attachment',.029,.026,.007,side*.095,.047,-.053,strapCloth);
    kit.box(bag,'Small dark strap adjuster',.031,.015,.011,side*.097,.068,-.074,zipper);
  }
  tube(bag,'Open nylon carry handle',strapCloth,[[-.034,.315,-.012],[-.035,.344,-.015],[0,.359,-.016],[.035,.344,-.015],[.034,.315,-.012]],.005,28);
  const pocketShape=paddedShape(.202,.160,.019);
  paddedCase(bag,'Raised front zipper pocket',pocketShape,pocketCloth,.022,0,.030,.066,.006);
  const pocketEdge=pocketShape.getPoints(22).map(p=>[p.x,p.y+.030,.084]);
  tube(bag,'Contrasting front pocket seam',piping,pocketEdge,.0021,56,true);
  tube(bag,'Front pocket zipper channel',zipper,[[-.096,.177,.085],[-.048,.184,.086],[0,.185,.086],[.048,.184,.086],[.096,.177,.085]],.0026,28);
  tube(bag,'Front pocket pale zipper teeth',piping,[[-.093,.179,.088],[0,.187,.088],[.093,.179,.088]],.001,24);
  const pull=kit.box(bag,'Small front zipper pull',.009,.019,.002,-.085,.168,.089,zipMetal);pull.rotation.z=-.22;
  const upperPull=kit.box(bag,'Small main zipper pull',.007,.019,.002,.115,.232,.057,zipMetal);upperPull.rotation.z=.22;
  kit.box(bag,'Unlettered pale rectangular cloth badge',.078,.047,.0018,-.005,.089,.088,badge);
  for(const [xx,yy,w] of [[-.024,.100,.019],[.001,.100,.025],[-.020,.089,.028],[.016,.088,.014],[-.015,.079,.033]]){
    kit.box(bag,'Indistinct badge thread mark',w,.0025,.0008,xx,yy,.0895,badgeMark);
  }

  const boat=kit.item({id:'child-blue-sailboat',name:'Blue toy sailboat with white sails and yellow mast',roomId:'child',
    ...boatAt,width:.39,depth:.15,height:.45,category:'detail',symbol:'toy',collide:false,eras:[1987],
    support:'Red cushion on the bedroom rocking chair',supportSurfaceY:boatAt.bottom,
    sourcePhotos:['IMG_0283(1).jpeg'],
    notes:'The supplied home-video still shows a little molded blue sailboat, red lower hull, white triangular sail fabric and a yellow spar. It rests on the red rocking-chair seat as Jared requests, retaining its 1987 availability. Two simple sails, a yellow mast and boom, recessed cockpit and sparse thread rigging give it full three-dimensional form. Exact unseen construction and dimensions are estimates.'});
  const hullOutline=new THREE.Shape();
  hullOutline.moveTo(-.177,-.034);hullOutline.quadraticCurveTo(-.192,0,-.177,.034);
  hullOutline.bezierCurveTo(-.128,.079,.072,.075,.190,0);
  hullOutline.bezierCurveTo(.072,-.075,-.128,-.079,-.177,-.034);hullOutline.closePath();
  let points=hullOutline.getPoints(24);
  if(points[0].distanceTo(points.at(-1))<.00001)points.pop();
  const area=points.reduce((sum,p,i)=>sum+p.x*points[(i+1)%points.length].y-p.y*points[(i+1)%points.length].x,0);
  if(area<0)points.reverse();
  function hullBand(name,mat,rings){
    const positions=[],indices=[],n=points.length;
    for(const [scale,y] of rings)for(const p of points)positions.push(p.x*scale,y,p.y*scale);
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<n;i++){
      const j=(i+1)%n,a=row*n+i,b=row*n+j,c=(row+1)*n+i,d=(row+1)*n+j;
      indices.push(a,c,b,b,c,d);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();return kit.mesh(boat,name,g,mat);
  }
  hullBand('Curved red underside and lower hull',hullRed,[[.71,0],[.84,.012],[.97,.028]]);
  hullBand('Rounded blue molded hull sides',hullBlue,[[.97,.028],[1,.052],[.99,.067]]);
  const bottom=kit.mesh(boat,'Flat red hull bottom',new THREE.ShapeGeometry(hullOutline,24),hullRed,0,0,0);
  bottom.rotation.x=Math.PI/2;bottom.scale.set(.71,.71,1);
  const deckShape=hullOutline.clone(),cockpit=new THREE.Path();
  cockpit.moveTo(-.130,-.025);cockpit.lineTo(-.041,-.025);cockpit.lineTo(-.041,.025);cockpit.lineTo(-.130,.025);cockpit.closePath();deckShape.holes.push(cockpit);
  const deck=kit.mesh(boat,'Blue deck with open cockpit',new THREE.ShapeGeometry(deckShape,24),deckBlue,0,.062,0);deck.rotation.x=-Math.PI/2;
  kit.box(boat,'Recessed blue cockpit floor',.089,.003,.050,-.0855,.034,0,cockpitBlue);
  for(const s of [-1,1])kit.box(boat,'Cockpit side wall',.089,.027,.002,-.0855,.048,s*.025,cockpitBlue);
  for(const xx of [-.130,-.041])kit.box(boat,'Cockpit end wall',.002,.027,.050,xx,.048,0,cockpitBlue);
  tube(boat,'Rounded blue gunwale',deckBlue,points.map(p=>[p.x*.99,.066,p.y*.99]),.0023,100,true);
  kit.cylinder(boat,'Yellow mast socket',.009,.010,.013,.014,.069,0,sparYellow,16);
  rod(boat,'Narrow yellow mast',sparYellow,[.014,.069,0],[.014,.440,0],.0034,14);
  rod(boat,'Yellow horizontal boom',sparYellow,[.014,.106,0],[-.153,.106,0],.0025,12);
  const cap=kit.mesh(boat,'Rounded mast tip',new THREE.SphereGeometry(.0035,10,6),sparYellow,.014,.440,0);
  cap.castShadow=false;
  function sail(name,a,b,c){
    const positions=[],uvs=[],indices=[],rows=12,index=(i,j)=>i*(rows+1)-i*(i-1)/2+j;
    for(let i=0;i<=rows;i++)for(let j=0;j<=rows-i;j++){
      const v=i/rows,w=j/rows,u=1-v-w;
      positions.push(a[0]*u+b[0]*v+c[0]*w,a[1]*u+b[1]*v+c[1]*w,.009*27*u*v*w);
      uvs.push(v,w);
    }
    for(let i=0;i<rows;i++)for(let j=0;j<rows-i;j++){
      const a=index(i,j),b=index(i+1,j),c=index(i,j+1);indices.push(a,b,c);
      if(j<rows-i-1)indices.push(b,index(i+1,j+1),c);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();kit.mesh(boat,name,g,sailWhite);
    for(const [from,to] of [[a,b],[b,c],[c,a]])rod(boat,'Fine stitched sail hem',seamWhite,from,to,.0007,6);
    const nearTop=a.map((n,k)=>n*.54+b[k]*.46),nearMast=a.map((n,k)=>n*.54+c[k]*.46);
    rod(boat,'Subtle sail panel seam',seamWhite,nearTop,nearMast,.00045,5);
  }
  sail('Curved white main sail',[.008,.427,0],[-.149,.111,0],[.008,.111,0]);
  sail('White triangular foresail',[.021,.419,0],[.021,.111,0],[.174,.092,0]);
  rod(boat,'Fine bow stay',cord,[.015,.437,0],[.182,.067,0],.00065,6);
  rod(boat,'Fine stern stay',cord,[.012,.437,0],[-.178,.067,0],.00065,6);

  const result=kit.finish();
  result.group.userData={...result.group.userData,photoReferences:['IMG_0282(1).jpeg','IMG_0285(1).jpeg','IMG_0283(1).jpeg'],
    backpackFront:'+Z',sailboatLongAxis:'X',backpackSupport:bagAt.supportId,sailboatSupport:boatAt.supportId,brandAssigned:false};
  return result;
}
