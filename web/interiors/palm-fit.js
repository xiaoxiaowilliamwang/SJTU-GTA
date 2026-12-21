// Support a rotating item at the base and at a second point beside the
// thumb. Use the actual meshes, including the rounded corners of the
// cartons. Measurements here are in metres in the hand's local frame.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {min,max,cos,sin,ceil,floor}=Math;
  const step=.00018,mid=423;
  const levels=[.000023,.00022,.00057,.0011,...Array.from({length:17},(_,i)=>(2+i*1.84)*.001),
    ...Array.from({length:28},(_,i)=>(33+i*.726)*.001)];
  // Cut only at the thumb. Retain a list of short 2D cross sections so
  // no product mesh needs to be scanned or reuploaded during rotation.
  function trace(mesh,visit){
    for(const v of mesh.faces)for(let i=0;i<v.length;i+=36){
      const low=min(v[i+2],v[i+14],v[i+26]);
      const high=max(v[i+2],v[i+14],v[i+26]);
      if(high<levels[0]||low>levels.at(-1)||low===high)continue;
      for(let k=0;k<levels.length;k++){
        const z=levels[k];if(z<low||z>=high)continue;
        let x,y;
        for(let j=0;j<36;j+=12){
          const a=i+j,b=i+(j+12)%36;
          if((v[a+2]>z)===(v[b+2]>z))continue;
          const t=(z-v[a+2])/(v[b+2]-v[a+2]);
          const u=v[a]+t*(v[b]-v[a]),w=v[a+1]+t*(v[b+1]-v[a+1]);
          if(x===undefined){x=u;y=w}else visit(k,x,y,u,w);
        }
      }
    }
  }
  let pad;
  function mount(m){
    const raw=atob(api.palmData),v=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
    const count=v.getUint16(0,true),colors=2+9*count;
    const nodes=Array.from({length:count},(_,i)=>{
      const p=2+i*6,n=2+count*6+i*3,c=colors+3*i;
      return [v.getInt16(p,true)/4e4,v.getInt16(p+2,true)/4e4,v.getInt16(p+4,true)/4e4,
        v.getInt8(n)/127,v.getInt8(n+1)/127,v.getInt8(n+2)/127,
        v.getUint8(c)/255,v.getUint8(c+1)/255,v.getUint8(c+2)/255,45,0,0];
    });
    for(let i=2+12*count;i<v.byteLength;i+=2)m.faces[0].push(...nodes[v.getUint16(i,true)]);
    if(pad)return;
    pad=levels.map(()=>new Float32Array(2*mid+1).fill(Infinity));
    trace(m,(k,x,y,u,w)=>{
      const row=pad[k];
      if(y>w){[x,u]=[u,x];[y,w]=[w,y]}
      if(w<=y)return;
      for(let j=max(-mid,ceil(y/step));j<=min(mid,floor(w/step));j++)
        row[j+mid]=min(row[j+mid],x+(u-x)*(j*step-y)/(w-y));
    });
  }
  function fit(m,taper=0){
    const slices=levels.map(()=>[]);
    trace(m,(k,x,y,u,w)=>slices[k].push(x,y,u,w));
    const rings=slices.map(v=>new Float32Array(v));
    const gaps=new Float64Array(rings.length);
    let last,pose;
    return angle=>{
      if(last===angle)return pose;
      last=angle;
      const c=cos(angle),s=sin(angle);
      let left=0;
      for(let k=0;k<rings.length;k++){
        const q=rings[k],row=pad[k];
        let gap=-Infinity;
        if(!q.length){gaps[k]=gap;continue}
        for(let i=0;i<q.length;i+=4){
          const x=c*q[i]-s*q[i+1],y=s*q[i]+c*q[i+1];
          const X=c*q[i+2]-s*q[i+3],Y=s*q[i+2]+c*q[i+3];
          left=max(left,-x,-X);
          if(y===Y)continue;
          const dx=(X-x)/(Y-y);
          for(let j=max(-mid,ceil(min(y,Y)/step)),hi=min(mid,floor(max(y,Y)/step));j<=hi;j++)
            gap=max(gap,x+dx*(j*step-y)-row[mid+j]);
        }
        gaps[k]=gap;
      }
      // Let the thumb lean over a tapered package. Re-evaluate its
      // support at each section, including the seam below the label.
      const slope=-taper*Math.abs(c);
      let span=-Infinity;
      for(let k=0;k<gaps.length;k++)
        span=max(span,gaps[k]-slope*max(0,levels[k]-.008));
      const offset=span+.00025;
      return pose={offset,slope,reach:max(.021,offset+left+.001)};
    };
  }
  api.palm={mount,fit};
})();
