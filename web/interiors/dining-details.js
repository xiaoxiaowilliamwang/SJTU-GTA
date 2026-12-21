// A changing clock, the campus landscapes, hand washing and meal service.
// The campus illustrations use simple ink shapes drawn into the site atlas.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background,plaque},fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI*.5;
  function campus(c,w,h,east){
    const rect=(x,y,W,D,color)=>{c.fillStyle='#'+color;c.fillRect(x,y,W,D)};
    const circle=(x,y,r,color)=>{
      c.fillStyle='#'+color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
    };
    const sky=east?'ecdaba':'cde0d8', red=east?'b44827':'aa4a35';
    background(c,w,h,sky);
    circle(east?467:208,74,47,east?'dc703a':'fff2d8');
    for(let j=1;j<20;j++){
      const x=j*39;
      rect(x,128+28*sin(j*1.56),42,91,east?'ceb389':'a2b7aa');
    }
    // Low brick wings and raised classroom galleries, or the five portal gates.
    for(let j=0;j<3;j++){
      const x=129+j*133,y=[97,68,109][j];
      if(east){
        rect(x,y,136,198-y,'f9f2dd');
        for(let k=0;k<3;k++){
          const Y=y+5+k*31;
          rect(x+5,Y,126,26,red);
          for(let i=0;i<6;i++)rect(x+9+i*21,Y+1,14,22,'51585a');
          rect(x+3,Y+27,132,3,'967a5f');
        }
      }else{
        const base=j===1?64:103;
        rect(x+16,base+6,106,190-base,'f9e9c8');
        rect(x+31,base+17,75,191-base,red);
        circle(x+68,base+49,26,'414f58');
        rect(x+42,base+49,52,85,'414f58');
        rect(x+24,base+7,91,13,red);
        rect(x,base-6,136,13,'415059');
        rect(x+12,base-15,112,13,'415059');
        rect(x+29,base-24,78,9,'415059');
        if(j===1){
          rect(x+19,base+14,99,22,'fcefd1');text(c,'交通大学',x+69,base+26,15,'754832',600,'center');
        }
      }
    }
    for(let j=0;j<18;j++){
      const x=j%2?94+j*6:540+j*7,y=148+23*sin(j*2.41);
      rect(x-3,y,7,73,'6c543c');
      circle(x,y,21+5*sin(j),['56725c','445f50','8a945d'][j%3]);
    }
    rect(0,194,w,h-194,east?'bf8246':'416f69');
    for(let i=0;i<18;i++)rect(317+273*sin(i*3.42),199+45*(i/18),32+11*cos(i),2,sky);
    rect(0,0,131,h,'efe9da');rect(11,16,6,h-32,red);
    text(c,east?'东中院':'校门',27,73,30,'30382f',750,'left',99);
    text(c,east?'教学区':'东川路',28,113,19,red,600);
    text(c,'MINHANG',26,204,15,'97663f',700);
  }
  function art(s){
    const a=s.atlas;
    a.add('halls',724,252,(c,w,h)=>campus(c,w,h,true));
    a.add('gate',724,252,(c,w,h)=>campus(c,w,h,false));
    a.add('clock',195,195,(c,w,h)=>{
      background(c,w,h,'273231');
      c.translate(w*.5,h*.5);
      c.beginPath();c.fillStyle='#f9f4e2';c.arc(0,0,91,0,2*PI);c.fill();
      for(let k=0;k<60;k++){
        c.fillStyle='#222928';c.fillRect(-1.5,-84,3,k%5?5:11);
        c.rotate(PI/30);
      }
      for(let i=1;i<=12;i++)text(c,String(i),62*sin(i*PI/6),-62*cos(i*PI/6),17,'263535',700,'center');
      const [hours,minutes]=s.manager.state.time==='晨光'?[6,0]:s.manager.state.time.split(':').map(Number);
      c.save();c.rotate((hours+minutes/60)*PI/6);c.fillStyle='#264345';c.fillRect(-4,-49,8,53);c.restore();
      c.rotate(minutes*PI/30);c.fillStyle='#ae4529';c.fillRect(-2,-69,4,78);
    });
    plaque(a,'wash','洗手处','HAND WASH','↓','316859',356,118);
    plaque(a,'mealGuide','排队点餐','ORDER HERE','04','b43c23',488,146);
    a.add('tableInfo',472,236,(c,w,h)=>{
      background(c,w,h,'f3e8d3');
      c.fillStyle='#24534a';c.fillRect(0,0,w,60);
      text(c,s.cafe.venue.title+'　就餐指南',21,31,27,'fff8e7',600);
      const tips=['中央窗口排队　 确认后取餐','靠窗两侧入座　 桌前用餐','出口旁还餐具　 带走随身物品'];
      for(const [i,line] of tips.entries()){
        text(c,'0'+(i+1),28,96+52*i,25,'b64f2d',700);
        text(c,line,94,96+52*i,25,'294033',600);
      }
    });
    a.add('saveFood',479,236,(c,w,h)=>{
      background(c,w,h,'f3d5ad');
      api.foodArt.meal(c,376,127,111,1);
      text(c,'光盘行动',29,77,45,'b73922',700);
      text(c,'按需取餐，珍惜粮食',30,139,22,'7e391a',550);
      text(c,'LOVE FOOD   •   SAVE FOOD',31,194,14,'705a40');
    });
    a.add('washInfo',356,162,(c,w,h)=>{
      background(c,w,h,'f5efde');
      text(c,'请在用餐前洗手',19,46,32,'315548',700);
      text(c,'节约用水，离开后自动关闭',19,115,20,'90422a',600);
      c.fillStyle='#d2a474';c.fillRect(20,84,305,2);
    });
  }
  function lantern(m){
    const red='ac2e1b',gold='metal:f3be55';
    m.post('462a21',0,0,.23,.006,.425,6);
    m.oval(red,0,0,0,.276,.276,.219,0,20,8);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      const p=t=>[.278*cos(t)*cos(a),.278*cos(t)*sin(a),.223*sin(t)];
      for(let j=-3;j<3;j++)m.rod('e69838',p(j*.394),p((j+1)*.394),.0041,4);
    }
    for(const h of [-.235,.196])m.post(gold,0,0,h,.095,.043,13);
    m.post(red,0,0,-.288,.023,.063,9);
    m.post(gold,0,0,-.308,.031,.031,9);
    m.post(red,0,0,-.474,.038,.166,9,.023);
  }
  function handwash(s,z,b){
    const x=-11.479,y=3.756,steel='metal:b8c4c6',ivory='eeeae2';
    s.solid(x,y,.848,3.043,b,.934);
    const taps=[y-.955,y,y+.955];
    s.part(z,m=>{
      m.box('stone:918e81',x-.069,y,b+.067,.631,2.999,.742);
      m.box('stone:d5d1bd',x,y,b+.802,.819,3.068,.061);
      m.box('stone:dfdaca',x-.427,y,b+.836,.133,3.068,.547);
      for(const Y of taps){
        m.slab(ivory,x+.032,Y,b+.861,.563,.673,.04,.089);
        m.slab('bcc2b7',x+.033,Y,b+.898,.51,.63,.023,.083);
        m.slab('dcded1',x+.036,Y,b+.917,.461,.558,.009,.075);
        m.post(steel,x+.03,Y,b+.926,.037,.004,11);
        m.post('313b3b',x+.03,Y,b+.93,.018,.002,10);
        m.post(steel,x-.282,Y,b+.861,.031,.349,10);
        m.rod(steel,[x-.289,Y,b+1.197],[x-.016,Y,b+1.197],.026,10);
        m.post(steel,x-.024,Y,b+1.137,.027,.072,10);
        m.box('253b40',x-.244,Y,b+1.083,.028,.027,.029);
        m.box('metal:abaeab',x-.411,Y,b+1.37,.072,.959,.961);
        m.box('metal:b4c3c5',x-.369,Y,b+1.411,.02,.89,.876);
      }
      m.slab('fbf6ec',x-.326,y+.483,b+1.263,.18,.16,.391,.033);
      m.box('609887',x-.227,y+.483,b+1.373,.024,.131,.178);
      m.box('6c7365',x-.267,y+.483,b+1.235,.081,.089,.058);
      m.sign('washInfo',x-.432,y,b+2.383,1.363,.62,H);
      F.suspended(m,'wash',x+1.34,y+1.71,b+2.339,1.616,.54,H,b+s.cafe.height);
      m.contact(x+.112,y,b+.014,1.958,3.867,.519);
    });
    const water=[];
    s.part(z,m=>{
      m.post('water:b8f5ff',0,0,0,.011,.219,8,.009);
      m.post('water:86d7cb',0,0,.004,.094,.004,16);
      for(let j=0;j<14;j++)m.oval('b4d1cf',sin(3*j)*.046,cos(3*j)*.047,.008+(j%5)*.009,.005,.004,.005,0,5,3);
    },water,8).moving=true;
    s.cafe.water=water;
    let remaining=0;
    for(const Y of taps)s.action({hands:true,x:x+.293,y:Y,z:b+1,r:1.35,enabled:()=>!s.carrying,
      label:()=>remaining?'关闭水龙头':'感应洗手',
      run(){
        if(remaining){remaining=0;water.length=0;return}
        remaining=1.479;
        water.push([x-.024,Y,b+.931]);
        s.manager.audio?.water?.();
      }});
    s.update((dt,p)=>{
      if(!remaining)return;
      remaining-=dt;
      if(remaining<=0||Math.hypot(p.x-x,p.y-water[0][1])>1.799){
        remaining=0;water.length=0;
      }else water[0][3]=s.time*7;
    });
  }
  function walls(s,z,b){
    const h=s.cafe.height, clockX=11.85;
    let last=s.manager.state.time;
    s.update(()=>{
      if(last===s.manager.state.time)return;
      last=s.manager.state.time;
      s.atlas.repaint('clock');
    });
    s.part(z,m=>{
      for(const [side,y,id,w,d] of [[-1,9.451,'halls',5.24,1.81],
        [1,12.35,'gate',5.26,1.816],[-1,16.094,'saveFood',2.83,1.414],
        [1,5.552,'tableInfo',2.987,1.493],[1,17.483,'clock',.9,.9]]){
        const height=b+(id==='clock'?2.481:1.728);
        m.box('oak:965d39',side*11.944,y,height-.046,.167,w+.092,d+.092);
        m.box('metal:d6be8d',side*11.873,y,height-.018,.037,w+.036,d+.036);
        m.sign(id,side*clockX,y,height,w,d,-side*H);
        if(id==='clock')continue;
        m.box('metal:554d41',side*11.879,y,height+d+.157,.176,w+.11,.093);
        m.box('lit:ffedc1',side*11.762,y,height+d+.147,.049,w,.038);
      }
      for(const side of [-1,1])for(const y of [5.958,13.98,20.144]){
        if(s.cafe.venue.atrium&&side<0&&y>20)continue;
        m.box('metal:93988d',side*11.897,y,b+1.341,.114,.875,2.62);
        for(let j=0;j<18;j++)m.box('metal:626967',side*11.816,y,b+1.871+j*.094,.066,.792,.039);
      }
      const atrium=s.cafe.venue.atrium;
      F.suspended(m,'mealGuide',0,11.216,b+h-1.29,2.568,.766,0,atrium?8.813:b+h);
      m.sign('tableInfo',-.003,11.258,b+h-1.275,2.466,.767,PI);
    });
    const hanging=[];
    for(const y of [5.961,13.982,20.164])for(const x of [-7.373,7.373])
      hanging.push([x,y,b+h-.966]);
    if(s.cafe.venue.atrium)s.part(z,m=>{
      for(const x of [-7.373,7.373])m.post('metal:676361',x,5.961,b+h-.329,.012,8.762-b-h+.329,7);
      m.box('metal:9b9e98',0,11.216,8.71,2.412,.124,.113);
      for(const x of [-7.373,7.373])m.box('metal:a9afa8',x,5.961,8.721,1.55,.147,.087);
    });
    s.part(z,lantern,hanging,32);
  }
  api.diningDetails=(s,z,b)=>{
    art(s);walls(s,z,b);handwash(s,z,b);
  };
})();
