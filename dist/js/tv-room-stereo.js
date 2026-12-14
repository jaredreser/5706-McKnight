/* The speaker and player were photographed separately. Reconstruct their
 * proportions in metres, omitting modern equipment around the originals. */
export function buildStereo(THREE,kit,{trayX,trayZ,trayTop,supportId='family-bookshelf'}){
  const {box,cylinder,mesh,material}=kit;
  const walnut=material('YP-211 horizontal walnut veneer',0x895438,{roughness:.39});
  const satin=material('Turntable satin aluminium',0xbfc0b9,{roughness:.32,metalness:.48});
  const chrome=material('Tonearm polished chrome',0xadb2b8,{roughness:.23,metalness:.79});
  const black=material('Black phenolic headshell and switch',0x222124,{roughness:.42});
  const cloth=material('McIntosh dark charcoal grille cloth',0x292a2c,{roughness:.98});
  const rim=material('McIntosh oiled wood surround',0xc88952,{roughness:.53});
  const rubber=material('Yamaha ivory rubber',0xcfc5ac,{roughness:.78});
  const deck=kit.item({id:'family-yamaha',name:'Yamaha YP-211 record player',roomId:'family',category:'detail',symbol:'stereo',
    x:trayX,z:trayZ,yaw:-Math.PI/2,width:.466,depth:.38,height:.157,bottom:trayTop,collide:false,
    supportId,supportTopAboveFloor:trayTop,sourcePhotos:['IMG_0140.jpeg','IMG_0118.jpeg'],
    notes:'The walnut plinth, pale concentric mat, 33/45 lever, S-arm and black Technics headshell follow the surviving player. Jared places it in the middle of the oak cupboard, replacing books. Its body rests fully within the cabinet ledge, clear of the remaining books and shelf above.'});
  function line(p,label,pts,r,mat){
    const curve=new THREE.CatmullRomCurve3(pts.map(a=>new THREE.Vector3(...a)));
    return mesh(p,label,new THREE.TubeGeometry(curve,pts.length*4,r,8),mat);
  }
  function print(p,label,w,h,x,y,z,draw,flat=true){
    if(typeof document==='undefined')return;
    const mat=material(label,0xffffff,{roughness:.64,transparent:true,alphaTest:.15,wood:false});
    if(!mat.map){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);
      const c=canvas.getContext('2d');if(!c)return;
      draw(c,canvas.width,canvas.height);
      mat.map=new THREE.CanvasTexture(canvas);mat.map.colorSpace=THREE.SRGBColorSpace;mat.map.anisotropy=8;
    }
    const face=mesh(p,label,new THREE.PlaneGeometry(w,h),mat,x,y,z);
    if(flat)face.rotation.x=-Math.PI/2;face.castShadow=false;
  }
  for(const i of [-1,1])for(const j of [-1,1])cylinder(deck,'Vibration foot',.018,.016,.015,i*.193,.0075,j*.144,black,12);
  box(deck,'Player walnut plinth',.464,.046,.378,0,.038,0,walnut);
  for(const x of [-.141,.139])box(deck,'Dust cover hinge',.027,.023,.018,x,.063,-.179,black);
  box(deck,'Silver right control plate',.119,.008,.221,.145,.065,-.012,satin);
  const spindleX=-.050;
  function disc(label,r,y,h,mat){cylinder(deck,label,r,r,h,spindleX,y,0,mat,80);}
  disc('Drive clearance',.145,.066,.009,black);
  disc('Aluminium platter rim',.155,.077,.016,satin);
  disc('Polished platter lip',.1554,.084,.002,chrome);
  disc('Bare pale rubber mat',.152,.0865,.003,rubber);
  const grooves=material('Pale mat raised stippling',0x938b76,{roughness:.86});
  for(const [inner,outer] of [[.051,.079],[.104,.115],[.141,.152]]){
    const band=mesh(deck,'Raised concentric textured ring',new THREE.RingGeometry(inner,outer,96),grooves,spindleX,.0884,0);
    band.rotation.x=-Math.PI/2;
    for(let r=inner;r<outer;r+=.0021){
      mesh(deck,'Moulded mat ridge',new THREE.RingGeometry(r,r+.00081,88),rubber,spindleX,.0887,0).rotation.x=-Math.PI/2;
    }
  }
  cylinder(deck,'Record spindle',.0027,.0036,.014,spindleX,.095,0,chrome,16);
  box(deck,'Speed selector plate',.077,.005,.024,-.18,.0635,.158,satin);
  box(deck,'Selector slot',.029,.001,.006,-.18,.066,.158,black);
  cylinder(deck,'Speed control pin',.003,.003,.011,-.171,.072,.158,chrome,16);
  print(deck,'Speed scale',.071,.011,-.18,.0667,.158,c=>{c.font='bold 55px sans-serif';c.fillText('45',7,58);c.fillText('33',424,58);});
  box(deck,'Push button relief',.031,.001,.025,.185,.0693,.082,black);
  box(deck,'Play reject button',.029,.004,.023,.185,.072,.082,satin);
  print(deck,'Yamaha name plate',.055,.017,.121,.0697,.080,c=>{
    c.fillStyle='#1d1b1d';c.font='bold 69px sans-serif';c.fillText('YAMAHA',0,65);
    c.font='36px sans-serif';c.fillText('NATURAL SOUND',0,106);c.fillText('MODEL YP-211',0,148);
  });
  print(deck,'Play reject legend',.021,.010,.184,.0698,.059,c=>{c.font='94px sans-serif';c.fillText('PLAY &',0,97);c.fillText('REJECT',0,205);});
  for(const [r,y,h,mat] of [[.032,.073,.008,satin],[.018,.092,.032,black],[.024,.116,.022,chrome],[.020,.129,.004,satin],[.006,.136,.011,chrome]]){
    cylinder(deck,'Tonearm gimbal',r,r,h,.156,y,-.093,mat,32);
  }
  cylinder(deck,'Counterweight',.016,.016,.033,.156,.116,-.151,chrome,24).rotation.x=Math.PI/2;
  cylinder(deck,'Tracking force ring',.0164,.0164,.009,.156,.116,-.132,black,24).rotation.x=Math.PI/2;
  line(deck,'Bent chrome S tonearm',[[.156,.116,-.16],[.156,.116,-.09],[.175,.116,-.017],[.178,.116,.026],[.159,.116,.081],[.145,.116,.115]],.0051,chrome);
  cylinder(deck,'Cue rest stem',.003,.004,.045,.173,.09,.012,satin);
  box(deck,'Cradle',.023,.006,.01,.174,.109,.012,black);
  line(deck,'Cueing lever',[[.182,.08,.019],[.191,.097,.028],[.192,.098,.052]],.002,chrome);
  line(deck,'Bias weight support',[[.151,.118,-.123],[.119,.136,-.139],[.108,.131,-.14],[.108,.108,-.14]],.00084,chrome);
  cylinder(deck,'Bias weight',.004,.005,.011,.108,.104,-.14,black,10);
  const shell=new THREE.Group();shell.position.set(.143,.116,.119);shell.rotation.y=-.39;deck.add(shell);
  cylinder(shell,'Headshell collar',.007,.007,.012,0,0,-.008,chrome,20).rotation.x=Math.PI/2;
  box(shell,'Black headshell',.022,.008,.046,0,0,.021,black);
  box(shell,'Cartridge',.014,.011,.023,0,-.009,.030,black);
  cylinder(shell,'Stylus',.001,.0003,.005,0,-.017,.037,satin,8);
  for(const x of [-.006,.006])cylinder(shell,'Headshell fastener',.002,.002,.002,x,.004,.029,chrome,10);
  line(shell,'Finger lift',[[.008,.002,.018],[.021,.006,.019],[.035,.005,.023]],.00135,black);
  print(shell,'Headshell signature',.020,.004,0,.0043,.040,c=>{c.fillStyle='#fff';c.font='bold 89px serif';c.fillText('Technics',12,86);});

  if(typeof document!=='undefined'&&!cloth.map){
    const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
    if(c){
      c.fillStyle='#292a2d';c.fillRect(0,0,64,64);
      for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){c.fillStyle='#42434a';c.fillRect(x+(y%8?2:0),y,2,2);}
      cloth.map=new THREE.CanvasTexture(cv);cloth.map.wrapS=cloth.map.wrapT=THREE.RepeatWrapping;cloth.map.repeat.set(7,13);
      cloth.map.colorSpace=THREE.SRGBColorSpace;cloth.color.setHex(0xffffff);
    }
  }
  const pot=material('Smoke grey glazed pottery',0x4d5352,{roughness:.21});
  function loudspeaker({id,name,x,yaw,withPot=false}){
    const speaker=kit.item({id,roomId:'family',name,x,z:-11.076,yaw,width:.422,depth:.303,
      height:withPot?.971:.803,symbol:'speaker',eras:[1987],
      sourcePhotos:['IMG_0093.jpeg','IMG_0115.jpeg','IMG_0120.jpeg'],
      notes:withPot?'Narrow oiled wood rim, charcoal textile, recessed base and silver Mc badge at lower right. The object on top is interpreted as a dark glazed pot.':
        'Jared confirms the second speaker belongs to the right of the television in 1987. It uses the matching oiled-wood cabinet, charcoal grille, recessed base and silver Mc badge. Its exact spacing is estimated to clear the TV, window and book cabinet.'});
    box(speaker,'Recessed speaker foot',.354,.04,.264,0,.02,0,rim);
    box(speaker,'Wood veneer speaker enclosure',.422,.763,.29,0,.4215,-.0065,rim);
    box(speaker,'Inset black loudspeaker cloth',.385,.696,.011,0,.436,.144,cloth);
    print(speaker,'Raised McIntosh emblem',.031,.023,.143,.063,.1396,c=>{
      c.font='bold 355px serif';c.fillStyle='#171917';c.fillText('M',30,331);c.fillText('c',320,287);
      c.fillStyle='#e4e6dd';c.fillText('M',18,316);c.font='bold 237px serif';c.fillText('c',319,273);
    },false);
    if(withPot){
      cylinder(speaker,'Dark ceramic vessel',.124,.089,.152,0,.879,0,pot,28);
      cylinder(speaker,'Rolled lip of vessel',.126,.126,.014,0,.956,0,pot,28);
      cylinder(speaker,'Dark opening',.112,.112,.002,0,.963,0,black,28);
    }
  }
  loudspeaker({id:'family-mcintosh',name:'McIntosh loudspeaker beside the window chair',x:-3.55,yaw:.11,withPot:true});
  loudspeaker({id:'family-mcintosh-right',name:'Matching McIntosh loudspeaker to the right of the television',x:-.248,yaw:-.085});
}
