import {masterSuiteLayout} from './floorplan.js';
import {craftShelf} from './closet-craft-shelf.js';
import {refrigeratorLayout} from './kitchen-refrigerator.js';
import {createFurnishingKit} from './furnishing-kit.js';
import {packageShapes} from './package-shapes.js';
import {tvRoomLayout} from './tv-room-layout.js';

const ivory=0xfbf6e7,red=0xbb2822,blue=0x204275,navy=0x101942,pi=Math.PI;
const shared=[1981,1987];
export function buildHouseholdProducts(T,site,plan,{householdTexture}={}){
  const kit=createFurnishingKit(T,plan,'Household brands');
  const {tin,color,box,cyl,body,cap,panel,top,wrap,carton,hose,label}=packageShapes(T,kit,householdTexture);
  // All dimensions are metres. The packages sit on existing furniture and
  // are batched with era-specific visibility. They add no solid obstacles.
  function surface(roomId,supportId,bottom){
    return (id,name,x,z,yaw,width,height,depth,eras=shared)=>kit.item({
      id:'package-'+id,name,roomId,supportId,x,z,yaw,width,height,depth,bottom,eras,
      category:'detail',symbol:'package',collide:false,supportTopAboveFloor:bottom,
      sourceCatalog:'docs/household-packaging.json',confirmedPlacement:false});
  }

  // Open shelf directly over the Maytags. Leave the upper household storage intact.
  const laundry=surface('utility','utility-laundry-upper',1.425+.035+.033/2);
  for(const year of shared){
    const late=year===1987;
    const p=laundry('tide-'+year,'Tide powder detergent',-7.487,-12.93,pi/2-.045,.236,.318,.099,[year]);
    carton(p,late?'tide87':'tide',.236,.318,.099,0xe85719,'tideBack');
  }
  {
    const p=laundry('clorox','Clorox bleach jug',-7.493,-13.177,pi/2+.065,.172,.301,.158);
    const white=color(0xf2f1e9,{roughness:.42});
    body(p,white,[[0,0],[.069,0],[.078,.009],[.079,.164],[.077,.188],[.07,.206],[.054,.224],[.043,.227],[0,.228]],.94);
    const neck=cyl(p,white,.054,.067,.232,-.022,0,.027);neck.rotation.z=.32;
    cyl(p,white,.026,.022,.264,-.034);
    hose(p,white,[[-.03,.253,0],[.001,.251,0],[.049,.221,0],[.065,.196,0],[.062,.173,0]],.011);
    cap(p,0x14619f,.026,.026,.288,-.034);
    cyl(p,0x2476a1,.0796,.116,.091).scale.z=.94;
    wrap(p,'clorox',.0796,.091,.109,1.18,.94);
  }
  // Distinct blue glass cleaner, ivory spray & wipe and amber pine cleaner.
  for(const kind of ['windex','formula']){
    const w=kind==='windex',plastic=w?color(0x27a7ca,{roughness:.2}):ivory;
    const p=laundry(kind,w?'Windex glass cleaner':'Formula 409 all purpose cleaner',
      w?-7.465:-7.494,w?-13.691:-13.864,pi/2+(w?-.12:.1),.136,.283,.082);
    body(p,plastic,[[0,0],[.043,0],[.056,.01],[.059,.024],[.059,.135],[.054,.153],[.034,.178],[.023,.204],[.022,.221],[0,.221]],.606);
    wrap(p,kind,.059,.081,.116,1.13,.606);
    cap(p,w?blue:red,.022,.023,.226);
    box(p,ivory,.09,.031,.037,-.007,.253,0);
    box(p,ivory,.063,.016,.036,-.019,.274,0);
    box(p,w?blue:red,.016,.025,.027,-.059,.259,0);
    box(p,w?blue:red,.012,.053,.013,-.038,.219,0).rotation.z=-.39;
    hose(p,ivory,[[.011,.269,0],[.04,.259,0],[.058,.244,0]],.01);
  }
  {
    const p=laundry('pine-sol','Pine-Sol cleaner',-7.493,-14.048,pi/2-.07,.095,.251,.095);
    const amber=color(0x883f08,{roughness:.18});
    body(p,amber,[[0,0],[.041,0],[.047,.006],[.047,.185],[.045,.197],[.036,.208],[.018,.218],[.018,.234],[0,.235]]);
    cap(p,0xe1b634,.02,.019,.241);
    cyl(p,0x114b2b,.0477,.123,.105);
    wrap(p,'pine',.0477,.105,.122);
  }

  const prep=surface('kitchen','kitchen-peninsula',.9);
  const fridge=refrigeratorLayout(plan);
  const inside=surface('kitchen','kitchen-fridge',fridge.shelf);
  // Follow the line from the previous placement to the center of the toaster.
  const move=new T.Vector2(-7.465+6.316,-10.195+9.935).setLength(18*.0254);
  const range=surface('kitchen','kitchen-range-landing',.9);
  for(const year of shared){
    const late=year===1987;
    const cereal=prep('cheerios-'+year,'General Mills Cheerios',-6.316+move.x,-9.935+move.y,.48,.202,.299,.072,[year]);
    carton(cereal,late?'cheerios87':'cheerios81',.202,.299,.072,0xf3c12d);
    const kraft=range('kraft-'+year,late?'Kraft spiral macaroni and cheese':'Kraft macaroni and cheese',-6.742,-7.235,pi-.32,.101,.188,.042,[year]);
    carton(kraft,late?'kraft87':'kraft81',.101,.188,.042,late?0x165792:0x14316a);
  }
  {
    const p=range('salt','Morton iodized salt',-6.865,-7.316,pi-.53,.091,.148,.091);
    cyl(p,navy,.044,.142,.073);
    wrap(p,'salt',.044,.073,.14,1.173);
    for(const y of [.002,.145])cyl(p,ivory,.045,.004,y);
    box(p,tin,.022,.002,.025,.001,.148,.019);
    box(p,0x696c6a,.017,.001,.003,.001,.149,.03);
  }
  {
    const p=inside('heinz','Heinz tomato ketchup in glass',fridge.x-.115,fridge.z+.012,fridge.yaw-.055,.076,.223,.076);
    const glass=color(0x861e10,{roughness:.2});
    body(p,glass,[[0,0],[.031,0],[.036,.005],[.038,.02],[.038,.087],[.037,.105],[.023,.15],[.018,.183],[.018,.213],[0,.213]]);
    wrap(p,'heinz',.038,.054,.076,1.06);
    wrap(p,'heinzNeck',.0187,.194,.022,1.3);
    cap(p,ivory,.020,.017,.214);
    cyl(p,red,.0189,.004,.205);
  }
  {
    const p=inside('frenchs','French’s prepared yellow mustard',fridge.x-.131,fridge.z-.124,fridge.yaw+.046,.079,.121,.079);
    const jar=color(0xe5aa0d,{roughness:.24});
    body(p,jar,[[0,0],[.034,0],[.039,.005],[.039,.085],[.038,.094],[.031,.103],[.03,.112],[0,.113]]);
    cyl(p,ivory,.0393,.052,.049);wrap(p,'french',.0393,.049,.052,1.4);
    cap(p,ivory,.0325,.012,.115);
  }

  const vanity=surface('hall-bath','hall-vanity',.825);
  const masterVanity=surface('ensuite','master-vanity',.836);
  for(const p of [
    vanity('crest','Crest mint toothpaste',2.226,-12.172,.08,.213,.041,.05),
    masterVanity('crest-master','Crest mint toothpaste',5.90,-10.512+masterSuiteLayout.bathVanityShiftZ-.128,pi+.09,.213,.041,.05)
  ]){
    // Squeezable tube resting on its cap and sealed crimp. Local X follows
    // the tube, with the lettering rolled up towards a standing viewer.
    const tube=new T.Group();p.add(tube);tube.rotation.y=pi;
    const g=new T.CylinderGeometry(.014,.021,.148,24,1,false);
    const barrel=kit.mesh(tube,'Toothpaste tube',g,color(ivory),.015,.021,0);barrel.rotation.z=-pi/2;
    const section=new T.CylinderGeometry(.0146,.0216,.148,25,1,true,-1.04,2.08);
    const uv=section.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),1-uv.getX(i));
    const face=label(tube,'crestTube',section,.015,.021,0);
    face.rotation.order='XZY';face.rotation.set(-1.32,0,-pi/2);
    cyl(tube,ivory,.021,.021,.021,-.069,0,.011).rotation.z=pi/2;
    cyl(tube,ivory,.013,.026,.021,-.092).rotation.z=pi/2;
    box(tube,ivory,.012,.005,.044,.094,.021,0);
  }

  const g=site.garage,margin=(g.wallInset??.25)+.18;
  const benchX=g.x1-margin-1.78,benchZ=g.z0+margin+.49;
  const bench=surface('garage','garage-workbench',g.wallY+.9225-plan.floorY);
  {
    const p=bench('wd40','WD-40 aerosol can',benchX+.17,benchZ+.12,-.14,.07,.196,.07);
    cyl(p,blue,.033,.153,.079);wrap(p,'wd',.033,.078,.147,1.28);
    for(const y of [.002,.153])cyl(p,tin,.0345,.004,y);
    cyl(p,tin,.033,.016,.163,0,0,.023);
    cyl(p,red,.028,.028,.182);
    cyl(p,red,.0295,.003,.17);
  }
  {
    const p=bench('pennzoil','Pennzoil 10W-40 quart',benchX+.337,benchZ+.028,-.19,.104,.146,.104);
    cyl(p,0xe8b824,.051,.14,.073);wrap(p,'oil',.051,.073,.14,1.32);
    for(const y of [.002,.143])cyl(p,tin,.052,.004,y);
    cyl(p,0x8f9083,.048,.001,.145);
  }
  {
    const p=bench('miracle-gro','Miracle-Gro plant food',benchX-1.214,benchZ-.034,.295,.127,.182,.079);
    carton(p,'grow',.127,.182,.079,0x246233);
  }

  const t=tvRoomLayout.snackTable;
  const family=surface('family','family-end-table',.51);
  const office=surface('office','office-desk-main',.75);
  for(const year of shared){
    const late=year===1987;
    const issue=family('geographic-'+year,'National Geographic, '+(late?'March 1987':'July 1981'),
      t.x+.064,t.z-.013,pi-.19,.176,.009,.255,[year]);
    box(issue,0xe7dcbf,.175,.008,.254,0,.0045,0);
    box(issue,0xf6be29,.005,.009,.255,-.086,.0045,0);
    for(const y of [.0004,.0089])box(issue,0xfac339,.176,.0008,.255,0,y,0);
    top(issue,late?'geo87':'geo81',.176,.255,.0096);
    const film=office('kodak-'+year,late?'Kodak Kodacolor VR 200':'Kodak Kodacolor II',4.293,-7.21,pi/2-.22,.064,.042,.041,[year]);
    carton(film,late?'film87':'film81',.064,.042,.041,0xf2aa08,late?'film87':'film81',late?'kodak':null);
    top(film,late?'kodak':'film81',.063,.040,.0434);
  }
  {
    const changing=surface('child','child-changing-top-cloth-1982',.864);
    const p=changing('pampers','Pampers Overnight, 1981',2.581,-3.423,pi/2-.055,.298,.259,.161,[1981]);
    carton(p,'pampers',.298,.259,.161,0x234e80);
    box(p,ivory,.008,.0008,.028,0,.26,.001);
  }
  {
    const dresser=surface('child','child-drawers',.82);
    const p=dresser('fisher-price-1981','Fisher-Price Play Family School Bus box',6.382,-4.475,-.155,.414,.178,.161,[1981]);
    carton(p,'fisher',.414,.178,.161,0xc13420,'fisherSide');
    top(p,'fisher',.41,.159,.1793);
  }
  const art=surface(craftShelf.roomId,craftShelf.id,craftShelf.topY);
  {
    const p=art('crayola','Crayola 24-count crayons',4.222,craftShelf.z,.045,.104,.113,.105,[1987]);
    box(p,0xf1c235,.09,.113,.026,0,.0565,-.02);
    panel(p,'crayola',.091,.113,0,.0565,-.0064);
    for(const [i,c] of [red,blue,0x44853e].entries()){
      const crayon=new T.Group();crayon.position.set(.005-i*.005,.0048,.012+i*.014);
      crayon.rotation.z=-pi/2;p.add(crayon);
      cyl(crayon,c,.0046,.081,0);
      cyl(crayon,c,.0046,.012,.0465,0,0,.0017);
      for(const y of [-.025,.023])cyl(crayon,0x392729,.0049,.003,y);
    }
  }
  {
    const p=art('elmers','Elmer’s school glue',4.351,craftShelf.z+.005,.095,.068,.139,.036,[1987]);
    const shape=new T.Shape();
    shape.moveTo(-.028,0);shape.lineTo(.028,0);shape.quadraticCurveTo(.031,0,.031,.009);
    shape.lineTo(.031,.074);shape.quadraticCurveTo(.031,.091,.012,.093);shape.lineTo(-.012,.093);
    shape.quadraticCurveTo(-.031,.091,-.031,.074);shape.lineTo(-.031,.009);shape.quadraticCurveTo(-.031,0,-.028,0);
    kit.mesh(p,'School glue bottle',new T.ExtrudeGeometry(shape,{depth:.029,bevelSize:.002,bevelThickness:.002,bevelSegments:3}),color(ivory),0,.002,-.0145);
    panel(p,'glue',.053,.063,0,.046,.017);cap(p,ivory,.014,.012,.101);
    cyl(p,0xe35413,.011,.032,.123,0,0,.003);
  }
  return kit.finish();
}
