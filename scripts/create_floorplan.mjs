import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {floorPlan} from '../dist/js/floorplan.js';
import {site} from '../dist/js/site.js';

// This is a scaled drawing of the same polygons and doorway intervals used by
// the interactive house. No raster tracing or separate room layout is used.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const width=1150,height=1500,scale=58,ox=555,oy=1160;
const X=x=>ox+x*scale,Y=z=>oy+z*scale;
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const n=value=>Number(value.toFixed(3));
const feet=value=>(value/0.3048).toFixed(1);
const meters=value=>value.toFixed(2);
const colors={living:'#e5ead9',bedroom:'#e3e9de',service:'#efe5cd',closet:'#e8e4d7',hall:'#f8f4e7'};
const ink='#264b3a',muted='#677765',wall='#3f5d4b',paper='#f7f4e9';
const out=[];
const add=s=>out.push(s);
function polygon(points,fill,stroke='none',strokeWidth=0){return `<polygon points="${points.map(([x,z])=>`${n(X(x))},${n(Y(z))}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;}
function rect(x0,z0,x1,z1,fill,stroke='none',strokeWidth=0){add(`<rect x="${n(X(x0))}" y="${n(Y(z0))}" width="${n((x1-x0)*scale)}" height="${n((z1-z0)*scale)}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`);}
function line(a,b,color=wall,w=1,extra=''){add(`<line x1="${n(X(a[0]))}" y1="${n(Y(a[1]))}" x2="${n(X(b[0]))}" y2="${n(Y(b[1]))}" stroke="${color}" stroke-width="${w}" ${extra}/>`);}
function text(value,x,y,size=16,color=ink,anchor='middle',extra=''){add(`<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}" ${extra}>${esc(value)}</text>`);}
function modelText(value,x,z,size=16,color=ink,anchor='middle',extra=''){text(value,X(x),Y(z),size,color,anchor,extra);}
function bounds(room){const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);return {x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};}
function size(room){const b=bounds(room);return {w:b.x1-b.x0,d:b.z1-b.z0};}
function dim(x0,z0,x1,z1,label,tx,tz,vertical=false){
  line([x0,z0],[x1,z1],muted,1);
  for(const [x,z] of [[x0,z0],[x1,z1]])line([x-.10,z-.10],[x+.10,z+.10],muted,1.4);
  const px=X(tx),py=Y(tz);
  text(label,px,py,14,muted,'middle',vertical?`transform="rotate(-90 ${n(px)} ${n(py)})"`:'');
}

add(`<rect width="${width}" height="${height}" fill="${paper}"/>`);
text('5706 McKnight',62,69,39,ink,'start','font-family="Georgia,serif"');
text('INTERIOR ROOM STUDY',64,101,14,muted,'start','letter-spacing="2.2"');
text('Current interpretation of Jared’s sketch',1085,67,16,muted,'end');
text('1981 / 1987 · rooms, walls and openings',1085,94,13,muted,'end');
add('<path d="M64 124H1086" stroke="#c7cebb"/>');
text('BACKYARD',555,207,13,muted,'middle','letter-spacing="2"');
add(`<path d="M1052 192V154m-7 11 7-13 7 13" stroke="${muted}" stroke-width="1.6" fill="none"/>`);
text('N',1052,146,13,muted);

