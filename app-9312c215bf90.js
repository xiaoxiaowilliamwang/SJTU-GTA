'use strict';
(async()=>{
const $=id=>document.getElementById(id),v=$('scene'),d=window.CAMPUS,qs=new URLSearchParams(location.search),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),{sin,cos,atan2,hypot}=Math,dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const error=e=>{console.error(e);$('loading').hidden=false;$('message').textContent='无法显示校园。请检查 WebGL 2 和模型资源。 '+e.message};
try{
const inside=([x,y],poly)=>{let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 let [X,Y]=poly[i],[u,w]=poly[j]; if((Y>y)!=(w>y)&&x<(u-X)*(y-Y)/(w-Y)+X)ok=!ok
}return ok};
function project(p,a,b){
 let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);
 return [a[0]+t*dx,a[1]+t*dy]
}
const mean=q=>[0,1].map(k=>q.reduce((s,a)=>s+a[k],0)/q.length);
const extent=q=>[0,1].flatMap(k=>[Math.min(...q.map(p=>p[k])),Math.max(...q.map(p=>p[k]))]);
const [xmin,xmax,ymin,ymax]=extent(d.boundary),center=[(xmin+xmax)/2,(ymin+ymax)/2];
// The local frame is shared with third.py and waterfront.py.
const tc=.93295848427,ts=.35998398107,thirdXY=(u,v)=>[-139.911+tc*u-ts*v,365.971+ts*u+tc*v];
// Local axes of the Main Library's south facade and stone entrance landing.
const libraryXY=(u,v)=>[257.863+.932894*u-.360151*v,307.323+.360151*u+.932894*v];
class CollisionSystem{
 constructor(){
  this.grid=new Map;this.north=d.areas.find(a=>a.id==="w160630448").points.slice(-49,-37);
  const add=(q,o,pad)=>{let [x,X,y,Y]=extent(q);
   for(let i=Math.floor((x-pad)/32);i<=Math.floor((X+pad)/32);i++)for(let j=Math.floor((y-pad)/32);j<=Math.floor((Y+pad)/32);j++){
    let key=i*10000+j;if(!this.grid.has(key))this.grid.set(key,[]);this.grid.get(key).push(o)
   }
  };
  for(const [z,points,holes] of d.site10Floors)add(points,{points,holes,tread:z},.002);
  for(const [points,start,end] of d.underpassFloors)add(points,{points,start,end,grade:true},.002);
  for(const {base:points} of window.CampusLights?.posts||[])add(points,{points,localLamp:true},.29);
  for(const points of [...d.site9Solids,...d.site10Solids])add(points,{points,kind:"landmark"},.29);
  for(let b of [...d.buildings,...d.areas.filter(f=>f.kind=='water')]){
   if(b.id==='w279309242'||b.id==='w292024319'||b.collision==='none')continue;
   if(b.courtFootprints){
    // The ground-floor pieces already exclude courtyards and underpasses.
    // The original roof hole would put two invisible kerbs across Wenjun Rd.
    for(const points of b.courtFootprints)add(points,{...b,points,holes:[],entry:null},3);
    continue
   }
   if(b.id==='w279301643'){
    const points=b.points.slice();
    points.splice(20,0,libraryXY(22.8,0),libraryXY(22.8,1.55),libraryXY(41.2,1.55),libraryXY(41.2,0));
    add(points,{...b,points},3);continue
   }
   if(b.id==='w279302450'){
    const points=b.points.slice(),[x,y]=points[7],[u,v]=points[8],l=hypot(u-x,v-y);
    points.splice(8,0,...[[-9,0],[-9,2.78],[9,2.78],[9,0]].map(([a,z])=>[(x+u)/2+((u-x)*a-(v-y)*z)/l,(y+v)/2+((v-y)*a+(u-x)*z)/l]));
    add(points,{...b,points},3);continue
   }
   if(b.exteriorV5){add(b.exteriorV5,{...b,points:b.exteriorV5},3);continue}
   if(b.exteriorV4){add(b.exteriorV4,{...b,points:b.exteriorV4},3);continue}
   add(b.points,b,3)
  }
  for(let r of d.roads.filter(r=>r.walk||r.bike))for(let i=1;i<r.points.length;i++){
   let a=r.points[i-1],b=r.points[i];add([a,b],{a,b,width:r.id==='w279307546'?.76:r.width/2,z:r.tags.bridge==='yes'?.09:.02,id:r.id},r.width/2)
  }
 }
 // The canopy is wider than a walking body. Query solid building outlines
 // at the current grid cell without using floor(), which also rejects water.
 canopyClear(x,y,r){
  const point=[x,y];
  for(const f of this.grid.get(Math.floor(x/32)*10000+Math.floor(y/32))||[]){
   if(f.a||f.grade||f.tread!=null||f.kind==='water'||f.localLamp&&!window.CampusLights.active(state))continue;
   for(const ring of [f.points,...(f.holes||[])])for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j],b=ring[i];
    if(x<Math.min(a[0],b[0])-r||x>Math.max(a[0],b[0])+r||
       y<Math.min(a[1],b[1])-r||y>Math.max(a[1],b[1])+r)continue;
    if(dist(point,project(point,a,b))<r)return false;
   }
  }
  return true
 }
 floor(x,y){
  let water=false,z=0,road=false,p=[x,y],pier=false,spur=false;
  for(let f of this.grid.get(Math.floor(x/32)*10000+Math.floor(y/32))||[]){
   if(f.a){if(dist(p,project(p,f.a,f.b))<f.width){road=true;z=Math.max(z,f.z);if(f.id==='w279307546')pier=true;if(f.id==='w1014047963')spur=true}continue}
   if(f.localLamp&&!window.CampusLights.active(state))continue;
   let q=f.points;
   if(f.grade){
    if(inside(p,q)){
     const dx=q[1][0]-q[0][0],dy=q[1][1]-q[0][1];
     const t=((x-q[0][0])*dx+(y-q[0][1])*dy)/(dx*dx+dy*dy);
     z=Math.max(z,f.start+(f.end-f.start)*t)
    }
    continue
   }
   if(f.tread){if(inside(p,q)&&!f.holes.some(h=>inside(p,h)))z=Math.max(z,f.tread);continue}
   if(inside(p,q)&&!(f.holes||[]).some(h=>inside(p,h))){
    if(f.kind==='water')water=true;else return -1
   }
   if(f.kind==='water')continue;
   for(let ring of [q,...(f.holes||[])])for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    let a=ring[i],b=ring[j],foot=project(p,a,b),r=dist(p,foot);
    if(r<.25)return -1;
    if(!f.module10&&!d.views10[f.id]&&!d.views9[f.id]&&!d.views8[f.id]&&!f.exteriorV5&&r<1.4&&f.entry&&dist(a,b)>=5&&dist(foot,f.entry)<1.9&&dist(f.entry,project(f.entry,a,b))<.05)z=Math.max(z,.12*(4-Math.floor(r/.35)))
   }
  }
  // Coordinates and steps shared with the individually modelled approaches.
  const local8=(X,Y,a)=>[(x-X)*cos(a)+(y-Y)*sin(a),(y-Y)*cos(a)-(x-X)*sin(a)];
  if(x>665&&x<1110&&y>155&&y<539){
   const [u,v]=local8(897.388,320.452,.3569685084);
   // The OSM water passes below two broad stone decks. The footway
   // graph holds just their centrelines, so check the real deck edges here.
   if(v>-1.43&&v<80.9&&Math.abs(Math.abs(u-.498)-11.078)<6.183){road=true;z=Math.max(z,.178)}
   if(v>=80.9&&v<93.19&&Math.abs(u-.574)<19.21)z=Math.max(z,.147);
  }
  if(x>1200&&x<1400&&y>532&&y<726){
   const [u,v]=local8(1301.51,636.25,1.93);
   if(Math.abs(u)<49.95&&v>=-35.89&&v< -5.77||Math.abs(u)<29.47&&v>=-.35&&v<42.78)z=Math.max(z,.07);
   if(Math.abs(u)<20&&v>=-8&&v<=12)z=Math.max(z,.066);
   if(Math.abs(Math.abs(u)-5.24)<.59&&v< -14.82&&v> -25.95)z=.148+.18*sin(Math.PI*(v+25.95)/11.13)
  }
  if(x>920&&x<1140&&y>-152&&y<51){
   const [u,v]=local8(1031.991,-46.524,.346),r=hypot(Math.abs(u)-17,v+42);
   if(Math.abs(u)>17&&r<50.8&&r>23.3&&v> -44)z=Math.max(z,.077);
   if(hypot(u,Math.max(0,Math.abs(v)-8.83))<9.13)z=.137;
   if(Math.abs(u)<6.15&&Math.abs(v)<2.63)z=.14+.117*clamp(1+Math.floor((2.63-Math.abs(v))/.335),1,4);
   if(hypot(u,v+40.3)<10.17)z=Math.max(z,.135)
  }
  if(x>493&&x<710&&y>338&&y<549){
   const [u,v]=local8(621.456,499.877,.36);
   if(Math.abs(u)<6.89&&v< -11.3&&v> -21.29)z=.04+.13*clamp(1+Math.floor((v+21.29)/.302),1,4);
   else if(Math.abs(u+94.29)<5.3&&v< -60.99&&v> -66.93)z=.04+.13*clamp(1+Math.floor((v+66.93)/.302),1,4);
   else if(-40<u&&u<39&&v< -10&&v> -76)z=Math.max(z,.075)
  }
  if(x>924&&x<965&&y>672&&y<715){
   const [u,v]=local8(944.655904,688.820303,-1.94579633);
   if(Math.abs(u)<5.19&&v> -2.03&&v<2.69)z=.119*clamp(1+Math.floor((v+2.03)/1.18),1,4)
  }
  if(x> -642&&x< -550&&y>95&&y<174){
   const [u,v]=local8(-670.532,144.42,.356);
   if(Math.abs(v+50.8)<11.5&&u>=82.95&&u<84.8)z=.065+.137*clamp(1+Math.floor((u-82.95)/.36),1,4);
   else if(Math.abs(v+50.8)<13&&u>51&&u<83)z=Math.max(z,.065)
  }
  if(x>-530&&x<-394&&y>-630&&y<-480){
   const [u,v]=local8(-477.727,-554.423,1.147);
   if(hypot(u-25.42,v-7.46)<5.49)return -1;
   if(u>25.4&&u<29.49&&v>-20.51&&v<-4.53)z=.048+.143*clamp(1+Math.floor((29.49-u)/.37),1,10);
   if(u>19.5&&u<25.7&&v>-22.8&&v<-18.95)z=.048+.143*clamp(1+Math.floor((22.8+v)/.37),1,10);
   if(u>26&&u<55&&v>-36&&v<19)z=Math.max(z,.055);
   if(hypot(x+475.923,y+488.711)<13.25)z=Math.max(z,.086)
  }
  if(x<-850&&y>271&&y<553){
   const [u,v]=local8(-971.563,408.844,-.45);
   if(u>75.6&&u<82.66&&Math.abs(v)>5.99&&Math.abs(v)<25.49)return -1;
   for(let k of [-1,1]){
    const [a,r]=local8(-971.563,408.844,-.45+.78*k);
    if(a>72.5&&a<80.9&&r*k>=4&&r*k<20.45)return -1;
    if(Math.abs(Math.abs(r)-3)<.717&&[62.12,66.34,76].some(t=>hypot(a-t,Math.abs(r)-3)<.71))return -1;
    if(k===1&&a>61.75&&a<67.9&&Math.abs(r)<2.55){
     if(a<62.42||Math.abs(r+2.17)<.23||Math.abs(r+.534)<.23)return -1;
     z=Math.max(z,.156)
    }
   }
   if(hypot(u,v)<116&&Math.abs(atan2(v,u))<.88)z=Math.max(z,.05)
  }
  if(x>-789&&x<-748&&y>240&&y<295){
   const [u,v]=local8(-790.664,254.706,.350275);
   if(v>-3.5&&v<15.49&&u>17&&u<33.24)z=.02+.15*clamp(1+Math.floor((33.24-u)/.44),1,4)
  }
  if(x>-733&&x<-714&&y>217&&y<248){
   const [u,v]=local8(-723.05555,232.8206,-1.200368);
   if(Math.abs(u)<8.8&&v>=-1.367&&v<=.031)z=.127*clamp(1+Math.floor((v+1.367)/.36),1,3)
  }
  if(x>124&&x<165&&y>-54&&y<-24){
   const [u,v]=local8(147.2395,-34.0745,-.3807);
   if(v<0&&(Math.abs(u)<7.38&&v>-4||Math.abs(Math.abs(u)-6.03)<.43&&v>-5.67))return -1;
   if(Math.abs(Math.abs(u)-11.32)<2.8&&v<0&&v>-2.61)z=.12*clamp(1+Math.floor((v+2.61)/.36),1,3)
  }
  if(x>-300&&x<-255&&y>-143&&y<-107){
   const [u,v]=local8(-277.6905,-121.6705,-.5356);
   if(Math.abs(u)<3.86&&v>-2.49&&v<0)return -1;
   if(Math.abs(Math.abs(u)-5.25)<1.82&&v>-3.08&&v<0)z=.138
  }
  if(x>269&&x<302&&y>142&&y<173){
   const [u,v]=local8(236.258,139.973,.35);
   if(Math.abs(v+.39)<6.9&&u>45.27&&u<46.38)z=.13*clamp(1+Math.floor((46.38-u)/.37),1,3)
  }
  if(x>248&&x<280&&y>-17&&y<10){
   const [u,v]=local8(258.85,-4.17,.255);
   if(Math.abs(v)<2.34&&u>-1.48&&u<12.92)z=.39*clamp((u+1.48)/1.48,0,1);
   if(Math.abs(v)<2.34&&u>=12.92&&u<14.4)z=.39*(14.4-u)/1.48
  }
  if(x>-173&&x<-65&&y>300&&y<467){
   const u=(x+139.911)*tc+(y-365.971)*ts,v=(y-365.971)*tc-(x+139.911)*ts;
   const steps=r=>.045+.128*clamp(1+Math.floor(r/.34),0,3);
   if(u>=31&&u<=46.1&&v>0&&v<82)z=.045;
   if(u>25.69&&u<32.02&&v>31&&v<46.65){
    if(Math.abs(u-30.7)<.49&&[31.18,38.9,44.2,46.49].some(a=>Math.abs(v-a)<.49))return -1;
    if(u>26.28&&u<29.62&&v>37.78&&v<43.22)return -1;
    z=steps(32.02-u)
   }
   if(u>30.76&&u<31.78&&v>71.7&&v<80.3)z=steps(31.78-u);
   if(u>31&&u<32.665&&v>.07&&v<16.34)z=steps(32.665-u);
   if(u>31&&u<32.57&&(v>16.5&&v<30.8||v>52&&v<71))return -1;
   if(v>=-11.17&&v<=-10.78&&u>15&&u<30&&(u<21.1||u>23.28))return -1;
   if((u>31.91&&u<41.05&&Math.abs(v+.133)<.215)||(u>15&&u<30&&Math.abs(v+5)<.09&&(u<22||u>25.7)))return -1;
   if(pier)z=.41-.36*clamp((u-33)/4.704,0,1);
   if(spur&&!pier)z=.41-.32*clamp((hypot(u-23.69,v+48.15)-1)/2,0,1);
   if(u>15.25&&u<=30&&v>=-10.75&&v<-5){
    if([[16.7,-6.59],[20.49,-6.55],[27.41,-6.5],[16.8,-9.56],[25.26,-9.78],[28.48,-10.05]].some(([a,b])=>hypot(u-a,v-b)<.94))return -1;
    road=true;z=.41
   }
   if(u>=30&&u<=37&&Math.abs(Math.abs(v+9)-1)<.24)return -1;
   if(u>30&&u<40&&Math.abs(v+9)<.76){road=true;z=.41-.35*clamp((u-37)/3,0,1)}
   if(u>=40&&u<46&&v>-50&&v<=0)z=.06;
   if(u>22&&u<25.7&&v>=-5&&v<-2)z=.41+(.95/7)*clamp(Math.floor((v+5)*7/3)+1,1,7);
   if(u>=14&&u<30&&v>=-5&&v<-2&&(u<=22||u>=25.7))return -1;
   if(u>=15&&u<=31&&v>=-2&&v<0)z=1.36-(.93/7)*clamp(1+Math.floor((u-27)*7/3),0,7);
   if(u>=31&&u<32.71&&v>=-1.36&&v<.07)z=.429-.128*clamp(1+Math.floor((u-31.84)/.29),0,3);
   if(u>30.9&&u<35.4&&Math.abs(v+1.6)<.24)return -1;
   if(u>29.66&&u<30.29&&v>39.25&&v<43.75)return -1;
   if(u>25.7&&u<31&&[31.98,46.01].some(a=>Math.abs(v-a)<.325))return -1
  }
  if(x>130&&x<385&&y>195&&y<365){
   let u=(x-257.863)*.932894+(y-307.323)*.360151,v=(y-307.323)*.932894-(x-257.863)*.360151;
   if(v<1.54&&v>-53){
    if(v>0.42&&[23,29,35,41].some(a=>Math.abs(u-a)<.57))return -1;
    if(Math.abs(u-34)>1.38&&hypot(u-34,v+34.5)<8.15)return -1;
    if(Math.abs(u-23.98)<.79&&Math.abs(v+5.86)<.7)return -1;
    if(Math.abs(Math.abs(u-32)-10.65)<.58&&v>-7.15)return -1;
    if(u>-13.02&&u<21.13&&v>-12.29&&v<-3||u>-89&&u<-70&&v>-17&&v<-9)return -1;
    if(Math.abs(u-32)<10.23&&v>-9.54)z=.049+.16*clamp(1+Math.floor((v+9.54)/.39),1,3);
    else if(u>22&&u<56&&v<-9.54)z=.047;
    if(Math.abs(u+50.452)<7&&v>-22.557)z=.05+.152*clamp(1+Math.floor((v+22.557)/.4),1,3);
    if(u<-57.59&&u>-64.1&&v>-21.6&&v<-16.01)return -1
   }
  }
  if(x>-570&&x<-355&&y>-444&&y<-130){
   if(!water&&x>-493&&x<-384&&y<-184&&y>-225){
    const r=Math.min(...this.north.slice(1).map((b,i)=>dist(p,project(p,this.north[i],b))));
    if(r<11.8)z=Math.max(z,r<3.3?.12+.118*Math.floor(r/.55):.71-.665*clamp((r-6.1)/5.7,0,1))
   }
   if(Math.abs((x+418.3)*.99433+(y+178.9)*.10633)<3.77 && Math.abs((y+178.9)*.99433-(x+418.3)*.10633)<4.67)return -1;
   if(hypot(x+424.2,y+174.5)<1.58)return -1;
   if(hypot(x+507.0091,y+308.3838)<1.38||hypot(x+504.4961,y+310.383)<.96)return -1;
   if(!water&&x>-535&&x<-498&&y>-320&&y<-290){
    const u=.37166*(x+513.6)-.92837*(y+300.1),v=.92837*(x+513.6)+.37166*(y+300.1);
    if(hypot(u,v)<4.27||hypot(u-5.02,v+.09)<3.52)z=.09;
    else if(u>-7&&u<15&&v>-2&&v<7.5)z=.065;
    else if(u>-6&&u<0&&v>-18&&v<-2)z=.06
   }
   const [eagleX,eagleY]=local8(-421.09,-411.341,.107);
   if((Math.abs(eagleX)<2.02&&Math.abs(eagleY)<1.73)||hypot(x+513.6,y+300.1)<2.12)return -1;
   let X=x+439.8645,Y=y+142.248,u=Math.abs(X*.99433+Y*.10633),r=X*.10633-Y*.99433;
   if(r>-2.8&&r<14.13){
    if(Math.abs(u-5.97)<.73&&Math.abs(r-1.12)<.73)return -1;
    if(u>11.5&&u<22.7&&r>3.38&&r<5.42&&X*.99433+Y*.10633<0)return -1;
    if(u<9.24){
     if(Math.abs(u-4)<.68&&Math.abs(r-2.43)<.68)return -1;
     let i=Math.floor((10.98-r-(r<7.13?1.04:0))/.563);
     if(r<10.98)z=Math.max(z,.463+.1*clamp(i+1,1,10));
     else if(r<12.2)z=Math.max(z,.485)
    }
    if(r>=12.2&&u<13.2)z=Math.max(z,.135+clamp(Math.floor((14.11-r)/.53),0,3)*.127);
    if(u>=9.24&&u<11.65&&r<8.16)return -1;
    if(u>=9.24&&u<22.71&&r<2.84)return -1
   }
   if(dist(p,project(p,[-383.54,-308.93],[-372.93,-305.41]))<.96)return .145;
   const dx=x+404.58,dy=y+310.5;
   if(hypot(dx,dy)<3.66){
    for(let i=0;i<5;i++){
     const a=1.55+i*Math.PI*.4;
     if(hypot(dx-2.81*cos(a),dy-2.81*sin(a))<.38)return -1
    }
    z=Math.max(z,.273)
   }
  }
  if(x>-475&&x<-260&&y<-450){
   let X=x+360.988,Y=y+571.699,u=Math.abs(X*cos(.355)+Y*sin(.355)),r=Y*cos(.355)-X*sin(.355);
   if(r>=-50.4&&r<=15&&u<9.06)z=Math.max(z,u>6.04?.21:.10);
   if(hypot(u,r-clamp(r,-2.45,12.99))<1.37)return -1;
   if(r>-12.63&&r<-9.74&&(Math.abs(u-3.65)<.42||Math.abs(u-5.79)<.42))return -1;
   if(u>8.78&&u<9.29&&r>-4.1&&r<15.24)return -1;
   if(u>9.04&&u<30&&r>0&&r<12)return -1;
   if(r>15&&r<82.08&&u<27)z=Math.max(z,.14);
   if(r>=82.08&&r<90.14&&u<27)z=Math.max(z,.063);
   if(r>89&&r<133){
    let a=X*cos(.355)+Y*sin(.355),b=Math.abs(a+1.70);
    if(b<6.98&&r>101.61&&r<107.39)return -1;
    if(r>90.02&&r<106.89&&Math.abs(b-7.49-.39*sin((r-90.3)*.283))<.74)return -1;
    if(hypot(a-7.56,r-93.11)<.41)return -1;
    if(r>=90.12&&r<127.13&&b<7.8)z=Math.max(z,.13);
    if(r>124&&r<128&&Math.abs(a+2.147)<3.29)z=.27+.14*clamp(Math.floor((r-124.08)/.27),0,2);
    if(r>126.78&&r<127.31&&[0,2.13,-2.13].some(dx=>Math.abs(a+2.147-dx)<.24))return -1;
   }
  }
  return water&&!road?-1:z
 }
 // A legacy save or the last position in a room can be on a new lamp
 // footing. Only repair those positions, preserving yaw and item identity.
 clearPost(p){
  const yard=window.CampusLights;
  if(!yard?.active(state)||!yard.posts.some(a=>hypot(a.x-p.x,a.y-p.y)<.46)||this.floor(p.x,p.y)>=0)return p;
  const [x,y,z]=this.land(p.x,p.y);
  return {...p,x,y,z}
 }
 land(x,y){
  for(let r=0;r<150;r+=.8)for(let a=0;a<6.28;a+=.24){
   let u=x+r*sin(a),v=y+r*cos(a),z=this.floor(u,v);if(z>=0)return [u,v,z]
  }
  return [...d.navigation.nodes[0],0]
 }
}
class RoadNetwork{
 constructor(g,flag){
  this.nodes=g.nodes;this.edges=this.nodes.map(()=>[]);
  let undirected=this.nodes.map(()=>[]);
  for(let [i,j,f,b] of g.links){
   if(!((f|b)&flag))continue;
   let m=dist(this.nodes[i],this.nodes[j]);
   if(f&flag)this.edges[i].push([j,m]);if(b&flag)this.edges[j].push([i,m]);
   undirected[i].push(j);undirected[j].push(i)
  }
  this.main=[];let marked=new Set;
  for(let start in undirected){
   if(marked.has(+start))continue;
   let comp=[+start];marked.add(+start);
   for(let i of comp)for(let j of undirected[i])if(!marked.has(j)){marked.add(j);comp.push(j)}
   if(comp.length>this.main.length)this.main=comp
  }
 }
 snap(p){let best=Infinity,id=-1;for(let i of this.main){let l=dist(p,this.nodes[i]);if(l<best){best=l;id=i}}return id}
 path(s,t,closed=null){
  let costs=new Float64Array(this.nodes.length).fill(Infinity),prev=new Int32Array(this.nodes.length).fill(-1),heap=[];
  function push(n){
   let i=heap.length;
   while(i&&heap[(i-1)>>1][0]>n[0]){heap[i]=heap[(i-1)>>1];i=(i-1)>>1}heap[i]=n
  }
  function pop(){
   let p=heap[0],q=heap.pop();if(!heap.length)return p;
   let i=0;while(2*i+1<heap.length){let k=i*2+1;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;
    if(heap[k][0]>=q[0])break;heap[i]=heap[k];i=k}heap[i]=q;return p
  }
  let nearest=s,minimum=Infinity;
  costs[s]=0;push([0,s,0]);
  while(heap.length){
   let [,i,g]=pop();if(i===t)break;if(costs[i]<g)continue;
   if(closed){
    const gap=dist(this.nodes[i],this.nodes[t]);
    if(gap<minimum){nearest=i;minimum=gap}
   }
   for(let [j,m] of this.edges[i])if(costs[j]>g+m&&!closed?.get(i)?.has(j)){costs[j]=g+m;prev[j]=i;push([g+m+dist(this.nodes[j],this.nodes[t]),j,g+m])}
  }
  // A one-way entry may be unreachable from inside campus. Driving can
  // finish at a nearby reachable junction instead of taking the wrong way.
  if(!isFinite(costs[t])){
   if(!closed||minimum>85)return [];
   t=nearest
  }
  let a=[];for(let i=t;i!==-1;i=prev[i])a.push(this.nodes[i]);return a.reverse()
 }
}
const collision=new CollisionSystem,net={walk:new RoadNetwork(d.navigation,1),bike:new RoadNetwork(d.navigation,2),car:new RoadNetwork(d.navigation,4)};
const player={x:0,y:0,z:0,yaw:0},state={player,camera:{},mode:'walk',rain:false,time:'晨光',quality:'auto',dt:0,elapsed:0,route:[]};
const pos=()=>[player.x,player.y];
const keyPlaces=['思源门','思源门花坛','思源湖小广场','思源湖','图书信息楼','包玉刚图书馆','东上院','东中院','东下院','凯旋门','东大门','菁菁堂','陈瑞球楼','第一餐饮大楼','上院','下院','霍英东体育中心','致远湖','李政道图书馆'];
class BuildingManager{
 constructor(){
  this.places=[...d.buildings,...d.extra10.filter(r=>!d.areas.some(a=>a.id===r.id)),...d.areas.filter(o=>o.name),...d.pois.filter(o=>o.name&&(o.kind==='gate'||o.kind==='underpass'||o.kind==='landmark'||['west','welcome11','sjtu214','n2835240260','n2835240281'].includes(o.id)))].map(f=>{
   let name=f.id==='w130800047'?'捭阖塘 · 九曲桥':f.id==='w279301643'?'主图书馆':f.id==='n2835240281'?'百岁雄风':f.name||'建筑 '+f.id,rank=keyPlaces.indexOf(name);
   let aliases=[f.name,...(f.aliases||[]),f.id==='w279495023'?'人工智能学院 闵行办公室':'',f.name.includes('机械与动力学院')?'机械与动力工程学院 机动学院':'',f.id==='w283276215'?'电子信息与电气工程学院 电院':'',f.name.replace('餐饮大楼','食堂').replace('第',''),f.id==='r16439960'?'光彪楼 致远学院':'',f.tags?.['name:en'],f.tags?.alt_name,f.id,f.kind==='dorm'?'宿舍 公寓':'',f.kind==='dining'?'食堂':'',f.id==='w279301643'?'主图书馆 主馆 图书信息楼':'',f.id==='n3268435577'?'南大门':''].join(' ');
   return {f,name,rank:rank<0?f.name?100:200:rank,terms:(name+aliases).toLowerCase(),p:f.position?.slice(0,2)||mean(f.points),target:f.walkDoor||f.entry||mean(f.points)}
  }).sort((a,b)=>a.rank-b.rank)
 }
 nearest(p){let best=Infinity,item;for(let e of this.places){let l=dist(p,e.p);if(e.f.name&&l<best){best=l;item=e}}return item}
}
const manager=new BuildingManager,places=manager.places;
let drag,chosen=places[0],pitch=.05,speed=0,vz=0,keys=new Set,joy=[0,0],look=[0,0];
// Ground speed is measured in m/s. The car's saved setting is the
// automatic route follower's target speed in km/h.
const modes={walk:'步行',bike:'骑行',fly:'飞行',car:'汽车'};
const CAR_FOLLOW_MAX=90,limits={walk:1.85,bike:8};
const defaults={walk:1,bike:1,fly:1,car:30},rates={...defaults};
const paceKey='sjtu.motion.v2';
const validRate=(mode,n)=>mode==='car'?Math.round(clamp(n,1,CAR_FOLLOW_MAX)):Math.round(clamp(n,.25,3)*20)/20;
try{
 const saved=JSON.parse(window.localStorage.getItem(paceKey));
 for(const mode of Object.keys(rates))if(Number.isFinite(saved?.[mode]))rates[mode]=validRate(mode,saved[mode])
}catch{} // Some browsers deny persistent storage to file: pages.
const drive=state.drive={distance:0,speed:0,steer:0,braking:false,orbit:0,delay:0,reverseWait:0};
const rate=()=>rates[state.mode];
const flyRate=()=>clamp(player.z*.9,12,290);
const cruise=mode=>mode==='car'?rates.car/3.6:(mode==='bike'?4.5:1.5)*rates[mode];
function motionLabel(){
 $('modeLabel').textContent=state.game==='world'?'剧情模式':state.pulse?'对战':'游览 · '+modes[state.mode];
 const k=state.mode,n=rate(),car=k==='car',label=car?n+' km/h':n+'×';
 const slider=$('pace'),min=car?1:.25,max=car?CAR_FOLLOW_MAX:3;
 $('paceLabel').textContent=label;$('paceValue').textContent=label;
 slider.min=min;slider.max=max;slider.step=car?1:.05;
 slider.value=String(n);slider.setAttribute('aria-valuetext',car?'跟随车速每小时 '+n+' 公里':n+' 倍');
 $('paceTitle').textContent=car?'自动跟随车速':modes[k]+'速度';
 $('paceInfo').textContent=car?'用于沿已规划路线自动跟随':k==='fly'?'随高度变化 · '+(flyRate()*n).toFixed(1)+' m/s':
   (k==='walk'?'步速 ':'常速上限 ')+(limits[k]*3.6*n).toFixed(1)+' km/h';
 $('slower').disabled=n<=min;$('faster').disabled=n>=max;$('paceReset').disabled=n===defaults[k];
 document.querySelectorAll('[data-rate]').forEach(b=>{
  b.hidden=car!==(b.dataset.unit==='kmh');
  b.setAttribute('aria-pressed',!b.hidden&&Number(b.dataset.rate)===n)
 });
 const speedButton=$('speedBtn');
 speedButton.setAttribute('data-follow-speed',String(car));
 speedButton.setAttribute('aria-label',(car?'自动跟随车速':modes[k]+'速度')+' '+label+'，调节速度');
 speedButton.title=car?'调节自动跟随车速（− / +）':'调节移动速度（− / +）';
 $('mobileSpeed').hidden=k!=='car'&&k!=='bike'
}
function setRate(n){
 if(!Number.isFinite(n))return;
 rates[state.mode]=validRate(state.mode,n);
 try{window.localStorage.setItem(paceKey,JSON.stringify(rates))}catch{}
 motionLabel();nav.measure()
}
function nudge(sign){setRate(rate()+sign*(state.mode==='car'?1:.25))}
function pacePanel(show){
 $('pacePanel').hidden=!show;
 $('speedBtn').setAttribute('aria-expanded',String(show));
 if(show){$('settings').hidden=true;motionLabel()}
}
const arc=a=>atan2(sin(a),cos(a));
const CAR_HALF_LENGTH=2.37,CAR_HALF_WIDTH=1.08,CAR_HEIGHT=1.45,WALK_RADIUS=.25;
function carClearance(car,person){
 if(person.z>=car.z+CAR_HEIGHT||person.z+1.65<=car.z)return Infinity;
 const dx=person.x-car.x,dy=person.y-car.y,s=sin(car.yaw),c=cos(car.yaw);
 const longitudinal=Math.abs(dx*s+dy*c)-CAR_HALF_LENGTH;
 const lateral=Math.abs(dx*c-dy*s)-CAR_HALF_WIDTH;
 return hypot(Math.max(0,longitudinal),Math.max(0,lateral))+
  Math.min(0,Math.max(longitudinal,lateral))-WALK_RADIUS
}
function carApproaches(from,to,person,margin=0){
 if(person.mode!=='walk'||!!from.play!==!!person.play||!person.hp)return false;
 const clearance=carClearance(to,person);
 return clearance<=margin&&clearance<carClearance(from,person)-.00001
}
// Routes use the road graph. Free driving only needs space for the car.
class CarLanes{
 constructor(){
  const roads=new Map(d.roads.map(r=>[r.id,r])),main=new Set(net.car.main);
  this.lanes=[];this.cells=new Map;
  this.closed=new Map;this.verified=new Set;
  this.index=new Map(net.car.nodes.map((p,i)=>[p,i]));
  this.apron=d.areas.find(r=>r.id==='w539852474').points;
  this.librarySteps=[libraryXY(21.78,-9.54),libraryXY(42.22,-9.54),libraryXY(42.22,1.67),libraryXY(21.78,1.67)];
  for(const [i,j,f,b,id] of d.navigation.links){
   if(!((f|b)&4)||!main.has(i))continue;
   const a=net.car.nodes[i],q=net.car.nodes[j],width=roads.get(id).width/2;
   const seg={a,q,width,f:f&4,b:b&4,yaw:atan2(q[0]-a[0],q[1]-a[1])};
   this.lanes.push(seg);
   const [x,X,y,Y]=extent([a,q]);
   for(let u=Math.floor((x-width)/16);u<=Math.floor((X+width)/16);u++)
    for(let v=Math.floor((y-width)/16);v<=Math.floor((Y+width)/16);v++){
     const key=u*10000+v;
     if(!this.cells.has(key))this.cells.set(key,[]);
     this.cells.get(key).push(seg)
    }
  }
 }
 paved(x,y){
  const p=[x,y],lanes=this.cells.get(Math.floor(x/16)*10000+Math.floor(y/16));
  return !!lanes&&lanes.some(({a,q,width})=>dist(p,project(p,a,q))<width-.32)
 }
 floor(x,y,yaw){
  const s=sin(yaw),c=cos(yaw);
  if(!this.paved(x,y)||!this.paved(x+1.364*s,y+1.364*c)||!this.paved(x-1.364*s,y-1.364*c))return -1;
  return this.ground(x,y,yaw,true)
 }
 ground(x,y,yaw,onRoute=false){
  if(x<=xmin-24||x>=xmax+24||y<=ymin-24||y>=ymax+24)return -1;
  const s=sin(yaw),c=cos(yaw);
  const z=collision.floor(x,y);
  if(z<0||(onRoute&&inside([x,y],this.apron)))return -1;
  // Segment/rectangle intersection catches narrow posts and edges between
  // ground probes, including the mirrors. Test in the car's local frame.
  const intersects=ring=>{
   const last=ring[ring.length-1];
   let u=(last[0]-x)*s+(last[1]-y)*c,v=(last[0]-x)*c-(last[1]-y)*s;
   for(const p of ring){
    const U=(p[0]-x)*s+(p[1]-y)*c,V=(p[0]-x)*c-(p[1]-y)*s;
    if(Math.min(u,U)<=CAR_HALF_LENGTH&&Math.max(u,U)>=-CAR_HALF_LENGTH&&
       Math.min(v,V)<=CAR_HALF_WIDTH&&Math.max(v,V)>=-CAR_HALF_WIDTH&&
       Math.abs(u*V-v*U)<=CAR_HALF_LENGTH*Math.abs(V-v)+CAR_HALF_WIDTH*Math.abs(U-u))return true;
    u=U;v=V
   }
   return false
  };
  if(onRoute&&intersects(this.apron))return -1;
  // A car must not straddle the three treads. Sampling each bumper
  // against a wheelbase centred on the middle step used to miss them.
  if(Math.abs(x-289)<16&&Math.abs(y-315)<16&&!state.room?.legacyPlaza&&
     (inside([x,y],this.librarySteps)||intersects(this.librarySteps)))return -1;
  for(let i=Math.floor((x-2.62)/32);i<=Math.floor((x+2.62)/32);i++)
   for(let j=Math.floor((y-2.62)/32);j<=Math.floor((y+2.62)/32);j++)
    for(const obj of collision.grid.get(i*10000+j)||[]){
     if(obj.a||obj.tread||obj.grade||obj.kind==='water'||obj.localLamp&&!window.CampusLights.active(state))continue;
     if(intersects(obj.points)||obj.holes?.some(intersects))return -1
    }
  for(const u of [-2.26,0,2.26])for(const v of [-.88,0,.88]){
   if(!u&&!v)continue;
   const X=x+u*s+v*c,Y=y+u*c-v*s,h=collision.floor(X,Y);
   if(h<0||Math.abs(h-z)>(onRoute ? .24 : .48))return -1
  }
  return z
 }
 route(p,t){
  const g=net.car,s=g.snap(p),end=g.snap(t);
  // The graph has already been filtered for clearance at the kerb.
  // Probe against the final web geometry too, including steps, railings
  // and other local details. Cache each result across replans.
  for(let attempt=0;attempt<12;attempt++){
   const path=g.path(s,end,this.closed);
   let clear=true;
   for(let k=1;k<path.length;k++){
    const a=path[k-1],b=path[k],i=this.index.get(a),j=this.index.get(b);
    const key=Math.min(i,j)*g.nodes.length+Math.max(i,j);
    if(this.verified.has(key))continue;
    const n=Math.ceil(dist(a,b)/.72),yaw=atan2(b[0]-a[0],b[1]-a[1]);
    for(let l=0;l<=n;l++){
     if(this.floor(a[0]+(b[0]-a[0])*l/n,a[1]+(b[1]-a[1])*l/n,yaw)>=0)continue;
     for(const [u,v] of [[i,j],[j,i]]){
      if(!this.closed.has(u))this.closed.set(u,new Set);
      this.closed.get(u).add(v)
     }
     clear=false;break
    }
    this.verified.add(key)
   }
   if(clear)return path
  }
  return []
 }
}
// Both modes use the same validated parking bays, with independent vehicles.
const originalSpawns=[
 [-400,-420,0],[-517,-310,0],[-119,413,Math.PI/2],[317,-175,.354],
 // The fifth car faces along the level drop-off east of the main stairs.
 [...libraryXY(49,-12.46),Math.atan2(.932894,.360151)],[-771,263,0],[790,-78,0]
].map(([x,y,yaw])=>({x,y,yaw}));
// In pre-migration rooms the host may still use the old library drop-off.
originalSpawns[4].legacy={x:288,y:309,z:collision.floor(288,309),yaw:0};
const combatSpawns=[...originalSpawns,...d.interactiveParking].map(pose=>({
 ...pose,z:Math.max(0,collision.floor(pose.x,pose.y)),play:true
}));
const vehicleSpawns=[...combatSpawns,...combatSpawns.map(car=>({...car,play:false}))];
function canBoardCar(person,car){
 const distance=hypot(person.x-car.x,person.y-car.y);
 if(distance>3.25||Math.abs(person.z-car.z)>.9)return false;
 for(let d=.25;d<distance;d+=.25){
  const t=d/distance;
  if(collision.floor(person.x+(car.x-person.x)*t,person.y+(car.y-person.y)*t)<0)return false
 }
 return true
}
function nearestParkedCar(){
 let match,distance=Infinity;
 for(const car of state.cars||[]){
  if(car.play!==!!state.pulse||car.driver!=null||!car.hp||!canBoardCar(player,car))continue;
  const gap=hypot(player.x-car.x,player.y-car.y);
  if(gap<distance){match=car;distance=gap}
 }
 return match
}
function carExitSpot(pose){
 const {x,y,yaw}=pose,s=sin(yaw),c=cos(yaw);
 for(const [u,v] of [[0,1.58],[0,-1.58],[-2.85,0],[2.85,0]]){
  const X=x+s*u+c*v,Y=y+c*u-s*v,z=collision.floor(X,Y);
  if(z>=0)return {x:X,y:Y,z,yaw}
 }
 const [X,Y,z]=collision.land(x,y);
 return {x:X,y:Y,z,yaw}
}
function vehicleOverlap(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(hypot(dx,dy)>5.25)return false;
 for(const dir of [a.yaw,b.yaw]){
  const turn=a.yaw+b.yaw-2*dir,s=Math.abs(sin(turn)),c=Math.abs(cos(turn));
  if(Math.abs(dx*sin(dir)+dy*cos(dir))>=CAR_HALF_LENGTH*(1+c)+CAR_HALF_WIDTH*s||
     Math.abs(dx*cos(dir)-dy*sin(dir))>=CAR_HALF_WIDTH*(1+c)+CAR_HALF_LENGTH*s)return false
 }
 return true
}
let lanes;
function parkingGround({x,y,yaw}){
 lanes??=new CarLanes;
 return lanes.ground(x,y,yaw)
}
function resetDrive(){
 speed=vz=0;
 Object.assign(drive,{speed:0,steer:0,braking:false,orbit:0,delay:0,reverseWait:0})
}
function moveCar(x,y,dir,ds){
 const z=lanes.ground(x,y,dir);
 if(z<0){speed=drive.speed=0;drive.braking=true;return 'terrain'}
 const next={x,y,z,yaw:dir},guests=state.room?.others;
 for(const parked of state.cars||[]){
  if(parked.play!==!!state.pulse||parked.driver!=null||!parked.hp||Math.abs(z-parked.z)>CAR_HEIGHT)continue;
  if(vehicleOverlap(next,parked)&&!vehicleOverlap(player,parked)){
   speed=drive.speed=0;drive.braking=true;return 'terrain'
  }
 }
 if(guests?.size){
  const from={...player,play:state.pulse};
  for(const guest of guests.values()){
   if(!carApproaches(from,next,guest))continue;
   speed=drive.speed=0;drive.braking=true;
   if(state.room.contactPedestrian(guest.id,next))hint('碰到步行玩家，已刹车');
   return 'player'
  }
 }
 Object.assign(player,next);
 drive.distance+=ds
}
function driveCar(dt,u,w,brake,run){
 const prev=speed,throttle=clamp(u,-1,1);
 const toward=(v,t,dv)=>v+clamp(t-v,-dv,dv);
 const stopping=brake||prev*throttle<0;
 const drag=(prev<0 ? .045 : .0042)*prev*prev;
 if(stopping){
  speed=toward(prev,0,dt*((brake?10.5:6.2)+drag));
  if(!speed&&throttle<0)drive.reverseWait=.24
 }else if(throttle<0&&drive.reverseWait>0)drive.reverseWait-=dt;
 else{
  drive.reverseWait=0;
  // Apply throttle as acceleration. Rolling resistance and drag naturally
  // reduce acceleration with speed, independently of the route setting.
  const traction=throttle<0 ? 2.9 : run ? 4.6 : 3.2;
  speed=toward(prev,0,dt*((throttle ? .17 : .74)+drag))+dt*throttle*traction
 }
 drive.braking=!!stopping;
 const maxSteer=.61/(1+.012*speed*speed);
 drive.steer=toward(drive.steer,clamp(w,-1,1)*maxSteer,dt*(w?1.92:2.45));
 // Bicycle model at the midpoint of the two axles. Signed travel reverses
 // the steering arc and wheel roll when backing up.
 const travel=dt*(speed+prev)*.5,n=Math.ceil(Math.abs(travel)/.18);
 const slip=Math.atan(.5*Math.tan(drive.steer));
 for(let i=0;i<n;i++){
  const ds=travel/n,da=ds*2*sin(slip)/2.727,h=player.yaw+slip+da*.5;
  if(moveCar(player.x+ds*sin(h),player.y+ds*cos(h),player.yaw+da,ds))break
 }
 drive.speed=speed;
 drive.delay=Math.max(0,drive.delay-dt);
 if(!drive.delay&&Math.abs(speed)>.05)drive.orbit*=Math.exp(-dt*3.7)
}
class NavigationSystem{
 stop(){preview.cancel();this.target=null;state.route=[];$('routeBox').hidden=true}
 start(o){preview.cancel();this.target=o;$('destination').textContent=o.name;$('routeBox').hidden=false;this.calc()}
 calc(){
  if(!this.target)return;
  const g=net[state.mode]||net.walk,p=pos();
  const road=state.mode==='car'||(state.mode==='bike'&&this.target.f.walkDoor);
  const t=road&&this.target.f.roadPoint||this.target.target;
  state.route=state.mode==='car'?lanes.route(p,t):g.path(g.snap(p),g.snap(t));
  this.last=p;this.measure()
 }
 measure(){
  if(!this.target)return;
  let a=state.route,p=pos(),mode=state.mode==='fly'?'walk':state.mode;
  if(!a.length){$('follow').hidden=true;$('eta').textContent='该方向暂无连通路线';return}
  let approach=dist(p,a[0]),m=approach;for(let i=1;i<a.length;i++)m+=dist(a[i],a[i-1]);
  let goal=a.find(q=>dist(q,p)>6)||a.at(-1);
  $('pointer').style.transform='rotate('+(atan2(goal[0]-p[0],goal[1]-p[1])-player.yaw)+'rad)';
  const arrived=!preview.active&&m<5;
  $('follow').hidden=arrived||state.mode==='fly'||(!preview.active&&approach>6);
  $('eta').textContent=arrived?'已到达附近路口':(approach>6?'距路线 '+Math.round(approach)+' m · ':'') +modes[mode]+' · '+Math.round(m)+' m · 约 '+Math.ceil(m/(cruise(mode)*60))+' 分钟'
 }
 tick(){if(this.target){if(!preview.active&&dist(pos(),this.last)>4)this.calc();else this.measure()}}
}
const nav=new NavigationSystem;
// Follow the route chosen in the map. Short collision probes also cover
// corners during slow software frames.
class RoutePreview{
 active=false;
 cancel(){
  if(!this.active)return;
  this.active=false;resetDrive();
  $('follow').textContent='自动跟随';$('follow').setAttribute('aria-pressed','false');
  nav.last=pos()
 }
 toggle(){if(state.pulse)return;
  if(state.interiors?.footOnly){
   state.interiors.notify(state.interiors.seated?'起身后才能自动跟随':state.interiors.inside?'走出建筑后可自动跟随室外路线':'请先走到外侧平地再自动跟随');return
  }
  if(this.active){this.cancel();return}
  if(!nav.target||$('follow').hidden||state.mode==='fly')return;
  stop();nav.calc();
  if(!state.route.length||$('follow').hidden)return;
  let p=pos(),q=state.route[0];
  // Rejoin the current segment without backtracking to its first vertex.
  if(state.route.length>1)q=project(p,q,state.route[1]);
  state.route=[q,...state.route.slice(1)];
  this.active=true;this.lastTime=performance.now();
  state.lens=0;state.detailLens=false;
  pitch=state.mode==='car'?-.254:state.mode==='bike'?-.21:-.045;
  if(state.mode==='car'){
   // Round the route corners inside the intersection. Keep exact endpoints.
   const a=state.route,rounded=[a[0]];
   for(let i=1;i<a.length-1;i++){
    const p=a[i-1],q=a[i],r=a[i+1],m=dist(p,q),n=dist(q,r);
    if(Math.min(m,n)<.02||dist(p,r)>.9995*(m+n)){rounded.push(q);continue}
    const w=Math.min(3.3,m*.46,n*.46);
    const start=q.map((v,k)=>v+(p[k]-v)*w/m),end=q.map((v,k)=>v+(r[k]-v)*w/n);
    for(let j=0;j<=6;j++){
     const t=j/6;
     rounded.push(q.map((v,k)=>(1-t)**2*start[k]+2*t*(1-t)*v+t*t*end[k]))
    }
   }
   if(a.length>1)rounded.push(a.at(-1));
   state.route=rounded
  }
  $('follow').textContent='停止跟随';$('follow').setAttribute('aria-pressed','true')
 }
 advance(dt){
  if(!this.active)return;
  const bike=state.mode==='bike',car=state.mode==='car',pace=cruise(state.mode),a=state.route;
  speed=car?pace:bike?pace/rate():0;
  if(car)drive.speed=speed;
  let budget=clamp(dt,0,2.5)*pace;
  while(a.length&&budget>0){
   let q=a[0],p=pos(),m=dist(p,q),step=Math.min(m,budget,.16);
   if(m<1e-6){a.shift();continue}
   const x=p[0]+(q[0]-p[0])*step/m,y=p[1]+(q[1]-p[1])*step/m;
   if(car){
    const dir=atan2(q[0]-p[0],q[1]-p[1]),delta=arc(dir-player.yaw);
    drive.steer=clamp(delta*1.5,-.58,.58);
    // Align on departure or on rejoining a route, then ease through curves.
    const yaw=player.yaw+(Math.abs(delta)>1.12?delta:delta*Math.min(1,step/.78));
    const obstacle=moveCar(x,y,yaw,step);
    if(obstacle){
     this.cancel();nav.calc();
     if(obstacle==='terrain')hint('前方空间不足，请手动驾驶');
     return
    }
   }else{
    const z=movementFloor(x,y);
    if(z<0){this.cancel();nav.calc();hint('前方无法通过，请手动移动');return}
    player.x=x;player.y=y;player.z=z
   }
   budget-=step;
   if(step>=m-1e-6)a.shift()
  }
  if(!a.length){
   this.cancel();state.route=[pos()];nav.measure();return
  }
  if(car)return;
  // Aim several metres ahead through bends, using the shortest angular arc.
  let q=pos(),ahead=bike?6:3;
  for(let next of a){
   let m=dist(next,q);
   if(m>=ahead){q=[q[0]+(next[0]-q[0])*ahead/m,q[1]+(next[1]-q[1])*ahead/m];break}
   ahead-=m;q=next
  }
  let angle=atan2(q[0]-player.x,q[1]-player.y)-player.yaw;
  player.yaw+=atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*6))
 }
 update(t){
  let dt=(t-this.lastTime)/1000;
  this.lastTime=Math.max(this.lastTime,t);
  if(dt>0)this.advance(dt)
 }
}
const preview=new RoutePreview;
$('follow').onclick=()=>preview.toggle();
document.addEventListener('visibilitychange',()=>{if(document.hidden)preview.cancel()});
function releaseControls({keepLook=false}={}){
 preview.cancel();keys.clear();joy=[0,0];pacePanel(false);
 if(keepLook)return;
 look=[0,0];drag=null;
 if(document.pointerLockElement){state.unlocking=true;document.exitPointerLock?.()}
}
function stop(options){releaseControls(options);resetDrive()}
let carPush;
function movementFloor(x,y){
 if(x<=xmin-24||x>=xmax+24||y<=ymin-24||y>=ymax+24)return -1;
 const ground=state.interiors?.floor(x,y,player.z)??collision.floor(x,y),others=state.room?.others;
 if(ground<0||state.mode!=='walk')return ground;
 const next={x,y,z:player.z};
 for(const parked of state.cars||[]){
  if(parked.play!==!!state.pulse||parked.driver!=null||!parked.hp)continue;
  const clearance=carClearance(parked,next);
  if(clearance<0&&clearance<carClearance(parked,player))return -1
 }
 for(const other of others?.values()||[]){
  if(other.mode!=='car'||!!other.play!==!!state.pulse)continue;
  const clearance=carClearance(other,next);
  if(clearance<0&&clearance<carClearance(other,player))return -1
 }
 return ground
}
function pushByCar(x,y){carPush={x,y,time:.22}}
function updateCarPush(dt){
 if(!carPush)return;
 if(state.mode!=='walk'||!state.hp){carPush=null;return}
 const elapsed=Math.min(carPush.time,dt);
 const steps=Math.max(1,Math.ceil(elapsed*30));
 const dx=carPush.x*elapsed/(.22*steps),dy=carPush.y*elapsed/(.22*steps);
 for(let i=0;i<steps;i++){
  if(movementFloor(player.x+dx,player.y)>=0)player.x+=dx;
  if(movementFloor(player.x,player.y+dy)>=0)player.y+=dy
 }
 carPush.time-=elapsed;
 if(carPush.time<=0)carPush=null
}
function boardNearbyCar(){
 const car=state.mode==='walk'&&nearestParkedCar();
 if(!car){hint('请步行靠近地图上标记的车辆');return}
 state.room?.board(car.id)
}
function change(mode){
 if(state.interiors?.footOnly){
  if(mode!=='walk'&&!state.pulse)state.interiors.notify(state.interiors.seated?'请先起身再切换出行方式':state.interiors.inside?'请先步行走出建筑':'请先走到外侧平地再切换出行方式');
  return
 }
 if(state.hp===0||state.pulse&&mode!=='walk')return;
 if(mode==='car'){if(state.mode!=='car')boardNearbyCar();return}
 if(state.vehicle!=null)state.room.unboard(true);
 stop();
 setTravelMode(mode)
}
function setTravelMode(mode){
 carPush=null;state.mode=mode;state.lens=0;state.detailLens=false;
 if(mode==='car')pitch=-.254;
 else if(mode==='fly'){player.z=Math.max(108,player.z);pitch=-.68}
 else{[player.x,player.y,player.z]=collision.land(clamp(player.x,xmin-24,xmax+24),clamp(player.y,ymin-24,ymax+24));pitch=mode==='bike'?-.22:.04}
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 $('action').textContent={walk:'跳跃',bike:'刹车',car:'刹车',fly:'上升'}[mode];$('extra').textContent=mode==='fly'?'下降':'加速';
 motionLabel();nav.calc();hint({car:'W 前进　·　S 减速 / 倒车　·　A / D 转弯　·　空格刹车',walk:'WASD 移动　·　拖动转向　·　Shift 奔跑　·　空格跳跃',bike:'W 前进　·　S 减速 / 后退　·　A / D 转向　·　空格刹车',fly:'WASD 移动　·　滚轮升降　·　Shift 加速'}[mode])
}
let timer;
function hint(msg){$('hint').textContent=msg;$('hint').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('hint').style.opacity=0,5800)}
const thirdEntrance=thirdXY(49.3,35.2);
function teleport(o){if(state.pulse||state.hp===0)return;
 if(state.interiors?.footOnly)state.interiors.reset();
 nav.stop();
 if(state.mode==='car')change('walk');
 const closeUp=['w279490034','east13-stage','east13-island','w154260410','south13-gym','w157184431'].includes(o.f.id)
   &&Object.values(d.views12||{}).find(s=>s.place===o.f.id)?.pose;
 const scenic=closeUp||(o.f.id==='w279309249'?d.views10.sjtuSign?.pose:null)||d.views10[o.f.id]?.pose||d.views9[o.f.id]?.pose||d.views8[o.f.id]||{
 west:[-516.6,-309.8,.501,-.091,.765],
 w539852457:[...thirdXY(44,6.7),-1.824,.197,.876],
 w279301641:[...thirdEntrance,-1.772,.191,.919],
 w539852458:[...thirdXY(45,70),-1.57,.189,.875],
 w130800047:[...thirdXY(23.92,-19.41),-.372,.109,.943],
 welcome11:[-382.28513884811036, -487.93894686078386, -0.8131191170467045, -0.116, 0.615],
 sjtu300:[-353.34,-592.33,-.355,.079,.63],
 w160630448:[-433,-194,-3.116,.042,.46],
 w279301643:[296,297.392,-.369,.213,.87],
 w1467754477:[221.458,260.039,-.494,.088,.92],
 w279301638:[-375,-213,.955,.29,1.08],
 w279302448:[-369,-305,1.14,.22,.96],
 w279302446:[-398,-389.1,1.214,.115,.836],
 w279309910:[-556,-245,.51,.114,.98],
 w279302450:[-442.98,-180.8,.004,.156,.953],
 n2835240260:[-413,-188.6,-.493,.057,.807],
 w292024319:[-395,-319,-.846,.151,.8],
 n2835240281:[-420,-425,-.077,.19,.81],
 sjtu214:[-421,-437,0,.073,.77]}[o.f.id]||Object.values(d.views10).find(v=>v.place===o.f.id&&!v.altitude&&v.group!=='运动场地')?.pose||d.streetViews10[o.f.id];
 if(scenic){
  [player.x,player.y,player.z]=collision.land(scenic[0],scenic[1]);player.yaw=scenic[2];
  change(state.mode==='bike'?'bike':'walk');if(state.mode==='walk'){pitch=scenic[3];state.lens=scenic[4]}return
 }
 let g=net[state.mode]||net.walk,a=o.target,b=g.nodes[g.snap(a)];
 if(dist(b,o.p)<18){
  let best=1e6;
  for(let i of g.main){let q=g.nodes[i],l=dist(q,a);if(l<16||l>50)continue;let z=l+Math.max(0,dist(a,o.p)+l-dist(q,o.p))*2;if(z<best){best=z;b=q}}
 }
 [player.x,player.y,player.z]=collision.land(...b);player.yaw=atan2(o.p[0]-player.x,o.p[1]-player.y);
 change(state.mode==='bike'?'bike':'walk');if(state.mode==='walk')pitch=.095
}
function home(){if(state.pulse)return;
 if(state.interiors?.footOnly)state.interiors.reset();
 nav.stop();change('walk');[player.x,player.y,player.z]=collision.land(-448,-371);
 player.yaw=.081;pitch=.048;state.lens=.48;chosen=places.find(o=>o.f.id==='w160630448')||places[0]
}
function overview(){if(state.pulse||state.hp===0)return;
 if(state.interiors?.footOnly)state.interiors.reset();
 change('fly');[player.x,player.y]=center;player.z=Math.min(3000,Math.max(ymax-ymin,(xmax-xmin)*innerHeight/innerWidth)*.91);player.yaw=0;pitch=-1.563}
