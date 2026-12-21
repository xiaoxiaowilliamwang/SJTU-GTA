// Window dressing on the eastern shopfront. The campus map shows
// suspended red lanterns, a red sill insert and a tall blue notice.
// Artwork and prices are generated in game, without photo textures.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {PI,cos,sin}=Math;
  const brass='metal:dca946',cord='fabric:81221a',bronze='metal:736456';
  const board='drinksNotice',base=50/7;
  function notice(q,c,w,h){
    const deep='134463',aqua='69c4dc',ice='fffce8';
    background(c,w,h,aqua);
    c.fillStyle='#e3f4f3';
    c.beginPath();c.moveTo(0,131);c.lineTo(w,68);c.lineTo(w,289);c.lineTo(0,218);c.fill();
    for(const [x,y,r]of [[22,149,6],[55,117,3],[64,150,5],[178,126,11],[180,99,4],[147,85,3],
      [167,235,8],[50,210,8],[13,214,3]]){
      c.beginPath();c.arc(x,y,r,0,2*PI);c.lineWidth=2;c.strokeStyle='white';c.stroke();
    }
    c.fillStyle='#1a8fb1';c.fillRect(0,h-52,w,52);
    // The front label matches the real bottle in cabinet 01.
    function bottle(x,y,turn,id){
      c.save();c.translate(x,y);c.rotate(turn);
      const tint=api.marketArt.editions[id][0][0];
      c.fillStyle=id==='tea'?'#d0943c':'#9bdae3';
      c.lineWidth=2;c.strokeStyle='white';
      c.beginPath();c.moveTo(-9,-61);c.lineTo(9,-61);c.lineTo(9,-50);c.quadraticCurveTo(9,-41,21,-32);
      c.lineTo(21,54);c.quadraticCurveTo(21,62,15,62);c.lineTo(-14,62);
      c.quadraticCurveTo(-21,62,-21,54);c.lineTo(-21,-32);c.quadraticCurveTo(-9,-41,-9,-50);c.closePath();
      c.fill();c.stroke();
      c.fillStyle='#'+tint;c.fillRect(-11,-68,22,11);c.fillRect(-21,-22,42,49);
      text(c,id==='tea'?'乌龙':'思源',0,-6,16,ice,700,'center');
      text(c,id==='tea'?'TEA':'WATER',0,13,10,ice,550,'center');
      c.fillStyle='#ffffff66';c.fillRect(-18,-33,5,80);
      c.restore();
    }
    bottle(133,173,.294,'tea');bottle(80,156,-.237,'water');
    text(c,'闵 行  ·  冰 饮',14,25,23,deep,730);
    text(c,'M I N H A N G    /    0 2',15,52,12,deep,600);
    for(const [j,id]of ['water','tea'].entries()){
      const has=q.vending.machines[0].stock[id].length;
      text(c,WorldConfig.items[id].name,15,264+j*34,20,deep,700);
      text(c,has?'¥'+q.price(id).toFixed(2):'售罄',w-14,264+j*34,25,deep,750,'right');
    }
    text(c,q.discount(),w/2,329,14,deep,600,'center',w-20);
    text(c,'←  左侧自助柜',w/2,h-26,23,ice,700,'center',w-26);
  }
  function border(c,w,h,second){
    const cream='fff3c5';
    background(c,w,h,second?'9c1d2c':'bd2431');
    c.fillStyle=second?'#bf2f31':'#df4339';
    for(let j=0;j<4;j++){
      c.beginPath();c.ellipse(j*128,86,79,56,-.48,0,2*PI);c.fill();
    }
    const title=second?'闵 行 · 好 时 节':'饮 水 思 源';
    const x=second?103:209;
    c.save();c.beginPath();c.rect(second?w-100:0,0,102,h);c.clip();
    api.plates.illustration(c,second?w-102:0,-10,102,h+20,second?'riders':'gate',0);
    c.restore();
    text(c,title,x,32,26,cream,720,'center',161);
    text(c,second?'M I N H A N G':'上 海  ·  交 大 二 店',x,60,13,cream,600,'center',135);
  }
  function register(s){
    const q=s.market;
    s.atlas.add(board,185,370,(c,w,h)=>{
      c.save();c.scale(w/201,h/400);notice(q,c,201,400);c.restore();
    });
    for(const second of [0,1])s.atlas.add('sill'+second,294,74,(c,w,h)=>{
      c.save();c.scale(w/300,h/79);border(c,300,79,second);c.restore();
    });
    s.atlas.add('safetyBand',191,36,(c,w,h)=>{
      background(c,w,h,'ad312c');
      text(c,'小 心 玻 璃',w/2,h/2,26,'fffbda',700,'center',148);
      for(const x of [11,w-11]){
        c.fillStyle='#f8d992';c.save();c.translate(x,h/2);c.rotate(PI/4);c.fillRect(-4,-4,8,8);c.restore();
      }
    });
    const key=()=>{
      const stock=q.vending.machines[0].stock;
      return q.discount()+(stock.water.length?'w':'')+(stock.tea.length?'t':'');
    };
    let previous=key();
    s.update(()=>{
      const now=key();
      if(now!==previous){previous=now;s.atlas.repaint(board)}
    });
  }
  function lantern(m){
    // Sixteen vertical bamboo ribs and a thin paper skin. The folded
    // meridians repeat in UV space, keeping the seam on the frame.
    const n=32,rows=12;
    function p(i,j){
      const theta=i*2*PI/n,phi=(j/rows-.5)*2.561;
      const r=(i%2?.203:.197)*cos(phi);
      return [r*cos(theta),r*sin(theta),.153*sin(phi)];
    }
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      m.quad('silk:ef3524',p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[i/n,1-(j+1)/rows,(i+1)/n,1-j/rows]);
    }
    for(const k of [-1,1]){
      m.post('metal:882a1b',0,0,k*.158-.014,.06,.028,24);
      for(const z of [.149,.164])m.post(brass,0,0,k*z-.003,.063,.006,24);
      m.post(brass,0,0,k*.18-.01,.024,.02,16);
    }
    m.post(cord,0,0,-.231,.005,.051,7);
    m.oval('metal:f6c653',0,0,-.214,.014,.014,.016,0,12,7);
    m.post('fabric:aa1e16',0,0,-.333,.019,.105,9,.01);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      m.rod(i%4?'fabric:e12c1c':brass,[.009*cos(a),.009*sin(a),-.23],
        [.018*cos(a),.018*sin(a),-.331-.008*sin(2.6*i)],.0032,5,.0022);
    }
    m.post(brass,0,0,-.24,.013,.011,12);
  }
  api.shopBand=function(m,w){
    const steel='metal:b9b6ac',middle=w/2;
    m.box('ae342d',middle,0,1.084,w-.134,.012,.087);
    for(const k of [-1,1]){
      const y=.008*k;
      m.sign('safetyBand',middle,y,1.086,.418,.082,k>0?PI:0);
      for(const j of [-1,1])for(const z of [1.093,1.158]){
        m.box('f0c985',middle+j*.407,y,z,.372,.002,.004);
      }
      for(const z of [.71,1.52]){
        m.rod('rubber:393837',[w-.14,0,z],[w-.14,.009*k,z],.029,13);
        m.rod(steel,[w-.14,.009*k,z],[w-.14,.021*k,z],.026,13);
      }
      for(const x of [.069,w-.069])m.box('rubber:303131',x,.011*k,.113,.008,.016,2.291);
      m.box('metal:646463',.194,.043*k,2.397,.316,.031,.074);
      m.box('metal:b5ada1',.196,.061*k,2.406,.296,.008,.053);
      for(const x of [.075,.318])m.rod(bronze,[x,.059*k,2.434],[x,.068*k,2.434],.007,8);
    }
  };
  // Crop the till legend off the common plaque wherever it identifies
  // the store itself. Retain the entire original sign at the counters.
  api.shopPlate=function(m,x,y,z,w,h){
    const [u,v,U,V]=m.atlas.uv('supply');
    m.face('print:ffffff',x,y,z,w,h,0,[u,v,u+(U-u)*.738,V]);
  };
  function trim(m){
    // Stone course covers the edge of the shop floor where it meets the
    // older pavement mesh. Both halves stop at the metal door frames.
    for(const k of [-1,1]){
      m.box('stone:775852',k*6.997,-.076,.043,11.048,.058,.135);
      m.box('stone:b08373',k*6.997,-.079,.18,11.048,.058,.018);
      for(let j=1;j<18;j++)m.box('stone:4b3832',k*(1.477+j*.6135),-.107,.07,.006,.005,.106);
    }
    const x=1.806;
    m.box(bronze,x,-.085,.956,.554,.046,1.066);
    m.box('metal:7da5a3',x,-.106,.972,.533,.017,1.03);
    m.sign(board,x,-.116,.988,.5,.996);
    for(const side of [-1,1])for(const z of [.968,2.008]){
      const u=x+.261*side;
      m.rod('metal:decfb6',[u,-.109,z],[u,-.119,z],.008,8);
    }
  }
  function display(m){
    // The transom has to carry the weight. A short offset bracket holds
    // the wiring beyond the window rail.
    m.box('metal:5a5150',base,.181,2.64,2.765,.031,.031);
    for(const side of [-1,1]){
      const x=base+.708*side;
      const i=side>0?1:0;
      // Two panes, two independent frames, separate inwards artwork.
      m.box('metal:814638',x,.001,.745,1.339,.029,.35);
      m.sign('sill'+i,x,-.016,.757,1.314,.324);
      m.sign('sill'+(1-i),x,.017,.757,1.314,.324,PI);
      m.box('metal:ae9c73',x,0,1.095,1.342,.029,.012);
      m.box('metal:377c94',x,.005,1.108,1.341,.03,.037);
      m.box('metal:82aeb1',x,.005,1.153,1.341,.03,.007);
      for(const r of [.313,1.286])m.rod(bronze,[base+r*side,-.024,2.65],[base+r*side,.184,2.65],.011,8);
    }
  }
  api.marketWindow=function(s,zone){
    register(s);
    s.part(s.exterior,trim,null,42);
    const lights=[
      [base-.653,.212,2.214,0,1],[base+.726,.212,2.248,-.213,.874],
      [base-.203,.19,2.455,.19,.421],[base+1.16,.192,2.49,0,.391]
    ];
    s.part(zone,m=>{
      display(m);
      for(const [x,y,z,,k]of lights){
        m.rod(brass,[x,.181,2.657],[x,y,2.657],.009,7);
        m.post(cord,x,y,z+.185*k,.0044,2.652-z-.185*k,7);
        m.post(brass,x,y,2.609,.012,.027,10);
      }
    },null,41);
    s.part(zone,lantern,lights,36);
    for(const [x,y,z,,k]of lights)if(k>.72)s.illuminate(x,-.136,z,.987*k);
  };
})();
