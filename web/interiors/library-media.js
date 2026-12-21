// Original northern-window workstations. The desktop and the chair lift
// together. The same physical display can be read in all camera modes.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {PI,sin,cos}=Math,ice='metal:edece4',ash='metal:b2bdc0',dark='rubber:20262c';
  const blue='fabric:64a8b8',ink='metal:353c43',edge='metal:636e72';
  const top=.736,lift=.104;
  function feet(m,far){
    for(const k of [-1,1]){
      const x=k*.565;
      m.contact(x,.602,.003,.324,.993,.55);
      m.box(ice,x,.602,.016,.084,.644,.044);
      m.box(ice,x,.628,.056,.092,.093,.426);
      m.box(ash,x,.628,.474,.094,.095,.012);
      if(!far)for(const y of [.337,.867])m.post(dark,x,y,0,.027,.017,10);
    }
    // The castors stay on the floor while the gas spring extends.
    m.contact(0,0,.003,1.036,.994,.58);
    m.post(dark,0,0,.112,.057,.137,10,.044);
    for(let j=0;j<5;j++){
      const a=2*PI*j/5+.19,u=cos(a),v=sin(a),x=.294*u,y=.294*v;
      m.rod(ink,[0,0,.147],[x,y,.088],.035,6,.022);
      m.post(ink,x,y,.029,.019,.064,6);
      m.rod(dark,[x-.029*v,y+.029*u,.033],[x+.029*v,y-.029*u,.033],.033,far?5:10);
      if(!far)m.contact(x,y,.004,.162,.162,.63);
    }
  }
  function chair(m,far){
    const round=far?(...v)=>m.box(...v.slice(0,7)):m.slab.bind(m);
    m.post(ash,0,0,.181,.029,.17,8);
    round(ink,0,0,.313,.382,.427,.064,.065);
    round('fabric:2d383f',0,.023,.366,.516,.47,.083,.069,0,.027);
    round(ink,0,-.262,.369,.131,.041,.344,.018);
    m.rod(ink,[0,-.254,.589],[0,-.228,.576],.034,8);
    m.rod(ink,[0,-.254,.692],[0,-.231,.694],.026,8);
    // Curved lumbar support, black continuous frame, blue mesh and headrest.
    const p=(u,h,offset=0)=>[u,-.188-.152*(h-.614)-.038*Math.min(1,Math.abs(h-.63)/.155)**2+.53*u*u+offset,h];
    const n=far?3:10;
    for(let j=0;j<n;j++){
      const a=.491+.544*j/n,b=.491+.544*(j+1)/n;
      for(let i=0;i<4;i++){
        const u=-.232+.116*i;
        m.quad(blue,p(u,a),p(u+.116,a),p(u+.116,b),p(u,b));
        if(!far)m.quad('fabric:5993a3',p(u,b,-.008),p(u+.116,b,-.008),p(u+.116,a,-.008),p(u,a,-.008));
      }
      for(const k of [-1,1])m.rod(ink,p(.234*k,a),p(.234*k,b),.018,far?4:7);
    }
    for(const h of [.493,1.033])for(let i=0;i<4;i++)
      m.rod(ink,p(-.232+.116*i,h),p(-.116+.116*i,h),.018,6);
    for(const k of [-1,1]){
      m.box(ink,k*.261,.028,.398,.034,.057,.226);
      round(dark,k*.261,.036,.618,.067,.235,.034,.025);
      m.rod(ink,[k*.082,-.29,1.032],[k*.082,-.252,1.134],.017,6);
      if(!far)m.rod(ink,[k*.227,-.189,.556],[k*.082,-.25,.377],.02,6);
    }
    round(dark,0,-.233,1.089,.319,.094,.167,.044,0,.028);
    round('fabric:34434b',0,-.19,1.102,.305,.055,.14,.027,0,.019);
  }
  // Local Z = 0 is the laminate. Both HDMI and power enter the back tray.
  function desktop(m,far){
    const round=far?(...v)=>m.box(...v.slice(0,7)):m.slab.bind(m);
    round(ice,0,.602,-.039,1.357,.651,.039,.017);
    round('f6f5ee',0,.602,-.006,1.359,.652,.007,.016);
    m.box(ash,0,.631,-.105,1.172,.078,.066);
    for(const x of [-.565,.565]){
      m.box(ash,x,.628,-.454,.071,.073,.404);
      m.box(ice,x,.599,-.068,.094,.548,.029);
    }
    // Screen, VESA upright and base.
    round(ash,0,.734,.002,.223,.194,.014,.018);
    m.box(ash,0,.792,.015,.064,.035,.409);
    m.box(ink,0,.749,.333,.107,.062,.115);
    m.box(ash,0,.714,.188,.704,.041,.413);
    m.box(dark,0,.691,.193,.704,.01,.411);
    m.box('glass:38434d',0,.684,.209,.684,.002,.385);
    m.box('lit:e0aa5c',.318,.684,.199,.009,.002,.003);
    m.contact(0,.734,.002,.476,.317,.433);
    m.box(ink,.419,.297,-.083,.19,.049,.049);
    m.box(ash,-.437,.718,.001,.181,.069,.003);
    if(far)return;
    // Flush socket, cable trough and desktop height keypad.
    round('f7f5e9',-.437,.718,.003,.173,.063,.004,.006);
    for(const x of [-.478,-.396]){
      for(const d of [-1,1]){
        m.box(dark,x+.007*d,.731,.007,.003,.012,.001);
        m.box(dark,x+.011*d,.705,.007,.003,.013,.001,d*.524);
      }
      m.box(dark,x,.716,.007,.003,.011,.001);
    }
    m.box(ice,0,.862,-.118,.982,.091,.074);
    m.box(ash,0,.869,.001,.185,.052,.004);
    const cable=[[.054,.737,.29],[.054,.783,.164],[.109,.826,.036],[.082,.875,.004]];
    for(let i=1;i<cable.length;i++)m.rod(dark,cable[i-1],cable[i],.0048,6);
    for(const x of [-.338,.338])m.box(edge,x,.736,.349,.008,.002,.176);
    m.box(dark,.419,.271,-.079,.182,.006,.039);
    m.box('lit:97d0ce',.357,.267,-.069,.037,.003,.017);
    for(let j=0;j<5;j++){
      const x=.396+j*.024;
      m.rod(edge,[x,.268,-.059],[x,.265,-.059],.009,9);
      m.box(ice,x,.264,-.06,.008,.002,.0015);
      if(!j)m.box(ice,x,.264,-.064,.0015,.002,.01);
    }
  }
  function connected(m){
    // A small laptop and the external screen display the same slide.
    m.sign('mediaSlide',0,.681,.209,.684,.385,0,true);
    m.box('lit:78f4cf',.318,.681,.199,.009,.003,.003);
    const x=-.442,y=.429;
    m.slab(ash,x,y,.003,.335,.208,.012,.011);
    m.box('metal:82969d',x,y-.064,.015,.112,.062,.001);
    m.box(dark,x,y+.029,.015,.297,.108,.002);
    for(let j=-2;j<=2;j++)
      m.box(edge,x,y+.029+.02*j,.017,.296,.002,.001);
    const p=(u,h,d=0)=>[x+u,y+.098+h*.25+d,.016+h];
    m.quad(ink,p(-.168,0),p(.168,0),p(.168,.196),p(-.168,.196));
    m.quad(ash,p(.168,0,.006),p(-.168,0,.006),p(-.168,.196,.006),p(.168,.196,.006));
    m.quad('display:ffffff',p(-.16,.009,-.001),p(.16,.009,-.001),p(.16,.189,-.001),p(-.16,.189,-.001),m.atlas.uv('mediaSlide'));
    for(const d of [-.168,.168])m.quad(ash,p(d,0),p(d,.196),p(d,.196,.006),p(d,0,.006));
    m.quad(ash,p(-.168,.196),p(.168,.196),p(.168,.196,.006),p(-.168,.196,.006));
    m.contact(x,y,.001,.539,.321,.506);
    m.box(dark,x+.177,y+.056,.004,.031,.016,.012);
    const cable=[[-.25,.485,.011],[-.207,.502,.011],[-.169,.597,.009],[-.166,.721,.012],[-.16,.809,.009],[0,.871,.006]];
    for(let i=1;i<cable.length;i++)m.rod(dark,cable[i-1],cable[i],.0033,6);
    m.oval('metal:687982',.307,.436,.014,.032,.055,.024,0,12);
    m.box(dark,.307,.448,.036,.004,.016,.004);
  }
  function slide(c,w,h,ticket,passages){
    // Three original field notes when there is no loan, otherwise
    // synchronize the borrowed volume and its bookmark with the paper copy.
    const i=ticket.page,key=ticket.id||['lake','tree','light'][i];
    const b=WorldConfig.library[key],title=ticket.id?b.title:'闵行校园选读';
    const [heading,...lines]=passages[key][i];
    const stripe=b.color;
    background(c,w,h,'f7f3e7');
    c.fillStyle='#'+stripe;c.fillRect(0,0,w,78);
    text(c,'交大主馆   /   '+title,44,40,31,'fff6df');
    text(c,'0'+(i+1)+'   /   03',w-44,40,30,'fff6df',600,'right');
    api.bookArt.illustrate(c,37,124,326,329,key,i);
    text(c,heading,405,168,57,stripe,700,'left',507);
    c.fillStyle='#'+stripe;c.fillRect(410,231,65,5);
    lines.forEach((line,j)=>text(c,line,407,288+j*57,35,'243b40',500,'left',515));
    for(let j=0;j<3;j++){
      c.fillStyle=j===i?'#'+stripe:'#d3cfc6';
      c.fillRect(407+j*88,478,76,6);
    }
  }
  api.libraryMedia=function(s,zone,f,passages,spread){
    const bases=[],chairs=[],tables=[],deskY=31.849;
    const data=s.manager.progress||s.manager;
    const projection=[0,0,0,0,1,false],sample={page:0};
    // When seated with a physical book, the idle projector's rectangle
    // stores the alternate spread. Both actions redraw before use.
    s.atlas.add('mediaSlide',960,540,(c,w,h)=>{
      if(!projection[5]&&s.reader[5]){
        c.save();c.scale(w/912,h/554);spread(c,912,554);c.restore();
      }else slide(c,w,h,data.library||sample,passages);
    });
    s.part(zone,connected,[projection],8).moving=true;
    const adjust=s.adjustView;
    s.adjustView=camera=>{
      adjust?.(camera);
      if(projection[5])camera.fov=2*Math.atan(Math.max(.382,.558*innerHeight/innerWidth));
    };
    for(const [i,x] of [26.114,27.531].entries()){
      const id='M0'+(i+1),base=[x,deskY,f],table=[...base],chair=[...base];
      bases.push(base);tables.push(table);chairs.push(chair);
      const seat=s.seat({x,y:deskY,z:f,id,zone,room:'media',panel:'libSeats',
        yaw:0,pitch:-.072,reach:1.483,label:'使用全媒体桌'});
      const body=s.solid(x,deskY+.602,1.358,.651,f,top),back=s.solid(x,deskY,.545,.586,f,.932);
      const motor=seat.motor={t:i,target:i};
      function height(){
        const h=lift*motor.t*motor.t*(3-2*motor.t);
        seat.eye=1.178+h;
        table[2]=body.top=f+top+h;
        chair[2]=f+h;back.top=f+.932+h;
        if(s.seated===seat){
          s.eyeOffset=seat.eye-1.66;
          if(projection[5])projection[2]=table[2];
        }
      }
      height();
      s.update(dt=>{
        const d=motor.target-motor.t;
        if(!d)return;
        motor.t+=Math.sign(d)*Math.min(Math.abs(d),dt/.86);
        height();
      });
      seat.action.hands=true;
      seat.action.extra={
        label:()=>motor.target?'调低桌椅 · '+id:'升高桌椅 · '+id,
        run(){
          if(seat.owner)return;
          motor.target=1-motor.target;
          if(s.manager.reducedMotion){motor.t=motor.target;height()}
          s.manager.audio?.lift?.(motor.target);
        }
      };
      seat.extra={
        label:()=>projection[5]?((data.library||sample).page===2?'回到首页':'下一页'):
          data.library?'投屏《'+WorldConfig.library[data.library.id].title+'》':'投屏 · 校园选读',
        run(){
          if(s.seated!==seat)return;
          const ticket=data.library||sample;
          if(projection[5])ticket.page=(ticket.page+1)%3;
          else{
            s.transition(.312);
            document.body.classList.add('readingBook');
            [projection[0],projection[1],projection[2]]=table;
            projection[5]=true;
          }
          s.atlas.repaint('mediaSlide');
          s.manager.orient(s.site.yaw(0),-.05);
          s.manager.audio?.switch();
        }
      };
      seat.stand=()=>{
        projection[5]=false;sample.page=0;
        document.body.classList.remove('readingBook');
      };
    }
    for(const [build,poses] of [[feet,bases],[chair,chairs],[desktop,tables]]){
      for(const far of [false,true]){
        const part=s.part(zone,m=>build(m,far),poses,38);
        part.detail={far,distance:5.304};
        part.moving=poses!==bases;
      }
    }
    s.projection=projection;
  };
})();
