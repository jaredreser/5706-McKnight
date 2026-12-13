import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/vendor/three.module.min.js';
import {site} from '../dist/js/site.js';
import {floorPlan} from '../dist/js/floorplan.js';
import {buildFurnishings} from '../dist/js/furnishings.js';
import {tvPhotoSlides} from '../dist/js/tv-photo-catalog.js';

// Generate the diagram from the actual room and furnishing metadata. Furniture
// symbols are schematic, while their footprints, rotations and door gaps use
// the same coordinates as the browser model.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let year=1987,diagramsOnly=false;
const args=process.argv.slice(2);
for(let i=0;i<args.length;i++){
  const arg=args[i];
  if(arg==='--diagrams-only'){diagramsOnly=true;continue;}
  const value=arg==='--year'?args[++i]:arg.match(/^--year(?:=)?(1981|1987)$/)?.[1];
  if(!['1981','1987'].includes(value))throw new Error('Usage: node scripts/create_furnishing_plan.mjs [--year 1981|1987] [--diagrams-only]');
  year=Number(value);
}
const furnishings=buildFurnishings(THREE,site,floorPlan);
furnishings.setEra(year);
const activeItems=furnishings.items.filter(item=>item.active),activeColliders=furnishings.colliders.filter(collider=>collider.enabled);
const basename=year===1987?'furnished-plan':'furnished-plan-1981';
const width=1450,height=1640,scale=73,ox=725,oy=1358;
const X=x=>ox+x*scale,Y=z=>oy+z*scale;
const n=x=>Number(x.toFixed(3));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const out=[],add=s=>out.push(s);
const palette={paper:'#faf8f1',floor:'#f3f1e9',wall:'#45574f',ink:'#273c34',muted:'#6f7a70',blue:'#d4e7e9',blueLine:'#5d8288',cream:'#eee3c7',creamLine:'#968963',wood:'#dcc19b',woodLine:'#9c7952'};
function text(s,x,y,size=16,fill=palette.ink,anchor='middle',extra=''){add(`<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`);}
function line(a,b,color=palette.wall,w=1,extra=''){add(`<line x1="${n(X(a[0]))}" y1="${n(Y(a[1]))}" x2="${n(X(b[0]))}" y2="${n(Y(b[1]))}" stroke="${color}" stroke-width="${w}" ${extra}/>`);}
function polygon(points,fill,stroke='none',sw=0){add(`<polygon points="${points.map(([x,z])=>`${n(X(x))},${n(Y(z))}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);}
function rect(x0,z0,x1,z1,fill,stroke='none',sw=0){add(`<rect x="${n(X(x0))}" y="${n(Y(z0))}" width="${n((x1-x0)*scale)}" height="${n((z1-z0)*scale)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);}
const h=site.house,inset=h.wallInset,t=floorPlan.exteriorThickness;
const left=h.main.x0+inset,right=h.main.x1-inset,front=h.main.z1-h.porchDepth,rear=h.main.z0+inset;
const wx=h.westWing.x1-inset,wz=h.westWing.z0+inset,ex=h.eastWing.x0+inset,ez=h.eastWing.z0+inset;
const outer=[[left,front],[right,front],[right,ez],[ex,ez],[ex,rear],[wx,rear],[wx,wz],[left,wz]];

add(`<rect width="${width}" height="${height}" fill="${palette.paper}"/>`);
text('5706 McKnight',70,65,40,palette.ink,'start','font-family="Georgia,serif"');
text('FURNISHED INTERIOR · A HOUSE REMEMBERED',72,96,13,palette.muted,'start','letter-spacing="2"');
text('From Jared’s plan and family photographs',1380,63,16,palette.muted,'end');
text(`${year} · ${year===1981?'baby era':'little-boy era'} · expanded master suite`,1380,91,13,palette.muted,'end');
add(`<path d="M70 118H1380" stroke="#ccd1c5"/>`);
text('BACKYARD',725,156,12,palette.muted,'middle','letter-spacing="2"');
add(`<path d="M1378 196V154m-6 10 6-12 6 12" stroke="${palette.muted}" stroke-width="1.6" fill="none"/>`);
text('N',1378,145,13,palette.muted);

rect(left,front,right,-.20,'#e4e2d7','#bdc3b8',1);
polygon(outer,palette.wall);
polygon(floorPlan.footprint,palette.floor);
for(const room of floorPlan.rooms)polygon(room.polygon,room.kind==='closet'?'#eae8dd':room.kind==='hall'?'#fcfaf5':palette.floor);

function itemSymbol(item){
  // The diagram shows the three outfits visible on first entering the room.
  if(['child-glider-sweater','child-red-striped-polo'].includes(item.id))return;
  if(['wall-finish','window-dressing','wall-art'].includes(item.category)||['art','curtain'].includes(item.symbol))return;
  const w=item.width,d=item.depth,s=item.symbol||item.category,blue=['bathtub','shower','toilet','sink','water-heater'].includes(s);
  const appliance=item.category==='appliance'||s==='wall-cabinet'||s==='counter'||s==='pantry';
  const fill=blue?palette.blue:appliance?palette.cream:palette.wood;
  const stroke=blue?palette.blueLine:appliance?palette.creamLine:palette.woodLine;
  add(`<g transform="translate(${n(X(item.x))} ${n(Y(item.z))}) rotate(${n(-item.yaw*180/Math.PI)}) scale(${scale})" fill="${fill}" stroke="${stroke}" stroke-width=".014" stroke-linejoin="round"><title>${esc(item.name)}</title>`);
  const r=(x,y,rw,rh,rf=fill,rx=.025,extra='')=>add(`<rect x="${n(x)}" y="${n(y)}" width="${n(rw)}" height="${n(rh)}" rx="${n(rx)}" fill="${rf}" ${extra}/>`);
  const l=(x0,y0,x1,y1,extra='')=>add(`<line x1="${n(x0)}" y1="${n(y0)}" x2="${n(x1)}" y2="${n(y1)}" ${extra}/>`);
  const e=(cx,cy,rx,ry,ef='none',extra='')=>add(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${ef}" ${extra}/>`);
  const label=(s,sz=.13)=>add(`<text x="0" y="${n(sz*.34)}" text-anchor="middle" font-size="${sz}" font-family="DejaVu Sans,Arial,sans-serif" fill="${stroke}" stroke="none">${esc(s)}</text>`);
  if(item.id==='child-goldfish-bowl'){
    e(0,0,w*.49,d*.49,'#d7eced');e(0,0,w*.41,d*.41,'none','stroke="#93b9be" stroke-width=".012"');
  }else if(item.supportId==='child-goldfish-bowl'&&s==='fish'){
    e(0,0,w*.32,d*.39,'#e79b36','stroke="#ba7228" stroke-width=".007"');
    add(`<path d="M${n(-w*.22)},0 L${n(-w*.49)},${n(-d*.45)} V${n(d*.45)} Z" fill="#e79b36" stroke="#ba7228" stroke-width=".007"/>`);
  }else if(item.id==='living-accent-chair'){
    r(-w/2,-d/2,w,d,'#798956',.11);
    r(-w/2+.115,-d/2+.18,w-.23,d-.22,'#adba86',.085);
    for(const sign of [-1,1])r(sign*(w/2-.07)-.055,-d/2+.1,.11,d-.15,'#91a368',.05);
  }else if(item.id==='living-round-cabinet'){
    e(0,0,w/2,d/2,'#875739');e(0,0,w/2-.046,d/2-.046,'#b28057');
  }else if(item.id==='living-hatchling'){
    e(0,0,.076,.066,'#fff7dd');e(-.056,0,.043,.035,'#6d9894');
  }else if(item.id==='living-chest'){
    r(-w/2,-d/2,w,d,'#a16e4e');r(-w/2+.026,-d/2+.026,w-.052,d-.052,'#ba8965');
  }else if(item.id==='living-lamp'){
    e(0,0,.165,.165,'#fff5d4');e(0,0,.08,.08,'#e9c895');
  }else if(item.id==='living-woodcarving'){
    e(0,0,.08,.066,'#73432c');
  }else if(item.id==='living-books'){
    for(const x of [-.03,.03])r(x-.027,-.105,.054,.21,'#386155',.004);
  }else if(item.id==='living-serving-table'){
    e(0,0,w/2,d/2,'#704631');
  }else if(item.id==='living-silver'){
    r(-.33,-.186,.66,.372,'#d0d6d3',.048);
    for(const x of [-.16,.12])e(x,-.05,.078,.078,'#f5f7f6');
    for(const x of [-.04,.19])e(x,.09,.044,.044,'#a8b6b9');
  }else if(item.id==='living-buffet'){
    r(-w/2,-d/2,w,d,'#c49b83');r(-.56,-.241,1.12,.1,'#77452e');
    l(-.285,-.134,.285,-.134,'stroke="#d4dedc" stroke-width=".032"');
  }else if(item.id==='living-carriage'){
    e(0,0,.22,.094,'#f5ebda');e(-.125,0,.065,.035,'#bc8460');r(.012,-.066,.16,.132,'#79462d');
  }else if(item.id.startsWith('living-crystal-')){
    e(0,0,w*.39,d*.39,'#d3e2e1');
  }else if(item.id==='entry-desk'){
    add('<path d="M-.43,-.222 H.43 V.12 C.21,.256 -.21,.256 -.43,.12 Z" fill="#886648"/>');
  }else if(item.id==='entry-stool'){
    e(0,0,.327,.184,'none','stroke-dasharray=".035 .02"');
  }else if(item.id==='entry-incense'){
    e(0,.025,.108,.108,'#cfdae0');r(-.139,-.133,.278,.041,'#883939',.006);
  }else if(item.id==='entry-centaur'){
    r(-.123,-.071,.24,.142,'#f7f1e4');e(-.032,0,.072,.047,'#c59865');e(.07,.016,.044,.044,'#bd6c66');
  }else if(item.id==='entry-stone'){
    r(-w/2,-d/2,w,d,'#dddad2',0,'stroke="none"');
  }else if(item.id==='office-incense'){
    e(0,0,.085,.085,'#852318');e(0,0,.057,.057,'#6d5832');e(0,0,.017,.017,'#f6c266');
  }else if(item.id==='office-bowl'){
    e(0,0,.114,.037,'#e9a49b');e(0,.005,.073,.017,'#fff5e3');
  }else if(item.id==='office-stand'){
    r(-w/2,-d/2,w,d,'#473536',.008);e(-.086,0,.056,.056,'#241819');
  }else if(item.id==='office-hutch'){
    r(-w/2,-d/2,w,d,'none',.003,'stroke-dasharray=".035 .023"');
    l(0,-d/2,0,d/2,'stroke-dasharray=".035 .023"');
  }else if(item.id==='office-reference-books'){
    for(let j=0;j<13;j++)r(-.32+j*.049,-.15,.047,.196,j%2?'#6a5043':'#dbc098',.002);
    r(-.047,.093,.237,.055,'#c65d56',.003);
  }else if(item.id==='office-files'||item.id==='office-mail'){
    r(-.126,-.151,.252,.302,'#d39752',.003);r(-.113,-.14,.232,.28,'#fbf7ed',.004);
  }else if(item.id==='office-desk-objects'){
    e(-.136,-.045,.04,.04,'#233756');r(.265,-.07,.091,.153,'#d79b51',.006);
  }else if(item.id==='office-reading-lamp'||item.id==='office-desk-bust'){
    e(0,0,.076,.07,'#6d5c48');
  }else if(item.id==='office-answering-machine'){
    r(-.126,-.185,.252,.241,'#343231',.016);
    r(-.123,-.19,.08,.26,'#f2ead7',.02);e(.032,.093,.057,.072,'none');
    r(-.087,-.17,.174,.109,'#ffc3a4',.004);
  }else if(item.id==='office-system-unit'){
    r(-w/2,-d/2,w,d,palette.cream,.01);r(-w/2,.16,w,.048,'#424448',.001);
    r(.006,-.05,.151,.152,'#cf7139',.003);
  }else if(item.id==='office-plant'){
    e(0,0,.14,.14,'#9c704b');
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      e(.152*Math.cos(a),.152*Math.sin(a),.069,.069,j%2?'#79936e':'#577850');
    }
  }else if(item.id==='office-pencil'){
    l(0,-.08,0,.08,'stroke="#d79928"');
  }else if(item.id==='office-basket'){
    e(0,0,.13,.12,palette.cream);
  }else if(item.id==='master-bed'){
    r(-w/2,-d/2,w,d,palette.wood,.04);
    r(-w/2+.03,-d/2+.08,w-.06,d-.11,'#bed1d8',.065);
    for(const sx of [-1,1]){
      r(sx*.36-.345,-d/2+.14,.69,.29,'#f4f5ed',.065);
      r(sx*.36-.30,-d/2+.34,.60,.20,'#f1b887',.06);
    }
    r(-.276,-.568,.552,.183,'#f4f5ed',.063);
    r(-w/2+.03,d/2-.648,w-.06,.615,'#ec9f71',.03);
    l(-w/2+.04,d/2-.573,w/2-.04,d/2-.573);
  }else if(item.id==='master-pine'){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      e(.15*Math.cos(a),.15*Math.sin(a),.13,.115,'#89a47e');
    }
    e(0,0,.145,.145,'#728963');
  }else if(item.id==='master-needlepoint'){
    r(-w/2,-d/2,w,d,palette.wood,.11);
    r(-w*.425,-d*.35,w*.85,d*.8,'#f5e4c7',.12);
    e(0,0,.132,.115,'none','stroke="#728963" stroke-width=".029"');
    e(0,0,.06,.05,'#cd7664');
  }else if(item.id==='master-hamper'){
    r(-w/2,-d/2,w,d,'#968d9d',.04);
    r(-w/2+.03,-d/2+.03,w-.06,d-.06,'#d8a773',.03);
  }else if(item.roomId==='master'&&s==='table'){
    r(-w/2,-d/2,w,d,palette.wood,.035);
    e(0,-.052,.148,.148,'#f6e0ae');e(0,-.052,.069,.069,'#fff6dc');
  }else if(item.roomId==='master'&&s==='cabinet'){
    r(-w/2,-d/2,w,d,palette.wood,.094);l(0,-d*.32,0,d*.46);
    if(item.id==='master-east-dresser'){
      r(-.42,-.211,.84,.057,'#c9dee1');
      r(-.51,-.034,.23,.154,'#a89c50');
      for(const x of [.08,.21,.33,.46])e(x,.017,.049,.049,'#ffedcc');
    }
  }else if(s==='floor'||s==='rug'){
    const carpet=item.id==='child-photo-carpet',rug=item.roomId==='family';
    r(-w/2,-d/2,w,d,carpet?'#d5c1a1':rug?'#ddc9a7':'#edf3f1',0,'stroke="#d5e1dc"');
    if(rug){
      r(-w/2+.08,-d/2+.08,w-.16,d-.16,'none',0,'stroke="#bba486" stroke-width=".040"');
      r(-w/2+.18,-d/2+.18,w-.36,d-.36,'none',0,'stroke="#72513b" stroke-width=".035"');
    }else if(!carpet){
      for(let x=-w/2+.15;x<w/2;x+=.15)l(x,-d/2,x,d/2,'stroke="#dce7e2" stroke-width=".005"');
      for(let z=-d/2+.15;z<d/2;z+=.15)l(-w/2,z,w/2,z,'stroke="#dce7e2" stroke-width=".005"');
    }
  }else if(s==='toilet'){
    r(-w/2,-d/2,w,d*.25,fill,.035);
    e(0,d*.11,w*.43,d*.35,'#f9fcfb');e(0,d*.10,w*.28,d*.25);
    l(w*.26,-d*.39,w*.38,-d*.39);
  }else if(s==='bathtub'){
    r(-w/2,-d/2,w,d,fill,.075);r(-w/2+.10,-d/2+.085,w-.20,d-.17,'#f7fbfb',.17);
    e(-w*.37,0,.025,.025,stroke);l(-w/2+.04,-.10,-w/2+.17,-.10);l(-w/2+.04,.10,-w/2+.17,.10);
    l(-w/2+.05,d/2-.015,w/2-.05,d/2-.015,'stroke-dasharray=".055 .03"');
  }else if(s==='shower'){
    r(-w/2,-d/2,w,d,fill,.015);r(-w/2+.04,-d/2+.04,w-.08,d-.08,'#f3fafa',.012);
    e(0,0,.035,.035,stroke);for(const sx of [-1,1])for(const sz of [-1,1])l(0,0,sx*(w/2-.055),sz*(d/2-.055),'stroke-width=".008"');
    l(-w/2+.05,d/2-.015,w/2-.05,d/2-.015,'stroke-dasharray=".05 .035"');
  }else if(item.id==='master-vanity'){
    r(-w/2,-d/2,w,d,fill,.015);
    l(-w/2,-.25,w/2,-.25);
    r(-.445,-.228,.59,.46,'#fff7ec',.044);
    e(-.15,.02,.022,.022,stroke);l(-.15,-.178,-.15,-.046);
    for(const knob of [-.25,-.05])e(knob,-.176,.02,.02,stroke);
    e(-1.10,-.10,.135,.125,'#74925f');e(-.56,-.02,.08,.08,'#efbbab');
  }else if(s==='wicker-stool'){
    e(0,0,.199,.199,'#f1d7a0','fill-opacity=".53" stroke-dasharray=".035 .02"');
    e(0,0,.163,.163,'none','stroke-width=".009"');
  }else if(s==='towel'){
    l(-.25,0,.25,0);r(-.16,-.026,.32,.066,'#ffde9c',.013);
  }else if(s==='sink'){
    r(-w/2,-d/2,w,d,item.category==='kitchen'?palette.cream:fill,.025);
    if(item.id==='kitchen-sink'){
      for(const x of [-w*.23,w*.23])r(x-w*.19,-d*.23,w*.38,d*.56,'#f8fbfa',.055);
    }else e(0,d*.035,w*.31,d*.31,'#f8fbfa');
    e(0,-d*.32,.026,.026,stroke);l(0,-d*.32,0,-d*.12);e(0,d*.035,.018,.018,stroke);
  }else if(s==='water-heater'){
    e(0,0,w/2-.015,d/2-.025,fill);e(0,0,w*.12,w*.12,'#f8faf6');l(-w*.18,-d*.24,-w*.18,-d/2+.02);l(w*.18,-d*.24,w*.18,-d/2+.02);
  }else if(item.id==='kitchen-breakfast-table'){
    r(-w/2,-d/2,w,d,'#b87851',.045);
    for(const side of [-1,1]){
      r(-.2,side*.27-.115,.40,.23,'#88b2c9');
      r(side*.37-.11,-.175,.22,.35,'#88b2c9');
    }
    e(0,0,.14,.14,'#c4995e');
  }else if(s==='table'){
    if(item.footprintShape==='ellipse'){e(0,0,w/2,d/2,fill);e(0,0,w/2-.035,d/2-.035,'none','stroke-width=".008"');}
    else{r(-w/2,-d/2,w,d,fill,.045);r(-w/2+.035,-d/2+.035,w-.07,d-.07,'none',.025,'stroke-width=".008"');}
    if(item.id==='utility-sewing-table'){
      r(-w*.30,-d*.24,w*.56,d*.48,'#f5f1e3',.025);l(-w*.14,-d*.18,w*.19,-d*.18);l(w*.19,-d*.18,w*.19,d*.15);e(-w*.17,0,.032,.032,stroke);
    }
  }else if(s==='crib'){
    r(-w/2,-d/2,w,d,'#eee7d5',.035);
    r(-w/2+.065,-d/2+.075,w-.13,d-.15,'#dfc569',.035);
    for(const x of [-w/2+.025,w/2-.025]){
      l(x,-d/2+.04,x,d/2-.04,'stroke="#a7906d" stroke-width=".04"');
      for(let z=-d/2+.10;z<d/2-.04;z+=.10)l(x-.025,z,x+.025,z,'stroke="#efe6ce" stroke-width=".025"');
    }
    for(const z of [-d/2+.025,d/2-.025])l(-w/2+.04,z,w/2-.04,z,'stroke="#a7906d" stroke-width=".04"');
    for(const x of [-w/2+.025,w/2-.025])for(const z of [-d/2+.025,d/2-.025])e(x,z,.038,.038,'#eee7d5');
    label('CRIB',.13);
    add('<text x="0" y=".21" text-anchor="middle" font-size=".095" fill="#7b6b4d" stroke="none">inferred</text>');
  }else if(s==='bed'){
    r(-w/2,-d/2,w,d,palette.wood,.025);
    r(-w/2+.045,-d/2+.07,w-.09,d-.14,'#d5d6bd',.08);
    r(-w/2+.04,-d/2,w-.08,.085,palette.woodLine,.02);
    r(-w/2+.10,-d/2+.16,w-.235,.35,'#f4eddb',.065);
    l(-w/2+.05,-d*.12,w/2-.05,-d*.12);
  }else if(s==='sofa'){
    const blueSofa=item.id==='family-sofa';
    r(-w/2,-d/2,w,d,blueSofa?'#7a9b9f':'#c8c9ae',.10);r(-w*.41,-d*.24,w*.82,d*.65,blueSofa?'#9bb7b8':'#dfdfc6',.065);
    r(-w*.49,-d*.32,w*.10,d*.76,blueSofa?'#6b9094':'#b6ba99',.04);r(w*.39,-d*.32,w*.10,d*.76,blueSofa?'#6b9094':'#b6ba99',.04);
    for(const x of [-w/6,w/6])l(x,-d*.20,x,d*.36);
    if(blueSofa&&year===1987){
      r(-w/2,-d/2,w,d,'#8ca6cf',.085);
      for(const dx of [-.61,0,.61])r(dx-.30,-.27,.60,.64,'#a5bde4',.057);
      for(const dx of [-.69,.69])r(dx-.188,-.177,.376,.229,'#f2b3bf',.07);
    }
  }else if(s==='speaker'){
    r(-w/2,-d/2,w,d,'#bd8656');r(-w*.45,d*.34,w*.9,d*.134,'#373538',.006);
  }else if(s==='stereo'){
    r(-w/2,-d/2,w,d,'#885e49',.01);e(-.05,0,.15,.15,'#e8dfcc');e(-.05,0,.085,.085);
    l(.15,-.115,.174,.115,'stroke="#fff" stroke-width=".021"');
  }else if(s==='rack'){
    r(-w/2,-d/2,w,d,'#d09c5b');for(let i=-2;i<=2;i++)l(-w*.41,.044*i,w*.41,.044*i);
  }else if(s==='television'){
    r(-w/2,-d/2,w,d,palette.wood,.035);r(-w*.40,d*.22,w*.64,d*.21,'#70908a',.045);
    for(const x of [w*.31,w*.40])e(x,d*.31,.027,.027,palette.woodLine);
    label('TV',.14);
  }else if(s==='computer'){
    r(-w/2,-d/2,w,d,palette.cream,.018);
    if(item.id==='office-keyboard'){
      for(let x=-w*.43;x<w*.4;x+=.045)for(let y=-d*.25;y<d*.31;y+=.035)r(x,y,.033,.023,'#c9c5af',.002,'stroke-width=".004"');
    }else if(item.id==='office-computer'){
      r(-w*.34,-d*.39,w*.68,d*.62,'#e8dfc7',.03);r(-w*.27,-d*.33,w*.54,d*.21,'#5c7c65',.02);
    }else if(item.id==='office-printer'){
      r(-w*.32,-d*.45,w*.64,d*.65,'#faf8ed',.008);l(-w*.24,-d*.1,w*.22,-d*.1);
    }else{e(-w*.18,0,w*.12,w*.12,'#b8b49d');e(w*.18,0,w*.12,w*.12,'#b8b49d');}
  }else if(s==='books'){
    r(-w/2,-d/2,w,d,'#baa373',.008);r(-w*.40,-d*.39,w*.77,d*.77,'#e3d3a5',.008);
  }else if(s==='clothes'){
    r(-w*.46,-d*.40,w*.92,d*.80,'#f4f1df',.025);l(0,-d*.4,0,d*.4);
  }else if(item.id==='family-window-chair'){
    r(-w/2,-d/2,w,d,'#dc9575',.10);r(-.26,-.25,.52,.21,'#8fa7ae',.06);
  }else if(s==='chair'){
    r(-w*.43,-d*.30,w*.86,d*.76,fill,.055);
    if(!item.id.includes('stool'))r(-w/2,-d/2,w,d*.19,stroke,.025);
  }else if(s==='stove'){
    r(-w/2,-d/2,w,d,fill,.025);l(-w/2+.025,-d*.34,w/2-.025,-d*.34);
    for(const sx of [-1,1])for(const sz of [-1,1]){e(sx*w*.24,sz*d*.22,w*.11,w*.11,'none');e(sx*w*.24,sz*d*.22,w*.075,w*.075,'none','stroke-width=".008"');}
  }else if(['washer','dryer'].includes(s)){
    r(-w/2,-d/2,w,d,fill,.025);r(-w/2+.04,-d/2+.025,w-.08,.10,stroke,.01);
    if(s==='washer'){r(-w*.32,-d*.20,w*.64,d*.53,'#f7f3e7',.025);l(-w*.08,d*.28,w*.08,d*.28);}else label('DRY',.125);
  }else if(s==='wall-cabinet'){
    r(-w/2,-d/2,w,d,'none',.01,'stroke-dasharray=".06 .035" stroke-width=".017"');
  }else if(s==='shelf'){
    r(-w/2,-d/2,w,d,fill,.006);
    for(let x=-w/2+.07;x<w/2-.04;x+=.10)r(x,-d*.22,.05,d*.54,'#c2b398',.002,'stroke-width=".006"');
    l(-w/2+.02,d/2-.025,w/2-.02,d/2-.025);
  }else{
    r(-w/2,-d/2,w,d,fill,.018);
    l(-w/2+.025,d/2-.055,w/2-.025,d/2-.055);
    if(s==='fridge')label('FRIDGE',.105);
    else if(s==='dishwasher')label('DW',.14);
    else if(s==='oven')label('OVEN',.12);
    else if(s==='pantry')label('P',.14);
    else if(['cabinet','buffet'].includes(s)){for(let k=1;k<3;k++)l(-w/2+w*k/3,-d/2+.025,-w/2+w*k/3,d/2-.025);}
    else if(s==='desk'){r(w*.29,-d/2+.035,w*.17,d-.07,'none',.005,'stroke-width=".007"');}
    else if(item.id==='kitchen-microwave-counter'){
      r(-.39,-.257,.595,.425,'#534a43',.012);
      for(const x of [.29,.416])e(x,-.12,.051,.051,'#bb8d61');
    }
    else if(s==='counter'&&item.id==='kitchen-cookie-counter')e(0,0,.075,.075,'#eee4c9');
  }
  add('</g>');
}
for(const item of [...activeItems].sort((a,b)=>(['floor','rug'].includes(a.symbol)?-1:0)-(['floor','rug'].includes(b.symbol)?-1:0)||a.bottom-b.bottom))itemSymbol(item);

