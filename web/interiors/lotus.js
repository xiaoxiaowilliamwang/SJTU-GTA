// The two fronts and the roof meet along the same grid as third.py.
// The upper sill is 93 cm above the street sill, on the same storey.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,hypot,ceil,min,max}=Math;
  const a=16.4,d=17.5,street=.443,lake=1.364;
  const left=5.26,right=8.326,foot=2.354,head=4.244;
  const top=x=>17.43-x*d/a,roof=(x,y)=>5.36+.271*x+.268*y;
  const graphite='metal:343635',silver='metal:c7c8c2',warm='oak:ae7247';
  // Replace the original terrace sets, the panes and the roof glass selectively.
  // Cutting the whole bounding box would amputate the neighbouring refectory.
  function replaceFace(u,v,w,tag){
    if(tag>>>24!==1)return api.lotusDeck.replace(u,v,w,tag);
    const corners=[u,v,w];
    if(!corners.every(({x,y,z})=>x>=-.002&&y>=-.002&&x/a+y/d<1.001&&z>.395))return false;
    return corners.every(p=>Math.abs(p.y)<.0012)||corners.every(p=>Math.abs(p.x)<.0012)||
      corners.every(p=>Math.abs(p.z-roof(p.x,p.y))<.0012);
  }
  function leaf(m,w){
    m.face('rainGlass:9ab4bb',w*.5,0,.076,w-.052,2.481);
    for(const x of [.024,w-.024]){
      m.box(graphite,x,0,.026,.047,.081,2.542);
      m.box('metal:575954',x,0,.065,.011,.085,2.404);
    }
    for(const z of [.024,2.477])m.box(graphite,w*.5,0,z,w,.087,.093);
    for(const z of [.14,2.315])m.post(silver,.012,0,z,.034,.123,10);
    for(const sign of [-1,1]){
      const x=w-.121,y=.144*sign;
      m.slab(warm,x,y,.77,.061,.061,1.096,.014);
      m.box(silver,x,y,1.221,.064,.064,.106);
      for(const h of [.86,1.771])m.rod(silver,[x,0,h],[x,y,h],.021,9);
      m.box('metal:777b73',.128,.052*sign,2.415,.166,.044,.067);
      m.rod(graphite,[.117,.082*sign,2.436],[.308,.09*sign,2.557],.013,8);
    }
  }
  function walls(s,z){
    const x=6.746,w=1.17,y=7.173,v=1.24,t=.132,H=PI/2;
    s.lotus.front=s.door(z,'文俊路',[[x-w,t,w-.006,0,H],[x+w,t,w-.006,PI,-H]],street,leaf);
    s.lotus.side=s.door(z,'临水门',[[t,y-v,v-.006,H,-H],[t,y+v,v-.006,-H,H]],lake,leaf);
    for(const [u,U] of [[0,x-w],[x+w,a]])s.block(u,-.152,U,.179,.299,9.75);
    for(const [u,U] of [[0,y-v],[y+v,d]])s.block(-.152,u,.179,U,.299,9.75);
    for(const [u,b] of [[0,0],[8.2,0],[0,8.75],[a,0],[0,d]])s.solid(u,b,.5,.471,.31,9.79);
    const glass='rainGlass:a2b9bb';
    s.part(z,m=>{
      // The four unbroken lines of vertical mullions and every roof brace
      // stay in the original mesh. Expose the interior face of their gaskets.
      m.tri('glass:b4ccd1',[0,0,roof(0,0)],[a,0,roof(a,0)],[0,d,roof(0,d)]);
      const panes=(side,L,b,c,r,h)=>{
        const p=(u,k,o=.013)=>side?[o,u,k]:[u,o,k];
        const z=u=>side?roof(0,u):roof(u,0);
        const box=(mat,u,o,k,W,D,H)=>m.box(mat,...p(u,k,o),W,D,H,side?PI/2:0);
        m.quad(glass,p(0,h),p(L,h),p(L,z(L)),p(0,z(0)));
        for(const [l,e] of [[0,c-r],[c+r,L]])m.quad(glass,p(l,b),p(e,b),p(e,h),p(l,h));
        for(let j=1;j<12;j++){
          const u=j*L/12,k=u>c-r&&u<c+r?h:b;
          box('metal:d8d8cf',u,.041,k,.062,.078,z(u)-k);
          box('metal:757b74',u,.089,k,.016,.018,z(u)-k);
        }
        for(const sign of [-1,1]){
          box(graphite,c+sign*(r+.037),.047,b,.083,.284,2.594);
          box(silver,c+sign*(r+.063),.191,b,.047,.029,2.579);
        }
        box(silver,c,.059,b-.009,2*r+.013,.273,.02);
        box(graphite,c,.052,b+2.573,r*2+.17,.274,.092);
        box('metal:d2d2cc',c,.218,b+2.53,r*2+.285,.126,.161);
        box('metal:21392f',c,.287,b+2.557,.468,.045,.14);
        if(side)m.sign('lotusExit',.313,c,b+2.566,.442,.116,H,true);
        else m.sign('lotusExit',c,.313,b+2.566,.442,.116,PI,true);
      };
      panes(false,a,street,x,w,3.08);panes(true,d,lake,y,v,3.97);
    });
    api.glazing(s,[[8.2,0,0,-1,a,9.804,26],[0,8.75,-1,0,d,10.05,25]]);
  }
  function base(s,z){
    const tiles=[];
    // Both the map and the visible floor use the same clipped polygon.
    function slab(x,y,X,Y,h){
      X=min(X,(17.43-y)*a/d);
      const t=s.platform(x,y,X,Y,h);
      const e=min(X,(17.43-Y)*a/d);
      t.contains=(u,v)=>v<=top(u);
      const outline=t.outline=[[x,y],[X,y]];
      if(top(X)>y+.0001)outline.push([X,min(Y,top(X))]);
      if(e>x&&e<X-.0001)outline.push([e,Y]);
      outline.push([x,min(Y,top(x))]);
      tiles.push([outline,h]);
    }
    slab(0,0,left,head,lake);
    slab(left,0,right,foot,street);
    slab(right,0,a,head,street);
    slab(0,head,a,d,lake);
    // Seven stone steps under a continuous oak cap rail.
    const n=7,step=(head-foot)/n,rise=(lake-street)/n;
    s.platform(left,foot,right,head,(x,y)=>street+min(n,1+Math.floor((y-foot)/step))*rise);
    s.platform(.284,-1.671,16.156,-.643,(x,y)=>.044+.128*min(3,max(1,ceil((y+1.665)/.34))),false,true);
    s.platform(.284,-.645,16.156,0,street,false,true);
    s.platform(-2,4,.001,16,lake,false,true);
    s.platform(-5,5.3,-2,9,(x,y)=>.41+.95/7*min(7,max(1,ceil((x+5)*7/3))),false,true);
    s.platform(-2,1,0,4,(x,y)=>1.36-.93/7*min(7,max(1,ceil((4-y)*7/3))),false,true);
    s.part(z,m=>{
      for(const [pts,h] of tiles){
        const p=pts.map(([x,y])=>[x,y,h]);
        for(let i=2;i<p.length;i++)m.tri('terrazzo:d7cfc2',p[0],p[i-1],p[i],[0,0,1]);
      }
      m.box('stone:69695e',left*.5,.054,.405,left,.119,lake-.405);
      m.box('panel:9a8368',left*.5,.122,.521,left,.039,lake-.567);
      m.box(silver,left*.5,.144,lake-.077,left,.037,.068);
      for(let j=0;j<n;j++){
        const y=foot+j*step,h=street+rise*(j+1),x=(left+right)*.5,W=right-left;
        m.box('stone:beafa2',x,y+step*.5,h-rise-.002,W,step,rise+.001);
        m.box('stone:d6c9ba',x,y+step*.48,h-.024,W,step*1.04,.024);
        m.box('metal:64594b',x,y-.013,h-.022,W,.012,.02);
        for(const t of [.032,.053,.074])m.box('rubber:706b5f',x,y+t,h,W-.058,.008,.002);
        m.box('light:ffda93',x,y-.006,h-.08,W-.081,.007,.018);
      }
      m.box('fabric:4f4a44',6.746,.925,street,2.371,1.227,.009);
      for(let j=0;j<15;j++)m.box('fabric:68605a',6.746,.371+.079*j,street+.009,2.307,.022,.001);
    });
    const rail=(x,y,X,Y)=>{
      const l=hypot(X-x,Y-y),angle=Math.atan2(Y-y,X-x);
      s.partition(x,y,X,Y,street-.012,lake-street+1.027,.049);
      s.part(z,m=>{
        const box=(mat,b,D,h)=>m.box(mat,(x+X)/2,(y+Y)/2,b,l,D,h,angle);
        box('panel:93836c',street-.026,.081,lake-street+.026);
        box('metal:56564d',lake-.037,.101,.126);
        box('metal:8e8a80',street+.036,.098,.043);
        m.quad('glass:9cb5b6',[x,y,lake],[X,Y,lake],[X,Y,lake+.96],[x,y,lake+.96]);
        box(graphite,lake+.954,.065,.023);
        box(warm,lake+.966,.097,.052);
        for(let j=0;j<=4;j++)m.post('metal:646663',x+(X-x)*j/4,y+(Y-y)*j/4,lake,.016,.96,8);
        if(x===X){
          const U=x+(x===left?.138:-.138);
          for(const t of [0,.5,1]){
            const v=foot+t*(head-foot),h=street+.892+t*(lake-street);
            m.rod(silver,[x,v,h-.038],[U,v,h-.038],.017,9);
            m.post(silver,U,v,h-.038,.018,.062,9);
          }
          m.rod(warm,[U,foot,street+.906],[U,head,lake+.906],.038,12);
        }
      });
    };
    rail(left,.157,left,head);rail(right,foot,right,head);rail(right,head,(17.43-head)*a/d,head);
  }
  function build(s){
    const z=s.zone([0,0,a,d],street,{height:8.27,opening:[0,-1,0,.824],span:[0,a,.44,9.8]});
    s.rooms={lotus:z};s.lotus={street,lake,roof,top};
    walls(s,z);base(s,z);
    s.partition(.028,top(.028),16.33,top(16.33),.391,9.67,.083);
    api.lotusCanopy(s,z);
    api.lotusTables(s,z);
    api.lotusArt(s);
    api.lotusBar(s,z);
    api.lotusDeck.deck(s);
    api.lotusPond(s);
    api.lotusOrder(s,z);
    api.lotusGuests(s,z);
    // The campus paths join Wenjun Road. Keep the interior route on
    // this side of the entrance until the door can be operated.
    const name='文俊路入口',point=(x,y,h)=>({...s.site.world(x,y,h),name,site:s.site.id});
    const inside=api.floorTarget(s,{f:1,i:0});
    const streetWay=[point(6.746,.132,street),point(6.746,-1.894,.045)];
    s.outbound=p=>{
      const near=p.y<1.941&&Math.abs(p.x-6.746)<.637&&p.z<.532;
      const tail=near?streetWay.slice(1):streetWay;
      return {target:tail[0],tail,exitStop:inside,action:'从文俊路门出去',leaving:s.site.id,aisle:near};
    };
    api.people.simulation(s);
  }
  api.register({id:'lotus',title:'捭阖塘咖啡店',
    origin:[-110.989,377.131,1.9390470501386772],
    entry:['w539852457',6.746,-9.88,0,.074],focus:[5.21,6.12],radius:19.227,drawMargin:73,height:10.55,
    cover:[[0,0,a,d,10.1,d/a,-1],...api.lotusDeck.cover],
    cuts:[[5.503,-.163,.455,7.943,.19,3.012],[-.158,5.875,1.389,.185,8.499,3.942]],
    replaceFace,build});
})();
