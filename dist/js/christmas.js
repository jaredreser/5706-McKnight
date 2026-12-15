import {model,tau} from './occasion-model.js';
import {christmasRailway} from './christmas-railway.js';

const red=0xc41b21,gold=0xf3b745,ivory=0xffeeca;
const jewels=[red,gold,0x236abb,0xf78468,0x993b88,ivory];
const bulbs=[0xffbd63,0xff392c,0xffdc83,0x399afa,0x42ce63];

function wreath(T,side){
  return model(T,'Pinecone wreath '+side,({root,ball,group,ring,cyl,box,paint})=>{
    ring(root,'Vine backing',0x3f2b19,0,0,0,.211,.046);
    for(let i=0;i<31;i++){
      const a=tau*i/31,r=.212+.019*Math.sin(2.82*i);
      const cone=group(root,r*Math.cos(a),r*Math.sin(a),.018);
      cone.rotation.set(.4*Math.cos(i*3.1),.4*Math.sin(i*1.7),a-1.48+.26*Math.cos(i*5));
      ball(cone,'Pinecone',0x4b2816,0,0,0,.035,.059,.036,7);
      for(let k=0;k<5;k++){
        const w=.046-.003*k;
        cyl(cone,'Woody scales',k%2?0x683c22:0x805032,0,.022*k-.041,0,w*.56,.023,w,8).rotation.y=k*.45;
      }
      if(i%6===2){
        for(let j=0;j<6;j++){
          const b=tau*j/6;
          ball(cone,'Berry cluster',j%2?red:gold,.022*Math.cos(b),.022*Math.sin(b),.049,.013);
          ball(cone,'Dried flower',ivory,.038*Math.cos(b),.038*Math.sin(b),.043,.005);
        }
      }
    }
    const bird=group(root,-side*.073,-.153,.067);
    bird.rotation.y=side<0?Math.PI:0;
    ball(bird,'Bird breast',ivory,0,0,0,.052,.034,.033);
    ball(bird,'Wing',0x694637,-.014,.012,0,.054,.024,.038);
    ball(bird,'Head',0x483326,.039,.03,0,.027);
    for(const s of [-1,1])ball(bird,'Eye',0x130e0a,.049,.037,s*.024,.004);
    cyl(bird,'Beak',gold,.075,.03,0,.012,.023,0).rotation.z=-Math.PI/2;
    const tartan=paint('Red plaid taffeta',128,128,(c,w,h)=>{
      c.fillStyle='#a82318';c.fillRect(0,0,w,h);
      for(let i=0;i<128;i+=32){
        c.fillStyle='rgba(15,65,34,.8)';c.fillRect(i,0,14,h);c.fillRect(0,i,w,14);
        c.fillStyle='#f1b851';c.fillRect(i+6,0,2,h);c.fillRect(0,i+6,w,2);
      }
    });
    const bow=group(root,side*.213,-.044,.085);
    for(const s of [-1,1]){
      box(bow,'Plaid streamer',tartan,s*.044,-.149,-.01,.056,.31,.006).rotation.z=s*.22;
      ball(bow,'Plaid ribbon loop',tartan,s*.056,.016,0,.077,.051,.025,14).rotation.z=s*.36;
    }
    ball(bow,'Knot',tartan,0,0,.02,.038);
  },true);
}

