// Metre-scale close geometry for the pack in hand. Keep shelf batches cheap.
// A single UV chart spans each face of a pillow pouch or drink sleeve.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {cos,sin,abs,PI,max,min,hypot}=Math;
  function film(m,key,point,cols,rows){
    const [l,t,r,b]=m.atlas.uv(key),mat=api.material('film:ffffff');
    const sample=(x,y)=>{
      const u=x/cols,v=y/rows;
      const p=point(u,v);
      const d=(a,b)=>a.map((n,k)=>n-b[k]);
      const [a,c,e]=d(point(min(1,u+.001),v),point(max(0,u-.001),v));
      const [f,g,h]=d(point(u,min(1,v+.001)),point(u,max(0,v-.001)));
      const nx=c*h-e*g,ny=e*f-a*h,nz=a*g-c*f,length=hypot(nx,ny,nz);
      return [...p,nx/length,ny/length,nz/length,...mat,l+(r-l)*u,b-(b-t)*v];
    };
    let prev;
    for(let j=0;j<=rows;j++){
      const row=Array.from({length:cols+1},(_,i)=>sample(i,j));
      if(prev)for(let i=0;i<cols;i++){
        const a=prev[i],b=prev[i+1],c=row[i+1],d=row[i];
        m.faces[0].push(...a,...b,...c,...a,...c,...d);
      }
      prev=row;
    }
  }
  function pouch(m,pack){
    const [,color,height]=api.marketPack.stock[pack],h=height*.66;
    const lip=h-.006,shade='paper:'+color;
    const uAt=(u,t)=>.0514*(2*u-1)*(1-.048*sin(PI*t)+.015*sin(13*t));
    const point=(side,u,t)=>{
      const x=uAt(u,t),edge=abs(2*u-1);
      const seam=min(1,max(0,(t-.76)/.24));
      const depth=(.027+.009*sin(PI*(.19+t)))*(1-.799*seam*seam);
      // Slightly asymmetric creases at the gussets, away from lettering.
      const wave=.00235*sin(26*t+u*7+side)*edge**5+.00127*sin(t*14+u*13);
      const y=.0016+(depth+wave)*(1-.793*edge**4);
      return [side*x,-side*y,lip*t];
    };
    const count=16;
    for(const side of [1,-1]){
      film(m,side>0?'packCover':'packDetails',(u,t)=>point(side,u,t),18,count);
      const edge=t=>point(side,1,t),back=t=>point(-side,0,t);
      const fold=t=>[side*(uAt(1,t)-.0041*sin(PI*t)),0,lip*t];
      for(let j=0;j<count;j++){
        const t=j/count,T=(j+1)/count;
        m.quad(shade,edge(t),fold(t),fold(T),edge(T));
        m.quad(shade,fold(t),back(t),back(T),fold(T));
      }
    }
    // Close both cut edges of the cloth-like skin. Heat crimp at the top.
    for(const t of [0,1])for(let j=0;j<18;j++){
      const u=j/18,U=(j+1)/18;
      const a=point(1,u,t),b=point(1,U,t),c=point(-1,1-U,t),d=point(-1,1-u,t);
      if(t)m.quad(color,a,b,c,d);else m.quad(color,d,c,b,a);
    }
    m.box(shade,0,0,lip-.0002,.104,.0059,.0058);
    for(let i=0;i<3;i++)m.box('c8a570',0,0,lip+.0004+i*.00155,.1036,.0064,.00054);
    for(let i=-25;i<=25;i++){
      const x=i*.002;
      for(const d of [-1,1])m.tri(shade,[x-.001,-d*.0021,h-.0005],
        [x+.001,-d*.0021,h-.0005],[x,-d*.0006,h+.0004]);
    }
  }
  function canEnd(m,r,h){
    const H=h-.011,n=48,alloy='metal:ccd0c9',dark='metal:818880';
    m.post(alloy,0,0,H,r,.004,n,r*.914);
    m.post(dark,0,0,H+.004,r*.914,.002,n);
    m.post(alloy,0,0,H+.006,r*.932,.0045,n);
    m.post('metal:8f938b',0,0,h-.0007,r*.854,.0004,n);
    m.post('metal:c8c8ba',0,0,h-.0004,r*.789,.0005,n);
    // A sealed lid has a shallow scored panel and an open finger loop.
    // The raised rim, rivet and loop all cast different highlights.
    const shine='metal:edf0e6',shadow='metal:787767';
    const point=(a,u,v,y,z)=>[u*cos(a),y+v*sin(a),h+z];
    for(let j=0;j<28;j++){
      const a=PI*j/14,b=PI*(j+1)/14;
      const ring=(t,i)=>point(t,.0109-i*.0048,.0096-i*.0039,-.0117,.0026);
      const lower=(t,i)=>[...ring(t,i).slice(0,2),h+.001];
      const edge=(t,i)=>point(t,.0141-i*.00082,.0105-i*.00087,.0173,.00033);
      m.quad(shadow,edge(a,0),edge(b,0),edge(b,1),edge(a,1));
      m.tri('metal:b3b6aa',[0,.0173,h+.00036],edge(a,1),edge(b,1));
      m.quad(shine,ring(a,0),ring(b,0),ring(b,1),ring(a,1));
      m.quad(dark,lower(a,0),lower(b,0),ring(b,0),ring(a,0));
      m.quad(shadow,lower(b,1),lower(a,1),ring(a,1),ring(b,1));
    }
    m.slab(shine,0,.003,h+.00068,.018,.017,.00192,.005);
    m.post(dark,0,.002,h+.0026,.0038,.0003,18);
    m.post(alloy,0,.002,h+.0029,.0028,.00045,18);
  }
  api.packSurface={film,canEnd};
  function bottle(m,i){
    const [,base,h0]=api.marketPack.stock[i],h=h0*.66;
    const coffee=i===7||i===9,tea=i===0||i===8;
    const r=(tea?.058:.071)*.66;
    const lid=coffee?'metal:c7cbc5':i===6?'256851':i===10?'243d77':i===8?'e39d64':'87251b';
    const alloy='metal:ccd0c9',dark='metal:818880';
    const H=h-(coffee?.011:.037),n=48;
    // Rolled aluminium foot or bottle base, with the paper cut clear of it.
    m.post(coffee?alloy:base,0,0,0,r*.892,.004,n,r);
    m.post(base,0,0,.004,r,H-.004,n);
    m.post(coffee?dark:base,0,0,.004,r+.00034,.0011,n);
    for(const side of [1,-1]){
      const profile=(u,t)=>{
        const a=(u-.5)*2.176;
        return [side*(r+.00048)*sin(a),-side*(r+.00048)*cos(a),.0052+t*(H-.0061)];
      };
      film(m,side>0?'packCover':'packDetails',profile,22,1);
    }
    if(coffee){
      canEnd(m,r,h);
    }else{
      const neck=tea?.0189:.0213;
      m.post(base,0,0,H,r,.005,n,r-.002);
      m.post(base,0,0,H+.005,r-.002,.009,n,neck+.003);
      m.post(base,0,0,H+.014,neck+.003,.004,n,neck-.002);
      m.post('d8d4bf',0,0,H+.017,neck+.001,.003,n);
      m.post(lid,0,0,H+.02,neck,.0018,n);
      m.post(base,0,0,H+.0218,neck-.001,.0011,n);
      m.post(lid,0,0,H+.0229,neck,.013,n);
      m.post(lid,0,0,h-.0011,neck,.0011,n,neck-.0014);
      for(let j=0;j<42;j++){
        const a=2*PI*j/42;
        m.box(lid,neck*cos(a),neck*sin(a),h-.0133,.00072,.00111,.011,a);
      }
    }
  }
  api.inspectProduct=function(m,pack){
    if([1,5,11,12].includes(pack))pouch(m,pack);
    else if([2,4].includes(pack))api.marketPack.article(m,pack,'packCover','packDetails');
    else bottle(m,pack);
  };
})();
