import {livingMaterials} from './living-dresser.js';
import {hallPrints} from './entrance-desk.js';
import {bathPicture} from './parents-bathroom.js';
import {shipPaintingArtwork} from './parents-bedroom.js';
import * as THREE from '../vendor/three.module.min.js';
import {site, calibration, surfaceHeight} from './site.js';
import {makeMaterials} from './materials.js';
import {buildHouse} from './house.js';
import {buildGrounds} from './grounds.js';
import {buildNeighborhood} from './neighborhood.js';
import {applyPropertyColor} from './property-color.js';
import {createEraControls} from './era-controls.js';
import {floorPlan,roomAt,roomArea} from './floorplan.js';
import {buildInterior} from './interior.js';
import {buildVehicles} from './vehicles.js';
import {buildFurnishings,findRoomWalkPoint,furnishingRoomSummaries} from './furnishings.js';
import {buildBackyardMemories} from './backyard-memories.js';
import {buildPhotoProps} from './photo-props.js';
import {utilityPosterArtwork} from './kitchen-utility.js';
import {createBedroomPhotoAssets,bedroomVideoArt} from './bedroom-photo-assets.js';
import {playDohArtwork} from './child-play-doh.js';
import {spellingBoardArtwork} from './magnetic-spelling-board.js';
import {createTVRoomPhotoAssets} from './tv-room-photo-assets.js';
import {createClosetToyAssets} from './closet-toy-assets.js';
import {createDisneyVHSAssets} from './disney-vhs-assets.js';
import {createFamilyDetailAssets} from './family-detail-photo-assets.js';
import {createTVPhotoSlideshow} from './tv-photo-slideshow.js';
import {tvPhotoSlides} from './tv-photo-catalog.js';
import {createDrivingController} from './driving.js';
import {createCycleRidingController} from './cycle-riding.js';
import {createTimeMachineRideable} from './time-machine-rideable.js';
import {createBackyardPlayController} from './backyard-play.js';
import {createTimeTravelController} from './time-travel.js';
import {createPerspectiveControls} from './perspective-controls.js';
import {createGameInput} from './game-input.js';
import {createOfficeComputerUI} from './office-game-ui.js';
import {createRecordCollectionUI} from './record-collection-ui.js';
import {recordAlbums} from './record-collection-data.js';
import {createCompass} from './compass.js';
import {walkView,walkingFov,getPerspectiveProfile,perspectiveRoles} from './walk-view.js';
import {earlyPoolCenter} from './early-pool.js';
import {circleCenters} from './birthday-seating.js';
import {createOccasions} from './occasions.js';
import {daylightSky,buildDaylightSky} from './sky.js';
import {createVHS,tapeRatio,tapeViewport} from './vhs.js';
import {createDetailBudget} from './detail-budget.js';
import {createWallCulling} from './visibility.js';
import {createFrameBudget} from './frame-budget.js';
import {createRenderStateTracker} from './render-state.js';

const uiElements=new Map();
const $=selector=>{let element=uiElements.get(selector);if(!element){element=document.querySelector(selector);if(element)uiElements.set(selector,element);}return element;};
const setText=(element,text)=>{if(element.textContent!==text)element.textContent=text;};
const compass=createCompass({element:$('#compass'),direction:$('#compass-direction'),bearing:$('#compass-bearing')});
const compassDirection=new THREE.Vector3();
const world=$('#world');
const finePointer=matchMedia('(pointer:fine)').matches;
const frameBudget=createFrameBudget();
let renderState=null,pendingShadow=true;
const renderWork={rendered:0,reused:0,shadowRefreshes:0,shadowReuses:0};
function invalidateScene(){renderState?.invalidate();pendingShadow=true;frameBudget.wake(performance.now());}
// Leave GPU selection to the OS. Retry without multisampling when a
// smaller graphics context is all the browser can allocate.
let renderer,contextError;
for(const antialias of [true,false]){
  try{renderer=new THREE.WebGLRenderer({antialias,alpha:false});break;}
  catch(error){contextError=error;}
}
if(!renderer){
  $('#loading').classList.add('done');$('#error').hidden=false;
  $('#error-message').textContent='This view needs hardware-accelerated WebGL. Try reopening it in Safari or Chrome with graphics acceleration enabled.';
  throw contextError;
}
let savedDetail;
try{savedDetail=localStorage.getItem('mcknight.detail.v1');}catch{}
const constrained=(globalThis.navigator?.deviceMemory??8)<=4;
const detail=createDetailBudget({desktop:finePointer,mode:savedDetail,constrained});
const vhs=createVHS({T:THREE,renderer,document,params:new URL(location.href).searchParams,
  onChange(){
    sizeBuffer();perspective.aspect=frame.width/frame.height;updatePerspectiveLens(true);resizePlan();
    renderState?.invalidate({shadows:false});frameBudget.wake(performance.now());
  }
});
let frame;
function bufferRatio(ratio){
  return vhs.enabled?tapeRatio(ratio,frame.width,frame.height,detail.mode,finePointer,detail.step):ratio;
}
function sizeBuffer(reset=true){
  frame=tapeViewport(innerWidth,innerHeight,vhs.enabled);
  const {width,height,left,top}=frame;
  const ratio=bufferRatio(reset?detail.size(width,height,devicePixelRatio):detail.ratio());
  // Fit the entire camera image in the screen. Leave menus and touch controls
  // at full viewport size, with tape graphics anchored to the picture.
  if(reset){
    document.body.dataset.vhs=String(vhs.enabled);
    for(const el of [world,$('#vhs-display')]){
      Object.assign(el.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px'});
    }
  }
  if(renderer.setDrawingBufferSize)renderer.setDrawingBufferSize(width,height,ratio);
  else{renderer.setSize(width,height);renderer.setPixelRatio(ratio);}
}
sizeBuffer();
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=detail.mode!=='light';
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
world.append(renderer.domElement);
renderer.domElement.tabIndex=0;
renderer.domElement.setAttribute('aria-label','3D view. In Walk, use Up or W to move, Left and Right to turn, and Space to interact. Tap then hold forward for double speed.');

const scene=new THREE.Scene();
// Update world transforms once before change detection and rendering. The
// scene root itself never moves; dynamic children retain their normal updates.
scene.matrixAutoUpdate=false;scene.updateMatrix();scene.matrixWorldAutoUpdate=false;
scene.background=new THREE.Color(daylightSky.horizon);
scene.fog=new THREE.Fog(daylightSky.horizon,135,340);
const perspective=new THREE.PerspectiveCamera(walkView.orbitFov,frame.width/frame.height,.08,500);
const ortho=new THREE.OrthographicCamera(-30,30,30,-30,.1,250);
let camera=perspective;
scene.add(new THREE.HemisphereLight(0xe3eff3,0x7a8055,1.8));
const sun=new THREE.DirectionalLight(0xffeed3,2.7);
sun.position.set(-18,29,19);sun.target.position.set(-1,0,-10);scene.add(sun,sun.target);
const shadowSize=constrained?1024:2048;
sun.castShadow=true;sun.shadow.mapSize.set(shadowSize,shadowSize);
Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:110});
sun.shadow.normalBias=.025;sun.shadow.bias=-.00012;sun.shadow.radius=3;
const fill=new THREE.DirectionalLight(0xd7e9f4,.48);fill.position.set(24,12,-14);scene.add(fill);

// Sky and environment are original gradients, keeping the walkthrough self-contained.
const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;
const skyCtx=skyCanvas.getContext('2d');const skyGrad=skyCtx.createLinearGradient(0,0,0,512);
skyGrad.addColorStop(0,'#'+daylightSky.zenith.toString(16));skyGrad.addColorStop(.50,'#'+daylightSky.horizon.toString(16));skyGrad.addColorStop(.53,'#a3ac7f');skyGrad.addColorStop(1,'#667c4f');skyCtx.fillStyle=skyGrad;skyCtx.fillRect(0,0,1024,512);
let environmentTarget;
function buildEnvironment(){
  const envTexture=new THREE.CanvasTexture(skyCanvas);
  envTexture.mapping=THREE.EquirectangularReflectionMapping;envTexture.colorSpace=THREE.SRGBColorSpace;
  const pmrem=new THREE.PMREMGenerator(renderer);
  environmentTarget?.dispose?.();
  environmentTarget=pmrem.fromEquirectangular(envTexture);
  scene.environment=environmentTarget.texture;
  pmrem.dispose();envTexture.dispose();
}
buildEnvironment();
scene.add(buildDaylightSky(THREE));

