import {pointInPolygon} from './floorplan.js';
import {buildEntranceHall} from './entrance-hall.js';
import {buildClosetDoors} from './closet-doors.js';
/* First-pass interior shell. Room locations come from floorplan.js, not this
 * builder. Plain finishes and cased, open doorways make the layout reviewable.
 * All dimensions are metres; Y is up and negative Z is toward the backyard.
 */
export function buildInterior(THREE, site, plan) {
  const group = new THREE.Group();
  group.name = 'interior room shell';
  const wallsGroup = new THREE.Group(); wallsGroup.name = 'interior partitions';
  const headerGroup = new THREE.Group(); headerGroup.name = 'interior doorway headers';
  const ceilingGroup = new THREE.Group(); ceilingGroup.name = 'interior ceiling';
  const labelsGroup = new THREE.Group(); labelsGroup.name = 'room labels';
  group.add(wallsGroup, headerGroup, ceilingGroup, labelsGroup);
  labelsGroup.visible = false;
  const colliders = [];
  const floorY = plan.floorY ?? (site.house.wallY + .035);
  const wallTop = plan.wallTop ?? (site.house.eaveY - .16);
  const thickness = plan.wallThickness ?? .12;
  const paint = new THREE.MeshStandardMaterial({color:0xe7e2d3, roughness:.94});
  paint.name = 'provisional warm white interior paint';
  const trim = new THREE.MeshStandardMaterial({color:0xf2eddf, roughness:.74});
  trim.name = 'interior casing and baseboard';
  const hallTrim = new THREE.MeshStandardMaterial({color:0x92735a,roughness:.72});
  hallTrim.name = 'private hall oak molding';
  const masterTrim = new THREE.MeshStandardMaterial({color:0x60432e,roughness:.68});
  masterTrim.name = 'master bedroom walnut casing';
  const hall = plan.rooms.find(room=>room.id==='hall')?.polygon || [];
  const ceiling = new THREE.MeshStandardMaterial({color:0xf3f0e6, roughness:1});
  ceiling.name = 'plain interior ceiling';
  const floors = new Map();
  const fallbackColors = {living:0xd1c3a8, service:0xd2cec0, bedroom:0xc9bea9, hall:0xd5ccb9, closet:0xc9c4b5};

  function addMesh(name, geometry, material, parent = wallsGroup, shadow = true) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name; mesh.castShadow = shadow; mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function polygonSlab(name, polygon, bottom, depth, material, parent = group) {
    if (!polygon || polygon.length < 3) throw new Error(`${name}: a room requires a polygon`);
    const shape = new THREE.Shape();
    polygon.forEach(([x,z], i) => i ? shape.lineTo(x,-z) : shape.moveTo(x,-z));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:false, steps:1, curveSegments:1});
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0,bottom,0);
    const mesh = addMesh(name, geometry, material, parent, false);
    return mesh;
  }

  function bar(name, a, b, y0, y1, depth, material, parent = wallsGroup, collision = false) {
    const dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
    if (length < .0001 || y1-y0 < .0001) return null;
    const mesh = addMesh(name, new THREE.BoxGeometry(length,y1-y0,depth),material,parent);
    mesh.position.set((a[0]+b[0])/2,(y0+y1)/2,(a[1]+b[1])/2);
    mesh.rotation.y = -Math.atan2(dz,dx);
    if (collision) {
      // The remembered partitions are orthogonal. These bounds are also safe
      // for a diagonal segment, although intentionally conservative there.
      const nx = -dz / length, nz = dx / length;
      colliders.push({name,wallId:collision===true?undefined:collision,
        minX:Math.min(a[0],b[0])-Math.abs(nx)*depth/2,
        maxX:Math.max(a[0],b[0])+Math.abs(nx)*depth/2,
        minZ:Math.min(a[1],b[1])-Math.abs(nz)*depth/2,
        maxZ:Math.max(a[1],b[1])+Math.abs(nz)*depth/2,
        minY:y0,maxY:y1,enabled:true});
    }
    return mesh;
  }

  function roomLabel(room) {
    if (typeof document === 'undefined') return;
    const bounds = room.polygon.reduce((b,[x,z])=>({x0:Math.min(b.x0,x),x1:Math.max(b.x1,x),z0:Math.min(b.z0,z),z1:Math.max(b.z1,z)}),
      {x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity});
    const shortSide=Math.min(bounds.x1-bounds.x0,bounds.z1-bounds.z0);
    const canvas=document.createElement('canvas'); canvas.width=768; canvas.height=280;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const words=room.name.split(' '), lines=[];
    if(room.name.length>17&&words.length>1) {
      const split=Math.ceil(words.length/2); lines.push(words.slice(0,split).join(' '),words.slice(split).join(' '));
    } else lines.push(room.name);
    ctx.clearRect(0,0,768,280);
    ctx.fillStyle='rgba(248,245,233,.92)';
    ctx.beginPath();ctx.roundRect(12,18,744,244,24);ctx.fill();
    ctx.strokeStyle='rgba(56,75,61,.16)';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#30473a';ctx.textAlign='center';ctx.textBaseline='middle';
    const fontSize = room.name.length>21 ? 48 : 53;
    ctx.font=`500 ${fontSize}px system-ui, sans-serif`;
    const dimensionText=room.dimensionLabel || room.dimensionsLabel || '';
    const baseline=dimensionText?104:140;
    lines.forEach((line,i)=>ctx.fillText(line,384,baseline+(i-(lines.length-1)/2)*58,700));
    if(dimensionText){ctx.font='400 36px system-ui, sans-serif';ctx.fillStyle='#607063';ctx.fillText(dimensionText,384,205,700);}
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide,toneMapped:false});
    material.name=`${room.id} label`;
    const width=room.labelWidth??Math.min(3.0,Math.max(1.25,shortSide*.9));
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*280/768),material);
    mesh.name=`${room.name} room label`;
    mesh.position.set(room.label?.[0]??(bounds.x0+bounds.x1)/2,wallTop+.10,room.label?.[1]??(bounds.z0+bounds.z1)/2);
    mesh.rotation.x=-Math.PI/2;mesh.renderOrder=25;
    mesh.userData.roomId=room.id;mesh.userData.label=true;
    labelsGroup.add(mesh);
  }

  for (const room of plan.rooms || []) {
    const color=room.color ?? fallbackColors[room.kind] ?? fallbackColors.living;
    if(!floors.has(color)) {
      const material=new THREE.MeshStandardMaterial({color,roughness:.97});
      material.name=`provisional floor ${color.toString(16)}`; floors.set(color,material);
    }
    const floor=polygonSlab(`${room.name} floor`,room.polygon,floorY-.045,.045,floors.get(color));
    floor.userData.roomId=room.id;
    polygonSlab(`${room.name} ceiling`,room.polygon,wallTop,.065,ceiling,ceilingGroup);
    roomLabel(room);
  }

  for(const wall of plan.walls || []) {
    const [ax,az]=wall.a,[bx,bz]=wall.b,dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
    if(!Number.isFinite(length)||length<=0)throw new Error(`Invalid partition ${wall.id}`);
    const ux=dx/length,uz=dz/length,nx=-uz,nz=ux;
    const point=(t,offset=0)=>[ax+ux*t+nx*offset,az+uz*t+nz*offset];
    const openings=(wall.openings||[]).map(opening=>({...opening,
      start:opening.center-opening.width/2,end:opening.center+opening.width/2})).sort((a,b)=>a.start-b.start);
    const wallDepth=wall.thickness??thickness;
    // Some partitions extend into the bedrooms. Clip the darker trim to
    // the corridor face and only the part that borders the hall polygon.
    const hallEdges=[];
    hall.forEach(([x,z],i)=>{
      const [x2,z2]=hall[(i+1)%hall.length];
      if(Math.abs((x-ax)*nx+(z-az)*nz)>.001||Math.abs((x2-ax)*nx+(z2-az)*nz)>.001)return;
      const t=(x-ax)*ux+(z-az)*uz,u=(x2-ax)*ux+(z2-az)*uz;
      const a=Math.max(0,Math.min(t,u)),b=Math.min(length,Math.max(t,u));
      if(b-a<.001)return;
      const side=pointInPolygon(...point((a+b)/2,.02),hall)?1:-1;
      hallEdges.push({a,b,side});
      const n=side*(wallDepth/2+.013);
      bar(wall.id+' hall crown',point(a,n),point(b,n),wallTop-.055,wallTop,.026,hallTrim,headerGroup);
      // Wrap the projecting bathroom corner where the passage turns right.
      if(wall.id==='bath-hall-west'||wall.id==='bath-hall-return'){
        bar(wall.id+' hall corner bead',point(a-wallDepth/2-.018,n),point(a-wallDepth/2+.034,n),
          floorY+.102,wallTop-.055,.026,hallTrim,wallsGroup);
      }
    });
    let cursor=0;
    function solid(a,b) {
      if(b-a<=.0001)return;
      bar(`${wall.id} wall`,point(a),point(b),floorY,wallTop,wallDepth,paint,wallsGroup,wall.id);
      // Terminate the skirting at the casing, clear of the jamb faces.
      const start=a+(a>0?.048:0),stop=b-(b<length?.048:0);
      if(stop<=start)return;
      for(const side of [-1,1]){
        const n=side*(wallDepth/2+.009);
        const base=(lo,hi,mat)=>{if(hi>lo)bar(wall.id+' baseboard',point(lo,n),point(hi,n),
          floorY+.006,floorY+.102,.018,mat,wallsGroup);};
        const edge=hallEdges.find(e=>e.side===side&&e.b>start&&e.a<stop);
        if(!edge)base(start,stop,trim);
        else{
          base(start,edge.a,trim);
          base(Math.max(start,edge.a),Math.min(stop,edge.b),hallTrim);
          base(edge.b,stop,trim);
        }
      }
    }
    for(const opening of openings) {
      if(opening.start < cursor-.001 || opening.start<-.001 || opening.end>length+.001) {
        throw new Error(`${wall.id}: overlapping or out-of-bounds doorway ${opening.id||''}`);
      }
      solid(cursor,Math.max(cursor,opening.start));
      const top=Math.min(wallTop,floorY+(opening.height??2.04));
      bar(`${opening.id||wall.id} header`,point(opening.start),point(opening.end),top,wallTop,
        wallDepth,paint,headerGroup,wall.id);
      // Casing sits on the solid side of each jamb, so the stated aperture
      // remains the clear opening and can be used for navigation checks.
      const casing=.048;
      const casingMaterial=opening.id==='master-entry'?masterTrim:
        hallEdges.some(e=>opening.center>=e.a&&opening.center<=e.b)?hallTrim:trim;
      for(const offset of [-1,1]) {
        const edge=offset<0?opening.start:opening.end;
        const low=edge+(offset<0?-casing:0),high=edge+(offset<0?0:casing);
        for(const side of [-1,1]) {
          const n=side*(wallDepth/2+.012);
          bar(`${opening.id||wall.id} jamb casing`,point(low,n),point(high,n),floorY,top,.024,casingMaterial,wallsGroup);
        }
      }
      for(const side of [-1,1])bar(`${opening.id||wall.id} head casing`,point(opening.start-casing,side*(wallDepth/2+.012)),
        point(opening.end+casing,side*(wallDepth/2+.012)),top,top+casing,.024,casingMaterial,headerGroup);
      cursor=opening.end;
    }
    solid(cursor,length);
  }

  // Merge only within each visibility category. Roof-off plans can then hide
  // headers and ceilings without hiding any partition or floor that shares paint.
  function batchChildren(parent) {
    parent.updateMatrixWorld(true);
    const batches=new Map(),source=[];
    parent.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const key=`${mesh.material.uuid}-${Number(mesh.castShadow)}-${Number(mesh.receiveShadow)}`;
      if(!batches.has(key))batches.set(key,{material:mesh.material,shadow:mesh.castShadow,receive:mesh.receiveShadow,parts:[],positions:[],normals:[],uvs:[]});
      const batch=batches.get(key),geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrixWorld);
      const positions=geometry.attributes.position,normals=geometry.attributes.normal,uvs=geometry.attributes.uv;
      batch.parts.push(mesh.name);
      for(let i=0;i<positions.count;i++) {
        batch.positions.push(positions.getX(i),positions.getY(i),positions.getZ(i));
        batch.normals.push(normals?.getX(i)??0,normals?.getY(i)??1,normals?.getZ(i)??0);
        batch.uvs.push(uvs?.getX(i)??0,uvs?.getY(i)??0);
      }
      geometry.dispose();source.push(mesh);
    });
    for(const mesh of source){mesh.parent.remove(mesh);mesh.geometry.dispose();}
    for(const batch of batches.values()) {
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));
      geometry.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));
      geometry.computeBoundingSphere();
      const mesh=new THREE.Mesh(geometry,batch.material);
      mesh.name=batch.parts[0];mesh.userData.parts=batch.parts;
      mesh.castShadow=batch.shadow;mesh.receiveShadow=batch.receive;parent.add(mesh);
    }
  }
  const closet=buildEntranceHall(THREE,{plan,trim,wallsGroup,headerGroup,ceilingGroup,colliders,addMesh,batchChildren});
  const bedroomCloset=westCloset(THREE,plan,colliders,closet.makeLeaf);
  const closetDoors=buildClosetDoors(THREE,{plan,colliders,makeLeaf:closet.makeLeaf,batchChildren});
  group.add(closet.door,bedroomCloset.door,closetDoors.group);
  batchChildren(wallsGroup);batchChildren(headerGroup);batchChildren(ceilingGroup);
  group.userData.note='First-pass room divisions interpreted from Jared’s sketch. Dimensions and neutral finishes are provisional.';
  group.userData.floorY=floorY;
  return {group,colliders,ceilingGroup,labelsGroup,headerGroup,closet,bedroomCloset,closetDoors,
    setCutaway(on){headerGroup.visible=!on;ceilingGroup.visible=!on;labelsGroup.visible=on;}
  };
}

