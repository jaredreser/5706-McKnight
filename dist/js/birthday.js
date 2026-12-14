import {model,tau} from './occasion-model.js';
import {alligatorCake} from './alligator-cake.js';
import {playsetEraPoses} from './playset-era-layout.js';
const colors=[0xf84c20,0xffc91c,0x7bc72c,0x1a90dc,0xf12f72,0x9f43c2];
const crayons=['#d92835','#f08417','#03824d','#1774d0','#873faa','#df4072','#ffca26'];

function scribbles(c,w,h){
  c.fillStyle='#fffcf1';c.fillRect(0,0,w,h);
  let seed=518;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function draw(i,pts){
    c.strokeStyle=crayons[i%7];c.lineCap='round';c.lineJoin='round';c.globalAlpha=.47;
    for(let j=0;j<5;j++){
      c.lineWidth=j?1.7:4;c.beginPath();
      pts.forEach(([x,y],k)=>c[k?'lineTo':'moveTo'](x+rnd()*6,y+rnd()*6));c.stroke();
    }
  }
  const arc=(x,y,r)=>Array.from({length:33},(_,i)=>[x+r*Math.cos(i*tau/32),y+r*Math.sin(i*tau/32)]);
  draw(1,arc(122,105,51));
  for(let k=0;k<12;k++){
    const a=tau*k/12;
    draw(6, [59,92].map(r=>[122+Math.cos(a)*r,105+Math.sin(a)*r]));
  }
  for(let j=0;j<14;j++){
    const x=57+rnd()*(w-294),y=43+rnd()*(h-86),b=rnd()*5;
    draw(j,Array.from({length:119},(_,k)=>[x+k*1.16+34*Math.sin(k*.31+b),y+Math.sin(k*.29)*32+Math.cos(k*.048)*14+rnd()*3]));
  }
  for(const [x,y,s] of [[290,375,1],[413,371,.74],[1190,244,1.18]]){
    draw(4,arc(x,y,s*22));draw(4,[[x,y+22*s],[x,y+90*s]]);
    draw(3,[[x-33*s,y+118*s],[x,y+90*s],[x+s*32,y+118*s]]);
    draw(0,[[x-s*42,y+27*s],[x,y+52*s],[x+s*42,y+19*s]]);
  }
  draw(3,[[914,206],[914,78],[1039,84],[1040,209],[914,206]]);
  draw(0,[[889,90],[969,27],[1064,90],[894,90]]);
  draw(2,[[957,206],[959,138],[993,141],[995,204]]);
  c.globalAlpha=1;
}

