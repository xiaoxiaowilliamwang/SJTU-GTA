// Real Minhang terrain, spatial props, parking and pedestrian graph. The player
// and the shooter are placed on a clear stretch for repeatable timing checks.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {box,vehicleSpawns,carClearance,net,state,player,collision}=require('./road_fixture.cjs');
for(const name of ['tiles','world-config','npc','arena','progress'])
 vm.runInContext(fs.readFileSync('web/'+name+'.js','utf8'),box);
vm.runInContext('window.seed=7353;Math.random=()=>((window.seed=Math.imul(window.seed,1664525)+1013904223>>>0)/4294967296)',box);
const {WorldConfig:config,createNPCs,createArena,createProgress}=box.window;
const rules=config.enemies.elite;
const base={x:-397,y:-415,yaw:1.45};
const {sin,cos,hypot}=Math;
function offset(m,side=0){
 const x=base.x+m*sin(base.yaw)+side*cos(base.yaw),y=base.y+m*cos(base.yaw)-side*sin(base.yaw);
 return {x,y,z:collision.floor(x,y)}
}
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function setup(hz=60,saved){
 Object.assign(state,{mode:'walk',game:'world',pulse:true,vehicle:null,hp:100,interiors:null,
   cars:vehicleSpawns.map((v,id)=>({id,...v,hp:100,driver:null}))});
 Object.assign(player,config.spawn,saved?offset(12):{});
 createArena(state,collision);
 const hits=[],signals=[];
 let time=0;
 const sim=createNPCs({state,net,collision,carClearance,config,sites:config.sites,saved,
  signal(actor,fired){signals.push({time,fired})},
  attack(actor){if(actor.kind==='elite')hits.push(time)}
 });
 const elites=()=>sim.actors.filter(a=>a.kind==='elite'),a=elites()[0];
 assert.equal(elites().length,1);
 assert.equal(sim.actors.length,38);
 assert.equal(new Set(sim.actors.map(x=>x.id)).size,38);
 for(const kind of ['umbrella','bike','seat'])assert.equal(sim.actors.filter(x=>x.kind===kind).length,3);
 if(!saved){
  assert.ok(dist(player,a)>=config.population.min);
  assert.equal(a.hp,rules.hp);
  assert.ok(dist(player,sim.target('umbrella'))<40);
 }
 function start(d=12){
  const pos=offset(0),home=net.walk.snap([pos.x,pos.y]);
  Object.assign(a,pos,{home,node:home,yaw:base.yaw,think:0,destination:null,status:'Idle'});
  Object.assign(player,offset(d));
  for(const actor of sim.actors)if(actor!==a)actor.think=100;
 }
 function run(seconds,each){
  for(let i=0;i<Math.round(seconds*hz);i++){
   each?.(i);time+=1/hz;sim.update(1/hz);
   assert.ok(sim.rounds.length<=1);
  }
 }
 return {sim,a,hits,signals,start,run,elites}
}

for(const hz of [10,15,30,60,120]){
 const {sim,a,hits,signals,start,run}=setup(hz);
 start();run(1);
 assert.equal(sim.aiming,a);
 assert.equal(a.raise,1);
 assert.equal(hits.length,0);
 run(1.25);
 assert.equal(hits.length,1);
 assert.deepEqual(signals.map(s=>s.fired),[false,true]);
 assert.ok(signals[1].time-signals[0].time>=rules.windup-.0001);
 assert.ok(hits[0]>signals[1].time+.29 && hits[0]<signals[1].time+.62);
 run(4);
 assert.equal(hits.length,2);
 assert.ok(hits[1]-hits[0]>=rules.cooldown+rules.windup-.0001);
 const dodge=setup(hz);
 dodge.start();
 let moved=0;
 dodge.run(3,()=>{
  if(dodge.sim.rounds.length){
   moved+=4.1/hz;
   Object.assign(player,offset(12,moved))
  }
 });
 assert.ok(moved>1);
 assert.equal(dodge.hits.length,0);
 console.log(hz+' Hz', 'warning',signals[0].time.toFixed(2),'fired',signals[1].time.toFixed(2),
  'hit',hits[0].toFixed(2),'sidestep safe');
}

