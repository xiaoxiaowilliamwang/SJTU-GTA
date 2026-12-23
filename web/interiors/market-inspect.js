// One dynamic back label, shared across the packages currently on display.
// Only the examined article leaves the stock pose. No sale until checkout.
'use strict';
(() => {
  const api=window.SJTUInteriors,{background,text}=api.art;
  const {PI,sin,cos,tan,hypot,min,max,atan}=Math;
  const {fresh}=api.marketFresh;
  const facts={
    blacktea:['450 mL','红 茶 · 微 甜'],oats:['160 g','燕 麦 · 原 粒'],
    matcha:['86 g','抹 茶 · 薄 脆'],chestnut:['96 g','栗 蓉 · 酥 皮'],
    nuts:['25 g','腰 果 · 核 桃'],yogurt:['200 g','原 味 · 乳 香'],
    coffee:['250 mL','深 焙 · 无 糖'],peach:['450 mL','白 桃 · 红 茶'],
    latte:['250 mL','鲜 奶 · 咖 啡'],berry:['200 g','蓝 莓 · 果 粒'],
    cracker:['80 g','大 米 · 海 盐'],nori:['32 g','芝 麻 · 海 苔']
  };
  function back(s,id,c,w,h){
    background(c,w,h,'fff6dd');
    if(!id)return;
    const item=WorldConfig.items[id],q=s.market;
    const food=fresh[id];
    const [portion,note]=food?[food.portion,food.note]:facts[id];
    const height=food?.h??api.marketPack.stock[item.pack][2];
    const tone=food?api.marketArt.colors[id]:['174743','6c3925','355635','244067','6d3328','713541'][item.pack%6];
    const ink='2c312d';
    const box=(y,depth,color=tone)=>{c.fillStyle='#'+color;c.fillRect(19,y,w-38,depth)};
    const word=(str,y,size,color=ink,weight=600,width=280)=>text(c,str,w*.5,y,size,color,weight,'center',width);
    box(17,54);word('闵行 · 校园漫游',44,27,'fff5d5',650);
    word(item.name,116,54,tone,750,274);
    word(note,169,28);
    box(200,4);word('净含量   '+portion,231,29);
    word('¥ '+q.price(id).toFixed(2),289,58,'902c1a',800);
    if(s.manager.state.world){
      const health=item.hp?'生命 +'+item.hp+'  ':'';
      word(health+'能量 +'+item.energy,349,30,tone,700);
    }else word('游览体验 · 不扣款',349,26,tone);
    c.fillStyle='#282c2c';
    for(let i=0;i<53;i++)c.fillRect(56+i*5.1,382,1.5+sin(i*4.12+height)+i%2,37+4*(i%3));
    const code=food?101+WorldConfig.shops.market.items.indexOf(id):item.pack+1;
    word('SJTU   02   '+String(code).padStart(3,'0'),449,21,ink);
  }
  api.marketInspect=function(s,z){
    const {manager,market:q}=s;
    const hand=[],poses={},grips={};
    let pick,waiting,accept,initial,angle=0,goal=0,raised=0,focus=0;
    let tilt=0,elevation=0;
    const id=()=>pick?.lot.id;
    for(let i=1;i<=3;i++)s.atlas.add('peel'+i,44,48,(c,w,h)=>{
      background(c,w,h,i===1?'ae3624':'26372a');
      text(c,String(i),w/2,h/2,36,'fffceb',700,'center');
    });
    s.atlas.add('packDetails',378,478,(...args)=>back(s,id(),...args));
    s.atlas.add('packCover',355,475,(c,w,h)=>{
      if(!pick)return;
      if(fresh[id()])return api.marketFresh.paint(c,w,h,id());
      c.scale(w/142,h/190);api.marketPack.paint(c,142,190,pick.lot.pack);
    });
    const foreground=(build,poses)=>{
      const part=s.part(z,build,poses,2);
      part.moving=part.inHand=part.tiltable=true;
      if(poses===hand)part.contactFrame=true;
    };
    foreground(api.shoppingHand,hand);
    for(const key of Object.keys(q.aisle.catalog)){
      const {pack}=WorldConfig.items[key];
      poses[key]=[];
      foreground(m=>{api.inspectProduct(m,pack);grips[key]=api.palm.fit(m)},poses[key]);
    }
    for(const key of Object.keys(fresh)){
      poses[key]=[];
      foreground(m=>{api.marketFresh.build(m,key);grips[key]=api.palm.fit(m,fresh[key].taper)},poses[key]);
    }
    function close(shutter){
      if(!shutter||shutter.busy)return;
      shutter.open=shutter.pending=false;
    }
    function takeFresh(a,buy){
      const {id,x,y,shutter}=a;
      const pose=q.stock[id][q.left(id)-1];
      if(!pose){close(shutter);manager.notify(WorldConfig.items[id].name+'正在补货','shopping');return}
      const rack={x,y:y+.762,c:1,d:0};
      // Hold one article without purchasing it. Another shopper can
      // reserve any remaining items until we accept or put this one back.
      q.reservations[id]=(q.reservations[id]||0)+1;
      begin({pose,shutter,food:fresh[id],lot:{id,rack}},buy);
    }
    function inspect(a,buy){
      if(pick||waiting)return;
      if(!a.shutter){takeFresh(a,buy);return}
      initial={...s.viewer};waiting={a,buy,time:s.time};
      manager.stop?.({keepLook:true});manager.audio?.curtain?.();
      a.shutter.slide();
    }
    function begin(slot,buy){
      if(pick||!slot||slot.pose[5]===false)return;
      manager.stop?.({keepLook:true});
      initial={...s.viewer};pick=slot;accept=buy;
      pick.pose[5]=false;
      tilt=elevation=angle=goal=0;raised=s.time;
      s.atlas.repaint('packDetails');s.atlas.repaint('packCover');
      manager.audio?.page?.();
      document.body.classList.add('readingPack');
    }
    function cancel(){
      if(waiting){close(waiting.a.shutter);waiting=null;initial=null}
      if(!pick)return;
      if(pick.vendor)pick.vendor.cancel();
      else if(pick.food){
        q.reservations[id()]--;
        close(pick.shutter);
      }
      pick.pose[5]=true;
      poses[id()].length=hand.length=0;
      pick=accept=initial=null;focus=0;
      document.body.classList.remove('readingPack');
    }
    function add(){
      if(!pick)return;
      const slot=pick,buy=accept;
      cancel();buy(slot.lot.id,slot);
    }
    function toggle(){
      if(!pick)return;
      elevation=0;goal=PI*(Math.round(goal/PI)+1);
      manager.audio?.page?.();
      if(manager.reducedMotion){angle=goal;tilt=elevation}
    }
    function drag(dx,dy){
      goal+=dx*3.96;
      elevation=max(-.18,min(.79,elevation+dy*2.32));
      if(manager.reducedMotion){angle=goal;tilt=elevation}
    }
    function label(){return cos(goal)<0?'看正面':'看背面'}
    const choice={hands:true,inspect:true,run:add};
    const extra={label:'放回原处',run:cancel};
    function current(){
      if(waiting){
        const message=waiting.a.shutter.pending?'等候补货':'正在开柜';
        return {label:message+' · 取消查看',action:{hands:true},run:cancel};
      }
      const key=id();
      const cost='¥'+q.price(key).toFixed(2);
      const label=pick.vendor?(manager.state.world?'购买 · '+cost:'体验取货'):'入篮 · '+cost;
      return {label,action:choice,run:add,extra};
    }
    s.update((dt,p)=>{
      if(!pick&&!waiting)return;
      if((pick?.vendor?s.inside||manager.state.mode!=='walk':!s.inside)||!manager.state.hp||hypot(p.x-initial.x,p.y-initial.y,p.z-initial.z)>.16){
        cancel();return;
      }
      if(waiting){
        const {a,buy,time}=waiting;
        const door=a.shutter;
        if(absTurn(p.yaw-initial.yaw)>.63||s.time-time>5||(!door.open&&!door.pending)){
          cancel();return;
        }
        if(door.t===1){waiting=null;takeFresh(a,buy)}
        return;
      }
      if(pick.shutter&&s.time-raised<.21&&pick.shutter.t<.88){cancel();return}
      const response=1-Math.exp(-dt*19.6);
      angle+=(goal-angle)*response;tilt+=(elevation-tilt)*response;
    });
    function absTurn(a){return Math.abs(Math.atan2(sin(a),cos(a)))}
    // The hand and label are in the shop's local space. Pull the camera
    // towards the shoulder only when the shelf would cut through the object.
    const adjust=s.adjustView;
    s.adjustView=camera=>{
      adjust?.(camera);
      if(!pick)return;
      const key=id();
      const height=pick.food?.h??api.marketPack.stock[pick.lot.pack][2]*.66;
      const yaw=camera.yaw+s.site.origin[2];
      const f=sin(yaw),c=cos(yaw);
      const eye=s.site.local(camera.x,camera.y,camera.z);
      const D=.367,ratio=innerWidth/innerHeight;
      const span=max(.121,.089/ratio);
      const t=manager.reducedMotion?1:min(1,(s.time-raised)/.363);
      const ease=t*t*(3-2*t);
      // Level the close-up without changing the input pitch used for picking.
      camera.pitch=camera.pitch*(1-ease)-.046*ease;
      camera.fov+=(2*atan(span/(D-.047))-camera.fov)*ease;
      let draw=D;
      while(draw>.132&&!s.walkable(eye.x+f*draw,eye.y+c*draw,eye.z-.081,.105))draw-=.021;
      // Lift over the rail, then draw the pack back to the palm. Register
      // a back-row pack at its true depth before clearing the shelf edge.
      const [x,y,z,a,scale]=pick.pose;
      const {c:C,d:F}=pick.lot.rack;
      const smooth=f=>f*f*(3-2*f);
      const lift=smooth(min(1,t/.2));
      const out=smooth(min(1,max(0,(t-.18)/.352)));
      const bring=smooth(max(0,(t-.508)/.492));
      const size=1+(scale/(pick.food?.k??.66)-1)*(1-lift);
      const travel=out*(pick.vendor?.288:pick.shutter?.541:pick.food?.382:pick.rear?.506:.291);
      const rise=pick.vendor?.05:pick.shutter?.021:pick.food?.118:.061;
      // A player can drag from the very first frame. Hold the package
      // vertical until it has cleared the lift or wire shelf.
      const lean=tilt*bring;
      const pivot=.5*height*sin(lean);
      if(pick.vendor&&c>.035)draw=min(draw,max(.012,(-1.163-eye.y)/c-pivot));
      const shift=(D-draw)*ease;
      camera.x-=sin(camera.yaw)*shift;camera.y-=cos(camera.yaw)*shift;
      const u=draw+pivot;
      const X=(x+F*travel)*(1-bring)+(eye.x+f*u)*bring;
      const Y=(y-C*travel)*(1-bring)+(eye.y+c*u)*bring;
      const Z=(z+lift*rise)*(1-bring)+bring*(eye.z+D*tan(camera.pitch)-height*.517*cos(lean)+.009);
      const spin=angle*bring+Math.atan2(sin(a+yaw),cos(a+yaw))*(1-bring);
      const ct=cos(lean),st=sin(lean);
      const cr=cos(spin),sr=sin(spin);
      const roll=Math.atan2(st*cr,ct);
      const item=[X,Y,Z,Math.atan2(ct*sr,cr)-yaw,size];
      item.tilt=[Math.sqrt(max(0,1-st*st*sr*sr)),st*sr,cos(roll),sin(roll)];
      poses[key][0]=item;
      // The palm waits on this side of the wire. It does not enter
      // the rack with the product, even for a second-row package.
      const rack=pick.lot.rack;
      const fit=grips[key](spin);
      const offset=fit.offset*out;
      const hx=X+c*offset,hy=Y-f*offset;
      const v=(hx-rack.x)*F-(hy-rack.y)*C;
      const extra=pick.vendor?max(0,hy+1.139):max(0,.684+.093*(1-lift)-v);
      const grip=[hx+F*extra,hy-C*extra,Z-(1-out)*.063,-yaw];
      grip.surface=[.08+(fit.reach-.08)*bring,fit.slope*bring,0,0];
      grip.tilt=[1,0,ct,st];
      hand[0]=grip;
      focus=max(.135,((X-eye.x)*f+(Y-eye.y)*c+shift-pivot)*cos(camera.pitch)+
        (Z+height*size*.5*ct-eye.z)*sin(camera.pitch));
    };
    return {get focus(){return focus},get active(){return !!pick},get selected(){return id()},get angle(){return angle},get tilt(){return tilt},
      get pending(){return !!waiting},begin,inspect,cancel,current,toggle,label,drag};
  };
})();
