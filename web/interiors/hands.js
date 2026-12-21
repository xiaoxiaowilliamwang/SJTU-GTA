// First-person grips are actual metre-scale meshes. The goods, fingers
// and sleeves share a pose in building space, including on a moving camera.
'use strict';
(() => {
  const api=window.SJTUInteriors,{cos,sin,hypot}=Math;
  const flesh='d99e78',warm='c78765',tip='edba9d';
  const cloth='fabric:274154',knit='fabric:223849';
  // A tapered, continuous skin across the joints. Keep a transported
  // cross-section so a curled finger does not flip at a vertical segment.
  function skin(m,points,r,palm=false,jointed=false){
    const unit=a=>{const length=hypot(...a)||1;return a.map(x=>x/length)};
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const sub=(a,b)=>a.map((x,i)=>x-b[i]);
    const add=(a,b,t=1)=>a.map((x,i)=>x+b[i]*t);
    const last=points.length-1;
    const dirs=points.slice(1).map((q,i)=>unit(sub(q,points[i])));
    const tip=points[last],axis=dirs.at(-1);
    const count=palm?18:12;
    const path=points.map((p,i)=>{
      const d=i===0?dirs[0]:i===last?axis:unit(add(dirs[i-1],dirs[i]));
      const radius=r*(i===last?.79:i===last-1?.91:1);
      return [p,d,...(palm?palm[i]:[radius,radius]),i===last?.08:0];
    });
    if(!palm){
      const w=.79*r;
      path.push([add(tip,axis,.62*w),axis,w*.78,w*.78,.78],
        [add(tip,axis,.91*w),axis,w*.41,w*.41,2.18],
        [add(tip,axis,w),axis,.00012,.00012,10]);
    }
    let u=Math.abs(dirs[0][0])>.88?[0,1,0]:[1,0,0],prev;
    for(const [i,[p,d,a,b,k]] of path.entries()){
      const v=unit(cross(d,u));u=cross(v,d);
      const ring=[];
      for(let j=0;j<count;j++){
        const t=j*2*Math.PI/count,ax=cos(t),ay=sin(t);
        const offset=add(u.map(x=>x*ax*a),v,ay*b);
        const n=unit(add(add(u.map(x=>x*ax),v,ay*a/b),d,k));
        const blush=palm?Math.max(0,.1-i*.019):i===last-2?.037:.012;
        const ao=1-blush-(jointed?.017:.113*Math.max(0,-n[2]));
        ring.push([...add(p,offset),...n,.858*ao,.624*ao,.472*ao,0,0,0]);
      }
      if(prev)for(let j=0;j<count;j++){
        const h=(j+1)%count;
        m.faces[0].push(...prev[j],...prev[h],...ring[h],...prev[j],...ring[h],...ring[j]);
      }
      prev=ring;
    }
  }
  function knuckle(m,points,r){skin(m,points,r)}
  function arm(m,x,y,h,side,grip,sleeveOnly=false){
    const p=(u,v,w)=>[x+side*u,y+v,h+w];
    // Taper from elbow to a rib-knit cuff. A narrow campus-coloured
    // stripe separates the two knits.
    const u=grip?.053:.042,z=grip?-.079:-.021;
    const section=t=>p(t*u,-t*.415,z*t);
    m.rod(cloth,section(1.16),section(.23),.076,16,.052);
    for(const [i,t] of [.264,.51,.79,.902].entries()){
      const r=.054+t*.023;
      m.rod(i%2?cloth:'fabric:304c60',section(t),section(t+.084),r-.004,13,r+.004);
    }
    m.rod(knit,section(.254),section(.115),.049,18,.044);
    for(const t of [.212,.192])m.rod('fabric:dfded1',section(t),section(t-.014),.049,17);
    if(sleeveOnly)return p;
    m.rod(warm,section(.16),section(.025),.034,16,.031);
    m.rod(flesh,section(.072),section(-.068),.032,16,.038);
    if(side===-1){
      m.rod('rubber:202428',section(.104),section(.062),.038,18);
      const [u,v,w]=section(.084);
      m.slab('metal:98999d',u,v,w+.031,.034,.038,.009,.008);
      m.slab('181d21',u,v,w+.039,.029,.034,.003,.007);
      m.box('91eab1',u-.005,v,w+.042,.005,.013,.001);
      m.box('91eab1',u+.004,v-.002,w+.042,.004,.009,.001);
    }
    return p;
  }
  function tray(m){
    for(const d of [-1,1]){
      const p=arm(m,d*.279,-.109,-.023,d,false);
      m.oval(flesh,...p(-.009,.041,.002),.036,.067,.028,.18*d,14,7);
      for(let j=0;j<4;j++){
        const v=.096-j*.021;
        knuckle(m,[p(-.007,v-.023,.003),p(-.036,v,-.002),p(-.072+j*.002,v+.006,.006),
          p(-.094+j*.004,v+.004,.011)],.012);
      }
      knuckle(m,[p(.003,.007,.008),p(-.006,.041,.046),p(-.029,.066,.058),p(-.047,.082,.056)],.017);
      m.oval(tip,...p(-.042,.077,.066),.008,.011,.004,-.68*d,10,4);
    }
  }
  function basket(m){
    const p=arm(m,0,-.091,.395,-1,true);
    m.oval(flesh,...p(.001,.066,-.013),.047,.061,.024,.065,16,8);
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.021;
      const v=.124-Math.abs(j-1)*.005;
      knuckle(m,[p(u,.074,-.011),p(u,v-.017,-.014),p(u,v+.009,-.033),
        p(u,v+.008,-.056),p(u,v-.012,-.064)],.012);
    }
    knuckle(m,[p(-.018,.024,-.024),p(-.038,.038,-.038),p(-.046,.064,-.059),p(-.043,.088,-.064)],.017);
  }
  api.practiceHand=function(m){
    // Origin at the ballpoint. Right-handed tripod grip with the pen
    // resting across the lateral side of the middle finger.
    arm(m,.077,-.103,.049,1,false,true);
    const metres=points=>points.map(p=>p.map(x=>x*.001));
    skin(m,metres([[84,-181,45],[82,-150,46],[79,-131,45],[77,-119,44],[74,-110,43],
      [69,-93,42],[66,-78,39],[64,-63,38],[62,-52,37],[60,-41,36],[58,-32,35]]),0,
      metres([[35,30],[32,28],[30,26],[31,25],[33,23],[37,23],[38,24],
        [38,23],[34,21],[28,15],[12,6]]));
    const digit=(points,r)=>knuckle(m,metres(points),r*.001);
    digit([[89,-69,35],[90,-49,23],[84,-35,12],[70,-38,8],[62,-51,12]],8.9);
    digit([[81,-58,39],[78,-31,26],[66,-21,13],[51,-24,9],[46,-38,12]],9.9);
    digit([[68,-52,45],[62,-24,36],[48,-12,21],[33,-14,13],[24,-26,13]],10.5);
    digit([[49,-52,50],[46,-28,52],[41,-18,48],[28,-10,35],[21,-9,23]],10.7);
    m.oval(tip,.017,-.003,.029,.006,.004,.007,.41,13,6);
    digit([[51,-88,33],[36,-71,34],[19,-52,34],[7,-39,31],[-4,-23,22]],13.6);
    m.oval(tip,-.0087,-.031,.031,.0074,.0097,.0036,-.29,13,6);
    const p=t=>[.39*t,-.524*t,.757*t];
    const form=(a,b,r,mat,R=r)=>m.rod(mat,p(a),p(b),r,14,R);
    form(0,.005,.00045,'metal:6d7783',.0015);
    form(.005,.016,.0015,'metal:b7c3cc',.0054);
    form(.016,.049,.00565,'rubber:163253');
    for(let i=0;i<5;i++)form(.018+i*.004,.019+i*.004,.00583,'rubber:203959');
    form(.049,.052,.0059,'metal:d2d6d2');
    form(.052,.128,.0053,'16456c',.005);
    form(.128,.133,.0051,'metal:b8c2cc');
    form(.133,.14,.0036,'rubber:1c2f44');
    const clip=(t,r)=>[.39*t-.89*r,-.524*t,.757*t+.46*r];
    m.rod('metal:ccd2d2',clip(.13,.004),clip(.126,.008),.002,9);
    m.rod('metal:b9c4ca',clip(.126,.008),clip(.093,.008),.00188,9);
  };
  // Utensils and hands are drawn separately while the fingers close on a
  // stationary tray. The wrist anchors are shared with the moving sleeves.
  // Round the skin over each joint while retaining the fingertip contact.
  function curl(m,f,r,jointed=false){
    const path=[f[0]];
    for(let i=1;i<f.length-1;i++){
      const toward=(n,t)=>f[i].map((x,k)=>x+t*(f[i+n][k]-x));
      path.push(toward(-1,.249),toward(1,.249));
    }
    path.push(f.at(-1));
    skin(m,path,r,false,jointed);
  }
  const grip=window.chopstickGrip([0,0,0],1,0,0,.013);
  const bowlWrist=[-.104,-.122,.059];
  api.mealHands={
    wrist:grip.wrist,bowlWrist,
    sleeve(m){
      const line=(color,a,b,r,R)=>m.rod(color,[a,0,0],[b,0,0],r,18,R);
      line(warm,-.02,.076,.03,.033);
      line(knit,.034,.103,.042,.051);
      for(const x of [.056,.066])line('fabric:ede7d8',x,x+.005,.046,.047);
      line(cloth,.095,.564,.052,.087);
      for(const x of [.12,.242,.368]){
        const r=.054+(x-.12)*.077;
        line('fabric:304c60',x,x+.035,r,r+.006);
        line(cloth,x+.035,x+.074,r+.006,r+.005);
      }
    },
    sticks(m,colour='322324'){
      for(const [a,b]of grip.rods){
        m.rod(colour,a,b,.00283,12,.00448);
        const p=t=>a.map((v,i)=>v+t*(b[i]-v));
        m.rod('metal:b59978',p(.931),p(.947),.00459,12);
      }
    },
    right(m){
      const {wrist:w,palm:p,fingers,radii}=grip;
      const at=t=>w.map((v,i)=>v+(p[i]-v)*t);
      skin(m,[-.23,0,.34,.69,.88,1,1.16,1.31].map(at),0,[
        [.029,.029],[.032,.030],[.033,.035],[.033,.039],[.032,.041],
        [.03,.038],[.027,.034],[.013,.026]
      ]);
      for(const [i,f]of fingers.entries())curl(m,f,radii[i]);
      m.oval(tip,.141,-.019,.017,.008,.005,.003,-.421,12,5);
    },
    left(m){
      skin(m,[[-.114,-.136,.06],bowlWrist,[-.089,-.096,.054],[-.076,-.073,.053],
        [-.068,-.051,.052],[-.063,-.035,.052],[-.06,-.022,.052]],0,
        [[.029,.027],[.03,.029],[.032,.032],[.032,.035],[.027,.035],[.019,.032],[.009,.026]]);
      for(let i=0;i<4;i++){
        const z=.074-.0125*i,r=[.067,.065,.059,.049][i];
        const around=t=>[-r*cos(t),r*sin(t),z-.001*t];
        curl(m,[[-.065,-.051,z-.004],around(-.379),around(-.049),around(.312),
          around(.662-i*.041),around(1.041-i*.076)],.0094-i*.00049);
      }
      curl(m,[[-.069,-.089,.064],[-.047,-.074,.081],[-.014,-.068,.077],[.018,-.061,.07],
        [.034,-.053,.064]],.0136);
      m.oval(tip,.034,-.061,.071,.008,.005,.005,.5,10,5);
    }
  };
  // The right hand approaches a 190 ml cup from its right. +X points to
  // the wall, +Y to the student's left. The wrist receives a separate sleeve.
  api.cupHand=function(m){
    const mm=points=>points.map(p=>p.map(x=>x*.001));
    skin(m,mm([[-104,-69,23],[-83,-65,27],[-66,-61,31],[-49,-55,34],
      [-32,-49,36],[-15,-47.1,38],[0,-44.5,39],[10,-43.4,39]]),0,
      mm([[29,28],[31,29],[28,33],[23,36],[17,37],[15,38],[13,34],[9,28]]));
    // Curl the four fingers from the outer side to the far wall of the cup.
    for(let j=0;j<4;j++){
      const z=.064-.016*j,r=.0456-j*.00216;
      const arc=t=>[r*cos(t),r*sin(t),z-.0025*t];
      curl(m,[[-.021,-.048,z-.002],arc(-1.455),arc(-1.08),arc(-.625),
        arc(-.173),arc(.278-.038*j),arc(.505-.088*j)],.00938-j*.00047);
    }
    // The broad face of the thumb bears against the near side.
    curl(m,mm([[-64,-53,42],[-51,-33,56],[-48.6,-12,60],[-45.5,11,59],
        [-35,31,56],[-23,37,54]]),.0126);
    m.oval(tip,-.035,.032,.061,.0085,.0061,.0036,.784,12,5);
  };
  api.cupHand.wrist=[-.085,-.065,.027];
  api.bookHands=function(m){
    // Folio is 589 mm across. Four fingers spread beneath each cover,
    // the thumb rests on the margin rather than the lines of type.
    for(const d of [-1,1]){
      const p=arm(m,d*.317,-.206,-.029,d,true,true);
      skin(m,[p(.009,-.076,-.015),p(.005,-.044,-.008),p(0,-.021,-.004),
        p(.002,.004,.004),p(.006,.031,.011),p(.003,.058,.012),p(-.008,.079,.009),
        p(-.015,.091,.009),p(-.022,.097,.011)],0,
        [[.036,.034],[.034,.031],[.032,.026],[.033,.026],[.033,.03],[.03,.031],
          [.024,.023],[.019,.012],[.009,.004]]);
      if(d<0){
        m.rod('rubber:23272c',p(.005,-.044,-.008),p(.003,-.026,-.005),.035,23);
        m.slab('metal:959693',...p(.004,-.035,.026),.035,.037,.007,.009);
        m.slab('192129',...p(.004,-.035,.033),.03,.032,.003,.008);
        m.box('99dfbb',...p(.004,-.035,.036),.003,.011,.001);
      }
      for(let j=0;j<4;j++){
        const v=.116-j*.023;
        knuckle(m,[p(.001,.064,.013),p(-.016,v-.014,.004),
          p(-.052,v,.015),p(-.094+j*.009,v+.009,.019)],.0107);
      }
    }
  };
  api.bookThumb=function(m,d,k){
    // Sweep the thumb towards the long edge of the book. Rotate about
    // its knuckle so the last joint stays curled as it yields the paper.
    const a=-1.154*k,c=cos(a),s=sin(a);
    const p=(x,y,z)=>{
      const v=y-.046;
      return [d*(.317+x*c-v*s),-.16+x*s+v*c,-.029+z+k*.011];
    };
    curl(m,[[d*.326,-.192,-.005],[d*.322,-.179,.014],[d*.316,-.16,.031],
      p(-.008,.055,.082),p(-.022,.067,.094),p(-.037,.075,.091),p(-.051,.079,.089)],.015,true);
    m.oval(tip,...p(-.046,.076,.101),.012,.007,.004,(-.447+a)*d,10,6);
  };
  // The thumb runs along the far edge of the upturned right palm.
  api.shoppingHand=function(m){
    api.palm.mount(m);
    arm(m,.085,-.096,-.073,1,true,true);
  };
  api.receiptHand=function(m){
    // Index and middle fingers brace the back of the paper. Leave the
    // printed total and the store name exposed above the thumb.
    const p=arm(m,-.093,-.026,-.022,-1,true);
    m.oval(flesh,...p(-.003,.039,.009),.034,.044,.047,-.17,14,8);
    for(let j=0;j<4;j++){
      const h=.065-.018*j,u=.069-.007*j;
      knuckle(m,[p(-.007,.054,h-.029),p(-.023,.068,h-.004),
        p(-u+.011,.058,h+.009),p(-u,.048,h+.011)],.011);
    }
    knuckle(m,[p(-.005,.007,.005),p(-.019,.002,.032),
      p(-.035,.006,.047),p(-.052,.015,.053)],.015);
    m.oval(tip,...p(-.049,.003,.054),.009,.002,.006,-.21,10,5);
  };
  api.carrier=function(s,zone,type){
    const cart=type==='basket',poses=[];
    const part=s.part(zone,cart?basket:tray,poses,3);
    part.moving=true;
    let step=0,speed=0,last,reach=1;
    // Bring elbows in by shelving and doors. Keep soup level, allow a
    // lighter one-handed basket more side sway.
    return function carry(dt,p,visible,light=zone){
      part.zone=light;
      poses.length=0;
      if(!visible){last=null;speed=0;return}
      const a=p.yaw,c=cos(a),f=sin(a);
      const travel=last?Math.min(hypot(p.x-last.x,p.y-last.y),dt*4):0;
      last=p;
      speed+=(Math.min(1,travel/(1.72*dt||1))-speed)*(1-Math.exp(-9*dt));
      step+=travel*4.78;
      const weight=s.manager.reducedMotion?0:speed;
      let desired=1;
      const height=p.z+(cart?.887:1.137);
      const clear=(x,y)=>s.walkable(p.x+c*x+f*y,p.y-f*x+c*y,height,cart?.161:.184);
      for(const t of [1,.74,.46,.23]){
        desired=t;
        const v=(cart?.432:.501)*t;
        if(cart?clear(-.289*t,v)&&clear(-.096*t,v):clear(-.122,v)&&clear(.122,v))break;
      }
      reach=desired<reach?desired:reach+(desired-reach)*(1-Math.exp(-9*dt));
      const x=(cart?-.202*reach:0)+sin(step)*weight*(cart?.023:.006);
      const y=(cart?.432:.501)*reach;
      const z=height+cos(step*2)*weight*(cart?.014:.0066);
      const grip=[p.x+c*x+f*y,p.y-f*x+c*y,z,-a];
      poses.push(grip);
      return grip;
    };
  };
})();
