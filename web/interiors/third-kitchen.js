// Four serving hatches, porcelain bowls and a refrigerated street counter.
// The cooks have a separate work aisle behind the low pass.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,D=api.thirdFood;
  const {PI,sin,cos}=Math;
  const steel='metal:a1aaa9',trim='metal:515b5a',slate='stone:4b4d47',brass='metal:c2a262',black='metal:2b3334';
  function scan(m,key){
    m.slab(black,0,0,0,.354,.264,.027,.023);
    m.post(steel,0,.017,.012,.032,.215,11);
    m.box(black,0,.021,.189,.487,.054,.33);
    m.sign(key+'Till',0,-.01,.213,.451,.272,0,true);
    m.box('lit:68dfa8',.16,-.009,.2,.062,.009,.007);
    m.box(steel,0,-.067,.029,.188,.145,.027);
    m.box('glass:66888e',0,-.07,.051,.156,.118,.012);
    for(let i=-2;i<=2;i++)m.box(black,i*.034,.048,.044,.021,.041,.031);
  }
  function shelf(m,c,h,i){
    const base=c-3.374,top=h+2.902;
    const tones=['224780','a33328','1e6057','95412a'];
    const color=tones[i],face=i===1?'f1efe7':i===3?'oak:9b613a':'panel:'+color;
    m.box('stone:dedbcf',c,16.498,h,6.963,.186,3.674);
    for(let g=0;g<6;g++){
      m.box('metal:b6b5ac',c,16.398,h+.186+g*.457,6.961,.019,.011);
    }
    for(let j=-7;j<=7;j++)m.box('metal:b6b5ab',c+j*.454,16.398,h+1.091,.009,.021,1.86);
    m.box('metal:707878',c,16.238,h+.884,6.954,.391,.089);
    m.box('metal:a5abaa',c,16.219,h+1.764,6.941,.423,.069);
    for(let j=0;j<10;j++){
      const x=base+.353+.662*j;
      if(j===1||j===7)continue;
      const r=.073+.013*(j%3),z=h+1.836;
      for(let k=0;k<3+j%2;k++){
        m.post('glaze:eee9d6',x,16.183,z+k*.041,r*.698,.057,11,r);
        m.post(i===2?'glaze:618f89':'glaze:8796be',x,16.183,z+k*.041+.055,r,.006,11);
      }
      m.post(j%2?'enamel:b85b35':'metal:c0bba7',x+.219,16.127,z,.041,.142,9,.034);
      m.post(black,x+.219,16.127,z+.137,.032,.022,9);
    }
    for(let j=-2;j<=2;j++){
      const u=c+1.321*j;
      m.box('metal:929893',u,15.921,h+2.254,1.301,.968,.434);
      m.box(trim,u,15.917,h+2.243,1.26,.823,.03);
      for(let k=-3;k<=3;k++)m.box('metal:747d79',u+k*.14,15.846,h+2.223,.077,.722,.043);
    }
    // Light well with an inset title and visible end returns.
    m.box(black,c,14.976,h+2.072,6.962,1.154,.117);
    m.box(face,c,14.778,h+2.117,6.93,.45,.967);
    m.box('light:ffe6b9',c,14.722,h+2.063,6.654,.184,.023);
    m.box(black,c,14.726,h+3.045,6.971,.474,.061);
    m.box(brass,c,14.517,h+2.181,6.93,.088,.037);
    m.box(brass,c,14.517,h+3.036,6.929,.087,.028);
    const key=api.thirdPanels.stalls[i].key;
    m.sign(key+'Strip',c,14.548,h+2.218,6.639,.807);
    m.box('panel:565852',c,15.065,top+.177,6.796,.652,.224);
    for(let j=-13;j<=13;j++){
      const u=c+j*.252;
      m.box('metal:7c807a',u,14.739,top+.177,.176,.061,.192);
    }
  }
  function port(m,c,x,h,i){
    const tile=i===0?'glaze:2c4b73':i===2?'glaze:2d6661':'oak:ab673b';
    m.box(black,c,15.092,h+.022,6.774,.973,.941);
    for(let j=-7;j<=7;j++){
      const u=c+j*.45;
      m.box(tile,u,14.591,h+.139,.445,.028,.802);
      if(i!==3)for(let k=1;k<=6;k++)m.box('metal:75796a',u,14.576,h+.142+.114*k,.446,.006,.004);
      else m.box('oak:7e4826',u,14.575,h+.139,.029,.009,.811);
    }
    m.box(brass,c,14.583,h+.141,6.766,.039,.017);
    m.slab('stone:cac6ba',c,15.013,h+.961,6.962,1.202,.083,.023);
    m.box('light:ffd7a4',c,14.553,h+.941,6.769,.092,.031);
    m.box(steel,c,14.482,h+.935,6.941,.049,.061);
    // The lower half is clear in front of the pass and garnishes.
    for(const side of [-1,1]){
      const u=x+side*.817;
      m.box(trim,u,14.788,h+1.043,.054,.062,1.036);
      m.box(steel,u,14.752,h+1.051,.021,.015,1.013);
    }
    F.glazing(m,x,14.79,h+1.861,1.621,.208,1,0,0,'glass:a7bbc0');
    const left=c-3.391,right=c+3.391;
    for(const [a,b] of [[left,x-.826],[x+.826,right]]){
      const u=(a+b)/2,w=b-a;
      F.glazing(m,u,14.781,h+(i===0&&u>x?1.519:1.042),w,i===0&&u>x?.552:1.027,Math.ceil(w/1.887),0,.219,'glass:b1c4c2');
      m.box(steel,u,14.771,h+1.966,w,.146,.102);
    }
    m.box(steel,x,14.74,h+1.857,1.683,.087,.011);
    for(let j=-1;j<=1;j++)m.box(trim,x,14.551+j*.058,h+1.045,1.331,.011,.004);
  }
  function cold(m,h){
    const x=3.555;
    m.box('enamel:eceae1',x,15.089,h+.073,3.904,1.104,.827);
    m.box(black,x,14.616,h+.031,3.896,.179,.117);
    m.box(steel,x,15.051,h+.898,3.962,1.168,.058);
    m.sign('rockSugar',x,14.531,h+.123,3.726,.829);
    for(const d of [-1,1]){
      const u=x+1.947*d;
      m.box(trim,u,14.509,h+.934,.062,.061,.688);
      m.box(trim,u,15.579,h+.929,.064,.073,.681);
      m.box('glass:aab8bc',u,15.046,h+.939,.016,1.064,.636);
      m.box(steel,u,15.048,h+1.576,.084,1.132,.059);
    }
    m.face('glass:adbdc1',x,14.501,h+.962,3.889,.624);
    for(const d of [-1,1]){
      m.face('glass:adbdc1',x+1.435*d,15.574,h+.965,.957,.616);
      m.box(trim,x+.957*d,15.575,h+.962,.015,.022,.612);
    }
    m.box(steel,x,15.622,h+.954,3.881,.054,.02);
    m.box('glass:afbfbf',x,15.055,h+1.598,3.881,1.124,.011);
    for(const v of [14.499,15.618]){
      m.box(steel,x,v,h+1.588,3.941,.023,.015);
      if(v>15)m.box('light:fff5d2',x,v-.012,h+1.584,3.809,.018,.007);
    }
    m.box(slate,x,15.042,h+.955,3.799,1.042,.016);
    for(let j=-56;j<=56;j++){
      m.box(steel,x+.0331*j,14.606,h+.961,.017,.122,.012);
    }
    for(let i=-3;i<=3;i++){
      const u=x+.531*i;
      m.slab('melamine:f3f2e9',u,14.873,h+.971,.518,.392,.022,.024);
      m.slab('melamine:f0efdd',u,15.278,h+.972,.517,.398,.106,.022);
      m.slab('melamine:f6f2e9',u,15.257,h+1.073,.524,.396,.026,.027);
    }
    for(const d of [-1,1]){
      m.box('ash:b98c65',x+2.664*d,15.078,h+.129,1.388,.942,.829);
      m.box('stone:e8ded1',x+2.664*d,15.045,h+.958,1.442,1.135,.081);
      for(let j=0;j<5;j++)m.box('oak:7a482e',x+2.676*d+(j-2)*.243,14.602,h+.15,.011,.017,.773);
    }
  }
  function basket(m){
    m.post('oak:8d6836',0,0,.009,.367,.063,32,.418);
    for(let i=0;i<3;i++)m.post('ash:c9a75d',0,0,.017+i*.024,.394+i*.015,.014,32);
    m.post('oak:c7a257',0,0,.079,.421,.006,32);
    for(let j=0;j<44;j++){
      const a=j*PI/22;
      m.rod('ash:dfba69',[.382*cos(a),.382*sin(a),.007],[.422*cos(a),.422*sin(a),.079],.005,5);
    }
  }
  function portion(m){
    m.post('metal:7f8986',0,0,0,.049,.043,12,.089);
    m.post('metal:ced1cc',0,0,.041,.093,.008,12);
    m.post('glaze:773633',0,0,.046,.081,.005,12);
    for(let k=-1;k<=1;k++)D.slice(m,.029*k,.009*cos(k),.066,k*1.23,true);
  }
  function kettle(m){
    m.post('metal:858d8e',0,0,.002,.273,.301,28);
    m.post(steel,0,0,.298,.287,.017,28);
    m.post('metal:596767',0,0,.315,.262,.016,28);
    m.post('glaze:d09f5c',0,0,.331,.245,.004,28);
    for(const k of [-1,1])m.box(steel,.292*k,0,.238,.079,.154,.032);
    m.contact(0,0,.001,.821,.822,.661);
  }
  function garnish(m){
    for(let k=-1;k<=1;k+=2){
      const x=.263*k;
      m.slab(steel,x,0,0,.499,.346,.044,.032);
      m.slab(trim,x,0,.04,.463,.318,.019,.031);
      m.slab(k<0?'leaf:57903d':'glaze:b66d2c',x,0,.056,.444,.298,.014,.02);
      m.rod(steel,[x-.007,.074,.061],[x+.057,.161,.162],.007,9);
      m.oval(steel,x,.069,.085,.039,.056,.01,.262,12,5);
      for(let j=0;j<88;j++){
        const u=x+.203*sin(j*12.391),v=.131*cos(j*4.614);
        if(k<0)m.box(j%3?'leaf:447a29':'leaf:95b543',u,v,.071,.024,.011,.009,j*.614);
        else m.oval(j%3?'glaze:c88444':'glaze:d29849',u,v,.079,.014,.009,.008,j*.61,6,4);
      }
    }
    for(const d of [-1,1])m.box(trim,d*.507,.211,.001,.026,.038,.134);
    m.box(black,0,.213,.117,1.244,.032,.306);
    m.sign('thirdSpices',0,.193,.133,1.201,.272);
  }
  api.thirdKitchen=(s,t,i)=>{
    const {zone,h,x,key}=t;
    const c=i%2?3.555:-3.555;
    // Guests stop at the counter. The shelf, end partitions and rear
    // bench leave an actual service aisle for the staff.
    s.block(c-3.512,14.454,c+3.512,15.626,h,3.54);
    s.block(c-3.512,16.211,c+3.512,16.741,h,3.54);
    for(const d of [-1,1])s.solid(c+3.466*d,15.921,.163,.738,h,2.853);
    s.part(zone,m=>{
      shelf(m,c,h,i);
      for(const d of [-1,1])m.box('stone:cecdc4',c+d*3.43,15.98,h,.126,1.212,2.46);
      if(i===1)cold(m,h);else port(m,c,x,h,i);
      if(i%2===0){
        m.box('e1dfd5',-.053,15.597,h,.206,2.13,3.641);
        m.box(steel,0,15.585,h,.242,2.186,.254);
      }
    });
    s.part(zone,m=>scan(m,key),[[x+(i===1?-2.986:i===3?-1:1),i===1?14.842:14.615,h+(i===1?1.039:1.048)]],27);
    if(i===0){
      s.part(zone,basket,[[-1.099,15.132,h+1.049,.085]],17);
      const ring=(n,r)=>Array.from({length:n},(_,i)=>[r,2*PI*i/n]);
      const bowls=[...ring(10,.311),...ring(3,.111)];
      s.part(zone,portion,bowls.map(([r,a],i)=>[-1.099+r*cos(a),15.132+r*sin(a),
        h+1.134,i*1.738]),16);
      s.part(zone,garnish,[[-2.61,14.588,h+1.049,0]],16);
    }
    if(i!==1)s.part(zone,kettle,[[x-.946,15.173,h+1.048]],19);
  };
})();
