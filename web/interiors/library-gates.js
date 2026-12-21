// South entrance, Minhang Main Library. The readers use the in-game book
// record only. They never request a camera, ID, card number or connection.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {PI,abs}=Math,Y=5.06,offset=.931,pivot=.803,length=.766;
  const steel='metal:a8adae',trim='metal:767d7e',dark='metal:293239',
    rubber='rubber:1d262b',aqua='lit:58e7bb',amber='lit:ffb64c';
  const colors=['197792','13715c','9c4a22'];
  function signs(a,extra){
    for(const [i,label]of ['靠近感应','请通行','尚未借阅'].entries()){
      (i?extra:a).add('gate'+i,i?120:106,i?178:158,(c,w,h)=>{
        background(c,w,h,colors[i]);
        c.scale(w/142,h/211);
        const line=(pts,t=4,color='#fff')=>{
          c.strokeStyle=color;c.lineWidth=t;c.lineCap='round';c.lineJoin='round';
          c.beginPath();
          for(const [x,y]of pts)c.lineTo(x,y);
          c.stroke();
        };
        text(c,'主图书馆',71,23,19,'ffffff',600,'center');
        line([[12,42],[130,42]],1,'#ffffff65');
        c.fillStyle='#f5f8f4';c.beginPath();c.arc(71,91,35,0,2*PI);c.fill();
        const ink='#'+colors[i];
        if(!i){
          line([[49,78],[86,78],[86,105],[49,105],[49,78]],3,ink);
          line([[50,84],[85,84]],3,ink);
          line([[56,96],[63,96]],4,ink);
          for(const k of [0,6])line([[91+k,83],[94+k,91],[91+k,99]],2,ink);
        }else if(i===1)line([[53,91],[65,103],[89,78]],7,ink);
        else{
          line([[71,78],[61,74],[50,75],[50,102],[61,101],[71,106],
            [81,101],[92,102],[92,75],[81,74],[71,78],[71,105]],3.5,ink);
        }
        text(c,label,71,151,24,'ffffff',700,'center');
        text(c,['校园通道','注意脚下','出门自动还架'][i],71,186,16,'f7f3db',500,'center');
      });
    }
    a.add('laneReader',108,78,(c,w,h)=>{
      background(c,w,h,'1f2c30');
      c.fillStyle='#6ee9d4';
      for(let k=0;k<3;k++){
        c.beginPath();c.arc(58,34,9+6*k,-.79,.79);
        c.lineWidth=2.7;c.strokeStyle=c.fillStyle;c.stroke();
      }
      c.fillRect(26,23,34,21);c.fillStyle='#214549';c.fillRect(26,28,35,4);
      text(c,'校园通行',54,61,14,'eeeeed',500,'center');
    });
  }
  function base(m){
    m.contact(0,0,0,.516,1.867,.7);
    m.slab(rubber,0,0,.003,.232,1.421,.075,.034);
    m.slab(steel,0,0,.065,.229,1.412,.762,.032);
    m.slab(steel,0,0,.821,.229,.892,.21,.025);
    m.slab(dark,0,0,1.027,.231,.907,.022,.023);
    for(const k of [-1,1]){
      m.box(trim,k*.114,0,.089,.003,1.315,.013);
      m.box(dark,k*.114,0,.168,.004,.285,.816);
      for(const y of [-.497,.497]){
        m.box(trim,k*.114,y,.092,.003,.006,.728);
        for(const h of [.152,.754])
          m.rod(dark,[k*.115,y,h],[k*.118,y,h],.007,6);
      }
      for(const i of [-1,1])for(let j=0;j<6;j++)
        m.box(dark,k*.1145,i*(.225+j*.026),.173,.003,.009,.087);
      // The dark terminal is inset in a sloping steel cap.
      const l=(x,y,h)=>[k*x,k*y,h];
      m.quad(steel,l(-.115,.441,1.032),l(.115,.441,1.032),l(.115,.705,.823),l(-.115,.705,.823));
      for(const d of [-1,1]){
        const p=l(d*.114,.438,.822),q=l(d*.114,.708,.822),r=l(d*.114,.438,1.032);
        const n=[d*k,0,0];
        if(d>0)m.tri(steel,p,q,r,n);else m.tri(steel,p,r,q,n);
      }
      const surface=(u,v,lift)=>l(-u,.572-v,.931+v*.7917+lift);
      const pad=(mat,w,h,lift,uv)=>m.quad(mat,surface(-w,-h,lift),surface(w,-h,lift),
        surface(w,h,lift),surface(-w,h,lift),uv);
      pad(dark,.096,.072,.008);
      pad('lcd:ffffff',.086,.052,.009,m.atlas.uv('laneReader'));
      m.box(trim,0,.705*k,.091,.159,.004,.009);
      m.box(dark,0,.706*k,.425,.142,.006,.205);
      m.box(dark,0,.707*k,.684,.142,.005,.062);
      for(let j=0;j<6;j++)m.box(trim,0,.709*k,.221+.015*j,.126,.003,.006);
    }
  }
  function terminal(m){
    m.slab(dark,0,-.279,1.049,.157,.178,.021,.024);
    m.post(steel,0,-.274,1.064,.032,.245,10);
    m.box(trim,0,-.31,1.189,.082,.081,.075);
    m.slab(dark,0,-.351,1.149,.227,.052,.351,.021);
    m.box(rubber,0,-.377,1.153,.215,.007,.342);
    m.box(trim,0,-.322,1.292,.125,.009,.071);
    for(let j=0;j<8;j++)m.box(rubber,(j-3.5)*.014,-.325,1.408,.007,.005,.039);
    m.box('metal:b4baba',0,-.381,1.161,.081,.002,.007);
  }
  function signals(m,status){
    const on=[ 'lit:70bdda',aqua,amber ][status];
    m.sign('gate'+status,0,-.381,1.188,.199,.295,0,true);
    m.box(on,0,-.715,.716,.113,.008,.009);
    for(const k of [-1,1]){
      m.box(on,.1*k,-.05,1.052,.009,.749,.004);
      m.rod(on,[.054*k,-.714,.509],[0,-.714,.566],.010,6);
      m.rod(on,[.054*k,-.714,.463],[0,-.714,.52],.010,6);
    }
  }
  function pane(m){
    m.box('glass:98cccc',length*.5,0,.227,length,.029,.651);
    m.box('metal:559492',length*.5,0,.807,length,.033,.031);
    m.box('metal:a9bab8',length-.004,0,.231,.008,.034,.635);
    for(let i=0;i<9;i++)m.box('dbe8e4',.153+i*.069,0,.759,.039,.031,.014);
    m.post(trim,0,0,.164,.036,.817);
    for(const h of [.27,.769])m.slab(dark,.047,0,h,.14,.052,.062,.013);
  }
  api.libraryGates=(s,hall,g)=>{
    signs(s.atlas,s.hallAtlas);
    const bases=[],screen=[],panels=colors.map(()=>[]);
    const lanes=s.gates=[];
    const bag=s.manager.progress||s.manager;
    for(const x of [26,32,38]){
      const displays=[],leaves=[];
      for(const k of [-1,1]){
        const a=x+k*offset,r=k>0?0:PI;
        bases.push([a,Y,g]);
        screen.push([a,Y,g,r]);
        displays.push(panels.map((poses,i)=>{
          const p=[a,Y,g,r,1,!i];poses.push(p);return p;
        }));
        s.solid(a,Y,.235,1.438,g,1.503);
        leaves.push([x+k*pivot,Y,length,k>0?PI:0,-k*PI/2]);
      }
      const d=s.hinge(hall,'通行闸机',leaves,g,pane);
      d.x=x;d.y=Y;d.automatic=true;
      const lane={x,door:d,displays,clear:0,notice:false};
      lanes.push(lane);
      s.action({x:x-offset+.113,y:Y+.737,focus:[x-offset,Y+.38],z:g+1.318,r:2.49,hands:true,aimed:true,
        label:()=>s.guidePin?.loanGuide?'取消借还机指引':'标记自助借还机',enabled:()=>lane.notice,
        run(){
          if(s.guidePin?.loanGuide){s.guidePin=null;return}
          const i=api.floorPlaces.main[1].findIndex(a=>a[0]==='借还书');
          s.guidePin={f:1,i,loanGuide:true};
          s.manager.notify('沿小地图指引到自助机，按 E 办理借阅','libraryLoan');
        }});
    }
    s.part(hall,base,bases,42);
    s.part(hall,terminal,screen,30);
    for(const [i,poses]of panels.entries()){
      const part=s.part(hall,m=>signals(m,i),poses,30);
      if(i)part.atlas=s.hallAtlas;
      part.moving=true;
    }
    // The two panels of one lane share one hinge state. Keep the lane open
    // while a reader is crossing and for a short interval after they leave.
    s.update((dt,p)=>{
      const book=bag.library;
      if(s.guidePin?.loanGuide&&(!s.inside||!book||book.borrowed))s.guidePin=null;
      for(const lane of lanes){
        const {x,door,displays}=lane;
        const near=q=>abs(q.z-g)<1.32&&abs(q.x-x)<1.169&&abs(q.y-Y)<2.27;
        const player=near(p),occupied=player||s.people.some(near);
        lane.clear=occupied ? .528 : Math.max(0,lane.clear-dt);
        const open=lane.clear>0;
        if(door.target!==+open)s.setDoor(door,open,player?p:s.people.find(near)||p);
        const warn=!!(player&&p.y>Y+.08&&book&&!book.borrowed);
        if(warn&&!lane.notice&&!s.guidePin?.loanGuide){
          s.manager.notify('《'+WorldConfig.library[bag.library.id].title+'》还未借阅，出门会自动放回书架','libraryLoan');
        }
        lane.notice=warn;
        const passing=door.t>.928&&door.target===1;
        for(const [side,display]of displays.entries()){
          const which=warn&&side===0?2:passing?1:0;
          for(const [i,pose]of display.entries())pose[5]=i===which;
        }
      }
    });
  };
})();
