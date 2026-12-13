/* Original, small bedroom models. The cap follows Jared's supplied photograph;
 * Mickey follows his requested familiar plush colors and silhouette. Neither
 * model downloads or includes the original private reference photograph.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export function buildChildhoodPersonalItems(THREE,site,plan,anchors={},supports=[]){
  const kit=createFurnishingKit(THREE,plan,'Childhood cap and Mickey plush');
  const byId=new Map(supports.map(item=>[item.id,item]));
  const requireSupport=id=>{
    const support=byId.get(id);if(!support)throw new Error(`Missing personal-item support ${id}`);return support;
  };
  const desk=requireSupport('child-north-desk'),drawers=requireSupport('child-drawers');
  const bedSupport=requireSupport('child-bed'),bed=anchors.bed;
  if(!bed)throw new Error('Personal items need the actual childhood bed anchor.');
  const fitted=[];
  const mats={
    navy:kit.material('Astros cap navy woven front and bill',0x202c43,{roughness:.96}),
    lining:kit.material('Astros cap dark navy underside and sweatband',0x151e30,{roughness:1,side:THREE.DoubleSide}),
    stitch:kit.material('Astros cap navy stitched seams',0x344057,{roughness:1}),
    mesh:kit.material('Astros cap open navy mesh back',0x263145,{roughness:1,side:THREE.DoubleSide,alphaTest:.5}),
    orange:kit.material('Astros cap orange embroidered star',0xe75125,{roughness:.94}),
    orangeEdge:kit.material('Astros cap darker orange stitched star edge',0xae3b23,{roughness:1}),
    white:kit.material('Astros cap warm white embroidered H',0xeeeade,{roughness:1}),
    black:kit.material('Mickey soft black plush',0x1b1b1c,{roughness:1}),
    cream:kit.material('Mickey warm cream cloth face',0xf0dfbc,{roughness:1}),
    glove:kit.material('Mickey white cotton gloves and buttons',0xf3eee2,{roughness:1}),
    red:kit.material('Mickey red cloth shorts',0xb72d2d,{roughness:1}),
    yellow:kit.material('Mickey soft golden yellow shoes',0xe5b72e,{roughness:1}),
    nose:kit.material('Mickey dark stitched eyes and nose',0x101112,{roughness:.72}),
  };
  // A procedural alpha weave leaves actual holes in the back of the cap. The
  // front stays solid, including when the cap is viewed from the underside.
  if(!mats.mesh.alphaMap){
    const size=64,data=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const a=(x+y)%8,b=(x-y+size)%8,thread=a<2||b<2;
      const index=(y*size+x)*4,value=thread?255:0;
      data.set([value,value,value,255],index);
    }
    const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
    texture.name='Procedural open cap mesh';texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(4,2);texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;
    mats.mesh.alphaMap=texture;mats.mesh.needsUpdate=true;
  }
  const v=values=>new THREE.Vector3(...values);
  function blob(parent,name,x,y,z,rx,ry,rz,material,segments=18){
    const mesh=kit.mesh(parent,name,new THREE.SphereGeometry(1,segments,12),material,x,y,z);
    mesh.scale.set(rx,ry,rz);return mesh;
  }
  function tube(parent,name,points,radius,material,segments=24,sides=6){
    return kit.mesh(parent,name,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v)),segments,radius,sides,false),material);
  }
  function surface(parent,name,point,columns,rows,material){
    const positions=[],uvs=[];
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const a=[col/columns,row/rows],b=[(col+1)/columns,row/rows];
      const c=[(col+1)/columns,(row+1)/rows],d=[col/columns,(row+1)/rows];
      for(const uv of [a,b,c,a,c,d]){positions.push(...point(...uv));uvs.push(...uv);}
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.computeVertexNormals();
    return kit.mesh(parent,name,geometry,material);
  }
  function fit(object,{x,z,surfaceY,supportId,support,facing}){
    object.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(object,true),center=bounds.getCenter(new THREE.Vector3());
    object.position.x+=x-center.x;object.position.z+=z-center.z;
    object.position.y+=plan.floorY+surfaceY-bounds.min.y;
    object.updateWorldMatrix(true,true);bounds.setFromObject(object,true);
    const size=bounds.getSize(new THREE.Vector3()),actualCenter=bounds.getCenter(new THREE.Vector3());
    const co=Math.abs(Math.cos(object.rotation.y)),si=Math.abs(Math.sin(object.rotation.y));
    fitted.push({id:object.userData.furnishingId,x:actualCenter.x,z:actualCenter.z,
      width:size.x*co+size.z*si,depth:size.x*si+size.z*co,height:size.y,bottom:surfaceY,yaw:object.rotation.y,
      supportId,support,supportSurfaceY:surfaceY,facingDirection:facing,
      placementOrigin:{x:object.position.x,y:object.position.y,z:object.position.z},
      footprint:[[bounds.min.x,bounds.min.z],[bounds.max.x,bounds.min.z],[bounds.max.x,bounds.max.z],[bounds.min.x,bounds.max.z]],
      geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
  }

  function buildCap(parent){
    const crown=(theta,phi,lift=0)=>[
      (.093+lift)*Math.sin(theta)*Math.sin(phi),.006+(.116+lift)*Math.cos(theta),
      (.098+lift)*Math.sin(theta)*Math.cos(phi)];
    const split=1.13;
    // Longitude followed by upward latitude winds the outward surface. The mesh
    // hemisphere is separate so its perforations never cut the solid front.
    surface(parent,'solid navy cap front panels',(u,t)=>crown((1-t)*Math.PI/2,-split+u*split*2),30,16,mats.navy);
    surface(parent,'perforated navy cap side and back panels',(u,t)=>crown((1-t)*Math.PI/2,split+u*(Math.PI*2-split*2)),44,16,mats.mesh);
    const brim=(u,t)=>{
      const side=u*2-1,round=Math.sqrt(Math.max(0,1-side*side));
      return [side*(.098+.004*Math.sin(t*Math.PI)),.004+.012*(1-side*side)-.001*t,
        (.045+.040*round)*(1-t)+(.075+.105*round)*t];
    };
    surface(parent,'curved navy cap bill top',(u,t)=>brim(u,1-t),36,8,mats.navy);
    surface(parent,'curved navy cap bill underside',(u,t)=>{const p=brim(u,t);p[1]-=.003;return p;},36,8,mats.lining);
    for(const t of [0,1])surface(parent,'bound curved bill edge',(u,h)=>{const p=brim(u,t);p[1]-=h*.003;return p;},36,1,mats.navy);
    for(const u of [0,1])surface(parent,'bound side of cap bill',(t,h)=>{const p=brim(u,t);p[1]-=h*.003;return p;},8,1,mats.navy);
    for(const t of [.20,.39,.58,.77,.94]){
      const points=Array.from({length:25},(_,i)=>{const p=brim(i/24,t);p[1]+=.0006;return p;});
      tube(parent,'curved parallel bill stitching',points,.00035,mats.stitch,32,4);
    }
    for(const phi of [-split,0,split,Math.PI]){
      const points=Array.from({length:19},(_,i)=>crown(.05+i/18*(Math.PI/2-.05),phi,.0006));
      tube(parent,'crown panel stitched seam',points,.00065,mats.stitch,24,5);
    }
    const band=Array.from({length:65},(_,i)=>[.092*Math.sin(i*Math.PI/32),.003,.097*Math.cos(i*Math.PI/32)]);
    tube(parent,'navy inner sweatband resting rim',band,.003,mats.lining,72,6);
    blob(parent,'navy fabric covered top button',0,.123,0,.007,.004,.007,mats.navy,16);
    const frontZ=(x,y)=>.098*Math.sqrt(Math.max(.05,1-(x/.093)**2-((y-.006)/.116)**2));
    function badge(name,points,mat,lift){
      const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
      const flat=new THREE.ShapeGeometry(shape,12),triangles=flat.toNonIndexed(),source=triangles.attributes.position,vertices=[];
      // Small triangles conform the full embroidery to the dome, including
      // its middle. Only moving outline vertices would bury the star's center.
      function subdivide(a,b,c,depth){
        if(!depth){for(const [x,y]of [a,b,c])vertices.push(x,y,frontZ(x,y)+lift);return;}
        const midpoint=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
        const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
        subdivide(a,ab,ca,depth-1);subdivide(ab,b,bc,depth-1);subdivide(ca,bc,c,depth-1);subdivide(ab,bc,ca,depth-1);
      }
      for(let i=0;i<source.count;i+=3)subdivide([source.getX(i),source.getY(i)],[source.getX(i+1),source.getY(i+1)],[source.getX(i+2),source.getY(i+2)],3);
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      flat.dispose();triangles.dispose();
      geometry.computeVertexNormals();kit.mesh(parent,name,geometry,mat);
    }
    const star=scale=>Array.from({length:10},(_,i)=>{
      const angle=Math.PI/2+.12+i*Math.PI/5,radius=(i%2?.0175:.041)*scale;
      return [Math.cos(angle)*radius*1.10,.062+Math.sin(angle)*radius];
    });
    badge('orange star embroidered outline',star(1.045),mats.orangeEdge,.0010);
    badge('slanted orange five point Astros star',star(1),mats.orange,.0015);
    const h=[[-.022,.025],[-.004,.025],[-.004,.020],[-.009,.020],[-.009,.004],[.009,.004],[.009,.020],[.004,.020],[.004,.025],[.022,.025],[.022,.020],[.017,.020],[.017,-.020],[.022,-.020],[.022,-.025],[.004,-.025],[.004,-.020],[.009,-.020],[.009,-.004],[-.009,-.004],[-.009,-.020],[-.004,-.020],[-.004,-.025],[-.022,-.025],[-.022,-.020],[-.017,-.020],[-.017,.020],[-.022,.020]];
    badge('white serif H over orange star',h.map(([x,y])=>[x+y*.05,.062+y]),mats.white,.0022);
  }

  // The two north-wall pieces replace one another between eras. Their common
  // clear corner keeps one cap supported without duplicating it in either year.
  const west=Math.max(desk.x-desk.width/2,drawers.x-drawers.width/2);
  const south=Math.min(desk.z+desk.depth/2,drawers.z+drawers.depth/2);
  const capCenter={x:west+.18,z:south-.14};
  for(const [year,support,id]of [[1981,drawers,'child-astros-cap-1981'],[1987,desk,'child-astros-cap']]){
    const surfaceY=support.bottom+support.height;
    const cap=kit.item({id,name:'Navy Houston Astros mesh-back cap',roomId:'child',x:capCenter.x,z:capCenter.z,
      width:.21,depth:.28,height:.13,bottom:surfaceY,yaw:0,eras:[year],category:'detail',symbol:'keepsake',collide:false,
      photoReference:'IMG_0262.webp',supportId:support.id,supportSurfaceY:surfaceY,
      appearance:'Navy solid front, open navy mesh back, curved stitched bill, orange star and white serif H',
      eraBasis:'The cap is requested as a childhood belonging; its exact date and resting place are inferred.',
      notes:'On the clear front-left corner of the north furniture, with the bill, H and orange star facing south into the room. Its navy fabric, mesh back and embroidered star/H follow the supplied cap photograph.'});
    buildCap(cap);fit(cap,{...capCenter,surfaceY,supportId:support.id,support:year===1981?'north drawer chest top':'north walnut desk top',facing:'south'});
  }

  const plushCenter={x:bed.x-.27,z:bed.z+.16};
  const plush=kit.item({id:'child-mickey-plush',name:'Little seated Mickey Mouse plush',roomId:'child',
    ...plushCenter,width:.18,depth:.22,height:.285,bottom:bed.topY,yaw:-Math.PI/2,eras:[1987],category:'detail',symbol:'plush',collide:false,
    supportId:bedSupport.id,supportSurfaceY:bed.topY,
    appearance:'Round black ears and head, cream face, red shorts with two white buttons, white gloves and yellow shoes',
    notes:'A little relaxed stuffed Mickey sits on the west side of the yellow mattress, facing into the room. Size and placement are inferred from the request. He is absent from the 1981 nursery and empty 2026 house.'});
  blob(plush,'Mickey soft black seated torso',0,.120,-.008,.047,.067,.034,mats.black);
  for(const side of [-1,1]){
    blob(plush,'Mickey red shorts rounded leg',side*.024,.063,.006,.031,.036,.037,mats.red);
    blob(plush,'Mickey black seated leg',side*.032,.031,.043,.016,.019,.031,mats.black,14);
    blob(plush,'Mickey oversized soft yellow shoe',side*.036,.025,.078,.032,.025,.051,mats.yellow);
    blob(plush,'Mickey white shorts button',side*.022,.071,.044,.007,.010,.0027,mats.glove,14);
    tube(plush,'Mickey relaxed black arm',[[side*.039,.145,-.008],[side*.066,.119,.001],[side*.075,.085,.023]],.011,mats.black,18,8);
    blob(plush,'Mickey white glove cuff',side*.075,.084,.024,.015,.009,.015,mats.glove,14);
    const glove=blob(plush,'Mickey soft white mitten glove',side*.076,.063,.034,.023,.027,.020,mats.glove,16);glove.rotation.z=side*.18;
    blob(plush,'Mickey white glove thumb',side*.059,.067,.046,.010,.015,.010,mats.glove,12);
    for(const offset of [-.006,0,.006])tube(plush,'Mickey glove stitched finger line',[[side*.076+offset,.065,.053],[side*.076+offset,.051,.052]],.00065,mats.nose,4,4);
  }
  blob(plush,'Mickey round black plush head',0,.202,-.004,.059,.059,.051,mats.black,24);
  for(const side of [-1,1]){
    blob(plush,'Mickey round black mouse ear',side*.049,.252,-.014,.034,.034,.014,mats.black,22);
    blob(plush,'Mickey cream upper face lobe',side*.022,.212,.038,.030,.041,.019,mats.cream,20);
  }
  blob(plush,'Mickey cream rounded cheeks and muzzle',0,.180,.047,.047,.030,.025,mats.cream,22);
  for(const side of [-1,1]){
    blob(plush,'Mickey tall white eye',side*.019,.219,.056,.011,.023,.005,mats.glove,16);
    blob(plush,'Mickey small black oval pupil',side*.018,.217,.060,.0045,.010,.0024,mats.nose,14);
    blob(plush,'Mickey tiny eye glint',side*.018-.001,.222,.062,.0013,.002,.0007,mats.glove,8);
  }
  blob(plush,'Mickey soft black oval nose',0,.194,.074,.015,.010,.013,mats.nose,18);
  tube(plush,'Mickey friendly stitched smile',[[-.025,.180,.067],[-.017,.166,.073],[0,.160,.075],[.017,.166,.073],[.025,.180,.067]],.0015,mats.nose,22,6);
  tube(plush,'Mickey soft tail resting behind him',[[0,.053,-.034],[.025,.024,-.063],[.064,.007,-.072],[.079,.007,-.056]],.003,mats.black,22,6);
  fit(plush,{...plushCenter,surfaceY:bed.topY,supportId:bedSupport.id,support:'yellow bed mattress',facing:'west'});

  const result=kit.finish();
  for(const record of fitted)Object.assign(result.items.find(item=>item.id===record.id),record);
  result.group.userData={...result.group.userData,referencePhoto:'IMG_0262.webp',privatePhotoEmbedded:false,
    capPlacement:'Shared clear front-left corner of the 1981 drawer chest and 1987 desk',mickeyPlacement:'West side of the 1987 yellow mattress'};
  return {...result,notes:[
    'The navy Astros cap follows IMG_0262.webp: solid cloth front, open mesh back, curved stitched bill and orange star with a white H. Its resting position and childhood availability are inferred. It stays on a real furniture top in each historical era.',
    'The little Mickey plush is an original 28.6 cm seated model on the 1987 yellow bed. It faces west into the room, clear of the other toys and the pillow. No Mickey remains in the earlier crib layout or in 2026.',
  ]};
}
