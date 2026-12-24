'use strict';
// Original visitor mesh. Coordinates are in metres, Z up, +Y forward.
// Cross-sections let the joints, folds and outfit share the same pose.
// All players in a given pose share geometry. Keep the colour variations
// together so another player can reuse the mesh without rebuilding its rings.
const visitorTones=[[210,158,123],[201,144,108],[224,172,133],[186,130,94],[217,163,121]];
window.visitorSkin=slot=>visitorTones[slot%5]||[205,155,113];
window.visitorPalette=function(color,active,slot,elite=false){
 const accent=color.match(/\w\w/g).map(n=>parseInt(n,16));
 const field=elite?[48,63,89]:slot%2?[131,124,101]:[77,98,113];
 const web=elite?[33,38,51]:slot%2?[82,84,69]:[52,66,75];
 const coat=active?field:accent,pants=elite?[40,50,69]:active?field:[72,82,91];
 const skin=elite?[219,165,126]:window.visitorSkin(slot);
 const hair=elite?[35,30,28]:[[30,28,28],[41,32,30],[26,25,24],[51,37,30]][slot%4]||[33,30,29];
 const shade=(c,k)=>c.map(v=>Math.min(255,Math.round(v*k)));
 const blend=(u,v,t)=>u.map((x,i)=>Math.round(x*(1-t)+v[i]*t));
 return [accent,web,coat,pants,shade(pants,.84),shade(web,.82),shade(web,.79),shade(web,.76),shade(coat,.7),shade(coat,.79),skin,hair,shade(hair,1.24),
   blend(skin,[244,184,163],.35),shade(skin,.94),blend(skin,[214,102,88],.17),
   blend(hair,skin,.16),blend(hair,skin,.388),blend(skin,[147,44,46],.57),
   blend(skin,[87,28,30],.76),blend(skin,[190,71,66],.484)]
};
// Local wrist in metres. Worktop contacts and the character mesh must
// use the same animation sample, including pauses and bag hand-offs.
window.visitorDeskHand=function(out,side,step,reading,typing){
 if(typing){
  out[0]=side*.072+.008*step;
  out[1]=.557+.009*side*step;
  out[2]=.87+.003*side*step;
 }else{
  out[0]=side>0?.096+.038*step:-.099;
  out[1]=.489+(reading?.053:0)+(side>0?.008*step:0);
  out[2]=(side>0?.8125:.8)+(reading?.045:0);
 }
};
// The seated visitor uses the same three samples as the GPU gait buffers.
// Interpolate the tips in that space so a mouthful never runs ahead of the hand.
window.visitorBiteTip=function(out,t){
 out[0]=.041-t*(t<0?.024:.037);
 out[1]=.523+t*(t<0?-.165:-.171);
 out[2]=1.041+t*(t<0?.159:.083);
 return out;
};
// Centre the grip between the two sticks. Local x follows the pair toward
// its blunt ends, y points away from the palm, z separates the fingers.
window.chopstickGrip=function(tip,dx,dy,dz,spread=.011){
 const len=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dy);
 const X=[dx/len,dy/len,dz/len],Y=[-dy/h,dx/h,0],Z=[-X[2]*Y[1],X[2]*Y[0],h/len];
 const p=(x,y,z)=>tip.map((v,i)=>v+(.144+x)*X[i]+y*Y[i]+z*Z[i]);
 const rods=[-1,1].map(s=>[p(-.144,0,s*spread*.5),p(.096,0,s*(.023-spread/3))]);
 const wrist=p(.06,-.086,-.04);
 const palm=p(.043,-.039,-.012);
 const fingers=[
  [[.029,-.022,.014],[.016,.009,.036],[-.008,.022,.029],[-.015,.008,.019]],
  [[.038,-.017,0],[.023,.018,0],[.001,.021,.002],[-.01,.005,0]],
  [[.046,-.017,-.022],[.035,.014,-.03],[.014,.018,-.026],[.005,.004,-.024]],
  [[.055,-.018,-.036],[.049,.009,-.034],[.034,.013,-.042],[.023,.001,-.041]],
  [[.041,-.047,-.007],[.018,-.036,-.001],[.004,-.025,.007],[-.004,-.013,.009]]
 ].map((f,i)=>{
  const points=f.map(q=>p(...q));
  // Anchor each metacarpal inside the palm before the first visible joint.
  if(i<4)points.unshift(p(.043+(f[0][0]-.043)*.67,-.047,(1.5-i)*.016-.012));
  return points;
 });
 return {rods,wrist,palm,fingers,radii:[.0103,.0095,.009,.008,.0133]};
};
// A closed notebook travels in two hands. The hero prop uses the same
// local position as the fingers, including both interpolated rise poses.
window.notebookGrip=function(rise){
 return [.355-.034*rise,.803+.282*rise];
};
// Cup centre in the barista's local frame. Keep all three poses on
// the same piecewise linear interpolation used by the GPU gait buffers.
window.baristaGrip=function(out,t){
 out[0]=.16-t*(t<0?.241:.308);
 out[1]=.676+t*(t<0?.072:.101);
 out[2]=1.192+t*(t<0?.023:-.169);
 return out;
};
// The same sample drives the paper cup and the three seated hand poses.
// Sample the wrist at the same three weights as the animated mesh.
window.counterHand=function(out,s,t,candy=false){
 const reach=Math.max(0,t),dip=Math.max(0,-t);
 if(candy&&s>0){
  out[0]=.247+.046*dip;
  out[1]=.649-.398*dip;
  out[2]=1.421-.246*reach+.137*dip;
  return out;
 }
 out[0]=s*(s>0?.223+.016*dip-.025*reach:.213+.026*dip-.061*reach);
 out[1]=s>0?.39+.016*dip+.178*reach:.365+.089*dip+.272*reach;
 out[2]=s>0?1.635-.276*dip-.353*reach:1.248-.111*dip-.145*reach;
 return out;
};
window.visitorCoffeeGrip=function(out,t){
 out[0]=.121-t*(t<0?-.019:.11);
 out[1]=.49-t*(t<0?.083:.082);
 out[2]=.968+t*(t<0?.177:.154);
 out[3]=Math.max(0,t)*.657;
 return out;
};
// Neck pivot used for glances and for all separately drawn parts. Match
// the three linearly blended pose samples including the walking bounce.
window.visitorNeck=function(out,actor,step){
 if(actor.rise!=null){
  out[0]=.223-.173*actor.rise;out[1]=1.162+.407*actor.rise;
 }else if(actor.activity==='barista'){
  out[0]=.194+.05*step;out[1]=1.552-.021*step;
 }else if(actor.studying){
  out[0]=.223+.018*step;out[1]=1.162-.009*step;
 }else{
  out[0]=.05;out[1]=1.569+(actor.activity==='carryPC'?0:.027*Math.abs(step));
 }
 return out;
};
window.makeVisitor=function(Mesh,color,step,riding,active,slot,item=1,rig,template,campus=false,jacket='hood',styled=false){
 const aiming=jacket==='eliteAim',elite=aiming||jacket==='elite';
 const m=new Mesh(),palette=window.visitorPalette(color,active,slot,elite);
 // When stationary use the gait weights to raise the prop and both hands
 // together. Patrol keeps the same low grip while the legs take strides.
 const lift=aiming?Math.max(0,step):0,angle=elite?-.44*(1-lift):0;
 if(aiming)step=0;
 const varsity=jacket==='varsity',pullover=jacket==='pullover';
 const ivory=[236,231,216],sleeveCloth=varsity?ivory:palette[2];
 const striking=campus==='strike'&&step>0;
 if(striking)step=0;
 const [accent,web,coat,pants,pocket,pack,panel,pouch,collar,cap,skin,hair,hairLight,nail,
   shadeSkin,blush,brow,browSoft,lip,lipLine,lipLight]=palette;
 function finish(){
  if(template){
   const runs=template.runs=[];
   for(let i=0,j;i<m.values.length;i=j){
    const rgb=m.values[i][2],index=palette.indexOf(rgb);
    j=i+1;while(j<m.values.length&&m.values[j][2]===rgb)j++;
    if(index>=0)runs.push([i*20+16,j*20,index])
   }
  }
  return m.bytes()
 }
 const part=name=>rig?.parts.push({name,start:m.values.length});
 const fabric=campus?34:31,hard=32,lens=33;
 const ink=[31,35,37],rubber=[44,47,48],steel=[94,102,103],trim=[151,150,135];
 const plus=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]);
 const sub=(a,b)=>plus(a,b,-1);
 const unit=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
 const power=(v,n)=>Math.sign(v)*Math.abs(v)**n;
 // Tapered elliptical rings with optional offsets and rounded rectangular edges.
 function shell(a,b,profile,c,kind=fabric,n=10,curve=.86,reference=null){
  const axis=unit(sub(b,a)),u=unit(cross(reference||(Math.abs(axis[1])<.88?[0,1,0]:[0,0,1]),axis)),v=cross(axis,u);
  const rings=profile.map(([t,w,h=w,du=0,dv=0])=>{
   const mid=plus(plus(plus(a,sub(b,a),t),u,du),v,dv);
   return Array.from({length:n},(_,i)=>{
    const r=i*2*Math.PI/n;
    return plus(plus(mid,u,w*power(Math.cos(r),curve)),v,h*power(Math.sin(r),curve))
   })
  });
  // Cloth spans the crease on both sides. Keep hard trim and the
  // narrow cuffs on the shorter, crisp cylinder sections.
  const soft=styled&&kind===fabric&&rings.length>=5;
  let previous;
  for(let k=1;k<rings.length;k++){
   const lo=rings[k-1],hi=rings[k];
   const normal=previous||lo.map((p,i)=>unit(cross(sub(lo[(i+1)%n],lo[(i+n-1)%n]),sub(hi[i],p))));
   const next=soft?hi.map((p,i)=>{
    const tangent=sub(hi[(i+1)%n],hi[(i+n-1)%n]);
    const forward=rings[k+1]?.[i]||p;
    return unit(cross(tangent,plus(unit(sub(p,lo[i])),unit(sub(forward,p)))));
   }):normal;
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    m.values.push([lo[i],normal[i],c,kind],[lo[j],normal[j],c,kind],[hi[j],next[j],c,kind],
     [lo[i],normal[i],c,kind],[hi[j],next[j],c,kind],[hi[i],next[i],c,kind]);
   }
   if(soft)previous=next;
  }
  const bottom=rings[0],top=rings.at(-1);
  for(let i=1;i<n-1;i++){
   m.face(bottom[0],bottom[i+1],bottom[i],c,kind);
   m.face(top[0],top[i],top[i+1],c,kind)
  }
 }
 function pad(x,y,z,w,d,h,c,kind=hard,curve=.34){
  shell([x,y,z-h],[x,y,z+h],[[0,w*.81,d*.83],[.12,w,d],[.88,w,d],[1,w*.81,d*.83]],c,kind,12,curve)
 }
 function strip(a,b,r,c,kind=hard){shell(a,b,[[0,r],[1,r]],c,kind,7)}
 // Carry a single surface across the knuckles. The cross-section follows
 // the joint bisectors, so a curled finger has no exposed cylinder caps.
 function digit(knuckles,radius,grip){
  const last=knuckles.length-1;
  const dirs=knuckles.slice(1).map((p,i)=>unit(sub(p,knuckles[i])));
  const tip=knuckles[last],axis=dirs.at(-1),r=radius*.78;
  const tangent=knuckles.map((_,i)=>i===0?dirs[0]:i===last?axis:unit(plus(dirs[i-1],dirs[i])));
  const profile=knuckles.map((p,i)=>[p,tangent[i],radius*(i===last?.78:i===last-1?.91:1)]);
  profile.splice(last,0,[plus(tip,axis,-Math.min(.011,.64*Math.hypot(...sub(tip,knuckles[last-1])))),axis,r*1.024]);
  profile.push([plus(tip,axis,.69*r),axis,r*.713]);
  const end=plus(tip,axis,r);
  const n=8;
  let u=[1,0,0],prev;
  for(const [j,[center,dir,width]] of profile.entries()){
   const v=unit(cross(dir,u));
   u=cross(v,dir);
   const ring=[];
   for(let i=0;i<n;i++){
    const theta=i*(2*Math.PI/n),radial=plus(u.map(q=>q*Math.cos(theta)),v,Math.sin(theta));
    const normal=j>last?unit(plus(radial,axis,j===last+1?.086:.96)):radial;
    ring.push([plus(center,radial,width),normal]);
   }
   if(prev)for(let i=0;i<n;i++){
    const h=(i+1)%n;
    const nailBed=grip&&j===last+1&&(i===5||i===6);
    for(const k of [prev[i],prev[h],ring[h],prev[i],ring[h],ring[i]])
     m.values.push([k[0],k[1],nailBed?nail:skin,35]);
   }
   prev=ring;
  }
  for(let i=0;i<n;i++){
   const a=prev[i],b=prev[(i+1)%n];
   m.values.push([a[0],a[1],skin,35],[b[0],b[1],skin,35],[end,axis,skin,35]);
  }
 }
 // In a study chair the hip is above the cushion, the knee projects
 // under the desktop and both soles stay planted. The gait channel
 // animates pen strokes and the slight forward lean while reading.
 const lap=campus==='lounge',course=campus==='course';
 const standing=campus==='standDesk';
 const lifting=campus==='standPC'||standing,carried=campus==='carryPC',hold=lifting||carried;
 const rise=lifting?.5+.5*step:carried?1:0;
 const sipping=campus==='cafeSip';
 const reading=campus==='read',typing=campus==='typing'||lap||course,eating=campus==='eat';
 const study=campus==='study'||sipping||reading||eating||typing||lifting;
 const shopping=campus==='basket',bagging=campus==='bag';
 const barista=campus==='barista',checkout=campus==='checkout'||barista,serving=campus==='serve',carrying=campus==='tray';
 const chef=serving&&(jacket==='cook'||jacket==='candy');
 const hipZ=barista?.901-.021*step:hold?.56+.358*rise:study?.56:riding?.97:(active?.88:.918)+.027*Math.abs(step);
 const back=elite?-.028:hold?-.026*(1-rise):study?-.026:riding?-.18:active?-.065:0;
 const lean=elite?.104:barista?.156+.05*step:hold?.134-.122*rise:study?.134+.018*step:riding?.24:active?.15:.012;
 const front=back+lean,shoulderZ=hipZ+.486;
 function incline([x,y,z],normal=false){
  const y0=normal?0:front+.047,z0=normal?0:shoulderZ;
  return [x,y0+(y-y0)*Math.cos(angle)-(z-z0)*Math.sin(angle),
   z0+(y-y0)*Math.sin(angle)+(z-z0)*Math.cos(angle)]
 }
 const headY=front+(elite?.057:hold?.115-.077*rise:study?.115:active?.104:.038),eye=hipZ+(hold?.656+.049*rise:study?.656-.009*step:.705);
 // The single-player marksman wears a two-button lounge suit. Stations
 // describe the jacket hem, waist, chest and shoulder in millimetres.
 // Tailoring and shirt patterns follow the same shell across the belly.
 const gold=[223,170,82],oxblood=[133,34,48],linen=[246,242,228];
 function suit(){
  const lapel=[66,82,109],welt=[36,43,62],edge=[94,105,129];
  const stations=[[-68,206,145,10],[-59,213,151,12],[32,217,158,14],
   [89,222,168,17],[162,225,172,23],[209,221,166,27],
   [256,218,162,29],[351,238,156,24],[409,246,148,21],
   [458,244,137,17],[487,232,125,12],[510,194,107,11],[537,121,94,10],[541,86,68,15]];
  const at=(x,y,z)=>[x*.001,back+(front-back)*z/486+y*.001,hipZ+z*.001];
  const profile=stations.map(([z,w,r,y])=>[(z+68)/609,w/1000,r/1000,0,y/1000]);
  // Keep the cross-sections exactly horizontal, even during a stride.
  shell([0,back,hipZ-.068],[0,back,hipZ+.541],profile.map((v,i)=>
    [...v.slice(0,4),v[4]+(front-back)*stations[i][0]/486]),coat,34,32,.89);
  const point=(x,z,rise=0)=>{
   let j=1;while(j<stations.length-1&&z>stations[j][0])j++;
   const lo=stations[j-1],hi=stations[j],t=(z-lo[0])/(hi[0]-lo[0]);
   const [,w,r,y]=plus(lo,sub(hi,lo),t);
   return at(x,y+r*Math.max(.005,1-Math.abs(x/w)**(2/.89))**(.89/2)+rise,z)
  };
  // A pattern is a series of horizontal cuts [height, left, right].
  function piece(pattern,color,lift=3,mat=34,n=5){
   let prev;
   for(const [z,a,b] of pattern){
    const row=Array.from({length:n+1},(_,i)=>point(a+(b-a)*i/n,z,lift));
    if(prev)for(let j=0;j<n;j++)m.quad(prev[j],row[j],row[j+1],prev[j+1],color,mat);
    prev=row;
   }
  }
  const braid=(path,rgb,r=.0017,h=7)=>{
   for(let i=1;i<path.length;i++)strip(point(...path[i-1],h),point(...path[i],h),r,rgb,34)
  };
  piece([[-63,-41,41],[0,-25,24],[86,1,4]],welt,3);
  braid([[-41,-59],[-21,8],[7,95],[7,160],[0,218]],welt,.002);
  // White poplin and a slightly off-centre silk tie, including a tie bar.
  piece([[184,-3,4],[253,-26,31],[351,-64,66],[412,-89,89],[461,-104,105],
   [488,-103,99],[510,-91,91],[537,-89,89],[541,-80,80]],linen,6);
  piece([[202,-3,6],[252,-25,33],[348,-20,31],[421,-13,22],[471,-15,16],[491,-15,16]],oxblood,10);
  for(const z of [253,310,369,427]){
   const width=24-(z-253)*.046;
   braid([[-width+4,z],[4,z+11],[width+3,z+22]],[201,118,78],.0022,11)
  }
  braid([[-23,321],[0,323],[25,325]],gold,.0038,13);
  piece([[461,-10,13],[491,-31,28],[515,-29,25]],oxblood,22,34);
  braid([[-25,510],[-4,506],[22,510]],[108,25,40],.0028,24);
  for(const side of [-1,1]){
   const panel=(cuts,col,h)=>piece(cuts.map(([z,u,v])=>side>0?[z,u,v]:[z,-v,-u]),col,h);
   // Peak, notch and roll line sit proud of the chest, clear of the arms.
   panel([[176,0,2],[253,22,66],[351,55,123],[407,78,158],[438,90,169],[453,93,111]],lapel,8);
   panel([[431,56,58],[471,19,84],[496,21,105],[521,39,95],[536,72,88]],[172,179,183],14);
   panel([[441,55,58],[476,18,84],[498,23,101],[521,36,91],[536,70,88]],[255,250,241],18);
   panel([[443,108,110],[470,87,142],[493,79,120],[521,70,83]],edge,10);
   braid([[side,184],[24*side,253],[59*side,351],[83*side,407],[100*side,444],[94*side,483],[73*side,518]],edge,.0017,11);
   panel([[85,98,181],[97,98,188],[126,93,183]],welt,4);
   panel([[92,101,182],[116,96,187],[126,94,184]],lapel,7);
  }
  // Folded handkerchief, brass lapel pin and horn buttons.
  piece([[345,-180,-123],[362,-183,-126],[371,-161,-129],[382,-172,-168]],linen,7);
  piece([[349,-163,-129],[370,-150,-129],[378,-147,-144]],ivory,9);
  piece([[336,-186,-121],[351,-186,-121]],lapel,10);
  for(const [x,z,r] of [[2,186,.012],[6,102,.011],[-108,401,.009]]){
   const p=point(x,z,13);
   shell(p,plus(p,[0,.006,0]),[[0,r],[1,r*.92]],gold,hard,12,.97);
   if(z<200)strip(plus(p,[0,.007,0]),plus(p,[0,.008,0]),r*.57,[105,63,35])
  }
  shell([0,front,shoulderZ-.01],[0,headY-.008,eye-.073],[[0,.082],[.41,.077],[.74,.072],[1,.069]],shadeSkin,35,20);
  shell([0,front+.019,shoulderZ+.01],[0,front+.019,shoulderZ+.068],
    [[0,.121,.099],[.58,.099,.102],[.96,.086,.088],[1,.084,.091]],linen,34,24,.91);
 }
 function dressLeg(hip,knee,ankle){
  const oxford=[67,39,34],top=[97,56,44];
  shell(knee,hip,[[0,.088,.093],[.12,.097,.1],[.46,.1,.106],[.81,.115,.121],[1,.105,.114]],pants,34,16,.86);
  part('shin'+Math.sign(hip[0]));
  shell(ankle,knee,[[-.09,.088,.081],[.02,.085,.082],[.08,.076,.077],[.14,.083,.082],
   [.52,.088,.093],[.92,.094,.095],[1.04,.087,.092]],pants,34,16,.89);
  const [x,y,z]=ankle;
  const shoe=(h,b,w,c)=>shell([x,y+.053,z+h],[x,y+.053,z+b],
    [[0,.065*w,.146*w],[.32,.068*w,.15*w],[1,.067*w,.149*w]],c,hard,18,.66);
  shoe(-.104,-.084,1,[35,26,26]);shoe(-.084,-.077,1.015,[123,73,45]);
  shell([x,y+.053,z-.077],[x,y+.053,z+.034],[[0,.066,.147],[.22,.068,.149],
   [.43,.066,.146],[.61,.057,.115,0,-.029],[.83,.056,.089,0,-.048],[1,.061,.081,0,-.051]],oxford,hard,18,.71);
  for(let j=0;j<3;j++)strip([x-.032,y+.135-.014*j,z-.018+.009*j],[x+.032,y+.135-.014*j,z-.018+.009*j],.0034,top);
 }
 function tailorArm(s,hand,elbow,shoulder){
  shell(elbow,shoulder,[[-.12,.058],[0,.077],[.31,.082],[.81,.094],[.98,.093],[1.19,.082],
    [1.26,.061],[1.298,.033],[1.304,.009]],coat,34,16,.941);
  const ref=[1,0,0];
  shell(hand,elbow,[[.246,.064],[.43,.065],[.89,.074],[1.038,.074],[1.16,.045]],coat,34,16,.91,ref);
  shell(hand,elbow,[[.177,.049],[.183,.058],[.275,.059]],linen,34,14,.92,ref);
  if(s<0){
   shell(hand,elbow,[[.13,.055],[.18,.056]],gold,hard,14,.96,ref);
   const watch=plus(plus(hand,sub(elbow,hand),.155),[-.052,0,.015]);
   const dial=plus(watch,[-.009,0,.003]);
   strip(watch,dial,.022,gold);strip(dial,plus(dial,[-.003,0,.001]),.017,[45,57,71]);
  }
  for(const t of [.31,.366,.422]){
   const p=plus(plus(hand,sub(elbow,hand),t),[s*.063,0,0]);
   strip(p,plus(p,[s*.004,0,0]),.005,gold)
  }
  // The orange bands remain legible during the wind-up and from behind.
  shell(elbow,shoulder,[[.313,.086],[.531,.0915]],accent,34,16,.935);
  shell(elbow,shoulder,[[.464,.092],[.495,.093]],ivory,34,16,.935);
 }
 // Boots, articulated cargo trousers and layered knee cups.
 for(const s of [-1,1]){
  const swing=barista||chef?0:s*step;
  const hip=[s*.098,back,hipZ];
  const pedal=riding&&campus ? .12*swing : 0;
  const ankle=lifting?[s*(.128-.003*rise),(.311+.044*s)*(1-rise)+(standing?.154*(1-Math.abs(step)):0),.109]:study?[s*.128,.311+.044*s,.109]:[s*(elite?.169:active?.197:.125),riding?.02:(active?-.146*s:0)+.30*swing,
    riding?.387+pedal:.109+.11*Math.max(0,-swing)];
  const knee=lifting?[s*(.134+.014*rise),.363-.285*rise+.084*(1-Math.abs(step)),.509+.015*rise]:study?[s*.134,.363,.509]:[s*(elite?.148:active?.186:.148),riding?.18:(elite?.117:active?.157:.078)+.147*swing-.079*s*active,hipZ-.394+pedal*.58];
  if(rig)rig[s]={hip,knee,ankle};
  part('thigh'+s);
  if(elite){dressLeg(hip,knee,ankle);continue}
  shell(knee,hip,[[0,.083,.088],[.1,.103,.099],[.18,.092,.092],[.3,.106,.111],[.72,.112,.126],[1,.102,.107]],pants);
  part('shin'+s);
  shell(ankle,knee,[[.06,.07],[.2,.079],[.245,.092],[.295,.072],[.56,.088,.096],[.72,.081,.093],[.77,.099,.1],[.87,.085,.086],[1,.086,.091]],pants);
  const [x,y,z]=ankle;
  const shoe=campus?[239,232,210]:rubber;
  pad(x,y+.046,z-.081,.072,.143,.027,campus?shoe:ink);
  pad(x,y+.046,z-.039,.069,.14,.047,campus?coat:rubber);
  pad(x,y,z+.042,.073,.084,.098,campus?pants:rubber,fabric);
  pad(x,y+.144,z-.038,.068,.053,.037,campus?shoe:ink);
  for(let j=0;j<4;j++)pad(x,y+.084,z+.003+j*.024,.048,.006,.005,campus?shoe:steel);
  if(campus)continue;
  part('thigh'+s);
  const [kx,ky,kz]=knee;
  pad(kx,ky+.037,kz,.089,.083,.11,web,fabric,.68);
  if(active){
   pad(kx,ky+.107,kz,.078,.042,.094,rubber,hard,.69);
   pad(kx,ky+.137,kz,.054,.016,.061,web);
   for(const dz of [-.043,.043])pad(kx,ky+.151,kz+dz,.036,.004,.006,ink)
  }
  const thigh=plus(knee,sub(hip,knee),.57);
  pad(thigh[0]+s*.103,thigh[1],thigh[2],.029,.084,.098,pocket,fabric);
  pad(thigh[0]+s*.12,thigh[1],thigh[2]+.062,.021,.088,.033,pants,fabric)
 }
 part('body');
 shell([0,back,hipZ-.075],[0,back,hipZ+.10],[[0,.155,.09],[.4,.195,.13],[1,.164,.115]],pants);
 const chestY=front-.025;
 if(elite)suit();
 else{
  const torsoN=styled?20:10;
  shell([0,back,hipZ],[0,front,shoulderZ+.061],styled?
    [[0,.172,.123],[.143,.18,.129],[.186,.19,.14],[.227,.179,.135],[.266,.173,.123],
     [.293,.176,.128],[.32,.18,.134],[.76,.222,.142],[.835,.224,.134],[.899,.215,.123],
     [.949,.187,.115],[.985,.145,.099],[1,.106,.083]]:
    [[0,.172,.123],[.18,.187,.139],[.25,.166,.118],[.32,.18,.134],[.76,.222,.142],[.9,.23,.122],[1,.115,.099]],coat,fabric,torsoN);
  if(campus){
   pad(0,back+.009,hipZ+.068,.19,.138,.036,collar,fabric,.8);
   if(!serving&&!checkout){
    // Sew the zipper and cords onto the elliptical chest. Avoid floating
    // graphics when the spine tilts forward over a desk.
    const slope=Math.atan2(lean,shoulderZ+.061-hipZ);
    const seam=(u,t,h)=>[u,back+lean*t+h*Math.cos(slope),hipZ+.547*t-h*Math.sin(slope)];
    if(varsity){
     // A snap front, double-welt pockets and a stitched pennant.
     const placket=[seam(0,.32,.136),seam(0,.76,.146),seam(0,.895,.127)];
     for(let i=1;i<3;i++)strip(placket[i-1],placket[i],.011,collar,fabric);
     for(const t of [.38,.52,.66,.8]){
      const h=t>.76?.158:.154+.021*(t-.38);
      strip(seam(0,t,h-.01),seam(0,t,h),.0072,ivory);
     }
     for(const side of [-1,1]){
      const edge=t=>seam(side*(.092+.069*(t-.38)),t,.127+.008*(t-.46));
      strip(edge(.323),edge(.53),.009,collar,fabric);
      strip(plus(edge(.323),[0,.008,0]),plus(edge(.53),[0,.008,0]),.0032,ivory,fabric);
     }
     const badge=(x,z)=>seam(x,z,.166-.32*Math.abs(x));
     m.face(badge(-.126,.77),badge(-.061,.745),badge(-.117,.704),ivory,fabric);
     strip(badge(-.125,.777),badge(-.116,.695),.0029,collar,fabric);
    }else if(pullover){
     // Ribbing tracks the same angular samples as the torso.
     const line=(i,t)=>{const a=i*2*Math.PI/torsoN;
      return seam((.183+.042*(t-.32)/.44)*power(Math.cos(a),.86),t,
        (.137+.008*(t-.32)/.44)*power(Math.sin(a),.86))};
     for(const [a,b,thread] of [[.528,.541,collar],[.55,.609,ivory],[.63,.647,ivory]]){
      for(let i=0;i<torsoN;i++)m.quad(line(i,a),line(i+1,a),line(i+1,b),line(i,b),thread,fabric);
     }
    }else{
     const end=seam(0,.88,.131);
     const middle=seam(0,.76,.145);
     strip(seam(0,.327,.137),middle,.0031,collar,fabric);
     strip(middle,end,.0031,collar,fabric);
     strip(middle,plus(middle,[.009,.008,-.023]),.0042,trim);
     for(const d of [-1,1]){
      const cord=[seam(d*.068,.895,.129),seam(d*.056,.774,.144),seam(d*.059,.665+d*.027,.145)];
      strip(cord[0],cord[1],.0032,[217,209,191],fabric);
      strip(cord[1],cord[2],.0032,[217,209,191],fabric);
      strip(cord[2],plus(cord[2],[.002,-.002,-.017]),.0037,steel);
     }
     // The folded hood sits under the backpack straps.
     shell([0,front-.109,shoulderZ-.099],[0,front-.074,shoulderZ+.067],
      [[0,.069,.061],[.33,.141,.086],[.7,.158,.083],[1,.122,.063]],cap,fabric,12);
    }
   }
  }else{
   pad(0,back+.009,hipZ+.082,.202,.139,.043,rubber);
   pad(0,back+.149,hipZ+.08,.045,.013,.027,steel);
   pad(0,back+.162,hipZ+.08,.032,.004,.018,ink)
  }
  if(campus){
   shell([0,front,shoulderZ],[0,headY-.021,eye-.065],[[0,.074],[.64,.054],[1,.046]],shadeSkin,35,14,.96);
  }else shell([0,front,shoulderZ],[0,headY,eye-.074],[[0,.094],[1,.082]],active?ink:[183,128,98],fabric);
  // Layered jacket, inset front panels, webbing and a compact day pack.
  if(checkout){
   const apron=barista?[38,73,63]:[30,95,82];
   pad(0,front+.137,hipZ+.231,.172,.013,.202,apron,fabric);
   pad(0,front+.138,hipZ-.061,.202,.018,.131,apron,fabric);
   for(const d of [-1,1])strip([d*.123,front+.136,hipZ+.409],[d*.136,front,shoulderZ+.053],.015,apron,fabric);
   pad(-.087,front+.153,hipZ+.364,.049,.004,.033,[243,231,191]);
   pad(-.087,front+.158,hipZ+.379,.044,.003,.009,[168,66,46]);
   for(let j=0;j<2;j++)pad(-.092,front+.158,hipZ+.357-j*.008,.036,.003,.002,apron);
   pad(0,front+.154,hipZ+.112,.126,.008,.063,barista?[53,95,78]:[42,114,96],fabric);
   if(barista){
    for(const side of [-1,1])pad(.125*side,front+.156,hipZ+.406,.012,.007,.013,[195,147,77]);
    strip([-.061,front+.169,hipZ+.182],[-.057,front+.169,hipZ+.219],.006,[208,149,68]);
   }
  }else if(serving){
   pad(0,front+.142,hipZ+.241,.158,.016,.215,[126,53,39],fabric);
   pad(0,front+.142,hipZ-.041,.195,.021,.126,[126,53,39],fabric);
   pad(-.071,front+.161,hipZ+.341,.05,.006,.028,[238,222,182],fabric);
   for(const side of [-1,1])strip([side*.104,front+.144,hipZ+.437],[side*.121,front,shoulderZ+.069],.012,[126,53,39],fabric);
  }else if(!study&&!carried&&campus!=='classWalk'&&campus!=='classRain'){
  pad(0,chestY-.15,hipZ+.344,.162,.088,.204,web,fabric);
  pad(0,chestY-.23,hipZ+.314,.136,.029,.133,pack,fabric);
  pad(0,chestY-.26,hipZ+.341,.075,.006,.009,accent);
  }
  if(active){
   shell([0,back+.044,hipZ+.138],[0,front,shoulderZ+.025],[[0,.162,.142],[.14,.196,.158],[.75,.21,.17],[1,.143,.13]],web,fabric,12,.52);
   pad(0,chestY+.161,hipZ+.366,.148,.026,.115,panel,fabric);
   for(let i=0;i<4;i++)pad(0,chestY+.188,hipZ+.307+.033*i,.132,.007,.01,web,fabric);
   for(let i=-1;i<=1;i++){
    pad(i*.092,chestY+.144,hipZ+.228,.042,.048,.078,pouch,fabric);
    pad(i*.092,chestY+.184,hipZ+.259,.042,.013,.035,web,fabric);
    pad(i*.092,chestY+.2,hipZ+.251,.012,.006,.021,rubber)
   }
  }
 }

 for(const s of [-1,1]){
  const shoulder=[s*(study?.192:.214),front,shoulderZ-.04];
  const equipped=active&&(item===1||item>1&&s>0);
  let bite;
  const elbow=[s*(equipped?.285:.272),front+(riding?.087:equipped?(s>0?.037:.188):-.066-.098*s*step),shoulderZ-(equipped?(s>0?.317:.258):.319)];
  const pushing=campus==='push'&&s>0;
  const hand=pushing?[.253,.232,1.07]:riding?[s*.254,.25,1.088]:!equipped?[s*.238,.026-.227*s*step,hipZ-.1]:
   item>1?[item===3?.159:.175,front+.34,shoulderZ-.15]:
   [s>0?.142:.023,front+(s>0?.283:.493),shoulderZ+(s>0?-.154:-.074)];
  if(elite&&equipped){
   const grip=incline(hand);
   hand[1]=grip[1];hand[2]=grip[2];
   elbow[1]+=.025*(1-lift);elbow[2]-=.049*(1-lift)
  }
  const rainHand=(campus==='rain'||campus==='classRain')&&s>0 || rig?.canopy&&s<0;
  if(rainHand){
   elbow[0]=s*.264;elbow[1]=.068;elbow[2]=1.097;
   hand[0]=s*.202;hand[1]=.312;hand[2]=1.229;
  }else if(shopping||bagging&&s>0){
   elbow[0]=s*.264;elbow[1]=shopping?.091:.038;elbow[2]=shopping?1.119:1.111;
   hand[0]=shopping?s*.078:.313;hand[1]=shopping?.384:.053;hand[2]=shopping?1.071:.838;
  }else if(barista){
   if(s>0){
    const [x,y,z]=window.baristaGrip([],step);
    elbow[0]=.264-.171*step;elbow[1]=.327+.082*step;elbow[2]=1.083+.057*step;
    hand[0]=x-.052;hand[1]=y-.029;hand[2]=z;
   }else{
    elbow[0]=-.269;elbow[1]=.134;elbow[2]=1.091;
    hand[0]=-.323;hand[1]=.438+.014*step;hand[2]=1.016;
   }
  }else if(checkout){
   const reach=s>0?step:.072;
   elbow[0]=s*.24;elbow[1]=.163+.198*reach;elbow[2]=1.071+.031*reach;
   hand[0]=s*(.179+.052*reach);hand[1]=.407+.274*reach;hand[2]=1.029+.083*reach;
  }else if(chef){
   const stretch=Math.max(0,step);
   elbow[0]=s*(.315-.069*stretch);
   elbow[1]=.196+.15*stretch;
   elbow[2]=s>0?1.322-.147*Math.abs(step):1.114+.023*stretch;
   if(jacket==='candy'&&s>0){
    const pull=Math.max(0,-step);
    elbow[0]=.312+.132*pull;elbow[1]=.334-.285*pull;elbow[2]=1.234+.067*pull;
   }
   window.counterHand(hand,s,step,jacket==='candy');
  }else if(carrying||serving){
   elbow[1]=.082;elbow[2]=1.074;
   hand[0]=s*.233;hand[1]=.357;hand[2]=1.044;
   if(serving&&s===1){
    hand[1]+=.08*step;hand[2]+=.061*step;
    strip([.241,hand[1]-.062,hand[2]+.05],[.213,hand[1]+.226,hand[2]-.077],.011,trim);
    pad(.214,hand[1]+.203,hand[2]-.078,.052,.073,.026,steel)
   }
  }else if(eating){
   if(s>0){
    const direction=step<0?[.63,-.55,.548]:step>0?[.942,.272,.166]:[.89,-.24,.386];
    bite=window.chopstickGrip(window.visitorBiteTip([],step),...direction,step===0?.009:.012);
    elbow[0]=.294+.017*step;elbow[1]=.248-.047*step;elbow[2]=.861+.021*step;
    hand.splice(0,3,...bite.wrist);
    for(const [a,b] of bite.rods){
     shell(a,b,[[0,.00277],[.93,.00436],[.944,.00443],[1,.00443]],[50,35,36],hard,8,1,[0,0,1]);
     shell(a,b,[[.932,.00459],[.945,.00459]],[181,153,120],hard,8,1,[0,0,1]);
    }
   }else{
    elbow[0]=-.266;elbow[1]=.223;elbow[2]=.825;
    hand[0]=-.337;hand[1]=.449;hand[2]=.808;
   }
  }else if(standing){
   // Rest the palms on the desk edge, lift clear, then bring both arms
   // down as the knees straighten. The ankle stays on the floor.
   const brace=1-Math.abs(step);
   elbow[0]=s*(.23+.04*rise);elbow[1]=.189-.248*rise;
   elbow[2]=.841+.208*rise+.032*brace;
   hand[0]=s*(.168+.069*rise);hand[1]=.389-.347*rise;
   hand[2]=.802+.022*rise+.106*brace;
  }else if(hold){
   const [y,z]=window.notebookGrip(rise);
   elbow[0]=s*.243;elbow[1]=.092-.056*rise;elbow[2]=.759+.361*rise;
   hand[0]=s*.183;hand[1]=y-.053;hand[2]=z-.008;
  }else if(sipping){
   elbow[0]=s*.222;elbow[1]=.175;elbow[2]=.823;
   if(s===1){
    const [x,y,z]=window.visitorCoffeeGrip([],step);
    elbow[0]=.268;elbow[1]=.205-.069*step;elbow[2]=.841+.083*step;
    hand[0]=x+.044;hand[1]=y-.039;hand[2]=z-.004;
   }else{
    hand[0]=-.126;hand[1]=.461;hand[2]=.778;
   }
  }else if(lap){
   // The laptop's front edge sits 22 cm ahead of the cushion centre.
   // Keep the wrists low enough for the alternating fingertip taps.
   elbow[0]=s*.221;elbow[1]=.067;elbow[2]=.758;
   hand[0]=s*.078+.006*step;
   hand[1]=.31+.007*s*step;
   hand[2]=.685-.00064*s*step;
  }else if(typing){
   // Desktop 796 mm high. Keep the wrists above the palm rest and
   // alternate the two hands over the home row, with the elbows apart.
   elbow[0]=s*.224;elbow[1]=.241;elbow[2]=.897;
   window.visitorDeskHand(hand,s,step,reading,typing);
   if(course){hand[1]-=.021;hand[2]-=.045}
  }else if(study){
   const lift=reading?.045:0,reach=reading?.053:0;
   elbow[0]=s*.232;elbow[1]=.226+reach;elbow[2]=.832+lift;
   window.visitorDeskHand(hand,s,step,reading,typing);
   if(s>0){
    const [x,y,z]=hand;
    const tip=[x-.044,y+.064,z-.039],end=[x+.023,y-.016,z+.084];
    shell(tip,end,[[0,.0008],[.086,.0041],[.14,.0045]],trim,hard,7);
    shell(tip,end,[[.135,.0051],[.32,.0051],[.33,.0044],[.99,.0044],[1,.0038]],[28,61,85],hard,8);
    strip([x+.004,y+.009,z+.047],[x+.021,y-.012,z+.083],.002,steel)
   }
  }
  if(striking&&s>0){
   elbow[1]=front+.26;elbow[2]=shoulderZ-.12;
   hand[1]=front+.52;hand[2]=shoulderZ-.02
  }
  if(rig)rig[s].shoulder=shoulder;
  part('arm'+s);
  const reaching=rig?.reach&&(s<0||rig.both);
  if(reaching)rig.grip={upper:m.values.length,elbow,hand};
  const sleeve=study?plus(hand,sub(elbow,hand),typing?.094:.074):hand;
  const cuff=plus(sleeve,sub(elbow,sleeve),.209);
  if(elite)tailorArm(s,hand,elbow,shoulder);
  else{
   if(styled){
    // The shoulder cap is a fixed radius whatever the forearm pose.
    const radius=.091/Math.max(.122,Math.hypot(...sub(shoulder,elbow)));
    const rings=study?[[-.125,.04],[-.073,.057],[0,.067],[.12,.071],[.259,.067],
      [.41,.071],[.68,.078],[.868,.083],[.977,.082]]:
      [[0,.071],[.07,.083],[.19,.074],[.35,.084],[.68,.096],[.865,.093],[.977,.089]];
    if(campus==='contact')rings.unshift([-.211,.024],[-.162,.052],[-.093,.069]);
    rings.push([1+.184*radius,.084],[1+.533*radius,.074],[1+.791*radius,.054],
      [1+.953*radius,.029],[1+radius,.007]);
    shell(elbow,shoulder,rings,sleeveCloth,fabric,16,.942);
   }else if(study)shell(elbow,shoulder,[[-.125,.04],[-.073,.057],[0,.067],[.12,.071],[.26,.067],[.41,.071],[.68,.078],[.92,.082],[1.18,.065],[1.29,.041]],sleeveCloth,fabric,12);
   else shell(elbow,shoulder,[[0,.071],[.07,.083],[.19,.074],[.35,.084],[.68,.096],[.94,.091],[1.14,.061]],sleeveCloth);
   if(varsity){
    for(const [a,b] of [[.51,.553],[.593,.636]])
     shell(elbow,shoulder,[[a,study?.074+.026*(a-.41):.086+.036*(a-.35)],[b,study?.074+.026*(b-.41):.086+.036*(b-.35)]],coat,fabric,styled?16:study?12:10,styled?.942:.86);
   }
   if(reaching)rig.grip.lower=m.values.length;
   // Do not change the cross-section basis between left and right pen
   // strokes. The two wrist poses can straddle the default axis cutoff.
   if(study){
    const ref=[1,0,0];
    shell(sleeve,elbow,[[.158,.042],[.19,.052],[.28,.057],[.346,.054],[.49,.061],[.62,.066],[.691,.062],[.79,.068],[.918,.067],[1.044,.058],[1.127,.043]],sleeveCloth,fabric,12,.94,ref);
    shell(sleeve,elbow,[[0,.039],[.034,.042],[.195,.053]],collar,fabric,12,.94,ref);
    if(varsity)shell(sleeve,elbow,[[.089,.0475],[.128,.0503]],ivory,fabric,12,.94,ref);
   }else{
    const lower=[[(varsity||pullover)?.048:0,.048],[.19,.064],[.24,.058],[.52,.075],[.69,.083],[.75,.074],[.87,.086],[1,.075]];
    if(campus==='contact'){
     lower.push([1.11,.065],[1.203,.042],[1.251,.016]);
     shell(sleeve,elbow,lower,sleeveCloth,fabric,16,.943);
    }else shell(sleeve,elbow,lower,sleeveCloth);
    if(varsity||pullover){
     shell(sleeve,cuff,[[0,.051],[.16,.055],[1,.066]],collar);
     if(varsity)shell(sleeve,cuff,[[.49,.061],[.68,.064]],ivory);
    }else shell(sleeve,cuff,[[.6,campus?.053:.071],[1,campus?.058:.069]],web);
   }
 }
  if(reaching)rig.grip.palm=m.values.length;
  if(sipping&&s===1){
   const [x,y,z,t]=window.visitorCoffeeGrip([],step);
   const f=(u,v,h)=>[x+u,y+v*Math.cos(t)-h*Math.sin(t),z+v*Math.sin(t)+h*Math.cos(t)];
   shell(f(.049,-.066,-.002),f(.044,.016,0),
    [[0,.026,.024],[.51,.039,.023],[1,.039,.016]],skin,35,12,1,[0,0,1]);
   for(let j=0;j<4;j++){
    const h=.029-.018*j;
    digit([f(.042,.008,h),f(.034,.029,h),f(.012,.041,h),f(-.009,.04,h-.004)],.009-j*.00027,true);
   }
   digit([f(.043,-.029,.018),f(.024,-.038,.021),f(.004,-.041,.019),f(-.016,-.037,.014)],.0113,true);
  }else if(barista&&s>0){
   const [x,y,z]=window.baristaGrip([],step);
   const f=(u,v,h)=>[x+u,y+v,z+h];
   shell(f(-.053,-.066,-.003),f(-.055,.015,0),
    [[0,.028,.028],[.43,.038,.028],[1,.04,.014]],skin,35,12,1,[0,0,1]);
   for(let j=0;j<4;j++){
    const h=.029-.018*j;
    digit([f(-.055,.009,h),f(-.042,.033,h),f(-.019,.048,h),f(.006,.05,h-.005)],.0092-j*.00028,true);
   }
   digit([f(-.052,-.034,.017),f(-.028,-.047,.02),f(-.004,-.052,.019),f(.018,-.046,.016)],.012,true);
  }else if(rainHand){
   const [x,y,z]=hand;
   shell([x,y-.048,z],[x,y+.036,z],[[0,.03,.031],[.55,.048,.047],[1,.031,.041]],skin,35,9);
   for(let j=-1.5;j<=1.5;j++){
    const h=z+.021*j;
    strip([x+s*.008,y+.012,h],[x-s*.006,y+.059,h],.012,skin,35);
    strip([x-s*.006,y+.059,h],[x-s*.046,y+.046,h],.011,skin,35);
   }
   strip([x-s*.011,y-.011,z+.031],[x-s*.052,y+.018,z+.018],.016,skin,35);
   strip([x-s*.052,y+.018,z+.018],[x-s*.048,y+.043,z+.004],.013,skin,35);
  }else if(hold&&!standing){
   const [y,z]=window.notebookGrip(rise);
   const f=(x,d,h)=>[s*x,y+d,z+h];
   shell(f(.182,-.089,-.009),f(.186,.018,-.013),
     [[0,.028,.022],[.35,.033,.026],[.6,.034,.025],[.8,.035,.024],[1,.03,.021]],skin,35,12,.98,[1,0,0]);
   for(let j=0;j<4;j++){
    const d=j*.018-.021;
    digit([f(.192,d,-.017),f(.167,d+.009,-.024),f(.138,d+.009,-.022),f(.122,d+.006,-.019)],.0097-.0005*j,true);
   }
   digit([f(.189,-.021,.003),f(.171,-.011,.022),f(.146,.011,.024),f(.134,.022,.02)],.012,true);
  }else if(bite){
   const edge=plus(bite.palm,sub(bite.palm,hand),.258);
   shell(sleeve,hand,[[-.48,.029],[.69,.031],[1.44,.027]],skin,35,12,.98,[1,0,0]);
   shell(plus(hand,sub(hand,bite.palm),.48),edge,
     [[0,.027,.026],[.25,.034,.03],[.53,.034,.035],[.78,.033,.039],[.93,.03,.034],[1,.021,.028]],
     skin,35,14,.89,[0,0,1]);
   bite.fingers.forEach((path,i)=>digit(path,bite.radii[i],true));
  }else if(campus){
   const [x,y,z]=hand;
   const rest=standing||typing||study&&s<0&&!reaching||campus==='contact'&&s>0;
   const grip=study||checkout||serving||carrying||shopping||bagging&&s>0;
   const note=study&&s>0&&!eating&&!typing&&!standing&&!sipping;
   const h=(u,v,w)=>[x+s*u,y+(grip?v:w),z+(grip?w:-v)];
   shell(h(0,-.049,0),h(0,.023,-.001),
     [[0,.032,.024],[.42,.042,.026],[.72,.042,.02],[.875,.04,.015],[1,.031,.009]],skin,35,12,.98);
   for(let j=0;j<4;j++){
    const dx=(j-1.5)*.0196,len=[.068,.074,.068,.053][j];
    const a=h(dx,.006,.003);
    let path;
    if(typing){
     const tap=s*step*(j%2?-1:1);
     path=[a,h(dx,.033,.004+.004*tap),h(dx*1.073,len-.011,-.011+.005*tap),
       h(dx*1.126,len+.005,(lap?-.04427:-.036)+.009*tap)];
    }else if(note){
     // A tripod grip around the barrel, supported by the little finger.
     const joints=[
      [[-.021,.027,.023],[-.024,.05,.012],[-.035,.049,-.01]],
      [[-.004,.039,.003],[-.012,.053,-.013],[-.025,.042,-.025]],
      [[.015,.035,-.004],[.011,.043,-.02],[-.004,.031,-.029]],
      [[.032,.03,-.008],[.031,.035,-.023],[.019,.024,-.031]]
     ][j];
     path=[h(dx,.005,.006),...joints.map(p=>h(...p))];
    }else if(rest){
     path=[a,h(dx*1.037,.035,-.004),h(dx*1.124,len-.002,-.014),
       h(dx*1.215,len+.016,-.019-(j===3?.002:0))];
    }else{
     path=[a,h(dx*1.04,.032,0),h(dx*1.13,len,-.019),h(dx*1.18,len-.014,-.033)];
    }
    digit(path,[.0101,.0104,.0097,.0082][j],grip);
   }
   const thumb=note?[[-.029,-.021,.002],[-.046,.009,.005],[-.044,.029,.003],[-.038,.038,-.003]]:
    rest?[[-.029,-.021,.002],[-.053,.008,-.007],[-.062,.023,-.012],[-.068,.039,-.017]]:
     [[-.027,-.025,0],[-.044,.012,-.013],[-.036,.041,-.023]];
   digit(thumb.map(p=>h(...p)),.0134,grip);
  }else pad(...hand,.054,.066,.061,active?rubber:[205,155,113],fabric,.66);
  if(reaching){rig.grip.end=m.values.length;rig[s].grip=rig.grip}
  if(equipped){
   // Local +Y is away from the chest. Keep the thumb on the near side.
   const [x,y,h]=hand,reach=item===2?.08:.066;
   for(let i=0;i<4;i++){
    const z=h-.037+i*.025;
    strip([x,y+.038,z],[x-s*.056,y+reach,z],.015,ink,fabric);
    strip([x-s*.056,y+reach,z],[x-s*(.094+.006*i),y+reach-.006,z+.003],.014,rubber,fabric)
   }
   strip([x,y-.035,h-.004],[x-s*.036,y-reach,h+.017],.021,rubber,fabric);
   strip([x-s*.036,y-reach,h+.017],[x-s*.086,y-reach,h+.04],.017,rubber,fabric);
  }
  if(!elite&&active){
   pad(...cuff,.066,.059,.042,ink,fabric,.7)
  }
  if(!elite&&!campus){
   const badge=plus(shoulder,sub(elbow,shoulder),.43);
   pad(badge[0]+s*.085,badge[1],badge[2],.014,.057,.065,web,fabric);
   pad(badge[0]+s*.099,badge[1],badge[2]+.018,.005,.048,.017,accent);
  }
  part('body');
  if(elite||study||serving||checkout||carried||campus==='classWalk'||campus==='classRain')continue;
  if(campus==='contact'){
   // Wrap from the back panel over the shoulder, past the buckle and
   // under the arm. The edges of adjacent sections share the same seam.
   const points=[[.137,-.17,1.441],[.131,-.073,1.459],[.13,.023,1.465],
    [.128,.087,1.437],[.126,.126,1.394],[.126,.135,1.345],
    [.133,.129,1.286],[.143,.114,1.206],[.159,.092,1.148],
    [.17,.053,1.107],[.173,-.016,1.094],[.162,-.113,1.081],[.15,-.177,1.086]];
   let prev;
   for(const [i,[x,y,z]] of points.entries()){
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dy=b[2]-a[2],dz=a[1]-b[1],mag=Math.hypot(dy,dz);
    const w=i<7?.025:i===7?.022:.014;
    const rim=[[-w,-.004],[w,-.004],[w,.004],[-w,.004]].map(([u,h])=>
     [s*x+u,y+h*dy/mag,z+h*dz/mag]);
    if(prev)for(let j=0;j<4;j++){
     const k=(j+1)%4;
     m.quad(prev[j],prev[k],rim[k],rim[j],j===0||j===2?web:ink,fabric)
    }
    prev=rim;
   }
   pad(s*.126,.138,1.345,.027,.008,.02,ink);
   pad(s*.126,.148,1.345,.015,.003,.005,steel);
   continue
  }
  strip([s*.147,chestY-.16,hipZ+.46],[s*.127,front,shoulderZ+.056],.034,web);
  strip([s*.127,front,shoulderZ+.056],[s*.123,chestY+.15,hipZ+.401],.032,web);
  pad(s*.126,chestY+.136,hipZ+.448,.034,.024,.031,ink);
  pad(s*.126,chestY+.16,hipZ+.448,.023,.004,.014,steel)
 }
 // Shaped jaw, brow and a wrap-around visor. Team colours stay on small patches.
 part('head');
 if(rig)rig.neck=[0,headY-.03,eye-.139];
 // Soft ring sections, measured from the eye line. Civilian heads have
 // separate materials for the eyelids, skin and hair. Their final pose is
 // solved after the gait interpolation, keeping glasses with the head.
 function unmaskedHead(){
  const face=36,lid=37,locks=38;
  const p=(x,y,z)=>[x,headY+y,eye+z];
  function oval(x,y,z,w,d,h,color,mat=face,n=10){
   const profile=[[0,w*.084,d*.084],[.134,w*.681,d*.681],[.5,w,d],[.866,w*.681,d*.681],[1,w*.084,d*.084]];
   shell(p(x,y,z-h),p(x,y,z+h),profile,color,mat,n,1);
  }
  // A single set of contour sections shapes the jaw, sockets, nose and
  // forehead. All measurements below are mm in a frame at the eye line.
  const {PI}=Math;
  const pt=(x,y,z)=>p(x*.001,y*.001,z*.001);
  const sections=[
   [-124,15,79,26],[-120,30,91,8],[-110,46,97,-18],
   [-96,59,96,-47],[-84,67,96,-65],[-76,70,99,-76],
   [-68,73,100,-82],[-57,76,99,-87,1,9],
   [-48,79,98,-91,4,10],[-44,80,98,-92,11,10],
   [-38,81,98,-94,19,11],[-32,82,98,-95,20,11],
   [-21,82,98,-96,14,10],[-12,82,97,-97,10,10],
   [-4,81,96,-98,8,10],[4,81,96,-99,6,11],
   [15,82,99,-99,3,12],[24,83,101,-99],
   [44,84,102,-96],[66,83,97,-88],[88,76,86,-75],
   [105,64,72,-61],[121,46,52,-42],[129,20,24,-20]
  ];
  const bell=x=>Math.exp(-x*x);
  if(elite)for(const row of sections){
   const z=row[0];
   row[1]+=6.9*bell((z+5)/78)+12.7*bell((z+86)/39);
   row[2]+=2.1*bell((z+67)/42);
   if(row[4])row[5]+=2;
  }
  function depth(x,[z,w,f,b,bridge=0,breadth=10],back=false){
   const u=x/w,arc=Math.sqrt(Math.max(0,1-u*u));
   const y=(f+b)*.5+(back?-1:1)*(f-b)*.5*arc*(1+.089*u*u);
   if(back)return y;
   const t=Math.abs(x);
   return y+bridge*bell(t/breadth)+
     6.7*bell((t-11)/6)*bell((z+40)/6.7)+
     (elite?6.4:3.5)*bell((t-41)/19)*bell((z+24)/15)-
     3.4*bell((t-32)/17)*bell(z/10.5)+
     1.7*bell((t-28)/23)*bell((z-19)/11);
  }
  function surface(x,z){
   let i=1;
   while(sections[i][0]<z)i++;
   const lo=sections[i-1],hi=sections[i];
   return depth(x,lo)+(depth(x,hi)-depth(x,lo))*(z-lo[0])/(hi[0]-lo[0]);
  }
  // Smooth normals in both directions, with a shared seam on closed rings.
  function patch(rows,material,closed=false,reverse=false){
   const n=rows[0].length;
   for(const [j,row] of rows.entries())for(let i=0;i<n;i++){
    const lo=rows[Math.max(j-1,0)][i][0],hi=rows[Math.min(j+1,rows.length-1)][i][0];
    const left=row[i?i-1:closed?n-1:0][0],right=row[i<n-1?i+1:closed?0:n-1][0];
    row[i][1]=unit(cross(sub(hi,lo),reverse?sub(left,right):sub(right,left)));
    row[i][3]??=material;
   }
   for(let j=1;j<rows.length;j++)for(let i=0;i<(closed?n:n-1);i++){
    const a=reverse?(i+1)%n:i,b=reverse?i:(i+1)%n;
    const low=rows[j-1],high=rows[j];
    m.values.push(low[a],high[a],high[b],low[a],high[b],low[b]);
   }
  }
  const layers=sections.map(row=>Array.from({length:42},(_,i)=>{
   const [z,w]=row,t=(i-16)/16;
   const angle=i>32?Math.PI*(.5+(i-32)/10):t*(.952+(PI/2-.952)*t*t);
   const x=w*Math.sin(angle),y=depth(x,row,i>32);
   const u=Math.abs(x);
   let tint=skin;
   if(i<=32){
    if(z< -110||z>=24||z>=-12&&z<15&&u>13&&u<54)tint=shadeSkin;
    if(z>=-48&&z<=-44&&u<16)tint=shadeSkin;
   }
   return [pt(x,y,z),null,tint];
  }));
  patch(layers,face,true);
  for(let j=1;j<41;j++){
   m.face(layers[0][0][0],layers[0][j][0],layers[0][j+1][0],shadeSkin,face);
   m.face(layers.at(-1)[0][0],layers.at(-1)[j+1][0],layers.at(-1)[j][0],skin,face);
  }
  // Thin features run along the cheek surface rather than straight rods.
  function ribbon(count,steps,fn,material=face,reverse=false){
   const rows=Array.from({length:steps+1},(_,j)=>Array.from({length:count+1},(_,i)=>{
    const [x,z,offset,rgb,region]=fn(i/count,j/steps);
    return [pt(x,surface(x,z)+offset,z),null,rgb,region];
   }));
   patch(rows,material,false,reverse);
  }
  for(const d of [-1,1]){
   const ear=elite?.008:0;
   oval(d*(.082+ear),-.007,-.019,.015,.019,.032,skin);
   oval(d*(.093+ear),-.005,-.018,.004,.011,.018,blush);
   oval(d*(.089+ear),.002,-.026,.008,.007,.008,skin);
   // The iris is shaded within the eyelid opening. Encode the curved
   // patch coordinates in the colour bytes so even half-blinks stay shut.
   const baseline=t=>-2.1+(styled?.36:1.65)*t;
   const aperture=t=>Math.max(.016,Math.pow(Math.max(0,1-t*t),styled?.798:1));
   ribbon(18,4,(u,v)=>{
    const t=2*u-1,h=aperture(t),z=baseline(t)+h*(elite?v*10.1-4.6:styled?v*11.38-5.37:v*11.7-5.12);
    return [d*(31.7+t*15.9),z,1.22+h*(2.26+v*(1-v)*3.14),
      [Math.round(255*u),Math.round(255*v),0]];
   },lid,d<0);
   ribbon(14,2,(u,v)=>{
    const t=2*u-1,h=aperture(t);
    return [d*(31.7+16.3*t),baseline(t)+h*((styled?7.62:8.64)+v*1.35),1.22,v?shadeSkin:blush];
   },face,d<0);
   ribbon(14,2,(u,v)=>{
    const x=d*(13.7+42*u),z=elite?24+4.8*Math.sin(Math.PI*u)-3*u+2*d:styled?20+3.9*Math.sin(Math.PI*u*.92)-4.4*u:
      17.7+4.9*Math.sin(Math.PI*u*.92)-2.4*u;
    const thickness=.34+(elite?7.5:styled?5.5:4.35)*Math.pow(1-u,.54)*Math.min(1,.38+u*9);
    return [x,z+thickness*(v-.5),1.31+1.3*v*(1-v),v===1?browSoft:brow];
   },face,d<0);
   ribbon(8,1,(u,v)=>[d*(5.2+8.6*u),-43.14-.53*u+Math.sin(PI*u)*1.83*(v-.5),
     1.04,v?lipLine:shadeSkin],face,d<0);
  }
  // The eating pose follows the hand. For conversation, mark the upper
  // and lower lip and a recessed inner row for continuous jaw movement.
  const talking=styled&&!eating,split=eating||talking;
  const gap=eating?Math.max(0,step)*5.81:0;
  ribbon(20,split?8:6,(u,v)=>{
   const inner=split&&Math.abs(v-.5)<=.125;
   const region=talking?(v===.5?44:v>.5?42:43):face;
   if(split)v=v<.375?v/.75:v>.625?1-(1-v)/.75:.5+(v-.5)*.002;
   const t=u*2-1,k=Math.abs(t),f=Math.max(.015,1-k*k);
   const line=elite?-67.5+10.7*k*k+2.8*t:styled?-67.2+1.11*k*k-.24*Math.cos(2*PI*t):-67.2+2.2*k*k-.54*Math.cos(2*PI*t);
   const bow=3.9+1.33*bell((k-.31)/.18)-.8*bell(k/.1);
   const z=line+Math.sign(v-.5)*gap*f+(v-.5)*(styled&&!eating?1.73:2)*f*(v>.5?bow:4.72);
   const tint=inner||v===.5?lipLine:v===0?blush:v<.5?lipLight:lip;
   return [t*(elite?29:talking?23.2:22),z,1.09+f*(.94+v*(1-v)*5.7),
     talking&&v===.5?[67,34,36]:tint,region];
  });
  if(elite){
   // The part sweeps from his right temple over the crown. The receding
   // hairline starts above the forehead and tapers into two sideburns.
   const pomade=[39,34,31],ridge=[76,65,56],silver=[112,102,91];
   // Wrap each row around the skull to close the part behind the ears.
   const skull=[[-85,74,63,-26],[-60,88,88,-18],[-24,95,102,-9],[5,98,109,-4],
    [43,98,111,-1],[71,94,109,-1],[88,89,106,-3],[105,78,96,-6],
    [123,62,78,-9],[139,37,50,-13],[145,19,28,-14],[147,2,3,-15]];
   const sweep=Array.from({length:18},(_,j)=>Array.from({length:64},(_,i)=>{
    const a=2*PI*(i-32)/64,side=Math.sin(a),f=Math.cos(a),u=j/17;
    const hairline=f>0?14+58*Math.pow(f,.81)+7*side+12*bell((a-.72)/.21)-4*bell((a+.145)/.24):
      14-89*Math.pow(-f,.736);
    const z=hairline+(147-hairline)*u;
    let q=1;while(q<skull.length-1&&skull[q][0]<z)q++;
    const from=skull[q-1],to=skull[q];
    const [,w,h,cy]=plus(from,sub(to,from),(z-from[0])/(to[0]-from[0]));
    const line=a+u*.63,part=bell((line-.67)/.08),lift=bell((line+.219)/.93);
    const curl=Math.sin(PI*u),wave=1.4*Math.cos(line*19);
    const extra=(3+wave-7*part+10*lift)*curl;
    const x=(w+extra)*side-13*curl*Math.max(0,f)-7*u;
    const y=(h+extra)*f+cy;
    // Encode swept strand coordinates for the same filtered hair
    // shader as the readers. The UV seam is at the nape.
    const rgb=[Math.round((i+5.5*u)*3.62),Math.round(u*255),
      Math.round(64+36*lift+23*Math.cos(20*line)-36*part)];
    return [pt(x,y,z+curl*(12*lift-5*part+wave)),null,rgb];
   }));
   patch(sweep,40,true);
   for(let j=1;j<63;j++)m.face(sweep.at(-1)[0][0],sweep.at(-1)[j+1][0],sweep.at(-1)[j][0],pomade,locks);
   for(const d of [-1,1]){
    shell(p(.087*d,.027,-.027),p(.083*d,.01,.066),[
     [0,.007,.011],[.26,.009,.021],[.69,.012,.044],[1,.014,.039]],pomade,locks,16,.92);
    for(let i=0;i<3;i++)strip(pt(97*d,21-4*i,16+7*i),pt(98*d,-27,22+8*i),.0016,i===1?silver:ridge,locks);
    // Soft cheek folds, under-eye crescent and neat pencil moustache.
    ribbon(11,2,(u,v)=>[d*(21+29*u),-14-3.1*Math.sin(u*PI)+u*3+(v-.5)*1.8,1.15,v===0?blush:shadeSkin],face,d<0);
    ribbon(12,2,(u,v)=>[d*(17+18*u+Math.sin(u*PI)*3.6),-44-27*u+(v-.5)*1.7,1.16,v?shadeSkin:blush],face,d<0);
    ribbon(14,3,(u,v)=>[d*(1+27*u),-53-u*6.3+(v-.5)*(5.8-2*u)*Math.sin((.109+.85*u)*PI)**.48,
       1.64+.85*v,v>.5?browSoft:brow],face,d<0);
    // Thin golden frames. Open centres leave the shaded eyes visible.
    const rim=i=>{
     const t=i*2*PI/24,x=35+30*power(Math.cos(t),.695),z=-3+19*power(Math.sin(t),.736);
     return pt(d*x,114-.226*(x-22),z)
    };
    for(let i=0;i<24;i++)strip(rim(i),rim(i+1),i<12?.00255:.002,i<12?[147,94,44]:gold,hard);
    strip(pt(d*5,118,3),pt(0,119,5),.00235,gold);
    strip(pt(d*65,104,3),pt(d*94,21,4),.0028,gold);
    strip(pt(d*94,21,4),pt(d*96,-16,-7),.0036,[90,52,30]);
    strip(pt(d*64,104,4),pt(d*71,94,4),.0042,gold);
   }
   return;
  }
  // Interior readers share separately instanced hair across body poses.
  if(styled)return;
  // Cut the hairline higher above the brow than behind the ears.
  shell(p(0,-.025,-.072),p(0,-.008,.133),[
   [0,.066,.052,0,-.027],[.164,.086,.071,0,-.022],[.514,.096,.096],
   [.73,.093,.099],[.898,.07,.08],[1,.031,.031]],hair,locks,16);
  shell(p(0,-.001,.045),p(0,-.011,.137),[
   [0,.091,.106],[.31,.093,.11],[.73,.078,.089],[.93,.05,.054],[1,.026,.025]],hair,locks,16);
  for(const d of [-1,1]){
   oval(d*.084,.021,.026,.009,.031,.049,hair,locks);
   shell(p(d*.082,.037,-.021),p(d*.078,.034,.068),
     [[0,.003,.004],[.37,.008,.023],[1,.016,.033]],hair,locks);
  }
  // Side part. Swept overlaps follow the same forehead surface as the
  // brows, with a few finer loose ends outside the main hairline.
  for(let j=0;j<16;j++){
   const seed=(j-7.5)*8.33,swing=j<6?1:-1;
   const end=36+5.3*Math.sin(j*2.32)+4.1*Math.cos(j*1.27)+9*bell((j-5.7)/1.7);
   ribbon(5,7,(u,v)=>{
    const width=(.71+10.9*Math.sin(Math.pow(v,.83)*PI*.86))*(j%4===1?.76:1);
    const x=seed*(1-.324*v)+swing*(15.8*v-7.1*Math.sin(v*PI))+width*(2*u-1);
    const z=end+(97-end)*v+(u-.5)*swing*(4.8-8*v);
    return [x,z,2.4+13.2*Math.sin(v*PI*.77)+u*(1-u)*10.3+1.32*Math.sin(j*2.617),
      u===.4&&j%3!==0?hairLight:hair];
   },locks);
  }
 }
 // Knit ribbing, rolled hood and poplin collar wrap the shoulder line.
 // Each section starts a little below the coat and returns under the neck.
 function neckline(){
  const n=32,hood=!varsity&&!pullover;
  const sections=varsity?
    [[132,114,-16,46],[131,127,10,46],[123,122,27,41],[117,115,34,41,ivory],
     [114,112,39,40],[110,108,44,39,ivory],[102,101,55,39],[90,94,63,39],[73,79,61,38],[51,54,43,34]]:
    pullover?
    [[137,119,-17,43],[143,128,1,45],[139,128,9,44,collar],[121,123,23,44],
     [112,118,31,42,collar],[104,115,38,41,ivory],[91,97,69,37,ivory],
     [77,84,75,35,ivory],[57,57,49,25,collar]]:
    [[139,106,-27,49],[143,132,3,57],[132,133,32,61,cap],[129,118,38,61,coat],
     [138,118,52,61,cap],[126,114,72,62,coat],[103,98,86,62],
     [83,81,81,61,cap],[64,63,58,47],[48,43,27,37]];
  const rows=sections.map(([w,d,h,drop],k)=>Array.from({length:n},(_,i)=>{
   const a=i*2*Math.PI/n,x=Math.cos(a),y=Math.sin(a);
   const sag=drop*Math.max(0,y)**(hood?3:2);
   // The leaned-over torso rises toward the nape. Bring the side
   // sections above it and return the front edge under the chest.
   const rise=(hood?23:31)*(1-Math.max(0,y)**2.55)-Math.min(0,y)*7;
   const tuck=Math.max(0,2.8-k)*7*Math.max(0,y);
   const pleat=hood?2.96*Math.sin(3*a+.53*k)+1.76*Math.cos(9*a):.91*Math.sin(3*a);
   return [[.001*(w+pleat)*x,front+.009+.001*(d+pleat-tuck)*y,shoulderZ+.001*(h-sag+pleat+rise)],null];
  }));
  for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
   const prev=rows[Math.max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)];
   const row=rows[j];
   row[i][1]=unit(cross(sub(row[(i+1)%n][0],row[(i+n-1)%n][0]),sub(next[i][0],prev[i][0])));
  }
  for(let j=1;j<rows.length;j++){
   const tint=sections[j][4]||collar;
   const at=(r,i)=>[...rows[r][i],tint,45];
   for(let i=0;i<n;i++){
    const k=(i+1)%n,a=at(j-1,i),b=at(j-1,k),c=at(j,k),d=at(j,i);
    m.values.push(a,b,c,a,c,d);
   }
  }
  if(pullover)for(const side of [-1,1]){
   const at=(x,y,h)=>[side*x*.001,front+y*.001,shoulderZ+h*.001];
   const a=at(76,48,92),b=at(39,111,62),c=at(4,138,21),d=at(83,126,-18),e=at(105,89,39);
   const mid=at(61,132,35);
   for(const [l,r] of [[a,b],[b,c],[c,d],[d,e],[e,a]])m.face(mid,l,r,ivory,fabric);
   strip(d,c,.0014,[201,194,175],fabric);
   strip(d,e,.0013,[214,208,194],fabric);
  }
  if(varsity){
   // Sew the front opening down to the topmost snap.
   for(const side of [-1,1]){
    strip([side*.007,front+.125,shoulderZ+.006],[side*.008,front+.117,shoulderZ-.047],
     .0028,collar,fabric);
   }
  }
 }
 if(campus){
  if(styled&&!serving&&!checkout)neckline();
  else if(varsity||pullover){
   const neck=[0,front+.007,shoulderZ+.017],level=[0,front+.036,shoulderZ+.084];
   shell(neck,level,[[0,.136,.112],[.51,.109,.098],[1,.084,.078]],pullover?ivory:collar,fabric,16);
   if(varsity)shell(neck,level,[[.55,.111,.099],[.702,.104,.093]],ivory,fabric,16);
   if(pullover)for(const s of [-1,1]){
    const a=[s*.082,front+.052,shoulderZ+.077],b=[s*.006,front+.126,shoulderZ+.044];
    const tip=[s*.094,front+.123,shoulderZ-.013];
    m.face(a,b,tip,ivory,fabric);
    m.face(tip,b,a,ivory,fabric);
   }
  }else shell([0,front,shoulderZ-.025],[0,headY,eye-.112],[[0,.122,.12],[.55,.123,.114],[1,.096,.082]],collar);
  unmaskedHead();
 }
 if(serving){
  const cloth=[236,233,222];
  pad(0,headY,eye+.124,.134,.127,.078,cloth,39,.78);
  pad(0,headY+.066,eye+.083,.141,.121,.014,cloth,39);
  pad(0,headY+.098,eye-.076,.089,.041,.05,[182,217,219],39,.76);
 }
 if(campus)return finish();
 if(elite)unmaskedHead();
 else{
  shell([0,headY,eye-.149],[0,headY,eye+.105],
   [[0,.055,.059,0,.023],[.15,.077,.087,0,.015],[.41,.094,.104],[.7,.098,.112],[.93,.086,.103],[1,.05,.064]],active?rubber:[196,143,109],fabric,16);
  if(active){
   shell([0,front,shoulderZ-.03],[0,headY-.02,eye-.083],
    [[0,.142,.132],[.29,.153,.14],[.5,.131,.117],[.6,.143,.128],[.9,.108,.096],[1,.105,.1]],web);
   pad(0,headY+.071,eye-.084,.084,.053,.065,ink,fabric,.78);
   pad(0,headY+.111,eye-.075,.063,.025,.042,rubber,fabric,.62);
   for(let i=-2;i<=2;i++)pad(i*.018,headY+.135,eye-.08,.004,.004,.018,ink);
   shell([0,headY,eye+.012],[0,headY,eye+.146],
    [[0,.123,.144],[.23,.13,.148],[.62,.117,.136],[.89,.084,.095],[1,.046,.053]],web,hard,16);
   pad(0,headY+.024,eye+.031,.131,.148,.017,ink,hard,.91);
   pad(0,headY+.138,eye+.07,.038,.013,.04,rubber);
   pad(0,headY+.153,eye+.074,.026,.004,.012,accent);
   for(const s of [-1,1]){
    pad(s*.114,headY-.017,eye-.012,.029,.056,.073,rubber,hard,.65);
    pad(s*.14,headY-.017,eye-.011,.012,.039,.047,web,hard,.6);
    strip([s*.113,headY-.073,eye+.07],[s*.121,headY+.035,eye+.077],.014,ink)
   }
   pad(0,headY+.079,eye-.007,.112,.064,.052,ink,hard,.75);
   for(const s of [-1,1]){
    pad(s*.051,headY+.112,eye-.005,.053,.036,.037,[65,91,104],lens,.72);
    pad(s*.048,headY+.146,eye+.01,.033,.003,.004,[131,149,145],lens)
   }
  }
 }
 if(active){
  if(!item)return finish();
  if(item>1){
   const x=.083,y=front+.34,z=shoulderZ-.129;
   const smoke=item===3,r=smoke?.051:.067,h=smoke?.083:.069;
   shell([x,y,z-h],[x,y,z+h],smoke?[[0,r*.85],[.05,r],[.94,r],[1,r*.85]]:
    [[0,r*.48],[.19,r*.87],[.43,r],[.68,r*.98],[.88,r*.77],[1,r*.53]],
    smoke?[179,176,158]:[84,90,57],hard,14);
   pad(x,y,z+.036,r,r,.007,smoke?[196,99,49]:[194,164,84],hard,.98);
   pad(x,y,z+h+.014,.029,.026,.019,rubber);
   return finish()
  }
  // A single fictional dark game prop, shared silhouette across team colours.
  const start=m.values.length,f=front+.318;
  pad(.085,f,shoulderZ+.01,.047,.225,.059,ink);
  pad(.085,f+.238,shoulderZ+.009,.038,.125,.044,rubber);
  strip([.085,f+.31,shoulderZ+.013],[.085,f+.49,shoulderZ+.013],.023,ink);
  pad(.085,f,shoulderZ+.096,.028,.052,.031,rubber);
  pad(.085,f+.065,shoulderZ-.088,.031,.055,.065,ink);
  pad(.086,f-.037,shoulderZ-.102,.035,.037,.099,ink);
  if(elite){
   pad(.085,f+.286,shoulderZ+.011,.041,.033,.046,accent);
   pad(.085,f+.461,shoulderZ+.013,.032,.019,.032,accent);
   for(let i=start;i<m.values.length;i++){
    const v=m.values[i];v[0]=incline(v[0]);v[1]=incline(v[1],true)
   }
  }
 }else{
  shell([0,front,shoulderZ-.025],[0,headY,eye-.11],[[0,.122,.12],[.55,.141,.121],[1,.106,.087]],collar);
  pad(0,headY-.065,eye+.028,.105,.069,.096,ink,fabric,.89);
  pad(0,headY+.104,eye-.034,.017,.024,.033,[196,143,109],hard,.86);
  pad(0,headY+.102,eye-.085,.032,.006,.005,[115,68,55]);
  shell([0,headY,eye+.032],[0,headY,eye+.14],[[0,.115,.129],[.38,.114,.125],[.78,.087,.095],[1,.041,.046]],cap,fabric,16);
  pad(0,headY+.105,eye+.045,.109,.103,.01,coat,fabric,.84);
  for(const s of [-1,1]){
   pad(s*.096,headY,eye-.024,.018,.021,.031,[196,143,109]);
   pad(s*.044,headY+.095,eye-.006,.045,.016,.026,ink,hard,.61);
   strip([s*.087,headY+.082,eye],[s*.102,headY-.011,eye],.006,ink)
  }
 }
 return finish()
};

