// A physical dining-room directory. Selecting a destination opts into
// a short itinerary. Manual map pins and clearing the route always win.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,hypot}=Math,H=PI/2;
  const {text,background}=api.art;
  const ink='metal:203331',bronze='metal:c4a16e';
  const label='secondDirectory';
  function cabinet(m){
    m.slab(ink,0,0,-.031,2.076,.139,1.222,.021);
    m.box('metal:586865',0,-.069,0,2.023,.009,1.129);
    m.sign(label,0,-.076,.018,1.989,1.092,0,true);
    m.box(bronze,0,-.071,-.013,1.997,.007,.009);
    m.box('lit:93efa1',.896,-.078,1.149,.04,.006,.007);
    for(let i=-4;i<=4;i++)m.box('rubber:151c1a',i*.021,-.071,1.144,.01,.009,.025);
    for(const x of [-.701,.701])m.box('metal:494846',x,.079,.159,.059,.08,.883);
  }
  api.secondGuide=s=>{
    const q=s.second,{street,publicHall,greenHall}=s.rooms;
    const {b,f,u,levels}=q;
    const rows=[
      {label:'小吃广场',title:'生煎铺',floor:1,area:levels.street,target:'生煎铺',note:'生煎 · 西侧排队'},
      {label:'大众餐厅',title:'自选餐台',floor:2,area:levels.buffet,target:'青菜',note:'任选两碗 · 西侧结账'},
      {label:'绿园餐厅',title:'绿园窗口',floor:3,area:levels.green,target:'绿园窗口',note:'饺子与炒饭 · 现点现做'},
      {label:'空中露台',title:'露台门',floor:3,area:levels.patio,target:'露台门',note:'户外用餐 · 遮阳伞'}
    ];
    const free=t=>!t.owner&&!t.rolling;
    const g=q.directory={rows,index:0,actions:[],line:0};
    const texts=rows.map(r=>r.target);
    const plans=api.floorPlaces.dining2;
    // Downstairs stairs land in the western half. The doors do not
    // connect under the escalator, so favour the player's side on 1F.
    const exits=q.doors.map((door,i)=>{
      const at=(y,z)=>({...s.site.world(door.x,y,z),site:s.site.id,name:door.name});
      const landing=at(door.y,b),outside=at(-3.131,.021);
      const exitStop=api.floorTarget(s,{f:1,i});
      return {x:door.x,landing,outside,exitStop,action:'走出'+door.name};
    });
    s.outbound=p=>{
      const e=exits[+(p.z<=b+.075&&p.x>0)];
      const near=p.z<=b+.075&&Math.abs(p.x-e.x)<.98&&p.y<1.736;
      const tail=near?[e.outside]:[e.landing,e.outside];
      return {tail,target:tail[0],action:e.action,exitStop:e.exitStop,aisle:near,leaving:s.site.id};
    };
    function mark(f,title){
      return {f,i:plans[f].findIndex(row=>row[0]===title)};
    }
    const canSeat=()=>q.meal.stage==='carry';
    const returning=()=>q.meal.stage==='empty';
    function listSeats(row){
      const {x,y}=s.viewer;
      const dist=t=>hypot(t.x-x,t.y-y);
      return row.area.filter(free).sort((p,q)=>dist(p)-dist(q));
    }
    function destination(row){
      if(returning())return '餐具回收';
      if(canSeat()||row===rows[3])return row.count?row.label+'空座':row.title;
      return row.title;
    }
    function read(){
      g.line=q.queue.line.length;
      for(const r of rows)r.count=r.area.reduce((n,t)=>n+Number(free(t)),0);
    }
    read();
    function draw(c,w,h){
      background(c,w,h,'142824');
      text(c,'第二餐饮大楼',25,40,34,'fffdf3',720);
      text(c,'MINHANG    /    02',265,45,17,'91b6ac',600);
      text(c,'空座',w-123,43,22,'bfe6dc',640);
      text(c,'模拟',w-55,43,17,'a0b8ad',540);
      for(const [i,row] of rows.entries()){
        const y=76+i*84,chosen=i===g.index,accent=chosen?'fdd282':'91caaa';
        c.fillStyle=chosen?'#2a4940':'#1b3531';
        c.fillRect(14,y,w-28,79);
        if(chosen){c.fillStyle='#f7c367';c.fillRect(14,y,6,79)}
        text(c,row.floor+'F',39,y+40,28,accent,720);
        text(c,row.label,106,y+40,30,'fff5e5',730);
        text(c,i?row.note:'生煎 · 排队 '+g.line+' 人',274,y+41,23,'c6d8d4',510);
        const width=116;
        c.fillStyle='#142821';c.fillRect(510,y+35,width,11);
        c.fillStyle='#'+accent;c.fillRect(510,y+35,width*row.count/row.area.length,11);
        text(c,row.count+' / '+row.area.length,w-35,y+40,27,accent,720,'right',113);
      }
    }
    s.atlas.add(label,774,425,draw);
    function next(){
      g.index=(g.index+1)%rows.length;
      s.atlas.repaint(label);s.manager.audio?.switch?.();
    }
    function assign(row){
      const target=listSeats(row)[0];
      if(!target)return false;
      s.guidePin={f:row.floor,seat:target.id};
      return true;
    }
    let active=null;
    function choose(){
      read();
      const r=rows[g.index];
      active=null;
      if(returning())s.guidePin=mark(s.site.level(s.viewer.z),'归还餐盘');
      else if((canSeat()||g.index===3)&&assign(r)){
        active={row:r,step:'sit'};
      }else{
        s.guidePin=mark(r.floor,texts[g.index]);
        if(!canSeat()&&g.index!==3)active={row:r,step:'order'};
      }
      if(active)active.last=s.guidePin;
      const target=s.guidePin.seat?s.guidePin.seat+' 座 · 不预留':plans[s.guidePin.f][s.guidePin.i][0];
      s.manager.notify('已标记 '+s.guidePin.f+'F · '+target,'secondGuide');
      s.manager.audio?.switch?.();
    }
    for(const [room,z,points] of [[street,b,[[-14.826,3.69,H],[14.826,3.69,-H]]],
      [publicHall,f,[[-4.863,7.366,0],[4.863,7.366,0]]],[greenHall,u,[[13.298,17.642,0]]]]){
      s.part(room,cabinet,points.map(([x,y,a])=>[x,y,z+1.191,a]),41);
      for(const [x,y,a] of points){
        const side=!!a;
        s.solid(x,y,side?.164:2.068,side?2.068:.164,z+1.159,1.228);
        const action=s.action({x:x+Math.sin(a)*.101,y:y-Math.cos(a)*.101,z:z+1.604,
          r:2.48,priority:.316,aimed:true,facing:.698,precise:true,hands:true,
          enabled:p=>Math.abs(p.z-z)<.28&&!q.pick.active&&!q.queue.waiting&&!q.green.active,
          label:()=>returning()?'标记餐具回收':'标记 '+rows[g.index].floor+'F · '+destination(rows[g.index]),
          get extra(){return returning()?null:{label:()=>('切换 · '+rows[(g.index+1)%4].label),run:next}},
          run:choose});
        g.actions.push(action);
      }
    }
    function follow(){
      const {row,step,last}=active;
      if(step==='eating'){
        if(s.guidePin||(!s.seated&&!returning())){active=null;return}
        if(!s.seated){
          s.guidePin=mark(s.site.level(s.viewer.z),'归还餐盘');
          active=null;
        }
        return;
      }
      if(s.guidePin!==last){
        if(s.guidePin||!last.seat){active=null;return}
        const seat=row.area.find(t=>t.id===last.seat);
        if(s.seated===seat&&q.meal.stage!=='none'){active.step='eating';return}
        // A classmate may take the marked seat while the player approaches.
        if(!seat?.owner||!assign(row)){active=null;return}
      }else if(step==='order'){
        if(canSeat()){
          if(assign(row))active.step='sit';
          else{s.guidePin=null;active=null;s.manager.notify('本层已满，请在地图选择其他楼层');return}
        }else if(row===rows[1]){
          const target=q.pick.recipe()?'自选收银台':q.pick.chosen.includes(0)?'番茄炒蛋':'青菜';
          if(plans[2][last.i]?.[0]!==target)s.guidePin=mark(2,target);
        }
      }else if(s.seated){
        s.guidePin=null;
        if(q.meal.stage==='none'){active=null;return}
        active.step='eating';
      }
      active.last=s.guidePin;
    }
    s.update(()=>{
      if(!s.inside||!s.manager.state.hp)active=null;
      if(active)follow();
      if(returning())g.returnMark=s.guidePin;
      if(g.returnMark&&q.meal.stage==='none'){
        const m=g.returnMark;
        if(s.guidePin===m&&plans[m.f]?.[m.i]?.[0]==='归还餐盘')s.guidePin=null;
        g.returnMark=null;
      }
      // Avoid rebuilding the panel or allocating lists in the render loop.
      if(s.time<(g.refreshAt??0))return;
      g.refreshAt=s.time+.16;
      const line=g.line,a=rows[0].count,d=rows[1].count,u=rows[2].count,l=rows[3].count;
      read();
      if(line!==g.line||a!==rows[0].count||d!==rows[1].count||u!==rows[2].count||l!==rows[3].count)
        s.atlas.repaint(label);
    });
  };
})();
