/* Childhood clothes interpreted from Jared's family photographs.
 * IMG_9956 shows the mirrored RESER ringer shirt; IMG_9964(1) shows the striped
 * bicycle polo. IMG_9962 and IMG_9963(1) show the blue shirt and suspenders;
 * IMG_9960 shows the navy tracksuit. The taekwondo patches follow Jared's
 * remembered description. Angled hangers keep all five outfits in the closet.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildhoodWardrobe(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood closet clothes');
  const cloth=kit.material('child closet warm white cotton',0xe9e4d5,{roughness:1});
  const blue=kit.material('child RESER shirt blue gray binding',0x7f929a,{roughness:1});
  const seam=kit.material('child uniform subtle white seams',0xc6c1b2,{roughness:1});
  const poloRed=kit.material('child bicycle polo muted red',0xb24736,{roughness:1});
  const cream=kit.material('child bicycle polo cream collar',0xece2cc,{roughness:1});
  const wood=kit.material('child closet wooden coat hangers',0x9a7350,{roughness:.66});
  const metal=kit.material('child closet rail and wire hooks',0x9da8a5,{roughness:.37,metalness:.68});
  const dark=kit.material('child closet small dark buttons',0x3b4748,{roughness:.55});
  const shirtBlue=kit.material('photographed pale blue button down cotton',0xa2b5be,{roughness:.96});
  const blueSeam=kit.material('pale blue shirt stitched folds',0x899da8,{roughness:1});
  const suspenderCloth=kit.material('dark navy woven suspenders',0x283b4b,{roughness:1});
  const brass=kit.material('muted metal suspender adjustment slides',0xa79775,{roughness:.43,metalness:.62});
  const tracksuitCloth=kit.material('photographed navy blue tracksuit fabric',0x243449,{roughness:.98});
  const tracksuitSeam=kit.material('navy tracksuit ribbed cuffs',0x1d2b3e,{roughness:1});
  const piping=kit.material('tracksuit thin warm pale piping',0xe2ddc5,{roughness:.92});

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
  for(const mat of [shirtBlue,suspenderCloth,tracksuitCloth]){
    if(!mat.map){
      const map=texture(128,128,(c,w,h)=>{c.fillStyle='#f1f1ee';c.fillRect(0,0,w,h);cottonGrain(c,w,h);});
      if(map){map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(3,4);mat.map=map;}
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
  function longSleeveShape(){
    const s=new THREE.Shape();s.moveTo(-.165,0);s.quadraticCurveTo(0,-.009,.165,0);
    s.lineTo(.172,.348);s.lineTo(.236,.105);s.lineTo(.299,.126);
    s.lineTo(.194,.584);s.lineTo(.064,.620);s.lineTo(0,.558);s.lineTo(-.064,.620);
    s.lineTo(-.194,.584);s.lineTo(-.299,.126);s.lineTo(-.236,.105);s.lineTo(-.172,.348);s.closePath();return s;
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
  function garment(def){return kit.item({roomId:'child-closet',z:-5.19,yaw:hangerYaw,depth:.13,category:'detail',symbol:'clothes',collide:false,eras:[1986],eraBasis:'Child-sized photographed outfits assigned to the later childhood era as an inference.',...def});}
  const rail=kit.item({id:'child-closet-clothes-rail',name:'Child closet clothes rail',roomId:'child-closet',x:4.60,z:-5.35,width:1.88,depth:.31,height:.14,bottom:1.70,category:'detail',symbol:'clothes',collide:false,
    notes:'Five angled hangers share a rail within the original closet. The rail sits slightly forward to keep the full-size sleeves off the rear wall; dimensions and spacing are practical estimates.'});
  rod(rail,'shared horizontal closet clothes rail',[-.93,.055,.150],[.93,.055,.150],.013,metal,16);
  for(const x of [-.90,.90]){
    kit.box(rail,'closet rail wall bracket',.045,.083,.017,x,.047,-.136,metal);
    rod(rail,'closet rail short support arm',[x,.055,-.132],[x,.055,.150],.008,metal);
  }

  const research=garment({id:'child-reser-shirt',name:'Mirrored RESER ringer shirt',x:3.84,width:.59,height:.78,bottom:1.03,photoReference:'IMG_9956.jpeg',lettering:'RESER',letteringMirrored:true,
    notes:'White cotton shirt with blue-gray collar and sleeve bands. Small rounded heavy RESER glyphs follow the photographed ink shapes, mirrored and about 54% of the torso width.'});
  const ringerShape=shirtShape();
  kit.mesh(research,'soft white child ringer shirt body',shapeGeometry(ringerShape),cloth);
  kit.mesh(research,'photographed mirrored RESER chest lettering',shirtUV(new THREE.ShapeGeometry(ringerShape,10)),reserFront,0,0,.023);
  tube(research,'blue gray rounded ringer neck binding',[[-.066,.617,.019],[-.046,.570,.025],[0,.550,.028],[.046,.570,.025],[.066,.617,.019]],.014,blue,28);
  for(const s of [-1,1])rod(research,'blue gray short sleeve binding',[s*.280,.425,.017],[s*.242,.322,.017],.013,blue);
  rod(research,'ringer shirt lower sewn hem',[-.167,.012,.020],[.167,.012,.020],.003,cloth,8);
  hanger(research,1.03);

  const polo=garment({id:'child-red-striped-polo',name:'Red striped bicycle polo shirt',x:4.22,width:.58,height:.78,bottom:1.03,photoReference:'IMG_9964(1).jpeg',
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

  const buttonDown=garment({id:'child-blue-shirt-suspenders',name:'Light-blue button-down shirt with dark suspenders',x:4.60,width:.62,height:.78,bottom:1.03,photoReference:'IMG_9962.jpeg and IMG_9963(1).jpeg',
    notes:'Pale blue long sleeves, pointed collar, small buttons, and dark navy suspenders with metal adjustment slides follow the bedroom photographs. Hanger arrangement is inferred.'});
  kit.mesh(buttonDown,'pale blue long sleeved button down shirt',shapeGeometry(longSleeveShape(),.034),shirtBlue);
  kit.box(buttonDown,'blue shirt narrow front button placket',.018,.551,.007,0,.279,.024,shirtBlue);
  for(const y of [.065,.163,.262,.363,.464,.543]){
    const button=kit.cylinder(buttonDown,'small pale shirt button',.0036,.0036,.0025,0,y,.030,cream,10);button.rotation.x=Math.PI/2;
  }
  for(const s of [-1,1]){
    const collar=new THREE.Shape();collar.moveTo(s*.005,.555);collar.lineTo(s*.060,.620);collar.lineTo(s*.092,.596);collar.lineTo(s*.056,.509);collar.closePath();
    kit.mesh(buttonDown,'pale blue folded pointed collar',shapeGeometry(collar,.010),shirtBlue,0,0,.029);
    rod(buttonDown,'subtle collar edge stitch',[s*.092,.596,.038],[s*.056,.509,.038],.0015,blueSeam,6);
    rod(buttonDown,'blue long sleeve cuff',[s*.236,.105,.006],[s*.299,.126,.006],.013,shirtBlue,10);
    tube(buttonDown,'light sleeve fabric fold',[[s*.195,.47,.020],[s*.217,.29,.023],[s*.254,.148,.023]],.0018,blueSeam,14);
    // Flat straps bend over the shoulder and lie above the shirt front.
    const strap=kit.box(buttonDown,'dark woven suspender front strap',.029,.575,.007,s*.108,.304,.033,suspenderCloth);strap.rotation.z=s*.028;
    tube(buttonDown,'suspender over shoulder fold',[[s*.117,.579,.030],[s*.118,.595,.012],[s*.115,.582,-.027]],.014,suspenderCloth,12);
    kit.box(buttonDown,'suspender lower metal clip',.034,.034,.009,s*.100,.029,.042,brass);
    const slideY=s<0?.463:.498;
    for(const dx of [-.016,.016])kit.box(buttonDown,'suspender slide side',.003,.024,.004,s*.112+dx,slideY,.039,brass);
    for(const dy of [-.012,.012])kit.box(buttonDown,'suspender slide crossbar',.035,.003,.004,s*.112,slideY+dy,.039,brass);
  }
  hanger(buttonDown,1.03,.46);

  const tracksuit=garment({id:'child-navy-tracksuit',name:'Navy tracksuit with thin pale piping',x:4.98,width:.64,height:1.40,bottom:.41,photoReference:'IMG_9960.jpeg',
    notes:'Dark navy jacket and trousers with fine pale lines along the high collar and outside sleeves and legs, as seen beside the TV-room snack table. Concealed seams and exact jacket closure are interpreted.'});
  const jacket=longSleeveShape();
  const jacketGeometry=shapeGeometry(jacket,.041);jacketGeometry.translate(0,.59,0);
  kit.mesh(tracksuit,'navy long sleeved tracksuit jacket',jacketGeometry,tracksuitCloth);
  kit.box(tracksuit,'navy jacket ribbed lower band',.339,.034,.052,0,.607,.002,tracksuitSeam);
  kit.box(tracksuit,'tracksuit narrow dark center closure',.009,.544,.006,0,.888,.026,tracksuitSeam);
  kit.box(tracksuit,'tracksuit small metal zip pull',.006,.018,.005,0,1.096,.033,metal);
  for(const s of [-1,1]){
    kit.box(tracksuit,'navy tracksuit trouser leg',.133,.615,.048,s*.074,.312,-.032,tracksuitCloth);
    kit.box(tracksuit,'navy trouser ribbed ankle cuff',.137,.035,.052,s*.074,.026,-.032,tracksuitSeam);
    rod(tracksuit,'tracksuit fine pale outer trouser piping',[s*.139,.05,-.002],[s*.139,.609,-.002],.0024,piping,6);
    rod(tracksuit,'navy tracksuit sleeve cuff',[s*.236,.695,.006],[s*.299,.716,.006],.013,tracksuitSeam,10);
    tube(tracksuit,'tracksuit fine pale sleeve piping',[[s*.077,1.202,.025],[s*.195,1.177,.025],[s*.239,1.001,.025],[s*.285,.727,.023]],.0026,piping,23);
    const collar=kit.box(tracksuit,'navy tracksuit short raised collar',.065,.043,.031,s*.032,1.210,.007,tracksuitSeam);collar.rotation.z=-s*.32;
    rod(tracksuit,'tracksuit pale collar edge',[s*.006,1.211,.025],[s*.065,1.229,.025],.0028,piping,8);
    tube(tracksuit,'tracksuit subtle lower jacket fold',[[s*.075,.668,.025],[s*.137,.765,.029],[s*.159,.901,.024]],.002,tracksuitSeam,14);
  }
  hanger(tracksuit,.41,.46);

  const uniform=garment({id:'child-taekwondo-uniform',name:'White taekwondo uniform with yin-yang patches',x:5.36,width:.64,height:1.40,bottom:.41,photoReference:'Jared’s remembered uniform and patch request',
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
  const result=kit.finish();
  result.group.userData.photoReferences=['IMG_9956.jpeg','IMG_9964(1).jpeg','IMG_9962.jpeg','IMG_9963(1).jpeg','IMG_9960.jpeg'];
  result.group.userData.lettering={text:'RESER',transform:'mirror horizontal across the entire word and its glyphs',style:'photo-traced rounded heavy vector glyphs',width:reserMark.width,height:30*reserMark.width/wordWidth,torsoWidth:.34};
  result.group.userData.poloStripeRepeat=stripeRepeat;
  result.group.userData.hangerLayout={count:5,yawDegrees:50,spacing:.38,railY:1.755,garmentCenterZ:-5.19};
  result.notes=[
    'The child closet contains the photographed mirrored RESER ringer shirt, red striped bicycle polo, blue button-down shirt with dark suspenders, navy tracksuit with pale piping, and a remembered white taekwondo uniform with basic yin-yang patches.',
    'The clothes are original 3D geometry with procedural cloth and patch textures; the reference portraits are not used as garment artwork.',
    'Five angled hangers fit inside the existing closet footprint. The original shirt sizes, RESER lettering and polo stripe artwork are preserved. Soft, thin cloth is non-blocking so the doorway and walk point stay accessible.',
    'The five child-sized outfits and their hangers appear in 1986 only as a later-childhood inference. The shared closet rail remains in both years.'
  ];
  return result;
}
