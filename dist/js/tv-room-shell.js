/* Thin family/TV-room finishes interpreted from IMG_9946, IMG_9947,
 * IMG_9960 and IMG_9961. Existing room boundaries and apertures are fixed.
 * Only the three separate childhood drawings use supplied photo textures.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {tvRoomLayout} from './tv-room-layout.js';

function oakGrain(THREE,variant){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024;
  const c=canvas.getContext('2d');if(!c)return null;
  let seed=570612+variant*181;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const colors=[['#ba8c58','#c69a65'],['#c39560','#d0a875'],['#b98b56','#c69b68'],['#bd905e','#cca16c']][variant%4];
  const gradient=c.createLinearGradient(0,0,256,0);gradient.addColorStop(0,colors[0]);gradient.addColorStop(.45,colors[1]);gradient.addColorStop(1,colors[0]);c.fillStyle=gradient;c.fillRect(0,0,256,1024);
  for(let i=0;i<260;i++){
    const x=random()*256,phase=random()*6.28,amplitude=1+random()*5;
    c.strokeStyle=`rgba(78,49,25,${.025+random()*.065})`;c.lineWidth=.35+random()*.7;c.beginPath();
    for(let y=0;y<=1024;y+=12){const px=x+Math.sin(y*.006+phase)*amplitude+Math.sin(y*.021+phase)*.8;y?c.lineTo(px,y):c.moveTo(px,y);}c.stroke();
  }
  // Fine nested arches give the broad oak-veneer cathedral figure visible in
  // the photographs. The lines remain small compared with the whole panel.
  for(let knot=0;knot<2;knot++){
    const center=78+random()*92,apex=95+knot*440+random()*90;
    for(let ring=0;ring<17;ring++){
      const width=11+ring*6.3,length=190+ring*22,top=apex-ring*7;
      c.strokeStyle=`rgba(88,53,27,${.12+random()*.10})`;c.lineWidth=.6+random()*.75;c.beginPath();
      c.moveTo(center-width,top+length);c.bezierCurveTo(center-width*.92,top+length*.45,center-width*.55,top+length*.11,center,top);
      c.bezierCurveTo(center+width*.55,top+length*.11,center+width*.92,top+length*.45,center+width,top+length);c.stroke();
    }
  }
  for(let i=0;i<750;i++){c.fillStyle=random()>.45?'rgba(247,218,168,.06)':'rgba(77,43,20,.05)';c.fillRect(random()*256,random()*1024,.35+random()*.55,1+random()*7);}
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;map.name=`Original fine oak grain ${variant+1}`;return map;
}

export function buildTVRoomShell(THREE,site,plan,assets={}){
  const room=plan.rooms.find(room=>room.id==='family');
  if(!room)throw new Error('The family room is required for its TV-room finishes.');
  const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);
  const L=Math.min(...xs),R=Math.max(...xs),N=Math.min(...zs),S=Math.max(...zs),cx=(L+R)/2,cz=(N+S)/2;
  const H=plan.wallTop-plan.floorY,t=plan.wallThickness??.12,skin=.004;
  const kit=createFurnishingKit(THREE,plan,'Photographed TV-room wall finishes');
  const oak=[0,1,2,3].map(i=>{
    const map=oakGrain(THREE,i),mat=kit.material(`TV-room honey oak veneer ${i+1}`,map?0xffffff:[0xbd915f,0xc39a69,0xb88b59,0xc19a68][i],{wood:false,roughness:.69});
    if(map){mat.map=map;mat.bumpMap=map;mat.bumpScale=.00035;mat.needsUpdate=true;}return mat;
  });
  const groove=kit.material('TV-room narrow dark panel grooves',0x705134,{wood:false,roughness:.95});
  const trim=kit.material('TV-room honey oak base and top trim',0x9f7044,{roughness:.64});
  const paper=kit.material('Childhood drawing paper edge',0xe9e5d4,{wood:false,roughness:1});
  const walls=kit.item({id:'family-photo-wall-finish',name:'Honey oak TV-room paneling',roomId:'family',x:cx,z:cz,width:R-L-.008,depth:S-N-.008,height:H,collide:false,category:'wall-finish',symbol:'wall',
    notes:'Four-millimetre oak skins cover only existing family-room interior wall faces. Doorways and the courtyard picture window retain their original clear apertures. Extent and panel widths are inferred from the supplied photographs.'});
  const placedPanels=[],apertures=[];
  function boxOnWall(label,axis,fixed,a,b,y0,y1,depth,normal,mat){
    if(b-a<.001||y1-y0<.001)return null;
    const x=(axis==='x'?(a+b)/2:fixed)-cx,z=(axis==='x'?fixed:(a+b)/2)-cz;
    const mesh=kit.box(walls,label,axis==='x'?b-a:depth,y1-y0,axis==='x'?depth:b-a,x,(y0+y1)/2,z,mat);
    mesh.castShadow=false;return mesh;
  }
  function pieces(a,b,holes,bottom=.005,top=H-.005){
    const cuts=[a,b,...holes.flatMap(h=>[Math.max(a,Math.min(b,h.a)),Math.max(a,Math.min(b,h.b))])].sort((x,y)=>x-y);
    const out=[];
    for(let i=0;i<cuts.length-1;i++){
      const lo=cuts[i],hi=cuts[i+1];if(hi-lo<.0001)continue;
      let intervals=[[bottom,top]];
      for(const h of holes){
        if((lo+hi)/2<=h.a||(lo+hi)/2>=h.b)continue;
        intervals=intervals.flatMap(([a,b])=>h.top<=a||h.bottom>=b?[[a,b]]:[[a,Math.min(b,h.bottom)],[Math.max(a,h.top),b]].filter(p=>p[1]-p[0]>.0001));
      }
      for(const [y0,y1]of intervals)out.push({a:lo,b:hi,y0,y1});
    }
    return out;
  }
  function wallFinish(name,axis,face,a,b,normal,holes=[]){
    apertures.push(...holes.map(h=>({wall:name,axis,face,...h})));
    for(const p of pieces(a,b,holes))boxOnWall(`${name} dark groove backing`,axis,face+normal*.001,p.a,p.b,p.y0,p.y1,.002,normal,groove);
    let board=0,start=a;
    while(start<b-.001){
      const width=[.205,.225,.195,.235,.215][board%5],end=Math.min(b,start+width);
      for(const p of pieces(start+.0012,end-.0012,holes)){
        const m=boxOnWall(`${name} vertical oak panel ${board+1}`,axis,face+normal*.004,p.a,p.b,p.y0,p.y1,skin,normal,oak[board%4]);
        if(!m)continue;
        // Grain phase is continuous above and below apertures, in physical
        // wall height. Each narrow board gets one broad veneer figure.
        const g=m.geometry,pos=g.attributes.position,uv=g.attributes.uv;
        for(let i=0;i<pos.count;i++){
          const along=(axis==='x'?pos.getX(i):pos.getZ(i))+(p.a+p.b)/2;
          const y=pos.getY(i)+(p.y0+p.y1)/2;
          uv.setXY(i,(along-start)/(end-start),y/H);
        }
        placedPanels.push({wall:name,axis,face:face+normal*.006,a:p.a,b:p.b,bottom:p.y0,top:p.y1});
      }
      start=end;board++;
    }
    // Narrow wood overlays sit just beyond the existing base trim; the small
    // extra depth changes the finish only, never the clear doorway width.
    for(const p of pieces(a,b,holes,.008,.105))boxOnWall(`${name} wood baseboard`,axis,face+normal*.021,p.a,p.b,p.y0,p.y1,.008,normal,trim);
    for(const p of pieces(a,b,holes,H-.052,H-.006))boxOnWall(`${name} wood top trim`,axis,face+normal*.008,p.a,p.b,p.y0,p.y1,.010,normal,trim);
    for(const h of holes.filter(h=>h.kind==='door')){
      for(const [lo,hi]of [[h.a-.048,h.a],[h.b,h.b+.048]])boxOnWall(`${name} oak doorway casing`,axis,face+normal*.028,Math.max(a,lo),Math.min(b,hi),.005,h.top,.006,normal,trim);
      boxOnWall(`${name} oak doorway head`,axis,face+normal*.028,Math.max(a,h.a-.048),Math.min(b,h.b+.048),h.top,h.top+.048,.006,normal,trim);
    }
  }
  const partitionHoles=id=>{
    const wall=plan.walls.find(w=>w.id===id);if(!wall)throw new Error(`Missing TV-room partition ${id}`);
    const vertical=Math.abs(wall.b[1]-wall.a[1])>Math.abs(wall.b[0]-wall.a[0]),origin=wall.a[vertical?1:0];
    return(wall.openings||[]).map(o=>({a:origin+o.center-o.width/2,b:origin+o.center+o.width/2,bottom:0,top:o.height??2.04,kind:'door',id:o.id}));
  };
  const westFace=L+t/2,eastFace=R-t/2,southFace=S-t/2;
  wallFinish('West family/kitchen wall','z',westFace,N+.012,S-t/2-.002,1,partitionHoles('kitchen-family'));
  wallFinish('East family/hall wall','z',eastFace,N+.012,S-t/2-.002,-1,partitionHoles('family-hall'));
  wallFinish('South sofa wall','x',southFace,L+t/2+.002,R-t/2-.002,-1,partitionHoles('family-living'));
  const h=site.house,window=h.exteriorOpenings.familyWindow;
  const windowX=window.x;
  const windowBottom=h.wallY+.035+window.sillAboveFloor-plan.floorY;
  // The short new north return has its room-facing surface on the same N
  // plane as the courtyard wall. One continuous finish closes that join.
  wallFinish('North courtyard window wall','x',N+.010,L+t/2+.002,R-t/2-.002,1,[{
    a:windowX-window.width/2,b:windowX+window.width/2,bottom:windowBottom,top:windowBottom+window.height,kind:'window',id:'family-picture-window'
  }]);

  // The outside view IMG_0032 resolves pale gathered side curtains behind the
  // large courtyard window. Only the visible silhouette and subdued hue are
  // reproduced; a small fabric pattern cannot be established from the print.
  const curtainLeft=windowX-window.width/2-.025;
  const curtainRight=Math.min(windowX+window.width/2+.025,R-t/2-.008);
  const curtainX=(curtainLeft+curtainRight)/2,curtainZ=N+.065;
  const curtainLow=windowBottom-.025,curtainHigh=windowBottom+window.height+.075;
  const cloth=kit.material('Rear window pale warm linen curtains',0xc6b5a8,{wood:false,roughness:1,side:THREE.DoubleSide});
  const binding=kit.material('Rear curtain pale gathered tiebacks',0xa99583,{wood:false,roughness:1});
  const pole=kit.material('Rear window small aged metal curtain rod',0xa6a18f,{wood:false,roughness:.62,metalness:.24});
  const dressing=kit.item({id:'family-rear-window-curtains',name:'Pale gathered courtyard-window curtains',roomId:'family',
    x:curtainX,z:curtainZ,width:curtainRight-curtainLeft,depth:.11,height:curtainHigh+.045,
    collide:false,category:'window-dressing',symbol:'window',sourcePhoto:'IMG_0032.jpeg',
    notes:'Pale warm side curtains gathered at mid-height follow the visible rear-window photograph. Exact cloth color and pattern are uncertain. The dressing lies inside the existing window and does not alter its aperture, window barrier or room boundaries.'});
  const rod=kit.cylinder(dressing,'Small rear curtain horizontal rod',.009,.009,curtainRight-curtainLeft,
    0,curtainHigh+.025,.028,pole,10);rod.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
    const outer=side<0?curtainLeft:curtainRight,positions=[],uvs=[],indices=[],rows=20,cols=24;
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const v=row/rows,u=col/cols,y=curtainLow+(curtainHigh-curtainLow)*v;
      const width=.13+.29*(1-Math.exp(-Math.pow((v-.43)/.18,2)));
      const x=outer-side*u*width;
      const z=.018+Math.sin(u*Math.PI*10)*.014*(width/.42)+.004*Math.sin(v*4.2+u);
      positions.push(x-curtainX,y,z);uvs.push(u,v);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const a=row*(cols+1)+col,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    kit.mesh(dressing,'Pale rear curtain gathered pleats',geo,cloth);
    kit.box(dressing,'Narrow rear curtain fabric tie',.136,.023,.024,
      outer-side*.065-curtainX,curtainLow+(curtainHigh-curtainLow)*.43,.012,binding);
    for(let i=0;i<5;i++){
      const ring=kit.mesh(dressing,'Tiny rear curtain hanging ring',new THREE.TorusGeometry(.014,.002,5,10),pole,
        outer-side*(.035+i*.083)-curtainX,curtainHigh+.020,.028);ring.rotation.y=Math.PI/2;
    }
  }

  const artworks=[
    {key:'Portrait',id:'portrait',name:'Smiling figure childhood drawing',aspect:12/17,referenceHeight:.48,top:1.99},
    {key:'Landscape',id:'landscape',name:'Central framed childhood watercolor',aspect:4/3,referenceWidth:.48*24/17,referenceCenterY:1.75,referenceHeight:.48,top:1.99,framed:true,reference:'92B3B11A-1887-4B3F-83F7-179837DF3A45.webp'},
    {key:'Abstract',id:'abstract',name:'Small colorful childhood painting',aspect:32/25,referenceHeight:.35,top:1.92}
  ];
  const gap=.18;
  for(const art of artworks){
    art.aspect=assets[`drawing${art.key}Aspect`]??art.aspect;
    art.width=assets[`drawing${art.key}Width`]??art.referenceWidth??art.referenceHeight*art.aspect;
    art.height=art.width/art.aspect;
    if(art.referenceCenterY!==undefined)art.top=art.referenceCenterY+art.height/2;
  }
  const total=artworks.reduce((n,a)=>n+a.width,0)+gap*2;
  // Keep the drawings with the sofa when the west side of the room grows;
  // recentering them on the room would move them only half as far as the sofa.
  let right=(assets.drawingsCenterX??tvRoomLayout.drawingsCenterX)+total/2;
  for(const art of artworks){
    const x=right-art.width/2,z=southFace-.012,bottom=art.top-art.height;
    const item=kit.item({id:`family-drawing-${art.id}`,name:art.name,roomId:'family',x,z,width:art.width,depth:art.framed?.020:.003,height:art.height,bottom,collide:false,eras:[1987],category:'wall-art',symbol:'picture',sourcePhoto:art.reference??'IMG_9961.jpeg',textureKey:`drawing${art.key}Texture`,
      notes:art.framed?'The complete supplied framed watercolor is used without cropping or redrawing. Its original width and center are retained above the sofa, with the correct image aspect and a shallow dark backing. The mat and front frame are already in the image.':'Exact individually cropped childhood artwork supplied as a texture. Unframed sheets keep the photographed order and relative proportions. Physical size and this south-wall placement above the couch are inferred.'});
    if(art.framed){
      const edge=kit.material('Central watercolor dark teal frame edges',0x263b39,{wood:false,roughness:.46});
      kit.box(item,'Shallow backing for the complete framed painting',art.width,art.height,.018,0,art.height/2,0,edge);
    }else kit.box(item,'Unframed thin drawing paper',art.width,art.height,.0007,0,art.height/2,0,paper).castShadow=false;
    const surface=kit.material(`Photographed childhood drawing ${art.id}`,0xffffff,{wood:false,roughness:1,side:THREE.DoubleSide});
    surface.map=assets[`drawing${art.key}Texture`]||null;surface.needsUpdate=true;
    const face=kit.mesh(item,`Original ${art.id} drawing face`,new THREE.PlaneGeometry(art.width,art.height),surface,0,art.height/2,art.framed?-.0096:-.00055);
    // Viewed from the family room toward the south wall, image-left is east.
    // Rotating the whole plane preserves its UVs, so the artwork is not mirrored.
    face.rotation.y=Math.PI;face.castShadow=false;
    right-=art.width+gap;
  }
  const result=kit.finish();
  result.group.userData={...result.group.userData,referencePhotos:['IMG_9946.jpeg','IMG_9947.jpeg','IMG_9960.jpeg','IMG_9961.jpeg','IMG_0032.jpeg','92B3B11A-1887-4B3F-83F7-179837DF3A45.webp'],panelSkinThickness:skin,panelCount:placedPanels.length,panels:placedPanels,apertures,doorsUnchanged:true,windowUnchanged:true,artOrderFromRoom:['portrait','landscape','abstract'],drawingEras:[1987],rearCurtains:{sourcePhoto:'IMG_0032.jpeg',x0:curtainLeft,x1:curtainRight,z:curtainZ,bottom:curtainLow,top:curtainHigh,centralGlazingClear:true}};
  return {...result,setCutaway(on){result.group.visible=!on;},notes:[
    'The TV room is the existing family room. Honey oak vertical paneling, fine grain and narrow dark grooves follow IMG_9946, IMG_9947, IMG_9960 and IMG_9961. Panel widths and unseen wall coverage are estimates.',
    'Four-millimetre inside skins and wood trim preserve the existing doorways and large north window. IMG_0032 adds pale gathered curtains at the window sides; the central glazing stays clear. No family-room exterior door or new collision volume is added.',
    'The two small childhood drawings and central framed watercolor keep their photographed order and appear only in 1987. The center uses the complete newer supplied image, including its mat and frame; the smaller works retain their original crops. The center width and position are retained while its height follows the new image aspect.'
  ]};
}
