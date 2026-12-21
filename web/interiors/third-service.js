// The queue, the glass cabinet and the upstairs hatches share one order.
// A cancellation never changes the balance. Only taking the physical tray
// commits the purchase, including when a player returns from the menu.
'use strict';
(() => {
  const api=window.SJTUInteriors,D=api.thirdFood,{abs,min,max,sin,cos,PI}=Math;
  const done=t=>t.active&&t.front()&&t.elapsed>=t.duration;
  const smooth=t=>{const a=min(1,max(0,t));return a*a*(3-2*a)};
  const front=13.486,pitch=1.267;
  function line(s,z,h,x){
    s.part(z,m=>{
      for(const side of [-1,1]){
        const u=x+side*.881;
        for(let i=0;i<4;i++){
          const y=9.18+i*1.243;
          m.post('metal:303c40',u,y,h,.132,.036,13,.127);
          m.post('metal:a3aca8',u,y,h+.036,.029,.794,10);
          m.post('metal:323839',u,y,h+.789,.053,.092,9);
          m.contact(u,y,h+.002,.547,.591,.561);
        }
        m.box('fabric:315478',u,11.048,h+.781,.019,3.736,.064);
      }
      for(let j=0;j<4;j++){
        const y=front-j*pitch;
        m.box('marking:35586c',x,y+.191,h+.005,1.058,.04,.005);
        for(const d of [-1,1]){
          m.oval('marking:886644',x+d*.133,y,h+.01,.043,.093,.003,-.165*d,12,4);
          m.oval('marking:886644',x+d*.111,y-.123,h+.01,.038,.035,.003,0,12,4);
        }
      }
    });
    for(const side of [-1,1])s.solid(x+side*.881,11.049,.136,3.842,h,.875);
  }
  function staff(s,t){
    const chef=api.people.person(s,{x:t.x,y:15.921,z:t.h,yaw:PI,variant:3,staff:true,
      chef:true,reach:-.865,color:t.key==='ethnic'?'#e3eee8':t.key==='bridge'?'#f1ead9':'#f4f2ea'});
    chef.avatar.jacket='cook';
    return t.chef=chef;
  }
  function skewers(s,t){
    const {zone,x,h,menu}=t,groups=[[],[]],prep={};
    const cold=[['citrus','sesame',null,null,null,'grape','berry'],
      ['berry','grape','citrus','sesame','berry','citrus','grape']];
    const seller=staff(s,t);
    seller.avatar.jacket='candy';seller.reach=-.624;
    const stock=t.stock=[];
    for(let j=0;j<7;j++)for(let k=0;k<2;k++){
      for(let i=-4;i<=4;i++){
        const xx=x+(j-3)*.531+i*.052;
        const d=sin(j*18.393+i*35.441+k*.813);
        const pose=[xx,(k?15.116:14.719)+.037*d,h+(k?1.121:1.016),PI/2,1,true];
        const crop=cold[k][j];
        if(crop){
          pose[3]+=.031*d;
          (prep[crop]??=[]).push(pose);
          continue;
        }
        const index=+(j!==3);
        stock.push({id:menu[index],pose,timer:0});
        groups[index].push(pose);
      }
    }
    for(const [crop,poses] of Object.entries(prep))s.part(zone,m=>D.glazed(m,crop),poses,19);
    for(let i=0;i<2;i++)s.part(zone,m=>D.skewer(m,menu[i],true,false,true),groups[i],21).moving=true;
    // A fixed pane faces the public. The two rear leaves clear the
    // serving aperture before the tongs reach the stick.
    const panels=t.panels=[-1,1].map(d=>[x+d*.479,15.618,h+.972,0,1,true]);
    const tray=t.tray=[x-2.398,14.783,h+1.039,0,1,false];
    s.part(zone,m=>{D.tray(m,'fruit');D.vessels.wrapper(m)},[tray],15).moving=true;
    s.part(zone,m=>{
      m.face('glass:adbdc1',0,0,0,.955,.613);
      for(const d of [-1,1]){
        m.box('metal:778582',.473*d,0,0,.011,.024,.605);
        m.box('metal:7b8687',0,0,.299+.289*d,.956,.027,.021);
      }
    },panels,25).moving=true;
    for(const [i,anchor] of panels.entries()){
      const d=1-2*i;
      s.part(zone,m=>{
        m.box('metal:454a46',d*.434,.04,.237,.021,.018,.154);
        for(const h of [.237,.374])m.box('metal:525f5a',d*.434,.022,h,.022,.041,.019);
      },[anchor],16).moving=true;
    }
    // Local +X follows the stainless tongs from the grip on the paper
    // handle to the server's palm. Tilt keeps both contact points fixed.
    const tool=t.tongs=[0,0,0,0,1,false],wrist=[];
    tool.tilt=new Float32Array([1,0,1,0]);
    const clamp=s.part(zone,m=>{
      for(const d of [-1,1]){
        m.rod('metal:adb8b6',[0,.012*d,0],[.109,.042*d,0],.009,7);
        m.rod('metal:bcc4c1',[.109,.042*d,0],[.692,.052*d,0],.009,7);
        m.rod('metal:a1a9a5',[.692,.052*d,0],[1.09,.005*d,0],.012,7);
        m.rod('rubber:6a3833',[.697,.053*d,0],[1.054,.009*d,0],.021,8);
        m.oval('metal:8b9591',.021,.023*d,0,.039,.012,.027,0,9,4);
      }
    },[tool],18);
    clamp.tiltable=clamp.moving=true;
    t.picked=null;
    t.begin=()=>{
      t.picked=stock.filter(a=>a.id===t.item&&!a.timer)
        .sort((a,b)=>abs(a.pose[0]-x)-abs(b.pose[0]-x))[0];
      if(t.picked){
        t.picked.at=t.picked.pose.slice(0,4);t.picked.from=seller.x;
      }
      return !!t.picked;
    };
    t.putBack=paid=>{
      const a=t.picked;
      if(!a)return;
      for(let i=0;i<4;i++)a.pose[i]=a.at[i];
      a.timer=paid?21:0;a.pose[5]=!paid;
      t.picked=null;
    };
    t.animate=dt=>{
      for(const a of stock)if(a.timer>0){
        a.timer=max(0,a.timer-dt);a.pose[5]=a.timer===0;
      }
      const v=t.elapsed/t.duration;
      const open=smooth(v/.128)-smooth((v-.468)/.227);
      for(let i=0;i<2;i++)panels[i][0]=x+(2*i-1)*(.479+.957*open);
      tray[5]=t.active&&v>.115;
      tool[5]=false;
      if(!t.picked){
        seller.x+=max(-dt,min(dt,x-seller.x));
        seller.reach+=max(-2*dt,min(2*dt,-.624-seller.reach));
        return;
      }
      const {at,pose,from}=t.picked;
      const grip=smooth((v-.102)/.092),lift=smooth((v-.204)/.087);
      const draw=smooth((v-.289)/.118),turn=smooth((v-.315)/.079);
      const move=smooth((v-.419)/.343);
      const forward=smooth((v-.767)/.105),set=smooth((v-.852)/.06),push=smooth((v-.913)/.087);
      const raise=lift-set;
      tray[1]=15.209-.426*push;
      pose[0]=at[0]+move*(tray[0]-.133-at[0]);
      pose[1]=at[1]+draw*(15.696-at[1])+forward*(tray[1]-15.696);
      pose[2]=at[2]+set*(tray[2]+.052-at[2])+.246*raise;
      pose[3]=at[3]*(1-turn);
      seller.reach=-.624+1.624*grip-lift-draw+forward+.765*set-1.244*push;
      const [u,w,l]=window.counterHand(wrist,1,seller.reach,true);
      const ax=pose[0]+.199*cos(pose[3]),ay=pose[1]+.199*sin(pose[3]),az=pose[2];
      seller.x=from+(ax+u-from)*smooth(v/.181);
      if(v<.187||v>.918)return;
      const dx=seller.x-u-ax,dy=seller.y-w-.043-ay,dz=h+l-.019-az;
      const xy=Math.hypot(dx,dy),length=Math.hypot(xy,dz);
      tool[0]=ax;tool[1]=ay;tool[2]=az;tool[3]=Math.atan2(dy,dx);
      tool[4]=length;tool[5]=true;
      tool.tilt[0]=xy/length;tool.tilt[1]=dz/length;
    };
  }
  function station(s,spec,i){
    const q=s.third,isLine=i===0,candy=i===1;
    const zone=i<2?s.rooms.dining:s.rooms.upperHall,h=i<2?q.b:q.f;
    const {key,x,menu}=spec,{items}=WorldConfig;
    const t=q[key]={...spec,zone,h,item:menu[0],active:false,elapsed:0,
      duration:candy?4.162:3.344,line:[],frontY:front,pitch};
    t.front=()=>t.line[0]==='player';
    t.wait=()=>t.active?t.line.indexOf('player'):t.line.length;
    t.refresh=api.thirdPanels.terminal(s,t);
    const near=p=>abs(p.x-x)<(candy?2.59:1.49)&&p.y<14.811&&p.y>12.778;
    api.thirdKitchen(s,t,i);
    if(isLine)line(s,zone,h,x);
    if(candy)skewers(s,t);else{staff(s,t);api.thirdCook(s,t)}
    api.thirdPrep(s,t);
    function clear(paid=false){
      if(q.order===t)q.order=null;
      const n=t.line.indexOf('player');
      if(n>=0)t.line.splice(n,1);
      t.active=false;t.elapsed=0;t.putBack?.(paid);
      t.animate(0);t.refresh();q.refresh();
    }
    function cancel(){
      if(!t.active)return;
      clear();q.notify(s.manager.state.world?'订单已取消 · 未扣款':'已取消取餐');
    }
    function other(){return menu[+(t.item===menu[0])]}
    const choose={label:()=>'换成'+items[other()].name+q.price(other()),run(){
      if(!q.ready()||t.active)return;
      t.item=other();t.refresh();
      s.manager.audio?.switch?.();q.notify(items[t.item].description);
    }};
    const stop={label:'取消订单',run:cancel};
    const action=t.action=s.action({
      x,y:isLine?12.016:14.409,z:h+1.154,r:isLine?3.588:candy?2.748:2.07,
      priority:1.337,facing:isLine?-1.01:.024,hands:true,
      focus:isLine?[x,14.477]:undefined,
      enabled:p=>abs(p.z-h)<.3&&p.y<14.53&&(isLine?abs(p.x-x)<.813&&p.y>8.688:near(p))&&(t.active||q.ready()),
      label(){
        const title=items[t.item].name+q.price(t.item);
        if(!t.active)return (isLine?'排队 · ':candy?'选一串 · ':'点餐 · ')+title;
        if(!t.front())return '取消排队 · 前面 '+t.wait()+' 人';
        if(!near(s.viewer))return '取消排队 · 请到窗口';
        if(!done(t))return '取消制作 · '+items[t.item].name;
        return '取餐 · '+title;
      },
      get extra(){return t.active?done(t)?stop:null:choose},
      run(){
        if(!s.manager.state.hp||!s.inside||s.seated)return;
        if(!t.active){
          if(!q.ready())return;
          if(t.begin&&!t.begin()){q.notify('这一盘正在补货');return}
          q.order=t;t.active=true;
          // A student already at the upper hatch keeps the first ticket.
          // A student still walking up yields to a player at the counter.
          if(!isLine&&!t.serving)t.line.unshift('player');
          else t.line.push('player');
          s.manager.audio?.switch?.();
          t.refresh();q.refresh();
          q.notify(isLine?'已排队 · 前面空出后往前走':t.front()?'制作中 · 取餐时再确认':'前一份正在制作 · 请稍候');
        }else if(done(t)&&near(s.viewer)){
          if(q.pay(t.item))clear(true);
        }else cancel();
      }
    });
    t.cancel=cancel;
    s.update((dt,p)=>{
      if(t.active){
        if(!s.inside||!s.manager.state.hp||s.seated||abs(p.z-h)>.365||
          abs(p.x-x)>(candy?2.837:isLine?1.048:1.676)||p.y<(isLine?8.425:12.289)){
          clear();return;
        }
        if(t.front()&&near(p)&&!done(t)){
          if(!t.elapsed){s.manager.audio?.kitchen?.(i!==0);t.refresh()}
          t.elapsed=min(t.duration,t.elapsed+dt);
          if(done(t)){
            t.refresh();s.manager.audio?.tray?.();q.notify(items[t.item].name+'已备好，按提示取餐');
          }
        }
      }
      t.animate(dt);
    });
    return action;
  }
  function garnish(s){
    const q=s.third,{items}=WorldConfig;
    const other=()=>q.meal.garnish===1?2:q.meal.garnish===2?1:q.meal.choice;
    const name=k=>k===1?'葱花':'花生米';
    const pick={label:()=>'换成'+name(3-q.meal.choice),run(){
      if(q.meal.garnish)return;
      q.meal.choice=3-q.meal.choice;s.manager.audio?.switch?.();
    }};
    q.garnish=s.action({x:-2.61,y:14.383,z:q.b+1.191,r:2.072,priority:.557,hands:true,
      enabled:p=>p.z<q.b+.274&&q.meal.stage==='carry'&&items[q.meal.item].noodleBar&&q.meal.garnish!==3,
      label:()=>'加'+name(other())+' · 免费',
      get extra(){return q.meal.garnish===0?pick:null},
      run(){q.add(other())}
    });
  }
  api.thirdService=s=>{
    api.thirdPanels(s);
    s.third.stations=api.thirdPanels.stalls.map((a,i)=>station(s,a,i));
    garnish(s);
  };
})();
