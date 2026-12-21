// Local civilian routines in the active building. Waypoints refer to real
// walkable corridors, not a second instance of the outdoor NPC population.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {sin,cos,hypot,atan2,PI}=Math;
  const palette=['#a44a3e','#405a77','#409181','#e6c696','#aca8ba','#e0cdbd','#634456','#4c565a'];
  // Keep the outfit while standing up, walking, retrieving a bag and sitting again.
  const clothes=['varsity','hood','pullover','hood','pullover','varsity','hood','pullover'];
  const hair=['ponytail','headset','glasses','cap','bob','bun','cap','glasses','bun','bob','ponytail','headset','glasses','bob','cap'];
  const ease=t=>t*t*(3-2*t);
  // Match the diffuse part of recessedLight in materials.js at head
  // height. Blend the directions as a person moves past a corner.
  function windowLight(s,p,a,bays,x,y,h){
    let sky=0,ux=0,uy=0;
    const {min,max,round,abs,sign}=Math;
    for(let k=0;k<bays.length;k+=12){
      const side=bays[k+3]<0,n=side?-bays[k+3]-1:bays[k+3];
      const cx=side?-y:x,cy=side?x:y,d=sign(bays[k+2]);
      const depth=bays[k+1]-d*(p.x*cx+p.y*cy);
      if(depth<-.035)continue;
      const span=bays[k+6]-bays[k+5];
      if(span<=0)continue;
      const step=abs(bays[k+2]),u=p.y*cx-p.x*cy-bays[k];
      const offset=max(0,abs(u-step*max(0,min(n,round(u/step))))-bays[k+4]);
      const lift=max(0,h-bays[k+6],bays[k+5]-h);
      const flux=.634*ease(min(1,span/.73))/(1+.108*depth*depth+.317*offset*offset+.185*lift*lift);
      sky+=flux;ux+=flux*cx*d;uy+=flux*cy*d;
    }
    const length=max(.065,hypot(ux,uy));
    a.sky=min(1,sky);
    a.windowX=(ux*s.site.c-uy*s.site.s)/length;
    a.windowY=(uy*s.site.c+ux*s.site.s)/length;
    a.dimmer=.367*a.sky;
  }
  function person(s,spec={}){
    const n=s.people.length,avatar={
      id:150+n,building:s.site.id,variant:spec.variant??n%5,kind:'student',mode:'walk',play:false,
      jacket:spec.staff||spec.cashier?'uniform':clothes[n%clothes.length],
      hair:spec.variant==null?hair[n%hair.length]:hair[spec.variant],
      hp:100,safe:true,color:spec.color||palette[n%palette.length],stride:0,
      step:n*1.78,flinch:0,swing:0,fall:0,hidden:false
    };
    const actor={x:0,y:0,z:0,yaw:0,phase:'idle',timer:0,travel:0,stuck:0,
      pace:1.23+.067*(n%5),avatar,...spec};
    s.people.push(actor);
    s.avatars??=[];
    s.avatars.push(avatar);
    return actor;
  }
  function activity(p){
    const a=p.avatar;
    a.studying=!!p.seat;
    a.activity=p.classTrip&&!p.seat?'classWalk':p.barista?'barista':p.cashier?'checkout':p.staff?'serve':p.paid?'bag':p.cart?'basket':p.job?'tray':p.meal?(p.seat?'eat':'tray'):
      p.seat&&p.cafeSip?'cafeSip':p.seat&&p.lap?'lounge':p.seat&&p.portable?'course':p.seat&&p.laptop?'typing':p.seat?.panel==='libSeats'?'read':null;
    return a;
  }
  // Each reader stops writing before looking up. A change at the
  // lectern redirects attention, with a different latency per student.
  function breakWeight(t,duration){
    return t<=0||t>=duration?0:ease(Math.min(1,t/.44,(duration-t)/.58));
  }
  // Match the hand-off from the rice bowl to the lips. A customer about
  // to stand finishes the last bite first, even at low simulation rates.
  function eating(p,dt){
    const a=p.avatar;
    const b=a.bite??={clock:0,tip:[]};
    const permanent=!Number.isFinite(p.timer);
    const period=permanent?3.687+.271*(a.id%7):p.duration/Math.round(p.duration/4.36);
    if(!b.period||b.seat!==p.seat){
      b.period=period;b.seat=p.seat;
      b.clock=permanent?(a.id*1.675)%period:0;
    }
    b.clock=permanent?b.clock+dt:p.duration-Math.max(0,p.timer);
    const t=b.phase=!permanent&&p.timer<=0?1:(b.clock/period)%1;
    const last=!permanent&&p.timer<period*.5;
    const weight=(start,end)=>ease(Math.max(0,Math.min(1,(t-start)/(end-start))));
    b.step=-.29-.71*weight(0,.131)+2*weight(.167,.432)-(last?.88:1.29)*weight(.588,.916);
    b.food=!last&&t>=.158&&t<.439;
    b.eaten=permanent?0:last?1:Math.min(.92,(1-p.timer/p.duration)*1.04);
    window.visitorBiteTip(b.tip,b.step);
    a.stride=1;a.step=Math.asin(b.step);
  }
  // Use the line the player actually sees. Punctuation closes the jaw,
  // and syllable timing stays tied to scene time even on slow displays.
  function reply(s,p,line,group,apology=false){
    const letters=Array.from(line.replace(/^同学　/,'').replace(/[“”\s-]/g,''));
    const beats=letters.map((c,i)=>{
      if(/[、。！？,，.]/.test(c))return 0;
      const round='我不问好放读图处过收座楼'.includes(c);
      const open='啊吧啦大看在上挨开下两到'.includes(c);
      return (round?-.67:open?.94:.54+.176*sin(i*1.69));
    });
    p.speech={at:s.time,beats,rate:Math.max(4.86,beats.length/(apology?1.884:3.372)),apology};
    s.manager.notify(line,group);
  }
  function expression(s,p){
    const a=p.avatar,r=p.speech;
    a.sayOpen=a.sayRound=a.smile=a.brows=0;
    if(!r)return;
    const elapsed=s.time-r.at,phase=elapsed*r.rate,i=Math.floor(phase);
    const f=phase-i,beat=r.beats[i]||0;
    if(i>r.beats.length+2){p.speech=null;return}
    const fade=breakWeight(elapsed,(r.beats.length+2)/r.rate);
    const subtle=s.manager.reducedMotion;
    const shape=sin(PI*f)**2;
    const carry=!!beat&&!!r.beats[i+(f>.5?1:-1)];
    const opening=carry?.18+.82*shape:shape;
    a.sayOpen=subtle?0:Math.abs(beat)*opening*fade;
    a.sayRound=beat<0?a.sayOpen:0;
    a.smile=(r.apology?-.42:.87)*fade;
    a.brows=fade*(r.apology?.46:subtle?.19:.19+.81*Math.exp(-((elapsed-.54)**2)/.123));
  }
  function refresh(s,p,dt){
    const a=p.avatar;
    // Seated height affects the body, never the collision floor.
    const loc=s.site.world(p.x,p.y,p.z+(p.seat?.lift||0));
    a.x=loc.x;a.y=loc.y;
    a.z=(Math.abs(loc.z-a.z)<.41)?a.z+(loc.z-a.z)*Math.min(1,dt*18):loc.z;
    a.yaw=s.site.yaw(p.yaw);
    activity(p);expression(s,p);
    const t=s.time,k=a.id,phase=t*(.876+.029*(k%7))+k*2.391;
    const reader=p.seat&&!p.meal;
    const cue=reader&&(p.seat.room==='201'?s.lessonCue:p.seat.room==='202'?s.projection?.cue:
      p.seat.room==='2-201'?s.seminar?.cue:null);
    const since=cue?t-cue.at-.105-.104*(k*5%9):0;
    const watch=cue?breakWeight(since,2.31+.204*(k%6)):0;
    const cycle=reader?(t+4.379*k)%(10.51+1.931*(k*5%7)):0;
    const rest=reader?breakWeight(cycle,1.91+.259*(k%5)):0;
    const greeting=p.portable&&s.seated&&s.seated===s.neighbor?.mine?t-p.greeted:-1;
    const inChat=p.seat&&(p.lap||p.seat.room==='wall'||p.seat.room==='coffee'||p.seat.room==='lotus')?breakWeight(t-p.asked,3.79)||0:
      greeting>0?breakWeight(greeting,2.684):0;
    const pause=Math.max(rest,watch,inChat);
    if(!p.seat||!p.meal)a.bite=null;
    if(p.barista){
      a.step=Math.asin(p.reach);a.stride=1;
    }else if(p.cashier){
      a.step=Math.asin(Math.max(0,Math.min(1,p.reach)));a.stride=1;
    }else if(p.chef){
      a.step=Math.asin(p.reach);a.stride=1;
    }else if(p.staff){
      a.step+=dt*(1.26+.03*(a.id%5));a.stride=.56+.42*sin(s.time*.87+a.id);
    }else if(p.seat&&p.cafeSip){
      const n=p.cafeSip;
      if(!p.drinkAt)p.drinkAt=t+n.delay;
      let u=t-p.drinkAt;
      if(u>=2.956){p.drinkAt=t+n.pause;u=-1}
      if(inChat&&u<0)p.drinkAt=Math.max(p.drinkAt,t+.868);
      const stage=x=>ease(Math.max(0,Math.min(1,x)));
      const rise=stage(u/.971)*(1-stage((u-1.647)/1.196));
      a.step=Math.asin(s.manager.reducedMotion?-1:2*rise-1);
      a.stride=1;
    }else if(p.seat&&p.meal){
      eating(p,dt);
    }else if(p.seat&&(p.laptop||p.lap||p.portable)){
      a.step+=dt*(9.36+.41*a.variant)*(1-pause);
      a.stride=(1-pause)*(.08+.908*ease(Math.min(1,Math.max(0,.65+.93*sin(s.time*.964+a.id)))));
    }else if(p.seat){
      a.step+=dt*(4.1+a.variant*.353)*(1-pause);
      a.stride=(1-pause)*(.49+.41*sin(s.time*.67+a.id));
    }else{
      a.step+=p.travel*4.75;
      a.stride=Math.min(1,dt?p.travel/dt*.59:0);
    }
    api.handwriting.write(p,dt,pause);
    // Eyes follow the worktop. Readers break focus periodically to look
    // up at the classroom boards. People at a counter follow a customer.
    const close=hypot(p.x-s.viewer.x,p.y-s.viewer.y)<2.46&&Math.abs(p.z-s.viewer.z)<.56;
    const delta=atan2(s.viewer.x-p.x,s.viewer.y-p.y)-p.yaw;
    const gaze=atan2(sin(delta),cos(delta));
    const look=close&&Math.abs(gaze)<1.25&&!p.seat&&a.stride<.28;
    const readAngle=a.pen?a.pen.angle*.664+.009*(k%4):.513;
    const down=p.seat?(p.meal?.276-.153*sin(a.step):p.lap?.678:p.portable?.524:p.laptop?.456:readAngle):p.cashier?.121+.392*p.reach:p.staff?.226:.059;
    let tilt=look?.016:down+.029*sin(phase*1.4);
    let yaw=look?gaze*.77:p.seat?.046*sin(a.step)+.053*sin(phase):.19*sin(phase*.819);
    if(p.barista){
      const busy=(s.coffee||s.lotus?.order)?.phase==='brew';
      yaw=busy?.233-.38*p.reach:Math.min(.62,Math.max(-.62,gaze*.745));
      tilt=busy?.469:.085+.032*sin(phase);
    }
    if(p.cafeSip&&p.seat){
      const f=Math.max(0,sin(a.step));
      tilt=.332-.382*f;
      yaw=.189*(1-f)+.039*sin(phase);
    }
    if(a.bite){
      const k=ease(Math.max(0,a.bite.step));
      tilt+=(.118-tilt)*k;
      yaw+=(.028-yaw)*k;
    }
    if(reader){
      if(a.pen)yaw=.62*a.pen.yaw+.022*sin(phase);
      const board=!!p.seat.classroom;
      const front=p.seat.front;
      const toward=board?Math.max(-.47,Math.min(.47,atan2(p.y-(front?.[1]??-42.48),
        (front?.[0]??7.66)-p.x))):.193*sin(k);
      yaw+=(toward-yaw)*rest;
      tilt+=((p.laptop?.215:board?-.057:.123)-tilt)*rest;
      if(watch){
        const y=cue.y+(p.y>cue.y?1:-1)*(cue.offset||0);
        const turn=atan2(cue.x-p.x,y-p.y)-p.yaw;
        yaw+=(Math.max(-.62,Math.min(.62,turn))-yaw)*watch;
        tilt+=(atan2(p.z+1.216-cue.z,hypot(cue.x-p.x,y-p.y))-tilt)*watch;
      }
    }
    if(inChat){
      const limit=p.portable?1.145:.94;
      const toward=Math.max(-limit,Math.min(limit,gaze));
      yaw+=(toward-yaw)*inChat;
      const height=s.seated?s.seated.eye??1.21:1.639;
      const lift=atan2(p.z+(p.seat?.lift||0)+1.216-s.viewer.z-height,hypot(p.x-s.viewer.x,p.y-s.viewer.y));
      const nod=greeting>.558&&greeting<1.362?.159*sin((greeting-.558)*PI/.804)**2:0;
      tilt+=(Math.max(-.39,Math.min(.33,lift))+nod-tilt)*inChat;
    }
    if(a.retrieve&&!a.retrieve.right){
      const {target:[x,y,z],weight}=a.retrieve;
      yaw+=(Math.max(-1.05,atan2(x,y-.18))-yaw)*weight;
      tilt+=(atan2(1.238-z,hypot(x,y-.18))-tilt)*weight;
    }
    const blend=a.attention?1-Math.exp(-dt*6):1;
    a.attention=true;
    a.tilt=(a.tilt||0)*(1-blend)+tilt*blend;
    a.glance=(a.glance||0)*(1-blend)+yaw*blend;
    if(p.cafeSip&&p.seat&&sin(a.step)>.63){
      const lock=ease((sin(a.step)-.63)/.37);
      a.tilt+=(-.05-a.tilt)*lock;
      a.glance+=(.014-a.glance)*lock;
    }
    if(a.bite?.step>.81){
      const lock=ease((a.bite.step-.81)/.19);
      a.tilt+=(.118-a.tilt)*lock;
      a.glance+=(.028-a.glance)*lock;
    }
    // Eyes acquire a point of interest before the neck completes a turn.
    // Express the residual in local radians. Convergence is reserved for
    // hands, pages and laptops, not the lectern or a passing student.
    const near=(p.seat?1:0)*(1-pause);
    const readYaw=a.pen?a.pen.yaw-yaw:p.laptop||p.lap||p.portable?.049*sin(phase*1.96):
      p.meal?-.086:.174*((t*.758+.341*k)%1-.5);
    const readPitch=a.pen?a.pen.angle-tilt:p.meal?.112:p.laptop||p.portable?.118:.183;
    const catching=inChat||look;
    const fixX=yaw-a.glance+near*readYaw+(catching?Math.max(-.21,Math.min(.21,gaze-yaw))*(inChat||1):0);
    const fixY=tilt-a.tilt+near*readPitch;
    const snap=a.eyeX==null?1:1-Math.exp(-dt*28);
    a.eyeX=(a.eyeX||0)*(1-snap)+snap*Math.max(-.41,Math.min(.41,fixX));
    a.eyeY=(a.eyeY||0)*(1-snap)+snap*Math.max(-.239,Math.min(.314,fixY));
    a.focusNear=near;
    const eye=(t+2.459*k)%(3.079+(k%5)*.27);
    // The closing sweep is faster than the recovery.
    a.blink=1-ease(Math.min(1,Math.abs(eye-.112)/(eye<.112?.082:.137)));
    const area=s.lightZones.find(({bounds:[x,y,X,Y],floor,height})=>
      p.x>=x&&p.x<=X&&p.y>=y&&p.y<=Y&&p.z>=floor-.09&&p.z<floor+height);
    a.indoor=!!area;a.lamp=area?.light??0;
    a.underpass=p.classTrip&&s.underpass?.contains(p);
    if(area){
      const [x,y,k,w]=area.opening,[left,right,low,high]=area.span;
      const t=p.y*x-p.x*y,d=k-p.x*x-p.y*y;
      a.dimmer=area.ceiling ? .51*(1-area.curtain)/(1+.162*d*d) : 0;
      const off=Math.max(0,left-t,t-right),h=p.z+(p.seat?1.2:1.53);
      const dh=Math.max(0,low-h,h-high);
      a.sky=w<.5?.12:(1-.86*area.curtain)/(1+.075*d*d+.27*off*off+.11*dh*dh);
      a.windowX=x*s.site.c-y*s.site.s;a.windowY=y*s.site.c+x*s.site.s;
      if(w===0&&area.bays)windowLight(s,p,a,area.bays,x,y,h);
      if(area.tableLight)a.lamp+=.443*area.tableLight(p.x,p.y);
    }
    p.travel=0;
  }
  function place(p,t){
    p.x=t.x;p.y=t.y;p.z=t.z;p.yaw=t.yaw??p.yaw;
  }
  function sit(s,p,seat,duration){
    if(!seat||!s.occupy(seat,p))return false;
    p.phase='studying';p.timer=p.duration=duration;p.seat=seat;
    place(p,seat);
    return true;
  }
  function distanceTo(p,x,y){
    const dx=x-p.x,dy=y-p.y;
    if(!p.transfer)return hypot(dx,dy);
    const u=p.transfer.x-p.x,v=p.transfer.y-p.y;
    const t=Math.max(0,Math.min(1,(dx*u+dy*v)/(u*u+v*v||1)));
    return hypot(dx-u*t,dy-v*t);
  }
  function clear(s,actor,x,y,z,r){
    const tooClose=p=>Math.abs(p.z-z)<1.36&&distanceTo(p,x,y)<r;
    return !tooClose(s.viewer)&&!s.people.some(p=>p!==actor&&tooClose(p));
  }
  function rise(s,p,x,y){
    if(!clear(s,p,x,y,p.z,.568)||!s.walkable(x,y,p.z,.232))return false;
    s.occupy(p.seat,null);p.seat=null;
    p.x=x;p.y=y;return true;
  }
  // Classroom aisles are about one chair-width from the pupils. Reserve
  // the short lateral movement while they push off or lower themselves.
  function crossing(s,p,x,y,X,Y,z){
    for(let j=0;j<=6;j++){
      const t=j/6;
      if(!clear(s,p,x+t*(X-x),y+t*(Y-y),z,.512))return false;
    }
    return true;
  }
  function takeDesk(s,p,seat,seconds){
    const {x,y,z,yaw}=p;
    if(!crossing(s,p,x,y,seat.x,seat.y,z)||!sit(s,p,seat,seconds))return false;
    p.phase='lowering';
    p.transfer={x,y,z,yaw};
    p.deskMove={t:0};
    return true;
  }
  function leaveDesk(s,p,aisle,done){
    const {x,y,z}=p;
    const dest=typeof aisle==='number'?{x,y:aisle,yaw:x>15?PI/2:-PI/2}:aisle;
    if(!s.walkable(dest.x,dest.y,z,.235)||!crossing(s,p,x,y,dest.x,dest.y,z))return false;
    p.phase='rising';
    p.transfer={...dest,z};
    p.deskMove={t:0,done};
    return true;
  }
  function moveDesk(s,p,dt){
    const m=p.deskMove;
    m.t+=dt;
    if(!s.manager.reducedMotion&&m.t<1.088)return;
    const endpoint=p.transfer;
    slideChair(p,0);
    p.deskMove=p.transfer=null;
    p.avatar.rise=null;
    if(!m.done){p.phase='studying';return}
    s.occupy(p.seat,null);
    p.seat=null;
    place(p,endpoint);
    m.done();
  }
  function slideChair(p,back){
    const t=p.seat,c=t.chair;
    if(!c)return;
    // Match both chair LODs, contact patch and collision to the movement.
    const x=t.x-back*(c.axis?sin(t.yaw):1);
    if(c.axis){
      const y=t.y-back*cos(t.yaw);
      c.pose[1]=y;c.body.y=y-c.halfDepth;c.body.Y=y+c.halfDepth;
    }
    c.pose[0]=x;
    c.body.x=x-c.radius;c.body.X=x+c.radius;
  }
  function deskPose(s,p){
    const a=p.avatar,f=ease(Math.min(1,p.deskMove.t/1.088));
    const progress=p.phase==='rising'?f:1-f,d=p.transfer;
    const t=ease(Math.max(0,(progress-.169)/.831));
    slideChair(p,.191*sin(PI*progress));
    const yaw=d.yaw-p.yaw;
    const world=s.site.world(p.x+t*(d.x-p.x),p.y+t*(d.y-p.y),p.z);
    a.x=world.x;a.y=world.y;
    if(p.seat.lift)a.z=p.z+p.seat.lift*(1-t);
    a.yaw=s.site.yaw(p.yaw+atan2(sin(yaw),cos(yaw))*ease(Math.max(0,(progress-.38)/.62)));
    a.tilt=.079+.395*(1-progress);a.glance=0;
    a.activity='standDesk';a.rise=ease(Math.min(1,progress*1.44));
  }
  function route(p,path,done){
    p.phase='walking';p.path=path;p.index=0;p.reached=done;p.stuck=0;
  }
  function wait(p,seconds,done){
    p.phase='waiting';p.timer=seconds;p.reached=done;
  }
  function advance(s,p,dt){
    const node=p.path[p.index];
    if(!node){p.phase='idle';p.reached?.();return}
    const door=node[2];
    if(!s.walkTarget&&hypot(node[0]-p.x,node[1]-p.y)<(node.reach??.04)){p.index++;p.stuck=0;return}
    if(door&&hypot(door.x-p.x,door.y-p.y)<2.217){
      if(!door.target){s.setDoor(door,true,p);door.hold=3.16}
      if(door.hold)door.hold=Math.max(door.hold,2.9);
      if(door.t<.922)return;
    }
    const target=s.walkTarget?s.walkTarget(p,node):node;
    if(!target){p.stuck=0;return}
    const dx=target[0]-p.x,dy=target[1]-p.y,d=hypot(dx,dy);
    if(d<.04){
      if(target[2])p.index++;
      p.leg=null;p.stuck=0;
      return;
    }
    const turn=atan2(dx,dy)-p.yaw;
    p.yaw+=atan2(sin(turn),cos(turn))*Math.min(1,dt*9);
    const length=Math.min(d,dt*p.pace);
    // Stay on the floor, allow oncoming traffic through and yield to a
    // stationary player instead of pushing them through the wall.
    for(const a of [0,.58,-.58,1.201,-1.201,1.735,-1.735]){
      const c=cos(a)*length/d,u=sin(a)*length/d;
      const x=p.x+dx*c-dy*u,y=p.y+dy*c+dx*u;
      const ground=s.ground(x,y,p.z);
      if(!ground&&p.z>.25)continue;
      const z=ground?.z??0;
      if(Math.abs(z-p.z)>.25||!s.walkable(x,y,z,.226))continue;
      if(!clear(s,p,x,y,z,.521)){
        // A faster walker can close the gap below our preferred clearance.
        // Never imprison the person in front: permit each separating step
        // while still rejecting steps towards another neighbour.
        const closer=q=>q!==p&&Math.abs(q.z-z)<1.36&&
          distanceTo(q,x,y)<Math.min(.521,distanceTo(q,p.x,p.y)+1e-6);
        if(closer(s.viewer)||s.people.some(closer))continue;
      }
      p.x=x;p.y=y;p.z=z;p.travel+=length;p.stuck=0;
      return;
    }
    p.stuck+=dt;
  }
  // One instanced pass per hand and room. The lower projection falls on
  // the desk, the upper one follows the notebook or keyboard surface.
  // Keep the shadows out of the baked volume when a reader changes seats.
  function deskContacts(s){
    const sets=[],hand=[];
    function group(zone,typing=false){
      const pairs=[];
      for(const side of [-1,1]){
        const poses=[];
        const part=s.part(zone,m=>{
          const desk=[.381,zone===s.rooms.reading?.266:.252];
          const top=typing?[.174,.102]:[.148,.108],tip=[-.148,.108];
          m.contact(side*.017,-.039,-.001,.169,.23,.27,side*.42,desk);
          m.contact(side*.046,-.091,-.001,.213,.248,.23,side*.44,desk);
          if(typing){
            m.contact(0,.011,.0206,.162,.143,.34,0,top);
            for(let j=0;j<4;j++)m.contact(.022*(j-1.5),.062,.0206,.044,.076,.39,0,top);
          }else if(side<0){
            m.contact(0,.033,.0248,.163,.134,.32,0,top);
            for(let j=0;j<4;j++)m.contact(.022*(j-1.5),j===3?.061:.072,.0248,.039,.058,.42,0,top);
            m.contact(.058,.031,.0248,.041,.073,.32,-.52,top);
          }else{
            m.contact(-.011,.018,.0248,.147,.119,.34,0,top);
            m.contact(.005,.027,.0248,.096,.059,.42,.39,top);
            m.contact(-.032,.052,.0248,.028,.059,.33,.72,tip);
            m.contact(-.044,.064,.0248,.018,.019,.49,0,tip);
          }
        },poses,4.63);
        part.moving=part.contactFrame=true;
        pairs.push({side,poses,count:0,pool:[]});
      }
      sets.push(...pairs);
      return pairs;
    }
    const classroom=s.rooms.room&&group(s.rooms.room);
    const projection=s.rooms.projection&&group(s.rooms.projection);
    const seminar=s.rooms.seminar&&group(s.rooms.seminar);
    const lounge=s.rooms.g&&group(s.rooms.g);
    const stacks=s.rooms.reading&&group(s.rooms.reading);
    const keyboards=s.rooms.reading&&group(s.rooms.reading,true);
    function update(){
      for(const d of sets)d.count=0;
      for(const p of s.people){
        const seat=p.seat,a=p.avatar;
        if(!seat?.desk||p.deskMove||p.meal||p.portable||a.hidden)continue;
        const read=seat.panel==='libSeats',typing=!!p.laptop;
        const pair=typing?keyboards:read?stacks:seat.room==='201'?classroom:seat.room==='202'?projection:
          seat.room==='2-201'?seminar:lounge;
        if(!pair)continue;
        const step=a.pen?a.pen.step:a.retrieve||a.stride<=.015?0:sin(a.step)*a.stride;
        const c=cos(seat.yaw),b=sin(seat.yaw);
        for(const d of pair){
          if(a.retrieve?.weight>.04&&d.side<0)continue;
          const j=d.count++,pose=d.pool[j]??=[0,0,0,0];
          window.visitorDeskHand(hand,d.side,step,read,typing);
          if(a.pen&&d.side>0){hand[0]+=a.pen.x;hand[1]+=a.pen.y}
          pose[0]=seat.x+c*hand[0]+b*hand[1];
          pose[1]=seat.y-b*hand[0]+c*hand[1];
          pose[2]=seat.desk[2];pose[3]=-seat.yaw;
          const surface=pose.surface??=new Float32Array(4);
          const [x,y,,yaw=-seat.yaw]=a.pen?.page||seat.desk;
          const dx=pose[0]-x,dy=pose[1]-y;
          surface[0]=cos(yaw)*dx+sin(yaw)*dy;
          surface[1]=cos(yaw)*dy-sin(yaw)*dx;
          surface[2]=cos(pose[3]-yaw);surface[3]=sin(pose[3]-yaw);
          pose.lift=d.side>0&&a.pen?a.pen.lift:0;
          d.poses[j]=pose;
        }
      }
      for(const d of sets)d.poses.length=d.count;
    }
    update();
    s.update(update);
  }
  function simulation(s){
    // A large corridor volume may enclose a room. Take the most specific
    // zone so seated students follow their classroom switch and curtains.
    const volume=({bounds:[x,y,X,Y],height})=>(X-x)*(Y-y)*height;
    s.lightZones=Object.values(s.rooms||{}).sort((a,b)=>volume(a)-volume(b));
    for(const p of s.people)refresh(s,p,0);
    s.update(dt=>{
      for(const p of s.people){
        if(p.deskMove)moveDesk(s,p,dt);
        else if(p.phase==='walking')advance(s,p,dt);
        else if(p.phase==='waiting'){
          p.timer-=dt;
          if(p.timer<=0){p.phase='idle';p.reached?.()}
        }else if(p.phase==='studying'&&p.leave){
          p.timer-=dt;
          if(p.timer<=0)p.leave();
        }
        p.think?.(dt);
        refresh(s,p,dt);
        if(p.deskMove)deskPose(s,p);
        p.animate?.();
      }
    });
    if(s.rooms?.reading||s.rooms?.room){api.handwriting.bind(s);deskContacts(s)}
  }
  function eastCommute(s,student,preferred,delay,startsInClass){
    student.classTrip=true;
    const second=preferred.startsWith('202-');
    const entrance=s.doors[0],rear=s.doors[second?4:2],room=second?'202':'201';
    const aisle=second?-15.013:-2.81;
    // Use broad turns on the open court, so someone standing exactly on
    // the centre of a waypoint doesn't pin a passer-by there.
    const bend=(x,y)=>Object.assign([x,y],{reach:.694});
    const end=second?bend(35.291,11.935):[1.74,5.61];
    const path=(x,y)=>[[x,-2.27],[x,-5.66,entrance],[x,-14.3],[x,-27.2],[x,-39.3],
      [x,y],[aisle,y],[aisle,-45.734,rear],[aisle,-44.03]];
    const outward=path(12.442,second?-49.136:-49.959).reverse();
    // Door controller is approached from either side.
    outward[2][2]=rear;outward[1].length=2;
    outward[8][2]=entrance;outward[7].length=2;
    // After 1-202, cross the upper treads towards the east trees. Return
    // on the south ramp, keeping the opposite lane clear for pedestrians.
    const out=second?[bend(12.44,1.02),bend(17.581,2.573),bend(19.317,8.693),bend(34.921,9.354),end]:
      [[12.44,1.02],[4.85,4.82],end];
    const back=second?[bend(35.296,5.562),bend(20.766,6.252),bend(17.63,2.449),bend(11.153,1.212)]:
      [end,[8.22,1.33]];
    const fromCourt=[...back,...path(11.153,-48.484)];
    function depart(){
      route(student,[...outward,...out],()=>{
        wait(student,25+delay,arrive);
      });
    }
    function find(){
      const choices=second?[preferred,'202-43','202-42','202-33','202-25']:[preferred,'43','42','34','33','25','24'];
      const pick=choices.map(id=>s.seats.find(t=>
        t.id===id&&t.room===room&&!t.rolling&&!t.owner&&!s.people.some(p=>p!==student&&p.aim===t))).find(Boolean);
      if(!pick){depart();return}
      student.aim=pick;
      route(student,[[pick.x,-44.03]],()=>{
        student.aim=null;
        if(!takeDesk(s,student,pick,42+delay))wait(student,.864,find);
      });
    }
    function arrive(){route(student,fromCourt,find)}
    student.leave=()=>{
      leaveDesk(s,student,-44.03,()=>route(student,[[aisle,-44.03]],depart));
    };
    if(startsInClass)sit(s,student,s.seats.find(t=>t.room===room&&t.id===preferred),delay);
    else{place(student,{x:end[0],y:end[1],z:0,yaw:2.22});wait(student,delay,arrive)}
  }
  function east(s){
    const seat=id=>s.seats.find(t=>t.room==='201'&&t.id===id);
    const morning=s.manager.state.time==='晨光';
    const ids=morning?['12','19','29','37']:['01','12','14','19','29','37'];
    for(const id of ids)sit(s,person(s),seat(id),Infinity);
    sit(s,person(s),s.seats.find(t=>t.id==='窗边 2'),Infinity);
    eastCommute(s,person(s),'34',12,true);
    eastCommute(s,person(s),'43',3.3,false);
    for(const id of morning?['04','17','32']:['04','11','17','26','32','40']){
      sit(s,person(s),s.seats.find(t=>t.id==='202-'+id),Infinity);
    }
    eastCommute(s,person(s),'202-34',24,true);
    if(s.manager.state.game==='world')api.seatEvent(s,seat('16'),seat('17'),'east-201');
    api.lounge.companion(s,s.rooms.g,person(s,{lap:true,asked:-10,color:'#48706d',variant:2}));
    api.seminarStudents(s,morning);
    api.westReading.students(s);
    simulation(s);
  }
  api.people={person,activity,reply,sit,rise,takeDesk,leaveDesk,route,wait,simulation,clear,distanceTo,east};
})();
