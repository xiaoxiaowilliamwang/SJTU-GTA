// All goods are in metres and face the negative Y axis. Close geometry is
// shared between the shelves, the hand basket, the scanner and shoppers.
'use strict';
(() => {
  const api=window.SJTUInteriors,{sin,cos,PI}=Math;
  function water(m,index=0){
    const tint=api.marketArt.editions.water[index][0];
    const glass='8fc2c9';
    m.post('a1c0bf',0,0,0,.031,.012,12,.034);
    m.post(glass,0,0,.012,.034,.123,12,.033);
    m.post('b2d7dd',0,0,.135,.033,.032,12,.016);
    m.post('deddd6',0,0,.166,.015,.013,10);
    m.post(tint,0,0,.178,.016,.017,10);
    m.post(tint,0,0,.058,.035,.068,12);
    for(const h of [.024,.035,.046,.058,.143])m.post('d1f2ec',0,0,h,.035,.002,12);
    api.marketPack.band(m,api.marketArt.nameOf('water',index),.0356,.059,.066,12);
  }
  function redbull(m,index=0){
    const tint=api.marketArt.editions.redbull[index][0];
    m.post('metal:ededdf',0,0,0,.031,.118,14);
    m.post('metal:eac456',0,0,.008,.033,.104,14);
    m.post(tint,0,0,.021,.034,.08,14);
    m.post('metal:b8b9ad',0,0,.118,.031,.004,14);
    m.post('metal:576366',0,.009,.122,.008,.002,9);
    m.slab('metal:ede2bf',0,-.003,.123,.009,.021,.002,.004);
    api.marketPack.band(m,api.marketArt.nameOf('redbull',index),.0346,.022,.078,14);
  }
  // Gable-top carton with folded seams and a capped tea bottle.
  function cartonCap(m,dy,dz,y,z,close=false){
    // Orient the lid, safety band and collar along the roof normal.
    const angle=Math.atan2(dz,dy),c=cos(angle),s=sin(angle);
    const v=m.faces[0],begin=v.length;
    if(close){
      m.post('dfdcc9',0,0,-.0006,.0149,.0026,36,.0141);
      m.post('fffdfa',0,0,.002,.0135,.0018,36);
      m.post('dedbce',0,0,.0038,.0121,.0007,36);
      m.post('e3dfcc',0,0,.0045,.0132,.0088,36);
      m.post('fffdf5',0,0,.0133,.0132,.0014,36,.0119);
      m.post('e1dccd',0,0,.0147,.0109,.0004,36);
      m.post('f9f8ed',0,0,.0151,.0105,.0003,36);
      for(let j=0;j<39;j++){
        const a=j*2*PI/39;
        m.box('fffdf6',.01314*cos(a),.01314*sin(a),.005,
          .00071,.00089,.0078,a);
      }
    }else{
      m.post('fcf8ed',0,0,-.0006,.0136,.0154,12,.0122);
    }
    for(let j=begin;j<v.length;j+=12){
      for(const i of [j+1,j+4]){
        const Y=v[i],Z=v[i+1];
        v[i]=Y*c-Z*s;v[i+1]=Y*s+Z*c;
      }
      v[j+1]+=y;v[j+2]+=z;
    }
  }
  function milk(m,index=0){
    const tint=api.marketArt.editions.milk[index][0];
    m.box('f8f1df',0,0,0,.079,.074,.118);
    m.box(tint,0,0,.014,.08,.075,.089);
    m.sign(api.marketArt.nameOf('milk',index),0,-.038,.017,.077,.083);
    for(const d of [-1,1]){
      m.quad('ecedda',[-.039*d,-d*.037,.118],[.039*d,-d*.037,.118],
        [.039*d,-d*.003,.149],[-.039*d,-d*.003,.149]);
      m.tri('a9c9b2',[d*.039,-d*.037,.118],[d*.039,d*.037,.118],[d*.039,0,.15]);
      for(let i=0;i<5;i++)m.box('7da99b',.0397*d,-.013,.029+.01*i,.002,.031,.003);
    }
    m.box(tint,0,0,.147,.079,.006,.01);
    cartonCap(m,.034,.031,-.02,.1335);
  }
  function tea(m,index=0){
    const tint=api.marketArt.editions.tea[index][0];
    const amber='b26a33';
    m.post('cf9662',0,0,0,.027,.011,12,.034);
    m.post(amber,0,0,.011,.034,.129,12);
    m.post('cf874d',0,0,.14,.034,.019,12,.021);
    m.post('dad2c2',0,0,.159,.02,.014);
    m.post(tint,0,0,.172,.021,.016);
    m.post(tint,0,0,.045,.035,.075,12);
    api.marketPack.band(m,api.marketArt.nameOf('tea',index),.0356,.046,.072,12);
    m.post('e8d69e',0,0,.118,.036,.003,12);
    for(const v of [.023,.032,.041])m.post('ca834d',0,0,v,.0345,.003,12);
    m.oval('aec464',0,.034,.093,.008,.002,.021,-.322,7,4);
  }
  function bread(m){
    m.slab('db9253',0,0,.002,.132,.089,.081,.014,0,.009);
    m.oval('d5893e',0,0,.081,.065,.044,.025,0,12,5);
    for(let i=0;i<4;i++)m.oval('f3c374',-.046+i*.03,0,.096,.006,.033,.01,.392,7,4);
    m.slab('glass:d1c497',0,0,0,.141,.098,.111,.019);
    m.box('d5b066',0,0,.112,.133,.011,.008);
    m.box('f1d79b',0,-.048,.023,.139,.004,.056);
    m.sign('wrapbread',0,-.051,.027,.099,.05);
  }
  function rice(m){
    for(const d of [-1,1]){
      const side=d*.066,y=d*.035;
      m.tri('253629',[-side,-y,.003],[side,-y,.003],[0,-y,.122]);
      m.quad('ece4ca',[side,-.035,.003],[side,.035,.003],[0,.035,.122],[0,-.035,.122]);
    }
    m.slab('253629',0,0,0,.133,.073,.006,.003);
    m.box('f3ede2',0,-.0355,.014,.051,.001,.054);
    m.sign('wraprice',0,-.0363,.019,.049,.045);
    m.box('ae4334',0,0,.113,.013,.073,.014);
    m.box('ded8bf',0,-.0354,.067,.004,.0006,.046);
  }
  function basket(m){
    const mat='13584f';
    m.slab(mat,0,0,0,.397,.279,.019,.031);
    for(const k of [-1,1]){
      for(const h of [.058,.095,.136,.172]){
        m.box(mat,k*(.196+h*.059),0,h,.011,.291,.012);
        m.box(mat,0,k*(.136+h*.049),h,.416,.011,.012);
      }
      for(let j=0;j<=13;j++){
        const x=(j-6.5)*.029;
        m.rod(mat,[x,k*.134,.008],[x*1.056,k*.146,.186],.006,4);
      }
      for(let j=0;j<=9;j++){
        const y=(j-4.5)*.029;
        m.rod(mat,[k*.194,y,.008],[k*.209,y*1.057,.186],.006,4);
      }
      m.box(mat,k*.209,0,.18,.021,.301,.022);
      m.box(mat,0,k*.146,.18,.431,.021,.022);
      m.box('235147',0,k*.143,.066,.128,.011,.084);
      m.sign('supply',0,k*.151,.089,.124,.036,k<0?0:PI);
      m.post('metal:928e7d',0,k*.146,.183,.015,.026,8);
    }
  }
  function handle(m){
    for(const d of [-1,1]){
      for(const e of [-1,1])
        m.rod('30312e',[e*.136,d*.149,.178],[e*.119,d*.018,.347],.008,7);
      m.rod('33332e',[-.119,d*.018,.347],[.119,d*.018,.347],.011,8);
    }
  }
  // Shelved drinks use a cheaper silhouette at the far end of the room.
  // The renderer chooses by one shared anchor to keep whole caps attached.
  function farGoods(m,id,index=0){
    if(id==='milk'){
      m.box('f8f1df',0,0,0,.079,.074,.139);
      m.sign(api.marketArt.nameOf('milk',index),0,-.038,.017,.077,.083);
      return;
    }
    if(id==='bread'){
      m.box('d8964e',0,0,0,.138,.098,.107);
      m.box('f2bf74',0,0,.104,.129,.073,.009);
      m.sign('wrapbread',0,-.05,.027,.099,.05);
      return;
    }
    const colors={tea:['b26a33','517132'],water:['91c1c7','225783'],redbull:['ecc252','d2c7ab']};
    const [main,cap]=colors[id],can=id==='redbull';
    const height=can?.119:.159;
    m.post(main,0,0,0,.034,height,6);
    m.post(can?cap:api.marketArt.editions[id][index][0],0,0,height,can?.032:.019,can?.004:.031,6);
    api.marketPack.band(m,api.marketArt.nameOf(id,index),.035,can?.022:.054,can?.078:.07,6,1);
  }
  function reserve(s,z,id,poses){
    s.part(z,m=>farGoods(m,id),poses,8.12);
  }
  function display(s,z,id,poses,range,moving=false,index=0){
    const pack=WorldConfig.items[id].pack;
    const draw=pack!=null?m=>api.marketPack.article(m,pack):
      index?m=>api.groceries[id](m,index):api.groceries[id];
    if(id==='rice'||pack!=null){s.part(z,draw,poses,range).moving=moving;return}
    for(const far of [true,false]){
      const mesh=s.part(z,far?m=>farGoods(m,id,index):draw,poses,range);
      mesh.detail={distance:4.02,far};mesh.moving=moving;
    }
  }
  function goods(s,z){
    const {market:q}=s;
    q.baskets=[];q.handles=[];
    q.stock={};
    s.part(z,basket,q.baskets,17).moving=true;
    s.part(z,handle,q.handles,17).moving=true;
    for(const id of WorldConfig.shops.market.items){
      const poses=q.products[id]=[];
      q.stock[id]=[];
      display(s,z,id,poses,13,true);
    }
    q.basket=(x,y,Z,a,cart)=>{
      const pose=[x,y,Z,a];
      q.baskets.push(pose);
      q.handles.push(pose);
      let slot=0;
      for(const [id,n] of Object.entries(cart)){
        for(let j=0;j<n;j++){
          const u=(slot%3-1)*.131,v=(Math.floor(slot/3)-.5)*.132;
          q.products[id].push([x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),Z+.019,a,.901]);
          slot++;
        }
      }
    };
  }
  api.groceries={cartonCap,water,redbull,rice,bread,milk,tea,basket,goods,display,reserve};
})();
