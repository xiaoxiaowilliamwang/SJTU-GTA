// Original first-person models. +Z points into the screen.
(()=>{
'use strict';
const vs=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in float material;
uniform mat3 axes;
uniform vec3 offset;
uniform vec2 projection;
out vec3 pos,n,rgb,local;
flat out float type;
void main(){
 pos=offset+axes*(point-vec3(0.,0.,5.));
 n=axes*normal;rgb=paint;type=material;local=point;
 gl_Position=vec4(pos.xy*projection,pos.z-.6,pos.z);
}`;
const fs=`#version 300 es
precision highp float;
in vec3 pos,n,rgb,local;
flat in float type;
uniform float night,flash;
uniform sampler2D decals;
out vec4 outColor;
float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 vec3 u=vec3(1,0,0),v=u.yxz,w=u.zyx;
 return mix(mix(mix(hash(i),hash(i+u),t.x),mix(hash(i+v),hash(i+u+v),t.x),t.y),
            mix(mix(hash(i+w),hash(i+u+w),t.x),mix(hash(i+v+w),hash(i+u+v+w),t.x),t.y),t.z);
}
void main(){
 vec3 N=normalize(n),V=normalize(-pos);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N),L=normalize(vec3(-.49,.81,-.43));
 float sun=max(0.,dot(N,L));
 float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
 float grit=hash(floor(local*162.))-.5;
 float clouds=noise(local*8.2)-.5;
 float ao=.67+.33*smoothstep(-1.1,.4,local.y);
 vec3 ambient=mix(vec3(.45,.432,.408),vec3(.91,.975,1.08),.5+.5*N.y);
 vec3 lit=rgb*(ambient+vec3(.96,.91,.79)*sun*.59)*ao;
 vec3 sky=vec3(.71,.83,1.);
 if(type<1.5){
  // Blackened metal. Thin chamfers pick up more of the worn silver.
  float brushed=noise(local*vec3(56.,75.,2.8))-.5;
  float scuff=smoothstep(.28,.47,brushed+.23*clouds)*(.083+grit*.081);
  float worn=type*(.22+.7*smoothstep(-.24,.47,clouds+grit*.43));
  float haze=.035*grit+.046*clouds+.018*brushed;
  float light=exp(-abs(R.y-.38)*7.)+.48*exp(-abs(R.y-.83)*14.);
  float stripe=pow(max(0.,dot(R,normalize(vec3(.77,.54,.27)))),14.);
  vec3 reflected=mix(vec3(.38,.32,.25),sky,smoothstep(-.27,.24,R.y));
  lit+=reflected*(.05+.07*light+.16*edge+.23*stripe)*(.69+.54*worn+.4*clouds);
  lit+=vec3(.98,.89,.77)*(.22+.3*worn)*pow(max(0.,dot(R,L)),24.);
  lit+=vec3(haze+scuff+worn*.086);
 }else if(type==6.){
  float pores=noise(local*54.)-.5;
  float ridge=clamp(.23+N.y*.39-N.z*.22,0.,1.);
  lit+=vec3(.03+.048*pores+.03*grit+.029*clouds)*ridge+sky*(.065*edge+.026*pow(max(0.,dot(R,L)),8.));
 }else if(type>=4.){
  // The stencil wraps around the local Y axis and stays fixed on the paint.
  float smoke=step(4.5,type);
  float s=atan(local.x,5.-local.z);
  float t=(mix(.352,.451,smoke)-local.y)/mix(.553,.645,smoke);
  vec2 uv=vec2(.5+(s+.658)*.652,t);
  float alpha=texture(decals,vec2(uv.x,(clamp(t,.004,.996)+smoke)*.5)).a;
  if(abs(uv.x-.5)>.5||abs(t-.5)>.5)alpha=0.;
  float stain=noise(local*3.8)-.5;
  float brushed=noise(local*vec3(17.,119.,19.))-.5;
  float chipped=smoothstep(.27,.48,clouds*.66+grit*.52+brushed*.39);
  vec3 stencil=mix(vec3(.84,.74,.42),vec3(.078,.09,.099),smoke);
  vec3 coat=mix(rgb,stencil,alpha*clamp(.88-chipped+grit*.24,0.,1.));
  coat*=1.+.14*stain+.092*clouds+.066*grit;
  coat=mix(coat,vec3(.26,.259,.244),chipped*.75);
  float varnish=pow(max(0.,dot(R,L)),12.);
  float shade=1.-.35*smoothstep(.14,.69,local.x)*(1.-smoothstep(-.1,.44,local.y));
  lit=coat*(ambient+vec3(.91,.85,.72)*sun*.58)*ao*shade;
  lit+=sky*(.095*varnish+.115*edge+.026*brushed+.015*grit)+.02*clouds;
 }else if(type==2.){
  // Tightly woven cloth. Filter the diagonal weave at distance.
  vec2 u=vec2(local.x+.58*local.z,local.y+.71*local.z)*142.;
  float fade=1.-smoothstep(1.2,3.2,max(fwidth(u.x),fwidth(u.y)));
  lit+=.023*sin(u.x)*sin(u.y)*fade+.049*grit+.048*clouds+sky*edge*.08;
 }else{
  lit+=(.055*grit+.032*clouds)+sky*(.062*edge+.04*pow(max(0.,dot(R,L)),7.));
 }
 lit*=mix(vec3(1.),vec3(.47,.56,.69),night);
 lit+=night*vec3(.052,.061,.087)*max(0.,dot(N,normalize(vec3(.63,.5,.67))));
 lit+=flash*vec3(.9,.45,.145)*exp(-.75*max(0.,11.-local.z))*(.4+.6*sun);
 outColor=vec4(max(vec3(.018),lit),1.);
}`;

// Paint groups: blued metal, exposed bevel, cloth, rubber and two stencils.
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const rgb=hex=>[16,8,0].map(k=>((hex>>k)&255)/255);
function model(item){
 const data=[],ink=0x101216,mid=0x282e32,trim=0x373c3c,tone=0x292c29;
 function face(color,kind,points){
  const N=unit(cross(sub(points[1],points[0]),sub(points[2],points[0]))),c=rgb(color);
  for(let i=2;i<points.length;i++)for(const j of [0,i-1,i])
   data.push(...points[j],...N,...c,kind);
 }
 function skin(color,kind,rings){
  face(color,kind,rings[0]);face(color,kind,rings.at(-1));
  for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i];
   for(let j=0;j<a.length;j++){const k=(j+1)%a.length;const bevel=kind===0&&a.length===8&&j%2===1;face(color,bevel?1:kind,[a[j],a[k],b[k],b[j]])}
  }
 }
 // Rows specify depth, centre, full width and height, and corner radius.
 function shell(color,rows,kind=0){
  skin(color,kind,rows.map(([z,x,y,w,h,b=.08])=>{
   const a=w*.5,d=h*.5,r=Math.min(b,a*.92,d*.92);
   return [[-a+r,d],[a-r,d],[a,d-r],[a,r-d],[a-r,-d],[r-a,-d],[-a,r-d],[-a,d-r]].map(([i,j])=>[x+i,y+j,z]);
  }));
 }
 function box(c,x,y,z,w,h,l,b=.06,k=0){
  const e=Math.min(l*.19,b*.38,w*.1,h*.1);
  shell(c,[[z-l/2,x,y,w-2*e,h-2*e,b],[z-l/2+e,x,y,w,h,b],
           [z+l/2-e,x,y,w,h,b],[z+l/2,x,y,w-2*e,h-2*e,b]],k);
 }
 function band(c,p,q,r,s=r,k=0,steps=12){
  const d=unit(sub(q,p)),u=unit(cross(d,Math.abs(d[1])>.96?[1,0,0]:[0,1,0])),v=cross(d,u);
  skin(c,k,[p,q].map((pos,l)=>Array.from({length:steps},(_,i)=>{
   const a=(i+.5)*Math.PI*2/steps;
   return pos.map((t,j)=>t+(l?s:r)*(u[j]*Math.cos(a)+v[j]*Math.sin(a)));
  })));
 }
 function curve(c,path,k=2,n=10){
  for(let i=1;i<path.length;i++)band(c,path[i-1].slice(0,3),path[i].slice(0,3),path[i-1][3],path[i][3],k,n)
 }
 // A single continuous sweep avoids open wedges at the inside of a bent joint.
 function digit(path,palm=false){
  const xyz=path.map(p=>p.slice(0,3));
  const rows=xyz.map((p,i)=>{
   const tangent=unit(sub(xyz[Math.min(i+1,xyz.length-1)],xyz[Math.max(0,i-1)]));
   const a=unit(cross(tangent,palm?[1,0,0]:[0,1,0])),b=cross(a,tangent);
   return Array.from({length:16},(_,j)=>{
    const t=j*Math.PI/8;
    return p.map((v,k)=>v+path[i][3]*(a[k]*Math.cos(t)+b[k]*Math.sin(t)))
   })
  });
  for(let i=1;i<rows.length;i++){
   const A=rows[i-1],B=rows[i];
   for(let j=0;j<16;j++){
    const l=(j+1)%16;
    const overlay=!palm&&(i===3||i===4||i===6||i===7||i===9||i===10)&&j>=5&&j<11;
    face(overlay?0x333731:0x222523,overlay?2:6,[A[j],B[j],B[l],A[l]])
   }
  }
  face(0x202322,3,rows[0]);face(0x202322,3,rows.at(-1))
 }
 // Both arms share the same material palette and stay attached to the model.
 const fabric=0x47463c,rubber=0x1c201f,pad=0x353936;
 if(item>1){
  const smoke=item===3,paint=smoke?0xaea99c:0x535839;
  const highlight=smoke?0xc96d37:0xc0a04a,cloth=0x383d38,leather=0x252824;
  // Smooth a turned profile radially, preserving the creases between courses.
  const profile=smoke?
   [[-.91,.483],[-.83,.564],[-.73,.577],[.694,.577],[.782,.55],[.855,.396]]:
   [[-.82,.318],[-.754,.472],[-.631,.595],[-.48,.685],[-.31,.736],[-.102,.762],
    [.126,.747],[.32,.701],[.449,.638],[.558,.561],[.663,.427],[.709,.309]];
  const rim=(c,y,h,r,k=0,r2=r)=>band(c,[0,y,5],[0,y+h,5],r,r2,k,40);
  const radiusAt=y=>{
   for(let i=1;i<profile.length;i++){
    const [t,r]=profile[i-1],[end,next]=profile[i];
    if(y<=end)return r+(next-r)*Math.max(0,(y-t)/(end-t))
   }
   return profile.at(-1)[1]
  };
  for(let i=1;i<profile.length;i++){
   const [ya,ra]=profile[i-1],[yb,rb]=profile[i],slope=(ra-rb)/(yb-ya);
   for(let j=0;j<48;j++){
    for(const [k,y,r] of [[j,ya,ra],[j,yb,rb],[j+1,yb,rb],[j,ya,ra],[j+1,yb,rb],[j+1,ya,ra]]){
     const a=k*Math.PI/24,x=Math.sin(a),z=-Math.cos(a);
     data.push(r*x,y,5+r*z,...unit([x,slope,z]),...rgb(paint),smoke?5:4)
    }
   }
  }
  function stripe(c,y,h,k=0){rim(c,y,h,radiusAt(y)+.009,k,radiusAt(y+h)+.009)}
  if(smoke){
   for(const y of [-.86,.68]){
    rim(ink,y,.091,.608);rim(0x454547,y+.019,.05,.615,1);
    rim(0x252a2b,y+.079,.025,.597)
   }
   stripe(highlight,.497,.108);stripe(highlight,.435,.028);
   stripe(0x383939,-.474,.1);stripe(highlight,-.354,.056);
   rim(0x595b58,.772,.065,.56,0,.46);
   rim(0x343737,.831,.045,.46,1,.357)
  }else{
   stripe(highlight,.339,.101);stripe(0x292d23,.32,.018);
   stripe(0x282d23,-.376,.06);stripe(0x62654d,-.328,.026,1);
   rim(0x393d32,.606,.079,.523,0,.42);
   rim(0x64644f,.64,.022,.491,1,.462);
   rim(ink,-.849,.057,.399)
  }
  // Asymmetric faceted crown, inlaid enamel stripe and inset game emblem.
  const h=smoke?.858:.681;
  rim(ink,h,.078,.381);rim(0x494d49,h+.063,.039,.372,1,.348);
  rim(0x262b2b,h+.102,.175,.304,0,.268);
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,x=Math.cos(a),z=Math.sin(a);
   band(0x3b3e3b,[.293*x,h+.116,5+.293*z],[.261*x,h+.256,5+.261*z],.019,.016,0,6)
  }
  box(0x2d3334,.048,h+.313,5,.63,.226,.468,.048);
  box(0x161b1c,.048,h+.41,5,.643,.064,.482,.029);
  box(0x484b47,.041,h+.459,5,.61,.058,.433,.033);
  box(highlight,-.118,h+.488,5,.121,.008,.396,.004);
  box(0x1e2324,.3,h+.253,4.99,.16,.324,.42,.039);
  box(0x424842,.383,h+.235,4.99,.035,.28,.37,.016,1);
  band(0x666760,[.185,h+.301,4.763],[.185,h+.301,4.742],.051,.043,1);
  band(ink,[.185,h+.301,4.742],[.185,h+.301,4.735],.024,.024,0,6);
  for(let j=0;j<4;j++)box(ink,-.186+.051*j,h+.311,4.757,.022,.094,.012,.005,3);
  const gloveStart=data.length/10;
  // Glove and sleeve. Seams ride the curved cuff rather than the camera.
  curve(fabric,[[2.46,-3.87,2.55,.89],[1.82,-2.77,3.44,.773],[1.48,-2.32,3.72,.744],
    [1.43,-2.26,3.77,.78],[1.27,-2.085,3.91,.639],[1.19,-2.008,3.958,.694],[1.01,-1.72,4.15,.619]],2,16);
  curve(ink,[[1.23,-2.04,3.949,.686],[1.01,-1.674,4.124,.633],[.901,-1.41,4.26,.594]],3,18);
  for(let i=0;i<4;i++){
   const x=1.203-.053*i,y=-1.983+.091*i,z=3.995+.046*i;
   band(i===2?cloth:leather,[x,y,z],[x-.046,y+.078,z+.039],.693-i*.014,.682-i*.014,2,18)
  }
  const grip=smoke?.58:.75;
  // Right palm connects to the cuff on the camera-right side of the prop.
  digit([[.995,-1.65,4.188,.573],[.898,-1.291,4.351,.604],[grip+.12,-.864,4.68,.614],
    [grip+.24,-.48,4.964,.47],[grip+.221,-.07,5.064,.363],[grip+.18,.089,5.093,.273],[grip+.137,.18,5.142,.169]],true);
  digit([[1.079,-1.26,4.17,.349],[grip+.383,-.849,4.461,.386],[grip+.393,-.44,4.723,.321],
    [grip+.375,-.139,4.942,.218],[grip+.26,.038,5.06,.168]],true);
  for(let i=0;i<4;i++){
   const x=.955+i*.113;
   curve(leather,[[x-.029,-1.35,3.855,.054],[x,-1.13,3.794,.062],[x+.062,-.864,3.976,.052]],2,8)
  }
  band(ink,[1.02,-1.612,4.116],[.903,-1.42,4.231],.653,.639,3,24);
  for(let i=0;i<2;i++){
   const t=i*.127;
   band(0x484b42,[1.007-.6*t,-1.59+t,4.13+.58*t],[.999-.6*t,-1.576+t,4.138+.58*t],.655-i*.009,.655-i*.009,2,24)
  }
  // Keep the four fingers behind the prop (+Z), clear of its near face.
  for(let i=0;i<4;i++){
   const y=[.189,-.083,-.358,-.607][i],size=[.134,.145,.134,.116][i];
   const start=[-1.44,-1.57,-1.49,-1.31][i];
   const path=[.2,.72,.97,1,.92,1,.98,.94,1,1.12,1.26,1.32].map((scale,j)=>{
    const t=[0,.023,.05,.105,.18,.25,.325,.435,.58,.75,.91,1][j];
    const a=start+(1.5-start)*t;
    const h=y+.045*Math.sin(t*Math.PI)-.064*t+.043*(1-t)*(1-i);
    const r=radiusAt(h)+size*.84+.124*t**4-.034*(1-t)**5;
    return [r*Math.sin(a),h,5+r*Math.cos(a),size*scale]
   });
   digit(path);
   const [x,h,z,r]=path.at(-1);
   band(cloth,[x-.028,h,z+.074],[x+.065,h-.057,z-.192],r*1.04,r,2,14)
  }
  // The opposing thumb runs across the near face, with a tapered thenar pad.
  const z=5-grip;
  digit([[-.234,.216,z-.082,.038],[-.201,.206,z-.103,.112],[-.143,.183,z-.127,.154],
   [.012,.139,z-.146,.17],[.158,.081,z-.146,.178],[.234,.043,z-.13,.165],
   [.358,-.026,z-.102,.179],[.477,-.124,z-.068,.195],[.565,-.228,z-.017,.232],
   [.649,-.371,z+.051,.315],[.764,-.579,z+.12,.365],[.858,-.861,4.376,.419],[.949,-1.16,4.354,.344]]);
  // Raised piping along the glove's outer panel.
  for(const offset of [0,.062])curve(0x45463d,[[1.32+offset,-1.17,3.993,.016],
   [grip+.601+offset,-.83,4.161,.019],[grip+.617+offset,-.517,4.428,.016],
   [grip+.57+offset,-.291,4.679,.014]],2,8);
  return {verts:new Float32Array(data),gloveStart}
 }
 curve(fabric,[[-4.89,-3.09,3.31,.724],[-3.66,-2.71,4.016,.671],[-3.47,-2.66,4.103,.701],
               [-3.32,-2.581,4.23,.669],[-2.16,-2.266,4.993,.595],[-2.033,-2.21,5.063,.627],[-1.82,-2.1,5.243,.551]]);
 band(ink,[-2.172,-2.271,4.988],[-1.66,-2.064,5.31],.661,.612,2,18);
 band(tone,[-1.976,-2.19,5.129],[-1.918,-2.166,5.17],.662,.655,2,18);
 for(let i=0;i<2;i++){
  const x=-2.123+i*.396,y=-2.251+i*.16,z=5.019+i*.247;
  band(0x46463d,[x,y,z],[x+.026,y+.011,z+.017],.667-.039*i,.665-.039*i,2,18);
 }
 curve(fabric,[[-1.76,-2.104,5.27,.564],[-1.514,-2.057,5.365,.603],[-1.436,-2.077,5.444,.538],
               [-1.074,-1.973,5.68,.586],[-.825,-1.862,5.83,.535]]);
 band(mid,[-3.421,-2.09,4.053],[-2.27,-1.755,4.962],.078,.067,2,7);
 band(rubber,[-1.072,-1.948,5.537],[-.582,-1.53,6.184],.568,.511,2);
 band(tone,[-1.013,-1.897,5.601],[-.914,-1.808,5.74],.566,.562);
 band(trim,[-.864,-1.769,5.796],[-.824,-1.732,5.846],.557,.55);
 band(mid,[-.772,-1.688,5.92],[-.637,-1.573,6.103],.553,.525);
 box(ink,-1.119,-1.541,5.898,.392,.354,.516,.083);
 box(mid,-1.107,-1.427,5.898,.356,.176,.442,.062);
 for(let j=0;j<3;j++)box(rubber,-1.13,-1.337,5.743+j*.119,.149,.033,.048,.012,3);
 curve(rubber,[[-.68,-1.638,5.91,.491],[-.518,-1.261,6.28,.514],[-.271,-1.07,6.852,.52],[-.217,-.986,7.107,.408]]);
 for(let i=0;i<4;i++){
  const z=6.28+.244*i;
  const size=[.13,.14,.146,.142][i];
  curve(rubber,[[-.45,-1.203,z,size*1.16],[.137,-1.146,z,size],[.48,-.892,z,size],[.564,-.587,z,size*.86]]);
  band(pad,[.032,-1.218,z],[.288,-1.103,z],.115,.104,2,8)
 }
 // Left thumb lies on the visible side. The fingers curl underneath to +X.
 digit([[-.548,-.12,7.172,.043],[-.594,-.145,7.129,.114],[-.645,-.188,7.042,.159],
   [-.718,-.256,6.902,.182],[-.794,-.349,6.755,.197],[-.818,-.401,6.674,.18],
   [-.851,-.484,6.569,.209],[-.871,-.641,6.419,.222],[-.874,-.73,6.365,.21],
   [-.836,-.916,6.249,.262],[-.758,-1.148,6.172,.327],[-.682,-1.401,6.099,.379]]);
 curve(pad,[[-.99,-1.22,6.116,.063],[-1.032,-.984,6.203,.074],[-1.047,-.791,6.361,.057]],2,12);
 for(let i=0;i<3;i++){
  const z=6.36+.23*i;
  band(mid,[-.947,-1.343,z],[-.913,-1.13,z+.035],.091,.088,2,8);
 }

 curve(fabric,[[1.86,-3.23,2.1,.66],[.941,-2.319,3.72,.58],[.7,-2.07,4.11,.51]]);
 band(rubber,[.89,-2.4,3.56],[.604,-1.987,4.2],.575,.515,2);
 band(tone,[.816,-2.23,3.818],[.771,-2.181,3.904],.575,.566);
 curve(rubber,[[.72,-2.13,4,.51],[.54,-1.641,4.46,.493],[.19,-1.21,4.91,.44]]);
 for(let j=0;j<4;j++){
  const y=-.83-j*.232;
  curve(pad,[[.29,y,4.906,.159],[-.187,y,5.17,.156],[-.39,y,4.94,.129],[-.405,y,4.642,.107]]);
 }
 curve(rubber,[[.211,-1.41,4.266,.228],[-.29,-1.126,4.311,.198],[-.477,-.723,4.573,.157]]);
 // One continuous stepped silhouette, with inset dark seams. A rounded
 // textile-backed lower panel extends beyond the bottom of the viewport.
 const steel=0x262b2e,slate=0x34383a,gunmetal=0x1d2226;
 shell(rubber,[[2.31,0,-.884,.804,1.042,.147],[2.39,0,-.779,.941,1.168,.149],
               [3.13,0,-.677,1.128,1.441,.158],[4.33,0,-.496,1.21,1.52,.108],
               [4.755,0,-.741,.977,1.314,.137],[5.261,0,-.497,.698,.833,.121]],3);
 shell(ink,[[3.177,0,-.246,1.05,1.191,.148],[3.253,0,-.105,1.178,1.367,.193],
            [5.55,0,-.039,1.23,1.273,.129],[6.165,0,.008,1.1,1.12,.067],
            [9.728,0,.033,.776,.886,.158]]);
 shell(steel,[[3.173,0,.131,.923,.708,.153],[3.217,0,.116,1.014,.874,.176],
              [3.585,0,.143,1.159,1.01,.168],[5.695,0,.143,1.159,1.01,.168],
              [5.869,0,.12,1.022,.814,.099]]);
 shell(gunmetal,[[2.678,0,-.441,.668,.399,.189],[2.775,0,-.394,.845,.514,.16],
                 [3.1,0,-.245,.978,.866,.125],[3.279,0,-.135,1.131,.93,.13]],3);
 shell(0x22272b,[[3.052,0,.089,.841,.579,.148],[3.085,0,.108,.982,.782,.135],
                 [3.165,0,.108,.982,.782,.135],[3.188,0,.115,.924,.731,.154]]);
 box(ink,0,.063,3.042,.761,.476,.044,.064,3);
 box(gunmetal,0,.065,3.016,.698,.415,.041,.057);
 for(let i=0;i<6;i++)box(rubber,0,-.077+i*.057,2.99,.559,.029,.025,.012,3);
 // Broad side armour and inset fluting, separated by a continuous seam.
 for(const s of [-1,1]){
  shell(0x2e3336,[[3.258,s*.493,-.206,.187,1.054,.058],[3.561,s*.554,-.21,.237,1.222,.057],
                  [4.784,s*.554,-.21,.237,1.222,.057],[5.36,s*.546,-.09,.223,.944,.062],
                  [5.781,s*.529,-.055,.182,.75,.041]]);
  box(ink,.677*s,.134,4.325,.021,.148,1.371,.009,3);
  box(steel,.685*s,.139,4.338,.022,.083,1.203,.009);
  box(ink,.658*s,-.443,4.209,.056,.409,1.077,.023,3);
  for(let i=0;i<9;i++)box(0x25292a,.695*s,-.443,3.756+i*.113,.043,.354,.064,.019,3);
  for(const [y,z] of [[.242,3.59],[-.159,3.649],[-.154,4.969],[-.249,5.319]]){
   band(ink,[s*.645,y,z],[s*.689,y,z],.067,.067,3);
   band(mid,[s*.688,y,z],[s*.698,y,z],.048,.043);
   band(ink,[s*.697,y,z],[s*.701,y,z],.024,.023,3,6);
  }
  box(gunmetal,.578*s,-.602,5.342,.109,.208,.851,.023);
  box(ink,.547*s,-.452,4.945,.126,.051,.267,.015,3);
 }
 // A slim raised crown with a centre notch and a short, ribbed upper plane.
 box(ink,0,.647,4.789,.734,.079,2.329,.036);
 for(let j=0;j<13;j++)box(steel,0,.724,3.741+j*.177,.641,.098,.107,.031);
 for(const s of [-1,1]){
  shell(gunmetal,[[3.215,.231*s,.578,.189,.101,.029],[3.271,.246*s,.611,.258,.176,.041],
                 [3.389,.215*s,.639,.283,.239,.039],[3.643,.212*s,.638,.243,.168,.036]]);
  box(steel,s*.211,.801,3.46,.176,.252,.254,.03);
  box(mid,s*.211,.852,3.336,.134,.115,.053,.015);
 }
 // Long scalloped top casing. Leave more room around the far hand.
 box(ink,0,-.501,6.517,.901,.492,1.891,.138,3);
 box(gunmetal,0,.027,5.983,1.155,1.161,.354,.152);
 box(mid,0,.026,6.121,1.125,1.135,.122,.143);
 shell(slate,[[6.177,0,.007,.985,1.047,.176],[6.37,0,.044,1.042,1.083,.167],
              [9.471,0,.077,.817,.889,.152],[9.583,0,.073,.717,.713,.143]]);
 for(const s of [-1,1]){
  box(ink,.512*s,-.042,6.612,.062,.648,.683,.022,3);
  for(let j=0;j<7;j++){
   const z=6.356+.093*j;
   box(0x1d2224,.551*s,-.042,z,.068,.627,.043,.015,3);
  }
  for(let j=0;j<5;j++){
   const z=7.181+j*.431,x=(.498-j*.017)*s;
   box(ink,x,.117,z,.037,.134,.313,.018,3);
   box(gunmetal,x,-.149,z,.041,.089,.311,.018,3);
  }
 }
 box(gunmetal,0,.562,7.762,.542,.091,3.331,.031);
 for(let j=0;j<15;j++)box(0x303538,0,.626,6.327+j*.213,.479,.087,.111,.022);
 box(steel,0,.153,9.427,.872,1.037,.354,.136);
 box(ink,0,.61,9.39,.327,.367,.195,.041);
 box(steel,0,.832,9.382,.107,.264,.126,.018);
 for(let i=0;i<3;i++)band(gunmetal,[0,.142,9.49+.185*i],[0,.142,9.607+.185*i],.364-.038*i,.342-.034*i,0,16);
 band(steel,[0,.142,9.481],[0,.142,11.602],.184,.185,0,20);
 band(ink,[0,.142,10.719],[0,.142,10.963],.225,.225,3,20);
 band(mid,[0,.142,10.907],[0,.142,10.999],.241,.257,0,20);
 band(gunmetal,[0,.142,10.997],[0,.142,11.729],.253,.254,0,20);
 band(steel,[0,.142,11.679],[0,.142,11.807],.266,.254,0,20);
 return {verts:new Float32Array(data),gloveStart:0};
}
const glowVS=`#version 300 es
uniform vec2 center,size;
out vec2 p;
void main(){
 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(center+p*size,.999,1.);
}`;
const glowFS=`#version 300 es
precision highp float;
uniform float flash;
in vec2 p;
out vec4 outColor;
void main(){
 float d=length(p);
 if(d>1.)discard;
 float a=atan(p.y,p.x);
 float hot=exp(-d*(8.+2.4*cos(5.*a)+1.6*sin(11.*a)));
 float k=min(1.,flash*(2.74*hot+.41*exp(-3.9*d)))*(1.-d*d);
 outColor=vec4(mix(vec3(1.,.46,.12),vec3(1.,.971,.82),smoothstep(.36,1.,k))*k,k);
}`;
function markings(gl){
 const atlas=document.createElement('canvas');atlas.width=atlas.height=512;
 const c=atlas.getContext('2d');
 c.fillStyle='#fff';c.textAlign='center';
 function print(text,x,y,size,width){
  c.save();c.font='900 '+size+'px Arial, sans-serif';
  c.translate(x,y);c.scale(width/c.measureText(text).width,1);c.fillText(text,0,0);c.restore()
 }
 for(let i=0;i<2;i++){
  c.save();c.translate(0,256*i);
  print(i?'SMOKE':'BURST',256,122,115,382);
  print(i?'03':'02',141,208,89,139);
  print('MH   //   FIELD',325,171,34,184);
  for(let j=0;j<19;j++)c.fillRect(237+j*9.4,183,3+(j*7%5),21);
  c.fillRect(69,18,374,5);c.fillRect(70,224,368,5);
  c.globalCompositeOperation='destination-out';
  for(let j=0;j<8;j++)c.fillRect(74+j*52,24,3,105);
  for(let j=0;j<1550;j++)c.fillRect(j*137%512,(j*j*39+13*j)%255,1+j%6,1+j%3);
  c.restore()
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
window.createBlasters=canvas=>{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl)throw Error('第一视角模型需要 WebGL 2');
 function program(vertex,fragment){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const {name}=gl.getActiveUniform(p,i);u[name]=gl.getUniformLocation(p,name);
  }
  return {p,u};
 }
 const body=program(vs,fs),glow=program(glowVS,glowFS);
 markings(gl);
 const meshes=[model(1),model(2),model(3)],vao=gl.createVertexArray(),buffer=gl.createBuffer();
 const verts=new Float32Array(meshes.reduce((n,m)=>n+m.verts.length,0));
 let offset=0;
 const ranges=meshes.map(({verts:a,gloveStart})=>{
  const first=offset/10;verts.set(a,offset);offset+=a.length;
  return {first,count:a.length/10,gloveStart}
 });
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,12*i);
 }
 gl.clearColor(0,0,0,0);
 let yawLag=0,pitchLag=0,step=0;
 function clear(){yawLag=pitchLag=step=0;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 function draw({item=1,gesture=1,time=0,dt=0,move=0,dx=0,dy=0,kick=0,flash=0,swap=0,zoom=0,night=false}){
  const {sin,cos,exp,min,max}=Math;
  if(!Number.isFinite(move))move=0;
  const decay=exp(-12*dt);
  yawLag=max(-.13,min(.13,yawLag*decay-dx*.79));
  pitchLag=max(-.13,min(.13,pitchLag*decay-dy*.8));
  step+=dt*(4.6+4.85*move);
  const sway=1-.81*zoom;
  const aspect=canvas.width/canvas.height,fit=min(1,aspect/.982);
  const a=-.143*fit*(1-zoom)+yawLag*.22*sway,b=.07+kick*.031-swap*.56-.03*zoom;
  const arc=gesture<.46?sin(Math.PI*gesture/.46):0;
  const roll=(item===1?-.046:.16)*(1-zoom)-.25*swap+.027*move*sin(step)*sway+yawLag*.36+.38*arc;
  const right=[cos(a),0,-sin(a)],up=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],forward=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];
  const axes=[];
  for(let i=0;i<3;i++)axes.push(right[i]*cos(roll)+up[i]*sin(roll));
  for(let i=0;i<3;i++)axes.push(up[i]*cos(roll)-right[i]*sin(roll));
  axes.push(...forward);

  const x=(item===1?1.779:1.98-.61*arc)*fit*(1-zoom)+sway*(.106*move*sin(step)+.023*sin(time*1.69)+yawLag*1.229);
  const y=-1.422-(1-fit)*1.34-(4.98+5*(1-fit))*swap+.048*kick+.775*arc
          +sway*(.063*move*sin(step*2)+.024*sin(time*2.25)+pitchLag*1.46);
  const z=5.613-.182*kick-.343*zoom+.84*arc;
  const sy=1.644*(.298+.702*fit),sx=sy/aspect;
  const u=body.u;
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(body.p);gl.bindVertexArray(vao);
  gl.uniformMatrix3fv(u.axes,false,axes);gl.uniform3f(u.offset,x,y,z);gl.uniform2f(u.projection,sx,sy);
  gl.uniform1f(u.night,night?1:0);gl.uniform1f(u.flash,flash);
  const {first,count,gloveStart}=ranges[item-1];
  const skip=gesture>.12&&gesture<.59?gloveStart:0;
  gl.drawArrays(gl.TRIANGLES,first+skip,count-skip);
  const d=6.82,depth=z+forward[2]*d;
  const px=(x+forward[0]*d)*sx/depth,py=(y+forward[1]*d+.142)*sy/depth;
  if(flash>.001){
   gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.useProgram(glow.p);gl.bindVertexArray(null);
   const r=(.095+.127*flash)*fit;
   gl.uniform2f(glow.u.center,px,py);gl.uniform2f(glow.u.size,r/aspect,r);
   gl.uniform1f(glow.u.flash,flash);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);
  }
  return {x:.5+.5*px,y:.5-.5*py};
 }
 return {draw,clear};
};
})();
