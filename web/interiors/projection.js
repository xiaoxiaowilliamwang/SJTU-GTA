// East Middle Hall 1-202. The ETC page reports 45 seats and links back
// to 1-201 for its panorama. The projection and course are a game design.
'use strict';
(() => {
  const api=window.SJTUInteriors,study=api.study,F=api.fixtures;
  const {PI,atan2,hypot}=Math,H=PI/2,Y=-42.48,top=4.1;
  const steel='metal:aeb8b7',ivory='eaece6',ink='metal:262c31';
  const slides=[
    ['东中院','红砖与挑廊','沿着白色挑廊的曲线，找一找楼梯的位置。','963a32'],
    ['主图书馆','把光引入中庭','对着二层花园，观察外墙的光线和倒影。','285761'],
    ['第一餐饮大楼','从圆柱到网架','看柱顶的斜撑，数一数它们连到几个节点。','926335']
  ];
  function course(c,w,h,index){
    const [name,topic,tip,color]=slides[index];
    const {text,background}=api.art;
    const rect=(x,y,a,b,col)=>{c.fillStyle='#'+col;c.fillRect(x,y,a,b)};
    const oval=(x,y,a,b,col)=>{
      c.fillStyle='#'+col;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill();
    };
    const line=(x,y,X,Y,col,t=2)=>{
      c.strokeStyle='#'+col;c.lineWidth=t;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    };
    background(c,w,h,'f2eee2');
    rect(0,0,11,h,color);
    text(c,'闵行 · 建筑观察',31,32,24,color,700);
    text(c,'空 间 速 写    /    0'+(index+1),w-23,32,16,'4e5a58',570,'right');
    line(32,58,645,58,color);
    // Keep the reading prompt above the lectern and students' heads.
    rect(31,72,w-61,47,color);
    text(c,tip,47,96,23,'fff9e8',600,'left',578);
    c.save();c.translate(0,61);
    text(c,name,33,125,29,'323c40',700,'left',219);
    text(c,topic,33,171,24,color,500,'left',221);
    for(let i=0;i<3;i++)rect(36+i*46,266,39,5,index===i?color:'c3bfb1');
    text(c,'0'+(index+1)+'   /   03',33,236,20,'555951',600);
    rect(268,78,377,211,index===2?'ccbca5':'b5d1d5');
    c.save();c.beginPath();c.rect(268,78,377,211);c.clip();
    if(!index){
      rect(266,126,197,176,'864139');
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const x=282+i*29,y=141+j*53;
        rect(x,y,21,38,'384f5a');rect(x+9,y,2,38,'708582');
      }
      rect(426,104,230,196,'b4533e');
      for(let i=0;i<4;i++){
        const y=106+i*51;
        for(let j=0;j<4;j++)rect(433+55*j,y+11,19,38,'314c57');
        oval(509,y+1,59,15,'f5eede');rect(416,y-11,240,17,'f5eede');
        line(416,y-10,650,y-10,'9b5f4b');
      }
      rect(268,266,389,32,'c8b9a1');
      for(const x of [315,368,583]){
        rect(x-2,215,6,65,'654e39');oval(x,215,25,32,'405d48');
        oval(x-6,201,21,22,'719058');oval(x+10,224,17,15,'4a754b');
      }
    }else if(index===1){
      rect(263,80,390,151,'345465');
      for(let i=0;i<12;i++){
        rect(267+i*34,78,5,151,'20333d');
        for(let k=0;k<3;k++)rect(267+i*34,116+k*47,39,5,'ced8d3');
      }
      for(const k of [-1,1]){
        for(let i=0;i<6;i++){
          const t=(i+1)/6;
          const x=456+k*(77+124*t);
          line(x,144-t*71,x,227+t*62,'1e313b',4);
          line(456+77*k,139,x,139-t*56,'f5f1e6',9);
          line(456+77*k,221,x,218+t*73,'688257',15);
        }
      }
      rect(385,170,145,52,'d2d4c8');
      for(let i=0;i<7;i++)rect(390+21*i,173,2,51,'919b98');
      for(let j=0;j<6;j++)rect(442-j*23,226+j*10,31+j*46,11,'c89666');
      for(const k of [-1,1])for(const t of [0,1]){
        const x=456+k*(42+t*74),y=231+33*t;
        oval(x,y,21+19*t,11+7*t,'7e553b');
        oval(x,y-7,21+19*t,7+6*t,'5a8486');
      }
    }else{
      for(let i=0;i<19;i++)line(267+22*i,80,261+22*i,161,'af9e86',3);
      for(let i=0;i<9;i++){
        const u=253+i*48;
        for(let j=0;j<2;j++){
          const y=86+j*35;
          line(u,y,u+24,y+35,'fffbef',3);line(u+24,y+35,u+48,y,'fffbef',3);
          line(u,y+35,u+48,y+35,'fff7ec',2);
          oval(u+24,y+35,3,3,'fffbef');
        }
      }
      rect(266,166,390,126,'88afba');
      for(let i=0;i<12;i++)rect(263+i*35,164,4,131,'406071');
      for(let i=0;i<3;i++)rect(263,169+i*49,399,4,'e6ece6');
      for(const k of [-1,1]){
        const x=456+88*k;
        rect(x-10,193,20,100,'f8f5eb');
        for(const d of [-1,1])line(x,197,x+d*43,156,'f8f5eb',7);
        line(x+36,114,x+36,174,'363c3b');
        oval(x+36,174,12,6,'646964');oval(x+36,178,12,3,'fff7cc');
      }
    }
    c.restore();c.restore();
  }
  function furnishings(m){
    study.lectern(m,null);
    study.schoolClock(m,7.579,-38.231,top+2.655,.212,0);
    m.box('e1e2e3',7.58,-37.981,top+.942,.562,.311,2.391);
    m.box(steel,-3.8,Y,top+.933,.095,7.44,1.869);
    m.box('aacdc1',-3.748,Y,top+.95,.018,7.398,1.827);
    m.box(steel,-3.651,Y,top+.924,.207,7.42,.035);
    study.schoolClock(m,-3.746,Y,top+3.122,.239,H);
    // White projection surface set behind the two meeting greenboards.
    m.box(ink,7.783,Y,top+.851,.077,7.619,2.22);
    m.box('e7e7df',7.727,Y,top+.917,.052,3.714,2.082);
    for(const d of [-1,1]){
      m.box('chalk:1e5349',7.728,Y+2.823*d,top+.917,.056,1.894,2.086);
      m.box('chalk:274e45',7.696,Y+2.823*d,top+.964,.011,1.87,.087);
      m.box(steel,7.674,Y+3.809*d,top+.87,.217,.051,2.203);
      m.box('rubber:424744',7.623,Y+3.746*d,top+1.054,.049,.098,.066);
      m.box('262e34',7.761,Y+d*3.162,top+3.082,.168,.372,.31);
      m.box('perforated:33393f',7.671,Y+d*3.162,top+3.097,.022,.339,.282);
      m.box('metal:878c89',7.518,Y+2.52*d,top+.887,.146,.77,.018);
      m.rod(d>0?'faf9eb':'e6ce8e',[7.477,Y+d*2.42,top+.917],[7.47,Y+d*2.49,top+.917],.011,7);
    }
    for(const h of [.823,3.047]){
      m.box('metal:cfd4d3',7.593,Y,top+h,.288,7.748,.058);
      m.box('metal:697470',7.441,Y,top+h+.016,.027,7.717,.027);
    }
    // Ultra-short-throw optics on a wall arm.
    m.box(steel,7.794,Y,top+3.135,.132,.29,.303);
    m.box('e8e8e2',7.266,Y,top+3.296,1.112,.119,.081);
    m.slab('d5d7d6',6.782,Y,top+3.087,.43,.596,.188,.047);
    for(let i=0;i<13;i++)m.box('69716f',6.562,Y-.137+.023*i,top+3.121,.015,.012,.09);
    m.rod(ink,[6.933,Y,top+3.114],[7.031,Y,top+3.072],.078,14);
    for(const k of [-1,1])m.rod(steel,[6.677,Y+k*.161,top+3.234],[6.713,Y+k*.029,top+3.324],.018,7);
  }
  function leaf(m){
    m.box(steel,0,0,0,.067,1.866,2.147);
    m.box('chalk:134d43',-.034,0,.035,.021,1.791,2.071);
    m.box('metal:e7e8df',-.044,0,.01,.031,1.836,.052);
    for(const k of [-1,1]){
      m.box('metal:737875',-.046,k*.897,.686,.046,.049,.349);
      m.rod(steel,[-.077,k*.895,.716],[-.077,k*.895,1.003],.017,8);
      m.post('rubber:313935',0,k*.649,-.026,.027,.049,8);
    }
  }
  api.projection=function(s,room,dx){
    const saved=s.manager.progress?.rooms?.east?.projection;
    if(saved){room.light=saved.light;room.curtain=saved.curtain}
    room.media=saved?.media||0;
    const q=s.projection={slide:saved?.slide||0,moving:false,open:!!room.media,t:room.media};
    s.atlas.add('buildingStudy',672,378,(c,w,h)=>course(c,w,h,q.slide));
    study.desks(s,room,dx);
    room.projector=[dx+7.699,Y,top+1.955];
    const panel=room.panel=api.rearBoard(s,room,dx,202,saved,{
      name:'buildingStudy',paint(m,name){
        m.sign(name,dx+6.323,Y,top+1.205,.652,.363,H,true);
        m.face('projection:ffffff',dx+7.699,Y,top+.929,3.649,2.052,-H,m.atlas.uv(name));
      }
    });
    const seats=s.seats.filter(t=>t.room==='202');
    study.charging(s,room,seats);
    for(const seat of seats){
      const x=room.projector[0]-seat.x,y=Y-seat.y;
      const left=atan2(x,y+1.8245),right=atan2(x,y-1.8245);
      // Centre the visible arc from this seat, not the wall's midpoint.
      const yaw=(left+right)*.5,pitch=atan2(.745,hypot(x,y));
      seat.lookUp=()=>{
        if(!room.media)return;
        s.manager.orient(s.site.yaw(yaw),pitch);
      };
      const release=seat.stand;
      seat.sit=()=>{
        document.body.classList.add('studySeat','projectionSeat');
        seat.lookUp();
      };
      seat.stand=(...args)=>{
        document.body.classList.remove('studySeat','projectionSeat');
        release(...args);
      };
      seat.screenSpan=()=>room.media&&!seat.charging?right-left+.13:0;
    }
    study.switches(s,room,dx);
    study.curtain(s,room,dx);
    s.part(room,furnishings,[[dx,0,0]]);
    s.solid(dx+6.31,Y,.74,1.681,top,1.13);
    s.solid(dx-3.751,Y,.368,7.416,top,.974);
    s.solid(dx+7.706,Y,.529,7.632,top+.794,2.344);
    const pots=[-1,1].map(k=>[dx+7.123,Y+k*3.851,top,k,.989]);
    s.part(room,F.pot,pots,29);
    for(const [x,y]of pots)s.solid(x,y,.49,.49,top,1.262);
    const boards=q.boards=[-1,1].map(k=>[dx+7.559,Y+k*.936,top+.891]);
    const lens=[dx+7.035,Y,top+3.069,0,1,false];
    s.part(room,leaf,boards,31).moving=true;
    s.part(room,m=>m.rod('lit:caefff',[0,0,0],[.012,0,-.006],.064,14),[lens],24).moving=true;
    function position(){
      const t=q.t*q.t*(3-2*q.t);
      for(const [i,b]of boards.entries())b[1]=Y+(i?1:-1)*(.936+t*1.849);
      room.media=q.t===1?1:0;
      lens[5]=!!room.media;
    }
    position();
    const announce=()=>{
      q.cue={at:s.time,x:dx+7.661,y:Y,z:top+1.941};
      if(panel.source)return s.manager.notify('1-202　放映后墙板书','projector');
      const [name,topic]=slides[q.slide];
      s.manager.notify((q.slide+1)+' / 3　'+name+' · '+topic,'projector');
    };
    const next={label:()=>'下一张 · '+slides[(q.slide+1)%3][0],run(){
      if(q.moving||!q.open)return;
      q.slide=(q.slide+1)%slides.length;
      s.atlas.repaint('buildingStudy');
      s.manager.audio?.switch();announce();s.manager.state.world?.save();
    }};
    function toggle(){
      if(q.moving)return;
      q.open=!q.open;q.moving=true;q.cue=null;
      s.manager.audio?.slide?.();
    }
    const source={label:()=>panel.source?'回到建筑课件':'放映后墙板书',run(){
      if(q.moving)return;
      panel.source=1-panel.source;
      if(!q.open)toggle();
      else{s.manager.audio?.switch();announce();s.manager.state.world?.save()}
    }};
    s.action({hands:true,aimed:true,x:dx+6.137,y:Y,z:top+1.319,r:1.967,priority:.398,
      label:()=>q.open?'关闭投影 · 1-202':'开启投影 · 1-202',enabled:()=>!q.moving,
      get extra(){
        if(q.moving)return null;
        if(panel.source||!q.open&&panel.ink.lines.length)return source;
        return q.open?next:null;
      },run:toggle});
    s.update(dt=>{
      if(!q.moving)return;
      const step=s.manager.reducedMotion?1:dt/.839;
      q.t=q.open?Math.min(1,q.t+step):Math.max(0,q.t-step);
      position();
      if(q.t!==Number(q.open))return;
      q.moving=false;
      if(q.open)announce();
      s.manager.state.world?.save();
    });
    const snapshot=s.snapshot;
    s.snapshot=()=>{
      const data=snapshot();
      if(q.open||q.slide||!room.light||room.targetCurtain()||panel.ink.lines.length||panel.source){
        data.projection={slide:q.slide,media:+q.open,light:room.light,curtain:room.targetCurtain()};
        if(panel.ink.lines.length)data.projection.ink=panel.ink.lines;
        if(panel.source)data.projection.source=1;
      }
      return data;
    };
  };
})();
