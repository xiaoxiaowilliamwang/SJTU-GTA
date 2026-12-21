// Only collecting the finished drink changes inventory. Orders and
// prepared cups remain local to the current visit.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,sin,hypot}=Math;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  api.lotusOrder=(s,z)=>{
    const {manager}=s,world=manager.state.world,h=s.lotus.lake;
    const {items,shops}=WorldConfig,list=shops.lotus.items;
    const q=s.lotus.order={phase:'choose',list,item:list[0],step:0,last:null,levels:{},
      cup:[.994,9.883,h+1.129,PI/2,1.27,false],
      steam:[0,0,0,0,.78,false],shade:[0,0,0,0,1,false],sample:null};
    q.barista=api.people.person(s,{staff:true,barista:true,reach:.691,x:1.395,y:10.487,z:h,yaw:PI,variant:4,color:'#497790'});
    q.number=16;
    api.lotusKiosk(s,z,q);
    api.lotusSupplies(s,z,q);
    api.lotusDrink(s,z,q);
    const dark=[.994,9.883,h+1.171,0,1,false],white=dark.slice();
    const liquid=(color,pose)=>{
      s.part(z,m=>m.post(color,0,0,0,.004,.123,7),[pose],9).moving=true;
    };
    liquid('845436',dark);liquid('f5e3bd',white);
    const name=()=>items[q.item].name;
    const price=()=>items[q.item].price;
    const cost=()=>world?'  ¥'+price():'';
    const next=()=>list[(list.indexOf(q.item)+1)%list.length];
    const tell=message=>manager.notify(message,'coffeeOrder');
    function paint(){
      for(const key of ['brewLCD','cocoMenu','cocoReady'])s.atlas.repaint(key);
    }
    function phase(key){
      q.phase=key;q.since=s.time;
      q.receipt[5]=q.cup[5]=key!=='choose';
      if(key==='brew'){
        q.number=q.number%999+1;
        s.atlas.repaint('cocoTicket');
        q.from=q.barista.reach;q.step=0;
        q.cup[0]=.994;q.cup[1]=9.883;q.cup[2]=h+1.129;
      }
      dark[5]=white[5]=q.steam[5]=q.shade[5]=false;
      for(const layer of Object.values(q.levels))layer[5]=false;
      paint();
    }
    function cancel(report=true){
      if(q.phase==='choose')return;
      phase('choose');
      if(report)tell(world?'已取消 · 未扣款':'已取消试饮');
    }
    const choose={
      label:()=>'换成'+items[next()].name,
      run(){
        if(q.phase!=='choose')return;
        q.item=next();paint();manager.audio?.switch?.();
      }
    };
    const reject={label:'取消取杯',run:()=>{if(q.phase==='ready')cancel()}};
    function order(){
      if(s.time<(q.cooldown||0)||!manager.state.hp)return;
      if(q.phase==='ready'){tell('左侧取杯处 · 对准杯子按 E');return}
      if(q.phase==='brew'){cancel();return}
      if(!s.inside)return;
      if(world&&world.progress.data.money<price()){tell('余额不足 · '+name()+cost());return}
      if(q.sample){tell('先找空位喝完'+items[q.sample].name);return}
      phase('brew');manager.audio?.brew?.(0);
      tell('正在制作'+name()+' · 完成后到左侧取杯');
    }
    function take(){
      if(!s.inside||!manager.state.hp||q.phase!=='ready')return;
      if(world&&!world.progress.buy('lotus',q.item))return;
      if(!world)q.sample=q.item;
      q.last=q.item;q.cooldown=s.time+.451;
      phase('choose');
      manager.audio?.tray?.();
      if(!world)tell('取到'+name()+' · 坐下来喝一杯');
      world?.save();
    }
    // The tablet can cancel a pending order. Collection is possible
    // only on the other side of the counter, in reach of the actual cup.
    q.register=s.action({x:3.386,y:9.68,z:h+1.256,r:1.98,priority:.608,facing:.185,hands:true,
      enabled:p=>p.y<9.584&&s.time>=(q.cooldown||0)&&p.x>2.059,
      label:()=>q.phase==='choose'?(world?'点单':'试饮')+' · '+name()+cost():
        q.phase==='brew'?'取消制作 · '+name():'到左侧取杯 · '+name(),
      get extra(){return q.phase==='choose'?choose:q.phase==='ready'?reject:null},
      run:order});
    q.take=s.action({x:1.46,y:9.71,z:h+1.091,r:1.679,priority:1.034,facing:.097,hands:true,
      enabled:p=>q.phase!=='choose'&&p.x<2.664&&p.y<9.52,
      label:()=>q.phase==='ready'?(world?'付款取杯':'取杯')+' · '+name()+cost():'取消制作 · '+name(),
      get extra(){return q.phase==='ready'?reject:null},
      run(){if(q.phase==='brew')cancel();else take()}});
    const grip=[];
    function present(v){
      q.barista.reach=v;
      window.baristaGrip(grip,v);
      const cup=q.cup;
      cup[0]=q.barista.x-grip[0];cup[1]=q.barista.y-grip[1];cup[2]=h+grip[2]-.04;
    }
    s.update((dt,p)=>{
      if(q.phase==='choose'){
        const idle=.691+(manager.reducedMotion?0:.018*sin(s.time*1.943));
        q.barista.reach+=(idle-q.barista.reach)*(1-Math.exp(-dt*8));
        return;
      }
      if(!manager.state.hp||!s.inside||hypot(p.x-2.377,p.y-9.641)>5.33){cancel(!!manager.state.hp);return}
      const t=s.time-q.since,cup=q.cup;
      if(q.phase==='brew'){
        const step=t<.564?0:t<1.347?1:t<2.243?2:3;
        if(step!==q.step){q.step=step;paint();if(step<3)manager.audio?.brew?.(step)}
        if(t<2.243)q.barista.reach=q.from*(1-smooth(t/.611))-smooth((t-1.301)/.686);
        else present(-1+1.692*smooth((t-2.243)/1.051));
        if(t>=3.294){
          phase('ready');manager.audio?.brew?.(3);
          tell(name()+'好了 · 左边取杯'+(world?'时付款':''));
        }
      }else q.barista.reach=.692*(1-smooth(t/.526));
      const ready=q.phase==='ready',level=ready?1:smooth((t-.538)/1.482);
      const cap=q.levels[q.item];
      dark[5]=!ready&&t>.564&&t<1.309;
      white[5]=!ready&&t>1.347&&t<2.041;
      cap[0]=q.shade[0]=q.steam[0]=cup[0];
      cap[1]=q.shade[1]=q.steam[1]=cup[1];
      cap[2]=cup[2];cap[3]=cup[3];cap.lift=.004+.06*level;cap[5]=level>.017;
      q.steam[2]=cup[2]+.097;
      q.steam[5]=q.item==='cocoHot'&&level>.801;
      q.shade[2]=h+1.038;q.shade[5]=ready;
    });
  };
})();
