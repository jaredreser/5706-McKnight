// Front room, IMG_0377. Local +Z points toward the coffee table.
// The video shows the woven checks and dark shaped crest. The hidden
// ends, feet, cushion divisions and exact dimensions are estimates.
export function buildLivingSofa(T,kit,{canvasMap,fabric,roundedBox,physicalUV,rail,boxSeat,ellipsoid}){
  const sofa=kit.item({id:'living-former-family-sofa',name:'Light green sofa with a carved walnut crest',
    roomId:'living',x:-1.76,z:-6.23,yaw:0,width:2.08,depth:.86,height:1.015,symbol:'sofa',
    eras:[1981,1987],sourcePhotos:['IMG_0377.jpeg'],confirmedPlacement:true,
    notes:'A continuous pale green upholstered back topped by a dark, gently raised wood rail.'});

  // Alternating diagonal checks in broken zigzag rows. Physical UVs on all
  // upholstery keep the weave the same size across the back, arms and seats.
  const weave=canvasMap(T,'Light green woven chevron checks',384,384,(ctx,w,h)=>{
    const image=ctx.createImageData(w,h);
    const yarns=[[125,166,124],[181,210,166],[147,185,137],[200,219,181]];
    let seed=377;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const row=Math.floor(y/48),dir=row%2?-1:1;
      const u=x+dir*(y%48),v=x-dir*(y%48);
      const p=Math.floor((u+384)/24),q=Math.floor((v+384)/24);
      const tone=yarns[(p&1)+2*(q&1)];
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const grain=(seed/4294967296-.5)*11+((x+y)%4===0?5:-1);
      const seam=(u+384)%24<2?-11:(v+384)%24<2?8:0;
      const i=4*(y*w+x);
      for(let c=0;c<3;c++)image.data[i+c]=tone[c]+grain+seam;
      image.data[i+3]=255;
    }
    ctx.putImageData(image,0,0);
  });
  const cloth=fabric('Sage and cream checked living room upholstery',0xa3c39b,weave,weave);
  const cord=kit.material('Sage green sofa welt',0x869e72,{roughness:.94});
  const wood=kit.material('Living sofa carved dark walnut',0x482718,{roughness:.42,wood:true});
  const bead=kit.material('Living sofa polished walnut moulding',0x69412a,{roughness:.33,wood:true});
  for(const sign of [-1,1])for(const z of [-.336,.332]){
    const leg=[[.032,0],[.034,.009],[.029,.016],[.024,.041],[.041,.075],[.043,.085],[.038,.094],[.045,.134]];
    kit.mesh(sofa,'Turned sofa foot',new T.LatheGeometry(leg.map(v=>new T.Vector2(...v)),14),wood,sign*.911,0,z);
  }
  roundedBox(sofa,'Dark walnut lower rail',1.997,.073,.762,0,.135,0,wood,.027,{woodAlongX:true});
  roundedBox(sofa,'Upholstered seat deck',2.006,.185,.783,0,.238,.006,cloth,.045);
  rail(sofa,'Lower seat welt',[[-.955,.309,.398],[0,.309,.398],[.955,.309,.398]],.004,cord);
  for(let i=-1;i<=1;i++)boxSeat(sofa,.575,.591,i*.581,.411,.098,cloth,cord);

  // A single padded camelback. The crown and both mouldings follow its
  // silhouette, including the slight upward return toward the arms.
  const top=x=>.831+.099*Math.exp(-((x/.34)**2))+.037*(x**6);
  const edge=Array.from({length:41},(_,i)=>{const x=(i-20)*.048;return [x,top(x)];});
  function panel(name,points,depth,z,r,mat){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:3,bevelThickness:r,bevelSize:r});
    g.translate(0,0,-depth/2);physicalUV(g);
    const face=kit.mesh(sofa,name,g,mat,0,0,z);face.rotation.x=-.098;return face;
  }
  panel('Continuous checked upholstered back',[[-.96,.28],...edge,[.96,.28]],.115,-.244,.035,cloth);
  const lower=edge.map(([x,y])=>[x,y+.016]);
  const upper=edge.map(([x,y])=>[x,y+.055+.031*Math.exp(-((x/.111)**2))]);
  panel('Carved wood crest over the upholstered back',[...lower,...upper.slice().reverse()],.072,-.202,.005,wood);
  for(const line of [lower,upper]){
    const trim=rail(sofa,'Rounded bead on carved crest',line.map(([x,y])=>[x,y,-.162]),.005,bead,{segments:54});
    trim.rotation.x=-.098;
  }
  const lace=kit.material('White crocheted arm doilies',0xfffdf7,{side:T.DoubleSide,roughness:1,alphaTest:.34,wood:false});
  lace.map=canvasMap(T,'Crocheted white rosettes',512,512,c=>{
    c.clearRect(0,0,512,512);c.lineCap='round';c.strokeStyle='#fff';
    function loop(x,y,w,h,angle=0,weight=6){
      c.lineWidth=weight;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.stroke();
    }
    for(let y=64;y<512;y+=128)for(let x=64;x<512;x+=128){
      loop(x,y,59,59,0,9);loop(x,y,14,14,0,10);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        loop(x+Math.cos(a)*35,y+Math.sin(a)*35,20,7,a);
      }
    }
    for(let i=0;i<=512;i+=128)for(let j=0;j<=512;j+=128)loop(i,j,26,26,0,9);
    c.lineWidth=16;c.strokeRect(0,0,512,512);
  },{repeat:false});
  // Drape the crocheted square over both curved shoulders of each arm.
  const arc=[[-.101,.473],[-.097,.568],[-.094,.615],[-.08,.643],[-.054,.653],[0,.654],[.054,.653],[.08,.643],[.094,.615],[.097,.568],[.101,.473]];
  for(const side of [-1,1]){
    const clothPanel=new T.PlaneGeometry(1,1,arc.length-1,44),points=clothPanel.attributes.position;
    for(let i=0;i<points.count;i++){
      const col=i%arc.length,t=Math.floor(i/arc.length)/44,[x,y]=arc[col];
      const z=.307-t*.443+.009*Math.cos(col*Math.PI);
      points.setXYZ(i,side*.95+x+.003*Math.sin(t*25),y-z*.04+(col===0||col===10?.01*Math.cos(t*Math.PI*16):0),z);
    }
    clothPanel.computeVertexNormals();
    kit.mesh(sofa,'Scalloped white lace arm cover',clothPanel,lace).castShadow=false;
    const arm=roundedBox(sofa,'Rounded padded side arm',.154,.328,.734,side*.951,.442,.018,cloth,.061);
    arm.rotation.x=.038;
    roundedBox(sofa,'Rolled green arm cap',.177,.102,.727,side*.95,.596,.017,cloth,.045).rotation.x=.04;
    const border=[[-.064,-.119],[-.067,.069],[-.044,.133],[0,.149],[.044,.133],[.067,.069],[.064,-.119],[0,-.135]];
    rail(sofa,'Corded arm face',border.map(([x,y])=>[side*.951+x,.44+y,.393]),.0037,cord,{closed:true,segments:40});
    rail(sofa,'Walnut back stile',[[side*.978,.501,-.288],[side*.98,.78,-.314],[side*.975,.89,-.301],[side*.947,.902,-.295]],.022,wood);
    // Carved leaves rise gently at either shoulder of the central crest.
    for(let i=0;i<3;i++){
      const x=side*(.215+.027*i);
      ellipsoid(sofa,'Carved leaf',x,top(x)+.052,-.266,.028,.010,.014,bead).rotation.z=side*(.48-i*.4);
    }
  }
  ellipsoid(sofa,'Central wood boss',0,.971,-.252,.036,.023,.014,wood);
  return sofa;
}
