// East Middle Hall. Frame and original portal match east8.py. The route
// through the south court is a playable interpretation of the two floor guides.
'use strict';
(() => {
  const api=window.SJTUInteriors, {art,fixtures:F}=api;
  const {text,background,plaque}=art;
  const {PI,sin,cos}=Math,half=PI/2;
  const base=.12,top=4.10, white='eae9e3',wall='dfddd8',trim='metal:41454a';
  const bronze='metal:8a7863',red='922032',stone='terrazzo:b5b4b0',oak='oak:c59a6b';
  const site=api.register({
    id:'east',entry:['w279306694',11.8,2.78,Math.PI,.03],title:'东中院',origin:[278.959,-4.527,.35],focus:[6,-20],radius:60,height:17.31,
    cover:[
      [4.97,-14.36,25.19,-3.96,7.99],[6.41,-4.22,17.19,-1.74,3.34],
      [7.84,-37.92,15.61,-13.36,7.96],[-16.39,-51.62,15.77,-37.62,7.96],
      [-18.94,4.19,-12.12,9.75,7.91],[-12.12,3.55,-6.17,9.16,7.91],
      ...api.westGallery.cover,
      ...api.northGallery.cover,api.eastPortico.cover
    ],
    cuts:[
      api.eastPortico.cut,api.northGallery.cut,api.southWindows.cut,...api.westGallery.cuts,
      [5.05,-13.58,.013,18.58,-3.26,3.77],
      [6.92,-38.3,.013,16.98,-12.52,3.86],
      [6.9,-38.6,3.71,16.91,-12.7,7.88],
      [4.971,-14.526,3.864,25.187,-4.181,7.909],
      [-16.38,-51.58,3.91,15.85,-36.64,7.86],
      [-2.25,-76,4.23,16,-51.36,8.68]
    ],
    build
  });
  function signs(s){
    const a=s.atlas;
    plaque(a,'entry','东中院 · 第一教学区','EAST MIDDLE HALL     /     ZONE 01','1');
    plaque(a,'toClass','智慧教室  1-201','HYBRID CLASSROOM  ·  2F','↑');
    plaque(a,'exit','中庭 · 西门','COURTYARD   /   WEST EXIT','↑','35765e');
    plaque(a,'class','智慧教室','HYBRID CLASSROOM','1-201');
    plaque(a,'rest','休读空间','STUDY  /  LOUNGE','1F','33655d');
    plaque(a,'up','教学区','ZONE 01  /  ZONE 02','2F');
    a.add('hallTitle',596,112,(ctx,w,h)=>{
      background(ctx,w,h,'313437');
      text(ctx,'东中院',18,47,54,'f9f7e8',700);
      text(ctx,'EAST MIDDLE HALL',19,88,15,'dbd6c9',600);
      text(ctx,'1 区    /    自习空间',w-20,52,39,'ffffff',550,'right');
      text(ctx,'STUDY  LOUNGE    &    CLASSROOMS',w-20,88,15,'f6c78f',600,'right');
    });
    a.add('directory',480,656,(ctx,w,h)=>{
      background(ctx,w,h,'f9f8f3');
      ctx.fillStyle='#922032';ctx.fillRect(0,0,w,133);
      text(ctx,'1',22,74,106,'ffffff',800);
      text(ctx,'东中院 · 教学区',109,55,42,'ffffff');
      text(ctx,'EAST MIDDLE HALL',111,96,21,'ffe2d9');
      for(const [i,f,label,sub] of [[0,'2F','1-201、202 / 2-201','Classrooms'],[1,'1F','休读空间   /   饮水处','Student Lounge'],[2,'G','中庭   /   西门','Courtyard & Exit']]){
        const y=223+147*i;
        text(ctx,f,23,y,50,'942a32',800);
        text(ctx,label,117,y-13,34,'292e36',600,'left',342);
        text(ctx,sub,118,y+29,23,'77797b',500);
        ctx.fillStyle='#c9c7c2';ctx.fillRect(24,y+79,w-48,2);
      }
    });
    a.add('history',760,318,(ctx,w,h)=>{
      background(ctx,w,h,'e9e5db');
      text(ctx,'饮水思源    爱国荣校',41,65,41,'842630',600);
      text(ctx,'1896     /     南洋公学                                   上海交通大学',43,116,20,'41454a');
      // Original elevation drawn as an engraved line motif.
      ctx.strokeStyle='#9a8e7d';ctx.lineWidth=2;
      for(let i=-5;i<=5;i++){
        const x=w*.5+i*56,y=i===0?165:Math.abs(i)===5?184:202;
        ctx.strokeRect(x-28,y,56,293-y);
        for(let k=0;k<2;k++)ctx.strokeRect(x-18+k*22,y+19,13,276-y);
      }
      ctx.beginPath();ctx.moveTo(332,175);ctx.lineTo(380,144);ctx.lineTo(428,175);ctx.stroke();
      ctx.fillStyle='#922032';ctx.fillRect(0,h-9,w,9);
    });
    const rooms=Object.keys(api.eastClasses);
    s.classSeats=name=>s.seats.filter(t=>t.room===name);
    a.add('screen',512,384,(ctx,w,h)=>{
      background(ctx,w,h,'eef2ef');
      ctx.fillStyle='#872338';ctx.fillRect(0,0,w,68);
      text(ctx,'自习空位',18,34,35);
      text(ctx,'东中院   /   二楼',w-18,36,24,'ffffff',500,'right');
      for(const [k,id] of rooms.entries()){
        const all=s.classSeats(id),n=all.filter(t=>!t.owner&&!t.rolling).length;
        const {name,size,kind}=api.eastClasses[id];
        const x=9+166*k,tint=['852336','215e68','325889'][k],current=s.focusRoom===id;
        ctx.fillStyle=current?'#fffdf6':'#fcfdfd';ctx.fillRect(x,79,161,255);
        ctx.fillStyle='#'+(current?tint:'ccd9d6');ctx.fillRect(x,79,161,7);
        text(ctx,name,x+80,113,33,tint,700,'center');
        text(ctx,kind,x+80,145,19,'284148',550,'center');
        text(ctx,n,x+82,194,54,'116d60',700,'right');
        text(ctx,'/ '+all.length,x+88,203,23,'394953');
        const pitch=size===3?14:21,high=size===3?16:20;
        for(const t of all){
          const i=Number(t.id.slice(-2))-1,j=i%(3*size);
          ctx.fillStyle=t.rolling?'#9caaab':t.owner?'#b97845':'#358273';
          ctx.fillRect(x+11+j*pitch+9*Math.floor(j/size),239+Math.floor(i/(3*size))*high,pitch-3,high-4);
        }
        if(current){ctx.strokeStyle='#'+tint;ctx.lineWidth=3;ctx.strokeRect(x+1.5,80.5,158,252)}
      }
      text(ctx,'绿色为空位　前排在上    /    校园模拟数据',w/2,359,21,'40585d',550,'center');
    });
  }
  function entrance(s,lobby){
    // The original west passage remains in place. The new canopy is in the court.
    const outside=s.exterior;
    s.part(outside,m=>{
      m.box('stone:aca79d',11.81,-2.71,.018,10.65,2.88,.064);
      m.box('stone:d1ccc2',11.81,-3.4,.077,10.65,1.53,.043);
      m.box('rubber:364754',11.8,-3.58,.122,3.22,1.01,.014);
      for(let i=-14;i<=14;i++)m.box('495563',11.8+i*.102,-3.58,.137,.009,1.0,.007);
      m.box(trim,11.8,-2.99,3.18,10.78,2.46,.16);
      m.box('metal:c5c5bd',11.8,-1.734,3.21,10.78,.065,.086);
      // The visitor can now see the canopy top from the second gallery.
      for(let i=-9;i<=9;i++){
        const x=11.8+i*.565;
        m.box(i%3?'metal:828886':'metal:7c8280',x,-2.926,3.338,.558,2.212,.015);
        m.box('metal:a2aaa8',x-.279,-2.926,3.347,.021,2.221,.033);
      }
      m.box('metal:969c9c',11.8,-1.795,3.33,10.754,.052,.084);
      m.box('metal:737f7e',11.8,-2.166,3.65,3.437,.041,.052);
      for(const x of [10.298,11.809,13.323]){
        m.box('metal:717878',x,-2.159,3.351,.041,.063,.661);
        m.rod('metal:939b9c',[x,-2.19,3.931],[x,-2.493,3.368],.025,6);
      }
      m.box('oak:a7754f',11.8,-2.98,3.144,10.66,2.31,.057);
      for(let i=-23;i<=23;i++)m.box('493f37',11.8+i*.22,-2.99,3.142,.014,2.28,.012);
      for(const x of [7.1,8.7,10.25,13.35,14.9,16.5]){
        m.post('lit:fff2d5',x,-2.6,3.133,.092,.015,12);
      }
      for(const x of [7.12,16.48]){
        m.rod(trim,[x,-4.07,3.66],[x,-2.16,3.31],.035);
        m.box(trim,x,-3.98,base,.25,.33,3.31);
      }
      m.box(trim,11.8,-2.08,3.345,3.51,.135,.68);
      m.sign('hallTitle',11.8,-2.008,3.361,3.47,.649,PI);
      for(const x of [6.12,17.48]){
        m.box('brick:9c4939',x,-4.12,0,2.18,.68,3.76);
        m.box('stone:968c85',x,-3.795,.025,2.15,.083,.34);
      }
      m.box('metal:54585a',11.8,-4,3.05,9.3,.42,.724);
      m.box('stone:e1dacf',11.8,-4.17,3.67,13.53,.83,.12);
      F.glazing(m,8.78,-4,base,3.44,2.95,3,0,.5);
      F.glazing(m,14.82,-4,base,3.44,2.95,3,0,.5);
      F.glazing(m,11.8,-4,base+2.48,2.56,.51,2,0,0);
    });
    s.platform(5.21,-13.49,18.37,-3.99,base);
    s.platform(6.43,-4.02,17.15,-1.26,(x,y)=>.041+Math.min(1,(-y-1.26)/1.51)*.079,false);
    s.block(5.03,-4.22,10.54,-3.86);
    s.block(13.06,-4.22,18.56,-3.86);
    s.door(lobby,'东中院',[[10.54,-4,1.256,0,-half],[13.06,-4,1.256,PI,half]],base,F.glassDoor);
    for(const x of [5.24,18.36])s.solid(x,-8.75,.24,9.54);
    s.block(5.14,-13.57,7.95,-13.29);s.block(15.43,-13.57,18.53,-13.29);
    s.part(lobby,m=>{
      m.box(stone,11.8,-8.74,-.018,13.27,9.54,.138);
      m.box(white,11.8,-8.81,3.685,13.26,9.63,.11);
      for(const x of [5.22,18.38]){
        m.box(wall,x,-8.75,base,.27,9.54,3.58);
        m.box(trim,x,-8.75,base,.301,9.54,.098);
      }
      for(const [x,w] of [[6.53,2.9],[16.96,3.1]]){
        m.box('panel:c3a782',x,-13.45,base,w,.3,3.59);
        m.box(trim,x,-13.425,base,w,.31,.12);
      }
      for(const x of [6.23,8.88,11.8,14.72,17.38]){
        m.box(white,x,-8.75,3.555,2.45,8.91,.15);
        m.box('lit:fff5d5',x+1.245,-8.74,3.628,.051,8.82,.021);
        for(const y of [-5.9,-8.78,-11.72]){
          m.post(trim,x,y,3.532,.101,.046);
          m.post('light:fff8eb',x,y,3.529,.079,.005);
        }
      }
      for(const x of [7.89,15.53])for(const y of [-8.87,-13.23]){
        m.box('marble:d6d4ce',x,y,base,.43,.45,3.58);
        m.box(trim,x,y,base,.45,.472,.14);
        s.solid(x,y,.44,.45);
      }
      m.box('f1eee5',5.41,-8.36,.95,.12,4.38,1.9);
      m.sign('history',5.478,-8.36,.982,4.34,1.819,half);
      // Live electronic board and separate static floor directory.
      m.box(trim,8.89,-8.818,base,2.45,.18,2.76);
      m.box('131c20',8.89,-8.689,.86,2.16,.12,1.64);
      m.sign('screen',8.89,-8.621,.908,2.058,1.545,PI,true);
      m.box(bronze,8.89,-8.675,.364,2.376,.118,.035);
      m.box('metal:252932',8.89,-8.83,base,2.55,.72,.091);
      m.contact(8.89,-8.83,base,4.3,1.85,.65);
      m.box(trim,15.45,-8.77,base,1.38,.34,2.61);
      m.sign('directory',15.45,-8.59,.66,1.28,1.75,PI);
      F.suspended(m,'toClass',11.8,-12.12,2.68,2.2,.66,PI,3.62);
      m.sign('exit',11.8,-12.159,2.698,2.2,.66,0);
    });
    s.solid(8.89,-8.83,2.45,.65); s.solid(15.45,-8.77,1.4,.38);
    // Intersect the player's horizontal aim with the physical screen.
    // Facing south puts the first classroom on the east side of the display.
    s.update((dt,p)=>{
      let room;
      const forward=cos(p.yaw);
      if(p.z<1.1&&p.y>-8.621&&forward<-.118&&Math.hypot(p.x-8.89,p.y+8.59)<2.93){
        const hit=p.x+sin(p.yaw)*(-8.621-p.y)/forward-8.89;
        if(Math.abs(hit)<1.42)room=hit>.334?'201':hit<-.334?'2-201':'202';
      }
      if(s.focusRoom===room)return;
      s.focusRoom=room;
      s.atlas.repaint('screen');
    });
    const choice=()=>s.focusRoom||'201';
    const selected=()=>api.eastClasses[choice()].name;
    const free=name=>s.classSeats(name).filter(t=>!t.owner&&!t.rolling);
    const pinned=()=>s.seats.some(t=>t.id===s.guidePin?.seat&&t.room===choice());
    s.action({hands:true,x:8.89,y:-8.59,z:1.55,r:2.9,label:()=>'查看自习空位 · '+selected(),run(){
      const name=choice(),seats=s.classSeats(name);
      const route=name==='2-201'?'上楼左转，沿玻璃连廊到二区':'上二楼右转到一区';
      s.manager.notify(selected()+'　'+free(name).length+' / '+seats.length+' 个空座，'+route,'classroom');
    },extra:{label:()=>pinned()?'取消座位标记':'标记 '+selected()+' 空座',run(){
      if(pinned()){s.guidePin=null;s.manager.notify('已取消标记','classroom');return}
      const name=choice(),chair=free(name).sort((a,b)=>a.id.localeCompare(b.id))[0];
      if(!chair){s.manager.notify(selected()+' 暂无空座','classroom');return}
      s.guidePin={f:2,seat:chair.id};
      s.manager.notify('已标记 '+selected()+' · '+chair.id.slice(-2)+' 座　沿小地图路线前往','classroom');
    }}});
    const plants=[[6.93,-5.18,base],[16.69,-5.18,base],[7.03,-12.29,base],[16.59,-12.29,base]];
    s.part(lobby,F.pot,plants,46);
    for(const [x,y] of plants)s.solid(x,y,.45,.45);
  }
  function gallery(s,g){
    s.platform(7.92,-28.61,15.49,-13.39,base);
    for(const x of [7.9,15.53])s.solid(x,-21.06,.16,15.55);
    s.part(g,m=>{
      m.box('floor:cdbfae',11.72,-21.03,0,7.74,15.3,base);
      m.box(white,11.72,-20.24,3.695,7.71,13.69,.19);
      for(const x of [7.9,15.53]){
        F.glazing(m,x,-20.27,base,13.7,3.6,10,half,.72,'exposed');
        m.box(trim,x,-20.22,base,.23,13.75,.206);
        m.box('metal:bfc3c4',x,-20.22,3.52,.29,13.75,.468);
        for(let i=0;i<5;i++)m.box(trim,x,-13.47-i*2.73,base,.23,.145,3.61);
      }
      for(const x of [8.35,10.25,13.14,15.11]){
        F.light(m,x,-20.41,3.61,13.31,.117,half);
      }
      for(const y of [-14.4,-18.4,-22.4,-26.4])for(const x of [9.31,14.07]){
        m.box('bdbdb6',x,y,3.62,1.28,.62,.1);
        for(let j=0;j<11;j++)m.box('616569',x,y+(j-5)*.043,3.613,1.12,.019,.012);
      }
      F.suspended(m,'rest',11.78,-15.31,2.74,1.84,.56,PI,3.67);
      m.sign('exit',11.78,-15.349,2.757,1.84,.56,0);
    });
  }
  function stairs(s,z){
    const rise=3.98/24, tread=.31, start=-28.6,mid=-32.32,second=-34.24,end=-37.96;
    s.platform(9.96,end,13.62,start,(x,y)=>{
      const d=y>=mid?start-y:y>=second?3.72:3.72+second-y;
      return base+Math.min(24,Math.max(0,Math.ceil(d/tread-1e-5)))*rise;
    });
    s.block(7.58,-38.05,10.05,-28.59,0,7.85);
    s.block(13.56,-38.05,15.93,-28.59,0,top);
    for(const x of [7.9,15.53])s.solid(x,-32.61,.175,11.22,0,7.95);
    s.part(z,m=>{
      m.box(white,11.75,-32.76,7.66,7.91,11.62,.23);
      m.box(wall,11.75,-27.06,3.67,7.87,.185,.415);
      F.suspended(m,'up',11.78,-29.3,3.94,2.1,.64,PI,7.71);
      m.sign('exit',11.78,-29.338,3.957,2.1,.64,0);
      for(const x of [7.9,15.53]){
        F.glazing(m,x,-32.61,base,11.04,7.56,8,half,.8,'exposed');
        for(const b of [base,3.72,7.42])m.box(trim,x,-32.61,b,.232,11.25,.286);
      }
      for(const x of [8.97,14.57]){
        m.box('panel:c1aa89',x,-33.24,0,1.96,9.32,4.042);
        m.box('stone:d6d4cb',x,-33.24,4.04,1.994,9.44,.06);
      }
      for(const x of [10.1,13.5])for(const [y,h,Y,H] of [[start,base+.085,mid,base+1.99],
          [mid,base+1.99,second,base+1.99],[second,base+2.07,end,top]]){
        F.rail(m,x,y,h,x,Y,H);
      }
      for(const y of [-29.51,-32.13,-34.88,-37.21])F.light(m,11.77,y,7.58,3.51,.29);
      for(let i=0;i<24;i++){
        const y=(i<12?start:second)-(i%12+.5)*tread, h=base+(i+1)*rise;
        m.box('stone:aaa7a1',11.79,y,h-rise-.15,3.79,tread+.002,rise+.15);
        m.box('stone:d1d0c9',11.79,y,h-.046,3.8,tread+.021,.046);
        m.box('rubber:63615e',11.79,y+.095,h+.001,3.61,.034,.003);
        for(const side of [-1,1]){
          m.box('lit:ffe8af',11.79+side*1.61,y+.156,h-.124,.136,.016,.032);
        }
      }
      m.box(stone,11.79,(mid+second)/2,base+1.75,3.8,1.92,.24);
      for(const v of [-28.38,-37.9])for(let i=-12;i<=12;i++){
        m.post(bronze,11.79+i*.117,v,v===-28.38?base:top,.019,.004,7);
      }
    });
  }
  function build(s){
    const lobby=s.zone([5.29,-13.35,18.27,-4.03],base,{opening:[0,1,-4,1.15],span:[-16.52,-7.1,.23,3.02]});
    const g=s.zone([7.94,-28.6,15.47,-13.43],base,{opening:[1,0,15.53,1.37],span:[-27.1,-13.41,.34,3.6]});
    const stair=s.zone([10,-38,13.54,-28.6],base,{height:7.54,opening:[1,0,15.53,1.38],span:[-38.1,-27.09,.3,7.58]});
    const hall=s.zone([-16.09,-51.55,15.34,-37.94],top,{light:.81,opening:[0,-1,51.5,1.4],span:[-2.2,15.25,4.9,7.63]});
    const room=s.zone([-3.94,-47.063,7.92,-37.91],top,{height:3.56,
      opening:[0,1,-37.73,1.223],span:[-7.92,3.9,top+.93,top+3.14]});
    const projection=s.zone([-16.035,-47.063,-4.219,-37.91],top,{height:3.56,
      opening:[0,1,-37.73,1.223],span:[4.219,16.035,top+.93,top+3.14]});
    s.rooms={lobby,g,stair,hall,room,projection};
    signs(s);
    entrance(s,lobby);
    gallery(s,g);
    stairs(s,stair);
    // Three independent 800 × 450 writing surfaces stack vertically.
    // The bridge signs and exhibition fit beside them on the same page.
    s.teachingAtlas=s.addAtlas(1376);
    api.dongRoom(s,hall,room);
    api.lounge.east(s,g);
    api.waterPoints(s,g,hall);
    api.court(s);
    api.eastBridge(s);
    api.westGallery.build(s);
    api.eastLocker(s,g);
    api.practice(s,room);
    api.people.east(s);
    s.atlas.repaint('screen');
  }
})();
