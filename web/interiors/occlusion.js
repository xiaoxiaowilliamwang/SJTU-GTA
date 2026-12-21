// A small local, mipmapped occupancy field for diffuse occlusion. Static
// oriented furniture proxies are voxelised once, at the streamed site scale.
// Moving actors/doors are deliberately absent. Their contacts stay dynamic.
'use strict';
(() => {
  const api=window.SJTUInteriors, {min,max,abs,cos,sin,ceil,floor}=Math;
  api.occlusion=function(scene,limit){
    const zones=Object.values(scene.rooms);
    const x=Math.floor(min(...zones.map(t=>t.bounds[0]))-1);
    const y=Math.floor(min(...zones.map(t=>t.bounds[1]))-1);
    const z=Math.floor(min(...zones.map(t=>t.floor))-1);
    const X=Math.ceil(max(...zones.map(t=>t.bounds[2]))+1);
    const Y=Math.ceil(max(...zones.map(t=>t.bounds[3]))+1);
    const Z=Math.ceil(max(...zones.map(t=>t.height+t.floor))+1);
    const step=max(.09375,max(X-x,Y-y,Z-z)/min(limit,512),Math.cbrt((X-x)*(Y-y)*(Z-z)/7500000));
    const dims=[X-x,Y-y,Z-z].map(w=>Math.min(limit,4*ceil(w/step/4)));
    const [w,d,h]=dims,bytes=new Uint8Array(w*d*h);
    function* raster(){
      let cost=0,boxesSeen=0;
      for(const part of scene.parts){
        const boxes=part.occluders;
        part.occluders=null;
        if(!boxes?.length||!part.zone.indoor||part.range<8||part.moving||part.detail?.far)continue;
        for(const pose of part.poses||[[0,0,0]]){
          if(pose.moving)continue;
          const [dx,dy,dz,a=0,size=1,shown=true]=pose;
          if(!shown||size<=0)continue;
          const f=size/step,ca=cos(a)*f,sa=sin(a)*f;
          for(const [u,v,k,W,D,H,theta] of boxes){
            const x0=(dx-x)/step+ca*u-sa*v-.5;
            const y0=(dy-y)/step+sa*u+ca*v-.5;
            const z0=(dz-z)/step+f*k;
            const c=cos(theta+a),s=sin(theta+a);
            const r=max(.53,W*f*.5),q=max(.53,D*f*.5);
            const rx=r*abs(c)+q*abs(s),ry=r*abs(s)+q*abs(c);
            const i1=max(0,ceil(x0-rx)),i2=min(w-1,floor(x0+rx));
            const j1=max(0,ceil(y0-ry)),j2=min(d-1,floor(y0+ry));
            const k1=max(0,floor(z0)),k2=min(h-1,ceil(z0+H*f)-1);
            if(i2<i1||j2<j1||k2<k1)continue;
            const density=Math.min(1,W*f+.26,D*f+.26);
            for(let b=k1;b<=k2;b++){
              const layer=w*d*b;
              const val=ceil(255*density*min(1,max(.51,min(z0+H*f,b+1)-max(z0,b))));
              for(let j=j1;j<=j2;j++){
                const row=layer+j*w;
                if(s===0){
                  if(val===255)bytes.fill(255,row+i1,row+i2+1);
                  else for(let n=row+i1;n<=row+i2;n++)if(bytes[n]<val)bytes[n]=val;
                  continue;
                }
                const tx=(j-y0)*s,ty=(j-y0)*c;
                for(let i=i1;i<=i2;i++){
                  if(abs((i-x0)*c+tx)>r||abs(ty-(i-x0)*s)>q)continue;
                  if(bytes[row+i]<val)bytes[row+i]=val;
                }
              }
              cost+=(j2-j1+1)*(i2-i1+1);
              if(cost>65536){cost=0;yield}
            }
            if(++boxesSeen>=172){boxesSeen=0;yield}
          }
        }
      }
    }
    const path=raster();
    const field={bytes,dims,origin:[x,y,z,step],span:dims.map(v=>1/(v*step)),ms:0,
      advance(until=Infinity){
        const start=performance.now();
        while(!field.ready&&performance.now()<until)field.ready=path.next().done;
        field.ms+=performance.now()-start;
        return field.ready;
      }};
    return field;
  };
})();