// True partition intervals leave actual walkable gaps. Door swings are not
// invented for this first-pass reconstruction.
for(const wall of floorPlan.walls){
  const dx=wall.b[0]-wall.a[0],dz=wall.b[1]-wall.a[1],len=Math.hypot(dx,dz),point=u=>[wall.a[0]+dx*u/len,wall.a[1]+dz*u/len];
  let cursor=0;
  for(const opening of [...wall.openings].sort((a,b)=>a.center-b.center)){
    const a=opening.center-opening.width/2,b=opening.center+opening.width/2;
    if(a<cursor-.0001||b>len+.0001)throw new Error(`Invalid door interval ${opening.id}`);
    if(a>cursor)line(point(cursor),point(a),palette.wall,(wall.thickness||floorPlan.wallThickness)*scale,'stroke-linecap="butt"');
    if(opening.kind==='paneled')line(point(a),point(b),'#937446',2.3);
    cursor=b;
  }
  if(cursor<len)line(point(cursor),point(len),palette.wall,(wall.thickness||floorPlan.wallThickness)*scale,'stroke-linecap="butt"');
}

const doors=h.exteriorOpenings;
const entrance=doors.frontDoor,entryZ=front-entrance.recess,entryHalf=entrance.width/2;
rect(h.frontDoorX-entryHalf,entryZ,h.frontDoorX+entryHalf,front+.012,'#dedcc9');
for(const side of [-1,1]){
  const px=h.frontDoorX+side*(entryHalf+entrance.jamb/2);
  line([px,entryZ],[px,front],palette.wall,entrance.jamb*scale);
}
line([h.frontDoorX-entryHalf,entryZ-.02],[h.frontDoorX+entryHalf,entryZ-.02],'#a3b3a3',1.4);
// Rear exits follow their actual outward normals, rather than assuming that
// the utility door is on the west driveway wall. The old west wall stays solid.
const rearDoorDiagrams=[];
function rearExteriorDoor(id,room,config,style){
  const {x,z,width,normal,axis,landingDepth,stepDepth}=config;
  if(!['x','z'].includes(axis)||![x,z,width,landingDepth,stepDepth,...normal].every(Number.isFinite))throw new Error(`Invalid exterior door configuration: ${id}`);
  const tangent=axis==='x'?[1,0]:[0,1];
  const point=(across,outward)=>[x+tangent[0]*across+normal[0]*outward,z+tangent[1]*across+normal[2]*outward];
  const area=(halfWidth,start,end)=>[point(-halfWidth,start),point(halfWidth,start),point(halfWidth,end),point(-halfWidth,end)];
  const opening=area(width/2,-t-.012,.012),landing=area((width+.20)/2,0,landingDepth),step=area((width+.20)/2,landingDepth,landingDepth+stepDepth);
  add(`<g data-exterior-door="${id}"><title>${room} exterior exit: ${style}</title>`);
  polygon(opening,palette.floor);
  polygon(landing,'#e1e1d7','#b8beb3',1);
  polygon(step,'#ece9df','#b8beb3',1);
  line(point(-width/2,0),point(width/2,0),'#a3b3a3',1.4);
  // Narrow door inserts identify glazing or screening without inventing hinges
  // or a swing arc. Clear floor remains visible around each insert in the gap.
  const innerWidth=width-.16;
  polygon(area(innerWidth/2,-t*.76,-t*.24),style==='screen door'?'#d8ded4':'#d4e7e9',style==='screen door'?'#7c8b7c':palette.blueLine,.7);
  const sections=style==='screen door'?9:3;
  for(let i=1;i<sections;i++)line(point(-innerWidth/2+innerWidth*i/sections,-t*.76),point(-innerWidth/2+innerWidth*i/sections,-t*.24),style==='screen door'?'#a2afa0':'#faf8f1',style==='screen door'?.45:1.1);
  add('</g>');
  rearDoorDiagrams.push({id,room,style,x,z,width,normal:[...normal],axis,landingDepth,stepDepth,opening,landing,step});
}
rearExteriorDoor('kitchen-exterior-entry','Kitchen',doors.kitchenDoor,'multi-light glazed door');
rearExteriorDoor('utility-exterior-entry','Utility',doors.utilityDoor,'screen door');

