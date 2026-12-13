/* Reddish tan dining walls and a long white chair rail follow IMG_0071(2).
 * Finish skins follow the real room walls and preserve every door/window
 * opening. Jared places the protective rail about three feet above the floor.
 */
import {createFurnishingKit} from './furnishing-kit.js';

export const diningRoomFinish=Object.freeze({
  tan:0xc08065,
  white:0xf7f5ef,
  chairRailHeight:3*.3048,
  chairRailBandHeight:.064,
  skinThickness:.004,
});

export function buildDiningRoomShell(THREE,site,plan){
  const room=plan.rooms.find(r=>r.id==='dining');
  const divider=plan.walls.find(w=>w.id==='dining-return');
  const northWall=plan.walls.find(w=>w.id==='kitchen-dining');
  if(!room||!divider||!northWall)throw new Error('Dining room walls are required for their finish.');
  const xs=room.polygon.map(p=>p[0]),zs=room.polygon.map(p=>p[1]);
  const L=Math.min(...xs),R=Math.max(...xs),N=Math.min(...zs),S=Math.max(...zs);
  const cx=(L+R)/2,cz=(N+S)/2,H=plan.wallTop-plan.floorY,t=plan.wallThickness??.12;
  const kit=createFurnishingKit(THREE,plan,'Reddish tan dining room and white chair rail');
  const tan=kit.material('Dining room reddish tan wall paint',diningRoomFinish.tan,{wood:false,roughness:.95});
  const white=kit.material('Dining room white chair rail and skirting',diningRoomFinish.white,{wood:false,roughness:.68});
  const shell=kit.item({id:'dining-wall-finish',name:'Reddish tan dining room with white chair rail',roomId:'dining',
    x:cx,z:cz,width:R-L-.008,depth:S-N-.008,height:H,collide:false,category:'wall-finish',symbol:'wall',
    sourcePhoto:'IMG_0071(2).jpeg',notes:'The supplied photograph shows warm reddish tan walls and a long white chair-protection strip. The rail is centered three feet above the floor as Jared specifies. Existing door and window openings remain clear.'});
  const surfaces=[],panels=[],chairRails=[],skirting=[],apertures=[];
  const planeSkin=diningRoomFinish.skinThickness,paintOffset=.0025;

  // Subtract apertures in wall coordinates before making any material layer.
  // This also handles rails crossing a low window without bridging the glass.
  function pieces(a,b,holes,bottom,top){
    if(b-a<.001||top-bottom<.001)return[];
    const cuts=[a,b,...holes.flatMap(h=>[Math.max(a,Math.min(b,h.a)),Math.max(a,Math.min(b,h.b))])]
      .sort((x,y)=>x-y);
    const out=[];
    for(let i=0;i<cuts.length-1;i++){
      const lo=cuts[i],hi=cuts[i+1];if(hi-lo<.0001)continue;
      let spans=[[bottom,top]];
      for(const h of holes){
        if((lo+hi)/2<=h.a||(lo+hi)/2>=h.b)continue;
        spans=spans.flatMap(([low,high])=>h.top<=low||h.bottom>=high?[[low,high]]:
          [[low,Math.min(high,h.bottom)],[Math.max(low,h.top),high]].filter(([y0,y1])=>y1-y0>.0001));
      }
      for(const[bottom,top]of spans)out.push({a:lo,b:hi,bottom,top});
    }
    return out;
  }
  function segment(surface,name,p,offset,depth,material,records){
    const {axis,face,normal}=surface,fixed=face+normal*offset;
    const mesh=kit.box(shell,name,
      axis==='x'?p.b-p.a:depth,p.top-p.bottom,axis==='x'?depth:p.b-p.a,
      (axis==='x'?(p.a+p.b)/2:fixed)-cx,(p.bottom+p.top)/2,
      (axis==='x'?fixed:(p.a+p.b)/2)-cz,material);
    mesh.castShadow=false;
    records.push({wall:surface.id,axis,face:fixed,normal,depth,...p});
  }
  function wall(id,axis,face,a,b,normal,holes=[]){
    const surface={id,axis,face,a,b,normal};
    const relevant=holes.filter(h=>h.b>a&&h.a<b);
    const trimHoles=relevant.map(h=>({...h,a:h.a-.052,b:h.b+.052,
      bottom:h.kind==='door'?0:h.bottom-.018,top:h.top+.052}));
    surfaces.push({...surface,holes:relevant.map(h=>({...h}))});
    apertures.push(...relevant.map(h=>({wall:id,axis,face,...h})));
    for(const p of pieces(a,b,relevant,.006,H-.004))
      segment(surface,id+' tan wall face',p,paintOffset,planeSkin,tan,panels);

    // A flat central rail and shallow top/bottom beads give a familiar painted
    // wood profile. It ends outside doorway/window casing rather than covering it.
    const y=diningRoomFinish.chairRailHeight;
    for(const[name,bottom,top,offset,depth]of[
      ['white chair rail face',y-.024,y+.024,.016,.020],
      ['white chair rail upper bead',y+.020,y+.032,.019,.026],
      ['white chair rail lower bead',y-.032,y-.020,.017,.022],
    ])for(const p of pieces(a,b,trimHoles,bottom,top))
      segment(surface,id+' '+name,p,offset,depth,white,chairRails);

    // The overlay projects just beyond the existing neutral skirting.
    for(const p of pieces(a,b,trimHoles,.006,.106))
      segment(surface,id+' white skirting',p,.021,.014,white,skirting);
    for(const p of pieces(a,b,trimHoles,.098,.114))
      segment(surface,id+' white skirting cap',p,.022,.018,white,skirting);
  }

  const h=site.house,outerLeft=h.main.x0+h.wallInset,outerRight=h.main.x1-h.wallInset;
  const frontHoles=Object.entries(h.exteriorOpenings.frontWindows??{}).map(([id,w])=>{
    const center=outerLeft+(outerRight-outerLeft)*w.centerFraction;
    const width=w.width??(outerRight-outerLeft)*w.widthFraction;
    const bottom=h.wallY+w.sillAboveBase-plan.floorY;
    return{id:'front-'+id,kind:'window',a:center-width/2,b:center+width/2,bottom,top:bottom+w.height};
  });
  const westHoles=(h.exteriorOpenings.westWindows??[]).map((w,i)=>{
    const bottom=h.wallY+.035+w.sillAboveFloor-plan.floorY;
    return{id:'west-'+(w.location??i),kind:'window',a:w.z-w.width/2,b:w.z+w.width/2,bottom,top:bottom+w.height};
  });
  const northHoles=(northWall.openings??[]).map(o=>({id:o.id,kind:'door',
    a:northWall.a[0]+o.center-o.width/2,b:northWall.a[0]+o.center+o.width/2,bottom:0,top:o.height??2.04}));
  const northThickness=northWall.thickness??t,dividerThickness=divider.thickness??t;
  const northFace=northWall.a[1]+northThickness/2;
  const dividerFace=divider.a[0]-dividerThickness/2;
  // The exterior builder's existing inside finish reaches 9 mm past the
  // floor-plan boundary. Place the tan skins beyond it to prevent white overlap.
  const westFace=L+.009,southFace=S-.009;
  wall('Dining north kitchen wall','x',northFace,westFace,dividerFace,1,northHoles);
  wall('Dining west exterior wall','z',westFace,northFace,southFace,1,westHoles);
  wall('Dining south window wall','x',southFace,westFace,R-.004,-1,frontHoles);
  wall('Dining side of partial divider','z',dividerFace,
    Math.max(northFace,Math.min(divider.a[1],divider.b[1])),
    Math.min(S,Math.max(divider.a[1],divider.b[1])),-1);

  const result=kit.finish();
  result.group.userData={...result.group.userData,roomId:'dining',
    finishEvidence:'IMG_0071(2).jpeg and Jared’s correction: reddish tan walls, with the white protective chair rail about three feet above the floor.',
    ...diningRoomFinish,surfaces,panels,chairRails,skirting,apertures,
    livingFacePainted:false,doorwaysUnchanged:true,windowsUnchanged:true};
  let visible=true,cutaway=false;
  const apply=()=>{result.group.visible=visible&&!cutaway;};
  return{...result,
    setVisible(on){visible=Boolean(on);result.setVisible(visible);apply();},
    setCutaway(on){cutaway=Boolean(on);apply();},
    notes:[
      'The dining room follows IMG_0071(2): warm reddish tan walls and a long white chair rail centered 0.9144 m (three feet) above the floor. The rail continues across each uninterrupted back-wall span and stops at the doorway casing.',
      'Thin finish skins cover only dining-facing wall surfaces. The kitchen doorway and all existing exterior windows remain open, and the living side of the partial wall retains its existing finish.',
      'The finish is shared by 1981 and 1987, adds no walking obstacle, and hides in room-plan/cutaway views.'
    ]};
}
