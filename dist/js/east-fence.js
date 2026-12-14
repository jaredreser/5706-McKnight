import {buildTimberFence} from './timber-fence.js';

/** IMG_0023/0024 establish the natural east boards. IMG_0303 and Jared's
 * correction add the taller short return beside the north fence. The top
 * drops at a single post; no board or rail slopes between the two heights.
 */
export function buildEastFence(THREE,{x,z0,z1,groundY,height,northHeight=height,northZ=Math.min(z0,z1),returnLength=0,sharedNorthCorner=false}){
  const start=Math.min(z0,z1),end=Math.max(z0,z1),length=end-start;
  const stepZ=northZ+returnLength,raisedLength=Math.max(0,Math.min(length,stepZ-start));
  const stepped=northHeight>height&&raisedLength>0;
  const sections=[];
  if(stepped)sections.push({id:'east-raised-return',name:'Raised east fence return',start:0,end:raisedLength,height:northHeight});
  if(raisedLength<length||!stepped)sections.push({id:'east-main',name:'Lower east boundary fence',start:stepped?raisedLength:0,end:length,height});
  const atCorner=Math.abs(start-northZ)<.001;
  const group=buildTimberFence(THREE,{id:'east-fence',name:'photographed-east-fence',from:[x,start],to:[x,end],groundY,sections,
    sourcePhotos:['IMG_0023.jpeg','IMG_0024.jpeg','IMG_0303.jpeg'],cornerStartPost:sharedNorthCorner&&atCorner});
  group.userData.notes='Natural vertical cedar with a short raised north return, followed by one abrupt step to the lower east run. The latest corner photograph refines the height relationship; exact dimensions remain estimated.';
  group.userData.boundaryFence.step=stepped&&raisedLength<length?{kind:'discrete',position:[x,groundY,stepZ],returnLength:raisedLength,northHeight,lowerHeight:height,drop:northHeight-height,sharedPostWidth:.085}:null;
  group.userData.boundaryFence.northCorner=atCorner?{position:[x,groundY,northZ],sharedWithNorth:sharedNorthCorner,postOwner:'east-fence'}:null;
  return group;
}
