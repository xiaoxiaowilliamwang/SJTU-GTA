// Each pair of hatches fits between two timber columns. A continuous
// pelmet hides the ducts while leaving the equipment behind the glass visible.
'use strict';
(() => {
  const api=window.SJTUInteriors,{background,text}=api.art,{PI}=Math;
  const satin='metal:bfc3c1',trim='metal:797d79',black='metal:2d3336',brass='metal:c09657';
  const stations=[
    ['roast','明炉烧味','ROAST DUCK',-5.122,['roastTwin','crispDuck']],
    ['pot','风味小炒','WOK   /   SOUP',3.961,['pepperChicken','vermicelli']],
    ['select','大众自选','CAFETERIA',-5.122,['farmPork','farmTofu']],
    ['bake','西餐厅','BAKED RICE   /   PASTA',3.961,['riceBake','creamPasta']]
  ];
  function label(s,t,j){
    const maroon=t.top?'ba592d':'8b2926';
    s.atlas.add(t.key+'Title',939,156,(c,w,h)=>{
      background(c,w,h,maroon);
      const wash=c.createLinearGradient(0,0,0,h);
      wash.addColorStop(0,'#34140053');wash.addColorStop(.739,'#ffbf7341');wash.addColorStop(1,'#49051312');
      c.fillStyle=wash;c.fillRect(0,0,w,h);
      for(const x of [136,462,783]){
        const glow=c.createRadialGradient(x,5,0,x,50,107);
        glow.addColorStop(0,'#f494386b');glow.addColorStop(1,'#ffdf6a00');
        c.fillStyle=glow;c.fillRect(x-110,0,220,h);
      }
      c.strokeStyle='#dba75b';c.lineWidth=2;c.strokeRect(11,10,w-22,h-20);
      c.beginPath();c.arc(96,79,49,0,PI*2);c.stroke();
      text(c,'0'+(j+1),96,78,48,'fff2c6',780,'center');
      text(c,t.title.split('').join('  '),475,62,59,'fff1ba',790,'center');
      text(c,t.en,475,118,21,'f8c68f',580,'center');
      text(c,'四餐',837,66,33,'ffecc0',730,'center');
      text(c,'MINHANG',838,105,17,'f8c892',660,'center');
    });
  }
  function counter(s,t,i){
    const {h,c,x,zone,top}=t,colour=top?'enamel:df7b3a':'panel:8e3029',w=9.81;
    const ceiling=top?s.fourth.roof:s.fourth.f-.246;
    label(s,t,i);
    s.solid(c,15.145,w,1.013,h,.964);
    s.solid(c-w*.5,16.547,.165,4.279,h,ceiling-h);
    s.solid(c+w*.5,16.547,.165,4.279,h,ceiling-h);
    s.part(zone,m=>{
      for(const d of [-1,1]){
        m.box('panel:d4d2c9',c+d*w*.5,16.515,h,.168,4.341,ceiling-h);
        m.box(trim,c+d*w*.5,14.472,h,.196,.156,ceiling-h);
      }
      m.box('glaze:e7dfcf',c,18.515,h,w,.186,ceiling-h);
      m.box('metal:808988',c,17.89,h,w,1.116,.873);
      m.box(satin,c,17.882,h+.877,w,1.238,.061);
      for(let j=-4;j<=4;j++){
        const u=c+j*1.047;
        m.box(satin,u,17.268,h+.113,.998,.044,.686);
        m.box(trim,u,17.226,h+.694,.414,.056,.03);
      }
      m.box('metal:9ea6a4',c,15.168,h,w,.829,.891);
      m.box('marble:ece3d2',c,15.11,h+.897,w,1.276,.074);
      m.box(satin,c,14.482,h+.872,w,.055,.079);
      for(let j=-3;j<=3;j++){
        const u=c+j*1.399;
        m.box(top?'panel:af5036':'panel:92342d',u,14.681,h+.129,1.383,.139,.766);
        m.box(brass,u,14.611,h+.821,1.369,.009,.018);
        m.box(trim,u,14.631,h,1.395,.108,.127);
      }
      m.box(colour,c,14.739,h+2.551,w,.861,ceiling-h-2.551);
      m.box(brass,c,14.308,h+2.557,w,.054,.041);
      m.box(brass,c,14.303,ceiling-.176,w,.049,.019);
      m.box(top?'enamel:a64824':'enamel:782c23',c,14.33,h+2.417,w,.166,.131);
      m.sign(t.key+'Title',c,14.291,h+2.659,6.191,1.033,0,true);
      for(const j of [-1,0,1]){
        const u=c+j*2.192;
        m.box(trim,u,14.19,ceiling-.132,.144,.439,.081);
        m.post(black,u,14.062,ceiling-.223,.071,.118,12,.061);
        m.post('lit:ffdf91',u,14.062,ceiling-.232,.063,.011,12);
      }
      // Front and back faces of a recessed steel hood, followed by the
      // narrow strip light beneath the pass. Leave a clear serving opening.
      m.box(steelGrey,c,17.829,h+2.288,5.331,1.363,.37);
      m.box(trim,c,17.129,h+2.294,5.24,.044,.064);
      for(let j=-2;j<=2;j++){
        m.box(satin,c+j*1.008,17.218,h+2.215,.94,.049,.148);
        for(let k=-4;k<=4;k++)m.box(black,c+j*1.008+k*.097,17.185,h+2.228,.036,.037,.107);
      }
      m.box(satin,c,14.947,h+2.416,w,.659,.128);
      m.box('lit:fff1d9',c,14.813,h+2.405,w-.253,.102,.016);
      for(const [left,right] of [[c-w*.5+.068,x-1.11],[x+1.11,c+w*.5-.068]]){
        const d=right-left,u=(left+right)*.5;
        api.fixtures.glazing(m,u,14.915,h+.965,d,1.456,Math.round(d/1.367),0,.415,'glass:9eb1ab');
        m.box(satin,u,14.767,h+1.363,d,.441,.038);
      }
      api.fixtures.glazing(m,x,14.916,h+2.016,2.217,.391,2,0,0,'glass:acbabb');
      for(const d of [-1,1])m.box(trim,x+d*1.11,14.907,h+.973,.061,.174,1.444);
      m.contact(c,14.731,h+.004,10.479,1.364,.487);
    });
    for(const u of [x,c-3.101,c+3.101])s.illuminate(u,14.271,h+2.428,3.674);
  }
  const steelGrey='metal:969e9c';
  api.fourthWindows=s=>{
    const q=s.fourth;
    q.stations=stations.map(([key,title,en,x,menu],i)=>{
      const top=i>1,zone=top?s.rooms.upperHall:s.rooms.dining,h=top?q.f:q.b;
      const t={key,title,en,x,menu,zone,h,top,c:i%2?3.743:-6.07};
      counter(s,t,i);return t;
    });
  };
})();
