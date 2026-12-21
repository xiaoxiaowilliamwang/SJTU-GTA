// Enclosed gallery around the atrium. Only the garden and the second
// floor are playable. Upper rooms are shallow, three-dimensional reveals.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,sin,cos}=Math;
  const sash='metal:2f4049',back='metal:556668',cap='metal:96a6a7',fascia='ebeeec';
  const h=4.948,height=4.393;
  function shelving(m){
    m.box('oak:705036',0,.115,0,1.631,.357,2.038);
    for(let i=0;i<5;i++){
      m.sign('spines',0,-.074,.118+.369*i,1.554,.333);
      m.box('oak:95674d',0,-.034,.079+.369*i,1.583,.17,.041);
    }
    m.box('oak:86644d',0,-.037,1.934,1.649,.263,.093);
  }
  function table(m){
    m.box('oak:b8824b',0,0,.738,1.981,.8,.057);
    for(const x of [-.916,.916])m.box('oak:835433',x,.013,0,.061,.727,.741);
    m.box('oak:855f45',0,.355,.356,1.845,.042,.4);
    for(const x of [-.43,.54]){
      m.box('fabric:556f76',x,-.373,.408,.478,.441,.063);
      m.box('fabric:3b6877',x,-.598,.435,.459,.069,.521);
      for(const y of [-.584,-.194])for(const q of [-1,1])
        m.box('metal:627176',x+q*.203,y,0,.038,.037,.441);
    }
    m.box('336464',.443,-.1,.795,.231,.32,.053);
    m.box('f0e6d6',.443,-.112,.801,.22,.305,.04);
    m.box(sash,-.436,.041,.798,.476,.131,.022);
    m.box(sash,-.436,.043,.814,.481,.045,.33);
    m.box('65909c',-.436,.018,.83,.44,.016,.295);
  }
  function blind(m,d){
    m.box('metal:92958f',0,.195,height-.129,1.186,.086,.117);
    m.box('fabric:c5c9be',0,.183,height-d-.085,1.165,.022,d);
    m.box(cap,0,.182,height-d-.096,1.186,.045,.036);
    for(let i=0;i<d/.133;i++)
      m.box('b6bdb5',0,.159,height-.17-i*.133,1.168,.059,.022);
  }
  function skin(m,W,n){
    const pitch=W/n;
    // Plaster soffit, stone fascia and the shadow groove beneath its cap.
    m.box(fascia,0,1.531,-.446,W+.117,3.332,.443);
    m.box(fascia,0,-.067,-.525,W+.325,.416,.54);
    m.box('bfc4be',0,-.083,-.546,W+.369,.43,.047);
    m.box('metal:c9d2d1',0,-.087,.009,W+.381,.449,.035);
    m.box(sash,0,.017,.045,W,.166,.09);
    for(const u of [1.058,3.299,height-.089])
      m.box(sash,0,0,u,W,.119,.061);
    m.face('glass:b5d8e7',0,-.009,.11,W,height-.165);
    for(let i=0;i<=n;i++){
      const x=(i-n*.5)*pitch;
      m.box(sash,x,0,.026,.057,.147,height-.026);
      m.box(cap,x,-.076,.046,.017,.009,height-.073);
      if(i%2===0){
        m.box('brick:c3c8c6',x,.006,.026,.251,.399,height+.08);
        m.box('metal:b3b8b5',x,.002,.034,.264,.412,.081);
        for(const k of [-1,1])
          m.box('metal:63777b',x+.129*k,-.087,.041,.038,.081,height-.04);
      }
    }
    // Rows of warm reflected light behind the mullions and projecting handrail.
    m.box('a6b3ac',0,3.075,.004,W,.15,height+.056);
    for(const x of [-1,1])m.box('a1afab',x*(W-.113)/2,1.527,.003,.131,3.179,height+.15);
    m.box('oak:9c6a49',0,1.527,-.011,W,3.061,.012);
    m.box('e6e3db',0,1.566,height-.058,W,3.241,.167);
    m.box('857459',0,2.916,0,W,.171,.178);
    m.box(cap,0,.551,1.018,W,.051,.056);
    m.box(back,0,.55,.155,W,.046,.043);
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*pitch;
      m.box('metal:637779',x,.546,0,.037,.042,1.068);
      if(i%2===1)continue;
      m.box('a8ada9',x+.46,1.839,height-.177,1.417,.405,.14);
      m.box('light:fff4cf',x+.46,1.843,height-.198,1.351,.337,.024);
    }
  }
  api.libraryGallery=function(s){
    const zone=s.zone([23.53,6.79,41.99,16.81],9.94,{height:9.95,light:.684,indoor:.56});
    const tables=[],stacks=[],shades=[[],[],[]];
    for(const [width,n,edges] of [
      [18.493,14,[[32.75,16.805,0],[32.75,6.796,PI]]],
      [10.01,8,[[42.012,11.8,-PI/2],[23.49,11.8,PI/2]]]
    ]){
      const poses=[];
      for(let level=0;level<2;level++)for(const [x,y,a] of edges){
        const z=9.903+level*h;
        poses.push([x,y,z,a]);
        const at=(d,l=0)=>[x+d*cos(a)-l*sin(a),y+d*sin(a)+l*cos(a),z,a];
        for(let i=0;i<n/2;i++){
          const u=(i*2+1-n*.5)*width/n;
          const type=(i*2+level+Math.round(x*2+y))%7;
          if(type===1||type===4||type===5)stacks.push(at(u,2.498));
          else if(type!==0)tables.push(at(u,1.787));
          if(type===2||type===3||type===0){
            shades[(type+level)%3].push(at(u-width/n*.5));
            if(type!==3)shades[(type+level+2)%3].push(at(u+width/n*.5));
          }
        }
      }
      s.part(zone,m=>skin(m,width,n),poses,67);
    }
    s.part(zone,table,tables,31);
    s.part(zone,shelving,stacks,35);
    for(const [i,d] of [.741,1.394,2.734].entries())
      s.part(zone,m=>blind(m,d),shades[i],36);
    // Maintain the native roof girders at 20.1 m and seal the inner edge.
    s.part(s.exterior,m=>{
      for(const j of [-1,1]){
        m.box(fascia,32.75,11.8+j*5.017,19.164,18.851,.39,.928);
        m.box(fascia,32.75+j*9.261,11.8,19.168,.388,10.404,.927);
      }
      m.box('glass:a3bdca',32.755,11.753,19.9,18.536,10.021,.063);
      for(let j=-3;j<=3;j++)m.box(fascia,32.755+j*2.631,11.737,19.773,.138,10.331,.218);
    });
  };
})();
