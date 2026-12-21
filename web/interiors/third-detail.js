// The screened dining recess and footbridge mural face each other
// across the window seats. All wall fixtures have backs and side returns.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI,cos,sin}=Math,H=PI/2;
  const green='enamel:2e615e',sable='metal:353e40',terracotta='enamel:9a4230',gold='metal:bc9457';
  function frame(m,id,x,y,h,w,d,a){
    const ux=cos(a),uy=sin(a);
    m.box('oak:624532',x,y,h,w+.154,.066,d+.144,a);
    const at=(offset,mat,z,t,q,D)=>m.box(mat,x+uy*offset,y-ux*offset,z,t,q,D,a);
    at(.031,gold,h+.02,w+.112,.023,d+.104);
    at(.041,'paper:eee2ce',h+.029,w+.093,.015,d+.087);
    m.sign(id,x+.052*uy,y-.052*ux,h+.073,w,d,a);
    for(const side of [-1,1]){
      const u=(w*.5+.061)*side;
      m.box('oak:64422d',x+u*ux+uy*.038,y+u*uy-ux*.038,h,.023,.068,d+.144,a);
    }
    const n=w>3?3:1;
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5);
      const u=x+t*ux,v=y+t*uy;
      m.box(sable,u+uy*.134,v-ux*.134,h+d+.206,.032,.251,.031,a);
      m.box(gold,u+uy*.246,v-ux*.246,h+d+.164,w*.62/n,.058,.055,a);
      m.box('light:ffefbc',u+uy*.246,v-ux*.246,h+d+.159,w*.58/n,.046,.007,a);
    }
  }
  function lining(m,x,y,len,a,h,upper){
    const w=upper?'oak:9e6342':'ash:d5b783';
    const edge=upper?'oak:643e2b':'oak:926033';
    m.box(edge,x,y,h+.188,len,.053,.803,a);
    const n=Math.round(len/.716);
    for(let i=0;i<n;i++){
      const t=len*((i+.5)/n-.5);
      m.box(w,x+t*cos(a)+.026*sin(a),y+t*sin(a)-.026*cos(a),h+.204,len/n-.012,.025,.776,a);
    }
    m.box(upper?terracotta:green,x,y,h+.98,len,.087,.141,a);
    m.box(gold,x,y,h+1.109,len,.094,.014,a);
    m.box(edge,x,y,h+1.122,len,.121,.043,a);
  }
  // A long, shielded work light and a fluted pendant alternate by floor.
  function lantern(m){
    for(const x of [-.389,.389]){
      m.post(sable,x,0,.219,.01,1.094,8);
      m.post(sable,x,0,1.253,.047,.061,12);
    }
    m.slab(green,0,0,.061,1.173,.248,.178,.045);
    m.slab(gold,0,0,.053,1.167,.24,.019,.039);
    m.slab('light:fff6d9',0,0,.045,1.119,.195,.014,.049);
    for(const i of [-1,1])for(let j=-4;j<=4;j++){
      const x=j*.111;
      m.box(sable,x,.124*i,.137,.059,.002,.008);
    }
  }
  function flute(m){
    m.post(sable,0,0,.37,.01,.942,9);
    m.post(sable,0,0,1.253,.087,.06,12);
    m.post(gold,0,0,.333,.066,.091,19);
    m.post('fabric:dfa951',0,0,.018,.241,.336,20,.135);
    for(let j=0;j<20;j++){
      const a=j*PI/10,c=cos(a),s=sin(a);
      m.rod('oak:8d4d31',[.243*c,.243*s,.023],[.136*c,.136*s,.35],.007,6);
    }
    m.post(terracotta,0,0,.012,.251,.027,20);
    m.post('light:ffe4b0',0,0,.005,.241,.009,20);
    m.oval('lit:fff0b3',0,0,.011,.106,.103,.059,0,14,6);
  }
  function room(s,zone,h,ceil,up){
    const positions=[],lamps=[],vents=[];
    const rows=[2.672,9.913,13.911],xs=[-19.983,-16.542,-13.107,-9.68];
    for(const y of rows){
      for(const x of xs)lamps.push([x,y,ceil-1.35]);
      for(let j=1;j<xs.length;j++)vents.push([xs[j]-1.725,y,ceil-.179]);
    }
    s.part(zone,up?flute:lantern,lamps,34);
    s.part(zone,m=>{
      m.box('metal:a2aaa4',0,0,.01,.451,.592,.096);
      m.box(sable,0,0,.005,.409,.551,.022);
      for(let i=-4;i<=4;i++)m.box('metal:a0a69d',i*.044,0,0,.028,.536,.017);
    },vents,20);
    for(const [x,y,a,scale] of [[-21.591,.743,.73,.86],[-21.466,16.038,1.883,1.01],
      [-8.307,16.108,2.618,.84],[-21.519,7.866,-.25,.816],
      [12.429,8.629,2.103,.846],...(up?[[7.265,4.757,.61,.79]]:[[-7.68,.791,2.61,.872]])]){
      s.solid(x,y,.508*scale,.508*scale,h,1.298*scale);
      positions.push([x,y,h,a,scale]);
    }
    s.part(zone,F.pot,positions,31);
    s.part(zone,m=>{
      // Upper walls have a slim continuous shelf above the wainscot.
      lining(m,-22.028,8.412,16.366,H,h,up);
      lining(m,-14.998,16.626,14.019,0,h,up);
      lining(m,13.029,11.964,9.101,-H,h,up);
      for(let i=0;i<2;i++){
        const [x,y,a]=up?[-18.042+6.23*i,16.569,0]:[-21.969,4.261+8.317*i,H];
        frame(m,'lotus'+i,x,y,h+1.326,1.073,1.638,a);
      }
      const [x,y,a]=up?[-21.969,7.902,H]:[-14.956,16.569,0];
      frame(m,'pond',x,y,h+1.218,6.817,1.977,a);
      const edge=up?'oak:77422a':'ash:906a42';
      for(const y of rows){
        m.box('panel:75553c',-14.805,y,ceil-.172,14.43,.893,.159);
        for(let j=-4;j<=4;j++)m.box(edge,-14.805,y+j*.109,ceil-.177,14.483,.078,.128);
        for(const d of [-1,1])m.box('light:ffe4bc',-14.81,y+.494*d,ceil-.092,14.456,.028,.047);
      }
      for(const x of [-7.46,7.616])for(const y of [8.966,15.656]){
        m.box(up?terracotta:green,x,y,h+.192,.588,.609,.835);
        m.box(gold,x,y,h+1.028,.597,.619,.024);
        m.box(up?terracotta:green,x,y,ceil-.344,.59,.618,.165);
        m.box(gold,x,y,ceil-.366,.597,.629,.023);
      }
      // These inlaid stripes delimit the dining recess without adding a step.
      for(const x of [-8.063,-7.975]){
        m.box(up?'stone:85523e':'stone:3e6a61',x,8.355,h-.005,.049,16.414,.008);
      }
      for(const y of [5.646,5.734,7.979,8.067]){
        m.box('stone:9d8565',-15.018,y,h-.004,13.822,.049,.008);
      }
    });
  }
  api.thirdDetail=s=>{
    const {b,f,roof}=s.third;
    api.thirdArt(s);
    room(s,s.rooms.dining,b,f-.201,false);
    room(s,s.rooms.upperHall,f,roof,true);
  };
})();
