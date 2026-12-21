// The till, the sign beside the machine and the wall menu share one order.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const cream='fff1d4',ice='8ededb',hot='ffb367',black='142733';
  function cup(c,x,y,cold){
    const g=c.createLinearGradient(0,y-205,0,y);
    g.addColorStop(0,cold?'#693220':'#f0dfc6');
    g.addColorStop(.21,'#85401f');g.addColorStop(.529,'#cf9060');g.addColorStop(.8,'#f0dec1');
    c.beginPath();c.moveTo(x-56,y);c.lineTo(x+56,y);c.lineTo(x+78,y-194);
    c.lineTo(x-78,y-194);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#'+cream;c.lineWidth=3;c.stroke();
    c.fillStyle='#e8d8c5';c.beginPath();c.ellipse(x,y-194,78,13,0,0,Math.PI*2);c.fill();
    if(cold){
      c.fillStyle='rgba(237,243,232,.7)';
      for(const [dx,dy,a] of [[-37,2,.16],[10,-10,-.38],[39,12,.72],[-3,23,-.31]]){
        c.save();c.translate(x+dx,y-194+dy);c.rotate(a);c.fillRect(-18,-11,36,22);c.restore();
      }
    }else for(const dx of [-31,0,31]){
      c.beginPath();c.moveTo(x+dx,y-221);c.bezierCurveTo(x+dx+36,y-271,x+dx-24,y-252,x+dx,y-288);c.stroke();
    }
    c.fillStyle='#184464';c.fillRect(x-46,y-131,92,69);
    text(c,'捭阖塘',x,y-95,24,cream,600,'center');
  }
  api.lotusKiosk=(s,z,q)=>{
    const {atlas:a}=s,{items}=WorldConfig;
    const cost=id=>s.manager.state.world?'¥ '+items[id].price:'试饮';
    const status=()=>q.phase==='choose'?'右侧点单  ·  左侧取杯':q.phase==='ready'?'←  请到左侧取杯':
      ['研磨咖啡豆','萃取浓缩','加入椰乳','正在递杯'][q.step];
    a.add('brewLCD',496,304,(c,w,h)=>{
      const t=items[q.item],tint=q.item==='cocoIce'?ice:hot;
      background(c,w,h,black);
      text(c,'捭 阖 塘   /   咖 啡',31,46,23,tint);
      text(c,cost(q.item),460,45,29,cream,700,'right');
      text(c,t.name,w*.5,138,65,cream,700,'center');
      c.fillStyle='#'+tint;c.fillRect(12,211,472,82);
      text(c,status(),w*.5,253,31,black,700,'center');
    });
    a.add('cocoMenu',526,803,(c,w,h)=>{
      background(c,w,h,'192e37');
      text(c,'捭 阖 塘',w*.5,61,26,ice,600,'center');
      text(c,'生 椰 拿 铁',w*.5,139,59,cream,800,'center');
      text(c,'C O C O N U T    L A T T E',w*.5,203,19,ice,500,'center');
      for(const [i,k] of q.list.entries()){
        const x=145+i*236,tint=i?hot:ice;
        cup(c,x,536,!i);
        text(c,i?'热  HOT':'冰  ICED',x,592,34,tint,700,'center');
        text(c,cost(k),x,653,39,cream,700,'center');
      }
      c.fillStyle='#'+(q.phase==='ready'?ice:'e0b979');
      c.fillRect(19,699,488,84);text(c,status(),w*.5,741,34,black,700,'center');
    });
    a.add('cocoReady',327,122,(c,w,h)=>{
      background(c,w,h,q.phase==='ready'?'195d4f':black);
      text(c,q.phase==='ready'?'请取杯':q.phase==='brew'?'制作中':'取杯处',w*.5,62,51,cream,700,'center');
    });
    const t=s.lotus.lake+1.028,steel='metal:242a29';
    s.part(z,api.coffeeTools.till,[[3.386,9.741,t]],18);
    s.part(z,m=>{
      m.box(steel,1.469,9.594,t-.471,.573,.063,.221);
      m.sign('cocoReady',1.469,9.556,t-.459,.546,.194,0,true);
      m.slab(steel,.599,10.017,t,.507,.461,.617,.044);
      m.box('metal:8f958e',.607,9.779,t+.251,.448,.025,.31);
      for(let i=0;i<5;i++)m.box('metal:373834',.605,9.76,t+.288+i*.032,.369,.014,.016);
      // The peak of the tray is aligned to the grasped cup at -1.
      m.slab(steel,.989,9.883,t,.273,.294,.079,.027);
      m.slab('metal:b8b3a7',.989,9.883,t+.075,.267,.282,.023,.02);
      for(let i=-6;i<=6;i++)m.box('metal:272e2d',.989+i*.017,9.883,t+.098,.009,.213,.003);
      m.box(steel,.824,9.911,t+.328,.531,.179,.094);
      m.post('metal:b7b4a8',.994,9.883,t+.287,.054,.059,14);
      m.post(steel,.994,9.883,t+.261,.024,.037,10);
      m.box('rubber:3d4443',1.557,9.746,t,.664,.327,.006);
      for(let j=0;j<18;j++)m.box('rubber:595a54',1.26+.035*j,9.746,t+.005,.013,.317,.002);
      m.box('metal:2a2d2e',4.661,10.171,t,.08,.108,.941);
      m.slab('metal:1b2427',4.661,10.171,t+.187,.773,.134,1.167,.037,-.257);
      m.sign('cocoMenu',4.642,10.102,t+.216,.717,1.103,-.257,true);
      m.box('metal:373b37',4.661,10.171,t,.337,.242,.044,-.257);
    });
  };
})();
