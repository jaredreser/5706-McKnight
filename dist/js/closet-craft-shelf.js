import {createFurnishingKit} from './furnishing-kit.js';

// Shallow shelf across the front of the closet. The back edge clears the
// hanging trousers at the ends of their travel. The front clears both doors.
export const craftShelf=Object.freeze({id:'child-closet-craft-shelf',roomId:'child-closet',
  x:4.60,z:-5.003,width:1.982,depth:.134,bottom:.550,height:.028,topY:.578});
export function buildCraftShelf(T,plan,{battleBonesTexture}={}){
  const kit=createFurnishingKit(T,plan,'Low closet shelf and Battle Bones');
  const storage={roomId:craftShelf.roomId,collide:false,eras:[1987],category:'detail'};
  const s=kit.item({...storage,...craftShelf,name:'Oak craft shelf above Dad’s football picture',symbol:'shelf'});
  const oak=kit.material('Closet shelf honey oak',0xad7141);
  const trim=kit.material('Closet shelf darker oak edge',0x764522);
  kit.box(s,'Narrow shelf board',craftShelf.width,.028,.128,0,.014,-.003,oak);
  kit.box(s,'Rounded front edge',craftShelf.width,.028,.006,0,.014,.064,trim);
  const w=.498,h=.168,d=.116,header=.125;
  const pack=kit.item({...storage,id:'child-battle-bones',name:'Masters of the Universe Battle Bones collector’s carry case',
    x:4.808,z:craftShelf.z,width:w,depth:d,height:h+header,bottom:craftShelf.topY,symbol:'toy',
    supportId:craftShelf.id,supportTopAboveFloor:craftShelf.topY,sourcePhoto:'IMG_0391.jpeg'});
  const board=kit.material('Battle Bones lithographed carton',0x512e28,{wood:false});
  const flap=kit.material('Battle Bones olive cardstock',0x443b20,{wood:false});
  kit.box(pack,'Long carry case carton',w,h,d,0,h/2,0,board);
  kit.box(pack,'Upright illustrated back card',w-.003,header,.002,0,h+header/2,-d/2+.001,flap);
  const print=kit.material('Battle Bones print '+(battleBonesTexture?.uuid??'sample'),0xffffff,{wood:false,roughness:.55});
  if(battleBonesTexture)print.map=battleBonesTexture;
  // Sample the three faces separately from the unmodified photograph. The
  // small green inset uses its unobstructed illustration to omit the camera UI.
  function face(name,width,height,y,z,quad,flat=false,inset=false){
    const geometry=new T.PlaneGeometry(width,height,1,1);
    const uv=geometry.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,quad[i][0]/1320,1-quad[i][1]/808);
    const mesh=kit.mesh(pack,name,geometry,print,inset?-.145:0,y,z);
    mesh.castShadow=false;
    if(flat)mesh.rotation.x=-Math.PI/2;
  }
  face('Battle Bones front',w,h,h/2,d/2+.0005,[[8,358],[1315,349],[39,783],[1299,774]]);
  face('Battle Bones illustration inset',.167,.061,.043,d/2+.001,[[162,599],[486,599],[162,750],[494,750]],false,true);
  face('Battle Bones header',w-.003,header,h+header/2,-d/2+.0025,[[39,7],[1280,5],[69,321],[1269,307]]);
  face('Battle Bones top fold',w,d-.002,h+.00045,.001,[[74,328],[1261,313],[19,351],[1301,341]],true);
  return kit.finish();
}
