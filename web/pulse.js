'use strict';
// The view model lives on a transparent canvas. Impact marks are drawn in the
// scene's own depth buffer, so the player can move past them or cover them up.
window.createPulseGame=function({canvas,player,state,turn,enter,exitCar,boardCar,nearbyCar}){
 const $=id=>document.getElementById(id),layer=$('pulse'),prop=$('blaster'),fire=$('pulseFire');
 const sound=window.createPulseSound(),soundKey='sjtu.pulse.sound';
 const capacity=30,reloadSeconds=1.35,reloadBtn=$('pulseReload');
 let ammo=capacity,reloadLeft=0;
 const stow=$('stow');
 let manual=false,inside=false;
 state.holstered=false;
 let model,leave,drag,audio=true,held,queued,focus,zoom,kick,flash,swap,cooldown;
 let lastX,lastY,lastYaw,lastPitch,gesture=1;
 const arena=state.arena,slots=[...layer.querySelectorAll('[data-slot]')];
 state.slot=1;
 arena.audio=item=>{if(audio)sound.effect(item)};
 try{audio=localStorage.getItem(soundKey)!=='off'}catch{}
 function syncSound(){
  $('pulseSound').setAttribute('aria-pressed',audio);
  $('pulseSound').title=audio?'关闭射击音效':'开启射击音效'
 }
 // Walking up to a display, sitting down or carrying a tray blocks shooting.
 // Only end the fire-button gesture here. A finger on the scene still looks around.
 function releaseWeapon(){
  held=queued=focus=false;
  if(drag?.fire)drag=null
 }
 function resetInput(){releaseWeapon();drag=null}
 // Only the campaign has a holster. Entering a building stows the
 // equipped item once, without changing the player's outdoor preference.
 function holster(on){
  if(state.holstered===on)return;
  releaseWeapon();
  state.holstered=on;state.imprint=null;
  layer.classList.toggle('stowed',on);
  stow.setAttribute('aria-pressed',String(on));
  stow.firstElementChild.textContent=on?'拿出装备':'收起';
  kick=flash=zoom=0;gesture=1;swap=on?0:.81;
 }
 function choose(item){
  if(!state.pulse||state.mode==='car'||!state.hp)return;
  if(state.world){
   if(state.interiors?.handsBusy)return;
   manual=!item&&!state.holstered;
   holster(manual);
   // A deliberate selection brings equipment forward. Restoring a game
   // or walking out of a building should leave a borrowed umbrella alone.
   if(!manual)state.interiors?.freeHands?.();
  }
  if(item)select(item);
 }
 stow.onclick=()=>{choose(0);stow.blur()};
 function select(item){
  if(!state.pulse||state.mode==='car'||!state.hp||state.slot===item)return;
  releaseWeapon();state.slot=item;swap=.76;gesture=1;kick=flash=zoom=0;
  for(const b of slots)b.setAttribute('aria-pressed',Number(b.dataset.slot)===item);
  reloadBtn.hidden=item!==1;$('itemInfo').hidden=item===1;
  if(item===1&&!ammo)reload()
 }
 for(const b of slots)b.onclick=()=>{choose(+b.dataset.slot);b.blur()};
 function showAmmo(){
  $('pulseAmmo').textContent=ammo;
  $('reloadLabel').textContent=reloadLeft?'换弹中':'换弹';
  reloadBtn.disabled=ammo===capacity||reloadLeft>0
 }
 function reload(){
  if(!state.pulse||state.mode==='car'||state.hp===0||state.slot!==1||ammo===capacity||reloadLeft)return;
  queued=false;reloadLeft=reloadSeconds;showAmmo()
 }
 function open(){
  if(state.pulse)return;
  model??=window.createBlasters(prop);
  document.activeElement?.blur();leave=enter();resetInput();
  lastX=player.x;lastY=player.y;lastYaw=player.yaw;lastPitch=null;
  kick=flash=zoom=cooldown=0;swap=1;
  reloadLeft=0;
  if(ammo)showAmmo();else reload();
  if(audio&&(state.mode==='car'||state.game==='world'))sound.enable(true);
  syncSound();document.body.classList.add('shooting');layer.hidden=false
 }
 function close(){
  if(!state.pulse||!state.hp)return;
  inside=manual=false;holster(false);
  select(1);
  resetInput();sound.stop();model.clear();state.imprint=null;
  layer.hidden=true;document.body.classList.remove('shooting','battleDriving');leave();leave=null
 }
 function key(e){
  if(state.hp===0)return true;
  if(!state.pulse)return false;
  if(e.code==='KeyE'){
   if(!e.repeat)state.mode==='car'?exitCar():boardCar();
   return true
  }
  if(e.code==='KeyR'){if(!e.repeat&&!state.holstered)reload();return true}
  if(/^(Digit|Numpad)[0-9]$/.test(e.code)){
   const item=+e.code.at(-1);
   if(!e.repeat&&item<=3&&(item||state.world))choose(item);
   return true
  }
  if(['KeyG','KeyP','Minus','Equal','NumpadAdd','NumpadSubtract'].includes(e.code))return true;
  if(e.code==='Escape')resetInput();
  return e.code==='KeyH'
 }
 function frame(cam,dt,t){
  const driving=state.mode==='car';
  if(document.querySelector('dialog[open]'))resetInput();
  const indoor=!!(state.world&&state.interiors?.inside);
  if(inside!==indoor){inside=indoor;holster(inside||manual)}
  if(state.world&&(held||queued||focus||reloadLeft||cooldown||gesture<1))state.interiors?.freeHands?.();
  layer.classList.toggle('sheltering',!!state.interiors?.rainGear?.held);
  document.body.classList.toggle('battleDriving',driving);
  $('battleDrive').hidden=!driving;
  $('battleBoard').hidden=driving||!state.hp||!nearbyCar();
  if(!state.hp){
   resetInput();state.imprint=null;
   kick=flash=zoom=0;gesture=1;lastPitch=null;swap=1;
   return
  }
  if(driving||state.interiors?.handsBusy){
   releaseWeapon();state.imprint=null;zoom=0;
   return
  }
  const dpr=Math.min(state.quality==='low'?1:1.5,devicePixelRatio||1)*(state.viewScale||1);
  const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
  if(prop.width!==w||prop.height!==h){prop.width=w;prop.height=h}
  const dx=cam.yaw-lastYaw,dy=cam.pitch-(lastPitch??cam.pitch);
  const move=Math.min(1,Math.hypot(cam.x-lastX,cam.y-lastY)/Math.max(.001,dt)/4);
  lastX=cam.x;lastY=cam.y;lastYaw=cam.yaw;lastPitch=cam.pitch;
  swap=Math.max(0,swap-dt*4.7);cooldown=Math.max(0,cooldown-dt);
  if(reloadLeft){
   reloadLeft=Math.max(0,reloadLeft-dt);
   if(!reloadLeft){ammo=capacity;showAmmo()}
  }
  if(state.holstered)return;
  const item=state.slot;
  zoom+=((focus&&!reloadLeft&&item===1?1:0)-zoom)*(1-Math.exp(-dt*15));
  kick*=Math.exp(-dt*15);flash=Math.max(0,flash-dt*16);
  cam.pitch+=kick*.014;
  cam.fov*=1-.32*zoom;
  if(item!==1){
   gesture=Math.min(1,gesture+dt/.64);
   if(queued&&arena.use(item,cam.pitch)){gesture=0;swap=0}
   held=queued=false;
   const ms=arena.remaining(item);
   const label=ms?'冷却 · '+(ms/1000).toFixed(1)+' 秒':'就绪 · 点击投掷';
   if($('itemInfo').textContent!==label)$('itemInfo').textContent=label
  }else if((held||queued)&&!cooldown&&!reloadLeft){
   queued=false;cooldown=.145;flash=kick=1;swap=0;
   ammo--;
   if(ammo)showAmmo();else reload();
   state.world?.shot();
   state.imprint=sound.hit;sound.shot()
  }
  $('reticle').style.transform='translate(-50%,-50%) scale('+(1+kick*.62-.32*zoom)+')';
  for(const b of slots)b.classList.toggle('cool',arena.remaining(+b.dataset.slot)>0);
  const lower=item===1?.72*Math.sin(Math.PI*reloadLeft/reloadSeconds):
   Math.sin(Math.PI*Math.max(0,(gesture-.21)/.79))**2;
  model.draw({item,gesture,time:t/1000,dt,move,dx,dy,kick,flash,swap:Math.max(swap,lower),zoom,night:state.time==='20:00'})
 }
 function trigger(){
  if(!state.hp||state.holstered||state.mode==='car'||state.interiors?.handsBusy)return;
  if(audio)sound.enable(true);
  held=true;queued=state.slot!==1||!reloadLeft
 }
 function aim(x,y,gain,horizontal=gain){turn(x*horizontal*(1-.35*zoom),y*gain*(1-.35*zoom))}
 function down(e){
  if(e.pointerType==='mouse'||!state.hp)return;
  e.preventDefault();
  // A second finger may hold Fire while the first continues to steer.
  if(drag&&e.currentTarget!==fire)return;
  e.currentTarget.setPointerCapture(e.pointerId);
  if(drag)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,fire:e.currentTarget===fire}
 }
 function move(e){
  if(drag?.id!==e.pointerId||document.querySelector('dialog[open]'))return;
  // With equipment put away, half a portrait screen is roughly a quarter turn.
  const free=state.holstered&&!state.interiors?.examining;
  const gain=free?Math.min(.008,Math.max(.0038,Math.PI/innerWidth)):.0038;
  aim(e.clientX-drag.x,e.clientY-drag.y,.0038,gain);
  drag.x=e.clientX;drag.y=e.clientY
 }
 function up(e){if(drag?.id===e.pointerId)drag=null}
 // Mouse events carry independent left and right button transitions.
 canvas.addEventListener('mousedown',e=>{
  if(!state.pulse||!state.hp||state.mode==='car'||state.interiors?.workbook?.active||state.interiors?.examining||e.sourceCapabilities?.firesTouchEvents)return;
  if(e.button===2&&!state.holstered)focus=true;
  else if(e.button===0)trigger();
  else return;
  if(!document.pointerLockElement){
   try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
 });
 window.addEventListener('mouseup',e=>{
  if(e.button===0)held=false;
  if(e.button===2)focus=false
 });
 window.addEventListener('mousemove',e=>{
  if(!state.pulse||document.querySelector('dialog[open]')||e.sourceCapabilities?.firesTouchEvents)return;
  if(document.pointerLockElement===canvas)aim(e.movementX,e.movementY,.002);
  else if(e.buttons&&e.target===canvas)aim(e.movementX,e.movementY,.003)
 });
 function release(){
  if(!state.pulse)return;
  resetInput();sound.stop()
 }
 canvas.addEventListener('lostpointercapture',up);
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)release()});
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
 fire.onpointerdown=e=>{down(e);trigger()};
 fire.onpointermove=move;
 fire.onlostpointercapture=e=>{held=false;up(e)};
 reloadBtn.onclick=reload;
 $('battleExitCar').onclick=exitCar;
 $('battleBoard').onclick=boardCar;
 $('pulseSound').onclick=()=>{
  audio=!audio;syncSound();sound.enable(audio);
  try{localStorage.setItem(soundKey,audio?'on':'off')}catch{}
  $('pulseSound').blur()
 };
 function restore(saved){
  ammo=saved?.ammo??capacity;
  reloadLeft=0;
  select(saved?.slot??1);
  inside=false;manual=!!(state.world&&saved?.stowed);
  holster(manual);
  showAmmo();
  if(!ammo)reload()
 }
 function incoming(fired,pan,distance){
  if(!audio||!state.world||document.hidden)return;
  sound.incoming(fired,pan,distance)
 }
 return {open,close,frame,key,down,move,up,resetInput,restore,incoming,
  get inUse(){return !!(held||queued||focus||zoom>.05||cooldown>0||reloadLeft||gesture<1)},
  snapshot:()=>({ammo,slot:state.slot,...(manual?{stowed:true}:{})}),setVolume:sound.setVolume}
};
