// Exercise the same floor sampler, land offsets and route planner as the standalone file.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const box={URLSearchParams,window:{},location:{search:''},document:{getElementById:()=>null}};
const app=fs.readFileSync('web/app.js','utf8');
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+app.slice(app.indexOf('const $='),app.indexOf('let chosen='))+'\nthis.out={net,collision,d,dist,places}}catch(e){throw e}',box);
const {net,collision,d,dist,places}=box.out;
let maxDelta=0;
for(const [key,{pose,place,title,floor:expectedFloor}] of Object.entries(d.views12)){
 const [x,y,dir,pitch,lens]=pose;
 const floor=collision.floor(x,y),delta=dist([x,y],collision.land(x,y));
 assert.ok(places.find(o=>o.f.id===place),key+' invalid id '+place);
 assert.ok(pose.every(Number.isFinite)&&lens>0&&lens<Math.PI,key+' camera');
 assert.ok(Math.abs(floor-expectedFloor)<.001,key+' floor differs from Blender');
 assert.ok(floor>=0&&delta<.05,key+' floor '+floor+' shift '+delta);
 maxDelta=Math.max(maxDelta,delta)
}
let branches={};
function walk(k,pts){
 const floor=p=>collision.floor(...p);
 let peak=0,blocked=0,t=0,left=floor(pts[0]),first;
 for(let i=1;i<pts.length;i++){
  const p=pts[i-1],q=pts[i],n=Math.ceil(dist(p,q)*10);
  for(let j=1;j<=n;j++){
   const at=[p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n],h=floor(at);
   if(h<0){blocked++;first??=at}
   peak=Math.max(peak,Math.abs(h-left));left=h
  }
  t+=dist(p,q)
 }
 branches[k]={blocked,first,metres:+t.toFixed(2),maxStep:+peak.toFixed(3)}
}
const g=net.walk,h=d.buildings.find(o=>o.id==='w160634093'),front=d.pois.find(o=>o.id==='sjtu300');
const route=g.path(g.snap(front.points[0]),g.snap(h.walkDoor));
assert.ok(route.length&&dist(h.walkDoor,route.at(-1))<.1,'门诊');
walk('clinic',route);
function frame(k,offsets){
 const [x,y,a]=d.views12['detail_'+k].pose;
 return offsets.map(([u,v])=>[x+Math.sin(a)*v+Math.cos(a)*u,y+Math.cos(a)*v-Math.sin(a)*u])
}
walk('mulan',frame('muGate',[[0,0],[0,10],[0,14.7]]));
walk('lee',frame('lobby',[[0,0],[0,3.5]]));
walk('me',frame('meName',[[0,0],[0,5.63]]));
console.log({closeups:Object.keys(d.views12).length,maxDelta,branches});
assert.ok(Object.keys(d.views12).length>=30);
assert.ok(Object.values(branches).every(v=>!v.blocked&&v.maxStep<=.18),'approach blocked')
