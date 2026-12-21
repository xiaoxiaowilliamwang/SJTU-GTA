// Original botanical illustration based on the white linework on the
// photographed charcoal cabinet. All the lettering is drawn at run time.
'use strict';
(() => {
  const {art:{text,background}}=window.SJTUInteriors;
  const {sin,cos,PI}=Math,ink='efe8d6',ochre='dfaa69',black='272728';
  function flower(c,x,y,r,a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.lineWidth=2.5/r;
    for(let j=0;j<5;j++){
      c.rotate(2*PI/5);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-.616,-.628,-.177,-1.038,.041,-1.033);
      c.bezierCurveTo(.264,-1.151,.443,-.558,0,0);c.fill();c.stroke();
      c.beginPath();c.moveTo(.003,-.137);c.quadraticCurveTo(.101,-.307,.069,-.714);c.stroke();
      c.beginPath();c.moveTo(.001,-.137);c.quadraticCurveTo(-.23,-.355,-.163,-.748);c.stroke();
    }
    c.beginPath();c.arc(0,0,.137,0,PI*2);c.fill();c.stroke();
    for(let j=0;j<7;j++){
      c.rotate(2*PI/7);
      c.beginPath();c.moveTo(0,0);c.lineTo(.04,-.278);c.arc(.04,-.278,.024,0,PI*2);c.stroke();
    }
    c.restore();
  }
  function leaf(c,x,y,w,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(w,w);
    c.lineWidth=2.7/w;
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.261,-.334,.614,-.222,1,.034);
    c.bezierCurveTo(.656,.114,.329,.338,0,0);c.fill();c.stroke();
    c.lineWidth=1.7/w;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.392,-.059,1,.034);c.stroke();
    for(let j=0;j<6;j++){
      const u=.058+.121*j;
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(u,-.015);c.quadraticCurveTo(u+.112,side*.052,u+.151,side*(.13-.145*u*u));c.stroke();
      }
    }
    c.restore();
  }
  function mural(c,w,h){
    background(c,w,h,black);c.fillStyle='#'+black;c.strokeStyle='#'+ink;
    c.lineCap='round';c.lineJoin='round';c.lineWidth=3;
    c.beginPath();c.moveTo(427,930);c.quadraticCurveTo(392,835,258,785);
    c.bezierCurveTo(58,665,34,226,397,145);c.stroke();
    c.beginPath();c.moveTo(365,843);c.quadraticCurveTo(603,832,717,646);c.stroke();
    for(const p of [[176,308,202,-2.06],[226,241,202,-1.535],[305,201,176,-1.013],[142,396,169,-1.985],
      [119,489,166,1.094],[151,624,162,1.947],[315,808,183,2.82],[391,862,147,2.323],
      [391,862,201,-1.643],[542,798,177,.236],[634,728,161,.35],[701,635,147,-.788]]){
      leaf(c,...p);
    }
    for(const p of [[202,272,72,.13],[124,453,88,-.196],[318,166,58,-.4],[246,739,88,.44],
      [480,785,73,.22],[655,681,85,.098],[499,212,107,.208]])flower(c,...p);
    c.strokeStyle='#aaa392';c.lineWidth=1.3;
    for(const [j,[title,x,y]] of [['花药',491,187],['花柱',503,213],['花冠',566,266],['花丝',480,239]].entries()){
      const h=128+j*57;
      c.beginPath();c.moveTo(x,y);c.lineTo(627,h);c.lineTo(718,h);c.stroke();
      text(c,title,737,h,17,ink,500);
    }
    text(c,'COFFEE FLOWER',551,493,73,ink,800,'center',626);
    text(c,'咖   啡   花     /     COFFEA   ARABICA',552,414,19,ink,500,'center');
    text(c,'白色花冠  ·  叶腋簇生',551,561,21,ink,500,'center');
    text(c,'01   —   花    /    02   —   果    /    03   —   豆',811,905,17,'bdb6a4',400,'right');
  }
  function shore(c,w,h){
    background(c,w,h,'e2d6bd');
    text(c,'捭 阖 塘',42,74,42,'203d43',700);
    text(c,'沿湖散步',42,143,74,'203d43',800);
    text(c,'文俊路   /   三餐   /   九曲桥',46,214,23,'655240',500);
    c.save();c.beginPath();c.rect(0,256,w,h-256);c.clip();
    c.fillStyle='#6a928e';c.fillRect(0,303,w,h-259);
    c.fillStyle='#deb167';c.beginPath();c.arc(332,363,71,0,2*PI);c.fill();
    for(let j=0;j<24;j++){
      const u=j*23-9,y=391+sin(j*4)*18,r=29+13*cos(j*5);
      c.fillStyle=j%2?'#21413b':'#2f5344';
      c.beginPath();c.arc(u,y,r,0,2*PI);c.fill();c.fillRect(u-r,y,r*2,444-y);
    }
    for(let i=0;i<128;i++){
      c.fillStyle=['#9ab6a7','#64847b','#e1b676','#396764'][i%4];
      c.fillRect(w*(.5+.51*sin(47*i)),455+242*(.5+.49*cos(1.396*i)),12+9*sin(47*i),2);
    }
    for(const [x,y,X,Y] of [[-12,531,256,485],[256,485,369,511],[369,511,110,624],[110,624,361,717]]){
      for(const d of [0,-39]){
        c.beginPath();c.moveTo(x,y+d);c.lineTo(X,Y+d);c.strokeStyle='#5a3a31';c.lineWidth=d?6:16;c.stroke();
      }
      for(let j=0;j<8;j++){
        const k=j/8;
        c.fillStyle='#713d29';c.fillRect(x+(X-x)*k-3,y+(Y-y)*k-44,6,54);
      }
    }
    c.restore();
  }
  window.SJTUInteriors.lotusArt=s=>{
    const a=s.atlas;
    a.add('lotusFlower',928,964,mural);
    a.add('lotusWalk',496,704,shore);
    a.add('lotusExit',368,96,(c,w,h)=>{
      background(c,w,h,'0e362a');
      text(c,'←   安全出口   →',184,52,41,'a1ffcd',700,'center');
    });
    a.add('blend',228,72,(c,w,h)=>{
      background(c,w,h,'303334');text(c,'双头意式机',114,39,26,ink,700,'center');
    });
    a.add('steamGauge',242,129,(c,w,h)=>{
      background(c,w,h,'14282c');text(c,'93°',18,65,54,'afdfd1');
      text(c,'9 bar',133,68,30,ink);
    });
    for(const [id,name,side] of [['take','取餐','PICK UP'],['pay','点单','ORDER']])a.add('lotus'+id,301,122,(c,w,h)=>{
      background(c,w,h,black);text(c,name,20,61,54,ink);
      text(c,side,w-22,65,24,ochre,700,'right');c.fillStyle='#'+ochre;c.fillRect(0,h-6,w,6);
    });
  };
})();
