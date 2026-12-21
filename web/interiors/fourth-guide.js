'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,{text,background}=api.art;
  const {PI,abs}=Math;
  function sign(s,key,number,title,sub,ink='962f30'){
    s.atlas.add(key,504,121,(c,w,h)=>{
      background(c,w,h,ink);
      c.fillStyle='#dfb577';c.fillRect(0,0,w,6);
      text(c,number,54,65,49,'fff6cd',780,'center',92);
      c.fillStyle='#e4be80';c.fillRect(114,22,2,83);
      text(c,title,141,46,42,'fffef0',690,'left',333);
      text(c,sub,142,91,19,'ffeac7',520,'left',341);
    });
  }
  function exits(s){
    const {b,front,side}=s.fourth;
    const roads=[front,side].map((d,i)=>{
      const pt=(x,y,z)=>({...s.site.world(x,y,z),site:s.site.id,name:d.name});
      const tail=[pt(d.x,d.y,b)];
      if(i)tail.push(pt(7.952,2.147,b),pt(7.952,.074,b));
      tail.push(pt(i?7.966:-5.94,-1.862,.045));
      return {x:d.x,y:d.y,tail,action:'走出'+d.name,exitStop:api.floorTarget(s,{f:1,i})};
    });
    s.outbound=p=>{
      const e=roads[+(p.z>b+.17||p.x>1.55)];
      const near=p.z<b+.149&&p.y-e.y<1.683&&abs(p.x-e.x)<.682;
      const tail=near?e.tail.slice(1):e.tail;
      return {target:tail[0],tail,action:e.action,exitStop:e.exitStop,aisle:near,leaving:s.site.id};
    };
  }
  api.fourthGuide=s=>{
    const {b,f,roof}=s.fourth;
    exits(s);
    sign(s,'westOne','1F','美食广场','FOOD COURT');
    sign(s,'westTwo','2F','自选餐厅','CAFETERIA','c66329');
    sign(s,'westUp','↑','步梯上二楼','STAIRS   /   2F');
    sign(s,'westDown','↓','步梯下一楼','STAIRS   /   1F','9b4627');
    sign(s,'westExit','↑','南洋西路','EXIT    /    WEST','306754');
    sign(s,'westBelt','↖','上行扶梯','TO   2F','643e30');
    s.atlas.add('westHalf',759,336,(c,w,h)=>{
      background(c,w,h,'81302b');
      c.fillStyle='#f6cf84';c.fillRect(0,0,8,h);c.fillRect(0,h-9,w,9);
      text(c,'第四餐饮大楼     /     南侧楼梯',36,43,26,'f7dca4',580);
      text(c,'←',38,126,72,'ffdf9c',740);
      text(c,'1F   美食广场',141,124,55,'fffde9',710);
      text(c,'西门出楼   ·   南洋西路',146,178,24,'f8cfac',570);
      text(c,'2F   自选餐厅',601,244,53,'fffde9',710,'right');
      text(c,'→',628,247,72,'ffdf9c',740);
      text(c,'西餐厅   ·   自选区',596,289,24,'f8cfac',580,'right');
    });
    s.part(s.rooms.stair,m=>{
      const x=14.748,h=(b+f)/2;
      m.box('metal:7c6450',x,3.126,h+.764,1.852,.051,.849);
      m.sign('westHalf',x,3.157,h+.783,1.816,.804,PI);
      for(const side of [-1,1]){
        const u=x+side*1.553;
        m.box('stone:b3b09f',u,3.124,h,.773,.048,.145);
        for(let i=0;i<5;i++)m.box('panel:d6cbaf',u+.124*(i-2),3.122,h+2.394,.101,.028,2.06);
      }
    });
    s.part(s.rooms.dining,m=>{
      m.sign('westOne',-5.94,-.412,b+2.682,2.391,.574);
      m.sign('westExit',-5.94,-.221,b+2.744,2.176,.523,PI);
      m.sign('westExit',7.312,2.729,b+2.69,1.914,.456,PI);
      m.sign('westBelt',7.411,2.544,b+2.705,1.919,.461);
      F.suspended(m,'westUp',13.591,9.543,b+2.751,2.21,.526,PI,f-.267);
      m.sign('westUp',13.59,9.503,b+2.768,2.21,.526);
    });
    s.part(s.rooms.upperHall,m=>{
      F.suspended(m,'westDown',15.902,9.544,f+2.699,2.191,.526,PI,roof);
      m.sign('westDown',15.902,9.504,f+2.716,2.191,.526);
      F.suspended(m,'westTwo',-2.674,3.231,f+2.569,2.157,.518,0,roof);
    });
  };
})();
