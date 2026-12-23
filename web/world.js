'use strict';
// Local campaign simulation. Commands come from input, the HUD or the depth picker.
// All timers use active simulation time, including cooldowns and recovery.
window.createWorld = function (game, saved) {
  const {state, room, pulse, net, collision, carClearance, position, getPitch, stop} = game;
  const config = window.WorldConfig, rules = config.player, {player} = state;
  const stats = {stamina:saved?.stamina ?? rules.max, energy:saved?.energy ?? rules.max};
  let elapsed = saved?.elapsed ?? 0, regenAt = 0, meleeAt = 0, safeUntil = 0;
  let nextSave = elapsed + rules.autosave, respawnAt = 0, exhausted = false;
  let npcs, hud, interactions;
  const drops = saved?.drops.map(d => collision.clearPost(d)).filter(d => collision.floor(d.x,d.y) >= 0) ?? [];
  const progress = window.createProgress(saved?.progress, (message,group) => hud.notify(message,group));
  const distance = a => Math.hypot(a.x-player.x, a.y-player.y);
  function start() {
    state.hp = saved?.hp || rules.max;
    if (saved?.weather) game.weather.restore(saved.weather);
    // Select equipment on foot. Boarding disables equipment changes.
    pulse.restore(saved?.weapon);
    for (const pose of saved?.parked ?? []) {
      const car = state.cars[pose.id];
      if (!car?.play) continue;
      // Old saves may contain a car parked across the library stair.
      // Retain its new fixed spawn if the whole vehicle no longer fits.
      const z=game.parkingGround(pose);
      if (z>=0) Object.assign(car,{x:pose.x,y:pose.y,z,yaw:pose.yaw});
    }
    position(saved?.hp ? saved.player : config.spawn, saved?.hp ? saved.vehicle : null);
    npcs = window.createNPCs({
      state, net, collision, carClearance, config, sites:config.sites, saved:saved?.npcs,
      attack:actor => damage(player, config.enemies[actor.kind].damage),
      signal(actor,fired) {
        const bearing=Math.atan2(actor.x-player.x,actor.y-player.y)-player.yaw;
        pulse.incoming(fired,Math.sin(bearing),distance(actor));
      }
    });
    interactions = window.createInteractions(game, world);
    hud = window.createWorldHUD(game, world);
    if (!saved) {
      progress.track('umbrella');
      if (!save(true)) hud.notify('本地存储不可用，当前进度仅在本页保留');
    }
  }
  function save(overwrite = false) {
    const pose = state.interiors.savePose(getPitch());
    return window.WorldSave.write({
      player:pose, hp:state.hp, ...stats, elapsed, weather:game.weather.snapshot(), vehicle:state.vehicle,
      parked:state.cars.filter(car => car.play && car.driver == null)
        .map(({id,x,y,z,yaw}) => ({id,x,y,z,yaw})),
      weapon:pulse.snapshot(), progress:progress.data, npcs:npcs.snapshot(), drops
    }, overwrite);
  }
  function spend(amount) {
    if (stats.stamina < amount) return false;
    stats.stamina -= amount;
    regenAt = elapsed + .85;
    return true;
  }
  function sprint(dt) {
    if (exhausted) return false;
    if (spend(dt * rules.sprint)) return true;
    exhausted = true;
    return false;
  }
  function down() {
    if (respawnAt) return;
    state.hp = 0;
    state.downAt = performance.now();
    stop();
    pulse.resetInput();
    respawnAt = elapsed + rules.respawn;
    hud.died(progress.death());
    save();
  }
  function damage(actor, amount) {
    if (!state.hp) return;
    if (actor === player) {
      if (elapsed < safeUntil || state.vehicle != null) return;
      state.hp = Math.max(0, state.hp - amount);
      hud.tookHit();
      if (!state.hp) down();
      return;
    }
    if (!actor?.hp || actor.dismissed || !config.enemies[actor.kind]) return;
    actor.hp = Math.max(0, actor.hp - amount);
    hud.hit();
    if (actor.hp) {
      npcs.hurt(actor);
      return;
    }
    npcs.kill(actor);
    progress.defeat(actor.kind);
    const item = progress.loot(actor.kind);
    if (item) {
      const {x,y,z} = actor;
      drops.push({...item,x,y,z});
      if (drops.length > config.maxDrops) drops.shift();
    }
  }
  function tag(id) {
    damage(npcs.actors.find(actor => actor.id === id), rules.bullet);
  }
  function blast(point, clear) {
    npcs.noise(point);
    for (const a of npcs.actors) {
      const range = Math.hypot(a.x-point.x, a.y-point.y, a.z-point.z);
      if (range < 4.3 && clear(point, a)) damage(a, range < 2.4 ? 50 : 25);
    }
  }
  function melee() {
    if (state.mode !== 'walk' || state.interiors?.handsBusy || elapsed < meleeAt || !spend(rules.melee)) return;
    meleeAt = elapsed + .55;
    state.interiors?.freeHands?.();
    hud.swing();
    npcs.noise(player);
    const target = interactions.closest(npcs.actors.filter(a => a.hp && !a.dismissed && config.enemies[a.kind]), 2.6, .36);
    if (target) damage(target, rules.meleeDamage);
  }
  function key(code) {
    if (!state.hp) return;
    if (code === 'Tab') hud.openBag();
    if (code === 'KeyQ') melee();
    if (code === 'KeyE') {
      if (state.vehicle != null) room.unboard();
      else interactions.current()?.run();
    }
  }
  function consume(id) {
    const vitals = {hp:state.hp,energy:stats.energy};
    if (!progress.consume(id, vitals)) return;
    stats.energy = vitals.energy;
    state.hp = vitals.hp;
    if (!state.hp) down();
  }
  function update(dt) {
    elapsed += dt;
    if (respawnAt) {
      const remaining = respawnAt - elapsed;
      state.fall = Math.min(1,(rules.respawn - remaining) / .9);
      hud.countdown(remaining);
      if (remaining > 0) return;
      respawnAt = state.fall = 0;
      state.hp = rules.max;
      safeUntil = elapsed + 3;
      position(config.spawn);
      save();
    }
    progress.tick(dt);
    stats.energy = Math.max(0,stats.energy - dt * rules.energyDrain);
    if (elapsed >= regenAt) {
      const factor = stats.energy < rules.lowEnergy ? .45 : 1;
      stats.stamina = Math.min(rules.max,stats.stamina + dt * rules.regen * factor);
      if (stats.stamina >= 20) exhausted = false;
    }
    npcs.update(dt);
    if (elapsed >= nextSave) {
      nextSave = elapsed + rules.autosave;
      if (!save()) hud.notify('自动存档失败，请检查本地存储空间');
    }
  }
  function dispose() {
    npcs.clear();
    hud.dispose();
    drops.length = 0;
  }
  const world = {
    start, key, save, tag, blast, consume, update, dispose, sprint, stats, progress, drops, distance,
    shot:() => npcs.noise(player), jump:() => spend(rules.jump),
    get elapsed(){return elapsed}, get npcs(){return npcs}, get hud(){return hud},
    get interactions(){return interactions}
  };
  return world;
};
