'use strict';
(() => {
  const config = window.WorldConfig;
  const { items, shops, quests, enemies, player } = config;
  const questIds = Object.keys(quests);
  const lostItems = Object.keys(items).filter(id => items[id].kind)
    .sort((a, b) => items[b].value - items[a].value);
  const cents = amount => Math.round(amount * 100) / 100;
  const ongoing = quest => quest.status === 'accepted' || quest.status === 'active';
  const freshQuest = (completed = 0) => ({ status: 'available', count: 0, cooldown: 0, completed });

  function newGame() {
    return {
      money: player.money, rep: 0, kills: 0, bag: {}, tracked: null,
      quests: Object.fromEntries(questIds.map(id => [id, freshQuest()]))
    };
  }

  window.createProgress = function (saved, notify = () => {}) {
    const data = saved ?? newGame();
    const { bag } = data;

    function reward(amount, rep) {
      data.money = cents(data.money + amount);
      data.rep += rep;
    }

    function take(id) {
      if (!bag[id]) return false;
      if (--bag[id] === 0) delete bag[id];
      return true;
    }

    function track(id) {
      if (id !== null && (!questIds.includes(id) || data.quests[id].status === 'completed')) return false;
      data.tracked = id;
      return true;
    }

    function advance(id) {
      const quest = data.quests[id];
      if (!ongoing(quest)) return;
      quest.count++;
      quest.status = quest.count >= quests[id].goal ? 'ready' : 'active';
    }

    function lostItem(kind) {
      return lostItems.find(id => items[id].kind === kind && bag[id]);
    }

    function accept(id) {
      if (!questIds.includes(id) || data.quests[id].status !== 'available') return false;
      track(id);
      data.quests[id].status = 'accepted';
      if (lostItem(id)) advance(id);
      notify('已接取 · ' + quests[id].name);
      return true;
    }

    function turnIn(id) {
      if (!questIds.includes(id) || data.quests[id].status !== 'ready') return false;
      const quest = data.quests[id], definition = quests[id];
      let cash = definition.money;
      if (id === 'umbrella' || id === 'bike') {
        const item = lostItem(id);
        if (!item || !take(item)) return false;
        cash = items[item].value;
      }
      quest.status = 'completed';
      quest.cooldown = config.questRefresh;
      quest.completed++;
      reward(cash, definition.rep);
      if (data.tracked === id) {
        data.tracked = questIds.find(key => data.quests[key].status === 'ready')
          ?? questIds.find(key => ongoing(data.quests[key])) ?? null;
      }
      notify(`完成 · ${definition.name}　+¥${cash}　声望 +${definition.rep}`);
      return true;
    }

    function tick(dt) {
      for (const id of questIds) {
        const quest = data.quests[id];
        if (quest.status === 'accepted') quest.status = 'active';
        if (quest.status !== 'completed') continue;
        quest.cooldown -= dt;
        if (quest.cooldown <= 0) data.quests[id] = freshQuest(quest.completed);
      }
    }

    function defeat(kind) {
      if (!Object.hasOwn(enemies, kind)) return false;
      const enemy = enemies[kind];
      const cash = enemy.min + Math.floor(Math.random() * (enemy.max - enemy.min + 1));
      data.kills++;
      advance('patrol');
      if (kind === 'seat') advance('seat');
      reward(cash, enemy.rep);
      notify(`击败${enemy.name}　+¥${cash}　声望 +${enemy.rep}`);
      return true;
    }

    function clearSeat(key) {
      if (key) {
        data.seats ??= [];
        if (data.seats.includes(key) || !validSeat(key)) return false;
        data.seats.push(key);
      }
      advance('seat');
      reward(0, enemies.seat.rep);
      notify(`座位已腾出　声望 +${enemies.seat.rep}`);
      return true;
    }

    function loot(kind) {
      const choices = lostItems.filter(id => items[id].kind === kind);
      if (!choices.length) return null;
      const id = choices[Math.floor(Math.random() * choices.length)];
      return { id, ...items[id] };
    }

    function pickup(item) {
      const id = item?.id;
      if (!lostItems.includes(id)) return false;
      const { name, kind } = items[id];
      bag[id] = (bag[id] ?? 0) + 1;
      advance(kind);
      notify('已拾取 · ' + name);
      return true;
    }

    function discount() {
      return config.discounts.find(([threshold]) => data.rep >= threshold)[1];
    }

    function price(shopId, itemId) {
      if (!Object.hasOwn(shops, shopId) || !shops[shopId].items.includes(itemId)) return null;
      return cents(items[itemId].price * (shopId === 'market' ? discount() : 1));
    }

    // Quote and settle the same item counts. Prices are rounded per unit
    // to match the shop window, then summed in integer fen.
    function quoteBasket(products) {
      if (!validBasket(products, false)) return null;
      let total = 0;
      for (const [id,n] of Object.entries(products)) total += Math.round(price('market',id)*100)*n;
      return total/100;
    }

    function checkout(products) {
      if (data.cart?.items !== products) return false;
      const total = quoteBasket(products);
      if (total == null || !total) return false;
      if (total > data.money) {
        notify('余额不足，还差 ¥' + cents(total-data.money));
        return false;
      }
      for (const [id,n] of Object.entries(products)) {
        if (!Number.isSafeInteger((bag[id]??0)+n)) return false;
      }
      for (const [id,n] of Object.entries(products)) bag[id]=(bag[id]??0)+n;
      data.money=cents(data.money-total);
      delete data.cart;
      notify('已结账，商品已放入背包　−¥'+total);
      return true;
    }

    function buy(shopId, itemId) {
      const total = price(shopId, itemId);
      if (total === null) return false;
      if (data.money < total) {
        notify('余额不足，还差 ¥' + cents(total - data.money));
        return false;
      }
      const size = (bag[itemId] ?? 0) + 1;
      if (!Number.isSafeInteger(size)) return false;
      data.money = cents(data.money - total);
      bag[itemId] = size;
      const message=`${items[itemId].name}已放入背包　−¥${total}`;
      if(shops[shopId].counterOnly)notify(message+' · 到空座享用',(shopId==='coffee'||shopId==='lotus')?'coffeeOrder':shopId==='dining3'?'thirdOrder':'secondOrder');
      else notify(message);
      return true;
    }

    function consume(id, stats) {
      if (!Object.hasOwn(items, id) || items[id].kind || stats.hp <= 0 || !take(id)) return false;
      if(data.serving?.item===id&&!bag[id])delete data.serving;
      const item = items[id];
      stats.hp = Math.min(player.max, stats.hp + item.hp);
      stats.energy = Math.min(player.max, stats.energy + item.energy);
      if (shops.canteen.items.includes(id) && Math.random() < shops.canteen.surprise) {
        stats.hp = Math.max(0, stats.hp - 1);
        notify('咬到一颗没爆开的爆米花，牙齿申请调休。生命 −1');
      } else {
        notify('已使用 · ' + item.name);
      }
      return true;
    }

    // One private compartment, separate from the basket and the backpack.
    // Repeat requests always require the expected contents in the source.
    function deposit(id) {
      if (data.locker || !shops.market.items.includes(id) || !take(id)) return false;
      data.locker=id;
      return true;
    }
    function retrieve(id) {
      if (!shops.market.items.includes(id) || data.locker!==id) return false;
      const count=(bag[id]??0)+1;
      if(!Number.isSafeInteger(count))return false;
      bag[id]=count;
      delete data.locker;
      return true;
    }

    function death() {
      const cost = cents(data.money * player.deathLoss);
      data.money = cents(data.money - cost);
      return cost;
    }

    return { data, accept, track, turnIn, defeat, clearSeat, loot, pickup, price, discount, quoteBasket, checkout, buy, consume, deposit, retrieve, death, tick };
  };

  // Persist only the single-player campaign. Invalid or older formats must not
  // replace a good backup when the next autosave runs.
  const slot = 'sjtu.world.save', backup = slot + '.backup', version = 1;
  const between = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  const count = n => Number.isSafeInteger(n) && n >= 0;
  const position = p => p && between(p.x, -5000, 5000) && between(p.y, -5000, 5000) && between(p.z, -1, 500);
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function validQuest(id, quest, bag) {
    if (!record(quest) || !count(quest.completed) || !count(quest.count)) return false;
    const { status, cooldown } = quest;
    const goal = quests[id].goal;
    if (status === 'completed') {
      return quest.completed > 0 && quest.count === goal && between(cooldown, 0, config.questRefresh);
    }
    if (cooldown !== 0) return false;
    if (status === 'ready') {
      if (quest.count !== goal) return false;
      return !['umbrella', 'bike'].includes(id) || lostItems.some(key => items[key].kind === id && bag[key]);
    }
    if (ongoing(quest)) return quest.count < goal;
    return status === 'available' && quest.count === 0;
  }

  const validSeat = key => ['east-201','main-north','main-south'].includes(key);
  function validInk(lines) {
    const b=config.whiteboard,eraser=b.colors.length*b.widths.length;
    if(!Array.isArray(lines)||lines.length>b.strokes)return false;
    let remaining=b.points;
    for(const line of lines){
      if(!Array.isArray(line)||line.length<2||!count(line[0])||line[0]>eraser)return false;
      remaining-=line.length-1;
      if(remaining<0)return false;
      for(let i=1;i<line.length;i++)if(!count(line[i])||line[i]>=b.width*b.height)return false;
    }
    return true;
  }
  function validBoard(room) {
    return (room.source==null||room.source===0||room.source===1)
      && (room.ink==null||validInk(room.ink));
  }
  function validRoom([key, room]) {
    if (!record(room)) return false;
    if (key === 'east') {
      return [room.light,room.media,room.curtain].every(n => n === 0 || n === 1)
        && count(room.lesson) && room.lesson < 3 && validBoard(room)
        && (room.exercises==null || count(room.exercises) && room.exercises<=7)
        && (room.boards==null || count(room.boards) && room.boards<=15)
        && (room.layout==null || count(room.layout) && room.layout<=3)
        && (room.seminar==null || record(room.seminar)
          && [room.seminar.light,room.seminar.media,room.seminar.curtain].every(n=>n===0||n===1)
          && validBoard(room.seminar))
        && (room.projection==null || record(room.projection)
          && [room.projection.light,room.projection.media,room.projection.curtain].every(n=>n===0||n===1)
          && count(room.projection.slide) && room.projection.slide<3 && validBoard(room.projection));
    }
    return false;
  }
  function validBasket(products, allowEmpty=true) {
    if (!record(products)) return false;
    let qty=0;
    for(const [id,n] of Object.entries(products)){
      if (!shops.market.items.includes(id) || !count(n) || n<1 || n>shops.market.capacity) return false;
      qty+=n;
    }
    return qty<=shops.market.capacity && (allowEmpty || qty>0);
  }
  function validCart(cart) {
    if(!record(cart)||cart.site!=='market'||!validBasket(cart.items))return false;
    // Early saves only kept quantities. New saves retain the pick order
    // and the physical holes, but cannot invent an additional article.
    if(cart.lines==null)return true;
    if(!Array.isArray(cart.lines)||cart.lines.length>shops.market.capacity)return false;
    const remaining={...cart.items},used=new Set();
    for(const line of cart.lines){
      if(!Array.isArray(line)||line.length!==2)return false;
      const [id,position]=line;
      if(typeof id!=='string'||!Object.hasOwn(remaining,id)||--remaining[id]<0)return false;
      if(items[id].pack==null){
        if(position!==null)return false;
      }else{
        const key=id+'/'+position;
        if(!count(position)||used.has(key))return false;
        used.add(key);
      }
    }
    return Object.values(remaining).every(n=>n===0);
  }
  function validRainShare(r) {
    const {initial,capacity}=config.rainShare;
    if(!record(r)||!record(r.stock)||Object.keys(r.stock).length!==Object.keys(initial).length)return false;
    if(r.from!==null&&(typeof r.from!=='string'||!Object.hasOwn(initial,r.from)))return false;
    let total=r.from===null?0:1;
    for(const [site,n] of Object.entries(initial)){
      const held=r.stock[site];
      if(!count(held)||held>capacity||r.from===site&&held===capacity)return false;
      total+=held-n;
    }
    return total===0;
  }
  function validBoardNote(n) {
    return n === null || record(n) && count(n.color) && n.color < config.boardNotes.colors.length
      && typeof n.text === 'string' && n.text.length <= 2*config.boardNotes.limit && n.text.trim() === n.text
      && n.text.length > 0 && Array.from(n.text).length <= config.boardNotes.limit && !/[\x00-\x1f\x7f]/.test(n.text);
  }
  function validServing(t,bag) {
    if(!record(t)||typeof t.site!=='string'||!/^dining[1-6]$/.test(t.site))return false;
    const list=shops[t.site==='dining1'?'canteen':t.site]?.items;
    if(!list?.includes(t.item)||!(bag?.[t.item]>0))return false;
    if(t.garnish!=null&&(!items[t.item].noodleBar||![0,1,2,3].includes(t.garnish)))return false;
    if(t.site!=='dining1')return t.self==null&&t.main==null&&t.sweet==null&&t.flavor==null;
    return (t.self==null||typeof t.self==='boolean')
      && (t.main==null||typeof t.main==='boolean')
      && (t.sweet==null||typeof t.sweet==='boolean')
      && (t.flavor==null||[0,1,2].includes(t.flavor)&&(t.sweet||!t.flavor));
  }
  function validProgress(data) {
    return record(data) && between(data.money, 0, Number.MAX_SAFE_INTEGER) && count(data.rep) && count(data.kills)
      && (data.locker == null || shops.market.items.includes(data.locker))
      && (data.cart == null || validCart(data.cart))
      && (data.serving == null || validServing(data.serving,data.bag))
      && (data.boardNotes == null || Array.isArray(data.boardNotes) && data.boardNotes.length===2
        && data.boardNotes.every(validBoardNote))
      && (data.library == null || record(data.library)
        && typeof data.library.id === 'string' && Object.hasOwn(config.library,data.library.id)
        && typeof data.library.borrowed === 'boolean' && count(data.library.page) && data.library.page<3)
      && (data.rainShare == null || validRainShare(data.rainShare))
      && (data.battery == null || between(data.battery,0,100))
      && (data.rooms == null || record(data.rooms) && Object.entries(data.rooms).every(validRoom))
      && (data.seats == null || Array.isArray(data.seats) && data.seats.every(validSeat)
        && new Set(data.seats).size === data.seats.length)
      && record(data.bag) && Object.entries(data.bag).every(([id, n]) => Object.hasOwn(items, id) && count(n) && n > 0)
      && record(data.quests) && Object.keys(data.quests).length === questIds.length
      && questIds.every(id => validQuest(id, data.quests[id], data.bag))
      && (data.tracked === null || questIds.includes(data.tracked) && data.quests[data.tracked].status !== 'completed');
  }

  function validSnapshot(s) {
    return record(s) && position(s.player) && Number.isFinite(s.player.yaw) && between(s.player.pitch, -1.6, 1.6)
      && (s.player.site == null || typeof s.player.site === 'string' && s.player.site.length <= 32)
      && [s.hp, s.stamina, s.energy].every(n => between(n, 0, player.max))
      && Number.isFinite(s.elapsed) && s.elapsed >= 0
      && (s.weather == null || record(s.weather) && config.lightTimes.includes(s.weather.time)
        && typeof s.weather.rain === 'boolean')
      && (s.vehicle == null || count(s.vehicle) && s.vehicle < 54)
      && (s.parked == null || Array.isArray(s.parked) && s.parked.length <= 54
        && s.parked.every(car => position(car) && count(car.id) && car.id < 54 && Number.isFinite(car.yaw)))
      && record(s.weapon) && count(s.weapon.ammo) && s.weapon.ammo <= 30 && [1, 2, 3].includes(s.weapon.slot)
      && (s.weapon.stowed==null||typeof s.weapon.stowed==='boolean')
      && validProgress(s.progress) && Array.isArray(s.npcs) && s.npcs.length <= config.population.enemies
      && Array.isArray(s.drops) && s.drops.length <= config.maxDrops && s.drops.every(drop => position(drop) && lostItems.includes(drop.id));
  }

  function decode(raw) {
    try {
      const save = JSON.parse(raw);
      if (save?.version !== version || !validSnapshot(save.data)) return null;
      const data = save.data;
      data.drops = data.drops.map(({ id, x, y, z }) => ({ id, x, y, z, ...items[id] }));
      return data;
    } catch {
      return null;
    }
  }

  window.WorldSave = {
    recovered: false,
    exists() {
      try {
        return !!(localStorage.getItem(slot) || localStorage.getItem(backup));
      } catch {
        return false;
      }
    },
    read() {
      this.recovered = false;
      try {
        const primary = decode(localStorage.getItem(slot));
        if (primary) return primary;
        const fallback = decode(localStorage.getItem(backup));
        this.recovered = !!fallback;
        return fallback;
      } catch {
        return null;
      }
    },
    write(snapshot, overwrite = false) {
      try {
        if (!validSnapshot(snapshot)) return false;
        const raw = JSON.stringify({ version, data: snapshot });
        const previous = localStorage.getItem(slot);
        localStorage.setItem(slot, raw);
        // Commit the primary atomically first. A quota failure while keeping
        // a second copy should never invalidate a successful manual save.
        try {
          if (overwrite) localStorage.removeItem(backup);
          if (!overwrite && decode(previous)) localStorage.setItem(backup, previous);
          else if (!decode(localStorage.getItem(backup))) localStorage.setItem(backup, raw);
        } catch {
          // The primary has already been written.
        }
        this.recovered = false;
        return true;
      } catch {
        return false;
      }
    }
  };
})();
