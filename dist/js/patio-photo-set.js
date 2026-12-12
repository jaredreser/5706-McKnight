// The 1987 blue patio set follows IMG_0053 and Jared's four-button correction.
// Geometry joins the backyard kit so its meshes and solid-part collisions use
// the same era and visibility rules as the existing outdoor objects.
export function buildPhotographedPatio(THREE,{kit,makeItem,collision,localCollision,helpers,centerX=-.8,centerZ=-13.65}){
  const {box,cylinder,rod,sphere,torus,curveRod}=helpers;
  const m={
    blue:kit.material('1987 patio saturated blue enamel frame',0x286c91,{roughness:.43,metalness:.42}),
    canopy:kit.material('1987 patio blue umbrella cloth',0x307eae,{roughness:.89,side:THREE.DoubleSide}),
    canopyShade:kit.material('1987 patio alternating blue umbrella cloth',0x2c709e,{roughness:.89,side:THREE.DoubleSide}),
    white:kit.material('1987 patio white umbrella piping',0xe9e9df,{roughness:.84}),
    cushion:kit.material('1987 patio light gray cushion fabric',0xc7ccc9,{roughness:.96}),
    seam:kit.material('1987 patio cushion soft edge seam',0xb4bcb8,{roughness:.96}),
    button:kit.material('1987 patio cushion muted rose tuft button',0x927970,{roughness:.88}),
    glass:kit.material('1987 patio clear circular glass tabletop',0xbdcfcc,{roughness:.15,metalness:.13,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}),
    chrome:kit.material('1987 patio umbrella bright metal pole',0xb4b9b7,{roughness:.24,metalness:.80}),
    ivory:kit.material('1987 patio umbrella ivory crank housing',0xe1e1d5,{roughness:.58}),
    dark:kit.material('1987 patio dark rubber feet and fasteners',0x303b3d,{roughness:.90}),
    pot:kit.material('1987 umbrella planter weathered gray finish',0x8d9293,{roughness:.92}),
    potDark:kit.material('1987 umbrella planter lower weathering',0x696b70,{roughness:.94}),
    soil:kit.material('1987 umbrella planter dark soil',0x504735,{roughness:1}),
    green:kit.material('1987 umbrella planter broad green leaves',0x407a43,{roughness:.86,side:THREE.DoubleSide}),
    paleLeaf:kit.material('1987 umbrella planter pale leaf margins',0xbac396,{roughness:.92,side:THREE.DoubleSide}),
    vein:kit.material('1987 umbrella planter pale leaf veins',0x8fa26d,{roughness:.89}),
    flowers:kit.material('1987 umbrella planter coral pink flowers',0xd8816f,{roughness:.88,side:THREE.DoubleSide}),
    flowerCenter:kit.material('1987 umbrella planter tiny warm flower centers',0xd4ab55,{roughness:.89}),
  };
  for(const material of Object.values(m))material.userData.keepColor=true;
  const ids=[],cushionRecords=[];
  const item=(id,name,x,z,w,d,h,extra={})=>{
    ids.push(id);return makeItem(id,name,x,z,w,d,h,{eras:[1987],symbol:'patio',sourcePhotos:['IMG_0053.jpeg'],spatialScope:'photographed-blue-patio',...extra});
  };
  function flatBar(p,name,points,width,thickness,material,steps=20){
    const curve=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a))),positions=[],indices=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,point=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
      const normal=new THREE.Vector3(0,-tangent.z,tangent.y).normalize();
      for(const [across,depth]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const v=point.clone().add(new THREE.Vector3(across*width/2,0,0)).addScaledVector(normal,depth*thickness/2);positions.push(...v.toArray());
      }
    }
    for(let i=0;i<steps;i++)for(let j=0;j<4;j++){
      const a=i*4+j,b=i*4+(j+1)%4,c=a+4,d=b+4;indices.push(a,c,b,b,c,d);
    }
    indices.push(0,1,2,0,2,3,steps*4,steps*4+2,steps*4+1,steps*4,steps*4+3,steps*4+2);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return kit.mesh(p,name,g,material);
  }
  function plumpCushion(p,name,w,h,d,{frontSign=1,tufts=[],columns=22,rows=22}={}){
    // A closed, softly inflated cloth surface. Tufts pull this real surface
    // inward, rather than drawing dark circles on an unchanged flat cushion.
    const positions=[],uvs=[],indices=[],front=[],back=[],perimeter=[];
    const xy=(u,v)=>[u*w/2*(1-.11*Math.pow(v,10)),v*h/2*(1-.11*Math.pow(u,10))];
    for(const side of [frontSign,-frontSign]){
      const ids=side===frontSign?front:back;
      for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
        const u=col/columns*2-1,v=row/rows*2-1,[x,y]=xy(u,v);
        const inflate=Math.pow(Math.max(0,(1-u**4)*(1-v**4)),.55);
        let depth=.012+(d/2-.012)*inflate;
        if(side===frontSign)for(const tuft of tufts){
          const dx=x-tuft.x,dy=y-tuft.y,r2=dx*dx+dy*dy,r=Math.sqrt(r2);
          const bowl=.022*Math.exp(-r2/(2*.026**2));
          const fold=(Math.exp(-((dx+dy)**2)/(4*.007**2))+Math.exp(-((dx-dy)**2)/(4*.007**2)))*.0022*(r/.03)*Math.exp(-r2/(.055**2));
          depth-=bowl+fold;
        }
        ids.push(positions.length/3);positions.push(x,y,side*depth);uvs.push((u+1)/2,(v+1)/2);
      }
    }
    const addFace=(ids,sign)=>{
      for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
        const i=row*(columns+1)+col,a=ids[i],b=ids[i+1],c=ids[i+columns+1],d=ids[i+columns+2];
        if(sign>0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);
      }
    };
    addFace(front,frontSign);addFace(back,-frontSign);
    for(let col=0;col<columns;col++)perimeter.push(col);
    for(let row=0;row<rows;row++)perimeter.push(row*(columns+1)+columns);
    for(let col=columns;col>0;col--)perimeter.push(rows*(columns+1)+col);
    for(let row=rows;row>0;row--)perimeter.push(row*(columns+1));
    for(let i=0;i<perimeter.length;i++){
      const j=perimeter[i],k=perimeter[(i+1)%perimeter.length],a=front[j],b=front[k],c=back[j],d=back[k];
      if(frontSign>0)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
    const mesh=kit.mesh(p,name,g,m.cushion);
    const seamPoints=perimeter.map(i=>new THREE.Vector3(positions[front[i]*3],positions[front[i]*3+1],0));
    kit.mesh(p,name+' soft perimeter seam',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPoints,true),64,.0016,4,true),m.seam);
    // Sample the constructed triangles so each button stem starts in the
    // actual cloth after tessellation. These objects exist only during build.
    const localMesh=new THREE.Mesh(g,m.cushion),ray=new THREE.Raycaster();
    const surfaceAt=(x,y)=>{
      ray.set(new THREE.Vector3(x,y,frontSign*d),new THREE.Vector3(0,0,-frontSign));
      const hit=ray.intersectObject(localMesh)[0];
      if(!hit)throw new Error('Patio tuft does not meet its cushion surface');
      return hit.point.z;
    };
    return {mesh,surfaceAt};
  }

  const tableId='backyard-blue-patio-table-1987';
  const table=item(tableId,'Blue metal circular glass patio table',centerX,centerZ,1.26,1.26,.78,{
    symbol:'table',tabletop:{shape:'circle',diameter:1.20,height:.755,material:'clear glass',poleOpeningDiameter:.056},
    notes:'IMG_0053 establishes the round glass top and matching blue metal rim and frame. Estimated diameter is 1.24 m including the rim, at the remembered table anchor. The concealed four-leg bracing is interpreted.'
  });
  torus(table,'Blue round glass-table outer rim',.611,.018,0,.750,0,m.blue,true,72);
  const glass=kit.mesh(table,'Clear round glass tabletop with central umbrella hole',new THREE.RingGeometry(.028,.596,80),m.glass,0,.755,0);glass.rotation.x=-Math.PI/2;glass.castShadow=false;
  const glassEdge=kit.mesh(table,'Thin exposed circular glass edge',new THREE.CylinderGeometry(.596,.596,.008,80,1,true),m.glass,0,.751,0);glassEdge.castShadow=false;
  torus(table,'Blue umbrella socket collar in table',.033,.006,0,.753,0,m.blue,true,24);
  for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2,xx=Math.cos(a),zz=Math.sin(a);
    curveRod(table,'Blue bowed table leg',[[xx*.46,.018,zz*.46],[xx*.39,.21,zz*.39],[xx*.25,.52,zz*.25],[xx*.40,.728,zz*.40]],.015,m.blue,22);
    cylinder(table,'Patio table small dark foot',.023,.023,.022,xx*.46,.011,zz*.46,m.dark,10);
    rod(table,'Blue table radial under-glass support',[0,.713,0],[xx*.57,.713,zz*.57],.012,m.blue,.012,8);
    localCollision(tableId,'Blue patio table narrow leg',table,xx*.36,zz*.36,.24,.24,.01,.73);
  }
  torus(table,'Blue round table lower brace',.24,.012,0,.27,0,m.blue,true,36);
  for(let i=0;i<7;i++){
    const zz=-.54+i*.18,half=Math.sqrt(.63*.63-zz*zz);
    localCollision(tableId,'Circular glass tabletop collision strip',table,0,zz,half*2,.18,.728,.777);
  }

  const umbrellaId='backyard-blue-patio-umbrella-1987',radius=1.30,peak=2.47,edge=2.07,valance=.16;
  const umbrella=item(umbrellaId,'Large blue umbrella with white trim',centerX,centerZ,2.64,2.64,2.53,{
    canopy:{diameter:radius*2,panels:8,peakHeight:peak,edgeHeight:edge,lowestValanceHeight:edge-valance,whiteTrim:true},
    operation:'static open canopy',notes:'The photo resolves blue cloth, white piping, a silver center pole and ivory crank housing. The full open canopy is estimated at 2.60 m across; its hidden apex and rib layout are interpreted. Only the actual pole blocks walking.'
  });
  cylinder(umbrella,'Umbrella low round support base',.19,.21,.035,0,.0175,0,m.blue,40);
  cylinder(umbrella,'Umbrella continuous silver pole',.020,.022,2.44,0,1.255,0,m.chrome,20);
  const hub=cylinder(umbrella,'Umbrella pale crank housing',.047,.043,.130,0,1.375,0,m.ivory,18);hub.scale.z=.85;
  rod(umbrella,'Umbrella silver crank axle',[.025,1.355,0],[.085,1.355,0],.008,m.chrome,.008,10);
  rod(umbrella,'Umbrella bent silver crank arm',[.083,1.355,0],[.083,1.265,.012],.006,m.chrome,.006,8);
  const handle=cylinder(umbrella,'Umbrella small dark crank grip',.011,.011,.047,.103,1.265,.012,m.dark,10);handle.rotation.z=Math.PI/2;
  cylinder(umbrella,'Umbrella sliding rib collar',.037,.037,.067,0,1.865,0,m.ivory,16);
  for(let panel=0;panel<8;panel++){
    const positions=[],uvs=[],indices=[],angular=8,rings=6;
    for(let ring=0;ring<=rings;ring++)for(let j=0;j<=angular;j++){
      const t=ring/rings,within=j/angular,a=(panel+within)*Math.PI/4,r=radius*t*(1-.027*Math.sin(within*Math.PI));
      const yy=peak-(peak-edge)*Math.pow(t,.72)-.030*Math.sin(within*Math.PI)*t*t;
      positions.push(Math.sin(a)*r,yy,Math.cos(a)*r);uvs.push(within,t);
    }
    for(let ring=0;ring<rings;ring++)for(let j=0;j<angular;j++){const a=ring*(angular+1)+j,b=a+1,c=a+angular+1,d=c+1;indices.push(a,c,b,b,c,d);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();kit.mesh(umbrella,'Blue umbrella cloth canopy panel',geo,panel%2?m.canopyShade:m.canopy);
    const valanceVertices=[],valanceIndices=[],hem=[];
    for(let j=0;j<=angular;j++){
      const t=j/angular,a=(panel+t)*Math.PI/4,r=radius*(1-.027*Math.sin(t*Math.PI)),top=edge-.030*Math.sin(t*Math.PI),bottom=top-valance+.045*Math.pow(Math.cos(t*Math.PI),2);
      valanceVertices.push(Math.sin(a)*r,top,Math.cos(a)*r,Math.sin(a)*r,bottom,Math.cos(a)*r);hem.push([Math.sin(a)*r,bottom,Math.cos(a)*r]);
      if(j<angular){const a=j*2;valanceIndices.push(a,a+1,a+2,a+2,a+1,a+3);}
    }
    const vgeo=new THREE.BufferGeometry();vgeo.setAttribute('position',new THREE.Float32BufferAttribute(valanceVertices,3));vgeo.setIndex(valanceIndices);vgeo.computeVertexNormals();kit.mesh(umbrella,'Blue umbrella softly scalloped valance',vgeo,panel%2?m.canopyShade:m.canopy);
    curveRod(umbrella,'White piping along scalloped umbrella hem',hem,.0065,m.white,20);
    const a=panel*Math.PI/4;
    rod(umbrella,'White short umbrella valance corner trim',[Math.sin(a)*radius,edge,Math.cos(a)*radius],[Math.sin(a)*radius,edge-valance+.045,Math.cos(a)*radius],.0055,m.white,.0055,6);
    curveRod(umbrella,'Umbrella slim underside rib',[[0,peak-.035,0],[Math.sin(a)*.50,2.27,Math.cos(a)*.50],[Math.sin(a)*.96,2.15,Math.cos(a)*.96],[Math.sin(a)*radius,edge-.008,Math.cos(a)*radius]],.005,m.chrome,18);
    rod(umbrella,'Umbrella open support spoke',[0,1.89,0],[Math.sin(a)*.58,2.25,Math.cos(a)*.58],.0045,m.chrome,.0045,7);
  }
  sphere(umbrella,'Blue umbrella small top cap',.035,0,peak+.020,0,m.blue,1,.68,1);
  localCollision(umbrellaId,'Umbrella actual center pole',umbrella,0,0,.052,.052,.02,2.49);

  const planterId='backyard-umbrella-planter-1987';
  const planter=item(planterId,'Flower planter surrounding the umbrella pole',centerX,centerZ,.62,.62,.35,{
    symbol:'planter',bottom:.755,supportId:tableId,supportSurfaceY:.755,planter:{outerDiameter:.44,innerDiameter:.072,height:.13,splitHalves:true},
    notes:'The low weathered gray planter surrounds the pole on the glass table. Broad green leaves have pale margins and coral-pink flowers. Two joined halves follow the visible seam; exact plant species and unseen pot shape remain uncertain.'
  });
  const section=[[.036,0],[.205,0],[.220,.125],[.214,.136],[.196,.136],[.187,.019],[.036,.019]].map(([x,y])=>new THREE.Vector2(x,y));
  kit.mesh(planter,'Gray split planter annular bowl',new THREE.LatheGeometry(section,56),m.pot);
  torus(planter,'Planter pale rolled top edge',.207,.010,0,.132,0,m.pot,true,56);
  const soil=kit.mesh(planter,'Annular soil around umbrella pole',new THREE.RingGeometry(.037,.192,48),m.soil,0,.119,0);soil.rotation.x=-Math.PI/2;
  for(const side of [-1,1])box(planter,'Visible join between planter halves',.003,.123,.009,0,.064,side*.212,m.potDark);
  for(let i=0;i<18;i++){
    const a=i*2.39996,r=.086+(i%3)*.040,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.17+(i%4)*.029;
    rod(planter,'Planter leafy stem',[Math.cos(a)*.090,.118,Math.sin(a)*.090],[x,y,z],.003,m.green,.0018,5);
    const leaf=new THREE.Group();leaf.name='Broad pale edged patio leaf';leaf.position.set(x,y,z);leaf.rotation.set(-Math.PI/2+.28*Math.sin(a),0,a);planter.add(leaf);
    for(const [scale,material,offset]of [[1,m.paleLeaf,0],[.84,m.green,.001]]){
      const vertices=[];for(let j=0;j<18;j++)for(const [u,v]of [[0,0],[Math.cos(j*Math.PI*2/18),Math.sin(j*Math.PI*2/18)],[Math.cos((j+1)*Math.PI*2/18),Math.sin((j+1)*Math.PI*2/18)]]){
        const angle=Math.atan2(v,u),edge=1+.10*Math.cos(angle*5);vertices.push(u*.057*scale*edge,v*.044*scale*edge,offset);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();kit.mesh(leaf,'Patio planter broad variegated leaf',g,material);
    }
    rod(leaf,'Fine pale central leaf vein',[0,-.033,.002],[0,.039,.002],.0008,m.vein,.0008,5);
  }
  for(let i=0;i<11;i++){
    const a=i*2.39996,r=.10+(i%3)*.045,x=Math.cos(a)*r,z=Math.sin(a)*r,top=.235+(i%3)*.028;
    rod(planter,'Fine coral flower stem',[x*.6,.122,z*.6],[x,top,z],.002,m.green,.0012,5);
    for(let j=0;j<4;j++){const a=j*Math.PI/2,petal=kit.mesh(planter,'Coral pink planter flower petal',new THREE.CircleGeometry(.014,10),m.flowers,x+Math.cos(a)*.011,top,z+Math.sin(a)*.011);petal.rotation.x=-Math.PI/2;petal.scale.y=.76;}
    sphere(planter,'Tiny gold flower center',.006,x,top+.003,z,m.flowerCenter,1,.45,1);
  }

  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2,x=centerX+Math.sin(angle)*1.08,z=centerZ+Math.cos(angle)*1.08,id=`backyard-blue-patio-chair-${i+1}-1987`;
    const cushionDetails={back:{width:.495,height:.565,thickness:.120,position:[0,.740,.239],rotationX:.16,frontSign:-1,buttonCount:4,buttonSquareSide:.210,buttons:[]},
      seat:{width:.495,depth:.480,thickness:.112,position:[0,.4695,-.005],rotationX:-Math.PI/2,buttonCount:0},printedPattern:false};
    const chair=item(id,'Blue metal patio armchair with thick four-button gray cushions',x,z,.62,.70,1.04,{yaw:angle,symbol:'chair',cushionDetails,
      clarificationPhoto:'IMG_0053(1).jpeg',
      notes:'Blue curved metal arms and thick pale gray cushions follow IMG_0053. Jared clarifies four real tuft buttons total on each backrest, arranged as one square. The cloth is pulled into four modeled depressions, with no repeating printed dots. The four-chair arrangement and hidden lower bracing remain estimated.'
    });
    for(const side of [-1,1]){
      const xx=side*.278;
      flatBar(chair,'Blue broad curved patio arm',[[xx,.47,-.267],[xx,.598,-.237],[xx,.650,-.105],[xx,.660,.115],[xx,.682,.235]],.043,.016,m.blue,24);
      curveRod(chair,'Blue patio front leg',[[xx,.014,-.255],[xx,.252,-.230],[xx,.451,-.208],[xx,.609,-.202]],.014,m.blue,18);
      curveRod(chair,'Blue patio swept rear leg',[[xx,.014,.292],[xx,.242,.265],[xx,.441,.212],[xx,.720,.265]],.014,m.blue,18);
      for(const zz of [-.255,.292])cylinder(chair,'Small dark patio chair foot',.020,.021,.020,xx,.010,zz,m.dark,10);
      rod(chair,'Blue patio seat side rail',[xx,.420,-.240],[xx,.420,.221],.013,m.blue,.013,8);
    }
    curveRod(chair,'Blue rounded patio chair back frame',[[-.263,.438,.207],[-.263,.833,.291],[-.235,.986,.324],[0,1.016,.330],[.235,.986,.324],[.263,.833,.291],[.263,.438,.207]],.015,m.blue,32);
    for(const zz of [-.225,.215])rod(chair,'Blue patio seat cross rail',[-.277,.420,zz],[.277,.420,zz],.013,m.blue,.013,8);
    const seat=new THREE.Group();seat.name='Gray patio seat cushion';seat.position.fromArray(cushionDetails.seat.position);seat.rotation.x=-Math.PI/2;chair.add(seat);
    plumpCushion(seat,'Plump light gray patio seat cushion',.495,.48,.112);
    const back=new THREE.Group();back.name='Gray patio rounded back cushion';back.position.fromArray(cushionDetails.back.position);back.rotation.x=.16;chair.add(back);
    const tufts=[[-.105,-.105],[.105,-.105],[-.105,.105],[.105,.105]].map(([x,y])=>({x,y}));
    const cloth=plumpCushion(back,'Plump light gray patio backrest with four pulled tufts',.495,.565,.120,{frontSign:-1,tufts,columns:32,rows:36});
    const profile=[[0,0],[.004,0],[.004,.004],[.0115,.0052],[.012,.0065],[.010,.008],[.006,.009],[0,.0094]].map(([r,y])=>new THREE.Vector2(r,y));
    for(let j=0;j<tufts.length;j++){
      const tuft=tufts[j],surfaceZ=cloth.surfaceAt(tuft.x,tuft.y),partName=`Patio backrest tuft button ${j+1} on ${id}`;
      const button=kit.mesh(back,partName,new THREE.LatheGeometry(profile,16),m.button,tuft.x,tuft.y,surfaceZ+.001);button.rotation.x=-Math.PI/2;
      cushionDetails.back.buttons.push({number:j+1,partName,x:tuft.x,y:tuft.y,clothZ:surfaceZ,stemZ:surfaceZ+.001,crownZ:surfaceZ-.0084,radius:.012});
    }
    for(const [key,object]of [['seat',seat],['back',back]]){
      object.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(object);
      cushionDetails[key].geometryBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
    }
    cushionRecords.push({id,...cushionDetails});
    localCollision(id,'Blue patio armchair seat and frame',chair,0,.035,.61,.65,.01,1.045);
  }
  return {sourcePhoto:'IMG_0053.jpeg',era:1987,center:{x:centerX,z:centerZ},itemIds:ids,chairRadius:1.08,
    tableDiameter:1.258,canopyDiameter:2.60,canopyLowestEdge:edge-valance-.030,canopyCollision:false,cushionDetails:cushionRecords,clarificationPhoto:'IMG_0053(1).jpeg',
    uncertainty:'Four-chair arrangement, full open-canopy profile, concealed bracing and dimensions are estimates. Jared confirms four tuft buttons in one square on each thick gray backrest, plus the blue finish, glass top and pole planter.'};
}
