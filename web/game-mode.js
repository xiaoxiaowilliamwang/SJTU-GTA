'use strict';
// The world and the room share a renderer and player, but never a simulation.
window.createGameModes = function (game) {
  const {state, room, pulse, stop, resetView, settings, toggleMusic} = game;
  const $ = id => document.getElementById(id);
  const front = $('frontMenu'), pause = $('pauseMenu'), picker = $('worldMenu');
  const covers = [...front.querySelectorAll('[data-game]')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let selection = 0;
  function select(index, focus = false) {
    selection = (index + covers.length) % covers.length;
    covers.forEach((button, i) => {
      button.classList.toggle('picked', i === selection);
      button.tabIndex = i === selection ? 0 : -1;
    });
    if (focus) covers[selection].focus({preventScroll:true});
  }
  let menuWeather;
  function setMode(mode) {
    // Title-screen settings seed a new session. A saved rainy night belongs
    // to the campaign and must not follow the player into another mode.
    if (mode !== 'menu') menuWeather = game.weather.snapshot();
    else if (menuWeather) {
      game.weather.restore(menuWeather);
      menuWeather = null;
    }
    state.game = mode;
    front.hidden = mode !== 'menu';
    document.body.classList.toggle('atMenu', !front.hidden);
    document.body.classList.toggle('openWorld', mode === 'world');
    const battle = mode === 'multi';
    $('menuBtn').title = mode === 'world' ? '暂停菜单（Esc）' : '对战菜单（Tab）';
    $('menuBtn').setAttribute('aria-controls', mode === 'world' ? 'pauseMenu' : 'hub');
    $('manageBattleRoom').hidden = !battle;
    $('pauseAlbum').hidden = mode !== 'world';
    state.album?.selectMode(mode);
    $('ambience').hidden=battle;
    $('returnHome').hidden = battle;
    $('exitBattle').hidden = !battle;
    $('roomBtn').querySelector('span').textContent = '对战房间';
    $('roomTitle').textContent = '对战大厅';
    $('roomIntro').textContent = '最多 6 人同场对战。创建房间邀请好友，或输入房间码加入。关闭大厅可单人练习。';
  }
  function enter(mode, saved, showLobby = true) {
    if (state.game !== 'menu' || !['world','multi'].includes(mode)) return;
    picker.close();
    $('confirmNew').close();
    document.activeElement?.blur();
    stop();
    setMode(mode);
    state.interiors.audio.prepare();
    try {
      pulse.open();
    } catch (err) {
      console.error(err);
      setMode('menu');
      alert('无法加载战斗画面，请检查浏览器的 WebGL 2 支持。');
      return;
    }
    if (mode === 'multi' && showLobby) room.show();
    if (mode === 'world') {
      state.world = window.createWorld(game, saved);
      state.world.start();
    }
  }
  function showCheckpoint(snapshot) {
    const {spawn,quests} = window.WorldConfig;
    const pose = snapshot?.hp ? snapshot.player : spawn;
    const {time,rain} = snapshot?.weather ?? game.weather.snapshot();
    const place = game.map.checkpoint($('saveMap'),pose);
    $('savePlace').textContent = place;
    $('savePlace').title = place;
    $('saveIcon').setAttribute('href',rain ? '#i-rain' : time==='20:00' ? '#i-moon' : '#i-sun');
    $('saveSky').textContent = time+' · '+(rain?'阴雨':'晴');
    const id = snapshot?.progress.tracked;
    let hint = '找黄衣同学接第一单';
    if (snapshot && !snapshot.hp) hint = '从一餐南门重新出发';
    else if (id) {
      const {count,status} = snapshot.progress.quests[id];
      const {name,goal} = quests[id];
      const label = status==='available' ? '待接取' : status==='ready' ? '可交付' : '进行中';
      hint = label+' · '+name+(goal>1 && status==='active' ? ' '+count+'/'+goal : '');
    } else if (snapshot) hint = '暂无追踪中的委托';
    $('saveQuest').textContent = hint;
  }
  function openCampaign() {
    if (state.game !== 'menu') return;
    const save = window.WorldSave, snapshot = save.read();
    showCheckpoint(snapshot);
    $('continueGame').disabled = !snapshot;
    const minutes = snapshot && Math.floor(snapshot.elapsed / 60);
    const duration = minutes ? minutes+' 分钟' : '未满 1 分钟';
    $('saveSummary').textContent = snapshot ?
      (save.recovered ? '已恢复备份 · ' : '') + duration + '　¥' + snapshot.progress.money + '　声望 ' + snapshot.progress.rep :
      save.exists() ? '无法读取存档。可重新开始。' : '单人冒险 · 进度保存在当前浏览器';
    picker.showModal();
    $(snapshot ? 'continueGame' : 'newGame').focus();
  }
  $('continueGame').onclick = () => {
    const snapshot = window.WorldSave.read();
    if (snapshot) enter('world', snapshot);
    else openCampaign();
  };
  $('newGame').onclick = () => {
    if (state.game !== 'menu') return;
    if (window.WorldSave.exists()) $('confirmNew').showModal();
    else enter('world');
  };
  $('overwriteGame').onclick = () => enter('world');
  function saveNow() {
    const ok = state.world.save();
    $('pauseNotice').textContent = ok ? '已保存到当前浏览器' : '保存失败，请检查浏览器的本地存储权限。';
    return ok;
  }
  function home() {
    if (state.world) {
      if (!saveNow() && !$('returnHome').dataset.discard) {
        $('returnHome').dataset.discard = 'true';
        $('returnHome').textContent = '放弃未保存的进度并返回';
        return;
      }
      state.world.dispose();
      delete state.world;
    }
    pause.close();
    $('room').close();
    state.interiors.reset();
    delete state.interiors.rainShare;
    delete state.interiors.rainGear;
    delete state.interiors.library;
    delete state.interiors.boardNotes;
    delete state.interiors.battery;
    delete state.interiors.exercises;
    delete state.interiors.glass;
    room.leave();
    $('roomCode').value = '';
    pulse.close();
    pulse.restore();
    state.arena.reset(true);
    setMode('menu');
    resetView();
    room.frame(0);
    // A reload after quitting an invitation should stay on the main menu.
    if (location.protocol !== 'file:' && (qs.has('play') || /^#room=/i.test(location.hash))) {
      const url = new URL(location.href);
      url.searchParams.delete('play');
      if (/^#room=/i.test(url.hash)) url.hash = '';
      history.replaceState(history.state, '', url);
    }
    select(selection);
  }
  function showPause() {
    if (state.game === 'menu' || pause.open) return;
    game.releaseControls();
    pulse.resetInput();
    $('pauseTitle').textContent = state.game === 'multi' ? '对战菜单' : '游戏暂停';
    $('manageBattleRoom').textContent = room.active ? '管理对战房间' : '对战大厅';
    $('saveGame').hidden = !state.world;
    $('pauseNotice').textContent = room.active ? '房间仍在运行' : '';
    delete $('returnHome').dataset.discard;
    $('returnHome').textContent = '返回主菜单';
    pause.showModal();
  }
  $('returnHome').onclick = () => {
    if (pause.open && state.game === 'world') home();
  };
  $('manageBattleRoom').onclick = () => {
    if (state.game !== 'multi' || !pause.open) return;
    pause.close();
    room.show();
  };
  $('exitBattle').onclick = () => {
    if (state.game === 'multi' && $('room').open && !room.active) home();
  };
  $('saveGame').onclick = saveNow;
  $('pauseBtn').onclick = () => { $('hub').close(); showPause(); };
  $('frontSound').onclick = toggleMusic;
  $('aboutBtn').onclick = () => $('aboutGame').showModal();
  // The field guide only changes the visible instructions. The active mode
  // and the focused building are read again each time the dialog opens.
  const guide = $('help'), topics = $('helpTabs');
  const pages = [...$('helpPages').children];
  function displayTopic(selected) {
    for (const page of pages) {
      const tab = $(page.id + '-tab'), active = page === selected;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      page.hidden = !active;
    }
    selected.scrollTop = 0;
    const tab = $(selected.id + '-tab');
    tab.focus({preventScroll:true});
    tab.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  for (const page of pages) {
    const tab = document.createElement('button');
    tab.id = page.id + '-tab';
    tab.textContent = page.dataset.tab;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',page.id);
    page.setAttribute('role','tabpanel');
    page.setAttribute('aria-labelledby',tab.id);
    page.tabIndex = 0;
    tab.onclick = () => displayTopic(page);
    topics.append(tab);
  }
  const compactGuide = matchMedia('(max-width:520px) and (min-height:490px)');
  function orientGuide() {
    topics.setAttribute('aria-orientation', compactGuide.matches ? 'horizontal' : 'vertical');
    topics.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});
  }
  compactGuide.addEventListener('change', () => { if (guide.open) orientGuide(); });
  topics.onkeydown = e => {
    const tabs = [...topics.children].filter(tab => !tab.hidden);
    const index = tabs.indexOf(e.target);
    const step = compactGuide.matches ? Math.min(4,tabs.length) : 1;
    const next = {ArrowUp:index-step, ArrowLeft:index-1, ArrowRight:index+1,
                  ArrowDown:index+step, Home:0, End:tabs.length-1}[e.key];
    if (index < 0 || next === undefined || e.metaKey || e.altKey || e.ctrlKey) return;
    e.preventDefault();
    tabs[(next + tabs.length) % tabs.length].click();
  };
  function showGuide() {
    stop();
    const mode = state.game, party = false;
    const solo = !party && mode !== 'multi';
    $('helpMode').textContent = {menu:'主菜单',
      multi:'联机对战', world:'剧情模式'}[mode];
    for (const tip of guide.querySelectorAll('p[data-solo],p[data-party]'))
      tip.hidden = tip.hasAttribute('data-party') !== party;
    let start = $('keys-' + mode) || $('keys-common');
    const place = state.interiors.footOnly && state.interiors.scene?.site.id;
    for (const page of pages) {
      const {controls} = page.dataset;
      const allowed = (!controls || mode === 'menu' || controls.split(' ').includes(mode))
                   && (solo || !page.hasAttribute('data-solo'));
      $(page.id + '-tab').hidden = !allowed;
      if (allowed && place && page.dataset.place === place) start = page;
      if (allowed && page.dataset.place && !page.querySelector('img')) {
        const photo = document.querySelector('#doors [data-site="' + page.dataset.place + '"] img');
        if (photo) page.querySelector('h3').prepend(photo.cloneNode());
      }
    }
    guide.showModal();
    displayTopic(start);
    orientGuide();
  }
  document.querySelectorAll('[data-help]').forEach(b => b.onclick = showGuide);
  document.querySelectorAll('[data-settings]').forEach(b => b.onclick = () => settings(true));
  covers.forEach((button, i) => {
    button.onpointerenter = () => select(i);
    button.onfocus = () => select(i);
    button.onclick = () => {
      if (state.game !== 'menu') return;
      select(i);
      if (button.dataset.game === 'world') openCampaign();
      else enter(button.dataset.game);
    };
  });
  select(0);

  function key(e) {
    const open = document.querySelector('dialog[open]');
    if (open) {
      if ($('inventory').open && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
        const buttons = [...$('inventory').querySelectorAll('button:enabled')];
        const step = ['ArrowUp','ArrowLeft'].includes(e.code) ? -1 : 1;
        buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length].focus();
        e.preventDefault();
        return true;
      }
      if (e.code === 'Tab' && $('inventory').open && !e.shiftKey) {
        e.preventDefault();
        if (!e.repeat) $('inventory').close();
        return true;
      }
      return state.game === 'menu' || pause.open || open === $('album') || open === $('boardDesk') || open === $('messageDesk') || !!state.world && open !== $('map');
    }
    if (state.game === 'menu') {
      if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)) {
        e.preventDefault();
        select(selection + (['ArrowLeft','ArrowUp'].includes(e.code) ? -1 : 1), true);
      } else if (e.code === 'Enter' && (!e.target.closest('button') || e.target.closest('[data-game]'))) {
        e.preventDefault();
        if (!e.repeat) covers[selection].click();
      } else if (e.code === 'KeyB' && !e.repeat) toggleMusic();
      return true;
    }
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) {
        if (!state.interiors?.putBack()) showPause();
      }
      return true;
    }
    if (state.world && ['KeyL','KeyE','KeyQ','Tab'].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) state.world.key(e.code);
      return true;
    }
    return false;
  }
  document.addEventListener('pointerlockchange', () => {
    if (state.unlocking && !document.pointerLockElement) { state.unlocking = false; return; }
    // Chrome may consume the first Escape while releasing pointer lock.
    if (!document.pointerLockElement && document.hasFocus() && !document.querySelector('dialog[open]') && state.hp)
      showPause();
  });
  window.addEventListener('pagehide', () => state.world?.save(), {capture:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) state.world?.save();
  });

  function camera(t) {
    const angle = reduceMotion.matches ? 0 : Math.sin(t * .000082) * .36;
    return {x:-448 + Math.sin(angle)*228, y:-210 - Math.cos(angle)*228,
      z:63 + 8*Math.sin(angle), yaw:-angle, pitch:-.21, fov:.91};
  }
  const qs = new URLSearchParams(location.search);
  const play = qs.get('play');
  setMode('menu');
  if (play === 'multi' || play === 'pulse') enter('multi', null, play === 'multi');
  else if (play === 'world' || play === 'gta') openCampaign();
  function invitation() {
    if (!/^#room=/i.test(location.hash) || state.world || room.active) return;
    if (state.game === 'menu' && !document.querySelector('dialog[open]')) enter('multi');
    if (state.game !== 'menu') room.invitation();
  }
  window.addEventListener('hashchange', invitation);
  invitation();
  return {key, showPause, camera};
};
