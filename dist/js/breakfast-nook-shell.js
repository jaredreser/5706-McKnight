/* IMG_0358 resolves lower wood paneling, a narrow wood cap and pale paint
 * above. IMG_0348 confirms the wood-lined child-table corner by the exit.
 * The video has a strong color cast; finishes and rail height are estimates.
 * Every finish follows an existing room face and subtracts its openings.
 */
import {createFurnishingKit} from './furnishing-kit.js';
import {breakfastNookLayout} from './breakfast-layout.js';

export const breakfastNookFinish=Object.freeze({
  railHeight:1.20,panelThickness:.008,panelProjection:.010,
  maximumProjection:.028,plankWidth:.135,paint:0xe8dfcf,
});

export function buildBreakfastNookShell(THREE,site,plan){
  const kit=createFurnishingKit(THREE,plan,'Breakfast nook wood paneling and pale upper walls');
  const corner=breakfastNookLayout.childCorner;
  const room=plan.rooms.find(r=>r.id==='kitchen');
  const north=plan.walls.find(w=>w.id==='utility-kitchen');
  const northReturn=plan.walls.find(w=>w.id==='family-kitchen-north-return');
  const shared=plan.walls.find(w=>w.id==='kitchen-family');
  if(!room||!north||!northReturn||!shared)throw new Error('Breakfast nook wall faces are required.');
  const L=Math.min(...room.polygon.map(p=>p[0])),R=Math.max(...room.polygon.map(p=>p[0]));
  const H=plan.wallTop-plan.floorY,t=plan.wallThickness??.12;
  const x=(L+R)/2,z=(corner.northZ-10.23)/2;
  const wood=[0xac875f,0xb28c63,0xa9835a,0xae8960].map((c,i)=>kit.material('Breakfast nook honey brown vertical wood panel '+i,c,{roughness:.73,wood:true}));
  const joint=kit.material('Breakfast nook fine dark wood panel grooves',0x6d5037,{roughness:.88,wood:false});
  const cap=kit.material('Breakfast nook rounded warm wood cap and skirting',0x9d754d,{roughness:.58,wood:true});
  const paint=kit.material('Breakfast nook pale warm upper wall paint',breakfastNookFinish.paint,{roughness:.95,wood:false});
  const shell=kit.item({id:'breakfast-nook-wall-finish',name:'Wood lower walls and pale painted upper breakfast nook walls',roomId:'kitchen',
    x,z,width:R-L,depth:-10.23-corner.northZ,height:H,category:'wall-finish',symbol:'wall',collide:false,eras:[1981,1987],
    sourcePhotos:['IMG_0358.jpeg','IMG_0348(1).jpeg'],
    notes:'Photographed lower wood panels and a narrow wood cap below pale paint. Wood shade and a 1.20 m cap height are fitted estimates after allowing for the video color cast. The finishes continue around the child-table pocket and stop at existing door and window casing. Shared by the two childhood years.'});
  const surfaces=[],panels=[],chairRails=[],skirting=[],apertures=[];

  function pieces(a,b,holes,bottom,top){
    if(b-a<.0001||top-bottom<.0001)return[];
    const cuts=[a,b,...holes.flatMap(h=>[Math.max(a,Math.min(b,h.a)),Math.max(a,Math.min(b,h.b))])].sort((a,b)=>a-b);
    const out=[];
    for(let i=0;i<cuts.length-1;i++){
      const lo=cuts[i],hi=cuts[i+1];if(hi-lo<.0001)continue;
      let spans=[[bottom,top]];
      for(const h of holes){
        if((lo+hi)/2<=h.a||(lo+hi)/2>=h.b)continue;
        spans=spans.flatMap(([low,high])=>h.top<=low||h.bottom>=high?[[low,high]]:
          [[low,Math.min(high,h.bottom)],[Math.max(low,h.top),high]].filter(([a,b])=>b-a>.0001));
      }
      for(const [bottom,top]of spans)out.push({a:lo,b:hi,bottom,top});
    }
    return out;
  }
  function segment(surface,name,p,offset,depth,material,records){
    const fixed=surface.face+surface.normal*offset;
    const mesh=kit.box(shell,name,surface.axis==='x'?p.b-p.a:depth,p.top-p.bottom,surface.axis==='x'?depth:p.b-p.a,
      (surface.axis==='x'?(p.a+p.b)/2:fixed)-x,(p.bottom+p.top)/2,
      (surface.axis==='x'?fixed:(p.a+p.b)/2)-z,material);
    mesh.castShadow=false;
    records.push({wall:surface.id,axis:surface.axis,face:fixed,normal:surface.normal,depth,...p});
  }
  function wall(id,axis,face,a,b,normal,holes=[]){
    const surface={id,axis,face,a,b,normal};
    const relevant=holes.filter(h=>h.b>a&&h.a<b);
    // Preserve the existing casing, window reveals and clear door aperture.
    const trimHoles=relevant.map(h=>({...h,a:h.a-.052,b:h.b+.052,
      bottom:h.kind==='door'?0:h.bottom-.022,top:h.top+.052}));
    surfaces.push({...surface,holes:relevant.map(h=>({...h}))});
    apertures.push(...relevant.map(h=>({wall:id,axis,face,...h})));
    const rail=breakfastNookFinish.railHeight;
    let index=0;
    for(let start=a;start<b-.0001;start+=breakfastNookFinish.plankWidth,index++){
      const end=Math.min(b,start+breakfastNookFinish.plankWidth);
      for(const p of pieces(start,end,trimHoles,.006,rail))
        segment(surface,id+' vertical wood panel',p,.006,.008,wood[index%wood.length],panels);
      if(start>a+.001)for(const p of pieces(start-.0007,start+.0007,trimHoles,.110,rail-.015))
        segment(surface,id+' narrow panel joint',p,.0104,.0012,joint,panels);
    }
    for(const p of pieces(a,b,trimHoles,rail,H-.004))
      segment(surface,id+' pale painted upper wall',p,.0035,.005,paint,panels);
    for(const [name,bottom,top,offset,depth]of[
      ['wood cap face',rail-.025,rail+.019,.018,.016],
      ['wood cap top bead',rail+.015,rail+.025,.019,.018],
      ['wood cap lower bead',rail-.031,rail-.022,.015,.014],
    ])for(const p of pieces(a,b,trimHoles,bottom,top))
      segment(surface,id+' '+name,p,offset,depth,cap,chairRails);
    for(const p of pieces(a,b,trimHoles,.006,.108))
      segment(surface,id+' wood baseboard',p,.021,.012,cap,skirting);
    for(const p of pieces(a,b,trimHoles,.100,.116))
      segment(surface,id+' wood baseboard cap',p,.020,.016,cap,skirting);
  }

  const westFace=L+.009,eastFace=R-.009;
  const northFace=north.a[1]+(north.thickness??t)/2;
  const pocketWest=corner.westX+t/2,pocketNorth=corner.northZ+t/2;
  const returnFace=northReturn.a[1]-(northReturn.thickness??t)/2;
  const sharedFace=shared.a[0]-(shared.thickness??t)/2;
  const utilityHoles=north.openings.map(o=>({id:o.id,kind:'door',a:north.a[0]+o.center-o.width/2,b:north.a[0]+o.center+o.width/2,bottom:0,top:o.height??2.04}));
  const door=site.house.exteriorOpenings.kitchenDoor;
  const doorHoles=[{id:'kitchen-exterior-entry',kind:'door',a:door.z-door.width/2,b:door.z+door.width/2,bottom:0,top:door.height}];
  const windowHoles=site.house.exteriorOpenings.westWindows.map((w,i)=>({id:'west-'+(w.location??i),kind:'window',
    a:w.z-w.width/2,b:w.z+w.width/2,bottom:site.house.wallY+.035+w.sillAboveFloor-plan.floorY,
    top:site.house.wallY+.035+w.sillAboveFloor+w.height-plan.floorY}));
  wall('Nook utility partition','x',northFace,westFace,corner.westX,1,utilityHoles);
  wall('Nook utility partition short end','z',corner.westX,corner.partitionZ,northFace,1);
  wall('Nook child return short end','x',corner.partitionZ,corner.westX,pocketWest,1);
  wall('Nook child corner west return','z',pocketWest,pocketNorth,corner.partitionZ,1);
  wall('Nook child corner north wall','x',pocketNorth,pocketWest,eastFace,1);
  wall('Nook backyard doorway wall','z',eastFace,pocketNorth,returnFace,-1,doorHoles);
  wall('Nook short north-facing return','x',returnFace,sharedFace,eastFace,-1);
  const opening=shared.openings.find(o=>o.id==='kitchen-family-opening');
  const openingNorth=shared.a[1]+opening.center-opening.width/2;
  wall('Nook family doorway jamb','z',sharedFace,returnFace,openingNorth-.052,-1);
  wall('Nook west breakfast window wall','z',westFace,northFace,-10.23,1,windowHoles);

  const result=kit.finish();
  result.group.userData={...result.group.userData,...breakfastNookFinish,roomId:'kitchen',surfaces,panels,chairRails,skirting,apertures,
    doorwaysUnchanged:true,windowsUnchanged:true,sourcePhotos:['IMG_0358.jpeg','IMG_0348(1).jpeg'],
    finishEvidence:'Lower vertical wood panels, narrow wood cap and pale upper paint. Exact wood species, finish shade and cap height are photo-based estimates.'};
  let visible=true,cutaway=false;
  const apply=()=>{result.group.visible=visible&&!cutaway;};
  return{...result,
    setVisible(on){visible=Boolean(on);result.setVisible(visible);apply();},
    setCutaway(on){cutaway=Boolean(on);apply();},
    notes:['The breakfast nook has warm lower wood paneling, a narrow cap and pale painted upper walls. Finishes follow the existing walls without filling a door or window, add no colliders, and hide in cutaway views.']};
}
