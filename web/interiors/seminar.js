// Zone 2. ETC identifies 2-201 as a 24-seat multimedia classroom. Its
// linked panorama shows 2-101, used only as a same-wing furniture reference.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,study,art}=api;
  const {PI,cos,sin,atan2,hypot}=Math,H=PI/2;
  const z=4.1,Y=-10.571,N=-7.113,S=-14.064,D=23.691;
  const wall='dadcdb',oak='panel:c5a98a',trim='metal:555b60',steel='metal:b2babe';
  const chalk='chalk:184C41',roomName='2-201';
  const board={x:15.864,y:Y,z:z+.966,w:1.716*16/9,h:1.716};
  function shell(s,g,r){
    const door=s.door(r,roomName,[[D+.625,N,1.25,PI,H]],z,api.classroomDoor);
    s.platform(15.537,S,25.135,N+.155,z);
    for(const [a,b] of [[15.475,D-.62],[D+.62,25.157]]){
      s.block(a,N-.143,b,N+.143,z,3.58);
    }
    s.block(15.47,S-.193,25.169,S+.199,z,3.58);
    s.solid(15.767,Y,.201,5.774,z+.712,2.067);
    s.solid(24.863,Y,.394,4.816,z+.371,2.721);
    art.plaque(g.atlas,'smallClass','多媒体教室','MULTIMEDIA   /   24 SEATS',roomName,'286b6f',375,116);
    s.part(g,m=>{
      for(const [a,b] of [[15.475,D-.625],[D+.625,25.157]]){
        m.box(wall,(a+b)*.5,N,z,b-a,.251,3.56);
        m.box(trim,(a+b)*.5,N,z,b-a,.281,.116);
      }
      m.box(wall,D,N,z+2.365,1.271,.249,1.186);
      m.box(trim,D,N,z+2.353,1.366,.292,.076);
      m.box(steel,D,N,z+.002,1.321,.271,.012);
      for(const d of [-1,1])m.box(trim,D+d*.664,N,z,.083,.293,2.411);
      m.box('metal:e1e3dd',22.167,-6.967,z+1.518,1.314,.069,.445);
      m.sign('smallClass',22.167,-6.927,z+1.539,1.266,.393,PI);
      m.box('metal:b3bbb9',22.944,-6.456,z+2.512,.061,1.381,.439);
      for(const d of [-1,1])m.sign('smallClass',22.944+d*.036,-6.456,z+2.527,1.338,.412,d*H);
      m.box('metal:50585c',15.428,-9.732,z+1.428,.082,2.516,.822);
      m.sign('smallTurn',15.383,-9.732,z+1.46,2.43,.76,-H);
      m.box('metal:535d5a',24.963,-6.192,z+1.513,.074,1.304,.444);
      m.sign('smallBack',24.919,-6.192,z+1.536,1.256,.391,-H);
    });
    s.part(r,m=>{
      m.box('floor:7b7066',20.292,Y,3.887,9.668,6.955,.213);
      m.box('c2c6c6',20.324,Y,7.5,9.7,7.078,.405);
      // Fibrous ceiling panels, narrow inset lights and return vents.
      for(let i=0;i<15;i++)for(let j=0;j<11;j++){
        m.box((i+j)%5?'ebebe7':'e7e7e2',15.93+i*.613,-13.654+j*.615,7.474,.605,.607,.053);
      }
      r.ceiling.each((x,y,z,w,d)=>F.light(m,x,y,z+.009,w+.042,d+.042));
      for(const x of [18.224,22.54]){
        m.box('b2b7b4',x,Y,7.453,.564,.571,.029);
        for(let i=-6;i<=6;i++)m.box('777e80',x+i*.039,Y,7.446,.017,.509,.017);
      }
      m.box('brick:a75343',25.105,Y,3.862,.244,7.168,4.055);
      m.box(oak,24.951,Y,z,.069,6.904,3.473);
      m.box(oak,15.704,Y,z,.076,6.893,3.471);
      for(const x of [15.727,24.928])m.box(trim,x,Y,z,.077,6.932,.128);
      m.box('brick:a74f43',20.309,S,3.862,9.826,.362,1.11);
      m.box('brick:a74f43',20.318,S,7.127,9.841,.362,.787);
      m.box(wall,20.343,S+.196,z,9.574,.061,.898);
      m.box(wall,20.343,S+.196,7.095,9.574,.061,.42);
      m.box(trim,20.323,S+.228,z,9.556,.041,.117);
      for(const [a,b] of [[15.443,16.877],[23.571,25.202]]){
        m.box('brick:aa4f42',(a+b)/2,S,4.961,b-a,.362,2.181);
        m.box(wall,(a+b)/2,S+.197,4.963,b-a,.069,2.196);
      }
      m.box('stone:d0c5b6',20.223,S,z+.821,6.883,.484,.073);
      m.box('marble:e8eadf',20.223,S+.054,z+.881,6.872,.582,.036);
      for(const y of [S-.098,S+.102]){
        m.face('rainGlass:c6d7df',20.22,y,z+.921,6.675,2.091);
        for(let i=0;i<=6;i++){
          const x=16.878+i*1.115;
          m.box('metal:d8dddd',x,y,z+.898,.057,.088,2.161);
        }
        for(const v of [.924,2.329,3.013])m.box('metal:e0e4e2',20.223,y,z+v,6.744,.103,.078);
        m.box('e1e5df',20.223,y,z+2.419,6.75,.092,.198);
      }
      for(const x of [16.893,20.219,23.553])m.box('metal:f3f1e8',x,S,z+.915,.093,.354,2.132);
      for(const x of [16.417,17.873,20.73,23.146]){
        m.box('e3e2dd',x,-7.263,z+.31,.145,.064,.082);
        for(const d of [-1,1])m.box('535867',x+d*.018,-7.298,z+.344,.006,.006,.023);
      }
    });
    api.glazing(s,[[20.221,S,0,-1,6.68,7.134]]);
    return door;
  }
  function tables(s,r,main){
    const tops=[],chairs=[],kits=[[],[],[]],bottles=[],seats=[];
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const x=21.709-i*1.361,y=-10.515+(1-j)*2.267;
      tops.push([x,y,z]);
      s.solid(x,y,.537,1.441,z,.752);
      const group=[];
      for(let k=0;k<2;k++){
        const num=i*6+j*2+k+1;
        const v=y+(.5-k)*.702,u=x-.572,id=roomName+'-'+String(num).padStart(2,'0');
        const chair={radius:.233,body:s.solid(u,v,.466,.484,z,.874),pose:[u,v,z,.042*sin(num*2.39)]};
        chairs.push(chair.pose);
        const seat=s.seat({x:u,y:v,z,pitch:i===0?-.039:-.093,yaw:H,id,chair,classroom:true,room:roomName,
          desk:[x,v,z+.751],zone:r,panel:'screen',group,front:[24.821,Y],
          message:'2-201　双人桌下有充电插口'});
        group.push(seat);seats.push(seat);
        if([2,5,7,9,12,13,16,18,21,23].includes(num)){
          const kind=num%3,page=[x,v,z+.751,-H+.079*sin(num*2.41)];
          kits[kind].push(page);
          api.handwriting.attach(seat,main,page,kind);
        }
        if([2,6,9,14,18,21].includes(num)){
          seat.drink=true;
          bottles.push([x+.164,v+.24,z+.751,num*.161]);
        }
      }
    }
    s.part(r,m=>study.table(m,1.432),tops,34);
    s.part(r,m=>study.outlets(m,[-.351,.351]),tops,8);
    study.rollingChairs(s,r,chairs,29);
    study.pads.forEach((m,i)=>s.part(main,m,kits[i],16));
    s.part(r,study.flask,bottles,14);
    study.charging(s,r,seats);
    return seats;
  }
  function fittings(s,r,main){
    const plants=[[24.171,-13.283,z,1],[16.204,-7.827,z,3,.889]];
    for(const [x,y] of plants)s.solid(x,y,.463,.476,z,1.388);
    s.part(r,F.pot,plants,32);
    s.part(main,m=>{
      study.schoolClock(m,15.86,Y,z+3.061,.228,H);
      study.schoolClock(m,24.129,-13.754,z+2.699,.21,PI);
    },null,22);
    s.part(r,m=>{
      // Ribbed back wall and the shallow aluminium tray beneath the glass.
      m.box(steel,15.792,Y,z+.942,.103,5.901,1.764);
      m.box('aac9bc',15.845,Y,z+.965,.026,5.865,1.718);
      const wing=(5.861-board.w)*.5;
      for(const d of [-1,1])m.face('whiteboard:aacdbf',board.x,Y+d*(board.w+wing)*.5,board.z,wing,board.h,H);
      for(const d of [-1,1])m.box('metal:8f938c',15.856,Y+d*2.942,z+.953,.043,.025,1.748);
      m.box('metal:c9d0ca',15.853,Y,z+2.686,.054,5.892,.026);
      m.box(steel,15.886,Y,z+.922,.193,5.882,.037);
      for(const y of [-8.87,-11.241]){
        m.box('293037',15.748,y,z+.621,.033,.198,.166);
        m.box('d8d8d0',15.768,y,z+.642,.033,.164,.124);
        for(const k of [-1,1])m.box('33333c',15.787,y+k*.032,z+.682,.012,.019,.025);
      }
      // Wall-hung speakers angled down the room, cork notices, chalk.
      for(const d of [-1,1]){
        const u=Y+2.732*d;
        m.box('metal:35383e',24.761,u,z+2.32,.254,.241,.619,.11*d);
        m.box('perforated:20252a',24.629,u-.014*d,z+2.353,.027,.214,.558,.11*d);
        m.box('bbb4a5',24.609,u-.016*d,z+2.381,.016,.047,.024,.11*d);
      }
      m.box('e3e1df',24.866,-7.857,z+1.324,.089,.619,.519);
      m.box('fabric:a58054',24.815,-7.857,z+1.349,.024,.589,.478);
      for(let i=-1;i<=0;i++){
        const y=-7.73+i*.258;
        m.box('paper:f6efe4',24.795,y,z+1.457+.048*i,.016,.231,.307);
        m.box('8b3431',24.784,y,z+1.716+.048*i,.009,.158,.022);
        for(let k=0;k<5;k++)m.box('969185',24.784,y,z+1.519+.037*k+.048*i,.009,.156,.007);
      }
      m.box('metal:e9e8e0',24.82,Y,z+.442,.168,4.664,2.513);
      for(const d of [-1,1]){
        const y=Y+d*1.153;
        m.box(chalk,24.714,y,z+.511,.047,2.182,1.177);
        if(d>0)m.box(chalk,24.714,y,z+1.737,.047,2.182,1.161);
        for(const h of [.459,1.687,2.89])m.box('metal:e9ebea',24.689,y,z+h,.115,2.251,.056);
      }
      for(const y of [Y,Y+2.289,Y-2.289]){
        m.box('metal:878d8c',24.737,y,z+.523,.186,.134,2.377);
        m.box('e7e9e4',24.661,y,z+.466,.098,.111,2.497);
      }
      m.box(steel,24.618,Y,z+.426,.236,4.655,.048);
      for(let k=-2;k<3;k++){
        const y=Y+1.588+k*.131;
        m.rod(k%2?'f3eada':'f1c98c',[24.576,y,z+.483],[24.538,y+.087,z+.483],.011,8);
      }
      m.slab('343d40',24.559,Y+.838,z+.475,.092,.18,.052,.012);
      m.slab('ceaa78',24.559,Y+.838,z+.521,.09,.174,.018,.011);
      // Projector places the lens in front of the right-hand sliding leaf.
      const t=Y-1.153;
      m.box(steel,24.823,t,z+3.045,.166,.262,.264);
      m.box('e2e5de',24.372,t,z+3.233,1.109,.116,.082);
      m.slab('dadbd9',23.86,t,z+3.045,.428,.563,.191,.043);
      m.rod('rubber:252c30',[24.054,t,z+3.122],[24.159,t,z+3.033],.071,14);
      for(let i=-6;i<=6;i++)m.box('metal:576169',23.648,t+i*.026,z+3.067,.012,.012,.117);
      for(const d of [-1,1])m.box('metal:b5bdc3',23.92,t+.21*d,z+3.226,.122,.029,.046);
    });
  }
  // Gather by narrowing the span between successive folds, leaving
  // slack at the hem and less fabric under the tie. The end positions
  // carry normals too, so grazing light follows the cloth on both sides.
  function cloth(m,closed){
    const folds=13,n=folds*6;
    const levels=[.722,.839,1.071,1.351,1.456,1.551,1.932,2.421,2.912,3.161];
    for(const d of [-1,1]){
      function p(i,v){
        const k=i/n,a=k*folds*2*PI;
        const above=v-1.456;
        const width=closed?3.653:.257+(above<0?.314:.36)*Math.pow(Math.abs(above),.826);
        const bend=.094*Math.exp(-5.8*above*above);
        const wave=cos(a+.113*sin(v*2.04+i*.17));
        const y=S+.454+(closed?.039:.077-bend*.362)*wave;
        const x=20.224+d*(3.648-k*width-(closed?0:bend));
        return [x,y,z+v];
      }
      let last;
      for(let i=0;i<n;i++){
        const a=last||levels.map(v=>p(i,v)),b=levels.map(v=>p(i+1,v));
        last=b;
        for(let j=1;j<a.length;j++){
          const shade=!(i%6)||i%6===5?'4d5875':i%6===1||i%6===4?'3d4968':'333e59';
          m.quad('fabric:'+(j===1||j===a.length-1?'34415f':shade),a[j-1],b[j-1],b[j],a[j]);
        }
      }
    }
  }
  function drapes(s,r){
    let target=r.curtain;
    const ties=[];
    const fabric=s.part(r,m=>cloth(m,true),null,44);
    fabric.moving=true;
    fabric.shape={
      build:m=>cloth(m,false),
      amount:()=>1-r.curtain
    };
    for(const d of [-1,1])ties.push([20.224+d*3.418,S+.456,z+1.396]);
    s.part(r,m=>{
      m.box('metal:7f8790',20.225,S+.455,z+3.159,7.561,.058,.047);
      for(const x of [16.536,20.223,23.898])m.box(steel,x,S+.336,z+3.154,.084,.286,.059);
      for(let i=0;i<40;i++){
        m.post('metal:b6bcc5',16.59+i*.186,S+.45,z+3.138,.013,.044,6);
      }
    });
    s.part(r,m=>{
      m.slab('fabric:273551',0,0,0,.349,.167,.109,.048);
      for(const h of [.014,.089])m.slab('fabric:58627b',0,0,h,.353,.172,.009,.048);
    },ties,33).moving=true;
    function bind(){for(const pose of ties)pose[5]=!r.curtain}
    bind();
    s.update(dt=>{
      if(r.curtain===target)return;
      const v=s.manager.reducedMotion?1:dt*.923;
      r.curtain+=Math.min(v,Math.max(-v,target-r.curtain));
      bind();
      if(r.curtain===target)s.revision++;
    });
    for(const x of [16.583,23.785])s.action({x,y:S+.57,z:z+1.47,hands:true,r:1.781,priority:.18,
      label:()=>target?'拉开窗帘':'拉上窗帘',run(){
        target=1-target;s.manager.audio?.curtain();
      }});
    r.targetCurtain=()=>target;
  }
  function teaching(s,r,seats,q){
    const y=Y-1.153;
    const leaf=[24.633,y,z+1.708],lens=[24.161,y,z+3.032,0,1,false];
    r.projector=[24.708,y,z+2.317];
    // Two faces per source bind to the same live panel used on the wall.
    s.part(r,m=>study.lectern(m,null),[[17.087,Y+42.48,0]]);
    s.solid(23.397,Y,.755,1.712,z,1.147);
    for(const [i,key] of ['exposure','inkGlass'].entries()){
      s.part(r,m=>{
        m.sign(key,23.41,Y,z+1.205,.652,.363,H,true);
        m.face('projection:ffffff',24.705,y,z+1.742,2.16,1.149,-H,m.atlas.uv(key));
      },null,55,()=>q.source===i);
    }
    s.part(r,m=>{
      m.box('metal:d4d8da',0,0,0,.064,2.167,1.211);
      m.box(chalk,-.042,0,.031,.023,2.135,1.152);
      m.box('metal:e9ece5',-.044,0,.017,.054,2.153,.047);
      m.box(steel,-.073,0,.019,.077,.217,.024);
    },[leaf],33).moving=true;
    s.part(r,m=>m.rod('lit:c4ecff',[0,0,0],[.007,0,-.007],.065,12),[lens],27).moving=true;
    function sync(){
      const t=q.t*q.t*(3-2*q.t);
      r.media=+(q.t===1);lens[5]=!!r.media;
      leaf[2]=z+1.708-t*1.221;
    }
    sync();
    const content=()=>q.source?'玻璃板书':'校园影展';
    function cue(){
      q.cue={at:s.time,x:24.689,y,z:z+2.315};
      const hint=q.source?(q.ink.lines.length?'与后墙同步':'请到教室后墙写画'):'与二楼影像墙同步';
      s.manager.notify(content()+'　'+hint);
    }
    s.action({hands:true,aimed:true,x:23.216,y:Y+.553,z:z+1.173,r:1.781,priority:.332,
      label:()=>q.open?'收起投影 · 2-201':'开启投影 · '+content(),run(){
        q.open=!q.open;s.manager.audio?.switch();
      },extra:{
        label:()=>q.source?'放映校园影展':'放映后墙板书',run(){
          q.source=1-q.source;q.open=true;
          s.manager.audio?.switch();
          if(q.t===1)cue();
        }
      }});
    s.update(dt=>{
      if(q.t===+q.open)return;
      const step=s.manager.reducedMotion?1:dt/.85;
      q.t=q.open?Math.min(1,q.t+step):Math.max(0,q.t-step);
      sync();
      if(q.t===1)cue();
    });
    const rocker=[22.611,-7.307,z+1.348];
    s.part(r,m=>{
      m.box('e1e3dd',22.611,-7.265,z+1.285,.237,.058,.173);
      for(const x of [22.566,22.656])m.box('d3d6cf',x,-7.299,z+1.311,.088,.039,.116);
    });
    s.part(r,m=>m.box('lit:8bd8b3',0,0,0,.046,.014,.014),[rocker],13).moving=true;
    rocker[5]=!!r.light;
    s.action({x:22.611,y:-7.336,z:z+1.358,hands:true,r:1.447,priority:.21,facing:.256,
      label:()=>r.light?'关灯 · 2-201':'开灯 · 2-201',run(){
        r.light=1-r.light;rocker[5]=!!r.light;s.manager.audio?.switch();
      }});
    for(const t of seats){
      const x=24.701-t.x,d=y-t.y;
      const l=atan2(x,d+1.08),h=atan2(x,d-1.08),pitch=atan2(1.106,hypot(x,d));
      const release=t.stand;
      t.screenSpan=()=>r.media&&!t.charging?h-l+.128:0;
      t.lookUp=()=>{if(r.media)s.manager.orient(s.site.yaw((l+h)*.5),pitch)};
      t.sit=()=>{document.body.classList.add('studySeat','projectionSeat');t.lookUp()};
      t.stand=()=>{document.body.classList.remove('studySeat','projectionSeat');release()};
    }
  }
  // One visitor alternates between the exhibition and a notebook along
  // the left aisle. A reader who has taken their seat is never displaced.
  api.seminarStudents=(s,morning)=>{
    const {sit,takeDesk,leaveDesk,person,route,wait}=api.people;
    const {seats,door}=s.seminar;
    for(const n of morning?[5,16]:[5,12,16,23])sit(s,person(s),seats[n-1],Infinity);
    const wall=[7.207,-10.918],window=[9.571,-5.599],bend=[14.194,-5.806];
    const aisle=-9.377,front=22.526,threshold=[23.612,-5.937],inside=[23.605,-8.168];
    const p=s.seminar.visitor=person(s,{x:wall[0],y:wall[1],z,yaw:-H,classTrip:true,color:'#4c7683'});
    let stops=0;
    const atWall=()=>p.phase==='waiting'&&p.x<8;
    function study(){
      const pick=[9,21,7,13].map(n=>seats[n-1]).find(a=>
        !a.owner&&!a.rolling&&!s.people.some(q=>q!==p&&q.aim===a));
      if(!pick){depart();return}
      p.aim=pick;
      route(p,[[pick.x,aisle]],()=>{
        p.aim=null;
        if(!takeDesk(s,p,pick,49+stops%3*9))wait(p,.83,study);
      });
    }
    function arrive(){
      route(p,[bend,threshold,[...inside,door],[front,-8.755],[front,aisle]],study);
    }
    function visit(){
      stops++;
      p.yaw=-H;
      wait(p,22+stops%3*4,()=>{
        route(p,[[8.346,-8.836],window],()=>{
          p.yaw=-.28;
          wait(p,9.3,arrive);
        });
      });
    }
    function depart(){
      route(p,[[front,aisle],[front,-8.681],inside,[...threshold,door],
        [14.129,-6.154],[10.358,-7.448],wall],visit);
    }
    p.leave=()=>{
      leaveDesk(s,p,aisle,depart);
    };
    // A hint and an address on the real floor plan, available to both
    // single-player modes. This leaves campaign quest selection untouched.
    const mark=label=>{
      const i=api.floorPlaces.east[2].findIndex(row=>row[0]===label);
      if(i>=0)s.guidePin={f:2,i};
    };
    s.action({x:wall[0],y:wall[1],z:z+1.34,r:1.936,hands:true,facing:.658,enabled:atWall,
      label:'向同学询问拍摄位置',run(){
        p.timer=Math.max(5,p.timer);p.greeted=s.time;
        mark('中庭观景窗');
        api.people.reply(s,p,'同学　沿连廊找窗台下的取景牌，按 C 能拍到整排红字。我在地图上标好了。');
      },extra:{label:'询问放映地点',run(){
        p.timer=Math.max(5,p.timer);p.greeted=s.time;
        mark('影展讲台');
        api.people.reply(s,p,'同学　穿过连廊，2-201 的讲台能放映你挂在这儿的照片。');
      }}});
    p.think=dt=>{
      if(!atWall())return;
      const target=s.time-p.greeted<3.72?atan2(s.viewer.x-p.x,s.viewer.y-p.y):-H+.327*sin(s.time*.461);
      p.yaw+=atan2(sin(target-p.yaw),cos(target-p.yaw))*Math.min(1,dt*6.1);
    };
    visit();
  };
  api.seminar=(s,g)=>{
    const save=s.manager.progress?.rooms?.east?.seminar;
    const r=s.rooms.seminar=s.zone([15.681,-13.875,24.952,-7.206],z,{atlas:g.atlas,
      ceiling:F.ceiling(17.136,Y-2.127,7.424,2.136,2.127,4,3,1.188,.284),
      opening:[0,-1,14.05,1.21],span:[16.871,23.58,z+.91,z+3.02],height:3.375,
      curtain:save?.curtain||0,media:save?.media||0,light:save?.light??1});
    const main=Object.assign(Object.create(r),{atlas:s.atlas});
    const q=s.seminar={t:r.media,open:!!r.media,source:save?.source||0};
    q.door=shell(s,g,r);
    fittings(s,r,main);
    const seats=q.seats=tables(s,r,main);
    drapes(s,r);
    q.ink=api.whiteboard(s,r,board,save);
    teaching(s,r,seats,q);
    const snapshot=s.snapshot;
    s.snapshot=()=>{
      const data=snapshot();
      if(q.open||!r.light||r.targetCurtain()||q.source||q.ink.lines.length){
        data.seminar={media:+q.open,light:r.light,curtain:r.targetCurtain()};
        if(q.source)data.seminar.source=q.source;
        if(q.ink.lines.length)data.seminar.ink=q.ink.lines;
      }
      return data;
    };
  };
})();
