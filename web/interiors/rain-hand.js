// The local +Z axis is the shaft, with a 42 mm diameter grip at the origin.
// Centrelines in millimetres. Keep the glove, handle and ferrules in one
// frame throughout deployment, including the last part of the wrist turn.
'use strict';
(() => {
  const {cos,sin,PI,hypot}=Math;
  const minus=(a,b)=>a.map((v,j)=>v-b[j]);
  const unit=a=>a.map(x=>x/hypot(...a));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const mul=(a,s)=>a.map(v=>Math.round(v*s));
  const fabric=[51,63,77],pad=[46,51,55],rubber=[31,36,41],welt=[85,91,95],trim=[177,171,143];
  const rest=[-.204,-.124,-.191],upper=.317,fore=.281;
  const api=window.SJTUInteriors;
  // A two-link chain keeps the shoulder in the jacket and the wrist on
  // the handle for the entire swing. Elbow pole aims outward and down.
  api.rainArm=function(g,axes){
    const wrist=[g.right,g.ahead,g.height].map((v,i)=>v-.047*axes[i]-.094*axes[i+3]-.052*axes[i+6]);
    // Pull the near shoulder away from the pane. Against the wall behind
    // the player the shoulder and the grip both move forward.
    const x=g.wall?.x||0,y=g.wall?.y||0,distance=g.wall?.distance??Infinity;
    const move=Math.max(0,x*rest[0]+y*rest[1]+.133-distance);
    const shoulder=[rest[0]-move*x,rest[1]-move*y+(g.wall?.lean||0),rest[2]];
    const bend=1.28*Math.max(0,Math.min(1,(.68-distance)/.41));
    const ray=minus(wrist,shoulder),d=hypot(...ray),along=unit(ray);
    // Bias the elbow into the available space. Keep the pole behind the
    // wrist so rotating past a pier cannot flip it around the arm.
    const target=[Math.min(.28,-.42-bend*x),Math.min(-.095,-.47-bend*y),-1];
    // Follow the heel of the palm as the shaft rotates. Near the wall
    // the clearance constraint has priority over wrist alignment.
    const flex=(.945-.774*Math.min(1,bend)*Math.min(1,1-y))*(g.fold||0);
    for(let k=0;k<3;k++)target[k]-=flex*(.15*axes[k]+.85*axes[k+3]+.49*axes[k+6]);
    const pole=unit(cross(cross(along,target),along));
    const u=(upper*upper-fore*fore+d*d)/(2*d),h=Math.sqrt(Math.max(0,upper*upper-u*u));
    const elbow=shoulder.map((x,i)=>x+along[i]*u+pole[i]*h);
    const matrix=(a,b)=>{
      const w=unit(minus(b,a)),x=unit(cross([0,1,0],w)),y=cross(w,x);
      return [...x,...y,...w];
    };
    return {wrist,elbow,shoulder,up:matrix(shoulder,elbow),low:matrix(elbow,wrist)};
  };
  // The hems overlap by 3 cm so neither extreme of the elbow bend shows
  // the background. All rings are built once, only joint matrices change.
  api.rainSleeve=function(Mesh,top){
    const m=new Mesh(),n=24;
    const cloth=top?[[8,-91],[51,-69],[73,-49],[84,-12],[85,12],[82,42],[79,84],[72,153],
      [73,178],[70,191],[72,224],[69,239],[70,253],[67,288],[67,314],[59,338],[36,366],[5,371]]:
      [[8,-56],[40,-50],[56,-33],[66,1],[68,25],[68,62],[65,109],[59,144],[61,155],[57,164],
       [59,181],[56,203],[55,218],[56,224],[49,231],[46,237],[46,246],[46,249],
       [45,252],[45,255],[44,257],[43,266],[42,273],[39,285],[34,293],[17,301],[4,305]];
    let a;
    for(const [i,[r,z]] of cloth.entries()){
      const b=Array.from({length:n},(_,j)=>{
        const th=j*2*PI/n;
        const h=r*(1+.024*sin(3*th+.64*i)+.015*cos(5*th-i*.41));
        return [.001*cos(th)*h,.00094*sin(th)*h,(z+Math.min(4,r*.07)*sin(th+.473*i))*.001];
      });
      if(a)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        const cuff=!top&&i>=15;
        let dye;
        if(cuff)dye=i===19?trim:i===18||i===20||i===24?rubber:mul(pad,.85+.087*(j%2));
        else dye=j===7?mul(fabric,.843):mul(fabric,(!top&&(i===9||i===13)?.81:1)+.032*sin(j*1.5+i*.82));
        m.quad(a[j],a[k],b[k],b[j],dye,34);
      }
      if(i===0||i===cloth.length-1)for(let j=1;j<n-1;j++)m.face(b[0],b[j],b[j+1],rubber,34);
      a=b;
    }
    return m.bytes();
  };
  api.rainHand=function(Mesh){
    const m=new Mesh();
    function sections(line,reference,n,paint,material=34){
      const rings=line.map((p,i)=>{
        const t=unit(minus(line[Math.min(i+1,line.length-1)].slice(0,3),line[Math.max(i-1,0)]));
        const u=unit(cross(reference,t)),v=cross(t,u);
        return Array.from({length:n},(_,j)=>{
          const a=j*2*PI/n;
          return u.map((x,k)=>(p[k]+x*p[3]*cos(a)+v[k]*(p[4]||p[3])*sin(a))*.001);
        });
      });
      for(let i=0;i<rings.length-1;i++){
        const a=rings[i],b=rings[i+1];
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          const tint=typeof paint==='function'?paint(i,j):paint;
          m.quad(a[j],a[k],b[k],b[j],tint,material);
        }
      }
      for(let j=1;j<n-1;j++){
        const a=rings[0],b=rings.at(-1);
        m.face(a[0],a[j+1],a[j],rubber,material);
        m.face(b[0],b[j],b[j+1],rubber,material);
      }
      return rings;
    }
    // Cuff follows the forearm. The knuckles stay on the handle.
    const X=[1,0,0],Z=[0,0,1];
    // Heel and palm are compressed against the left of the cylindrical grip.
    sections([[-47,-111,-63,14,17],[-47,-102,-56,34,33],[-44,-89,-51,33,34],[-40,-69,-36,35,31],
      [-38,-52,-26,39,27],[-37,-34,-16,45,22],[-36,-21,-9,48,18],
      [-36,-4,-3,47,16],[-35,11,0,46,13],[-31,22,0,40,10],[-26,27,0,29,6]],X,18,
      (i,j)=>i<2?rubber:j>10?pad:mul(fabric,.95));
    // Each finger follows the grip at its own height and ends in a separate
    // rounded tip. Darker recesses between the rubber grip pads catch light.
    for(let i=0;i<4;i++){
      const z=34.5-i*23.2,r=[12.4,13.,12.1,10.7][i],k=i===3?5:0;
      const line=[[-36,3,z-3,r],[-33,17,z,r+.5],[-25,27,z+1,r+.7],
        [-17,32,z,r],[-3,34,z-1,r-.6],[7,32,z-1,r-.8],[14,29,z-1,r-.9],
        [24,23,z-2,r-.4],[28,16,z-4,r-1],[31,7+k,z-4,r-1.1],
        [32,-3+k,z-4,r-1.4],[30,-9+k,z-4,r-2],[28,-14+k,z-4,r-5],[26,-16+k,z-4,3]];
      sections(line,Z,12,(l,j)=>l===2||l===6?rubber:l===8&&j<7?welt:j<6?pad:mul(rubber,.86),32);
    }
    // Thumb crosses in front of the other fingers, on the camera side.
    const thumb=sections([[-43,-71,-25,25,24],[-34,-54,-10,26,24],[-30,-43,3,26,21],
      [-22,-38,16,23,19],[-14,-37,26,19,16],[-5,-36,31,16,15],
      [4,-35,32,15,14],[12,-34,32,15,14],[19,-31,31,14,13],[25,-26,30,13,13],
      [28,-21,30,10],[30,-19,30,6],[31,-18,30,2]],Z,16,
      (i,j)=>i===5?rubber:i>=7&&j>1&&j<8?mul(pad,1.21):pad);
    function stitch(rings,from,to,j,c){
      for(let i=from;i<to;i++)m.tube(rings[i][j],rings[i+1][j],.00078,c,5);
    }
    stitch(thumb,1,9,6,welt);
    stitch(thumb,3,9,7,rubber);
    // Ribbed grip, push button and metal retaining pins.
    for(let j=0;j<5;j++)m.tube([0,0,.054+.008*j],[0,0,.057+.008*j],.0225,rubber,18);
    m.tube([0,-.018,.074],[0,-.023,.074],.009,welt,14);
    m.tube([0,-.023,.074],[0,-.024,.074],.0069,[167,46,52],14);
    const ctr=[0,-.024,.074];
    for(let j=0;j<14;j++){
      const point=k=>[.0069*cos(k*PI/7),-.024,.074+.0069*sin(k*PI/7)];
      m.face(ctr,point(j),point(j+1),[168,48,56],32);
    }
    return m.bytes();
  };
})();
