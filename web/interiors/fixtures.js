'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {sin,cos,PI}=Math;
  const dark='metal:283039',steel='metal:b5bdc1',wood='oak:d7ab74',white='e0ded5';
  function background(ctx,w,h,color){
    ctx.fillStyle='#'+color;ctx.fillRect(-2,-2,w+4,h+4);
  }
  function text(ctx,label,x,y,size,color='ffffff',bold=600,align='left',max=2000){
    ctx.fillStyle='#'+color;
    ctx.textBaseline='middle';ctx.textAlign=align;
    ctx.font=bold+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText(label,x,y,max);
  }
  function plaque(a,id,label,sub,number='',color='922b32',w=408,h=128){
    a.add(id,w,h,(ctx,w,h)=>{
      background(ctx,w,h,'f0ede5');
      const k=number?w*.327:10;
      ctx.fillStyle='#'+color;ctx.fillRect(0,0,k,h);
      if(number)text(ctx,number,k*.5,h*.5,h*.49,'ffffff',700,'center',k*.85);
      text(ctx,label,k+17,h*.375,h*.336,'262d33',700,'left',w-k-30);
      text(ctx,sub,k+18,h*.759,h*.164,'545759',500,'left',w-k-27);
    });
  }
  // Directional signs, including the suspension and aluminium back.
  function suspended(m,id,x,y,z,w,h,angle,ceiling){
    const c=cos(angle),s=sin(angle);
    m.box(dark,x,y,z,w+.034,.066,h+.034,angle);
    for(const k of [-.365,.365])m.post(steel,x+c*k*w,y+s*k*w,z+h,.009,ceiling-z-h,7);
    m.sign(id,x+s*.036,y-c*.036,z+.017,w,h,angle);
  }
  function glazing(m,x,y,z,w,h,n,angle=0,split=.54,glass=true){
    const c=cos(angle),s=sin(angle);
    if(glass)m.face(glass==='exposed'?'rainGlass:b5d8e7':glass===true?'glass:b5d8e7':glass,x,y,z,w,h,angle);
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5);
      m.box(dark,x+u*c,y+u*s,z,.058,.105,h,angle);
      m.box('metal:727c82',x+u*c+s*.054,y+u*s-c*.054,z,.013,.008,h,angle);
    }
    for(const a of [0,h-.059,...(split?[h-split]:[])])m.box(dark,x,y,z+a,w,.096,.059,angle);
  }
  function glassDoor(m,w){
    m.face('glass:abd2d7',w/2,0,.06,w-.09,2.39);
    for(const x of [.035,w-.035])m.box(dark,x,0,.014,.065,.078,2.462);
    for(const z of [.016,2.395])m.box(dark,w/2,0,z,w,.08,.082);
    for(const z of [.865,.927])m.box('dce1da',w/2,0,z,w,.012,.025);
    for(const s of [-1,1]){
      for(const z of [.71,1.52])m.rod(steel,[w-.14,0,z],[w-.14,s*.105,z],.014);
      m.post(steel,w-.14,s*.105,.641,.019,.967);
      m.box('metal:899294',w/2,s*.04,.02,w,.012,.105);
    }
    for(const z of [.14,2.23])m.post(steel,.03,0,z,.038,.17);
  }
  function door(m,w){
    const jamb='metal:363737';
    m.box('oak:b7895e',w/2,0,.018,w,.061,1.003);
    m.box('oak:b7895e',w/2,0,2.022,w,.061,.343);
    for(const x of [.114,w-.114])m.box('oak:b7895e',x,0,1.018,.228,.061,1.008);
    for(const x of [.235,w-.235])m.box(jamb,x,0,1.018,.03,.084,1.008);
    for(const z of [1.019,2.0])m.box(jamb,w/2,0,z,w-.437,.087,.027);
    m.face('glass:b1d0d2',w/2,0,1.039,w-.43,.975);
    m.box(steel,w/2,0,.018,w,.067,.13);
    for(const z of [.17,1.176,2.07])m.post(steel,.006,0,z,.029,.122);
    for(const k of [-1,1]){
      m.box(jamb,w-.104,k*.036,.816,.089,.022,.246);
      m.rod(steel,[w-.104,0,.985],[w-.104,k*.11,.985],.02);
      m.rod(steel,[w-.104,k*.11,.985],[w-.283,k*.11,.985],.014);
    }
    m.box(steel,.25,.034,2.242,.31,.063,.094);
  }
  // The light geometry, its diffuse pool and the specular image on glass
  // share the same centres and the emitting face, all in building metres.
  function ceiling(x,y,z,dx,dy,n,m,w,d){
    return {grid:[x,y,dx,dy],limits:[n-1,m-1,w*.5,d*.5],z,
      shift:offset=>ceiling(x+offset,y,z,dx,dy,n,m,w,d),
      each(place){
        for(let i=0;i<n;i++)for(let j=0;j<m;j++)place(x+i*dx,y+j*dy,z,w,d);
      }
    };
  }
  function light(m,x,y,z,w,d,angle=0){
    m.box('metal:b3b4b0',x,y,z,w,d,.061,angle);
    m.box('light:fff9e7',x,y,z-.009,w-.042,d-.042,.014,angle);
  }
  // Individual curved blades with a midrib, alternating nodes and a
  // repeatable mix of mature and lighter new growth.
  function leaf(m,base,a,length,width,rise,droop,tone,far=false){
    const [x,y,z]=base,c=cos(a),s=sin(a);
    const point=(t,k)=>{
      const b=Math.pow(sin(t*PI),.69);
      const w=width*b*k;
      const v=length*t-.023*b*k;
      return [x+v*c-w*s,y+v*s+w*c,z+t*rise+sin(t*PI)*droop-.035*b*Math.abs(k)+.025*k*b*(t-.5)];
    };
    const n=far?2:5;
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n;
      for(const j of [-1,1]){
        const p=point(u,0),q=point(v,0),r=point(v,j),l=point(u,j);
        if(i<n-1)m.tri(tone,p,q,r);
        if(i>0)m.tri(tone,p,r,l);
      }
    }
    if(!far)m.rod('75a060',point(.01,0),point(.32,0),.0022,4,.001);
  }
  function pot(m,far=false){
    m.post('stone:deded6',0,0,.028,.183,.419,24,.248);
    m.post('bfc3ba',0,0,.004,.18,.032,20);
    m.post('e5e5de',0,0,.414,.261,.061,24);
    m.post('3e3125',0,0,.475,.246,.011,20);
    for(let i=0;i<9;i++){
      const a=i*2.4,s=sin(a),c=cos(a),h=.694+(i%3)*.177,r=.203-(i%3)*.05;
      const tip=[r*c,r*s,.44+h];
      m.rod('47633a',[.073*c,.073*s,.47],tip,.012,6,.005);
      for(let k=0;k<7;k++){
        const t=.325+.108*k,v=.069+t*(r-.069);
        const b=a+(k%2?-.884:.9)+.131*k;
        const tone=['204e31','305938','487b41','275037','244633','376933','568744'][(k+i*2)%7];
        leaf(m,[v*c,v*s,.474+h*t],b,.337-.017*k+.033*sin(a*k),.092+.016*cos(a*k),-.134+.054*k,.116+.024*cos(b),tone,far);
      }
    }
    m.contact(0,0,.002,1.3,1.25,.78);
    m.contact(0,0,.004,.752,.758,.75);
  }
  function bin(m){
    m.post('metal:606d6d',0,0,.015,.16,.53,16,.19);
    m.post('111b1a',0,0,.549,.19,.009,16);
    m.post(steel,0,0,.562,.20,.05,16);
    m.post('202b27',0,0,.614,.145,.01,16);
    m.contact(0,0,0,.72,.74,.74);
  }
  function rail(m,x,y,z,X,Y,Z){
    const n=Math.ceil(hypot2(X-x,Y-y)/.82);
    for(let i=0;i<=n;i++){
      const t=i/n;
      m.post(steel,x+t*(X-x),y+t*(Y-y),z+t*(Z-z)-.08,.023,1.02,9);
    }
    for(const h of [.27,.55,.94]){
      m.rod(h===.94?'oak:855035':steel,[x,y,z+h],[X,Y,Z+h],h===.94?.041:.014);
    }
  }
  function fallenLeaf(m,color){
    const ys=[0,.008,.016,.019,.015,.012,.006,0];
    for(const k of [-1,1]){
      const v=(i,d)=>{
        const t=i/7,x=t*.093;
        return {p:[x,k*ys[i]*d+.009*t*t,.001+.004*cos(t*PI)**4+.0044*d*sin(PI*t)+.005*t**5],uv:[t,d*k]};
      };
      for(let i=1;i<=7;i++){
        const a=v(i-1,0),b=v(i,0),c=v(i,1),d=v(i-1,1);
        if(i<7)m.tri('leaf:'+color,a.p,b.p,c.p,null,[a.uv,b.uv,c.uv]);
        if(i>1)m.tri('leaf:'+color,a.p,c.p,d.p,null,[a.uv,c.uv,d.uv]);
      }
    }
    m.rod('9f7344',[-.02,-.003,.002],[.021,0,.004],.0011,4);
    m.contact(.044,.004,0,.124,.057,.472);
  }
  function hypot2(x,y){return Math.hypot(x,y)}
  Object.assign(api,{art:{text,background,plaque},fixtures:{glazing,glassDoor,door,ceiling,light,pot,leaf,fallenLeaf,bin,suspended,rail}});
})();
