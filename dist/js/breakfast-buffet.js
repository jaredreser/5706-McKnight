/* Northwest breakfast-room china buffet from IMG_0208–0210 and IMG_0215.
 * Visible construction and dish silhouettes follow the family video. The
 * blue floral decoration is an original procedural approximation; no china
 * maker, plant species or hidden cabinet arrangement is asserted.
 */
export function addBreakfastBuffet(T,kit,layout){
  const d=layout.buffet;
  const B=(...a)=>kit.box(...a),C=(...a)=>kit.cylinder(...a),M=(...a)=>kit.mesh(...a);
  const wood=kit.material('Breakfast buffet pale honey wood',0xb89562,{roughness:.48});
  const inside=kit.material('Breakfast buffet warm wood interior',0xa88961,{roughness:.65});
  const shadow=kit.material('Buffet fine shadow reveals',0x65513b,{roughness:.85});
  const porcelain=kit.material('White glazed breakfast china',0xf3f1e9,{roughness:.22,metalness:.015,wood:false});
  const cobalt=kit.material('Breakfast china cobalt floral blue',0x264f9a,{roughness:.28,wood:false});
  const glass=kit.material('Nearly clear buffet glazing',0xdbe8e5,{roughness:.13,transparent:true,opacity:.045,depthWrite:false,wood:false});
  const metal=kit.material('Buffet subtle satin door hardware',0xaaa79a,{roughness:.38,metalness:.65,wood:false});
  const stemMat=kit.material('Buffet trailing plant stems',0x3c5a2c,{roughness:.85,wood:false});
  const leafMats=[0x315b28,0x427334,0x5c823b].map((c,i)=>kit.material('Buffet broad green leaf '+i,c,{roughness:.63,side:T.DoubleSide,wood:false}));
  const fibre=kit.material('Buffet plant woven tan basket',0x826749,{roughness:.91,wood:false});
  const soil=kit.material('Buffet dark potting soil',0x332b1e,{roughness:1,wood:false});
  function G(parent,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;}
  function lathe(parent,name,profile,mat,x=0,y=0,z=0,segments=24){return M(parent,name,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments),mat,x,y,z);}
  function tube(parent,name,pts,r,mat){return M(parent,name,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(8,pts.length*4),r,5,false),mat);}
  function torus(parent,name,r,tubeR,x,y,z,mat,rotationX=Math.PI/2){const o=M(parent,name,new T.TorusGeometry(r,tubeR,5,28),mat,x,y,z);o.rotation.x=rotationX;return o;}

  // Small clustered flowers, stems and leaves approximate the blue floral
  // marks visible on white china. The tableware retains white rims.
  function flower(ctx,x,y,s,turn=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    ctx.strokeStyle='#526e9f';ctx.lineWidth=s*.026;
    ctx.beginPath();ctx.moveTo(-s*.31,s*.35);ctx.bezierCurveTo(-s*.09,s*.11,s*.10,-s*.19,s*.31,-s*.39);ctx.stroke();
    for(const [cx,cy,r,a] of [[-.17,.10,.16,-.6],[.10,-.11,.21,.5],[.29,.13,.12,1.2],[-.08,-.29,.10,-.2]]){
      ctx.save();ctx.translate(cx*s,cy*s);ctx.rotate(a);
      for(let j=0;j<6;j++){const q=j*Math.PI/3;ctx.fillStyle=j%2?'#355a9c':'#577ab0';ctx.beginPath();ctx.ellipse(Math.cos(q)*r*s*.52,Math.sin(q)*r*s*.52,r*s*.51,r*s*.32,q,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='#224376';ctx.beginPath();ctx.arc(0,0,r*s*.22,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    for(const [x1,y1,a] of [[-.29,.27,-.8],[.20,-.30,.5],[.34,-.21,.8],[-.14,-.10,-.6],[.04,.23,.9]]){
      ctx.save();ctx.translate(x1*s,y1*s);ctx.rotate(a);ctx.fillStyle='#355881';ctx.beginPath();ctx.ellipse(0,0,s*.10,s*.035,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
  function paintedMaterial(name,{plate=false}={}){
    const mat=kit.material(name,0xf3f1e9,{roughness:.24,wood:false,transparent:plate,alphaTest:plate?.02:0,depthWrite:!plate});
    if(!mat.map&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=plate?256:512;canvas.height=256;
      const ctx=canvas.getContext('2d');
      if(ctx){
        if(plate)ctx.clearRect(0,0,256,256);else{ctx.fillStyle='#f3f1e9';ctx.fillRect(0,0,512,256);}
        if(plate)flower(ctx,128,128,205,.2);
        else for(let i=0;i<5;i++)flower(ctx,i*128,130,105,i*.31);
        const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;
        mat.map=texture;mat.needsUpdate=true;
      }
    }
    return mat;
  }
  const chinaFloral=paintedMaterial('White china with blue floral sprays');
  const plateFloral=paintedMaterial('Blue floral china plate center',{plate:true});
  const buffet=kit.item({id:'kitchen-buffet',name:'Northwest china buffet with lower storage and glazed display',roomId:'kitchen',...d,category:'cabinet',symbol:'buffet',sourcePhoto:'IMG_0208.jpeg, IMG_0210.jpeg, IMG_0215.jpeg',notes:'The photographed light-wood buffet has a deeper closed lower storage unit and a narrower two-level china display. Horizontal divisions follow the visible lower front; concealed shelves and hardware are estimates. The china has blue floral clusters on white, without attributing a maker.'});
  for(const sx of [-1,1])for(const sz of [-1,1])B(buffet,'Buffet short square wood foot',.055,.115,.055,sx*(d.width/2-.085),.0575,sz*(d.depth/2-.070),wood);
  B(buffet,'Buffet lower storage case',d.width-.028,.695,d.depth-.045,0,.4625,-.007,wood);
  B(buffet,'Buffet lower front reveal',d.width-.065,.646,.009,0,.470,d.depth/2-.027,shadow);
  const frontWidth=(d.width-.074)/2;
  for(const sx of [-1,1])for(let row=0;row<3;row++){
    const y=.159+row*.212;
    B(buffet,'Closed lower storage horizontal front',frontWidth-.007,.202,.018,sx*(frontWidth/2+.003),y+.101,d.depth/2-.016,wood);
    B(buffet,'Subtle recessed lower front grip',frontWidth-.075,.006,.006,sx*(frontWidth/2+.003),y+.195,d.depth/2-.004,inside);
  }
  B(buffet,'Buffet overhanging lower top',d.width,.036,d.depth,0,.822,0,wood);
  const uw=d.width-.070,back=-.217,front=.185;
  B(buffet,'China display wood back',uw-.038,.822,.018,0,1.252,back,inside);
  // Shelves join the inner faces of the continuous sides; the cap sits above
  // them. Shared exterior planes would produce dark bands in rendered views.
  for(const sx of [-1,1])B(buffet,'China display side',.024,.808,.404,sx*(uw/2-.012),1.244,-.019,wood);
  for(const [y,thick] of [[.856,.032],[1.257,.024]])B(buffet,'China display wooden shelf',uw-.048,thick,.414,0,y,-.017,wood);
  B(buffet,'China display wooden shelf',uw,.032,.414,0,1.664,-.017,wood);
  for(const sx of [-1,1]){
    const pane=M(buffet,'Clear china display sliding pane',new T.PlaneGeometry((uw-.049)/2,.777),glass,sx*(uw-.049)/4,1.259,front+.005);
    pane.castShadow=false;pane.receiveShadow=false;
    B(buffet,'Fine display pane meeting edge',.005,.777,.006,sx*.003,1.259,front+.006,metal);
    B(buffet,'Small china cabinet finger pull',.011,.051,.008,sx*.038,1.256,front+.013,metal);
  }

  const lowerShelf=.872,upperShelf=1.269;
  function plate(x,y,z,r){
    const p=G(buffet,'Upright blue floral display plate',x,y+r,z);p.rotation.x=.055;
    const body=lathe(p,'White plate with shallow well',[[0,.004],[r*.57,.004],[r*.69,.006],[r*.81,.011],[r*.97,.016],[r,.013],[r*.99,.007],[r*.77,-.001],[r*.41,-.005],[0,-.005]],porcelain);body.rotation.x=Math.PI/2;
    const decal=M(p,'Blue floral center on display plate',new T.CircleGeometry(r*.53,24),plateFloral,0,0,.0048);decal.castShadow=false;
    for(const [u,v,turn] of [[-.66,.52,-.5],[.64,-.40,1.2]]){
      const q=M(p,'Small blue floral rim sprig',new T.CircleGeometry(r*.15,16),plateFloral,r*u,r*v,.012);q.rotation.z=turn;q.castShadow=false;
    }
    B(buffet,'Tiny display plate support',r*.85,.008,.023,x,y+.004,z+.018,inside);
  }
  for(const x of [-.43,-.145,.145,.43])plate(x,upperShelf+.001,-.128,.121);
  for(const x of [-.285,.285])plate(x,lowerShelf+.001,-.139,.145);
  function bowl(parent,x,y,z,r,h,scaleX=1,scaleZ=1){
    const b=G(parent,'White and blue china bowl',x,y,z);b.scale.set(scaleX,1,scaleZ);
    lathe(b,'Blue floral bowl body',[[0,0],[r*.51,0],[r*.56,.006],[r*.64,h*.25],[r*.87,h*.78],[r,h],[r*.97,h+.003],[r*.92,h-.005],[r*.79,h*.70],[r*.55,.016],[0,.016]],chinaFloral);
    torus(b,'White rolled bowl rim',r*.974,.0025,0,h,0,porcelain);return b;
  }
  for(const x of [-.43,.43])bowl(buffet,x,upperShelf,.070,.079,.056);
  bowl(buffet,0,upperShelf,.078,.092,.025,1.60,.72);
  function handle(parent,name,pts){tube(parent,name,pts,.0045,porcelain);}
  for(const x of [-.125,.125]){
    const cup=G(buffet,'Floral teacup and saucer',x,upperShelf,.066);
    bowl(cup,0,0,0,.057,.008,1.04,1.04);
    lathe(cup,'Fine white teacup with floral spray',[[0,.008],[.024,.008],[.029,.013],[.038,.057],[.043,.073],[.040,.076],[.036,.071],[.031,.025],[.022,.016],[0,.016]],chinaFloral);
    handle(cup,'Teacup loop handle',[[.038,.064,0],[.065,.066,0],[.068,.045,0],[.053,.030,0],[.033,.031,0]]);
  }
  const pitcher=G(buffet,'Tall white blue-floral china pitcher',-.435,lowerShelf,.047);
  lathe(pitcher,'Floral pitcher body and white foot',[[0,0],[.041,0],[.045,.007],[.033,.019],[.038,.030],[.065,.091],[.060,.151],[.045,.183],[.047,.201],[.045,.208],[.039,.205],[.038,.183],[.051,.149],[.055,.092],[.026,.031],[0,.031]],chinaFloral);
  handle(pitcher,'China pitcher tall loop handle',[[-.051,.171,0],[-.090,.184,0],[-.096,.133,0],[-.076,.073,0],[-.050,.063,0]]);
  tube(pitcher,'Pitcher small pouring lip',[[.039,.195,.009],[.054,.208,.012],[.065,.210,.014]],.006,porcelain);
  const tureen=G(buffet,'Large lidded two-handled floral tureen',0,lowerShelf,.039);tureen.scale.z=.84;
  lathe(tureen,'Floral tureen pedestal and bowl',[[0,0],[.080,0],[.086,.010],[.075,.025],[.074,.036],[.109,.057],[.124,.104],[.128,.151],[.124,.158],[.116,.153],[.112,.107],[.098,.063],[.067,.042],[0,.042]],chinaFloral);
  lathe(tureen,'Tureen gently domed white floral lid',[[0,.191],[.033,.189],[.070,.177],[.108,.162],[.131,.160],[.132,.154],[.119,.151],[0,.169]],chinaFloral);
  C(tureen,'Tureen lid knob stem',.012,.016,.027,0,.202,0,porcelain,16);
  const tk=M(tureen,'Tureen lid broad knob',new T.SphereGeometry(.020,12,8),porcelain,0,.219,0);tk.scale.y=.46;
  for(const s of [-1,1])handle(tureen,'Tureen curved side handle',[[s*.123,.129,0],[s*.161,.141,0],[s*.170,.118,0],[s*.151,.098,0],[s*.122,.103,0]]);
  const teapot=G(buffet,'Small lidded floral teapot',.413,lowerShelf,.052);
  lathe(teapot,'Floral teapot rounded body',[[0,0],[.038,0],[.043,.008],[.047,.024],[.071,.052],[.072,.084],[.060,.111],[.043,.121],[.037,.121],[.041,.112],[.059,.082],[.058,.054],[.036,.025],[0,.025]],chinaFloral);
  lathe(teapot,'Teapot floral lid',[[0,.146],[.028,.142],[.049,.126],[.050,.120],[0,.120]],chinaFloral);
  C(teapot,'Teapot lid button',.010,.012,.016,0,.151,0,porcelain,12);
  handle(teapot,'Small china teapot loop handle',[[.060,.105,0],[.101,.124,0],[.109,.080,0],[.087,.047,0],[.064,.048,0]]);
  tube(teapot,'Teapot curved pouring spout',[[-.059,.061,0],[-.082,.085,0],[-.097,.125,0],[-.116,.135,0]],.011,porcelain);

  // Folded pointed leaves give the plant volume without texture billboards.
  const leafGeometry=new T.BufferGeometry(),positions=[],indices=[];
  const widths=[.035,.29,.43,.40,.26,0];
  for(let i=0;i<widths.length;i++){
    const t=i/(widths.length-1),fold=Math.sin(t*Math.PI)*.075;
    positions.push(-widths[i],t,0,0,t,fold,widths[i],t,0);
    if(i<widths.length-1){const a=i*3,b=a+3;indices.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2);}
  }
  leafGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));leafGeometry.setIndex(indices);leafGeometry.computeVertexNormals();
  function leaf(parent,x,y,z,size,azimuth,tilt,twist,index){const o=M(parent,'Broad pointed green leaf',leafGeometry,leafMats[index%leafMats.length],x,y,z);o.scale.set(size*.96,size,size);o.rotation.set(tilt,azimuth,twist);return o;}
  const plantBottom=1.43;
  const plant=kit.item({id:'kitchen-buffet-plant',name:'Trailing broad-leaf green plant above the china buffet',roomId:'kitchen',x:d.x-.08,z:d.z+.170,bottom:plantBottom,width:1.25,depth:.56,height:.77,collide:false,category:'detail',symbol:'plant',supportId:'kitchen-buffet',supportTopAboveFloor:d.height,sourcePhoto:'IMG_0209.jpeg, IMG_0215.jpeg',notes:'Broad green leaves spread across the upper cabinet and trail down the west side, following the video. The plant species, basket weave and unseen growth are estimated.'});
  const crown=G(plant,'Buffet plant basket and foliage',-.05,d.height-plantBottom,-.115);
  C(crown,'Woven plant basket tapered body',.142,.102,.143,0,.0715,0,fibre,24);
  C(crown,'Dark soil within basket rim',.131,.131,.009,0,.139,0,soil,24);
  for(let i=0;i<9;i++)torus(crown,'Woven basket horizontal fibre',.106+i*.0047,.003,0,.010+i*.015,0,fibre);
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11;tube(crown,'Woven basket upright fibre',[[Math.sin(a)*.104,.005,Math.cos(a)*.104],[Math.sin(a)*.125,.074,Math.cos(a)*.125],[Math.sin(a)*.141,.141,Math.cos(a)*.141]],.0019,fibre);
  }
  tube(crown,'Arched woven basket handle',[[-.135,.114,-.025],[-.110,.258,-.035],[0,.303,-.035],[.110,.258,-.035],[.135,.114,-.025]],.009,fibre);
  for(let i=0;i<27;i++){
    const a=i*2.39996,r=.035+(i%6)*.025,x=Math.sin(a)*r,z=Math.cos(a)*r*.57,y=.118+(i%5)*.020;
    tube(crown,'Short foliage stem',[[0,.134,0],[x*.5,y+.010,z*.5],[x,y+.025,z]],.0024,stemMat);
    leaf(crown,x,y+.015,z,.125+(i%4)*.017,a,.25+(i%5)*.16,Math.sin(a)*.9,i);
  }
  const vines=[
    [[-.06,.17,.025],[-.25,.14,.070],[-.43,.03,.100],[-.48,-.12,.140],[-.47,-.22,.160]],
    [[.05,.16,.020],[.23,.15,.025],[.39,.13,.090],[.48,.07,.095]],
    [[-.03,.17,.045],[-.10,.10,.180],[-.15,-.02,.235],[-.13,-.15,.245]],
  ];
  vines.forEach((points,j)=>{
    tube(crown,'Trailing green vine',points,.0032,stemMat);
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    for(let i=0;i<7;i++){
      const q=curve.getPoint((i+1)/8),side=i%2?1:-1;
      leaf(crown,q.x+side*.015,q.y,q.z,.105+(i%3)*.012,side*.6+j*.7,1.0+j*.23,side*(.55+i*.04),i+j);
    }
  });
  const small=kit.item({id:'kitchen-buffet-small-plant',name:'Small potted green plant at the right of the china buffet',roomId:'kitchen',x:d.x+.448,z:d.z+.010,bottom:d.height,width:.31,depth:.31,height:.35,collide:false,category:'detail',symbol:'plant',supportId:'kitchen-buffet',supportTopAboveFloor:d.height,sourcePhoto:'IMG_0210.jpeg, IMG_0215.jpeg',notes:'A small secondary pot is visible at the right end of the buffet top. Plant shape and pot color are approximate.'});
  C(small,'Small warm brown plant pot',.060,.044,.100,0,.050,0,fibre,20);
  C(small,'Small pot soil',.055,.055,.006,0,.098,0,soil,20);
  for(let i=0;i<12;i++){
    const a=i*2.39996,r=.012+(i%3)*.014;
    tube(small,'Small potted plant stem',[[0,.098,0],[Math.sin(a)*r,.137,Math.cos(a)*r]],.002,stemMat);
    leaf(small,Math.sin(a)*r,.128,Math.cos(a)*r,.090+(i%3)*.013,a,.5+(i%3)*.20,Math.sin(a)*.8,i);
  }
  return {
    itemIds:['kitchen-buffet','kitchen-buffet-plant','kitchen-buffet-small-plant'],
    eras:[1981,1987],sourcePhotoYear:layout.photoYear,
    sourcePhotos:['IMG_0208.jpeg','IMG_0209.jpeg','IMG_0210.jpeg','IMG_0215.jpeg'],
    placement:'Northwest breakfast-nook corner, facing south',dimensionsEstimated:true,
    lowerStorage:'Closed wood fronts with three horizontal divisions; concealed shelf arrangement remains uncertain',
    china:'White glazed tableware with blue floral sprays: upright plates, bowls, cups and saucers, an oval platter, pitcher, lidded tureen and small teapot',
    plant:'Broad-leaf trailing green plant above the case, plus a smaller pot at the right',
  };
}
