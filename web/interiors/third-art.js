// Original, screen-printed studies of 捭阖塘. A strip of the footbridge
// around the water and two different scales of the lotus flower.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {sin,cos,PI}=Math;
  function studio(c){
    const ink=colour=>{c.fillStyle='#'+colour;c.fill()};
    function oval(colour,x,y,w,h,a=0){
      c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);ink(colour);
    }
    function paper(colour,x,y,w,h){c.fillStyle='#'+colour;c.fillRect(x,y,w,h)}
    function form(colour,...coords){
      c.beginPath();
      c.moveTo(coords[0],coords[1]);
      for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
      c.closePath();ink(colour);
    }
    function blade(colour,x,y,d,h,w){
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+d*.28-w,y-h*.16,x+d-w*.77,y-h*.63,x+d,y-h);
      c.bezierCurveTo(x+d+w*.92,y-h*.615,x+d*.55+w,y-h*.13,x,y);
      ink(colour);
    }
    function flower(x,y,r){
      form('384d32',x-1.6,y,x+1.6,y,x+r*.15,y+r*1.69,x+r*.1,y+r*1.74);
      for(let i=-4;i<=4;i++){
        const col=i%2?'d26c6a':'e99c83';
        blade(col,x,y,r*i*.262,r*(1.34-i*i*.061),r*.341);
      }
      for(let i=-3;i<=3;i++){
        blade(i%2?'f9daba':'f2b89e',x,y+2,r*i*.262,r*(.982-i*i*.066),r*.286);
      }
      oval('ce8039',x,y-r*.183,r*.343,r*.164);
      for(let i=-2;i<=2;i++)oval('f9da8d',x+r*.119*i,y-r*.241,r*.034,r*.093,.27*i);
    }
    function pad(x,y,r,i){
      const colour=['234e47','36685c','729068','405b41','a0ad6d'][i%5];
      const d=.18+.16*sin(i*2.5);
      oval(colour,x,y,r,r*.39,-d);
      for(let j=0;j<10;j++){
        const k=j*.627;
        const x1=x+r*.92*cos(k),y1=y+r*(.33*sin(k)-d*cos(k));
        form(i%5===4?'74865f':'688e62',x,y,x1,y1,x+.82,y+1.046);
      }
    }
    return {oval,paper,form,flower,pad,blade};
  }
  function bridge(c,w,h){
    const {oval,paper,form,flower,pad}=studio(c);
    background(c,w,h,'f1e7ca');
    oval('e58650',967,82,49,49);
    for(let i=0;i<18;i++){
      const x=i*127%1274,y=74+31*sin(i*3.035);
      oval('faf2de',x,y,37,7);oval('faf2de',x+27,y+2,31,4);
    }
    for(let i=0;i<74;i++){
      const x=17*i,y=117+19*cos(i*.167)-7*sin(i*2.55);
      oval(i%3?'a3b093':'87a48b',x,y,29,18+6*cos(i*3));
      paper('92a389',x,y,18,64);
    }
    // White side wing, raked eaves and the lantern facing the coffee terrace.
    form('fdf5dc',293,63,535,103,536,178,293,178);
    form('d4cfb5',534,104,767,75,767,180,534,180);
    form('42645c',289,61,536,102,771,72,771,78,536,109,289,68);
    for(let i=0;i<5;i++){
      const x=327+37*i;
      paper('667b71',x,83+6.4*i,16,57-6.4*i);paper('536a62',x-2,139,19,3);
      paper('dfdcc4',x+7.6,84+6.4*i,1.8,55-6.4*i);
      for(const y of [115,128])paper('dfdcc4',x,y,17,1.8);
    }
    const grid=(x,y,w,k)=>{
      paper('416667',x,y,w,k);
      for(let i=x;i<x+w;i+=16)paper('c9cfba',i,y,2,k);
      paper('dedbc2',x,y+19,w,2);
    };
    grid(309,148,216,36);grid(556,109,181,76);
    form('517575',546,108,636,69,754,91,734,107);
    for(let i=0;i<8;i++){
      const x=551+23*i;
      form('dadcc9',x,106,633+(x-551)*.629,69+i*3,636+(x-551)*.629,69+i*3,x+3,106);
    }
    for(let i=0;i<45;i++){
      const x=i*28.1,y=183+6*cos(i*2.7);
      oval(i%4?'496d56':'749261',x,y,39,17);
      if(x>287&&x<766)continue;
      const l=(i*63)%61;
      paper('595949',x-3,123-l,6,57+l);
      for(let j=0;j<8;j++)oval(['648665','567c64','426658'][j%3],x+19*sin(j*2.4),127-l+18*cos(j*2.4),21,19);
    }
    for(let j=0;j<4;j++){
      const x=533+58*j,a=j%2?'4d6685':'3b5871';
      paper('565948',x,151,2,36);
      form(a,x-34,156,x,138,x+34,156);
      form('627f9a',x-26,155,x,138,x+9,155);
    }
    paper('7da695',0,192,w,h-192);
    for(let i=0;i<126;i++)paper(i%3?'acc2a5':'648e82',i*97%w,195+(i*53)%113,22+18*sin(i*13),2+(i%3));
    // A narrow wooden walkway wraps around the lotus beds.
    const edge=(x,y,X,Y,k)=>{
      form('d49a53',x,y,X,Y,X,Y+10,x,y+10);
      form('865336',x,y+9,X,Y+9,X,Y+14,x,y+14);
      for(const v of [0,17])form('985a36',x,y-37+v,X,Y-37+v,X,Y-33+v,x,y-33+v);
      for(let i=0;i<k;i++){
        const u=x+(X-x)*i/k,v=y+(Y-y)*i/k;
        paper('975c3b',u-3,v-42,7,i%2?54:76);
        paper('dda960',u-2,v-42,2,46);
      }
    };
    edge(669,221,1045,216,14);edge(1045,216,845,266,8);edge(845,266,1232,265,10);
    for(let i=0;i<108;i++){
      const x=(176.11*i)%w,y=218+(i*83)%151;
      if(x>619&&y<285)continue;
      pad(x,y,17+y*.038,i);
    }
    for(const [x,y,r] of [[77,229,17],[152,312,38],[232,269,27],[402,241,16],[552,273,29],[754,315,24],[936,335,34],[1166,269,26]])flower(x,y,r);
    for(let i=0;i<29;i++)pad(47*i,343+11*sin(i*2.3),36+14*cos(i),i+3);
    paper('a64233',40,24,55,138);
    for(const [i,k] of [...'捭阖塘'].entries())text(c,k,67,52+i*42,33,'fff1ce',680,'center');
  }
  function hanging(c,w,h,i){
    const {paper,flower,pad,oval,blade}=studio(c);
    background(c,w,h,i?'274f4c':'ede2c8');
    oval(i?'dab77d':'ca6747',154,142,84,84);
    for(let j=0;j<20;j++)paper(i?'38635c':'dec9a8',j*51%w,269+j*6,37+7*sin(j),1.5);
    for(let j=0;j<12;j++)blade(i?'426f64':'a3aa6c',91+j*7,413,89*sin(j*1.61),219+96*cos(j*.77),9);
    for(let j=0;j<16;j++)pad(38*j%w,341+75*sin(j*2),49,j);
    flower(84,217,45);flower(183,268,64);
    paper('ae4131',17,22,49,159);
    for(const [j,k] of [...(i?'荷风入座':'一粥一饭')].entries())text(c,k,41,48+j*36,29,'ffffe7',720,'center');
  }
  api.thirdArt=s=>{
    s.atlas.add('pond',1200,348,bridge);
    for(let i=0;i<2;i++)s.atlas.add('lotus'+i,268,410,(...v)=>hanging(...v,i));
  };
})();
