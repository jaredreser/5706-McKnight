import {buildEastFence} from './east-fence.js';

/**
 * Exterior ground surfaces and period planting. All coordinates are metres.
 * x points east, z points south toward the street, and y points upward.
 * Plan geometry comes from site.js; this module does not rescale the parcel.
 */
export function buildGrounds(THREE, site, mats = {}) {
  const group = new THREE.Group();
  group.name = 'grounds';
  const colliders = [];
  const Y = site.yardHeight ?? 0.15;
  const roadY = site.roadY ?? 0;
  const lot = site.lot;
  const street = site.street;
  const sidewalk = site.sidewalk;
  const berm = site.berm;
  const house = site.house;
  const main = house.main;
  const point = p => Array.isArray(p) ? {x: p[0], z: p[1]} : p;
  const material = (key, color, extra = {}) => mats[key] || new THREE.MeshStandardMaterial({color, roughness: 0.94, ...extra});
  const grass = material('grass', 0x71934a);
  const concrete = material('concrete', 0xb9b5a5);
  const soil = material('soil', 0x675240);
  const wood = material('wood', 0xa59c86);
  const bark = material('bark', 0x756048);
  const foliage = material('leaf', 0x527443, {side: THREE.DoubleSide});
  const leafMat = foliage.clone();
  leafMat.side = THREE.DoubleSide;
  leafMat.roughness = 1;
  const pavement = concrete.clone();
  pavement.color.multiplyScalar(0.86);
  pavement.roughness = 0.98;
  const roadMat = (mats.asphalt || concrete).clone();
  roadMat.color.multiplyScalar(0.98);
  roadMat.roughness = 0.99;
  const curbMat = concrete.clone();
  curbMat.color.multiplyScalar(1.06);
  curbMat.side=THREE.DoubleSide;
  const jointMat = new THREE.MeshStandardMaterial({color: 0x8c897c, roughness: 1});
  const narrowJointMat = new THREE.MeshStandardMaterial({color: 0x858174, roughness: 1});
  let seed = 5706;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

  function worldUV(geometry, scale = 1) {
    const position = geometry.attributes.position;
    const uv = new Float32Array(position.count * 2);
    for (let i = 0; i < position.count; i++) {
      uv[i * 2] = position.getX(i) * scale;
      uv[i * 2 + 1] = position.getZ(i) * scale;
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return geometry;
  }

  function polygon(points, height, mat, name, holes = []) {
    const shape = new THREE.Shape();
    const p = points.map(point);
    shape.moveTo(p[0].x, -p[0].z);
    for (let i = 1; i < p.length; i++) shape.lineTo(p[i].x, -p[i].z);
    shape.closePath();
    for (const holePoints of holes) {
      if (holePoints.length < 3) continue;
      const hole = new THREE.Path();
      hole.moveTo(holePoints[0].x, -holePoints[0].z);
      for (let i = 1; i < holePoints.length; i++) hole.lineTo(holePoints[i].x, -holePoints[i].z);
      hole.closePath();
      shape.holes.push(hole);
    }
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(-Math.PI / 2);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, typeof height === 'function' ? height(pos.getX(i), pos.getZ(i)) : height);
    }
    geometry.computeVertexNormals();
    worldUV(geometry);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name;
    if(mat===grass||mat===roadMat||/^street-(center|slab)-joint$/.test(name))mesh.userData.keepColor=true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  function rect(x0, x1, z0, z1, height, mat, name) {
    return polygon([[x0,z0], [x1,z0], [x1,z1], [x0,z1]], height, mat, name);
  }

  function box(width, height, depth, x, y, z, mat, name) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
    mesh.position.set(x,y,z);
    mesh.name = name || '';
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  const drivewayPoints = (site.driveway.points || site.driveway.polygon).map(point);
  const walkwayPoints = site.walkway.points.map(point);
  const walkWidth = site.walkway.width ?? 1.0;
  const curve = new THREE.CatmullRomCurve3(walkwayPoints.map(p => new THREE.Vector3(p.x,0,p.z)),false,'centripetal');
  const walkSections = 90;
  const walkLeft = [], walkRight = [];
  for (let i=0;i<=walkSections;i++) {
    const p=curve.getPoint(i/walkSections), tangent=curve.getTangent(i/walkSections).normalize();
    const nx=-tangent.z*walkWidth/2, nz=tangent.x*walkWidth/2;
    walkLeft.push({x:p.x+nx,z:p.z+nz});
    walkRight.push({x:p.x-nx,z:p.z-nz});
  }
  const context=site.neighborhood;
  const contextPaving=(context?.paving||[]).map(p=>({...p,points:p.points.map(point)}));
  const junction=context?.junction;
  const pavingPolygons=[drivewayPoints,[...walkLeft,...walkRight.reverse()],...contextPaving.map(p=>p.points),...(context?.junctionLawnCut?[context.junctionLawnCut.map(point)]:[])];
  function clipPolygon(points,x0,x1,z0,z1) {
    let result=points.map(p=>({...p}));
    for(const [axis,bound,greater] of [['x',x0,true],['x',x1,false],['z',z0,true],['z',z1,false]]) {
      if(!result.length)break;
      const input=result;result=[];
      for(let i=0;i<input.length;i++) {
        const a=input[i],b=input[(i+1)%input.length];
        const insideA=greater?a[axis]>=bound:a[axis]<=bound;
        const insideB=greater?b[axis]>=bound:b[axis]<=bound;
        if(insideA)result.push(a);
        if(insideA!==insideB) {
          const t=(bound-a[axis])/(b[axis]-a[axis]);
          result.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
        }
      }
    }
    return result;
  }
  function lawnRect(x0,x1,z0,z1,height,name) {
    // Tiny interior offsets keep these true holes for triangulation while leaving
    // less than a millimetre of turf at the roadway opening. Ramps stay unobscured.
    const holes=pavingPolygons.map(p=>clipPolygon(p,x0+0.0005,x1-0.0005,z0+0.0005,z1-0.0005)).filter(p=>p.length>=3);
    return polygon([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],height,grass,name,holes);
  }
  function lawnBand(x0,x1,z0,z1,height,name){
    // Near-full-depth driveway holes are numerically fragile when many of
    // them share one very long, narrow verge. Small independent turf panels
    // keep every curb ramp open; they are merged to one draw call afterward.
    const intervals=pavingPolygons.map(p=>clipPolygon(p,x0+.0005,x1-.0005,z0+.0005,z1-.0005)).filter(p=>p.length>=3).map(p=>[Math.min(...p.map(v=>v.x)),Math.max(...p.map(v=>v.x))]).sort((a,b)=>a[0]-b[0]);
    const merged=[];for(const interval of intervals){const last=merged.at(-1);if(last&&interval[0]<=last[1])last[1]=Math.max(last[1],interval[1]);else merged.push([...interval]);}
    if(!merged.length)return rect(x0,x1,z0,z1,height,grass,name);
    const cuts=[x0,...merged.slice(1).map((p,i)=>(merged[i][1]+p[0])/2),x1];
    for(let i=0;i<cuts.length-1;i++)lawnRect(cuts[i],cuts[i+1],z0,z1,height,name);
  }

  // The wider block retains the measured parcel at its original coordinates.
  const roadX0 = street.x0 ?? -50;
  const roadX1 = street.x1 ?? 50;
  const groundX0 = Math.min(roadX0 - 40, lot.x0 - 50);
  const groundX1 = Math.max(roadX1 + 40, lot.x1 + 50);
  lawnRect(groundX0, groundX1, lot.z0 - 65, street.z0, Y, 'north-lawn');
  lawnRect(groundX0, groundX1, street.z1, street.z1 + 70, Y, 'south-lawn');
  rect(groundX0, groundX1, street.z0, street.z1, roadY + 0.002, roadMat, 'McKnight-Street');
  for(const p of context?.junctionPaving||[])polygon(p,roadY+.0025,roadMat,'approximate-Landsdowne-junction');

  // Concrete expansion joints follow the road, without an invented painted line.
  const streetMiddle = (street.z0 + street.z1) / 2;
  rect(groundX0, groundX1, streetMiddle - 0.008, streetMiddle + 0.008, roadY + 0.006, jointMat, 'street-center-joint');
  for (let x = Math.floor(groundX0 / 4.8) * 4.8; x < groundX1; x += 4.8) {
    rect(x - 0.007, x + 0.007, street.z0 + 0.13, street.z1 - 0.13, roadY + 0.007, jointMat, 'street-slab-joint');
  }

  // The grass verge separates the narrow sidewalk and rolled curb. Paving cuts
  // continue through it, including the descending driveway and footpath ramps.
  if (berm && berm.z1 > berm.z0) {
    lawnBand(groundX0,groundX1,berm.z0,berm.z1,Y+0.002,'grass-berm');
  }

  const sidewalkY = Y + 0.024;
  const crossX0=junction?junction.x-junction.width/2:Infinity,crossX1=junction?junction.x+junction.width/2:Infinity;
  const pavementRuns=junction?[[groundX0,crossX0-2.34],[crossX1+2.34,groundX1]]:[[groundX0,groundX1]];
  for(const [a,b]of pavementRuns)rect(a,b,sidewalk.z0,sidewalk.z1,sidewalkY,concrete,'public-sidewalk');
  for (let x = Math.floor(groundX0 / 1.55) * 1.55; x < groundX1; x += 1.55) {
    if(junction&&x>crossX0-2.34&&x<crossX1+2.34)continue;
    rect(x - 0.004, x + 0.004, sidewalk.z0, sidewalk.z1, sidewalkY + 0.003, narrowJointMat, 'sidewalk-expansion-joint');
  }
  // The narrow vertical slab edge makes the sidewalk readable at walking height.
  for(const [a,b]of pavementRuns)for(const z of [sidewalk.z0,sidewalk.z1])box(b-a,.035,.025,(a+b)/2,Y+.006,z,concrete,'sidewalk-slab-edge');
  if(context){
    const opposite=context.oppositeSidewalk;
    lawnBand(groundX0,groundX1,context.oppositeBerm.z0,context.oppositeBerm.z1,Y+.002,'opposite-grass-berm');
    for(const [a,b]of pavementRuns){
      rect(a,b,opposite.z0,opposite.z1,sidewalkY,concrete,'neighborhood-opposite-sidewalk');
      for(const z of [opposite.z0,opposite.z1])box(b-a,.035,.025,(a+b)/2,Y+.006,z,concrete,'neighborhood-sidewalk-edge');
    }
    for(let x=Math.floor(groundX0/1.55)*1.55;x<groundX1;x+=1.55)if(!junction||x<=crossX0-2.34||x>=crossX1+2.34)rect(x-.004,x+.004,opposite.z0,opposite.z1,sidewalkY+.003,narrowJointMat,'sidewalk-expansion-joint');
    for(const p of contextPaving){
      if(p.type==='walkway'){polygon(p.points,Y+.018,pavement,'neighborhood-paving-'+p.id);continue;}
      const elevation=(_x,z)=>roadY+.008+(Y+.018-roadY-.008)*THREE.MathUtils.clamp((z-p.curbZ)/(p.walkRoadEdge-p.curbZ),0,1);
      const x0=Math.min(...p.points.map(v=>v.x))-1,x1=Math.max(...p.points.map(v=>v.x))+1;
      const low=Math.min(...p.points.map(v=>v.z)),high=Math.max(...p.points.map(v=>v.z));
      const ramp=clipPolygon(p.points,x0,x1,Math.min(p.curbZ,p.walkRoadEdge),Math.max(p.curbZ,p.walkRoadEdge));
      const level=clipPolygon(p.points,x0,x1,p.side==='north'?low:p.walkRoadEdge,p.side==='north'?p.walkRoadEdge:high);
      if(ramp.length>=3)polygon(ramp,elevation,pavement,'neighborhood-paving-'+p.id+'-ramp');
      if(level.length>=3)polygon(level,Y+.018,pavement,'neighborhood-paving-'+p.id+'-level');
    }
    if(junction){
      for(const [a,b]of [[crossX0-3.41,crossX0-2.34],[crossX1+2.34,crossX1+3.41]])for(const [z0,z1]of [[junction.z0,sidewalk.z1],[opposite.z0,junction.z1]]){
        rect(a,b,z0,z1,sidewalkY,concrete,'neighborhood-junction-sidewalk');
        for(let z=Math.ceil(z0/1.55)*1.55;z<z1;z+=1.55)rect(a,b,z-.004,z+.004,sidewalkY+.003,narrowJointMat,'sidewalk-expansion-joint');
      }
    }
  }

  const drivewayHeight = (_x,z) => {
    const t = THREE.MathUtils.clamp((street.z0 - z) / Math.max(0.1,street.z0-sidewalk.z1), 0, 1);
    return roadY + 0.008 + (Y + 0.018 - roadY - 0.008) * t;
  };
  polygon(drivewayPoints, drivewayHeight, pavement, 'west-driveway-and-garage-apron');

  function spansAtZ(points, z) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i+1)%points.length];
      if ((a.z <= z && b.z > z) || (b.z <= z && a.z > z)) xs.push(a.x + (z-a.z)*(b.x-a.x)/(b.z-a.z));
    }
    xs.sort((a,b) => a-b);
    return xs;
  }
  const driveMinZ = Math.min(...drivewayPoints.map(p => p.z));
  for (let z = driveMinZ + 2.6; z < street.z0 - 0.3; z += 2.6) {
    if (z > sidewalk.z0 - 0.1 && z < sidewalk.z1 + 0.1) continue;
    const spans = spansAtZ(drivewayPoints,z);
    for (let i=0;i+1<spans.length;i+=2) {
      rect(spans[i]+0.02,spans[i+1]-0.02,z-0.004,z+0.004,drivewayHeight(0,z)+0.004,narrowJointMat,'driveway-expansion-joint');
    }
  }

  // Curved front approach. Each cross section is the same physical width.
  const walkPositions = [], walkIndices = [], walkUV = [];
  function walkHeight(z) {
    if (z <= sidewalk.z1) return sidewalkY + 0.004;
    const t = THREE.MathUtils.clamp((street.z0 - z) / Math.max(0.1,street.z0-sidewalk.z1),0,1);
    return roadY + 0.012 + (sidewalkY + 0.004 - roadY - 0.012) * t;
  }
  for (let i=0;i<=walkSections;i++) {
    const t=i/walkSections;
    const p=curve.getPoint(t), tangent=curve.getTangent(t).normalize();
    const nx=-tangent.z*walkWidth/2, nz=tangent.x*walkWidth/2;
    walkPositions.push(p.x+nx,walkHeight(p.z+nz),p.z+nz,p.x-nx,walkHeight(p.z-nz),p.z-nz);
    walkUV.push(0,t*curve.getLength(),1,t*curve.getLength());
    if(i<walkSections) { const a=i*2; walkIndices.push(a,a+2,a+1,a+1,a+2,a+3); }
  }
  const walkGeometry=new THREE.BufferGeometry();
  walkGeometry.setAttribute('position',new THREE.Float32BufferAttribute(walkPositions,3));
  walkGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(walkUV,2));
  walkGeometry.setIndex(walkIndices);
  walkGeometry.computeVertexNormals();
  const walkMesh=new THREE.Mesh(walkGeometry,pavement);
  walkMesh.material=walkMesh.material.clone();
  walkMesh.material.side=THREE.DoubleSide;
  walkMesh.name='curved-front-walk';
  walkMesh.receiveShadow=true;
  group.add(walkMesh);
  const walkLength=curve.getLength();
  for(let distance=1.9;distance<walkLength;distance+=1.9) {
    const t=distance/walkLength;
    const p=curve.getPoint(t), tangent=curve.getTangent(t).normalize();
    const nx=-tangent.z*walkWidth/2, nz=tangent.x*walkWidth/2;
    const a=new THREE.Vector3(p.x+nx,walkHeight(p.z+nz)+0.004,p.z+nz);
    const b=new THREE.Vector3(p.x-nx,walkHeight(p.z-nz)+0.004,p.z-nz);
    const lineGeometry=new THREE.BufferGeometry().setFromPoints([a,b]);
    const line=new THREE.Line(lineGeometry,new THREE.LineBasicMaterial({color:0x8a8779}));
    line.name='front-walk-joint';
    group.add(line);
  }

  // IMG_0032 shows a narrow concrete strip between the rear brickwork and
  // lawn. The width and hidden return are estimates within the existing court.
  // Keep it nearly flush with the lawn, with no raised walking barrier.
  let rearCourtyardPaving=null;
  if(house.westWing&&house.eastWing){
    const inset=house.wallInset??.34;
    const x0=house.westWing.x1-inset,x1=house.eastWing.x0+inset;
    const wallZ=main.z0+inset,returnZ=house.westWing.z0+inset;
    const width=.86,top=Y+.002,utilityWest=main.x0+inset;
    const points=[[utilityWest,returnZ-width],[x0+width,returnZ-width],
      [x0+width,wallZ-width],[x1,wallZ-width],[x1,wallZ],[x0,wallZ],
      [x0,returnZ],[utilityWest,returnZ]];
    const mat=concrete.clone();mat.name='Photographed pale weathered rear concrete';
    mat.color.set(0xb9b6a5);mat.roughness=.98;
    polygon(points,top,mat,'photographed-rear-courtyard-concrete');
    box(x1-x0-width,.018,.018,(x0+width+x1)/2,top-.010,wallZ-width,
      mat,'rear-courtyard-low-lawn-edge');
    box(.018,.018,wallZ-returnZ,x0+width,top-.010,(returnZ+wallZ)/2-width,
      mat,'rear-courtyard-return-low-edge');
    box(x0+width-utilityWest,.018,.018,(utilityWest+x0+width)/2,top-.010,returnZ-width,
      mat,'rear-courtyard-utility-low-edge');
    for(const x of [x0+1.75,x0+3.45])rect(x-.003,x+.003,wallZ-width+.006,wallZ-.008,
      top+.001,narrowJointMat,'rear-courtyard-fine-expansion-joint');
    rect(x0+.008,x0+width-.008,returnZ+1.32-.003,returnZ+1.32+.003,
      top+.001,narrowJointMat,'rear-courtyard-fine-return-joint');
    rect(utilityWest+2.10-.003,utilityWest+2.10+.003,returnZ-width+.008,returnZ-.008,
      top+.001,narrowJointMat,'rear-courtyard-utility-fine-joint');
    rearCourtyardPaving={sourcePhoto:'IMG_0032.jpeg',points,width,top,
      heightAboveLawn:.002,walkingCollision:false,
      note:'The photo establishes a narrow light concrete margin beside the rear wall. The inferred 0.86 m strip follows the existing court and meets the photo-confirmed kitchen and utility doors. Concealed extent and joints are estimates.'};
  }

  // Rolled curbs are extruded along x, interrupted at the driveway and footpath.
  // Cross section rises from roadway to the grass without a square concrete wall.
  const driveAtCurb=spansAtZ(drivewayPoints,street.z0-0.03);
  const walkAtCurb=walkwayPoints.reduce((best,p)=>Math.abs(p.z-street.z0)<Math.abs(best.z-street.z0)?p:best,walkwayPoints[0]);
  const openings=[];
  for(let i=0;i+1<driveAtCurb.length;i+=2) openings.push([driveAtCurb[i]-0.18,driveAtCurb[i+1]+0.18]);
  openings.push([walkAtCurb.x-walkWidth/2-0.05,walkAtCurb.x+walkWidth/2+0.05]);
  for(const p of contextPaving.filter(p=>p.side==='north'&&p.type==='driveway')){const span=spansAtZ(p.points,street.z0-.03);for(let i=0;i+1<span.length;i+=2)openings.push([span[i]-.08,span[i+1]+.08]);}
  if(junction)openings.push([crossX0-junction.cornerRadius,crossX1+junction.cornerRadius]);
  openings.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const opening of openings) {
    const prev=merged[merged.length-1];
    if(prev && opening[0]<prev[1]) prev[1]=Math.max(prev[1],opening[1]); else merged.push([...opening]);
  }
  function curbSegment(x0,x1,z,reverse=false) {
    if(x1-x0<0.025)return;
    const profile=[[-0.22,Y+0.002],[-0.10,Y+0.008],[-0.035,Y-0.012],[0.035,roadY+0.062],[0.14,roadY+0.018],[0.28,roadY+0.008]];
    const positions=[],indices=[];
    for(const x of [x0,x1])for(const [offset,height]of profile)positions.push(x,height,z+(reverse?-offset:offset));
    for(let i=0;i<profile.length-1;i++) { const a=i,b=i+1,c=i+profile.length,d=c+1;if(reverse)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c); }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    worldUV(geometry);
    const mesh=new THREE.Mesh(geometry,curbMat);mesh.name='rolled-curb';mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
  }
  let cursor=groundX0;
  for(const [a,b]of merged){curbSegment(cursor,a,street.z0);cursor=b;}
  curbSegment(cursor,groundX1,street.z0);
  const southOpenings=[];
  for(const p of contextPaving.filter(p=>p.side==='south'&&p.type==='driveway')){const span=spansAtZ(p.points,street.z1+.03);for(let i=0;i+1<span.length;i+=2)southOpenings.push([span[i]-.08,span[i+1]+.08]);}
  if(junction)southOpenings.push([crossX0-junction.cornerRadius,crossX1+junction.cornerRadius]);
  southOpenings.sort((a,b)=>a[0]-b[0]);cursor=groundX0;
  for(const [a,b]of southOpenings){if(a>cursor)curbSegment(cursor,a,street.z1,true);cursor=Math.max(cursor,b);}
  curbSegment(cursor,groundX1,street.z1,true);
  if(junction){
    const profile=[[-.22,Y+.002],[-.10,Y+.008],[-.035,Y-.012],[.035,roadY+.062],[.14,roadY+.018],[.28,roadY+.008]];
    function curvedCurb(samples){
      const positions=[],indices=[];
      for(const [x,z,nx,nz]of samples)for(const [offset,y]of profile)positions.push(x+nx*offset,y,z+nz*offset);
      for(let s=0;s<samples.length-1;s++)for(let j=0;j<profile.length-1;j++){const a=s*profile.length+j,b=a+1,c=a+profile.length,d=c+1;indices.push(a,b,c,b,d,c);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();worldUV(g);
      const mesh=new THREE.Mesh(g,curbMat);mesh.name='rolled-curb';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    }
    const r=junction.cornerRadius;
    for(const [x,normal]of [[crossX0,1],[crossX1,-1]])for(const [a,b]of [[junction.z0,street.z0-r],[street.z1+r,junction.z1]])curvedCurb([[x,a,normal,0],[x,b,normal,0]]);
    for(const [cx,cz,a,b]of [[crossX0-r,street.z0-r,0,Math.PI/2],[crossX1+r,street.z0-r,Math.PI/2,Math.PI],[crossX0-r,street.z1+r,-Math.PI/2,0],[crossX1+r,street.z1+r,Math.PI,Math.PI*1.5]]){
      const samples=[];for(let i=0;i<=16;i++){const angle=a+(b-a)*i/16,nx=Math.cos(angle),nz=Math.sin(angle);samples.push([cx+r*nx,cz+r*nz,nx,nz]);}curvedCurb(samples);
    }
  }

  // The 1982 hammock photograph shows a red-brown, horizontal woven rear
  // fence. New IMG_0023/0024 show the east boundary's natural vertical
  // boards and clipped tops; they do not change the north woven fence.
  // The aerial-derived parcel edges and collision boundaries stay fixed.
  const fenceHeight=site.fenceHeight??1.6;
  const eastFront=site.fenceEastFrontZ ?? main.z1-house.porchDepth;
  const westFront=site.fenceWestFrontZ ?? main.z1-house.porchDepth;
  const fenceSegments=[
    [lot.x0,lot.z0,lot.x1,lot.z0],
    [lot.x0,lot.z0,lot.x0,westFront],
    [lot.x1,lot.z0,lot.x1,eastFront]
  ];
  if(site.fences) {
    fenceSegments.length=0;
    for(const f of site.fences)fenceSegments.push([f.x0,f.z0,f.x1,f.z1]);
  }
  const boardTransforms=[],postTransforms=[],wovenTransforms=[],wovenPosts=[],rails=[];
  const rearFence=wood.clone();rearFence.name='Red-brown woven rear fence';
  rearFence.color.set(0xcd866b);rearFence.roughness=.97;
  const rearPost=rearFence.clone();rearPost.name='Rear fence dark cedar uprights';rearPost.color.set(0xb6745b);
  const dummy=new THREE.Object3D();
  for(const [x0,z0,x1,z1] of fenceSegments) {
    const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz),count=Math.max(1,Math.ceil(length/0.13));
    const yaw=Math.atan2(-dz,dx);
    const posts=Math.ceil(length/2.35);
    const isRear=Math.abs(z0-lot.z0)<.01&&Math.abs(z1-lot.z0)<.01;
    const isEast=Math.abs(x0-lot.x1)<.01&&Math.abs(x1-lot.x1)<.01;
    if(isEast){
      group.add(buildEastFence(THREE,{x:lot.x1,z0,z1,groundY:Y,height:fenceHeight}));
      colliders.push({minX:Math.min(x0,x1)-0.075,maxX:Math.max(x0,x1)+0.075,minZ:Math.min(z0,z1)-0.075,maxZ:Math.max(z0,z1)+0.075,minY:Y,maxY:Y+fenceHeight,type:'fence'});
      continue;
    }
    if(isRear){
      const courses=8,slices=8,ux=dx/length,uz=dz/length,nx=-uz,nz=ux;
      const courseStep=(fenceHeight-.04)/courses;
      for(let bay=0;bay<posts;bay++){
        const start=bay/posts*length,span=length/posts;
        // Alternating courses bow gently around the intermediate uprights.
        for(let row=0;row<courses;row++)for(let section=0;section<slices;section++){
          const ta=section/slices,tb=(section+1)/slices,sign=row%2?1:-1;
          const da=sign*.039*Math.cos(ta*Math.PI*2),db=sign*.039*Math.cos(tb*Math.PI*2);
          const ax=x0+ux*(start+span*ta)+nx*da,az=z0+uz*(start+span*ta)+nz*da;
          const bx=x0+ux*(start+span*tb)+nx*db,bz=z0+uz*(start+span*tb)+nz*db;
          dummy.position.set((ax+bx)/2,Y+.04+(row+.5)*courseStep,(az+bz)/2);
          dummy.rotation.set(0,Math.atan2(-(bz-az),bx-ax),0);
          dummy.scale.set(Math.hypot(bx-ax,bz-az)+.003,courseStep-.018,.024);
          dummy.updateMatrix();wovenTransforms.push(dummy.matrix.clone());
        }
        const t=(bay+.5)/posts;
        dummy.position.set(x0+dx*t,Y+fenceHeight/2,z0+dz*t);
        dummy.rotation.set(0,yaw,0);dummy.scale.set(.05,fenceHeight,.045);
        dummy.updateMatrix();wovenPosts.push(dummy.matrix.clone());
      }
    }else{
      for(let i=0;i<count;i++) {
        const t=(i+0.5)/count;
        dummy.position.set(x0+dx*t,Y+fenceHeight/2,z0+dz*t);
        dummy.rotation.set(0,yaw,0);
        dummy.scale.set(length/count-0.006,fenceHeight+(random()-0.5)*0.018,0.028);
        dummy.updateMatrix();boardTransforms.push(dummy.matrix.clone());
      }
    }
    for(let i=0;i<=posts;i++) {
      const t=i/posts;
      dummy.position.set(x0+dx*t,Y+fenceHeight/2+0.015,z0+dz*t);
      dummy.rotation.set(0,yaw,0);dummy.scale.set(0.085,fenceHeight+0.07,0.085);dummy.updateMatrix();
      (isRear?wovenPosts:postTransforms).push(dummy.matrix.clone());
    }
    for(const railHeight of isRear?[]:[0.36,1.17]) {
      const rail=box(length,0.075,0.045,(x0+x1)/2,Y+railHeight,(z0+z1)/2,wood,'fence-rail');rail.rotation.y=yaw;rails.push(rail);
    }
    colliders.push({minX:Math.min(x0,x1)-0.075,maxX:Math.max(x0,x1)+0.075,minZ:Math.min(z0,z1)-0.075,maxZ:Math.max(z0,z1)+0.075,minY:Y,maxY:Y+fenceHeight,type:'fence'});
  }
  const unitBox=new THREE.BoxGeometry(1,1,1);
  if(wovenTransforms.length){
    const horizontalGrain=unitBox.clone(),uv=horizontalGrain.attributes.uv;
    for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v,u);}
    const boards=new THREE.InstancedMesh(horizontalGrain,rearFence,wovenTransforms.length),tint=new THREE.Color();
    wovenTransforms.forEach((matrix,i)=>{boards.setMatrixAt(i,matrix);const variation=.90+((Math.floor(i/8)*17)%13)/130;tint.setRGB(variation,variation*.98,variation*.95);boards.setColorAt(i,tint);});
    boards.name='backyard-rear-woven-fence';boards.castShadow=true;boards.receiveShadow=true;group.add(boards);
    const posts=new THREE.InstancedMesh(unitBox,rearPost,wovenPosts.length);
    wovenPosts.forEach((matrix,i)=>posts.setMatrixAt(i,matrix));posts.name='woven-fence-uprights';posts.castShadow=true;posts.receiveShadow=true;group.add(posts);
  }
  if(boardTransforms.length) {
    const boards=new THREE.InstancedMesh(unitBox,wood,boardTransforms.length);
    const tint=new THREE.Color();
    boardTransforms.forEach((matrix,i)=>{boards.setMatrixAt(i,matrix);tint.setRGB(0.87+random()*0.13,0.86+random()*0.12,0.82+random()*0.15);boards.setColorAt(i,tint);});
    boards.name='backyard-fence-boards';boards.castShadow=true;boards.receiveShadow=true;group.add(boards);
  }
  if(postTransforms.length) {
    const posts=new THREE.InstancedMesh(unitBox,wood,postTransforms.length);
    postTransforms.forEach((m,i)=>posts.setMatrixAt(i,m));posts.name='fence-posts';posts.castShadow=true;posts.receiveShadow=true;group.add(posts);
  }

  // IMG_0031 and IMG_0033 show a continuous spreading evergreen hedge with
  // layered, upswept pointed foliage. They do not establish a botanical species
  // or measured height. Keep the established beds and door gap, and replace the
  // isolated rounded crown interpretation with overlapping branching sprays.
  const doorX=house.frontDoorX ?? (main.x0+(main.x1-main.x0)*0.59);
  const plantingZ=main.z1+0.23;
  const bedMin=main.x0+0.55,bedMax=main.x1-0.55;
  const bedGap=0.8;
  if(doorX-bedGap>bedMin)rect(bedMin,doorX-bedGap,main.z1-0.12,main.z1+0.78,Y+0.007,soil,'west-foundation-bed');
  if(doorX+bedGap<bedMax)rect(doorX+bedGap,bedMax,main.z1-0.12,main.z1+0.78,Y+0.007,soil,'east-foundation-bed');
  const shrubMatrices=[],shrubLeaves=[],shrubStems=[];
  const maxShrubHeight=site.shrubs?.height??site.shrubHeight??1.25;
  const shrubWidth=site.shrubs?.width??0.98,shrubDepth=site.shrubs?.depth??0.86;
  let shrubSeed=57060031;
  const shrubRandom=()=>{shrubSeed=(Math.imul(shrubSeed,1664525)+1013904223)>>>0;return shrubSeed/4294967296;};
  const shrubBaseMat=leafMat.clone();shrubBaseMat.name='Photographed layered evergreen hedge shaded foliage';shrubBaseMat.color.setHex(0x4b6048);
  const shrubTipMat=leafMat.clone();shrubTipMat.name='Photographed pointed evergreen hedge sprays';shrubTipMat.color.setHex(0x60765b);
  // Small, unevenly overlapping foliage tufts provide volume. A single broad
  // smooth bough reads as a row of arrows; separate narrow tufts leave a soft,
  // broken outline for the needle-like sprays instead.
  const branchPositions=[],branchIndices=[];
  function foliageTuft(from,to,radius){
    const axis=to.clone().sub(from).normalize(),across=new THREE.Vector3(-axis.z,0,axis.x).normalize(),up=new THREE.Vector3().crossVectors(across,axis).normalize();
    const offset=branchPositions.length/3,sides=5;
    for(let ring=0;ring<3;ring++){
      const t=[0,.40,1][ring],r=[radius*.38,radius,.0009][ring],center=from.clone().lerp(to,t);
      for(let side=0;side<sides;side++){
        const angle=side*Math.PI*2/sides,point=center.clone().addScaledVector(across,Math.cos(angle)*r).addScaledVector(up,Math.sin(angle)*r*.72);
        branchPositions.push(...point.toArray());
      }
    }
    for(let ring=0;ring<2;ring++)for(let side=0;side<sides;side++){
      const a=offset+ring*sides+side,b=offset+ring*sides+(side+1)%sides,c=a+sides,d=b+sides;
      branchIndices.push(a,c,b,b,c,d);
    }
  }
  for(let i=0;i<5;i++)for(const side of [-1,0,1]){
    const t=.035+i*.166+(shrubRandom()-.5)*.045,reach=.035+shrubRandom()*.055;
    const from=new THREE.Vector3(t,.035*t*t+(shrubRandom()-.5)*.025,side*(.016+shrubRandom()*.032));
    const to=from.clone().add(new THREE.Vector3(.15+shrubRandom()*.11,.008+shrubRandom()*.028,side*reach));
    foliageTuft(from,to,.020+shrubRandom()*.014);
  }
  const shrubGeometry=new THREE.BufferGeometry();shrubGeometry.setAttribute('position',new THREE.Float32BufferAttribute(branchPositions,3));shrubGeometry.setIndex(branchIndices);shrubGeometry.computeVertexNormals();
  const leafPositions=[];
  function pointedLeaf(a,b,width){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start).normalize();
    const side=new THREE.Vector3(-direction.z,0,direction.x).normalize().multiplyScalar(width);
    const center=start.clone().lerp(end,.42);center.y+=width*.7;
    const left=center.clone().add(side),right=center.clone().sub(side);
    leafPositions.push(...start.toArray(),...left.toArray(),...end.toArray(),...start.toArray(),...end.toArray(),...right.toArray());
  }
  for(let i=0;i<10;i++){
    const t=.025+i*.084+(shrubRandom()-.5)*.025,wing=(.045+.125*Math.sin(Math.PI*(i+1)/11))*(.70+shrubRandom()*.48);
    for(const side of [-1,1]){
      const start=new THREE.Vector3(t,.045*t*t,0),end=new THREE.Vector3(t+.10+shrubRandom()*.06,.045*(t+.135)**2+.008+shrubRandom()*.024,side*wing*(.80+shrubRandom()*.35));
      for(let j=0;j<5;j++){
        const at=start.clone().lerp(end,j/5),tip=at.clone().add(new THREE.Vector3(.065,.012+(j%2)*.004,side*(.040-j*.003)));
        pointedLeaf(at.toArray(),tip.toArray(),.008-j*.0005);
      }
      pointedLeaf(start.toArray(),end.toArray(),.011);
    }
    pointedLeaf([t,.045*t*t,0],[t+.13,.045*(t+.13)**2+.020,0],.012);
  }
  pointedLeaf([.86,.040,0],[1.07,.068,0],.014);
  const sprayGeometry=new THREE.BufferGeometry();sprayGeometry.setAttribute('position',new THREE.Float32BufferAttribute(leafPositions,3));sprayGeometry.computeVertexNormals();
  const sprayBoundsPositions=[shrubGeometry.attributes.position,sprayGeometry.attributes.position];
  const matrixPoint=new THREE.Vector3(),matrixBounds=new THREE.Box3();
  function fitSpray(matrix,lo,hi,height){
    matrixBounds.makeEmpty();
    for(const points of sprayBoundsPositions)for(let i=0;i<points.count;i++){
      matrixPoint.fromBufferAttribute(points,i).applyMatrix4(matrix);matrixBounds.expandByPoint(matrixPoint);
    }
    const limits=[[lo+.025,hi-.025],[Y+.025,Y+height],[main.z1-.10,main.z1+.765]];
    for(let axis=0;axis<3;axis++){
      const low=matrixBounds.min.getComponent(axis),high=matrixBounds.max.getComponent(axis),[lower,upper]=limits[axis];
      // The retained bed is wider than an individual spray; translating each
      // loose tip into it keeps the walkway and lawn edges exactly protected.
      const shift=low<lower?lower-low:high>upper?upper-high:0;matrix.elements[12+axis]+=shift;
    }
    return matrix;
  }
  function shrubStem(from,to,radius=.008){
    const direction=to.clone().sub(from);dummy.position.copy(from).add(to).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());dummy.scale.set(radius,direction.length(),radius);dummy.updateMatrix();shrubStems.push(dummy.matrix.clone());
  }
  for(const [lo,hi] of [[bedMin,doorX-bedGap],[doorX+bedGap,bedMax]]){
    if(hi-lo<.4)continue;
    const count=Math.max(1,Math.ceil((hi-lo)/(.67*shrubWidth/.98))),spacing=(hi-lo)/count;
    for(let plant=0;plant<count;plant++){
      const cx=lo+spacing*(plant+.5)+(shrubRandom()-.5)*spacing*.30,cz=plantingZ+(shrubRandom()-.5)*.17;
      const nearDoor=Math.abs(cx-doorX)<1.65,height=nearDoor?Math.min(maxShrubHeight,.95+shrubRandom()*.10):maxShrubHeight*(.89+shrubRandom()*.11);
      // Stagger each shoot independently rather than stacking four aligned
      // tiers. Irregular lengths, bearings and rolled sprays overlap into a
      // continuous hedge, with shorter growth beside the open entrance.
      for(let shoot=0;shoot<20;shoot++){
        const rise=(shoot+shrubRandom())/20,angle=shoot*2.399963+(shrubRandom()-.5)*1.2;
        const start=new THREE.Vector3(cx+(shrubRandom()-.5)*.12,Y+.035+rise*height*.73,cz+(shrubRandom()-.5)*.15);
        const reach=(.27+shrubRandom()*.43)*shrubWidth/.98;
        const end=start.clone().add(new THREE.Vector3(Math.cos(angle)*reach,height*(.07+shrubRandom()*.24),Math.sin(angle)*(.15+shrubRandom()*.20)*shrubDepth/.86));
        const direction=end.clone().sub(start),length=direction.length();
        dummy.position.copy(start);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),direction.normalize());
        dummy.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),(shrubRandom()-.5)*1.15));
        dummy.scale.set(length,.65+shrubRandom()*.45,.60+shrubRandom()*.65);dummy.updateMatrix();
        const matrix=fitSpray(dummy.matrix.clone(),lo,hi,height);shrubMatrices.push(matrix);shrubLeaves.push(matrix.clone());
        const a=new THREE.Vector3(.015,0,0).applyMatrix4(matrix),b=new THREE.Vector3(.82,.030,0).applyMatrix4(matrix);shrubStem(a,b,.0055);
      }
      for(const side of [-1,1])shrubStem(new THREE.Vector3(cx,Y+.015,cz),new THREE.Vector3(cx+side*.09,Y+height*.68,cz+.015),.010);
    }
  }
  if(shrubMatrices.length){
    const shrubs=new THREE.InstancedMesh(shrubGeometry,shrubBaseMat,shrubMatrices.length),tint=new THREE.Color();
    shrubMatrices.forEach((matrix,i)=>{shrubs.setMatrixAt(i,matrix);const variation=.88+shrubRandom()*.19;tint.setRGB(variation*.96,variation,variation*.98);shrubs.setColorAt(i,tint);});
    shrubs.name='low-period-shrubs';shrubs.castShadow=true;shrubs.receiveShadow=true;group.add(shrubs);
    const foliageDetail=new THREE.InstancedMesh(sprayGeometry,shrubTipMat,shrubLeaves.length);
    shrubLeaves.forEach((matrix,i)=>{foliageDetail.setMatrixAt(i,matrix);const variation=.86+shrubRandom()*.23;tint.setRGB(variation*.98,variation,variation*.96);foliageDetail.setColorAt(i,tint);});
    foliageDetail.name='natural-period-shrub-leaves';foliageDetail.castShadow=true;foliageDetail.receiveShadow=true;group.add(foliageDetail);
    const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.50,1,1,6),bark,shrubStems.length);
    shrubStems.forEach((matrix,i)=>stems.setMatrixAt(i,matrix));stems.name='foundation-shrub-woody-stems';stems.castShadow=true;group.add(stems);
  }

  // Preserve the established oak's deterministic shape when hedge detail changes.
  seed=1594294638;

  // A small oak sapling replaces the modern mature tree. Its total height is
  // normalized after modeling, so leaves cannot silently exceed the requested size.
  const sapling=site.sapling;
  let saplingEraModel=null;
  if(sapling) {
    const saplingGroup=new THREE.Group();saplingGroup.name='front-oak-sapling';
    const stemGeometry=new THREE.CylinderGeometry(0.48,0.72,1,7);
    const stems=[];
    function branch(a,b,radius) {
      const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),direction=bv.clone().sub(av);
      dummy.position.copy(av).add(bv).multiplyScalar(0.5);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());
      dummy.scale.set(radius,direction.length(),radius);dummy.updateMatrix();stems.push(dummy.matrix.clone());
    }
    branch([0,0,0],[0.012,0.69,-0.008],0.019);
    const leafShape=new THREE.Shape();
    leafShape.moveTo(0,-0.037);
    leafShape.bezierCurveTo(-0.009,-0.027,-0.025,-0.022,-0.013,-0.014);
    leafShape.bezierCurveTo(-0.03,-0.009,-0.028,0.002,-0.014,0.006);
    leafShape.bezierCurveTo(-0.025,0.017,-0.013,0.025,-0.006,0.021);
    leafShape.quadraticCurveTo(0,0.043,0.006,0.021);
    leafShape.bezierCurveTo(0.013,0.025,0.025,0.017,0.014,0.006);
    leafShape.bezierCurveTo(0.028,0.002,0.03,-0.009,0.013,-0.014);
    leafShape.bezierCurveTo(0.025,-0.022,0.009,-0.027,0,-0.037);
    const leafGeometry=new THREE.ShapeGeometry(leafShape,3);
    const leafTransforms=[];
    for(let i=0;i<12;i++) {
      const angle=i*2.39996;
      const h=0.27+i*0.035;
      const reach=0.13+(i<7?0.045:0.005);
      const tip=[Math.cos(angle)*reach,h+0.08,Math.sin(angle)*reach];
      branch([0.01,h,0],tip,0.0054);
      for(let j=0;j<6;j++) {
        const t=0.35+j*0.12;
        dummy.position.set(tip[0]*t+(random()-0.5)*0.035,h+(tip[1]-h)*t+(random()-0.5)*0.04,tip[2]*t+(random()-0.5)*0.035);
        dummy.rotation.set((random()-0.5)*1.6,angle+(random()-0.5),Math.sin(j*2)*0.6);
        dummy.scale.setScalar(0.75+random()*0.4);dummy.updateMatrix();leafTransforms.push(dummy.matrix.clone());
      }
    }
    const stemMesh=new THREE.InstancedMesh(stemGeometry,bark,stems.length);
    stems.forEach((m,i)=>stemMesh.setMatrixAt(i,m));stemMesh.castShadow=true;saplingGroup.add(stemMesh);
    const leaves=new THREE.InstancedMesh(leafGeometry,leafMat,leafTransforms.length);
    const tint=new THREE.Color();leafTransforms.forEach((m,i)=>{leaves.setMatrixAt(i,m);tint.setRGB(0.82+random()*0.18,0.9+random()*0.1,0.75+random()*0.25);leaves.setColorAt(i,tint);});leaves.castShadow=true;saplingGroup.add(leaves);
    // Keep instance bounds for rendering, but normalize using the actual
    // transformed vertices. Rotated leaf bounding boxes overestimate the
    // visible crown and would otherwise make the requested tree too small.
    stemMesh.computeBoundingBox();leaves.computeBoundingBox();
    saplingGroup.updateMatrixWorld(true);
    const bounds=new THREE.Box3(),instanceMatrix=new THREE.Matrix4(),vertexMatrix=new THREE.Matrix4(),vertex=new THREE.Vector3();
    for(const mesh of [stemMesh,leaves]){
      const position=mesh.geometry.attributes.position;
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,instanceMatrix);vertexMatrix.multiplyMatrices(mesh.matrixWorld,instanceMatrix);
        for(let j=0;j<position.count;j++)bounds.expandByPoint(vertex.fromBufferAttribute(position,j).applyMatrix4(vertexMatrix));
      }
    }
    const targetHeight=sapling.height??0.76;
    const factor=targetHeight/(bounds.max.y-bounds.min.y);
    const crownWidth=sapling.crownWidth??Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)*factor;
    const crownScale=crownWidth/Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z);
    saplingGroup.scale.set(crownScale,factor,crownScale);
    saplingGroup.position.set(sapling.x,Y-bounds.min.y*factor,sapling.z);
    saplingGroup.userData.heightMetres=targetHeight;
    saplingGroup.userData.crownWidthMetres=crownWidth;
    saplingEraModel={group:saplingGroup,baseScale:saplingGroup.scale.clone(),localMinY:bounds.min.y,height:targetHeight,width:crownWidth};
    group.add(saplingGroup);
  }

  // Hundreds of narrow pavement joints share two draw calls.
  const jointBatches=new Map();
  for(const mesh of [...group.children]) {
    if(!mesh.isMesh || !/^(street-center-joint|street-slab-joint|sidewalk-expansion-joint|driveway-expansion-joint|rolled-curb|neighborhood-|sidewalk-slab-edge|grass-berm|opposite-grass-berm)/.test(mesh.name))continue;
    const category=mesh.name==='rolled-curb'?'rolled-curb':/grass-berm/.test(mesh.name)?'grass-berms':/joint/.test(mesh.name)?'pavement-joints':mesh.name.startsWith('neighborhood-paving')?'neighborhood-paving':'neighborhood-sidewalks';
    const key=category+mesh.material.uuid;
    if(!jointBatches.has(key))jointBatches.set(key,{material:mesh.material,meshes:[],category});
    jointBatches.get(key).meshes.push(mesh);
  }
  for(const {material,meshes,category} of jointBatches.values()) {
    const positions=[],normals=[],uvs=[],indices=[];
    let offset=0;
    for(const mesh of meshes) {
      mesh.updateMatrix();const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);
      positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);uvs.push(...g.attributes.uv.array);
      if(g.index)for(const index of g.index.array)indices.push(index+offset);
      else for(let i=0;i<g.attributes.position.count;i++)indices.push(i+offset);
      offset+=g.attributes.position.count;
      group.remove(mesh);g.dispose();mesh.geometry.dispose();
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    const mesh=new THREE.Mesh(geometry,material);mesh.name=category;if(meshes.every(m=>m.userData.keepColor))mesh.userData.keepColor=true;mesh.receiveShadow=true;mesh.castShadow=category==='rolled-curb';group.add(mesh);
  }
  group.userData.units='metres';
  group.userData.rearCourtyardPaving=rearCourtyardPaving;
  group.userData.periodPlanting={saplingHeight:site.sapling?.height??1.3716,saplingCrownWidth:site.sapling?.crownWidth??0.90,shrubHeight:maxShrubHeight,shrubStyle:'Continuous layered evergreen hedge with pointed sweeping sprays',shrubSourcePhotos:['IMG_0031.jpeg','IMG_0033.jpeg'],shrubHeightBasis:'Photo-informed 1.25 m maximum estimate, tapering to approximately 0.95–1.05 m by the entrance; neither historical height nor species is measured.',palm:false};
  group.userData.periodFence={rear:'Red-brown horizontal woven boards from IMG_9952.jpeg',sides:'Weathered vertical boards; full historical treatment not resolved',boundaryChanged:false};
  let era='1986';
  function setEra(value){
    era=String(value)==='1982'?'1982':'1986';
    if(saplingEraModel){
      const m=saplingEraModel,height=era==='1982'?.762:m.height,width=era==='1982'?.52:m.width;
      m.group.scale.set(m.baseScale.x*width/m.width,m.baseScale.y*height/m.height,m.baseScale.z*width/m.width);
      m.group.position.y=Y-m.localMinY*m.group.scale.y;
      m.group.userData.heightMetres=height;m.group.userData.crownWidthMetres=width;
      group.userData.periodPlanting={...group.userData.periodPlanting,era,saplingHeight:height,saplingCrownWidth:width,growth:'1982 size is an inferred younger form; 1986 preserves the corrected reference size.'};
    }
    return era;
  }
  setEra(era);
  return {group,colliders,setEra,getEra:()=>era};
}
