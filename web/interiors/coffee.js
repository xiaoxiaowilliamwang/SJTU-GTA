// The west side of 一号餐饮大楼, facing 思源西路. Coordinates are local to
// the centre of street10.woodcafe's double door. Only the streamed, solo
// copy of the shop loses its glazing and the two overlapping inner blocks.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {cos,sin,PI}=Math,H=PI/2,base=.119;
  const edge='metal:292928',stile='metal:424448',warm='lit:ffdfa0';

  function jar(m,far){
    const clay='enamel:b96642',rim='enamel:dd8860';
    m.contact(0,.014,.001,1.06,.828,.61);
    let r=.166;
    for(let i=0;i<10;i++){
      const a=.008+.052*i,b=.18+.077*sin((i+1)*.288-.334);
      m.post(clay,0,0,a,r,.05,far?10:21,b);
      m.post(rim,0,0,a+.045,b+.003,.009,far?10:21,b+.001);
      r=b;
    }
    m.post(clay,0,0,.527,r,.056,16,.204);
    m.post('soil:614132',0,0,.576,.191,.012,16);
    m.oval('leaf:315825',0,0,.716,.246,.248,.228,0,far?10:21,far?6:11);
    if(far)return;
    // Globe-shaped boxwood. Twigs radiate from the core so new leaves
    // catch the sky even along the lower rim of the crown.
    const tones=['355f34','486f2d','395f31','5b7733','517e35','74933f','659141'];
    for(let k=0;k<527;k++){
      const a=k*2.39996,n=(k+.5)/527,lat=1.685*n-.686;
      const u=Math.sqrt(1-lat*lat),r=.222+.017*cos(3.117*k),h=.715+.221*lat;
      const x=r*u*cos(a),y=r*u*sin(a);
      const mottle=(k*53)%4;
      const tone='leaf:'+tones[mottle+Math.floor(n*3.99)];
      for(const side of [-1,1]){
        const dir=a+side*(.614+.247*sin(45*k));
        F.leaf(m,[x,y,h],dir,.035+.019*u,.015,.008+lat*.035+.014*sin(3.476*k),.019,tone,true);
      }
    }
  }
  function shopfront(s,z){
    const span=1.224,lever=1.246;
    s.coffee.door=s.door(z,'思源西路',[
      [-span,-.178,span-.005,0,H],[span,-.178,span-.005,PI,-H]],base,(m,w)=>{
      F.glassDoor(m,w);
      for(const side of [-1,1]){
        m.slab(edge,w-.168,.062*side,lever,.13,.02,.121,.012);
        m.rod('metal:bba269',[w-.136,side*.105,.695],[w-.136,side*.105,1.51],.014,10);
      }
    });
    for(const [a,b] of [[-11.56,-span],[span,6.89]])s.block(a,-.356,b,.048,.031,3.34);
    s.part(z,m=>{
      for(const i of [-1,1]){
        const x=1.746*i;
        m.box(stile,x,-.161,base,1.042,.381,2.85);
        for(const v of [1.068,2.05])m.box(edge,x,-.355,v,1.041,.019,.008);
        m.box(edge,x,-.38,1.818,.099,.124,.156);
        m.box(warm,x,-.411,1.805,.067,.091,.018);
        m.box('metal:4a4035',1.246*i,-.176,base,.061,.125,2.56);
        m.box('oak:75442d',x,.062,base,1.046,.071,2.895);
      }
      F.glazing(m,0,-.174,2.583,2.487,.379,2,0,0,'exposed');
      m.box(edge,0,-.178,2.563,2.571,.142,.085);
      m.box('metal:b9a384',0,-.281,base-.049,2.539,.409,.051);
      m.box('rubber:342e2b',0,.723,base,2.349,1.304,.009);
      for(let i=0;i<38;i++)
        m.box('rubber:4b4037',0,.119+i*.032,base+.009,2.281,.01,.003);
      m.box('metal:232825',0,.143,2.574,.659,.132,.237);
      m.sign('cafeExit',0,.214,2.598,.588,.188,PI,true);
      for(const [x,w,h,n] of [[-8.167,6.701,2.643,5],[-3.213,1.912,2.963,1],[4.54,4.592,2.963,4]]){
        const y=-.117;
        F.glazing(m,x,y,.729,w,h-.729,n,0,.419,'solarGlass:a4cbd4');
        m.box('oak:a9744f',x,y,.086,w,.238,.655);
        m.box('metal:3a3834',x,y,.707,w,.266,.047);
        m.box('oak:81513a',x,.041,h-.036,w,.166,3.669-h);
        for(let i=0;i<6;i++)m.box('oak:c09055',x,y-.129,.113+i*.098,w,.022,.079);
      }
      m.box('brick:a36245',-4.483,.076,base,.687,.257,3.442);
      m.box('metal:383435',-4.483,.171,base,.711,.133,.121);
      m.box('oak:855836',-.955,.057,2.953,6.75,.22,.69);
    });
    for(const side of [-1,1])s.illuminate(side*1.746,-.752,1.77,2.258);
    const pots=[[-1.998,-.684,.075,-.84],[1.797,-.654,.075,.84]];
    // A freestanding menu between the first pot and the door jamb. The
    // uprights sit on the paving and stay outside the inward leaf sweep.
    const mx=-1.483,my=-.946;
    s.solid(mx,my,.542,.239,.075,1.48);
    s.part(s.exterior,m=>{
      m.slab('metal:323432',0,0,0,.493,.231,.029,.027);
      for(const x of [-.197,.197]){
        m.box(edge,x,.018,.027,.032,.042,1.479);
        m.post('metal:696c67',x,0,.027,.019,.009,11);
      }
      m.box(edge,0,.018,.774,.551,.049,.704);
      m.sign('coffeeStreet',0,-.01,.788,.531,.679);
      m.box('metal:ca843e',0,.012,1.478,.558,.062,.024);
      m.contact(0,0,.002,.742,.492,.52);
    },[[mx,my,.075,.081]],34);
    for(const [x,y] of pots)s.solid(x,y,.492,.497,.07,.935);
    for(const far of [false,true]){
      const part=s.part(s.exterior,m=>jar(m,far),pots,65);
      if(part)part.detail={far,distance:12};
    }
  }

  function pendant(m){
    m.post(edge,0,0,.216,.009,.951,7);
    m.post('metal:c2914f',0,0,.161,.05,.079,12);
    m.post('metal:274141',0,0,.038,.181,.134,18,.072);
    m.post('metal:d69f59',0,0,.025,.182,.015,18);
    m.post('light:ffdc8f',0,0,.021,.17,.006,18);
    m.oval(warm,0,0,.013,.043,.043,.046,0,10,5);
  }
  function room(s,z){
    // The difference between pavement, threshold and finished floor is 44 mm.
    s.platform(-11.47,-.17,6.741,9.481,base);
    s.platform(-1.283,-1.304,1.283,-.168,.082,false);
    s.block(-11.718,-.175,-11.392,9.651);
    s.block(6.678,-.175,6.923,9.651);
    s.block(-11.512,9.425,6.804,9.718);
    z.ceiling=F.ceiling(-10,1.75,3.235,2.998,3,6,3,.18,.18);
    s.part(z,m=>{
      m.box('stone:b8a68c',-2.372,4.635,.08,18.295,9.763,.038);
      m.box('parquet:a77751',-7.925,4.801,base-.014,7.09,9.555,.015);
      m.box('metal:b79357',-4.379,4.821,base-.012,.032,9.496,.013);
      m.box('brick:995943',-2.351,9.514,base,18.338,.179,3.46);
      for(const x of [-11.49,6.778]){
        m.box(x<0?'e6d2ac':'brick:a9664d',x,4.741,base,.201,9.605,3.497);
        m.box('oak:744126',x+(x<0?.105:-.105),4.741,base,.04,9.444,.134);
      }
      m.box('oak:69462e',-2.351,9.384,base,18.338,.129,.133);
      m.box('metal:363433',-2.389,4.727,3.581,18.236,9.853,.096);
      for(const x of [-10.98,-7.543,-4.129,-.704,2.619,6.004]){
        m.box('oak:8a4b30',x,4.732,3.332,.196,9.629,.282);
        m.box('metal:4b3127',x,4.732,3.31,.229,9.629,.028);
      }
      for(const y of [1.75,4.75,7.75])m.box(edge,-2.531,y,3.299,15.883,.044,.044);
      z.ceiling.each((x,y,Z)=>{
        m.post('metal:292826',x,y,Z,.092,.113,11);
        m.post('light:ffedbd',x,y,Z-.007,.073,.01,11);
      });
      for(const y of [2.683,2.908,8.6]){
        m.rod('metal:705949',[-11.4,y,3.458],[6.682,y,3.458],.071,9);
        for(let j=0;j<8;j++)m.rod('metal:3f3937',[-11+2.39*j,y,3.459],[-10.93+2.39*j,y,3.459],.082,9);
      }
      for(const [x,y] of [[-8.94,3.68],[-1.68,5.77],[5,5.77]]){
        m.box('metal:373637',x,y,3.359,1.124,1.124,.203);
        m.box('metal:535651',x,y,3.321,.988,.988,.039);
        for(let j=-6;j<=6;j++)m.box('metal:252625',x,y+.057*j,3.308,.846,.034,.029);
      }
    });
    s.part(z,pendant,[-9.73,-7.95,-6.17].map(x=>[x,.855,2.438]).concat(
      [-9.591,-6.389].flatMap(x=>[[x,4.522,2.387],[x,7.496,2.372]]),
      [-1.732,-.031,1.67,3.371].map(x=>[x,3.942,2.423])),42);
  }
  function build(s){
    const hall=s.zone([-11.393,-.175,6.681,9.426],base,{
      height:3.466,opening:[0,-1,.114,.824],span:[-11.457,6.58,.736,2.94]});
    s.rooms={coffee:hall};
    s.shop='coffee';
    s.coffee={};
    api.glazing(s,[[-2.356,-.133,0,-1,18.028,3.012,23]]);
    api.coffeeArt(s);
    shopfront(s,hall);
    room(s,hall);
    api.coffeeBar(s,hall,base);
    api.coffeeSeats(s,hall,base);
    api.coffeeReading(s,hall,base);
    api.coffeeService(s,hall,base);
    api.people.simulation(s);
  }
  api.register({id:'coffee',title:'一餐西侧咖啡店',
    origin:[-316.2181437063462,-101.26187484065844,1.8346763267948965],
    entry:['w279306689',0,-2.231,0,.075],focus:[-2.25,4.681],radius:13.14,height:3.931,
    cover:[[-11.68,-.26,6.918,9.763,3.792],[-11.506,-1.498,-4.933,-.26,2.792]],
    cuts:[[-11.526,-.381,.094,-4.824,.171,2.608],
      [-4.176,-.744,.101,6.86,.171,2.953],
      [-11.512,.048,.103,6.833,9.628,3.653]],build});
})();
