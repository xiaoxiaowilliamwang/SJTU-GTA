// Ink, nib and writing hand share a clock. All strokes are original
// polylines in millimetres. Static instanced meshes grow without repainting
// the building atlas or uploading new vertex buffers every frame.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {hypot,cos,sin,PI}=Math;
  const glyphs={
    '0':'40 11 04 08 29 49 68 75 72 60 40',
    '1':'13 41 39/09 69',
    '2':'02 20 50 72 64 17 09 79',
    '3':'01 40 61 63 34 65 67 48 29 08',
    '5':'70 10 04 34 65 67 49 19 08',
    '6':'70 40 11 03 08 29 59 77 65 44 15 06',
    '8':'45 23 12 21 50 71 62 54 25 07 18 49 68 76 43',
    '9':'65 45 15 04 02 20 60 71 67 59 19',
    '=':'14 74/06 66',
    '.':'28 29',
    ':':'23 24/28 29',
    '+':'05 75/40 39',
    's':'73 33 14 35 66 67 48 19 08',
    'm':'04 09 15 33 44 39 55 73 84 79',
    'L':'10 09 79',
    'T':'00 80/40 39',
    'g':'74 43 14 06 18 38 65 73 69 5b 2c 0b',
    'a':'73 44 15 07 18 38 65 73 69',
    'b':'10 09 16 33 64 76 68 39 18',
    'λ':'10 30 68 79/44 09'
  };
  const lines=[['λ=1','λ=2','λ1+λ2=3'],['1:500','a=120m','b=68m'],['L=0.65m','T=1.62s','g=9.8']];
  function makeProgram(words){
    const moves=[];
    let time=0,prev;
    function move(x,y,draw){
      if(prev){
        const len=hypot(x-prev.x,y-prev.y);
        const duration=draw?.036+len/.047:.087+len/.133;
        moves.push({a:prev,b:{x,y},draw,start:time,end:time+duration});
        time+=duration;
      }
      prev={x,y};
    }
    for(const [j,line] of words.entries()){
      let pen=16.5+1.6*sin(j);
      for(const [k,char] of [...line].entries()){
        for(const stroke of glyphs[char].split('/')){
          for(const [i,xy] of stroke.split(' ').entries()){
            const [x,y]=[...xy].map(t=>parseInt(t,16));
            const u=pen+.934*x-.134*y+.173*sin(i*4.2+k);
            const v=31+j*17.6+y*1.084-.015*u+.39*sin(k*2.36+j);
            move(u*.001,-v*.001,i>0);
          }
        }
        pen+=char==='.'||char===':'?5:10.6;
      }
      time+=.847+.451*j;
    }
    move(.015,-.081,false);move(.091,-.079,true);
    return {moves,time};
  }
  const programs=lines.map(makeProgram);
  function geometry(m,program,z=.02641,width=.000545,color='254273'){
    for(const {a,b,draw,start,end} of program.moves){
      if(!draw)continue;
      const x=b.x-a.x,y=b.y-a.y,r=width/hypot(x,y);
      const p=(q,k)=>[q.x-y*k*r,q.y+x*k*r,z];
      m.quad('ink:'+color,p(a,-1),p(b,-1),p(b,1),p(a,1),[start,0,end,1]);
    }
  }
  function attach(seat,zone,page,kind){
    seat.script={zone,page,kind,clock:0,index:0,pose:page.slice(),hand:[0,0,0]};
  }
  function bind(s){
    const groups=new Map();
    for(const seat of s.seats){
      const q=seat.script;
      if(!q)continue;
      const {zone,pose,kind}=q;
      if(!groups.has(zone))groups.set(zone,[[],[],[]]);
      groups.get(zone)[kind].push(pose);
      pose.written=0;
      pose[5]=false;
    }
    for(const [zone,group] of groups)group.forEach((poses,i)=>{
      if(poses.length)s.part(zone,m=>geometry(m,programs[i]),poses,3.71).moving=true;
    });
    s.update(()=>{
      for(const seat of s.seats){
        const q=seat.script;
        if(!q)continue;
        q.pose[5]=q.clock>0&&q.page[5]!==false;
        q.pose[0]=q.page[0];q.pose[1]=q.page[1];
        q.pose.written=q.clock;
      }
    });
  }
  function write(p,dt,pause){
    const a=p.avatar,seat=p.seat,q=seat?.script;
    if(!q||p.deskMove||p.laptop||p.meal){a.pen=null;return}
    const {moves,time}=programs[q.kind];
    if(!q.clock)q.clock=(a.id*1.43)%5.16;
    if(!pause&&!a.retrieve)q.clock+=dt*(.871+.051*(a.id%7));
    while(q.index<moves.length-1&&q.clock>moves[q.index].end)q.index++;
    const m=moves[q.index];
    const u=Math.max(0,Math.min(1,(q.clock-m.start)/(m.end-m.start)));
    const f=m.draw?u:u*u*(3-2*u);
    let x=m.a.x+(m.b.x-m.a.x)*f,y=m.a.y+(m.b.y-m.a.y)*f;
    let lift=m.draw?0:.005*sin(u*PI);
    if(q.clock<m.start)lift=.004*Math.min(1,(m.start-q.clock)*6,(q.clock-moves[q.index-1].end)*5);
    if(q.clock>time){
      // After the underline, reread the three lines with the nib raised.
      // Leave the ink on the page, even when this student gets up.
      const t=q.clock-time;
      const v=Math.min(1,t*1.45);
      x+=(.051+.029*cos(2.17*t)-x)*v;
      y+=(-.052-.021*cos(t*.857)-y)*v;
      lift=.009*v;
    }
    const [X,Y,,yaw]=q.page,angle=yaw+seat.yaw;
    const right=(X-p.x)*cos(seat.yaw)-(Y-p.y)*sin(seat.yaw)+x*cos(angle)-y*sin(angle);
    const forward=(X-p.x)*sin(seat.yaw)+(Y-p.y)*cos(seat.yaw)+x*sin(angle)+y*cos(angle);
    q.yaw=Math.atan2(right,forward-.22);
    q.angle=Math.atan2(p.z+(seat.lift||0)+1.216-q.page[2]-.026,Math.hypot(right,forward-.223));
    q.step=a.retrieve?0:Math.max(-1,Math.min(1,(right-.052)/.038));
    window.visitorDeskHand(q.hand,1,q.step,seat.panel==='libSeats',false);
    q.x=right-q.hand[0]+.044;
    q.y=forward-q.hand[1]-.064;
    q.lift=lift+.013*Math.max(pause,a.retrieve?.weight||0);
    a.pen=q;
  }
  api.handwriting={attach,bind,write,geometry};
})();
