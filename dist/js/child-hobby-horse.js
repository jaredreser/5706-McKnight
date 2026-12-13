/* Pale plush stick horse from IMG_0279.jpeg. The video has a strong green
 * cast, so the fabric is interpreted as warm gray-white rather than green.
 * Local +Z is the muzzle; the gentle sideways lean rests it toward the wall.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildHobbyHorse(THREE,plan,{x=7.28,z=-4.63,yaw=-Math.PI/2,eras=[1987]}={}){
  const kit=createFurnishingKit(THREE,plan,'Childhood plush hobby horse');
  const cloth=kit.material('Hobby horse pale gray-white plush',0xdad8cd,{roughness:.98,wood:false});
  const muzzle=kit.material('Hobby horse soft warm gray muzzle',0xcac5b9,{roughness:.98,wood:false});
  const innerEar=kit.material('Hobby horse muted linen ear lining',0xbfb7a7,{roughness:1,wood:false});
  const seam=kit.material('Hobby horse pale stitched seam',0xb2ac9f,{roughness:1,wood:false});
  const mane=kit.material('Hobby horse charcoal yarn mane',0x37352f,{roughness:1,wood:false});
  const strap=kit.material('Hobby horse faded tan bridle and reins',0x9d8f74,{roughness:.94,wood:false});
  const eye=kit.material('Hobby horse small dark eyes',0x272824,{roughness:.30,wood:false});
  const glint=kit.material('Hobby horse tiny eye reflection',0xece7d9,{roughness:.30,wood:false});
  const poleWood=kit.material('Hobby horse smooth wooden pole',0x9c764a,{roughness:.67,wood:true});
  const p=kit.item({id:'child-hobby-horse',name:'Pale plush horse on a wooden pole',roomId:'child',
    x,z,yaw,width:.24,depth:.32,height:.96,bottom:.006,eras,collide:false,category:'toy',symbol:'toy',
    sourcePhoto:'IMG_0279.jpeg',supportId:'child-photo-carpet',support:'bedroom carpet near the north wall',
    notes:'Jared identified this as his horse pole toy. The supplied video frame guides its pale padded head, projecting muzzle, pointed ears, dark mane and wooden stick. Fine stitching, reverse side and exact dimensions are reconstructed; the green video cast is not treated as the toy fabric color.'});
  const lean=new THREE.Group();lean.name='Horse and pole leaning gently toward the wall';
  lean.position.set(.083,0,-.020);lean.rotation.z=.12;p.add(lean);

  function oval(parent,name,mat,px,py,pz,rx,ry,rz,segments=16){
    const g=new THREE.SphereGeometry(1,segments,Math.max(6,segments-6));
    const a=g.attributes.position;
    if(mat===cloth||mat===muzzle||mat===mane){
      for(let i=0;i<a.count;i++){
        const u=a.getX(i),v=a.getY(i),w=a.getZ(i);
        const grain=1+.014*Math.sin(u*13+v*5)*Math.cos(w*11-v*7);
        a.setXYZ(i,u*grain,v*grain,w*grain);
      }
      g.computeVertexNormals();
    }
    const o=kit.mesh(parent,name,g,mat,px,py,pz);o.scale.set(rx,ry,rz);return o;
  }
  function curve(parent,name,points,r,mat,steps=18){
    return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),steps,r,5,false),mat);
  }

  // A plain wooden stick disappears into the soft lower neck. Its rounded
  // end touches the carpet; there are no wheels, rockers or invented handles.
  kit.cylinder(lean,'Long polished wooden hobby-horse stick',.010,.012,.674,0,.351,0,poleWood,14);
  oval(lean,'Rounded wooden pole end',poleWood,0,.014,0,.012,.014,.012,12);

  // Rounded side profile extruded through the head, with a padded cheek.
  // This retains the toy's recognizable neck/jaw/muzzle silhouette in 3D.
  const profile=new THREE.Shape();
  profile.moveTo(-.084,.555);profile.quadraticCurveTo(-.025,.537,.028,.563);
  profile.quadraticCurveTo(.054,.600,.047,.649);profile.lineTo(.042,.688);
  profile.quadraticCurveTo(.094,.666,.133,.683);
  profile.quadraticCurveTo(.156,.697,.146,.733);
  profile.quadraticCurveTo(.143,.756,.104,.771);
  profile.quadraticCurveTo(.063,.786,.040,.819);
  profile.quadraticCurveTo(.006,.876,-.046,.862);
  profile.quadraticCurveTo(-.108,.847,-.109,.789);
  profile.quadraticCurveTo(-.111,.725,-.091,.676);
  profile.quadraticCurveTo(-.081,.613,-.084,.555);profile.closePath();
  const headGeometry=new THREE.ExtrudeGeometry(profile,{depth:.088,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:3,curveSegments:10});
  headGeometry.translate(0,0,-.044);headGeometry.rotateY(-Math.PI/2);
  kit.mesh(lean,'Soft three-dimensional horse head and neck',headGeometry,cloth);
  for(const side of [-1,1]){
    oval(lean,'Padded horse cheek',cloth,side*.028,.754,-.012,.046,.070,.059,18);
    oval(lean,'Soft short horse muzzle',muzzle,side*.023,.710,.108,.038,.035,.040,16);
    oval(lean,'Small stitched horse nostril',seam,side*.057,.723,.117,.0025,.0045,.006,10);
    oval(lean,'Dark horse eye',eye,side*.062,.803,.015,.0045,.008,.009,12);
    oval(lean,'Tiny horse eye catchlight',glint,side*.066,.806,.018,.0015,.002,.002,8);
    curve(lean,'Short stitched horse mouth',[[side*.055,.690,.094],[side*.053,.686,.119],[side*.046,.690,.138]],.0014,seam,10);
    curve(lean,'Fine neck seam',[[side*.047,.571,-.033],[side*.050,.639,-.019],[side*.058,.711,-.015],[side*.064,.770,-.018]],.0011,seam,16);
    curve(lean,'Light cheek bridle',[[side*.060,.818,-.006],[side*.063,.771,.033],[side*.058,.728,.104]],.0026,strap,15);

    const ear=new THREE.Group();ear.name='Pointed soft horse ear';ear.position.set(side*.035,.851,-.047);ear.rotation.z=-side*.10;lean.add(ear);
    const earShape=[[0,0],[.014,.004],[.020,.020],[.017,.047],[.009,.077],[0,.097]];
    const outer=kit.mesh(ear,'Pale tapered plush ear',new THREE.LatheGeometry(earShape.map(v=>new THREE.Vector2(...v)),12),cloth);
    outer.scale.z=.65;
    oval(ear,'Inset linen ear lining',innerEar,0,.043,.011,.010,.031,.003,12);
  }

  // A narrow shaggy mane follows the back of the neck, as in the video.
  for(let i=0;i<10;i++){
    const yy=.575+i*.029,zz=-.097-(i<7?.010:-(i-6)*.012);
    oval(lean,'Dark yarn mane tuft',mane,0,yy,zz,.033,.024,.018,10);
    curve(lean,'Loose dark mane threads',[[-.020,yy+.010,zz-.008],[0,yy+.019,zz-.020],[.022,yy+.006,zz-.016]],.0018,mane,7);
  }
  for(let i=0;i<4;i++){
    curve(lean,'Short dark forelock',[[i*.009-.014,.861,-.042],[i*.009-.012,.885,-.020],[i*.008-.011,.861,.003]],.003,mane,8);
  }
  curve(lean,'Faded linen noseband',[[-.057,.707,.127],[-.053,.734,.120],[0,.750,.107],[.053,.734,.120],[.057,.707,.127]],.0028,strap,20);
  curve(lean,'Loose loop of hobby-horse reins',[[.060,.730,.102],[.072,.562,.104],[.041,.417,.052],[-.038,.412,.048],[-.066,.560,.090],[-.060,.730,.102]],.003,strap,28);

  // Account for the small lean before batching so the stick stays on the
  // carpet rather than floating or sinking into it.
  p.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(p);
  lean.position.y+=plan.floorY+.006-bounds.min.y;
  const result=kit.finish();
  const item=result.items.find(i=>i.id==='child-hobby-horse');
  item.height=item.geometryBounds.max[1]-item.geometryBounds.min[1];
  result.group.userData={...result.group.userData,sourcePhoto:'IMG_0279.jpeg',horseFacing:'local +Z',referenceTreatment:'Pale plush head modeled in three dimensions; no photo billboard.'};
  return result;
}
