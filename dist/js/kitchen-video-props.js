/* Small kitchen objects reconstructed from IMG_0188–0197. Dimensions are
 * estimates. Screen photographs guide shapes, not exact colors or brands.
 */
export function addKitchenVideoProps(T,kit,{B,C,M,group,pipe,chrome,dark,wood,ivory,glass,steel,corner,sink,prep}){
  const polished=kit.material('Photographed ribbed blender and toaster chrome',0xb9c4c7,{roughness:.19,metalness:.84});
  const porcelain=kit.material('Photographed pale kitchen canister and utensil cup',0xe8e4d3,{roughness:.34});
  const soapGlass=kit.material('Dark green kitchen pump bottle',0x263c30,{roughness:.27,metalness:.04});
  const paper=kit.material('Kitchen paper towel roll',0xf4f0e4,{roughness:.92});
  const sponge=kit.material('Small muted pink sink sponge',0xad7c70,{roughness:.96});
  const boardMat=kit.material('Pale kitchen cutting board',0xd9dcd2,{roughness:.72});
  const clear=kit.material('Fluted clear blender jar',0xc6d7d6,{roughness:.13,transparent:true,opacity:.23,depthWrite:false});
  const rod=(p,n,a,b,r=.0025,mat=chrome)=>{
    const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
    const o=C(p,n,r,r,delta.length(),...start.add(end).multiplyScalar(.5).toArray(),mat,7);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;
  };
  const lathe=(p,n,profile,mat,segments=28)=>M(p,n,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),segments),mat);
  function softBox(p,n,w,h,d,x,y,z,mat,r=.010){
    const bevel=Math.min(.003,h*.20,d*.20,w*.20),sw=w-2*bevel,sh=h-2*bevel,sd=d-2*bevel;
    r=Math.min(r,sw/2,sh/2);
    const s=new T.Shape(),a=-sw/2,b=-sh/2;
    s.moveTo(a+r,b);s.lineTo(a+sw-r,b);s.quadraticCurveTo(a+sw,b,a+sw,b+r);
    s.lineTo(a+sw,b+sh-r);s.quadraticCurveTo(a+sw,b+sh,a+sw-r,b+sh);
    s.lineTo(a+r,b+sh);s.quadraticCurveTo(a,b+sh,a,b+sh-r);
    s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);
    const g=new T.ExtrudeGeometry(s,{depth:sd,steps:1,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});
    g.translate(0,0,-sd/2);return M(p,n,g,mat,x,y,z);
  }
  // The stepped chrome motor is a conspicuous silhouette in IMG_0197.
  const blender=group(prep,'Photographed chrome blender',-.085,.900,-.025);
  lathe(blender,'Blender black foot',[[0,0],[.080,0],[.087,.006],[.087,.012],[0,.012]],dark);
  lathe(blender,'Blender ribbed polished motor',[[0,.010],[.085,.010],[.088,.020],[.080,.030],[.078,.040],[.085,.048],[.082,.057],[.071,.062],[.074,.077],[.080,.082],[.075,.094],[.065,.099],[.068,.114],[.073,.119],[.066,.132],[.057,.140],[.058,.162],[.053,.169],[0,.169]],polished,32);
  C(blender,'Blender dark jar coupling',.052,.056,.013,0,.173,0,dark,24);
  const jarGeometry=new T.LatheGeometry([[0,.181],[.049,.181],[.053,.191],[.057,.391],[.061,.402],[.062,.410],[.057,.412]].map(v=>new T.Vector2(...v)),32);
  const points=jarGeometry.attributes.position;
  for(let i=0;i<points.count;i++){
    const y=points.getY(i),angle=Math.atan2(points.getZ(i),points.getX(i));
    if(y>.187&&y<.405){const f=1+.025*Math.cos(angle*16);points.setX(i,points.getX(i)*f);points.setZ(i,points.getZ(i)*f);}
  }
  jarGeometry.computeVertexNormals();M(blender,'Blender fluted glass jar',jarGeometry,clear);
  C(blender,'Blender metal lid rim',.063,.063,.011,0,.410,0,polished,32);
  C(blender,'Blender dark lid',.058,.060,.008,0,.420,0,dark,24);
  C(blender,'Blender lid inset',.028,.028,.006,0,.427,0,polished,16);
  pipe(blender,'Blender glass handle',[[.052,.368,0],[.089,.356,0],[.099,.271,0],[.055,.239,0]],.0065,clear);
  B(blender,'Blender small dark switch',.031,.020,.008,0,.102,.074,dark);
  B(blender,'Blender chrome switch lever',.006,.021,.015,0,.108,.082,polished);
  pipe(blender,'Short blender cord',[[0,.020,-.060],[-.099,.011,-.090],[-.137,.009,-.044]],.0032,dark);
  const toaster=group(prep,'Photographed metal two-slot toaster',.235,.900,-.125);
  softBox(toaster,'Toaster dark plinth',.247,.016,.160,0,.008,0,dark,.005);
  softBox(toaster,'Toaster polished rounded shell',.251,.151,.158,0,.089,0,polished,.024);
  for(const z of [-.033,.033]){
    softBox(toaster,'Toaster slot dark interior',.184,.005,.019,0,.168,z,dark,.002);
    for(const side of [-1,1])B(toaster,'Toaster slot lip',.192,.003,.003,0,.172,z+side*.012,chrome);
  }
  B(toaster,'Toaster lever groove',.004,.078,.011,.129,.102,.018,dark);
  B(toaster,'Toaster dark lever',.023,.010,.023,.137,.131,.019,dark);
  C(toaster,'Toaster browning dial',.015,.015,.008,.076,.048,.084,dark,16).rotation.x=Math.PI/2;
  // A pale processor motor is shown with its bowl removed beside the blender.
  const processor=group(prep,'Cuisinart motor base to the left of blender',-.300,.900,-.125);
  softBox(processor,'Small-appliance black foot',.190,.014,.161,0,.007,0,dark,.006);
  softBox(processor,'Small-appliance pale body',.199,.089,.169,0,.054,0,ivory,.017);
  C(processor,'Small-appliance round top',.084,.085,.016,0,.101,0,ivory,24);
  C(processor,'Visible bowl drive spindle',.008,.013,.049,0,.133,0,ivory,12);
  B(processor,'Small-appliance dark switch',.044,.011,.004,.042,.058,.088,dark);
  const cuttingBoard=group(prep,'Pale cutting board',-.265,.900,.170);
  softBox(cuttingBoard,'Flat rounded cutting board',.260,.006,.178,0,.003,0,boardMat,.0025);
  B(cuttingBoard,'Cutting board inset grip',.034,.0008,.010,.082,.0065,-.054,dark);

  // Open wires retain the basin depth and lie within the left sink bowl.
  const rack=group(sink,'Wire drying rack in left sink bowl',-.2675,0,0);
  const x=.186,z=.161,y=.899,by=.758,bx=.153,bz=.123;
  pipe(rack,'Drying rack top perimeter',[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z],[-x,y,-z]],.0027,chrome);
  for(let i=0;i<8;i++){
    const u=-bx+2*bx*i/7;
    rod(rack,'Drying rack floor wire',[u,by,-bz],[u,by,bz],.0022);
    rod(rack,'Drying rack front wire',[u,by,bz],[u*x/bx,y,z],.0022);
    rod(rack,'Drying rack back wire',[u,by,-bz],[u*x/bx,y,-z],.0022);
  }
  for(let i=0;i<5;i++){
    const v=-bz+2*bz*i/4;
    rod(rack,'Drying rack cross wire',[-bx,by,v],[bx,by,v],.0022);
    rod(rack,'Drying rack side wire',[-bx,by,v],[-x,y,v*z/bz],.0022);
    rod(rack,'Drying rack side wire',[bx,by,v],[x,y,v*z/bz],.0022);
  }
  for(const side of [-1,1])rod(rack,'Drying rack short foot',[side*.12,.711,-.087],[side*.12,by,.087],.0035,dark);
  const cup=group(sink,'Pale utensil cup in drying rack',-.3875,.761,.080);
  lathe(cup,'Utensil cup tapered body',[[0,0],[.025,0],[.031,.010],[.037,.117],[.034,.120],[.031,.117],[.026,.011],[0,.011]],porcelain,22);
  C(cup,'Utensil cup shaded inside',.030,.026,.003,0,.013,0,dark,16);
  for(let i=0;i<5;i++){
    const sx=(i-2)*.010,sz=i%2?.008:-.007,top=.194+(i%3)*.009;
    rod(cup,'Metal cutlery handle',[sx*.6,.025,sz],[sx,top,sz+.007],.0028,steel);
    if(i<3){
      const g=new T.SphereGeometry(1,10,6);g.scale(.008,.016,.0025);M(cup,'Small spoon bowl',g,polished,sx,top+.011,sz+.007);
    }else{
      B(cup,'Fork shoulder',.014,.009,.003,sx,top+.006,sz+.007,polished);
      for(const j of [-1,0,1])B(cup,'Fork tine',.002,.018,.002,sx+j*.005,top+.018,sz+.007,polished);
    }
  }
  const soap=group(sink,'Dark pump soap by sink',-.422,.900,-.287);
  const body=lathe(soap,'Soap bottle flattened rounded body',[[0,0],[.025,0],[.032,.009],[.033,.100],[.027,.123],[.016,.137],[0,.137]],soapGlass,22);body.scale.z=.58;
  C(soap,'Soap bottle pump collar',.016,.017,.018,0,.140,0,dark,14);
  C(soap,'Soap pump stem',.006,.006,.020,0,.158,0,ivory,10);
  softBox(soap,'Soap pump head',.024,.012,.049,0,.174,.013,ivory,.004);
  B(soap,'Soap pump nozzle',.013,.009,.015,0,.170,.039,ivory);
  const dish=group(sink,'Small dish behind sink',-.288,.900,-.287);
  const dishBody=C(dish,'Shallow sink dish',.050,.046,.007,0,.004,0,porcelain,22);dishBody.scale.z=.41;
  softBox(dish,'Small pink sponge',.061,.012,.029,0,.013,0,sponge,.004);
  const canister=group(corner,'Pale fluted lidded kitchen canister',.305,.900,.184);
  const canisterGeometry=new T.LatheGeometry([[0,0],[.050,0],[.059,.008],[.073,.045],[.079,.097],[.077,.140],[.065,.178],[.053,.193],[.053,.200]].map(v=>new T.Vector2(...v)),32);
  const cv=canisterGeometry.attributes.position;
  for(let i=0;i<cv.count;i++){const a=Math.atan2(cv.getZ(i),cv.getX(i)),f=1+.017*Math.cos(a*16);cv.setX(i,cv.getX(i)*f);cv.setZ(i,cv.getZ(i)*f);}
  canisterGeometry.computeVertexNormals();M(canister,'Pale ceramic softly fluted body',canisterGeometry,porcelain);
  lathe(canister,'Pale ceramic rounded lid',[[0,.198],[.053,.198],[.063,.202],[.064,.209],[.058,.215],[.044,.225],[.021,.231],[0,.232]],porcelain,28);
  C(canister,'Pale lid knob foot',.010,.014,.010,0,.235,0,porcelain,16);
  M(canister,'Pale canister lid knob',new T.SphereGeometry(.011,14,8),porcelain,0,.246,0);
  // Independent record: this roll hangs above the prep counter's collider.
  // Left while facing the west-wall counter is south in world coordinates.
  const yaw=prep.rotation.y,lx=-.245-.6096,lz=-.148;
  const towel=kit.item({id:'kitchen-video-paper-towel',name:'Paper towel roll beneath upper kitchen cabinet',roomId:'kitchen',
    x:prep.position.x+lx*Math.cos(yaw)+lz*Math.sin(yaw),z:prep.position.z-lx*Math.sin(yaw)+lz*Math.cos(yaw),
    bottom:1.33,width:.386,depth:.140,height:.150,yaw,collide:false,category:'detail',symbol:'wall-trim',sourcePhoto:'IMG_0197.jpeg',
    notes:'Horizontal paper-towel roll beneath the upper cabinet, moved two feet left when facing the counter as Jared requested. Size and unseen mounting are estimates.'});
  C(towel,'Paper towel cardboard core',.015,.015,.356,0,.075,0,wood,16).rotation.z=Math.PI/2;
  C(towel,'White paper towel roll',.050,.050,.318,0,.075,0,paper,28).rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    B(towel,'Paper towel bracket upright',.015,.067,.025,s*.174,.109,-.002,ivory);
    B(towel,'Paper towel upper mounting tab',.033,.009,.081,s*.174,.145,-.027,ivory);
  }
  B(towel,'Loose paper towel edge',.303,.044,.0015,0,.046,.049,paper);
  return {
    sourcePhotos:['IMG_0188.jpeg','IMG_0192.jpeg','IMG_0193.jpeg','IMG_0196.jpeg','IMG_0197.jpeg'],
    supports:['kitchen-microwave-counter','kitchen-sink','kitchen-prep-counter'],paperTowelId:'kitchen-video-paper-towel',
    details:['Ribbed chrome blender with fluted glass jar','Polished two-slot toaster','Pale small-appliance motor base','Pale cutting board','Open wire sink rack and utensil cup','Dark soap pump and small sink dish','Pale fluted lidded canister','Paper-towel roll beneath wall cupboard'],
    uncertainty:'Shapes follow the kitchen video stills. Dimensions, concealed faces and exact colors are estimated; no appliance maker or footage date is inferred.',collisionChanges:false
  };
}
