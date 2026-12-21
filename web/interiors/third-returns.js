// Roll the player's own empty dish through the hatch. The two belts
// run independently so a student can use the other floor at the same time.
'use strict';
(() => {
  const api=window.SJTUInteriors,D=api.thirdFood;
  const {min,max,PI}=Math;
  const metal='metal:9da9a9',dark='metal:364040',bright='metal:c4cecd',ink='rubber:272e2f';
  const x=10.421,y=14.454;
  function alcove(m,up){
    const colour=up?'oak:92532c':'glaze:265757';
    // A service wall, the return channel and two rounded side buffers.
    m.box('stone:d8d4c6',0,2.153,0,5.018,.129,3.724);
    m.box(dark,0,1.185,.021,4.358,1.951,.767);
    m.box(metal,0,1.095,.757,4.499,2.123,.058);
    m.box('metal:596160',0,.154,.058,4.333,.17,.688);
    m.box(dark,0,1.984,.772,2.519,.128,1.029);
    m.box(dark,0,1.274,1.406,4.471,1.574,1.203);
    m.box('light:f1e4bd',0,.815,1.391,.874,.037,.021);
    m.box(colour,0,.489,1.423,4.453,.093,1.159);
    m.box('metal:c79c66',0,.436,1.573,4.466,.037,.023);
    m.box('metal:c79c66',0,.436,2.407,4.466,.037,.029);
    m.sign('thirdReturns',0,.437,1.612,3.139,.75);
    m.box(metal,0,.554,2.568,4.507,.283,.055);
    for(let j=-8;j<=8;j++)m.box('metal:59686b',j*.247,.413,2.59,.171,.019,.021);
    for(const d of [-1,1]){
      m.box('stone:cfcebf',d*2.215,1.104,.04,.042,2.104,2.531);
      m.box('metal:c1ccca',d*1.101,.046,.116,2.147,.047,.643);
      m.box('metal:788482',d*1.108,.017,.612,.536,.051,.021);
      for(let i=1;i<=8;i++)m.box('metal:4f5a59',d*1.076,.021,.154+i*.032,1.184,.019,.012);
      m.box(metal,d*1.335,1.306,.814,1.739,1.483,.611);
      m.box('metal:435053',d*1.338,.543,.881,1.593,.096,.495);
      m.box('metal:879995',d*1.335,.489,.896,1.546,.053,.46);
      m.box(dark,d*.443,1.142,.828,.048,1.44,.611);
      m.box('metal:778483',d*.403,.912,.806,.081,1.77,.108);
      m.box(bright,d*.404,.919,.909,.041,1.773,.014);
      m.contact(d*1.019,.099,.006,3.307,.891,.662);
    }
    m.box(ink,0,.929,.801,.816,1.833,.026);
    for(let j=0;j<29;j++){
      const v=.062+j*.062;
      m.rod(j%3?metal:bright,[-.372,v,.837],[.372,v,.837],.026,10);
    }
    for(let i=0;i<3;i++){
      const a=.32+.323*i;
      for(const d of [-1,1])m.box('marking:f1cc89',d*.53,a,.817,.111,.035,.004,-PI/4*d);
    }
    // Stacks on the side ledges are separate from trays moving on the belt.
    for(const [i,k] of [-1.794,-1.169,1.277,1.869].entries()){
      const depth=i===1||i===2?3:5;
      for(let j=0;j<depth;j++){
        const z=.821+.024*j,a=.014*(j%3-1);
        m.slab(up?'melamine:92b548':'melamine:c8d1ce',k,.267,z,.502,.361,.022,.039,a);
        m.slab(up?'melamine:b2e169':'melamine:fcfcf4',k,.267,z+.019,.511,.363,.008,.041,a);
      }
      m.contact(k,.27,.819,.786,.583,.56);
    }
  }
  function hatch(m){
    m.box(dark,0,0,0,.786,.057,.534);
    for(let j=0;j<12;j++){
      m.box('metal:7c898a',0,-.031,.011+j*.042,.77,.021,.039);
      m.box(metal,0,-.043,.014+j*.042,.769,.01,.008);
    }
    m.box('rubber:2c3836',0,-.015,.002,.788,.071,.029);
  }
  const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
  const dishes=Object.fromEntries(Object.entries(D.vessels).map(([k,draw])=>{
    const type=k==='porcelain'?'ivory':k==='wrapper'?'fruit':'lime';
    return [k,m=>{
      D.tray(m,type);draw(m,k!=='porcelain');
      if(type==='fruit')D.skewer(m,'hawthorn',false,true);
      else D.sticks(m,type);
      api.foodArt.trayShade(m);
    }];
  }));
  function station(s,zone,h,upper){
    const q=s.third;
    s.block(x-2.266,y,x+2.266,16.74,h,2.638);
    s.part(zone,m=>alcove(m,upper),[[x,y,h]],52);
    const gate=[x,y+.58,h+.891,0,1,true];
    s.part(zone,hatch,[gate],23).moving=true;
    const tray=[x,y+.239,h+.865,0,1,false];
    const kinds={},belt={gate,tray,kinds,time:0,vessel:null};
    for(const [k,draw] of Object.entries(dishes)){
      const pose=kinds[k]=tray.slice();
      s.part(zone,draw,[pose],16).moving=true;
    }
    const idle=[x+.439,y+.452,h+1.489,0,1,true],busy=idle.slice();busy[5]=false;
    for(const [j,pose] of [idle,busy].entries()){
      s.part(zone,m=>m.box(j?'light:ffb248':'light:81f5a9',0,0,0,.108,.032,.043),[pose],19).moving=true;
    }
    function offer(item){
      if(tray[5]||!Object.hasOwn(D.menu,item))return false;
      belt.time=0;belt.vessel=D.menu[item].vessel;
      tray[1]=y+.239;tray[5]=true;idle[5]=false;busy[5]=true;
      const pose=kinds[belt.vessel];
      pose[5]=true;pose[1]=tray[1];
      return true;
    }
    s.update(dt=>{
      if(!tray[5])return;
      const v=belt.time=min(1,belt.time+dt/2.081);
      gate[2]=h+.891+.542*(ease(v/.181)-ease((v-.562)/.287));
      const pose=kinds[belt.vessel];
      pose[1]=tray[1]=y+.239+1.383*ease((v-.146)/.734);
      if(v>=1){
        pose[5]=tray[5]=busy[5]=false;idle[5]=true;
        belt.vessel=null;
      }
    });
    return s.action({x,y,z:h+1.014,r:2.066,priority:.723,hands:true,
      enabled:()=>q.meal.stage==='empty'&&!tray[5],label:'归还餐盘',belt,offer,
      run(){
        const id=q.meal.item;
        if(!tray[5]&&s.manager.state.hp&&q.returnTray())offer(id);
      }
    });
  }
  api.thirdReturns=s=>{
    const {b,f}=s.third,{dining,upperHall}=s.rooms;
    s.third.returns=[station(s,dining,b,false),station(s,upperHall,f,true)];
  };
})();