// Outside wall faces and inner floor polygon share the fixed measured shell.
const h=site.house,inset=h.wallInset,t=floorPlan.exteriorThickness;
const left=h.main.x0+inset,right=h.main.x1-inset,front=h.main.z1-h.porchDepth,rear=h.main.z0+inset;
const wx=h.westWing.x1-inset,wz=h.westWing.z0+inset,ex=h.eastWing.x0+inset,ez=h.eastWing.z0+inset;
const outer=[[left,front],[right,front],[right,ez],[ex,ez],[ex,rear],[wx,rear],[wx,wz],[left,wz]];
const openingConfig=h.exteriorOpenings;
const exteriorDoors=[
  {id:'front-entrance',room:'Entrance hall',name:'Front entrance',x:h.frontDoorX,z:front-openingConfig.frontDoor.recess,...openingConfig.frontDoor,axis:'x',normal:[0,0,1],style:'Recessed double doors, opening inward'},
  {id:'kitchen-exterior-entry',room:'Kitchen',name:'Kitchen exit',...openingConfig.kitchenDoor,style:'East-facing glazed door into the courtyard'},
  {id:'utility-exterior-entry',room:'Utility',name:'Utility exit',...openingConfig.utilityDoor,style:'North-facing screen door into the backyard'},
];
rect(left,front,right,-.20,'#dedcc9','#aeb8a3',1);
add(polygon(outer,wall));
add(polygon(floorPlan.footprint,colors.hall));
for(const room of floorPlan.rooms)add(polygon(room.polygon,colors[room.kind]||colors.hall));

// Draw the actual solid intervals, leaving the exact clear gaps untouched.
for(const w of floorPlan.walls){
  const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],length=Math.hypot(dx,dz);
  const point=d=>[w.a[0]+dx*d/length,w.a[1]+dz*d/length];
  let cursor=0;
  for(const o of [...w.openings].sort((a,b)=>a.center-b.center)){
    const start=o.center-o.width/2,end=o.center+o.width/2;
    if(start<cursor-.0001||end>length+.0001)throw new Error(`Invalid opening ${o.id} in ${w.id}`);
    if(start>cursor)line(point(cursor),point(start),wall,floorPlan.wallThickness*scale,'stroke-linecap="butt"');
    if(o.kind==='paneled')line(point(start),point(end),'#937446',2.3);
    cursor=end;
  }
  if(cursor<length)line(point(cursor),point(length),wall,floorPlan.wallThickness*scale,'stroke-linecap="butt"');
}
for(const d of exteriorDoors){
  if(!['x','z'].includes(d.axis)||![d.x,d.z,d.width,...d.normal].every(Number.isFinite))throw new Error(`Invalid exterior doorway ${d.id}`);
  const tangent=d.axis==='x'?[1,0]:[0,1];
  const point=(across,outward)=>[d.x+tangent[0]*across+d.normal[0]*outward,d.z+tangent[1]*across+d.normal[2]*outward];
  const area=(half,a,b)=>[point(-half,a),point(half,a),point(half,b),point(-half,b)];
  add(`<g data-exterior-door="${d.id}"><title>${esc(d.name+': '+d.style)}</title>`);
  add(polygon(area(d.width/2,-t-.015,.015),colors.hall));
  if(d.recess){
    add(polygon(area(d.width/2,0,d.recess+.012),'#dedcc9'));
    for(const side of [-1,1]){
      const edge=side*(d.width+d.jamb)/2;
      line(point(edge,0),point(edge,d.recess),wall,d.jamb*scale);
    }
  }
  if(d.landingDepth){
    add(polygon(area((d.width+.20)/2,0,d.landingDepth),'#dedcc9','#aeb8a3',1));
    add(polygon(area((d.width+.20)/2,d.landingDepth,d.landingDepth+d.stepDepth),'#ebe8dc','#aeb8a3',1));
  }
  // The threshold identifies a true passage without inventing a hinge or arc.
  line(point(-d.width/2,-.02),point(d.width/2,-.02),'#9aac92',1.4);
  add('</g>');
}
// A window symbol remains distinct from a passable doorway in the room plan.
for(const [window,bays] of [[openingConfig.familyWindow,3],[openingConfig.hallWindow,1]]){
  const start=window.x-window.width/2,end=start+window.width;
  rect(start,rear-.005,end,rear+t+.005,'#e1eeea');
  for(const z of [rear+t*.30,rear+t*.70])line([start,z],[end,z],'#6b9287',1.4);
  for(let i=0;i<=bays;i++){
    const x=start+window.width*i/bays;
    line([x,rear],[x,rear+t],'#6b9287',1.2);
  }
}
function northWindow(x,z,width){
  const half=width/2;
  rect(x-half,z-.005,x+half,z+t+.005,'#e1eeea');
  for(const y of [z+t*.30,z+t*.70])line([x-half,y],[x+half,y],'#6b9287',1.4);
  for(const xx of [x-half,x,x+half])line([xx,z],[xx,z+t],'#6b9287',1.2);
}
for(const x of openingConfig.masterRearWindows.centers)northWindow(x,ez,openingConfig.masterRearWindows.width);
northWindow(openingConfig.utilityWindow.x,wz,openingConfig.utilityWindow.width);

