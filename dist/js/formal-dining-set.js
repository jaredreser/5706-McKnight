/* Photograph-guided dark mahogany dining suite for the front dining room.
 * Six ornate splat-back chairs surround a beveled rectangular table.
 * Geometry stays inside the established navigation footprints.
 */
export function buildFormalDiningSet(THREE,kit){
  const mahogany=kit.material('photographed glossy dark mahogany dining furniture',0x492819,{roughness:.30,metalness:.015,wood:true});
  const trim=kit.material('polished mahogany carved raised edges',0x61371f,{roughness:.28,metalness:.012,wood:true});
  const shadow=kit.material('dark mahogany recessed carving',0x301d17,{roughness:.47});
  const cushion=kit.material('dark brown dining chair upholstered seats',0x46382d,{roughness:.91,wood:false});

  function outline(width,depth,radius){
    const w=width/2,d=depth/2,r=Math.min(radius,w,d),s=new THREE.Shape();
    s.moveTo(-w+r,-d);s.lineTo(w-r,-d);s.quadraticCurveTo(w,-d,w,-d+r);
    s.lineTo(w,d-r);s.quadraticCurveTo(w,d,w-r,d);s.lineTo(-w+r,d);
    s.quadraticCurveTo(-w,d,-w,d-r);s.lineTo(-w,-d+r);s.quadraticCurveTo(-w,-d,-w+r,-d);s.closePath();
    return s;
  }
  function top(parent,name,width,depth,thickness,bottom,mat,radius=.030){
    const geometry=new THREE.ExtrudeGeometry(outline(width,depth,radius),{
      depth:thickness-.008,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.004,curveSegments:7
    });
    geometry.rotateX(-Math.PI/2);
    return kit.mesh(parent,name,geometry,mat,0,bottom+.004,0);
  }
  function carvedRail(parent,name,points,radius,mat){
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x,y,z)));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,Math.max(12,points.length*7),radius,8,false),mat);
  }
  function leg(parent,x,z){
    const profile=[
      [.048,0],[.062,.030],[.062,.059],[.044,.106],[.038,.158],[.047,.226],
      [.062,.271],[.055,.322],[.038,.404],[.046,.470],[.058,.521],
      [.050,.588],[.055,.690],[.057,.714]
    ];
    kit.mesh(parent,'turned dining table leg and shaped foot',
      new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),16),mahogany,x,0,z);
    kit.box(parent,'small rectangular dining leg capital',.123,.031,.123,x,.684,z,trim);
  }
  const table=kit.item({
    id:'dining-table',name:'Photographed rectangular carved mahogany dining table',
    category:'furniture',symbol:'table',roomId:'dining',x:-6.25,z:-4.25,
    width:1.08,depth:2.08,height:.78,
    sourcePhoto:'IMG_0050.jpeg',
    notes:'Replaces the provisional oval dining table with a glossy, beveled rectangular dark-wood table, carved aprons and substantial turned legs. Positions and walking clearances are preserved; precise dimensions are estimated.'
  });
  top(table,'rectangular beveled mahogany tabletop',1.075,2.075,.052,.711,mahogany,.036);
  top(table,'raised polished perimeter detail',1.028,2.026,.013,.756,trim,.029);
  for(const x of [-.432,.432]){
    kit.box(table,'long dining table apron',.035,.100,1.835,x,.652,0,mahogany);
    kit.box(table,'long lower carved apron molding',.046,.016,1.72,x,.595,0,trim);
  }
  for(const z of [-.908,.908]){
    kit.box(table,'end dining table apron',.835,.100,.035,0,.652,z,mahogany);
    kit.box(table,'end lower carved apron molding',.762,.016,.042,0,.595,z,trim);
  }
  for(const x of [-.382,.382])for(const z of [-.858,.858])leg(table,x,z);
  kit.box(table,'recessed lengthwise stretcher',.040,.041,1.685,0,.170,0,mahogany);
  for(const z of [-.858,.858])kit.box(table,'short end foot stretcher',.754,.040,.047,0,.145,z,mahogany);
  for(const x of [-.30,.30])for(const z of [-.72,.72]){
    kit.mesh(table,'subtle aproned corner carving',new THREE.SphereGeometry(.018,8,6),shadow,x,.620,z);
  }

  const chairs=[
    ['west-north',-7.05,-4.77,Math.PI/2],['west-south',-7.05,-3.73,Math.PI/2],
    ['east-north',-5.45,-4.77,-Math.PI/2],['east-south',-5.45,-3.73,-Math.PI/2],
    ['north',-6.25,-5.62,0],['south',-6.25,-2.88,Math.PI]
  ];
  for(const [id,x,z,yaw] of chairs){
    const p=kit.item({
      id:'dining-chair-'+id,name:'Photographed carved splat-back mahogany dining chair',
      category:'furniture',symbol:'chair',roomId:'dining',x,z,yaw,
      width:.50,depth:.54,height:1.00,
      sourcePhoto:'IMG_0050.jpeg',
      notes:'Deep brown padded seat, wavy carved crest and symmetrical openwork scroll splat; six pieces retain the photographed dining arrangement.'
    });
    for(const side of [-1,1]){
      const xx=side*.191;
      kit.box(p,'front tapered dining chair leg',.040,.455,.043,xx,.2275,.170,mahogany);
      kit.box(p,'rear extended dining chair leg',.041,.940,.043,xx,.470,-.199,mahogany);
      kit.box(p,'side chair foot stretcher',.023,.032,.355,xx,.195,-.019,mahogany);
      carvedRail(p,'arched outer chair back upright',[
        [xx,.520,-.199],[side*.201,.680,-.214],[side*.211,.810,-.218],[side*.193,.909,-.215]
      ],.016,trim);
    }
    kit.box(p,'front stretcher',.377,.033,.032,0,.186,.170,mahogany);
    kit.box(p,'rear stretcher',.365,.030,.027,0,.210,-.199,mahogany);
    top(p,'shaped solid wooden chair seat',.462,.473,.043,.431,mahogany,.056);
    top(p,'deep brown upholstered padded dining seat',.432,.425,.043,.469,cushion,.071);
    kit.box(p,'curved lower back support',.358,.040,.039,0,.557,-.202,mahogany);
    const crest=new THREE.Shape();
    crest.moveTo(-.215,.883);
    crest.quadraticCurveTo(-.213,.956,-.153,.955);
    crest.quadraticCurveTo(-.097,.968,-.055,.977);
    crest.quadraticCurveTo(0,1.001,.055,.977);
    crest.quadraticCurveTo(.097,.968,.153,.955);
    crest.quadraticCurveTo(.213,.956,.215,.883);
    crest.lineTo(.198,.863);
    crest.quadraticCurveTo(0,.915,-.198,.863);
    crest.closePath();
    kit.mesh(p,'wide carved scalloped dining chair crest',
      new THREE.ExtrudeGeometry(crest,{depth:.034,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:9}),
      mahogany,0,0,-.218);
    for(const sign of [-1,1]){
      carvedRail(p,'ornamental carved S-curve pierced chair splat',[
        [sign*.116,.891,-.201],[sign*.075,.847,-.203],[sign*.067,.800,-.202],
        [sign*.122,.745,-.203],[sign*.135,.703,-.203],[sign*.094,.655,-.204],
        [sign*.055,.598,-.202]
      ],.016,mahogany);
      carvedRail(p,'interlocking heart-scroll chair back carving',[
        [sign*.017,.880,-.200],[sign*.036,.832,-.201],[sign*.094,.798,-.202],
        [sign*.083,.757,-.203],[sign*.036,.720,-.201],[sign*.023,.661,-.201],
        [sign*.057,.595,-.202]
      ],.013,trim);
      carvedRail(p,'lower floral chair splat curl',[
        [sign*.121,.714,-.200],[sign*.148,.664,-.202],[sign*.111,.619,-.203],
        [sign*.067,.592,-.203]
      ],.010,mahogany);
    }
    kit.mesh(p,'central carved chair back knot',new THREE.SphereGeometry(.032,10,8),trim,0,.761,-.200);
    kit.mesh(p,'small pierced back center inset',new THREE.SphereGeometry(.018,8,6),shadow,0,.762,-.178);
  }
  return {table,chairCount:chairs.length};
}
