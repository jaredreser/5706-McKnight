/* Exterior shell reconstructed from Jared's supplied aerial and street views.
 * Units: metres. X points east, Z points toward the street (south), Y is up.
 * Roof outlines are the measured bounds; wall offsets are explicit below.
 */
import {buildGarageContents} from './garage-contents.js';

export function buildHouse(THREE, site, mats) {
  const work = new THREE.Group();
  work.name = 'home';
  const colliders = [];
  const convexWallCorners = new Set();
  const cornerKey=(x,z)=>`${x.toFixed(6)},${z.toFixed(6)}`;
  let category = 'shell';
  const h = site.house;
  const g = site.garage;
  let garageInfo=null;
  const fallback = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({color, roughness});
  const m = {
    roof: mats.roof || fallback(0x70523b),
    brick: mats.brick || fallback(0xb38162),
    trim: mats.trim || fallback(0xe9e1cd),
    siding: mats.siding || mats.trim || fallback(0xe2dac4),
    glass: mats.glass || new THREE.MeshStandardMaterial({color:0x637876, roughness:0.22, metalness:0.25}),
    dark: mats.dark || fallback(0x263232),
    concrete: mats.concrete || fallback(0xa6a398),
    metal: mats.metal || fallback(0x6f6b55, 0.45),
    wood: mats.wood || fallback(0xa19c86),
    screen: mats.screen || mats.dark || fallback(0x424c43),
  };
  const warmMetal = new THREE.MeshStandardMaterial({color:0x776b4b, roughness:0.5, metalness:0.65});
  const doorPanel = m.trim.clone();
  doorPanel.color.multiplyScalar(0.94);
  const foundation = m.concrete.clone();
  foundation.color.multiplyScalar(0.84);
  const recess = new THREE.MeshStandardMaterial({color:0x26302e, roughness:0.9});
  const shutter = new THREE.MeshStandardMaterial({color:0x4e5750, roughness:0.87});
  const insideWall = new THREE.MeshStandardMaterial({color:0xe9e3d7, roughness:0.94});
  insideWall.name='Warm white interior exterior-wall finish';
  const windowGlass = m.glass.clone();
  windowGlass.transparent = true;
  windowGlass.opacity = 0.42;
  windowGlass.depthWrite = false;
  const rearWindowFrame = new THREE.MeshStandardMaterial({color:0x686754,roughness:.50,metalness:.58});
  rearWindowFrame.name='Photographed rear window aged metal';
  const rearWindowGlass = windowGlass.clone();
  rearWindowGlass.color.setHex(0x65716a);rearWindowGlass.opacity=.36;
  rearWindowGlass.name='Rear window muted glass';
  const rearScreen = new THREE.MeshStandardMaterial({color:0x464d40,roughness:1,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});
  rearScreen.name='Rear window light insect screen';
  const rearWindowStyle={metal:true,frame:rearWindowFrame,glass:rearWindowGlass,sill:m.concrete,screen:rearScreen};

  function addMesh(name, geometry, material, parent = work, shadow = true) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.userData.category = parent.userData.category || category;
    parent.add(mesh);
    return mesh;
  }
  function box(name, x, y, z, w, ht, d, material, parent = work, shadow = true) {
    const geometry = new THREE.BoxGeometry(w, ht, d);
    const p = geometry.attributes.position;
    const n = geometry.attributes.normal;
    const uv = geometry.attributes.uv;
    // World-scale UVs keep every brick course and siding lap the same size.
    // Exterior finish pieces share a world-space origin so courses continue
    // past piers, window heads and window sills without resetting vertically.
    const aligned=material===m.brick||material===m.siding;
    for (let i = 0; i < p.count; i++) {
      const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
      if (nx > 0.5) uv.setXY(i, p.getZ(i)+(aligned?z:d/2),p.getY(i)+(aligned?y:ht/2));
      else if (ny > 0.5) uv.setXY(i,p.getX(i)+(aligned?x:w/2),p.getZ(i)+(aligned?z:d/2));
      else uv.setXY(i,p.getX(i)+(aligned?x:w/2),p.getY(i)+(aligned?y:ht/2));
    }
    const mesh = addMesh(name, geometry, material, parent, shadow);
    mesh.position.set(x, y, z);
    return mesh;
  }
  function face(name, points, material, parent = work, uvPoints) {
    const geo = new THREE.BufferGeometry();
    const vertices = [], uvs = [];
    for (let i = 1; i < points.length - 1; i++) {
      for (const j of [0, i, i + 1]) {
        vertices.push(...points[j]);
        uvs.push(...(uvPoints ? uvPoints[j] : [points[j][0], points[j][2]]));
      }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return addMesh(name, geo, material, parent);
  }
  function omitBoxFaces(mesh,directions){
    if(!directions.length)return mesh;
    const geometry=mesh.geometry,index=geometry.index,normal=geometry.attributes.normal,kept=[];
    for(let i=0;i<index.count;i+=3){
      const vertex=index.getX(i),nx=normal.getX(vertex),ny=normal.getY(vertex),nz=normal.getZ(vertex);
      const direction=Math.abs(nx)>.5?(nx>0?'+x':'-x'):Math.abs(ny)>.5?(ny>0?'+y':'-y'):(nz>0?'+z':'-z');
      if(!directions.includes(direction))kept.push(index.getX(i),index.getX(i+1),index.getX(i+2));
    }
    geometry.setIndex(kept);
    return mesh;
  }
  function roofFace(name,points){
    // The first two vertices form this slope's level eave. U runs along it;
    // V measures the true perpendicular distance up the slope in metres.
    // Keeping that basis local to each face prevents side-hip shingles from
    // turning into vertical strips under a world-X/Z texture projection.
    const origin=new THREE.Vector3(...points[0]);
    const along=new THREE.Vector3(...points[1]).sub(origin).normalize();
    const rise=new THREE.Vector3(...points[2]).sub(origin);
    rise.addScaledVector(along,-rise.dot(along)).normalize();
    const uvs=points.map(point=>{
      const offset=new THREE.Vector3(...point).sub(origin);
      return [offset.dot(along),offset.dot(rise)];
    });
    return face(name,points,m.roof,work,uvs);
  }
  function beam(name, a, b, width, depth, material, parent = work) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start);
    const mesh = box(name, 0, 0, 0, width, delta.length(), depth, material, parent);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), delta.normalize());
    return mesh;
  }
  function pipe(name, a, b, radius, material, parent = work) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start);
    const mesh = addMesh(name, new THREE.CylinderGeometry(radius,radius,delta.length(),10), material, parent);
    mesh.position.copy(start.add(end).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), delta.normalize());
    return mesh;
  }
  function bentPipe(name,points,radius,material,parent=work){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    return addMesh(name,new THREE.TubeGeometry(path,32,radius,8,false),material,parent);
  }
  function volume(name, bounds, base, top, material,omitFaces=[]) {
    const {x0,x1,z0,z1} = bounds;
    omitBoxFaces(box(name, (x0+x1)/2, (base+top)/2, (z0+z1)/2, x1-x0, top-base, z1-z0, material),omitFaces);
    colliders.push({name, minX:x0, maxX:x1, minZ:z0, maxZ:z1, minY:base, maxY:top});
  }
  function windowUnit(name, x, bottom, z, width, height, rotation = 0, sections = 2, rails = 2,style={}) {
    const frame = new THREE.Group();
    frame.name = name;
    frame.position.set(x,bottom,z);
    frame.rotation.y = rotation;
    work.add(frame);
    // A real aperture and four reveal surfaces replace the old opaque backing.
    for (const xx of [-width/2,width/2]) box(name+' inner reveal',xx,height/2,-0.09,0.035,height,0.23,insideWall,frame,false);
    for (const yy of [0,height]) box(name+' inner reveal',0,yy,-0.09,width,0.035,0.23,insideWall,frame,false);
    const frameMat=style.frame||m.trim,edgeWidth=style.metal ? .036 : .065,barWidth=style.metal ? .018 : .025;
    const frameExtra=style.metal ? edgeWidth*2 : .14,frameDepth=style.metal ? .065 : .085;
    box(name+' glazing',0,height/2,0.048,width,height,0.015,style.glass||windowGlass,frame,false);
    for (const edgeX of [-width/2,width/2]) box(name+' jamb',edgeX,height/2,0.085,edgeWidth,height+frameExtra,frameDepth,frameMat,frame);
    for (const edgeY of [0,height]) box(name+' rail',0,edgeY,0.085,width+frameExtra,style.metal ? edgeWidth : .07,frameDepth,frameMat,frame);
    box(name+' sill',0,-0.045,0.12,width+0.21,0.065,0.20,style.sill||m.trim,frame);
    for (let i=1;i<sections;i++) box(name+' sash',-width/2+width*i/sections,height/2,0.10,style.metal ? .031 : .045,height,0.055,frameMat,frame);
    for (let i=1;i<rails;i++) box(name+' horizontal muntin',0,height*i/rails,0.107,width,barWidth,0.036,frameMat,frame);
    if(!style.metal)for (let i=0;i<sections;i++) {
      const left = -width/2+width*i/sections;
      box(name+' fine vertical muntin',left+width/sections/2,height/2,0.108,0.021,height,0.03,frameMat,frame);
    }
    if(style.screen){
      box(name+' insect screen',0,height*.25,.067,width-.05,height*.5-.035,.004,style.screen,frame,false);
      for(let i=0;i<sections;i++){
        const center=-width/2+width*(i+.5)/sections;
        box(name+' small sash latch',center,height*.5+.035,.125,.045,.018,.022,frameMat,frame,false);
      }
    }
    return frame;
  }

  // Each perimeter edge follows the clockwise exterior polygon. Wall material
  // extends inward so the measured facade and roof proportions do not move.
  function exteriorWall(name, a, b, openings, bottom, top, thickness = 0.20) {
    const dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
    const alongX=Math.abs(dx)>Math.abs(dz), nx=dz/length, nz=-dx/length;
    const low=Math.min(alongX?a[0]:a[1],alongX?b[0]:b[1]);
    const high=Math.max(alongX?a[0]:a[1],alongX?b[0]:b[1]);
    const fixed=alongX?a[1]:a[0];
    const ordered=openings.map(o=>({...o,a:o.center-o.width/2,b:o.center+o.width/2})).sort((p,q)=>p.a-q.a);
    function section(label,start,end,y0,y1) {
      if(end-start<0.001||y1-y0<0.001)return;
      const cx=alongX?(start+end)/2:fixed+nx*thickness/2;
      const cz=alongX?fixed+nz*thickness/2:(start+end)/2;
      const sx=alongX?end-start:thickness, sz=alongX?thickness:end-start;
      const omitFaces=[];
      if(Math.abs(start-low)<.001&&convexWallCorners.has(cornerKey(alongX?low:fixed,alongX?fixed:low)))omitFaces.push(alongX?'-x':'-z');
      if(Math.abs(end-high)<.001&&convexWallCorners.has(cornerKey(alongX?high:fixed,alongX?fixed:high)))omitFaces.push(alongX?'+x':'+z');
      // At a convex corner the next wall's long outer face already closes this
      // end. Rendering both surfaces at the same plane creates a black seam.
      // Trim only those redundant render faces; collision bounds stay intact.
      omitBoxFaces(box(name+' '+label,cx,(y0+y1)/2,cz,sx,y1-y0,sz,m.brick),omitFaces);
      omitBoxFaces(box(name+' interior finish '+label,cx+nx*(thickness/2+0.003),(y0+y1)/2,cz+nz*(thickness/2+0.003),alongX?sx:0.012,y1-y0,alongX?0.012:sz,insideWall),omitFaces);
      colliders.push({name:name+' '+label,minX:cx-sx/2,maxX:cx+sx/2,minZ:cz-sz/2,maxZ:cz+sz/2,minY:y0,maxY:y1});
    }
    let cursor=low;
    for(const opening of ordered){
      if(opening.a<low-0.001||opening.b>high+0.001||opening.a<cursor-0.001)throw new Error('Overlapping or out-of-bounds exterior aperture: '+name);
      section('pier',cursor,opening.a,bottom,top);
      section('below '+opening.kind,opening.a,opening.b,bottom,opening.bottom);
      section('above '+opening.kind,opening.a,opening.b,opening.top,top);
      if(opening.kind==='window'){
        const cx=alongX?opening.center:fixed+nx*thickness/2;
        const cz=alongX?fixed+nz*thickness/2:opening.center;
        colliders.push({name:name+' window glazing',minX:cx-(alongX?opening.width:thickness)/2,maxX:cx+(alongX?opening.width:thickness)/2,minZ:cz-(alongX?thickness:opening.width)/2,maxZ:cz+(alongX?thickness:opening.width)/2,minY:opening.bottom,maxY:opening.top});
      }
      cursor=opening.b;
    }
    section('pier',cursor,high,bottom,top);
  }
  function shuttersAt(x,bottom,z,width,height,rotation=0) {
    const parent = new THREE.Group();
    parent.position.set(x,bottom,z); parent.rotation.y=rotation; work.add(parent);
    for (const sign of [-1,1]) {
      const sx = sign*(width/2+0.22);
      box('side window shutter',sx,height/2,0.055,0.34,height+0.04,0.065,shutter,parent);
      for(let i=0;i<13;i++) box('shutter louvre',sx,0.06+i*(height-0.12)/12,0.093,0.27,0.018,0.028,m.dark,parent,false);
    }
  }
  function gableRoof(name, bounds, eaveY, ridgeY, ridgeZ, rearSegments = null) {
    const {x0,x1,z0,z1} = bounds;
    const northSlope = Math.hypot(ridgeZ-z0,ridgeY-eaveY);
    const southSlope = Math.hypot(z1-ridgeZ,ridgeY-eaveY);
    face(name+' south slope',[[x0,eaveY,z1],[x1,eaveY,z1],[x1,ridgeY,ridgeZ],[x0,ridgeY,ridgeZ]],m.roof,work,
      [[0,0],[x1-x0,0],[x1-x0,southSlope],[0,southSlope]]);
    face(name+' north slope',[[x1,eaveY,z0],[x0,eaveY,z0],[x0,ridgeY,ridgeZ],[x1,ridgeY,ridgeZ]],m.roof,work,
      [[x1-x0,0],[0,0],[0,northSlope],[x1-x0,northSlope]]);
    for (const side of [-1,1]) {
      const x=side<0?x0+0.20:x1-0.20;
      const tri=side<0?[[x,eaveY-0.08,z0+0.20],[x,eaveY-0.08,z1-0.20],[x,ridgeY-0.08,ridgeZ]]:
        [[x,eaveY-0.08,z1-0.20],[x,eaveY-0.08,z0+0.20],[x,ridgeY-0.08,ridgeZ]];
      face(name+' cream gable',tri,m.siding,work,tri.map(p=>[p[2],p[1]]));
      beam(name+' gable rake north',[side<0?x0:x1,eaveY-0.045,z0],[side<0?x0:x1,ridgeY-0.045,ridgeZ],0.13,0.17,m.trim);
      beam(name+' gable rake south',[side<0?x0:x1,ridgeY-0.045,ridgeZ],[side<0?x0:x1,eaveY-0.045,z1],0.13,0.17,m.trim);
      box(name+' gable base',x,eaveY-0.13,(z0+z1)/2,0.10,0.14,z1-z0-0.4,m.trim);
      // Thin horizontal edges emphasize the photographed clapboard gable.
      for(let yy=eaveY+0.12;yy<ridgeY-0.10;yy+=0.19){
        const t=(yy-eaveY)/(ridgeY-eaveY);
        const a=z0+(ridgeZ-z0)*t+0.19, b=z1-(z1-ridgeZ)*t-0.19;
        if(b>a) box(name+' gable clapboard edge',x+(side<0?-0.012:0.012),yy,(a+b)/2,0.014,0.012,b-a,m.trim);
      }
    }
    box(name+' front fascia',(x0+x1)/2,eaveY-0.13,z1-0.01,x1-x0,0.21,0.11,m.trim);
    for (const [a,b] of rearSegments || [[x0,x1]]) {
      if(b-a>0.025){
        box(name+' rear fascia',(a+b)/2,eaveY-0.13,z0+0.01,b-a,0.21,0.11,m.trim);
        box(name+' rear soffit',(a+b)/2,eaveY-0.225,z0+.17,b-a,.045,.34,m.trim);
        pipe(name+' rear gutter',[a,eaveY-.018,z0-.025],[b,eaveY-.018,z0-.025],.047,m.trim);
      }
    }
    pipe(name+' front gutter',[x0,eaveY-0.01,z1+0.015],[x1,eaveY-0.01,z1+0.015],0.047,m.trim);
    pipe(name+' ridge cap',[x0,ridgeY+0.015,ridgeZ],[x1,ridgeY+0.015,ridgeZ],0.045,m.roof);
  }
  function hipRoof(name,bounds,eaveY,ridgeY) {
    const {x0,x1,z0,z1}=bounds;
    const w=x1-x0, d=z1-z0;
    const pts=[[x0,eaveY,z0],[x1,eaveY,z0],[x1,eaveY,z1],[x0,eaveY,z1]];
    let a,b;
    if(w>=d){a=[x0+d*0.40,ridgeY,(z0+z1)/2];b=[x1-d*0.40,ridgeY,(z0+z1)/2];}
    else{a=[(x0+x1)/2,ridgeY,z0+w*0.40];b=[(x0+x1)/2,ridgeY,z1-w*0.40];}
    const faces=w>=d?[[pts[1],pts[0],a,b],[pts[2],pts[1],b],[pts[3],pts[2],b,a],[pts[0],pts[3],a]]:
      [[pts[1],pts[0],a],[pts[2],pts[1],a,b],[pts[3],pts[2],b],[pts[0],pts[3],b,a]];
    for(let i=0;i<faces.length;i++) roofFace(name+' slope '+i,faces[i]);
    for(let i=0;i<4;i++){
      const p=pts[i], q=pts[(i+1)%4];
      beam(name+' fascia',[p[0],eaveY-0.10,p[2]],[q[0],eaveY-0.10,q[2]],0.12,0.17,m.trim);
      pipe(name+' perimeter gutter',[p[0],eaveY-.018,p[2]],[q[0],eaveY-.018,q[2]],.043,m.trim);
    }
    pipe(name+' ridge cap',a,b,0.038,m.roof);
  }
  function joinedRearHip(name,bounds,eaveY,pitch,mainRearZ) {
    // The aerial shows each rear arm running north–south into the main roof.
    // Their side planes continue beneath the main north slope; the visible
    // intersections form the two diagonal valleys without stretching the plan.
    const {x0,x1,z0}=bounds, cx=(x0+x1)/2, half=(x1-x0)/2;
    const top=eaveY+half*pitch, northApex=z0+half, joinZ=mainRearZ+half;
    const a=[cx,top,northApex], b=[cx,top,joinZ];
    roofFace(name+' north hip',[[x1,eaveY,z0],[x0,eaveY,z0],a]);
    roofFace(name+' west slope',[[x0,eaveY,z0],[x0,eaveY,joinZ],b,a]);
    roofFace(name+' east slope',[[x1,eaveY,joinZ],[x1,eaveY,z0],a,b]);
    box(name+' north fascia',cx,eaveY-0.10,z0,x1-x0,0.17,0.12,m.trim);
    box(name+' north soffit',cx,eaveY-.205,z0+.17,x1-x0,.04,.34,m.trim);
    pipe(name+' north gutter',[x0,eaveY-.018,z0-.024],[x1,eaveY-.018,z0-.024],.047,m.trim);
    for(const x of [x0,x1]) {
      box(name+' side fascia',x,eaveY-0.10,(z0+mainRearZ)/2,0.12,0.17,mainRearZ-z0,m.trim);
      const inner=x===x0?x+.17:x-.17;
      box(name+' side soffit',inner,eaveY-.205,(z0+mainRearZ)/2,.34,.04,mainRearZ-z0,m.trim);
      pipe(name+' side gutter',[x,eaveY-.018,z0],[x,eaveY-.018,mainRearZ],.047,m.trim);
    }
    pipe(name+' ridge cap',a,b,0.038,m.roof);
  }

  // Main rectangular body and the two rear arms preserve the aerial footprint.
  const main=h.main, base=h.wallY??0.25, eave=h.eaveY??2.98, ridge=h.ridgeY??4.65;
  const front=main.z1-(h.porchDepth??1.42), inset=h.wallInset??0.27;
  const ridgeZ=h.ridgeZ??(main.z0+(main.z1-main.z0)*0.47);
  const northPitch=(ridge-eave)/(ridgeZ-main.z0);
  const left=main.x0+inset, right=main.x1-inset, wallTop=eave-0.16;
  const rear=main.z0+inset;
  const w=right-left, porchY=base+0.035;
  const doorX=h.frontDoorX??(left+w*0.59), dw=h.exteriorOpenings.frontDoor.width, dh=h.exteriorOpenings.frontDoor.height;
  const windowBottom=base+0.53, windowH=1.48;
  const sideWindowZ=rear+(front-rear)*0.31;
  const west=h.westWing?{x0:h.westWing.x0+inset,x1:h.westWing.x1-inset,z0:h.westWing.z0+inset,z1:rear}:null;
  const east=h.eastWing?{x0:h.eastWing.x0+inset,x1:h.eastWing.x1-inset,z0:h.eastWing.z0+inset,z1:rear}:null;
  const courtX=h.westWing&&h.eastWing?(h.westWing.x1+h.eastWing.x0)/2:(left+right)/2;
  const familyWindow=h.exteriorOpenings.familyWindow,utilityDoor=h.exteriorOpenings.utilityDoor;
  const masterRearWindows=h.exteriorOpenings.masterRearWindows;
  const windowOpening=(center,width,bottom,height)=>({kind:'window',center,width,bottom,top:bottom+height});
  const doorOpening=(center,width,height)=>({kind:'door',center,width,bottom:porchY,top:porchY+height});
  const wallPerimeter=[[left,front],[right,front],[right,east?east.z0:rear],
    ...(east?[[east.x0,east.z0],[east.x0,rear]]:[]),
    [west?west.x1:left,rear],...(west?[[west.x1,west.z0],[left,west.z0]]:[])];
  const interiorCornerJoints=[];
  for(let i=0;i<wallPerimeter.length;i++){
    const a=wallPerimeter[(i+wallPerimeter.length-1)%wallPerimeter.length],b=wallPerimeter[i],c=wallPerimeter[(i+1)%wallPerimeter.length];
    const turn=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
    if(turn<-.0001)convexWallCorners.add(cornerKey(...b));
    else if(turn>.0001){
      // Inward wall strips leave a square recess at a concave exterior corner.
      // Close that interior joint to the finished wall planes. Without it the
      // front hall sees the brick end of the courtyard return straight ahead.
      // Both outside brick faces and the measured exterior outline stay fixed.
      const incomingLength=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const outgoingLength=Math.hypot(c[0]-b[0],c[1]-b[1]);
      const sx=Math.sign((b[1]-a[1])/incomingLength+(c[1]-b[1])/outgoingLength);
      const sz=Math.sign(-(b[0]-a[0])/incomingLength-(c[0]-b[0])/outgoingLength);
      const thickness=.20,finished=thickness+.009;
      const cx=b[0]+sx*finished/2,cz=b[1]+sz*finished/2;
      omitBoxFaces(box('courtyard interior corner joint',cx,(base+wallTop)/2,cz,
        finished,wallTop-base,finished,insideWall),[sx>0?'-x':'+x',sz>0?'-z':'+z']);
      const bounds={name:'courtyard interior corner joint',
        minX:Math.min(b[0],b[0]+sx*thickness),maxX:Math.max(b[0],b[0]+sx*thickness),
        minZ:Math.min(b[1],b[1]+sz*thickness),maxZ:Math.max(b[1],b[1]+sz*thickness),minY:base,maxY:wallTop};
      colliders.push(bounds);interiorCornerJoints.push(bounds);
    }
  }
  exteriorWall('front exterior wall',[left,front],[right,front],[
    windowOpening(left+w*.135,w*.155,windowBottom,windowH),
    windowOpening(left+w*.355,w*.175,windowBottom,windowH),
    windowOpening(left+w*.80,w*.225,windowBottom,windowH),
    doorOpening(doorX,dw,dh)
  ],base,wallTop);
  exteriorWall('east exterior wall',[right,front],[right,east?east.z0:rear],[],base,wallTop);
  if(east){
    exteriorWall('east wing rear wall',[right,east.z0],[east.x0,east.z0],
      masterRearWindows.centers.map(x=>windowOpening(x,masterRearWindows.width,
        porchY+masterRearWindows.sillAboveFloor,masterRearWindows.height)),base,wallTop);
    exteriorWall('east courtyard return',[east.x0,east.z0],[east.x0,rear],[],base,wallTop);
  }
  exteriorWall('courtyard exterior wall',[east?east.x0:right,rear],[west?west.x1:left,rear],[
    windowOpening(courtX,familyWindow.width,porchY+familyWindow.sillAboveFloor,familyWindow.height)
  ],base,wallTop);
  if(west){
    exteriorWall('west courtyard return',[west.x1,rear],[west.x1,west.z0],[],base,wallTop);
    exteriorWall('west wing rear wall',[west.x1,west.z0],[left,west.z0],[
      windowOpening((h.westWing.x0+h.westWing.x1)/2,1.20,base+.92,1.12)
    ],base,wallTop);
  }
  exteriorWall('west exterior wall',[left,west?west.z0:rear],[left,front],[
    windowOpening(sideWindowZ,.83,base+1.10,1.03),
    doorOpening(utilityDoor.z,utilityDoor.width,utilityDoor.height)
  ],base,wallTop);
  box('main foundation',(left+right)/2,base/2,(rear+front)/2,right-left,Math.max(base,0.1),front-rear,foundation);
  for(const [label,wing] of [['west rear wing',h.westWing],['east rear wing',h.eastWing]]){
    if(!wing)continue;
    const b={x0:wing.x0+inset,x1:wing.x1-inset,z0:wing.z0+inset,z1:Math.max(wing.z1-inset,rear+0.15)};
    box(label+' foundation',(b.x0+b.x1)/2,base/2,(b.z0+b.z1)/2,b.x1-b.x0,Math.max(base,0.1),b.z1-b.z0,foundation);
    category='roof';
    joinedRearHip(label,wing,eave,northPitch,main.z0);
    category='shell';
  }
  const rearSegments=[];
  if(h.westWing&&h.eastWing) {
    rearSegments.push([main.x0,h.westWing.x0],[h.westWing.x1,h.eastWing.x0],[h.eastWing.x1,main.x1]);
  } else rearSegments.push([main.x0,main.x1]);
  category='roof';
  gableRoof('main roof',main,eave,ridge,ridgeZ,rearSegments);
  category='shell';

  // The front roof covers a continuous porch, with slim posts and a low slab.
  box('front porch slab',(left+right)/2,porchY-0.07,(front+main.z1-0.20)/2,right-left,0.14,main.z1-front-0.20,m.concrete);
  category='ceiling';
  box('porch ceiling',(left+right)/2,eave-0.215,(front+main.z1-0.18)/2,right-left,0.065,main.z1-front-0.18,m.siding);
  category='shell';
  const postPositions=h.porchPostXs??[left+0.08,left+w*.22,left+w*.43,doorX-0.88,doorX+0.88,right-0.08];
  for(const px of postPositions){
    box('porch post',px,(porchY+eave-0.22)/2,main.z1-0.24,0.09,eave-0.22-porchY,0.09,m.trim);
    box('porch post foot',px,porchY+0.055,main.z1-0.24,0.14,0.11,0.14,m.trim);
    box('porch post capital',px,eave-0.27,main.z1-0.24,0.15,0.095,0.15,m.trim);
    colliders.push({name:'porch post',minX:px-0.08,maxX:px+0.08,minZ:main.z1-0.32,maxZ:main.z1-0.16});
  }
  // Photo-visible low side railing closes only the west edge of the porch.
  const railX=left+0.05, railZ0=front+0.08, railZ1=main.z1-0.24;
  for(const yy of [porchY+0.12,porchY+0.78]) box('west porch side rail',railX,yy,(railZ0+railZ1)/2,0.045,0.035,railZ1-railZ0,m.trim);
  const railCount=Math.max(2,Math.floor((railZ1-railZ0)/0.13));
  for(let i=0;i<=railCount;i++) box('west porch baluster',railX,porchY+0.45,railZ0+(railZ1-railZ0)*i/railCount,0.022,0.66,0.022,m.trim);
  box('front entry lower step',doorX,Math.max(0.04,base*0.30),main.z1+0.28,1.78,Math.max(0.08,base*0.60),0.60,m.concrete);
  box('front entry upper step',doorX,base*0.67,main.z1-0.03,1.68,base*0.66,0.48,m.concrete);

  windowUnit('front west windows',left+w*0.135,windowBottom,front+0.012,w*0.155,windowH,0,2,3);
  windowUnit('front middle windows',left+w*0.355,windowBottom,front+0.012,w*0.175,windowH,0,3,3);
  windowUnit('front east windows',left+w*0.80,windowBottom,front+0.012,w*0.225,windowH,0,3,3);

  // Off-white paired entrance doors, with four small upper lights and mail slot.
  const door=new THREE.Group(); door.name='front entrance'; door.position.set(doorX,porchY,front+0.027); work.add(door);
  const doorLeaves=new THREE.Group();doorLeaves.name='front door leaves';doorLeaves.userData.category='frontDoor';door.add(doorLeaves);
  box('entry shadow reveal',0,dh/2,0.006,dw,dh,0.04,recess,doorLeaves,false);
  for(const side of [-1,1]){
    const cx=side*dw/4;
    box('cream entrance leaf',cx,dh/2,0.045,dw/2-0.018,dh,0.07,m.trim,doorLeaves);
    for(const yy of [0.47,1.20]){
      box('recessed entrance panel',cx,yy,0.085,dw/2-0.17,0.55,0.012,doorPanel,doorLeaves,false);
      for(const sx of [-1,1]) box('entrance panel stile',cx+sx*(dw/4-0.092),yy,0.098,0.024,0.57,0.018,m.trim,doorLeaves,false);
    }
    for(const sx of [-1,1]){
      const xx=cx+sx*0.145;
      box('small upper door glass',xx,1.88,0.089,0.205,0.19,0.012,m.dark,doorLeaves,false);
      for(const sy of [-1,1]) box('upper door glass rail',xx,1.88+sy*0.107,0.104,0.234,0.024,0.020,m.trim,doorLeaves,false);
    }
    const knob=addMesh('brass door knob',new THREE.SphereGeometry(0.032,10,7),warmMetal,doorLeaves);
    knob.position.set(side*0.08,1.01,0.145);
    box('brass door backplate',side*0.08,1.01,0.108,0.045,0.15,0.020,warmMetal,doorLeaves);
  }
  for(const xx of [-dw/2-0.055,dw/2+0.055]) box('door jamb',xx,dh/2,0.10,0.085,dh+0.16,0.13,m.trim,door);
  box('door head casing',0,dh+0.055,0.10,dw+0.19,0.10,0.13,m.trim,door);
  box('door central astragal',0,dh/2,0.105,0.027,dh,0.035,m.trim,doorLeaves);
  box('door sill',0,0.012,0.12,dw+0.15,0.035,0.25,m.metal,door);
  box('dark letter slot',-dw/4,0.99,0.107,0.26,0.055,0.016,m.dark,doorLeaves,false);
  const frontDoorCollider={name:'closed front entrance',minX:doorX-dw/2,maxX:doorX+dw/2,minZ:front-.20,maxZ:front+.14,minY:porchY,maxY:porchY+dh,enabled:true};
  colliders.push(frontDoorCollider);
  for(const side of [-1,1]){
    const lampX=doorX+side*(dw/2+0.38), lampY=base+1.68;
    box('porch lantern wall plate',lampX,lampY,front+0.04,0.12,0.29,0.055,warmMetal);
    box('porch lantern glass',lampX,lampY,front+0.14,0.13,0.21,0.11,m.glass);
    for(const yy of [lampY-0.13,lampY+0.13]) box('porch lantern cap',lampX,yy,front+0.14,0.18,0.035,0.16,warmMetal);
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas'); canvas.width=256;canvas.height=80;
    const c=canvas.getContext('2d');c.clearRect(0,0,256,80);c.fillStyle='#494c40';c.font='500 58px Georgia';c.textAlign='center';c.fillText('5706',128,60);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:0.7,depthWrite:false});
    const number=addMesh('house number 5706',new THREE.PlaneGeometry(0.35,0.11),mat,work,false);
    number.position.set(doorX-1.03,base+2.17,front+0.066);
  }

  // West-side window and shutters are clearly visible in the driveway views.
  windowUnit('west side window',left-0.016,base+1.10,sideWindowZ,0.83,1.03,-Math.PI/2,1,2);
  shuttersAt(left-0.016,base+1.10,sideWindowZ,0.83,1.03,-Math.PI/2);
  for(const px of [main.x0+0.04,main.x1-0.04]){
    pipe('front downspout upper',[px,eave-0.05,main.z1-0.03],[px,eave-0.34,main.z1-0.19],0.035,m.trim);
    pipe('front downspout',[px,eave-0.34,main.z1-0.19],[px,0.22,main.z1-0.19],0.035,m.trim);
    pipe('front downspout shoe',[px,0.22,main.z1-0.19],[px,0.12,main.z1+0.05],0.035,m.trim);
  }

  // The family photographs now resolve rear frame color and construction.
  // Narrow metal frames, horizontal bars and shallow concrete sills follow
  // the historical views. Jared confirmed two master windows facing north;
  // their exact dimensions remain estimates within the unchanged room shell.
  if(h.westWing){
    const b=h.westWing, xx=(b.x0+b.x1)/2;
    windowUnit('estimated west rear window',xx,base+0.92,b.z0+inset-0.016,1.20,1.12,Math.PI,2,3,rearWindowStyle);
  }
  if(h.eastWing){
    const b=h.eastWing;
    for(const [i,x]of masterRearWindows.centers.entries())windowUnit('master north window '+(i+1),
      x,porchY+masterRearWindows.sillAboveFloor,b.z0+inset-.016,
      masterRearWindows.width,masterRearWindows.height,Math.PI,2,3,rearWindowStyle);
  }
  // Jared's correction: the family room looks into the courtyard through a
  // broad window. The outside doorway belongs to the utility room instead.
  windowUnit('family room picture window',courtX,porchY+familyWindow.sillAboveFloor,rear-.016,
    familyWindow.width,familyWindow.height,Math.PI,3,3,rearWindowStyle);

  // Cream gutters and smooth offset downspouts are prominent in the backyard
  // photographs. Only fittings are added; the original walls and eaves stay put.
  for(const [label,wing,px]of [
    ['west rear',h.westWing,left+.12],['east rear',h.eastWing,right-.12]
  ]){
    if(!wing)continue;
    const edgeZ=wing.z0-.025,wallZ=wing.z0+inset-.055;
    bentPipe(label+' curved downspout',[
      [px,eave-.018,edgeZ],[px,eave-.16,edgeZ],[px,eave-.31,wallZ-.06],
      [px,eave-.42,wallZ],[px,.39,wallZ],[px,.25,wallZ-.08],[px,.20,wallZ-.27]
    ],.033,m.trim);
    for(const yy of [.69,1.75])box(label+' downspout wall strap',px,yy,wallZ+.006,.092,.025,.045,m.trim);
  }
  if(east){
    const px=east.x0-.10,edgeZ=main.z0-.025,wallZ=rear-.058;
    bentPipe('courtyard corner curved downspout',[
      [px,eave-.018,edgeZ],[px,eave-.15,edgeZ],[px,eave-.30,wallZ-.06],
      [px,eave-.40,wallZ],[px,.40,wallZ],[px,.25,wallZ-.06],[px,.19,wallZ-.28]
    ],.033,m.trim);
    for(const yy of [.69,1.75])box('courtyard downspout wall strap',px,yy,wallZ+.006,.092,.025,.045,m.trim);
  }
  const bulbMaterial=new THREE.MeshStandardMaterial({color:0xf0ead7,roughness:.37,emissive:0xffe3b0,emissiveIntensity:.045});
  const lampX=courtX+familyWindow.width/2+.32,lampY=eave-.34,lampZ=rear-.045;
  box('photographed courtyard light dark wall plate',lampX,lampY,lampZ,.073,.092,.026,m.dark);
  pipe('courtyard lamp short arm',[lampX,lampY,lampZ],[lampX,lampY-.025,lampZ-.095],.014,m.dark);
  const globe=addMesh('courtyard bare globe light',new THREE.SphereGeometry(.052,12,8),bulbMaterial);
  globe.position.set(lampX,lampY-.084,lampZ-.10);globe.scale.y=1.22;
  const utilityFrame=new THREE.Group();utilityFrame.name='utility exterior doorway';
  utilityFrame.position.set(left-.02,porchY,utilityDoor.z);utilityFrame.rotation.y=-Math.PI/2;work.add(utilityFrame);
  const utilityLeaf=new THREE.Group();utilityLeaf.name='utility exterior door leaf';utilityLeaf.userData.category='utilityDoor';utilityFrame.add(utilityLeaf);
  const uw=utilityDoor.width,uh=utilityDoor.height;
  box('utility exterior door',0,uh/2,.025,uw,uh,.065,m.trim,utilityLeaf);
  box('utility door upper glazing',0,uh*.70,.064,uw-.25,.67,.018,m.glass,utilityLeaf,false);
  box('utility door lower panel',0,.48,.064,uw-.22,.65,.018,doorPanel,utilityLeaf,false);
  const utilityKnob=addMesh('utility door brass knob',new THREE.SphereGeometry(.031,10,7),warmMetal,utilityLeaf);
  utilityKnob.position.set(uw/2-.11,.97,.105);
  for(const xx of [-uw/2-.035,uw/2+.035])box('utility door jamb',xx,uh/2,-.005,.07,uh+.08,.24,m.trim,utilityFrame);
  box('utility door head',0,uh+.04,-.005,uw+.14,.08,.24,m.trim,utilityFrame);
  const driveY=site.yardHeight+.018,stepTop=(driveY+porchY)/2;
  box('utility exterior landing',left-utilityDoor.landingDepth/2,(driveY+porchY)/2,utilityDoor.z,
    utilityDoor.landingDepth,porchY-driveY,uw+.20,m.concrete);
  box('utility exterior lower step',left-utilityDoor.landingDepth-utilityDoor.stepDepth/2,(driveY+stepTop)/2,utilityDoor.z,
    utilityDoor.stepDepth,stepTop-driveY,uw+.20,m.concrete);
  const utilityDoorCollider={name:'closed utility exterior door',minX:left-.12,maxX:left+.20,
    minZ:utilityDoor.z-uw/2,maxZ:utilityDoor.z+uw/2,minY:porchY,maxY:porchY+uh,enabled:true};
  colliders.push(utilityDoorCollider);

  // Detached garage. Jared confirmed both doors should be open, so this is a
  // hollow wall shell with real passable bays, not the former solid volume.
  if(g){
    const gb=g.wallY??0.14, ge=g.eaveY??2.75, gr=g.ridgeY??3.95, gi=g.wallInset??0.23;
    const gx0=g.x0+gi,gx1=g.x1-gi,gz0=g.z0+gi,gz1=g.z1-gi;
    const thickness=.18,garageTop=ge-.15;
    volume('garage west wall',{x0:gx0,x1:gx0+thickness,z0:gz0,z1:gz1},gb,garageTop,m.siding,['+z']);
    volume('garage east wall',{x0:gx1-thickness,x1:gx1,z0:gz0,z1:gz1},gb,garageTop,m.siding,['+z']);
    volume('garage rear wall',{x0:gx0+thickness,x1:gx1-thickness,z0:gz0,z1:gz0+thickness},gb,garageTop,m.siding);
    // The close hammock photograph shows broad lapped siding with tiny lower
    // projections. These narrow edges cast real grazing shadows at the same
    // 250 mm spacing as the procedural siding texture.
    for(let yy=Math.ceil(gb/.25)*.25;yy<garageTop-.03;yy+=.25){
      box('garage west siding lap edge',gx0-.008,yy,(gz0+gz1)/2,.018,.012,gz1-gz0,m.siding);
      box('garage east siding lap edge',gx1+.008,yy,(gz0+gz1)/2,.018,.012,gz1-gz0,m.siding);
      box('garage rear siding lap edge',(gx0+gx1)/2,yy,gz0-.008,gx1-gx0,.012,.018,m.siding);
    }
    for(const xx of [gx0,gx1])for(const zz of [gz0,gz1]){
      box('garage cream corner board side',xx+(xx===gx0?-.014:.014),(gb+garageTop)/2,zz+(zz===gz0?.035:-.035),.032,garageTop-gb,.09,m.trim);
      box('garage cream corner board end',xx+(xx===gx0?.035:-.035),(gb+garageTop)/2,zz+(zz===gz0?-.014:.014),.09,garageTop-gb,.032,m.trim);
    }
    box('garage west interior finish',gx0+thickness+.006,(gb+garageTop)/2,(gz0+gz1)/2,.012,garageTop-gb,gz1-gz0-thickness,insideWall);
    box('garage east interior finish',gx1-thickness-.006,(gb+garageTop)/2,(gz0+gz1)/2,.012,garageTop-gb,gz1-gz0-thickness,insideWall);
    box('garage rear interior finish',(gx0+gx1)/2,(gb+garageTop)/2,gz0+thickness+.006,gx1-gx0-thickness*2,garageTop-gb,.012,insideWall);
    box('garage foundation',(gx0+gx1)/2,gb/2,(gz0+gz1)/2,gx1-gx0,gb,gz1-gz0,foundation);
    category='garageRoof';
    hipRoof('garage hip roof',g,ge,gr);
    for(const xx of [g.x0+.125,g.x1-.125])box('garage side soffit',xx,ge-.20,(g.z0+g.z1)/2,.25,.04,g.z1-g.z0,m.trim);
    for(const zz of [g.z0+.125,g.z1-.125])box('garage end soffit',(g.x0+g.x1)/2,ge-.20,zz,g.x1-g.x0-.50,.04,.25,m.trim);
    box('garage flat ceiling',(gx0+gx1)/2,ge-.10,(gz0+gz1)/2,gx1-gx0,.10,gz1-gz0,insideWall);
    category='shell';
    for(let z=gz0+.56;z<gz1-.3;z+=1.37)box('garage ceiling joist',(gx0+gx1)/2,ge-.24,z,gx1-gx0-.36,.14,.075,m.wood);
    const garageWidth=gx1-gx0, garageDoorW=(garageWidth-0.88)/2, garageDoorH=Math.min(2.15,ge-gb-0.30);
    const center=(gx0+gx1)/2,doorways=[];
    const centers=[center-(garageDoorW/2+.12),center+(garageDoorW/2+.12)];
    const pierRanges=[[gx0,centers[0]-garageDoorW/2],[centers[0]+garageDoorW/2,centers[1]-garageDoorW/2],[centers[1]+garageDoorW/2,gx1]];
    for(const [i,[x0,x1]]of pierRanges.entries()){
      // Continuous side walls own the outer east/west faces. The outside faces
      // of these side piers would otherwise duplicate the same 180 mm strip.
      volume('garage front '+(i===1?'center pier':'side pier'),{x0,x1,z0:gz1-thickness,z1:gz1},gb,garageTop,m.siding,i===0?['-x']:i===2?['+x']:[]);
      box('garage front pier interior finish',(x0+x1)/2,(gb+garageTop)/2,gz1-thickness-.006,x1-x0,garageTop-gb,.012,insideWall);
    }
    for(const side of [-1,1]){
      const cx=center+side*(garageDoorW/2+0.12),a=cx-garageDoorW/2,b=cx+garageDoorW/2;
      volume('garage open bay header',{x0:a,x1:b,z0:gz1-thickness,z1:gz1},gb+garageDoorH,garageTop,m.siding);
      box('garage header interior finish',cx,(gb+garageDoorH+garageTop)/2,gz1-thickness-.006,garageDoorW,garageTop-gb-garageDoorH,.012,insideWall);
      const raisedY=gb+garageDoorH+.16,raisedZ=gz1-garageDoorH/2-.16;
      // The four sectional panels lie overhead on their tracks. Their visible
      // underside stays more than 2.2 m above the garage floor.
      box('raised white garage door',cx,raisedY,raisedZ,garageDoorW,.045,garageDoorH,m.trim);
      for(let row=0;row<4;row++){
        const zz=gz1-.16-(row+.5)*garageDoorH/4;
        box('raised garage door section joint',cx,raisedY-.027,gz1-.16-row*garageDoorH/4,garageDoorW,.008,.015,recess);
        for(let col=0;col<4;col++){
          const xx=cx-garageDoorW/2+(col+0.5)*garageDoorW/4;
          box('raised garage door recessed panel',xx,raisedY-.034,zz,garageDoorW/4-.11,.018,garageDoorH/4-.105,doorPanel);
        }
      }
      for(const xx of [a-.04,b+.04]){
        box('garage door jamb',xx,gb+garageDoorH/2,gz1+.09,.075,garageDoorH+.12,.10,m.trim);
        colliders.push({name:'garage doorway jamb',minX:xx-.0375,maxX:xx+.0375,minZ:gz1+.04,maxZ:gz1+.14,minY:gb,maxY:gb+garageDoorH+.06});
        box('garage vertical door track',xx,gb+garageDoorH/2,gz1-.10,.032,garageDoorH,.042,m.metal);
        beam('garage horizontal door track',[xx,raisedY+.05,gz1-.16],[xx,raisedY+.05,gz1-garageDoorH-.36],.033,.042,m.metal);
        // Short curved sections connect the upright and overhead track ends.
        for(let k=0;k<7;k++){
          const t0=k*Math.PI/14,t1=(k+1)*Math.PI/14,r=.18;
          pipe('garage curved track bend',[xx,raisedY+.05-r+r*Math.sin(t0),gz1-.16+r*Math.cos(t0)],[xx,raisedY+.05-r+r*Math.sin(t1),gz1-.16+r*Math.cos(t1)],.018,m.metal);
        }
        for(const zz of [gz1-.42,gz1-garageDoorH-.18])beam('garage door track ceiling hanger',[xx,raisedY+.05,zz],[xx,ge-.15,zz],.027,.027,m.metal);
        for(let row=0;row<4;row++)pipe('garage door roller axle',[xx-.045,raisedY+.03,gz1-.16-(row+.5)*garageDoorH/4],[xx+.045,raisedY+.03,gz1-.16-(row+.5)*garageDoorH/4],.014,m.metal);
      }
      box('garage door lintel',cx,gb+garageDoorH+0.04,gz1+0.09,garageDoorW+0.16,0.09,0.10,m.trim);
      box('raised garage door rubber seal',cx,raisedY-.024,gz1-.15,garageDoorW,.024,.035,m.dark);
      box('raised garage door handle',cx,raisedY-.065,raisedZ+.45,.14,.034,.036,m.metal);
      doorways.push({id:side<0?'garage-west-bay':'garage-east-bay',centerX:cx,minX:a+.015,maxX:b-.015,outerZ:gz1+.14,innerZ:gz1-thickness,floorY:gb,clearHeight:garageDoorH,raisedDoorBottom:raisedY-.082,faces:[0,0,1]});
    }
    box('garage center pier bright face',center,gb+garageDoorH/2,gz1+.07,.18,garageDoorH,.12,m.trim);
    box('garage threshold',center,gb-.045,gz1+.12,garageWidth,.09,.42,m.concrete);
    const fitting=new THREE.MeshStandardMaterial({color:0xe8e3cc,roughness:.6,emissive:0xddd7ba,emissiveIntensity:.10});
    box('garage ceiling fluorescent housing',center,ge-.28,(gz0+gz1)/2,1.17,.065,.19,m.trim);
    for(const x of [center-.037,center+.037])pipe('garage ceiling fluorescent tube',[x,ge-.32,(gz0+gz1)/2-.48],[x,ge-.32,(gz0+gz1)/2+.48],.018,fitting);
    garageInfo={floorY:gb,wallThickness:thickness,innerBounds:{x0:gx0+thickness,x1:gx1-thickness,z0:gz0+thickness,z1:gz1-thickness},frontZ:gz1,centerX:center,doorways,doorsOpen:true};
  }

  // Batch by visibility category as well as material. Roof-off review and open
  // entrances remain inexpensive without merging their pieces into the walls.
  work.updateMatrixWorld(true);
  const batches=new Map();
  work.traverse(o=>{
    if(!o.isMesh)return;
    const partCategory=o.userData.category||'shell';
    const key=partCategory+'-'+o.material.uuid+'-'+Number(o.castShadow)+'-'+Number(o.receiveShadow);
    let batch=batches.get(key);
    if(!batch){batch={category:partCategory,material:o.material,shadow:o.castShadow,receive:o.receiveShadow,parts:[],positions:[],normals:[],uvs:[]};batches.set(key,batch);}
    const geometry=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());
    geometry.applyMatrix4(o.matrixWorld);
    const position=geometry.attributes.position, normal=geometry.attributes.normal, uv=geometry.attributes.uv;
    batch.parts.push(o.name);
    for(let i=0;i<position.count;i++){
      batch.positions.push(position.getX(i),position.getY(i),position.getZ(i));
      batch.normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      batch.uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
    }
    geometry.dispose();
  });
  const group=new THREE.Group();group.name='home';
  const categories={};
  for(const name of ['shell','roof','ceiling','garageRoof','frontDoor','utilityDoor']){
    const child=new THREE.Group();child.name='house-'+name;child.userData.category=name;categories[name]=child;group.add(child);
  }
  for(const batch of batches.values()){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));
    geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,batch.material);mesh.name=batch.parts[0];
    mesh.castShadow=batch.shadow;mesh.receiveShadow=batch.receive;mesh.userData.parts=batch.parts;
    mesh.userData.category=batch.category;
    categories[batch.category].add(mesh);
  }
  work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  group.userData.frontDoor={x:doorX,z:front,y:porchY};
  group.userData.porch={x0:left,x1:right,z0:front,z1:main.z1-0.20,y:porchY};
  group.userData.referenceNote='Approved footprint and rooms retained. Jared confirmed two north-facing master windows and a white wall at the front-hall sightline. Family photographs guide warm brick, darker brown roof, cream garage lap siding, rear metal window frames, gutters and eave light. Window dimensions, some fixture locations and exact colors remain estimates.';
  group.userData.photoExterior={references:['IMG_9958.jpeg','IMG_9959.jpeg','IMG_9949.jpeg','IMG_9952.jpeg','IMG_9951.jpeg','IMG_9964(1).jpeg'],brickModule:[.23,.075],garageLapExposure:.25,colors:'photo-informed interpretation, darker brown roof per Jared; aged print color remains uncertain',footprintChanged:false,openingsChanged:true,openingCorrection:'Two master windows face north; the inferred east-facing opening is closed.'};
  group.userData.outerWallThickness=.20;
  group.userData.interiorCornerJoints=interiorCornerJoints;
  group.userData.masterRearWindows=east?masterRearWindows.centers.map(x=>({x,z:east.z0,
    bottom:porchY+masterRearWindows.sillAboveFloor,width:masterRearWindows.width,
    height:masterRearWindows.height,normal:[0,0,-1],axis:'x'})):[];
  group.userData.utilityDoor={x:left,z:utilityDoor.z,y:porchY,width:uw,height:uh,normal:[-1,0,0],axis:'z'};
  group.userData.familyWindow={x:courtX,z:rear,bottom:porchY+familyWindow.sillAboveFloor,width:familyWindow.width,height:familyWindow.height};
  let garage=null;
  if(garageInfo){
    const contents=buildGarageContents(THREE,site);group.add(contents.group);colliders.push(...contents.colliders);
    garage={...garageInfo,...contents,roofGroup:categories.garageRoof};
    group.userData.garage={...garageInfo,items:contents.items,notes:contents.notes};
  }
  function setDoorsOpen(open){
    categories.frontDoor.visible=!open;categories.utilityDoor.visible=!open;
    frontDoorCollider.enabled=!open;utilityDoorCollider.enabled=!open;
    group.userData.doorsOpen=!!open;
  }
  setDoorsOpen(false);
  return {group,colliders,roofGroup:categories.roof,ceilingGroup:categories.ceiling,garage,setDoorsOpen};
}
