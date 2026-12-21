// The short return of the serving counter meets the diagonal partition.
// Shelf and espresso machine are independent of the customer counter.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,sin,cos}=Math;
  const warm='light:ffbc59',metal='metal:393737',black='panel:333334',oak='oak:9a6948';
  function stack(m){
    m.contact(0,0,.002,.236,.239,.52);
    m.post('paper:edebe2',0,0,.002,.037,.109,14,.048);
    for(let i=0;i<12;i++){
      const z=.107+.009*i;
      m.post('paper:dfd8c9',0,0,z,.047,.009,14);
      m.post('paper:f7f5ed',0,0,z+.004,.051,.005,14);
    }
    m.post('paper:a39a87',0,0,.215,.042,.002,14);
  }
  function bean(m){
    m.slab('paper:604835',0,0,0,.16,.121,.252,.017);
    m.box('paper:97734d',0,0,.197,.169,.087,.071);
    m.box('paper:bd966d',0,-.011,.256,.167,.055,.015);
    m.box('paper:efe3d3',0,-.062,.057,.104,.003,.091);
    m.box('paper:92633f',0,-.064,.096,.047,.002,.026);
    m.contact(0,0,0,.297,.218,.61);
  }
  function autoMill(m){
    m.slab('metal:1b2123',0,0,.001,.278,.374,.047,.026);
    m.post('metal:474241',0,.038,.048,.127,.317,17,.101);
    m.box('metal:302d2c',0,-.074,.232,.194,.168,.153);
    m.box('metal:595655',0,-.143,.181,.094,.069,.052);
    m.box('lit:caccba',0,-.16,.284,.121,.003,.048);
    m.post('metal:181818',0,.036,.361,.119,.061,16,.081);
    m.post('glass:aabab4',0,.036,.411,.072,.231,18,.143);
    m.post('stone:533720',0,.036,.417,.059,.146,18,.111);
    for(let j=0;j<28;j++){
      const r=.102*Math.sqrt((j+.5)/28);
      m.oval(j%3?'oak:4d2c1c':'oak:6d4733',sin(j*2.39)*r,.036+cos(j*2.39)*r,.565,.019,.012,.009,j,6,3);
    }
    m.post(metal,0,.036,.641,.144,.019,18);
    m.contact(0,0,.003,.373,.5,.61);
  }
  function returnWall(s,z){
    const {top,lake,street}=s.lotus;
    const angle=Math.atan2(-17.5,16.4),c=cos(angle),u=sin(angle);
    function block(x,h,w,depth,height,art){
      const y=top(x),loc=(i,t)=>[x+i*c+t*u,y+i*u-t*c];
      s.partition(...loc(-w*.5,depth*.5),...loc(w*.5,depth*.5),h,height,depth*.5);
      s.part(z,m=>{
        const box=(mat,i,t,b,W,D,H)=>m.box(mat,...loc(i,t),h+b,W,D,H,angle);
        box(metal,0,depth*.493,.039,w,depth-.04,height-.059);
        box('metal:252629',0,depth-.026,.013,w-.047,.031,.113);
        box(black,0,depth-.009,.118,w-.023,.032,height-.131);
        box('metal:5f5b56',0,depth-.009,height-.046,w+.022,.055,.059);
        m.sign(art,...loc(0,depth+.012),h+.152,w-.097,height-.262,angle);
        if(art==='lotusFlower'){
          box(metal,0,depth+.016,.125,.006,.013,height-.159);
          for(const sign of [-1,1]){
            const p=k=>[...loc(.071*sign,depth+.096),h+k];
            m.rod('metal:252425',p(.942),p(1.265),.018,8);
            for(const b of [.971,1.235])m.rod(metal,p(b),[...loc(.071*sign,depth),h+b],.012,7);
          }
        }
        const [a,b]=loc(0,depth);
        m.contact(a,b,h,w*1.318,depth*2.4,.461,angle);
      });
    }
    block(8.244,lake,2.223,.539,2.533,'lotusFlower');
    block(13.264,street,1.512,.237,2.284,'lotusWalk');
  }
  api.lotusBar=(s,z)=>{
    const {lake:h,top}=s.lotus,t=h+1.028;
    const {espresso,carafe,stoneware}=api.coffeeTools;
    const line=[4.34,9.596,5.965,10.879];
    // No route behind equipment. The staff aisle is one metre wide.
    s.block(.145,9.576,4.33,12.639,h,1.028);
    s.partition(...line,h,1.029,.087);
    s.block(0,12.41,4.553,12.533,h,3.166);
    s.part(z,m=>{
      const counter=(x,y,X,Y)=>{
        const a=Math.atan2(Y-y,X-x),l=Math.hypot(X-x,Y-y);
        const box=(mat,d,z,w,b,k)=>m.box(mat,(x+X)*.5-d*sin(a),(y+Y)*.5+d*cos(a),h+z,w,b,k,a);
        box('metal:57524b',.392,.002,l-.02,.576,.135);
        box(warm,.073,.086,l,.023,.042);
        box('panel:403a37',.345,.109,l,.696,.887);
        box('metal:786a5d',.015,.977,l+.014,.051,.026);
        box('marble:dfd9c6',.338,.991,l+.017,.806,.037);
        box('light:ffd082',.014,.108,l+.01,.042,.017);
        m.contact((x+X)/2,(y+Y)/2,h,l*1.209,.813,.607,a);
      };
      counter(.201,9.596,4.341,9.596);counter(...line);
      for(let i=0;i<6;i++)m.box('metal:383431',.367+.694*i,9.59,h+.142,.008,.014,.828);
      m.box('metal:292d2b',.411,9.921,h+.156,.477,.625,.79);
      // Cabinet and backlit shelf. Warm bands surround the work area.
      m.box('panel:71665c',2.341,12.474,h,4.39,.152,3.044);
      m.box('metal:686361',2.391,12.139,h+.04,4.213,.509,.927);
      m.box('marble:999285',2.391,12.052,h+.956,4.205,.682,.055);
      m.box('panel:cb9a6c',2.396,12.359,h+1.081,4.211,.046,1.177);
      for(const z of [1.847,2.269]){
        m.box(oak,2.382,12.154,h+z,3.996,.405,.046);
        m.box(warm,2.382,12.011,h+z-.019,3.943,.047,.026);
        m.box('metal:b38a50',2.382,11.939,h+z,3.997,.027,.024);
      }
      for(const u of [.706,2.229,4.011]){
        m.box('metal:56453a',u,12.318,h+1.271,.023,.045,1.22);
        for(const z of [1.847,2.269])m.box('metal:635449',u,12.173,h+z-.05,.02,.314,.052);
      }
      // Return vent above the work station.
      m.slab('ebe8dc',1.319,12.244,h+2.56,1.291,.255,.368,.027);
      m.box('metal:626259',1.319,12.11,h+2.581,1.227,.024,.079);
      for(let i=0;i<3;i++)m.box('metal:c8c6b9',1.332,12.094,h+2.59+.021*i,1.161,.023,.009);
      m.box('light:a5f2b3',1.778,12.115,h+2.704,.067,.009,.013);
      m.slab('metal:acb0a9',.584,11.853,h+.996,.651,.836,.799,.031);
      for(let j=0;j<3;j++)m.slab('metal:575351',.582,11.414,h+1.042+.236*j,.542,.068,.038,.01);
      m.slab('metal:232326',2.303,10.124,t,1.13,.322,.268,.033);
      m.slab('metal:363736',2.303,10.117,t+.249,1.142,.349,.042,.023);
      for(let j=0;j<4;j++){
        m.slab('paper:c2ac89',4.113,9.857,t+j*.044,.207,.278,.053,.017,.037*j);
      }
      for(const [a,u] of [['take',.682],['pay',3.895]]){
        m.box(metal,u,9.628,t,.356,.141,.014);
        m.slab(metal,u,9.628,t+.011,.363,.024,.156,.009);
        m.sign('lotus'+a,u,9.613,t+.019,.344,.139);
      }
      for(const u of [.977,2.897]){
        m.box('metal:302d28',u,12.491,h+3.038,.021,.047,6.41);
      }
    });
    s.part(z,espresso,[[2.182,11.978,h+1.011]],32);
    s.part(z,autoMill,[[1.33,11.94,h+1.011],[2.887,11.94,h+1.011]],29);
    s.part(z,stack,[[2.981,10.058,t],[3.127,10.058,t],[3.273,10.058,t],
      [3.932,11.947,h+1.011],[4.069,11.944,h+1.011],[4.211,11.947,h+1.011]],18);
    s.part(z,bean,Array.from({length:7},(_,i)=>[.703+.184*i,12.087,h+1.893,.09*sin(2*i)]),17);
    s.part(z,carafe,[[2.977,12.107,h+1.893],[3.504,12.085,h+1.893],[3.563,11.991,h+1.011]],16);
    s.part(z,stoneware,[[.981,12.087,h+2.315],[1.319,12.074,h+2.315],[2.464,12.08,h+1.893]],15);
    s.illuminate(2.35,11.67,h+2.169,2.838);
    returnWall(s,z);
  };
})();
