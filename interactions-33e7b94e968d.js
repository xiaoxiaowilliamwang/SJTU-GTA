'use strict';
window.createInteractions = function (game, world) {
  const {state,collision,nearestParkedCar,boardNearbyCar} = game;
  const {player} = state, {npcs,progress,distance,drops} = world;
  const {enemies,quests,shops} = window.WorldConfig;
  const owners = Object.fromEntries(Object.entries(window.WorldConfig.contacts).map(([id,c]) => [id,c.owner]));
  const directions = {
    umbrella:'追回被偷的雨伞', bike:'追回被盗的自行车', seat:'请占座哥离开或击败他', patrol:'击败帮派成员'
  };
  const givers = Object.fromEntries(npcs.actors.filter(a => a.quest).map(a => [a.quest,a]));
  const directionsTo = window.SJTUInteriors.directions(state,game.net.walk,distance,progress,clear);
  const places = {...directionsTo.places,burger:shops.burger};
  const stations = directionsTo.stations;
  let destination = null;
  function clear(a, radius) {
    const scene=state.interiors?.scene;
    if (scene) return scene.passage(player,a,collision,radius);
    const steps = Math.ceil(distance(a) / .33);
    for (let i=1; i<steps; i++) {
      if (collision.floor(player.x+(a.x-player.x)*i/steps, player.y+(a.y-player.y)*i/steps) < 0) return false;
    }
    return true;
  }
  function closest(objects, radius, minFacing = -1) {
    let best, score = Infinity;
    const fx = Math.sin(player.yaw), fy = Math.cos(player.yaw);
    for (const a of objects) {
      const d = distance(a);
      if (d > radius || Math.abs(player.z-a.z)>1.9) continue;
      const facing = ((a.x-player.x)*fx+(a.y-player.y)*fy)/(d || 1);
      const weight = d + (1-facing)*1.55;
      if (weight < score && facing >= minFacing && clear(a)) {
        score = weight;
        best = a;
      }
    }
    return best;
  }
  function talk(a) {
    const id = a.quest, quest = progress.data.quests[id];
    if (quest.status === 'completed') return;
    if (quest.status === 'ready') {
      return {person:a,label:id === 'umbrella' ? '归还雨伞' : id === 'bike' ? '归还自行车' : '交付任务',
        run() { if (progress.turnIn(id)) npcs.acknowledge(a,true); }
      };
    }
    const fresh = quest.status === 'available';
    return {
      person:a, label:(fresh?'接取':'追踪') + ' · ' + quests[id].name,
      run() {
        destination = null;
        if (fresh ? progress.accept(id) : progress.track(id)) {
          npcs.acknowledge(a);
          if (!fresh) world.hud.notify(quests[id].description,'tracking');
        }
      }
    };
  }
  function current() {
    if (state.mode !== 'walk' || !state.hp) return;
    const indoor=state.interiors?.current();
    if (indoor || state.interiors?.inside) return indoor;
    const candidates = new Map();
    for (const item of drops) {
      candidates.set(item, {label:'拾取' + item.name, run() {
        const index = drops.indexOf(item);
        if (index >= 0 && progress.pickup(item)) drops.splice(index,1);
      }});
    }
    for (const [id,shop] of Object.entries(shops)) {
      if (shop.counterOnly || state.interiors?.scene?.shop===id) continue;
      candidates.set(shop, {label:'进入' + shop.name,run:() => world.hud.openShop(id)});
    }
    for (const a of npcs.actors) {
      if (!a.hp || a.dismissed || distance(a)>3.4) continue;
      if (a.kind === 'giver') {
        const action = talk(a);
        if (action) candidates.set(a,action);
      }
      if (a.kind === 'seat' && !a.hostile) {
        candidates.set(a,{label:'请占座哥让座',run() {
          if (Math.random() < enemies.seat.refuse) {
            npcs.hurt(a);
            world.hud.notify('“书包也要自习！”　占座哥发起了挑战');
          } else {
            npcs.dismiss(a);
            progress.clearSeat();
          }
        }});
      }
      if (a.kind === 'student') candidates.set(a,{label:'与同学交谈',run() {
        const hints = ['一餐南边有位同学在找伞。','按 Tab 可以查看任务，还能找附近的商店。','在教育超市买东西，声望够高有折扣。','包图门口的志愿者正为占座发愁呢。'];
        world.hud.notify(hints[a.id % hints.length]);
      }});
    }
    const car = nearestParkedCar();
    if (car) candidates.set(car,{label:'上车',run:boardNearbyCar});
    return candidates.get(closest(candidates.keys(),3.4));
  }
  function objective() {
    if (destination) {
      const place = places[destination] || stations[destination];
      if (place.site) return {...directionsTo.towards(destination),title:place.name};
      return {target:place,title:place.name,action:place.location};
    }
    const id = progress.data.tracked;
    if (!id) return;
    const {status,count} = progress.data.quests[id];
    const {name,goal} = quests[id];
    if (status === 'available' || status === 'ready') {
      const action = status === 'ready' ? '返回交付' : '前去接取';
      const leave = directionsTo.outbound();
      if (leave) return {...leave,title:action+' · '+name,place:id};
      const target = givers[id];
      return {...directionsTo.meet(target,clear),target,title:name,action:action+' · '+owners[id]};
    }
    if (id === 'seat') {
      const step = directionsTo.bag();
      if (step) return {...step,title:name+' '+count+'/'+goal};
    }
    const loot = drops.filter(item => item.kind === id).sort((a,b) => distance(a)-distance(b))[0];
    const target = loot || npcs.target(id);
    const action = loot ? '拾取'+loot.name : directions[id];
    return {target,title:name,action:action+'　'+count+'/'+goal};
  }
  function track(id) {
    if (state.interiors?.scene) state.interiors.scene.guidePin=null;
    if (destination && id === destination) { destination = null; return; }
    destination = Object.hasOwn(places,id) || Object.hasOwn(stations,id) ? id : null;
    if (!destination) progress.track(id);
  }
  function arrived(id) {
    if (destination === id) destination = null;
  }
  return {owners,closest,clear,current,objective,track,arrived,places,stations,
    entered:site=>arrived(directionsTo.idFor(site)),get destination(){return destination}};
};
