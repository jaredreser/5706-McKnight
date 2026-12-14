/* The printed annulus comes from an original photograph of the same Coleco
 * Care Bears ring seen in IMG_0305. Its real bear, rainbow, cloud and logo
 * pixels follow the inflated vinyl surface; no character art is redrawn.
 * The caller supplies the already-loaded, unmodified photograph as a texture.
 */
const TAU=Math.PI*2;
const outerRadius=.35,innerRadius=.14;
const majorRadius=(outerRadius+innerRadius)/2;
const tubeRadius=(outerRadius-innerRadius)/2;
const halfHeight=.09,bottom=.004,centerY=bottom+halfHeight;
const around=128;
const photo={width:1000,height:1000,outer:{x:486,y:484,rx:430,ry:420},inner:{x:490,y:444,rx:145,ry:145}};

export function addCareBearsSwimRing(THREE,kit,parent,assets={}){
  const blue=kit.material('Care Bears ring plain medium-blue vinyl',0x286bad,{wood:false,roughness:.36});
  const seam=kit.material('Care Bears ring fine blue heat-welded seams',0x2868a7,{wood:false,roughness:.43});
  const clear=kit.material('Care Bears ring translucent clear valve',0xc5e2ee,{wood:false,roughness:.22,transparent:true,opacity:.64,depthWrite:false});
  const texture=assets.careBearsRingTexture||null;
  let printed=blue;
  if(texture){
    // Clone the cached base so an isolated no-image check cannot retain a map
    // from another kit. White tint preserves the photographed printing colors.
    printed=kit.material('Care Bears ring original photographed print',0xffffff,{wood:false,roughness:.40}).clone();
    printed.name='Care Bears ring original photographed print';
    printed.map=texture;printed.needsUpdate=true;
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
    texture.anisotropy=Math.max(texture.anisotropy||1,4);
    texture.needsUpdate=true;
  }

  function tubeHalf(upper){
    const cross=upper?18:14,positions=[],normals=[],uvs=[],indices=[];
    for(let j=0;j<=cross;j++){
      const b=(upper?0:Math.PI)+j/cross*Math.PI,co=Math.cos(b),si=Math.sin(b);
      const radius=majorRadius+tubeRadius*co;
      const nr=co/tubeRadius,ny=si/halfHeight,normalLength=Math.hypot(nr,ny);
      // The original is a flat annulus. Radial interpolation retains complete
      // readable scenes in the overhead view while they curve over the tube.
      const inward=(1-co)/2;
      for(let i=0;i<=around;i++){
        const a=i/around*TAU,ca=Math.cos(a),sa=Math.sin(a);
        positions.push(radius*ca,centerY+halfHeight*si,radius*sa);
        normals.push(nr/normalLength*ca,ny/normalLength,nr/normalLength*sa);
        // Rotate the print by half a turn: Tenderheart is toward local -Z and
        // the heart logo is toward +X, as in the childhood reference.
        const pa=a+Math.PI,px=Math.cos(pa),py=Math.sin(pa);
        const ox=photo.outer.x+photo.outer.rx*px,oy=photo.outer.y+photo.outer.ry*py;
        const ix=photo.inner.x+photo.inner.rx*px,iy=photo.inner.y+photo.inner.ry*py;
        const u=(ox+(ix-ox)*inward)/photo.width,v=(oy+(iy-oy)*inward)/photo.height;
        uvs.push(u,texture?.flipY===false?v:1-v);
      }
    }
    for(let j=0;j<cross;j++)for(let i=0;i<around;i++){
      const a=j*(around+1)+i,b=a+1,c=a+around+1,d=c+1;
      indices.push(a,c,b,b,c,d);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    return kit.mesh(parent,upper?'Care Bears printed upper annular vinyl':'Care Bears plain blue lower annular vinyl',geometry,upper?printed:blue);
  }
  tubeHalf(true);tubeHalf(false);
  for(const [label,radius] of [['outer',outerRadius-.00075],['inner',innerRadius+.00075]]){
    const weld=kit.mesh(parent,'Care Bears ring fine '+label+' welded edge',new THREE.TorusGeometry(radius,.00065,6,around),seam,0,centerY,0);
    weld.rotation.x=-Math.PI/2;weld.castShadow=false;
  }

  // The small stopper sits on a clear welded pad at the outer shoulder. Its
  // axis follows the oval tube normal instead of floating vertically above it.
  const valveAngle=.43,valveRadius=.307,valveCross=Math.acos((valveRadius-majorRadius)/tubeRadius);
  const valve=new THREE.Group();valve.name='Care Bears ring small clear inflation valve';
  const nx=Math.cos(valveCross)/tubeRadius,ny=Math.sin(valveCross)/halfHeight;
  const normal=new THREE.Vector3(nx*Math.cos(valveAngle),ny,nx*Math.sin(valveAngle)).normalize();
  valve.position.set(valveRadius*Math.cos(valveAngle),centerY+halfHeight*Math.sin(valveCross),valveRadius*Math.sin(valveAngle));
  valve.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);parent.add(valve);
  kit.cylinder(valve,'Clear round valve weld pad',.012,.012,.0024,0,.0012,0,clear,24);
  kit.cylinder(valve,'Short clear inflation neck',.0048,.0058,.0076,0,.0062,0,clear,20);
  kit.cylinder(valve,'Closed clear stopper cap',.0058,.0058,.0022,0,.0111,0,clear,20);
  kit.box(valve,'Tiny clear stopper hinge tab',.0035,.0015,.011,0,.0029,.009,clear);

  const result={outerDiameter:.70,innerDiameter:.28,tubeHeight:halfHeight*2,bottom,top:centerY+halfHeight,
    height:centerY+halfHeight,majorRadius,tubeRadius,tubeHalfHeight:halfHeight,
    sourcePhoto:'IMG_0305.jpeg',artworkSource:'Original photograph of the matching Coleco Care Bears inflatable ring',
    artworkLoaded:Boolean(texture),characterCount:4,characters:['Love-a-Lot Bear','Funshine Bear','Grumpy Bear','Tenderheart Bear'],
    sourceImageSize:[photo.width,photo.height],sourceUVContours:photo,printedUpperHalfOnly:true,trueOpenCenter:true,
    originalArtworkPixels:true,colliderCount:0,colliders:[],valveDiameter:.024,
    note:'Single smooth blue vinyl tube with actual period printing, a plain reverse, fine welded edges and a small clear closed valve. Era visibility belongs to the parent item.'};
  parent.userData.careBearsSwimRing=result;
  return result;
}
