// Minhang Main Library (w279301643). Axes and south entrance from
// main_library.py. The open gallery follows the existing long roof well.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,art:{plaque,text,background}}=api;
  const {sin,cos,PI}=Math,H=PI/2;
  const g=.541,f=5.16,ceiling=9.47;
  const ivory='eae9e2',sand='marble:e6d8bd',tile='marble:eeeae2',coal='marble:665248';
  const nickel='metal:a8a39a',iron='metal:3a4249',wood='oak:a46c42',brass='metal:b69557';

  function signs(s){
    const a=s.atlas;
    plaque(a,'libUp','自习区 · 中庭花园','STUDY AREA    /    GARDEN','2F','26544a');
    plaque(a,'libOut','出口 · 服务台','EXIT    /    INFORMATION','1F','346450');
    plaque(a,'libAsk','自助借还 · 空座查询','SELF-SERVICE    /    SEATS','→','22544f');
    plaque(a,'libRead','阅览区 · 自习座位','READING ROOM     /     STUDY','↑','26544a');
    plaque(a,'libYard','中庭花园','ATRIUM GARDEN','←','26544a');
    a.add('libWords',1070,131,(c,w,h)=>{
      background(c,w,h,'e7e6df');
      for(const [u,cn,en] of [[.24,'一 切 为 了 读 者','ALL FOR YOU'],[.76,'为 了 读 者 一 切','FOR YOU ALL']]){
        c.shadowColor='#634e3c'; c.shadowBlur=8; c.shadowOffsetY=4;
        text(c,cn,w*u,46,54,'fffcf4',600,'center',w*.46);
        text(c,en,w*u,98,23,'fcfded',600,'center');
      }
    });
    a.add('libService',768,110,(c,w,h)=>{
      background(c,w,h,'000000');
      c.shadowColor='#fff';c.shadowBlur=9;
      text(c,'超 级 服 务 台',332,53,88,'ffffff',700,'center',613);
      c.strokeStyle='#fff';c.lineWidth=6;
      c.beginPath();c.arc(691,54,41,0,2*PI);c.stroke();
      text(c,'i',691,54,69,'ffffff',700,'center');
    });
    a.add('libValues',490,390,(c,w,h)=>{
      background(c,w,h,'000000');
      c.shadowColor='#fff';c.shadowBlur=8;
      // Circular, internally lit emblem. Original lake and gate linework.
      const x=124,y=188;
      c.strokeStyle='#fffbe7';c.lineWidth=4;
      for(const r of [98,90,67]){
        c.beginPath();c.arc(x,y,r,0,PI*2);c.stroke();
      }
      c.lineWidth=6;
      for(const dy of [-21,-8,30]){
        c.beginPath();c.moveTo(x-43,y+dy);c.lineTo(x+43,y+dy);c.stroke();
      }
      for(const dx of [-34,-21,21,34]){
        c.beginPath();c.moveTo(x+dx,y-8);c.lineTo(x+dx,y+29);c.stroke();
      }
      text(c,'1896',x,y-39,19,'fffbe8',600,'center');
      c.shadowBlur=0;
      for(const [i,line] of ['循 · 读者之需','导 · 知识之流','创 · 智慧之境','成 · 人才之美'].entries()){
        text(c,line,265,80+i*75,29,'ff0000',500,'left',212);
      }
    });
    // An original small exhibition, composed from the campus silhouette.
    a.add('libLandscape',960,334,(c,w,h)=>{
      if(api.exhibitImage(s,c,w,h))return;
      const sky=c.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#70a9c8');sky.addColorStop(.585,'#eaddb9');sky.addColorStop(.6,'#718f83');sky.addColorStop(1,'#2f5f69');
      c.fillStyle=sky;c.fillRect(-2,-2,w+4,h+4);
      c.fillStyle='#edcb8f';c.beginPath();c.arc(738,94,49,0,PI*2);c.fill();
      for(let j=0;j<2;j++)for(let i=0;i<88;i++){
        c.fillStyle=j?'#304b40':'#597160';
        c.beginPath();c.arc(i*12,175+j*14+sin(i*.48)*12,23+12*sin(i*9.73),0,2*PI);c.fill();
      }
      for(let i=0;i<51;i++){
        c.fillStyle=i%2?'#c0c49e':'#7d9a91';
        c.fillRect(943*(.5+.46*sin(i*6.447)),224+105*(.5+.5*cos(i*11.42)),23+(i*37)%137,2);
      }
      const block=(x,y,W,D,color)=>{c.fillStyle='#'+color;c.fillRect(x,y,W,D)};
      block(545,126,303,73,'ebdcc7');block(532,118,327,11,'f3e7cc');
      for(let j=0;j<4;j++)for(let i=0;i<19;i++)block(551+i*15.6,133+j*16,11,12,'526777');
      for(let i=0;i<16;i++)block(541+10*i+(i>7?144:0),116,6,84,'b36141');
      block(532,62,57,139,'85513b');block(541,58,52,134,'cf7855');
      for(let i=0;i<9;i++)block(543+6*i,65,4.9,121,'567380');
      text(c,'阅 见 闵 行',62,86,58,'fffbea',600);
      text(c,'水岸与书香　·　校园建筑小展',64,142,23,'fffbd7',500);
    });
  }

  function threshold(s,lobby){
    // End the outer landing at the return wall. The west stair recess
    // behind it belongs to the lobby, even at the same elevation.
    s.platform(21.83,-9.54,42.17,.518,(x,y)=>y< -9.15?.209:y< -8.76?.369:g,false);
    s.platform(22.709,.518,42.17,1.55,g,false);
    for(const x of [21.37,42.63])s.solid(x,-3.45,.84,7.26,0,1.29);
    s.solid(23.98,-5.86,1.19,.97,0,3.08);
    for(const x of [23,29,35,41])s.solid(x,1.15,.82,.82,0,4.43);
    // Retain the stone piers, statue, lettering, awning and all three treads.
    const leaves=[];
    // The canopy lights extend onto the same treads as the cached exterior.
    s.part(s.exterior,m=>{
      for(let i=0;i<3;i++){
        const h=.209+i*.16,y=-9.54+i*.39;
        m.box('stone:bfb9ae',32,y+.197,h-.012,20.441,.393,.016);
        m.box('metal:787873',32,y+.033,h+.003,20.43,.021,.004);
        for(const x of [22.53,25.39,28.74,35.26,38.61,41.47])
          m.box('lit:ffdda1',x,y-.008,h-.119,.173,.021,.037);
      }
      m.box('paving:bfb9af',32,-5.31,.524,20.37,6.127,.016);
      m.box('stone:bfb9af',32,-.3945,.524,20.37,3.704,.016);
      // The existing relief in main_library.py starts at z=4.514.
      // Keep the original lettering and tuck lights under its reveal.
      for(let i=-3;i<=3;i++){
        const u=32.043+1.58*i;
        m.box('metal:a19b8f',u,-2.274,5.482,.596,.21,.071);
        m.box('lit:ffe6bd',u,-2.327,5.471,.512,.097,.021);
      }
      for(const i of [-1,0,1]){
        const x=32+i*6;
        m.box('metal:918578',x,-1.974,4.293,3.87,.128,.052);
        m.box('lit:ffebbc',x,-1.981,4.283,3.79,.081,.018);
      }
    });
    for(const x of [26,32,38])s.illuminate(x,-1.649,3.184,6.6);
    for(const x of [26.474,37.526])s.illuminate(x,-6.82,2.36,4.679);
    for(const [i,x] of [26,32,38].entries()){
      leaves.push(s.door(lobby,['主馆西门','主图书馆','主馆东门'][i],
        [[x-1.04,1.52,1.037,0,H],[x+1.04,1.52,1.037,PI,-H]],g,(m,w)=>{
          F.glassDoor(m,w);
          m.box('224975',w*.5,0,1.038,w-.079,.016,.087);
          for(let k=0;k<4;k++)m.box('cbd8e0',w*.5+(k-1.5)*.05,0,1.064,.035,.021,.034);
        }));
      s.solid(x-1.99,1.52,1.91,.14,g,3.75);s.solid(x+1.99,1.52,1.91,.14,g,3.75);
    }
    s.part(lobby,m=>{
      for(const x of [26,32,38]){
        for(const u of [x-1.946,x+1.946]){
          F.glazing(m,u,1.52,g,1.815,2.495,2,0,0);
          m.box('224975',u,1.52,g+1.038,1.826,.024,.087);
          m.box(nickel,u,1.52,g+.014,1.83,.124,.097);
        }
        F.glazing(m,x,1.52,g+2.48,5.75,1.33,6,0,0);
        m.box(nickel,x,1.52,g+2.456,2.11,.119,.066);
        m.box('fabric:324250',x,2.835,g,4.9,2.24,.022);
        for(let i=0;i<14;i++)m.box('fabric:3c515a',x,1.84+i*.147,g+.021,4.89,.023,.005);
        m.box('metal:b6b6aa',x,1.54,g-.005,2.25,.27,.021);
        for(const k of [-1,1])m.box('53897d',x+1.055*k,1.507,g+.944,.064,.109,.239);
      }
      m.box(sand,32,1.5,4.34,18.55,.4,.87);
      for(const x of [23,29,35,41])
        m.post(sand,x,1.57,g,.387,3.86,24);
    });
    return leaves;
  }

  // The front hall rises two storeys. A west stair passes the garden's
  // glazed edge, with an intermediate landing after fourteen risers.
  function stairs(s,z){
    const x=21.52,w=3.54,y0=5.72,y1=9.92,y2=11.42,y3=15.62,h=(f-g)/28;
    const railA=x-w*.5,railB=x+w*.5;
    const level=(u,v)=>g+h*(v<=y1?Math.ceil(Math.max(v-y0,0)/.3-1e-8):
      14+Math.ceil(Math.max(v-y2,0)/.3-1e-8));
    s.platform(railA,5.7,railB,15.64,level);
    for(const u of [railA,railB])s.solid(u,10.694,.121,9.9,g,6.194);
    s.block(railA+.04,15.64,railB-.04,15.87,g,4.12);
    s.part(z,m=>{
      for(const [v,offset] of [[y0,0],[y2,14]]){
        const b=g+h*offset;
        for(let i=0;i<14;i++){
          const Y=v+.15+i*.3,Z=b+h*i;
          m.box('stone:d5ccb9',x,Y,g-.041,w,.304,Z-g+h+.041);
          m.box('47706a',x,Y-.121,Z+h,w-.072,.032,.004);
          m.box('marble:ae9d88',x,Y-.153,Z+.003,w,.005,h-.021);
          for(const u of [-.41,.41])m.box('lit:ffedc4',x+u*w,Y-.156,Z+.061,.106,.004,.017);
        }
        for(const u of [railA,railB]){
          F.rail(m,u,v,b+.025,u,v+4.2,b+14*h+.025);
          m.rod(nickel,[u,v,b+.12],[u,v+4.2,b+14*h+.12],.049);
        }
      }
      m.box(tile,x,10.67,g-.023,w,1.501,14*h+.023);
      for(const u of [railA,railB]){
        F.rail(m,u,y1,g+14*h+.025,u,y2,g+14*h+.025);
        m.box('lit:fff1c7',u,10.67,g+14*h+.031,.074,1.44,.074);
      }
      F.suspended(m,'libUp',x,5.13,3.48,2.61,.74,0,ceiling);
      m.sign('libOut',x,5.169,3.496,2.61,.74,PI);
      F.suspended(m,'libRead',x,15.69,f+2.82,2.73,.812,0,ceiling);
      F.suspended(m,'libOut',x,15.78,f+2.82,2.73,.812,PI,ceiling);
    });
  }

  function lobby(s,z){
    s.platform(4.76,1.535,49.24,18.92,g);
    s.platform(4.76,.518,22.709,1.544,g);
    s.block(4.56,18.65,49.46,19.09,g,4.46);
    for(const x of [4.69,49.31])s.solid(x,10.1,.217,17.51,g,9.3);
    s.block(4.56,.251,22.812,.54,g,9);
    s.block(4.56,.482,4.796,1.4,g,9);
    s.block(22.59,.431,23,1.727,g,9);
    s.block(41,1.28,49.46,1.73,g,9);
    const columns=[];
    for(const x of [17.19,24.41,32.02,39.58,46.84])for(const y of [6.98,16.271]){
      if(x===32.02||x===46.84)continue;
      columns.push([x,y,g]);
      s.solid(x,y,.806,.806,g,f-g);
    }
    s.part(z,m=>{
      m.post(sand,0,0,0,.465,f-g,32);
      m.post(nickel,0,0,0,.477,.108,32);
      m.post('metal:cee0d9',0,0,4.009,.484,.062,32);
      for(const h of [.951,1.854,2.751,3.63])m.post('c9bba7',0,0,h,.466,.012,32);
      m.contact(0,0,.009,2.47,2.46,.711);
    },columns);
    s.part(z,m=>{
      m.box(tile,27,10.12,g-.194,44.8,17.626,.194);
      m.box(tile,13.62,.7715,g-.194,18.04,1.071,.194);
      for(const x of [4.66,49.34]){
        // The second floor plaster starts at y=16.9575. Stop the upper
        // strip there instead of drawing both finishes on the same plane.
        m.box('marble:dccdb9',x,10.04,g,.235,17.36,f-g);
        m.box('marble:dccdb9',x,9.15875,f,.235,15.5975,9.56-f);
        m.box('marble:6b6053',x,10.05,g,.278,17.42,.16);
      }
      m.box(sand,27,18.77,g,44.8,.211,4.6);
      // Espresso bands are marble set into the gallery floor.
      for(const x of [17.22,24.4,39.59,46.82]){
        for(const k of [-1,1]){
          const start=x<20?.516:1.652;
          m.box(coal,x+k*.735,(start+18.688)*.5,g,.352,18.688-start,.004);
        }
      }
      for(const y of [6.98,16.27])for(const k of [-1,1]){
        m.box(coal,32,y+k*.741,g+.004,34.36,.352,.003);
      }
      for(let j=0;j<8;j++)m.box(coal,44.99,6.764+1.474*j,g,2.01,.671,.004);
      for(const x of [17.26,36.315]){
        const W=x<20?4.964:25.94;
        m.box(ivory,x,12.638,4.741,W,12.076,.41);
        m.box(ivory,x,6.67,4.24,W,.42,.927);
        m.box('lit:ffeecc',x,6.45,4.253,W,.042,.039);
        m.box(iron,x,6.455,4.38,W,.033,.071);
      }
      m.sign('libWords',32,6.452,4.429,8.99,.682);
      for(const x of [24.4,32.02,39.58]){
        // Suspended luminaires with narrow black ventilation slots.
        m.box('metal:675d51',x,10.94,4.646,.174,7.92,.107);
        m.box('light:fff4d8',x,10.94,4.634,.096,7.81,.027);
      }
      for(let i=0;i<14;i++)for(let j=0;j<4;j++){
        const x=15.93+2.46*i;
        if(x>19.68&&x<23.4)continue;
        m.post('metal:696a64',x,7.939+2.865*j,4.721,.136,.023);
        m.post('light:fff6d8',x,7.939+2.865*j,4.71,.112,.022);
      }
      F.suspended(m,'libAsk',38.84,7.72,3.36,2.764,.713,0,4.74);
      m.sign('libOut',38.84,7.757,3.377,2.764,.713,PI);
      // Long digital print above the stone bench and pots.
      m.box(iron,31.88,18.524,g+.61,11.86,.213,3.394);
      m.sign('libLandscape',31.88,18.411,g+.717,11.65,3.179,0,true);
      for(const x of [27.28,36.4])m.slab('marble:aa967c',x,17.89,g,2.85,.68,.441,.079);
      m.box(wood,32.1,17.934,g,4.7,.789,.417);
      for(const x of [27.22,32.1,36.45])m.contact(x,17.91,g+.011,4.366,1.44,.446);
    });
    s.solid(31.91,17.996,12.09,.889,g,.72);
    for(const x of [24.3,30.18,33.56,39.33]){
      s.illuminate(x,7.805,4.06,4.235);
    }
    const plants=[[15.5,2.61,g],[19.153,17.891,g],[19.39,2.41,g],[43.53,2.35,g],
      [38.97,17.83,g],[25.23,17.83,g]];
    for(const [x,y] of plants)s.solid(x,y,.48,.48,g,1.207);
    s.part(z,F.pot,plants,43);
    s.part(z,F.pot,Array.from({length:7},(_,i)=>[30.13+i*.657,17.931,g+.423,i,.42+.103*sin(i*4)]),36);
    s.part(z,F.bin,[[19.291,6.11,g],[42.144,18.04,g]],37);
    s.solid(19.291,6.11,.398,.398,g,.65);s.solid(42.144,18.04,.398,.398,g,.65);
  }

  function upper(s,z){
    s.platform(14.76,6.66,19.76,16.89,f);
    s.platform(23.27,6.66,49.24,16.83,f);
    s.platform(19.747,15.62,23.301,16.94,f);
    s.platform(14.76,16.8,49.24,33.27,f);
    for(const [x,X] of [[14.62,19.78],[23.279,49.42]])s.block(x,6.524,X,6.733,f,1.26);
    for(const x of [14.69,49.31])s.solid(x,25,.219,17.25,f,4.42);
    s.block(14.71,33.07,49.29,33.5,f,4.43);
    const supports=[23.354,40.646];
    for(const x of supports)s.solid(x,32.698,.739,.739,f,4.31);
    s.part(z,m=>{
      m.post('oak:99603b',0,0,.054,.336,4.061,28);
      m.post('oak:713f2b',0,0,.006,.374,.184,28);
      m.post(brass,0,0,.181,.358,.029,28);
      m.post('oak:805035',0,0,3.99,.336,.179,28,.456);
      m.post('oak:71442e',0,0,4.153,.467,.151,28);
      m.post(brass,0,0,4.129,.462,.028,28);
      for(const h of [1.365,2.724,3.967])m.post('oak:734429',0,0,h,.341,.017,28);
      m.contact(0,0,.006,1.962,1.962,.762);
    },supports.map(x=>[x,32.698,f]),40);
    // Pots sit on the window ledge, away from reading surfaces and the aisle.
    const plants=[19.5,25.251,28.576,35.65,38.617,44.115].map((x,i)=>
      [x,32.866,f+.686,i*1.669,.376+.021*(i%3)]);
    for(const far of [false,true])
      s.part(z,m=>F.pot(m,far),plants,21).detail={distance:4.809,far};
    s.part(z,m=>{
      // North reading gallery and the return over the top of the stairs.
      m.box('parquet:7b402c',32,25.05,4.82,34.77,16.76,f-4.82);
      m.box(tile,21.52,16.224,4.749,3.573,1.219,.411);
      m.box(tile,17.226,11.8,f-.094,5.012,10.345,.094);
      for(const x of [14.66,49.34]){
        m.box(ivory,x,25.349,f,.235,16.783,4.42);
        m.box(wood,x,25.337,f,.316,16.726,.16);
      }
      m.box(ivory,32,33.282,f,34.84,.284,.652);
      m.box('stone:d3ccbe',32,32.974,f+.592,34.78,.548,.094);
      m.box(wood,32,32.695,f+.574,34.78,.043,.111);
      m.box('oak:683629',32,33.134,f,34.78,.12,.179);
      for(let i=-12;i<=12;i++){
        const x=32+i*34.583/24;
        m.rod(nickel,[x,33.197,f+1.084],[x,33.051,f+1.084],.018,7);
        m.post(nickel,x,33.051,f+.681,.016,.407,8);
      }
      for(const h of [.819,.948,1.084])
        m.rod('metal:c6c7c2',[14.721,33.051,f+h],[49.279,33.051,f+h],h>1?.026:.009,10);
      m.box(ivory,32,33.238,8.914,34.71,.204,.576);
      F.glazing(m,32,33.24,f+.67,34.583,3.112,24,0,.577,'exposed');
      // Deep returns tie the angled original north wall to the new windows.
      m.box('stone:d5d3c7',32,33.835,f+.326,34.637,1.408,.306);
      m.box('stone:d5d3c7',32,33.835,8.947,34.637,1.408,.546);
      for(const x of [14.736,49.26])m.box('stone:d5d3c7',x,33.817,f+.48,.224,1.45,3.61);
      m.box(ivory,32,25.12,ceiling,34.77,16.713,.171);
      m.box(ivory,32,4.069,ceiling,34.77,5.148,.174);
      for(const x of [19.066,45.013])m.box(ivory,x,11.756,ceiling,8.924,10.29,.171);
      // Daylight from the south clerestory over the doors.
      m.box(ivory,32,1.353,5.16,18.463,.693,.441);
      m.box(ivory,32,.572,5.483,18.66,1.827,.138);
      F.glazing(m,32,-.112,5.61,18.56,3.521,12,0,.812,'exposed');
      m.box(ivory,32,.564,9.094,18.719,1.869,.511);
      for(const x of [22.742,41.255])m.box(ivory,x,.594,5.59,.42,1.97,3.56);
      for(const x of [27.165,31.996,36.827])m.box(ivory,x,-.396,5.59,.228,.668,3.556);
      for(let j=0;j<9;j++)m.box('metal:cdd0c8',32,-.375,5.846+.365*j,18.527,.347,.061);
      // Glass guarding kept clear of the public stair.
      for(const [x,X] of [[14.72,19.768],[23.28,49.24]]){
        const w=X-x,u=(x+X)/2;
        m.face('glass:abc6c8',u,6.661,f,w,1.142);
        m.box(nickel,u,6.671,f+.004,w,.088,.081);
        m.box(nickel,u,6.674,f+1.105,w,.076,.053);
        const count=Math.ceil(w/1.38);
        for(let i=0;i<=count;i++)m.post(nickel,x+i*w/count,6.655,f,.018,1.14,7);
      }
      for(let i=0;i<12;i++)for(const y of [3.07,5.71])
        F.light(m,16.05+2.897*i,y,ceiling-.075,.337,.328);
      for(const x of [17.355,21.41])for(let j=0;j<4;j++)
        F.light(m,x,7.631+2.563*j,ceiling-.075,.354,.354);
    });
  }
  function build(s){
    const hall=s.zone([4.66,.521,49.34,18.79],g,{height:4.195,opening:[0,-1,-1.5,1],span:[23,41,.607,4.24]});
    const stair=s.zone([4.66,.521,49.34,16.84],g,{height:8.93,opening:[0,-1,0,1.548],span:[22.8,41.2,5.61,9.12]});
    const reading=s.zone([14.67,16.77,49.33,33.25],f,{height:4.31,opening:[0,1,33.246,1.441],span:[-49.124,-14.876,f+.67,8.914]});
    const garden=s.zone([23.533,6.762,41.983,16.78],f,{height:4.13,indoor:1,light:1,opening:[0,0,19.9,-1],span:[32.755,33,2.631,8.75]});
    s.rooms={hall,stair,reading,garden};
    api.glazing(s,[[32,1.52,0,-1,21.08,5.2,30]]);
    s.wetLevel=p=>p.y<=5.83?g:0;
    s.glassPlane=f+.587;
    s.mirrorLevel=p=>p.z<g+.27?g:
      p.z>=f-.22&&p.x>42.12&&p.y>6.67&&p.y<18?f:
      p.z>=f-.22&&p.x>=19.5&&p.x<=43.6&&p.y>=5.88&&p.y<=18?s.glassPlane:
      p.z>=f-.22&&p.y>18?f:0;
    signs(s);
    const entrances=threshold(s,hall);
    s.hallAtlas=s.addAtlas(1024);
    api.libraryGates(s,hall,g);lobby(s,hall);stairs(s,stair);upper(s,reading);
    api.libraryCourt(s,garden,stair);
    api.libraryWall(s,hall,stair);
    api.libraryRounds(s,hall);
    api.libraryNotes(s,hall);
    api.libraryBooks(s,hall);
    api.libraryLounge(s,hall);
    api.libraryCove(s);
    api.libraryStudy(s,reading,entrances);
    api.libraryBrowsers(s,hall);
    s.atlas.repaint('libSeats');
    api.people.simulation(s);
  }
  api.register({id:'main',
    cover:[[14.54,1.403,49.46,33.32,20],[4.55,1.403,14.55,18.95,9.644],[4.55,.36,22.714,1.518,9.646],[22.665,-.184,41.37,1.646,9.58],[22.31,-2.206,41.69,1.541,4.53]],
    entry:['w279301643',32,-11.87,0,.112],title:'主图书馆',origin:[257.863,307.323,Math.atan2(30.958,80.19)],
    sign:[32.043,-2.219,4.981,4.697,3.251,.615],
    focus:[32,12],radius:40,height:20.1,cuts:[
      [14.43,1.307,.535,49.57,33.04,9.57],
      [4.46,1.303,.535,14.46,18.93,9.57],
      [4.49,.239,.535,22.72,1.318,9.57],
      ...api.librarySouthCuts,
      [22.666,-.799,5.539,41.334,1.654,9.15],
      [14.626,32.88,5.64,49.374,34.95,9.163],
      [23.491,6.514,9.4,42.128,16.978,19.96]
    ],build});
})();
