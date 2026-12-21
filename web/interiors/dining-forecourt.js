// Public forecourt of 第一餐饮大楼. The inner two outlines are already
// part of food8.first. Leave the front doors and quest paths open.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,sin,cos,hypot}=Math;
  const paint='marking:e7e7df';
  function line(m,x,y,X,Y,w=.043){
    const dx=X-x,dy=Y-y,d=.5*w/hypot(dx,dy),u=-dy*d,v=dx*d;
    const p=(x,y,k)=>[x+k*u,y+k*v,.021];
    m.quad(paint,p(x,y,-1),p(X,Y,-1),p(X,Y,1),p(x,y,1));
  }
  // A two-wheel stencil, in the empty part of each bay near the road.
  // Build it on the asphalt so the same sunlight and tyre wear reach it.
  function badge(m){
    for(const x of [-.395,.395]){
      const point=(j,r)=>[x+r*cos(PI*j/15),-.091+r*sin(PI*j/15),.021];
      for(let i=0;i<30;i++)
        m.quad(paint,point(i,.196),point(i,.241),point(i+1,.241),point(i+1,.196));
    }
    for(const [x,y,X,Y]of [
      [-.407,-.091,-.04,-.091],[-.395,-.091,-.156,.164],[-.155,.164,.281,.164],
      [-.205,.273,-.044,-.103],[-.043,-.09,.271,.164],[.222,.308,.401,-.101],
      [.209,.308,.338,.308],[-.306,.275,-.094,.275]
    ])line(m,x,y,X,Y);
    line(m,-.087,-.091,-.013,-.091,.082);
  }
  function outline(m){
    for(const i of [-1,1]){
      line(m,i*1.04,-15.747,i*1.04,-4.862,.076);
      line(m,-1.002,-10.305+i*5.405,1.002,-10.305+i*5.405,.074);
    }
  }
  // Folding pavilions, paired on each side of the projecting sign.
  // Shared coordinates for rain protection, contact and all four footings.
  const roofCentres=[-11.819,-8.731,8.731,11.819],Y=-2.863;
  const half=1.521,leg=1.443,peak=3.412;
  const cap='rubber:33394a',pole='metal:d5d9d6',silver='metal:959fa6';
  api.diningRain=roofCentres.map(x=>[x-half,Y-half,x+half,Y+half,peak]);
  function corner(j,u,v,z){
    if(j===0)return [u,-v,z];
    if(j===1)return [v,u,z];
    if(j===2)return [-u,v,z];
    return [-v,-u,z];
  }
  // Pull the fabric from a reinforced ridge to the corners. A slight
  // belly between the ribs and loose folded hems show on both sides.
  function pavilion(m){
    const upper=.371,cols=22,rows=10;
    for(let j=0;j<4;j++){
      const tone=j%2?'canopy:2c53a6':'canopy:3058b4';
      function tent(i,k){
        const t=k/rows,u=i*2/cols-1,v=upper+(half-upper)*t;
        const mid=1-u*u,sag=t*(1-t)*(.17+mid*.162);
        const crease=.014*sin(PI*t)*sin(17*u+3*t)*mid;
        const z=peak-.94*t-sag+crease-.057*mid*t;
        return corner(j,u*v,v,z);
      }
      function edge(i,t){
        const [x,y,z]=tent(i,rows),a=i/cols;
        const flutter=sin(PI*a)*(.008*cos(PI*22*a)+.011*sin(17*a))*t;
        return [x+x*flutter,y+y*flutter,z-t*(.194+.006*sin(17*a))];
      }
      for(let i=0;i<cols;i++){
        for(let k=0;k<rows;k++){
          m.quad(tone,tent(i,k+1),tent(i+1,k+1),tent(i+1,k),tent(i,k));
        }
        for(const [u,v,color] of [[0,.893,tone],[.893,1,'canopy:1e4186']]){
          m.quad(color,edge(i,v),edge(i+1,v),edge(i+1,u),edge(i,u));
        }
      }
      for(let i=0;i<rows;i++)m.rod('fabric:254992',tent(0,i),tent(0,i+1),.008,5);
    }
    m.box('canopy:355fb6',0,0,peak-.025,upper*2,upper*2,.031);
    m.contact(0,0,.017,4.411,4.352,.216);
  }
  function truss(m){
    for(let j=0;j<4;j++){
      const at=(x,r,z)=>corner(j,x,r,z);
      const lower=2.078,top=2.382;
      for(let i=0;i<4;i++){
        const a=leg*(i/2-1),b=leg*(i/2-.5);
        for(const k of [-1,1]){
          const r=leg+.01*k;
          m.rod(pole,at(a,r,k>0?lower:top),at(b,r,k>0?top:lower),.012,6);
        }
        m.rod(cap,at((a+b)/2,leg-.031,2.23),at((a+b)/2,leg+.034,2.23),.017,7);
        if(i>0)for(const z of [lower,top]){
          m.rod(silver,at(a,leg-.032,z),at(a,leg+.028,z),.025,8);
        }
      }
      const [x,y]=at(-leg,leg,0);
      m.box(pole,x,y,1.117,.048,.048,1.298);
      for(const z of [1.102,2.027,2.343])m.box(cap,x,y,z,.073,.073,.079);
      m.rod(pole,[x,y,2.383],[0,0,2.935],.019,7);
      m.rod(silver,[x,y,2.093],[x*.36,y*.36,2.729],.013,7);
      const X=x*.236,V=y*.236;
      m.rod(pole,[x*.27,y*.27,2.777],[X,V,3.379],.014,7);
      m.post(cap,X,V,3.336,.026,.059,9);
      m.post(silver,X,V,3.376,.03,.012,9);
      m.rod(cap,[x*.271-.024,y*.271,2.786],[x*.271+.024,y*.271,2.786],.024,7);
    }
    m.post(silver,0,0,3.322,.06,.072,12,.088);
    m.post(cap,0,0,2.851,.079,.131,9);
    m.post(silver,0,0,2.968,.028,.432,10);
    // A small down-facing rechargeable lantern hung from the centre.
    m.post(cap,0,0,2.704,.013,.164,7);
    m.post(silver,0,0,2.624,.123,.081,12,.039);
    m.post('lit:fff3d1',0,0,2.588,.104,.037,12);
    m.post(cap,0,0,2.581,.112,.013,12);
    m.post('lit:fff6dc',0,0,2.576,.093,.007,12);
  }
  function footing(m){
    m.contact(0,0,0,.426,.358,.646);
    m.slab(cap,0,0,.001,.144,.123,.023,.022);
    // Split ballast straddles each foot. It fits between the two
    // neighbouring posts at the join without touching the other weight.
    for(const side of [-1,1]){
      const v=side*.078;
      m.slab('rubber:44484a',0,v,.003,.166,.083,.084,.016);
      m.slab('rubber:55585a',0,v,.086,.164,.081,.046,.014);
      m.slab(cap,0,v,.13,.084,.024,.004,.008);
      for(const x of [-.041,.041])m.post(silver,x,v,.128,.005,.031,7);
      m.rod(silver,[-.043,v,.159],[.043,v,.159],.005,7);
    }
    m.box(silver,0,0,.022,.052,.052,.058);
    m.box(pole,0,0,.077,.039,.039,1.049);
    m.post(cap,0,0,.071,.041,.022,9);
    for(const x of [-.049,.049])m.post(silver,x,0,.023,.011,.004,8);
    for(const y of [-1,1])m.rod(silver,[0,.019*y,.994],[0,.023*y,.994],.007,7);
  }
  function shelters(s){
    const feet=[],poses=roofCentres.map(x=>[x,Y,0]);
    for(const x of roofCentres){
      s.illuminate(x,Y,2.48,2.931);
      for(const side of [1,-1])for(const front of [1,-1]){
        const u=x+leg*side,v=Y+leg*front,z=Math.abs(u)>11.23?0:.016;
        feet.push([u,v,z]);
        s.solid(u,v,.169,.241,z,.165);
        s.solid(u,v,.065,.065,z+.164,2.27);
      }
    }
    s.canopies=api.diningRain;
    s.awningLights=new Float32Array(roofCentres.flatMap(x=>[x,Y,half,half]));
    s.part(s.exterior,pavilion,poses,56);
    s.part(s.exterior,truss,poses,39);
    s.part(s.exterior,footing,feet,39);
  }
  api.diningForecourt=function(s){
    shelters(s);
    const {cycles}=api.forecourt(s.site,-4.09,-15.76,4.09,-4.86);
    api.parkedCycles(s,cycles,.017);
    const xs=[-8.364,-2.94,2.94,8.364];
    s.part(s.exterior,badge,xs.map(x=>[x,-15.157,0]),42);
    s.part(s.exterior,outline,[[-8.364,0,0],[8.364,0,0]],48);
  };
})();
