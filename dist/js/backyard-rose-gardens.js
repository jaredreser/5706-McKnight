/* IMG_0361/0362/0363 show the later rose beds beside the garage and north
 * fence. The 1981 state has small separate plants directly in the grass.
 * Plant counts, hidden portions and dimensions are fitted estimates.
 */
import {createFurnishingKit} from './furnishing-kit.js';

const references=['IMG_0361.jpeg','IMG_0362.jpeg','IMG_0363.jpeg'];
const tau=Math.PI*2;

export function buildBackyardRoseGardens(THREE,site,options={}){
  const floorY=options.floorY??site.yardHeight??.15,garage=site.garage;
  if(!garage?.sideDoor||!site.lot)throw new Error('Rose gardens require the garage, side door and property boundary.');
  const inset=garage.wallInset??.25,wallX=garage.x1-inset;
  const wallNorth=garage.z0+inset,wallSouth=garage.z1-inset;
  const brickWidth=.112,brickHeight=.062,soilTop=.023;
  const north={x0:wallX+.20,x1:6.43,z0:site.lot.z0+.23,z1:site.lot.z0+1.39,...options.northBed};
  const garageBed={x0:wallX+.055,x1:wallX+.995,z0:wallNorth,z1:wallSouth,...options.garageBed};
  const doorGapHalf=options.doorGapHalf??.65;
  const doorGap={z0:garage.sideDoor.z-doorGapHalf,z1:garage.sideDoor.z+doorGapHalf};
  if(![floorY,...Object.values(north),...Object.values(garageBed),doorGapHalf].every(Number.isFinite)||
    north.x1<=north.x0||north.z1<=north.z0||garageBed.x1<=garageBed.x0||garageBed.z1<=garageBed.z0||doorGapHalf<garage.sideDoor.width/2+.11)
    throw new Error('Invalid rose-bed dimensions or insufficient garage-door gap.');
  const garageSegments=[{...garageBed,z1:Math.min(garageBed.z1,doorGap.z0)},
    {...garageBed,z0:Math.max(garageBed.z0,doorGap.z1)}].filter(b=>b.z1-b.z0>.08);
  const kit=createFurnishingKit(THREE,{floorY},'Backyard roses and low brick flower beds by era');
  const mat=(name,color,extra={})=>kit.material('Rose gardens '+name,color,{wood:false,roughness:.94,...extra});
  const cane=mat('slender brown green woody canes',0x637044),newStem=mat('young green stems',0x5e7e46);
  const leaves=[0x365e35,0x477441,0x61844b].map((c,i)=>mat('pointed compound rose leaves '+i,c,{side:THREE.DoubleSide}));
  const buds=mat('small rose green sepals',0x607444);
  const roses=[0xce9aa6,0xe0b0bb,0xba758f].map((c,i)=>mat('soft pink rose petals '+i,c,{side:THREE.DoubleSide,roughness:.86}));
  const lowPetals=[mat('low pale lavender flowers',0xb9a7d1,{side:THREE.DoubleSide}),mat('low pale pink flowers',0xd4adc5,{side:THREE.DoubleSide})];
  const flowerCenters=mat('small cream flower centres',0xdecaa2);
  const soil=mat('dark open garden soil',0x453b30),soilGrain=mat('subtle dry soil grains',0x625344);
  const bricks=[0x8d7965,0xa18d77,0x99836b,0xa4917b].map((c,i)=>mat('weathered low border brick '+i,c));
  let seed=3611986;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const V=p=>new THREE.Vector3(...p);
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  const shape=(positions,indices)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));g.setIndex(indices);g.computeVertexNormals();return g;};
  function rod(parent,name,a,b,r,material=newStem,tip=r*.69){
    const start=V(a),end=V(b),direction=end.clone().sub(start);
    const m=kit.mesh(parent,name,new THREE.CylinderGeometry(tip,r,direction.length(),5),material);
    m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return m;
  }
  const leafEdge=[[0,0],[.33,.15],[.42,.32],[.35,.40],[.48,.52],[.38,.62],[.34,.80],[0,1],[-.34,.80],[-.38,.62],[-.48,.52],[-.35,.40],[-.42,.32],[-.33,.15]];
  const leafPositions=[0,.46,.075,...leafEdge.flatMap(([x,y])=>[x,y,0])],leafIndices=[];
  for(let i=0;i<leafEdge.length;i++)leafIndices.push(0,i+1,(i+1)%leafEdge.length+1);
  const leafGeometry=shape(leafPositions,leafIndices);
  const petalEdge=Array.from({length:8},(_,i)=>{const a=i*tau/8;return[Math.cos(a)*.50,Math.sin(a)*.51,Math.sin(a)*.025];});
  const petalIndices=[];for(let i=0;i<8;i++)petalIndices.push(0,i+1,(i+1)%8+1);
  const petalGeometry=shape([0,0,.14,...petalEdge.flat()],petalIndices);
  function leaflet(parent,origin,azimuth,pitch,length,width,color,roll=0){
    const direction=new THREE.Vector3(Math.cos(azimuth)*Math.cos(pitch),Math.sin(pitch),Math.sin(azimuth)*Math.cos(pitch));
    const side=new THREE.Vector3(-Math.sin(azimuth),0,Math.cos(azimuth)).applyAxisAngle(direction,roll);
    const normal=side.clone().cross(direction).normalize(),m=kit.mesh(parent,'Serrated pointed rose leaflet',leafGeometry,leaves[color%3],...origin);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,direction,normal));m.scale.set(width,length,width);m.castShadow=false;
  }
  function compound(parent,origin,azimuth,size,color,early){
    const pitch=.12+(random()-.5)*.30,length=size*.90;
    const end=[origin[0]+Math.cos(azimuth)*length,origin[1]+length*pitch,origin[2]+Math.sin(azimuth)*length];
    rod(parent,'Rose compound leaf fine stalk',origin,end,early?.0012:.0018);
    const pairs=early?1:2;
    for(let n=0;n<pairs;n++)for(const sign of [-1,1]){
      const t=.33+n*.34,o=origin.map((v,i)=>v+(end[i]-v)*t);
      leaflet(parent,o,azimuth+sign*1.05,pitch+(random()-.5)*.2,size*(.65-n*.08),size*.40,color+n,(random()-.5)*.55);
    }
    leaflet(parent,end,azimuth,pitch+.10,size*.83,size*.44,color+1,(random()-.5)*.5);
  }
  function rose(parent,origin,size,color,phase){
    const flower=group(parent,'Loose open pink rose',...origin);flower.rotation.set(.20*Math.sin(phase),phase,.17*Math.cos(phase));
    const cup=kit.mesh(flower,'Rose green calyx',new THREE.ConeGeometry(size*.27,size*.50,5),buds,0,-size*.12,0);cup.rotation.x=Math.PI;
    for(let layer=0;layer<2;layer++)for(let n=0;n<5;n++){
      const a=n*tau/5+layer*.58,r=size*(.23-layer*.12),m=kit.mesh(flower,'Overlapping curved rose petal',petalGeometry,roses[color%3],Math.cos(a)*r,layer*size*.13,Math.sin(a)*r);
      m.scale.set(size*(1-layer*.22),size*(.76-layer*.17),size*.65);m.rotation.set(-1.02+layer*.40,a,0);m.castShadow=false;
    }
    const core=kit.mesh(flower,'Folded rose centre',new THREE.ConeGeometry(size*.12,size*.33,6),roses[(color+1)%3],0,size*.20,0);core.rotation.z=.12;core.castShadow=false;
    recordBloom(flower,'open');
  }
  const plantRecords=[],blooms=[];
  function recordBloom(flower,variant){
    const bounds=new THREE.Box3().setFromObject(flower,true);
    const span=bounds.getSize(new THREE.Vector3());
    blooms.push({variant,width:Math.max(span.x,span.z)});
  }

  // Restore the December 13 rose bush from 1612aac. Keep the original
  // branching, dense interior, pointed leaves, petal rings and five colors.
  // Share lower-detail spheres before batching and scale only the flowers.
  const roseLeaves=[0x315b32,0x46733b,0x5b803e].map((c,i)=>mat('Rose bush foliage '+i,c,{roughness:.92}));
  const rosePetals=[0xa72543,0xe45b76,0xc8405b,0xf1c2b9,0xf6e0d0].map((c,i)=>mat('Rose blossom petal '+i,c,{roughness:.77}));
  const bark=mat('Rose woody cane',0x71614d,{roughness:1});
  const foliageBall=new THREE.SphereGeometry(1,8,6),smallBall=new THREE.SphereGeometry(1,6,4);
  function sphere(parent,name,r,x,y,z,material,sx=1,sy=1,sz=1){
    const part=kit.mesh(parent,name,r>=.15?foliageBall:smallBall,material,x,y,z);
    part.scale.set(r*sx,r*sy,r*sz);
    return part;
  }
  function fullBush(parent,{id,x,z,index},besideGarage){
    const p=group(parent,'Flowering backyard rose bush',x-parent.position.x,soilTop,z-parent.position.z);
    // The side bed is narrow. Train the canes parallel to the garage wall.
    const across=besideGarage?.66:1,along=besideGarage?.89:.92;
    for(let branch=0;branch<10;branch++){
      const a=branch*2.39996+index*.43,r=.20+(branch%4)*.105,h=.58+(branch%5)*.123;
      const bx=Math.cos(a)*r*across,bz=Math.sin(a)*r*along;
      rod(p,'Rose woody cane',[0,0,0],[bx,h,bz],.013,bark,.006);
      for(let j=1;j<=5;j++){
        const t=j/6,side=j%2?1:-1;
        const leaf=sphere(p,'Rose pointed green leaf',.115,bx*t+Math.cos(a+side*1.3)*.11,h*t+.08,bz*t+Math.sin(a+side*1.3)*.11,roseLeaves[(branch+j)%3],1,.27,.58);
        leaf.rotation.y=a+side*1.3;leaf.rotation.z=side*.32;
      }
      const head=group(p,'Cupped rose',bx,h,bz);
      head.scale.setScalar(.58+.05*((branch+index)%4));
      sphere(head,'Rose green calyx',.045,0,0,0,roseLeaves[branch%3],1,.75,1);
      const color=rosePetals[(index+Math.floor(branch/4))%rosePetals.length];
      for(let ring=0;ring<2;ring++)for(let k=0;k<5;k++){
        const angle=k*Math.PI*2/5+ring*.55;
        const petal=sphere(head,'Rose overlapping cupped petal',.047,Math.cos(angle)*(.037-ring*.017),.025+ring*.021,Math.sin(angle)*(.037-ring*.017),color,1,.56,.72);
        petal.rotation.y=-angle;petal.rotation.z=.30;
      }
      sphere(head,'Rose tightly folded center',.026,0,.065,0,color,1,.85,1);
      recordBloom(head,'cupped');
    }
    for(let j=0;j<14;j++){
      const a=j*2.39996,r=.12+Math.sqrt((j+1)/14)*.32;
      sphere(p,'Rose dense inner foliage',.15,Math.cos(a)*r*across,.30+(j%4)*.135,Math.sin(a)*r*along,roseLeaves[j%3],1.05*across,.73,.92*along);
    }
    const bounds=new THREE.Box3().setFromObject(p,true);
    plantRecords.push({id,x,z,era:1987,variant:'full',growth:'dense foliage with ten flowering canes',
      geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
  }
  function rosePlant(parent,{id,x,z,height,radius,index},early){
    const plant=group(parent,early?'Small separate rose plant in grass':'Loose mature rose shrub',x-parent.position.x,early?.003:soilTop,z-parent.position.z);
    const count=early?3:6;
    for(let n=0;n<count;n++){
      const a=n*2.399963+index*.43,reach=radius*(.56+random()*.28),h=height*(.64+random()*.30);
      const start=[Math.cos(a)*radius*.04,0,Math.sin(a)*radius*.04],mid=[Math.cos(a)*reach*.47,h*.53,Math.sin(a)*reach*.47],end=[Math.cos(a)*reach,h,Math.sin(a)*reach];
      rod(plant,'Rose branching lower cane',start,mid,early?.0023:.0060,early?newStem:cane);
      rod(plant,'Rose branching upper cane',mid,end,early?.0017:.0038,early?newStem:cane);
      for(let node=0;node<(early?2:3);node++){
        const t=.30+node*(early?.25:.24),o=[end[0]*t,h*t,end[2]*t];
        compound(plant,o,a+(node%2?-.9:.9),early?.036:.090,index+n+node,early);
      }
      if(!early&&(n===1||n===4)){
        rose(plant,[end[0],end[1]+.008,end[2]],.059+((index+n)%4)*.006,index+n,a);
      }
      else if(n===0){const m=kit.mesh(plant,'Small closed rose bud',new THREE.ConeGeometry(early?.007:.013,early?.018:.034,6),early?buds:roses[index%3],end[0],end[1]+.007,end[2]);m.castShadow=false;}
    }
    plant.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(plant,true);
    plantRecords.push({id,x,z,era:early?1981:1987,variant:early?'young':'open',requestedHeight:height,requestedRadius:radius,
      geometryBounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},growth:early?'very small separate plant directly in grass':'larger loose canes and compound leaves'});
  }
  let flowerCount=0,brickCount=0;
  function lowFlowers(parent,x,z,index,count=5){
    const clump=group(parent,'Low pink and lavender flowering clump',x-parent.position.x,soilTop,z-parent.position.z);
    for(let n=0;n<count;n++){
      const a=n*2.399963+index*.7,r=.035+Math.sqrt(n/count)*.095,h=.09+(n%3)*.025;
      const end=[Math.cos(a)*r,h,Math.sin(a)*r];rod(clump,'Low flower thin stem',[end[0]*.3,0,end[2]*.3],end,.0015);
      leaflet(clump,[end[0]*.3,.018,end[2]*.3],a,.20,.075,.031,index+n,.10);
      const flower=group(clump,'Small pale five-petal flower',...end);flower.rotation.set(-1.23+(n%2)*.14,a,0);
      for(let k=0;k<5;k++){
        const angle=k*tau/5,m=kit.mesh(flower,'Low flower soft rounded petal',petalGeometry,lowPetals[(index+n)%2],Math.cos(angle)*.012,Math.sin(angle)*.012,0);
        m.scale.set(.025,.027,.026);m.rotation.z=angle;m.castShadow=false;
      }
      const center=kit.mesh(flower,'Low flower small cream centre',new THREE.CircleGeometry(.0048,7),flowerCenters,0,0,.0045);center.castShadow=false;flowerCount++;
    }
  }
  function brickLine(parent,from,to,label){
    const dx=to[0]-from[0],dz=to[1]-from[1],length=Math.hypot(dx,dz),units=Math.max(1,Math.round(length/.218)),pitch=length/units,angle=-Math.atan2(dz,dx);
    for(let n=0;n<units;n++){
      const t=(n+.5)/units,m=kit.box(parent,label,pitch-.006,brickHeight,brickWidth,
        from[0]+dx*t-parent.position.x,.004+brickHeight/2,from[1]+dz*t-parent.position.z,bricks[(n+brickCount)%bricks.length]);
      m.rotation.y=angle;m.rotation.x=(random()-.5)*.012;m.rotation.z=(random()-.5)*.010;brickCount++;
    }
  }
  function bedGround(parent,b,orientation){
    kit.box(parent,'Recessed dark soil between the plants',b.x1-b.x0-.012,.022,b.z1-b.z0-.012,(b.x0+b.x1)/2-parent.position.x,.012,(b.z0+b.z1)/2-parent.position.z,soil);
    for(let n=0;n<Math.ceil((b.x1-b.x0)*(b.z1-b.z0)*12);n++){
      const x=b.x0+.12+random()*Math.max(.01,b.x1-b.x0-.24),z=b.z0+.12+random()*Math.max(.01,b.z1-b.z0-.24);
      const m=kit.mesh(parent,'Small uneven soil clod',new THREE.IcosahedronGeometry(.009,0),n%3?soil:soilGrain,x-parent.position.x,soilTop+.002,z-parent.position.z);m.scale.set(1.5,.24,1);m.castShadow=false;
    }
    if(orientation==='north'){
      brickLine(parent,[b.x0,b.z1-brickWidth/2],[b.x1,b.z1-brickWidth/2],'Single low front row of garden bricks');
      for(const x of [b.x0+brickWidth/2,b.x1-brickWidth/2])brickLine(parent,[x,b.z0],[x,b.z1-brickWidth],'Single low end return of garden bricks');
    }else{
      brickLine(parent,[b.x1-brickWidth/2,b.z0],[b.x1-brickWidth/2,b.z1],'Single low lawn-facing row beside garage');
      for(const z of [b.z0+brickWidth/2,b.z1-brickWidth/2])brickLine(parent,[b.x0,z],[b.x1-brickWidth,z],'Low brick return beside garage bed');
    }
  }
  const northRoots=Array.from({length:6},(_,i)=>({id:'north-rose-'+(i+1),x:north.x0+.58+i*(north.x1-north.x0-1.16)/5,z:(north.z0+north.z1)/2+(i%2?.035:-.035),height:.86+(i%3)*.105,radius:.33+(i%2)*.025,index:i}));
  const longGarage=garageSegments.reduce((best,b)=>b.z1-b.z0>best.z1-best.z0?b:best,garageSegments[0]);
  const garageRoots=Array.from({length:5},(_,i)=>({id:'garage-rose-'+(i+1),x:(garageBed.x0+garageBed.x1)/2-.015,z:longGarage.z0+.50+i*(longGarage.z1-longGarage.z0-1.24)/4,height:.80+(i%3)*.10,radius:.27+(i%2)*.025,index:6+i}));
  const roots=options.roots??[...northRoots,...garageRoots];
  for(const root of roots){
    const early=kit.item({id:'backyard-small-'+root.id+'-1981',name:'Very small separate rose plant growing in the grass',roomId:'backyard',
      x:root.x,z:root.z,width:.24,depth:.24,height:.32,category:'vegetation',symbol:'shrub',collide:false,eras:[1981],
      sourcePhotos:references,soilBed:false,brickEdging:false,ownership:'own-property',dimensionsEstimated:true});
    rosePlant(early,{...root,height:.21+(root.index%3)*.035,radius:.057+(root.index%2)*.008},true);
  }
  const northItem=kit.item({id:'backyard-north-rose-bed-1987',name:'Low brick rose and flower bed along the north fence',roomId:'backyard',
    x:(north.x0+north.x1)/2,z:(north.z0+north.z1)/2,width:north.x1-north.x0,depth:north.z1-north.z0,height:1.22,
    category:'garden',symbol:'planter',collide:false,eras:[1987],sourcePhotos:references,sourceYear:1986,ownership:'own-property',dimensionsEstimated:true});
  const garageItem=kit.item({id:'backyard-garage-east-rose-bed-1987',name:'Low brick flower bed along the garage east wall with an open doorway gap',roomId:'backyard',
    x:(garageBed.x0+garageBed.x1)/2,z:(garageBed.z0+garageBed.z1)/2,width:garageBed.x1-garageBed.x0,depth:garageBed.z1-garageBed.z0,height:1.18,
    category:'garden',symbol:'planter',collide:false,eras:[1987],sourcePhotos:references,sourceYear:1986,ownership:'own-property',dimensionsEstimated:true,
    doorwayGap:{...doorGap},segments:garageSegments.map(b=>({...b}))});
  bedGround(northItem,north,'north');for(const segment of garageSegments)bedGround(garageItem,segment,'garage');
  // The north bed has space between the six existing shrubs. The garage
  // bed already has close-set roots, so alternate at those same positions.
  const matureRoots=options.roots??[
    ...northRoots,
    ...northRoots.slice(1).map((root,i)=>({id:'north-full-'+(i+1),x:(root.x+northRoots[i].x)/2,
      z:(north.z0+north.z1)/2-.025,index:i,full:true})),
    ...garageRoots.map((root,i)=>({...root,full:i%2===1})),
  ];
  for(const root of matureRoots){
    const besideGarage=!root.id.startsWith('north-'),bed=besideGarage?garageItem:northItem;
    if(root.full)fullBush(bed,root,besideGarage);
    else rosePlant(bed,root,false);
  }
  for(let i=0;i<21;i++)lowFlowers(northItem,north.x0+.22+i*(north.x1-north.x0-.44)/20,north.z1-.25+(i%3)*-.055,i,4+(i%2));
  for(const [segmentIndex,b]of garageSegments.entries()){
    const count=Math.max(2,Math.round((b.z1-b.z0)/.39));
    for(let i=0;i<count;i++)lowFlowers(garageItem,b.x1-.25-(i%3)*.045,b.z0+.14+i*(b.z1-b.z0-.28)/Math.max(1,count-1),30+i+segmentIndex*20,4+(i%2));
  }
  const result=kit.finish();
  let triangles=0,batches=0;result.group.traverse(m=>{if(m.isMesh){triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;batches++;}});
  const metadata={sourcePhotos:references,sourceYear:1986,eraMapping:{1981:'Small separate rose plants directly in grass; no soil beds or edging',1987:'Two larger rose and low-flower beds with dark soil and single-row brick edging',2026:'No garden meshes; existing future overgrowth is separate'},
    earlyPlantCount:roots.length,laterRoseCount:matureRoots.length,blooms,lowFlowerCount:flowerCount,brickCount,brickCourses:1,brickHeight,
    floorY,northBed:{...north},garageEastBed:{...garageBed,wallX,wallNorth,wallSouth,segments:garageSegments.map(b=>({...b})),doorGap:{...doorGap}},
    plants:plantRecords,triangles,batches,colliderCount:0,dimensionsEstimated:true,ownership:'own-property',
    replacesExistingIds:Array.from({length:8},(_,i)=>'backyard-rose-'+i),
    preserves:'Garage openings and steps, north fence, trees, pool, playset and future overgrowth'};
  result.group.userData.roseGardens=metadata;
  return {...result,metadata,notes:[
    'In 1981, very small separate rose plants rise directly from the existing grass, without dark soil patches or brick edging.',
    'The 1986 garden photographs inform the 1987 scene: larger loose rose shrubs, low pink and lavender flowers, exposed dark soil and a single low row of weathered bricks beside the north fence and the full east garage wall. The existing side entrance remains clear through an unplanted gap.',
    'In 1987 the full flowering shrubs alternate with the looser pink rose plants along the back fence and garage. The individual flowers stay small on both kinds of bush.',
    'Plant counts, complete bed extents and measurements are fitted estimates. These gardens add no colliders and disappear in 2026, leaving the separate future overgrowth unchanged.',
  ]};
}
