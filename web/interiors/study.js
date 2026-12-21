// Furniture and teaching equipment shared by the playable study spaces.
'use strict';
(() => {
  const api=window.SJTUInteriors, {art,fixtures:F}=api;
  const {background,text}=art;
  const {PI,sin,cos}=Math,half=PI/2;
  const metal='metal:acb1b6',chrome='metal:c6c8ca',dark='metal:33393f',rubber='rubber:292e32';
  const top=4.10,Y=-42.48;
  // Focus the nearest front display when the lecturer changes slides.
  function screenCue(s){return {at:s.time,x:7.671,y:Y,z:top+2.305,offset:3.405}}
  const lessons=['湖畔的坐标','桥与最短路','交点与切线'];
  function chair(m,far=false){
    // A compound-curved moulded back. Cross sections taper above the
    // lumbar support and round into the top edge, leaving the original
    // seat and clearance under the desk unchanged.
    const facets=far?4:7,count=far?4:8;
    const pp='77787b',edge='98999a';
    m.slab('575c5e',0,0,.404,.431,.474,.042,.085,0,.004,far?1:3);
    m.slab('898a89',.003,0,.435,.443,.471,.032,.084,0,.012,far?1:5);
    const rings=far?[[.503,.177],[.549,.212],[.796,.233],[.833,.214],[.853,.163]]:
      [[.503,.166],[.513,.196],[.536,.211],[.603,.221],
      [.704,.23],[.797,.234],[.824,.226],[.844,.204],[.853,.162]];
    const p=(u,[z,w],offset)=>{
      const h=(z-.503)/.35,bow=.028+.034*h;
      return [-.211-.067*h+.015*sin(PI*h)+bow*u*u+offset,u*w,z-.009*u*u];
    };
    for(let i=0;i<count;i++){
      const a=i*2/count-1,b=a+2/count;
      for(let j=1;j<rings.length;j++){
        const lo=rings[j-1],hi=rings[j];
        for(const f of [-.011,.011])m.quad(f>0?'868788':pp,p(a,lo,f),p(b,lo,f),p(b,hi,f),p(a,hi,f));
      }
      for(const k of [rings[0],rings.at(-1)])m.quad(edge,p(a,k,-.011),p(b,k,-.011),p(b,k,.011),p(a,k,.011));
    }
    for(const d of [-1,1]){
      for(let j=1;j<rings.length;j++){
        const a=rings[j-1],b=rings[j];
        m.quad(edge,p(d,a,-.011),p(d,b,-.011),p(d,b,.011),p(d,a,.011));
      }
      if(!far)m.rod('616364',[-.196,d*.171,.525],[-.211,d*.171,.525],.015,8);
      if(!far)m.rod('656a6c',[-.001,d*.178,.245],[-.001,d*.202,.245],.024,9);
      m.rod(chrome,[-.151,d*.168,.413],[-.206,d*.174,.602],.015,facets);
      m.rod(metal,[-.176,d*.166,.419],[.217,d*.199,.072],.015,facets);
      m.rod(chrome,[.156,d*.182,.426],[-.229,d*.213,.072],.014,facets);
      m.rod(chrome,[-.229,d*.213,.068],[.219,d*.199,.068],.013,facets);
      for(const s of [-1,1]){
        const x=s>0?.217:-.229,y=d*(s>0?.199:.213);
        m.box('46494b',x,y,.036,.052,.047,.054);
        m.rod(rubber,[x-.006,y-.022,.033],[x-.006,y+.022,.033],.033,far?5:8);
        m.contact(x,y,0,.189,.14,.66);
      }
    }
    m.contact(-.023,0,0,1.09,1.09,.31);
  }
  const simpleChair=m=>chair(m,true);
  function rollingChairs(s,zone,poses,range){
    // Keep the same poses for both meshes, including movable tables.
    // The simplified back and wheels retain the same outer silhouette.
    s.part(zone,chair,poses,range).detail={distance:5.8,far:false};
    s.part(zone,simpleChair,poses,range).detail={distance:5.8,far:true};
  }
  function table(m,wide=2.078){
    m.slab('oak:ad835d',0,0,.703,.519,wide-.009,.038,.047);
    m.slab('oak:d6bd9d',0,0,.722,.529,wide,.029,.048,0,.006,4);
    m.box('metal:828a91',0,0,.647,.103,wide-.235,.061);
    m.box('perforated:898d92',.205,0,.292,.018,wide-.247,.38);
    for(const d of [-1,1]){
      const y=d*(wide/2-.129);
      m.slab(metal,.002,y,.069,.489,.065,.053,.027);
      m.slab(metal,0,y,.117,.11,.062,.59,.026);
      m.slab('metal:858788',.003,y,.66,.427,.067,.049,.023);
      for(const x of [-.211,.211]){
        m.post('565b5e',x,y,.034,.024,.056,8);
        m.rod(rubber,[x,y-.022,.032],[x,y+.022,.032],.032,9);
        m.contact(x,y,0,.23,.17,.74);
      }
    }
    m.contact(.02,0,0,1.49,wide+.972,.38);
  }
  function outlets(m,places=[-.69,0,.69]){
    for(const y of places){
      m.slab('e3e1de',-.159,y,.626,.089,.202,.079,.012);
      for(const u of [-1,1]){
        const v=y+u*.045;
        for(const d of [-1,1])m.box('21212a',-.204,v+.014*d,.657,.005,.005,.017);
        m.box('21212a',-.204,v,.68,.005,.008,.011);
      }
      m.box('lit:90d279',-.205,y-.084,.665,.004,.006,.008);
    }
    const cord=places[0]-.195;
    m.rod('606773',[.02,cord,.52],[-.006,cord,.661],.007,6);
  }
  function paper(a){
    a.add('notes',378,272,(c,w,h)=>{
      background(c,w,h,'faf6e5');
      for(const x of [13,201]){
        text(c,x===13?'线性代数   /   笔记':'上海交通大学',x,19,14,'346690',600);
        c.fillStyle='#b6c3c7';
        for(let i=0;i<14;i++)c.fillRect(x,39+i*17,160,1);
        c.strokeStyle='#4f6d91';c.lineWidth=1.6;
        for(let i=0;i<(x===13?9:6);i++){
          c.beginPath();
          for(let j=0;j<54-(i%3)*8;j++){
            const y=51+i*17+Math.sin(1.77*j+i*5.3)*3+Math.cos(j*.36)*2;
            if(j%12===0)c.moveTo(x+2.8*j,y);else c.lineTo(x+2.8*j,y);
          }
          c.stroke()
        }
      }
      c.fillStyle='#cfc8ba'; c.fillRect(188,0,2,h);
      text(c,'A v  =  λ v',17,224,20,'a53232');
      text(c,'det ( A − λI ) = 0',205,253,16,'214974');
    });
  }
  // Use a common footprint for all work in progress. A reserved strip on
  // the right and a centre gap keep the charger and writing hands clear.
  function portfolios(a){
    a.add('survey',268,174,(c,w,h)=>{
      background(c,w,h,'f5f2e7');
      c.fillStyle='#d5ded4';
      for(let k=0;k<32;k++)c.fillRect(6+8*k,6,1,h-12);
      for(let k=0;k<21;k++)c.fillRect(6,6+8*k,w-12,1);
      c.fillStyle='#5a7678';c.fillRect(7,9,w-14,24);
      text(c,'测绘实习    /    思源湖',14,21,13);
      text(c,'02',230,21,15);
      c.strokeStyle='#476969';c.lineWidth=1.6;
      for(let i=0;i<3;i++){
        c.beginPath();c.moveTo(22,108+i*4);c.bezierCurveTo(34,57+i*4,102,57+i*4,112,108+i*4);c.stroke();
      }
      c.fillStyle='#637b7d';c.fillRect(14,75,106,3);
      for(let j=0;j<11;j++)c.fillRect(18+10*j,65,1.8,12);
      for(const y of [61,129])c.fillRect(19,y,95,1);
      text(c,'A — A′',41,148,12,'567578');
      c.save();c.translate(0,5);c.scale(1,.79);
      c.fillStyle='#93c9cb';c.beginPath();
      c.moveTo(143,85);c.bezierCurveTo(183,60,165,38,223,44);
      c.bezierCurveTo(260,62,216,82,213,107);
      c.bezierCurveTo(206,127,140,114,143,85);c.fill();
      c.strokeStyle='#ad543b';c.lineWidth=2.4;c.beginPath();c.moveTo(140,125);c.lineTo(219,67);c.lineTo(249,115);c.stroke();
      c.restore();text(c,'湖心 · 北岸',157,161,11,'9f4837');
      c.fillStyle='#c8bca7';c.fillRect(133,0,1,h);
    });
    a.add('physics',262,172,(c,w,h)=>{
      background(c,w,h,'f8f6f0');
      c.fillStyle='#a33727';c.fillRect(0,0,5,h);
      text(c,'大学物理实验',16,19,14,'883a2a',800);
      text(c,'单摆周期的测量',148,19,13,'313653');
      c.fillStyle='#67819e';
      for(const y of [34,57,85,112,137,154])c.fillRect(14,y,106,1);
      for(const x of [14,64,94,119])c.fillRect(x,34,1,120);
      text(c,'次数',18,44,10,'313653');
      for(let i=1;i<5;i++){
        text(c,String(i),23,44+25*i,11,'426485',500);
        text(c,(1.63-.014*sin(i*2.4)).toFixed(2),66,44+25*i,11,'426485',500);
      }
      c.fillRect(131,0,1,h);
      c.strokeStyle='#365883';c.lineWidth=1.6;
      c.beginPath();c.moveTo(151,39);c.lineTo(151,101);c.lineTo(245,101);c.stroke();
      c.beginPath();c.moveTo(151,95);c.lineTo(237,43);c.stroke();
      for(let i=0;i<7;i++)c.fillRect(156+12*i,89-7*i+sin(i*3.78)*5,4,4);
      text(c,'T = 2π √(L / g)',145,159,13,'782d23');
    });
  }
  function notebook(m,art='notes',cover='294858'){
    m.slab('leather:'+cover,0,0,0,.306,.226,.011,.01);
    for(const k of [-1,1]){
      m.box('paper:dacfb7',k*.074,0,.011,.149,.22,.012);
      m.box('paper:fff8ec',k*.075,0,.023,.147,.217,.002);
      m.box('paper:f9f3e8',k*.075,-.109,.013,.144,.002,.006);
    }
    m.sheet(art,0,0,.026,.296,.216);
    if(art==='survey'){
      m.box('paper:c45b42',-.092,.114,.017,.037,.02,.001);
      m.box('paper:e7b841',-.046,.114,.017,.032,.021,.001);
      m.rod('oak:e7ac43',[.187,-.084,.005],[.168,.064,.005],.0047,6);
      m.rod('oak:ddc3a4',[.168,.064,.005],[.166,.079,.005],.0047,6,.001);
    }else if(art==='physics'){
      m.slab('e3dece',.192,.056,.002,.044,.027,.018,.004,-.152);
      m.box('386290',.192,.056,.02,.024,.027,.002,-.152);
      m.rod('b84e3c',[.175,-.113,.005],[.168,.018,.005],.0049,8);
    }else{
      m.rod('174168',[.185,-.06,.006],[.162,.069,.006],.005,8);
      m.rod('metal:acb7c1',[.162,.069,.006],[.159,.085,.006],.005,8,.001);
    }
    m.contact(0,0,0,.436,.32,.59);
  }
  const pads=[m=>notebook(m),m=>notebook(m,'survey','884337'),m=>notebook(m,'physics','53444a')];
  function mug(m){
    m.contact(0,0,0,.18,.182,.69);
    m.post('e5dbcd',0,0,0,.036,.089,16,.046);
    m.post('ddc9b5',0,0,.089,.046,.006,16,.047);
    m.post('f4ece2',0,0,.095,.047,.002,16);
    m.post('653d25',0,0,.097,.042,.001,16);
    m.post('e1ccaf',0,0,.098,.039,.0007,16);
    m.post('9f6f47',0,0,.0988,.037,.0005,16);
    m.post('813533',0,0,.024,.04,.005,16,.0405);
    for(let i=0;i<8;i++){
      const p=j=>[.04+.034*sin(PI*j/8),0,.055+.028*cos(PI*j/8)];
      m.rod('eee3d4',p(i),p(i+1),.006,6);
    }
  }
  function bottle(m){
    m.contact(0,0,0,.179,.174,.69);
    m.post('metal:888786',0,0,0,.033,.018,14,.037);
    m.post('e6dfca',0,0,.016,.037,.163,14);
    m.post('e6dfca',0,0,.179,.037,.029,14,.024);
    m.post('metal:9f9b93',0,0,.208,.027,.012,14);
    m.post('b84b39',0,0,.22,.029,.026,14);
    m.post('954638',0,0,.246,.026,.004,14);
    for(let i=0;i<3;i++)m.post('973535',0,0,.12+i*.01,.0376,.004,14);
  }
  function flask(m){
    m.post('metal:40696e',0,0,0,.039,.189,16,.04);
    m.post(chrome,0,0,.184,.041,.012,16);
    m.post('294854',0,0,.194,.041,.048,16,.036);
    m.post('99b7ac',0,0,.243,.029,.004,16);
    m.contact(0,0,0,.193,.184,.78);
  }
  // Lockable wheels allow the two centre units to make a wider discussion
  // aisle. Hold the swept floor clear from the first click to the last frame.
  function movable(s,room,assembly,bit,distance){
    const {group,x,y,poses,bodies}=assembly;
    const unit={home:x,bit,group,target:(s.layout&bit)?1:0,moving:false};
    s.units.push(unit);
    unit.t=unit.target;
    const fixed=bodies.map(w=>[w,w.x,w.X]);
    const start=Math.min(x,x+distance)-.823,end=Math.max(x,x+distance)+.296;
    s.block(start,y-1.067,end,y+1.067,top,.889,()=>unit.moving);
    const handles=[];
    for(const side of [-1,1]){
      const anchor=[x,y+side*1.04,top,side>0?PI:0];
      poses.push(anchor);handles.push(anchor);
    }
    s.part(room,m=>{
      for(const k of [-1,1]){
        m.box('metal:616c6f',k*.108,-.018,.673,.048,.062,.063);
        m.rod('metal:555859',[k*.101,-.023,.685],[k*.101,-.074,.658],.013,8);
      }
      m.rod('metal:efa637',[-.104,-.074,.658],[.104,-.074,.658],.019,10);
      m.box('d88422',0,0,.72,.256,.021,.027);
      for(const k of [-1,1])m.box('rubber:292d30',k*.201,.137,.105,.092,.027,.019);
    },handles,15);
    const objects=poses.map(p=>{p.moving=true;return [p,p[0]]});
    const seats=group.map(t=>[t,t.x]);
    function shift(){
      const dx=(3-2*unit.t)*unit.t*unit.t*distance;
      for(const [p,base] of objects)p[0]=base+dx;
      for(const [w,small,big] of fixed){w.x=small+dx;w.X=big+dx}
      for(const [t,u] of seats){
        t.desk[0]=x+dx;t.x=t.action.x=u+dx;
        t.rolling=unit.moving;
      }
      unit.x=x+dx;
      for(const a of unit.actions)a.x=unit.x;
      s.revision++;
    }
    function roll(){
      if(unit.moving)return;
      if(group.some(t=>t.owner||s.people.some(p=>p.aim===t))){
        s.manager.notify('有人使用这组桌椅，暂时无法移动');return;
      }
      const inPath=p=>Math.abs(p.z-top)<1.35&&p.x>=start-.271&&p.x<=end+.271&&Math.abs(p.y-y)<1.337;
      if(inPath(s.viewer)||s.people.some(inPath)){
        s.manager.notify('桌边有人，请从过道拉动黄色把手');return;
      }
      unit.moving=true;
      unit.target=1-unit.target;
      s.layout^=bit;
      shift();s.atlas.repaint('screen');
      s.manager.audio?.wheels?.();
    }
    unit.actions=[-1,1].map(side=>s.action({
      hands:true,x,y:y+side*1.085,z:top+.66,r:1.319,priority:.437,facing:.528,
      enabled:()=>!unit.moving&&s.viewer.pitch<-.236&&Math.abs(s.viewer.x-unit.x)<.438,
      label:()=>unit.target?'桌椅归位':'移动'+(bit===1?'前排':'后排')+'桌椅',run:roll
    }));
    shift();
    s.update(dt=>{
      if(!unit.moving)return;
      unit.t=Math.max(0,Math.min(1,unit.t+(unit.target?1:-1)*dt/.812));
      if(s.manager.reducedMotion)unit.t=unit.target;
      unit.moving=unit.t!==unit.target;shift();
      if(!unit.moving){
        s.atlas.repaint('screen');
        s.manager.notify(unit.target?'桌轮已锁定 · 座位间距增大':'桌椅已归位并锁定');
        s.manager.state.world?.save();
      }
    });
  }
  function desks(s,room,offset=0){
    const name=offset?'202':'201';
    const tables=[],chairs=[],notes=[[],[],[]],cups=[[],[],[]];
    for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
      const x=offset+4.41-i*1.45,y=Y+j*3.1;
      const group=[],poses=[],bodies=[];
      const fix=(set,pose)=>{set.push(pose);poses.push(pose)};
      fix(tables,[x,y,top]);
      bodies.push(s.solid(x,y,.54,2.074,top,.753));
      for(let k=-1;k<=1;k++){
        const u=x-.57,v=y+k*.68;
        const num=i*9+(1-j)*3+2-k;
        const chair={radius:.237,body:s.solid(u,v,.474,.489,top,.868),pose:[u,v,top,(num%5-2)*(offset?-.021:.023)]};
        fix(chairs,chair.pose);
        bodies.push(chair.body);
        const id=(offset?'202-':'')+String(num).padStart(2,'0');
        const seat=s.seat({x:u,y:v,z:top,room:name,panel:'screen',yaw:half,id,chair,classroom:true,zone:room,front:[offset+7.66,Y],
          message:'1-'+name+'　已入座，桌下可充电',pitch:i===0?-.037:-.097});
        group.push(seat);seat.group=group;seat.desk=[x,v,top+.751];
        const paper=offset?46-num:num;
        if([1,6,10,12,14,17,19,20,24,25,29,32,33,34,35,37,42,43].includes(paper)){
          const kind=[1,6,10,17,25,32,35,42].includes(paper)?1:[12,20,24,29,34,37].includes(paper)?2:0;
          const page=[x,v,top+.751,-half+.076*sin(num*3.48)];
          fix(notes[kind],page);
          api.handwriting.attach(seat,room,page,kind);
        }
        if([3,6,12,19,23,26,32,38,40,43].includes(paper)){
          const kind=[6,23,32,43].includes(num)?1:[3,12,38].includes(num)?2:0;
          seat.drink=true;
          fix(cups[kind],[x+.118+.028*sin(num),v+.244+.008*cos(num),top+.751,.31*sin(num)]);
        }
      }
      if(!offset&&j===0&&(i===0||i===4))movable(s,room,{x,y,group,poses,bodies},i===0?1:2,i===0?.467:-.652);
    }
    s.part(room,table,tables,37);
    s.part(room,outlets,tables,7.5);
    rollingChairs(s,room,chairs,32);
    pads.forEach((build,i)=>s.part(room,build,notes[i],16));
    [flask,mug,bottle].forEach((build,i)=>s.part(room,build,cups[i],19));
  }
  function lessonsArt(s){
    const a=s.atlas;
    a.add('lesson',960,540,(ctx,w,h)=>{
      const i=s.lesson;
      background(ctx,w,h,'f4eee2');
      ctx.fillStyle='#942b38';ctx.fillRect(0,0,w,85);
      text(ctx,'上海交通大学   /   数学',39,45,34);
      text(ctx,'1–201    ·    0'+(i+1)+'   /   03',w-42,45,25,'f4dfce',600,'right');
      text(ctx,lessons[i],46,187,72,'213644',800);
      const line=[['湖心为原点，向东为正。','写出湖岸的参数方程。','x = a cos t     y = b sin t'],
        ['取桥两端为节点，','长度为边的权重。','A → B → D   或   A → C → D'],
        ['求出过 P 的切线。','斜率与半径有何关系？','k  ·  kᵣ  =   −1']][i];
      for(const [k,t] of line.entries())text(ctx,t,49,278+k*51,30,k===2?'8c3839':'264451',500);
      text(ctx,'思源湖   /   校园几何练习',49,483,23,'7e7766');
      ctx.strokeStyle='#87a5ae';ctx.lineWidth=2;
      for(let n=-5;n<=5;n++){
        ctx.beginPath();ctx.moveTo(714+n*36,129);ctx.lineTo(714+n*36,489);ctx.stroke();
        ctx.beginPath();ctx.moveTo(534,309+n*36);ctx.lineTo(894,309+n*36);ctx.stroke();
      }
      ctx.lineWidth=4;ctx.strokeStyle='#315c69';
      ctx.beginPath();ctx.moveTo(534,309);ctx.lineTo(901,309);ctx.moveTo(714,489);ctx.lineTo(714,122);ctx.stroke();
      const dot=(x,y,t)=>{
        ctx.fillStyle='#952836';ctx.beginPath();ctx.arc(x,y,9,0,2*PI);ctx.fill();
        text(ctx,t,x+13,y-21,27,'942b38');
      };
      ctx.lineWidth=7;ctx.strokeStyle='#287c7e';
      if(i===1){
        ctx.beginPath();ctx.moveTo(578,304);ctx.lineTo(714,201);ctx.lineTo(856,305);ctx.lineTo(682,414);ctx.closePath();ctx.stroke();
        dot(578,304,'A');dot(714,201,'B');dot(682,414,'C');dot(856,305,'D');
        for(const [x,y,t] of [[623,218,'6'],[794,212,'5'],[609,382,'3'],[797,382,'7']])text(ctx,t,x,y,29,'374948');
      }else{
        ctx.beginPath();ctx.ellipse(714,309,144,i?144:89,0,0,2*PI);ctx.stroke();
        if(i){
          ctx.strokeStyle='#b54b43';ctx.lineWidth=5;
          ctx.beginPath();ctx.moveTo(714,309);ctx.lineTo(816,207);ctx.moveTo(730,121);ctx.lineTo(901,292);ctx.stroke();dot(816,207,'P');
        }else{dot(858,309,'a');dot(714,220,'b')}
      }
    });
  }
  function classroomArt(s){
    s.lesson=0;
    lessonsArt(s);paper(s.atlas);
    s.atlas.add('chalk',810,346,(c,w,h)=>{
      background(c,w,h,'165347');
      c.fillStyle='#f2f0db0b';
      for(let i=0;i<850;i++)c.fillRect((i*223)%w,(i*81)%h,(i*31)%91,3);
      c.beginPath();c.rect(0,0,w*(s.boards?.[0]?.ink??1),h);c.clip();
      c.font='38px "Kaiti SC","STKaiti",serif';c.fillStyle='#e2e6cf';
      c.fillText('思源湖与椭圆',35,63);
      c.fillText('x² / a²   +   y² / b²   =  1',38,147);
      c.fillText('P (a cos t , b sin t)',36,222);
      c.fillStyle='#f0d28e';c.fillText('0 ≤ t < 2π',38,301);
      c.strokeStyle='#d7e1cb';c.lineWidth=3;
      c.beginPath();c.ellipse(595,181,145,94,0,0,2*PI);c.moveTo(420,181);c.lineTo(774,181);
      c.moveTo(595,44);c.lineTo(595,310);c.stroke();
      c.strokeStyle='#f2d38e';c.beginPath();c.moveTo(595,181);c.lineTo(698,115);c.lineTo(698,181);c.stroke();
      c.fillText('P',703,105);c.fillText('O',558,216);
    });
    s.atlas.add('question',632,268,(c,w,h)=>{
      background(c,w,h,'165347');
      c.fillStyle='#f2f0db0b';
      for(let j=0;j<529;j++)c.fillRect((j*127)%w,(j*571)%h,(j*19)%82,3);
      c.beginPath();c.rect(0,0,w*(s.boards?.[1]?.ink??0),h);c.clip();
      c.font='31px "Kaiti SC","STKaiti",serif';
      c.fillStyle='#ebe6ce';c.fillText('随堂练习',36,52);
      c.fillStyle='#efcb91';c.fillText('过 P (x₀ , y₀) 作椭圆的切线',36,111);
      c.fillStyle='#e5ebd9';c.fillText('x₀ x / a² + y₀ y / b² = 1',39,177);
      c.font='24px "Kaiti SC","STKaiti",serif';
      c.fillText('若 a = 5 ,  b = 3 ,  P (4 , 1.8) ，求直线方程。',36,235);
    });
    clockArt(s);
  }
  function clockArt(s,atlas=s.atlas){
    atlas.add('time',182,182,(c,w,h)=>{
      background(c,w,h,'deded5');
      c.translate(w/2,h/2);
      c.strokeStyle='#343942';c.lineWidth=7;
      c.beginPath();c.arc(0,0,85,0,PI*2);c.stroke();
      for(let i=0;i<60;i++){
        c.rotate(PI/30);
        c.fillStyle='#212636';c.fillRect(-1,-79,i%5===4?4:2,i%5===4?11:5);
      }
      c.fillStyle='#202435';c.font='600 14px system-ui';c.textAlign='center';c.textBaseline='middle';
      for(let i=1;i<=12;i++)c.fillText(String(i),sin(i*PI/6)*58,-cos(i*PI/6)*58);
      const [hr,mn]=(s.manager.state.time==='晨光'?'06:15':s.manager.state.time||'08:00').split(':').map(Number);
      for(const [angle,length,breadth] of [[(hr+mn/60)*PI/6,45,7],[mn*PI/30,69,4]]){
        c.save();c.rotate(angle);c.fillRect(-breadth/2,-length,breadth,length+7);c.restore();
      }
      c.fillStyle='#9c2637';c.beginPath();c.arc(0,0,6,0,PI*2);c.fill();
    });
    let stamp=s.manager.state.time;
    s.update(()=>{
      if(stamp!==s.manager.state.time){stamp=s.manager.state.time;atlas.repaint('time')}
    });
  }
  // Independent counterweighted pairs. Each rear leaf passes behind its
  // writing surface without intersecting that leaf's chalk shelf.
  function boards(s,room){
    const bits=s.manager.progress?.rooms?.east?.boards||0;
    s.boardState=bits;
    s.boards=[];
    s.solid(7.711,Y,.411,4.966,top,3.422);
    for(let i=0;i<2;i++){
      const bit=1<<i,y=Y+(i?-1.2:1.2),key=i?'question':'chalk',side=i?'右':'左';
      const front=[7.657,y,top+1.473],rear=[7.816,y,top+.336];
      const board={
        front,rear,down:!!(bits&bit),writing:false,moving:false,
        written:!!(i?bits&8:!(bits&4))
      };
      s.boards.push(board);
      board.t=Number(board.down);board.ink=Number(board.written);
      s.atlas.repaint(key);
      function update(){
        const t=board.t*board.t*(3-2*board.t);
        front[2]=top+1.473-1.137*t;
        rear[2]=top+.336+1.137*t;
      }
      update();
      s.part(room,m=>{
        m.box('chalk:134c42',0,0,0,.055,2.279,1.143);
        for(const h of [0,1.111])m.box('e1e4e0',0,0,h,.061,2.305,.034);
        for(const k of [-1,1])m.box(metal,0,k*1.139,0,.061,.019,1.133);
      },[front,rear],46).moving=true;
      s.part(room,m=>{
        m.sign(key,-.029,0,.038,2.252,1.063,-half);
        m.box(chrome,-.078,0,0,.144,2.303,.026);
        m.box(chrome,-.141,0,0,.019,2.296,.052);
        m.box('oak:94643a',-.088,-.794,.026,.071,.159,.036);
        m.box('fabric:d4c0a4',-.089,-.794,.062,.077,.158,.021);
        for(const k of [-1,1]){
          m.rod(metal,[-.031,k*.913,.499],[-.094,k*.913,.499],.012,9);
          m.rod(metal,[-.031,k*.913,.745],[-.094,k*.913,.745],.012,9);
          m.rod('rubber:455855',[-.094,k*.913,.498],[-.094,k*.913,.747],.016,10);
        }
        for(let k=0;k<3;k++)m.rod(['f5e4b5','faf9ef','f9cabf'][k],
          [-.106,k*.126,.037],[-.093,.079+k*.126,.037],.009,7);
      },[front],43).moving=true;
      const ink={
        label:()=>board.written?'擦掉'+side+'侧板书':'写下'+(i?'切线练习':'椭圆公式'),
        run(){
          if(!board.down||board.moving||board.writing)return;
          board.writing=true;board.written=!board.written;
          s.boardState^=bit<<2;
          s.lessonCue={at:s.time,x:front[0],y,z:front[2]+.62};
          s.manager.audio?.chalk?.(board.written);
        }
      };
      const action=s.action({hands:true,x:7.548,y,z:top+1.364,r:1.492,facing:.422,priority:.372,
        enabled:()=>!board.moving&&!board.writing,
        label:()=>board.down?'升起'+side+'侧绿板':'拉下'+side+'侧绿板',
        extra:board.down?ink:null,run(){
          if(board.moving||board.writing)return;
          board.moving=true;board.down=!board.down;
          s.boardState^=bit;
          s.manager.audio?.slide?.();
        }});
      s.update(dt=>{
        if(!board.moving&&!board.writing)return;
        function ramp(t,target,time){
          if(s.manager.reducedMotion)return Number(target);
          return Math.max(0,Math.min(1,t+(target?dt:-dt)/time));
        }
        if(board.moving){
          board.t=ramp(board.t,board.down,.838);update();
          board.moving=board.t!==Number(board.down);
          s.revision++;
          action.extra=board.down?ink:null;
        }else{
          const last=Math.floor(board.ink*16);
          board.ink=ramp(board.ink,board.written,board.written?1.42:.834);
          board.writing=board.ink!==Number(board.written);
          if(last!==Math.floor(board.ink*16)||!board.writing)s.atlas.repaint(key);
        }
        if(!board.moving&&!board.writing)s.manager.state.world?.save();
      });
    }
  }
  function front(m){
    const white='e1e4e0';
    // Lower and upper sliding boards have separate rails and chalk ledges.
    for(const y of [Y-2.404,Y,Y+2.404]){
      m.box('b9bfc0',7.791,y,top+.197,.158,.142,3.305);
      m.box(white,7.701,y,top+.197,.077,.102,3.305);
      m.box(metal,7.656,y,top+.21,.014,.024,3.264);
    }
    m.box(white,7.769,Y+1.19,top+2.632,.105,2.27,.2);
    // Short throw projector arm and lens.
    m.box(chrome,7.329,Y+1.187,top+3.117,1.041,.123,.084);
    m.slab('dfdfdc',6.992,Y+1.186,top+3.021,.391,.455,.144,.041);
    m.rod(dark,[7.15,Y+1.282,top+3.059],[7.198,Y+1.282,top+3.059],.047);
    m.rod('15384f',[7.19,Y+1.282,top+3.059],[7.201,Y+1.282,top+3.059],.039);
    for(const side of [-1,1]){
      const y=Y+side*3.011;
      m.box('24282e',7.764,y,top+2.824,.165,.193,.52);
      m.box('perforated:343639',7.675,y,top+2.848,.019,.158,.471);
    }
    m.box(white,7.822,Y-3.245,top+1.056,.116,1.029,.688);
    m.box('fabric:906447',7.752,Y-3.245,top+1.085,.052,.982,.628);
    for(let i=0;i<2;i++){
      m.box('paper:fff8ee',7.724,Y-3.07-i*.343,top+1.17+i*.093,.01,.292,.328);
      m.box('bd3434',7.713,Y-3.07-i*.343,top+1.466+i*.093,.01,.022,.022);
      for(let k=0;k<5;k++)m.box('a29c92',7.715,Y-3.07-i*.343,top+1.21+i*.093+.038*k,.005,.19,.009);
    }
  }
  function lectern(m,screen='lesson'){
    m.contact(6.272,Y,top,1.64,2.84,.74);
    m.slab('metal:313942',6.31,Y,top,.616,1.144,.081,.039);
    m.slab('454952',6.31,Y,top+.08,.477,1.094,.788,.036);
    m.slab('oak:582b20',6.31,Y,top+.858,.721,1.649,.249,.052);
    m.slab('oak:743d2d',6.31,Y,top+1.094,.748,1.693,.049,.059);
    m.box('metal:424752',6.063,Y,top+.143,.026,.733,.537);
    for(let j=0;j<11;j++)m.box('343637',6.047,Y,top+.17+.021*j,.011,.433,.01);
    m.post(dark,6.242,Y,top+1.129,.029,.194);
    m.slab('282e30',6.32,Y,top+1.145,.208,.34,.022);
    m.box('202527',6.284,Y,top+1.186,.069,.691,.411);
    if(screen)m.sign(screen,6.323,Y,top+1.205,.652,.363,half,true);
    // Vented rear shell, service label and leads on the student side.
    m.slab('2c3034',6.239,Y,top+1.272,.033,.41,.184,.016);
    for(let i=-11;i<12;i++)m.box('13181c',6.246,Y+.022*i,top+1.519,.009,.009,.041);
    m.box('metal:5d646a',6.234,Y,top+1.143,.046,.071,.24);
    m.box('b5b2a7',6.221,Y+.127,top+1.326,.003,.104,.045);
    for(let i=0;i<12;i++)m.box('33383b',6.219,Y+.098+i*.005,top+1.34,.002,.002,.021);
    for(const d of [-1,1]){
      const pin=Y+d*.073;
      m.rod('242529',[6.226,pin,top+1.29],[6.19,pin,top+1.241],.005,6);
      m.rod('242529',[6.19,pin,top+1.241],[6.203,Y,top+1.144],.005,6);
    }
    m.rod('2a2d35',[6.55,Y+.61,top+1.14],[6.55,Y+.61,top+1.413],.012);
    m.rod('212529',[6.55,Y+.61,top+1.413],[6.61,Y+.456,top+1.478],.012);
    m.oval('rubber:282824',6.61,Y+.456,top+1.478,.027,.048,.024,0,9,4);
    for(const d of [-1,1]){
      m.slab('252c32',6.108,Y+.583*d,top+1.142,.19,.295,.042,.018);
      m.post(d>0?'lit:70bb9b':'lit:edc184',6.121,Y+.583*d,top+1.184,.039,.008);
      m.post(chrome,6.122,Y+.669*d,top+1.184,.018,.013);
    }
  }
  function schoolClock(m,x,y,z,r,angle){
    const normal=t=>[x+sin(angle)*t,y-cos(angle)*t,z];
    m.rod('metal:343442',normal(-.112),normal(-.008),r,40);
    m.rod('metal:606373',normal(-.009),normal(-.002),r,r>.22?40:36,r-.006);
    m.roundSign('time',x,y,z,r-.011,angle);
  }
  function teaching(s,room){
    room.media=0;boards(s,room);
    const panel=room.panel=api.rearBoard(s,room,0,201,s.manager.progress?.rooms?.east,{
      name:'lesson',paint(m,name){
        m.sign(name,6.323,Y,top+1.205,.652,.363,half,true);
        for(const [x,a,k] of [[7.714,-half,-1],[-3.626,half,1]])
          for(const d of [-1,1])m.sign(name,x+.043*k,Y+d*3.405,top+1.887,1.49,.836,a,true);
      }
    });
    s.solid(-3.751,Y,.368,7.416,top,.974);
    s.part(room,m=>{
      front(m);lectern(m,null);
      m.box('metal:868d8b',-3.8,Y,top+.937,.091,7.43,1.86);
      m.box('a6c9be',-3.748,Y,top+.95,.018,7.39,1.824);
      m.box(chrome,-3.65,Y,top+.924,.208,7.415,.035);
      m.box('303744',-3.73,Y+.98,top+.732,.095,.148,.114);
      schoolClock(m,-3.746,Y,top+3.122,.239,half);
      m.box('e1e2e3',7.58,-37.981,top+.942,.562,.311,2.391);
      schoolClock(m,7.58,-38.231,top+2.655,.213,0);
      // Four supplementary displays and two pan-tilt lecture cameras.
      for(const [x,a,k] of [[7.714,-half,-1],[-3.626,half,1]]){
        for(const d of [-1,1]){
          const y=Y+d*3.405;
          m.box(dark,x-.092*k,y,top+2.211,.19,.219,.11);
          m.box('24292c',x,y,top+1.857,.079,1.538,.895);
          m.box('lit:8fbe8e',x+.044*k,y+.562,top+1.87,.009,.028,.008);
        }
        m.box('e8e7df',x,Y,top+2.776,.332,.281,.067);
        m.post(dark,x+.068*k,Y,top+2.724,.085,.071);
        m.oval('28313a',x+.08*k,Y,top+2.704,.101,.109,.084);
        m.rod('112430',[x+.11*k,Y,top+2.707],[x+.184*k,Y,top+2.684],.048);
      }
    });
    s.solid(6.31,Y,.74,1.681,top,1.13);
    const pots=[-1,1].map(d=>[7.202,Y+d*3.791,top,0,1.08]);
    s.part(room,F.pot,pots,27);
    for(const [x,y] of pots)s.solid(x,y,.49,.49,top,1.27);
    const title=()=>panel.source?'后墙板书':lessons[s.lesson];
    const source={label:()=>panel.source?'回到数学课件':'放映后墙板书',run(){
      panel.source=1-panel.source;room.media=1;
      s.lessonCue=screenCue(s);
      s.manager.notify('四屏同步　'+title());
      s.manager.audio?.switch();s.manager.state.world?.save();
    }};
    s.action({hands:true,aimed:true,x:6.121,y:Y+.583,z:top+1.192,r:1.86,priority:.32,
      label:()=>room.media?'关闭教学屏':'开启教学屏',
      get extra(){return panel.ink.lines.length||panel.source?source:null},
      run:()=>{
        room.media=1-room.media;
        s.lessonCue=room.media?screenCue(s):null;
        s.manager.notify(room.media?'四屏同步　'+title():'教学屏已关闭');
        s.manager.audio?.switch();
      }});
    s.action({hands:true,aimed:true,x:6.121,y:Y-.583,z:top+1.192,r:1.86,priority:.32,
      label:()=>'下一页 · '+lessons[(s.lesson+1)%lessons.length],enabled:()=>!!room.media&&!panel.source,
      run:()=>{
        s.lesson=(s.lesson+1)%lessons.length;s.atlas.repaint('lesson');
        s.lessonCue=screenCue(s);
        s.manager.notify((s.lesson+1)+' / '+lessons.length+'　'+lessons[s.lesson]);
        s.manager.audio?.switch();
      }});
  }
  function curtain(s,room,offset=0){
    const segments=16,leaves=[];
    s.part(room,m=>{
      m.face('fabric:686b75',.069,0,0,.138,2.499);
      m.face('fabric:555965',.069,-.001,.035,.138,.037);
      m.face('fabric:525664',.069,-.001,2.406,.138,.058);
      m.post(chrome,0,0,2.488,.006,.049,6);
    },leaves,38);
    let target=room.curtain;
    room.targetCurtain=()=>target;
    function fold(){
      const dx=(.265+1.721*room.curtain)/segments;
      const angle=Math.acos(dx/.138),dy=Math.sin(angle)*.138;
      for(let i=0;i<3;i++)for(let k=0;k<=1;k++)for(let j=0;j<segments;j++){
        const x=offset-3.872+3.931*(i+k)+(k?-1:1)*dx*j;
        const y=-38.139+(j%2?dy:0);
        const a=(j%2?-1:1)*angle;
        const n=(2*i+k)*segments+j;
        leaves[n]??=[x,y,top+.711,0];
        const row=leaves[n];row[0]=x;row[1]=y;row[3]=k?PI-a:a;
      }
    }
    fold();
    s.update(dt=>{
      if(room.curtain===target)return;
      room.curtain+=Math.min(dt*.85,Math.max(-dt*.85,target-room.curtain));fold();
      if(room.curtain===target)s.revision++;
    });
    for(const x of [-3.53,.03,3.974,7.571]){
      s.action({hands:true,x:x+offset,y:-38.21,z:top+1.644,r:1.87,priority:.43,
        label:()=>target?'拉开窗帘':'拉上窗帘',run:()=>{
          target=1-target;
          s.manager.audio?.curtain();
        }});
    }
    s.part(room,m=>{
      // Narrow curtain bundles between the windows and the door frames.
      for(const u of [-1.776,.388,2.82,5.013])for(let i=-4;i<=4;i++){
        m.face(i%2?'fabric:63616b':'fabric:737582',u+.044*i,-46.913,top+.77,.112,2.408,PI+(i%2?1.157:-1.157));
      }
    },[[offset,0,0]]);
  }
  function switches(s,room,offset=0){
    s.part(room,m=>{
      for(const x of [-2.101,5.322]){
        m.box('e7e7df',x,-46.986,top+1.235,.174,.059,.131);
        m.box('c1c5c5',x,-46.951,top+1.255,.135,.02,.095);
        m.box('lit:81c798',x,-46.939,top+1.273,.039,.011,.013);
      }
    },[[offset,0,0]]);
    for(const x of [-2.101,5.322]){
      s.action({hands:true,x:x+offset,y:-46.85,z:top+1.32,r:1.51,facing:.29,priority:.15,
        label:()=>room.light?'关灯 · 教室':'开灯 · 教室',run:()=>{
          room.light=1-room.light;
          s.manager.audio?.switch();
        }});
    }
  }
  // One reusable phone and cable per room. The visible charge bars change
  // without regenerating the texture sheet. The player takes it when leaving.
  function charging(s,zone,seats){
    const pose=[0,0,0,0,1,false],bars=[];
    const player=s.manager.progress||s.manager;
    if(player.battery==null)player.battery=26;
    const phone=[-.118,-.246];
    s.part(zone,m=>{
      const [x,y]=phone;
      m.contact(x,y,.001,.267,.186,.74);
      m.slab('metal:999692',x,y,.002,.157,.08,.01,.011);
      m.slab('202326',x,y,.01,.154,.078,.004,.009);
      m.slab('152f36',x,y,.014,.143,.069,.002,.007);
      m.box('lit:b5d7cd',x+.009,y,.016,.095,.035,.001);
      m.box('1d323c',x+.009,y,.017,.091,.031,.001);
      m.box('lit:b5d7cd',x+.058,y,.016,.008,.013,.001);
      m.box('dedccf',-.212,y,.003,.042,.013,.009);
      const line=[[-.231,y,.008],[-.259,y,.007],[-.284,y+.02,.004],[-.302,y+.048,-.038],
        [-.308,y+.092,-.102],[-.284,y+.143,-.147],[-.236,-.047,-.085]];
      for(let j=1;j<line.length;j++)m.rod('dad8cb',line[j-1],line[j],.0028,6);
      m.slab('ebe9db',-.226,-.047,-.12,.044,.05,.061,.006);
    },[pose],4);
    s.part(zone,m=>m.box('lit:62d6a0',0,0,.018,.007,.026,.001),bars,4);
    function repaint(){
      bars.length=0;
      if(!pose[5])return;
      for(let i=0;i<Math.ceil(player.battery/10);i++){
        const dx=phone[0]-.031+i*.0089,dy=phone[1],c=cos(pose[3]),t=sin(pose[3]);
        bars.push([pose[0]+c*dx-t*dy,pose[1]+t*dx+c*dy,pose[2],pose[3]]);
      }
    }
    for(const seat of seats){
      seat.extra={
        label:()=>(pose[5]?'拔线':'手机充电')+' · '+Math.floor(player.battery)+'%',
        run(){
          if(seat.lookUp)s.transition(.219);
          seat.charging=pose[5]=!pose[5];
          if(pose[5]){
            [pose[0],pose[1],pose[2]]=seat.desk;
            pose[3]=half-seat.yaw;
            s.manager.orient(s.site.yaw(seat.yaw+.236),-.619);
          }else seat.lookUp?.();
          repaint();
          s.manager.audio?.switch();
        }
      };
      seat.stand=()=>{seat.charging=pose[5]=false;repaint()};
    }
    s.update(dt=>{
      if(!pose[5]||player.battery>=100)return;
      const prev=Math.ceil(player.battery/10);
      player.battery=Math.min(100,player.battery+dt*1.13);
      if(prev!==Math.ceil(player.battery/10))repaint();
      if(player.battery===100)s.manager.notify('手机电量已满');
    });
  }
  function classroom(s,room){
    classroomArt(s);
    portfolios(s.atlas);
    s.working=()=>s.units.some(u=>u.moving)||s.boards.some(b=>b.moving||b.writing)||!!s.projection?.moving;
    s.layout=s.manager.progress?.rooms?.east?.layout||0;s.units=[];
    desks(s,room);
    charging(s,room,s.seats.filter(t=>t.room==='201'));
    teaching(s,room);
    const saved=s.manager.progress?.rooms?.east;
    if(saved){
      room.light=saved.light;room.media=saved.media;room.curtain=saved.curtain;
      s.lesson=saved.lesson;
      s.atlas.repaint('lesson');
    }
    s.snapshot=()=>({light:room.light,media:room.media,curtain:room.targetCurtain(),lesson:s.lesson,
      ...(s.layout?{layout:s.layout}:{}),...(s.boardState?{boards:s.boardState}:{}),
      ...(room.panel.ink.lines.length?{ink:room.panel.ink.lines}:{}),...(room.panel.source?{source:1}:{})});
    curtain(s,room);switches(s,room);
  }
  api.study={desks,curtain,switches,lectern,schoolClock,clockArt,charging,classroom,rollingChairs,table,outlets,paper,notebook,flask,portfolios,pads,mug,bottle};
})();
