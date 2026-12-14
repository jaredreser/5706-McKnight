/* A small, original Space Invaders interpretation for the remembered office CRT.
 * The engine owns no events, timers or animation frames. Its blue/white canvas
 * is shared by the real monitor texture and the accessible game overlay.
 */
export const SPACE_INVADERS_WIDTH=512;
export const SPACE_INVADERS_HEIGHT=384;
export const SPACE_INVADERS_COLORS=Object.freeze({background:'#102dcc',foreground:'#ffffff'});

const W=SPACE_INVADERS_WIDTH,H=SPACE_INVADERS_HEIGHT,STEP=1/120,MAX_FRAME_DT=.1;
const LEFT=16,RIGHT=W-16,PLAYER_Y=333,PLAYER_W=39,PLAYER_H=21;
const ALIEN_W=33,ALIEN_H=24,COLS=8,ROWS=5,PITCH_X=44,PITCH_Y=29;
const PLAYER_SPEED=205,SHOT_SPEED=290,FIRE_DELAY=.24;

// Individually drawn pixel silhouettes rather than a ROM or downloaded sprites.
const SPRITES=[
  [
    ['00001010000','00011111000','00110101100','01111111110','11011111011','10010101001','00100000100','01000000010'],
    ['00001010000','00011111000','00110101100','01111111110','11011111011','00110101100','01000000010','10000000001'],
  ],
  [
    ['00100000100','00010001000','00111111100','01101010110','11111111111','10111111101','10010001001','00011011000'],
    ['00100000100','00010001000','00111111100','01101010110','11111111111','00111111100','01010001010','10000000001'],
  ],
  [
    ['00011111000','00111111100','01100100110','11111111111','10111111101','10010101001','01100000110','10000000001'],
    ['00011111000','00111111100','01100100110','11111111111','00111111100','01010101010','10000000001','00110001100'],
  ],
];
const PLAYER_SPRITE=['0000001000000','0000011100000','0000011100000','0011111111100','0111111111110','1111111111111','1111111111111'];
const FONT={
  ' ':['000','000','000','000','000','000','000'],
  A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],
  C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],
  E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],
  G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],
  I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],
  K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],
  M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],
  O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],
  Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],
  S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],
  U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],
  W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],
  Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],
  '0':['01110','10001','10011','10101','11001','10001','01110'],'1':['00100','01100','00100','00100','00100','00100','01110'],
  '2':['01110','10001','00001','00010','00100','01000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],
  '4':['00010','00110','01010','10010','11111','00010','00010'],'5':['11111','10000','10000','11110','00001','00001','11110'],
  '6':['01110','10000','10000','11110','10001','10001','01110'],'7':['11111','00001','00010','00100','01000','01000','01000'],
  '8':['01110','10001','10001','01110','10001','10001','01110'],'9':['01110','10001','10001','01111','00001','00001','01110'],
  '-':['00000','00000','00000','11111','00000','00000','00000'],':':['0','1','1','0','1','1','0'],
};