// The wrist is the shaft pivot in metres. First tilt away from the head,
// then bring the ribs down. Different XY and Z weights describe the arc
// of a fixed-length rib, instead of pulling a cone through the wearer's cap.
window.rainCanopy=(()=>{
 const {PI,sin,cos,asin}=Math;
 const grip=[.175,.346,1.229],length=.713,open=asin(.622/length),closed=asin(.066/length);
 const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
 function rig(data,t,side=-.082,forward=-.145,left=false,grip){
  const tilt=ease(t/.863),sweep=ease((t-.217)/.783);
  // Turn the closed tip down beside the left leg when traversing a
  // short shelter, then reverse the motion before deploying the ribs.
  const carry=grip?.carry;
  const u=side+((grip?.closedSide??(left?-1.097:.549))-side)*tilt;
  const v=forward+((grip?.closedForward??(left?-.025:.597))-forward)*tilt;
  const c=cos(u),s=sin(u),C=cos(v),S=sin(v);
  // Orthonormal basis about the hand. The shaft is its third column.
  data[0]=c;data[1]=0;data[2]=-s;
  data[3]=-s*S;data[4]=C;data[5]=-c*S;
  data[6]=s*C;data[7]=S;data[8]=c*C;
  // The hand turns with the closing shaft, then relaxes into the carry.
  const roll=grip?tilt*(.53-.184*(carry||0)):0;
  if(roll){
   const x=cos(roll),y=sin(roll);
   for(let i=0;i<3;i++){
    const a=data[i],b=data[i+3];
    data[i]=a*x+b*y;data[i+3]=b*x-a*y
   }
  }
  const angle=open+(closed-open)*sweep;
  data[9]=(sin(open)-sin(angle))/(sin(open)-sin(closed));
  data[10]=(cos(open)-cos(angle))/(cos(open)-cos(closed));
  return data;
 }
 return {grip,rig,length,open,closed};
})();
window.makeRainGear=function(Mesh,index,fold){
 const m=new Mesh(),{cos,sin,PI}=Math;
 const color=[[60,106,136],[180,74,50],[36,105,91],[211,156,68],[85,76,118],[185,47,57]][index%6];
 const ink=[48,52,56],steel=[149,154,155],tip=1.036;
 const {length,open,closed}=window.rainCanopy;
 const theta=fold?closed:open;
 const centre=z=>[0,0,z];
 const personal=index===5;
 const rod=(a,b,r,c=ink,n=8)=>{
  if(!personal){m.tube(centre(a),centre(b),r,c,n);return}
  n=20;
  const kind=c===steel?47:32;
  m.tube(centre(a),centre(b),r,c,n,kind);
  const rim=(i,z)=>[r*cos(i*2*PI/n),r*sin(i*2*PI/n),z];
  for(let i=0;i<n;i++){
   m.face(centre(a),rim(i+1,a),rim(i,a),c,kind);
   m.face(centre(b),rim(i,b),rim(i+1,b),c,kind);
  }
 };
 rod(-.112,.104,.021);
 rod(.104,tip+.06,.009,steel);
 rod(-.114,-.094,.022,steel);
 rod(.094,.114,.023,steel);
 rod(tip-.006,tip+.071,.015);
 const hub=fold?.349:.791;
 rod(hub-.039,hub+.025,.021);
 rod(hub-.009,hub+.009,.022,steel);
 if(personal){
  rod(hub-.048,hub-.038,.016,steel);
  rod(hub-.041,hub-.037,.019,ink);
  rod(hub-.016,hub-.011,.022,steel);
  rod(hub+.002,hub+.011,.026);
  rod(tip-.035,tip-.007,.017);
  rod(tip-.033,tip-.026,.0177,steel);
 }
 const ribs=8,slices=6,segments=ribs*slices;
 function p(i,t){
  const a=(i/slices+.226)*PI*2/ribs;
  const seam=Math.abs(sin(PI*i/slices)),a2=(i/slices%1-.5)*PI*2/ribs;
  const span=fold?1.-.638*seam:cos(PI/ribs)/cos(a2);
  const radius=.012+t*length*sin(theta)*span;
  const height=tip-t*length*cos(theta);
  const arc=fold?-.007*seam:.355*t*(1.-t)+.027*t*seam;
  return [cos(a)*radius,sin(a)*radius,height+arc];
 }
 const tint=t=>color.map(c=>Math.min(255,Math.round(c*t)));
 for(let i=0;i<segments;i++){
  const rib=i%slices===0,rise=.033*cos((i+.5)*PI*2/slices);
  const dye=tint(1+.043*cos((i+.4)*PI/slices)+rise);
  const stops=[0,.175,.336,.493,.645,.791,.946,.966,1];
  for(let j=0;j<stops.length-1;j++){
   const u=stops[j],v=stops[j+1];
   m.quad(p(i,u),p(i,v),p(i+1,v),p(i+1,u),j===6?[221,220,205]:dye,personal?46:34);
   if(rib)m.tube(p(i,u),p(i,v),.0039,ink,5);
  }
  m.tube(p(i,1),p(i+1,1),.0033,tint(.59),4);
  if(rib){
   m.tube(centre(hub),p(i,.493),.0046,steel,personal?10:5,personal?47:0);
   if(personal){
    const joint=p(i,.493),a=(i/slices+.226)*PI*2/ribs;
    const offset=(p,d)=>[p[0]-sin(a)*d,p[1]+cos(a)*d,p[2]];
    const hinge=[cos(a)*.021,sin(a)*.021,hub+.009];
    for(const pin of [joint,hinge]){
     m.tube(offset(pin,-.008),offset(pin,.008),.0083,ink,10,32);
     m.tube(offset(pin,-.009),offset(pin,.009),.0038,steel,10,47);
    }
    for(const t of [.148,.327,.706,.872])m.tube(p(i,t),p(i,t+.024),.0052,tint(.713),8,34);
   }
   m.tube(p(i,.987),p(i,1.016),.0075,ink,6);
  }
 }
 return m.bytes()
};