function balloons({group,mat,ball,cyl,tube},parent,x,y,z,n,stem,spread){
  const bunch=group(parent,x,y,z);
  for(let i=0;i<n;i++){
    const a=tau*i/(n-1),r=i===n-1?0:spread;
    const px=r*Math.cos(a),pz=r*Math.sin(a),py=stem+(i===n-1?.256:(i%2)*.122);
    const latex=mat(colors[i%6],{roughness:.245,metalness:.045});
    tube(bunch,'Curling ribbon',0xffefd2,[[0,0,0],[px*.57,stem*.43,pz*.56],[px,py-.162,pz]],.0027,8);
    const b=group(bunch,px,py,pz);
    b.rotation.set(pz*.44,0,-px*.53);
    ball(b,'Party balloon',latex,0,0,0,.137,.17,.137,16);
    cyl(b,'Knot',latex,0,-.169,0,.018,.03,.006,8);
    ball(b,'Highlight',0xfff6d8,.064,.092,.092,.014,.023,.009).rotation.z=-.32;
  }
}
function flags(T,{tube,mesh,mat},g,x1,x2,y,z,n){
  const pt=t=>[x1+t*(x2-x1),y-.158*Math.sin(t*Math.PI),z];
  tube(g,'Pennant rope',0xffdc91,[pt(0),pt(.5),pt(1)],.005);
  for(let i=0;i<n;i++){
    const a=pt((i+.06)/n),b=pt((i+.94)/n),v=pt((i+.5)/n);v[1]-=.186;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([...a,...v,...b],3));
    geo.computeVertexNormals();mesh(g,'Pennant',geo,mat(colors[i%6],{side:T.DoubleSide}));
  }
}
function partyTable(T){
  let paper;
  const party=model(T,'Backyard birthday party',kit=>{
    const {root,box,cyl,mesh,paint,group,ball}=kit;
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        box(root,'Folding leg',0x675e52,d*.883,.295,s*.348,.043,.59,.043);
        box(root,'Bench leg',0x9e5331,s*.78,.143,d*.696,.058,.286,.177);
      }
      box(root,'Pine bench',0xd8954c,0,.298,d*.696,1.89,.052,.238);
    }
    box(root,'Table',0xc58a51,0,.56,0,2.11,.055,.894);
    box(root,'White paper',0xfffcf1,0,.591,0,2.12,.007,.91);
    for(const d of [-1,1])box(root,'Overhanging paper',0xfffcf1,d*1.059,.509,0,.005,.163,.91);
    const paperMaterial=paint('Scribbles on butcher paper',1280,550,scribbles);
    paper=paperMaterial.map;
    mesh(root,'Crayon drawings',new T.PlaneGeometry(2.113,.903),paperMaterial,0,.596,0).rotation.x=-Math.PI/2;
    for(let j=0;j<16;j++){
      const x=.115*(j-7.5),z=.348*Math.sin(1.91*j+.27);
      const g=group(root,x,.604,z);g.rotation.y=j*2.374;
      const c=colors[j%6];
      cyl(g,'Crayon',c,0,0,0,.008,.086).rotation.z=Math.PI/2;
      cyl(g,'Point',c,.051,0,0,.008,.017,.002).rotation.z=-Math.PI/2;
      for(const s of [-1,1])cyl(g,'Wrapper ring',0x322139,s*.026,0,0,.0085,.003).rotation.z=Math.PI/2;
    }
    for(const s of [-1,1]){
      cyl(root,'Party hat',colors[s+1],s*.919,.684,-.246,.075,.178,.002);
      ball(root,'Pompom',colors[s+4],s*.919,.778,-.246,.019);
      cyl(root,'Banner pole',0xc28242,s*1.305,1.13,-.915,.027,2.26);
      ball(root,'Finial',colors[s+2],s*1.305,2.26,-.915,.056);
    }
    const banner=paint('Happy Birthday Jared!',1536,268,(c,w,h)=>{
      c.fillStyle='#fffae2';c.fillRect(0,0,w,h);c.strokeStyle='#f89931';c.lineWidth=11;c.strokeRect(10,10,w-20,h-20);
      c.textBaseline='middle';c.font='900 133px Arial, sans-serif';
      const letters='Happy Birthday Jared!';
      const tw=c.measureText(letters).width||1390;
      c.save();c.translate(w/2,h/2+5);c.scale(1370/tw,1);
      let x=-tw/2;
      [...letters].forEach((ch,i)=>{
        c.fillStyle=crayons[i%6];c.fillText(ch,x,Math.sin(i*1.73)*9);x+=c.measureText(ch).width;
      });
      c.restore();
      for(const x of [45,w-45])for(let j=0;j<5;j++){c.fillStyle=crayons[j];c.beginPath();c.arc(x,48+j*43,11,0,tau);c.fill();}
    });
    box(root,'Birthday sign',0xfff6d8,0,1.967,-.91,2.616,.46,.012);
    for(const s of [-1,1])mesh(root,'Banner lettering',new T.PlaneGeometry(2.612,.456),banner,0,1.967,-.91+s*.008).rotation.y=s<0?Math.PI:0;
    flags(T,kit,root,-1.3,1.3,1.734,-.91,14);
    cyl(root,'Balloon weight',0xe82148,0,.629,0,.055,.066,.036);
    balloons(kit,root,0,.653,0,6,.536,.224);
  });
  return {party,paper};
}
export function buildBirthday(T){
  const group=new T.Group();group.name="Jared's Birthday";
  const {party,paper}=partyTable(T),cake=alligatorCake(T);
  party.position.set(-1.53,.15,-18.64);
  const fort=model(T,'Birthday balloons on the fort',kit=>{
    for(const s of [-1,1])balloons(kit,kit.root,s*1.016,2.24,1.083,5,.77,.213);
    flags(T,kit,kit.root,-.95,.95,2.67,1.032,10);
  });
  group.add(party,cake,fort);
  return {group,party,paper,cake,fort,show(visible){group.visible=visible;},setYear(year){
    const pose=playsetEraPoses[year];if(!pose)return;
    fort.position.set(pose.x,.15,pose.z);fort.rotation.y=pose.yaw+(year===1981?Math.PI:0);
    // Leave the 1987 split planter in place, with a little clearance for the tray.
    cake.scale.setScalar(year===1981?1:.745);
    cake.position.set(-.8,year===1981?.921:.905,year===1981?-13.396:-13.273);
  }};
}

// Use the exact canvas mapped to the tabletop, so there is no second saved
// copy and the child's marks survive a trip between years during this visit.
export function createCrayonPad(document,texture,done){
  const $=id=>document.querySelector('#'+id);
  const pad=$('crayon-pad'),canvas=texture.image,c=canvas.getContext('2d');
  $('paper').append(canvas);
  canvas.setAttribute('aria-label','Draw on the paper with your finger or mouse');
  let color=crayons[0],pointer=null,prev;
  const names=['Red','Orange','Green','Blue','Purple','Pink','Yellow'];
  const buttons=crayons.map((wax,i)=>{
    const b=document.createElement('button');b.setAttribute('aria-label',names[i]);
    b.style.setProperty('--wax',wax);b.setAttribute('aria-pressed',String(i===0));
    b.onclick=()=>{color=wax;for(const other of buttons)other.setAttribute('aria-pressed',String(other===b));};
    $('crayons').append(b);return b;
  });
  const point=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
  };
  function mark(e){
    const [x,y]=point(e);
    c.save();c.lineCap='round';c.strokeStyle=color;
    for(let j=0;j<4;j++){
      c.globalAlpha=j?.27:.74;c.lineWidth=j?1.5:6;
      const d=j?j*2.4-4.7:0;
      c.beginPath();c.moveTo(prev[0]+d,prev[1]-d);c.lineTo(x+d+.01,y-d);c.stroke();
    }
    c.restore();prev=[x,y];
  }
  canvas.onpointerdown=e=>{
    if(pointer!==null||e.button!==0)return;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);prev=point(e);mark(e);
  };
  canvas.onpointermove=e=>{if(pointer===e.pointerId)mark(e);};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(pointer===e.pointerId)pointer=null;
  };
  $('erase-marks').onclick=()=>scribbles(c,canvas.width,canvas.height);
  $('finish-drawing').onclick=()=>pad.close();
  pad.onkeydown=e=>e.stopPropagation();
  pad.onclose=()=>{pointer=null;texture.needsUpdate=true;done();};
  return ()=>pad.showModal();
}
