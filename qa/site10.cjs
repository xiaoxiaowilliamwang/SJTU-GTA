const fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync('web/app.js','utf8'),box={URLSearchParams,window:{},location:{search:''},document:{getElementById:()=>null}};
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+app.slice(app.indexOf('const $='),app.indexOf('let chosen='))+'\nthis.output={net,collision,d,dist,places}}catch(err){throw err}',box);
const {net,collision,d,dist,places}=box.output,report={views:{},access:{}};
// The former kiosk between East 15 and East 16 must not leave a map pin or invisible wall.
const kiosk='w1213372079';
if(d.streetViews10[kiosk]||places.some(o=>o.f.id===kiosk))throw Error('Former kiosk still searchable');
for(let x=119;x<=131;x+=.5)if(collision.floor(x,24.742+.375*(x-123.704))<0)throw Error('Former kiosk crossing blocked');
for(const id of ['w283749968','w283749995','r16439961']){
 const place=places.find(o=>o.f.id===id),g=net.walk;
 if(!place||!g.path(g.snap(place.target),g.snap([130.896,27.369])).length)throw Error('Missing nearby route '+id);
}
for(const [k,{pose,title,place,shot}] of Object.entries(d.views10)){
 let [x,y]=pose,land=collision.land(x,y);
 report.views[k]={x,y,ground:collision.floor(x,y),offset:dist([x,y],land),place,title,shot,found:places.some(o=>o.f.id===place)};
 let {offset,found}=report.views[k];if(!found||offset>.05)console.log(shot,k,title,x,y,'change',offset.toFixed(2),'m',found?land:"missing");
}
for(const {f,name,target} of places){
 if(!f.module10)continue;
 let g=net.walk,j=g.snap(target),loc=g.nodes[j],land=collision.land(...loc);
 report.access[f.id]={name,walk:dist(loc,target),snap:dist(loc,land),floor:collision.floor(...target)};
}
fs.writeFileSync('qa/site10.json',JSON.stringify(report,null,2));
if(Object.values(report.views).some(r=>r.offset>.05||r.ground<0||!r.found))process.exitCode=1;
// Local coordinates in engineering10.lab. Walk through the middle and
// both side aisles, while retaining the piers and freestanding objects.
function courtyard(x,y,blocked){
 const c=Math.cos(.358),s=Math.sin(.358);
 if((collision.floor(-904.225+c*x-s*y,220.642+s*x+c*y)<0)!==blocked)
  throw Error('Unexpected science courtyard collision at '+[x,y]);
}
for(const x of [-7.55,0,7.55])for(let y=-14;y<=14;y+=.25)courtyard(x,y,false);
for(const x of [-5.16,5.16])for(const y of [-10.14,10.14])courtyard(x,y,true);
for(const [x,y] of [[30,-41],[36,-40],[50.82,-31.9]])courtyard(x,y,true);
for(const k of ['w283142157','scienceLink','entropyBench','nitrogenTank']){
 const o=places.find(o=>o.f.id===d.views10[k].place);
 if(!o||collision.floor(...o.target)<0)throw Error('Inaccessible landmark '+k);
}
