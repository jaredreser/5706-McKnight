// The front elevation uses the dimensions of IMG_0256. Only the three
// printed inserts come from the photo. The plastic parts have real depth.
export function buildAlphie({T,mesh,group,material,photo,oval,arc,flat,print},toy){
  const parent=toy('alphie','Playskool Alphie learning robot',.538,1.035,.023,.246,.312,.148,'IMG_0256.jpeg');
  const a=group(parent,'Alphie molded casing');
  a.scale.setScalar(.000275);
  const plastic=(label,c,r=.34)=>material('Alphie '+label,c,{roughness:r});
  const shell=plastic('ivory plastic',0xf3e9d5),recess=plastic('recessed panel',0xe2d5be),
    gap=plastic('key wells',0x524133),blue=plastic('blue stripes',0x12639f),red=plastic('red stripes',0xba3524),
    orange=plastic('red answer keys',0xe74015),lemon=plastic('yellow answer keys',0xffbd08),
    green=plastic('green function keys',0x128138),mark=plastic('green raised lettering',0x3d9b4a),
    edge=plastic('dark trim',0x373939),chrome=material('Alphie silver trim',0xa6a5a1,{metalness:.55,roughness:.23});
  function rounded(w,h,r,Type=T.Shape){
    const p=new Type(),x=w/2,y=h/2;
    p.moveTo(-x+r,-y);p.lineTo(x-r,-y);p.quadraticCurveTo(x,-y,x,-y+r);
    p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);
    p.lineTo(-x+r,y);p.quadraticCurveTo(-x,y,-x,y-r);
    p.lineTo(-x,-y+r);p.quadraticCurveTo(-x,-y,-x+r,-y);
    return p;
  }
  function molded(p,label,m,w,h,d,x,y,z,r,b,hole){
    const s=rounded(w-2*b,h-2*b,r-b);
    if(hole)s.holes.push(rounded(hole[0]+2*b,hole[1]+2*b,hole[2]+b,T.Path));
    const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,
      bevelSize:b,bevelSegments:w>150?3:2,curveSegments:w>150?5:2});
    g.translate(0,0,b-d/2);
    return mesh(p,label,g,m,x,y,z);
  }
  function insert(label,key,w,h,y,z,r){
    const g=new T.ShapeGeometry(rounded(w,h,r),10),v=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i)/w+.5,v.getY(i)/h+.5);
    mesh(a,label,g,photo(label,key),0,y,z);
  }
  // Soles and shoulder stripes use the same rounded outline across all bands.
  function stack(p,label,x,y,z,w,d,r,layers){
    for(const [m,h,b] of layers){
      molded(p,label,m,w,d,h,x,y+h/2,z,r,b).rotation.x=-Math.PI/2;
      y+=h;
    }
  }
  for(const s of [-1,1]){
    stack(a,'Striped shoe',s*178,0,0,322,454,76,[
      [shell,23,9],[blue,22,0],[shell,5,0],[red,7,0],[shell,4,0],[blue,16,0],[shell,66,16]
    ]);
    const pad=group(a,'Shoulder pad',s*324,656,-8);
    pad.rotation.z=s*.55;
    stack(pad,'Banded shoulder',0,-83,0,215,276,85,[
      [shell,86,20],[blue,18,0],[shell,4,0],[red,7,0],[shell,4,0],[blue,16,0],[shell,75,34]
    ]);
    oval(a,'Arm core',recess,353*s,478,-7,53,155,68,16);
    for(let i=0;i<6;i++)oval(a,'Bellows rib',shell,s*(360-i*.8),546-i*27,-5,53,20,76,16);
    oval(a,'Curled mitten',shell,343*s,353,1,60,88,75,20).rotation.z=-s*.58;
    oval(a,'Thumb',shell,319*s,323,45,48,54,46,16);
  }
  molded(a,'Cabinet back',shell,618,625,330,0,417,-31,73,38);
  molded(a,'Key deck',recess,565,547,28,0,393,130,56,8);
  molded(a,'Rounded body frame',shell,618,611,76,0,402,167,72,17,[532,511,28]);
  molded(a,'Console top lip',shell,590,66,69,0,676,158,32,23);
  molded(a,'Neck',shell,285,134,186,0,745,-15,37,17);
  molded(a,'Activity slot',gap,353,98,14,0,720,102,12,5);
  insert('Alphie card heading','alphieTab',330,76,728,110,13);
  molded(a,'Ivory card tray',shell,363,427,34,0,440,152,21,9);
  insert('Alphie addition activity','alphieCard',336,384,431,170,12);
  for(const s of [-1,1]){
    molded(a,'Card retaining clip',shell,17,136,23,168*s,475,171,6,4);
    for(let i=0;i<5;i++){
      const y=581-i*77;
      molded(a,'Answer key well',gap,55,57,5,213*s,y,146,6,1);
      molded(a,'Answer key',s===-1?orange:lemon,49,48,33,213*s,y-2,160,8,5);
    }
  }
  molded(a,'Bottom retaining clip',shell,71,17,25,0,243,171,7,4);
  for(let i=0;i<7;i++){
    const x=72*(i-3);
    if(i!==6)molded(a,'Function key well',gap,49,64,5,x,190,146,6,1);
    molded(a,i===6?'Blank key':'Green function key',i===6?shell:green,43,53,35,x,186,160,7,5);
    if(i<6){
      const n=[8,4,10,3,4,12][i],points=[];
      for(let j=0;j<=n;j++){
        const t=j*2*Math.PI/n+(i===1?Math.PI/4:0),r=i===2&&j%2?6:11;
        points.push([x+r*Math.sin(t),186+r*Math.cos(t),178]);
      }
      arc(a,'Raised key symbol',mark,points,1.5,2*n);
    }
  }
  // Television-shaped head with nested rims and a raised crown.
  for(const s of [-1,1]){
    molded(a,'Side earpiece',shell,85,177,150,s*201,909,-12,42,21);
    molded(a,'Stepped earpiece',recess,62,201,169,s*191,909,-12,30,15);
  }
  molded(a,'Crown base',shell,199,73,145,0,1064,-15,36,19);
  molded(a,'Crown cap',shell,122,46,91,0,1099,-15,22,12);
  molded(a,'Rounded ivory head',shell,414,310,238,0,915,-10,69,34);
  molded(a,'Bezel shadow',edge,383,281,24,0,915,104,61,6);
  molded(a,'Silver bezel',chrome,380,277,20,0,915,113,60,4,[358,255,49]);
  molded(a,'Display lip',shell,359,256,19,0,915,122,50,8,[309,208,33]);
  insert('Alphie smiling face','alphieFace',310,210,915,117,34);
  function lettering(name,w,h,y,z){
    const m=print('Alphie embossed '+name,384,72,(c,W,H)=>{
      c.fillStyle='#f3e9d5';c.fillRect(0,0,W,H);c.textAlign='center';
      c.font='bold 64px sans-serif';c.fillStyle='#fffaf1';c.fillText(name,W/2,58,W-8);
      c.fillStyle='#d3c6b1';c.fillText(name,W/2,54,W-8);
    });
    flat(a,name,m,w,h,0,y,z);
  }
  lettering('ALPHIE',109,27,1080,58);
  lettering('PLAYSKOOL',193,31,122,206);
}
