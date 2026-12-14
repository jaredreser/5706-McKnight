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
    c.fillStyle=moon?'#fff9e1':kind==='snow'?'#ffffff':'#fffac1';c.beginPath();c.arc(128,128,126,0,Math.PI*2);c.fill();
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
    const points=[];
    for(let i=0;i<1540;i++){
      const a=i*2.399963,h=.059+.94*((i*127)%1541)/1541,r=Math.sqrt(1-h*h);
      points.push(245*r*Math.cos(a),245*h,245*r*Math.sin(a));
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

// Keep individual flakes out of the house (including both wings) and garage.
// One small point cloud shares a single draw call. No opaque ground cover.
export function createSnow(T,site){
  const roof=[site.house.main,site.house.eastWing,site.house.westWing,site.garage];
  const points=[],speed=[],xs=[];
  let seed=706;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  while(xs.length<1320){
    const x=random()*37-19,z=random()*58-32;
    if(roof.some(b=>x>b.x0-.64&&x<b.x1+.64&&z>b.z0-.55&&z<b.z1+.55))continue;
    points.push(x,random()*9,z);xs.push(x);speed.push(.38+.36*random());
  }
  const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(points,3);
  pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);
  const cloud=new T.Points(geo,new T.PointsMaterial({color:0xffffff,transparent:true,opacity:.8,size:.03,depthWrite:false,toneMapped:false,map:circleTexture(T,'snow')}));
  cloud.name='Light snowfall outside';
  let time=0;
  function update(dt){
    time+=dt;
    for(let j=0;j<xs.length;j++){
      pos.setX(j,xs[j]+.164*Math.sin(time*speed[j]+j));
      pos.setY(j,(pos.getY(j)-dt*speed[j]+9)%9);
    }
    pos.needsUpdate=true;
  }
  return {cloud,update};
}
