// Offline regression for quest rewards, currency, consumables and save recovery.
const assert = require('node:assert/strict');
global.window = {};
require('../web/world-config.js');
require('../web/progress.js');
const { createProgress, WorldConfig: config, WorldSave: saves } = window;
const game = createProgress(), { data } = game;

// Loot can be picked up before the owner is found. Hand over one item only,
// choosing the most valuable one, and retain the other for a later request.
assert.equal(game.pickup({ id: 'bread' }), false);
assert.ok(game.pickup({ id: 'fold' }));
assert.ok(game.accept('umbrella'));
assert.equal(data.quests.umbrella.status, 'ready');
assert.ok(game.pickup({ id: 'storm' }));
assert.ok(game.turnIn('umbrella'));
assert.equal(data.money, 98);
assert.equal(data.rep, 2);
assert.deepEqual(data.bag, { fold: 1 });
assert.equal(game.turnIn('umbrella'), false);
assert.equal(game.accept('umbrella'), false);
game.tick(config.questRefresh);
assert.ok(game.accept('umbrella'));
assert.ok(game.turnIn('umbrella'));
assert.equal(data.quests.umbrella.completed, 2);
assert.equal(data.money, 110);
assert.equal(data.rep, 4);

assert.ok(game.accept('bike'));
assert.equal(data.quests.bike.status, 'accepted');
game.tick(.01);
assert.equal(data.quests.bike.status, 'active');
assert.equal(game.turnIn('bike'), false);
const bike = game.loot('bike');
assert.equal(bike.kind, 'bike');
assert.ok(game.pickup(bike));
assert.equal(game.consume(bike.id, { hp: 1, energy: 0 }), false);
assert.ok(game.turnIn('bike'));
assert.equal(data.money, 110 + bike.value);
assert.equal(data.rep, 9);

assert.ok(game.accept('patrol'));
assert.ok(game.accept('seat'));
game.clearSeat();
game.clearSeat();
assert.equal(data.kills, 0);
assert.equal(game.turnIn('seat'), false);
assert.equal(game.defeat('student'), false);
game.defeat('seat');
assert.ok(game.turnIn('seat'));
assert.equal(data.rep, 49);
for (let i = 0; i < 9; i++) game.defeat('umbrella');
assert.equal(data.kills, 10);
const before = data.money;
assert.ok(game.turnIn('patrol'));
assert.equal(data.money, before + 150);
assert.equal(data.rep, 77);
assert.equal(game.turnIn('patrol'), false);

for (const [rep, price] of [[0, 5], [19, 5], [20, 4.75], [49, 4.75], [50, 4.5], [99, 4.5], [100, 4]]) {
  data.rep = rep;
  assert.equal(game.price('market', 'bread'), price);
  assert.equal(game.price('canteen', 'meal'), 8);
  assert.equal(game.price('burger', 'burger'), 20);
}
assert.equal(game.buy('market', 'meal'), false);
assert.equal(game.buy('market', '__proto__'), false);
data.money = 8;
assert.ok(game.buy('market', 'bread'));
assert.ok(game.buy('market', 'bread'));
assert.equal(game.buy('market', 'bread'), false);
assert.equal(data.money, 0);
const stats = { hp: 94, energy: 75 };
assert.ok(game.consume('bread', stats));
assert.deepEqual(stats, { hp: 99, energy: 95 });
assert.ok(game.consume('bread', stats));
assert.deepEqual(stats, { hp: 100, energy: 100 });
assert.equal(game.consume('bread', stats), false);
data.money = 40.5;
assert.equal(game.death(), 4.05);
assert.equal(data.money, 36.45);
assert.ok(game.buy('canteen', 'meal'));
const random = Math.random;
try {
  Math.random = () => .049;
  game.consume('meal', stats);
  assert.equal(stats.hp, 99);
} finally {
  Math.random = random;
}

