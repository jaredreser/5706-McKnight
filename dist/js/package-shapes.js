// Coordinates and source photographs are recorded in docs/household-packaging.json.
// Shared padded atlas, 6 columns. Front panels use projected UVs on curved bottles.
const panels=['tide','tideBack','clorox','windex','formula','pine','cheerios81','cheerios87',
  'kraft81','kraft87','salt','french','heinz','heinzNeck','crest','crestTube','wd','oil',
  'grow','geo81','geo87','film81','film87','kodak','fisher','fisherSide','pampers','crayola','glue','tide87'];
export function packageShapes(T,kit,texture){
  const ink=kit.material('Historic package panels '+(texture?.uuid||'preview'),0xffffff,{roughness:.68,wood:false});
  if(texture)ink.map=texture;
  const color=(c,props={})=>typeof c==='number'?kit.material('Package '+c.toString(16),c,{roughness:.58,wood:false,...props}):c;
  const tin=color(0xc1c4bd,{roughness:.34,metalness:.67});
  const box=(p,c,w,h,d,x,y,z)=>kit.box(p,'Fold or inset',w,h,d,x,y,z,color(c));
  const cyl=(p,c,r,h,y,x=0,z=0,rTop=r,n=24)=>kit.cylinder(p,'Moulded band',rTop,r,h,x,y,z,color(c),n);
  const body=(p,c,profile,depth=1)=>{
    const g=new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),32);
    const o=kit.mesh(p,'Shaped container',g,color(c));o.scale.z=depth;return o;
  };
  function cap(p,c,r,h,y,x=0){
    cyl(p,c,r,h,y,x);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      box(p,c,.0016,h*.82,.0016,x+r*Math.sin(a),y,r*Math.cos(a)).rotation.y=a;
    }
  }
  function label(p,key,g,x=0,y=0,z=0){
    const i=panels.indexOf(key);
    if(i<0)throw new Error('Unknown package '+key);
    const uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++){
      uv.setXY(j,(i%6*340+10.5+319*uv.getX(j))/2048,
        1-(Math.floor(i/6)*408+10.5+387*(1-uv.getY(j)))/2048);
    }
    const m=kit.mesh(p,'Photographed panel '+key,g,ink,x,y,z);m.castShadow=false;return m;
  }
  function panel(p,key,w,h,x,y,z,yaw=0){
    const m=label(p,key,new T.PlaneGeometry(w,h),x,y,z);m.rotation.y=yaw;return m;
  }
  function top(p,key,w,d,y){panel(p,key,w,d,0,y,0).rotation.x=-Math.PI/2;}
  function wrap(p,key,r,y,h,angle=1.19,depth=1,topRadius=r){
    const g=new T.CylinderGeometry(topRadius+.0006,r+.0006,h,28,1,true,-angle,2*angle);
    const uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++){
      const a=(2*uv.getX(j)-1)*angle;
      uv.setX(j,.5+.5*Math.sin(a)/Math.sin(angle));
    }
    const m=label(p,key,g,0,y,0);m.scale.z=depth;
  }
  function carton(p,key,w,h,d,c,back=key,side=null){
    box(p,c,w,h,d,0,h/2,0);
    panel(p,key,w*.996,h*.996,0,h/2,d/2+.00045);
    panel(p,back,w*.996,h*.996,0,h/2,-d/2-.00045,Math.PI);
    // Turned-over end flap, seam and folded side panels.
    const paper=color(c).color.clone().multiplyScalar(.79).getHex();
    box(p,paper,w*.985,.0009,d*.43,0,h+.0004,-d*.272);
    for(const s of [-1,1]){
      if(side)panel(p,side,d*.98,h*.965,s*(w/2+.0004),h/2,0,s*Math.PI/2);
      else{
        const width=d*.68;
        box(p,0xefead9,.0007,h*.35,width,s*(w/2+.0004),h*.436,0);
        for(let i=0;i<7;i++)box(p,0x504837,.0008,h*.009,width*(i===6?.53:.83),s*(w/2+.0008),h*(.546-i*.035),0);
        box(p,paper,.0008,h*.983,.001,s*(w/2+.0004),h/2,-d*.375);
      }
    }
  }
  function hose(p,c,points,r){
    const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    kit.mesh(p,'Curved grip',new T.TubeGeometry(path,15,r,8,false),color(c));
  }
  return {tin,color,box,cyl,body,cap,panel,top,wrap,carton,hose,label};
}
