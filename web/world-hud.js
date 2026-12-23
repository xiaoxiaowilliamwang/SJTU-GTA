'use strict';
window.createWorldHUD = function (game, world) {
  const $ = id => document.getElementById(id);
  const {state,releaseControls,pulse} = game;
  const {player} = state, {progress,interactions,npcs,drops,distance} = world;
  const {data} = progress;
  const {items,shops,quests,enemies,player:rules} = window.WorldConfig;
  const inventory = $('inventory'), store = $('store'), root = $('worldHUD');
  const listeners = new AbortController();
  const on = (element,event,fn) => element.addEventListener(event,fn,{signal:listeners.signal});
  const text = (element,value) => { if (element.textContent !== String(value)) element.textContent = value; };
  const money = value => '¥' + Number(value.toFixed(2));
  const meters = target => Math.round(distance(target)) + ' m';
  const effect = item => (item.hp ? '生命 +'+item.hp+'　' : '') + '能量 +'+item.energy;
  const notices = [], labels = new Map();
  let lastCash = data.money, lastRep = data.rep, lastUpdate = -1;
  let storeTimer, queued, armedUntil = 0;
  root.hidden = false;
  // Cache the occupied screen areas on a layout change. Never query the
  // positions of all HUD panels once per projected actor or once per frame.
  const panels=['menuBtn','mini','objective','wallet','changeLog','playerBars','bagBtn','belt','punchBtn',
    'pulseFire','extra','move','action','warning','interact','notices','eliteAlert'].map($);
  let panelRects=[], dirty=true;
  const resize=new ResizeObserver(()=>{dirty=true});
  for(const item of [root,...panels])resize.observe(item);
  function obstacles(){
    if(dirty){
      dirty=false;
      panelRects=panels.map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height);
    }
    return panelRects.slice();
  }
  function notify(message,group) {
    if (store.open) { text($('storeNotice'),message); return; }
    if (inventory.open) { text($('bagNotice'),message); return; }
    // Keep a single live choice when cycling the same physical controls.
    const key = group === 'partner' ? 'classroom' : group;
    if (key) {
      const i = notices.findIndex(t => t.group === key);
      if (i >= 0) notices.splice(i,1)[0].node.remove();
    }
    if (notices.length === 3) notices.shift().node.remove();
    const node = document.createElement('div');
    if (group) node.dataset.group = group;
    node.textContent = message;
    $('notices').append(node);
    notices.push({node,group:key,until:world.elapsed+3.8});
  }
  function feedback(id, duration) {
    $(id).animate([{opacity:1},{opacity:0}],{duration});
  }
  function died(loss) {
    inventory.close();
    store.close();
    $('worldDeath').hidden = false;
    text($('worldDeath').querySelector('span'),'遗失现金 ' + money(loss));
  }
  function countdown(seconds) {
    $('worldDeath').hidden = seconds <= 0;
    text($('worldDeath').querySelector('b'),Math.ceil(seconds)+' 秒后在一餐南门恢复');
  }
  function row(parent,name,description,note,action,fn) {
    const entry = document.createElement('div');
    const title = document.createElement('strong'), detail = document.createElement('span');
    const meta = document.createElement('small');
    title.textContent = name;
    detail.textContent = description;
    meta.textContent = note;
    entry.append(title,detail,meta);
    if (action) {
      const button = document.createElement('button');
      button.textContent = action;
      button.onclick = fn;
      entry.append(button);
    }
    parent.append(entry);
  }
  function showList(tab) {
    const list = $('bagList');
    list.replaceChildren();
    inventory.scrollTop=list.scrollTop=0;
    const page=tab==='rain'?'shops':tab;
    const loan=data.rainShare?.from;
    inventory.classList.toggle('stationList',tab==='rain');
    text(inventory.querySelector('h2'),tab==='rain'?(loan?'爱心伞归还点':'爱心伞借用点'):'随身背包');
    document.querySelectorAll('[data-page]').forEach(b => b.setAttribute('aria-pressed',b.dataset.page===page));
    if (tab === 'bag') {
      if (loan) {
        const name=interactions.stations['rain-'+loan].name;
        row(list,name,'借用中，雨天步行时自动撑开。','校园互助 · 可跨楼归还','找还伞点',()=>showList('rain'));
      }
      if (data.library) {
        const book=window.WorldConfig.library[data.library.id];
        row(list,'《'+book.title+'》',book.description,data.library.borrowed?
          '主馆借阅中 · 可在二楼阅览桌阅读，一楼自助机归还':'尚未办理借阅 · 前往主馆一楼自助机');
      }
      if (data.locker) {
        const here=state.interiors.inside && state.interiors.scene.site.id==='east';
        row(list,'寄存 · '+items[data.locker].name,'东中院一楼，玻璃连廊西侧的 02 号柜',
          '取回后可使用',here?'':interactions.destination==='east'?'取消指引':'去东中院',()=>{
            interactions.track('east');
            inventory.close();
          });
      }
      if (!loan && !data.library && !data.locker && !Object.keys(data.bag).length) text(list,'背包是空的。可以在商店买食物，或找回同学的失物。');
      for (const [id,n] of Object.entries(data.bag)) {
        const item = items[id];
        row(list,item.name+' × '+n,item.description,
          item.kind ? '任务物品 · 感谢费 '+money(item.value) : effect(item),
          item.kind ? '找失主' : '使用', () => {
            if (item.kind) {
              interactions.track(item.kind);
              inventory.close();
            } else {
              world.consume(id);
              showList(tab);
            }
          });
      }
    } else if (tab === 'quests') {
      const status = {available:'可接取',accepted:'已接取',active:'进行中',ready:'可交付',completed:'已完成'};
      for (const [id,q] of Object.entries(data.quests)) {
        const def = quests[id], done = q.status === 'completed';
        const reward = (def.money ? money(def.money) : '按品质计酬') + ' · 声望 +'+def.rep;
        row(list,def.name+'　'+status[q.status],def.description,
          (done ? Math.ceil(q.cooldown)+' 秒后刷新' : q.count+'/'+def.goal)+'　'+reward,
          done ? '' : !interactions.destination && data.tracked===id ? '已追踪' : '追踪', () => {
            interactions.track(id);
            inventory.close();
          });
      }
      text($('bagNotice'),'累计击败 '+data.kills+' 人　完成委托 '+Object.values(data.quests).reduce((n,q)=>n+q.completed,0)+' 次');
    } else if(tab==='rain'){
      const {capacity,initial}=window.WorldConfig.rainShare;
      const stock=data.rainShare?.stock||initial;
      const entries=Object.entries(interactions.stations).sort((a,b)=>distance(a[1])-distance(b[1]));
      for(const [id,rack] of entries){
        const available=loan?capacity-stock[rack.site]:stock[rack.site];
        const note=loan?(available?'空位 '+available:'已满'):(available?'可借 '+available+' 把':'已借完');
        const action=interactions.destination===id?'取消指引':available?'前往':'';
        row(list,rack.name,rack.location,note+' · 直线 '+meters(rack),action,()=>{
          interactions.track(id);
          inventory.close();
        });
      }
      text($('bagNotice'),loan?'走到伞架前即可归还。':'免费借用，每人一把，可跨楼归还。');
    } else {
      for (const [id,shop] of Object.entries(interactions.places)) {
        const here=shop.site && state.interiors.inside && state.interiors.scene.site.id===shop.site;
        const label=interactions.destination===id?'取消指引':'前往';
        row(list,shop.name,shop.location,here?'已到达':meters(shop),here?'':label,() => {
          interactions.track(id);
          inventory.close();
        });
      }
      row(list,'爱心伞借还点','在四处入口之间借还雨伞。',loan?'已借用一把':'免费借用',
        loan?'找还伞点':'找借伞点',()=>showList('rain'));
    }
  }
  function modal(dialog) {
    releaseControls();
    pulse.resetInput();
    dialog.showModal();
  }
  function openBag(tab='bag') {
    if (!state.hp) return;
    text($('bagNotice'),'');
    showList(tab);
    modal(inventory);
  }
  function cancelOrder() {
    clearTimeout(storeTimer);
    queued = false;
  }
  function showGoods(id) {
    const shop = shops[id], list = $('goods');
    const discount = progress.discount();
    const label = id==='market' && discount<1 ? '声望优惠 '+(discount*10)+' 折' : '原价';
    text($('storeBalance'),'余额 '+money(data.money)+'　·　'+label+(shop.wait?'　·　排队 '+shop.wait+' 秒':''));
    list.replaceChildren();
    for (const key of shop.items) {
      const item = items[key], price = progress.price(id,key);
      row(list,item.name,item.description,effect(item),'购买 '+money(price),() => {
        if (queued) return;
        function complete() {
          if (!store.open) return;
          queued = false;
          progress.buy(id,key);
          showGoods(id);
        }
        if (!shop.wait || data.money < price) return complete();
        queued = true;
        for (const button of list.querySelectorAll('button')) button.disabled = true;
        text($('storeNotice'),'正在排队 · 离开商店可取消');
        storeTimer = setTimeout(complete,shop.wait*1000);
      });
    }
  }
  function openShop(id) {
    interactions.arrived(id);
    text(store.querySelector('h2'),shops[id].name);
    text($('storeNotice'),'购买后可在背包中使用');
    cancelOrder();
    showGoods(id);
    modal(store);
  }
  on(store,'close',cancelOrder);
  on($('bagBtn'),'click',() => openBag());
  on($('objective'),'click',() => {
    const s=state.interiors?.scene;
    if(s?.guidePin){s.guidePin=null;return}
    openBag(interactions.destination?.startsWith('rain-')?'rain':interactions.destination?'shops':'quests');
  });
  on($('punchBtn'),'click',() => world.key('KeyQ'));
  on($('interact'),'click',() => world.key('KeyE'));
  for (const b of document.querySelectorAll('[data-page]')) on(b,'click',() => {
    text($('bagNotice'),'');
    showList(b.dataset.page);
  });

  function bar(id,value) {
    const node = $(id);
    text(node.querySelector('b'),Math.ceil(value));
    node.querySelector('em').style.width = 100 * value / rules.max + '%';
  }
  function updateHUD(task) {
    while (notices.length && notices[0].until < world.elapsed) notices.shift().node.remove();
    const {stamina,energy} = world.stats;
    bar('healthBar',state.hp);
    bar('staminaBar',stamina);
    bar('energyBar',energy);
    text($('warning'),state.hp<=25 ? '生命垂危 · 打开背包补充食物' : energy<rules.lowEnergy ? '能量过低 · 体力恢复减慢' : '');
    text($('cash'),money(data.money));
    text($('rep'),'声望 '+data.rep);
    if (lastCash !== data.money || lastRep !== data.rep) {
      const cash = data.money-lastCash, rep = data.rep-lastRep;
      text($('changeLog'),(cash ? (cash>0?'+':'−')+money(Math.abs(cash)) : '')+(rep?'　声望 +'+rep:''));
      feedback('changeLog',2200);
      lastCash = data.money;
      lastRep = data.rep;
    }
    task=window.SJTUInteriors.floorPrompt(state.interiors?.scene,task);
    const objective = $('objective');
    objective.classList.toggle('marked',!!task?.marked);
    text(objective.querySelector('strong'),task?.title ?? '校园委托');
    text(objective.querySelector('span'),task?.action ?? '打开任务日志，选择下一项委托');
    const hint=objective.querySelector('b'), goal=task?.next||task?.target;
    text(hint,task?.remaining!=null ? Math.round(task.remaining)+' m' : goal ? meters(goal) : '');
    // Keep a compass cue when no projected marker fits on a crowded screen.
    const guided=!!goal&&!!(task.aisle||task.place||task.next||!labels.get(goal)?.classList.contains('tracked'));
    hint.classList.toggle('bearing',guided&&distance(goal)>(task.aisle?.12:1.25));
    if(guided)hint.style.setProperty('--angle',(Math.atan2(goal.x-player.x,goal.y-player.y)-player.yaw)+'rad');
    const action = interactions.current();
    $('interact').hidden = !action;
    const person=action?.person || (!action && npcs.actors.find(a=>a.reply>0 && distance(a)<3.4));
    if (pulse.inUse) armedUntil=world.elapsed+.32;
    const quiet=world.elapsed>=armedUntil && (action || person) && !npcs.actors.some(a => a.hostile && a.hp && distance(a)<10);
    document.body.classList.toggle('talking',!!quiet);
    const facing=!!person && (person.x-player.x)*Math.sin(player.yaw)+
      (person.y-player.y)*Math.cos(player.yaw)>distance(person)*.78;
    if(root.classList.contains('atContact')!==facing)dirty=true;
    root.classList.toggle('atContact',facing);
    document.body.classList.toggle('greeting',!!quiet && facing);
    if (action) text($('interact').querySelector('span'),action.label);
  }

  // Project with the renderer's vertical FOV. Keep one node per visible actor,
  // including when it is both the combat target and the current quest objective.
  function markers(cam,task) {
    const w = innerWidth,h = innerHeight,focal = .5*h/Math.tan(.5*cam.fov);
    const sy = Math.sin(cam.yaw),cy = Math.cos(cam.yaw),sp = Math.sin(cam.pitch),cp = Math.cos(cam.pitch);
    const visible = new Set();
    const boxes = obstacles();
    function mark(a,name,height,type,health) {
      const tracked = task?.target === a;
      const dx = a.x-cam.x,dy = a.y-cam.y,dz = a.z+height-cam.z;
      const ahead = dx*sy+dy*cy, depth = ahead*cp+dz*sp;
      const side = dx*cy-dy*sy;
      let x = w*.5+side*focal/depth, y = h*.5-(dz*cp-ahead*sp)*focal/depth;
      const edge = depth<.15 || x<48 || x>w-48 || y<26 || y>h-36;
      if (edge) {
        if (!tracked) return;
        const left = side<0;
        x = left ? 55 : w-55;
        y = h*.51;
        name = (left?'◀ ':'')+meters(a)+(left?'':' ▶');
        type = 'goal';
        health = null;
      }
      if (health!=null && !edge && (state.arena.obscures(cam,a) || !interactions.clear(a))) {
        if (!tracked) return;
        health = null;
        name = '◆ ' + meters(a);
        type = 'goal';
      }
      // Estimate a conservative footprint in CSS pixels. A projected label
      // keeps its bearing. Off-screen arrows can slide along their own edge.
      const letters=Array.from(name).reduce((w,ch)=>w+(ch.charCodeAt(0)>127?13:9),0);
      const half=Math.max(health==null?0:37,(letters+20)*.5);
      const labelHeight=health==null?26:32;
      function room(X,Y){
        const rect={left:X-half,right:X+half,top:Y-labelHeight,bottom:Y};
        if(rect.left<3||rect.right>w-3||rect.top<3||rect.bottom>h-3||boxes.some(b=>
          rect.left<b.right+3 && rect.right>b.left-3 && rect.top<b.bottom+3 && rect.bottom>b.top-3)) return false;
        boxes.push(rect);x=X;y=Y;
        return true;
      }
      if(!room(x,y)){
        if(!tracked)return;
        let placed=false;
        if(edge){
          const sign=x>w*.5?-1:1;
          for(const dx of [0,18,42,78,108,128]){
            if(dx+half+55>w*.41)break;
            for(let i=0;i<=Math.ceil(h/24);i++){
              const dy=(i%2?1:-1)*Math.ceil(i/2)*24;
              if(room(x+sign*dx,y+dy)){placed=true;break}
            }
            if(placed)break;
          }
        }else placed=room(x,y-29)||room(x,y-54);
        if(!placed)return;
      }
      visible.add(a);
      let node = labels.get(a);
      if (!node) {
        node = document.createElement('div');
        node.append(document.createElement('span'),document.createElement('i'));
        $('worldMarkers').append(node);
        labels.set(a,node);
      }
      node.className = type+(tracked?' tracked':'');
      node.style.left = Math.round(x)+'px';
      node.style.top = Math.round(y)+'px';
      text(node.firstChild,name);
      node.lastChild.hidden = health == null;
      if (health != null) node.lastChild.style.setProperty('--hp',health*100+'%');
    }
    function actor(a) {
      const d = distance(a), tracked = task?.target===a;
      if (!a.hp || a.dismissed) return;
      if (a.quest) {
        if (tracked || d<25 && data.quests[a.quest].status!=='completed')
          mark(a,'◆ '+interactions.owners[a.quest],(state.rain && a.canopy!=null ? 2.459 : 2.06)*a.scale,'goal');
      } else if (enemies[a.kind]) {
        const ahead = (a.x-cam.x)*sy + (a.y-cam.y)*cy;
        const aimed = ahead>0 && d<60 && Math.abs((a.x-cam.x)*cy-(a.y-cam.y)*sy)<.65 &&
          Math.abs((a.z+1-cam.z)*cp-ahead*sp)<1.1;
        const elite = a.kind==='elite';
        if (!tracked && !aimed && d>=(elite?29:16) && !['Chase','Attack','Aim'].includes(a.status)) return;
        const enemy = enemies[a.kind];
        mark(a,enemy.name,a.kind==='umbrella'?2.38:2.03,elite?'enemy elite':'enemy',a.hp/ enemy.hp);
      }
    }
    if (task?.target && !task.next) {
      const a = task.target;
      if (a.status) actor(a);
      else mark(a,a.name||meters(a),a.kind ? .82 : 1.9,'goal');
    }
    for (const d of drops) if (distance(d)<18 && d!==task?.target) mark(d,d.name,.82,'goal');
    for (const a of npcs.actors) if (a!==task?.target) actor(a);
    for (const shop of Object.values(shops)) if (distance(shop)<32 && shop!==task?.target) mark(shop,shop.name,1.9,'shop');
    for (const [a,node] of labels) if (!visible.has(a)) { node.remove(); labels.delete(a); }
  }
  const alert = $('eliteAlert');
  function incoming(cam) {
    const round=npcs.rounds[0], shooter=npcs.aiming || round?.owner;
    const visible=!!(shooter && state.hp && !state.interiors.inside);
    if (alert.hidden===visible) { alert.hidden=!visible; dirty=true; }
    if (!visible) return;
    const bearing=Math.atan2(shooter.x-cam.x,shooter.y-cam.y)-cam.yaw;
    alert.classList.toggle('incoming',!!round);
    text(alert.lastElementChild,round?'脉冲来袭　侧移躲避':'射手瞄准　侧移躲避');
    alert.style.setProperty('--bearing',bearing+'rad');
    alert.style.setProperty('--charge',round?1:1-Math.max(0,shooter.timer)/enemies.elite.windup);
  }
  function draw(cam) {
    incoming(cam);
    const task = interactions.objective();
    if (lastUpdate < 0 || world.elapsed-lastUpdate>.085) {
      lastUpdate = world.elapsed;
      updateHUD(task);
    }
    // Aisle steps are coordinates, not labelled outdoor landmarks. Do not
    // project a hidden layer or retain the street's old labels behind a wall.
    if (state.hp && !state.interiors.inside && !document.body.classList.contains('inspecting')) {
      markers(cam,task);
    } else if (labels.size) {
      $('worldMarkers').replaceChildren();
      labels.clear();
    }
  }
  function paintMap(ctx,px,py,width,height,full,places) {
    ctx.save();
    const labels = full ? places.map(({x,y,W}) => ({left:x-W/2,top:y,right:x+W/2})) : [];
    function point(p,color,label,radius=5) {
      const x=px(p.x),y=py(p.y);
      if (x<0 || x>width || y<0 || y>height) return;
      ctx.fillStyle = color;
      ctx.strokeStyle = '#151924';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x,y,radius,0,Math.PI*2);
      ctx.fill(); ctx.stroke();
      if (full && label) {
        ctx.font = 'bold 12px system-ui';
        const size = ctx.measureText(label).width;
        for (const offset of [0,-20,20,-40,40]) {
          for (const left of [x+10,x-size-10]) {
            if (left<1 || left+size>=width) continue;
            const top = y + offset;
            if (top<8 || top>height-8 || labels.some(b => Math.abs(b.top-top)<17 && left<b.right && left+size>b.left)) continue;
            labels.push({left,top,right:left+size});
            ctx.lineWidth = 4;
            ctx.strokeText(label,left,top);
            ctx.fillText(label,left,top);
            return;
          }
        }
      }
    }
    const task = interactions.objective();
    if (task?.tail) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px(player.x),py(player.y));
      if(task.road)for(const [x,y] of task.road)ctx.lineTo(px(x),py(y));
      for(const a of task.tail)ctx.lineTo(px(a.x),py(a.y));
      if(task.onward){
        for(const [x,y] of task.onward.road)ctx.lineTo(px(x),py(y));
        for(const a of task.onward.tail)ctx.lineTo(px(a.x),py(a.y));
      }
      ctx.strokeStyle='#5c431ac9';
      ctx.lineWidth=full?5:3.5;
      ctx.stroke();
      ctx.setLineDash([7,3]);ctx.lineWidth=full?3:2;
      ctx.strokeStyle='#ffda49';ctx.stroke();
      ctx.restore();
    }
    if (task?.target) point(task.target,'#ffcf32',task.place?task.target.name:task.title,7);
    for (const [id,a] of Object.entries(interactions.places)) if (id!==task?.place&&a!==task?.target) point(a,'#6afaca',a.name);
    for (const a of npcs.actors) {
      if (a===task?.target) continue;
      if (a.quest) point(a,'#ffedaf',interactions.owners[a.quest]);
      else if (a.hp && a.kind==='elite' && (full || distance(a)<45)) point(a,'#ff9c38',enemies.elite.name,5);
      else if (a.hp && a.hostile && distance(a)<30) point(a,'#ff6d61',null,3);
    }
    ctx.restore();
  }
  function dispose() {
    listeners.abort();
    resize.disconnect();
    root.classList.remove('atContact');
    cancelOrder();
    for (const node of [root,$('blaster')]) for (const a of node.getAnimations({subtree:true})) a.cancel();
    document.body.classList.remove('talking','greeting');
    $('objective').classList.remove('marked');
    root.hidden = alert.hidden = $('worldDeath').hidden = true;
    for (const id of ['bagList','goods','notices','worldMarkers']) $(id).replaceChildren();
    labels.clear();
  }
  return {
    openBag,openShop,notify,draw,paintMap,died,countdown,dispose,
    hit:() => feedback('hitMark',210),tookHit:() => feedback('damageShade',410),
    swing() {
      armedUntil=world.elapsed+.55;
      document.body.classList.remove('talking','greeting');
      $('blaster').animate([{transform:'none'},{transform:'translate(-12%,-6%) rotate(-12deg)'},{transform:'none'}],{duration:360});
    }
  };
};