const mats=makeMaterials(THREE,renderer);
const house=buildHouse(THREE,site,mats);
const grounds=buildGrounds(THREE,site,mats);
const neighborhood=buildNeighborhood(THREE,site,mats);
const interior=buildInterior(THREE,site,floorPlan);
const visibility=createWallCulling(THREE,interior,house);
const vehicles=buildVehicles(THREE,site);
const bedroomPhotoAssets=createBedroomPhotoAssets(THREE, [utilityPosterArtwork,bathPicture,shipPaintingArtwork,playDohArtwork,spellingBoardArtwork,...bedroomVideoArt,...hallPrints,...livingMaterials]);
const tvRoomPhotoAssets=createTVRoomPhotoAssets(THREE);
const closetToyAssets=createClosetToyAssets(THREE);
const disneyVHSAssets=createDisneyVHSAssets(THREE);
const familyDetailAssets=createFamilyDetailAssets(THREE);
const tvSlideshow=createTVPhotoSlideshow(THREE,{slides:tvPhotoSlides});
const furnishings=buildFurnishings(THREE,site,floorPlan,{...bedroomPhotoAssets,...tvRoomPhotoAssets,...closetToyAssets,...disneyVHSAssets,...familyDetailAssets,tvSlideshow,onTVPowerChange:on=>tvSlideshow.setPlaying(on&&!document.hidden)});
const televisionPower=furnishings.interactives.find(target=>target.id==='family-tv-power');
const goldfishNames=furnishings.interactives.find(target=>target.id==='child-goldfish-names');
function refreshTVPlayback(){tvSlideshow.setPlaying(furnishings.getEra()!==2026&&televisionPower.getState().on&&!document.hidden);}
document.addEventListener('visibilitychange',refreshTVPlayback);
const backyard=buildBackyardMemories(THREE,site,()=>beginTimeTravel(),familyDetailAssets);
const photoProps=buildPhotoProps(THREE,site);
scene.add(grounds.group,neighborhood.group,house.group,interior.group,vehicles.group,furnishings.group,backyard.group,photoProps.group);
// Preserve the original live screen materials and keep our house fully colored.
// Grass, roads, the family vehicles and the yellow zip-wire grip carry explicit
// keepColor tags. The surrounding neighborhood still uses grayscale treatment.
const propertyColor=applyPropertyColor(THREE,scene,site.lot,{keepColorObjects:[house.group,interior.group,furnishings.group]});
// Keep the framed silver mirror surfaces without extra scene-camera renders.
const colliders=[...house.colliders,...grounds.colliders,...neighborhood.colliders,...interior.colliders,...vehicles.colliders,...furnishings.colliders,...backyard.colliders,...photoProps.colliders];
const requestedPerspective=new URL(location.href).searchParams.get('perspective');
const initialPerspective=perspectiveRoles.includes(requestedPerspective)?requestedPerspective:'parent';
let perspectiveControls;
const currentProfile=()=>getPerspectiveProfile(furnishings.getEra(),perspectiveControls?.getPerspective()??initialPerspective);
const driving=createDrivingController({THREE,site,vehicles,colliders,surfaceHeight,getProfile:currentProfile});
const timeMachine=backyard.timeMachine;
// A first visit to the interior earns the cart; later years cannot bypass this gate.
let enteredHouseOnce=false;
try{enteredHouseOnce=localStorage.getItem('mcknight.houseVisited.v1')==='1';}catch{}
timeMachine.setDiscovered(enteredHouseOnce);
const timeMachineRideable=createTimeMachineRideable(timeMachine);
const cycles=createCycleRidingController({THREE,site,photoProps,garage:house.garage,colliders,surfaceHeight,getProfile:currentProfile,ramps:neighborhood.ramps,extraRideables:[timeMachineRideable]});
const play=createBackyardPlayController({THREE,site,backyard,colliders,surfaceHeight,getProfile:currentProfile});
const timeTravel=createTimeTravelController({machine:timeMachine,getProfile:currentProfile,colliders,surfaceHeight,bounds:site.bounds,
  isSeated:()=>cycles.active?.cycle===timeMachineRideable,
  reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,onTravel:arriveInFuture,
  onFinish:arrived=>{
    resetControls();updateTimeTravelOverlay();updatePlayHUD();
    if(arrived)notifyPlayer('2026 unlocked. Choose a year to travel back.');
    else notifyPlayer('The trip could not finish. Please try the Time Machine again.');
  }});
const input=createGameInput();
const officeComputer=furnishings.interactives.find(target=>target.id==='office-computer-power');
const computerArcade=createOfficeComputerUI({document,computer:officeComputer,
  canOpen:()=>view==='walk'&&!driving.active&&!cycles.active&&!play.active&&!timeTravel.active&&!recordCollection.active&&
    furnishings.group.visible&&Math.hypot(walkPos.x-officeComputer.x,walkPos.z-officeComputer.z)<=officeComputer.range&&visibleInteraction(officeComputer),
  onOpen:()=>{resetControls();updatePlayHUD();},
  onClose:()=>{resetControls();renderer.domElement.focus({preventScroll:true});updatePlayHUD();}});
const recordPlayer=furnishings.interactives.find(target=>target.id==='family-record-collection');
const recordCollection=createRecordCollectionUI({document,albums:recordAlbums,
  canOpen:()=>view==='walk'&&!driving.active&&!cycles.active&&!play.active&&!timeTravel.active&&!computerArcade.active&&
    furnishings.group.visible&&recordPlayer.isAvailable()&&
    Math.hypot(walkPos.x-recordPlayer.x,walkPos.z-recordPlayer.z)<=recordPlayer.range&&visibleInteraction(recordPlayer),
  onOpen:()=>{resetControls();updatePlayHUD();},
  onClose:()=>{resetControls();renderer.domElement.focus({preventScroll:true});updatePlayHUD();}});
scene.add(new THREE.AmbientLight(0xfff1de,.20));
const selectedOutline=new THREE.Group();selectedOutline.name='Selected room';scene.add(selectedOutline);
const measureGroup=new THREE.Group();measureGroup.name='Dimensions';measureGroup.visible=false;scene.add(measureGroup);
const lineMat=new THREE.LineBasicMaterial({color:0xf5e4b8,transparent:true,opacity:.95,depthTest:false});
function label(text,x,z,width=5.2) {
  const c=document.createElement('canvas');c.width=640;c.height=100;const ctx=c.getContext('2d');
  ctx.fillStyle='rgba(27,52,42,.94)';ctx.beginPath();ctx.roundRect(3,3,634,94,18);ctx.fill();
  ctx.font='500 33px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f1e6ca';ctx.fillText(text,320,51);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,depthWrite:false}));sprite.position.set(x,.8,z);sprite.scale.set(width,width/6.4,1);sprite.renderOrder=20;measureGroup.add(sprite);
}
function dim(a,b,text,offset=[0,0],width=5.2) {
  const pa=new THREE.Vector3(a[0],.44,a[1]),pb=new THREE.Vector3(b[0],.44,b[1]);
  const delta=pb.clone().sub(pa).normalize();const perp=new THREE.Vector3(-delta.z,0,delta.x).multiplyScalar(.32);
  for(const pts of [[pa,pb],[pa.clone().sub(perp),pa.clone().add(perp)],[pb.clone().sub(perp),pb.clone().add(perp)]]){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),lineMat);l.renderOrder=19;measureGroup.add(l);}
  label(text,(a[0]+b[0])/2+offset[0],(a[1]+b[1])/2+offset[1],width);
}
dim([site.house.main.x0,1.3],[site.house.main.x1,1.3],'Roof span · 16.5 m / 54.3 ft',[0,1.1],7);
dim([site.lot.x0,-31.3],[site.lot.x1,-31.3],'Site width · 21.6 m / 71 ft',[0,-.9],7);
dim([10.5,site.lot.z0],[10.5,site.lot.z1],'Rear fence to walk · 39 m',[4.1,0],7.6);
dim([site.garage.x0,-20],[site.garage.x1,-20],'Garage · 7.5 × 7.1 m',[0,1],6);
dim([13.5,site.street.z0],[13.5,site.street.z1],'Street · 7.6 m',[3.9,0],5.6);
function updateMeasures(year){
  const oakHeight=grounds.group.userData.vegetation?.oak.height??(year===1981?.762:site.sapling.height);
  const values=[['Roof span','16.5 m · 54.3 ft'],['Garage roof','7.5 × 7.1 m'],['Sidewalk','1.1 m · 3.5 ft'],['Grass berm','2.3 m · 7.7 ft'],['Street width','7.6 m · 24.9 ft'],[year===2026?'Mature oak, estimated':'Young oak',`${oakHeight.toFixed(2)} m · ${(oakHeight/0.3048).toFixed(1)} ft`]];
  $('#measure-values').innerHTML=values.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
}

