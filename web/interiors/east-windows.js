// Court-facing teaching wing, south side of the SJTU letter installation.
// Open sashes and recessed glazing follow the courtyard view in ourhome 1058.
// These are the non-playable bays beside and above the existing entrance.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,cos,sin,atan}=Math;
  const angle=-atan(.57/35.79),c=cos(angle),sn=sin(angle),rise=3.98;
  const along=x=>-4.07+(x+10.44)*sn/c;
  const pose=(x,z=0)=>[x,along(x),z,angle];
  const brick='brick:ab5246',white='stone:e9e9e3',frame='metal:dadfdc';
  const edge='metal:687273',seal='rubber:394344',sill='stone:bebfba';
  const glass='rainGlass:b5d8e7';

  // Awning section in the plane of the wall. Rotate the whole sash, not
  // just the glass. Each projecting leaf has a pair of friction stays.
  function vent(m,u,z,w,h,opening){
    const y=.014,dy=sin(opening),dz=cos(opening);
    const at=(x,d,e=0)=>[u+x,y+dy*d+e*dz,z+h-dz*d+e*dy];
    const rail=(p,q,r)=>m.rod(frame,p,q,r,6);
    for(const sign of [-1,1]){
      const x=sign*(w*.5-.018);
      rail(at(x,0),at(x,h),.028);
      if(opening){
        const mid=at(x,h*.631);
        m.rod(edge,[u+x,.005,z+.19*h],mid,.012,5);
        m.rod(frame,[u+x,.005,z+.51*h],at(x,h*.842),.009,5);
      }
    }
    for(const d of [.022,h-.022])rail(at(-w/2,d),at(w/2,d),.028);
    m.quad(glass,at(w*.5,h-.016),at(-w*.5,h-.016),at(-w*.5,.016),at(w*.5,.016));
    if(opening)m.rod(seal,at(-w*.5,h-.03,-.017),at(w*.5,h-.03,-.017),.015,5);
  }
  function surround(m,w,z,h){
    for(const d of [-1,1]){
      const x=d*(w*.5-.029);
      m.box(frame,x,-.034,z,.059,.109,h);
      m.box(seal,x-d*.038,-.038,z,.018,.056,h);
      m.box(edge,x+d*.038,.046,z,.017,.121,h);
    }
    for(const v of [z,z+h-.056])m.box(frame,0,-.028,v,w,.116,.056);
    m.box(sill,0,.017,z-.067,w+.177,.415,.085);
    m.box(frame,0,.094,z-.017,w+.129,.264,.027);
    m.box(edge,0,.211,z-.075,w+.136,.013,.017);
  }
  function narrow(m){
    const w=1.356,low=.674,h=2.776;
    surround(m,w,low,h);
    for(let i=0;i<3;i++){
      const v=low+.051+i*.891;
      if(i)m.box(frame,0,0,v-.028,w,.143,.055);
      vent(m,0,v+.024,w-.149,.84,[.312,.257,0][i]);
    }
  }
  function classroom(m,w,open){
    const low=.847,h=2.412,inner=w-.151;
    surround(m,w,low,h);
    m.face(glass,0,-.049,low+.047,inner,1.645,PI);
    m.box(frame,0,-.012,low+1.674,w,.129,.078);
    const n=w>3?4:3,k=inner/n;
    for(let j=1;j<n;j++){
      const x=k*j-inner*.5;
      m.box(seal,x,-.053,low+.057,.076,.064,h-.113);
      m.box(frame,x,-.006,low+.059,.054,.096,h-.117);
    }
    for(let j=0;j<n;j++){
      const u=k*(j+.5)-inner*.5,high=low+1.753;
      if(open&&(j===0||j===n-1))vent(m,u,high,k-.048,.603,j?.24:.37);
      else m.face(glass,u,-.051,high,k,.61,PI);
    }
  }
  // A shallow but spatially continuous corridor behind the windows. At
  // ground level break at the real playable lobby instead of sealing it.
  function recess(m,w,level){
    const h=rise-.305,depth=2.42;
    m.box('737b7e',0,-depth,.068,w,.142,h);
    m.box('stone:b9b6ad',0,-depth+.098,.121,w,.08,.157);
    m.box('cecec6',0,-depth/2-.08,h,w,depth,.18);
    m.box('stone:958f86',0,-depth/2-.072,-.068,w,depth,.158);
    for(const d of [-1,1])m.box('acada8',d*(w/2-.053),-depth/2,.028,.122,depth,h);
    const n=Math.max(1,Math.round(w/4.49));
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5);
      if((i+level)%3){
        m.box('metal:697175',x+.268,-depth+.077,.103,1.092,.079,2.581);
        m.box('455762',x+.268,-depth+.131,.183,.984,.065,2.357);
        m.box('2c3a40',x+.209,-depth+.188,1.068,.444,.058,1.207);
        m.box('metal:babcaf',x+.645,-depth+.23,1.023,.133,.037,.046);
      }else{
        m.box('oak:c69d72',x,-depth+.095,.954,1.724,.084,1.081);
        for(let j=-1;j<=1;j++)m.box('paper:d8d7ca',x+j*.439,-depth+.15,1.222,.327,.016,.53);
      }
      m.box('metal:8b9495',x,-1.09,h-.061,1.578,.293,.079);
      m.box((i+level)%4===1?'lit:fff1d2':'b3b7ae',x,-1.09,h-.072,1.49,.248,.019);
    }
  }
  const start=-7.12,finish=25.19,left=5.051,right=18.55;
  const bays=[[-5.966,1.356],[-3.646,1.356],[-1.326,1.356],[2.489,3.438],
    [7.302,3.438],[11.8,3.438],[16.298,3.438],[20.2,2.478],[23.547,2.478]];
  function wall(s,u,v,floor){
    const x=(u+v)/2,w=(v-u)/c;
    const list=bays.filter(([p])=>p>=u&&p<=v);
    s.part(s.exterior,m=>{
      let end=-w/2;
      for(const [a,width] of list){
        const center=(a-x)/c,b=center-width/2;
        const narrow=width<2,low=narrow?.674:.847,top=narrow?3.45:3.259;
        const pale=!narrow&&floor>0;
        const band=pale?white:brick;
        m.box(brick,(end+b)/2,-.054,.004,b-end,.307,rise-.001);
        m.box(band,center,-.077,.004,width,.257,low);
        m.box(band,center,-.077,top,width,.257,rise-top+.004);
        m.box('metal:515a5b',center,-.038,top-.049,width,.176,.043);
        if(pale){
          m.box('metal:b4bcbc',center,.053,.18,width,.013,.014);
          m.box('stone:d3d5d1',center,.057,rise-.127,width,.026,.029);
        }
        end=b+width;
      }
      m.box(brick,(end+w/2)/2,-.054,.004,w/2-end,.307,rise-.001);
      if(!floor){
        m.box('stone:807471',0,.105,.012,w,.111,.289);
        m.box(sill,0,.137,.291,w,.114,.04);
      }
      if(floor===3){
        m.box(brick,0,-.054,rise,w,.317,.113);
        m.box('metal:bfc6c5',0,-.054,rise+.105,w,.38,.065);
      }
      if(floor!==1)recess(m,w,floor);
    },[pose(x,floor*rise)]);
    if(!floor){
      for(let i=0;i<Math.ceil(w);i++){
        const X=u+(i+.5)*(v-u)/Math.ceil(w);
        s.solid(X,along(X),1.01,.409,.016,3.9);
      }
    }
  }
  // On 2F the visitor can touch the inside of these same exterior bays.
  // Keep the original wall's slight yaw. Inside trim never crosses the pane.
  function reveals(s,g){
    const u=start,v=25.075,x=(u+v)*.5;
    s.part(g,m=>{
      const w=(v-u)/c;
      let left=-w*.5;
      const pier=right=>{
        m.box('e6e6e2',(left+right)*.5,-.231,.108,right-left,.079,3.51);
      };
      for(const [p,b] of bays){
        if(p<u)continue;
        const t=(p-x)/c;
        pier(t-b*.5+.012);
        left=t+b*.5-.012;
        m.box('e2e1da',t,-.238,.108,b,.082,.736);
        m.box('e6e6e2',t,-.238,3.234,b,.082,.412);
        m.box('marble:edeadf',t,-.231,.819,b+.145,.398,.059);
        m.box('stone:bbb6aa',t,-.288,.781,b+.13,.145,.038);
        for(const d of [-1,1])m.box('eaeae3',t+d*(b*.5-.015),-.176,.863,.048,.208,2.393);
        m.box('metal:dbddda',t,-.172,3.213,b,.223,.047);
      }
      pier(w*.5);
      m.box('metal:747b7a',0,-.284,.117,w,.041,.139);
    },[pose(x,rise)]);
  }
  function build(s){
    api.glazing(s,[[9,along(9),-sn,c,32.38,16]]);
    // The second gallery on the east shares this actual window wall.
    wall(s,start,left,0);wall(s,right,finish,0);
    const strips=[],large=[[],[]],small=[[],[]];
    for(let k=0;k<4;k++){
      if(k)wall(s,start,finish,k);
      for(const [i,[x,width]] of bays.entries()){
        if(!k&&x>left&&x<right)continue;
        const p=pose(x,k*rise);
        if(width<2)strips.push(p);
        else (width>3?large:small)[+(k!==0&&(k*3+i)%4!==1)].push(p);
      }
    }
    s.part(s.exterior,narrow,strips);
    for(const i of [0,1]){
      s.part(s.exterior,m=>classroom(m,3.438,i),large[i]);
      s.part(s.exterior,m=>classroom(m,2.478,i),small[i]);
    }
  }
  api.southWindows={build,reveals,cut:[start,-4.987,.076,finish,-3.723,16.037]};
})();
