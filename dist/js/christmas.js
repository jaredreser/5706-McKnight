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
  return model(T,'Christmas tree and holiday decorations',({root,mesh,mat,group,box,ball,tube,cyl,glow})=>{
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
      ball(tree,'Fairy light',glow(bulbs[j%5]),x,y,z,.014,.022,.014,6);
      if(j%2===1){
        const orb=mat(jewels[Math.floor(j/2)%6],{roughness:.18,metalness:.27});
        const b=a+.32,h=y+.127,R=r-.035,s=.036+.013*Math.sin(j*2);
        const xx=R*Math.cos(b),zz=R*Math.sin(b);
        cyl(tree,'Cap',gold,xx,h+s,zz,.012,.022,.012,6);
        ball(tree,'Glass bauble',orb,xx,h,zz,s,s*1.13,s,12);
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
            ball(root,'Cedar spray',greens[j%3],px,py,z,.096,.051,.054,6).rotation.z=.3*Math.sin(j);
            if(j===0||j===12)for(const s of [-1,1])ball(root,'Velvet bow',red,px+s*.048,py-.031,z+.059,.068,.038,.018).rotation.z=.4*s;
          }
          if(j<12)ball(root,'Holiday bulb',glow(bulbs[(j+i)%5]),px,py-.049,z+.037,.022,.035,.022,7);
        }
        tube(root,'Light cord',greens[0],pts,.009);
      }
    }
    swag(-8.24,2.93,.048,16.52,9,false);
    swag(-3.43,2.675,-2.024,2.31,2,true);
    swag(-2.52,2.66,-11.07,2.7,2,true);
    swag(-2.55,2.615,-6.576,1.58,2,true);
  });
}

export function buildChristmas(T,site,plan,house){
  const group=new T.Group();group.name='Christmas';
  const railway=christmasRailway(T,plan.floorY);
  group.add(railway.layout,trimmings(T,plan.floorY));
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
