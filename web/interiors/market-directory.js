// Derive routes from the actual price strips, shelf contents and pickup
// positions. A map pin never changes a cart, reserves a product or pays.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {abs,hypot,sin,cos,atan2}=Math;
  const rows=[
    ['面包架',['bread']],['饭团架',['rice']],
    ['冷柜',['milk','water','redbull','tea']],
    ['零食架',['nuts','chestnut','matcha','oats','nori','cracker']],
    ['饮料架',['coffee','latte','yogurt','berry','blacktea','peach']]
  ];
  const item=id=>WorldConfig.items[id];
  function locate(s,product){
    const q=s.market;
    if(!q.left(product))return;
    const [place]=rows.find(([,ids])=>ids.includes(product));
    const i=api.floorPlaces.market[1].findIndex(p=>p[0]===place);
    const f=1,base=s.rooms.shop.floor;
    const target=q.pickups.find(a=>a.id===product);
    if(target){
      const {x,y,z,shutter}=target;
      return {f,i,product,place,focus:{x,y,z},destination:{x,y:y-1.07,z:base},
        strip:shutter?[x,9.692,base+1.118,0,1.52]:[x,3.757,base+.976,0,2.817]};
    }
    const {x:px,y:py}=s.viewer;
    let best,score=Infinity;
    for(const rack of q.aisle.faces){
      const {x,y,c,d,b}=rack;
      const main=abs(x)<4&&x*d<0&&y<8.8;
      for(const lot of rack.groups){
        if(lot.id!==product||!lot.cells.some(p=>p.pose[5]!==false))continue;
        const X=x+c*lot.u,Y=y+d*lot.u;
        const a=X+1.472*d,h=Y-1.472*c;
        const cost=(main?0:25)+2.7*abs(lot.row-3)+hypot(a-px,h-py);
        if(cost>=score||!s.walkable(a,h,b,.255))continue;
        score=cost;
        best={f,i,product,place,row:lot.row+1,
          focus:{x:X+.509*d,y:Y-.509*c,z:lot.z+.106},
          destination:{x:a,y:h,z:b},
          strip:[X+.597*d,Y-.597*c,lot.z-.017,rack.a,1]};
      }
    }
    return best;
  }
  function hint(s,mark){
    const p=s.viewer,dx=mark.focus.x-p.x,dy=mark.focus.y-p.y;
    const yaw=atan2(dx,dy)-p.yaw;
    const delta=atan2(sin(yaw),cos(yaw));
    if(abs(delta)>.347)return delta>0?'向右看':'向左看';
    const pitch=atan2(mark.focus.z-p.z-1.66,hypot(dx,dy))-p.pitch;
    if(abs(pitch)>.115&&mark.row)return pitch>0?'抬头看货架':'低头看货架';
    return '对准黄色标记取货';
  }
  function frame(s,z){
    const poses=[];
    s.part(z,m=>{
      for(const d of [-1,1])for(const h of [-1,1]){
        for(const [color,y,extra]of [['lit:2b231d',0,.006],['lit:ffd13f',-.002,0]]){
          m.box(color,d*.107,y,h*.045-.004-extra*.5,.041+extra,.002,.008+extra);
          m.box(color,d*.123,y,h*.037-.013-extra*.5,.008+extra,.002,.026+extra);
        }
      }
    },poses,10).moving=true;
    s.update(()=>{
      poses.length=0;
      const pin=s.guidePin;
      if(!pin?.product||s.merch?.active||document.getElementById?.('hud')?.hidden)return;
      if(!s.market.left(pin.product)){
        s.guidePin=null;
        s.manager.notify(item(pin.product).name+'正在补货，已取消标记','shopping');
      }else poses.push(pin.strip);
    });
  }
  api.marketGuide={locate,hint,frame,rows};
  api.marketDirectory=function({scene,el,selected,paint}){
    const button=el('findGoods'),sheet=el('marketPlan'),canvas=el('floorCanvas');
    const grid=el('marketList'),back=el('marketBack');
    let priorTip;
    function close(focus=false){
      if(sheet.hidden)return;
      sheet.hidden=true;canvas.hidden=false;
      grid.replaceChildren();
      button.setAttribute('aria-expanded','false');
      button.textContent='找商品';
      el('floorTip').textContent=priorTip;
      if(focus)button.focus({preventScroll:true});
    }
    function open(){
      const s=scene(),q=s.market;
      if(!q)return;
      button.setAttribute('aria-expanded','true');button.textContent='楼层图';
      sheet.hidden=false;canvas.hidden=true;
      priorTip=el('floorTip').textContent;
      el('floorTip').textContent='选择商品后按 M 关闭地图，沿线到黄色标记处。再次选择可取消。';
      const price=n=>'¥'+n.toFixed(2);
      el('marketQuote').textContent=q.discount()+'　合计 '+price(q.total());
      // Copy the exact sleeve of each product from the live site atlas.
      function card(id){
        const {pack,name}=item(id);
        const a=document.createElement('button'),art=document.createElement('canvas');
        const title=document.createElement('strong'),cost=document.createElement('small');
        const at=s.atlas.panels.get(pack==null?'wrap'+id:'pack'+pack);
        art.width=at.w;art.height=at.h;
        art.setAttribute('aria-hidden','true');
        art.getContext('2d').drawImage(s.atlas.canvas,at.x,at.y,at.w,at.h,0,0,at.w,at.h);
        const mark=s.guidePin?.product===id,held=q.cart?.[id]||0;
        const pin=locate(s,id);
        a.dataset.product=id;a.disabled=!pin&&!mark;
        a.setAttribute('aria-pressed',String(mark));
        a.setAttribute('aria-label',name+'，'+(pin?price(q.price(id))+'，'+pin.place:'补货中')+
          (held?'，篮中 '+held+' 件':'')+'，'+(mark?'取消标记':'在楼层图上标记'));
        title.textContent=name;cost.textContent=pin?price(q.price(id)):'补货中';
        a.append(art,title,cost);
        if(held||mark){
          const tag=document.createElement('b');
          tag.textContent=mark?'✓':'×'+held;
          a.append(tag);
        }
        a.onclick=()=>{
          close(true);
          s.guidePin=mark?null:pin;
          selected();
          if(!mark)el('floorPlaces').children[pin.i].scrollIntoView({block:'nearest',inline:'nearest'});
        };
        return a;
      }
      const group=(name,ids)=>{
        const head=document.createElement('h4');
        head.textContent=name;
        grid.append(head,...ids.map(card));
      };
      group('早餐与冷柜',rows.slice(0,3).flatMap(r=>r[1]));
      group('零食架',rows[3][1]);group('饮料架',rows[4][1]);
      grid.scrollTop=0;
      (grid.querySelector('button[aria-pressed=true]')||grid.querySelector('button:enabled')||back).focus();
    }
    button.onclick=()=>{if(sheet.hidden)open();else back.click()};
    back.onclick=()=>{close(true);paint()};
    grid.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      const buttons=[...grid.querySelectorAll('button')],i=buttons.indexOf(e.target);
      const width=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-width,ArrowDown:width}[e.key];
      for(let j=i+step;j>=0&&j<buttons.length;j+=step){
        if(!buttons[j].disabled){buttons[j].focus();break}
      }
    };
    function update(){
      button.hidden=!scene()?.market;
      return !sheet.hidden;
    }
    return {open,close,update};
  };
})();
