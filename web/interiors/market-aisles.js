// Students can shop from the same facing that they are looking at.
// Keep references to the actual instance transforms. Replacing one package
// changes both LODs together, without rebuilding the fixture or the scene.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {cos,sin,abs,min,max,round,tan}=Math;
  api.marketAisles=function(s){
    const q=s.market,items=WorldConfig.items;
    const faces=[],held=[],paid=[],catalog=Object.create(null);
    function face(x,y,a,b,step,n){
      const c=cos(a),d=sin(a);
      const rack={x,y,a,c,d,b,step,n,groups:[]};
      faces.push(rack);
      return (pack,row,start,end)=>{
        const id=api.marketPack.sku[pack];
        if(!id)return;
        const u=(start+end-n)*.5*step;
        const z=b+.191+row*.321;
        const lot={id,rack,pack,row,start,end,u,z,cells:[]};
        rack.groups.push(lot);
        const index=catalog[id]??=[];
        return (pose,i,rear)=>{
          const item={lot,i,rear,pose,index:index.length};
          index.push(item);lot.cells.push(item);
        };
      };
    }
    // Intersect the actual line of sight with the outer row, then use
    // the front safety rail as the arm-reach test. Shallow viewing angles
    // cannot reach around a solid end panel or through the centre back.
    function aim(rack,p){
      const {x,y,c,d,b,n,step,groups}=rack;
      const u=(p.x-x)*c+(p.y-y)*d,v=(p.x-x)*d-(p.y-y)*c;
      if(v<.602||v>2.394||abs(u)>3.67)return;
      const fx=sin(p.yaw),fy=cos(p.yaw);
      const du=fx*c+fy*d,dv=fx*d-fy*c;
      if(dv>-.274)return;
      const front=(.602-v)/dv;
      if(front>1.81||abs(u+front*du)>1.802)return;
      const slope=tan(p.pitch);
      const t=(.509-v)/dv;
      const U=u+t*du,H=p.z+1.66+t*slope-b;
      if(H<.096||H>1.822||abs(U)>1.799)return;
      const i=min(n-1,max(0,round(U/step+(n-1)*.5)));
      const row=min(4,max(0,Math.floor((H-.14)/.321)));
      const lot=groups.find(group=>group.row===row&&i>=group.start&&i<group.end);
      if(!lot)return;
      return {x:p.x+front*fx,y:p.y+front*fy,z:lot.z+.105,lot,i};
    }
    function select(hit){
      const {lot,i}=hit;
      let best=Infinity,slot;
      for(const item of lot.cells){
        if(item.pose[5]===false)continue;
        const cost=abs(item.i-i)+(item.rear?.31:0);
        if(cost<best){slot=item;best=cost}
      }
      return slot;
    }
    function bind(add,remove){
      for(const rack of faces){
        if(!rack.groups.length)continue;
        let target;
        const current=()=>target.lot.id;
        const secondary={
          label:()=>q.cart?.[current()]?'放回'+items[current()].name+' · 篮中 '+q.cart[current()]+' 件':'查看商品',
          run(){
            const id=current();
            if(q.cart?.[id]){remove(id);return}
            const slot=select(target);
            if(slot)s.merch.begin(slot,add);
            else s.manager.notify('这格已空 · 试试旁边的货架','shopping');
          }
        };
        s.action({rack,hands:true,r:1.788,priority:.26,aimed:true,facing:.84,
          hit(p){
            if(!s.inside||q.scan)return;
            target=aim(rack,p);return target;
          },
          get z(){return target?.z??rack.b+1.154},
          get id(){return target?.lot.id},
          label(){
            const id=current(),name=items[id].name;
            return !select(target)?name+' · 这格已空':'拿取'+name+' · ¥'+q.price(id).toFixed(2);
          },
          run(){
            const slot=select(target);
            if(!slot){s.manager.notify('这格已空 · 试试旁边的货架');return}
            add(current(),slot);
          },extra:secondary});
      }
    }
    function take(id,slot){
      if(!catalog[id])return true;
      if(!slot||slot.lot.id!==id||slot.pose[5]===false)return false;
      slot.pose[5]=false;held.push(slot);
      return true;
    }
    function restore(id,index){
      if(!catalog[id])return;
      const list=catalog[id];
      const slot=list[index];
      take(id,slot&&slot.pose[5]!==false?slot:list.find(x=>x.pose[5]!==false));
    }
    function giveBack(id){
      for(let i=held.length-1;i>=0;i--){
        if(held[i].lot.id!==id)continue;
        held[i].pose[5]=true;held.splice(i,1);
        return;
      }
    }
    function settle(){paid.push(...held.splice(0))}
    function cancel(){for(const slot of held.splice(0))slot.pose[5]=true}
    function unload(lot,limit){
      let n=0;
      for(let i=0;i<paid.length&&n<limit;i++){
        const slot=paid[i];
        if(slot.lot!==lot)continue;
        slot.pose[5]=true;paid.splice(i--,1);
        n++;q.sold[lot.id]--;
      }
      return n;
    }
    function target(id){
      const lot=paid.find(cell=>cell.lot.id===id)?.lot;
      if(!lot)return;
      const {u,rack:{x,y,c,d}}=lot;
      const X=x+c*u,Y=y+d*u;
      const tx=max(-10.796,min(10.796,X+1.298*d)),ty=Y-1.298*c;
      return {x:X,y:Y,walk:[tx,ty,null,true],lot};
    }
    return {face,faces,bind,catalog,held,paid,restore,take,giveBack,settle,cancel,target,unload};
  };
})();
