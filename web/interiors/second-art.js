// Original wall graphics. The waterside panorama follows the row of
// residence halls, canteen and paths by Hanze Lake in the East II area.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {PI,sin,cos}=Math;
  function brush(c){
    const fill=color=>{c.fillStyle='#'+color;c.fill()};
    function ellipse(x,y,w,d,colour,a=0){
      c.beginPath();c.ellipse(x,y,w,d,a,0,2*PI);fill(colour);
    }
    function polygon(colour,...pts){
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      c.closePath();fill(colour);
    }
    function box(x,y,w,h,colour){c.fillStyle='#'+colour;c.fillRect(x,y,w,h)}
    return {ellipse,polygon,box};
  }
  function landscape(c,w,h){
    const {ellipse,polygon,box}=brush(c);
    background(c,w,h,'e6dcbc');
    ellipse(732,70,46,46,'cf563e');
    for(const [x,y] of [[333,47],[801,82],[495,71],[664,42]]){
      for(let i=-3;i<=3;i++)ellipse(x+13*i,y+5,26,13-Math.abs(i)*3,'faf1d8');
      box(x-63,y+6,130,12,'faf1d8');
    }
    for(let i=0;i<45;i++){
      const x=i*25;
      box(x,122+12*sin(i*12),26,85,'bbc2a4');
      ellipse(x,137,29,14+13*cos(2.8*i),'849e88');
    }
    for(const [i,x] of [59,342,643].entries()){
      const y=106-12*i;
      box(x,y,217,85,'f8eacd');box(x,y,28,85,'d3a87b');
      polygon('ac4d31',x-6,y,x+15,y-14,x+205,y-14,x+221,y);
      polygon('8a382d',x-6,y,x+15,y-14,x+34,y);
      box(x+84,y-24,46,112,'e4d3af');
      box(x+88,y-27,38,107,'f4eace');
      box(x+94,y-19,26,92,'35545a');
      for(let j=0;j<5;j++){
        box(x,y+15*j,216,1.8,'baaf8c');box(x+93,y+1+15*j,28,2,'faeecd');
        for(let k=0;k<11;k++){
          if(k===4||k===5||k===6)continue;
          const u=x+6+k*19;
          box(u,y+4+j*15,11,8,'4e7170');box(u+6,y+4+j*15,1,8,'94b3a6');
        }
      }
    }
    for(let i=0;i<68;i++){
      const x=16*i;
      ellipse(x,187,26,19+21*Math.abs(sin(i*.47)),i%3?'426e5f':'61845f');
    }
    box(-2,204,w+4,6,'d8c49f');box(-2,210,w+4,h-208,'659994');
    for(let i=0;i<161;i++)box((i*197)%w,213+(i*59)%84,16+16*sin(i*.28),i%3?2:4,i%4?'88b2a0':'bdd1ac');
    // The short span disappears into trees on both banks.
    polygon('f6e5bc',-10,190,164,190,306,241,160,241);
    polygon('c79b74',159,241,306,241,306,262,159,266);
    for(const x of [183,265])box(x,252,11,36,'634534');
    for(let j=0;j<=13;j++){
      const x=160+11*j;
      box(x,215,3,26,'f6e5bc');
    }
    box(160,215,146,4,'a35437');
    for(const x of [0,32,898,955,1015]){
      const top=26+16*sin(x*.119);
      polygon('34453c',x-14,h,x+8,top,x+23,111,x+7,h);
      for(let k=0;k<14;k++){
        const a=k*2.4;
        ellipse(x+45*cos(a),top+31*sin(a),38-7*sin(a),16+18*Math.abs(sin(a)),k%3?'23534c':'427562');
      }
    }
    for(let j=0;j<30;j++)ellipse(j*37,h+8,37,15+15*Math.abs(cos(j*1.18)),j%3?'31574e':'234840');
    box(77,24,171,54,'faf1d8');
    text(c,'涵 泽 湖 畔',93,51,26,'27514c',730);
    box(250,24,7,54,'bb4e36');
    text(c,'闵行    /    东二区',807,276,16,'f8f1d0',600,'right');
  }
  function prints(c,w,h,i){
    const {ellipse,polygon,box}=brush(c);
    const cream='fff1ce',ink=['87321e','275248','213e4a'][i];
    background(c,w,h,ink);
    const title=['鲜肉生煎','小碗自选','绿园水饺'][i];
    const name=['PAN-FRIED BUNS','SMALL BOWLS','LOTUS DUMPLINGS'][i];
    const copy=['慢火收底  ·  趁热尝','一荤一素  ·  刚刚好','莲藕入馅  ·  清脆鲜甜'][i];
    box(21,37,71,6,'efb34f');
    text(c,'二 餐    /    0'+(i+1),w-23,42,16,cream,600,'right');
    text(c,title,w/2,98,48,cream,820,'center');
    text(c,name,w/2,143,16,'ecc384',640,'center');
    const x=w*.5,y=h*.571;
    ellipse(x+9,y+13,129,91,'172c2a',-.15);
    ellipse(x,y,127,91,'dbebcf',-.15);ellipse(x,y,111,79,'91bcb4',-.15);
    if(i===0)for(const dx of [-1,1])for(const dy of [-1,1]){
      const u=x+dx*43+dy*11,v=y+dy*32-dx*5;
      ellipse(u,v+9,41,29,'a9602d');ellipse(u,v,41,30,'eab55a');ellipse(u-4,v-6,36,25,'f9e1a6');
      for(let k=0;k<13;k++){
        const a=k*2.4;
        ellipse(u+19*cos(a),v+10*sin(a)-5,15,7,'ffe9bc',a);
        ellipse(u+25*cos(a),v+16*sin(a)-5,3,1.5,'543730',a);
        if(k%3===0)box(u+23*sin(a),v-17*cos(a)-7,8,4,'5d8849');
      }
    }
    if(i===1)for(const [j,[u,v]] of [[x-54,y-18],[x+41,y-36],[x+19,y+28]].entries()){
      ellipse(u,v+9,51,34,'38514b');ellipse(u,v,51,34,cream);ellipse(u,v,47,30,'e7b653');
      for(let k=0;k<24;k++){
        const a=k*2.399,r=35*Math.sqrt(k/24);
        ellipse(u+r*cos(a),v+r*.58*sin(a),13,7,(k%3?['628138','c24528','995128']:['a5b64c','f8c550','d3a354'])[j],a);
      }
    }
    if(i===2){
      for(let j=0;j<8;j++){
        const a=j*PI/4,u=x+83*cos(a),v=y+52*sin(a);
        ellipse(u,v+7,34,17,'557663',a+PI/2);ellipse(u,v,31,18,cream,a+PI/2);
        for(let k=-2;k<=2;k++){
          const t=a+1.49;
          ellipse(u-12*k*cos(t),v-12*k*sin(t)-8,9,6,'e7c88f',a+.24*k);
        }
      }
      ellipse(x,y,38,26,cream);ellipse(x,y,31,21,'6c342c');
      for(const d of [-1,1])polygon('d57b3a',x+d*9,y-6,x+d*18,y+3,x+d*4,y+5);
    }
    text(c,copy,w/2,h-57,22,cream,640,'center');
    box(38,h-29,w-76,2,'efb34f');
  }
  api.secondArt=s=>{
    s.atlas.add('hanze',1024,309,landscape);
    for(let i=0;i<3;i++)s.atlas.add('printFood'+i,320,486,(...args)=>prints(...args,i));
  };
})();
