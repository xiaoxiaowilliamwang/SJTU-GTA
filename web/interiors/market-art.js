// Label and mural artwork for the west branch. Text and prices are redrawn
// on purchases and reputation changes, independent of the screen-space HUD.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background,plaque}}=api;
  const {cos,sin,PI}=Math;
  const colors={bread:'b75b1b',rice:'316553',water:'206889',redbull:'a43d28',milk:'236f82',tea:'40693b'};
  const green='16675e',cream='fdf7e4';
  function landscape(c,w,h){
    const rect=(x,y,W,D,hex)=>{c.fillStyle='#'+hex;c.fillRect(x,y,W,D)};
    const oval=(x,y,rx,ry,t,color)=>{
      c.fillStyle='#'+color;c.beginPath();c.ellipse(x,y,rx,ry,t,0,PI*2);c.fill();
    };
    background(c,w,h,'8fd1dd');
    for(let i=0;i<6;i++)for(let j=0;j<5;j++)
      oval(69+i*211+j*23,47+24*sin(i*2.144+j*.776),48,22,0,'d9ebe0');
    oval(879,78,58,58,0,'ffebaa');
    for(let j=0;j<10;j++){
      rect(19+j*125,107+19*cos(j*3.71),102,114,j%2?'d77248':'ecb374');
      for(let i=0;i<4;i++)rect(18+j*125,113+19*cos(j*3.71)+i*12,105,5,'fce6c2');
    }
    for(let i=0;i<24;i++){
      const x=i*52,y=123+19*sin(i*1.962);
      rect(x,y,6,73,'87613a');
      oval(x,y,41,33,.12*i,['468650','709e52','b7b756'][i%3]);
    }
    oval(365,221,652,67,-.021,'437a42');oval(1051,219,507,58,-.12,'91b84c');
    for(let j=0;j<28;j++){
      const x=j*53,y=187+12*sin(j*1.91);
      oval(x,y,18,51,j,'225446');
    }
    for(let i=0;i<18;i++){
      const x=38+i*91,y=166+39*sin(i*2.18);
      oval(x,y,52,54,.3*i,['da5226','eea61c','df6032'][i%3]);
      oval(x-18,y-15,12,5,-.91,'fbc777');
      oval(x+15,y-52,25,8,-.58,'284e35');
    }
    rect(429,26,382,93,'124c44');rect(435,32,370,81,'eae5c5');
    text(c,'闵 行　·　四 季 鲜 食',619,74,31,'20574b',700,'center');
  }
  function shelfTags(a,shop){
    const {stock,sku}=api.marketPack;
    for(const [i,[name]]of stock.entries()){
      a.add('shelf'+i,164,45,(c,w,h)=>{
        background(c,w,h,'edba47');
        c.fillStyle='#fffbe4';c.fillRect(2,3,w-4,h-6);
        text(c,name,9,19,18,'263e30',650,'left',81);
        if(sku[i]){
          const id=sku[i],discount=shop.price(id)<WorldConfig.items[id].price;
          text(c,discount?'声望优惠':'教 育 超 市',10,34,10,'694339',600);
          if(discount){c.fillStyle='#ffdc61';c.fillRect(87,3,75,h-6)}
          text(c,'¥'+shop.price(id).toFixed(2),157,23,22,'aa3619',750,'right',69);
          return;
        }
        text(c,'教 育 超 市',10,33,8,'694339',600);
        c.fillStyle='#413830';
        for(let j=0;j<20;j++)c.fillRect(99+2.6*j,10,1.39+.85*sin(j*1.95+i*4),22+j%3);
      });
    }
    for(const id of ['milk','water','redbull','tea']){
      a.add('chill'+id,176,45,(c,w,h)=>{
        background(c,w,h,'fff5da');
        c.fillStyle='#'+colors[id];c.fillRect(0,0,6,h);
        text(c,WorldConfig.items[id].name,13,24,21,'213737',650,'left',73);
        text(c,'¥'+shop.price(id).toFixed(2),w-7,24,23,'a73a1d',700,'right',82);
      });
    }
  }
  function signs(s){
    const a=s.atlas,shop=s.market;
    const {items,shops:{market}}=WorldConfig;
    api.marketPack.artwork(a);
    shelfTags(a,shop);
    a.add('orchard',1238,227,landscape);
    a.add('supply',715,204,(c,w,h)=>{
      background(c,w,h,green);
      c.fillStyle='#f4e7bc';c.fillRect(0,0,24,h);
      text(c,'上 海 教 育 超 市',65,75,58,cream,750);
      text(c,'交大二店   /   MINHANG',69,150,23,'d4e9c2',600);
      c.fillStyle='#62a38b';c.fillRect(w-177,39,2,h-78);
      text(c,'收银',w-92,78,47,cream,700,'center');
      text(c,'CHECKOUT',w-92,137,19,'d4e9c2',600,'center');
    });
    for(const [lane,screen] of ['till','till2'].entries())a.add(screen,586,354,(c,w,h)=>{
      const order=lane&&shop.express;
      const cart=(shop.scan?.lane??0)===lane?shop.cart:null;
      const receipt=shop.receipt?.lane===lane?shop.receipt:null;
      const paid=receipt&&!cart,entries=cart||receipt?.items||{};
      const lines=Object.entries(entries);
      background(c,w,h,'132d2d');
      c.fillStyle='#266355';c.fillRect(0,0,w,69);
      text(c,'交大二店  /  0'+(lane+1),24,35,30,cream,600);
      if(order){
        const item=items[order.item];
        text(c,order.paid?'支付成功':'扫码中',w-28,35,30,'adeba3',600,'right');
        text(c,item.name+'　× 1',30,146,46,'e2ece5',600);
        text(c,'¥ '+item.price.toFixed(2),w-27,146,49,'ffda77',700,'right');
        text(c,'下一位请稍候',30,302,26,'adccc2',500);
        return;
      }
      text(c,paid?'支付成功':cart?'核对商品':'欢迎光临',w-27,36,29,'adeba3',600,'right');
      if(!lines.length){
        text(c,lane?'空闲时可在此结账':'请选择商品后到此结账',w*.5,131,31,'ffe7ab',650,'center');
        text(c,'入口处可取购物篮',w*.5,198,24,'cbd9cc',550,'center');
      }
      for(const [i,[id,n]] of lines.entries()){
        const slot=Math.min(42,178/lines.length),y=74+slot*(i+.5);
        const size=Math.min(slot*.8,28),unit=paid?receipt.prices[id]:shop.price(id);
        text(c,items[id].name,26,y,size,'e2ece5',600);
        text(c,'¥'+unit.toFixed(2),204,y,size-3,'adccc2',500);
        text(c,'× '+n,339,y,size-2,'adccc2',600);
        text(c,'¥ '+(n*unit).toFixed(2),w-26,y,size,'ecdba1',600,'right');
      }
      c.fillStyle='#9a9e8b';c.fillRect(23,259,w-46,2);
      const cost=paid?receipt.total:shop.total();
      text(c,paid?receipt.rate:shop.discount(),26,306,24,'8ae0c8',600);
      text(c,'合计　¥ '+cost.toFixed(2),w-27,305,34,'ffda77',700,'right');
    });
    for(const [id,title,sub,num,color] of [
      ['basket','购物篮','BASKETS','↓',green],['check','收银台','CHECKOUT','01','a64223'],
      ['express','收银台','CHECKOUT','02','21675a'],
      ['drinks','冷藏饮品','COLD DRINKS','03',green],['westExit','出口','EXIT','↓',green],
      ['quick','门口快购','QUICK SHOP','购','ab4332'],
      ['supplies','学习用品','STATIONERY','04','246070'],['daily','日用百货','HOUSEHOLD','05','706449'],
      ['baker','烘焙面包','BAKERY','01',colors.bread],['snack','饭团轻食','SNACKS','02',colors.rice]
    ])plaque(a,id,title,sub,num,color,312,102);
    for(const id of market.items){
      const item=items[id];
      if(item.pack!=null)continue;
      a.add('label'+id,339,151,(c,w,h)=>{
        background(c,w,h,'fffbdf');
        c.fillStyle='#'+colors[id];c.fillRect(0,0,12,h);
        text(c,item.name,24,44,34,'253830',650,'left',171);
        text(c,'¥ '+shop.price(id).toFixed(2),w-14,43,32,'bf3828',700,'right');
        text(c,shop.discount(),24,97,23,colors[id],600,'left',160);
        text(c,'余　'+shop.left(id)+' 件',w-22,97,22,'314640',600,'right');
        c.fillStyle='#666757';
        for(let j=0;j<68;j++)c.fillRect(26+4.22*j,122,2+.95*sin(j*1.764),16);
      });
      wrapper(a,id);
    }
    a.add('grabChilled',218,38,(c,w,h)=>{
      background(c,w,h,'f1b649');
      text(c,'取 货 区   ·   PICK UP',w/2,h/2,17,'283e37',750,'center');
    });
    a.add('juiceTag',382,87,(c,w,h)=>{
      background(c,w,h,'234f49');
      text(c,'冷 藏 饮 品　 /　 DRINKS',w*.5,43,28,'d7f7dc',650,'center');
    });
    a.add('paper',282,363,(c,w,h)=>{
      background(c,w,h,'f7f3e2');
      text(c,'上海交通大学',w/2,36,27,'982f2c',650,'center');
      text(c,'SHANGHAI JIAO TONG UNIVERSITY',w/2,63,10,'983332',550,'center');
      c.fillStyle='#b25d53';c.fillRect(13,82,w-26,3);
      for(let i=0;i<12;i++)c.fillRect(19,108+20*i,w-38,1);
    });
    a.add('notes',282,363,(c,w,h)=>{
      background(c,w,h,'d8f2e5');c.fillStyle='#8eb5ab';
      for(let j=0;j<25;j++)c.fillRect(20+j*10,95,1,242);
      for(let j=0;j<25;j++)c.fillRect(20,95+j*10,241,1);
      text(c,'物理实验记录纸',141,41,26,'324c47',600,'center');
      text(c,'姓名　　　　　　　　日期',28,75,15,'426156',500);
    });
  }
  // A run of campus editions on each shelf. No new SKU or price:
  // the central pickup lane carries the primary edition of each drink.
  const editions={
    milk:[['17685e','tree',0,'林间'],['ba5835','brickwork',0,'红楼'],['264785','skywell',0,'天窗']],
    tea:[['345c32','tree',1,'疏影'],['ad4d2d','lake',2,'日落'],['654237','grain',0,'稻香']],
    water:[['135283','gate',0,'思源'],['126963','lake',1,'湖畔'],['545b92','gate',1,'桥影']],
    redbull:[['a42117','riders',0,'单车'],['1c4658','riders',1,'夜骑'],['98412c','beats',1,'节拍']]
  };
  const nameOf=(id,i)=>'wrap'+id+(i||'');
  function drinkArt(c,w,h,id,index=0){
    const [ink,plate,page,label]=editions[id][index];
    const paper='fffae4',gold='ffd378',title=WorldConfig.items[id].name;
    const milk=id==='milk',swatch=milk?paper:ink;
    background(c,w,h,swatch);
    c.save();
    c.scale(w/192,h/180);
    // Cut a horizontal strip out of the same vector images as the books.
    c.save();
    c.beginPath();c.rect(0,82,192,98);c.clip();
    api.plates.illustration(c,0,48,192,160,plate,page);
    c.restore();
    c.fillStyle='#'+(milk?ink:gold);c.fillRect(0,77,192,5);
    const fg=milk?ink:paper;
    text(c,title,96,38,milk?53:44,fg,750,'center',146);
    c.fillStyle='#'+ink;c.fillRect(47,62,98,33);
    text(c,'闵行 · '+label,96,78,15,paper,650,'center',86);
    c.restore();
  }
  function wrapper(a,id,compact=false){
    const {items}=window.WorldConfig;
    if(editions[id]){
      for(let i=0;i<(compact?1:3);i++){
        a.add(nameOf(id,i),compact?118:i?112:164,compact?112:i?105:154,(c,w,h)=>drinkArt(c,w,h,id,i));
      }
      return;
    }
    a.add('wrap'+id,compact?118:188,compact?112:97,(c,w,h)=>{
      background(c,w,h,colors[id]);
      c.scale(w/188,h/97);
      const bread=id==='bread';
      const oval=(col,x,y,r,h,a=0)=>{
        c.fillStyle='#'+col;c.beginPath();c.ellipse(x,y,r,h,a,0,2*PI);c.fill();
      };
      if(bread){
        for(const offset of [-1,1]){
          c.save();c.translate(37+offset*14,81);c.rotate(.27*offset);
          c.fillStyle='#ffe38d';c.fillRect(-1,-48,2,55);
          for(let j=0;j<6;j++)oval(j%2?'ffc564':'ffe09a',j%2?5:-5,-19-j*7,4,9,j%2?.61:-.61);
          c.restore();
        }
      }else{
        c.beginPath();c.moveTo(8,69);c.lineTo(35,23);c.lineTo(62,69);c.closePath();
        c.fillStyle='#fff4df';c.fill();
        c.fillStyle='#172f2b';c.fillRect(25,47,20,25);
        oval('bb5631',35,31,6,5);
      }
      text(c,items[id].name,121,37,39,cream,700,'center',106);
      text(c,bread?'烘焙系列':'海苔系列',121,76,18,cream,550,'center');
    });
  }
  api.marketArt={signs,colors,wrapper,editions,nameOf,drinkArt};
})();