function windowHorizontal(x,z,w,direction=1,divisions=2){
  const z1=z+t*direction;rect(x-w/2,Math.min(z,z1)-.003,x+w/2,Math.max(z,z1)+.003,'#e6f1f0');
  for(const q of [.28,.72])line([x-w/2,z+t*direction*q],[x+w/2,z+t*direction*q],palette.blueLine,1.4);
  for(let i=0;i<=divisions;i++)line([x-w/2+w*i/divisions,z],[x-w/2+w*i/divisions,z1],palette.blueLine,1.1);
}
function windowVertical(x,z,w,direction=1,panels=2){
  const x1=x+t*direction;rect(Math.min(x,x1)-.003,z-w/2,Math.max(x,x1)+.003,z+w/2,'#e6f1f0');
  for(const q of [.28,.72])line([x+t*direction*q,z-w/2],[x+t*direction*q,z+w/2],palette.blueLine,1.4);
  for(let i=0;i<=panels;i++){const at=z-w/2+w*i/panels;line([x,at],[x1,at],palette.blueLine,1.1);}
}
windowHorizontal(doors.familyWindow.x,rear,doors.familyWindow.width,1,3);
windowHorizontal(doors.hallWindow.x,rear,doors.hallWindow.width,1,1);
const span=right-left;
for(const window of Object.values(doors.frontWindows))windowHorizontal(left+span*window.centerFraction,front,window.width??span*window.widthFraction,-1,window.columns);
windowHorizontal(doors.utilityWindow.x,wz,doors.utilityWindow.width,1,2);
for(const x of doors.masterRearWindows.centers)windowHorizontal(x,ez,doors.masterRearWindows.width,1,2);
for(const opening of doors.eastWindows)windowVertical(right,opening.z,opening.width,-1,opening.panels);
const ac=h.eastCondenser,acX=right+ac.offset;
rect(acX-ac.width/2,ac.z-ac.depth/2,acX+ac.width/2,ac.z+ac.depth/2,'#c8c6b8','#777768',1);
text('AC',X(acX),Y(ac.z)+4,11);
for(const opening of doors.westWindows)windowVertical(left,opening.z,opening.width,1,opening.panels);
for(const x of h.porchPostXs||[left+.08,left+span*.22,left+span*.43,h.frontDoorX-.88,h.frontDoorX+.88,right-.08])add(`<circle cx="${n(X(x))}" cy="${n(Y(-.28))}" r="4.4" fill="${palette.wall}"/>`);

