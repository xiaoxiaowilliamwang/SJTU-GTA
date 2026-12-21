const assert=require('node:assert/strict');
const {els,combatSpawns,canBoardCar,carClearance,vehicleOverlap,player,nav,preview,collision,d,dist,state,places,teleport,change,keys,control,cam,drive,rates,setRate,turn,net,pos,getRoads,mount}=require('./road_fixture.cjs');
const find=id=>places.find(o=>o.f.id===id);
const home='welcome11',upper='r17362243',library='w279301643',south='w154260410',east='w279490034',third='w279301641';
const sample=[upper,library,south,east,third,'w279301638','w279302450','w219751253','sjtu300','w1467754477','w160630448'];

// Reuse the exact controller, network and collision geometry in web/app.js.
function origin(){
 change('walk');teleport(find(home));const start=pos();
 player.yaw=-1.9211854519438951;
 mount();
 assert.equal(state.mode,'car');
 assert.ok(dist(pos(),start)<2);
}
function hold(seconds,...codes){
 codes.forEach(c=>keys.add(c));
 const n=Math.round(seconds*60);
 for(let i=0;i<n;i++)control.update(1/60);
 keys.clear()
}
function travel(mode,rate){
 origin();
 const start=pos(),yaw=player.yaw;
 if(mode!=='car')change(mode);
 player.yaw=yaw;setRate(rate);hold(1,'KeyW');
 return dist(start,pos())
}
for(const mode of ['walk','bike','fly']){
 const base=travel(mode,1);
 assert.ok(base>.5,mode+' failed to move');
 for(const ratio of [.25,.5,1.65,2,3]){
  const measured=travel(mode,ratio)/base;
  assert.ok(Math.abs(measured-ratio)<.01,mode+' ratio '+measured);
 }
 setRate(1);
}
const manualRuns=[1,30,90].map(followSpeed=>{
 origin();setRate(followSpeed);const start=pos();
 hold(5,'KeyW');
 assert.ok(drive.speed*3.6>45,'manual car accelerates beyond the former limit');
 const measured={speed:drive.speed,distance:dist(start,pos())};
 setRate(1);
 assert.equal(drive.speed,measured.speed,'changing the follow speed leaves manual speed alone');
 return measured
});
assert.deepEqual(manualRuns[0],manualRuns[1]);
assert.deepEqual(manualRuns[1],manualRuns[2]);
origin();hold(4,'KeyW');const regularSpeed=drive.speed;
origin();hold(4,'KeyW','ShiftLeft');
assert.ok(drive.speed>regularSpeed&&drive.speed*3.6>55,'Shift adds acceleration');
hold(2.5,'Space');assert.equal(drive.speed,0,'braking from elevated speed');
origin();hold(4,'KeyS');
assert.ok(drive.speed< -3.6,'reverse responds to throttle and drag');
origin();setRate(30);
const roads=getRoads(),heading=player.yaw;
assert.ok(roads.lanes.length>6000);
assert.equal(combatSpawns.length,27);
assert.equal(combatSpawns.filter(car=>car.lot).length,20);
assert.ok(2*combatSpawns.length+16<255,'vehicles fit the scene pick buffer');
// A legal centre alone can leave one axle sunk in a step or hanging
// in the air. Probe bumpers, wheel rows and mirrors at every fixed spawn.
for(const {x,y,z,yaw} of combatSpawns){
 for(const u of [-2.37,-1.44,0,1.44,2.37])for(const v of [-1.08,-.88,0,.88,1.08]){
  const foot=collision.floor(x+u*Math.sin(yaw)+v*Math.cos(yaw),y+u*Math.cos(yaw)-v*Math.sin(yaw));
  assert.ok(foot>=0&&Math.abs(z-foot)<.06,'vehicle suspended at '+[x,y,u,v,foot,z])
 }
}
assert.equal(roads.ground(288,309,0),-1,'old library spawn overlapped a stair');
assert.ok(collision.floor(288,309)>0,'pedestrians still use the three treads');
for(const car of combatSpawns.filter(car=>!car.lot)){
 assert.ok(roads.ground(car.x,car.y,car.yaw)>=0,'interactive car has ground clearance');
 assert.ok(roads.ground(car.x+5*Math.sin(car.yaw),car.y+5*Math.cos(car.yaw),car.yaw)>=0,'car can pull away');
 assert.ok([-1,1].some(side=>{
  const x=car.x+side*1.65*Math.cos(car.yaw),y=car.y-side*1.65*Math.sin(car.yaw),z=collision.floor(x,y);
  return z>=0&&canBoardCar({x,y,z},car)
 }),'walk-up access to parked car')
}
for(const car of combatSpawns.filter(car=>car.lot)){
 const {x,y,yaw,lot}=car,s=Math.sin(yaw),c=Math.cos(yaw);
 const others=combatSpawns.filter(other=>other!==car);
 const clear=(X,Y,heading)=>roads.ground(X,Y,heading)>=0&&
  !others.some(other=>vehicleOverlap({x:X,y:Y,yaw:heading},other));
 for(let i=0;i<=30;i++){
  assert.ok(clear(x+.2*i*s,y+.2*i*c,yaw),lot+' parking aisle is blocked')
 }
 assert.ok([-1,1].some(side=>{
  const X=x+side*1.58*c,Y=y-side*1.58*s,z=collision.floor(X,Y),foot={x:X,y:Y,z};
  return z>=0&&canBoardCar(foot,car)&&others.every(other=>carClearance(other,foot)>=0)
 }),lot+' has no clear boarding side');
 assert.ok([-1,1].some(side=>{
  for(let angle=0;angle<=Math.PI/2;angle+=.09){
   const u=6+4.4*Math.sin(angle),v=side*4.4*(1-Math.cos(angle));
   if(!clear(x+u*s+v*c,y+u*c-v*s,yaw+side*angle))return false
  }
  return true
 }),lot+' has no clear turn out of the bay')
}
assert.equal(roads.floor(317.005,-175.319,.3538),-1,'keep car routing off the forecourt');
assert.ok(roads.ground(317.005,-175.319,.3538)>=0,'free drive on the East Upper forecourt');
const byId=new Map(d.roads.map(r=>[r.id,r]));
for(const [a,b,forward,backward,id] of d.navigation.links){
 if(!((forward|backward)&4))continue;
 const r=byId.get(id);
 assert.ok(r.width>=4&&['service','residential','secondary','living_street'].includes(r.kind),id);
 for(const key of ['access','motorcar','vehicle','motor_vehicle'])assert.ok(!['private','no'].includes(r.tags[key]),id);
 if(r.tags.oneway==='yes')assert.ok(!(backward&4));
 if(r.tags.oneway==='-1')assert.ok(!(forward&4))
}
turn(1.2,.2);assert.equal(player.yaw,heading);
assert.ok(Math.abs(cam.view().yaw-heading-1.2)<1e-5);
hold(1.5,'KeyW');assert.ok(drive.speed>4&&drive.speed<5);
hold(.75,'Space');assert.equal(drive.speed,0);assert.ok(drive.braking);
const odometer=drive.distance;
hold(.7,'KeyS');assert.ok(drive.speed<0&&drive.distance<odometer);
hold(.6,'Space');assert.equal(drive.speed,0);
hold(.82,'KeyW','KeyD');assert.ok(drive.steer>0&&player.yaw>heading);
hold(.5,'KeyW');assert.equal(drive.steer,0);
setRate(30);hold(6,'KeyW','KeyD');
assert.ok(roads.ground(...pos(),player.yaw)>=0);
change('bike');assert.equal(drive.speed,0);assert.equal(drive.steer,0);
assert.equal(rates.bike,1);assert.equal(rates.car,30);
for(const mode of ['car','bike']){
 origin();player.yaw=0;if(mode==='car')mount();else change(mode);
 const start=pos();
 assert.ok(roads.paved(...start));
 hold(3,'KeyW');
 assert.ok(dist(start,pos())>10&&!roads.paved(...pos()),mode+' must cross the road edge');
 change('walk');Object.assign(player,{x:-400,y:-420,yaw:0});
 if(mode==='car')mount();else change(mode);
 assert.equal(dist(pos(),[-400,-420]),0,mode+' must start in place on grass');
 hold(3,'KeyW');
 assert.ok(player.y>-410,mode+' must move freely on grass');
 hold(1,'Space');
 const stop=pos();
 hold(1,'KeyS');
 assert.ok(player.y<stop[1]-.5,mode+' can back out');
 if(mode==='bike'){
  hold(1,'Space');const before=pos();
  hold(1,'KeyD');assert.ok(player.yaw>1&&dist(before,pos())===0,'turn a stopped bike')
 }
 change('walk');Object.assign(player,{x:-448,y:-371,yaw:.081});
 if(mode==='car')mount();else change(mode);
 hold(3,'KeyW');
 assert.ok(player.y<-366&&collision.floor(...pos())>=0,mode+' must stop at the lake')
}
assert.equal(roads.ground(-448,-295,0),-1,'lake');
assert.equal(roads.ground(-421.09,-411.341,0),-1,'eagle monument');
assert.equal(roads.ground(10000,10000,0),-1,'outside world');
origin();
const start=pos(),yaw=player.yaw;
let boundary=0;
while(boundary<150&&roads.ground(start[0]+boundary*Math.sin(yaw),start[1]+boundary*Math.cos(yaw),yaw)>=0)
 boundary+=.1;
