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

function balloons({group,mat,ball,bead,cyl,tube},parent,x,y,z,n,stem,spread,offset=0){
  const bunch=group(parent,x,y,z);
  for(let i=0;i<n;i++){
    const a=tau*i/(n-1),r=i===n-1?0:spread;
    const px=r*Math.cos(a),pz=r*Math.sin(a),py=stem+(i===n-1?.256:(i%2)*.122);
    const latex=mat(colors[(i+offset)%6],{roughness:.245,metalness:.045});
    tube(bunch,'Curling ribbon',0xffefd2,[[0,0,0],[px*.57,stem*.43,pz*.56],[px,py-.162,pz]],.0027,5);
    const b=group(bunch,px,py,pz);
    b.rotation.set(pz*.44,0,-px*.53);
    ball(b,'Party balloon',latex,0,0,0,.137,.17,.137,11);
    cyl(b,'Knot',latex,0,-.169,0,.018,.03,.006,8);
    bead(b,'Highlight',0xfff6d8,.064,.092,.092,.014,.023,.009).rotation.z=-.32;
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
    }
    cyl(root,'Balloon weight',0xe82148,0,.629,0,.055,.066,.036);
    balloons(kit,root,0,.653,0,6,.536,.224);
  });
  return {party,paper};
}
// One hand-lettered design shared by the porch, family room and back wall.
function birthdayDecorations(T){
  return model(T,'Birthday banners and balloon bouquets',kit=>{
    const {root,group,box,ball,cyl,mesh,paint}=kit;
    const banner=paint('Happy Birthday',1024,192,(c,w,h)=>{
      c.fillStyle='#fffae2';c.fillRect(0,0,w,h);
      c.strokeStyle='#f58127';c.lineWidth=7;c.strokeRect(7,7,w-14,h-14);
      c.textBaseline='middle';c.font='900 112px Arial, sans-serif';
      const letters='Happy Birthday';
      const widths=[...letters].map(ch=>c.measureText(ch).width);
      const length=widths.reduce((a,b)=>a+b,0)||880;
      c.save();c.translate(w/2,h/2+3);c.scale(866/length,1);
      let x=-length/2;
      [...letters].forEach((ch,i)=>{
        c.fillStyle=crayons[i%6];c.fillText(ch,x,Math.sin(i*1.73)*6);x+=widths[i];
      });
      c.restore();
      for(const x of [40,w-40])for(let j=0;j<5;j++){
        c.fillStyle=crayons[j];c.beginPath();c.arc(x,34+j*31,8,0,tau);c.fill();
      }
    });
    function hang(x,y,z,yaw,width){
      const panel=group(root,x,y,z),h=width*192/1024;
      panel.rotation.y=yaw;
      box(panel,'Paper banner',0xfffae2,0,0,0,width,h,.006);
      mesh(panel,'Happy Birthday',new T.PlaneGeometry(width,h),banner,0,0,.005);
      for(const d of [-1,1])box(panel,'Tape',0xffe7ab,d*(width/2-.026),h/2,0,.092,.027,.013).rotation.z=-d*.58;
    }
    hang(1.35,2.54,-.163,0,2.1);
    hang(-1.51,2.486,-11.138,0,1.91);
    hang(-7.678,2.086,-4.24,Math.PI/2,2.04);
    hang(5.24,2.09,-16.095,Math.PI,1.95);
    const rear=group(root,5.24,1.89,-16.102);rear.rotation.y=Math.PI;
    flags(T,kit,rear,-.97,.97,0,0,11);
    // Double-sided folded paper fans and twisted crepe paper. These share
    // the party colours and are batched with the existing stationary decor.
    function festoon(x,z,width,count,y=2.746){
      const run=group(root,x,y,z),step=width/count;
      for(let i=0;i<=count;i++){
        const px=i*step-width/2;
        if(i<count){
          const pts=Array.from({length:9},(_,k)=>[px+step*k/8,-.216*Math.sin(k*Math.PI/8),.025*Math.sin(k*Math.PI/2)]);
          kit.tube(run,'Crepe paper streamer',colors[(i+1)%6],pts,.021,13);
        }
        const fan=group(run,px,-(i%2?.278:.167),.028);
        cyl(fan,'Fan hanger',0xffdc91,0,-fan.position.y/2,0,.003,-fan.position.y,.003,5);
        const points=[],r=i%2?.141:.111;
        for(let k=0;k<24;k++){
          const a=k*tau/24,b=(k+1)*tau/24,fold=k%2?.026:-.026;
          points.push(0,0,0,r*Math.cos(a),r*Math.sin(a),fold,r*Math.cos(b),r*Math.sin(b),-fold);
        }
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();
        mesh(fan,'Pleated paper rosette',geo,kit.mat(colors[(i+4)%6],{side:T.DoubleSide}));
        kit.bead(fan,'Paper medallion',0xffcc49,0,0,0,.044,.044,.029);
      }
    }
    festoon(1.35,-3.01,1.50,2);
    festoon(-1.72,-5.87,3.45,4);
    festoon(-5.84,-2.06,3.18,4);
    festoon(-5.56,-10.82,2.84,3);
    festoon(-1.10,-11.81,3.62,4,2.642);
    flags(T,kit,root,-6.92,.17,2.674,-.139,22);
    flags(T,kit,root,2.53,7.32,2.674,-.139,15);
    flags(T,kit,root,-3.22,.95,2.71,-7.12,14);
    function bouquet(x,y,z,stem,n,offset){
      const weight=group(root,x,y,z);
      cyl(weight,'Foil weight',0xffcc49,0,.045,0,.055,.09,.037,8);
      for(const d of [-1,1])ball(weight,'Ribbon bow',0xe82148,d*.03,.082,0,.042,.024,.017).rotation.z=d*.34;
      balloons(kit,weight,0,.09,0,n,stem,.211,offset);
    }
    // Leave the middle of the front walk and the TV screen unobstructed.
    for(const d of [-1,1]){
      bouquet(1.35+d*1.19,.465,-.67,1.49,6,d+1);
      bouquet(-5.87+d*1.39,.465,-2.36,1.46,5,d+3);
    }
    bouquet(-7.25,.465,-6.22,1.52,5,1);
    bouquet(-3.48,.465,-4.83,1.49,6,2);
    bouquet(1.88,.465,-2.91,1.53,4,4);
    // Helium balloons float against the ceiling, with loose ribbon tails.
    // The stereo speakers below this window only exist in 1987.
    for(const [x,offset] of [[-.258,1],[-3.17,3]]){
      balloons(kit,root,x,1.778,-10.80,4,.61,.19,offset);
      kit.tube(root,'Curled ribbon tail',0xffefd2,[[x,1.78,-10.80],[x+.033,1.718,-10.79],
        [x-.031,1.68,-10.79],[x+.018,1.62,-10.78]],.004,10);
    }
    bouquet(.83,.15,-14.42,1.56,5,5);
    bouquet(-2.63,.15,-15.04,1.66,6,2);
  });
}

