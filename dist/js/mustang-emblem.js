/* An authored Mustang running-pony relief, shared by the six small car badges.
 * The drawing is in the XY plane, looks left when viewed from +Z, and has real
 * thickness toward +Z. Curves are original geometry, not a downloaded logo.
 * Ford's historical photographs guide the swept mane, lowered muzzle, narrow
 * waist and folded gallop; the 1977 brochure guides its unframed grille use.
 */
export const MUSTANG_PONY_REFERENCE='https://www.fromtheroad.ford.com/eur/en/articles/2025/american-icon-mustang-freedom-for-generation';

// Drawing coordinates are deliberately kept readable. Positive drawing Y goes
// down; the converter below supplies Three's positive-up convention.
const outline=[
  ['M',60,184],['C',72,164,96,139,108,111],
  ['C',116,95,131,88,143,77],
  ['Q',145,48,154,20],['Q',164,23,164,57],
  ['L',178,61],['L',189,48],['L',191,66],
  // Small swept tufts keep the mane distinct from the long neck and back.
  ['Q',207,56,223,45],['Q',220,62,208,72],
  ['Q',242,59,264,58],['Q',257,73,242,81],
  ['Q',284,68,306,72],['Q',290,90,273,98],
  ['Q',316,86,334,93],['Q',316,108,300,113],
  ['C',345,130,385,131,426,127],
  ['C',490,121,529,108,570,113],
  ['C',622,117,652,143,686,157],
  // The Mustang II tail trails mostly horizontally, ending in a fine upsweep.
  ['C',727,167,765,146,803,150],
  ['C',861,156,912,160,966,138],['Q',975,134,980,127],
  ['C',975,150,963,162,945,167],
  ['C',911,187,869,177,834,181],
  ['C',785,189,748,179,713,184],
  ['Q',698,186,686,197],
  // Near hind leg: strong haunch, long diagonal cannon and a separate hoof.
  ['C',670,231,634,262,603,283],
  ['C',571,307,540,333,508,356],
  ['L',483,377],['Q',467,388,447,384],['L',436,379],
  ['Q',441,368,455,364],['L',479,351],
  ['C',505,326,532,303,551,277],['Q',571,250,578,228],
  ['C',535,247,496,260,447,260],['Q',410,262,383,254],
  // Near foreleg folds back under the chest, with a small squared hoof.
  ['Q',380,280,395,299],['L',413,321],['L',430,335],
  ['Q',438,342,435,350],['L',429,359],['L',411,356],
  ['Q',400,350,393,343],['L',365,321],
  ['Q',344,301,331,273],
  // Far foreleg is separated by the open notch ahead of the near foreleg.
  ['L',311,298],['Q',298,312,279,316],['L',250,318],
  ['L',239,310],['Q',239,302,247,291],['L',267,263],
  ['Q',279,246,281,228],
  ['C',271,197,252,176,230,158],['Q',216,146,199,140],
  // Cheek, jaw and long tapered muzzle make this a horse, rather than a deer.
  ['Q',184,159,161,168],['L',133,178],
  ['Q',117,187,104,200],['Q',94,208,82,205],
  ['L',67,200],['Q',62,194,60,184],['Z'],
];

// The fourth leg sits just behind the relief of the nearer hind leg. Its hoof
// remains separately visible in the negative space below the belly.
const farHind=[
  ['M',574,212],['C',559,242,533,267,508,283],
  ['L',467,309],['L',449,315],['Q',437,320,435,330],
  ['L',450,337],['L',471,334],['Q',483,329,489,320],
  ['L',536,297],['C',569,278,596,256,612,232],['Z'],
];

function makeShape(THREE,commands,point){
  const shape=new THREE.Shape();
  for(const [command,...a] of commands){
    if(command==='Z'){shape.closePath();continue;}
    const p=[];for(let i=0;i<a.length;i+=2)p.push(...point(a[i],a[i+1]));
    if(command==='M')shape.moveTo(...p);
    else if(command==='L')shape.lineTo(...p);
    else if(command==='Q')shape.quadraticCurveTo(...p);
    else shape.bezierCurveTo(...p);
  }
  return shape;
}

/** Local geometry parts for a left-facing, shallow chromed metal emblem.
 * Returned geometry is independent of DOM/canvas and uses no external asset.
 * The caller supplies existing chrome/etched materials and the mounting pose.
 */
export function makeMustangPonyParts(THREE,{width=.214,detail=true}={}){
  const scale=width/920,point=(x,y)=>[(x-520)*scale,(205-y)*scale];
  const depth=width*.012,bevel=width*.0018,front=depth+bevel;
  const parts=[];
  function relief(name,commands,offset=0){
    const g=new THREE.ExtrudeGeometry(makeShape(THREE,commands,point),{
      depth,steps:1,curveSegments:detail?5:2,
      bevelEnabled:true,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,
    });
    g.translate(0,0,offset);g.computeBoundingBox();
    parts.push({name,geometry:g,tone:'chrome'});
  }
  relief('far hind leg and hoof',farHind,-width*.0015);
  relief('sculpted running pony silhouette',outline);

  if(detail){
    // Recess-like satin markings suggest the original die-cast facial detail.
    // They are tiny solid surfaces, not alpha decals or oversized black lines.
    for(const [name,x,y,rx,ry] of [['eye',137,120,4.2,3.0],['nostril',79,184,3.1,2.2]]){
      const p=point(x,y),g=new THREE.CircleGeometry(1,12);
      g.scale(rx*scale,ry*scale,1);g.translate(p[0],p[1],front+width*.00025);
      parts.push({name:name+' engraved impression',geometry:g,tone:'etched'});
    }
    // Three subtle sculpting lines separate the cheek, shoulder and haunch.
    // The body remains bright chrome; grooves occupy only a fraction of it.
    const grooves=[
      [[172,98],[187,116],[182,139],[165,153]],
      [[216,115],[266,140],[319,176],[340,239]],
      [[586,143],[602,172],[592,202],[579,218]],
    ];
    for(const [i,control] of grooves.entries()){
      const vectors=control.map(([x,y])=>new THREE.Vector3(...point(x,y),front+width*.00015));
      const curve=new THREE.CubicBezierCurve3(...vectors);
      const positions=[],uvs=[],indices=[],steps=10,halfWidth=width*.00105;
      for(let k=0;k<=steps;k++){
        const t=k/steps,p=curve.getPoint(t),v=curve.getTangent(t),w=halfWidth*Math.sin(Math.PI*t);
        const n=new THREE.Vector3(-v.y,v.x,0).normalize().multiplyScalar(w);
        positions.push(p.x+n.x,p.y+n.y,p.z,p.x-n.x,p.y-n.y,p.z);uvs.push(0,t,1,t);
        if(k<steps){const a=k*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
      parts.push({name:['cheek','shoulder','haunch'][i]+' fine engraved contour',geometry:g,tone:'etched'});
    }
  }
  return parts;
}
