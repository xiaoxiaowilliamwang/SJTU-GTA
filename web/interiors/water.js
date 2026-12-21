// Teaching-building dispensers. The press photo documents the cabinet,
// notice frame, three switches and pull-down sleeve. Positions and three
// drink settings are local game choices, not live campus equipment data.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art,fixtures:F}=api;
  const {sin,cos,PI,hypot,min,max}=Math,H=PI/2;
  const steel='metal:b9c3c7',dark='metal:343b45',edge='metal:e0e3de';
  const blue='metal:3857a0',side='metal:344282',paper='paper:f8f5e9';
  const taps=[{name:'常温',y:0,temp:23},{name:'温水',y:.264,temp:42},{name:'热水',y:-.264,temp:68}];
  const clamp=t=>min(1,max(t,0));
  const smooth=t=>{const q=clamp(t);return q*q*(3-2*q)};
  const tray=.906,mouth=1.165,rack=[-.105,-.592,1.242],nozzle=-.188;
  function signs(a){
    const {text,background}=art;
    a.add('cupNotice',312,236,(c,w,h)=>{
      background(c,w,h,'f5f3e9');
      c.fillStyle='#1785b8';c.fillRect(0,0,w,31);c.fillRect(0,228,w,10);
      text(c,'上海交通大学   ·   东中院',w/2,15,15,'ffffff',620,'center');
      text(c,'饮水思源',w/2,65,29,'264874',740,'center');
      text(c,'请按需取杯',w/2,103,21,'a5322b',710,'center');
      text(c,'使用完毕，请将纸杯投入回收桶',w/2,138,16,'434c5b',500,'center');
      for(let j=0;j<3;j++){
        const u=45+j*86,v=159;
        c.fillStyle='#d7dddf';c.fillRect(u,v,46,38);
        c.fillStyle='#c4d7e2';c.fillRect(u-7,v+37,60,9);
        c.fillStyle='#8dafa7';
        if(!j){
          c.fillRect(u+15,v-3,16,28);c.fillRect(u+18,v+25,10,7);
        }else if(j===1){
          c.fillRect(u+18,v+4,9,14);c.fillRect(u+9,v+3,16,6);
          c.fillRect(u+15,v+22,16,11);
        }else{
          c.fillRect(u+11,v+13,25,20);c.fillRect(u+7,v+7,33,4);
          c.fillRect(u+19,v+4,9,3);
        }
      }
    });
    a.add('waterGauge',176,64,(c,w,h)=>{
      background(c,w,h,'222935');
      for(const [i,t]of [taps[1],taps[0],taps[2]].entries()){
        text(c,t.temp+'°',w/6+i*w/3,20,21,i===1?'8cf1a8':'f9ae82',650,'center');
        text(c,t.name,w/6+i*w/3,47,15,'f3eedf',540,'center');
      }
    });
    a.add('cupPrint',80,80,(c,w,h)=>{
      background(c,w,h,'fbf6e9');
      c.strokeStyle='#a83333';c.lineWidth=3;
      for(const r of [35,30]){c.beginPath();c.arc(40,40,r,0,PI*2);c.stroke()}
      text(c,'交',40,39,37,'a83333',700,'center');
    });
  }
  function body(m){
    m.contact(0,0,0,1.579,2.176,.701);
    m.slab(dark,0,0,0,.62,1.062,.094,.033);
    m.slab(blue,0,0,.09,.608,1.09,.72,.034);
    for(const d of [-1,1]){
      m.box('metal:8a959d',-.306,d*.247,.132,.025,.483,.611);
      for(let k=0;k<6;k++)m.box('354047',-.318,d*.249,.188+k*.028,.009,.293,.009);
      m.slab(dark,-.335,d*.052,.534,.032,.025,.151,.009);
      m.slab(steel,-.347,d*.052,.534,.018,.017,.151,.007);
    }
    m.slab('metal:a9b6c3',0,0,.806,.656,1.087,.086,.029);
    m.slab(steel,.18,0,.876,.231,1.064,.384,.023);
    m.box('metal:818e93',.055,0,.89,.033,.936,.369);
    for(const d of [-1,1]){
      m.slab(blue,.081,d*.498,.86,.431,.089,.478,.028);
      m.slab(side,.178,d*.508,1.291,.219,.044,.81,.019);
    }
    m.slab('metal:9dabb0',-.141,0,.878,.343,.924,.023,.011);
    m.slab(steel,-.144,0,.901,.298,.916,.005,.013);
    for(let j=-10;j<=10;j++)m.box('2f3e49',-.147,j*.042,tray,.255,.012,.0015);
    m.slab('metal:a9b6c3',-.007,0,1.226,.553,1.036,.267,.068);
    m.slab(blue,.014,0,1.421,.525,1.051,.727,.052);
    // Extrude an arched brushed steel panel over the three tap stems.
    const arc=(i,base)=>[-.285,.444*i,base+.068*(1-i*i)];
    for(let i=-12;i<12;i++){
      const lo=i/12,hi=(i+1)/12;
      m.quad(steel,[-.285,.444*hi,1.411],[-.285,.444*lo,1.411],arc(lo,1.464),arc(hi,1.464));
    }
    m.box('metal:8d979e',-.285,0,1.25,.014,.894,.166);
    m.box('metal:c4ced2',-.293,0,1.361,.018,.888,.013);
    m.slab('metal:9fa7ab',-.023,0,1.214,.555,.924,.058,.019);
    for(const t of taps){
      const color=t.y===0?'068061':'b72a34';
      m.post(steel,nozzle,t.y,mouth+.022,.022,.067,11);
      m.post(dark,nozzle,t.y,mouth,.016,.025,12);
      m.rod(edge,[-.289,t.y,1.319],[-.306,t.y,1.319],.031,18);
      m.rod('rubber:222a30',[-.306,t.y,1.319],[-.311,t.y,1.319],.026,16);
      m.rod(color,[-.31,t.y,1.319],[-.32,t.y,1.319],.023,18);
      m.oval(color,-.319,t.y,1.319,.008,.023,.023,0,16,6);
      m.post('metal:66747c',-.303,t.y,1.246,.011,.019,10);
      m.box('d8dcdb',-.308,t.y,1.246,.008,.057,.018);
      m.box(color,-.313,t.y,1.25,.004,.038,.008);
    }
    m.box(edge,-.292,0,1.397,.021,.21,.096);
    m.box('141923',-.306,0,1.406,.016,.186,.075);
    m.sign('waterGauge',-.316,0,1.41,.176,.064,-H,true);
    m.slab(side,-.237,0,1.574,.104,.633,.514,.022);
    m.box('metal:253c71',-.293,0,1.596,.024,.579,.469);
    m.sign('cupNotice',-.307,0,1.62,.546,.412,-H);
    m.face('glass:cad7e1',-.31,0,1.617,.553,.419,-H);
    // The dark translucent sleeve on the side has a white lid and collar.
    const [x,y,z]=rack;
    m.box(edge,x,y+.044,z+.068,.069,.092,.273);
    m.post('514033',x,y,z+.079,.062,.248,21);
    for(let i=0;i<35;i++)m.post('725c45',x,y,z+.098+i*.0057,.0625,.0016,19);
    m.post('glass:775b40',x,y,z+.09,.063,.218,26);
    m.post('f5f5eb',x,y,z+.303,.069,.054,22);
    m.post('f7f6ed',x,y,z+.059,.068,.071,22);
    m.post('ddded7',x,y,z+.048,.046,.016,21);
    m.post(dark,x,y,z+.045,.042,.005,21);
    for(const d of [-1,1])for(let i=0;i<12;i++){
      m.box('293951',.124+i*.011,.527*d,1.994,.005,.004,.087);
    }
  }
  function cup(m){
    // The outside and inside have separate paper surfaces, not a capped
    // cone. A narrow rolled edge and the level below it remain visible.
    const n=28,R=.0353,r=.0248,h=.0733;
    const p=(i,z,rad)=>[cos(PI*2*i/n)*rad,sin(PI*2*i/n)*rad,z];
    const [u,v,U,V]=m.atlas.uv('cupPrint');
    for(let i=0;i<n;i++){
      const j=i+1;
      m.quad(paper,p(i,0,r),p(j,0,r),p(j,h,R),p(i,h,R));
      const face=m.faces[0],start=face.length;
      m.quad('paper:d9d3c5',p(j,.004,r-.0003),p(i,.004,r-.0003),p(i,h,R-.001),p(j,h,R-.001));
      // Paper deep inside receives much less overhead light than the rim.
      for(let off=start;off<face.length;off+=12){
        const value=.473+.491*face[off+2]/h;
        for(let k=6;k<=8;k++)face[off+k]*=value;
      }
      m.quad('fefdf2',p(i,h,R+.0012),p(j,h,R+.0012),p(j,h,R-.0012),p(i,h,R-.0012));
      m.quad('f6f2e9',p(i,h-.003,R+.0012),p(j,h-.003,R+.0012),p(j,h,R+.0012),p(i,h,R+.0012));
      if(i>=11&&i<17){
        const s=k=>u+(U-u)*(k-11)/6;
        m.quad('print:ffffff',p(i,.018,.02775),p(j,.018,.02775),p(j,.059,.0338),p(i,.059,.0338),[s(i),v,s(j),V]);
      }
    }
    m.post('paper:88867b',0,0,0,r,.004,28);
  }
  function stream(m){
    m.post('c5dce0',0,0,-1,.014,1,9,.017);
    m.post('water:b7d9eb',0,0,-1,.022,1,10,.026);
  }
  function waterline(m,foam){
    let finish='drink:80b9c6';
    if(foam){
      // A square atlas patch is carried by the horizontal liquid surface.
      const [u,v,U]=m.atlas.uv(foam);
      finish=[u,v,U-u,api.material('foam:ffffff')[3]];
    }
    // The shader resolves these strips against gravity and the current
    // angle of the cup. Static bounds include the entire inner volume.
    const at=(x,y)=>[.069*(x-.5),y*.035,x*.0733];
    for(let i=0;i<32;i++){
      const a=.5-.5*cos(i*PI/32),b=.5-.5*cos((i+1)*PI/32);
      m.quad(finish,at(a,-1),at(b,-1),at(b,1),at(a,1),[a,0,b,1]);
    }
  }
  function pointer(m){
    m.rod('lit:f9e698',[0,0,0],[-.008,0,0],.008,12);
  }
  // Align the cuff with the moving wrist and aim the tapered sleeve at
  // the player's elbow. The hand and the cup rotate around the same origin.
  function armature(s,zone,state){
    const pose=()=>[0,0,0,0,1,false];
    const grip=state.grip=pose(),sleeve=state.sleeve=pose(),upper=state.upper=pose();
    const {first,paperCup}=state;
    for(const [shape,poses,range] of [[cup,[first,paperCup],7.2],[api.cupHand,[grip],3],[api.mealHands.sleeve,[sleeve],3],[upperArm,[upper],3]]){
      for(const a of poses)a.tilt=new Float32Array([1,0,1,0]);
      const part=s.part(zone,shape,poses,range);
      part.tiltable=part.moving=true;
    }
    function rotate(part,pitch){
      part.tilt[0]=cos(pitch);part.tilt[1]=sin(pitch);
    }
    function hide(){
      grip[5]=sleeve[5]=upper[5]=false;
      if(s.cupInHand===state){s.cupInHand=null;s.closeHands=false}
    }
    function hand(p,a,pitch,release=0){
      if(s.manager.reducedMotion||(s.seated&&!state.atDesk)||Math.abs(p.z-state.z)>.35){hide();return}
      s.cupInHand=state;s.closeHands=true;
      const c=cos(a),f=sin(a);
      grip[5]=sleeve[5]=upper[5]=true;
      grip[0]=paperCup[0]-.37*release;grip[1]=paperCup[1]-.211*release;
      grip[2]=paperCup[2]-.204*release;
      grip[3]=paperCup[3]=a;
      rotate(grip,pitch);rotate(paperCup,pitch);
      const [u,v,w]=api.cupHand.wrist;
      const x=u*cos(pitch)-w*sin(pitch);
      sleeve[0]=grip[0]+x*c-v*f;sleeve[1]=grip[1]+x*f+v*c;
      sleeve[2]=grip[2]+u*sin(pitch)+w*cos(pitch);
      const u0=cos(p.yaw),v0=sin(p.yaw);
      const h=p.z+(state.atDesk?s.eyeOffset:0);
      const dx=p.x+.241*u0-sleeve[0],dy=p.y-.241*v0-sleeve[1],dz=h+1.028-sleeve[2];
      const reach=min(.472,hypot(dx,dy,dz)),k=reach/max(.001,hypot(dx,dy,dz));
      sleeve[3]=Math.atan2(dy,dx);
      rotate(sleeve,Math.atan2(dz,hypot(dx,dy)));
      upper[0]=sleeve[0]+k*dx;upper[1]=sleeve[1]+k*dy;upper[2]=sleeve[2]+k*dz;
      const ax=p.x+.204*u0-.178*v0-upper[0],ay=p.y-.204*v0-.178*u0-upper[1];
      upper[3]=Math.atan2(ay,ax);
      upper.lift=hypot(ax,ay,h+1.324-upper[2])/1.617;
      rotate(upper,Math.atan2(h+1.324-upper[2],hypot(ax,ay)));
    }
    return {hide,hand};
  }
  function upperArm(m){
    m.oval('fabric:274154',.031,0,0,.114,.096,.096,0,14,8);
    m.rod('sleeve:274154',[.017,0,0],[1.617,0,0],.089,16,.11);
    for(const a of [.084,.196,.252])m.rod('sleeve:314c60',[a,0,0],[a+.047,0,0],.092,14,.098);
  }
  function vapor(m){
    for(let k=0;k<2;k++)m.face([k,.91,.92,32],0,0,0,.129,.159,k*H+.312);
  }
  function contact(m){
    m.contact(0,0,0,.143,.147,.94);
    m.contact(0,0,0,.076,.086,.76);
  }
  function station(s,zone,x,y,z){
    s.part(zone,body,[[x,y,z]],34);
    s.solid(x,y,.712,1.097,z,2.147);
    s.solid(x+rack[0],y+rack[1],.15,.151,z+1.196,.405);
    const prop=(a,b,h,k=1,visible=true)=>[x+a,y+b,z+h,0,k,visible];
    const first=prop(...rack),paperCup=prop(...rack,1,false),jet=prop(nozzle,0,mouth,.24,false);
    const water=prop(nozzle,0,tray,1,false),indicator=prop(-.326,0,1.319);
    const mist=prop(nozzle,0,tray,1,false),shade=prop(nozzle,0,tray+.001,1,false);
    s.part(zone,vapor,[mist],5).moving=true;
    s.part(zone,contact,[shade],5).moving=true;
    s.part(zone,stream,[jet],6).moving=true;
    water.lift=.004;water.tilt=new Float32Array([1,0,1,0]);
    const liquid=s.part(zone,waterline,[water],5);
    liquid.tiltable=liquid.moving=true;
    s.part(zone,pointer,[indicator],13).moving=true;
    const state={x,y,z,phase:'empty',choice:0,drinks:0,t:0,fill:0,first,paperCup,jet,water,indicator};
    const arm=armature(s,zone,state);
    const step=()=>taps[state.choice],next=()=>taps[(state.choice+1)%taps.length];
    const choice={label:()=>'切换为'+next().name,run(){
      if(state.phase!=='empty')return;
      state.choice=(state.choice+1)%taps.length;
      indicator[1]=y+step().y;
      s.manager.audio?.switch();
    }};
    state.serve=s.action({hands:true,x:x-.398,y,z:z+1.19,r:1.58,
      enabled:()=>state.phase!=='wait'||state.t<12.416,
      get extra(){return state.phase==='empty'?choice:null},
      label:()=>{
        if(state.phase==='wait')return state.t>12.45?'正在喝水…':'饮水机补水中';
        if(state.phase==='cool')return '热水放凉中 · '+Math.ceil(state.t)+' 秒';
        if(state.phase==='full')return '喝水';
        if(state.phase==='pour')return '正在接水…';
        return '取杯接水 · '+step().name;
      },
      run(){
        if(state.phase==='empty'){
          state.phase='pour';state.t=0;state.fill=0;
          first[5]=false;paperCup[5]=true;
          setCup(...rack);paperCup[3]=0;
          paperCup.tilt.set([1,0,1,0]);
          indicator[5]=false;
          s.manager.audio?.page?.();
        }else if(state.phase==='full'){
          state.phase='wait';state.t=14;
          mist[5]=false;
          s.manager.audio?.drink?.();
          const world=s.manager.state.world;
          state.drinks++;
          if(world)world.stats.energy=min(100,world.stats.energy+8);
          s.manager.notify(world?'喝了一杯水，补充了能量':'喝完了，纸杯已回收');
        }else if(state.phase==='wait'){
          if(state.t<=12.45)s.manager.notify('还有 '+Math.ceil(state.t)+' 秒可以接水');
        }
        else if(state.phase==='cool')s.manager.notify('热水正在放凉');
        else s.manager.notify('接水中，请稍候');
      }});
    function setCup(a,b,h){
      paperCup[0]=x+a;paperCup[1]=y+b;paperCup[2]=z+h;
    }
    function surface(angle=0,pitch=0){
      // The free surface stays horizontal. The cup sheds water as soon
      // as its low edge reaches the tilted rim.
      const height=.004+state.fill*.0615;
      water[0]=paperCup[0];water[1]=paperCup[1];water[2]=paperCup[2];water[3]=angle;
      water.lift=height;
      water.tilt[0]=cos(pitch);water.tilt[1]=sin(pitch);
      water[5]=state.fill>.001&&paperCup[5];
    }
    function sip(p,t){
      if(t>=1.584||s.seated||s.manager.reducedMotion||Math.abs(p.z-z)>.25||s.manager.state.hp<=0){
        paperCup[5]=water[5]=shade[5]=false;
        arm.hide();return;
      }
      const start=smooth(t/.219),lift=smooth((t-.192)/.449),away=smooth((t-1.18)/.408);
      const drink=smooth((t-.648)/.519),tilt=.19*lift+1.214*drink-1.29*away;
      const a=H-p.yaw;
      const f=sin(p.yaw),c=cos(p.yaw);
      // Bring the near edge of the rim to the mouth and lower the empty
      // cup along the outside of the forearm.
      const forward=.052+.0733*sin(tilt)+.0353*cos(tilt)+.176*away;
      const side=.013+.313*away+.105*sin(PI*lift);
      const h=p.z+1.548-.0733*cos(tilt)+.0353*sin(tilt)-.736*away;
      const u=x+nozzle-.269*start,v=y+step().y,w=z+tray+.084*start;
      paperCup[0]=u+(p.x+f*forward+c*side-u)*lift;
      paperCup[1]=v+(p.y+c*forward-f*side-v)*lift;
      paperCup[2]=w+(h-w)*lift;
      shade[5]=start<.22;
      state.fill=drink>.984?0:1;
      surface(a*lift,tilt);
      arm.hand(p,a*lift,tilt);
    }
    function fill(dt,p){
      const t=state.t+=dt,v=step().y;
      const away=smooth((t-.105)/.163),over=smooth((t-.227)/.265),under=smooth((t-.469)/.132);
      const drop=smooth(t/.151);
      setCup(rack[0]+(-.407-rack[0])*away+.219*under,rack[1]+(v-rack[1])*over,
        rack[2]-.136*drop-(rack[2]-.136-tray-.023)*smooth((t-.162)/.301)-.023*under);
      if(t<.801)arm.hand(p,0,0,smooth((t-.581)/.219));
      else arm.hide();
      shade[1]=y+v;shade[5]=t>.538;
      first[2]=z+rack[2]+.05*(1-smooth((t-.144)/.23));
      first[5]=t>=.144;
      if(t>=.602&&t-dt<.602)s.manager.audio?.water();
      jet[1]=y+v;jet[5]=t>.602&&t<1.816;
      state.fill=clamp((t-.644)/1.218);
      surface();
      jet[4]=(z+mouth-water[2]-water.lift)*min(1,clamp((t-.602)/.042));
      if(t<1.862)return;
      state.phase=state.choice===2?'cool':'full';state.t=state.choice===2?4.5:0;
      s.manager.audio?.switch();
    }
    s.update((dt,p)=>{
      if(state.phase==='pour')fill(dt,p);
      else if(state.phase==='wait'){
        state.t-=dt;
        if(paperCup[5])sip(p,14-state.t);
        if(state.t<=0){state.phase='empty';state.fill=0;indicator[5]=true}
      }else if(state.phase==='cool'&&(state.t-=dt)<=0)state.phase='full';
      mist[5]=state.choice===2&&water[5]&&!s.manager.reducedMotion&&
        (state.phase==='cool'||state.phase==='pour');
      if(mist[5]){
        mist[0]=water[0];mist[1]=water[1];mist[2]=water[2]+water.lift;
        mist[4]=state.phase==='cool'?min(1,state.t*.62):smooth(state.fill*1.38);
      }
    });
    return state;
  }
  api.cupRig={armature,cup,vapor,contact,waterline};
  api.waterPoints=function(s,down,up){
    signs(s.atlas);
    const working=s.working;
    s.working=()=>!!s.cupInHand||working?.();
    s.water=station(s,down,14.746,-15.485,.12);
    s.upstairsWater=station(s,up,14.933,-47.527,4.1);
    s.part(up,F.bin,[[14.976,-48.566,4.1]],33);
    s.solid(14.976,-48.566,.424,.427,4.1,.626);
  };
})();
