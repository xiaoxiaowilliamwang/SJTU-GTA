// South stair is estimated inside the west wing. The two flights meet on
// a square half landing behind a continuous strip of west-facing windows.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const rail='metal:bebbb1',steel='metal:737776',trim='metal:b8a981',wall='f3efe8';
  const a=12.432,x=14.748,A=17.064,front=3.037,outer=9.238;
  const dz=.324,inner=outer-dz*12;
  function lightbox(s,z,b,f){
    const {roof}=s.fourth;
    s.part(z,m=>{
      m.box('metal:a1a39f',x,6.131,roof-.091,4.712,6.237,.123);
      for(let i=0;i<22;i++){
        const u=a+.078+i*.211;
        m.box('metal:dedcd3',u,6.131,roof-.151,.034,6.173,.084);
      }
      for(const y of [4.251,7.651]){
        F.light(m,x,y,roof-.194,2.731,.226);
      }
    });
    // Keep point lights synchronous with all other scene lights. The
    // atlas and the lamp uniforms must be complete before the mesh uploads.
    for(const y of [4.251,7.651])s.illuminate(x,y,roof-.24,4.961);
    s.illuminate(x,front+.13,(b+f)/2+1.897,4.6);
  }
  function flight(s,z){
    const {b,f,roof}=s.fourth,mid=(b+f)/2,h=(f-b)/24;
    const run=outer-inner;
    const sign=(u,y,Z,w,d)=>s.solid(u,y,w,d,Z,roof-Z);
    sign(x,front,b,4.742,.128);
    for(const u of [a,A])sign(u,(front+outer)/2,b,.129,outer-front+.135);
    s.solid(x,(inner+outer)/2,.117,run+.182,b,f-b+1.156);
    s.solid(x-1.158,outer+.019,2.33,.133,f-.245,1.342);
    s.solid(x+1.158,outer-.011,2.254,.153,b,3.862);
    s.platform(a,front,A,inner,mid);
    for(const upper of [false,true]){
      const u=x+(upper?1:-1)*1.158;
      const step=y=>Math.max(0,Math.min(12,Math.ceil((upper?y-inner:outer-y)/dz-.000001)));
      s.platform(u-1.158,inner,u+1.158,outer,(_,y)=>(upper?mid:b)+h*step(y));
    }
    s.part(z,m=>{
      m.box(wall,x,front,b,4.745,.128,roof-b);
      m.box('terrazzo:e5e4d9',x,(front+inner)/2,mid-.203,A-a,inner-front,.203);
      m.box('stone:a1a399',x,front+.079,mid,4.609,.083,.139);
      m.box(trim,x,front+.085,mid+.146,4.61,.085,.014);
      m.box(steel,x,front+.101,mid+1.784,2.255,.122,.083);
      m.box('lit:fff3d9',x,front+.169,mid+1.789,2.224,.019,.066);
      for(const w of [a,A]){
        m.box(wall,w,(front+outer)/2,b,.126,outer-front+.146,roof-b);
        m.box('marble:c4b9a4',w,outer-.022,b,.162,.186,roof-b);
        m.box('marble:aea896',w,(front+inner)/2,mid,.169,inner-front,.153);
      }
      for(const up of [false,true]){
        const side=up?1:-1,u=x+side*1.158;
        const Y=i=>up?inner+dz*i:outer-dz*i,Z=i=>(up?mid:b)+h*i;
        for(let i=0;i<12;i++){
          const y=Y(i+.5),t=Z(i+1);
          m.box('stone:c4c2b8',u,y,t-.322,2.293,dz+.002,.281);
          m.box('stone:d9d7cb',u,y,t-.045,2.301,dz+.014,.044);
          m.box('metal:878686',u,Y(i),t-.037,2.291,.019,.029);
          for(const k of [.036,.073])m.box('rubber:56534f',u,Y(i)+side*k,t-.001,2.19,.016,.004);
          if(i===0||i===11)m.box('enamel:d7af47',u,Y(i)+side*.022,t,2.263,.016,.006);
        }
        const v=u+side*1.033,w=u-side*1.073;
        for(const R of [v,w]){
          for(let i=0;i<=12;i+=2)m.post(steel,R,Y(i+.203),Z(i+.203)-.064,.027,1.093,10);
          for(const t of [.329,.638,1.017])
            m.rod(rail,[R,Y(.018),Z(.018)+t],[R,Y(12),Z(12)+t],t>1?.044:.014,11);
          for(const i of [0,12]){
            const end=Y(i)+(i?.201:-.201)*side;
            m.rod(rail,[R,Y(i),Z(i)+1.017],[R,end,Z(i)+1.017],.044,11);
            m.post(rail,R,end,Z(i)+.918,.044,.141,10);
          }
        }
        m.box('stone:aaa493',u,inner-.256,mid,2.024,.253,.007);
        for(let i=-10;i<=10;i++)for(const d of [-1,1])m.post(trim,u+.09*i,inner-.256+.057*d,mid+.006,.014,.004,7);
      }
      m.box('panel:e2dbcc',x+1.158,outer-.012,b,2.246,.149,f-b-.161);
      // Upper guard and engraved edge trim at the return void.
      const u=x-1.158;
      m.box('glass:a7bebc',u,outer+.018,f+.109,2.164,.043,.872);
      m.box(steel,u,outer+.018,f,2.283,.132,.135);
      for(const d of [-1,0,1])m.post(steel,u+d*1.074,outer+.018,f,.028,1.09,11);
      m.rod(rail,[u-1.114,outer+.018,f+1.089],[u+1.114,outer+.018,f+1.089],.045,11);
    });
    lightbox(s,z,b,f);
  }
  api.fourthStairs=s=>{
    const {b,f,roof}=s.fourth;
    const v=s.rooms.flight=s.zone([-3.291,-.315,8.731,2.761],b,{height:roof-b,
      light:.823,opening:[0,-1,.267,0],span:[-2.88,8.584,b,4.36]});
    const z=s.rooms.stair=s.zone([a,front,A,outer],b,{height:roof-b,light:.913});
    api.leftFlight(s,v,b,f,2.236,-1.365);
    // Closed masonry plinth below the high end, as on the west elevation.
    s.solid(-.991,.984,3.622,2.923,b,1.787);
    s.part(v,m=>{
      m.box(wall,-1.548,1.154,b,2.352,2.792,3.402);
      for(const y of [-.229,2.359]){
        const p=[[-.454,y,b],[-.454,y,f-.658],[4.915,y,b]];
        m.tri('e6dfd0',...p);
      }
      m.box('stone:aea99f',-.165,-.253,b,5.191,.195,.166);
      for(const u of [5.052,7.321])F.light(m,u,1.395,f-.348,1.224,.211);
    });
    flight(s,z);
  };
})();
