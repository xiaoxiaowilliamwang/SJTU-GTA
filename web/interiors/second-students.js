// Students at the bun counter really move through the line, carry
// their meal across the lobby, eat, bring a tray back and rejoin.
'use strict';
(() => {
  const api=window.SJTUInteriors,P=api.people,D=api.secondFood,A=api.foodArt;
  const {PI,cos,sin,hypot,abs}=Math,H=PI/2;
  function dishes(s,z,people){
    const bites=[],empties=[],pots=[],full=new Map();
    const moving=(build,poses,r)=>{s.part(z,build,poses,r).moving=true};
    for(const key of new Set(people.map(n=>n.dish))){
      const poses=[];full.set(key,poses);
      moving(m=>D.demo(m,key,true),poses,23);
    }
    const shared=m=>{D.tray(m,true);D.small(m,true);D.riceBowl(m,true);D.soup(m,true);A.sticks(m)};
    moving(m=>{shared(m);D.plate(m,true)},empties,18);
    if(people.some(n=>n.dish==='chickenEgg'))moving(m=>{shared(m);D.pot(m,true)},pots,18);
    const half=[],plain=[],guest=people.find(n=>n===s.second.buffetGuest);
    if(guest){
      const starting=m=>{D.tray(m,true);D.riceBowl(m,true);D.soup(m,true);A.rice(m,true);A.broth(m);A.sticks(m)};
      moving(starting,plain,17);
      moving(m=>{starting(m);D.small(m,true);D.one(m,'eggTomato',1,true)},half,17);
    }
    moving(A.morsel,bites,7);
    s.update(()=>{
      empties.length=pots.length=bites.length=half.length=plain.length=0;
      for(const list of full.values())list.length=0;
      for(const n of people)if(n.meal){
        const t=n.seat,a=-n.yaw,hand=n.avatar.bite;
        const [x,y,z]=t?t.desk:[n.x-.385*sin(a),n.y+.385*cos(a),n.z+1.043];
        const eaten=n.finished||t&&hand?.eaten>=.96;
        const group=eaten?(n.dish==='chickenEgg'?pots:empties):n!==guest||n.bowls===2?full.get(n.dish):n.bowls?half:plain;
        group.push([x,y,z,a]);
        if(t&&hand?.food){
          const [u,v,w]=hand.tip,d=v-.674;
          bites.push([x+cos(a)*u-sin(a)*d,y+sin(a)*u+cos(a)*d,z-.783+w,a]);
        }
      }
    });
  }
  function customers(s,z,h){
    const t=s.second.queue,x=-10.938,front=13.828;
    // This circuit stays on the ground floor, clear of the stairwell to the south.
    api.marketRoute(s,h,null,(x,y)=>y>=4.76&&y<=16.32&&abs(x)<14.71&&s.ground(x,y,h)?.z===h);
    const row=[0,1].map(i=>P.person(s,{x,y:front-1.31*i,z:h,yaw:0,variant:i?5:2,
      dish:i?'bunGreen':'bunPork',favorite:i?'S14':'S01',trips:0}));
    t.line.push(...row);
    const visiting=t.guests=row;
    const seats=['S01','S02','S13','S14'].map(id=>s.seats.find(o=>o.id===id));
    let timer=2.76;
    function update(){
      timer=2.46;t.refresh();
      for(const [i,n] of t.line.entries()){
        if(n==='player')continue;
        P.route(n,[[x,front-1.31*i]],()=>{n.yaw=0});
      }
    }
    function queue(n){
      if(t.waiting||t.line.length>=2){
        P.wait(n,1.423,()=>queue(n));return;
      }
      const y=front-1.31*t.line.length;
      t.line.push(n);t.refresh();
      P.route(n,[[x,9.49],[x,y]],()=>{n.yaw=0});
    }
    function takeSeat(n){
      const free=seats.filter(a=>!a.owner&&!visiting.some(q=>q.aim===a)
        &&(abs(s.viewer.z-h)>1||hypot(s.viewer.x-a.x,s.viewer.y-7.819)>.637));
      const place=free.find(a=>a.id===n.favorite)||free[0];
      if(!place){P.wait(n,1.824,()=>takeSeat(n));return}
      n.aim=place;
      P.route(n,[[place.x,7.819]],()=>{
        n.aim=null;
        if(!P.sit(s,n,place,24.1+(n.avatar.id%5)*1.926))takeSeat(n);
      });
    }
    for(const n of row)n.leave=()=>{
      if(![0,-.61,.61].some(offset=>P.rise(s,n,n.x+offset,7.799)))return;
      n.finished=true;
      P.route(n,[[n.x,6.257],[.481,6.163]],()=>{
        const belt=s.second.returns[0];
        if(!belt.belt.stack[5])belt.offer(false);
        n.meal=false;n.finished=false;n.trips++;
        n.yaw=0;
        P.wait(n,1.075,()=>P.route(n,[[-.396,5.486],[-12.525,5.415],[-12.735,8.503],[x,8.416]],()=>queue(n)));
      });
    };
    s.update((dt,p)=>{
      if(!s.inside||abs(p.z-h)>1.19)return;
      const n=t.line[0];
      if(!n||n==='player'||n.phase==='walking')return;
      if(p.y<4.62&&!t.waiting)return;
      timer-=dt;
      if(timer>0)return;
      t.line.shift();n.meal=true;n.finished=false;
      P.route(n,[[-8.649,14.238],[-8.44,11.803],[-8.376,6.015],[7.773,5.937],[7.824,7.838]],()=>takeSeat(n));
      update();
    });
    dishes(s,z,visiting);
  }
  api.secondStudents=s=>{
    const {b,f,u}=s.second,{street,publicHall,greenHall,deck}=s.rooms;
    const hosts=[[-11.407,16.154,b,PI],[-14.537,15.358,f,H],[-11.392,16.135,u,PI]];
    for(const [x,y,z,yaw] of hosts)P.person(s,{x,y,z,yaw,staff:true,color:'#e9e5d9',variant:3});
    customers(s,street,b);
    for(const [z,seats,dish] of [[street,['S07','S20','S24'],'bunPork'],
      [publicHall,['D03','D08','D15','D19'],'chickenEgg'],
      [greenHall,['G06','G15','G27'],'lotusDumplings'],[deck,['L07'],'kimchiRice']]){
      const people=[];
      for(const id of seats){
        const a=s.seats.find(t=>t.id===id);
        const n=P.person(s,{meal:true,dish});
        if(id==='D03')api.buffetDiner(s,n,a);
        else P.sit(s,n,a,Infinity);
        people.push(n);
      }
      dishes(s,z,people);
    }
    s.second.queue.refresh();
  };
})();
