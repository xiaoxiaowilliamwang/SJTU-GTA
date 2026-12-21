// Noodle strands follow a continuous curve. A folded shaving of beef
// is thinner at the edges, with a strip of fat on its outer face.
'use strict';
(() => {
  const D=window.SJTUInteriors.thirdFood;
  const {sin,cos,PI,sqrt}=Math;
  function curl(m,points,r,tone){
    let old;
    for(let j=0;j<points.length;j++){
      const [x,y,z]=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
      const row=Array.from({length:5},(_,k)=>{
        const u=2*PI*k/5;
        return [x-dy/d*r*cos(u),y+dx/d*r*cos(u),z+r*sin(u)];
      });
      if(old)for(let k=0;k<5;k++)m.quad(tone,old[k],old[(k+1)%5],row[(k+1)%5],row[k]);
      old=row;
    }
  }
  function noodles(m,z,far,thin){
    const tones=thin?['glaze:f4d896','glaze:ecca82']:['glaze:f7f0d7','glaze:e3dcbb'];
    const n=far?4:14;
    for(let j=0;j<n;j++){
      const t=j*2.407,r=(j*83%109)/109;
      const points=[];
      for(let i=-7;i<=7;i++){
        const a=t+.291*i;
        const x=(.037+.023*r)*sin(a)+.013*sin(a*2.577)+.027*cos(t);
        const y=(.046+.024*r)*cos(a)+.006*sin(j+t*.613+i)+.026*sin(t);
        points.push([-.015+x,y,z+.007*sin(a*1.57+j)+j*.00043]);
      }
      curl(m,points,thin?.00226:.00312,tones[j%2]);
    }
  }
  function leaf(m,x,y,z,a,l,colour){
    const pt=(u,v,h)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,z+h];
    for(const d of [-1,1]){
      const mid=pt(l*.529,0,.009);
      const b=pt(l*.378,d*l*.261,.006+.005*d);
      m.tri(colour,pt(0,0,0),b,mid);
      m.quad(colour,mid,b,pt(l*.771,l*.237*d,.012),pt(l,0,.017));
    }
    m.rod('leaf:a8bb57',pt(0,0,.001),pt(.482*l,0,.011),.0032,6,.0011);
  }
  function slice(m,x,y,z,a=0,raw=false){
    const c=cos(a),s=sin(a);
    const p=(i,j)=>{
      const u=i*.0062,v=j*.017*(.82+.168*cos(i))+.003*sin(i*1.36);
      return [x+u*c-v*s,y+u*s+v*c,z+.009*cos(1.126*i+j*.9)+.0025*j+.0031*sin(i*2.2)];
    };
    const colours=raw?['glaze:a7393c','glaze:c3484c','glaze:e38f80']:['glaze:936651','glaze:ad7b68','glaze:caac87'];
    // Thin slices keep a second surface when folded over the sticks.
    const under=(i,j)=>{
      const v=p(i,j);v[2]-=.0028+.0011*cos(i*.7+j);return v;
    };
    const edge=raw?'glaze:912630':'glaze:815e4b';
    for(let i=-4;i<4;i++){
      for(const [j,k,tone] of [[-1,-.74,2],[-.74,.249,1],[.249,1,0]]){
        m.quad(colours[tone],p(i,j),p(i+1,j),p(i+1,k),p(i,k));
        m.quad(edge,under(i,k),under(i+1,k),under(i+1,j),under(i,j));
        if(i===-4||i===3){
          const ix=i===-4?-4:4;
          m.quad(colours[tone],p(ix,j),p(ix,k),under(ix,k),under(ix,j));
        }
      }
      for(const j of [-1,1])m.quad(j===1?edge:colours[2],p(i,j),under(i,j),under(i+1,j),p(i+1,j));
      if(i%3===0)m.rod(raw?'e3a08b':'dab891',p(i,-.74),p(i+1,.25),.00083,5);
    }
  }
  function tripe(m,x,y,z,a){
    m.oval('glaze:684334',x,y,z,.025,.014,.008,a,8,4);
    const c=cos(a),s=sin(a);
    for(let i=-4;i<=4;i++){
      const u=i*.0053,w=.013-.00039*i*i;
      m.rod(i%2?'glaze:834737':'glaze:b16b43',[x+c*u+s*w,y+s*u-c*w,z+.005],[x+c*u-s*w,y+s*u+c*w,z+.009],.002,5);
    }
  }
  function cube(m,x,y,z,a=0,lamb=false){
    m.slab(lamb?'glaze:894922':'glaze:6e361c',x,y,z-.014,.031,.023,.023,.007,a,.004,2);
    m.slab('glaze:b76b34',x,y,z+.007,.025,.021,.006,.005,a-.14,.002,2);
    if(!lamb)m.slab('glaze:dca75d',x+.002,y-.002,z+.011,.021,.003,.003,.001,a-.31,0,1);
  }
  function egg(m,x,y,z,a){
    m.oval('glaze:f2d490',x,y,z-.009,.023,.029,.015,a,14,6);
    m.oval('fff7da',x,y,z,.024,.029,.007,a,15,5);
    m.oval('glaze:f6aa28',x+.001,y,z+.006,.014,.015,.005,a,11,4);
  }
  function chives(m,x,y,z,n=14,far=false){
    for(let j=0;j<n;j++){
      const a=j*2.4,d=.049*sqrt(j/n);
      const u=x+d*cos(a),v=y+d*sin(a),h=z+.003*cos(j*1.61);
      const mat=j%3?'leaf:508c35':'glaze:a3bd51';
      if(far)m.box(mat,u,v,h,.012,.007,.004,a);
      else{
        m.slab(mat,u,v,h,.0135,.0065,.005,.002,a,0,1);
        m.box('leaf:bbc266',u,v,h+.005,.012,.0011,.0007,a);
      }
    }
  }
  function peanuts(m,x,y,z,far=false){
    for(let i=0;i<(far?6:21);i++){
      const a=i*2.4094,r=.033*sqrt(i/19);
      m.oval(i%2?'glaze:ca8035':'glaze:b67537',x+r*cos(a),y+r*sin(a),z+.012-.007*r/.033+.002*sin(a*3.145),
        .0088,.006,.0063,a,far?5:7,far?3:4);
    }
  }
  function garnish(m,k,far=false){
    if(k===1)chives(m,-.056,-.011,.147,far?6:22,far);
    if(k===2)peanuts(m,.009,.024,.144,far);
  }
  function rice(m,x,y,z,far,pilaf){
    const rice=pilaf?'glaze:eab454':'f4ead8';
    m.oval(rice,x,y,z-.004,.085,.084,.028,0,16,6);
    if(!far)for(let j=0;j<126;j++){
      const a=j*2.397,r=.083*sqrt(j/126);
      const v=z-.006+.028*sqrt(1-r*r/.0073);
      m.oval(j%4?pilaf?'glaze:f4c974':'fff5e0':pilaf?'glaze:d99b4f':'dacaa1',
        x+r*sin(a),y+r*cos(a),v,.0062,.0026,.002,j*1.813,5,3);
    }
  }
  function grain(m,far){
    m.oval('glaze:f2cb85',0,0,0,.019,.014,.008,0,8,4);
    for(let i=0;i<12;i++){
      const a=i*2.4;
      m.oval(i%2?'f9d795':'f5e3ad',.011*cos(a),.011*sin(a),.007+.003*cos(i),.006,.003,.003,a,5,3);
    }
  }
  function side(m,id,far=false){
    if(id==='pilaf'||id==='sizzleRice'){
      const pilaf=id==='pilaf',z=pilaf?.107:.096;
      if(pilaf)m.post('glaze:d89b48',-.015,0,.081,.091,.025,20,.103);
      rice(m,-.031,.006,z,far,pilaf);
      for(let j=0;j<(far?7:28);j++){
        const a=j*2.4,r=.082*sqrt(j/29);
        const x=-.021+r*cos(a),y=.014+r*sin(a);
        if(pilaf){
          if(j%3)m.slab('glaze:e37719',x,y,z+.023,.032,.006,.006,.002,a,0,1);
          else m.oval('glaze:664027',x,y,z+.021,.008,.006,.006,a,6,3);
        }else m.oval('glaze:ffcc36',x,y,z+.021,.006,.005,.004,a,6,3);
      }
      return;
    }
    const thin=id==='handPulled'||id==='beefBroth';
    const dark=id==='tripeRiceNoodles'||id==='beefBroth';
    const broth=dark?'glaze:ac481d':thin?'glaze:c59955':'glaze:cbb27b';
    m.post(broth,-.015,0,.098,.102,.012,far?16:44,.108);
    noodles(m,.11,far,thin);
    if(!far)for(let i=0;i<39;i++){
      const a=2.4*i,r=.106*sqrt(i/39);
      m.oval(dark?'glaze:da5c13':'glaze:f8cd76',-.015+r*cos(a),r*sin(a),.1104,
        .003+.002*sin(i),.0033,.0008,a,7,3);
    }
    if(id==='handPulled'){
      for(let i=0;i<3;i++)m.post('glaze:ecead2',-.043-.011*i,.067-.008*i,.116+.003*i,.023,.004,12);
    }else if(id!=='beefBroth'){
      for(let i=0;i<4;i++)m.slab('glaze:ec8525',.021+i*.005,.077-.008*i,.12+i*.003,.036,.008,.005,.003,-.315+i*.211,.001,1);
    }
  }
  function main(m,id,far=false){
    const hot=id==='sizzleRice',z=hot?.122:.136;
    if(id==='beefRiceNoodles'||id==='handPulled'||hot){
      for(let j=0;j<(far?4:hot?12:7);j++){
        const a=j*2.4,r=.041*sqrt(j/8);
        slice(m,.029+r*cos(a),-.024+r*sin(a),z-.006+j*.00174,a);
      }
    }else if(id==='tripeRiceNoodles'){
      for(let j=0;j<(far?3:9);j++){
        const a=j*2.4,r=.044*sqrt(j/9);
        tripe(m,.021+r*sin(a),-.029+r*cos(a),z+j*.0011,a);
      }
    }else{
      for(let j=0;j<(far?4:9);j++){
        const a=j*2.4,r=.053*sqrt(j/9);
        cube(m,.008+r*cos(a),-.016+r*sin(a),z+.006*cos(j),a,id==='pilaf');
      }
    }
    for(let i=-2;i<=2;i++)leaf(m,-.056,.011,z-.013,2.436+i*.653,.039+.009*cos(i),i%2?'leaf:38601f':'leaf:759538');
    if(id==='beefRiceNoodles')egg(m,-.064,-.054,.131,-.61);
    if(id!=='beefRiceNoodles'&&id!=='tripeRiceNoodles')chives(m,-.033,.031,z+.009,far?6:19,far);
  }
  function strand(m){
    for(let j=0;j<5;j++){
      const points=[];
      for(let i=0;i<=10;i++){
        const t=i/10;
        points.push([.003*(j-2)+.006*sin(t*7+j),.004*cos(8*t+1.44*j),-.057*t-.013*sin(j)*t]);
      }
      curl(m,points,.0023,j%2?'efe0b1':'fcf4d5');
    }
  }
  const bites={slice:m=>slice(m,0,0,0),tripe:m=>tripe(m,0,0,0,0),lamb:m=>cube(m,0,0,0,.224,true),braise:m=>cube(m,0,0,0,.227),grain,strand};
  function demo(m,id,far=false,toppings=0,held=false){
    const {tray,vessel,fruit}=D.menu[id];
    D.tray(m,tray,far);
    D.vessels[vessel](m,far);
    if(fruit){D.skewer(m,id,far);return}
    if(!held)D.sticks(m,tray);
    side(m,id,far);main(m,id,far);
    for(const k of [1,2])if(toppings&k)garnish(m,k,far);
  }
  Object.assign(D,{main,side,slice,bites,garnish,peanuts,chives,demo});
})();
