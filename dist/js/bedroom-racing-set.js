/* A small, playable interpretation of the two-lane racing set in IMG_9962.
 * The photo establishes the loops, white cars/barriers and yellow wired control.
 * Exact circuit, scale and car markings are estimates, fitted to the existing table.
 */
import {createFurnishingKit} from './furnishing-kit.js';

const TAU=Math.PI*2;
const wrap=value=>((value%TAU)+TAU)%TAU;

// One continuous figure-eight with an elevated crossing, shared by the ribbon,
// pickup rails and both cars. Lane positions include their genuine lateral offset.
export function racingLanePoint(t,lane=0){
  t=wrap(t);
  const dx=.405*Math.cos(t),dz=.304*Math.cos(2*t),length=Math.hypot(dx,dz);
  const angle=Math.min(t,TAU-t),bridge=.044*Math.exp(-((angle/.40)**2));
  const offset=lane*.019;
  return [.405*Math.sin(t)-dz/length*offset,.010+bridge,.152*Math.sin(2*t)+dx/length*offset];
}

function laneLookup(lane){
  const samples=768,distances=[0];let total=0,previous=racingLanePoint(0,lane);
  for(let i=1;i<=samples;i++){
    const p=racingLanePoint(i/samples*TAU,lane);
    total+=Math.hypot(...p.map((v,j)=>v-previous[j]));distances.push(total);previous=p;
  }
  return {total,tAt(distance){
    const d=((distance%total)+total)%total;
    let low=0,high=samples;
    while(high-low>1){const mid=(low+high)>>1;if(distances[mid]<=d)low=mid;else high=mid;}
    const fraction=(d-distances[low])/(distances[high]-distances[low]);
    return (low+fraction)/samples*TAU;
  }};
}