class VehicleController{
 update(dt,u,w,brake,run){
  if(!brake)speed=clamp(speed+u*dt*(u<0&&speed>0?5:3.2),-1.6,run?11:limits.bike);
  const drag=brake?12:speed<0&&!u?5:.23+.012*speed*speed;
  speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*drag);
  player.yaw+=w*dt*rate()*clamp(Math.abs(speed)*.55,1.15,1.65);
  return speed*dt*rate()
 }
}
const vehicle=new VehicleController;
class PlayerController{
 update(dt){
  const k=(...codes)=>+codes.some(c=>keys.has(c)),fly=state.mode==='fly';
  const arrows=k('ArrowRight')-k('ArrowLeft'),freeLook=state.mode==='walk'&&state.game==='world';
  let u=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-joy[1],run=k('ShiftLeft','ShiftRight');
  let w=joy[0]+(freeLook?k('KeyD')-k('KeyA'):k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'));
  // While examining a package, turning rotates it instead of the player.
  // Let movement restore free look even when a rail stops the actual step.
  if(state.interiors?.scene?.merch&&(Math.abs(u)>.06||Math.abs(w)>.06))state.interiors.putBack();
  turn((look[0]+(freeLook?arrows:0))*dt*2.3,look[1]*dt*1.6);
  if(state.interiors?.seated)return;
  if(state.mode==='car'){driveCar(dt,u,w,k('Space'),run);return}
  if(state.world&&run&&(u||w))run=state.world.sprint(dt);
  let step=dt*(state.pulse?(run?6.6:4.1):rate()*(run?5.2:limits.walk))/Math.max(1,hypot(u,w));
  if(fly){
   let m=flyRate()*rate()*(run?2.8:1);
   player.z=clamp(player.z+dt*m*(k('KeyE','Space')-k('KeyQ')),1.65,3000);
   step=dt*m/Math.max(1,hypot(u,w))
  }else if(state.mode==='bike'){
   step=vehicle.update(dt,u,w,k('Space'),run);u=1;w=0
  }
  if(state.mode==='walk'&&state.lens&&(u||w)){state.detailLens=false;state.lens=Math.min(1.08,state.lens+dt*.96)}
  let s=sin(player.yaw),c=cos(player.yaw),dx=(s*u+c*w)*step,dy=(c*u-s*w)*step;
  if(fly){player.x=clamp(player.x+dx,xmin-700,xmax+700);player.y=clamp(player.y+dy,ymin-700,ymax+700);return}
  const room=state.interiors?.scene;
  if(room?.conveyor&&(room.inside||room.onPassage)&&state.mode==='walk'){
   const shift=room.conveyor(player,dt);
   dx+=room.site.c*shift;dy+=room.site.s*shift;
  }
  let n=Math.max(1,Math.ceil(hypot(dx,dy)/.16));
  for(let i=0;i<n;i++){
   let x=player.x+dx/n,y=player.y+dy/n;
   if(state.interiors?.inside||state.interiors?.scene?.onPassage){
    state.interiors.scene.walkStep(player,x,y,movementFloor);
   }else{
    if(movementFloor(x,player.y)>=0)player.x=x;else if(Math.abs(dx)>.001)speed*=.8;
    if(movementFloor(player.x,y)>=0)player.y=y;else if(Math.abs(dy)>.001)speed*=.8
   }
   const landing=state.interiors?.floor(player.x,player.y,player.z);
   if(landing>player.z&&landing-player.z<=.33)player.z=landing;
  }
  this.gravity(dt)
 }
 gravity(dt){
  const step=state.interiors?.floor(player.x,player.y,player.z);
  const ground=step??collision.floor(...pos());
  // -1 is a blocked sample, never a terrain height. A position restored
  // during streaming can sit inside the original, still-closed facade.
  if(ground<0){vz=0;return}
  if(step!=null&&vz<=0&&player.z-ground<.28){player.z=ground;vz=0;return}
  vz-=9.81*dt;player.z+=vz*dt;
  if(player.z<=ground){player.z=ground;vz=0}
 }
}
function jump(){if(state.hp&&!state.interiors?.seated&&state.mode==='walk'&&player.z<=(state.interiors?.floor(player.x,player.y,player.z)??collision.floor(...pos()))+.01&&(!state.world||state.world.jump()))vz=4.1}
function turn(dx,dy){
 if(state.hp===0||state.interiors?.workbook?.active)return;
 if(state.interiors?.examining){if(dx||dy)state.interiors.examining.drag(dx,dy);return}
 if(state.mode==='car'){
  if(dx||dy){drive.orbit=arc(drive.orbit+dx);drive.delay=1.34;pitch=clamp(pitch-dy,-1.22,-.105)}
 }else{player.yaw+=dx;pitch=clamp(pitch-dy,-1.565,1.48)}
}
class CameraController{
 view(){
  let {x,y,z,yaw}=player,fov=innerWidth<innerHeight?1.36:1.08;
  if(state.fall){
   const t=state.fall,drop=t*t*(3-2*t);
   const settle=sin(t*Math.PI);
   return {x,y,z:z+1.66-1.38*drop,yaw,pitch:pitch*(1-drop)+.105*drop+.16*settle,fov}
  }
  if(state.mode==='walk'){z+=1.66+(state.interiors?.eyeOffset||0);if(state.lens){
   fov=innerWidth<innerHeight?Math.min(1.49,state.lens*1.52):state.lens;
   // Frame the full line of lettering on portrait phones as well.
   if(state.detailLens&&innerWidth<innerHeight){
    const span=Math.tan(.5*state.lens)*1.495;
    fov=Math.max(fov,Math.min(2.13,2*Math.atan(span*innerHeight/innerWidth)))
   }
   if(chosen?.f?.id==='welcome11'&&innerWidth<innerHeight&&dist([x,y],chosen.p)<26&&state.lens>.6&&state.lens<.64){
    const span=dist([x,y],chosen.p)<15?.678:.52;
    fov=Math.max(fov,2*Math.atan(Math.tan(.5*span)*innerHeight/innerWidth))
   }
  }}
  if(state.mode==='car'){
   yaw+=drive.orbit;
   const zoom=1-Math.exp(-Math.abs(speed)/9),range=8.18+.95*zoom;
   // Orbit the body. Shorten the boom before a wall and rise above
   // the roof if there is no room for the full chase view.
   const angle=.167-pitch,span=range*cos(angle);
   let r=0;
   for(let t=.4;t<=span+.39;t+=.4){
    const m=Math.min(span,t);
    if(collision.floor(x-m*sin(yaw),y-m*cos(yaw))<0)break;
    r=m
   }
   x-=sin(yaw)*r;y-=cos(yaw)*r;z+=.77+range*sin(angle);
   const tilt=(innerWidth<innerHeight?.15:.095)-atan2(range*sin(angle),r);
   return {x,y,z,yaw,pitch:tilt,fov:(innerWidth<innerHeight?1.38:.97)+.075*zoom}
  }
  if(state.mode==='bike'){
   let r=0;
   while(r<4.4&&collision.floor(x-(r+.2)*sin(yaw),y-(r+.2)*cos(yaw))>=0)r+=.2;
   x-=sin(yaw)*r;y-=cos(yaw)*r;z+=1.68+.2*r;fov+=speed*.016
  }
  const camera={x,y,z,yaw,pitch,fov};
  return state.mode==='walk'&&state.interiors?.scene?state.interiors.scene.easeView(camera):camera
 }
}
const control=new PlayerController,cam=new CameraController;
// Project distant friends along their bearing to the map edge. Keep badges
// clear of the player, controls and one another, even at the same spawn.
function friendMarkers(px,py,w,h,full){
 const badges=[],cx=w/2,cy=h/2,pad=19;
 const mx=px(player.x),my=py(player.y);
 const free=(x,y)=>hypot(w-(full?22:13)-x,y-(full?21:13))>(full?24:20)&&
  !(full&&x>w-82&&y>h-190)&&!(full&&x<190&&y>h-50);
 for(const p of state.room.others.values()){
  const dx=px(p.x)-cx,dy=py(p.y)-cy;
  const factor=Math.max(1,Math.abs(dx)/(cx-pad),Math.abs(dy)/(cy-pad));
  const ax=cx+dx/factor,ay=cy+dy/factor,angle=atan2(dy,dx),edge=factor>1;
  const tx=edge?17*cos(angle):0,ty=edge?17*sin(angle):0;
  const clear=(x,y)=>free(x,y)&&free(x+tx,y+ty)&&hypot(x-mx,y-my)>=25&&
   badges.every(b=>hypot(x-b.x,y-b.y)>=24&&hypot(x+tx-b.x,y+ty-b.y)>=13&&
    hypot(x-b.x-b.tx,y-b.y-b.ty)>=13);
  let x=ax,y=ay;
  if(!clear(x,y)){
   // Prefer the original bearing at close range and the same edge at long range.
   let best=Infinity;
   for(let r=13;r<=208&&r<best+26;r+=13)for(let i=0;i<24;i++){
    const a=angle+i*Math.PI/12;
    const X=clamp(ax+cos(a)*r,pad,w-pad),Y=clamp(ay+sin(a)*r,pad,h-pad);
    if(!clear(X,Y))continue;
    const inset=edge?Math.min(X,w-X,Y,h-Y)-pad:0;
    const forward=(X-cx)*cos(angle)+(Y-cy)*sin(angle);
    const score=hypot(X-ax,Y-ay)+inset*.45+(edge?Math.max(0,16-forward)*4:0)+i*.001;
    if(score<best){x=X;y=Y;best=score}
   }
  }
  badges.push({id:p.id,x,y,ax,ay,angle,edge,tx,ty})
 }
 return badges
}
function drawFriends(c,badges){
 if(!badges.length)return;
 c.save();c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px system-ui';
 for(const b of badges)if(!b.edge&&hypot(b.x-b.ax,b.y-b.ay)>12){
  c.beginPath();c.moveTo(b.ax,b.ay);c.lineTo(b.x,b.y);
  c.strokeStyle='white';c.lineWidth=4;c.stroke();
  c.strokeStyle=state.room.colors[b.id];c.lineWidth=2;c.stroke()
 }
 for(const b of badges){
  c.save();c.translate(b.x,b.y);
  const color=state.room.colors[b.id];
  c.fillStyle='#142e39';c.strokeStyle='white';c.lineWidth=2;
  if(b.edge){
   c.save();c.rotate(b.angle);
   c.beginPath();c.moveTo(7,-7);c.lineTo(17,0);c.lineTo(7,7);c.closePath();c.stroke();c.fill();
   c.restore()
  }
  c.beginPath();c.arc(0,0,10,0,Math.PI*2);c.fill();c.stroke();
  c.beginPath();c.arc(0,0,8.5,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=3;c.stroke();
  c.fillStyle='white';c.fillText(String(b.id+1),0,.5);c.restore()
 }
 c.restore()
}
class CampusMap{
 constructor(){
  this.cx=center[0];this.cy=center[1];this.labels=[];
  let a=this.base=document.createElement('canvas');
  this.res=matchMedia('(pointer:coarse)').matches?.85:1.45;
  a.width=(xmax-xmin+100)*this.res;a.height=(ymax-ymin+100)*this.res;
  let c=a.getContext('2d');
  c.scale(this.res,-this.res);c.translate(50-xmin,-ymax-50);
  function path(q){for(let i=0;i<q.length;i++)i?c.lineTo(...q[i]):c.moveTo(...q[i])}
  function fill(f,color){
   c.beginPath();path(f.points);for(let q of f.holes||[])path(q);
   c.fillStyle=color;c.fill('evenodd')
  }
  fill({points:d.boundary},'#d6e4ce');
  for(let f of d.areas)fill(f,({water:'#83bdc9',grass:'#bedab8',wood:'#adcfaa',parking:'#d3dbd3',pitch:'#97c0a3',track:'#daa696'})[f.kind]||'#dfded3');
  c.lineCap=c.lineJoin='round';
  for(let r of d.roads){
   c.beginPath();path(r.points);c.lineWidth=Math.max(1.7,r.width);
   c.strokeStyle=r.walk||r.bike?'#fffef5':'#bfcac9';c.stroke()
  }
  fill({points:[[15,-11],[30,-11],[30,-10],[40,-10],[40,-8],[30,-8],[30,-5],[15,-5]].map(a=>thirdXY(...a))},'#d7b492');
  for(const points of d.eastIslands)fill({points},'#83b471');
  for(let f of [...d.buildings,...d.extra10]){
   if(f.kind==='square'&&f.module10==='east13'){
    if(f.id!=='east13-island')fill(f,'#e3d6c5');
    continue
   }
   const color=f.kind==='teaching'?'#bb8c7d':f.kind==='dorm'?'#a9a098':f.kind==='bridge'?'#faf9ef':f.kind==='pitch'?'#b89d84':'#879a9a';
   if(f.courtFootprints?.length){for(const points of f.courtFootprints)fill({points},color)}
   else fill((f.exteriorV5||f.exteriorV4)?{...f,points:f.exteriorV5||f.exteriorV4}:f,color)
  }
 }
 // Crop the existing north-up map without moving the live atlas, player
 // or route. The arrow follows the actual heading at the save point.
 checkpoint(canvas,pose){
  const {width:w,height:h}=canvas,x=w*.615,y=h*.51,s=h/146;
  const c=canvas.getContext('2d');
  c.save();
  c.fillStyle='#314f58';c.fillRect(0,0,w,h);
  c.drawImage(this.base,x+(xmin-50-pose.x)*s,y-(ymax+50-pose.y)*s,
    this.base.width*s/this.res,this.base.height*s/this.res);
  c.globalCompositeOperation='multiply';
  c.fillStyle='#6a919e';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
  c.translate(x,y);
  c.strokeStyle='#f7faf9bf';c.lineWidth=1.8;
  c.beginPath();c.arc(0,0,34,0,2*Math.PI);c.stroke();
  c.rotate(pose.yaw);
  c.beginPath();c.moveTo(0,-25);c.lineTo(17,17);c.lineTo(0,10);c.lineTo(-17,17);c.closePath();
  c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#0d1f2a';c.fillStyle='#ffce56';c.stroke();c.fill();
  c.restore();
  const site=window.SJTUInteriors.sites.find(q=>q.id===pose.site);
  if(site)return site.id==='market'?'教育超市 · 交大二店':site.title;
  const {spawn}=window.WorldConfig;
  if(hypot(pose.x-spawn.x,pose.y-spawn.y)<18)return '一餐南广场';
  return manager.nearest([pose.x,pose.y]).name+'附近'
 }
 fit(nearPlayer=false){
  this.tracking=null;
  const atlas=$('atlas'),width=atlas.clientWidth,height=atlas.clientHeight;
  this.min=.92*Math.min(width/(xmax-xmin),height/(ymax-ymin));
  [this.cx,this.cy]=nearPlayer?pos():center;
  this.scale=nearPlayer?clamp(Math.min(width,height)/330,this.min,1.6):this.min;
  const task=nearPlayer&&state.world?.interactions.objective();
  if(task?.tail){
   const [l,r,b,t]=extent([pos(),...(task.road||[]),...task.tail.map(p=>[p.x,p.y])]);
   this.cx=(l+r)/2;this.cy=(b+t)/2;
   this.scale=clamp(Math.min(width/(r-l+78),height/(t-b+78))*.91,this.min,4);
  }
  this.paint(true)
 }
 zoom(k){this.scale=clamp(this.scale*k,this.min,6);this.paint(true)}
 paint(full=false){
  let a=$(full?'atlas':'miniCanvas'),c=a.getContext('2d'),w=a.clientWidth,h=a.clientHeight,r=Math.min(devicePixelRatio,2);
  if(full&&floorMap.visible()){floorMap.paint();return}
  if(!w||!h)return;
  const friends=state.room?.others;
  if(full){
   const p=friends?.get(this.tracking),tag=$('friendFocus');
   tag.hidden=!p;
   if(p){
    this.cx=p.x;this.cy=p.y;
    $('friendName').textContent=(p.id?'玩家 '+(p.id+1):'房主')+' · '+state.room.bearing(p);
    const near=manager.nearest([p.x,p.y]);
    $('friendPlace').textContent=(dist(near.p,[p.x,p.y])<120?near.name+'附近 · ':'')+'拖动地图停止跟随'
   }else this.tracking=null
  }
  if(a.width!==Math.round(w*r)||a.height!==Math.round(h*r)){a.width=Math.round(w*r);a.height=Math.round(h*r)}
  if(!full&&state.interiors?.inside){floorMap.mini(a,r);return}
  c.setTransform(r,0,0,r,0,0);c.fillStyle='#e9ece5';c.fillRect(0,0,w,h);
  let s=full?this.scale:Math.min(.64,Math.min(w,h)/Math.max(200,player.z*2)),x=full?this.cx:player.x,y=full?this.cy:player.y;
  let px=X=>w/2+(X-x)*s,py=Y=>h/2-(Y-y)*s;
  c.drawImage(this.base,px(xmin-50),py(ymax+50),this.base.width*s/this.res,this.base.height*s/this.res);
  if(state.route.length){
   let start=state.route[0];
   if(dist(start,pos())>8){c.save();c.beginPath();c.moveTo(px(player.x),py(player.y));c.lineTo(px(start[0]),py(start[1]));c.setLineDash([3,4]);c.lineWidth=2;c.strokeStyle='#9a5344';c.stroke();c.restore()}
   c.beginPath();for(let [X,Y] of state.route)c.lineTo(px(X),py(Y));
   c.lineJoin=c.lineCap='round';c.lineWidth=6;c.strokeStyle='white';c.stroke();c.lineWidth=3.5;c.strokeStyle='#c63f32';c.stroke()
  }
  c.textBaseline='middle';c.font='600 12px system-ui';
  if(full){
   let boxes=this.labels=[];
   for(let o of [chosen,...places]){
    if(!o.f.name&&o!==chosen)continue;
    let X=px(o.p[0]),Y=py(o.p[1]),W=c.measureText(o.name).width+12;
    if(X<0||Y<0||X>w||Y>h)continue;
    X=clamp(X,W/2+3,w-W/2-3);Y=clamp(Y,12,h-12);
    if(boxes.some(b=>Math.abs(X-b.x)<(W+b.w)/2+4&&Math.abs(Y-b.y)<25))continue;
    c.fillStyle=chosen===o?'#a5332d':'#fffefaef';c.beginPath();c.roundRect(X-W/2,Y-10,W,20,5);c.fill();
    c.fillStyle=chosen===o?'white':'#203d40';c.fillText(o.name,X-W/2+6,Y);
    boxes.push({x:X,y:Y,w:W,o})
   }
  }
  const vehicleMarkers=[];
  for(const car of state.cars||[]){
   if(car.play!==!!state.pulse||car.driver!=null||!car.hp)continue;
   const x=px(car.x),y=py(car.y);
   if(x<7||x>w-7||y<7||y>h-7)continue;
   const nearby=s<1&&vehicleMarkers.find(mark=>hypot(x-mark.x,y-mark.y)<17);
   if(nearby){
    nearby.x+=(x-nearby.x)/(nearby.count+1);
    nearby.y+=(y-nearby.y)/(nearby.count+1);
    nearby.count++
   }else vehicleMarkers.push({x,y,count:1})
  }
  for(const {x,y,count} of vehicleMarkers){
   const wide=count>1,halfWidth=wide?count>9?16:13:7;
   const left=clamp(x-halfWidth,1,w-2*halfWidth-1),top=y-6;
   c.fillStyle='#286758';c.strokeStyle='white';c.lineWidth=1.4;
   c.beginPath();c.roundRect(left,top,2*halfWidth,12,3);c.fill();c.stroke();
   c.fillStyle='white';c.fillRect(left+3,y-1,8,4);c.fillRect(left+4.2,y-3,5.6,2.2);
   if(wide){
    c.font='700 9px system-ui';c.fillText(String(count),left+14,y+.5)
   }
  }
  const badges=friends?.size?friendMarkers(px,py,w,h,full):[];
  if(full)this.badges=badges;
  drawFriends(c,badges);
  state.world?.hud.paintMap(c,px,py,w,h,full,this.labels);
  c.save();c.translate(px(player.x),py(player.y));c.rotate(player.yaw);
  c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.lineWidth=3;c.strokeStyle='white';c.stroke();c.fillStyle='#2066ac';c.fill();c.restore();
  let bar=full?([500,200,100,50,20,10,5].find(m=>m*s<95)||5):([500,200,100,50,20].find(m=>m*s<48)||10);
  if(badges.some(b=>b.x<bar*s+26&&b.y>h-34))return;
  c.fillStyle='#1b3236';c.font='600 10px system-ui';c.fillRect(9,h-(full?29:10),bar*s,2);c.fillText(bar+' m',9,h-(full?37:18))
 }
}
const map=new CampusMap,dialog=$('map'),atlas=$('atlas'),query=$('query');
function select(o,center=false){
 map.tracking=null;
 chosen=o;$('selected').textContent=o.name;
 $('info').textContent='直线约 '+Math.round(dist(pos(),o.p))+' 米'+(o.f.meshHeight10?'　'+(o.f.modelLevels10?o.f.modelLevels10+' 层 · ':'')+'模型高 '+Number(o.f.meshHeight10).toFixed(1)+' m':o.f.meshHeight9?'　模型最高点 '+o.f.meshHeight9+' m':o.f.meshHeight8?'　模型最高点 '+o.f.meshHeight8+' m':o.f.height?'　'+(o.f.heightEstimated?'估高 ':'高度 ')+o.f.height+' m':'');
 if(center){map.cx=o.p[0];map.cy=o.p[1];map.scale=Math.max(map.scale,.93)}
 for(let b of $('matches').children)b.setAttribute('aria-current',b.dataset.id===o.f.id);
 map.paint(true)
}
const words10={
 scienceLink:['理科楼连廊','理科楼中庭','理科56','理科楼56号楼','架空连廊'],
 lion:['石狮','石狮子','狮子'],eagle:['神鹰','神鹰雕塑','铜鹰'],
 w279301641:['三餐','第三食堂','第三餐厅','第三餐饮大楼'],
 detail_eastSq:['东转','东转小广场','东转广场'],detail_eastStage:['东转小舞台','二餐小舞台'],
 detail_eastIsland:['东区大转盘'],detail_southLap:['南体','南区体育场','南体跑道','南体操场'],
 detail_southHall:['南体馆','南区体育馆'],detail_southStand:['南体看台','南体主席台','主席台','南区体育场主席台'],detail_southBars:['南体单杠'],
 detail_eBay:['东上院门口','东上院门前','东上院门前广场'],detail_ePaint:['东上院树池'],
 detail_podiumDeck:['主席台上','南体台上'],detail_southRibs:['南体肋木','肋木'],
 detail_eastBench:['东转座椅','东转长椅'],detail_eastSeat:['树池木座','东转树池'],
 'west10-cafe':['麦咖啡','麦当劳','麦当劳咖啡','mccafe','mcdonalds'],
 'west10-family':['全家','全家便利店','familymart','东杰','东杰造型','理发店'],
 'west10-bread':['玉兰面包房','面包房','菜篮','交椒菜篮'],
 'west10-fruit':['蔬果每日','蔬果'],lawson10:['玉兰苑罗森','罗森','lawson'],
 house_lawson:['西区罗森','西五区罗森'],coffee10:['咖啡窗','有光咖啡','coffeetogo'],
 house_parking84:['地库','地下车库','八期地库'],house_locker65:['菜鸟','快递柜','菜鸟快递柜'],
 'north10-jiaohui':['学院咖啡','collegecoffee','交慧桥'],sjtuSign:['我爱交大','ilovesjtu','i♥sjtu'],
 wuHall10:['伍威权堂','伍威权'],w539852457:['瑞幸','瑞幸咖啡','luckin']};
const normalize10=s=>s.toLowerCase().normalize('NFKC').replace(/[·\s’‘']/g,'');
const exact10=q=>Object.keys(words10).find(k=>words10[k].includes(q));
function list(){
 let q=normalize10(query.value),focus=exact10(q),fav=d.views12[focus]?.place||d.views10[focus]?.place||focus;
 const rank=o=>Number(o.f.id===fav)*4+Number(normalize10(o.name)===q);
 let arr=places.filter(o=>o.f.id===fav||normalize10(o.terms).includes(q)).sort((a,b)=>rank(b)-rank(a));
 $('matches').replaceChildren();$('matches').scrollTop=0;
 if(!arr.length){$('matches').textContent='未找到该地点';$('choice').hidden=true;return}
 $('choice').hidden=false;
 for(let o of arr){
  let b=document.createElement('button'),s=document.createElement('span'),l=document.createElement('small');
  s.textContent=o.name;l.textContent=Math.round(dist(pos(),o.p))+' m';b.append(s,l);b.dataset.id=o.f.id;
  b.onclick=()=>select(o,true);$('matches').append(b)
 }
 select(q?arr[0]:chosen)
}
const floorMap=window.SJTUInteriors.floorMap(state,()=>{map.fit(!!state.pulse);list()});
function openMap(){
 if(dialog.open||state.hp===0&&(!state.pulse||state.world))return;
 const combat=!!state.pulse;
 stop();$('settings').hidden=true;
 dialog.classList.toggle('combat-map',combat);
 $('mapTitle').textContent=state.world?'校园行动地图':combat?'对战地图':'闵行校区';
 $('mapTravelActions').hidden=$('airview').hidden=combat;
 dialog.showModal();$('mini').setAttribute('aria-expanded','true');
 query.value='';
 if(!floorMap.open()){map.fit(combat);list()}
 $('mapClose').focus()
}
query.oninput=list;query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('matches').querySelector('button')?.click()};
function locateFriend(id){
 if(!state.room.others.has(id))return;
 if(!dialog.open)openMap();
 if(!dialog.open)return;
 map.tracking=id;map.scale=Math.max(map.scale,1.5);map.paint(true)
}
$('mini').onclick=openMap;
dialog.addEventListener('close',()=>{
 floorMap.close();
 $('mini').setAttribute('aria-expanded','false')
});
$('searchBtn').onclick=openMap;
$('airview').onclick=()=>{if(state.pulse||state.hp===0)return;dialog.close();overview()};
$('plus').onclick=()=>map.zoom(1.5);$('minus').onclick=()=>map.zoom(1/1.5);$('fit').onclick=()=>map.fit();
atlas.onwheel=e=>{e.preventDefault();map.zoom(Math.exp(-e.deltaY*.0015))};
let mpress;
atlas.onpointerdown=e=>{atlas.setPointerCapture(e.pointerId);mpress=[e.clientX,e.clientY,map.cx,map.cy]};
atlas.onpointermove=e=>{if(mpress&&hypot(e.clientX-mpress[0],e.clientY-mpress[1])>=6){map.tracking=null;map.cx=mpress[2]-(e.clientX-mpress[0])/map.scale;map.cy=mpress[3]+(e.clientY-mpress[1])/map.scale;map.paint(true)}};
atlas.onpointerup=e=>{
 if(mpress&&hypot(e.clientX-mpress[0],e.clientY-mpress[1])<6){
  let x=e.offsetX,y=e.offsetY,o=map.labels.find(b=>Math.abs(b.x-x)<b.w/2&&Math.abs(b.y-y)<11)?.o;
  const badge=map.badges.find(b=>hypot(x-b.x,y-b.y)<13);
  if(badge){mpress=null;locateFriend(badge.id);return}
  let p=[map.cx+(x-atlas.clientWidth/2)/map.scale,map.cy-(y-atlas.clientHeight/2)/map.scale];
  if(!o)o=places.find(o=>(o.f.meshHeight10||o.f.height)&&inside(p,o.f.points));
  if(!o)o={name:'地图选点',target:p,p,f:{name:'地图选点'}};
  $('choice').hidden=false;select(o)
 }
 mpress=null
};
atlas.onpointercancel=()=>mpress=null;
$('warp').onclick=()=>{
 if(state.pulse||state.hp===0)return;
 const key=exact10(normalize10(query.value)),s=d.views12[key]||d.views10[key];dialog.close();
 if(state.mode!=='car'&&s&&s.place===chosen.f.id){home();setShot(s);hint(s.title)}else teleport(chosen)
};
$('go').onclick=()=>{if(state.pulse||state.hp===0)return;dialog.close();if(state.mode==='fly')change('walk');nav.start(chosen)};
$('cancel').onclick=()=>nav.stop();
const landmark=id=>places.find(o=>o.f.id===id);
function openTour(){if(state.pulse||state.hp===0)return;
 stop();filterShots();$('settings').hidden=true;$('tour').showModal();
 if(matchMedia('(pointer:fine)').matches)$('viewQuery').focus()
}
$('tourBtn').onclick=openTour;
$('tourMap').onclick=()=>{$('tour').close();openMap()};
for(let [id,label] of [['w279301643','主图书馆'],['w1467754477','网络信息中心'],['w279301638','下院'],['w279302448','中院'],['w279302446','上院'],['w279309910','程及美术馆'],['w160630448','湖心雕塑 · 北岸'],['sjtu300','思源门'],['w292024319','燕云亭'],['n2835240260','饮水思源碑'],['n2835240281','百岁雄风'],['sjtu214','仰思坪'],['w279302450','包玉刚图书馆'],['w279301641','第三餐饮大楼'],['w539852457','瑞幸咖啡'],['w130800047','九曲桥'],['w539852458','捭阖坊'],['welcome11','思源门花坛']]){
 const o=landmark(id);if(!o)continue;
 const b=document.createElement('button');b.className='quickPlace';b.dataset.id=id;b.textContent=label;
 b.onclick=()=>{$('tour').close();change('walk');teleport(o);chosen=o;hint(label)};
 $('shortcuts').append(b)
}
function lakeStop(key,title,fn){
 const b=document.createElement('button');b.className='quickPlace';b.dataset.id=key;b.textContent=title;
 b.onclick=()=>{$('tour').close();home();fn();hint(title)};
 $('shortcuts').prepend(b)
}
lakeStop('south','思源湖 · 南岸',home);
for (const [key,title,x,y,yaw,angle,fov,place] of [
 ['covered','下院 · 过厅',-338.63,-201.46,1.372,.012,1.075,'w279301638'],
 ['basin','包图 · 碑池东面',-410.6,-178.08,-1.677,.074,.715,'n2835240260'],
 ['close','西岸 · 湖名石',-516.74,-305.6,.535,-.074,.642,'west'],
 ['access','西岸 · 路口',-532.48,-304.05,1.35,-.019,.645,'west']
])lakeStop(key,title,()=>{chosen=landmark(place);[player.x,player.y,player.z]=collision.land(x,y);player.yaw=yaw;pitch=angle;state.lens=fov});
lakeStop('west','思源湖小广场',()=>{chosen=landmark('west');teleport(chosen)});
const direct8=[
 ['w279301639','菁菁堂'],['ticket','菁菁堂 · 售票处','w279301639'],['w292024321','校车站'],['w219751253','霍英东体育中心'],
 ['w295065784','李政道图书馆'],['leeFront','李图 · 东门','w295065784'],['leeSteps','李图 · 诺贝尔山','w295065784'],
 ['w221476871','四餐 · 西门'],['crossing','四餐 · 望李图','w221476871'],['w154427164','一餐 · 南门'],['r16439961','二餐 · 南门'],['r17362243','东上院'],['w279306694','东中院'],
 ['w279306693','东下院'],['eastDoor','东下院 · 东门','w279306693'],['w279494332','陈瑞球楼']
];
for(const [key,title,place] of [...direct8].reverse()){
 const [x,y,yaw,angle,fov]=d.views8[key];
 lakeStop(key,title,()=>{chosen=landmark(place||key);[player.x,player.y,player.z]=collision.land(x,y);player.yaw=yaw;pitch=angle;state.lens=fov})
}
const shots={...d.views9,...d.views10};
function setShot(s){
 const [x,y,dir,angle,fov]=s.pose;
 chosen=landmark(s.place)||manager.nearest([x,y]);
 [player.x,player.y,player.z]=collision.land(x,y);
 if(s.altitude){change('fly');player.z=s.altitude}
 player.yaw=dir;pitch=angle;state.lens=fov;
}
for(const [key,shot] of [...Object.entries(d.views10),...Object.entries(d.views9)].reverse())lakeStop(key,shot.title,()=>setShot(shot));
const occupiedShots=new Set([...$('shortcuts').children].map(b=>b.dataset.id))
for(const [k,pose] of Object.entries(d.streetViews10)){
 const item=landmark(k);
 if(!item||occupiedShots.has(k))continue;
 const b=document.createElement('button');b.className='quickPlace nearby';b.dataset.id=k;b.textContent=item.name;
 b.onclick=()=>{$('tour').close();home();setShot({place:k,pose});hint(item.name)};$('shortcuts').append(b)
}
for(const [key,shot] of Object.entries(d.views12||{}).reverse()){
 shots[key]=shot;
 lakeStop(key,shot.title,()=>{setShot(shot);state.detailLens=true})
}
const front11={place:'welcome11',pose:[-395.96805361189,-482.2289583698023,-.355,-.038,.621],title:'上海交通大学欢迎您'};
shots.welcomeFace=front11;
lakeStop('welcomeFace',front11.title,()=>setShot(front11));
for(const k of ['w279309242','n3268435577','sjtu300','welcomeFace','welcome11']){
 const b=document.querySelector('#shortcuts button[data-id="'+k+'"]');
 if(b)$('shortcuts').prepend(b)
}
const searchShots=$('viewQuery'), shotButtons=[...$('shortcuts').children];
const indexed=shotButtons.map((b,order)=>{
 const k=b.dataset.id,s=shots[k],place=s?.altitude?null:landmark(s?.place||k);
 return {b,k,order,title:normalize10(b.textContent),name:normalize10(place?.name||''),words:normalize10([b.textContent,place?.terms,s?.group,k,...(words10[k]||[])].join(' '))}
});
// Solo visits begin on existing outdoor ground. Keep the original scenic
// shots and search order, including the memorial and auditorium aliases.
const visits=$('walkIn');
const visitButtons=[...visits.querySelectorAll('[data-site]')].map(b=>{
 const site=SJTUInteriors.sites.find(s=>s.id===b.dataset.site);
 const [place,u,v,a,tilt]=site.entry,door=site.world(u,v);
 const k='visit-'+site.id;
 const title=b.querySelector('strong').textContent;
 const words=normalize10([site.title,b.textContent,b.dataset.terms,k,'室内 可进入'].join(' '));
 const shot=shots[k]={place,title,group:'校园室内',pose:[door.x,door.y,site.yaw(a),tilt,1.09]};
 b.onclick=()=>{
  if(state.game!=='explore'||state.room.active)return;
  $('tour').close();home();setShot(shot);
  hint(title+'　步行到门前，按 E 或点提示开门');
 };
 const direct=(site.id==='lotus'?['捭阖塘咖啡店','三餐咖啡','湖畔咖啡','瑞幸咖啡','生椰拿铁']:
  site.id==='coffee'?['甜魔咖啡','甜摩咖啡','TIMO','一餐西侧咖啡店','咖啡店']:
  site.id==='dining4'?['四餐','四食堂','第四食堂','第四餐厅','第四餐饮大楼','美食广场']:
  site.id==='dining3'?['三餐','三食堂','第三食堂','第三餐厅','第三餐饮大楼','民族风味餐厅','鲜烫米线','外婆桥','糖葫芦']:
  site.id==='dining2'?['二餐','二食堂','第二食堂','第二餐饮大楼','绿园餐厅','绿园露台','大众餐厅','生煎']:[]).map(normalize10);
 return {b,words,direct};
});
$('shortcuts').prepend(visits);
let firstShot;
function filterShots(){
 const q=normalize10(searchShots.value),focus=exact10(q);
 let n=0,best=-1;firstShot=null;
 for(const {b,k,order,title,name,words} of indexed){
  let score=!q?0:focus===k?6:title===q?5:name===q?4:title.startsWith(q)?3:title.includes(q)?2:words.includes(q)?1:-1;
  b.hidden=score<0;b.style.order=String(-score);
  if(!b.hidden){n++;if(score>best){best=score;firstShot=b}}
 }
 let count=0;
 const solo=!state.room?.active;
 for(const {b,words,direct} of visitButtons){
  b.hidden=!solo||!words.includes(q);
  if(!b.hidden){count++;if(!firstShot||direct.includes(q))firstShot=b}
 }
 visits.hidden=!count;
 visits.style.order='-7';
 n+=count;
 $('viewCount').textContent=n+' / '+(indexed.length+(solo?visitButtons.length:0));
 $('noShot').hidden=!!n;$('shortcuts').scrollTop=0;
}
searchShots.oninput=filterShots;
searchShots.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();firstShot?.click()}};
$('tour').onclose=()=>{if(!$('tour').open){searchShots.value='';filterShots()}};
filterShots();
$('overview').onclick=overview;
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>change(b.dataset.mode));
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
class TimeSystem{
 set(t){state.time=t;
  for(let b of $('times').children)b.setAttribute('aria-pressed',b.textContent===t);
  $('weatherIcon').setAttribute('href',state.rain?'#i-rain':t==='20:00'?'#i-moon':'#i-sun')
 }
}
class WeatherSystem{
 snapshot(){return {time:state.time,rain:state.rain}}
 restore({time,rain}){state.rain=rain;$('rain').checked=rain;clock.set(time)}
 setRain(rain){this.restore({time:state.time,rain})}
}
const clock=new TimeSystem,weather=new WeatherSystem;
for(const t of window.WorldConfig.lightTimes){
 let b=document.createElement('button');b.textContent=t;b.onclick=()=>clock.set(t);$('times').append(b)
}
clock.set('晨光');$('weather').onclick=()=>{
 const settings=$('settings');
 settings.hidden=!settings.hidden;
 if(!settings.hidden)settings.scrollIntoView({block:'nearest'})
};
$('rain').onchange=e=>weather.setRain(e.target.checked);
const qualityKey='sjtu.quality',qualityHints={
 auto:'根据运行帧率自动调整',
 low:'降低分辨率和远景细节，减少卡顿',
 mid:'兼顾清晰度和流畅度',
 high:'看得更远，保留更多细节'
};
function setQuality(value){
 state.quality=value;
 for(const input of $('quality').querySelectorAll('input'))input.checked=input.value===value;
 $('qualityHint').textContent=qualityHints[value]
}
let savedQuality;
try{savedQuality=localStorage.getItem(qualityKey)}catch{}
const requestedQuality=qs.get('quality');
setQuality(Object.hasOwn(qualityHints,requestedQuality)?requestedQuality:
 Object.hasOwn(qualityHints,savedQuality)?savedQuality:'auto');
