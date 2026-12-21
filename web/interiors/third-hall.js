// 第三餐饮大楼. Use the same axes as east(b) in third.py, translated
// 38.825 m along its frontage. No change to the outdoor mesh on disk.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const b=.429,f=4.39,roof=8.461,lo=-22.145,hi=13.148,back=16.741;
  const wall='f0eee7',metal='metal:abaea7';
  function porch(s){
    // The original entrance stones and street paving stay in place.
    s.platform(-7.827,-1.035,7.827,.021,(x,y)=>y<-.68?.173:y<-.34?.301:b,false,true);
    s.platform(-6.815,0,7.021,5.257,b,false,true);
    for(const x of [-7.645,.075,5.375,7.665])s.solid(x,.301,.536,.684,b-.041,3.841);
    for(const x of [-6.845,7.185])s.solid(x,2.656,.301,5.322,b-.025,3.765);
    s.solid(-6.345,1.562,.631,2.007,b,1.188);
    s.solid(2.321,.956,3.863,.254,b,2.213);
    s.solid(1.433,3.695,2.039,.119,b,.912);
    for(const x of [-4.201,1.514,5.648])s.illuminate(x,3.871,3.964,4.66);
    s.part(s.exterior,m=>{
      for(const x of [-4.201,1.514,5.648]){
        m.box('metal:666861',x,3.868,4.117,1.334,.324,.075);
        m.box('lit:fff4db',x,3.868,4.103,1.245,.25,.023);
      }
      // Trim the new, full-height opening over the escalator.
      for(const y of [1.541,3.424])m.box('metal:bcbebb',-1.69,y,4.157,5.833,.157,.237);
      m.box('metal:bfc4c1',1.183,2.479,4.156,.158,1.919,.236);
      m.box('metal:a1a8a6',-4.831,2.479,4.167,.13,1.968,.229);
    });
  }
  function platforms(s){
    const {dining,upperHall}=s.rooms;
    // The first-floor porch and the door thresholds are outdoor surfaces.
    s.platform(lo,.017,-6.89,5.25,b);
    s.platform(lo,5.25,7.137,7.127,b);
    s.platform(lo,7.126,hi,back,b);
    s.platform(7.136,5.25,8.276,7.127,b);
    const upper=[];
    function level(x,y,X,Y){
      s.platform(x,y,X,Y,f);
      upper.push([(x+X)/2,(y+Y)/2,X-x,Y-y]);
    }
    level(lo,.014,-2.684,5.394);
    level(-2.684,.014,1.137,1.62);
    level(1.137,.014,7.856,5.394);
    level(-2.684,3.34,1.137,5.394);
    level(lo,5.394,8.276,7.127);
    level(lo,7.126,hi,back);
    s.part(dining,m=>{
      m.box('terrazzo:d7d3c4',-14.511,2.637,b-.133,15.316,5.275,.133);
      m.box('terrazzo:d7d3c4',-6.944,6.179,b-.133,30.438,1.915,.133);
      m.box('terrazzo:d7d3c4',-4.498,11.94,b-.133,35.342,9.65,.133);
      for(const [x,y,w,d] of upper){
        m.box('marble:e0d9c6',x,y,f-.136,w,d,.136);
        if(y>5.39||x< -7.2)m.box('eeece6',x,y,f-.201,w,d,.061);
      }
    });
    s.part(upperHall,m=>{
      m.box(wall,-7.085,2.719,roof,30.357,5.406,.093);
      m.box(wall,-4.522,11.088,roof,35.471,11.368,.093);
    });
    // No access to the sealed part of the original north return.
    s.solid(7.122,5.637,.185,1.033,b,3.78);
    s.solid(7.865,2.672,.182,5.458,f,roof-f);
    s.solid(8.06,5.288,.426,.157,b,roof-b);
    s.solid(12.992,7.127,.383,.141,b,roof-b);
  }
  function finish(s,z,h,H,top){
    const height=H-h;
    const walls=[[lo,8.362,.185,16.916],[hi,11.999,.179,9.881],[-4.479,back,35.423,.189]];
    if(top)walls.push([7.865,2.661,.165,5.415],[7.998,5.297,.447,.176]);
    else walls.push([7.601,5.226,1.342,.199],[7.963,5.986,.564,1.493]);
    for(const [x,y,w,d] of walls)s.solid(x,y,w,d,h,height);
    const lighting=z.ceiling=F.ceiling(-20.26,2.605,H-.138,3.463,3.093,10,5,1.719,.226);
    const lamps=[],grilles=[];
    lighting.each((x,y,v)=>{
      if(y<5.284&&(top?x>7.308||x> -4.491&&x<2.645:x> -7.795))return;
      if(y<7.72&&x>7.174)return;
      if(x< -8.614&&(y<4||y>7.72))return;
      lamps.push([x,y,v]);
      if(x< -10||y>8.119)grilles.push([x+1.559,y+.027,v+.054]);
    });
    s.part(z,m=>F.light(m,0,0,0,1.72,.229),lamps,46);
    s.part(z,m=>{
      m.box('metal:bfc1b9',0,0,0,.422,.591,.089);
      for(let j=-4;j<=4;j++)m.box('metal:717970',j*.043,0,-.003,.027,.527,.011);
    },grilles,19);
    s.part(z,m=>{
      for(const [x,y,w,d] of walls){
        m.box(wall,x,y,h,w,d,height);
        m.box('marble:8e8e83',x,y,h,w+.026,d+.027,.14);
        m.box(metal,x,y,h+.149,w+.031,d+.034,.012);
        m.box('panel:d3cabb',x,y,H-.162,w+.096,d+.094,.159);
      }
      for(const v of [-7.46,7.616]){
        for(const u of [8.966,15.656]){
          m.box('e5e4dc',v,u,h,.566,.59,height);
          m.box('stone:969282',v,u,h,.607,.631,.157);
          m.box('metal:a79570',v,u,h+.162,.59,.614,.036);
          m.box('metal:cac6b9',v,u,H-.169,.682,.716,.173);
          m.contact(v,u,h+.002,1.41,1.42,.463);
        }
      }
    });
    for(const x of [-7.46,7.616])for(const y of [8.966,15.656])s.solid(x,y,.607,.631,h,height);
  }
  function build(s){
    const zone=(z,h)=>s.zone([lo,.013,hi,back],z,{height:h-z,
      opening:[0,-1,0,0],span:[lo,hi,z+.17,h-.356]});
    s.third={b,f,roof};
    s.rooms={dining:zone(b,f-.201),upperHall:zone(f,roof)};
    s.rooms.dining.bays=new Float32Array([
      -18.702,.04,7.225,1,3.449,b+.087,3.965,.151,.406,2.51,2.175,0,
      -3.625,-5.253,7,1,3.136,b+.145,3.902,.163,b,2.364,.82,0
    ]);
    s.rooms.upperHall.bays=new Float32Array([
      -20.509,.586,3.6125,3,.566,5.2,6.539,.651,5.183,.991,0,0,
      -16.896,.586,3.6125,2,.566,6.539,7.216,.651,5.183,.991,0,0,
      -13.284,.586,3.6125,1,.566,7.216,7.996,.651,5.183,.991,0,0,
      -.081,.027,15.56,0,7.498,5.138,7.839,.243,5.127,1.987,1.023,0
    ]);
    porch(s);
    platforms(s);
    finish(s,s.rooms.dining,b,f-.201,false);
    finish(s,s.rooms.upperHall,f,roof,true);
    api.thirdGlass(s);
    api.thirdStairs(s);
    api.thirdTables(s);
    api.thirdMeals(s);
    api.thirdService(s);
    api.thirdReturns(s);
    api.thirdGuide(s);
    api.thirdDetail(s);
    const updateMeals=api.thirdGuests(s);
    api.thirdDirectory(s);
    api.people.simulation(s);
    s.update(updateMeals);
  }
  api.register({id:'dining3',title:'第三餐饮大楼',
    origin:[-124.966,413.353,1.9390470501386772],
    entry:['w279301641',-3.625,-9.741,0,.021],focus:[-4.51,7.588],radius:22.47,height:10.03,
    transitions:[2.56],
    cover:[[lo,.066,7.88,16.758,8.569],[7.88,5.198,13.352,16.823,8.725],[8.178,-2.681,12.973,5.357,10.791]],
    cuts:[
      [-22.246,.013,.412,-6.879,5.394,8.483],
      [-22.246,5.335,.412,13.216,16.836,8.483],
      [-6.922,4.921,.424,7.044,5.461,4.168],
      [-7.884,.035,4.387,7.833,5.412,8.483],
      [-4.992,1.431,.442,4.451,3.558,5.518],
      [8.187,-2.522,1.091,12.932,7.591,8.687],
      ...api.thirdWindowCuts
    ],build});
})();
