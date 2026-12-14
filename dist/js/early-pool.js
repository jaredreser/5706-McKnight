import {playsetEraPoses} from './playset-era-layout.js';

// Keep the pool east of the slide, south of the swings, and clear of the
// trapeze in both the earlier and relocated versions of the 1981 yard.
const fort=playsetEraPoses[1981];
export const earlyPoolCenter=Object.freeze({x:fort.x+2.8784,z:Math.min(-21.8,fort.z+3.578)});

// Only the printed rim of IMG_0382 is in the UV strip. Neither the bathers
// nor the garden behind the pool are part of the texture.
export function addEarlyPool(T,kit,assets){
  const pool=kit.item({id:'backyard-white-pool-1981',name:'Small white cartoon paddling pool',roomId:'backyard',
    category:'backyard',symbol:'pool',...earlyPoolCenter,width:1.44,depth:1.44,height:.255,eras:[1981],collide:false,
    sourcePhoto:'IMG_0382.jpeg',ringCount:2,waterDepth:.115,footprintShape:'ellipse'});
  const vinyl=kit.material('1981 ivory inflatable vinyl',0xfffcf4,{roughness:.43});
  const print=kit.material('Hanna-Barbera pool border from the family photograph',0xffffff,{roughness:.5});
  if(assets.poolPrint){
    print.map=assets.poolPrint;print.map.wrapS=T.RepeatWrapping;print.map.needsUpdate=true;
    print.color.setRGB(1.39,1.53,1.81);print.needsUpdate=true;
  }
  const water=kit.material('1981 shallow turquoise water',0x70c9ce,{transparent:true,opacity:.70,roughness:.15,depthWrite:false});
  const tau=2*Math.PI;
  // Two inflated, flattened tubes. The printing runs over the upper shoulder.
  for(const level of [0,1]){
    const y=.066+.123*level;
    function wrap(start,end,mat,name){
      const xyz=[],uv=[],indices=[],N=108,M=18;
      for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
        const a=i/N*tau,b=start+(end-start)*j/M,r=.638+.082*Math.cos(b)+.0018*Math.sin(16*a+level);
        xyz.push(r*Math.sin(a),y+.064*Math.sin(b),r*Math.cos(a));
        uv.push(i/N*3+.21+level*.27,j/M);
        const p=i*(M+1)+j;
        if(i<N&&j<M)indices.push(p,p+M+1,p+1,p+1,p+M+1,p+M+2);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();kit.mesh(pool,name,g,mat);
    }
    wrap(-.96,1.38,print,'Printed pool ring');
    wrap(1.38,tau-.96,vinyl,'White interior of pool ring');
    const seam=kit.mesh(pool,'Heat welded rim',new T.TorusGeometry(.635,.003,5,90),vinyl,0,y+.064,0);
    seam.rotation.x=Math.PI/2;
  }
  kit.cylinder(pool,'White vinyl pool bottom',.644,.641,.012,0,.006,0,vinyl,64);
  const g=new T.CircleGeometry(.605,84);g.rotateX(-Math.PI/2);
  kit.mesh(pool,'Still pale water',g,water,0,.127,0).castShadow=false;
}
