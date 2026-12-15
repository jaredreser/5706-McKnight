/* Generic, photo-informed McKnight Street context. Original procedural assets;
 * no surveyed neighboring footprints or historical addresses are asserted.
 * Historical buildings and trees are rendered through the monochrome property
 * filter. Their natural materials become visible in the unlocked 2026 view.
 */
import {addStreetCorner,closeDogYard} from './mcknight-corner.js';
import {landscapeEra} from './landscape-growth.js';
import {buildSleepingLabrador} from './sleeping-labrador.js';
import {buildNeighborhoodDetails} from './neighborhood-details.js';
export function buildNeighborhood(THREE,site,mats={}){
  const group=new THREE.Group();group.name='McKnight neighborhood context';group.userData.monochrome=true;
  const Y=site.yardHeight??.15,config=site.neighborhood,colliders=[],buildings=[],trees=[],shrubs=[],vegetation=[];
  if(!config)return{group,colliders,metadata:{buildings,trees,status:'No neighborhood layout configured'}};
  let seed=570614;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  function texture(kind){
    if(typeof document==='undefined')return null;
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');if(!c)return null;
    c.fillStyle=kind==='brick'?'#b6b6b6':kind==='roof'?'#747474':'#939393';c.fillRect(0,0,256,256);
    if(kind==='brick'){
      for(let row=0;row<8;row++)for(let col=-1;col<4;col++){const value=145+Math.floor(random()*29);c.fillStyle=`rgb(${value},${value},${value})`;c.fillRect(col*86+(row%2)*43+1,row*32+2,83,28);}
    }else if(kind==='roof'){
      for(let row=0;row<16;row++)for(let col=-1;col<7;col++){const value=93+Math.floor(random()*34);c.fillStyle=`rgb(${value},${value},${value})`;c.fillRect(col*43+(row%2)*21,row*16+1,41,14);}
    }else{
      for(let i=0;i<120;i++){const value=70+Math.floor(random()*60);c.strokeStyle=`rgba(${value},${value},${value},.28)`;c.lineWidth=.5+random()*2;c.beginPath();const x=random()*256;c.moveTo(x,0);for(let y=0;y<=256;y+=16)c.lineTo(x+Math.sin(y*.04+i)*3,y);c.stroke();}
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;return map;
  }
  const material=(name,color,options={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.86,...options});m.name=name;m.userData={monochrome:true};return m;};
  const brick=material('Neighbor warm brick',0xd5baa5,{map:texture('brick')});if(!brick.map)brick.color.setHex(0xb98c73);
  const roof=material('Neighbor weathered gray shingles',0xb5b6b0,{map:texture('roof'),side:THREE.DoubleSide});if(!roof.map)roof.color.setHex(0x777970);
  const trim=material('Neighbor pale cream trim',0xe1ded1,{roughness:.72,side:THREE.DoubleSide});
  const siding=material('Neighbor pale blue green siding',0xc3d0cc,{side:THREE.DoubleSide});
  const glass=material('Neighbor blue gray window glass',0x607b7c,{roughness:.34,metalness:.15});
  const dark=material('Neighbor green shutters and recesses',0x4b5e54),concrete=material('Neighbor porch foundations',0xb2ad9c);
  const bark=material('Neighbor gray brown oak bark',0xb6a38c,{map:texture('bark'),roughness:1});if(!bark.map)bark.color.setHex(0x716451);
  // Keep the earlier inferred neighbor pines in dedicated batches. The new
  // 1981 photo places that three-tree group on the family's own front lawn.
  const pineBark=bark.clone();pineBark.name='Neighbor inferred pine bark';
  const leaf=material('Neighbor green oak leaf clusters',0x5f7a4b,{roughness:1});
  const leafDetail=material('Neighbor airy green leaf silhouettes',0x6e8a52,{roughness:1,side:THREE.DoubleSide});
  const pineLeaf=material('Neighbor photographed green pine foliage',0x4b6942,{roughness:1});
  const pineNeedles=material('Neighbor fine green pine needle sprays',0x688151,{roughness:1,side:THREE.DoubleSide});
  const metal=material('Neighbor gray street furniture',0x9a9a9a,{roughness:.52,metalness:.4});
  const rearFenceWood=material('Neighbor weathered cedar garden fences',0x92795e,{roughness:.96});
  const batches=new Map(),matrix=new THREE.Matrix4(),dummy=new THREE.Object3D(),growthBatches=[],growthInstances=[],inferredPineMeshes=[];
  let activeVegetation=null,activeRearContext=null;
  // An oak's trunk and sprays grow about the same anchor. Group them
  // spatially so the whole street need not draw through a small window.
  function grove(root){
    const [x,,z]=root.anchor;
    return Math.floor((x+12)/42)+','+Math.floor((z+10)/28);
  }
  function addGeometry(geometry,mat,label,transform=null){
    const g=geometry.clone();if(transform)g.applyMatrix4(transform);
    if(!g.attributes.normal)g.computeVertexNormals();
    const p=g.attributes.position,n=g.attributes.normal,uv=[];
    for(let i=0;i<p.count;i++){
      const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
      uv.push((nx>nz?p.getZ(i):p.getX(i))/(mat===brick?.92:1),ny>.8?p.getZ(i):(p.getY(i)/(mat===brick?.60:1)));
    }
    const key=mat===bark&&activeVegetation?'oak:'+grove(activeVegetation):mat;
    if(!batches.has(key))batches.set(key,{mat,positions:[],normals:[],uvs:[],indices:[],parts:[],growthRanges:[],rearContextRanges:[]});
    const b=batches.get(key);if(activeVegetation)b.growthRanges.push({start:b.positions.length/3,count:p.count,root:activeVegetation});
    if(activeRearContext)b.rearContextRanges.push({id:activeRearContext,start:b.positions.length/3,count:p.count});
    // Keep the original shared vertices within each primitive. Growth
    // and era ranges above still index vertices, independent of triangles.
    const offset=b.positions.length/3,count=g.index?.count??p.count;
    for(let i=0;i<count;i++)b.indices.push(offset+(g.index?g.index.getX(i):i));
    b.positions.push(...p.array);b.normals.push(...n.array);b.uvs.push(...uv);b.parts.push(label);g.dispose();geometry.dispose();
  }
  function box(name,w,h,d,x,y,z,mat=trim,yaw=0){
    dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(1,1,1);dummy.updateMatrix();addGeometry(new THREE.BoxGeometry(w,h,d),mat,name,dummy.matrix);
  }
  function faces(name,vertices,indices,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();addGeometry(g,mat,name);}
  function collider(id,name,x0,x1,z0,z1,y0,y1,type){colliders.push({name,itemId:id,type,enabled:true,minX:x0,maxX:x1,minZ:z0,maxZ:z1,minY:y0,maxY:y1});}
  function curvedLimb(name,points,r0,r1,segments=8,radial=7,mat=bark){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),frames=curve.computeFrenetFrames(segments,false),positions=[],indices=[];
    for(let i=0;i<=segments;i++){
      const t=i/segments,p=curve.getPoint(t),r=r0+(r1-r0)*t;
      for(let j=0;j<radial;j++){const a=j*Math.PI*2/radial,v=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r);positions.push(v.x,v.y,v.z);}
    }
    for(let i=0;i<segments;i++)for(let j=0;j<radial;j++){const a=i*radial+j,b=i*radial+(j+1)%radial,c=a+radial,d=b+radial;indices.push(a,b,c,b,d,c);}
    faces(name,positions,indices,mat);
  }
  function roofShape(name,x,z,w,d,eave,rise,type='gable'){
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
    if(type==='hip'){
      const inset=Math.min(w*.28,d*.48),v=[x0,eave,z0,x1,eave,z0,x1,eave,z1,x0,eave,z1,x0+inset,eave+rise,z,x1-inset,eave+rise,z];
      faces(name,v,[0,4,5,0,5,1,3,2,5,3,5,4,0,3,4,1,5,2],roof);
    }else{
      faces(name,[x0,eave,z0,x1,eave,z0,x0,eave+rise,z,x1,eave+rise,z,x0,eave,z1,x1,eave,z1],[0,2,1,1,2,3,2,4,3,3,4,5],roof);
      for(const side of [-1,1])faces(name+' siding gable',[x+side*(w/2-.24),eave-.01,z0+.32,x+side*(w/2-.24),eave+rise-.08,z,x+side*(w/2-.24),eave-.01,z1-.32],[0,1,2],siding);
    }
    for(const zz of [z0,z1])box(name+' long fascia',w,.13,.07,x,eave-.035,zz,trim);
    for(const xx of [x0,x1])box(name+' end fascia',.07,.11,d,xx,eave-.045,z,trim);
  }
  function windowUnit(x,y,z,w,h,facing,shutters=false){
    box('Neighbor dark window',w,h,.025,x,y,z,glass);
    for(const s of [-1,1])box('Neighbor window vertical frame',.045,h+.08,.055,x+s*w/2,y,z+facing*.02,trim);
    for(const s of [-1,1])box('Neighbor window horizontal frame',w+.08,.045,.055,x,y+s*h/2,z+facing*.02,trim);
    box('Neighbor paired sash',.035,h,.055,x,y,z+facing*.025,trim);box('Neighbor sash rail',w,.028,.056,x,y+.03,z+facing*.025,trim);
    if(shutters)for(const s of [-1,1]){
      box('Neighbor shutter',.30,h+.07,.045,x+s*(w/2+.22),y,z,dark);
      for(let k=0;k<8;k++)box('Neighbor shutter louvre',.25,.018,.020,x+s*(w/2+.22),y-h/2+.08+k*h/8,z+facing*.027,trim);
    }
  }
  function frontGable(lot,eave){
    const f=lot.facing,x=lot.houseX+2.9,z=lot.frontZ+f*.85,w=3.3,back=z-f*2.7,rise=1.04;
    box('Neighbor projecting front bay',w,2.58,1.05,x,Y+1.29,z-f*.50,siding);
    faces('Neighbor projecting front gable',[x-w/2-.18,eave,z+f*.18,x,eave+rise,z+f*.18,x+w/2+.18,eave,z+f*.18,x-w/2-.18,eave,back,x,eave+rise,back,x+w/2+.18,eave,back],[0,1,3,3,1,4,1,2,4,4,2,5],roof);
    faces('Neighbor pale front gable face',[x-w/2,eave,z,x,eave+rise-.08,z,x+w/2,eave,z],[0,1,2],siding);
    for(let k=0;k<7;k++){const yy=eave+.04+k*.13,ww=w*(1-(yy-eave)/rise);if(ww>0)box('Neighbor gable lap line',ww,.014,.014,x,yy,z+f*.012,trim);}
    windowUnit(x,Y+1.37,z+f*.025,2.0,1.15,f);
    collider(lot.id,'Neighbor projecting bay',x-w/2,x+w/2,Math.min(z,z-f*1.05),Math.max(z,z-f*1.05),Y,Y+2.58,'neighborhood-building');
  }
  const leafTransforms=[],leafColors=[],sprayTransforms=[],sprayColors=[],hedgeTransforms=[],hedgeColors=[];
  const pineTransforms=[],pineColors=[],needleTransforms=[],needleColors=[];
  function instance(target,colors,x,y,z,sx,sy,sz,tone,rotation=0){dummy.position.set(x,y,z);dummy.rotation.set(random()*.5,rotation,random()*.3);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();target.push(dummy.matrix.clone());(target.growthRoots??=[]).push(activeVegetation);colors.push(tone);}
  function hedge(x,z,width,facing){
    for(let i=0;i<Math.ceil(width/.6);i++){
      const xx=x-width/2+(i+.5)*width/Math.ceil(width/.6),h=.52+random()*.32;
      activeVegetation={id:`neighbor-shrub-${shrubs.length+1}`,anchor:[xx,Y,z],kind:'shrub',height:h,width:.65,depth:.67};shrubs.push(activeVegetation);vegetation.push(activeVegetation);
      instance(hedgeTransforms,hedgeColors,xx,Y+h*.54,z,.65,h,.67,.77+random()*.20,random()*6.28);
      activeVegetation=null;
    }
  }
  for(const lot of [...config.lots,...(config.rearLots??[])]){
    activeRearContext=lot.row==='rear'?lot.id:null;
    const f=lot.facing,back=lot.frontZ-f*lot.depth,z=(lot.frontZ+back)/2,eave=Y+2.70+(lot.variant%3)*.09,rise=1.48+(lot.variant%4)*.11;
    box(lot.id+' brick ranch shell',lot.width,eave-Y,lot.depth,lot.houseX,(eave+Y)/2,z,brick);
    box(lot.id+' foundation',lot.width+.05,.16,lot.depth+.05,lot.houseX,Y+.08,z,concrete);
    roofShape(lot.id+' main roof',lot.houseX,z,lot.width+.75,lot.depth+.94,eave,rise,lot.roof);
    const bounds={x0:lot.houseX-lot.width/2,x1:lot.houseX+lot.width/2,z0:Math.min(back,lot.frontZ),z1:Math.max(back,lot.frontZ)};
    collider(lot.id,'Generic neighboring ranch house',bounds.x0,bounds.x1,bounds.z0,bounds.z1,Y,eave,'neighborhood-building');
    buildings.push({id:lot.id,type:'ranch',side:lot.side,row:lot.row??'street',roof:lot.roof,frontGable:lot.frontGable,bounds,frontZ:lot.frontZ,eras:[1981,1987,2026],estimated:true});
    const dz=lot.frontZ+f*.028;
    box('Neighbor entry recess',.98,2.04,.04,lot.doorX,Y+1.02,dz,dark);
    box('Neighbor entry door',.82,1.97,.025,lot.doorX,Y+.985,dz+f*.025,siding);
    for(const side of [-1,1])box('Neighbor door casing',.045,2.09,.07,lot.doorX+side*.50,Y+1.045,dz+f*.04,trim);
    box('Neighbor door lintel',1.05,.055,.07,lot.doorX,Y+2.07,dz+f*.04,trim);
    box('Neighbor door knob',.035,.035,.045,lot.doorX+.28,Y+1.03,dz+f*.055,metal);
    for(const offset of [-5,-2.4,4.8]){
      if(lot.garageType==='attached'&&Math.sign(offset)===lot.driveSide)continue;
      if(lot.frontGable&&Math.abs(offset-2.9)<2.5)continue;
      windowUnit(lot.houseX+offset,Y+1.43,dz,offset===-2.4?1.9:1.55,1.28,f,lot.variant%2===0);
    }
    if(lot.frontGable)frontGable(lot,eave-.10);
    if(lot.porch){
      box('Neighbor shallow porch slab',6.6,.025,1.14,lot.doorX-.3,Y+.016,lot.frontZ+f*.50,concrete);
      for(const xx of [lot.doorX-3.2,lot.doorX+2.8])box('Neighbor slender porch post',.095,2.55,.095,xx,Y+1.275,lot.frontZ+f*.82,trim);
    }
    // No new random planting is inserted here, preserving every established
    // tree's geometry, growth and collider when the rear row is added.
    if(lot.row!=='rear')for(const offset of [-5.2,4.5])if(!(lot.garageType==='attached'&&Math.sign(offset)===lot.driveSide))hedge(lot.houseX+offset,lot.frontZ+f*1.05,2.9,f);
    if(lot.row==='rear'){
      const rearFacing=-f,rearZ=back+rearFacing*.028;
      for(const offset of [-4.65,3.85])windowUnit(lot.houseX+offset,Y+1.43,rearZ,1.74,1.22,rearFacing,lot.variant%2===0);
      box('Rear neighbor garden door',.88,2.02,.035,lot.doorX,Y+1.01,rearZ,siding);
      box('Rear neighbor garden door glass',.59,.74,.018,lot.doorX,Y+1.38,rearZ+rearFacing*.024,glass);
      for(const side of [-1,1])box('Rear neighbor garden door casing',.055,2.10,.065,lot.doorX+side*.47,Y+1.05,rearZ+rearFacing*.025,trim);
      box('Rear neighbor garden door lintel',1.0,.055,.065,lot.doorX,Y+2.07,rearZ+rearFacing*.025,trim);
      box('Rear neighbor modest garden stoop',1.48,.11,.72,lot.doorX,Y+.055,back+rearFacing*.36,concrete);
    }
    if(lot.garageType==='attached'){
      const gx=lot.driveX;box('Neighbor attached garage door',5.10,2.12,.045,gx,Y+1.06,dz+f*.035,siding);
      for(let row=1;row<5;row++)box('Neighbor garage door horizontal seam',5.08,.018,.012,gx,Y+row*.424,dz+f*.063,dark);
      for(const xx of [gx-2.55,gx+2.55])box('Neighbor garage door jamb',.07,2.18,.07,xx,Y+1.09,dz+f*.06,trim);
    }else if(lot.garageType==='detached'){
      const gw=6.15,gd=6.10,gf=lot.garageFrontZ,gb=gf-f*gd,gz=(gf+gb)/2,ge=Y+2.52;
      box('Neighbor detached garage walls',gw,2.52,gd,lot.garageX,Y+1.26,gz,siding);
      roofShape('Neighbor detached garage hip roof',lot.garageX,gz,gw+.55,gd+.55,ge,1.28,'hip');
      for(const offset of [-1.48,1.48]){
        box('Neighbor detached garage door',2.72,2.10,.04,lot.garageX+offset,Y+1.05,gf+f*.023,trim);
        for(let row=1;row<5;row++)box('Neighbor garage panel joint',2.70,.015,.012,lot.garageX+offset,Y+row*.42,gf+f*.048,dark);
      }
      const b={x0:lot.garageX-gw/2,x1:lot.garageX+gw/2,z0:Math.min(gf,gb),z1:Math.max(gf,gb)};
      collider(lot.id+'-garage','Generic detached neighboring garage',b.x0,b.x1,b.z0,b.z1,Y,ge,'neighborhood-building');buildings.push({id:lot.id+'-garage',type:'detached-garage',bounds:b,estimated:true});
    }
    if(lot.variant%3===0)box('Neighbor modest brick chimney',.62,1.45,.70,lot.houseX-lot.width*.26,eave+rise-.15,z,brick);
    activeRearContext=null;
  }

  for(const fence of config.rearFences??[]){
    activeRearContext=fence.id;
    const [x0,z0]=fence.from,[x1,z1]=fence.to,dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),height=fence.height;
    const count=Math.ceil(length/.132),step=length/count;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;box('Rear neighbor vertical cedar fence board',step-.008,height,.035,x0+dx*t,Y+height/2,z0+dz*t,rearFenceWood,yaw);
    }
    for(const y of [.28,1.18])box('Rear neighbor fence horizontal rail',length,.07,.055,(x0+x1)/2,Y+y,(z0+z1)/2,rearFenceWood,yaw);
    const posts=Math.ceil(length/2.15);
    for(let i=0;i<=posts;i++){const t=i/posts;box('Rear neighbor square fence post',.09,height+.10,.09,x0+dx*t,Y+(height+.10)/2,z0+dz*t,rearFenceWood);}
    collider(fence.id,'Rear neighboring garden fence',Math.min(x0,x1)-.045,Math.max(x0,x1)+.045,Math.min(z0,z1)-.045,Math.max(z0,z1)+.045,Y,Y+height+.10,'neighborhood-fence');
    activeRearContext=null;
  }

  function oak(id,x,z,scale=1,distant=false){
    const height=(8.2+random()*1.8)*scale,radius=(4.5+random()*1.0)*scale,trunkR=(.27+random()*.13)*scale;
    activeVegetation={id,anchor:[x,Y,z],kind:'tree',height,width:radius*2,depth:radius*2};vegetation.push(activeVegetation);
    const leanX=(random()-.5)*.60*scale,leanZ=(random()-.5)*.55*scale;
    curvedLimb(id+' curved trunk',[[x,Y,z],[x+leanX*.25,Y+1.6*scale,z+leanZ*.2],[x+leanX,Y+3.2*scale,z+leanZ],[x+leanX*.7,Y+height*.62,z+leanZ]],trunkR,trunkR*.38,10,8);
    for(let root=0;root<4;root++){const a=root*1.57+.3;curvedLimb(id+' exposed root',[[x,Y+.15,z],[x+Math.cos(a)*.45*scale,Y+.06,z+Math.sin(a)*.45*scale],[x+Math.cos(a)*.88*scale,Y+.025,z+Math.sin(a)*.88*scale]],trunkR*.28,.025*scale,4,5);}
    for(let branch=0;branch<5;branch++){
      const a=branch*2.39996+random()*.35,reach=radius*(.64+random()*.30),tip=[x+Math.cos(a)*reach,Y+height*(.64+random()*.20),z+Math.sin(a)*reach];
      const mid=[x+Math.cos(a)*reach*.47,Y+height*.48,z+Math.sin(a)*reach*.40];
      curvedLimb(id+' sweeping oak bough',[[x+leanX*.4,Y+2.1*scale+branch*.19,z+leanZ*.4],mid,tip],trunkR*.63,.047*scale,8,7);
      for(const side of [-1,1]){const aa=a+side*.5;curvedLimb(id+' forked crown twig',[mid,[x+Math.cos(aa)*reach*.74,Y+height*.66,z+Math.sin(aa)*reach*.74],[x+Math.cos(aa)*reach*1.05,Y+height*.83,z+Math.sin(aa)*reach*1.05]],.075*scale,.018*scale,5,5);}
    }
    const clusters=distant?32:55,sprays=distant?36:75;
    for(let j=0;j<clusters;j++){
      const a=j*2.39996,ny=-.90+random()*1.80,nr=Math.sqrt(1-ny*ny),r=radius*(.30+random()*.66);
      const sx=(.65+random()*.55)*scale,sy=(.52+random()*.55)*scale,sz=(.68+random()*.55)*scale;
      instance(leafTransforms,leafColors,x+Math.cos(a)*nr*r,Y+height*.69+ny*height*.23,z+Math.sin(a)*nr*r,sx,sy,sz,.74+random()*.25,a);
    }
    for(let j=0;j<sprays;j++){
      const a=j*2.39996,ny=-.88+random()*1.76,nr=Math.sqrt(1-ny*ny),r=radius*(.65+random()*.36);
      const size=.30+random()*.32;
      instance(sprayTransforms,sprayColors,x+Math.cos(a)*nr*r,Y+height*.70+ny*height*.23,z+Math.sin(a)*nr*r,size*scale,size*scale,size*scale,.79+random()*.23,a);
    }
    collider(id,'Mature neighboring oak trunk',x-trunkR-.09,x+trunkR+.09,z-trunkR-.09,z+trunkR+.09,Y,Y+3.5*scale,'neighborhood-tree');
    trees.push({id,x,z,height,crownRadius:radius,trunkRadius:trunkR,estimated:true,kind:'spreading-deciduous-oak'});
    activeVegetation=null;
  }
  function historicalPine(id,x,z,height,radius,variation){
    // Preserve the older inferred context in the later eras. IMG_0354 and
    // Jared's correction supersede this ownership interpretation for 1981.
    const trunkR=.19+variation*.022,leanX=(variation-1)*.17,leanZ=.12-variation*.07;
    activeVegetation={id,anchor:[x,Y,z],kind:'tree',height,width:radius*2,depth:radius*2,eras:[1987,2026]};vegetation.push(activeVegetation);
    curvedLimb(id+' tall exposed pine trunk',[[x,Y,z],[x+.03,Y+height*.32,z],[x+leanX,Y+height*.72,z+leanZ],[x+leanX*.8,Y+height,z+leanZ*.6]],trunkR,.025,15,9,pineBark);
    for(let level=0;level<8;level++){
      const t=level/7,yy=Y+height*(.38+t*.55),reach=radius*(.40+.60*Math.sin(Math.PI*(t*.86+.05)));
      for(let side=0;side<3;side++){
        const angle=level*1.08+side*Math.PI*2/3+variation*.47;
        const length=reach*(.76+random()*.27),dx=Math.cos(angle),dz=Math.sin(angle),branchY=yy+(random()-.5)*.46;
        const start=[x+leanX*t,branchY,z+leanZ*t],mid=[x+dx*length*.52,branchY-.18,z+dz*length*.52],end=[x+dx*length,branchY+.28+random()*.22,z+dz*length];
        curvedLimb(id+' irregular horizontal pine bough',[start,mid,end],.052*(1-t*.65),.010,5,5,pineBark);
        for(let twig=0;twig<3;twig++){
          const spread=(twig-1)*.38,a=angle+spread,cx=x+Math.cos(a)*length*(.64+twig*.13),cy=end[1]+(twig-1)*.17,cz=z+Math.sin(a)*length*(.64+twig*.13);
          curvedLimb(id+' fine pine twig',[mid,[cx,cy-.12,cz],[cx+dx*.28,cy+.18,cz+dz*.28]],.017,.004,3,4,pineBark);
          instance(pineTransforms,pineColors,cx,cy,cz,.24+random()*.13,.12+random()*.10,.21+random()*.14,.78+random()*.20,a);
          for(let tuft=0;tuft<9;tuft++){
            const aa=a+tuft*2.39996,rr=.20+random()*.34;
            instance(needleTransforms,needleColors,cx+Math.cos(aa)*rr,cy+(random()-.4)*.30,cz+Math.sin(aa)*rr,.32,.28,.32,.82+random()*.16,aa);
          }
        }
      }
    }
    for(let tuft=0;tuft<6;tuft++){
      const a=tuft*2.39996,rr=.14+tuft*.04;
      instance(pineTransforms,pineColors,x+leanX*.8+Math.cos(a)*rr,Y+height-.40+Math.sin(a)*.10,z+leanZ*.6+Math.sin(a)*rr,.39,.36,.36,.84+random()*.12,a);
    }
    collider(id,'Tall neighboring pine trunk',x-trunkR-.08,x+trunkR+.08,z-trunkR-.08,z+trunkR+.08,Y,Y+4.0,'neighborhood-tree');
    trees.push({id,x,z,height,crownRadius:radius,trunkRadius:trunkR,kind:'open-crown-pine',eras:[1987,2026],estimated:true,references:['IMG_0031.jpeg','IMG_0033.jpeg'],ownership:'Inferred eastern-neighbor context retained for the later eras. IMG_0354 places the photographed 1981 group on the family property instead.'});
    activeVegetation=null;
  }
  for(const [i,lot]of config.lots.entries()){
    const treeX=lot.houseX+(lot.variant%2?-3.5:2.9),treeZ=lot.side==='north'?5.2+(i%3)*.45:27.6-(i%3)*.4;
    if(lot.id==='north-east-corner'){
      historicalPine('east-neighbor-front-pine-1',12.20,5.20,12.80,2.60,0);
      historicalPine('east-neighbor-front-pine-2',14.80,4.65,12.10,2.85,1);
      historicalPine('east-neighbor-front-pine-3',17.10,5.75,10.65,2.65,2);
    }else oak(lot.id+'-front-oak',treeX,treeZ,i<8?1.02:.94,Math.abs(treeX)>100);
    if(i%4===0&&lot.side==='north')oak(lot.id+'-back-oak',lot.houseX+3.8,-17.2,.90,true);
  }
  for(const [i,p]of [[-176,5],[-180,29],[30,-40],[49,-36],[29,68],[50,72]].entries())oak('distant-context-oak-'+i,p[0],p[1],.85,true);

  for(const x of [-121,-65,-16]){
    const z=21.75;curvedLimb('Photographed style curved street lamp',[[x,Y,z],[x,Y+4.8,z],[x,Y+5.6,z-.2],[x,Y+5.85,z-1.20]],.047,.033,14,8,metal);
    box('Gray street lamp head',.22,.13,.56,x,Y+5.82,z-1.38,trim);
    collider('streetlamp-'+x,'Slim street-lamp post',x-.07,x+.07,z-.07,z+.07,Y,Y+4.8,'neighborhood-street-furniture');
  }
  const westNeighbor=config.lots.filter(lot=>lot.side==='north'&&lot.centerX<site.lot.x0).sort((a,b)=>b.centerX-a.centerX)[0];
  const fixtures={group,box,addGeometry,collider,material,metal,Y};
  const corner=config.junction?addStreetCorner(THREE,site,fixtures):null;
  const dogFence=westNeighbor?closeDogYard(THREE,site,westNeighbor,fixtures):null;

  for(const b of batches.values()){
    const mat=b.mat;
    const g=new THREE.BufferGeometry();g.setIndex(b.indices);g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uvs,2));g.computeBoundingBox();g.computeBoundingSphere();
    const mesh=new THREE.Mesh(g,mat);mesh.name=mat.name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={monochrome:true,parts:b.parts,rearContextRanges:b.rearContextRanges};group.add(mesh);
    if(mat===pineBark){mesh.userData.eras=[1987,2026];inferredPineMeshes.push(mesh);}
    if(b.growthRanges.length)growthBatches.push({mesh,positions:new Float32Array(g.attributes.position.array),normals:new Float32Array(g.attributes.normal.array),ranges:b.growthRanges});
  }
  const clusterGeometry=new THREE.IcosahedronGeometry(1,1),cp=clusterGeometry.attributes.position;
  for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i),scale=.90+.10*Math.sin(x*19+y*23+z*31);cp.setXYZ(i,x*scale,y*scale,z*scale);}clusterGeometry.computeVertexNormals();
  const sprayPositions=[];
  for(let leaf=0;leaf<6;leaf++){
    const a=leaf*2.39996,c=Math.cos(a),s=Math.sin(a),y=(leaf%3-.8)*.16;
    for(const [r,yy,lateral]of [[0,y,0],[.28,y+.10,.04],[.70,y+.035,0],[0,y,0],[.70,y+.035,0],[.30,y-.10,-.04]])sprayPositions.push(c*r-s*lateral,yy,s*r+c*lateral);
  }
  const sprayGeometry=new THREE.BufferGeometry();sprayGeometry.setAttribute('position',new THREE.Float32BufferAttribute(sprayPositions,3));sprayGeometry.computeVertexNormals();sprayGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(sprayPositions.length/3*2),2));
  function instances(name,geometry,mat,transforms,tones){
    const mesh=new THREE.InstancedMesh(geometry,mat,transforms.length),color=new THREE.Color();transforms.forEach((m,i)=>{mesh.setMatrixAt(i,m);const c=tones[i];color.setRGB(c,c,c);mesh.setColorAt(i,color);});mesh.name=name;mesh.userData.monochrome=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);
    if(mat===pineLeaf||mat===pineNeedles){mesh.userData.eras=[1987,2026];inferredPineMeshes.push(mesh);}
    growthInstances.push({mesh,transforms,roots:transforms.growthRoots});
  }
  function oakInstances(name,geometry,mat,transforms,colors){
    const groups=new Map();
    transforms.forEach((matrix,i)=>{
      const root=transforms.growthRoots[i],key=grove(root);
      if(!groups.has(key))groups.set(key,{poses:Object.assign([],{growthRoots:[]}),tones:[]});
      const {poses,tones}=groups.get(key);
      poses.push(matrix);poses.growthRoots.push(root);tones.push(colors[i]);
    });
    for(const {poses,tones} of groups.values())instances(name,geometry,mat,poses,tones);
  }
  oakInstances('Batched mature gray oak crowns',clusterGeometry,leaf,leafTransforms,leafColors);
  oakInstances('Batched airy gray leaf sprays',sprayGeometry,leafDetail,sprayTransforms,sprayColors);
  instances('Batched low gray foundation hedges',clusterGeometry,leaf,hedgeTransforms,hedgeColors);
  instances('Batched photographed gray pine tufts',clusterGeometry,pineLeaf,pineTransforms,pineColors);
  const needlePositions=[];
  for(let needle=0;needle<14;needle++){
      const a=needle*2.39996,r=.48+(needle%4)*.10,up=(needle%5-2)*.12,c=Math.cos(a),s=Math.sin(a),w=.025;
    needlePositions.push(-s*w,0,c*w,c*r,up+.16,s*r,s*w,0,-c*w);
  }
  const needleGeometry=new THREE.BufferGeometry();needleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(needlePositions,3));needleGeometry.computeVertexNormals();needleGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(needlePositions.length/3*2),2));
  instances('Batched photographed gray pine needles',needleGeometry,pineNeedles,needleTransforms,needleColors);
  // Jared places Onyx inside the western neighbor's fenced area. Keep the
  // original sleeping model, facing and scale, but move its lawn anchor north
  // of the wooden gate and close enough to the low chain link to see/check
  // on him from the family's driveway without entering the neighbor's yard.
  const westGateZ=site.drivewayGate?.z??site.fenceWestFrontZ??-12.00;
  const sleepingLabrador=westNeighbor?buildSleepingLabrador(THREE,{x:site.lot.x0-.67,y:Y,z:westGateZ-1.55,yaw:-Math.PI/2,hostLotId:westNeighbor.id}):null;
  if(sleepingLabrador){
    group.add(sleepingLabrador.group);
    const viewingPoint={x:site.lot.x0+.83,z:westGateZ-1.55};
    sleepingLabrador.metadata.placement={area:'Inside the west neighbor’s fenced backyard',westFenceX:site.lot.x0,gateZ:westGateZ,
      viewingPoint:{...viewingPoint},dimensionsEstimated:true,
      source:'Jared requested Onyx inside the neighbor’s gated/fenced area, visible through the low chain link. The exact lawn anchor is estimated.'};
    Object.assign(sleepingLabrador.interactives[0],{viewingPoint,visibleThroughSections:['west-chain-link']});
  }
  const details=buildNeighborhoodDetails(THREE,site);group.add(details.group);colliders.push(...details.colliders);
  let stableMeshCount=0;group.traverse(object=>{if(object.isMesh)stableMeshCount++;});
  group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group);
  const metadata={status:config.status,buildings,trees,houseCount:config.lots.length+(config.rearLots?.length??0),rearHouseCount:config.rearLots?.length??0,rearFences:(config.rearFences??[]).map(fence=>({...fence,from:[...fence.from],to:[...fence.to]})),treeCount:trees.length,shrubCount:shrubs.length,sleepingLabrador:sleepingLabrador?.metadata??null,mailboxes:details.metadata.mailboxes,bicycleRamp:details.metadata.ramp,
    references:['IMG_9923.webp','IMG_9924.webp','IMG_9925.webp','IMG_9926.webp','IMG_9927.webp','IMG_9928.webp','IMG_9929.webp','IMG_0031.jpeg','IMG_0033.jpeg','IMG_0354.jpeg'],
    frontPineCorrection:{sourcePhoto:'IMG_0354.jpeg',year:1981,ownership:'Three photographed pines belong on the family front lawn; their earlier neighbor placement is hidden only in 1981.'},
    bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},junction:config.junction,corner,dogFence,
    protectedParcel:{...site.lot},protectedNeighborTree:{x:site.lot.x1+1.31,z:-25.35},
    streetViews:{west:{position:[0,1.95,9.0],target:[-80,2.8,15.5]},east:{position:[0,1.95,9.0],target:[39,2.5,16.5]},blockAerial:{position:[-48,100,115],target:[-48,0,14]}},
    interpretation:'Nearby gabled ranch massing, low roof rhythm, mature spreading trees and street lamps follow the photos. Three rear-row houses and garden fences provide the requested north, northwest and northeast context. Their plans, rear gardens, tree species/positions and historical details are generic approximations. No historical rear addresses or family signs are authored.'};
  group.userData={...group.userData,metadata};
  const treeSolids=colliders.filter(c=>c.type==='neighborhood-tree').map(c=>({collider:c,base:{...c},root:vegetation.find(root=>root.id===c.itemId)}));
  let era=1987,perspective='parent';
  function setPerspective(role){
    if(!['parent','child','baby'].includes(role))throw new Error('Choose the parent, child or baby perspective.');
    perspective=role;sleepingLabrador?.setPerspective(role);metadata.perspective=role;return perspective;
  }
  const rootMatrix=new THREE.Matrix4(),scaledMatrix=new THREE.Matrix4(),normal=new THREE.Vector3();
  function setEra(value){
    era=landscapeEra(value);
    details.setEra(era);
    for(const mesh of inferredPineMeshes)mesh.visible=mesh.userData.eras.includes(era);
    for(const root of vegetation){
      const scale=root.kind==='shrub'?(era===1981?[.77,.74,.77]:era===2026?[1.70,2.1,1.70]:[1,1,1]):(era===1981?[.87,.89,.87]:era===2026?[1.28,1.19,1.28]:[1,1,1]);
      root.active=!root.eras||root.eras.includes(era);
      root.scale=scale;root.dimensions={width:root.width*scale[0],height:root.height*scale[1],depth:root.depth*scale[2]};
    }
    for(const {mesh,positions,normals,ranges}of growthBatches){
      const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal;
      for(const {start,count,root}of ranges){const [x,y,z]=root.anchor,[sx,sy,sz]=root.scale;
        for(let i=start;i<start+count;i++){const j=i*3;p.setXYZ(i,x+(positions[j]-x)*sx,y+(positions[j+1]-y)*sy,z+(positions[j+2]-z)*sz);normal.set(normals[j]/sx,normals[j+1]/sy,normals[j+2]/sz).normalize();n.setXYZ(i,normal.x,normal.y,normal.z);}
      }
      p.needsUpdate=true;n.needsUpdate=true;mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();
    }
    for(const {mesh,transforms,roots}of growthInstances){
      for(let i=0;i<transforms.length;i++){const root=roots[i];if(!root)continue;const [x,y,z]=root.anchor,[sx,sy,sz]=root.scale;
        rootMatrix.makeScale(sx,sy,sz);rootMatrix.setPosition(x*(1-sx),y*(1-sy),z*(1-sz));mesh.setMatrixAt(i,scaledMatrix.multiplyMatrices(rootMatrix,transforms[i]));
      }
      mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
    }
    for(const {collider,base,root}of treeSolids){const [x,y,z]=root.anchor,[sx,sy,sz]=root.scale;
      collider.minX=x+(base.minX-x)*sx;collider.maxX=x+(base.maxX-x)*sx;collider.minY=y+(base.minY-y)*sy;collider.maxY=y+(base.maxY-y)*sy;collider.minZ=z+(base.minZ-z)*sz;collider.maxZ=z+(base.maxZ-z)*sz;
      if(root.eras)collider.enabled=root.active;
    }
    metadata.era=era;metadata.vegetation=vegetation.map(({id,anchor,kind,scale,dimensions,active,eras})=>({id,anchor:[...anchor],kind,scale:[...scale],dimensions:{...dimensions},active,eras:eras?[...eras]:[1981,1987,2026]}));
    metadata.activeTreeCount=vegetation.filter(root=>root.kind==='tree'&&root.active).length;
    group.userData.vegetation={era,trees:metadata.vegetation.filter(record=>record.kind==='tree'),shrubCount:shrubs.length,stableMeshCount,stableColliderCount:colliders.length,dimensionsEstimated:true};
    return era;
  }
  setEra(1987);
  setPerspective('parent');
  return{group,colliders,metadata,setEra,getEra:()=>era,setPerspective,getPerspective:()=>perspective,ramps:details.ramps,interactives:sleepingLabrador?.interactives??[]};
}
