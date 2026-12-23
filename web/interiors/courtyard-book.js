// A paper theatre for the East lounge. All dimensions are in metres.
// The three cuts lie flat under the cover. Each rotates about its own crease.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,sin,cos}=Math;
  const x=9.919,y=-17.112,z=.615,half=PI/2;
  function artwork(atlas){
    atlas.add('cover',748,440,(c,w,h)=>{
      const foil='#ffe3a6';
      c.fillStyle='#8e1c31';c.fillRect(-3,-3,w+6,h+6);
      c.strokeStyle=foil;
      for(const [b,l] of [[12,3],[20,1]]){c.lineWidth=l;c.strokeRect(b,b,w-2*b,h-2*b)}
      c.textAlign='center';c.fillStyle=foil;
      c.font='bold 103px "Songti SC","Noto Serif CJK SC",serif';
      for(let i=0;i<4;i++)c.fillText('漫游交大'[i],w/2+(i-1.5)*124,174);
      c.font='bold 20px "PingFang SC",sans-serif';c.fillText('闵 行 校 园    ·    东 中 院',w/2,72);
      c.font='15px Georgia,serif';c.fillText('M I N H A N G      /      A   P O P - U P   B O O K',w/2,212);
      // Fine foil lines on the cloth repeat the horizontal gallery windows.
      c.lineWidth=2;
      for(const sign of [-1,1]){
        c.save();c.translate(w/2,0);c.scale(sign,1);
        const project=(u,v)=>[190+u*96,359+u*30-v*(105+u*42)];
        for(let j=0;j<=3;j++){
          c.beginPath();c.moveTo(0,359-j*35);c.lineTo(...project(0,j/3));c.lineTo(...project(1,j/3));c.stroke();
          if(!j)continue;
          for(let i=0;i<7;i++)c.strokeRect(i*26+4,363-j*35,16,22);
          for(let i=0;i<=6;i++){
            c.beginPath();c.moveTo(...project(i/6,j/3));c.lineTo(...project(i/6,(j-1)/3));c.stroke();
          }
        }
        c.restore();
      }
      c.fillRect(52,388,644,3);
      for(let i=0;i<7;i++)c.fillRect(163+i*67,398,26,2);
    });
    atlas.add('sky',742,350,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#52899a');g.addColorStop(.8,'#f3e1bb');
      c.fillStyle=g;c.fillRect(-3,-3,w+6,h+6);
      c.fillStyle='#ffda80';c.beginPath();c.arc(508,112,69,0,2*PI);c.fill();
      c.fillStyle='#fff4d8';
      for(const [x,y,w] of [[39,119,201],[124,95,75],[408,145,200],[533,131,131]]){
        c.beginPath();c.roundRect(x,y,w,8,4);c.fill();
      }
      c.strokeStyle='#2a5861';c.lineWidth=3;
      for(const [x,y] of [[301,93],[353,69],[390,104]]){
        c.beginPath();c.moveTo(x-18,y-8);c.lineTo(x,y);c.lineTo(x+17,y-10);c.stroke();
      }
      for(let i=0;i<40;i++){
        c.fillStyle=i%3?'#387365':'#5e8d76';
        c.beginPath();c.arc(i*20,283+25*sin(i*2.8),52+8*sin(i),0,PI*2);c.fill();
      }
    });
    atlas.add('ticket',570,67,(c,w,h)=>{
      c.fillStyle='#f1e6ca';c.fillRect(-3,-3,w+6,h+6);
      c.fillStyle='#872536';c.textAlign='center';
      c.font='bold 36px "Songti SC",serif';c.fillText('东 中 院',119,47);
      c.font='20px Georgia,serif';c.fillText('E A S T    C O U R T Y A R D',389,41);
      c.fillRect(220,13,2,40);
    });
  }
  function board(m){
    m.contact(0,0,0,.578,.394,.7);
    m.slab('leather:702839',0,0,0,.407,.251,.006,.005);
    m.slab('paper:ded0ac',0,0,.006,.397,.242,.007,.003);
    m.slab('paper:fbf0d6',0,0,.013,.395,.238,.001,.002);
    m.box('leather:812339',0,.123,.002,.406,.007,.027);
    m.box('fabric:d1a551',0,.126,.017,.405,.002,.002);
    m.sheet('ticket',0,-.094,.0144,.28,.033);
    // A stepped strip supports the three hinges above the page. The taller
    // back cut can then fold over the two smaller ones without intersecting.
    for(const [u,w,h] of [[.088,.378,.016],[.025,.346,.007],[-.026,.151,.003]]){
      m.box('paper:cbb48a',0,u,.014,w,.006,h);
      m.box('paper:fff7de',0,u-.002,.0141,w,.002,h);
      m.contact(0,u-.003,.013,w*1.2,.043,.49);
    }
    for(let i=-3;i<=3;i++){
      const v=i*.046;
      m.box('inlay:d8c7a7',v,-.054,.0141,.037,.0008,.00034);
    }
    for(const d of [-1,1]){
      m.box('paper:b58552',d*.178,0,.0143,.001,.218,.0004);
      m.box('paper:b58552',d*.159,-.093,.0143,.017,.001,.0004);
    }
    m.box('fabric:ba263c',.158,-.115,.0057,.014,.072,.0005);
  }
  function lid(m){
    m.slab('leather:832137',0,-.124,0,.407,.251,.006,.005);
    m.sheet('cover',0,-.124,.0063,.391,.233);
    m.box('paper:fff0cd',0,-.124,-.002,.391,.234,.002);
    const point=(u,v)=>[u*.187,-.123+v*.109,-.0024];
    m.quad('print:ffffff',point(-1,1),point(1,1),point(1,-1),point(-1,-1),m.atlas.uv('sky'));
  }
  const brick='paper:ae4535',stone='paper:f7e6c4',glass='paper:275161';
  function school(m){
    const block=(mat,x,y,z,w,h,d=.0011)=>m.box(mat,x,y,z,w,d,h);
    block(brick,0,.001,0,.332,.101,.002);
    for(let i=0;i<3;i++){
      const h=.004+i*.033;
      block(stone,0,-.0007,h+.027,.336,.0035);
      for(let j=-5;j<=5;j++){
        const x=j*.029;
        block(stone,x,-.001,h,.022,.024);
        block(glass,x,-.002,h+.0015,.018,.021);
        block('paper:83a09d',x-.003,-.0028,h+.008,.011,.013);
        block(stone,x,-.0035,h+.001,.001,.021);
      }
    }
    for(const d of [-1,1]){
      block(brick,d*.157,-.003,0,.065,.125,.004);
      for(let i=0;i<4;i++){
        const h=.003+i*.03;
        block(stone,d*.157,-.006,h+.025,.067,.002);
        for(const k of [-1,1]){
          const u=d*.157+k*.013;
          block(glass,u,-.006,h,.019,.021);
          block('paper:a9b9ad',u-.004,-.007,h+.004,.008,.017);
        }
      }
      block(stone,d*.157,-.004,.123,.066,.004,.006);
    }
    m.box('paper:ece2c8',0,-.004,.1,.245,.005,.004);
    m.box(glass,0,-.006,0,.045,.001,.026);
    m.box(stone,0,-.007,.025,.056,.003,.003);
  }
  function trees(m){
    for(const [a,h,t] of [[-.149,.061,'436958'],[-.119,.047,'85a55a'],[-.078,.063,'447d69'],
      [.079,.054,'a0aa5d'],[.127,.075,'376958'],[.158,.043,'74904d']]){
      m.box('oak:8d6c43',a,0,0,.003,.002,h);
      for(let j=0;j<3;j++){
        const k=j-1;
        m.oval('paper:'+t,a+.012*k,-j*.0011,h-.006*Math.abs(k),.0155,.0019,.023,0,8,4);
      }
      m.rod('paper:e8cd89',[a,-.0042,.016],[a,-.0042,h+.002],.00065,4);
      m.rod('paper:e8cd89',[a,-.0042,h-.013],[a+.011,-.0042,h-.003],.00065,4);
    }
  }
  function sculpture(m){
    for(const [i,letter] of ['111100111001111','001001001101111','111010010010010','101101101101111'].entries()){
      for(let j=0;j<15;j++)if(letter[j]==='1'){
        const u=(i-1.5)*.037+(j%3-1)*.009,h=(4-Math.floor(j/3))*.009;
        m.box('paper:ba2431',u,-.0007,h,.00893,.002,.009);
        m.box('paper:ef6350',u,-.0018,h+.005,.0054,.0006,.0009);
      }
    }
    m.box('paper:775335',0,-.0007,0,.15,.002,.0022);
  }
  api.courtyardBook=(s,zone)=>{
    const atlas=s.addAtlas(896),g={...zone,atlas};
    artwork(atlas);
    const state=s.courtyardBook={open:0,target:0};
    s.part(g,board,[[x,y,z,half]],14);
    const fold=(build,hinge,height)=>{
      const pose=[x-hinge,y,z+height,half,1,true];
      pose.tilt=new Float32Array([1,0,1,0]);
      const part=s.part(g,build,[pose],14);
      part.tiltable=part.moving=true;
      return angle=>{pose.tilt[2]=cos(angle);pose.tilt[3]=sin(angle)};
    };
    const cover=fold(lid,.124,.035),rear=fold(school,.088,.030);
    const middle=fold(trees,.025,.021),front=fold(sculpture,-.026,.017);
    const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
    function set(t){
      cover(-1.94*ease(t/.91));
      rear(half*(1-ease((t-.19)/.65)));
      middle(half*(1-ease((t-.29)/.64)));
      front(half*(1-ease((t-.41)/.59)));
    }
    set(0);
    s.action({x,y,z:z+.059,r:1.43,aimed:true,precise:true,facing:.63,hands:true,
      label:()=>state.target?'合上立体书 · 东中院':'翻开立体书 · 东中院',
      run:()=>{
        state.target=1-state.target;
        s.manager.audio?.slide?.();
      }});
    s.update(dt=>{
      if(state.open===state.target)return;
      const step=s.manager.reducedMotion?1:dt/1.26;
      state.open=state.target?Math.min(1,state.open+step):Math.max(0,state.open-step);
      set(state.open);
    });
  };
})();
