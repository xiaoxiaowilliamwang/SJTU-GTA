// Interior students. A continuous scalp, a few curved clusters and the
// strand coordinates used by the hair shader. Units below are millimetres
// from the eye line. All styles are rigidly attached to the head pivot.
'use strict';
(() => {
 const {PI,cos,sin,acos,abs,hypot}=Math;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const unit=([x,y,z],[i,j,k])=>{
  const a=y*k-z*j,b=z*i-x*k,c=x*j-y*i,s=hypot(a,b,c)||1;
  return [a/s,b/s,c/s]
 };
 const pos=([x,y,z])=>[x*.001,.05+y*.001,1.623+z*.001];
 window.SJTUInteriors.hairMesh=function(Mesh,style){
  const mesh=new Mesh(),bob=style==='bob',bun=style==='bun',tail=style==='ponytail';
  const short=style==='glasses',cover=style==='cap',band=style==='headset';
  const shade=bob?.34:bun?.52:short?.213:band?.405:.27;
  // Use separate end vertices at a UV seam, with the same central difference
  // on either side so no highlight breaks at the back of the head.
  function patch(cols,rows,sample,closed=false){
   const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>{
    const [point,u,v,tone]=sample(i/cols,j/rows);
    return [pos(point),null,[u,v,tone].map(k=>Math.round(clamp(k)*255)),40];
   }));
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const col=grid[j];
    const du=sub(col[i===cols?(closed?1:cols):i+1][0],col[i===0?(closed?cols-1:0):i-1][0]);
    const dv=sub(grid[Math.min(j+1,rows)][i][0],grid[Math.max(j-1,0)][i][0]);
    col[i][1]=unit(du,dv);
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=grid[j],b=grid[j+1];
    mesh.values.push(a[i],a[i+1],b[i+1],a[i],b[i+1],b[i]);
   }
  }
  const w=bob?105:short?96:100,d=short?114:121,h=cover?120:bob?137:131;
  const part=bob?-.31:short?.48:band?-.08:tail?.15:-.48;
  function brow(a){
   const delta=abs(a-part);
   const parting=(band?10:short?7:16)*Math.exp(-7*delta*delta);
   return (short?43:band?34:tail?51:bun?46:44)+parting-(bob||bun?22:17)*a*a+3*sin(6*a+.9);
  }
  function crown(a,t,lift=0){
   const ring=sin(t),x=sin(a),y=cos(a);
   return [(w+lift)*x*ring,(d+lift)*y*ring-3,17+(h+lift)*cos(t)];
  }
  const line=a=>{
   const f=acos(Math.max(-1,Math.min(1,cos(a))));
   const crownHeight=cover?61:brow(Math.max(-1,Math.min(1,a)))+6;
   return crownHeight+(9-crownHeight)*smooth((f-.83)/.426)-19*smooth((f-1.104)/.367)
     -66*smooth((f-1.779)/.87)+3*sin(6*a+.33);
  };
  patch(40,13,(u,v)=>{
   const a=2*PI*(u-.5),t=.002+v*(acos((line(a)-17)/h)-.002);
   const sweep=(short?-.44:bob?.22:.32)*sin(PI*v);
   return [crown(a+sweep*(1-v),t,1.3*sin(9*a)*v),u,v,shade+.06*sin(13*a)];
  },true);
  // Locks across the brow, from the crown towards the temples. Let the
  // tips taper separately rather than cutting identical notches in a cap.
  function fringe(root,end,tip,width,lift,curve,index,fine=false){
   const start=.228+.119*sin(index*2.31),to=acos((tip-17)/h);
   const side=end>part?1:-1;
   patch(fine?2:5,fine?7:11,(u,v)=>{
    const l=Math.pow(v,.86),p=2*u-1;
    const size=fine?.018+.83*(1-v*v):.854+.17*sin(v*PI)-.27*v**4;
    const a=root+(end-root)*l+curve*sin(PI*l)+p*width*size;
    const tilt=fine?.014*p:side*.044*p-.079*p*p;
    const t=start+(to-start)*v+tilt*Math.pow(v,4)+p*size*.023*(1-v);
    const raise=-1.45+(lift+1.86)*sin(v*PI*.87)*(.61+.39*(1-p*p))+3.5*v;
    return [crown(a,t,raise),(.02+.19*(index%4))+.163*u,v,shade+.13*cos(4.83*index)-.041*p*p];
   });
  }
  if(!cover){
   for(let i=0;i<12;i++){
    const end=(i-5.5)*.203+.022*sin(i*3.42),side=end>part?1:-1;
    const tip=brow(end)+3.1*sin(5.21*i);
    const root=part+side*.19+end*.244,curve=side*(short?.112:-.021);
    const lift=(band?7:short?13:9)+3.5*sin(i*1.63);
    fringe(root,end,tip,.246+.035*cos(i*2.12),lift,curve,i);
    // Fine, off-centre ends grouped around each sweep.
    for(let k=0;k<2;k++){
     const span=.151+.081*sin(1.65*i+3.2*k);
     const offset=k?.114:-.046;
     fringe(root+offset,end+side*(span+offset),tip-5.4-6*cos(i+.89*k),
      k?.029:.061,lift+3+k,curve-.092*side,i+k,true);
    }
   }
  }
  // Taper the sideburn in front of the ear. Pulled-up styles leave a
  // longer wisp that curls in towards the jaw.
  for(const side of [-1,1]){
   const long=bun||tail;
   fringe(side*.93,side*1.255,long?-33:-16,.159,4.1,side*.05,5,true);
   if(long)fringe(side*.644,side*1.312,side*(bun?-13:14)-61,.081,5.5,side*-.072,8,true);
  }
  if(bob){
   // Below the widest point of the head the curtain flares, curls back
   // in and breaks into uneven tapered ends. There is an underlayer
   // behind the parting so a tilt never exposes a bare patch.
   const fall=(a,v,extra,tip)=>{
    const t=.37+1.068*Math.min(1,v/.441),k=clamp((v-.441)/.559);
    const swept=a+.073*sin(PI*v)+.053*sin(4*a+v*6);
    const radius=sin(t)*(1+.074*sin(PI*k)-.12*k*k);
    return [sin(swept)*(w+extra)*radius,cos(swept)*(d+extra)*radius-7-13*k,
      17+(h+3+extra)*cos(t)-k*(166+tip)];
   };
   patch(29,12,(u,v)=>{
    const a=.973+u*(2*PI-1.946);
    return [fall(a,v,1,-7+6*sin(7*a)),u,v,shade-.111];
   });
   for(let i=0;i<17;i++){
    const angle=1.035+i*(2*PI-2.07)/16;
    patch(4,12,(u,v)=>{
     const p=2*u-1,ang=angle+(1-v)*.12*cos(8*angle)+p*.216*(1-.466*Math.pow(v,6))+.033*v*v*sin(angle);
     const lift=(8-3.1*p*p+1.9*sin(i*3.6))*sin(PI*v*.87);
     const end=5*sin(2.3*i)+4*cos(3.1*i)-7*p*p+5*p*sin(i*1.7);
     return [fall(ang,v,lift,end),.25*(i%4)+u*.192,v,shade+.121*cos(2.2*i)-.08*p*p];
    });
   }
   // Two slim enamel slides on the temple.
   for(let i=0;i<2;i++){
    const mark=t=>pos(crown(-1.212-t*.453,1.131+.167*t+.068*i,10.8));
    for(let j=0;j<4;j++)mesh.tube(mark(j/4),mark((j+1)/4),.00275,i?[229,223,202]:[223,166,61],6);
   }
  }
  if(bun||tail){
   // A coil wound around the tie and, on the high ponytail, a second
   // tapered sweep dropping clear of the collar when looking down.
   patch(26,13,(u,v)=>{
    const a=2*PI*u+v*1.417,t=.004+v*(PI-.008);
    const r=sin(t)*(1+.068*sin(7*a-6*v));
    const centre=bun?112:82;
    return [[(bun?10:-4)+r*57*sin(a),-106+r*53*cos(a),centre+(bun?58:42)*cos(t)],
     u,v,shade+.077*sin(a*6-2*v)];
   },true);
   if(bun){
    const clip=t=>pos([-44+101*t,-152+24*(2*t-1)**2,115+25*t]);
    for(let i=0;i<6;i++)mesh.tube(clip(i/6),clip((i+1)/6),.0033,[222,176,106],6);
   }else{
    patch(24,15,(u,v)=>{
     const a=2*PI*u,f=sin(PI*v*.87);
     const arc=a+.219*sin(v*8);
     const r=(21+23*f)*(1-.83*v**4)*(1+.118*cos(6*a));
     return [[-3+sin(arc)*r+18*sin(4.85*v),-135-51*f+cos(arc)*r,101-v*(239+16*sin(5*a))],
      u,v,shade+.101*sin(7*a)];
    },true);
    mesh.tube(pos([0,-112,83]),pos([0,-129,72]),.044,[168,44,43],16);
   }
  }
  window.SJTUInteriors.headwear(mesh,style);
  return mesh.bytes();
 };
})();
