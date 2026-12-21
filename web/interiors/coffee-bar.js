// Street café counter. All loose pieces below use the counter surface as z=0.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api,{PI,sin,cos}=Math,H=PI/2;
  const steel='metal:c1c2bc',ink='metal:252b2b',gold='metal:c39458',porcelain='enamel:f3edde';
  function ring(m,mat,x,y,z,r,tube,n=16){
    const p=i=>[x+r*sin(i*2*PI/n),y,z+r*cos(i*2*PI/n)];
    for(let i=0;i<n;i++)m.rod(mat,p(i),p(i+1),tube,5);
  }
  function coffeeTin(m){
    m.post(ink,0,0,0,.072,.015,10);
    m.post('enamel:936537',0,0,.012,.071,.192,12);
    m.post(gold,0,0,.202,.075,.018,12);
    m.post('metal:503327',0,0,.22,.019,.019,9);
    api.marketPack.band(m,'bagPrint',.072,.042,.128,12,1);
  }
  function coffeeBag(m){
    m.slab('paper:c69459',0,0,.003,.162,.095,.236,.024);
    m.box('paper:b77c43',0,0,.233,.163,.043,.037);
    m.box('paper:e5b880',0,-.012,.259,.167,.033,.017);
    m.sign('bagPrint',0,-.049,.067,.112,.136);
    m.contact(0,0,0,.224,.149,.55);
  }
  function stoneware(m){
    // Two nested bowls with handles, stacked mouth-down with a saucer.
    m.post(porcelain,0,0,.003,.087,.011,16);
    m.post('enamel:d8d2bd',0,0,.014,.089,.009,16);
    for(let j=0;j<2;j++){
      const z=.025+.076*j,clay=j?'enamel:225350':porcelain;
      m.post(clay,0,0,z,.068,.023,14,.062);
      m.post(clay,0,0,z+.022,.062,.046,14,.044);
      m.post(clay,0,0,z+.066,.044,.009,14,.038);
      m.post('enamel:ccaa7c',0,0,z+.074,.032,.003,14);
      const x=j?-.066:.066;
      ring(m,clay,x,0,z+.033,.024,.006,9);
    }
    m.contact(0,0,.002,.258,.227,.65);
  }
  function tallBag(m){
    m.slab('paper:284d40',0,0,.002,.148,.106,.191,.016);
    m.box('paper:335e50',0,0,.186,.148,.089,.026);
    m.box('paper:234535',0,0,.211,.153,.041,.031);
    m.box('paper:ca994d',0,-.009,.236,.157,.035,.008);
    m.sign('bagPrint',0,-.055,.043,.088,.108);
    m.contact(0,0,0,.214,.147,.55);
  }
  function carafe(m){
    m.post(ink,0,0,.002,.085,.018,16);
    m.post('metal:a9aca1',0,0,.019,.082,.106,16,.056);
    m.post('metal:6c7973',0,0,.124,.056,.03,11,.054);
    m.post(ink,0,0,.153,.056,.015,12);
    m.post('metal:adb4aa',0,0,.166,.057,.026,11,.051);
    m.post('oak:795131',0,0,.192,.028,.018,10);
    m.rod('metal:989e9d',[-.06,0,.063],[-.128,0,.167],.019,8,.011);
    m.rod('metal:989e9d',[-.128,0,.167],[-.146,0,.179],.011,8,.009);
    ring(m,'oak:734426',.078,0,.106,.043,.009,11);
    m.contact(0,0,.002,.257,.213,.62);
  }
  function syrup(m,index){
    const body=['enamel:71402a','enamel:b07132','enamel:955526','enamel:452e25'][index];
    m.post(body,0,0,0,.041,.218,12);
    m.post(body,0,0,.216,.041,.047,12,.019);
    m.post('enamel:8f6140',0,0,.263,.019,.049,10);
    m.post('eee6d9',0,0,.049,.042,.137,12);
    m.post('d2ae71',0,0,.052,.043,.007,12);
    m.post('d2ae71',0,0,.176,.043,.007,12);
    api.marketPack.band(m,'syrup'+index,.043,.061,.114,12,2);
    m.post('cedbd6',0,0,.302,.026,.027,9);
    m.post(steel,0,0,.32,.009,.05,7);
    m.box(ink,.03,0,.368,.092,.03,.018);
    m.post(ink,.072,0,.359,.009,.018,7);
  }
  function phone(m){
    const red='enamel:bc2f26',crimson='enamel:911e1d';
    m.slab(crimson,0,0,.001,.17,.166,.022,.012);
    m.box('metal:302d29',0,0,.022,.124,.124,.272);
    for(let i=0;i<4;i++){
      const a=H*i,u=sin(a),v=-cos(a);
      const cross=(t,z,w,h,mat=red)=>m.box(mat,u*.071+cos(a)*t,v*.071+sin(a)*t,z,w,.015,h,a);
      cross(0,.017,.145,.067);cross(0,.271,.143,.046);
      for(let j=0;j<6;j++)cross(0,.086+j*.036,.147,.005);
      for(let j=0;j<4;j++)cross((j-1.5)*.046,.073,j===0||j===3?.018:.005,.2);
      cross(0,.282,.105,.025,'enamel:eedab4');
      for(let j=0;j<6;j++)m.box(crimson,u*.08+cos(a)*(.012*j-.03),
        v*.08+sin(a)*(.012*j-.03),.289,.007,.003,.01,a);
    }
    m.slab(crimson,0,0,.312,.17,.165,.013,.013);
    m.oval(red,0,0,.321,.088,.083,.03,0,14,5);
    m.contact(0,0,0,.244,.231,.611);
  }
  function grinder(m){
    m.slab('oak:613e2d',0,0,.003,.211,.205,.027,.023);
    m.post(ink,0,0,.03,.083,.207,11,.065);
    m.slab('oak:8d5b31',0,-.071,.046,.111,.067,.094,.009);
    m.oval(gold,0,-.113,.103,.013,.014,.012);
    m.rod(steel,[-.154,0,.206],[.156,0,.206],.014,8);
    for(const side of [-1,1]){
      const x=side*.119;
      m.rod(ink,[x-.019,0,.206],[x+.019,0,.206],.034,9);
      const p=i=>[x,sin(i*PI/9)*.109,.206+cos(i*PI/9)*.109];
      for(let j=0;j<18;j++){
        m.rod(ink,p(j),p(j+1),.009,5);
        if(j%3===0)m.rod(ink,p(j),[x,0,.206],.006,6);
      }
    }
    m.rod('oak:af7339',[.118,-.091,.259],[.192,-.091,.259],.009,7,.014);
    m.post(gold,0,0,.231,.035,.053,9);
    m.post('metal:745233',0,0,.275,.042,.124,16,.112);
    m.post(gold,0,0,.394,.116,.012,16);
    m.post(ink,0,0,.406,.112,.009,16);
    m.oval(gold,0,0,.417,.029,.029,.017);
  }
  // The right brew head and its tray register with the moving cup in service.
  function espresso(m){
    const stainless='metal:b5b2a6',dark='metal:414444';
    for(const d of [-1,1])for(const k of [-1,1])m.post(ink,d*.368,k*.196,.003,.026,.044,8);
    m.slab(stainless,0,0,.046,.907,.542,.103,.032);
    m.slab(dark,0,.139,.144,.873,.258,.276,.02);
    m.slab('metal:aead9e',0,0,.408,.899,.545,.213,.034);
    m.slab(dark,0,.003,.611,.922,.563,.029,.028);
    m.box('metal:5a605c',0,.008,.145,.783,.016,.275);
    m.box('metal:555e5e',0,-.153,.148,.804,.219,.006);
    for(let j=-19;j<=19;j++)m.box(steel,.019*j,-.156,.154,.009,.201,.004);
    for(const i of [-1,1]){
      m.slab(ink,.42*i,.036,.128,.062,.446,.313,.013);
      m.box('light:fff1bf',.186*i,-.19,.401,.205,.063,.011);
      m.rod(ink,[.35*i,-.256,.512],[.35*i,-.321,.512],.051,13);
      m.box('e6d9b5',.35*i,-.323,.528,.005,.009,.027);
      const dx=.159*i;
      for(let a=0;a<2;a++)for(let j=-1;j<=1;j++){
        m.box(dark,dx+j*.044,-.276,.473+a*.061,.037,.031,.037);
        m.box('light:b2eee8',dx+j*.044,-.294,.483+a*.061,.011,.006,.013);
      }
      m.post(dark,dx,-.12,.35,.065,.055,15);
      m.post(steel,dx,-.12,.333,.058,.03,17);
      m.post(ink,dx,-.123,.325,.039,.012,14);
      m.post(steel,dx,-.12,.304,.012,.023,10);
      m.rod('metal:625749',[dx,-.132,.349],[dx+.055*i,-.235,.349],.014,9);
      m.rod(ink,[dx+.055*i,-.235,.349],[dx+.135*i,-.358,.351],.017,9,.024);
      m.rod(steel,[.346*i,-.121,.404],[.315*i,-.16,.237],.008,7);
      m.rod(steel,[.315*i,-.16,.237],[.321*i,-.128,.204],.008,7);
      m.post(steel,.36*i,.236,.628,.007,.093,7);
      m.post(steel,.36*i,-.224,.628,.007,.093,7);
      m.rod(steel,[.36*i,.236,.714],[.36*i,-.224,.714],.008,7);
      for(let j=-2;j<=2;j++){
        m.post(porcelain,j*.129,i*.127,.643,.054,.068,11,.04);
        m.post('enamel:eae3d2',j*.129,i*.127,.708,.032,.006,11);
      }
    }
    // Vents and fasteners remain visible from the door and waiting line.
    for(const k of [-1,1]){
      m.box('metal:99988f',.455*k,.022,.179,.013,.368,.223);
      for(let i=0;i<8;i++)m.box('metal:282a29',.464*k,.033,.204+i*.022,.006,.247,.008);
      for(const y of [-.211,.214])for(const h of [.457,.565])
        m.rod(dark,[.448*k,y,h],[.456*k,y,h],.007,8);
      m.box('metal:4a514c',.452*k,.024,.466,.009,.281,.093);
      m.sign('blend',.459*k,.024,.47,.231,.08,k*H);
    }
    m.box(ink,0,-.274,.456,.126,.024,.097);
    m.sign('steamGauge',0,-.288,.472,.111,.057,0,true);
    m.box('metal:3b3833',0,-.275,.063,.186,.009,.057);
    m.contact(0,0,0,1.09,.671,.74);
  }
  function till(m){
    m.slab(ink,0,0,.015,.343,.196,.034,.016);
    m.box('metal:65594a',0,0,.038,.051,.041,.136);
    m.slab(ink,0,0,.144,.392,.044,.245,.011);
    m.box('metal:6d756e',0,-.022,.14,.36,.009,.007);
    m.sign('brewLCD',0,-.023,.16,.351,.215,0,true);
    m.box('metal:435353',0,.03,.184,.286,.051,.161);
    m.box('lit:5d8773',0,.058,.203,.239,.006,.122);
    m.contact(0,0,.001,.565,.39,.56);
  }
  function slice(m){
    // Rolled matcha sponge in a crimped paper liner.
    m.slab('paper:ede6d0',0,0,.003,.138,.137,.015,.013);
    m.rod('b5b86b',[0,-.037,.066],[0,.037,.066],.054,14);
    m.rod('f7eac5',[0,-.04,.066],[0,-.037,.066],.042,14);
    const p=i=>{
      const r=.00251*i;return [r*cos(i*.715),-.043,.066+r*sin(i*.715)];
    };
    for(let i=0;i<16;i++)m.rod('889342',p(i),p(i+1),.003,5);
    for(const [x,y] of [[-.023,.055],[.012,.084],[-.002,.059]])
      m.oval('682c24',x,-.047,y,.005,.005,.006,0,6,3);
  }
  function pastry(m){
    m.slab('enamel:d8caba',0,0,.003,.144,.153,.011,.012);
    m.post('613529',0,0,.013,.059,.089,14);
    for(const z of [.027,.053,.077])m.post('f8edcd',0,0,z,.06,.009,14);
    m.post('f7e6cf',0,0,.102,.059,.013,14);
    for(let n=0;n<5;n++)m.oval(porcelain,.039*sin(n*1.256),.039*cos(n*1.256),.117,.017,.017,.012,0,6,3);
    m.oval('a2231d',0,0,.131,.02,.02,.023);
    m.rod('457438',[0,0,.152],[.021,.005,.163],.002,5);
  }
  function casework(s,z,top){
    s.solid(2.947,4.454,2.087,.642,top,.586);
    s.part(z,m=>{
      m.slab('metal:323936',2.947,4.454,top,2.094,.631,.079,.032);
      for(const dx of [-.997,0,.997]){
        for(const dy of [-.275,.275])m.box(ink,2.947+dx,4.454+dy,top+.065,.024,.024,.507);
        m.box(steel,2.947+dx,4.454,top+.565,.024,.595,.026);
      }
      for(const y of [4.176,4.731]){
        m.face('glass:bbd5d8',2.947,y,top+.061,2.002,.496);
        m.box(ink,2.947,y,top+.565,2.026,.03,.029);
        m.box('light:fff1ca',2.947,y+.012,top+.552,1.971,.013,.014);
      }
      for(const h of [.079,.247,.407,.577])
        m.box('metal:c1b79e',2.947,4.454,top+h,2.001,.53,.009);
      for(let j=0;j<3;j++){
        const h=top+.071+.164*j;
        m.box('enamel:c5d2d1',2.947,4.454,h,2.011,.531,.009);
        m.box(gold,2.947,4.176,h-.01,2.001,.011,.015);
      }
      for(let i=0;i<2;i++){
        const x=2.443+.996*i;
        m.box('oak:54372b',x,4.126,top+.003,.62,.047,.176);
        m.sign('label'+s.coffee.sweets[i],x,4.098,top+.013,.583,.157,0,true);
      }
      for(const x of [1.95,3.943])
        m.face('glass:b2d4d4',x,4.454,top+.066,.556,.491,H);
    });
    const rack=s.coffee.rack={};
    for(const [side,id] of s.coffee.sweets.entries()){
      const cells=rack[id]=[];
      for(const j of [1,2,0])for(const i of [1,2,0,3]){
        if(j===2&&i===side*3)continue;
        const x=2.094+.229*i+.993*side,y=4.315+.033*sin(i*.942+j+3*side);
        cells.push([x,y,top+[.089,.258,.418][j],.127*sin(i+j*2+side),.926,true]);
      }
      s.part(z,side?pastry:slice,cells,17).moving=true;
    }
  }
  function oven(m){
    m.box('metal:858888',0,0,0,1.525,.696,1.977);
    for(let j=0;j<2;j++){
      const h=.257+j*.782;
      m.box(ink,0,-.346,h,1.428,.067,.633);
      m.box('glass:ae9e84',0,-.386,h+.069,1.231,.018,.462);
      m.box('metal:9a958b',0,-.416,h+.565,.966,.077,.044);
      for(const u of [-.42,.42])m.box(steel,u,-.396,h+.562,.02,.073,.037);
      for(const y of [h+.075,h+.227,h+.379]){
        m.box('metal:7a553a',0,-.394,y,1.133,.019,.065);
        m.box('lit:bc7533',0,-.405,y+.038,1.111,.013,.009);
      }
    }
    m.box('metal:4d4645',0,-.363,1.716,1.423,.054,.176);
    for(let i=-2;i<3;i++){
      m.rod(steel,[i*.233,-.379,1.803],[i*.233,-.43,1.803],.057,12);
      m.box('light:eec091',i*.233,-.434,1.821,.009,.01,.021);
    }
  }
  function backbar(s,z,b){
    const jars=[],bags=[],pots=[],mugs=[],green=[];
    s.solid(.91,8.517,10.294,1.797,b,1.078);
    s.solid(4.783,8.297,2.702,2.08,b,2.76);
    s.part(z,m=>{
      m.box('oak:644635',.886,8.526,b,10.273,1.732,.878);
      m.box('stone:403831',.88,8.526,b+.874,10.32,1.789,.059);
      m.box('metal:26332f',.187,8.122,b+.939,5.716,.384,2.178);
      for(const x of [-2.651,-.75,1.168,3.059])m.box('oak:815c3b',x,7.885,b+.956,.073,.53,1.071);
      for(let k=0;k<4;k++){
        const h=b+.98+k*.349;
        m.box('oak:ad8254',.187,7.797,h,5.788,.458,.037);
        m.box(gold,.187,7.558,h,5.718,.015,.014);
        m.box('lit:ffe4a2',.187,7.598,h-.011,5.681,.021,.011);
      }
      for(let k=0;k<8;k++){
        const x=-2.29+.719*k;
        m.box('oak:75513f',x,7.89,b,.69,.526,.869);
        m.box(steel,x,7.603,b+.683,.204,.043,.026);
      }
      m.box('oak:694730',-2.318,7.812,2.276,1.405,.172,1.011);
      m.box('oak:694730',2.525,7.812,2.276,1.143,.172,1.011);
      m.sign('roast',-2.299,7.712,2.493,1.305,.518);
      m.sign('blend',2.513,7.712,2.501,1.041,.484);
      m.box('metal:28261d',.173,7.634,2.271,3.549,.105,1.052);
      m.sign('drinkList',.173,7.577,2.305,3.466,.979,0,true);
      for(const x of [3.414,5.953])m.box('brick:b67860',x,8.354,b,.471,1.921,2.722);
      m.box('brick:b67860',4.684,8.381,b+2.193,2.935,1.986,.533);
      m.box('oak:b38a5e',4.684,8.381,b+2.727,3.076,2.11,.074);
      m.box('metal:382c2b',4.69,8.437,b,2.086,1.279,2.328);
      m.box('oak:7b4f33',4.691,7.349,b+2.296,1.731,.059,.356);
      m.sign('bakery',4.691,7.316,b+2.322,1.511,.293);
    });
    s.part(z,oven,[[4.684,7.765,b+.032]],25);
    // Three bays, staggered sets of mugs and bags near the serving area.
    for(let level=0;level<3;level++)for(let bay=0;bay<3;bay++){
      const x=-2.467+bay*1.901,h=b+1.017+level*.349;
      const batches=[
        [jars,jars,green,green,null,bags,bags],
        [mugs,mugs,mugs,null,mugs,mugs,null],
        [bags,bags,null,green,green,jars,jars],
        [pots,null,mugs,mugs,null,pots,null],
        [green,green,green,jars,jars,green,green]
      ][[2,1,3,0,3,1,4,2,0][level*3+bay]];
      for(const [slot,dest] of batches.entries()){
        if(!dest)continue;
        const seed=slot+bay*4.7+level*13.1,wide=dest===pots;
        dest.push([x+.05+slot*.226,7.753+.042*cos(seed*3.39),h,
          .27*sin(seed*1.9),wide?1.17:.986+.081*cos(seed*7.17)]);
      }
    }
    for(const [build,poses] of [[coffeeTin,jars],[coffeeBag,bags],[stoneware,mugs],[tallBag,green],[carafe,pots]]){
      s.part(z,build,poses,16);
    }
  }

  api.coffeeTools={espresso,carafe,stoneware,till};
  api.coffeeBar=(s,z,b)=>{
    const top=b+.968;
    s.coffee.top=top;
    s.solid(.979,4.472,6.995,.869,b,.969);
    s.part(z,m=>{
      const x=.979,y=4.472;
      m.slab(ink,x,y,b,6.789,.721,.143,.145);
      m.slab('panel:e3aa22',x,y,b+.112,6.894,.792,.788,.189);
      m.slab(gold,x,y,b+.863,6.9,.799,.044,.203);
      m.slab('stone:353332',x,y,b+.897,6.999,.869,.071,.216,0,.009,6);
      m.slab('metal:2a2926',x,y,b+.009,6.831,.741,.049,.16);
      for(let i=0;i<43;i++){
        m.box('c29423',-2.17+.151*i,4.073,b+.162,.005,.009,.691);
      }
      m.sign('coffeeFlag',.872,4.066,b+.173,1.716,.653);
      m.contact(x,y,b,8.367,1.323,.53);
      m.contact(x,y,b,7.621,1.054,.69);
      m.box('rubber:1d2727',-.576,4.395,top,.416,.301,.007);
      for(let i=-6;i<=6;i++)m.box('rubber:41463e',-.576+i*.028,4.395,top+.007,.008,.27,.004);
    });
    backbar(s,z,b);
    casework(s,z,top);
    // Rotate the group towards the person preparing the order. Position
    // the drain directly below the first wrist pose, in counter space.
    const angle=1.237,c=cos(angle),v=sin(angle);
    const group=s.coffee.group=[-1.125,4.568,top+.158];
    s.part(z,espresso,[[group[0]-.159*c-.12*v,group[1]-.159*v+.12*c,top,angle]],21);
    s.part(z,till,[[.39,4.276,top]],39);
    s.part(z,phone,[[1.34,4.328,top,.074]],13);
    s.part(z,grinder,[[1.661,4.345,top,-.244]],14);
    for(const [i,x] of [.84,.949,1.057,1.165].entries())
      s.part(z,m=>syrup(m,i),[[x,4.69,top,-.11+.206*sin(i*3.914)]],15);
    s.part(z,coffeeBag,[[-2.141,4.529,top,.21],[-2.319,4.417,top,.147],[-2.11,4.409,top,.206]],19);
    s.part(z,coffeeTin,[[-2.205,4.218,top],[-1.967,4.214,top],[.914,4.413,top]],21);
  };
})();
