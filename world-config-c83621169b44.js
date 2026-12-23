'use strict';
// Campus coordinates are metres east, north and above the model datum.
window.WorldConfig = {
  lightTimes: ['晨光','07:30','08:00','12:00','17:30','20:00'],
  // The saved points are indices into this panel, independent of screen size.
  whiteboard: { width: 800, height: 450, strokes: 512, points: 16384,
    colors: ['172b38','114b9b','a31c32','006247'], widths: [2.4,4.3,8], eraser: 32 },
  player: {
    max: 100, money: 50, sprint: 13, jump: 12, melee: 15, regen: 17,
    energyDrain: .045, lowEnergy: 20, bullet: 25, meleeDamage: 35,
    respawn: 3, autosave: 30, deathLoss: .1
  },
  maxDrops: 40,
  // Emergency umbrellas circulate independently of the lost-property quest.
  rainShare: { capacity:12, initial:{dining1:10,east:8,main:9,market:7} },
  boardNotes: { limit: 35, colors: ['ffdf76','92dfcc','ffa997','9fdaef','d9bef3'] },
  // Original short field guides carried and read in the campus game.
  library: {
    lake:{title:'闵行的水与桥',color:'20586a',number:'01',description:'沿水岸观察桥、拱和倒影。'},
    tree:{title:'校园树木手记',color:'39614a',number:'02',description:'循着树影认识校园里的叶片。'},
    light:{title:'光影与建筑',color:'a25331',number:'03',description:'把建筑的一天记录在速写本上。'},
    gate:{title:'过思源门',color:'1c5361',number:'04',description:'沿着白色拱梁，看桥和校门怎样合成一体。',wall:true},
    rainwalk:{title:'闵行听雨',color:'973931',number:'05',description:'从屋檐到湖面，找三场小雨。',wall:true},
    grain:{title:'一块木板的年轮',color:'7a4828',number:'06',description:'在中庭栈道上读木纹。',wall:true},
    nightframe:{title:'暮色取景',color:'273c66',number:'07',description:'等一盏窗灯和天光一样亮。',wall:true},
    stacks:{title:'书墙漫游',color:'285e50',number:'08',description:'顺着红栏找一条回到书展的路。',wall:true},
    beats:{title:'听见下课铃',color:'87414e',number:'09',description:'收集教室里微小的动静。',wall:true},
    brickwork:{title:'红砖的拼法',color:'a4452b',number:'10',description:'把东中院的一小面墙画在纸上。',wall:true},
    riders:{title:'骑到风里',color:'295b79',number:'11',description:'从辐条、车铃和树影看一次骑行。',wall:true},
    skywell:{title:'天井里的天',color:'415c46',number:'12',description:'在主馆中庭框一块天空。',wall:true},
    sketchmap:{title:'手绘去上课的路',color:'62476c',number:'13',description:'用三个转弯画自己的校园地图。',wall:true}
  },
  population: { students: 24, enemies: 10, min: 40, max: 120, recycle: 180 },
  enemies: {
    umbrella: {
      name: '偷伞贼', faction: '偷伞帮', hp: 50, damage: 5, speed: 3.25,
      range: 1.9, detect: 12, cooldown: 1.25, min: 10, max: 50, rep: 2,
      first: [-308.936, -112.891]
    },
    bike: {
      name: '偷车贼', faction: '偷车帮', hp: 80, damage: 10, speed: 4.3,
      range: 2.1, detect: 16, cooldown: 1.15, min: 30, max: 150, rep: 5
    },
    seat: {
      name: '占座哥', refuse: .5, faction: '占座帮', hp: 100, damage: 15, speed: 2.3,
      range: 2.2, detect: 11, cooldown: 1.4, min: 10, max: 30, rep: 10
    },
    elite: {
      name: '精英射手', faction: '夜巡帮', hp: 125, damage: 12, speed: 2.75,
      range: 23, detect: 19, windup: 1.35, cooldown: 2.1, projectileSpeed: 24,
      min: 80, max: 150, rep: 12
    }
  },

  // Face the south hall of 第一餐饮大楼, looking between the two bicycle racks.
  spawn: { x: -287.88, y: -138.824, z: 0, yaw: .536 },
  sites: {
    umbrella: { x: -286.628, y: -136.716, z: 0 },
    bike: { x: -290.186, y: -127.042, z: .016 },
    seat: { x: -420, y: -147, z: 0 }, // 包玉刚图书馆南侧
    patrol: { x: -313, y: -103, z: .075 }
  },
  // Same order as the four hand-placed contacts. The site, quest and
  // identity stay fixed when a save is reopened or a quest refreshes.
  contacts: {
    umbrella: {owner:'失主', color:'#edb532', jacket:'hood',     hair:'bun',     scale:.971},
    bike:     {owner:'车主', color:'#156c69', jacket:'varsity',  hair:'headset', scale:1.014, canopy:2},
    seat:     {owner:'自习室志愿者', color:'#97374a', jacket:'pullover', hair:'glasses', scale:.989, canopy:4},
    patrol:   {owner:'巡逻队长', color:'#2a455e', jacket:'hood', hair:'cap', scale:1.034, canopy:0}
  },
  questRefresh: 18,
  quests: {
    umbrella: {
      name: '我的伞呢？', goal: 1, money: 0, rep: 2,
      description: '找到偷伞贼，拾取雨伞并归还失主。'
    },
    bike: {
      name: '两轮保卫战', goal: 1, money: 0, rep: 5,
      description: '追上偷车贼，取回自行车并归还车主。'
    },
    seat: {
      name: '书包也要自习？', goal: 3, money: 30, rep: 10,
      description: '清理三个占座点。先请对方让座，遇到挑衅再还击。'
    },
    patrol: {
      name: '校园义警', goal: 10, money: 150, rep: 10,
      description: '累计击败十名帮派成员，再回来报告。'
    }
  },

  // Descending reputation thresholds, followed by the fraction of list price.
  discounts: [[100, .8], [50, .9], [20, .95], [0, 1]],
  shops: {
    market: {
      name: '教育超市', location: '交大二店', x: -171.6, y: -240.8, z: .075,
      capacity: 6, items: ['water', 'bread', 'redbull', 'rice', 'milk', 'tea',
        'blacktea', 'oats', 'matcha', 'chestnut', 'nuts', 'yogurt', 'coffee', 'peach', 'latte', 'berry', 'cracker', 'nori']
    },
    canteen: {
      name: '食堂', location: '第一餐饮大楼', x: -283.481, y: -121.139, z: .138,
      items: ['meal', 'feast'], surprise: .05
    },
    dining2: {
      name:'第二餐饮大楼',location:'南门 · 小吃、自选菜和绿园露台',counterOnly:true,
      x:136.73,y:-29.87,z:.364,items:['bunPork','bunGreen','eggGreens','chickenGreens','chickenEgg','lotusDumplings','kimchiRice']
    },
    dining3: {
      name:'第三餐饮大楼',location:'文俊路 · 米线、甜品、民族风味和外婆桥',counterOnly:true,
      x:-128.558,y:408.081,z:.429,items:['beefRiceNoodles','tripeRiceNoodles','hawthorn','orchard','pilaf','handPulled','beefBroth','sizzleRice']
    },
    lotus: {
      name:'捭阖塘咖啡店',location:'文俊路 · 咖啡与临水平台',counterOnly:true,
      x:-113.255,y:383.487,z:.443,items:['cocoIce','cocoHot']
    },
    coffee: {
      name: '一餐西侧咖啡店', location: '思源西路 · 黄色吧台', counterOnly: true,
      x: -316.218, y: -101.262, z: .119, items: ['flatwhite', 'cocoa', 'matcharoll', 'forestcake']
    },
    burger: {
      name: '麦肯', location: '思源西路 · 一餐西侧', x: -315.1, y: -69.2, z: .085,
      items: ['burger', 'combo'], wait: 2
    }
  },
  items: {
    cocoIce: {name:'冰生椰拿铁',description:'椰乳和浓缩咖啡中放了几块清冰。可以坐在窗边慢慢喝。',price:12,hp:3,energy:39},
    cocoHot: {name:'热生椰拿铁',description:'热椰乳上浮着细密奶泡。适合下雨时在捭阖塘边歇歇脚。',price:12,hp:3,energy:39},
    beefRiceNoodles: {name:'鲜烫吊龙米线',description:'三餐一楼。清汤烫米线和薄切牛肉，配时蔬、玉米和半颗蛋。',price:15,hp:10,energy:71,noodleBar:true},
    tripeRiceNoodles: {name:'鲜烫毛肚米线',description:'米线上铺鲜烫毛肚和豆芽，配一勺红汤。可到配菜台加料。',price:14,hp:9,energy:66,noodleBar:true},
    hawthorn: {name:'山楂糖葫芦',description:'三餐甜品柜的红山楂，外面裹了一层薄脆的糖衣。',price:5,hp:1,energy:22},
    orchard: {name:'水果糖葫芦',description:'青提、草莓与柑橘穿成一串，糖壳透亮。',price:7,hp:2,energy:28},
    pilaf: {name:'羊肉抓饭',description:'三餐二楼民族风味餐厅。长粒米拌羊肉、胡萝卜、洋葱和葡萄干。',price:14,hp:9,energy:72},
    handPulled: {name:'清汤牛肉拉面',description:'三餐二楼民族风味餐厅。现拉的细面，薄切牛肉和萝卜片。',price:12,hp:7,energy:61},
    beefBroth: {name:'红烧牛肉汤面',description:'三餐二楼外婆桥。红汤配牛肉块，加青蒜和葱花。',price:16,hp:12,energy:73},
    sizzleRice: {name:'肥牛铁板饭',description:'三餐二楼外婆桥。热铁板盛牛肉卷、玉米和米饭。',price:16,hp:11,energy:79},
    bunPork: {name:'鲜肉生煎',description:'二餐一楼小吃广场。四只焦底生煎，配一碗热汤。',price:7,hp:3,energy:36},
    bunGreen: {name:'荠菜生煎',description:'撒了黑芝麻的荠菜生煎，底部刚好煎脆。',price:6,hp:2,energy:34},
    eggGreens: {name:'番茄炒蛋配青菜',description:'二餐自选。青菜、番茄炒蛋、白饭和汤。',price:7,hp:4,energy:49},
    chickenGreens: {name:'土豆鸡块配青菜',description:'二餐自选。青菜、土豆鸡块、白饭和汤。',price:9,hp:6,energy:62},
    chickenEgg: {name:'土豆鸡块配炒蛋',description:'二餐自选。土豆鸡块、番茄炒蛋、白饭和汤。',price:10,hp:8,energy:67},
    lotusDumplings: {name:'绿园莲藕水饺',description:'脆藕丁肉馅饺子，配香醋和一碗紫菜汤。',price:12,hp:7,energy:61},
    kimchiRice: {name:'泡菜五花肉炒饭',description:'绿园餐厅的泡菜炒饭，上面卧着一颗煎蛋。',price:14,hp:10,energy:73},
    matcharoll: { name: '抹茶卷', description: '薄茶海绵裹着红豆奶油，配杯馥芮白正好。', price: 9, hp: 3, energy: 26, pastry: true },
    forestcake: { name: '黑森林蛋糕', description: '可可蛋糕、果酱、鲜奶油，顶上留一颗樱桃。', price: 13, hp: 8, energy: 34, pastry: true },
    flatwhite: { name: '馥芮白', description: '一餐西侧现做的双份浓缩，薄薄一层奶泡。', price: 12, hp: 0, energy: 42 },
    cocoa: { name: '热巧克力', description: '撒上可可粉，捧着杯子等下一节课。', price: 15, hp: 6, energy: 48 },
    water: { name: '矿泉水', description: '跑完一圈，先喝口水。', price: 2, hp: 0, energy: 10 },
    bread: { name: '面包', description: '早八路上也能吃的早餐。', price: 5, hp: 5, energy: 20 },
    redbull: { name: '红牛', description: '给夜读留点力气。', price: 6, hp: 0, energy: 35 },
    rice: { name: '饭团', description: '海苔包着满满的米饭。', price: 12, hp: 10, energy: 40 },
    milk: { name: '鲜奶', description: '冰柜里取出的早餐奶。', price: 4, hp: 3, energy: 16 },
    tea: { name: '乌龙茶', description: '冷泡无糖茶，清爽回甘。', price: 3, hp: 0, energy: 14 },
    blacktea: { name: '红茶', description: '一瓶清爽的冰红茶。', price: 3, hp: 0, energy: 13, pack: 0 },
    oats: { name: '燕麦片', description: '早课前垫垫肚子的烘焙麦片。', price: 7, hp: 4, energy: 29, pack: 1 },
    matcha: { name: '抹茶饼干', description: '薄薄一片，带着淡淡的茶香。', price: 6, hp: 3, energy: 22, pack: 2 },
    chestnut: { name: '栗子酥', description: '酥皮里裹着一整层栗蓉。', price: 5, hp: 3, energy: 19, pack: 4 },
    nuts: { name: '每日坚果', description: '腰果、巴旦木和核桃仁。', price: 8, hp: 6, energy: 30, pack: 5 },
    yogurt: { name: '酸奶', description: '原味酸奶，酸甜适中。', price: 5, hp: 4, energy: 18, pack: 6 },
    coffee: { name: '咖啡', description: '深焙黑咖啡，适合长时间自习。', price: 7, hp: 0, energy: 38, pack: 7 },
    peach: { name: '白桃茶', description: '白桃果香和红茶的回甘。', price: 4, hp: 0, energy: 19, pack: 8 },
    latte: { name: '拿铁', description: '加了鲜奶的罐装咖啡。', price: 8, hp: 2, energy: 36, pack: 9 },
    berry: { name: '蓝莓酸奶', description: '蓝莓果粒拌进酸奶里。', price: 6, hp: 5, energy: 21, pack: 10 },
    cracker: { name: '米饼', description: '带一点海盐味的脆米饼。', price: 4, hp: 1, energy: 18, pack: 11 },
    nori: { name: '海苔脆', description: '两片海苔中间夹着芝麻。', price: 5, hp: 2, energy: 21, pack: 12 },
    meal: { name: '普通套餐', description: '一荤两素，米饭管够。', price: 8, hp: 0, energy: 60 },
    feast: { name: '豪华套餐', description: '双荤加蛋，再来碗热汤。', price: 15, hp: 15, energy: 80 },
    burger: { name: '汉堡', description: '现烤面包夹脆鸡排。', price: 20, hp: 15, energy: 50, mood: 0 },
    combo: { name: '套餐', description: '汉堡配薯条和冰饮。', price: 30, hp: 30, energy: 80, mood: 0 },
    fold: { kind: 'umbrella', name: '折叠雨伞', value: 12, description: '伞柄上贴着失主的学院贴纸。' },
    clear: { kind: 'umbrella', name: '透明长柄伞', value: 25, description: '伞面画着一圈盛开的樱花。' },
    storm: { kind: 'umbrella', name: '防风双层伞', value: 48, description: '伞骨结实，伞套上绣着姓名。' },
    city: { kind: 'bike', name: '通勤自行车', value: 35, description: '车篮里还放着半本高数笔记。' },
    touring: { kind: 'bike', name: '变速旅行车', value: 80, description: '车架上贴满骑行路线的纪念贴。' },
    carbon: { kind: 'bike', name: '碳纤维公路车', value: 145, description: '轻量车架，车主的比赛号码牌还在。' }
  }
};
