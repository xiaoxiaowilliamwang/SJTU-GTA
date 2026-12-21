// The narrow paired rows on either side of 二餐's sloped front share
// the original tile openings. The reveals widen towards the long tables.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {sin,cos,min,max}=Math;
  const wood='oak:ae7d50',metal='metal:586467',oak='ash:d6ac78',brass='metal:bb9a63';
  function reveal(m){
    const y=-1.437,Y=-.649,r=.369,R=.541,b=6.309,B=6.193,h=9.316,H=9.615;
    m.quad('marble:ded5c5',[-r,y,b],[r,y,b],[R,Y,B],[-R,Y,B]);
    m.quad(oak,[-R,Y,H],[R,Y,H],[r,y,h],[-r,y,h]);
    for(const d of [-1,1]){
      const a=[d*r,y,b],A=[d*R,Y,B],p=[d*R,Y,H],q=[d*r,y,h];
      if(d>0)m.quad('ash:d2b888',a,q,p,A);
      else m.quad('ash:d2b888',A,p,q,a);
      m.box(wood,d*.574,-.635,B-.015,.073,.085,H-B+.051);
      m.box(brass,d*.539,-.589,B-.014,.009,.009,H-B+.05);
    }
    F.glazing(m,0,-1.508,6.313,.748,3.02,1,0,0,'rainGlass:86a4ac');
    for(const z of [7.046,7.798,8.55]){
      m.box(metal,0,-1.462,z-.023,.739,.111,.046);
      m.box('metal:9fa6a5',0,-1.402,z+.009,.67,.013,.013);
    }
    m.box('marble:ded4bc',0,-.641,B-.054,1.228,.214,.062);
    m.box('marble:d2c4ae',0,-1.026,7.656,.996,.81,.237);
    m.box(metal,0,-1.387,7.637,.74,.097,.27);
    m.box(wood,0,-.631,H-.007,1.219,.085,.078);
    // Narrow sash and a lever visible over the rear edge of the table.
    m.box(metal,.285,-1.393,8.934,.046,.018,.143);
    m.rod(brass,[.285,-1.383,9.014],[.285,-1.345,9.014],.012,9);
    m.rod(brass,[.285,-1.345,9.014],[.222,-1.345,8.954],.011,9);
  }
  function sprig(m){
    m.contact(0,0,.001,.196,.178,.6);
    m.post('enamel:717664',0,0,.003,.037,.087,17,.046);
    m.post('enamel:c4ac7f',0,0,.084,.048,.009,17);
    m.post('soil:35231d',0,0,.091,.045,.004,15);
    for(let j=0;j<13;j++){
      const a=j*2.4,r=.027+j*.004;
      const x=cos(a)*r,y=sin(a)*r,h=.174-.004*j;
      m.rod('leaf:72814a',[0,0,.092],[x,y,h],.0025,5);
      m.oval(j%2?'leaf:637c3f':'leaf:8c9653',x,y,h,.035,.014,.009,a,7,4);
    }
  }
  // A shared motor lowers five linked fabric screens. The moving rail
  // never descends into the space taken up by a bowl or the player's hand.
  function cloth(m,height){
    m.box('fabric:d8caab',0,0,-height,1.095,.008,height);
    m.box('ash:955d32',0,.001,-height-.03,1.114,.031,.032);
    m.box(brass,0,.017,-height-.009,1.109,.003,.005);
    for(const d of [-1,1])m.box('fabric:b48e65',d*.514,.005,-height,.013,.003,height);
    m.box('fabric:b29972',0,.006,-height+.029,1.084,.003,.012);
  }
  const rolled=m=>cloth(m,.096);
  const low=m=>cloth(m,1.301),high=m=>cloth(m,.818);
  function bank(s,zone,side,upper,centres,idx){
    const base=zone.floor;
    const top=upper?9.687:7.649;
    const seats=centres.map(x=>[x,-.539,top,0]);
    const blind={zone,side,amount:0,goal:0};
    const fabric=s.part(zone,rolled,seats,31);
    fabric.moving=true;
    fabric.shape={build:upper?high:low,amount:()=>blind.amount,radius:1.66};
    blind.part=fabric;
    const arr=zone.bays,lo=arr[idx+5],hi=arr[idx+6];
    const set=t=>{
      blind.amount=t;
      arr[idx+6]=hi+(lo-hi)*t;
      s.revision++;
    };
    blind.pull={label:()=>blind.goal?'升起南窗卷帘':'放下南窗卷帘',run(){
      blind.goal=1-blind.goal;s.manager.audio?.curtain?.();
    }};
    s.update(dt=>{
      if(blind.goal===blind.amount)return;
      const step=s.manager.reducedMotion?1:dt*.865;
      set(blind.goal?min(1,blind.amount+step):max(0,blind.amount-step));
    });
    s.second.blinds.push(blind);
    const y=-.548,x=11.38*side;
    s.part(zone,m=>{
      const q=base+.782;
      m.box('ash:785035',x,-.576,q,7.011,.085,upper?.158:.637);
      m.box(wood,x,-.573,q+(upper?.158:.637),7.015,.122,.04);
      for(let j=-4;j<=4;j++)m.box(brass,x+j*.73,-.522,q+.008,.012,.014,upper?.149:.627);
      m.box(metal,x,-.565,top-.016,7.045,.135,.103);
      m.box(wood,x,-.494,top-.021,7.069,.021,.113);
      for(const u of centres){
        m.box('light:ffddb0',u,-.486,top-.03,.881,.057,.014);
        for(const sign of [-1,1]){
          m.box('metal:b7aa92',u+sign*.564,y,top-.043,.018,.078,.091);
          m.box(metal,u+sign*.504,-.517,q+.056,.025,.018,.009);
        }
        const k=u+.456*side;
        m.slab(metal,k,-.467,q+.001,.101,.079,.01,.007);
        for(const d of [-1,1]){
          m.box('rubber:202a29',k+.018*d,-.467,q+.011,.007,.031,.004);
          m.box('rubber:202a29',k-.018,-.467+.02*d,q+.011,.009,.003,.004);
        }
        m.box('lit:95deae',k+.035,-.472,q+.011,.004,.009,.004);
      }
    },null,18);
    s.part(zone,sprig,[-1.5,.5].map((j,i)=>[x+j*1.46,-.39,base+.784,j*side,i?.913:1.182]),11);
  }
  api.secondWindows=(s,top)=>{
    const {f,u}=s.second,{publicHall:a,greenHall:b}=s.rooms;
    s.solid(0,-.815,30.231,.217,f,top-f);
    s.second.blinds=[];
    const columns=[-1,1].map(d=>Array.from({length:5},(_,j)=>(8.46+j*1.46)*d));
    // Each aperture series uses outer plane, spacing, half-width, sill,
    // lintel, reveal depth and the horizontal sash spacing. The north glass
    // faces the other way. No rays emerge from the central tiled sign.
    const row=(centre,lo,hi)=>[centre,1.508,1.46,4,.341,lo,hi,.656,6.294,.752,.349,0];
    a.bays=new Float32Array([ ...row(-14.3,6.359,7.621),...row(8.46,6.359,7.621) ]);
    b.bays=new Float32Array([ ...row(-14.3,8.837,9.28),...row(8.46,8.837,9.28),
      0,7.638,-14.21,0,6.942,u+.152,u+2.394,.125,u,2.071,1.182,0,...api.secondCourtBay(u) ]);
    s.part(a,reveal,columns.flat().map(x=>[x,0,0,0]),52);
    s.part(a,m=>{
      m.box('eeeadd',0,-.944,f,15.901,.616,top-f);
      m.box('marble:b3a793',0,-.612,f,15.857,.081,.149);
      for(const x of [-11.38,11.38]){
        m.box('ede7d9',x,-1.016,f,7.12,.721,6.196-f);
        m.box('eeeadd',x,-1.019,9.606,7.12,.727,top-9.606);
        m.box('marble:948e80',x,-.622,f,7.035,.077,.157);
        for(let j=-2.5;j<3;j++){
          // Crop the end piers at the existing veneer on either wing.
          const u=x+j*1.46;
          for(const [w,y,d,finish] of [[.39,-1.014,.721,'e8ddca'],[.735,-1.43,.034,'d6cdbb']]){
            const a=max(x-3.59,u-w/2),b=min(x+3.59,u+w/2);
            m.box(finish,(a+b)/2,y,6.187,b-a,d,3.44);
          }
        }
      }
    });
    for(const [i,centre] of columns.entries()){
      const d=i?1:-1;
      bank(s,a,d,false,centre,12*i);
      bank(s,b,d,true,centre,12*i);
    }
  };
})();
