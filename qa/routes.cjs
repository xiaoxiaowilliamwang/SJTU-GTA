// Run the actual application routing & collision classes using the same web/data.js.
const fs=require('node:fs'),vm=require('node:vm');
let app=fs.readFileSync('web/app.js','utf8');
let code=app.slice(app.indexOf('const $='),app.indexOf('const player='));
const box={URLSearchParams,window:{},location:{search:''},document:{getElementById:()=>null}};
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+code+'\nthis.output={net,collision,d,dist}}catch(err){throw err}',box);
let {net,collision,d,dist}=box.output;
function leg(mode,a,b) {
 let g=net[mode],x=g.snap(a.entry),y=g.snap(b.entry),path=g.path(x,y),metres=0,blocked=0;
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],m=dist(p,q),n=Math.ceil(m);
  metres+=m;
  for(let j=0;j<=n;j++){
    if(collision.floor(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n)<0)blocked++;
  }
 }
 return {mode,from:a.id,via:a.name,to:b.id,destination:b.name,nodes:path.length,metres:Math.round(metres),blocked}
}
const D=d.buildings.filter(x=>x.kind==='dorm'),C=d.buildings.filter(x=>x.kind==='dining'&&x.name.includes('餐饮大楼')),B=d.buildings.find(x=>x.name==='东上院');
if(!D.length||!C.length||!B)throw Error('missing place');
const nearest=(a)=>C.slice().sort((p,q)=>dist(p.entry,a.entry)-dist(q.entry,a.entry))[0];
const routes=[...D.map(a=>leg('walk',a,nearest(a))),...C.map(a=>leg('bike',a,B))];
let summary={dorms:D.length,canteens:C.length,legs:routes.length,noPath:routes.filter(t=>t.nodes===0).length,colliding:routes.filter(t=>t.blocked>0).length};
console.log(summary,routes.filter(t=>!t.nodes||t.blocked).slice(0,3));
fs.writeFileSync('qa/routes.json',JSON.stringify({summary,routes},null,2));