// Room labels sit in clear zones and have a light halo. Dimensions are kept in
// the generated inventory, rather than covering the furnishing symbols.
const labelPositions={
  dining:[-4.42,-4.1],living:[-1.45,-5.52],kitchen:[-5.30,-8.38],utility:[-5.59,-12.91],
  family:[floorPlan.kitchenFamilyLayout.centerX,-9.70],entry:[1.42,-5.16],hall:[2.95,-6.65],child:[4.53,-3.85],
  office:[6.53,-7.08],ensuite:[6.35,-10.48],'hall-bath':[3.17,-12.45],master:[5.76,-13.266],
};
const roomLabels={entry:['Entrance','hall'],hall:['Private','hall'],ensuite:['Master bath'],'master-closet':['Master','closet']};
for(const room of floorPlan.rooms){
  const [x,z]=labelPositions[room.id]||room.label,lines=roomLabels[room.id]||[room.name],size=room.kind==='closet'||room.id==='hall'?12.5:room.id==='hall-bath'?14:16;
  const px=X(x),py=Y(z),rotation=room.id==='hall'?`transform="rotate(-90 ${n(px)} ${n(py)})"`:'';
  add(`<g ${rotation}>`);
  lines.forEach((s,i)=>{
    const y=py+(i-(lines.length-1)/2)*19;
    text(s,px,y,size,palette.paper,'middle','font-weight="600" stroke="#faf8f1" stroke-width="4" stroke-linejoin="round"');
    text(s,px,y,size,palette.ink,'middle','font-weight="600"');
  });
  add('</g>');
}
text('Rear courtyard',X(-.8),Y(-12.85),16,palette.muted);
text('Large family-room window',X(-.8),Y(-12.50),11.5,palette.muted);
const kitchenLabelX=doors.kitchenDoor.x+doors.kitchenDoor.landingDepth+doors.kitchenDoor.stepDepth+.16;
text('KITCHEN EXIT',X(kitchenLabelX),Y(doors.kitchenDoor.z)-3,10.5,palette.muted,'start','letter-spacing="1"');
text('Glazed door',X(kitchenLabelX),Y(doors.kitchenDoor.z)+12,9.5,palette.muted,'start');
const utilityLabelZ=doors.utilityDoor.z-doors.utilityDoor.landingDepth-doors.utilityDoor.stepDepth-.25;
text('UTILITY EXIT',X(doors.utilityDoor.x),Y(utilityLabelZ)-3,10.5,palette.muted,'middle','letter-spacing="1"');
text('Screen door',X(doors.utilityDoor.x),Y(utilityLabelZ)+12,9.5,palette.muted);
text('COVERED FRONT PORCH',X(-1.9),Y(-.72),12,palette.muted,'middle','letter-spacing="1.5"');
text('Front entrance',X(h.frontDoorX),Y(-.72),11,palette.muted);
text('FRONT YARD / McKNIGHT STREET',725,1382,12,palette.muted,'middle','letter-spacing="1.7"');
add('<path d="M70 1411H1380" stroke="#ccd1c5"/>');