assert.ok(boundary>30&&boundary<150,'fixture has room to accelerate before an obstacle');
hold(5,'KeyW','ShiftLeft');assert.ok(drive.speed*3.6>65);
hold(6,'KeyW','ShiftLeft');
assert.equal(drive.speed,0,'fast car stops at an obstacle');
assert.ok(Math.abs(dist(start,pos())-boundary)<.5,'substeps keep the car on the near side of the obstacle');

let passed=0;
for(const id of sample){
 origin();setRate(6);
 const goal=find(id);
 nav.start(goal);
 assert.ok(state.route.length>1,goal.name+' no car route');
 const target=state.route.at(-1),slow=els.get('eta').textContent;
 assert.ok(dist(target,goal.f.roadPoint||goal.target)<110,goal.name+' distant endpoint');
 preview.toggle();assert.ok(preview.active,goal.name+' no automatic follow');
 preview.advance(.05);assert.equal(drive.speed,6/3.6);
 setRate(72);assert.equal(rates.car,72);assert.notEqual(els.get('eta').textContent,slow);
 preview.advance(.05);assert.equal(drive.speed,72/3.6);
 for(let i=0;preview.active&&i<500;i++){
  const start=pos();
  preview.advance(.65);
  assert.ok(dist(start,pos())<=.65*72/3.6+.0001,goal.name+' auto speed')
 }
 assert.ok(!preview.active&&dist(pos(),target)<.05,goal.name+' missed endpoint');
 assert.equal(drive.speed,0);
 passed++;
}
console.log({speedModes:4,carLinks:roads.lanes.length,autoRoutes:passed,routeCuts:roads.closed.size});
