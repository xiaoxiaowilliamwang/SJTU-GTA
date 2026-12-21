// Freestanding timber table, window ledge and low barrel chairs.
// Each seat specifies the centre of the drink on the actual tabletop.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,cos,sin}=Math,H=PI/2;
  const steel='metal:262726',wood='oak:bd8952',edge='oak:916338';
  function stool(m){
    // Match the four splayed, braced legs and shallow, turned seat.
    m.contact(0,0,0,.797,.805,.48);
    for(let j=0;j<4;j++){
      const a=PI*(.25+j*.5);
      const p=(t,h,u=0)=>[t*cos(a+u),t*sin(a+u),h];
      m.post('rubber:383532',...p(.243,0),.019,.023,7);
      m.rod(steel,p(.245,.021),p(.127,.665),.017,8,.021);
      m.rod(steel,p(.197,.274),p(.197,.274,H),.012,8);
      m.contact(.243*cos(a),.243*sin(a),.001,.092,.096,.66);
    }
    m.post(steel,0,0,.631,.156,.047,16);
    m.post(edge,0,0,.665,.172,.026,28,.187);
    m.post(wood,0,0,.691,.187,.034,28);
    m.post('oak:cb9761',0,0,.725,.187,.009,28,.179);
  }
  function easy(m){
    const grey='fabric:9cabad',dark='fabric:7b8787',piping='fabric:bdc5bd';
    m.contact(0,-.025,0,1.08,1.127,.525);
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=[i*.248,j*.241,.007],b=[i*.192,j*.188,.406];
      m.rod('oak:825337',a,b,.021,9,.033);
      m.post('rubber:3d3c34',a[0],a[1],0,.021,.024,8);
      m.contact(a[0],a[1],.001,.103,.102,.73);
    }
    m.slab(edge,0,.004,.367,.52,.521,.046,.117);
    m.slab(dark,0,.008,.397,.563,.571,.056,.102);
    m.slab(grey,0,.022,.436,.563,.561,.059,.091,0,.017,6);
    // A continuous rolled back transitions into low armrests at the front.
    const sample=(a,r,h)=>[sin(a)*r,-cos(a)*r*.969,h];
    let prev;
    for(let i=0;i<=30;i++){
      const a=(i/15-1)*2.186,back=(1+cos(a))*.5;
      const h=.583+.307*back,lower=.387+.011*cos(a);
      const profile=[[.238,lower],[.238,h-.098],[.252,h-.038],[.27,h-.012],
        [.297,h],[.309,h-.002],[.327,h-.017],[.343,h-.051],[.327,lower],[.238,lower]].map(([r,z])=>sample(a,r,z));
      if(prev)for(let j=0;j<profile.length-1;j++){
        const material=j===4?piping:j===8?dark:grey;
        m.quad(material,prev[j],profile[j],profile[j+1],prev[j+1]);
      }
      if(i===0||i===30)for(let j=1;j<profile.length-2;j++){
        if(!i)m.tri(grey,profile[0],profile[j+1],profile[j]);
        else m.tri(grey,profile[0],profile[j],profile[j+1]);
      }
      prev=profile;
    }
  }
  function small(m){
    m.contact(0,0,0,1.257,1.139,.516);
    m.post(steel,0,0,.004,.222,.026,24,.204);
    m.post(steel,0,0,.026,.048,.622,12,.035);
    m.post(steel,0,0,.622,.094,.031,12,.177);
    m.post(edge,0,0,.646,.347,.041,32,.372);
    m.post(wood,0,0,.687,.372,.021,32);
    m.post('oak:c89a6a',0,0,.708,.372,.009,32,.361);
  }
  function posy(m){
    m.contact(0,0,0,.26,.28,.53);
    m.post('glass:8cb1af',0,0,.002,.042,.087,12,.048);
    m.post('water:8daca3',0,0,.011,.041,.045,12,.044);
    m.post('glass:bad3cc',0,0,.089,.05,.006,12);
    for(let j=1;j<=5;j++){
      const a=j*2.456,x=.057*cos(a),y=.05*sin(a),h=.161+.072*(j%3)/2;
      m.rod('55773b',[x*-.28,y*-.28,.017],[x,y,h],.0024,5);
      m.oval('leaf:75894a',x*1.11,y*1.11,h*.814,.035,.013,.009,a,7,3);
      for(let k=0;k<5;k++){
        const t=a+k*PI*.4;
        m.oval('fabric:fff7e2',x+.014*cos(t),y+.014*sin(t),h,.013,.008,.004,t,6,3);
      }
      m.oval('enamel:dca448',x,y,h+.003,.009,.009,.006,0,7,3);
    }
  }
  function outlet(m){
    m.slab('enamel:ece5cf',0,0,0,.178,.058,.041,.009);
    for(const i of [-1,1]){
      for(const j of [-1,1])m.box('metal:282927',i*.041+j*.01,0,.041,.005,.014,.001);
      m.box('metal:57564e',i*.041,.016,.041,.006,.011,.001);
    }
    m.box('light:ffb263',.001,0,.041,.003,.008,.002);
  }
  api.lotusTables=(s,z)=>{
    const {street:b,lake:f}=s.lotus;
    const ledge=[],communal=[],chairs=[],stools=[],round=[],flowers=[],plugs=[];
    function sit(group,x,y,h,yaw,desk,tall=false,view=false){
      const id='L'+String(s.seats.length+1).padStart(2,'0');
      (tall?stools:chairs).push([x,y,h,-yaw]);
      const w=tall?.443:.666;
      s.solid(x,y,w,w,h,tall?.735:.882);
      const a=s.seat({id,x,y,z:h,yaw,desk,room:'lotus',zone:z,group,eye:tall?1.461:1.207,
        tall,lift:tall?.261:0,sipOffset:tall?-.007:.037,window:view,reach:1.749,pitch:view?-.105:tall?-.37:-.28,label:view?'临窗看湖':tall?'长桌小坐':'坐下休息'});
      group.push(a);
    }
    // The lower perforated panel leaves the view of the bridge clear.
    s.solid(.444,2.98,.591,4.956,f,1.021);
    for(const y of [1.03,2.411,3.791,5.081])sit(ledge,1.136,y,f,-H,[.511,y,f+1.022],true,true);
    for(const y of [1.708,4.436])plugs.push([.26,y,f+1.022,H]);
    s.part(z,m=>{
      m.slab(edge,.447,2.98,f+.96,.591,4.953,.052,.027);
      m.slab('oak:b48351',.447,2.98,f+1.004,.597,4.968,.018,.019);
      for(const y of [.587,2.967,5.371]){
        for(const x of [.238,.674])m.box(steel,x,y,f,.049,.062,.966);
        m.rod(steel,[.239,y,f+.654],[.611,y,f+.958],.018,7);
      }
      m.box('perforated:292925',.246,2.971,f+.096,.022,4.781,.853);
      m.rod(steel,[.4,.615,f+.267],[.4,5.356,f+.267],.02,8);
      m.contact(.454,2.981,f,.86,5.023,.357);
    });
    const x=3.796,y=4.535;
    s.solid(x,y,2.859,.811,f,1.02);
    for(const d of [-1,1])for(const u of [2.831,x,4.769]){
      sit(communal,u,y+d*.771,f,d===1?PI:0,[u,y+d*.171,f+1.022],true);
    }
    s.part(z,m=>{
      m.slab(edge,x,y,f+.951,2.856,.808,.054,.027);
      m.slab(wood,x,y,f+1.003,2.862,.814,.019,.019);
      for(const k of [-1,1]){
        const u=x+k*1.299;
        m.box(steel,u,y,f+.865,.066,.762,.089);
        m.box(steel,x,y+k*.328,f+.877,2.612,.048,.074);
        for(const d of [-1,1]){
          const v=y+d*.321;
          m.box(steel,u,v,f,.069,.069,.935);
          m.box('rubber:252220',u,v,f,.071,.071,.028);
          m.contact(u,v,f,.275,.272,.679);
        }
      }
      m.contact(x,y,f,3.632,1.824,.251);
    });
    plugs.push([x-.492,y,f+1.022],[x+.492,y,f+1.022]);
    function lounge(u,v,h){
      const group=[];
      round.push([u,v,h]);flowers.push([u,v+.214,h+.717]);
      s.solid(u,v,.716,.716,h,.717);
      for(const sign of [-1,1])sit(group,u+sign*.803,v,h,-sign*H,[u+sign*.16,v,h+.717]);
    }
    lounge(3.455,1.764,f);lounge(10.647,2.516,b);
    s.part(z,stool,stools,39);s.part(z,easy,chairs,48);
    s.part(z,small,round,41);s.part(z,posy,flowers,13);s.part(z,outlet,plugs,16);
    s.lotus.ledge=ledge;
  };
})();
