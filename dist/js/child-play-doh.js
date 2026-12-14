/* The vintage yellow Kenner can and cyan snap lid follow IMG_0291.jpeg.
 * Its original JPEG is retained byte-for-byte. Only the photographed printed
 * can wall is sampled by the curved label UVs, below the screenshot controls.
 * Can dimensions and its place on the existing low table are inferred.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const playDohArtwork={
  name:'Original vintage Kenner Play-Doh can label',
  textureKey:'playDohTexture',
  url:new URL('../assets/bedroom/kenner-play-doh-reference.jpeg',import.meta.url),
  width:662,
  height:875,
  reference:'IMG_0291.jpeg',
  placeholder:'#e6bf22',
  treatment:'Unmodified reference JPEG sampled only on the curved yellow can wall; lid, bottom rim and full volume are modeled in 3D.',
};

const defaultSupport={id:'child-table',x:5.05,z:-3.22,width:1.08,depth:.80,height:.36,bottom:0,yaw:0};
const dimensions={width:.094,depth:.094,height:.108};
const labelY0=.0085,labelY1=.0930,labelHalfAngle=1.45;

function tablePoint(table,x,z){
  const a=table.yaw??0,c=Math.cos(a),s=Math.sin(a);
  return {x:table.x+x*c+z*s,z:table.z-x*s+z*c};
}

function doorPoint(plan){
  const wall=plan.walls?.find(w=>w.openings?.some(o=>o.id==='child-entry'));
  const opening=wall?.openings.find(o=>o.id==='child-entry');
  if(!opening)return null;
  const dx=wall.b[0]-wall.a[0],dz=wall.b[1]-wall.a[1],length=Math.hypot(dx,dz);
  return length>0?{x:wall.a[0]+dx*opening.center/length,z:wall.a[1]+dz*opening.center/length}:null;
}

export function buildChildPlayDoh(THREE,plan,{support=defaultSupport,playDohTexture=null}={}){
  const kit=createFurnishingKit(THREE,plan,'Photographed childhood Play-Doh can');
  const table={...defaultSupport,...support};
  const measuredTop=table.geometryBounds?.max?.[1];
  const supportTop=Number.isFinite(measuredTop)?measuredTop-plan.floorY:
    Number.isFinite(table.topY)?table.topY:(table.bottom??0)+table.height;
  // The southeast corner is clear of the circuit, moving cars, controller
  // lead and door-facing comic. The same tabletop is present in both eras.
  const center=tablePoint(table,.38,.25),reader=doorPoint(plan);
  const yaw=reader?Math.atan2(reader.x-center.x,reader.z-center.z):-2.30;
  const yellow=kit.material('Kenner Play-Doh warm yellow printed can wall',0xe6bf22,{roughness:.70,wood:false});
  const blue=kit.material('Kenner Play-Doh bright cyan snap lid',0x02a9d1,{roughness:.38,wood:false});
  const blueTop=kit.material('Kenner Play-Doh slightly lighter recessed lid top',0x0db7d8,{roughness:.43,wood:false});
  const blueShade=kit.material('Kenner Play-Doh recessed blue lid seam',0x0083a8,{roughness:.48,wood:false});
  const tin=kit.material('Kenner Play-Doh dark aged rolled metal base',0x65594a,{roughness:.45,metalness:.62,wood:false});
  const tinEdge=kit.material('Kenner Play-Doh thin warm metal rim highlight',0xa39165,{roughness:.40,metalness:.66,wood:false});
  // Give each supplied texture its own cache key so a no-image geometry pass
  // cannot retain or overwrite a previously loaded photographic material.
  const label=playDohTexture?kit.material(`Kenner Play-Doh original label ${playDohTexture.uuid}`,0xffffff,{roughness:.82,wood:false}):yellow;
  if(playDohTexture&&label.map!==playDohTexture){label.map=playDohTexture;label.needsUpdate=true;}

  const photoSampling={
    sourceWidth:playDohArtwork.width,sourceHeight:playDohArtwork.height,
    sourcePixelBounds:{min:[Infinity,Infinity],max:[-Infinity,-Infinity]},
    uvBounds:{min:[Infinity,Infinity],max:[-Infinity,-Infinity]},
    panelAngleRadians:labelHalfAngle*2,panelBottom:labelY0,panelTop:labelY1,
    screenshotControlBounds:{min:[570,44],max:[635,108]},
    method:'Tapered cylindrical front surface with projected photo UVs. Every sample is below pixel y=180; the lid and corner controls are excluded.',
  };
  const can=kit.item({
    id:'child-play-doh-can',name:'Vintage yellow Kenner Play-Doh can with blue lid',roomId:'child',
    ...center,...dimensions,bottom:supportTop,yaw,eras:[1981,1987],
    category:'detail',symbol:'toy',collide:false,footprintShape:'ellipse',
    supportId:table.id,supportTopAboveFloor:supportTop,supportSurfaceWorldY:plan.floorY+supportTop,
    supportOffset:{x:.38,z:.25},labelFacesOpeningId:reader?'child-entry':null,
    sourcePhoto:playDohArtwork.reference,sourceImageUnmodified:true,photoSampling,
    notes:'A small yellow Kenner Play-Doh can with the photographed red-and-cream label and cyan snap lid stands on the clear southeast corner of the existing low play table. Its diameter, height and resting place are inferred. Present in both childhood years, absent in 2026.',
  });
  function lathe(name,profile,mat,segments=64){
    return kit.mesh(can,name,new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments),mat);
  }
  function ring(name,radius,tube,y,mat){
    const m=kit.mesh(can,name,new THREE.TorusGeometry(radius,tube,6,64),mat,0,y,0);m.rotation.x=Math.PI/2;return m;
  }

  // A closed, lightly tapered can, with separate rolled lower edge. The label
  // rides 0.22 mm above the wall and is never a freestanding photo rectangle.
  lathe('Solid tapered yellow Kenner can',[
    [0,.0035],[.0396,.0035],[.0410,.006],[.0412,.011],
    [.0433,.0885],[.0433,.094],[.0409,.096],[0,.096],
  ],yellow);
  lathe('Rounded dark metal bottom rim',[
    [0,0],[.0397,0],[.0410,.0007],[.0420,.0020],
    [.0421,.0043],[.0415,.0058],[.0409,.0063],[.0407,.0038],[0,.0038],
  ],tin);
  ring('Fine rolled metal base highlight',.0416,.00045,.0049,tinEdge);

  // The molded lid has a real overhanging lip, shallow center and soft edge.
  lathe('Cyan lid overhang and raised rounded perimeter',[
    [0,.0940],[.0435,.0940],[.0449,.0942],[.0462,.0958],
    [.0470,.0982],[.0470,.1040],[.0462,.1067],[.0448,.1080],
    [.0439,.1080],[.0432,.1068],[.0432,.1040],[.0400,.1039],[0,.1039],
  ],blue);
  const lidTop=kit.cylinder(can,'Shallow recessed cyan lid top',.0430,.0430,.0006,0,.1041,0,blueTop,64);
  lidTop.castShadow=false;
  ring('Fine blue snap seam below projecting lid',.0443,.00050,.0945,blueShade);
  ring('Shallow concentric molded lid detail',.0330,.00032,.10465,blueTop);

  const positions=[],uvs=[],indices=[],columns=64,rows=16;
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const up=j/rows,angle=-labelHalfAngle+2*labelHalfAngle*i/columns;
    const y=labelY0+(labelY1-labelY0)*up;
    const radius=y<.011?.0410+(y-.006)/.005*.0002:
      y<.0885?.0412+(y-.011)/.0775*.0021:.0433;
    positions.push((radius+.00022)*Math.sin(angle),y,(radius+.00022)*Math.cos(angle));
    // The source already shows a curved can. Projecting the circumferential
    // sample instead of linearly stretching a rectangular crop avoids a
    // second horizontal squeeze of the original logo near the curved edges.
    const sin=Math.sin(angle),round=sin*sin;
    const px=343+(258+32*up)*sin;
    const top=213-32*round,bottom=831-43*round,py=bottom+(top-bottom)*up;
    const u=px/playDohArtwork.width,v=1-py/playDohArtwork.height;
    uvs.push(u,v);
    for(let a=0;a<2;a++){
      photoSampling.sourcePixelBounds.min[a]=Math.min(photoSampling.sourcePixelBounds.min[a],[px,py][a]);
      photoSampling.sourcePixelBounds.max[a]=Math.max(photoSampling.sourcePixelBounds.max[a],[px,py][a]);
      photoSampling.uvBounds.min[a]=Math.min(photoSampling.uvBounds.min[a],[u,v][a]);
      photoSampling.uvBounds.max[a]=Math.max(photoSampling.uvBounds.max[a],[u,v][a]);
    }
    if(i<columns&&j<rows){const a=j*(columns+1)+i,b=a+1,c=a+columns+2,d=a+columns+1;indices.push(a,b,c,a,c,d);}
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const printed=kit.mesh(can,'Curved original Kenner Play-Doh printed label',geometry,label);
  printed.castShadow=false;

  const result=kit.finish();
  // The generic pre-batch bounds rotate each cylinder's box, which is wider
  // than the round can. Report the final transformed vertices instead.
  const bounds=new THREE.Box3().setFromObject(result.group,true);
  result.items[0].geometryBounds={min:bounds.min.toArray(),max:bounds.max.toArray()};
  result.group.userData.playDoh={
    sourcePhoto:playDohArtwork.reference,sourceImageUnmodified:true,dimensions,
    supportId:table.id,supportTopAboveFloor:supportTop,supportSurfaceWorldY:plan.floorY+supportTop,
    center,yaw,readerPosition:reader,photoSampling,eras:[1981,1987],
  };
  return {...result,notes:[
    'The yellow Kenner Play-Doh can follows IMG_0291.jpeg, with a cyan molded lid, a rolled metal base and the original photographed label on a curved 3D wall. The source JPEG is unchanged; no pixels from its top-right screenshot controls are sampled.',
    'The .094 m diameter, .108 m height and southeast tabletop position are inferred. The can rests directly on child-table in 1981 and 1987, adds no collision or interaction, and is hidden in 2026.',
  ]};
}