// Rigid props fit the civilian pose. The same mesh serves every actor with
// the same role, independent of their walk cycle or re-used pick ID.
window.makeCampusProp=function(Mesh,kind){
 const m=new Mesh(),ink=[36,40,52],gold=[255,193,72],paper=[253,247,226],coral=[236,67,53];
 function box(x,y,z,w,d,h,color){
  const ring=height=>[[x-w,y-d,height],[x+w,y-d,height],[x+w,y+d,height],[x-w,y+d,height]];
  const lo=ring(z-h),hi=ring(z+h);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   m.quad(lo[i],lo[j],hi[j],hi[i],color,32)
  }
  m.quad(...hi,color,32);m.quad(...lo.reverse(),color,32)
 }
 // Extra silhouettes use the civilian head and are shared across outfits.
 function dome(x,y,z,w,d,h,color,material=31){
  const point=(i,j)=>{
   const a=i*Math.PI/6,b=(j-3)*Math.PI/6;
   return [x+w*Math.cos(a)*Math.cos(b),y+d*Math.sin(a)*Math.cos(b),z+h*Math.sin(b)]
  };
  for(let j=0;j<6;j++)for(let i=0;i<12;i++)
   m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),color,material)
 }
 // These stay in chest space while the neck, glasses, cap and headphones
 // turn independently. All fasteners land on a strap or the back pocket.
 if(kind.startsWith('owner/')){
  const who=kind.slice(6),navy=[32,69,102],steel=[160,174,177],saffron=[245,186,50];
  function pipe(path,r,c,k=32){
   for(let i=1;i<path.length;i++)m.tube(path[i-1],path[i],r,c,8,k)
  }
  // Cloth bands, with a contrasting stripe sewn along their length.
  function band(points,w,c,side=1,thread=null){
   function weave(width,offset,rgb){
    const p=(i,s)=>[points[i][0]+s*width,points[i][1]+offset*side,points[i][2]];
    for(let i=1;i<points.length;i++){
     m.quad(p(i-1,-side),p(i-1,side),p(i,side),p(i,-side),rgb,34);
     m.quad(p(i-1,side),p(i-1,-side),p(i,-side),p(i,side),rgb,34)
    }
   }
   weave(w,0,c);
   if(thread)weave(w*.39,.0018,thread)
  }
  if(who==='umbrella'){
   // Blue school-card holder, translucent edge and a water-drop charm.
   for(const s of [-1,1]){
    band([[s*.105,.049,1.459],[s*.087,.139,1.388],[s*.056,.156,1.323],[s*.006,.162,1.239]],
     .009,navy,1,[85,153,192]);
   }
   pipe([[0,.163,1.246],[0,.163,1.207]],.006,steel);
   box(0,.158,1.158,.039,.006,.056,navy);
   box(0,.165,1.158,.036,.002,.052,paper);
   box(0,.168,1.201,.036,.001,.01,navy);
   box(-.014,.168,1.169,.012,.001,.015,[74,151,195]);
   for(let i=0;i<3;i++)box(.015,.168,1.178-i*.008,.012-i*.002,.001,.0019,navy);
   box(0,.168,1.131,.026,.001,.005,saffron);
   // The matching enamel pin is still visible above the lanyard.
   dome(.126,.157,1.359,.02,.006,.021,[46,137,196],32);
   m.face([.106,.158,1.361],[.126,.16,1.398],[.146,.158,1.361],[46,137,196],32);
   dome(.118,.163,1.357,.003,.002,.006,paper,32);
   pipe([[.094,-.282,1.309],[.094,-.292,1.242]],.004,steel);
   dome(.094,-.292,1.235,.018,.008,.022,[54,142,185],32);
  }else if(who==='bike'){
   // The rubber-coated U-lock is threaded through two retaining tabs.
   const lock=[[-.081,-.293,1.118]];
   for(let i=0;i<=16;i++){
    const a=i*Math.PI/16;
    lock.push([-.081*Math.cos(a),-.293,1.297+.081*Math.sin(a)])
   }
   lock.push([.081,-.293,1.118]);
   pipe(lock,.011,ink);
   const orange=[238,127,34];
   for(const s of [-1,1]){
    box(s*.081,-.288,1.247,.027,.022,.018,navy);
    box(s*.081,-.311,1.247,.016,.002,.009,steel);
    box(s*.107,-.288,1.116,.014,.024,.026,ink)
   }
   box(0,-.288,1.116,.101,.024,.023,orange);
   box(.059,-.314,1.116,.016,.002,.01,ink);
   // Small reflective bike badge on the front of the jacket.
   const label=(x,z)=>[.083+x,.155-.26*x,1.268+z];
   for(const s of [-1,1]){
    const v=[];
    for(let i=0;i<=12;i++){
     const a=i*Math.PI/6;
     v.push(label(s*.025+.016*Math.sin(a),.016*Math.cos(a)))
    }
    pipe(v,.0028,gold)
   }
   pipe([label(-.025,0),label(-.011,.022),label(.017,.022),label(.004,0),label(-.025,0)],.0026,gold);
   pipe([label(.025,0),label(.012,.029),label(.022,.029)],.0027,gold);
   pipe([label(.004,0),label(-.014,.028),label(-.02,.028)],.0026,gold);
  }else if(who==='seat'){
   // A folded bookmark and ruled pages protrude from an open sleeve.
   box(-.014,-.279,1.279,.106,.011,.138,[182,123,75]);
   box(-.014,-.292,1.279,.101,.006,.135,paper);
   box(-.014,-.3,1.277,.106,.003,.137,[35,100,105]);
   box(.053,-.305,1.411,.01,.003,.02,coral);
   for(let i=0;i<5;i++)box(-.115,-.306,1.397-i*.026,.009,.004,.004,steel);
   box(0,-.302,1.195,.136,.011,.09,navy);
   box(0,-.314,1.28,.133,.003,.008,steel);
   box(0,-.318,1.233,.047,.002,.01,saffron);
   // Open-book emblem on a small bar pin.
   box(.086,.151,1.305,.039,.004,.024,navy);
   for(const s of [-1,1]){
    const x=s*.029,h=s*.004;
    m.quad([.086,.156,1.289],[.086,.156,1.316],[.086+x,.157,1.322+h],[.086+x,.157,1.294],s>0?saffron:paper,32);
   }
   box(.086,.157,1.304,.0015,.001,.015,navy);
  }else if(who==='patrol'){
   const yellow=[239,207,53],tape=[214,226,201],rubber=[31,37,42];
   for(const s of [-1,1]){
    band([[s*.127,.022,1.476],[s*.127,.092,1.448],[s*.127,.143,1.397],[s*.122,.157,1.329],[s*.13,.138,1.248],[s*.149,.116,1.161],[s*.15,.086,1.029]],
     .034,yellow,1,tape);
    band([[s*.127,.022,1.476],[s*.13,-.074,1.47],[s*.134,-.152,1.465],[s*.133,-.232,1.453],[s*.125,-.268,1.411],
     [s*.125,-.29,1.344],[-s*.109,-.29+s*.002,1.116],[-s*.109,-.231,1.058]],
     .031,yellow,-1,tape);
   }
   // Chest strap, hand radio, push-to-talk key and aerial.
   box(0,.155,1.146,.132,.006,.018,yellow);
   box(0,.163,1.146,.034,.005,.019,ink);
   box(.127,.167,1.294,.033,.027,.062,rubber);
   box(.127,.196,1.328,.024,.003,.012,[101,144,135]);
   for(let i=0;i<4;i++)box(.127,.196,1.302-i*.008,.023,.003,.0017,steel);
   box(.159,.167,1.312,.006,.013,.011,coral);
   pipe([[.104,.165,1.345],[.113,.146,1.484]],.0055,rubber);
   box(-.123,.162,1.336,.048,.006,.023,navy);
   for(const s of [-1,1])pipe([[-.123+s*.029,.17,1.326],[-.123,.17,1.344]],.0046,saffron);
  }
  return m.bytes()
 }
 // Side locks end level with the jaw. The rear layers rotate as one
 // with the skull, like the glasses and earpieces.
 if(kind==='bob'||kind==='bun'){
  const bob=kind==='bob',base=[32,27,26];
  dome(0,.029,1.684,.107,.123,.078,base,38);
  if(bob){
   const fold=(i,n)=>{
    const a=-.59+i*(Math.PI+1.18)/24;
    const [u,v,h]=[[.082,.086,1.479],[.11,.132,1.514],[.116,.139,1.598],[.107,.121,1.677],[.087,.1,1.704],[.059,.064,1.729]][n];
    const groove=.99+.012*Math.sin(i*1.421);
    return [u*groove*Math.cos(a),.027-v*groove*Math.sin(a),h+(n===0?.008*Math.sin(2.31*i)+.009*Math.cos(a):0)];
   };
   for(let i=0;i<24;i++)for(let j=0;j<5;j++)
    m.quad(fold(i+1,j),fold(i,j),fold(i,j+1),fold(i+1,j+1),i%4?[31,26,26]:[39,31,29],38);
   for(const d of [-1,1])dome(d*.089,.066,1.597,.016,.023,.107,base,38);
   m.tube([-.105,.064,1.683],[-.11,.016,1.651],.0035,gold,7);
   m.tube([-.106,.062,1.674],[-.11,.015,1.642],.0031,paper,7);
  }else{
   dome(.008,-.057,1.73,.068,.06,.058,[41,32,30],38);
   dome(.012,-.067,1.762,.056,.062,.048,base,38);
   m.tube([.066,-.117,1.768],[-.039,-.126,1.742],.004,gold,8);
   for(const d of [-1,1])dome(d*.093,.094,1.621,.005,.01,.064,base,38);
  }
 }
 if(kind==='giver'||kind==='ponytail'){
  const hair=[32,27,27];
  dome(0,-.005,1.681,.104,.124,.08,hair,38);
  dome(0,-.104,1.69,.053,.058,.056,hair,38);
  for(let i=-2;i<=2;i++)
   dome(i*.014,-.14+.007*i,1.584+.006*i,.019,.042,.125+.007*i,hair,38);
  for(const s of [-1,1])dome(s*.085,.07,1.637,.007,.028,.056,hair,38);
  m.tube([0,-.112,1.651],[0,-.123,1.673],.061,kind==='giver'?gold:coral,10)
 }
 if(kind==='glasses'){
  const rim=[56,47,40],power=t=>Math.sign(t)*Math.abs(t)**.76;
  for(const side of [-1,1]){
   const arc=i=>{
    const a=i*Math.PI/10,u=.029*power(Math.cos(a));
    return [side*(.039+u),.16-.31*u,1.622+.021*power(Math.sin(a))+.071*u];
   };
   for(let i=0;i<20;i++)m.tube(arc(i),arc(i+1),i<10?.0022:.0014,rim,5);
   m.tube(arc(1),[side*.093,.053,1.623],.0023,rim);
   m.tube([side*.093,.053,1.623],[side*.095,.024,1.599],.0023,rim);
   m.tube(arc(9),[0,.167,1.632],.0019,rim)
  }
 }
 if(kind==='seat'){
  for(const side of [-1,1]){
   for(const delta of [-1,1]){
    box(side*.042,.159,1.616+delta*.022,.033,.004,.003,ink);
    box(side*.042+delta*.032,.159,1.616,.003,.004,.022,ink)
   }
   m.tube([side*.074,.159,1.635],[side*.105,.049,1.622],.004,ink)
  }
  box(0,.159,1.628,.012,.003,.004,ink)
 }
 if(kind==='umbrella'||kind==='cap'){
  dome(0,.049,1.704,.115,.131,.072,kind==='cap'?paper:coral);
  dome(0,.153,1.681,.11,.114,.011,kind==='cap'?ink:coral)
 }
 if(kind==='umbrella'||kind==='lostUmbrella'){
  // Scalloped canopy strapped to the side of the pack. A dropped canopy
  // rests on its rim with the handle tucked underneath.
  const dropped=kind==='lostUmbrella',x=dropped?0:.157,y=dropped?0:-.205,z=dropped?.29:2.17;
  const canopy=(i,r,h)=>[x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10),z+h];
  m.tube([x,y,dropped?.025:1.19],[x,y,z+.076],.016,ink);
  for(let i=0;i<20;i++){
   const j=i+1,c=(i>>1)%2?paper:coral;
   const edge=k=>canopy(k,k%2?.561:.608,k%2?-.238:-.285);
   const a=canopy(i,.31,-.069),b=canopy(j,.31,-.069);
   m.face([x,y,z],a,b,c,31);
   m.quad(a,edge(i),edge(j),b,c,31);
   if(i%2===0)m.tube([x,y,z-.025],edge(i),.006,ink,4)
  }
 }else if(kind==='seat'){
  // Extra satchel and a heavy stack of reference books.
  box(0,-.281,1.24,.184,.09,.239,[90,49,125]);
  box(0,-.374,1.16,.141,.026,.075,[147,98,177]);
  box(0,-.405,1.22,.087,.006,.013,gold);
  for(const [i,color] of [coral,gold,[80,145,200]].entries()){
   const x=.045*(i-1),z=1.494+i*.065;
   box(x,-.29,z,.169,.098,.032,color);
   box(x,-.306,z,.157,.089,.022,paper)
  }
 }else if(kind==='giver'){
  for(const side of [-1,1])m.tube([side*.108,.084,1.479],[0,.174,1.28],.011,[28,101,170]);
  box(0,.173,1.236,.045,.01,.055,paper);
  box(0,.184,1.269,.045,.006,.013,[28,101,170]);
  box(0,.184,1.220,.025,.006,.012,ink)
 }else if(kind==='headset'){
  for(const s of [-1,1]){
   m.tube([s*.092,.036,1.611],[s*.119,.036,1.611],.05,[28,27,29],16);
   m.tube([s*.118,.036,1.611],[s*.13,.036,1.611],.043,[102,110,118],16);
   m.tube([s*.13,.036,1.611],[s*.134,.036,1.611],.038,ink,16);
   m.tube([s*.12,.036,1.633],[s*.117,.036,1.67],.008,[102,110,118])
  }
  const band=i=>[.117*Math.cos(i*Math.PI/16),.036,1.664+.104*Math.sin(i*Math.PI/16)];
  for(let i=0;i<16;i++)m.tube(band(i),band(i+1),.0112,ink,8);
 }else if(kind==='bike'){
  // A high-visibility messenger bag and a vented helmet.
  dome(0,.099,1.73,.137,.155,.104,gold);
  for(const side of [-1,1]){
   dome(side*.055,.10,1.823,.012,.052,.006,ink);
   box(side*.101,.136,1.672,.007,.009,.06,ink)
  }
  box(0,-.19,1.23,.199,.15,.206,[226,94,24]);
  box(0,-.193,1.427,.213,.158,.027,ink);
  box(0,-.343,1.292,.196,.009,.024,paper);
  box(0,-.343,1.213,.085,.009,.022,ink)
 }
 return m.bytes()
};

