/* Child-sized Ernie and Bert slippers from Jared's supplied reference.
 * Sculpted cloth shoes with recessed openings, rather than image cutouts.
 * Dimensions and the unseen soles are estimates; local +Z is the toe.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildCharacterSlippers(THREE,plan,{x=6.30,z=-3.15,yaw=-Math.PI/2,eras=[1987]}={}){
  const kit=createFurnishingKit(THREE,plan,'Ernie and Bert bedroom slippers');
  const cloth=(name,color)=>kit.material('Character slipper '+name,color,{roughness:.98,wood:false});
  const cream=cloth('cream fleece lining',0xe9ddbd),sole=cloth('cream sewn sole',0xcbbd9b),
    inner=cloth('recessed fleece footbed',0xc5b794),orange=cloth('Ernie orange plush',0xef8b18),
    yellow=cloth('Bert yellow plush',0xf0cc2e),red=cloth('Ernie red nose and collar',0xc83e31),
    blue=cloth('Bert blue knitted collar',0x4e6da3),noseOrange=cloth('Bert orange nose',0xe58215),
    black=cloth('black yarn hair and pupils',0x1f1b18),white=cloth('white felt eyes',0xf3ede0),
    mouth=cloth('burgundy smile embroidery',0x762a24),tongue=cloth('pink tongue embroidery',0xc66c66);

  function ellipsoid(parent,name,mat,px,py,pz,rx,ry,rz,segments=16,rings=10){
    const g=new THREE.SphereGeometry(1,segments,rings);
    const mesh=kit.mesh(parent,name,g,mat,px,py,pz);mesh.scale.set(rx,ry,rz);return mesh;
  }
  function tube(parent,name,mat,points,radius=.002,segments=32,closed=false){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed);
    return kit.mesh(parent,name,new THREE.TubeGeometry(curve,segments,radius,5,closed),mat);
  }
  function stripedMaterial(bert){
    const mat=cloth(bert?'Bert lengthwise striped upper':'Ernie crosswise striped upper',bert?0x72965d:0xb95036);
    if(mat.map||typeof document==='undefined')return mat;
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;
    const c=canvas.getContext('2d');if(!c)return mat;
    const colors=bert?['#5273a7','#729447','#e78425','#e4b63b','#ca4d3c']:['#c34534','#4d6c9d','#e5b940'];
    const length=bert?canvas.width:canvas.height,band=bert?12:26;
    for(let p=0;p<length;p+=band){
      c.fillStyle=colors[Math.floor(p/band)%colors.length];
      if(bert)c.fillRect(p,0,band,canvas.height);else c.fillRect(0,p,canvas.width,band);
    }
    // Fine knitted variation, generated independently of the photograph.
    for(let py=0;py<canvas.height;py+=3)for(let px=0;px<canvas.width;px+=3){
      c.fillStyle=(px+py)%2?'rgba(255,245,214,.14)':'rgba(50,32,21,.12)';
      c.fillRect(px,py,1,2);
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    map.name=bert?'Bert longitudinal knit stripes':'Ernie horizontal knit stripes';
    mat.map=map;mat.color.setHex(0xffffff);mat.needsUpdate=true;return mat;
  }
  function ringShell(parent,name,mat,rings){
    const positions=[],uvs=[],indices=[],count=40;
    for(const [rx,rz,centerZ,height,slope=0] of rings)for(let i=0;i<count;i++){
      const angle=i*Math.PI*2/count,px=Math.sin(angle)*rx,pz=centerZ+Math.cos(angle)*rz;
      positions.push(px,height+slope*Math.cos(angle),pz);
      uvs.push((px+.073)/.146,(pz+.13)/.26);
    }
    for(let row=0;row<rings.length-1;row++)for(let i=0;i<count;i++){
      const j=(i+1)%count,a=row*count+i,b=row*count+j,c=(row+1)*count+i,d=(row+1)*count+j;
      indices.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();
    return kit.mesh(parent,name,g,mat);
  }
  function facePatch(parent,name,shape,mat,rx,ry,rz,offset=.0015){
    const g=new THREE.ShapeGeometry(shape,12),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const px=v.getX(i),py=v.getY(i),surface=rz*Math.sqrt(Math.max(.035,1-(px/rx)**2-(py/ry)**2));
      v.setZ(i,surface+offset);
    }
    g.computeVertexNormals();return kit.mesh(parent,name,g,mat);
  }
  function addFace(parent,bert){
    const head=new THREE.Group();head.name=bert?'Upward-facing Bert slipper toe':'Upward-facing Ernie slipper toe';
    head.position.set(0,.062,bert?.060:.068);head.rotation.x=-1.05;parent.add(head);
    const plush=bert?yellow:orange,rx=bert?.051:.055,ry=bert?.051:.045,rz=.027;
    ellipsoid(head,bert?'Long yellow Bert face':'Round orange Ernie face',plush,0,0,0,rx,ry,rz,20,12);
    for(const side of [-1,1]){
      ellipsoid(head,'Rounded plush ear',plush,side*.060,-.002,-.001,.010,.015,.010,12,8);
      ellipsoid(head,'White felt eye',white,side*.017,.014,.025,.014,.015,.006,14,8);
      ellipsoid(head,'Small black pupil',black,side*.016,.016,.031,.0056,.0062,.0024,12,7);
    }
    ellipsoid(head,bert?'Long orange Bert nose':'Round red Ernie nose',bert?noseOrange:red,0,-.003,.040,
      bert?.014:.019,bert?.025:.018,.018,16,10);
    const smile=new THREE.Shape();
    smile.moveTo(-.038,-.011);smile.quadraticCurveTo(0,-.025,.038,-.011);
    smile.quadraticCurveTo(.027,-.041,0,-.041);smile.quadraticCurveTo(-.027,-.041,-.038,-.011);
    facePatch(head,'Curved embroidered open smile',smile,mouth,rx,ry,rz);
    const pink=new THREE.Shape();
    pink.moveTo(-.013,-.026);pink.quadraticCurveTo(0,-.030,.013,-.026);
    pink.lineTo(.012,-.033);pink.quadraticCurveTo(0,-.041,-.012,-.033);pink.closePath();
    facePatch(head,'Pink stitched tongue inside smile',pink,tongue,rx,ry,rz,.0022);
    if(bert){
      tube(head,'Bert connected black eyebrow',black,[[-.035,.031,.017],[-.022,.036,.021],[0,.037,.023],[.022,.036,.021],[.035,.031,.017]],.0044,24);
      ellipsoid(head,'Bert black hair base',black,0,.046,.001,.024,.012,.014,12,7);
      for(let i=0;i<9;i++){
        const px=(i-4)*.0052,height=.033+.008*Math.cos(i*1.7);
        const tuft=kit.mesh(head,'Bert upright yarn tuft',new THREE.CylinderGeometry(.0008,.0042,height,5),black,px,.053+height/2,.002+(i%2)*.005);
        tuft.rotation.z=-(i-4)*.055;
      }
    }else{
      ellipsoid(head,'Ernie black mop of hair',black,0,.039,.002,.048,.014,.019,16,8);
      for(let i=0;i<11;i++){
        const px=(i-5)*.0084,py=.042+.008*Math.cos(i*.83);
        const tuft=ellipsoid(head,'Ernie tousled yarn lock',black,px,py,.008+(i%3)*.004,.0095,.015,.010,10,6);
        tuft.rotation.z=-(i-5)*.12;
      }
    }
  }
  for(const [index,bert] of [false,true].entries()){
    const offset=index===0?-.079:.079,co=Math.cos(yaw),si=Math.sin(yaw);
    const slipper=kit.item({id:bert?'child-bert-slipper':'child-ernie-slipper',name:bert?'Bert plush slipper':'Ernie plush slipper',
      roomId:'child',x:x+co*offset,z:z-si*offset,yaw,width:.144,depth:.26,height:.14,bottom:.006,
      category:'detail',symbol:'footwear',collide:false,eras,supportId:'child-photo-carpet',
      sourceImage:'11E554C2-9DCF-4AE3-9AF6-BCD20997484F(1).webp',
      notes:'One of the supplied Ernie and Bert slippers, modeled as a small hollow fleece-lined shoe with a raised character face, striped fabric and sewn cream sole. Child-sized dimensions and exact placement beside the bed are estimated.'});
    ellipsoid(slipper,'Soft cream oval slipper sole',sole,0,.007,0,.066,.007,.121,20,8);
    ringShell(slipper,'Striped knitted slipper upper',stripedMaterial(bert),[
      [.063,.119,0,.013],[.062,.116,0,.041,.010],[.045,.060,-.047,.058,-.004],
    ]);
    ringShell(slipper,'Recessed cream fleece lining',cream,[
      [.043,.058,-.047,.058,-.004],[.036,.051,-.047,.046],[.032,.046,-.047,.020],
    ]);
    const footbed=kit.mesh(slipper,'Visible inner footbed below open collar',new THREE.CircleGeometry(1,28),inner,0,.020,-.047);
    footbed.rotation.x=-Math.PI/2;footbed.scale.set(.033,.047,1);
    const collar=Array.from({length:40},(_,i)=>{const a=i*Math.PI/20;return[Math.sin(a)*.045,.059-.004*Math.cos(a),-.047+Math.cos(a)*.060];});
    tube(slipper,bert?'Blue knitted open collar':'Red knitted open collar',bert?blue:red,collar,.0038,40,true);
    const seam=Array.from({length:36},(_,i)=>{const a=i*Math.PI/18;return[Math.sin(a)*.064,.011,Math.cos(a)*.120];});
    tube(slipper,'Fine cream sole piping',cream,seam,.0012,36,true);
    addFace(slipper,bert);
  }
  const result=kit.finish();
  result.group.userData={...result.group.userData,reference:'11E554C2-9DCF-4AE3-9AF6-BCD20997484F(1).webp',
    pairedCharacters:['Ernie','Bert'],floorSupported:true,originalPhotoUsedAsTexture:false};
  return result;
}
