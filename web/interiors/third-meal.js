// Only a purchased, uneaten item may be restored to the player's tray.
// Crossing the covered porch to ride the escalator keeps the tray level.
'use strict';
(() => {
  const api=window.SJTUInteriors,D=api.thirdFood;
  const {cos,sin,min}=Math;
  const shop='dining3';
  function renderer(s,zone){
    const all=[],poses={};
    const add=(key,build)=>{
      const p=s.part(zone,build,poses[key]=[],7);
      p.moving=true;all.push(p);
    };
    for(const key of Object.keys(D.styles)){
      add(key,m=>D.tray(m,key));
      if(key!=='fruit')add('chop'+key,m=>D.sticks(m,key));
    }
    for(const [key,make] of Object.entries(D.vessels))add(key,make);
    add('shade',api.foodArt.trayShade);add('steam',D.vapor);
    for(const [key,meal] of Object.entries(D.menu)){
      if(meal.fruit)add(key,m=>D.skewer(m,key));
      else{
        add(key+'Main',m=>D.main(m,key));
        add(key+'Side',m=>D.side(m,key));
      }
    }
    for(const k of [1,2])add('extra'+k,m=>D.garnish(m,k));
    add('stick',m=>D.skewer(m,'hawthorn',false,true));
    function reset(z){
      for(const part of all){part.zone=z;part.poses.length=0}
    }
    function show(pose,order,held,seated){
      const {item:id,elapsed:t,garnish}=order;
      const {tray,vessel,fruit,warm}=D.menu[id];
      const [x,y,z,a]=pose;
      poses[tray].push(pose);
      poses[vessel].push(pose);
      if(seated)poses.shade.push(pose);
      if(fruit){
        if(!held)poses[t<.929?id:'stick'].push(pose);
        return;
      }
      if(!held)poses['chop'+tray].push(pose);
      if(warm&&t<.711)poses.steam.push(pose);
      function layer(key,at,end,h,u,v){
        if(t>=end)return;
        if(t<=at){poses[key].push(pose);return}
        let k=(t-at)/(end-at);
        k=k*k*(3-2*k);
        poses[key].push([x+k*(u*cos(a)-v*sin(a)),y+k*(u*sin(a)+v*cos(a)),z+k*h,a,1-k]);
      }
      layer(id+'Main',.23,.395,.091,-.015,0);
      layer(id+'Side',.565,.745,.067,-.015,0);
      for(const k of [1,2])if(garnish&k)layer('extra'+k,.229,.386,.082,-.015,0);
    }
    return {reset,show,poses};
  }
  api.thirdMeals=s=>{
    D.motif(s);
    const {third:q,manager}=s,{state}=manager,{world}=state,data=world?.progress.data;
    const {dining,upperHall}=s.rooms;
    const grip=api.carrier(s,dining,'tray'),display=renderer(s,dining),motion=api.thirdMotion(s,dining);
    const t=q.meal={stage:'none',item:null,elapsed:0,garnish:0};
    const {items}=WorldConfig;
    q.signals=[];
    q.notify=msg=>manager.notify(msg,'thirdOrder');
    const refresh=q.refresh=()=>{for(const callback of q.signals)callback()};
    function clear(){
      if(data?.serving?.site===shop)delete data.serving;
      Object.assign(t,{stage:'none',item:null,elapsed:0,garnish:0});
      s.carrying=false;
      document.body.classList.remove('withTray');
    }
    function take(item,garnish=0){
      Object.assign(t,{item,garnish,stage:'carry',elapsed:0,choice:1});
      if(data)data.serving={site:shop,item,...(garnish?{garnish}:{})};
    }
    if(data?.serving?.site===shop&&data.bag[data.serving.item])take(data.serving.item,data.serving.garnish);
    q.price=id=>world?' ¥'+world.progress.price(shop,id):'';
    q.empty=()=>t.stage==='none'&&!!state.hp&&s.inside&&!s.seated;
    q.ready=()=>q.empty()&&!q.order;
    q.pay=item=>{
      if(!q.empty()||!Object.hasOwn(D.menu,item))return false;
      if(world&&!world.progress.buy(shop,item))return false;
      take(item);
      manager.audio?.tray?.();
      if(!world)q.notify('已取餐 · '+items[item].name+'，到空位坐下享用');
      refresh();world?.save();return true;
    };
    q.add=k=>{
      if(t.stage!=='carry'||!items[t.item].noodleBar||![1,2].includes(k)||(t.garnish&k))return false;
      if(!state.hp||!s.inside||s.seated)return false;
      t.garnish|=k;
      if(data?.serving)data.serving.garnish=t.garnish;
      manager.audio?.cutlery?.(false);
      q.notify('已加'+(k===1?'葱花':'花生米')+(t.garnish===3?' · 找个空座享用':''));
      refresh();world?.save();return true;
    };
    q.returnTray=()=>{
      if(t.stage!=='empty'||!s.inside||s.seated)return false;
      clear();manager.audio?.tray?.();q.notify('已归还餐盘');
      refresh();world?.save();return true;
    };
    function finish(){
      t.stage='empty';t.elapsed=1;
      if(s.seated)s.seated.extra=null;
      if(data?.serving?.site===shop)delete data.serving;
      manager.audio?.tray?.();q.notify('用餐结束 · 北侧楼梯旁有餐具回收台');
      refresh();
    }
    function eat(){
      if(t.stage!=='carry'||!s.seated||!state.hp)return;
      if(world){
        if(!data.bag[t.item]){finish();return}
        world.consume(t.item);
        delete data.serving;
      }
      t.stage='eating';t.elapsed=0;s.seated.extra=null;
      manager.audio?.tray?.();
      if(!manager.reducedMotion)manager.orient(s.site.yaw(s.seated.yaw),-.637);
      world?.save();
    }
    for(const seat of s.seats){
      seat.sit=()=>{
        if(t.stage==='carry'){
          seat.extra={label:'享用 · '+items[t.item].name,run:eat};
          manager.orient(s.site.yaw(seat.yaw),-.613);
        }
      };
      seat.stand=()=>{
        seat.extra=null;
        if(t.stage==='eating')finish();
      };
    }
    s.working=()=>!!q.order||t.stage!=='none';
    const dispose=s.dispose;
    s.dispose=()=>{clear();dispose?.()};
    s.update((dt,p)=>{
      if(t.stage==='eating'){
        t.elapsed=min(1,t.elapsed+dt/(manager.reducedMotion?1.948:motion.duration(t.item)));
        if(t.elapsed>=1)finish();
      }else if(t.stage==='carry'&&world&&!data.bag[t.item]){
        finish();
      }
      if(t.stage!=='none'&&(!state.hp||!s.inside&&!s.onPassage)){
        if(world&&state.hp&&t.stage==='carry')q.notify('三餐已打包 · 可在背包中享用');
        clear();refresh();
      }
      const carrying=t.stage!=='none';
      if(s.carrying!==carrying){
        s.carrying=carrying;
        document.body.classList.toggle('withTray',carrying);
      }
      const zone=s.onPassage?s.rooms.flight:s.site.level(p.z)===2?upperHall:dining;
      display.reset(zone);
      const held=grip(dt,p,carrying&&!s.seated,zone);
      const busy=motion.move(t,zone);
      if(carrying)display.show(s.seated?[...s.seated.desk,-s.seated.yaw]:held,t,busy,!!s.seated);
    });
  };
})();
