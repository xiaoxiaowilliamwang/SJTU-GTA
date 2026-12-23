'use strict';
// The simulation uses the same east/north coordinates, pedestrian graph and
// terrain as the player. Nothing here reads keys, wall time or the room roster.
window.createNPCs=function({state,net,collision,carClearance,config,sites,saved,attack,signal}){
 const {player}=state,roads=net.walk,actors=state.npcs=[];
 const {students,enemies,min,max,recycle}=config.population;
 const {sin,cos,hypot,atan2,random}=Math;
 // Reserve the last roaming slot, without increasing crowd size or displacing
 // the first encounter. Three of each quest kind remain in the normal group.
 const regular=['umbrella','bike','seat'],types=[...regular,'elite'];
 const slots=Array.from({length:enemies},(_,i)=>i===enemies-1?'elite':regular[i%regular.length]);
 const elite=config.enemies.elite,rounds=[];
 const colors={
  student:['#3385ab','#eee3c5','#286652','#b06976','#e6b05b','#5062a2','#703c42','#5d9c93'],
  giver:['#f5ce55'],umbrella:['#b8443e'],bike:['#f48329'],seat:['#8855a9'],elite:['#ff973b']
 };
 const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
 const bearing=(a,b)=>atan2(b.x-a.x,b.y-a.y);
 const node=id=>({x:roads.nodes[id][0],y:roads.nodes[id][1]});
 const snap=p=>roads.snap([p.x,p.y]);
 const alive=a=>a.hp>0&&!a.dismissed;
 const first=config.enemies.umbrella.first;
 const studentSpeed=1.44;
 let sequence=80,spawnIn=0;

 // Some rendered props, such as tree trunks, aren't part of the building
 // polygons. Index them once instead of scanning the instance lists per step.
 const props=new Map(),racks=[];
 const cell=(i,j)=>i*8192+j;
 for(const asset of window.INSTANCES||[]){
  const cycle=/bike|scooter/.test(asset.id);
  const width=cycle ? .88 : /^park12/.test(asset.id) ? 2.28 :
   /^(tree_|lamp|course_camphor)/.test(asset.id) ? .49 : /^(bench|stone_seat)/.test(asset.id) ? .85 : 0;
  if(!width)continue;
  for(const [x,y] of asset.poses){
   if(cycle)racks.push({x,y});
   const prop={x,y,r2:width*width};
   for(let i=Math.floor((x-width)/8);i<=Math.floor((x+width)/8);i++)
    for(let j=Math.floor((y-width)/8);j<=Math.floor((y+width)/8);j++){
     const key=cell(i,j);
     if(!props.has(key))props.set(key,[]);
     props.get(key).push(prop)
    }
  }
 }
 function ground(x,y){
  const nearby=props.get(cell(Math.floor(x/8),Math.floor(y/8)));
  if(nearby)for(const p of nearby)if((x-p.x)**2+(y-p.y)**2<p.r2)return -1;
  const z=collision.floor(x,y);
  if(z<0)return z;
  const scene=state.interiors?.scene;
  if(scene){
   const q=scene.site.local(x,y,z);
   if(!scene.walkable(q.x,q.y,z,.239))return -1;
  }
  if(!carClearance)return z;
  for(const car of state.cars||[]){
   if(car.play&&car.hp&&car.driver==null&&Math.abs(car.x-x)<3&&Math.abs(car.y-y)<3&&
      carClearance(car,{x,y,z})<0)return -1
  }
  return z
 }
 function clear(a,b){
  const scene=state.interiors?.scene;
  if(scene)return scene.passage(a,b,collision);
  const n=Math.ceil(distance(a,b)/.38);
  for(let i=1;i<n;i++)if(collision.floor(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n)<0)return false;
  return true
 }
 const study=[sites.seat],publicPlaces=[sites.umbrella];
 for(const building of window.CAMPUS.buildings){
  const entrance=building.walkDoor||building.entry;
  if(!entrance)continue;
  const [x,y]=entrance;
  if(/图书|[上中下]院|教学|自习/.test(building.name))study.push({x,y});
  if(/餐饮|食堂/.test(building.name))publicPlaces.push({x,y})
 }
 publicPlaces.push(...study);
 const anchors={seat:study,bike:racks,umbrella:publicPlaces,elite:[]};
 function centered(p){
  const yaw=state.mode==='car'?state.camera.yaw:player.yaw;
  return (p.x-player.x)*sin(yaw)+(p.y-player.y)*cos(yaw)>distance(p,player)*.76
 }
 function create(kind,point,previous){
  const z=kind==='giver'?collision.floor(point.x,point.y):ground(point.x,point.y);
  if(z<0||actors.length>=170)return;
  const enemy=config.enemies[kind],palette=colors[kind],variant=Math.floor(random()*palette.length);
  // IDs 0–5 belong to peers and 16–69 to parked cars in the GPU pick buffer.
  while(actors.some(a=>a.id===sequence))sequence=sequence===249?80:sequence+1;
  const id=sequence;
  sequence=sequence===249?80:sequence+1;
  const home=point.node??snap(point);
  const actor={
   id,kind,x:point.x,y:point.y,z,yaw:previous?.yaw??random()*Math.PI*2,
   hp:previous?.hp??enemy?.hp??100,hostile:previous?.hostile??(!!enemy&&kind!=='seat'),
   color:palette[variant],variant,play:false,mode:kind==='bike'&&previous?.mounted?'bike':'walk',step:0,stride:0,fall:0,
   status:'Idle',timer:kind==='student'?random()*1.5:1+random()*2,
   home,node:home,from:null,destination:null,think:random()*.25,elapsed:0,
   cooldown:0,flinch:0,swing:0,stuck:0
  };
  if(kind==='elite')Object.assign(actor,{jacket:'elite',play:true,hostile:true,recoil:0});
  actors.push(actor);
  return actor
 }
 for(const quest of ['umbrella','bike','seat','patrol']){
  const point=sites[quest];
  // A hand-placed giver can stand next to a rack closer than the walking margin.
  const giver=create('giver',point) || create('giver',node(snap(point)));
  if(giver){
   const restYaw=bearing(giver,config.spawn);
   Object.assign(giver,config.contacts[quest],{quest,restYaw,yaw:restYaw,attention:true,think:0,
    engaged:false,reply:0,thanks:false,glance:0,tilt:0,eyeX:0,eyeY:0,blink:0,focusNear:0,
    smile:0,sayOpen:0,sayRound:0,brows:0})
  }
 }
 function restore(record){
  if(!record||!types.includes(record.kind))return;
  const {x,y,yaw,hp,hostile,kind}=record;
  if(![x,y,yaw,hp].every(Number.isFinite)||typeof hostile!=='boolean'||
     actors.filter(a=>a.kind===kind).length>=slots.filter(k=>k===kind).length||
     hp<=0||hp>config.enemies[kind].hp||distance(player,record)>recycle)return;
  return create(kind,collision.clearPost(record),record)
 }
 function replenish(initial=false){
  const wanted=slots.slice();
  for(let i=0;i<students;i++)wanted.push('student');
  for(const a of actors){
   const i=wanted.indexOf(a.kind);
   if(i>=0)wanted.splice(i,1)
  }
  if(!wanted.length)return;
  const points=[];
  for(const id of roads.main){
   const [x,y]=roads.nodes[id];
   if(Math.abs(player.x-x)>max||Math.abs(player.y-y)>max||!roads.edges[id].length)continue;
   const p={x,y,node:id},d=distance(player,p);
   if(d>max||d<(initial?10:min)||!initial&&centered(p))continue;
   p.d=d;points.push(p)
  }
  const local={};
  for(const kind of types)local[kind]=anchors[kind].filter(p=>distance(player,p)<max+90);
  // Prefer streets bordering a dining hall/library or an actual cycle rack.
  // The first group is present before the scene is shown, including a few
  // students close enough to talk to. Later arrivals stay outside the centre.
  let nearby=initial?5:0;
  for(const kind of wanted){
   const close=kind==='student'&&nearby>0;
   for(const p of points){
    let score=random()*30;
    if(kind==='elite')score+=Math.abs(p.d-54)*.66;
    else if(close)score+=p.d*2;
    else if(p.d<min)score+=150;
    if(local[kind]?.length){
     let best=Infinity;
     for(const anchor of local[kind])best=Math.min(best,(anchor.x-p.x)**2+(anchor.y-p.y)**2);
     score+=Math.sqrt(best)
    }
    p.score=score
   }
   points.sort((a,b)=>a.score-b.score);
   for(let index=0;index<points.length;){
    const p=points[index];
    if(kind==='elite'&&(p.d<min||distance(p,config.spawn)<34)){index++;continue}
    points.splice(index,1);
    if(actors.some(a=>distance(p,a)<(kind==='student'?2.1:6)))continue;
    if(create(kind,p)){
     if(close)nearby--;
     break
    }
   }
  }
 }
 if(Array.isArray(saved)){
  for(const record of saved.slice(0,enemies))restore(record)
 }else if(first&&enemies){
  const home=roads.snap(first);
  if(distance(player,node(home))<max)create('umbrella',{...node(home),node:home})
 }
 replenish(true);

 function change(a,status,seconds=0){
  a.status=status;a.timer=seconds;a.destination=null;a.stuck=0;a.think=0;
  if(status==='Patrol'||status==='Wander')a.node=snap(a)
 }
 function noise(point){
  for(const a of actors){
   if(a.kind!=='student'||distance(a,point)>23)continue;
   a.threat={x:point.x,y:point.y};
   change(a,'Flee',3+2*random())
  }
 }
 function hurt(a){
  if(!alive(a)||!types.includes(a.kind))return;
  a.flinch=.19;a.hostile=true;
  if(a.kind==='elite')a.cooldown=Math.max(a.cooldown,.63);
  if(a.kind==='bike')a.mode='bike';
  change(a,'Chase');
  noise(a)
 }
 function kill(a){
  a.hp=0;a.mode='walk';a.stride=0;a.swing=0;a.flinch=0;
  if(a.kind==='elite'){a.raise=a.recoil=0;rounds.length=0}
  change(a,'Dead',2.2);noise(a)
 }
 function dismiss(a){
  a.dismissed=true;a.hostile=false;a.threat={x:player.x,y:player.y};
  change(a,'Flee',7)
 }
 function target(kind){
  let match,gap=Infinity;
  for(const a of actors){
   if(!alive(a)||!(kind==='patrol'?types.includes(a.kind):kind===a.kind))continue;
   const d=distance(a,player);
   if(d<gap){gap=d;match=a}
  }
  return match
 }

 // Patrol and idle walks follow adjacent waypoints. A return takes the A*
 // route back to the home node when the direct way crosses a building.
 function nextNode(a){
  if(a.status==='Return'){
   const home=node(a.home);
   if(distance(a,home)<1.1){change(a,'Idle',2);return}
   if(clear(a,home))return home;
   const from=snap(a),path=roads.path(from,a.home);
   for(const [x,y] of path){
    if(distance(a,{x,y})>.66)return {x,y}
   }
   a.home=from;change(a,'Idle',1);return
  }
  const edges=roads.edges[a.node];
  let best=-Infinity,next;
  for(const [id] of edges){
   const p=node(id);
   let score=random();
   if(id===a.from&&edges.length>1)score-=2;
   if(a.kind!=='student'){
    const drift=distance(p,node(a.home));
    score-=drift>10?8:drift*.13
   }
   if(score>best){best=score;next=id}
  }
  if(next==null){change(a,'Idle',1);return}
  a.from=a.node;a.node=next;
  return node(next)
 }
 // Let the eyes lead the head, then turn the shoulders. Keep the original
 // stance for a distant passer-by. Angles are local, including at ±pi.
 const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x));
 const shortest=x=>atan2(sin(x),cos(x));
 function acknowledge(a,thanks=false){
  if(a.reply)return;
  a.reply=1.41;a.thanks=thanks
 }
 function attend(a,d,dt){
  a.elapsed+=dt;
  a.reply=Math.max(0,a.reply-dt);
  const phase=a.elapsed+a.id*1.817;
  const eye=(a.elapsed+2.459*a.id)%(3.079+(a.id%5)*.27);
  const lid=Math.min(1,Math.abs(eye-.112)/(eye<.112?.082:.137));
  a.blink=1-lid*lid*(3-2*lid);
  if(d>12&&!a.engaged&&!a.reply&&a.smile<.001&&Math.abs(shortest(a.restYaw-a.yaw))<.002)return;
  a.think-=dt;
  if(a.think<=0){
   a.engaged=d<(a.engaged?7.2:5.9)&&!!state.hp&&state.mode!=='car'&&Math.abs(player.z-a.z)<1.85&&
    !state.arena?.obscures({x:a.x,y:a.y,z:a.z+1.5},player)&&clear(a,player);
   a.think=.145
  }
  const near=a.engaged&&d>.1;
  const target=near?bearing(a,player):a.restYaw;
  const angle=shortest(target-a.yaw);
  a.yaw+=clamp(angle*(1-Math.exp(-dt*(near?3.7:1.8))),dt*(near?3.21:1.17));
  const offset=shortest(target-a.yaw);
  const t=1.41-a.reply;
  const nod=t>.17&&t<.92?sin((t-.17)*Math.PI/.75)**2:0;
  const cue=Math.min(1,t*6,a.reply*2.4);
  const glance=near?clamp(offset,.64):.13*sin(phase*1.26)+.086*sin(phase*.85);
  const pitch=near?clamp(atan2(a.z+1.623*a.scale-player.z-1.66-(state.interiors?.eyeOffset||0),d),.297):
   .036+.035*cos(phase*.98);
  const follow=1-Math.exp(-dt*8.1),snap=1-Math.exp(-dt*25);
  a.glance+=(glance-a.glance)*follow;
  a.tilt+=(pitch+(a.thanks?.233:.155)*nod-a.tilt)*follow;
  a.eyeX+=(clamp((near?offset:glance)-a.glance,.37)-a.eyeX)*snap;
  a.eyeY+=(clamp(pitch-a.tilt,.21)-a.eyeY)*snap;
  a.smile+=((near?.165:0)+cue*(a.thanks?.795:.467)-a.smile)*follow;
  a.brows=cue*(.29+.49*nod)
 }
 // Ranged encounters are local to the campaign. Recheck cover before firing,
 // then sweep a free-moving pulse along its original course, even on long frames.
 function exposed(){
  if(state.game!=='world'||!state.hp||state.mode!=='walk'||state.vehicle!=null||
     state.interiors?.inside||state.interiors?.seated||state.interiors?.handsBusy||
     distance(player,config.spawn)<16)return false;
  // Movement happens before the room transition is committed this frame.
  const s=state.interiors?.scene;
  if(!s)return true;
  const p=s.site.local(player.x,player.y,player.z);
  return !s.ground(p.x,p.y,p.z)?.inside
 }
 function cover(x,y,z,owner){
  // Use the same building, parked vehicle, tree and prop footprints as walking.
  const floor=ground(x,y);
  if(floor<0||floor>z-.09)return true;
  for(const person of actors){
   if(person===owner||!alive(person)||Math.abs(person.x-x)>.4||Math.abs(person.y-y)>.4)continue;
   if(z>person.z&&z<person.z+1.85&&hypot(person.x-x,person.y-y)<.35)return true
  }
  return false
 }
 function sight(a,d){
  if(Math.abs(a.z-player.z)>2.3||state.arena?.obscures({x:a.x,y:a.y,z:a.z+1.42},player))return false;
  const n=Math.ceil(d/.21);
  for(let i=1;i<n;i++){
   const t=i/n;
   if(cover(a.x+t*(player.x-a.x),a.y+t*(player.y-a.y),a.z+1.42+t*(player.z-a.z-.26),a))return false
  }
  return true
 }
 function shoot(a,d){
  const yaw=a.yaw,s=sin(yaw),c=cos(yaw),reach=Math.min(.89,d*.42);
  const x=a.x+reach*s+.085*c,y=a.y+reach*c-.085*s,z=a.z+1.42;
  const length=hypot(player.x-x,player.y-y)||1;
  rounds.push({owner:a,x,y,z,ax:x,ay:y,az:z,age:0,left:elite.range-reach,
   dx:(player.x-x)/length,dy:(player.y-y)/length,dz:(player.z+1.16-z)/length});
  a.recoil=.21;a.cooldown=elite.cooldown;
  change(a,'Attack');
  signal?.(a,true);noise(a)
 }
 function advanceRounds(dt){
  if(!rounds.length)return;
  if(!exposed()){rounds.length=0;return}
  for(let i=rounds.length-1;i>=0;i--){
   const r=rounds[i];
   r.age+=dt;
   let travel=Math.min(r.left,dt*elite.projectileSpeed);
   while(travel>0){
    const step=Math.min(travel,.14);
    travel-=step;r.left-=step;
    r.x+=r.dx*step;r.y+=r.dy*step;r.z+=r.dz*step;
    if(cover(r.x,r.y,r.z,r.owner)){r.left=0;break}
    if(r.z>player.z+.06&&r.z<player.z+1.79&&hypot(r.x-player.x,r.y-player.y)<.39){
     r.left=0;attack(r.owner);break
    }
   }
   if(r.left<.001)rounds.splice(i,1)
  }
 }
 function engage(a,d){
  const active=a.status==='Aim'||a.status==='Attack'||a.status==='Chase';
  if(d>(active?elite.range+7:elite.detect)||distance(a,node(a.home))>45||!exposed()||!sight(a,d)){
   if(active){change(a,'Return');return true}
   return false
  }
  a.yaw=bearing(a,player);
  if(d>elite.range){
   if(a.status!=='Chase')change(a,'Chase');
  }else if(a.status==='Aim'){
   if(a.timer<=0)shoot(a,d)
  }else if(a.cooldown<=0&&!a.flinch){
   change(a,'Aim',elite.windup);
   signal?.(a,false)
  }else if(a.status!=='Attack')change(a,'Attack');
  return true
 }
 function think(a,d){
  if(a.dismissed)return;
  const enemy=config.enemies[a.kind];
  if(a.kind==='elite'){
   if(engage(a,d))return
  }else if(enemy&&a.hostile){
   const {range,detect}=enemy;
   const near=state.hp>0&&state.mode!=='car'&&
    (d<=range||!state.arena?.obscures({x:a.x,y:a.y,z:a.z+1.45},player));
   if(a.status==='Chase'||a.status==='Attack'){
    if(!near||d>detect*2.1||distance(a,node(a.home))>65){
     change(a,'Return');return
    }
    if(d<=range&&Math.abs(a.z-player.z)<1.75&&clear(a,player)){
     if(a.status!=='Attack')change(a,'Attack');
     a.yaw=bearing(a,player);
     if(a.cooldown<=0){
      a.swing=.31;a.cooldown=enemy.cooldown;
      attack(a);noise(a)
     }
    }else if(a.status!=='Chase')change(a,'Chase');
    return
   }
   if(a.status==='Alert'){
    a.yaw=bearing(a,player);
    if(a.timer<=0){
     if(a.kind==='bike')a.mode='bike';
     change(a,a.kind==='seat'?'Chase':'Flee',5)
    }
    return
   }
   if(a.status==='Flee'){
    if((near&&d<range+.55)||a.stuck>.65)change(a,'Chase');
    else if(!near||d>detect*1.55||a.timer<=0)change(a,'Return');
    return
   }
   if(near&&d<detect&&distance(a,node(a.home))<45&&clear(a,player)){
    change(a,'Alert',.48);return
   }
  }
  if(a.status==='Flee'){
   if(a.timer<=0)change(a,'Wander');
   return
  }
  if(a.status==='Idle'&&a.timer<=0&&a.kind!=='seat'){
   change(a,enemy?'Patrol':'Wander')
  }
  if(a.status==='Wander'||a.status==='Patrol'||a.status==='Return'){
   if(a.destination&&distance(a,a.destination)<.45){
    a.destination=null;
    if(a.status!=='Return'&&random()<(enemy ? .64 : .22)){
     change(a,'Idle',1+3*random());return
    }
   }
   if(!a.destination)a.destination=nextNode(a)
  }
 }
 function move(a,dt){
  const flee=a.status==='Flee',chase=a.status==='Chase';
  const goal=flee?(a.threat||player):chase?player:a.destination;
  if(!goal)return 0;
  const enemy=config.enemies[a.kind];
  const cruise=a.kind==='student'?studentSpeed:a.mode==='bike'?2.1:1.37;
  const speed=flee||chase?enemy?.speed||4.3:cruise;
  const yaw=bearing(a,goal)+(flee?Math.PI:0);
  let remaining=flee?speed*dt:Math.min(speed*dt,distance(a,goal)),moved=0;
  // Subdivide long ticks before checking terrain and slide to either side of
  // a wall. No catch-up tick or stuck recovery may teleport through an edge.
  while(remaining>.001){
   const step=Math.min(.23,remaining);
   let success=false;
   for(const offset of [0,.63,-.63,1.39,-1.39]){
    const angle=yaw+offset,x=a.x+step*sin(angle),y=a.y+step*cos(angle);
    const z=ground(x,y);
    if(z<0||Math.abs(z-a.z)>.4)continue;
    if((x-player.x)**2+(y-player.y)**2<.58**2&&distance(a,player)>.58)continue;
    const crowded=actors.some(b=>b!==a&&b.hp&&(x-b.x)**2+(y-b.y)**2<.48**2&&
     (x-b.x)**2+(y-b.y)**2<(a.x-b.x)**2+(a.y-b.y)**2);
    if(crowded)continue;
    a.x=x;a.y=y;a.z=z;a.yaw=angle;moved+=step;
    success=true;break
   }
   if(!success)break;
   remaining-=step
  }
  if(moved<dt*.4||!flee&&distance(a,goal)>.55&&Math.abs(a.yaw-yaw)>1.3)a.stuck+=dt;
  else a.stuck=0;
  if(a.stuck>1.2&&!a.dismissed){
   if(chase)change(a,'Return');
   else{
    const blocked=a.node;
    change(a,'Idle',.35);a.from=blocked
   }
  }
  return moved
 }
 function update(dt){
  if(dt<=0)return;
  spawnIn-=dt;
  advanceRounds(dt);
  for(let i=actors.length-1;i>=0;i--){
   const a=actors[i],d=distance(player,a);
   if(a.kind==='giver'){attend(a,d,dt);continue}
   a.timer-=dt;
   if(d>recycle||!alive(a)&&a.timer<=0){
    actors.splice(i,1);continue
   }
   if(!a.hp){a.fall=Math.min(1,a.fall+dt*1.8);continue}
   a.cooldown-=dt;a.flinch=Math.max(0,a.flinch-dt);a.swing=Math.max(0,a.swing-dt);
   if(a.kind==='elite')a.recoil=Math.max(0,a.recoil-dt);
   a.think-=dt;a.elapsed+=dt;
   if(a.think<=0){
    think(a,d);
    a.think=a.status==='Aim'?Math.min(.09,a.timer):d<25 ? .11 : d<65 ? .33 : .86
   }
   if(a.kind==='elite'){
    const raised=a.status==='Aim'||a.recoil>0;
    a.raise=Math.max(0,Math.min(1,(a.raise||0)+(raised?3.6:-5)*dt))
   }
   if(a.elapsed<(d<45 ? 0 : d<90 ? .14 : .42))continue;
   const moved=move(a,a.elapsed);
   a.stride=Math.min(1,moved/a.elapsed*.52);
   a.step+=moved*4.62;a.elapsed=0
  }
  if(spawnIn<=0){replenish();spawnIn=1}
 }
 function snapshot(){
  return actors.filter(a=>alive(a)&&types.includes(a.kind)).map(({kind,x,y,yaw,hp,hostile,mode})=>
   ({kind,x,y,yaw,hp,hostile,mounted:mode==='bike'}))
 }
 function clearAll(){
  actors.length=rounds.length=0;props.clear();
  if(state.npcs===actors)delete state.npcs
 }
 return {actors,rounds,update,acknowledge,noise,hurt,kill,dismiss,target,snapshot,clear:clearAll,
  get aiming(){
   if(state.hp&&state.mode==='walk'&&!state.interiors?.inside)
    return actors.find(a=>a.kind==='elite'&&a.status==='Aim'&&alive(a))
  }
 }
};