// North hinge, south knob. The leaf opens into the existing walk-in closet
// to keep the chair and the passage beside the bed clear.
function westCloset(THREE,plan,colliders,makeLeaf){
  const wall=plan.walls.find(w=>w.id==='master-service-wall');
  const {center,width,height}=wall.openings.find(o=>o.id==='master-closet-entry');
  const x=wall.a[0]-.008,z=wall.a[1]+center-width/2+.005,w=width-.01;
  const door=makeLeaf(width,height,'bedroom closet',true);
  door.position.set(x,plan.floorY,z);
  const collider={name:'West bedroom closet door',minY:plan.floorY,maxY:plan.floorY+height,enabled:true};
  colliders.push(collider);
  let open=false,phase=0;
  function pose(t){
    phase=t;
    const a=Math.PI/2*t*t*(3-2*t);
    door.rotation.y=Math.PI/2-a;door.updateMatrixWorld(true);
    collider.minX=x-w*Math.sin(a);collider.maxX=x+.04*Math.cos(a);
    collider.minZ=z-.04*Math.sin(a);collider.maxZ=z+w*Math.cos(a);
    collider.enabled=t===0;
  }
  function setOpen(value){open=Boolean(value);pose(open?1:0);}
  const closet=plan.rooms.find(r=>r.id==='master-closet');
  function occupied(p){
    return p&&(pointInPolygon(p.x,p.z,closet.polygon)||
      (p.x>=x-.1&&p.x<x+.265&&p.z>z-.04&&p.z<z+width+.04));
  }
  function update(p,dt){
    if(occupied(p))open=true;
    const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
    const next=THREE.MathUtils.clamp(phase+(open?elapsed:-elapsed)/.61,0,1);
    if(next!==phase)pose(next);
  }
  setOpen(false);
  const knob={id:'parents-closet',name:'Bedroom closet',x:x+.073,y:plan.floorY+.925,z:z+w-.06,range:1.18,
    getPrompt:()=>open?'Close closet':'Open closet',
    activate(p){
      if(open&&occupied(p))return 'Step into the bedroom to close the closet.';
      open=!open;
    }};
  return {door,collider,occupied,setOpen,update,interactives:[knob]};
}
