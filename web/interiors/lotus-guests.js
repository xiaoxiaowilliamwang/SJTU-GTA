// Students use the same folding door, stepped floors, stools and occupancy
// records as the player. Keep the central path across the landing clear.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,hypot,cos}=Math;
  const {text,background}=api.art;
  function notebook(a){
    a.add('lakeNotes',438,320,(c,w,h)=>{
      background(c,w,h,'fff7df');text(c,'九曲桥测绘',24,41,24,'19405c');
      text(c,'转角与步幅',245,41,19,'805344');
      c.fillStyle='#ded5b8';
      for(let i=0;i<11;i++)c.fillRect(19,64+i*22,w-38,1);
      c.fillStyle='#c5bead';c.fillRect(219,0,2,h);
      c.strokeStyle='#3d696d';c.lineWidth=4;c.lineJoin='round';
      for(const t of [0,14]){
        c.beginPath();c.moveTo(44+t,248);c.lineTo(84+t,201);c.lineTo(77+t,139);c.lineTo(145+t,99);c.stroke();
      }
      c.fillStyle='#b95133';c.beginPath();c.arc(65,231,6,0,2*PI);c.fill();
      text(c,'步测  07:20',27,285,17,'38504d');
    });
    a.add('cafeLaptop',590,356,(c,w,h)=>{
      background(c,w,h,'f3ebdf');c.fillStyle='#25445b';c.fillRect(0,0,w,54);
      text(c,'捭阖塘   /   物候记录',21,27,21,'f4f4eb');
      text(c,'水面与日照',27,97,30,'26414c');
      for(let i=0;i<12;i++){
        const x=32+44*i,h=84-59*cos(i*PI/6);
        c.fillStyle=i%2?'#6d9b88':'#ce9855';c.fillRect(x,281-h,29,h);
        text(c,''+(i+1),x+14,308,16,'26414c',600,'center');
      }
    });
  }
  function ask(s,p,label,line,index,dest,recipe){
    const act=s.action({x:p.x,y:p.y,z:p.z+1.16,r:1.819,precise:true,facing:.56,
      priority:.112,hands:true,label,enabled:()=>!!p.seat&&!p.transfer,
      run(){
        if(!p.seat||p.transfer)return;
        p.asked=s.time;
        api.people.reply(s,p,'同学　'+line,'coffeeAdvice');
        p.timer=Math.max(p.timer,7.1);
        act.extra=mark;
      }
    });
    const mark={label:'标记'+dest,run(){
      if(!p.seat||p.transfer)return;
      s.guidePin={i:index,f:1};
      const q=s.lotus.order;
      if(recipe&&q.phase==='choose'&&q.item!==recipe)q.register.extra.run();
      s.manager.notify('已标记'+dest+(recipe&&q.phase==='choose'?' · 到柜台确认饮品':''),'coffeeAdvice');
    }};
    p.ask=act;
    s.update(()=>{
      const seat=p.seat;
      if(!seat||s.time-p.asked>12||p.transfer)act.extra=null;
      if(seat){act.x=p.x;act.y=p.y;act.z=p.z+(seat.lift||0)+1.182}
    });
  }
  function visitor(s,p){
    const P=api.people,q=s.lotus,h=q.lake,door=q.side;
    const chairs=[s.seats[9],s.seats[7]];
    p.turns=0;
    P.sit(s,p,chairs[0],17.7);
    const clear=(x,y,r)=>P.clear(s,p,x,y,h,r);
    function sit(){
      const dest=p.choice;
      if(!dest||dest.owner||hypot(p.x-dest.x,p.y-6.045)>.135||
         !P.takeDesk(s,p,dest,17.392+1.547*(p.turns%3))){
        P.wait(p,.946,select);return;
      }
      p.turns++;
    }
    function select(){
      const first=p.turns%2;
      const target=[chairs[first],chairs[1-first]].find(t=>!t.owner&&clear(t.x,6.045,.65)&&clear(t.x,t.y,.63));
      if(target){
        p.choice=target;
        P.route(p,[[p.x,6.673],[target.x,6.67],[target.x,6.045]],sit);
      }else stroll();
    }
    function back(){
      P.route(p,[[-1.589,7.539],[1.678,7.52,door],[2.558,7.413]],select);
    }
    function rest(){
      p.yaw=-PI/2;
      P.wait(p,7.083,back);
    }
    function stroll(){
      p.choice=null;
      P.route(p,[[p.x,6.753],[2.289,6.823],[1.694,6.838],[-1.568,6.838,door],[-4.644,6.402]],rest);
    }
    p.leave=()=>{
      if(!P.leaveDesk(s,p,{x:p.x,y:6.044,yaw:PI},stroll))p.timer=.413;
    };
  }
  api.lotusGuests=(s,z)=>{
    const P=api.people,q=s.lotus;
    notebook(s.atlas);
    const person=(variant,fields)=>P.person(s,{variant,asked:-99,...fields});
    const typist=person(1,{portable:true,color:'#567282'});
    const writer=person(2,{color:'#a8694c'});
    const local=person(6,{color:'#91846c',cafeSip:{delay:3.283,pause:8.287}});
    const guest=person(5,{color:'#6d8b77',cafeSip:{delay:1.793,pause:6.171}});
    P.sit(s,typist,s.seats[0],Infinity);
    P.sit(s,writer,s.seats[5],Infinity);
    P.sit(s,local,s.seats[13],Infinity);
    visitor(s,guest);
    q.guests={typist,writer,local,guest};
    const [x,y,h]=typist.seat.desk;
    s.part(z,api.windowLaptop,[[x,y,h,-typist.yaw]],18);
    const page=[...writer.seat.desk,-writer.yaw+.028,1,true];
    api.handwriting.attach(writer.seat,z,page,1);
    s.part(z,m=>api.study.notebook(m,'lakeNotes','784436'),[page],16);
    const cups=[[x,y+.26,h,PI-.124],[page[0]+.251,page[1],page[2],PI/2+.072]];
    api.coffeeCups(s,z,[local,guest],cups,cups.map(t=>t.slice(0,3)));
    api.handwriting.bind(s);
    ask(s,typist,'问同学怎么去湖边','蓝伞那边有个出口。顺着台阶下去就是九曲桥。',1,'临水门');
    ask(s,writer,'问同学在画什么','我在量九曲桥的转角。你从落地窗那扇门出去，能看到整座桥。',1,'临水门');
    ask(s,local,'问同学喝什么','我那杯是热的。上台阶，往右前方找收银屏。',3,'点单台','cocoHot');
    ask(s,guest,'问同学喝什么','冰生椰，坐靠湖那一排刚好能看落日。',3,'点单台','cocoIce');
  };
})();
