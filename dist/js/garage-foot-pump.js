/* IMG_0313 shows the blue foot pump beside its red rubber hose and small
 * metal inflating connector. The treadle, cylinder and frame are geometry;
 * hidden linkages, dimensions and the unobtrusive garage-side placement are
 * interpreted. This is a static remembered tool, not another rideable toy. */
export function addGarageFootPump(THREE,kit,site,{x=site.garage.x0+1.75,z=site.garage.z1+2.12}={}){
  const groundY=(site.yardHeight??.15)+.018;
  const id='garage-blue-foot-pump';
  const p=kit.item({id,name:'Blue foot pump with red hose and inflating needle',roomId:'garage',category:'garage',
    x,z,width:.60,depth:.55,height:.17,bottom:groundY-site.garage.wallY,collide:false,eras:[1981,1987],
    sourcePhotos:['IMG_0313.jpeg'],estimated:true,
    notes:'Blue rectangular foot-operated pump with a raised ribbed treadle, blue cylinder, silver piston, red hose and a small silver inflating needle. The photograph and Jared identify the object. Dimensions, hidden mechanism and placement in front and to the right of the parked tricycle on the driveway are interpreted; it leaves the garage doors and the walking route clear.'});
  const mat={
    blue:kit.material('Photographed foot pump blue enamel',0x3f66b8,{roughness:.47,metalness:.22,wood:false}),
    blueEdge:kit.material('Foot pump folded blue steel edges',0x2e4d91,{roughness:.54,metalness:.24,wood:false}),
    rubber:kit.material('Foot pump dark rubber tread and feet',0x262b2c,{roughness:.89,wood:false}),
    red:kit.material('Foot pump red rubber air hose',0xaf3b35,{roughness:.74,wood:false}),
    steel:kit.material('Foot pump piston and inflating needle steel',0xb5bdc0,{roughness:.30,metalness:.78,wood:false}),
    dark:kit.material('Foot pump recessed metal mechanism',0x3d464b,{roughness:.61,metalness:.46,wood:false}),
  };
  const box=(parent,n,w,h,d,x,y,z,m)=>kit.box(parent,n,w,h,d,x,y,z,m);
  const mesh=(parent,n,g,m,x=0,y=0,z=0)=>kit.mesh(parent,n,g,m,x,y,z);
  function rod(parent,n,a,b,r,m,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
    const o=mesh(parent,n,new THREE.CylinderGeometry(r,r,delta.length(),segments),m);
    o.position.copy(start.add(end).multiplyScalar(.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o;
  }
  function roundedPlate(parent,n,w,d,thickness,r,x,y,z,m){
    const s=new THREE.Shape(),hx=w/2,hz=d/2;
    s.moveTo(-hx+r,-hz);s.lineTo(hx-r,-hz);s.quadraticCurveTo(hx,-hz,hx,-hz+r);
    s.lineTo(hx,hz-r);s.quadraticCurveTo(hx,hz,hx-r,hz);
    s.lineTo(-hx+r,hz);s.quadraticCurveTo(-hx,hz,-hx,hz-r);
    s.lineTo(-hx,-hz+r);s.quadraticCurveTo(-hx,-hz,-hx+r,-hz);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:4});
    g.rotateX(-Math.PI/2);g.translate(0,-thickness/2,0);
    return mesh(parent,n,g,m,x,y,z);
  }
  // Open pressed-steel frame: there is visible air around the actual pump
  // cylinder instead of a solid block filling the rectangular base.
  for(const sx of [-.069,.069]){
    box(p,'Foot pump long blue base rail',.017,.018,.312,sx,.024,0,mat.blue);
    box(p,'Foot pump pressed rail return',.006,.025,.286,sx+Math.sign(sx)*.006,.037,0,mat.blueEdge);
    for(const zz of [-.133,.133])roundedPlate(p,'Foot pump black nonslip foot',.027,.043,.012,.006,sx,.006,zz,mat.rubber);
  }
  for(const zz of [-.148,.148])box(p,'Foot pump blue base crossbar',.145,.018,.018,0,.024,zz,mat.blue);
  // The barrel and exposed silver plunger are aligned with the pedal link.
  rod(p,'Foot pump blue cylinder barrel',[0,.049,.101],[0,.074,-.078],.035,mat.blue,20);
  rod(p,'Foot pump cylinder dark end seal',[0,.073,-.071],[0,.076,-.092],.0365,mat.dark,20);
  rod(p,'Foot pump polished piston',[0,.076,-.088],[0,.088,-.126],.011,mat.steel,12);
  rod(p,'Foot pump lower cylinder mounting axle',[-.069,.049,.101],[.069,.049,.101],.009,mat.steel,10);
  rod(p,'Foot pump treadle pivot pin',[-.083,.050,-.121],[.083,.050,-.121],.010,mat.steel,10);
  for(const sx of [-.061,.061]){
    const bracket=box(p,'Foot pump short blue hinge cheek',.010,.040,.037,sx,.050,-.118,mat.blueEdge);bracket.rotation.x=-.10;
    rod(p,'Foot pump paired pedal linkage',[sx*.52,.052,.090],[sx*.52,.121,.064],.006,mat.dark,8);
  }
  const treadle=new THREE.Group();treadle.name='Foot pump raised hinged treadle';
  treadle.position.set(0,.100,.001);treadle.rotation.x=-.345;p.add(treadle);
  roundedPlate(treadle,'Foot pump broad blue rounded treadle',.144,.258,.014,.012,0,0,0,mat.blue);
  for(const sx of [-.066,.066])box(treadle,'Foot pump folded treadle edge',.009,.025,.235,sx,-.010,0,mat.blueEdge);
  roundedPlate(treadle,'Foot pump central rubber foot pad',.118,.178,.006,.008,0,.010,.025,mat.rubber);
  for(let i=0;i<8;i++)box(treadle,'Foot pump parallel raised tread ridge',.112,.004,.006,0,.015,-.050+i*.021,mat.rubber);
  // A short visible return spring and the rear retaining hook make the low
  // mechanical silhouette read as a foot pump from either side of the trike.
  const springPoints=[];
  for(let i=0;i<=96;i++){
    const t=i/96,a=t*Math.PI*14;springPoints.push(new THREE.Vector3(.045+Math.sin(a)*.008,.039+t*.050,-.014+Math.cos(a)*.008));
  }
  mesh(p,'Foot pump small steel return spring',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPoints),96,.0017,4,false),mat.steel);
  rod(p,'Foot pump cylinder hose outlet',[-.026,.049,.098],[-.061,.047,.106],.008,mat.steel,10);
  // Lay the red hose to the west, toward the verge, keeping the tricycle and
  // the centre of the garage apron free. The near end has a real metal needle.
  const hosePoints=[[-.060,.047,.106],[-.109,.026,.131],[-.170,.007,.177],[-.247,.006,.174],
    [-.286,.006,.106],[-.277,.006,.015],[-.219,.006,-.033],[-.165,.006,-.009],[-.154,.006,.073],
    [-.206,.006,.114],[-.240,.007,.184],[-.218,.012,.220]];
  mesh(p,'Foot pump loose red rubber hose loop',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hosePoints.map(a=>new THREE.Vector3(...a))),76,.0048,7,false),mat.red);
  const nozzleA=[-.218,.012,.220],nozzleB=[-.203,.012,.241];
  rod(p,'Foot pump silver hose connector',nozzleA,nozzleB,.009,mat.steel,12);
  rod(p,'Foot pump connector dark ferrule',[-.220,.012,.217],[-.214,.012,.226],.0095,mat.dark,10);
  rod(p,'Foot pump narrow ball inflating needle',nozzleB,[-.183,.012,.269],.0019,mat.steel,8);
  const metadata={id,sourcePhotos:['IMG_0313.jpeg'],x,z,groundY,placement:'Driveway in front and to the right of the parked tricycle',
    body:{width:.166,depth:.312,raisedTreadle:true},hose:{color:'red',inflatingNeedle:true},
    dimensionsEstimated:true,eras:[1981,1987],collide:false};
  p.userData.photoFootPump=metadata;
  return metadata;
}
