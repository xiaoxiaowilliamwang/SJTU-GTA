// Plan once per selected facility, with the same metre coordinates and
// walkable surfaces used by Scene.ground(). Doors still need to be opened.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {min,max,ceil,floor,round,hypot,abs,sin,cos}=Math;
  const pitch=.15;
  const distance=(a,b)=>hypot(b.x-a.x,b.y-a.y,b.z-a.z);
  function build(s){
    const {level,transitions}=s.site;
    const slabs=s.floors.filter(t=>t.inside),flights=slabs.filter(t=>t.stair);
    const left=min(...slabs.map(t=>t.x))-pitch*3;
    const bottom=min(...slabs.map(t=>t.y))-pitch*3;
    const cols=ceil((max(...slabs.map(t=>t.X))-left)/pitch)+4;
    const rows=ceil((max(...slabs.map(t=>t.Y))-bottom)/pitch)+4;
    const size=cols*rows,levels=max(...slabs.map(t=>t.stair?t.stair.high:level(t.z)));
    const height=new Float32Array(size*levels).fill(-20);
    const conveyor=flights.some(t=>t.upOnly)?new Uint8Array(height.length):null;
    const point=i=>({x:left+(i%cols)*pitch,y:bottom+floor(i%size/cols)*pitch,z:height[i]});
    const cell=(x,y,z)=>round((x-left)/pitch)+round((y-bottom)/pitch)*cols+(level(z)-1)*size;
    function fill(t,pad,visit){
      const a=max(1,ceil((t.x-pad-left)/pitch)),b=min(cols-2,floor((t.X+pad-left)/pitch));
      const c=max(1,ceil((t.y-pad-bottom)/pitch)),d=min(rows-2,floor((t.Y+pad-bottom)/pitch));
      for(let j=c;j<=d;j++)for(let k=a;k<=b;k++){
        if(!t.contains||t.contains(left+k*pitch,bottom+j*pitch,pad))visit(j*cols+k);
      }
    }
    for(const t of slabs)if(typeof t.z==='number'){
      const offset=(level(t.z)-1)*size;
      fill(t,0,i=>{height[i+offset]=t.z});
    }
    // Replace the lower surface under the stairs. Join layers only where
    // successive treads actually meet, never between stacked reading rooms.
    for(const t of flights)fill(t,0,i=>{
      const {x,y}=point(i),z=t.z(x,y);
      // Keep other storeys intact, including a room above this flight.
      for(let f=t.stair.low;f<=t.stair.high;f++)height[i+(f-1)*size]=-20;
      const j=i+(level(z)-1)*size;
      height[j]=z;
      if(t.upOnly)conveyor[j]=1;
    });
    function block(t,pad){
      fill(t,pad,i=>{
        for(let j=i;j<height.length;j+=size){
          if(height[j]<t.top-.04&&height[j]+1.62>t.z)height[j]=-20;
        }
      });
    }
    for(const t of s.walls)if(!t.enabled||t.enabled())block(t,.343);
    // Automatic gates turn away from the walker on either approach.
    // Reserve both folded positions so the route stays in the centre.
    for(const lane of s.gates||[])for(const leaf of lane.door.leaves){
      const {x,y,length}=leaf,z=lane.door.z;
      block({x,X:x,y:y-length,Y:y+length,z,top:z+1.2},.403);
    }
    // Leave room for inner doors to swing either way as people approach.
    for(const d of s.doors)for(const leaf of d.leaves){
      const {x,y,length,angle}=leaf;
      const u=Math.abs(Math.sin(angle))*length,v=Math.abs(Math.cos(angle))*length;
      block({x:x-u,X:x+u,y:y-v,Y:y+v,z:d.z,top:d.z+2},.341);
    }
    const queue=new Int32Array(height.length),parent=new Int32Array(height.length);
    const deltas=[1,-1,cols,-cols];
    // A short move can only cross one vertical boundary. This is also
    // used by string pulling, so shortcuts follow the same step limit.
    function cross(i,z){
      const f=floor(i/size);
      if(f+1<levels&&transitions[f]-z<=.29&&abs(height[i+size]-z)<=.29)return i+size;
      if(f>0&&z-transitions[f-1]<=.29&&abs(height[i-size]-z)<=.29)return i-size;
      return -1;
    }
    function spread(start,prev,forward=false){
      prev.fill(-1);prev[start]=start;
      let n=1,head=0;queue[0]=start;
      while(head<n){
        const i=queue[head++],z=height[i];
        for(const delta of deltas){
          let j=i+delta;
          if(abs(height[j]-z)>.29){
            j=cross(j,z);
            if(j<0)continue;
          }
          if(prev[j]!==-1)continue;
          // Most routes spread backwards from a destination. Do not
          // recommend walking against a rising escalator to get downstairs.
          if(conveyor&&(conveyor[i]||conveyor[j])&&(forward?z>height[j]:z<height[j]))continue;
          prev[j]=i;queue[n++]=j;
        }
      }
    }
    const connected=new Int32Array(height.length);
    const d=s.doors[0];
    const first=cell(d.x,d.y+(s.site.id==='east'?-1.61:1.61),d.z);
    spread(first,connected,true);
    function near(p,r,score,reachable=connected){
      let best=Infinity,index=-1;
      const start=cell(p.x,p.y,p.z),range=ceil(r/pitch);
      for(let dy=-range;dy<=range;dy++)for(let dx=-range;dx<=range;dx++){
        const i=start+dy*cols+dx;
        if(!(reachable[i]>=0))continue;
        const q=point(i),gap=distance(p,q);
        if(gap>r)continue;
        const cost=score?score(q,gap):gap;
        if(cost<best){best=cost;index=i}
      }
      return index;
    }
    function goal(target){
      const t=target;
      if(t.room){
        // End in an aisle within E range. Individual seats at wide tables
        // can also be selected from the side of their group.
        return near(t,t.classroom?2.33:(t.reach||1.82)-.098,(q,gap)=>{
          if(gap<.55||abs(t.z-q.z)>.08)return Infinity;
          for(let k=1;k<10;k++){
            if(!s.walkable(q.x+(t.x-q.x)*k/10,q.y+(t.y-q.y)*k/10,q.z+1.03,.035))return Infinity;
          }
          let dot=((t.x-q.x)*sin(t.yaw)+(t.y-q.y)*cos(t.yaw))/gap;
          if(t.classroom)dot=1-abs(t.x-q.x)/gap;
          if(['rest','garden','window','west'].includes(t.room)&&t.yaw)dot=-dot;
          return abs(gap-.965)+.655*(1-dot);
        });
      }
      return near(t,1.56);
    }
    // A diagonal may miss a real corner by centimetres while every
    // snapped cell is valid. Clip the segment to walkable rectangles,
    // then check each span on its actual storey, including under bridges.
    function supported(a,b){
      const dx=b.x-a.x,dy=b.y-a.y,breaks=[0,1];
      for(const t of slabs){
        if(t.X<min(a.x,b.x)||t.x>max(a.x,b.x)||t.Y<min(a.y,b.y)||t.y>max(a.y,b.y))continue;
        let lo=0,hi=1;
        if(dx){
          const u=(t.x-a.x)/dx,v=(t.X-a.x)/dx;
          lo=max(lo,min(u,v));hi=min(hi,max(u,v));
        }
        if(dy){
          const u=(t.y-a.y)/dy,v=(t.Y-a.y)/dy;
          lo=max(lo,min(u,v));hi=min(hi,max(u,v));
        }
        if(hi<=lo)continue;
        if(lo>0)breaks.push(lo);
        if(hi<1)breaks.push(hi);
      }
      breaks.sort((x,y)=>x-y);
      let z=a.z;
      for(let k=1;k<breaks.length;k++){
        const from=breaks[k-1],to=breaks[k];
        if(to-from<1e-8)continue;
        const steps=ceil((to-from)*hypot(dx,dy)/.12);
        for(let j=0;j<steps;j++){
          const t=from+(to-from)*(j+.5)/steps,x=a.x+dx*t,y=a.y+dy*t;
          const g=s.ground(x,y,z);
          if(!g?.inside||abs(g.z-z)>.29)return false;
          z=g.z;
        }
      }
      return abs(b.z-z)<.29;
    }
    function clear(a,b){
      // Each sample stays on the active surface, respecting steps while
      // avoiding any straight shortcut over a void or a railing.
      const n=ceil(distance(a,b)/.062);
      let z=a.z;
      for(let k=1;k<=n;k++){
        const f=k/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
        let i=cell(x,y,z);
        if(i<0||i>=height.length)return false;
        if(abs(z-height[i])>.29)i=cross(i,z);
        if(i<0||conveyor?.[i]&&a.z>b.z)return false;
        z=height[i];
      }
      return abs(b.z-z)<.29&&supported(a,b);
    }
    let destination=-1,lastGoal;
    function plan(p,target){
      const end=target===lastGoal?destination:goal(target);
      if(end===-1)return;
      lastGoal=target;
      if(end!==destination){spread(end,parent);destination=end}
      const start=near(p,.885,null,parent);
      if(start<0)return;
      const next=[];
      let i=start;
      while(i!==end){next.push(point(i));i=parent[i]}
      next.push(point(end));
      const steps=[];
      let from=p;
      for(let j=0;j<next.length;){
        let at=next.length-1;
        while(at>j&&!clear(from,next[at]))at--;
        const to=next[at];
        if(level(from.z)!==level(to.z)){
          const crossings=[];
          for(const t of flights){
            const {axis,low,high}=t.stair;
            if(low>=level(max(from.z,to.z))||high<=level(min(from.z,to.z)))continue;
            for(const edge of [t[axis],t[axis.toUpperCase()]]){
              const k=(edge-from[axis])/(to[axis]-from[axis]);
              if(!(k>.01&&k<.99))continue;
              const x=from.x+(to.x-from.x)*k,y=from.y+(to.y-from.y)*k;
              if(x<t.x-.08||x>t.X+.08||y<t.y-.08||y>t.Y+.08)continue;
              const z=t.z(x,y);
              if(z>=min(from.z,to.z)-.29&&z<=max(from.z,to.z)+.29)crossings.push({k,p:{x,y,z}});
            }
          }
          for(const cut of crossings.sort((a,b)=>a.k-b.k))steps.push(cut.p);
        }
        if(distance(from,to)>.018)steps.push(to);
        j=at+1;from=to;
      }
      return {steps,end:point(end)};
    }
    // A fallback after someone fills the arrival spot must connect to the
    // public aisle, even when a person can fit in a gap behind a chair.
    function canExit(p){
      const i=near(p,.537);
      if(i<0)return false;
      const q=point(i);
      for(let k=1;k<=5;k++){
        const t=k/5,x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
        if(!s.walkable(x,y,p.z,.25))return false;
      }
      return true;
    }
    return {plan,geometry:s.layout,goal,point,clear,canExit};
  }
  api.floorRoutes=build;
  function currentGrid(s){
    if(!s.floorGrid||s.floorGrid.geometry!==s.layout)s.floorGrid=build(s);
    return s.floorGrid;
  }
  api.exitAisle=(s,p)=>currentGrid(s).canExit(p);
  api.floorPath=function(s,p,target){
    if(!target||s.units?.some(t=>t.moving))return;
    if(s.seated)p=s.standAt;
    const grid=currentGrid(s);
    if(!grid.last||grid.last.key!==target||distance(grid.last,p)>.122){
      grid.last={x:p.x,y:p.y,z:p.z,key:target,path:grid.plan(p,target)};
    }
    return grid.last.path;
  };
})();
