/* The two requested books stand together on the dining table in both years.
 * The later wooden city keeps its coffee-table placement. Binding colors and compact
 * hardback dimensions are interpretations, not a claim about an edition.
 */
import {createFurnishingKit} from './furnishing-kit.js';

function coverLettering(THREE,kind){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768;
  const c=canvas.getContext('2d');if(!c)return null;
  c.clearRect(0,0,512,768);c.strokeStyle='#bca56d';c.fillStyle='#dfc68b';
  c.lineWidth=2;c.strokeRect(34,34,444,700);c.lineWidth=1;c.strokeRect(42,42,428,684);
  c.textAlign='center';c.textBaseline='middle';
  if(kind==='bible'){
    c.font='bold 61px Georgia, serif';c.fillText('HOLY',256,226,410);c.fillText('BIBLE',256,302,410);
    c.fillRect(184,370,144,2);c.fillRect(211,379,90,1);
  }else{
    c.font='bold 47px Georgia, serif';c.fillText('SCIENCE',256,192,420);
    c.font='27px Georgia, serif';c.fillText('AND',256,250,410);
    c.font='bold 47px Georgia, serif';c.fillText('HEALTH',256,309,420);
    c.fillRect(180,368,152,2);
    c.font='30px Georgia, serif';c.fillText('Mary Baker Eddy',256,444,410);
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;texture.name=kind==='bible'?'Holy Bible gold cover lettering':'Science and Health by Mary Baker Eddy gold cover lettering';
  return texture;
}

export function buildLivingReadingBooks(THREE,plan,{support}={}){
  if(!support?.geometryBounds)throw new Error('The reading books need their existing dining table.');
  const kit=createFurnishingKit(THREE,plan,'Bible and Science and Health on the dining table');
  const top=support.geometryBounds.max[1],c=Math.cos(support.yaw),s=Math.sin(support.yaw);
  // Keep the full pair inside the oval's broad central field, with room
  // around their bookends and clear of all six chair positions.
  const backZ=-.10;
  const covers=[
    {id:'living-holy-bible',title:'Holy Bible',kind:'bible',x:-.085,width:.137,height:.218,depth:.029,color:0x272622},
    {id:'living-science-and-health',title:'Science and Health',author:'Mary Baker Eddy',kind:'science',x:.085,width:.145,height:.222,depth:.030,color:0x243d4a},
  ];
  const paper=kit.material('Reading books warm ivory paper edges',0xded5b9,{wood:false,roughness:.96});
  const lines=kit.material('Reading books fine page-edge shading',0xb0a486,{wood:false,roughness:.95});
  const gold=kit.material('Reading books muted gold spine rules',0xb69b5f,{wood:false,metalness:.28,roughness:.52});
  const bookend=kit.material('Reading books small dark metal bookends',0x303633,{wood:false,metalness:.44,roughness:.62});
  function rounded(parent,name,w,h,d,x,y,z,material,r=.002){
    const geometry=new THREE.BoxGeometry(w,h,d,4,4,4),p=geometry.attributes.position,half=[w/2,h/2,d/2];
    r=Math.min(r,...half.map(v=>v*.42));
    const v=new THREE.Vector3(),core=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);core.set(...v.toArray().map((q,j)=>Math.max(-half[j]+r,Math.min(half[j]-r,q))));
      v.sub(core).normalize().multiplyScalar(r).add(core);p.setXYZ(i,v.x,v.y,v.z);
    }
    geometry.computeVertexNormals();return kit.mesh(parent,name,geometry,material,x,y,z);
  }
  for(const def of covers){
    const {width:w,height:h,depth:d}=def;
    const p=kit.item({id:def.id,name:def.title+(def.author?' by '+def.author:''),title:def.title,author:def.author,
      roomId:'dining',x:support.x+def.x*c+backZ*s,z:support.z-def.x*s+backZ*c,yaw:support.yaw,
      width:w+.004,height:h,depth:d,bottom:top-plan.floorY,collide:false,category:'detail',symbol:'book',eras:[1981,1987],
      supportId:support.id,pose:'Upright hardback, front cover facing the south end of the dining table',confirmedTitles:true,dimensionsEstimated:true,
      notes:'Jared places this book on the dining table in both childhood years. The compact hardback and its bookend stand within the oval tabletop. Cover colors, restrained gold lettering, dimensions and bookends are modeled interpretations; no edition, date or translation is asserted.'});
    const cloth=kit.material(def.title+' dark cloth binding',def.color,{wood:false,roughness:.79});
    rounded(p,def.title+' recessed paper block',w-.007,h-.007,d-.0045,.001,h/2,0,paper,.0011);
    for(const side of [-1,1])rounded(p,def.title+' cloth hard cover',w,h,.0018,0,h/2,side*(d/2-.0009),cloth,.0006);
    rounded(p,def.title+' rounded bound spine',.007,h,d,-w/2+.0025,h/2,0,cloth,.002);
    for(let j=1;j<21;j++){
      const z=-d/2+.002+j*(d-.004)/22;
      kit.box(p,'Fine page edges on the open fore-edge',.0003,h-.010,.00015,w/2-.0024,h/2,z,lines);
      kit.box(p,'Fine page edges at the book head',w-.010,.00015,.00015,.001,h-.0034,z,lines);
    }
    for(const yy of [.023,h-.025])kit.box(p,'Gold rule across rounded spine',.00035,.0012,d*.77,-w/2-.00105,yy,0,gold);
    const lettering=kit.material(def.title+' legible gold cover title',0xffffff,{wood:false,roughness:.72,transparent:true,alphaTest:.06,depthWrite:false});
    if(!lettering.map)lettering.map=coverLettering(THREE,def.kind);
    if(lettering.map){
      const face=kit.mesh(p,def.title+' readable cover lettering',new THREE.PlaneGeometry(w-.006,h-.006),lettering,0,h/2,d/2+.00016);
      face.castShadow=false;
    }
    // These small L-shaped supports are included with each book, entirely
    // within the narrow tabletop strip. They keep the upright pair plausible.
    const side=def.kind==='bible'?-1:1,x=side*(w/2+.0014);
    kit.box(p,'Small upright bookend',.0018,.063,d-.004,x,.0315,0,bookend);
    kit.box(p,'Bookend foot tucked under the volume',.025,.0008,d-.004,x-side*.0125,.0004,0,bookend);
  }
  const result=kit.finish();
  result.group.userData.readingBooks={supportId:support.id,tableTopY:top,eras:[1981,1987],
    titles:covers.map(({id,title,author})=>({id,title,author})),placement:'Together near the center of the dining table',
    lettering:'Legible gold serif titles and Mary Baker Eddy author credit',bindingDesignInferred:true};
  return result;
}
