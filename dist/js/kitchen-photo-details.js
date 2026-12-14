/* Fitted details inferred from IMG_0102, IMG_0109 and IMG_0187–0206.
 * Wall finishes follow the countertop year. Measurements in metres.
 * Cabinet fronts look down local +Z. No photograph is mapped onto the room.
 */
import {site} from './site.js';

export function kitchenDetails(T,kit,{B,C,M,group,pipe,chrome,dark,wood,glass,navyTiles,tileGrout,white,counter}){
  const iron=kit.material('Blackened iron cabinet hinges and pulls',0x241c19,{roughness:.43,metalness:.37});
  const copper=kit.material('Copper canister lid bands',0xaf6d3e,{roughness:.27,metalness:.53});
  const brown=kit.material('Amber switch plate',0xac7140,{roughness:.39});
  const pale=kit.material('White aerator and porcelain toggle',0xfff8e9,{roughness:.24});
  function paint(mat,w,h,draw){
    if(mat.map||typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    draw(ctx);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    mat.map=map;
  }
  // A broad arch of nested growth rings with fine lengthwise pores. Alternate
  // boards get different cuts, and the drawer grain runs across the cabinet.
  const boards=[0,1,2].map(i=>{
    const mat=kit.material('Honey oak flat cut '+i,0xd99b59,{wood:false,roughness:.43});
    paint(mat,256,384,c=>{
      c.fillStyle='#fff3df';c.fillRect(0,0,256,384);
      let seed=5713+i;
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
      const mid=[108,159,82][i];
      for(let k=0;k<54;k++){
        const dy=k*12+rand()*5,peak=52+85*i-dy;
        c.strokeStyle='rgba(108,49,12,'+(.05+rand()*.15)+')';c.lineWidth=.7+rand()*3.7;
        c.beginPath();
        for(let y=Math.max(0,peak);y<388;y+=2){
          const u=(y-peak)/380,span=Math.sqrt(u)*(.6+.4*u)*(46+dy*.092);
          const x=mid+8*Math.sin(.015*y+i)+Math.sin(y*.09+k)*1.1;
          c.lineTo(x-span,y);
        }
        for(let y=388;y>=Math.max(0,peak);y-=2){
          const u=(y-peak)/380;
          c.lineTo(mid+8*Math.sin(.015*y+i)+Math.sqrt(u)*(.6+.4*u)*(46+dy*.092)+Math.cos(y*.06+k),y);
        }
        c.stroke();
      }
      for(let j=0;j<2300;j++){
        const x=rand()*256,y=rand()*410-30;
        c.strokeStyle='rgba(88,46,16,'+(.025+rand()*.12)+')';c.lineWidth=.25+rand()*.95;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*1.7-.85,y+2+rand()*40);c.stroke();
      }
    });
    return mat;
  });
  let boardIndex=0;
  function doorFace(p,x,y,z,w,h,hinge=-1,high=false){
    const drawer=hinge===0;
    B(p,'Thin shadow behind oak front',w,h,.016,x,y,z-.004,wood);
    const face=B(p,drawer?'Oak drawer':'Vertical oak slab door',drawer?h-.007:w-.007,drawer?w-.007:h-.007,.019,x,y,z+.008,boards[boardIndex++%3]);
    if(drawer)face.rotation.z=Math.PI/2;
    else for(const offset of [-1,1]){
      const hx=x+hinge*w/2,hy=y+offset*(h/2-.076);
      for(const sign of [-1,1])B(p,'H hinge leaf',.012,.076,.006,hx+sign*.011,hy,z+.021,iron);
      C(p,'Exposed H hinge knuckle',.005,.005,.045,hx,hy,z+.024,iron,9);
    }
    const pull=group(p,'Black bow pull',drawer?x:x-hinge*(w/2-.052),drawer?y:y+(high?-1:1)*(h/2-.118),z+.018);
    if(drawer)pull.rotation.z=Math.PI/2;
    pipe(pull,'Curved iron grip',[[0,-.051,0],[0,-.040,.019],[0,0,.027],[0,.040,.019],[0,.051,0]],.0056,iron);
    for(const s of [-1,1]){
      B(pull,'Diamond end plate',.019,.019,.005,0,s*.058,.003,iron).rotation.z=Math.PI/4;
      B(pull,'Pointed iron finial',.004,.036,.005,0,s*.058,.003,iron);
    }
  }
  function taps(sink,y,z){
    const tip=y+.23;
    C(sink,'Chrome spout collar',.017,.019,.021,0,tip-.004,z+.23,chrome);
    C(sink,'White faucet aerator',.022,.026,.030,0,tip-.027,z+.23,pale);
    C(sink,'Recessed mesh outlet',.016,.016,.002,0,tip-.042,z+.23,dark);
    C(sink,'Auxiliary tap foot',.016,.021,.025,.244,y,z,chrome);
    pipe(sink,'Slender auxiliary tap',[[.244,y,z],[.244,y+.152,z],[.234,y+.190,z+.052],[.223,y+.17,z+.117],[.223,y+.146,z+.13]],.007,chrome);
    B(sink,'Little tap lever',.052,.007,.011,.26,y+.031,z,dark);
  }

  function microwave(p){
    const smoke=kit.material('Quasar smoked brown glass',0x251e1d,{roughness:.15,metalness:.18});
    const satin=kit.material('Quasar satin aluminum trim',0xd8d0c4,{roughness:.30,metalness:.58});
    const keys=kit.material('Quasar graphite keys',0x464444,{roughness:.45});
    const accent=kit.material('Quasar coral key',0xe68158,{roughness:.35});
    const face=kit.material('Quasar control legends',0xffffff,{roughness:.34});
    paint(face,256,624,c=>{
      c.fillStyle='#211917';c.fillRect(0,0,256,624);
      c.textAlign='center';c.fillStyle='#dfd6bf';c.font='italic bold 19px sans-serif';
      c.fillText('QUASAR',128,48);c.font='13px sans-serif';c.fillText('M I C R O W A V E',128,80);
      c.fillStyle='#969080';c.fillRect(8,107,240,3);c.fillRect(8,554,240,3);
      c.fillStyle='#444141';c.fillRect(14,120,228,56);
      c.fillStyle='#c4bda6';c.font='23px monospace';c.fillText('12:00',130,156);
    });
    const badge=kit.material('Quasar script on lower bezel',0xfdf8ed,{roughness:.4});
    paint(badge,384,64,c=>{
      c.fillStyle='#211917';c.fillRect(0,0,384,64);c.fillStyle='#f8eed6';
      c.font='italic bold 59px sans-serif';c.fillText('Quasar',9,51);
    });
    for(const s of [-1,1])for(const t of [-1,1])C(p,'Rubber foot',.02,.018,.018,s*.24,.009,t*.165,iron);
    B(p,'Quasar countertop microwave',.592,.337,.417,0,.184,-.008,iron);
    B(p,'Satin perimeter',.595,.343,.013,0,.184,.205,satin);
    B(p,'Dark oven door surround',.472,.326,.014,-.054,.184,.216,iron);
    B(p,'Smoked viewing pane',.441,.282,.004,-.054,.195,.224,smoke);
    M(p,'Quasar nameplate',new T.PlaneGeometry(.096,.016),badge,-.207,.026,.224);
    M(p,'Control panel',new T.PlaneGeometry(.102,.326),face,.237,.184,.216);
    for(const y of [.239,.209,.179,.074,.045])for(const x of [.205,.237,.269])
      B(p,'Rectangular touch key',.028,.021,.006,x,y,.22,keys);
    const numerals=kit.material('Quasar silver key numerals',0xffffff,{roughness:.48});
    paint(numerals,288,270,c=>{
      c.fillStyle='#45403c';c.fillRect(0,0,288,270);
      c.fillStyle='#e0d6c4';c.textAlign='center';c.font='32px sans-serif';
      for(let i=0;i<9;i++)c.fillText(String(i+1),48+(i%3)*96,55+Math.floor(i/3)*90);
    });
    if(numerals.map)for(let i=0;i<9;i++){
      const key=new T.PlaneGeometry(.026,.019),uv=key.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,(i%3+uv.getX(j))/3,(2-Math.floor(i/3)+uv.getY(j))/3);
      M(p,'Key legend',key,numerals,.205+i%3*.032,.239-Math.floor(i/3)*.030,.2233);
    }
    B(p,'Program pad',.064,.065,.005,.222,.127,.22,keys);
    B(p,'Tall coral key',.023,.065,.007,.272,.127,.221,accent);
    B(p,'Door release',.092,.014,.012,.237,.022,.223,satin);
    for(let i=0;i<12;i++)B(p,'Vented case',.003,.075,.008,.297,.244,-.157+.013*i,dark);
  }

  function pasta(p){
    const semolina=kit.material('Dried pasta golden straw',0xdeb768,{roughness:.8});
    const wheat=kit.material('Toasted wheat strands',0xb68b4b,{roughness:.8});
    const jarGlass=kit.material('Clear pasta canisters',0xd8e2de,{roughness:.12,transparent:true,opacity:.14,depthWrite:false});
    for(const [x,z,h,r] of [[.296,-.116,.285,.056],[.428,-.142,.317,.061],[.365,.008,.126,.052]]){
      const j=group(p,'Glass pantry jar',x,.900,z);
      const profile=[[0,.004],[r-.006,.004],[r,.012],[r,h-.045],[r-.007,h-.032],[r-.007,h-.016],[r-.003,h-.014]];
      M(j,'Clear glass with rolled shoulder',new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),26),jarGlass);
      C(j,'Thick glass foot',r,r-.004,.009,0,.0045,0,glass);
      C(j,'Dark lid',r,r-.002,.015,0,h-.012,0,iron);
      C(j,'Copper sealing band',r+.001,r+.001,.006,0,h-.008,0,copper);
      C(j,'Lid inset',r*.84,r,.005,0,h-.0025,0,dark);
      if(h>.2){
        C(j,'Spaghetti bundle',r*.60,r*.64,h-.084,0,h/2-.032,0,semolina);
        for(let i=0;i<39;i++){
          const a=i*2.39996,len=h-.057-.022*(.5+.5*Math.sin(i*43)),rr=r*(.69+.056*Math.sin(i*29));
          C(j,'Dry pasta strand',.003,.003,len,Math.cos(a)*rr,.011+len/2,Math.sin(a)*rr,i%4?wheat:semolina,6);
        }
      }else{
        C(j,'Short pasta in squat jar',.042,.046,.068,0,.044,0,semolina);
        for(let i=0;i<12;i++)C(j,'Short cut pasta',.006,.006,.025,.034*Math.sin(i*2.4),.078,.034*Math.cos(i*2.4),i%3?semolina:wheat,8).rotation.z=.23*i;
      }
    }
  }

  function wallDetails(westX){
    const trim=kit.material('Reed shade warm slats',0xae7d49,{roughness:.83});
    const cord=kit.material('Reed shade binding thread',0x624126,{roughness:.85});
    const west=kit.item({id:'kitchen-sink-wall',name:'Kitchen backsplash and sink blind',roomId:'kitchen',x:westX+.032,z:-8.73,width:3.82,depth:.064,height:2.18,yaw:Math.PI/2,collide:false,category:'wall-finish',symbol:'wall-trim',sourcePhoto:'IMG_0188.jpeg, IMG_0192.jpeg, IMG_0197.jpeg',notes:'Smooth white in 1981, blue tile in 1987. The opening below the shade stays clear.'});
    const south=kit.item({id:'kitchen-range-wall',name:'Cooktop backsplash and light switch',roomId:'kitchen',x:-6.78,z:-6.845,width:1.80,depth:.07,height:1.52,yaw:Math.PI,collide:false,category:'wall-finish',symbol:'wall-trim',sourcePhoto:'IMG_0187.jpeg, IMG_0190.jpeg'});
    // West-wall local +X points north. Stop the counter-height wall finish at
    // the breakfast opening's south jamb, derived from the real exterior hole.
    // This also leaves the original, higher sink-window cutout unchanged.
    const breakfastOpening=site.house.exteriorOpenings.westWindows.find(w=>w.location==='buffet');
    const breakfastJamb=west.position.z-(breakfastOpening.z+breakfastOpening.width/2);
    // Local Z=0 at the finished face, with the lowest row sitting on the counter.
    function splash(p,left,right,top){
      const low=.898,w=right-left,h=top-low,x=(right+left)/2,y=low+h/2;
      B(p,'White backsplash',w,h,.028,x,y,-.014,white).userData.eras=[1981];
      B(p,'Ivory backsplash joints',w,h,.024,x,y,-.016,tileGrout).userData.eras=[1987];
      for(let i=Math.floor(left*10);i<right*10-.001;i++)for(let j=0;j<h*10-.001;j++){
        const a=Math.max(left,i/10),b=Math.min(right,(i+1)/10),dy=Math.min(.10,h-j/10);
        if(b-a<.006||dy<.006)continue;
        B(p,'Blue square backsplash tile',b-a-.004,dy-.004,.005,(a+b)/2,low+j/10+dy/2,-.002,navyTiles[Math.abs(i+j*5)%3]).userData.eras=[1987];
      }
    }
    splash(west,-1.91,-.88,1.50);splash(west,-.88,-.02,1.04);splash(west,-.02,Math.min(1.65,breakfastJamb),1.50);
    splash(south,-.90,.90,1.52);
    // Bridge the shallow service gap between the counter backs and the wall.
    const returnEnd=Math.min(1.67,breakfastJamb);
    for(const [p,w,depth,x] of [[west,returnEnd+1.91,.033,(returnEnd-1.91)/2],[south,1.79,.024,0]]){
      counter(p,'Counter back return',w,.032,depth,x,.883,depth/2-.006);
    }
    for(const [wall,x] of [[south,.242],[west,Math.min(1.53,breakfastJamb-.060)]]){
      B(wall,'Amber single gang plate',.076,.122,.008,x,1.188,.006,brown);
      B(wall,'Toggle slot',.018,.034,.007,x,1.188,.012,iron);
      B(wall,'Porcelain light switch',.012,.011,.023,x,1.19,.024,pale).rotation.x=-.35;
      for(const s of [-1,1])C(wall,'Plate screw',.003,.003,.002,x,1.188+s*.043,.011,chrome,10).rotation.x=Math.PI/2;
    }
    // These hang independently of the shallow wall finish. Their compact
    // recorded envelope includes the pan rims, but creates no walk collider.
    const cookware=kit.item({id:'kitchen-hanging-cookware',name:'Hanging dark pans and metal ladle above the cooktop',roomId:'kitchen',x:-6.78,z:-6.845,width:1.80,depth:.16,height:.52,bottom:1.00,yaw:Math.PI,collide:false,category:'detail',symbol:'wall-trim',sourcePhoto:'IMG_0189.jpeg, IMG_0190.jpeg, IMG_0191.jpeg',notes:'Three dark pans and a long metal ladle hang against the blue backsplash below the wooden fascia. Exact pan sizes and unseen backs are estimated.'});
    const panMetal=kit.material('Dark seasoned kitchen pan metal',0x2e302b,{roughness:.56,metalness:.43});
    const panRim=kit.material('Worn dark pan rims',0x454840,{roughness:.43,metalness:.52});
    for(const [x,cy,r,tilt] of [[-.74,.215,.095,-.10],[-.43,.235,.108,.06],[-.10,.235,.096,-.08]]){
      const pan=group(cookware,'Hanging cooking pan',x,cy,.022);pan.rotation.z=tilt;
      const shape=[[0,0],[r*.79,0],[r*.94,.006],[r,.024],[r,.044],[r*.94,.047],[r*.89,.040],[r*.83,.018],[0,.018]];
      const body=new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),24);body.rotateX(Math.PI/2);
      M(pan,'Shallow dark pan bowl',body,panMetal);
      M(pan,'Subtle rolled pan rim',new T.TorusGeometry(r*.965,.0034,5,28),panRim,0,0,.044);
      B(pan,'Dark pan handle',.024,.172,.018,0,r+.074,.026,iron);
      C(pan,'Pan handle hanging eye',.014,.014,.008,0,r+.159,.026,iron,14).rotation.x=Math.PI/2;
      C(pan,'Pan handle eye recess',.006,.006,.009,0,r+.159,.031,panMetal,12).rotation.x=Math.PI/2;
      pipe(pan,'Small wall hook',[[0,r+.164,-.008],[0,r+.164,.037],[0,r+.146,.045]],.0032,chrome);
    }
    const ladle=group(cookware,'Long metal kitchen ladle',.115,.025,.031);
    pipe(ladle,'Ladle curved stem',[[0,.438,0],[.004,.424,.006],[.006,.301,.013],[0,.196,.019],[-.012,.150,.025]],.006,chrome);
    const ladleBowl=M(ladle,'Ladle rounded bowl',new T.SphereGeometry(.041,16,10),chrome,-.012,.111,.030);ladleBowl.scale.set(1,1.22,.52);
    pipe(ladle,'Ladle hanging hook',[[.002,.443,-.009],[.002,.448,.016],[.002,.428,.024]],.0032,chrome);
    for(let j=0;j<33;j++)B(west,'Bamboo window shade reed',.864,.011,.012,-.45,2.157-j*.012,.029,j%3?trim:wood);
    for(let i=0;i<6;i++)B(west,'Woven blind binding',.004,.391,.016,-.835+i*.154,1.963,.03,cord);
    C(west,'Rolled bamboo blind',.030,.030,.865,-.45,1.756,.033,trim).rotation.z=Math.PI/2;
    B(west,'Window sill',.898,.024,.064,-.45,1.03,.016,wood);
    const windowTrim=kit.item({id:'kitchen-breakfast-window',name:'Open louvered breakfast shutters and paneling',roomId:'kitchen',x:westX+.185,z:-10.98,width:2.12,depth:.37,height:2.17,yaw:Math.PI/2,collide:false,category:'wall-finish',symbol:'wall-trim',notes:'The northwest china buffet stands beside this window in the 1986 video. The opening and its trim shift south together to keep the display cabinet beside the glass.'});
    // The footprint extends farther south to include the open leaf.
    const nook=group(windowTrim,'Shutter jamb',.10,0,-.14);
    B(nook,'Breakfast window oak apron',1.88,.685,.028,0,.354,-.021,wood);
    B(nook,'Breakfast window wood sill',1.88,.043,.111,0,.69,.008,boards[0]);
    for(const s of [-1,1]){
      B(nook,'Window casing',.064,1.434,.045,s*.832,1.426,-.012,wood);
      const shutter=group(nook,'Open folding shutter',s*.847,1.434,.01);
      // The south leaf folds back beside the upper cabinets. The north
      // return is much shorter so its leaf opens into the room.
      shutter.rotation.y=s<0?.14:-Math.PI/2;
      for(const k of [-1,1]){
        B(shutter,'Louver stile',.034,1.39,.028,s*(.152+.136*k),0,0,boards[0]);
        B(shutter,'Louver rail',.244,.053,.028,s*.152,k*.666,0,wood);
      }
      for(let i=0;i<35;i++)B(shutter,'Angled oak louver',.238,.033,.009,s*.152,(i-17)*.036,0,boards[i%3]).rotation.x=.59;
    }
    return {west,south,cookware};
  }
  return {doorFace,taps,microwave,pasta,wallDetails};
}