function trimmings(T,floorY){
  return model(T,'Christmas tree and holiday decorations',({root,mesh,mat,group,box,ball,bead,tube,cyl,glow})=>{
    const tree=group(root,-3.37,floorY,-4.87);
    cyl(tree,'Tree stand',red,0,.095,0,.206,.19,.18);
    cyl(tree,'Trunk',0x5a361d,0,.49,0,.06,.72);
    const greens=[0x123e28,0x1f5735,0x246741,0x124a33];
    // Overlapping drooping boughs with an upturned tuft at each tip.
    for(let i=0;i<12;i++){
      const f=i/12,y=.35+1.65*f,r=.55*(1-f)+.033,n=19-i;
      cyl(tree,'Evergreen heart',greens[i%2],0,y+.14,0,r*.82,.36,.012,13);
      for(let j=0;j<n;j++){
        const b=group(tree,0,y,0);b.rotation.y=tau*j/n+2.4*i;
        const length=r*(.95+.055*Math.sin(17*j+i));
        const col=greens[(i+j)%4];
        cyl(b,'Fir bough',col,0,.079,length*.54,.098*(1-f)+.03,length+.035,.012,7).rotation.x=2.04;
        for(const d of [-1,1]){
          const twig=cyl(b,'Fresh tips',greens[(i+j+1)%4],d*length*.096,.045,length*.835,.043*(1-f)+.023,length*.41,.002,6);
          twig.rotation.order='YXZ';twig.rotation.set(1.18,d*.51,0);
        }
      }
    }
    const cord=[];
    for(let j=0;j<=120;j++){
      const f=j/120,a=f*tau*5.4,r=.598-.526*f,y=.396+1.549*f+.033*Math.sin(4*a);
      const x=r*Math.cos(a),z=r*Math.sin(a);
      cord.push([x,y,z]);
      bead(tree,'Fairy light',glow(bulbs[j%5]),x,y,z,.014,.022,.014);
      if(j%2===1){
        const orb=mat(jewels[Math.floor(j/2)%6],{roughness:.18,metalness:.27});
        const b=a+.32,h=y+.127,R=r-.035,s=.036+.013*Math.sin(j*2);
        const xx=R*Math.cos(b),zz=R*Math.sin(b);
        cyl(tree,'Cap',gold,xx,h+s,zz,.012,.022,.012,6);
        ball(tree,'Glass bauble',orb,xx,h,zz,s,s*1.13,s,10);
      }
    }
    tube(tree,'String of lights',gold,cord,.005,310);
    const star=new T.Shape();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2?.067:.151;
      star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
    }
    star.closePath();
    mesh(tree,'Five point star',new T.ExtrudeGeometry(star,{depth:.016,bevelThickness:.009,bevelSize:.008,bevelSegments:1}),glow(gold),0,2.116,0).rotation.y=1.07;
    for(let i=0;i<8;i++){
      const a=tau*i/8+.23,r=.439;
      const g=group(tree,r*Math.sin(a),0,r*Math.cos(a));g.rotation.y=a+.37;
      const w=i%2?.21:.295,h=.126+.06*(i%3),color=[red,0x268772,0x285887,ivory][i%4],ribbon=i%3?gold:red;
      box(g,'Parcel',color,0,h/2,0,w,h,.174);
      box(g,'Ribbon',ribbon,0,h/2,0,w+.005,h+.003,.032);
      box(g,'Ribbon',ribbon,0,h/2,0,.035,h+.006,.18);
      for(const s of [-1,1])ball(g,'Bow',ribbon,s*.029,h+.018,0,.036,.016,.014).rotation.z=s*.4;
    }
    function swag(x,y,z,width,count,greenery){
      for(let i=0;i<count;i++){
        const pts=[];
        for(let j=0;j<=12;j++){
          const u=j/12,px=x+width*(i+u)/count,py=y-(greenery?.166:.092)*Math.sin(Math.PI*u);
          pts.push([px,py,z]);
          if(greenery){
            bead(root,'Cedar spray',greens[j%3],px,py,z,.096,.051,.054).rotation.z=.3*Math.sin(j);
            if(j===0||j===12)for(const s of [-1,1])ball(root,'Velvet bow',red,px+s*.048,py-.031,z+.059,.068,.038,.018).rotation.z=.4*s;
          }
          if(j<12)bead(root,'Holiday bulb',glow(bulbs[(j+i)%5]),px,py-.049,z+.037,.022,.035,.022);
        }
        tube(root,'Light cord',greens[0],pts,.009);
      }
    }
    swag(-8.24,2.93,.048,16.52,9,false);
    swag(-3.43,2.675,-2.024,2.31,2,true);
    swag(-2.52,2.66,-11.07,2.7,2,true);
    swag(-2.55,2.615,-6.576,1.58,2,true);
    swag(-7.24,2.684,-11.29,2.86,3,false);
    swag(-6.96,2.67,-6.55,2.48,2,true);
    swag(.59,2.693,-2.59,1.52,2,false);
    // Folded paper snowflakes hanging inside the windows. The branching
    // stems are solid from either side and use the existing ivory batch.
    function snowflakes(x,z,width,yaw=0){
      const window=group(root,x,2.703,z);window.rotation.y=yaw;
      for(let i=-1;i<=1;i++){
        const drop=i===0?.606:.436,flake=group(window,i*width*.37,-drop,0);
        cyl(flake,'Thread',gold,0,drop/2,0,.003,drop,.003,5);
        for(let k=0;k<6;k++){
          const spoke=group(flake);spoke.rotation.z=k*tau/6+.13*i;
          box(spoke,'Paper snowflake',ivory,0,.084,0,.019,.168,.009);
          for(const d of [-1,1])box(spoke,'Snowflake branch',ivory,d*.029,.117,0,.016,.083,.009).rotation.z=-d*.84;
        }
        bead(flake,'Gold foil centre',gold,0,0,0,.035,.035,.017);
      }
    }
    snowflakes(-2.27,-2.115,2.22);
    snowflakes(1.35,-5.49,1.52);
    snowflakes(-5.82,-6.514,2.43);
    snowflakes(-7.469,-9.01,1.78,Math.PI/2);
    // Soft felt stockings hung from the family room window garland.
    for(let i=0;i<4;i++){
      const sock=group(root,-2.18+.667*i,2.435,-11.005);
      sock.rotation.z=i%2?.1:-.09;
      const wool=i%2?greens[2]:red;
      tube(sock,'Stocking loop',gold,[[-.04,0,0],[-.038,.07,0],[.012,.084,0],[.044,.01,0]],.006,8);
      box(sock,'Felt stocking',wool,0,-.142,0,.142,.254,.038);
      ball(sock,'Heel',wool,0,-.259,0,.072,.065,.022);
      ball(sock,'Foot',wool,.067,-.265,0,.111,.059,.024).rotation.z=.17;
      ball(sock,'Ivory toe',ivory,.149,-.247,0,.047,.057,.026);
      box(sock,'Fluffy cuff',ivory,0,-.03,0,.181,.069,.054);
      for(let j=-3;j<=3;j++)ball(sock,'Cuff scallop',ivory,.025*j,-.061,0,.017,.014,.027,6);
      for(let j=0;j<3;j++)box(sock,'Embroidered snowflake',ivory,0,-.143,.022,.012,.085,.004).rotation.z=j*Math.PI/3;
    }

    const holly=group(root,-7.599,2.053,-4.24);holly.rotation.y=Math.PI/2;
    for(let i=0;i<36;i++){
      const a=tau*i/36,x=.358*Math.cos(a),y=.358*Math.sin(a);
      for(const d of [-1,1]){
        ball(holly,'Holly leaf',greens[(i+(d+1)/2)%4],x+d*.046*Math.cos(a),y+d*.046*Math.sin(a),0,.105,.055,.056,7).rotation.z=a+1.57-d*.51;
      }
      if(i%3===0){
        ball(holly,'Glass berry',i%2?red:gold,x,y,.062,.034);
        bead(holly,'Fairy light',glow(0xffdc83),x*.876,y*.876,.06,.016);
      }
    }
    for(const d of [-1,1]){
      ball(holly,'Ribbon loop',red,d*.095,-.326,.109,.122,.072,.035).rotation.z=d*.31;
      box(holly,'Ribbon tail',red,d*.064,-.474,.108,.073,.259,.013).rotation.z=d*.37;
    }
    ball(holly,'Bow knot',red,0,-.36,.14,.057);
    // Gold paper stars, with red and gold baubles between them.
    function mobiles(parent,width,count){
      for(let j=0;j<count;j++){
        const x=width*(j/(count-1)-.5),drop=[.33,.53,.425,.56,.305][j%5];
        cyl(parent,'Gold thread',gold,x,-drop/2,0,.003,drop,.003,5);
        if(j%2){
          cyl(parent,'Ornament cap',gold,x,-drop,0,.019,.028,.019,7);
          ball(parent,'Hanging ornament',j%4===1?red:gold,x,-drop-.063,0,.063,.077,.063,10);
        }else{
          const ornament=mesh(parent,'Folded star',new T.ExtrudeGeometry(star,{depth:.012,bevelEnabled:false}),glow(gold),x,-drop-.09,0);
          ornament.scale.setScalar(.64);ornament.rotation.z=.19*(j-2);
        }
      }
    }
    mobiles(group(root,-5.78,2.726,-1.997),1.69,5);
    mobiles(group(root,4.69,2.723,-2.048),1.41,5);
    const nook=group(root,-7.535,2.703,-11.04);nook.rotation.y=Math.PI/2;
    mobiles(nook,1.34,5);
    const entry=group(root,2.164,2.756,-4.18);entry.rotation.y=-Math.PI/2;
    for(const d of [-1,1]){
      const bow=group(entry,d*.774,-.101,0);
      for(const s of [-1,1]){
        box(bow,'Ribbon tail',red,s*.067,-.146,0,.064,.275,.011).rotation.z=s*.38;
        ball(bow,'Velvet ribbon',red,s*.085,0,.007,.101,.064,.027).rotation.z=s*.31;
      }
      ball(bow,'Brass bell',gold,0,-.028,.045,.046,.053,.036);
    }
    for(let i=0;i<=20;i++){
      const t=i/20,x=1.56*(t-.5),y=-.087-.107*Math.sin(t*Math.PI);
      bead(entry,'Holly',greens[i%3],x,y,0,.078,.052,.049).rotation.z=.45*Math.cos(3*i);
      if(i%3===1)bead(entry,'Red holly berry',red,x,y-.026,.04,.022);
    }
  });
}

