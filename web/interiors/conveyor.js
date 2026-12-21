// The direction is measured along the local X axis, from the low end
// towards the upper landing. Treads, player motion and sound share a clock.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {abs,sign,max,min}=Math;
  api.escalator=(s,{from,to,left,right,b,f,tread,speed,lead=.74,exit=.978})=>{
    const dir=sign(to-from),distance=abs(to-from),n=Math.round(distance/tread);
    const y=(left+right)*.5;
    const floor=x=>b+(f-b)*min(1,max(0,(x-from)*dir/distance));
    const lift=s.platform(min(from,to),left,max(from,to),right,floor);
    lift.upOnly=true;
    s.belt={x:(from+to)*.5,R:distance*.5,y,b,f,speed,tread,floor,width:right-left};
    s.conveyor=(player,dt)=>{
      const q=s.site.local(player.x,player.y,player.z),along=(q.x-from)*dir;
      if(q.y<=left||q.y>=right||along< -lead||along>distance+exit-.001)return 0;
      if(abs(floor(q.x)-q.z)>.124)return 0;
      return dir*min(distance+exit-along,speed*dt);
    };
    const poses=Array.from({length:n+4},()=>[0,y,b,dir>0?0:Math.PI,1,true]);
    const animate=()=>{
      const phase=(s.time*speed)%tread;
      for(let i=0;i<poses.length;i++){
        const p=poses[i],x=from+dir*((i-1.5)*tread+phase);
        p[0]=x;p[2]=floor(x);
      }
    };
    animate();s.update(animate);
    return poses;
  };
})();
