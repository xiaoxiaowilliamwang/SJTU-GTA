// Four pieces, threaded along the same skewer in the refrigerated
// display, on the paper liner and in the player's hand.
'use strict';
(() => {
  const D=window.SJTUInteriors.thirdFood;
  const {cos,sin,PI}=Math;
  function berry(m,id,i,far=false){
    const n=far?7:16,v=far?4:9;
    if(id==='hawthorn'||i===2&&id==='orchard'){
      const a=i*1.61;
      m.oval(i%3?'glaze:b42212':'glaze:a71413',0,0,0,.019,.021,.021,a,n,v);
      if(!far){
        m.oval('glaze:691d13',0,-.008,.0188,.0052,.0044,.0013,a,11,4);
        for(let j=0;j<5;j++){
          const b=j*2*PI/5;
          m.rod('4b2821',[0,-.008,.02],[.004*cos(b),-.008+.004*sin(b),.0207],.00089,5,.00025);
        }
        for(let j=0;j<9;j++){
          const b=j*2.39,r=.006+j*.001;
          m.oval('ee803a',r*cos(b),r*sin(b),.0211*Math.sqrt(1-r*r/.0004),.00089,.00074,.00077,b,5,3);
        }
      }
    }else if(i===1){
      // Sections of a mandarin with a shiny syrup coating.
      m.oval('glaze:e67618',0,0,0,.018,.021,.019,0,n,v);
      for(let j=-2;j<=2;j++){
        const z=.016-.0019*j*j;
        m.oval(j%2?'glaze:f3a01b':'glaze:e9901d',j*.006,0,z-.004,.005,.016,.008,0,7,4);
      }
    }else if(i===0){
      m.oval('glaze:c8221c',-.004,0,0,.019,.018,.018,.21,n,v);
      m.oval('glaze:e03925',.005,0,0,.015,.021,.021,-.04,n,v);
      if(!far){
        for(let k=0;k<24;k++){
          const b=k*2.401,x=.004+.011*sin(k*6.21);
          const r=.0214*Math.sqrt(1-(x-.005)**2/.00029);
          m.oval('ffca63',x,r*cos(b),r*sin(b),.0015,.00079,.0008,.21,5,3);
        }
      }
    }else{
      m.oval('glaze:9abd39',0,0,0,.018,.017,.018,.28,n,v);
      m.oval('glaze:bed944',-.002,-.002,.002,.017,.016,.018,-.13,n,v);
    }
    if(far)return;
    m.oval('glaze:fcce99',.004,-.011,.017,.0061,.002,.001,-.231,10,4);
    m.oval('glaze:fff6ce',.009,-.01,.016,.0015,.0011,.001,0,8,3);
    // A bead of hardened sugar bridges the gap to the next fruit.
    if(i<3)m.oval('glaze:c9892d',.02,.002,.005,.01,.006,.004,0,9,4);
  }
  // In the rear bins each component is dressed separately. The middle
  // three trays on the customer side are the two complete menu items.
  function glazed(m,crop){
    stick(m,true);
    const shades={
      citrus:['ec8d1d','fbb535'],grape:['96b929','bbd342'],
      sesame:['ac5122','943614'],berry:['c83023','ed4b30']
    }[crop];
    for(let j=0;j<4;j++){
      const u=j*.041;
      m.oval('glaze:'+shades[j%2],u,0,0,.0198,.021,.022,.3*j,8,4);
      if(crop==='sesame'){
        for(let k=0;k<12;k++){
          const a=k*2.396,r=.002+.00139*k,x=r*cos(a),y=r*sin(a);
          m.box(k%2?'e7bb67':'f6db9a',u+x,y,.0212-.00074*k,.0039,.0021,.0017,a);
        }
      }
      m.oval('glaze:ffe2b3',u+.004,-.008,.019,.006,.0029,.0018,-.45,5,3);
      if(j<3)m.rod('glaze:db802a',[u+.014,0,.002],[u+.027,0,.004],.009,5);
    }
  }
  function stick(m,far=false){
    m.rod('oak:e0b279',[-.022,0,0],[.291,0,0],.0028,far?5:11,.0038);
    m.rod('paper:f3e1bc',[.151,0,0],[.271,0,0],.006,8);
    for(const x of [.154,.163,.258])m.rod('paper:b53d2d',[x,0,0],[x+.005,0,0],.0063,8);
    if(!far)m.rod('oak:c79254',[.281,0,0],[.296,0,0],.004,7,.0034);
  }
  // Build one skewer at its local rest pose without another vertex layout.
  function thread(m,id,far=false,empty=false,loose=false){
    const data=m.faces[0],base=loose?0:-.133;
    let start=data.length;
    function put(x){
      for(let i=start;i<data.length;i+=12){
        data[i]+=x;data[i+2]+=loose?0:empty?.035:.052;
      }
      start=data.length;
    }
    stick(m,far);put(base);
    if(!empty)for(let i=0;i<4;i++){
      berry(m,id,i,far);put(base+.041*i);
    }
    if(!loose){
      m.contact(.002,0,.028,.419,.034,.357);
      if(!empty)m.contact(-.071,0,.028,.239,.082,.459);
    }
  }
  Object.assign(D,{berry,stick,skewer:thread,glazed});
})();
