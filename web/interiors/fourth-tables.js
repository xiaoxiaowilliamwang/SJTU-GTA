// Wood-edged tables and slotted moulded backs, based on the west-door
// view. The back has a real opening. Its front and reverse faces have
// different radii and the slot has a rolled edge on all four sides.
'use strict';
(() => {
  const api=window.SJTUInteriors,{sin,PI}=Math;
  const powder='enamel:dddcd4',steel='metal:a4aba9',foot='rubber:4d5350',rim='metal:93968d';
  const shades=['enamel:b3d664','enamel:83b365','enamel:d58249','enamel:f2f0e6'];
  function shell(m,finish){
    const p=(u,h,side)=>[u*(1.04-h*.116),-.202-h*.133+u*u*.846+side*.011,.436+h-.129*u*u];
    function panel(a,b,h,H,slot){
      const pt=(u,v,d)=>p(u,v,d);
      for(const d of [1,-1])m.quad(finish,pt(a,h,d),pt(b,h,d),pt(b,H,d),pt(a,H,d));
      const seal=(x,y,u,v)=>m.quad(finish,p(x,y,-1),p(u,v,-1),p(u,v,1),p(x,y,1));
      if(a===-.224||slot&&a===.079)seal(a,h,a,H);
      if(b===.224||slot&&b===-.079)seal(b,h,b,H);
      if(H===.418||a>=-.079&&b<=.079&&H===.293)seal(a,H,b,H);
      if(h===0||a>=-.079&&b<=.079&&h===.343)seal(a,h,b,h);
    }
    const strip=[-.224,-.177,-.117,-.079,-.033,.033,.079,.117,.177,.224];
    for(let j=0;j<strip.length-1;j++){
      const a=strip[j],b=strip[j+1];
      panel(a,b,0,.293);panel(a,b,.343,.418);
      if(b<=-.079||a>=.079)panel(a,b,.293,.343,true);
      m.rod(finish,p(a,.418,0),p(b,.418,0),.012,7);
      if(a>=-.079&&b<=.079)for(const v of [.293,.343])m.rod(finish,p(a,v,0),p(b,v,0),.009,7);
    }
    m.slab(finish,0,.004,.425,.456,.447,.037,.049);
    for(const side of [-1,1]){
      m.rod(finish,p(side*.079,.293,0),p(side*.079,.343,0),.009,6);
      const x=side*.174;
      for(const d of [-1,1]){
        const u=x*1.091,v=d*.207;
        m.rod(steel,[u,v,.018],[x,d*.161,.414],.013,8,.015);
        m.post(foot,u,v,.002,.017,.024,7);
        m.contact(u,v,.003,.129,.148,.606);
      }
      m.rod(steel,[x,-.162,.413],[x,.16,.413],.015,7);
    }
    m.rod(steel,[-.174,-.16,.412],[.174,-.16,.412],.013,8);
    m.contact(0,0,.006,.872,.849,.336);
  }
  function table(m,upper){
    const top=upper?'ash:d88f4a':'melamine:ebe8dd';
    m.slab(upper?'oak:97522c':rim,0,0,.718,1.779,.911,.047,.036);
    m.slab(top,0,0,.759,1.786,.917,.018,.038);
    m.box(steel,0,0,.649,1.211,.046,.065);
    for(const d of [-1,1]){
      const x=d*.617;
      m.box(steel,x,0,.676,.089,.697,.043);
      for(const v of [-.288,.288]){
        m.post(powder,x,v,.036,.032,.645,9);
        m.post(rim,x,v,.036,.035,.024,9);
        m.post(foot,x,v,.002,.034,.021,9);
      }
      m.rod(steel,[x,-.366,.032],[x,.366,.032],.023,9);
      m.contact(x,0,.002,.335,.934,.624);
    }
    m.contact(0,0,.005,2.68,1.54,.346);
  }
  function caddy(m){
    m.slab('oak:936045',0,0,.002,.243,.129,.016,.014);
    m.slab('metal:989b92',-.031,0,.016,.129,.096,.074,.011);
    m.box('paper:f3ebda',-.032,0,.091,.114,.073,.003);
    m.box('paper:f5eee6',-.031,.001,.093,.074,.009,.025,-.009);
    for(const d of [-1,1]){
      m.post('glass:a9a381',.076,d*.028,.016,.025,.062,11,.019);
      m.post(d===1?'ink:8c4730':'ink:342320',.076,d*.028,.017,.021,.046,9,.018);
      m.post('enamel:622c22',.076,d*.028,.076,.018,.022,10);
    }
  }
  function place(s,zone,z,upper){
    const four=s.fourth;
    const groups=shades.map(()=>[]),seats=[],tables=[],bottles=[];
    const pts=[2.334,5.611,8.917,12.274,15.695].flatMap(y=>[[-17.747,y],[-14.298,y]]);
    pts.push([-9.112,2.571],[10.473,2.417]);
    pts.push(...[-9.112,-3.621,.993,4.554,10.364].map(x=>[x,7.072]));
    pts.push([18.64,2.218],[18.64,8.953]);
    if(upper)pts.push([5.351,2.287]);
    for(const [i,[x,y]] of pts.entries()){
      const group=[];
      const across=x>17;
      tables.push([x,y,z,across?PI/2:0]);
      s.solid(x,y,across?.915:1.781,across?1.781:.915,z,.777);
      if(i%5!==1)bottles.push([x,y,z+.779,.11*sin(i*3.458)]);
      for(const d of [-1,1])for(const k of [-1,1]){
        const u=x+(across?-.819*d:.435*k),v=y+(across?.435*k:.819*d);
        const yaw=across?d*PI*.5:d===1?PI:0;
        const id=(upper?'B':'A')+String(seats.length+1).padStart(2,'0');
        const pos=[u,v,z,-yaw],accent=(i*3+(k+d)*2+7)%9;
        const tone=upper?(i%4===1?3:2):accent<3?0:accent<6?1:accent===6?2:3;
        groups[tone].push(pos);
        s.solid(u,v,.452,.473,z,.864);
        const t=s.seat({id,x:u,y:v,z,yaw,desk:across?[x-d*.152,v,z+.78]:[u,y+d*.152,z+.78],eye:1.214,
          zone,room:'fourth',group,table:i,area:i<10?0:1,window:y<3||x< -16.041,pitch:-.431,
          reach:1.822,label:'坐下用餐'});
        group.push(t);seats.push(t);
      }
    }
    for(const [i,chairs] of groups.entries())
      if(chairs.length)s.part(zone,m=>shell(m,shades[i]),chairs,45);
    s.part(zone,m=>table(m,upper),tables,56);
    s.part(zone,caddy,bottles,16);
    if(upper)four.upper=seats;
    else four.street=seats;
  }
  api.fourthTables=s=>{
    s.seatingAreas={place:'四餐',areas:['北窗','大厅'],wing:['北侧窗区','中央与南侧'],street:'南洋西路'};
    place(s,s.rooms.dining,s.fourth.b,false);
    place(s,s.rooms.upperHall,s.fourth.f,true);
  };
})();
