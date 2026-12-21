// Pay on collection. The paper cup, register, sounds and clerk follow one
// order. Pending orders never enter a save, paid drinks use the usual bag.
'use strict';
(() => {
  const api=window.SJTUInteriors,{people:P}=api,{PI,cos,sin,hypot}=Math,H=PI/2;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function patrons(s,z,b){
    const bar=s.coffee;
    bar.clerk=P.person(s,{staff:true,barista:true,reach:.921,
      x:-.724,y:5.172,z:b,yaw:PI,color:'#d7c7a6',variant:3});
    const seat=n=>s.seats[n-1];
    // A customer visits the bar, stops by the window and takes a break
    // outside. Wait when the window seat is in use, or take a free one.
    api.marketRoute(s,b,bar.door);
    const patron=bar.customer=P.person(s,{x:1.693,y:3.208,z:b,variant:2,cafeSip:{delay:2.214,pause:6.37},asked:-17});
    api.coffeeGuests(s,z,patron);
    const queue=()=>P.route(patron,[[.637,2.288],[1.693,3.208]],stop);
    function stop(){
      patron.yaw=.15;
      P.wait(patron,3.55,()=>{
        const chair=[2,3,4].map(seat).find(k=>!k.owner&&P.clear(s,patron,k.x,1.714,b,.673));
        if(!chair){leave();return}
        P.route(patron,[[.849,2.189],[-3.581,2.282],[chair.x,2.278],[chair.x,1.714]],()=>{
          // A player can take the chair on the way over. Never step
          // through them if routing had to end on a neighbouring tile.
          if(hypot(chair.x-patron.x,1.714-patron.y)>.12||
             !P.clear(s,patron,chair.x,1.4,b,.569)||
             !P.sit(s,patron,chair,16.39))leave();
        });
      });
    }
    function leave(){
      const door=bar.door;
      P.route(patron,[[patron.x,2.44],[-2.949,2.44],[.61,2.162],[.61,-1.892,door],[2.793,-1.853]],()=>{
        patron.yaw=2.94;
        P.wait(patron,9.18,()=>P.route(patron,[[.609,-1.893],[.609,1.825,door]],queue));
      });
    }
    patron.leave=()=>{
      if(![0,-.379,.379,-.634,.634].some(dx=>P.rise(s,patron,patron.x+dx,1.745)))return;
      leave();
    };
    P.wait(patron,2.7,stop);
  }

  function machine(s,z,b){
    const bar=s.coffee,{manager}=s,world=manager.state.world;
    const goods=WorldConfig.items;
    const cake=api.coffeeDessert(s,z);
    const [u,v,tray]=bar.group,scale=1.27;
    const cup=bar.cup=[u,v,tray,H,scale,false],steam=[u,v,tray+.095,0,.8,false];
    const stream=[u,v,tray+.044,0,1,false],grip=[];
    const present=t=>{
      const clerk=bar.clerk;
      clerk.reach=t;
      window.baristaGrip(grip,t);
      cup[0]=clerk.x-grip[0];
      cup[1]=clerk.y-grip[1];
      cup[2]=clerk.z+.004+grip[2]-.047;
    };
    const part=(build,cells,dist=9)=>{
      const q=s.part(z,build,cells,dist);q.moving=true;return q;
    };
    part(api.cupRig.cup,[cup]);
    part(api.cupRig.vapor,[steam]);
    part(m=>m.post('70422e',0,0,0,.0037,.103,7),[stream]);
    const tops={};
    const light=[.547,4.248,bar.top+.164,0,1,false];
    part(m=>m.box('lit:94ff95',0,0,0,.027,.006,.012),[light],16);
    const desk=bar.desk={z:b,atDesk:true,first:[0,0,0,0,1,false],paperCup:[0,0,0,0,1,false]};
    const arm=api.cupRig.armature(s,z,desk);
    const hot=[0,0,0,0,.58,false],shade=[0,0,0,0,1,false];
    part(api.cupRig.vapor,[hot]);
    part(api.cupRig.contact,[shade]);
    const foam=desk.foam={};
    for(const key of bar.choices){
      const counter=tops[key]=[0,0,0,H,scale,false];
      counter.tilt=new Float32Array([1,0,1,0]);
      const table=foam[key]=[0,0,0,0,1,false];
      table.tilt=desk.paperCup.tilt;
      part(m=>api.cupRig.waterline(m,'foam'+key),[counter,table],7).tiltable=true;
    }

    function change(phase){
      bar.phase=phase;bar.since=s.time;
      cup[5]=phase!=='choose';
      if(phase==='brew'){
        cup[0]=u;cup[1]=v;cup[2]=tray;
        bar.from=bar.clerk.reach;bar.step=0;
      }
      light[5]=phase==='ready';
      stream[5]=steam[5]=false;
      for(const cap of Object.values(tops))cap[5]=false;
      s.atlas.repaint('brewLCD');
      s.atlas.repaint('steamGauge');
    }
    function cancel(tell=true){
      change('choose');
      if(tell)manager.notify(world?'已取消 · 未扣款':'已取消试饮','coffeeOrder');
    }
    const price=()=>goods[bar.item].price;
    function sound(step){
      bar.step=step;
      if(step===1||step===2){
        s.atlas.repaint('brewLCD',[20,163,368,231]);
        s.atlas.repaint('steamGauge');
      }
      manager.audio?.brew?.(step);
    }
    const cost=()=>world?'  ¥'+price():'';
    const choose={
      label:()=> '换成'+goods[bar.choices.find(id=>id!==bar.item)].name,
      run(){
        if(bar.phase!=='choose')return;
        bar.item=bar.choices.find(id=>id!==bar.item);
        s.atlas.repaint('brewLCD');
        manager.audio?.switch?.();
      }
    };
    const reject={label:'取消取饮',run:()=>{if(bar.phase==='ready')cancel()}};
    const register=bar.register=s.action({
      x:-.102,y:4.01,z:bar.top+.181,r:2.029,hands:true,facing:.1,priority:.72,
      enabled:p=>p.y<4.05&&s.time>=(bar.cooldown||0),
      label:()=>bar.phase==='ready'?(world?'付款取饮':'取饮')+' · '+goods[bar.item].name+cost():
        bar.phase==='brew'?'取消制作':(world?'点单':'试饮')+' · '+goods[bar.item].name+cost(),
      get extra(){return bar.phase==='choose'?choose:bar.phase==='ready'?reject:null},
      run(){
        if(s.time<(bar.cooldown||0))return;
        if(bar.phase==='choose'){
          if(world&&world.progress.data.money<price()){
            manager.notify('余额不足 · '+goods[bar.item].name+cost(),'coffeeOrder');return;
          }
          if(!world&&bar.sample){manager.notify('先到空座喝完手里的'+goods[bar.sample].name);return}
          change('brew');sound(0);
          manager.notify('正在制作'+goods[bar.item].name+(world?' · 取杯时付款':''),'coffeeOrder');
        }else if(bar.phase==='brew'){
          cancel();
        }else{
          if(world&&!world.progress.buy('coffee',bar.item))return;
          if(!world)bar.sample=bar.item;
          bar.last=bar.item;
          bar.cooldown=s.time+.696;
          change('choose');
          manager.audio?.tray?.();
          if(!world)manager.notify('取到'+goods[bar.item].name+' · 找空座坐下喝一杯');
          world?.save();
        }
      }
    });
    function brew(dt,p){
      if(bar.phase==='choose'){
        // Rest the hand beside the collection mat when there is no order.
        const idle=.921+(manager.reducedMotion?0:.017*sin(s.time*1.77));
        bar.clerk.reach+=(idle-bar.clerk.reach)*(1-Math.exp(-dt*9));
        return;
      }
      if(!s.inside||hypot(p.x-register.x,p.y-register.y)>4.051||!manager.state.hp){
        cancel(!!manager.state.hp);return;
      }
      const t=s.time-bar.since;
      if(bar.phase==='brew'){
        if(t>=.634&&bar.step<1)sound(1);
        if(t>=1.422&&bar.step<2)sound(2);
        if(t<2.052)bar.clerk.reach=bar.from*(1-smooth(t/.653))-smooth((t-1.227)/.615);
        else present(-1+2*smooth((t-2.052)/1.118));
        if(t>=3.17){
          change('ready');sound(3);
          manager.notify(goods[bar.item].name+'做好了 · 在吧台取杯','coffeeOrder');
        }
      }
      const ready=bar.phase==='ready',cap=tops[bar.item];
      if(ready)bar.clerk.reach=1-smooth((s.time-bar.since)/.683);
      const level=ready?1:smooth((t-.58)/1.41);
      stream[5]=!ready&&t>.591&&t<1.912;
      steam[5]=level>.613;
      cap[0]=steam[0]=cup[0];cap[1]=steam[1]=cup[1];
      cap[2]=cup[2];cap.lift=.004+.060*level;
      steam[2]=cap[2]+cap.lift*scale+.009;
      cap[5]=level>.02;
    }

    const current=()=>{
      if(!world)return bar.sample;
      const {bag}=world.progress.data;
      return bag[bar.last]?bar.last:bar.choices.find(id=>bag[id]);
    };
    function off(){
      desk.paperCup[5]=shade[5]=hot[5]=false;
      desk.paperCup.tilt.set([1,0,1,0]);
      for(const a of Object.values(foam))a[5]=false;
      arm.hide();
    }
    function sip(){
      const id=current();
      if(!s.seated||!id||bar.sipping||cake.eating||!manager.state.hp)return;
      if(world)world.consume(id);else bar.sample=null;
      bar.sipping={id,start:s.time};
      s.seated.extra=null;
      if(!manager.reducedMotion)manager.orient(s.site.yaw(s.seated.yaw),-.524);
      manager.audio?.drink?.();
      if(!world)manager.notify('课间休息 · '+goods[id].name);
      world?.save();
    }
    const drink={label:()=>current()?'喝'+goods[current()].name:'',run:sip};
    const next=()=>bar.sipping||cake.eating?null:cake.current()?cake.eat:current()?drink:
      bar.books.ticket()?bar.books.read:null;
    function sit(seat){
      document.body.classList.add('cafeSeat');
      seat.extra=next();
      bar.sideCup=!!cake.current();
      const names=[cake.current(),current()].filter(Boolean).map(id=>goods[id].name);
      const copy=bar.books.ticket();
      manager.notify(names.length?'已放到桌上 · '+names.join('和'):copy?
        '《'+WorldConfig.library[copy.id].title+'》 · 第 '+(copy.page+1)+' 节':'休息一会儿 · 书架上的短册可以取阅');
    }
    for(const seat of s.seats){
      seat.sit=()=>sit(seat);
      seat.stand=()=>{
        document.body.classList.remove('cafeSeat');
        bar.sipping=null;seat.extra=null;off();cake.stand();bar.books.close(seat);
      };
    }
    function table(p){
      const seat=s.seated;
      if(!seat)return;
      cake.update();
      if(cake.current()&&!bar.sipping)bar.sideCup=true;
      seat.extra=next();
      const t=bar.sipping?s.time-bar.sipping.start:0;
      if(bar.sipping&&t>=1.714){
        bar.sipping=null;off();return;
      }
      const key=bar.sipping?.id||current();
      if(!key){off();return}
      const [a,b,z]=seat.desk,pose=desk.paperCup,cap=foam[key];
      // Leave the right side clear for the fork and cuff.
      const offset=bar.sideCup?-.181:0,x=a+offset*cos(seat.yaw),y=b-offset*sin(seat.yaw);
      pose[5]=true;
      const lift=manager.reducedMotion?0:smooth(t/.588)*(1-smooth((t-1.185)/.522));
      const tilt=smooth((t-.57)/.509)*(1-smooth((t-1.105)/.34))*1.332*lift;
      const u=sin(p.yaw),v=cos(p.yaw);
      const reach=.066+.0733*sin(tilt)+.0353*cos(tilt),side=.025+.144*sin(PI*lift);
      const height=p.z+s.eyeOffset+1.546-.0733*cos(tilt)+.0353*sin(tilt);
      pose[0]=x+(p.x+u*reach+v*side-x)*lift;
      pose[1]=y+(p.y+v*reach-u*side-y)*lift;
      pose[2]=z+(height-z)*lift+.086*sin(PI*lift);
      pose[3]=H-p.yaw;
      if(lift>0)arm.hand(p,pose[3],tilt);
      else {arm.hide();pose.tilt.set([1,0,1,0])}
      for(const a of Object.values(foam))a[5]=false;
      cap[0]=pose[0];cap[1]=pose[1];cap[2]=pose[2];cap[3]=pose[3];
      cap.lift=.064;cap[5]=t<1.053;
      hot[0]=cap[0];hot[1]=cap[1];hot[2]=cap[2]+cap.lift+.008;hot[5]=t<.487;
      shade[0]=x;shade[1]=y;shade[2]=z+.001;shade[5]=lift<.032;
    }
    s.working=()=>!!s.cupInHand||!!s.seated;
    s.update((dt,p)=>{brew(dt,p);table(p)});
  }
  api.coffeeService=(s,z,b)=>{
    machine(s,z,b);
    patrons(s,z,b);
  };
})();
