/* Bedroom finishes and furniture read from Jared's family photographs.
 * +Z is south, toward the porch. Jared faces north in IMG_9956.jpeg, so
 * the headboard and the photographed shelves belong behind him to the south.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {bedroomFolkPainting} from './bedroom-photo-assets.js';
import {addChildGoldfishTable} from './child-goldfish.js';

export function buildChildhoodBedroom(THREE,site,plan,assets={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood bedroom');
  const room=plan.rooms.find(r=>r.id==='child');
  const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);
  const L=Math.min(...xs),R=Math.max(...xs),N=Math.min(...zs),S=Math.max(...zs);
  const wallHeight=plan.wallTop-plan.floorY;
  const oak=kit.material('child bedroom warm wood',0x8b5e3e,{roughness:.65});
  const woodEdge=kit.material('child bedroom darker wood edges',0x644531,{roughness:.67});
  const rockerWood=kit.material('child rocking chair dark mahogany wood',0x422b24,{roughness:.52});
  const yellow=kit.material('child photographed golden yellow cotton cover',0xddbc50,{roughness:1});
  const ribbon=kit.material('child bolster golden yellow ribbon',0xe3bb47,{roughness:.85});
  const navy=kit.material('child dark navy bed skirt and bolster',0x27313b,{roughness:1});
  const ivory=kit.material('child white pillow cotton',0xe8e4d7,{roughness:1});
  const redCloth=kit.material('child red tied curtain fabric',0xc24534,{roughness:1,side:THREE.DoubleSide});
  const tieCloth=kit.material('child black curtain ties',0x302728,{roughness:.97});
  const shutterWhite=kit.material('child white painted shutter louvers',0xe6e5dd,{roughness:.77});
  const shutterShade=kit.material('child shutter recess shadow',0x888d8b,{roughness:.93});
  const redSeat=kit.material('child rocker red upholstery',0x9e3b32,{roughness:1});
  const redFrame=kit.material('child red airplane needlepoint frame',0xa93d2f,{roughness:.45});
  const wallPaint=kit.material('child white bedroom wall finish',0xfafafa,{roughness:.96,side:THREE.FrontSide});
  const carpet=kit.material('child warm brown low pile carpet',0x8b795f,{roughness:1});
  const quilt=kit.material('child rust gold dark patchwork quilt',0xffffff,{roughness:1,side:THREE.DoubleSide});
  const quiltEdge=kit.material('child quilt dark binding',0x413936,{roughness:1});
  const metal=kit.material('child curtain rod dark metal',0x393a33,{roughness:.46,metalness:.55});
  const anchors={
    headboard:{x:7.10,z:-1.995,width:1.27,depth:.27,upperY:1.13,lowerY:.73,usableX:[6.52,7.68],usableZ:[-2.10,-1.885]},
    bed:{x:7.10,z:-3.18,width:1.02,depth:1.98,topY:.60,headDirection:'south',
      quilt:{z:-3.94,depth:.34,topY:.66},toyArea:{minX:6.61,maxX:7.59,minZ:-4.10,maxZ:-2.85}},
    westShelf:{x:2.63,z:-2.984,width:.36,depth:1.69,topY:1.44},
    table:{x:5.05,z:-3.22,width:1.08,depth:.80,topY:.36},
  };

  function canvasMap(w,h,draw){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');if(!c)return null;draw(c,w,h);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  function clothGrain(mat){
    if(mat.map)return;
    const texture=canvasMap(128,128,(c,w,h)=>{
      c.fillStyle='#efede7';c.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=3){c.fillStyle=x%2?'rgba(54,48,32,.035)':'rgba(255,255,255,.13)';c.fillRect(x,0,1,h);}
      for(let y=0;y<h;y+=4){c.fillStyle='rgba(53,47,37,.035)';c.fillRect(0,y,w,1);}
    });
    if(texture){texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(4,4);mat.map=texture;mat.needsUpdate=true;}
  }
  for(const mat of [yellow,navy,ivory,redCloth,redSeat])clothGrain(mat);
  if(!carpet.map){
    const texture=canvasMap(256,256,(c,w,h)=>{
      c.fillStyle='#d7d0bf';c.fillRect(0,0,w,h);let seed=5706;
      for(let i=0;i<11000;i++){
        seed=(Math.imul(seed,1664525)+1013904223)|0;const x=(seed>>>0)%w;
        seed=(Math.imul(seed,1664525)+1013904223)|0;const y=(seed>>>0)%h;
        c.fillStyle=i%2?'rgba(80,65,43,.11)':'rgba(255,246,217,.22)';c.fillRect(x,y,1,2);
      }
    });
    if(texture){texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(12,7);carpet.map=texture;carpet.needsUpdate=true;}
  }
  if(!quilt.map){
    const texture=canvasMap(512,512,(c,w,h)=>{
      const size=128,colors=['#a75c43','#d2ad52','#353840','#8d4b38','#c6a052'];
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        const x=col*size,y=row*size;c.fillStyle=colors[(row+col)%colors.length];c.fillRect(x,y,size,size);
        c.fillStyle=colors[(row*2+col+2)%colors.length];c.beginPath();
        if((row+col)%2){c.moveTo(x,y);c.lineTo(x+size,y);c.lineTo(x,y+size);}
        else{c.moveTo(x,y);c.lineTo(x+size,y+size);c.lineTo(x,y+size);}
        c.closePath();c.fill();
        c.strokeStyle='rgba(246,225,180,.46)';c.lineWidth=1;c.setLineDash([3,4]);
        c.strokeRect(x+2,y+2,size-4,size-4);c.beginPath();c.moveTo(x+3,y+3);c.lineTo(x+size-3,y+size-3);c.stroke();
        if((row+col)%3===1){
          c.fillStyle='rgba(79,53,28,.30)';for(let yy=y+9;yy<y+size;yy+=13)for(let xx=x+8;xx<x+size;xx+=13){c.beginPath();c.arc(xx,yy,1.7,0,Math.PI*2);c.fill();}
        }
      }
      c.setLineDash([]);c.strokeStyle='rgba(39,26,22,.10)';
      for(let k=0;k<512;k+=4){c.beginPath();c.moveTo(k,0);c.lineTo(k,512);c.moveTo(0,k);c.lineTo(512,k);c.stroke();}
    });
    if(texture){quilt.map=texture;quilt.needsUpdate=true;}
  }
  function rod(parent,name,a,b,r,mat,segments=10){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=end.clone().sub(start);
    const mesh=kit.cylinder(parent,name,r,r,d.length(),...start.clone().add(end).multiplyScalar(.5).toArray(),mat,segments);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return mesh;
  }
  function tube(parent,name,points,r,mat,segments=30){
    return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),segments,r,8,false),mat);
  }
  function roundedRect(w,h,r){
    const s=new THREE.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);
    s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
    s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);s.closePath();return s;
  }
  function cushion(parent,name,w,h,d,x,y,z,mat,r=.035){
    const b=Math.min(.005,h/5,d/8),g=new THREE.ExtrudeGeometry(roundedRect(w-2*b,h-2*b,r),{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5});
    g.translate(0,0,-d/2+b);return kit.mesh(parent,name,g,mat,x,y,z);
  }
  function horizontalBoard(parent,name,w,d,thickness,y,mat,r=.02){
    const g=new THREE.ExtrudeGeometry(roundedRect(w,d,r),{depth:thickness,bevelEnabled:false,curveSegments:5});
    g.rotateX(-Math.PI/2);return kit.mesh(parent,name,g,mat,0,y-thickness,0);
  }

  // Liners sit just inside the existing faces, and preserve the true apertures.
  const walls=kit.item({id:'child-photo-wall-finish',name:'White bedroom wall finish',roomId:'child',x:(L+R)/2,z:(N+S)/2,width:R-L-.008,depth:S-N-.008,height:wallHeight,collide:false,category:'wall-finish',symbol:'wall',
    notes:'Thin inside finish planes only. North door/closet intervals and the original south window remain open.'});
  function wallPlane(name,axis,fixed,a,b,bottom,top,normal){
    if(b-a<.002||top-bottom<.002)return;
    const mesh=kit.mesh(walls,name,new THREE.PlaneGeometry(b-a,top-bottom),wallPaint,
      (axis==='x'?(a+b)/2:fixed)-(L+R)/2,(bottom+top)/2,(axis==='x'?fixed:(a+b)/2)-(N+S)/2);
    mesh.rotation.y=axis==='x'?(normal>0?0:Math.PI):(normal>0?Math.PI/2:-Math.PI/2);mesh.castShadow=false;
  }
  const northWall=plan.walls.find(w=>w.id==='child-north');
  let cursor=L+.064;
  for(const opening of northWall.openings){
    const center=northWall.a[0]+opening.center,lo=center-opening.width/2,hi=center+opening.width/2;
    wallPlane('north white finish pier','x',N+plan.wallThickness/2+.003,cursor,lo,.08,wallHeight,1);
    wallPlane('north white finish over doorway','x',N+plan.wallThickness/2+.003,lo,hi,opening.height,wallHeight,1);cursor=hi;
  }
  wallPlane('north white finish end pier','x',N+plan.wallThickness/2+.003,cursor,R-.004,.08,wallHeight,1);
  const sideWindow=site.house.exteriorOpenings.eastWindows.find(w=>w.room==='child');
  const sideStart=sideWindow.z-sideWindow.width/2,sideEnd=sideWindow.z+sideWindow.width/2;
  wallPlane('east white north pier','z',R-.003,N+.064,sideStart,.08,wallHeight,-1);
  wallPlane('east white south pier','z',R-.003,sideEnd,S-.004,.08,wallHeight,-1);
  wallPlane('east white below side window','z',R-.003,sideStart,sideEnd,.08,sideWindow.sillAboveFloor,-1);
  wallPlane('east white above side window','z',R-.003,sideStart,sideEnd,sideWindow.sillAboveFloor+sideWindow.height,wallHeight,-1);
  wallPlane('west white inside finish','z',L+plan.wallThickness/2+.003,N+.064,S-.004,.08,wallHeight,1);
  const h=site.house,left=h.main.x0+h.wallInset,right=h.main.x1-h.wallInset,w=right-left;
  const eastWindow=h.exteriorOpenings.frontWindows?.east;
  const window={x:left+w*(eastWindow?.centerFraction??.80),width:eastWindow?.width??w*(eastWindow?.widthFraction??.225),
    bottom:(h.wallY+(eastWindow?.sillAboveBase??.53))-plan.floorY,height:eastWindow?.height??1.48};
  const wx0=window.x-window.width/2,wx1=window.x+window.width/2;
  wallPlane('south white finish west pier','x',S-.003,L+.064,wx0,.08,wallHeight,-1);
  wallPlane('south white finish east pier','x',S-.003,wx1,R-.004,.08,wallHeight,-1);
  wallPlane('south white finish below window','x',S-.003,wx0,wx1,.08,window.bottom,-1);
  wallPlane('south white finish above window','x',S-.003,wx0,wx1,window.bottom+window.height,wallHeight,-1);

  const floor=kit.item({id:'child-photo-carpet',name:'Warm brown bedroom carpet',roomId:'child',x:(L+R)/2,z:(N+S)/2,width:R-L-.13,depth:S-N-.07,height:.004,bottom:.002,collide:false,category:'floor',symbol:'floor'});
  kit.box(floor,'close pile carpet surface',R-L-.13,.004,S-N-.07,0,.002,0,carpet);

  const a=anchors.bed,bedItem=kit.item({id:'child-bed',name:'Child’s yellow bed',roomId:'child',x:a.x,z:a.z,width:a.width,depth:a.depth,height:.86,yaw:Math.PI,headDirection:'south',symbol:'bed',eras:[1987],
    notes:'Head and pillow face south. Yellow cover, navy skirt, ivory pillow and dark yellow-tied bolster follow the photographs; size remains twin-scale.'});
  // Use the established bed-symbol convention (local head at -Z, yaw PI)
  // while the construction coordinates below remain in room-facing axes.
  const bed=new THREE.Group();bed.name='South-facing bed construction';bed.rotation.y=Math.PI;bedItem.add(bed);
  for(const x of [-.43,.43])for(const z of [-.87,.87])kit.box(bed,'bed wood foot',.055,.25,.055,x,.125,z,woodEdge);
  cushion(bed,'dark hanging bed skirt',.99,.31,1.94,0,.235,0,navy,.025);
  kit.box(bed,'wood mattress support rail',.99,.075,1.94,0,.36,0,oak);
  cushion(bed,'yellow covered mattress',.995,.18,1.945,0,.495,0,yellow,.065);
  cushion(bed,'yellow fitted cover top',1.015,.028,1.96,0,.59,0,yellow,.045);
  for(const x of [-.488,.488])rod(bed,'yellow cover hem seam',[x,.548,-.91],[x,.548,.91],.003,ribbon,6);
  cushion(bed,'soft white pillow',.79,.12,.39,0,.661,.55,ivory,.055);
  kit.box(bed,'pillow stitched end seam',.004,.028,.335,.35,.703,.55,ivory);
  const bolster=kit.cylinder(bed,'dark cylindrical bolster behind pillow',.112,.112,.91,0,.714,.862,navy,32);bolster.rotation.z=Math.PI/2;
  for(const sx of [-1,1]){
    const ring=kit.mesh(bed,'yellow bolster ribbon binding',new THREE.TorusGeometry(.114,.007,6,28),ribbon,sx*.365,.714,.862);ring.rotation.y=Math.PI/2;
    tube(bed,'bolster ribbon bow loop',[[sx*.38,.747,.862],[sx*.44,.785,.882],[sx*.47,.75,.862],[sx*.405,.733,.862]],.006,ribbon,20);
    tube(bed,'bolster ribbon lower bow loop',[[sx*.405,.733,.862],[sx*.47,.705,.887],[sx*.465,.677,.872],[sx*.40,.725,.862]],.006,ribbon,20);
    const tail=kit.box(bed,'yellow bolster ribbon tail',.018,.11,.005,sx*.418,.665,.945,ribbon);tail.rotation.z=sx*.18;
  }
  const folded=kit.item({id:'child-patchwork-quilt',name:'Folded rust and yellow patchwork quilt',roomId:'child',x:a.x,z:a.quilt.z,width:.99,depth:.34,height:.055,bottom:.605,collide:false,category:'detail',symbol:'textile',eras:[1987],
    notes:'The dark, rust-red and yellow geometric patchwork is based on IMG_9948.jpeg. Its resting position at the foot is inferred.'});
  cushion(folded,'folded quilt soft body',.99,.045,.34,0,.023,0,quiltEdge,.02);
  const qg=new THREE.PlaneGeometry(.985,.335,20,10),qp=qg.attributes.position;
  for(let i=0;i<qp.count;i++){const x=qp.getX(i),z=qp.getY(i);qp.setZ(i,.003*Math.sin(x*17)*Math.cos(z*24));}
  qg.computeVertexNormals();const qt=kit.mesh(folded,'visible stitched patchwork quilt face',qg,quilt,0,.048,0);qt.rotation.x=-Math.PI/2;
  for(const x of [-.484,.484])tube(folded,'folded quilt bound edge',[[x,.045,-.15],[x,.052,0],[x,.045,.15]],.005,quiltEdge,14);

  const redShelf=kit.material('Child shelf red lacquer',0xb8222b,{roughness:.34});
  const shelf=anchors.headboard,headboard=kit.item({id:'child-headboard-shelves',name:'South headboard bookshelf',roomId:'child',x:shelf.x,z:shelf.z,width:shelf.width,depth:shelf.depth,height:shelf.upperY,symbol:'shelf',eras:[1987],
    notes:'Two open shelves behind the north-facing child, with original lamps and keepsakes on their separate support levels.'});
  for(const x of [-shelf.width/2+.018,shelf.width/2-.018])kit.box(headboard,'headboard shelf side',.036,shelf.upperY,shelf.depth,x,shelf.upperY/2,0,redShelf);
  for(const top of [.16,shelf.lowerY,shelf.upperY])kit.box(headboard,'headboard level board',shelf.width,.034,shelf.depth,0,top-.017,0,redShelf);
  for(const y of [.30,.89])kit.box(headboard,'headboard narrow rear brace',shelf.width-.05,.055,.021,0,y,.121,redShelf);
  kit.box(headboard,'headboard lower center divider',.028,.54,.23,0,.43,.005,redShelf);

  const table=anchors.table,tableThickness=.035,binBaseY=0,stackTopY=table.topY-tableThickness;
  const binWidth=.24,binDepth=.22,binHeight=(stackTopY-binBaseY)/3;
  const binColors=[
    {name:'red',color:0xc73832,interior:0x6e2420},
    {name:'yellow',color:0xe4b91e,interior:0x806815},
    {name:'blue',color:0x2858b1,interior:0x192f59},
  ].map(({name,color,interior})=>({name,color,
    outer:kit.material(`child table ${name} molded plastic bin`,color,{roughness:.49}),
    inner:kit.material(`child table ${name} recessed plastic bin interior`,interior,{roughness:.77}),
  }));
  const tableBinSupports={sourcePhoto:'IMG_0036.jpeg',columnCount:4,binCount:12,orderBottomToTop:binColors.map(c=>c.name),
    binDimensions:{width:binWidth,depth:binDepth,height:binHeight},baseAboveFloor:binBaseY,topAboveFloor:stackTopY,
    sizingStatus:'Bin dimensions are inferred to preserve the existing low tabletop height and footprint; the user confirms four stacks, and the photo supplies the open-bin shape and red/yellow/blue order.',columns:[]};
  const t=kit.item({id:'child-table',name:'Low wooden play table',roomId:'child',x:table.x,z:table.z,width:table.width,depth:table.depth,height:table.topY,symbol:'table',
    photoReference:'IMG_0036.jpeg',tableBinSupports,
    notes:'The .36 m wooden tabletop rests on four stacks of open-front plastic bins, as Jared clarified. Each stack has red on the bottom, yellow in the middle and blue on top, following IMG_0036. Bin sizes are inferred to fit below the unchanged slab; all twelve bins are empty. Table position, footprint, top surface, racing set, comic support and the existing conservative table collider are preserved in both eras.'});
  horizontalBoard(t,'low wood play table top',table.width,table.depth,tableThickness,table.topY,oak,.035);
  function storageBin(parent,id,mat){
    const w=binWidth,d=binDepth,h=binHeight,wall=.004,lipTop=h*.36;
    const B=(name,bw,bh,bd,x,y,z,m=mat.outer)=>kit.box(parent,id+' '+name,bw,bh,bd,x,y,z,m);
    B('open bin floor',w-.008,.0045,d-.017,0,.00225,-.004);
    B('tall rear wall',w-.008,h-.005,wall,0,(h+.005)/2,-d/2+wall/2);
    for(const side of [-1,1]){
      B('tall side wall',wall,h-.005,d-.004,side*(w/2-wall/2),(h+.005)/2,-.002);
      // The photographed front pillars have raised molded channels, not legs.
      for(const [x,z,r]of [[side*(w/2-.006),d/2-.005,.003],[side*(w/2-.002),d/2-.027,.002]])
        kit.cylinder(parent,id+' molded vertical stacking rib',r,r,h,x,h/2,z,mat.outer,8);
      B('upper side stacking ledge',.016,.006,d-.026,side*(w/2-.008),h-.003,-.007);
      B('lower side stacking foot',.020,.004,d-.022,side*(w/2-.011),.002,-.004);
      B('recessed side interior',.0008,h-.014,d-.034,side*(w/2-wall-.0006),(h-.002)/2,-.009,mat.inner);
    }
    B('upper back stacking ledge',w-.016,.006,.014,0,h-.003,-d/2+.007);
    B('recessed empty interior floor',w-.021,.001,d-.029,0,.005,-.005,mat.inner);
    B('recessed rear interior',w-.021,h-.014,.0008,0,(h-.002)/2,-d/2+wall+.0006,mat.inner);
    // An actual U-shaped front leaves the upper opening empty. Its shoulders
    // slope toward the low lip, and the lower face slopes back toward the floor.
    const opening=new THREE.Shape();
    [[-w/2+.004,0],[w/2-.004,0],[w/2-.004,h],[w/2-.015,h],[w/2-.032,lipTop],
      [-w/2+.032,lipTop],[-w/2+.015,h],[-w/2+.004,h]].forEach(([x,y],i)=>i?opening.lineTo(x,y):opening.moveTo(x,y));opening.closePath();
    const front=new THREE.ExtrudeGeometry(opening,{depth:.006,bevelEnabled:false,curveSegments:1}),positions=front.attributes.position;
    for(let i=0;i<positions.count;i++)positions.setZ(i,positions.getZ(i)+d/2-.006-.012*(1-Math.min(positions.getY(i)/lipTop,1)));
    front.computeVertexNormals();kit.mesh(parent,id+' sloped open front and trapezoid lip',front,mat.outer);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const localX=sx*(table.width/2-binWidth/2-.020),localZ=sz*(table.depth/2-binDepth/2-.020);
    const id=`${sz<0?'north':'south'}-${sx<0?'west':'east'}`,yaw=sz<0?Math.PI:0;
    const column=new THREE.Group();column.name=`Child table ${id} three-bin support`;column.position.set(localX,0,localZ);column.rotation.y=yaw;t.add(column);
    const record={id,x:table.x+localX,z:table.z+localZ,localX,localZ,yaw,openingDirection:sz<0?'north':'south',bins:[]};
    tableBinSupports.columns.push(record);
    binColors.forEach((mat,level)=>{
      const binId=`child-table-bin-${id}-${mat.name}`,bottom=binBaseY+level*binHeight;
      const bin=new THREE.Group();bin.name=binId;bin.position.y=bottom;column.add(bin);storageBin(bin,binId,mat);
      bin.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(bin);
      record.bins.push({id:binId,color:mat.name,hex:'#'+mat.color.toString(16).padStart(6,'0'),level,bottomAboveFloor:bottom,topAboveFloor:bottom+binHeight,
        geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
    });
  }

  const rocker=kit.item({id:'child-rocking-chair',name:'Dark wooden rocking chair',roomId:'child',x:3.65,z:-2.47,width:.74,depth:.94,height:1.12,bottom:.002,symbol:'chair',
    photoReference:'IMG_9962.jpeg',armDetail:'rolled wooden scroll ends',
    notes:'Curved runners, pronounced rolled scroll ends on the arms, turned posts and red cushions follow the chair beside the curtained window. Placement is estimated on the window’s west side.'});
  for(const x of [-.29,.29]){
    tube(rocker,'curved wooden rocker runner',[[x,.095,-.46],[x,.035,-.29],[x,.023,0],[x,.038,.28],[x,.115,.46]],.024,rockerWood,34);
    rod(rocker,'rocker front turned leg',[x,.045,-.26],[x*.91,.43,-.23],.022,rockerWood,12);
    rod(rocker,'rocker rear leg',[x,.045,.26],[x*.92,.45,.21],.023,rockerWood,12);
    rod(rocker,'rocker tall back post',[x*.92,.40,.21],[x*.92,1.02,.31],.023,rockerWood,12);
    rod(rocker,'rocker arm front spindle',[x*.96,.41,-.24],[x*.96,.68,-.24],.018,rockerWood,12);
    tube(rocker,'sweeping curved rocker arm',[[x*.94,.80,.27],[x*1.09,.69,.11],[x*1.08,.655,-.13],[x*.98,.696,-.247],[x*.96,.711,-.286]],.023,rockerWood,32);
    // An inward spiral forms the open scroll photographed at each arm front.
    // It remains inside the existing runner footprint and collision volume.
    const curl=[];
    for(let i=0;i<=32;i++){
      const t=i/32,a=Math.PI/2+t*Math.PI*1.90,r=.075-.043*t;
      curl.push([x*.96,.636+Math.sin(a)*r,-.286+Math.cos(a)*r]);
    }
    tube(rocker,'photographed rolled scroll end on rocker arm',curl,.0185,rockerWood,64);
    const scrollTip=kit.mesh(rocker,'rounded inward rocker scroll tip',new THREE.SphereGeometry(.019,14,10),rockerWood,...curl.at(-1));
    scrollTip.scale.x=1.08;
    for(const y of [.48,.58])kit.cylinder(rocker,'turned arm spindle bead',.025,.025,.025,x*.96,y,-.24,rockerWood,12);
  }
  horizontalBoard(rocker,'rocker rounded wood seat',.61,.53,.035,.426,rockerWood,.075);
  const rockerSeat=cushion(rocker,'red rocker seat cushion',.53,.075,.43,0,.464,-.025,redSeat,.055);
  rockerSeat.updateWorldMatrix(true,false);
  const rockerSeatBounds=new THREE.Box3().setFromObject(rockerSeat,true),rockerSeatCenter=rockerSeatBounds.getCenter(new THREE.Vector3());
  anchors.rockerSeat={id:'child-rocking-chair',x:rockerSeatCenter.x,z:rockerSeatCenter.z,yaw:rocker.rotation.y,
    topY:rockerSeatBounds.max.y-plan.floorY,width:rockerSeatBounds.max.x-rockerSeatBounds.min.x,depth:rockerSeatBounds.max.z-rockerSeatBounds.min.z};
  tube(rocker,'arched rocker top rail',[[-.265,1.01,.31],[-.19,1.068,.325],[0,1.09,.335],[.19,1.068,.325],[.265,1.01,.31]],.023,rockerWood,36);
  for(const x of [-.20,-.105,0,.105,.20])rod(rocker,'rocker back spindle',[x,.51,.23],[x,1.03,.32],.012,rockerWood,10);
  const back=cushion(rocker,'red padded rocker back',.43,.42,.055,0,.78,.26,redSeat,.070);back.rotation.x=.12;
  for(const z of [-.25,.25])rod(rocker,'rocker lower cross brace',[-.29,.18,z],[.29,.18,z],.015,rockerWood,10);

  const dressing=kit.item({id:'child-window-dressing',name:'White shutters and tied red curtains',roomId:'child',x:window.x-.0175,z:S-.057,width:window.width+.127,depth:.102,height:2.15,bottom:.025,collide:false,category:'window-dressing',symbol:'window',
    notes:'White horizontal louvers and red cloth with dark ties fit the existing south window without changing its aperture.'});
  // The footprint includes both the fixed louvers and the inward curtain layer.
  // Construction stays at the window face rather than the footprint midpoint.
  dressing.position.x=window.x;dressing.position.z=S-.017;
  const bottom=window.bottom-.025,height=window.height,openingW=window.width;
  kit.box(dressing,'white shutter dark inset backing',openingW-.025,height-.025,.008,0,bottom+height/2,.006,shutterShade);
  const panelW=openingW/3;
  for(let bay=0;bay<3;bay++){
    const x=-openingW/2+panelW*(bay+.5);
    for(const edge of [-1,1])kit.box(dressing,'white shutter vertical stile',.029,height+.015,.022,x+edge*(panelW/2-.015),bottom+height/2,-.003,shutterWhite);
    for(const y of [bottom,bottom+height])kit.box(dressing,'white shutter frame rail',panelW,.035,.022,x,y,-.003,shutterWhite);
    for(let y=bottom+.048;y<bottom+height-.035;y+=.061){
      const louver=kit.box(dressing,'horizontal white shutter louver',panelW-.06,.047,.018,x,y,-.006,shutterWhite);louver.rotation.x=.10;
    }
    kit.box(dressing,'white shutter tilt rod',.012,height-.15,.012,x,bottom+height/2,-.025,shutterWhite);
  }
  const curtains=new THREE.Group();curtains.name='Curtain assembly clear of shutter louvers';
  curtains.position.z=-.055;dressing.add(curtains);
  rod(curtains,'dark curtain pole',[-openingW/2-.045,2.075,-.012],[openingW/2+.045,2.075,-.012],.013,metal,12);
  // Only a wide opening needs the east curtain gathered away from the shelf.
  // The narrower configured opening can keep its two cloth panels symmetric.
  const eastCurtainInset=window.x+openingW/2+.08>anchors.headboard.x-anchors.headboard.width/2-.02?.20:0;
  for(const side of [-1,1]){
    const positions=[],uvs=[],idx=[],rows=30,cols=18,center=side*(openingW/2-.11)-(side>0?eastCurtainInset:0),top=2.055,low=.055;
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const t=row/rows,y=low+(top-low)*t,dy=(y-.79)/.44;
      const width=.38-.235*Math.exp(-dy*dy),u=col/cols;
      const x=center+(u-.5)*width+side*.025*Math.exp(-dy*dy);
      const z=-.011-.012*Math.cos(u*Math.PI*10)+.004*Math.sin(y*4);
      positions.push(x,y,z);uvs.push(u,t);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const a=row*(cols+1)+col,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(idx);geo.computeVertexNormals();
    kit.mesh(curtains,'gathered red curtain folds',geo,redCloth);
    const tieX=center+side*.025;
    tube(curtains,'black curtain tie band',[[tieX-.078,.805,-.014],[tieX,.785,-.022],[tieX+.078,.805,-.014]],.013,tieCloth,20);
    tube(curtains,'black curtain bow loop',[[tieX,.789,-.020],[tieX-side*.081,.858,-.019],[tieX-side*.095,.795,-.022],[tieX,.789,-.022]],.011,tieCloth,20);
    tube(curtains,'black curtain tie tail',[[tieX,.79,-.021],[tieX+side*.040,.67,-.024],[tieX+side*.069,.57,-.019]],.011,tieCloth,18);
    for(const x of [center-.15,center-.075,center,center+.075,center+.15]){
      const ring=kit.mesh(curtains,'small curtain hanging ring',new THREE.TorusGeometry(.017,.003,5,12),metal,x,2.067,-.012);ring.rotation.y=Math.PI/2;
    }
  }
  anchors.window={...window,z:S-.017,curtainBottom:.08,curtainTop:2.10};
  anchors.goldfish=addChildGoldfishTable(THREE,kit,{x:window.x+.06,z:S-.46});

  // Supplied original-photo texture is framed, never redrawn in this module.
  const aspect=Number.isFinite(assets.airplaneAspect)&&assets.airplaneAspect>0?assets.airplaneAspect:.235;
  const artBottom=1.10,imageH=Math.min(1.56,.43/aspect,wallHeight-artBottom-.15),imageW=imageH*aspect,frameW=imageW+.05,frameH=imageH+.05;
  const art=kit.item({id:'child-airplane-needlepoint',name:'Framed airplane needlepoint above the duck',roomId:'child',x:5.77,z:-4.758,yaw:Math.PI,width:frameW,depth:.037,height:frameH,bottom:artBottom,collide:false,category:'wall-art',symbol:'picture',
    notes:'Original photo texture and red frame, now directly above the duck and slightly east toward Pinocchio as Jared requested. The tall picture is fitted between the desktop keepsakes and the ceiling without changing its aspect ratio.'});
  const picture=kit.material('child airplane photo artwork surface',0xffffff,{roughness:.9});
  picture.map=assets.airplaneTexture||null;picture.needsUpdate=true;
  kit.box(art,'airplane frame dark backing',frameW-.009,frameH-.009,.012,0,frameH/2,.009,woodEdge);
  for(const x of [-imageW/2-.0125,imageW/2+.0125])kit.box(art,'red needlepoint frame side',.025,frameH,.028,x,frameH/2,0,redFrame);
  for(const y of [.0125,frameH-.0125])kit.box(art,'red needlepoint frame end',frameW,.025,.028,0,y,0,redFrame);
  const image=kit.mesh(art,'photographed airplane needlepoint',new THREE.PlaneGeometry(imageW,imageH),picture,0,frameH/2,-.015);image.rotation.y=Math.PI;
  image.castShadow=false;

  // The closer 1987 photograph supplies this specific artwork's composition.
  // Its single image texture is created before async loading and remains stable.
  // Keep the prior shared-era assignment; only its 1987 presence is confirmed.
  const folk=kit.material('child headboard folk textile',0xffffff,{roughness:1});
  folk.map=assets.folkPaintingTexture||null;folk.needsUpdate=true;
  const paintingAspect=Number.isFinite(assets.folkPaintingAspect)&&assets.folkPaintingAspect>0?assets.folkPaintingAspect:bedroomFolkPainting.width/bedroomFolkPainting.height;
  const paintingWidth=.81,paintingHeight=paintingWidth/paintingAspect;
  const hanging=kit.item({id:'child-headboard-wall-textile',name:'Photographed village painting above the bed',roomId:'child',x:6.94,z:S-.016,width:paintingWidth,depth:.012,height:paintingHeight,bottom:1.33,collide:false,category:'wall-art',symbol:'picture',
    photoReferences:bedroomFolkPainting.evidence.sources,artworkEvidence:bedroomFolkPainting.evidence,
    artworkTexture:'assets/bedroom/'+bedroomFolkPainting.filename,artworkAspect:paintingAspect,
    notes:'The 1987 close photograph establishes the navy sky, orange sun, clouds, village, trees, small figures and animals. The supplied recreation preserves their visible arrangement. A small obscured area and cropped top edge are conservatively reconstructed. Width, height and wall placement are estimated relative to the fixed headboard shelf. No added decorative frame.'});
  kit.box(hanging,'thin dark backing of photographed wall painting',paintingWidth,paintingHeight,.008,0,paintingHeight/2,0,quiltEdge);
  const folkFace=kit.mesh(hanging,'village folk textile face',new THREE.PlaneGeometry(paintingWidth,paintingHeight),folk,0,paintingHeight/2,-.0045);folkFace.rotation.y=Math.PI;folkFace.castShadow=false;

  const result=kit.finish();
  const goldfishNames={id:'child-goldfish-names',name:'Sillundee and Killundee',
    x:anchors.goldfish.x,z:anchors.goldfish.z,y:plan.floorY+anchors.goldfish.interactionY,range:1.35,
    furnishingIds:['child-goldfish-table','child-goldfish-bowl',...anchors.goldfish.fishIds],
    approachMessage:anchors.goldfish.approachMessage,
    getPrompt:()=> 'Meet the goldfish',
    isAvailable:()=>result.group.visible&&result.getEra()===1987,
    activate:()=>goldfishNames.isAvailable()?anchors.goldfish.approachMessage:null};
  const wallBatches=result.group.children.filter(mesh=>mesh.material===wallPaint);
  let cutaway=false;
  const applyCutaway=()=>{for(const mesh of wallBatches)mesh.visible=result.group.visible&&!cutaway&&mesh.userData.eras.includes(result.getEra());};
  result.group.userData={...result.group.userData,referencePhotos:['IMG_9962.jpeg','IMG_9956.jpeg','IMG_9955.jpeg','IMG_9948.jpeg','IMG_9963(1).jpeg','IMG_0036.jpeg','IMG_0055.jpeg'],bedHeadDirection:'south',southWindowPreserved:true,folkTextileEvidence:bedroomFolkPainting.evidence,tableBinSupports};
  return {...result,anchors,interactives:[goldfishNames],
    setEra(year){result.setEra(year);applyCutaway();return result.getEra();},
    setVisible(on){result.setVisible(on);applyCutaway();},
    setCutaway(on){cutaway=Boolean(on);applyCutaway();},notes:[
    'North-facing seated portrait establishes the headboard and keepsakes to the south. Photo-left corresponds to east.',
    'Yellow mattress cover, dark bolster tied yellow, red gathered curtains and white louvers follow the family photographs.',
    'The low wooden table remains .36 m high at its established footprint and location. Four corner stacks replace its former wooden supports: each contains a red bottom, yellow middle and blue top open-front bin, with empty recessed interiors and molded stacking ribs, following IMG_0036 and Jared’s correction. Bin dimensions are scaled to the existing low table; its racing set, comic surface and conservative collider are unchanged.',
    'The rocker retains its open rolled scroll ends. The fan-shaped object near the white window louvers is omitted at Jared’s request.',
    'A small wooden table stands beside the south window. In 1987 it holds the stemmed glass fishbowl from IMG_0315, red gravel, green seaweed and two small goldfish named Sillundee and Killundee. Its name message appears on approach and can be repeated with Interact. The bowl, fish and greeting are absent in 1981; the table remains empty.',
    'The airplane needlepoint hangs above the duck, slightly toward Pinocchio. The separate landscape painting formerly above the north desk has been removed at Jared’s request.',
    'The painting follows the specific composition in IMG_0055. Its .81 m width, photographed aspect and lower, slightly western position follow its relationship to the fixed shelf. Small hidden portions are reconstructed, and its earlier shared-era assignment is retained.',
    'White finish panels follow the entry, closet and window openings. They hide in cutaway views.',
    'The yellow bed, its pillow/bolster, folded quilt and headboard shelves belong to the 1987 view. The white walls, south window curtains, rocking chair, table, airplane panel, village painting and carpet remain in both eras.',
  ]};
}
