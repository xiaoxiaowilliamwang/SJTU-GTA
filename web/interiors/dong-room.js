// 1-201: five rows of three mobile desks, three seats per desk. The public
// panorama is the furniture reference. Added AV is based on the 2021 report.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art,fixtures:F}=api;
  const {PI,cos,sin}=Math,half=PI/2,top=4.10,Y=-42.48;
  const white='ebeae4',wall='d8dbe0',trim='metal:3b4147',silver='metal:c1c5c5';
  const stone='terrazzo:aba9a2',oak='panel:cbaa86',dark='metal:1f2528';

  const step=-12.14;
  function terrace(s){
    // Lower the south lecture wing beneath the second-storey landing. Its
    // outline is taken from the same projected footprint that east8.py uses.
    s.part(s.exterior,m=>{
      const h=4.244, roof='stone:999c99';
      const p=[[-2.29,-51.31],[16.04,-51.31],[16.04,-59.7],[14.65,-59.34],
        [15.48,-70.49],[13.26,-75.1],[2.23,-75.42],[1.786,-61.7],[-2.29,-61.99]];
      for(const [i,j,k] of [[0,1,3],[1,2,3],[0,3,7],[0,7,8],[3,4,7],[7,4,5],[7,5,6]]){
        m.tri(roof,[...p[i],h],[...p[j],h],[...p[k],h]);
      }
      for(let i=1;i<p.length-1;i++){
        const [x,y]=p[i],[u,v]=p[i+1],w=Math.hypot(u-x,v-y);
        const a=Math.atan2(v-y,u-x);
        m.box('brick:a64839',(x+u)/2,(y+v)/2,h-.108,w+.06,.21,.405,a);
        m.box('dedace',(x+u)/2,(y+v)/2,h+.296,w+.08,.284,.066,a);
      }
      for(const x of [-2.25,16])m.box('brick:a6493c',x,-55.66,4.21,.25,8.62,3.93);
      m.box('brick:a6493c',6.87,-51.79,7.62,18.36,.51,1.22);
      m.box('e4ddcf',6.87,-52.07,7.61,18.56,.25,.11);
      for(let i=0;i<7;i++){
        const x=.72+i*2.2;
        m.box('stone:d5d1c4',x,-53.83,4.24,1.73,.69,.42);
        for(let k=-3;k<=3;k++){
          m.oval(['568249','637f46','759451'][(i+k+6)%3],x+k*.237,-53.83,4.72+.063*(k%2),.28,.34,.36+i%3*.08,i,7,4);
        }
      }
    });
  }
  function landing(s,hall){
    s.platform(7.96,-51.54,15.59,-37.95,top);
    s.platform(-4.11,-51.54,8.09,-37.58,top);
    s.block(7.77,-38.06,10.07,-37.77,top,3.62);
    s.block(13.53,-38.06,13.704,-37.77,top,3.62);
    s.block(-4.22,-51.92,15.84,-51.34,top,3.64);
    s.block(15.36,-51.4,15.91,-37.95,top,3.6);
    s.block(-4.29,-47.31,-3.89,-37.38,top,3.6);
    s.block(-4.22,-37.91,8.16,-37.41,top,3.66);
    s.block(7.94,-47.28,8.18,-37.77,top,3.66);
    for(const [a,b] of [[-4.15,-3.54],[-2.28,5.49],[6.76,8.2]])s.block(a,-47.32,b,-47.04,top,3.6);
    s.part(hall,m=>{
      m.box(stone,11.84,-44.7,3.889,7.65,13.48,.211);
      m.box(stone,1.975,-49.35,3.889,12.08,4.25,.211);
      m.box(white,11.85,-44.73,7.62,7.74,13.58,.26);
      m.box(white,1.96,-49.35,7.62,12.24,4.37,.26);
      m.box(wall,15.55,-44.73,top,.37,13.57,3.65);
      m.box('panel:c7b18e',8.04,-42.48,top,.25,9.63,3.65);
      m.box(trim,8.04,-42.48,top,.292,9.61,.103);
      m.box('d7d9d7',-4.06,-42.438,top,.32,9.806,3.64);
      m.box(wall,-3.2,-51.49,top,2.05,.32,3.68);
      m.box('brick:a24c3c',6.68,-51.49,top,17.63,.31,.783);
      m.box('marble:ebeee8',6.68,-51.49,top+.775,17.66,.399,.058);
      F.glazing(m,6.68,-51.49,top+.83,17.57,2.712,13,0,.54,'exposed');
      m.box('marble:d1d0c8',8.98,-37.92,top,2.085,.23,3.55);
      m.box(trim,8.98,-37.92,top,2.11,.26,.14);
      for(const y of [-39.15,-41.7,-44.25,-46.8,-49.36])F.light(m,11.77,y,7.55,4.78,.274);
      for(const x of [-2,.44,2.99,5.54])F.light(m,x,-49.31,7.55,.305,2.41);
      m.box('marble:d1d0c8',13.596,-37.92,top,.22,.23,3.554);
      m.box('marble:d1d0c8',14.592,-37.92,top+2.677,1.964,.23,.924);
      m.box('metal:75828a',14.593,-37.921,top+2.621,1.98,.26,.06);
      m.box(trim,15.294,-42.83,top+.71,.11,4.38,1.9);
      m.sign('history',15.226,-42.83,top+.75,4.34,1.819,-half);
      m.box(white,7.415,-47.355,top+1.36,1.122,.078,.37);
      m.sign('class',7.415,-47.397,top+1.376,1.08,.339);
      m.box(trim,8.09,-47.96,top+2.417,.062,1.35,.441);
      m.sign('class',8.126,-47.96,top+2.427,1.306,.412,half);
      m.sign('class',8.054,-47.96,top+2.427,1.306,.412,-half);
      // Each side of the anchor wall has a suspended wayfinding sign.
      F.suspended(m,'turn',11.77,-46.99,6.73,2.05,.633,PI,7.62);
      m.sign('exit',11.77,-47.028,6.747,2.05,.633);
      m.box(oak,8.177,-42.27,top+.64,.069,2.08,2.29);
      m.sign('directory',8.216,-42.27,top+.708,1.6,2.171,half);
    });
    const pots=[[14.49,-39.22,top],[9.02,-46.12,top],[14.42,-50.22,top],[-3.24,-50.4,top]];
    s.part(hall,F.pot,pots,38);
    for(const [x,y] of pots)s.solid(x,y,.47,.47,top);
  }
  // 1.25 m classroom leaf. Hinge-side strip, hardware and vision panel.
  function classroomDoor(m,w){
    m.box('28313b',w/2,0,.017,w,.065,.914);
    m.box('28313b',w/2,0,2.069,w,.065,.294);
    m.box('28313b',.137,0,.931,.274,.065,1.138);
    m.box('28313b',.97,0,.931,.56,.065,1.138);
    F.glazing(m,.483,0,.931,.413,1.138,1,0,0);
    m.box(trim,w/2,0,.011,w,.071,.051);
    for(const z of [.165,1.161,2.042])m.post(silver,.009,0,z,.027,.135);
    for(const k of [-1,1]){
      m.box(silver,w-.135,k*.037,.805,.096,.025,.25);
      m.rod(silver,[w-.135,0,.99],[w-.135,k*.118,.99],.017);
      m.rod(silver,[w-.135,k*.118,.99],[w-.311,k*.118,.99],.015);
    }
    m.box(silver,.249,-.051,2.218,.346,.074,.086);
  }
  api.classroomDoor=classroomDoor;
  function doors(s,room,dx=0){
    const name=dx?'1-202':'1-201';
    for(const [x,a,sweep] of [[6.76,PI,-half],[-3.54,0,half]]){
      s.door(room,name+(x>0?'':' 后门'),[[x+dx,-47.18,1.25,a,sweep]],top,classroomDoor);
    }
  }
  const array=F.ceiling(-2.37,-45.487,7.594,2.412,3.027,5,3,.301,1.161);
  function envelope(m){
      m.box('floor:766b64',1.93,Y,3.919,12.17,9.54,.181);
      m.box('d4d4cf',1.93,Y,7.63,12.16,9.66,.23);
      m.box(oak,7.907,Y,top,.036,9.46,3.61);
      m.box(oak,-3.88,Y,top,.037,9.41,3.61);
      for(const x of [-3.852,7.891])m.box(trim,x,Y,top,.046,9.41,.11);
      m.box(wall,-3.83,-47.18,top,.61,.25,3.62);
      m.box(wall,1.58,-47.18,top,2.06,.25,3.62);
      m.box(wall,7.406,-47.18,top,1.27,.25,3.62);
      for(const x of [-2.916,6.121]){
        m.box('374048',x,-47.18,top+2.37,1.307,.206,.855);
        for(const side of [-1,1])m.box(dark,x+side*.667,-47.18,top,.083,.285,3.14);
        m.box(trim,x,-47.18,top+2.363,1.37,.276,.062);
        m.box(silver,x,-47.18,top+.003,1.268,.243,.012);
      }
      for(const x of [-2.114,5.331]){
        m.box('d6d8d6',x,-47.116,top,.316,.237,3.13);
        m.box('metal:3a4149',x-.145*Math.sign(x),-47.003,top,.036,.031,3.13);
      }
      for(const x of [-.85,4.03]){
        F.glazing(m,x,-47.18,top+.877,2.797,2.243,3,0,.582);
        m.box(wall,x,-47.18,top,2.788,.254,.877);
        m.box('marble:c8bdaf',x,-47.17,top+.843,2.874,.39,.056);
      }
      m.box(wall,1.94,-47.18,top+3.12,12.15,.29,.473);
      m.box(trim,1.94,-47.18,top,7.62,.278,.091);
      m.box('d2d6dc',1.94,-37.75,top,12.19,.31,.911);
      m.box('marble:f3eee4',1.94,-37.76,top+.899,12.19,.493,.048);
      m.box('brick:9d4b43',1.94,-37.762,top+3.187,12.19,.39,.591);
      m.box(wall,1.94,-37.989,top+3.13,12.19,.17,.493);
      for(let i=0;i<3;i++){
        const x=-3.875+3.93*(i+.5);
        m.face('rainGlass:b5d8e7',x,-37.76,top+.94,3.89,2.239);
        for(let k=0;k<=4;k++){
          const u=x+(k-2)*.968;
          m.box('metal:dbddd9',u,-37.79,top+.93,.072,.106,2.27);
          m.box('70777a',u,-37.85,top+.93,.017,.014,2.27);
          if(k===1||k===3){
            m.post(trim,u,-37.882,top+1.41,.011,.164,8);
            m.box(trim,u,-37.874,top+1.483,.038,.067,.057);
          }
        }
        for(const z of [.941,2.475,3.123])m.box('metal:dadbd6',x,-37.79,top+z,3.93,.161,.078);
        m.box('c3c6c1',x-1.955,-37.77,top+.764,.146,.42,2.451);
      }
      for(const y of [-38.093,-46.883])m.box('metal:e6e5de',2,y,7.319,11.78,.1,.056);
      // Recessed modular ceiling, fluorescent channels, cassettes and sprinklers.
      for(let x=-3.87;x<7.93;x+=.603)m.box('cecec9',x,Y,7.618,.009,9.22,.032);
      for(let y=-47;y<-37.88;y+=.605)m.box('cecec9',1.92,y,7.616,11.91,.009,.032);
      array.each((x,y,z,w,d)=>{
        m.box('83858a',x,y,z+.01,w+.045,d+.046,.028);
        m.box('e5e5e1',x,y,z+.005,w+.031,d+.032,.019);
        m.box('light:fffdf7',x,y,z,w,d,.009);
      });
      for(const x of [-1.18,3.65])for(const y of [-40.95,-43.98]){
        m.box('bdbfbd',x,y,7.493,1.087,1.086,.12);
        m.box('65696c',x,y,7.478,.84,.84,.035);
        for(let j=-6;j<=6;j++)m.box('c6c8c5',x+j*.057,y,7.467,.018,.69,.03);
        m.box('d9dad5',x,y,7.459,.38,.78,.036);
      }
      for(const x of [-3.086,1.801,6.595]){
        m.post('da3425',x,-41.72,7.508,.029,.119);
        m.post('metal:cfcbc0',x,-41.72,7.583,.067,.021);
      }
  }
  function west(s,hall){
    // Extend the landing up to the next bay in the same south wing.
    const x=step,far=x-4.06,centre=(far-4.06)/2;
    s.platform(far,-51.54,-4.006,-37.58,top);
    s.block(far-.23,-51.73,far+.172,-37.42,top,3.64);
    s.block(far,-51.93,-4.183,-51.339,top,3.64);
    s.block(far,-37.911,-4.16,-37.41,top,3.66);
    for(const [a,b]of [[-4.15,-3.54],[-2.28,5.49],[6.76,8.2]])s.block(x+a,-47.32,x+b,-47.04,top,3.6);
    s.part(hall,m=>{
      m.box(stone,centre-.019,-49.345,3.889,12.169,4.254,.211);
      m.box(white,centre-.007,-49.372,7.62,12.202,4.426,.26);
      m.box(wall,far,-44.524,top,.32,14.086,3.667);
      m.box(wall,centre-.03,-51.508,top,12.226,.331,3.68);
      m.box(trim,centre-.039,-51.318,top,12.219,.067,.119);
      m.box(trim,far+.174,-49.323,top,.045,4.241,.116);
      for(const u of [-14.612,-12.101,-9.565,-7.016,-4.514])F.light(m,u,-49.31,7.55,.305,2.41);
      for(const [u,key] of [[x+7.414,'projectClass'],[x-2.125,'projectClass']]){
        m.box(white,u,-47.355,top+1.36,1.124,.079,.371);
        m.sign(key,u,-47.398,top+1.376,1.081,.338);
      }
      m.box(trim,x+7.997,-47.966,top+2.41,.066,1.364,.444);
      for(const k of [-1,1])m.sign('projectClass',x+7.997+.037*k,-47.966,top+2.427,1.306,.412,half*k);
      m.box('panel:d3be99',far+.195,-49.414,top+.24,.062,3.392,2.812);
      m.box(trim,far+.234,-49.414,top+.581,.101,1.701,2.288);
      m.sign('directory',far+.292,-49.414,top+.64,1.59,2.173,half);
      m.box('panel:d4bd98',centre,-51.312,top+.29,7.247,.104,2.743);
      m.box('metal:906f4d',centre,-51.19,top+.63,5.147,.142,2.194);
      m.sign('history',centre,-51.112,top+.67,5.052,2.114,PI);
      for(const k of [-1,1]){
        m.box('light:fff1cf',centre+k*2.699,-51.241,top+.527,.024,.051,2.413);
        m.box(trim,centre+k*3.373,-51.238,top+.481,.056,.061,2.538);
      }
      F.suspended(m,'exit',x-1.266,-49.323,top+2.596,1.853,.561,-half,7.62);
      m.sign('projectClass',x-1.229,-49.323,top+2.614,1.853,.561,half);
    });
    const pots=[[far+.88,-50.61,top],[x+7.927,-50.324,top]];
    s.part(hall,F.pot,pots,33);
    for(const [X,y]of pots)s.solid(X,y,.413,.413,top,1.241);
  }
  api.dongRoom=function(s,hall,room){
    art.plaque(s.atlas,'turn','智慧教室  1-201','HYBRID CLASSROOM','→');
    art.plaque(s.atlas,'projectClass','多媒体教室','MULTIMEDIA CLASSROOM','1-202','295f63');
    terrace(s);landing(s,hall);doors(s,room);
    room.ceiling=array;
    s.part(room,envelope);
    api.study.classroom(s,room);
    const projection=s.rooms.projection;
    projection.ceiling=array.shift(step);
    west(s,hall);doors(s,projection,step);
    s.part(projection,envelope,[[step,0,0]]);
    api.projection(s,projection,step);
  };
})();
