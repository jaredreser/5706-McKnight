// IMG_0110. A smooth, inflated inner tube with a clock and a hand-lettered board.
export function drivewayTimeMachine(T,kit,{makeItem,box,cylinder,torus,rod},travel){
  const x=-9.26,z=4.55;
  const p=makeItem('driveway-time-machine','Time Machine',x,z,1.46,1.49,.88,{
    roomId:'driveway',category:'toy',symbol:'time-machine',sourcePhotos:['IMG_0110.jpeg'],bottom:.018,eras:[1987],
    notes:'Smooth dark inner tube on the east side of the driveway. Jared confirms this toy was absent in 1981. In the later childhood setting the child can enter it to discover 2026. The flexible toy leaves the driving route clear.'});
  const rubber=kit.material('Inflated charcoal rubber',0x242126,{roughness:.41});
  const edge=kit.material('Faint vulcanized seam',0x353036,{roughness:.56});
  const red=kit.material('Red enamel alarm clock',0xa02d24,{roughness:.29,metalness:.19});
  const ivory=kit.material('Enamel clock face',0xffefcc,{roughness:.48});
  const black=kit.material('Dark clock hands',0x231f22);
  const metal=kit.material('Brass clock hardware',0xdaa95b,{roughness:.29,metalness:.68});
  const timber=kit.material('Sign wood',0xa2744a);
  const ring=kit.mesh(p,'Smooth black inner tube',new T.TorusGeometry(.518,.195,44,112),rubber,0,.179,0);
  ring.rotation.x=-Math.PI/2;ring.scale.z=.927;
  for(const side of [-1,1]){
    const seam=kit.mesh(p,'Rubber mold line',new T.TorusGeometry(.712,.0022,6,100),edge,0,.179+side*.023,0);
    seam.rotation.x=-Math.PI/2;
  }
  rod(p,'Inner tube valve',[.24,.22,.24],[.193,.247,.193],.011,rubber);
  const clock=new T.Group();p.add(clock);clock.position.set(0,.544,-.456);clock.rotation.x=-.37;
  function disc(name,r,h,z,m){
    const mesh=cylinder(clock,name,r,r,h,0,0,z,m,64);mesh.rotation.x=Math.PI/2;return mesh;
  }
  disc('Alarm clock shell',.182,.112,0,red);disc('Cream dial',.166,.012,.056,ivory);
  torus(clock,'Polished rim',.170,.009,0,0,.064,metal,false,64);
  for(const s of [-1,1]){
    rod(clock,'Short clock foot',[s*.086,-.124,0],[s*.108,-.201,0],.012,metal);
    rod(clock,'Alarm bell stem',[s*.09,.119,0],[s*.132,.202,0],.008,metal);
    const bell=kit.mesh(clock,'Twin alarm bell',new T.SphereGeometry(.068,28,14,0,Math.PI*2,0,Math.PI/2),red,s*.117,.171,0);
    bell.scale.y=.76;bell.rotation.z=-s*.55;
  }
  rod(clock,'Striker',[0,.163,0],[0,.220,0],.006,metal);
  box(clock,'Alarm hammer',.068,.017,.022,0,.22,0,metal);
  function ink(name,width,height,draw){
    const mat=kit.material(name,0xffffff,{roughness:.72});
    if(!mat.map&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const c=canvas.getContext('2d');draw(c);mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;
    }
    return mat;
  }
  const dial=ink('Twelve numeral dial',512,512,c=>{
    c.fillStyle='#fff0cc';c.fillRect(0,0,512,512);c.translate(256,256);c.fillStyle='#27211e';c.font='bold 60px serif';c.textAlign='center';c.textBaseline='middle';
    for(let k=0;k<60;k++){
      c.save();c.rotate(k*Math.PI/30);c.fillRect(k%5?-1:-3,-247,k%5?2:6,k%5?11:21);c.restore();
      if(!(k%5))c.fillText(String(k/5||12),189*Math.sin(k*Math.PI/30),-189*Math.cos(k*Math.PI/30)+3);
    }
  });
  kit.mesh(clock,'Numbered clock face',new T.CircleGeometry(.164,64),dial,0,0,.0635);
  for(const [angle,len,width,m,h] of [[-1,.082,.014,black,.067],[1.05,.116,.010,black,.071],[3.32,.128,.004,red,.075]]){
    box(clock,'Clock hand',width,len,.004,Math.sin(angle)*len/2,Math.cos(angle)*len/2,h,m).rotation.z=-angle;
  }
  disc('Pivot',.012,.013,.076,metal);
  const label=ink('Time Machine lettering',768,204,c=>{
    c.fillStyle='#ffeab6';c.fillRect(0,0,768,204);c.strokeStyle='#af3a24';c.lineWidth=7;c.strokeRect(11,11,746,182);
    c.fillStyle='#213b59';c.textAlign='center';c.font='italic bold 105px serif';c.fillText('Time Machine',384,137,694);
    for(const side of [-1,1]){c.fillStyle='#a52f20';c.beginPath();c.arc(384+side*351,102,7,0,Math.PI*2);c.fill();}
  });
  const board=new T.Group();p.add(board);board.position.set(0,.316,.66);board.rotation.x=-.68;
  box(board,'Painted plywood board',.604,.166,.017,0,0,0,timber);
  kit.mesh(board,'Time Machine sign',new T.PlaneGeometry(.595,.158),label,0,0,.009);
  const isAvailable=()=>kit.group.visible&&travel.year()===1987;
  return {id:'driveway-travel',x,y:.55,z,range:2.12,isAvailable,
    destinationYear:2026,seatedEyeHeight:.60,furnishingIds:['driveway-time-machine'],
    getPrompt:()=> 'Enter Time Machine',
    activate:()=>isAvailable()?travel.go(2026):null};
}