export function createSpaceInvaders(THREE,{random=Math.random,canvas:providedCanvas=null,createCanvas=null}={}){
  let canvas=providedCanvas,context=null,texture=null;
  try{
    if(!canvas)canvas=createCanvas?createCanvas(W,H):(typeof document!=='undefined'?document.createElement('canvas'):null);
    if(canvas){canvas.width=W;canvas.height=H;context=canvas.getContext('2d');}
    if(context&&THREE?.CanvasTexture){
      texture=new THREE.CanvasTexture(canvas);
      texture.name='Office Space Invaders blue and white screen';
      texture.colorSpace=THREE.SRGBColorSpace;
      texture.minFilter=texture.magFilter=THREE.NearestFilter;
      texture.generateMipmaps=false;
    }
  }catch{context=null;texture=null;}

  let status='ready',score=0,lives=3,wave=1,elapsed=0,accumulator=0;
  let player={x:W/2,y:PLAYER_Y,width:PLAYER_W,height:PLAYER_H,invulnerable:0};
  let aliens=[],playerShots=[],enemyShots=[],effects=[];
  let formation={x:81,y:58,direction:1,steps:0,drops:0};
  let stepClock=0,enemyClock=1.25,fireClock=0,waveClearClock=0;
  let shotsFired=0,aliensDestroyed=0,enemyShotsFired=0;

  function nextRandom(){
    const value=Number(random());
    return Number.isFinite(value)?Math.max(0,Math.min(.999999999,value)):.5;
  }
  function newWave(){
    aliens=[];
    for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++)
      aliens.push({id:row*COLS+col,row,col,kind:row===0?0:row<3?1:2,alive:true});
    formation={x:81,y:58+Math.min(wave-1,5)*3,direction:1,steps:0,drops:0};
    stepClock=0;enemyClock=Math.max(.4,1.25-wave*.035);waveClearClock=0;
    playerShots=[];enemyShots=[];effects=[];fireClock=0;
  }
  function alienRect(alien){
    return{x:formation.x+alien.col*PITCH_X,y:formation.y+alien.row*PITCH_Y,width:ALIEN_W,height:ALIEN_H};
  }
  function intersects(a,b){
    return a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
  }
  function playerRect(){return{x:player.x-PLAYER_W/2,y:player.y,width:PLAYER_W,height:PLAYER_H};}
  function finishGame(){status='gameover';accumulator=0;playerShots=[];enemyShots=[];}
  function hitPlayer(){
    if(player.invulnerable>0)return;
    lives--;enemyShots=[];
    if(lives<=0){finishGame();return;}
    player.x=W/2;player.invulnerable=1.35;
  }
  function formationStep(){
    const living=aliens.filter(alien=>alien.alive);
    if(!living.length)return;
    const minCol=Math.min(...living.map(alien=>alien.col));
    const maxCol=Math.max(...living.map(alien=>alien.col));
    const proposed=formation.x+formation.direction*8;
    if(proposed+minCol*PITCH_X<LEFT||proposed+maxCol*PITCH_X+ALIEN_W>RIGHT){
      formation.y+=12;formation.direction*=-1;formation.drops++;
    }else formation.x=proposed;
    formation.steps++;
    if(living.some(alien=>alienRect(alien).y+ALIEN_H>=PLAYER_Y-2))finishGame();
  }
  function enemyFire(){
    const bottomByColumn=new Map();
    for(const alien of aliens)if(alien.alive)bottomByColumn.set(alien.col,alien);
    const candidates=[...bottomByColumn.values()];
    if(!candidates.length||enemyShots.length>=4)return;
    const chosen=candidates[Math.floor(nextRandom()*candidates.length)],rect=alienRect(chosen);
    enemyShots.push({x:rect.x+ALIEN_W/2-2,y:rect.y+ALIEN_H,width:4,height:11,speed:Math.min(180,96+wave*8)});
    enemyShotsFired++;
  }
  function step(dt,input){
    elapsed+=dt;
    fireClock=Math.max(0,fireClock-dt);
    player.invulnerable=Math.max(0,player.invulnerable-dt);
    player.x=Math.max(LEFT+PLAYER_W/2,Math.min(RIGHT-PLAYER_W/2,player.x+input.move*PLAYER_SPEED*dt));
    effects=effects.filter(effect=>(effect.life-=dt)>0);
    if(waveClearClock>0){
      waveClearClock-=dt;
      if(waveClearClock<=0){wave++;newWave();player.invulnerable=Math.max(player.invulnerable,.7);}
      return;
    }
    if(input.fire&&fireClock<=0&&playerShots.length<4){
      playerShots.push({x:player.x-1.5,y:player.y-9,width:3,height:9});
      fireClock=FIRE_DELAY;shotsFired++;
    }
    const aliveCount=aliens.reduce((total,alien)=>total+Number(alien.alive),0);
    stepClock+=dt;
    const stepDelay=Math.max(.065,(.14+.37*aliveCount/(COLS*ROWS))/(1+(wave-1)*.12));
    if(stepClock>=stepDelay){stepClock-=stepDelay;formationStep();}
    if(status!=='playing')return;
    enemyClock-=dt;
    if(enemyClock<=0){enemyFire();enemyClock=Math.max(.34,1.1-wave*.055)+nextRandom()*.45;}

    for(const shot of playerShots){
      shot.y-=SHOT_SPEED*dt;
      for(const alien of aliens){
        if(!alien.alive||!intersects(shot,alienRect(alien)))continue;
        const rect=alienRect(alien);alien.alive=false;shot.hit=true;
        score+=alien.row===0?30:alien.row<3?20:10;aliensDestroyed++;
        effects.push({x:rect.x+ALIEN_W/2,y:rect.y+ALIEN_H/2,life:.16});
        break;
      }
    }
    playerShots=playerShots.filter(shot=>!shot.hit&&shot.y+shot.height>=38);
    for(const shot of enemyShots){
      shot.y+=shot.speed*dt;
      if(player.invulnerable<=0&&intersects(shot,playerRect())){hitPlayer();break;}
    }
    enemyShots=enemyShots.filter(shot=>shot.y<H-20);
    if(status==='playing'&&aliens.every(alien=>!alien.alive)){
      waveClearClock=1.25;playerShots=[];enemyShots=[];
    }
  }

  function sprite(rows,x,y,scale=1){
    x=Math.round(x);y=Math.round(y);
    for(let row=0;row<rows.length;row++)for(let col=0;col<rows[row].length;col++)
      if(rows[row][col]==='1')context.fillRect(x+col*scale,y+row*scale,scale,scale);
  }
  function textWidth(value,scale){
    return [...value].reduce((width,ch)=>width+((FONT[ch]||FONT[' '])[0].length+1)*scale,0)-scale;
  }
  function text(value,x,y,scale=1,center=false){
    value=String(value).toUpperCase();
    if(center)x-=textWidth(value,scale)/2;
    for(const ch of value){const glyph=FONT[ch]||FONT[' '];sprite(glyph,x,y,scale);x+=(glyph[0].length+1)*scale;}
  }
  function panel(title,subtitles){
    context.fillStyle=SPACE_INVADERS_COLORS.background;
    context.fillRect(41,127,W-82,128);
    context.fillStyle=SPACE_INVADERS_COLORS.foreground;
    context.fillRect(41,127,W-82,2);context.fillRect(41,253,W-82,2);
    context.fillRect(41,127,2,128);context.fillRect(W-43,127,2,128);
    text(title,W/2,149,2,true);
    subtitles.forEach((line,i)=>text(line,W/2,185+i*19,1,true));
  }
  function draw(){
    if(!context)return false;
    context.imageSmoothingEnabled=false;
    context.globalAlpha=1;
    context.fillStyle=SPACE_INVADERS_COLORS.background;context.fillRect(0,0,W,H);
    context.fillStyle=SPACE_INVADERS_COLORS.foreground;
    text('SCORE '+String(score).padStart(5,'0'),16,13,2);
    text('WAVE '+wave,260,13,2);
    text('LIVES '+lives,394,13,2);
    context.fillRect(16,35,W-32,1);context.fillRect(16,H-23,W-32,2);
    const frame=Math.floor(elapsed/.42)%2;
    for(const alien of aliens)if(alien.alive){const rect=alienRect(alien);sprite(SPRITES[alien.kind][frame],rect.x,rect.y,3);}
    if(lives>0){
      sprite(PLAYER_SPRITE,player.x-PLAYER_W/2,player.y,3);
      if(player.invulnerable>0){
        context.fillRect(Math.round(player.x-25),player.y-4,2,29);
        context.fillRect(Math.round(player.x+23),player.y-4,2,29);
      }
    }
    for(const shot of playerShots)context.fillRect(Math.round(shot.x),Math.round(shot.y),shot.width,shot.height);
    for(const shot of enemyShots){
      const x=Math.round(shot.x),y=Math.round(shot.y);
      context.fillRect(x,y,2,4);context.fillRect(x+2,y+4,2,4);context.fillRect(x,y+8,2,3);
    }
    for(const effect of effects){
      const x=Math.round(effect.x),y=Math.round(effect.y);
      for(const sign of [-1,1])for(let i=4;i<=10;i+=3){context.fillRect(x+i*sign,y+i,2,2);context.fillRect(x+i*sign,y-i,2,2);}
    }
    text('LEFT RIGHT - MOVE    SPACE - FIRE',W/2,H-13,1,true);
    if(status==='ready')panel('SPACE INVADERS',['LEFT AND RIGHT TO MOVE','SPACE TO FIRE','PRESS START TO PLAY']);
    else if(status==='paused')panel('PAUSED',['YOUR GAME IS SAVED','PRESS RESUME TO CONTINUE']);
    else if(status==='gameover')panel('GAME OVER',['SCORE '+score,'PRESS RESTART TO PLAY AGAIN']);
    else if(waveClearClock>0)panel('WAVE CLEAR',['NEXT WAVE '+(wave+1)]);
    if(texture)texture.needsUpdate=true;
    return true;
  }
  function restart(){
    status='playing';score=0;lives=3;wave=1;elapsed=0;accumulator=0;
    player={x:W/2,y:PLAYER_Y,width:PLAYER_W,height:PLAYER_H,invulnerable:0};
    shotsFired=0;aliensDestroyed=0;enemyShotsFired=0;newWave();draw();return true;
  }
  function start(){
    if(status==='ready'||status==='gameover')return restart();
    if(status==='paused'){status='playing';accumulator=0;draw();}
    return true;
  }
  function pause(){
    if(status!=='playing')return false;
    status='paused';accumulator=0;draw();return true;
  }
  function update(dt,{move=0,fire=false}={}){
    if(status!=='playing'||!Number.isFinite(dt)||dt<=0)return false;
    const input={move:Number.isFinite(move)?Math.max(-1,Math.min(1,move)):0,fire:Boolean(fire)};
    accumulator+=Math.min(dt,MAX_FRAME_DT);
    let advanced=false;
    while(accumulator+1e-10>=STEP&&status==='playing'){
      accumulator-=STEP;step(STEP,input);advanced=true;
    }
    accumulator=Math.max(0,accumulator);
    if(advanced)draw();
    return advanced;
  }
  function getState(){
    return{status,paused:status==='paused',width:W,height:H,score,lives,wave,elapsed,
      shotsFired,aliensDestroyed,enemyShotsFired,waveCleared:waveClearClock>0,
      player:{...player},formation:{...formation},
      aliens:aliens.map(alien=>({...alien,...alienRect(alien)})),
      playerShots:playerShots.map(shot=>({...shot})),enemyShots:enemyShots.map(shot=>({...shot}))};
  }
  // The live HUD needs four scalars, without copying the simulation entities.
  function getStatus(){return {status,score,lives,wave};}
  newWave();draw();
  return{canvas,texture,start,restart,update,pause,getState,getStatus,draw};
}
