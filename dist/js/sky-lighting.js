import {buildOrion} from './orion.js';
import {daylightSky} from './sky.js';

function circleTexture(T,kind){
  if(typeof document==='undefined')return null;
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const c=cv.getContext('2d');
  const halo=kind==='halo',moon=kind==='moon';
  if(halo){
    const g=c.createRadialGradient(128,128,0,128,128,128);
    for(const [stop,a] of [[0,.69],[.22,.26],[.54,.08],[1,0]])g.addColorStop(stop,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,256,256);
  }else{
    c.fillStyle=moon?'#fff9e1':'#fffac1';c.beginPath();c.arc(128,128,126,0,Math.PI*2);c.fill();
    if(moon){
      for(const [x,y,r] of [[70,114,47],[94,83,32],[143,90,26],[181,113,19],[112,163,19],[198,175,26],[119,209,13],[61,163,12]]){
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='rgba(130,155,192,.21)';c.fill();
      }
    }
  }
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;
}
function skyObjects(T,night){
  const group=new T.Group();group.name=night?'Moon and stars':'Setting sun';
  const diameter=night?16:21;
  for(const halo of [false,true]){
    const m=new T.SpriteMaterial({map:circleTexture(T,halo?'halo':night?'moon':'sun'),color:halo?(night?0xaacaff:0xff963b):0xffffff,
      transparent:true,toneMapped:false,fog:false,depthWrite:false,blending:halo?T.AdditiveBlending:T.NormalBlending});
    const image=new T.Sprite(m);image.position.set(...(night?[-65,64,-204]:[-186,28,-92]));
    image.name=halo?'Halo':night?'Moon':'Sun';image.scale.setScalar(diameter*(halo?5.8:1));
    image.renderOrder=halo?-4:-3;group.add(image);
  }
  if(night){
    const orion=buildOrion(T);
    group.add(orion);
    const points=[],dir=new T.Vector3(),clearance=Math.cos(1.5*Math.PI/180);
    for(let i=0;i<1540;i++){
      const a=i*2.399963,h=.059+.94*((i*127)%1541)/1541,r=Math.sqrt(1-h*h);
      // Keep the random star field from filling in the gaps in the belt.
      dir.set(r*Math.cos(a),h,r*Math.sin(a));
      if(orion.userData.stars.some(star=>dir.dot(star.vector)>clearance))continue;
      points.push(245*dir.x,245*h,245*dir.z);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    const stars=new T.Points(g,new T.PointsMaterial({color:0xfff8e8,size:1.45,sizeAttenuation:false,transparent:true,opacity:.79,depthWrite:false,toneMapped:false,fog:false}));
    stars.name='Stars';stars.renderOrder=-5;group.add(stars);
  }
  return group;
}
export function createSkyLighting(T,scene,sun,fill){
  const sky=scene.getObjectByName('blue-sky-dome');
  const {color,position}=sky.geometry.attributes,blue=color.array.slice();
  const hemi=scene.children.find(o=>o.isHemisphereLight),ambient=scene.children.find(o=>o.isAmbientLight);
  const daytime=scene.environmentIntensity??1;
  const lights=[[-2.31,2.5,-4.5],[-.21,2.39,-10.2],[4.4,2.4,-5.5]].map(([x,y,z])=>{
    const l=new T.PointLight(0xffcb83,5.8,6.4,1.55);
    l.position.set(x,y,z);l.visible=false;l.name='Warm interior lighting';scene.add(l);return l;
  });
  const objects={};
  function apply(time){
    const day=time==='day',night=time==='night';
    const tones=night?[0x344870,0x172c56,0x0b1a3c,0x08102c,0x040720]:[0xffb054,0xff8248,0xfb7290,0xae619a,0x494780];
    if(day)color.array.set(blue);
    else{
      const stops=[0,.13,.26,.5,1],palette=tones.map(v=>new T.Color(v)),mix=new T.Color();
      for(let i=0;i<position.count;i++){
        const y=Math.max(0,position.getY(i)/daylightSky.radius);
        let j=1;while(j<4&&y>stops[j])j++;
        mix.copy(palette[j-1]).lerp(palette[j],(y-stops[j-1])/(stops[j]-stops[j-1]));
        color.setXYZ(i,mix.r,mix.g,mix.b);
      }
      if(!objects[time]){objects[time]=skyObjects(T,night);scene.add(objects[time]);}
    }
    color.needsUpdate=true;
    for(const [name,obj] of Object.entries(objects))obj.visible=time===name;
    scene.background.setHex(day?daylightSky.horizon:tones[0]);scene.fog.color.copy(scene.background);
    scene.environmentIntensity=day?daytime:night?.15:.52;
    hemi.color.setHex(day?0xe3eff3:night?0x9cb9ff:0xffc3c9);
    hemi.groundColor.setHex(day?0x7a8055:night?0x434773:0xa15c40);
    hemi.intensity=day?1.8:night?.63:1.25;
    ambient.color.setHex(day?0xfff1de:night?0xb5c7ff:0xffdab9);ambient.intensity=day?.2:night?.24:.32;
    sun.position.set(...(day?[-18,29,19]:night?[-12,26,-31]:[-33,9,-24]));
    sun.color.setHex(day?0xffeed3:night?0xb0d2ff:0xff9a48);sun.intensity=day?2.7:night?.68:2.36;
    fill.color.setHex(day?0xd7e9f4:night?0x8eafff:0xff96aa);fill.intensity=day?.48:night?.25:.55;
    for(const l of lights){l.visible=!day;l.intensity=night?5.8:2.15;}
  }
  return {apply};
}

// A light, uneven dusting on grass, with clear paths, patios and pavement.
// The clumps and their broken edges share a single static indexed mesh.
export function createGroundSnow(T,site){
  const positions=[],colors=[],indices=[],y=site.yardHeight+.006;
  let seed=706;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function patch(x,z,rx,rz,n){
    const base=positions.length/3,phase=random()*6.28;
    positions.push(x,y+.009,z);colors.push(.99,.99,1);
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n;
      const r=.82+.15*Math.sin(3*a+phase)+.16*Math.cos(5*a)+.26*(random()-.5);
      positions.push(x+rx*r*Math.cos(a),y,z+rz*r*Math.sin(a));
      colors.push(.66,.78,.88);
      indices.push(base,base+1+(j+1)%n,base+1+j);
    }
  }
  for(const [x,z,w,h] of [
    [-6.92,2.7,.81,.69],[-4.86,3.21,1.02,.48],[-2.05,2.01,.72,.44],
    [-5.79,7.81,1.21,.56],[-2.88,6.91,.93,.61],[-1.57,8.25,.65,.34],
    [3.21,3.27,.69,.53],[6.43,2.19,1.16,.65],[7.21,7.73,1.05,.58],[3.59,7.39,.9,.65],
    [-2.04,-23.4,.92,.61],[-1.79,-27.9,1.03,.55],[1.44,-18.64,.76,.73],
    [2.48,-25.9,1.3,.71],[5.76,-17.87,.83,.55],[5.83,-28,1.3,.72],[7.5,-21.36,1.05,.87]
  ]){
    patch(x,z,w,h,30);
    for(let i=0;i<17;i++){
      const a=random()*Math.PI*2,r=.9+.6*random(),size=.04+.18*random();
      patch(x+Math.cos(a)*r*w,z+Math.sin(a)*r*h,size,size*(.41+.56*random()),8);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const snow=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
  snow.name='Patches of Christmas snow on the lawns';
  snow.receiveShadow=true;
  return snow;
}
