'use strict';
// A room can mix WebRTC guests and encrypted WebSocket guests. Only the host owns slots, HP and timers.
window.createRoom=function({state,stop,meet,ground,locate,contact,push,enterCar,exitCar,exitSpot,canBoard,spawns,onLeave}){
 const $=id=>document.getElementById(id),dialog=$('room'),info=$('roomInfo');
 const colors=['#258ad4','#ed7d38','#209b80','#ab72dc','#d45065','#c5a321'];
 const modes={walk:'步行',bike:'骑行',fly:'飞行',car:'汽车'};
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>alphabet[b%32]).join('');
 const parse=s=>{
  const input=s.normalize('NFKC').trim();
  const value=input.split(/[#?&]room=/i).pop().split(/[?&#]/)[0];
  return value.toUpperCase().replace(/[\s\u200b-\u200d\uFEFF-]/g,'')
 };
 const members=new Map,links=new Map,others=new Map;
 let session,server,resume,code='',me=-1,host=false,timer,lastWorld,toast,rosterKey='',lastHp=100;
 const room=state.room={others,colors,frame,tag,show,invitation,use,leave,get active(){return !!session},get legacyPlaza(){return !!session?.legacyPlaza},bearing,contactPedestrian,board,unboard};
 function bearing(p){
  const dx=p.x-state.player.x,dy=p.y-state.player.y,meters=Math.round(Math.hypot(dx,dy));
  if(!meters)return '同一位置';
  const direction=['北','东北','东','东南','南','西南','西','西北'][(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8];
  return direction+' '+meters+' m'
 }
 const arena=state.arena;
 const recoveryMs=3000,fallMs=900,carRecoveryMs=8000,carCapacity=100,carBulletDamage=5;
 const reconnectMs=16500,holdMs=21000;
 const cars=state.cars=[];
 let waitingExit=false;
 state.hp=100;state.fall=0;state.carHp=carCapacity;state.vehicle=null;
 function resetCar(id){return {id,...spawns[id],driver:null,hp:carCapacity,restoreAt:0}}
 function resetCars(){cars.splice(0,cars.length,...spawns.map((_,id)=>resetCar(id)))}
 resetCars();
 function restoreCars(now){
  for(const car of cars)if(!car.hp&&now>=car.restoreAt)Object.assign(car,resetCar(car.id));
 }
 function syncVehicle(p){
  const previous=state.vehicle,vehicle=p.vehicle;
  if(vehicle==null)waitingExit=false;
  else if(waitingExit)return;
  state.carHp=vehicle==null?carCapacity:cars[vehicle]?.hp??carCapacity;
  if(vehicle===previous)return;
  if(vehicle!=null&&p.play!==!!state.pulse)return;
  state.vehicle=vehicle;
  if(vehicle!=null)enterCar(p);
  else if(previous!=null)exitCar(p)
 }
 function claim(p,id){
  const car=cars[id];
  if(!p?.hp||p.mode!=='walk'||!car?.hp||p.play!==car.play||car.driver!=null||!canBoard(p,car))return false;
  car.driver=p.id;p.vehicle=id;p.mode='car';
  Object.assign(p,{x:car.x,y:car.y,z:car.z,yaw:car.yaw});
  return true
 }
 function release(p){
  if(p?.vehicle==null)return;
  const car=cars[p.vehicle];
  // Only invalidate claims made before this particular bay became free.
  // A room-wide revision keeps unchanged bays out of the wire snapshot.
  if(host)car.releasedAt=++session.fleetRevision;
  car.driver=null;p.vehicle=null;p.mode='walk';
  Object.assign(p,exitSpot(car))
 }
 function board(id){
  if(state.mode!=='walk'||!state.hp||cars[id]?.driver!=null)return;
  if(!session){
   const solo={...pose(),id:-1,hp:state.hp,vehicle:null};
   if(claim(solo,id))syncVehicle(solo);
   return
  }
  if(me<0)return;
  if(host){
   applyPose(me,pose());
   if(claim(members.get(me),id))broadcast()
  }else if(lastWorld){send(server,pose());send(server,{board:id,seen:session.fleetRevision})}
 }
 function unboard(leaving=false){
  if(state.vehicle==null)return;
  const car=cars[state.vehicle],p=pose();
  if(!session){
   Object.assign(car,{x:p.x,y:p.y,z:p.z,yaw:p.yaw});
   const solo={...p,vehicle:state.vehicle};
   release(solo);syncVehicle(solo);
   return
  }
  if(host){
   applyPose(me,p);release(members.get(me));broadcast()
  }else if(lastWorld){
   waitingExit=true;
   send(server,p);send(server,{unboard:true})
  }
  if(leaving&&state.vehicle!=null){
   state.vehicle=null;
   exitCar(exitSpot(p))
  }
 }
 const benchNote='请先起身再开启好友同行。',indoorsNote='请先走出建筑再开启好友同行。',walkwayNote='请先走到外侧平地再开启好友同行。';
 function show(){
  if(state.world||state.game==='menu')return;
  stop();
  if([indoorsNote,walkwayNote,benchNote].includes(info.textContent))info.textContent='';
  if(!dialog.open)dialog.showModal();
  updateUI()
 }
 function notice(text){
  clearTimeout(toast);$('roomNotice').textContent=text;$('roomNotice').hidden=false;
  toast=setTimeout(()=>$('roomNotice').hidden=true,2100)
 }
 function updateUI(){
  const live=me>=0;
  $('roomStart').hidden=!!session;$('roomLive').hidden=!live;$('connecting').hidden=!session||live;
  document.body.classList.toggle('connected',live);
  document.body.classList.toggle('withFriends',live&&others.size>0);
  $('roomBtn').classList.toggle('live',live);
  $('roomBtn').querySelector('span').textContent=(state.pulse?'对战房间':'好友同行')+(live?' · '+members.size+' 人':'');
  $('onlineCount').hidden=!live;$('onlineCount').textContent=members.size+' 人';
  if(!live)return;
  routeLabel();
  if($('liveCode').textContent!==code)$('liveCode').textContent=code;
  $('leaveRoom').textContent=host?'解散房间':'离开房间';
  const list=[...members.values()].sort((a,b)=>a.id-b.id);
  const key=JSON.stringify([state.pulse,...list.map(p=>[p.id,p.mode,p.play,p.hp,p.safe])]);
  if(key!==rosterKey){
   rosterKey=key;
   $('roster').replaceChildren(...list.map(p=>{
    const row=document.createElement('div'),dot=document.createElement('i'),status=document.createElement('b');
    dot.style.borderColor=colors[p.id];dot.textContent=p.id+1;
    const name=p.id?'玩家 '+(p.id+1):'房主';
    row.append(dot,name+(me===p.id?'（我）':''));
    if(me!==p.id){
     const canLocate=locate&&!state.pulse;
     const where=document.createElement(canLocate?'button':'span');
     where.dataset.friend=p.id;
     if(canLocate){
      where.title='在地图上查看'+name;
      where.onclick=()=>{if(!state.pulse&&others.has(p.id)){dialog.close();locate(p.id)}}
     }
     row.append(where)
    }
    row.append(status);
    status.textContent=state.pulse&&p.play?
     (p.hp===0?'恢复中':p.safe?'保护中':'射击')+'　♥ '+p.hp:p.play?'射击':modes[p.mode];
    return row
   }))
  }
  if(dialog.open)for(const el of $('roster').querySelectorAll('[data-friend]')){
   const value=bearing(members.get(+el.dataset.friend));
   if(el.textContent!==value)el.textContent=value
  }
 }
 function leave(reason='',remember=false){
  const old=session;
  clearTimeout(toast);$('roomNotice').hidden=true;
  if(state.vehicle!=null){state.vehicle=null;exitCar(exitSpot(state.player))}
  resetCars();waitingExit=false;
  // Let the same tab reclaim its held seat if the user retries after a timeout.
  resume=remember&&old&&!host?{code,ticket:old.ticket,attempt:old.attempt,until:performance.now()+holdMs}:null;
  session=null;
  if(old)onLeave?.();
  clearInterval(timer);
  if(host){for(const c of links.values())send(c,{closed:true})}
  else if(!remember)send(server,{bye:true});
  server=null;lastWorld=0;
  pending.clear();reserved.clear();
  links.clear();members.clear();others.clear();arena.reset();
  host=false;me=-1;rosterKey='';state.hp=lastHp=100;state.fall=0;state.carHp=carCapacity;
  if(old)for(const route of Object.values(old.routes))route.net?.close(true);
  info.textContent=reason;updateUI();
  if(reason&&!dialog.open)notice(reason)
 }
 function pose(){
  const {x,y,z,yaw}=state.player;
  return {x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000,z:Math.round(z*1000)/1000,
   yaw:Math.round(yaw*10000)/10000,mode:state.mode,play:!!state.pulse,slot:state.slot||1,
   stamp:Math.round(performance.now())}
 }
 // Send one stationary sample after movement, then only a keepalive.
 function periodicPose(){
  const p=pose(),last=session.sent;
  const moved=!last||p.x!==last.x||p.y!==last.y||p.z!==last.z||p.yaw!==last.yaw||
   p.mode!==last.mode||p.play!==last.play||p.slot!==last.slot;
  if(!moved&&!session.moving&&p.stamp-last.stamp<800)return null;
  session.moving=moved;session.sent=p;
  return p
 }
 function valid(p){
  return p&&[p.x,p.y,p.z,p.yaw].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6)&&
   Object.hasOwn(modes,p.mode)&&typeof p.play==='boolean'&&(!p.play||p.mode==='walk'||p.mode==='car')
 }
 function add(id,p){
  if(p.mode==='car')p={...p,mode:'walk'};
  members.set(id,{id,...p,hp:100,safe:false,until:0,last:-Infinity,ready:[0,0,0,0],vehicle:null})
 }
 function applyPose(id,update){
  const p=members.get(id);
  if(!p?.hp)return;
  if(p.vehicle!=null){
   if(update.play!==p.play){release(p);p.play=update.play;return}
   if(update.mode!=='car')return;
   const car=cars[p.vehicle];
   Object.assign(car,{x:update.x,y:update.y,z:update.z,yaw:update.yaw})
  }else if(update.mode==='car')return;
  Object.assign(p,update)
 }
 function send(link,data){
  link?.send(data)
 }
 function contactPedestrian(id,step){
  const now=performance.now();
  if(!session||me<0||now<(session.nextContact||0))return false;
  session.nextContact=now+700;
  // The controller already stopped at the pedestrian. On a tour, even
  // older hosts must not receive a request to deal vehicle damage.
  if(!state.pulse)return true;
  if(host){
   applyPose(me,pose());
   checkContact(me,id,step)
  }else if(lastWorld){
   send(server,pose());
   send(server,{pedestrian:id,step})
  }
  return true
 }
 function checkContact(from,id,step){
  const car=members.get(from),person=members.get(id),now=performance.now();
  if(!car?.play||car.mode!=='car'||!car.hp||car.vehicle==null||person?.mode!=='walk'||person.play!==car.play||!person.hp||person.safe||
     now<(person.nextPush||0)||!step||![step.x,step.y,step.z,step.yaw].every(Number.isFinite))return;
  const travel=Math.hypot(step.x-car.x,step.y-car.y);
  // The driver reports the blocked substep. Check it against the host's
  // confirmed poses and the same vehicle footprint used by the controller.
  if(travel<.00005||travel>.20||Math.abs(step.z-car.z)>.49||Math.abs(step.yaw-car.yaw)>Math.PI+.001||
     Math.abs(step.z-ground(step.x,step.y))>.02||!contact(car,step,person))return;
  person.nextPush=now+1100;
  takeHealth(person,50);
  if(!person.hp){
   if(person.id===me)notice('被汽车撞倒');
   else send(links.get(person.id),{carDown:true});
   broadcast();
   return
  }
  let dx=person.x-step.x,dy=person.y-step.y;
  const gap=Math.hypot(dx,dy);
  if(gap<.01){dx=(step.x-car.x)/travel;dy=(step.y-car.y)/travel}
  else{dx/=gap;dy/=gap}
  const bump={x:person.x,y:person.y,z:person.z,dx,dy,play:person.play};
  if(id===me)receivePush(bump);
  else send(links.get(id),{carPush:bump});
  broadcast()
 }
 function receivePush({x,y,z,dx,dy,play}){
  if(state.mode!=='walk'||!!state.pulse!==play||!state.hp||![x,y,z,dx,dy].every(Number.isFinite)||
     Math.hypot(dx,dy)>1.001)return;
  const p=state.player;
  if(Math.hypot(x-p.x,y-p.y,z-p.z)>1.65)return;
  push(dx,dy);notice('被汽车撞到 · −50')
 }
 // The pick buffer reserves 0–5 for players and 16+ for parked vehicles.
 function damage(from,id){
  const a=members.get(from),b=members.get(id),now=performance.now();
  if(!a?.play||a.mode!=='walk'||!a.hp||a.slot!==1||now-a.last<110)return;
  if(id>=16){
   if(hitParked(a,id-16)){a.last=now;broadcast()}
   return
  }
  if(!b?.play||!b.hp||a===b||b.safe)return;
  if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>65)return;
  a.last=now;
  if(b.vehicle!=null)hitVehicle(a,cars[b.vehicle],carBulletDamage);
  else impact(a,b,25);
  broadcast()
 }
 function takeHealth(b,points){
  b.hp=Math.max(0,b.hp-points);
  if(!b.hp){
   b.until=performance.now()+recoveryMs;
   b.z=Math.max(0,ground(b.x,b.y))
  }
 }
 function hitParked(a,id){
  const car=cars[id];
  if(!car?.hp||!car.play||car.driver!=null||Math.hypot(a.x-car.x,a.y-car.y,a.z-car.z)>65)return false;
  hitVehicle(a,car,carBulletDamage);
  return true
 }
 function hitVehicle(a,car,points){
  car.hp=Math.max(0,car.hp-points);
  if(!car.hp){
   arena.burstCar(car);
   car.restoreAt=performance.now()+carRecoveryMs;
   release(members.get(car.driver))
  }
  if(a.id===me)notice(car.hp?'命中车辆 · −'+points:'车辆已摧毁');
  else send(links.get(a.id),{carHit:car.hp,points})
 }
 function impact(a,b,points){
  if(b.vehicle!=null){
   hitVehicle(a,cars[b.vehicle],points);
   return
  }
  takeHealth(b,points);
  if(a.id===me)notice(b.hp?'命中  ·  −'+points:'对方正在恢复');
  else send(links.get(a.id),{hit:b.hp,points})
 }
 function launch(id,item,tilt){
  const p=members.get(id),now=performance.now();
  if(!p?.play||p.mode!=='walk'||!p.hp||![2,3].includes(item)||p.slot!==item||!Number.isFinite(tilt)||p.ready[item]>now)return;
  p.ready[item]=now+arena.delays[item]-150;
  arena.launch(p,item,tilt);broadcast()
 }
 function use(item,tilt){
  if(me<0){arena.launch({...pose(),hp:state.hp,id:-1},item,tilt);return}
  if(host){applyPose(me,pose());launch(me,item,tilt)}
  else {send(server,pose());send(server,{item,tilt})}
 }
 function tag(id){
  if(!state.pulse||state.mode!=='walk'||!state.hp)return;
  if(me<0){
   if(!session&&id>=16)hitParked({...pose(),id:me},id-16);
   return
  }
  if(host){applyPose(me,pose());damage(me,id)}
  else {send(server,pose());send(server,{target:id})}
 }
 // Send elapsed time, never a clock reading from another browser. A late joiner
 // sees an already fallen player without replaying the beginning of the fall.
 function downStart(p){
  return performance.now()-(Number.isFinite(p.downMs)?Math.min(recoveryMs,Math.max(0,p.downMs)):0)
 }
 // Estimate motion from intervals on the sender's clock. Keep an independent
 // copy because the host updates its member records in place.
 function track(r,p,now){
  const stamp=Number.isFinite(p.stamp)?p.stamp:now,prev=r.sample;
  const reset=!prev||!p.hp||!r.hp||p.mode!==r.mode;
  if(!reset&&stamp===prev.stamp)return;
  const s=r.sample={x:p.x,y:p.y,z:p.z,yaw:p.yaw,stamp,at:now,vx:0,vy:0,vz:0,spin:0};
  if(reset)return;
  const gap=stamp-prev.stamp,dx=p.x-prev.x,dy=p.y-prev.y,dz=p.z-prev.z;
  if(gap<20||gap>310||Math.hypot(dx,dy,dz)>Math.min(12,gap*.12))return;
  s.at=now+Math.max(-28,Math.min(28,(prev.at+gap-now)*.84));
  s.vx=dx/gap;s.vy=dy/gap;s.vz=dz/gap;
  const turn=p.yaw-prev.yaw;
  s.spin=Math.atan2(Math.sin(turn),Math.cos(turn))/gap
 }
 function sync(){
  const self=members.get(me);
  if(!self)return;
  state.hp=self.hp;
  const previous=state.vehicle;
  syncVehicle(self);
  if(previous!=null&&state.vehicle==null&&!cars[previous]?.hp)
   notice('车辆被摧毁 · 8 秒后在原停车点恢复');
  if(self.hp)state.fall=0;
  if(self.hp<lastHp){
   $('vitals').animate([{background:'#ac392e'},{background:'#132427d9'}],380);
   if(!self.hp){stop();state.downAt=downStart(self)}
  }
  lastHp=self.hp;
  const now=performance.now();
  for(const [id,p] of members){
   if(id===me)continue;
   if(!others.has(id))others.set(id,{...p,step:0,stride:0,fall:0});
   const r=others.get(id);
   track(r,p,now);
   if(p.hp)r.fall=0;
   else if(r.hp||r.downAt==null)r.downAt=downStart(p);
   r.goal=p;r.hp=p.hp;r.safe=p.safe;r.play=p.play;r.mode=p.mode;r.slot=p.slot;r.carHp=p.carHp??carCapacity
  }
  for(const id of others.keys())if(!members.has(id))others.delete(id);
  updateUI()
 }
 function broadcast(force=true){
  if(!host||me<0)return;
  const local=periodicPose();
  if(!force&&!local&&!session.dirty&&!session.busy&&!arena.effects.length)return;
  session.dirty=false;
  if(local)applyPose(me,local);
  arena.resolve(members,impact);
  session.busy=!!arena.effects.length;
  const now=performance.now(),players=[];
  restoreCars(now);
  if(cars.some(car=>!car.hp))session.busy=true;
  for(const p of members.values()){
   if(!p.hp&&now>=p.until){p.hp=100;p.safe=true;p.until=now+1800}
   if(p.safe&&now>=p.until)p.safe=false;
   if(!p.hp||p.safe)session.busy=true;
   p.downMs=p.hp?undefined:Math.round(recoveryMs-(p.until-now));
   const {last,until,ready,nextPush,...publicPose}=p;
   players.push({...publicPose,carHp:p.vehicle==null?carCapacity:cars[p.vehicle].hp})
  }
  const effects=arena.snapshot();
  // Clients rebuild unchanged bays from the same fixed poses. Send cars
  // whose position, occupancy or durability differs from that starting state.
  const fleet=[],movedBays=[];
  for(const car of cars){
   const start=spawns[car.id];
   const same=car.driver==null&&car.hp===carCapacity&&car.x===start.x&&car.y===start.y&&car.z===start.z&&car.yaw===start.yaw;
   // Only old clients need the explicit poses of relocated, idle cars.
   if(same&&!start.legacy)continue;
   const {id,x,y,z,yaw,play,hp,driver}=car;
   (same?movedBays:fleet).push({id,x,y,z,yaw,play,hp,driver})
  }
  for(const [id,c] of links)if(members.has(id))send(c,{you:id,players,effects,plaza:1,
   fleet:c.plaza===1?fleet:fleet.concat(movedBays),fleetRevision:session.fleetRevision});
  sync()
 }
 // Hold a seat briefly across automatic retries. A new socket must prove it
 // belongs to this visit, and an older attempt cannot replace a newer one.
 const reserved=new Map(),pending=new Set();
 function drop(c,grace=true){
  pending.delete(c);
  const id=c.id;
  if(links.get(id)===c){
   links.delete(id);
   const player=members.get(id);
   release(player);members.delete(id);
   if(grace&&c.ticket){
    reserved.set(id,{player,ticket:c.ticket,attempt:c.attempt,until:performance.now()+holdMs})
   }else notice('玩家 '+(id+1)+' 已离开');
   broadcast()
  }
  c.close()
 }
 function reject(c,message){
  c.send(message);
  pending.delete(c);c.ondata=null;
  setTimeout(()=>drop(c,false),400);
  return false
 }
 function seat(c,m){
  const ticket=typeof m.ticket==='string'&&/^[a-f0-9]{32}$/.test(m.ticket)?m.ticket:null;
  // If only the host's relay socket restarted, the other browser is still
  // sending ordinary movement. Request its ticket before assigning a slot.
  if(c.route==='relay'&&!ticket){
   if(!c.requested||performance.now()-c.requested>850){c.requested=performance.now();c.send({hello:true})}
   return false
  }
  const attempt=Number.isSafeInteger(m.attempt)?m.attempt:0;
  let id=1;
  if(ticket){
   for(const [slot,old] of [...links,...reserved]){
    if(old.ticket!==ticket)continue;
    if(attempt<=old.attempt){drop(c,false);return false}
    if(old.player){
     members.set(slot,old.player);reserved.delete(slot)
    }else{
     links.delete(slot);old.close()
    }
    id=slot;break
   }
  }
  while(links.has(id)||reserved.has(id))id++;
  if(id>=colors.length)return reject(c,{full:true});
  pending.delete(c);
  Object.assign(c,{id,ticket,attempt,plaza:m.plaza});links.set(id,c);
  return true
 }
 function accept(c){
  pending.add(c);
  c.lastSeen=performance.now();
  c.onclose=()=>drop(c);
  c.ondata=m=>{
   if(!session||!host)return;
   if(c.id&&links.get(c.id)!==c)return;
   if(m?.bye){drop(c,false);return}
   if(c.id&&Number.isInteger(m?.target)){damage(c.id,m.target);return}
   if(c.id&&Number.isInteger(m?.board)){
    // An overlapping request can arrive after a different driver has
    // already exited. Older builds have no revision and use claim as before.
    if(m.seen!==undefined&&(!Number.isSafeInteger(m.seen)||m.seen>session.fleetRevision||
       m.seen<(cars[m.board]?.releasedAt??0)))return;
    if(claim(members.get(c.id),m.board))broadcast();
    return
   }
   if(c.id&&m?.unboard){release(members.get(c.id));broadcast();return}
   if(c.id&&m?.item){launch(c.id,m.item,m.tilt);return}
   if(c.id&&Number.isInteger(m?.pedestrian)){checkContact(c.id,m.pedestrian,m.step);return}
   if(!valid(m))return;
   // Room membership cannot enable combat or disable it mid-match.
   if(m.play!==!!state.pulse)return reject(c,{wrongMode:true});
   const first=!c.id;
   if(first&&!seat(c,m))return;
   c.lastSeen=performance.now();
   const {x,y,z,yaw,mode,play}=m,p={x,y,z,yaw,mode,play,slot:[2,3].includes(m.slot)?m.slot:1,
    stamp:Number.isFinite(m.stamp)?m.stamp:c.lastSeen};
   if(!members.has(c.id)){add(c.id,p);notice('玩家 '+(c.id+1)+' 加入了房间')}
   else applyPose(c.id,p);
   if(first)broadcast();else session.dirty=true
  }
 }
 function wrongMode(){
  leave('这是好友同行房间，请在漫游交大中加入。')
 }
 function receive(m){
  if(m?.wrongMode){wrongMode();return}
  if(m?.hello&&server.route==='relay'){
   session.attempt++;
   greet();return
  }
  if(m?.closed){leave('房主已解散房间。');return}
  if(m?.full){leave('房间已满，最多 6 人。');return}
  if(!state.pulse&&(m?.carDown||m?.carPush||Number.isInteger(m?.carHit)||Number.isInteger(m?.hit)))return;
  if(m?.carDown&&lastWorld){notice('被汽车撞倒');return}
  if(Number.isInteger(m?.carHit)){notice(m.carHit?'命中车辆 · −'+([carBulletDamage,25,50].includes(m.points)?m.points:carBulletDamage):'车辆已摧毁');return}
  if(m?.carPush&&lastWorld){receivePush(m.carPush);return}
  if(Number.isInteger(m?.hit)){notice(m.hit?'命中  ·  −'+(m.points===50?50:25):'对方正在恢复');return}
  if(!Array.isArray(m?.fleet)||m.fleet.length>spawns.length)return;
  const fleet=new Map;
  for(const car of m.fleet){
   if(!Number.isInteger(car?.id)||!spawns[car.id]||fleet.has(car.id)||
      car.play!==spawns[car.id].play||![car.x,car.y,car.z,car.yaw].every(Number.isFinite)||
      !Number.isInteger(car.hp)||car.hp<0||car.hp>carCapacity||
      car.driver!=null&&(!Number.isInteger(car.driver)||car.driver<0||car.driver>=6))return;
   fleet.set(car.id,car)
  }
  if(!Array.isArray(m?.players)||m.players.length>6||!m.players.every(p=>valid(p)&&
    Number.isInteger(p.id)&&p.id>=0&&p.id<6&&Number.isInteger(p.hp)&&p.hp>=0&&p.hp<=100&&
    Number.isInteger(p.carHp)&&p.carHp>=0&&p.carHp<=carCapacity&&
    (p.vehicle==null?p.mode!=='car':Number.isInteger(p.vehicle)&&
     fleet.get(p.vehicle)?.driver===p.id&&p.mode==='car'&&p.play===fleet.get(p.vehicle).play)))return;
  const next=new Map(m.players.map(p=>[p.id,p]));
  if(!next.has(0)||!next.has(m.you)||!m.you||next.size!==m.players.length)return;
  if(m.players.some(p=>p.play!==!!state.pulse)){wrongMode();return}
  if(lastWorld&&me!==m.you)return;
  if(!lastWorld){
   const rejoin=me>=0;
   me=m.you;
   if(!rejoin){meet(next.get(0),me);dialog.close()}
   info.textContent='';session.failures=0;
   notice(rejoin?'已重新连接':server.route==='relay'?'已通过加密中转加入':'已加入房间')
  }
  lastWorld=performance.now();
  session.fleetRevision=Number.isSafeInteger(m.fleetRevision)?m.fleetRevision:0;
  members.clear();
  for(const [id,p] of next){
   // A tour started on an older client can still report a knockdown.
   members.set(id,p.play?p:{...p,hp:100,safe:false,downMs:undefined})
  }
  session.legacyPlaza=m.plaza!==1;
  cars.splice(0,cars.length,...spawns.map((start,id)=>
   Object.assign(resetCar(id),session.legacyPlaza?start.legacy:null,fleet.get(id))));
  arena.receive(state.pulse?m.effects:[]);
  sync()
 }
 function routeLabel(){
  if(!session)return;
  const {routes}=session;
  const direct=routes.rtc?.ready,relay=routes.relay?.ready;
  const waiting=host?!direct&&!relay:!lastWorld;
  const label=waiting?'网络波动，正在自动重连…':host?
   direct&&relay?'WebRTC 和加密中转均可用':direct?'WebRTC 可用':'加密中转可用':
   server.route==='rtc'?'已连接 · WebRTC':'已连接 · 加密中转';
  if($('roomRoute').textContent!==label)$('roomRoute').textContent=label;
  $('roomRoute').classList.toggle('wait',waiting)
 }
 function greet(){
  session.greeted=performance.now();
  server.send({...pose(),plaza:1,ticket:session.ticket,attempt:session.attempt})
 }
 function openRoute(route){
  const s=session,now=performance.now();
  const entry=s.routes[route]={ready:false};
  const active=()=>session===s&&s.routes[route]===entry;
  const timeout=host?11000:route==='relay'?5400:s.attempt?6300:3400;
  entry.expires=now+timeout;
  if(!host){
   s.attempt++;
   $('connectStep').textContent=route==='relay'?'正在尝试加密中转…':s.attempt===1?'正在连接房主…':'正在重新连接房主…'
  }
  function failed(reason){
   if(!active())return;
   delete s.routes[route];
   if(host){
    for(const c of [...pending,...links.values()])if(c.route===route)drop(c)
    s.retry[route]=performance.now()+Math.min(24000,1400*2**s.tries[route]++)+Math.random()*400
   }else{
    const wasPlaying=!!lastWorld;
    if(wasPlaying){
     s.deadline=performance.now()+reconnectMs;
     notice('网络中断，正在自动重连…')
    }
    if(reason==='missing')s.missing=true;
    lastWorld=0;server=null;
    // Retry a working relay first. A slow WebRTC handshake may have been
    // the reason this guest needed the relay in the first place.
    s.next=wasPlaying||route==='rtc'?'relay':'rtc';
    s.delay=performance.now()+(s.failures++?Math.min(3500,350*s.failures)+Math.random()*250:0)
   }
   entry.net?.close();
   updateUI()
  }
  entry.failed=failed;
  function ready(up){
   if(!active())return;
   entry.ready=up;
   if(host&&up){
    entry.live=true;
    s.tries[route]=0;
    if(me<0){me=0;add(0,pose());broadcast()}
   }
   if(host&&me>=0)routeLabel()
  }
  function connected(c){
   if(!active()){c.close();return}
   if(host){accept(c);return}
   server=c;
   c.ondata=m=>{if(active()&&server===c)receive(m)};
   greet()
  }
  try{entry.net=window.roomNetwork[route]({host,code,ready,connected,failed})}
  catch{failed('network')}
 }
 function tick(){
  const s=session,now=performance.now();
  if(!s)return;
  if((me<0||!host&&!lastWorld)&&now>s.deadline){
   leave(me>=0?'与房主失去连接，请重新加入。':s.missing?'未找到房间，请核对房间码并确认房主在线。':
    '连接超时，请检查网络，确认双方已刷新到最新版。',true);return
  }
  if(host){
   for(const route of ['rtc','relay']){
    const entry=s.routes[route];
    if(!entry&&now>=s.retry[route])openRoute(route);
    else if(entry&&!entry.ready&&now>entry.expires&&!entry.live)entry.failed('network')
   }
   for(const c of pending)if(now-c.lastSeen>7000)drop(c,false);
   for(const c of links.values())if(now-c.lastSeen>10000)drop(c);
   for(const [id,r] of reserved)if(r.until<now){reserved.delete(id);notice('玩家 '+(id+1)+' 已离开')}
   if(me>=0)broadcast(false)
  }else if(lastWorld){
   if(now-lastWorld>6500)s.routes[server.route].failed('stale');
   else {const p=periodicPose();if(p)send(server,p)}
  }else{
   const entry=s.routes.rtc||s.routes.relay;
   if(entry&&now>entry.expires)entry.failed('timeout');
   if(server&&now-s.greeted>850)greet();
   if(!s.routes.rtc&&!s.routes.relay&&now>=s.delay)openRoute(s.next)
  }
 }
 function start(create){
  if(session||state.world||state.game==='menu')return;
  if(state.interiors?.footOnly){info.textContent=state.interiors.inside?indoorsNote:state.interiors.seated?benchNote:walkwayNote;return}
  code=create?makeCode():parse($('roomCode').value);
  if(!/^[A-HJ-NP-Z2-9]{10}$/.test(code)){info.textContent='请输入 10 位房间码或完整邀请链接。';return}
  if(state.vehicle!=null)unboard();
  resetCars();
  host=create;info.textContent='';lastWorld=0;
  const prior=!host&&resume?.code===code&&resume.until>performance.now()?resume:null;
  resume=null;
  session={fleetRevision:0,ticket:prior?.ticket||window.roomNetwork.randomId(),attempt:prior?.attempt||0,routes:{},retry:{rtc:0,relay:0},tries:{rtc:0,relay:0},
   deadline:performance.now()+23000,failures:0,delay:0,next:'rtc'};
  $('connectStep').textContent='正在创建房间…';
  updateUI();tick();
  timer=setInterval(tick,70)
 }
 window.addEventListener('online',()=>{
  if(!session)return;
  session.retry.rtc=session.retry.relay=session.delay=0;tick()
 });
 let hudKey;
 function frame(dt){
  const k=1-Math.exp(-dt*19),now=performance.now();
  if(!session)restoreCars(now);
  for(const r of others.values()){
   r.fall=r.hp?0:Math.min(1,(now-r.downAt)/fallMs);
   // Only predict the visual pose. Ease back to the confirmed position
   // when a stream stalls, without extrapolating through a teleport.
   const p=r.goal,s=r.sample,age=s?now-s.at:0;
   const lead=Math.min(80,age)*Math.max(0,Math.min(1,(210-age)/110));
   const dx=p.x-r.x+(s?.vx||0)*lead,dy=p.y-r.y+(s?.vy||0)*lead,dz=p.z-r.z+(s?.vz||0)*lead;
   const dist=Math.hypot(dx,dy,dz),angle=p.yaw-r.yaw+(s?.spin||0)*lead;
   const t=dist>12?1:k;
   r.x+=dx*t;r.y+=dy*t;r.z+=dz*t;
   r.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*t;
   r.step+=Math.min(.38,dist*t)*4.4;
   r.stride+=(Math.min(1,dist*5)-r.stride)*t
  }
  const hp=state.hp,safe=members.get(me)?.safe;
  const elapsed=hp?0:now-state.downAt;
  state.fall=Math.min(1,elapsed/fallMs);
  const seconds=Math.max(1,Math.ceil((recoveryMs-elapsed)/1000));
  const driving=state.mode==='car';
  const key=[hp,safe,me,state.pulse,seconds,driving,state.carHp].join();
  if(key===hudKey)return;
  hudKey=key;
  document.body.classList.toggle('down',!hp);
  $('vitals').hidden=!state.pulse||driving;
  $('carDurability').textContent=state.carHp;
  $('recovery').hidden=!!hp||state.pulse;
  $('recovery').textContent=hp?'':'倒地 · '+seconds+' 秒后恢复';
  $('hpNumber').textContent=hp;$('hpFill').style.width=hp+'%';
  $('hpNote').textContent=!hp?'倒地 · '+seconds+' 秒后恢复':safe?'保护中':'';
  $('vitals').style.setProperty('--life',hp<=25?'#ff7266':hp<=50?'#ffc15a':'#64e5ad')
 }
 $('roomBtn').onclick=show;
 $('roomClose').onclick=$('playRoom').onclick=()=>dialog.close();
 $('hostRoom').onclick=()=>start(true);
 $('enterRoom').onsubmit=e=>{e.preventDefault();start(false)};
 $('leaveRoom').onclick=$('cancelRoom').onclick=()=>leave();
 $('copyRoom').onclick=async()=>{
  const base=location.protocol==='file:'?'https://xiaoxiaowilliamwang.github.io/SJTU-GTA/':location.origin+location.pathname;
  const url=base+(state.pulse?'?play=multi':'')+'#room='+code;
  try{await navigator.clipboard.writeText(url);info.textContent='邀请链接已复制。'}
  catch{info.textContent='可直接分享房间码 '+code}
 };
 window.addEventListener('pagehide',()=>{if(session)leave()});
 function invitation(){
  if(session||state.world||!/^#room=/i.test(location.hash))return;
  $('roomCode').value=parse(location.hash);
  show()
 }
 return room
};
