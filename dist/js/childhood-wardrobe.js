/* Childhood clothes interpreted from Jared's family photographs.
 * IMG_9956 shows the mirrored RESER ringer shirt; IMG_9964(1) shows the striped
 * bicycle polo. The taekwondo patches follow Jared's remembered description.
 * The conveyor exposes three of five childhood outfits at a time.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildhoodWardrobe(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood closet clothes');
  const cloth=kit.material('child closet warm white cotton',0xe9e4d5,{roughness:1});
  const blue=kit.material('child RESER shirt blue gray binding',0x7f929a,{roughness:1});
  const seam=kit.material('child uniform subtle white seams',0xc6c1b2,{roughness:1});
  const poloRed=kit.material('child bicycle polo muted red',0xb24736,{roughness:1});
  const cream=kit.material('child bicycle polo cream collar',0xece2cc,{roughness:1});
  const wood=kit.material('child closet wooden coat hangers',0x9a7350,{roughness:.66});
  const metal=kit.material('child closet rail and wire hooks',0x9da8a5,{roughness:.37,metalness:.68});
  const dark=kit.material('child closet small dark buttons',0x3b4748,{roughness:.55});


  function texture(width,height,draw){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d');if(!c)return null;draw(c,width,height);
    const result=new THREE.CanvasTexture(canvas);result.colorSpace=THREE.SRGBColorSpace;return result;
  }
  function cottonGrain(c,w,h){
    for(let i=0;i<Math.max(w,h);i+=4){
      c.fillStyle=i%8?'rgba(72,63,51,.025)':'rgba(255,255,255,.09)';
      c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);
    }
  }
  // Rounded heavy ink outlines read from the three distinct photographed
  // letters, normalized to a common 30-unit cap height. The source print rises
  // across the worn shirt; leveling each glyph removes that fabric/perspective
  // tilt. These small vector contours contain no portrait pixels or font file.
  const reserGlyphs={
    R:{width:32.07,paths:[[[20.69,0],[10.34,1.03],[5.17,4.14],[3.1,19.66],[0,26.9],[10.34,27.93],[12.41,24.83],[13.45,17.59],[15.52,17.59],[17.59,20.69],[18.62,30],[23.79,30],[27.93,27.93],[22.76,22.76],[21.72,18.62],[22.76,16.55],[25.86,16.55],[31.03,12.41],[32.07,5.17],[25.86,1.03]],[[14.48,7.24],[17.59,6.21],[18.62,10.34],[15.52,11.38]]]},
    E:{width:32,paths:[[[16,0],[7,0],[4,2],[4,18],[3,22],[0,25],[2,29],[24,30],[27,29],[27,27],[29,26],[28,23],[20,25],[14,22],[15,17],[20,20],[22,20],[24,17],[24,13],[22,11],[20,11],[19,13],[16,12],[16,8],[22,7],[28,12],[32,11],[31,4]]]},
    S:{width:28.97,paths:[[[15.52,0],[8.28,1.03],[2.07,6.21],[3.1,13.45],[9.31,17.59],[14.48,17.59],[15.52,22.76],[13.45,23.79],[11.38,19.66],[8.28,18.62],[2.07,21.72],[0,24.83],[5.17,27.93],[18.62,30],[22.76,28.97],[27.93,23.79],[26.9,19.66],[21.72,16.55],[21.72,13.45],[28.97,10.34],[28.97,8.28]],[[11.38,9.31],[12.41,6.21],[15.52,6.21],[17.59,8.28],[17.59,13.45],[14.48,13.45]]]},
  };
  const reserMark={width:.184,centerY:.425,spacing:3.2};
  const wordWidth=[...'RESER'].reduce((sum,letter)=>sum+reserGlyphs[letter].width,0)+4*reserMark.spacing;
  const stripeRepeat={height:.098,topRedY:.579,bands:[
    {name:'rust red',units:14,color:'#b24736'},
    {name:'cream',units:5,color:'#ece2cc'},
    {name:'muted slate blue',units:7,color:'#48545b'},
    {name:'cream',units:5,color:'#ece2cc'},
  ]};
  function drawRoundedGlyph(c,glyph){
    c.beginPath();
    for(const points of glyph.paths){
      const first=points[0],last=points[points.length-1];
      c.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
      for(let i=0;i<points.length;i++){
        const a=points[i],b=points[(i+1)%points.length];
        c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
      }
      c.closePath();
    }
    c.fill('evenodd');
  }
  const reserFront=kit.material('mirrored RESER ringer shirt front',0xffffff,{roughness:1});
  if(!reserFront.map){
    const map=texture(1024,1024,(c,w,h)=>{
      c.fillStyle='#e9e4d5';c.fillRect(0,0,w,h);cottonGrain(c,w,h);
      c.save();c.translate(w/2,h*(1-reserMark.centerY/.63));c.scale(-1,1);
      // Separate physical X/Y scales compensate for the shirt's .58 by .63 UV
      // rectangle. The word is 54% of the .34 m torso, as in the photograph.
      c.scale(reserMark.width*w/(.58*wordWidth),reserMark.width*h/(.63*wordWidth));
      c.translate(-wordWidth/2,-15);c.fillStyle='#292535';
      for(const letter of 'RESER'){
        const glyph=reserGlyphs[letter];drawRoundedGlyph(c,glyph);c.translate(glyph.width+reserMark.spacing,0);
      }
      c.restore();
    });if(map)reserFront.map=map;
  }
  const stripedCotton=kit.material('red cream striped childhood bicycle polo',0xffffff,{roughness:1});
  if(!stripedCotton.map){
    const map=texture(1024,1024,(c,w,h)=>{
      const repeatPx=stripeRepeat.height*h/.63,redStart=(.63-stripeRepeat.topRedY)*h/.63;
      const total=stripeRepeat.bands.reduce((sum,band)=>sum+band.units,0);
      c.fillStyle='#ece2cc';c.fillRect(0,0,w,h);
      // Four repeated chest bands in the photograph give a 14:5:7:5 ratio.
      // Dark blue is a substantial band, with equal cream separators.
      for(let y=redStart-Math.ceil(redStart/repeatPx+1)*repeatPx;y<h;y+=repeatPx){
        let cursor=y;
        for(const band of stripeRepeat.bands){
          const height=repeatPx*band.units/total;
          c.fillStyle=band.color;c.fillRect(0,cursor,w,height+.2);cursor+=height;
        }
      }
      cottonGrain(c,w,h);
    });if(map)stripedCotton.map=map;
  }
  function patchMaterial(label,{redBlue=false}={}){
    const mat=kit.material(label,0xffffff,{roughness:.95});
    if(!mat.map){
      const map=texture(256,256,(c,w,h)=>{
        const cx=w/2,cy=h/2;
        c.fillStyle='#e9e5d7';c.fillRect(0,0,w,h);
        c.strokeStyle='#3c4852';c.lineWidth=13;c.beginPath();c.arc(cx,cy,111,0,Math.PI*2);c.stroke();
        c.save();if(redBlue){c.translate(cx,cy);c.rotate(Math.PI);c.translate(-cx,-cy);}
        const r=74,first=redBlue?'#b74442':'#ecebdc',second=redBlue?'#345a85':'#202522';
        c.fillStyle=first;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fill();
        c.fillStyle=second;c.beginPath();c.arc(cx,cy,r,Math.PI/2,Math.PI*1.5);c.arc(cx,cy-r/2,r/2,-Math.PI/2,Math.PI/2);c.arc(cx,cy+r/2,r/2,-Math.PI/2,Math.PI/2,true);c.closePath();c.fill();
        if(!redBlue){
          c.fillStyle=first;c.beginPath();c.arc(cx,cy-r/2,11,0,Math.PI*2);c.fill();
          c.fillStyle=second;c.beginPath();c.arc(cx,cy+r/2,11,0,Math.PI*2);c.fill();
        }
        c.restore();
        c.strokeStyle='rgba(250,245,223,.68)';c.lineWidth=2;
        for(let i=0;i<48;i++){const a=i*Math.PI/24;c.beginPath();c.moveTo(cx+Math.cos(a)*102,cy+Math.sin(a)*102);c.lineTo(cx+Math.cos(a)*109,cy+Math.sin(a)*109);c.stroke();}
        cottonGrain(c,w,h);
      });if(map)mat.map=map;
    }
    return mat;
  }
  const yinYang=patchMaterial('taekwondo neutral black white yin yang patch');
  const taegeuk=patchMaterial('taekwondo neutral red blue taegeuk patch',{redBlue:true});

  function tube(parent,name,points,radius,mat,segments=24){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,segments,radius,8,false),mat);
  }
  function rod(parent,name,a,b,radius,mat,segments=10){
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.clone().sub(from);
    const object=kit.cylinder(parent,name,radius,radius,delta.length(),...from.clone().add(to).multiplyScalar(.5).toArray(),mat,segments);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return object;
  }
  function shapeGeometry(shape,depth=.036){
    const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:8});
    geometry.translate(0,0,-depth/2);return geometry;
  }
  function shirtShape(){
    const s=new THREE.Shape();s.moveTo(-.17,0);s.lineTo(.17,0);s.lineTo(.18,.36);
    s.lineTo(.242,.322);s.lineTo(.280,.425);s.lineTo(.180,.578);s.lineTo(.066,.617);
    s.quadraticCurveTo(.047,.555,0,.550);s.quadraticCurveTo(-.047,.555,-.066,.617);
    s.lineTo(-.180,.578);s.lineTo(-.280,.425);s.lineTo(-.242,.322);s.lineTo(-.180,.36);s.closePath();return s;
  }
  function shirtUV(geometry){
    const p=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.29)/.58,p.getY(i)/.63);
    return geometry;
  }
  function hanger(parent,bottom,width=.45){
    const railY=1.755-bottom,base=railY-.22,peak=railY-.12;
    for(const [a,b] of [[[-width/2,base,-.016],[0,peak,-.016]],[[0,peak,-.016],[width/2,base,-.016]],[[-width/2,base,-.016],[width/2,base,-.016]]])rod(parent,'small wooden clothes hanger',a,b,.008,wood);
    tube(parent,'continuous wire hanger hook',[
      [0,peak,-.016],[0,railY-.040,-.016],[-.002,railY+.003,-.016],
      [.015,railY+.034,-.016],[.045,railY+.035,-.016],[.065,railY+.014,-.016],[.062,railY-.012,-.016]
    ],.0045,metal,26);
  }
  const hangerYaw=50*Math.PI/180;
  function garment(def){return kit.item({motion:def.id,roomId:'child-closet',z:-5.19,yaw:hangerYaw,depth:.13,category:'detail',symbol:'clothes',collide:false,eras:[1987],eraBasis:'Child-sized photographed outfits assigned to the later childhood era as an inference.',...def});}
  const rail=kit.item({id:'child-closet-clothes-rail',name:'Child closet clothes rail',roomId:'child-closet',x:4.60,z:-5.35,width:1.88,depth:.31,height:.14,bottom:1.70,category:'detail',symbol:'clothes',collide:false,
    notes:'Three evenly spaced angled hangers share the existing rail. The rail position and hanging height are retained; exact spacing remains a practical estimate.'});
  rod(rail,'shared horizontal closet clothes rail',[-.93,.055,.150],[.93,.055,.150],.013,metal,16);
  for(const x of [-.90,.90]){
    kit.box(rail,'closet rail wall bracket',.045,.083,.017,x,.047,-.136,metal);
    rod(rail,'closet rail short support arm',[x,.055,-.132],[x,.055,.150],.008,metal);
  }

  kit.box(rail,'Enclosed conveyor track',1.84,.018,.035,0,.079,.15,wood);
  for(const side of [-1,1]){
    const wheel=kit.cylinder(rail,'End pulley',.031,.031,.016,side*.881,.064,.178,dark,20);
    wheel.rotation.x=Math.PI/2;
  }

  const research=garment({id:'child-reser-shirt',name:'Mirrored RESER ringer shirt',x:4.14,width:.59,height:.78,bottom:1.03,photoReference:'IMG_9956.jpeg',lettering:'RESER',letteringMirrored:true,
    notes:'White cotton shirt with blue-gray collar and sleeve bands. Small rounded heavy RESER glyphs follow the photographed ink shapes, mirrored and about 54% of the torso width.'});
  const ringerShape=shirtShape();
  kit.mesh(research,'soft white child ringer shirt body',shapeGeometry(ringerShape),cloth);
  kit.mesh(research,'photographed mirrored RESER chest lettering',shirtUV(new THREE.ShapeGeometry(ringerShape,10)),reserFront,0,0,.023);
  tube(research,'blue gray rounded ringer neck binding',[[-.066,.617,.019],[-.046,.570,.025],[0,.550,.028],[.046,.570,.025],[.066,.617,.019]],.014,blue,28);
  for(const s of [-1,1])rod(research,'blue gray short sleeve binding',[s*.280,.425,.017],[s*.242,.322,.017],.013,blue);
  rod(research,'ringer shirt lower sewn hem',[-.167,.012,.020],[.167,.012,.020],.003,cloth,8);
  hanger(research,1.03);

  const polo=garment({id:'child-red-striped-polo',name:'Red striped bicycle polo shirt',x:4.60,width:.58,height:.78,bottom:1.03,photoReference:'IMG_9964(1).jpeg',
    notes:'Bicycle photograph: rust-red, cream, muted slate-blue, cream bands repeat in a 14:5:7:5 width ratio. A compact cream collar, short placket and bound cuffs finish the polo.'});
  kit.mesh(polo,'red cream dark striped polo body',shirtUV(shapeGeometry(shirtShape())),stripedCotton);
  for(const s of [-1,1]){
    const flap=new THREE.Shape();flap.moveTo(s*.008,.560);flap.lineTo(s*.058,.618);flap.lineTo(s*.086,.591);flap.lineTo(s*.060,.529);flap.closePath();
    kit.mesh(polo,'folded pale polo collar',shapeGeometry(flap,.012),cream,0,0,.028);
    rod(polo,'polo collar red edge',[s*.086,.591,.039],[s*.060,.529,.039],.0025,poloRed,8);
    rod(polo,'polo sleeve cream cuff',[s*.280,.425,.018],[s*.242,.322,.018],.006,cream);
  }
  kit.box(polo,'polo short cream button placket',.031,.125,.007,0,.497,.031,cream);
  for(const y of [.474,.515]){
    const button=kit.cylinder(polo,'polo small dark button',.005,.005,.003,0,y,.037,dark,12);button.rotation.x=Math.PI/2;
  }
  hanger(polo,1.03);

  const uniform=garment({id:'child-taekwondo-uniform',name:'White taekwondo uniform with yin-yang patches',x:5.06,width:.64,height:1.40,bottom:.41,photoReference:'Jared’s remembered uniform and patch request',
    notes:'White jacket, trousers and unranked white belt. Neutral black/white yin-yang and red/blue Taegeuk circles recall the requested basic patches without adding a school or rank.'});
  const uniformJacket=new THREE.Shape();uniformJacket.moveTo(-.145,.58);uniformJacket.lineTo(-.145,.98);uniformJacket.lineTo(-.258,.855);uniformJacket.lineTo(-.300,.922);uniformJacket.lineTo(-.195,1.197);uniformJacket.lineTo(-.070,1.235);uniformJacket.lineTo(0,1.150);uniformJacket.lineTo(.070,1.235);uniformJacket.lineTo(.195,1.197);uniformJacket.lineTo(.300,.922);uniformJacket.lineTo(.258,.855);uniformJacket.lineTo(.145,.98);uniformJacket.lineTo(.145,.58);uniformJacket.closePath();
  kit.mesh(uniform,'hanging white taekwondo jacket',shapeGeometry(uniformJacket,.042),cloth);
  for(const s of [-1,1]){
    kit.box(uniform,'white taekwondo trouser leg',.125,.60,.048,s*.075,.31,-.028,cloth);
    rod(uniform,'taekwondo jacket diagonal lapel',[s*.063,1.217,.030],[-s*.085,.785,.030],.010,seam,8);
    kit.box(uniform,'taekwondo trouser seam',.004,.52,.004,s*.075,.31,-.001,seam);
    rod(uniform,'taekwondo sleeve hem seam',[s*.300,.922,.023],[s*.258,.855,.023],.004,seam,8);
  }
  kit.box(uniform,'plain white taekwondo belt',.306,.033,.064,0,.785,.013,seam);
  kit.box(uniform,'white taekwondo belt knot',.036,.041,.025,.009,.780,.060,cloth);
  for(const s of [-1,1]){const tail=kit.box(uniform,'white taekwondo belt end',.025,.17,.013,.009+s*.025,.696,.061,seam);tail.rotation.z=s*.12;}
  for(const [name,x,y,r,mat] of [
    ['black white yin yang chest patch',-.093,1.074,.044,yinYang],
    ['red blue taegeuk sleeve patch',.190,1.101,.031,taegeuk]
  ]){
    kit.mesh(uniform,name,new THREE.CircleGeometry(r,36),mat,x,y,.029);
    kit.mesh(uniform,name+' embroidered rim',new THREE.TorusGeometry(r,.0018,5,36),cloth,x,y,.031);
  }
  hanger(uniform,.41,.46);
  // The fabric texture samples just the painted area from IMG_0113. Its
  // irregular brush edges and dot spacing belong to the original shirt.
  const painted=garment({id:'child-painted-shirt',name:'Hand-painted T-shirt',x:4.60,width:.59,height:.78,bottom:1.03,photoReference:'IMG_0113.jpeg'});
  const ink=kit.material('Original painted cotton',0xffffff,{roughness:1});
  if(assets.paintedCotton)ink.map=assets.paintedCotton;
  kit.mesh(painted,'Ivory painted shirt body',shapeGeometry(shirtShape()),cloth);
  const fabric=new THREE.PlaneGeometry(.338,.538,24,36),pos=fabric.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);
    pos.setZ(i,.0017*Math.cos(x*78+y*4)+.0007*Math.sin(44*y+x*8));
  }
  fabric.computeVertexNormals();
  kit.mesh(painted,'Painted dots, red ladder and figures',fabric,ink,0,.278,.026);
  tube(painted,'Cream tee collar',[[-.066,.617,.019],[-.046,.570,.025],[0,.550,.028],[.046,.570,.025],[.066,.617,.019]],.012,cream,30);
  for(const s of [-1,1])rod(painted,'Cotton sleeve seam',[s*.276,.421,.022],[s*.239,.322,.022],.005,seam);
  rod(painted,'Painted tee hem',[-.167,.009,.022],[.167,.009,.022],.003,cream);
  hanger(painted,1.03);

  // The same striped pullover appears in the trapeze and both glider views.
  const knit=kit.material('Red jumper with patterned yoke',0xffffff,{roughness:1});
  if(!knit.map)knit.map=texture(640,680,(c,w,h)=>{
    c.fillStyle='#a52e39';c.fillRect(0,0,w,h);
    for(const [y,d,color] of [[0,90,'#417b71'],[82,61,'#bc4365'],[144,33,'#65895b'],[431,80,'#c84364'],[511,43,'#d6a029'],[614,66,'#567993']]){
      c.fillStyle=color;c.fillRect(0,y,w,d);
    }
    for(let x=0;x<w;x+=54){
      c.fillStyle='#204047';c.fillRect(x,511,34,14);c.fillRect(x+25,511,12,30);c.fillRect(x+11,534,26,11);
      c.fillRect(x+14,454,19,24);c.fillStyle='#ecd0a6';c.fillRect(x+17,444,13,12);
      c.fillRect(x+15,489,5,12);c.fillRect(x+28,489,5,12);c.fillStyle='#45967d';
      c.fillRect(x+8,476,31,15);c.fillRect(x+18,102,18,22);c.fillRect(x+11,109,32,10);
    }
    cottonGrain(c,w,h);
    for(let x=0;x<w;x+=5){c.fillStyle='rgba(12,25,44,.14)';c.fillRect(x,0,2,h);}
  });
  const jumper=garment({id:'child-glider-sweater',name:'Patterned glider sweater',x:4.60,width:.62,height:.78,bottom:1.03,photoReference:'IMG_0108.jpeg'});
  const outline=new THREE.Shape();
  [[-.168,0],[.168,0],[.178,.375],[.207,.06],[.283,.07],[.267,.423],[.191,.568],[.066,.616],[0,.54],[-.066,.616],[-.191,.568],[-.267,.423],[-.283,.07],[-.207,.06],[-.178,.375]].forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));
  outline.closePath();
  kit.mesh(jumper,'Long patterned pullover',shirtUV(shapeGeometry(outline)),knit);
  for(const s of [-1,1]){
    rod(jumper,'Ribbed V neck',[s*.071,.615,.021],[0,.54,.021],.014,blue);
    kit.box(jumper,'Ribbed cuff',.077,.046,.044,s*.245,.074,0,blue);
  }
  hanger(jumper,1.03);
  const result=kit.finish();
  const order=[research,painted,uniform,polo,jumper].map(g=>g.userData.furnishingId);
  const rack=order.map(id=>({id,item:result.items.find(i=>i.id===id),meshes:result.group.children.filter(m=>m.userData.motion===id)}));
  let first=0,progress=0,pending=0,shown=true;
  const available=()=>shown&&result.getEra()===1987;
  // Outer hangers turn into the sides of the opening. When the first
  // disappears behind the jamb, the next emerges behind the other jamb.
  function arrange(){
    const t=progress*progress*(3-2*progress);
    for(let k=0;k<rack.length;k++){
      const {item,meshes}=rack[(first+k)%rack.length],slot=k-1-t;
      const display=slot>=-1.50&&slot<1.50;
      const yaw=THREE.MathUtils.clamp(-slot,-1,1)*.935;
      const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw-item.yaw);
      const shift=new THREE.Vector3(item.x,0,item.z).applyQuaternion(q).multiplyScalar(-1);
      shift.add(new THREE.Vector3(4.60+slot*.464,0,-5.19));
      for(const m of meshes){
        m.userData.onRail=display;m.visible=display&&available();
        if(display){m.quaternion.copy(q);m.position.copy(shift);}
      }
    }
  }
  const control={id:'child-clothes-control',name:'Closet conveyor',x:4.60,y:plan.floorY+1.49,z:-5.04,
    range:1.42,roomId:'child-closet',furnishingIds:['child-closet-clothes-rail'],isAvailable:available,
    getPrompt:()=>'Next outfit',getState:()=>({first,progress,pending,available:available(),center:rack[(first+1)%rack.length].id}),
    activate(){
      if(!available())return;
      pending=Math.min(pending+1,rack.length);
      return rack[(first+pending+1)%rack.length].item.name;
    }};
  function update(dt){
    if(!pending||!available()||!(dt>0))return;
    progress+=dt/.78;
    while(progress>=1&&pending){progress-=1;pending--;first=(first+1)%rack.length;}
    if(!pending)progress=0;
    arrange();
  }
  const setEra=result.setEra,setVisible=result.setVisible;
  result.setEra=year=>{setEra(year);arrange();return year;};
  result.setVisible=on=>{shown=!!on;setVisible(on);arrange();};
  result.update=update;result.interactives=[control];arrange();
  result.group.userData.photoReferences=['IMG_9956.jpeg','IMG_9964(1).jpeg','IMG_0113.jpeg','IMG_0108.jpeg'];
  result.group.userData.lettering={text:'RESER',transform:'mirror horizontal across the entire word and its glyphs',style:'photo-traced rounded heavy vector glyphs',width:reserMark.width,height:30*reserMark.width/wordWidth,torsoWidth:.34};
  result.group.userData.poloStripeRepeat=stripeRepeat;
  result.group.userData.hangerLayout={count:3,inventory:order,spacing:.464,railY:1.755,garmentCenterZ:-5.19};
  result.notes=['Three of the five outfits appear at a time in 1987. The center hanger turns toward the doorway as the rail advances. The original painted shirt fabric, patterned sweater, RESER shirt, bicycle polo and taekwondo uniform travel on the same rail.'];
  return result;
}