// The three seat owners use their left hand. Solve shoulder, elbow and
// wrist in the seated figure's space, keeping the fingertips on the handle.
// Only update the corresponding slice of an otherwise static vertex buffer.
window.makeRetrieve=function(Mesh,color,slot,reading,jacket,keyboard=null,styled=false){
 const rig={parts:[],reach:true,both:!!keyboard};
 const bytes=window.makeVisitor(Mesh,color,0,false,false,slot,1,rig,null,keyboard||(reading?'read':'study'),jacket,styled);
 const upper=rig[-1].grip.upper,end=rig.grip.end;
 // Use the carry mesh itself for the closing grip, including the nails,
 // instead of sliding an open typing hand through the aluminium case.
 let closed,grasp,closedNormals;
 if(keyboard){
  grasp={parts:[],reach:true,both:true};
  const data=window.makeVisitor(Mesh,color,-1,false,false,slot,1,grasp,null,'standPC',jacket,styled);
  closed=new Float32Array(data.buffer);closedNormals=new Int8Array(data.buffer);
  for(const s of [-1,1]){
   const a=grasp[s].grip,b=rig[s].grip;
   if(a.end-a.palm!==b.end-b.palm)throw Error('Notebook grip topology');
  }
 }
 const xyz=new Float32Array(bytes.buffer),norm=new Int8Array(bytes.buffer);
 const out=bytes.slice(upper*20,end*20),dst=new Float32Array(out.buffer),dn=new Int8Array(out.buffer);
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const unit=a=>{const d=Math.hypot(...a)||1;return a.map(n=>n/d)};
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 function bone(first,last,a,b,A,B){
  const axis=sub(b,a),target=sub(B,A),len=Math.hypot(...axis);
  const u=unit(axis),U=unit(target),turn=unit(cross(u,U));
  if(dot(turn,turn)<.1){turn.splice(0,3,...unit(cross(u,Math.abs(u[2])>.9?[1,0,0]:[0,0,1])))}
  const v=cross(turn,u),V=cross(turn,U),scale=Math.hypot(...target)/len;
  const transform=(k,j,gain)=>U[k]*u[j]*gain+V[k]*v[j]+turn[k]*turn[j];
  const m=Array.from({length:9},(_,i)=>transform(i/3|0,i%3,scale));
  const n=Array.from({length:9},(_,i)=>transform(i/3|0,i%3,1));
  for(let i=first;i<last;i++){
   const p=5*i,d=(i-upper)*5;
   const x=xyz[p]-a[0],y=xyz[p+1]-a[1],z=xyz[p+2]-a[2];
   const o=p*4+12,h=d*4+12;
   for(let k=0;k<3;k++){
    const j=k*3;
    dst[d+k]=A[k]+x*m[j]+y*m[j+1]+z*m[j+2];
    dn[h+k]=Math.round(norm[o]*n[j]+norm[o+1]*n[j+1]+norm[o+2]*n[j+2]);
   }
  }
 }
 function reach(side,{target,weight,arc=.138,curl=0}){
  const {grip,shoulder}=rig[side],{lower,palm,end,elbow,hand}=grip;
  const wrist=hand.map((v,i)=>v+(target[i]-v)*weight);
  wrist[2]+=arc*Math.sin(weight*Math.PI);
  const v=sub(wrist,shoulder),d=Math.hypot(...v),u=unit(v);
  const outwards=[side*.86,-.54,-.44];
  const bend=unit(outwards.map((q,i)=>q-dot(outwards,u)*u[i]));
  const h=Math.sqrt(Math.max(0,.319**2-.25*d*d));
  const joint=elbow.map((q,i)=>q+(shoulder[i]+v[i]*.5+h*bend[i]-q)*Math.min(1,weight*2.4));
  bone(grip.upper,lower,shoulder,elbow,shoulder,joint);
  bone(lower,palm,elbow,hand,joint,wrist);
  for(let i=palm;i<end;i++){
   const p=5*i,d=(i-upper)*5;
   for(let k=0;k<3;k++){
    const relaxed=xyz[p+k]-hand[k];
    let offset=relaxed;
    if(curl){
     const g=grasp[side].grip,source=(i-palm+g.palm)*5;
     offset+=(closed[source+k]-g.hand[k]-relaxed)*curl;
     dn[4*d+12+k]=Math.round(norm[4*p+12+k]*(1-curl)+closedNormals[4*source+12+k]*curl);
    }else if(keyboard)dn[4*d+12+k]=norm[4*p+12+k];
    dst[d+k]=wrist[k]+offset;
   }
  }
 }
 function animate(pose){
  reach(-1,pose);
  if(keyboard)reach(1,pose.right);
  return out;
 }
 return {bytes,offset:upper*20,animate};
};

