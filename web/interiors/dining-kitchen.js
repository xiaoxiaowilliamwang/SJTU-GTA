// First dining hall. Keep the contents in serving pans distinct from the
// player's plate. The same recipes supply the closer, smaller table servings.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,cos,sin,sqrt}=Math,steel='metal:c1c8c6',iron='metal:626b70';
  function random(seed){
    return ()=>((seed=seed*48271%2147483647)/2147483647);
  }
  // Each portion is an irregular, sloping cap. The hidden base is open.
  // Bounds are chosen so the base always overlaps the sauce underneath.
  function piece(m,color,x,y,z,w,d,h,turn,rnd,peak=.55){
    const c=cos(turn),s=sin(turn),n=7;
    const tip=[x+w*(rnd()-.5)*.37,y+d*(rnd()-.5)*.27,z+h];
    const point=(u,v,q)=>[x+w*u*c-d*v*s,y+w*u*s+d*v*c,z+h*q];
    let first,prev;
    for(let i=0;i<=n;i++){
      const a=(i+rnd()*.215)*2*PI/n,k=.82+.27*rnd();
      const u=k*cos(a),v=k*sin(a),t=peak*(.85+.28*rnd());
      const side=i===n?first:[point(u,v,0),point(t*u,t*v,.66+.245*rnd())];
      if(prev){
        m.quad(color,prev[0],side[0],side[1],prev[1]);
        m.tri(color,prev[1],side[1],tip);
      }else first=side;
      prev=side;
    }
    return tip;
  }
  function sprinkle(m,color,tip,a,length=.014,width=.003){
    const [x,y,z]=tip,c=cos(a),s=sin(a);
    const p=(u,v,q)=>[x+u*c*length-v*s*width,y+u*s*length+v*c*width,z+q];
    m.quad(color,p(-1,-1,-.001),p(1,-1,-.001),p(1,1,.001),p(-1,1,.002));
    m.quad(color,p(-1,1,.002),p(1,1,.001),p(1,0,.003),p(-1,0,.004));
  }
  const recipes=[
    ['632318','702313','aa4421','9e411b','662519','b96727','7d2415'], // braised pork
    ['4b6a23','255625','578426','aac443','39883a','497d21','94b33a'],
    ['c14b17','eb9020','d6300e','faaf2f','f2c439','ba2612','ffd96d'],
    ['b46c30','f6cc91','a85223','c94923','ffdda9','c57634','ecc091'],
    ['6e3f19','713618','609531','862c0e','ba6721','e39e3b','dc3a17'],
    ['ad661b','e59832','c87519','e6ac3b','de7821','b05c20','c08d19']
  ];
  function serving(m,id,seed){
    const rnd=random(seed),colors=recipes[id];
    m.slab('glaze:'+colors[0],0,0,.071,.355,.487,.026,.047);
    const count=id===1?74:54;
    for(let j=0;j<count;j++){
      const a=j*2.39996,t=sqrt((j+.21)/count);
      const u=t*cos(a),v=t*sin(a);
      // A squircle distribution fills the pan without spilling over its rim.
      const x=.143*u/sqrt(1-.484*v*v);
      const y=.207*v/sqrt(1-.484*u*u);
      const l=.83+.39*rnd();
      const leafy=id===1,skin=id===0;
      const h=(.979-t*t*.429)*(.073+.015*rnd());
      const color=colors[1+Math.floor(rnd()*6)];
      const tip=piece(m,'glaze:'+color,x,y,.094,
        l*(leafy?.054:.041),l*(leafy?.022:.036),h,a+rnd(),rnd,leafy?.42:.739);
      if(leafy||skin&&j%3===0)
        sprinkle(m,leafy?'aed25b':'edb263',tip,a+.238,l*(leafy?.033:.017),.004*l);
      if(id!==1&&rnd()<.54)
        sprinkle(m,['518532','437324','87ad35','e9d389'][j%4],tip,a*3.2,.014*l,.0043*l);
    }
  }
  function pan(m){
    m.slab('metal:7b8585',0,0,.002,.384,.513,.079,.047);
    m.slab(steel,0,0,.077,.406,.535,.016,.047);
    m.slab(iron,0,0,.088,.373,.503,.007,.044);
    m.contact(0,0,-.001,.552,.755,.764);
  }
  function spoon(m){
    m.rod(steel,[-.101,.153,.128],[.079,.38,.347],.009,7,.013);
    m.rod(iron,[.037,.327,.296],[.082,.384,.352],.015,7,.012);
    m.oval(steel,-.102,.15,.13,.057,.063,.017,0,10,4);
  }
  function station(m){
    m.box(iron,0,0,0,4.783,.592,.025);
    m.slab(steel,0,0,.02,4.79,.595,.014,.023);
    m.box(iron,0,-.28,.033,4.739,.016,.006);
  }
  function hotpot(m,kind){
    const black='leather:37201b',red='glaze:713722';
    m.post(black,0,0,.002,.102,.095,22,.137);
    m.post(red,0,0,.086,.142,.019,22,.138);
    m.post(black,0,0,.102,.137,.014,22,.13);
    for(const d of [-1,1])m.slab(red,d*.143,0,.082,.068,.079,.021,.018,0,.006,2);
    m.post('glaze:'+(kind?'bc6826':'632616'),0,0,.116,.121,.003,22);
    m.contact(0,0,.001,.391,.362,.623);
  }
  function stew(m,kind){
    const rnd=random(51335+kind*17119);
    for(let j=0;j<25;j++){
      const a=j*2.399,r=.097*sqrt(j/25);
      const mat=j>15?'glaze:'+(j%2?'5e902e':'a8b93d'):
        'glaze:'+(kind?['ffc472','ed8a23','e1b865']:['a84426','b46c31','62281c'])[j%3];
      const tip=piece(m,mat,r*cos(a),r*sin(a),.118,.032,.024,.037-r*.23,a+.39,rnd);
      if(!(j%4))sprinkle(m,j%3?'619b42':'d6170e',tip,a,.011);
    }
  }
  const sweets=[['7a2227','b02928','f1d5ab','863235'],['f7db99','e32717','eadfbf','ffffc8'],['dfa134','e07226','ae4621','f3a33c']];
  function bowl(m,k){
    m.post('bcbcbb',0,0,.003,.061,.017,14);
    m.post('f9f3eb',0,0,.014,.067,.063,18,.099);
    m.post('ffffff',0,0,.075,.101,.011,18,.1);
    m.post('glaze:'+sweets[k][0],0,0,.086,.092,.002,18);
    m.contact(0,0,0,.313,.298,.587);
  }
  function topping(m,k){
    const rnd=random(134148+k*17);
    for(let i=0;i<(k===2?12:24);i++){
      const a=i*2.399,r=(k===2?.017:.015)*sqrt(i);
      const d=k===2?.032:.009+.009*rnd();
      piece(m,'glaze:'+sweets[k][1+i%3],r*cos(a),r*sin(a),.087,d,d*.738,d*(k===2?1.36:.7),a,rnd);
    }
  }
  function portionStack(m,far){
    if(far){
      m.post('eee7d8',0,0,0,.087,.196,9,.121);
      m.post('d9d6cf',0,0,.196,.096,.001,9);
      return;
    }
    m.contact(0,0,.004,.389,.342,.571);
    for(let i=0;i<7;i++){
      const h=i*.024;
      m.post(i%3?'eae5d6':'ddd4c6',0,0,h,.071,.048,16,.12);
      m.post('fff7ed',0,0,h+.044,.123,.008,16);
    }
    m.post('dbd6cd',0,0,.195,.103,.001,16);
  }
  function backbench(m){
    for(const d of [-1,1]){
      m.post(iron,d*.956,0,0,.026,1.129,8);
      m.box(steel,d*.953,-.135,.567,.037,.314,.059);
    }
    m.box(iron,0,-.143,.618,2.019,.417,.047);
    m.box(steel,0,-.348,.632,2.018,.024,.041);
    m.box('lit:fff5cd',0,-.303,.595,1.75,.055,.022);
    for(const j of [-1,0,1]){
      const x=-.35+j*.414;
      m.slab('metal:99a3a5',x,-.164,.666,.37,.347,.164,.022);
      m.slab('metal:d5d7cf',x,-.16,.829,.392,.369,.016,.026);
      m.box(iron,x,-.144,.843,.111,.023,.019);
    }
    for(let j=0;j<3;j++){
      const x=.372+j*.159,h=.213+j*.039;
      m.post(['c27c2a','801a15','f0c165'][j],x,-.203,.666,.066,h,10,.063);
      m.post('f1ead3',x,-.203,.706,.069,.092,10);
      m.post(iron,x,-.203,.666+h,.046,.032,10,.028);
    }
    m.rod(iron,[-.74,-.376,.388],[-.75,-.377,.628],.008,6);
    m.oval(steel,-.737,-.357,.356,.072,.029,.079,0,10,4);
  }
  function counter(s,z,b){
    const level=b+1.002,tops=level+.035;
    const windows=[-5.68,0,5.68],rail=windows.map(x=>[x,21.681,level]);
    const stacks=windows.flatMap(x=>[-1,1].flatMap(side=>[0,1,2].map(j=>[x+side*(1.45+.29*j),22.1,level])));
    s.part(z,station,rail,30);
    for(const far of [true,false])
      s.part(z,m=>portionStack(m,far),stacks,18).detail={distance:5.127,far};
    s.part(z,backbench,windows.map(x=>[x,24.484,b+.993]),27);
    const each=Array.from({length:11},(_,i)=>[(i-5)*.423,21.666,tops]);
    s.part(z,pan,each,29);
    s.part(z,spoon,[each[1],each[4],each[7],each[10]],11);
    const menu=[3,4,1,0,2,1,4,5,3,0,2];
    for(const [id,hex] of recipes.entries()){
      const poses=each.filter((_,i)=>menu[i]===id);
      s.part(z,m=>serving(m,id,7421+137*id),poses,8).detail={distance:5.7,far:false};
      s.part(z,m=>m.slab('glaze:'+hex[2],0,0,.074,.351,.485,.047,.043),poses,19)
        .detail={distance:5.7,far:true};
    }
    // The centre pot and the front red-bean portion are the two servings
    // physically handed out by the side windows. Their toppings share poses.
    const samples=s.cafe.samples={};
    const choices=s.cafe.sweets=[];
    for(const kind of [0,1]){
      const pots=[];
      for(let j=0;j<12;j++)if(j%2===kind)
        pots.push([-5.68+(j-5.5)*.385,21.673+.071*sin(j*1.24),tops,(j%3-1)*.184]);
      if(!kind)samples.main=pots[3];
      const clay=s.part(z,m=>hotpot(m,kind),pots,11);
      clay.moving=true;
      clay.detail={distance:6.73,far:false};
      const potsFar=s.part(z,m=>{
        m.post('48271f',0,0,0,.099,.116,10,.135);
        m.post(kind?'ce8525':'8c481e',0,0,.116,.116,.017,8);
        for(const x of [-.141,.141])m.box('512a1c',x,0,.082,.049,.066,.021);
      },pots,23);
      potsFar.moving=true;
      potsFar.detail={distance:6.73,far:true};
      s.part(z,m=>stew(m,kind),pots,5).moving=true;
    }
    for(let k=0;k<3;k++){
      const poses=[];
      for(let j=0;j<6;j++)for(let r=0;r<2;r++)
        poses.push([5.68+(j+6*((k+1)%3)-8.5)*.251+.032*r,21.539+.246*r,tops,j*2.4+.39*r]);
      choices.push(poses[4]);
      if(!k)samples.sweet=poses[4];
      const porcelain=s.part(z,m=>bowl(m,k),poses,9);
      porcelain.moving=true;
      porcelain.detail={distance:5.383,far:false};
      const distant=s.part(z,m=>{
        m.post('eee9de',0,0,.004,.056,.082,8,.1);
        m.post(sweets[k][0],0,0,.086,.094,.004,8);
      },poses,23);
      distant.moving=true;
      distant.detail={distance:5.383,far:true};
      s.part(z,m=>topping(m,k),poses,4).moving=true;
    }
  }
  // The game menu promises two different vegetables or a second meat.
  // Split the serving into sectors, with a few overlapping greens on top.
  function plate(m,rich,chicken,far=false){
    const rnd=random(7609),x=-.107,y=-.031;
    const dark='glaze:82351e',light='glaze:d58439';
    if(far){
      m.oval(chicken?light:dark,x-.034,y-.013,.073,.066,.081,.043,0,9,4);
      m.oval(rich?(chicken?dark:light):'588837',x+.045,y+.019,.073,.052,.069,.032,-.46,8,4);
      return;
    }
    m.post('glaze:'+(chicken?'a75a29':'762616'),x,y,.065,.102,.007,28);
    // Braised pork and golden chicken have different colour, cut and skin.
    for(let i=0;i<31;i++){
      const a=i*2.4,t=sqrt(i/31),u=.084*cos(a)*t,v=.084*sin(a)*t;
      if(!rich&&t>.393&&u+.43*v>.005)continue;
      const pale=rich&&u-.2*v>.018?!chicken:chicken;
      const k=.85+.26*rnd(),w=k*(pale?.026:.022),d=k*(pale?.013:.018);
      const tone=(pale?['cf772c','a94e1e','bc6829','df9344']:['79341e','85381c','662219','a44625'])[i%4];
      const tip=piece(m,'glaze:'+tone,x+u,y+v,.071,w,d,(.052-.023*t*t)*k,a,rnd,pale?.53:.82);
      if(i%4===0)sprinkle(m,pale?'eeae55':'de9647',tip,a+.19,.009,.003);
      if(rnd()<.5)sprinkle(m,i%3?'659833':'a4b24c',tip,a+1.21,.006,.002);
    }
    // Folded leafy greens with pale stems, then a small portion of diced
    // carrots and sweet corn. Keep the stems embedded at their lower ends.
    for(let i=0;i<(rich?6:18);i++){
      const a=rich?1.14+.96*rnd():.389+1.43*rnd(),k=(rich?.086:.05)+rnd()*(rich?.008:.035);
      const U=x+k*cos(a),V=y+k*sin(a),f=a+.97*rnd(),Z=.073+rnd()*.022;
      const p=(u,v,h)=>[U+u*cos(f)-v*sin(f),V+v*cos(f)+u*sin(f),Z+h];
      const A=p(-.021,0,-.007),B=p(-.004,0,.009),C=p(.017,0,.008);
      for(const d of [-1,1]){
        const D=p(.002,.013*d,.003),E=p(-.012,.009*d,.003);
        const color=d===1?(i%2?'699c39':'428039'):'2d6623';
        m.tri(color,A,d>0?B:E,d>0?E:B);
        m.quad(color,B,d>0?C:E,D,d>0?E:C);
      }
      m.rod('bad271',p(-.031,0,-.011),B,.003,5,.0016);
    }
    if(!rich)for(let i=0;i<31;i++){
      const a=i*2.4,t=.032*sqrt(i/31),U=x+.062+cos(a)*t,V=y-.029+sin(a)*t;
      const z=.072+rnd()*.012;
      if(i%2)m.box('ed8432',U,V,z,.012,.011,.013,a);
      else m.oval('ffca46',U,V,z+.006,.008,.006,.005,a,7,4);
    }
  }
  api.canteenKitchen={counter,plate};
})();
