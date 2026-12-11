/* Childhood clothes interpreted from Jared's family photographs.
 * IMG_9956 shows the mirrored RESER ringer shirt; IMG_9964(1) shows the striped
 * bicycle polo. The taekwondo patches follow Jared's remembered description.
 * Front faces point south (+Z), toward the child's closet doorway.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildhoodWardrobe(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood closet clothes');
  const cloth=kit.material('child closet warm white cotton',0xe9e4d5,{roughness:1});
  const blue=kit.material('child RESER shirt blue gray binding',0x7f929a,{roughness:1});
  const seam=kit.material('child uniform subtle white seams',0xc6c1b2,{roughness:1});
  const poloRed=kit.material('child bicycle polo muted red',0xb84a3f,{roughness:1});
  const cream=kit.material('child bicycle polo cream collar',0xeee2c9,{roughness:1});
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
  const reserFront=kit.material('mirrored RESER ringer shirt front',0xffffff,{roughness:1});
  if(!reserFront.map){
    const map=texture(512,512,(c,w,h)=>{
      c.fillStyle='#e9e4d5';c.fillRect(0,0,w,h);cottonGrain(c,w,h);
      c.save();c.translate(w/2,h*(1-.425/.63));c.scale(-1,1);
      c.fillStyle='#302a3b';c.font='900 65px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
      // This mirrors the glyphs themselves, not merely their string order.
      c.fillText('RESER',0,0,292);c.restore();
    });if(map)reserFront.map=map;
  }
  const stripedCotton=kit.material('red cream striped childhood bicycle polo',0xffffff,{roughness:1});
  if(!stripedCotton.map){
    const map=texture(512,512,(c,w,h)=>{
      c.fillStyle='#eee2c9';c.fillRect(0,0,w,h);
      for(let y=-35;y<h;y+=87){
        c.fillStyle='#b94c43';c.fillRect(0,y,w,37);
        c.fillStyle='#f1e4cd';c.fillRect(0,y+37,w,25);
        c.fillStyle='#66716f';c.fillRect(0,y+62,w,7);
        c.fillStyle='#e9dfc7';c.fillRect(0,y+69,w,18);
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
  function garment(def){return kit.item({roomId:'child-closet',z:-5.30,depth:.16,category:'detail',symbol:'clothes',collide:false,...def});}
  const rail=kit.item({id:'child-closet-clothes-rail',name:'Closet rail and three hangers',roomId:'child-closet',x:4.60,z:-5.41,width:1.88,depth:.23,height:.14,bottom:1.70,category:'detail',symbol:'clothes',collide:false,
    notes:'Short shared rail holds the three child-sized outfits. Its height and spacing are practical estimates within the existing closet.'});
  rod(rail,'shared horizontal closet clothes rail',[-.93,.055,.094],[.93,.055,.094],.013,metal,16);
  for(const x of [-.90,.90]){
    kit.box(rail,'closet rail wall bracket',.045,.083,.017,x,.047,-.090,metal);
    rod(rail,'closet rail short support arm',[x,.055,-.086],[x,.055,.094],.008,metal);
  }

  const research=garment({id:'child-reser-shirt',name:'Mirrored RESER ringer shirt',x:3.94,width:.59,height:.78,bottom:1.03,photoReference:'IMG_9956.jpeg',lettering:'RESER',letteringMirrored:true,
    notes:'White cotton shirt with blue-gray collar and sleeve bands. The navy RESER lettering is mirrored as photographed.'});
  const ringerShape=shirtShape();
  kit.mesh(research,'soft white child ringer shirt body',shapeGeometry(ringerShape),cloth);
  kit.mesh(research,'photographed mirrored RESER chest lettering',shirtUV(new THREE.ShapeGeometry(ringerShape,10)),reserFront,0,0,.023);
  tube(research,'blue gray rounded ringer neck binding',[[-.066,.617,.019],[-.046,.570,.025],[0,.550,.028],[.046,.570,.025],[.066,.617,.019]],.014,blue,28);
  for(const s of [-1,1])rod(research,'blue gray short sleeve binding',[s*.280,.425,.017],[s*.242,.322,.017],.013,blue);
  rod(research,'ringer shirt lower sewn hem',[-.167,.012,.020],[.167,.012,.020],.003,cloth,8);
  hanger(research,1.03);

  const polo=garment({id:'child-red-striped-polo',name:'Red striped bicycle polo shirt',x:4.58,width:.58,height:.78,bottom:1.03,photoReference:'IMG_9964(1).jpeg',
    notes:'The bicycle photograph supplies the red, cream and narrow muted dark horizontal stripes and small polo collar.'});
  kit.mesh(polo,'red cream dark striped polo body',shirtUV(shapeGeometry(shirtShape())),stripedCotton);
  for(const s of [-1,1]){
    const flap=new THREE.Shape();flap.moveTo(s*.008,.552);flap.lineTo(s*.066,.618);flap.lineTo(s*.117,.584);flap.lineTo(s*.080,.497);flap.closePath();
    kit.mesh(polo,'folded pale polo collar',shapeGeometry(flap,.012),cream,0,0,.028);
    rod(polo,'polo collar red edge',[s*.117,.584,.039],[s*.080,.497,.039],.0035,poloRed,8);
    rod(polo,'polo sleeve red cuff',[s*.280,.425,.018],[s*.242,.322,.018],.010,poloRed);
  }
  kit.box(polo,'polo short cream button placket',.031,.125,.007,0,.497,.031,cream);
  for(const y of [.474,.515]){
    const button=kit.cylinder(polo,'polo small dark button',.005,.005,.003,0,y,.037,dark,12);button.rotation.x=Math.PI/2;
  }
  hanger(polo,1.03);

  const uniform=garment({id:'child-taekwondo-uniform',name:'White taekwondo uniform with yin-yang patches',x:5.23,width:.64,height:1.40,bottom:.41,photoReference:'Jared’s remembered uniform and patch request',
    notes:'White jacket, trousers and unranked white belt. Neutral black/white yin-yang and red/blue Taegeuk circles recall the requested basic patches without adding a school or rank.'});
  const jacket=new THREE.Shape();jacket.moveTo(-.145,.58);jacket.lineTo(-.145,.98);jacket.lineTo(-.258,.855);jacket.lineTo(-.300,.922);jacket.lineTo(-.195,1.197);jacket.lineTo(-.070,1.235);jacket.lineTo(0,1.150);jacket.lineTo(.070,1.235);jacket.lineTo(.195,1.197);jacket.lineTo(.300,.922);jacket.lineTo(.258,.855);jacket.lineTo(.145,.98);jacket.lineTo(.145,.58);jacket.closePath();
  kit.mesh(uniform,'hanging white taekwondo jacket',shapeGeometry(jacket,.042),cloth);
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
  result.group.userData.photoReferences=['IMG_9956.jpeg','IMG_9964(1).jpeg'];
  result.group.userData.lettering={text:'RESER',transform:'mirror horizontal across the entire word and its glyphs'};
  result.notes=[
    'The child closet contains the photographed mirrored RESER ringer shirt and red striped bicycle polo, plus a remembered white taekwondo uniform with basic yin-yang patches.',
    'Shirts are original 3D geometry with simple procedural cloth and patch textures. Family photographs are references only and are not published.',
    'The three outfits hang in the existing closet footprint. Their soft, thin cloth is non-blocking so the closet doorway and walk point stay accessible.'
  ];
  return result;
}