$('quality').onchange=e=>{
 setQuality(e.target.value);
 try{localStorage.setItem(qualityKey,state.quality)}catch{}
 // A shared preset overrides storage only until the player picks another one.
 if(qs.has('quality')){
  const url=new URL(location.href);url.searchParams.delete('quality');
  try{history.replaceState(history.state,'',url)}catch{}
 }
};
$('speedBtn').onclick=()=>pacePanel($('pacePanel').hidden);
$('pace').oninput=e=>setRate(+e.target.value);
$('paceReset').onclick=()=>setRate(defaults[state.mode]);
$('slower').onclick=()=>nudge(-1);
$('faster').onclick=()=>nudge(1);
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>setRate(Number(b.dataset.rate)));
const bgm=$('bgm'),musicBtn=$('musicBtn'),musicKey='sjtu.music';
let musicOn=false,resumeOnShow=false;
function setMusic(on){
 musicOn=on;
 $('frontSound').classList.toggle('on',on);
 $('frontSound').querySelector('span').textContent=on?'音乐已开':'音乐已关';
 musicBtn.setAttribute('aria-pressed',on);
 musicBtn.title=on?'关闭背景音乐（B）':'开启背景音乐（B）';
 if(!on)bgm.pause()
}
function playMusic(){
 if(!musicOn||document.hidden||!bgm.paused)return;
 if(bgm.error)bgm.load();
 bgm.play().catch(err=>{
  if(err.name==='AbortError'||!musicOn)return;
  setMusic(false);
  hint('背景音乐未能播放，请点击扬声器重试')
 })
}
function toggleMusic(){
 setMusic(!musicOn);
 try{window.localStorage.setItem(musicKey,musicOn?'on':'off')}catch{}
 playMusic()
}
musicBtn.onclick=e=>{
 if(e.detail)musicBtn.blur(); // Keep Space available for jumping after a pointer click.
 toggleMusic()
};
const hub=$('hub');
function menu(options=false){
 if(state.world&&!options){api.modes.showPause();return}
 hub.classList.toggle('optionsOnly',options);
 $('hubTitle').textContent=options?'游戏设置':state.pulse?'联机对战':'游览交大';
 $('pauseBtn').querySelector('span').textContent=state.pulse?'对战菜单':state.room.active?'游览菜单':'暂停菜单';
 releaseControls();drag=null;$('settings').hidden=true;hub.showModal()
}
$('menuBtn').onclick=()=>menu();
hub.addEventListener('click',e=>{
 if(e.target.closest('[data-mode],#roomBtn,#tourBtn,#searchBtn,#overview,#full,#helpBtn'))hub.close()
},true);
hub.addEventListener('click',e=>{
 if(e.target===hub){
  const b=hub.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)hub.close()
 }
});
hub.onclose=()=>{$('settings').hidden=true;pacePanel(false)};
const arena=window.createArena(state,collision);
const pulse=window.createPulseGame({
 canvas:v,player,state,turn,stop,
 exitCar:()=>state.room.unboard(),
 boardCar:boardNearbyCar,
 nearbyCar:()=>state.room&&nearestParkedCar(),
 enter(){
  const hidden=$('hud').hidden;nav.stop();$('menuBtn').hidden=false;
  if(state.mode!=='walk')change('walk');else stop();
  drag=null;$('settings').hidden=true;$('hud').hidden=false;
  state.pulse=true;state.lens=0;state.detailLens=false;motionLabel();
  return ()=>{
   state.room?.unboard(true);
   stop();state.pulse=false;$('hud').hidden=$('menuBtn').hidden=hidden;
   motionLabel();if(nav.target)nav.calc()
  }
 }
});
function volume(value){
 const level=clamp(value,0,100);
 $('volume').value=level;$('volumeValue').textContent=level+'%';
 bgm.volume=level/100;pulse.setVolume(level/100)
}
volume(75);
try{volume(Number(localStorage.getItem('sjtu.volume')??75)||0)}catch{}
$('volume').oninput=e=>{
 volume(+e.target.value);
 try{localStorage.setItem('sjtu.volume',e.target.value)}catch{}
};
// Restore the preference now, but wait for a user gesture before playing.
try{setMusic(window.localStorage.getItem(musicKey)==='on')}catch{}
document.addEventListener('pointerup',e=>{
 if(!musicBtn.contains(e.target))playMusic()
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  resumeOnShow=!bgm.paused;
  bgm.pause()
 }else if(resumeOnShow)playMusic()
});
// Collapse inline panels after activation so recentering the dialog cannot steal the click.
hub.addEventListener('click',e=>{
 if(!e.target.closest('#settings,#weather'))$('settings').hidden=true;
 if(!e.target.closest('#pacePanel,#speedBtn'))pacePanel(false)
});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
 if(!window.campus?.ready||api.modes.key(e)||$('room').open)return;
 if(hub.open){
  if(e.code==='KeyB'){e.preventDefault();if(!e.repeat)toggleMusic()}
  if(e.code==='KeyM'){e.preventDefault();if(!e.repeat){hub.close();openMap()}}
  return
 }
 if($('tour').open){if(e.code==='KeyG'&&e.target!==$('viewQuery')&&!e.repeat){e.preventDefault();$('tour').close()}return}
 if(dialog.open||$('help').open){
  if(dialog.open&&e.code==='KeyM'&&e.target!==query){
   e.preventDefault();if(!e.repeat)dialog.close()
  }
  return
 }
 if(e.code==='Tab'){e.preventDefault();if(!e.repeat)menu();return}
 if(e.target.tagName==='SELECT'&&e.code!=='KeyM')return;
 if(e.code==='KeyL'){e.preventDefault();if(!e.repeat)state.room?.show();return}
 if(e.target===$('pace')&&/^Arrow|^Home|^End|^Page/.test(e.code))return;
 if(e.target===musicBtn&&(e.code==='Space'||e.code==='Enter'))return;
 if(e.code==='KeyB'){e.preventDefault();if(!e.repeat)toggleMusic();return}
 playMusic();
 if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)openMap();return}
 const book=state.interiors.workbook;
 const third=state.interiors.examining||book;
 if(third&&e.code==='KeyX'){e.preventDefault();if(!e.repeat)third.toggle();return}
 if(book?.active&&book.key(e.code,e.repeat)){e.preventDefault();return}
 if(e.code==='KeyK'&&state.album.available()){e.preventDefault();if(!e.repeat)state.album.take();return}
 if(e.code==='KeyC'&&!e.repeat&&state.interiors.alternate()){e.preventDefault();return}
 if(pulse.key(e)){e.preventDefault();return}
 if(e.code==='KeyE'&&(state.mode==='car'||state.mode==='walk')){
  e.preventDefault();
  if(!e.repeat){if(state.mode==='car')state.room.unboard();else if(!state.interiors.use())boardNearbyCar()}
  return
 }
 if(['Minus','Equal','NumpadSubtract','NumpadAdd'].includes(e.code)||e.key==='+'||e.key==='-'){
  e.preventDefault();nudge(['Minus','NumpadSubtract'].includes(e.code)||e.key==='-'?-1:1);return
 }
 if(/^(Key[WASD]|Arrow|Space|Escape)/.test(e.code))preview.cancel();
 let a={KeyP:()=>preview.toggle(),KeyG:openTour,Digit1:()=>change('walk'),Digit2:()=>change('bike'),Digit3:()=>change('fly'),Digit4:()=>change('car'),KeyH:()=>{$('hud').hidden=$('menuBtn').hidden=!$('hud').hidden},KeyF:()=>$('full').click(),Space:jump,Escape:()=>{$('settings').hidden=true;pacePanel(false)}};
 if(e.code in a){e.preventDefault();if(!e.repeat)a[e.code]()}
 if(/^(Key[WASDQE]|Arrow|Shift|Space)/.test(e.code)){e.preventDefault();keys.add(e.code)}
});
window.onkeyup=e=>{keys.delete(e.code)};window.onblur=stop;window.onresize=()=>{if(dialog.open){if(floorMap.visible())floorMap.paint();else map.fit(state.pulse)}};
v.onpointerdown=e=>{
 const book=state.interiors.workbook;
 if(book?.active){drag=null;e.preventDefault();if(e.button===0)book.point(e.clientX,e.clientY);return}
 if(state.pulse)return pulse.down(e);preview.cancel();if(e.button===0&&!document.pointerLockElement){v.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0]}};
