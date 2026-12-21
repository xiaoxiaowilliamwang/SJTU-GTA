// Daylit atrium. The elliptical rooflights are visible as separate laminated
// panes over a dark well, with a walking route between the alternating beds.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2,z=5.16;
  const rail='metal:929998',frame='metal:444e52',white='e3e6e3';
  // Keep all panes on one horizontal plane for the reflection pass.
  // Shape changes alter only the plan dimensions, never the height.
  const rooflights=[
    [1.712,1.15,[[27.996,14.132,-0.87],[30.111,9.605,1.138]]],
    [1.426,0.975,[[33.278,14.364,-1.08],[37.355,9.287,1.154],[39.764,9.421,1.413]]],
    [1.104,0.934,[[27.55,9.319,1.206],[30.766,14.261,1.405],[32.622,9.201,-1.334],[36.377,14.36,-1.148],[38.642,14.616,1.196]]],
    [1.62,1.002,[[35.031,9.936,1.303]]]
  ];
  function lantern(m,w,d,far){
    const rim='metal:25333b',wood=['oak:985c37','oak:96603d','oak:ac7349','oak:9f6742','oak:885234'];
    const steps=far?36:88;
    const point=(a,h,k=1)=>[w*k*cos(a),d*k*sin(a),h];
    const band=(mat,a,b,l,h,r=1,R=r)=>m.quad(mat,point(a,l,r),point(b,l,r),point(b,h,R),point(a,h,R));
    m.contact(0,0,.015,w*3.19,d*3.29,.84);
    for(let i=0;i<steps;i++){
      const a=2*PI*i/steps,b=2*PI*(i+1)/steps;
      // Round stone lip and ventilation slots below the wooden skirt.
      band('stone:696d66',a,b,.003,.061,1.079,1.078);
      band('stone:979583',a,b,.061,.068,1.078,.968);
      band(frame,a,b,.053,.104,.989);
      band(wood[(i*17+Math.floor(i/7))%wood.length],a,b,.093,.524);
      band(rim,a,b,.506,.542,1.004,1.013);
      band(rim,a,b,.542,.596,1.013,1.012);
      band('metal:596976',a,b,.596,.603,1.012,.999);
      band(rim,a,b,.603,.595,.999,.979);
      band('rubber:182626',a,b,.595,.567,.979,.973);
      m.tri('34616a',[0,0,.319],point(a,.319),point(b,.319));
      m.tri('glass:aac9cc',[0,0,.587],point(a,.587,.978),point(b,.587,.978));
      if(!far){
        band('624331',a,a+.0048,.094,.505,1.002);
        band('oak:d49663',a+.0048,a+.0081,.098,.503,1.002);
        band('metal:9c8976',a,b,.091,.111,1.004);
        if(i%11===0){
          const [x,y]=point(a,.068,1.048);
          m.post('metal:465555',x,y,.068,.028,.009,9);
        }
      }
    }
    // The colonnade appears in the glass above a second, recessed
    // structure. Keep the end of each bar inside the elliptical rim.
    const cuts=w>1.5?[-.5,0,.5]:[-.333,.333];
    for(const x of cuts){
      const r=d*Math.sqrt(.976**2-x*x);
      m.box('metal:1c393a',w*x,0,.455,.071,2*r-.04,.117);
      m.box('rubber:1a3239',w*x,0,.586,.014,2*r,.004);
      if(!far)m.box('metal:76a7aa',w*x+.024,0,.547,.008,2*r-.05,.022);
    }
    m.box('metal:243738',0,0,.381,w*1.933,.067,.128);
    m.box('rubber:293e42',0,0,.584,w*1.954,.009,.005);
  }
  function rimCollision(s,x,y,angle,w,d){
    // Tight strips around the rotated ellipse, including the bottom lip.
    // Sample both ends and both analytical y extrema in each strip.
    w*=1.077;d*=1.077;
    const c=cos(angle),v=sin(angle),X=Math.hypot(w*c,d*v),Y=Math.hypot(w*v,d*c);
    const slope=c*v*(w*w-d*d),limit=slope/Y;
    const n=18;
    for(let i=0;i<n;i++){
      const a=X*(2*i/n-1),b=X*(2*(i+1)/n-1);
      let low=Infinity,high=-Infinity;
      for(const u of [a,b,limit,-limit]){
        if(u<a||u>b)continue;
        const dy=u*slope/(X*X);
        const h=w*d/X*Math.sqrt(Math.max(0,1-(u/X)**2));
        low=Math.min(low,dy-h);high=Math.max(high,dy+h);
      }
      s.block(x+a,y+low,x+b,y+high,z,.604);
    }
  }
  // Slim ceramic piers on the first bank of glass. Do not narrow the
  // passage or intrude into the double door's sweep.
  function piers(s,stair){
    const poses=[];
    for(let i=1;i<7;i++){
      poses.push([23.495+18.51*i/7,6.799,z,PI]);
      const x=26.875+15.203*(i*2-1)/11;
      if(x<41.95)poses.push([x,16.801,z,0]);
    }
    for(const x of [23.476,42.039])for(let j=1;j<=3;j++)
      poses.push([x,6.807+10.006*j/4,z,x<25?H:-H]);
    s.part(stair,m=>{
      m.box('brick:ced0cc',0,.024,0,.207,.203,4.224);
      m.box('metal:b4bbb9',0,.024,.037,.222,.218,.244);
      m.box('metal:485354',0,.024,.247,.225,.221,.028);
      for(const k of [-1,1])m.box('metal:737e7c',k*.106,-.016,.07,.021,.091,4.207);
      m.contact(0,0,.005,.594,.642,.482);
    },poses,52);
  }
  function enclosure(s,garden,stair){
    // Transparent return to the reading gallery, with a full size double door.
    const door=s.door(garden,'中庭花园',[[24.731,16.78,1.066,0,-H],[26.869,16.78,1.066,PI,H]],z,F.glassDoor);
    s.block(23.27,16.695,24.734,16.868,z,4.6);
    s.block(26.865,16.695,42.158,16.868,z,4.6);
    s.block(23.354,6.64,42.113,6.848,z,4.56);
    for(const x of [23.488,42.019])s.solid(x,11.77,.165,10.36,z,4.58);
    s.part(stair,m=>{
      for(const [x,W,n] of [[24.082,1.258,1],[34.477,15.203,11]])F.glazing(m,x,16.801,z,W,4.38,n,PI,1.004);
      F.glazing(m,25.8,16.802,z+2.48,2.132,1.901,2,PI,.978);
      F.glazing(m,32.75,6.799,z,18.51,4.38,14,0,1.004);
      for(const x of [23.476,42.039])F.glazing(m,x,11.81,z,10.006,4.38,8,H,1.004);
      for(const x of [23.416,42.086])for(const y of [6.765,16.822]){
        m.box('metal:aaada5',x,y,z,.277,.275,4.26);
      }
      // Stepped fascias in the ceiling, built to meet the modelled court.
      for(const y of [6.69,16.89]){
        m.box(white,32.778,y,9.367,18.94,.35,.35);
        m.box(rail,32.778,y,9.32,18.94,.355,.081);
      }
      for(const x of [23.48,42.053]){
        m.box(white,x,11.78,9.37,.352,10.574,.35);
        m.box(rail,x,11.78,9.32,.361,10.543,.081);
      }
      F.suspended(m,'libYard',25.784,17.039,z+2.522,2.049,.61,PI,9.47);
    });
    // Tucked below the existing rail. Leave a real gap at each joint.
    s.part(garden,m=>{
      for(const y of [6.862,16.718])for(let i=-3;i<=3;i++){
        const x=32.755+2.631*i;
        m.box(frame,x,y,9.308,2.59,.129,.029);
        m.box('light:ffedc6',x,y,9.296,2.533,.074,.018);
      }
      for(const x of [23.613,41.925])for(let i=0;i<4;i++){
        const y=11.79+2.412*(i-1.5);
        m.box(frame,x,y,9.308,.129,2.387,.029);
        m.box('light:ffedc6',x,y,9.296,.074,2.321,.018);
      }
    });
    piers(s,stair);
    api.libraryGallery(s);
    return door;
  }
  api.libraryCourt=function(s,garden,stair){
    const door=enclosure(s,garden,stair);
    s.gardenLights=[];
    for(const [w,d,positions] of rooflights){
      const poses=positions.map(([x,y,a])=>[x,y,z,a]);
      for(const far of [true,false])
        s.part(garden,m=>lantern(m,w,d,far),poses,72).detail={distance:9.68,far};
      for(const [x,y,a] of positions){
        s.gardenLights.push({x,y,a,w,d,h:z+.587});
        rimCollision(s,x,y,a,w,d);
      }
    }
    s.part(garden,m=>m.box('deck:b58258',32.753,11.748,z-.106,18.626,10.161,.106));
    api.libraryFlora(s,garden);
    s.part(garden,m=>{
      m.box('oak:95623d',0,0,.21,.586,2.01,.184);
      for(let i=0;i<6;i++)m.box('oak:c19361',-.267+.106*i,0,.392,.096,2.171,.056);
      for(const k of [-1,1])m.box(frame,0,.821*k,0,.486,.107,.266);
      m.contact(0,0,.012,1.12,3.09,.64);
    },[[25.014,9.273,z],[41.057,13.971,z]],34);
    for(const [i,x,y,dir] of [[1,25.014,9.273,H],[2,41.057,13.971,-H]]){
      s.solid(x,y,.633,2.175,z,.451);
      const seat=s.seat({id:'花园 '+i,x,y,z,yaw:dir,eye:1.193,label:'坐下休息',room:'garden',zone:garden});
      api.restReading(s,seat,i===1?'grain':'skywell');
    }
    return door;
  };
})();
