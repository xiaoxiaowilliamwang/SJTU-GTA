// Mint trays and small, separately priced bowls. All props are authored
// at the scale of the existing two-hand tray and chopstick rig.
'use strict';
(() => {
  const api=window.SJTUInteriors,A=api.foodArt;
  const {sin,cos,PI}=Math;
  const mint='melamine:acd1c6',amber='melamine:dcb64f',white='glaze:f4eee2';
  const catalogue={
    bunPork:['porkBuns','pickle','bun'],bunGreen:['vegBuns','pickle','herb'],
    eggGreens:['eggTomato','greens','tomato'],
    chickenGreens:['chickenPot','greens','chicken'],
    chickenEgg:['chickenPot','eggTomato','chicken'],
    lotusDumplings:['dumplings','vinegar','dumpling'],
    kimchiRice:['kimchi','pickles','kimchiBite']
  };
  function onion(m,x,y,z,i){
    m.slab(i%3?'leaf:4f882b':'leaf:98b235',x,y,z,.009,.004,.004,.0014,i*2.567,0,1);
  }
  function bun(m,x,y,z,vegetable=false,far=false){
    m.oval('glaze:9b5628',x,y,z-.012,.035,.034,.013,0,10,5);
    m.oval(vegetable?'efe5cb':'f3d8a7',x,y,z+.003,.036,.035,.024,0,13,6);
    if(far)return;
    for(let j=0;j<10;j++){
      const a=j*PI/5,u=x+.013*cos(a),v=y+.013*sin(a);
      m.oval(j%2?'e7c997':'f5deab',u,v,z+.021,.013,.007,.007,a+.214,7,4);
      m.oval('36241a',u+.006*cos(a+1),v+.007*sin(a+1),z+.028,.003,.0017,.0013,a,5,3);
      if(j%2===0)onion(m,u-.005,v,z+.029,j);
    }
    if(vegetable)m.oval('leaf:6a8232',x,y,z+.025,.009,.009,.006,0,7,4);
  }
  function dumpling(m,x,y,z,angle=0,far=false){
    const c=cos(angle),s=sin(angle),pt=(u,v,h)=>[x+c*u-s*v,y+s*u+c*v,z+h];
    m.oval('eddbaf',x,y,z,.038,.017,.016,angle,11,5);
    for(let i=-4;i<=4;i++){
      if(far&&i%2)continue;
      const [X,Y,Z]=pt(i*.0087,-.009+i*i*.001,.016-i*i*.00062);
      m.oval('f9e5be',X,Y,Z,.007,.008,.009,angle+.112*i,6,4);
    }
  }
  function beans(m,x,y,z,far){
    m.oval('446738',x,y,z,.058,.055,.016,0,11,5);
    for(let i=0;i<(far?6:23);i++){
      const a=i*2.4,u=x+.036*sin(a),v=y+.035*cos(a),h=z+.008+.011*sin(3.01*i);
      m.slab(i%3?'leaf:496b25':'leaf:8aaf4d',u,v,h,.038,.015,.01,.004,a,0,2);
      m.rod('leaf:b7bf69',[u,v,h+.006],[u+.027*cos(a),v+.027*sin(a),h+.013],.0037,6);
    }
  }
  function fry(m,x,y,z,far){
    m.oval('glaze:d7801d',x,y,z,.055,.054,.015,0,10,4);
    for(let i=0;i<(far?7:17);i++){
      const a=2.4*i,r=.036+.008*sin(i*1.833);
      const u=x+r*cos(a),v=y+r*sin(a),h=z+.006+i*.00073;
      m.slab(i%3===0?'glaze:c93814':i%2?'glaze:f9be34':'glaze:fbe497',u,v,h,.031,.019,.013,.006,a,.003,2);
      if(!(i%2)&&!far)onion(m,u,v,h+.014,i);
    }
  }
  function stew(m,x,y,z,far){
    m.post('glaze:732e17',x,y,z-.013,.069,.012,17);
    for(let i=0;i<(far?8:17);i++){
      const a=2.4*i,r=.049-.039*(i%5===0);
      const u=x+r*cos(a),v=y+r*sin(a),h=z-.009+i*.00123;
      m.slab(i%3?'glaze:a54b1b':'glaze:e0a448',u,v,h,.033,.028,.026,.006,a,.004,2);
      if(!far&&i%4===0)onion(m,u,v,h+.028,i);
    }
  }
  function spicy(m,x,y,z,far){
    m.oval('glaze:c26a21',x,y,z-.004,.074,.064,.026,0,11,5);
    if(!far)for(let i=0;i<42;i++){
      const a=i*2.4,r=.065*Math.sqrt(i/42);
      const u=x+r*cos(a),v=y+r*.87*sin(a),h=z+.024-r*.214;
      m.slab(i%5?'glaze:efa134':'glaze:aa3a1b',u,v,h,.016,.006,.006,.003,a,0,1);
      if(i%4===0)onion(m,u,v,h+.006,i);
    }
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      m.oval('fff1cd',x-.009+.016*cos(a),y+.02*sin(a),z+.028,.026,.021,.006,a,8,3);
    }
    m.oval('glaze:f7ad25',x-.008,y,z+.035,.018,.019,.009,0,10,5);
  }
  function pickles(m,x,y,z,far){
    for(let i=0;i<9;i++)m.oval(i%3?'glaze:bec277':'glaze:dd7731',x+.036*cos(i*2.4),y+.036*sin(i*2.4),z+.001*i,
      .019,.011,.013,i,far?5:8,3);
  }
  function vinegar(m,x,y,z){
    m.post('glaze:461d16',x,y,z-.007,.052,.002,16);
    for(let i=-1;i<=1;i++)m.slab('ecbd77',x+i*.006,y,z-.005,.033,.003,.002,.001,.767+i*.211,0,1);
  }
  const portions={eggTomato:fry,greens:beans,chickenPot:stew,pickle:pickles,pickles,kimchi:spicy,vinegar,
    dumplings(m,x,y,z,far){
      for(let i=-1;i<=1;i++)for(const j of [-1,1])dumpling(m,x+j*.04,y+.04*i,z+.004,.13*i,far);
    },
    porkBuns:(m,x,y,z,far)=>buns(m,x,y,z,false,far),
    vegBuns:(m,x,y,z,far)=>buns(m,x,y,z,true,far)};
  function buns(m,x,y,z,veg,far){
    for(const i of [-1,1])for(const j of [-1,1])bun(m,x+.038*i,y+.035*j,z+.006,veg,far);
  }
  function smallPlate(m,slot,far=false,pot=false){
    const x=-.108,y=slot?.092:-.071;
    if(pot){
      m.post('oak:9a6c39',x,y,.026,.083,.055,far?10:23,.085);
      m.post(amber,x,y,.026,.084,.006,20);m.post(amber,x,y,.077,.087,.009,20);
      m.post('rubber:3c2925',x,y,.058,.078,.037,18,.074);
      m.post('glaze:57361f',x,y,.091,.08,.01,22);
      if(!far)for(let j=0;j<19;j++){
        const a=PI*2*j/19;
        m.post('oak:784722',x+.084*cos(a),y+.084*sin(a),.032,.002,.046,5);
      }
    }else A.bowl(m,x,y,slot?.072:.089,slot?.067:.074,far,false,false,mint);
  }
  const tray=(m,far)=>A.tray(m,far,false,true);
  const plate=(m,far)=>smallPlate(m,0,far);
  const small=(m,far)=>smallPlate(m,1,far);
  const pot=(m,far)=>smallPlate(m,0,far,true);
  const riceBowl=(m,far)=>A.bowl(m,.074,.061,.078,.074,far,false,false,mint);
  const soup=(m,far)=>A.bowl(m,.074,-.091,.056,.071,far,false,false,amber);
  const bowlInHand=m=>A.bowl(m,0,0,.056,.071,false,false,true,amber);
  function one(m,id,slot=0,far=false){
    portions[id](m,-.108,slot?.092:-.071,id==='chickenPot'?.106:slot?.061:.067,far);
  }
  function demo(m,id,far=false){
    const [a,d]=catalogue[id];
    tray(m,far);riceBowl(m,far);soup(m,far);small(m,far);
    smallPlate(m,0,far,a==='chickenPot');
    one(m,a,0,far);one(m,d,1,far);A.rice(m,far);A.broth(m);A.sticks(m);
  }
  const bites={
    bun:m=>bun(m,0,0,0),herb:m=>bun(m,0,0,0,true),
    dumpling:m=>dumpling(m,0,0,0),
    tomato:m=>m.slab('glaze:e0a51a',0,0,-.011,.034,.024,.021,.006,.42),
    kimchiBite:m=>m.oval('glaze:da8029',0,0,0,.02,.011,.012,.56,9,4)
  };
  api.secondFood={tray,plate,small,pot,riceBowl,soup,bowlInHand,portions,catalogue,bites,one,smallPlate,demo,bun,dumpling};
})();
