// Main Library, west reading bay. Two curved banks meet at the inflection
// of the S. Seat positions and floor clearance follow the upholstery.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {cos,sin,hypot,PI}=Math,g=.541,X=12.175,w=1.072,Y=17.891;
  const base='fabric:123252',seat='fabric:174d79',back='fabric:204f76',welt='fabric:2a628c';
  const trim='metal:a28c6c',oak='oak:855b40',seam='fabric:102940';
  const k=PI/(3*w),amplitude=-.188;
  // v is the signed distance from the bench centre, towards the reader.
  function point(x,v=0,h=0){
    const slope=amplitude*k*cos(x*k),a=v/hypot(1,slope);
    return [X+x+slope*a,Y+amplitude*sin(x*k)-a,g+h];
  }
  function extrusion(m,mat,x,X,outline,n){
    const faces=outline.length;
    const ring=t=>outline.map(([v,z])=>point(t,v,z));
    let a=ring(x);
    for(let i=1;i<=n;i++){
      const b=ring(x+(X-x)*i/n);
      for(let j=0;j<faces;j++){
        const q=(j+1)%faces;
        m.quad(mat,a[j],b[j],b[q],a[q]);
      }
      for(let j=1;j<faces-1;j++){
        if(i===1)m.tri(mat,a[0],a[j],a[j+1]);
        if(i===n)m.tri(mat,b[0],b[j+1],b[j]);
      }
      a=b;
    }
  }
  function sofa(m){
    const edge=(a,b,v,z,mat,r=.004)=>{
      for(let j=0;j<9;j++){
        const f=i=>point(a+(b-a)*i/9,v,z);
        m.rod(mat,f(j),f(j+1),r,5);
      }
    };
    for(let i=0;i<6;i++){
      const a=w*i+.008,b=w*(i+1)-.008,x=.5*(a+b);
      const angle=Math.atan(amplitude*k*cos(k*x));
      const [u,v]=point(x);
      m.contact(u,v,g+.007,1.792,1.604,.714,angle);
      for(const j of [-1,1]){
        m.post('metal:343732',...point(a+.061,j*.269),.034,.138,10);
        m.post(trim,...point(a+.061,j*.269,.017),.036,.026,10);
      }
      extrusion(m,base,a-.006,b+.006,[[.38,.102],[.389,.31],[-.428,.31],[-.412,.101]],8);
      extrusion(m,seat,a,b,[[.391,.273],[.413,.288],[.425,.313],[.424,.414],
        [.417,.435],[.399,.448],[.365,.454],[.08,.452],[-.239,.433],[-.272,.417],[-.246,.272]],11);
      extrusion(m,back,a,b,[[-.186,.271],[-.19,.538],[-.22,.711],[-.259,.829],
        [-.281,.853],[-.322,.866],[-.4,.865],[-.435,.849],[-.453,.808],[-.455,.316],[-.428,.275]],11);
      edge(a,b,.425,.4,welt);
      edge(a,b,-.188,.452,seam,.006);
      edge(a,b,-.314,.866,welt);
      edge(a,b,.39,.271,seam);
      // Steel nibs keep the end of each half off the stone floor.
      if(i===2||i===5)for(const j of [-1,1])m.post('metal:4d5050',...point(b-.052,j*.27),.034,.133);
    }
  }
  function press(x,reverse){
    const covers=Object.keys(api.libraryGuides.pages);
    const rows=Array.from({length:3},(_,i)=>Array.from({length:7},(_,j)=>{
      const index=7*i+j+(reverse?3:0),id=covers[(j*3+i*4+(reverse?5:0))%covers.length];
      const h=.28+.022*cos(index*3);
      return {x:x+(j-3)*.332,y:18.451,z:g+1.243+.409*i+h*.5,w:.69*h,h,index,id,
        stack:(index+1)%9===0};
    }));
    return {x,rows};
  }
  // Use the slope of each cover for picking. Hitting the chair beneath
  // must still sit down without opening a sample.
  function examine(s,zone,presses,seats){
    const under=[0,0,0,0,1,false];
    s.part(zone,m=>{
      m.box(trim,0,0,0,.243,.019,.028);
      m.box('lit:ffc671',0,-.013,.004,.229,.008,.019);
    },[under],6).moving=true;
    const all=s.loungeCovers=presses.flatMap(t=>t.rows.flat()).filter(t=>!t.stack);
    let book,chair;
    const pick=s.action({x:15.45,y:18.451,z:2.307,r:2.734,hands:true,aimed:true,priority:2.35,
      hit(p){
        if(p.y<15.693||p.x<10.12||p.x>20.584||p.z>2)return;
        const dx=sin(p.yaw),dy=cos(p.yaw);
        if(dy<.25)return;
        const dz=Math.tan(p.pitch),t=(18.451-p.y)/dy;
        const u=p.x+dx*t,h=p.z+1.66+dz*t;
        for(const b of all){
          if(Math.abs(u-b.x)>.345||Math.abs(h-b.z)>.274)continue;
          const a=(h-b.z)/(b.h-dz*.11/dy),x=u+dx*.11*a/dy;
          if(Math.abs(a)>.561||Math.abs(x-b.x)>b.w*.5+.033)continue;
          let best=Infinity;
          chair=null;
          for(const q of seats){
            const d=hypot(p.x-q.x,p.y-q.y);
            const score=d+.26*Math.abs(q.x-b.x);
            if(d>1.87||q.owner||best<=score)continue;
            best=score;chair=q;
          }
          if(!chair)return;
          book=b;
          return b;
        }
      },
      label:()=>'坐下试读《'+WorldConfig.library[book.id].title+'》',
      run(){
        if(!chair||!book)return;
        s.sit(chair);
        if(s.seated===chair){
          chair.excerpt={id:book.id,page:0};
          chair.extra.run();
        }
      },
      extra:{label:'在书墙标记原书',run(){
        const where=api.markLibraryBook(s,book.id);
        s.manager.notify('《'+WorldConfig.library[book.id].title+'》在书墙转角，'+where);
      }}});
    s.update((dt,p)=>{
      under[5]=!s.seated&&p.y>15.693&&p.y<18.643&&p.z<2&&s.current(p)?.action===pick;
      if(!under[5])return;
      under[0]=book.x;under[1]=18.327;under[2]=book.z-book.h*.5-.037;
    });
    s.loungePick=pick;s.loungeTab=under;
  }
  function display(m,{x,rows}){
    const y=18.498,z=g+1.243,slate='metal:575049';
    m.box('oak:795739',x,y+.136,z-.041,2.491,.041,1.296);
    m.box('fabric:554a43',x,y+.108,z,2.407,.021,1.21);
    for(const d of [-1,1]){
      m.box(oak,x+d*1.223,y,z-.045,.046,.303,1.31);
      m.box('oak:ac805d',x+d*1.223,y-.153,z-.045,.047,.014,1.31);
      for(const h of [.025,1.194])
        m.rod(trim,[x+d*1.223,y-.166,z+h],[x+d*1.223,y-.174,z+h],.008,8);
    }
    for(let i=0;i<4;i++){
      const top=z+.409*i;
      m.box(oak,x,y,top-.046,2.42,.319,.046);
      m.box(trim,x,y-.159,top-.046,2.448,.013,.009);
      if(i===3)break;
      m.box('light:ffebbe',x,y-.078,top+.357,2.333,.035,.008);
      for(let j=0;j<7;j++){
        const {x:u,index,id,h,w,stack}=rows[i][j];
        if(stack){
          for(let a=0;a<5;a++){
            m.slab('paper:b49b7d',u,y-.024,top+a*.033,.281,.188,.029,.006,.04*sin(index+a));
            m.box(a%2?'814540':'28404c',u,y-.124,top+a*.033,.279,.018,.028);
          }
        }else{
          const face=t=>y-.102+t*.11;
          const p=(v,t)=>[u+v*w/2,face(t),top+h*t];
          const r=(v,t)=>[u+v*w/2,face(t)+.031,top+h*t];
          m.quad('paper:f0e7d4',p(-1,1),p(1,1),r(1,1),r(-1,1));
          for(const a of [-1,1])m.quad('paper:e9d4b1',p(a,0),r(a,0),r(a,1),p(a,1));
          m.quad('print:ffffff',p(-1,0),p(1,0),p(1,1),p(-1,1),m.atlas.uv(id));
        }
      }
      m.rod(slate,[x-1.217,y-.145,top+.057],[x+1.217,y-.145,top+.057],.006,6);
      for(const d of [-1,1])m.post(trim,x+.693*d,y-.145,top,.006,.063,7);
    }
  }
  api.restReading=function(s,seat,id){
    seat.inHand=true;
    seat.sample={id,page:0};
    const {x,y,z,yaw}=seat;
    seat.desk=[x+.542*sin(yaw),y+.542*cos(yaw),z+.668];
    seat.rest=dt=>{
      const stats=s.manager.state.world?.stats;
      if(stats)stats.energy=Math.min(100,stats.energy+1.05*dt);
    };
  };
  api.libraryLounge=function(s,zone){
    const messages=s.rooms.messages;
    api.study.clockArt(s,messages.atlas);
    s.part(zone,sofa,null,41);
    const presses=[press(13.728,false),press(17.167,true)];
    s.part(zone,m=>presses.forEach(t=>display(m,t)),null,42);
    s.part(messages,m=>api.study.schoolClock(m,15.447,18.562,g+2.66,.327,0),null,43);
    const samples=['stacks','skywell','sketchmap','riders','rainwalk','beats'],group=[];
    for(let i=0;i<6;i++){
      const t=(i+.5)*w,yaw=PI-Math.atan(amplitude*k*cos(t*k));
      const [x,y,z]=point(t,.114);
      const seat=s.seat({x,y,z,yaw,zone,group,room:'sofa',id:'L0'+(i+1),
        pitch:-.051,eye:1.152,reach:1.823,label:'坐下休息'});
      api.restReading(s,seat,samples[i]);
      group.push(seat);
    }
    // Follow the changing depth instead of blocking a full rectangle.
    for(let i=0;i<30;i++){
      const [x,y]=point((i+.5)*w/5);
      s.solid(x,y,w/5+.02,.888,g,.865);
    }
    s.loungeSeats=group;
    examine(s,zone,presses,group);
  };
})();
