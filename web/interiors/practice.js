// A spiral workbook at the student's desk. Its three problems use the same
// diagrams and values as the lectern. The page is drawn in the site's atlas.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {sin,cos,PI,atan2,tan,abs,max,min}=Math;
  const ink='213b4a',blue='235783',red='963442',green='116251';
  const paperWidth=.225,paperDepth=.254,surface=.0148;
  const W=574,H=648,row=309,gap=70;
  const exercises=[
    {title:'湖畔的坐标',lines:['x = 4 cos t，y = 2 sin t','当 t = π/2，点 P 在哪里？'],
     answers:['( 4, 0 )','( 0, 2 )','( −4, 0 )'],right:1,
     hint:'先找正北方向，再读纵坐标。',reason:'cos (π/2) = 0，sin (π/2) = 1。'},
    {title:'桥与最短路',lines:['数字代表各段的长度。','从 A 到 D 最短要走多远？'],
     answers:['8','11','10'],right:2,
     hint:'沿两条路分别相加，再比较。',reason:'经 B 是 6 + 5，经 C 是 3 + 7。'},
    {title:'交点与切线',lines:['点 P 处，半径斜率为 1。','过 P 的切线斜率是多少？'],
     answers:['−1','0','1'],right:0,
     hint:'看看切线与半径的夹角。',reason:'切线垂直于半径，斜率乘积为 −1。'}
  ];
  function diagram(c,index,solved){
    c.save();c.translate(463,194);
    const path=(points,color=ink,n=3)=>{
      c.beginPath();c.strokeStyle='#'+color;c.lineWidth=n;
      for(const [i,p] of points.entries())i?c.lineTo(...p):c.moveTo(...p);
      c.stroke();
    };
    const mark=(x,y,t,dx=0,dy=-16)=>{
      c.fillStyle='#'+red;c.beginPath();c.arc(x,y,4.7,0,2*PI);c.fill();
      text(c,t,x+dx,y+dy,20,red,650,'center');
    };
    if(index===1){
      const A=[-68,0],B=[0,-48],C=[-13,48],D=[66,0];
      path([A,B,D],blue);
      path([A,C,D],solved?green:blue,solved?5:3);
      mark(...A,'A',-13,0);mark(...B,'B');mark(...C,'C',0,16);mark(...D,'D',13,0);
      for(const [t,x,y] of [['6',-43,-39],['5',40,-39],['3',-47,40],['7',36,39]])text(c,t,x,y,20,ink,600,'center');
    }else{
      path([[-76,0],[78,0]],'7d9da9',1.8);path([[0,66],[0,-68]],'7d9da9',1.8);
      c.lineWidth=3;c.strokeStyle='#'+green;c.beginPath();c.ellipse(0,0,index?50:69,index?50:36,0,0,2*PI);c.stroke();
      if(index===2){
        path([[0,0],[35.36,-35.36]],blue);
        path([[-1,-71.71],[73,2.29]],red);
        if(solved)path([[25,-25],[15,-35],[25,-45]],red,2.3);
        mark(35.36,-35.36,'P',19,-8);
      }else{
        mark(69,0,'4',5,17);mark(0,-36,'2',-13,-9);
        if(solved){path([[0,0],[0,-36]],blue,3);mark(0,-36,'P',17,-10)}
      }
    }
    c.restore();
  }
  function paint(c,w,h,book){
    const {page,choice,checked,marks}=book,task=exercises[page];
    const solved=checked&&choice===task.right;
    background(c,w,h,'fffaed');
    c.fillStyle='#b5cfda68';
    for(let y=79;y<h-15;y+=23)c.fillRect(36,y,w-60,1.4);
    c.fillStyle='#ae465461';c.fillRect(50,0,1.9,h);
    c.fillStyle='#90323d';c.fillRect(66,65,w-97,3);
    text(c,'东中院   /   1-201',68,38,22,red,700);
    text(c,'校园几何    0'+(page+1)+' / 03',w-34,38,21,red,650,'right');
    c.save();c.translate(69,101);c.rotate(-.018);
    c.fillStyle='#f9df7cb5';c.fillRect(-3,-3,224,21);
    text(c,task.title,0,0,36,ink,800);c.restore();
    for(const [j,line] of task.lines.entries())text(c,line,68,165+j*44,25,ink,580,'left',305);
    diagram(c,page,solved);
    for(const [i,answer] of task.answers.entries()){
      const y=row+gap*i,on=i===choice,color=on?(checked?solved?green:red:blue):ink;
      if(on){
        c.fillStyle=checked?solved?'#cbe6d7':'#f8dfd7':'#d6e8f4';
        c.fillRect(66,y-29,w-99,57);
        c.fillStyle='#'+color;c.fillRect(66,y-29,6,57);
      }
      text(c,'ABC'[i],99,y,26,color,700,'center');
      if(on){
        c.strokeStyle='#'+color;c.lineWidth=2.65;c.beginPath();
        c.ellipse(100,y,21,20,-.22,0,PI*2);c.stroke();
      }
      text(c,answer,145,y,29,color,650);
    }
    if(solved&&book.round===7){
      c.save();
      c.translate(430,task.right===2?row:row+gap*2);c.rotate(-.145);
      c.globalAlpha=.84;c.lineWidth=3;c.strokeStyle='#'+red;
      c.strokeRect(-85,-28,170,56);c.lineWidth=1.5;c.strokeRect(-79,-22,158,44);
      text(c,'研 习 完 成',0,0,29,red,780,'center');
      c.restore();
    }
    c.save();c.translate(67,515);c.rotate(-.012);
    c.fillStyle='#45391a2a';c.fillRect(2,4,476,105);
    c.fillStyle='#fdefb1';c.fillRect(0,0,476,105);
    c.fillStyle='#e6c3777d';c.fillRect(192,-8,92,19);
    text(c,checked?(solved?'答对了':'再想一想'):'随堂笔记',17,29,24,checked&&!solved?red:green,750);
    text(c,'已掌握   '+count(marks)+' / 3',458,29,20,'765c38',600,'right');
    text(c,checked?(solved?task.reason:task.hint):'选出一个答案，再核对解题思路。',17,72,23,ink,550,'left',444);
    c.restore();
  }
  function notebook(m){
    m.contact(0,0,-.001,.431,.457,.42);
    m.slab('leather:27525c',0,0,0,.234,.266,.006,.007);
    m.slab('paper:d9d1b8',0,.001,.006,.227,.257,.007,.004);
    m.box('paper:fdf3da',0,0,.013,.226,.255,.0016);
    m.sheet('practice',0,0,surface,paperWidth,paperDepth);
    for(const [j,color] of ['b34255','499781','d7a333'].entries())
      m.box('paper:'+color,.115,.086-j*.042,.01,.027,.028,.0012);
    for(let i=0;i<15;i++){
      const y=.113-.0161*i;
      m.post('484337',-.106,y,.0149,.0021,.0004,8);
      const p=k=>[-.114+.008*cos(PI*k/7),y,.0146+.0067*sin(PI*k/7)];
      for(let j=0;j<7;j++)m.rod('metal:6d7273',p(j),p(j+1),.00097,6);
    }
  }
  // Times, ink vertices and the physical nib all follow the same pen path.
  // Coordinates are relative to the printed centre line of the chosen answer.
  function stroke(points,color){
    const moves=[];
    let prev;
    for(const [u,v,end,draw=true] of points){
      const p={x:(u/W-.5)*paperWidth,y:-v*paperDepth/H,end};
      if(prev)moves.push({a:prev,b:p,draw,start:prev.end,end});
      prev=p;
    }
    return {moves,color};
  }
  const strokes=[
    stroke([[487,-15,0],[517,15,.136],[518,-14,.21,false],[486,14,.35]],red),
    stroke([[480,-1,0],[494,12,.084],[525,-17,.225]],green)
  ];
  function writing(s,zone,book,poses){
    const pose=()=>[0,0,0,0,1,false];
    const nib=pose(),shadow=pose(),ink=strokes.map(pose);
    const rows=Array.from({length:3},(_,i)=>paperDepth*(.5-(row+i*gap)/H));
    shadow.surface=new Float32Array([0,0,1,0]);
    const hand=s.part(zone,api.practiceHand,[nib],3);
    hand.moving=true;
    const contact=s.part(zone,m=>{
      const clip=[paperWidth*.5,paperDepth*.5];
      m.contact(.063,-.065,-.0009,.135,.207,.5,.52,[.327,.254]);
      m.contact(.061,-.056,surface-.0015,.138,.193,.32,.5,clip);
      m.contact(.023,-.027,surface-.0015,.088,.094,.47,.5,clip);
      m.contact(.003,-.004,surface-.0015,.018,.023,.71,.5,[-clip[0],clip[1]]);
    },[shadow],3);
    contact.moving=contact.contactFrame=true;
    strokes.forEach((program,i)=>{
      s.part(zone,m=>api.handwriting.geometry(m,program,0,.00105,program.color),[ink[i]],3).moving=true;
    });
    const smooth=t=>t*t*(3-2*t);
    let u=0,v=0,z=0,start=0,mark=-1,from;
    function hover(){
      u=.123;v=rows[book.choice];z=.017;mark=-1;
      for(const t of ink)t[5]=false;
    }
    function place(a,x,y,h){
      const [X,Y,Z,angle]=poses[0],c=cos(angle),b=sin(angle);
      a[0]=X+x*c-y*b;a[1]=Y+y*c+x*b;a[2]=Z+h;a[3]=angle;a[5]=true;
    }
    function sample(dt){
      if(!book.active)return;
      const still=s.manager.reducedMotion,target=rows[book.choice];
      if(mark<0){
        const k=still?1:1-Math.exp(-23*dt);
        v+=(target-v)*k;u+=(.123-u)*k;z+=(.017-z)*k;
      }else{
        const {moves}=strokes[mark],first=moves[0].a,last=moves.at(-1);
        const t=still?1:s.time-start-.129;
        place(ink[mark],0,target,surface+.00042);
        ink[mark].written=t;
        if(t<0){
          const k=smooth(max(0,1+t/.129));
          u=from[0]*(1-k)+first.x*k;
          v=from[1]*(1-k)+(first.y+target)*k;
          z=from[2]*(1-k)+.004*sin(k*PI);
        }else if(t>=last.end){
          const k=smooth(min(1,(t-last.end)/.211));
          u=last.b.x*(1-k)+.123*k;
          v=last.b.y*(1-k)+target;
          z=.017*k+.005*sin(k*PI);
        }else{
          const m=moves.find(m=>t<=m.end),k=(t-m.start)/(m.end-m.start);
          u=m.a.x+(m.b.x-m.a.x)*k;v=m.a.y+(m.b.y-m.a.y)*k+target;
          z=m.draw?0:.005*sin(k*PI);
        }
      }
      place(nib,u,v,surface+.00048+z);
      place(shadow,u,v,0);
      shadow.lift=z;shadow.surface[0]=u;shadow.surface[1]=v;
    }
    s.update(sample);
    return {
      open(){hover();sample(0)},
      clear(){mark=-1;for(const t of ink)t[5]=false},
      submit(ok){from=[u,v,z];mark=+ok;start=s.time;sample(0)},
      close(){hover();shadow[5]=nib[5]=false}
    };
  }
  // Fold-out reading lamp. The emitter and the light share desk coordinates.
  const emitter=[-.063,.069,.298];
  function readingLight(m){
    m.contact(-.158,.079,-.001,.136,.102,.58);
    m.slab('rubber:354948',-.158,.079,.001,.071,.049,.013,.009);
    m.slab('metal:91a7a8',-.158,.079,.014,.066,.045,.003,.008);
    m.post('rubber:294444',-.18,.079,.017,.008,.021);
    m.post('lit:ffdb84',-.137,.079,.017,.0028,.0013);
    for(let j=0;j<3;j++)m.box('rubber:394a4e',-.151-j*.003,.079,.017,.001,.011,.001);
    const points=[[-.18,.079,.037],[-.187,.085,.16],[-.119,.069,.298],[-.063,.069,.305]];
    for(let i=1;i<points.length;i++){
      m.rod('metal:486366',points[i-1],points[i],.0042,10);
      m.oval('rubber:283837',...points[i],.006,.006,.006);
    }
    m.slab('metal:94a2a3',emitter[0],emitter[1],emitter[2],.097,.024,.012,.007);
    m.slab('lit:ffde9e',emitter[0],emitter[1],emitter[2]-.002,.088,.017,.003,.005);
  }
  function count(bits){return (bits&1)+((bits>>1)&1)+((bits>>2)&1)}
  api.practice=function(s,zone){
    const manager=s.manager,poses=[],lights=[];
    const book=s.practice={
      active:false,page:0,checked:false,choice:0,
      marks:manager.progress?.rooms?.east?.exercises??manager.exercises??0,
      label:()=>book.active?'收起练习册':'课堂练习 · '+count(book.marks)+'/3',
      toggle(){
        if(book.active){close();return}
        const seat=s.seated;
        if(seat?.room!=='201')return;
        manager.stop();
        s.transition(.36);
        book.active=true;book.page=s.lesson;
        book.round=book.marks===7?0:book.marks;
        while(book.round&(1<<book.page))book.page=(book.page+1)%3;
        if(seat.script)seat.script.page[5]=false;
        const a=-seat.yaw;
        poses.push([...seat.desk,a]);
        if(!zone.light){
          lights.push(poses[0]);
          const [x,y,z]=seat.desk,[u,v,h]=emitter;
          s.taskLight=[x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),z+h,1.09];
        }
        document.body.classList.add('practicing');
        reset();hand.open();
      },
      submit(){
        if(!book.active)return;
        if(book.checked){
          if(!correct()){book.checked=false;hand.clear();repaint();return}
          if(book.round===7){close();return}
          do{book.page=(book.page+1)%3}while(book.round&(1<<book.page));
          reset();return;
        }
        book.checked=true;
        if(correct())book.round|=1<<book.page;
        if(correct()&&!(book.marks&(1<<book.page))){
          book.marks|=1<<book.page;
          if(manager.state.world)manager.state.world.save();
          else manager.exercises=book.marks;
        }
        hand.submit(correct());
        manager.audio?.pencil?.(correct());
        repaint();
      },
      primary(){
        let label='确认 '+('ABC'[book.choice]);
        if(book.checked)label=!correct()?'再试一次':book.round===7?'完成自习':'下一题';
        return {label,run:book.submit};
      },
      secondary(){
        if(book.checked&&correct())return;
        return {label:'换答案',run:()=>choose((book.choice+1)%3)};
      },
      key(code,repeat){
        if(!book.active)return false;
        let i;
        if(/^(Digit|Numpad)[1-3]$/.test(code))i=+code.at(-1)-1;
        else if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code))i=(book.choice+1)%3;
        else if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(code))i=(book.choice+2)%3;
        else return false;
        if(!repeat)choose(i);
        return true;
      },
      point(clientX,clientY){
        // Intersect the camera ray with the actual desktop. A tap on a
        // printed answer changes the selection, never submits or fires.
        if(!book.active||s.ease)return;
        const {fov,pitch,z}=manager.state.camera;
        const fy=tan(fov/2),x=(2*clientX-innerWidth)/innerHeight*fy;
        const y=(1-2*clientY/innerHeight)*fy;
        const dist=(poses[0][2]+surface-z)/(sin(pitch)+cos(pitch)*y);
        const u=x*dist,v=dist*(cos(pitch)-sin(pitch)*y)-.121;
        const px=(u/paperWidth+.5)*W,py=(.5-v/paperDepth)*H;
        const i=Math.round((py-row)/gap);
        if(i>=0&&i<3&&px>52&&px<W-17&&abs(py-row-gap*i)<gap*.5)choose(i);
      }
    };
    function correct(){return book.choice===exercises[book.page].right}
    function choose(i){
      if(book.checked&&correct()||i===book.choice)return;
      book.choice=i;book.checked=false;hand.clear();repaint();manager.audio?.switch?.();
    }
    function repaint(){s.atlas.repaint('practice')}
    function reset(){
      book.choice=0;book.checked=false;hand.clear();
      repaint();manager.audio?.page?.();
    }
    function close(leaving=false){
      if(!book.active)return;
      if(s.seated?.script)s.seated.script.page[5]=true;
      if(!leaving)s.transition(.292);
      book.active=false;hand.close();
      poses.length=lights.length=0;s.taskLight=null;
      document.body.classList.remove('practicing');
      if(!leaving)manager.audio?.page?.();
    }
    for(const seat of s.seats.filter(t=>t.room==='201')){
      const onStand=seat.stand;
      seat.sit=()=>document.body.classList.add('studySeat');
      seat.stand=(...args)=>{
        close(true);
        document.body.classList.remove('studySeat');
        if(seat.script)seat.script.page[5]=true;
        onStand?.(...args);
      };
    }
    const snapshot=s.snapshot;
    s.snapshot=()=>({...snapshot(),...(book.marks?{exercises:book.marks}:{})});
    s.atlas.add('practice',W,H,(c,w,h)=>paint(c,w,h,book));
    s.part(zone,notebook,poses,5).moving=true;
    s.part(zone,readingLight,lights,3.5).moving=true;
    const hand=writing(s,zone,book,poses);
    const adjust=s.adjustView;
    s.adjustView=camera=>{
      adjust?.(camera);
      if(!book.active)return;
      const [x,y,z]=poses[0],a=s.seated.yaw;
      const p=s.site.world(x-.121*sin(a),y-.121*cos(a),z+surface+.399);
      camera.x=p.x;camera.y=p.y;camera.z=p.z;
      camera.yaw=s.site.yaw(a);
      const short=innerHeight<=510;
      camera.pitch=-atan2(.399,.121)-(short?.037:.019);
      camera.fov=2*Math.atan(max(short?.427:.388,.317*innerHeight/innerWidth, .32+35/innerHeight));
    };
  };
})();
