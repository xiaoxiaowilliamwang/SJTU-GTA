// Street dressing for the original 25 m frontage in street10.westmart.
// Pose data is read from the campus instance table. Neither the bikes nor
// their collision areas are duplicated here.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,sin,cos,hypot,abs,max,min}=Math;
  function bole(m){
    // Cross sections follow the centreline of foliage6.crown('mart').
    // The final rings close *inside* the original stem below its fork.
    const profile=[
      [.014,.321,.093],[.07,.306,.085],[.124,.277,.068],
      [.213,.262,.039],[.427,.254,.017],[.739,.245,.011],
      [1.076,.233,.009],[1.325,.225,.008],[1.754,.221,.008],
      [2.128,.218,.007],[2.407,.215,.006],[2.722,.211,.006],
      [3.04,.199,.005],[3.302,.191,.006],[3.602,.178,.004],
      [3.816,.162,.003],[4.015,.141,0]
    ];
    const n=42;
    const at=(i,j)=>{
      const [z,r,flare]=profile[j],a=i*2*PI/n;
      const u=max(0,min(1,(z-1.325)/1.082));
      const v=max(0,min(1,(z-2.407)/.895));
      const w=max(0,z-3.302)/1.15;
      const e=.004*sin(9*a+z)+.003*cos(5*a+z*3)+.002*sin(17*a-1.75*z);
      const root=.52+.335*cos(6*a+.831*sin(3*a))+.131*sin(4*a);
      const d=r+e+flare*root;
      return [cos(a)*d-.026*u+.119*v-.076*w,sin(a)*d+.05*u+.031*v+.179*w,z];
    };
    for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
      m.quad('bark:6f5d50',at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),
        [i*1.442/n,profile[j][0],(i+1)*1.442/n,profile[j-1][0]]);
    }
  }
  // The rail is 73-76 mm wide. Put the soil below its top surface and
  // keep fragments of stone, dropped leaves and bark within the rim.
  function bed(m){
    m.box('soil:725641',0,0,.093,1.044,1.159,.011);
    m.contact(0,0,.105,1.235,1.292,.782);
    m.contact(0,0,.104,1.118,1.133,.585);
    m.contact(0,0,.08,1.984,2.064,.335);
    for(const k of [-1,1]){
      m.slab('stone:948776',k*.56,0,.086,.078,1.299,.041,.008,0,.005);
      m.slab('stone:a19685',0,k*.614,.084,1.045,.074,.039,.007,0,.004);
      for(const u of [-.36,.019,.385]){
        m.box('stone:675c53',k*.56,u,.113,.08,.006,.015);
        m.box('stone:675c53',u,k*.614,.111,.006,.075,.013);
      }
    }
  }
  function grit(m){
    for(let i=0;i<79;i++){
      const angle=2.4*i,x=.48*cos(angle),y=.532*sin(i*1.138+.47);
      if(hypot(x,y)<.333)continue;
      const w=.008+.018*sin(4.731*i)**2,h=.006+.008*cos(i*.33)**2;
      const color=['9c8968','6a4e39','544439','917760','bba588','705b46'][i%6];
      const a=[x+w*cos(angle),y+w*sin(angle),.103];
      const b=[x-.6*w*sin(angle),y+.6*w*cos(angle),.103];
      const c=[x-.73*w*cos(angle),y-.73*w*sin(angle),.103];
      const d=[x+.42*w*sin(angle),y-.42*w*cos(angle),.103];
      const p=[x+.07*w,y-.13*w,.104+h];
      m.tri(color,a,b,p);m.tri(color,b,c,p);
      m.tri(color,c,d,p);m.tri(color,d,a,p);
      m.contact(x,y,.103,.068,.044,.61,angle);
    }
  }
  function litter(s,trees){
    const tones=['c79e59','956636','9a953b','637237'],groups=tones.map(()=>[]);
    let state=528419;
    const roll=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
    const scatter=(u,v,z)=>groups[Math.floor(roll()*4)].push([u,v,z,roll()*PI*2,.52+roll()*.63]);
    for(const [x,y]of trees){
      for(let j=0;j<37;j++){
        const u=(roll()-.5)*.874,v=(roll()-.5)*.98;
        if(hypot(u,v)>.391)scatter(x+u,y+v,.105);
      }
      for(let j=0;j<24;j++){
        const u=(roll()-.5)*2.711,v=(roll()-.53)*2.474;
        if(abs(u)>.723||abs(v)>.753)scatter(x+u,y+v,.078);
      }
    }
    // Wind collects a few leaves against the wall and at the parking line.
    for(let i=0;i<85;i++){
      const x=(roll()-.5)*24.433;
      if(abs(x)>1.52)scatter(x,i%2?-.17-.234*roll():-5.06+.37*(roll()-.5),.078);
    }
    for(const [j,group] of groups.entries()){
      s.part(s.exterior,m=>api.fixtures.fallenLeaf(m,tones[j]),group,12);
    }
  }
  api.marketStreet=function(s){
    const {trees,cycles}=api.forecourt(s.site,-12.37,-5.18,12.37,-1.5),z=s.exterior;
    if(trees.length){
      s.part(z,bole,trees,32);
      const wells=trees.map(([x,y])=>[x,y,0]);
      s.part(z,bed,wells,32);
      s.part(z,grit,wells.map(([x,y],i)=>[x,y,0,(i%2)*PI]),9);
      litter(s,trees);
    }
    api.parkedCycles(s,cycles,.078);
  };
})();
