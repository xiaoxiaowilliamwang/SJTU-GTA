// The strainer turns about the wrist, with its rim over the bowl.
// Food changes hands only after the last strand clears the basket.
'use strict';
(() => {
  const api=window.SJTUInteriors,D=api.thirdFood;
  const {sin,cos,max,min,PI}=Math;
  const ramp=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
  function wire(m){
    const steel='metal:818a83';
    m.post(steel,0,0,.001,.065,.004,23);
    for(let i=0;i<24;i++){
      const a=PI*2*i/24;
      m.rod(i%2?'metal:5d6866':'metal:959e9d',
        [.062*cos(a),.062*sin(a),.004],[.102*cos(a),.102*sin(a),.086],.0029,4);
      for(const [r,z,w] of [[.078,.033,.003],[.093,.064,.0027],[.102,.086,.006]]){
        m.rod(steel,[r*cos(a),r*sin(a),z],[r*cos(a+PI/12),r*sin(a+PI/12),z],w,5);
      }
    }
    for(const d of [-1,1]){
      m.rod('metal:8c9794',[.051*d,.084,.086],[.006*d,.196,.134],.006,7);
    }
    m.rod('metal:939d97',[0,.179,.128],[0,.264,.154],.012,9);
    m.rod('oak:834b35',[0,.241,.144],[0,.433,.223],.017,11);
    for(const v of [.252,.412])m.rod('metal:d1bf86',[0,v,.144+.413*(v-.241)],[0,v+.012,.149+.413*(v-.241)],.018,9);
  }
  function portion(m,rice){
    m.post(rice?'glaze:d59137':'glaze:eecc88',0,0,.006,.063,.075,18,.094);
    for(let i=0;i<22;i++){
      const a=i*2.4,r=.081*Math.sqrt(i/22);
      m.oval(i%3?'glaze:f5dfa3':rice?'glaze:e7893a':'glaze:fcf0bd',r*cos(a),r*sin(a),.08+.005*sin(i),
        rice?.011:.022,.009,.006,a,7,4);
    }
  }
  function pour(m,rice){
    if(rice){
      for(let i=0;i<55;i++){
        const t=i/55,a=i*2.408,r=.01+.041*t;
        m.oval(i%4?'glaze:f7db9e':'glaze:e39d44',r*cos(a),r*sin(a),-.312*t,.007,.003,.004,a,5,3);
      }
      return;
    }
    for(let j=0;j<11;j++){
      const pt=i=>{
        const v=i/11;
        return [.0035*(j-5)+.015*sin(j+v*6.2),.021*cos(j*7.57+v*4.306),-.025*sin(j)-.318*v];
      };
      for(let i=0;i<11;i++)m.rod(j%4?'glaze:f7e8ba':'glaze:ecbf72',pt(i),pt(i+1),.0034,5);
    }
  }
  const plates={},fill={},cascade={};
  api.thirdCook=(s,t)=>{
    const {chef,x,h,zone,menu}=t,hand=[];
    function prop(build,r,tilted=false){
      const p=[x,15.187,h+1.049,0,1,false];
      const part=s.part(zone,build,[p],r);
      part.moving=true;
      if(tilted){
        p.tilt=new Float32Array([1,0,1,0]);part.tiltable=true;
      }
      return p;
    }
    const sieve=prop(wire,20,true),steam=prop(D.vapor,14);
    const portions={},flows={};
    const dishes=menu.map(id=>{
      const {vessel,tray,next}=D.menu[id],rice=next==='grain';
      plates[vessel]??=m=>{D.tray(m,tray);D.vessels[vessel](m,vessel!=='porcelain');D.sticks(m,tray)};
      const plate=prop(plates[vessel],24);
      const toppings=prop(m=>{D.main(m,id,true);D.side(m,id,true)},21);
      portions[next]??=prop(fill[next]??=m=>portion(m,rice),17,true);
      flows[next]??=prop(cascade[next]??=m=>pour(m,rice),17);
      return {plate,toppings,next};
    });
    steam[0]=x-.946;steam[1]=15.171;steam[2]=h+1.391;steam[4]=1.74;
    t.wok={sieve,dishes,portions,flows,steam};
    t.animate=()=>{
      const ticket=t.front()&&t.active?t:t.serving;
      const v=ticket?ticket.elapsed/t.duration:0;
      const active=!!ticket&&v>0&&v<1;
      const chosen=menu.indexOf(ticket?.item);
      const over=ramp((v-.349)/.217),reset=ramp((v-.754)/.213);
      const scoop=ramp((v-.138)/.226),settle=ramp((v-.879)/.121);
      const lower=ramp((v-.568)/.073)-ramp((v-.686)/.071);
      const tilt=1.857*(ramp((v-.537)/.103)-ramp((v-.696)/.067));
      const still=1-scoop+settle;
      chef.reach=-.875*still-.091*sin(s.time*3.28)*still+.461*lower;
      const [u,w,l]=window.counterHand(hand,1,chef.reach);
      const stir=.05*sin(s.time*2.102+chef.avatar.id)*still;
      const grip=x-.946+stir+1.041*(over-reset);
      chef.x=grip+u;
      sieve[5]=true;steam[5]=active;
      // Local handle position is (0, .359, .206) from the basket base.
      sieve[0]=grip-.206*sin(tilt);
      sieve[1]=chef.y-w-.359;
      sieve[2]=h+l-.206*cos(tilt);
      sieve.tilt[0]=cos(tilt);sieve.tilt[1]=-sin(tilt);
      for(const part of Object.values(portions))part[5]=false;
      for(const part of Object.values(flows))part[5]=false;
      const present=ramp((v-.718)/.282),bring=ramp((v-.241)/.231);
      for(const [i,{plate,toppings,next}] of dishes.entries()){
        plate[5]=toppings[5]=false;
        if(i!==chosen)continue;
        const basket=portions[next],stream=flows[next];
        plate[5]=v>.24;toppings[5]=v>.648;
        plate[0]=toppings[0]=x+.327*(1-bring);
        plate[1]=toppings[1]=15.128+.257*(1-bring)-.464*present;
        if(v>.193&&v<.64){
          basket[5]=true;
          for(let k=0;k<3;k++)basket[k]=sieve[k];
          basket.tilt.set(sieve.tilt);
        }
        if(v>.602&&v<.722){
          const step=ramp((v-.602)/.12);
          stream[5]=true;
          stream[0]=x-.018;stream[1]=15.122;
          stream[2]=h+1.499-.294*ramp((step-.637)/.363);
          stream[4]=.06+.94*(ramp(step/.424)-ramp((step-.631)/.369));
        }
      }
    };
    t.animate();
  };
})();