const store = new Map();
global.localStorage = {
  getItem: key => store.get(key) ?? null,
  removeItem: key => store.delete(key),
  setItem: (key, value) => store.set(key, value)
};
game.tick(config.questRefresh);
game.accept('umbrella');
game.pickup({ id: 'clear' });
const snapshot = {
  player: { ...config.spawn, pitch: -.1 }, hp: 99, stamina: 42, energy: 70,
  elapsed: 18, vehicle: null, weapon: { ammo: 15, slot: 1 },
  progress: data, npcs: [], drops: [{ ...game.loot('bike'), ...config.sites.bike }]
};
assert.equal(saves.read(), null);
for(const stowed of [true,false]){
  const saved={...snapshot,weapon:{...snapshot.weapon,stowed}};
  assert(saves.write(saved,true));
  assert.equal(saves.read().weapon.stowed,stowed);
}
for(const stowed of ['true',1,[]]){
  assert.equal(saves.write({...snapshot,weapon:{...snapshot.weapon,stowed}},true),false);
}
for (const library of [
  {id:'bad', borrowed:true, page:1},
  {id:'lake', borrowed:true, page:3},
  {id:'lake', borrowed:1, page:0},
  {id:'tree', borrowed:true, page:-1}
]) assert.equal(saves.write({...snapshot,progress:{...data,library}},true),false);
// A full basket is settled atomically, using the same discount as quick purchases.
for(const [rep,rate] of config.discounts){
  const run=createProgress();
  run.data.rep=rep;
  const items={bread:2,water:2,redbull:1,rice:1},base=2*5+2*2+6+12;
  const due=Math.round(base*rate*100)/100;
  assert.equal(run.quoteBasket(items),due);
  for(const invalid of [null,[],{}, {meal:1},{water:0},{water:-1},{water:1.01},{water:Infinity},{rice:3,water:4}]){
    assert.equal(run.checkout(invalid),false);
  }
  run.data.cart={site:'market',items};
  run.data.money=due-.01;
  assert.equal(run.checkout(items),false);
  assert.deepEqual(run.data.bag,{});
  run.data.money=due;
  assert.ok(saves.write({...snapshot,progress:run.data},true));
  assert.deepEqual(saves.read().progress.cart.items,items);
  assert.equal(run.checkout(items),true);
  assert.equal(run.data.money,0);
  assert.deepEqual(run.data.bag,items);
  assert.ok(!run.data.cart);
  run.data.money=200;
  assert.equal(run.checkout(items),false);
  assert.equal(run.data.money,200);
}
for(const cart of [{site:'main',items:{}},{site:'market',items:{rice:7}},{site:'market',items:{meal:1}}]){
  assert.equal(saves.write({...snapshot,progress:{...data,cart}},true),false);
}
// Preserve the original order, even when regular and aisle goods alternate.
{
  const run=createProgress(),items={matcha:2,milk:1};
  const cart=run.data.cart={site:'market',items,lines:[['matcha',0],['milk',null],['matcha',3]]};
  assert(saves.write({...snapshot,progress:run.data},true));
  assert.deepEqual(saves.read().progress.cart,cart);
  for(const lines of [false,{},[],[['matcha',0],['matcha',0],['milk',null]],
     [['matcha',-1],['milk',null],['matcha',1]],[['matcha',0],['milk',1],['matcha',1]],
     [['matcha',0],['tea',null],['matcha',1]],[['matcha',0],['milk',null],['__proto__',2]]]){
    cart.lines=lines;
    assert.equal(saves.write({...snapshot,progress:run.data},true),false);
  }
}
const serving={site:'dining1',item:'meal',sweet:false,main:true};
// A paid article can occupy exactly one location after any save/reload.
for(const id of config.shops.market.items){
  const run=createProgress();
  assert(run.buy('market',id));
  assert(!run.deposit('fold') && !run.deposit('meal'));
  assert(run.deposit(id) && !run.deposit(id));
  assert(!run.consume(id,{hp:50,energy:50}));
  assert(!run.retrieve(id==='tea'?'water':'tea'));
  assert(saves.write({...snapshot,progress:run.data},true));
  const again=createProgress(saves.read().progress);
  assert.deepEqual(again.data.bag,{});
  assert(again.retrieve(id) && !again.retrieve(id));
  assert.equal(again.data.money,run.data.money);
  assert.deepEqual(again.data.bag,{[id]:1});
  assert(again.deposit(id));
  again.data.bag[id]=Number.MAX_SAFE_INTEGER;
  assert(!again.retrieve(id));
  assert.equal(again.data.locker,id);
}
for(const locker of ['bike','storm','meal','constructor',{},['water'],'']){
  assert.equal(saves.write({...snapshot,progress:{...data,locker}},true),false);
}
const paidMeal={...data,bag:{...data.bag,meal:1},serving};
assert.ok(saves.write({...snapshot,progress:paidMeal},true));
assert.deepEqual(saves.read().progress.serving,serving);
for(const flavor of [0,1,2]){
  const side={...serving,sweet:true,flavor,self:true};
  assert.ok(saves.write({...snapshot,progress:{...paidMeal,serving:side}},true));
  assert.deepEqual(saves.read().progress.serving,side);
}
for(const bad of [{item:'water'},{item:'feast'},{site:'east'},{sweet:'true'},{main:1},{self:1},{site:'dining2',self:true},
  {flavor:1},{sweet:true,flavor:'1'},{sweet:true,flavor:-1},{sweet:true,flavor:3}]){

  assert.equal(saves.write({...snapshot,progress:{...paidMeal,serving:{...serving,...bad}}},true),false);
}
for(const item of config.shops.dining3.items){
  const bowl={site:'dining3',item};
  const saved={...createProgress().data,bag:{[item]:1},serving:bowl};
  assert.ok(saves.write({...snapshot,progress:saved},true));
  assert.deepEqual(saves.read().progress.serving,bowl);
  for(const garnish of [0,1,2,3,-1,.25,4,'1',false]){
    const progress={...saved,serving:{...bowl,garnish}};
    const ok=!!config.items[item].noodleBar&&[0,1,2,3].includes(garnish);
    assert.equal(saves.write({...snapshot,progress},true),ok,String(item)+' '+garnish);
  }
  for(const field of [{site:'dining1'},{site:'dining2'},{sweet:true},{main:true},{self:true},{flavor:1}]){
    assert.equal(saves.write({...snapshot,progress:{...saved,serving:{...bowl,...field}}},true),false);
  }
  assert.equal(saves.write({...snapshot,progress:{...saved,bag:{}}},true),false);
}
const ticket={id:'tree',borrowed:true,page:2};
assert.ok(saves.write({...snapshot,progress:{...data,library:ticket}},true));
assert.deepEqual(saves.read().progress.library,ticket);
const note={text:'周末再来。🍂',color:2};
for(const boardNotes of [[note,null],[null,note],[note,note],[{text:'🌦'.repeat(35),color:4},null]]){
  assert(saves.write({...snapshot,progress:{...data,boardNotes}},true));
  assert.deepEqual(saves.read().progress.boardNotes,boardNotes);
}
for(const bad of ['bad',[],[note],[note,null,null],[note,{}],...[{color:-1},{color:.7},{color:5},
  {text:''},{text:' '},{text:4},{text:'🌦'.repeat(36)},{text:'a\nb'}].map(n=>[null,{...note,...n}])]){
  assert.equal(saves.write({...snapshot,progress:{...data,boardNotes:bad}},true),false);
}
// Public umbrellas are counted once across the four stations and the player.
// Saves predating them have no rainShare key. Both schemas must remain playable.
{
  const loan={stock:{...config.rainShare.initial,main:8},from:'main'};
  const write=rainShare=>saves.write({...snapshot,progress:{...data,rainShare}},true);
  for(const value of [undefined,loan,{stock:{main:12,dining1:12,east:10,market:0},from:null}]){
    assert(write(value));
    assert.deepEqual(saves.read().progress.rainShare,value);
  }
  for(const bad of [false,0,'bad',[],{}, {stock:loan.stock}, {...loan,from:null},
    ...[false,0,'',{},['main'],'__proto__','west'].map(from=>({...loan,from})),
    ...[null,[],{...loan.stock,other:0},{...loan.stock,east:6},{...loan.stock,main:9},
      {dining1:9,main:12,east:6,market:6},{...loan.stock,main:8.5,east:7.5},
      {...loan.stock,main:13,east:3},{dining1:12,east:12,market:10,main:-1},
      {...loan.stock,market:'7'}].map(stock=>({...loan,stock}))]){
    assert.equal(write(bad),false);
  }
}
const east={layout:3,boards:15,media:1,lesson:2,curtain:0,light:1};
function saveRoom(values){
  return saves.write({...snapshot,progress:{...data,rooms:{east:{...east,...values}}}},true);
}
assert(saveRoom({}));
assert.deepEqual(saves.read().progress.rooms.east,east);
for(let slide=0;slide<3;slide++)for(const media of [0,1]){
  const projection={media,light:1-media,curtain:media,slide};
  assert(saveRoom({projection}));
  assert.deepEqual(saves.read().progress.rooms.east,{...east,projection});
  for(const change of [{light:2},{media:false},{curtain:.5},{slide:3},{slide:-1},{slide:1.4},{slide:'2'}]){
    assert.equal(saveRoom({projection:{...projection,...change}}),false);
  }
}
for(const projection of [1,[],{},false])assert.equal(saveRoom({projection}),false);
const seminar={light:1,media:0,curtain:1};
for(const entry of [seminar,{...seminar,ink:[[0,0],[5,158],[12,719,359999]],source:1}]){
  assert(saveRoom({seminar:entry}));
  assert.deepEqual(saves.read().progress.rooms.east.seminar,entry);
}
for(const change of [{source:2},{source:true},{media:'0'},{curtain:-1},{light:.5}]){
  assert.equal(saveRoom({seminar:{...seminar,...change}}),false);
}
const perClass={
  source:1,ink:[[3,712],[5,12,330000]],
  projection:{...seminar,slide:1,source:0,ink:[[6,39]]},
  seminar:{...seminar,source:1,ink:[[12,711]]}
};
assert(saveRoom(perClass));
assert.deepEqual(saves.read().progress.rooms.east,{...east,...perClass});
for(const source of [2,1.5,false,-1,'0']){
  assert(!saveRoom({source}));
  assert(!saveRoom({projection:{...perClass.projection,source}}));
}
for(const ink of [false,'board',12,{},[[]],[[0]],[[13,1]],[[1,-1]],[[4,.5]],[[2,360000]],
                   [[2,'1']],[[1,null]],Array(513).fill([1,2]),[Array(16386).fill(1)]]){
  assert.equal(saveRoom({seminar:{...seminar,ink}}),false);
  assert(!saveRoom({ink}));
  assert(!saveRoom({projection:{...perClass.projection,ink}}));
}
for(let exercises=0;exercises<8;exercises++){
  assert(saveRoom({exercises}));
  assert.equal(saves.read().progress.rooms.east.exercises,exercises);
}
for(const v of [{exercises:-1},{exercises:8},{exercises:1.5},{exercises:'1'},{boards:-1},{boards:1.25},{boards:16},{layout:4},{layout:1.3},{layout:'0'}]){
  assert.equal(saveRoom(v),false);
}
assert(saveRoom({layout:undefined,boards:undefined}));
// Older v1 saves have no weather. Reject malformed values before applying
// them to the clock or the settings dialog.
for(const time of config.lightTimes)for(const rain of [true,false]){
  const weather={time,rain};
  assert(saves.write({...snapshot,weather},true));
  assert.deepEqual(saves.read().weather,weather);
}
for(const weather of ['rain',{},1,[],{time:'20:00',rain:1},{time:'18:00',rain:true},
  {time:['20:00'],rain:true},{time:'晨光'},{time:'08:00',rain:'false'}]){
  assert.equal(saves.write({...snapshot,weather}),false);
}
assert.ok(saves.write(snapshot, true));
assert.ok(saves.exists());
assert.deepEqual(saves.read(), snapshot);
const restored = createProgress(saves.read().progress);
assert.ok(restored.turnIn('umbrella'));
assert.equal(restored.turnIn('umbrella'), false);
assert.equal(data.quests.umbrella.status, 'ready');
assert.equal(saves.write({ ...snapshot, hp: NaN }), false);
assert.equal(saves.write({ ...snapshot, progress: { ...data, bag: {} } }), false);
assert.ok(saves.write({ ...snapshot, elapsed: 21, vehicle: 6 }));
assert.equal(saves.read().vehicle, 6);
const primary = [...store.keys()].find(key => !key.endsWith('.backup'));
store.set(primary, '{');
assert.deepEqual(saves.read(), snapshot);
assert.equal(saves.recovered, true);
assert.ok(saves.write({ ...snapshot, elapsed: 31 }, true));
store.set(primary, JSON.stringify({ version: -1, data: snapshot }));
assert.equal(saves.read().elapsed, 31);
const write = localStorage.setItem;
localStorage.setItem = (key, value) => {
  if (key !== primary) throw new Error('quota exceeded');
  write(key, value);
};
assert.ok(saves.write({ ...snapshot, elapsed: 42 }, true));
assert.equal(saves.read().elapsed, 42);
global.localStorage = { getItem() { throw new Error('storage denied'); } };
assert.equal(saves.read(), null);
assert.equal(saves.write(snapshot), false);
console.log('Campaign progression, economy and save recovery passed');
