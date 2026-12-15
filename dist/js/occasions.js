import {buildChristmas} from './christmas.js';
import {createBirthdaySeating} from './birthday-seating.js';
import {buildBirthday,createCrayonPad} from './birthday.js';
import {createSkyLighting,createGroundSnow} from './sky-lighting.js';

export function createOccasions({T,scene,site,house,plan,furnishings,backyard,sun,fill,document,canvas,params,visit,resetControls,invalidate}){
  const $=id=>document.querySelector('#'+id);
  const lighting=createSkyLighting(T,scene,sun,fill);
  const times=['day','sunset','night'],events=['everyday','christmas','birthday'];
  let year,time='day',occasion='everyday',visible=true,christmas,birthday,seating,elapsed=0;
  const pad=$('crayon-pad');
  const panel=$('scenes-panel'),toggle=$('scenes-toggle');
  const open=on=>{panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on));};
  const focus=()=>canvas.focus({preventScroll:true});
  toggle.onclick=()=>open(panel.hidden);
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!$('scenes').contains?.(e.target))open(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){open(false);focus();}});
  function selectTime(value){
    if(!times.includes(value))return;
    if(value!==time){time=value;lighting.apply(time);invalidate();}
    $('orion-hint').hidden=time!=='night';
    for(const id of times)$('scene-'+id).setAttribute('aria-pressed',String(time===id));
  }
  function refresh(){
    const available=year===1981||year===1987;
    const winter=available&&occasion==='christmas',party=available&&occasion==='birthday';
    if(winter&&!christmas){
      christmas=buildChristmas(T,site,plan,house);
      christmas.group.add(createGroundSnow(T,site));
      scene.add(christmas.group);
    }
    if(party&&!birthday){
      birthday=buildBirthday(T);
      seating=createBirthdaySeating(T,site,backyard,house.garage);
      birthday.group.add(seating.group);
      scene.add(birthday.group);
    }
    seating?.arrange(party&&visible?year:null);
    furnishings.setGreeting(available&&visible?occasion:'everyday');
    christmas?.show(winter&&visible);
    birthday?.show(party&&visible);
    if(party)birthday.setYear(year);
    if(pad.open&&!birthday?.group.visible)pad.close();
    for(const id of events)$('scene-'+id).setAttribute('aria-pressed',String(occasion===id));
    $('occasions').hidden=!available;
    $('scene-jumps').hidden=!visible||!winter;
    $('christmas-jumps').hidden=!winter;
    invalidate();
  }
  function selectOccasion(value){
    if(events.includes(value)){occasion=value;refresh();}
  }
  for(const id of times)$('scene-'+id).onclick=()=>{selectTime(id);focus();};
  for(const id of events)$('scene-'+id).onclick=()=>{selectOccasion(id);focus();};
  for(const id of ['christmas-tree','wreaths','train']){
    $('visit-'+id).onclick=()=>{if(visit(id)){open(false);focus();}};
  }
  let draw;
  // The paper is an ordinary walk-up interaction. Never change the camera
  // or the player's position when opening or closing the drawing pad.
  const crayons={
    id:'birthday-crayons',actionLabel:'Draw with crayons',range:1.85,
    get x(){return birthday.party.position.x;},
    get z(){return birthday.party.position.z;},
    get y(){return birthday.party.position.y+.596;},
    isAvailable:()=>Boolean(birthday?.group.visible&&!pad.open),
    activate(){
      if(!crayons.isAvailable())return;
      resetControls();open(false);
      draw??=createCrayonPad(document,birthday.paper,()=>{resetControls();invalidate();focus();});
      draw();
    }
  };
  const requested=params.get('occasion');
  if(events.includes(requested))occasion=requested;
  selectTime(params.get('time')||'day');
  const frustum=new T.Frustum(),projection=new T.Matrix4(),track=new T.Sphere();
  function update(dt,camera){
    if(!christmas?.group.visible)return;
    elapsed+=dt;
    if(elapsed<1/30)return;
    // Keep the playhead running, but avoid dirtying the scene for a train
    // behind the viewer or behind the walls of the rear rooms.
    const {layout,radius}=christmas.railway;
    const {x,y,z}=camera.position;
    if(house.roofGroup.visible&&(y>3.2||z<-7.2||z>7.5||x>4||x<-11))return;
    track.set(layout.position,radius+.32);
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!frustum.intersectsSphere(track))return;
    christmas.update(elapsed);
    elapsed=0;
  }
  return {setYear(value){year=value;refresh();},setVisible(value){visible=value;refresh();},
    interactives:[crayons],get drawing(){return pad.open;},
    selectTime,selectOccasion,update,get time(){return time;},get occasion(){return occasion;}};
}