// No additional point lights or animation. The bulbs and reflective trim
// use the same materials as the tree, with one static batch per material.
function outdoorChristmas(T){
  return model(T,'Christmas porch and garden',({root,ball,bead,tube,cyl,box,group,glow})=>{
    const pine=0x124a33;
    function garland(x,y,z,width,spans,yaw=0){
      const strand=group(root,x,y,z);strand.rotation.y=yaw;
      const point=t=>[(t/spans-.5)*width,-.171*Math.abs(Math.sin(t*Math.PI)),0];
      const points=Array.from({length:spans*12+1},(_,i)=>point(i/12));
      tube(strand,'Evergreen garland',pine,points,.042,spans*18);
      points.forEach(([x,y],i)=>{
        bead(strand,'Needles',i%2?0x246741:pine,x,y,0,.104,.049,.056).rotation.z=.36*Math.cos(i*2.9);
        if(i%12){
          bead(strand,'Christmas bulb',glow(bulbs[i%5]),x,y-.039,.044,.021,.032,.021);
          return;
        }
        for(const d of [-1,1]){
          ball(strand,'Red velvet bow',red,x+.082*d,y-.034,.058,.101,.061,.028).rotation.z=d*.32;
          box(strand,'Velvet streamer',red,x+.055*d,y-.151,.059,.065,.255,.012).rotation.z=d*.355;
        }
        ball(strand,'Gilt bell',gold,x,y-.048,.09,.043);
      });
    }
    garland(0,2.715,-.112,15.6,10);
    garland(-.864,2.722,-11.747,4.17,3,Math.PI);
    garland(4.86,2.741,-16.198,6.05,4,Math.PI);
    // Old-fashioned coloured lights above the garage, plus broad velvet
    // ribbons, looped bows and bells on the two front porch posts.
    garland(-7.84,2.71,-20.89,6.68,5);
    for(const x of [.47,2.23]){
      const post=group(root,x,1.864,-.124);
      box(post,'Velvet sash',red,0,0,0,.234,.134,.024);
      for(const d of [-1,1]){
        ball(post,'Velvet bow',red,d*.12,0,.046,.153,.093,.042).rotation.z=d*.25;
        box(post,'Long velvet tail',red,d*.086,-.208,.028,.078,.408,.017).rotation.z=d*.319;
        cyl(post,'Brass bell',gold,d*.055,-.107,.094,.054,.094,.029,9).rotation.z=.37*d;
        bead(post,'Bell clapper',gold,d*.071,-.161,.094,.019);
      }
      ball(post,'Bow centre',red,0,0,.089,.073,.067,.048,8);
    }
    // Follow the bend of the path and keep both sides of its paving clear.
    for(const [x,z] of [[1.23,1.05],[.86,2.39],[.34,3.72],[.115,5.05],[.15,6.38]]){
      for(const d of [-1,1]){
        const cane=group(root,x+d*.885,.15,z);
        const pt=t=>t<.6?[0,t,0]:[d*.12*(1-Math.cos((t-.6)/.12)),.6+.12*Math.sin((t-.6)/.12),0];
        tube(cane,'Candy cane',ivory,Array.from({length:33},(_,i)=>pt(.98*i/32)),.027,36);
        for(let i=0;i<11;i++){
          const a=.019+i*.087;
          tube(cane,'Peppermint stripe',red,[pt(a),pt(a+.019),pt(a+.038)],.0285,4);
        }
        bead(cane,'Lighted tip',glow(0xffdc83),d*.24,.578,0,.035,.046,.035);
      }
    }
  });
}

export function buildChristmas(T,site,plan,house){
  const group=new T.Group();group.name='Christmas';
  const railway=christmasRailway(T,plan.floorY);
  group.add(railway.layout,trimmings(T,plan.floorY),outdoorChristmas(T));
  const wreaths=[-1,1].map(side=>{
    const hinge=house.group.getObjectByName(side<0?'frontLeft':'frontRight');
    const w=wreath(T,side);
    w.position.set(-side*.375,1.376,.097);
    hinge.add(w);return w;
  });
  return {group,railway,wreaths,
    show(visible){group.visible=visible;for(const w of wreaths)w.visible=visible;},
    update:railway.move};
}
