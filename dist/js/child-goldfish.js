/* IMG_0315 shows a broad glass bowl on a short stem and flared foot, with
 * red gravel and green aquarium foliage. Ordinary transparent materials
 * preserve a light render path while keeping the two small fish visible. */
export const goldfishGreeting='These fish are named Sillundee and Killundee.';
export const goldfishNames=['Sillundee','Killundee'];
export function addChildGoldfishTable(T,kit,{x,z}){
  const top=.64,width=.70,depth=.58;
  const bowlHeight=.51,cupLift=.105,waterLevel=.435;
  const wood=kit.material('Goldfish table warm walnut wood',0x805238,{roughness:.57});
  const edge=kit.material('Goldfish table darker walnut edge',0x5b3828,{roughness:.64});
  const glass=kit.material('Goldfish bowl clear glass',0xe5f3ee,{wood:false,roughness:.14,metalness:.04,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
  const rim=kit.material('Goldfish bowl thick glass rim',0xc6ddd8,{wood:false,roughness:.22,transparent:true,opacity:.42,depthWrite:false});
  const water=kit.material('Goldfish bowl pale clear water',0x93c8cc,{wood:false,roughness:.19,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
  const orange=kit.material('Large goldfish rich orange scales',0xea761c,{wood:false,roughness:.38});
  const gold=kit.material('Large goldfish golden underside',0xf4bd53,{wood:false,roughness:.48});
  const fins=kit.material('Goldfish translucent orange fins',0xf3a135,{wood:false,roughness:.53,side:T.DoubleSide});
  const eyeWhite=kit.material('Goldfish warm pale eye',0xf8d583,{wood:false,roughness:.4});
  const eyeBlack=kit.material('Goldfish dark eye pupil',0x171715,{wood:false,roughness:.2});
  const gravel=[
    kit.material('Goldfish bowl red aquarium gravel',0xb82b3d,{wood:false,roughness:.94}),
    kit.material('Goldfish bowl rose red gravel highlights',0xd44c5a,{wood:false,roughness:.95}),
    kit.material('Goldfish bowl dark red gravel',0x871d30,{wood:false,roughness:.97}),
  ];
  const green=kit.material('Fishbowl green seaweed leaves',0x2e7c39,{wood:false,roughness:.86,side:T.DoubleSide});
  const lightGreen=kit.material('Fishbowl fresh green seaweed tips',0x529d43,{wood:false,roughness:.88,side:T.DoubleSide});
  const stemGreen=kit.material('Fishbowl deep green seaweed stems',0x245f32,{wood:false,roughness:.9});
  const table=kit.item({id:'child-goldfish-table',name:'Small wooden table beside the south window',roomId:'child',x,z,width,depth,height:top,
    symbol:'table',collide:false,notes:'Small rectangular walnut table at the south window, empty in 1981 and supporting the remembered bowl of two goldfish in 1987. Dimensions are fitted estimates.'});
  kit.box(table,'Goldfish table softly projecting top',width,.032,depth,0,top-.016,0,wood);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    kit.box(table,'Goldfish table square tapered leg',.038,top-.032,.038,sx*(width/2-.062),(top-.032)/2,sz*(depth/2-.062),edge);
  }
  for(const side of [-1,1]){
    kit.box(table,'Goldfish table long apron',width-.085,.075,.022,0,top-.067,side*(depth/2-.054),wood);
    kit.box(table,'Goldfish table short apron',.022,.075,depth-.085,side*(width/2-.054),top-.067,0,wood);
  }
  const profile=[[.035,.09],[.085,.111],[.143,.142],[.192,.188],[.224,.245],[.242,.303],[.235,.365],[.211,.431],[.177,.484],[.174,.503]];
  const wetProfile=[[0,.105],[.031,.105],[.08,.126],[.136,.153],[.183,.196],[.214,.250],[.231,.303],[.224,.362],[.200,.429],[.196,.435],[0,.435]];
  const bowl=kit.item({id:'child-goldfish-bowl',name:'Stemmed glass fishbowl with Sillundee and Killundee',roomId:'child',x,z,width:.49,depth:.49,height:bowlHeight,bottom:top,
    collide:false,category:'detail',symbol:'bowl',eras:[1987],supportId:'child-goldfish-table',fishCount:2,fishNames:[...goldfishNames],
    sourcePhotos:['IMG_0315.jpeg'],approachMessage:goldfishGreeting,waterProfile:wetProfile.slice(1,-1).map(([r,y])=>[y,r]),waterLevel,
    notes:'The supplied close photograph resolves the short glass stem, flared foot, bright red gravel and leafy green seaweed. Two small separately modeled goldfish retain their approved 40% scale. Dimensions are fitted estimates; ordinary transparent glass and water need no extra render pass.'});
  const shell=kit.mesh(bowl,'Open rounded goldfish bowl',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),glass);
  shell.castShadow=false;
  const lip=kit.mesh(bowl,'Rounded thick glass bowl lip',new T.TorusGeometry(.174,.006,8,40),rim,0,.503,0);lip.rotation.x=Math.PI/2;lip.castShadow=false;
  const footProfile=[[0,0],[.126,0],[.139,.006],[.139,.012],[.121,.020],[.068,.030],[.036,.043],[.027,.061],[.028,.082],[.039,.096],[.056,.106]];
  const pedestal=kit.mesh(bowl,'Photographed short glass stem and flared foot',new T.LatheGeometry(footProfile.map(p=>new T.Vector2(...p)),36),glass);pedestal.castShadow=false;
  const foot=kit.mesh(bowl,'Clear glass foot ring',new T.TorusGeometry(.136,.003,8,32),rim,0,.006,0);foot.rotation.x=Math.PI/2;foot.castShadow=false;
  const wet=kit.mesh(bowl,'Water volume and flat waterline',new T.LatheGeometry(wetProfile.map(p=>new T.Vector2(...p)),32),water);wet.castShadow=false;
  // The base follows the cup's curved bottom, rather than placing a flat
  // gravel disk through the glass. A closely packed top layer reads red.
  const bedProfile=[[0,.108],[.029,.108],[.077,.129],[.128,.154],[.132,.161],[0,.161]];
  kit.mesh(bowl,'Continuous red gravel bed following the bowl bottom',new T.LatheGeometry(bedProfile.map(p=>new T.Vector2(...p)),32),gravel[0]);
  for(let i=0;i<94;i++){
    const angle=i*2.39996,r=.120*Math.sqrt((i+.5)/94);
    const pebble=kit.mesh(bowl,'Small red aquarium gravel pebble',new T.SphereGeometry(1,7,5),gravel[i%3],Math.cos(angle)*r,.162+(i%4)*.001,Math.sin(angle)*r);
    pebble.scale.set(.008+(i%3)*.0015,.005+(i%2)*.001,.007+(i%4)*.001);
  }
  function oval(p,name,m,x,y,z,a,b,c){
    const o=kit.mesh(p,name,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function fin(p,name,points,m){
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geometry.setIndex([0,1,2]);geometry.computeVertexNormals();
    return kit.mesh(p,name,geometry,m);
  }
  // The plant stands behind the swimming fish. Alternating pointed leaves
  // bend from three green stems, following the branching shape in IMG_0315.
  for(const [stemIndex,bx,bz,height,lean]of [[0,.104,.046,.245,-.035],[1,.049,.108,.263,.024],[2,-.070,.103,.208,-.018]]){
    const baseY=.162,stemPoints=[];
    const center=t=>new T.Vector3(bx+lean*t+.009*Math.sin(t*4+stemIndex),baseY+height*t,bz-.019*t*t);
    for(let j=0;j<=8;j++)stemPoints.push(center(j/8));
    const curve=new T.CatmullRomCurve3(stemPoints);
    kit.mesh(bowl,'Green seaweed curved stem '+stemIndex,new T.TubeGeometry(curve,18,.0025,5,false),stemGreen);
    for(let row=1;row<=8;row++)for(const side of [-1,1]){
      const t=.08+row*.095,a=center(t),leafLength=.027+.015*(1-t);
      const direction=new T.Vector3(side*(stemIndex===1?.55:1),.36,side*(stemIndex===1?.8:.38)).normalize();
      const lateral=new T.Vector3(-direction.z,0,direction.x).normalize();
      const pos=[],uv=[],idx=[];
      for(let j=0;j<=5;j++)for(let edge=0;edge<=2;edge++){
        const u=j/5,v=edge/2,w=Math.sin(Math.PI*u)*.009;
        const p=a.clone().addScaledVector(direction,u*leafLength).addScaledVector(lateral,(v-.5)*2*w);
        p.y+=Math.sin(Math.PI*u)*.006+(v===.5?.002:0);pos.push(p.x,p.y,p.z);uv.push(u,v);
        if(j&&edge){const k=j*3+edge;idx.push(k-4,k-3,k,k-4,k,k-1);}
      }
      const leafGeometry=new T.BufferGeometry();leafGeometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));leafGeometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));leafGeometry.setIndex(idx);leafGeometry.computeVertexNormals();
      kit.mesh(bowl,'Green seaweed paired leaf',leafGeometry,row>6?lightGreen:green);
    }
  }
  const fishIds=[];
  for(const [i,dx,dz,y,yaw]of [[1,-.008,-.063,.223,.28],[2,.018,.074,.148,Math.PI+.38]]){
    const id='child-goldfish-'+i;fishIds.push(id);
    const fish=kit.item({id,name:goldfishNames[i-1]+' the goldfish',roomId:'child',x:x+dx,z:z+dz,bottom:top+cupLift+y-.058*.4,width:.144,depth:.056,height:.052,yaw,
      collide:false,category:'detail',symbol:'fish',eras:[1987],supportId:'child-goldfish-bowl',supportMode:'swimming',goldfishIndex:i,fishName:goldfishNames[i-1]});
    fish.scale.setScalar(.4);
    const bodyY=.058;
    oval(fish,'Goldfish '+i+' plump oval body',orange,0,bodyY,0,.099,.045,.032);
    oval(fish,'Goldfish '+i+' golden belly',gold,.004,bodyY-.017,0,.084,.030,.029);
    oval(fish,'Goldfish '+i+' rounded head',orange,.066,bodyY+.004,0,.044,.042,.033);
    // A broad forked tail and upright dorsal fin read clearly through the bowl.
    fin(fish,'Goldfish '+i+' upper fan tail',[[-.075,bodyY,0],[-.176,bodyY+.059,.007],[-.154,bodyY,.004]],fins);
    fin(fish,'Goldfish '+i+' lower fan tail',[[-.075,bodyY,0],[-.154,bodyY,.004],[-.176,bodyY-.054,.007]],fins);
    fin(fish,'Goldfish '+i+' dorsal fin',[[-.050,bodyY+.030,0],[-.011,bodyY+.071,0],[.041,bodyY+.035,0]],fins);
    for(const side of [-1,1]){
      fin(fish,'Goldfish '+i+' side fin',[[.025,bodyY-.005,side*.024],[-.022,bodyY-.031,side*.068],[-.044,bodyY-.013,side*.027]],fins);
      oval(fish,'Goldfish '+i+' round eye',eyeWhite,.084,bodyY+.015,side*.026,.011,.011,.008);
      oval(fish,'Goldfish '+i+' black pupil',eyeBlack,.087,bodyY+.016,side*.032,.006,.006,.003);
      const gill=kit.mesh(fish,'Goldfish '+i+' curved gill',new T.TorusGeometry(.028,.0014,5,12,Math.PI*.78),gold,.046,bodyY+.002,side*.030);gill.rotation.y=side*.20;gill.rotation.z=-.9;
    }
    oval(fish,'Goldfish '+i+' small mouth',gold,.108,bodyY-.003,0,.006,.007,.009);
  }
  return {x,z,tableTop:top,bowlHeight,bowlRadius:.245,waterTop:top+waterLevel,fishIds,fishNames:[...goldfishNames],approachMessage:goldfishGreeting,interactionY:top+.29};
}
