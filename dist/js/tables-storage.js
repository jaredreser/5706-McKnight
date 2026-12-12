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
    const cabinetWood=kit.material('Photographed family book cabinet warm oak wood',0xaf793f,{roughness:.51});
    const doorWood=kit.material('Photographed book cabinet flat oak veneer doors',0xbb854e,{roughness:.50});
    const cabinetEdge=kit.material('Photographed book cabinet darker oak edge wood',0x936032,{roughness:.56});
    const cabinet=kit.item({id:'family-bookshelf',name:'Photographed oak book cabinet with two lower doors',roomId:'family',x:.20,z:-10.05,width:1.02,depth:.40,height:1.57,yaw:-Math.PI/2,category:'storage',symbol:'shelf',sourcePhoto:'IMG_0027.jpeg',
      notes:'Replaces the earlier generic open bookcase at the same east wall with the photographed warm oak two-door base and books above. Estimated 1.02×0.40×1.57 m envelope; lower top 0.93 m. Moved north from (0.25,-9.25) to (0.20,-10.05) to retain a clear central route around the right armchair. Exact upper extent, dimensions and hidden construction are inferred.'});
    for(const side of [-1,1])for(const front of [-1,1])kit.box(cabinet,'Book cabinet short square oak foot',.070,.105,.070,side*.438,.0525,front*.145,cabinetEdge);
    kit.box(cabinet,'Book cabinet lower enclosed case',.982,.790,.364,0,.500,-.012,cabinetWood);
    kit.box(cabinet,'Book cabinet dark narrow door reveal',.941,.716,.008,0,.511,.174,inset);
    for(const side of [-1,1]){
      const x=side*.239;
      kit.box(cabinet,'Book cabinet plain flat oak door',.466,.699,.017,x,.512,.181,doorWood);
      kit.box(cabinet,'Book cabinet fine door edge stile',.012,.697,.006,x+side*.224,.512,.192,cabinetWood);
      const knob=kit.cylinder(cabinet,'Book cabinet small round brass door knob',.010,.010,.010,side*.065,.711,.195,brass,14);knob.rotation.x=Math.PI/2;
      for(const y of [.285,.740])kit.box(cabinet,'Book cabinet small brass door hinge',.010,.032,.004,side*.478,y,.184,brass);
    }
    board(cabinet,'Book cabinet wide lower top ledge',1.02,.40,.041,.889,cabinetWood,{radius:.010});
    kit.box(cabinet,'Book cabinet lower horizontal oak trim',1.008,.052,.026,0,.112,.171,cabinetEdge);
    kit.box(cabinet,'Book cabinet narrow front plinth moulding',1.012,.014,.024,0,.145,.178,cabinetWood);
    // A restrained scalloped apron echoes the visible foot-level outline.
    const apron=new THREE.Shape();apron.moveTo(-.484,0);apron.lineTo(.484,0);apron.lineTo(.484,-.046);apron.lineTo(.315,-.046);apron.quadraticCurveTo(.280,-.008,.245,-.046);apron.lineTo(-.245,-.046);apron.quadraticCurveTo(-.280,-.008,-.315,-.046);apron.lineTo(-.484,-.046);apron.closePath();
    kit.mesh(cabinet,'Book cabinet modest shaped lower apron',new THREE.ExtrudeGeometry(apron,{depth:.018,bevelEnabled:false,curveSegments:6}),cabinetEdge,0,.091,.151);
    kit.box(cabinet,'Bookcase upper oak back',.980,.617,.016,0,1.247,-.184,cabinetEdge);
    for(const side of [-1,1])kit.box(cabinet,'Bookcase upper oak side',.026,.640,.360,side*.484,1.250,-.009,cabinetWood);
    board(cabinet,'Bookcase upper oak cap',1.02,.40,.035,1.535,cabinetWood,{radius:.008});
    const bookColors=[0x4a3329,0x343b3a,0x775849,0x5b392c,0x9c7e54,0x433e3c,0x596062];
    const bookMaterials=bookColors.map((color,index)=>kit.material(`Photographed family cabinet dark cloth book ${index+1}`,color,{roughness:.94,wood:false}));
    const bookWidths=[.055,.058,.041,.070,.050,.064,.046,.052,.066,.044,.059,.049,.055,.047];
    let bookX=-.421;
    for(let index=0;index<bookWidths.length;index++){
      const width=bookWidths[index],height=.275+(index%5)*.032,depth=.217+(index%3)*.012,x=bookX+width/2;
      kit.box(cabinet,'Photographed cabinet upright cloth book',width,height,depth,x,.934+height/2,.015,bookMaterials[index%bookMaterials.length]);
      kit.box(cabinet,'Photographed cabinet book cream top page edge',width-.009,.003,depth-.014,x,.934+height-.004,.016,paper);
      for(const y of [.934+height*.14,.934+height*.86])kit.box(cabinet,'Photographed book restrained spine band',width-.014,.005,.002,x,y,.016+depth/2,lightWood);
      bookX+=width+.006;
    }
  }

  return kit.finish();
}
