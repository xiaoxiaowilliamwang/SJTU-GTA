// The information desk, a small original collection, and the seat/loan kiosks.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background,plaque},fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2,g=.541;
  const oak='oak:c78f56',gold='metal:b89c6e',ink='metal:253741',stone='marble:e7e2d6';
  function service(s,z){
    // A full-height pier, two short returns and the lower help counter
    // meet at different offsets. Keep their footprints distinct.
    s.solid(46.55,5.39,1.813,3.46,g,3.726);
    s.block(47.455,3.811,49.25,7.155,g,1.161);
    s.block(45.765,7.119,49.25,17.55,g,1.088);
    s.part(z,m=>{
      m.box('bda481',48.91,10.71,g, .54,13.79,4.166);
      m.box('oak:c8965f',47.424,10.64,4.218,3.35,13.582,.521);
      m.box('light:ffe4a1',46.119,10.67,4.183,.196,13.47,.047);
      m.box('oak:754830',45.816,10.645,4.03,.118,13.661,.548);
      m.box('metal:b7895a',45.795,10.645,4.011,.147,13.661,.023);
      m.face('letter:5e463b',45.683,11.23,3.948,3.691,.556,-H,m.atlas.uv('libService'));
      m.box('marble:ded6c4',46.55,5.39,g,1.813,3.46,3.726);
      for(const [x,y,w] of [[48.339,3.889,1.764],[47.899,17.454,2.585]]){
        m.box('oak:ab7349',x,y,g,w,.141,1.117);
        m.box(stone,x,y,g+1.112,w,.178,.047);
        for(const h of [.086,1.063])m.box(gold,x,y,g+h,w,.156,.018);
      }
      m.face('letter:51453e',45.632,5.445,g+1.014,3.307,2.637,-H,m.atlas.uv('libValues'));
      m.box('oak:e8be80',47.659,11.96,4.131,2.169,9.839,.051);
      for(let j=0;j<6;j++){
        for(const y of [7.734,11.507,12.27,13.007,16.763]){
          const v=g+.594*j+.104;
          m.box(j%3===0?'oak:c6915d':'oak:ca9968',48.371,y,v,.468,.731,.583);
        }
      }
      // Recessed vitrines with individual warm strips and a small
      // selection of outward facing volumes. Leave the centre timbered.
      for(const center of [9.468,15.057]){
        for(let i=0;i<=5;i++){
          const y=center+(i-2.5)*.584;
          m.box('oak:e1b37b',48.384,y,g,.555,.038,3.598);
        }
        for(let j=0;j<6;j++){
          const h=g+.424+j*.594;
          m.box('oak:deb27b',48.351,center,h,.592,2.948,.046);
          m.box('light:ffdfa4',48.122,center,h-.032,.053,2.91,.034);
          if(j<1||j>=5)continue;
          for(let k=0;k<5;k++){
            const y=center+(k-2)*.584;
            m.box('oak:bd8d57',48.609,y,h+.048,.029,.548,.551);
            if((k+3*j+(center>12?2:0))%5>1)continue;
            const key=['lake','light','tree'][(k+j+(center>12?1:0))%3];
            m.box('paper:e6d4ad',48.314,y,h+.047,.049,.212,.294);
            m.sign(key,48.287,y,h+.047,.212,.294,-H);
            m.box(gold,48.276,y,h+.047,.024,.224,.032);
          }
        }
      }
      for(let j=0;j<4;j++){
        const x=46.381+j*.506;
        m.box('oak:734729',x,11.911,4.058,.118,9.774,.077);
        m.box('metal:e2c487',x,11.911,4.038,.069,9.773,.021);
      }
      for(let i=0;i<10;i++){
        const y=7.819+i*.926;
        m.post('light:fff0d5',47.447,y,4.189,.122,.049,12);
        if(i%3===1)m.box('oak:895328',47.495,y,4.166,3.02,.085,.103);
      }
      // Continuous stone front and a lower counter for accessible service.
      m.box(gold,46.293,11.932,g,.645,10.06,.169);
      m.slab(stone,46.255,11.95,g+.109,.813,9.995,.924,.094);
      m.slab('marble:f5eedc',46.219,11.942,g+1.01,.893,10.118,.074,.099);
      m.box(stone,46.214,7.166,g,.822,1.288,.788);
      m.slab(stone,46.222,17.142,g,.967,.868,.772,.115);
      m.box('lit:ffd896',45.84,12.019,g+.146,.024,9.818,.019);
      m.box(oak,46.791,11.882,g+.684,.454,9.884,.075);
      m.contact(46.09,11.702,g+.008,2.48,13.5,.719);
      for(const y of [9.069,11.631,15.018]){
        m.box(ink,46.644,y,g+.828,.096,.074,.384);
        m.box(ink,46.632,y,g+1.127,.104,.589,.362);
        m.box('999187',46.576,y,g+1.289,.013,.105,.023);
        m.box('eef2ee',46.689,y,g+1.14,.009,.528,.299);
        m.box('stone:f4f2d9',46.119,y-.63,g+1.088,.161,.288,.156);
        m.box(gold,46.033,y-.63,g+1.124,.011,.264,.035);
      }
    });
    s.part(z,F.pot,[[46.31,16.441,g+1.089,0,.411],[47.918,7.78,g,1,.849],[45.29,17.712,g,1,.9]],39);
    s.solid(45.29,17.71,.478,.478,g,1.391);
    for(const [i,y] of [8.656,14.606].entries()){
      api.people.person(s,{x:47.057,y,z:g,yaw:-H-.076,variant:i?5:2,color:i?'#44636b':'#3a445c'});
      s.action({hands:true,x:45.691,y,z:g+1.22,r:2.3,label:i?'咨询阅览区':'咨询借还书',run(){
        s.manager.notify(i?'“往西走上楼，花园旁边就是阅览区。座位屏在这里。”':
          '“新书在展架上，选好后到右边的自助机办理借阅。”');
      }});
    }
  }

  function machine(m,screen){
    m.slab('metal:465156',0,.148,0,.931,.626,.137,.087);
    m.slab('e3e4de',0,.145,.116,.792,.551,.886,.077);
    m.slab('metal:485965',0,.019,.886,1.126,.797,.111,.077);
    m.slab('253440',0,-.084,.991,.793,.453,.018,.033);
    m.slab('b9c4c2',0,.293,.903,1.079,.228,1.164,.074);
    m.box(ink,0,.14,1.206,.958,.14,.727);
    m.sign(screen,0,.066,1.25,.883,.633,0,true);
    m.box('414c4f',0,.016,.596,.475,.128,.093);
    m.box('212f32',0,-.141,.662,.314,.02,.117);
    m.box('lit:4be4bf',.332,-.135,.68,.049,.021,.022);
    m.box('lit:a3e3c5',0,-.384,.931,.512,.009,.018);
    for(const k of [-1,1]){
      m.box('metal:a1a9b1',.548*k,.083,0,.146,.642,1.024);
      m.box('metal:637179',.579*k,.122,1.024,.065,.576,.052);
      m.box('light:bbfbef',.548*k,-.242,.802,.017,.013,.148);
    }
    m.contact(0,.047,.004,2.251,1.392,.722);
  }
  function diagram(c,x,y,w,h,index){
    const dark=['20485a','35503c','8e4834'][index],pale=['92c2c8','97bc8a','dfa069'][index];
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    c.fillStyle='#'+pale;c.fillRect(0,0,w,h);
    if(!index){
      c.fillStyle='#ece5c5';c.beginPath();c.arc(w*.66,h*.298,h*.162,0,PI*2);c.fill();
      for(let j=0;j<5;j++){
        c.strokeStyle='#'+dark;c.lineWidth=h*.036;
        c.beginPath();c.arc(w*.5,h*1.21,w*(.438+j*.072),PI,2*PI);c.stroke();
      }
      for(let i=0;i<7;i++){
        c.fillStyle='#bde1d7';c.fillRect(0,h*(.765+.041*i),w,h*.017);
      }
    }else if(index===1){
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        c.fillStyle=['#355c41','#477c58','#e4dba4'][(i+j*2)%3];c.beginPath();
        c.ellipse(w*(.195+.307*j)+w*.09*sin(i*PI*.5),h*(.14+i*.149),w*.126,h*.071,.57*(i%2?1:-1),0,PI*2);c.fill();
      }
    }else{
      for(let j=0;j<7;j++){
        c.fillStyle=j%2?'#e7e1bf':'#8e4331';c.fillRect(w*j/7,h*(.382-.043*j),w*.13,h);
      }
      c.fillStyle='#412f3a';c.fillRect(0,h*.66,w,h*.05);
    }
    c.restore();
  }
  const {illustration:illustrate}=api.plates;
  function cover(s,key){
    const book=WorldConfig.library[key];
    s.atlas.add(key,196,276,(c,w,h)=>{
      background(c,w,h,book.color);
      text(c,'SJTU  |  FIELD NOTES     '+book.number,16,26,11,'f1e3c7',600);
      text(c,book.title,15,72,26,'fffae9',600,'left',w-23);
      illustrate(c,14,111,w-29,132,key);
      text(c,'闵 行　 /　 校 园 札 记',16,261,11,'e8e6df',500);
      c.fillStyle='#e6c58b';c.fillRect(4,0,3,h);
    });
  }
  function availability(s,c,w,h){
    background(c,w,h,'173834');
    const seats=s.seats.filter(t=>t.room==='north'||t.room==='south');
    const total=seats.filter(t=>!t.owner).length;
    text(c,'阅览区　2F',23,51,41,'eff7eb');
    text(c,'长桌空座 '+total+' / '+seats.length,w-22,51,32,'95e9c7',600,'right');
    for(const [row,key] of ['north','south'].entries()){
      const y=142+row*109;
      text(c,row?'南区 S':'北区 N',21,y,25,'d9ede3');
      for(const [i,seat] of seats.filter(t=>t.room===key).entries()){
        const x=130+Math.floor(i/8)*127+(i%4)*26;
        const v=y-32+31*(Math.floor(i/4)%2);
        c.fillStyle=seat.owner==null?'#69deb3':seat.owner==='player'?'#ffd36d':'#536e6e';
        c.fillRect(x,v,22,26);
        text(c,seat.id.slice(-2),x+11,v+14,13,seat.owner?'ffffff':'11322b',500,'center');
      }
    }
    const windowSeats=s.seats.filter(t=>t.room==='window');
    text(c,'临窗沙发　'+windowSeats.filter(t=>!t.owner).length+' / '+windowSeats.length,22,h-37,24,'95e9c7',600);
    const media=s.seats.filter(t=>t.room==='media');
    text(c,'全媒体桌 '+media.filter(t=>!t.owner).length+' / '+media.length,w-22,h-37,24,'95e9c7',600,'right');
  }

  function machineScreens(s,bag){
    const catalog=WorldConfig.library;
    s.atlas.add('loans',550,394,(c,w,h)=>{
      const ticket=bag.library,book=catalog[ticket?.id];
      background(c,w,h,'15313e');
      text(c,'自助借还',28,53,41,'faf0ca');
      text(c,'MAIN LIBRARY',w-27,53,20,'b5d0d4',500,'right');
      c.fillStyle='#335461';c.fillRect(26,98,w-52,2);
      if(book){
        illustrate(c,34,134,135,166,ticket.id);
        text(c,ticket.borrowed?'已借阅':'已识别图书',199,157,26,'8fdfc8');
        text(c,'《'+book.title+'》',189,218,32,'fff8ee',600,'left',339);
        text(c,ticket.borrowed?'办理归还':'确认借阅',199,277,23,'a7c7cc',500);
      }else{
        text(c,'请先选择一本图书',33,165,39,'eff3dc');
        text(c,'左侧新书展架　/　本机选书',34,228,28,'98d6ce',500);
      }
      c.fillStyle='#217868';c.fillRect(0,h-67,w,68);
      text(c,'交大校园卡　·　已连接',29,h-34,23,'ffffff',600);
    });
    s.atlas.add('libSeats',530,373,(c,w,h)=>availability(s,c,w,h));
    plaque(s.atlas,'libLaunch','校园札记 · 新书展','NEW ARRIVALS  /  FIELD NOTES','01','79432e');
  }
  function shelf(s,z,keys,bag,choose){
    // Each title is a physical copy. A gap on the shelf follows that copy
    // through the scanner, reading area, the inventory and a saved session.
    const x=35.731,y=11.374;
    s.part(z,m=>{
      m.slab(oak,x,y,g,3.323,.811,.221,.075);
      m.slab('oak:835534',x,y+.092,g+.208,3.168,.533,1.244,.027);
      for(const h of [.401,.72,1.434])m.slab(oak,x,y-.013,g+h,3.399,.81,.062,.027);
      m.box('e4d0a5',x,y+.032,g+1.487,3.063,.128,.549);
      m.sign('libLaunch',x,y-.036,g+1.504,1.847,.497);
      m.contact(x,y,g+.016,5.049,1.57,.69);
      for(let i=0;i<57;i++){
        const u=x-1.437+.051*i;
        m.box(['46505d','a4723f','dbc7a4','715953','466e71','ecdfcc'][(i*13+i%5*3)%6],
          u,y-.282,g+.456,.049,.206,.185+.054*sin(i*3));
        m.box('e3ddc9',u,y-.39,g+.501,.039,.011,.018);
      }
    });
    s.solid(x,y,3.371,.831,g,2.017);
    for(const [i,id]of keys.entries()){
      const u=x+(i-1)*1.023;
      const pose=[u,y-.334,g+.787,0,1,bag.library?.id!==id];
      s.part(z,m=>{
        m.slab('paper:efe5cc',0,.006,.006,.278,.061,.392,.011);
        m.box(catalogColor(id),0,0,.004,.287,.074,.391);
        m.sign(id,0,-.039,.003,.289,.393);
      },[pose],35);
      s.part(z,m=>{
        m.box(gold,u,y-.242,g+.789,.306,.031,.296);
        m.box('metal:7f592c',u,y-.388,g+.782,.318,.033,.039);
        m.box('eeeadd',u,y-.435,g+.729,.31,.014,.047);
      });
      s.action({hands:true,x:u,y:y-.468,z:g+1.015,r:1.77,facing:.35,
        label:()=>bag.library?.id===id?'放回《'+WorldConfig.library[id].title+'》':'拿起《'+WorldConfig.library[id].title+'》',
        enabled:()=>!bag.library?.borrowed,run:()=>choose(bag.library?.id===id?null:id)});
      s.update(()=>{pose[5]=bag.library?.id!==id});
    }
  }
  function catalogColor(id){return WorldConfig.library[id].color}
  api.libraryBooks=function(s,z){
    const {manager}=s,bag=manager.progress||manager,books=WorldConfig.library,keys=Object.keys(books);
    machineScreens(s,bag);
    const lobby=keys.filter(id=>!books[id].wall);
    lobby.forEach(key=>cover(s,key));
    api.libraryGuides.covers(s);
    service(s,z);
    const loan=41.974,free=39.988,y=10.39;
    for(const [x,id] of [[loan,'loans'],[free,'libSeats']]){
      s.part(z,m=>machine(m,id),[[x,y,g]],48);
      s.solid(x,y,1.314,.809,g,2.083);
    }
    function change(message){
      s.atlas.repaint('loans');
      manager.audio?.switch();
      manager.notify(message,'libraryLoan');
      manager.state.world?.save();
    }
    function choose(id){
      if(bag.library?.borrowed)return;
      if(!id){delete bag.library;change('已放回展架');return}
      bag.library={id,page:0,borrowed:false};
      change('已选《'+books[id].title+'》 · '+(books[id].wall?'按 M 找借还书，可在馆内试读':'请在右侧自助机确认借阅'));
    }
    shelf(s,z,lobby,bag,choose);
    api.libraryDisplay(s,z,bag,choose);
    api.libraryExhibit(s,z,bag,choose);
    s.action({hands:true,x:loan,y:y-.43,z:g+1.215,r:1.981,
      label:()=>!bag.library?'自助选书':(bag.library.borrowed?'归还':'确认借阅')+'《'+books[bag.library.id].title+'》',
      extra:{label:()=>bag.library?.borrowed?'查看借阅记录':'换一本书',run(){
        const ticket=bag.library;
        if(ticket?.borrowed){
          manager.notify('《'+books[ticket.id].title+'》　已读至第 '+(ticket.page+1)+' 节');
          return;
        }
        choose(keys[(keys.indexOf(ticket?.id)+1)%keys.length]);
      }},
      run(){
        const ticket=bag.library;
        if(!ticket){choose(keys[0]);return}
        const title='《'+books[ticket.id].title+'》';
        if(ticket.borrowed){
          delete bag.library;
          change('已归还'+title+' · 图书已重新上架');
        }else{
          ticket.borrowed=true;
          change('已借阅'+title+' · 上二楼找座位阅读');
        }
      }});
    s.action({hands:true,x:free,y:y-.432,z:g+1.23,r:1.892,label:'查询二楼空座',run(){
      const detail=['north','south'].map((k,i)=>{
        const free=s.seats.filter(t=>t.room===k&&!t.owner);
        return (i?'南区 ':'北区 ')+(free.length?free.length+' 个 · '+free[0].id+' 起':'已满');
      });
      const windowSeats=s.seats.filter(t=>t.room==='window'&&!t.owner);
      detail.push('临窗沙发 '+(windowSeats.length?windowSeats.map(t=>t.id).join(' / '):'已满'));
      const media=s.seats.filter(t=>t.room==='media'&&!t.owner);
      detail.push('全媒体桌 '+(media.length?media.map(t=>t.id).join(' / '):'已满'));
      manager.notify(detail.join('　'));manager.audio?.switch();
    }});
    s.atlas.add('scan',148,202,(c,w,h)=>{
      const id=bag.library?.id||keys[0];
      const src=s.atlas.panels.get(id);
      c.drawImage(s.atlas.canvas,src.x,src.y,src.w,src.h,0,0,w,h);
    });
    const scan=[loan,y-.087,g+1.014,0,1,false];
    s.part(z,m=>{
      m.slab('104854',0,0,0,.201,.272,.041,.009);
      m.slab('f7e9d3',.003,0,.005,.201,.262,.031,.009);
      m.sheet('scan',0,0,.043,.201,.272);
    },[scan],15);
    let id,wasInside=false;
    s.update(()=>{
      if(wasInside&&!s.inside&&bag.library&&!bag.library.borrowed){
        delete bag.library;
        change('未借阅的图书已放回主馆展架');
      }
      wasInside=s.inside;
      if(id!==bag.library?.id){id=bag.library?.id;s.atlas.repaint('scan')}
      scan[5]=!!id&&Math.hypot(s.viewer.x-loan,s.viewer.y-y)<2.475&&s.viewer.z<1.66;
    });
  };
  api.bookArt={diagram,illustrate,cover};
})();