let view='walk',yaw=.40,pitch=.63,distance=55,target=new THREE.Vector3(-1,0,-8),panTarget=target.clone();
// Start aligned with the double doors on the public sidewalk.
const startX=site.house.frontDoorX,startZ=(site.sidewalk.z0+site.sidewalk.z1)/2;
// Detail links use a lower eye and a tighter field until the first step.
let detailView=null;
let walkYaw=0,walkPitch=0,walkPos=new THREE.Vector3(startX,surfaceHeight(startX,startZ)+currentProfile().eyeHeight,startZ);
let selectedRoom=null,showRoomNames=false,hasWalked=false;
const keys=input.keys;const touches=new Map();let drag=null,pinchDistance=0;
function orbitCamera(){const horizontal=distance*Math.cos(pitch);perspective.position.set(target.x+Math.sin(yaw)*horizontal,target.y+distance*Math.sin(pitch),target.z+Math.cos(yaw)*horizontal);perspective.lookAt(target);}
const isPlan=()=>view==='plan'||view==='rooms';
function resizePlan(){const aspect=frame.width/frame.height;const halfHeight=view==='rooms'?Math.max(10.8,9.4/aspect):Math.max(27,15/aspect);ortho.left=-halfHeight*aspect;ortho.right=halfHeight*aspect;ortho.top=halfHeight;ortho.bottom=-halfHeight;ortho.updateProjectionMatrix();}
function updatePerspectiveLens(force=false){
  let fov=view==='walk'&&!driving.active?walkingFov(perspective.aspect):walkView.orbitFov;
  if(view==='walk'&&!driving.active&&!cycles.active&&!play.active&&detailView?.fov){
    const halfAngle=detailView.fov*Math.PI/360;
    // Keep paired toys together even when a phone is turned upright.
    const fit=Math.min(1,perspective.aspect/(detailView.frameAspect||1));
    fov=360/Math.PI*Math.atan(Math.tan(halfAngle)/fit);
  }
  if(force||Math.abs(perspective.fov-fov)>1e-8){perspective.fov=fov;perspective.updateProjectionMatrix();}
}
function chooseView(next,spawn=null){
  invalidateScene();
  recordCollection.close();
  computerArcade.close();
  if(timeTravel.active){adoptPlayPose(timeTravel.cancel());updateTimeTravelOverlay();}
  resetControls();driving.pause();cycles.pause();play.pause();view=next;
  if(spawn){driving.release();cycles.release();play.release();detailView=null;}
  updatePerspectiveLens();
  document.body.dataset.mode=next==='walk'?(driving.active?'drive':'walk'):next;
  for(const btn of document.querySelectorAll('[data-view]')){const active=btn.dataset.view===next;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',active);}
  const cutaway=next==='rooms'||next==='cutaway';
  house.roofGroup.visible=!cutaway;house.ceilingGroup.visible=!cutaway;
  interior.setCutaway(cutaway);furnishings.setCutaway(cutaway);
  interior.labelsGroup.visible=cutaway&&showRoomNames;
  selectedOutline.visible=cutaway;
  $('#room-panel').hidden=!cutaway;$('#walk-location').hidden=next!=='walk';
  if(!selectedRoom)$('#room-description').textContent=next==='cutaway'?'Orbit to see the furnishings. Choose Rooms to enter a particular room.':'Tap a room to inspect its furnishings or walk inside.';
  $('#joystick').hidden=next!=='walk'||finePointer;$('#walk-reticle').hidden=next!=='walk';$('#play-controls').hidden=next!=='walk';$('#scale-bar').style.display=isPlan()?'block':'none';
  $('#hint').hidden=next==='walk';
  $('#hint-text').innerHTML=next==='walk'?'':next==='rooms'?'Tap a room <b>·</b> Drag to pan <b>·</b> Zoom to inspect':next==='plan'?'Drag to pan <b>·</b> Scroll to zoom':finePointer?'Drag to orbit <b>·</b> Scroll to zoom':'Drag to orbit <b>·</b> Pinch to zoom';
  if(isPlan()){
    camera=ortho;resizePlan();ortho.zoom=1;const cx=next==='rooms'?0:-1.5,cz=next==='rooms'?-8.65:-8;
    ortho.position.set(cx,70,cz);ortho.up.set(0,0,-1);ortho.lookAt(cx,0,cz);ortho.updateProjectionMatrix();
  } else {
    camera=perspective;perspective.up.set(0,1,0);
    if(next==='walk'){
      if(spawn||!hasWalked){detailView=null;const [x,z]=spawn||[startX,startZ];walkPos.set(x,surfaceHeight(x,z)+currentProfile().eyeHeight,z);walkYaw=0;walkPitch=0;}
      hasWalked=true;updatePlayHUD();
    }
    else if(next==='front'){target.set(0,1.85,-1.3);yaw=0;pitch=.015;distance=25.5;orbitCamera();}
    else if(next==='yard'){target.set(-.6,1.1,-16.5);yaw=Math.PI+.20;pitch=.18;distance=15;orbitCamera();}
    else if(next==='cutaway'){target.set(0,.7,-8.5);yaw=.36;pitch=.98;distance=29;orbitCamera();}
    else{target.set(-1,.2,-8);yaw=.40;pitch=.63;distance=55;orbitCamera();}
  }
  if(next==='walk'&&interior.closet.occupied(walkPos))interior.closet.setOpen(true);
  if(next==='walk'&&interior.bedroomCloset.occupied(walkPos))interior.bedroomCloset.setOpen(true);
  if(next==='walk')interior.closetDoors.ensureExit(walkPos);
  house.setDoorsOpen(cutaway||next==='walk',next==='walk'?walkPos:null);
  renderer.domElement.focus({preventScroll:true});
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>chooseView(b.dataset.view)));
function selectRoom(room){
  invalidateScene();
  selectedRoom=room;
  $('#living-details').hidden=room?.id!=='living'||!furnishings.group.visible;
  $('#hall-details').hidden=room?.id!=='entry'||!furnishings.group.visible;
  $('#child-details').hidden=!['child','child-closet'].includes(room?.id)||furnishings.getEra()!==1987||!furnishings.group.visible;
  $('#office-details').hidden=room?.id!=='office'||!furnishings.group.visible;
  while(selectedOutline.children.length){const o=selectedOutline.children[0];selectedOutline.remove(o);o.geometry.dispose();o.material.dispose();}
  if(room){
    const points=room.polygon.map(([x,z])=>new THREE.Vector3(x,floorPlan.wallTop+.015,z));points.push(points[0].clone());
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xb27a38,depthTest:false}));line.renderOrder=21;selectedOutline.add(line);
    $('#room-title').textContent=room.name;
    $('#room-description').textContent=`${furnishings.getRoomSummary?.(room.id)||furnishingRoomSummaries[room.id]||'Room layout from your drawing.'} About ${Math.round(roomArea(room)*10.7639)} sq ft.`;
    $('#enter-room').textContent='Enter this room';
  }else{
    $('#room-title').textContent='Coming inside';
    $('#room-description').textContent='Tap a room to inspect its furnishings or walk inside.';
    $('#enter-room').textContent='Walk inside';
  }
}
$('#enter-room').onclick=()=>{
  house.setDoorsOpen(true);
  if(selectedRoom?.id==='master-closet')interior.bedroomCloset.setOpen(true);
  if(selectedRoom?.id==='linen')interior.closet.setOpen(true);
  interior.closetDoors.setOpen(selectedRoom?.id,true);
  const viewId={...(furnishings.getEra()===1987?{child:'child-room','child-closet':'closet-games'}:{}),living:'living',dining:'dining',utility:'utility',master:'parents',ensuite:'parents-bath',office:'office'}[selectedRoom?.id];
  if(furnishings.getEra()!==2026&&viewId&&openInteriorView(viewId))return;
  const p=findRoomWalkPoint(selectedRoom,colliders,floorPlan.floorY)||[1.35,-2.5];
  if(!blocked(p[0],p[1]))chooseView('walk',p);
  else chooseView('walk',[1.35,-2.5]);
};
$('#show-furnishings').onchange=e=>{if(!e.target.checked){recordCollection.close();computerArcade.close();}furnishings.setVisible(e.target.checked);occasions.setVisible(e.target.checked);selectRoom(selectedRoom);updatePlayHUD();};
$('#show-room-names').onchange=e=>{showRoomNames=e.target.checked;interior.labelsGroup.visible=(view==='rooms'||view==='cutaway')&&showRoomNames;invalidateScene();};
selectRoom(null);
function showMeasures(visible){measureGroup.visible=visible;$('#measure-panel').hidden=!visible;$('#measure-toggle').setAttribute('aria-pressed',visible);invalidateScene();}
$('#measure-toggle').onclick=()=>showMeasures(!measureGroup.visible);$('#close-measures').onclick=()=>showMeasures(false);
function labelDetail(){
  const button=$('#quality-toggle'),label={auto:'Auto detail',light:'Lighter detail',high:'High detail'}[detail.mode];
  const next={auto:'Lighter detail',light:'High detail',high:'Auto detail'}[detail.mode];
  setText($('#quality-label'),label);
  button.title=label+'. Switch to '+next;
  button.setAttribute('aria-label',button.title);
}
labelDetail();
$('#quality-toggle').onclick=()=>{
  detail.cycle();
  try{localStorage.setItem('mcknight.detail.v1',detail.mode);}catch{}
  renderer.shadowMap.enabled=detail.mode!=='light';
  sizeBuffer();labelDetail();invalidateScene();
};
$('#fullscreen').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.();};

