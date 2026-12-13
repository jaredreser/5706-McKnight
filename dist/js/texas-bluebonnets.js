/* Texas bluebonnets identified by Jared for the northeast triangular bed.
 * IMG_0286 guides the blue flower spikes, pale tips, small petal marks and
 * five-fingered green leaves. Plant counts, heights and spacing are estimates.
 */
export function addTexasBluebonnets(THREE,kit,parent){
  const surface=(name,color)=>kit.material('Texas bluebonnet '+name,color,{roughness:.96,wood:false,side:THREE.DoubleSide});
  const stems=surface('green stems',0x4b7540);
  const leaves=[surface('palmate leaves',0x628c48),surface('young green leaves',0x759852)];
  const blues=[surface('cobalt blue petals',0x334eb6),surface('deep blue petals',0x283f9c)];
  const white=surface('white upper petals and spots',0xe7e8d9);
  const pink=surface('small pink petal spots',0xc78cac);
  const bud=surface('pale green bud tips',0xd2d7a8);

  // Ten folded facets make a soft rounded petal without dense sphere meshes.
  function petalGeometry(){
    const edge=[[0,-.50],[.33,-.40],[.49,-.15],[.47,.20],[.31,.44],[0,.51],[-.31,.44],[-.47,.20],[-.49,-.15],[-.33,-.40]];
    const positions=[0,.015,.10],uvs=[.5,.5],indices=[];
    for(const [x,y] of edge){positions.push(x,y,-.035+Math.abs(x)*.12);uvs.push(x+.5,y+.5);}
    for(let i=0;i<edge.length;i++)indices.push(0,i+1,(i+1)%edge.length+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
  }
  function petal(parent,name,material,x,y,z,width,height,tilt=0){
    const mesh=kit.mesh(parent,name,petalGeometry(),material,x,y,z);
    mesh.scale.set(width,height,width);mesh.rotation.z=tilt;mesh.castShadow=false;return mesh;
  }
  function rod(parent,name,a,b,radius,material=stems){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),direction=end.clone().sub(start);
    const mesh=kit.mesh(parent,name,new THREE.CylinderGeometry(radius*.72,radius,direction.length(),5),material);
    mesh.position.copy(start.add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    mesh.castShadow=false;return mesh;
  }
  function leaflet(parent,origin,angle,length,width){
    const dx=Math.sin(angle),dz=Math.cos(angle),lift=.009;
    const point=(distance,side,y)=>[origin[0]+dx*distance+dz*side,origin[1]+y,origin[2]+dz*distance-dx*side];
    const verts=[origin,point(length*.45,-width/2,.004),point(length,0,lift),point(length*.45,width/2,.004),point(length*.43,0,.011)];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts.flat(),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,0,.45,.5,1,1,.45,.5,.43],2));
    g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);g.computeVertexNormals();
    const leaf=kit.mesh(parent,'Narrow pointed bluebonnet leaflet',g,leaves[Math.round(length*100)%2]);leaf.castShadow=false;
  }
  function palm(parent,start,angle,size,height){
    const center=[start[0]+Math.sin(angle)*.035,start[1]+height,start[2]+Math.cos(angle)*.035];
    rod(parent,'Bluebonnet leaf stalk',start,center,.0018);
    for(let finger=0;finger<5;finger++){
      const a=angle+(finger-2)*.59,length=size*(1-Math.abs(finger-2)*.10);
      leaflet(parent,center,a,length,.017*(size/.080));
    }
  }
  function blossom(parent,height,angle,size,old,colorIndex){
    const flower=new THREE.Group();flower.name='Bluebonnet pea-shaped flower';
    flower.position.set(Math.sin(angle)*.012,height,Math.cos(angle)*.012);flower.rotation.y=angle;parent.add(flower);
    const blue=blues[colorIndex%2];
    // Upright banner, paired curved wings and a lower folded keel.
    petal(flower,'Broad blue upper flower petal',blue,0,.009,.009,.028*size,.033*size);
    for(const side of [-1,1]){
      const wing=petal(flower,'Blue side wing petal',blue,side*.011*size,-.006,.018,.017*size,.022*size,-side*.38);
      wing.rotation.y=side*.38;
    }
    petal(flower,'Blue lower folded flower petal',blue,0,-.012,.025,.012*size,.021*size);
    const spot=kit.mesh(flower,old?'Small pink flower marking':'Small white flower marking',new THREE.CircleGeometry(1,7),old?pink:white,0,.010,.0135);
    spot.scale.set(.0035*size,.006*size,1);spot.castShadow=false;
  }
  function spike(clump,index,height,phase){
    const stem=new THREE.Group();stem.name='Upright bluebonnet flower spike';
    const angle=phase+index*2.09;
    stem.position.set(Math.sin(angle)*.055,.066,Math.cos(angle)*.055);
    stem.rotation.x=Math.sin(phase+index)*.035;stem.rotation.z=Math.cos(phase-index)*.045;clump.add(stem);
    rod(stem,'Upright green flower stem',[0,0,0],[0,height*.98,0],.0032);
    for(let level=0;level<6;level++)for(let side=0;side<3;side++){
      const a=phase+level*.72+side*Math.PI*2/3;
      blossom(stem,height*(.47+level*.073),a,1-level*.055,level<2&&(side+index)%2===0,level+side+index);
    }
    // Tight pale buds taper into the white-green tip above the blue blooms.
    for(let k=0;k<7;k++){
      const a=k*2.4,radius=k<4?.010:.006,y=height*(.89+k*.015);
      const m=k<5?white:bud,mesh=kit.mesh(stem,'Pale unopened bluebonnet tip',new THREE.SphereGeometry(1,6,4),m,
        Math.sin(a)*radius,y,Math.cos(a)*radius);
      mesh.scale.set(.009-k*.0005,.016-k*.0006,.008-k*.0004);mesh.castShadow=false;
    }
    palm(stem,[0,height*.16,0],phase+index,.071,.018);
    palm(stem,[0,height*.30,0],phase+index+2.8,.060,.013);
  }
  const placements=[
    [-.62,-.80,.57,.4],[-.10,-.80,.64,2.0],[.46,-.81,.61,3.8],
    [.94,-.79,.56,5.1],[.43,-.26,.66,1.3],[.94,-.24,.63,4.4],[.96,.37,.58,2.7],
  ];
  for(const [x,z,height,phase] of placements){
    const clump=new THREE.Group();clump.name='Texas bluebonnet clump';clump.position.set(x,0,z);parent.add(clump);
    for(let i=0;i<5;i++)palm(clump,[0,.070,0],phase+i*Math.PI*2/5,.078+(i%2)*.009,.035+(i%3)*.017);
    for(let i=0;i<3;i++)spike(clump,i,height*(1-i*.10),phase);
  }
  parent.userData.bluebonnets={clumpCount:placements.length,spikeCount:placements.length*3,reference:'IMG_0286.jpeg',plants:'Texas bluebonnets'};
  return parent.userData.bluebonnets;
}