// IMG_0558. A shallow turned bowl with a pierced, flat side handle.
// The lathed section and handle pattern use millimetres.
function addPewterBowl(T,kit,table){
  const bowl=new T.Group();
  bowl.name='Small 1981 pewter bowl';bowl.scale.setScalar(.001);
  // The woven cloth is 9 mm thick and starts 748 mm above the floor.
  bowl.position.set(.383,.757,0);table.add(bowl);
  const pewter=kit.material('Warm satin pewter',0xa99f95,{metalness:.73,roughness:.29,wood:false});
  const burnished=kit.material('Burnished pewter rim',0xd7d2c9,{metalness:.76,roughness:.22,wood:false});
  // Trace the underside, low foot, swelling shoulder and rolled lip,
  // then continue down the inside to the shallow circular well.
  const section=[[0,1.3],[34,1.3],[36,.9],[36.6,0],[39.5,0],[40.2,1.2],
    [43,1.9],[48,3.5],[52,5.4],[56,8.3],[59.6,12.1],[62.4,16.5],
    [64.4,21.2],[65.4,26],[65.5,31],[65.1,35.5],[64.3,39.3],
    [64.1,41.6],[64.9,44.6],[64.8,45.4],[64.1,45.9],[63.4,45.8],
    [62.8,45.1],[62.3,41],[62.5,38.8],[63.2,34.5],[63.5,30],
    [63.1,25.3],[61.8,20.5],[59.4,15.7],[56.5,12.1],[52.8,9.1],
    [48.8,6.8],[44.2,5.2],[39.5,4.3],[32,3.9],[0,3.9]];
  kit.mesh(bowl,'Hollow pewter breakfast bowl',new T.LatheGeometry(section.map(v=>new T.Vector2(...v)),64),pewter);
  for(const [r,y,wire] of [[64.15,40.1,.42],[62.78,37.5,.44],[38.9,4.36,.24]]){
    kit.mesh(bowl,'Fine turned pewter bead',new T.TorusGeometry(r,wire,6,64),burnished,0,y,0).rotation.x=Math.PI/2;
  }
  // The short inner arc seats against the shoulder. Mirror the scallops
  // and the paired pierced motifs about the handle's long axis.
  const handle=new T.Shape();
  handle.moveTo(54,-35);handle.quadraticCurveTo(73.3,0,54,35);
  const edge=[[58,38,63,37],[67,37,71,36],[74,41,78,38],[84,39,86,33],
    [94,33,98,26],[104,29,109,23],[111,23,112,20],[115,20,117,16],
    [121,16,123,12],[131,7,131,0]];
  for(const segment of edge)handle.quadraticCurveTo(...segment);
  for(let i=edge.length-1;i>=0;i--){
    const [x,y]=edge[i],[,,u,v]=edge[i-1]||[0,0,54,35];
    handle.quadraticCurveTo(x,-y,u,-v);
  }
  handle.closePath();
  function pierce(points,side=1){
    const path=new T.Path(points.map(([u,v])=>new T.Vector2(u,v*side)));
    path.closePath();handle.holes.push(path);
  }
  function oval(u,v,w,h){
    const path=new T.Path();path.absellipse(u,v,w,h,0,Math.PI*2,false);handle.holes.push(path);
  }
  pierce([[110,0],[114,3],[116,6],[119,4],[124,0],[119,-4],[116,-6],[114,-3]]);
  pierce([[67,0],[74,5],[79,0],[74,-5]]);
  for(const side of [-1,1]){
    oval(108,side*13,3.9,3.2);
    oval(65,side*27,5.4,4.8);
    pierce([[66,12],[71,8],[73,18],[67,20]],side);
    pierce([[75,28],[77,32],[86,28],[85,26]],side);
    const leaf=new T.Path();
    leaf.moveTo(88,side*8);
    leaf.bezierCurveTo(102,side*24,71,side*31,80,side*12);
    leaf.lineTo(84,side*12);leaf.lineTo(85,side*8);leaf.closePath();
    handle.holes.push(leaf);
    pierce([[93,20],[93,13],[97,10],[97,6],[101,4],[105,7],[101,10],[101,15],[97,16]],side);
  }
  const plate=new T.ExtrudeGeometry(handle,{depth:1.85,bevelEnabled:true,bevelSize:.30,bevelThickness:.28,bevelSegments:2,curveSegments:7});
  plate.rotateX(-Math.PI/2);plate.rotateY(Math.PI);
  kit.mesh(bowl,'Flat pierced pewter handle',plate,pewter,0,32,0);
}

