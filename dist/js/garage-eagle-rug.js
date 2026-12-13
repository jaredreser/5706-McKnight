/* Garage rug from Jared's IMG_0236 and IMG_0237 references.
 * The photographs and his recollection establish cream, navy, dark red,
 * an eagle with outspread wings, and stars. Fine feather lines and the star
 * arrangement are authored interpretations, not an exact historical tracing.
 * Flat, batched geometry needs no canvas, image assets, fonts, or network.
 */
export function addGarageEagleRug(THREE,kit,site,bounds){
  const originalWidth=2.50,originalDepth=1.03,scale=.5;
  const width=originalWidth*scale,depth=originalDepth*scale,height=.012,bottom=.001;
  const x=bounds.right-1.78,z=bounds.back+1.43;
  const palette={cream:'#e7d6ad',navy:'#192c43',darkRed:'#702d35'};
  const sourcePhoto=['IMG_0236.jpeg','IMG_0237.jpeg'];
  const rug=kit.item({
    id:'garage-eagle-rug',name:'Cream, navy and dark red eagle garage rug',
    roomId:'garage',category:'detail',symbol:'rug',x,z,width,depth,height,bottom,
    yaw:0,collide:false,eras:[1981,1987],palette,sourcePhoto,
    notes:'IMG_0236 and IMG_0237 show the eagle rug directly in front of the workbench. Jared confirmed cream, navy blue, dark red, outspread wings and stars. Its width and depth are each reduced by half at his request; its center, artwork and thin backing remain. Feather details and star arrangement are interpreted; no exact star count is claimed.'
  });
  const material={
    navy:kit.material('Garage eagle rug navy woven border',0x192c43,{wood:false,roughness:1}),
    red:kit.material('Garage eagle rug dark red woven field',0x702d35,{wood:false,roughness:1}),
    cream:kit.material('Garage eagle rug cream woven eagle and stars',0xe7d6ad,{wood:false,roughness:1})
  };
  // Every surface is horizontal and remains inside the single declared rug
  // footprint. Its thin backing is visible at the edge without blocking feet.
  const backing=kit.box(rug,'Navy rug backing and bound edge',originalWidth,.009,originalDepth,0,.0045,0,material.navy);
  backing.castShadow=false;
  function polygon(points){
    const shape=new THREE.Shape();
    points.forEach(([px,py],i)=>i?shape.lineTo(px,py):shape.moveTo(px,py));
    shape.closePath();return shape;
  }
  function face(name,shape,mat,level=.010){
    const geometry=new THREE.ShapeGeometry(shape,12);
    geometry.rotateX(-Math.PI/2);
    const mesh=kit.mesh(rug,name,geometry,mat,0,level,0);
    mesh.castShadow=false;return mesh;
  }
  function rectangle(name,w,d,mat,level,cx=0,cy=0){
    return face(name,polygon([[cx-w/2,cy-d/2],[cx+w/2,cy-d/2],
      [cx+w/2,cy+d/2],[cx-w/2,cy+d/2]]),mat,level);
  }
  function stroke(name,a,b,thickness,mat,level=.0107){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    const ox=-dy/length*thickness/2,oy=dx/length*thickness/2;
    return face(name,polygon([[a[0]+ox,a[1]+oy],[b[0]+ox,b[1]+oy],
      [b[0]-ox,b[1]-oy],[a[0]-ox,a[1]-oy]]),mat,level);
  }

  rectangle('Cream inset rug binding',2.39,.925,material.cream,.00925);
  rectangle('Navy inner binding line',2.367,.902,material.navy,.00940);
  rectangle('Dark red rectangular eagle field',2.30,.837,material.red,.00955);
  // Short, separated stitches suggest the woven binding at viewing distance.
  for(let i=0;i<29;i++)for(const side of [-1,1]){
    rectangle('Cream bound-edge stitch',.023,.0035,material.cream,.0096,
      -1.15+i*(2.30/28),side*.489);
  }
  for(let i=0;i<11;i++)for(const side of [-1,1]){
    rectangle('Cream short-edge stitch',.0035,.023,material.cream,.0096,
      side*1.224,-.43+i*.086);
  }

  // The wings share a broad shoulder and taper into individually separated
  // primary feathers. Local drawing +Y points toward the north workbench.
  const wing=[
    [.085,.055],[.20,.163],[.39,.246],[.64,.292],[.90,.312],[1.015,.273],
    [.884,.231],[.972,.197],[.827,.173],[.922,.125],[.771,.119],
    [.856,.057],[.697,.069],[.772,.003],[.616,.025],[.674,-.046],
    [.524,-.019],[.575,-.099],[.439,-.059],[.463,-.132],
    [.338,-.086],[.319,-.155],[.213,-.087],[.113,-.095]
  ];
  for(const side of [-1,1]){
    face('Cream outspread feathered eagle wing',polygon(wing.map(([px,py])=>[side*px,py])),material.cream,.01005);
    const primary=[
      [[.280,.119],[.962,.272]],[[.305,.103],[.904,.199]],
      [[.300,.078],[.846,.130]],[[.284,.053],[.783,.063]],
      [[.261,.024],[.697,.009]],[[.235,-.001],[.601,-.041]],
      [[.209,-.028],[.502,-.089]],[[.188,-.052],[.383,-.107]]
    ];
    for(const [a,b] of primary){
      const aa=[side*a[0],a[1]],bb=[side*b[0],b[1]],
        dx=bb[0]-aa[0],dy=bb[1]-aa[1],length=Math.hypot(dx,dy),
        ox=-dy/length*.004,oy=dx/length*.004;
      face('Navy tapered line between long wing feathers',polygon([
        [aa[0]+ox,aa[1]+oy],bb,[aa[0]-ox,aa[1]-oy]
      ]),material.navy,.01065);
    }
    // A small scalloped row distinguishes short shoulder feathers from the
    // long outspread primaries without adding another material or texture.
    for(let i=0;i<6;i++){
      const px=.205+i*.069,py=.142+i*.017;
      const feather=new THREE.Shape();
      feather.moveTo(side*(px-.021),py+.015);
      feather.quadraticCurveTo(side*px,py-.025,side*(px+.025),py+.004);
      feather.quadraticCurveTo(side*px,py-.010,side*(px-.021),py+.015);
      face('Navy short shoulder-feather stitch',feather,material.navy,.01065);
    }
  }

  // One connected body, a side-facing hooked beak, and a fanned tail make the
  // bird unmistakable even when the rug is seen obliquely from the garage.
  const body=new THREE.Shape();
  body.moveTo(-.055,.105);
  body.bezierCurveTo(-.112,.035,-.120,-.100,-.075,-.180);
  body.lineTo(-.151,-.295);body.lineTo(-.094,-.272);
  body.lineTo(-.070,-.325);body.lineTo(-.026,-.295);
  body.lineTo(0,-.347);body.lineTo(.026,-.295);
  body.lineTo(.070,-.325);body.lineTo(.094,-.272);body.lineTo(.151,-.295);
  body.lineTo(.075,-.180);
  body.bezierCurveTo(.128,-.070,.122,.031,.065,.105);
  body.lineTo(.057,.150);
  body.bezierCurveTo(.079,.183,.066,.219,.027,.230);
  body.bezierCurveTo(-.014,.242,-.067,.230,-.083,.198);
  body.lineTo(-.131,.192);body.lineTo(-.162,.167);
  body.lineTo(-.130,.144);body.lineTo(-.127,.164);body.lineTo(-.080,.162);
  body.bezierCurveTo(-.073,.140,-.060,.129,-.055,.105);body.closePath();
  face('Cream eagle body, white head, hooked beak and fanned tail',body,material.cream,.01075);
  const eye=new THREE.Shape();eye.absarc(-.040,.200,.0072,0,Math.PI*2,false);
  face('Small navy eagle eye',eye,material.navy,.01110);
  face('Navy neck feather edge',polygon([[-.059,.123],[.055,.121],[.043,.099],
    [.019,.110],[-.003,.094],[-.027,.108],[-.049,.099]]),material.navy,.01105);
  for(const side of [-1,1]){
    face('Dark red breast plumage',polygon([[side*.034,.064],[side*.078,-.032],
      [side*.047,-.119],[side*.053,-.018]]),material.red,.01105);
    stroke('Navy tail feather separation',[side*.026,-.181],[side*.066,-.291],.005,material.navy,.01108);
    // Two small spread claws are purely decorative and remain on the rug.
    stroke('Cream eagle leg',[side*.073,-.157],[side*.150,-.202],.014,material.cream,.0108);
    for(let i=0;i<3;i++)stroke('Cream eagle talon',[side*.150,-.202],
      [side*(.175+i*.025),-.232+i*.012],.008,material.cream,.0108);
  }
  stroke('Navy central tail feather',[0,-.183],[0,-.315],.005,material.navy,.01108);

  function star(cx,cy,radius){
    const points=Array.from({length:10},(_,i)=>{
      const a=Math.PI/2+i*Math.PI/5,r=i%2?radius*.43:radius;
      return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];
    });
    face('Cream five-point star on photographed-style rug',polygon(points),material.cream,.0101);
  }
  // Decorative spacing follows the visible star motif. The exact arrangement
  // and number cannot be recovered from these blurred reference photographs.
  for(const [cx,cy,r] of [[-.77,.365,.027],[-.51,.373,.027],[-.25,.376,.029],
    [0,.376,.030],[.25,.376,.029],[.51,.373,.027],[.77,.365,.027],
    [-.88,-.235,.033],[-.49,-.275,.030],[.49,-.275,.030],[.88,-.235,.033]])star(cx,cy,r);

  rug.scale.set(scale,1,scale);
  const placement={x,z,width,depth,height,bottom,yaw:0,
    surfaceY:site.garage.wallY+bottom,
    description:'In front of the northeast workbench, long edge parallel to the north wall.'};
  return {id:'garage-eagle-rug',palette,sourcePhoto,placement,eras:[1981,1987],
    artwork:'Original flat geometry interpretation of the cream spread-wing eagle, stars, navy border and dark red field.',
    starArrangementInferred:true,collide:false};
}
