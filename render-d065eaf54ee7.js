// SJTU · ENU in metres. Standalone WebGL 2, no remote dependencies.
(()=>{
'use strict';
const base=`#version 300 es
precision highp float;
uniform float nearClip;
uniform vec3 eye, rightV, upV, frontV, sun, duskTint;
uniform vec2 proj;
uniform mat4 lightMatrix;
uniform float tick, night, amber, rain, quality;
uniform float competition;
// A short line of downlights on the existing campus mesh. The centre and
// tangent are supplied only while the corresponding frontage is streamed.
uniform vec4 signCenter, signRail;
vec3 signLight(vec3 point){
 if(signCenter.w<=0.)return vec3(0.);
 vec3 d=point-signCenter.xyz;
 float u=dot(d.xy,signRail.xy), v=dot(d.xy,vec2(-signRail.y,signRail.x));
 float end=max(0.,abs(u)-signCenter.w);
 float a=max(0.,1.-(end*end+v*v*1.9+d.z*d.z)*signRail.z);
 float beam=.78+.22*sin(u*3.96)*smoothstep(-1.3,.83,d.z);
 return vec3(1.,.86,.69)*signRail.w*a*a*beam;
}
vec3 grade(vec3 c){
 if(competition==0.)return c;
 float y=dot(c,vec3(.24,.68,.08));
 float daylight=1.-night;
 vec3 colorBias=mix(vec3(-.008,.008,.021),vec3(.054,.027,-.012),smoothstep(.19,.8,y));
 vec3 crisp=(mix(vec3(y),c,.89)-.36)*1.14+.382+colorBias;
 return clamp(mix(c,crisp,.31+.69*daylight),0.,1.);
}
`;
const atmosphere=`
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 horizon(){
 return mix(mix(mix(vec3(.79,.87,.93),vec3(1.,.76,.53),amber),vec3(.63,.68,.71),rain),vec3(.09,.135,.21),night);
}
vec3 sky(vec3 d){
 float s=max(dot(d,sun),0.);
 vec3 zenith=mix(mix(mix(vec3(.18,.48,.79),vec3(.27,.39,.63),amber),vec3(.39,.45,.49),rain),vec3(.015,.032,.085),night);
 vec3 c=mix(horizon(),zenith,pow(clamp(d.z,0.,1.),.48));
 c+=mix(vec3(1.,.91,.73),vec3(1.,.55,.24),amber)*(.21*pow(s,6.)+.48*pow(s,85.)+1.8*smoothstep(.9998,.99998,s))*(1.-rain)*(1.-night*.92);
 return c;
}
vec3 film(vec3 c){
 c=max(c,vec3(0));
 vec3 h=max(c-.78,0.);
 return min(c,.78)+.22*(1.-exp(-4.545*h));
}
`;
const skyV=base+`
out vec3 dir;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 dir=frontV+p.x*proj.x*rightV+p.y*proj.y*upV;
 gl_Position=vec4(p,1,1);
}`;
const skyF=base+atmosphere+`
in vec3 dir; out vec4 color;
void main(){
 vec3 d=normalize(dir);vec3 c=sky(d);
 if(d.z>.005){
 vec2 p=d.xy/(d.z+.06)*vec2(2.,4.)+vec2(0.,tick*.007);
 float n=noise(p)*.54+noise(p*2.35)*.27+(quality>0.?noise(p*5.3)*.13+noise(p*12.)*.06:.094);
 float a=smoothstep(.48,.73,n)*smoothstep(.015,.19,d.z);
 c=mix(c,mix(vec3(1.,.98,.96),vec3(.73,.75,.77),rain),a*.49*(1.-night));
 }
 color=vec4(grade(film(c)),1);
}`;
const vertex=base+`
layout(location=0) in vec3 pos;
layout(location=3) in vec4 pose;
layout(location=4) in vec2 axis;
vec3 rotation(vec3 v){return vec3(mat2(axis,vec2(-axis.y,axis.x))*v.xy,v.z);}
vec3 place(vec3 v){return pose.xyz+rotation(v)*pose.w;}
layout(location=1) in vec3 norm;
layout(location=2) in vec4 albedo;
layout(location=5) in vec3 stepLeft;
layout(location=6) in vec3 stepRight;
uniform float gait;
uniform vec3 ribFold;
uniform mat3 rainAxes;
uniform vec3 penShift;
uniform vec4 profile,expression;
uniform vec4 glance;
// Only the separately drawn driver uses these controls. Parked instances of
// the very same sedan keep their original hubs, orientations and lights.
uniform vec4 drive; // wheel phase, steer, brake, direction (+1/-1, 0 off)
out vec3 pt, normal, tint, objectPos;
flat out int kind;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
 vec3 p=pos,n=norm;
 if(ribFold.z>.5){
  p=rainAxes*mix(pos,stepRight,ribFold.xxy);
  n=rainAxes*normalize(mix(norm,stepLeft,.5*(ribFold.x+ribFold.y)));
 }else if(gait!=0.)p=mix(pos,gait<0.?stepLeft:stepRight,abs(gait));
 objectPos=pos;
 tint=albedo.rgb;
 kind=int(albedo.a*255.+.5);
 // Flex the right forearm from the elbow. Hand, pen and cuff follow
 // the same offset while the torso and the other hand remain still.
 if(penShift!=vec3(0.)&&pos.x>0.&&pos.z>.71&&kind<36)
  p+=smoothstep(.282,.434,pos.y)*penShift;
 // Tangential coordinates along a hair lock, with tone in the spare byte.
 if(kind==40){objectPos=tint;tint=mix(vec3(.099,.082,.084),vec3(.264,.177,.125),tint.z);}
 if(kind==36)objectPos=vec3(0.);
 if(kind==37){objectPos=vec3(2.*tint.xy-1.,sign(pos.x));tint=vec3(.98,.949,.907);}
 // Local yaw, pitch and the neck pivot in metres. A negative Y
 // pivot selects the separately instanced cap, headphones or glasses.
 if(kind==45)objectPos.y-=max(0.,(glance.z-.05)*.58+.025);
 if(glance.w>0.&&(glance.z<0.||(kind>=36&&kind<=44))){
  float eyeZ=glance.w+.054;
  if(glance.z>0.&&(kind==36||kind==37||(kind>=42&&kind<=44))){
   vec3 d=p-vec3(0.,glance.z,eyeZ);
   float cheek=1.-smoothstep(.048,.084,abs(d.x));
   float low=1.-smoothstep(-.094,-.028,d.z);
   p.x*=1.+profile.x*(.43+.57*cheek)+low*profile.z;
   p.z+=d.z*(.74*profile.z*low);
   p.y+=profile.w*(1.-smoothstep(.009,.026,abs(d.x)))*
        (1.-smoothstep(.008,.04,abs(d.z+.036)))*smoothstep(.065,.10,d.y);
   float smile=expression.x;
   if(kind==37){
    p.z+=profile.y*(d.z+.002)+.0008*smile;
   }else{
    objectPos=d;
    float frontMask=smoothstep(.048,.082,d.y);
    vec2 mv=vec2(abs(d.x),d.z);
    float corner=smoothstep(0.,.026,mv.x)*(1.-smoothstep(.027,.057,mv.x))*
      (1.-smoothstep(.006,.032,abs(mv.y+.066)));
    float brow=1.-smoothstep(.006,.023,length((mv-vec2(.027,.022))*vec2(.44,1.41)));
    float cheekLift=1.-smoothstep(.007,.048,length(mv-vec2(.042,-.026)));
    float jaw=(1.-smoothstep(-.116,-.079,d.z))*(1.-smoothstep(.038,.076,mv.x));
    p.x+=frontMask*d.x*corner*(.097*smile-.187*expression.z);
    p.z+=frontMask*(.00355*smile*corner+.0027*smile*cheekLift+.0032*expression.w*brow-.004*expression.y*jaw);
    if(kind>=42){
     float breadth=max(0.,1.-pow(mv.x/.0232,2.));
     float part=kind==42?.0028:kind==43?-.00675:-.0018;
     p.z+=part*expression.y*breadth;
     p.y+=.0032*expression.z*breadth;
    }
   }
  }
  vec3 pivot=vec3(0.,abs(glance.z),glance.w);
  p-=pivot;
  mat2 tilt=turn(glance.y),swivel=turn(glance.x);
  p.yz=tilt*p.yz;n.yz=tilt*n.yz;
  p.xy=swivel*p.xy;n.xy=swivel*n.xy;
  p+=pivot;
 }
 if(drive.w!=0.){
  // cars12.py sedan, in metres. The tyre is separated from the arch by
  // 38 mm. The hub cylinder contains the entire wheel and no bodywork.
  vec3 hub=vec3(p.x>0.?1.363:-1.364,sign(p.y)*.78344,.320);
  vec3 q=p-hub;
  if(abs(q.y)<.104&&dot(q.xz,q.xz)<.1025){
   mat2 spin=turn(drive.x);
   q.xz=spin*q.xz;n.xz=spin*n.xz;
   if(hub.x>0.){
    float t=tan(drive.y);
    mat2 steer=turn(atan(2.727*t,2.727+hub.y*t));
    q.xy=steer*q.xy;n.xy=steer*n.xy;
   }
   p=q+hub;
  }
  // Identify only the original lens faces by their paint codes.
  ivec3 rgb=ivec3(albedo.rgb*255.+.5);
  if(pos.x< -2.09 && pos.z>.65){
   if(rgb==ivec3(141,27,34)||rgb==ivec3(194,58,56)){
    float lit=max(drive.z,max(night,rain)*.42);
    if(lit>0.){kind=15;tint=vec3(1.42,.103,.047)*lit;}
   }else if(rgb==ivec3(211,211,201)&&drive.w<0.){
    kind=15;tint=vec3(1.15,1.12,1.);
   }
  }else if(pos.x>2.09&&night+rain>0.&&(rgb==ivec3(181,202,208)||rgb==ivec3(230,239,235))){
   kind=15;tint=vec3(1.22,1.19,1.09);
  }
 }
 pt=place(p);normal=rotation(n);
 if(kind==2){
 pt.xy+=vec2(.075,.035)*sin(pos.z*1.49+pos.y*.9+pos.x*.37+tick*1.82)*(1.+rain);
 }
 vec3 dp=pt-eye;
 float z=dot(dp,frontV);
 gl_Position=vec4(dot(dp,rightV)/proj.x,dot(dp,upV)/proj.y,z-2.*nearClip,z);
}`;
const shadowV=base+`
layout(location=0) in vec3 pos;
layout(location=3) in vec4 pose;
layout(location=4) in vec2 axis;
layout(location=9) in vec4 tilt;
vec3 rotation(vec3 v){
 if(tilt.xy!=vec2(0.)){
  v.yz=mat2(tilt.zw,vec2(-tilt.w,tilt.z))*v.yz;
  v.xz=mat2(tilt.xy,vec2(-tilt.y,tilt.x))*v.xz;
 }
 return vec3(mat2(axis,vec2(-axis.y,axis.x))*v.xy,v.z);
}
vec3 place(vec3 v){return pose.xyz+rotation(v)*pose.w;}
void main(){gl_Position=lightMatrix*vec4(place(pos),1);}`;
// Campus-space glass proxy. Blue/green channels encode the visible crowns
// and building heights in metres. No painted-in skyline or camera-specific sky.
const skylineGLSL=`
uniform highp sampler2D skyline;
vec3 campusGlass(vec3 p,vec3 d,float detail,float fine){
 vec3 bg=sky(d);
 float daylight=(1.-night*.84)*(1.-rain*.24);
 vec3 ground=mix(vec3(.29,.29,.25),vec3(.47,.51,.49),smoothstep(-.26,.02,d.z));
 bg=mix(ground*daylight,bg,smoothstep(-.11,.035,d.z));
 float leaf=0.,built=0.,height=0.;
 // Horizontal travel in metres. Rays near grazing incidence begin beyond
 // the wall edge to avoid intersecting the building that owns the window.
 for(int i=0;i<10;i++){
  float t=3.45+float(i)*(2.15+.37*float(i));
  vec3 p1=p+t*d;
  vec2 at=(p1.xy+vec2(1344.,864.))/vec2(3072.,2304.);
  vec2 h=textureLod(skyline,at,0.).gb*vec2(70.,24.);
  float e=1.-smoothstep(0.,.58,-p1.z);
  float tree=smoothstep(1.5,4.,p1.z)*smoothstep(-1.,1.,h.y-p1.z+fine*2.);
  leaf=max(leaf,(1.-built)*tree*e);
  float wall=smoothstep(.2,1.4,h.x-p1.z)*e;
  height=mix(height,p1.z,wall*(1.-built));
  built=max(built,wall);
 }
 vec3 facade=vec3(.47,.48,.46)+vec3(.045,.026,.01)*fine;
 facade*=.93+.07*cos(height*1.96);
 vec3 crown=vec3(.155,.222,.173)*(.97+fine*.33);
 bg=mix(bg,facade*daylight,built*.92);
 bg=mix(bg,crown*daylight,leaf*(.78+.12*detail));
 return bg;
}
`;
const glazing=skylineGLSL+`
// Moving contact and light spill are evaluated on the actual road surface.
// They must not go into the static shadow atlas, which is cached across frames.
uniform vec4 carBase;
uniform vec3 carHeading;
// The four pop-up roofs cast separate pools of warm light. Splash-back
// keeps the pavement wet at the edges, dry under the middle of each roof.
uniform vec4 awningFrame, awningLights[4];
vec2 underRoof(vec3 p){
 if(awningFrame.zw==vec2(0.)||p.z>.28||rain+night<.001)return vec2(0.);
 vec2 delta=p.xy-awningFrame.xy;
 if(dot(delta,delta)>289.)return vec2(0.);
 vec2 q=mat2(awningFrame.z,-awningFrame.w,awningFrame.w,awningFrame.z)*delta;
 vec2 cover=vec2(0.);
 for(int i=0;i<4;i++){
  vec4 slot=awningLights[i];
  vec2 d=q-slot.xy;
  vec2 dist=abs(d)-slot.zw;
  float t=1.-smoothstep(-.61,.117,max(dist.x,dist.y));
  float falloff=max(0.,1.-dot(d,d)*.143);
  cover.x=max(cover.x,t);
  cover.y+=falloff*falloff;
 }
 return cover;
}
vec3 roadLight(vec3 c,vec3 p){
 if(carBase.w<.5||abs(p.z-carBase.z)>.12)return c;
 vec2 offset=p.xy-carBase.xy;
 if(dot(offset,offset)>400.)return c;
 mat2 worldToCar=mat2(carHeading.x,-carHeading.y,carHeading.y,carHeading.x);
 vec2 q=worldToCar*offset;
 float contact=1.-smoothstep(-.25,.48,max(abs(q.x)-2.23,abs(q.y)-.91));
 vec2 shadowPos=q+.72*(worldToCar*sun.xy)/max(sun.z,.26);
 float shadowAmount=1.-smoothstep(-.19,.39,max(abs(shadowPos.x)-2.01,abs(shadowPos.y)-.9));
 c*=1.-max(.58*contact,.29*shadowAmount*(1.-max(night,rain)));
 if(night+rain>0.&&q.x>2.33){
  float d=q.x-2.33;
  float beam=1.-smoothstep(.16+.039*d,.73+.23*d,abs(abs(q.y)-.61));
  beam*=smoothstep(.1,2.8,d)*(1.-smoothstep(4.,16.,d));
  c+=vec3(.38,.358,.285)*beam*max(night,.24*rain);
 }
 if(q.x< -2.33&&carHeading.z>0.){
  float red=1.-smoothstep(.1,1.49,length(vec2(q.x+2.33,1.75*(abs(q.y)-.61))));
  c+=vec3(.194,.014,.006)*red*(.17+.83*max(night,rain));
 }
 return c;
}
vec3 glassView(vec3 p,vec3 d,vec3 light,float detail,float fine){
 vec3 bg=campusGlass(p,d,detail,fine);
 float face=mix(.27,.53,smoothstep(-.14,.44,d.z));
 return mix(light,bg,face+clamp(.04*fine,-.04,.04));
}
// Simulated interior bounce, registered to the facade instead of the
// camera. Keep lobby glazing dark enough for the raised signs to read.
vec3 eveningPane(vec3 c,vec3 p,vec3 n,vec3 v){
 float side=1.-smoothstep(.34,.8,abs(n.z));
 vec2 along=vec2(-n.y,n.x);
 if(along.x<0.)along=-along;
 float h=max(0.,p.z-.14);
 vec2 room=vec2(dot(p.xy,along)/3.73,h/3.55);
 vec2 cell=floor(room);
 float occ=hash(cell+vec2(6.7,12.9));
 float ambientRoom=.13+.87*smoothstep(.51,.81,occ);
 float tint=hash(cell+vec2(28.,.52));
 vec3 warm=mix(vec3(.805,.596,.404),vec3(.708,.716,.668),tint);
 vec2 loc=fract(room);
 float bounce=.62+.29*smoothstep(.04,.77,loc.y)+.09*cos(6.283*(loc.x-.5));
 float edge=min(min(loc.x,1.-loc.x),min(loc.y,1.-loc.y));
 bounce*=.39+.61*smoothstep(0.,.17,edge);
 float normalView=smoothstep(.02,.85,abs(dot(n,v)));
 float front=mix(.205,.60,smoothstep(3.85,6.45,h));
 return mix(c,warm,ambientRoom*front*side*bounce*mix(.38,1.,normalView));
}
// Thin metallic lettering, enamel and clearcoat. Keep ordinary building
// window lighting away from vehicle windscreens, including in low mode.
vec3 coated(int material,vec3 p,vec3 n,vec3 view,vec3 paint,vec3 shaded,float visible,float close,float grain){
 vec3 r=reflect(-view,n);
 float edge=1.-clamp(dot(n,view),0.,1.);
 float f=edge*edge*edge*edge;
 float s=clamp(dot(r,sun),0.,1.);
 float sunStrength=visible*(1.-night)*(1.-rain);
 vec3 chrome=sky(r);
 chrome=mix(vec3(.27,.255,.223)*(1.-night*.86),chrome,smoothstep(-.32,.08,r.z));
 if(material==11){
  vec3 reflected=glassView(p+.35*n,r,shaded*.84,close,grain);
  return mix(reflected,chrome,.09+.36*f)+sunStrength*.42*pow(s,185.)*vec3(1.,.95,.84);
 }
 if(material==9){
  vec3 gold=paint*(.58+.64*chrome);
  return mix(shaded,gold*(1.-night*.79),.24+.37*f)
       +mix(paint,vec3(1.,.97,.92),.46)*pow(s,39.)*.54*sunStrength;
 }
 float d=material==12?.081:.031;
 return mix(shaded,chrome,d+.28*f)+sunStrength*vec3(1.,.92,.78)*(material==12?.53:.25)*pow(s,material==12?145.:63.);
}
`;
// East Circle granite setts. Positions are measured on the plaza, not in
// screen space. Each arch contains eight stones with staggered radial joints.
const plazaStone=`
void fanstone(vec2 enu,float dst,vec3 grain,inout vec3 tint,inout vec3 N){
 mat2 axes=mat2(.93764649,.34759037,-.34759037,.93764649);
 vec2 p=(enu-vec2(46.31,-39.364))*axes;
 float footprint=max(length(dFdx(p)),length(dFdy(p)));
 float fade=(1.-smoothstep(.013,.052,footprint))*(1.-smoothstep(9.,32.,dst));
 // Match the mean of the paving including the grout when the joints vanish.
 tint*=vec3(.914,.894,.904)+.054*grain.b;
 if(fade<=0.)return;
 float col=floor(p.x/.84+.5);
 float x=p.x-.84*col;
 float toe=max(0.,abs(x)-.406);
 float radiusX=abs(x)-toe*toe/.028;
 float rise=sqrt(.545*.545-radiusX*radiusX);
 float row=(p.y+.545-rise+.0024*grain.b)/.098;
 float t=fract(row)-.5;
 float end=1.-smoothstep(.32,.42,abs(x));
 float ang=atan(x,rise+t*.098*end);
 float stone=ang/.21996207+.5*mod(floor(row),2.);
 // Small differences in stone width, tapering to the keystones.
 stone+=end*.065*(noise(vec2(col*8.+stone,floor(row)*1.53))-.5);
 vec2 joint=vec2((fract(stone+.5)-.5)*.11988,t*.098*rise/.545);
 // Distance to the nearest inside edge, including softened chipped corners.
 vec2 e=vec2(.05994,.049*rise/.545)-abs(joint);
 float dist=min(e.x,e.y)-.27*max(.013-e.x-e.y,0.)+.0031*grain.g;
 float aa=max(.0017,.48*footprint);
 float edge=1.-smoothstep(.0041-aa,.0041+aa,dist);
 float id=col*8.+floor(stone);
 float tone=hash(vec2(id,floor(row)))-.5;
 float red=hash(vec2(floor(row),id+17.))-.5;
 float face=1.041+.098*tone+.227*grain.r+.091*grain.g;
 vec3 warm=vec3(.035,-.013,-.041)*red;
 tint*=mix(vec3(1.),mix(vec3(face)+warm,vec3(.71+.155*grain.g),edge),fade);
 vec2 across=vec2(x,rise)/.545;
 vec2 bevel=e.x<e.y?sign(joint.x)*vec2(across.y,-across.x):sign(joint.y)*across;
 float rim=1.-smoothstep(.0008,.0041+aa,abs(dist-.005));
 N=normalize(N+fade*vec3(axes*bevel*(rim*.142*(1.-smoothstep(.002,.012,footprint)))+grain.xy*.089,0.));
}
`;
// Cast-in-place underpass walls share the grey material in underpasses.py.
// World-space pores, formwork seams and weathering stay put as the eye moves.
const concrete=`
void panelGrain(vec3 pt, vec3 n, float dist2, sampler2D grain, inout vec3 al){
 if(dist2>625.||abs(n.z)>.2||distance(al,vec3(136.,145.,148.)/255.)>.006)return;
 vec2 p=vec2(dot(pt.xy,vec2(-n.y,n.x)),pt.z);
 vec3 rough=texture(grain,p*.48).rgb-.5;
 vec3 fine=texture(grain,p*1.82).rgb-.5;
 vec3 drip=texture(grain,p*vec2(.144,.017)).rgb-.5;
 float leak=noise(p*vec2(2.7,.37))-.5;
 float s=fract((p.y-.42)/1.35);
 float aa=max(.002,fwidth(p.y)*.37);
 float joint=(1.-smoothstep(.00265-aa,.00265+aa,min(s,1.-s)))*min(1.,.003/aa);
 float base=1.-smoothstep(.1,1.04+leak*.3,p.y);
 float pits=smoothstep(.29,.47,rough.r);
 float variation=.12*rough.r+.08*rough.g+.065*rough.b+.14*fine.r+.056*fine.g-.22*pits;
 variation+=.065*leak+.105*drip.b+.048*drip.g-.16*joint-.12*base;
 al*=1.+(1.-smoothstep(60.,625.,dist2))*variation;
}`;
const apparel=`
// Forecourt and shop lights in world space. Both render paths use the
// same beam envelope for people, the parked cycles and the wet pavement.
uniform vec4 yardHeads[18];
uniform int yardCount;
vec3 yardLight(vec3 p,vec3 N,vec3 V,inout float glint){
 vec3 energy=vec3(0.);
 if(yardCount==0||p.z>5.62)return energy;
 vec3 R=reflect(-V,N);
 for(int i=0;i<18;i++){
  if(i>=yardCount)break;
  vec4 lamp=yardHeads[i];
  vec3 d=lamp.xyz-p;
  float r2=dot(d,d);
  float f=1.-r2/(lamp.w*lamp.w);
  if(f<=0.||d.z<-.09)continue;
  bool shop=lamp.w<0.;
  float cone=smoothstep(-.09,1.16,d.z);
  if(shop)cone*=smoothstep(-.6,.48,-dot(d.xy,vec2(.965385,.260828)));
  vec3 L=d*inversesqrt(max(.001,r2));
  vec2 horizontal=lamp.xy-eye.xy;
  cone*=1.-smoothstep(4096.,7056.,dot(horizontal,horizontal));
  float pool=cone*f*f*(shop?.574:.844);
  float diffuse=.414+.643*max(0.,dot(L,N));
  energy+=pool*diffuse*(shop?vec3(1.,.707,.399):vec3(1.,.858,.662));
  float ray=max(0.,dot(R,L));
  glint+=pool*smoothstep(.876,.999,ray)*(.12+.68*smoothstep(.986,1.,ray));
 }
 return energy*night;
}
in vec3 objectPos;
uniform vec4 studyLight;
uniform vec4 focusEye;
uniform vec3 lidSkin;
vec3 indoorCloth(vec3 albedo,vec3 n){
 float day=(1.-.92*night)*(1.-.22*rain);
 float windowWeight=studyLight.y*(.70+.39*dot(n.xy,studyLight.zw));
 float flux=max(0.,studyLight.x-.01)*(.338+.093*n.z+.32*max(n.z,0.));
 vec3 incident=vec3(.025,.032,.047)+vec3(.158,.18,.215)*day;
 incident+=vec3(1.04,.975,.873)*flux;
 incident+=vec3(.398,.484,.558)*day*windowWeight;
 return albedo*sqrt(incident);
}
vec4 opticalGlass(vec3 N,vec3 V){
 // Clear spectacle lenses. The curved surface spans a small reflection
 // of the window and light strip while leaving the moving eye visible.
 vec3 r=reflect(-V,N);
 float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),4.);
 float lamp=studyLight.x*smoothstep(.67,.85,r.z);
 float window=studyLight.y*(1.-night)*smoothstep(.64,.93,dot(r.xy,studyLight.zw));
 float streak=.54*lamp+.85*window;
 return vec4(mix(vec3(.39,.59,.64),vec3(.79,.91,.99),streak),.049+.19*edge+.224*streak);
}
// On the underside the printed motifs show softly through the wet fabric.
// Distances are in metres in the unfolded (reference) gore. They stay
// attached to the cloth when the shaft tilts and the ribs pivot together.
float windmill(vec2 p,float h,float angle){
 vec2 d=p-vec2(0.,h);
 float mast=max(abs(p.x)-mix(.0045,.0018,clamp(p.y/h,0.,1.)),max(-p.y,d.y));
 float blade=length(d)-.0051;
 float reach=.51*h;
 for(int i=0;i<3;i++){
   float a=angle+float(i)*2.0943951;
   vec2 dir=vec2(cos(a),sin(a));
   float u=dot(dir,d);
   float chord=max(abs(dot(vec2(-dir.y,dir.x),d))-(.0044-.00345*u/reach),max(-u,u-reach));
   blade=min(blade,chord);
 }
 return min(mast,blade);
}
float campusPrint(vec2 p,float panel){
 if(mod(panel,2.)>.5){
   return min(windmill(p,.133,.698),min(windmill(p-vec2(.119,0.),.092,.331),
     windmill(p+vec2(.122,0.),.076,1.113)));
 }
 // Arcaded reading room, a stepped parapet and a shallow roof line.
 vec2 q=vec2(abs(p.x),p.y);
 float lintel=mix(.102,.076,step(.071,q.x));
 float stripe=abs(q.y-lintel)-.0032;
 stripe=min(stripe,abs(q.y-lintel-.013)-.0015);
 float archX=abs(mod(q.x+.0236,.0472)-.0236);
 float arch=abs(length(vec2(archX,max(q.y-(lintel-.032),0.)))-.017)-.0022;
 float building=max(min(arch,stripe),max(q.x-.164,-q.y));
 float pediment=max(abs(q.y+.438*q.x-.148)-.0026,q.x-.075);
 float pane=abs(length(vec2(q.x,q.y-.124))-.008)-.0016;
 return min(building,min(pediment,pane));
}
vec3 canopyCloth(vec3 c,vec3 N,vec3 V,float grain,float day){
 const float stepAngle=.785398163;
 vec2 v=objectPos.xy;
 float radius=length(v);
 float part=atan(v.y,v.x)/stepAngle+7.774;
 float a=(fract(part)-.5)*stepAngle;
 vec2 chart=vec2(sin(a)*radius,.549-cos(a)*radius);
 float width=max(.00033,.68*length(fwidth(v)));
 float line=campusPrint(chart,floor(part));
 float ink=1.-smoothstep(-width,width,line);
 float seam=radius*sin(.39269908-abs(a));
 float hem=abs(chart.y-.015);
 float joins=min(seam,hem);
 float shadow=1.-.19*exp(-seam*49.)-.175*exp(-radius*16.);
 float threads=1.-smoothstep(.00043,.00083+width,abs(joins-.009));
 float dotting=smoothstep(-.5,.4,cos((hem<seam?chart.x:radius)*903.));
 float weave=cos(chart.y*2240.+chart.x*1611.)*(1.-smoothstep(.00043,.00182,width));
 float tension=cos(a*15.98+4.*noise(v*12.));
 float mottling=(noise(v*42.)-.5)*.044+(noise(v*19.)-.5)*.055;
 float sky=.69-.38*night;
 vec3 lit=c*(1.08+.023*weave+.083*grain+.032*tension+mottling)+
   vec3(.121,.024,.012)*sky*(1.+.26*N.z);
 lit=mix(lit,vec3(.993,.845,.715)*sky,ink*.63);
 lit+=vec3(.108,.052,.021)*threads*dotting*day;
 return lit*shadow+vec3(.048,.019,.014)*(1.-abs(dot(V,N)))*day;
}
vec3 outfit(int material,vec3 c,vec3 N,vec3 V,float vis){
 vec2 uv=objectPos.xz+objectPos.y*vec2(.67,.39);
 float rim=1.-clamp(dot(N,V),0.,1.);
 float edge=rim*rim;
 float day=1.-night*.72;
 vec3 refl=reflect(-V,N);
 vec3 light=vec3(.72,.87,1.);
 float spec=max(0.,dot(refl,sun));
 if(material==33){
  float glint=smoothstep(-.14,.28,refl.z);
  return (mix(vec3(.048,.079,.093),vec3(.39,.58,.65),glint)+
   .19*light*edge+pow(spec,22.)*vis)*day;
 }
 float grain=noise(floor(uv*310.))-.5;
 if(material==46)return canopyCloth(c,N,V,grain,day);
 if(material==47){
  // Brushed metal ferrules with a broad sky reflection and a narrow
  // highlight on the camera side of the shaft.
  float strip=pow(max(0.,dot(refl,vec3(-.514,.253,.819))),12.);
  float bounce=.091+.264*smoothstep(-.16,.56,refl.z);
  return c*.68+light*(bounce+.17*strip+.199*edge)*(.42+.58*day);
 }
 if(material==34||material==45){
  // Brushed cotton, faint twill and a knit collar. Filter the pattern
  // before it falls below a pixel as the student moves down an aisle.
  vec2 stretch=uv*vec2(16.,29.);
  float drift=noise(stretch*.67);
  float crease=.69*noise(1.41*stretch+drift*1.24)+.31*noise(uv*vec2(78.,98.));
  float fold=1.-smoothstep(.0,.23,abs(crease-.35));
  float phase=material==45?atan(objectPos.y,objectPos.x)*117.:
    dot(uv,vec2(1930.,1288.))+3.29*drift;
  float thread=cos(phase)*(1.-smoothstep(1.29,4.,fwidth(phase)));
  float weave=material==45?.074:.021;
  float sheen=.068*edge+.014*pow(spec,9.)*vis;
  float ao=material==45?.961:1.;
  return c*ao*(1.015+.058*(crease-.5)-.018*fold+.057*grain+weave*thread)+
    day*light*sheen*(.91+.34*crease);
 }
 if(material==40){
  vec2 st=objectPos.xy;
  // Taper antialiasing by the projected width of a strand. A broad
  // reflection across the locks follows the nearest window and lamps.
  float u=st.x*109.+.57*sin(5.3*st.y+6.2*st.x);
  float spread=fwidth(u);
  float line=(noise(vec2(u,1.42*st.y))-.5)*(1.-smoothstep(.45,2.25,spread));
  float bundle=noise(vec2(u*.154,st.y*2.1))-.5;
  float sweep=.31*dot(studyLight.zw,N.xy)*studyLight.y;
  float band=N.z-.58+.077*bundle+sweep;
  float sheen=exp(-13.*band*band);
  float flux=.65*studyLight.x+day*(.24+studyLight.y*.65);
  float fibre=1.+.38*line+.20*bundle;
  return c*fibre+light*flux*((.076*sheen+.068*edge)*fibre+.072*pow(spec,25.)*vis);
 }
 if(material>=42&&material<=44){
  return c*(1.-.158*smoothstep(.012,.023,abs(objectPos.x)))+day*vis*.042*pow(spec,18.)*vec3(1.,.76,.68);
 }
 if(material==36){
  // Broad skin tones track the face through head turns. Falloff at
  // the sockets, lip and fringe avoids painted-on geometric patches.
  vec2 q=vec2(abs(objectPos.x),objectPos.z);
  vec2 socket=(q-vec2(.031,.001))*vec2(52.,73.);
  vec2 cheek=(q-vec2(.046,-.031))*vec2(40.,54.);
  float frontMask=smoothstep(.028,.078,objectPos.y);
  vec2 nostril=(q-vec2(.009,-.044))*vec2(153.,376.);
  vec2 nose=(q-vec2(.002,-.034))*vec2(112.,106.);
  vec2 bridge=(q-vec2(.012,-.014))*vec2(132.,43.);
  vec2 philtrum=(q-vec2(.001,-.057))*vec2(194.,204.);
  vec2 chin=(q-vec2(0.,-.078))*vec2(62.,187.);
  float occlusion=.213*exp(-dot(socket,socket))+.19*smoothstep(.012,.058,q.y)+
    .14*exp(-dot(nostril,nostril))+.08*exp(-dot(bridge,bridge))+.067*exp(-dot(philtrum,philtrum))+
    .096*exp(-dot(chin,chin))-.119*exp(-dot(nose,nose))+
    .079*(1.-smoothstep(.01,.027,length((q-vec2(0.,-.049))*vec2(.88,2.9))));
  c*=1.-occlusion*frontMask;
  c*=1.+frontMask*vec3(.034,-.071,-.047)*exp(-dot(cheek,cheek));
  float side=dot(N.xy,studyLight.zw);
  c*=1.+.125*day*studyLight.y*side-.088*(1.-smoothstep(-.114,-.064,q.y));
  float temple=1.-smoothstep(-.017,.026,objectPos.y);
  c*=1.-temple*vec3(.034,.12,.14);
  c+=day*studyLight.y*edge*vec3(.089,.104,.117);
  c*=1.+.039*grain;
  c+=day*(.031*edge+.026*pow(spec,17.)*vis)*vec3(1.,.81,.74);
  return c;
 }
 if(material==37){
  // Shade a fixed curved eye. Move the lids across the iris instead of
  // compressing it; catchlights stay on the same side in both eyes.
  vec2 q=objectPos.xy;
  float side=objectPos.z;
  float slit=pow(max(.0001,1.-q.x*q.x),.798);
  vec2 eyeUV=vec2(2.53*q.x*side,.919*slit*q.y);
  vec2 s=eyeUV+vec2(-1.92*focusEye.x+.142*side*focusEye.w,1.86*focusEye.y-.09);
  float r=length(s),aa=clamp(.43*fwidth(r),.023,.31);
  float blink=focusEye.z;
  float shut=-.42+.249*q.x*q.x+.044*q.x;
  float upper=mix(.824-.1*q.x-.63*max(0.,focusEye.y),shut,blink);
  float lower=mix(-.916,shut,blink);
  float fw=clamp(.62*fwidth(q.y),.047,.29);
  float openness=smoothstep(lower-fw,lower+fw,q.y)*(1.-smoothstep(upper-fw,upper+fw,q.y));
  vec3 skin=(lidSkin.r>0.?lidSkin:vec3(.82,.62,.48))*(.793+.147*smoothstep(-.61,.95,q.y));
  vec3 white=vec3(.871,.848,.804)*(1.-.16*q.y*q.y-.18*q.x*q.x);
  vec3 iris=mix(vec3(.188,.121,.085),vec3(.389,.248,.143),.56-.44*s.y);
  iris*=1.-.49*smoothstep(.67,.91,r);
  iris=mix(vec3(.066,.043,.049),iris,smoothstep(.535-aa,.535+aa,r));
  float lightStrength=clamp(.27+day*.37+studyLight.y*.42+.44*studyLight.x,.18,1.);
  iris+=vec3(.91,.917,.884)*lightStrength*(1.-smoothstep(.081,.235,length(s-vec2(-.27,.31))));
  iris+=vec3(.162,.149,.112)*lightStrength*(1.-smoothstep(.07,.192,length(s-vec2(.24,-.46))));
  vec3 eyeColor=mix(iris,white,smoothstep(.981-aa,.981+aa,r));
  eyeColor*=.836+.164*smoothstep(.04,.56,upper-q.y);
  float lash=1.-smoothstep(.067,.158+fw,abs(q.y-upper));
  float water=1.-smoothstep(.054,.114+fw,abs(q.y-lower));
  vec3 wet=mix(skin*.69,vec3(.161,.103,.079),lash);
  return c*mix(mix(skin,eyeColor,openness),wet,max(lash,water*.79));
 }
 if(material>=35){
  if(material==38)return c*(.76+noise(uv*vec2(161.,9.))*.24)+light*day*(.044*edge+.048*pow(spec,16.)*vis);
  if(material==39)return c;
  // Soft bounce at the cheek and a narrow highlight along the lid.
  float rimLight=day*(.049*edge+.044*pow(spec,17.)*vis);
  return c+vec3(1.,.81,.69)*rimLight;
 }
 if(material==31){
  float patches=noise(uv*13.)+.48*noise(uv*36.)+.25*noise(uv*71.);
  float dye=.83+.16*smoothstep(.62,.68,patches)+.16*smoothstep(.99,1.06,patches);
  float crease=noise(uv*vec2(19.,72.)+noise(uv*15.)*3.);
  c*=dye*(.91+crease*.18+grain*.15);
  c+=day*light*(.098*edge+.043*pow(spec,7.)*vis);
 }else{
  c+=day*light*(.078*edge+.16*pow(spec,26.)*vis+.02*grain);
 }
 return c*(.88+.12*smoothstep(.05,.67,objectPos.z))+light*.013*day;
}`;
const fragment=base+atmosphere+glazing+plazaStone+concrete+apparel+`
in vec3 pt, normal, tint;
flat in int kind;
uniform highp sampler2DShadow shadow;
uniform vec2 texel, resolution;
uniform int reflectMode;
uniform vec4 mirrorClip;
uniform sampler2D lake, lighting, grainMap;
out vec4 color;
float visibility(vec3 p,vec3 N){
 vec3 q=(lightMatrix*vec4(p+N*texel.y*.7,1)).xyz*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>.5 || q.z>1. || q.z<0.)return 1.;
 q.z-=(.00007+texel.y*(1.-abs(dot(N,sun)))*.002);
 float a=texture(shadow,q);
 if(quality>0.){
 vec3 t=vec3(.74*texel.x,.74*texel.x,0.);
 a=(a+texture(shadow,q+t)+texture(shadow,q-t)+texture(shadow,q+vec3(t.x,-t.y,0))+texture(shadow,q+vec3(-t.x,t.y,0)))*.2;
 }
 return mix(a,1.,smoothstep(.41,.498,edge));
}
void main(){
 if(reflectMode==1 && (kind==3 || dot(pt,mirrorClip.xyz)<mirrorClip.w))discard;
 vec3 V=normalize(eye-pt);
 vec3 N=normalize(normal);
 if(dot(N,V)<0.)N=-N;
 if(kind==41){color=opticalGlass(N,V);return;}
 float dst=length(eye-pt);
 vec2 uv=abs(N.z)>.7?pt.xy:vec2(abs(N.x)>.7?pt.y:pt.x,pt.z);
 vec3 al=tint;
 float closeup=1.-smoothstep(24.,125.,dst);
 // Filter the high frequency aggregate in screen space to prevent shimmer.
 vec3 pore=texture(grainMap,uv*.127).rgb-.5;
 float grit=pore.r;
 float micro=pore.g*.63+pore.b*.37;
 float grain=noise(uv*.32)-.5;
 float glossy=0.;
 float rim=1.-clamp(dot(N,V),0.,1.);
 // Oriented stain and open pores on the nine-bend bridge. Filter across
 // the fibres and let only the larger variations survive in the distance.
 if(kind>=64&&dst<34.&&quality>0.){
  float a=float(kind-64)*.01644813;
  vec2 axis=vec2(cos(a),sin(a));
  vec2 side=vec2(-axis.y,axis.x);
  vec2 local=pt.xy-vec2(-107.84,348.1);
  vec2 st=vec2(dot(axis,local),dot(side,local));
  vec3 across=vec3(side,0.);
  if(kind==255){
   across=vec3(normalize(vec2(N.y,-N.x)+vec2(.00001)),0.);
   st=vec2(pt.z,dot(across.xy,local));
  }else if(abs(N.z)<.5){across=vec3(0.,0.,1.);st.y=pt.z+.13*st.y;}
  float fade=1.-smoothstep(9.,34.,dst);
  vec3 bend=texture(grainMap,st*vec2(.074,.286)).rgb-.5;
  vec2 rings=vec2(st.x,st.y+.009*bend.b+.002*bend.g);
  vec3 fibres=texture(grainMap,rings*vec2(.061,1.85)).rgb-.5;
  float tight=1.-smoothstep(.002,.019,fwidth(st.y));
  float vein=fibres.g*.29+fibres.b*.22+fibres.r*.14*tight;
  float wet=rain*(.74+.17*bend.b);
  al*=1.+fade*(.17*bend.b+vein+.09*bend.g-.11*wet);
  al+=fade*(.008+.008*bend.r)*vec3(1.,.69,.43);
  N=normalize(N+across*fade*(fibres.g*.087+fibres.r*.092*tight));
  glossy=fade*(.014+.066*wet)*(.54+.46*max(N.z,0.));
 }
 // Uncoursed granite in the lake marker and its three low companions.
 if(kind==0 && dst<32. && (distance(al,vec3(.67843,.56863,.50196))<.008||distance(al,vec3(.65882,.57647,.50588))<.008)){
  float veins=noise(uv*3.4)-.5;
  float fleck=(noise(uv*36.)-.5)*(1.-smoothstep(.25,1.,length(fwidth(uv))*36.));
  al*=1.+.281*veins+.212*fleck+.39*micro+.24*grit;
  N=normalize(N+vec3(.19*micro,.13*grit,.23*fleck));
 }
 // Painted plaster, stone and metal all retain their source mesh colours.
 if(kind==0&&abs(N.z)<.4&&closeup>0.){
  panelGrain(pt,N,dst*dst,grainMap,al);
  float pale=smoothstep(.54,.86,al.g);
  float baseDirt=1.-smoothstep(0.,.83+.38*grain,pt.z);
  float runoff=noise(uv*vec2(3.4,.29))-.5;
  al*=1.+closeup*(.043*grit+.031*grain+.053*micro+.056*runoff*pale-.095*baseDirt*pale);
  al+=vec3(.016,.004,-.009)*grain;
 }
 if(kind==3){
 vec2 p=pt.xy;
 float wave=sin(p.y*3.+sin(p.x*.85)+tick*1.23)+.51*cos(p.x*1.87+p.y*3.7-tick*1.58);
 vec2 cap=texture(grainMap,p*vec2(.026,.081)+vec2(.005,-.019)*tick).gb-.5;
 vec2 slope=vec2(.017*wave,.023*sin(p.y*2.7-tick*1.12+noise(p*.7)*6.)+.01*wave);
 N=normalize(vec3(slope+cap*mix(.044,.108,rain),1.));
 al=mix(vec3(.104,.249,.226),al,.25+.15*grain);
 glossy=.96;
 }else if(kind==1){
 // Slight variation in the transmission of neighbouring glass panes.
 float waviness=noise(uv*.58)-.5;
 N=normalize(N+vec3(waviness,-waviness,pore.b)*vec3(.015,.015,.007));
 al*=.71+.15*grain+.058*micro;
 glossy=.67;
 }else if(kind==5){
 float mottling=noise(uv*1.48)-.5;
 al*=1.+closeup*(.153*grit+.141*micro+.092*mottling)+grain*.11;
 al=mix(al,al*vec3(1.045,1.013,.953),smoothstep(.34,.68,mottling+.25));
 N=normalize(N+vec3(pore.xy*.106*closeup,0.));
 glossy=rain*(.12+.58*smoothstep(.50,.69,noise(uv*.62)));
 }else if(kind==14){
 fanstone(pt.xy,dst,texture(grainMap,pt.xy*.824).rgb-.5,al,N);
 glossy=rain*(.09+.31*smoothstep(.4,.72,noise(uv*.62)));
 }else if(kind==13){
 // Fine upright, stack-bonded mosaic at the library. Derivatives fade
 // the joints before the tile pitch reaches one sample per screen pixel.
 vec2 st=vec2(dot(pt.xy,normalize(vec2(N.y,-N.x)+vec2(.0001))),pt.z)/vec2(.064,.212);
 vec2 fw=max(fwidth(st),vec2(.001));
 vec2 edgeDist=.5-abs(fract(st)-.5);
 vec2 lines=1.-smoothstep(vec2(.034,.011)-.46*fw,vec2(.034,.011)+.46*fw,edgeDist);
 float fade=1.-smoothstep(.17,.55,max(fw.x,fw.y));
 float tile=hash(floor(st))-.5;
 al*=1.+.046*grain+.047*micro*closeup+tile*fade*.109;
 al=mix(al,vec3(.75,.68,.61),.46*max(lines.x,lines.y)*fade*(1.-abs(N.z)));
 glossy=.018+rain*.1;
 }else if(kind==6){
 al*=1.+(grit*.086+.067*micro)*closeup+grain*.063;
 al*=1.-.097*(1.-smoothstep(.11,.92+.36*grain,pt.z));
 if(abs(N.z)<.3 && closeup>0. && quality>0.){
 vec2 scaled=uv*vec2(3.75,10.);
 // Take derivatives before staggering alternate courses. Fade unresolved
 // mortar to its mean coverage instead of switching individual bricks on/off.
 vec2 fw=max(.5*fwidth(scaled),vec2(.03));
 scaled.x+=.5*mod(floor(scaled.y),2.);
 vec2 seam=abs(fract(scaled)-.5);
 vec2 lines=smoothstep(vec2(.465)-fw,vec2(.465)+fw,seam)*min(vec2(1.),.055/fw);
 float mortar=mix(max(lines.x,lines.y),.135,smoothstep(.16,.48,max(fw.x,fw.y)));
 al=mix(al,vec3(.76,.73,.68),.29*mortar*(1.-smoothstep(5.,24.,dst)));
 }
 }else if(kind==7){
 al*=.97+grain*(.071+.14*closeup)+grit*.094*closeup+.095*(noise(uv*.074)-.5)+.12*(noise(uv*.029)-.5);
 }else if(kind==2){
 if(closeup>.08 && quality>0.){
  vec2 leaves=vec2(pt.x+.74*pt.y,pt.z-.61*pt.y+.32*pt.x);
  float cluster=noise(leaves*3.1);
  vec2 freq=leaves*vec2(13.,20.);
  float leaf=mix(noise(freq),.5,smoothstep(.3,1.,length(fwidth(freq))));
  float detail=.39*cluster+.61*leaf;
  al*=.86+.14*smoothstep(.23,.42,detail);
  al*=1.+closeup*(detail-.515)*1.15;
  N=normalize(N+closeup*vec3(leaf-.5,cluster-.5,grain)*1.17);
 }
 al*=1.+grit*.118*closeup+grain*.24;
 al*=mix(vec3(.84,.82,.85),vec3(1.065,1.045,.982),smoothstep(.5,9.,pt.z));
 N=normalize(N+vec3(0.,0.,.41));
 }
 vec2 roof=vec2(0.);
 if(kind==5||kind==14||kind==7){
  roof=underRoof(pt);
  glossy*=1.-.98*roof.x;
 }
 float vis=(rain>.5||night>.5)?1.:visibility(pt,N);
 float ndl=max(dot(N,sun),0.);
 if(kind==2)ndl=.165+.835*abs(dot(N,sun));
 vec3 direct=mix(vec3(1.,.94,.78),vec3(1.12,.60,.23),amber)*vis*ndl;
 vec3 ambient=mix(vec3(.23,.217,.196),vec3(.405,.508,.646),.5+.5*N.z);
 ambient*=mix(.7,1.,smoothstep(.05,2.3,pt.z)+max(N.z,0.)*(1.-smoothstep(.05,2.3,pt.z)));
 vec3 energy=mix(ambient+direct,vec3(.47,.52,.57)*(.78+.22*N.z),rain);
 energy=mix(energy,vec3(.034,.059,.136)*(.81+.19*N.z),night);
 vec2 atlas=texture(lighting,(pt.xy+vec2(1344.,864.))/vec2(3072.,2304.)).rg;
 float contact=atlas.r*(1.-smoothstep(.05,3.,pt.z));
 energy+=signLight(pt)+vec3(.522,.439,.351)*roof.y*(night+.15*rain);
 energy+=atlas.g*night*vec3(1.2,.63,.18)*(1.-smoothstep(.15,6.,pt.z));
 float yardGlint=0.;
 energy+=yardLight(pt,N,V,yardGlint);
 if(kind==2){
  float transmission=pow(max(dot(-V,sun),0.),3.)*vis*(1.-night)*(1.-rain);
  energy+=vec3(.52,.39,.12)*transmission;
 }
 vec3 c=al*sqrt(max(energy,vec3(0)))*(1.-.40*contact);
 if(kind==5||kind==14){
  float sheen=.014+.121*rim*rim;
  c+=sheen*vec3(.84,.90,1.)*(1.-.87*night)*(1.-.73*contact)*(.81+micro*.28);
 }
 if(kind==3)c*=1.-.14*contact;
 if(kind>=9 && kind<=12)c=coated(kind,pt,N,V,al,c,vis,closeup,micro);
 if(kind==1||kind==3||glossy>.0){
 vec3 refl=reflect(-V,N);
 float fresnel=.18+.82*pow(1.-max(0.,dot(N,V)),4.);
 vec3 reflCol=sky(refl);
 if(refl.z<.04)reflCol*=mix(.42,1.,smoothstep(-.15,.04,refl.z));
 if(reflectMode==2 && (kind==3||kind==5||kind==14))reflCol=texture(lake,clamp(gl_FragCoord.xy/resolution+N.xy*.11,vec2(.002),vec2(.998))).rgb;
 if(kind==1){
  float fine=noise(uv*6.)-.5;
  vec3 proxy=glassView(pt+N*.9,refl,c,closeup,fine);
  c=mix(proxy,reflCol,.31*fresnel);
 }else if(kind==3){
  c=mix(c,reflCol,clamp(.315+.64*fresnel,.31,.93));
 }else c=mix(c,reflCol,glossy*(.35+.65*fresnel));
 c+=vec3(1.,.89,.66)*glossy*vis*pow(max(dot(refl,sun),0.),128.)*(1.-rain)*(1.-night);
 if(kind==1 && night>.5)c=eveningPane(c,pt,N,V);
 }
 if(kind==4)c=mix(c,vec3(1.7,1.13,.53),night+rain*.24);
 if(kind==15)c=tint;
 if(studyLight.x>0.)c=indoorCloth(tint,N);
 if(kind>=31&&kind<=47)c=outfit(kind,c,N,V,vis);
 if(kind>=64)c+=vec3(1.,.821,.593)*yardGlint*rain*night*.69;
 if(kind==5||kind==7||kind==14){
  c+=vec3(1.,.835,.602)*yardGlint*rain*night;
  c=roadLight(c,pt);
 }
 float haze=1.-exp(-dst*(.00048+rain*.00144)*mix(1.,.3,smoothstep(30.,800.,eye.z)));
 c=mix(c,horizon(),haze);
 if(kind==8)c=vec3(.11,.87,.91);
 color=vec4(grade(film(c)),1.);
}`;

// Low quality omits the planar reflection pass. Avoiding discard lets the
// driver reject hidden fragments before running the water/material code.
const compactF=base+atmosphere+glazing+plazaStone+concrete+apparel+`
in vec3 pt,normal,tint;
flat in int kind;
uniform highp sampler2DShadow shadow;
uniform sampler2D lighting,grainMap;
out vec4 color;
void main(){
 vec3 v=eye-pt;
 float d2=dot(v,v);
 v*=inversesqrt(max(.0001,d2));
 vec3 n=dot(normal,v)<0.?-normal:normal;
 if(kind==41){color=opticalGlass(normalize(n),v);return;}
 vec3 local=(lightMatrix*vec4(pt+n*.12,1.)).xyz*.5+.5;
 float lit=1.;
 if(max(abs(local.x-.5),abs(local.y-.5))<.495&&night+rain<.5)
   lit=texture(shadow,vec3(local.xy,local.z-.0008));
 vec2 atlas=texture(lighting,(pt.xy+vec2(1344.,864.))/vec2(3072.,2304.)).rg;
 vec2 uv=abs(n.z)>.65?pt.xy:vec2(pt.x+pt.y,pt.z);
 vec3 tex=texture(grainMap,uv*.079).rgb-.5;
 vec3 al=tint;
 if(kind==0)panelGrain(pt,n,d2,grainMap,al);
 float sunlit=max(0.,dot(n,sun));
 float nearFade=1.-smoothstep(200.,6000.,d2);
 if(kind==2){
  sunlit=.24+.76*abs(dot(n,sun));
  al*=1.+tex.g*.35+tex.r*.5*nearFade;
 }else if(kind==7){
  al*=.97+tex.r*.16*nearFade+tex.g*.092+tex.b*.136;
 }else if(kind==14){
  fanstone(pt.xy,sqrt(d2),texture(grainMap,pt.xy*.824).rgb-.5,al,n);
  sunlit=max(0.,dot(n,sun));
 }else if(kind==5||kind==6||kind==13){
  al*=1.+tex.r*.20*nearFade+tex.b*.064;
 }
 vec3 direct=mix(vec3(1.,.94,.78),vec3(1.12,.60,.23),amber);
 vec3 indirect=vec3(.305,.361,.42)+n.z*vec3(.092,.145,.21);
 vec3 energy=mix(indirect+direct*lit*sunlit,vec3(.47,.52,.57)*(.78+.22*n.z),rain);
 energy=mix(energy,vec3(.034,.059,.136)*(.81+.19*n.z),night);
 float baseLight=1.-smoothstep(.15,4.,pt.z);
 vec2 roof=(kind==5||kind==14||kind==7)?underRoof(pt):vec2(0.);
 energy+=signLight(pt)+vec3(.522,.439,.351)*roof.y*(night+.15*rain);
 energy+=atlas.g*night*vec3(1.2,.63,.18)*baseLight;
 float yardGlint=0.;
 energy+=yardLight(pt,normalize(n),v,yardGlint);
 vec3 c=al*sqrt(energy)*(1.-.38*atlas.r*baseLight);
 if(kind==3){
  vec2 sampleUV=vec2(pt.x+.35*pt.y,pt.y-.28*pt.x);
  float r=texture(grainMap,sampleUV*vec2(.014,.17)+tick*vec2(-.004,.018)).b-.5;
  float s=texture(grainMap,sampleUV*vec2(.025,.24)+tick*vec2(.005,-.028)).g-.5;
  float wave=(r+.58*s)*mix(.118,.235,nearFade);
  float horizonMix=clamp(1.-v.z+wave,0.,1.);
  vec3 lakeColor=mix(vec3(.10,.33,.36),vec3(.37,.58,.65),horizonMix);
  lakeColor=mix(lakeColor,horizon(),.43*horizonMix*horizonMix+wave);
  lakeColor*=mix(vec3(1.),vec3(.12,.23,.33),night);
  c=lakeColor*(.75+.25*lit+wave);
  float spark=max(0.,dot(sun,vec3(-v.xy,v.z))+wave*.27);
  c+=direct*(1.-max(rain,night))*lit*smoothstep(.96,1.03,spark);
 }else if(kind==1){
  float rim=1.-abs(dot(v,n));
  c=mix(glassView(pt+n*.9,reflect(-v,n),c*.78,0.,tex.g),horizon(),.22*rim*rim);
  if(night>.5)c=eveningPane(c,pt,normalize(n),v);
 }else if((kind==5||kind==14)&&rain>.5)c=mix(c,horizon(),(.11+.2*tex.b)*(1.-.98*roof.x));
 if(kind>=9 && kind<=12)c=coated(kind,pt,normalize(n),v,al,c,lit,nearFade,tex.g);
 if(kind==4)c=mix(c,vec3(1.,.86,.47),night+.22*rain);
 if(kind==15)c=tint;
 if(studyLight.x>0.)c=indoorCloth(tint,normalize(n));
 if(kind>=31&&kind<=47)c=outfit(kind,c,normalize(n),v,lit);
 if(kind>=64)c+=vec3(1.,.821,.593)*yardGlint*rain*night*.69;
 if(kind==5||kind==7||kind==14){
  c+=vec3(1.,.835,.602)*yardGlint*rain*night;
  c=roadLight(c,pt);
 }
 if(kind==8)c=vec3(.11,.87,.91);
 float fog=1.-exp(-sqrt(d2)*(.00048+rain*.00144)*mix(1.,.3,smoothstep(30.,800.,eye.z)));
 color=vec4(grade(mix(c,horizon(),fog)),1.);
}`;
// Render the full, source-derived meshes into four elevation views once.
// Texture rows are species / variant pairs. A card keeps the original pivot and size.
const bakeV=base+`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec4 albedo;
uniform vec2 dimensions,angle;
out vec3 al;
void main(){
 vec3 p=pos-vec3(0.,0.,dimensions.x);
 gl_Position=vec4(vec3(p.x,dot(p.yz,angle),dot(p.yz,vec2(angle.y,-angle.x)))/dimensions.y,1.);
 al=albedo.rgb*(.78+.28*abs(dot(norm,vec3(.5,-.6,.62)))+.12*p.z/dimensions.y);
}`;
const bakeF=base+`
in vec3 al;out vec4 color;
void main(){color=vec4(al,1.);}`;
const canopyV=base+atmosphere+`
layout(location=3) in vec4 origin;
layout(location=4) in vec2 row;
uniform float rows;
out vec2 uv;
flat out vec3 shade,air;
flat out float fog;
void main(){
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 vec3 d=origin.xyz-eye;
 float dist=length(d),elev=clamp(-d.z/dist,0.,1.);
 float axis=floor(asin(elev)*1.90986+.5);
 vec3 axisX=normalize(vec3(d.y+.00001,-d.x,0.));
 vec3 axisY=normalize(cross(axisX,d));
 vec3 p=d+(axisX*q.x+axisY*q.y)*origin.w;
 float depth=dot(p,frontV);
 gl_Position=vec4(dot(p,rightV)/proj.x,dot(p,upV)/proj.y,depth-2.*nearClip,depth);
 uv=(vec2(q.x*sign(row.y),q.y)*.5+.5+vec2(axis,row.x))/vec2(4.,rows);
 fog=1.-exp(-dist*(.00048+rain*.00144)*mix(1.,.30,smoothstep(30.,800.,eye.z)));
 shade=mix(mix(mix(vec3(.96,1.,.92),vec3(.99,.83,.65),amber),vec3(.68,.72,.74),rain),vec3(.18,.24,.36),night)*abs(row.y);
 air=horizon();
}`;
const canopyF=base+`
uniform sampler2D trees;
uniform float rows;
in vec2 uv;
flat in vec3 shade,air;
flat in float fog;
out vec4 color;
void main(){
 // Keep the full filtering footprint inside its own species and angle.
 vec2 size=vec2(textureSize(trees,0)),grid=vec2(4.,rows);
 vec2 dx=dFdx(uv),dy=dFdy(uv),cell=floor(uv*grid);
 vec2 edge=4./size;
 vec4 a=textureGrad(trees,clamp(uv,cell/grid+edge,(cell+1.)/grid-edge),dx,dy);
 if(a.a<.33)discard;
 color=vec4(grade(mix(a.rgb*shade/a.a,air,fog)),1.);
}`;
// World-space streaks wrap around the viewpoint. Motion is measured in
// metres, so looking out through glass no longer switches the rain off.
const weatherV=base+`
const int MAX_ROOFS=${SJTUInteriors.shelterLimit};
uniform vec4 rainFrame, roofs[MAX_ROOFS], carriedRoof;
uniform vec4 roofShape[MAX_ROOFS];
uniform int roofCount;
out float alpha;
vec3 rainSeed(float n){
 vec3 p=fract(vec3(n)*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yxz+33.33);
 return fract((p.xxy+p.yzz)*p.zyx);
}
void main(){
 float i=float(gl_VertexID/3);
 vec3 seed=rainSeed(i+7.31);
 float rate=fract(seed.x*17.672+seed.y*39.71);
 vec3 drift=vec3(1.12+.31*rate,.53,-6.3-3.6*rate);
 const vec3 box=vec3(34.,34.,23.);
 vec3 d=mod(seed*box+drift*tick-eye+box*.5,box)-box*.5;
 vec3 world=eye+d;
 float dist=length(d);
 bool hidden=dist>16.94||dist<.64||world.z<.018||dot(d,frontV)<.26;
 if(!hidden&&carriedRoof.w>0.&&world.z<carriedRoof.z){
   // Trace the streak upwind to the open fabric, including oblique rain.
   vec2 atRoof=world.xy+(carriedRoof.z-world.z)*drift.xy/drift.z-carriedRoof.xy;
   hidden=dot(atRoof,atRoof)<carriedRoof.w*carriedRoof.w;
 }
 if(!hidden&&roofCount>0){
   vec2 pos=mat2(rainFrame.z,-rainFrame.w,rainFrame.w,rainFrame.z)*(world.xy-rainFrame.xy);
   for(int j=0;j<MAX_ROOFS;j++){
     if(j>=roofCount)break;
     vec4 shape=roofShape[j];
     if(world.z>=shape.x)continue;
     vec4 r=roofs[j];
     vec2 q=pos+pos.yx*shape.wy;
     bool under=shape.z>0.?dot(q-r.xy,q-r.xy)<shape.z*shape.z:
                     q.x>=r.x&&(shape.z<0.?pos.y:q.y)>=r.y&&all(lessThanEqual(q,r.zw));
     if(under){hidden=true;break;}
   }
 }
 if(hidden){gl_Position=vec4(2.,2.,2.,1.);alpha=0.;return;}
 int k=gl_VertexID%3;
 vec3 right=cross(d,drift);
 float width=.0019+.00073*dist;
 vec3 off=right*inversesqrt(max(1.e-6,dot(right,right)))*width;
 d+=k==2?-drift*mix(.010,.023,rate):k==1?off:-off;
 float z=dot(d,frontV);
 gl_Position=vec4(dot(d,rightV)/proj.x,dot(d,upV)/proj.y,z-2.*nearClip,z);
 alpha=(k==2?0.:.38)*(.65+.35*rate)*smoothstep(.64,1.95,dist)*(1.-smoothstep(9.,16.94,dist));
}`;
const weatherF=base+`
in float alpha;
out vec4 color;
void main(){color=vec4(.83,.91,1.,alpha*(1.-night*.56));}`;

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const f=1/(Math.hypot(...a)||1);return a.map(v=>v*f)};
const {sin,cos,hypot}=Math;
class Mesh {
 constructor(){this.values=[]}
 face(a,b,c,rgb,kind=0){
  const n=unit(cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])));
  for(let p of [a,b,c])this.values.push([p,n,rgb,kind])
 }
 quad(a,b,c,d,rgb,kind){this.face(a,b,c,rgb,kind);this.face(a,c,d,rgb,kind)}
 tube(a,b,r,rgb,sides=6,kind=0){
  let d=unit(b.map((v,i)=>v-a[i])),x=unit(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1])),y=cross(d,x);
  const ring=(p,i)=>p.map((q,k)=>q+r*(x[k]*cos(i*6.283185/sides)+y[k]*sin(i*6.283185/sides)));
  for(let i=0;i<sides;i++)this.quad(ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i),rgb,kind)
 }
 bytes(){
  const buf=new ArrayBuffer(this.values.length*20),v=new DataView(buf);
  this.values.forEach(([p,n,c,k],i)=>{
   for(let j=0;j<3;j++){v.setFloat32(i*20+4*j,p[j],true);v.setInt8(i*20+12+j,Math.round(n[j]*127));v.setUint8(i*20+16+j,c[j])}
   v.setUint8(i*20+19,k)
  });return new Uint8Array(buf)
 }
}
function bicycle(){
 let m=new Mesh(),dark=[32,40,49],silver=[176,188,190],orange=[243,129,42];
 for(let y of [-.55,.55]){
  const wheel=i=>[0,y+.338*sin(i*Math.PI/16),.36+.338*cos(i*Math.PI/16)];
  for(let i=0;i<32;i++){
   m.tube(wheel(i),wheel(i+1),.023,dark);
   if(i%2===0)m.tube([0,y,.36],wheel(i),.003,silver,3);
  }
  m.tube([0,y,.36],y<0?[0,-.21,.89]:[0,.35,1.04],.022,orange);
 }
 for(let [a,b,r,c] of [
 [[0,-.55,.36],[0,0,.32],.02,orange],[[0,0,.32],[0,-.21,.89],.035,orange],
 [[0,0,.32],[0,.38,.78],.037,orange],[[0,-.17,.78],[0,.38,.78],.026,orange],
 [[0,-.33,.92],[0,-.12,.92],.071,dark],[[-.28,.35,1.04],[.28,.35,1.04],.018,silver],
 [[-.16,0,.32],[.16,0,.32],.026,dark]
 ])m.tube(a,b,r,c);
 for(let s of [-1,1])m.tube([s*.28,.35,1.04],[s*.28,.22,1.055],.024,dark);
 return m.bytes();
}
// Draw a small sedan immediately while the detailed model streams in.
function fallbackSedan(){
 const car=new Mesh(),body=[211,217,221],glass=[53,75,87],rubber=[34,38,43];
 const ring=(rear,front,halfWidth,z)=>[
  [rear,-halfWidth,z],[front,-halfWidth,z],[front,halfWidth,z],[rear,halfWidth,z]
 ];
 const shell=(bottom,top,color,windows=false)=>{
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   car.quad(bottom[i],bottom[j],top[j],top[i],windows?glass:color)
  }
  car.quad(...top,color)
 };
 shell(ring(-2.29,2.29,.88,.32),ring(-2.31,2.29,.90,.84),body);
 shell(ring(-1.82,1.27,.83,.84),ring(-1.03,.43,.67,1.45),body,true);
 for(const x of [-1.364,1.363])for(const side of [-1,1]){
  const edge=side*.907,inside=side*.674;
  car.tube([x,inside,.32],[x,edge,.32],.32,rubber,16);
  const hub=[x,edge+side*.001,.32],alloy=[152,161,165];
  const point=i=>[x+.19*cos(i*Math.PI/8),hub[1],.32-side*.19*sin(i*Math.PI/8)];
  for(let i=0;i<16;i++)car.face(hub,point(i),point(i+1),alloy);
 }
 return car.bytes()
}
function path(points){
 let m=new Mesh();
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],q=unit([b[1]-a[1],a[0]-b[0],0]);
  let pt=(p,s)=>[p[0]+q[0]*s,p[1]+q[1]*s,(p[2]||0)+.18];
  m.quad(pt(a,-.18),pt(a,.18),pt(b,.18),pt(b,-.18),[25,225,216],8);
 }
 return m.bytes()
}
function ground(){
 let m=new Mesh();
 const grid=[-6000,...Array.from({length:81},(_,i)=>i*48-1920),6000];
 for(let i=1;i<grid.length;i++)for(let j=1;j<grid.length;j++){
  const x=grid[i-1],y=grid[j-1],X=grid[i],Y=grid[j],z=-.055;
  m.quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[119,150,83],7)
 }
 return m.bytes()
}
const sunTable={
 '07:30':[.89,-.43,.39,.55,0],
 '晨光':[.85,-.48,.55,.37,0],
 '08:00':[.83,-.5,.64,.2,0],
 '12:00':[.065,-.48,1.47,0,0],
 '17:30':[-.97,-.19,.24,1,0],
 '20:00':[-.68,.37,.58,0,1]
};
window.createRenderer=async function(canvas,data,progress=()=>{}){
 const g=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!g)throw Error('无法建立 WebGL 2 上下文，请启用浏览器硬件加速。');
 function compile(v,f){
  const p=g.createProgram();
  for(const [type,source] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){
   const s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);
   g.attachShader(p,s);g.deleteShader(s)
  }
  g.linkProgram(p);
  // Defer status queries until both shaders are linked. Checking either
  // stage immediately forces a round trip through the graphics process.
  return ()=>{
   if(!g.getProgramParameter(p,g.LINK_STATUS)){
    const reasons=g.getAttachedShaders(p).map(s=>g.getShaderInfoLog(s));
    throw Error([...reasons,g.getProgramInfoLog(p)].filter(Boolean).join('\n'))
   }
   const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);
   for(let i=0;i<n;i++){
    const {name}=g.getActiveUniform(p,i);u[name]=g.getUniformLocation(p,name)
   }
   return {p,u}
  }
 }
 function program(v,f){return compile(v,f)()}
 progress('初始化光影');
 const compact=program(vertex,compactF);
 const baker=program(bakeV,bakeF),cards=program(canopyV,canopyF);
 const weather=program(weatherV,weatherF),main=program(vertex,fragment),sky=program(skyV,skyF),depth=program(shadowV,base+'void main(){}');
 const B=g.ARRAY_BUFFER,T=g.TEXTURE_2D,F=g.FRAMEBUFFER,instances=g.createBuffer();
 // Arrange each level of detail into local batches. Bounds include all three
 // corners, even for triangles crossing a cell boundary (roads and water).
 // This function is also serialized into the mesh decoder worker.
 function lodBands(bytes){
  const xyz=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
  const n=xyz.length/15,ids=new Uint32Array(n),groups=[],byCell=new Map();
  for(let i=0;i<n;i++){
   const j=i*15,k=bytes[i*60+19];
   const x=Math.min(xyz[j],xyz[j+5],xyz[j+10]),X=Math.max(xyz[j],xyz[j+5],xyz[j+10]);
   const y=Math.min(xyz[j+1],xyz[j+6],xyz[j+11]),Y=Math.max(xyz[j+1],xyz[j+6],xyz[j+11]);
   const z=Math.min(xyz[j+2],xyz[j+7],xyz[j+12]),Z=Math.max(xyz[j+2],xyz[j+7],xyz[j+12]);
   const size=Math.max(X-x,Y-y,Z-z);
   const band=k===3||size>=4||k===7||k===6&&size>.95||k===5&&size>.7?0:
    size>=1.18||k===1&&size>.42||k===4?1:size>.38?2:3;
   const cell=n<1500||size>55?0:(Math.floor((x+X)/112)+1024)*2048+Math.floor((y+Y)/112)+1024;
   const key=cell*4+band;
   let group=byCell.get(key);
   if(!group){
    group={id:groups.length,band,cell,x,y,z,X,Y,Z,count:0};
    byCell.set(key,group);groups.push(group)
   }
   group.x=Math.min(group.x,x);group.X=Math.max(group.X,X);
   group.y=Math.min(group.y,y);group.Y=Math.max(group.Y,Y);
   group.z=Math.min(group.z,z);group.Z=Math.max(group.Z,Z);
   ids[i]=group.id;group.count+=3
  }
  const offsets=new Uint32Array(groups.length),cells=[],counts=[0,0,0,0];
  let start=0;
  groups.sort((a,b)=>a.band-b.band||a.cell-b.cell);
  for(const g of groups){
   const r=.5*Math.hypot(g.X-g.x,g.Y-g.y,g.Z-g.z);
   cells.push({x:(g.x+g.X)/2,y:(g.y+g.Y)/2,z:(g.z+g.Z)/2,r,band:g.band,start,count:g.count});
   offsets[g.id]=start*5;start+=g.count;
   for(let b=g.band;b<4;b++)counts[b]=start
  }
  const words=new Uint32Array(bytes.buffer,bytes.byteOffset,xyz.length),out=new Uint32Array(words.length);
  for(let i=0;i<n;i++){
   const to=offsets[ids[i]];offsets[ids[i]]+=15;
   for(let j=0;j<15;j++)out[to+j]=words[i*15+j]
  }
  return {bytes:new Uint8Array(out.buffer),counts,cells}
 }
 function upload(bytes,instanced=false,keepOrder=false,prepared=null){
  let radius=0,pivot=0,counts,cells;
  if(instanced){
   let p=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4),lo=Infinity,hi=-Infinity;
   for(let i=2;i<p.length;i+=5){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}
   pivot=(lo+hi)*.5;
   for(let i=0;i<p.length;i+=5)radius=Math.max(radius,p[i]**2+p[i+1]**2+(p[i+2]-pivot)**2);
   radius=Math.sqrt(radius)*1.07
  }else if(!keepOrder&&bytes.byteLength>=600){({bytes,counts,cells}=prepared||lodBands(bytes))}

  let vao=g.createVertexArray(),vbo=g.createBuffer();
  g.bindVertexArray(vao);g.bindBuffer(B,vbo);g.bufferData(B,bytes,g.STATIC_DRAW);
  for(let [i,n,type,off] of [[0,3,g.FLOAT,0],[1,3,g.BYTE,12],[2,4,g.UNSIGNED_BYTE,16]]){
   g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,type,i!==0,20,off);
  }
  if(instanced){
   g.bindBuffer(B,instances);
   for(let [i,n,o] of [[3,4,0],[4,2,16]]){
    g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,24,o);g.vertexAttribDivisor(i,1)
   }
  }
  g.bindVertexArray(null);
  return {vao,vbo,radius,pivot,counts,cells,count:bytes.byteLength/20,dispose(){g.deleteVertexArray(vao);g.deleteBuffer(vbo)}}
 }
 function uploadWorld(bytes,instanced,prepared){
  if(instanced||bytes.length<600)return upload(bytes,instanced);
  const grouped=prepared||lodBands(bytes);
  const skins=window.SJTUInteriors.openings(grouped,upload);
  window.SJTUInteriors.lotusDeck?.timber(grouped);
  const gpu=upload(grouped.bytes,false,false,grouped);
  if(skins.length){
   const release=gpu.dispose;
   gpu.skins=skins;
   gpu.dispose=()=>{for(const {open,closed} of skins){open?.dispose();closed.dispose()}release()};
  }
  return gpu
 }
 const field=upload(ground()),bike=upload(bicycle());
 const yard=window.CampusLights,solarLamp=upload(yard.mesh(Mesh),false,true);
 function draw(a){g.bindVertexArray(a.vao);g.drawArrays(g.TRIANGLES,0,a.count)}
 // Linear interpolation both within and between mip levels. Only material
 // textures use anisotropy. Height lookups, picks and shadows are data.
 const af=g.getExtension('EXT_texture_filter_anisotropic');
 const maxAF=af?Math.min(8,g.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;
 function mipFilter(){
  g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.generateMipmap(T)
 }
 function target(size,shadow,levels=1,height=size){
  let tex=g.createTexture(),fbo=g.createFramebuffer();
  g.bindTexture(T,tex);g.bindFramebuffer(F,fbo);
  for(let t of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,t,g.LINEAR);
  for(let t of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,t,g.CLAMP_TO_EDGE);
  if(shadow){
   g.texStorage2D(T,1,g.DEPTH_COMPONENT24,size,height);g.texParameteri(T,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
   g.framebufferTexture2D(F,g.DEPTH_ATTACHMENT,T,tex,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
  }else{
   let z=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,z);
   g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,size,height);
   g.framebufferRenderbuffer(F,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,z);
   g.texStorage2D(T,levels,g.RGBA8,size,height);g.framebufferTexture2D(F,g.COLOR_ATTACHMENT0,T,tex,0)
  }
  if(g.checkFramebufferStatus(F)!==g.FRAMEBUFFER_COMPLETE)throw Error('帧缓冲不可用');
  g.bindFramebuffer(F,null);return {fbo,tex,size,height}
 }
 const mobile=matchMedia('(pointer:coarse)').matches;
 const dbg=g.getExtension('WEBGL_debug_renderer_info');
 const software=dbg&&/SwiftShader|llvmpipe|software/i.test(g.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
 const shade=target(software?512:mobile?1024:2048,true),baseMirror=target(software?192:mobile?256:512,false);
 let glassBuffer;
 const tiles=window.TILES||[],assets=window.INSTANCES||[],manifest=new Map();
 const sedan=assets.find(a=>a.id==='park12_sedan_white'),carPose=new Float32Array(6);
 const basicSedan=upload(fallbackSedan(),true);
 for(const t of tiles){
  manifest.set(t.url,t);
  const url='base/'+t.url;
  if(window.MESH_FILES?.[url]){
   t.base={url,n:t.counts[0],full:t};
   manifest.set(url,t.base);
  }
 }
 for(let a of assets){
  for(let t of [a,a.lod])if(t){manifest.set(t.url,t);t.inst=true;t.batch=new Float32Array(a.poses.length*6)}
 }
 let loadQueue=[],queueTimer=0,version=0,active=0,frame=0,downloaded=0,failed=[];
 async function inflate(str){
  let bytes=str;
  if(typeof str==='string'){
   if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(str);
   else{
    const raw=atob(str);bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   }
  }
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const buf=await new Response(stream).arrayBuffer(),words=new Uint32Array(buf),n=words[0],out=new Uint32Array(n*5);
  let j=1;
  for(let k=0;k<3;k++){
    let count=words[j++],offset=j;j+=count;
    const idx=count<65536?new Uint16Array(buf,j*4,n):new Uint32Array(buf,j*4,n);
    j+=Math.ceil(idx.byteLength/4);
    for(let i=0;i<n;i++)out[i*5+k]=words[offset+idx[i]];
  }
  for(let i=0;i<n*5;i+=15){
   out[i+3]=out[i+8]=out[i+13]=words[j++];
   out[i+4]=out[i+9]=out[i+14]=words[j++];
  }
  if(j!==words.length)throw Error("Corrupt tile");
  return out.buffer
 }
 // Keep triangle classification and vertex rearrangement off the UI thread.
 function decoderSource(){
  return lodBands.toString()+inflate.toString()+`
  onmessage=async({data:[url,s,instanced]})=>{
   try{
    const bytes=new Uint8Array(await inflate(s));
    const result=instanced||bytes.length<600?{bytes}:lodBands(bytes);
    postMessage([url,result],[result.bytes.buffer])
   }catch{postMessage([url,null])}
  }`
 }
 // Download immutable mesh bundles relative to the deployed project path.
 if(!window.DecompressionStream)throw Error('请升级浏览器后重试。');
 const waiting=new Map(),transfers=new Map();
 async function request(file){
  for(let attempt=0;;attempt++){
   const controller=new AbortController();
   // Slow links can take minutes to finish a landmark. Only time out
   // when no data arrives, so a download making progress isn't discarded.
   let timeout;
   const arm=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),30000)};
   arm();
   try{
    const response=await fetch(file,{signal:controller.signal,cache:attempt?'reload':'default'});
    if(!response.ok)throw Error('HTTP '+response.status);
    if(!response.body)return await response.arrayBuffer();
    const reader=response.body.getReader(),parts=[];
    while(true){
     const {value,done}=await reader.read();
     if(done)break;
     parts.push(value);arm();
    }
    return await new Blob(parts).arrayBuffer()
   }catch(err){
    if(attempt>=2)throw err;
    await new Promise(ok=>setTimeout(ok,500*(attempt+1)))
   }finally{clearTimeout(timeout)}
  }
 }
 function decode(t,bytes){
  if(!worker){
   inflate(bytes).then(buf=>finish(t.url,buf),()=>finish(t.url,null));return
  }
  waiting.set(t.url,bytes);
  worker.postMessage([t.url,bytes,!!t.inst])
 }
 function finish(url,buf,prepared=null){
  const t=manifest.get(url);
  if(!t.loading)return;
  waiting.delete(url);active--;t.loading=false;
  if(!buf||buf.byteLength!==20*t.n){
   t.error=true;if(!t.full)failed.push(url);console.warn('场景分块不可用',url);
  }else{
   t.gpu=uploadWorld(new Uint8Array(buf),t.inst,prepared);downloaded+=buf.byteLength;version++;
   if(t.base?.gpu){t.base.gpu.dispose();t.base.gpu=null}
  }
  pump()
 }
 let worker;
 try{
  const js=decoderSource();
  const src=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
  worker=new Worker(src);URL.revokeObjectURL(src);
  worker.onmessage=({data:[url,result]})=>finish(url,result?.bytes.buffer,result);
  worker.onerror=()=>{
   worker?.terminate();worker=null;
   for(const [url,bytes] of waiting)decode(manifest.get(url),bytes)
  }
 }catch{worker=null}
 async function load(t){
  if(t.gpu||t.loading||t.error)return;
  t.loading=true;active++;
  try{
   const [file,offset,size]=window.MESH_FILES[t.url];
   if(!transfers.has(file))transfers.set(file,request(file).finally(()=>transfers.delete(file)));
   const data=await transfers.get(file);
   decode(t,new Uint8Array(size===data.byteLength?data:data.slice(offset,offset+size)))
  }catch(err){
   console.warn(err);finish(t.url,null)
  }
 }
 function pump(){
  let limit=10;
  while(loadQueue.length&&active<10&&limit-->0)load(loadQueue.shift());
  if(loadQueue.length&&active<10&&!queueTimer)queueTimer=setTimeout(()=>{queueTimer=0;pump()},5)
 }
 // Both published and self-contained builds can prioritize nearby tiles.
 const staged=!!(window.MESH_FILES||document.querySelector('script[data-mesh]'));
 for(let a of assets){if(!staged||!a.lod)load(a);if(a.lod)load(a.lod)}
 // Red stores approximate contact shading. Green stores lamp spill, metre-space atlas.
 function lightingAtlas(){
  let atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1536;
  const ctx=atlas.getContext('2d'),s=2/3;
  ctx.fillStyle='#000';ctx.fillRect(0,0,2048,1536);ctx.setTransform(s,0,0,s,896,576);
  ctx.beginPath();
  for(let b of data.buildings||[])for(let loop of [b.points,...(b.holes||[])]){
   if(!loop.length)continue;
   ctx.moveTo(...loop[0]);for(let p of loop)ctx.lineTo(...p);ctx.closePath();
  }
  ctx.shadowBlur=8;ctx.shadowColor='#f00';ctx.fillStyle='#f00';ctx.fill('evenodd');
  ctx.shadowBlur=0;ctx.globalCompositeOperation='lighter';
  function stamp(color){
   const c=document.createElement('canvas');c.width=c.height=40;
   const a=c.getContext('2d'),r=a.createRadialGradient(20,20,0,20,20,20);
   r.addColorStop(0,color);r.addColorStop(1,'transparent');a.fillStyle=r;a.fillRect(0,0,40,40);return c
  }
  const lamp=stamp('#00ff00'),shade=stamp('#b20000');
  for(let a of assets){
   const cycle=/^(bike|roadbike|ebike|scooter_)/.test(a.id);
   if(a.id.startsWith('park12_')||cycle){
    const mini=a.id.startsWith('park12_mini_'),dx=cycle?1.035:mini?1.64:2.77,dy=cycle?.53:mini?1.17:1.32;
    for(let [x,y,z,yaw,scale] of a.poses){
     ctx.save();ctx.translate(x,y);ctx.rotate(yaw);ctx.scale(scale,scale);
     ctx.drawImage(shade,-dx,-dy,dx*2,dy*2);ctx.restore();
    }
    continue;
   }
   let tree=a.id.includes('tree'),light=a.id.includes('lamp');if(!tree&&!light)continue;
   for(let [x,y,z,yaw,scale] of a.poses){
    let r=(tree?5.3:11)*scale;
    ctx.drawImage(tree?shade:lamp,x-r,y-r,2*r,2*r)
   }
  }
  let tex=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(T,tex);
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas);mipFilter();
  for(let t of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,t,g.CLAMP_TO_EDGE);
  return tex
 }
 const contact=lightingAtlas();
 // Encode proxy heights in a second atlas. Building holes remain open.
 function skylineAtlas(){
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1536;
  const c=atlas.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,2048,1536);
  c.setTransform(2/3,0,0,2/3,896,576);
  for(const b of data.buildings||[]){
   c.fillStyle='rgb(0,'+Math.min(255,Math.round((b.height||10)*255/70))+',0)';
   c.beginPath();
   for(const q of [b.exteriorV5||b.exteriorV4||b.points,...(b.holes||[])]){
    if(!q.length)continue;
    c.moveTo(...q[0]);for(let i=1;i<q.length;i++)c.lineTo(...q[i]);c.closePath()
   }
   c.fill('evenodd')
  }
  c.globalCompositeOperation='lighten';
  const sizes={plane:[13,5],camphor:[10,4.2],ginkgo:[11,2.8],redwood:[16,2.6],willow:[9,4.6],sakura:[6.6,3.7],osmanthus:[5.8,2.4]};
  for(const a of assets)if(a.id.includes('tree')||a.id==='course_camphor'){
   const [h,r]=sizes[Object.keys(sizes).find(k=>a.id.includes(k))]||[10,4];
   for(const [x,y,z,angle,scale] of a.poses){
    c.fillStyle='rgb(0,0,'+Math.max(0,Math.min(255,Math.round((z+h*scale)*255/24)))+')';
    c.beginPath();c.arc(x,y,r*scale,0,Math.PI*2);c.fill()
   }
  }
  const tex=g.createTexture();g.activeTexture(g.TEXTURE5);g.bindTexture(T,tex);
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas);
  for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,k,g.LINEAR);
  for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,k,g.CLAMP_TO_EDGE);
  return tex
 }
 const buildingHeights=skylineAtlas();
 function noiseMap(){
  const tex=g.createTexture(),buf=new Uint8Array(256*256*4);
  g.activeTexture(g.TEXTURE4);g.bindTexture(T,tex);
  let seed=705877;
  for(let i=0;i<256*256;i++){
   seed=Math.imul(1664525,seed)+1013904223|0;
   buf[4*i]=seed>>>24;buf[4*i+3]=255
  }
  function smooth(x,y,stride){
   let i=x/stride,j=y/stride,ix=Math.floor(i),iy=Math.floor(j),mask=256/stride-1;
   let a=i-ix,b=j-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);
   let p=ix*4,q=((ix+1)&mask)*4,u=iy*1024,v=((iy+1)&mask)*1024;
   return ((1-a)*buf[u+p]+a*buf[u+q])*(1-b)+((1-a)*buf[v+p]+a*buf[v+q])*b
  }
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let p=(x+y*256)*4;
   buf[p+1]=smooth(x,y,4);buf[p+2]=smooth(x,y,16)
  }
  g.texImage2D(T,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,buf);mipFilter();
  return tex
 }
 const grainTex=noiseMap();
 let anisotropy=1;
 function surfaceFilter(q){
  const level=Math.min(maxAF,[1,4,8][q]);
  if(level===anisotropy)return;
  for(const [unit,texture] of [[g.TEXTURE2,contact],[g.TEXTURE4,grainTex]]){
   g.activeTexture(unit);g.bindTexture(T,texture);
   g.texParameterf(T,af.TEXTURE_MAX_ANISOTROPY_EXT,level)
  }
  anisotropy=level
 }
 const vegetation=assets.filter(a=>a.lod&&/tree|shrub/.test(a.id));
 // Keep atlas tile boundaries aligned through the last (1/8) mip.
 const rows=4*Math.max(1,Math.ceil(vegetation.length/4)),levels=4;
 const side=8*Math.floor(Math.min(software||mobile?120:176,g.getParameter(g.MAX_TEXTURE_SIZE)/rows)/8);
 g.activeTexture(g.TEXTURE3);
 const foliage=target(side*rows,false,levels);
 g.texParameteri(T,g.TEXTURE_MAX_LEVEL,levels-1);
 const cardVAO=g.createVertexArray(),cardData=new Float32Array(vegetation.reduce((n,a)=>n+a.poses.length*6,0));
 g.bindVertexArray(cardVAO);g.bindBuffer(B,instances);
 for(let [i,n,o] of [[3,4,0],[4,2,16]]){
  g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,24,o);g.vertexAttribDivisor(i,1)
 }
 g.bindVertexArray(null);
 function bakeTrees(){
  if(!vegetation.some(a=>a.gpu&&!a.baked))return;
  g.bindFramebuffer(F,foliage.fbo);g.useProgram(baker.p);
  g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  // Keep the atlas square and give all four elevation slices equal width.
  const width=foliage.size/4;
  for(let i=0;i<vegetation.length;i++){
   let a=vegetation[i];if(!a.gpu)continue;
   let obj=a.gpu;
   g.uniform2f(baker.u.dimensions,obj.pivot,obj.radius);
   for(let j=0;j<4;j++){
    let angle=j*Math.PI/6;
    g.viewport(j*width,i*side,width,side);
    g.uniform2f(baker.u.angle,sin(angle),cos(angle));draw(obj)
   }
   a.baked=true;a.row=i;
  }
  g.bindVertexArray(null);g.bindFramebuffer(F,null);
  g.activeTexture(g.TEXTURE3);g.bindTexture(T,foliage.tex);
  mipFilter()
 }
 // Pose acceleration: each 80 m cell conservatively encloses all its assets.
 for(let a of assets){
  const grid=new Map();
  for(let [x,y,z,angle,s] of a.poses){
   const i=Math.floor(x/80),j=Math.floor(y/80),key=i*8192+j;
   if(!grid.has(key))grid.set(key,{cx:i*80+40,cy:j*80+40,p:[]});
   grid.get(key).p.push(x,y,z,s,cos(angle),sin(angle));
  }
  a.cells=Array.from(grid.values());
  a.isSmall=/fallen|reeds/.test(a.id);a.isLarge=/shelter|shuttle|lamp/.test(a.id);
 }

 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 let key='',lightMatrix,center=[0,0],lastPath='',route,scale=1,timing=[],requested=0;
 const stats={failed,staged,marks:0,samples:g.getParameter(g.SAMPLES)};
 let impacts,bar,footprint,arenaFX;
 const visitors=new Map(),outfits=new Map(),campusProps=new Map();
 // Track only building actors here. Do not retain Scene, zone or actor
 // objects through the caches. Several rooms may share an outfit or pose.
 function claim(entry,actor){
  if(actor.building)(entry.rooms??=new Set()).add(actor.building);
  return entry
 }
 let activeId,warmingId;
 function releaseRooms(active,loading){
  if(active===activeId&&loading===warmingId)return;
  activeId=active;warmingId=loading;
  // A pose can be shared between the current scene and a second scene
  // still being assembled. Keep it until both stop using it.
  function unused(item){
   if(!item.rooms)return false;
   for(const id of item.rooms)if(id!==active&&id!==loading)item.rooms.delete(id);
   return !item.rooms.size
  }
  for(const [key,model] of visitors)if(unused(model)){
   model.dispose();visitors.delete(key)
  }
  for(const [key,item] of outfits)if(unused(item)){
   for(const vbo of item.steps)g.deleteBuffer(vbo);
   outfits.delete(key)
  }
  if(!active&&!loading)for(const [key,model] of campusProps)if(indoorProp(key)&&!model.outdoor){
   model.dispose();campusProps.delete(key)
  }
 }
 const indoorProp=key=>key.startsWith('hair/')||key==='lenses';
 // Count packed buffers on demand. Texture storage, driver overhead and
 // JS rig bookkeeping are outside these numbers.
 Object.defineProperty(stats,'roomAvatars',{get(){
  let gpu=0,cpu=0,shapes=0,bodies=0,props=0;
  const buildings=new Set();
  for(const item of outfits.values())if(item.rooms){
   shapes++;cpu+=item.bytes.byteLength;
   gpu+=item.steps.length*item.bytes.byteLength/20*12;
   for(const site of item.rooms)buildings.add(site)
  }
  for(const model of visitors.values())if(model.rooms){bodies++;gpu+=model.count*20}
  for(const [key,model] of campusProps)if(indoorProp(key)&&!model.outdoor){props++;gpu+=model.count*20}
  return {gpu,cpu,shapes,bodies,props,buildings:[...buildings]};
 }});
 // Body geometry and palette buffers are shared. Cache the hairstyle
 // separately so changing jackets or standing up never rebuilds the hair.
 function hairstyle(r){return (r.kind==='student'||r.kind==='giver')&&r.activity!=='serve'&&r.hair}
 function propMesh(kind,r){
  if(!campusProps.has(kind))campusProps.set(kind,upload(kind.startsWith('hair/')?
   window.SJTUInteriors.hairMesh(Mesh,kind.slice(5)):kind==='lenses'?
   window.SJTUInteriors.lenses(Mesh):window.makeCampusProp(Mesh,kind),false,true));
  const prop=campusProps.get(kind);
  // A contact may borrow the same hairstyle as a reader. Keep a single
  // copy until the outdoor crowd leaves, even when its room streams out.
  if(r?.kind==='giver')prop.outdoor=true;
  return prop
 }
 function umbrellaMesh(variant){
  const key='canopy/'+variant;
  if(!campusProps.has(key)){
   const model=upload(window.makeRainGear(Mesh,variant,false),false,true);
   const folded=window.makeRainGear(Mesh,variant,true);
   if(model.count*20!==folded.byteLength)throw Error('Canopy vertex layout');
   const vbo=g.createBuffer(),dispose=model.dispose;
   g.bindVertexArray(model.vao);g.bindBuffer(B,vbo);g.bufferData(B,folded,g.STATIC_DRAW);
   g.enableVertexAttribArray(5);g.vertexAttribPointer(5,3,g.BYTE,true,20,12);
   g.enableVertexAttribArray(6);g.vertexAttribPointer(6,3,g.FLOAT,false,20,0);
   g.bindVertexArray(null);
   model.dispose=()=>{g.deleteBuffer(vbo);dispose()};
   campusProps.set(key,model);
  }
  return campusProps.get(key)
 }
 function fallenMesh(r,color){
  const key='down'+(r.color||r.id);
  if(!visitors.has(key)){
   const {bytes,animate}=window.makeFall(Mesh,color,r.id,!r.kind||r.kind==='elite',r.kind==='elite'?r.jacket:undefined);
   const model=upload(bytes,false,true);
   model.animate=animate;visitors.set(key,model)
  }
  const model=visitors.get(key),frame=model.animate(r.fall);
  if(frame){g.bindBuffer(B,model.vbo);g.bufferSubData(B,0,frame)}
  return model
 }
 function contactMesh(r){
  const key='owner/'+r.quest+(r.umbrella!=null?'/rain':'');
  if(!visitors.has(key)){
   const {bytes,offset,animate}=window.makeContact(Mesh,r);
   const model=upload(bytes,false,true);
   model.offset=offset;model.animate=animate;visitors.set(key,model)
  }
  const model=visitors.get(key),arm=model.animate(r.reply,r.thanks);
  if(arm){g.bindBuffer(B,model.vbo);g.bufferSubData(B,model.offset,arm)}
  return model
 }
 function retrievingMesh(r,color){
  const key='grip/'+r.activity+'/'+r.jacket+'/'+color+'/'+r.id%20;
  if(!visitors.has(key)){
   const {bytes,offset,animate}=window.makeRetrieve(Mesh,color,r.id,r.activity==='read',r.jacket,
     r.activity==='lounge'||r.activity==='course'?r.activity:null,!!hairstyle(r));
   const model=upload(bytes,false,true);
   model.offset=offset;model.animate=animate;visitors.set(key,model)
  }
  const model=claim(visitors.get(key),r);
  if(model.lastPose!==r.retrieve){
   g.bindBuffer(B,model.vbo);
   g.bufferSubData(B,model.offset,model.animate(r.retrieve));
   model.lastPose=r.retrieve
  }
  return model
 }
 const neckPivot=[0,0],ribRig=new Float32Array(11);
 function drawCanopy(u,variant,amount,grip,contact){
  // Contacts greet with the right hand. Mirror the pole into the left,
  // around the same grip point as the reflected knuckles and thumb.
  window.rainCanopy.rig(ribRig,amount,contact?.082:grip?.side,grip?.forward,!!grip,grip);
  g.uniformMatrix3fv(u.rainAxes,false,ribRig,0,9);
  g.uniform3f(u.ribFold,ribRig[9],ribRig[10],1);
  draw(umbrellaMesh(variant));
  if(grip){
   if(!campusProps.has('rainHand'))campusProps.set('rainHand',upload(window.SJTUInteriors.rainHand(Mesh),false,true));
   g.uniform3f(u.ribFold,0,0,1);
   draw(campusProps.get('rainHand'));
  }
  g.uniform3f(u.ribFold,0,0,0)
 }
 function visitorYaw(r){return r.yaw+.56*r.fall*r.fall*(3-2*r.fall)}
 // One pair of stride buffers per outfit. The colour variations use the
 // same vertex order, so changing a player's colours only copies packed RGB.
 function visitorOutfit(r,riding,color){
  const item=r.play&&[2,3].includes(r.slot)?r.slot:1;
  // Commuting students keep their classroom outfit (no extra backpack)
  // while their free right hand follows the canopy handle.
  const rainPose=r.umbrella!=null&&(r.activity==='classWalk'?'classRain':'rain');
  const elite=r.kind==='elite';
  const campus=!elite&&(rainPose||r.activity||(r.studying?'study':r.swing>0?'strike':r.kind==='bike'&&!riding?'push':!!r.kind));
  const jacket=elite&&r.raise?'eliteAim':r.jacket||'hood';
  const styled=!!hairstyle(r);
  const shape=[riding,r.play,item,campus,jacket,styled,!!r.building].join();
  let outfit=outfits.get(shape);
  if(!outfit){
   outfit={color,riding,active:r.play,slot:r.id,item,campus,jacket,styled,shape,steps:[]};
   outfit.bytes=window.makeVisitor(Mesh,color,0,riding,r.play,r.id,item,null,outfit,campus,jacket,styled);
   outfits.set(shape,outfit)
  }
  return claim(outfit,r)
 }
 function addPose(outfit){
  const {color,riding,active,slot,item,campus,jacket,styled}=outfit;
  const count=outfit.bytes.length/20;
  const side=outfit.steps.length?1:-1;
  const bytes=window.makeVisitor(Mesh,color,side,riding,active,slot,item,null,null,campus,jacket,styled);
  const source=new Float32Array(bytes.buffer),xyz=new Float32Array(count*3);
  for(let i=0;i<count;i++){
   xyz[3*i]=source[5*i];xyz[3*i+1]=source[5*i+1];xyz[3*i+2]=source[5*i+2]
  }
  const buffer=g.createBuffer();
  g.bindBuffer(B,buffer);g.bufferData(B,xyz,g.STATIC_DRAW);
  outfit.steps.push(buffer);
 }
 function visitorMesh(r,riding,gait,color){
  const outfit=visitorOutfit(r,riding,color);
  // Indoors two readers can share a jacket colour and differ in skin
  // or brows. The palette repeats after lcm(4, 5) slots.
  const key=outfit.shape+','+(r.color||r.id)+(r.attention?','+r.id%20:'');
  if(!visitors.has(key)){
   const bytes=outfit.bytes.slice(),palette=window.visitorPalette(color,r.play,r.id,r.kind==='elite');
   for(const [start,end,index] of outfit.runs){
    const [red,green,blue]=palette[index];
    for(let j=start;j<end;j+=20){bytes[j]=red;bytes[j+1]=green;bytes[j+2]=blue}
   }
   visitors.set(key,upload(bytes,false,true))
  }
  const model=claim(visitors.get(key),r);
  if(gait&&!model.steps){
   while(outfit.steps.length<2)addPose(outfit)
   g.bindVertexArray(model.vao);
   outfit.steps.forEach((buffer,i)=>{
    g.bindBuffer(B,buffer);g.enableVertexAttribArray(5+i);g.vertexAttribPointer(5+i,3,g.FLOAT,false,0,0)
   });
   model.steps=true;g.bindVertexArray(null)
  }
  return model
 }
 // Prepare one pose at a time. Loading a building should never require
 // creating a crowd and a 3D occlusion field on the very same frame.
 let stageQuality=0;
 function stageBuilding(site,until){
  if(!interiors.stage(site,stageQuality,until))return false;
  site.nextActor??=0;
  while(site.nextActor<site.people.length){
   if(performance.now()>=until)return false;
   const r=window.SJTUInteriors.people.activity(site.people[site.nextActor]);
   const outfit=visitorOutfit(r,false,r.color);
   while(outfit.steps.length<2){
    if(performance.now()>=until)return false;
    addPose(outfit)
   }
   if(performance.now()>=until)return false;
   visitorMesh(r,false,true,r.color);
   if(hairstyle(r)){
    if(performance.now()>=until)return false;
    propMesh('hair/'+r.hair);
    if(r.hair==='glasses')propMesh('lenses')
   }
   site.nextActor++
  }
  return true
 }
 // Dynamic contact shadows are independent of the cached campus shadow map.
 function shadowPatch(){
  return program(base+`
   uniform vec3 origin;
   out vec2 offset;
   void main(){
    offset=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*5.;
    vec3 d=origin+vec3(offset,0.)-eye;
    float z=dot(d,frontV);
    gl_Position=vec4(dot(d,rightV)/proj.x,dot(d,upV)/proj.y,z-2.*nearClip,z);
   }`,base+`
   in vec2 offset;
   uniform vec2 feet;
   uniform vec3 fallen,localShade[2];
   out vec4 col;
   float lampShadow(vec3 a){
    if(a.z<=0.)return 0.;
    float t=clamp(dot(offset,a.xy)/max(.001,dot(a.xy,a.xy)),0.,1.);
    float spread=.118+.159*smoothstep(.07,.51,t);
    float penumbra=.13+.175*t;
    float dist=length(offset-t*a.xy);
    return a.z*(1.-smoothstep(spread*.42,spread+penumbra,dist))*(1.-.39*t);
   }
   void main(){
    vec2 end=-sun.xy*min(2.,1.55/max(sun.z,.15));
    float t=clamp(dot(offset,end)/max(.001,dot(end,end)),0.,1.);
    float spread=mix(.14,.31,smoothstep(.03,.42,t));
    float projected=1.-smoothstep(spread*.55,spread+.14,length(offset-t*end));
    float contact=min(length(offset-feet),length(offset+feet));
    float shade=.46*(1.-smoothstep(.045,.28,contact))+.16*(1.-smoothstep(.1,.65,length(offset)));
    float standing=shade+.32*projected*(1.-night)*(1.-rain);
    standing+=lampShadow(localShade[0])+lampShadow(localShade[1]);
    float along=dot(offset,fallen.xy);
    float across=length(offset-along*fallen.xy);
    float body=length(vec2(along,across*2.45));
    float floorShade=.54*(1.-smoothstep(.4,1.18,body));
    floorShade+=.27*(1.-smoothstep(.12,.78,length(vec2((along+.39)*2.6,across))));
    col=vec4(.032,.055,.092,min(.7,mix(standing,floorShade,fallen.z)));
   }`)
 }
 function healthBar(){
  // Screen-sized quads still respect the campus depth buffer.
  return program(base+`
   uniform vec3 anchor;
   uniform vec2 size;
   out vec2 uv;
   void main(){
    uv=vec2(gl_VertexID&1,gl_VertexID>>1);
    vec3 d=anchor-eye;
    float z=dot(d,frontV);
    vec2 pos=vec2(dot(d,rightV),dot(d,upV))/proj;
    gl_Position=vec4(pos+(uv-.5)*size*z,z-2.*nearClip,z);
   }`,base+`
   in vec2 uv;
   uniform vec3 health;
   out vec4 col;
   void main(){
    vec2 edge=min(uv,1.-uv);
    vec3 c=health.y>.5?vec3(.35,.81,1.):health.x<=.25?vec3(.98,.3,.24):
     health.z>.5?vec3(1.,.64,.20):vec3(.24,.89,.63);
    col=vec4(edge.x>.025&&edge.y>.2&&uv.x<.025+.95*health.x?c:vec3(.06,.13,.17),1.);
   }`)
 }
 const interiors=window.SJTUInteriors.createRenderer(g,base,compile,stats,atmosphere+skylineGLSL);
 const closeLens=window.SJTUInteriors.closeLens(g,compile,stats);
 function render(state){
  frame++;
  const {camera:{x,y,z,yaw,pitch,fov},player,time,rain,mode}=state;
  const carModel=sedan?.gpu||sedan?.lod?.gpu||basicSedan;
  let q=({high:2,mid:1,low:0,auto:mobile||software?0:1})[state.quality]??1;
  if(state.quality==='auto'&&!state.renderScale){
   if(stats.initialReady||stats.complete){
    if(state.dt>0&&!document.hidden)timing.push(state.dt);
    // Shed work promptly on sustained slow frames. Recover more slowly to
    // avoid reallocating the drawing buffer around a single dropped frame.
    if(timing.length>=24){
     const slow=timing.filter(t=>t>.024).length;
     if(slow>=15){
      scale=Math.max(.64,scale-(timing.filter(t=>t>.04).length>=12?.16:.08));
      timing=[];
     }else if(timing.length>=120||slow>=6){
      if(timing.length>=120&&slow<6)scale=Math.min(1,scale+.04);
      timing=[]
     }
    }
   }
  }else{scale=1;timing=[]}
  const budget=scale<.83;
  surfaceFilter(budget?0:q);stats.anisotropy=anisotropy;
  state.viewScale=scale;
  const dpr=Number.isFinite(state.renderScale)&&state.renderScale>0?state.renderScale:Math.min(devicePixelRatio,[1,1.35,2][q])*[software?.64:.77,1,1][q]*scale;
  const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const [a,b,c,amber,night]=sunTable[time]||sunTable['晨光'],sun=unit([a,b,c]);
  const eye=[x,y,z],front=[sin(yaw)*cos(pitch),cos(yaw)*cos(pitch),sin(pitch)],right=[cos(yaw),-sin(yaw),0],up=cross(right,front);
  const fy=Math.tan(fov/2),fx=w/h*fy,dx=hypot(1,fx),dy=hypot(1,fy);
  const far=Math.min(5400,(software?[280,590,850]:[500,800,1350])[q]*(budget?.78:1)+Math.max(0,z-10)*4);
  let span=Math.min(2400,Math.max(91,Math.pow(2,Math.ceil(Math.log2(Math.max(1,z)*1.7)))));
  // The two gateways have raised pools above paved courtyards. Mirror about
  // the closest pool surface so the pavement does not fill its reflection.
  stageQuality=q;
  if(state.interiors)state.interiors.stage=stageBuilding;
  const building=state.interiors?.scene;
  releaseRooms(building?.site.id,state.interiors?.pending?.site.id);
  const interior=building&&hypot(x-building.site.center.x,y-building.site.center.y,z)<building.site.radius+(building.site.drawMargin??41)?building:null;
  const board=q===2&&!budget&&interior?.boardMirror?.(eye,front,fx,fy);
  const backdrop=closeLens.prepare(interior,w,h,budget?0:q);
  const polished=interior?.inside&&q>0&&!budget?interior.mirrorLevel?.(interior.viewer):0;
  const wet=rain&&!board&&interior&&q>0&&!budget?interior.wetLevel?.(interior.viewer):0;
  const interiorMirror=polished||wet;
  const mirrorPlane=interiorMirror||(hypot(x-1032,y+46.5)<110 ? .125:hypot(x-1301.51,y-636.25)<60 ? .307 : 0);
  // One planar target. Polished floors, rain and raised pools keep priority.
  const pane=board||(!rain&&!mirrorPlane&&q===2&&!budget&&interior?.glassMirror?.(eye,front));
  let nx=0,ny=0,nz=1,offset=mirrorPlane;
  if(pane){
   const {c,s,origin}=interior.site;
   nx=c*pane[0]-s*pane[1];ny=s*pane[0]+c*pane[1];
   nz=0;offset=nx*origin[0]+ny*origin[1]+pane[2];
  }
  const activeMirror=interiorMirror||pane||(!budget&&q>0&&!!interior?.lotus?.pond);
  stats.glassReflection=!board&&pane?pane[3]:0;
  stats.boardReflection=board?board[3]:0;
  let water=!!rain||mirrorPlane>0||!!pane;
  const visible=(X,Y,Z,R)=>{
   let u=X-x,v=Y-y,p=Z-z,d=u*front[0]+v*front[1]+p*front[2];
   return d>-R&&Math.abs(u*right[0]+v*right[1])<d*fx+dx*R&&Math.abs(u*up[0]+v*up[1]+p*up[2])<d*fy+dy*R;
  };
  const mirrored=(X,Y,Z,R)=>{
   const d=nx*X+ny*Y+nz*Z-offset;
   return d>-R&&visible(X-2*d*nx,Y-2*d*ny,Z-2*d*nz,R);
  };
  const interiorVisible=activeMirror?(u,v,h,r)=>visible(u,v,h,r)||mirrored(u,v,h,r):visible;
  interiors.prepare(building,eye,interiorVisible,q,!!interior);
  function drawSkins(mesh){
   for(const skin of mesh.skins||[]){
    const geometry=skin.site===interior?.site?skin.open:skin.closed;
    if(geometry)draw(geometry)
   }
  }
  const pending=[];
  for(let t of tiles){
   t.d=hypot(x-t.x,y-t.y)-t.r;t.show=t.d<far&&visible(t.x,t.y,19,t.r+45);
   if(t.show||t.d<span*1.55+95||t.d<far*.45){
    t.last=frame;
    if(t.gpu)continue;
    // Load the small first pass only once. A failed preview falls through
    // to the full mesh. A failed detail transfer leaves the preview visible.
    const next=t.base&&!t.base.gpu&&!t.base.error?t.base:t;
    next.d=t.d;next.show=t.show;
    if(!next.loading&&!next.error)pending.push(next);
   }else if(frame-(t.last||0)>450){
    for(const part of [t,t.base])if(part?.gpu){part.gpu.dispose();part.gpu=null;version++}
   }
  }
  // Put missing scenery ahead of refinements. Prioritize the player's
  // surroundings over high-detail models behind the camera.
  const priority=t=>(t.base?.gpu?450:0)+t.d-(t.show?250:0);
  pending.sort((a,b)=>priority(a)-priority(b));
  if(staged&&!stats.initialReady){
   // Only block entry on the local neighborhood and shared scene assets.
   const waiting=tiles.filter(t=>t.d<90&&!t.gpu&&!t.base?.gpu&&!t.error);
   const left=waiting.length+assets.filter(a=>!(a.lod||a).gpu&&!(a.lod||a).error).length;
   stats.initialTotal=Math.max(stats.initialTotal||0,left);
   stats.initialReady=!left;
   const fraction=1-left/Math.max(1,stats.initialTotal);
   const meter=document.getElementById('bar');
   if(meter)meter.value=fraction;
   progress('正在加载附近的场景 · '+Math.round(fraction*100)+'%');
   if(left){
    // Reserve bandwidth for the area around the starting point.
    for(let i=pending.length-1;i>=0;i--)if(pending[i].d>=90||pending[i].base?.gpu)pending.splice(i,1)
   }else{
    for(const a of assets)if(a.lod)load(a)
   }
  }
  requested=pending.length+active;
  loadQueue=pending;pump();
  if(frame===1)interiors.warmup(shade.tex,q>0?baseMirror.fbo:null,grainTex);
  // Initial uploads can saturate software rasterizers. Avoid queuing partial passes.
  if((staged?!stats.initialReady:software&&requested&&!stats.complete)){
   Object.assign(stats,{frame,requested,active,downloaded,width:w,height:h});return
  }
  if(!requested)stats.complete=true;
  if(!active)bakeTrees();
  if(!water&&q>0&&z<80){
   for(const t of data.areas||[])if(t.kind==='water'&&t.points.some(p=>hypot(p[0]-x,p[1]-y)<240)){water=true;break}
  }
  const reflect=water&&q>0&&z<80&&!budget;
  // Small, sharp mullions are particularly visible on sloping glass
  // reflections. Keep the existing mobile and general-purpose target.
  // The optional wide target is shared by all glass panels and is
  // allocated at most once, only if a high-detail pass is requested.
  const crisp=reflect&&q===2&&!mobile&&!software&&w>=960&&w>h&&
    (board||polished&&polished===interior.glassPlane);
  const mirror=crisp?(glassBuffer??=target(1152,false,1,704)):baseMirror;
  stats.mirrorWidth=reflect?mirror.size:0;
  stats.mirrorHeight=reflect?mirror.height:0;
  stats.glassBytes=glassBuffer?glassBuffer.size*glassBuffer.height*8:0;
  const detail=flip=>flip?2.15:[1.42,1,.7][q]/scale;
  const limits=[Infinity,1300,350,115];
  let tileTriangles=0;
  // Each batch is contained by its sphere. Mirror the centre for the water
  // pass, and combine consecutive visible batches into one draw call.
  function drawTile(t,shadow,flip){
   const mesh=t.gpu||t.base.gpu;
   drawSkins(mesh);
   g.bindVertexArray(mesh.vao);
   const factor=detail(flip);
   if(!mesh.cells||shadow){
    const dist=Math.hypot(Math.max(t.d,0),Math.max(0,z-45))*factor;
    const counts=mesh.counts||(t.gpu?t.counts:null);
    const count=counts&&dist>115?counts[dist>1300?0:dist>350?1:2]:mesh.count;
    g.drawArrays(g.TRIANGLES,0,count);tileTriangles+=count/3;return
   }
   let start=0,end=0;
   for(const cell of mesh.cells){
    const {x:X,y:Y,z:Z,r,band}=cell;
    if(!(flip?mirrored:visible)(X,Y,Z,r))continue;
    if(band&&q!==2){
     const range=limits[band]/factor+r;
     if((x-X)**2+(y-Y)**2+(z-Z)**2>range*range)continue
    }else if(band&&Math.hypot(Math.max(t.d,0),Math.max(0,z-45))*factor>limits[band])continue;
    if(end!==cell.start){
     if(end>start)g.drawArrays(g.TRIANGLES,start,end-start);
     start=cell.start
    }
    end=cell.start+cell.count;tileTriangles+=cell.count/3
   }
   if(end>start)g.drawArrays(g.TRIANGLES,start,end-start)
  }
  const useYard=yard.active(state);
  let next=[span,time,version,q,!!rain,useYard,interior?.site.id,interior?.revision].join('/');
  function uniforms(shader,flip){
   const {p,u}=shader;g.useProgram(p);
   const vec=(name,v)=>{
    if(!u[name])return;
    const d=flip?2*(nx*v[0]+ny*v[1]+nz*v[2]-(name==='eye'?offset:0)):0;
    g.uniform3f(u[name],v[0]-nx*d,v[1]-ny*d,v[2]-nz*d);
   };
   vec('eye',eye);vec('frontV',front);vec('rightV',right);vec('upV',up);
   if(u.sun)g.uniform3fv(u.sun,sun);
   if(u.yardCount){
    const pier=night&&interior?.pierLights;
    const count=pier?pier.length/4:night&&useYard?yard.collect(x,y):0;
    g.uniform1i(u.yardCount,count);
    if(count)g.uniform4fv(u['yardHeads[0]'],pier||yard.sources,0,count*4);
   }
   if(u.signCenter){
    const light=interior?.site.sign;
    if(light&&(night||rain)){
     const [x,y,z,halfWidth,radius,intensity]=light,site=interior.site;
     const center=site.world(x,y,z);
     g.uniform4f(u.signCenter,center.x,center.y,z,halfWidth);
     g.uniform4f(u.signRail,site.c,site.s,1/(radius*radius),intensity*(night+.22*rain))
    }else g.uniform4f(u.signCenter,0,0,0,0);
   }
   if(u.competition)g.uniform1f(u.competition,+!!state.pulse);
   if(u.proj)g.uniform2f(u.proj,fx,fy);
   if(u.lightMatrix)g.uniformMatrix4fv(u.lightMatrix,false,lightMatrix);
   for(let [k,v] of Object.entries({tick:state.elapsed||0,quality:q,amber,night,rain:+!!rain,nearClip:interior?.closeHands?.034:Math.max(.12,Math.min(12,(z-85)*.03))}))if(u[k])g.uniform1f(u[k],v);
   if(u.buildingShade){
    g.uniform1i(u.buildingShade,0);
    g.uniform2f(u.shadowTexel,1/shade.size,2*span/shade.size);
   }
   if(u.skyline)g.uniform1i(u.skyline,5);
   if(shader===compact||shader===main){
    g.uniform1i(u.grainMap,4);
    if(interior?.awningLights&&(rain||night)){
     const {origin,c,s}=interior.site;
     g.uniform4f(u.awningFrame,origin[0],origin[1],c,s);
     g.uniform4fv(u['awningLights[0]']||u.awningLights,interior.awningLights);
    }else g.uniform4f(u.awningFrame,0,0,0,0);
    if(mode==='car'){
     g.uniform4f(u.carBase,player.x,player.y,player.z,1);
     g.uniform3f(u.carHeading,sin(player.yaw),cos(player.yaw),+!!state.drive?.braking);
    }else g.uniform4f(u.carBase,0,0,0,0)
   }
   if(shader===compact){
    g.uniform1i(u.shadow,0);g.uniform1i(u.lighting,2)
   }
   if(u.reflected){
    g.uniform1i(u.reflected,1);
    g.uniform1f(u.reflectionPlane,mirrorPlane);
    if(pane)g.uniform4fv(u.pane,pane);else g.uniform4f(u.pane,0,0,0,0);
    g.uniform1i(u.reflectionPass,flip?1:reflect?(board?4:pane?3:interiorMirror?2:0):0);
    g.uniform2f(u.resolution,backdrop?.size||w,backdrop?.height||h);
   }
   if(shader===main){
    g.uniform2f(u.texel,1/shade.size,2*span/shade.size);
    g.uniform2f(u.resolution,backdrop?.size||w,backdrop?.height||h);
    g.uniform4f(u.mirrorClip,nx,ny,nz,pane?offset+.184:Math.max(.06,mirrorPlane+.012));
    g.uniform1i(u.reflectMode,flip?1:reflect&&!polished&&!pane?2:0);
    g.uniform1i(u.shadow,0);g.uniform1i(u.lake,1);g.uniform1i(u.lighting,2);
   }
  }
  const gear=state.interiors?.rainGear;
  let roofX=0,roofY=0,roofZ=0,roofR=0;
  function drawArm(u,c,s){
   const chain=window.SJTUInteriors.rainArm(gear,ribRig);
   function segment(key,top,origin,matrix){
    if(!campusProps.has(key))campusProps.set(key,upload(window.SJTUInteriors.rainSleeve(Mesh,top),false,true));
    const [dx,dy,dz]=origin;
    g.vertexAttrib4f(3,x+c*dx+s*dy,y+c*dy-s*dx,z+dz,1);
    g.uniformMatrix3fv(u.rainAxes,false,matrix);
    draw(campusProps.get(key));
   }
   g.uniform3f(u.ribFold,0,0,1);
   segment('upperSleeve',true,chain.shoulder,chain.up);
   segment('lowerSleeve',false,chain.elbow,chain.low);
   g.uniform3f(u.ribFold,0,0,0)
  }
  const friends=[],students=interior?.avatars;
  if((outfits.size||visitors.size||campusProps.size)&&!state.room?.others.size&&!state.npcs?.length&&!building&&!state.interiors?.pending&&!gear?.held){
   for(const outfit of outfits.values())for(const buffer of outfit.steps||[])g.deleteBuffer(buffer);
   for(const model of visitors.values())model.dispose();
   for(const model of campusProps.values())model.dispose();
   visitors.clear();outfits.clear();campusProps.clear()
  }
  if(state.room)for(const r of state.room.others.values()){
   if(r.mode==='car'&&r.play!==!!state.pulse)continue;
   if(hypot(r.x-x,r.y-y,r.z-z)<150&&visible(r.x,r.y,r.z+1,3))friends.push(r)
  }
  for(const a of state.npcs||[]){
   if(hypot(a.x-x,a.y-y,a.z-z)<134&&interiorVisible(a.x,a.y,a.z+1,2))friends.push(a)
  }
  for(const a of students||[]){
   if(!a.hidden&&hypot(a.x-x,a.y-y,a.z-z)<49&&interiorVisible(a.x,a.y,a.z+.82,1.32))friends.push(a)
  }
  for(const r of friends)if(r.kind==='giver'){
   r.umbrella=rain&&r.canopy!=null?0:null;
  }else if(r.kind==='student'){
   r.umbrella=null;
   if(!rain||r.indoor||r.studying||(r.activity&&r.activity!=='classWalk')||r.swing>0||!r.hp||r.mode!=='walk')continue;
   const outside=interior?.site.exposure(r.x,r.y,r.z+1.8)??Infinity;
   if(outside< -1.19&&!r.underpass)continue;
   const fold=Math.max(0,Math.min(1,(1.571-outside)/.954));
   r.umbrella=fold*fold*(3-2*fold);
  }
  function drawDrops(){
   for(const d of state.world?.drops||[]){
    if(hypot(d.x-x,d.y-y)>70||!visible(d.x,d.y,d.z+.5,1.5))continue;
    g.vertexAttrib2f(4,.8,.6);
    g.vertexAttrib4f(3,d.x,d.y,d.z+.012,1);
    draw(d.kind==='bike'?bike:propMesh('lostUmbrella'))
   }
  }
  function drawCar(pose){
   // The mesh points along local +X. A player at yaw zero faces world +Y.
   carPose.set([pose.x,pose.y,pose.z+.004,1,sin(pose.yaw),cos(pose.yaw)]);
   g.bindVertexArray(carModel.vao);g.bindBuffer(B,instances);
   g.bufferData(B,carPose,g.STREAM_DRAW);
   g.drawArraysInstanced(g.TRIANGLES,0,carModel.count,1);
  }
  const parked=(state.cars||[]).filter(car=>car.play===!!state.pulse&&car.hp&&car.driver==null&&
   hypot(car.x-x,car.y-y,car.z-z)<150&&visible(car.x,car.y,car.z+1,3));
  function drawParked(picker){
   for(const car of parked){
    if(picker)g.uniform1i(picker.u.visitorId,car.id+17);
    drawCar(car);
   }
   if(picker)g.uniform1i(picker.u.visitorId,0)
  }
  function drawFriends(picker,flip=false){
   for(const r of friends){
    if(flip&&(!mirrored(r.x,r.y,r.z+1,2)||hypot(x-r.x,y-r.y)>28))continue;
    if(!flip&&!visible(r.x,r.y,r.z+1,3))continue;
    const riding=r.mode==='bike';
    if(picker){
     if((!r.kind&&!r.play)||!r.hp||r.safe)continue;
     g.uniform1i(picker.u.visitorId,r.id+1)
    }
    if(r.mode==='car'){
     drawCar(r);
     continue
    }
    const yaw=visitorYaw(r),color=r.color||state.room.colors[r.id];
    g.vertexAttrib2f(4,cos(yaw),-sin(yaw));
    if(riding||r.kind==='bike'&&r.hp){
     const offset=riding?0:.53;
     g.vertexAttrib4f(3,r.x+offset*cos(yaw),r.y-offset*sin(yaw),r.z+(r.kind ? .004 : .04),1);
     draw(bike)
    }
    // Short directional recoil and a forward lunge leave the grounded
    // simulation pose untouched. The pick pass uses the same transform.
    const strike=r.swing>0?sin(r.swing*10.13):0;
    const recoil=r.recoil>0?.079*sin(r.recoil*14.96):0;
    const motion=r.kind ? .18*strike-.14*sin(r.flinch*16.5)-recoil : 0;
    const height=r.kind==='giver'?r.scale:r.attention||r.studying||r.activity ? 1 : r.kind==='student' ? .94+.014*r.variant : 1;
    g.vertexAttrib4f(3,r.x+motion*sin(yaw),r.y+motion*cos(yaw),r.z+.004,height);
    const stride=r.hp&&(r.mode==='walk'||r.kind)&&r.stride>.015?sin(r.step)*r.stride:0;
    const step=r.rise!=null?r.rise*2-1:r.pen?r.pen.step:r.retrieve?0:r.raise||strike||stride;
    const u=(picker||(q===0?compact:main)).u;
    const [headY,neckZ]=window.visitorNeck(neckPivot,r,step);
    if(r.indoor&&!picker){
     const lit=r.lamp*(1-(r.dimmer||0)*(1-night)*(1-.68*rain));
     g.uniform4f(u.studyLight,lit+.01,r.sky,r.windowX,r.windowY);
    }
    const suited=r.kind==='elite'&&r.hp&&!picker;
    if(suited){
     // Use the same skin and iris shader as students, with a steady
     // sight line while aiming. The frames stay on the bridge of the nose.
     const eye=1.585+.027*(r.raise?0:Math.abs(stride));
     const blink=r.raise?0:Math.max(0,1-Math.abs((r.elapsed||0)%3.82-2.36)/.084);
     g.uniform4f(u.glance,0,0,.133,eye-.054);
     g.uniform3f(u.lidSkin,219/255,165/255,126/255);
     g.uniform4f(u.focusEye,0,.021,blink,0);g.uniform4f(u.profile,0,0,0,0);
     g.uniform4f(u.expression,.61,0,0,.28);
    }else if(r.attention&&!picker){
     g.uniform4f(u.glance,r.glance,r.tilt,headY,neckZ);
     const skin=window.visitorSkin(r.id);
     g.uniform3f(u.lidSkin,skin[0]/255,skin[1]/255,skin[2]/255);
     g.uniform4f(u.focusEye,r.eyeX,r.eyeY,r.blink,r.focusNear);
     g.uniform4f(u.expression,r.smile,r.sayOpen,r.sayRound,r.brows);
     g.uniform4f(u.profile,.024*(r.id%5-2),.049*(r.id%7-3),.041*((3*r.id)%7-3),.00134*(r.id%6-2.5));
    }
    if(step)g.uniform1f(u.gait,step);
    if(r.pen)g.uniform3f(u.penShift,r.pen.x,r.pen.y,r.pen.lift);
    draw(r.kind==='giver'?contactMesh(r):r.retrieve?retrievingMesh(r,color):r.hp?visitorMesh(r,riding,step,color):fallenMesh(r,color));
    if(step)g.uniform1f(u.gait,0);
    if(r.pen)g.uniform3f(u.penShift,0,0,0);
    if(r.kind&&r.hp){
     if(r.kind==='giver')draw(propMesh('owner/'+r.quest));
     if(r.kind==='student'||r.kind==='giver'){
      if(r.studying||r.attention){
       const shift=(headY-.05)*height;
       g.vertexAttrib4f(3,r.x+shift*sin(yaw),r.y+shift*cos(yaw),r.z+.004+(neckZ-1.569)*height,height)
      }
      if(r.attention&&!picker)g.uniform4f(u.glance,r.glance,r.tilt,-.05,1.569);
      if(hairstyle(r)){
       const style=rain&&r.quest==='umbrella'?'hood':r.hair;
       draw(propMesh('hair/'+style,r));
       if(r.hair==='glasses'&&!picker&&!flip&&hypot(x-r.x,y-r.y)<5){
        g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
        draw(propMesh('lenses',r));
        g.depthMask(true);g.disable(g.BLEND)
       }
      }else if(r.activity!=='serve')draw(propMesh(['ponytail','headset','glasses','cap'][r.variant%4]))
     }else if(r.kind!=='elite')draw(propMesh(r.kind))
    }
    if(suited||r.attention&&!picker){
     g.uniform4f(u.glance,0,0,0,0);
     g.uniform4f(u.focusEye,0,0,0,0);g.uniform3f(u.lidSkin,.82,.62,.48);
     g.uniform4f(u.expression,0,0,0,0);
    }
    if(!picker&&r.umbrella!=null){
     // Restore the hand origin after drawing hair at a moving neck pivot.
     const [gripX,handY,handZ]=window.rainCanopy.grip;
     const contact=r.kind==='giver',handX=contact?-gripX:gripX;
     const c=cos(yaw),s=sin(yaw);
     g.vertexAttrib4f(3,r.x+height*(c*handX+s*handY),r.y+height*(c*handY-s*handX),
       r.z+.004+height*handZ,height);
     drawCanopy(u,contact?r.canopy:r.variant%5,r.umbrella,null,contact);
    }
    if(r.indoor&&!picker)g.uniform4f(u.studyLight,0,0,0,0);
   }
   if(picker)g.uniform1i(picker.u.visitorId,0)
  }
  // Use identical transforms and visibility for depth picking, shadows,
  // reflections and the main pass. A narrow shaft can still cover the reticle.
  function drawLamps(shadow=false,flip=false){
   if(!useYard)return;
   for(const post of yard.posts){
    const {x:X,y:Y,z:Z,c,s}=post;
    if((X-x)**2+(Y-y)**2>164**2||!(shadow||(flip?mirrored:visible)(X,Y,Z+2.98,4.2)))continue;
    g.vertexAttrib4f(3,X,Y,Z,1);g.vertexAttrib2f(4,c,s);draw(solarLamp)
   }
  }
  function scene(shadow=false,flip=false){
   const buffer=shadow?shade:flip?mirror:backdrop;
   g.bindFramebuffer(F,buffer?.fbo||null);
   g.viewport(0,0,buffer?.size||w,buffer?.height||h);
   g.clear(g.DEPTH_BUFFER_BIT|(shadow?0:g.COLOR_BUFFER_BIT));
   g.bindVertexArray(null);
   if(!shadow){
    g.activeTexture(g.TEXTURE0);g.bindTexture(T,shade.tex);
    g.activeTexture(g.TEXTURE1);g.bindTexture(T,flip?null:mirror.tex);
    uniforms(sky,flip);g.drawArrays(g.TRIANGLES,0,3)
   }
   uniforms(shadow?depth:q===0?compact:main,flip);
   g.vertexAttrib4f(3,0,0,0,1);g.vertexAttrib2f(4,1,0);
   if(!shadow&&!flip){g.depthMask(false);draw(field);g.depthMask(true)}
   for(let t of tiles)if((t.gpu||t.base?.gpu)&&(shadow?t.d<span*1.65+95:flip?t.d<275:t.show)){
    drawTile(t,shadow,flip)
   }
   drawLamps(shadow,flip);
   g.vertexAttrib4f(3,0,0,0,1);g.vertexAttrib2f(4,1,0);
   if(flip&&activeMirror&&friends.length)drawFriends(null,true);
   if(!shadow&&!flip){
    let points=state.route||[],hash=JSON.stringify(points);
    if(hash!==lastPath){
     route?.dispose();route=points.length>1?upload(path(points)):null;lastPath=hash
    }
    if(route)draw(route);
    if(friends.length)drawFriends();
    if(state.world)drawDrops();
    if(gear?.held){
     // A world-space grip follows yaw, never pitch. Look up to see the
     // ribs and down to see the hand. Reflections do not get a stray arm.
     const c=cos(yaw),s=sin(yaw);
     const X=x+c*gear.right+s*gear.ahead,Y=y+c*gear.ahead-s*gear.right,Z=z+gear.height;
     g.vertexAttrib2f(4,c,-s);
     g.vertexAttrib4f(3,X,Y,Z,1);
     drawCanopy((q===0?compact:main).u,5,gear.fold,gear);
     roofX=X+(c*ribRig[6]+s*ribRig[7])*.817;
     roofY=Y+(c*ribRig[7]-s*ribRig[6])*.817;
     roofZ=Z+ribRig[8]*.817;roofR=(1-ribRig[9])*.592;
     drawArm((q===0?compact:main).u,c,s);
    }
    if(mode==='bike'){
     g.vertexAttrib4f(3,player.x,player.y,player.z+.04,1);
     g.vertexAttrib2f(4,cos(player.yaw),-sin(player.yaw));draw(bike)
    }
   }
   let ci=0,meshes=0,triangles=0;
   if(!shadow)drawParked();
   if(mode==='car'&&!shadow){
    // Keep this independent of the parked fleet's spatial grid, LOD and
    // instance counts. The mirror pass gets the same wheel and light state.
    const {distance=0,steer=0,braking=false,speed=0}=state.drive||{};
    const u=(q===0?compact:main).u;
    g.uniform4f(u.drive,(distance/.32)%(2*Math.PI),steer,+!!braking,speed<-.01?-1:1);
    drawCar(player);
    g.uniform4f(u.drive,0,0,0,0);
    meshes++;triangles+=carModel.count/3
   }
   const scaleFactor=[.7,1,1.25][q]*(software?.78:1)*scale;
   for(let a of assets){
    a.i=0;if(a.lod)a.lod.i=0;
    const maxRange=a.lod?(a.id==='shrub'?200*scaleFactor:far):
      (a.isLarge?390:a.isSmall?54:138)*scaleFactor;
    const reach=Math.min(maxRange,shadow?Math.min(span*1.52+52,390):flip?230:far);
    if(z>maxRange+30&&!a.lod)continue;
    const objBounds=a.gpu||a.lod?.gpu;
    if(!objBounds)continue;
    const {radius,pivot}=objBounds;
    // The old coarse crowns are convex chunks. Avoid them in a walker's
    // view of the apron, switch from the leafy mesh to the baked crown.
    const lakeTree=x>-560&&x<-312&&y>-421&&y<-122&&a.id.startsWith('tree_')&&!shadow&&!flip;
    const detailRadius=(lakeTree?[26,51,84][q]:(flip?10:shadow?20:software?[16,32,58][q]:[32,58,105][q]))*scale;
    const spriteRadius=(a.id.startsWith('tree_')||a.id==='shrub')?detailRadius:(flip?33:software?[31,56,101][q]:[57,96,155][q]);
    const extra=interior?.plants.get(a.id);
    const cells=extra?a.cells.concat(extra):a.cells;
    if(extra){
     const capacity=a.poses.length*6+extra.reduce((n,c)=>n+c.p.length,0);
     for(const t of [a,a.lod])if(t&&t.batch.length<capacity)t.batch=new Float32Array(capacity);
    }
    for(let {cx,cy,p} of cells){
     if((cx-x)**2+(cy-y)**2>(reach+58)**2||(!shadow&&!(flip?mirrored:visible)(cx,cy,5,75)))continue;
     for(let j=0;j<p.length;j+=6){
      const X=p[j],Y=p[j+1],Z=p[j+2],s=p[j+3],co=p[j+4],si=p[j+5];
      const d2=(X-x)**2+(Y-y)**2,zc=Z+pivot*s;
      if(d2>reach*reach||(!shadow&&!(flip?mirrored:visible)(X,Y,zc,radius*s)))continue;
      const dist2=d2+(z-zc)**2;
      if(!shadow&&dist2>maxRange*maxRange)continue;
      if(a.baked&&!shadow&&!flip&&ci+6<=cardData.length&&dist2>(spriteRadius*s)**2){
       cardData[ci++]=X;cardData[ci++]=Y;cardData[ci++]=zc;cardData[ci++]=radius*s;
       cardData[ci++]=a.row;cardData[ci++]=(si<0?-1:1)*(1.+.115*co);continue
      }
      const obj=a.lod?.gpu&&(!a.gpu||dist2>(detailRadius*s)**2)?a.lod:a;
      if(!obj.gpu)continue;
      let arr=obj.batch,i=obj.i;arr[i]=X;arr[i+1]=Y;arr[i+2]=Z;arr[i+3]=s;arr[i+4]=co;arr[i+5]=si;obj.i+=6;
     }
    }
    for(let t of [a,a.lod])if(t?.i){
     g.bindVertexArray(t.gpu.vao);g.bindBuffer(B,instances);g.bufferData(B,t.batch.subarray(0,t.i),g.STREAM_DRAW);
     g.drawArraysInstanced(g.TRIANGLES,0,t.gpu.count,t.i/6);
     meshes+=t.i/6;triangles+=t.gpu.count*t.i/18;
    }
   }
   if(ci){
    uniforms(cards,false);
    g.activeTexture(g.TEXTURE3);g.bindTexture(T,foliage.tex);
    g.uniform1i(cards.u.trees,3);g.uniform1f(cards.u.rows,foliage.size/side);
    g.bindVertexArray(cardVAO);g.bindBuffer(B,instances);g.bufferData(B,cardData.subarray(0,ci),g.STREAM_DRAW);
    g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,ci/6)
   }
   if(shadow)interiors.shadow();
   if(flip&&activeMirror)interiors.draw(uniforms,false,true);
   if(!shadow&&!flip)Object.assign(stats,{treeCards:ci/6,meshInstances:meshes,instanceTriangles:triangles+ci/3});
   g.bindVertexArray(null)
  }
  if(!key||(!requested&&next!==key)||hypot(x-center[0],y-center[1])>span*.27){
   key=next;center=[x,y];
   let u=unit(cross([0,0,1],sun)),v=cross(sun,u),origin=[x,y,0],depthExtent=span+160;
   lightMatrix=[];
   for(let i=0;i<3;i++)lightMatrix.push(u[i]/span,v[i]/span,-sun[i]/depthExtent,0);
   lightMatrix.push(-dot(u,origin)/span,-dot(v,origin)/span,dot(sun,origin)/depthExtent,1);
   if(!night&&!rain)scene(true)
  }
  if(reflect)scene(false,true);
  scene();
  interiors.draw(uniforms,false,false,backdrop?-1:0);
  if(state.imprint){
   const hit=state.imprint;state.imprint=null;
   impacts??=window.createImpacts(g,{base,vertex,program,target,cross,unit});
   // Reuse the visible scene batches for a single pixel at the centre.
   // This pass runs only on a click, never for ordinary campus exploration.
   const nearby=picker=>{
    g.vertexAttrib4f(3,0,0,0,1);g.vertexAttrib2f(4,1,0);
    for(const t of tiles)if(t.show&&t.gpu&&t.d<64){draw(t.gpu);drawSkins(t.gpu)}
    for(const a of assets)for(const t of [a,a.lod])if(t?.i&&t.gpu){
     g.bindVertexArray(t.gpu.vao);g.bindBuffer(B,instances);g.bufferData(B,t.batch.subarray(0,t.i),g.STREAM_DRAW);
     g.drawArraysInstanced(g.TRIANGLES,0,t.gpu.count,t.i/6)
    }
    drawLamps();
    g.vertexAttrib4f(3,0,0,0,1);g.vertexAttrib2f(4,1,0);
    interiors.draw(uniforms,true);
    drawParked(picker);
    if(friends.length)drawFriends(picker);
    g.bindVertexArray(null)
   };
   if(impacts.pick(uniforms,nearby,eye,front,state.elapsed,state.world?.tag??state.room?.tag))hit();
   stats.marks=impacts.count
  }
  impacts?.draw(uniforms);
  if(friends.length){
   footprint??=shadowPatch();uniforms(footprint,false);g.bindVertexArray(null);
   g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
   for(const r of friends){
    if(r.mode==='fly'||r.mode==='car'||hypot(x-r.x,y-r.y)>52)continue;
    const X=r.play?.197:.125,Y=(r.play?-.146:0)+.30*sin(r.step)*r.stride;
    g.uniform3f(footprint.u.origin,r.x,r.y,r.z+.018);
    const yaw=visitorYaw(r);
    g.uniform3f(footprint.u.fallen,sin(yaw),cos(yaw),r.fall);
    g.uniform3fv(footprint.u['localShade[0]'],yard.shadows(r,useYard?night:0));
    g.uniform2f(footprint.u.feet,X*cos(r.yaw)+Y*sin(r.yaw),Y*cos(r.yaw)-X*sin(r.yaw));
    g.drawArrays(g.TRIANGLE_STRIP,0,4)
   }
   g.depthMask(true);g.disable(g.BLEND)
  }
  stats.healthBars=0;
  const rounds=state.world?.npcs.rounds,aiming=state.world?.npcs.aiming;
  if(state.pulse&&(state.arena?.effects.length||rounds?.length||aiming)){
   arenaFX??=window.createArenaFX(g,base,program);
   arenaFX(uniforms,state.arena.effects,eye,front,rounds,aiming)
  }
  if(state.pulse&&state.hp&&friends.length&&!state.world){
   bar??=healthBar();uniforms(bar,false);g.bindVertexArray(null);
   for(const r of friends){
    if(!r.play||!r.hp||state.arena.obscures(state.camera,r))continue;
    const d=hypot(r.x-x,r.y-y,r.z-z);
    if(d>55)continue;
    stats.healthBars++;
    const width=Math.max(32,Math.min(86,470/d));
    g.uniform2f(bar.u.size,2*width/canvas.clientWidth,16/canvas.clientHeight);
    g.uniform3f(bar.u.anchor,r.x,r.y,r.z+2.02);
    g.uniform3f(bar.u.health,(r.mode==='car'?r.carHp:r.hp)/100,+r.safe,+(r.mode==='car'));
    g.drawArrays(g.TRIANGLE_STRIP,0,4)
   }
  }
  if(rain){
   uniforms(weather,false);
   const u=weather.u,site=interior?.site,roofs=interior?.shelters||site?.shelters;
   g.uniform4f(u.carriedRoof,roofX,roofY,roofZ,roofR);
   g.uniform1i(u.roofCount,roofs?.count||0);
   if(roofs?.count){
    g.uniform4f(u.rainFrame,site.origin[0],site.origin[1],site.c,site.s);
    g.uniform4fv(u['roofs[0]']||u.roofs,roofs.bounds);
    g.uniform4fv(u['roofShape[0]']||u.roofShape,roofs.shape);
   }
   g.enable(g.BLEND);g.depthMask(false);
   g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
   g.drawArrays(g.TRIANGLES,0,3*(budget||q===0?3584:q===1?8192:16384));
   g.depthMask(true);g.disable(g.BLEND)
  }
  if(backdrop){
   closeLens.resolve(w,h,fy,interior.closeHands?.034:.12);
   interiors.draw(uniforms,false,false,1);
  }
  Object.assign(stats,{frame,requested,active,downloaded,visible:tiles.filter(t=>(t.gpu||t.base?.gpu)&&t.show).length,coarse:tiles.filter(t=>t.base?.gpu&&t.show).length,width:w,height:h,scale,tileTriangles});
 }
 return {render,stats,retry(){
  const urls=failed.splice(0);
  for(const url of urls){
   const t=manifest.get(url);t.error=false;
   if(t.inst)load(t);
  }
 },clearMarks(){impacts?.clear();stats.marks=0}}
};
})();
