// The counter, physical display stock, backpack and table share the two
// item ids. A forkful follows the wrist from a scored plate to the player.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,sin,cos,min,max,hypot,atan2}=Math;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const china='enamel:efe5d4',silver='metal:d2cec2',gold='metal:b28a55';
  function plate(m){
    m.contact(0,0,.001,.327,.285,.54);
    m.post(china,0,0,.002,.067,.007,30,.093);
    m.post(gold,0,0,.009,.093,.0018,30,.095);
    m.post(china,0,0,.0108,.095,.003,30,.096);
    for(let i=0;i<31;i++){
      const a=i*2.399,r=.047+.026*sin(i*13.7);
      m.oval(i%2?'ba9564':'785232',r*cos(a),r*sin(a),.014,.0018,.001,.0015,a,5,3);
    }
  }
  function roll(m,i){
    const u=(i%2?-.006:.006);
    m.rod('a0af55',[0,-.014,.035],[0,.014,.035],.035,24);
    for(const d of [-1,1]){
      m.rod('f5e7bf',[0,d*.0139,.035],[0,d*.0146,.035],.029,22);
      const p=j=>[.00124*j*cos(.599*j),.0151*d,.035+.00124*j*sin(.599*j)];
      for(let j=0;j<22;j++)m.rod('8a9c3a',p(j),p(j+1),.0018,6);
      for(const [x,h] of [[-.009,.037],[.004,.046],[u,.022]])
        m.oval('6d2c26',x,.0153*d,h,.0035,.0024,.0024,u,6,4);
    }
    for(let j=0;j<22;j++){
      const a=.14+j*.13;
      m.oval('ced384',.035*cos(a),.012*sin(8*a+i),.035+.035*sin(a),.0012,.002,.001,i,5,3);
    }
  }
  function forest(m,i){
    const mid=-PI/2+i*2*PI/3;
    const point=(j,r,z)=>[r*cos(mid+.207*j),r*sin(mid+.207*j),z];
    let z=0;
    for(const [mat,h] of [['4e271e',.015],['ecd7b6',.005],['853425',.003],['512d22',.015],
                           ['f4dab8',.006],['533222',.013],['f3dfc5',.007]]){
      const a=[0,0,z],b=[0,0,z+h],r=.049;
      m.quad(mat,a,point(-5,r,z),point(-5,r,z+h),b);
      m.quad(mat,b,point(5,r,z+h),point(5,r,z),a);
      for(let j=-5;j<5;j++){
        const l=point(j,r,z),p=point(j+1,r,z);
        const L=point(j,r,z+h),P=point(j+1,r,z+h);
        m.quad(mat,l,p,P,L);
        if(!z)m.tri(mat,a,p,l);
        if(z>.056)m.tri(mat,b,L,P);
      }
      z+=h;
    }
    const [x,y]=point(0,.027,z);
    for(let j=0;j<7;j++)m.oval(china,x+.009*sin(j*.9),y+.009*cos(j*.9),z+.003,.008,.009,.005,j,8,4);
    for(let j=-4;j<5;j++){
      const [u,v]=point(j,.043,z);
      m.box(j%3?'5a3326':'431f14',u,v,z,.008,.003,.003,j*2);
    }
    if(!i){
      m.oval('9f1921',x,y,z+.017,.011,.011,.011,0,13,7);
      m.rod('455b2a',[x,y,z+.026],[x+.011,y-.002,z+.046],.0013,6);
    }
  }
  function fork(m){
    for(let i=-1;i<=1;i++)m.rod(silver,[-.019,.007*i,0],[.019,.007*i,.001],.0015,7,.002);
    m.slab(silver,.018,0,0,.012,.019,.003,.003);
    m.rod(silver,[.02,0,.002],[.073,0,.002],.0038,10,.003);
    m.rod(gold,[.073,0,.002],[.085,0,.002],.0042,10);
    m.rod('oak:74412c',[.085,0,.002],[.221,0,.002],.005,10,.009);
    m.rod(gold,[.21,0,.002],[.214,0,.002],.0092,10);
  }
  function cabinet(s,z,bar){
    const {manager}=s,{world}=manager.state,items=WorldConfig.items;
    const sales=[],ids=bar.sweets;
    const name=id=>items[id].name;
    const other=()=>ids.find(k=>k!==bar.flavor);
    const current=()=>{
      if(!world)return bar.taste;
      const {bag}=world.progress.data;
      return bag[bar.recent]?bar.recent:ids.find(k=>bag[k]);
    };
    const pick=()=>{
      const k=bar.flavor;
      if(!world&&bar.taste)return '带着'+name(bar.taste)+'找个空座';
      if(!bar.rack[k].some(a=>a[5]))return name(k)+' · 等待补货';
      return (world?'购买':'试尝')+name(k)+(world?'  ¥'+items[k].price:'');
    };
    const swap={label:()=> '换成'+name(other()),run(){
      bar.flavor=other();
      for(const id of ids)s.atlas.repaint('label'+id);
      manager.audio?.switch?.();
    }};
    const register=bar.display=s.action({
      x:2.945,y:4.032,z:bar.top+.239,r:1.87,hands:true,facing:.22,priority:.67,
      enabled:p=>p.y<4.05&&s.time>=(bar.nextCake||0),extra:swap,label:pick,
      run(){
        if(s.time<(bar.nextCake||0))return;
        const k=bar.flavor,slot=bar.rack[k].find(a=>a[5]);
        if(!slot||!world&&bar.taste){manager.notify(pick());return}
        if(world&&!world.progress.buy('coffee',k))return;
        slot[5]=false;sales.push({slot,due:s.time+42});
        bar.nextCake=s.time+.754;
        if(!world)bar.taste=k;
        bar.recent=k;
        manager.audio?.tray?.();
        if(!world)manager.notify(name(k)+'已取好 · 坐下可以吃');
        world?.save();
      }
    });
    // The display is local to the shop. Replace servings from the back
    // when the player steps away. Purchased food lives in the normal save.
    s.update((_,p)=>{
      if(!sales.length||hypot(register.x-p.x,register.y-p.y)<2.752)return;
      while(sales.length&&sales[0].due<s.time)sales.shift().slot[5]=true;
    });
    return current;
  }
  api.coffeeDessert=(s,z)=>{
    const {manager,coffee:bar}=s,{world}=manager.state,food=WorldConfig.items;
    const current=cabinet(s,z,bar);
    const all=[];
    function prop(build){
      const p=[0,0,0,0,1,false];
      p.tilt=new Float32Array([1,0,1,0]);
      const part=s.part(z,build,[p],5);
      part.tiltable=part.moving=true;
      all.push(p);return p;
    }
    const dish=prop(plate),tool=prop(fork),hand=prop(api.mealHands.right),sleeve=prop(api.mealHands.sleeve);
    const pieces=Object.fromEntries(bar.sweets.map((id,k)=>
      [id,[0,1,2].map(i=>{
        const serving=prop(m=>(k?forest:roll)(m,i));
        serving[4]=k?.771:.806;
        return serving;
      })]));
    const state=bar.cake={current};
    const start=()=>{
      const id=current();
      if(!id||!s.seated||state.eating||bar.sipping||!manager.state.hp)return;
      if(world)world.consume(id);
      else bar.taste=null;
      state.eating={id,since:s.time};
      s.seated.extra=null;
      if(!manager.reducedMotion)manager.orient(s.site.yaw(s.seated.yaw),-.568);
      if(!world)manager.notify('课间休息 · '+food[id].name);
      world?.save();
    };
    state.eat={label:()=>current()?'吃'+food[current()].name:'',run:start};
    function clear(){
      for(const p of all)p[5]=false;
      if(state.near){state.near=false;s.closeHands=false}
    }
    state.stand=()=>{state.eating=null;clear()};
    // All table props use the same footprint in chair space, including
    // the two opposite orientations at a shared square table.
    state.update=()=>{
      const seat=s.seated;
      if(!seat)return;
      const elapsed=state.eating?s.time-state.eating.since:0;
      const round=1.228;
      if(elapsed>=3*round){
        state.stand();return;
      }
      const id=state.eating?.id||current();
      if(!id||bar.sipping){clear();return}
      const [u,v,w]=seat.desk,a=-seat.yaw,c=cos(a),f=sin(a);
      const reach=hypot(u-seat.x,v-seat.y);
      const pose=(p,x,y,h,yaw=0,tilt=0)=>{
        p[0]=u+x*c-y*f;p[1]=v+x*f+y*c;p[2]=w+h;p[3]=a+yaw;
        p.tilt[0]=cos(tilt);p.tilt[1]=sin(tilt);p[5]=true;
      };
      const j=Math.floor(elapsed/round),t=elapsed-j*round;
      const active=state.eating&&!manager.reducedMotion;
      const lift=active?smooth((t-.232)/.463)*(1-smooth((t-.807)/.413)):0;
      const x=-.013,d=.017;
      const offset=i=>id===bar.sweets[0]?(i-1)*.0249:0;
      const y=d+offset(j);
      const swing=sin(lift*PI),moving=!!state.eating;
      const raised=x*(1-lift)+.058*swing;
      const near=y-(reach+y-.045)*lift;
      const height=.014+.054*swing+.228*lift;
      clear();
      pose(dish,x,d,0);
      for(let n=j;n<3;n++){
        const piece=pieces[id][n];
        if(n>j||!moving)pose(piece,x,d+offset(n),.014);
        else if(t<.731)pose(piece,raised,near,height);
      }
      if(!active){
        pose(tool,.077,.081,.017,-1.404,.02);
        return;
      }
      state.near=s.closeHands=true;
      const taking=smooth(t/.202)*(1-smooth((t-.989)/.211));
      const yaw=-.713+.543*lift,pitch=.507-.422*lift;
      const X=raised+.068*(1-taking),Y=near-.032*(1-taking),Z=height+.009+.063*(1-taking);
      if((state.eating.sound??-1)<j&&t>.183){
        manager.audio?.fork?.();state.eating.sound=j;
      }
      // Support the morsel on a short curved tine. Evaluate the cuff with
      // the same yaw and pitch as the utensil for a continuous wrist.
      pose(tool,X,Y,Z,yaw,pitch);
      pose(hand,X,Y,Z,yaw,pitch);
      const [A,B,C]=api.mealHands.wrist,r=A*cos(pitch)-C*sin(pitch);
      const sx=X+r*cos(yaw)-B*sin(yaw),sy=Y+r*sin(yaw)+B*cos(yaw),sz=Z+A*sin(pitch)+C*cos(pitch);
      const dx=.31-sx,dy=-reach-.169-sy;
      pose(sleeve,sx,sy,sz,atan2(dy,dx),atan2(.093-sz,hypot(dx,dy)));
    };
    return state;
  };
})();
