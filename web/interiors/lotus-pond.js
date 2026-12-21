// Summer water lilies and lotus around the surveyed bends of the boardwalk.
// Metres, in the cafe frame. Keep the still-water sight lines to the facades.
// The shore, crossing and the short spur are read from the same map as the road.
'use strict';
(() => {
  const api=window.SJTUInteriors,{cos,sin,PI,hypot,min,max,floor,sqrt}=Math;
  const tau=2*PI;
  const beds=[
    // centre, axes, angle and density. Sparse on the road side.
    [-15,3.19,3.67,2.41,-.35,19],[-19.17,1.62,3.78,1.77,.25,21],
    [-22.59,3.95,2.05,3.1,.167,12],[-29.86,3.57,4.49,2.53,.615,22],
    [-31.07,-1.6,5.185,1.423,.058,13],[-37.078,2.569,3.51,1.441,.53,10],
    [-42.14,5.477,3.75,1.889,-.37,22],[-46.982,2.385,2.415,4.219,-.344,23],
    [-11.521,18.531,2.351,5.462,-.283,29],[-19.744,16.074,5.473,4.648,-.11,69],
    [-25.165,22.476,9.416,5.034,.371,82],[-32.47,15.923,8.714,4.638,.42,111],
    [-38.471,20.11,7.393,7.689,-.71,148],[-47.41,16.018,6.947,4.91,.497,83],
    [-45.81,30.026,4.962,7.831,.39,73],[-30.49,32.317,7.426,3.71,.771,41],
    [-16.207,26.032,5.809,3.671,.515,49],[-7.752,31.608,4.286,6.051,-.285,56],
    [-5.596,-4.231,3.66,2.927,.671,18],[-12.696,-5.158,2.439,1.921,.353,15]
  ];
  const water=-.012;
  function shore(site,map){
    const ring=src=>src.points.map(([u,v])=>{
      const {x,y}=site.local(u,v);return {x,y};
    });
    const polygon=ring(map.areas.find(a=>a.id==='w130800047'));
    const paths=map.roads.filter(t=>t.id==='w279307546'||t.id==='w1014047963').map(ring);
    const lines=(path,closed=false)=>path.slice(closed?0:1).map((q,i)=>{
      const p=path[closed?(i||path.length)-1:i],u=q.x-p.x,v=q.y-p.y;
      return {x:p.x,y:p.y,u,v,inv:1/(u*u+v*v||1)};
    });
    const edge=lines(polygon,true),bridge=paths.flatMap(p=>lines(p));
    function overlaps(x,y,lines,r){
      for(const l of lines){
        const a=x-l.x,b=y-l.y,t=min(1,max(0,(a*l.u+b*l.v)*l.inv));
        if((a-t*l.u)**2+(b-t*l.v)**2<r*r)return true;
      }
      return false;
    }
    return function clear(x,y,r){
      if(x> -11.09-r&&x< -4.821+r&&y>1-r&&y<16.2+r)return false;
      if(x> -10.09-r&&x< -7.93+r&&y<1.2+r)return false;
      if(overlaps(x,y,bridge,1.152+r))return false;
      let inside=false;
      for(const l of edge)if((l.y>y)!==(l.y+l.v>y)&&x<l.x+(y-l.y)*l.u/l.v)inside=!inside;
      return inside&&!overlaps(x,y,edge,.239+r);
    };
  }
  function layout(site,map){
    let seed=713702;
    const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const clear=shore(site,map);
    const cells=new Map(),patches=[],flowers=[],reeds=[];
    function place(x,y,r){
      if(!clear(x,y,r))return false;
      const u=floor(x),v=floor(y);
      for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++){
        const bucket=cells.get(512*a+b);
        if(bucket&&bucket.some(t=>(t.x-x)**2+(t.y-y)**2<(r+t.r)**2*.79))return false;
      }
      const k=u*512+v;
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push({x,y,r});
      return true;
    }
    for(const [x,y,w,d,a,n] of beds){
      const c=cos(a),s=sin(a);
      let accepted=0;
      for(let k=0;k<n*5&&accepted<n;k++){
        const angle=roll()*tau,r=sqrt(roll());
        const u=w*cos(angle)*r,v=d*sin(angle)*r;
        const X=x+u*c-v*s,Y=y+u*s+v*c,scale=.583+.591*roll();
        const tall=roll()<(Y>10?.446:.246);
        if(!place(X,Y,.425*scale))continue;
        const rot=roll()*tau;
        patches.push([X,Y,water,rot,scale,tall]);
        if(roll()<(tall?.215:.132)){
          const e=rot+.421;
          flowers.push([X+.143*scale*cos(e),Y+.143*scale*sin(e),water,rot,scale*(1+.19*roll()),tall]);
        }
        accepted++;
      }
    }
    for(const [x,y,w,d,n] of [[-30.3,-2.49,6.007,1.638,54],[-38.11,-3.914,3.41,1.066,46],
      [-12.915,-6.964,3.014,2.049,24],[-48.71,-2.415,2.153,2.181,42],[-9.112,21.142,1.353,5.181,49]]){
      for(let i=0;i<n;i++){
        const X=x+(roll()*2-1)*w,Y=y+(roll()*2-1)*d;
        if(place(X,Y,.189))reeds.push([X,Y,water,roll()*tau,.724+roll()*.629]);
      }
    }
    return {patches,flowers,reeds};
  }
  function leaf(m,x,y,h,r,yaw,pitch,tone,far){
    const air=h>.066,n=far?9:26;
    if(air){
      if(far)m.tri('leaf:6f803e',[x-.011,y,0],[x+.011,y+.011,0],[x,y,h]);
      else m.rod('leaf:7d8b53',[x+.035,y-.01,-.056],[x,y,h],.0072,5);
    }
    const start=air?0:.275,arc=tau-2*start;
    const vein=(a,u)=>{
      const v=cos(a)*u,w=sin(a)*u;
      const q=r*(1+.042*sin(a*3)+.038*cos(5*a));
      const lip=air?.154+.088*cos(4*a)+.051*sin(a*7):.023+.014*cos(4*a);
      return {pos:[x+q*(v*cos(yaw)-w*sin(yaw)),y+q*(v*sin(yaw)+w*cos(yaw))*.943,
          h+q*(lip*u*u+pitch*w)],uv:[v,w]};
    };
    const tri=(a,b,c)=>m.tri(tone,a.pos,b.pos,c.pos,null,[a.uv,b.uv,c.uv]);
    const centre=vein(0,0);
    let prev,inner;
    for(let k=0;k<=n;k++){
      const a=start+k*arc/n,edge=vein(a,1),fold=far?edge:vein(a,.63);
      if(k){
        tri(centre,inner,fold);
        if(!far){tri(inner,prev,edge);tri(inner,edge,fold)}
      }
      prev=edge;inner=fold;
    }
  }
  function patch(m,far,air){
    leaf(m,-.14,-.028,.012,.189,.438,0,'lily:779448',far);
    leaf(m,.129,-.147,.004,.166,-1.244,0,'lily:466945',far);
    leaf(m,-.051,.222,air?.287:.016,.183,1.663,.016,'lily:638542',far);
    if(air)leaf(m,.172,.104,.576,.238,-.807,.431,'lily:829b54',far);
    else leaf(m,.237,.125,.014,.123,-.697,.028,'lily:8b9b49',far);
    if(!far)m.contact(0,.013,.0001,.801,.79,.41);
  }
  function blossom(m,far,air,closed){
    const h=air?.806:.061;
    m.post('leaf:6b8746',0,0,-.04,.0064,h+.046,far?3:6);
    m.post('paint:e4ac36',0,0,h,.018,.032,far?5:12,.037);
    if(!far)for(let j=0;j<10;j++){
      const a=j*tau/10;
      m.post('paint:ffcd48',.036*cos(a),.036*sin(a),h+.015,.005,.032,4,.003);
    }
    for(let layer=0;layer<(far?1:3);layer++){
      const count=(far?7:10)-layer;
      const petal=air?(layer?'petal:ffb6cb':'petal:f07eab'):(layer?'petal:fffcdf':'petal:fff3f1');
      for(let j=0;j<count;j++){
        const angle=j*tau/count+layer*.243,c=cos(angle),s=sin(angle);
        const vertex=(t,v)=>{
          const wide=(.046-layer*.006)*v*(.153+sin(t*PI));
          const R=.017+t*(closed?.029:.117-layer*.029)+sin(t*PI)*(closed?.026:.016);
          const Z=h+t*(closed?.153:.023+.041*layer)+.044*t*t+.011*v*v-.016*sin(t*PI)+.006*sin(angle*4);
          return [c*R-s*wide,s*R+c*wide,Z];
        };
        const steps=far?2:5;
        for(let k=0;k<steps;k++)for(let i=0;i<(far?1:2);i++){
          const b=k/steps,t=(k+1)/steps,v=far?-1:i-1,V=far?1:i;
          m.quad(petal,vertex(b,v),vertex(t,v),vertex(t,V),vertex(b,V),[b,V,t,v]);
        }
      }
    }
  }
  function grass(m,far){
    for(let j=0;j<(far?8:24);j++){
      const a=j*2.42,u=cos(a),v=sin(a),length=.468+.41*(.5+.5*sin(4.147*j));
      const mat=['leaf:627e41','leaf:839341','leaf:96a44f'][j%3];
      const V=(t,k)=>{
        const w=(far?.039:.018)*k*(1.-.835*t),r=.056+t*.121+t*t*.204;
        return [u*r-v*w,v*r+u*w,length*t-t*t*t*.194-.054];
      };
      for(let k=0,n=far?2:5;k<n;k++){
        const b=k/n,t=(k+1)/n;
        m.quad(mat,V(b,1),V(t,1),V(t,-1),V(b,-1),[b,-1,t,1]);
      }
    }
  }
  function petalsOpen(time){
    const [h,m]=(time==='晨光'?'06:00':time||'08:00').split(':').map(Number);
    const day=h+m/60;
    return min(1,max(0,(day-5.4)*.574),max(0,(19.672-day)*.406));
  }
  let bedsByMap;
  api.lotusPond=(s)=>{
    if(!window.CAMPUS)return;
    bedsByMap??=layout(s.site,CAMPUS);
    const field=bedsByMap,state=s.manager.state;
    const p=s.lotus.pond={...field,closed:1-petalsOpen(state.time)};
    const breeze=[];
    function plant(build,group,distance,opening=false){
      const poses=group.map(([x,y,z,a,k])=>[x,y,z,a,k]);
      if(opening){
        for(const t of poses){
          t.tilt=new Float32Array([1,0,1,0]);
          breeze.push(t);
        }
      }
      for(const far of [false,true]){
        const part=s.part(s.exterior,m=>build(m,far,false),poses,76);
        part.detail={far,distance};
        if(opening){
          part.shape={amount:()=>p.closed,build:m=>build(m,far,true),radius:1.1};
          part.tiltable=true;
        }
      }
    }
    for(const air of [false,true]){
      plant((m,far)=>patch(m,far,air),field.patches.filter(t=>t[5]===air),12.566);
      plant((m,far,closed)=>blossom(m,far,air,closed),field.flowers.filter(t=>t[5]===air),12.714,true);
    }
    plant(grass,field.reeds,15.13);
    let clock=state.time,target=p.closed;
    s.update(dt=>{
      if(clock!==state.time){
        clock=state.time;target=1-petalsOpen(clock);
      }
      const step=s.manager.reducedMotion?1:dt*.621;
      p.closed+=max(-step,min(step,target-p.closed));
      for(const t of breeze){
        const angle=s.manager.reducedMotion?0:(state.rain?.039:.016)*sin(t[0]+s.time*2.31+t[1]*.64);
        t.tilt[0]=cos(angle);t.tilt[1]=sin(angle);
      }
    });
  };
  api.lotusPond.shore=shore;
  api.lotusPond.layout=layout;
})();
