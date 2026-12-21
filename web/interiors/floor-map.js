'use strict';
(() => {
  const api=window.SJTUInteriors;
  // Labels describe features of the playable rooms. All geometry below is read
  // from the actual running scene, including movable chairs and swinging doors.
  const plans={
    east:['东中院',[
      ['主入口',11.8,-4,'从玻璃门出去，回到东中院门前。',11.8,-5.5],
      ['自习信息屏',8.89,-8.59,'对准 1-201、1-202 或 2-201，按 C 标记该教室的空座。',8.89,-7.4],
      ['休息区',9,-16.7,'蓝沙发旁可向同学询问连座。饮水机在过道对面。',10.4,-16.39],
      ['饮水机',14.76,-15.29,'走到饮水机前接水。',13.47,-15.44],
      ['寄存柜',8.8,-24.01,'打开小柜，存取随身物品。',10.06,-24.01],
      ['楼梯',11.8,-30,'上楼后右转到 1-201 和 1-202，左转沿玻璃连廊到 2-201。']
    ],[
      ['楼梯',11.8,-35.2,'下楼直行，穿过休息区可到主入口。'],
      ['1-201 前门',6.07,-47.18,'前门靠近讲台和教学屏。',6.07,-48.67],
      ['1-201 后门',-2.85,-47.18,'从后门进入可到教室后排。',-2.85,-48.67],
      ['教学控制台',6.11,-41.89,'对准绿键按 E 开关四屏，有板书时按 C 切换来源。',5.61,-41.19],
      ['1-201 书写板',-3.735,-42.48,'在后排过道对准玻璃按 E 写画。到讲台绿键前按 C 放映。',-3.006,-43.929],
      ['窗帘',3.8,-38.14,'拉开或合上窗帘，改变采光。',5.28,-39.139],
      ['1-202 前门',-6.01,-47.18,'多媒体教室，前门靠近投影讲台。',-6.01,-48.67],
      ['1-202 后门',-15.06,-47.18,'从靠近走廊尽头的门进入后排。',-15.06,-48.67],
      ['投影讲台',-6.027,-41.89,'按 E 开关投影。关闭时按 C 放映写好的板书。',-6.63,-41.193],
      ['1-202 书写板',-15.875,-42.48,'到后墙中央按 E 写画。关闭投影时到讲台按 C 放映。',-15.107,-42.48],
      ['二楼饮水机',14.55,-47.527,'在楼梯和走廊拐角旁取杯接水。',13.6,-47.527],
      ['二层连廊',14.48,-28.08,'上楼后从左手边折回，沿玻璃连廊去二区。'],
      ['中庭观景窗',16.547,-4.833,'面对窗外按 C 靠窗取景，按 E 拍照。照片可以挂到影像墙。',16.976,-5.397],
      ['影像墙',5.497,-8.907,'按 E 打开相册，选一张自己的校园照片展出。',7.441,-8.907],
      ['2-201 前门',23.655,-7.11,'二楼观景窗右转到底，双人桌的多媒体教室。',23.619,-5.786],
      ['影展讲台',23.392,-10.563,'按 E 开关投影，按 C 切换影像墙照片和白板。',22.54,-9.612],
      ['玻璃书写板',15.87,-10.571,'靠近教室后墙按 E 写画，完成后可去讲台放映。',16.421,-10.571],
      ['西廊休读区',-8.36,14.152,'穿过影像墙右侧的门洞，顺着窗边绕到西侧。这里能看见中庭和西门过厅。',-8.51,13.155],
      ['西廊推拉窗',-6.046,12.662,'面对窗把手按 E，推开玻璃听一听中庭。再按 E 关闭。',-7.566,12.66]
    ]],
    main:['主图书馆',[
      ['大厅入口',32,1.52,'沿大厅外侧的玻璃门回到广场。',32,3.01],
      ['楼梯',21.52,7.4,'上楼直行去阅览室，右侧是中庭花园。'],
      ['展览',31.88,11.42,'靠近展板阅读展览内容。',31.88,9.9],
      ['书架',36,10.97,'在书架上挑选一本书。',35.731,9.816],
      ['座位屏',39.98,10.4,'查看楼上阅览区的座位情况。',39.98,9.08],
      ['大书墙',10.76,9.986,'瞄准转角的封面，按 E 取书或放回，C 读简介。',11.645,9.151],
      ['弧形沙发',15.825,17.876,'E 坐下休息，C 翻阅随身的书或选刊。',15.942,16.646],
      ['留言板',4.92,2.662,'按 E 看便签，C 写一张自己的。沿书墙转角往南窗走。',6.282,2.662],
      ['借还书',42.3,10.4,'在自助设备上办理借书或还书。',41.97,9.08]
    ],[
      ['楼梯',21.52,14.1,'下楼回到一楼大厅。'],
      ['中庭花园',33,11.56,'穿过庭院，前往阅览区。',25.8,14.12],
      ['阅览室',25.8,16.78,'推门进出中庭，绿色标记为空座。',25.8,18.52],
      ['多媒体席',26.11,32.52,'到靠墙的多媒体席查阅资料。',26.11,31.027],
      ['二层书廊',8.391,9.352,'楼梯上来向左，过小桥，沿红色栏杆转弯。',8.391,8.296],
      ['庭畔书廊',45.526,11.71,'沿中庭东侧玻璃走，坐下按 C 阅读。',43.55,11.721],
      ['窗边休息区',34.65,32.11,'在沙发上坐下阅读。',34.65,31.12]
    ]],
    dining1:['第一餐饮大楼',[
      ['左侧门',-5.25,.02,'从左侧玻璃门回到室外。',-5.25,1.325],
      ['洗手池',-11.21,3.756,'靠近水池洗手。',-10.2,3.756],
      ['03 窗口',-5.68,21.19,'端起 04 窗口的餐盘后，在这里换配。',-5.68,19.91],
      ['04 窗口',0,20.52,'从队尾排队，轮到你时前往窗口。',0,13.32],
      ['05 窗口',5.68,21.19,'端起 04 窗口的餐盘后，在这里换配。',5.68,19.91],
      ['餐盘回收',9.36,3.455,'用餐结束后，在这里交还餐盘。',9.365,4.387],
      ['右侧门',5.25,.02,'从右侧玻璃门回到室外。',5.25,1.325],
      ['楼梯',-14.16,17.318,'从 03 窗口西侧拐进楼梯间，端餐上楼。']
    ],[
      ['楼梯',-14.16,7.795,'下楼右转，回到一层取餐区。'],
      ['西侧回廊',-10.348,4.381,'沿西侧回廊前往二层用餐区。'],
      ['二层餐座',.058,18.784,'在一楼点餐后，可以把餐盘带上楼。'],
      ['观景栏杆',0,14.536,'隔着玻璃看南厅和窗外的校园。'],
      ['东侧窗前',10.476,1.117,'面向南广场的通高玻璃窗。'],
      ['自选餐台',-7.312,23.74,'从左到右取红托盘、选主菜和配汤，再到黑色餐台结算。',-7.312,23.052],
      ['智盘结算',4.984,23.74,'放下餐盘识别菜品，再确认取餐。',4.984,23.052],
      ['楼上还盘',9.182,23.74,'用餐后将餐盘送到自选餐台右侧。',9.182,23.052]
    ]],
    dining2:['第二餐饮大楼',[
      ['南门西侧',-11.32,-.151,'从门口下三级台阶到广场。',-11.32,1.539],
      ['南门东侧',11.32,-.151,'从门口下三级台阶到广场。',11.32,1.539],
      ['上行扶梯',-4.482,1.583,'站上靠窗一侧的扶梯，松开方向键到二楼。',-5.632,1.572],
      ['楼梯',-4.332,3.396,'沿里侧步梯上二楼。',-5.46,3.426],
      ['生煎铺',-10.938,11.642,'到队尾按 E 排队，轮到你再走到窗口取餐。',-10.938,10.284],
      ['楼层导览',-14.741,3.69,'对准屏幕按 C 选楼层，按 E 标记窗口或空位。',-13.052,3.69],
      ['东侧导览',14.741,3.69,'查看排队人数、空座和标记路线。',13.052,3.69],
      ['东侧餐桌',11.23,9.618,'小吃广场的红椅席位，找空位按 E 坐下。',11.224,9.618],
      ['归还餐盘',0,7.114,'吃完把餐盘放到传送带上。',0,6.013]
    ],[
      ['楼梯',4.332,3.396,'沿步梯下一楼，去南门。',5.42,3.396],
      ['去三楼',13.352,5.52,'过中间平台继续走，左转到三楼绿园。',13.352,4.631],
      ['青菜',-13.073,9.182,'自选区任取两碗，再到尽头收银台结账。',-12.181,9.182],
      ['番茄炒蛋',-13.073,11.117,'按 E 拿取或放回，按 C 全部放回。',-12.181,11.117],
      ['土豆鸡块',-13.073,13.054,'另选一种菜，再去收银台付款。',-12.181,13.054],
      ['楼层导览',-4.86,7.323,'按 C 选去处，按 E 标记。端盘时可选空座。',-4.86,5.846],
      ['东侧导览',4.86,7.323,'查看其他楼层的营业内容和空位。',4.86,5.846],
      ['自选收银台',-13.111,15.554,'核对两碗菜、米饭和汤的总价，按 E 结账。',-12.166,15.55],
      ['归还餐盘',0,7.114,'吃完把餐盘放到传送带上。',0,6.013]
    ],[
      ['楼梯',13.352,13.1,'走下楼梯到二楼大众餐厅。',13.352,14.092],
      ['露台门',0,7.639,'推门出去，到木平台晒太阳。',0,6.291],
      ['西侧遮阳伞',-4.312,11.83,'对准伞柄按 E 收起或撑开。',-3.134,11.812],
      ['东侧遮阳伞',4.312,11.83,'对准伞柄按 E 收起或撑开。',3.134,11.812],
      ['楼层导览',13.298,17.59,'按 C 选露台或餐厅，按 E 标记。',13.298,15.931],
      ['绿园窗口',-10.938,14.774,'按 C 换菜，按 E 点餐。做好后在原处按 E 端起。',-10.938,13.844],
      ['归还餐盘',0,-.214,'三楼餐具回收台在露台门的正对面。',0,1.267]
    ]],
    dining4:['第四餐饮大楼',[
      ['美食广场',-5.94,-.315,'从西门走上南洋西路。',-5.94,1.121],
      ['扶梯旁门',7.477,2.639,'出门靠左，绕过扶梯回南洋西路。',7.477,4.096],
      ['楼梯',13.59,9.238,'走到平台后右转，折返上二楼。',13.59,10.234]
    ],[
      ['楼梯',15.906,9.238,'到平台后向左，折返下一楼。',15.906,10.234],
      ['上行扶梯',-1.659,1.116,'扶梯仅上行。下楼请走南侧步梯。',-2.678,1.116],
      ['西侧连窗',-5.84,.054,'窗外是南洋西路和李政道图书馆。',-5.84,1.79]
    ]],
    lotus:['捭阖塘咖啡店',[
      ['文俊路入口',6.746,.133,'沿红色踏面回到文俊路。',6.746,1.678],
      ['临水门',.137,7.173,'出门沿石阶向下，经过蓝伞走到九曲桥。',1.673,7.173],
      ['店内台阶',6.746,3.287,'通往靠窗高台和湖边出口。',6.746,4.791],
      ['咖啡点单',3.386,9.68,'按 C 选择冰饮或热饮，按 E 开始制作。',3.386,8.487],
      ['取杯',1.483,9.72,'完成后按 E 取杯。GTA 模式在取杯时付款。',1.788,8.633]
    ]],
    dining3:['第三餐饮大楼',[
      ['学生餐厅入口',-3.625,5.249,'走出玻璃门，沿台阶到文俊路。',-3.625,6.756],
      ['北侧入口',5.544,5.249,'出门后靠左走，绕开扶梯和檐柱。',5.544,6.596],
      ['楼梯',9.441,7.093,'上至转角平台，再沿另一边上二楼。',9.441,8.034],
      ['用餐导览',-.463,11.331,'立屏显示空座与排队人数，可选窗口并跟随路线取餐。',-.463,9.859],
      ['鲜烫米线',-5.57,13.992,'走进蓝色围带，按 C 换菜，按 E 排队。请跟随队伍到取餐口。',-5.57,10.837],
      ['米线配菜',-2.61,14.383,'取米线后可加两种配菜。',-2.61,13.44],
      ['冰糖葫芦',3.555,14.408,'按 C 选果串，按 E 点单。等玻璃门合上，再按 E 取餐。',3.555,13.44],
      ['归还餐盘',10.421,14.454,'吃完后把空盘放上回收带。',10.421,13.451],
      ['靠窗餐桌',-12.66,2.672,'对准可用座位按 E 入座，按 C 选择同桌其他空位。',-14.717,2.634]
    ],[
      ['楼梯',11.689,7.096,'沿步梯回一楼。',11.684,8.085],
      ['扶梯上口',-3.984,2.48,'上行扶梯。下行请走北侧的步梯。',-4.502,2.479],
      ['文俊路窗台',4.634,.625,'窗台有四个单人位，坐下能看到文俊路。',4.591,2.711],
      ['用餐导览',-.463,11.331,'空盘可以在当层归还，端餐时可在立屏选择用餐区。',-.463,9.859],
      ['民族风味餐厅',-5.57,14.409,'可选手抓饭和清汤牛肉拉面。按 C 换菜，按 E 点餐和取餐。',-5.57,13.44],
      ['外婆桥',3.555,14.409,'可选红烧牛肉面和铁板饭。按 C 换菜，按 E 点餐和取餐。',3.555,13.44],
      ['归还餐盘',10.421,14.454,'窗台用完餐，可以在二楼回收餐具。',10.421,13.451],
      ['凸窗餐桌',-12.66,2.672,'凸窗下的四人桌。',-14.717,2.634]
    ]],
    coffee:['一餐西侧咖啡店',[
      ['玻璃门',0,-.164,'沿门垫走出店门，回到思源西路。',0,1.396],
      ['黄色吧台',-.102,4.033,'按 C 换饮品，按 E 点单。做好后再按 E 取杯。',-.104,3.074],
      ['甜点柜',2.944,4.176,'按 C 换甜点，按 E 取一份。带到空位坐下享用。',2.948,3.017],
      ['窗边长桌',-7.45,.367,'选一把空椅坐下，按 C 喝掉饮品。',-7.484,2.19],
      ['靠墙小桌',-9.591,7.496,'长桌满座时可到这里看看。',-8.492,7.496],
      ['店内书架',-10.896,6.528,'取一本店内短册，坐下按 C 阅读。也可以续读主馆借来的书。',-9.894,6.108]
    ]],
    market:['交大二店',[
      ['出入口',0,-.145,'结账后带好随身物品。',0,1.473],
      ['购物篮',-2.311,1.31,'进门取篮，再到货架选购商品。',-1.33,2.41],
      ['面包架',-3.847,3.74,'从货架选购面包。',-3.847,2.654],
      ['文具架',-8.2,3.7,'翻看交大信纸和实验记录纸。',-8.2,2.844],
      ['饭团架',3.847,3.74,'从货架选购饭团。',3.847,2.71],
      ['零食架',-3.32,5.94,'面向左侧货架，按 C 查看商品，E 拿取。',-2.375,5.94],
      ['饮料架',3.32,5.92,'在主通道右边挑选茶、咖啡或酸奶。',2.375,5.92],
      ['冷柜',0,9.44,'打开冷柜，从黄色取货区拿饮料。',-0.867,8.255],
      ['收银台',4.5,1.41,'到有空位的收银台结账并领取小票。',2.984,2.85]
    ]]
  };
  const {cos,sin,min,max,abs,PI,hypot}=Math;
  const free=seat=>!seat.owner&&!seat.rolling;
  // A point on the fixture and a point from which it can be used may be
  // different. In particular the dining queue starts several metres back.
  api.floorPlaces=plans;
  api.floorTarget=(s,mark=s.guidePin)=>{
    if(!mark)return;
    if(mark.product)return mark.destination;
    if(mark.seat!=null)return s.seats.find(t=>t.id===mark.seat);
    const [,u,v,,x=u,y=v]=plans[s.site.id][mark.f][mark.i];
    const z=s.floors.find(t=>t.inside&&typeof t.z==='number'&&s.site.level(t.z)===mark.f).z;
    const lift=s.ground(x,y,z+1.84);
    return {x,y,z:lift?.inside&&s.site.level(lift.z)===mark.f?lift.z:z};
  };
  function title(s){
    const a=s.guidePin;
    if(a.product)return WorldConfig.items[a.product].name+' · '+(a.row?'第 '+a.row+' 层':a.place);
    const label=a.beside?a.seat+'、'+a.beside.slice(-2)+' 座':a.seat!=null?a.seat+' 座':plans[s.site.id][a.f][a.i][0];
    return a.f+'F · '+(a.book?'书墙《'+WorldConfig.library[a.book].title+'》':label);
  }
  function walkingLine(s,p,task){
    const mark=s.guidePin;
    let destination;
    if(mark)destination=mark.destination??=api.floorTarget(s);
    else if(task?.seat)destination=s.seats.find(t=>t.id===task.seat);
    else if(task?.leaving&&!task.aisle){
      // The location can choose a different exit on each approach. A
      // single-lobby building always uses its first floor-plan destination.
      destination=task.exitStop??(s.lobbyStop??=api.floorTarget(s,{f:1,i:0}));
    }
    return api.floorPath(s,p,destination);
  }
  // Map pins are temporary. Keep the saved quest and the campus destination
  // intact, so cancelling the pin or taking its seat resumes the same quest.
  api.floorPrompt=(s,task)=>{
    if(!s?.inside)return task;
    const p=s.viewer,mark=s.guidePin;
    const path=walkingLine(s,p,task);
    if(!path&&!mark)return task;
    const dist=q=>hypot(q.x-p.x,q.y-p.y);
    const close=path&&dist(path.end)<.4&&abs(path.end.z-p.z)<.31;
    if(close&&!mark)return task;
    const next=path?.steps.find(q=>dist(q)>.143)||path?.end;
    let action=task?.action;
    if(mark)action=close?'已到达 · 点此取消':'沿线走 · 点此取消';
    else if(task.seat)action='去 '+task.seat+' 座';
    else action='沿过道去出口';
    if(close&&mark?.product)action=api.marketGuide.hint(s,mark);
    else if(s.seated)action='起身后继续';
    else if(next&&abs(next.z-p.z)>.48)action=s.lotus?(next.z>p.z?'上台阶到临水区':'下台阶到街面'):(next.z>p.z?'沿楼梯上楼':'沿楼梯下楼');
    else if(!close&&next){
      const door=s.doors.find(t=>!t.target&&abs(t.z-p.z)<.5&&dist(t)<1.95&&(t.y-next.y)*(t.y-p.y)<=0);
      if(door)action='开门 · '+door.name;
    }
    let remaining=0,a=s.seated?s.standAt:p;
    for(const b of path?.steps||[]){
      remaining+=hypot(a.x-b.x,a.y-b.y,a.z-b.z);a=b;
    }
    const target=next&&s.site.world(next.x,next.y,next.z);
    return {title:mark?title(s):task.title,action,target,next:close?null:target,remaining,aisle:true,marked:!!mark};
  };
  const vacant='#19846b',occupied='#854156',bag='#cf7419',route='#ffbd39',pin='#fa6646';
  function facts(s,f){
    const {level}=s.site;
    const seats=s.seats.filter(t=>level(t.z)===f);
    if(s.lotus)return '临窗 '+seats.filter(t=>t.window&&free(t)).length+' / '+s.lotus.ledge.length+' · 空座 '+seats.filter(free).length+' / '+seats.length;
    if(!seats.length&&s.second)return ['','小吃广场','大众餐厅','绿园餐厅'][f];
    if(!seats.length)return s.market?'篮中 '+s.market.count()+' / '+s.market.capacity+' 件':'借还与展览 · 阅览区在二楼';
    const count=arr=>arr.filter(free).length+' / '+arr.length;
    if(s.site.id==='main'){
      if(f===1)return '圆桌空座 '+count(seats.filter(t=>t.room==='wall'))+' · 沙发 '+count(seats.filter(t=>t.room==='sofa'));
      const desks=seats.filter(t=>t.room==='north'||t.room==='south');
      return '长桌空座 '+count(desks)+' · 其他 '+count(seats.filter(t=>!desks.includes(t)));
    }
    return '空座 '+count(seats);
  }
  function render(canvas,r,s,f,player,task,mini){
    const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return [];
    if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
      canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
    }
    const {level}=s.site;
    const floors=s.floors.filter(t=>t.inside&&(t.stair?f>=t.stair.low&&f<=t.stair.high:level(t.z)===f));
    const z=floors.find(t=>typeof t.z==='number').z;
    const l=min(...floors.map(t=>t.x)),b=min(...floors.map(t=>t.y));
    const u=max(...floors.map(t=>t.X)),v=max(...floors.map(t=>t.Y));
    const small=w<450||h<390;
    const margin=small?19:32,banner=small?43:62;
    const scale=mini?min(w,h)/(w<160?15:19):min((w-margin*2)/(u-l),(h-banner*2)/(v-b));
    const cx=mini?player.x:(l+u)/2,cy=mini?player.y:(b+v)/2;
    const X=x=>w/2+(x-cx)*scale,Y=y=>h/2-(y-cy)*scale;
    const dot=(x,y,radius,color,edge,width=1)=>{
      c.beginPath();c.arc(x,y,radius,0,PI*2);c.fillStyle=color;c.fill();
      if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
    };
    const text=(str,x,y,size,color,align='center')=>{
      c.font='650 '+size+'px system-ui,"PingFang SC",sans-serif';c.fillStyle=color;
      c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
    };
    const box=t=>{
      if(!t.outline){c.rect(X(t.x),Y(t.Y),max(1,(t.X-t.x)*scale),max(1,(t.Y-t.y)*scale));return}
      const p=t.outline;
      c.moveTo(X(p[0][0]),Y(p[0][1]));
      for(let i=1;i<p.length;i++)c.lineTo(X(p[i][0]),Y(p[i][1]));
      c.closePath();
    };
    const plan=plans[s.site.id],places=plan[f],hit=[];
    c.save();c.setTransform(r,0,0,r,0,0);
    c.fillStyle='#142e37';c.fillRect(0,0,w,h);
    if(!mini){
      const step=max(18,scale*2);
      c.beginPath();
      for(let x=w/2%step;x<w;x+=step){c.moveTo(x,0);c.lineTo(x,h)}
      for(let y=h/2%step;y<h;y+=step){c.moveTo(0,y);c.lineTo(w,y)}
      c.strokeStyle='#95c6c515';c.lineWidth=1;c.stroke();
    }
    c.save();c.beginPath();floors.forEach(box);c.fillStyle='#f1ebd8';c.fill();c.clip();
    for(const t of floors)if(typeof t.z==='function'){
      c.beginPath();box(t);c.fillStyle='#93b6b6';c.fill();
      c.beginPath();
      for(let i=1;i<21;i++){
        if(t.stair.axis==='x'){
          const x=X(t.x+(t.X-t.x)*i/21);
          c.moveTo(x,Y(t.y));c.lineTo(x,Y(t.Y));
        }else{
          const y=Y(t.y+(t.Y-t.y)*i/21);
          c.moveTo(X(t.x),y);c.lineTo(X(t.X),y);
        }
      }
      c.lineWidth=1;c.strokeStyle='#e3f4ef';c.stroke();
    }
    for(const a of s.walls){
      if(z>=a.top-.04||z+1.62<=a.z||a.enabled&&!a.enabled())continue;
      c.beginPath();box(a);c.fillStyle=a.top-z>=1.73?'#597276':'#ba9c77';c.fill();
    }
    for(const p of s.people)if(!p.seat&&level(p.z)===f){
      dot(X(p.x),Y(p.y),max(1.45,min(scale*.15,5)),'#4b6275','#f7f9ee');
    }
    c.restore();
    for(const door of s.doors)if(level(door.z)===f){
      c.beginPath();
      for(const a of door.leaves){
        c.moveTo(X(a.x),Y(a.y));c.lineTo(X(a.x+a.length*cos(a.pose[3])),Y(a.y+a.length*sin(a.pose[3])));
      }
      c.strokeStyle='#3096aa';c.lineWidth=max(2,scale*.133);c.stroke();
    }
    for(const seat of s.seats)if(level(seat.z)===f){
      const color=free(seat)?vacant:seat.owner==='bag'?bag:occupied;
      dot(X(seat.x),Y(seat.y),max(1.45,min(scale*.21,6.5)),color,mini?null:'#fffdf7');
    }
    const present=level(player.z)===f,px=X(player.x),py=Y(player.y);
    const chosen=s.guidePin;
    const path=walkingLine(s,player,task);
    let drawn=false;
    if(path||task?.tail?.length){
      c.save();c.beginPath();floors.forEach(box);c.clip();c.beginPath();
      let prev=s.seated?s.standAt:player;
      for(const point of path?path.steps:task.tail){
        if(!path&&point.site!==s.site.id)break;
        const next=path?point:s.site.local(point.x,point.y,point.z);
        if(level(next.z)===f||level(prev.z)===f){
          c.moveTo(X(prev.x),Y(prev.y));c.lineTo(X(next.x),Y(next.y));drawn=true;
        }
        prev=next;
      }
      if(drawn){
        c.strokeStyle='#71481fc9';c.lineWidth=mini?3:6;c.stroke();
        c.strokeStyle=chosen?pin:route;c.lineWidth=mini?1.65:3.4;c.stroke();
        if(path&&level(path.end.z)===f)dot(X(path.end.x),Y(path.end.y),mini?2.3:4.4,chosen?pin:route,'#fff');
      }
      c.restore();
    }
    const target=chosen?.f===f?chosen.i:chosen?places.findIndex(p=>p[0]==='楼梯'):-1;
    const radius=small?10:13,sideSpace=small?38:55;
    for(const [i,place] of places.entries()){
      let [,x,y]=place;
      const active=i===target;
      if(active&&chosen?.product){x=chosen.focus.x;y=chosen.focus.y}
      let dx=X(x),dy=Y(y);
      if(mini){
        if(!active)continue;
        const div=max(1,Math.abs(dx-w/2)/(w/2-10),Math.abs(dy-h/2)/(h/2-10));
        dx=w/2+(dx-w/2)/div;dy=h/2+(dy-h/2)/div;
        dot(dx,dy,7,pin,'#fff',1.3);text(i+1,dx,dy,10,'#fff');
        continue;
      }
      // Displace crowded labels on small screens, keeping a leader to the
      // physical point. Reserve room for the player's heading marker.
      const fits=(a,b)=>a>radius&&b>radius+3&&a<w-radius&&b<h-radius-3&&
        (!present||hypot(a-px,b-py)>radius+13)&&hit.every(t=>hypot(a-t.x,b-t.y)>radius*2+3)&&
        !s.seats.some(t=>level(t.z)===f&&hypot(a-X(t.x),b-Y(t.y))<radius+min(scale*.21,7)+1)&&
        (b>sideSpace||Math.abs(a-w/2)>86)&&(b<h-sideSpace||Math.abs(a-w/2)>134);
      for(let j=0;j<40&&!fits(dx,dy);j++){
        const angle=PI*(j%8)/4,d=radius*(1+Math.floor(j/8));
        dx=X(x)+cos(angle)*d;dy=Y(y)+sin(angle)*d;
      }
      if(dx!==X(x)||dy!==Y(y)){
        c.beginPath();c.moveTo(X(x),Y(y));c.lineTo(dx,dy);c.strokeStyle='#334c56';c.lineWidth=1.5;c.stroke();
      }
      hit.push({x:dx,y:dy,r:radius+6,i});
      if(active)dot(dx,dy,radius+6,'#f5774e8a');
      dot(dx,dy,radius,active?pin:'#153c4c','#fffdf0',1.8);
      text(i+1,dx,dy,small?11:14,'#fff');
    }
    for(const seat of s.seats)if(level(seat.z)===f&&seat.owner!=='player'){
      const x=X(seat.x),y=Y(seat.y);
      if(!mini)hit.push({x,y,r:small?10:12,seat:seat.id});
      if(chosen?.seat!==seat.id){
        if(chosen?.beside===seat.id)dot(x,y,mini?3:5,pin,'#fff',1.2);
        continue;
      }
      const div=mini?max(1,Math.abs(x-w/2)/(w/2-10),Math.abs(y-h/2)/(h/2-10)):1;
      const dx=w/2+(x-w/2)/div,dy=h/2+(y-h/2)/div;
      dot(dx,dy,mini?6:10,'#ffffff26','#fff4e5',5);
      dot(dx,dy,mini?6:10,'#ffffff00',pin,3);
      if(mini&&div>1)dot(dx,dy,3,pin);
    }
    if(present){
      const size=mini?7:10;
      c.save();c.translate(px,py);c.rotate(player.yaw);c.beginPath();
      c.moveTo(0,-size*1.47);c.lineTo(size,size);c.lineTo(0,size*.6);c.lineTo(-size,size);c.closePath();
      c.lineJoin='round';c.strokeStyle='#1b4152';c.lineWidth=4;c.stroke();
      c.fillStyle='#176ee0';c.fill();c.strokeStyle='white';c.lineWidth=2.3;c.stroke();c.restore();
    }
    const side=mini?13:small?21:32;
    c.save();c.translate(w-side,side);
    dot(0,0,mini?10:16,'#0f2736e6','#82a3a8');
    c.rotate(s.site.origin[2]);c.beginPath();
    const tip=mini?9:15;
    c.moveTo(0,-tip);c.lineTo(-4,0);c.lineTo(4,0);c.closePath();
    c.fillStyle='#fb8467';c.fill();c.restore();
    text('N',w-side,side+(mini?2:3),mini?8:11,'#fff');
    if(mini){
      const label=chosen?.seat&&chosen.f===f?f+'F · '+chosen.seat:f+'F';
      const width=label.length>2?min(w-30,17+label.length*7):24;
      c.fillStyle='#112e39e8';c.fillRect(3,3,width,17);text(label,3+width/2,11,11,'#fff');
    }else{
      text(plan[0]+'  /  '+f+'F',w/2,side,small?13:17,'#ecf9f6');
      const entries=present?[['你的位置','#438df0']]:[];
      if(s.seats.some(t=>level(t.z)===f))entries.push(['空座',vacant],['占用',occupied]);
      if(s.seats.some(t=>level(t.z)===f&&t.owner==='bag'))entries.push(['书包',bag]);
      if(drawn)entries.push(chosen?['标记',pin]:['指引',route]);
      const width=min(small?69:86,(w-14)/entries.length);
      for(const [i,[name,color]] of entries.entries()){
        const x=w/2+(i-(entries.length-1)/2)*width,y=h-side;
        dot(x-name.length*(small?5:6),y,small?4:5,color,'#e2f7ed');
        text(name,x+7,y,small?10:12,'#e3efef');
      }
    }
    c.restore();
    return hit;
  }
  api.floorMap=function(state,campus){
    const el=id=>document.getElementById(id),dialog=el('map'),scope=el('mapScope'),canvas=el('floorCanvas');
    const tabs=el('floorTabs'),places=el('floorPlaces'),panel=el('floorPanel'),count=el('floorFacts');
    const scene=()=>state.interiors?.inside&&state.interiors.scene;
    const plan=()=>plans[scene()?.site?.id];
    const current=()=>scene()?.site.level(state.player.z)||1;
    const name=()=>{
      const local=scene();
      if(local?.guidePin)return title(local);
      // Only the compact minimap needs an abbreviated location.
      if(local?.site.id==='coffee'&&innerWidth<681)return '甜魔咖啡';
      return plan()?.[0]+' · '+current()+'F';
    };
    const visible=()=>dialog.classList.contains('floorGuide')&&!!plan();
    const task=()=>state.world?.interactions.objective();
    const pos=()=>{
      const {x,y,z,yaw}=state.player,site=scene().site;
      return {...site.local(x,y,z),yaw:yaw+site.origin[2]};
    };
    const find=el('floorFind');
    let floor=1,hits=[];
    const rooms=api.classroomMap({scene,choose,paint,el});
    const goods=api.marketDirectory({scene,el,selected,paint});
    function seats(){
      const s=scene(),q=pos();
      if(floor!==current()){
        const stair=plan()[floor].find(t=>t[0]==='楼梯');
        if(stair){q.x=stair[1];q.y=stair[2]}
      }
      const dist=t=>hypot(t.x-q.x,t.y-q.y);
      return s.seats.filter(t=>s.site.level(t.z)===floor&&free(t)).sort((a,b)=>dist(a)-dist(b));
    }
    function choose(id){
      rooms.close();
      const s=scene();
      s.guidePin=s.guidePin?.seat===id||s.guidePin?.beside===id?null:{f:floor,seat:id};selected();
    }
    find.onclick=()=>{
      const p=scene().guidePin;
      const id=p?.seat&&p.f===floor?p.seat:seats()[0]?.id;
      if(id!=null)choose(id);
    };
    function paint(){
      if(!visible())return;
      if(!rooms.update(floor)){
        const info=facts(scene(),floor);
        if(info!==count.textContent)count.textContent=info;
      }
      if(goods.update()||rooms.visible())return;
      hits=render(canvas,min(devicePixelRatio,2),scene(),floor,pos(),task(),false);
    }
    function selected(){
      const pin=scene().guidePin;
      for(const [i,button] of Array.from(places.children).entries()){
        button.setAttribute('aria-pressed',pin?.f===floor&&pin.i===i);
      }
      const chair=pin?.seat&&scene().seats.find(t=>t.id===pin.seat);
      const selectedSeat=chair&&pin.f===floor;
      find.hidden=!selectedSeat&&!seats().length;
      find.textContent=selectedSeat?'取消标记':'找空座';
      find.setAttribute('aria-pressed',!!selectedSeat);
      let tip=find.hidden?'点击设施标记位置，再点一次可取消。':'点击设施或座位标记位置，再点一次可取消。';
      if(scene().site.id==='east'&&floor===2)tip='点教室编号展开座位图，选座后按路线前往。';
      if(scene().third||scene().seatingAreas)tip='点「餐桌选座」查看座号和空位，点设施可标记路线。';
      if(scene().market)tip='点「找商品」查价格和货位。点设施列表也能直接标记。';
      if(pin?.product){
        tip=(pin.row?pin.place+' · ':'')+title(scene())+'　¥'+scene().market.price(pin.product).toFixed(2)+'。沿线到黄色标记处取货。';
      }else if(chair){
        const status=free(chair)?'空座 · 只标位置，不预留。':chair.owner==='bag'?'书包占座 · 靠近后交涉。':
          chair.rolling?'桌椅移动中。':'已有人入座。';
        tip=pin.f+'F · '+chair.id+' 座　'+status;
      }else if(pin){
        const entry=plan()[pin.f][pin.i];
        tip=pin.f+'F · '+entry[0]+'　'+entry[3];
      }
      el('floorTip').textContent=tip;
      paint();
    }
    function mark(i){
      rooms.close();goods.close();
      const s=scene(),p=s.guidePin;
      s.guidePin=p?.f===floor&&p.i===i?null:{f:floor,i};selected();
    }
    function show(f){
      rooms.close();goods.close();floor=f;
      for(const [i,button] of Array.from(tabs.children).entries())button.setAttribute('aria-pressed',i+1===f);
      canvas.setAttribute('aria-label',plan()[0]+' '+f+' 楼导览图');
      places.replaceChildren(...plan()[f].map(([title],i)=>{
        const b=document.createElement('button'),num=document.createElement('span');
        num.textContent=i+1;b.append(num,title);b.onclick=()=>mark(i);return b;
      }));
      places.scrollTop=places.scrollLeft=0;selected();
    }
    function setGuide(on){
      if(!on){rooms.close();goods.close()}
      dialog.classList.toggle('floorGuide',on);
      canvas.hidden=panel.hidden=!on;
      scope.textContent=on?'校园全图 ↗':'室内楼层图';
      el('mapTitle').textContent=on?plan()[0]:state.world?'校园行动地图':state.pulse?'对战地图':'闵行校区';
    }
    function open(){
      scope.hidden=!plan();
      if(scope.hidden){setGuide(false);return false}
      setGuide(true);
      tabs.replaceChildren(...plan().slice(1).map((_,i)=>{
        const b=document.createElement('button');
        b.textContent=i+1+'F'+(current()===i+1?' · 当前':'');
        b.onclick=()=>show(i+1);return b;
      }));
      tabs.hidden=tabs.children.length<2;
      show(current());return true;
    }
    scope.onclick=()=>{if(visible()){setGuide(false);campus()}else open()};
    canvas.onclick=e=>{
      const distance=t=>hypot(e.offsetX-t.x,e.offsetY-t.y);
      const target=hits.filter(t=>distance(t)<t.r).sort((a,b)=>distance(a)-distance(b))[0];
      if(target?.seat!=null)choose(target.seat);
      else if(target){
        mark(target.i);
        places.children[target.i].scrollIntoView({block:'nearest',inline:'nearest'});
      }
    };
    function close(){scope.hidden=true;setGuide(false);hits=[]}
    function mini(a,r){if(plan())render(a,r,scene(),current(),pos(),task(),true)}
    return {name,visible,open,close,paint,mini,findGoods:goods.open};
  };
})();