const canvas=renderer.domElement;
let contextLost=false;
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();contextLost=true;vhs.release();detail.reset();resetControls();
  frameBudget.step(performance.now(),{hidden:true});
});
canvas.addEventListener('webglcontextrestored',()=>{
  // Three rebuilds its internal caches. Recreate the generated reflection
  // texture and the sun pass even if the camera hasn't moved.
  renderer.shadowMap.enabled=detail.mode!=='light';
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  sizeBuffer();buildEnvironment();invalidateScene();contextLost=false;
});
let tapStart=null;
function pointerDown(e){
  if(computerArcade.active||recordCollection.active||occasions.drawing)return;
  if(e.target!==canvas)return;frameBudget.wake(performance.now());canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,button:e.button};
  tapStart={x:e.clientX,y:e.clientY,moved:false};
  if(touches.size===2){const p=[...touches.values()];pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}
}
function pointerMove(e){
  if(computerArcade.active||recordCollection.active||occasions.drawing)return;
  if(!touches.has(e.pointerId))return;frameBudget.wake(performance.now());touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(tapStart&&Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y)>6)tapStart.moved=true;
  if(touches.size===2){if(tapStart)tapStart.moved=true;const p=[...touches.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(pinchDistance>0){const f=pinchDistance/d;if(isPlan()){ortho.zoom=THREE.MathUtils.clamp(ortho.zoom/f,.45,6);ortho.updateProjectionMatrix();}else distance=THREE.MathUtils.clamp(distance*f,6,110);}pinchDistance=d;drag=null;return;}
  if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY,button:e.button};return;}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  if(view==='walk'){if(!driving.active&&!cycles.active&&!timeTravel.active){walkYaw-=dx*.004;walkPitch=THREE.MathUtils.clamp(walkPitch-dy*.003,-1.15,1.15);}}
  else if(isPlan()){const scale=(ortho.top-ortho.bottom)/(frame.height*ortho.zoom);ortho.position.x-=dx*scale;ortho.position.z-=dy*scale;}
  else if(drag.button===2||keys.has('ShiftLeft')){const s=distance*.0012;target.x-=dx*s*Math.cos(yaw);target.z+=dx*s*Math.sin(yaw);target.y=THREE.MathUtils.clamp(target.y+dy*s,-.1,7);}
  else{yaw-=dx*.005;pitch=THREE.MathUtils.clamp(pitch+dy*.004,.015,1.47);}
}
function pointerUp(e){
  if(e.type==='pointerup'&&view==='rooms'&&tapStart&&!tapStart.moved){
    const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-frame.left)/frame.width*2-1,1-(e.clientY-frame.top)/frame.height*2),camera);
    const p=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-floorPlan.floorY),p))selectRoom(roomAt(p.x,p.z)||null);
  }
  touches.delete(e.pointerId);drag=null;pinchDistance=0;tapStart=null;
}
canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();if(computerArcade.active||recordCollection.active||occasions.drawing)return;frameBudget.wake(performance.now());const f=Math.exp(e.deltaY*.001);if(isPlan()){ortho.zoom=THREE.MathUtils.clamp(ortho.zoom/f,.45,6);ortho.updateProjectionMatrix();}else if(view==='walk'){if(!driving.active&&!cycles.active&&!play.active&&!timeTravel.active)moveWalk(0,-Math.sign(e.deltaY)*.20*(currentProfile().isCrawling?.2:1));}else distance=THREE.MathUtils.clamp(distance*f,6,110);},{passive:false});
const gameKeys=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','KeyB']);
window.addEventListener('keydown',e=>{
  frameBudget.wake(performance.now());
  if(occasions.drawing)return;
  if(recordCollection.active){recordCollection.handleKeyDown(e);return;}
  if(computerArcade.active){computerArcade.handleKeyDown(e);return;}
  const focusedUI=e.target instanceof Element?e.target.closest('button,input,select,textarea,a,[contenteditable="true"]'):null;
  if(focusedUI)return;
  if(e.code==='KeyV'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
    if(!e.repeat)vhs.toggle();
    return;
  }
  if(view==='walk'&&gameKeys.has(e.code))e.preventDefault();
  // Held keys are sampled each frame. A repeated keydown must not revive
  // controls that were cleared when leaving a game or returning from blur.
  if(e.repeat)return;
  const fresh=input.setKey(e.code,true,performance.now());
  if(fresh&&!e.repeat&&e.code==='Space'&&view==='walk')interact();
  if(fresh&&e.code==='Escape'&&view==='walk')chooseView('aerial');
  if(fresh&&e.code==='KeyR')chooseView('front');
  if(fresh&&e.code==='KeyB'&&view==='walk')ringTricycleBell();
});
window.addEventListener('keyup',e=>{frameBudget.wake(performance.now());if(recordCollection.active)recordCollection.handleKeyUp(e);else if(computerArcade.active)computerArcade.handleKeyUp(e);else input.setKey(e.code,false,performance.now());});
window.addEventListener('blur',()=>{resetControls();driving.pause();cycles.pause();play.pause();computerArcade.pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){detail.reset();resetControls();driving.pause();cycles.pause();play.pause();computerArcade.pause();frameBudget.step(performance.now(),{hidden:true});}else invalidateScene();});
let joyId=null;
function resetControls(){
  input.clear();joyId=null;touches.clear();drag=null;pinchDistance=0;
  $('#joystick-knob').style.transform='';
  $('#interaction-message').hidden=true;
  goldfishVisitActive=false;
}
function setJoy(e){frameBudget.wake(performance.now());const r=$('#joystick').getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/36,y=(e.clientY-r.top-r.height/2)/36;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}input.setJoystick(x,y,performance.now());$('#joystick-knob').style.transform=`translate(${x*32}px,${y*32}px)`;}
$('#joystick').addEventListener('pointerdown',e=>{if(joyId!==null||recordCollection.active||computerArcade.active||occasions.drawing)return;joyId=e.pointerId;e.currentTarget.setPointerCapture(joyId);setJoy(e);e.preventDefault();});
$('#joystick').addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('#joystick').addEventListener(ev,e=>{if(e.pointerId!==joyId)return;joyId=null;input.setJoystick(0,0,performance.now());$('#joystick-knob').style.transform='';});
$('#interact').addEventListener('click',()=>{interact();if(!computerArcade.active&&!recordCollection.active&&!occasions.drawing)canvas.focus({preventScroll:true});});
$('#time-machine-travel').addEventListener('click',()=>{beginTimeTravel();canvas.focus({preventScroll:true});});
let bellAudio=null;
function ringTricycleBell(){
  if(cycles.active?.cycle.kind!=='tricycle'||view!=='walk'||computerArcade.active||recordCollection.active)return false;
  notifyPlayer('Ring ring!');
  if($('#sound-toggle')?.getAttribute('aria-pressed')==='false')return true;
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return true;
  try{
    bellAudio ||= new Audio();if(bellAudio.state==='suspended')bellAudio.resume().catch(()=>{});
    const now=bellAudio.currentTime;
    for(const [offset,freq,volume]of [[0,1380,.055],[0,2080,.024],[.13,1380,.045],[.13,2080,.019]]){
      const oscillator=bellAudio.createOscillator(),gain=bellAudio.createGain();oscillator.type='sine';oscillator.frequency.value=freq;
      gain.gain.setValueAtTime(volume,now+offset);gain.gain.exponentialRampToValueAtTime(.0001,now+offset+.24);
      oscillator.connect(gain);gain.connect(bellAudio.destination);oscillator.start(now+offset);oscillator.stop(now+offset+.25);
    }
  }catch{}
  return true;
}
$('#tricycle-bell').addEventListener('click',()=>{ringTricycleBell();canvas.focus({preventScroll:true});});

