// One player's paid dish stays in the ordinary backpack until the first
// bite. The tray is a view of that item, not another unit of inventory.
'use strict';
(() => {
  const api=window.SJTUInteriors,A=api.foodArt,D=api.secondFood;
  const shop='dining2',{sin,cos,max,min}=Math;
  function renderer(s,z){
    const parts=[],poses={};
    function group(id,build){
      const a=poses[id]=[];
      const part=s.part(z,build,a,7.5);
      part.moving=true;parts.push(part);
    }
    for(const name of ['tray','plate','small','pot','riceBowl','soup'])group(name,D[name]);
    for(const name of ['trayShade','sticks','broth','rice'])group(name,A[name]);
    for(const [main,side] of Object.values(D.catalogue)){
      for(const [slot,name] of [[0,main],[1,side]]){
        const key=slot+name;
        if(!poses[key])group(key,m=>D.one(m,name,slot));
      }
    }
    function show(pose,main,side,elapsed=0,hand=null,table=false){
      poses.tray.push(pose);
      if(table)poses.trayShade.push(pose);
      if(!hand?.sticks)poses.sticks.push(pose);
      poses.riceBowl.push(pose);
      const t=elapsed*4.08;
      // Scale towards the food's centre instead of across the tray.
      function portion(id,x,y,h,at,end){
        if(t>=end)return;
        if(t<=at){poses[id].push(pose);return}
        const [u,v,w,a]=pose,k=(t-at)/(end-at),r=k*k*(3-2*k);
        poses[id].push([u+r*(x*cos(a)-y*sin(a)),v+r*(x*sin(a)+y*cos(a)),w+r*h,a,1-r]);
      }
      if(main){
        poses[main==='chickenPot'?'pot':'plate'].push(pose);
        portion(0+main,-.108,-.071,main==='chickenPot'?.099:.042,.967,1.412);
      }
      if(side){
        poses.small.push(pose);
        portion(1+side,-.108,.092,.045,1.333,2.203);
      }
      portion('rice',.074,.061,.046,2.049,2.57);
      if(!hand?.cup){
        poses.soup.push(pose);
        if(t<3.473)poses.broth.push(pose);
      }
    }
    return {show,reset(zone){
      for(const part of parts)part.zone=zone;
      for(const list of Object.values(poses))list.length=0;
    }};
  }
  api.secondMeals=s=>{
    const {items}=WorldConfig;
    const {manager,second:q}=s,{state}=manager,{world}=state,data=world?.progress.data;
    const {publicHall:z}=s.rooms;
    const grip=api.carrier(s,z,'tray'),display=renderer(s,z);
    const motion=api.diningMotion(s,z,{bites:D.bites,cup:D.bowlInHand});
    const lunch=q.meal={stage:'none',item:null,elapsed:0};
    const refresh=()=>{for(const fn of q.signals)fn()};
    q.signals=[];
    function clear(){
      if(data?.serving?.site===shop)delete data.serving;
      Object.assign(lunch,{stage:'none',item:null,elapsed:0});
      s.carrying=false;
      document.body.classList.remove('withTray');
    }
    function take(item){
      const [main,side,bite]=D.catalogue[item];
      Object.assign(lunch,{item,food:main,side,bite,main:main==='chickenPot',elapsed:0,stage:'carry'});
      if(data)data.serving={site:shop,item};
    }
    if(data?.serving?.site===shop&&data.bag[data.serving.item])take(data.serving.item);
    q.price=item=>world?' ¥'+world.progress.price(shop,item):'';
    q.ready=()=>lunch.stage==='none'&&!!state.hp;
    q.canOrder=()=>q.ready()&&!q.queue?.waiting&&!q.pick?.active&&!q.green?.active;
    q.pay=item=>{
      if(!q.ready()||!Object.hasOwn(D.catalogue,item)||!s.inside)return false;
      if(world&&!world.progress.buy(shop,item))return false;
      take(item);
      manager.audio?.tray?.();
      if(!world)manager.notify('取餐 · '+items[item].name+'，请找空位坐下');
      refresh();world?.save();
      return true;
    };
    q.returnTray=()=>{
      if(lunch.stage!=='empty'||s.seated)return false;
      clear();refresh();manager.audio?.tray?.();manager.notify('已归还餐具');
      world?.save();return true;
    };
    function finish(){
      lunch.stage='empty';lunch.elapsed=1;
      if(s.seated?.lamp)s.seated.extra=s.seated.lamp;
      if(data?.serving?.site===shop)delete data.serving;
      manager.audio?.tray?.();
      manager.notify('用餐结束 · 三层都有餐具回收台');
      refresh();
    }
    function eat(){
      if(lunch.stage!=='carry'||!s.seated||!state.hp)return;
      if(world){
        if(!data.bag[lunch.item]){finish();return}
        world.consume(lunch.item);
        delete data.serving;
      }
      lunch.stage='eating';lunch.elapsed=0;s.seated.extra=null;
      manager.audio?.tray?.();
      if(!manager.reducedMotion)manager.orient(s.site.yaw(s.seated.yaw),-.613);
      world?.save();
    }
    for(const seat of s.seats){
      seat.sit=()=>{
        if(lunch.stage==='carry'){
          seat.extra={label:'用餐 · '+items[lunch.item].name,run:eat};
          manager.orient(s.site.yaw(seat.yaw),-.587);
        }else if(q.pick?.active){
          manager.notify('请先到二楼自选餐区的收银台结账');
        }else if(seat.lamp){
          seat.extra=seat.lamp;
        }else if(seat.blind&&lunch.stage==='none'){
          seat.extra=seat.blind.pull;
        }
      };
      seat.stand=()=>{
        seat.extra=null;
        if(lunch.stage==='eating')finish();
      };
    }
    let previous=false;
    const dispose=s.dispose;
    s.dispose=()=>{clear();dispose?.()};
    s.working=()=>q.queue?.waiting||q.green?.active||q.pick?.active||lunch.stage!=='none';
    s.update((dt,p)=>{
      if(lunch.stage==='eating'){
        lunch.elapsed=min(1,lunch.elapsed+dt/(manager.reducedMotion?2.165:motion.duration));
        if(lunch.elapsed>=1)finish();
      }else if(lunch.stage==='carry'&&world&&!data.bag[lunch.item]){
        if(s.seated)s.seated.extra=null;
        finish();
      }
      if((previous&&!s.inside)||!state.hp){
        if(world&&lunch.stage==='carry')manager.notify('二餐已打包 · 可从背包用餐');
        clear();
      }
      previous=s.inside;
      const draft=q.pick?.active;
      const carrying=lunch.stage!=='none'||!!draft;
      if(s.carrying!==carrying){
        s.carrying=carrying;
        document.body.classList.toggle('withTray',carrying);
      }
      const level=s.site.level(p.z),zone=s.openAir(p)?s.rooms.deck:
        [null,s.rooms.street,s.rooms.publicHall,s.rooms.greenHall][level];
      display.reset(zone);
      const held=grip(dt,p,carrying&&!s.seated),hand=motion.move(lunch);
      if(!carrying)return;
      const onTable=!!s.seated,pose=onTable?[...s.seated.desk,-s.seated.yaw]:held;
      if(draft){
        display.show(pose,q.pick.primary(),q.pick.secondary(),0,null,onTable);
      }else display.show(pose,lunch.food,lunch.side,max(0,lunch.elapsed),hand,onTable);
    });
  };
})();
