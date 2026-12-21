// East District lounge. Furniture colours and silhouettes follow the public
// student guide. Positions are adapted to the width of the playable gallery.
'use strict';
(() => {
  const api=window.SJTUInteriors, {fixtures:F,study}=api;
  const half=Math.PI/2, floor=.12;
  const steel='metal:b4bcc0',white='e5e3d8',cream='fabric:bab9b0',yellow='fabric:e8ad3f';
  function sofa(m,warm=true){
    const trim=warm?'fabric:b33b32':'fabric:264461', piping=warm?'fabric:842925':'fabric:1f354c';
    for(const d of [-1,1])for(const u of [-1,1]){
      m.rod(steel,[d*.322,u*.893,.007],[d*.276,u*.856,.195],.019,8,.026);
      m.contact(.322*d,.889*u,0,.184,.203,.61);
    }
    m.contact(0,0,0,1.66,3.33,.59);
    m.slab('metal:676762',0,0,.148,.771,1.827,.089,.061);
    m.slab('fabric:878786',0,0,.19,.851,2.017,.185,.089);
    m.slab(trim,-.359,0,.255,.208,2.092,.609,.079,0,.034);
    for(const d of [-1,1]){
      m.slab(piping,-.246,d*.436,.398,.158,.864,.199,.056);
      m.slab(trim,-.272,d*.439,.396,.228,.872,.432,.074,0,.057);
      m.slab(trim,.002,d*.979,.242,.876,.182,.474,.078,0,.046);
      m.slab(cream,.115,d*.439,.285,.682,.869,.165,.063,0,.042,5);
      m.slab('fabric:b1b1a5',.116,d*.439,.354,.688,.873,.014,.038);
      if(warm){
        m.slab(yellow,-.092,d*.679,.452,.147,.348,.315,.068,-d*.212,.055,5);
        m.oval('fabric:c58d31',-.019,d*.671,.605,.011,.013,.013);
      }
    }
  }
  function egg(m){
    for(const d of [-1,1])for(const k of [-1,1]){
      m.rod(white,[d*.274,k*.229,.012],[d*.146,k*.148,.349],.039,7,.056);
      m.contact(d*.274,k*.229,0,.211,.222,.68);
    }
    m.contact(0,0,0,1.49,1.49,.72);
    m.oval(white,0,0,.381,.454,.462,.139,0,19,9);
    m.oval(yellow,.067,0,.448,.378,.385,.086,0,19,9);
    const curve=(u,t,d)=>{
      const w=Math.sqrt(1-(t-.28)**2*1.6)*(.478-.084*t);
      return [-.269-.151*t+.312*u*u*(1-t*.773)+d,w*u,.374+.733*t-.084*u*u];
    };
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      const u=j*.2-1,v=i/6,U=u+.2,V=(i+1)/6;
      for(const [mat,d] of [[white,-.057],['fabric:e4ad44',.012]]){
        m.quad(mat,curve(u,v,d),curve(U,v,d),curve(U,V,d),curve(u,V,d));
      }
      if(!i||i===5){
        const h=i===5?V:v;
        m.quad(white,curve(u,h,-.057),curve(U,h,-.057),curve(U,h,.012),curve(u,h,.012));
      }
      if(!j||j===9){
        const k=j===9?U:u;
        m.quad(white,curve(k,v,-.057),curve(k,V,-.057),curve(k,V,.012),curve(k,v,.012));
      }
    }
  }
  function lowTable(m){
    for(const d of [-1,1])for(const u of [-1,1]){
      m.rod(steel,[d*.229,u*.562,.008],[d*.216,u*.529,.442],.014,8,.022);
      m.contact(d*.229,u*.562,0,.181,.209,.56);
    }
    m.contact(0,0,0,1.37,2.193,.54);
    m.slab('metal:b8bab4',0,0,.401,.548,1.183,.051,.048);
    m.slab('marble:e2e0d9',0,0,.445,.586,1.248,.049,.05);
  }
  function seats(s,zone){
    const sofas=[[8.692,-17.22,floor],[8.692,-21.36,floor]];
    s.part(zone,m=>sofa(m),[sofas[0]],42);
    s.part(zone,m=>sofa(m,false),[sofas[1]],42);
    s.part(zone,lowTable,sofas.map(([x,y])=>[x+1.219,y,floor]),37);
    const seats=[];
    for(const [i,[x,y,z]] of sofas.entries()){
      s.solid(x,y,.896,2.125,z,.877);s.solid(x+1.219,y,.607,1.266,z,.493);
      for(const d of [-1,1])seats.push([x+.083,y+.433*d,half]);
    }
    const eggs=[[14.535,-17.988,floor,Math.PI+.522],[14.511,-19.976,floor,Math.PI-.49]];
    s.part(zone,egg,eggs,37);
    for(const [x,y,z,a] of eggs){
      // The shell rises above the line of sight only behind the cushion.
      // A single tall box would occlude its own interaction and stand-up test.
      s.solid(x,y,.893,.918,z,.898);
      for(const u of [-.22,0,.22]){
        const d=-.394+.12*Math.abs(u);
        s.solid(x+d*Math.cos(a)-u*Math.sin(a),y+d*Math.sin(a)+u*Math.cos(a),.145,.221,z+.89,.222);
      }
      seats.push([x,y,half-a]);
    }
    for(const [i,[x,y,yaw]] of seats.entries()){
      s.seat({x,y,z:floor,yaw,room:'rest',id:'休读 '+(i+1),reach:2.153,
        label:'坐下休息',eye:1.157,pitch:-.084,
        message:'休读空间　坐下休息一会儿',
        rest(dt){
          const world=s.manager.state.world;
          if(world)world.stats.energy=Math.min(100,world.stats.energy+dt*1.05);
        }});
    }
    s.part(zone,m=>{
      m.post('e5e1d8',14.194,-18.936,floor,.196,.44,20,.073);
      m.post('marble:e4e3df',14.194,-18.936,floor+.436,.337,.046,26);
      m.contact(14.194,-18.936,floor,1.19,1.21,.71);
      m.slab('fabric:b7ad9f',8.721,-19.302,floor,.612,1.042,.558,.045);
      m.slab('oak:d9b68b',8.721,-19.302,floor+.546,.646,1.059,.057,.045);
      for(const [z,tone] of [[.608,'832a2c'],[.656,'327282'],[.704,'343849']]){
        m.slab(tone,8.811,-19.606,floor+z,.252,.338,.041,.014,z);
        m.box('paper:dfd7bf',8.82,-19.594,floor+z+.004,.249,.332,.029,z);
      }
    },null,46);
    s.solid(14.194,-18.936,.686,.686,floor,.49);
    s.solid(8.721,-19.302,.658,1.064,floor,.612);
    s.part(zone,study.notebook,[[9.918,-17.045,floor+.495,-half-.073],[9.911,-21.682,floor+.495,-1.386]],17);
    s.part(zone,study.mug,[[9.764,-17.535,floor+.495,.865],[14.214,-18.946,floor+.482,-.62]],18);
    s.part(zone,F.pot,[[8.533,-23.613,floor+.864,0,.419],[8.53,-24.388,floor+.864,2,.43],
      [8.729,-14.566,floor],[14.707,-21.26,floor,1],[8.736,-26.491,floor,3],[14.8,-26.722,floor,2]],43);
    for(const [x,y] of [[8.729,-14.566],[14.707,-21.26],[8.736,-26.491],[14.8,-26.722]]){
      s.solid(x,y,.489,.489,floor,1.533);
    }
  }
  function reading(s,zone){
    const tables=[[14.941,-22.838,floor],[14.941,-24.923,floor]];
    const chairs=[];
    for(const [x,y,z] of tables){
      s.solid(x,y,.529,2.078,z,.751);
      for(const k of [-1,0,1]){
        const u=x-.623,v=y+k*.677;
        s.seat({x:u,y:v,z:floor,yaw:half,room:'window',desk:[x,v,z+.751],id:'窗边 '+(chairs.length+1)});
        chairs.push([u,v,z,.054*k]);
        s.solid(u,v,.458,.48,z,.87);
      }
    }
    study.charging(s,zone,s.seats.filter(t=>t.room==='window'));
    study.rollingChairs(s,zone,chairs,34);
    s.part(zone,study.table,tables,34);
    s.part(zone,study.outlets,tables,8);
    const page=[14.936,-22.851,floor+.751,-half];
    s.part(zone,study.pads[1],[page],16);
    api.handwriting.attach(s.seats.find(t=>t.id==='窗边 2'),zone,page,1);
    s.part(zone,study.pads[2],[[14.92,-23.41,floor+.751,-half-.071]],16);
    s.part(zone,study.flask,[[15.066,-23.713,floor+.751]],19);
  }
  // Seat-relative coordinates use +Y forward, matching the visitor's pose.
  function laptop(m){
    const rim='metal:878f96',dark='metal:232b35',cover='metal:4b5966';
    const point=(x,y,z)=>[x,y-.431,.07-.21*y+z];
    function deck(material,x,y,w,d,z,h){
      const p=(i,j,k)=>point(x+i*w/2,y+j*d/2,z+k*h);
      const top=[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)];
      const bottom=[p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0)];
      m.quad(material,...top);
      m.quad(material,...bottom.slice().reverse());
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        m.quad(material,bottom[j],bottom[k],top[k],top[j]);
      }
    }
    deck(dark,0,.332,.314,.216,0,.006);
    deck(rim,0,.332,.322,.221,.005,.009);
    deck(cover,0,.271,.124,.069,.014,.0013);
    deck(dark,0,.371,.295,.113,.014,.001);
    for(let j=-2;j<=2;j++)for(let i=-7;i<=7;i++){
      if(j===-2&&i>-3&&i<3&&i)continue;
      deck('364150',.0193*i,.371+.0215*j,!i&&j===-2?.094:.0173,.018,.015,.0024);
    }
    // Soft occlusion from wrists lying just above the keyboard.
    for(const side of [-1,1]){
      const x=side*.074;
      const shadow=(u,v)=>point(x+u*.073,.338+v*.073,.018);
      m.quad([.339,0,0,15],shadow(-1,-1),shadow(1,-1),shadow(1,1),shadow(-1,1));
    }
  }
  function display(m){
    const rim='metal:878f96',dark='metal:232b35',cover='metal:4b5966';
    const edge=(u,h,d=0)=>[u,.562*h+d,h];
    const quad=(mat,w,start,end,d,uv,reverse=false)=>{
      const r=reverse?-w:w;
      m.quad(mat,edge(-r,start,d),edge(r,start,d),edge(r,end,d),edge(-r,end,d),uv);
    };
    quad(dark,.161,0,.192,0);
    quad(cover,.161,0,.192,.007,undefined,true);

    for(const x of [-.161,.161]){
      m.quad(rim,edge(x,0),edge(x,.192),edge(x,.192,.007),edge(x,0,.007));
      m.rod(dark,edge(x*.962,0),edge(x*.601,0),.006,10);
    }
    m.quad(rim,edge(-.161,.192),edge(.161,.192),edge(.161,.192,.007),edge(-.161,.192,.007));
    m.rod('lit:b7f6d1',edge(0,.188),edge(0,.188,-.0015),.0015,8);
    // Three narrow aluminium strokes on the back of the display.
    for(let i=-1;i<=1;i++)m.rod('metal:d4dadf',edge(i*.008,.087,.007),edge(i*.008,.119-.011*Math.abs(i),.007),.002,6);
  }
  function companion(s,zone,p){
    const seat=s.seats.find(t=>t.id==='休读 4');
    api.people.sit(s,p,seat,Infinity);
    api.companion(s,p,seat,portable(s,zone,seat));
  }
  function portable(s,zone,seat){
    const part=(fn,range)=>{
      const pose=[0,0,0,0,1,true];
      pose.tilt=new Float32Array([1,0,1,0]);
      const piece=s.part(zone,fn,[pose],range);
      piece.tiltable=piece.moving=true;
      return {pose,piece};
    };
    const deck=part(laptop,15),lid=part(display,15);
    const screens=['screen','lesson','buildingStudy'].map(image=>part(m=>{
      const edge=(x,z)=>[x,.562*z-.001,z];
      m.quad('lcd:ffffff',edge(-.154,.012),edge(.154,.012),edge(.154,.185),edge(-.154,.185),m.atlas.uv(image));
    },15));
    const shade=part(m=>m.contact(0,-.096,-.021,.44,.322,.69),7);
    const {sin,cos,atan,atan2,PI}=Math;
    const level=atan(.21),close=PI-level-atan2(1,.562);
    const ease=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)};
    const blend=(a,b,t)=>a+(b-a)*t;
    function sync(q){
      const p=q.person,a=p.avatar;
      const down=p.seat,home=down===seat||q.lap;
      const hasDesk=down&&!home,fold=q.fold,up=q.rise;
      const moving=q.phase==='rise'||q.phase==='lower';
      let x=p.x,y=p.y,heading=p.yaw;
      // Keep the shoe contact point and the actual chair centred during
      // the short weight transfer. Collision ownership changes only at
      // the end of standing up or the start of sitting down.
      if(moving){
        const t=ease((up-.159)/.841);
        x=blend(down.x,q.end.x,t);
        y=blend(down.y,q.end.y,t);
        const delta=q.end.yaw-down.yaw;
        heading+=atan2(sin(delta),cos(delta))*ease(up);
        const w=s.site.world(x,y,p.z);
        a.x=w.x;a.y=w.y;a.yaw=s.site.yaw(heading);
      }
      a.rise=moving?up:null;
      if(moving)a.activity='standPC';
      else if(!down)a.activity='carryPC';
      if(moving||!down){a.tilt=.082+.272*(1-up);a.glance*=.17}
      // Hinge coordinates are expressed in the same chair frame as
      // makeVisitor. The PC is level on the desk or supported in both hands.
      const [carryY,carryZ]=window.notebookGrip(up);
      const hinge=ease((fold-.239)/.385)*close;
      const lift=ease((fold-.798)/.202);
      const forward=blend(home?.431:.665,carryY+.102,lift);
      const height=blend(home?.620:.772,carryZ+.01,lift);
      const pitch=home?level*lift:level;
      const room=down?.zone||s.lightZones?.find(({bounds:[u,v,U,V],floor,height})=>
        x>=u&&x<=U&&y>=v&&y<=V&&p.z>=floor-.09&&p.z<floor+height)||zone;
      function align(item,angle){
        item.piece.zone=room;
        const b=item.pose;
        b[0]=x+sin(heading)*forward;b[1]=y+cos(heading)*forward;
        b[2]=(a.z??p.z)+height;b[3]=-heading;
        b.tilt[2]=cos(angle);b.tilt[3]=sin(angle);
      }
      align(deck,pitch);align(lid,pitch+hinge);
      const index=hasDesk?(down.room==='201'?1:2):0;
      for(let i=0;i<screens.length;i++)screens[i].pose[5]=i===index;
      const panel=screens[index];
      align(panel,pitch+hinge);
      panel.pose.written=1-ease((hinge-.65)/.67);
      shade.pose[5]=!!hasDesk&&lift<.04;
      if(shade.pose[5])align(shade,0);
      // Set the right hand aside before the panel folds. The left palm
      // follows its upper edge, then both arms support the closed computer.
      a.retrieve=null;
      if(down&&!moving&&fold>0){
        const theta=pitch+hinge;
        const u=forward+.099*cos(theta)-.184*sin(theta);
        const v=height+.099*sin(theta)+.184*cos(theta);
        const onRim=ease(fold/.24),grip=ease((fold-.64)/.158);
        const hand=side=>[side*.183,forward-.155,height-.022];
        const left=hand(-1);
        const edge=[-.093,u-.063,v+.048];
        const end=edge.map((start,i)=>blend(start,left[i],grip));
        end[2]+=.068*sin(PI*grip);
        // Clear the lip before turning the fingers under the chassis.
        end[0]-=.046*sin(PI*grip);
        const right=hand(1);
        right[0]+=.049*sin(PI*grip);
        right[2]+=.048*(1-grip);
        a.retrieve={target:end,weight:onRim,arc:.066,curl:grip,
          right:{target:right,weight:ease(fold/.227),arc:.063,curl:grip}};
      }
    }
    return {sync,deck:deck.pose,lid:lid.pose};
  }
  api.lounge={companion,portable,sofa,egg,lowTable,seats,reading,east(s,zone){
    seats(s,zone);reading(s,zone);
    s.part(zone,F.bin,[[14.978,-16.606,floor]],33);
    s.solid(14.978,-16.606,.424,.427,floor,.626);
  }};
})();