const legend=[['Plumbing fixtures',palette.blue,palette.blueLine],['Appliances / counters',palette.cream,palette.creamLine],['Furniture / storage',palette.wood,palette.woodLine]];
legend.forEach(([s,c,stroke],i)=>{const x=70+i*325;add(`<rect x="${x}" y="1440" width="23" height="19" rx="3" fill="${c}" stroke="${stroke}"/>`);text(s,x+34,1455,15,palette.muted,'start');});
text('Dashed footprints indicate upper cabinets.',1380,1455,12,palette.muted,'end');
text('Wall gaps are the model’s actual openings. Symbols show the placed furniture footprints.',70,1496,14,palette.muted,'start');
text(year===1981?'1981 nursery follows the new photos; exact sizes, bassinet placement and hidden construction are estimated.':'Family photos refine the bedrooms, TV-room furnishings and kitchen finishes; some dimensions remain estimates.',70,1520,14,palette.muted,'start');
text('Separate kitchen and utility exits follow the photograph; the family-room window remains. Door swing directions are not assumed.',70,1544,14,palette.muted,'start');
add(`<path d="M71 1583v10m0-5h${2*scale}m0-5v10" stroke="${palette.ink}" stroke-width="1.8" fill="none"/>`);
text('2 m / 6.6 ft',71+scale,1576,12,palette.muted);
text(`${activeItems.length} active ${year} assemblies · same coordinates as the 3D scene`,1380,1580,12,palette.muted,'end');
text('Source: family layout and photographs + approved room geometry. Reconstruction study, not an architectural survey.',1380,1607,11,palette.muted,'end');

const sourceFiles=['site.js','floorplan.js','furnishing-kit.js','furnishings.js','living-room.js','living-corner-pieces.js','dining-room-shell.js','living-workshop.js','living-furniture.js','living-dresser.js','living-keepsakes.js','entrance-desk.js','hall-porcelain.js','childhood-displays.js','childhood-games.js','childhood-shelves.js','childhood-alphie.js','childhood-plush.js','mothers-office.js','office-enamel.js','office-workspace.js','parents-bedroom.js','bedroom-mirror.js','parents-bathroom.js','bathroom-fixtures.js','kitchen-utility.js','kitchen-photo-details.js','kitchen-snacks.js','tables-storage.js','formal-dining-set.js','remembered-interior.js','childhood-bedroom.js','child-goldfish.js','breakfast-layout.js','breakfast-tables.js','bedroom-folk-textile.js','bedroom-racing-set.js','childhood-crib.js','childhood-changing-table.js','baby-photo-props.js','baby-playroom-toys.js','family-room-crib.js','childhood-keepsakes.js','childhood-wardrobe.js','family-shelf.js','closet-toy-shelf.js','closet-toy-assets.js','closet-toy-catalog.js','bedroom-photo-assets.js','tv-room-layout.js','tv-room-furniture.js','tv-room-stereo.js','tv-room-corner.js','tv-room-shell.js','tv-room-photo-assets.js','front-room-curtains.js'];
sourceFiles.push('kitchen-peninsula.js','kitchen-video-props.js','breakfast-layout.js','breakfast-buffet.js','breakfast-tables.js','living-corner-pieces.js');
const sourceHashes={};for(const file of sourceFiles)sourceHashes[file]=createHash('sha256').update(await fs.readFile(path.join(root,'dist/js',file))).digest('hex');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description"><title id="title">5706 McKnight furnished interior plan, ${year}</title><desc id="description">Scaled ${year} plan showing only this era's active furnishings: ${year===1981?'an inferred bedroom crib and the photographed natural wooden family-room crib':'the photographed yellow child bed'}, seating, television, office equipment, bathroom fixtures, kitchen appliances, utility equipment, tables and storage. Furniture footprints and door gaps match the 3D model. Separate exits connect the kitchen east to the courtyard and the utility north to the backyard; the former west utility opening is closed. The family-room opening remains a large window. Backyard is up and front porch down. Exact fixture choices and finishes are provisional.</desc><metadata>${esc(JSON.stringify({source:'IMG_9940.jpeg',year,floorPlanVersion:floorPlan.version,rearExteriorDoors:rearDoorDiagrams,scalePixelsPerMeter:scale,assemblies:activeItems.length,activeItemIds:activeItems.map(item=>item.id),sourceHashes}))}</metadata><g font-family="DejaVu Sans,Arial,Helvetica,sans-serif">${out.join('\n')}</g></svg>`;
await fs.mkdir(path.join(root,'dist/previews'),{recursive:true});
await fs.writeFile(path.join(root,`dist/previews/${basename}.svg`),svg);

