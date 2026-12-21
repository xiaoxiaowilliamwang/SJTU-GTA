// Wayfinding, wainscots and service fittings follow the usable floor
// edges. Surface normals point towards the guests, including at the landings.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI,sin,cos}=Math,H=PI/2;
  const rail='metal:34413f',brass='metal:b1955d',lightOak='ash:cfaa79';
  function frame(m,k,x,y,z,w,h,a=0){
    const dx=sin(a),dy=-cos(a);
    m.box('oak:71492d',x,y,z,w+.103,.045,h+.103,a);
    m.box(brass,x+.021*dx,y+.021*dy,z+.022,w+.059,.014,h+.059,a);
    m.box('paper:f8f2dd',x+.029*dx,y+.029*dy,z+.029,w+.046,.008,h+.046,a);
    m.sign(k,x+.035*dx,y+.035*dy,z+.052,w,h,a);
    const n=w>3?3:1;
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)*cos(a),v=y+w*((j+.5)/n-.5)*sin(a);
      m.box(brass,u+.118*dx,v+.118*dy,z+h+.184,.028,.217,.029,a);
      m.box(rail,u+.208*dx,v+.208*dy,z+h+.149,w*.489/n,.078,.054,a);
      m.box('light:ffe2a7',u+.208*dx,v+.208*dy,z+h+.145,w*.463/n,.061,.008,a);
    }
  }
  function screenBack(m,x,y,h,sign){
    m.box('panel:805330',x,y,h+.196,2.583,.065,2.317,sign*H);
    m.box('oak:664727',x,y,h+2.521,2.618,.096,.046,sign*H);
    for(const i of [-1,1])m.box(brass,x+sign*.032,y+i*1.229,h+.203,.016,.019,2.283);
  }
  function back(m,k,x,y,h,w,d,angle){
    m.sign(k,x-.037*sin(angle),y+.037*cos(angle),h+.017,w,d,angle+PI);
  }
  function waist(m,x,y,z,length,a,colour){
    const dx=sin(a),dy=-cos(a);
    m.box(colour,x,y,z+.172,length,.038,.815,a);
    m.box(brass,x+.015*dx,y+.015*dy,z+.972,length,.04,.022,a);
    m.box(rail,x,y,z+.169,length,.051,.032,a);
    m.box('oak:976c45',x,y,z+.999,length,.095,.051,a);
    const n=Math.max(2,Math.round(length/.92));
    for(let i=1;i<n;i++){
      const miter=length*(i/n-.5);
      m.box('oak:725334',x+.024*dx+miter*cos(a),y+.024*dy+miter*sin(a),z+.193,.013,.013,.779,a);
    }
  }
  function pendant(m){
    m.post('rubber:363933',0,0,.437,.009,.758,7);
    m.post(rail,0,0,1.157,.077,.042,12);
    m.post(brass,0,0,.373,.087,.082,18);
    m.post('enamel:a94d2f',0,0,.197,.322,.196,24,.085);
    m.post('metal:b8743f',0,0,.179,.326,.021,24);
    m.post('light:ffdaa1',0,0,.172,.303,.009,24);
    m.oval('light:ffefc6',0,0,.167,.093,.091,.053,0,15,5);
  }
  function canopy(m){
    m.box(rail,0,0,0,6.091,.616,.052);
    for(let i=-11;i<=11;i++){
      const x=.264*i;
      m.box(i%2?'ash:ccaa78':lightOak,x,-.139,-.272,.256,.081,.284);
      m.rod(brass,[x-.112,-.177,-.276],[x+.112,-.177,-.276],.016,7);
    }
    m.box('light:ffd88f',0,-.244,-.033,6.006,.081,.039);
    for(const k of [-1,1]){
      m.box(rail,k*3.002,-.091,-.178,.067,.377,.174);
      m.rod(brass,[k*2.93,.168,-.39],[k*2.93,-.257,0],.025,8);
    }
  }
  function trees(s,z,h,positions){
    s.part(z,F.pot,positions.map(([x,y,a,scale])=>[x,y,h,a,scale]),29);
    for(const [x,y,,k] of positions)s.solid(x,y,.49*k,.49*k,h,1.37*k);
  }
  function street(s,z,b,f){
    s.part(z,m=>{
      // Both landings have names on the back of their boards as well.
      for(const d of [-1,1]){
        screenBack(m,-14.937*d,3.69,b,d);
        waist(m,14.939*d,11.898,b,11.497,-H*d,'oak:b7784a');
        waist(m,7.205*d,12.633,b,9.787,H*d,'oak:b7784a');
        waist(m,11.058*d,17.769,b,7.735,0,'oak:b7784a');
      }
      frame(m,'hanze',11.089,17.731,b+1.337,6.516,1.952);
      for(let i=0;i<3;i++){
        frame(m,'printFood'+i,14.891,9.486+i*3.43,b+1.251,1.101,1.674,-H);
      }
      frame(m,'printFood0',-14.911,11.689,b+1.214,1.245,1.879,H);
      frame(m,'printFood1',-7.225,10.652,b+1.303,1.059,1.598,-H);
      back(m,'secondIn',-5.733,1.592,b+2.673,1.824,.499,-H);
      back(m,'secondIn',-5.733,3.571,b+2.673,1.594,.499,-H);
      F.suspended(m,'snackWindows',-11.036,7.597,b+2.813,2.656,.635,0,f-.204);
      back(m,'secondExit',-11.036,7.597,b+2.813,2.656,.635,0);
      F.suspended(m,'eastTables',11.032,7.597,b+2.813,2.621,.635,0,f-.204);
      back(m,'secondExit',11.032,7.597,b+2.813,2.621,.635,0);
      // A route between the two wings, clearly visible after either door.
      for(const d of [-1,1]){
        m.box('oak:784326',d*4.561,7.481,b+1.38,4.694,.077,.868);
        m.sign(d===1?'eastTables':'snackWindows',d*4.561,7.438,b+1.436,3.428,.752);
        m.box(brass,d*4.561,7.422,b+2.181,4.649,.048,.027);
      }
    });
    s.part(z,canopy,[[-11.064,15.071,b+3.365]],37);
    const places=[[9.273,9.51],[9.273,12.971],[9.273,16.279],[12.877,9.51],[12.877,12.971],[12.877,16.279]];
    s.part(z,pendant,places.map(([x,y])=>[x,y,f-1.39]),37);
    trees(s,z,b,[[-14.458,6.786,.41,.931],[14.449,6.829,1.73,1.08],[7.642,7.035,1.06,.836]]);
  }
  function middle(s,z,f,u){
    s.part(z,m=>{
      back(m,'publicCafe',5.694,3.48,f+2.16,1.777,.449,H);
      back(m,'publicCafe',5.694,1.594,f+2.16,1.629,.449,H);
      for(const d of [-1,1]){
        const x=d*7.658;
        F.suspended(m,d<0?'publicCafe':'greenRise',x,5.716,f+2.039,2.041,.539,d<0?H:-H,u-.207);
        back(m,d<0?'secondEast':'publicCafe',x,5.716,f+2.039,2.041,.539,d<0?H:-H);
        waist(m,d*14.932,3.484,f,7.82,-d*H,'ash:be976b');
        waist(m,d*11.064,17.751,f,7.716,0,'ash:be976b');
        waist(m,d*7.208,12.713,f,9.866,d*H,'ash:be976b');
      }
      // West wall and serving bays are across the aisle from one another.
      for(let i=0;i<3;i++)frame(m,'printFood'+i,-7.232,9.319+i*3.107,f+1.132,.844,1.256,-H);
      frame(m,'hanze',7.252,12.917,f+1.059,4.726,1.407,H);
      frame(m,'hanze',-14.896,3.335,f+1.104,4.189,1.236,H);
      frame(m,'printFood1',-10.875,17.716,f+1.075,.952,1.435);
      frame(m,'printFood2',9.576,17.716,f+1.075,.952,1.435);
      back(m,'publicCafe',13.347,5.092,f+2.148,2.318,.503,0);
    });
    trees(s,z,f,[[-14.46,6.988,1.55,.971],[7.695,7.115,2.22,.913],[14.377,2.148,1.81,.91]]);
  }
  function green(s,z,u){
    s.part(z,m=>{
      for(const d of [-1,1]){
        waist(m,14.934*d,3.681,u,7.72,-d*H,'panel:9b825f');
        waist(m,d*7.209,12.716,u,9.847,d*H,'panel:9b825f');
        waist(m,d*11.073,17.745,u,7.711,0,'panel:9b825f');
        waist(m,d*4.456,-.504,u,5.625,PI,'panel:977256');
        // Fluted panels and framed signs behind the return conveyor.
        const x=4.458*d;
        m.box('panel:50726b',x,-.539,u+1.048,5.623,.082,1.485);
        m.box(brass,x,-.484,u+1.343,5.605,.045,.016);
        m.box(brass,x,-.484,u+2.128,5.605,.045,.016);
        m.sign(d<0?'greenIn':'secondDown',x,-.486,u+1.406,2.421,.662,PI);
      }
      frame(m,'hanze',7.233,12.789,u+1.061,4.065,1.203,H);
      frame(m,'printFood2',-14.911,11.226,u+1.132,.758,1.114,H);
      frame(m,'printFood2',-7.226,9.638,u+1.112,.758,1.114,-H);
      frame(m,'printFood2',10.041,17.691,u+1.053,.786,1.154);
      back(m,'greenIn',13.347,13.831,u+1.989,2.069,.445,PI);
    });
    trees(s,z,u,[[14.424,17.033,1.965,.93],[-14.472,7.563,1.3,.957],[-7.739,7.32,2.41,.86]]);
  }
  // The letters and digits are generated from real seat IDs. Keep the
  // plaques at the outer corners, clear of the 51 x 36 cm tray footprint.
  function seatNumbers(s){
    const {text,background}=api.art;
    const {levels}=s.second;
    for(const group of Object.values(levels)){
      for(const t of group)s.atlas.add('chair'+t.id,93,43,(c,w,h)=>{
        background(c,w,h,t.id[0]==='S'?'713628':'1c443e');
        text(c,t.id,w*.503,h*.541,32,'fff7df',680,'center');
      });
      s.part(group[0].zone,m=>{
        for(const t of group){
          const [x,y,z]=t.desk,a=-t.yaw;
          if(t.blind){
            const h=z+.076;
            m.box(brass,x-.288,-.514,h-.032,.126,.014,.064);
            m.sign('chair'+t.id,x-.288,-.506,h-.026,.113,.052,PI);
            continue;
          }
          const sign=cos(a);
          const u=x+.321*sign,v=y-.216*sign;
          m.box('metal:b3a47d',u,v,z-.003,.106,.052,.003);
          m.sheet('chair'+t.id,u,v,z+.0006,.098,.045,a);
        }
      },null,17);
    }
  }
  api.secondDetail=s=>{
    api.secondArt(s);
    const {b,f,u}=s.second;
    const {plaque}=api.art;
    plaque(s.atlas,'publicCafe','大众自选','SELF SERVICE','2F','125f54',405,116);
    plaque(s.atlas,'snackWindows','生煎铺','PAN-FRIED BUNS','1F','a63624',403,112);
    plaque(s.atlas,'eastTables','东侧就餐区','DINING AREA','1F','a63624',402,114);
    street(s,s.rooms.street,b,f);
    middle(s,s.rooms.publicHall,f,u);
    green(s,s.rooms.greenHall,u);
    seatNumbers(s);
  };
})();