// The breakfast nook has a separate table from the formal oval dining suite.
export function breakfastDetails(T,kit,p,board){
  const linen=kit.material('Cornflower blue woven placemats',0x558eb0,{roughness:.95});
  const seam=kit.material('Sky blue bound edges',0x87b6ce,{roughness:.93});
  const brass=kit.material('Breakfast tray rim and bud vase',0xc3944a,{roughness:.3,metalness:.61});
  const tray=kit.material('Dark turned breakfast tray',0x553421,{roughness:.46});
  const sprig=kit.material('Small green flower stems',0x536c3c);
  const petals=[0x5474aa,0x91addc,0x394f89].map((color,i)=>kit.material('Blue flowers '+i,color));
  const cream=kit.material('Cream condiment pot',0xf4ebd4);
  const amber=kit.material('Amber spice bottle',0x995128,{roughness:.22});
  const glass=kit.material('Pressed glass condiment jar',0xb8d8db,{transparent:true,opacity:.45,depthWrite:false,roughness:.18});
  for(const s of [-1,1]){
    for(const [w,d,x,z] of [[.402,.231,0,s*.27],[.224,.348,s*.369,0]]){
      board(p,'Bound cloth edge',w,d,.009,.746,seam,{x,z,radius:.046});
      board(p,'Blue placemat',w-.012,d-.012,.009,.748,linen,{x,z,radius:.042});
    }
  }
  addPewterBowl(T,kit,p);
  const C=(name,r,rb,h,x,y,z,m)=>kit.cylinder(p,name,r,rb,h,x,y,z,m,24);
  C('Breakfast tray',.143,.136,.016,0,.759,0,tray);
  const ring=kit.mesh(p,'Rolled brass tray edge',new T.TorusGeometry(.139,.005,8,48),brass,0,.77,0);
  ring.rotation.x=Math.PI/2;
  for(const [x,z,h,r,m] of [[-.078,-.022,.094,.034,cream],[-.047,.058,.067,.024,amber],[.032,.074,.061,.026,glass],[.078,.011,.075,.022,glass]]){
    C('Condiment jar',r,r,h,x,.767+h/2,z,m);
    C('Tapered shoulder',r*.63,r,.012,x,.773+h,z,m);
    C('Condiment cap',r*.74,r*.74,.013,x,.785+h,z,m===cream?cream:brass);
    C('Small cap button',.006,.008,.008,x,.795+h,z,brass);
  }
  const profile=[[.036,0],[.037,.008],[.025,.017],[.015,.045],[.013,.089],[.024,.103],[.024,.109],[.018,.109]];
  kit.mesh(p,'Brass bud vase',new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),28),brass,.012,.768,-.043);
  for(let i=0;i<11;i++){
    const a=i*2.4,r=.019+i*.0065,v=new T.Vector3(r*Math.sin(a),.095-i*.004,r*Math.cos(a));
    const stem=C('Flower stem',.0018,.0018,v.length(),.012+v.x*.5,.869+v.y*.5,-.043+v.z*.5,sprig);
    stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
    const bud=new T.Group();p.add(bud);bud.position.set(.012+v.x,.869+v.y,-.043+v.z);
    bud.quaternion.copy(stem.quaternion);
    for(let k=0;k<5;k++){
      const t=k*2*Math.PI/5;
      const petal=kit.mesh(bud,'Blue petal',new T.SphereGeometry(.008,7,4),petals[i%3],.009*Math.cos(t),0,.009*Math.sin(t));
      petal.scale.y=.54;
    }
    kit.mesh(bud,'Flower center',new T.SphereGeometry(.0048,7,4),cream,0,.002,0);
  }
}
