// The close computer view uses the same canvas as the physical CRT texture.
// Input stays inside this activity until the visitor returns to the room.
export function createOfficeGameUI({document,computer,canOpen=()=>true,onOpen=()=>{},onClose=()=>{}}){
  const find=id=>document.querySelector('#'+id),panel=find('computer-arcade'),mount=find('computer-game-mount');
  const pauseButton=find('computer-game-pause'),restartButton=find('computer-game-restart'),closeButton=find('computer-game-close');
  const soundButton=find('computer-sound-toggle');
  const left=find('computer-game-left'),right=find('computer-game-right'),fire=find('computer-game-fire');
  const status=find('computer-game-status'),game=computer?.game;
  const keys=new Set(),pointers=new Map();
  let active=false,firePulse=0,lastStatus='';
  const focusGame=()=>game?.canvas?.focus?.({preventScroll:true});
  const clear=()=>{keys.clear();pointers.clear();firePulse=0;};
  function refresh(){
    if(!game)return;
    const state=game.getState();
    pauseButton.textContent=state.status==='paused'?'Resume':'Pause';
    pauseButton.disabled=state.status==='gameover'||state.status==='ready';
    const next=state.status==='gameover'?`Game over. Score ${state.score}. Choose New game to play again.`:
      state.status==='paused'?'Paused. Choose Resume to continue.':`Score ${state.score}. ${state.lives} lives. Wave ${state.wave}.`;
    if(next!==lastStatus){status.textContent=next;lastStatus=next;}
  }
  function open(){
    if(active)return true;
    if(!game?.canvas||computer.isAvailable?.()===false||!canOpen())return false;
    clear();computer.setOn(true);game.start();
    active=true;panel.hidden=false;document.body.classList.add('computer-game-open');
    onOpen();refresh();focusGame();return true;
  }
  function close(){
    if(!active)return false;
    clear();game.pause();active=false;panel.hidden=true;document.body.classList.remove('computer-game-open');
    onClose();return true;
  }
  function pause(){
    if(!active)return false;
    clear();game.pause();refresh();return true;
  }
  function togglePause(){
    if(!active)return;
    clear();if(game.getState().status==='paused')game.start();else game.pause();refresh();focusGame();
  }
  function update(dt){
    if(!active)return;
    if(computer.isAvailable?.()===false||!computer.getState().on){close();return;}
    if(document.hidden){pause();return;}
    const held=action=>[...pointers.values()].includes(action);
    const move=Number(keys.has('ArrowRight')||keys.has('KeyD')||held('right'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')||held('left'));
    const firing=keys.has('Space')||held('fire')||firePulse>0;
    game.update(dt,{move,fire:firing});firePulse=Math.max(0,firePulse-dt);refresh();
  }
  function handleKeyDown(event){
    if(!active)return false;
    const {code}=event;
    if(code==='Escape'){event.preventDefault();close();return true;}
    if(code==='Tab'){
      const focusables=[game.canvas,left,right,fire,pauseButton,restartButton,soundButton,closeButton].filter(element=>element&&!element.disabled);
      const index=focusables.indexOf(document.activeElement),step=event.shiftKey?-1:1;
      const next=index<0?(event.shiftKey?focusables.length-1:0):(index+step+focusables.length)%focusables.length;
      focusables[next].focus({preventScroll:true});event.preventDefault();return true;
    }
    if(code==='KeyP'&&!event.repeat){event.preventDefault();togglePause();return true;}
    // Space/Enter on a focused control retains that button's native activation.
    const button=event.target?.closest?.('button');
    if(button&&(code==='Space'||code==='Enter'))return true;
    if(code==='Enter'&&!event.repeat&&['paused','gameover','ready'].includes(game.getState().status)){
      event.preventDefault();clear();game.start();refresh();return true;
    }
    if(['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowUp','ArrowDown'].includes(code)){
      event.preventDefault();keys.add(code);return true;
    }
    return true;
  }
  function handleKeyUp(event){if(!active)return false;keys.delete(event.code);return true;}
  if(game?.canvas){
    const canvas=game.canvas;canvas.tabIndex=0;canvas.setAttribute('aria-label','Space Invaders. Left and right move. Space fires. Escape returns to the office.');
    mount.append(canvas);
    canvas.addEventListener('pointerdown',()=>focusGame());
    canvas.addEventListener('contextmenu',event=>event.preventDefault());
  }
  for(const [button,action]of [[left,'left'],[right,'right'],[fire,'fire']]){
    button.addEventListener('pointerdown',event=>{
      if(!active)return;event.preventDefault();button.setPointerCapture?.(event.pointerId);pointers.set(event.pointerId,action);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
      pointers.delete(event.pointerId);if(type==='pointerup')focusGame();
    });
    button.addEventListener('contextmenu',event=>event.preventDefault());
    button.addEventListener('click',event=>{
      // Physical pointer holds were already handled above. Native keyboard and
      // assistive clicks have detail 0 and still receive a short action pulse.
      if(!active||event.detail>0)return;
      if(action==='fire')firePulse=.22;
      else if(game.getState().status==='playing')game.update(.055,{move:action==='left'?-1:1,fire:false});
      focusGame();
    });
  }
  pauseButton.addEventListener('click',togglePause);
  restartButton.addEventListener('click',()=>{if(active){clear();game.restart();refresh();focusGame();}});
  closeButton.addEventListener('click',close);
  return {open,close,pause,update,handleKeyDown,handleKeyUp,get active(){return active;},getState:()=>({active,game:game?.getState()??null})};
}
