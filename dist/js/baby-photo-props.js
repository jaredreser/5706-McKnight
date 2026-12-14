/* The empty carrier and parked walker from IMG_0042 and IMG_0044.
 * Appearance follows the photographs. Dimensions, concealed bases and room
 * placements are estimates. No child figures or moving walker are included.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const babyPhotoPropDefaults=Object.freeze({
  bassinet:Object.freeze({roomId:'child',x:5.78,z:-2.20,yaw:Math.PI/2,width:.53,depth:.96,height:.65}),
  // The 1981 walker now occupies the wooden rocking horse's former place.
  walker:Object.freeze({roomId:'family',x:-2.65,z:-10.55,yaw:0,width:.78,depth:.70,height:.68}),
});

const textures=new WeakMap();
function labelTexture(THREE){
  if(typeof document==='undefined')return null;
  if(textures.has(THREE))return textures.get(THREE);
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;
  const c=canvas.getContext('2d');if(!c)return null;
  c.fillStyle='#e8e2cd';c.fillRect(0,0,256,72);
  c.textAlign='center';c.textBaseline='middle';c.font='italic bold 34px Georgia';c.lineJoin='round';
  c.strokeStyle='#86512a';c.lineWidth=5;c.strokeText('SuperCoupe',128,39,238);
  c.fillStyle='#e3b756';c.fillText('SuperCoupe',128,39,238);
  c.strokeStyle='#b87839';c.lineWidth=2;c.beginPath();c.ellipse(58,17,23,8,-.15,Math.PI,Math.PI*1.95);c.stroke();
  const map=new THREE.CanvasTexture(canvas);map.name='Approximate photographed SuperCoupe walker lettering';map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;textures.set(THREE,map);return map;
}

export function buildBabyPhotoProps(THREE,site,plan,{layout={}}={}){
  const placements=Object.fromEntries(Object.keys(babyPhotoPropDefaults).map(key=>[key,{...babyPhotoPropDefaults[key],...layout[key]}]));
  for(const [key,p]of Object.entries(placements))if(!p.roomId||!['x','z','yaw','width','depth','height'].every(k=>Number.isFinite(p[k]))||Math.min(p.width,p.depth,p.height)<=0)throw new Error(`Invalid baby photograph prop placement: ${key}`);
  const kit=createFurnishingKit(THREE,plan,'1981 baby photograph objects'),eras=[1981];
  const m={
    wicker:kit.material('Photographed carrier warm white woven reeds',0xe9e5d9,{roughness:.83,wood:false}),
    wickerShade:kit.material('Photographed carrier shaded ivory weave',0xd0cdbf,{roughness:.93,wood:false}),
    liner:kit.material('Photographed carrier pale lining and binding',0xeee9da,{roughness:1,side:THREE.DoubleSide,wood:false}),
    lace:kit.material('Photographed carrier white scalloped lace',0xf0ede4,{roughness:1,side:THREE.DoubleSide,wood:false}),
    cloth:kit.material('Photographed carrier pale yellow cloth',0xe8d7a5,{roughness:1,side:THREE.DoubleSide,wood:false}),
    cream:kit.material('Photographed walker cream molded plastic',0xe6e0cd,{roughness:.38,wood:false}),
    creamShade:kit.material('Photographed walker pale lower frame',0xcfcfc6,{roughness:.49,wood:false}),
    red:kit.material('Photographed walker red padded seat and joints',0x963a2a,{roughness:.52,side:THREE.DoubleSide,wood:false}),
    redTrim:kit.material('Photographed walker light red vinyl seam',0xb96c4e,{roughness:.58,wood:false}),
    dark:kit.material('Photographed walker dark folding supports',0x30312b,{roughness:.36,metalness:.55,wood:false}),
    chrome:kit.material('Photographed walker worn chrome fasteners',0xa5a8a0,{roughness:.28,metalness:.75,wood:false}),
    rubber:kit.material('Photographed walker small caster rubber',0x3b3b35,{roughness:.94,wood:false}),
    amber:kit.material('Photographed walker amber tray toy',0xd79b2c,{roughness:.36,wood:false}),
  };
  const patchColors=[0x21435c,0xbc5133,0x4c764b,0xd8b24b];
  const patches=patchColors.map((c,i)=>kit.material(`Photographed carrier colorful lining patch ${i+1}`,c,{roughness:1,wood:false}));
  const V=p=>new THREE.Vector3(...p);
  const mesh=(p,n,g,mat,x=0,y=0,z=0)=>kit.mesh(p,n,g,mat,x,y,z);
  function rod(p,n,a,b,r,mat,segments=8){const A=V(a),B=V(b),delta=B.clone().sub(A);const o=mesh(p,n,new THREE.CylinderGeometry(r,r,delta.length(),segments),mat);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;}
  function tube(p,n,points,r,mat,{segments=32,closed=false,radial=4}={}){return mesh(p,n,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V),closed,'centripetal'),segments,r,radial,closed),mat);}
  function blob(p,n,x,y,z,sx,sy,sz,mat){const o=mesh(p,n,new THREE.SphereGeometry(1,16,10),mat,x,y,z);o.scale.set(sx,sy,sz);return o;}
  function roundedPath(w,d,r,Type=THREE.Shape){const s=new Type(),x=-w/2,z=-d/2;s.moveTo(x+r,z);s.lineTo(x+w-r,z);s.quadraticCurveTo(x+w,z,x+w,z+r);s.lineTo(x+w,z+d-r);s.quadraticCurveTo(x+w,z+d,x+w-r,z+d);s.lineTo(x+r,z+d);s.quadraticCurveTo(x,z+d,x,z+d-r);s.lineTo(x,z+r);s.quadraticCurveTo(x,z,x+r,z);s.closePath();return s;}
  function slab(p,n,w,d,r,top,thickness,mat,hole){const shape=roundedPath(w,d,r);if(hole){const h=roundedPath(hole.width,hole.depth,hole.radius,THREE.Path);for(const curve of h.curves){for(const key of ['v0','v1','v2','v3'])if(curve[key])curve[key].y+=hole.z||0;}shape.holes.push(h);}const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:7});geo.rotateX(Math.PI/2);return mesh(p,n,geo,mat,0,top,0);}
  function surface(p,n,nu,nv,fn,mat){const pos=[],uv=[],idx=[];for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){pos.push(...fn(u/nu,v/nv));uv.push(u/nu,v/nv);}for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=v*(nu+1)+u,b=a+nu+1;idx.push(a,b,a+1,a+1,b,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(p,n,g,mat);}
  function ring(p,n,rx,rz,y,r,mat,z0=0){return tube(p,n,Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[Math.cos(a)*rx,y,z0+Math.sin(a)*rz];}),r,mat,{segments:56,closed:true});}
  function part(key,id,name,symbol,sourcePhoto,notes){const d=placements[key],p=kit.item({...d,id,name,symbol,eras,category:'photo-prop',sourcePhoto,notes});const inner=new THREE.Group();inner.name=name+' modeled components';inner.scale.set(d.width/babyPhotoPropDefaults[key].width,d.height/babyPhotoPropDefaults[key].height,d.depth/babyPhotoPropDefaults[key].depth);p.add(inner);return inner;}

  // A low portable carrier is the conservative interpretation of the cropped
  // lower body. Its tiny flat base contacts the floor; no stand is asserted.
  const bassinet=part('bassinet','baby-woven-bassinet-1982','Photographed white woven hooded baby carrier','bassinet','IMG_0042.jpeg',
    'White woven oval body and tall curved half-hood, colorful patch lining, white scalloped edging and pale yellow cloth follow IMG_0042. The empty low carrier, hidden flat base, dimensions and bedroom resting position are inferred. No tall stand, wheels or occupant are invented.');
  const base=mesh(bassinet,'Inferred low oval carrier floor-contact base',new THREE.CylinderGeometry(1,1,.024,48),m.wickerShade,0,.012,0);base.scale.set(.183,1,.336);
  surface(bassinet,'Hollow carrier lining side',48,7,(u,v)=>{const a=u*Math.PI*2,rx=.190+.052*v,rz=.346+.099*v;return[Math.cos(a)*rx,.032+.235*v,Math.sin(a)*rz];},m.liner);
  for(let i=0;i<13;i++){const v=i/12;ring(bassinet,'Carrier horizontal woven course',.193+.052*v,.350+.100*v,.040+.226*v,.0025,i%3===0?m.wickerShade:m.wicker);}
  for(let i=0;i<52;i++){const a=i/52*Math.PI*2,points=[];for(let j=0;j<=12;j++){const v=j/12,fold=Math.cos(j*Math.PI+(i%2)*Math.PI)*.0014;points.push([Math.cos(a)*(.193+.052*v+fold),.040+.226*v,Math.sin(a)*(.350+.100*v+fold)]);}tube(bassinet,'Carrier interlaced upright reed',points,.0022,m.wicker,{segments:16});}
  ring(bassinet,'Thick bound oval carrier rim',.247,.452,.274,.0075,m.wicker);
  blob(bassinet,'Empty low padded carrier liner',0,.081,0,.226,.035,.414,m.liner);
  // The broad colored blocks preserve the photographed patchwork at every
  // renderer level; no family portrait pixels are used on this fabric.
  for(let row=0;row<5;row++)for(let col=0;col<3;col++){
    if((row===0||row===4)&&col!==1)continue;
    const x=(col-1)*.110,z=(row-2)*.137,mat=patches[(row*3+col)%4];
    const patch=slab(bassinet,'Colored patch in the carrier liner',.104,.131,.012,.119,.003,mat);patch.position.x=x;patch.position.z=z;
    for(const sign of [-1,1])tube(bassinet,'Pale stitched patch edge',Array.from({length:9},(_,i)=>[x-.056+i*.014,.122,z+sign*(.055+.003*Math.sin(i*Math.PI))]),.0014,m.liner,{segments:8});
    blob(bassinet,'Small contrasting patchwork motif',x-.017,.124,z,.025,.0018,.017,patches[(row+col+2)%4]);
    blob(bassinet,'Small light patchwork mark',x+.026,.124,z-.027,.010,.0018,.013,m.liner);
  }
  // The rounded canopy is a real open lattice. The arch faces the carrier's
  // open foot end (+Z), leaving the interior visible from above and in front.
  const hood=(u,v)=>[Math.cos(u)*Math.sin(v)*.244,.274+Math.cos(v)*.366,-.135-Math.sin(u)*Math.sin(v)*.321];
  for(let row=1;row<=17;row++){const v=row/17*Math.PI/2;tube(bassinet,'Hood fine horizontal wicker arc',Array.from({length:33},(_,i)=>hood(i/32*Math.PI,v)),.0019,m.wicker,{segments:40});}
  for(let col=0;col<=30;col++){const u=col/30*Math.PI;tube(bassinet,'Hood fine crossing wicker strand',Array.from({length:25},(_,i)=>hood(u,i/24*Math.PI/2)),.0019,col%4===0?m.wickerShade:m.wicker,{segments:28});}
  tube(bassinet,'Canopy thick curved bound front arch',Array.from({length:41},(_,i)=>{const a=i/40*Math.PI;return[Math.cos(a)*.244,.274+Math.sin(a)*.366,-.135];}),.0064,m.wicker,{segments:48,radial:6});
  for(const sign of [-1,1])blob(bassinet,'Small white canopy attachment',sign*.244,.275,-.135,.010,.016,.014,m.wicker);
  surface(bassinet,'White scalloped lace around the oval rim',128,3,(u,v)=>{const a=u*Math.PI*2,scallop=(.5+.5*Math.cos(a*36))*v;return[Math.cos(a)*(.244+.015*v+.003*scallop),.279+.007*Math.sin(a*36)*v,Math.sin(a)*(.447+.017*v+.004*scallop)];},m.lace);
  for(let i=0;i<36;i++){const a=i/36*Math.PI*2,points=[];for(let j=0;j<=12;j++){const b=j/12*Math.PI*2;points.push([Math.cos(a)*(.254+.003*Math.sin(b))+Math.sin(a)*.005*Math.cos(b),.281+.007*Math.sin(b),Math.sin(a)*(.460+.003*Math.sin(b))-Math.cos(a)*.005*Math.cos(b)]);}tube(bassinet,'Small open lace edging loop',points,.0009,m.lace,{segments:12,closed:true});}
  surface(bassinet,'Soft folded pale yellow cloth inside carrier',24,22,(u,v)=>{const z=-.015+v*.397,half=.210*Math.sqrt(Math.max(.08,1-(z/.415)**2)),x=(u-.5)*2*half;return[x,.131+.012*Math.sin(u*19+v*4)+.009*Math.sin(v*17)+.014*(1-v),z];},m.cloth);
  tube(bassinet,'Loose white cloth fold by carrier side',[[-.196,.136,-.008],[-.180,.148,.088],[-.167,.140,.20],[-.13,.129,.30]],.005,m.liner,{segments:20});

  const walker=part('walker','baby-walker-1982','Photographed cream and red wheeled baby walker','walker','IMG_0044.jpeg',
    'Cream wraparound tray with a real empty seat opening, red padded seat, dark/chrome folding rods, open pale lower frame, small casters and tray toys follow IMG_0044. SuperCoupe lettering is approximate; no manufacturer or precise model is asserted. Jared swaps the walker into the wooden rocking horse’s former TV-room position in 1981. Hidden frame details, four caster positions and dimensions remain estimates.');
  slab(walker,'Broad open pale lower walker frame',.764,.682,.105,.108,.053,m.creamShade,{width:.642,depth:.560,radius:.072});
  // Small casters genuinely contact the floor and stay inside the .78 x .70
  // envelope. No base box fills the empty area between the wheels.
  for(const x of [-.335,.335])for(const z of [-.260,.260]){
    const wheel=kit.cylinder(walker,'Small dark walker caster',.034,.034,.029,x,.034,z,m.rubber,16);wheel.rotation.z=Math.PI/2;
    const hub=kit.cylinder(walker,'Pale caster hub',.018,.018,.031,x,.034,z,m.cream,12);hub.rotation.z=Math.PI/2;
    rod(walker,'Short chrome caster fork',[x,.055,z],[x,.110,z],.007,m.chrome);
  }
  for(const sign of [-1,1]){
    const x=sign*.306;
    rod(walker,'Dark folding support forward diagonal',[x,.110,-.246],[sign*.280,.493,.173],.009,m.dark);
    rod(walker,'Chrome folding support rear diagonal',[x,.110,.246],[sign*.280,.493,-.185],.007,m.chrome);
    blob(walker,'Red folding support joint',sign*.304,.273,.004,.021,.025,.020,m.red);
    rod(walker,'Dark cross support below tray',[sign*.280,.493,-.185],[sign*.280,.493,.173],.008,m.dark);
  }
  rod(walker,'Crossbar beneath empty seat',[-.299,.302,-.023],[.299,.302,-.023],.007,m.dark);
  slab(walker,'Cream tray with genuine central seat opening',.700,.552,.112,.550,.066,m.cream,{width:.314,depth:.286,radius:.107,z:-.075});
  const outerTray=roundedPath(.689,.541,.106).getPoints(48).map(v=>[v.x,.550,v.y]);tube(walker,'Soft molded upper tray rim',outerTray,.007,m.cream,{segments:64,closed:true,radial:6});
  const innerTray=roundedPath(.314,.286,.107).getPoints(40).map(v=>[v.x,.550,v.y-.075]);tube(walker,'Cream bound seat-opening edge',innerTray,.0047,m.cream,{segments:48,closed:true});
  // A fabric bucket remains visibly empty, with two openings in its bottom.
  surface(walker,'Red suspended fabric seat sides',40,8,(u,v)=>{const a=u*Math.PI*2;return[Math.cos(a)*(.115+.037*v),.325+.169*v,-.075+Math.sin(a)*(.100+.039*v)];},m.red);
  const seat=new THREE.Shape();seat.absellipse(0,-.075,.115,.100,0,Math.PI*2,false,0);
  for(const x of [-.054,.054]){const hole=new THREE.Path();hole.absellipse(x,-.050,.034,.052,0,Math.PI*2,true,0);seat.holes.push(hole);}
  const seatGeo=new THREE.ShapeGeometry(seat,32);seatGeo.rotateX(Math.PI/2);mesh(walker,'Empty fabric seat with two leg openings',seatGeo,m.red,0,.326,0);
  blob(walker,'Rounded red padded seat back',0,.579,-.223,.164,.095,.028,m.red);
  tube(walker,'Red seat-back pale piping',Array.from({length:33},(_,i)=>{const a=i/32*Math.PI;return[Math.cos(a)*.157,.578+Math.sin(a)*.088,-.244];}),.0024,m.redTrim,{segments:40});
  for(const x of [-.108,-.054,0,.054,.108])tube(walker,'Short red vinyl seat-back pleat',[[x,.512,-.249],[x,.565,-.251],[x*.94,.622,-.244]],.0015,m.redTrim,{segments:10});
  // Small photographed tray toys are simplified object shapes, not people.
  blob(walker,'White and amber round tray rattle',.229,.579,.055,.027,.027,.027,m.liner);
  blob(walker,'Amber half of the small tray rattle',.267,.578,.055,.025,.025,.025,m.amber);
  rod(walker,'Small rattle connector',[.229,.579,.055],[.267,.578,.055],.010,m.cream);
  blob(walker,'Tiny cream animal toy body',-.045,.576,.180,.038,.017,.014,m.liner);
  blob(walker,'Tiny animal toy orange saddle',-.048,.589,.178,.019,.008,.015,m.redTrim);
  blob(walker,'Tiny animal toy dark head',-.006,.585,.180,.012,.015,.011,m.dark);
  for(const x of [-.070,-.023])for(const z of [.170,.190])rod(walker,'Tiny toy short leg',[x,.566,z],[x,.553,z],.003,m.liner,6);
  const label=labelTexture(THREE),labelMaterial=kit.material('Walker approximate gold SuperCoupe name panel',label?0xffffff:0xc3a56b,{wood:false,roughness:.74});
  if(label){labelMaterial.map=label;labelMaterial.needsUpdate=true;}
  const nameplate=mesh(walker,'Small approximate photographed front tray label',new THREE.PlaneGeometry(.151,.0425),labelMaterial,0,.511,.2768);nameplate.castShadow=false;

  const result=kit.finish();
  result.group.userData.photoDetails={sourcePhotos:['IMG_0042.jpeg','IMG_0044.jpeg'],eras,layout:placements,
    bassinet:{id:'baby-woven-bassinet-1982',empty:true,portableBaseInferred:true,hoodOpenToward:'+Z',bodyRimAboveFloor:.281*placements.bassinet.height/.65},
    walker:{id:'baby-walker-1982',empty:true,parked:true,trayTopAboveFloor:.550*placements.walker.height/.68,seatTopAboveFloor:.326*placements.walker.height/.68,casters:4,approximateVisibleLabel:'SuperCoupe'},
    note:'Photographed object silhouettes without people. Dimensions and concealed construction are interpretations; both objects appear only in 1981.'};
  return {...result,placements,notes:[
    'IMG_0042 establishes the white woven hooded carrier, colorful lining, lace and pale yellow cloth. Its hidden lower support is interpreted as a low floor-resting portable base.',
    'IMG_0044 establishes the cream and red walker, open tray, folding supports and pale lower frame. Four small casters and the partially obscured seat construction are conservative estimates.',
    'Only the 1981 view shows either object. One conservative solid footprint per prop keeps the parked objects and their collisions synchronized; era changes allocate no new geometry.'
  ]};
}
