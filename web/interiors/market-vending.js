// The row of red cabinets beside the west campus shop is visible in
// campus map photo 32. Internal layout and pickup machines are fictional.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {min,max,hypot,sin,cos}=Math;
  const red='metal:aa1c28',edge='metal:d73936',dark='metal:253037',steel='metal:b6bbb9';
  const rows=[.624,.867,1.11,1.353,1.596],pickup=.333;
  const front=-.631,back=-.489,trayY=-.824;
  const slots=[['water','tea'],['coffee','latte'],['redbull','blacktea']];
  const viewDist=13.4;
  function casework(m){
    // Front opening for a two-stage elevator. The old exterior geometry
    // is cut only in solo play. Keep the coachwork inside its collision.
    m.slab('rubber:26282a',0,-.536,.075,.84,.736,.067,.024);
    m.slab(red,0,-.538,.126,.89,.774,.163,.024);
    m.box(steel,0,-.933,.14,.738,.023,.099);
    for(let i=0;i<6;i++)m.box('metal:3c4240',0,-.949,.151+i*.014,.705,.012,.007);
    m.slab(red,0,-.558,1.838,.887,.781,.324,.028);
    m.box('metal:721a25',0,-.24,.231,.856,.25,1.654);
    m.box('e4e8d8',0,-.378,.561,.748,.024,1.282);
    m.box('perforated:b0b6ae',0,-.402,.598,.666,.018,1.211);
    m.box(dark,0,-.94,1.832,.781,.028,.026);
    m.box('light:fefcf6',0,-.736,1.808,.706,.087,.023);
    for(const k of [-1,1]){
      m.slab(red,k*.404,-.539,.236,.083,.779,1.674,.015);
      m.box('metal:bfc4ba',k*.367,-.597,.545,.016,.382,1.287);
      m.box('rubber:302624',k*.375,-.926,.291,.027,.029,1.543);
      m.box(edge,k*.41,-.935,.287,.055,.026,1.59);
      m.box(steel,k*.351,-.831,.29,.016,.113,1.522);
      m.box('light:fffbe7',k*.345,-.782,.586,.012,.032,1.228);
      m.box('metal:46665e',k*.347,-.893,.332,.016,.021,1.471);
      m.box('metal:ad2528',k*.445,-.527,1.841,.009,.733,.291);
      m.box('metal:903232',k*.445,-.523,.326,.012,.529,.105);
    }
    for(const [i,h]of rows.entries()){
      m.box(steel,0,-.557,h-.021,.71,.337,.021);
      m.box('metal:4a4642',0,-.726,h-.025,.702,.021,.031);
      m.box('light:fff7e0',0,-.676,h-.034,.677,.02,.011);
      for(let j=-2;j<=2;j++)m.box('metal:adada7',j*.108,-.554,h,.003,.323,.042);
      for(const k of [-1,1]){
        m.box('metal:343738',k*.315,-.733,h-.021,.041,.017,.015);
        m.box('lit:f0ab4b',k*.315,-.743,h-.017,.024,.007,.006);
      }
    }
    m.box(dark,0,-.56,.281,.722,.294,.29);
    m.box(steel,0,-.874,.265,.737,.172,.037);
    m.box(dark,0,-.933,.56,.746,.029,.024);
    m.box('glass:efffff',0,-.918,.583,.708,.006,1.238);
    m.box('metal:edede1',0,-.938,2.121,.782,.043,.013);
    for(const d of [-1,1]){
      m.box('metal:cd302f',d*.349,-.931,.29,.044,.062,.269);
      m.box('lit:dbc187',d*.347,-.967,.359,.011,.004,.096);
    }
  }
  function lift(m){
    m.slab('metal:677170',0,0,-.039,.674,.153,.039,.009);
    m.box('rubber:172f30',0,0,-.012,.636,.143,.012);
    m.box('light:75dbbe',0,-.08,-.023,.531,.006,.009);
    m.box('glass:dbede3',0,-.074,0,.645,.003,.046);
    for(const d of [-1,1]){
      m.box(steel,d*.331,0,0,.009,.153,.064);
      m.box(dark,d*.332,0,-.035,.023,.119,.079);
    }
  }
  function hatch(m){
    m.box('metal:25312e',0,0,0,.648,.026,.262);
    m.box('metal:772121',0,-.015,.025,.622,.018,.22);
    m.box('metal:bdcbca',0,-.031,.175,.538,.018,.023);
    m.sign('coldPickup',0,-.026,.044,.369,.118);
  }
  function artwork(a){
    a.add('coldPickup',256,82,(c,w,h)=>{
      background(c,w,h,'772121');
      text(c,'取 货 口',w/2,30,34,'fffce1',700,'center');
      text(c,'P I C K   U P',w/2,63,14,'ffceb4',600,'center');
    });
    a.add('vendSide',203,383,(c,w,h)=>{
      background(c,w,h,'bd2529');
      c.fillStyle='#8c1924';c.fillRect(0,h*.38,w,h*.58);
      c.save();c.beginPath();c.rect(0,101,w,234);c.clip();
      api.plates.illustration(c,-45,101,w+100,234,'lake',1);
      c.restore();
      c.fillStyle='#fff2cd';c.fillRect(0,91,w,6);c.fillRect(0,338,w,5);
      text(c,'闵 行 冰 饮',w/2,34,32,'fff9eb',700,'center',w-17);
      text(c,'湖 畔  ·  四 季',w/2,70,17,'ffc893',600,'center');
      text(c,'M I N H A N G    /    0 2',w/2,361,14,'ffe2ca',600,'center');
    });
    a.add('vendHeader',382,49,(c,w,h)=>{
      background(c,w,h,'ba1f26');
      text(c,'闵行 · 自助冷饮',16,24,27,'fff5dd',700,'left',213);
      text(c,'COLD DRINKS',w-16,24,15,'fff8dc',700,'right',119);
    });
  }
  function outer(m){
    for(const d of [-1,1]){
      const X=-8.304+d*1.353;
      m.box('metal:982528',X,-.53, .438,.011,.682,1.395);
      m.sign('vendSide',X+d*.0062,-.531,.501,.643,1.269,d*Math.PI/2);
      for(let i=0;i<9;i++)m.box('metal:5d2831',X+d*.005,-.513,.188+i*.022,.014,.419,.009);
      for(const y of [-.899,-.161]){
        m.box('metal:872f2f',X,y,.177,.009,.012,1.897);
        for(const z of [.253,.938,1.781,2.048])m.rod(steel,[X,y,z],[X+d*.01,y,z],.007,7);
      }
    }
  }
  function labels(m,k){
    m.sign('vendHeader',k.x,-.955,2.008,.763,.098,0,true);
    m.box('metal:271d21',k.x,-.954,1.845,.754,.025,.159);
    m.sign(k.id,k.x,-.968,1.861,.721,.129,0,true);
    for(const z of rows)for(const [i,id] of k.keys.entries()){
      const pack=WorldConfig.items[id].pack;
      const tag=pack==null?'chill'+id:'shelf'+pack;
      m.sign(tag,k.x+(i?1:-1)*.164,-.739,z-.023,.108,.026);
    }
  }
  function panel(s,k,c,w,h){
    const q=s.market,id=k.keys[k.pick],phase=k.phase;
    background(c,w,h,'0a2529');
    c.fillStyle='#15594f';c.fillRect(0,0,69,h);
    text(c,'0'+(k.i+1),34,35,33,'fffef3',650,'center');
    const qty=k.stock[id].length;
    const title=phase==='idle'?(qty?'余 '+qty+' 件':'售罄'):phase==='out'?'取货中':phase==='read'?'请确认':phase==='refund'?'退回中':'已取货';
    text(c,WorldConfig.items[id].name,88,26,29,'f9f9dc',700);
    text(c,title,89,56,17,'a6ded0',600);
    text(c,'¥'+q.price(id).toFixed(2),w-14,29,35,'ffdb67',750,'right');
    text(c,q.discount(),w-15,57,16,'d2ebe5',600,'right');
  }
  // Front units move with the lift. A rear unit feeds the empty slot only
  // after the first has been taken. Both are actual positions in the batch.
  function distant(m,id,pack){
    if(pack!=null){api.marketPack.build(m,pack,true);return}
    const can=id==='redbull',water=id==='water';
    const h=can?.124:water?.195:.188;
    const tint=api.marketArt.editions[id][0][0];
    const neck=can?.004:water?.035:.029;
    const body=can?'metal:eac456':water?'9ac7ce':'b26a33';
    m.box(body,0,0,0,.061,.061,h-neck);
    const w=can?.058:.033;
    m.box(can?'metal:ededdf':tint,0,0,h-neck,w,w,neck);
    m.box(tint,0,0,can?.021:water?.058:.045,.063,.063,can?.08:.069);
    m.sign(api.marketArt.nameOf(id,0),0,-.032,can?.022:water?.059:.046,.063,can?.078:.066);
  }
  function fill(s,z,k){
    for(const [i,id]of k.keys.entries()){
      const pack=WorldConfig.items[id].pack,scale=pack==null?1:.66;
      const line=k.stock[id]=[],poses=[];
      for(const j of [2,1,3,0,4])for(const col of [0,-1,1]){
        const x=k.x+(i?1:-1)*.162+col*.108;
        const unit={id,x,z:rows[j],pose:[x,front,rows[j],0,scale],rear:[x,back,rows[j],0,scale]};
        line.push(unit,{id,x,z:rows[j],pose:unit.rear});
        poses.push(unit.pose,unit.rear);
      }
      const builder=pack==null?api.groceries[id]:m=>api.marketPack.build(m,pack,false);
      // Both meshes share the mutable poses. At the road edge even
      // an emptied column must remain empty across the transition.
      for(const far of [false,true]){
        const p=s.part(z,far?m=>distant(m,id,pack):builder,poses,far?34:viewDist);
        p.moving=true;
        p.detail={distance:9.74,far};
      }
    }
  }
  const smooth=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
  function move(k){
    const {unit,t}=k;
    const base=unit.z;
    const altitude=smooth(t/.36)-smooth((t-.608)/.531);
    const slide=smooth((t-.36)/.248),gate=smooth((t-1.139)/.207);
    k.lift[2]=pickup+(base-pickup)*altitude;
    k.hatch[2]=.282+.283*gate;
    unit.pose[1]=front+(trayY-front)*slide;
    unit.pose[2]=t<.608?base:k.lift[2];
  }
  function wire(s,k,control){
    const {manager,market:q}=s,{state,audio}=manager;
    const world=state.world;
    const id=()=>k.keys[k.pick],other=()=>k.keys[1-k.pick];
    const update=phase=>{k.phase=phase;s.atlas.repaint(k.id)};
    function retract(){
      if(k.phase!=='read'&&k.phase!=='out')return false;
      if(k.phase==='read')audio.lift?.(false);
      else audio.switch?.();
      update('refund');return true;
    }
    function release(){
      control.current=null;
      k.unit=null;k.t=0;k.lift[2]=pickup;k.hatch[2]=.282;
      update('idle');
    }
    function collect(key){
      // The charge and award are one progress transaction at confirmation.
      // Looking at the drink, backing away and cancelling are always free.
      if(k.phase!=='refund'||id()!==key)return;
      if(world&&!world.progress.buy('market',key))return;
      q.vending.taken++;
      const unit=k.stock[key].shift();
      unit.pose[5]=false;
      k.t=0;update('paid');
      if(world)world.save?.();
      else manager.notify('已试取'+WorldConfig.items[key].name+' · 游览不扣款','shopping');
      audio.paid?.();
    }
    function begin(){
      if(control.current){
        if(control.current===k)retract();
        return;
      }
      const unit=k.stock[id()][0];
      if(!unit){manager.notify('这款已售完，可换另一款','shopping');return}
      k.unit=unit;k.start={...s.viewer};k.t=0;
      control.current=k;
      manager.stop?.({keepLook:true});
      audio.lift?.(true);update('out');
    }
    function next(){
      if(control.current){
        if(control.current===k)retract();
        return;
      }
      k.pick=1-k.pick;audio.switch?.();update('idle');
    }
    k.cancel=retract;
    const aim={x:k.x,y:-.966,z:1.525,r:1.932,aimed:true,facing:.39,
      get inspect(){return k.phase==='out'},
      enabled:()=>!s.inside&&(!control.current||control.current===k&&k.phase==='out'),
      label(){
        if(k.phase==='out')return '取货中 · 取消';
        const name=WorldConfig.items[id()].name;
        return k.stock[id()].length?'选取'+name+' · ¥'+q.price(id()).toFixed(2):name+' · 售罄';
      },run:begin,
      extra:{label:()=>k.phase==='out'?'取消取货':'换成'+WorldConfig.items[other()].name,run:next}};
    k.action=s.action(aim);
    s.update((dt,p)=>{
      if(k.rate!==q.discount()){k.rate=q.discount();s.atlas.repaint(k.id)}
      if(control.current!==k)return;
      if(k.phase==='paid'){
        k.t+=dt;
        k.hatch[2]=.282+.283*(1-smooth(k.t/.265));
        if(k.unit.rear)k.unit.rear[1]=back+(front-back)*smooth(k.t/.472);
        if(k.t>=.472)release();
        return;
      }
      if(k.phase==='read')return;
      if(k.phase==='out'&&(s.inside||!state.hp||state.mode!=='walk'||
        hypot(p.x-k.start.x,p.y-k.start.y,p.z-k.start.z)>.16||
        cos(p.yaw-k.start.yaw)<.78))retract();
      const dt0=manager.reducedMotion?1.5:dt;
      if(k.phase==='refund'){
        k.t=max(0,k.t-dt0*1.65);move(k);
        if(!k.t)release();
        return;
      }
      if(k.t<.608&&k.t+dt0>=.608)audio.scan?.();
      k.t=min(1.346,k.t+dt0);move(k);
      if(k.t<1.346)return;
      audio.tray?.(k.x,trayY);
      update('read');
      const key=id();
      const rack={x:k.x,y:-.175,c:1,d:0};
      s.merch.begin({pose:k.unit.pose,food:api.marketFresh.fresh[key],vendor:k,
        lot:{id:key,pack:WorldConfig.items[key].pack,rack}},collect);
    });
  }
  api.marketVending=function(s){
    const control=s.market.vending={machines:[],current:null,taken:0};
    const z={...s.exterior,light:.79};
    artwork(s.atlas);
    const bodies=[],trays=[],gates=[];
    for(const [i,keys]of slots.entries()){
      const x=-9.21+.906*i;
      const k={x,keys,i,id:'vend'+i,pick:0,stock:{},phase:'idle',rate:s.market.discount(),
        lift:[x,trayY,pickup],hatch:[x,-.958,.282]};
      control.machines.push(k);
      s.atlas.add(k.id,401,72,(...args)=>panel(s,k,...args));
      bodies.push([x,0,0]);trays.push(k.lift);gates.push(k.hatch);
      fill(s,z,k);wire(s,k,control);
    }
    s.part(z,casework,bodies,33);
    s.part(z,m=>{outer(m);for(const k of control.machines)labels(m,k)},null,31);
    s.part(z,lift,trays,33).moving=true;
    s.part(z,hatch,gates,33).moving=true;
  };
})();