const roomById=Object.fromEntries(floorPlan.rooms.map(r=>[r.id,r.name]));
const order=new Map(floorPlan.rooms.map((r,i)=>[r.id,i]));
const ordered=[...activeItems].sort((a,b)=>order.get(a.roomId)-order.get(b.roomId)||a.id.localeCompare(b.id));
const m=v=>v.toFixed(2),quote=s=>String(s).replaceAll('|','/');
const roomSummaryRows=floorPlan.rooms.filter(r=>activeItems.some(i=>i.roomId===r.id)).map(r=>`| ${r.name} | ${furnishings.getRoomSummary(r.id)||(r.id==='family'?'Bookcase at the east side of the family room.':'Furnishings from the drawing.')} | ${activeItems.filter(i=>i.roomId===r.id).length} |`).join('\n');
const inventory=ordered.map(i=>`| ${quote(roomById[i.roomId])} | ${quote(i.name)} | ${m(i.width)} × ${m(i.depth)} × ${m(i.height)} | ${m(i.x)}, ${m(i.z)} | ${Math.round(i.yaw*180/Math.PI)}° | ${i.bottom>0?m(i.bottom)+' m': 'Floor'} |`).join('\n');
const notes=[...(furnishings.notes||[]).map(note=>`- ${note}`),...ordered.filter(i=>i.notes).map(i=>`- **${i.name}:** ${i.notes}`)].join('\n');
const doc=`# 5706 McKnight: remembered interior furnishings, 1987

This pass fills the approved room layout using Jared’s drawing, \`IMG_9940.jpeg\`, and refines the child’s bedroom, closet clothes, hall bath, television room and kitchen counters using the supplied family photographs. The exterior footprint and large family-room window are retained. The living/dining divider now aligns with the kitchen/family divider, following Jared’s clarification. IMG_0032 and Jared’s clarification establish separate kitchen and utility rear exits: the kitchen opens east into the courtyard and the utility opens north from the projecting west wing. The former inferred utility opening on the driveway side is closed; exact door coordinates and widths remain reconstruction estimates. Family vehicles retain their starting locations and driving controls, with the yellow Duster in 1981 and tan Mustang in 1987. The master bedroom gains a southwest entrance bay, and the bath expands south and west into the former upper closet and empty hall junction. The relocated closet occupies the western hall pocket.

The default 1987 view contains **${activeItems.length} active furnishing assemblies**, including **${activeItems.filter(item=>item.collide).length} solid furniture or fixture obstacles** and ${activeItems.filter(item=>!item.collide).length} nonblocking floor finishes and tabletop details. Each major assembly can contain many small parts: for example, a vanity includes its basin, faucet and mirror, and the preparation counter includes a toaster and blender. The separate 1981 view substitutes an inferred crib and hides later bed-supported keepsakes, child-sized outfits and comics; see \`docs/ERAS.md\`.

## What the drawing establishes

The drawing establishes the broad arrangements: the west kitchen work area, the refrigerator/oven/pantry bank on the kitchen’s east side, the kitchen buffet and two small tables, utility equipment and sewing area, west-side oval mahogany dining table, living room dresser and coffee table, the child’s table/drawers/shelf, and the office desk and shelving. These relationships guide the furnishing placement within the already approved room shapes.

The drawing does not provide furniture measurements, reliable cabinet dimensions, bathroom fixture positions, detailed appliance models, or exact materials. Those details remain interpretations. The photographs establish more specific shapes, colors and arrangements in the child’s room, television room, white tiled bathtub surround and navy kitchen counters. Furniture and fixtures use authored meshes. The airplane needlepoint, childhood drawings and fish-pillow fabric use isolated crops of the actual photographed artwork, with no family members included.

## Covered rooms

| Room | Included in this pass | Assemblies |
|---|---|---:|
${roomSummaryRows}

The furnished model includes the master and child beds, family-room couch and three armchairs, matching McIntosh speakers, Yamaha turntable, small remote table, magazine rack, television on an open stand, empty rectangular center table, hexagonal lamp table, compact telephone table, living corner chair, office computer and printer, keyboard, corded telephone and comics. In the later 1987 view, the original 1981 sofa stands on the living room's north wall facing south, and the second McIntosh speaker stands to the right of the television. Closet doors open with Space or the touch Interact button. The child closet starts open, and its outfit rail retains its separate Next outfit control. The TV and computer use the same Space or Interact power controls. The TV starts on and loops through all ${tvPhotoSlides.length} unique supplied pictures at five seconds each. Space pauses the sequence by switching the TV off and resumes it when switched back on. The computer starts off. Power turns the CRT blue-violet. Both displays are silent. Backyard objects are documented separately in \`docs/BACKYARD_MEMORIES.md\`.

## Bedroom photographs

Jared’s stated north-facing position establishes a south-side headboard. The child’s bed now has a yellow mattress cover, a dark skirt, white pillow, dark bolster with yellow ties, and a folded geometric quilt. Behind it are shelves with a cabin boat, a low red-white boat with a tall prow, a handled brown case, a gray long-eared animal figure, a blue globe with suspended cradles, books, a pale owl and a low radio. These shelf models follow the clearer 1987 photograph, IMG_0055. The painting above them uses a dedicated reference-guided recreation of the specific visible scene, with conservative reconstruction of its small obscured areas; see \`docs/BEDROOM_PAINTING_1987.md\`. Two distinct soldier lamps have pleated yellow shades. The large striped tiger, red-haired rag doll, yellow floppy cloth animal and small brown plush follow the visible toys. A 0.36 m high wooden table rests on four stacks of open-front plastic bins, with red at the bottom, yellow in the middle and blue on top, following Jared’s clarification and IMG_0036. The short bin sizes are inferred to fit the established low tabletop and preserve the racing set and comic height. A dark wooden rocking chair with red upholstery, brown carpet, and red curtains with dark ties and white louvers complete this pass.

The 1987 closet conveyor displays three outfits at a time. It starts with the mirrored RESER ringer, the hand-painted T-shirt and white taekwondo uniform. Advance the rail to bring the striped bicycle polo and patterned glider sweater into view. Three hinged portrait frames in blue, red and red sit on the red shelf beside the DM Reser glass ball. Only the visible part of the rightmost portrait survives in the reference crop. The v10 shirt refinement uses smaller custom rounded heavy RESER letters and the bicycle photograph's broad rust-red, cream, muted dark, and cream horizontal repeat. The red-framed airplane picture contains original image pixels from the unobstructed upper portion of the needlepoint photograph. The hidden lower-right part of the full panel is not reconstructed. Full-frame copies of the reference photographs are included separately in the television slideshow. See \`docs/CHILD_BEDROOM.md\`, \`docs/CHILD_KEEPSAKES.md\` and \`docs/CHILD_CLOTHES_AND_BATH.md\` for the individual decisions and uncertainties.

The soldier lamps are uniformly reduced to 82% of their earlier size. In 1987 the blue soldier stands beside the two dolls on the north desk and the yellow drummer stands above the bed. In 1981, the blue soldier lamp rests on the pale cabinet beside the changing dresser, as shown in IMG_0043; the yellow drummer lamp uses the northern drawer chest, an estimated position, and now faces south into the room. Stuffed animals face west into the room from the wall side of the bed or carpet beside it. The former provisional green TV-room armchairs are now striped, exposed-wood chairs based on the family photographs. Their updated positions preserve the kitchen and hall routes.

The Time Machine comic lies on the child's low wooden desk table. Six comics occupy a low shelf in the child closet, with Off on a Comet as the visible top cover. Their Classics Illustrated cover scans are edge-cropped and reduced to 384 pixels wide, preserving aspect ratio and avoiding white scan borders. The shelf is a practical placement assumption. The exact printing Jared owned is not established. See \`docs/COMIC_COVERS.md\` for sources and image processing.

In 1981, a dark wooden changing dresser faces east from the bedroom’s west wall, replacing the later red shelf unit. A pale draped cloth, contoured white changing pad, white powder tub with a pink lid, and larger hanging rainbow and figure pieces follow IMG_0043. The adjacent pale cabinet supports the blue soldier lamp. The hooded white woven carrier, colorful patchwork lining, lace rim and pale yellow cloth follow IMG_0042 and are placed near the crib. The cream wheeled walker from IMG_0044, with its red seat, open wraparound tray and folding frame, is parked beside the TV. These objects and their collisions appear only in 1981; exact dimensions and concealed construction are estimates. See \`docs/CHILD_CHANGING_TABLE.md\` and \`docs/BABY_PHOTO_PROPS.md\`.

The bedroom walls are white in both years. Home video tends to exaggerate red, orange and dark shadows. Use neutral whites and normal daylight for future additions. The side window center is estimated 42 cm farther north to leave space for the board between the window and headboard. The room dimensions are unchanged.

In 1987 the north desk replaces the earlier drawer chest. The bird rests on a box to the left of two shell groups, Pinocchio, a Kachina and the blue soldier lamp. The painting above the duck and Pinocchio has been removed. The airplane needlepoint now hangs directly above the duck, slightly toward Pinocchio. The east bulletin board retains its photographed surface. A small table beside the southern window holds a large clear bowl with two large goldfish in both childhood years. The closet holds three game boxes, painted soldiers and a traced standee using the visible SMU photograph from IMG_0164. The west shelves hold the family portraits, wood dinosaur, handmade barn, beaded moccasins, two purple birds, Alphie, the rabbit and an airplane. The three printed surfaces on Alphie come from IMG_0256. Two stuffed animals sit on the carpet against the desk by the closet opening, following IMG_0170. Dimensions and obscured details are estimates.

## Front living room

The first left from the entrance hall leads into the living room. Jared confirmed the order visible in IMG_0177 through IMG_0181. The three-foot chest stands against the short hall wall, with a wooden man in a hat holding a cane, two upright books and a shaded lamp. The green chair turns out of the corner. Two open tiers support the silver serving tray at the window. The mirrored dresser stands farther west. The dining table and its six chairs remain at the western end. The partial dividing wall now continues from the kitchen/family boundary, separating a 4.54 m wide living room from a 3.66 m wide dining room. Its 1.65 m length is provisional until the new wall photograph arrives.

IMG_0183 supplies the dresser silhouette, drawer and door profiles, burl and stone. Only small material samples from the furniture are used. The framed mirror retains its glass appearance without a live reflection render pass. The horse, carriage, couple and son from IMG_0184 stand on the marble beside a decanter, goblet and bowl. Jared confirmed that the bird in IMG_0185 sits on its own round cabinet from IMG_0186. Its position just west of the dresser is an estimate. Both years use the same arrangement. The surfaces use daylight colors, with white walls, to compensate for the red cast of the tape.

## Dining room

Reddish tan paint and a long white chair rail cover the dining-facing wall surfaces, with the north doorway leading to the kitchen. The chair rail is centered three feet above the floor. The paint follows the supplied photograph; the short dividing-wall length remains estimated. The living face remains neutral. All window and doorway apertures stay clear. The Lincoln desk now occupies the northwest corner of the living room against the living face of the divider. The separate little rounded wood table and decanter stand directly opposite it in the northeast corner of the dining room, near the kitchen doorway. Both pieces appear in both years. The table follows the curved cabinet form in IMG_0186(2). The Lincoln desk follows Jared’s corrected IMG_0270 and IMG_0271 photographs: a tall reddish brown secretary with a projecting cornice, shallow upper drawer and keyhole, recessed fall-front panel and hanging tassel, writing ledge, lower drawer with two round knobs, and shaped legs. Exact dimensions and concealed construction remain estimates. The separate decanter’s cut-glass shape is interpreted from its reference.

## Entrance hall

The desk stands on the east wall opposite the living room opening, as Jared confirmed. The little stool fits under its curved apron. The mirror is centered between two partridge paintings. The kneeling centaur and crystal incense bowl sit on the polished top. The arrangement is shared between both years. The measurements, stone pattern, materials and small decorative details are estimated from IMG_0171 through IMG_0176.

## Television-room photographs

Looking east in IMG_0105, the cabinet stands left of the striped chair. Its flat veneer doors meet beneath two high round brass knobs. A thick ledge supports a matching run of slim books, two pale spines and a row of taller hardbacks. The later video in IMG_0118 reveals two bays with four rows of books, LPs, display plates and small ornaments above the cupboard. The Yamaha YP-211 follows IMG_0140 and now sits in the center of the main oak cupboard's lower book row. Several books have been removed from the middle, leaving books on both sides of the player. Its body rests fully within the flush ledge and clears the shelf above. The adjacent LP bay shares the same cabinet front. The plain receiver, titles, ornament designs and shelf sizes are estimates. The seat and back share broad taupe bands separated by ivory bands and narrow russet pinstripes. The rug has a fringed cream field with angular red-brown lines, groups of dark tapered shapes and small crosses. The pattern continues across the hidden portion by repeating the visible motifs.

The parents’ room uses the same arrangement in both years because the film does not establish a change. IMG_0122 through IMG_0125 show the east dresser, framed arched mirror, cut crystal, cosmetics, hamper and the painted Russian box. The miniature on its lid is taken from the picture area of IMG_0124. IMG_0126, IMG_0127, IMG_0130 and IMG_0131 locate the curved headboard, pale blue and peach bedding, nightstands, shaded lamps, books and needlepoint armchair. The plant at the bed’s right and dresser’s left is interpreted as one tall tree. The south chest in IMG_0132 is 4½ feet tall. Other dimensions, the botanical species, the embroidery and the subjects of the framed prints are estimates. The original closet recess remains accessible through its new six-panel door.

The family/television room follows the supplied room photographs, including the clearer rug and cabinet in \`IMG_0027.jpeg\` and the sofa-side corner in \`IMG_0040.jpeg\` and \`IMG_0041.jpeg\`. In 1981 the south-wall sofa uses dusty blue upholstery with narrow vertical ribs, separate piped cushions and a long fabric skirt. The 1981 striped chairs stay on the north and east walls. In 1987 the east chair remains and an apricot chair with a blue cushion sits near the north window, between the McIntosh loudspeaker and the TV. IMG_0093 shows the original speaker. IMG_0115 and IMG_0120 locate it relative to the chair and the courtyard shelf. The shelf’s pots, its position on the kitchen wing and the dark pot on the speaker are interpretations. IMG_0119 shows the curved TV on a low stand with a plant.

In 1987 the replacement sofa has three loose powder blue back cushions, a split skirt and pink pillows. As you face it, a small table with two remotes and an open magazine rack stand to the left, following IMG_0116 and IMG_0117. IMG_0121 shows the short serving ledge on brackets with the breakfast table beyond. In 1987 the green padded chair sits between a six-sided dark wood lamp table and a smaller telephone table along the west wall, to the viewer's right when facing the sofa. Its afghan repeats the photographs' cream, pink, rust and sage chevrons. A brass urn lamp, small tabletop objects, a cream corded telephone, white glass reading lamp and stemmed glass reproduce the visible corner details. In 1981 the green chair, afghan, phone table and every object supported by that phone table are absent. The separate hexagonal table and large brass urn lamp stay in both years. A distinct light natural wood crib, blue bedding, low casters and pale star/cloud mobile follow IMG_0049 in the vacated 1981 corner. Its footprint is 0.70 m across the room by 1.30 m along the wall. Exact sizes and hidden construction remain estimates. See \`docs/TV_ROOM_CORNER.md\` and \`docs/FAMILY_ROOM_CRIB.md\`.

The blue sofa remains 2.08 × 0.86 m and the honey-colored snack table remains 0.70 × 0.55 m. Jared's proportion correction moves the shared kitchen-family wall 0.65 m west, enlarging the family room from 3.89 to 4.54 m wide. The west seating, sofa, snack table and drawings move together; the rug recenters without resizing. The revised layout leaves an unobstructed 2.75 × 1.79 m inset floor rectangle in 1987. With the photographed crib and rocking horse present in 1981, a 2.71 × 2.13 m clear rectangle sits just south of the rocking horse. The small TV-room tables and magazine rack allow walking through them. Both the actual 0.44 m player diameter and a 0.70 m clearance probe pass between the hall and kitchen in both years, and the blue counter and ceramic jar remain visible from the room center. Interior partition positions are still reconstruction estimates. See \`docs/ROOM_SCALE_REVIEW.md\` and \`docs/KITCHEN_FAMILY_PROPORTIONS.md\` for the floor-area transfer and circulation audit.

The 1981 walker sits between the television and record console, with clearance for its wraparound tray and the flush cabinet front. The fish pillow carries the actual visible cream-and-gold fish fabric cropped from \`IMG_9946.jpeg\` and follows the original sofa into the living room in 1987. The three childhood drawings use individual original-pixel crops from \`IMG_9961.jpeg\` and hang as unframed paper sheets on the warm, vertically grooved wood wall. Their image proportions and left-to-right order are preserved. These drawings appear only in 1987, following Jared’s correction that they were drawn after infancy. Full-frame copies of the supplied photographs are included separately in the television-only slideshow.

The photographs establish the furniture finishes and shapes, but they do not establish a measured arrangement. Furniture sizes, the precise chair/table positions, sheet sizes and the continuation of wood paneling around unseen walls are interpretations within the existing room. See \`docs/TV_ROOM_FURNITURE.md\`, \`docs/TV_ROOM_FINISHES.md\` and \`docs/TV_ROOM_TEXTURES.md\` for the construction and image evidence.

## Mother’s office

The low case stands to the left of the taller two-bay bookcase on the north wall. The third shelf down in its left bay holds the bowl. The twelve scallops, plum branches and pink blossoms follow the close-up. The Chinese incense burner has a single gilded dragon around the body, a pierced bronze lid and three feet. The small vessel visible on the low shelf is interpreted as this burner. Space or Interact turns the burner to show the other side.

The two connected worktops occupy the southwest corner. The computer case faces diagonally toward the wooden fan-back chair. The west side has a low cream CRT, keyboard, yellow pencil and Toshiba printer with perforated paper. Seven notes hang on the corkboard. The south return has the telephone, two stacks of papers, a lamp, books, a bust, a calculator and a blue tumbler. The wall cabinet carries an angled envelope and has a row of framed miniatures above its doors.

The arrangement in both years follows the home video. Dimensions and compass alignment are inferred. The printed portraits, notes, spine decoration and disk prompt are illustrative. The Toshiba badge is readable, while the exact models of the equipment are unclear.

## Bathroom interpretation

The parents’ bathroom has a south-wall mirror above two rows of light blue square tiles and a rounded tile cap. The paler countertop uses the same estimated 108 mm tile on the diagonal. A plant and the yellow floral picture occupy the left end as you face the mirror. Only the surface of the picture and its painted frame is sampled from IMG_0133. IMG_0134 and IMG_0136 guide the pink jar, brushes, wall fittings and recessed sink. The towel on the opposite wall is inferred from its reflection.

The round wicker stool in IMG_0135 and IMG_0137 slides forward from the open space beneath the basin. Press Space or use Interact nearby to slide it back. The shower in the northwest and toilet beside it are estimates that leave the south counter and the bedroom doorway clear. Both years share the same layout.

The hall bathroom retains its north tub and shower, toilet and vanity. Its entrance moves to the south wall to join the compact private hall. The master bath now reaches south to the office’s north wall, with a western annex in the former hall junction. Its blue vanity, mirror and movable wicker stool shift 1.30 m south together. The north shower, toilet, towel and exterior window retain their positions. Tile floors cover both parts of the enlarged bath.

The hall tub now has white square tiles with narrow gray grout and a centered rounded ceramic soap holder, following the bath photograph. The holder has a recessed dish, rounded upper lip, side returns and ridged tray. Tile size, holder dimensions and the other porcelain, chrome and wood finishes remain estimates. Basin recesses, toilet bowls, tub interiors, drains, taps and shower fittings are modeled as visible geometry so the spaces can be reviewed from both a cutaway and normal walking height.

## Kitchen and utility interpretation

The sink stays under the west window. In IMG_0109 a broad smoked-glass microwave with what appears to be Quasar lettering sits to the left of the sink. The silver trim, coral key, two tall canisters of pasta, shorter jar, small auxiliary tap and white aerator follow that picture. The stove and hood turn onto the adjoining south wall to free the corner. This arrangement and the exact appliance model are estimates. The dishwasher sits on the right. The eastern bank retains the oven, refrigerator, pantry and tan cookie crock from IMG_0035.

IMG_0102 suggests smooth pale blue laminate and a matching backsplash in 1981. The 1987 worktops and backsplash follow the navy squares and pale grout in IMG_0109 and IMG_9960. The light rounded counter edge follows the closer sink photo. The photographs show different stretches of counter, so the extent and timing of the finish change are estimates. Both versions have golden oak slab fronts, black bow pulls, exposed H hinges and amber light switches.

The breakfast table in IMG_0102 has a polished reddish surface, blue placemats, a round tray and a small bouquet in a brass-colored vase. Open wood shutters frame the breakfast window. This table is separate from the formal oval suite.

The buffet holds a cream Pepperidge Farm Goldfish bag, an older red-and-yellow Barnum’s Animals wagon carton with a carry cord, and a yellow Nilla Wafers box with diagonal cream title band. A 22 cm plate holds seven fish-shaped crackers, three animal crackers and four round wafers. Goldfish lettering follows \`IMG_9955.jpeg\`; Nilla graphics follow an advertisement attributed to 1983; the animal-cracker carton uses older archive artwork with its household brand explicitly inferred. Shared period reconstructions serve both years because exact 1981 and 1987 editions are unverified. These nonblocking tabletop details rest on the existing buffet tile surface. See \`docs/KITCHEN_SNACKS.md\` for sources and limits.

The backyard photo supplies a small handled water cup, whose silver finish Jared confirmed, and a rounded red food dish on a light base. They sit on the kids table in the kitchen with a small spoon. The latest correction moves the child’s breakfast table and its seating one foot (0.3048 m) east from their previous positions, preserving clearance beside the utility doorway. Their dishes retain their support-relative offsets at the table's 0.52 m height above the floor and appear in both years. Their sizes, the food dish lid and precise positions remain interpretations. See \`docs/BACKYARD_PHOTO_DETAILS.md\` for the photo evidence and measured model bounds.

Jared identifies the photograph’s white multi-light door as the **kitchen exit** and the separate screened door as the **utility exit**. Within the fixed room footprint, the kitchen door is placed in the east-facing courtyard return at X = ${m(doors.kitchenDoor.x)}, Z = ${m(doors.kitchenDoor.z)}, with width ${m(doors.kitchenDoor.width)} m. The utility door is placed in the west wing’s north wall at X = ${m(doors.utilityDoor.x)}, Z = ${m(doors.utilityDoor.z)}, with width ${m(doors.utilityDoor.width)} m. Room identities and the distinct doors are confirmed; these positions, widths, landings and step depths are estimates. The family room retains its large courtyard-facing window.

In both 1981 and 1987, Jared's corrected utility arrangement places the cream Maytag washer and dryer along the west wall facing east, beneath an open cream storage cabinet. Their raised black controls and silver trim follow IMG_0219 and IMG_0220; the open cabinet follows IMG_0221. A dark brown sewing cabinet and brown modeled machine occupy the northeast corner, with a white wire shelf and football above as Jared explicitly requested. IMG_0224 and IMG_0225 guide the cabinet, while IMG_0226 and IMG_0227 guide the shelving. A cream insulated cylindrical water heater occupies the southeast corner, with two retaining bands, a metal flue and service pipes based on IMG_0222 and IMG_0223. Exact dimensions, shades and obscured machine details are reconstructions. The recently shifted internal utility doorway at X = −5.82 and the separate north yard exit are preserved. The existing Big City Four poster remains on the south partition, separate from the west-wall laundry cabinet. See \`docs/UTILITY_ROOM.md\` for the photo mapping and placement decisions.

## Tables and storage interpretation

The oval polished-mahogany dining table has six matching carved splat-back chairs with dark upholstered seats, based on the supplied IMG_0050.jpeg dining-room photograph and the approved furniture visualization. The complete dining suite moves together to center on the corrected dining-room width, preserving its furniture sizes and chair spacing. The kitchen breakfast table has two chairs, and the smaller kids table has a stool. The living room retains its low coffee table opposite the green chair. The child’s room has the photographed low wooden table and rocking chair, drawer chest and shelf. The office has an L-shaped desk, wooden fan-back chair and two north-wall bookcases. The family room has the photographed oak book cabinet along its east side. The two front rooms have the patterned curtains, cream sheers and dark poles from \`IMG_0026.jpeg\`, around its existing street-facing windows.

The dining style and color are photo-guided; its exact furniture dimensions and any hidden construction remain estimated. Cabinet fronts and other furniture details not established by photographs remain assumptions. Office book spines use decorative markings because titles are unclear. The office desk is built from two touching rectangular segments so the empty working space inside the L remains open for walking.

## Coordinates and dimensions

All dimensions use metres and the existing model scale. Positive X points right/east in the plan, positive Z toward the front porch/south, and positive Y upward. The finished interior floor is at Y = ${m(floorPlan.floorY)} m. A placement is an item’s center in the plan. Footprint width and depth refer to the item’s local axes before its listed rotation. Rotation is about Y using the Three.js convention.

Heights describe each complete assembly and may include faucets, mirrors, shower fittings, or appliances sitting on a counter. They are not always the height of the base cabinet or primary fixture. “Floor” means the assembly starts on the modeled interior floor; elevated items list their bottom height above that floor.

| Room | Assembly | Width × depth × height, m | Center X, Z, m | Rotation | Bottom above floor |
|---|---|---:|---:|---:|---:|
${inventory}

## Placement notes recorded in the model

${notes||'Item positions and finishes are provisional and use the shared room geometry.'}

## Diagram and regeneration

\`dist/previews/furnished-plan.svg\` uses the actual room polygons, partition intervals, exterior opening configuration and furnishing metadata. It preserves true door gaps and the family window, with the east-facing kitchen exit and north-facing utility exit drawn directly from their configured coordinates, axes and outward normals. Both rear doors have their correctly oriented landings and lower steps, labeled glazing/screen symbols and no invented swing arc. The former driveway-side utility opening is solid wall. Blue symbols identify plumbing fixtures, cream symbols appliances and counters, and wood-colored symbols tables and storage. Dashed outlines represent upper cabinets. Furniture symbols are schematic plan views placed on their exact modeled footprints; the diagram is not a separate manually redrawn layout.

Run \`node scripts/create_furnishing_plan.mjs\` to regenerate the default 1987 SVG, PNG when the raster dependency is available, and this document. Add \`--year 1981\` to create the separate \`furnished-plan-1981.svg\` and PNG without replacing this 1987 inventory, or add \`--diagrams-only\` to avoid document changes. The script imports \`dist/js/furnishings.js\`, which combines the bathroom, kitchen/utility, tables/storage, remembered-interior, childhood-bedroom, childhood-crib, childhood-changing-table, baby-photo-props, baby-playroom-toys, family-room-crib, childhood-keepsakes, childhood-wardrobe and closet-toy-shelf modules. The SVG metadata records the year, active item IDs and SHA-256 hashes of the source modules used for that generation.

The plan uses ${scale} drawing pixels per metre. Interior dimensions and finishes remain reconstruction estimates, not an architectural survey. Walking clearance and collision checks are performed by the project’s geometry validation script rather than inferred from the drawing alone.
`;
const documentPath=year===1987&&!diagramsOnly?'docs/INTERIOR_FURNISHINGS.md':null;
if(documentPath){await fs.mkdir(path.join(root,'docs'),{recursive:true});await fs.writeFile(path.join(root,documentPath),doc);}

let raster=false;
try{
  const require=createRequire(import.meta.url);
  let canvas;try{canvas=require('@napi-rs/canvas');}catch{canvas=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','@napi-rs/canvas'));}
  const image=await canvas.loadImage(Buffer.from(svg)),drawing=canvas.createCanvas(width,height);drawing.getContext('2d').drawImage(image,0,0,width,height);
  await fs.writeFile(path.join(root,`dist/previews/${basename}.png`),drawing.toBuffer('image/png'));raster=true;
}catch(error){console.warn(`SVG saved; PNG rasterization unavailable: ${error.message}`);}
console.log(JSON.stringify({year,svg:`dist/previews/${basename}.svg`,png:raster?`dist/previews/${basename}.png`:null,document:documentPath,assemblies:activeItems.length,solidObstacles:activeColliders.length,sourceHashes}));
