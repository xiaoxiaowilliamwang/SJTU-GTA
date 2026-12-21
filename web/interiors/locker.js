// One personal slot in the East lounge. The transfer is committed exactly
// once on confirmation. Neither the open door nor a preview reserves an item.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const half=Math.PI/2,X=8.526,Y=-24.012,Z=.12,steel='metal:b4bcc0';
  function cabinet(m){
    // Hollow cells, including the strip behind the split between the rows.
    m.slab('metal:636d6e',0,0,0,.621,1.355,.037,.013);
    m.box('metal:7b8284',-.307,0,.021,.025,1.365,.819);
    for(const y of [-.673,-.221,.221,.673]){
      m.box('metal:b6bcbb',0,y,.028,.634,.022,.804);
    }
    for(const z of [.024,.409,.795])m.box('metal:b5bab9',0,0,z,.64,1.375,.022);
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
      if(i===0&&j===1)continue;
      const y=.442*i,z=.039+.386*j;
      m.box((i+j)%2?'cba029':'4b382f',.326,y,z,.024,.433,.373);
      m.box('2d2f31',.344,y-.172,z+.273,.021,.041,.069);
      m.box(steel,.36,y-.171,z+.305,.013,.028,.011);
      for(let n=0;n<3;n++)m.box('413c36',.339,y+.099,z+.051+n*.018,.004,.156,.006);
    }
    m.slab('a2a9a7',0,0,.816,.654,1.405,.047,.027);
    m.contact(0,0,0,1.388,2.573,.74);
    m.box('metal:32383c',.158,0,.862,.087,.371,.073);
    m.slab('metal:262d31',.169,0,.92,.077,.448,.259,.019);
    m.sign('locker',.209,0,.934,.416,.232,half,true);
    for(const v of [-.19,.19]){
      m.box(steel,-.02,v,.439,.501,.017,.041);
      m.box('metal:697073',.026,v,.456,.518,.023,.014);
    }
    m.box('lit:ffe7bf',.214,0,.778,.045,.358,.008);
    m.box('metal:434b50',.321,.204,.436,.027,.019,.35);
  }
  function panel(m){
    m.slab('dfac29',.211,0,.002,.425,.025,.368,.007);
    m.box('metal:2d2f31',.367,.019,.223,.056,.016,.095);
    m.box(steel,.368,.033,.271,.037,.019,.017);
    m.box('lit:86dec2',.367,.028,.243,.024,.002,.004);
    m.sign('lockerID',.074,.014,.237,.093,.089,Math.PI);
    for(let i=0;i<3;i++)m.box('67512b',.11,.013,.045+i*.018,.156,.003,.006);
    for(const z of [.027,.261])m.post(steel,.003,0,z,.014,.074,8);
    m.box('metal:67655a',.366,-.024,.245,.061,.034,.05);
  }
  function labels(s,info){
    s.atlas.add('locker',492,279,(c,w,h)=>{
      background(c,w,h,'132f32');
      text(c,'东中院   /   休读空间',25,44,28,'bdd6d1',500);
      text(c,info.demo?'体验柜':'寄存柜',w-24,45,29,'f6cf69',600,'right');
      text(c,'02',19,134,86,'f6cf69',700);
      text(c,info.stored||'空柜',w-22,133,57,'f1f6ed',660,'right',280);
      c.fillStyle='#457574';c.fillRect(24,194,w-48,2);
      text(c,info.open?'小心门扇　取放后自动关闭':'食品与饮料　限存一件',23,235,30,'e5eee8',500);
    });
    s.atlas.add('lockerID',113,112,(c,w,h)=>{
      background(c,w,h,'563b29');
      text(c,'02',w*.5,44,52,'fff7e7',700,'center');
      text(c,'寄存柜',w*.5,88,21,'f6da83',600,'center');
    });
  }
  api.eastLocker=function(s,zone){
    const {items,shops:{market}}=window.WorldConfig,{state,notify}=s.manager;
    const world=state.world,progress=world?.progress||window.createProgress();
    if(!world)Object.assign(progress.data.bag,{water:1,bread:1});
    const data=progress.data;
    const eligible=()=>market.items.filter(id=>data.bag[id]>0);
    const name=id=>items[id]?.name;
    const status={demo:!world,stored:name(data.locker),open:false};
    labels(s,status);
    const door=s.hinge(zone,'02 号寄存柜',[[X+.326,Y+.212,.425,-half,1.69]],Z+.426,panel,true);
    s.part(zone,cabinet,[[X,Y,Z]],38);
    s.solid(X,Y,.673,1.419,Z,.86);
    const tray=[X,Y,Z+.435],goods={};
    s.part(zone,m=>{
      m.slab('metal:c7cbc9',.038,0,.002,.474,.346,.024,.013);
      m.box('metal:939998',.273,0,.01,.012,.331,.049);
    },[tray],17).moving=true;
    // Only one article can be stored. Share its full-sized print across
    // all aisle packages, refreshing it on deposit and on a restored save.
    s.atlas.add('lockerPack',142,190,(c,w,h)=>{
      const pack=items[data.locker]?.pack;
      if(pack!=null)api.marketPack.paint(c,w,h,pack);
    });
    for(const id of market.items){
      const {pack}=items[id];
      if(pack==null)api.marketArt.wrapper(s.atlas,id,true);
      const pose=goods[id]=[X+.155,Y,Z+.461,half,1,id===data.locker];
      s.part(zone,m=>{
        if(pack!=null)api.marketPack.article(m,pack,'lockerPack');
        else api.groceries[id](m);
        const broad=id==='bread'||id==='rice';
        m.contact(0,0,0,broad?.259:.155,broad?.17:.145,.43);
      },[pose],17).moving=true;
    }
    let selected=null,delay=0;
    s.locker={door,goods,tray,status};
    const choice=()=>{
      const list=eligible();
      return list.includes(selected)?selected:list[0];
    };
    function refresh(){
      status.stored=name(data.locker);
      status.open=!!door.target;
      s.atlas.repaint('locker');
    }
    function close(){
      delay=0;
      s.setDoor(door,false);
    }
    s.update((dt,p)=>{
      if(delay>0&&(delay-=dt)<=0)close();
      // Retract the shoe before the door gets to it. No blocking furniture
      // is added in the aisle when a player leaves the gallery.
      if(door.target&&Math.hypot(p.x-door.x,p.y-door.y)>2.32)close();
      if(status.open!==!!door.target)refresh();
      const t=Math.max(0,(door.t-.72)/.28);
      tray[0]=X+.207*t*t*(3-2*t);
      if(data.locker)goods[data.locker][0]=tray[0]+.155;
    });
    const ready=()=>!delay&&door.t===door.target;
    const alt={label:()=>door.target?'关上柜门':eligible().length>1&&!data.locker?'切换寄存物品':'查看寄存说明',
      run(){
        if(door.target){close();return}
        const list=eligible();
        if(data.locker||list.length<2){
          notify('02 号柜 · 可以暂存一件教育超市的食品或饮料');return;
        }
        selected=list[(list.indexOf(choice())+1)%list.length];
        s.manager.audio?.switch();
        notify('准备寄存 · '+name(selected));
      }};
    s.action({x:X+.43,y:Y,z:Z+.711,r:1.96,priority:.18,hands:true,inspect:true,door,facing:.31,
      enabled:()=>s.inside&&ready(),extra:alt,
      label(){
        const id=data.locker||choice();
        if(!door.target)return '开 02 号柜'+(id?' · '+(data.locker?'取':'存')+name(id):'');
        if(!id)return '关上空柜';
        return (data.locker?'取回':'存入')+name(id);
      },
      run(){
        if(!ready())return;
        if(!door.target){
          s.setDoor(door,true);
          if(!data.locker&&!choice())notify('背包中没有食品饮料 · 可在教育超市购买');
          return;
        }
        const take=!!data.locker,id=data.locker||choice();
        if(!id){close();return}
        if(!(take?progress.retrieve(id):progress.deposit(id))){
          notify('未完成取放，请检查背包');return;
        }
        goods[id][0]=tray[0]+.155;
        goods[id][5]=!take;
        if(!take&&items[id].pack!=null)s.atlas.repaint('lockerPack');
        refresh();
        s.manager.audio?.switch();
        delay=take?.26:.73;
        const saved=!world||world.save();
        notify((take?'已取回':'已寄存')+' · '+name(id)+(world?(saved?'':'　仅在本页保留'):'　游览体验'));
      }});
  };
})();

