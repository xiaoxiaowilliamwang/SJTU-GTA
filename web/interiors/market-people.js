// Other students use the end of the same counter. Their purchases and the
// clerk's restocking change actual shelf counts without spending player cash.
'use strict';
(() => {
  const api=window.SJTUInteriors,{people:P}=api,{PI,sin,cos,hypot}=Math;
  function stockRoom(s,z,b){
    const q=s.market;
    const store=P.person(s,{x:-5.948,y:8.74,z:b,yaw:0,variant:2,color:'#19705c'});
    q.clerk=store;
    const cartons=[];
    s.part(z,m=>{
      m.box('paper:ae8354',0,0,0,.406,.316,.27);
      m.box('ccaa76',0,0,.268,.069,.313,.008);
      m.box('c2a076',0,-.159,.01,.069,.011,.262);
      m.sign('supply',0,-.166,.074,.277,.081);
    },cartons,15).moving=true;
    const center=[-5.946,8.739];
    store.job=null;
    // Each box carries a maximum of six new shelf articles. Work the
    // oldest paid line first and finish that carton in the aisles before
    // returning for the next one. Alternate with drinks and bakery trips.
    let lastAisle=false;
    function home(path=[]){
      store.job=null;
      P.route(store,[...path,center],()=>{
        store.yaw=0;
        P.wait(store,2.96,restock);
      });
    }
    function rounds(remaining){
      if(!remaining||!q.aisle.paid.length){home();return}
      const id=q.aisle.paid[0].lot.id;
      const target=q.aisle.target(id);
      store.job=id;
      P.route(store,[target.walk],()=>{
        store.yaw=Math.atan2(target.x-store.x,target.y-store.y);
        P.wait(store,1.524,()=>{
          const count=q.aisle.unload(target.lot,remaining);
          rounds(remaining-count);
        });
      });
    }
    function restock(){
      const id=Object.keys(q.sold).filter(key=>q.sold[key]>0&&!q.aisle.catalog[key])
        .sort((a,b)=>q.sold[b]-q.sold[a])[0];
      if(q.aisle.paid.length&&(!lastAisle||!id)){
        lastAisle=true;
        rounds(Math.min(6,q.aisle.paid.length));
        return;
      }
      if(!id){P.wait(store,2.41,restock);return}
      lastAisle=false;
      const {x,shutter}=q.pickups.find(a=>a.id===id);
      const side=Math.sign(x);
      const path=shutter?[[x+.441*side,8.739,null,true]]:
        [[-5.959,3.103],[x+side*.635,3.103,null,true]];
      store.job=id;
      P.route(store,path,()=>{
        store.yaw=Math.atan2(x-store.x,(shutter?9.561:3.937)-store.y);
        if(shutter)shutter.slide();
        P.wait(store,1.524,()=>{
          q.sold[id]=0;
          s.atlas.repaint('label'+id);
          home(path.slice(0,-1).reverse());
        });
      });
    }
    P.wait(store,5.189,restock);
    s.update(()=>{
      cartons.length=0;
      if(store.job)cartons.push([store.x+.363*sin(store.yaw),store.y+.363*cos(store.yaw),store.z+1.011,-store.yaw]);
    });
  }
  function customers(s,z,b){
    const q=s.market;
    const door=q.door;
    const line=q.line=[],visitors=q.customers=[];
    q.checkouts=0;
    const pool=[['bread',-5.904,4.939,5.65],['rice',6.176,6.675,10.2],['bread',-10.229,6.663,19.811]];
    function choose(n){
      const sign=Math.sign(n.aisle),id=n.preferred,source=q.pickups.find(a=>a.id===id);
      P.route(n,[[n.aisle,3.017],[source.x+.843*sign,3.16,null,true]],()=>{
        n.yaw=Math.atan2(source.x-n.x,3.946-n.y);
        P.wait(n,2.301,()=>{
          if(q.left(id)<1){
            P.route(n,[[n.aisle,3.283],[n.aisle,n.shelf]],()=>P.wait(n,4.5,()=>choose(n)));
            return;
          }
          q.reservations[id]=(q.reservations[id]||0)+1;
          n.cart={[id]:1};
          s.atlas.repaint('label'+id);
          join(n);
        });
      });
    }
    function join(n){
      if(line.length>1||q.scan?.lane===1){P.wait(n,2.75,()=>join(n));return}
      const x=5.659+line.length*1.511;
      line.push(n);
      P.route(n,[[n.x,n.x<0?2.062:2.295],[x,2.579]],()=>{n.yaw=PI});
    }
    function pay(n){
      line.shift();
      const id=n.preferred;
      q.checkouts++;
      q.reservations[id]--;q.sold[id]++;
      n.cart=null;n.paid=true;
      if(line.length)P.route(line[0],[[5.659,2.577]],()=>{line[0].yaw=PI});
      // Leave along the awning. Separate dwell points and the return
      // path keep successive shoppers from targeting an occupied spot.
      const stop=2.119+1.213*n.variant;
      P.route(n,[[.517,2.274],[.595,-1.899,door],[.586,-3.136],[stop,-3.21],[stop,-4.233]],()=>{
        P.wait(n,5.9+2*n.variant,()=>{
          n.paid=false;
          P.route(n,[[stop,-5.183],[-.589,-5.143],[-.581,-1.883],[-.583,1.714,door],[-.602,2.901],
            [n.aisle,2.969],[n.aisle,n.shelf]],()=>{
            n.yaw=PI*.5;
            P.wait(n,n.delay,()=>choose(n));
          });
        });
      });
    }
    for(const [i,[id,x,y,t]]of pool.entries()){
      const actor=P.person(s,{x,y,z:b,yaw:PI*.5,aisle:x,preferred:id,shelf:y,delay:t,variant:i+1});
      visitors.push(actor);
      P.wait(actor,t,()=>choose(actor));
    }
    // Two customers browse side shelves without blocking the main route.
    P.person(s,{x:10.189,y:5.894,z:b,yaw:PI*.5,variant:1,color:'#9a5546'});
    P.person(s,{x:-9.971,y:8.803,z:b,yaw:0,variant:2,color:'#568283'});
    const smallBags=[];
    s.part(z,m=>{
      m.slab('paper:e0c493',0,0,0,.256,.162,.236,.016);
      m.sign('supply',0,-.082,.071,.227,.066);
      for(const d of [-1,1]){
        m.rod('654a28',[d*.061,0,.206],[0,0,.337],.006,5);
      }
    },smallBags,16).moving=true;
    s.update(dt=>{
      const first=line[0];
      if(first?.phase==='idle'&&q.scan?.lane!==1){
        if(!q.express){
          q.express={item:first.preferred,age:0,paid:false,reach:0};
          s.atlas.repaint('till2');
        }
        const order=q.express,lane=q.second;
        order.age+=dt;
        const t=Math.min(1,order.age/1.736);
        const sweep=Math.max(0,Math.min(1,(t-.167)/.477));
        order.reach=Math.sin(sweep*PI);
        q.expressLaser[5]=sweep>0&&sweep<1;
        q.expressLaser[1]=1.348+.283*sweep;
        if(!order.paid&&t>.656){
          order.paid=true;
          s.atlas.repaint('till2');
          if(hypot(s.viewer.x-lane.reader,s.viewer.y-1.5)<4.5)s.manager.audio?.scan?.();
        }
        if(t===1){
          pay(first);q.express=null;
          s.atlas.repaint('till2');
        }else{
          const x=lane.reader-.343*(1-sweep)+.359*sweep;
          q.products[order.item].push([x,1.539,b+.999+.047*order.reach,PI]);
        }
      }
      smallBags.length=0;
      for(const n of visitors){
        const c=cos(n.yaw),t=sin(n.yaw);
        if(n.paid)smallBags.push([n.x+.313*c+.084*t,n.y-.313*t+.084*c,n.z+.479,-n.yaw]);
        if(n.cart)q.basket(n.x+.398*t,n.y+.398*c,n.z+.7,-n.yaw,n===first&&q.express?{}:n.cart);
      }
    });
  }
  api.marketPeople=(s,z,b)=>{
    api.marketRoute(s,b);
    stockRoom(s,z,b);
    customers(s,z,b);
  };
})();