function sideWindow(opening,x) {
  const start=opening.z-opening.width/2,end=opening.z+opening.width/2;
  rect(x-.003,start,x+t+.003,end,'#e1eeea');
  for (const fraction of [.30,.70]) line([x+t*fraction,start],[x+t*fraction,end],'#6b9287',1.4);
  for (let i=0;i<=opening.panels;i++) {
    const z=start+opening.width*i/opening.panels;
    line([x,z],[x+t,z],'#6b9287',1.2);
  }
}
for(const opening of openingConfig.eastWindows)sideWindow(opening,right-t);
for(const opening of openingConfig.westWindows)sideWindow(opening,left);
const ac=h.eastCondenser,acX=right+ac.offset;
rect(acX-ac.width/2,ac.z-ac.depth/2,acX+ac.width/2,ac.z+ac.depth/2,'#c8c6b8','#777768',1);
modelText('AC',acX,ac.z+.06,10,ink);

// Porch posts and all three actual exterior thresholds are useful orientation.
for(const x of [h.main.x0+.42,-4.5,-1.1,h.frontDoorX-.88,h.frontDoorX+.88,h.main.x1-.42]){
  add(`<circle cx="${n(X(x))}" cy="${n(Y(-.28))}" r="4.8" fill="${wall}"/>`);
}
modelText('COVERED FRONT PORCH',-2.25,-.76,13,muted,'middle','letter-spacing="1.4"');
modelText('Front door',h.frontDoorX,-.92,12,ink);
line([h.frontDoorX,-.84],[h.frontDoorX,-.15],'#8e9f84',1.3);
modelText('Rear courtyard',-.85,-13.00,17,muted);
modelText('Large family-room window',-.85,-12.65,11,muted);
const kd=openingConfig.kitchenDoor,ud=openingConfig.utilityDoor;
modelText('Kitchen exit',kd.x+kd.landingDepth+kd.stepDepth+.18,kd.z+.05,11,ink,'start');
modelText('Utility exit',ud.x,ud.z-ud.landingDepth-ud.stepDepth-.25,11,ink);

const smallLabels={
  'child-closet':['Child closet'],'office-closet':['Office closet'],
  'master-closet':['Master','closet'],'upper-closet':['Closet'],'linen':['Hall closet'],
  'entry':['Entrance','hall'],'hall':['Private','hall'],
};
const roomNames={'master':['Master bedroom'],'family':['Family room'],'hall-bath':['Hall bath'],'ensuite':['Master bath']};
const showDimensions=new Set(['dining','living','kitchen','utility','family','child','office','ensuite','master','hall-bath']);
for(const room of floorPlan.rooms){
  const [x,z]=room.label,small=room.kind==='closet',lines=smallLabels[room.id]||roomNames[room.id]||[room.name];
  const font=small||room.id==='hall'?14:room.id==='entry'?17:18;
  const detail=showDimensions.has(room.id);
  const top=Y(z)-(detail?15:0)-(lines.length-1)*9;
  lines.forEach((value,i)=>text(value,X(x),top+i*19,font,ink));
  if(detail){const d=size(room);text(`≈ ${feet(d.w)} × ${feet(d.d)} ft`,X(x),top+23,13,muted);text(`${d.w.toFixed(2)} × ${d.d.toFixed(2)} m`,X(x),top+41,12,muted);}
  if(room.id==='kitchen')text(`Main body ${meters(floorPlan.kitchenFamilyLayout.wallX-bounds(room).x0)} m wide`,X(x),top+59,11,muted);
  if(room.id==='dining')text('passage to living',X(x),top+61,12,muted);
  if(room.id==='entry')text('6.1 ft wide',X(x),top+42,12,muted);
}
modelText('3.9 ft',2.95,-6.50,12,muted,'middle',`transform="rotate(-90 ${n(X(2.95))} ${n(Y(-6.50))})"`);


