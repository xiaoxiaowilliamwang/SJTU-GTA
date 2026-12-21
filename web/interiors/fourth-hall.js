// 西立面与四餐大厅。Same frame as four8.front, measured in metres.
// Keep the original canopy, inscription, steps and all unvisited wings.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const b=.381,f=4.585,roof=8.584,lo=-20.23,hi=20.23,back=18.73;
  const cream='f4f1e9',edge='stone:b6b6ae',alloy='metal:bebbb5';
  function levels(s){
    const {dining,upperHall}=s.rooms;
    // The silver cladding above the canopy is part of the original shell.
    // The apron has three 127 mm risers, with both ground thresholds set
    // flush with the last tread. The moving stair has its own floor.
    s.platform(-8.787,-1.367,8.787,-.315,(_,y)=>y< -1.007?.127:y<-.647?.254:b,false,true);
    s.platform(-8.71,-.315,-2.897,.407,b);
    s.platform(-2.897,-.315,8.672,2.639,b,false,true);
    s.platform(lo,.407,-2.897,2.639,b);
    s.platform(8.672,.407,hi,2.639,b);
    s.platform(lo,2.639,hi,back,b);
    const tiles=[];
    function level(x,y,X,Y){
      s.platform(x,y,X,Y,f);
      tiles.push([(x+X)/2,(y+Y)/2,X-x,Y-y]);
    }
    // Landing and cutout for the diagonal run visible from Nanyang West Rd.
    level(-8.675,-.119,8.675,.41-.154);
    level(-8.675,.256,-.448,1.974);
    level(3.371,.256,8.675,1.974);
    level(lo,.407,-8.675,1.974);
    level(8.675,.407,hi,1.974);
    level(lo,1.974,hi,3.037);
    // Return stair. Leave the landing open all the way up to the soffit.
    level(lo,3.037,12.432,9.238);
    level(17.064,3.037,hi,9.238);
    level(lo,9.238,hi,back);
    s.part(dining,m=>{
      m.box('marble:dedcd6',0,9.571,b-.138,40.48,18.337,.138);
      m.box('marble:dedcd6',0,.079,b-.138,17.445,.683,.138);
      m.box('stone:9b9c98',0,-.32,b-.071,17.483,.132,.071);
      for(const [x,y,w,d] of tiles){
        m.box('terrazzo:e5ded2',x,y,f-.17,w,d,.17);
        m.box('e8e6df',x,y,f-.246,w,d,.077);
      }
    });
    s.part(upperHall,m=>{
      m.box(cream,0,9.523,roof,40.55,18.526,.186);
      m.box(cream,0,.026,roof,17.512,.532,.186);
    });
  }
  function perimeter(s,zone,z,ceiling){
    const w=hi-lo,H=ceiling-z;
    const walls=[[0,back,w+.19,.184],[lo,9.512,.193,18.585],[hi,9.512,.193,18.585]];
    for(const [x,y,d,l] of walls)s.solid(x,y,d,l,z,H);
    s.part(zone,m=>{
      for(const [x,y,d,l] of walls){
        m.box(cream,x,y,z,d,l,H);
        m.box('marble:83837c',x,y,z,d+.041,l+.041,.122);
        m.box(alloy,x,y,z+.121,d+.047,l+.047,.009);
        m.box(edge,x,y,ceiling-.133,d+.083,l+.083,.136);
        m.box(cream,x,y,ceiling-.098,d+.129,l+.129,.107);
      }
    });
  }
  function light(s,zone,z,ceiling){
    const lights=zone.ceiling=F.ceiling(-18.445,1.981,ceiling-.111,3.349,2.556,12,7,1.629,.193);
    const strips=[],air=[];
    lights.each((x,y,h)=>{
      if(x>12.26&&x<17.215&&y>2.971&&y<9.545)return;
      if(x> -2.95&&x<8.9&&y<2.84)return;
      strips.push([x,y,h]);
      if((x< -8.8||x>9||y>7.713)&&y<13.2)air.push([x+.05,y+1.191,h+.072]);
    });
    s.part(zone,m=>F.light(m,0,0,0,1.628,.192),strips,57);
    s.part(zone,m=>{
      m.box('metal:cfcecc',0,0,0,.493,.492,.035);
      for(let i=0;i<5;i++){
        const d=.434-i*.069;
        m.box(i%2?'e1e0dc':'metal:999991',0,0,-i*.005-.007,d,d,.01);
      }
    },air,22);
  }
  function build(s){
    const zone=(z,h)=>s.zone([lo,-.326,hi,back],z,{height:h-z,
      opening:[0,-1,.239,.05],span:[lo,hi,z+.219,h-.339]});
    s.fourth={b,f,roof,lo,hi,back};
    s.rooms={dining:zone(b,f-.246),upperHall:zone(f,roof)};
    levels(s);
    for(const [zone,h,top] of [[s.rooms.dining,b,f-.246],[s.rooms.upperHall,f,roof]]){
      perimeter(s,zone,h,top);light(s,zone,h,top);
    }
    api.fourthGlass(s);
    api.fourthStairs(s);
    api.fourthDetail(s);
    api.fourthWindows(s);
    api.fourthTables(s);
    api.fourthGuide(s);
  }
  api.register({id:'dining4',title:'第四餐饮大楼',
    origin:[-723.0555495777168,232.82060489121534,-1.20036844311942],
    entry:['w221476871',-5.94,-9.809,.362,.212],focus:[0,8.582],radius:24.61,height:9.26,
    transitions:[2.483],
    cover:[[lo,.39,hi,back,8.712],[-8.83,-.322,8.83,.394,8.693],[-8.84,-2.741,8.84,-.319,4.526]],
    cuts:[[-20.27,.391,.37,20.27,18.866,8.599],...api.fourthWindowCuts],
    replaceFace:api.fourthRamp,build});
})();
