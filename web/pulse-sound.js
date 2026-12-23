// Render two short transients once. No sample downloads or background loops.
window.createPulseSound = function () {
  let ctx, bus, pop, stone, idle, enabled = false, volume = 1;
  const active = new Set();

  function render(impact) {
    const rate = ctx.sampleRate, buffer = ctx.createBuffer(2,Math.ceil(rate*.42),rate);
    const dry = new Float32Array(buffer.length);
    const {exp,sin,tanh,PI} = Math;
    const fast = 1-exp(-36000/rate), slow = 1-exp(-3200/rate);
    let grit = 0, body = 0;
    for (let i=0; i<dry.length; i++) {
      const t = i/rate, phase = 2*PI*t;
      grit += fast*(Math.random()*2-1-grit);
      body += slow*(grit-body);
      // Short rough edges over a low, falling thud. The wall adds a brittle
      // double tap and small, uneven fragments of high-frequency noise.
      const x = impact
        ? (1.3*grit+.47*sin(738*phase)+.3*sin(1229*phase))*exp(-163*t)
          + grit*(exp(-275*Math.abs(t-.019))+.47*exp(-220*Math.abs(t-.053)))
          + 1.8*body*exp(-34*t)
        : (1.7*grit+2.2*body)*exp(-67*t)+2.3*body*exp(-22*t)
          + .82*sin(62*phase+9*(1-exp(-75*t)))*exp(-24*t);
      dry[i] = (impact ? .15 : .26)*tanh(x)*Math.min(1,t*1600);
    }
    // Slightly different early reflections at each ear, with softer highs.
    for (let c=0; c<2; c++) {
      const out = buffer.getChannelData(c);
      const a = Math.round(rate*(.067+.009*c)), b = Math.round(rate*(.139-.014*c));
      let room = 0;
      for (let i=0; i<dry.length; i++) {
        const echo = (i>=a ? .24*dry[i-a] : 0) + (i>=b ? .12*dry[i-b] : 0);
        room += .24*(echo-room);
        out[i] = dry[i]+room;
      }
    }
    return buffer;
  }

  function clear() {
    for (const source of active) source.disconnect();
    active.clear();
  }

  function stop() {
    enabled = false;
    if (!ctx || idle) return;
    bus.gain.setTargetAtTime(0,ctx.currentTime,.003);
    for (const source of active) source.stop(ctx.currentTime+.015);
    idle = setTimeout(() => {
      idle = null;
      clear();
      ctx.suspend().catch(()=>{});
    },25);
  }

  function enable(on) {
    if (!on) return stop();
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        ctx = new Audio({latencyHint:'interactive'});
        bus = ctx.createGain();
        const limit = ctx.createWaveShaper();
        limit.curve = Float32Array.from({length:1025},(_,i)=>.44*Math.tanh((i-512)/225));
        bus.connect(limit).connect(ctx.destination);
        pop = render(false);
        stone = render(true);
      }
      if (idle) {
        clearTimeout(idle);
        idle = null;
        clear();
      }
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.value = volume;
      ctx.resume().catch(()=>{});
      enabled = true;
    } catch { enabled = false; }
  }

  function play(buffer, delay, direction) {
    if (!enabled || active.size>=12) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = .95+Math.random()*.1;
    if(direction){
      const gain=ctx.createGain();
      gain.gain.value=direction.gain;
      source.playbackRate.value*=direction.speed;
      source.connect(gain);
      if(ctx.createStereoPanner){
        const panner=ctx.createStereoPanner();
        panner.pan.value=direction.pan;
        gain.connect(panner).connect(bus);
      }else gain.connect(bus);
    }else source.connect(bus);
    active.add(source);
    source.onended = () => { source.disconnect(); active.delete(source); };
    source.start(ctx.currentTime+delay);
  }

  const fx={};
  function effect(item){
    if(!enabled)return;
    if(!fx[item]){
      const rate=ctx.sampleRate,b=fx[item]=ctx.createBuffer(1,rate,rate);
      const a=b.getChannelData(0);
      let v=0;
      for(let i=0;i<a.length;i++){
        const t=i/rate;
        v+=.078*(Math.random()*2-1-v);
        a[i]=item===2?(.8*v+.15*Math.sin(320*t+9*(1-Math.exp(-60*t))))*Math.exp(-5*t):
          .088*(Math.random()-.5+v)*Math.sin(t*Math.PI)*Math.exp(-1.5*t)
      }
    }
    play(fx[item],0)
  }
  // A short rising two-note cue precedes the lower, quieter outgoing pulse.
  function incoming(fired,pan,distance) {
    if(!enabled)enable(true);
    if(!enabled)return;
    if(!fired&&!fx.aim){
      const rate=ctx.sampleRate;
      fx.aim=ctx.createBuffer(1,Math.ceil(rate*.28),rate);
      const a=fx.aim.getChannelData(0);
      for(let i=0;i<a.length;i++){
        const t=i/rate,u=t%.14;
        a[i]=.095*Math.sin(2*Math.PI*u*(t<.14?640:890))*Math.sin(Math.PI*u/.14)**3;
      }
    }
    play(fired?pop:fx.aim,0,{gain:Math.min(.86,13/(distance+7)),speed:fired?.79:1,pan:pan*.8});
  }
  function setVolume(value) {
    volume = value;
    if (enabled && bus) bus.gain.value = value;
  }
  return {enable,stop,effect,setVolume,incoming,shot(){play(pop,0)},hit(){play(stone,.038)}};
};
