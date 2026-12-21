// Countertop stock, tabletop postcards and order ticket. The card on
// the left shows the turn for the pier. The receipt follows the order.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api,{sin,cos,PI}=Math;
  function stand(m,id){
    const mat='metal:3f4240';
    m.slab(mat,0,0,.001,.212,.115,.014,.008);
    m.box('paper:ece6de',0,0,.014,.193,.006,.249);
    m.sign(id,0,-.004,.021,.185,.237);
    m.box('metal:8d8572',0,0,.013,.203,.017,.021);
    m.box('glass:c5d8d1',0,0,.264,.201,.013,.009);
    m.contact(0,0,0,.354,.224,.54);
  }
  function beanCard(c,w,h){
    background(c,w,h,'173c4d');c.fillStyle='#f0d7a9';
    c.beginPath();c.moveTo(0,h*.718);c.lineTo(w,h*.887);c.lineTo(w,h);c.lineTo(0,h);c.fill();
    text(c,'今日拼配',22,39,35,'f1e5cb');
    text(c,'ESPRESSO    /    BLEND',23,79,16,'ddbe90');
    for(let i=0;i<4;i++){
      const a=i*.832,x=69+(i%2)*74,y=142+51*(i>>1)+sin(4*i)*11;
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=i%2?'#af6d47':'#c78155';c.beginPath();c.ellipse(0,0,31,19,0,0,2*PI);c.fill();
      c.strokeStyle='#532e1b';c.lineWidth=4;c.beginPath();c.moveTo(-31,0);
      c.bezierCurveTo(-7,12,9,-14,31,0);c.stroke();c.restore();
    }
    text(c,'坚果   ·   巧克力',22,269,22,'342921');
  }
  function stock(m){
    m.slab('metal:3a3d3b',0,0,.009,.447,.224,.109,.016);
    m.box('metal:646662',.026,0,.119,.009,.21,.018);
    m.box('metal:2c3033',0,0,.118,.424,.203,.007);
    for(let j=0;j<11;j++){
      const d=.015*sin(j*.762);
      m.post('paper:e1ca9c',-.139,d,.122+.013*j,.061,.011,14,.055);
      m.post('paper:f2dcc0',-.139,d,.133+.013*j,.053,.006,14,.05);
    }
    for(let i=0;i<28;i++){
      const x=.118+.065*cos(i*1.04),y=.077*sin(i*7.916);
      m.rod(i%5===2?'paper:e5d7c2':'paper:ede9df',[x,y,.124],[x+.036*sin(i),y+.019*cos(i),.273+.021*sin(i*4.05)],.006,6);
    }
    m.contact(0,0,0,.66,.343,.41);
  }
  api.lotusSupplies=(s,z,q)=>{
    const a=s.atlas,H=s.lotus.lake+1.028;
    a.add('cocoBeans',232,298,beanCard);
    a.add('cocoQueue',374,152,(c,w,h)=>{
      background(c,w,h,'28312e');
      text(c,'捭阖塘  /  湖畔咖啡',186,37,31,'e2c394',600,'center');
      c.fillStyle='#7b7362';c.fillRect(24,68,w-48,2);
      text(c,'← 取杯        点单 →',186,106,38,'f4ecdf',700,'center');
    });
    a.add('cocoTicket',154,242,(c,w,h)=>{
      background(c,w,h,'f5f0e4');
      const t=(name,y,size)=>text(c,name,w*.5,y,size,'36352e',700,'center');
      t('湖 畔 咖 啡',29,18);
      t('A'+String(q.number).padStart(3,'0'),83,42);
      t(WorldConfig.items[q.item].name,143,22);
      t('1 杯  /  现场取',178,15);
      for(let j=0;j<36;j++)c.fillRect(24+3*j,205,j%3?1:2,16);
    });
    s.part(z,m=>stand(m,'lotusWalk'),[[2.129,9.704,H,.074]],13);
    s.part(z,m=>stand(m,'cocoBeans'),[[2.41,9.702,H,-.136]],13);
    s.part(z,stock,[[2.336,10.071,H+.291,0],[3.849,12.109,H+.865,-.043]],15);
    const receipt=q.receipt=[2.783,9.944,H+.058,.048,1,false];
    s.part(z,m=>{
      m.box('paper:ece7dc',0,0,0,.101,.004,.158);
      m.sign('cocoTicket',0,-.003,.002,.1,.154);
      m.box('metal:b2aca2',0,-.002,.137,.024,.009,.029);
    },[receipt],10).moving=true;
    s.part(z,m=>{
      m.sign('cocoQueue',2.288,9.96,H+.061,.528,.209);
      for(const x of [1.999,2.598]){
        m.box('metal:958b77',x,9.958,H+.053,.004,.012,.195);
        for(let i=0;i<2;i++)m.box('metal:80705f',x,9.952,H+.075+.15*i,.016,.008,.016);
      }
      m.box('metal:8c9087',2.783,9.956,H+.197,.106,.017,.013);
      m.slab('metal:222b2b',2.862,9.714,H,.233,.168,.09,.019);
      m.box('metal:6f7067',2.862,9.702,H+.087,.172,.041,.009);
      m.box('metal:262b29',2.862,9.702,H+.095,.119,.012,.004);
      m.box('light:7cffbc',2.862,9.629,H+.031,.014,.004,.026);
      m.contact(2.862,9.724,H,.306,.249,.451);
      for(let k=0;k<3;k++){
        const x=1.419+.291*k;
        m.post('metal:b2936b',x,12.081,H+1.29,.079,.183,12);
        m.post('metal:866d47',x,12.081,H+1.463,.081,.023,12);
        m.box('paper:f3debe',x,12.001,H+1.334,.081,.012,.078);
      }
    });
  };
})();
