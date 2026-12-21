// First-person meal. All positions refer to the seated tray in metres.
// Props keep their size all the way from the tabletop to the near plane.
'use strict';
(() => {
  const api=window.SJTUInteriors,{cos,sin,hypot,atan2}=Math;
  const hands=api.mealHands,art=api.foodArt;
  const duration=4.08;
  // Seconds, tip xyz, swivel, pitch, roll and extra height over a clay pot.
  const rest=[.208,.122,.0304,-1.6041,.00667,-1.571,0];
  const sticks=[
    [.29,...rest],[.446,.204,.073,.164,-1.164,.332,-.853,0],
    [.687,-.041,-.025,.216,-.369,.422,-.137,.72],
    [.844,-.096,-.032,.125,-.316,.576,-.11,1],
    [.93,-.096,-.032,.125,-.316,.576,-.11,1],
    [1.154,-.045,-.214,.273,-.164,.324,.023,.3],
    [1.394,.006,-.632,.339,.089,.078,.047,0],
    [1.493,.006,-.632,.339,.089,.078,.047,0],
    [1.761,.086,-.18,.24,-.436,.339,.056,0],
    [1.945,.075,.045,.104,-.649,.65,-.103,0],
    [2.031,.075,.045,.104,-.649,.65,-.103,0],
    [2.227,.051,-.163,.23,-.378,.328,.043,0],
    [2.504,.006,-.632,.339,.082,.074,.015,0],
    [2.581,.006,-.632,.339,.082,.074,.015,0],
    [2.807,.205,-.149,.204,-.953,.236,-.48,0],
    [2.956,.212,.104,.119,-1.476,.093,-1.106,0],
    [3.054,...rest]
  ];
  const base=[.074,-.091,0,0,0,0,0];
  const cup=[
    [2.802,...base],[3.031,.059,-.206,.101,0,0,.019,0],
    [3.336,-.004,-.492,.223,0,0,.087,0],[3.476,-.008,-.63,.276,0,0,.47,0],
    [3.55,-.008,-.63,.276,0,0,.48,0],[3.709,.046,-.247,.16,0,0,.189,0],
    [3.875,...base]
  ];
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=u=>{const t=clamp(u);return t*t*(3-2*t)};
  // Monotone Hermite interpolation prevents dipping through a bowl or
  // rotating past a stationary hand at the ends of a stroke.
  function sample(keys,t,out){
    let j=1;
    while(j<keys.length-1&&keys[j][0]<t)j++;
    const a=keys[j-1],b=keys[j],d=b[0]-a[0],k=clamp((t-a[0])/d),h=ease(k);
    for(let i=1;i<a.length;i++){
      const slope=(p,q)=>(q[i]-p[i])/(q[0]-p[0]);
      const mean=(x,y)=>x*y>0?2*x*y/(x+y):0;
      const v=slope(a,b);
      const start=j>1?mean(slope(keys[j-2],a),v):0;
      const end=j+1<keys.length?mean(v,slope(b,keys[j+1])):0;
      out[i-1]=a[i]+h*(b[i]-a[i])+d*k*(1-k)*((1-k)*start-k*end);
    }
  }
  function pork(m,chicken=false){
    m.slab(chicken?'glaze:c36b25':'glaze:87371b',0,0,-.013,.033,.026,.026,.008,.32,.004,3);
    m.slab(chicken?'glaze:e9a94e':'glaze:b5602b',-.003,0,.009,.025,.025,.006,.006,.41);
    m.slab('6b9137',.001,0,.015,.016,.006,.003,.002,-.388);
  }
  // Share the shoulder joints and orientation conventions between
  // the original plate service and the different bowls at 三餐.
  api.mealRig=function(s,z){
    const props={};
    function prop(name,build){
      const pose=props[name]=[0,0,0,0,1,false];
      pose.tilt=new Float32Array(4);
      const part=s.part(z,build,[pose],2.9);
      part.tiltable=part.moving=true;
    }
    function pose(name,x,y,h,yaw=0,pitch=0,roll=0){
      const seat=s.seated,[u,v,w]=seat.desk,a=-seat.yaw,c=cos(a),l=sin(a);
      const p=props[name];
      p[4]=1;p[0]=u+x*c-y*l;p[1]=v+x*l+y*c;p[2]=w+h;p[3]=a+yaw;p[5]=true;
      p.tilt[0]=cos(pitch);p.tilt[1]=sin(pitch);
      p.tilt[2]=cos(roll);p.tilt[3]=sin(roll);
    }
    // Rotate the wrist exactly like the vertex shader. A separate sleeve
    // points behind the elbow instead of orbiting the tips of the sticks.
    function arm(right,x,y,h,a,p,r){
      pose(right?'grip':'left',x,y,h,a,p,r);
      const [U,V,W]=right?hands.wrist:hands.bowlWrist;
      const v=V*cos(r)-W*sin(r),w=V*sin(r)+W*cos(r);
      const u=U*cos(p)-w*sin(p);
      x+=u*cos(a)-v*sin(a);y+=u*sin(a)+v*cos(a);h+=U*sin(p)+w*cos(p);
      const dx=(right?.339:-.319)-x,dy=-.741-y;
      pose(right?'sleeveR':'sleeveL',x,y,h,atan2(dy,dx),atan2(.134-h,hypot(dx,dy)));
    }
    return {props,prop,pose,arm,sample};
  };
  api.diningMotion=function(s,z,options={}){
    const {props,prop,pose,arm}=api.mealRig(s,z);
    prop('grip',hands.right);prop('sticks',hands.sticks);
    prop('left',hands.left);prop('sleeveR',hands.sleeve);prop('sleeveL',hands.sleeve);
    prop('rice',art.morsel);prop('pork',pork);prop('chicken',m=>pork(m,true));
    for(const [id,build] of Object.entries(options.bites||{}))prop(id,build);
    prop('cup',options.cup||((m)=>art.cup(m,false,true)));
    for(const kind of ['broth','dessert','snow','fruit'])prop(kind,m=>art[kind](m,0,0));
    const moving=Object.values(props),tip=[],bowl=[];
    const state={props,duration,sticks:false,cup:false};
    let previous=0;
    function move(lunch){
      for(const p of moving)p[5]=false;
      state.sticks=state.cup=false;
      const t=lunch.elapsed*duration;
      s.closeHands=lunch.stage==='eating'&&!!s.seated&&!s.manager.reducedMotion;
      if(!s.closeHands){previous=0;return}
      for(const at of [.29,.844,1.945,3.054,3.875])
        if(previous<at&&at<=t)s.manager.audio?.cutlery?.(at===3.875);
      previous=t;
      if(t<3.363){
        sample(sticks,t,tip);
        const [x,y,h,a,p,r,k]=tip;
        const z=h+k*((lunch.main?.031:0)-(lunch.item==='feast'?0:.012));
        state.sticks=t>=.29&&t<3.054;
        if(state.sticks)pose('sticks',x,y,z,a,p,r);
        const reach=ease((.29-t)/.29)+ease((t-3.054)/.309);
        arm(true,x+.243*reach,y-.548*reach,z+.108*reach+.021*(1-ease((h-.03)/.037)),a,p,r);
        if(t>=.912&&t<1.393)pose(lunch.bite||(lunch.main?'chicken':'pork'),x,y,z,a,p,r);
        if(t>=2.006&&t<2.503)pose(lunch.secondBite||'rice',x,y,z,a,p,r);
      }
      if(t>2.544){
        sample(cup,t,bowl);
        const [x,y,z,a,p,r]=bowl;
        const reach=ease((2.802-t)/.258)+ease((t-3.875)/.205);
        arm(false,x-.186*reach,y-.611*reach,z+.019*reach,a,p,r);
        state.cup=t>=2.802&&t<3.875;
        if(state.cup){
          pose('cup',x,y,z,a,p,r);
          if(t<3.484){
            const kind=art.side(lunch);
            const drank=ease((t-3.268)/.216),level=.07-.034*drank;
            // Keep the free surface close to horizontal as the rim tips.
            const radius=1-.36*drank-.19*drank**3;
            pose(kind,x,y-level*sin(r)*.65,z+level*cos(r)-radius*.07,a,p,.35*r);
            props[kind][4]=radius;
          }
        }
      }
      return state;
    }
    state.move=move;
    return state;
  };
})();
