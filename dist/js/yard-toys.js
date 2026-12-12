/** The photographed red bat and Radio Flyer wagon, with Jared's white ball.
 * The 1987 assignment and resting positions are disclosed reconstruction
 * choices. Geometry is static, metre scale, and participates in era batching.
 */
import {radioFlyerMarkShapes} from './radio-flyer-mark.js';

export function addYardToys(THREE,kit,site,localCollider){
  const floor=site.yardHeight??.15;
  const m={
    bat:kit.material('Photographed oversized red plastic bat',0xd42b24,{roughness:.43,metalness:0}),
    ball:kit.material('Large white plastic softball',0xf4f2e7,{roughness:.45,metalness:0}),
    seam:kit.material('White plastic ball molded seam',0xdadbd2,{roughness:.60,metalness:0}),
    red:kit.material('Radio Flyer red pressed steel enamel',0xb71f21,{roughness:.32,metalness:.24}),
    redInside:kit.material('Radio Flyer red interior enamel',0xb52828,{roughness:.40,metalness:.16}),
    black:kit.material('Radio Flyer dark steel frame and pull handle',0x252724,{roughness:.49,metalness:.48}),
    tire:kit.material('Radio Flyer rubber tires',0x232421,{roughness:.94}),
    hub:kit.material('Radio Flyer white wheel discs',0xe9e5d6,{roughness:.40,metalness:.22}),
    logo:kit.material('Radio Flyer white official side logo',0xfff9e7,{roughness:.46,metalness:0,side:THREE.DoubleSide}),
    bolt:kit.material('Radio Flyer steel axle fasteners',0x9d9d94,{roughness:.30,metalness:.75}),
  };
  const v=p=>new THREE.Vector3(...p);
  const mesh=(p,n,g,mat,x=0,y=0,z=0)=>kit.mesh(p,n,g,mat,x,y,z);
  const box=(p,n,w,h,d,x,y,z,mat)=>kit.box(p,n,w,h,d,x,y,z,mat);
  const rod=(p,n,a,b,r,mat,segments=10)=>{
    const start=v(a),end=v(b),delta=end.clone().sub(start);
    const o=mesh(p,n,new THREE.CylinderGeometry(r,r,delta.length(),segments),mat);
    o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  };
  const tube=(p,n,points,r,mat,segments=36,closed=false)=>mesh(p,n,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v),closed,'centripetal'),segments,r,7,closed),mat);
  function item(id,name,x,z,width,depth,height,extra={}){
    return kit.item({id,name,x,z,width,depth,height,bottom:floor,roomId:'backyard',category:'photo-prop',collide:false,spatialScope:'lot',eras:[1987],
      eraBasis:'Placed in 1987 following the patio request; the photograph itself is not securely dated.',...extra});
  }
  const records=[];

  {
    const id='photo-red-plastic-bat';
    const p=item(id,'Big red plastic bat',-1.00,-16.80,.91,.74,.18,{
      symbol:'bat',photoReference:'IMG_0056.jpeg',
      notes:'The broad rounded barrel, narrow tapered handle and red plastic finish follow the family photo. Estimated 0.88 m long and 0.156 m barrel diameter. The bat rests diagonally on the backyard grass beside the requested white plastic ball; date, dimensions and resting position are inferred.'
    });
    const shape=[
      [0,0],[.018,0],[.027,.007],[.029,.016],[.027,.025],[.020,.030],
      [.018,.055],[.019,.17],[.023,.29],[.035,.40],[.054,.50],
      [.070,.60],[.077,.68],[.078,.76],[.076,.815],[.066,.851],
      [.048,.872],[.023,.88],[0,.882]
    ].map(([r,y])=>new THREE.Vector2(r,y));
    const batGeometry=new THREE.LatheGeometry(shape,40);
    const axis=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(.765,.072,-.640).normalize());
    batGeometry.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(axis));
    batGeometry.translate(-.34,.030,.28);batGeometry.computeBoundingBox();
    // A very slight axis inclination lets both the knob and barrel meet grass.
    batGeometry.translate(0,.0015-batGeometry.boundingBox.min.y,0);
    mesh(p,'Rounded oversized red plastic bat with integral grip knob',batGeometry,m.bat);
    records.push({id,lengthMetres:.882,barrelDiameterMetres:.156,restingOn:'Backyard grass',solidCollision:false});
  }

  {
    const id='photo-large-white-softball';
    const p=item(id,'Large white plastic softball',-.42,-16.94,.18,.18,.18,{
      symbol:'ball',notes:'A large white plastic ball beside the photographed red bat, as Jared requests. The 0.18 m diameter, subtle same-color molded seam and exact resting position are reconstruction estimates.'
    });
    mesh(p,'Large smooth white plastic softball',new THREE.SphereGeometry(.09,28,18),m.ball,0,.0905,0);
    const seamGeometry=new THREE.TorusGeometry(.0901,.00065,5,64);
    seamGeometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.32,.44,.17)));
    mesh(p,'Fine uncolored plastic molding seam',seamGeometry,m.seam,0,.0905,0);
    records.push({id,diameterMetres:.18,restingOn:'Backyard grass',solidCollision:false});
  }

  {
    const id='photo-radio-flyer-wagon';
    const p=item(id,'Red Radio Flyer pull wagon',-2.55,4.65,.58,1.50,1.04,{
      yaw:1.25,roomId:'front-yard',symbol:'wagon',photoReference:'IMG_0062.jpeg',
      logoText:'RADIO FLYER',logoSource:'https://www.radioflyer.com/cdn/shop/files/radio-flyer-logo-header.svg?v=1759249599&width=300',
      notes:'Red pressed-metal tray with a rolled lip, four black tires and pale solid wheel discs, a dark undercarriage and upright loop pull handle follow the family photograph. White Radio Flyer lettering appears on both long sides, using archived official vector outlines to clarify the blurred mark. This does not establish the exact historical decal revision. The front-lawn position west of the walkway, estimated dimensions and 1987 assignment are inferred.'
    });
    const roundLoop=(w,d,r,y)=>{
      const points=[],corners=[[w/2-r,d/2-r],[-w/2+r,d/2-r],[-w/2+r,-d/2+r],[w/2-r,-d/2+r]];
      for(let corner=0;corner<4;corner++)for(let j=0;j<9;j++){
        const a=(corner+j/8)*Math.PI/2;
        points.push([corners[corner][0]+r*Math.cos(a),y,corners[corner][1]+r*Math.sin(a)]);
      }
      return points;
    };
    function strip(label,lower,upper,material,inward=false){
      const positions=lower.concat(upper).flat(),n=lower.length,indices=[],uv=[];
      for(let ring=0;ring<2;ring++)for(let i=0;i<n;i++)uv.push(i/n,ring);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        const tri=[i,i+n,j+n,i,j+n,j];
        if(inward)for(let q=0;q<6;q+=3)[tri[q+1],tri[q+2]]=[tri[q+2],tri[q+1]];
        indices.push(...tri);
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return mesh(p,label,g,material);
    }
    const bottom=roundLoop(.390,.858,.051,.235),top=roundLoop(.440,.928,.067,.367);
    strip('Radio Flyer rounded pressed steel outer tray',bottom,top,m.red);
    strip('Radio Flyer shallow red inner tray',roundLoop(.378,.846,.048,.244),roundLoop(.428,.916,.061,.366),m.redInside,true);
    const floorLoop=roundLoop(.380,.848,.049,.244),floorPositions=[[0,.244,0],...floorLoop].flat(),floorIndices=[];
    for(let i=0;i<floorLoop.length;i++)floorIndices.push(0,(i+1)%floorLoop.length+1,i+1);
    const floorGeometry=new THREE.BufferGeometry();floorGeometry.setAttribute('position',new THREE.Float32BufferAttribute(floorPositions,3));floorGeometry.setIndex(floorIndices);floorGeometry.computeVertexNormals();mesh(p,'Radio Flyer flat red tray floor',floorGeometry,m.redInside);
    tube(p,'Radio Flyer continuous rolled red rim',roundLoop(.436,.924,.064,.369),.008,m.red,100,true);
    tube(p,'Radio Flyer rounded lower body seam',roundLoop(.390,.858,.051,.236),.0035,m.red,80,true);
    for(const x of [-.13,.13])box(p,'Radio Flyer black longitudinal chassis',.025,.027,.66,x,.215,0,m.black);
    for(const z of [-.305,.305]){
      rod(p,'Radio Flyer solid steel wheel axle',[-.27,.12,z],[.27,.12,z],.009,m.black,10);
      for(const x of [-.15,.15])rod(p,'Radio Flyer diagonal axle support',[x,.222,z-.095],[x,.12,z],.013,m.black,10);
      box(p,'Radio Flyer underbody axle mounting plate',.34,.018,.17,0,.222,z,m.black);
    }
    for(const side of [-1,1])for(const z of [-.305,.305]){
      const x=side*.254,label=`Radio Flyer ${side<0?'left':'right'} ${z<0?'front':'rear'} wheel`;
      const tire=mesh(p,label+' black rubber tire',new THREE.TorusGeometry(.104,.016,10,40),m.tire,x,.120,z);tire.rotation.y=Math.PI/2;
      const profile=[[0,-.020],[.026,-.020],[.069,-.014],[.087,-.007],[.089,0],[.087,.007],[.069,.014],[.026,.020],[0,.020]].map(([r,y])=>new THREE.Vector2(r,y));
      const hub=mesh(p,label+' solid pale pressed-metal disc',new THREE.LatheGeometry(profile,32),m.hub,x,.120,z);hub.rotation.z=Math.PI/2;
      for(const inset of [-.010,.010]){
        const rim=mesh(p,label+' fine black shoulder line',new THREE.TorusGeometry(.112,.0018,5,40),m.tire,x+inset,.120,z);rim.rotation.y=Math.PI/2;
      }
      rod(p,label+' red axle cap',[x+side*.019,.120,z],[x+side*.031,.120,z],.016,m.red,16);
      rod(p,label+' center fastener',[x+side*.031,.120,z],[x+side*.033,.120,z],.006,m.bolt,10);
    }
    // Real front steering turntable, drawbar and hinged long-loop pull handle.
    mesh(p,'Radio Flyer front steering swivel',new THREE.CylinderGeometry(.081,.081,.025,24),m.black,0,.195,-.305);
    box(p,'Radio Flyer front drawbar',.057,.023,.26,0,.175,-.405,m.black);
    rod(p,'Radio Flyer handle hinge pin',[-.040,.177,-.516],[.040,.177,-.516],.012,m.bolt,12);
    tube(p,'Radio Flyer tall open-loop pull handle',[
      [-.014,.181,-.516],[-.028,.38,-.567],[-.050,.75,-.664],[-.070,.952,-.717],
      [-.058,1.006,-.731],[0,1.020,-.735],[.058,1.006,-.731],[.070,.952,-.717],
      [.050,.75,-.664],[.028,.38,-.567],[.014,.181,-.516]
    ],.009,m.black,70,true);
    rod(p,'Radio Flyer comfortable black top grip',[-.052,1.008,-.732],[.052,1.008,-.732],.014,m.black,12);
    for(const side of [-1,1]){
      const rotation=new THREE.Matrix4().makeRotationZ(-side*Math.atan(.025/.132)).multiply(new THREE.Matrix4().makeRotationY(side*Math.PI/2));
      for(const [i,geometry] of radioFlyerMarkShapes(THREE,.56).entries()){
        geometry.applyMatrix4(rotation);
        const logo=mesh(p,`Radio Flyer official white side logo ${side<0?'left':'right'} outline ${i+1}`,geometry,m.logo,side*.2097,.302,0);
        logo.castShadow=false;
      }
    }
    localCollider(p,id,'Radio Flyer tray and wheels',0,0,.58,.95,0,.38);
    localCollider(p,id,'Radio Flyer upright pull handle',0,-.645,.16,.25,.17,1.04);
    records.push({id,trayLengthMetres:.928,trayWidthMetres:.440,wheelDiameterMetres:.240,logoSides:2,logoText:'RADIO FLYER',restingOn:'Front grass west of walkway',solidCollision:true});
  }
  return records;
}
