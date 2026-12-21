'use strict';
(() => {
  const api = window.SJTUInteriors;
  const {sin,cos,PI}=Math;
  const TAU=PI*2;
  const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>{const r=Math.hypot(...a)||1;return a.map(n=>n/r)};
  const point=(x,y,z,u,v,h,c,s)=>[x+u*c-v*s,y+u*s+v*c,z+h];
  const cache=new Map();
  // A material is a compact tag plus its sRGB colour. Metres are preserved
  // through instancing, so wood and plaster don't stretch on long faces.
  const types=['paint','oak','metal','stone','fabric','glass','lit','print','display','brick',
    'chalk','marble','rubber','terrazzo','paper','shade','water','leather','floor','panel','light','perforated','parquet','whiteboard','rainGlass','paving','bond','letter','glaze','ink','ash','projection','steam','drink','sleeve','lcd','sketch','leaf','turf','deck','spine','rack','folio','inlay','film','skin','nori','silk','bark','soil','enamel','quilt','marking','solarGlass','canopy','foam','melamine','lily','petal','lantern'];
  const translucent=new Set([5,15,16,24,27,32,33,53]);
  function material(value) {
    if(Array.isArray(value))return value;
    if(cache.has(value))return cache.get(value);
    const [tag,hex]=value.split(':');
    const k=hex?types.indexOf(tag):0;
    if(k<0)throw Error('Unknown finish '+tag);
    const color=Number.parseInt((hex||tag).replace('#',''),16);
    if(!Number.isFinite(color))throw Error('Invalid colour '+value);
    const mat=[(color>>16)/255,((color>>8)&255)/255,(color&255)/255,k];
    cache.set(value,mat);
    return mat;
  }

  class Mesh {
    constructor(atlas) {
      this.atlas=atlas;
      this.faces=[[],[]];
      this.occluders=[];
    }
    occlude(x,y,z,w,d,h,angle=0){
      if(w*d*h>.00025&&Math.max(w,d,h)>.115)this.occluders.push([x,y,z,w,d,h,angle]);
    }
    tri(mat,a,b,c,n,uv) {
      const m=material(mat);
      const v=this.faces[+translucent.has(m[3])];
      n=n||unit(cross(minus(b,a),minus(c,a)));
      if(uv)v.push(...a,...n,...m,...uv[0],...b,...n,...m,...uv[1],...c,...n,...m,...uv[2]);
      else v.push(...a,...n,...m,0,0,...b,...n,...m,1,0,...c,...n,...m,1,1);
    }
    quad(mat,a,b,c,d,uv=[0,0,1,1]) {
      const m=material(mat);
      const v=this.faces[+translucent.has(m[3])];
      const n=unit(cross(minus(b,a),minus(d,a)));
      const [u,w,U,W]=uv;
      v.push(...a,...n,...m,u,W,...b,...n,...m,U,W,...c,...n,...m,U,w,
        ...a,...n,...m,u,W,...c,...n,...m,U,w,...d,...n,...m,u,w);
    }
    // x,y are the horizontal centre. z is always the base.
    box(mat,x,y,z,w,d,h,angle=0) {
      this.occlude(x,y,z,w,d,h,angle);
      const c=cos(angle),s=sin(angle);
      const p=(u,v,k)=>point(x,y,z,w*u*.5,d*v*.5,h*k,c,s);
      const a=p(-1,-1,0),b=p(1,-1,0),e=p(1,1,0),f=p(-1,1,0);
      const A=p(-1,-1,1),B=p(1,-1,1),E=p(1,1,1),F=p(-1,1,1);
      this.quad(mat,a,b,B,A);this.quad(mat,b,e,E,B);
      this.quad(mat,e,f,F,E);this.quad(mat,f,a,A,F);
      this.quad(mat,A,B,E,F);this.quad(mat,a,f,e,b);
    }
    // Extrude a rounded outline with a chamfer on its upper rim.
    slab(mat,x,y,z,w,d,h,r=.025,angle=0,bevel=.004,segments=3) {
      this.occlude(x,y,z,w,d,h,angle);
      r=Math.min(w*.5,d*.5,r);
      bevel=Math.min(bevel,r*.8,h*.4);
      const c=cos(angle),s=sin(angle),p=[];
      for(let i=0;i<4;i++){
        const u=(w*.5-r)*(i===0||i===3?1:-1),v=(d*.5-r)*(i<2?1:-1);
        for(let k=0;k<=segments;k++){
          const a=(i+k/segments)*PI/2;
          const corner=(radius,height)=>point(x,y,z,u+cos(a)*radius,v+sin(a)*radius,height,c,s);
          p.push([corner(r,0),corner(r,h-bevel),corner(r-bevel,h)]);
        }
      }
      for(let j=0;j<p.length;j++){
        const [a,b,e]=p[j],[A,B,E]=p[(j+1)%p.length];
        this.quad(mat,a,A,B,b);
        if(bevel)this.quad(mat,b,B,E,e);
        this.tri(mat,[x,y,z+h],e,E,[0,0,1]);
        this.tri(mat,[x,y,z],A,a,[0,0,-1]);
      }
    }
    rod(mat,a,b,r,segments=10,r2=r) {
      const dir=unit(minus(b,a));
      const u=unit(cross(dir,Math.abs(dir[2])>.92?[1,0,0]:[0,0,1])),v=cross(dir,u);
      let last;
      for(let i=0;i<=segments;i++){
        const t=TAU*i/segments;
        const end=(p,k)=>p.map((x,n)=>x+k*(u[n]*cos(t)+v[n]*sin(t)));
        const p=end(a,r),q=end(b,r2);
        if(last){
          this.quad(mat,last[0],p,q,last[1]);
          this.tri(mat,a,p,last[0]);this.tri(mat,b,last[1],q);
        }
        last=[p,q];
      }
    }
    post(mat,x,y,z,r,h,n=12,r2=r) {this.occlude(x,y,z,r*1.68,r*1.68,h);this.rod(mat,[x,y,z],[x,y,z+h],r,n,r2)}
    oval(mat,x,y,z,w,d,h,angle=0,n=10,rings=6) {
      const c=cos(angle),s=sin(angle);
      const v=(i,j)=>{
        const a=i*TAU/n,b=j*PI/rings-PI*.5;
        return point(x,y,z,w*cos(a)*cos(b),d*sin(a)*cos(b),h*sin(b),c,s);
      };
      for(let j=0;j<rings;j++)for(let i=0;i<n;i++){
        const a=v(i,j),b=v(i+1,j),e=v(i+1,j+1),f=v(i,j+1);
        if(!j)this.tri(mat,a,e,f);
        else if(j===rings-1)this.tri(mat,a,b,e);
        else this.quad(mat,a,b,e,f);
      }
    }
    // Vertical face, normal points south at angle=0. Origin at lower middle.
    face(mat,x,y,z,w,h,angle=0,uv) {
      const u=w*.5*cos(angle),v=w*.5*sin(angle);
      this.quad(mat,[x-u,y-v,z],[x+u,y+v,z],[x+u,y+v,z+h],[x-u,y-v,z+h],uv);
    }
    sign(name,x,y,z,w,h,angle=0,on=false) {
      this.face(on?'display:ffffff':'print:ffffff',x,y,z,w,h,angle,this.atlas.uv(name));
    }
    roundSign(name,x,y,z,r,angle=0,count=40) {
      const [u,v,U,V]=this.atlas.uv(name),c=cos(angle),s=sin(angle);
      const centre=[(u+U)*.5,(v+V)*.5],n=[s,-c,0];
      let prev;
      for(let i=0;i<=count;i++){
        const t=i*TAU/count,a=cos(t),b=sin(t);
        const p=[x+r*c*a,y+r*s*a,z+r*b],uv=[centre[0]+(U-u)*.5*a,centre[1]-(V-v)*.5*b];
        if(prev)this.tri('print:ffffff',[x,y,z],prev.p,p,n,[centre,prev.uv,uv]);
        prev={p,uv};
      }
    }
    sheet(name,x,y,z,w,d,angle=0) {
      const f=(u,v)=>point(x,y,z,w*u*.5,d*v*.5,0,cos(angle),sin(angle));
      this.quad('print:ffffff',f(-1,-1),f(1,-1),f(1,1),f(-1,1),this.atlas.uv(name));
    }
    // Soft, local AO decals anchored to the contact plane, not to the camera.
    contact(x,y,z,w,d,density=.42,angle=0,clip=null) {
      const f=(u,v)=>point(x,y,z+.002,w*u*.5,d*v*.5,0,cos(angle),sin(angle));
      this.quad([density,clip?.[0]||0,clip?.[1]||0,15],f(-1,-1),f(1,-1),f(1,1),f(-1,1));
    }
  }
  // A single mipmapped canvas sheet per streamed site. Dirty panels are
  // repainted on events only, including occupancy changes and slide switches.
  class Atlas {
    constructor(size=2048) {
      this.size=size;
      this.canvas=document.createElement('canvas');
      this.canvas.width=this.canvas.height=size;
      this.ctx=this.canvas.getContext('2d',{alpha:false});
      this.panels=new Map(); this.dirty=new Set();
    }
    add(name,w,h,draw) {
      if(this.panels.has(name))return;
      this.panels.set(name,{w,h,draw});
      this.pending.add(name);
    }
    // All signs are registered before any mesh takes UVs. Largest first,
    // shortest leftover side, three pixels of bleed on all four edges.
    pack(){
      const rects=Array.from(this.panels),size=this.size;
      const order=r=>r.w*r.h;
      const free=[{x:0,y:0,X:size,Y:size}];
      for(const [name,r]of rects.sort((a,b)=>order(b[1])-order(a[1]))){
        const w=r.w+6,h=r.h+6;
        let chosen=null,best=Infinity;
        for(const slot of free){
          const dw=slot.X-slot.x-w,dh=slot.Y-slot.y-h;
          if(dw<0||dh<0)continue;
          const score=Math.min(dw,dh)*(size+1)+Math.max(dw,dh);
          if(score<best){chosen=slot;best=score}
        }
        if(!chosen)throw Error('Atlas full at '+name);
        const {x,y}=chosen,X=x+w,Y=y+h;
        r.x=x+3;r.y=y+3;
        // Keep each maximal free rectangle. They can overlap each other.
        for(let i=free.length-1;i>=0;i--){
          const t=free[i];
          if(t.x>=X||t.y>=Y||t.X<=x||t.Y<=y)continue;
          free.splice(i,1);
          if(t.x<x)free.push({...t,X:x});
          if(t.y<y)free.push({...t,Y:y});
          if(t.X>X)free.push({...t,x:X});
          if(t.Y>Y)free.push({...t,y:Y});
        }
        for(let i=free.length-1;i>=0;i--){
          const a=free[i];
          if(free.some(b=>b!==a&&b.x<=a.x&&b.y<=a.y&&b.X>=a.X&&b.Y>=a.Y))free.splice(i,1);
        }
      }
    }
    uv(name) {
      const {x,y,w,h}=this.panels.get(name);
      return [x+1,y+1,x+w-1,y+h-1].map(k=>k/this.size);
    }
    repaint(name,patch=null) {
      if(this.pending){this.pending.add(name);return}
      const panel=this.panels.get(name);
      const {x,y,w,h,draw}=panel;
      // Damage is in panel pixels and includes antialiasing and bleed.
      // Merge multiple input updates arriving before the next WebGL pass.
      const changed=patch||[-2,-2,w+2,h+2];
      const old=this.dirty.has(panel)&&panel.damage;
      panel.damage=old?[Math.min(old[0],changed[0]),Math.min(old[1],changed[1]),
        Math.max(old[2],changed[2]),Math.max(old[3],changed[3])]:changed;
      // Keep the canvas clip stable between frames. Changing the clip
      // can also change antialiasing along the line at very short joins.
      const ctx=this.ctx;
      ctx.save();ctx.translate(x,y);
      ctx.beginPath();ctx.rect(-2,-2,w+4,h+4);ctx.clip();
      draw(ctx,w,h);
      ctx.restore();this.dirty.add(panel);
    }
  }
  Object.assign(api,{Mesh,Atlas,material});
})();
