'use strict';
// Time-based arcade effects in campus coordinates. The host owns the timeline.
window.createArena=function(state,collision){
 const effects=[],ready=[0,0,0,0],delays=[0,0,4500,9000];
 let serial=0;
 const now=()=>state.world?state.world.elapsed*1000:performance.now();
 function clear(a,b){
  const scene=state.world&&state.interiors?.scene;
  if(scene)return scene.passage(a,b,collision);
  const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/.23);
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
   if(collision.floor(x,y)<0)return false
  }
  return true
 }
 function emit(p,item,tilt,owner){
  if(!p.play||p.mode!=='walk'||!p.hp||![2,3].includes(item)||!Number.isFinite(tilt))return;
  const length=Math.min(15,Math.max(2,8+tilt*10)),start=now();
  const e={id:++serial,item,owner,start,t:0,x:p.x,y:p.y,z:p.z+.4,ax:p.x,ay:p.y,az:p.z+1.38};
  const scene=state.world&&state.interiors?.scene;
  for(let d=.22;d<=length;d+=.22){
   const x=p.x+Math.sin(p.yaw)*d,y=p.y+Math.cos(p.yaw)*d;
   let z;
   if(scene){
    const q=scene.site.local(x,y,e.z-.24);
    if(!scene.walkable(q.x,q.y,q.z,.12))break;
    z=scene.ground(q.x,q.y,q.z)?.z;
   }
   z??=collision.floor(x,y);
   if(z<0||z>p.z+1.55||(scene&&e.z-z>1.9))break;
   e.x=x;e.y=y;e.z=z+.24
  }
  e.actor=p;effects.push(e)
 }
 function use(item,tilt){
  if(!state.pulse||!state.hp||now()<ready[item])return false;
  ready[item]=now()+delays[item];
  state.room.use(item,tilt);
  return true
 }
 function age(e){return (now()-e.start)/1000}
 function frame(){
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i],t=age(e);
   e.t=t;
   const crash=e.item===4,ignition=crash?0:.72;
   if(t>=ignition&&!e.played){
    e.played=true;
    if(state.world&&e.item===2)state.world.blast(e,clear);
    if(state.pulse&&t<ignition+.43&&Math.hypot(state.player.x-e.x,state.player.y-e.y)<36)
     arena.audio?.(crash?2:e.item)
   }
   if(t>(e.item===3?8.2:1.9))effects.splice(i,1)
  }
 }
 function resolve(players,impact){
  for(const e of effects){
   if(e.item!==2||e.done||age(e)<.72)continue;
   e.done=true;
   const owner=players.get(e.owner);
   if(!owner?.play||owner!==e.actor)continue;
   for(const b of players.values()){
    if(!b.play||!b.hp||b.safe||b===owner)continue;
    const d=Math.hypot(b.x-e.x,b.y-e.y,b.z-e.z);
    if(d<4.3&&clear(e,b))impact(owner,b,d<2.4?50:25)
   }
  }
 }
 function snapshot(){
  return effects.map(({id,item,x,y,z,ax,ay,az,start})=>({id,item,x,y,z,ax,ay,az,t:(now()-start)/1000}))
 }
 function receive(list){
  if(!Array.isArray(list)||list.length>20)return;
  const old=new Map(effects.map(e=>[e.id,e]));
  effects.length=0;
  for(const p of list){
   if(!p||![2,3,4].includes(p.item)||![p.id,p.x,p.y,p.z,p.ax,p.ay,p.az,p.t].every(Number.isFinite))continue;
   const {id,item,x,y,z,ax,ay,az,t}=p;
   if(t<0||t>9)continue;
   effects.push(old.get(id)||{id,item,x,y,z,ax,ay,az,t,start:now()-t*1000})
  }
 }
 function obscures(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z+1.45-a.z;
  return effects.some(e=>{
   if(e.item!==3||e.t<.8||e.t>7.9)return false;
   const x=e.x-a.x,y=e.y-a.y,z=e.z+1.12-a.z;
   const t=Math.max(0,Math.min(1,(x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz||1)));
   return Math.hypot(x-t*dx,y-t*dy,z-t*dz)<Math.min(3.75,(e.t-.72)*4.1)
  })
 }
 const arena=state.arena={effects,frame,resolve,use,snapshot,receive,obscures,delays,
  burstCar({x,y,z}){
   effects.push({id:++serial,item:4,x,y,z:z+.35,ax:x,ay:y,az:z,start:now(),t:0})
  },
  reset(cooldowns=false){effects.length=0;if(cooldowns)ready.fill(0)},
  remaining:item=>Math.max(0,ready[item]-now()),
  launch(p,item,tilt){emit(p,item,tilt,p.id)}
 };
 return arena
};

