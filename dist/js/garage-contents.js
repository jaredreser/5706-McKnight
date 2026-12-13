/* Garage belongings from Jared's layout and home-movie stills. Compass
 * placements follow his recollection; dimensions and concealed construction
 * remain metre-scale interpretations of the supplied references. */
import {createFurnishingKit} from './furnishing-kit.js';
import {addGarageStorageDetails} from './garage-storage-details.js';
import {addGarageEagleRug} from './garage-eagle-rug.js';

export function buildGarageContents(THREE,site){
  const g=site.garage,gi=g.wallInset??.25;
  const left=g.x0+gi+.18,right=g.x1-gi-.18,back=g.z0+gi+.18,front=g.z1-gi-.18;
  const kit=createFurnishingKit(THREE,{floorY:g.wallY},'Remembered garage contents');
  const mat={
    wood:kit.material('Garage worn oak worktop',0x9a754b,{roughness:.90}),
    woodEdge:kit.material('Garage dark wood end grain',0x715035,{roughness:.90}),
    steel:kit.material('Garage satin tool steel',0x858b88,{roughness:.42,metalness:.70,wood:false}),
    dark:kit.material('Garage dark metal frames',0x3b4744,{roughness:.64,metalness:.28}),
    black:kit.material('Garage black tires and grips',0x202825,{roughness:.91}),
    red:kit.material('Garage red toolbox and saw enamel',0x9e3c2e,{roughness:.48,metalness:.16}),
    trikeBlue:kit.material('Remembered blue tricycle enamel',0x326fa2,{roughness:.48,metalness:.16}),
    blue:kit.material('Garage blue bicycle enamel',0x3d687c,{roughness:.46,metalness:.16}),
    green:kit.material('Garage green child bicycle enamel',0x66704a,{roughness:.48,metalness:.16}),
    cream:kit.material('Garage toy cream fittings',0xded5bc,{roughness:.72}),
    straw:kit.material('Garage broom straw',0xae935f,{roughness:1}),
    cloth:kit.material('Garage cotton mop strands',0xbcbcb0,{roughness:1}),
    peg:kit.material('Garage brown pegboard',0x897252,{roughness:.94}),
    light:kit.material('Garage small clear lamp lens',0xcdd7cf,{roughness:.25,metalness:.12}),
    paintLabel:kit.material('Garage paint can paper labels',0xe3dfcf,{roughness:.95,wood:false}),
    paintBand:kit.material('Garage paint can blue label bands',0x535d89,{roughness:.89,wood:false}),
    drawer:kit.material('Garage small parts drawer fronts',0xc1c6bc,{roughness:.64,wood:false}),
    level:kit.material('Garage spirit level dark green enamel',0x465746,{roughness:.63,wood:false}),
  };
  const items=[];
  function item(id,name,x,z,width,depth,height,yaw=0,notes='',eras){
    const o=kit.item({id,name,roomId:'garage',category:'garage',x,z,width,depth,height,yaw,notes,eras});items.push(o);return o;
  }
  function box(p,name,x,y,z,w,h,d,m){return kit.box(p,name,w,h,d,x,y,z,m);}
  function mesh(p,name,geometry,m,x=0,y=0,z=0){return kit.mesh(p,name,geometry,m,x,y,z);}
  function sphere(p,name,x,y,z,sx,sy,sz,m){const o=mesh(p,name,new THREE.SphereGeometry(1,10,7),m,x,y,z);o.scale.set(sx,sy,sz);return o;}
  function rod(p,name,a,b,r,m,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=mesh(p,name,new THREE.CylinderGeometry(r,r,delta.length(),segments),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function beam(p,name,a,b,w,d,m){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=box(p,name,0,0,0,w,delta.length(),d,m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function torus(p,name,x,y,z,r,tube,m,axis='x',arc=Math.PI*2){
    const o=mesh(p,name,new THREE.TorusGeometry(r,tube,5,32,arc),m,x,y,z);if(axis==='x')o.rotation.y=Math.PI/2;if(axis==='y')o.rotation.x=Math.PI/2;return o;
  }
  function curve(p,name,points,r,m){return mesh(p,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),18,r,5,false),m);}

  // Back-right workbench keeps its front edge and the central garage floor free.
  const bench=item('garage-workbench','Garage workbench',right-1.78,back+.49,2.95,.76,1.88,0,
    'Northeast workbench, with a thick timber top, open middle shelf, paint cans below and tool storage above. Guided by IMG_0233 through IMG_0235; dimensions are estimated.');
  box(bench,'thick oak workbench top',0,.885,0,2.92,.075,.72,mat.wood);
  box(bench,'workbench front edge',0,.855,.355,2.94,.105,.045,mat.woodEdge);
  for(const x of [-1.30,1.30])for(const z of [-.25,.25])box(bench,'workbench square leg',x,.416,z,.095,.83,.095,mat.woodEdge);
  box(bench,'workbench bottom paint shelf',0,.11,0,2.70,.045,.53,mat.wood);
  box(bench,'workbench open middle shelf',0,.46,0,2.70,.045,.53,mat.wood);
  box(bench,'workbench rear rail',0,.68,-.30,2.70,.12,.055,mat.woodEdge);
  box(bench,'workbench lower stretcher',0,.13,.25,2.70,.08,.055,mat.woodEdge);
  box(bench,'wall pegboard',0,1.38,-.365,2.68,.94,.024,mat.peg);
  const pegboardMounts=kit.item({id:'garage-pegboard-wall-mounts',name:'Workbench pegboard wall mounting battens',roomId:'garage',category:'detail',
    x:right-1.78,z:back+.063,width:2.30,depth:.104,height:.94,bottom:.91,collide:false,
    notes:'Two narrow timber stand-offs connect the photographed-style tool board to the rear wall. Concealed mounting construction is inferred.'});
  for(const x of [-1.12,1.12])box(pegboardMounts,'pegboard timber wall mounting batten',x,.47,0,.038,.94,.104,mat.woodEdge);
  for(let x=-1.20;x<=1.21;x+=.15)for(let y=1.02;y<=1.78;y+=.15){
    const hole=mesh(bench,'pegboard perforation',new THREE.CircleGeometry(.007,7),mat.dark,x,y,-.350);hole.castShadow=false;
  }
  // A compact vise, closed toolbox and a few small tools make the bench readable.
  box(bench,'bench vise base',1.02,.964,.15,.25,.08,.22,mat.dark);
  for(const z of [.16,.25])box(bench,'bench vise jaw',1.02,1.03,z,.23,.10,.035,mat.steel);
  rod(bench,'bench vise screw',[1.02,.97,.17],[1.02,.97,.34],.021,mat.steel);
  rod(bench,'bench vise handle',[.94,.97,.34],[1.10,.97,.34],.012,mat.steel);
  box(bench,'red toolbox body',-.70,1.035,-.04,.55,.23,.26,mat.red);
  box(bench,'toolbox lid',-.70,1.165,-.04,.57,.035,.28,mat.red);
  for(const x of [-.91,-.49])box(bench,'toolbox latch',x,1.08,.101,.025,.052,.012,mat.steel);
  rod(bench,'toolbox handle left',[-.78,1.184,-.04],[-.78,1.22,-.04],.009,mat.black);
  rod(bench,'toolbox handle right',[-.62,1.184,-.04],[-.62,1.22,-.04],.009,mat.black);
  rod(bench,'toolbox carrying handle',[-.78,1.22,-.04],[-.62,1.22,-.04],.012,mat.black);
  rod(bench,'hammer wood shaft',[-.25,.935,.12],[-.25,.935,-.15],.013,mat.woodEdge);
  box(bench,'hammer steel head',-.25,.94,-.16,.12,.047,.043,mat.steel);
  for(const [x,y]of [[-1.10,1.63],[-.79,1.58],[-.48,1.65],[.19,1.61]]){
    rod(bench,'pegboard hanging tool',[x,y,-.337],[x,y-.24,-.337],.013,mat.steel);
    torus(bench,'hanging spanner ring',x,y+.015,-.337,.029,.007,mat.steel,'z');
    box(bench,'pegboard short peg',x,y+.06,-.322,.014,.014,.065,mat.dark);
  }
  // Photographed rows of pale drawers, a vertical level and hanging drivers.
  for(const [cx,cy] of [[.83,1.65],[.83,1.31]]){
    box(bench,'small parts organizer dark case',cx,cy,-.294,.49,.265,.10,mat.dark);
    for(let row=0;row<4;row++)for(let col=0;col<3;col++){
      const x=cx+(col-1)*.15,y=cy+(1.5-row)*.06;
      box(bench,'small parts pale drawer',x,y,-.235,.137,.047,.025,mat.drawer);
      box(bench,'small parts drawer pull',x,y-.011,-.218,.055,.008,.012,mat.dark);
    }
  }
  box(bench,'vertical spirit level',-.10,1.48,-.307,.065,.65,.065,mat.level);
  for(const y of [1.27,1.48,1.69]){
    box(bench,'spirit level pale vial surround',-.10,y,-.270,.055,.060,.012,mat.cream);
    box(bench,'spirit level bubble window',-.10,y,-.262,.032,.020,.007,mat.dark);
  }
  box(bench,'screwdriver hanging rail',-.51,1.255,-.290,.55,.035,.064,mat.wood);
  for(let i=0;i<6;i++){
    const x=-.74+i*.088;
    rod(bench,'hanging screwdriver steel shaft',[x,1.10,-.25],[x,1.30,-.25],.0055,mat.steel,7);
    rod(bench,'hanging screwdriver handle',[x,1.30,-.25],[x,1.39,-.25],.015,i%2?mat.red:mat.dark,8);
  }
  // Two open levels beneath the top, as in the home-movie close views.
  box(bench,'middle shelf dark toolbox',-.58,.585,.01,.64,.205,.34,mat.dark);
  box(bench,'middle shelf toolbox lid',-.58,.693,.01,.66,.026,.36,mat.black);
  rod(bench,'middle shelf toolbox handle',[-.68,.735,.01],[-.48,.735,.01],.012,mat.steel);
  for(const x of [-.68,-.48])rod(bench,'middle shelf toolbox handle supports',[x,.706,.01],[x,.735,.01],.009,mat.steel);
  for(const x of [-.79,-.37])box(bench,'middle shelf toolbox clasp',x,.635,.187,.032,.044,.015,mat.steel);
  box(bench,'middle shelf storage box',.54,.59,-.015,.80,.215,.34,mat.dark);
  box(bench,'middle shelf storage box lid',.54,.705,-.015,.82,.023,.36,mat.steel);
  kit.cylinder(bench,'middle shelf pale canister',.103,.103,.24,-1.08,.604,.02,mat.cream,16);
  kit.cylinder(bench,'middle shelf canister lid',.108,.108,.015,-1.08,.731,.02,mat.steel,16);
  for(let i=0;i<6;i++){
    const x=-1.10+i*.44,r=i===4?.115:.155,h=i===4?.205:.25,bottom=.134;
    kit.cylinder(bench,'paint can metal body',r,r,h,x,bottom+h/2,.025,i===4?mat.dark:mat.steel,20);
    kit.cylinder(bench,'paint can paper label',r+.0015,r+.0015,h*.62,x,bottom+h*.49,.025,mat.paintLabel,20);
    for(const y of [bottom+h*.26,bottom+h*.71])kit.cylinder(bench,'paint can blue label stripe',r+.0025,r+.0025,.023,x,y,.025,mat.paintBand,20);
    kit.cylinder(bench,'paint can fitted lid',r+.007,r+.007,.012,x,bottom+h+.006,.025,mat.steel,20);
    if(i!==4)curve(bench,'paint can wire carrying handle',[[x-r,.27,.025],[x-r,.392,.038],[x,.417,.044],[x+r,.392,.038],[x+r,.27,.025]],.0045,mat.steel);
  }

  // The sketch's separate saw is represented by a compact period table saw.
  const saw=item('garage-saw','Garage saw',left+2.51,back+.56,.78,.79,1.03,0,
    'Saw at the back wall beside the workbench. Table-saw form is inferred from the sketch.');
  for(const x of [-.27,.27])for(const z of [-.25,.25])beam(saw,'table saw splayed steel leg',[x*.85,.76,z*.85],[x,0,z],.034,.034,mat.dark);
  box(saw,'table saw cabinet',0,.61,0,.44,.34,.46,mat.red);
  box(saw,'table saw steel table',0,.82,0,.74,.045,.72,mat.steel);
  box(saw,'table saw throat insert',0,.845,0,.11,.007,.47,mat.dark);
  box(saw,'table saw fence',.215,.89,0,.035,.085,.75,mat.steel);
  const bladeShape=new THREE.Shape();
  for(let i=0;i<64;i++){const a=i*Math.PI/32,r=i%2?.143:.164,x=Math.cos(a)*r,y=Math.sin(a)*r;i?bladeShape.lineTo(x,y):bladeShape.moveTo(x,y);}bladeShape.closePath();
  const blade=mesh(saw,'static toothed circular saw blade',new THREE.ExtrudeGeometry(bladeShape,{depth:.006,bevelEnabled:false}),mat.steel,0,.779,.025);blade.rotation.y=Math.PI/2;
  box(saw,'table saw front switch',-.12,.64,.238,.07,.10,.028,mat.dark);
  box(saw,'table saw red switch cap',-.12,.65,.255,.035,.033,.014,mat.red);
  torus(saw,'table saw adjustment handwheel',.10,.56,.283,.070,.011,mat.black,'z');
  rod(saw,'table saw handwheel spokes',[.035,.56,.283],[.165,.56,.283],.008,mat.steel);
  rod(saw,'table saw handwheel screw',[.10,.56,.21],[.10,.56,.284],.012,mat.steel);
  box(saw,'table saw motor housing',0,.42,-.19,.26,.22,.25,mat.dark);

  function bicycle(id,name,x,z,scale,paint,eras){
    const p=item(id,name,x,z,.66*scale,1.89*scale,1.15*scale,0,
      'Bicycle stored lengthwise against the garage east wall. Style and color are interpreted. The small green bicycle is absent in 1981 at Jared’s request.',eras);
    const model=new THREE.Group();model.scale.setScalar(scale);p.add(model);
    const radius=.334,rear=[0,radius,.57],frontWheel=[0,radius,-.57];
    for(const w of [rear,frontWheel]){
      torus(model,'bicycle tire',0,w[1],w[2],radius-.025,.025,mat.black);
      torus(model,'bicycle metal rim',0,w[1],w[2],radius-.052,.013,mat.steel);
      rod(model,'bicycle wheel hub',[-.065,w[1],w[2]],[.065,w[1],w[2]],.024,mat.steel);
      for(let k=0;k<16;k++){
        const a=k*Math.PI/8,side=k%2?-.035:.035;
        rod(model,'bicycle wheel spoke',[side,w[1],w[2]],[0,w[1]+Math.cos(a)*(radius-.054),w[2]+Math.sin(a)*(radius-.054)],.0028,mat.steel,6);
      }
      torus(model,'bicycle curved fender',0,w[1],w[2],radius+.035,.016,mat.steel,'x',Math.PI);
      rod(model,'bicycle fender stay',[.025,w[1],w[2]],[.025,w[1]+.14,w[2]+.32],.006,mat.steel,7);
    }
    const bottom=[0,.335,.10],seat=[0,.86,.19],head=[0,.88,-.44];
    for(const [a,b]of [[rear,bottom],[rear,seat],[bottom,seat],[seat,head],[head,bottom]])rod(model,'bicycle painted diamond frame',a,b,.021,paint,12);
    rod(model,'bicycle steering head',[0,.80,-.46],[0,.94,-.42],.025,paint,12);
    for(const s of [-1,1]){
      rod(model,'bicycle fork',[s*.045,.80,-.46],[s*.045,radius,-.57],.014,paint,10);
      rod(model,'bicycle rear dropout',[s*.05,radius,.57],[s*.05,.80,.19],.011,paint,9);
    }
    rod(model,'bicycle chrome saddle post',[0,.79,.19],[0,.99,.19],.016,mat.steel);
    sphere(model,'bicycle saddle',0,1.007,.19,.113,.032,.160,mat.black);
    rod(model,'bicycle handlebar stem',[0,.87,-.43],[0,1.04,-.45],.017,mat.steel);
    curve(model,'bicycle swept handlebars',[[-.29,1.04,-.33],[-.24,1.055,-.46],[0,1.055,-.49],[.24,1.055,-.46],[.29,1.04,-.33]],.013,mat.steel);
    for(const s of [-1,1]){
      rod(model,'bicycle black handle grip',[s*.29,1.04,-.33],[s*.27,1.045,-.41],.020,mat.black);
      rod(model,'bicycle brake lever',[s*.255,1.03,-.42],[s*.22,1.015,-.35],.008,mat.steel,8);
    }
    curve(model,'bicycle brake cable',[[.21,1.035,-.43],[.09,.91,-.64],[.02,.70,-.59]],.003,mat.dark);
    torus(model,'bicycle crank chainwheel',.047,.335,.10,.086,.009,mat.steel,'x');
    curve(model,'bicycle chain upper',[[.057,.414,.10],[.057,.391,.36],[.057,.364,.57]],.005,mat.dark);
    curve(model,'bicycle chain lower',[[.057,.254,.10],[.057,.290,.36],[.057,.307,.57]],.005,mat.dark);
    for(const s of [-1,1]){
      rod(model,'bicycle pedal crank',[s*.054,.335,.10],[s*.079,.335+s*.075,.10+s*.073],.010,mat.steel);
      box(model,'bicycle pedal',s*.14,.335+s*.075,.10+s*.073,.15,.026,.075,mat.black);
    }
    box(model,'bicycle rear rack',0,.744,.57,.26,.023,.45,mat.steel);
    for(const s of [-1,1])rod(model,'bicycle rear rack stay',[s*.05,.334,.57],[s*.10,.744,.74],.007,mat.steel);
    box(model,'bicycle rear red reflector',0,.75,.802,.075,.038,.020,mat.red);
    const lamp=mesh(model,'bicycle front lamp lens',new THREE.CircleGeometry(.030,16),mat.light,0,.795,-.527);lamp.rotation.y=Math.PI;
    rod(model,'bicycle kickstand',[-.07,.34,.10],[-.25,.012,.28],.012,mat.dark);
    return p;
  }
  bicycle('garage-adult-bicycle','Blue bicycle',right-.34,back+2.09,1,mat.blue);
  bicycle('garage-child-bicycle','Small green bicycle',right-.62,back+4.12,.82,mat.green,[1987]);

  // A low three-wheeled toy stands at the opposite rear corner.
  const trike=item('garage-tricycle','Blue tricycle',left+.68,back+.68,.79,1.14,.82,Math.PI,
    'Rear-west corner beside the tricycle label. Jared confirmed the blue finish; wheel proportions and cream fittings remain interpreted.');
  function trikeWheel(x,y,z,r){
    torus(trike,'tricycle tire',x,y,z,r-.022,.022,mat.black);
    torus(trike,'tricycle bright rim',x,y,z,r-.046,.013,mat.steel);
    rod(trike,'tricycle axle',[x-.043,y,z],[x+.043,y,z],.020,mat.steel);
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5;rod(trike,'tricycle wheel spoke',[x,y,z],[x,y+Math.cos(a)*(r-.05),z+Math.sin(a)*(r-.05)],.006,mat.steel,6);
    }
  }
  trikeWheel(0,.242,-.32,.242);for(const s of [-1,1])trikeWheel(s*.29,.146,.39,.146);
  rod(trike,'tricycle rear axle',[-.30,.146,.39],[.30,.146,.39],.026,mat.steel);
  curve(trike,'tricycle curved blue frame',[[0,.17,.39],[0,.33,.27],[0,.40,.04],[0,.46,-.18],[0,.58,-.24]],.036,mat.trikeBlue);
  for(const s of [-1,1])rod(trike,'tricycle blue front fork',[s*.052,.53,-.25],[s*.052,.242,-.32],.020,mat.trikeBlue);
  rod(trike,'tricycle seat pedestal',[0,.35,.18],[0,.49,.18],.025,mat.steel);
  sphere(trike,'tricycle cream saddle',0,.51,.17,.137,.036,.14,mat.cream);
  rod(trike,'tricycle handlebar stem',[0,.52,-.24],[0,.73,-.20],.021,mat.steel);
  curve(trike,'tricycle chrome handlebars',[[-.24,.74,-.12],[-.23,.76,-.23],[0,.76,-.26],[.23,.76,-.23],[.24,.74,-.12]],.016,mat.steel);
  for(const s of [-1,1])rod(trike,'tricycle cream handgrip',[s*.24,.74,-.12],[s*.235,.75,-.20],.022,mat.cream);
  for(const s of [-1,1]){
    rod(trike,'tricycle front pedal crank',[s*.05,.242,-.32],[s*.09,.242+s*.065,-.32],.011,mat.steel);
    box(trike,'tricycle black pedal',s*.137,.242+s*.065,-.32,.10,.025,.057,mat.black);
  }
  box(trike,'tricycle blue rear standing plate',0,.215,.34,.53,.025,.20,mat.trikeBlue);
  for(let k=-3;k<=3;k++)box(trike,'tricycle tread plate rib',k*.067,.231,.34,.012,.008,.17,mat.cream);

  // Southeast tools begin the east-wall sequence, north of the side doorway.
  const tools=item('garage-yard-tools','Broom, rake and mop',right-.139,front-1.85,.29,.94,1.80,0,
    'Southeast end of the east-wall storage sequence in IMG_0231, clear of the side door. The child bicycle is slightly inboard so it does not intersect the tool rack.');
  box(tools,'garden tool wall rack',.10,1.43,0,.045,.12,.85,mat.woodEdge);
  for(const z of [-.29,0,.29]){
    rod(tools,'wall rack retaining hook',[.055,1.45,z],[-.035,1.45,z],.010,mat.steel);
    rod(tools,'tool ash handle',[0,.19,z],[.035,1.72,z],.017,mat.wood);
  }
  box(tools,'broom straw shoulder',-.015,.20,-.29,.12,.09,.22,mat.straw);
  for(let k=-5;k<=5;k++)beam(tools,'broom individual straw bundle',[-.015,.21,-.29+k*.017],[-.045,.015,-.29+k*.023],.020,.017,mat.straw);
  rod(tools,'rake steel socket',[.002,.20,0],[.002,.31,0],.024,mat.steel);
  rod(tools,'rake horizontal head',[-.012,.16,-.19],[-.012,.16,.19],.014,mat.steel);
  for(let k=-5;k<=5;k++)rod(tools,'rake curved tine',[0,.16,k*.034],[-.08,.025,k*.034],.007,mat.dark,7);
  box(tools,'mop head clamp',-.005,.15,.29,.12,.052,.16,mat.steel);
  for(let k=0;k<14;k++){
    const a=k*Math.PI/7,x=Math.cos(a)*.038,z=.29+Math.sin(a)*.060;
    curve(tools,'cotton mop strand',[[x,.14,z],[x-.01,.07,z],[x-.045,.014,z+Math.sin(a)*.04]],.009,mat.cloth);
  }

  const bounds={left,right,back,front};
  const photoStorage=addGarageStorageDetails(THREE,kit,site,bounds);
  const eagleRug=addGarageEagleRug(THREE,kit,site,bounds);
  const result=kit.finish();
  result.group.userData.photoGarage={storage:photoStorage,rug:eagleRug,sourcePhotos:Array.from({length:10},(_,i)=>`IMG_${String(231+i).padStart(4,'0')}.jpeg`)};
  result.group.userData.note='Garage layout follows Jared’s compass directions and home-movie references: southeast tools, two hanging chairs, northeast workbench and paint cans, adjacent saw, ceiling-hung timber storage and eagle rug. The unpictured ladder is provisionally on the west wall. Dimensions and concealed details are interpreted.';
  return {...result,notes:[
    'The photo-informed workbench, hanging chairs, wooden ceiling storage, eagle rug and horizontal aluminum ladder appear in both years; vehicles remain outside.',
    'The saw, blue tricycle and bicycles retain their established models. The smaller green bicycle remains exclusive to 1987.',
    'The storage platform clears the moving garage doors. Both front bays, the central walking aisle and the southeast pedestrian doorway stay accessible.'
  ]};
}
