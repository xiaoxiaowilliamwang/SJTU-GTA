// Each shop has a different fascia. Counter displays show the order
// held by this player and use the same amount as the actual payment.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {PI,cos,sin}=Math;
  const stalls=[
    {key:'queue',name:'鲜烫米线',en:'RICE NOODLES',color:'224682',menu:['beefRiceNoodles','tripeRiceNoodles'],x:-5.57},
    {key:'candy',name:'冰糖葫芦',en:'CANDIED FRUIT',color:'a92d27',menu:['hawthorn','orchard'],x:3.555},
    {key:'ethnic',name:'民族风味餐厅',en:'HAND-PULLED NOODLES  /  PILAF',color:'206258',menu:['pilaf','handPulled'],x:-5.57},
    {key:'bridge',name:'外婆桥小吃广场',en:'WAI PO QIAO',color:'903b26',menu:['beefBroth','sizzleRice'],x:3.555}
  ];
  function banner(s,g,n){
    const {name,en,color,menu,key}=g;
    s.atlas.add(key+'Strip',990,147,(c,w,h)=>{
      background(c,w,h,color);
      c.fillStyle='#ecd59e';
      c.fillRect(0,6,w,2);c.fillRect(0,h-7,w,2);
      // The cobalt bowl border and the green restaurant's eight-pointed
      // tile frieze are seen well before the small print becomes legible.
      for(const x of [24,w-24]){
        for(let j=0;j<4;j++){
          const y=25+32*j;
          c.beginPath();
          for(let k=0;k<16;k++){
            const r=k%2?8:14;
            c.lineTo(x+r*cos(k*PI/8),y+r*sin(k*PI/8));
          }
          c.closePath();c.fill();
          c.fillStyle='#'+color;c.beginPath();c.arc(x,y,4,0,2*PI);c.fill();c.fillStyle='#ecd59e';
        }
      }
      c.strokeStyle='#eac677';c.lineWidth=3;
      c.beginPath();c.arc(111,74,44,0,PI*2);c.stroke();
      text(c,'0'+(n+1),111,74,44,'fff0bc',800,'center');
      text(c,name.split('').join(' '),182,56,57,'fff9e9',780,'left',376);
      text(c,en,187,114,20,'f8e5b0',580,'left',366);
      c.fillStyle='#e4c386';c.fillRect(596,26,2,98);
      for(const [i,id] of menu.entries()){
        const {name,price}=WorldConfig.items[id];
        const y=46+i*54;
        text(c,name,629,y,33,'fcfaed',630,'left',215);
        text(c,'¥'+price,924,y,35,'ffe196',760,'right',75);
      }
    });
  }
  function candy(s){
    s.atlas.add('rockSugar',912,203,(c,w,h)=>{
      background(c,w,h,'faf8eb');
      const red='b12420';
      c.strokeStyle='#ab2f24';c.lineWidth=4;
      const seal=(x,y,r)=>{
        c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke();
      };
      seal(116,101,81);
      c.lineWidth=6;c.beginPath();c.moveTo(69,48);c.lineTo(151,169);c.stroke();
      for(let j=0;j<4;j++){
        c.beginPath();c.arc(73+18*j,51+j*26,17,0,PI*2);c.fillStyle='#b72320';c.fill();
        c.beginPath();c.arc(69+18*j,45+26*j,4,0,PI*2);c.fillStyle='#fff8dd';c.fill();
      }
      for(const [i,k] of [...'手作'].entries())text(c,k,147+i*10,62+i*31,26,red,740,'center');
      for(const [i,k] of [...'冰糖葫芦'].entries()){
        const x=318+154*i;
        seal(x,101,79);
        text(c,k,x,104,108,red,840,'center',127);
      }
    });
  }
  function flavours(s){
    s.atlas.add('thirdSpices',696,158,(c,w,h)=>{
      background(c,w,h,'ede5cb');
      text(c,'配 菜',117,63,45,'1d4279',760,'center');
      text(c,'GARNISH',117,114,21,'1d4279',560,'center');
      for(const [j,k] of ['葱 花','花 生 米'].entries()){
        const x=319+209*j;
        c.fillStyle='#b39a68';c.fillRect(x-86,30,2,98);
        text(c,k,x+14,67,36,'303d33',720,'center');
        text(c,j?'PEANUTS':'SCALLION',x+14,115,20,'726049',590,'center');
      }
    });
    s.atlas.add('thirdReturns',585,140,(c,w,h)=>{
      background(c,w,h,'294948');
      c.fillStyle='#f3e1ae';
      c.beginPath();c.arc(72,69,45,0,PI*2);c.fill();
      text(c,'↓',72,64,72,'254b45',670,'center');
      text(c,'餐 具 回 收',159,52,52,'fff8df',730);
      text(c,'TRAY  RETURN',162,110,22,'eacf98',600);
    });
  }
  function terminal(s,t){
    const q=s.third,{key,color,menu}=t;
    const k=key+'Till';
    s.atlas.add(k,330,198,(c,w,h)=>{
      const receipt=t.active&&t.front()&&t.elapsed>=t.duration;
      const picking=t.active&&!t.front();
      const msg=receipt?'请取餐':picking?'前面 '+t.wait()+' 人':t.active?
        (t.elapsed>0?'制作中':'请到窗口'):key==='queue'?'排队取号':'今日供应';
      background(c,w,h,'18252d');
      c.fillStyle='#'+color;c.fillRect(0,0,w,49);
      text(c,t.name,14,27,21,'f6ecdc',650,'left',172);
      text(c,msg,w-14,27,20,'fff6b7',680,'right');
      text(c,WorldConfig.items[t.item].name,21,93,33,'f6f4ee',750,'left',212);
      const amount=s.manager.state.world?q.price(t.item).trim():'¥'+WorldConfig.items[t.item].price;
      text(c,amount,w-21,94,36,'ffe38d',780,'right');
      const next=WorldConfig.items[menu[+(t.item===menu[0])]].name;
      const hint=receipt?'请核对餐品':t.active?'取餐后请带好餐具':'另有 '+next;
      text(c,hint,19,156,23,'d3dcca',620,'left',w-38);
      c.fillStyle=receipt?'#abec91':'#ebb95e';c.fillRect(0,h-6,w,6);
    });
    return ()=>s.atlas.repaint(k);
  }
  api.thirdPanels=s=>{
    stalls.forEach((t,i)=>banner(s,t,i));
    candy(s);flavours(s);
  };
  api.thirdPanels.stalls=stalls;
  api.thirdPanels.terminal=terminal;
})();
