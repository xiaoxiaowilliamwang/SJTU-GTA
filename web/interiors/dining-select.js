// The gallery line is provisional until the player confirms a scanned
// tray. Its bill and the downstairs queue use the same two inventory items.
'use strict';
(() => {
  const api=window.SJTUInteriors,{foodArt:A}=api;
  const {hypot}=Math;
  const counter=[-7.312,-4.238,-1.164,1.91,4.984,9.182];
  const y=23.637;
  api.diningBuffet=function(s,z,f,dropOff){
    const {manager,cafe}=s,{world}=manager.state;
    const items=WorldConfig.items;
    const note=message=>manager.notify(message,'buffet');
    const q=cafe.buffet={active:false,self:true,item:null,sweet:false,flavor:0,
      onPad:false,read:false,elapsed:0,pad:[counter[4]-.032,23.97,f+.991,0]};
    const price=id=>world?'¥'+world.progress.price('canteen',id):'';
    const cost=()=>price(q.item);
    const sound=()=>manager.audio?.tray?.();
    const bar=api.diningBar(s,z,f,q,counter,price);
    dropOff(counter[5],y,f,bar.deposit);
    function refresh(){
      bar.stock();
      s.atlas.repaint('bill');
    }
    function reset(){
      q.active=q.onPad=q.read=q.sweet=false;
      q.flavor=q.elapsed=0;q.item=null;
      refresh();
    }
    function cancel(){
      if(!q.active)return;
      reset();sound();note(world?'自选餐盘已放回 · 未扣款':'已放回自选餐盘');
    }
    function pick(){
      if(q.active){cancel();return}
      q.active=true;
      refresh();sound();note('沿餐台向右走 · 选一份主菜和配汤');
    }
    function serve(item){
      if(q.item===item)q.item=null;
      else q.item=item;
      refresh();sound();
      note(q.item?items[item].name+' '+cost()+' · 右侧选配汤或结算':'已放回主菜');
    }
    function side(){
      const choice=(q.sweet?q.flavor+2:1)%(A.sweets.length+1);
      q.sweet=choice>0;q.flavor=Math.max(0,choice-1);
      refresh();sound();
      note('配碗 · '+(q.sweet?A.sweets[q.flavor]:'热汤'));
    }
    function withdraw(){
      q.onPad=q.read=false;q.elapsed=0;
      refresh();sound();note('已拿回餐盘 · 可以重新选菜');
    }
    function till(){
      if(!q.item){note('先到左边的餐台选一份主菜');return}
      if(!q.onPad){
        q.onPad=true;q.read=false;q.elapsed=0;
        sound();refresh();return;
      }
      if(!q.read){withdraw();return}
      if(world&&!world.progress.buy('canteen',q.item))return;
      const {item,sweet,flavor}=q;
      reset();
      world?.interactions.arrived('canteen');
      cafe.serve(item,{sweet,flavor});
      note(world?'自选结算成功 · 请找空座用餐':'已取餐 · 请找空座用餐');
    }
    const here=()=>!s.seated&&s.inside&&cafe.tray.stage==='none'&&Math.abs(s.viewer.z-f)<.19;
    function station(i,label,run,extra){
      const active=()=>here()&&(!q.onPad||i===4);
      s.action({x:counter[i],y,z:f+1.071,hands:true,r:1.898,priority:1.13,aimed:true,facing:.08,
        enabled:active,
        label:()=>i&&!q.active?'先到左端取自选餐盘':label(),
        run(){
          if(!active())return;
          if(i&&!q.active){note('面向餐台 · 到最左侧领取红托盘');return}
          run();
        },
        get extra(){
          if(!q.active||!extra)return null;
          if(q.onPad)return q.read?{label:'拿回餐盘 · 改选',run:withdraw}:null;
          return {label:'放回整盘 · 取消',run:cancel};
        }});
    }
    station(0,()=>q.active?'放回整盘 · 取消自选':'取自选餐盘 · 米饭和热汤',pick,false);
    for(const [i,id]of ['meal','feast'].entries()){
      const dish=i?'双荤加蛋':'一荤两素';
      station(i+1,()=>q.item===id?'放回'+dish:(q.item?'换成':'取')+dish+' '+price(id),()=>serve(id),true);
    }
    station(3,()=>!q.sweet?'换配红豆粥':q.flavor===A.sweets.length-1?'换回热汤':'换配'+A.sweets[q.flavor+1],side,true);
    station(4,()=>!q.item?'查看结算说明':!q.onPad?'放下餐盘 · 识别菜品':
      !q.read?'识别中 · 拿回餐盘':world?'确认结算 · '+cost():'确认取餐 · '+items[q.item].name,till,true);
    // A provisional tray cannot be eaten, packed, traded or saved as paid.
    for(const chair of s.seats){
      const enabled=chair.action.enabled;
      chair.action.enabled=()=>!q.active&&enabled();
    }
    refresh();
    s.update((dt,p)=>{
      if(!q.active)return;
      if(!here()||!manager.state.hp||p.y<13.884){cancel();return}
      if(!q.onPad)return;
      if(hypot(p.x-counter[4],p.y-y)>2.031){withdraw();return}
      if(q.read)return;
      q.elapsed+=dt;
      if(q.elapsed>=(manager.reducedMotion?.17:.856)){
        q.read=true;
        manager.audio?.scan?.();
        refresh();
      }
    });
  };
})();
