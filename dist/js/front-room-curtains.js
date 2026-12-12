/* The patterned drapes in IMG_0026 belong to the large front living/dining
 * room, as Jared identified. Geometry follows the existing south windows.
 * Only the fabric motif is interpreted here; no family photo is a wall map.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const frontCurtainEvidence={
  sourcePhoto:'IMG_0026.jpeg',
  room:'The open front living/dining room, facing McKnight Street',
  observed:['warm taupe/olive-brown side panels','pale elongated looping oval motif','cream pleated sheers','dark brown/brass pole','small turned finials and hanging rings'],
  interpretation:'The visible motif is authored as a small repeat. Exact dye colors, hidden hems, dimensions and its extension to both existing front-room windows are estimates.',
};

function patternedCloth(THREE){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
  const c=canvas.getContext('2d');if(!c)return null;
  c.fillStyle='#86765b';c.fillRect(0,0,256,512);
  let seed=5706026;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  // Small woven fibers keep the fabric matte while preserving the broad
  // pale loop, which is the clearly recognizable feature in the photograph.
  for(let x=0;x<256;x+=2){c.strokeStyle=x%4?'rgba(217,198,162,.055)':'rgba(50,44,32,.055)';c.lineWidth=.6;c.beginPath();c.moveTo(x,0);c.lineTo(x,512);c.stroke();}
  for(let y=0;y<512;y+=3){c.strokeStyle=y%2?'rgba(226,208,174,.035)':'rgba(47,40,29,.04)';c.lineWidth=.7;c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();}
  function loop(cx,cy,rx,ry){
    c.beginPath();c.moveTo(cx,cy-ry);
    c.bezierCurveTo(cx+rx*.37,cy-ry*.93,cx+rx*.96,cy-ry*.50,cx+rx,cy-ry*.12);
    c.bezierCurveTo(cx+rx*1.03,cy+ry*.32,cx+rx*.37,cy+ry*.94,cx,cy+ry);
    c.bezierCurveTo(cx-rx*.37,cy+ry*.94,cx-rx*1.03,cy+ry*.32,cx-rx,cy-ry*.12);
    c.bezierCurveTo(cx-rx*.96,cy-ry*.50,cx-rx*.37,cy-ry*.93,cx,cy-ry);
    c.closePath();
  }
  for(const cy of [-256,256,768]){
    loop(128,cy,82,218);c.strokeStyle='#bfb094';c.lineWidth=8.4;c.stroke();
    loop(128,cy,66,197);c.strokeStyle='#a99b80';c.lineWidth=3;c.stroke();
    for(const cx of [0,256]){loop(cx,cy+256,40,116);c.strokeStyle='#b1a286';c.lineWidth=5.2;c.stroke();}
    for(const y of [cy-243,cy+243]){
      c.beginPath();c.moveTo(128,y-13);c.lineTo(139,y);c.lineTo(128,y+13);c.lineTo(117,y);c.closePath();
      c.strokeStyle='#b9ab8e';c.lineWidth=3.2;c.stroke();
    }
  }
  for(let i=0;i<1500;i++){c.fillStyle=rand()>.5?'rgba(239,223,186,.055)':'rgba(47,39,27,.055)';c.fillRect(rand()*256,rand()*512,.6+rand(),.6+rand()*2);}
  const map=new THREE.CanvasTexture(canvas);map.name='Authored pale looping oval on taupe front-room drapery';
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  return map;
}

export function buildFrontRoomCurtains(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Photographed front living/dining curtains');
  const h=site.house,L=h.main.x0+h.wallInset,R=h.main.x1-h.wallInset,W=R-L;
  const frontZ=h.main.z1-h.porchDepth,insideZ=frontZ-plan.exteriorThickness-.06;
  const pattern=patternedCloth(THREE);
  const drape=kit.material('front-room taupe drapes with pale looping medallions',pattern?0xffffff:0x86765b,{wood:false,roughness:.97,side:THREE.DoubleSide});
  if(pattern){drape.map=pattern;drape.bumpMap=pattern;drape.bumpScale=.00024;drape.needsUpdate=true;}
  const sheer=kit.material('front-room cream translucent pleated sheers',0xeee5cd,{wood:false,roughness:1,side:THREE.DoubleSide,transparent:true,opacity:.64,depthWrite:false});
  const seam=kit.material('front-room subtle curtain hem stitching',0x938366,{wood:false,roughness:1});
  const sheerHem=kit.material('front-room cream sheer header and hem',0xe4d7bb,{wood:false,roughness:1,transparent:true,opacity:.72,depthWrite:false});
  const metal=kit.material('front-room dark aged brass curtain pole',0x59452e,{wood:false,roughness:.57,metalness:.48});
  const finial=kit.material('front-room dark turned curtain finials',0x4d3b29,{wood:false,roughness:.61,metalness:.25});
  const top=2.17,low=.045,rodY=2.225;
  const windows=[
    {id:'front-dining',name:'Front dining window',opening:'west',roomId:'dining'},
    {id:'front-living',name:'Front living window',opening:'middle',roomId:'living'},
  ].map(window=>{
    const opening=h.exteriorOpenings.frontWindows[window.opening];
    return {...window,x:L+W*opening.centerFraction,width:opening.width??W*opening.widthFraction};
  });
  const roomBounds=['dining','living'].map(id=>{
    const room=plan.rooms.find(r=>r.id===id);if(!room)throw new Error('Missing front room: '+id);
    return {id,minX:Math.min(...room.polygon.map(p=>p[0])),maxX:Math.max(...room.polygon.map(p=>p[0]))};
  });
  const segments=[];
  function pipe(parent,label,a,b,radius,mat){
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),v=to.clone().sub(from);
    if(v.length()<.0001)return;
    const mesh=kit.mesh(parent,label,new THREE.CylinderGeometry(radius,radius,v.length(),12),mat);
    mesh.position.copy(from.add(to).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
    return mesh;
  }
  function cloth(part,label,start,end,y0,y1,{mat,depth,folds,amplitude,uSize=.16,vSize=.36}){
    const lo=Math.max(start,part.x0),hi=Math.min(end,part.x1);if(hi-lo<.0001)return;
    const positions=[],uvs=[],indices=[],rows=y1-y0<.08?2:12,cols=Math.max(8,Math.ceil((hi-lo)*Math.max(42,folds*5)));
    for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
      const v=row/rows,x=lo+(hi-lo)*col/cols,y=y0+(y1-y0)*v;
      const phase=(x-start)*folds*Math.PI*2;
      const z=depth+Math.sin(phase)*amplitude+.0022*Math.sin(y*4+phase*.30);
      positions.push(x-part.cx,y,z);uvs.push((x-start)/uSize,y/vSize);
    }
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const a=row*(cols+1)+col,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=kit.mesh(part.object,label,geo,mat);mesh.castShadow=!mat.transparent;
  }
  for(const window of windows){
    const openingLeft=window.x-window.width/2,openingRight=window.x+window.width/2;
    const bounds={x0:openingLeft-.31,x1:openingRight+.31};
    const pieces=roomBounds.map(room=>({roomId:room.id,x0:Math.max(bounds.x0,room.minX),x1:Math.min(bounds.x1,room.maxX)})).filter(p=>p.x1-p.x0>.001);
    // The middle exterior window crosses only an open room-label boundary.
    // Split ownership records there, rather than moving either the window or
    // its curtains. Both ownership segments meet at exactly the same X value.
    for(const [index,piece]of pieces.entries()){
      const id=window.id+'-curtains'+(pieces.length>1?'-'+piece.roomId:'');
      const cx=(piece.x0+piece.x1)/2,object=kit.item({id,name:window.name+' patterned curtains and cream sheers',roomId:piece.roomId,x:cx,z:insideZ,width:piece.x1-piece.x0,depth:.12,height:2.275,bottom:0,collide:false,category:'window-dressing',symbol:'window',sourcePhoto:frontCurtainEvidence.sourcePhoto,
        notes:'The photo belongs to the large front living/dining room. Taupe looping drapes, pleated cream sheers, rings and a dark finial-ended pole fit the unchanged street-facing window. Hidden hems, scale and use on both front-room windows are inferred. This thin furnishing has no walking collider.'});
      const part={...piece,cx,object};
      const poleLeft=Math.max(openingLeft-.25,piece.x0),poleRight=Math.min(openingRight+.25,piece.x1);
      pipe(object,'front window dark brass curtain pole',[poleLeft-cx,rodY,-.014],[poleRight-cx,rodY,-.014],.013,metal);
      cloth(part,'cream lightly translucent sheer folds',openingLeft-.055,openingRight+.055,low+.01,top,{mat:sheer,depth:.025,folds:16,amplitude:.0085});
      cloth(part,'cream sheer gathered top tape',openingLeft-.055,openingRight+.055,top-.038,top,{mat:sheerHem,depth:.023,folds:16,amplitude:.0085});
      cloth(part,'cream sheer lower hem',openingLeft-.055,openingRight+.055,low+.01,low+.039,{mat:sheerHem,depth:.023,folds:16,amplitude:.0085});
      for(const side of [-1,1]){
        const edge=side<0?openingLeft:openingRight;
        const start=side<0?edge-.13:edge-.45,end=side<0?edge+.45:edge+.13;
        cloth(part,'taupe patterned side curtain with gathered vertical folds',start,end,low,top,{mat:drape,depth:-.020,folds:9,amplitude:.022});
        cloth(part,'side curtain folded lower hem',start,end,low+.008,low+.020,{mat:seam,depth:-.021,folds:9,amplitude:.022});
        for(let ring=0;ring<6;ring++){
          const x=start+.025+(end-start-.05)*ring/5;
          if(x<piece.x0||x>piece.x1)continue;
          const hanging=kit.mesh(object,'small dark brass curtain hanging ring',new THREE.TorusGeometry(.023,.0025,6,16),metal,x-cx,rodY-.007,-.014);hanging.rotation.y=Math.PI/2;
          pipe(object,'small curtain ring cloth hook',[x-cx,rodY-.026,-.015],[x-cx,top,-.015],.0015,metal);
        }
        const supportX=edge+side*.165;
        if(supportX>=piece.x0&&supportX<=piece.x1){
          kit.box(object,'small curtain bracket wall plate',.037,.075,.010,supportX-cx,rodY-.015,.050,metal);
          pipe(object,'projecting curtain pole support',[supportX-cx,rodY-.035,.045],[supportX-cx,rodY-.015,-.014],.005,metal);
        }
        const finialX=edge+side*.269;
        if(finialX>=piece.x0&&finialX<=piece.x1){
          const tip=kit.mesh(object,'dark turned oval curtain finial',new THREE.SphereGeometry(.029,16,10),finial,finialX-cx,rodY,-.014);tip.scale.set(1.28,1,1);
          const collar=kit.cylinder(object,'curtain finial narrow collar',.020,.020,.018,edge+side*.238-cx,rodY,-.014,metal,16);collar.rotation.z=Math.PI/2;
        }
      }
      segments.push({id,windowId:window.id,roomId:piece.roomId,x0:piece.x0,x1:piece.x1,z:insideZ});
    }
  }
  const result=kit.finish();
  result.group.userData={...result.group.userData,referencePhoto:frontCurtainEvidence.sourcePhoto,windowBoundsUnchanged:true,wallPatternsAdded:false,curtainBottom:low,curtainTop:top,poleHeight:rodY,
    windows:windows.map(w=>({...w,z:frontZ,bottom:h.wallY+.53,height:1.48})),segments};
  let visible=true,cutaway=false;
  const apply=()=>{result.group.visible=visible&&!cutaway;};
  return {...result,setVisible(on){visible=Boolean(on);result.setVisible(visible);apply();},setCutaway(on){cutaway=Boolean(on);apply();},notes:[
    'IMG_0026 is the large front living/dining room, explicitly identified by Jared. Its brown/taupe looping patterned side panels, cream pleated sheers and dark curtain pole dress the existing street-facing west and middle windows only.',
    'The curtains use an authored small repeating fabric motif, not a photograph of people. Colors, concealed hem details, physical scale and extension of the treatment to both windows remain estimates. The TV-room walls and curtains are unaffected.',
    'Both 1982 and 1986 retain this shared room treatment. The thin dressing adds no walking collision and is hidden in room-plan/cutaway mode. Existing walls, window apertures, room boundaries and furniture positions are unchanged.',
  ]};
}
