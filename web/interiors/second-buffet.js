// Select two bowls in either order. The chalkboard, shelf, moving tray
// and checkout all reflect the same unpaid choices.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI}=Math,H=PI/2;
  const C=api.secondCounter,D=api.secondFood;
  const bronze='metal:bc9c5c',brushed='metal:adb6b1',trim='metal:2c443d';
  const dishes=[
    ['青菜','greens',9.182,2],['番茄炒蛋','eggTomato',11.117,3],['土豆鸡块','chickenPot',13.054,5]];
  const recipes={3:'eggGreens',5:'chickenGreens',6:'chickenEgg'};
  function menu(s,z,b){
    const name=C.title(s,1),X=-13.321;
    s.solid(-14.014,12.666,1.954,10.092,b,1.121);
    s.part(z,m=>{
      m.box('panel:ded5c4',-14.943,12.741,b, .123,9.937,2.714);
      m.box('ash:b8874e',-13.553,12.694,b,.976,9.81,.891);
      m.box('marble:fff4dd',-13.578,12.691,b+.886,1.102,9.943,.098);
      m.box('light:ffe6ae',-13.054,12.706,b+.832,.066,9.635,.053);
      m.box(trim,-13.051,12.706,b+.022,.071,9.824,.171);
      for(let i=0;i<54;i++)m.box('oak:94663c',-13.062,7.88+.181*i,b+.188,.031,.037,.627);
      m.box('19605b',-13.369,12.547,b+1.964,.313,9.541,.66);
      m.sign(name,-13.208,12.747,b+2.006,6.828,.561,H);
      m.box(bronze,-13.204,12.547,b+1.941,.018,9.547,.038);
      for(const y of [8.199,10.149,12.084,14.021,17.111]){
        m.box(trim,-13.373,y,b+.98,.052,.069,1.011);
        m.box(bronze,-13.405,y,b+.954,.108,.123,.114);
      }
      m.face('glass:afcfcc',-13.352,11.105,b+1.32,5.834,.617,H);
      m.box(brushed,-13.735,11.127,b+1.294,.827,5.834,.039);
      m.box('light:fff7d9',-13.515,11.113,b+1.281,.139,5.815,.023);
      m.box('rubber:344841',-13.393,15.194,b+.981,.549,.754,.017);
      for(let j=0;j<7;j++){
        m.slab('melamine:abd6c8',-13.661,16.551,b+.989+.026*j,.354,.516,.032,.034);
      }
    });
    s.part(z,m=>{
      for(let i=-4;i<=4;i++)m.rod(brushed,[-.21,i*.074,.024],[.21,i*.074,.024],.008,7);
    },dishes.map(([,id,y])=>[X,y,b+.979]),13);
    s.atlas.add('plateCost',477,156,(c,w,h)=>{
      const {background,text}=api.art;background(c,w,h,'36584b');
      text(c,'任选两碗',w/2,47,41,'ffe6ac',740,'center');
      text(c,'另加米饭和汤  ¥2',w/2,109,27,'ebf3ef',610,'center');
    });
    s.part(z,m=>{
      m.box(trim,-13.271,16.506,b+1.323,.074,1.296,.516);
      m.sign('plateCost',-13.23,16.506,b+1.362,1.262,.414,H);
    });
  }
  function returnStation(s,z,b,i){
    const {second:q}=s,front=i===2;
    const key='secondTrays';
    api.art.plaque(s.atlas,key,'餐具回收','RETURN TRAYS','↙','1e6256',454,128);
    const y=front?-.227:7.144;
    s.solid(0,y,2.836,.835,b,1.459);
    s.part(z,m=>{
      m.box('metal:6e7877',0,0,0,2.814,.789,.768);
      m.box('metal:424a48',0,-.392,.093,2.766,.012,.589);
      m.slab(brushed,0,0,.746,2.885,.831,.069,.031);
      m.box('rubber:354440',0,-.042,.813,2.598,.565,.008);
      for(let j=-6;j<=6;j++)m.rod(brushed,[-1.331,j*.042-.031,.83],[1.331,j*.042-.031,.83],.015,8);
      for(const x of [-1.325,1.325])m.box(trim,x,.307,.792,.083,.139,1.167);
      m.box(trim,0,.307,1.389,2.687,.137,.621);
      m.sign(key,0,.235,1.409,1.984,.557);
      for(let j=0;j<4;j++)m.slab('melamine:a3cec3',-.949,0,.843+.032*j,.482,.359,.031,.05);
      for(const x of [-.942,.969])m.box('metal:88908d',x,-.414,.416,.528,.027,.014);
    },[[0,y,b,front?PI:0]],49);
    // A clay pot stays on the tray, including on the reversed 3F belt.
    const direction=front?-1:1;
    const stack=[0,y,b+.848,front?PI:0,1,false],plate=stack.slice(),pot=stack.slice();
    s.part(z,m=>{D.tray(m);D.small(m);D.riceBowl(m);D.soup(m);api.foodArt.sticks(m)},[stack],18).moving=true;
    s.part(z,D.plate,[plate],18).moving=true;
    s.part(z,D.pot,[pot],18).moving=true;
    let push=0;
    s.update(dt=>{
      if(!stack[5])return;
      push+=dt;
      stack[0]=plate[0]=pot[0]=direction*(.051+Math.min(.864,push*.707));
      if(push>1.64)stack[5]=plate[5]=pot[5]=false;
    });
    const a=s.action({x:0,y:y+(front?.382:-.382),z:b+1.041,hands:true,priority:.631,r:2.297,
      enabled:()=>q.meal.stage==='empty',label:'归还餐盘',
      belt:{stack,plate,pot},
      offer(clay){
        stack[5]=true;plate[5]=!clay;pot[5]=clay;
        push=0;stack[0]=plate[0]=pot[0]=direction*.051;
      },
      run(){
        const clay=q.meal.main;
        if(q.returnTray())a.offer(clay);
      }});
    q.returns.push(a);
  }
  function buffet(s,z,b){
    const {second:q,manager}=s;
    menu(s,z,b);
    const chosen=[],flags=[],cards=[];
    const bits=()=>chosen.reduce((a,n)=>a|(1<<n),0);
    const recipe=()=>recipes[bits()];
    const active=()=>!!chosen.length;
    const pick=q.pick={chosen,recipe,actions:[],refills:[],
      get active(){return active()},
      primary(){return chosen.length===2?D.catalogue[recipe()][0]:chosen[0]===0?null:dishes[chosen[0]]?.[1]},
      secondary(){return chosen.length===2?D.catalogue[recipe()][1]:chosen[0]===0?'greens':null}};
    const price=()=>chosen.reduce((a,n)=>a+dishes[n][3],2);
    const till=C.display(s,s.atlas,'bowlTill',()=>{
      const t=recipe();
      return [t?'自选结算 · 请确认':'自选结算 · 含米饭和汤',
        active()?'¥'+price():'请选两碗',
        t?WorldConfig.items[t].name:active()?dishes[chosen[0]][0]+' · 再选一碗':'沿展柜取餐'];
    });
    s.part(z,m=>C.card(m,'bowlTill'),[[-13.139,15.824,b+.986,H]],29);
    const refresh=()=>{
      for(const [i,a] of flags.entries()){
        const inHand=chosen.includes(i);
        a[5]=!inHand;cards[i][5]=inHand;
      }
      till();
    };
    const available=()=>q.ready()&&!q.queue.waiting&&!q.green.active&&s.inside&&!s.seated;
    const reset=()=>{chosen.length=0;refresh()};
    function cancel(){
      if(!active())return;
      reset();manager.audio?.tray?.();manager.notify('已放回菜碗 · 未付款','secondOrder');
    }
    const undo={label:'全部放回',run:cancel};
    for(const [i,[name,id,y,cost]] of dishes.entries()){
      const k='bowl'+i;
      api.art.plaque(s.atlas,k,name,'SELF SERVICE','¥'+cost,'266050',363,118);
      const plate=m=>{
        D.smallPlate(m,0,false,id==='chickenPot');D.one(m,id);
      };
      const bowl=[-13.442,y-.276,b+.995,H,1.534,true];
      flags.push(bowl);
      const selected=[-13.056,y,b+1.488,H,1,false];
      cards.push(selected);
      s.part(z,plate,[bowl],16).moving=true;
      const other=[-13.365,y+.343,b+.968,H,1.636,true];
      pick.refills.push({bowl:other,at:0});
      s.part(z,plate,[[-13.964,y-.314,b+.968,H,1.636],[-13.964,y+.346,b+.968,H,1.636],
        other],16).moving=true;
      s.part(z,m=>{
        m.box(trim,-13.181,y,b+1.382,.047,1.132,.433);
        m.sign(k,-13.153,y,b+1.411,1.096,.352,H);
        m.rod(brushed,[-13.198,y,b+1.299],[-13.174,y,b+1.429],.023);
      });
      s.part(z,m=>m.box('light:9efcb1',0,.712,-.08,.072,.059,.303),[selected],26).moving=true;
      pick.actions.push(s.action({x:-13.073,y,z:b+1.195,hands:true,aimed:true,facing:.05,r:1.916,
        enabled:available,
        label:()=>chosen.includes(i)?'放回'+name:(chosen.length===2?'换成':'取')+name+' ¥'+cost,
        get extra(){return active()?undo:null},
        run(){
          if(!available())return;
          const j=chosen.indexOf(i);
          if(j>=0)chosen.splice(j,1);
          else{if(chosen.length===2)chosen.shift();chosen.push(i)}
          refresh();manager.audio?.tray?.();
          const label=recipe()?WorldConfig.items[recipe()].name+' · ¥'+price()+'，去右侧结账':
            active()?dishes[chosen[0]][0]+' · 再取一碗':'已放回 · 未付款';
          manager.notify(label,'secondOrder');
        }}));
    }
    pick.till=s.action({x:-13.111,y:15.554,z:b+1.243,aimed:true,r:2.237,hands:true,enabled:available,
      label:()=>recipe()?'结账 · '+WorldConfig.items[recipe()].name+q.price(recipe()):'查看配餐办法',
      get extra(){return active()?undo:null},
      run(){
        if(!available())return;
        const id=recipe();
        if(!id){manager.notify('从展柜取两道菜，另配米饭和汤','secondOrder');return}
        if(q.pay(id))reset();
      }});
    pick.cancel=cancel;
    s.update((dt,p)=>{
      if(active()&&(!s.inside||!manager.state.hp||p.y<6.884||p.x> -6.451||Math.abs(p.z-b)>.49))cancel();
    });
  }
  api.secondStations=s=>{
    const {b,f,u}=s.second,{street,publicHall,greenHall}=s.rooms;
    s.second.returns=[];
    C.pickup(s,street,b,0);
    C.pickup(s,greenHall,u,2);
    buffet(s,publicHall,f);
    returnStation(s,street,b,0);
    returnStation(s,publicHall,f,1);
    returnStation(s,greenHall,u,2);
  };
})();
