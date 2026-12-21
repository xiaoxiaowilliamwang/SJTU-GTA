// Lift toppings first. The second reach dips into the centre of the
// bowl. A candied skewer is grasped once and fed forward, fruit by fruit.
'use strict';
(() => {
  const api=window.SJTUInteriors,D=api.thirdFood,hands=api.mealHands;
  const {cos,sin,min,max}=Math;
  const rest=[.208,.122,.0304,-1.6041,.00667,-1.571];
  const line=[
    [0,...rest],[.273,...rest],[.485,.196,.051,.187,-1.201,.337,-.854],
    [.738,.043,-.045,.229,-.58,.447,-.36],[.97,.021,-.037,.137,-.51,.713,-.309],
    [1.073,.021,-.037,.137,-.51,.713,-.309],[1.31,.003,-.25,.281,-.315,.351,-.117],
    [1.564,.008,-.646,.341,.079,.084,.057],[1.761,.008,-.646,.341,.079,.084,.057],
    [1.977,.036,-.259,.247,-.368,.321,.024],[2.227,-.019,-.017,.181,-.657,.648,-.193],
    [2.437,-.027,.012,.107,-.597,.794,-.124],[2.556,-.041,.017,.112,-.634,.74,-.117],
    [2.841,-.044,-.107,.261,-.418,.433,-.061],[3.123,.003,-.514,.342,-.107,.271,.101],
    [3.247,.005,-.643,.351,.117,.121,.088],[3.474,.005,-.643,.351,.117,.121,.088],
    [3.741,.136,-.245,.236,-.639,.363,-.163],[4.047,.206,.065,.151,-1.41,.126,-1.143],
    [4.283,...rest],[4.582,...rest]
  ];
  const initial=[-.133,0,.052,0,.008,-1.342];
  const stickLine=[[0,...initial],[.321,...initial],[.736,-.114,-.204,.253,-.469,-.393,-1.308]];
  const bites=[1.217,2.301,3.385,4.469];
  for(const [i,t] of bites.entries()){
    // Turn the tip sideways as the stick empties. Hold each successive
    // fruit at the mouth while keeping the bare point clear of the face.
    const u=.041*i,a=.364-.131*i,p=-.147;
    const x=-u*cos(a)*cos(p),y=-.627-u*sin(a)*cos(p),z=.331-u*sin(p);
    stickLine.push([t,x,y,z,a,p,-.778],[t+.137,x,y,z,a,p,-.778],
      [t+.575,x-.046,-.318,.291,-.758,-.409,-.893]);
  }
  stickLine.push([5.271,-.164,-.176,.171,-.391,-.146,-1.128],[5.597,-.133,0,.035,0,.008,-1.342],[5.935,-.133,0,.035,0,.008,-1.342]);
  const ease=v=>{const t=max(0,min(1,v));return t*t*(3-2*t)};
  api.thirdMotion=(s,zone)=>{
    const start=s.parts.length,{prop,props,arm,pose,sample}=api.mealRig(s,zone);
    prop('grip',hands.right);prop('sleeveR',hands.sleeve);
    for(const tray of ['ivory','lime'])prop(tray,m=>hands.sticks(m,D.colour(tray)));
    for(const [key,build] of Object.entries(D.bites))prop(key,build);
    prop('shaft',D.stick);
    for(const id of ['hawthorn','orchard'])for(let j=0;j<4;j++)prop(id+j,m=>D.berry(m,id,j));
    const parts=s.parts.slice(start);
    const moving=Object.values(props),v=[];
    let previous=0;
    const duration=id=>D.menu[id]?.fruit?5.935:4.582;
    function chime(t,a,end=false){if(previous<a&&a<=t)s.manager.audio?.cutlery?.(end)}
    function move(lunch,z){
      for(const q of moving)q[5]=false;
      s.closeHands=lunch.stage==='eating'&&!!s.seated&&!s.manager.reducedMotion;
      if(!s.closeHands){previous=0;return false}
      for(const part of parts)part.zone=z;
      const item=lunch.item,meal=D.menu[item],t=lunch.elapsed*duration(item);
      let active;
      if(meal.fruit){
        chime(t,.321);chime(t,5.597,true);
        active=t>=.321&&t<5.597;
        sample(stickLine,t,v);
        const [x,y,h,a,p,r]=v;
        const approach=ease((.321-t)/.321)+ease((t-5.597)/.338);
        arm(true,x+.262*approach,y-.706*approach,h+.101*approach,a,p,r);
        if(active){
          pose('shaft',x,y,h,a,p,r);
          for(let j=0;j<4;j++){
            if(t>bites[j]+.079)continue;
            const u=.041*j;
            pose(item+j,x+u*cos(a)*cos(p),y+u*sin(a)*cos(p),h+u*sin(p),a,p,r);
          }
        }
      }else{
        for(const at of [.273,.97,2.437,4.283])chime(t,at);
        active=t>=.273&&t<4.283;
        sample(line,t,v);
        const [x,y,H,a,p,r]=v;
        const lower=+(item==='sizzleRice')*.023*(ease((t-.753)/.207)-ease((t-1.073)/.203)+
          ease((t-2.225)/.165)-ease((t-2.556)/.173));
        const h=H-lower;
        const approach=ease((.273-t)/.273)+ease((t-4.283)/.299);
        arm(true,x+.257*approach,y-.611*approach,h+.173*approach+.021*(1-ease((H-.03)/.038)),a,p,r);
        if(active)pose(meal.tray,x,y,h,a,p,r);
        if(t>1.013&&t<1.584)pose(meal.bite,x,y,h,a,p,r);
        if(t>2.511&&t<3.263){
          // Flexible strands hang in world space while the sticks turn.
          const dangling=meal.next==='strand';
          pose(meal.next,x,y,h,a,dangling?0:p,dangling?0:r);
          if(dangling)props.strand[4]=.12+.88*ease((t-2.508)/.286);
        }
      }
      previous=t;
      return active;
    }
    return {move,duration,props};
  };
})();
