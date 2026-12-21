'use strict';
// Original pedestrian-scale interpretation of the solar lamps on Yuanpei Rd.
// Forecourt positions are chosen in game coordinates, not a surveyed lamp map.
window.CampusLights=(()=>{
 const {cos,sin,PI}=Math;
 const arm=1.931,ledZ=5.512;
 // Local (+/-6.58, -13.85) between the cycle bays at Dining Hall 1,
 // plus the outer edge of the brick plaza to the south of Pao Library.
 // Clear both doors, the return from the first umbrella and the two
 // direct walks to the bicycle owner. Keep each arm over its inner bay.
 const facade=-.5356255575909012;
 const posts=[
  ...[-1,1].map(side=>{
   const u=side*6.58,v=-13.85;
   return [-277.6905+cos(facade)*u-sin(facade)*v,-121.6705+sin(facade)*u+cos(facade)*v,
    .016,facade+(side>0?PI:0)]
  }),
  [-416.737,-150.91,0,2.081]
 ].map(([x,y,z,yaw])=>{
  const c=cos(yaw),s=sin(yaw);
  return {x,y,z,c,s,head:[x+c*arm,y+s*arm,z+ledZ,11.44],
   base:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+.136*u,y+.136*v])}
 });
 // The east fascia in street10.woodcafe already has six physical fixtures.
 // Reconstruct their centres from exactly the same shop frame and spacing.
 const [X,Y]=window.CAMPUS.buildings.find(b=>b.id==='w279306689').position;
 const cafeAngle=.26388,C=cos(cafeAngle),S=sin(cafeAngle);
 const heads=posts.map(p=>p.head);
 for(let i=0;i<6;i++){
  const x=5.029+.533,y=-4.75-3.59+2.87*i;
  heads.push([X+C*x-S*y,Y+S*x+C*y,4.711,-6.74])
 }
 // The sign of W distinguishes a wall lamp from a free-standing lamp.
 // Do the distance check once per view. No point lights outside these sites.
 const sources=new Float32Array(heads.length*4);
 function collect(x,y){
  let count=0;
  for(const head of heads){
   const d2=(head[0]-x)**2+(head[1]-y)**2;
   if(d2>84**2)continue;
   sources.set(head,4*count++);
  }
  return count
 }
 // A pair of overlapping heads casts two soft, displaced silhouettes.
 // Project the head through the standing height onto the player's floor.
 const cast=new Float32Array(6);
 function shadows(p,night){
  cast.fill(0);
  if(!night||p.indoor)return cast;
  const height=1.66*(p.scale||1);
  for(const [x,y,z,w] of heads){
   const dx=p.x-x,dy=p.y-y,dz=z-p.z;
   if(dz<height+.17||Math.abs(dx)>12||Math.abs(dy)>12)continue;
   const d2=dx*dx+dy*dy;
   const f=1-(d2+dz*dz)/(w*w);
   if(f<=0)continue;
   const mask=w<0?Math.min(1,Math.max(0,(C*dx+S*dy+.6)/1.08)):1;
   const gain=f*f*(w<0?.36:.492)*mask;
   if(gain<=cast[5])continue;
   const scale=Math.min(height/(dz-height),2.064/Math.max(.01,Math.sqrt(d2)));
   const k=gain>cast[2]?0:3;
   if(!k)cast.copyWithin(3,0,3);
   cast[k]=dx*scale;cast[k+1]=dy*scale;cast[k+2]=gain
  }
  return cast
 }
 function mesh(Mesh){
  const m=new Mesh(),silver=[184,189,188],pale=[222,224,220],iron=[115,127,136],glass=[54,78,106];
  function box(x,y,z,w,d,h,color,rise=0,kind=0){
   const rim=k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
    [x+.5*w*u,y+.5*d*v,z+h*k*.5+rise*(y+.5*d*v)]);
   const lo=rim(-1),hi=rim(1);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    m.quad(lo[i],lo[j],hi[j],hi[i],color,kind);
   }
   m.quad(...hi,color,kind);m.quad(...lo.reverse(),color,kind)
  }
  // Tapered shaft, flanged base, service door and arched counter brace.
  box(0,0,.024,.272,.272,.048,iron);
  for(const i of [-1,1])for(const j of [-1,1])box(i*.103,j*.103,.069,.031,.031,.047,silver);
  const ring=(k,z,r)=>[r*cos(k*PI/7),r*sin(k*PI/7),z];
  const profile=[[.04,.112],[.105,.112],[.173,.084],[.786,.084],[.833,.073],[5.813,.045]];
  for(let i=1;i<profile.length;i++)for(let j=0;j<14;j++)
   m.quad(ring(j,...profile[i-1]),ring(j+1,...profile[i-1]),
    ring(j+1,...profile[i]),ring(j,...profile[i]),silver);
  box(0,-.082,.501,.081,.011,.27,iron);
  box(0,-.088,.501,.068,.004,.255,silver);
  box(0,-.092,.607,.014,.004,.017,iron);
  for(const [z,r] of [[.153,.097],[.792,.087],[4.388,.061],[5.112,.057],[5.637,.054]])
   m.tube([0,0,z],[0,0,z+.035],r,iron,14);
  const brace=i=>[-.455*sin(i*PI/16),0,4.827-.439*cos(i*PI/16)];
  for(let i=0;i<16;i++)m.tube(brace(i),brace(i+1),.023,pale,8);
  m.tube([-.341,0,5.197],[.25,0,5.197],.026,iron,8);
  for(const x of [-.226,-.135,.132])m.tube([x,0,5.196],[x+.039,0,5.668],.014,silver);
  m.tube([0,0,5.14],[1.635,0,5.55],.038,silver,10);
  // Elliptical LED casting. The spill centre and diffuser share a datum.
  const lens=(j,r,z)=>[arm+r*.386*cos(j*PI/10),r*.15*sin(j*PI/10),ledZ+z];
  const shell=[[.006,0],[.799,.003],[1,.035],[.941,.085],[.679,.121],[.005,.138]];
  for(let i=1;i<shell.length;i++)for(let j=0;j<20;j++)
   m.quad(lens(j,...shell[i-1]),lens(j+1,...shell[i-1]),lens(j+1,...shell[i]),lens(j,...shell[i]),
    i===1?[250,243,219]:i===2?iron:pale,i===1?4:0);
  // Sloped solar module, recessed cells and two cable supports.
  for(const x of [-.383,.383]){
   m.tube([0,0,5.446],[x,0,5.773],.027,iron,8);
   box(x,0,5.767,.063,.741,.047,iron,.199);
  }
  box(0,0,5.823,1.574,.886,.069,silver,.199);
  box(0,0,5.861,1.53,.849,.014,[123,145,153],.199);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)
   box((i-3.5)*.19,(j-1.5)*.211,5.873,.181,.203,.013,glass,.199);
  return m.bytes()
 }
 // Rooms can include older guests. Keep their shared walking and shooting
 // surfaces unchanged, even before the first peer joins a tour.
 function active(state){return state.game!=='multi'&&!state.room?.active}
 return {posts,heads,mesh,sources,collect,shadows,active}
})();
