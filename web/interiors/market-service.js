// The cart is held until checkout. A cancelled visit returns all unpaid stock.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,people:P}=api;
  const {PI,sin,cos,hypot}=Math;
  const steel='metal:a8b6b6',dark='metal:253433',green='136558',white='ebe9db';
  const enter=[-2.311,1.31],register=[2.984,1.41];
  const lanes=[
    {x:register[0],reader:3.822,basket:4.309,screen:'till',sign:'check'},
    {x:5.981,reader:5.381,basket:4.869,screen:'till2',sign:'express'}
  ];
  function bills(s){
    for(const lane of lanes)s.atlas.repaint(lane.screen);
  }
  api.marketCounters=function(s,z,b){
    const q=s.market;
    let [x,y]=enter;
    s.solid(x,y,1.079,.793,b,.981);
    s.part(z,m=>{
      m.box(green,x,y,b+.027,1.036,.734,.451);
      m.box('metal:a4b2a3',x,y,b+.462,1.093,.77,.056);
      m.box('215950',x,y+.374,b+.039,.916,.043,.38);
      m.sign('basket',x,y+.398,b+.088,.908,.296,PI);
      m.sign('basket',x+.532,y,b+.142,.621,.203,PI/2);
      for(const u of [-.497,.497])for(const v of [-.332,.332]){
        m.post(steel,x+u,y+v,b+.501,.023,.491,8);
        m.post(dark,x+u,y+v,b+.941,.027,.074,8);
      }
      F.suspended(m,'basket',x,y+.364,b+2.211,1.577,.475,0,3.771);
      m.sign('basket',x,y+.401,b+2.226,1.57,.487,PI);
      m.contact(x,y,b+.008,1.834,1.49,.621);
    });
    const stacks=[];
    for(const d of [-1,1])for(let j=0;j<(d===1?6:8);j++)
      stacks.push([x+d*.245,y,b+.524+.046*j,j*.009]);
    q.topBasket=stacks[stacks.length-1];
    s.part(z,api.groceries.basket,stacks,12);
    // Indoor staff counter, with its customer-facing bill, scanner, bag
    // rest, card terminal and a second screen behind it.
    const v=register[1];
    s.solid(4.355,v,4.083,.967,b,.931);
    for(const l of lanes)s.solid(l.x,v+.047,.9,.259,b,1.73);
    s.part(z,m=>{
      m.slab(green,4.355,v,b+.065,4.004,.883,.843,.094);
      m.box(dark,4.355,v+.438,b+.062,3.898,.031,.127);
      m.slab('stone:e2dbca',4.355,v,b+.897,4.097,.971,.068,.068);
      m.slab(dark,4.916,v,b+.968,2.402,.696,.013,.063);
      for(const k of [-1,1])m.rod(steel,[3.718,v+k*.365,b+.991],[6.135,v+k*.365,b+.991],.019,8);
      m.sign('supply',4.36,v+.457,b+.27,2.07,.53,PI);
      for(const [i,{x:u,reader,screen,sign}] of lanes.entries()){
        m.post(dark,u,v,b+.963,.062,.44,10);
        m.slab(dark,u,v,b+.975,.478,.332,.026,.046);
        m.box('202b2d',u,v+.051,b+1.171,.889,.107,.566);
        m.sign(screen,u,v+.108,b+1.203,.823,.502,PI,true);
        m.sign(screen,u,v-.006,b+1.203,.823,.502,0,true);
        const pay=i?6.232:u+.556,header=i?5.677:3.149;
        m.slab('232d33',pay,v+.342,b+.968,.147,.169,.294,.022);
        m.box('lit:75d2a6',pay,v+.428,b+1.104,.12,.013,.092);
        m.slab(steel,reader,v+.08,b+.981,.336,.374,.011,.012);
        m.box('1a3935',reader,v+.08,b+.989,.267,.281,.004);
        F.suspended(m,sign,header,2.062,b+2.343,1.858,.591,PI,3.771);
        m.sign(sign,header,2.026,b+2.359,1.858,.599);
      }
      m.contact(4.355,v,b+.009,4.739,1.874,.612);
      for(const x of [3.03,5.746]){
        m.box('dfa638',x,3.31,b+.004,1.104,.065,.004);
        for(const k of [-1,1])m.box('dfa638',x+k*.525,3.367,b+.004,.054,.13,.004);
      }
    });
    q.laser=[lanes[0].reader,v,b+.995,0,1,false];
    q.expressLaser=[lanes[1].reader,v,b+.995,0,1,false];
    s.part(z,m=>m.box('lit:ff4235',0,0,0,.261,.013,.008),[q.laser,q.expressLaser],10).moving=true;
  };
  function purchases(s,z,b){
    const grip=api.carrier(s,z,'basket');
    const {manager,market:q}=s,{state}=manager,{world}=state;
    const progress=world?.progress, data=progress?.data;
    const ids=WorldConfig.shops.market.items,items=WorldConfig.items;
    const notice=text=>manager.notify(text,'shopping');
    const paper=q.paper=api.marketPaper(s,z,b,lanes);
    s.merch=api.marketInspect(s,z);
    api.marketGuide.frame(s,z);
    q.history=[];
    q.cooldown=0;
    q.staffed=true;
    const beep=()=>manager.audio?.switch?.();
    const save=()=>world?.save();
    function sync(){
      if(q.cart&&data){
        // Persist item order and the exact shelf positions independently
        // of the monetary quote. Old item-count-only saves still load.
        let next=0;
        const lines=q.history.map(id=>[id,items[id].pack==null?null:q.aisle.held[next++].index]);
        data.cart={site:'market',items:q.cart,lines};
      }
      else if(data)delete data.cart;
      const carry=s.carrying=!!q.cart;
      document.body.classList.toggle('withTray',carry);
      q.topBasket[5]=!carry;
      bills(s);
      for(const id of ids)if(items[id].pack==null)s.atlas.repaint('label'+id);
    }
    q.repaint=sync;
    function take(){
      if(q.cart)return;
      q.cart={};paper.clear();q.history=[];
      sync();
    }
    function release(){
      q.aisle.cancel();
      q.scan=null;q.cart=null;q.history=[];q.laser[5]=false;
      sync();
    }
    function clear(){
      const n=q.count();
      release();save();beep();
      notice(n?'已归还购物篮和 '+n+' 件商品，未扣款':'已归还购物篮');
    }
    const subtotal=()=>q.count()+' / '+q.capacity+' 件　¥'+q.total().toFixed(2);
    function add(id,slot){
      if(q.scan)return;
      if(q.count()>=q.capacity){notice('购物篮已满 · 可以放回商品或去结账');return}
      if(q.left(id)<=0){notice(items[id].name+'正在补货');return}
      if(!q.aisle.take(id,slot))return;
      take();
      q.cart[id]=(q.cart[id]||0)+1;
      q.history.push(id);
      if(s.guidePin?.product===id)s.guidePin=null;
      sync();save();beep();
      notice('已放入'+items[id].name+'　'+subtotal());
    }
    function remove(id){
      if(!q.cart?.[id])return;
      q.scan=null;q.laser[5]=false;
      if(!--q.cart[id])delete q.cart[id];
      q.history.splice(q.history.lastIndexOf(id),1);
      q.aisle.giveBack(id);
      sync();save();beep();
      notice('已放回'+items[id].name+'　'+subtotal());
    }
    const [ux,uy]=enter;
    s.action({hands:true,x:ux+.26,y:uy+.126,z:b+.811,r:1.843,
      enabled:()=>s.inside,
      label:()=>q.cart?'归还购物篮'+(q.count()?' · 全部放回':''):'取购物篮',
      run(){
        if(q.cart){clear();return}
        take();save();beep();
        notice('购物篮可装 '+q.capacity+' 件 · 冷柜在正前方，收银台在出口旁');
      }});
    function choose(a){
      const {id,shutter}=a,{name,energy}=items[id];
      const closed=()=>shutter&&!shutter.open;
      const open=()=>{
        shutter.slide();
        if(shutter.pending){notice('相邻冷柜补货中，稍后会自动拉开');return}
        manager.audio?.curtain?.();
        notice(name+'　'+items[id].description+(world?'　能量 +'+energy:''));
      };
      s.action({...a,r:shutter?1.73:1.805,priority:.16,facing:.345,
        enabled:()=>!q.scan,label:()=>{
          if(shutter?.pending)return '等待补货 · '+name;
          if(closed())return '拉开冷柜 · '+name;
          if(shutter&&shutter.t<.774)return '正在开启 · '+name;
          if(!q.left(id))return name+' · 补货中';
          return '拿取'+name+' · ¥'+q.price(id).toFixed(2);
        },run(){
          if(shutter?.pending)return;
          if(closed()){open();return}
          if(shutter&&shutter.t<.774)return;
          add(id);
        },extra:{label:()=>q.cart?.[id]?'放回'+name+' · 篮中 '+q.cart[id]+' 件':
          shutter?.pending?'取消开柜':shutter?.open&&!shutter.busy?'关闭冷柜':'查看商品',
          run(){
            if(q.cart?.[id]){remove(id);return}
            if(shutter?.pending){shutter.pending=false;beep();return}
            if(shutter?.open&&!shutter.busy){shutter.open=false;beep();return}
            if(!q.left(id)){notice(name+'正在补货');return}
            s.merch.inspect(a,add);
          }}});
    }
    q.pickups.forEach(choose);
    q.aisle.bind(add,remove);
    function putOnCounter(lane){
      if(!q.count()){notice('购物篮还是空的 · 请选择商品');return}
      q.scan={lane,elapsed:0,index:-1,items:q.history.slice()};
      beep();bills(s);
      notice('正在扫描　'+q.count()+' 件 · '+q.discount());
    }
    function settle(){
      const scan=q.scan;
      if(!scan||scan.index<scan.items.length||!q.count())return;
      const total=q.total(),receipt={lane:scan.lane,total,items:{...q.cart},rate:q.discount(),time:s.time,clock:state.time,demo:!world};
      receipt.prices=Object.fromEntries(Object.keys(q.cart).map(id=>[id,q.price(id)]));
      if(world&&!progress.checkout(q.cart))return;
      q.aisle.settle();
      for(const [id,n] of Object.entries(q.cart))q.sold[id]+=n;
      paper.print(receipt);q.cooldown=1.1;
      release();
      if(world){world.interactions.arrived('market');save()}
      else notice('体验结账完成 · 合计 ¥'+total.toFixed(2));
      manager.audio?.paid?.();
    }
    const ry=register[1];
    for(const [lane,{x:rx}] of lanes.entries()){
      const occupied=()=>lane&&(q.express||q.line?.length);
      const ownSlip=()=>q.receipt?.lane===lane;
      s.action({hands:true,register:lane,x:rx,y:ry+.558,z:b+1.346,r:1.823,facing:.079,
        enabled:()=>s.inside&&q.cooldown<=0&&(!q.scan||q.scan.lane===lane),
        label:()=>{
          if(ownSlip())return paper.held?'放回小票':'查看购物小票';
          if(occupied())return '02 号台 · 前面 '+q.line.length+' 人';
          if(!q.cart)return '询问商品位置';
          if(!q.count())return '归还空篮';
          if(!q.scan)return '放上购物篮 · '+q.count()+' 件';
          if(q.scan.index<q.count())return '正在扫码 · '+(q.scan.index+1)+' / '+q.count();
          return '确认结账 · ¥'+q.total().toFixed(2);
        },
        run(){
          if(ownSlip()){paper.toggle();return}
          if(occupied()){notice('请在黄线后等候，或前往 01 号收银台');return}
          if(!q.cart){
            manager.findGoods();
          }else if(!q.count())clear();
          else if(!q.scan)putOnCounter(lane);
          else settle();
        },
        get extra(){return paper.held?null:this.options},
        options:{label:()=>q.scan?'拿回购物篮':q.count()?'放回'+items[q.history.at(-1)].name:q.cart?'查看价格':'询问结账方式',
          run(){
            if(q.scan){q.scan=null;q.laser[5]=false;bills(s);beep();notice('已拿回购物篮，未扣款');return}
            if(q.count())remove(q.history.at(-1));
            else if(q.cart)manager.findGoods();
            else notice('最多选 6 件，扫码后确认结账。'+(world?'当前'+q.discount()+'，取消不扣款。':'游览体验不扣款。'));
          }}});
    }
    let previous=false,rate=q.discount();
    s.dispose=()=>{
      s.merch.cancel();
      if(data)delete data.cart;
      paper.clear();
      s.carrying=false;document.body.classList.remove('withTray');
    };
    if(q.cart){
      const lines=data.cart.lines||Object.entries(q.cart).flatMap(([id,n])=>Array.from({length:n},()=>[id]));
      for(const [id,slot]of lines){
        q.history.push(id);
        q.aisle.restore(id,slot);
      }
    }
    // Pose arrays are retained by the renderer. Never build a new mesh on a transaction.
    s.update((dt,p)=>{
      if(!previous&&s.inside){
        sync();world?.interactions.arrived('market');
        notice(q.cart?'已取回购物篮　'+subtotal():'交大二店 · 左边取购物篮，右边结账');
      }
      if(q.cart&&(!s.inside||!state.hp)){
        const unpaid=q.count();release();
        if(state.hp){
          save();if(unpaid)notice('离开超市 · 未付款商品已放回');
        }
      }
      previous=s.inside;
      if(rate!==q.discount()){
        rate=q.discount();
        for(const a of q.pickups)if(a.shutter)s.atlas.repaint('chill'+a.id);
        for(const id of ids)if(items[id].pack!=null)s.atlas.repaint('shelf'+items[id].pack);
        sync();
      }
      q.cooldown=Math.max(0,q.cooldown-dt);
      if(q.receipt){
        paper.check(p);
        if(!s.inside||!state.hp||(!paper.held&&s.time-q.receipt.time>24)){
          paper.clear();bills(s);
        }
      }
      if(q.scan&&hypot(p.x-lanes[q.scan.lane].x,p.y-ry-.558)>1.986){
        q.scan=null;q.laser[5]=false;bills(s);notice('已拿回购物篮 · 还未结账');
      }
      for(const id of ids){
        const positions=q.products[id];
        positions.length=0;
        if(items[id].pack==null){
          const count=q.left(id);
          for(const pose of q.stock[id]){
            if(positions.length>=count)break;
            if(pose[5]!==false)positions.push(pose);
          }
        }
      }
      q.baskets.length=0;q.handles.length=0;
      const held=grip(dt,p,q.cart&&!q.scan);
      if(q.scan){
        const scan=q.scan;
        scan.elapsed+=dt;
        const i=Math.min(Math.floor(scan.elapsed/.417),scan.items.length);
        if(i!==scan.index){
          scan.index=i;
          if(i<scan.items.length)manager.audio?.scan?.();
        }
        const fraction=scan.elapsed/.417-i;
        const inBasket={};
        for(let j=i+1;j<scan.items.length;j++){
          const id=scan.items[j];inBasket[id]=(inBasket[id]||0)+1;
        }
        const {reader,basket,x}=lanes[scan.lane];
        q.basket(basket,1.53,b+.988,0,inBasket);
        q.laser[0]=reader;
        q.laser[5]=i<scan.items.length;
        q.laser[1]=1.379+fraction*.238;
        for(let j=0;j<=i&&j<scan.items.length;j++){
          const u=x+(j%3-1)*.154-(scan.lane?.061:0),v=1.815-Math.floor(j/3)*.147;
          if(j===i)q.products[scan.items[j]].push([reader,1.483,b+.996,.104]);
          else q.products[scan.items[j]].push([u,v,b+.969,PI]);
        }
      }else if(q.cart)q.basket(...held,q.cart);
    });
  }
  api.marketService=function(s,z,b){
    purchases(s,z,b);
    const q=s.market;
    q.cashiers=lanes.map((lane,i)=>P.person(s,{x:lane.reader-.236,y:.694,z:b,yaw:0,
      color:i?'#ded4bf':'#eae2d1',variant:i?0:2,cashier:true,reach:0}));
    q.second=lanes[1];
    s.update(dt=>{
      for(const [i,p] of q.cashiers.entries()){
        const scan=q.scan?.lane===i?q.scan:null;
        const active=scan&&scan.index<scan.items.length;
        const reach=active?Math.sin(scan.elapsed/.417*PI)**2:i&&q.express?q.express.reach:0;
        p.reach+=(reach-p.reach)*Math.min(1,dt*19);
      }
    });
  };
})();
