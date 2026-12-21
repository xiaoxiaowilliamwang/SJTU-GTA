// Original planting for the library skylight garden. Distances in metres.
// control points run along a wall and give the opposite edge of the bed.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,cos,sin,hypot}=Math,z=5.16;
  const beds=[
    [false,6.882,[[23.614,7.772],[25.842,7.772],[27.199,9.651],[28.602,10.527],[29.793,8.69],
      [31.672,10.939],[32.554,8.968],[33.728,10.114],[35.099,9.718],[36.443,10.927],
      [37.115,9.534],[38.623,9.967],[39.981,9.279],[41.325,8.173],[41.897,8.173]]],
    [false,16.663,[[27.055,16.21],[28.229,14.488],[29.317,13.173],[30.491,14.432],
      [31.836,13.329],[33.042,15.188],[34.718,13.347],[36.756,14.817],[37.877,13.536],
      [39.215,14.179],[40.385,15.938],[41.897,15.938]]],
    [true,23.614,[[7.772,24.527],[10.448,24.537],[11.531,24.823],[12.813,24.992],
      [14.443,24.424],[15.93,24.553],[16.663,24.17]]],
    [true,41.897,[[8.173,41.325],[9.98,40.841],[11.072,41.228],[12.965,41.536],[15.938,41.536]]]
  ];
  function boundary(edge,t){
    let i=1;
    while(i<edge.length-1&&t>edge[i][0])i++;
    const [a,b]=edge[i-1],[c,d]=edge[i],u=(t-a)/(c-a);
    return b+(d-b)*u*u*(3-2*u);
  }
  function plot(s,garden,[side,wall,edge],roots,random){
    const outer=edge[0][1]>wall?1:-1,lo=edge[0][0],hi=edge.at(-1)[0];
    const at=(t,f)=>side?[f,t]:[t,f];
    const curve=t=>boundary(edge,t);
    // The curb sits below the stone lip of the skylights. A flush grated
    // strip keeps soil and drainage away from the sill.
    s.part(garden,m=>{
      const n=Math.ceil((hi-lo)/.123);
      const point=(t,a,h)=>[...at(t,a),z+h];
      const row=t=>[point(t,wall,.042),point(t,wall+.079*outer,.042),
        point(t,curve(t)-.052*outer,.042),point(t,curve(t)-.05*outer,.05),
        point(t,curve(t)-.006*outer,.052),point(t,curve(t),.043),point(t,curve(t),-.013)];
      const colors=['metal:526153','turf:495e2f','stone:535d45','stone:8b8974','stone:75735c','453e2e'];
      let a=row(lo);
      for(let i=0;i<n;i++){
        const b=row(lo+(hi-lo)*(i+1)/n);
        for(let j=0;j<colors.length;j++)m.quad(colors[j],a[j],b[j],b[j+1],a[j+1]);
        a=b;
      }
      for(const t of [lo,hi]){
        const a=row(t);
        m.quad('stone:6b6b52',point(t,wall,0),a[0],a[5],a[6]);
      }
    });
    // Coarser grouping is sufficient for ankle-high edging.
    const steps=Math.ceil((hi-lo)/.32);
    for(let i=0;i<steps;i++){
      const t=lo+i*(hi-lo)/steps,u=lo+(i+1)*(hi-lo)/steps;
      const [x,y]=at(t,wall),[X,Y]=at(u,curve((t+u)*.5));
      s.block(Math.min(x,X),Math.min(y,Y),Math.max(x,X),Math.max(y,Y),z,.165);
    }
    // Reject roots near the hardware or beyond the soil. Use plant groups
    // instead of single alternating colours, also visible from the gallery.
    for(let t=lo+.081;t<hi-.065;t+=.21+.053*random()){
      const width=Math.abs(curve(t)-wall);
      for(let b=.146+random()*.086;b<width-.077;b+=.201+random()*.072){
        const u=t+(random()-.5)*.13;
        const [x,y]=at(u,wall+b*outer);
        let gap=Math.min(b-.034,Math.abs(curve(u)-wall)-b+.085);
        for(const r of s.gardenLights){
          const dx=x-r.x,dy=y-r.y,c=cos(r.a),v=sin(r.a);
          const d=hypot((dx*c+dy*v)/r.w,(dy*c-dx*v)/r.d);
          gap=Math.min(gap,(d-1.059)*r.d);
        }
        if(gap<.078)continue;
        const noise=.49*sin(x*2.387+y*.523)+.37*cos(y*3.54-x*.77)+.195*sin(y*3.771+x*1.788);
        const k=noise<-.589?0:noise<-.07?1:noise<.38?2:3;
        // Enclose the full tip sweep, including seed heads, within glass,
        // edge and stone clearance. Near and distant meshes share a pose.
        const envelope=[.291,.347,.302,.235][k];
        gap=Math.min(gap,x-23.589,41.904-x,y-6.879,16.692-y,
          Math.max(Math.abs(x-25.014)-.31,Math.abs(y-9.273)-1.1),
          Math.max(Math.abs(x-41.057)-.31,Math.abs(y-13.971)-1.1));
        const scale=Math.min((gap-.022)/envelope,.711+.615*random()+.153*sin(x*3.47+y*2.23));
        if(scale<.32)continue;
        roots[k].push([x,y,z+.041,random()*PI*2,scale]);
      }
    }
  }
  // Height, spread, half blade width, leaf count, colour range.
  const varieties=[
    [.21,.217,.035,22,['5c832e','89a92d','aabe39','c1cc52','7e9a30']],
    [.393,.276,.009,31,['456b32','749a42','8eb143','afc448','416d2f']],
    [.349,.23,.04,17,['17472f','336b37','508b4f','508139','609543']],
    [.163,.185,.036,14,['256532','578139','659347','37743a','336a3c']]
  ];
  function cluster(m,k,far){
    const [height,width,breadth,count,tones]=varieties[k];
    m.contact(0,0,.001,width*2.88,width*2.88,.825);
    for(let i=0;i<count;i++){
      if(far&&i%2)continue;
      const a=2.39996*i+.52*sin(i*2.98),c=cos(a),s=sin(a);
      const tier=(i+.1)/count,l=width*(.438+.707*tier+.121*sin(i*64.167));
      const h=height*(1.064-.735*tier+.127*cos(i*6.779));
      const tone='leaf:'+tones[(i*3+Math.floor(i/7))%5];
      const point=(t,j)=>{
        const q=sin(PI*t);
        const v=breadth*(.023+(k===1?1-t*t:Math.pow(q,.74)))*j;
        const u=.028+l*t-.016*j*q;
        return [c*u-s*v,s*u+c*v,t*h+q*(height*.39-.28*Math.abs(v))-.253*Math.abs(v)];
      };
      const n=far?2:k===1?4:5;
      for(let j=0;j<n;j++){
        const t=j/n,u=(j+1)/n;
        if(far||k===1)m.quad(tone,point(t,-1),point(u,-1),point(u,1),point(t,1),[t,1,u,-1]);
        else for(const side of [-1,1])
          m.quad(tone,point(t,0),point(u,0),point(u,side),point(t,side),[t,side,u,0]);
      }
    }
    if(!far&&k===1){
      for(const a of [1.304,3.03,5.195]){
        const x=.139*cos(a),y=.14*sin(a),h=.337+.08*y;
        m.rod('7b833a',[0,0,0],[x,y,h],.0028,3);
        m.rod('c8b474',[x,y,h],[x*1.27,y*1.27,h+.071],.006,5,.002);
      }
    }
  }
  // Tiny sprays of five-petalled flowers, limited to a few brighter
  // masses between the wells. Root and leafy plant use the same pose.
  function flowers(m,far){
    for(let j=0;j<9;j++){
      const a=2.4*j,x=.141*cos(a),y=.141*sin(a),h=.277+.065*cos(9.77*j);
      const head=[x,y,h];
      if(!far)m.rod('476132',[.17*x,.17*y,.011],head,.0028,4);
      for(let n=0;n<(far?1:4);n++){
        const b=3.12+a+2*n;
        const X=x+(n?.035*cos(b):0),Y=y+(n?.035*sin(b):0),Z=h-(n?.026:0);
        const point=(angle,d,u)=>[X+d*cos(angle),Y+d*sin(angle),Z+u];
        if(!far&&n)m.rod('659238',head,[X,Y,Z],.00186,3);
        const k=5;
        for(let i=0;i<k;i++){
          const theta=a+n*.61+i*2*PI/k,r=far?.041:.022;
          const mat=['ad2331','e13b46','cb272f','eb5340','c4342e'][(i+n+j)%5];
          const p=point(theta-.758,r*.808,.008),q=point(theta+.758,r*.808,.008);
          m.tri(mat,[X,Y,Z],p,q);
          if(!far)m.tri(mat,p,point(theta,r,.014),q);
        }
        if(!far)m.post('f5bd5b',X,Y,Z,.004,.009,5);
      }
    }
  }
  api.libraryFlora=function(s,garden){
    const roots=varieties.map(()=>[]);
    let seed=124938;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(const bed of beds)plot(s,garden,bed,roots,random);
    const clusters=roots.flat().filter(([x,y])=>
      hypot(x-31.632,y-10.377)<.458||hypot(x-28.46,y-10.128)<.325||
      hypot(x-38.471,y-8.059)<.459||hypot(x-34.813,y-13.71)<.368);
    for(const far of [true,false])
      s.part(garden,m=>flowers(m,far),clusters,24).detail={distance:5.89,far};
    for(const [k,row] of roots.entries()){
      for(const far of [true,false]){
        const p=s.part(garden,m=>cluster(m,k,far),row,25);
        p.detail={distance:6.7,far};
      }
    }
  };
})();