let messageUntil=0;
let goldfishVisitActive=false;
function notifyPlayer(message){$('#interaction-message').textContent=message;$('#interaction-message').hidden=false;messageUntil=performance.now()+3100;}
function updateGoldfishGreeting(now){
  const available=view==='walk'&&!document.hidden&&!driving.active&&!cycles.active&&!play.active&&!timeTravel.active&&!computerArcade.active&&!recordCollection.active&&
    furnishings.group.visible&&goldfishNames?.isAvailable()&&roomAt(walkPos.x,walkPos.z)?.id==='child';
  const distance=goldfishNames?Math.hypot(walkPos.x-goldfishNames.x,walkPos.z-goldfishNames.z):Infinity;
  if(!available||distance>1.85){goldfishVisitActive=false;return;}
  if(!goldfishVisitActive&&distance<=goldfishNames.range&&visibleInteraction(goldfishNames)){
    goldfishVisitActive=true;notifyPlayer(goldfishNames.approachMessage);messageUntil=now+5200;
  }
}
function playerPose(){return {x:walkPos.x,y:walkPos.y,z:walkPos.z,yaw:walkYaw,pitch:walkPitch};}
function placeWalker(point,profile=currentProfile()){
  walkPos.set(point.x,surfaceHeight(point.x,point.z)+profile.eyeHeight,point.z);
  if(Number.isFinite(point.yaw))walkYaw=point.yaw;
  walkPitch=0;detailView=null;
}
function adoptPlayPose(pose){
  if(!pose)return;
  walkPos.set(pose.x,pose.y,pose.z);
  if(Number.isFinite(pose.yaw))walkYaw=pose.yaw;
  if(Number.isFinite(pose.pitch))walkPitch=pose.pitch;
}
function updateTimeTravelOverlay(){
  const state=timeTravel.getState(),overlay=$('#time-travel-transition');
  overlay.hidden=!state.active;overlay.style.opacity=String(state.opacity);
}
function beginTimeTravel(){
  if(view!=='walk'||driving.active||cycles.active?.cycle!==timeMachineRideable||play.active||!timeTravel.begin(playerPose()))return false;
  cycles.pause();
  detailView=null;resetControls();updateTimeTravelOverlay();updatePlayHUD();return true;
}
function arriveInFuture(){
  if(!eraControls.visitFuture())return null;
  // The child steps out at the same driveway anchor and looks toward the
  // changed house and the oak, rather than being teleported to a different lot.
  const point={x:timeMachine.x,z:timeMachine.z,yaw:Math.atan2(timeMachine.x-site.house.frontDoorX,timeMachine.z+1.7)};
  placeWalker(point);
  const safe=clearWalkingPoint();
  if(safe)placeWalker(safe);else placeWalker({x:startX,z:startZ,yaw:0});
  return playerPose();
}
function leaveActivity(){
  if(recordCollection.active){recordCollection.close();return true;}
  if(computerArcade.active){computerArcade.close();return true;}
  const controller=driving.active?driving:cycles.active?cycles:play.active?play:null;
  if(!controller)return true;
  const point=controller.exit();
  if(!point){controller.pause();notifyPlayer('Move to a clear spot to get off first.');return false;}
  placeWalker(point);resetControls();return true;
}
// An interaction must be reachable in this room, not through a wall or window.
const interactionRay=new THREE.Ray(),interactionEnd=new THREE.Vector3(),interactionHit=new THREE.Vector3(),interactionBox=new THREE.Box3();
function visibleInteraction(target){
  interactionEnd.set(target.x,target.y??1.35,target.z);interactionRay.origin.copy(walkPos);
  interactionRay.direction.subVectors(interactionEnd,walkPos);const length=interactionRay.direction.length();
  if(length<=.08)return true;
  interactionRay.direction.multiplyScalar(1/length);const limitSquared=(length-.08)**2;
  for(const c of colliders){
    if(c.enabled===false||target.furnishingIds?.includes(c.furnishingId)||(target.doorId&&target.doorId===c.doorId)||target.visibleThroughSections?.includes(c.sectionId))continue;
    interactionBox.min.set(c.minX,c.minY??-10,c.minZ);interactionBox.max.set(c.maxX,c.maxY??15,c.maxZ);
    if(interactionRay.intersectBox(interactionBox,interactionHit)&&walkPos.distanceToSquared(interactionHit)<limitSquared)return false;
  }
  return true;
}
function interactionTarget(){
  if(view!=='walk'||timeTravel.active||computerArcade.active||recordCollection.active||occasions.drawing)return null;
  if(driving.active)return {kind:'exit',label:'Get out'};
  if(cycles.active){const target=cycles.interactionTarget(playerPose());return target?{kind:'cycle',target,label:target.label}:null;}
  if(play.active){const target=play.interactionTarget(playerPose());return target?{kind:'play',target,label:target.label}:null;}
  const car=driving.nearestVehicle(walkPos);
  if(car)return {kind:'car',car,label:`Drive ${car.placement.shortName||car.name}`};
  if(currentProfile().canRideCycles){const target=cycles.interactionTarget(playerPose());if(target)return {kind:'cycle',target,label:target.label};}
  if(currentProfile().canPlay){const target=play.interactionTarget(playerPose());if(target)return {kind:'play',target,label:target.label};}
  let nearest=null,distance=Infinity;
  const targets=[...(furnishings.group.visible?furnishings.interactives:[]),...interior.closet.interactives,...interior.bedroomCloset.interactives,...interior.closetDoors.interactives,...(backyard.group.visible?backyard.interactives:[]),...(house.garage?.interactives||[]),...(neighborhood.interactives||[]),...occasions.interactives];
  for(const target of targets){
    if(target.id==='driveway-travel')continue;
    if(target.isAvailable&&!target.isAvailable())continue;
    if(target.id==='glider-push'&&currentProfile().role!=='child')continue;
    const d=Math.hypot(target.x-walkPos.x,target.z-walkPos.z);
    if(d<distance&&d<=(target.range??1.8)&&visibleInteraction(target)){nearest=target;distance=d;}
  }
  return nearest?{kind:'object',target:nearest,label:nearest.id==='office-computer-power'?'Use computer':nearest.getPrompt?.()||nearest.actionLabel||nearest.name}:null;
}
function interact(){
  frameBudget.wake(performance.now());
  const choice=interactionTarget();if(!choice)return;
  if(choice.kind==='exit'){
    const point=driving.exit();
    if(!point){driving.stop();notifyPlayer('Move to a clear spot to get out.');return;}
    placeWalker(point);
    resetControls();
  }else if(choice.kind==='car'){
    if(driving.enter(choice.car,walkPos)){detailView=null;resetControls();notifyPlayer('Up to drive · Left / right to steer · Down to brake');}
  }else if(choice.kind==='cycle'||choice.kind==='play'){
    const controller=choice.kind==='cycle'?cycles:play,wasActive=Boolean(controller.active);
    const result=choice.target.activate(playerPose());
    if(result&&Number.isFinite(result.x)&&Number.isFinite(result.z))placeWalker(result);
    if(result!==false&&result!==null){
      detailView=null;resetControls();
      if(!wasActive&&controller.active)notifyPlayer(choice.kind==='cycle'
        ?cycles.active?.cycle===timeMachineRideable?'Up to drive · Left / right to steer · Use Travel to 2026 when ready'
          :cycles.active?.cycle.kind==='bicycle'?'Up to pedal · Tap twice and hold for 2×, three times for 3× · Space to get off'
          :'Up to pedal · Left / right to steer · Space to get off'
        :'Space or Interact to choose your next action');
      else if(typeof result==='string')notifyPlayer(result);
    }else if(wasActive&&controller.active)notifyPlayer('Move to a clear spot to get off.');
  }else{
    if(choice.target.id==='office-computer-power')computerArcade.open();
    else if(choice.target.id==='family-record-collection')recordCollection.open();
    else{const result=choice.target.activate(walkPos);if(typeof result==='string')notifyPlayer(result);}
  }
  updatePlayHUD();
}
function updatePlayHUD(){
  $('#tricycle-bell').hidden=view!=='walk'||cycles.active?.cycle.kind!=='tricycle'||computerArcade.active||recordCollection.active;
  $('#time-machine-travel').hidden=view!=='walk'||cycles.active?.cycle!==timeMachineRideable||timeTravel.active||computerArcade.active||recordCollection.active;
  if(view!=='walk')return;
  updatePerspectiveLens();
  const active=driving.active,cycle=cycles.active,playing=play.active,profile=currentProfile(),command=input.sample(),choice=interactionTarget();
  const mode=recordCollection.active?'records':computerArcade.active?'computer':timeTravel.active?'time-travel':active?'drive':cycle?'cycle':playing?'play':'walk';
  if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode;
  $('#interact').disabled=!choice;setText($('#interact-label'),choice?.label||'Interact');
  const onOurLot=walkPos.x>=site.lot.x0&&walkPos.x<=site.lot.x1&&walkPos.z>=site.lot.z0&&walkPos.z<=site.lot.z1;
  const onFrontWalk=walkPos.x>=site.lot.x0&&walkPos.x<=site.lot.x1&&walkPos.z>=site.sidewalk.z0&&walkPos.z<=site.sidewalk.z1;
  const onStreet=walkPos.z>=site.street.z0&&walkPos.z<=site.street.z1;
  setText($('#location-name'),timeTravel.active?'Time Machine':active?active.vehicle.name:cycle?cycle.cycle.name:playing?(playing.name||'Backyard play'):roomAt(walkPos.x,walkPos.z)?.name||(onFrontWalk?'Front sidewalk':onOurLot?'House and yard':onStreet?'McKnight Street':'The neighborhood'));
  setText($('#location-eyebrow'),`${profile.isCrawling&&!cycle&&!playing?'Baby crawling':profile.label+' view'} · ${eraControls.getYear()}`);
  $('#location-detail').hidden=!active&&!cycle;
  if(active||cycle){
    const gear=cycle?.cycle.kind==='bicycle'&&command.boost?` · ${command.boostMultiplier}×`:'';
    setText($('#location-detail'),`${Math.round(Math.abs((active||cycle).speed)*2.23694)} mph${gear}`);
  }
  $('#walk-location').classList.toggle('boosting',command.boost&&profile.boostMultiplier>1);
}
function blocked(x,z,profile=currentProfile()){
  const r=profile.radius,floor=surfaceHeight(x,z);
  if(x<site.bounds.x0||x>site.bounds.x1||z<site.bounds.z0||z>site.bounds.z1)return true;
  return colliders.some(c=>c.enabled!==false&&(c.maxY??Infinity)>floor+.06&&(c.minY??-Infinity)<floor+profile.bodyHeight&&x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r);
}
function moveWalk(strafe,forward){
  if(!forward&&!strafe)return;
  detailView=null;
  const dx=strafe*Math.cos(walkYaw)-forward*Math.sin(walkYaw),dz=-strafe*Math.sin(walkYaw)-forward*Math.cos(walkYaw);
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
  for(let i=0;i<steps;i++){
    if(!blocked(walkPos.x+dx/steps,walkPos.z))walkPos.x+=dx/steps;
    if(!blocked(walkPos.x,walkPos.z+dz/steps))walkPos.z+=dz/steps;
  }
}
window.addEventListener('resize',()=>{sizeBuffer();perspective.aspect=frame.width/frame.height;updatePerspectiveLens(true);resizePlan();invalidateScene();});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#error').hidden=false;$('#error-message').textContent='The browser paused its graphics context. Reload the view to continue.';});
let frames=0,nextHUDUpdate=0,loadingFinished=false;
function garageOpeningOccupied(zone){
  if(view==='walk'&&!driving.active&&walkPos.x>zone.minX-.22&&walkPos.x<zone.maxX+.22&&walkPos.z>zone.minZ-.22&&walkPos.z<zone.maxZ+.22)return true;
  return colliders.some(c=>(c.vehicleId||c.cycleId)&&c.enabled!==false&&c.maxX>zone.minX&&c.minX<zone.maxX&&c.maxZ>zone.minZ&&c.minZ<zone.maxZ);
}
function drawWorld(){visibility.render(renderer,scene,camera,view==='walk');}
function animate(now){
  requestAnimationFrame(animate);
  if(contextLost)return;
  const tick=frameBudget.step(now,{hidden:document.hidden,
    active:keys.size>0||joyId!==null||drag!==null||!!driving.active||!!cycles.active||!!play.active||timeTravel.active||computerArcade.active});
  if(!tick)return;
  const {dt}=tick;
  tvSlideshow.update(now);
  furnishings.update(dt);backyard.update(dt);
  house.garage?.controls.update(dt,{occupied:garageOpeningOccupied});
  if(view==='walk'){
    const command=input.sample();
    if(recordCollection.active||occasions.drawing){
      // Keep the walk camera still while browsing records or coloring.
    }else if(computerArcade.active){
      computerArcade.update(dt);
    }else if(timeTravel.active){
      adoptPlayPose(timeTravel.update(dt));updateTimeTravelOverlay();
      perspective.position.copy(walkPos);perspective.rotation.order='YXZ';perspective.rotation.set(walkPitch,walkYaw,0);
    }else if(driving.active){
      driving.update(dt,command);const pose=driving.cameraPose();perspective.position.copy(pose.position);perspective.lookAt(pose.target);
    }else if(cycles.active){
      cycles.update(dt,command);const pose=cycles.cameraPose();
      if(pose){walkPos.copy(pose.position);walkYaw=pose.yaw;walkPitch=pose.pitch;perspective.position.copy(pose.position);perspective.lookAt(pose.target);}
    }else if(play.active){
      const previousPhase=play.active.phase;
      adoptPlayPose(play.update(dt,{...command,yaw:walkYaw,pitch:walkPitch},playerPose()));
      if(previousPhase==='climbing'&&play.active?.phase==='fort')notifyPlayer('Walk to the slide or ladder, then use Space or Interact.');
      perspective.position.copy(walkPos);perspective.rotation.order='YXZ';perspective.rotation.set(walkPitch,walkYaw,0);
    }else{
      const profile=currentProfile();
      walkYaw-=command.steer*profile.turnSpeed*dt;const speed=profile.walkSpeed*(command.boost?profile.boostMultiplier:1);
      moveWalk(0,command.forward*dt*speed);
      const height=detailView?.height??profile.eyeHeight;
      const eyeY=surfaceHeight(walkPos.x,walkPos.z)+height;
      walkPos.y=Math.abs(eyeY-walkPos.y)<.00001?eyeY:THREE.MathUtils.lerp(walkPos.y,eyeY,Math.min(1,dt*12));
      perspective.position.copy(walkPos);perspective.rotation.order='YXZ';perspective.rotation.set(walkPitch,walkYaw,0);
    }
    if(!driving.active){
      if(!enteredHouseOnce&&!cycles.active&&!play.active&&roomAt(walkPos.x,walkPos.z)){
        enteredHouseOnce=true;try{localStorage.setItem('mcknight.houseVisited.v1','1');}catch{}
        timeMachine.setDiscovered(true);
        const appeared=timeMachine.colliders.filter(c=>c.enabled!==false);
        driving.clearNewObstacles(appeared);cycles.clearNewObstacles(appeared);
      }
      house.updateDoors(walkPos,dt);
      interior.closet.update(walkPos,dt);
      interior.bedroomCloset.update(walkPos,dt);
      interior.closetDoors.update(walkPos,dt);
    }
    if(now>=nextHUDUpdate){updateGoldfishGreeting(now);updatePlayHUD();nextHUDUpdate=now+120;}
  }else if(view!=='walk'&&!isPlan())orbitCamera();
  if(!$('#interaction-message').hidden&&now>messageUntil)$('#interaction-message').hidden=true;
  // A plan is north-up. Other views report the actual viewing direction,
  // avoiding opposite yaw conventions between walking and a car chase camera.
  if(isPlan())compass.update(0);
  else{camera.getWorldDirection(compassDirection);compass.update(Math.atan2(compassDirection.x,-compassDirection.z));}
  if(isPlan()){
    const width=`${5*frame.height/(ortho.top-ortho.bottom)*ortho.zoom}px`,bar=$('#scale-bar div');
    if(bar.style.width!==width)bar.style.width=width;
  }
  camera.updateMatrixWorld();occasions.update(dt,camera);scene.updateMatrixWorld();
  const changed=renderState.sample(camera);pendingShadow ||= changed.shadowsChanged;
  if(changed.visualChanged)frameBudget.keepActive(now);
  const updateShadow=renderer.shadowMap.enabled&&pendingShadow;
  if(changed.visualChanged||updateShadow||frames<3){
    renderer.shadowMap.needsUpdate=updateShadow;
    if(detail.sample(now,frames>3))sizeBuffer(false);
    vhs.draw(now,eraControls.getYear(),occasions.occasion,drawWorld);
    frames++;renderWork.rendered++;
    if(updateShadow){renderWork.shadowRefreshes++;pendingShadow=false;}
    else if(renderer.shadowMap.enabled)renderWork.shadowReuses++;
  }else{detail.reset();renderWork.reused++;}
  if(frames>=3&&!loadingFinished){loadingFinished=true;$('#loading').classList.add('done');setTimeout(()=>$('#loading').remove(),800);}
}
function clearWalkingPoint(profile=currentProfile(),requireWalkablePath=false){
  if(!blocked(walkPos.x,walkPos.z,profile))return {x:walkPos.x,z:walkPos.z,yaw:walkYaw};
  const currentRoom=roomAt(walkPos.x,walkPos.z),floor=surfaceHeight(walkPos.x,walkPos.z);
  for(let radius=.08;radius<=6;radius+=.08){
    const steps=Math.max(16,Math.ceil(radius*Math.PI*2/.12));
    for(let i=0;i<steps;i++){
      const angle=i/steps*Math.PI*2,x=walkPos.x+Math.cos(angle)*radius,z=walkPos.z+Math.sin(angle)*radius;
      if(currentRoom&&roomAt(x,z)?.id!==currentRoom.id)continue;
      if(Math.abs(surfaceHeight(x,z)-floor)>.36||blocked(x,z,profile))continue;
      if(requireWalkablePath){
        const count=Math.ceil(radius/.06);let clear=true;
        for(let j=1;j<=count;j++)if(blocked(walkPos.x+(x-walkPos.x)*j/count,walkPos.z+(z-walkPos.z)*j/count)){clear=false;break;}
        if(!clear)continue;
      }
      return {x,z,yaw:walkYaw};
    }
  }
  return null;
}
function clearWalkingPosition(){
  if(driving.active||cycles.active||play.active||timeTravel.active)return;
  if(!blocked(walkPos.x,walkPos.z)){
    walkPos.y=surfaceHeight(walkPos.x,walkPos.z)+(detailView?.height??currentProfile().eyeHeight);return;
  }
  const point=clearWalkingPoint();if(point)placeWalker(point);
}
function prepareYearChange(next){
  if(timeTravel.active&&!timeTravel.committing){notifyPlayer('The Time Machine is traveling.');return false;}
  recordCollection.close();computerArcade.close();
  resetControls();driving.pause();
  const carLeavesEra=driving.active&&(next===2026||!driving.active.vehicle.placement.eras?.includes(next));
  if((cycles.active||play.active||carLeavesEra)&&!leaveActivity())return false;
  return true;
}
function applyPerspectiveVisibility(role=perspectiveControls?.getPerspective()??initialPerspective){
  backyard.setPerspective(role);vehicles.setPerspective(role);neighborhood.setPerspective(role);
}
function applyYear(year,{announce=true}={}){
  invalidateScene();
  const disabled=new Set(colliders.filter(c=>c.enabled===false));
  resetControls();driving.pause();
  detailView=null;
  house.setEra(year);furnishings.setEra(year);photoProps.setEra(year);grounds.setEra(year);backyard.setEra(year);
  neighborhood.setEra(year);vehicles.setEra(year);propertyColor.setEra(year);refreshTVPlayback();occasions.setYear(year);
  applyPerspectiveVisibility();
  $('#room-drawing').setAttribute('href',year===2026?'./previews/interior-plan.svg':year===1981?'./previews/furnished-plan-1981.svg':'./previews/furnished-plan.svg');
  $('#show-furnishings').disabled=year===2026;
  // A newly visible crib or outdoor toy must not trap a visitor or parked car.
  driving.clearNewObstacles(colliders.filter(c=>disabled.has(c)&&c.enabled!==false));
  cycles.clearNewObstacles(colliders.filter(c=>disabled.has(c)&&c.enabled!==false));
  clearWalkingPosition();
  perspectiveControls?.refresh();
  updateMeasures(year);if(selectedRoom)selectRoom(selectedRoom);updatePlayHUD();
  if(announce){
    notifyPlayer(String(year));
    renderer.domElement.focus({preventScroll:true});
  }
}
const requestedYear=Number(new URL(location.href).searchParams.get('year'));
// Older saved links keep their early/later scene assignment at the URL boundary.
// A 2026 URL can be selected only after this browser has earned the unlock.
const legacyYearAliases={1982:1981,1986:1987};
const initialYear=legacyYearAliases[requestedYear]??requestedYear;
const eraControls=createEraControls({document,initialYear,beforeChange:prepareYearChange,onChange:year=>applyYear(year),onActivate:()=>renderer.domElement.focus({preventScroll:true})});
perspectiveControls=createPerspectiveControls({
  document,initialPerspective,getYear:()=>eraControls.getYear(),
  beforeChange:next=>{
    if(timeTravel.active){notifyPlayer('The Time Machine is traveling.');return false;}
    if(!leaveActivity())return false;
    const profile=getPerspectiveProfile(eraControls.getYear(),next),point=clearWalkingPoint(profile,true);
    if(!point){notifyPlayer('Move into an open space to change views.');return false;}
    placeWalker(point,profile);resetControls();return true;
  },
  onChange:role=>{applyPerspectiveVisibility(role);detailView=null;chooseView('walk');updatePlayHUD();},
  onActivate:(_role,{accepted=true}={})=>{
    if(!accepted){renderer.domElement.focus({preventScroll:true});return;}
    if(timeTravel.active)return;
    if(!driving.active&&!cycles.active&&!play.active)placeWalker({x:walkPos.x,z:walkPos.z,yaw:walkYaw});
    chooseView('walk');
  },
});
const occasions=createOccasions({
  T:THREE,scene,site,house,plan:floorPlan,furnishings,backyard,sun,fill,document,canvas:renderer.domElement,
  params:new URL(location.href).searchParams,visit:id=>leaveActivity()&&openInteriorView(id),
  resetControls,invalidate:invalidateScene
});
applyYear(eraControls.getYear(),{announce:false});
const initialView=new URL(location.href).searchParams.get('view');
const interiorViews={
  'battle-bones':[4.70,-4.084,4.70,-5.005,-0.0866,{height:0.671,fov:47,frameAspect:1.46}],
  'groceries':[-5.89,-9.069,-6.872,-10.012,-0.1581,{height:1.267,fov:32,frameAspect:1.46}],
  'refrigerator':[-5.862,-8.635,-4.617,-8.485,-0.1683,{height:1.041,fov:43,frameAspect:1.46}],
  'cookie-counter':[-5.236,-10.813,-4.494,-9.252,-0.3723,{height:1.409,fov:52,frameAspect:1.46}],
  'spring-horse':[6.841,-20.67,8.097,-22.35,-0.2218,{height:0.998,fov:45,frameAspect:1.46}],
  'laundry-products':[-6.14,-13.48,-7.42,-13.48,0.0655,{height:1.561,fov:46,frameAspect:1.46}],
  'stovetop':[-6.408,-8.098,-6.807,-7.272,-0.3062,{height:1.257,fov:24,frameAspect:1.46}],
  'toothpaste':[2.963,-12.292,2.23,-12.144,-0.5563,{height:1.28,fov:25,frameAspect:1.46}],
  'workbench-supplies':[-6.67,-25.72,-6.77,-27.44,-0.1253,{height:1.26,fov:42,frameAspect:1.46}],
  'national-geographic':[-1.994,-8.883,-2.08,-8.3,-0.8545,{height:1.195,fov:28,frameAspect:1.46}],
  'pampers':[3.615,-3.078,2.659,-3.438,-0.3336,{height:1.334,fov:29,frameAspect:1.46}],
  'toy-box':[6.051,-3.651,6.346,-4.45,-0.1823,{height:1.082,fov:38,frameAspect:1.46}],
  'arts-crafts':[4.899,-2.476,5.044,-3.045,-0.9447,{height:1.202,fov:46,frameAspect:1.46}],
  'kodak-film':[4.73,-7.404,4.25,-7.196,-0.3981,{height:1.005,fov:25,frameAspect:1.46}],
  'christmas-tree':[.1,-3.61,-2.5,-4.68,-.22,{height:1.385,fov:66,frameAspect:1.38}],
  train:[.06,-3.58,-1.54,-3.254,-.25,{height:.619,fov:44,frameAspect:1.46}],
  wreaths:[1.35,3.05,1.35,-.96,0,{height:1.65,fov:33,frameAspect:1.1}],
  'little-pool':[earlyPoolCenter.x+.23,earlyPoolCenter.z+1.92,earlyPoolCenter.x,earlyPoolCenter.z,-.356,{height:.93,fov:38,frameAspect:1.52}],
  highchair:[-6.46,-10.735,-5.71,-11.24,-.464,{height:1.155,fov:59,frameAspect:1.25}],
  'fort':[2.85,-25.65,6.00,-20.70,0,{height:1.55,fov:70,frameAspect:1.43}],
  'fort-sandbox':[5.49,-23.43,6.56,-21.16,-.16,{height:.60,fov:60,frameAspect:1.43}],
  'living-sofa':[-1.52,-3.87,-1.76,-6.18,-.135,{height:1.295,fov:55,frameAspect:1.42}],
  'tv-pair':[-1.75,-8.17,-1.825,-10.83,-.225,{height:1.305,fov:54,frameAspect:1.53}],
  'rocker':[3.96,-4.28,3.35,-2.12,-.065,{height:1.295,fov:62,frameAspect:.86}],
  'strawberries':[-2.12,-13.34,-3.16,-13.38,-.284,{height:1.31,fov:45,frameAspect:1.48}],
  'bat-ball':[-.45,-15.98,-1,-16.893,-.882,{height:1.375,fov:44,frameAspect:1.36}],
  'lansdowne':[30.80,19.30,34.25,21.50,.206,{height:1.50,fov:39,frameAspect:1.43}],
  'patio-corner':[-1.90,-15.20,-3.13,-13.55,-.20,{height:1.45,fov:68,frameAspect:1.43}],
  'bug-box':[.81,-12.50,.96,-11.64,-.21,{height:1.22,fov:47,frameAspect:1.43}],
  'garage':[-8.32,-23.80,-6.23,-26.60,-.02,{height:1.55,fov:77,frameAspect:1.43}],
  'garage-bench':[-6.50,-25.00,-6.29,-27.10,-.18,{height:1.40,fov:66,frameAspect:1.43}],
  'garage-rug':[-6.29,-25.30,-6.29,-26.53,-.88,{height:1.48,fov:62,frameAspect:1.43}],
  'garage-storage':[-7.85,-23.0,-10.114,-25.906,-.10,{height:1.55,fov:72,frameAspect:1.43}],
  'garage-ladder':[-8.60,-23.656,-11.074,-23.656,0,{height:1.524,fov:70,frameAspect:1.43}],
  'utility':[-5.78,-13.23,-7.29,-13.40,-.12,{height:1.50,fov:76,frameAspect:1.43}],
  'utility-sewing':[-5.45,-13.20,-4.16,-13.87,-.07,{height:1.46,fov:67,frameAspect:1.30}],
  'utility-heater':[-5.25,-13.56,-3.925,-13.07,-.05,{height:1.20,fov:58,frameAspect:1.20}],
  'kitchen-overview':[-5.27,-7.23,-6.90,-8.65,-.214,{height:1.585,fov:69,frameAspect:1.5}],
  'kitchen-peninsula':[-5.32,-7.92,-6.32,-9.96,-.12,{height:1.515,fov:59,frameAspect:1.5}],
  'breakfast-nook':[-4.92,-10.53,-6.45,-11.82,-.20,{height:1.53,fov:68,frameAspect:1.5}],
  'breakfast-buffet':[-5.20,-10.65,-6.98,-12.31,-.10,{height:1.52,fov:47,frameAspect:1.5}],
  'child-table':[-5.277,-10.68,-4.794,-12.27,-.335,{height:1.397,fov:69,frameAspect:1.47}],
  'dining':[-4.61,-2.50,floorPlan.frontRoomLayout.diningCenterX,-4.25,-.20,{height:1.45,fov:64,frameAspect:1.43}],
  'living':[-.35,-6.28,-1.67,-2.42,-.147,{height:1.45,fov:53,frameAspect:1.43}],
  'lincoln-desk':[-2.10,-4.60,-3.69,-6.08,-.19,{height:1.20,fov:56,frameAspect:1.43}],
  'decanter-table':[-4.50,-4.87,-4.40,-6.08,-.42,{height:1.13,fov:50,frameAspect:1.25}],
  'living-north':[-.10,-4.75,-1.76,-6.13,-.32,{height:1.22,fov:58,frameAspect:1.43}],
  'turntable':[-.82,-9.944,.18,-9.944,-.332,{height:1.20,fov:36,frameAspect:1.43}],
  'carving':[-0.757,-3.477,0.15,-2.702,-0.217,{height:1.409,fov:39,frameAspect:1.44}],
  'green-chair':[-0.393,-4.15,-0.607,-2.57,-0.379,{height:1.055,fov:50,frameAspect:1.15}],
  'silver':[-1.501,-3.23,-1.577,-2.252,-0.343,{height:1.229,fov:36,frameAspect:1.45}],
  'dresser':[-2.757,-4.535,-2.679,-2.215,-0.109,{height:1.193,fov:53,frameAspect:1.1}],
  'carriage':[-2.637,-2.89,-2.679,-2.319,-0.246,{height:1.157,fov:35,frameAspect:1.47}],
  'hatchling':[-3.777,-2.87,-3.716,-2.305,-0.207,{height:0.977,fov:23,frameAspect:1.34}],
  'round-cabinet':[-4.017,-3.56,-3.731,-2.28,-0.342,{height:0.957,fov:47,frameAspect:1.12}],
  'hall-desk':[0.125,-4.17,2.1,-4.17,-0.143,{height:1.179,fov:61}],
  'hall-keepsakes':[1.326,-4.114,2.025,-4.176,-0.255,{height:1.112,fov:36,frameAspect:1.49}],
  'centaur':[1.43,-4.16,2.047,-4.329,-0.028,{height:0.965,fov:42}],
  'crystal-bowl':[1.528,-3.935,2.05,-4.027,-0.454,{height:1.047,fov:29,frameAspect:1.41}],
  'birds-left':[1.507,-5.001,2.256,-5.001,-0.018,{height:1.544,fov:33,frameAspect:1.22}],
  'birds-right':[1.507,-3.339,2.256,-3.339,-0.018,{height:1.544,fov:33,frameAspect:1.22}],
  'child-room':[4.135,-3.54,7.4,-3.31,-0.12],
  'bulletin':[5.99,-2.799,7.735,-2.8,-0.078,{height:1.61,fov:37}],
  'child-desk':[5.94,-2.764,6.26,-4.54,.035,{height:1.407,fov:56,frameAspect:1.23}],
  'desk-painting':[6.20,-3.61,6.34,-4.77,.082,{height:1.625,fov:49,frameAspect:.79}],
  'pewter-bowl':[-6.31,-10.71,-6.43,-11.24,-.83,{height:1.365,fov:19,frameAspect:1.36}],
  'dolls':[6.28,-3.62,6.403,-4.5,-0.127,{height:1.114,fov:32}],
  'red-shelves':[4.135,-3.571,2.6,-3.057,-0.155,{height:1.2,fov:68}],
  'barn':[3.963,-3.252,2.65,-3.035,-0.086,{height:1.685,fov:48}],
  'alphie':[3.483,-3.522,2.653,-3.522,-.098,{height:1.275,fov:32,frameAspect:1.47}],
  'closet-games':[4.801,-3.975,4.815,-5.166,-0.177,{height:0.416,fov:29}],
  'smu':[4.61,-4.215,4.61,-5.003,-.08,{height:.785,fov:29}],
  'dinosaur':[3.426,-3.238,2.63,-2.532,-0.117,{height:1.704,fov:28}],
  'toy-plane':[3.478,-3.59,2.65,-3.466,-0.12,{height:0.275,fov:28}],
  'desk-toys':[4.075,-4.290,5.084,-4.149,-0.151,{height:0.409,fov:42,frameAspect:1.25}],

  'office-bowl':[6.35,-8.141,6.317,-8.535,-.178,{height:1.255,fov:42}],
  'office-desk':[6.058,-8.041,4.56,-6.288,-0.164],
  'att-badges':[4.91,-6.61,4.178,-6.302,-.16,{height:1.024,fov:42,frameAspect:1.52}],
  'office-computer':[4.885,-7.49,4.04,-6.715,-0.256,{height:1.225,fov:42}],
  'office-phone':[5.77,-6.63,5.328,-6.023,-0.52,{height:1.226,fov:36}],
  'office-hutch':[5.20,-7.474,4.923,-5.869,.024,{height:1.415,fov:52,frameAspect:1.03}],
  'office-photo':[5.285,-6.74,5.348,-5.89,.11,{height:1.831,fov:28,frameAspect:.80}],
  'roses':[-.54,-26.21,-.68,-29.02,-.237,{height:1.29,fov:43,frameAspect:1.55}],
  'garage-roses':[-1.74,-24.53,-3.805,-25.97,-.232,{height:1.24,fov:46,frameAspect:1.43}],
  'office-printer':[4.82,-7.685,3.99,-7.36,-0.362,{height:1.218,fov:30}],
  'office-incense':[5.244,-8.031,5.241,-8.547,-0.216,{height:0.956,fov:28}],
  'office':[6.2,-6.04,6.024,-8.58,-0.184],
  'parents-bath':[6.785,-10.442,6.514,-9.2,-.345],
  'bath-walls':[5.32,-10.53,7.23,-10.275,-.078,{height:1.39,fov:77,frameAspect:1.28}],
  'bath-counter':[6.986,-10.03,6.709,-9.194,-.59],
  'bath-picture':[7.21,-9.776,7.295,-9.227,-.747],
  'bath-stool':[6.987,-10.291,6.5,-9.507,-.269,{height:.601}],
  'bedroom-window':[4.299,-13.536,3.804,-15.794,-.065,{height:1.397,fov:59,frameAspect:1.43}],
  parents:[4.80,-12.717,5.68,-15.37,-.251],
  vanity:[5.86,-13.143,7.50,-13.82,-.208],
  needlepoint:[4.688,-14.042,4.292,-15.411,-.507],
  'lacquer-box':[6.879,-14.195,7.391,-14.16,-.799],
  flacons:[6.864,-13.831,7.4,-13.54,-.687],
  'tall-chest':[6.856,-14.597,5.746,-12.64,-.237],
};
function openInteriorView(id){
  if((id==='arts-crafts'||id==='toy-box')&&furnishings.getEra()===1987)id='battle-bones';
  if(['closet-games','smu','battle-bones'].includes(id))interior.closetDoors.setOpen('child-closet',true);
  const [x,z,cx,cz,pitch,detail]=interiorViews[id];
  if(blocked(x,z))return false;
  if(id==='refrigerator')furnishings.interactives.find(t=>t.id==='kitchen-fridge-door').setOpen(true);
  chooseView('walk',[x,z]);walkYaw=Math.atan2(x-cx,z-cz);walkPitch=pitch;
  if(detail&&furnishings.getEra()!==2026){detailView=detail;walkPos.y=surfaceHeight(x,z)+detail.height;updatePerspectiveLens();}
  return true;
}
for(const id of ["dining","living","lincoln-desk","decanter-table","living-north","carving","green-chair","silver","dresser","carriage","hatchling","round-cabinet","hall-desk","hall-keepsakes","centaur","crystal-bowl","birds-left","birds-right","child-room","bulletin","child-desk","dolls","red-shelves","barn","alphie","closet-games","smu","dinosaur","desk-toys","toy-plane"])$('#see-'+id).onclick=()=>openInteriorView(id);
for(const name of ['bowl','incense','desk','computer','printer','phone','hutch'])$('#see-'+name).onclick=()=>openInteriorView('office-'+name);
if(initialView==='wheelbarrow'&&eraControls.getYear()===1981){
  const [x,,z]=backyard.group.userData.wheelbarrowPlanter.center;
  interiorViews.wheelbarrow=[x-1.48,z-1.06,x,z,-.50,{height:1.53,fov:53,frameAspect:1.16}];
}
if(Object.hasOwn(interiorViews,initialView)){
  if(!openInteriorView(initialView))chooseView('walk');
}else if(initialView==='entry')chooseView('walk',[floorPlan.entrance.axis,house.group.userData.frontDoor.z-.28]);
else if(initialView==='front-brass'){
  chooseView('walk',[site.house.frontDoorX,house.group.userData.frontDoor.z+3.25]);walkYaw=0;walkPitch=-.04;
}else if(initialView==='hammock'){
  chooseView('walk',[-.56,-17.76]);walkYaw=Math.atan2(1.64,4.79);walkPitch=-.060;
}else if(initialView==='tv-east'){
  chooseView('walk',[-2.70,-9.17]);walkYaw=Math.atan2(-2.75,.375);walkPitch=-.34;
}else if(initialView==='tv-window'){
  chooseView('walk',[-1.48,-8.26]);walkYaw=Math.atan2(.69,2.65);walkPitch=-.275;
}else if(initialView==='window-shelf'){
  chooseView('walk',[-1.33,-10.23]);walkYaw=Math.atan2(1.788,3.15);walkPitch=-.17;
}else if(initialView==='tv-sofa'){
  chooseView('walk',[-1.90,-10.24]);walkYaw=Math.atan2(-.055,-2.85);walkPitch=-.27;
}else if(initialView==='tv-breakfast'){
  chooseView('walk',[-2.24,-9.209]);walkYaw=Math.atan2(3.57,1.081);walkPitch=-.15;
}else if(initialView==='courtyard'){
  chooseView('walk',[-.31,-16.45]);walkYaw=Math.PI-.12;walkPitch=-.035;
}else if(initialView==='closet'){
  interior.closetDoors.setOpen('child-closet',true);
  chooseView('walk',[4.53,-4.105]);walkYaw=-.065;walkPitch=-.168;
}else if(initialView==='portraits'){
  chooseView('walk',[3.55,-3.355]);walkYaw=Math.atan2(.9,-.215);walkPitch=-.61;
}else if(initialView==='glider'){
  chooseView('walk',[3.11,-20.56]);walkYaw=-Math.PI+.058;walkPitch=-.36;
}else if(initialView==='time-machine'){
  chooseView('walk',[-8.78,6.08]);walkYaw=Math.atan2(.48,1.53);walkPitch=-.60;
}else if(initialView==='kitchen'){
  chooseView('walk',[-5.25,-8.51]);walkYaw=Math.atan2(2.09,-.23);walkPitch=-.235;
}else if(initialView==='breakfast'){
  chooseView('walk',[-4.92,-10.53]);walkYaw=Math.atan2(1.86,.71);walkPitch=-.28;
}else if(initialView==='orion'){
  chooseView('walk',[1.19,-19.72]);walkYaw=Math.PI;walkPitch=.79;
  detailView={fov:45,frameAspect:.88};updatePerspectiveLens();
}else if((initialView==='party-circle'||initialView==='lawn-chair')&&occasions.occasion==='birthday'&&circleCenters[eraControls.getYear()]){
  const year=eraControls.getYear(),center=circleCenters[year];
  const [x,z]=year===1981?[1.76,-16.65]:[1.54,-18.48];
  chooseView('walk',[x,z]);walkYaw=Math.atan2(x-center.x,z-center.z);walkPitch=-.21;
}else if(initialView==='lawn-chair'){
  chooseView('walk',[1.20,-16.78]);walkYaw=Math.atan2(.50,-1.48);walkPitch=-.59;
}else if(initialView==='garage-side'){
  chooseView('walk',[-.60,site.garage.sideDoor.z]);walkYaw=Math.PI/2;walkPitch=-.075;
}else chooseView(['aerial','rooms','cutaway','front','yard','walk','plan'].includes(initialView)?initialView:'walk');
renderState=createRenderStateTracker({scene});
requestAnimationFrame(animate);

// Small read-only inspection surface for verifying the geometry and running view checks.
window.mcknight={occasions,site,calibration,floorPlan,scene,renderer,house,grounds,neighborhood,propertyColor,interior,vehicles,furnishings,backyard,photoProps,driving,cycles,play,timeTravel,tvSlideshow,computerArcade,recordCollection,
  get year(){return eraControls.getYear();},setYear:eraControls.setYear,
  get futureUnlocked(){return eraControls.getFutureUnlocked();},
  get perspective(){return perspectiveControls.getPerspective();},get profile(){return currentProfile();},setPerspective:role=>perspectiveControls.setPerspective(role),
  get camera(){return camera;},get view(){return view;},get player(){return {x:walkPos.x,z:walkPos.z,yaw:walkYaw};},get pose(){return playerPose();},chooseView,
  get statistics(){return{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries};},
  get performance(){return{...renderWork,...frameBudget.getState(),detail:detail.mode,pixelRatio:bufferRatio(detail.ratio()),vhs:vhs.enabled,visibility:{...visibility.stats}};}};
