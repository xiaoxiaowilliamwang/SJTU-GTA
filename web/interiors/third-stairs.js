// 文俊路 entrance. The public escalator rises to the left, opposite
// to the one at 二餐. Preserve a walkable passage beneath its upper end.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,cos,sin,max,min,ceil}=Math;
  const satin='metal:b7bdbb',dark='metal:4c5556';
  // The tower turns around one level landing, sharing a single tread
  // profile with both collision and the map pathfinder.
  function tower(s,z,b,f){
    const mid=(b+f)*.5,dh=(mid-b)/12,step=.315,inner=3.346,outer=inner+12*step;
    const x=10.565,span=2.258,side=1.124;
    const height=(v,up)=>max(0,min(12,ceil((up?v-inner:outer-v)/step-1e-6)))*dh+(up?mid:b);
    for(const k of [-1,1]){
      const u=x+side*k;
      s.platform(u-span*.5,inner,u+span*.5,outer,(_,v)=>height(v,k>0));
    }
    s.platform(8.276,-2.435,12.854,inner,mid);
    for(const v of [8.277,x,12.853])s.solid(v,5.213,.109,4.25,b,f-b+1.211);
    s.solid(9.443,outer+.064,2.251,.1,f-.093,1.193);
    s.solid(11.688,outer-.035,2.232,.099,b,2.017);
    s.solid(x,-2.507,4.84,.222,b,f-b+4.21);
    for(const v of [8.211,12.919])s.solid(v,2.298,.162,9.714,b,f-b+4.21);
    s.part(z,m=>{
      const stone='stone:c6c6bc',edge='metal:565e61',wall='eeede3',oak='oak:875937';
      for(const [k,up] of [[-1,false],[1,true]]){
        const u=x+side*k,sgn=up?1:-1;
        const Y=t=>up?inner+step*t:outer-step*t;
        const Z=t=>(up?mid:b)+dh*t;
        for(let i=0;i<12;i++){
          const y=Y(i+.5),a=Z(i+1);
          m.box(stone,u,y,a-.374,span,.316,.361);
          m.box('marble:cfcdc0',u,y,a-.044,span,.321,.044);
          for(const d of [.069,.104])m.box('rubber:596263',u,Y(i)+sgn*d,a-.002,span-.187,.019,.005);
          m.box('metal:bbb9ac',u,Y(i),a-.037,span,.015,.027);
        }
        for(const d of [-1,1]){
          const X=u+1.048*d;
          for(const t of [.338,.756,1.054]){
            m.rod(t===1.054?oak:satin,[X,Y(0),Z(0)+t],[X,Y(12),Z(12)+t],t===1.054?.044:.016,9);
          }
          for(let i=0;i<=12;i+=2)m.post(edge,X,Y(i),Z(i),.024,1.062,10);
          for(const i of [0,12])m.rod(oak,[X,Y(i),Z(i)+1.054],[X,Y(i)+(i?.232:-.232)*sgn,Z(i)+1.054],.044,10);
        }
      }
      m.box(stone,x,.448,mid-.207,4.662,5.803,.209);
      m.box('marble:c8c9c5',x,.448,mid-.025,4.656,5.824,.029);
      m.box(wall,9.444,outer+.072,f,2.258,.154,1.05);
      m.box(oak,9.444,outer+.071,f+1.041,2.262,.176,.066);
      // Close the base of the tower and follow the upper flight with
      // a continuous sloping soffit. No sight line to the ground outside.
      m.box(stone,x,2.309,b-.214,4.722,9.701,.216);
      for(const v of [8.201,12.927]){
        m.box(wall,v,2.291,b-.012,.157,9.775,8.251);
        m.box('stone:aaa795',v,.394,mid,.215,5.558,.121);
        m.box('metal:afa491',v,.393,mid+.121,.219,5.556,.018);
      }
      for(const v of [10.567,12.808])m.quad(wall,
        [v,inner,mid-.313],[v,outer,f-.313],[v,outer,f],[v,inner,mid]);
      m.quad(wall,[10.567,inner,mid-.313],[12.808,inner,mid-.313],
        [12.808,outer,f-.313],[10.567,outer,f-.313]);
      m.box('eeede3',11.691,outer-.018,b,2.241,.135,f-b-.071);
      for(const v of [9.491,11.659]){
        m.box('stone:898e8d',v,inner-.239,mid-.006,1.978,.231,.01);
        for(let j=-10;j<=10;j++){
          for(const k of [-.041,.039])m.post('metal:b2a994',v+j*.089,inner-.239+k,mid+.003,.014,.004,7);
        }
      }
      for(const sign of [-1,1]){
        m.box(wall,x+sign*1.666,-2.547,b-.015,1.445,.148,8.401);
        m.box('stone:c7c5bb',x+sign*.943,-2.594,2.747,.056,.252,5.123);
      }
      m.box(wall,x,-2.552,b-.015,2.213,.154,2.347);
      m.box(wall,x,-2.552,7.801,2.085,.154,.806);
      m.box('stone:d6cdb7',x,-2.557,2.71,2.154,.394,.075);
      api.fixtures.glazing(m,x,-2.689,2.769,1.904,5.043,2,0,0,'rainGlass:96a9b6');
      for(const h of [3.44,4.82,6.27,7.63])m.box(satin,x,-2.635,h,1.91,.082,.056);
      m.rod(oak,[9.48,-2.236,3.48],[11.648,-2.236,3.48],.042,10);
      for(const u of [9.506,10.566,11.627])m.post(dark,u,-2.236,mid,.025,1.081,10);
      m.box(wall,x,2.492,f+3.967,4.785,10.151,.171);
      for(const v of [-1.957,3.175,6.612]){
        api.fixtures.light(m,x,v,f+3.883,1.381,.263);
      }
    });
  }
  api.thirdStairs=s=>{
    const {b,f}=s.third;
    const a=s.rooms.flight=s.zone([-6.61,.615,7.026,5.37],b,{height:7.956,
      light:.73,opening:[0,-1,0,6.67],span:[-6.591,6.894,b,4.136]});
    const t=s.rooms.tower=s.zone([8.12,-2.415,13.07,7.189],b,{height:7.898,light:.869,
      opening:[0,-1,2.691,.952],span:[9.628,11.50,2.791,7.8]});
    api.leftFlight(s,a,b,f);
    tower(s,t,b,f);
  };
})();
