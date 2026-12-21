// Run after web/prepare.py. Use the game's lane clearance and route follower.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync('web/app.js','utf8'),els=new Map();
const doc={getElementById(id){
 if(!els.has(id))els.set(id,{style:{},setAttribute(){}});
 return els.get(id)
},addEventListener(){},querySelectorAll(){return []}};
const box={URLSearchParams,window:{},location:{search:''},document:doc,performance,setTimeout(){},clearTimeout(){},console};
vm.runInNewContext(fs.readFileSync('web/data.js','utf8')+'\n'+app.slice(app.indexOf('const $='),app.indexOf('const control=new PlayerController'))+
 '\nlanes=new CarLanes;this.out={d,net,collision,lanes,preview,state,player,pos,dist,inside}}catch(e){throw e}',box);
const {d,net,collision,lanes,preview,state,player,pos,dist,inside}=box.out;
const {nodes,links}=d.navigation;
const roads=[
 ['w971865661'],
 ['w130799832','w539787372','w539787373'],
 ['w1383480468','w1383480469','w1383480467'],
 ['w1383480456','w415101555','w1383480455'],
 ['w572408252','w971630977']
];
const names=['南洋北路通道','思源北路通道','宣怀大道通道','思源南路通道','南洋南路通道'];
const origins=names.map((name,i)=>{
 const key='s4-'+(i+1),poi=d.pois.find(f=>f.id===key);
 assert.equal(poi.name,name);
 assert.equal(d.views10[key].title,name);
 assert.ok(poi.aliases.includes((i+1)+'号桥洞')&&poi.aliases.includes('一二三四五'[i]+'号通道'));
 return poi.points[0];
});

// Walk and cycle the specified branch even if the other one is shorter. The
// real follower probes at most 16 cm apart, including vehicle body clearance.
function cross(indices,mode,label){
 const g=net[mode],points=indices.map(i=>nodes[i]);
 assert.ok(g.main.includes(indices[0]),label+' disconnected from '+mode+' network');
 for(let j=1;j<indices.length;j++)
  assert.ok(g.edges[indices[j-1]].some(([k])=>k===indices[j]),label+' missing '+mode+' edge at '+points[j]);
 const [a,b]=points,goal=points.at(-1);
 if(mode==='car'){
  const route=lanes.route(a,goal);
  assert.ok(route.length&&route.at(-1)===goal&&route.includes(points[Math.floor(points.length/2)]),label+' car detour');
 }
 state.mode=mode;
 state.route=points.slice(1);
 Object.assign(player,{x:a[0],y:a[1],z:collision.floor(...a),yaw:Math.atan2(b[0]-a[0],b[1]-a[1])});
 preview.active=true;
 for(let t=0;preview.active&&t<240;t++)preview.advance(1);
 assert.ok(!preview.active&&dist(pos(),goal)<.01,label+' '+mode+' stopped at '+pos());
}

for(const [index,ids] of roads.entries()){
 const n=index+1,origin=origins[index],motor=[1,4,5].includes(n);
 // The pavement runs west to east. Derive its axes and extent from the
 // actual grade strips, independent of camera placement and approach length.
 const strips=d.underpassFloors.map(([p])=>p).filter(p=>origins.every(o=>dist(p[0],origin)<=dist(p[0],o)));
 const slab=strips.find(p=>inside(origin,p));
 assert.ok(slab,'Missing S4 pavement '+n);
 const [a,b,c]=slab,w=dist(b,c)/2,dx=(b[0]-a[0])/dist(a,b),dy=(b[1]-a[1])/dist(a,b);
 const along=([x,y])=>(x-origin[0])*dx+(y-origin[1])*dy;
 const across=([x,y])=>(y-origin[1])*dx-(x-origin[0])*dy;
 const at=(u,v)=>[origin[0]+u*dx-v*dy,origin[1]+u*dy+v*dx];
 const span=p=>Math.max(...p.map(q=>Math.abs(along(q))));
 const h=span(slab),end=Math.max(...strips.map(span));
 for(const side of [-1,1]){
  for(const x of [-h-1,-h/2,0,h/2,h+1])
   assert.equal(collision.floor(...at(x,side*(w+.2))),-1,'S4 '+n+' retaining wall at '+x);
  if(n===3)assert.equal(collision.floor(...at(side*h/2,0)),-1,'S4 3 central pier');
  if(n===4){
   const shoulder=Math.min(...strips.flat().map(p=>Math.abs(across(p))));
   assert.equal(collision.floor(...at(0,side*(shoulder-.2))),-1,'S4 4 side pier');
  }
 }
 const branches=motor?[ids]:[ids,[ids[0],'s4-'+n+'-north',ids[2]]];
 if(n===1)branches.push(['w1264001797'],['w1264001799']); // one-way cycle tracks
 for(const branch of branches){
  const label='S4 '+n+' '+branch.join('/');
  const cycleTrack=n===1&&branch!==ids;
  // Only the local part of long roads belongs to the crossing. Include
  // at least one road node outside the grade at both ends.
  const selected=links.filter(([i,j,,,id])=>branch.includes(id)&&
   Math.min(along(nodes[i]),along(nodes[j]))<end+1&&Math.max(along(nodes[i]),along(nodes[j]))>-end-1);
  const chain=[...new Set(selected.flatMap(([i,j])=>[i,j]))].sort((i,j)=>along(nodes[i])-along(nodes[j]));
  assert.ok(chain.length&&along(nodes[chain[0]])< -end&&along(nodes[chain.at(-1)])>end,label+' incomplete approaches');
  if(cycleTrack){
   if(along(nodes[selected[0][0]])>along(nodes[selected[0][1]]))chain.reverse();
   cross(chain,'bike',label);
   console.log(label,chain.length+' nodes','bike');
   continue;
  }
  if(!motor){
   const middle=chain.reduce((i,j)=>Math.abs(along(nodes[i]))<Math.abs(along(nodes[j]))?i:j);
   assert.ok(across(nodes[middle])*(branch===ids?-1:1)>0,label+' wrong side of median');
   assert.ok(selected.every(([i,j,f,r])=>!((f|r)&4)),label+' car link');
   for(const i of chain)assert.equal(lanes.floor(...nodes[i],Math.atan2(dx,dy)),-1,label+' car access');
  }
  for(const mode of motor?['walk','bike','car']:['walk','bike']){
   cross(chain,mode,label);
   cross([...chain].reverse(),mode,label);
  }
  console.log(label,chain.length+' nodes',motor?'walk/bike/car':'walk/bike');
 }
}

// The ground-floor split in Guangbiao Hall opens Wenjun Road through the
// original courtyard. Its upper-storey polygon cannot block either end.
{
 const [a,b]=[[18.676,27.462],[5.46,62.054]].map(p=>net.walk.nodes[net.walk.snap(p)]);
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
 assert(len>36&&len<38);
 for(const offset of [-2.5,0,2.5])for(let i=0;i<=500;i++){
  const x=a[0]+dx*i/500+offset*dy/len,y=a[1]+dy*i/500-offset*dx/len;
  assert(collision.floor(x,y)>=0&&collision.canopyClear(x,y,.61),'Wenjun '+[x,y]);
 }
 for(const p of [[21,32],[6,26],[15,50],[0,56]])assert.equal(collision.floor(...p),-1,'Guangbiao walls '+p);
 console.log('Wenjun Road below Guangbiao Hall, three tracks and both walls');
}
