// The three dining rooms use different furniture groups. A place has
// its own seat, collision volume and a tray anchor on the tabletop.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,sin,cos}=Math;
  const graphite='metal:363e41',trim='metal:7d817b',oak='oak:b3804b';
  function wooden(m){
    // Laminated ash. Splayed back posts reach the curved top rail.
    for(const d of [-1,1]){
      for(const side of [-1,1]){
        const foot=[.199*d,.192*side,.022];
        m.rod(oak,foot,[.167*d,.156*side,.466],.018,8,.024);
        m.post('rubber:494239',foot[0],foot[1],.003,.021,.023,8);
        m.contact(foot[0],foot[1],.01,.177,.199,.569);
      }
      m.rod(oak,[.17*d,-.157,.452],[.181*d,-.261,.855],.021,9);
      m.rod('oak:a4784d',[d*.171,-.17,.317],[d*.173,.17,.317],.013,8);
    }
    m.slab('ash:d1ad7a',0,.013,.428,.465,.438,.043,.059);
    for(let j=-3;j<=3;j++){
      const a=j*.133;
      m.box('ash:d4ae7d',sin(a)*.496,-.279+.496*(1-cos(a)),.668,.0675,.033,.183,a);
      m.box(oak,sin(a)*.496,-.279+.496*(1-cos(a)),.846,.068,.034,.012,a);
    }
    m.contact(0,0,.008,.968,.872,.362);
  }
  function outdoor(m){
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        const x=side*.202,y=sign*.201;
        m.rod(graphite,[x,y,.016],[x*.946,y*.945,.433],.017,7);
        m.post('rubber:15191b',x,y,.008,.019,.023,8);
        m.contact(x,y,.009,.189,.146,.541);
      }
      m.box(graphite,.19*side,.012,.406,.037,.471,.04);
      m.rod(graphite,[.202*side,-.186,.411],[.202*side,-.263,.869],.019,7);
      m.rod(graphite,[.202*side,-.234,.646],[.202*side,.136,.631],.017,7);
      m.rod(graphite,[.202*side,.136,.631],[.202*side,.149,.426],.015,7);
    }
    for(let j=0;j<6;j++){
      m.slab(graphite,0,.198-.074*j,.441,.459,.067,.026,.008);
      m.slab('metal:424646',0,-.212-.009*j,.553+j*.055,.448,.024,.047,.009);
    }
    m.contact(0,0,.009,.954,.882,.315);
  }
  function stool(m){
    m.slab('leather:803a2d',0,.008,.411,.449,.453,.063,.069);
    m.slab('leather:a64730',0,-.206,.551,.454,.054,.251,.039);
    for(const sign of [-1,1]){
      m.rod(trim,[.164*sign,-.206,.68],[.164*sign,-.152,.36],.016,9);
      m.rod(graphite,[.189*sign,-.194,.022],[.156*sign,-.167,.421],.019,8);
      m.rod(graphite,[.189*sign,.181,.022],[.156*sign,.166,.421],.019,8);
      m.rod(graphite,[.189*sign,-.194,.022],[.189*sign,.181,.022],.019,8);
    }
    m.contact(0,0,.009,.961,.833,.383);
  }
  function table(m,patio,top){
    if(patio){
      for(let j=-7;j<=7;j++)m.slab('metal:414847',.119*j,0,.749,.112,.964,.034,.006);
      for(const side of [-1,1])m.box(graphite,0,side*.465,.727,1.787,.041,.052);
    }else{
      m.slab('ash:ac875f',0,0,.732,1.799,.976,.039,.049);
      m.slab(top,0,0,.768,1.801,.98,.015,.05);
    }
    for(const d of [-1,1]){
      m.box(graphite,d*.745,0,.682,.057,.836,.058);
      for(const k of [-1,1]){
        const x=.741*d,y=.386*k;
        m.box(graphite,x,y,.018,.05,.05,.691);
        m.box('rubber:31353a',x,y,.003,.058,.058,.025);
        m.contact(x,y,.008,.219,.242,.591);
      }
    }
    m.contact(0,0,.009,2.771,1.623,.322);
  }
  function cruet(m){
    m.slab(graphite,0,0,.004,.216,.162,.009,.017);
    m.slab('paper:e1dfcc',0,.029,.014,.194,.073,.136,.007);
    m.slab('paper:f5f2e9',.012,.027,.132,.117,.008,.053,.003,-.019);
    for(const [i,x] of [-.062,.018,.074].entries()){
      m.post(i===0?'glaze:79332b':i===1?'glaze:492e21':'glaze:d9b163',x,-.036,.013,.022,.057,10);
      m.post('metal:b6b6af',x,-.036,.068,.019,.007,10);
    }
    m.contact(0,0,.001,.341,.271,.515);
  }
  function group(s,z,level,prefix,poses,bench,patio=false,top='ash:ded7c6'){
    const chairs=[],tissues=[],tables=[],seats=[];
    function chair(x,y,yaw,desk,group){
      const id=prefix+String(seats.length+1).padStart(2,'0');
      chairs.push([x,y,level,-yaw]);
      s.solid(x,y,.474,.48,level,.872);
      const a=s.seat({id,x,y,z:level,yaw,room:'second',group,desk,zone:z,eye:1.216,reach:1.878,
        pitch:patio?-.263:-.425,label:'坐下用餐'});
      if(patio)a.lamp=s.second.shades[x<0?0:1].lamp;
      if(y<1){
        a.blind=s.second.blinds.find(b=>b.zone===z&&b.side*x>0);
        a.pitch=z===s.rooms.publicHall?.145:-.159;
      }
      group.push(a);seats.push(a);
    }
    for(const [x,y] of poses){
      const seats=[];
      tables.push([x,y,level]);s.solid(x,y,1.793,.964,level,.788);
      if(!patio)tissues.push([x,y,level+.784,.13]);
      for(const k of [-1,1])for(const a of [-1,1]){
        const u=x+a*.443;
        chair(u,y+k*.843,k>0?PI:0,[u,y+k*.164,level+.787],seats);
      }
    }
    s.part(z,m=>table(m,patio,top),tables,45);
    if(tissues.length)s.part(z,cruet,tissues,13);
    if(bench)for(const sign of [-1,1]){
      const x=sign*11.379;
      s.solid(x,-.291,7.02,.676,level,.796);
      s.part(z,m=>{
        m.slab('stone:686454',x,-.307,level+.722,7.033,.761,.06,.046);
        m.box('stone:888276',x,-.626,level+.77,7.017,.033,.122);
        for(let j=-2;j<=2;j++){
          const u=x+1.416*j;
          m.box(graphite,u,-.471,level,.079,.079,.726);
          m.rod(trim,[u,-.48,level+.35],[u,-.081,level+.729],.019,8);
        }
        m.rod(trim,[x-3.461,-.234,level+.236],[x+3.461,-.234,level+.236],.024,10);
      });
      for(let j=-2;j<=2;j++){
        const u=sign*(11.38+1.46*j);
        chair(u,.459,PI,[u,-.229,level+.787],[]);
      }
    }
    s.part(z,patio?outdoor:prefix==='S'?stool:wooden,chairs,39);
    return seats;
  }
  api.secondTables=s=>{
    const {b,f,u}=s.second,{street,publicHall,greenHall,deck}=s.rooms;
    const east=[9.273,12.877].flatMap(x=>[9.51,12.971,16.279].map(y=>[x,y]));
    const under=[-12.978,-9.401,-5.685,5.224,8.803].map(x=>[x,3.897]);
    const levels={
      street:group(s,street,b,'S',east,false,false,'marble:e7dfd5'),
      buffet:group(s,publicHall,f,'D',[9.614,12.954,16.164].map(y=>[9.341,y]),true,false,'ash:dfc9a3'),
      green:group(s,greenHall,u,'G',under,true,false,'stone:837c6e'),
      patio:group(s,deck,u,'L',[[-4.312,11.83],[4.312,11.83]],false,true)
    };
    s.second.levels=levels;
  };
})();
