// The two flights in the south portico run across the facade. A separate
// stair turns into the east wing and emerges by the third-floor dining room.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,min,max,ceil}=Math,H=PI/2;
  const F=api.fixtures,steel='metal:929f9d',rim='metal:555e60',wood='oak:774329';
  const R=4.32,tread=.36,speed=.831;
  const slope=(x,b,f)=>b+(f-b)*max(0,min(1,(x+R)/(2*R)));
  const lines=[.794,2.397,4.434];
  function rib(m,x,y,z,w,d,a=0){
    m.box('metal:928c82',x,y,z,w,d,.014,a);
    m.box('ebbd58',x,y,z+.014,w-.019,d*.47,.004,a);
  }
  function incline(m,x1,x2,y,z1,z2,d,h,mat){
    for(const sign of [-1,1]){
      const v=y+sign*d*.5;
      m.quad(mat,[x1,v,z1],[x2,v,z2],[x2,v,z2+h],[x1,v,z1+h]);
      const w=y-sign*d*.5;
      if(sign===1){
        m.quad(mat,[x1,v,z1],[x1,w,z1],[x2,w,z2],[x2,v,z2]);
        m.quad(mat,[x1,w,z1+h],[x1,v,z1+h],[x2,v,z2+h],[x2,w,z2+h]);
      }
    }
  }
  function balustrade(m,y,b,f,automatic){
    const grip=automatic?'rubber:223438':wood;
    incline(m,-R,R,y,b-.215,f-.215,.144,.294,steel);
    m.quad('glass:82b5ad',[-R,y,b+.057],[R,y,f+.057],[R,y,f+.945],[-R,y,b+.945]);
    m.rod(grip,[-R,y,b+.965],[R,y,f+.965],.052,12);
    m.rod(steel,[-R,y,b+.897],[R,y,f+.897],.026,9);
    for(let j=-5;j<=5;j++){
      const x=R*j/6,z=slope(x,b,f);
      m.post(steel,x,y,z+.051,.021,.855,8);
      m.post(rim,x,y,z+.046,.049,.127,9);
    }
    for(const sign of [-1,1]){
      const z=sign===-1?b:f,x=sign*R,u=x+sign*.676,v=(x+u)*.5;
      m.face('glass:82b5ad',v,y,z+.067,.679,.864);
      m.rod(grip,[x,y,z+.965],[u,y,z+.965],.052,12);
      m.box(steel,v,y,z,.686,.127,.095);
      m.slab(steel,u,y,z,.095,.087,.933,.018);
      m.slab(grip,u,y,z+.867,.126,.106,.105,.036);
      if(automatic){
        m.box(rim,u,y,z+.11,.132,.151,.255);
        m.face('light:'+(sign<0?'95e1ad':'ff8060'),u+sign*.068,y,z+.215,.095,.034,sign*H);
        m.post('metal:efba48',v,y,z+.064,.034,.042,10);
      }
    }
  }
  function machine(s,z,b,f){
    const y=(lines[0]+lines[1])/2;
    const poses=api.escalator(s,{from:-R,to:R,left:lines[0],right:lines[1],b,f,speed,tread});
    const treadGroup=s.part(z,m=>{
      m.box(rim,0,0,-.219,.359,1.427,.218);
      m.box(steel,0,0,-.014,.355,1.423,.016);
      for(const sign of [-1,1])m.box('e4b944',0,sign*.662,.003,.352,.041,.004);
      m.box('edca63',-.157,0,.003,.038,1.361,.004);
      for(let k=-12;k<=12;k++)m.box('metal:606a68',0,k*.051,.003,.251,.017,.003);
    },poses,54);
    treadGroup.moving=true;
    s.part(z,m=>{
      incline(m,-R,R,y,b-.497,f-.497,1.475,.278,steel);
      for(const side of [-1,1]){
        const x=(R+.929)*side,h=side<0?b:f;
        m.box(steel,x,y,h+.011,.649,1.493,.012);
        m.box('e4bc50',(R+.682)*side,y,h+.024,.082,1.439,.008);
        for(let j=0;j<6;j++)m.box('metal:5c6663',x+side*(j-2)*.069,y,h+.024,.014,1.351,.006);
      }
    });
  }
  function vestibule(s,b,f,u){
    const z=s.rooms.flight=s.zone([-5.4,.65,5.4,4.68],b,{height:u-b-.15,
      opening:[0,-1,.063,.77],span:[-7.13,7.13,b+.09,4.52]});
    machine(s,z,b,f);
    const rise=(f-b)/24;
    s.platform(-R,lines[1],R,lines[2],x=>b+min(24,max(0,ceil((x+R)/tread-1e-6)))*rise);
    for(const y of lines)s.solid(0,y,10.067,.167,b-.097,u-b);
    // Close the two blind ends of the stair void. At the other end the
    // same footprint opens onto the next landing, one storey higher.
    s.solid(R+.015,2.614,.155,3.706,b,2.574);
    s.solid(-R-.015,2.614,.155,3.706,f,1.18);
    s.part(z,m=>{
      for(const [i,y] of lines.entries())balustrade(m,y,b,f,i!==2);
      for(let i=0;i<24;i++){
        const x=-R+(i+.5)*tread,h=b+(i+1)*rise;
        m.box('stone:b6ae9f',x,3.421,h-.327,.362,1.929,.316);
        m.box('marble:e3dace',x-.014,3.421,h-.038,.39,1.917,.039);
        rib(m,x-.146,3.421,h-.013,1.873,.062,H);
      }
      incline(m,-R,R,3.425,b-.348,f-.348,1.968,.269,'b9b5a9');
      m.box('d4cec0',R+.055,2.61,b,.104,3.607,f-b-.062);
      m.box('metal:464e51',-R-.05,2.612,f,.111,3.652,.104);
      m.face('glass:91b1af',-R-.05,2.612,f+.087,3.594,.982,H);
      m.rod(wood,[-R-.05,.79,f+1.096],[-R-.05,4.442,f+1.096],.047,12);
      for(const y of lines)m.post(steel,-R-.05,y,f,.028,1.085,10);
      // Two continuous balcony rails prevent stepping off the top deck
      // when passing above the lower part of the escalator.
      for(const y of [lines[0],lines[2]]){
        const v=y+(y===lines[0]?-.097:.097);
        m.face('glass:86b5b3',0,v,f+.04,8.65,1.04);
        m.rod(wood,[-R,v,f+1.096],[R,v,f+1.096],.041,12);
        for(let j=-4;j<=4;j++)m.post(steel,R*j/4,v,f,.025,1.092,9);
        m.box('b3b3a7',0,v,f-.29,8.691,.154,.355);
      }
      F.suspended(m,'secondRise',-5.733,1.592,b+2.673,1.824,.499,-H,f-.201);
      F.suspended(m,'secondBoth',-5.733,3.571,b+2.673,1.594,.499,-H,f-.201);
      F.suspended(m,'secondDown',5.694,3.48,f+2.16,1.777,.449,H,u-.16);
      F.suspended(m,'secondEnd',5.694,1.594,f+2.16,1.629,.449,H,u-.16);
    });
  }
  function gardenStair(s,b,f,u){
    const x=13.347,lo=5.53,step=.314,n=10,rest=1.282;
    const km=lo+n*step,kp=km+rest,hi=kp+n*step;
    const rise=(u-f)/(2*n);
    const z=s.rooms.turn=s.zone([11.71,lo-.151,15.078,hi+.37],f,
      {height:10.4-f,opening:[0,1,hi,.21],span:[11.72,15.08,f+1.57,u+1.49]});
    const height=(x,y)=>{
      const k=y<km?(y-lo)/step:n+max(0,(y-kp)/step);
      return f+min(n*2,max(0,ceil(k-1e-6)))*rise;
    };
    s.platform(11.738,lo-.004,14.972,hi+.004,height);
    for(const v of [11.814,14.899])s.solid(v,(lo+hi)/2,.163,hi-lo+.202,f-.093,5.979);
    s.solid(x,hi+.006,3.151,.161,f,1.247);
    s.solid(x,lo-.012,3.148,.143,u,1.247);
    s.part(z,m=>{
      for(let i=0;i<2*n;i++){
        const y=lo+step*(i+.5)+(i<n?0:rest),h=f+(i+1)*rise;
        m.box('terrazzo:d6d2c4',x,y,h-.299,.01+3.076,step+.003,.297);
        rib(m,x,y-.126,h-.011,2.969,.033,0);
      }
      m.box('marble:e6dfcd',x,(km+kp)/2,f+n*rise-.184,3.117,rest,.184);
      for(const v of [11.81,14.89]){
        for(const level of [f,u]){
          m.rod(wood,[v,lo,level+1.044],[v,hi,level+1.044],.039,10);
          m.box('metal:949692',v,(lo+hi)/2,level-.179,.111,hi-lo,.229);
          m.face('glass:a2bab1',v,(lo+hi)/2,level+.048,hi-lo,.976,H);
        }
        for(let i=0;i<=20;i++){
          const y=lo+step*(i+.025)+(i<=n?0:rest),h=f+rise*i;
          if(i%2===0)m.post(steel,v,y,h,.027,.968,8);
          if(i<20){
            const a=[v,y,h+.951],b=[v,y+step,h+.951+rise];
            if(i===n){m.rod(wood,a,[v,y+rest,a[2]],.043,12);a[1]+=rest;b[1]+=rest}
            m.rod(wood,a,b,.043,12);
          }
        }
      }
      m.box('oak:824025',x,lo,u-.191,3.179,.115,.225);
      m.face('glass:84b3ae',x,lo,u,3.153,1.055);
      m.rod(wood,[11.79,lo,u+1.056],[14.927,lo,u+1.056],.041,12);
      m.box('e8e1cd',x,hi+.033,f,.01+3.053,.139,u-f-.179);
      F.suspended(m,'greenRise',x,lo-.438,f+2.148,2.318,.503,0,u-.171);
      F.suspended(m,'greenDown',x,hi+.739,u+1.989,2.069,.445,PI,10.34);
    });
  }
  api.secondStairs=(s,b,f,u)=>{vestibule(s,b,f,u);gardenStair(s,b,f,u)};
})();
