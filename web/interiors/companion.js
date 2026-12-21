// An optional study partner. The selected pair belongs to the map and
// never locks chairs. Only physically sitting down takes a vacancy.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {hypot,PI,min,max}=Math;
  const clamp=t=>max(0,min(1,t));
  const smooth=t=>{const u=clamp(t);return u*u*(3-2*u)};
  const row=t=>Number(t.id.slice(-2))%9;
  const accessible=t=>[3,4,6,7].includes(row(t))&&!t.script&&!t.drink;
  const aisle=t=>row(t)<=4?-40.93:-44.03;
  const free=(s,t,p)=>!t.owner&&!t.rolling&&!s.people.some(a=>a!==p&&a.aim===t);
  // Prefer a clear desk at the aisle end, leaving the middle seat to
  // the player. Any adjacent seats still work for a simple directions query.
  function pairs(s,room){
    const result=[];
    for(const a of s.classSeats(room)){
      const b=a.group[a.group.indexOf(a)-1];
      if(!b||!free(s,a)||!free(s,b))continue;
      const pair=accessible(a)?[b,a]:[a,b];
      result.push(pair);
    }
    return result.sort((a,b)=>accessible(b[1])-accessible(a[1])||a[0].id.localeCompare(b[0].id));
  }
  api.companion=function(s,p,home,machine){
    const {route,sit,clear}=api.people;
    const q=s.neighbor={person:p,room:'201',home,phase:'rest',machine,elapsed:0,trips:0};
    const say=(text,group='classroom')=>api.people.reply(s,p,'同学　'+text,group);
    const point=(x,y)=>hypot(x-p.x,y-p.y);
    function stage(key){
      q.phase=key;q.elapsed=0;
      // Reserve the short sweep between the chair and aisle while moving.
      p.transfer=key==='rise'||key==='lower'?q.end:null;
    }
    const opened=()=>q.phase==='rest'||q.phase==='study';
    const seatPair=()=>q.offer&&s.guidePin===q.pin&&q.pin?.beside&&
      q.offer.every(t=>free(s,t))&&accessible(q.offer[1]);
    const choice=()=>{
      if(q.phase!=='rest')return;
      p.asked=s.time;
      const possible=pairs(s,q.room);
      const last=possible.findIndex(([t])=>t.id===s.guidePin?.seat);
      const pair=possible[last+1]||possible[0];
      if(!pair){say('1-'+q.room+' 暂时没有连座了，看看隔壁吧。');return}
      q.offer=pair;
      const [mine,other]=pair;
      q.pin=s.guidePin={f:2,seat:mine.id,beside:other.id};
      say('1-'+q.room+' 的 '+pair.map(t=>t.id.slice(-2)).sort().join('、')+' 座挨着，我标在地图上了。');
    };
    q.ask=choice;
    function invite(){
      if(!seatPair()){choice();return}
      [q.mine,q.target]=q.offer;
      p.aim=q.target;
      q.pin.partner=p.avatar.id;
      q.met=false;p.greeted=-10;
      q.trips++;
      q.outbound=true;
      p.asked=-10;
      stage('pack');
      say('一起去吧，我坐 '+q.target.id.slice(-2)+' 座。');
    }
    const change={label:()=>'改问 1-'+(q.room==='201'?'202':'201'),run(){
      q.room=q.room==='201'?'202':'201';q.offer=null;
      s.manager.audio?.switch();
    }};
    const label=()=>seatPair()?'结伴自习 · 1-'+q.room:'询问连座 · 1-'+q.room;
    s.action({hands:true,x:home.x,y:home.y,z:home.z+1.162,r:2.51,aimed:true,
      facing:.747,enabled:()=>q.phase==='rest',label,run:invite,extra:change});
    const neighbor=s.seats.find(t=>t.id==='休读 3');
    // Don't show an empty second action while the student is upstairs.
    const seated={label,run:invite};
    Object.defineProperty(neighbor,'extra',{get:()=>q.phase==='rest'?seated:null});

    // The low table is too close to stand straight ahead. Roll off the
    // open end of the sofa. The upper aisle runs between the three blocks.
    const corner=[9.465,-20.342],lane=[10.75,-20.323];
    function standAt(t){
      if(t===home)return corner;
      return [t.x,aisle(t)];
    }
    function doorPath(back){
      const second=q.room==='202',z=second?3:1;
      const door=s.doors[z],x=door.x,side=second?-6.595:5.506;
      const track=back?12.448:11.17;
      const path=[lane,[track,-22.61],[track,-27.72],[track,-38.811],[track,-48.614],
        [x,-48.614],[x,-45.84,door],[side,-45.777],[side,aisle(q.target)]];
      if(!back)return path;
      path[5][2]=door;path[6].length=2;
      return path.reverse();
    }
    function roomToTurn(t,x,y){
      if(!s.walkable(x,y,t.z,.233)||!clear(s,p,x,y,t.z,.573))return false;
      // The player often stands in the middle of this same aisle. Check
      // the swept torso before choosing the next clear landing to the side.
      for(let k=1;k<10;k++){
        if(!clear(s,p,t.x+(x-t.x)*k/10,t.y+(y-t.y)*k/10,t.z,.49))return false;
      }
      return true;
    }
    function depart(){
      const t=p.seat,[u,y]=standAt(t);
      const shifts=t===home?[0,.271,.496]:[0,.671,.855,-.671,-.855];
      const dx=shifts.find(d=>roomToTurn(t,u+d,y));
      if(dx==null){
        if(q.elapsed>2.52&&!q.waited){q.waited=true;s.manager.notify('留一点空间让同学起身');}
        return;
      }
      q.waited=false;q.end={x:u+dx,y,z:t.z,yaw:t===home?1.48:PI/2};
      stage('rise');
    }
    function leave(){
      s.occupy(p.seat,null);
      p.seat=null;p.lap=p.portable=false;
      Object.assign(p,q.end);
      p.asked=-10;p.travel=0;
      if(q.outbound){
        stage('upstairs');
        route(p,[...doorPath(false),standAt(q.target)],atDesk);
      }else goBack();
    }
    function lower(t){
      const {x,y,z,yaw}=p;
      if(!sit(s,p,t,Infinity))return false;
      p.aim=null;p.lap=t===home;p.portable=!p.lap;
      q.end={x,y,z,yaw};
      stage('lower');
      return true;
    }
    function atDesk(){
      if(!lower(q.target)){
        say('有人先到了，我先回楼下。');
        goBack();
      }
    }
    function goBack(){
      q.outbound=false;p.aim=null;
      stage('return');
      route(p,[...doorPath(true),corner],()=>stage('atSofa'));
    }
    function beginStudy(){
      stage(p.seat===home?'rest':'study');
      if(p.seat===home){q.offer=null;q.pin=null;q.mine=q.target=null;return}
      if(!s.seated&&point(s.viewer.x,s.viewer.y)<6&&s.viewer.z>3)
        say('我到啦，旁边是 '+q.mine.id.slice(-2)+' 座。');
    }
    function study(){
      if(s.seated===q.mine){
        if(!q.met&&s.sitTime>.75){
          q.met=true;p.greeted=s.time;
          say('正好坐一起。先看一会儿书吧。','partner');
        }
        return;
      }
      if(q.met||q.elapsed>88){
        q.outbound=false;stage('pack');
      }
    }
    p.think=dt=>{
      q.elapsed+=dt;
      const reduced=s.manager.reducedMotion;
      const fold=reduced?.084:1.44,stand=reduced?.084:.86;
      if(q.phase==='pack'&&q.elapsed>=fold)depart();
      else if(q.phase==='rise'&&q.elapsed>=stand)leave();
      else if(q.phase==='lower'&&q.elapsed>=stand)stage('unpack');
      else if(q.phase==='unpack'&&q.elapsed>=fold)beginStudy();
      else if(q.phase==='study')study();
      else if(q.phase==='upstairs'&&p.index===p.path.length-1&&p.z>3){
        const t=q.target,[x,y]=standAt(t);
        // The player's map and our final leg often end at the same table.
        // Approach from the door side before entering the blocked space.
        if(point(x,y)<1.92&&!roomToTurn(t,x,y)){
          const edge=y+.222*Math.sign(t.y-y);
          const dx=[.684,.863,1.081,1.222].find(d=>roomToTurn(t,x+d,edge));
          if(dx!=null)p.path[p.index]=[x+dx,edge];
          else if(point(x,y)<.921&&roomToTurn(t,p.x,p.y))atDesk();
        }
      }
      else if(q.phase==='atSofa'&&!home.owner)lower(home);
      if(q.phase==='pack'||q.phase==='unpack'){
        const t=clamp(q.elapsed/fold);
        q.fold=q.phase==='pack'?t:1-t;
      }else q.fold=opened()?0:1;
      if(q.phase==='rise'||q.phase==='lower'){
        const t=smooth(q.elapsed/stand);
        q.rise=q.phase==='rise'?t:1-t;
      }else q.rise=p.seat?0:1;
    };
    q.fold=q.rise=0;
    p.animate=()=>machine.sync(q);
    machine.sync(q);
  };
})();
