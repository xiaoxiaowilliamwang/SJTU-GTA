// The reading islands below the book wall. Opposed chairs can share a
// circular top without an open folio overlapping the reader opposite.
'use strict';
(() => {
  const api=window.SJTUInteriors,{sin,cos,PI}=Math;
  const g=.541,desk=.796,seatR=.863,R=.555;
  const steel='metal:33383a',ferrule='metal:858d90',pad='rubber:34302e';
  const shells=['f1eee4','eca939','496274'];
  function table(m,far){
    const n=far?18:48;
    m.contact(0,0,.004,2.011,2.072,.36);
    m.post('metal:b7b4a9',0,0,desk-.038,R-.011,.035,n,R-.003);
    m.post('f1eee7',0,0,desk-.031,R,.026,n);
    m.post('faf7eb',0,0,desk-.005,R,.005,n,R-.007);
    m.post(steel,0,0,desk-.067,.19,.032,far?8:24,.226);
    m.post(steel,0,0,.068,.038,desk-.117,far?8:16,.044);
    m.post(steel,0,0,.047,.058,.069,far?8:16,.044);
    if(!far){
      m.post(ferrule,0,0,.114,.045,.014);
      m.post(ferrule,0,0,.678,.047,.026);
    }
    for(let j=0;j<4;j++){
      const a=PI*.25+j*PI*.5,x=.42*cos(a),y=.42*sin(a);
      m.rod(steel,[x,y,.026],[0,0,.091],.023,far?4:8,.032);
      m.post(pad,x,y,0,.026,.023,far?4:8);
      m.contact(x,y,.009,.216,.209,.53);
      if(!far){
        m.post(ferrule,x,y,.02,.017,.013,8);
        m.rod(steel,[x*.74,y*.74,.744],[0,0,.662],.018,7,.023);
      }
    }
  }
  // Moulded seat shell. The back has a cutout and an actual through-slot,
  // both curved around the seated reader. No alpha-cut texture.
  function shell(m,tone,far){
    const n=far?3:9;
    m.slab(tone,0,.012,.411,.475,.457,.046,.067,0,.011,far?1:4);
    m.slab('metal:343a3b',0,.014,.389,.374,.352,.026,.045,0,.005,far?1:2);
    for(const k of [-1,1])for(const j of [-1,1]){
      const x=k*.229,y=j*.22;
      m.rod(steel,[x,y,.014],[k*.169,j*.145,.404],.012,far?4:7,.015);
      m.post(pad,x,y,.002,.017,.03,far?4:7);
      if(!far)m.rod(ferrule,[k*.157,j*.151,.388],[k*.188,j*.144,.388],.007,5);
      m.contact(x,y,.005,.152,.149,.65);
    }
    m.contact(0,0,.006,.853,.868,.463);
    const p=(u,z,v)=>{
      const f=(z-.42)/.445;
      const w=.226+.012*sin(f*PI)-.026*Math.max(f-.857,0)*7;
      return [u*w,-.196-.084*f+.061*u*u+v*.021,z];
    };
    function strip(a,b,c,d,low,high,edges){
      for(let i=0;i<n;i++){
        const t=i/n,T=t+1/n;
        const q=(k,u,v)=>p(k?c+(d-c)*u:a+(b-a)*u,k?high:low,v);
        m.quad(tone,q(0,t,0),q(0,T,0),q(1,T,0),q(1,t,0));
        m.quad(tone,q(1,t,1),q(1,T,1),q(0,T,1),q(0,t,1));
        if(edges&1)m.quad(tone,q(0,T,0),q(0,t,0),q(0,t,1),q(0,T,1));
        if(edges&2)m.quad(tone,q(1,t,0),q(1,T,0),q(1,T,1),q(1,t,1));
        if(!i)m.quad(tone,q(0,t,0),q(1,t,0),q(1,t,1),q(0,t,1));
        if(i===n-1)m.quad(tone,q(1,T,0),q(0,T,0),q(0,T,1),q(1,T,1));
      }
    }
    // Taper the lower opening, then round the top corners of the handhold.
    for(const k of [-1,1]){
      const span=t=>k<0?[-1,-t]:[t,1];
      strip(...span(.42),...span(.53),.425,.523,0);
      strip(...span(.53),...span(.454),.523,.578,0);
      strip(...span(.31),...span(.385),.733,.749,0);
      strip(...span(.385),...span(.385),.749,.78,0);
      strip(...span(.385),...span(.31),.78,.796,0);
    }
    strip(-1,1,-1,1,.578,.733,3);
    strip(-1,1,-1,1,.796,.861,3);
  }
  function booklet(m,id){
    m.contact(0,0,.001,.315,.411,.572);
    m.slab('paper:d8c6a4',0,0,.001,.192,.268,.016,.009);
    m.slab('paper:f4e7d6',0,0,.006,.193,.268,.015,.007);
    m.sheet(id,0,0,.022,.195,.272);
    m.box('fabric:aa6333',.043,-.128,.004,.01,.065,.002);
  }
  function versions(s,z,build,places,range,detail){
    for(const far of [true,false]){
      s.part(z,m=>build(m,far),places,range).detail={distance:detail,far};
    }
  }
  api.markLibraryBook=function(s,id){
    const i=api.floorPlaces.main[1].findIndex(t=>t[0]==='大书墙');
    s.guidePin={f:1,i,book:id};
    const k=s.displayBooks.findIndex(item=>item.id===id);
    return (k%2?'右':'左')+'列，从上往下第'+(1+Math.floor(k/2))+'本。';
  };
  // Readers alternate between browsing, taking notes and checking the
  // shelves. If another patron takes the chair, they keep browsing.
  api.libraryBrowsers=function(s,zone){
    const P=api.people;
    function visitor(index,initial,books,walk,yaw,color,variant){
      const {seat}=s.rounds.samples[index],{x,y,z}=seat;
      const aisle={x:walk[0][0],y:walk[0][1],z,yaw:seat.yaw};
      const p=P.person(s,{x,y,z,yaw:seat.yaw,color,variant});
      const notebook=[...seat.desk,-seat.yaw+.021,1,true],kind=index%3;
      seat.panel='libSeats';
      api.handwriting.attach(seat,zone,notebook,kind);
      s.part(zone,api.study.pads[kind],[notebook],16);
      let visits=0,turns=0;
      function check(){
        if(seat.owner||!P.takeDesk(s,p,seat,41+5*(visits%4))){
          P.wait(p,1.3,depart);
        }else{
          visits++;seat.script.clock=0;seat.script.index=0;
        }
      }
      const out=walk.slice(1),back=walk.slice(0,-1).reverse();
      function depart(){
        P.route(p,out,()=>{
          p.yaw=yaw;
          P.wait(p,7.84+2*(turns++%2),()=>P.route(p,back,check));
        });
      }
      p.leave=()=>{
        action.extra=null;
        P.leaveDesk(s,p,aisle,depart);
      };
      P.sit(s,p,seat,initial);
      s.rounds.readers.push(p);
      s.update(()=>{
        notebook[5]=seat.owner===p&&p.phase==='studying';
      });
      function answer(line){
        // Carry the current look through a follow-up question.
        p.asked=s.time-p.asked<3.21?Math.max(p.asked,s.time-.44):s.time;
        P.reply(s,p,'同学　'+line);
      }
      const action=s.action({x,y,z:z+1.116,r:1.95,facing:.536,hands:true,
        enabled:()=>p.phase==='studying'&&seat.owner===p,
        label:'问同学最近读什么',run(){
          const [id,line]=books[visits%books.length];
          p.timer=Math.max(8.7,p.timer);
          answer(line);
          action.extra={label:'标记《'+WorldConfig.library[id].title+'》',run(){
            p.timer=Math.max(p.timer,4.2);
            const where=api.markLibraryBook(s,id);
            answer('到书墙转角，找'+where);
          }};
        }});
      return p;
    }
    s.rounds.readers=[];
    visitor(0,34.8,[
      ['rainwalk','我喜欢《闵行听雨》。连廊下的雨声，听过一次就记得。'],
      ['gate','《过思源门》里那座桥，从背后看像个大写的 Y。']
    ],[[7.065,4.721],[9.162,4.271],[9.847,5.212],[9.825,7.377],[8.688,8.486]],0,'#38738a',4);
    visitor(3,53.4,[
      ['nightframe','《暮色取景》教我在天黑以前拍窗子。东中院就很合适。'],
      ['skywell','我在读《天井里的天》。你见过二楼草地里的天窗吗？']
    ],[[13.697,12.856],[12.841,13.185],[12.222,14.828]],-PI*.5,'#ad593b',0);
  };
  api.libraryRounds=function(s,zone){
    const chairs=[[],[],[]],tables=[],samples=[];
    const configs=[
      [7.865,5.71,PI*.5-.141,'stacks','gate'],
      [14.52,11.876,.113,'grain','brickwork'],
      [14.529,15.379,-.145,'nightframe','rainwalk']
    ];
    let index=0;
    for(const [x,y,yaw,a,b] of configs){
      tables.push([x,y,g,-yaw]);
      // Approximate the perimeter, leaving the corners of the square free.
      for(let j=-3;j<=3;j++){
        const w=2*Math.sqrt(R*R-(j*R/3.5)**2);
        s.solid(x,y+j*R/3.5,w,R/3.5+.001,g,desk);
      }
      const group=[];
      for(const id of [a,b]){
        const angle=id===a?yaw:yaw+PI;
        const dx=sin(angle),dy=cos(angle);
        const u=x-seatR*dx,v=y-seatR*dy,n=++index;
        const spread=[u+.626*dx,v+.626*dy,g+desk];
        const seat=s.seat({id:'B0'+n,x:u,y:v,z:g,yaw:angle,pitch:-.29,zone,room:'wall',group,
          label:'圆桌试读',eye:1.207,reach:1.624,desk:spread,sample:{id,page:0}});
        group.push(seat);
        const pose=[...spread,-angle+.052*cos(n*2),1,true];
        samples.push({seat,pose,id});
        s.part(zone,m=>booklet(m,id),[pose],17);
        seat.chair={body:s.solid(u,v,.48,.502,g,.867),pose:[u,v,g,-angle],axis:true,radius:.24,halfDepth:.251};
        chairs[[1,0,0,2,1,0][n-1]].push(seat.chair.pose);
      }
    }
    versions(s,zone,table,tables,39,7.576);
    for(const [i,poses] of chairs.entries()){
      versions(s,zone,(m,far)=>shell(m,shells[i],far),poses,37,6.031);
    }
    // The physical copy carried from the showcase replaces the folded
    // sample at this setting until the reader closes it and stands up.
    const bag=s.manager.progress||s.manager;
    const copy=[0,0,0,0,1,false];
    s.part(zone,m=>booklet(m,'scan'),[copy],16);
    s.update(()=>{
      copy[5]=false;
      for(const {seat,pose} of samples){
        const mine=seat.owner==='player'&&!s.reader[5];
        pose[5]=!seat.owner||mine&&!bag.library;
        if(mine&&bag.library){
          for(let i=0;i<4;i++)copy[i]=pose[i];
          copy[5]=true;
        }
      }
    });
    s.rounds={samples,tables,copy};
  };
})();
