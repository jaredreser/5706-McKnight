/* Exterior shell reconstructed from Jared's supplied aerial and street views.
 * Units: metres. X points east, Z points toward the street (south), Y is up.
 * Roof outlines are the measured bounds; wall offsets are explicit below.
 */
import {singleDoor,trigger,release} from './proximity-door.js';
import {buildGarageContents} from './garage-contents.js';
import {buildGarageDoors} from './garage-doors.js';
import {buildEastSideCondenser} from './east-side-condenser.js';
import {buildFrontEntry} from './front-entry.js';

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
    roof: mats.roof || fallback(0x6e4e43),
    brick: mats.brick || fallback(0xa87365),
    trim: mats.trim || fallback(0xeee9db),
    siding: mats.siding || mats.trim || fallback(0xe2dac4),
    glass: mats.glass || new THREE.MeshStandardMaterial({color:0x637876, roughness:0.22, metalness:0.25}),
    dark: mats.dark || fallback(0x263232),
    concrete: mats.concrete || fallback(0xa6a398),
    metal: mats.metal || fallback(0x6f6b55, 0.45),
    wood: mats.wood || fallback(0xa19c86),
    screen: mats.screen || mats.dark || fallback(0x424c43),
  };
  // Only this house changes finishes across time. Keep private material
  // instances so a later roof/trim repaint cannot recolor neighboring houses.
  const historicalRoof=m.roof,modernRoof=mats.futureRoof||fallback(0x929a9d,.94);
  m.roof=historicalRoof.clone();
  m.roof.name='House era shingle roof';
  const historicalTrim=m.trim.color.clone();
  m.trim=m.trim.clone();
  const warmMetal = new THREE.MeshStandardMaterial({color:0x776b4b, roughness:0.5, metalness:0.65});
  const kitchenBrass = new THREE.MeshStandardMaterial({color:0xd1be79, roughness:.32, metalness:.68});
  kitchenBrass.name='Kitchen door pale yellow satin brass hardware';
  const kitchenDoorWood = new THREE.MeshStandardMaterial({color:0xa97d4e, roughness:.65, map:m.wood.map??null});
  kitchenDoorWood.name='Kitchen door warm wood interior face';
  const kitchenDoorRecess = new THREE.MeshStandardMaterial({color:0x90683f, roughness:.73, map:m.wood.map??null});
  kitchenDoorRecess.name='Kitchen door recessed wood lower panel';
  const doorPanel = m.trim.clone();
  doorPanel.color.multiplyScalar(0.94);
  const porchPaint=new THREE.MeshStandardMaterial({color:0xeee9dc,roughness:.78});
  porchPaint.name='Historical front porch plain cream-white paint';
  const gableBoards=[0xeee9db,0xeae5d8,0xf0ecdf].map(color=>{
    const paint=new THREE.MeshStandardMaterial({color,roughness:.88});
    paint.name='Cream vertical gable board';
    return paint;
  });
  const gableJoint=new THREE.MeshStandardMaterial({color:0xbdb7a6,roughness:.95});
  gableJoint.name='Recessed V groove between gable boards';
  const entryPaint=new THREE.MeshStandardMaterial({color:0xf1eee5,roughness:.60});
  entryPaint.name='Front entrance era leaf paint';entryPaint.userData.keepColor=true;
  const entryPanelPaint=new THREE.MeshStandardMaterial({color:0xede9df,roughness:.64});
  entryPanelPaint.name='Front entrance era recessed panel paint';entryPanelPaint.userData.keepColor=true;
  // Backyard leaves follow the front-door paint in 1981. Their separate
  // materials leave the surrounding trim and later-era finishes intact.
  const rearDoorPaint=m.trim.clone(),rearDoorPanelPaint=doorPanel.clone();
  rearDoorPaint.name='Backyard door era leaf paint';rearDoorPaint.userData.keepColor=true;
  rearDoorPanelPaint.name='Backyard door era recessed panel paint';rearDoorPanelPaint.userData.keepColor=true;
  const entryCasing=new THREE.MeshStandardMaterial({color:0xe9e3d2,roughness:.74});
  entryCasing.name='Front entrance fixed pale cream casing';entryCasing.userData.keepColor=true;
  const entryGlass=new THREE.MeshStandardMaterial({color:0x202b32,roughness:.26,metalness:.20});
  entryGlass.name='Historical front door four dark upper lights';
  const foundation = m.concrete.clone();
  foundation.color.multiplyScalar(0.84);
  const recess = new THREE.MeshStandardMaterial({color:0x26302e, roughness:0.9});
  const insideWall = new THREE.MeshStandardMaterial({color:0xe9e3d7, roughness:0.94});
  insideWall.name='Warm white interior exterior-wall finish';
  const windowGlass = m.glass.clone();
  windowGlass.color.setHex(0x778184);
  windowGlass.transparent = true;
  windowGlass.opacity = 0.30;
  windowGlass.depthWrite = false;
  windowGlass.name='Photographed window neutral blue-gray glazing';
  const rearWindowFrame = new THREE.MeshStandardMaterial({color:0xa5a18f,roughness:.43,metalness:.54});
  rearWindowFrame.name='Photographed window pale aged aluminum';
  const windowTrack = new THREE.MeshStandardMaterial({color:0x555851,roughness:.73,metalness:.24});
  windowTrack.name='Photographed window recessed sash track';
  const windowWeatherstrip = new THREE.MeshStandardMaterial({color:0x343b39,roughness:.94});
  windowWeatherstrip.name='Photographed window fine dark glazing seal';
  const rearWindowGlass = windowGlass.clone();
  rearWindowGlass.color.setHex(0x727b7a);rearWindowGlass.opacity=.27;
  rearWindowGlass.name='Rear window neutral glazing';
  const rearScreen = new THREE.MeshStandardMaterial({color:0x575c58,roughness:1,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide});
  rearScreen.name='Rear window light insect screen';
  const rearWindowStyle={frame:rearWindowFrame,glass:rearWindowGlass,sill:m.concrete,screen:rearScreen,meeting:.46};
  const frontWindowStyle={frame:rearWindowFrame,glass:windowGlass,sill:m.trim,screen:rearScreen,meeting:.47};
  const frontSashPaint=new THREE.MeshStandardMaterial({color:0xd8d4c8,roughness:.66,metalness:.12});
  frontSashPaint.name='Front window pale painted frame';
  const frontShutterPaint=new THREE.MeshStandardMaterial({color:0xf1eee5,roughness:.82});
  frontShutterPaint.name='Front window era shutter paint';
  frontShutterPaint.userData.keepColor=true;
  const frontShutterRecess=new THREE.MeshStandardMaterial({color:0xdad5c8,roughness:.88});
  frontShutterRecess.name='Front shutter shallow louver recess';
  frontShutterRecess.userData.keepColor=true;
  const westShutterPaint=frontShutterPaint.clone(),westShutterRecess=frontShutterRecess.clone();
  westShutterPaint.name='West window era shutter paint';
  westShutterRecess.name='West shutter shallow louver recess';
  const windowDetails=[];
  const roofPhotoDetails={downspouts:[],pairedLight:null};
  const rearPhotoDetails={sourcePhotos:['IMG_0032.jpeg','IMG_0080.webp'],roofFittings:[],electricalService:null,
    eraAssignment:[1981,1987],openingChanges:true,
    doorMapping:'Jared identifies the narrow white multi-light door as the kitchen exit and the separate screen door as the utility exit. Their placement within the fixed room footprint follows those confirmed room assignments.',
    uncertainty:'Fitting sizes and positions are photo-informed estimates. The utility-wing mapping of the service assembly is provisional, and hidden construction is interpreted.'};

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
  function roofFace(name,points,reverse=false){
    // The first two vertices form this slope's level eave. U runs along it;
    // V measures the true perpendicular distance up the slope in metres.
    // Keeping that basis local to each face prevents side-hip shingles from
    // turning into vertical strips under a world-X/Z texture projection.
    const origin=new THREE.Vector3(...points[0]);
    const along=new THREE.Vector3(...points[1]).sub(origin).normalize();
    const rise=new THREE.Vector3(...points[2]).sub(origin);
    rise.addScaledVector(along,-rise.dot(along)).normalize();
    let uvs=points.map(point=>{
      const offset=new THREE.Vector3(...point).sub(origin);
      return [offset.dot(along),offset.dot(rise)];
    });
    // Keep the same fan origin on the mirrored hip with a clipped eave.
    if(reverse){
      points=[points[0],...points.slice(1).reverse()];
      uvs=[uvs[0],...uvs.slice(1).reverse()];
    }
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
  function gutterRun(name,a,b,outward){
    // A folded open channel with a rolled front lip replaces the solid round
    // pipe. The cream face and its lower return are clear in the roof photos.
    const up=new THREE.Vector3(0,1,0),out=new THREE.Vector3(...outward).normalize();
    let start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
    const direction=end.clone().sub(start).normalize();
    if(new THREE.Vector3().crossVectors(out,up).dot(direction)<0)[start,end]=[end,start];
    const along=end.clone().sub(start),length=along.length();along.normalize();
    const profile=new THREE.Shape();
    const outline=[[-.044,.025],[-.036,.025],[-.036,-.055],[.034,-.055],[.050,-.038],[.055,.025],[.065,.025],[.060,-.043],[.040,-.065],[-.044,-.065]];
    outline.forEach(([x,y],i)=>i?profile.lineTo(x,y):profile.moveTo(x,y));profile.closePath();
    const mesh=addMesh(name,new THREE.ExtrudeGeometry(profile,{depth:length,bevelEnabled:false,steps:1}),m.trim);
    mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(out,up,along));mesh.position.copy(start);
    const lipA=start.clone().addScaledVector(out,.061);lipA.y+=.025;
    const lipB=end.clone().addScaledVector(out,.061);lipB.y+=.025;
    pipe(name+' rolled cream lip',lipA.toArray(),lipB.toArray(),.006,m.trim);
  }
  function rectangularDownspout(name,points){
    // Constant folded-metal profile swept around a smooth offset elbow. The
    // end is open; short wall straps keep the vertical run against the brick.
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
    const xs=points.map(p=>p[0]),across=Math.max(...xs)-Math.min(...xs)<.01?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1);
    const profile=[[-.034,-.025],[.034,-.025],[.039,-.020],[.039,.020],[.034,.025],[-.034,.025],[-.039,.020],[-.039,-.020]];
    const positions=[],indices=[],steps=64,count=profile.length;
    for(let i=0;i<=steps;i++){
      const t=i/steps,center=curve.getPoint(t),tangent=curve.getTangent(t).normalize();
      const depth=new THREE.Vector3().crossVectors(tangent,across).normalize();
      for(const scale of [1,.82])for(const [u,v]of profile){const p=center.clone().addScaledVector(across,u*scale).addScaledVector(depth,v*scale);positions.push(...p.toArray());}
    }
    for(let i=0;i<steps;i++)for(let ring=0;ring<2;ring++)for(let j=0;j<count;j++){
      const a=i*count*2+ring*count+j,b=i*count*2+ring*count+(j+1)%count,c=a+count*2,d=b+count*2;
      if(ring===0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d);
    }
    for(const end of [0,steps])for(let j=0;j<count;j++){
      const a=end*count*2+j,b=end*count*2+(j+1)%count,c=a+count,d=b+count;
      if(end===0)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    const mesh=addMesh(name,geometry,m.trim);roofPhotoDetails.downspouts.push({name,points,profile:[.078,.05],openShoe:true});return mesh;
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
    // Track and meeting rails sit at different depths from the thin glazing bars.
    const frameMat=style.frame||rearWindowFrame,glassMat=style.glass||windowGlass;
    const weights=style.sectionWeights||Array.from({length:sections},()=>1),total=weights.reduce((sum,v)=>sum+v,0);
    const meeting=height*(style.meeting??.47),upperRows=style.divisions?.upperRows??Math.max(1,Math.min(2,rails-1)),units=[];
    const edgeWidth=.044,frameDepth=.085;
    for(const edgeX of [-width/2,width/2]){
      box(name+' cream perimeter casing',edgeX,height/2,.045,.066,height+.11,.055,m.trim,frame);
      box(name+' aluminum outer jamb',edgeX,height/2,.085,edgeWidth,height+.075,frameDepth,frameMat,frame);
      box(name+' recessed jamb track',edgeX+(edgeX<0?.029:-.029),height/2,.056,.012,height-.02,.028,windowTrack,frame,false);
    }
    for(const edgeY of [0,height]){
      box(name+' cream head and sill casing',0,edgeY,.043,width-.066,.062,.055,m.trim,frame);
      box(name+' aluminum perimeter rail',0,edgeY,.085,width-edgeWidth,.042,frameDepth,frameMat,frame);
    }
    box(name+' shallow projecting sill',0,-.045,.11,width+.17,.055,.19,style.sill||m.trim,frame);
    box(name+' sill drip edge',0,-.073,.188,width+.15,.009,.018,style.sill||m.trim,frame,false);
    if(style.grid){
      // The front windows have a simple complete grid. The earlier generic
      // sash builder added extra divisions within each upper section, which
      // made the confirmed six-pane bedroom window look unlike the photo.
      const {columns,rows}=style.grid,innerWidth=width-.060,innerHeight=height-.060;
      const paneWidth=innerWidth/columns,paneHeight=innerHeight/rows,bar=.028;
      for(let column=0;column<columns;column++)for(let row=0;row<rows;row++){
        const cx=-innerWidth/2+(column+.5)*paneWidth,cy=.030+(row+.5)*paneHeight;
        box(name+' rectangular glass pane',cx,cy,.059,paneWidth-bar,paneHeight-bar,.008,glassMat,frame,false);
      }
      for(let column=1;column<columns;column++)box(name+' full-height center divider',-innerWidth/2+paneWidth*column,height/2,.090,bar,height-.035,.042,frameMat,frame);
      for(let row=1;row<rows;row++)box(name+' full-width horizontal divider',0,.030+paneHeight*row,.090,width-.035,bar,.042,frameMat,frame);
      windowDetails.push({name,x,bottom,z,width,height,rotation,columns,rows,paneCount:columns*rows,
        construction:'Simple full-height rectangular grid',reference:style.reference||'IMG_0031/0033; Jared explicitly confirmed six panes in the right front window.'});
      return frame;
    }
    let cursor=-width/2;
    for(let index=0;index<weights.length;index++){
      const unitWidth=width*weights[index]/total,start=cursor,end=cursor+unitWidth,cx=(start+end)/2;
      const isPicture=style.pictureCenter&&index===Math.floor(weights.length/2);
      const a=start+.026,b=end-.026,clearWidth=b-a;
      units.push({index,center:cx,width:unitWidth,kind:isPicture?'fixed-center':'double-hung'});
      if(index>0){
        box(name+' main vertical mullion',start,height/2,.080,.050,height,.090,frameMat,frame);
        for(const side of [-1,1])box(name+' mullion track shadow',start+side*.028,height/2,.055,.009,height-.04,.026,windowTrack,frame,false);
      }
      const panes=isPicture?[[.027,height-.027,.045]]:[[.027,meeting-.018,.070],[meeting+.018,height-.027,.043]];
      for(const [low,high,depth]of panes){
        box(name+(isPicture?' fixed picture glazing':' separate sash glazing'),cx,(low+high)/2,depth,clearWidth,high-low,.009,glassMat,frame,false);
        if(style.divisions){
          const {columns,lowerRows}=style.divisions,rows=low<meeting?lowerRows:upperRows;
          for(let i=1;i<columns;i++)box(name+' vertical glazing bar',a+clearWidth*i/columns,(low+high)/2,depth+.014,.011,high-low,.018,frameMat,frame);
          for(let i=1;i<rows;i++)box(name+' horizontal glazing bar',cx,low+(high-low)*i/rows,depth+.013,clearWidth,.012,.018,frameMat,frame);
        }
        for(const yy of [low,high]){
          box(name+' fine glazing seal',cx,yy,depth+.008,clearWidth,.009,.009,windowWeatherstrip,frame,false);
          box(name+' pale sash horizontal rail',cx,yy,depth+.017,clearWidth+.016,.019,.026,frameMat,frame);
        }
        for(const xx of [a,b]){
          box(name+' fine glazing seal',xx,(low+high)/2,depth+.008,.008,high-low,.009,windowWeatherstrip,frame,false);
          box(name+' pale sash stile',xx,(low+high)/2,depth+.017,.019,high-low,.026,frameMat,frame);
        }
      }
      if(isPicture)box(name+' fixed-center horizontal division',cx,meeting,.081,clearWidth,.025,.032,frameMat,frame);
      else{
        for(const [dy,depth]of [[-.014,.093],[.014,.068]])box(name+' overlapping meeting rail',cx,meeting+dy,depth,clearWidth+.020,.023,.037,frameMat,frame);
        box(name+' small sash latch base',cx,meeting+.034,.035,.052,.012,.026,windowTrack,frame,false);
        box(name+' small sash latch lever',cx+.010,meeting+.045,.026,.038,.011,.015,frameMat,frame,false);
        if(style.screen)box(name+' lower insect screen',cx,meeting*.5,.099,clearWidth-.024,meeting-.058,.003,style.screen,frame,false);
      }
      if(style.divisions){cursor=end;continue;}
      const upperLow=meeting+.036,upperHigh=height-.043,upperColumns=isPicture?3:2;
      // Extend only the vertical bars into their surrounding rails. Keep the
      // horizontal division at its existing photographed height.
      const verticalLow=isPicture?meeting:meeting+.014,verticalHigh=height-.027;
      for(let column=1;column<upperColumns;column++)box(name+' fine upper vertical muntin',a+clearWidth*column/upperColumns,(verticalLow+verticalHigh)/2,.082,.013,verticalHigh-verticalLow,.021,frameMat,frame);
      for(let row=1;row<upperRows;row++)box(name+' fine upper horizontal muntin',cx,upperLow+(upperHigh-upperLow)*row/upperRows,.082,clearWidth,.013,.021,frameMat,frame);
      cursor=end;
    }
    windowDetails.push({name,x,bottom,z,width,height,rotation,meetingRatio:meeting/height,units,upperRows,divisions:style.divisions,lowerLights:style.divisions?.lowerRows>1?'divided':'clear',reference:style.reference||'Historical pool, backyard and bicycle photographs; concealed divisions remain interpreted.'});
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
  function shuttersAt(name,x,bottom,z,width,height,shutterWidth,rotation=0,paint=frontShutterPaint,recessPaint=frontShutterRecess){
    const parent=new THREE.Group();parent.name=name+' paired side shutters';
    parent.position.set(x,bottom,z);parent.rotation.y=rotation;work.add(parent);
    for(const side of [-1,1]){
      const cx=side*(width/2+.060+shutterWidth/2);
      box(name+' shutter panel',cx,height/2,.043,shutterWidth,height+.06,.045,recessPaint,parent);
      for(const edge of [-1,1])box(name+' shutter vertical stile',cx+edge*(shutterWidth/2-.023),height/2,.076,.046,height+.06,.030,paint,parent);
      for(const yy of [-.007,height/2,height+.007])box(name+' shutter cross rail',cx,yy,.076,shutterWidth-.092,.046,.030,paint,parent);
      const leaves=Math.floor(height/.063);
      for(let i=0;i<leaves;i++){
        const yy=.042+i*(height-.084)/(leaves-1);
        if(Math.abs(yy-height/2)<.032)continue;
        const louver=box(name+' shutter louver',cx,yy,.076,shutterWidth-.074,.045,.014,paint,parent,false);
        louver.rotation.x=-.34;
      }
    }
  }
  // IMG_0307/0309/0310 show the rear hip continuing beyond the whole
  // breakfast/buffet window, with a deep boxed eave facing the driveway.
  // Only this roof edge changes; the brick face and both apertures stay put.
  const westReturnZ=-10.08,eastReturnZ=-9.15,westEaveProjection=.60;
  // In IMG_0082 the vertical joints form little V notches just above the
  // sash. Cut each board to the roof pitch and recess both long edges.
  function cladGable(side,wallX,z0,z1,eaveY,ridgeY,ridgeZ){
    const end=side<0?'west':'east';
    const x=wallX+side*.032,grooveX=x-side*.009;
    const roofAt=z=>{
      const run=z<ridgeZ?ridgeZ-z0:z1-ridgeZ;
      return ridgeY-.012-Math.abs(z-ridgeZ)*(ridgeY-eaveY)/run;
    };
    function strip(a,b,xa,xb,bottomA,bottomB,material){
      const points=[[xa,bottomA,a],[xb,bottomB,b],[xb,roofAt(b),b],[xa,roofAt(a),a]];
      if(side>0)points.reverse();
      face(end+' gable vertical siding',points,material);
    }
    function course(start,stop,bottom){
      const count=Math.round((stop-start)/.18);
      const width=(stop-start)/count;
      for(let i=0;i<count;i++){
        const a=start+i*width,b=a+width;
        const paint=gableBoards[(i+Math.floor(i/4))%gableBoards.length];
        strip(a,a+.006,grooveX,x,bottom+.018,bottom,gableJoint);
        strip(a+.006,b-.006,x,x,bottom,bottom,paint);
        strip(b-.006,b,x,grooveX,bottom,bottom+.018,gableJoint);
      }
      box(end+' gable board underside',wallX+side*.011,bottom+.011,(start+stop)/2,.038,.019,stop-start,m.trim);
    }
    // The rear hip returns above the wider kitchen window and the AC.
    const hipReturn=side<0?westReturnZ:eastReturnZ;
    course(z0,hipReturn,eaveY-.19);
    course(hipReturn,ridgeZ,eaveY-.325);
    course(ridgeZ,front,eaveY-.325);
    course(front,z1-.05,eaveY-.19);
    for(const [start,stop] of [[z0,ridgeZ],[ridgeZ,z1]]){
      const outerX=wallX+side*inset;
      const underside=[[x,roofAt(start),start],[x,roofAt(stop),stop],
        [outerX,roofAt(stop),stop],[outerX,roofAt(start),start]];
      if(side>0)underside.reverse();
      face(end+' gable sloping soffit',underside,m.trim);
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
      cladGable(side,side<0?left:right,z0,z1,eaveY,ridgeY,ridgeZ);
      beam(name+' gable rake north',[side<0?x0:x1,eaveY-0.045,z0],[side<0?x0:x1,ridgeY-0.045,ridgeZ],0.13,0.17,m.trim);
      beam(name+' gable rake south',[side<0?x0:x1,ridgeY-0.045,ridgeZ],[side<0?x0:x1,eaveY-0.045,z1],0.13,0.17,m.trim);
    }
    box(name+' front fascia',(x0+x1)/2,eaveY-0.13,z1-0.01,x1-x0,0.21,0.11,m.trim);
    for (const [a,b] of rearSegments || [[x0,x1]]) {
      if(b-a>0.025){
        box(name+' rear fascia',(a+b)/2,eaveY-0.13,z0+0.01,b-a,0.21,0.11,m.trim);
        box(name+' rear soffit',(a+b)/2,eaveY-0.225,z0+.17,b-a,.045,.34,m.trim);
        gutterRun(name+' rear gutter',[a,eaveY-.018,z0-.025],[b,eaveY-.018,z0-.025],[0,0,-1]);
      }
    }
    gutterRun(name+' front gutter',[x0,eaveY-0.01,z1+0.015],[x1,eaveY-0.01,z1+0.015],[0,0,1]);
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
      const dx=q[0]-p[0],dz=q[2]-p[2],length=Math.hypot(dx,dz);
      gutterRun(name+' perimeter gutter',[p[0],eaveY-.018,p[2]],[q[0],eaveY-.018,q[2]],[dz/length,0,-dx/length]);
    }
    pipe(name+' ridge cap',a,b,0.038,m.roof);
  }
  function joinedRearHip(name,bounds,eaveY,pitch,mainRearZ) {
    // The aerial shows each rear arm running north–south into the main roof.
    // Their side planes continue beneath the main north slope; the visible
    // intersections form the two diagonal valleys without stretching the plan.
    const {x0,x1,z0}=bounds, cx=(x0+x1)/2, half=(x1-x0)/2;
    const westOuter=bounds===h.westWing;
    const westEdge=westOuter?x0+inset-westEaveProjection:x0;
    const top=eaveY+half*pitch, northApex=z0+half, joinZ=mainRearZ+half;
    const a=[cx,top,northApex], b=[cx,top,joinZ];
    // The wider west side shares the original ridge and north hip plane.
    // Its slightly shallower pitch meets the same ridge instead of adding
    // an independent awning or laying a second face over the old eave.
    roofFace(name+' north hip',[[x1,eaveY,z0],[westEdge,eaveY,z0],a]);
    // Stop the exposed side eave at the end of the lower board course.
    // Beyond this point the hip continues inside the main gable.
    const returnZ=westOuter?westReturnZ:eastReturnZ;
    const outer=westOuter?westEdge:x1,inner=westOuter?x0+inset:x1-inset;
    const sidePitch=westOuter?(top-eaveY)/(cx-westEdge):pitch;
    const cut=[inner,eaveY+Math.abs(inner-outer)*sidePitch,returnZ];
    roofFace(name+' west slope',[[westEdge,eaveY,z0],[westEdge,eaveY,westOuter?returnZ:joinZ],...(westOuter?[cut]:[]),b,a]);
    if(westOuter)roofFace(name+' east slope',[[x1,eaveY,joinZ],[x1,eaveY,z0],a,b]);
    else roofFace(name+' east slope',[[x1,eaveY,z0],[x1,eaveY,returnZ],cut,b,a],true);
    // Cover the exposed ends of the fascia and soffit without sharing
    // their end planes, which would flicker from the driveway.
    const capZ=returnZ+.003;
    const cap=[[outer,eaveY-.225,capZ],[inner,eaveY-.225,capZ],
      [inner,cut[1],capZ],[outer,eaveY,capZ]];
    face(name+' gable return trim',westOuter?cap:cap.reverse(),m.trim);
    box(name+' north fascia',(westEdge+x1)/2,eaveY-0.10,z0,x1-westEdge,0.17,0.12,m.trim);
    box(name+' north soffit',(westEdge+x1)/2,eaveY-.205,z0+.17,x1-westEdge,.04,.34,m.trim);
    gutterRun(name+' north gutter',[westEdge,eaveY-.018,z0-.024],[x1,eaveY-.018,z0-.024],[0,0,-1]);
    for(const x of [westEdge,x1]) {
      const endZ=x===outer?returnZ:mainRearZ;
      box(name+' side fascia',x,eaveY-0.10,(z0+endZ)/2,0.12,0.17,endZ-z0,m.trim);
      const soffitWidth=westOuter&&x===westEdge?westEaveProjection:inset;
      const soffitX=x===westEdge?x+soffitWidth/2:x-soffitWidth/2,soffitStart=z0+.34;
      box(name+' side soffit',soffitX,eaveY-.205,(soffitStart+endZ)/2,soffitWidth,.04,endZ-soffitStart,m.trim);
      gutterRun(name+' side gutter',[x,eaveY-.018,z0],[x,eaveY-.018,endZ],[x===westEdge?-1:1,0,0]);
    }
    pipe(name+' ridge cap',a,b,0.038,m.roof);
    if(westOuter)roofPhotoDetails.breakfastOverhang={
      sourcePhotos:['IMG_0307.jpeg','IMG_0309.jpeg','IMG_0310.jpeg'],
      window:'west kitchen buffet window',wallX:inner,eaveX:westEdge,
      northZ:z0,returnZ,projection:westEaveProjection,eaveY,
      soffitBottom:eaveY-.225,fasciaHeight:.17,sidePitch,
      construction:'Continuous west rear hip with pale boxed soffit, fascia, closed return and folded open gutter',
      dimensionsStatus:'Photo estimates fitted to the existing breakfast-room window; not measured construction dimensions',
      preserved:'Wall footprint, both driveway window apertures, main roof planes, original ridge and east wing',
      eraAssignment:[1981,1987,2026]
    };
  }

  // Main rectangular body and the two rear arms preserve the aerial footprint.
  const main=h.main, base=h.wallY??0.25, eave=h.eaveY??2.98, ridge=h.ridgeY??4.65;
  const front=main.z1-(h.porchDepth??1.42), inset=h.wallInset??0.27;
  const ridgeZ=h.ridgeZ??(main.z0+(main.z1-main.z0)*0.47);
  const northPitch=(ridge-eave)/(ridgeZ-main.z0);
  const left=main.x0+inset, right=main.x1-inset, wallTop=eave-0.16;
  const rear=main.z0+inset;
  const w=right-left, porchY=base+0.035;
  const doorX=h.frontDoorX??(left+w*0.59),entry=h.exteriorOpenings.frontDoor;
  const portalWidth=entry.width+2*entry.jamb;
  const frontWindows=Object.entries(h.exteriorOpenings.frontWindows).map(([id,config])=>({
    ...config,id,name:`front ${id} windows`,x:left+w*config.centerFraction,
    width:config.width??w*config.widthFraction,bottom:base+config.sillAboveBase,
  }));
  const {westWindows,utilityWindow}=h.exteriorOpenings;
  const west=h.westWing?{x0:h.westWing.x0+inset,x1:h.westWing.x1-inset,z0:h.westWing.z0+inset,z1:rear}:null;
  const east=h.eastWing?{x0:h.eastWing.x0+inset,x1:h.eastWing.x1-inset,z0:h.eastWing.z0+inset,z1:rear}:null;
  const {familyWindow,hallWindow,utilityDoor,kitchenDoor}=h.exteriorOpenings;
  const courtX=familyWindow.x;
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
    ...frontWindows.map(window=>windowOpening(window.x,window.width,window.bottom,window.height)),
    doorOpening(doorX,portalWidth,entry.height+entry.head)
  ],base,wallTop);
  const eastWindows=h.exteriorOpenings.eastWindows;
  exteriorWall('east exterior wall',[right,front],[right,east?east.z0:rear],
    eastWindows.map(w=>windowOpening(w.z,w.width,porchY+w.sillAboveFloor,w.height)),base,wallTop);
  if(east){
    exteriorWall('east wing rear wall',[right,east.z0],[east.x0,east.z0],
      masterRearWindows.centers.map(x=>windowOpening(x,masterRearWindows.width,
        porchY+masterRearWindows.sillAboveFloor,masterRearWindows.height)),base,wallTop);
    exteriorWall('east courtyard return',[east.x0,east.z0],[east.x0,rear],[],base,wallTop);
  }
  exteriorWall('courtyard exterior wall',[east?east.x0:right,rear],[west?west.x1:left,rear],[
    ...[familyWindow,hallWindow].map(w=>windowOpening(w.x,w.width,porchY+w.sillAboveFloor,w.height))
  ],base,wallTop);
  if(west){
    exteriorWall('west courtyard return',[west.x1,rear],[west.x1,west.z0],[
      doorOpening(kitchenDoor.z,kitchenDoor.width,kitchenDoor.height)
    ],base,wallTop);
    exteriorWall('west wing rear wall',[west.x1,west.z0],[left,west.z0],[
      windowOpening(utilityWindow.x,utilityWindow.width,porchY+utilityWindow.sillAboveFloor,utilityWindow.height),
      doorOpening(utilityDoor.x,utilityDoor.width,utilityDoor.height)
    ],base,wallTop);
  }
  exteriorWall('west exterior wall',[left,west?west.z0:rear],[left,front],
    westWindows.map(w=>windowOpening(w.z,w.width,porchY+w.sillAboveFloor,w.height)),base,wallTop);
  box('main foundation',(left+right)/2,base/2,(rear+front)/2,right-left,Math.max(base,0.1),front-rear,foundation);
  for(const [label,wing] of [['west rear wing',h.westWing],['east rear wing',h.eastWing]]){
    if(!wing)continue;
    const b={x0:wing.x0+inset,x1:wing.x1-inset,z0:wing.z0+inset,z1:rear};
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
  // IMG_0032 resolves a ribbed turbine, capped vent and short dark pipe.
  // All boots follow the actual existing roof plane rather than a guessed
  // horizontal height. These details remain in the roof cutaway category.
  {
    const galvanized=new THREE.MeshStandardMaterial({color:0xb1b5ae,roughness:.50,metalness:.68});
    galvanized.name='Rear roof weathered silver galvanized fittings';
    const metalSeam=new THREE.MeshStandardMaterial({color:0x707a76,roughness:.63,metalness:.52});
    metalSeam.name='Rear roof turbine narrow folded vane seams';
    const ventWeathered=new THREE.MeshStandardMaterial({color:0x76655b,roughness:.83,metalness:.26});
    ventWeathered.name='Rear roof small weathered capped vent';
    const ventDark=new THREE.MeshStandardMaterial({color:0x3f3936,roughness:.88,metalness:.12});
    ventDark.name='Rear roof dark pipe and collar';
    const mainNorthY=(x,z)=>eave+(z-main.z0)*northPitch;
    const wingRoofY=(wing,x,z)=>eave+Math.min(x-wing.x0,wing.x1-x,z-wing.z0)*northPitch;
    function roofFlash(name,x,z,width,depth,heightAt,material){
      const corners=[[-width/2,-depth/2],[-width/2,depth/2],[width/2,depth/2],[width/2,-depth/2]];
      face(name,corners.map(([dx,dz])=>[x+dx,heightAt(x+dx,z+dz)+.012,z+dz]),material);
    }
    function roofCollar(name,x,z,radius,height,heightAt,material){
      const baseY=heightAt(x,z),positions=[],uvs=[],indices=[],segments=24;
      for(let ring=0;ring<2;ring++)for(let i=0;i<=segments;i++){
        const a=i/segments*Math.PI*2,xx=x+Math.cos(a)*radius,zz=z+Math.sin(a)*radius;
        positions.push(xx,ring?baseY+height:heightAt(xx,zz)+.014,zz);uvs.push(i/segments,ring);
      }
      for(let i=0;i<segments;i++){const a=i,b=i+1,c=i+segments+1,d=c+1;indices.push(a,c,b,b,c,d);}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
      addMesh(name,geometry,material);
    }
    function ring(name,x,y,z,radius,tube,material){
      const mesh=addMesh(name,new THREE.TorusGeometry(radius,tube,5,28),material);mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);return mesh;
    }
    const turbine={x:.30,z:-8.40},turbineY=mainNorthY(turbine.x,turbine.z);
    roofFlash('historical turbine sloped flashing',turbine.x,turbine.z,.66,.62,mainNorthY,galvanized);
    roofCollar('historical turbine slope-fitted throat',turbine.x,turbine.z,.145,.235,mainNorthY,galvanized);
    const profile=[[.145,.222],[.202,.247],[.265,.302],[.288,.405],[.277,.493],[.224,.566],[.119,.620],[.035,.642],[0,.646]];
    const head=addMesh('historical silver turbine curved head',new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),36),galvanized);
    head.position.set(turbine.x,turbineY,turbine.z);
    for(let i=0;i<18;i++){
      const angle=i/18*Math.PI*2;
      const points=profile.slice(1,-1).map(([r,y],j)=>{
        const a=angle+(j/(profile.length-3)-.5)*.48;
        return new THREE.Vector3(turbine.x+Math.cos(a)*(r+.0025),turbineY+y,turbine.z+Math.sin(a)*(r+.0025));
      });
      addMesh('historical turbine curved folded vane seam',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),13,.0038,4,false),metalSeam);
    }
    ring('historical turbine lower rolled rim',turbine.x,turbineY+.247,turbine.z,.203,.006,galvanized);
    ring('historical turbine throat seam',turbine.x,turbineY+.214,turbine.z,.147,.004,metalSeam);
    rearPhotoDetails.roofFittings.push({id:'rear-roof-turbine',type:'silver ribbed turbine ventilator',
      x:turbine.x,z:turbine.z,baseY:turbineY,roofPlane:'main north slope',height:.646,headDiameter:.576,
      flashing:[.66,.62],vaneCount:18,category:'roof',placement:'Estimated from photograph; base sampled from the unchanged roof plane'});

    const capped={x:-2.55,z:-7.95},cappedY=mainNorthY(capped.x,capped.z);
    roofFlash('historical capped vent sloped flashing',capped.x,capped.z,.30,.32,mainNorthY,ventWeathered);
    roofCollar('historical capped vent slope-fitted base',capped.x,capped.z,.070,.11,mainNorthY,ventWeathered);
    pipe('historical capped vent narrow stem',[capped.x,cappedY+.085,capped.z],[capped.x,cappedY+.285,capped.z],.055,ventWeathered);
    ring('historical capped vent shadow opening',capped.x,cappedY+.282,capped.z,.058,.007,ventDark);
    const hood=addMesh('historical capped vent weathered rain hood',new THREE.LatheGeometry([[.102,.310],[.105,.322],[.078,.357],[.028,.377],[0,.383]].map(([r,y])=>new THREE.Vector2(r,y)),24),ventWeathered);
    hood.position.set(capped.x,cappedY,capped.z);
    for(const dx of [-.052,.052])box('historical capped vent hood support',capped.x+dx,cappedY+.300,capped.z,.010,.046,.015,ventWeathered);
    rearPhotoDetails.roofFittings.push({id:'rear-roof-capped-vent',type:'small weathered capped vent',
      x:capped.x,z:capped.z,baseY:cappedY,roofPlane:'main north slope',height:.383,capDiameter:.210,
      flashing:[.30,.32],category:'roof',placement:'Estimated position and weathered color; exact vent function is unconfirmed'});

    if(h.westWing){
      const vent={x:-4.25,z:-12.60},heightAt=(x,z)=>wingRoofY(h.westWing,x,z),ventY=heightAt(vent.x,vent.z);
      roofFlash('historical short vent sloped flashing',vent.x,vent.z,.30,.32,heightAt,ventDark);
      roofCollar('historical short vent slope-fitted boot',vent.x,vent.z,.075,.105,heightAt,ventDark);
      const pipeMesh=addMesh('historical short open dark roof pipe',new THREE.CylinderGeometry(.044,.044,.23,20,1,true),ventDark);
      pipeMesh.position.set(vent.x,ventY+.205,vent.z);
      ring('historical short roof pipe open rim',vent.x,ventY+.320,vent.z,.043,.004,ventDark);
      const throat=addMesh('historical short roof pipe recessed dark bore',new THREE.CircleGeometry(.040,20),m.dark,work,false);
      throat.rotation.x=-Math.PI/2;throat.position.set(vent.x,ventY+.258,vent.z);
      rearPhotoDetails.roofFittings.push({id:'rear-wing-dark-pipe',type:'short open dark pipe',x:vent.x,z:vent.z,
        baseY:ventY,roofPlane:'west wing east slope',height:.324,pipeDiameter:.088,flashing:[.30,.32],
        category:'roof',placement:'Provisional wing mapping; base follows the existing joined hip slope'});
    }
  }
  category='shell';

  // The front roof covers a continuous porch, with slim posts and a low slab.
  box('front porch slab',(left+right)/2,porchY-0.07,(front+main.z1-0.20)/2,right-left,0.14,main.z1-front-0.20,m.concrete);
  category='ceiling';
  box('porch ceiling',(left+right)/2,eave-0.215,(front+main.z1-0.18)/2,right-left,0.065,main.z1-front-0.18,porchPaint);
  category='shell';
  // The historical frontage has a continuous plain header and slim square
  // posts, without the generic decorative capitals and plinths used before.
  box('porch continuous plain head beam',(left+right)/2,eave-.275,main.z1-.24,right-left,.13,.13,porchPaint);
  const postPositions=h.porchPostXs??[left+0.08,left+w*.22,left+w*.43,doorX-0.88,doorX+0.88,right-0.08];
  for(const px of postPositions){
    box('porch post',px,(porchY+eave-0.22)/2,main.z1-0.24,0.09,eave-0.22-porchY,0.09,porchPaint);
    colliders.push({name:'porch post',minX:px-0.08,maxX:px+0.08,minZ:main.z1-0.32,maxZ:main.z1-0.16});
  }
  // Photo-visible low side railing closes only the west edge of the porch.
  const railX=left+0.05, railZ0=front+0.08, railZ1=main.z1-0.24;
  for(const yy of [porchY+0.12,porchY+0.78]) box('west porch side rail',railX,yy,(railZ0+railZ1)/2,0.045,0.035,railZ1-railZ0,m.trim);
  const railCount=Math.max(2,Math.floor((railZ1-railZ0)/0.13));
  for(let i=0;i<=railCount;i++) box('west porch baluster',railX,porchY+0.45,railZ0+(railZ1-railZ0)*i/railCount,0.022,0.66,0.022,m.trim);
  box('front entry lower step',doorX,Math.max(0.04,base*0.30),main.z1+0.28,1.78,Math.max(0.08,base*0.60),0.60,m.concrete);
  box('front entry upper step',doorX,base*0.67,main.z1-0.03,1.68,base*0.66,0.48,m.concrete);

  for(const window of frontWindows){
    windowUnit(window.name,window.x,window.bottom,front+.012,window.width,window.height,0,2,3,
      {...frontWindowStyle,frame:frontSashPaint,grid:{columns:window.columns,rows:window.rows}});
    shuttersAt(window.name,window.x,window.bottom,front+.015,window.width,window.height,window.shutterWidth);
  }

  const frontEntry=buildFrontEntry(THREE,{x:doorX,y:porchY,wallZ:front,...entry,
    paint:entryPaint,panelPaint:entryPanelPaint,casing:entryCasing,glass:entryGlass,
    threshold:m.metal,paving:m.concrete});
  work.add(frontEntry.group);
  colliders.push(...frontEntry.colliders);
  for(const side of [-1,1]){
    const lampX=doorX+side*1.07, lampY=base+1.68;
    box('porch lantern wall plate',lampX,lampY,front+0.04,0.12,0.29,0.055,warmMetal);
    box('porch lantern glass',lampX,lampY,front+0.14,0.13,0.21,0.11,m.glass);
    for(const yy of [lampY-0.13,lampY+0.13]) box('porch lantern cap',lampX,yy,front+0.14,0.18,0.035,0.16,warmMetal);
  }

  const sideGlass = rearWindowGlass.clone();
  sideGlass.name = 'East wall screened glazing';
  sideGlass.color.setHex(0x4a5654);
  sideGlass.opacity = 0.60;
  for (const side of eastWindows) {
    windowUnit('east '+side.room+' window',right+.016,porchY+side.sillAboveFloor,side.z,
      side.width,side.height,Math.PI/2,1,1,{...rearWindowStyle,glass:sideGlass,
        grid:{columns:side.panels,rows:1},reference:'IMG_0074/0075/0078: screened opening facing the east passage.'});
  }
  const condenser=buildEastSideCondenser(THREE,site,right);
  work.add(condenser.group);
  colliders.push(condenser.collider);

  const westGlass=sideGlass.clone();
  westGlass.name='West wall screened glazing';
  for(const side of westWindows){
    const name='west kitchen '+side.location+' window';
    const bottom=porchY+side.sillAboveFloor;
    windowUnit(name,left-.016,bottom,side.z,side.width,side.height,-Math.PI/2,1,1,
      {...rearWindowStyle,glass:westGlass,grid:{columns:side.panels,rows:1},reference:'IMG_0082.webp'});
    shuttersAt(name,left-.016,bottom,side.z,side.width,side.height,side.shutterWidth,-Math.PI/2,westShutterPaint,westShutterRecess);
  }
  for(const px of [main.x0+0.04,main.x1-0.04]){
    pipe('front downspout upper',[px,eave-0.05,main.z1-0.03],[px,eave-0.34,main.z1-0.19],0.035,m.trim);
    pipe('front downspout',[px,eave-0.34,main.z1-0.19],[px,0.22,main.z1-0.19],0.035,m.trim);
    pipe('front downspout shoe',[px,0.22,main.z1-0.19],[px,0.12,main.z1+0.05],0.035,m.trim);
  }

  // The family photographs now resolve rear frame color and construction.
  // Narrow metal frames, horizontal bars and shallow concrete sills follow
  // the historical views. Jared confirmed two master windows facing north;
  // IMG_0079 sets their proportions, centers and common head height.
  if(h.westWing){
    windowUnit('estimated west rear window',utilityWindow.x,porchY+utilityWindow.sillAboveFloor,
      west.z0-.016,utilityWindow.width,utilityWindow.height,Math.PI,1,3,rearWindowStyle);
  }
  if(h.eastWing){
    const b=h.eastWing;
    for(const [i,x]of masterRearWindows.centers.entries())windowUnit('master north window '+(i+1),
      x,porchY+masterRearWindows.sillAboveFloor,b.z0+inset-.016,
      masterRearWindows.width,masterRearWindows.height,Math.PI,1,3,rearWindowStyle);
  }
  // The upper sash is three lights high and the lower sash two in each
  // equal section. The small hall window in the wider view has one rail.
  const courtyardStyle={frame:m.trim,glass:rearWindowGlass,sill:m.brick,reference:'IMG_0032 and IMG_0080'};
  const pictureGlass=rearWindowGlass.clone();pictureGlass.opacity=.16;
  pictureGlass.name='Family window light neutral glazing';
  windowUnit('family room picture window',courtX,porchY+familyWindow.sillAboveFloor,rear-.016,
    familyWindow.width,familyWindow.height,Math.PI,3,3,
    {...courtyardStyle,glass:pictureGlass,meeting:.41,divisions:{columns:3,upperRows:3,lowerRows:2}});
  // Viewed past the west arm of the chair through the left picture bay.
  // The bracket scrolls hang on the brick beyond the kitchen-door jamb.
  if(west){
    const previousCategory=category;category='historicalPatioShelf';
    const x=west.x1,z=kitchenDoor.z-1.38,y=porchY+1.39;
    const iron=fallback(0x35312a,.64);iron.name='Courtyard shelf black iron';
    box('Pale plant ledge on courtyard brick',x+.127,y,z,.254,.041,1.09,m.trim);
    for(const s of [-1,1]){
      const zz=z+s*.348;
      box('Plant shelf wall strap',x+.008,y-.173,zz,.016,.308,.031,iron);
      box('Plant shelf bearer',x+.114,y-.031,zz,.222,.018,.026,iron);
      const curl=new THREE.CatmullRomCurve3([[.016,-.27],[.048,-.29],[.071,-.262],[.027,-.208],[.04,-.15],[.122,-.135],[.196,-.098],[.209,-.034]].map(([dx,dy])=>new THREE.Vector3(x+dx,y+dy,zz)));
      addMesh('Curled wrought iron shelf bracket',new THREE.TubeGeometry(curl,26,.008,7),iron);
    }
    // IMG_0244 resolves a blue container and one small plant. The remembered
    // screened bug box joins the middle of this ledge from the backyard kit.
    const blueContainer=fallback(0x315c9d,.67),clay=fallback(0xb3a06b,.92),foliage=fallback(0x46673e,.95);
    blueContainer.name='Patio shelf cobalt blue container';clay.name='Patio shelf warm tan plant pot';
    const container=addMesh('Small blue container on patio shelf',new THREE.CylinderGeometry(.079,.083,.132,20),blueContainer);
    container.position.set(x+.124,y+.0875,z-.34);
    const blueLid=addMesh('Rounded blue shelf container lid',new THREE.SphereGeometry(1,14,8),blueContainer);
    blueLid.scale.set(.082,.026,.082);blueLid.position.set(x+.124,y+.157,z-.34);
    const pot=addMesh('Small tan patio shelf plant pot',new THREE.CylinderGeometry(.094,.071,.134,18),clay);
    pot.position.set(x+.124,y+.0875,z+.335);
    const potRim=addMesh('Tan patio plant pot rolled rim',new THREE.TorusGeometry(.089,.009,5,20),clay);
    potRim.rotation.x=Math.PI/2;potRim.position.set(x+.124,y+.157,z+.335);
    for(let j=0;j<12;j++){
      const a=j*2.4,leaf=addMesh('Small leafy plant on courtyard shelf',new THREE.SphereGeometry(1,7,5),foliage);
      leaf.scale.set(.029,.079,.039);leaf.rotation.set(.5*Math.cos(a),0,-.75*Math.sin(a));
      leaf.position.set(x+.124+.048*Math.sin(a),y+.182+.018*(j%3),z+.335+.055*Math.cos(a));
    }
    rearPhotoDetails.windowShelf={wallX:x,centerZ:z,height:y,topY:y+.0205,width:1.09,depth:.254,
      references:['IMG_0115.jpeg','IMG_0243.jpeg','IMG_0244.jpeg'],contents:['blue container','wooden mesh-sided bug box','small plant in a tan pot'],
      bugBoxPlacement:'Jared confirmed the bug box belonged on this patio shelf.',eras:[1981,1987],estimated:true};
    category=previousCategory;
  }
  windowUnit('small courtyard hall window',hallWindow.x,porchY+hallWindow.sillAboveFloor,rear-.016,
    hallWindow.width,hallWindow.height,Math.PI,1,1,
    {...courtyardStyle,meeting:.5,divisions:{columns:1,upperRows:1,lowerRows:1}});

  // Cream gutters and smooth offset downspouts are prominent in the backyard
  // photographs. The west corner offset now drains the wider driveway eave
  // resolved in IMG_0310; its wall footprint and window openings stay put.
  for(const [label,wing,px]of [
    ['west rear',h.westWing,left+.12],['east rear',h.eastWing,right-.12]
  ]){
    if(!wing)continue;
    if(wing===h.westWing){
      const edgeX=left-westEaveProjection-.017,wallX=left-.055,z=wing.z0+.52;
      rectangularDownspout(label+' curved rectangular downspout',[
        [edgeX,eave-.018,z],[edgeX,eave-.16,z],[wallX-.10,eave-.31,z],
        [wallX,eave-.42,z],[wallX,.39,z],[wallX-.08,.25,z],[wallX-.27,.20,z]
      ]);
      for(const yy of [.69,1.75])box(label+' downspout wall strap',wallX+.006,yy,z,.045,.025,.092,m.trim);
      roofPhotoDetails.breakfastOverhang.downspout={name:label+' curved rectangular downspout',z,wallX,
        location:'Driveway face near the northwest corner, offset from the outer gutter back to the brick'};
      continue;
    }
    const edgeZ=wing.z0-.025,wallZ=wing.z0+inset-.055;
    rectangularDownspout(label+' curved rectangular downspout',[
      [px,eave-.018,edgeZ],[px,eave-.16,edgeZ],[px,eave-.31,wallZ-.06],
      [px,eave-.42,wallZ],[px,.39,wallZ],[px,.25,wallZ-.08],[px,.20,wallZ-.27]
    ]);
    for(const yy of [.69,1.75])box(label+' downspout wall strap',px,yy,wallZ+.006,.092,.025,.045,m.trim);
  }
  if(east){
    const px=east.x0-.10,edgeZ=main.z0-.025,wallZ=rear-.058;
    rectangularDownspout('courtyard corner curved rectangular downspout',[
      [px,eave-.018,edgeZ],[px,eave-.15,edgeZ],[px,eave-.30,wallZ-.06],
      [px,eave-.40,wallZ],[px,.40,wallZ],[px,.25,wallZ-.06],[px,.19,wallZ-.28]
    ]);
    for(const yy of [.69,1.75])box('courtyard downspout wall strap',px,yy,wallZ+.006,.092,.025,.045,m.trim);
  }
  const bulbMaterial=new THREE.MeshStandardMaterial({color:0xf0ead7,roughness:.37,emissive:0xffe3b0,emissiveIntensity:.045});
  const lampX=courtX+familyWindow.width/2+.32,lampY=eave-.34,lampZ=rear-.045;
  box('photographed courtyard light dark wall plate',lampX,lampY,lampZ,.073,.092,.026,m.dark);
  pipe('courtyard lamp short arm',[lampX,lampY,lampZ],[lampX,lampY-.025,lampZ-.095],.014,m.dark);
  const globe=addMesh('courtyard bare globe light',new THREE.SphereGeometry(.052,12,8),bulbMaterial);
  globe.position.set(lampX,lampY-.084,lampZ-.10);globe.scale.y=1.22;
  if(east){
    // IMG_9959(1) shows the outer northwest corner of the projecting rear
    // wing. Keep this paired directional fitting separate from the single
    // courtyard globe visible in the other family photograph.
    const px=east.x0+.14,wallZ=east.z0-.060,edgeZ=h.eastWing.z0-.024;
    rectangularDownspout('photographed northwest corner downspout',[
      [px,eave-.015,edgeZ],[px,eave-.14,edgeZ],[px,eave-.27,wallZ-.07],
      [px,eave-.40,wallZ],[px,.40,wallZ],[px,.27,wallZ-.065],[px,.205,wallZ-.29]
    ]);
    for(const yy of [.72,1.75]){
      box('northwest downspout folded wall strap',px,yy,wallZ+.006,.094,.026,.046,m.trim);
      for(const xx of [px-.047,px+.047])box('northwest downspout strap screw',xx,yy,wallZ-.020,.009,.009,.005,windowTrack,work,false);
    }
    const mount=[east.x0+.73,eave-.32,east.z0-.036];
    const fittingMaterial=new THREE.MeshStandardMaterial({color:0xc8c3af,roughness:.47,metalness:.34});
    fittingMaterial.name='Photographed twin floodlight aged cream fitting';
    const socketMaterial=new THREE.MeshStandardMaterial({color:0x625f54,roughness:.58,metalness:.30});
    socketMaterial.name='Photographed twin floodlight dark sockets';
    const lensMaterial=new THREE.MeshStandardMaterial({color:0xf1eedf,roughness:.29,emissive:0xffebc4,emissiveIntensity:.065});
    lensMaterial.name='Photographed twin floodlight white bulb faces';
    const plate=addMesh('photographed twin light round wall plate',new THREE.CylinderGeometry(.067,.067,.026,20),fittingMaterial);
    plate.position.set(...mount);plate.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));
    const headDirections=[];
    for(const sign of [-1,1]){
      const anchor=new THREE.Vector3(mount[0]+sign*.031,mount[1]-.005,mount[2]-.022);
      const joint=new THREE.Vector3(mount[0]+sign*.105,mount[1]-.030,mount[2]-.103);
      pipe('twin light articulated '+(sign<0?'west':'east')+' arm',anchor.toArray(),joint.toArray(),.013,fittingMaterial);
      const pivot=addMesh('twin light adjustable knuckle',new THREE.SphereGeometry(.024,12,8),socketMaterial);pivot.position.copy(joint);
      const direction=new THREE.Vector3(sign*.71,-.32,-.63).normalize();
      headDirections.push(direction.toArray());
      const socketEnd=joint.clone().addScaledVector(direction,.063);
      pipe('twin light dark lamp socket',joint.toArray(),socketEnd.toArray(),.024,socketMaterial);
      const bodyProfile=[[.021,0],[.027,.020],[.046,.057],[.060,.085],[.061,.106],[.055,.117]];
      const body=addMesh('twin light flared reflector bulb',new THREE.LatheGeometry(bodyProfile.map(([r,y])=>new THREE.Vector2(r,y)),20),fittingMaterial);
      body.position.copy(socketEnd);body.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
      const lensPosition=socketEnd.clone().addScaledVector(direction,.117);
      const lens=addMesh('twin light frosted round bulb face',new THREE.CircleGeometry(.055,24),lensMaterial,work,false);
      lens.position.copy(lensPosition);lens.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),direction);
      const lip=addMesh('twin light pale rim',new THREE.TorusGeometry(.056,.004,6,24),fittingMaterial);
      lip.position.copy(lensPosition);lip.quaternion.copy(lens.quaternion);
    }
    roofPhotoDetails.pairedLight={mount,normal:[0,0,-1],headDirections,headCount:2,
      reference:'IMG_9959(1).jpeg',location:'North eave near the east/master wing northwest corner',
      separateCourtyardGlobe:true,positionStatus:'Photo relationship, exact wall position inferred'};
  }
  // IMG_0080 puts the meter about 0.6 m from the patio corner, on the
  // pier to the left of the screen door as viewed from the yard.
  if(west){
    const sx=west.x1-.62,wallZ=west.z0;
    const service=new THREE.Group();service.name='photographed rear electrical service';
    service.position.set(sx,0,wallZ);service.rotation.y=Math.PI;service.userData.category='shell';work.add(service);
    const serviceMetal=new THREE.MeshStandardMaterial({color:0x969a91,roughness:.78,metalness:.38});
    serviceMetal.name='Rear service weathered gray metal';
    const serviceDark=new THREE.MeshStandardMaterial({color:0x666b63,roughness:.88,metalness:.24});
    serviceDark.name='Rear service gray seams and wear';
    const meterFace=new THREE.MeshStandardMaterial({color:0xc9c9b7,roughness:.66});
    meterFace.name='Rear service pale unreadable meter face';
    const meterGlass=new THREE.MeshStandardMaterial({color:0xaab6ad,roughness:.26,metalness:.08,transparent:true,opacity:.38,depthWrite:false});
    meterGlass.name='Rear service meter glass cover';
    function serviceTube(name,points,radius,material){
      return addMesh(name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),28,radius,6,false),material,service);
    }
    box('rear service cabinet body',0,1.22,.065,.30,.62,.14,serviceMetal,service);
    box('rear service cabinet recessed door seam',0,1.22,.139,.278,.588,.009,serviceDark,service,false);
    box('rear service cabinet weathered cover',0,1.22,.147,.266,.575,.012,serviceMetal,service);
    box('rear service cabinet folded top lip',0,1.541,.079,.318,.023,.167,serviceMetal,service);
    for(const y of [1.025,1.415])box('rear service cabinet small hinge',-.139,y,.156,.019,.047,.023,serviceDark,service);
    box('rear service cabinet simple latch',.105,1.18,.160,.018,.063,.014,serviceDark,service);
    for(const [x,y,height]of [[-.092,1.24,.28],[-.048,1.07,.12],[.041,1.35,.19],[.079,1.15,.25]])
      box('rear service cabinet subtle vertical weathering',x,y,.1545,.0035,height,.002,serviceDark,service,false);
    box('rear meter rectangular mounting plate',0,1.93,.024,.236,.285,.068,serviceMetal,service);
    const housing=addMesh('rear meter circular metal housing',new THREE.CylinderGeometry(.109,.109,.070,28),serviceMetal,service);
    housing.rotation.x=Math.PI/2;housing.position.set(0,1.93,.092);
    const dial=addMesh('rear meter pale face without invented readings',new THREE.CircleGeometry(.094,28),meterFace,service,false);dial.position.set(0,1.93,.130);
    for(let i=0;i<4;i++){
      const dot=addMesh('rear meter tiny dark indicator',new THREE.CircleGeometry(.010,10),serviceDark,service,false);dot.position.set((i-1.5)*.033,1.948,.132);
    }
    box('rear meter tiny unreadable register',0,1.905,.133,.061,.010,.002,serviceDark,service,false);
    const dome=addMesh('rear meter rounded clear cover',new THREE.LatheGeometry([[.099,0],[.101,.013],[.093,.041],[.071,.056],[.033,.063],[0,.065]].map(([r,y])=>new THREE.Vector2(r,y)),28),meterGlass,service,false);
    dome.rotation.x=Math.PI/2;dome.position.set(0,1.93,.128);
    pipe('rear meter lower connecting conduit',[0,1.53,.055],[0,1.79,.055],.022,serviceMetal,service);
    serviceTube('rear service lower conduit',[[.045,.91,.060],[.045,.83,.060],[-.045,.75,.047],[-.045,.23,.047]],.017,serviceMetal);
    serviceTube('rear service eave offset conduit',[[0,2.065,.055],[0,2.56,.055],[0,2.73,.120],[0,2.87,.410],[0,3.24,.48]],.021,serviceMetal);
    for(const y of [2.24,2.54]){
      box('rear service conduit wall saddle',0,y,.050,.076,.028,.063,serviceMetal,service);
      for(const x of [-.031,.031])box('rear service saddle screw',x,y,.084,.007,.007,.004,serviceDark,service,false);
    }
    serviceTube('rear service short downturned weatherhead',[[0,3.24,.48],[0,3.31,.49],[0,3.32,.54],[0,3.27,.57]],.027,serviceMetal);
    serviceTube('rear service dark drip loop',[[0,3.27,.575],[.10,3.14,.58],[.16,3.02,.55],[.10,2.94,.51],[-.035,3.05,.485],[0,3.23,.48]],.009,m.dark);
    rearPhotoDetails.electricalService={id:'rear-utility-electrical-service',wall:'west wing north wall',normal:[0,0,-1],
      x:sx,z:wallZ,cabinetCenterY:1.22,cabinetDimensions:[.30,.62,.14],meterCenterY:1.93,meterDiameter:.218,
      cabinetFaceBounds:{minX:sx-.159,maxX:sx+.159},serviceHeadY:3.32,category:'shell',
      collisionAdded:false,positionStatus:'IMG_0080 places the meter between the patio corner and the utility door on the north wall. Exact dimensions are estimates.'};
  }

  // Jared identifies the narrow multi-light doorway as the kitchen exit and
  // the screen doorway as the utility exit. Both use the existing room shell;
  // the former provisional west-facing utility aperture is closed above.
  const outsideDoors=[];
  function rearDoor(label,config){
    const {x,z,width,height,normal,axis}=config;
    const screenDoor=label==='utility',garageDoor=label==='garageSide';
    const knobMetal=label==='kitchen'?kitchenBrass:warmMetal;
    const porchY=garageDoor?g.wallY:h.wallY+.035;
    const side=screenDoor?1:-1,outward=screenDoor||garageDoor;
    const hingeDepth=outward?.071:-.005;
    const hingeX=x+side*normal[2]*width/2+normal[0]*hingeDepth;
    const hingeZ=z-side*normal[0]*width/2+normal[2]*hingeDepth;
    const frame=new THREE.Group();frame.name=label+' exterior doorway';
    frame.position.set(x,porchY,z);frame.rotation.y=Math.atan2(normal[0],normal[2]);work.add(frame);
    const leaf=new THREE.Group();leaf.name=label+' exterior door leaf';leaf.userData.category=label+'Door';frame.add(leaf);
    for(const y of [.19,height/2,height-.19]){
      const barrel=addMesh(label+' hinge pin',new THREE.CylinderGeometry(.009,.009,.095,10),warmMetal,leaf);
      barrel.position.set(side*width/2,y,hingeDepth);
    }
    if(garageDoor){
      // The white service door in IMG_0096 has a long upper panel, a short
      // lower panel and a round knob on the right as seen from the yard.
      box('garage side painted door',0,height/2,.031,width,height,.052,rearDoorPaint,leaf);
      for(const [bottom,top]of [[.13,.73],[.82,height-.105]]){
        const w=width-.19,h=top-bottom,cy=(top+bottom)/2;
        for(const face of [-1,1]){
          box('garage side recessed panel',0,cy,.031+face*.027,w,h,.004,rearDoorPanelPaint,leaf);
          for(const s of [-1,1]){
            box('garage side panel edge',s*w/2,cy,.031+face*.032,.022,h+.022,.018,rearDoorPaint,leaf);
            box('garage side panel rail',0,cy+s*h/2,.031+face*.032,w-.022,.022,.018,rearDoorPaint,leaf);
          }
        }
      }
      // Jared confirms there was no lantern by the garage hammock attachment.
      // IMG_0246 supports the plain siding and small hammock fixture here.
    }else if(screenDoor){
      const meshScreen=new THREE.MeshStandardMaterial({color:0x39413e,roughness:.94,transparent:true,opacity:.58,depthWrite:false});
      meshScreen.name='Photographed utility dark insect screen';
      // The lower solid panel is about a third of the leaf in IMG_0080.
      const stile=.126,screenWidth=width-2*stile;
      for(const side of [-1,1])box(label+' white screen-door stile',side*(width-stile)/2,height/2,.036,stile,height,.064,rearDoorPaint,leaf);
      for(const [y,railHeight]of [[.31,.62],[1.265,.05],[height-.065,.13]]){
        box(label+' white screen-door rail',0,y,.036,screenWidth,railHeight,.064,rearDoorPaint,leaf);
      }
      for(const [low,high]of [[.62,1.24],[1.29,height-.13]]){
        box(label+' fine dark screen',0,(low+high)/2,.033,screenWidth,high-low,.004,meshScreen,leaf,false);
        for(let xx=-screenWidth/2+.02;xx<screenWidth/2;xx+=.027)box(label+' sparse screen vertical thread',xx,(low+high)/2,.037,.0012,high-low,.0012,windowTrack,leaf,false);
        for(let yy=low+.025;yy<high;yy+=.027)box(label+' sparse screen horizontal thread',0,yy,.037,screenWidth,.0012,.0012,windowTrack,leaf,false);
      }
      box(label+' screen latch',-width/2+.055,.96,.081,.027,.105,.030,m.dark,leaf);
      box(label+' screen lever',-width/2+.10,.975,.103,.116,.018,.023,m.metal,leaf);
    }else{
      const glassBottom=.84,glassTop=height-.12,glassWidth=width-.22;
      box(label+' white lower door leaf',0,glassBottom/2,.030,width,glassBottom,.065,rearDoorPaint,leaf);
      for(const xx of [-width/2+.055,width/2-.055])box(label+' white glazed-door stile',xx,(glassBottom+height)/2,.030,.11,height-glassBottom,.065,rearDoorPaint,leaf);
      box(label+' white glazed-door top rail',0,height-.060,.030,width,.12,.065,rearDoorPaint,leaf);
      box(label+' narrow upper glazing',0,(glassBottom+glassTop)/2,.030,glassWidth,glassTop-glassBottom,.012,rearWindowGlass,leaf,false);
      for(let i=1;i<3;i++)box(label+' white vertical glazing bar',-glassWidth/2+glassWidth*i/3,(glassBottom+glassTop)/2,.049,.022,glassTop-glassBottom,.029,rearDoorPaint,leaf);
      for(let i=0;i<=3;i++)box(label+' white horizontal glazing bar',0,glassBottom+(glassTop-glassBottom)*i/3,.049,glassWidth,.022,.029,rearDoorPaint,leaf);
      box(label+' subtle lower door panel',0,.42,.066,width-.22,.55,.012,rearDoorPanelPaint,leaf,false);
      for(const s of [-1,1]){
        box('kitchen lower panel molding',s*(width-.22)/2,.42,.072,.022,.57,.02,rearDoorPaint,leaf);
        box('kitchen lower panel rail',0,.42+s*.275,.072,width-.24,.021,.02,rearDoorPaint,leaf);
      }
      // IMG_0348 shows the indoor face: warm wood, an X in the lower
      // panel and a pale yellow metal knob. Exterior paint follows its era.
      // These shallow skins belong to the moving leaf, not to the wall.
      box('kitchen interior wood lower door face',0,glassBottom/2,-.007,width,glassBottom,.009,kitchenDoorWood,leaf);
      for(const xx of [-width/2+.055,width/2-.055])
        box('kitchen interior wood glazed-door stile',xx,(glassBottom+height)/2,-.007,.11,height-glassBottom,.009,kitchenDoorWood,leaf);
      box('kitchen interior wood top rail',0,height-.060,-.007,width,.12,.009,kitchenDoorWood,leaf);
      for(let i=1;i<3;i++)box('kitchen interior wood vertical glazing bar',-glassWidth/2+glassWidth*i/3,(glassBottom+glassTop)/2,.017,.022,glassTop-glassBottom,.012,kitchenDoorWood,leaf);
      for(let i=0;i<=3;i++)box('kitchen interior wood horizontal glazing bar',0,glassBottom+(glassTop-glassBottom)*i/3,.017,glassWidth,.022,.012,kitchenDoorWood,leaf);
      box('kitchen interior recessed wood lower panel',0,.42,-.014,width-.22,.55,.006,kitchenDoorRecess,leaf);
      for(const s of [-1,1]){
        box('kitchen interior lower panel wood stile',s*(width-.22)/2,.42,-.021,.026,.58,.014,kitchenDoorWood,leaf);
        box('kitchen interior lower panel wood rail',0,.42+s*.275,-.021,width-.22,.026,.014,kitchenDoorWood,leaf);
      }
      const halfSpan=(width-.27)/2;
      for(const slope of [-1,1]){
        const a=new THREE.Vector3(-halfSpan,.175,-.025),b=new THREE.Vector3(halfSpan,.665,-.025);
        if(slope<0){a.y=.665;b.y=.175;}
        const d=b.clone().sub(a),brace=box('kitchen interior wooden X brace',0,0,0,.042,d.length(),.014,kitchenDoorWood,leaf);
        brace.position.copy(a.add(b).multiplyScalar(.5));
        brace.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      }
    }
    if(!screenDoor)for(const face of [-1,1]){
      const knobX=width/2-.068,knobY=garageDoor?.92:.96;
      const plate=addMesh(label+' knob rose',new THREE.CylinderGeometry(.037,.037,.016,20),knobMetal,leaf);
      plate.rotation.x=Math.PI/2;plate.position.set(knobX,knobY,label==='kitchen'&&face<0?-.008:.031+face*.034);
      const knob=addMesh(label+' brass knob',new THREE.SphereGeometry(.030,16,10),knobMetal,leaf);
      knob.position.set(knobX,knobY,.031+face*.066);
    }
    for(const xx of [-width/2-.035,width/2+.035])box(label+' door jamb',xx,height/2,-.005,.070,height,.24,m.trim,frame);
    box(label+' door head',0,height+.040,-.005,width+.14,.080,.24,m.trim,frame);
    box(label+' shallow metal threshold',0,.012,.020,width+.10,.025,.23,m.metal,frame);
    const driveY=site.yardHeight+.018,stepTop=(driveY+porchY)/2,landingWidth=width+.20;
    const landingCenter={x:x+normal[0]*config.landingDepth/2,z:z+normal[2]*config.landingDepth/2};
    const stepCenter={x:x+normal[0]*(config.landingDepth+config.stepDepth/2),z:z+normal[2]*(config.landingDepth+config.stepDepth/2)};
    box(label+' exterior landing',landingCenter.x,(driveY+porchY)/2,landingCenter.z,
      axis==='x'?landingWidth:config.landingDepth,porchY-driveY,axis==='x'?config.landingDepth:landingWidth,m.concrete);
    box(label+' exterior lower step',stepCenter.x,(driveY+stepTop)/2,stepCenter.z,
      axis==='x'?landingWidth:config.stepDepth,stepTop-driveY,axis==='x'?config.stepDepth:landingWidth,m.concrete);
    const collider={name:'closed '+label+' exterior door',
      minX:axis==='x'?x-width/2:x-Math.max(normal[0],0)*.20-Math.max(-normal[0],0)*.12,
      maxX:axis==='x'?x+width/2:x+Math.max(normal[0],0)*.12+Math.max(-normal[0],0)*.20,
      minZ:axis==='z'?z-width/2:z-Math.max(normal[2],0)*.20-Math.max(-normal[2],0)*.12,
      maxZ:axis==='z'?z+width/2:z+Math.max(normal[2],0)*.12+Math.max(-normal[2],0)*.20,
      minY:porchY,maxY:porchY+height,enabled:true};
    const swing={name:'swinging '+label+' exterior door',minY:porchY,maxY:porchY+height};
    colliders.push(collider,swing);
    outsideDoors.push({name:label+'Door',hingeX,hingeZ,collider,swing,config:{...config,side,outward}});
    return {x,z,y:porchY,width,height,normal:[...normal],axis,landingDepth:config.landingDepth,stepDepth:config.stepDepth,
      landingWidth,landingCenter,stepCenter,stepTop,side,outward,trigger,release,style:garageDoor?'painted two-panel garage side door':screenDoor?'painted frame with two dark screen panels':'multi-light kitchen door with wood interior, lower wooden X and pale brass knob',
      paintByYear:{1981:'dark charcoal blue to match the front door',1987:'warm white',2026:'pale cream'},
      ...(label==='kitchen'?{interiorSourcePhoto:'IMG_0348(1).jpeg',interiorFinish:'warm wood',lowerPanelDetail:'wooden X',hardware:'pale yellow satin brass',dimensionsEstimated:true}:{} )};
  }
  const utilityDoorDetails=rearDoor('utility',utilityDoor);
  const kitchenDoorDetails=rearDoor('kitchen',kitchenDoor);

  // Preserve the detached garage and its open default. The photo-informed
  // moving doors are attached after batching so their transforms stay live.
  if(g){
    const gb=g.wallY??0.14, ge=g.eaveY??2.75, gr=g.ridgeY??3.95, gi=g.wallInset??0.23;
    const gx0=g.x0+gi,gx1=g.x1-gi,gz0=g.z0+gi,gz1=g.z1-gi;
    const thickness=.18,garageTop=ge-.15;
    volume('garage west wall',{x0:gx0,x1:gx0+thickness,z0:gz0,z1:gz1},gb,garageTop,m.siding,['+z']);
    const sideDoor=rearDoor('garageSide',g.sideDoor);
    const a=sideDoor.z-sideDoor.width/2,b=sideDoor.z+sideDoor.width/2,head=gb+sideDoor.height;
    // Split all three surfaces so neither lap lines nor the indoor lining
    // span the opening. The raised bay doors keep their own controls.
    const eastSections=[[gz0,a,gb],[a,b,head],[b,gz1,gb]];
    for(const [z0,z1,y0]of eastSections){
      volume(y0===gb?'garage east wall':'garage side header',{x0:gx1-thickness,x1:gx1,z0,z1},y0,garageTop,m.siding,z1===gz1?['+z']:[]);
      box('garage east interior finish',gx1-thickness-.006,(y0+garageTop)/2,(z0+z1)/2,.012,garageTop-y0,z1-z0,insideWall);
    }
    volume('garage rear wall',{x0:gx0+thickness,x1:gx1-thickness,z0:gz0,z1:gz0+thickness},gb,garageTop,m.siding);
    // The close hammock photograph shows broad lapped siding with tiny lower
    // projections. These narrow edges cast real grazing shadows at the same
    // 250 mm spacing as the procedural siding texture.
    for(let yy=Math.ceil(gb/.25)*.25;yy<garageTop-.03;yy+=.25){
      box('garage west siding lap edge',gx0-.008,yy,(gz0+gz1)/2,.018,.012,gz1-gz0,m.siding);
      for(const [z0,z1,y0]of eastSections)if(yy>y0)
        box('garage east siding lap edge',gx1+.008,yy,(z0+z1)/2,.018,.012,z1-z0,m.siding);
      box('garage rear siding lap edge',(gx0+gx1)/2,yy,gz0-.008,gx1-gx0,.012,.018,m.siding);
    }
    for(const xx of [gx0,gx1])for(const zz of [gz0,gz1]){
      box('garage cream corner board side',xx+(xx===gx0?-.014:.014),(gb+garageTop)/2,zz+(zz===gz0?.035:-.035),.032,garageTop-gb,.09,m.trim);
      box('garage cream corner board end',xx+(xx===gx0?.035:-.035),(gb+garageTop)/2,zz+(zz===gz0?-.014:.014),.09,garageTop-gb,.032,m.trim);
    }
    box('garage west interior finish',gx0+thickness+.006,(gb+garageTop)/2,(gz0+gz1)/2,.012,garageTop-gb,gz1-gz0-thickness,insideWall);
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
      const raisedY=gb+garageDoorH+.16;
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
      }
      box('garage door lintel',cx,gb+garageDoorH+0.04,gz1+0.09,garageDoorW+0.16,0.09,0.10,m.trim);
      doorways.push({id:side<0?'garage-west-bay':'garage-east-bay',centerX:cx,minX:a+.015,maxX:b-.015,outerZ:gz1+.14,innerZ:gz1-thickness,floorY:gb,clearHeight:garageDoorH,raisedDoorBottom:raisedY-.082,faces:[0,0,1]});
    }
    box('garage center pier bright face',center,gb+garageDoorH/2,gz1+.07,.18,garageDoorH,.12,m.trim);
    box('garage threshold',center,gb-.045,gz1+.12,garageWidth,.09,.42,m.concrete);
    const fitting=new THREE.MeshStandardMaterial({color:0xe8e3cc,roughness:.6,emissive:0xddd7ba,emissiveIntensity:.10});
    box('garage ceiling fluorescent housing',center,ge-.28,(gz0+gz1)/2,1.17,.065,.19,m.trim);
    for(const x of [center-.037,center+.037])pipe('garage ceiling fluorescent tube',[x,ge-.32,(gz0+gz1)/2-.48],[x,ge-.32,(gz0+gz1)/2+.48],.018,fitting);
    garageInfo={sideDoor,floorY:gb,wallThickness:thickness,innerBounds:{x0:gx0+thickness,x1:gx1-thickness,z0:gz0+thickness,z1:gz1-thickness},frontZ:gz1,centerX:center,doorways,doorsOpen:true};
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
  for(const name of ['shell','roof','ceiling','garageRoof','historicalPatioShelf','frontDoor',...outsideDoors.map(d=>d.name)]){
    const child=new THREE.Group();child.name='house-'+name;child.userData.category=name;categories[name]=child;group.add(child);
  }
  // Door trim batches with the shell. Each moving leaf has its own local
  // coordinate system so the glass, panels and handles pivot as one piece.
  for(const hinge of frontEntry.hinges){
    categories[hinge.name]=hinge;
    categories.frontDoor.add(hinge);
  }
  const doorControls=[frontEntry];
  for(const d of outsideDoors){
    const hinge=categories[d.name];
    hinge.position.set(d.hingeX,d.collider.minY,d.hingeZ);
    hinge.userData.pivot=true;
    doorControls.push(singleDoor(hinge,d.collider,d.swing,d.config));
  }
  for(const batch of batches.values()){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(batch.positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(batch.normals,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(batch.uvs,2));
    const parent=categories[batch.category];
    if(parent.parent===categories.frontDoor||parent.userData.pivot){
      geo.translate(-parent.position.x,-parent.position.y,-parent.position.z);
    }
    geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,batch.material);mesh.name=batch.parts[0];
    mesh.castShadow=batch.shadow;mesh.receiveShadow=batch.receive;mesh.userData.parts=batch.parts;
    mesh.userData.category=batch.category;
    parent.add(mesh);
  }
  work.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  const historicalKitchenWood=categories.kitchenDoor.children.filter(mesh=>mesh.material===kitchenDoorWood||mesh.material===kitchenDoorRecess);
  group.userData.frontDoor={...frontEntry.details};
  group.userData.porch={x0:left,x1:right,z0:front,z1:main.z1-0.20,y:porchY};
  group.userData.referenceNote='Approved footprint and rooms retained. Jared confirmed two north-facing master windows and a white wall at the front-hall sightline. Family photographs guide muted reddish brick, dark reddish-brown roof, cream garage lap siding, pale metal window frames, sash tracks at the rear, smaller six-pane front grids with era-specific flanking shutters, folded gutters, offset downspouts and a paired eave light. IMG_0031/0033 refine the front with plain slim cream-white posts, a pale gable and continuous plain porch header. IMG_0046 resolves paired paneled entry leaves with four upper glass lights, brass pull handles and 5706 centered above on the pale cream casing. Entry leaves are dark charcoal blue in 1981 and warm white in 1987. IMG_0045 narrows the west, middle and right/front openings to 1.40, 1.90 and 1.70 m while retaining their centers; the right window has six panes. Exterior shutters are dark blue-green in 1981 and white in 1987. IMG_0079 sets the size, sill height and spacing of the two north-facing master windows in both years. Window dimensions, hidden details, fixture locations and exact colors remain estimates.';
  group.userData.photoExterior={references:['IMG_0079.webp','IMG_9958.jpeg','IMG_9959.jpeg','IMG_9949.jpeg','IMG_9952.jpeg','IMG_9951.jpeg','IMG_9964(1).jpeg','IMG_9949(1).jpeg','IMG_9950.jpeg','IMG_9959(1).jpeg','IMG_0031.jpeg','IMG_0033.jpeg','IMG_0045.jpeg','IMG_0046.jpeg'],brickModule:[.23,.075],garageLapExposure:.25,colors:'Photo-informed muted reddish brick and darker reddish-brown roof; aged print color remains uncertain',footprintChanged:false,openingsChanged:true,openingCorrection:'Two master windows face north. The later east-passage photographs locate a separate east-facing opening near the rear corner.',latestRefinement:{openingBoundsChanged:true,windowConstruction:'Six rectangular panes and paired shutters at each front opening; widths are 1.40, 1.90 and 1.70 m with matching interior window dressings. The west/middle shutter envelopes have approximately 0.96 m of clear brick between them. Rear courtyard sash construction is unchanged.',roofFittings:'Open folded gutter channels, rectangular offset downspouts, and a separate two-direction lamp under the north eave.',frontReferences:['IMG_0031.jpeg','IMG_0033.jpeg','IMG_0045.jpeg','IMG_0046.jpeg'],frontFinish:'Exterior shutters are dark blue-green for 1981 and warm white for 1987. Pale frames, plain cream-white porch posts and header, and the pale main gable remain. The IMG_0046 entry has dark charcoal-blue leaves in 1981 and warm-white leaves in 1987, with four upper lights, eight molded panels, paired brass pulls and 5706 centered on fixed cream casing.',preserved:'Calibrated roof and wall footprint, room boundaries, porch-post positions, doors and rear courtyard family window bounds. All three smaller front openings retain their centers and restore brick at both sides.'}};
  group.userData.photoExterior.references.push('IMG_0032.jpeg','IMG_0080.webp','IMG_0082.webp');
  group.userData.photoExterior.latestRearRefinement={sourcePhoto:'IMG_0032.jpeg',roomAssignments:'Kitchen glazed door and utility screen door confirmed by Jared',
    openingsChanged:['Kitchen doorway added on west courtyard return','Utility doorway moved to north wall of west wing','Former west driveway-facing utility aperture closed'],
    placementPhoto:'IMG_0080.webp',utilityWindow:'Estimated position west of the screen door, beyond the visible brick pier',
    preserved:'Family picture window, interior room boundaries, front entrance and facade, roof planes and footprint',
    roofFittings:rearPhotoDetails.roofFittings.map(({id})=>id),electricalService:'Round meter, narrow weathered cabinet, conduits and short drip loop'};
  group.userData.frontPhotoDetails={sourcePhotos:['IMG_0031.jpeg','IMG_0033.jpeg','IMG_0045.jpeg','IMG_0046.jpeg'],door:{...frontEntry.details},number:frontEntry.details.houseNumber,porchPosts:{centers:postPositions,width:.09,decorativeCapitals:false},header:{height:.13,depth:.13},mainGable:'Cream painted vertical boards with recessed joints on both gable ends, based on IMG_0082 and IMG_0074',roofGeometryChanged:false,footprintChanged:false,frontWallApertureChanged:true,windowConstructionChanged:true,collidersChanged:true,windows:frontWindows.map(({id,x,width,height,columns,rows,shutterWidth})=>({id,x,width,height,columns,rows,panes:columns*rows,whiteShutters:true,shutterWidth})),rightWindowWidthBasis:'1.70 m estimate from IMG_0045, with six panes explicitly confirmed by Jared; room footprint unchanged',shutterPaintByYear:{1981:'dark blue-green',1987:'warm white'},frontWidthEstimates:[1.40,1.90,1.70],eraAssignment:[1981,1987],uncertainty:'Photo colors are affected by age and exposure. Exact paint/roof product, porch connection details and hidden door construction remain estimates.'};
  group.userData.futureExterior={
    sourcePhotos:['IMG_9923(1).webp','IMG_9924(1).webp','IMG_9925(1).webp','IMG_9930(1).webp','IMG_9931(1).webp'],
    eraAssignment:[2026],roof:'Cool gray asphalt shingles on the existing calibrated roof planes',
    finishes:'Pale cream porch posts, fascia, gables and paired entry doors; charcoal west driveway shutters',
    retained:'Original brick facade, room plan, window openings, porch-post locations, four upper entry lights, paired pull handles and mail slot',
    footprintChanged:false,roofGeometryChanged:false,openingsChanged:false,
    uncertainty:'The user supplied these modern views as the 2026 reference. One image is labeled January 2015; exact paint colors and unpictured modern construction are not independently established.'
  };
  group.userData.windowDetails=windowDetails;
  group.userData.roofPhotoDetails=roofPhotoDetails;
  group.userData.rearPhotoDetails=rearPhotoDetails;
  group.userData.outerWallThickness=.20;
  group.userData.interiorCornerJoints=interiorCornerJoints;
  group.userData.eastWindows=eastWindows.map(w=>({...w,x:right,bottom:porchY+w.sillAboveFloor,normal:[1,0,0]}));
  group.userData.westWindows=westWindows.map(w=>({...w,x:left,bottom:porchY+w.sillAboveFloor,normal:[-1,0,0]}));
  group.userData.eastCondenser={...h.eastCondenser,x:condenser.group.position.x,groundY:site.yardHeight};
  group.userData.photoExterior.references.push('IMG_0074.webp','IMG_0075.webp','IMG_0078.webp');
  group.userData.masterRearWindows=east?masterRearWindows.centers.map(x=>({x,z:east.z0,
    bottom:porchY+masterRearWindows.sillAboveFloor,width:masterRearWindows.width,
    height:masterRearWindows.height,normal:[0,0,-1],axis:'x'})):[];
  group.userData.utilityDoor=utilityDoorDetails;
  group.userData.kitchenDoor=kitchenDoorDetails;
  group.userData.rearDoorCorrection={sourcePhoto:'IMG_0032.jpeg',placementPhoto:'IMG_0080.webp',roomAssignmentsConfirmed:true,
    kitchen:{x:kitchenDoor.x,z:kitchenDoor.z,normal:[...kitchenDoor.normal]},utility:{x:utilityDoor.x,z:utilityDoor.z,normal:[...utilityDoor.normal]},
    formerUtilityOpening:{x:left,z:-13.35,axis:'z',width:.90,status:'Closed with continuous exterior brick and interior finish'},
    familyRoomExteriorDoor:false,exactDimensionsStatus:'Proportions estimated inside the unchanged kitchen and utility footprints'};
  group.userData.familyWindow={x:courtX,z:rear,bottom:porchY+familyWindow.sillAboveFloor,width:familyWindow.width,height:familyWindow.height};
  group.userData.hallWindow={...hallWindow,z:rear,bottom:porchY+hallWindow.sillAboveFloor};
  let garage=null;
  if(garageInfo){
    group.userData.garageSideDoor=garageInfo.sideDoor;
    const contents=buildGarageContents(THREE,site);group.add(contents.group);colliders.push(...contents.colliders);
    const controls=buildGarageDoors(THREE,site,garageInfo);group.add(controls.group);colliders.push(...controls.colliders);
    garage={...garageInfo,...contents,roofGroup:categories.garageRoof,controls,interactives:controls.interactives};
    Object.defineProperty(garage,'doorsOpen',{enumerable:true,get:()=>controls.isOpen()});
    group.userData.garage={...garageInfo,items:contents.items,notes:contents.notes};
    Object.defineProperty(group.userData.garage,'doorsOpen',{enumerable:true,get:()=>controls.isOpen()});
    group.userData.garage.photoDoors=controls.group.userData;
  }
  function updateDoors(walker,dt,immediate=false){
    for(const door of doorControls)door.update(walker,dt,immediate);
  }
  function setDoorsOpen(open,walker=null){
    if(walker)updateDoors(walker,0,true);
    else for(const door of doorControls)door.setOpen(open);
    group.userData.doorsOpen=!!open;
  }
  setDoorsOpen(false);
  let currentEra=1987;
  function setEra(year){
    if(year!==1981&&year!==1987&&year!==2026)throw new RangeError('House era must be 1981 or 1987, or the unlocked 2026 future.');
    const previousEra=currentEra;
    currentEra=year;
    garage?.setEra(year);
    if(year===2026&&previousEra!==2026)garage?.controls.setOpen(false,{immediate:true});
    else if(previousEra===2026&&year!==2026)garage?.controls.setOpen(true,{immediate:true});
    const future=year===2026,roof=future?modernRoof:historicalRoof;
    for(const mesh of historicalKitchenWood)mesh.visible=!future;
    kitchenBrass.color.setHex(future?0x776b4b:0xd1be79);
    categories.historicalPatioShelf.visible=!future;
    const shaderChanged=m.roof.map!==roof.map||m.roof.bumpMap!==roof.bumpMap;
    m.roof.color.copy(roof.color);m.roof.map=roof.map;m.roof.bumpMap=roof.bumpMap;
    m.roof.bumpScale=roof.bumpScale;m.roof.roughness=roof.roughness;m.roof.metalness=roof.metalness;
    if(shaderChanged)m.roof.needsUpdate=true;
    if(future)m.trim.color.setHex(0xe5e4d6);else m.trim.color.copy(historicalTrim);
    porchPaint.color.setHex(future?0xe5e4d6:0xeee9dc);
    const gableColors=future?[0xe6e6d7,0xe2e2d3,0xe9e7db]:[0xeee9db,0xeae5d8,0xf0ecdf];
    gableBoards.forEach((paint,index)=>paint.color.setHex(gableColors[index]));
    gableJoint.color.setHex(future?0xb8bcaf:0xbdb7a6);
    entryCasing.color.setHex(future?0xe5e3d4:0xe9e3d2);
    entryPaint.color.setHex(year===1981?0x414654:future?0xe2e1d3:0xf1eee5);
    entryPanelPaint.color.setHex(year===1981?0x3e4350:future?0xd9d8c9:0xede9df);
    rearDoorPaint.color.copy(year===1981?entryPaint.color:m.trim.color);
    rearDoorPanelPaint.color.copy(year===1981?entryPanelPaint.color:doorPanel.color);
    for(const detail of [group.userData.kitchenDoor,group.userData.utilityDoor,group.userData.garageSideDoor]){
      if(detail){detail.year=year;detail.paint=year===1981?'dark charcoal blue':future?'pale cream':'warm white';}
    }
    group.userData.exteriorEra=year;
    group.userData.roofColor=future?'cool gray':'dark reddish-brown';
    group.userData.frontDoorYear=year;
    group.userData.frontDoorColor=year===1981?'dark charcoal blue':future?'pale cream':'warm white';
    for(const detail of [group.userData.frontDoor,group.userData.frontPhotoDetails.door]){
      detail.year=year;detail.paint=group.userData.frontDoorColor;
    }
    frontShutterPaint.color.setHex(year===1981?0x293e40:future?0xe2e2d7:0xf1eee5);
    frontShutterRecess.color.setHex(year===1981?0x1d2d2f:future?0xc9cdc3:0xdad5c8);
    westShutterPaint.color.copy(frontShutterPaint.color);
    westShutterRecess.color.copy(frontShutterRecess.color);
    if(future){westShutterPaint.color.setHex(0x333b3b);westShutterRecess.color.setHex(0x242c2b);}
    group.userData.shutterYear=year;
    group.userData.shutterColor=year===1981?'dark blue-green':future?'pale cream':'warm white';
    group.userData.westShutterColor=future?'charcoal':group.userData.shutterColor;
    for(const window of group.userData.frontPhotoDetails.windows){
      window.whiteShutters=year!==1981;window.shutterColor=group.userData.shutterColor;
    }
    return year;
  }
  setEra(1987);
  return {group,colliders,roofGroup:categories.roof,ceilingGroup:categories.ceiling,garage,
    setDoorsOpen,updateDoors,updateFrontDoor:frontEntry.update,setEra,getEra:()=>currentEra};
}
