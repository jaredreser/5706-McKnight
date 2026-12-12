// One blue sky palette for the visible dome, distant haze and reflections.
// The dome is exempt from the neighborhood's monochrome treatment everywhere.
export const daylightSky=Object.freeze({zenith:0x70b4e3,horizon:0xb2dcf3,radius:350});

export function buildDaylightSky(THREE){
  const geometry=new THREE.SphereGeometry(daylightSky.radius,24,24);
  const positions=geometry.attributes.position;
  const top=new THREE.Color(daylightSky.zenith),bottom=new THREE.Color(daylightSky.horizon);
  const color=new THREE.Color(),colors=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
    const height=Math.max(0,positions.getY(i)/daylightSky.radius);
    color.copy(bottom).lerp(top,Math.pow(height,.55));
    color.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
  const material=new THREE.MeshBasicMaterial({name:'All-direction blue sky',vertexColors:true,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false});
  material.userData.keepColor=true;
  const dome=new THREE.Mesh(geometry,material);dome.name='blue-sky-dome';
  dome.userData.keepColor=true;dome.renderOrder=-1;
  return dome;
}
