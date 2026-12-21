// Looking past the backs of the SJTU letters towards the east path.
// The photo from the 2020 reopening shows an open central bay, two brick
// piers, a short flight and paired projecting vents. Keep the old shell in
// multiplayer and release only the space between teaching blocks here.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2;
  const base=.061,deck=.313,west=25.054,east=30.849,mid=(west+east)/2;
  const y=8.08,half=2.754,depth=east-west,span=9.67,storey=3.98;
  const trim='metal:414b4f',edge='metal:849195',brick='brick:b3523e';
  const pier='stone:c7bfb3',floor='stone:c9c2b7',seal='rubber:252d31';
  const glass='solarGlass:9abfcd',green='metal:739495';
  const run=3.12;
  const normal=side=>H*side;
  const front=side=>side===1?east:west;

  // Pitch each top-hung sash out from the head. The frame, seal and
  // pane share the same coordinates so the real opening is visible.
  function awning(m,side,x,u,z,w,angle){
    const h=1.365,c=cos(angle),a=sin(angle);
    const p=(d,b,t=0)=>[x+side*(.048+b*a+t*c),u+d,z+h-b*c+t*a];
    const line=(j,k,r=.023,mat=trim)=>m.rod(mat,j,k,r,5);
    const d=(w-.064)/2;
    for(const k of [-d,d]){
      line(p(k,0),p(k,h));
      if(angle>0){
        const mount=[x,u+k,z+.225];
        line(mount,p(k,h*.692),.012,edge);
        line(mount,p(k,h*.916),.008,trim);
      }
    }
    for(const b of [.027,h-.027])line(p(-d,b),p(d,b),.032);
    line(p(-d,h,.008),p(d,h,.008),.018,seal);
    const q=side*d;
    m.quad(glass,p(-q,h),p(q,h),p(q,.006),p(-q,.006));
  }
  function facade(m,side,center,width,upper,recess){
    const x=front(side)-side*recess,angle=normal(side);
    const first=upper?1:0;
    const pitch=width/6;
    for(let k=first;k<3;k++){
      const z=k*storey,top=z+3.537;
      const foot=k?z+.338:deck;
      // Zinc-clad slab edge and the inner, frosted guard below the sightline.
      m.box('metal:666e70',x-side*.036,center,top,.17,width,.779);
      for(const h of [top,top+.734])m.box(trim,x+side*.065,center,h,.046,width,.04);
      if(k){
        m.box(green,x-side*.402,center,foot,.043,width,.799);
        m.box(edge,x-side*.402,center,foot+.774,.073,width,.066);
      }
      for(let j=0;j<=6;j++){
        const v=center+(j-3)*pitch;
        m.box(trim,x,v,foot-.016,.143,.054,storey+.018);
        m.box(edge,x+side*.072,v,foot,.014,.016,storey);
        if(j===6)continue;
        const u=v+pitch*.5,w=pitch-.043;
        if(k&&(j===1||j===4)){
          const t=foot+.851;
          m.face(glass,x,u,foot,w,.874,angle);
          m.face(glass,x,u,t+1.342,w,top-t-1.34,angle);
          for(const h of [t,t+1.341])m.box(trim,x,u,h,.103,w,.04);
          awning(m,side,x,u,t,w,(j===4||k===2&&!upper)?.181:.042);
        }else m.face(glass,x,u,foot,w,top-foot,angle);
      }
      if(!k)m.box(trim,x,center,deck-.035,.142,width,.152);
    }
  }

  function arcade(s){
    // Building faces are slightly skew in the GIS. Return the brickwork
    // past each cut so there are no slits looking obliquely down the court.
    s.part(s.exterior,m=>{
      for(const d of [-1,1]){
        const v=y+d*span;
        m.box(brick,mid,v,.015,depth+1.26,.623,11.91);
        m.box(pier,mid,v,.011,depth+1.315,.679,.433);
        for(const side of [-1,1]){
          const x=front(side);
          const j=y+d*(half+.292);
          m.box(brick,x-side*.14,j,.019,.941,.628,11.932);
          m.box(pier,x-side*.126,j,.013,1.02,.693,.733);
          m.box('stone:aeaa9e',x-side*.117,j,.721,1.04,.717,.078);
          m.box(trim,x+side*.345,j,.799,.038,.629,.037);
          m.contact(x,j,base,1.86,1.73,.648);
        }
      }
      m.box('stone:dad9d1',mid,y,11.767,depth+.267,2*span,.215);
      m.box(floor,mid,y,base,depth+.393,2*span-.061,deck-base);
      for(const k of [1,2]){
        m.box('stone:d3d4cf',mid,y,k*storey-.329,depth-.133,2*span-.27,.64);
      }
      for(const side of [-1,1]){
        for(const k of [1,2]){
          m.box('metal:a4a69f',front(side),y,k*storey-.426,.264,2*half,.128);
        }
        m.box('metal:868a86',front(side),y,11.802,.367,2*span,.278);
        m.box('stone:ccc9c2',front(side),y,12.052,.406,2*span,.063);
        m.box('metal:bcb8ad',front(side),y,3.384,.541,2*half,.226);
      }
      const gy=(span+half+.301)/2;
      for(const d of [-1,1]){
        m.box('metal:555f60',mid,y+d*half,deck,.959+depth,.119,.149);
        F.glazing(m,mid,y+d*half,deck+.074,depth-.478,3.16,5,d===1?0:PI,.631);
        m.box(trim,mid,y+d*half,3.429,depth,.119,.211);
        for(const x of [mid-1.96,mid+1.96]){
          m.box('stone:d6d4c9',x,y+d*gy,deck,.386,.328,11.452);
          m.box(edge,x,y+d*gy,deck,.435,.368,.171);
        }
      }
    });
    // Put each side in its own part. The reverse facade can be seen
    // through the upper galleries and the side panes of the arcade.
    for(const side of [-1,1]){
      s.part(s.exterior,m=>{
        facade(m,side,y,2*half,true,.144);
        for(const d of [-1,1])facade(m,side,y+d*(span+half+.328)/2,span-half-.922,false,0);
      });
    }
    api.glazing(s,[[west,y,-1,0,18.94,12.15,24],[east,y,1,0,18.94,12.15,21]]);
    for(const d of [-1,1]){
      const v=y+d*(span+half)/2;
      s.solid(mid,v,depth+.971,span-half+.117,0,11.99);
    }
  }

  // Same two landings, discrete treads and shallow side ramps for mesh
  // and collision. Stay outdoors so the player keeps the campus map.
  function approach(s){
    const pad=.1965,tread=.365,dy=1.463;
    const north=y+half,south=y-half,split=south+dy;
    const top=depth/2+pad;
    // Keep the folded umbrella in hand from the approach to the far eave.
    // Extend by an opening radius so the handoff also works at a run.
    s.underpass={
      south,north,contains:p=>Math.abs(p.x-mid)<top+2.13&&Math.abs(p.y-y)<half+.26,
      // Clearance from both edges of the brick returns. Keep the shaft
      // constrained as the player rotates across a corner on the steps.
      barrier(p){
        if(Math.abs(p.y-y)>span-.41)return;
        const dx=Math.max(0,Math.abs(p.x-mid)-(depth+.971)/2);
        const dy=half-Math.abs(p.y-y)-.075;
        // Use a signed gap at the pier. When walking around the end
        // the normal must turn towards the outer facade, not keep
        // pointing along it. Ease between the two faces across the cap.
        if(dx>4.26)return;
        const t=Math.min(1,Math.max(0,(dy+.34)/.577));
        const side=Math.max(0,dy+1.12)*t*t*(3-2*t),n=Math.hypot(dx,side);
        if(!n)return;
        const distance=(dx*dx+dy*side)/n;
        if(distance>3.88)return;
        return {distance,x:(p.x<mid?dx:-dx)/n,y:(p.y<y?-side:side)/n};
      }
    };
    s.platform(mid-top,south,mid+top,north,deck,false,true);
    for(const side of [-1,1]){
      const edgeX=mid+top*side;
      function path(a,b,l,r,h){
        const x=edgeX+side*a,X=edgeX+side*b;
        s.platform(Math.min(x,X),l,Math.max(x,X),r,h,false,true);
      }
      path(0,run,south,split,x=>deck-(deck-base)*Math.abs(x-edgeX)/run);
      for(let k=0;k<2;k++)path(k*tread,(k+1)*tread,split,north,deck-.084*(1+k));
      s.part(s.exterior,m=>{
        for(let k=0;k<2;k++){
          const x=edgeX+side*tread*(k+.5),z=deck-.084*(1+k),v=(north+split)/2;
          m.box(floor,x,v,.045,tread,north-split,z-.045);
          m.box('stone:938f86',x+side*.125,v,z,.037,north-split,.004);
          for(const n of [-1,0,1])m.box('a29d95',x,v+n*.948,z+.0003,tread,.008,.002);
        }
        const a=edgeX,b=edgeX+side*run;
        const P=(x,v,z)=>[x,v,z];
        const ramp=(c,v,V,extra)=>m.quad(c,P(a,v,deck+extra),P(b,v,base+extra),
          P(b,V,base+extra),P(a,V,deck+extra));
        ramp('stone:b7b4ab',side<0?split:south,side<0?south:split,0);
        for(const v of [south,split]){
          m.quad('stone:b0aa9d',P(a,v,.042),P(b,v,.042),P(b,v,base),P(a,v,deck));
          ramp('stone:a09a8d',v-.041*side,v+.041*side,.008);
        }
        // Edge rail follows the ramp, leaving the full staircase clear.
        const v=south+.042;
        const anchor=t=>[a+(b-a)*t,v,deck+(base-deck)*t];
        const rail=t=>{const q=anchor(t);q[2]+=.829;return q};
        for(const i of [.038,.5,.962])m.rod(trim,anchor(i),rail(i),.021,8);
        m.rod('metal:98a19e',rail(.016),rail(.982),.033,9);
        for(const t of [.016,.982]){
          const p=rail(t);
          m.rod(trim,p,[p[0],p[1],p[2]-.17],.028,8);
        }
      });
      s.solid(edgeX+side*run/2,south+.042,run,.061,.025,1.099);
      s.solid(edgeX+side*tread,north-.022,tread*2,.073,base,.236);
    }
    // A flush route ends on the campus path, not on the grass strip
    // between the matching tiled walls.
    s.part(s.exterior,m=>{
      m.box('paving:ccc9bf',21.992,8.017,.007,6.013,19.154,.054);
      m.box('paving:bebdb4',33.604,8.018,.006,5.606,19.09,.055);
      m.box('paving:cccac2',42.2,y,.003,11.605,6.063,.058);
      for(const d of [-1,1]){
        const u=y+3.023*d;
        m.box('stone:ada69e',42.2,u,.003,11.601,.091,.066);
        m.box('paving:aca79e',22.12,y+d*3.307,base,5.997,.134,.007);
        m.box('paving:aaa49b',39.488,y+2.833*d,base,16.833,.144,.007);
      }
      // Keep the lit diffusers separate from daylight on the pavement.
    });
    s.part({...s.exterior,light:.915},m=>{
      m.box('stone:d9d7d0',mid,y,3.441,depth-.38,2*half-.058,.201);
      for(let j=-2;j<=2;j++){
        m.box('metal:a49f94',mid,y+j*.991,3.427,depth-.229,.021,.018);
      }
      for(const x of [mid-1.529,mid+1.529]){
        F.light(m,x,y,3.434,3.943,.144,H);
        m.box(trim,x,y,deck,.018,2*half,.004);
      }
      for(const d of [-1,1])m.box('stone:908c84',mid,y+d*(half-.214),deck,depth,.205,.006);
    });
    s.platform(18.981,-1.535,west,17.589,base,false);
    s.platform(east,-1.503,36.406,17.562,base,false);
    s.platform(36.399,y-3.032,48.01,y+3.032,base,false);
    for(const x of [mid-1.529,mid+1.529])s.illuminate(x,y,3.379,5.472);
  }

  function details(s){
    const rows=[],tubs=[];
    for(const d of [-1,1]){
      const v=y+d*6.363;
      for(const k of [0,1,2]){
        const z=k*storey+deck;
        rows.push([mid,v,z,d>0?0:PI]);
        tubs.push([mid-1.46,v+.629*d,z,1.27*d,.784]);
      }
      for(const side of [-1,1]){
        const x=side===1?33.514:22.712;
        const u=y+d*6.728;
        if(side===1||d===1){
          const h=side===1?.59:.454;
          const id=d===1?'tree_osmanthus_0':'tree_camphor_near';
          s.plant(id,x,u,.472,h,d-.714*side);
        }
        s.solid(x,u,1.553,3.927,base,.463);
        for(let i=0;i<11;i++){
          s.plant('shrub',x+.292*sin(i*4.5),u-1.595+i*.312,.433,.533+.097*cos(i*4.41),i*2.13);
        }
      }
    }
    s.part(s.exterior,m=>{
      m.slab('stone:bebbb1',0,0,0,1.484,3.83,.38,.297);
      m.slab('stone:e0dbd2',0,0,.316,1.561,3.914,.108,.308);
      m.slab('soil:57483b',0,0,.417,1.239,3.553,.026,.251);
      m.contact(0,0,0,2.873,5.779,.7);
    },[22.712,33.514].flatMap(x=>[-1,1].map(d=>[x,y+d*6.728,base,0])));
    // Through the glazing, daylight travels the full section. Secondary
    // furnishings stop before the building LOD switches.
    const lounge={...s.exterior,light:.77};
    s.part(lounge,m=>{
      m.box('stone:c1bbae',0,0,0,.617,2.674,.145);
      m.box('oak:b88252',0,0,.385,.737,2.722,.118);
      for(const k of [-1,1])m.box(trim,0,k*1.11,.144,.482,.066,.265);
      for(const k of [-1,1]){
        F.light(m,k*1.052,0,3.266,3.879,.14,H);
        for(const d of [-1,1])m.box(trim,k*1.052,d*1.566,3.327,.021,.021,.246);
      }
      m.box('stone:d2ccbc',0,2.03,.004,4.03,.253,3.347);
      m.box('oak:a67848',0,1.887,.043,3.95,.062,.78);
      m.box('metal:c2c3c0',0,1.886,1.274,2.49,.139,1.53);
      m.sign('history',0,1.812,1.363,2.348,1.304);
    },rows,55);
    s.part(lounge,F.pot,tubs,42);
    s.part({...s.exterior,light:.885},m=>{
      for(const k of [1,2]){
        const z=k*storey+.324;
        for(let i=-1;i<2;i++){
          const v=y+i*1.372;
          const h=k===1?3.301:3.426;
          F.light(m,mid,v,z+h,3.871,.112);
          for(const d of [-1,1])m.box(trim,mid+d*1.516,v,z+h+.061,.02,.02,.128);
        }
        for(const d of [-1,1]){
          const v=y+d*half;
          m.box('stone:e4ded1',mid,v,z,.524,.411,3.376);
          m.box(trim,mid,v,z+.024,.586,.449,.161);
        }
      }
    });
  }
  api.eastPortico={
    cut:[24.41,-1.59,.012,31.676,17.68,11.906],
    cover:[24.929,y-half,30.992,y+half,11.983],
    build(s){arcade(s);approach(s);details(s)}
  };
})();
