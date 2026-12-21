// Walk back from the top stair into Zone 2 without changing floors.
// The 2F map fixes the link between the teaching bars. The exact bends,
// ceiling ribs and width of the passage are inferred from the game footprint.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,art}=api;
  const {PI,sin,cos}=Math,H=PI/2;
  const z=4.1,wall='e3e2dd',floor='terrazzo:cdc8bd',trim='metal:667078';
  function plates(a){
    art.plaque(a,'bridgeOut','第二教学区','ZONE 02  /  EAST MIDDLE HALL','↑','276c71',384,120);
    art.plaque(a,'bridgeIn','第一教学区','ZONE 01  /  STAIRCASE','↑','922832',384,120);
    art.plaque(a,'smallTurn','教室  2-201','CLASSROOM  /  2-201','→','286b6f',384,120);
    art.plaque(a,'smallBack','连廊 · 楼梯','GALLERY  /  STAIRS','←','286b6f',384,120);
  }
  function stairEdge(s,room){
    s.platform(13.59,-38.085,15.54,-28.465,z);
    s.block(13.484,-37.9,13.701,-28.43,z,1.137);
    s.block(7.91,-28.65,13.698,-28.424,z,1.137);
    s.block(15.317,-38.123,15.69,-37.84,z,3.64);
    s.part(room,m=>{
      m.box(trim,14.61,-37.909,z-.021,1.836,.209,.024);
      m.sign('bridgeOut',14.565,-38.041,z+2.742,1.558,.487);
      m.sign('bridgeIn',14.565,-37.799,z+2.742,1.558,.487,PI);
      m.box('metal:aeb7b5',13.586,-33.192,z-.065,.132,9.363,.163);
      m.box('metal:aeb7b5',10.778,-28.55,z-.065,5.676,.142,.163);
      F.rail(m,13.576,-37.759,z+.098,13.576,-28.566,z+.098);
      F.rail(m,13.576,-28.566,z+.098,7.967,-28.566,z+.098);
      for(let k=0;k<10;k++){
        m.face('glass:aabbc5',13.566,-37.298+k*.919,z+.149,.906,.782,H);
      }
      for(let k=0;k<6;k++)m.face('glass:aabbc5',8.464+k*.923,-28.568,z+.149,.912,.782);
      // Stair glazing runs up both floors. Continue the kick plate on 2F.
      m.box(trim,15.482,-33.191,z-.053,.131,9.301,.161);
      m.box('stone:e1ded3',14.602,-37.839,z-.121,1.91,.315,.12);
      for(const y of [-29.61,-32.69,-35.77])F.light(m,14.507,y,7.567,.16,2.701);
    });
  }
  function skylight(m){
    // Shallow barrel vault with a luminous reveal on the forward edge.
    const p=(i,d,b=0)=>{
      const t=i/20;
      return [-3.799+7.598*t,d,3.136+.325*sin(PI*t)+b];
    };
    for(let i=0;i<20;i++){
      m.quad('e9e9e5',p(i,.018),p(i+1,.018),p(i+1,-1.836),p(i,-1.836));
      m.quad('d5d5cc',p(i,.018),p(i,.018,.125),p(i+1,.018,.125),p(i+1,.018));
      m.quad('light:fff3db',p(i,-1.893),p(i,-1.836),p(i+1,-1.836),p(i+1,-1.893));
      m.quad('light:fff3db',p(i,-1.836),p(i,-1.836,.09),p(i+1,-1.836,.09),p(i+1,-1.836));
    }
    for(const x of [-2.804,-1.22,1.22,2.804]){
      const h=3.133+.325*cos(PI*x/7.598);
      m.post('metal:d6d7ce',x,-.842,h-.042,.081,.085,12);
      m.post('light:fff8ed',x,-.842,h-.053,.068,.016,12);
    }
  }
  function gallery(s,g){
    s.platform(7.905,-28.572,15.515,-13.313,z);
    for(const x of [7.9,15.53])s.solid(x,-20.975,.185,15.42,z,3.68);
    s.part(g,m=>{
      m.box(floor,11.716,-20.998,z-.235,7.81,15.084,.235);
      m.box(wall,11.716,-20.31,7.592,7.773,13.928,.304);
      for(const x of [7.9,15.53]){
        F.glazing(m,x,-20.206,z+.107,13.416,3.32,10,H,.7,'exposed');
        m.box(trim,x,-20.205,z-.08,.219,13.438,.279);
        m.box(wall,x,-20.245,z+3.072,.265,13.593,.716);
        for(let i=0;i<=5;i++)m.box(trim,x,-13.505-i*2.675,z+.108,.251,.13,2.997);
        m.box('metal:7b8586',x,-20.985,z+.902,.216,15.127,.063);
        m.box('oak:ad764e',x,-20.985,z+.964,.262,15.127,.049);
      }
      m.box('stone:c6c2b6',11.705,-27.717,z-.207,7.804,1.773,.211);
      for(const x of [8.335,15.088]){
        m.box('stone:b4a591',x,-20.917,z-.007,.18,14.901,.013);
      }
      F.suspended(m,'bridgeIn',11.624,-25.211,z+2.325,1.735,.542,PI,7.594);
      m.sign('bridgeOut',11.624,-25.249,z+2.342,1.713,.525);
    });
    s.part(g,skylight,Array.from({length:8},(_,k)=>[11.717,-13.378-k*1.889,z]));
  }
  // Freestanding reading benches. The gap between the two seat pads is
  // a small magazine shelf. The low back leaves the glazing unobstructed.
  function bench(m,warm){
    const foot='metal:505356',wood='oak:cc9864',cloth=warm?'fabric:ac4137':'fabric:275d68',
      edge=warm?'fabric:7b352e':'fabric:1d464b';
    m.contact(0,0,0,1.796,3.948,.67);
    for(const y of [-1.251,-.269,.269,1.251]){
      m.box(foot,0,y,.033,.665,.061,.052);
      for(const d of [-1,1]){
        m.box(foot,d*.291,y,.043,.049,.059,.19);
        m.contact(d*.293,y,0,.232,.244,.78);
      }
    }
    m.slab(wood,0,0,.21,.781,2.833,.071,.05);
    m.slab(wood,-.328,0,.241,.144,2.833,.386,.063);
    m.box('oak:926947',.044,0,.279,.606,.546,.023);
    for(const y of [-.247,.247])m.box(wood,.036,y,.274,.626,.044,.162);
    m.slab(wood,.046,0,.425,.684,.542,.057,.025);
    for(const d of [-1,1]){
      const y=.832*d;
      m.slab(edge,.061,y,.278,.63,1.111,.084,.051);
      m.slab(cloth,.069,y,.314,.651,1.114,.151,.064,0,.043,5);
      m.slab(edge,.072,y,.382,.654,1.119,.006,.064);
      m.slab(cloth,-.258,y,.362,.201,1.104,.434,.083,0,.042,5);
      m.box(wood,.012,1.396*d,.274,.714,.047,.348);
      m.slab(wood,.013,1.397*d,.611,.737,.075,.041,.025);
      for(const u of [-.237,.237])m.rod(edge,[-.165,y+u,.658],[-.148,y+u,.658],.014,9);
    }
    for(const i of [0,1]){
      m.slab(i?'825444':'384954',.126,0,.304+i*.045,.261,.358,.038,.012,i*.074);
      m.box('paper:e4e1d6',.13,0,.308+i*.045,.261,.347,.028,i*.074);
    }
  }
  function benches(s,g){
    const spots=[[8.646,-22.898,0],[14.738,-17.539,PI]];
    const mugs=[],books=[];
    for(const [i,[x,y,a]] of spots.entries()){
      const k=i?-1:1;
      s.part(g,m=>bench(m,!!i),[[x,y,z,a]],42);
      s.solid(x,y,.813,2.875,z,.816);
      const seat=[];
      for(const d of [-1,1]){
        const t=s.seat({id:'连廊 '+(2*i+seat.length+1),room:'rest',x:x+.077*k,y:y+.811*d,z,
          eye:1.168,yaw:k*H-d*.164,pitch:-.126,label:'坐下休息',
          message:'二楼连廊　沿弧灯向前可到影像墙',
          rest(dt){
            const stats=s.manager.state.world?.stats;
            if(stats)stats.energy=Math.min(100,stats.energy+dt*1.05);
          }});
        seat.push(t);
      }
      if(i)mugs.push([x+.018,y+.054,z+.482,H]);
      else books.push([x-.033,y+.03,z+.482,-H+.14]);
    }
    s.part(g,api.study.mug,mugs,18);
    s.part({...g,atlas:s.atlas},api.study.notebook,books,18);
    const pots=[[8.567,-20.742,z],[14.746,-19.736,z,1],[8.567,-26.526,z,2],[14.795,-14.386,z,3]];
    s.part(g,F.pot,pots,38);
    for(const [x,y] of pots)s.solid(x,y,.486,.486,z,1.537);
  }
  function lookout(s,g){
    s.platform(5.13,-13.484,15.574,-4.384,z);
    s.platform(15.405,-7.178,25.162,-4.394,z);
    s.block(4.979,-13.685,5.295,-5.681,z,3.65);
    s.block(4.982,-13.675,7.993,-13.425,z,3.61);
    s.block(15.394,-14.101,15.695,-7.044,z,3.58);
    s.block(25.003,-14.1,25.266,-4.427,z,3.621);
    for(let i=0;i<20;i++){
      const x=5.594+i*.984;
      s.solid(x,-4.241-.016*x,1.117,.441,z,3.747);
    }
    s.part(g,m=>{
      m.box(floor,10.31,-8.807,z-.29,10.528,9.438,.29);
      m.box(floor,20.357,-5.78,z-.283,9.571,2.963,.283);
      m.box('e0e0db',5.142,-9.69,z,.29,8.02,3.597);
      m.box(trim,5.159,-9.69,z,.317,8.02,.093);
      m.box('e0e0db',5.142,-5.03,z+2.736,.309,1.351,.827);
      m.box(wall,10.322,-8.759,7.535,10.507,9.719,.39);
      m.box(wall,20.327,-5.749,7.536,9.653,3.043,.389);
      m.box(wall,25.12,-5.835,z,.257,3.158,3.69);
      m.box(trim,25.106,-5.817,z,.271,3.177,.118);
      m.box('brick:a95141',6.431,-13.481,z-.227,3.061,.323,3.991);
      m.box(wall,6.511,-13.304,z,2.936,.11,3.585);
      m.box('panel:bca17a',15.55,-10.52,z,.317,7.131,3.665);
      m.box(trim,15.529,-10.528,z,.332,7.119,.138);
      m.box('stone:dedad0',11.742,-13.443,z+2.935,7.547,.217,.614);
      F.suspended(m,'smallTurn',13.291,-11.468,z+2.483,2.052,.641,0,7.543);
      m.sign('bridgeIn',13.291,-11.429,z+2.501,2.024,.614,PI);
      for(const x of [6.33,8.976,11.647,14.267]){
        F.light(m,x,-8.964,7.48,.087,8.589);
      }
      for(const x of [16.573,19.034,21.495,23.956])F.light(m,x,-5.728,7.466,2.112,.116);
      for(const x of [7.99,15.419]){
        m.box('metal:a8a9a3',x,-13.453,z,.295,.462,3.537);
        m.box('metal:5b6264',x,-13.442,z,.307,.498,.137);
      }
    });
    const plants=[[6.019,-12.692,z],[14.58,-12.671,z],[24.418,-5.267,z]];
    s.part(g,F.pot,plants,36);
    for(const [x,y] of plants)s.solid(x,y,.532,.536,z,1.577);
  }
  api.eastBridge=s=>{
    const atlas=s.teachingAtlas;
    const bridge=s.rooms.bridge=s.zone([7.917,-28.529,15.512,-13.385],z,
      {atlas,light:.789,opening:[-1,0,-7.938,1.344],span:[13.524,27.112,z+.14,z+3.084]});
    const view=s.rooms.view=s.zone([5.138,-13.506,25.128,-4.288],z,
      {atlas,light:.758,opening:[0,1,-4.505,1.112],span:[-24.809,-5.338,z+.871,z+3.226]});
    plates(atlas);
    stairEdge(s,bridge);
    gallery(s,bridge);
    lookout(s,view);
    api.southWindows.reveals(s,view);
    benches(s,bridge);
    api.photoWall(s,view);
    api.seminar(s,view);
  };
})();
