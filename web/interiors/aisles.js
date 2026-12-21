// Flood ground-floor fixture footprints from each door. On a dining
// gallery first use the same stair grid as the player’s floor map.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {ceil,floor,hypot,round,min,max}=Math;
  api.aisles=function(scene){
    const dining=!!scene.cafe;
    const {bounds,floor:z}=dining?scene.rooms.hall:scene.rooms.shop??scene.rooms.coffee;
    const [left,y,X,Y]=bounds,pitch=.2;
    // Align both halves of the shop with the centre aisle. This also puts
    // a cell inside each 66 cm gap beside the refrigerators.
    const x=ceil(left/pitch)*pitch;
    const cols=ceil((X-x)/pitch)+1,rows=ceil((Y-y)/pitch)+1,size=rows*cols;
    const cx=i=>x+(i%cols)*pitch,cy=i=>y+floor(i/cols)*pitch;
    const cell=(u,v)=>round((u-x)/pitch)+cols*round((v-y)/pitch);
    const queue=new Int32Array(size),parent=new Int32Array(size).fill(-1);
    const source=new Uint8Array(size);
    // A ring of guard cells keeps a side step from wrapping to the next row.
    for(let i=0;i<rows;i++)parent[i*cols]=parent[i*cols+cols-1]=-2;
    parent.fill(-2,0,cols);parent.fill(-2,size-cols);
    for(const w of scene.walls){
      if(w.top<z+.04||w.z>z+1.62||w.enabled&&!w.enabled())continue;
      const a=max(1,ceil((w.x-.29-x)/pitch)),b=min(cols-2,floor((w.X+.29-x)/pitch));
      const c=max(1,ceil((w.y-.29-y)/pitch)),d=min(rows-2,floor((w.Y+.29-y)/pitch));
      if(a<=b)for(let j=c;j<=d;j++)parent.fill(-2,j*cols+a,j*cols+b+1);
    }
    let head=0,count=0;
    const exits=scene.doors.map((door,id)=>{
      const seed=cell(door.x,door.y+1.46);
      parent[seed]=seed;source[seed]=id;queue[count++]=seed;
      return {x:door.x,y:door.y+1.46,door,label:dining?(id?'一餐右门':'一餐左门'):scene.coffee?'咖啡店出口':'超市出口'};
    });
    const moves=[-cols,cols,1,-1];
    while(head<count){
      const i=queue[head++];
      for(const delta of moves){
        const next=i+delta;
        if(parent[next]!==-1)continue;
        parent[next]=i;source[next]=source[i];queue[count++]=next;
      }
    }
    function visible(a,b,door){
      const dx=b.x-a.x,dy=b.y-a.y,n=ceil(hypot(dx,dy)/.119);
      for(let j=1;j<=n;j++){
        if(!scene.walkable(a.x+dx*j/n,a.y+dy*j/n,z,.263,door))return false;
      }
      return true;
    }
    function steps(p){
      const origin=cell(p.x,p.y);
      let start=origin,gap=Infinity;
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
        const i=origin+j*cols+k;
        if(!(parent[i]>=0))continue;
        const a={x:cx(i),y:cy(i)},d=hypot(p.x-a.x,p.y-a.y);
        if(d<gap&&visible(p,a,exits[source[i]].door)){gap=d;start=i}
      }
      if(!Number.isFinite(gap))return;
      const exit=exits[source[start]],{door,label}=exit;
      // Close to a door the map must continue through it, even if looking
      // at the waypoint from one side of the threshold.
      const through={x:door.x,y:door.y-1.61};
      const path=[];
      let i=start;
      while(i!==parent[i]){
        path.push({x:cx(i),y:cy(i)});
        i=parent[i];
      }
      path.push(exit);
      const tail=[];
      let a=p;
      for(let j=0;j<path.length;){
        let k=path.length-1;
        while(k>j&&!visible(a,path[k],door))k--;
        a=path[k];j=k+1;
        if(hypot(a.x-p.x,a.y-p.y)>.024)tail.push(a);
      }
      if(visible(p,through,door)&&Math.abs(p.x-door.x)<.78)tail.length=0;
      tail.push(through);
      const world=tail.map(t=>({...scene.site.world(t.x,t.y,z),site:scene.site.id}));
      return {tail:world,door,label,target:world[0],aisle:true,leaving:scene.site.id};
    }
    const landing=scene.cafe?.upper?{x:-10.407,y:18.825,z}:null;
    function journey(p){
      if(!landing||p.z<z+.08&&(p.x>-11.611||p.y<17.674||p.y>20.37))return steps(p);
      const line=api.floorPath(scene,p,landing);
      if(!line)return;
      const exit=steps(line.end);
      if(!exit)return;
      const early=line.steps.filter(t=>hypot(t.x-p.x,t.y-p.y)>.158)
        .map(t=>({...scene.site.world(t.x,t.y,t.z),site:scene.site.id}));
      const tail=early.concat(exit.tail);
      return {...exit,tail,target:tail[0],downhill:p.z>z+.14};
    }
    let cached;
    return p=>{
      if(scene.seated&&scene.standAt)p=scene.standAt;
      if(!cached||hypot(cached.x-p.x,cached.y-p.y,cached.z-p.z)>.148){
        cached={x:p.x,y:p.y,z:p.z,path:journey(p)};
      }
      const line=cached.path;
      if(!line)return;
      const {door,label}=line;
      const near=hypot(p.x-door.x,p.y-door.y)<2.07;
      const action=line.downhill?'经西侧楼梯下一楼':near?(door.target?'穿过':'开门 · ')+label:'沿过道去'+label;
      return {target:line.target,tail:line.tail,aisle:true,leaving:line.leaving,action};
    };
  };
})();
