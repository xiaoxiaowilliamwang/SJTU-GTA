// A single physical line shared by NPCs and the player. The player moves
// under their own control, so joining never snaps them onto a floor decal.
'use strict';
(() => {
  const api=window.SJTUInteriors,{people:P,foodArt:A}=api;
  const {cos,sin,PI,hypot}=Math;
  const serviceY=20.173;
  function trays(s,z,b){
    const {manager,cafe}=s,{state}=manager;
    const world=state.world,data=world?.progress.data;
    const groups={morsel:[],tray:[],trayShade:[],sticks:[],dishes:[],cup:[],plate:[],rice:[],
      meat:[],duo:[],chicken:[],combo:[],egg:[],clay:[],gravy:[],dessert:[],snow:[],fruit:[],broth:[]};
    if(cafe.upper)Object.assign(groups,{redTray:[],greenPlate:[],amberPlate:[]});
    for(const [id,poses]of Object.entries(groups)){
      const part=s.part(z,cafe.venue.dishes?.[id]||A[id],poses,id==='morsel'?6.65:id==='egg'||id==='trayShade'||id==='sticks'?13:id==='tray'||id==='redTray'?31:19);
      part.moving=true;
      if(['tray','redTray','greenPlate','amberPlate','rice','meat','duo','chicken','combo','dishes','cup','plate','clay'].includes(id)&&!cafe.venue.dishes?.[id]){
        part.detail={distance:4.114,far:false};
        const lite=s.part(z,m=>A[id](m,true),poses,part.range);
        lite.detail={distance:4.114,far:true};
        lite.moving=true;
      }
    }
    const grip=api.carrier(s,z,'tray');
    const motion=cafe.motion=api.diningMotion(s,z);
    const sides=[],refreshSides=()=>sides.forEach(update=>update());
    const ticket=data?.serving;
    const lunch=cafe.tray={stage:'none',item:null,elapsed:0,main:false,sweet:false,flavor:0,self:false};
    if(ticket?.site===s.site.id&&data.bag[ticket.item]){
      lunch.stage='carry';lunch.item=ticket.item;lunch.self=!!ticket.self;
      lunch.main=!!ticket.main;lunch.sweet=!!ticket.sweet;lunch.flavor=ticket.flavor||0;
    }
    function show([x,y,Z,angle=0],meal,step=0,seated=false,bite=null,hand=null){
      const {main}=meal,feast=meal.rich||meal.item==='feast';
      const pose=[x,y,Z,angle];
      const entree=!meal.self||!!meal.item||!!meal.meal;
      groups[meal.self?'redTray':'tray'].push(pose);groups.dishes.push(pose);
      if(entree){
        const plate=main?'clay':meal.self?(feast?'amberPlate':'greenPlate'):'plate';
        groups[plate].push(pose);
      }
      if(seated)groups.trayShade.push(pose);
      if(!hand?.sticks&&!bite)groups.sticks.push(pose);
      if(bite?.food){
        const [u,v,w]=bite.tip,c=cos(angle),h=sin(angle),d=v-.674;
        const rice=bite.pose??=[];
        rice[0]=x+c*u-h*d;rice[1]=y+h*u+c*d;rice[2]=Z-.783+w;rice[3]=angle;
        groups.morsel.push(rice);
      }
      const top=main?[x,y,Z+.031,angle]:pose;
      const time=step*motion.duration;
      // Clear a portion progressively into its own dish as it is eaten.
      const portion=(base,dx,dy,h,start,end)=>{
        if(!hand||time<=start)return base;
        const t=Math.min(1,(time-start)/(end-start)),k=t*t*(3-2*t);
        const c=cos(angle),u=sin(angle);
        return [base[0]+k*(dx*c-dy*u),base[1]+k*(dx*u+dy*c),base[2]+h*k,angle,1-k];
      };
      if((hand?time<1.099:step<.34)&&feast)groups.egg.push(portion(top,-.102,-.031,.097,.922,1.099));
      if(entree&&(hand?time<1.382:step<.65)){
        if(main)groups.gravy.push(portion(pose,-.107,-.031,.048,1.05,1.382));
        const dish=main?(feast?'combo':'chicken'):(feast?'duo':'meat');
        groups[dish].push(portion(top,-.107,-.031,.038,.971,1.382));
      }
      if(hand?time<2.498:step<1)groups.rice.push(portion(pose,.074,.061,.037,2.056,2.498));
      if(!hand?.cup){
        groups.cup.push(pose);
        if(hand?time<3.476:step<1)groups[A.side(meal)].push(pose);
      }
    }
    function finish(){
      lunch.stage='empty';lunch.elapsed=1;refreshSides();
      manager.audio?.tray?.();
      if(data)delete data.serving;
      manager.notify(s.seated?.z===cafe.upper?'用餐结束 · 自选餐台右侧可还盘':'用餐结束 · 出口旁可归还餐盘');
    }
    function eat(){
      if(lunch.stage!=='carry')return;
      if(world){
        if(!data.bag[lunch.item]){finish();return}
        delete data.serving;
        world.consume(lunch.item);
      }
      lunch.stage='eating';lunch.elapsed=0;
      manager.audio?.tray?.();
      manager.orient(s.site.yaw(s.seated.yaw),-.613);
      if(!world)manager.notify('正在用餐 · '+WorldConfig.items[lunch.item].name);
      world?.save();
    }
    function collect(){
      if(lunch.stage!=='prepared')return;
      lunch.stage='carry';refreshSides();s.atlas.repaint('terminal');manager.audio?.tray?.();
      manager.notify('端好餐盘 · 找一张空椅坐下用餐');
    }
    cafe.serve=(item,self)=>{
      lunch.item=item;lunch.stage=self?'carry':'prepared';lunch.elapsed=0;
      lunch.main=false;lunch.self=!!self;lunch.sweet=!!self?.sweet;lunch.flavor=self?.flavor||0;
      if(data){
        data.serving={site:s.site.id,item};
        if(self)Object.assign(data.serving,{self:true,sweet:lunch.sweet,flavor:lunch.flavor});
      }
      refreshSides();
      s.atlas.repaint('terminal');
      manager.audio?.tray?.();
      world?.save();
    };
    s.action({x:0,y:20.906,z:b+1.095,r:2.022,priority:1.77,facing:-1,
      enabled:()=>lunch.stage==='prepared',label:'端起餐盘',run:collect});
    // Exchange part of the paid meal, without issuing another item.
    for(const [x,key] of [[-5.68,'main'],[5.68,'sweet']]){
      const {venue}=cafe;
      const label=()=>key==='main'?(lunch.item==='feast'?venue.large:venue.small):A.sweets[lunch.flavor];
      // Draw the same side-option state on its physical reader and the tray.
      // A restored meal is already on the tray before the first frame.
      const id='side-'+key,{text,background}=api.art;
      const choices=key==='sweet'?cafe.sweets:[cafe.samples.main];
      let current,chosen;
      s.atlas.add(id,236,106,(c,w,h)=>{
        background(c,w,h,'123b39');
        text(c,x<0?'03':'05',15,27,26,'91e0ce',600);
        text(c,current?label():venue.stalls[+(x>0)],w-13,28,30,'fff3c6',600,'right',158);
        const msg=current===2?'已换配　可换回':current===1?'免费换配':'请先到 04 点餐';
        text(c,msg,w-13,74,29,current===2?'ffcf83':'90f9d7',600,'right',211);
      });
      s.part(z,m=>m.sign(id,x+.909,21.003,b+1.307,.231,.103,0,true),null,12);
      function update(){
        const next=lunch.stage==='carry'||lunch.stage==='eating'?(lunch[key]?2:1):0;
        const option=key==='sweet'?lunch.flavor:0;
        if(next===current&&option===chosen)return;
        current=next;chosen=option;
        cafe.samples[key]=choices[chosen];
        for(const [i,pose]of choices.entries())pose[5]=current!==2||i!==chosen;
        s.atlas.repaint(id);
      }
      function swap(taken,flavor=0){
        if(lunch.stage!=='carry')return;
        lunch[key]=taken;
        if(key==='sweet')lunch.flavor=flavor;
        update();
        manager.audio?.tray?.();
        manager.notify(taken?'已换成'+label():key==='sweet'?'已换回热汤':'已换回原套餐');
        if(data?.serving){
          data.serving[key]=taken;
          if(key==='sweet')data.serving.flavor=flavor;
          world.save();
        }
      }
      const next=()=>(lunch.flavor+1)%A.sweets.length;
      const sweetChoice={label:()=>'换成'+A.sweets[next()]+' · 免费',run:()=>swap(true,next())};
      sides.push(update);
      update();
      s.action({x,y:21.044,z:b+1.237,r:2.44,enabled:()=>!cafe.buffet?.active&&(lunch.stage==='none'||lunch.stage==='carry'),
        label:()=>lunch.stage==='none'?'询问'+venue.stalls[+(x>0)]:
          lunch[key]?(key==='main'?'换回原味套餐':'换回热汤'):'换成'+label()+' · 免费',
        get extra(){return key==='sweet'&&lunch.stage==='carry'?sweetChoice:null},
        run(){
          if(lunch.stage==='none'){
            manager.notify('先到 04 号窗口点餐，端着餐盘来换'+(key==='main'?venue.small:'一份甜品'));
            return;
          }
          swap(!lunch[key]);
        }});
    }
    const [x,y]=cafe.bin;
    function dropOff(x,y,h,put){
      s.action({x,y,z:h+.976,r:2.34,priority:.675,enabled:()=>lunch.stage==='empty',
        label:'归还餐盘',run(){
          if(lunch.stage!=='empty')return;
          lunch.stage='none';lunch.item=null;lunch.elapsed=0;
          put(lunch.self);
          manager.notify('餐盘已归还');
        }});
    }
    dropOff(x,y+.685,b,cafe.returnTray);
    if(cafe.upper)api.diningBuffet(s,z,cafe.upper,dropOff);
    for(const seat of s.seats){
      seat.sit=()=>{
        if(lunch.stage==='prepared')collect();
        if(lunch.stage==='carry'){
          seat.extra={label:'用餐 · '+WorldConfig.items[lunch.item].name,run:eat};
          manager.orient(s.site.yaw(seat.yaw),-.573);
        }else seat.extra=null;
      };
      seat.stand=()=>{
        seat.extra=null;
        if(lunch.stage==='eating')finish();
      };
    }
    function clear(){
      if(data?.serving?.site===s.site.id)delete data.serving;
      const prepared=lunch.stage==='prepared';
      lunch.stage='none';lunch.item=null;s.carrying=false;
      refreshSides();
      if(prepared)s.atlas.repaint('terminal');
      document.body.classList.remove('withTray');
    }
    s.dispose=clear;
    let previous=false;
    return (dt,p)=>{
      if(lunch.stage==='prepared'&&hypot(p.x,p.y-20.91)>2.31)collect();
      if(lunch.stage==='eating'){
        if(s.seated)s.seated.extra=null;
        lunch.elapsed+=dt/(manager.reducedMotion?2.165:motion.duration);
        if(lunch.elapsed>=1)finish();
      }
      if(world&&['carry','prepared'].includes(lunch.stage)&&!data.bag[lunch.item]){
        if(s.seated)s.seated.extra=null;
        finish();
      }
      if((previous&&!s.inside)||!state.hp){
        if(lunch.stage==='carry'&&world)manager.notify('已打包 · 在背包里可找到套餐');
        clear();
      }
      previous=s.inside;
      const draft=cafe.buffet;
      const carrying=draft?.active?!draft.onPad:lunch.stage!=='none'&&lunch.stage!=='prepared';
      if(!!s.carrying!==carrying){
        s.carrying=carrying;
        document.body.classList.toggle('withTray',carrying);
      }
      for(const poses of Object.values(groups))poses.length=0;
      for(const n of s.people){
        if(!n.meal)continue;
        if(n.seat)show([...n.seat.desk,-n.seat.yaw],n,n.avatar.bite.eaten,true,n.avatar.bite);
        else show([n.x+.382*sin(n.yaw),n.y+.382*cos(n.yaw),n.avatar.z+1.041,-n.yaw],n,n.finished?1:0);
      }
      const held=grip(dt,p,carrying&&!s.seated),hand=motion.move(lunch);
      if(draft?.active){
        show(draft.onPad?draft.pad:held,draft);
        return;
      }
      if(lunch.stage==='none')return;
      if(lunch.stage==='prepared')show([0,20.912,b+1.008],lunch);
      else if(s.seated)show([...s.seated.desk,-s.seated.yaw],lunch,lunch.elapsed,true,null,hand);
      else show(held,lunch,lunch.elapsed);
    };
  }
  function service(s,z,b){
    const {cafe,manager}=s,{order:q,tray}=cafe;
    const {world}=manager.state,items=WorldConfig.items;
    const {line}=q;
    let remaining=5.6;
    const active=()=>line.includes('player');
    s.working=()=>active()||tray.stage==='prepared'||!!cafe.buffet?.active;
    function repaint(){
      s.atlas.repaint('number');s.atlas.repaint('terminal');
    }
    function advance(){
      for(let i=0;i<line.length;i++){
        const n=line[i];
        if(n==='player')continue;
        const y=serviceY-i*1.467;
        if(hypot(n.x,n.y-y)>.06){
          P.route(n,[[0,y]],()=>{n.yaw=0});
        }
      }
      remaining=2.37;
      if(line[0]==='player'){
        manager.audio?.switch();
        manager.notify('轮到你了 · 前往 04 号窗口确认套餐');
      }
      repaint();
    }
    function cancel(){
      const index=line.indexOf('player');
      if(index<0)return;
      line.splice(index,1);advance();manager.notify('已离开队伍，未扣款');
    }
    cafe.cancel=cancel;
    const customer=()=>s.viewer;
    function atTill(){
      const p=customer();
      return p.y>19.261&&Math.abs(p.x)<1.088&&line[0]==='player';
    }
    const select=()=>{
      q.selected=q.selected==='meal'?'feast':'meal';
      manager.audio?.switch();repaint();
      const item=items[q.selected];
      manager.notify(item.name+' · '+item.description+(world?'　能量 +'+item.energy:''));
    };
    const cost=id=>world?' ¥'+world.progress.price('canteen',id):'';
    s.action({hands:true,x:0,y:16.848,z:b+1.222,r:5.001,priority:4.77,facing:-1.01,
      enabled:()=>tray.stage==='none'&&!cafe.buffet?.active&&Math.abs(customer().x)<(customer().y<13.817?1.49:1.026),
      label:()=>{
        const i=line.indexOf('player');
        if(i<0)return '排队点餐 · '+items[q.selected].name+cost(q.selected);
        if(atTill())return '确认'+items[q.selected].name+cost(q.selected);
        return i>0?'取消排队 · 前面 '+i+' 人':'取消排队 · 向前到 04 窗';
      },
      extra:{label:()=>{
        const other=q.selected==='meal'?'feast':'meal';
        return '换成'+items[other].name+cost(other);
      },run:select},
      run(){
        if(!active()){
          line.push('player');
          repaint();
          manager.audio?.switch();
          manager.notify(line.length>1?'已排队 · 轮到你时请走到窗口':'请向前走到 04 号窗口');
        }else if(!atTill()){
          cancel();
        }else{
          if(world&&!world.progress.buy('canteen',q.selected))return;
          line.shift();advance();
          cafe.serve(q.selected);
          world?.interactions.arrived('canteen');
        }
      }
    });
    const seats=['43','44','47'];
    const doorOut=cafe.doors.at(-1),doorIn=cafe.doors[0];
    function queue(n){
      if(active()||line.length>=3){
        P.wait(n,2.23,()=>queue(n));return;
      }
      const end=serviceY-line.length*1.467;
      line.push(n);repaint();
      P.route(n,[[0,13.228],[0,end]],()=>{n.yaw=0});
    }
    function returnDishes(n){
      // Keep to the right on the stair. Cross the dining room between
      // table rows, clear of the ropes in front of the counter.
      const path=n.gallery?[
        [-10.333,18.46],[-10.38,6.628],[-15.103,6.611],[-15.12,19.461],
        [-2.301,19.459],[-2.226,10.314],[7.414,10.384]
      ]:[[7.428,18.355]];
      P.route(n,[...path,[7.428,5.185],[8.919,4.252]],()=>{
        n.meal=false;n.finished=false;
        cafe.returnTray();
        P.route(n,[[7.321,4.238],[5.25,3.35],[5.25,1.058],[5.25,-1.51,doorOut],
          [5.25,-3.589],[0,-3.62],[-5.25,-3.61],[-5.25,-1.43],
          [-5.25,1.573,doorIn],[-5.25,3.775],[-1.889,3.761],[-1.844,11.184]],()=>{
          queue(n);
        });
      });
    }
    function findSeat(n){
      const choices=n.gallery?['59','56','51','60','63','64']:[n.preferred,...seats,'48'];
      const t=choices.map(id=>s.seats.find(a=>a.id===id)).find(
        a=>a&&!a.owner&&!s.people.some(p=>p.aim===a));
      if(!t){P.wait(n,1.3,()=>findSeat(n));return}
      n.aim=t;
      P.route(n,[[t.x,n.gallery?18.457:18.341]],()=>{
        n.aim=null;
        // The player may have sat down while the diner was approaching.
        if(!P.sit(s,n,t,16.72+(n.avatar.id%4)*2.73))findSeat(n);
      });
    }
    function takeMeal(n){
      n.meal=true;n.finished=false;
      const route=n.gallery?[
        [-2.18,20.107],[-2.167,18.891],[-13.525,18.882],[-13.55,5.791],
        [-10.438,5.962],[-10.38,18.457]
      ]:[[2.18,20.107],[2.167,18.351]];
      P.route(n,route,()=>findSeat(n));
    }
    for(const [i,id]of seats.entries()){
      const n=P.person(s,{x:0,y:serviceY-i*1.467,z:b,yaw:0,preferred:id,rich:i===1});
      n.gallery=!!cafe.upper&&i===1;
      if(n.gallery){n.main=true;n.sweet=true;n.flavor=1}
      n.leave=()=>{
        if(!P.rise(s,n,n.x,n.gallery?18.457:18.334))return;
        n.finished=true;returnDishes(n);
      };
      line.push(n);
    }
    // Lantern under the display changes with the player's turn.
    const ready=[q.displayX,21.019,b+1.549,0,1,false];
    s.part(z,m=>m.box('lit:66ffc3',0,0,0,1.407,.041,.038),[ready],19);
    s.update((dt,p)=>{
      if(active()&&(!s.inside||s.seated||p.y<11.359||p.y>21.33||Math.abs(p.x)>1.815))cancel();
      ready[5]=line[0]==='player';
      const n=line[0];
      if(!n||n==='player'||n.phase==='walking'||!s.inside||p.y<4.476)return;
      remaining-=dt;
      if(remaining<=0){
        line.shift();takeMeal(n);advance();
      }
    });
  }
  api.canteenService=function(s,z,b){
    for(const [i,x]of [-5.87,-.455,5.283].entries()){
      api.people.person(s,{x,y:22.672,z:b,yaw:PI,variant:3,staff:true,color:i===1?'#f2eee0':'#e8d4c5'});
    }
    const diners=['01','07','12','14','17','22','23','27','32','35','41','46'];
    if(s.cafe.upper)diners.push('49','52','54','58','61','65','70','76','79');
    for(const id of diners){
      const n=api.people.person(s,{meal:true,rich:Number(id)%3===0});
      n.main=n.avatar.id%3===0;n.sweet=n.avatar.id%4===2;n.flavor=Number(id)%3;
      n.self=+id>=49&&!n.main;
      api.people.sit(s,n,s.seats.find(a=>a.id===id),Infinity);
    }
    const arrange=trays(s,z,b);
    service(s,z,b);
    return arrange;
  };
})();