// Cover at acquisition, during the tell and after the shot has left the muzzle.
for(const at of [0,.8,1.46]){
 for(const block of ['car','wall','inside','vehicle','bystander','death','seat','off']){
  const {sim,a,hits,signals,start,run}=setup();
  start();run(at);
  if(at>1.4)assert.equal(sim.rounds.length,1);
  const between=offset(7.5);
  if(block==='car')state.cars.push({...between,yaw:0,driver:null,hp:100,play:true});
  if(block==='wall'){
   const floor=collision.floor;
   collision.floor=function(x,y){return Math.abs(x-between.x)<.17?-1:floor.call(this,x,y)};
   try{run(1.7)}finally{collision.floor=floor}
  }else{
   if(block==='inside')state.interiors={inside:true};
   if(block==='vehicle')state.mode='car';
   if(block==='death')state.hp=0;
   if(block==='seat')state.interiors={seated:true};
   if(block==='off')state.game='multi';
   if(block==='bystander')Object.assign(sim.actors.find(a=>a.kind==='student'),between);
   run(1.7)
  }
  assert.equal(hits.length,0,block+' at '+at);
  assert.equal(signals.filter(t=>t.fired).length,at>1.4?1:0,block);
  assert.equal(sim.rounds.length,0);
  assert.notEqual(sim.aiming,a);
 }
}
{
 const {sim,hits,signals,start,run}=setup();
 start();run(.85);
 state.arena.effects.push({...offset(6),item:3,t:3});
 run(2);assert.equal(sim.aiming,undefined);
 assert.equal(signals.length,1);assert.equal(hits.length,0);
 state.arena.effects.length=0;
 run(2.6);assert.equal(hits.length,1)
}
{
 const {sim,a,hits,signals,start,run,elites}=setup();
 start();run(.9);
 a.hp-=25;sim.hurt(a);run(.57);
 assert.equal(signals.length,1);assert.equal(sim.aiming,undefined);
 const memory=sim.snapshot();
 assert.equal(memory.length,10);
 run(1.7);assert.equal(signals.length,3);
 assert.equal(sim.rounds.length,1);
 sim.kill(a);run(.3);
 assert.equal(hits.length,0);
 assert.equal(sim.rounds.length,0);
 run(4);
 assert.equal(elites().length,1);assert.notEqual(elites()[0],a);
 assert.ok(dist(player,elites()[0])>=config.population.min-5);
 sim.clear();assert.equal(state.npcs,undefined);
 const restored=setup(60,memory);
 assert.equal(restored.a.hp,rules.hp-25);
 assert.equal(restored.sim.rounds.length,0);
 assert.equal(restored.sim.aiming,undefined);
 // One old umbrella slot is now reserved for the new role. All three
 // kinds required by existing quests are still available.
 const old=memory.map(x=>x.kind==='elite'?{...x,kind:'umbrella',hp:50}:x);
 setup(60,old);
 const bad=memory.map(()=>memory.find(x=>x.kind==='elite'));
 setup(60,bad);
}
{
 const progress=createProgress();
 const {data}=progress;
 assert.ok(progress.accept('patrol'));
 const cash=data.money,rep=data.rep;
 assert.ok(progress.defeat('elite'));
 assert.equal(data.kills,1);
 assert.ok(data.money>=cash+rules.min && data.money<=cash+rules.max);
 assert.equal(data.rep,rep+rules.rep);
 assert.equal(progress.loot('elite'),null);
 assert.equal(data.quests.patrol.count,1);
}
console.log('Elite encounter timing, cover, interruption, smoke, saves, rewards and repopulation passed.');
