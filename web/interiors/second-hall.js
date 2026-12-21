// Second dining hall. Coordinates follow the oblique edge between the
// two mapped south entrances (food8.py). Independent of the outdoor LOD.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,{PI,sin,cos}=Math,H=PI/2;
  const b=.364,f=4.856,u=7.856,top=10.438;
  const green='19605b',red='a14231',brass='metal:c79a4d',steel='metal:b2b7af';
  const floor='terrazzo:ece7da',wall='eeeadd',base='marble:948e80';
  function directory(s){
    const entries=[
      ['secondRise','上行扶梯','UP ESCALATOR','↗',green],
      ['secondBoth','步行楼梯','STAIRS','↗',green],
      ['secondDown','南门出口','STAIRS  /  EXIT','↘',red],
      ['secondEnd','只上不下','UP ONLY','×',red],
      ['greenRise','绿园餐厅 · 露台','LÜYUAN  /  TERRACE','3F',green],
      ['greenDown','大众餐厅','DINING HALL','2F',green],
      ['secondExit','二餐 · 南门','SOUTH ENTRANCE','↓',green],
      ['secondIn','小吃广场','SNACKS  /  STREET FOOD','1F',red],
      ['secondUp','上楼用餐','STAIRS  /  ESCALATOR','←',green],
      ['secondEast','去绿园餐厅','GARDEN RESTAURANT','→',green],
      ['secondDeck','空中露台','GARDEN TERRACE','↑',green],
      ['greenIn','绿园餐厅','GARDEN RESTAURANT','3F',green]
    ];
    for(const a of entries)api.art.plaque(s.atlas,...a,418,124);
    s.atlas.add('secondGuide',512,694,(c,w,h)=>{
      const {text,background}=api.art;
      background(c,w,h,'f4f2e6');c.fillStyle='#'+green;c.fillRect(0,0,w,124);
      text(c,'第二餐饮大楼',36,48,47,'fff7dc',790);
      text(c,'M I N H A N G     /     C A N T E E N    0 2',37,93,16,'f8c378',650);
      for(const [i,row] of [['绿园餐厅','GARDEN RESTAURANT','餐厅   ·   户外露台'],['大众餐厅','PUBLIC DINING','自选窗口   ·   就餐区'],['小吃广场','SNACK HALL','生煎   ·   南门出口']].entries()){
        const y=138+179*i,k=i===2?red:green;
        c.fillStyle='#c7c6b5';c.fillRect(29,y+164,w-58,1);
        text(c,(3-i)+'F',29,y+69,62,k,800);
        text(c,row[0],151,y+45,40,'2e3935',790);
        text(c,row[1],156,y+86,15,k,740);
        text(c,row[2],152,y+125,23,'706755',590);
      }
    });
  }
  function lantern(m){
    m.post('metal:4c4642',0,0,.774,.028,.773,9);
    m.oval('silk:c33321',0,0,.501,.423,.418,.298,0,23,11);
    for(let j=0;j<16;j++){
      const a=PI*j/8;
      for(let t=-2;t<2;t++){
        const p=n=>[.424*cos(a)*cos(n*PI/6),.42*sin(a)*cos(n*PI/6),.501+.296*sin(n*PI/6)];
        m.rod('silk:e96731',p(t),p(t+1),.009,6);
      }
    }
    for(const z of [.184,.748])m.post(brass,0,0,z,.205,.063,18);
    m.post('light:ffd69c',0,0,.169,.14,.014,16);
    m.post('silk:a82420',0,0,-.129,.069,.298,12,.046);
    m.post(brass,0,0,.026,.063,.041,12);
  }
  function entry(s,z){
    const doors=[];
    for(const side of [-1,1]){
      const x=11.32*side,d=1.36;
      const door=s.door(z,'二餐南门 · '+(side<0?'西':'东'),
        [[x-d,-.151,d-.004,0,H],[x+d,-.151,d-.004,PI,-H]],b,F.glassDoor);
      doors.push(door);
      s.platform(x-2.84,-2.611,x+2.84,.011,(a,y)=>y< -2.252?.122:y< -1.893?.242:b,false);
      for(const sign of [-1,1]){
        s.solid(x+2.82*sign,-1.521,.152,2.238,0,1.305);
        s.solid(x+sign*2.597,-.064,2.477,.218,.009,4.533);
      }
      for(const v of [7.226,14.935])s.solid(side*v,-1,.44,.48,0,4.86);
      s.part(z,m=>{
        for(const sign of [-1,1]){
          F.glazing(m,x+2.327*sign,-.04,b,1.937,4.266,2,0,1.776,'rainGlass:a7c5cd');
          m.box(steel,x+1.367*sign,-.083,b,.089,.255,4.262);
          m.box('metal:898987',x+2.343*sign,-.095,1.338,1.94,.027,.059);
          m.box('e8e6d7',x+2.343*sign,-.101,1.472,1.94,.027,.028);
        }
        F.glazing(m,x,-.13,b+2.49,2.734,1.773,2,0,.576,'rainGlass:a7c5cd');
        m.box('metal:9da6a4',x,-.156,b-.008,2.723,.418,.018);
        m.box('fabric:244640',x,.973,b,3.569,1.762,.014);
        for(let j=0;j<15;j++)m.box('fabric:47635d',x,.187+j*.114,b+.013,3.528,.031,.005);
        F.suspended(m,'secondExit',x,.121,3.221,2.236,.629,PI,4.651);
        m.sign('secondIn',x,.082,3.238,2.238,.627);
        m.box('light:fff6ce',x,-.227,3.934,2.225,.126,.059);
        m.box('metal:646d6a',x,-.144,4.36,6.747,.264,.276);
        m.box('e9e5d8',14.812*side,-.038,b,.421,.201,4.287);
        m.box(steel,14.619*side,-.048,b,.065,.229,4.234);
      });
      s.illuminate(x,-1.064,3.909,5.24);
    }
    s.solid(0,-.049,16.072,.219,0,4.655);
    // Keep the gable, the name of the building, the old flower boxes and
    // both sloping supports. Replace the old flat screen with a clear bay.
    s.solid(0,-1.34,8.59,.162,0,1.255);
    for(let j=-2;j<=2;j++)s.solid(1.485*j,-2.31,.628,.593,.008,1.17);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++)s.solid(6.03*side,-4.812+.369*j,.524,.612,.014,.472+.53*j);
    }
    s.part(z,m=>{
      F.glazing(m,0,-.069,b,11.323,4.234,9,0,.914,'rainGlass:9fb9b8');
      m.box('metal:b3aea0',0,-.038,.084,11.478,.183,.294);
      for(const sign of [-1,1]){
        m.box('e9e5d8',6.835*sign,-.083,b,2.329,.294,4.255);
        m.box(base,6.835*sign,.069,b,2.322,.048,.21);
        m.sign('secondGuide',6.835*sign,.071,b+.621,1.361,1.839,PI);
      }
      m.box(wall,0,-.01,4.537,30.16,.483,.186);
    });
    s.part(s.exterior,lantern,[[-4.85,-1.158,3.316],[4.85,-1.158,3.316]],58);
    for(const x of [-4.85,4.85])s.illuminate(x,-1.159,3.75,3.21);
    return doors;
  }
  // A slab is both a walkable surface and the actual ceiling seen from
  // below. Leave precise cut-outs for each flight. Other floors stay intact.
  function decks(s){
    const {street,publicHall,greenHall}=s.rooms;
    const zones=[street,publicHall,greenHall];
    const ends=[-.159,-.704,-.704];
    const heights=[b,f,u];
    for(let j=0;j<3;j++){
      const z=heights[j],zone=zones[j],tiles=[];
      const put=(x,y,X,Y)=>{
        s.platform(x,y,X,Y,z);
        tiles.push([(x+X)*.5,(y+Y)*.5,X-x,Y-y]);
      };
      const turn=13.092;
      if(j===1){
        put(-15.051,ends[j],-4.32,7.648);
        put(4.32,ends[j],15.051,7.648);
        put(-4.32,ends[j],4.32,.794);
        put(-4.32,4.434,4.32,7.648);
      }else if(j===2){
        put(-15.051,ends[j],11.738,7.648);
        put(11.738,ends[j],15.051,5.532);
        put(7.089,7.648,11.738,17.884);
        put(11.738,turn,15.051,17.884);
      }else put(-15.051,ends[j],15.051,7.648);
      put(-15.051,7.648,-7.089,17.884);
      if(j!==2)put(7.089,7.648,15.051,17.884);
      s.part(zone,m=>{
        for(const [x,y,w,d] of tiles){
          m.box(j===0?'terrazzo:d8d1c2':j===1?floor:'marble:dcd6c2',x,y,z-.139,w,d,.139);
          if(j)m.box('eee9dd',x,y,z-.189,w,d,.049);
        }
        for(const sign of [-1,1]){
          m.box('marble:9a937f',sign*7.602,10.636,z,.075,13.448,.003);
          m.box('marble:9a937f',sign*11.059,4.013,z,7.006,.079,.003);
        }
      });
    }
    s.part(greenHall,m=>{
      m.box('ede5d3',0,3.487,top,30.187,8.371,.122);
      for(const x of [-11.07,11.07])m.box('ede5d3',x,12.776,top,7.982,10.339,.121);
    });
  }
  function enclosure(s,z,h,roof,idx){
    const walls=[[-15.066,8.783,.193,18.274],[15.066,8.783,.193,18.274]];
    for(const sign of [-1,1]){
      walls.push([11.067*sign,17.889,8.165,.178],[7.083*sign,12.761,.189,10.373]);
    }
    if(idx!==2)walls.push([0,7.65,14.212,.197]);
    for(const [x,y,w,d] of walls)s.solid(x,y,w,d,h-.016,roof-h+.08);
    const height=roof-h;
    s.part(z,m=>{
      for(const [x,y,w,d] of walls){
        if(idx===2&&x===-7.083)api.secondCourtWall(m,wall,x,y,h,w,d,height);
        else m.box(wall,x,y,h,w,d,height);
        m.box(base,x,y,h,w+.032,d+.032,.136);
        m.box('metal:665b46',x,y,h+.139,w+.034,d+.034,.017);
        m.box(idx?'e0d8c8':'b2b1a3',x,y,roof-.179,w+.123,d+.123,.17);
      }
      if(idx!==2){
        m.box('oak:8b5935',0,7.525,h+.318,13.951,.067,.897);
        m.box('metal:c9ae71',0,7.485,h+1.204,13.964,.073,.024);
        for(let j=-39;j<=39;j++)m.box('oak:623f28',j*.174,7.486,h+.352,.024,.026,.824);
      }
    });
    const lamps=z.ceiling=F.ceiling(-13.6,1.334,roof-.176,3.4,3.076,9,6,1.225,.216);
    const poses=[],grid=[];
    lamps.each((x,y,a)=>{
      if(y>7.575&&Math.abs(x)<7.57)return;
      if(idx===2&&(Math.abs(x)<1&&y>7||x< -7&&y>13.522))return;
      if(idx===0&&y<4.67&&Math.abs(x)<4.52)return;
      if(idx===1&&y>5.53&&y<13.44&&x>11.65)return;
      poses.push([x,y,a]);grid.push([x,y,a-.006]);
    });
    s.part(z,m=>F.light(m,0,0,0,1.24,.218),poses,52);
    s.part(z,m=>{
      for(let i=-1;i<=1;i++){
        const y=1.248+i*2.277;
        if(y<0)continue;
        for(const x of [-10.93,10.93]){
          if(idx===1&&y>5.336&&x>0)continue;
          m.box('metal:b7b4aa',x,y,roof-.091,1.242,.619,.087);
          for(let j=-5;j<=5;j++)m.box('metal:736e67',x,y+j*.049,roof-.097,1.198,.019,.012);
        }
      }
      for(const sign of [-1,1]){
        for(let i=0;i<10;i++){
          const x=sign*(7.925+i*.706);
          if(idx===2&&sign<0)m.box('ash:dfd9c9',x,10.91,roof-.12,.057,6.805,.109);
          else m.box('ash:dfd9c9',x,12.667,roof-.12,.057,10.306,.109);
        }
      }
    },null,40);
  }
  function build(s){
    directory(s);
    const zone=(h,H,y,span)=>s.zone([-15.016,y,15.016,17.884],h,{height:H-h,
      opening:[0,-1,-y,h===b?.875:0],span:[-14.861,14.861,...span]});
    s.rooms={street:zone(b,f-.187,-.137,[b+.14,4.53]),
      publicHall:zone(f,u-.187,-1.08,[6.297,7.643]),
      greenHall:zone(u,top,-1.08,[7.881,9.334])};
    api.glazing(s,[[0,-.095,0,-1,29.547,4.57,31]]);
    s.second={b,f,u,doors:entry(s,s.rooms.street)};
    api.secondWindows(s,top);
    decks(s);
    enclosure(s,s.rooms.street,b,f-.187,0);
    enclosure(s,s.rooms.publicHall,f,u-.187,1);
    enclosure(s,s.rooms.greenHall,u,top,2);
    api.secondStairs(s,b,f,u);
    api.secondGarden(s,u,top);
    api.secondTables(s);
    api.secondMeals(s);
    api.secondStations(s);
    api.secondStudents(s);
    api.secondGuide(s);
    api.secondDetail(s);
    api.people.simulation(s);
  }
  const slots=[-1,1].flatMap(d=>Array.from({length:5},(_,i)=>{
    const x=d*(8.46+1.46*i);
    return [x-.377,-1.719,6.304,x+.377,.113,9.338];
  }));
  api.register({id:'dining2',title:'第二餐饮大楼',
    origin:[147.2395,-34.0745,-.3807113707546902],
    entry:['r16439961',-11.32,-9.18,0,.021],focus:[0,7.57],radius:25.79,height:13.83,
    transitions:[2.61,6.356],
    cover:[[-15.239,-1.616,15.239,7.651,10.61],[-15.197,7.621,-7.062,17.929,10.61],
      [7.032,7.621,15.197,17.929,10.61],[-5.799,-3.597,5.838,-1.606,11.625],
      ...[-4.312,4.312].map(x=>[x-.891,11.348,x+.891,12.312,u+.783])],
    cuts:[[-15.026,-.333,.319,15.026,.387,4.754],...slots,
      ...[-11.38,11.38].map(x=>[x-3.57,-1.422,6.131,x+3.57,-.626,9.681]),
      [-14.996,.303,.363,14.991,7.674,10.431],
      [-15.001,-.729,4.722,15.001,.319,10.453],
      [-14.996,7.578,.363,-7.045,17.876,10.431],
      [7.045,7.578,.363,14.996,17.876,10.431],
      [-7.106,7.615,7.743,7.106,14.796,13.791]],build});
})();
