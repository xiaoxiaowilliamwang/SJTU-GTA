// A shared directory on the approach to each set of counters. A chosen
// window leads on to an unreserved seat and, after eating, to the belt.
// Explicit map changes take precedence at each step.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {PI,hypot,abs}=Math;
  const X=-.463,Y=11.331;
  function housing(m){
    const black='metal:263834',brass='metal:ccac70',wood='oak:8f6747';
    m.contact(0,0,.008,2.175,1.137,.563);
    m.slab(black,0,0,.003,1.472,.633,.053,.047);
    m.slab(brass,0,0,.056,1.442,.597,.014,.037);
    m.slab(wood,0,0,.068,1.299,.293,.799,.04);
    m.box(black,0,-.15,.128,1.189,.025,.599);
    for(let j=-10;j<=10;j++)m.box(wood,j*.055,-.166,.131,.038,.024,.591);
    m.slab(black,0,0,.768,1.472,.232,1.387,.051);
    m.slab('metal:526965',0,-.111,.812,1.386,.018,1.284,.006);
    m.sign('thirdDirectory',0,-.123,.837,1.342,1.233,0,true);
    m.box('light:f8e7b9',0,-.163,.766,1.349,.039,.021);
    m.box('lit:73edad',.553,-.118,2.116,.05,.01,.007);
    for(let j=-6;j<=6;j++)m.box('metal:111e21',j*.019,-.119,2.118,.008,.01,.014);
    for(let j=-6;j<=6;j++)m.box('metal:3a4344',j*.093,.118,.821,.053,.016,.163);
    m.box(brass,0,.113,1.244,1.265,.025,.338);
    m.sign('thirdReturns',0,.13,1.266,1.212,.291,PI);
  }
  const free=t=>!t.owner&&!t.rolling;
  api.thirdDirectory=s=>{
    const q=s.third,plan=api.floorPlaces.dining3;
    const rows=[
      {label:'鲜烫米线',f:1,service:q.queue,area:'一楼大厅',seats:q.street.slice(16)},
      {label:'冰糖葫芦',f:1,service:q.candy,area:'一楼靠窗',seats:q.street.slice(0,16)},
      {label:'民族风味餐厅',f:2,service:q.ethnic,area:'二楼大厅',seats:q.upper.filter(t=>!t.window)},
      {label:'外婆桥',f:2,service:q.bridge,area:'文俊路窗台',seats:q.upper.filter(t=>t.window)}
    ];
    const g=q.directory={rows,actions:[],index:0,link:null};
    const food=()=>q.meal.stage==='carry',empty=()=>q.meal.stage==='empty';
    const mark=(f,key)=>({f,i:plan[f].findIndex(p=>p[0]===key)});
    const target=r=>empty()?'餐具回收':food()?r.area+'空座':r.label;
    function label(row){
      if(food())return row.area;
      return row.label;
    }
    function draw(c,w,h){
      background(c,w,h,'102a2d');
      text(c,'三 餐',38,48,39,'f6d69b',810);
      text(c,'文俊路',w-39,40,26,'ffefcb',670,'right');
      text(c,'MINHANG     /     03',w-39,78,16,'96b4b1',510,'right');
      text(c,empty()?'餐具回收':food()?'找空座':'选窗口',190,54,33,'fcf9e8',690);
      c.fillStyle='#be9d68';c.fillRect(24,105,w-48,2);
      if(empty()){
        text(c,'↗',w/2,228,93,'b3d6c3',710,'center');
        text(c,'空盘送回步梯旁',w/2,302,41,'fff2d2',740,'center');
        text(c,'两层都可以归还',w/2,369,29,'def2ed',570,'center');
        text(c,'TRAY    RETURN',w/2,425,20,'97c5b7',540,'center');
      }else{
        for(const [i,row] of rows.entries()){
          const y=172+i*84,chosen=g.index===i;
          c.fillStyle=chosen?'#efce89':'#214043';
          c.fillRect(22,y,w-44,79);
          const ink=chosen?'1f3533':'fcf7e6',muted=chosen?'355049':'accdc6';
          text(c,row.f+'F',43,y+42,32,ink,770);
          text(c,label(row),130,y+28,31,ink,740,'left',350);
          const sub=food()?(row.count?'未预留，先到先坐':'满座，请换一区'):
            row.service.menu.map(k=>WorldConfig.items[k].name).join('  ·  ');
          text(c,sub,132,y+59,20,muted,520,'left',339);
          if(food()||i===0){
            text(c,String(food()?row.count:g.line),w-54,y+33,34,ink,740,'right');
            text(c,food()?'空座':'排队',w-54,y+62,18,muted,570,'right');
          }else{
            text(c,'0'+(i+1),w-54,y+31,30,muted,680,'right');
            text(c,'窗口',w-54,y+62,18,muted,570,'right');
          }
        }
      }
      text(c,'空座',37,138,23,'98c6c0',620);
      for(const [i,count] of [g.lower,g.upper].entries()){
        text(c,(i+1)+'F',117+i*192,138,25,'b0d0c6',620);
        text(c,count+' / '+(i?52:48),166+i*192,138,28,'ffeca4',720);
      }
      text(c,'模拟',w-42,139,18,'90ada9',530,'right');
      text(c,'学 生 餐 厅',38,547,19,'6f9d94',490,'left');
      text(c,'闵 行 校 区',w-38,547,19,'6f9d94',490,'right');
    }
    function read(){
      let changed=false;
      for(const row of rows){
        const count=row.seats.reduce((n,t)=>n+Number(free(t)),0);
        if(count!==row.count)changed=true;
        row.count=count;
      }
      const line=q.queue.line.length,stage=q.meal.stage;
      changed=changed||g.line!==line||g.stage!==stage;
      g.line=line;g.stage=stage;
      g.lower=rows[0].count+rows[1].count;g.upper=rows[2].count+rows[3].count;
      return changed;
    }
    read();
    s.atlas.add('thirdDirectory',646,594,draw);
    const paint=()=>s.atlas.repaint('thirdDirectory');
    function pin(row,phase,mark){
      s.guidePin=mark;g.link={row,phase,mark};
    }
    function vacant(row){
      const {x,y}=s.viewer,d=t=>hypot(t.x-x,t.y-y);
      const seat=row.seats.filter(free).sort((a,b)=>d(a)-d(b))[0];
      if(!seat)return false;
      pin(row,'seat',{f:row.f,seat:seat.id});
      return true;
    }
    function navigate(){
      const row=rows[g.index];
      if(empty()){
        pin(row,'return',mark(s.site.level(s.viewer.z),'归还餐盘'));
      }else if(food()){
        if(!vacant(row)){s.manager.notify('这里暂时满座，请换一区');return}
      }else pin(row,'counter',mark(row.f,row.label));
      s.manager.audio?.switch?.();
      const to=s.guidePin.seat?s.guidePin.seat+' 座 · 不预留':target(row);
      s.manager.notify('已标记 '+s.guidePin.f+'F · '+to,'thirdGuide');
    }
    for(const [zone,z] of [[s.rooms.dining,q.b],[s.rooms.upperHall,q.f]]){
      s.solid(X,Y,1.476,.568,z,2.155);
      s.part(zone,housing,[[X,Y,z]],33);
      const more={label:()=>'换到'+target(rows[(g.index+1)%rows.length]),run(){
        g.index=(g.index+1)%rows.length;paint();s.manager.audio?.switch?.();
      }};
      g.actions.push(s.action({x:X,y:Y-.288,z:z+1.457,r:2.56,precise:true,facing:.443,
        hands:true,enabled:p=>abs(p.z-z)<.33&&p.y<Y-.29&&!q.order&&s.inside,
        label:()=>'标记'+target(rows[g.index]),get extra(){return empty()?null:more},run:navigate}));
    }
    function follow(){
      const {row,phase,mark:old}=g.link;
      if(!s.inside){g.link=null;return}
      if(phase==='seated'){
        if(s.guidePin){g.link=null;return}
        if(!s.seated){
          if(empty())pin(row,'return',mark(s.site.level(s.viewer.z),'归还餐盘'));
          else g.link=null;
        }
        return;
      }
      if(phase==='seat'&&s.guidePin!==old&&!s.guidePin){
        const seat=api.floorTarget(s,old);
        if(s.seated){g.link.phase='seated';return}
        if(seat?.owner&&vacant(row))return;
      }
      if(s.guidePin!==old){g.link=null;return}
      if(phase==='seat'&&s.seated){
        s.guidePin=null;g.link.phase='seated';return;
      }
      if(phase==='counter'&&food()){
        if(vacant(row))return;
        s.manager.notify('所选区域满座，请在楼层图另选空座');
      }else if(phase!=='return'||empty())return;
      s.guidePin=null;g.link=null;
    }
    let next=0;
    s.update(()=>{
      if(g.link)follow();
      if(next>s.time&&g.stage===q.meal.stage&&g.line===q.queue.line.length)return;
      next=s.time+.373;
      if(read())paint();
    });
  };
})();
