'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api,{PI,sin,cos}=Math,H=PI/2;
  const oak='oak:ad7649',leg='metal:373532',brass='metal:b48845';
  function chair(m,brown=false){
    const leather=brown?'leather:a4502e':'leather:29534c';
    for(const i of [-1,1])for(const j of [-1,1]){
      m.rod('oak:815533',[.192*i,.185*j,.007],[.157*i,.161*j,.402],.023,7,.03);
      m.post(leg,.192*i,.185*j,.002,.024,.027,7);
    }
    m.slab(oak,0,0,.383,.444,.442,.061,.068);
    m.slab(leather,0,.009,.441,.428,.395,.046,.058);
    for(const k of [-1,1])m.rod(oak,[.183*k,-.175,.416],[.204*k,-.254,.832],.023,8);
    m.slab(oak,0,-.233,.656,.468,.061,.221,.029);
    m.slab(leather,0,-.196,.674,.429,.048,.189,.021);
    m.box(brass,0,-.267,.741,.136,.009,.025);
    m.contact(0,-.016,.001,.954,.883,.6);
  }
  function table(m){
    m.contact(0,0,0,1.55,1.44,.42);
    m.post(leg,0,0,.003,.288,.033,24,.25);
    m.post(leg,0,0,.031,.074,.676,12,.05);
    m.post(brass,0,0,.582,.064,.1,12);
    m.post(leg,0,0,.661,.199,.041,12);
    m.slab('oak:794925',0,0,.692,.976,1.087,.044,.089);
    m.slab('oak:c3874e',0,0,.728,.988,1.1,.023,.091,0,.006,5);
  }
  function placeSetting(m){
    m.slab('enamel:20574b',0,0,.006,.19,.231,.009,.008);
    m.slab('paper:f0dbbf',0,.012,.014,.172,.192,.003,.008);
    m.post('enamel:d7d8c2',0,0,.019,.04,.067,12,.033);
    for(let i=0;i<5;i++){
      const x=.032*sin(i*1.257),y=.032*cos(i*1.257),z=.181+.031*i;
      m.rod('54743c',[0,0,.076],[x,y,z],.003,4);
      m.oval('leaf:6a8238',x,y,z,.02,.038,.017,i,6,3);
    }
    m.contact(0,0,.003,.343,.344,.37);
  }
  function workbook(m){
    m.slab('174b43',0,0,.002,.237,.167,.017,.008);
    m.sheet('coffeeBook',0,0,.021,.23,.16);
    m.rod('2c3641',[.077,-.082,.026],[.061,.071,.026],.004,7);
    m.rod(brass,[.061,.059,.026],[.06,.074,.026],.005,7);
    m.contact(0,0,.001,.326,.211,.41);
  }
  function bookcase(m){
    m.box('oak:634a35',0,0,.002,3.44,.246,2.328);
    const tones=['b7b6a9','dbac5d','2c5c54','713828','cfcab5','864f40','465763','e1c68a'];
    for(let i=0;i<5;i++)m.box(oak,(i-2)*.844,-.192,0,.043,.424,2.361);
    for(let i=0;i<6;i++)m.box(oak,0,-.212,.092+.444*i,3.474,.446,.045);
    // Leave the centre tier for the three playable covers. Stagger the
    // lower stacks and vary the binder widths rather than tiling one row.
    for(let k=0;k<4;k++)for(let row=0;row<5;row++){
      const x=.844*(k-1.5),z=.137+row*.444,seed=11*k+row*7;
      if(row===2){
        m.box(brass,x,-.398,z,.74,.046,.017);
        if(k===3)continue;
        for(const side of [-1,1]){
          const u=x+.282*side;
          m.box('oak:744630',u,-.268,z,.097,.187,.232);
          m.box(brass,u,-.365,z+.018,.075,.006,.044);
        }
        continue;
      }
      if(!row){
        if(k===2)continue;
        m.box('paper:987150',x,-.266,z,.64,.243,.246);
        m.box('paper:c59969',x,-.269,z+.218,.671,.259,.053);
        m.box('metal:292e2a',x,-.391,z+.133,.112,.008,.03);
        m.box('paper:ecd8ab',x-.185,-.391,z+.076,.126,.007,.084);
        continue;
      }
      const stack=(k+row)%3!==1;
      if(stack){
        let h=z;
        for(let i=0;i<3+seed%4;i++){
          const u=x+.191+.013*sin(i*4),angle=.057*sin(i*2.83);
          const height=.029+.022*Math.abs(cos(seed*i+1));
          const cover='paper:'+tones[(seed+i*3)%8];
          m.box(cover,u,-.265,h,.307,.224,height,angle);
          m.box('paper:e2d3b8',u-.004,-.267,h+.006,.29,.234,height-.012,angle);
          h+=height;
        }
      }
      let u=x-.378;
      for(let j=0;j<(stack?6:11);j++){
        const width=.036+.023*(1+cos(seed+j*13.76));
        const h=.19+.136*Math.abs(sin(1.613*j+seed));
        if(u+width>x+(stack?.017:.374))break;
        const depth=-.264+.013*sin(seed+j*3.83);
        const a=u+width*.5;
        m.box('paper:'+tones[(seed*3+j)%8],a,depth,z,width-.003,.233,h);
        for(const dz of [.027,h-.031])m.box('e0be8c',a,depth-.118,z+dz,width*.78,.005,.006);
        for(let i=0;i<3;i++)m.box('e7d4af',a,depth-.119,z+h-.061-i*.014,width*.51,.005,.007);
        u+=width;
      }
    }
  }
  api.coffeeSeats=(s,z,b)=>{
    const tables=[],chairs=[[],[]],vases=[],books=[];
    function seat(x,y,angle,desk){
      const id='C'+String(s.seats.length+1).padStart(2,'0');
      chairs[(s.seats.length>>1)%2].push([x,y,b,-angle]);
      s.solid(x,y,.49,.48,b,.884);
      return s.seat({id,x,y,yaw:angle,z:b,desk,room:'coffee',eye:1.195,reach:1.78,pitch:-.372,
        label:'坐下休息',zone:z});
    }
    s.part(z,m=>{
      m.slab(oak,-8.183,.365,b+.696,6.194,.587,.056,.035);
      m.slab('oak:874a2c',-8.183,.362,b+.621,6.141,.515,.089,.025);
      for(const x of [-11.126,-9.591,-7.927,-6.261,-5.202]){
        m.box(leg,x,.457,b,.063,.094,.706);
        m.rod(leg,[x,.097,b+.328],[x,.583,b+.687],.019,7);
      }
      for(const x of [-10.158,-8.722,-7.135,-5.551]){
        m.box('e9e0cb',x,.129,b+.753,.216,.086,.049);
        for(let i=0;i<2;i++)for(const j of [-1,1])
          m.box('343236',x+.055*j+.013*i,.174,b+.77,.005,.005,.014);
      }
      m.rod(brass,[-11.179,.517,b+.133],[-5.185,.517,b+.133],.021,9);
    });
    s.solid(-8.183,.365,6.198,.601,b,.755);
    for(const [i,x] of [-10.414,-8.978,-7.392,-5.808].entries()){
      seat(x,1.047,PI,[x,.392,b+.754]);
      if(i===0||i===2)books.push([x+.457,.392,b+.754,PI+.11]);
    }
    for(const x of [-9.591,-6.389])for(const y of [4.522,7.496]){
      const back=y>6;
      tables.push([x,y,b]);
      s.solid(x,y,.983,1.103,b,.751);
      if(back){
        for(const side of [-1,1])seat(x,y+side*.863,side>0?PI:0,[x,y+side*.209,b+.751]);
        vases.push([x+.391,y,b+.751,.061,.746]);
      }else{
        for(const side of [-1,1])seat(x+side*.818,y,-side*H,[x+side*.209,y,b+.751]);
        vases.push([x,y-.433,b+.751,.071,.749]);
      }
    }
    s.part(z,table,tables,50);
    s.part(z,placeSetting,vases,14);
    s.part(z,workbook,books,14);
    for(let i=0;i<2;i++)s.part(z,m=>chair(m,!!i),chairs[i],44);
    s.part(z,bookcase,[[-11.249,6.528,b,H]],32);
    s.solid(-11.164,6.528,.662,3.491,b,2.376);
    for(const [x,y] of [[-11.067,8.514],[-4.78,.654],[6.116,.67],[-4.31,4.17]]){
      s.solid(x,y,.433,.433,b,.93);
    }
    const pots=[[-11.067,8.514,b],[-4.78,.654,b,2],[6.116,.67,b,3],[-4.31,4.17,b]];
    for(const far of [false,true]){
      const part=s.part(z,m=>F.pot(m,far),pots,33);
      if(part)part.detail={far,distance:11};
    }
    s.part(z,m=>{
      for(const [x,y,angle,print] of [
        [-9.541,9.359,0,'campusPrint0'],[-6.574,9.359,0,'campusPrint1'],
        [6.594,2.113,-H,'coffeePoster'],[-11.322,2.81,H,'campusPrint2']
      ]){
        m.box('oak:583626',x,y,b+.974,1.194,.056,1.794,angle);
        m.sign(print,x+sin(angle)*.031,y-cos(angle)*.031,b+1.011,1.122,1.724,angle);
      }
    },null,32);
  };
})();
