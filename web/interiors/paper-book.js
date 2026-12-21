// A bound leaf rolls from the bottom corner. The two sides of the leaf
// show different spreads. A material change never moves the spine.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {sin,cos,atan2,hypot,PI}=Math;
  const across=24,along=8,stride=across+1,wide=.288,length=.353,heel=-.169;
  const bump=i=>.014*sin(i*PI/across)**2+.009*sin(i*PI/across);
  const level=y=>.043+.047*(y-heel);
  const segments=Array.from({length:across},(_,i)=>{
    const dx=wide/across,dz=bump(i+1)-bump(i);
    return {arc:hypot(dx,dz),slope:atan2(dz,dx),middle:(i+.5)/across};
  });
  function flat(m,key,d){
    const [u,v,U,V]=m.atlas.uv(key);
    const p=(i,y)=>[d*i*wide/across,y,level(y)+bump(i)];
    const at=i=>(U+u)*.5+d*i*(U-u)*.5/across;
    for(let i=0;i<across;i++){
      const l=d>0?i:i+1,r=d>0?i+1:i;
      m.quad('folio:ffffff',p(l,heel),p(r,heel),p(r,heel+length),p(l,heel+length),[at(l),v,at(r),V]);
    }
  }

  // Integrate the same arc lengths as the resting page for each row.
  // The binding stays pinned. The tip leads the upper corner slightly.
  // Store one normal per lattice point so the curl has no faceted edges.
  function lattice(grid,t){
    for(let j=0;j<=along;j++){
      const row=j/along,y=heel+row*length;
      const turn=t*PI+(.5-row)*.232*sin(t*PI);
      const bend=(1.127-.244*row)*sin(turn),fold=cos(turn);
      let x=0,z=level(y)+.00083;
      for(let i=0;i<=across;i++){
        const k=6*(j*stride+i);
        grid[k]=x;grid[k+1]=y;grid[k+2]=z;
        if(i===across)break;
        const piece=segments[i],angle=turn+(.49-piece.middle)*bend+piece.slope*fold;
        x+=piece.arc*cos(angle);z+=piece.arc*sin(angle);
      }
    }
    for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
      const k=6*(j*stride+i),a=i?k-6:k,b=i<across?k+6:k;
      const c=j?k-6*stride:k,d=j<along?k+6*stride:k;
      const X=grid[b]-grid[a],Z=grid[b+2]-grid[a+2];
      const dy=grid[d+1]-grid[c+1];
      const x=-Z*dy,y=Z*(grid[d]-grid[c])-X*(grid[d+2]-grid[c+2]),z=X*dy;
      const n=1/hypot(x,y,z);
      grid[k+3]=x*n;grid[k+4]=y*n;grid[k+5]=z*n;
    }
  }
  function binder(){
    const grid=new Float32Array(stride*(along+1)*6);
    const corners=[];
    for(let j=0;j<along;j++)for(let i=0;i<across;i++){
      const a=j*stride+i,b=a+1,c=b+stride,d=a+stride;
      corners.push(a,b,c,a,c,d);
    }
    function deform(t,data){
      lattice(grid,t);
      let k=0;
      for(let side=1;side>=-1;side-=2){
        const offset=.000131*side;
        for(let p=0;p<corners.length;p++){
          const v=corners[p]*6;
          for(let j=0;j<3;j++){
            const n=grid[v+3+j];
            data[k+j]=grid[v+j]+offset*n;
            data[k+3+j]=n*side;
          }
          k+=12;
        }
      }
    }
    function build(m,front,back,t){
      const data=m.faces[0],ink=api.material('print:ffffff');
      for(const key of [front,back]){
        const [u,v,U,V]=m.atlas.uv(key),w=(key===front?1:-1)*(U-u)*.5/across;
        for(const p of corners){
          const i=p%stride,j=Math.floor(p/stride);
          data.push(0,0,0,0,0,0,...ink,(u+U)*.5+w*i,V+(v-V)*j/along);
        }
      }
      deform(t,data);
    }
    return {build,deform};
  }
  function ease(t){
    t=Math.min(1,Math.max(0,t));
    return t*t*(3-2*t);
  }
  api.paperBook=function(s,z,pose,held){
    // The projection and the paper copy are mutually exclusive seats.
    // Double-buffer in those two existing rectangles, repainting only
    // the newly exposed spread. Never allocate a texture per title.
    const panels=['pages','mediaSlide'],parts=[];
    const curl=binder(),duration=.403;
    const book={slot:0,time:1,phase:1,turning:false,right:0,left:0};
    const add=(build,test,range=7)=>{
      const part=s.part(z,build,[pose],range,test);
      part.moving=true;
      parts.push(part);
      return part;
    };
    add(m=>m.contact(0,0,.002,.843,.518,.423),()=>!held());
    add(api.bookHands,held,4);
    for(const d of [-1,1]){
      const thumb=add(m=>api.bookThumb(m,d,0),held,4);
      thumb.shape={build:m=>api.bookThumb(m,d,1),amount:()=>held()?(d<0?book.left:book.right):0};
    }
    add(m=>{
      m.slab('leather:72452e',0,.007,.002,.589,.38,.013,.018);
      m.slab('paper:e4d8c2',0,.008,.014,.577,.354,.028,.009);
      m.box('fabric:a12b2a',.025,-.185,.019,.018,.076,.003);
    });
    for(const [slot,key] of panels.entries()){
      const next=panels[1-slot];
      add(m=>flat(m,key,1),()=>slot===book.slot);
      add(m=>flat(m,key,-1),()=>slot===(book.turning?1-book.slot:book.slot));
      const leaf=add(m=>curl.build(m,key,next,0),()=>book.turning&&slot!==book.slot);
      leaf.shape={build:m=>curl.build(m,key,next,1),deform:curl.deform,
        radius:.443,amount:()=>book.turning&&slot!==book.slot?book.phase:0};
    }
    function sample(){
      book.right=ease(Math.min(book.time,.484-book.time)/.133);
      book.left=ease(Math.min(book.time-.507,1-book.time)/.133);
      book.phase=ease((book.time-.093)/.814);
      book.turning=book.time<1;
      pose.lift=book.turning?book.phase:0;
    }
    book.show=(seat,turn)=>{
      for(const part of parts)part.zone=seat.zone;
      book.slot=turn?1-book.slot:0;
      book.time=turn&&!s.manager.reducedMotion?0:1;
      sample();
      s.atlas.repaint(panels[book.slot]);
    };
    book.close=()=>{book.time=1;book.slot=0;sample()};
    s.update(dt=>{
      if(!book.turning)return;
      book.time=Math.min(1,book.time+dt/duration);
      sample();
    });
    return book;
  };
})();