const servingHeight=.736;
function cakeTable(T){
  return model(T,'Garden cake table',kit=>{
    const {root,group,box,cyl,ring,paint}=kit;
    const cloth=paint('Cherry gingham',512,320,(c,w,h)=>{
      c.fillStyle='#fff9df';c.fillRect(0,0,w,h);
      c.fillStyle='rgba(208,31,34,.46)';
      for(let x=0;x<w;x+=32)c.fillRect(x,0,16,h);
      for(let y=0;y<h;y+=32)c.fillRect(0,y,w,16);
    });
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        cyl(root,'Folding leg',0x7e8683,d*.487,.35,s*.27,.019,.7);
        cyl(root,'Rubber foot',0x36352e,d*.487,.019,s*.27,.022,.038);
      }
      box(root,'End brace',0x7e8683,d*.487,.233,0,.022,.026,.55);
    }
    box(root,'Folding tabletop',0xe2a759,0,servingHeight-.031,0,1.196,.05,.737);
    box(root,'Gingham cloth',cloth,0,servingHeight-.004,0,1.21,.008,.75);
    for(const d of [-1,1]){
      box(root,'Table skirt',0xfff9df,0,.635,d*.372,1.21,.196,.009);
      box(root,'Table skirt',0xfff9df,d*.601,.635,0,.01,.196,.75);
      for(const color of [0xd92835,0xffba26]){
        const y=color===0xd92835?.57:.593;
        box(root,'Ribbon trim',color,0,y,d*.377,1.21,.013,.004);
        box(root,'Ribbon trim',color,d*.607,y,0,.004,.013,.75);
      }
    }
    const plates=group(root,-.477,servingHeight,.145);
    cyl(plates,'Paper plates',0xfff9df,0,.019,0,.083,.038,.1);
    for(let i=0;i<5;i++)ring(plates,'Plate rim',i%2?0xf84c20:0xfffcdb,0,.01+i*.007,0,.095+i*.0015,.004,20).rotation.x=Math.PI/2;
    for(let i=0;i<3;i++){
      const color=colors[(3+i)%6],x=.48+(i%2)*.048,z=.229-i*.128;
      cyl(root,'Paper cup',color,x,servingHeight+.05,z,.032,.10,.047);
      cyl(root,'Inside cup',0x8f5e42,x,servingHeight+.10,z,.043,.001);
      ring(root,'Rolled rim',0xfff9df,x,servingHeight+.10,z,.046,.003,16).rotation.x=Math.PI/2;
    }
    cyl(root,'Balloon weight',0xe82148,-.509,.772,-.267,.052,.072,.036);
    balloons(kit,root,-.509,.802,-.267,5,1.05,.211,1);
  });
}

export function buildBirthday(T){
  const group=new T.Group();group.name="Jared's Birthday";
  const {party,paper}=partyTable(T),cake=alligatorCake(T);
  party.position.set(-1.53,.15,-18.64);
  const fort=model(T,'Birthday balloons on the fort',kit=>{
    for(const s of [-1,1])balloons(kit,kit.root,s*1.016,2.24,1.083,5,.77,.213);
    flags(T,kit,kit.root,-.95,.95,2.67,1.032,10);
  });
  const serving=cakeTable(T);
  serving.position.set(-3.94,.15,-16.56);
  cake.position.copy(serving.position);cake.position.y+=servingHeight;
  group.add(party,serving,cake,fort,birthdayDecorations(T));
  return {group,party,paper,serving,cake,fort,show(visible){group.visible=visible;},setYear(year){
    const pose=playsetEraPoses[year];if(!pose)return;
    fort.position.set(pose.x,.15,pose.z);fort.rotation.y=pose.yaw+(year===1981?Math.PI:0);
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
