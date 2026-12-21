// Walk the live navigation graph using the same collision and arrival
// logic as the page. Check every final approach in ten-centimetre steps.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('web/app.js','utf8'),els=new Map();
const doc={getElementById(id){
 if(!els.has(id))els.set(id,{textContent:'',style:{},hidden:false,setAttribute(){}});
 return els.get(id)
},addEventListener(){},querySelectorAll(){return []}};
const box={URLSearchParams,window:{},location:{search:''},document:doc,performance,setTimeout(){},clearTimeout(){},console};
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+app.slice(app.indexOf('const $='),app.indexOf('class CameraController'))+'\nthis.out={player,nav,preview,collision,d,dist,state,places,teleport,change,keys,control:new PlayerController}}catch(e){throw e}',box);
const {player,nav,preview,collision,d,dist,state,places,teleport,change,keys,control}=box.out;
let report=[];
for(const id of ['south13-gym','w154260410','w279490034','east13-island','east13-stage','w157184431']){
 const dest=places.find(o=>o.f.id===id);
 assert.ok(dest,id);
 teleport(dest);
 const shot=Object.values(d.views12).find(s=>s.place===id);
 assert.ok(dist([player.x,player.y],shot.pose)<.05,id);
 for(const start of ['sjtu300','w279301643']){
  teleport(places.find(o=>o.f.id===start));change('walk');nav.start(dest);
  const route=state.route;
  assert.ok(route.length&&dist(route.at(-1),dest.target)<.001,id+' missed entry');
  let steps=0,h=collision.floor(...route[0]),maxChange=0;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],n=Math.ceil(10*dist(a,b));
   for(let j=1;j<=n;j++){
    const p=a.map((x,k)=>x+(b[k]-x)*j/n),height=collision.floor(...p);
    assert.ok(height>=0,id+' blocked at '+p);
    maxChange=Math.max(maxChange,Math.abs(h-height));h=height;
    steps++;
   }
  }
  assert.ok(maxChange<.18,id+' step '+maxChange);
  report.push({destination:dest.name,origin:start,samples:steps,maxStepMm:Math.round(maxChange*1000)});
  // Automatic following starts only on the road. Arrival cameras can be well away from it.
  [player.x,player.y,player.z]=collision.land(...route[0]);nav.calc();preview.toggle();
  assert.ok(preview.active,'follow not available on road '+start);
  for(let i=0;preview.active&&i<2800;i++)preview.advance(1);
  const delta=dist([player.x,player.y],dest.target);
  assert.ok(delta<.5,id+' '+start+' '+delta+' '+doc.getElementById('eta').textContent)
 }
}
console.table(report)

// Independent references from courts10.LOC[10] and south13.podium_frame(T).
// The long local axis points south. A negative depth faces the track.
const c=Math.cos(.2172426),s=Math.sin(.2172426);
const T=(x,y)=>[-97.3628+c*x-s*y,-282.7132+s*x+c*y];
const podium=(u,v)=>T(50.776+v,-1.831-u);
const deck=.934,half=7.91,depth=2.956,tread=.356,steps=6;
const rise=(deck-.012)/steps,approach=half+steps*tread+.62;
function cross(a,b,label){
 // Simulate pressing W in the page rather than snapping to each tread.
 nav.stop();change('walk');
 const ground=collision.floor(...a);
 assert.ok(ground>=0,label+' blocked approach');
 Object.assign(player,{x:a[0],y:a[1],z:ground,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])});
 const levels=[ground],frames=Math.round(dist(a,b)*60/1.85);
 keys.add('KeyW');
 for(let i=0;i<frames;i++){
  control.update(1/60);
  const z=collision.floor(player.x,player.y);
  assert.ok(z>=0,label+' entered an obstacle');
  if(z!==levels.at(-1)){
   assert.ok(Math.abs(z-levels.at(-1))<.18,label+' abrupt height change');
   levels.push(z);
  }
 }
 keys.clear();
 for(let i=0;i<30;i++)control.update(1/60);
 assert.ok(dist([player.x,player.y],b)<.025,label+' failed to cross');
 assert.ok(Math.abs(player.z-levels.at(-1))<.001,label+' did not land');
 return levels;
}
for(const direction of [-1,1]){
 for(const v of [-1,0,1]){
  const label='podium '+direction+' offset '+v;
  const levels=cross(podium(-direction*approach,v),podium(direction*approach,v),label);
  assert.equal(levels.length,2*steps+1,label+' missing tread');
  for(let i=1;i<levels.length-1;i++){
   const expected=.012+rise*Math.min(i,2*steps-i);
   assert.ok(Math.abs(levels[i]-expected)<.001,label+' tread '+i+' at '+levels[i]);
  }
 }
}
for(let u=-half+.2;u<half;u+=.1){
 for(const v of [-depth,depth-.087]){
  assert.ok(collision.floor(...podium(u,v))<0,'open podium wall '+[u,v]);
  // The two side returns have solid parapets outside each stair opening.
  if(Math.abs(u)<half-.4)
   assert.ok(Math.abs(collision.floor(...podium(u,v*.75))-deck)<.001,'blocked deck '+[u,v]);
 }
}
const bars=[[50.75,14.43],[50.63,18.74],[50.495,22.98],[50.333,27.23],[50.192,31.53],
 [50.067,35.75],[49.898,39.928],[49.776,44.12],[49.618,48.106],[49.483,51.981]];
for(const [x,y] of bars){
 const post=.5*1.957;
 for(const sign of [-1,1]){
  const p=T(x-sign*post*Math.sin(.0331),y+sign*post*Math.cos(.0331));
  assert.ok(collision.floor(...p)<0,'missing upright '+[x,y,sign]);
 }
 cross(T(x-1,y),T(x+1,y),'under bar '+[x,y]);
}
console.log({podiumCrossings:6,stepsPerEnd:steps,barCrossings:bars.length,blockedPosts:2*bars.length});

// Walking between the two foreground pits, behind the exhibition rails
// and through the unoccupied East Upper forecourt must remain possible.
function localFrame(x,y,theta){
 const c=Math.cos(theta),s=Math.sin(theta);
 return (u,v)=>[x+u*c-v*s,y+u*s+v*c];
}
const square=localFrame(46.31,-39.364,.355),upper=localFrame(317.005,-175.319,.35380342);
for(const [x,y] of [[-38.3,-42.4],[-38.3,-54.2],[-14.4,-47.6],[-4.1,-53.5]]){
 // A seated person would touch any of the four boards. The path
 // beyond each board should still be clear.
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  assert.ok(collision.floor(...square(x+1.04*dx,y+1.04*dy))<0,'missing seat '+[x,y]);
  assert.ok(collision.floor(...square(x+1.8*dx,y+1.8*dy))>0,'blocked seat approach '+[x,y]);
 }
}
for(const [x,y] of [[-25.03,-66.57],[-18.16,-66.63]]){
 assert.ok(collision.floor(...square(x,y))<0,'missing bench '+[x,y]);
 assert.ok(collision.floor(...square(x,y+.9))>=0,'blocked bench approach '+[x,y]);
}
cross(square(-10,-38.53),square(-10,-60.26),'east plaza');
cross(square(-27,-65.47),square(-15,-65.47),'fence-side walk');
cross(upper(-.55,-24.09),upper(-.55,24.25),'east upper north-south');
cross(upper(-8.4,3.21),upper(9.91,3.21),'east upper clear box');
console.log({surrounds:4,benches:2,plazaWalks:2,forecourtWalks:2});
