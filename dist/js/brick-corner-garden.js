/* Low brick edging visible around the northeast planting in IMG_0303.jpeg.
 * The existing triangular bed and bluebonnet planting stay in place. Brick
 * dimensions, hidden joints and the two-course bond are visual estimates.
 */
export function addBrickCornerGarden(THREE,kit,parent){
  const outer=[[-1.17,-1.05],[1.17,-1.05],[1.17,1.05]];
  const thickness=.112,brickHeight=.065,bedJoint=.008,base=.006;
  const mortar=kit.material('Corner garden weathered pale lime mortar',0xb3a794,{roughness:1,wood:false});
  const bricks=[0xa77158,0xb27e61,0x936b57,0xc09271,0xa9886d].map((color,index)=>
    kit.material(`Corner garden weathered brick ${index+1}`,color,{roughness:.98,wood:false}));

  // Offset a convex footprint toward its interior, retaining true mitred
  // corners. Each course is then cut into separate bricks with recessed joints.
  const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const along=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t];
  function inset(polygon,distance){
    return polygon.map((point,index)=>{
      const previous=polygon[(index+polygon.length-1)%polygon.length],next=polygon[(index+1)%polygon.length];
      const a=sub(point,previous),b=sub(next,point),la=Math.hypot(...a),lb=Math.hypot(...b);
      const pa=[point[0]-a[1]/la*distance,point[1]+a[0]/la*distance];
      const pb=[point[0]-b[1]/lb*distance,point[1]+b[0]/lb*distance];
      return along(pa,a,cross(sub(pb,pa),b)/cross(a,b));
    });
  }
  function clip(polygon,origin,direction,limit,greater){
    const value=point=>(point[0]-origin[0])*direction[0]+(point[1]-origin[1])*direction[1];
    const inside=point=>greater?value(point)>=limit-1e-9:value(point)<=limit+1e-9;
    const result=[];
    for(let index=0;index<polygon.length;index++){
      const a=polygon[index],b=polygon[(index+1)%polygon.length],ia=inside(a),ib=inside(b);
      if(ia)result.push(a);
      if(ia!==ib){const t=(limit-value(a))/(value(b)-value(a));result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
    }
    return result;
  }
  function prism(label,polygon,y,height,material,bevel=false){
    const shape=new THREE.Shape();
    polygon.forEach(([x,z],index)=>index?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
    const radius=bevel?.0015:0;
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:height-radius*2,steps:1,curveSegments:1,
      bevelEnabled:bevel,bevelSegments:1,bevelThickness:radius,bevelSize:radius});
    geometry.rotateX(-Math.PI/2);
    return kit.mesh(parent,label,geometry,material,0,y+radius,0);
  }
  const inner=inset(outer,thickness),mortarOuter=inset(outer,.004),mortarInner=inset(outer,thickness-.004);
  let brickCount=0;
  for(let side=0;side<3;side++){
    const next=(side+1)%3,a=outer[side],b=outer[next],delta=sub(b,a),length=Math.hypot(...delta);
    const direction=delta.map(value=>value/length),strip=[a,b,inner[next],inner[side]];
    prism('Recessed garden mortar bed',[mortarOuter[side],mortarOuter[next],mortarInner[next],mortarInner[side]],
      .008,base+brickHeight*2+bedJoint-.011,mortar);
    // Whole and half-length units alternate between courses. The end units
    // are clipped to the triangle so no rectangular brick crosses the corner.
    const units=Math.max(1,Math.round(length/.213)),pitch=length/units,joint=.007;
    for(let course=0;course<2;course++){
      const shift=course?pitch/2:0;
      for(let unit=-1;unit<=units;unit++){
        const from=Math.max(0,unit*pitch+shift+joint/2),to=Math.min(length,(unit+1)*pitch+shift-joint/2);
        if(to-from<.025)continue;
        let footprint=clip(strip,a,direction,from,true);footprint=clip(footprint,a,direction,to,false);
        if(footprint.length<3)continue;
        const color=(side*7+unit*3+course*2+15)%bricks.length;
        prism(`Individual garden brick course ${course+1}`,footprint,base+course*(brickHeight+bedJoint),brickHeight,bricks[color],true);
        brickCount++;
      }
    }
  }
  parent.userData.brickBorder={sourcePhoto:'IMG_0303.jpeg',courses:2,brickCount,height:base+brickHeight*2+bedJoint,
    width:thickness,outerCorners:outer,walkThrough:true};
  return parent.userData.brickBorder;
}
