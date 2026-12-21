// Small, local activities. The coffee shop reuses campus writing and
// conversation systems. No one appears in a multiplayer room.
'use strict';
(() => {
  const api=window.SJTUInteriors,P=api.people;
  const {PI,sin,cos}=Math,ink='metal:303439';
  function laptop(m){
    m.slab('metal:939ca0',0,0,.003,.348,.229,.014,.018);
    m.box(ink,0,.024,.016,.307,.134,.002);
    for(let i=0;i<14;i++)for(let j=0;j<5;j++){
      m.box('rubber:24242a',(i-6.5)*.0211,-.018+.022*j,.018,.018,.019,.004);
      m.box('e3e0da',(i-6.5)*.0211,-.017+.022*j,.022,.003,.002,.001);
    }
    m.slab('metal:a1aaaa',0,-.069,.017,.121,.072,.002,.007);
    m.rod(ink,[-.158,.109,.016],[.158,.109,.016],.009,10);
    const C=.112;
    m.slab('metal:808989',0,C,.016,.35,.012,.226,.004);
    m.box(ink,0,C-.007,.024,.342,.005,.214);
    m.sign('cafeLaptop',0,C-.01,.031,.326,.198,0,true);
    m.box('paper:e6c445',.105,C+.008,.073,.052,.003,.041);
    m.box('paper:226759',-.083,C+.008,.094,.081,.003,.033);
    m.contact(0,0,0,.487,.291,.55);
  }
  function suggest(s,p,id,line){
    const bar=s.coffee,food=WorldConfig.items[id],sweet=food.pastry;
    const name=sweet?'甜点柜':'黄色吧台';
    const mark={label:'去'+name+' · '+food.name,run(){
      if(!p.seat)return;
      const i=api.floorPlaces.coffee[1].findIndex(t=>t[0]===name);
      s.guidePin={f:1,i};
      // A live order cannot be overwritten by taking another suggestion.
      if(sweet){
        if(bar.flavor!==id)bar.display.extra.run();
      }else if(bar.phase==='choose'&&bar.item!==id)bar.register.extra.run();
      s.manager.notify('已标记'+name+' · '+food.name+'要到柜台确认','coffeeAdvice');
    }};
    const action=s.action({x:p.x,y:p.y,z:p.z+1.117,r:1.89,facing:.556,hands:true,
      enabled:()=>!!p.seat,precise:true,
      label:sweet?'问同学推荐什么甜点':'问同学喝什么',
      run(){
        if(!p.seat)return;
        p.asked=s.time;
        P.reply(s,p,'同学　'+line,'coffeeAdvice');
        action.extra=mark;
        if(p.timer<6.83)p.timer=6.83;
      }
    });
    p.advice=action;
    s.update(()=>{
      if(!p.seat||s.time-p.asked>14)action.extra=null;
      action.x=p.x;action.y=p.y;action.z=p.z+1.117;
    });
  }

  api.windowLaptop=laptop;
  api.coffeeCups=(s,z,people,fixed=[],shades=[])=>{
    const moving=[];
    for(const p of people){
      const cup=[0,0,0,0,1,false],shadow=[0,0,0,0,1,false],local=[];
      p.cafeSip.cup=cup;
      cup.tilt=new Float32Array([1,0,1,0]);moving.push(cup);shades.push(shadow);
      p.animate=()=>{
        if(!p.seat||p.transfer){cup[5]=shadow[5]=false;p.drinkAt=null;return}
        const t=sin(p.avatar.step)*p.avatar.stride;
        const [x,y,h,pitch]=window.visitorCoffeeGrip(local,t);
        const c=cos(p.yaw),v=sin(p.yaw);
        const u=.037*cos(pitch),f=y+.037*sin(pitch);
        cup[0]=p.x+x*c+f*v;cup[1]=p.y-x*v+f*c;
        const raise=Math.max(0,t);
        const adjust=p.seat.sipOffset||0;
        cup[2]=p.seat.desk[2]+h-.791+.037-u+adjust*raise;
        cup[3]=PI/2-p.yaw;cup[5]=true;
        cup.tilt[0]=cos(pitch);cup.tilt[1]=sin(pitch);
        shadow[0]=cup[0];shadow[1]=cup[1];shadow[2]=p.seat.desk[2]+.001;
        shadow[5]=t<-.929;
      };
    }
    function filled(m){
      api.cupRig.cup(m);
      m.post('915d39',0,0,.059,.032,.005,21);
      m.post('efe2b3',0,0,.064,.017,.001,14);
    }
    if(fixed.length)s.part(z,filled,fixed,17);
    const cups=s.part(z,filled,moving,19);
    cups.tiltable=cups.moving=true;
    s.part(z,m=>m.contact(0,0,0,.123,.147,.51),shades,12).moving=true;
  };
  api.coffeeGuests=(s,z,guest)=>{
    const fixed=[],shades=[],bar=s.coffee;
    const locals=bar.locals=[];
    const guests=[
      [1,4,{portable:true},'flatwhite','我喝馥芮白，放凉之前把报告交了。'],
      [6,0,{},'matcharoll','抹茶卷里有红豆。进门往右，磨豆机旁边的柜子。'],
      [12,7,{cafeSip:{delay:3.29,pause:8.571}},'cocoa','天凉的时候，我会点一杯热巧克力。']
    ];
    for(const [n,variant,props,id,line] of guests){
      const seat=s.seats[n-1],p=P.person(s,{variant,asked:-17,...props});
      P.sit(s,p,seat,Infinity);locals.push(p);suggest(s,p,id,line);
      const [x,y,h]=seat.desk,a=-seat.yaw;
      if(n===1)s.part(z,laptop,[[x,y,h,a]],21);
      if(n===6){
        const pad=[x,y,h,a+.021,1,true];
        api.handwriting.attach(seat,z,pad,1);
        s.part(z,m=>api.study.notebook(m,'cafeNotes','553d30'),[pad],16);
      }
      if(!p.cafeSip){
        const d=n===6?-.208:.258;
        const u=x+cos(a)*d,v=y+sin(a)*d;
        fixed.push([u,v,h,a+1.22]);
        shades.push([u,v,h]);
      }
    }
    suggest(s,guest,'forestcake','黑森林蛋糕，在右边那排。最上面那颗樱桃我都留到最后。');
    api.coffeeCups(s,z,[locals[2],guest],fixed,shades);
    api.handwriting.bind(s);
  };
})();
