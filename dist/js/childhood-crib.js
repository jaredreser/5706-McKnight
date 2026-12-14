/* The 1981 crib is an explicitly inferred substitute for the later yellow bed.
 * The family photographs do not establish the original crib's exact design.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const childhoodCribMattress=Object.freeze({topY:.37,width:.69,depth:1.29});

export function buildChildhoodCrib(THREE,site,plan,anchors={}){
  const kit=createFurnishingKit(THREE,plan,'1981 childhood crib');
  const bed={x:7.10,z:-3.18,width:1.02,depth:1.98,...anchors.bed};
  const cream=kit.material('1981 crib warm cream painted slats',0xe8dfc9,{roughness:.70});
  const wood=kit.material('1981 crib simple pale wood frame',0xb38e62,{roughness:.67});
  const yellow=kit.material('1981 crib flat yellow mattress cover',0xd8bd5a,{roughness:1});
  const crib=kit.item({id:'child-crib-1982',name:'1981 baby crib',roomId:'child',x:bed.x,z:bed.z,
    width:.82,depth:1.46,height:1.04,eras:[1981],symbol:'crib',category:'furniture',
    eraBasis:'Crib substitution requested by Jared; the cream/wood design and dimensions are inferred.',
    notes:'A modest slatted crib within the later bed footprint, with a low flat yellow mattress. Jared’s existing small brown bear rests on this mattress in 1981; the later floor pose is retained in 1987.'});

  for(const x of [-.385,.385])for(const z of [-.705,.705]){
    kit.box(crib,'cream crib corner post',.046,1,.046,x,.5,z,cream);
    kit.box(crib,'plain wood crib foot',.047,.08,.047,x,.04,z,wood);
    kit.mesh(crib,'rounded cream crib post cap',new THREE.SphereGeometry(.025,16,10),cream,x,1.015,z);
  }
  for(const x of [-.36,.36]){
    kit.box(crib,'long crib top rail',.045,.055,1.37,x,.966,0,cream);
    kit.box(crib,'long crib lower rail',.035,.045,1.37,x,.242,0,cream);
    for(let i=0;i<=16;i++)kit.box(crib,'plain vertical crib side slat',.018,.68,.018,x,.60,-.60+i*.075,cream);
  }
  for(const z of [-.68,.68]){
    kit.box(crib,'crib end top rail',.72,.055,.045,0,.966,z,cream);
    kit.box(crib,'crib end lower rail',.72,.045,.035,0,.242,z,cream);
    for(let i=0;i<=8;i++)kit.box(crib,'plain vertical crib end slat',.018,.68,.018,-.30+i*.075,.60,z,cream);
  }
  kit.box(crib,'low flat wood mattress platform',.715,.028,1.315,0,.286,0,wood);
  kit.box(crib,'low flat yellow crib mattress',childhoodCribMattress.width,.07,childhoodCribMattress.depth,0,childhoodCribMattress.topY-.035,0,yellow);

  const result=kit.finish();
  result.group.userData={...result.group.userData,inferredAppearance:true,mattressTopY:childhoodCribMattress.topY,insideLaterBedFootprint:true};
  return {...result,notes:[
    'The 1981 crib replaces the 1987 yellow bed in the same bedroom area. The original crib is not visible in the supplied photographs, so its restrained cream/wood appearance is inferred.',
    'The existing small brown bear moves from the carpet onto the crib’s low flat yellow mattress in 1981 at Jared’s request. The crib model and collision volume are built once and toggled by era.'
  ]};
}
