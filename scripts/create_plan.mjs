import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {site} from '../dist/js/site.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const S=19, ox=390, oy=810;
const X=x=>ox+x*S,Y=z=>oy+z*S;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const elements=[];
const add=s=>elements.push(s);
const rect=(b,fill,stroke='#6f7968',sw=.9)=>`<rect x="${X(b.x0)}" y="${Y(b.z0)}" width="${(b.x1-b.x0)*S}" height="${(b.z1-b.z0)*S}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const poly=(p,fill,stroke='#697566',sw=1)=>`<polygon points="${p.map(([x,z])=>`${X(x)},${Y(z)}`).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
function line(x1,z1,x2,z2,stroke='#718571',sw=1,dash=''){add(`<line x1="${X(x1)}" y1="${Y(z1)}" x2="${X(x2)}" y2="${Y(z2)}" stroke="${stroke}" stroke-width="${sw}" ${dash?`stroke-dasharray="${dash}"`:''}/>`);}
function text(t,x,z,size=15,color='#284738',anchor='middle'){add(`<text x="${X(x)}" y="${Y(z)}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`);}
function dimension(x0,z0,x1,z1,t,tx,tz){line(x0,z0,x1,z1,'#435e4d',1);const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);const px=-dz/d*.26,pz=dx/d*.26;for(const [x,z]of[[x0,z0],[x1,z1]])line(x-px,z-pz,x+px,z+pz,'#435e4d',1);text(t,tx,tz,14);}
add(`<rect width="900" height="1370" fill="#f6f3e8"/>`);
add(`<text x="54" y="63" font-family="Georgia,serif" font-size="37" fill="#233f32">5706 McKnight</text>`);
add(`<text x="55" y="94" font-size="14" fill="#6c7868" letter-spacing="1.5">EARLY 1980s · MEASURED EXTERIOR PLAN</text>`);
add(`<line x1="54" y1="119" x2="846" y2="119" stroke="#bdc5b3"/>`);
add(`<path d="M805 196V153m-9 15 9-16 9 16" stroke="#385541" fill="none" stroke-width="2"/><text x="805" y="141" text-anchor="middle" fill="#385541" font-size="14">N</text>`);
add(rect({x0:-15.7,x1:15.4,z0:-31.5,z1:21.6},'#c8d1ad','none'));
add(rect(site.lot,'#b8c799','#76846b',1.4));
// Plot the paved surface exactly as its model polygon.
add(poly(site.driveway.points,'#c4c4b7','#9a9f91',.8));
add(rect({x0:-15.7,x1:15.4,z0:site.sidewalk.z0,z1:site.sidewalk.z1},'#dfdfd1','#b3b8a7',.8));
add(rect({x0:-15.7,x1:15.4,z0:site.street.z0,z1:site.street.z1},'#bcbeb6','#8d9987',1.2));
line(-15.7,(site.street.z0+site.street.z1)/2,15.4,(site.street.z0+site.street.z1)/2,'#8e998b',.7);
for(let x=-15;x<16;x+=4.8)line(x,site.street.z0,x,site.street.z1,'#979f93',.6);
// Curved walking route uses the same control-point progression as the model.
const wp=site.walkway.points;
const d=`M ${X(wp[0][0])} ${Y(wp[0][1])} C ${X(1.35)} ${Y(1.1)},${X(.05)} ${Y(2.7)},${X(.1)} ${Y(4.2)} S ${X(.8)} ${Y(7.9)},${X(.8)} ${Y(9.24)} L ${X(.8)} ${Y(12.65)}`;
add(`<path d="${d}" fill="none" stroke="#c5c5b7" stroke-width="${site.walkway.width*S}"/>`);
const h=site.house,g=site.garage;
add(poly(h.outline,'#9aaba5','#526b61',1.4));
add(rect(g,'#9aaba5','#526b61',1.4));
// Main ridge, plus the observed north-south rear wing ridges and valleys.
line(h.main.x0,h.ridgeZ,h.main.x1,h.ridgeZ,'#5c776c',1.2);
const pitch=(h.ridgeY-h.eaveY)/(h.ridgeZ-h.main.z0);
for(const wing of [h.westWing,h.eastWing]){
  const half=(wing.x1-wing.x0)/2,cx=(wing.x0+wing.x1)/2,n=wing.z0+half,s=h.main.z0+half;
  line(wing.x0,wing.z0,cx,n);line(wing.x1,wing.z0,cx,n);line(cx,n,cx,s);
  line(wing.x0,h.main.z0,cx,s);line(wing.x1,h.main.z0,cx,s);
}
const gx=(g.x0+g.x1)/2,gz=(g.z0+g.z1)/2;
for(const [x,z]of[[g.x0,g.z0],[g.x1,g.z0],[g.x1,g.z1],[g.x0,g.z1]])line(x,z,gx,gz);
add(rect({x0:h.main.x0+.34,x1:h.main.x1-.34,z0:-1.6,z1:-.2},'#e2d9bc','#9a9d8a',.8));
for(const x of [h.main.x0+.42,-4.5,-1.1,h.frontDoorX-.88,h.frontDoorX+.88,h.main.x1-.42])add(`<rect x="${X(x)-2}" y="${Y(-.24)-2}" width="4" height="4" fill="#566c5d"/>`);
line(g.x0+.5,g.z1-.25,g.x1-.5,g.z1-.25,'#e9e6d5',4);
for(let x=h.main.x0+.9;x<h.main.x1-.7;x+=.75){if(Math.abs(x-h.frontDoorX)<1)continue;add(`<ellipse cx="${X(x)}" cy="${Y(.29)}" rx="4.8" ry="3.3" fill="#688955"/>`);}
add(`<circle cx="${X(site.sapling.x)}" cy="${Y(site.sapling.z)}" r="4" fill="#5a7e45"/><path d="M${X(site.sapling.x)+8} ${Y(site.sapling.z)}h33" stroke="#6d805d"/>`);
text('Young oak',site.sapling.x+2.35,site.sapling.z-.18,12,'#34513a','start');
text(`${(site.sapling.height/.3048).toFixed(1)} ft high`,site.sapling.x+2.35,site.sapling.z+.65,11,'#586c4d','start');
text('BACKYARD',3.25,-23.4,13,'#5f7653');
text('DETACHED',gx,gz-.8,11,'#f6f3e8');text('GARAGE',gx,gz+.15,13,'#f6f3e8');
text('HOUSE',0,-4.3,15,'#f4f2e4');text('Covered porch',-.4,-.62,11,'#556b59');
text('FRONT YARD',4.9,6.5,12,'#607851');
text('McKNIGHT STREET',0,17.3,16,'#536455');
text('Sidewalk',12.0,10.03,12,'#526b59');text('Grass berm',12.0,11.9,12,'#526b59');
dimension(site.lot.x0,-32.8,site.lot.x1,-32.8,'Visible site width ≈ 21.6 m / 70.9 ft',-1.55,-33.35);
dimension(h.main.x0,2.1,h.main.x1,2.1,'Roof span ≈ 16.5 m / 54.3 ft',0,3.1);
dimension(11,-29.78,11,9.24,'',0,0);
add(`<text x="${X(11)+18}" y="${Y(-10.2)}" font-size="13" fill="#435e4d" transform="rotate(90 ${X(11)+18} ${Y(-10.2)})" text-anchor="middle">Rear fence to sidewalk ≈ 39.0 m / 128 ft</text>`);
dimension(16.4,site.street.z0,16.4,site.street.z1,'7.6 m',18.0,16.4);
// A metric scale is useful independently of screen size or printing.
const barX=55,barY=1275;
add(`<path d="M${barX} ${barY-5}v10m0-5h${5*S}m0-5v10" stroke="#435e4d" stroke-width="2" fill="none"/><text x="${barX+2.5*S}" y="${barY-13}" text-anchor="middle" font-size="13" fill="#435e4d">5 meters</text>`);
add(`<text x="55" y="1320" fill="#61705c" font-size="12">One uniform aerial calibration: approximately 22.3 pixels per meter. Initial scale uncertainty ≈ 5%.</text>`);
add(`<text x="55" y="1342" fill="#61705c" font-size="12">Roof edges and visible fences are traced separately. This drawing is not a property-boundary survey.</text>`);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1370" viewBox="0 0 900 1370" role="img" aria-label="Dimensioned exterior site plan of 5706 McKnight"><g font-family="Arial,Helvetica,sans-serif">${elements.join('\n')}</g></svg>`;
await fs.mkdir(path.join(root,'dist/previews'),{recursive:true});
await fs.writeFile(path.join(root,'dist/previews/measured-plan.svg'),svg);
console.log('Created dist/previews/measured-plan.svg from the shared site calibration.');
