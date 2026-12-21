// Original labels for the school shop. The artwork, pack
// dimensions and cap colours travel together so that the distant and near
// model use the same facing and silhouette.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {cos,sin,PI}=Math;
  const stock=[
    ['红茶','a63024',.248],['燕麦片','e2b459',.221],['抹茶饼干','41734b',.232],
    ['卷纸','90c7cf',.201],['栗子酥','f2cb78',.185],['每日坚果','6f2a33',.245],
    ['酸奶','f6f0d6',.233],['咖啡','173e42',.214],
    ['白桃茶','f5b091',.236],['拿铁','c19263',.214],['蓝莓酸奶','d3dfec',.213],
    ['米饼','ebbf66',.225],['海苔脆','34553a',.249],
    ['洁面巾','9bbac3',.181],['百洁布','8fb360',.164],['抽纸','dfc281',.226],
    ['交大信纸','c38368',.258],['速写本','4d6b57',.226],['方格本','4d7a95',.222],
    ['文件袋','497893',.264],['制图网格纸','8ab4a1',.258]
  ];
  function paint(c,w,h,i){
    const [name,color]=stock[i];
    const cream='fff9e2',ink='254539',amber='e5af55';
    background(c,w,h,color);
    const rect=(hex,...p)=>{c.fillStyle='#'+hex;c.fillRect(...p)};
    const oval=(hex,x,y,a,b,t=0)=>{
      c.fillStyle='#'+hex;c.beginPath();c.ellipse(x,y,a,b,t,0,2*PI);c.fill();
    };
    const word=(s,y,k,hex,x=71,max=131)=>text(c,s,x,y,k,hex,700,'center',max);
    const sprig=(x,y,n,angle)=>{
      c.save();c.translate(x,y);c.rotate(angle);
      rect('4b763d',-1,-n,2,n);
      for(let j=0;j<4;j++){
        oval(j%2?'839941':'2c7144',j%2?8:-9,-n*(.21+j*.22),12,5,j%2?-.72:.72);
      }
      c.restore();
    };
    if(i===8||i===9||i===10){
      // A second flavour for each of the three original drink profiles.
      const tea=i===8,latte=i===9,trim=latte?'67341d':tea?'773528':'264873';
      const shade=latte?'e2ae69':tea?'e27155':'638ac8';
      for(let j=0;j<8;j++){
        oval(shade,17+j*18,38+16*sin(j*2),28,73,j);
        oval(trim,23+j*22,18+11*cos(j*2),24,36,j);
      }
      if(latte){
        rect('724125',0,0,w,54);
        for(let j=0;j<9;j++){
          const a=.67*sin(j*3.74);
          oval('b98455',12+16*j,26+11*cos(2.45*j),9,5,a);
          oval('5e321b',12+16*j,26+11*cos(2.45*j),8,1.3,a);
        }
      }
      rect(cream,0,54,w,81);
      word(tea?'WHITE PEACH':latte?'LATTE':'BLUEBERRY',74,15,trim);
      word(name,110,tea?36:latte?39:29,trim);
      if(tea){
        oval('ed9884',66,157,33,25);oval('ffc19e',83,161,28,21);sprig(57,149,27,.74);
      }else if(latte){
        oval('fff1cb',69,157,39,20);
        for(let j=0;j<4;j++){
          oval(trim,45+16*j,152+7*sin(j),12,6,j*.7);
          oval('c18657',45+16*j,152+7*sin(j),10,1,j*.7);
        }
      }else{
        sprig(64,172,32,.74);
        for(let j=0;j<3;j++){
          oval(trim,47+23*j,154+13*sin(j*4),16,16);
          oval('a8b1eb',44+23*j,150+13*sin(j*4),3,4);
        }
      }
    }else if(i===11||i===12){
      const sea=i===12,seal=sea?'f6bd45':'a93621';
      rect(seal,0,0,w,23);word(sea?'NORI CRISPS':'RICE SNACK',12,13,sea?ink:cream);
      word(name,63,39,sea?cream:'722e18');
      word(sea?'芝 麻 夹 心':'海 盐 原 味',99,17,sea?'bdcf8c':ink);
      for(let j=0;j<3;j++){
        c.save();c.translate(36+j*33,141+j*5);c.rotate(.56-.48*j);
        if(sea){
          rect('adc956',-24,-32,48,70);rect('213e2b',-25,-36,49,69);
          for(let n=0;n<16;n++)oval(n%3?'527c48':'d9b77a',16*sin(n*4.4),24*cos(n),4,2,n);
        }else{
          oval('c88427',0,3,34,34);oval('f7dc9a',0,0,34,34);
          for(let n=0;n<15;n++)oval('e3ad5d',24*sin(n*5),17*cos(n),4,3,n);
        }
        c.restore();
      }
    }else if(i>=13&&i<=15){
      const label=['4b707b','467143','49667b'][i-13];
      const soft=['c9dde8','dcebb4','f6e8c2'][i-13];
      rect(soft,0,19,w,157);
      for(let j=0;j<6;j++){
        oval(color,26*j,115+31*sin(j*.97),46,21,-.44);
        oval('fbf7e9',30*j,154+14*cos(j*2.05),36,30,-.55);
      }
      rect(label,0,27,w,53);word(name,54,34,cream);
      word(['纯棉柔软','双面清洁','木浆本色'][i-13],98,20,label);
      word(['80 张','4 片装','130 抽'][i-13],151,18,label);
    }else if(i>=16){
      const accent=['9a3426','26483d','1f5673','e8ecde','9a4e42'][i-16];
      const page=i!==19;
      if(page)rect('fcf9eb',10,4,w-14,h-8);
      if(i===16||i===20)word('上海交通大学',30,18,accent,75);
      else word(['','SKETCH','BASIC','CAMPUS'][i-16],30,16,accent,75);
      rect(accent,20,49,109,2);
      word(name,78,21,accent,74,110);
      if(i===17){
        for(let k=0;k<20;k++)oval(k%3?'96b4a8':'d69b48',84+32*sin(k),135+26*cos(k*3),28,10,k*.75);
        sprig(66,166,62,.27);
      }else if(i===19){
        rect('eee8dc',25,104,98,52);
        for(let j=0;j<2;j++)rect('54758a',34,120+j*19,79,1);
        oval('c1be9f',75,172,5,5);
      }else{
        const graph=i!==16,col=i===20?'87aaa0':i===16?'be8a84':'80aab7';
        for(let j=0;j<=9;j++)rect(col,21,101+j*8,107,1);
        if(graph)for(let j=0;j<=13;j++)rect(col,22+j*8,101,1,72);
      }
    }else if(i===0){
      for(let j=0;j<7;j++)oval(j%2?'a53628':'882d20',18+j*18,146+11*sin(j),58,26,-.47);
      sprig(104,160,58,.13);sprig(26,146,54,.55);
      oval('ffe5a2',71,83,36,69);
      oval('a22d20',71,83,34,66);
      word('红',60,39,cream);word('茶',104,39,cream);
      word('BLACK TEA',166,15,'ffdb95');
    }else if(i===1||i===5){
      const oats=i===1;
      if(oats){
        oval('f8e6b5',68,108,88,89);
        word('WHOLE GRAIN',28,13,ink);word(name,59,34,'6f401f');
      }else{
        rect('462b30',0,0,w,24);
        word(name,51,29,'ffedc6');word('MIXED NUTS',77,12,'ffe59e');
      }
      oval(oats?'5f8586':'ddb474',71,137,63,37);
      oval(cream,71,126,64,37);oval('cc9a54',71,125,57,32);
      for(let j=0;j<24;j++){
        const x=71+43*cos(j*2.7)*sin(j*.91),y=123+22*sin(j*1.871);
        const col=oats?['e6bd6a','f5e0b7','c8924f']:['dd954a','925532','ffcf7d'];
        oval(col[j%3],x,y,12,7,j);
        oval(oats?'ddad5e':'633e2b',x-1,y,8,1.5,j);
      }
      word(oats?'原 粒 烘 焙':'低 温 烘 焙',181,13,oats?'614017':cream);
    }else if(i===2||i===4){
      const tea=i===2;
      const dark=tea?'1d513b':'6b311e',light=tea?'b8c975':'bf672a';
      rect(dark,9,0,2,h);rect(dark,131,0,2,h);
      rect(cream,0,22,w,47);word(name,46,29,dark);
      word(tea?'MATCHA':'CHESTNUT',82,13,tea?cream:dark);
      for(const [x,y,r] of [[50,135,.15],[91,130,-.5]]){
        oval(dark,x,y+9,34,28,r);oval(light,x,y,34,28,r);
        for(let j=0;j<12;j++){
          const a=(j%4-1.5)*11,b=(Math.floor(j/4)-1)*10;
          oval(tea?'4c5e2e':'f8cd7c',x+a*cos(r)-b*sin(r),y+b*cos(r)+a*sin(r),3,2.3,r);
        }
      }
      word(tea?'酥 脆 薄 片':'香 甜 酥 皮',178,13,tea?cream:dark);
    }else if(i===3){
      for(let j=0;j<6;j++)oval(j%2?'b9e3df':'e6f1ed',37*j,182-19*j,61,25,-.59);
      rect('215c78',0,24,w,48);word('柔 软 卷 纸',49,25,cream);
      oval('548f9a',72,151,46,14);rect('e4e9e6',26,105,92,45);
      oval('e4e9e6',72,150,46,14);rect('fdfcfa',32,108,44,43);
      oval('ffffff',72,105,46,14);oval('5a8489',72,105,17,6);
      word('3  层',178,15,'20546b');
    }else if(i===6){
      rect('265f70',0,0,w,21);word('原 味',39,16,'416f65');
      word(name,76,42,'1d5560');word('YOGURT',108,13,'265f70');
      for(let j=0;j<3;j++)oval(['99ae53','5a944f','277355'][j],37+j*51,178+j*4,82,31,j*.389);
      for(let j=0;j<4;j++)sprig(9+j*39,184,32+9*sin(j),-.13);
    }else{
      for(let j=0;j<11;j++){
        const x=16+j*29%120,y=11+j*13%57;
        oval('aa723e',x,y,12,8,j);oval('45291b',x,y,10,1.5,j);
      }
      rect('eec88a',0,71,w,58);word('COFFEE',101,33,'302420');
      word('深 焙 咖 啡',149,20,'f1d9ad');word('DARK ROAST',174,12,cream);
    }
  }
  function artwork(a){
    for(let i=0;i<stock.length;i++)a.add('pack'+i,142,190,(c,w,h)=>paint(c,w,h,i));
  }
  // Split the UV strip at the same edges as the underlying cylinder.
  function band(m,id,r,z,h,segments,steps=2,back=false){
    const [u,v,U,V]=m.atlas.uv(id),delta=2*PI/segments;
    const direction=back?-1:1;
    const p=(i,Z)=>[direction*r*sin(delta*i),-direction*r*cos(delta*i),Z];
    for(let j=-steps;j<steps;j++){
      const a=(j+steps)/(steps*2),b=(j+steps+1)/(steps*2);
      m.quad('print:ffffff',p(j,z),p(j+1,z),p(j+1,z+h),p(j,z+h),
        [u+(U-u)*a,v,u+(U-u)*b,V]);
    }
  }
  function pouch(m,id,color,h,far,reverse){
    const [u,v,U,V]=m.atlas.uv(id);
    const outline=[[.061,0],[.084,.12],[.013,h]];
    const uv=y=>V-(V-v)*y/h;
    for(let j=0;j<2;j++){
      const [a,z]=outline[j],[b,Z]=outline[j+1],x=.077;
      m.quad('print:ffffff',[-x,-a,z],[x,-a,z],[x,-b,Z],[-x,-b,Z],[u,uv(Z),U,uv(z)]);
      if(reverse){
        const [l,t,r,bottom]=m.atlas.uv(reverse),v=y=>bottom-(bottom-t)*y/h;
        m.quad('print:ffffff',[x,a,z],[-x,a,z],[-x,b,Z],[x,b,Z],[l,v(Z),r,v(z)]);
      }else m.quad(color,[x,a,z],[-x,a,z],[-x,b,Z],[x,b,Z]);
      for(const d of [-1,1]){
        m.quad(color,[x*d,-d*a,z],[x*d,d*a,z],[x*d,d*b,Z],[x*d,-d*b,Z]);
      }
    }
    if(!far){
      m.box('e8ce93',0,0,h-.007,.158,.032,.009);
      m.box(color,0,0,.001,.154,.126,.006);
      m.occlude(0,0,0,.154,.143,h);
    }
  }
  function build(m,i,far,id='pack'+i,reverse){
    const [,color,h]=stock[i];
    if(i>=16){
      // Pads sit in a pack on their short edges. The paper block has
      // visible top and side edges, with the spine facing left.
      m.box('paper:eee5d2',0,0,.001,.162,.084,h-.003);
      m.box(color,0,-.043,0,.166,.005,h);
      m.sign(id,0,-.046,.002,.164,h-.004);
      if(!far){
        m.box(color,-.08,0,.001,.008,.085,h);
        for(let j=0;j<4;j++){
          const y=-.017+j*.019;
          m.box(color,.001,y,h-.002,.16,.003,.003);
          m.box(color,.081,y,0,.002,.002,h-.001);
        }
        if(i===17)for(let j=0;j<14;j++)
          m.box('metal:787675',-.078,-.044,.014+j*.015,.023,.015,.002);
      }
      return;
    }
    if(i===1||i===5||i===11||i===12){pouch(m,id,color,h,far,reverse);return}
    if(i===0||i===6||i===7||i===8||i===9||i===10){
      const r=i===0||i===8?.058:.071,can=i===7||i===9;
      const lid=can?'metal:d1cec3':i===6?'256851':i===10?'243d77':i===8?'df9258':'87251b';
      const H=can?h-.013:h-.056;
      if(far){
        m.box(color,0,0,0,r*1.79,r*1.79,H);
        m.sign(id,0,-r*.9,.004,r*1.775,H-.008);
        m.box(lid,0,0,H,can?r*1.65:r*.96,can?r*1.65:r*.96,h-H);
      }else{
        m.post(color,0,0,0,r,H,12);
        m.post(can?'metal:bac0b5':color,0,0,H,r,h-H-(can?.007:.023),12,can?r*.92:.03);
        m.post(lid,0,0,h-(can?.007:.023),
          can?r*.95:.031,can?.007:.023,12);
        band(m,id,r+.0006,.003,H-.006,12);
        if(reverse)band(m,reverse,r+.0008,.003,H-.006,12,2,true);
        if(can){
          m.post('metal:e4e1d2',0,0,.001,r+.001,.004,12);
          m.post('45514c',0,.022,h,.011,.001,8);
          m.slab('metal:d2d3c4',0,-.002,h+.001,.018,.036,.002,.007);
        }else{
          m.post('eadabd',0,0,h-.025,.034,.004,12);
          m.post('metal:d6bf82',0,0,.008,r+.001,.004,12);
        }
      }
      return;
    }
    m.box(color,0,0,0,.164,.18,h);
    m.sign(id,0,-.0906,.003,.163,h-.006);
    if(reverse)m.sign(reverse,0,.0908,.003,.163,h-.006,PI);
    if(!far){
      m.box(i===3||i>=13?'e4eee2':'d8ab64',0,0,h-.001,.164,.179,.002);
      m.box('efdeb9',0,0,h+.001,.007,.176,.001);
      for(const k of [-1,1])for(let j=0;j<4;j++){
        m.box('463f35',k*.0822,-.033,.041+j*.009,.001,.06+j*.009,.003);
      }
    }
  }
  // Products off the display share a smaller, consistent scale so the
  // same six articles fit in the basket, on the till and in the locker.
  function article(m,i,label,reverse){
    const scale=.66;
    const mesh=new api.Mesh(m.atlas);
    build(mesh,i,false,label,reverse);
    for(const [index,v] of mesh.faces.entries()){
      for(let j=0;j<v.length;j+=12){
        v[j]*=scale;v[j+1]*=scale;v[j+2]*=scale;
      }
      m.faces[index].push(...v);
    }
  }
  let keys;
  api.marketPack={stock,paint,artwork,build,band,article,
    get sku(){
      return keys??=stock.map((_,i)=>WorldConfig.shops.market.items.find(id=>WorldConfig.items[id].pack===i));
    }
  };
})();
