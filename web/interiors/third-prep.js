// The rear worktop is behind the chefs' walking strip. Share the same
// set of cook's tools across both storeys. Clip an actual order to the
// rail while its food is being prepared, including student orders.
'use strict';
(() => {
  const api=window.SJTUInteriors,{background,text}=api.art;
  const steel='metal:aab2b0',dark='metal:394747',tin='metal:727e7c',milk='enamel:ede7cf';
  const {sin,cos}=Math;
  function utensils(m){
    // Hanging ladles sit clear of the upright condiment jars below.
    m.rod(steel,[-.438,.02,1.583],[.418,.02,1.583],.015,9);
    for(const d of [-1,1])m.box(tin,d*.387,.082,1.567,.036,.151,.032);
    for(let i=0;i<5;i++){
      const x=(i-2)*.161,y=-.002-.013*(i%2),z=1.205+.062*(i%3);
      m.rod(dark,[x,.022,1.618],[x,y,1.523],.009,6);
      m.rod(steel,[x,y,z],[x,y,1.534],.009,7,.014);
      m.rod(i%2?'oak:9e5a32':dark,[x,y,1.446],[x,y,1.554],.016,7);
      if(i===3){
        m.box(tin,x,y,z-.071,.096,.021,.102);
        m.box(steel,x,y-.009,z-.078,.092,.011,.019);
      }else{
        m.oval(tin,x,y,z,.059,.022,.063,.1,9,5);
        m.oval(steel,x,y-.011,z+.003,.048,.017,.052,.03,9,5);
      }
    }
    for(let i=-2;i<=2;i++){
      const x=i*.162,k=1.104+.035*(i%2),c=i===0?milk:i>0?'glaze:703720':'glaze:aa6631';
      m.post(c,x,.018,.973,.056,k-.973,9);
      m.post(c,x,.018,k,.056,.028,9,.029);
      m.post(dark,x,.018,k+.028,.032,.026,9);
      m.post('paper:e1d3a2',x,.018,.998,.057,.039,9);
    }
  }
  function pots(m){
    for(let j=-1;j<=1;j++){
      const x=j*.353;
      m.box(tin,x,0,.973,.328,.272,.12);
      m.box(steel,x,0,1.091,.343,.282,.018);
      m.box(dark,x,-.011,1.109,.309,.241,.007);
      if(j===0){
        m.box('leaf:67953f',x,.005,1.116,.285,.202,.022);
        for(let k=0;k<31;k++)m.box(k%2?'leaf:598442':'leaf:85ab4e',
          x+.119*cos(k*1.723),.082*sin(k*2.38),1.136,.039,.027,.012,k*1.391);
      }else{
        m.box(tin,x,-.009,1.116,.302,.237,.019);
        for(const d of [-1,1])m.box(steel,x+d*.068,0,1.131,.019,.021,.036);
        m.box(steel,x,0,1.161,.156,.021,.017);
      }
    }
  }
  function pastry(m){
    for(let k=0;k<5;k++){
      const x=(k-2)*.17,b=.973,c=k===1?'glaze:d2b06a':k===3?'glaze:8d3526':'glaze:e8d9b1';
      m.post(c,x,0,b,.07,.187,10);
      m.post(milk,x,0,b+.184,.077,.022,10);
      m.post('oak:995e32',x,0,b+.206,.033,.014,9);
      m.box('paper:f5ebd9',x,-.071,b+.066,.088,.005,.062);
    }
  }
  function rail(m){
    m.box(tin,0,0,1.616,.593,.071,.092);
    m.box(steel,0,-.041,1.652,.595,.018,.066);
    m.box(dark,0,-.031,1.623,.566,.026,.021);
    m.box('light:ffedbe',0,-.013,1.721,.599,.087,.043);
    m.box(tin,0,-.065,1.718,.627,.023,.05);
  }
  function sheet(s,t,item,i){
    const id=item+'Check';
    s.atlas.add(id,116,153,(c,w,h)=>{
      background(c,w,h,'fcf4de');
      c.fillStyle='#'+t.color;c.fillRect(0,0,w,43);
      text(c,t.name,58,23,18,'fffaf0',700,'center',105);
      text(c,(i?'B':'A')+'  ×  1',58,73,27,'23302d',720,'center',98);
      text(c,WorldConfig.items[item].name,58,110,19,'32362d',650,'center',106);
      for(let j=0;j<22;j++){
        c.fillStyle='#34373a';c.fillRect(15+j*4,128,1+j%3,14);
      }
    });
    const pose=[t.x+.691,16.066,t.h+1.369,0,1,false];
    s.part(t.zone,m=>{
      m.box('paper:d9d1b7',0,.006,-.006,.192,.01,.283);
      m.sign(id,0,-.002,.001,.19,.249);
      m.box(steel,0,-.004,.248,.036,.024,.046);
    },[pose],11).moving=true;
    return pose;
  }
  api.thirdPrep=(s,t)=>{
    const {x,h,zone,menu}=t,dessert=t.key==='candy';
    s.part(zone,rail,[[x+.691,16.131,h]],19);
    if(!dessert)s.part(zone,utensils,[[x-.773,16.212,h],[x+1.73,16.209,h]],17);
    s.part(zone,dessert?pastry:pots,[[x+.617,16.229,h]],17);
    if(dessert)s.part(zone,pastry,[[x-.739,16.23,h]],17);
    const order=t.receipts=menu.map((item,i)=>sheet(s,t,item,i));
    const handle=t.animate;
    t.animate=dt=>{
      handle(dt);
      const ticket=t.active&&t.front()?t:t.serving;
      for(let i=0;i<order.length;i++)order[i][5]=!!ticket&&ticket.elapsed>0&&ticket.item===menu[i];
    };
  };
})();
