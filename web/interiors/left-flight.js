// Standard up escalator, a 6.4 m run of twenty 320 mm treads. Both
// entrances have the foot on the right when seen from the street. The
// cheeks and upper balustrades share a reference frame with the moving belt.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI,sin,cos}=Math;
  const satin='metal:b7bdbb',rail='rubber:252932',dark='metal:4c5556',brass='metal:e4bf5a';
  function beam(m,finish,from,to,y,z,Z,width,h){
    for(const side of [-1,1]){
      const v=y+side*width*.5,u=y-side*width*.5;
      m.quad(finish,[from,v,z],[to,v,Z],[to,v,Z+h],[from,v,z+h]);
      if(side>0){
        m.quad(finish,[from,v,z],[from,u,z],[to,u,Z],[to,v,Z]);
        m.quad(finish,[from,v,z+h],[to,v,Z+h],[to,u,Z+h],[from,u,z+h]);
      }
      const x=side>0?to:from,a=side>0?Z:z;
      m.quad(finish,[x,u,a],[x,v,a],[x,v,a+h],[x,u,a+h]);
    }
  }
  const y=2.48,L=1.621,U=3.339,start=3.716,end=-2.684,tread=.32;
  const bottom=start+1.089,top=end-1.23;
  // Slender folded-steel cheek, rubber handrail and clips holding the glass.
  function cheeks(m,b,f,v){
    const lining='metal:848d8b';
    beam(m,lining,end,start,v,f-.581,b-.581,.121,.697);
    beam(m,satin,end,start,v,f+.071,b+.071,.157,.101);
    beam(m,'glass:94acb6',end,start,v,f+.171,b+.171,.027,.716);
    for(const [a,d,h] of [[top,end,f],[start,bottom,b]]){
      m.box(lining,(a+d)*.5,v,h-.553,d-a,.122,.711);
      m.box(satin,(a+d)*.5,v,h+.089,d-a,.154,.081);
      m.box('glass:94acb6',(a+d)*.5,v,h+.168,d-a,.026,.722);
      m.rod(rail,[a,v,h+.923],[d,v,h+.923],.056,12);
    }
    for(let j=1;j<11;j++){
      const t=j/11,x=start+(end-start)*t,z=b+(f-b)*t;
      m.rod('metal:767d7a',[x,v,z+.127],[x,v,z+.885],.012,6);
      m.box('metal:707474',x,v,z+.086,.067,.175,.068);
    }
    m.rod(dark,[end,v,f-.596],[start,v,b-.596],.042,8);
    m.rod(rail,[end,v,f+.923],[start,v,b+.923],.057,14);
    for(const [x,h,d] of [[bottom,b,1],[top,f,-1]]){
      const at=i=>[x+d*.286*sin(PI*i/12),v,h+.559+.363*cos(PI*i/12)];
      for(let i=0;i<12;i++){
        const a=at(i),c=at(i+1);
        m.rod(rail,a,c,.056,10);
        m.tri('glass:98b4bf',[x,v,h+.559],a,c);
      }
      m.box(dark,x,v,h+.119,.134,.178,.203);
      m.box('lit:73eca2',x+d*.069,v,h+.172,.012,.099,.061);
    }
  }
  api.leftFlight=(s,z,b,f,dx=0,dy=0)=>{
    const poses=api.escalator(s,{from:start+dx,to:end+dx,left:L+dy,right:U+dy,b,f,tread,speed:.738,lead:.676,exit:1.31});
    s.part(z,m=>{
      m.box(dark,0,0,-.211,.319,1.54,.212);
      m.box('metal:a2a9a6',0,0,-.027,.311,1.534,.03);
      for(const d of [-1,1])m.box(brass,0,d*.727,.003,.298,.034,.004);
      m.box(brass,-.143,0,.003,.028,1.48,.006);
      for(let j=-17;j<=17;j++)m.box('metal:616965',0,j*.041,.003,.246,.018,.006);
    },poses,59).moving=true;
    // Stop the traveller at an unobstructed landing. On the first floor
    // the metal underside is high enough to walk beneath the left return.
    for(const v of [L,U]){
      s.block(dx-1.327,dy+v-.084,dx+1.227,dy+v+.084,b,f-b+1.037);
      s.block(dx+1.227,dy+v-.084,dx+bottom+.206,dy+v+.084,b,3.558);
      s.block(dx+top-.223,dy+v-.084,dx-1.327,dy+v+.084,b+1.862,f-b-.66);
      s.block(dx+start+.124,dy+v-.084,dx+bottom+.24,dy+v+.084,b,.854);
    }
    s.solid(dx-1.389,dy+y,.098,1.722,b,1.827);
    // Above, the old concrete slab covers the lower portion of the run.
    // The upper guard closes this end of the hole without blocking riders.
    s.solid(dx+1.135,dy+y, .121,1.783,f-.022,1.118);
    s.part(z,m=>{
      beam(m,'metal:626a69',end,start,y,f-.719,b-.719,U-L,.386);
      beam(m,'metal:363f43',end,start,y,f-.413,b-.413,1.56,.172);
      for(const v of [L,U])cheeks(m,b,f,v);
      m.box('metal:818584',-3.722,y,f-.793,2.093,1.795,.607);
      for(let i=0;i<9;i++)m.box('metal:4b5354',-4.588+i*.222,y,f-.798,.015,1.77,.019);
      for(let i=0;i<8;i++){
        const u=.78*i,x=end+u,h=f-.718-(f-b)*u/(start-end);
        m.box('metal:474d50',x,y,h-.016,.029,1.734,.031);
      }
      for(const [x,h,d] of [[end,f,-1],[start,b,1]]){
        m.box(satin,x+d*1.06,y,h+.014,.89,1.547,.017);
        m.box(brass,x+d*.648,y,h+.031,.086,1.491,.009);
        for(let j=0;j<8;j++)m.box(dark,x+d*(.796+j*.076),y,h+.031,.023,1.453,.005);
      }
      for(const x of [end,-2.281,-1.133,.067,1.135]){
        for(const v of [L,U])m.post(satin,x,v,f+.042,.028,1.014,9);
      }
      for(const v of [L,U]){
        m.rod(dark,[end,v,f+1.083],[1.139,v,f+1.083],.049,10);
        m.box('glass:b0c6c9',(end+1.139)/2,v,f+.102,1.139-end,.029,.939);
        m.box(dark,(end+1.139)/2,v,f,1.139-end,.113,.113);
      }
      m.rod(dark,[1.135,L,f+1.083],[1.135,U,f+1.083],.049,10);
      m.box('glass:b0c6c9',1.135,y,f+.102,.029,U-L,.94);
      m.box(dark,1.135,y,f,.113,U-L,.113);
    },[[dx,dy,0]]);
  };
})();
