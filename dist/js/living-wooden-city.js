/* Jared's later-childhood wooden railway city, dated 1986 in his reference.
 * Its scene visibility follows the game's existing 1987 childhood snapshot.
 * Everything rests on the existing living-room coffee table, not a new table.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildLivingWoodenCity(THREE,plan,{support}={}){
  const table={id:'living-coffee-table',x:-1.50,z:-4.30,width:1.30,depth:.72,height:.44,bottom:0,yaw:0,...support};
  const tableTop=table.geometryBounds?.max?.[1]!==undefined?table.geometryBounds.max[1]-plan.floorY:table.bottom+table.height;
  const width=Math.min(1.22,table.width-.08),depth=Math.min(.64,table.depth-.08);
  const kit=createFurnishingKit(THREE,plan,'Wooden railway city on the living-room table');
  const city=kit.item({id:'living-wooden-city',name:'Wooden block city and railway',roomId:'living',
    x:table.x,z:table.z,yaw:table.yaw,width,depth,height:.27,bottom:tableTop,eras:[1987],collide:false,
    category:'toy',symbol:'toy',supportId:table.id,referenceYear:1986,
    sourcePhotos:['IMG_0275(1).jpeg','IMG_0276(1).jpeg','IMG_0277(2).jpeg','IMG_0280(1).jpeg'],
    referenceImage:'A884C2A8-C193-4918-AA99-A08CF42C6671(1).webp',
    notes:'Jared dates this elaborate tabletop city to 1986. The photographed towers, cream wooden buildings, colored roofs, wooden tracks and raised bridge are reconstructed as individual three-dimensional toys. The clearer supplied reconstruction guides the complete layout. It uses the existing later-childhood era labeled 1987.'});
  // A normalized 1.22 by .64 m board scales down with a smaller support.
  const town=new THREE.Group();town.name='Board and individual wooden city pieces';
  town.scale.set(width/1.22,1,depth/.64);city.add(town);
  const wood=kit.material('Railway city warm honey wooden base',0xb9864b,{roughness:.77,wood:true});
  const railWood=kit.material('Railway city pale grooved wooden track',0xd6b77b,{roughness:.78,wood:true});
  const railEdge=kit.material('Railway city darker joinery and grooves',0x8d683a,{roughness:.86,wood:false});
  const cream=kit.material('Railway city cream wood block walls',0xe5d5a4,{roughness:.84,wood:true});
  const red=kit.material('Railway city brick-red painted roofs',0xb8472d,{roughness:.83,wood:false});
  const green=kit.material('Railway city forest-green painted roofs',0x477b35,{roughness:.85,wood:false});
  const orange=kit.material('Railway city warm orange roofs',0xcd7430,{roughness:.84,wood:false});
  const yellow=kit.material('Railway city golden toy paint',0xe7b534,{roughness:.74,wood:false});
  const blue=kit.material('Railway city blue toy paint',0x3c8797,{roughness:.78,wood:false});
  const dark=kit.material('Railway city dark wheels and window recesses',0x293d2a,{roughness:.90,wood:false});
  const road=kit.material('Railway city painted gray roads',0x92968a,{roughness:1,wood:false});
  const roadLine=kit.material('Railway city thin cream road markings',0xd9cfa4,{roughness:1,wood:false});
  const grass=kit.material('Railway city worn green board paint',0x98a657,{roughness:1,wood:false});
  const faded=kit.material('Railway city worn ochre grass patches',0xb8aa62,{roughness:1,wood:false});
  const leaf=kit.material('Railway city painted wooden tree foliage',0x4e822c,{roughness:.90,wood:false});
  const baseTop=.018,groundY=baseTop+.0005,trackThickness=.010,trackHalf=.016;
  let buildingCount=0;

  function group(parent,name,x=0,y=0,z=0,yaw=0){
    const g=new THREE.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;
  }
  function roundedRect(w,d,r){
    const s=new THREE.Shape(),a=w/2,b=d/2;
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);
    s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s;
  }
  const board=new THREE.ExtrudeGeometry(roundedRect(1.22,.64,.035),{depth:baseTop,bevelEnabled:false,curveSegments:8});
  board.rotateX(-Math.PI/2);kit.mesh(town,'Rounded natural-wood play board',board,wood);
  const painted=new THREE.ShapeGeometry(roundedRect(1.145,.555,.060),12);painted.rotateX(-Math.PI/2);
  kit.mesh(town,'Muted green painted town surface',painted,grass,0,groundY,0);
  for(let i=0;i<15;i++){
    const disk=new THREE.CircleGeometry(.020+(i%4)*.006,9);disk.rotateX(-Math.PI/2);
    const patch=kit.mesh(town,'Worn warm patches in painted playboard',disk,faded,Math.sin(i*4.73)*.47,groundY+.0002,Math.cos(i*2.91)*.225);
    patch.scale.z=.45+(i%3)*.23;
  }

  function curvePoints(points,steps=48){
    return new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal').getPoints(steps);
  }
  function ribbon(points,w,y,mat,label,offset=0){
    const vertices=[],indices=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const d=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/d,nz=(b.x-a.x)/d;
      for(const side of [-1,1])vertices.push(p.x+nx*(offset+side*w/2),typeof y==='function'?y(p):y,p.z+nz*(offset+side*w/2));
      if(i){const a=2*(i-1),b=2*i;indices.push(a,b+1,b,a,a+1,b+1);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
    return kit.mesh(town,label,g,mat);
  }
  const mainRoad=curvePoints([[-.040,.312],[-.060,.200],[-.105,.115],[-.140,.030],[-.140,-.075],[-.140,-.312]],70);
  const stationRoad=curvePoints([[-.105,.105],[.015,.040],[.145,-.018],[.200,-.023],[.285,.040]],45);
  for(const [i,path]of [mainRoad,stationRoad].entries()){
    ribbon(path,i?.030:.043,groundY+.0005,road,'Painted winding road '+i);
    for(let j=2;j<path.length-2;j+=5)ribbon(path.slice(j,j+3),.0014,groundY+.0009,roadLine,'Small dashed center line');
  }

  function loop(cx,cz,hw,hd,r){
    const points=[];
    function append(x,z){
      const last=points.at(-1);if(!last){points.push(new THREE.Vector3(x,0,z));return;}
      const n=Math.ceil(Math.hypot(x-last.x,z-last.z)/.012);
      for(let i=1;i<=n;i++)points.push(new THREE.Vector3(last.x+(x-last.x)*i/n,0,last.z+(z-last.z)*i/n));
    }
    for(const [x,z,start]of [[cx+hw-r,cz+hd-r,0],[cx-hw+r,cz+hd-r,Math.PI/2],[cx-hw+r,cz-hd+r,Math.PI],[cx+hw-r,cz-hd+r,3*Math.PI/2]]){
      for(let i=0;i<=16;i++){const a=start+i*Math.PI/32;append(x+r*Math.cos(a),z+r*Math.sin(a));}
    }
    append(points[0].x,points[0].z);return points;
  }
  function raised(x,center,flat,ramp,height){
    const d=Math.abs(x-center);if(d<=flat)return height;if(d>=flat+ramp)return 0;
    const t=(d-flat)/ramp;return height*(1-t*t*(3-2*t));
  }
  const outerRise=p=>p.z>.23?raised(p.x,-.055,.055,.110,.068):0;
  const innerRise=p=>p.z<-.115?raised(p.x,-.140,.060,.085,.067):0;
  function railway(points,rise,label){
    // Recessed channel floors, shoulders and sidewalls are real geometry.
    const section=[[-trackHalf,0],[-trackHalf,trackThickness],[-.009,trackThickness],[-.009,trackThickness-.002],[-.006,trackThickness-.002],[-.006,trackThickness],[.006,trackThickness],[.006,trackThickness-.002],[.009,trackThickness-.002],[.009,trackThickness],[trackHalf,trackThickness],[trackHalf,0]];
    const vertices=[],indices=[],uv=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],d=Math.hypot(b.x-a.x,b.z-a.z)||1;
      const nx=-(b.z-a.z)/d,nz=(b.x-a.x)/d;
      for(const [u,h]of section){vertices.push(p.x+nx*u,groundY+.001+rise(p)+h,p.z+nz*u);uv.push(i*.08,u*12);}
      if(i)for(let j=0;j<section.length;j++){
        const k=(j+1)%section.length,a=(i-1)*section.length+j,b=i*section.length+j,c=(i-1)*section.length+k,d=i*section.length+k;
        indices.push(a,c,d,a,d,b);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    kit.mesh(town,label+' grooved wooden rail pieces',g,railWood);
    for(const side of [-1,1])ribbon(points,.0024,p=>groundY+.001+rise(p)+trackThickness-.0018,railEdge,label+' recessed channel',side*.0075);
    for(let i=7;i<points.length-1;i+=13){
      const p=points[i],a=points[i-1],b=points[i+1],seam=kit.box(town,label+' fitted rail joint',.031,.0005,.0007,p.x,groundY+.001+rise(p)+trackThickness+.0003,p.z,railEdge);
      seam.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
      kit.cylinder(town,label+' round joining peg',.0021,.0021,.0007,p.x,groundY+.001+rise(p)+trackThickness+.0005,p.z,railEdge,8);
    }
  }
  const outer=loop(0,0,.54,.25,.12),inner=loop(-.14,-.015,.28,.115,.085);
  railway(outer,outerRise,'Outer railway loop');railway(inner,innerRise,'Inner railway loop');
  const westJoin=curvePoints([[-.54,-.060],[-.525,-.107],[-.480,-.135],[-.430,-.148],[-.395104,-.105104]],32);
  const eastJoin=curvePoints([[.54,-.025],[.515,-.060],[.400,-.070],[.260,-.070],[.170,-.055],[.140,-.015]],36);
  const freight=curvePoints([[-.300,.250],[-.355,.232],[-.397,.194],[-.400,.145]],22);
  railway(westJoin,()=>0,'Western connecting turnout');railway(eastJoin,()=>0,'Eastern connecting turnout');railway(freight,()=>0,'Freight shed siding');

  function rod(parent,label,a,b,r,mat){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),v=end.clone().sub(start);
    const o=kit.cylinder(parent,label,r,r,v.length(),...start.add(end).multiplyScalar(.5).toArray(),mat,6);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;
  }
  function bridge(center,z,rise,label,truss=false){
    const top=groundY+.001+rise({x:center,z});
    for(const side of [-1,1]){
      const px=center+side*.078,h=rise({x:px,z});
      kit.box(town,label+' wooden support pier',.021,h+.001,.045,px,groundY+(h+.001)/2,z,wood);
    }
    if(!truss)for(const railSide of [-1,1])kit.box(town,label+' low bridge side beam',.146,.009,.006,center,top+.010,z+railSide*.020,wood);
    if(truss)for(const side of [-1,1]){
      const zz=z+side*.021;
      rod(town,label+' truss top chord',[center-.067,top+.038,zz],[center+.067,top+.038,zz],.0035,wood);
      for(let i=0;i<3;i++){
        const a=center-.067+i*.0447,b=a+.0447;
        rod(town,label+' triangle brace',[a,top+.009,zz],[a+.0223,top+.038,zz],.003,wood);
        rod(town,label+' triangle brace',[a+.0223,top+.038,zz],[b,top+.009,zz],.003,wood);
      }
    }
  }
  bridge(-.055,.25,outerRise,'Front road overpass');bridge(-.140,-.13,innerRise,'Rear wooden truss bridge',true);

  function arch(parent,label,x,y,z,w,h,mat,yaw=0){
    const s=new THREE.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.closePath();
    const m=kit.mesh(parent,label,new THREE.ShapeGeometry(s,6),mat,x,y,z);m.rotation.y=yaw;return m;
  }
  function roof(parent,w,d,h,mat){
    const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);
    return kit.mesh(parent,'Colored pitched wooden roof',g,mat);
  }
  function house(label,x,z,w,d,h,color,options={}){
    buildingCount++;const p=group(town,label,x,groundY+.001,z,options.yaw||0);
    kit.box(p,'Cream wooden building block',w,h,d,0,h/2,0,cream);
    const roofHeight=options.flat ? .008 : Math.min(.022,w*.32);
    if(options.flat)kit.box(p,'Flat colored wooden roof cap',w+.008,.009,d+.008,0,h+.0045,0,color);
    else{const cap=roof(p,w+.009,d+.008,roofHeight,color);cap.position.y=h;}
    const cols=Math.max(1,Math.floor(w/.024)),rows=Math.max(1,Math.floor((h-.025)/.030));
    for(const side of [-1,1])for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      kit.box(p,'Small painted front and back window',.006,.009,.0006,(col-(cols-1)/2)*w/(cols+1),.025+row*.028,side*(d/2+.0005),dark);
    }
    for(const side of [-1,1])for(let row=0;row<rows;row++)kit.box(p,'Small painted side window',.0006,.009,.007,side*(w/2+.0005),.025+row*.028,0,dark);
    arch(p,'Arched wooden building doorway',0,0,d/2+.001,.012,.022,dark);
    return p;
  }
  for(const def of [
    ['Northwest village house',-.424,-.188,.050,.052,.047,red],
    ['Tall back red-roof house',-.310,-.205,.070,.052,.076,red],
    ['Back green-roof house',.055,-.205,.061,.052,.072,green],
    ['Back red-roof apartments',.240,-.205,.070,.052,.093,red],
    ['Eastern orange-roof house',.400,-.137,.067,.050,.059,orange],
    ['Front eastern red-roof house',.405,.174,.065,.048,.063,red],
    ['Front orange-roof cottage',.300,.188,.065,.050,.050,orange],
    ['Front two-door hall',.035,.182,.105,.052,.063,red],
    ['Inner green-roof cottage',-.290,-.035,.067,.048,.057,green],
    ['Inner red-roof townhouse',-.215,.037,.052,.041,.068,red],
    ['Tall inner orange-roof building',-.040,-.039,.053,.049,.137,orange],
    ['Narrow western cottage',-.480,-.008,.048,.045,.052,red],
    ['Southwestern orange cottage',-.275,.183,.054,.043,.051,orange],
  ])house(...def);

  buildingCount++;const castle=group(town,'Tall cream crenellated village tower',-.052,groundY+.001,-.207);
  kit.box(castle,'Square wooden tower shaft',.038,.128,.037,0,.064,0,cream);
  for(const side of [-1,1])for(const px of [-.014,.014])kit.box(castle,'Tower crenellation',.010,.014,.010,px,.135,side*.014,cream);
  for(const side of [-1,1])for(const yy of [.033,.075,.108])arch(castle,'Tower slit window',0,yy,side*.019,.006,.014,dark,side<0?Math.PI:0);
  house('Northeast square tower',.365,-.187,.046,.047,.125,green);

  buildingCount++;const round=group(town,'Round tower with orange cap',.252,groundY+.001,-.132);
  kit.cylinder(round,'Round cream wooden tower',.022,.023,.102,0,.051,0,cream,16);
  kit.cylinder(round,'Orange round tower cap',.027,.027,.012,0,.108,0,orange,16);
  for(const yy of [.020,.056,.081])arch(round,'Round tower arched window',0,yy,.023,.007,.015,dark);

  buildingCount++;const church=group(town,'Village church and tall pointed tower',.220,groundY+.001,.050);
  kit.box(church,'Cream church tower',.046,.151,.044,0,.0755,0,cream);
  kit.cylinder(church,'Red pointed church steeple',0,.037,.092,0,.197,0,red,16);
  for(const yy of [.020,.065,.110])arch(church,'Church tall arched opening',0,yy,.0227,.011,.025,dark);
  const hall=house('Green-roof church hall',.265,.124,.098,.050,.047,green);
  hall.userData.relatedBuilding='Village church and tall pointed tower';

  // Open-front shed: the siding continues beneath its roof between real jambs.
  buildingCount++;const shed=group(town,'Green-roof engine and freight shed',-.400,groundY+.001,.136);
  for(const side of [-1,1])kit.box(shed,'Engine shed side wall',.012,.058,.068,side*.046,.029,0,cream);
  kit.box(shed,'Engine shed rear wall',.092,.058,.010,0,.029,-.029,cream);
  kit.box(shed,'Engine shed door lintel',.092,.012,.010,0,.052,.029,cream);
  const shedRoof=roof(shed,.112,.078,.023,green);shedRoof.position.y=.058;
  for(const side of [-1,1])kit.box(shed,'Shed painted side window',.0006,.013,.013,side*.0525,.032,-.005,dark);
  for(const [i,color]of [red,yellow,blue].entries())kit.box(town,'Little freight block beside shed',.019,.018,.019,-.446+i*.022,groundY+.009,.199,color);

  const station=house('Station building with green roof',.470,.057,.042,.047,.072,green);
  station.position.y+=.010;
  const platform=kit.box(town,'Station gray raised platform',.192,.010,.068,.400,groundY+.005,.061,road);
  for(const xx of [.326,.380,.434])kit.cylinder(town,'Station canopy wooden support',.003,.003,.040,xx,groundY+.030,.064,wood,8);
  const canopy=roof(town,.147,.054,.015,red);canopy.position.set(.378,groundY+.051,.058);
  for(const xx of [.350,.408]){
    kit.box(town,'Small station bench seat',.024,.005,.010,xx,groundY+.020,.080,wood);
    for(const side of [-1,1])kit.box(town,'Small station bench leg',.003,.010,.007,xx+side*.008,groundY+.012,.080,wood);
  }
  station.userData.stationPlatform=true;platform.userData.noCollision=true;

  function tree(x,z,size,round=false){
    const p=group(town,round?'Round painted wooden tree':'Conical painted wooden tree',x,groundY,z);
    kit.cylinder(p,'Tiny natural-wood tree trunk',.003,.004,size*.35,0,size*.175,0,wood,7);
    if(round){const o=kit.mesh(p,'Round green wooden crown',new THREE.SphereGeometry(1,10,7),leaf,0,size*.70,0);o.scale.set(size*.34,size*.40,size*.34);}
    else kit.cylinder(p,'Green wooden cone crown',0,size*.30,size*.85,0,size*.62,0,leaf,10);
  }
  for(const [i,[x,z,size]]of [[-.535,-.17,.053],[-.380,-.270,.048],[-.225,-.212,.046],[.145,-.215,.045],[.330,-.268,.049],[.465,-.185,.052],[.495,.152,.060],[.160,.192,.048],[-.200,.182,.047],[-.500,.185,.048],[-.335,.020,.047],[.040,-.088,.045],[.325,-.135,.052],[.345,.138,.047],[.475,-.008,.048],[-.215,-.040,.043]].entries())tree(x,z,size,i%3===0);

  // Tiny painted locomotive and two coupled wagons sit on the front loop.
  function vehicle(x,locomotive,color){
    const p=group(town,locomotive?'Multicolored wooden locomotive':'Wooden freight carriage',x,groundY+.001+trackThickness-.002,.25,-Math.PI/2);
    kit.box(p,'Natural wooden train chassis',.027,.008,.057,0,.012,0,wood);
    for(const side of [-1,1])for(const zz of [-.019,.019]){
      const wheel=kit.cylinder(p,'Black wooden train wheel',.010,.010,.006,side*.017,.010,zz,dark,10);wheel.rotation.z=Math.PI/2;
      const axle=kit.cylinder(p,'Small train wheel hub',.003,.003,.0065,side*.017,.010,zz,railEdge,8);axle.rotation.z=Math.PI/2;
    }
    if(locomotive){
      const boiler=kit.cylinder(p,'Natural-wood engine boiler',.012,.012,.031,0,.029,.011,railWood,12);boiler.rotation.x=Math.PI/2;
      const front=kit.cylinder(p,'Red locomotive boiler front',.012,.012,.005,0,.029,.028,red,12);front.rotation.x=Math.PI/2;
      kit.box(p,'Red locomotive cab',.026,.027,.023,0,.032,-.017,red);
      kit.box(p,'Green locomotive cab roof',.034,.005,.030,0,.048,-.017,green);
      for(const side of [-1,1])kit.box(p,'Locomotive cab dark window',.0007,.011,.012,side*.0134,.035,-.018,dark);
      kit.cylinder(p,'Dark locomotive smokestack',.004,.004,.019,0,.050,.020,dark,8);
      kit.cylinder(p,'Small brass-colored engine dome',.003,.003,.005,0,.043,.002,yellow,8);
    }else{
      kit.box(p,'Painted freight wagon body',.031,.017,.045,0,.025,0,color);
      for(const [i,c]of [blue,yellow].entries())kit.box(p,'Removable colored cargo block',.014,.014,.019,(i-.5)*.014,.040,0,c);
    }
    for(const side of [-1,1]){
      kit.box(p,'Small train coupling peg',.004,.004,.012,0,.012,side*.035,dark);
      const link=kit.mesh(p,'Little coupling ring',new THREE.TorusGeometry(.003,.001,4,8),railEdge,0,.012,side*.039);link.rotation.x=Math.PI/2;
    }
  }
  vehicle(.175,true,red);vehicle(.255,false,green);vehicle(.335,false,wood);
  for(const [x,z,color,yaw]of [[-.135,-.020,yellow,0],[.125,.002,blue,-1.05]]){
    const car=group(town,'Tiny painted wooden road car',x,groundY+.001,z,yaw);
    kit.box(car,'Small toy car body',.015,.008,.026,0,.007,0,color);kit.box(car,'Small toy car roof',.012,.007,.013,0,.014,-.002,color);
    kit.box(car,'Toy car pale windshield',.011,.005,.0006,0,.014,.005,cream);
    for(const sx of [-1,1])for(const zz of [-.008,.008]){const wheel=kit.cylinder(car,'Small road-car black wheel',.0035,.0035,.003,sx*.008,.004,zz,dark,7);wheel.rotation.z=Math.PI/2;}
  }

  const result=kit.finish();
  const item=result.items.find(i=>i.id==='living-wooden-city');
  item.height=item.geometryBounds.max[1]-item.geometryBounds.min[1];
  result.group.userData={...result.group.userData,referenceYear:1986,buildingCount,bridgeCount:2,railLoops:2,connectedTurnouts:2,freightSidings:1,trainVehicles:3,boardWidth:width,boardDepth:depth,tableId:table.id,tableTopY:plan.floorY+tableTop};
  return result;
}
