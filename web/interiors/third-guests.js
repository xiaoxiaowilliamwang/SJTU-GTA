// Both dining rooms use the same short walk to the east edge of the
// table area. Shared seats, serving hatches, aisles and return belts.
'use strict';
(() => {
  const api=window.SJTUInteriors,P=api.people,D=api.thirdFood;
  const {PI,min,max,abs,sin,cos,hypot}=Math;
  const ease=v=>{v=min(1,max(0,v));return v*v*(3-2*v)};
  function trays(s,zone,diners){
    const moving=(fn,r)=>{
      const poses=[];
      s.part(zone,fn,poses,r).moving=true;
      return poses;
    };
    const bowls={},empty={},sticks={};
    const shade=moving(api.foodArt.trayShade,17);
    const bite=moving(api.foodArt.morsel,8);
    for(const {dish} of diners){
      const {vessel,tray}=D.menu[dish];
      bowls[dish]??=moving(m=>D.demo(m,dish,true,0,true),24);
      empty[vessel]??=moving(m=>{D.tray(m,tray,true);D.vessels[vessel](m,true)},21);
      sticks[tray]??=moving(m=>D.sticks(m,tray),13);
    }
    const clear=[...Object.values(bowls),...Object.values(empty),...Object.values(sticks),bite,shade];
    return ()=>{
      for(const poses of clear)poses.length=0;
      for(const n of diners){
        if(!n.meal)continue;
        const {dish,seat,avatar}=n,{vessel,tray}=D.menu[dish];
        const a=-n.yaw,c=cos(a),k=sin(a);
        let [x,y,z]=seat?seat.desk:[n.x-.385*k,n.y+.385*c,n.z+1.043];
        if(n.deskMove){
          // On standing up, collect the empty tray before stepping back.
          const v=ease((n.deskMove.t-.114)/.742);
          const f=n.phase==='rising'?v:1-v;
          const t=n.transfer;
          x+=(t.x-.385*k-x)*f;y+=(t.y+.385*c-y)*f;
          z+=(n.z+1.043-z)*f+.061*sin(PI*f);
        }
        const hand=avatar.bite;
        const done=n.finished||seat&&hand?.eaten>=.96;
        const at=[x,y,z,a];
        (done?empty[vessel]:bowls[dish]).push(at);
        if(!seat||n.deskMove)sticks[tray].push(at);
        if(seat&&!n.deskMove)shade.push(at);
        if(seat&&hand?.food&&!n.deskMove){
          const [u,v,w]=hand.tip,d=v-.683;
          bite.push([x+c*u-k*d,y+k*u+c*d,z-.787+w,a]);
        }
      }
    };
  }
  function room(s,upper){
    const {third:q}=s,zone=upper?s.rooms.upperHall:s.rooms.dining,h=upper?q.f:q.b;
    const places=upper?q.upper:q.street;
    const booth=upper?q.bridge:q.queue;
    const trayReturn=q.returns[+upper];
    const aisle=8.12,exitY=13.705;
    // Allow for hands, tray corners and turning lag, including when
    // another diner makes the route planner skirt a column diagonally.
    const canWalk=(x,y)=>x>-14.667&&x<12.665&&y>5.716&&y<14.188&&
      !(abs(x-7.616)<1.029&&abs(y-8.966)<1.034)&&
      !(abs(x+7.46)<1.029&&abs(y-8.966)<1.034)&&s.ground(x,y,h)?.z===h;
    api.marketRoute(s,h,null,canWalk);
    const patrons=[],visiting=[];
    // Keep a range of tables clear, including the first street window
    // and the table used for the M11 close-up.
    const occupied=upper?[2,8,12,16,19,23,27,32,39,42,47,51]:[2,6,7,15,18,23,28,35,38,43,46];
    for(const [i,num] of occupied.entries()){
      const dish=(upper?['pilaf','beefBroth','sizzleRice','handPulled']:booth.menu)[i%(upper?4:2)];
      const n=P.person(s,{meal:true,dish});
      P.sit(s,n,places[num-1],Infinity);
      patrons.push(n);
    }
    const line=booth.line;
    const rows=upper?[0]:[0,1];
    for(const i of rows){
      const x=booth.x,y=booth.frontY-i*booth.pitch;
      const n=P.person(s,{x,y,z:h,yaw:0,variant:upper?10:i?2:4,trips:0,dish:booth.menu[i],preferred:i?25:30});
      visiting.push(n);patrons.push(n);line.push(n);
      n.leave=()=>{
        n.finished=true;
        for(const off of [0,.637,-.637]){
          if(P.leaveDesk(s,n,{x:n.x+off,y:aisle,yaw:0},()=>{
            P.route(n,[[n.x,7.159],[5.811,7.071],[5.766,10.625],[10.419,11.439],[10.421,13.565]],()=>deposit(n));
          }))return;
        }
      };
    }
    (q.movingGuests??=[]).push(...visiting);
    booth.guests=visiting;
    const seats=[25,26,29,30].map(i=>places[i-1]);
    function sit(n){
      const free=seats.filter(a=>!a.owner&&!visiting.some(b=>b.aim===a)&&
        (abs(s.viewer.z-h)>.883||hypot(a.x-s.viewer.x,s.viewer.y-aisle)>.648));
      const seat=free.find(a=>a===places[n.preferred-1])||free[0];
      if(!seat){P.wait(n,1.22,()=>sit(n));return}
      n.aim=seat;
      P.route(n,[[seat.x,aisle]],()=>{
        n.aim=null;
        if(hypot(n.x-seat.x,n.y-aisle)>.357){
          P.wait(n,.611,()=>sit(n));return;
        }
        n.yaw=0;
        if(!P.takeDesk(s,n,seat,26.687+(n.avatar.id%5)*1.741))P.wait(n,.564,()=>sit(n));
      });
    }
    function deposit(n){
      if(!trayReturn.offer(n.dish)){
        P.wait(n,.373,()=>deposit(n));return;
      }
      n.yaw=0;n.meal=false;n.finished=false;n.trips++;
      const back=upper?[[8.686,11.165],[5.418,9.512],[booth.x,10.565]]:
        [[8.247,10.458],[6.162,8.19],[-3.924,7.647],[booth.x,8.518]];
      P.wait(n,1.269,()=>P.route(n,back,()=>join(n)));
    }
    function route(n,i){
      const to=[booth.x,booth.frontY-i*booth.pitch];
      P.route(n,[to],()=>{n.yaw=0});
    }
    function join(n){
      if(booth.active||line.length>=2){
        P.wait(n,.948,()=>join(n));return;
      }
      route(n,line.length);line.push(n);
      booth.refresh();
    }
    let started=false;
    s.update((dt,p)=>{
      if(!started){
        if(!s.inside||abs(p.z-h)>.872||p.y<5.743)return;
        started=true;
      }
      const n=line[0];
      if(!n||n==='player'||n.phase==='walking')return;
      const ticket=booth.serving??={item:n.dish,elapsed:0};
      ticket.elapsed=min(booth.duration,ticket.elapsed+dt);
      if(ticket.elapsed<booth.duration)return;
      booth.serving=null;line.shift();
      n.meal=true;n.finished=false;
      // Stay beyond the queue ropes until the tray has cleared the post.
      const path=upper?[[3.511,11.473],[-2.668,8.697],[-8.395,7.87]]:
        [[-3.788,exitY],[-3.627,10.046],[-3.836,7.486],[-8.366,7.423]];
      P.route(n,path,()=>sit(n));
      booth.refresh();
      for(const [i,a] of line.entries())if(a!=='player')route(a,i);
    });
    return trays(s,zone,patrons);
  }
  api.thirdGuests=s=>{
    const parts=[room(s,false),room(s,true)];
    return ()=>{for(const refresh of parts)refresh()};
  };
})();
