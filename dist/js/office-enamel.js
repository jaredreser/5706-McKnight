// Painted from the two close-ups. The texture coordinates follow the glaze,
// so the blossom sprays stay inside the rolled lip and the dragon can turn.
const TAU=2*Math.PI;
function brushes(c){
  c.lineJoin=c.lineCap='round';
  function line(color,w,...points){
    c.beginPath();c.moveTo(...points[0]);
    for(const p of points.slice(1)){
      if(p.length===6)c.bezierCurveTo(...p);
      else if(p.length===4)c.quadraticCurveTo(...p);
      else c.lineTo(...p);
    }
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function oval(color,x,y,rx,ry=rx,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();
  }
  return {line,oval};
}

function blossomPainting(c){
  const {line,oval}=brushes(c);
  const wash=c.createRadialGradient(555,435,38,498,452,556);
  ['#dd512c','#cf6242','#b47873','#868499','#d7bcb3'].forEach((v,i)=>wash.addColorStop(i/4,v));
  c.fillStyle=wash;c.fillRect(0,0,1000,1000);
  // Tiny overlapping waves in the center of the enamel.
  c.strokeStyle='#ffddaf71';c.lineWidth=1.75;c.beginPath();
  for(let j=0;j<55;j++)for(let i=0;i<29;i++){
    const x=i*35+(j%2)*17.5,y=j*12+200;
    if(Math.hypot(x-520,y-492)>301)continue;
    for(const r of [5,10,15,20]){c.moveTo(x-r,y);c.arc(x,y,r,Math.PI,TAU);}
  }
  c.stroke();
  function branch(w,...p){line('#442e38',w,...p);line('#87502e',w*.55,...p);line('#d49a59',w*.12,...p);}
  branch(21,[367,915],[464,866,536,815,512,731],[493,646,368,696,326,650]);
  branch(13,[328,666],[300,599,368,552,345,469],[313,355,389,248,492,212]);
  branch(6,[461,225],[536,191,657,116,808,224]);
  branch(7,[328,598],[279,526,195,538,185,419],[184,394,195,347,155,319]);
  branch(4,[201,486],[141,503,135,422,123,399]);
  branch(6,[343,372],[402,398,450,326,550,350],[627,361,598,303,691,308]);
  branch(7,[360,326],[394,258,326,194,331,173]);
  branch(10,[483,836],[535,774,756,842,792,714],[816,623,715,606,805,496]);
  branch(6,[789,718],[898,609,934,483,876,326]);branch(4,[893,431],[824,456,847,510,754,516]);
  branch(6,[390,876],[421,811,390,764,448,709]);branch(4,[420,777],[349,801,335,751,300,754]);
  function flower(x,y,r,rot,shade){
    c.save();c.translate(x,y);c.rotate(rot);r*=1.18;
    const pearl=['#fff6db','#ffd9cf','#ffc6c5'][shade];
    for(let j=0;j<5;j++){
      c.rotate(TAU/5);
      const g=c.createLinearGradient(0,0,0,-r);
      g.addColorStop(0,'#a91f45');g.addColorStop(.45,['#ff748d','#ed3b61','#de1247'][shade]);g.addColorStop(1,pearl);
      oval('#ac485a',0,-.56*r,r*.42,r*.49);
      oval(g,0,-.56*r,r*.4,r*.47);
      line(pearl,r*.045,[-.28*r,-.85*r],[-.08*r,-1.08*r,.19*r,-.91*r]);
      for(const i of [-1,0,1])line('#ffe3cd87',r*.022,[0,0],[r*i*.17,-r*.64]);
    }
    oval('#a52f39',0,0,r*.19);
    for(let j=0;j<11;j++){
      c.rotate(TAU/11);const y=-r*(.25+.19*(j%3)/2);
      line('#ffd9a5',r*.023,[0,0],[0,y]);oval('#ffe5a6',0,y,.056*r);
    }
    c.restore();
  }
  const sprays=[[329,406,54],[281,398,39],[396,339,40],[377,457,33],[492,217,39],[442,273,40],
    [247,540,37],[176,468,22],[130,430,18],[185,355,16],[326,257,22],[374,226,19],
    [591,176,20],[647,163,21],[707,182,17],[753,215,17],[459,374,28],[490,419,24],[604,346,14],
    [327,781,20],[406,735,25],[452,790,17],[760,746,31],[838,675,31],[737,634,33],[820,604,20],
    [886,556,16],[856,466,16],[814,500,14],[895,386,12],[349,588,15]];
  sprays.forEach(([x,y,r],i)=>{
    const a=i*2.41;
    oval('#8d3543',x+r*Math.cos(a),y+r*Math.sin(a),r*.36,r*.53,a);
    oval('#ffcdc6',x+r*Math.cos(a),y+r*Math.sin(a)-r*.2,r*.31,r*.31);
    flower(x,y,r,a,(i*7+1)%3);
  });
  for(const [x,y,r,a] of [[780,181,28,.5],[817,210,29,.9],[787,214,21,.3],[842,541,22,-1],[704,806,21,-.7],[487,190,22,-.87],[315,298,16,.65]]){
    oval('#97783d',x,y,r,r*.35,a);oval('#ebc477',x-2,y-3,r*.9,r*.21,a);
  }
  // Cobalt outcrop at the foot of the two branches.
  for(const [x,y,r,a] of [[429,940,118,-.21],[313,896,82,-.4],[478,913,95,-.26],[356,941,69,.12],[544,946,84,-.3]]){
    oval('#304468',x,y,r,r*.42,a);
    oval('#546fa2',x-3,y-7,r*.94,r*.34,a);oval('#939dcc',x+4,y-14,r*.75,r*.17,a);
    line('#e3be8b',2,[x-r*.8,y],[x,y-r*.5,x+r*.6,y-r*.35]);
  }
}

function dragonPainting(c){
  // Repeat only at the UV seam. The tail crosses it onto the back of the vessel.
  const {line,oval}=brushes(c);
  const gold='#ffcd59',amber='#ce7f25',edge='#893e1d',shine='#fff1a3';
  const wash=c.createLinearGradient(0,0,0,360);
  for(const [t,v] of [[0,'#461c23'],[.18,'#83241b'],[.52,'#97241b'],[.86,'#641625'],[1,'#431527']])wash.addColorStop(t,v);
  c.fillStyle=wash;c.fillRect(0,0,2048,360);
  for(const offset of [-1356,692]){
    c.save();c.translate(offset,0);
    for(const [x,y] of [[173,91],[465,91],[817,241],[933,151],[109,255],[1275,106],[1537,253],[1770,145],[2016,104]]){
      line(amber,3,[x-58,y+12],[x-30,y+14,x-25,y+1,x-14,y-9],[x-2,y-42,x+29,y-15,x+13,y],[x,y+10,x-8,y-5,x+3,y-6]);
      line(gold,2,[x-28,y+8],[x-8,y+22,x+4,y+8,x+39,y+6]);
    }
    function limb(x,y,s){
      const path=[[x,y],[x+24*s,y+23,x-21*s,y+47,x+9*s,y+62],[x+35*s,y+74]];
      line(edge,15,...path);line(gold,11,...path);line(shine,2,...path);
      for(const dy of [-15,0,13])line(gold,4,[x+33*s,y+74],[x+50*s,y+76+dy,x+60*s,y+66+dy]);
    }
    limb(384,167,-1);limb(437,230,1);limb(1303,206,-1);limb(1464,112,1);
    function vertebra(t){
      const x=307+1550*t,y=164+74*Math.sin(t*Math.PI*7.2-.72);
      return [x,y,Math.atan(1.08*Math.cos(t*Math.PI*7.2-.72))];
    }
    for(let i=284;i>=0;i--){
      const t=i/285,[x,y,a]=vertebra(t),r=30*Math.min(1,(1-t)*4.6);
      c.save();c.translate(x,y);c.rotate(a);
      if(i%3===1)line(gold,3,[0,-r+2],[7,-r*1.5,19,-r*1.6]);
      oval('#713c1e',0,0,9,r+2);oval(gold,0,0,8,r);
      oval(amber,1,0,6,r*.67);oval(shine,1,r*.64,7,r*.11);
      if(i%2===0&&r>12)for(let k=-1;k<=1;k++){
        const h=k*r*.41;
        line('#ae5119',1.7,[-4,h-5],[5,h-1,0,h+5]);oval('#ffdf69',-2,h,2.3);
      }
      c.restore();
    }
    // Horns, swept mane, open mouth and fine whiskers.
    for(let i=0;i<8;i++)line(i%2?amber:gold,6,[281,103+i*6],[342,70+i*10,331,107+i*6,378,66+i*14]);
    for(const x of [267,301]){
      line(gold,5,[x,110],[x+15,76,x+44,70,x+65,42]);line(gold,4,[x+26,77],[x+30,52]);
    }
    oval(edge,277,128,49,35,-.24);oval(gold,277,126,47,31,-.24);
    oval('#74917c',276,124,40,21,-.24);
    line(gold,9,[287,143],[263,170,245,182,220,162]);line('#f08465',6,[270,145],[229,131,240,183,199,178]);
    line(shine,6,[229,139],[232,155]);oval(gold,240,128,39,14,.01);oval(amber,215,125,12,12);
    oval('#602720',213,122,4);oval(shine,265,113,14,11);oval('#162d30',261,114,6);oval('#fff',258,111,2);
    line(amber,7,[254,104],[274,95,295,105,311,87]);
    line(gold,3,[220,123],[154,106,193,180,125,172],[72,164,80,211,49,194]);
    line(shine,2.7,[219,131],[168,139,166,224,107,207],[64,198,59,219,27,221]);
    c.restore();
  }
}

export function officeEnamel(T,kit,pattern){
  const bowl=pattern==='blossom';
  const m=kit.material(bowl?'Pearl enamel and pink blossom boughs':'Oxblood lacquer and gilt dragon',bowl?0xd49282:0x90271d,
    {roughness:bowl ? .39 : .23,metalness:bowl ? .06 : .18,side:T.DoubleSide});
  if(!m.map&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=bowl?768:1536;canvas.height=bowl?768:270;
    const c=canvas.getContext('2d');
    if(c){
      c.scale(canvas.width/(bowl?1000:2048),canvas.height/(bowl?1000:360));
      if(bowl)blossomPainting(c);else dragonPainting(c);
      m.map=new T.CanvasTexture(canvas);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;
      if(!bowl)m.map.wrapS=T.RepeatWrapping;
      m.color.setHex(0xffffff);
    }
  }
  return m;
}