// A depth-tested world-space particle pass. Each puff expands independently.
window.createArenaFX=function(g,base,program){
 const shader=program(base+`
  uniform vec3 center;
  uniform float radius;
  out vec2 uv;
  out float height;
  void main(){
   uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
   height=center.z+upV.z*uv.y*radius;
   vec3 d=center-eye;
   float z=dot(d,frontV);
   vec2 xy=vec2(dot(d,rightV),dot(d,upV))/proj;
   gl_Position=vec4(xy+uv*radius/proj,z-2.*nearClip,z);
  }`,base+`
  in vec2 uv;
  in float height;
  uniform float seed,fade;
  uniform int style;
  out vec4 color;
  float hash(vec2 v){vec3 h=fract(v.xyx*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
  float noise(vec2 p){
   vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main(){
   float r=length(uv);
   if(r>1.)discard;
   if(style<2){
    vec2 q=mat2(cos(seed),sin(seed),-sin(seed),cos(seed))*uv;
    if(style==1&&abs(q.x)>.6)discard;
    vec3 c=style==0?vec3(.31,.35,.20):vec3(.72,.71,.66);
    if(abs(q.y-.29)<.095)c=style==0?vec3(.79,.68,.32):vec3(.74,.4,.24);
    if(q.y>.57)c=vec3(.125);
    color=vec4(c*(1.-.28*r+.31*uv.y),fade);
   }else if(style==2){
    color=vec4(mix(vec3(1.,.96,.63),vec3(1.,.28,.032),smoothstep(.16,.92,r)),(1.-smoothstep(.12,1.,r))*fade);
   }else{
    vec2 p=uv*2.7+vec2(seed,-tick*.27);
    float n=noise(p)*.56+noise(p*2.34)*.29+noise(p*5.02)*.15;
    float a=(1.-smoothstep(.36,.99,r+.49*(n-.5)))*(1.-smoothstep(.84,1.,r));
    if(style!=5)a*=smoothstep(-.12,.31,height);
    vec3 c=mix(vec3(.28,.32,.36),vec3(.84,.85,.84),clamp(.78*n+.20*uv.y+.12,0.,1.));
    if(style==4)c*=vec3(.84,.71,.58);
    color=vec4(c*(1.-night*.65),a*fade);
   }
  }`);
 const u=shader.u;
 return function drawFX(uniforms,list,eye,front,rounds,aiming){
  uniforms(shader,false);g.bindVertexArray(null);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
  function puff(x,y,z,r,style,fade,seed=0){
   if(fade<=0||r<=0)return;
   g.uniform3f(u.center,x,y,z);g.uniform1f(u.radius,r);g.uniform1f(u.fade,fade);
   g.uniform1i(u.style,style);g.uniform1f(u.seed,seed);
   g.drawArrays(g.TRIANGLE_STRIP,0,4)
  }
  // These short-lived lights share the scene depth buffer with the campus.
  // They never enter the room's replicated list of grenades and smoke.
  if(aiming?.raise===1){
   const a=aiming,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
   const charge=1-Math.max(0,a.timer)/window.WorldConfig.enemies.elite.windup;
   puff(a.x+.914*s+.085*c,a.y+.914*c-.085*s,a.z+1.421,.048+.091*charge,2,.58+.38*charge)
  }
  if(rounds)for(const r of rounds){
   puff(r.ax,r.ay,r.az,.33,2,1-r.age*7);
   const tail=Math.min(1.7,Math.hypot(r.x-r.ax,r.y-r.ay));
   for(let i=0;i<12;i++){
    const t=i/12,d=t*tail;
    puff(r.x-r.dx*d,r.y-r.dy*d,r.z-r.dz*d,.096-.046*t,2,1-t)
   }
  }
  let inside=0;
  for(const e of list){
   const {x,y,z,item}=e,t=e.t-(item===4?0:.72);
   if(t<0){
    if(e.t<.078)continue;
    const f=(e.t-.078)/.642;
    puff(e.ax+(x-e.ax)*f,e.ay+(y-e.ay)*f,e.az+(z-e.az)*f+6*f*(1-f),.116,item-2,Math.min(1,f*12),12*f);
    continue
   }
   if(item===2||item===4){
    const scale=item===4?1.4:1;
    for(let i=0;i<11;i++){
     const a=i*2.4,r=scale*(.9+i*.16)*Math.min(1,t*2.7);
     puff(x+r*Math.sin(a),y+r*Math.cos(a),z+.18+t*(.49+i*.09),.35+t*.96,4,.69*(1-t/.99),i)
    }
    puff(x,y,z+.54,scale*(1.18+3*t),2,1-t/.46);
    for(let i=0;i<32;i++){
     const a=i*2.4,r=t*(2+i%9);
     puff(x+r*Math.sin(a),y+r*Math.cos(a),z+t*(i%7)-t*t*5,.026+.016*(i%3),2,1-t/.66)
    }
   }else{
    const size=Math.min(1,t*1.23),fade=Math.min(1,(7.48-t)*.76);
    const d=Math.hypot(eye[0]-x,eye[1]-y,eye[2]-z-1.12);
    if(d<5*size)inside=Math.max(inside,Math.min(1,(5*size-d)*.64)*fade);
    for(let i=0;i<15;i++){
     const a=i*2.4+.075*t,r=size*(.45+i%5*.52);
     puff(x+Math.sin(a)*r,y+Math.cos(a)*r,z+size*(.43+i%4*.58)+.08*t,size*(1.83+.3*Math.sin(i+t)),3,fade*.87,i*8.9)
    }
   }
  }
  if(inside>0)puff(eye[0]+front[0]*.24,eye[1]+front[1]*.24,eye[2]+front[2]*.24,1.85,5,inside*.99);
  g.depthMask(true);g.disable(g.BLEND)
 }
};
