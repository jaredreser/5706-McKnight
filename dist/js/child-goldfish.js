/* The remembered bowl beside the child's south window. Ordinary transparent
 * materials keep the water and glass light enough for the browser game. */
export function addChildGoldfishTable(T,kit,{x,z}){
  const top=.64,width=.70,depth=.58;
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
  const gravel=kit.material('Goldfish bowl river pebbles',0xa58c6d,{wood:false,roughness:.95});
  const table=kit.item({id:'child-goldfish-table',name:'Small wooden table beside the south window',roomId:'child',x,z,width,depth,height:top,
    symbol:'table',collide:false,notes:'Small rectangular walnut table at the south window, supporting the remembered bowl of two goldfish. Dimensions are fitted estimates.'});
  kit.box(table,'Goldfish table softly projecting top',width,.032,depth,0,top-.016,0,wood);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    kit.box(table,'Goldfish table square tapered leg',.038,top-.032,.038,sx*(width/2-.062),(top-.032)/2,sz*(depth/2-.062),edge);
  }
  for(const side of [-1,1]){
    kit.box(table,'Goldfish table long apron',width-.085,.075,.022,0,top-.067,side*(depth/2-.054),wood);
    kit.box(table,'Goldfish table short apron',.022,.075,depth-.085,side*(width/2-.054),top-.067,0,wood);
  }
  const bowl=kit.item({id:'child-goldfish-bowl',name:'Large glass bowl with two goldfish',roomId:'child',x,z,width:.49,depth:.49,height:.40,bottom:top,
    collide:false,category:'detail',symbol:'bowl',supportId:'child-goldfish-table',fishCount:2,
    notes:'Open round glass bowl, clear pale water, small gravel bed and two separately modeled goldfish at 40% of their former size. No live reflections, transmission or additional render passes.'});
  const profile=[[.132,0],[.172,.022],[.217,.085],[.24,.168],[.236,.236],[.209,.307],[.173,.368],[.17,.389]];
  const shell=kit.mesh(bowl,'Open rounded goldfish bowl',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),glass);
  shell.castShadow=false;
  const lip=kit.mesh(bowl,'Rounded thick glass bowl lip',new T.TorusGeometry(.17,.006,8,40),rim,0,.389,0);lip.rotation.x=Math.PI/2;lip.castShadow=false;
  const foot=kit.mesh(bowl,'Clear glass foot ring',new T.TorusGeometry(.132,.005,8,32),rim,0,.005,0);foot.rotation.x=Math.PI/2;foot.castShadow=false;
  const wetProfile=[[0,.014],[.13,.014],[.164,.031],[.207,.089],[.229,.17],[.225,.235],[.201,.300],[0,.300]];
  const wet=kit.mesh(bowl,'Water volume and flat waterline',new T.LatheGeometry(wetProfile.map(p=>new T.Vector2(...p)),32),water);wet.castShadow=false;
  for(let i=0;i<28;i++){
    const angle=i*2.39996,r=.116*Math.sqrt((i+.5)/28),pebble=kit.mesh(bowl,'Rounded bowl-bottom pebble',new T.SphereGeometry(1,8,5),gravel,Math.cos(angle)*r,.019,Math.sin(angle)*r);
    pebble.scale.set(.014+(i%3)*.003,.009,.012+(i%4)*.002);
  }
  function oval(p,name,m,x,y,z,a,b,c){
    const o=kit.mesh(p,name,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(a,b,c);return o;
  }
  function fin(p,name,points,m){
    const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));geometry.setIndex([0,1,2]);geometry.computeVertexNormals();
    return kit.mesh(p,name,geometry,m);
  }
  const fishIds=[];
  for(const [i,dx,dz,y,yaw]of [[1,-.008,-.063,.223,.28],[2,.018,.074,.148,Math.PI+.38]]){
    const id='child-goldfish-'+i;fishIds.push(id);
    const fish=kit.item({id,name:'Orange goldfish '+i,roomId:'child',x:x+dx,z:z+dz,bottom:top+y-.058*.4,width:.144,depth:.056,height:.052,yaw,
      collide:false,category:'detail',symbol:'fish',supportId:'child-goldfish-bowl',supportMode:'swimming',goldfishIndex:i});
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
  return {x,z,tableTop:top,bowlHeight:.40,bowlRadius:.245,waterTop:top+.300,fishIds};
}