function visitorJoints(bytes,out){
 const src=new Float32Array(bytes.buffer),sn=new Int8Array(bytes.buffer);
 const dst=new Float32Array(out.buffer),dn=new Int8Array(out.buffer);
 const {cos,sin}=Math;
 // Rotate about the local joint and pin it to the transformed parent.
 function joint([x,y,z],[X,Y,Z],tilt,spread=0){
  const a=cos(tilt),b=sin(tilt),c=cos(spread),d=sin(spread);
  const tx=X-c*x-d*z,ty=Y-a*y+b*(c*z-d*x),tz=Z-b*y-a*(c*z-d*x);
  return {
   point:([u,v,w])=>[tx+c*u+d*w,ty+a*v-b*(c*w-d*u),tz+b*v+a*(c*w-d*u)],
   transform(start,end){
    for(let j=start*5;j<end*5;j+=5){
     const u=src[j],v=src[j+1],w=src[j+2],h=c*w-d*u;
     dst[j]=tx+c*u+d*w;dst[j+1]=ty+a*v-b*h;dst[j+2]=tz+b*v+a*h;
     const n=j*4+12,i=sn[n],k=sn[n+1],l=sn[n+2],m=c*l-d*i;
     dn[n]=Math.round(c*i+d*l);dn[n+1]=Math.round(a*k-b*m);dn[n+2]=Math.round(b*k+a*m)
    }
   }
  }
 }
 return joint;
}