// Overall dimensions refer to outside wall faces, not roof eaves.
dim(left,-17.00,right,-17.00,`Exterior wall span ≈ ${feet(right-left)} ft / ${(right-left).toFixed(2)} m`,(left+right)/2,-17.24);
dim(8.82,ez,8.82,front,`Maximum wall depth ≈ ${feet(front-ez)} ft / ${(front-ez).toFixed(2)} m`,9.18,(front+ez)/2,true);
line([left,wz],[left,-16.92],'#b9c3ae',.8);
line([right,ez],[right,-16.92],'#b9c3ae',.8);
line([right,ez],[8.72,ez],'#b9c3ae',.8);
line([right,front],[8.72,front],'#b9c3ae',.8);

// Reading notes are outside the room drawing, with no invented door swings.
text('FRONT YARD / McKNIGHT STREET',555,1194,13,muted,'middle','letter-spacing="1.4"');
add('<path d="M64 1223H1086" stroke="#c7cebb"/>');
text('How to read this plan',64,1258,22,ink,'start','font-family="Georgia,serif"');
text('Wall gaps show clear doorways. Blue lines mark the side and backyard windows. Door swings are unconfirmed.',64,1285,14,muted,'start');
text('Interior proportions are estimates fitted inside the fixed exterior. Dimensions describe room zones.',64,1307,14,muted,'start');
text('Room geometry only. See the furnished plan for fixtures and furniture in the same coordinates.',64,1329,14,muted,'start');
const legend=[['Living spaces',colors.living],['Bedrooms / office',colors.bedroom],['Kitchen / baths',colors.service],['Closets',colors.closet],['Circulation',colors.hall]];
let lx=64;
for(const [name,color] of legend){add(`<rect x="${lx}" y="1363" width="17" height="17" fill="${color}" stroke="#acb8a1"/>`);text(name,lx+25,1376,13,muted,'start');lx+=name.length*7+57;}
add(`<path d="M65 1434v10m0-5h${2*scale}m0-5v10" stroke="${ink}" stroke-width="1.8" fill="none"/>`);
text('2 m / 6.6 ft',65+scale,1425,12,muted);
text('Source: Jared’s sketch + the measured exterior model',1085,1428,12,muted,'end');
text('First pass, not an architectural survey. Doors and proportions remain editable.',1085,1451,12,muted,'end');

const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description"><title id="title">5706 McKnight interior room study</title><desc id="description">Current interpretation of Jared’s hand-drawn room layout. Backyard is at the top and the front porch at the bottom. Room polygons and internal doorway gaps come from floorPlan. The front entrance, east-facing kitchen exit and north-facing utility exit use the same exterior opening coordinates and widths as the house. The family room has a courtyard-facing window. Dimensions are provisional.</desc><metadata>${esc(JSON.stringify({sources:['dist/js/floorplan.js','dist/js/site.js'],floorPlanVersion:floorPlan.version,scalePixelsPerMeter:scale,exteriorDoors}))}</metadata><g font-family="Arial,Helvetica,sans-serif">${out.join('\n')}</g></svg>`;
await fs.mkdir(path.join(root,'dist/previews'),{recursive:true});
await fs.writeFile(path.join(root,'dist/previews/interior-plan.svg'),svg);

