// 上海教育超市交大二店. The x axis runs along the eastern awning of
// street10.westmart, the y axis runs into the original school shop.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2;
  const trim='metal:393c39',metal='metal:b6b6a7',oak='oak:b68b57',white='f1ece1';
  const b=.098,ceiling=3.771;
  const bays=[-3,-2,-1,1,2,3].map(i=>25*i/7);
  function leaf(m,w){
    F.glassDoor(m,w);
    api.shopBand(m,w);
    m.box('metal:766555',w/2,0,.035,w,.091,.096);
  }
  function front(s,z){
    const door=s.door(z,'教育超市',[
      [-1.418,-.145,1.413,0,H],[1.418,-.145,1.413,PI,-H]],b,leaf);
    s.market.door=door;
    s.solid(-7.04,.018,11.218,.272,b,3.24);
    s.solid(7.04,.018,11.218,.272,b,3.24);
    s.solid(-8.274,-.514,2.758,.845,.072,2.084);
    s.platform(-1.544,-1.791,1.544,.147,b,false);
    s.part(z,m=>{
      m.box(white,0,.045,3.104,24.926,.17,.68);
      m.box('metal:5c4844',0,-.091,3.055,2.942,.241,.091);
      m.box('metal:5d6261',0,-.051,.084,2.927,.526,.036);
      F.glazing(m,0,-.152,2.597,2.869,.497,3,0,0);
      for(const k of [-1,1]){
        const u=k*7.021;
        m.box('stone:ede4d1',u,.023,b,11.095,.156,.665-b);
        m.box('stone:dbd1b8',u,.138,.622,11.128,.276,.075);
        m.box('marble:6a5944',u,.114,b,11.156,.061,.136);
        m.box('metal:745e50',k*1.451,-.112,b,.089,.277,3.065);
        m.box('stone:c2b6a6',k*1.786,.078,.661,.672,.187,2.519);
      }
      for(const x of bays){
        F.glazing(m,x,-.061,.651,2.846,2.479,2,0,.502,'exposed');
        m.box(white,x+Math.sign(x)*1.781,.069,.637,.754,.22,2.516);
        m.box('metal:525e57',x,-.017,.662,2.947,.242,.066);
        m.box('metal:929487',x,.06,.786,2.943,.044,.029);
      }
      m.box('rubber:303739',0,1.156,b+.002,2.774,2.035,.012);
      for(let j=0;j<32;j++)m.box('fabric:406e64',0,.206+j*.061,b+.014,2.716,.042,.004);
      F.suspended(m,'westExit',0,.368,2.56,1.465,.48,PI,ceiling);
      // A small plaque bridges the glazing bars above the doorway.
      // The inward facing exit pointer stays suspended over the mat.
      m.box('metal:43463e',0,-.223,2.665,1.176,.039,.382);
      m.box('metal:abb39f',0,-.244,2.671,1.155,.012,.368);
      api.shopPlate(m,0,-.252,2.682,1.131,.346);
      for(const x of [-.478,.478])for(const height of [2.695,3.003])
        m.rod(metal,[x,-.25,height],[x,-.257,height],.006,8);
    });
    // Preserve quick purchases outside the shop at the old map marker.
    const x=-2.419,y=-.665;
    s.solid(x,y,.866,.69,.075,1.625);
    s.part(s.exterior,m=>{
      m.slab('metal:1f5f53',x,y,.074,.829,.638,1.851,.062);
      m.slab('metal:bec1ae',x,y-.346,.117,.776,.126,1.775,.053);
      m.box(trim,x,y-.428,.463,.616,.073,.244);
      m.box('metal:978875',x,y-.479,.456,.646,.159,.046);
      m.box('122b34',x,y-.412,1.024,.617,.059,.591);
      m.sign('quick',x,y-.447,1.307,.573,.19,0,true);
      api.shopPlate(m,x,y-.447,1.081,.544,.187);
      for(const k of [-1,1]){
        const side=x+.417*k;
        m.box('metal:185346',side,y,.164,.016,.462,1.589);
        m.sign('quick',side+.01*k,y,1.417,.437,.142,k*H);
        m.box('metal:194940',side+.009*k,y,.284,.008,.362,.277);
        for(let i=0;i<14;i++)m.box('metal:112e2b',side+.015*k,y,.305+i*.017,.006,.328,.009);
        for(const u of [-.208,.208])for(const z of [.211,1.709])m.rod(metal,[side,y+u,z],[side+.013*k,y+u,z],.008,7);
      }
      m.box(trim,x+.11,y-.453,.872,.301,.146,.093);
      m.box('lit:b5e5ac',x+.111,y-.529,.922,.244,.021,.021);
      m.box('light:fdf3d6',x,y-.398,1.781,.785,.052,.054);
      for(let i=-3;i<=3;i++){
        const U=i*3.427;
        m.box('metal:275850',U,-.833,3.123,2.142,.114,.083);
        m.box('light:ffffdf',U,-.848,3.107,2.064,.088,.037);
      }
    });
    for(const u of [-8.6,-4.46,0,4.51,8.73])s.illuminate(u,-1.194,2.774,4.689);
    s.action({x:x+.243,y:y-.604,z:1.261,r:2.651,facing:-.925,
      enabled:()=>!s.inside,label:()=>s.manager.state.world?'门口快购 · 教育超市':'查看店内商品',
      run(){
        const {world}=s.manager.state;
        if(world)world.hud.openShop('market');
        else s.manager.notify('进门取购物篮 · 面包、饭团、零食和饮料');
      }});
  }
  function shell(s,z){
    s.platform(-12.403,-.069,12.403,10.59,b);
    for(const k of [-1,1])s.solid(k*12.411,5.233,.207,10.781,b,ceiling);
    s.solid(0,10.552,24.96,.17,b,ceiling);
    s.part(z,m=>{
      m.box('inlay:f1e8d2',0,5.29,b-.119,24.893,10.722,.119);
      m.box(white,0,5.258,ceiling,24.967,10.795,.171);
      for(const k of [-1,1]){
        m.box('e6e0ca',12.418*k,5.308,b,.208,10.592,ceiling-b);
        m.box(oak,12.303*k,5.324,b,.053,10.555,.17);
      }
      m.box('e0e3d5',0,10.571,b,24.714,.169,ceiling-b);
      m.box(oak,0,10.463,b,24.757,.086,.208);
      for(const k of [-1,1]){
        m.sign('orchard',k*6.147,10.441,2.236,12.277,1.491);
        m.sign('orchard',k*12.279,5.243,2.236,10.435,1.491,-k*H);
        m.box('oak:9d6032',k*12.269,5.243,2.184,.106,10.54,.078);
      }
      m.box(oak,0,10.388,2.186,24.592,.092,.076);
      for(let i=0;i<=36;i++)m.box('d6d3c5',-12.303+i*.683,5.356,ceiling-.008,.017,10.425,.014);
      for(let j=0;j<=14;j++)m.box('d6d3c5',0,.526+j*.671,ceiling-.008,24.673,.017,.014);
    });
    const tracks=[],lamps=[],vents=[];
    const [origin,start,step,pitch]=z.ceiling.grid;
    const [last,rows]=z.ceiling.limits;
    for(let i=0;i<=last;i++){
      const x=origin+step*i;
      tracks.push([x,5.208,ceiling-.063]);
      for(let j=0;j<=rows;j++)lamps.push([x,start+j*pitch,z.ceiling.z]);
    }
    for(const x of [-8,0,8])vents.push([x,5.369,ceiling-.143]);
    s.part(z,m=>{
      for(const u of [-.125,.125]){
        m.box(trim,u,0,0,.039,10.395,.041);
        m.box('metal:151919',u,0,-.005,.018,10.397,.009);
        for(let j=-2;j<=2;j++)m.box('metal:626863',u,2.22*j,.016,.066,.129,.047);
      }
    },tracks,49);
    s.part(z,m=>{
      m.slab('metal:384041',0,0,.036,.303,.246,.062,.021);
      m.post('metal:272e2c',0,0,.009,.122,.051,22);
      m.post('metal:b4b3aa',0,0,.006,.109,.017,22);
      m.post('light:fffae8',0,0,0,z.ceiling.limits[2],.014,22);
    },lamps,41);
    s.part(z,m=>{
      m.box('dedcd1',0,0,0,1.338,1.338,.142);
      m.box('827d71',0,0,-.008,1.131,1.131,.019);
      m.box('perforated:c8c4b7',0,0,-.017,.883,.883,.034);
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        const a=H*j,r=.479+.025*i;
        m.box('metal:b2ae9f',r*cos(a),r*sin(a),-.032,.019,.936,.047,a);
      }
    },vents,35);
  }
  function store(s){
    const {world}=s.manager.state,progress=world?.progress;
    const conf=WorldConfig.shops.market;
    const cart=progress?.data.cart;
    const market=s.market={
      cart:cart?.site==='market'?cart.items:null,receipt:null,capacity:conf.capacity,
      sold:Object.fromEntries(conf.items.map(id=>[id,0])),products:{},reservations:{},
      price:id=>world?progress.price('market',id):WorldConfig.items[id].price,
      discount(){
        const rate=progress?.discount()??1;
        return rate<1?'声望优惠 '+(rate*10)+' 折':'原价';
      },
      left(id){
        return (this.aisle?.catalog[id]?.length??this.capacity)-this.sold[id]-(this.cart?.[id]||0)-(this.reservations[id]||0);
      },
      total(){
        if(!this.cart)return 0;
        if(progress)return progress.quoteBasket(this.cart)||0;
        return Object.entries(this.cart).reduce((cost,[id,n])=>cost+n*this.price(id),0);
      },
      count(){
        return Object.values(this.cart||{}).reduce((x,y)=>x+y,0);
      }
    };
    return market;
  }
  function build(s){
    const shop=s.zone([-12.436,-.071,12.434,10.631],b,{height:ceiling-b,
      ceiling:{grid:[-10.105,1.038,4.042,1.214],limits:[5,7,.096,0],z:ceiling-.144},
      opening:[0,-1,.04,.971],span:[-11.87,11.87,b+.412,3.244]});
    s.shop='market';
    s.rooms={shop};
    store(s);api.marketArt.signs(s);
    shell(s,shop);front(s,shop);
    api.marketShelves(s,shop,b);
    api.marketCounters(s,shop,b);
    api.marketService(s,shop,b);
    api.marketVending(s);
    api.marketWindow(s,shop);
    api.marketStreet(s);
    api.marketPeople(s,shop,b);
    api.people.simulation(s);
    api.glazing(s,[[0,-.074,0,-1,25,3.4,16]]);
    s.mirrorLevel=p=>p.z<b+.39?b:0;
  }
  api.register({id:'market',entry:['w279495029',0,-5.13,0,.103],title:'上海教育超市 · 交大二店',
    origin:[-174.87052434851887,-241.390232879079,1.7974063267948965],
    sign:[0,-.226,4.231,6.58,1.669,.91],height:5.52,radius:22,focus:[0,4.16],
    cover:[[-12.52,-.22,12.52,10.711,5.53],[-12.52,-1.215,12.52,-.166,3.38]],
    cuts:[[-1.481,-.376,.089,1.481,.227,3.124],[-9.69,-1.04,.078,-6.918,-.294,2.125],
      ...bays.map(x=>[x-1.42,-.275,.682,x+1.42,.221,3.136])],build});
})();
