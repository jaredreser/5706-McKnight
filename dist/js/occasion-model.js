// Build each stationary arrangement in its own local coordinates. The existing
// furnishing kit combines same-material parts before it enters the scene.
import {createFurnishingKit} from './furnishing-kit.js';
export const tau=Math.PI*2;
export function model(T,name,build,moving=false){
  const k=createFurnishingKit(T,{floorY:0},name);
  const root=k.item({id:name,name,roomId:'occasion',x:0,z:0,width:1,height:1,depth:1,collide:false});
  const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
  const mat=(color,props={})=>typeof color==='number'?k.material('Decoration '+color.toString(16),color,{roughness:.65,wood:false,...props}):color;
  const glow=c=>mat(c,{emissive:c,emissiveIntensity:1.32,roughness:.36});
  function mesh(p,n,g,c,x=0,y=0,z=0){const o=k.mesh(p,n,g,mat(c),x,y,z);o.castShadow=!moving&&!o.material.emissive?.getHex();return o;}
  const box=(p,n,c,x,y,z,w,h,d)=>mesh(p,n,new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(p,n,c,x,y,z,r,h,top=r,N=16)=>mesh(p,n,new T.CylinderGeometry(top,r,h,N),c,x,y,z);
  const ball=(p,n,c,x,y,z,w,h=w,d=w,N=9)=>{
    const o=mesh(p,n,new T.SphereGeometry(1,N,Math.max(4,Math.floor(N*.67))),c,x,y,z);o.scale.set(w,h,d);return o;
  };
  // Tiny coloured bulbs, greenery and paper details share one 20-face
  // shape during construction. Batching copies their transformed vertices.
  let facet;
  const bead=(p,n,c,x,y,z,w,h=w,d=w)=>{
    facet??=new T.IcosahedronGeometry(1,0);
    const o=mesh(p,n,facet,c,x,y,z);o.scale.set(w,h,d);return o;
  };
  const ring=(p,n,c,x,y,z,r,t,N=36)=>mesh(p,n,new T.TorusGeometry(r,t,6,N),c,x,y,z);
  const tube=(p,n,c,pts,r,N=20)=>{
    const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    return mesh(p,n,new T.TubeGeometry(curve,N,r,5,false),c);
  };
  function paint(label,w,h,draw){
    const m=k.material(label,0xffffff,{roughness:.88,wood:false});
    if(typeof document!=='undefined'&&!m.map){
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const c=cv.getContext('2d');if(c){
        draw(c,w,h);m.map=new T.CanvasTexture(cv);m.map.colorSpace=T.SRGBColorSpace;
        m.map.anisotropy=4;m.map.name=label;m.needsUpdate=true;
      }
    }
    return m;
  }
  build({root,group,mesh,mat,glow,box,cyl,ball,bead,ring,tube,paint});
  return k.finish().group;
}
