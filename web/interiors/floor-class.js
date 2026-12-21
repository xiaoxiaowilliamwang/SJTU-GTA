// Seats on the classroom and dining-room plans share focus, selection
// and occupancy rules. Both look in the same direction as the floor map.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  api.eastClasses={
    '201':{name:'1-201',size:3,kind:'智慧教室'},
    '202':{name:'1-202',size:3,kind:'多媒体教室'},
    '2-201':{name:'2-201',size:2,kind:'多媒体教室'}
  };
  api.classroomMap=function({scene,choose,paint,el}){
    const sheet=el('classPlan'),grid=el('planChairs'),heading=el('planHeading'),back=el('planBack');
    const facts=el('floorFacts'),canvas=el('floorCanvas'),rooms=Object.keys(api.eastClasses);
    const name=n=>api.eastClasses[n].name;
    const tables=el('floorTables'),wing=el('planWing');
    let area=0;
    let active=null,previous=null,columns=9,level=1,previousTip='';
    function close(focus=false){
      if(!active)return;
      if(active==='tables')el('floorTip').textContent=previousTip;
      active=null;sheet.hidden=true;canvas.hidden=false;
      grid.replaceChildren();wing.hidden=true;
      tables.setAttribute('aria-expanded','false');
      for(const button of facts.children)button.setAttribute('aria-expanded','false');
      if(focus)previous?.focus({preventScroll:true});
      previous=null;
    }
    back.onclick=()=>{close(true);paint()};
    tables.onclick=()=>{if(active)back.click();else open('tables',tables)};
    wing.onclick=()=>{
      if(active!=='tables'||!scene()?.seatingAreas)return;
      const next=1-area;
      close();open('tables',tables,next);
    };
    function update(floor){
      const s=scene();
      level=floor;
      tables.hidden=!s.third&&!s.seatingAreas;
      if(s.site.id!=='east'||floor!==2){
        facts.classList.remove('byClass');
        return false;
      }
      if(!facts.classList.contains('byClass')){
        facts.classList.add('byClass');
        facts.replaceChildren(...rooms.map(key=>{
          const a=document.createElement('button');
          a.dataset.room=key;
          a.setAttribute('aria-controls','classPlan');
          a.setAttribute('aria-expanded','false');
          a.onclick=()=>{
            if(active===key)back.click();
            else open(key,a);
          };
          return a;
        }));
      }
      for(const button of facts.children){
        const key=button.dataset.room,seats=s.classSeats(key);
        const count=seats.filter(t=>!t.owner&&!t.rolling).length;
        const label=name(key)+' '+count+' / '+seats.length;
        if(button.textContent!==label){
          const detail=document.createElement('span');
          detail.textContent=count+' / '+seats.length;
          button.replaceChildren(name(key)+' ',detail);
          button.setAttribute('aria-label',name(key)+'，空座 '+count+'，共 '+seats.length+' 席，查看座位图');
        }
      }
      return true;
    }
    // Every four seats belong to a real table. Keep adjacent pairs on
    // opposite sides of the same strip, including the final partial row.
    function chart(s,pin,section){
      const seats=s.seats.filter(t=>s.site.level(t.z)===level);
      area=section??seats.find(t=>t.id===pin)?.area??0;
      const tables=[...new Set(seats.filter(t=>t.area===area).map(t=>t.group))];
      const result=[];
      for(let j=0;j<tables.length;j+=4){
        const row=tables.slice(j,j+4);
        for(const pair of [2,0])for(const group of row)result.push(group[pair],group[pair+1]);
      }
      return result;
    }
    function open(room,button,section){
      const s=scene(),pin=s.guidePin?.seat;
      previous=button;active=room;sheet.hidden=false;canvas.hidden=true;
      for(const a of facts.children)a.setAttribute('aria-expanded',a===button?'true':'false');
      const dining=room==='tables';
      const {size,kind}=dining?{size:2}:api.eastClasses[room];
      const side=el('planFront'),edge=el('planKey').lastElementChild;
      const zones=dining&&s.seatingAreas;
      const chairs=zones?chart(s,pin,section):dining?s.seats.filter(t=>s.site.level(t.z)===level)
        .sort((a,b)=>+!!a.window-+!!b.window||b.y-a.y||a.x-b.x):
        s.classSeats(room).sort((a,b)=>Number(a.id.slice(-2))-Number(b.id.slice(-2)));
      columns=dining?8:size*3;
      grid.classList.toggle('pairs',!dining&&size===2);
      grid.classList.toggle('tables',dining);
      grid.classList.toggle('stools',dining&&!zones&&level===2);
      wing.hidden=!zones;
      if(dining){
        tables.setAttribute('aria-expanded','true');
        previousTip=el('floorTip').textContent;
        el('floorTip').textContent='浅绿色是空座。点座号查看路线，不预留座位。'+(!zones&&level===2?'最下方四席面向文俊路。':'');
        if(zones){
          const vacant=chairs.filter(t=>!t.owner&&!t.rolling).length;
          heading.textContent=zones.place+' '+level+'F · '+zones.areas[area];
          wing.textContent=zones.areas[1-area]+' ⇄';
          wing.setAttribute('aria-label','切换到'+zones.wing[1-area]);
          side.firstElementChild.textContent=zones.wing[area];
          side.querySelector('strong').textContent='空座 '+vacant+' / '+chairs.length;
          side.lastElementChild.textContent='按桌号排列';
          edge.textContent=zones.street;
        }else{
          heading.textContent='三餐 · '+level+'F 选座';
          side.firstElementChild.textContent='靠墙';
          side.querySelector('strong').textContent=level===1?'学生餐厅':'二楼餐厅';
          side.lastElementChild.textContent='取餐区 →';
          edge.textContent=level===2?'↓ 文俊路窗台':'↓ 临街窗户';
        }
      }else{
        heading.textContent=name(room)+'　'+kind;
        side.firstElementChild.textContent=size===2?'前门':'窗侧';
        side.querySelector('strong').textContent='讲台';
        side.lastElementChild.textContent=size===2?'窗侧':'前门';
        edge.textContent=size===2?'后墙白板':'后门';
      }
      el('planBag').hidden=!chairs.some(t=>t.owner==='bag');
      el('planMarked').hidden=!chairs.some(t=>t.id===pin);
      grid.replaceChildren(...chairs.map((t,i)=>{
        const a=document.createElement('button');
        a.dataset.seat=t.id;
        a.textContent=dining?t.id:t.id.slice(-2);
        const slot=zones?t.table%10:0;
        const row=zones?Math.floor(slot/4)*2+(t.group.indexOf(t)<2?1:0):Math.floor(i/columns);
        const col=zones?2*(slot%4)+i%2:i%columns+(dining&&t.window?2:0);
        a.dataset.row=row;a.dataset.col=col;
        const y=dining?row+1+Math.ceil(row/2):row+1;
        a.style.gridArea=y+' / '+(col+1+Math.floor(col/size));
        if(dining&&(zones||!t.window)&&row%2===0&&col%2===0)a.dataset.table='';
        const busy=t.rolling||t.owner,bag=t.owner==='bag',marked=pin===t.id||s.guidePin?.beside===t.id;
        const status=t.owner==='player'?'你的座位':bag?'书包占座':t.rolling?'移动中':busy?'有人':'空座';
        a.className=bag?'bag':busy?'taken':'vacant';
        const place=zones?zones.place+' '+level+' 楼'+zones.wing[area]+'第 '+(t.table+1)+' 桌':dining?'三餐 '+level+' 楼'+(t.window?'文俊路窗台':'第 '+(Math.floor(row/2)*4+Math.floor(col/2)+1)+' 桌'):
          name(room)+'，第 '+(row+1)+' 排';
        a.setAttribute('aria-label',place+' '+a.textContent+' 座，'+status);
        a.setAttribute('aria-pressed',String(marked));
        a.title=a.textContent+' 座 · '+status;
        a.disabled=!!busy&&!bag&&!marked;
        a.tabIndex=-1;
        a.onclick=()=>{
          close(true);
          choose(t.id);
        };
        return a;
      }));
      if(dining){
        // Put the wood strip in its own track. It should never extend the
        // hit target or scrollable rectangle of either adjacent seat.
        for(const a of grid.querySelectorAll('[data-table]')){
          const top=document.createElement('span');
          top.setAttribute('aria-hidden','true');
          top.style.gridArea=(Number(a.style.gridRowStart)+1)+' / '+a.style.gridColumnStart+' / span 1 / span 2';
          grid.append(top);
        }
      }
      // No world tick while this single-player dialog is open. Rebuild
      // on each opening, keeping only the current view in the tab order.
      const first=grid.querySelector('[aria-pressed=true]')||grid.querySelector('.vacant')||
         grid.querySelector('.bag');
      if(first)first.tabIndex=0;
      (first||back).focus({preventScroll:true});
    }
    grid.onkeydown=e=>{
      const step={ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1}[e.key];
      if(!step)return;
      e.preventDefault();
      const all=Array.from(grid.querySelectorAll('button')),i=all.indexOf(e.target);
      // The four stools are centred under a bank of eight chairs.
      // Prefer the nearest enabled seat in the same visual column.
      if(active==='tables'&&Math.abs(step)>1){
        const {row,col}=e.target.dataset;
        const cost=a=>Math.abs(a.dataset.row-row)*8+Math.abs(a.dataset.col-col);
        const next=all.filter(a=>!a.disabled&&(a.dataset.row-row)*step>0)
          .sort((a,b)=>cost(a)-cost(b))[0];
        if(next){e.target.tabIndex=-1;next.tabIndex=0;next.focus({preventScroll:true})}
        return;
      }
      for(let k=i+step;k>=0&&k<all.length;k+=step){
        if(Math.abs(step)===1&&all[k].dataset.row!==e.target.dataset.row)break;
        if(!all[k].disabled){
          e.target.tabIndex=-1;all[k].tabIndex=0;
          all[k].focus({preventScroll:true});break;
        }
      }
    };
    return {close,update,visible:()=>!!active};
  };
})();