v.onpointermove=e=>{
 if(state.interiors.workbook?.active){drag=null;return}
 if(state.pulse)return pulse.move(e);
 if(document.pointerLockElement===v)turn(e.movementX*.002,e.movementY*.002);
 else if(drag){
  let x=e.clientX-drag[0],y=e.clientY-drag[1];turn(x*.004,y*.004);drag=[e.clientX,e.clientY,drag[2]+hypot(x,y)]
 }
};
v.onpointerup=e=>{if(state.interiors.workbook?.active)return;if(state.interiors.examining&&!state.pulse){drag=null;return}if(state.pulse)return pulse.up(e);if(drag&&drag[2]<4&&e.pointerType==='mouse')v.requestPointerLock?.()?.catch(()=>{});drag=null};
v.onpointercancel=e=>{drag=null;if(state.pulse)pulse.up(e)};
v.oncontextmenu=e=>{if(state.pulse)e.preventDefault()};
v.onwheel=e=>{if(state.interiors.workbook?.active||state.interiors.examining){e.preventDefault();return}if(state.pulse){e.preventDefault();return}if(state.mode==='walk'){e.preventDefault();state.detailLens=false;state.lens=clamp((state.lens||1.08)*Math.exp(e.deltaY*.0015),.29,1.25)}if(state.mode==='fly')player.z=clamp(player.z*Math.exp(-e.deltaY*.0015),1.65,3000)};
for(let id of ['move','look']){
 let a=$(id),i=a.firstElementChild;
 function track(e){
  let r=a.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,k=Math.max(30,hypot(x,y));
  x/=k;y/=k;i.style.transform='translate('+30*x+'px,'+30*y+'px)';if(id==='move')joy=[x,y];else look=[x,y]
 }
 a.onpointerdown=e=>{preview.cancel();a.setPointerCapture(e.pointerId);track(e)};
 a.onpointermove=e=>{if(a.hasPointerCapture(e.pointerId))track(e)};
 a.onlostpointercapture=()=>{if(id==='move')joy=[0,0];else look=[0,0];i.style.transform=''}
}
for(let id of ['action','extra']){
 let b=$(id),key;
 b.onpointerdown=e=>{preview.cancel();key=id==='action'?'Space':state.mode==='fly'?'KeyQ':'ShiftLeft';b.setPointerCapture(e.pointerId);keys.add(key);if(key==='Space')jump()};
 b.onlostpointercapture=()=>keys.delete(key)
}
class AssetManager{async load(){return window.createRenderer(v,d,msg=>$('message').textContent=msg)}}
const assets=new AssetManager,renderer=window.renderer=await assets.load();
const api=window.campus={state,renderer,collision,net,nav,map,manager,weather,clock,assets,control,cam,vehicle,change,home,teleport,overview,turn,openTour,preview,rates,setRate,ready:false};
home();
if(qs.get('qa')==='1')$('qa').hidden=false;
if(qs.get('play')==='pulse'){
 // Only the dedicated preview link starts by the wall of the fifth underpass.
 setShot({place:'s4-5',pose:[37.192,-355.478,2.29,.012,1.08]});
}
const room=window.createRoom({state,stop,locate:locateFriend,ground:(x,y)=>collision.floor(x,y),
 spawns:vehicleSpawns,canBoard:canBoardCar,exitSpot:carExitSpot,
 onLeave(){
  if(state.game==='explore'&&state.mode!=='fly')Object.assign(player,collision.clearPost(player))
 },
 enterCar(pose){
  lanes??=new CarLanes;
  stop();
  Object.assign(player,{x:pose.x,y:pose.y,z:pose.z,yaw:pose.yaw});
  setTravelMode('car')
 },
 contact(from,to,person){
  if(!carApproaches(from,to,person,.44))return false;
  lanes??=new CarLanes;
  return lanes.ground(to.x,to.y,to.yaw)>=0
 },
 exitCar(pose){
  Object.assign(player,{x:pose.x,y:pose.y,z:pose.z,yaw:pose.yaw});
  change('walk')
 },
 push(x,y){
  preview.cancel();
  pushByCar(x,y)
 },
 meet(host,slot){
  if(host.mode==='fly')return;
  nav.stop();change('walk');
  // Spread the group out, leaving the host's own position clear.
  const yaw=host.yaw+(slot%2?1:-1)*Math.floor(slot/2)*.63;
  const x=host.x+5*sin(yaw),y=host.y+5*cos(yaw);
  if(x<xmin-24||x>xmax+24||y<ymin-24||y>ymax+24)return;
  [player.x,player.y,player.z]=collision.land(x,y);
  player.yaw=atan2(host.x-player.x,host.y-player.y);pitch=-.08
 }
});
$('tourVehicle').onclick=()=>{if(state.mode==='car')room.unboard();else boardNearbyCar()};
function updateTourVehicle(){
 const driving=state.mode==='car',button=$('tourVehicle');
 button.hidden=!!state.pulse||!state.hp||!driving&&(state.mode!=='walk'||!nearestParkedCar());
 if(!button.hidden)$('tourVehicleLabel').textContent=driving?'下车':'上车'
}
state.interiors=window.SJTUInteriors.create({state,stop,hint,collision,
 getPitch:()=>pitch,
 orient(yaw,tilt){player.yaw=yaw;pitch=tilt;state.lens=0;vz=0}
});
state.interiors.tools=window.SJTUInteriors.boardTools();
state.interiors.findGoods=()=>{
 if(!state.interiors.inside||!state.interiors.scene?.market||dialog.open)return;
 openMap();
 if(floorMap.visible())floorMap.findGoods();
};
state.album=window.SJTUInteriors.createAlbum(state,v,()=>{releaseControls();drag=null},()=>manager.nearest(pos()).name);
api.modes=window.createGameModes({state,room,pulse,stop,weather,map,releaseControls,settings:menu,toggleMusic,net,collision,carClearance,
 nearestParkedCar,boardNearbyCar,parkingGround,
 resetView(){
  renderer.clearMarks();
  home();teleport(landmark('welcome11'));
  clearTimeout(timer);$('hint').style.opacity=0;
  $('hud').hidden=$('menuBtn').hidden=false;
 },
 position(p,id){
  if(id==null&&p.site){
   stop();
   if(state.interiors.restore(p)){motionLabel();return}
  }
  if(state.interiors.footOnly)state.interiors.reset();
  p=collision.clearPost(p);
  const valid=p.x>=xmin-24&&p.x<=xmax+24&&p.y>=ymin-24&&p.y<=ymax+24&&collision.floor(p.x,p.y)>=0;
  const pose=valid?p:window.WorldConfig.spawn;
  stop();
  if(state.vehicle!=null)room.unboard();
  Object.assign(player,{x:pose.x,y:pose.y,z:collision.floor(pose.x,pose.y),yaw:pose.yaw});
  if(valid&&state.cars[id]?.play){
   if(parkingGround(p)>=0){
    Object.assign(state.cars[id],player);
    room.board(id)
   }
  }
  pitch=pose.pitch??-.1;state.lens=0;motionLabel()
 },
 getPitch:()=>pitch
});
let gl=v.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
let prev=0,stamp=-1e6,start=0,count=0,last=0;
function frame(t){
 try{
  let dt=prev?Math.min(.115,(t-prev)*.001):.016;prev=t;
  const atMenu=state.game==='menu',modal=!!document.querySelector('dialog[open]');
  const paused=!room.active&&state.game!=='multi'&&(modal||document.hidden);
  if(!atMenu&&!paused){
   room.frame(dt);arena.frame();updateCarPush(dt);
   if(!state.hp){keys.clear();joy=[0,0];look=[0,0];control.gravity(dt)}
   else if(!modal){if(preview.active)preview.update(t);else control.update(dt)}
   state.world?.update(dt)
  }
  if(!atMenu)state.interiors.update(paused?0:dt);
  state.camera=atMenu?api.modes.camera(t):cam.view();
  state.dt=paused?0:dt;state.elapsed+=state.dt;
  if(state.pulse)pulse.frame(state.camera,state.dt,state.elapsed*1000);
  state.world?.hud.draw(state.camera);
  if(!atMenu&&t-stamp>135){
   stamp=t;
   if(!state.pulse&&!paused)nav.tick();
   updateTourVehicle();
   if(dialog.open)map.paint(true);
   else if(!$('hud').hidden)map.paint();
   if(!state.pulse){
    // The dining hall's entrance is closer to the dormitory centroid than its own.
    $('near').textContent=state.interiors?.inside?floorMap.name():dist(pos(),thirdEntrance)<12?'第三餐饮大楼':
      chosen?.f?.id==='welcome11'&&dist(pos(),chosen.p)<26?'思源门花坛':manager.nearest(pos()).name;
    let deg=(Math.round(player.yaw*180/Math.PI)%360+360)%360;
    if(state.mode==='fly'&&!$('pacePanel').hidden)motionLabel();
    const moving=(speed<0?'R · ':state.mode==='car'?'D · ':'')+(Math.abs(speed)*(state.mode==='bike'?rate():1)*3.6).toFixed(1)+' km/h';
    $('mobileSpeed').textContent=moving;
    $('status').textContent=state.mode==='fly'?Math.round(player.z)+' m ↑':state.mode==='bike'||state.mode==='car'?moving:['北','东北','东','东南','南','西南','西','西北'][Math.round(deg/45)%8]+' · '+deg+'°'
   }
  }
  renderer.render(state);let stats=renderer.stats;
  if(state.album.requested)state.album.capture();
  if(stats.staged&&stats.failed.length&&!api.warned){
   api.warned=true;
   if(!window.MESH_FILES)throw Error('离线包模型异常，请重新生成或获取完整文件。');
   $('retryMesh').hidden=false;
   $('retryMesh').onclick=e=>{
    e.preventDefault();api.warned=false;$('retryMesh').hidden=true;renderer.retry();
   };
  }
  if(!api.ready&&(stats.staged?stats.initialReady:!stats.requested||t>12000)){
   $('loading').hidden=true;api.ready=true;api.firstMs=performance.now()
  }
  if(!stats.requested&&!api.loadedMs)api.loadedMs=performance.now();
  if(!start)start=t;else count++;
  if(t-start>1000){api.fps=count*1000/(t-start);start=t;count=0}
  if(!$('qa').hidden){
   $('qa').textContent=[gpu,v.width+' × '+v.height+' / '+(api.fps||0).toFixed(1)+' FPS',
    'Loaded '+(api.loadedMs?Math.round(api.loadedMs)+' ms':'…')+' · missing '+stats.failed.length+' · pending '+stats.requested,
    'JS heap '+(performance.memory?(performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MiB':'N/A')].join('\n')
  }
  requestAnimationFrame(frame)
 }catch(e){error(e)}
}
v.addEventListener('webglcontextlost',e=>{e.preventDefault();error(new Error('图形上下文已丢失，请重新加载。'))});
requestAnimationFrame(frame)
}catch(e){error(e)}
})();
