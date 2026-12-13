// Small furniture and figurines are built in millimetres at their support surface.
// Local +Z is the front. Only the root of each item converts into house metres.
import {createFurnishingKit} from './furnishing-kit.js';

export function livingWorkshop(T,plan){
  const kit=createFurnishingKit(T,plan,'Front living room');
  const {material,box,mesh}=kit,pi=Math.PI;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function part(id,name,place,size,photo,extra={}){
    const [x,z,yaw,bottom=0]=place,[width,depth,height]=size;
    const p=kit.item({id:'living-'+id,name,x,z,yaw,bottom:bottom/1000,width:width/1000,depth:depth/1000,
      height:height/1000,sourcePhoto:'IMG_'+photo+'.jpeg',roomId:'living',symbol:'keepsake',category:'detail',collide:false,...extra});
    p.scale.setScalar(.001);return p;
  }
  function at(place,x,z,h){
    const [a,b,angle,y=0]=place,c=Math.cos(angle),s=Math.sin(angle);
    return [a+(c*x+s*z)/1000,b+(c*z-s*x)/1000,angle,y+h];
  }
  function ball(p,n,m,x,y,z,w,h,d,k=14){
    const o=mesh(p,n,new T.SphereGeometry(1,k,Math.max(5,k/2)),m,x,y,z);
    o.scale.set(w,h,d);return o;
  }
  function lathe(p,n,m,x,y,z,profile,k=24){
    return mesh(p,n,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),k),m,x,y,z);
  }
  function rod(p,n,m,a,b,r,t=r,k=12){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const q=mesh(p,n,new T.CylinderGeometry(t,r,v.length(),k),m,...a.map((v,i)=>(v+b[i])/2));
    q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return q;
  }
  function tube(p,n,m,pts,r,steps=14,closed=false,sides=7){
    const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)),closed);
    return mesh(p,n,new T.TubeGeometry(path,steps,r,sides,closed),m);
  }
  function ring(p,n,m,x,y,z,r,t,k=28){
    return mesh(p,n,new T.TorusGeometry(r,t,6,k),m,x,y,z);
  }
  // Rounded box with smooth normal transitions from straight panels to the corners.
  function pad(p,n,m,x,y,z,w,h,d,r,k=5){
    const g=new T.BoxGeometry(w,h,d,k,k,k),{position:v,normal:f}=g.attributes;
    const s=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=s.clone().negate();
    const a=new T.Vector3(),b=new T.Vector3();
    for(let i=0;i<v.count;i++){
      a.fromBufferAttribute(v,i);b.copy(a).clamp(lo,s);a.sub(b).normalize();
      f.setXYZ(i,a.x,a.y,a.z);b.addScaledVector(a,r);v.setXYZ(i,b.x,b.y,b.z);
    }
    return mesh(p,n,g,m,x,y,z);
  }
  function panel(p,n,m,shape,x,y,z,depth,bevel=0){
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:9});
    g.computeBoundingBox();
    const {position:v,uv}=g.attributes,{min,max}=g.boundingBox;
    for(let i=0;i<v.count;i++)uv.setXY(i,(v.getX(i)-min.x)/(max.x-min.x),(v.getY(i)-min.y)/(max.y-min.y));
    return mesh(p,n,g,m,x,y,z);
  }
  const wood=material('Living walnut',0x814829,{wood:true,roughness:.32}),
    edge=material('Polished molding',0x9e6038,{wood:true,roughness:.26}),
    dark=material('Dark carved walnut',0x4e2c20,{wood:true,roughness:.34}),
    shadow=material('Walnut recess',0x291813,{wood:true}),
    gold=material('Antique brass',0xc69a50,{metalness:.66,roughness:.26}),
    pearl=material('Glazed ivory',0xf5ecdc,{roughness:.24});
  return {T,kit,pi,material,box,mesh,group,part,at,ball,lathe,rod,tube,ring,pad,panel,wood,edge,dark,shadow,gold,pearl};
}
