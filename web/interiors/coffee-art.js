// Original hand-lettering, shop chalkboards and a changeable order display.
// The price and effect on all three surfaces come from the playable items.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {PI,sin,cos}=Math,cream='fff0cf',ink='173937',yellow='eebd49';
  function disc(c,x,y,r,color){
    c.fillStyle='#'+color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  function label(c,x,y,size,color,value,weight=600,width=1600){
    text(c,value,x,y,size,color,weight,'center',width);
  }
  function foam(c,x,y,r,choc){
    disc(c,x,y,r,choc?'612f21':'a75528');
    disc(c,x,y,.91*r,choc?'804229':'cc773f');
    if(choc){
      for(let i=0;i<96;i++){
        const d=.805*r*Math.sqrt((i+.5)/96),a=i*2.399;
        disc(c,x+cos(a)*d,y+sin(a)*d,r*(.012+.007*cos(.6*i)),i%3?'481f1a':'db9969');
      }
      for(let i=0;i<3;i++){
        c.save();c.translate(x+.31*r*(i-1),y+r*(i===1?-.22:.14));c.rotate(.5+i*1.42);
        c.fillStyle='#f4d4a7';c.fillRect(-.16*r,-.165*r,.32*r,.33*r);c.restore();
      }
    }else{
      c.save();c.translate(x,y);c.scale(r,r);c.rotate(-.45);
      for(let j=0;j<5;j++)for(const side of [-1,1]){
        c.beginPath();c.fillStyle='#fff1d3';
        c.ellipse((.174+.037*j)*side,-.56+.232*j,.286+.056*j,.135-.006*j,side*(-.43-.031*j),0,PI*2);
        c.fill();
      }
      c.fillRect(-.036,-.641,.072,1.416);c.restore();
    }
  }
  function cup(c,x,y,r,choc){
    disc(c,x,y,r*1.36,'b99b69');disc(c,x,y,r*1.32,cream);
    disc(c,x+r,y,r*.36,cream);disc(c,x+r,y,r*.192,'9c7950');
    disc(c,x,y,r*1.071,'ccb791');disc(c,x,y,r,cream);
    foam(c,x,y,.875*r,choc);
  }
  function cafeSign(c,w,h){
    background(c,w,h,'e5af29');
    for(let i=0;i<w;i+=31){
      c.fillStyle=i%2?'#e4ab24':'#e4b032';c.fillRect(i,0,1,h);
    }
    // A campus cup seen in profile. The handle traces the lake bridge.
    c.strokeStyle='#29251d';c.lineWidth=10;c.lineCap='round';
    c.beginPath();c.moveTo(44,102);c.quadraticCurveTo(114,89,172,102);
    c.quadraticCurveTo(163,192,113,188);c.quadraticCurveTo(60,193,44,102);
    c.moveTo(172,109);c.bezierCurveTo(236,85,197,163,162,144);
    c.moveTo(45,204);c.lineTo(185,198);
    for(const x of [78,114,150]){
      c.moveTo(x,75);c.bezierCurveTo(x+18,51,x-22,59,x-4,28);
    }
    c.stroke();
    text(c,'课间一杯',237,98,84,'28231e',780);
    text(c,'S I Y U A N    W E S T',245,184,28,'382719',650);
  }
  function windowPrint(c,w,h){
    background(c,w,h,'f1dfbc');
    label(c,w/2,49,26,ink,'闵 行    /    思 源 西 路',800);
    label(c,w/2,125,64,ink,'课间小坐',800);
    c.fillStyle='#cf5735';c.fillRect(74,172,260,6);
    // Original campus vignette with the roof of the gate and a bicycle.
    c.fillStyle='#d9c390';c.fillRect(0,355,w,137);
    disc(c,310,255,49,'df774c');
    c.fillStyle='#34564c';
    for(const x of [60,97,334]){disc(c,x,331,.48*x%29+25,'456e53');c.fillRect(x-4,330,8,71)}
    for(const x of [132,159,237,264])c.fillRect(x,308,12,83);
    for(let i=0;i<4;i++)c.fillRect(106+18*i,317-10*i,196-36*i,9);
    c.strokeStyle='#8a382a';c.lineWidth=7;
    for(const x of [145,257]){
      c.beginPath();c.arc(x,439,31,0,PI*2);c.stroke();
    }
    c.beginPath();c.moveTo(145,439);c.lineTo(186,390);c.lineTo(202,439);
    c.lineTo(145,439);c.moveTo(186,390);c.lineTo(232,390);c.lineTo(202,439);
    c.moveTo(257,439);c.lineTo(223,372);c.lineTo(242,369);c.stroke();
    label(c,204,543,34,ink,'咖啡  ·  热巧克力',700);
    label(c,204,595,20,ink,'C O F F E E    H O U S E');
  }
  // Three original student prints. The centres share a common trim size
  // so the designs fit the timber frames without stretching their text.
  function series(c,w,h,n){
    const [paper,type]=[['f8e6ba','333c2f'],['143941','fff0cf'],['ac402b','ffecc0']][n];
    background(c,w,h,paper);
    const sun=['d25c36','d2b975','f2c26b'][n];
    const ink=(color=type)=>c.fillStyle='#'+color;
    const bar=(x,y,a,b,color)=>{ink(color);c.fillRect(x,y,a,b)};
    const stroke=(color,d,draw)=>{
      c.strokeStyle='#'+color;c.lineWidth=d;c.beginPath();draw();c.stroke();
    };
    const rule=(x,y,a,b,color,d=4)=>stroke(color,d,()=>{c.moveTo(x,y);c.lineTo(a,b)});
    text(c,'闵行   /   校园速写',31,37,19,type,750);
    text(c,'0'+(n+1),w-26,37,23,type,740,'right');
    bar(28,64,w-56,2);
    if(!n){
      // A continuous ribbon of water and a warm screen-printed sun.
      disc(c,263,234,89,sun);
      for(let i=0;i<6;i++){
        const x=i*58+28,z=293+21*sin(4.66*i);
        bar(x-4,z-63,8,89);
        for(const d of [-1,1])rule(x,z-21,x+21*d,z-46,type,5);
        for(const d of [-1,0,1])disc(c,x+19*d,z-(d?53:82),25+d*6,i%3?'405943':'75804d');
      }
      bar(0,305,396,162,'397776');
      bar(0,288,395,16,'28493c');
      for(let i=0;i<15;i++)for(let j=0;j<3;j++){
        const x=j*140+46*sin(i*62.97+j);
        bar(x,311+i*10,31+20*cos(i*2.9),3,j===2&&i%2?'eeb76f':'9bb2a5');
      }
      for(const k of [0,1,2,3,4,5,6]){
        const x=58+k*39;
        bar(x,312-34*sin(k*PI/6),7,18,'dfcca0');
      }
      for(const off of [0,19])stroke('e4d2a5',off?11:5,()=>{
        c.moveTo(32,off+327);c.quadraticCurveTo(183,off+218,343,off+327);
      });
    }else if(n===1){
      // Late reading at a window. A desklamp illuminates the book.
      disc(c,279,143,38,sun);
      for(let i=0;i<22;i++)disc(c,193+159*sin(5*i),167+68*sin(i*7),i%2?2:3,'c8c4a5');
      bar(27,253,w-54,5,'45747b');
      for(let i=0;i<3;i++)bar(60+125*i,81,4,169,'45747b');
      rule(87,404,51,257,'df8546',11);
      rule(51,257,168,165,'df8546',11);
      disc(c,51,257,13,'ffc867');disc(c,168,165,12,'ffc867');
      ink('d46b3c');c.beginPath();c.arc(190,229,63,PI,2*PI);c.fill();
      disc(c,190,232,13,'fff7cc');
      ink('e7bc67');c.beginPath();c.moveTo(143,242);c.lineTo(235,242);
      c.lineTo(353,396);c.lineTo(51,396);c.fill();
      bar(25,403,w-50,15,'b47043');bar(53,393,71,9,'d36e3b');
      for(const k of [-1,1]){
        c.save();c.translate(213,394);c.rotate(k*.079);c.scale(k,1);
        bar(0,-34,114,44,'d35c38');bar(0,-40,109,42,'fff0cf');
        for(let i=0;i<3;i++)bar(11,-30+7*i,80-i*8,2,'867054');
        c.restore();
      }
      label(c,w*.5,449,16,'ddd2bb','S T U D Y    N O T E S');
    }else{
      // Arched colonnade and the stacked gallery of a teaching court.
      disc(c,227,216,108,sun);
      for(let i=0;i<4;i++){
        const y=184+i*68;
        bar(0,y,w,21);
        bar(0,y+19,w,6,'7e302a');
        for(let j=0;j<7;j++){
          const x=j*55;
          bar(x,y-45,10,46);
          bar(x+14,y-44,39,40,i===2&&j===3?'fbd160':'28464b');
          bar(x+32,y-43,3,40,'c8b486');bar(x+13,y-19,42,3,'c8b486');
        }
      }
      bar(0,403,w,66,'7e302a');
      for(let i=0;i<5;i++)bar(111-i*11,408+i*11,158+i*22,5,'ebcda1');
      for(const x of [41,336]){
        bar(x-5,360,10,91,'283c31');
        for(const d of [-16,0,16])disc(c,x+d,345+Math.abs(d),26,'32564b');
      }
      text(c,'1 – 201',w-19,106,23,type,740,'right');
    }
    label(c,w*.5,521,48,type,['思 源 湖 畔','窗 边 夜 读','东 中 院'][n],820);
    label(c,w*.5,569,15,type,['S I Y U A N    L A K E','A F T E R    C L A S S','E A S T    C O U R T'][n],650);
  }

  function pavementMenu(a,paid,menu,items){
    a.add('coffeeStreet',384,490,(c,w,h)=>{
      const black='47261f',paper='fff5db';
      background(c,w,h,'e4792e');
      text(c,'本日供应',26,48,43,black,820);
      text(c,paid?'店内点单':'游览免费',w-21,45,23,black,740,'right');
      c.fillStyle='#823719';c.fillRect(23,88,w-46,4);
      cup(c,105,187,55,false);cup(c,263,187,51,true);
      for(const [i,id] of menu.entries()){
        const y=293+i*53,f=items[id];
        c.fillStyle=i%2?'#fee0b0':'#fff0ce';
        c.fillRect(21,y-24,w-42,49);
        text(c,f.name,39,y,27,black,750);
        text(c,paid?'¥'+f.price:f.pastry?'试尝':'试饮',w-42,y,27,ink,800,'right');
      }
      for(const x of [12,372])for(const y of [12,478])disc(c,x,y,4,paper);
    });
  }
  api.coffeeArt=s=>{
    const a=s.atlas,bar=s.coffee,paid=s.manager.state.game==='world';
    const {items,shops:{coffee:{items:menu}}}=WorldConfig;
    const choices=menu.filter(id=>!items[id].pastry);
    bar.sweets=menu.filter(id=>items[id].pastry);
    bar.flavor=bar.sweets[0];
    bar.choices=choices;
    bar.item=choices[0];bar.phase='choose';
    a.add('cafeExit',272,88,(c,w,h)=>{
      background(c,w,h,'1c6654');
      label(c,136,44,40,'edffea','出 口  EXIT');
    });
    a.add('coffeeFlag',632,238,cafeSign);
    a.add('coffeePoster',408,640,windowPrint);
    for(let i=0;i<3;i++)a.add('campusPrint'+i,384,600,(c,w,h)=>series(c,w,h,i));
    pavementMenu(a,paid,menu,items);
    for(const id of bar.sweets){
      a.add('label'+id,392,106,(c,w,h)=>{
        const item=items[id],active=bar.flavor===id;
        background(c,w,h,active?'edbd5a':'283630');
        const tone=active?'3a271d':cream;
        text(c,item.name,23,39,40,tone,730);
        text(c,paid?'¥'+item.price:'试尝',w-18,40,34,tone,710,'right');
        text(c,'生命 +'+item.hp+'    能量 +'+item.energy,24,83,21,tone,590);
        if(active)disc(c,w-35,80,8,'b53c29');
      });
    }
    a.add('roast',506,192,(c,w,h)=>{
      background(c,w,h,'433529');
      text(c,'本周烘焙',30,53,39,cream,700);
      text(c,'酸度     ● ● ○ ○ ○',34,115,23,yellow);
      text(c,'坚果    焦糖    柑橘',34,155,22,cream);
      cup(c,389,95,56,false);
    });
    a.add('blend',366,170,(c,w,h)=>{
      background(c,w,h,ink);
      label(c,183,57,44,cream,'思源西路',760);
      label(c,183,126,19,yellow,'S I Y U A N     W E S T',600);
    });
    a.add('bakery',464,95,(c,w,h)=>{
      background(c,w,h,'534237');label(c,232,48,38,cream,'店 内 烘 焙    /    BAKE');
    });
    a.add('drinkList',896,344,(c,w,h)=>{
      background(c,w,h,'192e2b');
      text(c,'现做热饮',42,54,40,cream,720);
      text(c,'H O T   D R I N K S',253,55,21,yellow);
      text(c,paid?'取饮时付款':'游览免费试饮',853,56,25,yellow,640,'right');
      c.fillStyle='#af9d68';c.fillRect(38,96,820,2);
      for(const [i,key] of choices.entries()){
        const {name,price,hp,energy}=items[key],x=40+421*i;
        const xx=x+60;
        c.save();c.translate(xx,201);c.scale(.736,1);
        cup(c,0,0,46,!!i);c.restore();
        text(c,name,x+146,171,36,cream,750);
        text(c,paid?'¥'+price:'免费',x+146,222,29,yellow,700);
        text(c,(hp?'生命 +'+hp+'　':'')+'能量 +'+energy,x+146,269,23,'d7ccc0',500);
      }
      c.fillStyle='#657b70';c.fillRect(444,132,2,159);
    });
    a.add('brewLCD',384,238,(c,w,h)=>{
      const {phase,item}=bar,goods=items[item];
      const making=phase==='brew',ready=phase==='ready';
      background(c,w,h,ready?'13654c':'143030');
      const status=ready?'请取饮品':making?'正在制作':'柜台点单';
      text(c,status,26,39,32,yellow,700);
      text(c,ready?'PICK UP':making?'BREWING':'ORDER',359,38,18,'f1d5a0',650,'right');
      text(c,goods.name,25,108,46,cream,760);
      text(c,paid?'¥'+goods.price:'免费',358,108,39,cream,690,'right');
      c.fillStyle='#7e927b';c.fillRect(25,151,w-50,2);
      const effect=paid?((goods.hp?'生命 +'+goods.hp+'   ':'')+'能量 +'+goods.energy):'游览体验 · 免费试饮';
      if(making){
        const stages=item==='cocoa'?['可可','热奶','撒粉']:['磨豆','萃取','注奶'];
        for(const [i,stage] of stages.entries()){
          const x=26+116*i,active=bar.step===i;
          c.fillStyle=active?'#f4bf4c':bar.step>i?'#598473':'#315854';
          c.fillRect(x,171,100,52);
          label(c,x+50,197,24,active?'312719':'d5eedd',stage,710);
        }
      }else text(c,effect,25,194,25,'b5eaca',640);
    });
    for(const [i,id] of choices.entries()){
      a.add('foam'+id,144,144,(c,w,h)=>{
        background(c,w,h,i?'61311c':'a75c30');
        foam(c,w/2,h/2,w/2,!!i);
      });
    }
    a.add('cupPrint',110,106,(c,w,h)=>{
      background(c,w,h,'194842');disc(c,55,38,26,'c9833e');
      label(c,55,39,33,cream,'西',740);
      label(c,55,83,15,cream,'思 源 西 路');
    });
    a.add('steamGauge',184,94,(c,w,h)=>{
      const on=bar.phase==='brew',done=bar.phase==='ready';
      const process=bar.item==='cocoa'?['可可','热奶','撒粉']:['磨豆','萃取','注奶'];
      const status=done?'取杯':on?process[bar.step]:'待机';
      const glow=done?'96f9bd':on?'ffc763':'96dbe2';
      background(c,w,h,'162b31');
      label(c,119,43,39,glow,status,720);
      for(let i=0;i<3;i++){
        c.fillStyle=done||on&&bar.step>=i?'#'+glow:'#3e5559';
        c.fillRect(20+i*52,74,41,7);
      }
      c.save();c.strokeStyle='#'+glow;c.lineWidth=4;c.lineCap='round';
      c.beginPath();c.moveTo(17,35);c.lineTo(62,35);c.quadraticCurveTo(61,64,39,64);
      c.quadraticCurveTo(19,64,17,35);c.moveTo(61,39);c.quadraticCurveTo(84,38,58,53);
      for(const x of [26,39,52]){
        c.moveTo(x,27);c.bezierCurveTo(x+7,19,x-6,16,x,10);
      }
      c.stroke();c.restore();
    });
    for(const [i,[name,tint]] of [['榛果','97512d'],['香草','345747'],['焦糖','a9681a'],['可可','5a3024']].entries()){
      a.add('syrup'+i,108,151,(c,w,h)=>{
        background(c,w,h,'f2dfb9');
        disc(c,54,47,34,tint);
        label(c,54,47,36,cream,'西',790);
        label(c,54,103,29,tint,name,780);
        label(c,54,132,11,tint,'S Y R U P',740);
      });
    }
    a.add('bagPrint',154,186,(c,w,h)=>{
      background(c,w,h,'f6dca2');disc(c,77,60,29,'a14b2a');
      label(c,77,61,35,cream,'西',750);
      label(c,77,124,23,'43231e','小批烘焙');
      label(c,77,156,14,'43231e','HOUSE BLEND');
    });
    a.add('cafeLaptop',590,356,(c,w,h)=>{
      background(c,w,h,'173338');
      c.fillStyle='#dfd4b7';c.fillRect(29,45,532,285);
      text(c,'测绘小组   /   周三',36,23,18,'e0f2da',620);
      text(c,'思源西路  ·  街道剖面',55,84,25,ink,730);
      for(let i=0;i<8;i++){
        c.fillStyle=i%2?'#74958b':'#c48447';
        c.fillRect(58+48*i,173-i*3,37,71+3*i);
        c.fillStyle='#466b61';c.fillRect(61+48*i,256,32,4);
      }
      c.strokeStyle='#36544c';c.lineWidth=3;
      c.beginPath();c.moveTo(47,246);c.lineTo(473,246);c.stroke();
      text(c,'西   1 / 500',56,304,19,ink);
    });
    a.add('cafeNotes',438,320,(c,w,h)=>{
      background(c,w,h,'fff6df');
      text(c,'场地测绘',35,44,23,ink,710);text(c,'比例与长度',270,44,18,ink,720);
      for(let i=0;i<10;i++){
        c.fillStyle='#cfc7ad';c.fillRect(20,67+i*24,w-40,1);
      }
      c.fillStyle='#d6c4a5';c.fillRect(216,0,4,h);
      c.strokeStyle='#2a494c';c.lineWidth=2;
      c.strokeRect(34,93,135,103);c.strokeRect(52,111,86,68);
      text(c,'东中院 · 中庭',33,239,19,'854934',650);
    });
    a.add('coffeeBook',266,180,(c,w,h)=>{
      background(c,w,h,'fff0ce');text(c,'课间随笔',19,24,17,ink);
      for(let j=0;j<5;j++)for(let i=0;i<12;i++){
        c.fillStyle='#746d65';c.fillRect(19+i*19,49+j*16,12+6*sin(i+1.26*j),1.2+cos(i));
      }
      text(c,'下一站   1-201',18,150,17,'ac5531',750);
      c.fillStyle='#c77a49';c.fillRect(13,163,170,2);
    });
  };
})();