// Acknowledgement uses the same rigid transforms as a fall. Keep only
// the moving sleeve, wrist and palm in CPU memory after the first upload.
window.makeContact=function(Mesh,actor){
 const rig={parts:[],reach:true,both:true,canopy:actor.umbrella!=null};
 const bytes=window.makeVisitor(Mesh,actor.color,0,false,false,actor.id,1,rig,null,'contact',actor.jacket,true);
 const {shoulder,grip:{upper,lower,palm,end,elbow,hand}}=rig[1];
 const rest=bytes.slice(upper*20,end*20),out=rest.slice();
 const joint=visitorJoints(rest,out);
 let previous=0;
 function animate(reply,thanks){
  if(reply===previous)return;
  previous=reply;
  if(!reply){out.set(rest);return out}
  const t=1.41-reply;
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const lift=(delay,duration)=>ease((t-delay)/duration)*ease((reply+delay-.12)/.51);
  const raise=lift(.02,.4),bend=lift(.065,.395),open=lift(.114,.389);
  const hello=Math.sin((t-.42)*11.2)*ease((t-.32)*7)*ease((1.08-t)*5);
  const sleeve=joint(shoulder,shoulder,.381*raise,-.181*raise);
  const forearm=joint(elbow,sleeve.point(elbow),(thanks?2.106:1.953)*bend,-.057*bend+.093*hello);
  const wrist=joint(hand,forearm.point(hand),(thanks?2.721:2.53)*open,.236*hello);
  sleeve.transform(0,lower-upper);
  forearm.transform(lower-upper,palm-upper);
  wrist.transform(palm-upper,end-upper);
  return out
 }
 return {bytes,offset:upper*20,animate}
};

