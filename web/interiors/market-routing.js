// Local decision layer for the shop. The world still owns every footstep,
// door and collision. The grid is built lazily for the first detour only.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {hypot,abs,round,min,max}=Math;
  function planShop(s,b,entrance,indoor){
    const pitch=.15,cols=indoor?205:151,rows=indoor?82:104,size=cols*rows;
    const ox=(cols-1)/2,oy=indoor?-31:40;
    const cell=(x,y)=>(round(y/pitch)+oy)*cols+round(x/pitch)+ox;
    const cx=i=>(i%cols-ox)*pitch,cy=i=>(Math.floor(i/cols)-oy)*pitch;
    const moves=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols];
    const solid=new Uint8Array(size),score=new Float32Array(size),prev=new Int32Array(size);
    const rank=new Float32Array(size),done=new Uint8Array(size);
    const queue=[],index=new Int32Array(size);
    function put(i){
      let k=index[i]<0?queue.length:index[i];
      while(k){
        const p=(k-1)>>1;
        if(rank[queue[p]]<=rank[i])break;
        queue[k]=queue[p];index[queue[k]]=k;k=p;
      }
      queue[k]=i;index[i]=k;
    }
    function pop(){
      const first=queue[0],v=queue.pop();
      if(queue.length){
        let k=0;
        while(2*k+1<queue.length){
          let c=2*k+1;
          if(c+1<queue.length&&rank[queue[c+1]]<rank[queue[c]])c++;
          if(rank[queue[c]]>=rank[v])break;
          queue[k]=queue[c];index[queue[k]]=k;k=c;
        }
        queue[k]=v;index[v]=k;
      }
      return first;
    }
    function pass(i){
      if(!solid[i]){
        const x=cx(i),y=cy(i);
        solid[i]=s.walkable(x,y,b,.243,entrance)&&(!indoor||indoor(x,y))?2:1;
      }
      if(solid[i]!==2)return false;
      if(indoor)return true;
      const x=cx(i),y=cy(i);
      return abs(x)>1.87||abs(y)>2||s.walkable(x,y,b,.236);
    }
    // A* on a 15 cm grid with eight neighbours. Only use cells whose full
    // shoulder clearance fits. Trace back to a visible bend, not a grid snap.
    return (p,tx,ty,gap,visible)=>{
      const start=cell(p.x,p.y);
      score.fill(Infinity);done.fill(0);index.fill(-1);queue.length=0;
      score[start]=rank[start]=0;prev[start]=-1;
      put(start);
      let visits=0;
      while(queue.length&&visits<5900){
        const i=pop();
        if(done[i])continue;
        done[i]=1;visits++;
        const ix=cx(i),iy=cy(i);
        if(hypot(tx-ix,ty-iy)<.192){
          let k=i;
          while(k!==-1){
            const x=cx(k),y=cy(k);
            if(hypot(x-p.x,y-p.y)>.016&&visible(x,y))return [x,y];
            k=prev[k];
          }
          return;
        }
        for(const step of moves){
          const j=i+step;
          if(j<0||j>=size||done[j]||!pass(j))continue;
          const x=cx(j),y=cy(j);
          if(abs(x-ix)>.17)continue;
          if(x!==ix&&y!==iy&&(!pass(i+Math.sign(x-ix))||!pass(i+cols*Math.sign(y-iy))))continue;
          // Avoid shortcuts across the street during an indoor leg.
          if(ty>.35&&p.y>.35&&y<.32||ty<-.43&&p.y<-.43&&y>-.4)continue;
          const g=gap(x,y);
          if(g<0)continue;
          const cost=score[i]+(abs(step)===cols||abs(step)===1?1:1.4142)+max(0,.15-g)*6;
          if(cost>=score[j]-.001)continue;
          score[j]=cost;prev[j]=i;rank[j]=cost+hypot(tx-x,ty-y)/pitch;
          put(j);
        }
      }
    };
  }
  api.marketRoute=function(s,b,entrance=s.market.door,indoor=null){
    // Each dining-room floor has different counters and openings.
    // Share the controller without sharing occupancy grids across storeys.
    let search;
    const otherLevel=s.walkTarget;
    s.walkTarget=(p,node)=>{
      if(otherLevel&&abs(p.z-b)>.37)return otherLevel(p,node);
      const [tx,ty,door,service]=node,slack=.862;
      if(door&&door.t<.922)return [door.x,door.y,false];
      const same=p.leg?.node===node&&s.revision===p.leg.revision;
      if(same&&p.leg.until>s.time){
        const v=p.leg.next;
        if(!v||v[2]||hypot(p.x-v[0],p.y-v[1])>.029)return v;
      }
      const others=[s.viewer,...s.people].filter(o=>o!==p&&abs(o.z-p.z)<1.36);
      const limits=others.map(o=>min(o===s.viewer ? .617 : .565,hypot(o.x-p.x,o.y-p.y)-.001));
      function gap(x,y){
        let d=2;
        for(let i=0;i<others.length;i++){
          const o=others[i],a=x-o.x,c=y-o.y;
          if(abs(a)>1.7||abs(c)>1.7)continue;
          d=min(d,Math.sqrt(a*a+c*c)-limits[i]);
        }
        return d;
      }
      function visible(x,y){
        const a=x-p.x,c=y-p.y,n=Math.ceil(hypot(a,c)/.105);
        for(let k=1;k<=n;k++){
          const u=p.x+a*k/n,v=p.y+c*k/n;
          if(!s.walkable(u,v,b,.228)||gap(u,v)<0||indoor&&!indoor(u,v))return false;
        }
        return true;
      }
      const cache=(next,seconds)=>{
        p.leg={node,next,until:s.time+seconds,revision:s.revision};
        return next;
      };
      // A player may stop on the exact target for a long time. Accept an
      // adjacent service position, staying on this side of the desk/door.
      const inFront=(u,v)=>service&&abs(s.viewer.z-p.z)<1.36&&abs(u-s.viewer.x)<.609&&v>s.viewer.y&&v-s.viewer.y<1.236;
      let x=tx,y=ty;
      if(gap(x,y)<0||inFront(x,y)){
        const throat=abs(tx)<1&&abs(ty)<2.36;
        let best=Infinity;
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;
          const u=tx+slack*Math.cos(a),v=ty+slack*Math.sin(a);
          if(ty>.45&&v<.42||ty<-.45&&v>-.42||!s.walkable(u,v,b,.25)||gap(u,v)<0)continue;
          if(throat&&(abs(u)>.985||abs(v)<1.66)||inFront(u,v)||indoor&&!indoor(u,v))continue;
          const cost=hypot(p.x-u,p.y-v)+.45*abs(v-ty);
          if(cost<best){x=u;y=v;best=cost}
        }
        if(!Number.isFinite(best))return cache(null,.28);
      }
      if(visible(x,y))return cache([x,y,true],.245);
      search??=planShop(s,b,entrance,indoor);
      const bend=search(p,x,y,gap,visible);
      return cache(bend||null,bend ? .422 : .27);
    };
  };
})();
