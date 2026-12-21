// Shared fixtures for the walk-in canteens. The local route runs north
// from the entrance, across the seating area, towards the serving line.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,cos,sin}=Math,H=PI/2;
  const steel='metal:b1b9ba',ink='metal:30393b',trim='metal:808989';
  const wood='oak:c18d56',oak='oak:e2bc85',white='ebeae4',floor='marble:edeae1';
  function poles(m){
    m.post('metal:727b7d',0,0,.004,.166,.026,18,.156);
    m.post(steel,0,0,.031,.149,.021,18,.068);
    m.post('metal:bcc6c9',0,0,.04,.029,.824,10);
    m.post(ink,0,0,.764,.048,.122,12);
    m.post(steel,0,0,.882,.05,.019,13);
    m.contact(0,0,.008,.711,.711,.672);
  }
  function lanes(s,z,b){
    const group=[];
    // A break at the counter lets diners turn right with their trays.
    for(const x of [-.89,.89]){
      for(let y=13.78;y<20;y+=1.74){
        group.push([x,y,b]);
      }
      s.solid(x,16.398,.142,5.374,b,.916);
    }
    s.part(z,poles,group,46);
    s.part(z,m=>{
      for(const x of [-.89,.89]){
        for(let j=0;j<3;j++)m.box('fabric:b52f35',x,14.65+j*1.74,b+.783,.018,1.691,.065);
      }
      for(let i=0;i<5;i++){
        const y=13.728+i*1.38;
        m.sheet('mark',0,y,b+.011,1.089,.228);
        m.box('ce8245',0,y+.147,b+.009,1.235,.026,.002);
      }
      for(const x of [2.029,2.775,3.521]){
        for(const k of [-1,1])m.box('3d835f',x,20.465+.111*k,b+.01,.317,.053,.002,-k*.783);
      }
      for(const x of [-5.75,5.75])for(let i=0;i<2;i++)m.sheet('mark',x,18.578+1.426*i,b+.01,1.024,.216);
    });
  }
  function stalls(s,z,b){
    const height=s.cafe.height,B=b+height;
    const ledges=[],cards=[];
    const wall=s.cafe.venue.wall||'cfc7ad';
    s.block(-12.24,21.155,12.24,24.96,b,height);
    s.part(z,m=>{
      m.box('stone:'+wall,0,24.771,b,24.58,.281,height);
      m.box('metal:869492',0,24.218,b,24.181,.756,.937);
      m.box(steel,0,24.214,b+.91,24.157,.87,.083);
      m.box('metal:717775',0,24.209,b+2.328,24.313,.918,.393);
      for(let i=0;i<38;i++)m.box(ink,-11.776+i*.636,23.724,b+2.413,.483,.066,.132);
      for(const x of [-9.66,-3.855,3.855,9.66]){
        m.post('metal:9ca8a6',x,24.134,b+.98,.323,.478,22);
        m.post('metal:c9c7bf',x,24.134,b+1.449,.346,.073,22);
        m.post(ink,x,24.134,b+1.52,.053,.065,8);
      }
      m.box('metal:8b9391',0,21.642,b,24.28,.913,.919);
      m.box('stone:ebe8df',0,21.617,b+.916,24.337,1.223,.083);
      // The dark and russet tile stripe follows the real campus-card window.
      m.box('60716d',0,21.17,b+.031,24.107,.069,.851);
      m.box('metal:666462',0,21.114,b+.05,24.108,.096,.089);
      for(const x of [-11.665,-8.418,-2.914,2.914,8.418,11.665]){
        m.box('metal:bcc5c0',x,21.611,b+.918,.095,.614,1.987);
        m.box(white,x,21.609,b+1.047,.118,.49,1.446);
      }
      for(const [x,label,w] of [[-5.68,'leftStall',5.095],[0,'orderMenu',5.439],[5.68,'rightStall',5.095]]){
        m.box('e6e0da',x,21.461,b+2.27,w+.213,.786,1.68);
        m.box(ink,x,21.051,b+2.356,w+.105,.113,1.564);
        m.sign(label,x,20.988,b+2.411,w,1.459,0,true);
        m.box('lit:fff3c3',x,21.352,b+2.201,w-.111,.168,.077);
        m.face('glass:b9dbda',x,21.293,b+1.356,w-.111,.869);
        for(const h of [1.354,2.12])m.box(trim,x,21.287,b+h,w-.052,.039,.032);
        m.sign(x<0?'serveLeft':x>0?'serveRight':'payment',x-1.847,21.237,b+1.599,.813,.498);
        for(const j of [-1,1]){
          m.box('marble:cebfa7',x+j*(w*.5-.022),21.606,b+.89,.119,.73,1.397);
          m.box('99918b',x+j*(w*.5-.022),21.122,b+2.31,.105,.047,1.521);
        }
      }
      for(const x of [-10.11,10.11]){
        m.box('metal:7f8b84',x,21.931,b+.963,2.974,1.178,2.919);
        for(let i=0;i<45;i++)m.box('metal:b1b1a6',x,21.308,b+1.039+.06*i,2.962,.104,.034);
      }
      m.box(white,0,21.609,b+3.937,24.401,1.039,height-3.93);
      m.box(s.cafe.venue.color,0,21.079,b+3.96,24.353,.179,.164);
      m.box(wood,0,21.013,b+2.189,24.278,.104,.119);
      // Keep the queue display to one side of the serving hatch so the
      // attendant is visible from the counter and from the waiting line.
      const {displayX}=s.cafe.order;
      m.box(ink,displayX,21.115,b+1.557,1.615,.157,.638);
      m.sign('number',displayX,21.029,b+1.599,1.499,.556,0,true);
      for(const x of [-.616,.616])m.post(ink,displayX+x,21.118,b+2.156,.021,.169,8);
      m.contact(0,21.239,b+.011,31.913,1.84,.561);
      for(const x of [-8.41,-2.906,2.906,8.402]){
        m.box(white,x,21.18,b,.221,.551,4.006);
        m.box('marble:bbb39e',x,21.011,b,.262,.266,.36);
      }
      for(const x of [-9.479,9.479])m.box('metal:4c5957',x,22.33,b+.932,.664,.273,1.774);
    });
    // Instanced small tiles instead of a unique textured background plane.
    const tones=['74817d','667776','b8b6a0','998e78','b8593b','a4a695','6b7c71'];
    const squares=tones.map(()=>[]);
    for(let i=0;i<188;i++)for(let j=0;j<6;j++){
      const key=(i*1151+j*391+(i*j*61)%83)%29;
      squares[key<21?key%2:key===28?4:2+key%5].push([-11.968+i*.128,21.131,b+.148+j*.128]);
    }
    for(const [i,tone] of tones.entries())s.part(z,m=>m.face(tone,0,-.005,0,.122,.122),squares[i],19);
    for(let i=0;i<3;i++){
      const x=(i-1)*5.68;
      cards.push([x+.909,21.085,b+1.005]);
      ledges.push([x,20.946,b+.959]);
    }
    s.part(z,m=>{
      m.slab(steel,0,0,0,5.261,.329,.046,.067);
      for(const k of [-1,1])m.rod(steel,[k*2.221,-.137,.012],[k*2.221,.169,-.246],.021,8);
    },ledges,34);
    api.canteenKitchen.counter(s,z,b);
    s.part(z,m=>{
      m.slab(ink,0,0,0,.278,.243,.063,.02);
      m.post(ink,0,.071,.047,.021,.259,8);
      m.slab('303944',0,0,.183,.273,.116,.255,.041);
      m.box('lit:4a9997',0,-.068,.301,.232,.024,.105);
      m.box('767e80',0,-.068,.223,.203,.024,.051);
      m.box('lit:6ef0b5',0,-.084,.245,.026,.012,.022);
      m.box('267775',0,-.044,.061,.136,.117,.014);
    },cards,28);
    s.part(z,m=>m.sign('terminal',.909,21.003,b+1.307,.231,.103,0,true),null,9);
  }

  function tables(s,z,b){
    const tables=[],chairGroups=[[],[]];
    let index=0;
    const layouts=[[[8.119,12.102,16.03],[-9.431,-5.433,5.433,9.431],b]];
    if(s.cafe.upper)layouts.push([[16.576,21.206],[-7.82,-2.513,2.513,7.82],s.cafe.upper]);
    for(const [rows,columns,level]of layouts)for(const [i,y]of rows.entries())for(const [j,x]of columns.entries()){
      tables.push([x,y,level]);
      s.solid(x,y,1.897,1.093,level,.783);
      for(const k of [-1,1]){
        const group=[];
        for(const side of [-1,1]){
          const u=x+side*.488,Y=y+.871*k,angle=k>0?PI:0;
          const id=String(++index).padStart(2,'0');
          chairGroups[(j+i)%2].push([u,Y,level,-angle+.027*sin(index*7.05)]);
          s.solid(u,Y,.481,.489,level,.822);
          const seat=s.seat({id,x:u,y:Y,z:level,yaw:angle,zone:z,room:'dining',group,
            desk:[u,y+.197*k,level+.787],label:'坐下就餐',pitch:-.41,eye:1.214});
          group.push(seat);
        }
      }
    }
    api.diningTables(s,z,tables,chairGroups);
  }
  function trays(s,z,b){
    const bin=[9.365,2.903];
    const [x,y]=bin;
    s.solid(x,y,3.429,1.326,b,1.837);
    s.part(z,m=>{
      m.slab(steel,x,y,b+.063,3.361,1.063,.839,.086);
      m.slab('metal:d0cebe',x,y,b+.868,3.456,1.278,.079,.061);
      m.slab(ink,x+.836,y,b+.946,.726,.591,.012,.079);
      for(const a of [-1,1]){
        m.post(trim,x+1.444*a,y-.408,b,.029,1.951,8);
        m.post(trim,x+1.444*a,y+.391,b,.029,1.264,8);
        m.post(ink,x+1.441*a,y+.393,b,.065,.062,10);
        m.post(ink,x+1.441*a,y-.407,b,.065,.062,10);
      }
      m.box('285b45',x,y-.403,b+1.417,2.949,.066,.443);
      m.sign('traylabel',x,y-.361,b+1.442,1.502,.398,PI);
      m.box('253632',x,y+.537,b+.226,2.848,.054,.47);
      m.sign('traylabel',x,y+.572,b+.251,1.661,.425,PI);
      F.suspended(m,'returnTray',x,y,b+2.409,2.03,.61,PI,b+s.cafe.height);
      m.sign('returnTray',x,y-.041,b+2.426,2.03,.61);
      m.sign('returnTray',x,y-.441,b+1.434,1.428,.401);
      for(let i=0;i<9;i++)m.slab('metal:adbbb8',x-.776,y+.013*sin(i),b+.95+i*.027,.512,.361,.024,.038);
      m.contact(x,y,b+.014,4.568,2.331,.71);
    });
    const stacks=[[],[]];
    for(const [i,poses]of stacks.entries()){
      s.part(z,m=>m.slab(i?'b42924':'metal:9caba9',0,0,0,.51,.361,.022,.038),poses,19).moving=true;
    }
    s.cafe.returnTray=(red=false)=>{
      const returned=stacks[+red];
      if(returned.length>9)returned.length=0;
      returned.push([x-(red?.087:.773),y+.02*cos(returned.length),b+(red?.95:1.192)+.024*returned.length]);
      s.manager.audio?.tray?.(x,y);
    };
    s.cafe.bin=bin;
  }
  // Recessed ceiling lights and exposed high-level services are separate
  // pieces, so columns and ductwork can continue across a second room.
  function shell(s,z,b){
    const v=s.cafe.venue,H=s.cafe.height,T=b+H;
    const pillars=[];
    s.platform(-12.07,-.076,12.07,24.728,b);
    for(const k of [-1,1]){
      if(v.atrium&&k===-1){
        s.block(-12.17,-.137,-11.973,17.941,b,H);
        s.block(-12.17,20.243,-11.973,24.965,b,H);
      }else s.solid(k*12.063,12.414,.179,25.103,b,H);
      for(const y of [5.971,13.991,20.047])for(const d of [3.551,11.258]){
        const round=v.atrium&&y===5.971&&d===3.551;
        const jamb=v.atrium&&k<0&&d===11.258&&y===20.047;
        const X=jamb?-11.686:k*d,Y=jamb?20.574:y;
        if(!round)pillars.push([X,Y,b]);
        s.solid(X,Y,round?.663:.579,round?.663:.574,b,round?7.43:H);
      }
    }
    s.part(z,m=>{
      m.box(white,0,0,0,.561,.56,H);
      m.box('stone:d0c7ae',0,0,.02,.58,.58,1.066);
      m.box(trim,0,0,.024,.593,.592,.117);
      m.box('metal:ccc8b4',0,0,1.085,.591,.591,.034);
      m.box('d6cec1',0,0,H-.359,.788,.766,.354);
      m.contact(0,0,.014,2.316,2.287,.694);
    },pillars);
    s.part(z,m=>{
      m.box(floor,0,12.393,b-.156,24.74,25.266,.156);
      for(const u of [-11.241,-3.583,3.583,11.241]){
        for(const d of [-.591,.591])m.box('marble:8a735d',u+d,10.608,b, .138,21.331,.004);
        for(const y of [5.972,13.99,20.036])for(const k of [-1,1])
          m.box('marble:958069',u,y+k*.584,b+.004,1.287,.151,.004);
      }
      for(const x of [-12.067,12.067]){
        const gate=v.atrium&&x<0;
        for(const [lo,hi] of gate?[[-.122,17.941],[20.243,25]]:[[-.122,25]]){
          const y=(lo+hi)*.5,d=hi-lo;
          m.box(v.wall||'e9e5d9',x,y,b,.188,d,H);
          m.box('stone:c7bca2',x,y,b,.219,d,1.272);
          m.box('marble:675948',x,y,b,.241,d,.141);
          m.box(oak,x,y,b+1.265,.279,d,.092);
        }
        if(gate)m.box(v.wall,x,19.092,b+3.03,.188,2.302,H-3.03);
      }
      if(v.atrium)return;
      m.box('f2f2ee',0,12.271,T,24.448,25.734,.269);
      for(const x of [-11.254,-3.546,3.546,11.254]){
        m.box('e9e8e4',x,12.389,T-.388,.479,24.972,.414);
        m.rod(v.pipe||'97362c',[x+.48,.23,T-.231],[x+.48,21.023,T-.231],.061,10);
      }
      for(const y of [1.01,5.978,13.983,20.163]){
        m.box('e5e3df',0,y,T-.39,24.051,.438,.442);
        m.rod(v.pipe||'993933',[-12,y+.521,T-.264],[12,y+.521,T-.264],.061,10);
        for(const x of [-6,0,6]){
          m.box('c7c7bf',x,y-.259,T-.367,2.661,.132,.252);
          for(let h=0;h<4;h++)m.box('596361',x,y-.337,T-.158-h*.052,2.583,.021,.021);
        }
      }
      for(const x of [-9.474,-5.44,-1.62,1.62,5.44,9.474])for(let i=0;i<7;i++){
        const y=2.148+2.847*i;
        F.light(m,x,y,T-.095,1.103,.393);
      }
    });
    const pots=[];
    for(const [x,y] of [[-11.18,1.43],[11.18,1.435],[-11.327,17.087],[11.33,17.087],[3.589,5.028],[-3.577,5.037]]){
      pots.push([x,y,b,x,.736]);s.solid(x,y,.371,.371,b,1.119);
    }
    for(const far of [true,false])s.part(z,m=>F.pot(m,far),pots,31).detail={distance:5.716,far};
  }
  api.diningHall=function(s,z,b){
    shell(s,z,b);
    lanes(s,z,b);stalls(s,z,b);
    tables(s,z,b);trays(s,z,b);
    s.mirrorLevel=p=>p.z<b+.36?b:0;
  };
})();
