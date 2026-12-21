// Hand-drawn menus and plated food shared by the dining halls. All labels,
// prices and serving times show the simulation, never a live campus service.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{background,text,plaque}}=api,{sin,cos,PI}=Math;
  function meal(c,x,y,r,kind=0){
    const circle=(x,y,w,h,a,color)=>{
      c.fillStyle='#'+color;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill();
    };
    c.save();c.translate(x,y);c.scale(r/100,r/100);
    circle(1,6,101,100,0,'a99477');circle(0,0,100,100,0,'fdfcf6');
    circle(0,0,91,91,0,'dad0b9');circle(0,0,88,88,0,kind===2?'852049':'bb693a');
    if(kind===2){
      for(let i=0;i<45;i++){
        const t=i*2.4,R=Math.sqrt(i)*11.6;
        circle(R*sin(t),R*cos(t),10.2,7.15,t,['f7ca7f','b85055','f2dbba','f3e8b1','f5aa54'][i%5]);
      }
    }else{
      const tones=['834124','aa4f25','e27629','e49d42','b15725','bb4a21','76332a'];
      for(let i=0;i<54;i++){
        const t=i*2.4,R=Math.sqrt(i)*10.44,u=R*sin(t),v=R*cos(t);
        circle(u,v,16.55,11.45,t,'743519');
        circle(u+2,v-3,14.36,9.243,t,tones[(i+kind*3)%7]);
      }
      for(let j=0;j<18;j++){
        const a=j*.91,u=63*cos(a),v=63*sin(a);
        if(u>32||v< -38)continue;
        circle(u,v,19,9.3,a,'265138');circle(u,v-3,19,6.7,a,'699346');
        circle(u+5,v-5,13.7,2.2,a,'ccc564');
      }
      if(kind===1){
        circle(22,-36,48,34,.6,'fff2d7');circle(24,-34,22,22,.54,'f2a41a');
        circle(29,-42,8,3,-.61,'ffe4a7');
      }
      for(let i=0;i<73;i++){
        const t=i*2.41,R=Math.sqrt(i)*7.96;
        circle(R*sin(t),R*cos(t),3.96,1.73,t,i%2?'e1e6b7':'699548');
      }
    }
    c.restore();
  }
  const sweets=['红豆粥','银耳羹','时令果品'];
  const side=meal=>meal.sweet?['dessert','snow','fruit'][meal.flavor||0]:'broth';
  function art(s){
    const {venue:v,order}=s.cafe,a=s.atlas;
    const color=v.color||'933f30';
    a.add('pantry',906,355,(c,w,h)=>{
      background(c,w,h,'f1e6ce');
      c.fillStyle='#b94632';c.fillRect(0,0,34,h);
      for(let i=0;i<52;i++){
        const angle=PI*i/13;
        c.fillStyle=i%2?'#d3ad70':'#f1d4ac';c.fillRect(521+343*cos(angle),166+115*sin(i*.436),9,6);
      }
      meal(c,658,168,151,0);meal(c,481,218,89,1);meal(c,804,237,83,2);
      text(c,'食 在 交 大',66,133,64,color,700,'left',340);
      text(c,v.title,69,209,38,'384938',600);
      text(c,'MINHANG   •   CAMPUS DINING',70,281,18,'917550',600);
    });
    a.add('canteenSign',794,134,(c,w,h)=>{
      background(c,w,h,color);
      c.strokeStyle='#e2c3a1';c.lineWidth=2;c.strokeRect(7,7,w-14,h-14);
      text(c,v.title,35,63,51,'fff9e5',700,'left',405);
      text(c,'餐饮服务',w-36,43,25,'f9e6bc',600,'right');
      text(c,'DINING HALL　 /　 1F',w-36,92,18,'f8ddad',600,'right');
    });
    const [left,right]=v.stalls;
    function panel(id,name,kind,lines){
      a.add(id,645,224,(c,w,h)=>{
        background(c,w,h,'fffbef');
        c.strokeStyle='#923532';c.lineWidth=3;c.strokeRect(6,5,w-13,h-12);
        for(const x of [13,w-26])for(const y of [12,h-26])c.strokeRect(x,y,13,13);
        meal(c,87,83,67,kind);meal(c,146,151,58,(kind+1)%3);
        for(let j=0;j<name.length;j++){
          c.fillStyle='#23533e';c.fillRect(226+j*33,18,30,29);
          text(c,name[j],241+j*33,33,23,'fffcf0',600,'center');
        }
        for(const [j,line] of lines.entries()){
          const y=76+j*34;
          text(c,line[0],227,y,20,'3d352c',600,'left',224);
          text(c,line[1],602,y,19,'9a392a',600,'right');
          c.fillStyle='#dfcab4';c.fillRect(224,y+16,382,1);
        }
        text(c,'按需取餐　珍惜粮食',601,197,14,'755b45',500,'right');
      });
    }
    panel('leftStall',left,0,[[v.small,'普通套餐'],[v.large,'豪华套餐'],['搭配时蔬','含米饭']]);
    panel('rightStall',right,2,sweets.map((name,i)=>[name,['今日供应','随餐搭配','随餐搭配'][i]]));
    panel('orderMenu','今日套餐',1,[['一荤两素　米饭','8 元'],['双荤加蛋　热汤','15 元'],['餐后送回托盘','→ 回收处']]);
    a.add('number',553,241,(c,w,h)=>{
      background(c,w,h,'18232a');
      const joining=order.line.includes('player'),index=order.line.indexOf('player');
      const title=joining?(index?'前面还有 '+index+' 位':'请到窗口取餐'):'本窗排队　'+order.line.length+' 人';
      text(c,'04',47,74,77,'f4d587',700);
      text(c,title,185,66,42,'faf1d9',600,'left',341);
      c.fillStyle='#7c6953';c.fillRect(39,124,w-78,2);
      const item=WorldConfig.items[order.selected];
      text(c,joining?item.name+'　¥'+item.price:'校园卡支付　·　请按序排队',44,178,34,'91e0ce',600);
    });
    a.add('terminal',236,106,(c,w,h)=>{
      const prepared=s.cafe.tray?.stage==='prepared',index=order.line.indexOf('player');
      const item=WorldConfig.items[prepared?s.cafe.tray.item:order.selected];
      background(c,w,h,'123b39');
      const label=prepared?'请取餐':index<0?'校园卡':index?'请稍候':item.name;
      text(c,label,13,28,31,'fff3c6',650,'left',152);
      text(c,'04',w-12,28,23,'91e0ce',600,'right');
      text(c,prepared?'餐盘已备好':index<0?'欢迎光临':'¥ '+item.price.toFixed(2),w-11,76,36,'90f9d7',650,'right',w-20);
    });
    a.add('mark',376,77,(c,w,h)=>{
      background(c,w,h,'c56932');text(c,'↑　请在此排队等候　↑',w/2,h/2,34,'fff4db',700,'center',352);
    });
    a.add('payment',243,146,(c,w,h)=>{
      background(c,w,h,'c64c33');
      c.lineWidth=1;c.strokeStyle='#fff3cc';c.strokeRect(8,7,w-16,h-15);
      text(c,'校园卡专窗',w/2,50,31,'fff6e4',600,'center');
      text(c,'CAMPUS CARD   /   04',w/2,101,15,'ffddb6',500,'center');
    });
    for(const [id,num,label] of [['serveLeft','03',left],['serveRight','05',right]]){
      a.add(id,243,146,(c,w,h)=>{
        background(c,w,h,'205340');
        text(c,num+'  '+label,w/2,44,32,'fff9de',700,'center',228);
        text(c,'04 取餐后可换配',w/2,102,22,'fff4bd',550,'center',225);
      });
    }
    plaque(a,'returnTray','餐具回收处','TRAY RETURN','↘','30745d',392,123);
    plaque(a,'diningOut','出口 · 南门','EXIT','↓','28624c',322,113);
    a.add('traylabel',334,96,(c,w,h)=>{
      background(c,w,h,'295748');text(c,'餐 后 请 归 还 餐 盘',w*.5,h*.5,29,'fff7e5',600,'center',314);
    });
  }
  const steel='metal:bfc6c7';
  function tray(m,far=false,red=false,mint=false,palette=null){
    m.slab(palette?.base|| (mint?'melamine:8db8b1':red?'9c2029':'metal:849494'),0,0,0,.486,.335,.02,.041);
    m.slab(palette?.face||(mint?'melamine:b8dad1':red?'b52227':steel),0,0,.011,.512,.361,.015,.046);
    if(far)return;
    // The lip is rolled up around a recessed centre. Preserve the outer
    // dimensions for the two-handed first-person grip.
    function outline(delta,h){
      const pts=[];
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
        const a=(i+j/5)*PI/2,r=.046-delta;
        pts.push([(i===0||i===3?.21:-.21)+r*cos(a),(i<2?.1345:-.1345)+r*sin(a),h]);
      }
      return pts;
    }
    const colors=palette?palette.rim:mint?['','melamine:96bdb6','melamine:b5dacc','melamine:d4ebdd','melamine:b5d3c8']:red?['','972020','d53737','eb4642','ae2021']:['',steel,'metal:cad8dd','metal:dce1dd','metal:9eaead'];
    const rings=[[0,.019],[0,.032],[.002,.035],[.008,.035],[.016,.026]].map(t=>outline(...t));
    for(let i=1;i<rings.length;i++){
      const p=rings[i-1],q=rings[i];
      for(let j=0;j<p.length;j++){
        const k=(j+1)%p.length;
        m.quad(colors[i],p[j],p[k],q[k],q[j]);
      }
    }
    if(palette?.plain)return;
    m.slab(palette?.well||(mint?'melamine:98bfb6':red?'901e25':'metal:9cacab'),.184,.003,.026,.079,.287,.0014,.022);
    m.oval('f3eff0',.157,-.08,.037,.019,.03,.009,0,12,5);
    m.rod('f1eee5',[.157,-.069,.037],[.152,.093,.041],.0054,9,.009);
    m.contact(.157,.001,.026,.043,.291,.49,.03);
  }
  function trayShade(m){
    m.contact(0,0,-.0038,.777,.551,.66);
    for(const k of [-1,1]){
      m.contact(.236*k,0,-.004,.105,.407,.56);
      m.contact(0,.161*k,-.004,.62,.102,.56);
    }
  }
  function sticks(m,colour='322324'){
    for(const d of [-1,1]){
      const x=.204+d*.008;
      m.rod(colour,[x-.004,-.118,.032],[x+.004,.122,.0304],.00445,9,.00288);
      m.rod('metal:b59978',[x-.0036,-.105,.032],[x-.0036,-.102,.032],.0046,9);
    }
    m.contact(.204,.001,.026,.044,.351,.68,-.032);
  }
  // Section revolved from the bottom foot over the lip and back to the
  // exposed inner base. An empty bowl still casts shade inside its rim.
  function bowl(m,x,y,r,high,far=false,pot=false,held=false,glaze=null){
    const white=glaze|| (pot?'663e29':'eceae1'),rim=glaze|| (pot?'895736':'fffcf3'),shade=pot?'402119':'b7b0a0';
    const light=glaze?.startsWith('melamine:');
    const inner=pot?'71432a':light?'melamine:e0e3d6':'dfd9c9';
    const deep=pot?'4f2d1e':light?'melamine:b9c7bd':'c3bcac';
    const h=v=>.026+(high-.026)*v;
    const n=far?12:28;
    const cut=far?[[.45,0,shade],[1,.97,white],[.924,.97,rim],[.45,.27,inner]]:
      [[.43,0,shade],[.439,.085,shade],[.681,.221,white],[.871,.526,white],
       [1,.934,white],[.999,.991,rim],[.957,1,rim],[.94,.936,inner],
       [.826,.609,inner],[.64,.373,deep],[.405,.258,deep]];
    const point=([width,height],a)=>[x+r*width*cos(a),y+r*width*sin(a),h(height)];
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,b=2*PI*(i+1)/n;
      let A=point(cut[0],a),B=point(cut[0],b);
      m.tri(shade,[x,y,h(0)],B,A);
      for(let j=1;j<cut.length;j++){
        const row=cut[j],C=point(row,b),D=point(row,a);
        m.quad(row[2],A,B,C,D);A=D;B=C;
      }
      m.tri(inner,[x,y,A[2]],A,B);
    }
    if(held)return;
    m.contact(x,y,.025,r*2.77,r*2.77,.78);
    m.contact(x,y,.025,r*1.96,r*1.96,.7);
  }
  const redTray=(m,far)=>tray(m,far,true);
  const greenPlate=(m,far)=>bowl(m,-.107,-.031,.115,.073,far,false,false,'glaze:98b843');
  const amberPlate=(m,far)=>bowl(m,-.107,-.031,.115,.073,far,false,false,'glaze:efa333');
  function dishes(m,far){
    bowl(m,.074,.061,.078,.074,far);
  }
  function cup(m,far=false,held=false){
    bowl(m,held?0:.074,held?0:-.091,.056,.071,far,false,held);
  }
  function plate(m,far){
    bowl(m,-.107,-.031,.115,.073,far);
  }
  function rice(m,far=false){
    m.oval('faf3d9',.074,.061,.067,.073,.073,.04,0,14,6);
    if(far)return;
    for(let i=0;i<51;i++){
      const a=i*2.4,r=.066*Math.sqrt(i/51);
      const x=.074+r*sin(a),y=.061+r*cos(a),z=.067+.04*Math.sqrt(1-(r/.072)**2);
      m.slab(i%3?'fff9e9':'eadfbc',x,y,z,.008,.003,.004,.0015,a,0,1);
    }
  }
  function morsel(m){
    m.oval('f7eed7',0,0,0,.014,.013,.011,.29,9,5);
    for(let i=0;i<13;i++){
      const t=i*2.4,r=.012*Math.sqrt(1-((i-6)/7)**2);
      m.oval(i%3?'fffbed':'ebdfbe',r*sin(t),r*cos(t),.0016*(i-6),.0046,.0021,.0024,t,6,3);
    }
  }
  function clay(m,far){
    bowl(m,-.107,-.031,.118,.103,far,true);
    for(const a of [-1,1])m.slab('623a29',-.107+a*.109,-.031,.081,.05,.049,.014,.011);
  }
  function gravy(m){
    m.post('ae582d',-.107,-.031,.094,.109,.002,22);
    for(let i=0;i<9;i++){
      const a=2*PI*i/9;
      m.oval(i%2?'769d49':'b4bf6e',-.107+.089*sin(a),-.031+.089*cos(a),.101,.027,.01,.007,-a,7,3);
    }
  }
  function dessert(m,x=.074,y=-.091){
    const close=x===0;
    m.post('glaze:893c35',x,y,.066,.052,.003,close?37:22);
    for(let i=0;i<(close?51:24);i++){
      const a=i*2.417,r=.046*Math.sqrt((i+.5)/(close?51:24));
      const u=x+r*sin(a),v=y+r*cos(a),z=.0688+.00152*sin(i*2.68);
      const bean=i%5!==1;
      if(bean){
        m.oval(i%3?'glaze:672324':'glaze:a54635',u,v,z,.0059,.0038,.0032,a,close?10:7,close?6:4);
        if(close)m.oval('dc9a71',u+.0015*sin(a),v-.0015*cos(a),z+.00279,.0021,.00085,.0006,a,7,4);
      }else{
        m.oval(i%3?'glaze:ffe2b9':'glaze:f1b092',u,v,z+.0005,.0056,.0051,.0053,a,close?12:8,close?7:4);
      }
    }
    if(close)for(let i=0;i<69;i++){
      const a=i*2.7,r=.047*Math.sqrt((i+.1)/69);
      m.oval(i%3?'a65a44':'d79068',x+r*sin(a),y+r*cos(a),.069,.0025,.0013,.0008,a*3.11,7,4);
    }
  }
  function broth(m,x=.074,y=-.091){
    const close=x===0;
    m.post('glaze:c69146',x,y,.066,.052,.003,close?36:19);
    for(let i=0;i<(close?32:14);i++){
      const a=i*2.4,r=.042*Math.sqrt((i+.1)/(close?32:14));
      const u=x+r*sin(a),v=y+r*cos(a),z=.0691+.0006*sin(i);
      if(i%3)m.oval(i%2?'efd397':'ffe7ae',u,v,z,.009,.003,.0017,2*a,close?9:6,4);
      else m.slab(i%2?'599946':'267249',u,v,z,.009,.004,.0014,.001,3*a,.0005,1);
    }
  }
  function snow(m,x=.074,y=-.091){
    m.post('glaze:eccf90',x,y,.066,.052,.003,26);
    for(let i=0;i<(x?24:69);i++){
      const a=i*2.398,r=.045*Math.sqrt((i+.31)/(x?24:69)),u=x+r*cos(a),v=y+r*sin(a);
      if(i%7===0)m.oval('glaze:b52c1b',u,v,.071,.007,.0035,.0035,a,8,4);
      else m.oval(i%2?'glaze:fff1c9':'glaze:ffe4b4',u,v,.068+.002*sin(i),.009,.006,.005,a,8,4);
    }
  }
  function fruit(m,x=.074,y=-.091){
    m.post('glaze:e3a148',x,y,.054,.045,.004,18);
    for(let i=0;i<18;i++){
      const a=i*2.404,r=.038*Math.sqrt(i/18),u=x+r*cos(a),v=y+r*sin(a);
      if(i%4===0)m.oval('glaze:b72c36',u,v,.065,.011,.01,.012,a,10,6);
      else m.slab(i%2?'glaze:ed8236':'glaze:faaf34',u,v,.054+.007*cos(i),.023,.019,.023,.005,a,.004,2);
    }
  }
  const dish=(rich,pot)=>(m,far)=>api.canteenKitchen.plate(m,rich,pot,far);
  const meat=dish(false,false),duo=dish(true,false),chicken=dish(false,true),combo=dish(true,true);
  function egg(m){
    for(let i=0;i<8;i++)m.oval('fff0cc',-.097+.025*sin(i*.785),-.031+.024*cos(i*.785),.12,.026,.019,.008,i,7,3);
    m.oval('eea021',-.102,-.031,.128,.026,.027,.014,0,10,4);
  }
  api.foodArt={art,meal,bowl,tray,redTray,greenPlate,amberPlate,trayShade,sticks,dishes,cup,plate,rice,morsel,meat,duo,chicken,combo,
    egg,clay,gravy,dessert,snow,fruit,broth,sweets,side};
})();
