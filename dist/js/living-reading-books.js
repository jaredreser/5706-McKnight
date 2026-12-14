/* Two family reading books lie on the dining table. The Science and Health
 * binding follows the supplied dark leather cover and cross-and-crown seal.
 */
import {createFurnishingKit} from './furnishing-kit.js';

function coverLettering(THREE,kind){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768;
  const c=canvas.getContext('2d');if(!c)return null;
  c.clearRect(0,0,512,768);c.strokeStyle='#bca56d';c.fillStyle='#dfc68b';
  c.textAlign='center';c.textBaseline='middle';
  if(kind==='bible'){
    c.lineWidth=2;c.strokeRect(34,34,444,700);c.lineWidth=1;c.strokeRect(42,42,428,684);
    c.font='bold 61px Georgia, serif';c.fillText('HOLY',256,226,410);c.fillText('BIBLE',256,302,410);
    c.fillRect(184,370,144,2);c.fillRect(211,379,90,1);
  }else if(kind==='spine'){
    // Narrow, gold-stamped spine from IMG_0365.
    c.scale(5,1);c.font='bold 18px Georgia, serif';
    for(const [i,line] of ['SCIENCE','AND','HEALTH','WITH KEY','TO THE','SCRIPTURES'].entries())
      c.fillText(line,51,176+i*24,88);
    c.font='bold 14px Georgia, serif';c.fillText('MARY BAKER EDDY',51,462,89);
    for(const y of [142,327,540,685])for(let x=3;x<97;x+=8)c.strokeRect(x,y,7,4);
  }else{
    // Match the supplied cross-and-crown seal, including the circular inscription.
    c.save();c.translate(256,384);c.scale(1,.965);
    c.fillStyle=c.strokeStyle='#ffda83';
    for(const r of [146,116]){c.beginPath();c.lineWidth=4;c.arc(0,0,r,0,Math.PI*2);c.stroke();}
    function arcText(label,start,end,reverse=false){
      const chars=Array.from(label);c.font='bold 18px Arial, sans-serif';
      const widths=chars.map(ch=>c.measureText(ch).width);
      const step=(end-start)/widths.reduce((a,b)=>a+b,0);
      let a=start;
      chars.forEach((ch,i)=>{
        const half=step*widths[i]/2;a+=half;
        c.save();c.translate(Math.cos(a)*131,Math.sin(a)*131);
        c.rotate(a+(reverse?-Math.PI/2:Math.PI/2));c.fillText(ch,0,0);c.restore();a+=half;
      });
    }
    arcText('HEAL THE SICK • RAISE THE DEAD',Math.PI*1.06,Math.PI*1.94);
    arcText('CLEANSE THE LEPERS • CAST OUT DEMONS',Math.PI*.985,Math.PI*.015,true);
    for(const x of [-130,130]){c.beginPath();c.arc(x,-10,4,0,Math.PI*2);c.fill();}
    c.save();c.rotate(.33);
    c.fillRect(-14,-105,28,207);c.fillRect(-53,-68,106,25);
    c.fillStyle='#bc843b';
    for(let x=-11;x<14;x+=5)c.fillRect(x,-103,1.5,203);
    c.restore();
    c.beginPath();c.moveTo(-40,-11);
    for(let x=-40;x<40;x+=20)c.quadraticCurveTo(x+10,33,x+20,-11);
    c.lineTo(29,39);c.quadraticCurveTo(0,48,-29,39);c.closePath();c.fill();
    for(let x=-40;x<=40;x+=20){c.beginPath();c.arc(x,-11,4,0,Math.PI*2);c.fill();}
    c.strokeStyle='#845225';c.lineWidth=2;
    c.beginPath();c.ellipse(0,36,29,6,0,0,Math.PI*2);c.stroke();
    for(let x=-23;x<=23;x+=11.5){c.beginPath();c.arc(x,23,2.2,0,Math.PI*2);c.stroke();}
    c.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;texture.name=kind==='bible'?'Holy Bible gold cover lettering':kind==='spine'?'Science and Health gold spine title':'Science and Health gold cross and crown';
  return texture;
}

export function buildLivingReadingBooks(THREE,plan,{support}={}){
  if(!support?.geometryBounds)throw new Error('The reading books need the existing dining table.');
  const kit=createFurnishingKit(THREE,plan,'Bible and Science and Health on the dining table');
  // Bottom edges toward the living room (+X). Rotate the spacing with the covers.
  const yaw=support.yaw+Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
  const top=support.geometryBounds.max[1];
  const backZ=.15;
  const covers=[
    {id:'living-holy-bible',title:'Holy Bible',kind:'bible',x:-.22,width:.137,height:.218,depth:.029,color:0x272622},
    {id:'living-science-and-health',title:'Science and Health',author:'Mary Baker Eddy',kind:'science',x:.07,width:.145,height:.222,depth:.030,color:0x39261d},
  ];
  const paper=kit.material('Reading books warm ivory paper edges',0xded5b9,{wood:false,roughness:.96});
  const lines=kit.material('Reading books fine page-edge shading',0xb0a486,{wood:false,roughness:.95});
  const gold=kit.material('Reading books muted gold spine rules',0xb69b5f,{wood:false,metalness:.28,roughness:.52});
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
      roomId:'dining',x:support.x+def.x*c+backZ*s,z:support.z-def.x*s+backZ*c,yaw,
      width:w+.004,height:d,depth:h,bottom:top-plan.floorY,collide:false,category:'detail',symbol:'book',eras:[1981,1987],
      supportId:support.id,pose:'Closed hardback facing the living room on the dining table',confirmedTitles:true,dimensionsEstimated:true,
      notes:'Jared requested these two books on the dining table. The Science and Health dark brown binding and circular gold cross-and-crown emblem follow the supplied references. Exact edition and dimensions remain estimates.'});
    const body=new THREE.Group();p.add(body);body.rotation.x=-Math.PI/2;body.position.set(0,d/2,h/2);
    const cloth=kit.material(def.title+' dark binding',def.color,{wood:false,roughness:.79});
    rounded(body,def.title+' recessed paper block',w-.007,h-.007,d-.0045,.001,h/2,0,paper,.0011);
    for(const side of [-1,1])rounded(body,def.title+' cloth hard cover',w,h,.0018,0,h/2,side*(d/2-.0009),cloth,.0006);
    rounded(body,def.title+' rounded bound spine',.007,h,d,-w/2+.0025,h/2,0,cloth,.002);
    for(let j=1;j<21;j++){
      const z=-d/2+.002+j*(d-.004)/22;
      kit.box(body,'Fine page edges on the open fore-edge',.0003,h-.010,.00015,w/2-.0024,h/2,z,lines);
      kit.box(body,'Fine page edges at the book head',w-.010,.00015,.00015,.001,h-.0034,z,lines);
    }
    if(def.kind==='science'){
      const spine=kit.material('Gold title and author on brown leather spine',0xffffff,{wood:false,roughness:.52,transparent:true,alphaTest:.05,depthWrite:false});
      if(!spine.map)spine.map=coverLettering(THREE,'spine');
      if(spine.map){
        const type=kit.mesh(body,'Science and Health spine lettering',new THREE.PlaneGeometry(d-.003,h-.005),spine,-w/2-.00126,h/2,0);
        type.rotation.y=-Math.PI/2;type.castShadow=false;
      }
    }else for(const yy of [.023,h-.025])kit.box(body,'Gold rule across rounded spine',.00035,.0012,d*.77,-w/2-.00105,yy,0,gold);
    const lettering=kit.material(def.title+' legible gold cover title',0xffffff,{wood:false,roughness:.72,transparent:true,alphaTest:.06,depthWrite:false});
    if(!lettering.map)lettering.map=coverLettering(THREE,def.kind);
    if(lettering.map){
      const face=kit.mesh(body,def.title+' readable cover lettering',new THREE.PlaneGeometry(w-.006,h-.006),lettering,0,h/2,d/2+.00016);
      face.castShadow=false;
    }
  }
  const result=kit.finish();
  result.group.userData.readingBooks={supportId:support.id,tableTopY:top,eras:[1981,1987],
    titles:covers.map(({id,title,author})=>({id,title,author})),placement:'Closed, cover-up toward the living room on the dining table',
    lettering:'Gold Bible title and photo-inspired gold Science and Health cross-and-crown emblem',bindingDesignInferred:true};
  return result;
}
