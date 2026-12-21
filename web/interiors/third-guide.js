// Door choice remains local to the dining hall. Carry on towards
// the saved campus destination as soon as we step onto the porch.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,{text,background}=api.art;
  const {sin,cos,PI,abs}=Math,H=PI/2;
  function exits(s){
    const {b,front,north}=s.third;
    const options=[front,north].map((door,i)=>{
      const point=(x,y,z)=>({...s.site.world(x,y,z),name:door.name,site:s.site.id});
      const tail=[point(door.x,door.y,b)];
      if(i)tail.push(point(6.15,3.755,b));
      tail.push(point(i?6.331:-3.625,-1.951,.048));
      return {x:door.x,tail,exitStop:api.floorTarget(s,{f:1,i}),action:'走出'+door.name};
    });
    s.outbound=p=>{
      // The staircase discharges next to the narrower northern exit.
      const e=options[+(p.z>b+.168||p.x>.958)];
      const near=p.z<=b+.16&&p.y<6.946&&abs(p.x-e.x)<.729;
      const tail=near?e.tail.slice(1):e.tail;
      return {tail,target:tail[0],action:e.action,exitStop:e.exitStop,aisle:near,leaving:s.site.id};
    };
  }
  const bronze='metal:bd995f',black='metal:243337';
  function tag(s,id,cd,label,latin,colour){
    s.atlas.add(id,483,118,(c,w,h)=>{
      background(c,w,h,colour);
      c.fillStyle='#dfc19a';c.fillRect(0,0,6,h);
      text(c,cd,57,61,49,'fff8e3',760,'center',74);
      c.fillStyle='#d7b179';c.fillRect(106,19,2,80);
      text(c,label,129,43,42,'fffdeb',700,'left',336);
      text(c,latin,131,93,19,'f6e7cf',510,'left',334);
    });
  }
  function reverse(m,id,x,y,z,w,h,a){
    m.sign(id,x-.039*sin(a),y+.039*cos(a),z+.017,w,h,a+PI);
  }
  function stairs(s){
    const {b,f}=s.third;
    tag(s,'oneF','1F','学生餐厅','STUDENT DINING','235859');
    tag(s,'twoF','2F','民族风味餐厅','REGIONAL SPECIALTIES','93442f');
    tag(s,'goUp','↑','楼梯上二楼','2F   •   STAIRS','93442f');
    tag(s,'goDown','↓','一楼出口','1F   •   WENJUN ROAD','235859');
    s.part(s.rooms.tower,m=>{
      for(const [i,a] of [[0,H],[1,-H]]){
        const x=i?12.821:8.307,y=.569;
        const dir=sin(a);
        m.box(black,x,y,3.693,1.918,.055,.477,a);
        m.sign(i?'twoF':'oneF',x+.033*dir,y,3.701,1.868,.454,a);
        m.box(bronze,x+.035*dir,y,3.69,1.906,.011,.015,a);
      }
      for(const [x,h,H,k,t] of [[9.439,b,f-.201,'goUp','oneF'],[11.688,f,8.349,'goDown','twoF']]){
        F.suspended(m,k,x,7.349,h+2.548,1.598,.39,PI,H);
        reverse(m,t,x,7.349,h+2.548,1.598,.39,PI);
      }
      // Return and close the underside over the lower flight.
      m.box('eeede3',9.439,7.245,f-.201,2.202,.512,.153);
      m.box('stone:b6b4aa',9.439,7.256,f-.203,2.249,.515,.025);
    });
  }
  api.thirdGuide=s=>{
    exits(s);
    stairs(s);
  };
})();