// Bind a second, empty-handed mesh for the short collapse. Keep the original
// vertices so repeated falls always start from the same unscaled pose.
window.makeFall=function(Mesh,color,slot,active=true,jacket){
 const rig={parts:[]},bytes=window.makeVisitor(Mesh,color,0,false,active,slot,0,rig,null,!active,jacket);
 const src=new Float32Array(bytes.buffer),out=bytes.slice();
 const {hypot,acos,atan2}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 function smooth(a,b,t){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u)
 }
 const joint=visitorJoints(bytes,out);
 let previous=-1;
 function animate(t){
  if(previous===t)return;
  previous=t;
  const drop=smooth(.015,.65,t),lean=smooth(.14,.84,t),relax=smooth(.26,.98,t);
  const bend=smooth(0,.39,t)*(1-smooth(.39,.9,t));
  const impact=smooth(.73,.85,t)*(1-smooth(.85,1,t));
  const [,y,z]=rig[1].hip,center=[0,y-.205*bend+.06*lean,mix(z,.205,drop)];
  const tilt=1.855*lean+.025*impact;
  const joints={body:joint([0,y,z],center,tilt)};
  joints.head=joint(rig.neck,joints.body.point(rig.neck),tilt+.31*relax);
  for(const s of [-1,1]){
   const {hip,knee,ankle,shoulder}=rig[s];
   joints['arm'+s]=joint(shoulder,joints.body.point(shoulder),
    1.36*lean+.11*bend-(s>0?.18:.068)*smooth(.8,1,t),-s*(s>0?1.18:.89)*relax);
   // Two-link leg in the sagittal plane. The knees fold before the boots
   // slide forward, keeping both leg lengths fixed all the way down.
   const dy=knee[1]-hip[1],dz=hip[2]-knee[2],ey=ankle[1]-knee[1],ez=knee[2]-ankle[2];
   const a=hypot(dy,dz),b=hypot(ey,ez);
   const slide=smooth(.14,s>0?.99:.91,t);
   const Y=mix(ankle[1],s>0?.717:.915,slide)-center[1];
   const Z=center[2]-mix(ankle[2],s>0?.107:.091,slide)-.021*bend;
   const r=Math.max(Math.abs(a-b)+.001,Math.min(a+b-.001,hypot(Y,Z))),axis=atan2(Y,Z);
   const thigh=axis+acos((r*r+a*a-b*b)/(2*r*a))-atan2(dy,dz);
   const shin=axis-acos((r*r+b*b-a*a)/(2*r*b))-atan2(ey,ez);
   const upper=joints['thigh'+s]=joint(hip,[hip[0],center[1],center[2]],thigh);
   joints['shin'+s]=joint(knee,upper.point(knee),shin)
  }
  rig.parts.forEach(({start,name},i)=>joints[name].transform(start,rig.parts[i+1]?.start??src.length/5));
  return out
 }
 return {bytes,animate}
};
