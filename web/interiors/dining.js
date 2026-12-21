// Local coordinates originate at the middle of the actual glass frontage.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin}=Math,H=PI*.5;
  function firstFacade(s,z,b){
    const leaves=[];
    for(const [i,x] of [-5.25,5.25].entries()){
      const span=1.343;
      s.platform(x-1.836,-3.102,x+1.834,.019,b,false);
      leaves.push(s.door(z,i?'一餐南门 · 右':'一餐南门 · 左',
        [[x-span,-.161,span-.004,0,H],[x+span,-.161,span-.004,PI,-H]],b,F.glassDoor));
    }
    s.block(-12.541,-.296,-6.592,.109,b,4.71);
    s.block(-3.904,-2.512,3.904,.101,0,4.49);
    s.block(6.592,-.296,12.51,.109,b,4.71);
    s.part(z,m=>{
      for(const side of [-1,1]){
        F.glazing(m,side*9.552,-.037,b,5.967,4.422,6,0,1.331,'solarGlass:9cacac');
        m.box('d3d4ce',side*9.526,-.01,b+1.241,5.89,.137,.041);
        F.glazing(m,side*5.25,-.161,b+2.488,2.724,1.974,3,0,1.296,'solarGlass:9cacac');
        for(const d of [-1,1])m.box('metal:c8cabe',side*5.25+d*1.356,-.133,b,.102,.223,4.436);
        m.box('metal:a4aba0',side*5.25,-.124,b,2.719,.428,.023);
        m.box('fabric:425a5a',side*5.25,.979,b,2.91,1.815,.016);
        for(let i=0;i<13;i++)m.box('fabric:536364',side*5.25,.141+.143*i,b+.016,2.866,.032,.003);
        F.suspended(m,'diningOut',side*5.25,.13,b+2.756,1.714,.572,PI,b+4.543);
        m.sign('diningOut',side*5.25,.087,b+2.77,1.714,.572,0);
      }
      m.box('d4c8ad',0,.004,b,7.758,.211,4.482);
      m.box('d5d0c1',0,-.079,b+4.338,25.05,.437,.247);
      m.box('oak:956139',0,.106,b+1.483,5.876,.099,1.07);
      m.sign('canteenSign',0,.167,b+1.529,5.764,.986,PI);
      m.box('marble:91846f',0,.128,b+.016,7.721,.061,.15);
      m.box('d1c9bc',0,.122,b+.631,4.629,.073,.411);
    });
    s.part(s.exterior,m=>{
      for(let j=-3;j<=3;j++){
        const x=j*1.58;
        m.box('metal:73716a',x,-.705,11.796,.126,.448,.074);
        m.box('metal:545759',x,-.945,11.73,.386,.124,.131);
        m.box('light:ffedba',x,-.926,11.706,.368,.105,.035);
      }
      m.sign('pantry',0,-2.264,.573,6.554,2.61);
      m.box('metal:a6a7a0',0,-2.279,3.339,6.739,.056,.046);
      m.box('metal:a6a7a0',0,-2.279,.517,6.739,.056,.04);
      for(const x of [-5.25,5.25]){
        m.box('paving:b7b2ab',x,-1.535,.086,3.618,3.09,.054);
        m.box('light:fff3ce',x,-.236,2.928,2.472,.052,.058);
      }
    });
    for(const x of [-5.25,5.25])s.illuminate(x,-1.272,2.726,4.689);
    // Tree beds sit in the original lawn, clear of the two long cycle bays
    // and of the first two mission givers on the south forecourt.
    for(const side of [-1,1]){
      const x=side*13.514;
      s.plant('tree_camphor_near',x,-7.798,.116,side<0?1.047:.949,1.754*side);
      // The cross-campus path from the lost umbrella to its owner
      // runs diagonally across the south lawn. Leave it open in both directions.
      s.part(s.exterior,m=>{
        for(const edge of [-1,1]){
          m.box('stone:adaea1',x+edge*1.734,-7.741,.012,.184,5.582,.189);
          m.box('stone:adaea1',x,-7.741+edge*2.714,.012,3.505,.157,.188);
        }
        m.box('brick:64483b',x,-7.741,-.02,3.448,5.446,.156);
        m.contact(x,-7.741,.024,6.451,8.342,.333);
        for(const v of [-5.967,-9.654]){
          m.post('metal:494d43',x-1.474*side,v,.139,.071,.807,10);
          m.post('light:fff5bd',x-1.474*side,v,.928,.069,.119,10);
          m.post('metal:404643',x-1.474*side,v,1.047,.085,.046,10);
        }
      });
      for(let j=0;j<9;j++)s.plant('shrub',x+1.06*sin(j*3.39),-5.404-j*.573,.147,.719+.16*sin(3.41*j),j*.857);
      s.solid(x,-7.741,3.643,5.586,0,.422);
    }
    api.diningForecourt(s);
    return leaves;
  }

  function build(s){
    const venue=s.site.venue,b=venue.floor,H=venue.height;
    const roomHeight=venue.atrium?9.84:H;
    const hall=s.zone([-12.061,-.077,12.059,24.724],b,{height:roomHeight,
      opening:[0,-1,.051,.981],span:[-12.616,12.616,b+.056,b+roomHeight-.25]});
    s.rooms={hall};
    api.glazing(s,[[0,-.06,0,-1,25,10.1,39]]);
    s.wetLevel=p=>p.y<5?b:0;
    s.shop='canteen';
    s.cafe={venue,height:H,floor:b,order:{line:[],selected:'meal',displayX:1.637}};
    api.foodArt.art(s);
    s.cafe.doors=venue.facade(s,hall,b);
    if(venue.atrium)api.diningAtrium(s,hall,b);
    api.diningHall(s,hall,b);
    api.diningDetails(s,hall,b);
    if(s.cafe.upper)api.diningAvailability(s,hall,b);
    const arrange=api.canteenService(s,hall,b);
    s.atlas.repaint('number');
    api.people.simulation(s);
    s.update(arrange);
  }
  api.dining=function(spec){
    api.register({focus:[0,10],radius:31,height:Math.max(5,spec.height||0),
      title:spec.venue.title,...spec,build});
  };
  api.dining({id:'dining1',height:10.42,entry:['w154427164',-5.25,-8.614,0,.047],sign:[0,-.598,11.325,4.321,4.152,.743],origin:[-277.6905,-121.6705,-.5356255575909012],
    cover:[[-12.56,-.34,12.56,24.912,10.14],[-16.48,4.14,-12.43,20.97,10.14],[-3.914,-2.56,3.914,-.32,4.67],...api.diningRain],
    cuts:[[-12.492,-.408,.143,-3.821,.441,4.614],[3.821,-.408,.143,12.492,.441,4.614],
      [-12.492,-.404,4.55,12.492,.441,10.011]],
    venue:{title:'第一餐饮大楼',atrium:true,floor:.142,height:4.433,facade:firstFacade,chairs:['eeebe3','e4e1d9'],
      stalls:['砂锅套餐','糖水粥铺'],small:'飘香鸡锅',large:'双拼砂锅',color:'922f29',wall:'e3ded1'}});
})();
