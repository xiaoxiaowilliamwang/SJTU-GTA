// Detailed, handheld versions of the four chilled drinks and the endcap
// meals. The shelf uses the lighter models in market-goods.js.
'use strict';
(() => {
  const api=window.SJTUInteriors,{film,canEnd}=api.packSurface;
  const {PI,sin,cos}=Math;
  const fresh={
    bread:{h:.117,k:.941,portion:'95 g',note:'牛 奶 · 烘 焙'},
    rice:{h:.127,k:.916,taper:.521,portion:'112 g',note:'海 苔 · 粳 米'},
    milk:{h:.151,k:.962,portion:'250 mL',note:'鲜 乳 · 冷 藏'},
    tea:{h:.152,k:.809,portion:'450 mL',note:'冷 泡 · 乌 龙'},
    water:{h:.154,k:.79,portion:'550 mL',note:'饮 用 · 矿 泉 水'},
    redbull:{h:.128,k:1.021,portion:'250 mL',note:'罐 装 · 能 量 饮 品'}
  };
  function paint(c,w,h,id){
    if(api.marketArt.editions[id]){
      api.marketArt.drinkArt(c,w,h,id);
      return;
    }
    const bread=id==='bread',main=api.marketArt.colors[id];
    const cream='fff2cf';
    api.art.background(c,w,h,cream);
    c.fillStyle='#'+main;c.fillRect(11,11,w-22,h-22);
    c.fillStyle='#'+cream;c.fillRect(16,16,w-32,h-32);
    const word=(t,y,size,tone=main)=>api.art.text(c,t,w*.5,h*y,h*size,tone,700,'center',w*.86);
    c.fillStyle='#'+main;c.fillRect(24,24,w-48,h*.145);
    word('闵 行  ·  鲜 食',.12,.068,cream);
    word(WorldConfig.items[id].name,.337,.194);
    word(fresh[id].note,.512,.069);
    const box=(tone,...r)=>{c.fillStyle='#'+tone;c.fillRect(...r)};
    box(main,22,h*.581,w-44,3);
    c.save();c.beginPath();c.rect(24,h*.59,w-48,h*.237);c.clip();
    api.plates.illustration(c,24,h*(bread?.476:.51),w-48,h*.49,bread?'grain':'lake',bread?0:1);
    c.restore();
    word(fresh[id].portion,.893,.068);
  }
  function cap(m,x,y,z,r,h,tint){
    m.post('dfd9c9',x,y,z,r*.968,.003,32);
    m.post(tint,x,y,z+.002,r,h-.004,32);
    m.post(tint,x,y,z+h-.002,r,.002,32,r-.0016);
    for(let j=0;j<36;j++){
      const a=j*PI/18;
      m.box(tint,x+r*cos(a),y+r*sin(a),z+.003,.00078,.00117,h-.006,a);
    }
  }
  function milk(m){
    const side=.0365,fold=.005,H=.111,top=.143;
    const white='paper:fff6e2',green='paper:1c665e';
    m.slab(white,0,0,0,.077,.073,H,.0034);
    m.slab(green,0,0,.003,.0776,.0736,.009,.0034);
    for(const d of [-1,1]){
      m.quad(white,[-d*.038,-d*side,H],[d*.038,-d*side,H],
        [d*.038,-d*fold,top],[-d*.038,-d*fold,top]);
      const A=[d*.038,-d*side,H],B=[d*.038,d*side,H],C=[d*.037,0,top];
      const X=[d*.026,0,.127];
      m.tri('paper:d4ddd3',A,B,X);m.tri('paper:b1c7b9',A,X,C);m.tri(white,C,X,B);
      m.box('paper:609884',d*.03854,0,.017,.0006,.044,.081);
      for(let i=0;i<10;i++)m.box('f8ead4',d*.0389,.001,.023+i*.007,.00028,i%3?.032:.021,.002);
    }
    m.box(green,0,0,top-.001,.076,.009,.009);
    m.box(white,0,0,top+.004,.0763,.0092,.001);
    api.groceries.cartonCap(m,side-fold,top-H,-(side+fold)/2,(H+top)/2,true);
    m.sign('packCover',0,-.0369,.013,.071,.093);
    m.sign('packDetails',0,.0369,.013,.071,.093,PI);
  }
  function bottle(m,id){
    const can=id==='redbull',tea=id==='tea';
    const {h}=fresh[id],n=40;
    const tint=api.marketArt.editions[id][0][0];
    const base=can?'metal:e7bd5a':tea?'glaze:b87335':'glaze:8abdc6';
    const pale=tea?'d4a75b':'cde7ed';
    const r=can?.0384:tea?.0349:.0337;
    const H=h-(can?.011:.043),bottom=can?.011:.026;
    m.post(can?'metal:ced5c9':pale,0,0,0,r-.005,.006,n,r);
    m.post(base,0,0,.006,r,H-.006,n);
    if(can)canEnd(m,r,h);
    else{
      m.post(base,0,0,H,r,.003,n,r-.0015);
      m.post(base,0,0,H+.003,r-.0015,.015,n,.017);
      m.post(pale,0,0,H+.018,.017,.005,n,.015);
      m.post(tint,0,0,H+.023,.0164,.0028,n);
      cap(m,0,0,H+.0258,.016,.0172,tint);
      for(let j=0;j<4;j++)m.post(base,0,0,.009+j*.0042,r+.0009,.0014,n,r+.0001);
      m.post(pale,0,0,H+.002,r-.00068,.0016,n,r-.00143);
    }
    m.post(tint,0,0,bottom-.001,r+.00046,H-bottom,n);
    for(const d of [-1,1]){
      film(m,d>0?'packCover':'packDetails',(u,t)=>{
        const a=(u-.5)*2.271;
        return [d*(r+.00072)*sin(a),-d*(r+.00072)*cos(a),bottom+(H-bottom-.002)*t];
      },24,1);
    }
    for(const d of [-1,1]){
      const a=1.338*d;
      m.box('paper:ebe1bf',r*sin(a),-r*cos(a),bottom,.0013,.0016,H-bottom-.002,a);
    }
  }
  function seal(m,z,w,tint){
    m.box(tint,0,0,z,w,.004,.0105);
    for(let i=0;i<3;i++)m.box('f5cc86',0,0,z+.001+i*.0028,w,.0046,.00087);
    for(let d of [-1,1])for(let j=-13;j<=13;j++){
      const x=j*w/28;
      m.tri(tint,[x-w/56,-d*.002,z+.0099],[x+w/56,-d*.002,z+.0099],[x,0,z+.012]);
    }
  }
  function bread(m){
    const crust='paper:d68a44',gold='e5a657';
    m.slab(crust,0,0,.002,.115,.079,.061,.021,0,.009);
    m.oval(gold,0,0,.057,.058,.041,.035,0,24,12);
    for(let j=-2;j<=2;j++){
      const x=j*.022;
      const z=.057+.035*Math.sqrt(1-(x/.058)**2);
      m.oval('bc682c',x,0,z-.004,.005,.027,.005,.397,10,5);
      m.oval('f9d58d',x+.002,.001,z-.003,.003,.026,.005,.397,10,5);
    }
    for(let j=0;j<39;j++){
      const a=j*2.377,r=Math.sqrt((j+.5)/40)*.94;
      const z=.057+.035*Math.sqrt(1-r*r);
      m.oval(j%2?'f9dfaa':'f1cc84',r*.058*cos(a),r*.041*sin(a),z,.001,.0022,.0009,a*2,6,3);
    }
    m.slab('glass:efcd92',0,0,0,.121,.086,.096,.013,0,.009);
    for(const d of [-1,1]){
      m.quad('glass:e7a454',[-d*.05,-d*.037,.089],[d*.05,-d*.037,.089],
        [d*.055,-d*.002,.106],[-d*.055,-d*.002,.106]);
      m.tri('glass:ecbd78',[d*.052,-.037,.087],[d*.052,.037,.087],[d*.054,0,.106]);
    }
    seal(m,.105,.111,'c18737');
    m.sign('packCover',0,-.0433,.007,.072,.076);
    m.sign('packDetails',0,.0433,.004,.077,.083,PI);
  }
  function rice(m){
    // The narrow printed tab continues down the film in front and
    // behind. Leave the sloping side faces free to show the rice.
    const leaf='nori:26372a',paper='paper:fff4db';
    for(const d of [-1,1]){
      const side=d*.0602;
      m.tri(leaf,[-side,-d*.034,.003],[side,-d*.034,.003],[0,-d*.034,.118]);
      const point=(u,t,lip=0)=>[d*(.0602*(1-t)+lip),u,.003+.115*t];
      m.quad('e9e3c9',point(-.024,0),point(.024,0),point(.024,1),point(-.024,1));
      for(const k of [-1,1]){
        const a=k*.034,b=k*.023;
        m.quad(leaf,point(a,0),point(b,0),point(b,1),point(a,1));
        m.quad('glass:f5f6ed',point(a,0,.0007),point(0,0,.0007),point(0,1,.0007),point(a,1,.0007));
      }
      for(let i=0;i<61;i++){
        const t=.036+.869*((i*13)%61)/61;
        const p=point(.021*sin(i*15.382+d),t,-.00062);
        m.oval(i%3?'fff7de':'ccc8aa',...p,.0019,.0025,.0016,i*.7,5,3);
      }
      m.box('glaze:cfcdb5',0,-d*.0343,.002,.004,.0004,.109);
      for(const k of [-1,1])m.box('glaze:817a62',k*.0014,-d*.0346,.002,.0004,.0003,.108);
    }
    m.slab('233827',0,0,0,.121,.068,.005,.002,0,.0006);
    m.box(paper,0,-.035,.012,.046,.0009,.052);
    m.sign('packCover',0,-.03555,.013,.044,.05);
    m.box(paper,0,.035,.004,.056,.001,.054);
    m.sign('packDetails',0,.03558,.004,.055,.054,PI);
    m.box('b8482f',0,0,.108,.011,.071,.017);
    m.box('f5e4a4',0,0,.125,.011,.071,.002);
    for(const [i,x,z] of [[1,0,.099],[2,.043,.009],[3,-.043,.009]]){
      m.sign('peel'+i,x,-.03584,z,.011,.012);
    }
  }
  function build(m,id){
    if(id==='milk')milk(m);
    else if(id==='bread')bread(m);
    else if(id==='rice')rice(m);
    else bottle(m,id);
  }
  api.marketFresh={fresh,paint,build};
})();
