// Retain the tiled upper signage and the original groups of three
// windows over the old porch in third.py. Window dimensions in metres.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI}=Math,H=PI/2;
  const white='eeece5',trim='metal:adb5b1',black='metal:50585b',dark='rubber:31363a';
  const sideLo=-22.315,sideHi=-7.865,half=(sideHi-sideLo)/2;
  const porch=[[-3.855,7.36,4],[2.685,5.05,3],[6.555,2.10,1]];
  const ground=[sideLo+.5*half,sideLo+1.5*half];
  const upper=Array.from({length:4},(_,i)=>[sideLo+half*(.25+i*.5),1.38+i*.765]);
  // Trim behind the aluminium faces, leaving the external sill and
  // vertical strips of the original facade except in the clear openings.
  api.thirdWindowCuts=[
    ...ground.map(x=>[x-half*.5+.131,-.056,.381,x+half*.5-.131,.084,3.992]),
    ...upper.map(([x,h])=>[x-.835,-.534,5.183,x+.835,.235,5.173+Math.min(h,3.127)]),
    ...upper.map(([x,h])=>[x-.603,-.619,5.193,x+.603,-.522,5.163+Math.min(h,3.137)]),
    ...porch.map(([x,w])=>[x-w*.5+.01,-.044,5.104,x+w*.5-.01,.931,7.884]),
    // The narrow left-hand return cuts through to the front dining area.
    [-7.062,.873,.751,-6.586,5.134,3.863],
    // Existing opaque inner face of the stair tower.
    [9.626,-2.722,2.753,11.507,-2.326,7.841]
  ];
  function leaf(m,w){
    m.face('glass:9abac1',w*.5,0,.082,w-.042,2.164);
    for(const x of [.025,w-.025]){
      m.box(trim,x,0,.023,.049,.086,2.297);
      m.box(black,x,0,.051,.008,.09,2.23);
    }
    for(const z of [.021,2.239])m.box(trim,w*.5,0,z,w,.089,.081);
    m.box('enamel:d0b274',w*.5,0,.846,w-.057,.007,.023);
    for(const d of [-1,1]){
      const x=w-.115;
      m.post('metal:bbc1c2',x,d*.124,.836,.019,.665,12);
      for(const z of [.869,1.471])m.rod(trim,[x,.031*d,z],[x,.124*d,z],.013,9);
      m.box('metal:abaea9',.103,.061*d,2.167,.156,.054,.074);
      m.rod(black,[.077,.057*d,2.221],[.231,.119*d,2.284],.009,7);
    }
    for(const z of [.142,1.997])m.post(dark,.012,0,z,.029,.139,12);
  }
  function doorwall(s,z,b){
    const y=5.249;
    const specs=[[-6.771,-3.625,.817,-.429,'学生餐厅',3,3],[.116,5.544,1.033,6.897,'北侧入口',4,0]];
    for(const [A,x,r,B,name,l,n] of specs){
      const leaves=[[x-r,y,r-.006,0,H],[x+r,y,r-.006,PI,-H]];
      const door=s.door(z,name,leaves,b,leaf);
      if(!s.third.front)s.third.front=door;
      else s.third.north=door;
      s.part(z,m=>{
        const w=B-A;
        for(const [a,e,k] of [[A,x-r,l],[x+r,B,n]]){
          if(k)F.glazing(m,(a+e)/2,y,b,e-a,3.712,k,0,1.361,'glass:92aeb5');
          else m.box(white,(a+e)/2,y,b,e-a,.153,3.712);
          if(k){
            m.box(trim,(a+e)/2,y,b+.833,e-a,.023,.036);
            m.box('metal:b18d57',(a+e)/2,y,b+.873,e-a,.024,.011);
          }
        }
        F.glazing(m,x,y,b+2.324,r*2,1.396,2,0,0,'glass:9cb6be');
        m.box(black,x,y,b+2.317,r*2+.063,.194,.081);
        m.box(trim,x,y,b+.002,r*2+.023,.232,.008);
        m.box('fabric:5d635a',x,y+.996,b,2*r+.349,1.487,.009);
        for(let i=-4;i<=4;i++)m.box('fabric:666b63',x,y+.996+i*.156,b+.009,2*r+.333,.024,.001);
        m.box(white,(A+B)*.5,y,b+3.703,w+.016,.189,.069);
      });
      s.block(A,y-.088,x-r,y+.093,b,3.76);
      s.block(x+r,y-.088,B,y+.093,b,3.76);
    }
    s.solid(-.148,5.227,.579,.198,b,3.76);
    s.solid(-.731,4.438,.899,.872,b,1.939);
    s.part(z,m=>{
      m.box(white,-.148,5.227,b,.554,.215,3.761);
      m.box('stone:898f87',-.148,5.227,b,.581,.231,.231);
      for(const x of [-6.736,6.952])m.box(white,x,5.234,b,.139,.235,3.756);
    });
    api.glazing(s,[[0,y,0,-1,13.667,4.1,24],[-15.08,-.034,0,-1,14.413,4.08,21],[0,-.023,0,-1,15.447,7.9,34]]);
  }
  function sill(m,x,w,b){
    const y=-.033;
    m.face('rainGlass:93a8b1',x,y,b,w,4-b);
    for(const u of [-.5,-.301,0,.301,.5]){
      m.box(trim,x+u*w,0,b,.072,.106,4-b);
      m.box(black,x+u*w,.056,b,.022,.009,4-b);
    }
    for(const z of [b,2.907,3.956])m.box(trim,x,.017,z,w,.095,.056);
    m.box('metal:686e6d',x,.025,b,w,.183,.055);
  }
  function bay(m,x,h){
    const lo=5.178,t=lo+Math.min(h,3.125);
    const glass='rainGlass:92b2bf';
    m.face(glass,x,-.589,lo,1.206,t-lo);
    for(const s of [-1,1]){
      m.quad(glass,[x+s*.601,-.59,lo],[x+s*.824,0,lo],[x+s*.824,0,t],[x+s*.601,-.59,t]);
      m.box(trim,x+s*.6,-.577,lo,.062,.081,t-lo);
      m.box(trim,x+s*.819,.005,lo,.078,.126,t-lo);
      m.box(black,x+s*.813,.081,lo,.01,.017,t-lo);
      m.box('metal:969c97',x+s*.832,.117,lo,.052,.149,t-lo);
    }
    for(const z of [lo,t-.049,t-.454]){
      m.box(trim,x,-.567,z,1.271,.081,.053);
      for(const s of [-1,1])m.box(trim,x+s*.713,-.279,z,.684,.056,.052,s*1.207);
    }
    m.box(trim,x,-.568,lo,.047,.079,t-lo-.401);
    m.box(black,x-.111,-.484,lo+.369,.156,.023,.027);
    m.box('stone:c8bfb0',x,-.158,lo-.077,1.856,1.027,.085);
    m.box('metal:8b887d',x,.348,lo-.092,1.853,.031,.037);
    m.box(white,x,-.223,t,1.766,.842,.068);
  }
  api.thirdGlass=s=>{
    const {b,f,roof}=s.third,{dining,upperHall}=s.rooms;
    doorwall(s,dining,b);
    const x=(sideHi+sideLo)*.5;
    s.solid(x,.049,14.446,.144,b,roof-b);
    s.solid(-6.905,2.628,.206,5.413,b,f-b);
    s.solid(0,.045,15.897,.178,f,roof-f);
    s.part(dining,m=>{
      for(const u of ground)sill(m,u,half-.241,b);
      for(const u of [sideLo,x,sideHi])m.box(white,u,.043,b,.275,.16,3.727);
      m.box(white,x,.021,4.004,14.541,.113,.192);
      F.glazing(m,-6.855,3.003,.741,4.227,3.113,4,H,.924,'glass:9daeb0');
      m.box(white,-6.87,2.62,b,.274,5.361,.323);
      m.box(white,-6.87,2.62,3.826,.241,5.341,.369);
      m.box(white,-6.87,.414,b,.261,.903,3.716);
      m.box(white,-6.87,5.184,b,.243,.167,3.719);
      // Finish the area behind the recessed porch, on the dining side.
      m.box(white,-7.347,.054,b,.965,.169,3.784);
    });
    s.part(upperHall,m=>{
      m.box(white,x,.111,f,14.581,.202,5.178-f);
      let last=sideLo-.128;
      for(const [u,h] of upper){
        const a=u-.815,t=5.178+Math.min(h,3.125);
        m.box(white,(a+last)*.5,.118,5.178,a-last,.201,roof-5.178);
        if(t<roof)m.box(white,u,.118,t,1.655,.201,roof-t+.012);
        bay(m,u,h);
        last=u+.815;
      }
      m.box(white,(sideHi-last)*.5+last,.118,5.178,sideHi-last+.04,.201,roof-5.178);
      m.box(white,-.161,.126,f,15.902,.212,.709);
      m.box(white,-.161,.126,7.877,15.902,.212,roof-7.864);
      let start=-7.972;
      for(const [u,w,n] of porch){
        const a=u-w*.5;
        F.glazing(m,u,-.017,5.099,w,2.799,n,0,.774,'rainGlass:a0b8c1');
        for(let j=0;j<n;j++)m.box(trim,a+w*(j+.5)/n,.018,5.139,.042,.063,2.012);
        m.box(white,(a+start)*.5,.115,5.089,a-start+.028,.202,2.814);
        m.box('stone:c7bfae',u,.108,5.039,w+.156,.428,.069);
        start=u+w*.5;
      }
      m.box(white,(start+7.946)*.5,.115,5.102,7.946-start,.202,2.806);
    });
  };
})();
