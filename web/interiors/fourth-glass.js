// The two side wings have paired, individually projecting windows. Cut
// through the opaque skin only behind their new frames and glazing. The
// three central lights are full bays, separated by the original pier grid.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,{PI}=Math,H=PI/2;
  const ivory='efeee9',plinth='stone:9a9c97',frame='metal:c4c6c4',dark='metal:474d4e',gold='metal:b5915a';
  const bays=Array.from({length:10},(_,i)=>(i<5?-1:1)*(10.67+2.11*(i%5)));
  api.fourthWindowCuts=[
    [-8.757,-.451,.376,8.757,.449,4.337],
    ...[-5.82,0,5.82].map(x=>[x-2.752,-.224,4.973,x+2.752,.445,7.966]),
    ...bays.flatMap(x=>[.95,5.11].map(z=>[x-.767,-.367,z-.012,x+.767,.414,z+2.718]))
  ];
  // Inclined quads and five metal supports in the old static entrance.
  // Last 90 mm of the upper end shared the height of the glass canopy.
  const legacy=new Set([0x808a90,0xb6bdc2,0x1849471,0x2f2c25,0x8e8e88]);
  api.fourthRamp=(a,b,c,k)=>legacy.has(k)&&[a,b,c].every(p=>
    p.x>.493&&p.x<6.456&&p.y>-.583&&p.y<-.493&&p.z>.413&&p.z<4.875);
  function door(s,name,A,B,x,y,r,n){
    const {b,f}=s.fourth,h=f-b-.246;
    const leaves=[[x-r,y,r-.009,0,H],[x+r,y,r-.009,PI,-H]];
    const z=s.rooms.dining;
    const entry=s.door(z,name,leaves,b,(m,w)=>{
      F.glassDoor(m,w);
      for(const d of [-1,1]){
        m.box('enamel:9f2d2b',w/2,d*.011,.867,w-.076,.007,.079);
        for(let j=0;j<3;j++)m.box('f4d99e',w/2+(j-1)*.061,d*.017,.88,.031,.007,.052);
        m.box(frame,.171,d*.062,2.268,.214,.043,.052);
        m.rod('metal:494d4d',[.17,d*.068,2.299],[.061,d*.136,2.416],.01,8);
      }
    });
    s.part(z,m=>{
      for(const [a,v] of [[A,x-r],[x+r,B]]){
        const w=v-a,u=a+w*.5;
        if(w<.17){m.box(ivory,u,y,b,w,.14,h);continue}
        F.glazing(m,u,y,b,w,h,Math.max(1,Math.round(w/n)),0,h-2.47,'glass:94afb5');
        m.box(frame,u,y,b+.078,w,.131,.097);
        m.box(frame,u,y,b+.868,w,.059,.046);
        m.box(gold,u,y,b+.915,w,.024,.015);
      }
      F.glazing(m,x,y,b+2.486,2*r,h-2.486,2,0,0,'glass:9ab7bf');
      m.box(dark,x,y,b+2.467,2*r+.048,.179,.068);
      m.box(frame,x,y,b+.001,r*2,.198,.005);
      for(let i=-2;i<=2;i++)m.box('rubber:484948',x,y+i*.035,b+.007,r*2,.004,.004);
      m.box('rubber:434541',x,y+.943,b+.002,r*2+.208,1.266,.009);
      for(let i=-9;i<=9;i++)m.box('rubber:55534b',x+i*.086,y+.943,b+.012,.016,1.226,.003);
    });
    s.block(A,y-.07,x-r,y+.07,b,h);s.block(x+r,y-.07,B,y+.07,b,h);
    return entry;
  }
  function cases(s,z,h,ceil,top){
    const low=top?5.103:.943;
    const glass='rainGlass:a7bac0';
    for(const d of [-1,1])s.solid(d*14.451,.445,11.545,.175,h,ceil-h);
    s.part(z,m=>{
      for(const d of [-1,1]){
        const x=14.451*d;
        m.box(ivory,x,.427,h,11.573,.221,low-h);
        m.box(ivory,x,.427,low+2.695,11.57,.221,ceil-low-2.695);
        m.box(plinth,x,.454,h,11.55,.212,.133);
        for(const [u,w] of [[9.281,1.245],[20.052,.369]])
          m.box(ivory,u*d,.4,low,w,.272,2.71);
        for(let i=0;i<4;i++)m.box(ivory,d*(11.725+2.11*i),.413,low,.607,.261,2.719);
      }
    });
    s.part(z,m=>{
      F.glazing(m,0,-.209,.002,1.525,2.693,2,0,.718,glass);
      for(const d of [-1,1]){
        m.box(ivory,.795*d,.126,0,.074,.805,2.706);
        m.box(frame,d*.742,-.195,0,.039,.181,2.689);
        m.box(dark,d*.111,-.119,.562,.152,.039,.026);
      }
      m.box(frame,0,-.223,1.914,1.508,.147,.046);
      m.box('metal:8e9698',0,-.177,0,.029,.118,1.919);
      m.box('stone:d7d5cc',0,.166,-.057,1.694,.928,.074);
      m.box('metal:9a9995',0,.609,-.066,1.676,.032,.065);
      m.box(ivory,0,.144,2.69,1.693,.815,.062);
      m.contact(0,.261,.018,1.337,.272,.235);
    },bays.map(x=>[x,0,low]),65);
  }
  function clerestory(s){
    const {f,roof}=s.fourth;
    s.solid(0,-.071,17.528,.199,f,roof-f);
    s.part(s.rooms.upperHall,m=>{
      m.box(ivory,0,.094,f,17.492,.524,.464);
      m.box('stone:aaa8a3',0,.114,f,17.522,.562,.126);
      m.box(ivory,0,.135,7.906,17.469,.525,roof-7.906);
      for(const x of [-5.82,0,5.82]){
        F.glazing(m,x,-.095,5.018,5.396,2.926,5,0,.947,'rainGlass:abbfc3');
        m.box(frame,x,-.081,5.971,5.393,.149,.052);
        m.box('stone:d2cfc5',x,.063,4.993,5.571,.569,.064);
        for(let k=-2;k<=2;k++){
          m.box('metal:d7d8d3',x+k*1.079,-.033,5.963,1.062,.095,.039);
          m.box('metal:878d8f',x+k*1.079,-.019,6.015,.131,.044,.019);
        }
      }
      for(const x of [-2.91,2.91,-8.655,8.655])m.box(ivory,x,.11,f,Math.abs(x)<3?.479:.316,.694,roof-f);
    });
  }
  api.fourthGlass=s=>{
    const {b,f,roof}=s.fourth;
    const {dining,upperHall}=s.rooms;
    cases(s,dining,b,f-.246,false);
    cases(s,upperHall,f,roof,true);
    clerestory(s);
    s.fourth.front=door(s,'美食广场',-8.558,-3.159,-5.94,-.315,.956,.923);
    s.fourth.side=door(s,'扶梯旁门',3.06,8.68,7.477,2.639,.82,.921);
    const walls=[[0,2.639,6.128,.166],[-2.909,1.162,.459,3.076],[8.642,1.219,.241,3.04],[-8.648,.043,.224,.896]];
    for(const [x,y,w,d] of walls)s.solid(x,y,w,d,b,f-b-.236);
    s.solid(2.91,-.12,.49,.541,b,4.01);
    s.part(dining,m=>{
      for(const [x,y,w,d] of walls){
        m.box(ivory,x,y,b,w,d,f-b-.231);
        m.box(plinth,x,y,b,w+.026,d+.028,.159);
      }
      m.box(ivory,2.91,-.121,b,.49,.55,3.995);
      for(const x of [-2.91,2.91]){
        m.box('stone:bbb9ad',x,-.103,b,.529,.605,.181);
        m.box(frame,x,-.103,b+.182,.514,.593,.021);
      }
    });
    for(const [z,h,t] of [[dining,.982,3.612],[upperHall,5.113,7.781]]){
      z.bays=new Float32Array([
        -19.11,-.237,2.11,4,.754,h,t,.216,h,1.946,0,0,
        10.67,-.237,2.11,4,.754,h,t,.216,h,1.946,0,0,
        ...(z===dining?[-5.82,-.316,5.81,0,2.638,b+.135,4.237,.193,b,2.431,0,0,
          5.861,2.626,5.788,0,2.79,b+.135,4.237,.193,b,2.431,0,0]:
          [-5.82,-.109,5.82,2,2.66,5.069,7.871,.235,5.042,.997,.962,0])
      ]);
    }
    api.glazing(s,[[-5.845,-.314,0,-1,5.381,4.2,21],[0,-.112,0,-1,17.247,7.98,32],
      ...bays.map(x=>[x,-.207,0,-1,1.481,7.815,15])]);
  };
})();