export function buildBedroomRacingSet(THREE,site,plan,anchors){
  const table=anchors.table,kit=createFurnishingKit(THREE,plan,'Photographed bedroom racing set');
  const plastic=kit.material('slot track charcoal plastic',0x292a27,{roughness:.69,wood:false});
  const groove=kit.material('slot track guide grooves',0x111411,{roughness:.88,wood:false});
  const rails=kit.material('slot track narrow metal pickup rails',0x919590,{roughness:.40,metalness:.62,wood:false});
  const ivory=kit.material('slot set warm white rails and cars',0xe4e3d4,{roughness:.51,wood:false});
  const yellow=kit.material('slot set yellow wired hand control',0xe2ba35,{roughness:.57,wood:false});
  const cordMat=kit.material('slot set dark flexible controller cord',0x454236,{roughness:.85,wood:false});
  const red=kit.material('slot set muted red details',0x9e433a,{roughness:.58,wood:false});
  const trackId='child-slot-car-racing-set',center={x:table.x,z:table.z-.145};
  const track=kit.item({id:trackId,name:'Two-lane toy racing circuit',roomId:'child',x:center.x,z:center.z,width:.94,depth:.43,height:.086,bottom:table.topY,eras:[1986],collide:false,category:'detail',symbol:'toy',supportId:'child-table',
    notes:'Two loops, small white cars, white barriers and crossing supports follow IMG_9962. The compact bridge circuit is an interpretation fitted to the established low table.'});
  function pipe(parent,name,points,r,mat,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,Math.max(12,points.length*3),r,5,closed),mat);
  }
  function cylinderBetween(parent,name,a,b,r,mat){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const mesh=kit.cylinder(parent,name,r,r,delta.length(),...start.add(end).multiplyScalar(.5).toArray(),mat,6);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return mesh;
  }
  const count=256,positions=[],indices=[],uvs=[];
  for(let i=0;i<=count;i++){
    const t=i/count*TAU,p=racingLanePoint(t),dx=.405*Math.cos(t),dz=.304*Math.cos(2*t),len=Math.hypot(dx,dz);
    for(const [offset,lower] of [[-.042,0],[.042,0],[-.042,-.008],[.042,-.008]]){
      positions.push(p[0]-dz/len*offset,p[1]+lower,p[2]+dx/len*offset);uvs.push(i/count,offset<0?0:1);
    }
    if(i<count){const a=i*4,b=a+4;indices.push(a,b,a+1,a+1,b,b+1,a+2,a+3,b+2,a+3,b+3,b+2,a,a+2,b,a+2,b+2,b,a+1,b+1,a+3,a+3,b+1,b+3);}
  }
  for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  kit.mesh(track,'Continuous raised figure-eight track surface',geometry,plastic);
  for(const lane of [-1,1]){
    const points=Array.from({length:192},(_,i)=>racingLanePoint(i/192*TAU,lane));
    pipe(track,'Recessed lane guide slot',points.map(([x,y,z])=>[x,y+.0003,z]),.0012,groove,true);
    for(const side of [-1,1]){
      const railPoints=points.map((p,i)=>{const t=i/192*TAU,dx=.405*Math.cos(t),dz=.304*Math.cos(2*t),len=Math.hypot(dx,dz);return [p[0]-dz/len*side*.0027,p[1]+.001,p[2]+dx/len*side*.0027];});
      pipe(track,'Thin silver electrical pickup strip',railPoints,.0007,rails,true);
    }
  }
  // Visible white guardrail sections on the broad outer bends, leaving the
  // crossing and controller connector clear. Stanchions stand on the tabletop.
  for(const [start,end,side] of [[.77,2.23,-1],[3.91,5.37,1]]){
    const points=[];
    for(let i=0;i<=24;i++){
      const t=start+(end-start)*i/24,p=racingLanePoint(t),dx=.405*Math.cos(t),dz=.304*Math.cos(2*t),len=Math.hypot(dx,dz);
      const x=p[0]-dz/len*side*.055,z=p[2]+dx/len*side*.055;points.push([x,p[1]+.021,z]);
      if(i%6===0){kit.box(track,'White barrier foot',.017,.003,.014,x,.0015,z,ivory);cylinderBetween(track,'White guardrail stanchion',[x,.003,z],[x,p[1]+.027,z],.0021,ivory);}
    }
    pipe(track,'White outer curved guardrail',points,.0026,ivory);
    pipe(track,'White lower curved guardrail',points.map(([x,y,z])=>[x,y-.010,z]),.0019,ivory);
  }
  for(const t of [-.26,.26]){
    const [x,y,z]=racingLanePoint(t),post=kit.cylinder(track,'White tapered crossing support',.009,.017,y-.008,x,(y-.008)/2,z,ivory,4);post.rotation.y=Math.PI/4;
  }
  // A small chequered stripe makes the parked cars' orientation legible.
  for(let i=0;i<8;i++){
    const t=2.7,p=racingLanePoint(t),dx=.405*Math.cos(t),dz=.304*Math.cos(2*t),len=Math.hypot(dx,dz),off=(i-3.5)*.009;
    const mark=kit.box(track,'Chequered toy start line',.008,.0005,.006,p[0]-dz/len*off,p[1]+.001,p[2]+dx/len*off,i%2?ivory:groove);mark.rotation.y=Math.atan2(dx,dz);
  }
  const controller=kit.item({id:'child-racing-controller',name:'Yellow wired toy-car controller',roomId:'child',x:table.x-.405,z:table.z+.245,width:.078,depth:.101,height:.031,bottom:table.topY,eras:[1986],collide:false,category:'detail',symbol:'toy',supportId:'child-table',
    notes:'Yellow wired controller visible near the front edge in the bedroom photo. Shape and control mechanism are interpreted.'});
  kit.box(controller,'Yellow palm-sized controller body',.063,.022,.077,0,.012,0,yellow);
  const rounded=kit.cylinder(controller,'Rounded yellow control end',.0315,.0315,.022,0,.012,-.0385,yellow,16);rounded.scale.z=.55;
  for(const x of [-.024,-.012,0,.012,.024])kit.box(controller,'Controller molded grip ridge',.005,.004,.041,x,.025,.013,yellow);
  kit.box(controller,'Raised dark thumb switch',.021,.006,.019,0,.027,-.027,red);
  // Cord is a separate noncolliding detail because it spans controller and track.
  const cord=kit.item({id:'child-racing-controller-cord',name:'Toy controller lead',roomId:'child',x:table.x-.407,z:table.z+.083,width:.09,depth:.25,height:.01,bottom:table.topY,eras:[1986],collide:false,category:'detail',symbol:'wire',supportId:'child-table'});
  pipe(cord,'Loose dark lead across play table',[[.002,.006,.114],[.026,.003,.071],[-.025,.003,.031],[-.030,.003,-.040],[.010,.003,-.086],[.023,.006,-.116]],.0017,cordMat);
  const model=kit.finish();

  function makeCar(stripeColor,index){
    const carKit=createFurnishingKit(THREE,{floorY:0},`White slot car ${index+1}`);
    const car=carKit.item({id:trackId,roomId:'child',x:0,z:0,width:.034,depth:.062,height:.028,eras:[1986],collide:false});
    const body=carKit.material('slot car warm ivory plastic',0xe8e6d9,{roughness:.46,wood:false});
    const tire=carKit.material('slot car black tires and base',0x262827,{roughness:.83,wood:false});
    const glass=carKit.material('slot car blue-gray window band',0x465c62,{roughness:.33,wood:false});
    const stripe=carKit.material(`slot car ${index+1} painted stripe`,stripeColor,{roughness:.48,wood:false});
    carKit.box(car,'Tiny racing car chassis',.023,.006,.052,0,.006,0,tire);
    carKit.box(car,'White miniature racing body',.027,.009,.059,0,.013,0,body);
    const cab=carKit.box(car,'Dark window glazing',.020,.009,.023,0,.021,-.004,glass);cab.rotation.x=.08;
    carKit.box(car,'White miniature car roof',.018,.003,.018,0,.026,-.006,body);
    carKit.box(car,'Fine bonnet racing stripe',.004,.0008,.017,0,.018,.019,stripe);
    carKit.box(car,'Fine roof racing stripe',.004,.0008,.017,0,.028,-.006,stripe);
    for(const side of [-1,1])for(const z of [-.018,.019]){
      const wheel=carKit.cylinder(car,'Tiny black racing tire',.0045,.0045,.004,side*.014,.005,z,tire,10);wheel.rotation.z=Math.PI/2;
    }
    for(const x of [-.008,.008])carKit.box(car,'Small white racing headlight',.006,.003,.001,x,.014,.030,ivory);
    const built=carKit.finish();built.group.name=`Moving white toy car ${index+1}`;
    built.group.traverse(object=>{if(object.isMesh){object.userData.eras=[1986];object.userData.furnishingIds=[trackId];}});
    return built.group;
  }
  const cars=[{lane:-1,speed:.23,distance:.28,mesh:makeCar(0x9d493d,0)},{lane:1,speed:.215,distance:1.30,mesh:makeCar(0x516e8b,1)}];
  for(const car of cars){car.path=laneLookup(car.lane);model.group.add(car.mesh);}
  let year=1986,shown=true,running=false;
  const forward=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),basis=new THREE.Matrix4();
  function placeCars(){
    for(const car of cars){
      const t=car.path.tAt(car.distance),p=racingLanePoint(t,car.lane),next=racingLanePoint(t+.0001,car.lane);
      car.mesh.position.set(center.x+p[0],plan.floorY+table.topY+p[1]+.001,center.z+p[2]);
      forward.set(next[0]-p[0],next[1]-p[1],next[2]-p[2]).normalize();right.set(forward.z,0,-forward.x).normalize();up.crossVectors(forward,right).normalize();
      basis.makeBasis(right,up,forward);car.mesh.quaternion.setFromRotationMatrix(basis);
    }
  }
  function isAvailable(){return shown&&year===1986;}
  function applyVisibility(){for(const car of cars)car.mesh.visible=isAvailable();}
  function getState(){return {running,available:isAvailable(),year,carPositions:cars.map(car=>car.mesh.position.toArray()),lapCounts:cars.map(car=>Math.floor(car.distance/car.path.total))};}
  function update(dt){
    if(!running||!isAvailable()||!Number.isFinite(dt)||dt<=0)return;
    for(const car of cars)car.distance+=car.speed*Math.min(dt,.1);
    placeCars();
  }
  const interactive={id:'child-racing-control',name:'Bedroom racing set',roomId:'child',x:controller.position.x,z:controller.position.z,y:plan.floorY+table.topY+.025,range:1.35,furnishingIds:['child-table',trackId,'child-racing-controller','child-racing-controller-cord'],
    isAvailable,getState,getPrompt:()=>running?'Stop toy cars':'Start toy cars',activate(){if(!isAvailable())return null;running=!running;return running?'The toy cars are racing.':'The toy cars have stopped.';}};
  placeCars();applyVisibility();
  return {...model,interactives:[interactive],update,getState,setEra(next){model.setEra(next);year=next;if(year!==1986)running=false;applyVisibility();return year;},setVisible(on){shown=Boolean(on);model.setVisible(shown);if(!shown)running=false;applyVisibility();},
    notes:['Racing set follows the loops, pale cars, barriers and yellow controller in IMG_9962. Circuit routing and dimensions are interpreted; the bridge gives the crossing real clearance. Space or the existing Interact button starts/stops the cars in 1986.']};
}
