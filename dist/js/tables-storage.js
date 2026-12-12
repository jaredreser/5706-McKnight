import {buildStereo} from './tv-room-stereo.js';
/* First furnishing pass interpreted from Jared's hand-drawn room plan.
 * The table and storage locations follow the drawing. Finishes and individual
 * furniture designs are provisional, original meshes rather than exact brands.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {breakfastDetails} from './kitchen-photo-details.js';
import {buildFormalDiningSet} from './formal-dining-set.js';

import {familyShelf} from './family-shelf.js';

export function buildTablesStorage(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Tables and storage');
  const wood=kit.material('warm walnut furniture',0x76513a,{roughness:.48});
  const edge=kit.material('dark walnut edging',0x543b2a,{roughness:.55});
  const oak=kit.material('honey oak furniture',0xa17b4d,{roughness:.62});
  const lightWood=kit.material('light oak table edge',0xbe9b6a,{roughness:.63});
  const inset=kit.material('cabinet inset shadows',0x3d3025,{roughness:.90});
  const brass=kit.material('small aged brass furniture pulls',0x998158,{roughness:.35,metalness:.68});
  const upholstery=kit.material('plain oatmeal chair upholstery',0xb6a48a,{roughness:.96});
  const vinyl=kit.material('brown desk chair upholstery',0x665039,{roughness:.83});
  const chrome=kit.material('brushed chair chrome',0x8c9291,{roughness:.35,metalness:.76});
  const dark=kit.material('desk chair casters',0x292a28,{roughness:.85});
  const chestnut=kit.material('Polished chestnut wood breakfast table',0x9e5435,{roughness:.29});
  const paper=kit.material('unmarked book page edges',0xd2c3a3,{roughness:.92});
  const cloth=[0x78533c,0x48615c,0x9a8650,0x72534b,0x576b77].map((color,i)=>kit.material(`plain cloth book ${i+1}`,color,{roughness:.95}));

  function roundedShape(width,depth,radius){
    const w=width/2,d=depth/2,r=Math.min(radius,w,d),s=new THREE.Shape();
    s.moveTo(-w+r,-d);s.lineTo(w-r,-d);s.quadraticCurveTo(w,-d,w,-d+r);
    s.lineTo(w,d-r);s.quadraticCurveTo(w,d,w-r,d);s.lineTo(-w+r,d);
    s.quadraticCurveTo(-w,d,-w,d-r);s.lineTo(-w,-d+r);s.quadraticCurveTo(-w,-d,-w+r,-d);
    s.closePath();return s;
  }
  function board(parent,name,width,depth,thickness,bottom,mat,{radius=.035,oval=false,x=0,z=0}={}){
    let shape;
    if(oval){shape=new THREE.Shape();shape.absellipse(0,0,width/2-.004,depth/2-.004,0,Math.PI*2,false,0);}
    else shape=roundedShape(width-.008,depth-.008,radius);
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness-.008,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.004,bevelThickness:.004,curveSegments:oval?24:4});
    geometry.rotateX(-Math.PI/2);
    return kit.mesh(parent,name,geometry,mat,x,bottom+.004,z);
  }
  function turnedLeg(parent,name,x,z,height,mat){
    const pts=[[.023,0],[.025,.035],[.018,.075],[.023,height*.38],[.032,height*.49],[.027,height*.60],[.026,height*.82],[.034,height*.90],[.034,height]];
    return kit.mesh(parent,name,new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),12),mat,x,0,z);
  }
  function table(def,{oval=false,top=wood,legs=wood,lowerShelf=false}={}){
    const {width:w,depth:d,height:h}=def,p=kit.item({category:'furniture',symbol:'table',...def});
    board(p,'rounded table top',w,d,.048,h-.048,top,{oval,radius:.045});
    const lx=w*.34,lz=d*.34;
    for(const sx of [-1,1])for(const sz of [-1,1])turnedLeg(p,'turned table leg',sx*lx,sz*lz,h-.056,legs);
    kit.box(p,'table side apron',.035,.095,d*.69,-lx,h-.103,0,legs);
    kit.box(p,'table side apron',.035,.095,d*.69,lx,h-.103,0,legs);
    kit.box(p,'table end apron',w*.69,.095,.035,0,h-.103,-lz,legs);
    kit.box(p,'table end apron',w*.69,.095,.035,0,h-.103,lz,legs);
    if(lowerShelf){
      board(p,'low table shelf',w*.72,d*.72,.026,.13,edge,{radius:.025});
      for(let i=-3;i<=3;i++)kit.box(p,'lower shelf slat',.016,.008,d*.68,i*w*.085,.159,0,wood);
    }
    return p;
  }
  function chair(def,{mat=wood,pad=upholstery,small=false}={}){
    const scale=small?.78:1,w=.48*scale,d=.50*scale,h=.92*scale;
    const p=kit.item({category:'furniture',symbol:'chair',width:w,depth:d,height:h,...def});
    const seat=.44*scale;
    for(const sx of [-1,1]){
      kit.box(p,'front chair leg',.036*scale,seat,.036*scale,sx*.172*scale,seat/2,.162*scale,mat);
      kit.box(p,'chair back leg',.036*scale,h-.045*scale,.036*scale,sx*.172*scale,(h-.045*scale)/2,-.192*scale,mat);
      kit.box(p,'chair side stretcher',.024*scale,.027*scale,.36*scale,sx*.172*scale,.21*scale,-.015*scale,mat);
    }
    kit.box(p,'front chair stretcher',.34*scale,.027*scale,.024*scale,0,.21*scale,.162*scale,mat);
    board(p,'shaped chair seat',.44*scale,.43*scale,.036*scale,seat-.024*scale,mat,{radius:.045*scale,z:.004*scale});
    board(p,'plain chair seat cushion',.415*scale,.405*scale,.029*scale,seat+.012*scale,pad,{radius:.052*scale,z:.004*scale});
    kit.box(p,'top chair back rail',.41*scale,.085*scale,.033*scale,0,h-.0475*scale,-.196*scale,mat);
    kit.box(p,'lower chair back rail',.365*scale,.042*scale,.029*scale,0,.535*scale,-.193*scale,mat);
    for(let i=-2;i<=2;i++)kit.cylinder(p,'chair back spindle',.010*scale,.013*scale,.27*scale,i*.064*scale,.693*scale,-.194*scale,mat,8);
    return p;
  }
  function cabinet(def,{drawers=3,mat=wood,drawerOnly=false}={}){
    const {width:w,depth:d,height:h}=def,p=kit.item({category:'storage',symbol:'cabinet',...def});
    for(const sx of [-1,1])for(const sz of [-1,1])kit.box(p,'short cabinet foot',.065,.11,.065,sx*(w/2-.095),.055,sz*(d/2-.075),mat);
    kit.box(p,'cabinet case',w-.045,h-.145,d-.050,0,.105+(h-.145)/2,-.01,mat);
    kit.box(p,'dark cabinet face reveal',w-.07,h-.17,.012,0,.12+(h-.17)/2,d/2-.041,inset);
    board(p,'overhanging cabinet top',w,d,.038,h-.038,mat,{radius:.022});
    if(drawerOnly){
      for(let row=0;row<drawers;row++){
        const dh=(h-.19)/drawers,y=.12+dh*(row+.5);
        kit.box(p,'wide wooden drawer face',w-.105,dh-.015,.022,0,y,d/2-.026,mat);
        for(const sx of [-1,1])kit.box(p,'brass drawer pull',.085,.013,.018,sx*w*.23,y+.01,d/2-.009,brass);
      }
    }else{
      const cell=(w-.11)/drawers;
      for(let i=0;i<drawers;i++){
        const x=(i-(drawers-1)/2)*cell;
        kit.box(p,'buffet upper drawer',cell-.012,.14,.022,x,h-.137,d/2-.026,mat);
        kit.box(p,'buffet drawer pull',.07,.012,.018,x,h-.131,d/2-.009,brass);
        const ph=h-.37;
        kit.box(p,'buffet framed door',cell-.012,ph,.020,x,.12+ph/2,d/2-.027,mat);
        kit.box(p,'buffet inset panel',cell-.075,ph-.063,.010,x,.12+ph/2,d/2-.014,edge);
        kit.box(p,'buffet door pull',.014,.055,.018,x+cell*.31,.16+ph*.56,d/2-.009,brass);
      }
    }
    return p;
  }
  function bookshelf(def,{mat=wood,levels=4,books=true}={}){
    const {width:w,depth:d,height:h}=def,p=kit.item({category:'storage',symbol:'shelf',...def});
    kit.box(p,'bookcase back',w-.03,h-.025,.016,0,h/2,-d/2+.008,edge);
    for(const sx of [-1,1])kit.box(p,'bookcase side',.028,h,d,sx*(w/2-.014),h/2,0,mat);
    kit.box(p,'bookcase top',w,.035,d,0,h-.0175,0,mat);
    kit.box(p,'bookcase bottom plinth',w,.074,d,0,.037,0,mat);
    const gap=(h-.13)/levels;
    for(let k=0;k<levels;k++){
      const y=.08+gap*k;kit.box(p,'bookcase shelf',w-.048,.021,d-.022,0,y,0,mat);
      if(books&&k<Math.min(levels-1,3)){
        const n=Math.min(6,Math.floor((w-.16)/.11));
        for(let i=0;i<n;i++){
          const bw=.043+(i%3)*.009,bh=Math.min(gap-.045,.17+(i%3)*.025),bd=d*.58;
          const x=-w/2+.085+i*.07;
          kit.box(p,'plain unmarked book binding',bw,bh,bd,x,y+.011+bh/2,d*.08,cloth[(i+k)%cloth.length]);
          kit.box(p,'book page edge',bw-.009,.004,bd-.015,x,y+.011+bh-.006,d*.08+.003,paper);
        }
      }
    }
    return p;
  }
  function deskSegment(def,{pedestal=false}={}){
    const {width:w,depth:d,height:h}=def,p=kit.item({category:'furniture',symbol:'desk',...def});
    board(p,'wood desk worktop',w,d,.045,h-.045,wood,{radius:.025});
    kit.box(p,'desk rear modesty panel',w-.10,.36,.024,0,h-.245,-d/2+.045,edge);
    for(const sx of [-1,1])for(const sz of [-1,1])kit.box(p,'desk square leg',.045,h-.045,.045,sx*(w/2-.075),(h-.045)/2,sz*(d/2-.07),wood);
    if(pedestal){
      const x=w/2-.25;
      kit.box(p,'desk drawer pedestal',.37,h-.125,d-.095,x,(h-.125)/2+.06,-.015,wood);
      for(let row=0;row<3;row++){
        const dh=(h-.19)/3,y=.07+(row+.5)*dh;
        kit.box(p,'desk drawer front',.343,dh-.014,.022,x,y,d/2-.032,oak);
        kit.box(p,'desk drawer pull',.10,.012,.018,x,y+.015,d/2-.012,brass);
      }
    }
    return p;
  }
  function officeChair(def){
    const p=kit.item({category:'furniture',symbol:'chair',width:.59,depth:.59,height:.98,...def});
    kit.cylinder(p,'desk chair central column',.03,.037,.36,0,.25,0,chrome,12);
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*2/5,x=Math.sin(angle)*.23,z=Math.cos(angle)*.23;
      const spoke=kit.box(p,'desk chair base spoke',.035,.027,.25,x*.50,.095,z*.50,chrome);spoke.rotation.y=angle;
      kit.cylinder(p,'caster swivel stem',.012,.012,.035,x,.078,z,chrome,8);
      const wheel=kit.cylinder(p,'small chair caster',.035,.035,.036,x,.035,z,dark,10);wheel.rotation.z=Math.PI/2;
    }
    board(p,'padded desk chair seat',.46,.46,.065,.43,vinyl,{radius:.08});
    kit.box(p,'desk chair back support',.045,.37,.026,0,.65,-.225,chrome);
    const back=kit.mesh(p,'rounded desk chair back',new THREE.ExtrudeGeometry(roundedShape(.44,.34,.065),{depth:.048,bevelEnabled:false,curveSegments:4}),vinyl,0,.775,-.25);
    back.rotation.z=Math.PI;
    return p;
  }

  // Photograph-informed formal 1981/1987 dining suite. Preserve original
  // centers, facing directions and furniture IDs for navigation/collision.
  buildFormalDiningSet(THREE,kit);
  cabinet({id:'living-buffet',name:'Front-wall buffet',roomId:'living',x:-1.80,z:-2.14,width:1.85,depth:.44,height:.76,yaw:Math.PI,notes:'Buffet follows the front-wall position in the drawing.'});
  table({id:'living-coffee-table',name:'Living-room coffee table',roomId:'living',x:-1.50,z:-4.30,width:1.30,depth:.72,height:.44},{lowerShelf:true});

  // Compact kitchen tables are separate from the built-in cabinet/appliance
  // module. Chair positions preserve the route toward both utility doors.
  const breakfast=table({id:'kitchen-breakfast-table',sourcePhoto:'IMG_0102.jpeg',name:'Polished kitchen table with blue placemats and a brass flower vase',roomId:'kitchen',x:-5.85,z:-10.60,width:1.05,depth:.85,height:.75},{top:chestnut,legs:oak});
  breakfastDetails(THREE,kit,breakfast,board);
  chair({id:'breakfast-chair-north',name:'Kitchen chair',roomId:'kitchen',x:-5.85,z:-11.32,yaw:0},{mat:oak});
  chair({id:'breakfast-chair-south',name:'Kitchen chair',roomId:'kitchen',x:-5.85,z:-9.88,yaw:Math.PI},{mat:oak});
  // A small westward move keeps the turn to both rear entrances open after
  // the shared kitchen/TV-room divider moves. The table and stool keep size.
  const kidsTableShiftX=plan.kitchenFamilyLayout?.kidsTableShiftX??0;
  table({id:'kitchen-kids-table',name:'Small kitchen kids table',roomId:'kitchen',x:-5.00+kidsTableShiftX,z:-12.05,width:.80,depth:.48,height:.52},{top:lightWood,legs:oak});
  const stool=kit.item({id:'kitchen-child-stool',name:'Small kitchen stool',roomId:'kitchen',x:-5.00+kidsTableShiftX,z:-11.48,width:.33,depth:.33,height:.335,category:'furniture',symbol:'chair'});
  board(stool,'small stool seat',.33,.33,.035,.30,oak,{radius:.035});
  for(const sx of [-1,1])for(const sz of [-1,1])kit.box(stool,'small stool leg',.028,.30,.028,sx*.115,.15,sz*.115,oak);
  for(const sx of [-1,1])kit.box(stool,'stool side stretcher',.022,.022,.23,sx*.115,.125,0,oak);

  // The low photographed play table and rocking chair are built in childhood-bedroom.js.
  cabinet({id:'child-drawers',name:'Child’s drawer chest',roomId:'child',x:5.98,z:-4.45,width:1.40,depth:.46,height:.82,notes:'Drawer chest stays beneath the paired closets; shifted 0.72 m west to keep drawers approachable beside the east-wall bed.'},{drawers:3,mat:oak,drawerOnly:true});
  const redShelf=kit.material('Child shelf red lacquer',0x95322a,{roughness:.34});
  bookshelf({id:'child-shelf',name:'Child’s low shelf',roomId:'child',x:2.65,z:-2.92,width:1.35,depth:.30,height:1.08,yaw:Math.PI/2,eras:[1987],notes:'The later-childhood west shelf remains in 1987. The photographed changing dresser occupies this west-wall area in 1981.'},{mat:redShelf,levels:3});
  familyShelf(THREE,kit,assets,redShelf);

  // Two touching desk segments form the L without reserving the empty inside
  // of the L as a solid collision box. Closet access stays clear to the east.
  deskSegment({id:'office-desk-main',name:'Office desk main worktop',roomId:'office',x:4.75,z:-5.94,width:1.90,depth:.60,height:.75,yaw:Math.PI,notes:'L-shaped desk follows the southwest office corner of the sketch.'},{pedestal:true});
  deskSegment({id:'office-desk-return',name:'Office desk return',roomId:'office',x:4.075,z:-6.83,width:.55,depth:1.18,height:.75});
  officeChair({id:'office-chair',name:'Office swivel chair',roomId:'office',x:5.15,z:-6.96});
  bookshelf({id:'office-shelf',name:'Office north-wall shelf',roomId:'office',x:6.65,z:-8.57,width:1.70,depth:.32,height:1.66},{levels:4});
  // IMG_0027 resolves this same remembered storage piece as an oak lower
  // two-door cabinet with books above. Reuse its ID and the east wall rather
  // than crowding the room with an additional cabinet. The northward shift
  // gives the photo-scaled armchair space beside the sofa and clear of entry.
  {
    // IMG_0105 looks east. The deep two-door base stands to the left of
    // the striped chair. Books rest just behind its projecting oak lip.
    const cabinetWood=kit.material('Photographed family book cabinet warm oak wood',0xbf874f,{roughness:.51});
    const doorWood=kit.material('Photographed book cabinet flat oak veneer doors',0xca925a,{roughness:.47,wood:false});
    const cabinetEdge=kit.material('Photographed book cabinet darker oak edge wood',0xa06b3f,{roughness:.56});
    const pulls=kit.material('Book cupboard rounded brass knobs',0xe1b872,{roughness:.29,metalness:.42});
    if(typeof document!=='undefined'&&!doorWood.map){
      // Trace the nested V-shaped growth rings across both cupboard doors.
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=480;
      const ctx=canvas.getContext('2d');
      if(ctx){
        const pixels=ctx.createImageData(768,480);
        let seed=5706;
        for(let y=0;y<480;y++)for(let x=0;x<768;x++){
          const dx=(x%384)-185,dy=y+65;
          const bend=dx+7*Math.sin(.021*y+.009*x)+2*Math.sin(y*.056+x*.034);
          const phase=Math.hypot(bend,dy*.32)*.52+.8*Math.sin(.018*x+.04*y)+.12*Math.sin(x*.25+y*.057);
          const ring=Math.sin(phase);
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const n=5*ring-20*Math.max(0,ring)**10+4*Math.sin(.185*phase)+10*(seed/4294967296-.5);
          const k=(y*768+x)*4;
          pixels.data.set([192+n,135+n,82+.75*n,255],k);
        }
        ctx.putImageData(pixels,0,0);
        doorWood.map=new THREE.CanvasTexture(canvas);doorWood.map.colorSpace=THREE.SRGBColorSpace;
        doorWood.map.anisotropy=4;doorWood.color.setHex(0xffffff);
      }
    }
    const cabinet=kit.item({id:'family-bookshelf',name:'East-wall oak cupboard with recessed bookshelves',roomId:'family',x:.20,z:-9.944,width:1.02,depth:.40,height:2.23,yaw:-Math.PI/2,category:'storage',symbol:'shelf',sourcePhoto:'IMG_0105.jpeg',sourcePhotos:['IMG_0105.jpeg','IMG_0027.jpeg','IMG_0118.jpeg'],
      notes:'Flat paired oak doors with high brass knobs, a raised plinth and a thick ledge beneath the book row. IMG_0105 shows a matching set of slender volumes on the left. The home video adds three more rows of books, plates and ornaments above the first. Book titles and the exact dimensions are unknown. The east-wall footprint remains clear of the hall.'});
    const ledge=.772;
    kit.box(cabinet,'Cupboard shadow plinth',.934,.061,.335,0,.0305,-.022,inset);
    kit.box(cabinet,'Cupboard oak toe rail',.995,.054,.373,0,.078,-.008,cabinetWood);
    kit.box(cabinet,'Cupboard base molding',1.004,.015,.014,0,.062,.18,cabinetEdge);
    kit.box(cabinet,'Cupboard carcass',.996,.62,.341,0,.410,-.019,cabinetWood);
    kit.box(cabinet,'Cupboard door reveal',.949,.606,.01,0,.407,.154,inset);
    for(const side of [-1,1]){
      const face=kit.box(cabinet,'Book cabinet plain flat oak door',.466,.597,.020,side*.235,.407,.168,doorWood);
      const uv=face.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)/2+(side>0?.5:0));
      for(const y of [.210,.633])kit.box(cabinet,'Brass cupboard hinge',.009,.040,.009,side*.474,y,.17,pulls);
      const spindle=kit.cylinder(cabinet,'Cupboard knob backplate',.017,.017,.007,side*.070,.562,.180,cabinetEdge,24);
      spindle.rotation.x=Math.PI/2;
      kit.mesh(cabinet,'Cupboard round brass knob',new THREE.SphereGeometry(.014,20,12),pulls,side*.070,.562,.193);
    }
    board(cabinet,'Cupboard thick oak ledge',1.02,.40,.062,ledge-.062,cabinetWood,{radius:.007});
    // Align both bays. The record console is deeper than the cupboards
    // so the deck can slide out in front of a row of 12-inch LP jackets.
    const left=kit.item({id:'family-record-console',name:'East wall LP shelves with a projecting player tray',roomId:'family',
      x:.025,z:-10.814,width:.72,depth:.75,height:2.23,yaw:-Math.PI/2,category:'storage',symbol:'shelf',sourcePhoto:'IMG_0118.jpeg',
      notes:'Left bay beneath the books. The lower storage is obscured in the home video. The player sits forward of the record sleeves.'});
    const lp=new THREE.Group();lp.position.z=-.175;left.add(lp);
    kit.box(lp,'Record cabinet toe kick',.653,.080,.345,0,.04,-.019,inset);
    kit.box(lp,'Shadow inside record cabinet',.68,.64,.025,0,.395,-.177,inset);
    for(const x of [-.34,.34])kit.box(lp,'Record console side',.032,.64,.38,x,.395,0,cabinetWood);
    for(const y of [.078,.423])kit.box(lp,'Record console shelf',.682,.036,.378,0,y,0,cabinetWood);
    board(lp,'Turntable oak pullout',.72,.75,.062,ledge-.062,cabinetWood,{radius:.008,z:.175});
    buildStereo(THREE,kit,{trayX:-.14,trayZ:-10.814,trayTop:ledge});
    for(const [p,w] of [[lp,.716],[cabinet,1.01]]){
      kit.box(p,'Bookshelf recessed oak back',w-.012,1.422,.016,0,1.483,-.185,cabinetEdge);
      for(const side of [-1,1])kit.box(p,'Bookshelf upright',.021,1.422,.334,side*(w/2-.013),1.483,-.026,cabinetWood);
      for(const y of [1.134,1.49,1.846])board(p,'Oak shelf with rolled front edge',w-.044,.332,.026,y,cabinetWood,{radius:.005,z:-.026});
      board(p,'Bookcase upper oak cap',w,.36,.036,2.194,cabinetWood,{radius:.007,z:-.01});
    }
    const books=[0x503128,0x2e373a,0x77463b,0x564134,0xc2a47c,0x403d42,0x59605d].map((color,i)=>kit.material('Family room book cloth '+i,color,{roughness:.84,wood:false}));
    const gilt=kit.material('Worn gilt on cloth bindings',0xc29f64,{roughness:.58,metalness:.17});
    function volume(x,y,w,h,d,index,series=false,parent=cabinet){
      const center=x+w/2,z=.113+.008*Math.sin(x*120);
      kit.box(parent,series?'Matching slim volume':'Clothbound family book',w-.0016,h,d,center,y+h/2,z-d/2,books[index]);
      kit.box(parent,'Top page edges',w-.005,.002,d-.017,center,y+h-.003,z-d/2,paper);
      for(const v of series?[.11,.77,.82,.91]:[.12,.70,.75]){
        kit.box(parent,'Gilt spine rule',w*(series?.47:.72),.002,.0015,center,y+h*v,z+.001,gilt);
      }
      if(series)kit.box(parent,'Slim vertical gilt stamp',.0024,.085,.001,center,y+h*.55,z+.001,gilt);
      else for(let i=0;i<3;i++)kit.box(parent,'Stamped title line',w*(i===2?.32:.58),.0025,.001,center,y+h*.65-i*.007,z+.001,gilt);
      return x+w;
    }
    let x=-.445;
    for(let i=0;i<16;i++)x=volume(x,ledge,.0185,.331,.225,0,true);
    for(const [w,h,col] of [[34,340,4],[34,338,4],[65,335,3],[44,299,2],[43,304,2],[46,276,0],[30,262,4],[48,267,1],[48,264,6],[55,279,5],[22,268,4],[25,243,0],[28,218,3],[23,259,2],[19,297,5],[15,210,6]]){
      x=volume(x,ledge,w/1000,h/1000,.195+w/2000,col);
    }
    function row(p,x,end,y,seed,h=.22){
      for(let i=0;x<end-.016;i++){
        const n=seed+i*7+i*i,w=Math.min(end-x,.021+.005*(n%6));
        x=volume(x,y,w,h+.012*(n%7),.177+.007*(n%5),(seed+i*3+Math.floor(i/3))%books.length,false,p);
      }
    }
    row(cabinet,-.461,.078,1.16,10);
    row(cabinet,-.088,.46,1.516,20,.236);
    row(cabinet,-.46,.095,1.872,5,.209);
    row(lp,-.063,.024,1.16,14,.13);
    row(lp,.03,.321,1.16,7,.212);
    row(lp,-.32,.142,1.516,3,.227);
    row(lp,-.321,.166,1.872,12);
    for(let i=0;i<4;i++){
      const w=.23-.007*i,y=1.16+.036*i;
      kit.box(lp,'Stacked linen cover',w,.035,.18,-.195+i*.006,y+.0175,.023,books[5-i]);
      kit.box(lp,'Stacked page edge',w-.008,.026,.006,-.195+i*.006,y+.018,.112,paper);
    }
    for(const [y,n,h] of [[.096,39,.299],[.772,47,.31]]){
      for(let i=0;i<n;i++){
        const xx=-.303+i*.0128;
        const jacket=kit.box(lp,'LP jacket',.0118,h-.002*(i%4),.304,xx,y+h/2,-.018,books[(i*5+Math.floor(i/4))%7]);
        jacket.rotation.z=.003*(i%3);
        kit.box(lp,'Album spine type',.003,.10,.002,xx,y+.19,.135,paper);
      }
    }
    kit.box(lp,'Receiver dark case',.49,.137,.287,0,.512,.022,inset);
    kit.box(lp,'Brushed receiver front',.482,.13,.009,0,.512,.169,chrome);
    kit.box(lp,'Tuning dial',.338,.054,.006,-.053,.536,.177,dark);
    for(let i=0;i<30;i++)kit.box(lp,'Receiver scale',.002,i%5?.007:.016,.002,-.206+i*.0104,.534,.181,paper);
    for(const x of [-.20,-.15,-.10,.075,.166])kit.cylinder(lp,'Receiver knob',x>.1?.035:.014,x>.1?.035:.014,.022,x,x>.1?.510:.477,.185,chrome,16).rotation.x=Math.PI/2;
    const ivory=kit.material('Glazed white display plates',0xf5eedb,{roughness:.25}),jade=kit.material('Willow green plate decoration',0x35655b);
    for(const [x,y,r] of [[-.286,1.516,.109],[.279,1.872,.129]]){
      const plate=new THREE.Group();cabinet.add(plate);plate.position.set(x,y+r+.009,.024);plate.rotation.x=-.18;
      kit.cylinder(plate,'Display plate',r,r,.015,0,0,0,ivory,40).rotation.x=Math.PI/2;
      for(const frac of [.69,.88,.979])kit.mesh(plate,'Painted plate rings',new THREE.TorusGeometry(r*frac,.0026,5,36),frac>.9?gilt:jade,0,0,.009);
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4;
        const leaf=kit.mesh(plate,'Painted rosette',new THREE.SphereGeometry(.011,8,5),jade,Math.sin(a)*.032,Math.cos(a)*.032,.009);
        leaf.scale.set(.66,1.8,.20);leaf.rotation.z=-a;
      }
      for(const side of [-1,1])kit.box(cabinet,'Brass display easel',.009,.027,.066,x+side*.037,y+.0135,.041,pulls);
    }
    for(const [p,x,y] of [[lp,.234,1.516],[cabinet,.272,1.16],[lp,.238,1.872]]){
      const profile=[[.034,0],[.026,.015],[.044,.047],[.043,.072],[.019,.102],[.018,.124],[.024,.133],[.017,.134]];
      kit.mesh(p,'Little turned shelf ornament',new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),16),pulls,x,y,.045);
    }
  }

  return kit.finish();
}
