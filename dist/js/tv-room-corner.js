/* The photographed corner to the right of the TV-room sofa.
 * IMG_0040 and IMG_0041 establish objects, colors and their relationship.
 * Jared assigns the green chair and telephone table to 1987 only; IMG_0049
 * retains the separate hex table and large brass lamp in the 1981 view.
 * Dimensions and hidden construction remain estimates.
 * This builder owns no walls and accepts independent furniture placements.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {tvRoomLayout} from './tv-room-layout.js';

export const tvRoomCornerDefaults=Object.freeze({
  hexTable:Object.freeze({...tvRoomLayout.corner.hexTable}),
  chair:Object.freeze({...tvRoomLayout.corner.chair}),
  phoneTable:Object.freeze({...tvRoomLayout.corner.phoneTable}),
});

const textureCaches=new WeakMap();
function canvasTexture(THREE,key,w,h,draw,{linear=false}={}){
  if(typeof document==='undefined')return null;
  if(!textureCaches.has(THREE))textureCaches.set(THREE,new Map());
  const cache=textureCaches.get(THREE);if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');if(!c)return null;draw(c,w,h);
  const map=new THREE.CanvasTexture(canvas);map.name=key;
  map.colorSpace=linear?THREE.NoColorSpace:THREE.SRGBColorSpace;
  map.anisotropy=8;cache.set(key,map);return map;
}

function afghanTextures(THREE){
  // Four to five broad zigzags across the chair. The narrower cream and pink
  // separators and wider faded rust/sage bands follow the visible crochet.
  const bands=[{span:.018,rgb:[236,224,195]},{span:.022,rgb:[219,167,149]},
    {span:.030,rgb:[179,91,73]},{span:.012,rgb:[216,155,137]},
    {span:.014,rgb:[240,225,197]},{span:.036,rgb:[111,126,77]}];
  const period=bands.reduce((n,b)=>n+b.span,0),clothWidth=.635,clothLength=.79;
  function draw(c,w,h,bump){
    const im=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const px=x/w*clothWidth,py=(1-y/h)*clothLength,cycle=(px/.157)%1;
      const zig=1-Math.abs(cycle*2-1),phase=((py+.069*zig)%period+period)%period;
      let acc=0,band=bands[bands.length-1];for(const b of bands){acc+=b.span;if(phase<acc){band=b;break;}}
      // Fine linked stitches sit inside the large color bands, not across them.
      const stitch=Math.cos(x*Math.PI/3.2+Math.sin(y*.52)*.6)*2.7+Math.cos(y*Math.PI/2.6)*2.3;
      const diagonal=Math.sin((x+y*.68)*.94)*1.5,i=(y*w+x)*4;
      if(bump){const n=142+stitch*4+diagonal*2;im.data[i]=im.data[i+1]=im.data[i+2]=n;}
      else for(let k=0;k<3;k++)im.data[i+k]=band.rgb[k]+stitch+diagonal;
      im.data[i+3]=255;
    }c.putImageData(im,0,0);
  }
  return {
    color:canvasTexture(THREE,'IMG_0041 cream pink rust sage chevron crochet',512,768,(c,w,h)=>draw(c,w,h,false)),
    bump:canvasTexture(THREE,'IMG_0041 fine crochet stitch relief',256,384,(c,w,h)=>draw(c,w,h,true),{linear:true}),
  };
}

export function buildTVRoomCorner(THREE,site,plan,{layout={}}={}){
  const placements=Object.fromEntries(Object.keys(tvRoomCornerDefaults).map(key=>[key,{...tvRoomCornerDefaults[key],...layout[key]}]));
  for(const [key,p] of Object.entries(placements))if(!['x','z','yaw','width','depth','height'].every(k=>Number.isFinite(p[k]))||Math.min(p.width,p.depth,p.height)<=0)throw new Error(`Invalid TV-room corner placement: ${key}`);
  const kit=createFurnishingKit(THREE,plan,'Photographed sofa-side corner');
  const sourcePhotos=['IMG_0040.jpeg','IMG_0041.jpeg'];
  const eras=[1981,1987],laterEras=[1987],roomId='family';
  const darkWood=kit.material('Photographed hex table dark brown walnut wood',0x4b2c20,{roughness:.38});
  const darkEdge=kit.material('Photographed hex table dark polished edge wood',0x352017,{roughness:.34});
  const phoneWood=kit.material('Photographed telephone table medium brown wood',0x986b45,{roughness:.51});
  const phoneEdge=kit.material('Telephone table darker wood apron',0x765032,{roughness:.51});
  const brass=kit.material('Photographed lamp aged warm brass',0x9d7744,{metalness:.78,roughness:.28,wood:false});
  const brassDark=kit.material('Photographed lamp shaded brass mouldings',0x665137,{metalness:.67,roughness:.38,wood:false});
  const black=kit.material('Photographed lamp and jar warm black trim',0x211b17,{roughness:.48,wood:false});
  const shade=kit.material('Photographed lamp plain ivory fabric shade',0xe8e2cb,{roughness:.96,side:THREE.DoubleSide,wood:false});
  const shadeInner=kit.material('Photographed lamp warm pale shade lining',0xe6d7b5,{roughness:1,side:THREE.DoubleSide,wood:false});
  const green=kit.material('Photographed padded chair muted olive green vinyl',0x53634b,{roughness:.43,wood:false});
  const greenEdge=kit.material('Photographed chair narrow green vinyl piping',0x65745a,{roughness:.49,wood:false});
  const greenDark=kit.material('Photographed chair shaded green vinyl seams',0x3e4938,{roughness:.57,wood:false});
  const blue=kit.material('Photographed chair small clear blue cushion',0x83bbc4,{roughness:.94,wood:false});
  const blueEdge=kit.material('Photographed blue cushion sewn seam',0x6fa2ad,{roughness:.96,wood:false});
  const phoneCream=kit.material('Photographed compact telephone warm cream plastic',0xe0d6be,{roughness:.36,wood:false});
  const phoneInset=kit.material('Telephone concealed receiver recess',0x847b67,{roughness:.59,wood:false});
  const cordMaterial=kit.material('Photographed telephone ivory coiled cord',0xe4d6b6,{roughness:.49,wood:false});
  const milkGlass=kit.material('Photographed reading lamp white milk glass',0xece7d8,{roughness:.24,wood:false});
  const clearGlass=kit.material('Photographed small clear faceted stemmed glass',0xdad4be,{roughness:.12,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide,wood:false});
  const ceramicBrown=kit.material('Photographed small dark brown ceramic vessel',0x6c3e2b,{roughness:.26,wood:false});
  const ceramicCream=kit.material('Photographed small vessel ivory painted accents',0xe0ceb0,{roughness:.35,wood:false});
  const dishCream=kit.material('Photographed shallow dish warm white glaze',0xe3decf,{roughness:.29,wood:false});
  const dishPattern=kit.material('Photographed shallow dish dark looping marks',0x4a3f34,{roughness:.32,wood:false});
  const bronze=kit.material('Photographed small branching bronze-colored ornament',0x805435,{metalness:.52,roughness:.39,wood:false});
  const foil=kit.material('Photographed bouquet warm crinkled foil wrapper',0x886653,{metalness:.54,roughness:.44,side:THREE.DoubleSide,wood:false});
  const ribbon=kit.material('Photographed bouquet faded blue ribbon',0x91b5bc,{roughness:.67,side:THREE.DoubleSide,wood:false});
  const dryStem=kit.material('Photographed bouquet dry brown stems',0x706045,{roughness:1,wood:false});
  const dryPurple=kit.material('Photographed bouquet small muted plum dried flowers',0x786a76,{roughness:1,wood:false});
  const dryCream=kit.material('Photographed bouquet tiny pale dried flowers',0xb8ac91,{roughness:1,wood:false});
  const palePaper=kit.material('Photographed bouquet plain pale folded card',0xe5dfba,{roughness:.98,side:THREE.DoubleSide,wood:false});

  function roundedShape(w,h,r){
    const s=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
    s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();return s;
  }
  function rounded(parent,name,w,h,d,x,y,z,mat,r=.02){
    const b=Math.min(.009,w/8,h/5,d/5),g=new THREE.ExtrudeGeometry(roundedShape(w-b*2,h-b*2,r),{depth:d-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6});
    g.translate(0,0,-d/2+b);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function ellipsoid(parent,name,x,y,z,sx,sy,sz,mat,segments=16){const m=kit.mesh(parent,name,new THREE.SphereGeometry(1,segments,10),mat,x,y,z);m.scale.set(sx,sy,sz);return m;}
  function rod(parent,name,a,b,r0,r1,mat,segments=10){
    const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),delta=vb.clone().sub(va);
    const m=kit.cylinder(parent,name,r1,r0,delta.length(),...va.add(vb).multiplyScalar(.5).toArray(),mat,segments);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  }
  function rail(parent,name,points,r,mat,{segments=32,radial=6,closed=false}={}){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'catmullrom',.35);
    return kit.mesh(parent,name,new THREE.TubeGeometry(path,segments,r,radial,closed),mat);
  }
  function lathe(parent,name,profile,mat,x=0,y=0,z=0,segments=32){return kit.mesh(parent,name,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments),mat,x,y,z);}
  function ring(parent,name,r,tube,y,mat,x=0,z=0){const m=kit.mesh(parent,name,new THREE.TorusGeometry(r,tube,6,32),mat,x,y,z);m.rotation.x=Math.PI/2;return m;}
  function hexSlab(parent,name,w,d,bottom,height,mat,bevel=.006){
    const points=[[-.5,0],[-.25,-.5],[.25,-.5],[.5,0],[.25,.5],[-.25,.5]];
    const rows=[[bottom,w-2*bevel,d-2*bevel],[bottom+bevel,w,d],[bottom+height-bevel,w,d],[bottom+height,w-2*bevel,d-2*bevel]];
    const p=[],uv=[],idx=[];
    rows.forEach(([y,rw,rd])=>points.forEach(([x,z])=>{p.push(x*rw,y,z*rd);uv.push(x+.5,z+.5);}));
    for(let row=0;row<3;row++)for(let i=0;i<6;i++){const a=row*6+i,b=row*6+(i+1)%6,c=b+6,e=a+6;idx.push(a,e,c,a,c,b);}
    p.push(0,bottom,0,0,bottom+height,0);uv.push(.5,.5,.5,.5);
    for(let i=0;i<6;i++){idx.push(24,i,(i+1)%6);idx.push(25,18+(i+1)%6,18+i);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return kit.mesh(parent,name,g,mat);
  }
  function supportPoint(s,x,z){const co=Math.cos(s.yaw),si=Math.sin(s.yaw);return {x:s.x+x*co+z*si,z:s.z-x*si+z*co};}
  function supported(def,support,offset,geometry){
    const {x,z}=supportPoint(support,...offset),p=kit.item({roomId,eras:support.eras??eras,category:'detail',collide:false,symbol:'object',...def,x,z,yaw:support.yaw+(def.yaw||0),bottom:support.height,supportId:support.id,supportTopAboveFloor:support.height,sourcePhotos});
    geometry(p);return p;
  }

  const ht={...placements.hexTable,id:'family-corner-hex-table'};
  const hex=kit.item({roomId,eras,...ht,name:'Photographed six-sided dark brown wood end table',symbol:'table',sourcePhotos,collide:false,
    notes:'Six-sided beveled dark brown top and thick apron are visible in IMG_0040. Four tapered supports and the estimated .88×.76×.59 m size are inferred; placement is configurable.'});
  hexSlab(hex,'Hexagonal polished walnut tabletop',ht.width,ht.depth,ht.height-.044,.044,darkWood,.007);
  hexSlab(hex,'Six-sided dark wood table apron',ht.width*.91,ht.depth*.88,ht.height-.142,.100,darkEdge,.003);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    rod(hex,'Dark end-table tapered wood leg',[sx*ht.width*.235,.016,sz*ht.depth*.27],[sx*ht.width*.245,ht.height-.120,sz*ht.depth*.27],.019,.028,darkWood,8);
    kit.cylinder(hex,'Dark end-table small wood foot',.019,.019,.018,sx*ht.width*.235,.009,sz*ht.depth*.27,darkWood,8);
  }
  const off=(x,z)=>[x*ht.width/.88,z*ht.depth/.76];
  supported({id:'family-corner-brass-urn-lamp',name:'Photographed brass urn lamp with ivory shade',width:.434,depth:.434,height:.565,symbol:'lamp',supportFootprint:[.162,.162],
    notes:'Broad aged brass urn, plain tapering ivory shade and dark lower shade rim follow IMG_0040. The upper shade edge is partly cropped, so exact overall height and unseen fittings are estimates.'},ht,off(-.055,.125),p=>{
    lathe(p,'Urn lamp stepped dark circular base',[[0,0],[.078,0],[.081,.007],[.080,.013],[.072,.021],[.063,.027],[0,.027]],black);
    lathe(p,'Urn lamp turned brass foot and bulbous body',[[0,.020],[.059,.020],[.064,.031],[.058,.046],[.043,.055],[.047,.075],[.075,.110],[.091,.151],[.089,.187],[.076,.216],[.054,.235],[.034,.242],[.032,.265],[.037,.270],[0,.270]],brass);
    ring(p,'Urn lamp brass foot detail',.057,.0028,.042,brassDark);
    kit.cylinder(p,'Urn lamp short brass neck',.017,.019,.053,0,.289,0,brass,20);
    // Separate inner and outer shells keep the shade open and avoid a solid cone.
    const outer=kit.mesh(p,'Urn lamp open ivory fabric shade',new THREE.CylinderGeometry(.137,.214,.246,48,1,true),shade,0,.433,0);
    const inner=kit.mesh(p,'Urn lamp pale inside shade lining',new THREE.CylinderGeometry(.134,.210,.242,48,1,true),shadeInner,0,.433,0);inner.material.side=THREE.BackSide;
    ring(p,'Urn lamp fine dark lower shade binding',.212,.0040,.310,black);
    ring(p,'Urn lamp ivory upper shade binding',.136,.0025,.556,shade);
    for(const a of [0,2.0944,4.1888])rod(p,'Urn lamp narrow upper shade spoke',[0,.553,0],[Math.cos(a)*.132,.553,Math.sin(a)*.132],.0012,.0012,brassDark,6);
    ellipsoid(p,'Urn lamp small brass finial',0,.559,0,.008,.006,.008,brass,12);
    outer.castShadow=true;
  });
  supported({id:'family-corner-ceramic-jar',name:'Photographed small brown lidded vessel',width:.116,depth:.116,height:.158,symbol:'jar',
    notes:'A small brown rounded vessel with dark lid and pale painted markings sits beside the large lamp. Motif and purpose are not clear enough to assign an exact identity.'},ht,off(-.078,-.083),p=>{
    lathe(p,'Small decorated brown vessel body',[[0,0],[.036,0],[.044,.008],[.046,.026],[.056,.048],[.055,.079],[.043,.104],[.042,.112],[.037,.116],[0,.116]],ceramicBrown,0,0,0,28);
    lathe(p,'Small vessel dark domed lid',[[0,.108],[.049,.108],[.052,.112],[.050,.120],[.043,.124],[.031,.139],[.012,.146],[0,.146]],black,0,0,0,28);
    ellipsoid(p,'Small vessel lid knob',0,.151,0,.007,.007,.007,black,12);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,points=[];for(let k=0;k<=9;k++){const t=k/9,ang=a+(t-.5)*.61,r=.0555-.008*Math.abs(t-.5);points.push([Math.cos(ang)*r,.065+Math.sin(t*Math.PI)*.012,Math.sin(ang)*r]);}
      rail(p,'Small vessel pale curved painted mark',points,.0020,ceramicCream,{segments:12,radial:4});
    }
  });
  supported({id:'family-corner-patterned-dish',name:'Photographed small white and dark patterned dish',width:.133,depth:.133,height:.043,symbol:'bowl',
    notes:'Shallow warm-white dish with dark looping decoration from both photos. Individual painted shapes are approximate because the small source is soft.'},ht,off(.070,-.235),p=>{
    lathe(p,'Small patterned dish open glazed shell',[[.025,0],[.035,.002],[.044,.011],[.060,.030],[.066,.036],[.065,.040],[.061,.040],[.057,.033],[.041,.014],[.027,.008],[0,.008],[0,.002],[.025,0]],dishCream,0,0,0,32);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,pts=[];for(let k=0;k<=12;k++){const t=k/12*Math.PI*2,ang=a+Math.cos(t)*.18,r=.048+Math.sin(t)*.010;pts.push([Math.cos(ang)*r,.022+(r-.048)*.9,Math.sin(ang)*r]);}
      rail(p,'Small dish dark irregular painted loop',pts,.0017,dishPattern,{closed:true,segments:18,radial:4});
    }
    ring(p,'Patterned dish fine dark center circle',.017,.0011,.009,dishPattern);
  });
  supported({id:'family-corner-branching-ornament',name:'Photographed small bronze-colored branching ornament',width:.200,depth:.105,height:.240,symbol:'ornament',
    notes:'The small dark bronze-colored tabletop object has branching stems and flared ends. Its exact subject is unresolved; the visible silhouette is reconstructed without a brand or character claim.'},ht,off(-.252,.012),p=>{
    kit.cylinder(p,'Small branching ornament oval foot',.036,.042,.012,0,.006,0,bronze,20).scale.z=.78;
    rail(p,'Small ornament central bent stem',[[0,.008,0],[.003,.066,0],[-.009,.117,.005],[.008,.160,.004]],.009,bronze,{segments:24,radial:7});
    const branches=[{a:[-.006,.096,0],b:[-.060,.125,.003],r:.027},{a:[-.006,.132,.003],b:[.004,.203,.002],r:.030},{a:[.001,.090,.002],b:[.049,.109,.008],r:.024}];
    for(const b of branches){
      rod(p,'Branching ornament side stem',b.a,b.b,.006,.010,bronze,9);
      const tip=lathe(p,'Branching ornament open flared cup',[[.009,0],[.011,.010],[b.r,.023],[b.r,.029],[b.r-.004,.029],[.009,.010]],bronze,...b.b,20);
      tip.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...b.b).sub(new THREE.Vector3(...b.a)).normalize());
    }
  });
  supported({id:'family-corner-dried-bouquet',name:'Photographed dried bouquet with blue ribbon',width:.29,depth:.25,height:.386,symbol:'flowers',supportFootprint:[.084,.084],
    notes:'Muted dried flower clusters, warm crinkled wrapper, blue ribbon and pale plain card follow IMG_0040/0041. Botanical identity, printed marks and hidden vase shape are not invented.'},ht,off(.203,.020),p=>{
    lathe(p,'Bouquet narrow dark vase foot',[[0,0],[.035,0],[.040,.006],[.030,.016],[.022,.026],[.027,.071],[.035,.110],[0,.110]],brassDark,0,0,0,24);
    const pos=[],uv=[],idx=[],n=32;
    for(let row=0;row<3;row++)for(let i=0;i<=n;i++){
      const a=i/n*Math.PI*2,fold=.0035*Math.sin(a*9+.3),r=[.026,.049,.055][row]+fold,y=[.060,.110,.156][row]+(row===2?.009*Math.sin(a*7):0);
      pos.push(Math.cos(a)*r,y,Math.sin(a)*r);uv.push(i/n,row/2);if(row<2&&i<n){const k=row*(n+1)+i;idx.push(k,k+1,k+n+2,k,k+n+2,k+n+1);}
    }
    const wrap=new THREE.BufferGeometry();wrap.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wrap.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));wrap.setIndex(idx);wrap.computeVertexNormals();kit.mesh(p,'Bouquet faceted crinkled wrapper',wrap,foil);
    let seed=41;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return(seed>>>0)/4294967296;};
    for(let i=0;i<15;i++){
      const a=i*2.399963,r=.039+rnd()*.081,tip=[Math.cos(a)*r,.227+rnd()*.132,Math.sin(a)*r*.80];
      rail(p,'Bouquet thin dried stalk',[[0,.107,0],[tip[0]*.48,.195,tip[2]*.50],tip],.0016,dryStem,{segments:10,radial:4});
      for(let k=0;k<4;k++){
        const ang=k*2.399963+i,rr=.005+rnd()*.008;
        ellipsoid(p,'Bouquet tiny dried flower cluster',tip[0]+Math.cos(ang)*rr,tip[1]+(rnd()-.5)*.022,tip[2]+Math.sin(ang)*rr,.008,.008,.007,i%3?dryPurple:dryCream,7);
      }
    }
    for(const side of [-1,1]){
      const loop=kit.mesh(p,'Bouquet pale blue ribbon bow loop',new THREE.TorusGeometry(.023,.007,5,18),ribbon,side*.022,.176,.045);loop.scale.y=.62;loop.rotation.z=side*.35;
      const tail=kit.mesh(p,'Bouquet short blue ribbon tail',new THREE.PlaneGeometry(.019,.066),ribbon,side*.014,.140,.054);tail.rotation.z=side*.19;
    }
    rounded(p,'Bouquet small blue bow knot',.019,.014,.014,0,.174,.055,ribbon,.004);
    const card=kit.mesh(p,'Bouquet pale unlettered folded card',new THREE.PlaneGeometry(.066,.119),palePaper,.054,.118,.025);card.rotation.y=.35;card.rotation.z=-.08;
  });
  supported({id:'family-corner-small-coaster',name:'Small plain square coaster on the hexagonal table',width:.073,depth:.073,height:.004,symbol:'coaster',
    notes:'The small pale square lying near the left tabletop edge is visible in IMG_0040; its image or material cannot be resolved.'},ht,off(-.245,-.170),p=>{
    rounded(p,'Plain small square tan coaster',.071,.004,.071,0,.002,0,ceramicCream,.004);
  });

  const ch={...placements.chair,id:'family-green-padded-chair',eras:laterEras},sx=ch.width/.79,sy=ch.height/1.04,sz=ch.depth/.86;
  const chair=kit.item({roomId,eras,...ch,name:'Photographed low bulky green padded chair',symbol:'chair',sourcePhotos,
    notes:'Low broad muted green vinyl chair, round padded arms, narrow piping and a slightly reclined back follow IMG_0040/0041. Estimated .79×.86×1.04 m envelope with a .43 m seat; concealed base construction is inferred.'});
  chair.scale.set(sx,sy,sz);
  for(const x of [-.27,.27])for(const z of [-.27,.27])rounded(chair,'Chair short concealed dark foot',.045,.064,.055,x,.032,z,black,.006);
  rounded(chair,'Chair low green upholstered plinth',.730,.280,.730,0,.212,.006,green,.055);
  rounded(chair,'Chair rounded upholstered front apron',.636,.157,.115,0,.300,.327,green,.043);
  const back=rounded(chair,'Chair broad padded leaning back',.712,.650,.175,0,.701,-.281,green,.071);back.rotation.x=-.105;
  const backFace=rounded(chair,'Chair soft green front backrest cushion',.584,.523,.117,0,.718,-.181,green,.073);backFace.rotation.x=-.105;
  rounded(chair,'Chair separate soft seat cushion',.551,.133,.579,0,.3635,.057,green,.052);
  for(const side of [-1,1]){
    rounded(chair,'Chair bulky rounded padded arm side',.138,.347,.781,side*.320,.483,-.007,green,.062);
    rounded(chair,'Chair soft rounded armrest top',.143,.097,.754,side*.320,.638,-.003,green,.043);
    rail(chair,'Chair fine arm-edge vinyl piping',[[side*.389,.595,.330],[side*.391,.665,.270],[side*.391,.680,-.070],[side*.386,.675,-.290]],.0027,greenEdge,{segments:36,radial:5});
    rail(chair,'Chair lower side upholstery seam',[[side*.365,.295,.315],[side*.366,.235,0],[side*.365,.256,-.310]],.0019,greenDark,{segments:22,radial:4});
  }
  rail(chair,'Chair narrow piped back outline',[[-.334,.450,-.210],[-.349,.796,-.255],[-.326,1.015,-.310],[0,1.026,-.317],[.326,1.015,-.310],[.349,.796,-.255],[.334,.450,-.210]],.0032,greenEdge,{segments:70,radial:5});
  rail(chair,'Chair seat cushion front piping',[[-.246,.3735,.333],[0,.3735,.346],[.246,.3735,.333]],.0026,greenEdge,{segments:24,radial:5});
  const cushion=rounded(chair,'Small bright blue cushion nestled beside the seat',.300,.335,.108,-.201,.6015,.025,blue,.039);cushion.rotation.set(-.20,.16,-.16);
  rail(chair,'Blue cushion short visible sewn edge',[[-.307,.4785,.075],[-.328,.6025,.084],[-.302,.7445,.022]],.0021,blueEdge,{segments:22,radial:4});

  const maps=afghanTextures(THREE),afghanMat=kit.material('Photographed cream pink rust sage chevron crochet afghan',maps.color?0xffffff:0xa58f6c,{roughness:.99,side:THREE.DoubleSide,wood:false});
  if(maps.color){afghanMat.map=maps.color;afghanMat.color.setHex(0xffffff);afghanMat.needsUpdate=true;}
  if(maps.bump){afghanMat.bumpMap=maps.bump;afghanMat.bumpScale=.00065;}
  const afghanEdge=kit.material('Photographed afghan soft cream crocheted edge',0xded2b5,{roughness:1,wood:false});
  const blanketCenterZ=-.2375,blanketAnchor=supportPoint(ch,0,blanketCenterZ*sz);
  const blanket=kit.item({id:'family-chair-chevron-afghan',name:'Photographed chevron afghan draped over the green chair',roomId,eras:ch.eras,...blanketAnchor,yaw:ch.yaw,width:.644*sx,depth:.318*sz,height:ch.height*.57,bottom:ch.height*.47,category:'detail',symbol:'textile',collide:false,supportId:ch.id,supportMode:'draped',sourcePhotos,
    notes:'Cream, pale pink, faded rust and sage/olive broad chevrons follow the clear repeat in IMG_0041. The knit texture is procedural and follows the chair surface. Hidden reverse and exact physical measurements remain estimates.'});
  // Absolute local chair coordinates, shifted by the furnishing bottom so its
  // metadata still describes the actual supported cloth rather than floor.
  blanket.scale.set(sx,sy,sz);const blanketBottom=ch.height*.47/sy;
  const drape=new THREE.CatmullRomCurve3([[0,.857,-.391],[0,1.007,-.380],[0,1.047,-.323],[0,1.045,-.250],[0,1.005,-.165],[0,.972,-.135],[0,.860,-.121],[0,.690,-.103],[0,.519,-.084]].map(p=>new THREE.Vector3(...p)),false,'catmullrom',.28);
  const p=[],uv=[],idx=[],nx=40,ny=42;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,a=drape.getPoint(v),x=(u-.5)*.635;
    const ripple=.0027*Math.sin(u*Math.PI*12+v*.9)*Math.sin(Math.PI*v),sideDrop=.011*(Math.abs(u-.5)*2)**3;
    p.push(x,a.y-blanketBottom-sideDrop,a.z+ripple-blanketCenterZ);uv.push(u,1-v);
    if(j<ny&&i<nx){const a=j*(nx+1)+i,b=a+1,c=a+nx+2,d=a+nx+1;idx.push(a,b,c,a,c,d);}
  }
  const cloth=new THREE.BufferGeometry();cloth.setAttribute('position',new THREE.Float32BufferAttribute(p,3));cloth.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cloth.setIndex(idx);cloth.computeVertexNormals();kit.mesh(blanket,'Soft chevron crochet cloth following the chair back',cloth,afghanMat);
  for(const col of [0,nx]){const edge=[];for(let j=0;j<=ny;j++){const k=(j*(nx+1)+col)*3;edge.push(p.slice(k,k+3));}rail(blanket,'Afghan narrow crocheted side edge',edge,.0020,afghanEdge,{segments:44,radial:4});}

  const pt={...placements.phoneTable,id:'family-telephone-table',eras:laterEras};
  const table=kit.item({roomId,eras,...pt,name:'Photographed small wooden telephone table',symbol:'table',sourcePhotos,collide:false,
    notes:'The smaller separate medium-brown table beside the green chair holds the cream telephone and milk-glass reading lamp in IMG_0041. Its rounded top is visible; .43×.40×.55 m dimensions, legs and lower shelf are inferred.'});
  rounded(table,'Telephone table softly rounded wood top',pt.width,.031,pt.depth,0,pt.height-.0155,0,phoneWood,.036);
  for(const x of [-1,1])for(const z of [-1,1]){
    const xx=x*(pt.width/2-.048),zz=z*(pt.depth/2-.049);
    rod(table,'Telephone table slender tapered wood leg',[xx,.012,zz],[xx,pt.height-.036,zz],.014,.020,phoneEdge,8);
    kit.cylinder(table,'Telephone table small wood foot',.014,.014,.014,xx,.007,zz,phoneEdge,8);
  }
  for(const side of [-1,1]){
    rounded(table,'Telephone table narrow front and back apron',pt.width-.077,.067,.021,0,pt.height-.060,side*(pt.depth/2-.042),phoneEdge,.003);
    rounded(table,'Telephone table narrow side apron',.021,.067,pt.depth-.090,side*(pt.width/2-.042),pt.height-.060,0,phoneEdge,.003);
  }
  rounded(table,'Telephone table small low shelf',pt.width-.064,.020,pt.depth-.068,0,.148,0,phoneWood,.020);
  const poff=(x,z)=>[x*pt.width/.43,z*pt.depth/.40];
  supported({id:'family-cream-corded-telephone',name:'Photographed compact cream corded telephone',width:.266,depth:.146,height:.127,symbol:'telephone',
    notes:'One continuous rounded cream handset arches over a low matching cradle, following IMG_0041. Its enlarged ends and narrow grip replace the earlier blocky separate pieces. The photograph conceals the dialing controls; no specific make, model or dial layout is claimed. The connected cord hangs over the room-facing table edge.'},pt,poff(-.041,-.061),p=>{
    rounded(p,'Cream telephone low rounded cradle base',.235,.036,.132,0,.018,0,phoneCream,.045);
    rounded(p,'Telephone shaded receiver seating recess',.190,.004,.080,0,.038,0,phoneInset,.022);
    for(const side of [-1,1])rounded(p,'Telephone small receiver cradle support',.033,.014,.064,side*.094,.043,0,phoneCream,.012);
    // A continuous oval-section shell makes a smooth telephone receiver:
    // a raised, narrow handgrip flowing into broad earpiece and mouthpiece.
    const points=[],uvs=[],indices=[],longitudinal=64,around=24;
    for(let i=0;i<=longitudinal;i++){
      const x=(i/longitudinal-.5)*.260,bulge=Math.exp(-(((Math.abs(x)-.096)/.029)**2));
      const taper=Math.sqrt(Math.max(0,1-(Math.abs(x)/.130)**12));
      const centerY=.102-.028*bulge,ry=(.020+.010*bulge)*taper,rz=(.022+.025*bulge)*taper;
      for(let j=0;j<=around;j++){
        const a=j/around*Math.PI*2;points.push(x,centerY+Math.sin(a)*ry,Math.cos(a)*rz);uvs.push(i/longitudinal,j/around);
        if(i<longitudinal&&j<around){const a=i*(around+1)+j,b=a+around+1;indices.push(a,b,a+1,b,b+1,a+1);}
      }
    }
    const shell=new THREE.BufferGeometry();shell.setAttribute('position',new THREE.Float32BufferAttribute(points,3));shell.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));shell.setIndex(indices);shell.computeVertexNormals();
    kit.mesh(p,'Continuous smooth cream telephone receiver',shell,phoneCream);
    // Small underside disks remain mostly hidden while the receiver is down.
    for(const side of [-1,1]){
      const inset=kit.cylinder(p,'Telephone receiver underside speaker inset',.024,.024,.002,side*.096,.045,0,phoneInset,20);inset.scale.z=1.45;
    }
    rod(p,'Telephone handset cord strain relief',[.118,.073,.020],[.141,.066,.022],.0046,.0035,phoneCream,10);
    rod(p,'Telephone base cord connector',[.108,.024,.050],[.122,.026,.056],.0037,.0032,phoneCream,10);
  });
  // Route the whole connected loop over the east, room-facing edge. The
  // earlier cord hung behind the phone toward the wall and ended in midair.
  const phoneOffset=poff(-.041,-.061),cordCenter=[.210,.046],cordAnchor=supportPoint(pt,phoneOffset[0]+cordCenter[0],phoneOffset[1]+cordCenter[1]);
  const cordBottom=Math.max(.10,pt.height-.350),dy=pt.height-cordBottom;
  const cord=kit.item({id:'family-telephone-coiled-cord',name:'Visible ivory telephone cord loop over the room-facing table edge',roomId,eras:pt.eras,x:cordAnchor.x,z:cordAnchor.z,yaw:pt.yaw,width:.206,depth:.130,height:pt.height+.085-cordBottom,bottom:cordBottom,category:'detail',symbol:'cord',collide:false,supportId:'family-cream-corded-telephone',supportMode:'suspended',sourcePhotos,
    notes:'A connected ivory spring cord runs from the handset, over the east table edge, down in a visible U-shaped loop, and back to the cradle connector. The loop direction and dimensions are reconstructed for visibility from the middle of the TV room. It adds no walking obstacle.'});
  const cordLocal=p=>[p[0]-cordCenter[0],p[1]+dy,p[2]-cordCenter[1]];
  const coilStart=[.163,.054,.024],coilEnd=[.145,.031,.061];
  rail(cord,'Telephone straight handset lead',[[.139,.067,.022],[.153,.060,.023],coilStart].map(cordLocal),.0027,cordMaterial,{segments:12,radial:6});
  const cordPath=new THREE.CatmullRomCurve3([coilStart,[.245,.018,.018],[.280,-.020,.014],[.285,-.245,.012],[.279,-.327,.044],[.263,-.300,.086],[.256,-.022,.091],[.210,.016,.080],coilEnd].map(p=>new THREE.Vector3(...cordLocal(p))),false,'catmullrom',.20),coil=[];
  for(let i=0;i<=640;i++){
    const t=i/640,center=cordPath.getPointAt(t),tan=cordPath.getTangentAt(t).normalize(),axis=new THREE.Vector3(0,0,1);
    const u=axis.addScaledVector(tan,-axis.dot(tan)).normalize(),v=new THREE.Vector3().crossVectors(tan,u).normalize(),angle=t*Math.PI*2*64;
    const radius=.0068*Math.min(1,t*28,(1-t)*28);
    center.addScaledVector(u,Math.cos(angle)*radius).addScaledVector(v,Math.sin(angle)*radius);coil.push(center.toArray());
  }
  rail(cord,'Telephone continuous visibly coiled spring cord',coil,.0025,cordMaterial,{segments:720,radial:6});
  rail(cord,'Telephone straight return lead connected to cradle',[coilEnd,[.133,.029,.059],[.120,.026,.056]].map(cordLocal),.0027,cordMaterial,{segments:12,radial:6});

  supported({id:'family-glass-reading-lamp',name:'Photographed small white glass reading lamp',width:.227,depth:.227,height:.453,symbol:'lamp',supportFootprint:[.118,.118],
    notes:'Short wide white milk-glass shade with a little upper neck, dark/brass support and compact base follow IMG_0041. The concealed electrical fittings and support joints are inferred, without asserting a specific lamp model.'},pt,poff(.081,.079),p=>{
    lathe(p,'Reading lamp low dark circular foot',[[0,0],[.054,0],[.059,.005],[.058,.012],[.045,.020],[0,.020]],black);
    lathe(p,'Reading lamp brass base step',[[0,.017],[.044,.017],[.047,.024],[.030,.033],[.020,.038],[0,.038]],brass);
    rail(p,'Reading lamp slender curved brass upright',[[.022,.029,-.026],[.035,.164,-.030],[.031,.306,-.018],[.017,.374,-.008],[0,.390,0]],.0061,brassDark,{segments:32,radial:8});
    kit.cylinder(p,'Reading lamp dark burner-like neck',.025,.027,.057,0,.227,0,black,24);
    lathe(p,'Reading lamp broad open milk-glass shade',[[.040,.251],[.075,.251],[.105,.267],[.112,.290],[.108,.326],[.092,.358],[.065,.386],[.054,.408],[.054,.437],[.060,.443],[.059,.451],[.052,.453],[.047,.446],[.047,.409],[.058,.385],[.085,.354],[.101,.323],[.106,.289],[.098,.271],[.072,.259],[.040,.259]],milkGlass,0,0,0,40);
    ring(p,'Reading lamp brass lower shade retaining ring',.071,.003,.253,brass);
    ring(p,'Reading lamp softly rolled white upper rim',.055,.003,.449,milkGlass);
    rail(p,'Reading lamp short dark electrical lead',[[.017,.031,-.034],[.043,.004,-.051],[.070,.004,-.065],[.080,.003,-.110]],.0015,black,{segments:18,radial:4});
  });
  supported({id:'family-telephone-table-stemmed-glass',name:'Small clear stemmed glass beside the telephone',width:.069,depth:.069,height:.153,symbol:'glass',
    notes:'A small stemmed glass is visible near the front edge of the telephone table in IMG_0041. Its contents and exact cut pattern cannot be resolved; the reconstructed glass remains unlabelled.'},pt,poff(.132,-.128),p=>{
    lathe(p,'Small stemmed glass round foot',[[0,0],[.025,0],[.028,.003],[.024,.006],[.006,.011],[.004,.018],[0,.018]],clearGlass,0,0,0,24);
    kit.cylinder(p,'Small stemmed glass slender clear stem',.004,.0045,.061,0,.0455,0,clearGlass,12);
    lathe(p,'Small stemmed glass open faceted bowl',[[.004,.071],[.012,.076],[.023,.092],[.031,.119],[.033,.145],[.032,.151],[.029,.151],[.028,.145],[.027,.119],[.020,.094],[.010,.080],[.004,.078]],clearGlass,0,0,0,12);
    ring(p,'Small stemmed glass delicate rounded rim',.0307,.0013,.151,clearGlass);
    p.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  });

  const result=kit.finish();
  result.group.userData.photoDetails={sourcePhotos,eraReference:'IMG_0049.jpeg',eras,laterOnlyIds:[ch.id,'family-chair-chevron-afghan',pt.id,'family-cream-corded-telephone','family-telephone-coiled-cord','family-glass-reading-lamp','family-telephone-table-stemmed-glass'],layout:placements,chairSeatAboveFloor:.43*sy,
    supports:{hexTable:{id:ht.id,topAboveFloor:ht.height},phoneTable:{id:pt.id,topAboveFloor:pt.height},greenChair:ch.id},
    sourceFacts:['six-sided dark wood table','brass urn and cream fabric lamp shade','low padded green chair','cream/pink/rust/sage zigzag afghan','small blue cushion','brown lidded vessel and patterned shallow dish','branching ornament and dried bouquet','separate telephone table','compact cream corded telephone','small white glass reading lamp'],
    uncertainty:'Jared assigns the green chair, blue cushion, afghan and complete telephone-table group to 1987 only. IMG_0049 retains the large brass lamp in 1981, so the separate hex table and its supported objects stay shared. Measurements, hidden bases, exact props and telephone/lamp make remain unverified. No wall, opening or room dimension changes here.'};
  return {...result,anchors:{hexTable:{...ht,topAboveFloor:ht.height},chair:{...ch,seatAboveFloor:.43*sy},phoneTable:{...pt,topAboveFloor:pt.height}},notes:[
    'IMG_0040 and IMG_0041 supply the sofa-side dark hexagonal end table, brass urn lamp, green padded chair, chevron afghan, blue cushion, photographed small tabletop objects, and separate telephone table with a cream corded phone and white glass reading lamp.',
    'All three furniture anchors, yaws and dimensions can be configured independently. Tabletop props follow their supporting table. The chair remains solid; both small tables are walk-through at Jared’s request, as are their lamps, decorations, cloth and suspended phone cord.',
    'The cream, pale pink, faded rust and sage/olive crochet repeats are reconstructed procedurally from the visible pattern. Exact yarn, measurements, hidden table supports and ornament identities remain estimates. The green chair and complete telephone-table group belong only to 1987; the separate large brass lamp and hex table remain in both years.',
  ]};
}