const roomRows=floorPlan.rooms.map(room=>{
  const d=size(room),irregular=['kitchen','hall','master','master-closet','ensuite','upper-closet'].includes(room.id),note=room.id==='dining'?'Matches main kitchen width; short divider':room.id==='living'?'Matches family-room width; open passage':room.id==='kitchen'?`Bounding extents; main body ${meters(floorPlan.kitchenFamilyLayout.wallX-bounds(room).x0)} m wide`:irregular?'Bounding extents of an irregular zone':room.kind==='closet'?'Storage zone':room.id==='entry'?'Separate from private corridor':'';
  return `| ${room.name} | ${meters(d.w)} × ${meters(d.d)} | ${feet(d.w)} × ${feet(d.d)} | ${note} |`;
}).join('\n');
const roomById=Object.fromEntries(floorPlan.rooms.map(r=>[r.id,r.name]));
const connectionByOpening=new Map(floorPlan.connections.map(([a,b,id])=>[id,`${roomById[a]||a} ↔ ${roomById[b]||b}`]));
const openingRows=floorPlan.walls.flatMap(w=>w.openings.map(o=>`| ${connectionByOpening.get(o.id)||o.id} | ${meters(o.width)} m / ${feet(o.width)} ft | ${o.kind==='paneled'?'Left-hinged six-panel door':o.kind==='opening'?'Open passage':['family-entry','hall-junction'].includes(o.id)?'Cased passage':'Doorway, swing not assigned'} |`)).join('\n');
const exteriorDoorRows=exteriorDoors.map(d=>`| Outside ↔ ${d.room} | ${meters(d.width)} m / ${feet(d.width)} ft | ${d.style} |`).join('\n');
const familyOpening=floorPlan.walls.find(w=>w.id==='kitchen-family').openings.find(o=>o.id==='kitchen-family-opening');
const notes=floorPlan.reviewNotes.map(s=>`- ${s}`).join('\n');
const doc=`# 5706 McKnight interior layout\n\nThe entrance follows the views through the front door panes in IMG_0081 and IMG_0097 through IMG_0099. It interprets Jared’s hand-drawn plan, \`IMG_3787.jpeg\`, while keeping the exterior footprint, front porch, yard, and detached garage in their existing positions. Bathroom fixtures, kitchen/utility equipment, tables and storage are now modeled in separate furnishing modules. Their inventory and the furnished drawing are documented in \`docs/INTERIOR_FURNISHINGS.md\`; exact styles and finishes remain provisional.\n\n## Shared source and regeneration\n\nThe room polygons, partition lines, and clear doorway intervals live in \`dist/js/floorplan.js\`. Both the interactive interior and \`dist/previews/interior-plan.svg\` use this source. The drawing also imports \`dist/js/site.js\` for the measured exterior. Run \`node scripts/create_floorplan.mjs\` to regenerate the diagram and this document after editing the layout.\n\nThe front, kitchen and utility entrances use the same coordinates, orientations and widths as the modeled house. Their clear widths from \`site.house.exteriorOpenings\` are **${meters(openingConfig.frontDoor.width)} m**, **${meters(openingConfig.kitchenDoor.width)} m** and **${meters(openingConfig.utilityDoor.width)} m**, respectively. The kitchen door faces east into the courtyard; the utility door faces north into the backyard. The family room has a low-sill **${meters(openingConfig.familyWindow.width)} × ${meters(openingConfig.familyWindow.height)} m** courtyard-facing window with three equal sections. The smaller sash to its east now faces the relocated hall closet, within the retained exterior opening. The former inferred utility opening on the west driveway wall is closed.\n\n## Confidence and dimensional approach\n\nThe original aerial calibration establishes a common exterior scale. Its working uncertainty is approximately 5%, and canopy-obscured exterior edges remain approximate. The interior sketch provides room relationships and doorway evidence, not measured dimensions. Interior dimensions therefore have additional uncertainty that is not captured by the exterior’s 5% estimate.\n\nInterior partitions are 0.12 m (4.7 in) thick and exterior walls are 0.20 m (7.9 in) thick. These are modeling assumptions. The model’s room polygons generally meet on partition centerlines. The dimensions below describe those room zones; finished clear widths can be up to 0.12 m smaller where two partitions bound a zone. Irregular-room values are bounding extents rather than a claim that the room is rectangular.\n\nThe front porch is at the bottom of the drawing, the backyard at the top. Coordinates use meters: east/right is positive X, front/south is positive Z, and Y is height.\n\n## Room dimensions\n\n| Room or zone | Approximate width × depth, m | Approximate width × depth, ft | Interpretation |\n|---|---:|---:|---|\n${roomRows}\n\n## Openings\n\nThese widths are the actual clear intervals cut out of the modeled partition walls. Door casings sit outside the clear openings. The double front doors swing inward from a threshold set ${meters(openingConfig.frontDoor.recess)} m back from the brick. The hall closet opens inward on left hinges. The child closet starts open, the office and relocated upper closet retain working doors, and the other interior passages are cased openings.\n\n| Connection | Clear width | Treatment |\n|---|---:|---|\n${openingRows}\n${exteriorDoorRows}\n| Living ↔ Dining | Broad passage around the short wall | Divider aligned with kitchen/family wall |\n\n## Confirmed exterior correction\n\nJared identified the glass-paneled opening in \`IMG_0032.jpeg\` as the kitchen door and the screened opening as the utility door. The kitchen exits east through the courtyard return, and the utility exits north through the projecting west wing. Their landings and lower steps follow the same positions and outward normals used by the 3D house. The family room has a large courtyard-facing window rather than an exterior door. Door and window dimensions remain reconstruction estimates; the room assignments follow Jared’s corrections.\n\n## Interpretation of the sketch\n\n${notes}\n\nA cased doorway in the right wall of the entrance hall leads to the private hall. The closet is now directly across from the double doors, with the family-room opening close to the left corner. The private corridor reaches the child’s room through a doorway at its south end and the office through a west-facing door. At the north end it turns east through a compact junction to the new master-bedroom entrance bay. The hall bath opens south onto this corridor, and the relocated hall closet opens east into it. These partitions reclaim the former empty junction while preserving continuous access to every room.\n\nThe front living and dining rooms have a short dividing wall and a broad opening around its south tip. Their widths match the family room and main kitchen respectively. Kitchen and dining have a conventional doorway; the living room has no direct opening to the kitchen. Kitchen and family connect through a ${meters(familyOpening.width)} m opening. The family/living dividing wall is retained because the sketch depicts a continuous line behind the family-room sofa, while both rooms also have hall access.\n\nThe west rear bathroom is read as the shared hall bathroom. The eastern bathroom below the master is read as the en suite because the sketch shows an apparent opening in its north wall into the master. The master’s northwest closet opens into the master. The original closet at the end of the entrance hall stays in place. The separate upper closet now occupies the western pocket beyond its back wall.\n\nThe two closets between office and child’s room face opposite directions. The western one opens into the child’s room; the eastern one opens into the office. The former closet between the office and master bath now belongs to the enlarged bath. Its replacement west of the private corridor has an inward-opening door that stays clear of the hall.\n\n## Best details to correct after review\n\n1. Whether the west bathroom was reached from the hall and the east bathroom from the master.\n2. Whether the enlarged suite and compact hall match Jared’s intended use of the former empty junction.\n3. Whether the wall between family and living was continuous.\n4. Whether the child’s room was this wide and shallow, or whether the hall/office boundary should move.\n5. Door widths, hinge directions, window placement from inside, and any remembered measurements.\n\nThese are targeted review points for the completed first layout, not prerequisites for building it.\n`;
await fs.mkdir(path.join(root,'docs'),{recursive:true});
await fs.writeFile(path.join(root,'docs/INTERIOR_LAYOUT.md'),doc.replaceAll('\\`','`'));
console.log('Created dist/previews/interior-plan.svg and docs/INTERIOR_LAYOUT.md from floorPlan.');
