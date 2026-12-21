'use strict';
// Paint small, transient marks in the original mesh coordinate frame. The
// one-pixel pick uses the visible triangles, not the coarser walk polygons.
window.createImpacts=function(g,{base,vertex,program,target,cross,unit}){
 const picker=program(vertex,base+`
 in vec3 pt,normal;
 flat in int kind;
 uniform int visitorId;
 out vec4 color;
 void main(){
  float d=length(pt-eye);
  if(visitorId>0&&d<63.9){
   color=vec4(1.,1.,float(visitorId)/255.,1.);return;
  }
  vec3 n=normalize(cross(dFdx(pt),dFdy(pt)));
  if(dot(n,frontV)>0.)n=-n;
  if(d>63.9 || kind==2 || kind==3 || dot(n,frontV)>-.08){
   color=vec4(0);return;
  }
  // RG holds distance, BA the octahedral encoding of the surface normal.
  n/=abs(n.x)+abs(n.y)+abs(n.z);
  vec2 oct=n.z>=0.?n.xy:(1.-abs(n.yx))*mix(vec2(-1.),vec2(1.),step(vec2(0.),n.xy));
  float k=floor(d*1024.+.5);
  color=vec4(floor(k/256.)/255.,mod(k,256.)/255.,oct*.5+.5);
 }`);
 const stain=program(base+`
 layout(location=0) in vec3 center;
 layout(location=1) in vec3 across;
 layout(location=2) in vec3 rise;
 layout(location=3) in vec2 info;
 out vec2 uv;
 flat out vec2 meta;
 void main(){
  uv=vec2((gl_VertexID&1)==0?-1.:1.,gl_VertexID<2?-1.:1.);
  meta=info;
  vec3 p=center+uv.x*across+uv.y*rise-eye;
  float z=dot(p,frontV);
  gl_Position=vec4(dot(p,rightV)/proj.x,dot(p,upV)/proj.y,z-2.*nearClip,z);
 }`,base+`
 in vec2 uv;
 flat in vec2 meta;
 out vec4 color;
 float hash(vec2 v){
  vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float grit(vec2 v){
  vec2 t=fract(v),q=floor(v);t=t*t*(3.-2.*t);
  return mix(mix(hash(q),hash(q+vec2(1,0)),t.x),mix(hash(q+vec2(0,1)),hash(q+1.),t.x),t.y);
 }
 void main(){
  vec2 p=uv*2.36;
  float age=tick-meta.x,seed=meta.y;
  float q=grit(p*6.+seed),speck=grit(p*44.+seed);
  float d=length(p),r=d*(.65+.32*grit(p*2.7+seed)+.24*q+.14*speck);
  float aa=clamp(fwidth(d)*.52,.012,.24);
  // A broken pale lip and a recessed centre, with sparse hairline fissures.
  float edge=1.-smoothstep(.65-aa,.65+aa,r);
  float core=1.-smoothstep(.27-aa,.27+aa,r);
  float lip=smoothstep(.3,.62,r);
  float ridge=(.32+.53*lip+.21*(speck-.5)+.35*(q-.5)-.2*p.y);
  vec3 rock=vec3(.91,.88,.81)*ridge;
  vec3 ink=mix(rock,vec3(.039,.031,.027)+speck*.025,core);
  float a=atan(p.y,p.x)+seed;
  float fracture=abs(sin(3.*a+.52*grit(p*7.+seed)+.7*sin(7.*a)))*d;
  float crack=(1.-smoothstep(.008,.021+aa,fracture))*(1.-smoothstep(.61,1.08+.25*q,d));
  float dust=.39*(1.-smoothstep(.21,1.02,r));
  ink=mix(ink,vec3(.065,.057,.046),max(crack*.78,1.-edge));
  float opacity=max(edge,max(crack*.77,dust));
  if(age<.3){
   float t=age/.3;
   vec2 air=p-vec2(.15*t,.55*t);
   float cloud=(1.-smoothstep(.0,.52+t*1.5,length(air)))*(.45+grit(air*4.+seed+t))*(1.-t);
   ink=mix(ink,vec3(.85,.8,.7),clamp(cloud,0.,1.));
   opacity=max(opacity,cloud);
  }
  color=vec4(ink*(1.-night*.62),opacity);
 }`);
 g.activeTexture(g.TEXTURE0);
 const sample=target(1,false),pixel=new Uint8Array(4),limit=64;
 const vao=g.createVertexArray(),vbo=g.createBuffer(),data=new Float32Array(11*limit);
 g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,vbo);
 g.bufferData(g.ARRAY_BUFFER,data.byteLength,g.DYNAMIC_DRAW);
 for(let i=0;i<4;i++){
  g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i===3?2:3,g.FLOAT,false,44,i*12);g.vertexAttribDivisor(i,1)
 }
 g.bindVertexArray(null);
 let count=0,slot=0;
 function pick(uniforms,draw,eye,front,time,tag){
  g.bindFramebuffer(g.FRAMEBUFFER,sample.fbo);g.viewport(0,0,1,1);
  g.disable(g.DITHER);g.clearColor(0,0,0,0);g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT);
  uniforms(picker,false);g.uniform2f(picker.u.proj,.001,.001);
  draw(picker);
  g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,pixel);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight);g.enable(g.DITHER);
  if(pixel[0]===255&&pixel[1]===255){tag?.(pixel[2]-1);return true}
  const distance=(pixel[0]*256+pixel[1])/1024;
  if(!distance)return false;
  let x=pixel[2]/127.5-1,y=pixel[3]/127.5-1,z=1-Math.abs(x)-Math.abs(y);
  if(z<0)[x,y]=[(1-Math.abs(y))*Math.sign(x),(1-Math.abs(x))*Math.sign(y)];
  const n=unit([x,y,z]),right=unit(cross(Math.abs(n[2])>.975?[0,1,0]:[0,0,1],n)),up=cross(n,right);
  const pos=eye.map((v,i)=>v+front[i]*distance+n[i]*.0022);
  const size=.134+Math.random()*.029;
  data.set([...pos,...right.map(v=>v*size),...up.map(v=>v*size),time,Math.random()*91],slot*11);
  slot=(slot+1)%limit;count=Math.min(limit,count+1);
  g.bindBuffer(g.ARRAY_BUFFER,vbo);g.bufferSubData(g.ARRAY_BUFFER,0,data);
  return true
 }
 function draw(uniforms){
  if(!count)return;
  uniforms(stain,false);
  g.bindVertexArray(vao);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  g.depthMask(false);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-.5,-1);
  g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,count);
  g.disable(g.POLYGON_OFFSET_FILL);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null)
 }
 return {pick,draw,clear(){count=slot=0},get count(){return count}}
};
