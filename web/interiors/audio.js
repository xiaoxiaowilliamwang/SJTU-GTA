// Original, local Web Audio. Reuses one noise buffer and a short reflection
// path. No microphones, external recordings or network resources.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  api.acoustics=function(manager){
    const {state}=manager;
    const button=document.getElementById('ambience'),master=document.getElementById('volume');
    const preference='sjtu.ambience';
    let ctx,bus,wet,echo,air,hvac,outside,noise,blocked,lastStroke=-1;
    let enabled=true,distance=0,last,step=0,inside=0,playing=false;
    let motor,roller=-1;
    try{enabled=localStorage.getItem(preference)!=='off'}catch{}
    function refresh(){
      button.setAttribute('aria-pressed',enabled);
      button.textContent=enabled?'环境音效 · 开':'环境音效 · 关';
      if(!enabled&&patter)patter.gain.setTargetAtTime(0,ctx.currentTime,.024);
      if(bus)bus.gain.setTargetAtTime(playing&&enabled?Number(master.value)/100:0,ctx.currentTime,.02);
    }
    button.onclick=()=>{
      enabled=!enabled;
      try{localStorage.setItem(preference,enabled?'on':'off')}catch{}
      refresh();wake();button.blur();
    };
    master.addEventListener('input',refresh);
    function noiseNode(){
      const node=ctx.createBufferSource();
      node.buffer=noise;node.loop=true;
      return node;
    }
    function filter(hz,type='lowpass',q=.7){
      const f=ctx.createBiquadFilter();f.type=type;
      f.frequency.value=hz;f.Q.value=q;
      return f;
    }
    function loop(f,offset=0){
      const node=noiseNode(),gain=ctx.createGain();
      gain.gain.value=0;
      node.connect(f).connect(gain).connect(bus);
      node.start(0,offset);
      return gain;
    }
    // The first call into Core Audio can block a movement frame for 100 ms.
    // Open the device while entering the mode, but build and connect the graph
    // only after actual input near an interactive building.
    function prepare(){
      if(!enabled||blocked||ctx||state.game==='menu'||state.game==='multi')return;
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      try{
        ctx=new Context();
        if(ctx.state==='running')ctx.suspend().catch(()=>{});
      }catch{blocked=true}
    }
    // A single reusable loop of short drops and a low membrane resonance.
    // No timers or new audio nodes on each crossing of the folding shelter.
    let patter;
    function canvasRain(){
      // A short bank of drip impulses keeps the first rainy crossing
      // below the cost of synthesising a different sine per sample.
      const rate=16000;
      const data=ctx.createBuffer(1,Math.floor(5.87*rate),rate);
      const samples=data.getChannelData(0),tau=2*Math.PI/rate;
      let seed=705031;
      const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
      const drops=Array.from({length:41},()=>{
        const hz=350+611*rnd(),n=Math.ceil(rate*(.018+rnd()*.042));
        const impulse=new Float32Array(n);
        for(let j=0;j<n;j++){
          const wave=(rnd()-.5)*1.13+Math.sin(j*hz*tau)*(1.-j/n);
          const envelope=(1.-j/n)**2;
          impulse[j]=wave*envelope*envelope;
        }
        return impulse;
      });
      for(let i=0;i<1100;i++){
        const start=Math.floor(samples.length*rnd()),vol=.021+.184*rnd()**3;
        const pulse=drops[Math.floor(rnd()*drops.length)];
        for(let j=0;j<pulse.length;j++)samples[(start+j)%samples.length]+=pulse[j]*vol;
      }
      const gain=ctx.createGain(),node=ctx.createBufferSource();
      node.buffer=data;node.loop=true;gain.gain.value=0;
      node.connect(filter(3577)).connect(gain).connect(bus);
      node.start();return gain;
    }
    function roofSound(scene,p){
      if(!state.rain)return 0;
      if(scene.openAir?.(p)){
        const gap=scene.patioCover(p);
        return Math.max(0,Math.min(1,.52-gap));
      }
      if(scene.inside||!scene.canopies)return 0;
      let amount=0;
      for(const [x,y,X,Y,h] of scene.canopies){
        if(p.z+1.612>h)continue;
        const d=Math.max(x-p.x,p.x-X,y-p.y,p.y-Y);
        amount=Math.max(amount,Math.min(1,(.63-d)*.82));
      }
      return amount*amount*(3-2*amount);
    }
    function wake(){
      if(!enabled||blocked||(!manager.scene&&!manager.rainGear)||state.game==='menu'||state.game==='multi')return;
      prepare();
      if(!ctx)return;
      try{
        if(!bus){
          bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
          wet=ctx.createGain();wet.gain.value=0;
          echo=ctx.createDelay(.2);
          echo.delayTime.value=.042;
          wet.connect(echo).connect(filter(2180)).connect(bus);
          const trail=ctx.createGain();trail.gain.value=.19;
          echo.connect(trail).connect(echo);
          noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*2.47),ctx.sampleRate);
          const samples=noise.getChannelData(0);
          for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
          air=filter(1220);
          outside=loop(air);hvac=loop(filter(208,'bandpass',.57),.795);
          refresh();
        }
        if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      }catch{blocked=true;ctx?.close().catch(()=>{});ctx=null;bus=null}
    }
    for(const event of ['pointerdown','keydown'])window.addEventListener(event,wake,{passive:true,capture:true});
    function hush(){
      if(!ctx)return;
      playing=false;last=null;distance=inside=0;refresh();
      roller=-1;
      if(motor)motor.gain.setTargetAtTime(0,ctx.currentTime,.02);
      if(patter)patter.gain.setValueAtTime(0,ctx.currentTime);
      if(ctx.state==='running')ctx.suspend().catch(()=>{});
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
    function voice(node,vol,len,attack,delay,pan){
      const t=ctx.currentTime+delay,gain=ctx.createGain();
      gain.gain.setValueAtTime(.00001,t);
      gain.gain.exponentialRampToValueAtTime(vol,t+attack);
      gain.gain.exponentialRampToValueAtTime(.00001,t+len);
      const stereo=ctx.createStereoPanner();
      stereo.pan.value=pan;
      gain.connect(stereo);stereo.connect(bus);stereo.connect(wet);
      return {gain,t,start(){node.start(t);node.stop(t+len+.025)}};
    }
    function hit(freq,end,vol,len,delay=0,pan=0){
      const node=ctx.createOscillator(),v=voice(node,vol,len,.003,delay,pan);
      node.frequency.setValueAtTime(freq,v.t);node.frequency.exponentialRampToValueAtTime(end,v.t+len);
      node.connect(v.gain);v.start();
    }
    function rustle(hz,vol,len,delay=0,pan=0,attack=.007){
      const node=noiseNode(),v=voice(node,vol,len,attack,delay,pan);
      node.connect(filter(hz,'bandpass',.73)).connect(v.gain);v.start();
    }
    function door(door,opening){
      if(!playing||!enabled)return;
      const p=manager.scene.viewer,dx=door.x-p.x,dy=door.y-p.y;
      const range=Math.hypot(dx,dy,p.z-door.z);
      if(range>12)return;
      const k=1/(1+.14*range*range);
      const pan=(dx*Math.cos(p.yaw)-dy*Math.sin(p.yaw))/(range+.3);
      if(door.automatic){
        rustle(578,.093*k,opening?.231:.418,0,pan,.052);
        if(opening){
          hit(842,857,.027*k,.074,.012,pan);
          hit(1148,1156,.018*k,.091,.098,pan);
        }else hit(137,92,.03*k,.068,.411,pan);
        return;
      }
      rustle(1780,.116*k,.11,0,pan);
      hit(373,161,.029*k,.124,.016,pan);
      rustle(378,.112*k,.64,.05,pan,.18);
      if(!opening){
        hit(141,68,.065*k,.218,.67,pan);rustle(1190,.15*k,.152,.655,pan);
      }
    }
    function beltSound(scene,p,dt,now){
      const belt=scene?.belt;
      if(!belt){
        if(roller!==-1&&motor)motor.gain.setTargetAtTime(0,now,.083);
        roller=-1;return 0;
      }
      const {R,floor,speed,tread,width}=belt;
      const edge=Math.max(0,Math.abs(p.x-belt.x)-R),dz=p.z-floor(p.x);
      const gap=Math.hypot(edge,belt.y-p.y,dz*1.61);
      const volume=Math.max(0,1-gap/7)**2;
      if(volume>0&&!motor)motor=loop(filter(133,'bandpass',2.35),.401);
      if(motor)motor.gain.setTargetAtTime(volume*.146,now,.087);
      const phase=Math.floor(scene.time*speed/tread);
      if(phase!==roller&&volume>.015){
        const dx=belt.x+(p.x>belt.x?1:-1)*R-p.x,dy=belt.y-p.y,r=Math.hypot(dx,dy);
        const pan=(dx*Math.cos(p.yaw)-dy*Math.sin(p.yaw))/(r+.3);
        const k=volume/(.88+.211*r);
        hit(183,93,k*.012,.082,0,pan);rustle(660,k*.029,.115,.024,pan);
      }
      roller=phase;
      // The conveyor moves the rider in world space, but feet are still
      // until the player actually walks relative to the moving steps.
      return Math.abs(p.y-belt.y)<width*.5&&edge<.985&&Math.abs(dz)<.127?speed*dt:0;
    }
    function update(dt,scene,p){
      if(!bus||!enabled)return;
      const carried=manager.rainGear?.level||0;
      const active=!!((dt||scene?.writing)&&(scene||carried>0)&&state.mode==='walk'&&state.hp&&!document.hidden);
      if(playing!==active){
        playing=active;refresh();
        if(active&&ctx.state==='suspended')ctx.resume().catch(()=>{});
      }
      if(!active||!dt){
        if(!active&&patter)patter.gain.setTargetAtTime(0,ctx.currentTime,.032);
        last=null;return
      }
      const now=ctx.currentTime;
      inside+=((+(!!scene?.inside&&!scene.openAir?.(p)))-inside)*(1-Math.exp(-dt*3.5));
      const range=scene?Math.hypot(p.x-scene.site.focus[0],p.y-scene.site.focus[1]):0;
      const near=scene?1-Math.max(0,Math.min(1,(range-scene.site.radius)/40)):0;
      const silk=state.rain?carried*carried:0;
      const fade=Math.max(near,silk);
      const tent=scene?roofSound(scene,p):0,roof=Math.max(tent,silk);
      if(roof>0&&!patter)patter=canvasRain();
      if(patter)patter.gain.setTargetAtTime(Math.max(.564*tent*fade,.38*silk),now,.056);
      const through=inside*(1-.86*(scene?.vent?.air||0));
      outside.gain.setTargetAtTime((state.rain?.135:.045)*(1-.83*through)*(1-.39*roof)*fade,now,.048);
      air.frequency.setTargetAtTime((state.rain?2860:1150)*(1-.788*through)*(1-.58*roof),now,.061);
      hvac.gain.setTargetAtTime(.037*inside,now,.046);
      wet.gain.setTargetAtTime(.037+.206*inside,now,.094);
      const ride=beltSound(scene,p,dt,now);
      if(scene&&last&&!scene.seated){
        const d=Math.hypot(p.x-last.x-ride,p.y-last.y);
        distance+=d<1.35?d:0;
        const fast=d/dt>3.7;
        if(distance>(fast?.919:.758)&&fade>.01){
          distance=0;
          const ground=scene.ground(p.x,p.y,p.z);
          if(!ground||Math.abs(ground.z-p.z)<.066){
            const pan=++step%2?.12:-.12,k=(fast?1.19:.84)*fade;
            const jitter=.94+.12*Math.random();
            if(scene.second&&scene.openAir(p)){
              hit(216*jitter,117,.029*k,.123,0,pan);
              hit(353*jitter,282,.014*k,.101,.013,pan);
              rustle(871,.108*k,.116,.015,pan);
            }else{
              hit((scene.inside?148:114)*jitter,68,.047*k,.17,0,pan);
              rustle((scene.inside?1190:620)*jitter,.153*k,.137,0,pan);
              rustle(2260,.043*k,.108,.063,pan);
            }
          }
        }
      }else distance=0;
      last=scene?p:null;
    }
    refresh();
    return {prepare,door,update,hush,get active(){return !!(ctx&&ctx.state==='running'&&playing&&enabled)},
      get indoorMix(){return inside},
      sash(open){
        if(!playing||!enabled)return;
        hit(427,193,.029,.094,0,-.15);
        rustle(842,.089,.618,.018,open?.14:-.19,.12);
        hit(open?176:192,89,.028,.093,.626,open?.29:-.33);
      },
      fabric(open){
        if(!playing||!enabled)return;
        rustle(open?1780:1110,.141,open?.238:.332,0,-.27);
        hit(open?648:408,141,.026,.079,open?.116:.21,-.22);
      },
      switch(){if(playing&&enabled){rustle(2100,.116,.072);hit(643,295,.022,.062)}},
      cutlery(cup){
        if(!playing||!enabled)return;
        hit(cup?771:1541,cup?648:1094,.016,cup?.131:.064);
        hit(cup?1647:2261,cup?1283:1751,.009,.042,.017);
        rustle(3740,.012,.051);
      },
      kitchen(green){
        if(!playing||!enabled)return;
        const k=green?.79:1;
        rustle(3941,.068*k,1.376,0,.066,.196);
        rustle(1518,.036,1.748,.394,-.144,.348);
        for(let j=0;j<9;j++){
          const t=.252+j*.153+.048*Math.sin(j*147);
          rustle(5623,.043*k,.037,t,j%2?.22:-.16);
        }
        hit(1012,655,.014,.097,1.611,.19);
      },
      tray(x,y){
        if(!playing||!enabled)return;
        const p=manager.scene.viewer,dx=(x??p.x)-p.x,dy=(y??p.y)-p.y;
        const d=Math.hypot(dx,dy);
        if(d>11)return;
        const k=1/(1+.19*d*d),pan=(dx*Math.cos(p.yaw)-dy*Math.sin(p.yaw))/(d+.3);
        hit(822,442,.033*k,.104,0,pan);hit(1280,635,.021*k,.12,.071,pan);rustle(4600,.042*k,.078,0,pan);
      },
      lift(up){
        if(!playing||!enabled)return;
        hit(286,128,.036,.061);
        rustle(up?660:493,.076,.812,.036,0,.128);
        hit(up?125:97,up?153:86,.017,.764,.041);
        hit(132,81,.039,.114,.835);
      },
      slide(){
        if(!playing||!enabled)return;
        rustle(746,.117,.774);rustle(2632,.037,.588,.062);
        hit(191,98,.076,.138,.797);
      },
      chalk(write){
        if(!playing||!enabled)return;
        for(let j=0;j<(write?14:4);j++){
          const t=write?j*.092:j*.187;
          rustle(write?3799:1670,write?.069:.102,write?.086:.197,t,.05);
          if(write&&j%4===0)hit(2195,1514,.015,.061,t);
        }
      },
      wheels(){
        if(!playing||!enabled)return;
        hit(413,115,.046,.122);
        rustle(660,.184,.731,0,.15,.087);rustle(1671,.057,.582,.087,.11,.09);
        hit(187,96,.045,.152,.723);rustle(2200,.099,.106,.765);
      },
      bag(setDown){
        if(!playing||!enabled)return;
        if(setDown){
          hit(168,79,.05,.132);rustle(841,.081,.134);
          hit(1433,1234,.008,.052,.117);
        }else{
          rustle(2248,.078,.389,0,-.14,.047);
          rustle(1154,.055,.221,.287,.07,.054);
        }
      },
      scan(){if(playing&&enabled)hit(1541,1536,.017,.096)},
      paid(){if(playing&&enabled){hit(738,733,.02,.106);hit(1097,1101,.017,.226,.101)}},
      marker(x,rub=false,tap=false){
        if(!playing||!enabled||ctx.currentTime-lastStroke<.059)return;
        lastStroke=ctx.currentTime;
        const pan=(x-.5)*.96;
        if(tap)hit(rub?182:496,118,.023,.08,0,pan);
        if(rub)rustle(1130,.065,.159,0,pan,.022);
        else {
          rustle(2305,.05,.098,0,pan,.013);
          if(!tap)hit(1188+x*227,994+x*312,.0038,.079,0,pan);
        }
      },
      pencil(right){
        if(!playing||!enabled)return;
        rustle(3827,.068,.067,0,.13);
        rustle(2735,.061,right?.126:.078,.086,.12);
        hit(1146,889,.012,.044,.231,.12);
      },
      page(){if(playing&&enabled){rustle(3640,.143,.175);rustle(1310,.082,.23,.079,.18)}},
      curtain(){if(playing&&enabled)rustle(1132,.086,1.341,0,.24,.35)},
      // Short, scene-local voices. The order state advances these phases.
      fork(){
        if(!playing||!enabled)return;
        hit(2527,2320,.011,.092,0,.13);
        hit(3562,3521,.004,.122,.025,.16);
        rustle(1184,.041,.179,.493,.02);
      },
      brew(step){
        if(!playing||!enabled)return;
        if(step===0){
          hit(109,197,.016,.39,0,-.17);
          rustle(954,.081,.56,.032,-.14,.09);
        }else if(step===1){
          for(let i=0;i<5;i++){
            hit(553+31*i,437+29*i,.006,.073,i*.11,-.18);
            rustle(1791,.024,.134,i*.123,-.12);
          }
        }else if(step===2){
          rustle(4537,.069,.49,0,-.157,.164);
          rustle(3145,.037,.434,.206,-.183,.11);
        }else{
          hit(1132,1129,.026,.186,0,-.11);
          hit(1430,1421,.015,.216,.096,-.14);
        }
      },
      drink(){
        if(!playing||!enabled)return;
        for(const t of [.68,.94]){
          rustle(793,.04,.184,t,.05);
          hit(381,173,.016,.117,t+.048,.05);
          hit(531,318,.008,.105,t+.096,.1);
        }
        rustle(2939,.04,.124,1.409,.21);
      },
      water(){if(playing&&enabled)for(let j=0;j<7;j++){
        rustle(2040+j*150,.061,.367,j*.179,0,.079);
        hit(751+j*59,1344+j*34,.008,.115,j*.183);
      }}
    };
  };
})();
