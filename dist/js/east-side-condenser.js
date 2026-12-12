// A period interpretation of the outdoor unit in the east service passage.
// Local X points toward the fence. Local Z points toward the front of the house.
export function buildEastSideCondenser(THREE, site, wallX) {
  const {z, offset, width, depth, height, padWidth, padDepth} = site.house.eastCondenser;
  const ground = site.yardHeight;
  const group = new THREE.Group();
  group.name = 'East side outdoor AC condenser';
  group.position.set(wallX + offset, ground, z);

  function paint(name, color, metalness = 0.25) {
    const finish = new THREE.MeshStandardMaterial({color, metalness, roughness: 0.70});
    finish.name = name;
    return finish;
  }
  const enamel = paint('Weathered putty enamel', 0x9c9783);
  const trim = paint('Folded condenser cabinet edges', 0x767568);
  const coil = paint('Dark finned condenser coil', 0x414643);
  const wire = paint('Galvanized fan guard', 0x969b91, 0.58);
  const concrete = paint('Cast condenser pad', 0x989386, 0);
  const rubber = paint('Insulated suction line', 0x333734, 0);
  const copper = paint('Aged copper line', 0x966a4c, 0.42);
  function mesh(name, geometry, material, x, y, z) {
    const part = new THREE.Mesh(geometry, material);
    part.name = name;
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    group.add(part);
    return part;
  }
  function box(name, material, x, y, z, w, h, d) {
    return mesh(name, new THREE.BoxGeometry(w, h, d), material, x, y, z);
  }
  function verticalCylinder(name, material, x, y, z, radius, length) {
    return mesh(name, new THREE.CylinderGeometry(radius, radius, length, 32), material, x, y, z);
  }
  function line(name, material, points, radius) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x,y,z]) => new THREE.Vector3(x,y,z)));
    return mesh(name, new THREE.TubeGeometry(curve, points.length * 4, radius, 6, false), material, 0, 0, 0);
  }
  const base = 0.095, top = base + height, fanZ = -0.04;
  box('Concrete condenser pad', concrete, 0, 0.035, 0, padWidth, 0.07, padDepth);
  box('Condenser mounting runners', rubber, 0, 0.080, 0, width - 0.07, 0.030, depth - 0.06);
  box('Dark wraparound coil', coil, 0, base + height/2, 0, width - 0.023, height - 0.035, depth - 0.023);
  for (const y of [base + 0.024, top - 0.024]) {
    box('Folded cabinet rim', enamel, 0, y, 0, width, 0.048, depth);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box('Cabinet corner post', enamel, sx*(width/2 - 0.014), base + height/2,
      sz*(depth/2 - 0.015), 0.028, height - 0.05, 0.030);
  }
  for (let i=0; i<16; i++) {
    const y = base + 0.077 + i*(height - 0.15)/15;
    for (const side of [-1,1]) {
      const sideSlat = box('Stamped side louver', trim, side*(width/2 - 0.007), y, 0, 0.018, 0.022, depth - 0.055);
      sideSlat.rotation.z = side * 0.27;
      const endSlat = box('Stamped end louver', trim, 0, y, side*(depth/2 - 0.007), width - 0.05, 0.022, 0.018);
      endSlat.rotation.x = -side * 0.27;
    }
  }
  box('Screwed service panel', enamel, width/2 + 0.003, base + height/2, depth*0.28, 0.016, height - 0.085, 0.15);
  for (const dy of [-0.26,0.26]) for (const dz of [-0.055,0.055]) {
    const screw = verticalCylinder('Service panel screw',wire,width/2+0.012,base+height/2+dy,depth*0.28+dz,0.006,0.006);
    screw.rotation.z = Math.PI/2;
  }
  verticalCylinder('Recessed dark fan well',coil,0,top+0.001,fanZ,0.246,0.008);
  for (let i=0; i<4; i++) {
    const angle = i * Math.PI/2;
    const blade = mesh('Pitched fan blade', new THREE.SphereGeometry(1,12,6), trim,
      0.116*Math.cos(angle),top+0.012,fanZ+0.116*Math.sin(angle));
    blade.scale.set(0.109,0.008,0.044);
    blade.rotation.order = 'YXZ';
    blade.rotation.y = -angle + 0.21;
    blade.rotation.x = 0.14;
  }
  verticalCylinder('Fan hub',trim,0,top+0.023,fanZ,0.052,0.032);
  for (const radius of [0.066,0.098,0.13,0.162,0.194,0.226,0.247]) {
    mesh('Concentric fan guard ring',new THREE.TorusGeometry(radius,0.004,5,48),wire,0,top+0.050,fanZ).rotation.x = Math.PI/2;
  }
  for (let i=0; i<4; i++) {
    box('Fan guard cross wire',wire,0,top+0.054,fanZ,0.503,0.006,0.007).rotation.y=i*Math.PI/4;
  }
  // The line set and disconnect were visible from the rear of the passage.
  const wall = -offset;
  for (const [material, radius, dx] of [[rubber,0.020,0],[copper,0.008,-0.045]]) {
    line('Condenser line set',material,[[dx,0.19,-depth/2],[dx,0.16,-depth/2-0.11],
      [wall+0.10,0.16,-depth/2-0.15+dx],[wall+0.059,0.27,-depth/2-0.15+dx],[wall,0.30,-depth/2-0.15+dx]],radius);
  }
  const disconnectZ = depth/2 + 0.17;
  box('Disconnect enclosure',trim,wall+0.047,1.02,disconnectZ,0.088,0.235,0.147);
  box('Disconnect rain hood',enamel,wall+0.052,1.14,disconnectZ,0.102,0.022,0.163);
  line('Flexible electrical whip',coil,[[wall+0.045,0.91,disconnectZ],[wall+0.058,0.48,disconnectZ],
    [wall+0.10,0.27,depth/2+0.07],[-width/2,0.32,depth*0.40]],0.012);

  const cx = group.position.x;
  const collider = {name:group.name, type:'equipment', minX:cx-padWidth/2, maxX:cx+padWidth/2,
    minZ:z-padDepth/2, maxZ:z+padDepth/2, minY:ground,maxY:ground+top+0.058};
  return {group, collider};
}
