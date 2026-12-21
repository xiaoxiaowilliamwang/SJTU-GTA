// West arcade above the existing street approach. The link uses the
// surveyed skew of the west bar. Z is the same datum as the photo gallery.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,art}=api;
  const {sin,cos,atan,PI}=Math,H=PI/2,z=4.1;
  const slope=2.28/25.42,angle=-atan(slope),c=cos(angle);
  const face=y=>-7.47+(y+3.18)*slope+.033;
  const point=(y,d)=>[face(y)+d*c,y+d*sin(angle)];
  const pose=(y,d=0,h=z)=>[...point(y,d),h,angle];
  const frame='metal:37424b',trim='metal:9fa8a7',stone='stone:e8e8e2',skirt='metal:687375';
  const wood='oak:c08a55',wall='eae9e4',brick='brick:a84a3d',floor='terrazzo:cdc8bd';
  // Avoid cutting the first-floor lintel or the raised lettering on the
  // west entrance. Two upper strips line up with the original subdivisions.
  const cuts=[
    [-11.266,-7.326,3.867,5.121,-1.38,7.902],
    [-11.211,-1.47,3.863,-5.072,17.433,7.924],
    [-8.533,-1.45,7.916,-5.096,17.438,11.788],
    [-19.937,1.489,9.291,-17.387,12.963,11.816]
  ];
  const dy=3.118,w=dy/c;
  function upperGlass(s){
    // The court side has staggered piers. Keep the ends tied to the
    // existing wings and account for the skew of the original west wall.
    const center=7.983,axis=y=>(y-center)/c;
    const piers=[[-1.37,.825],[1.239,.717],[4.803,.691],
      [7.372,.617],[11.037,.778],[13.946,.819],[17.336,.953]];
    const bays=piers.slice(1).map(([y],i)=>pose((y+piers[i][0])/2,0,8.222));
    s.part(s.exterior,m=>{
      for(const [i,[y,b]] of piers.entries()){
        const u=axis(y);
        m.box(brick,.038,u,.116,.326,b,3.211);
        m.box('brick:994234',.069,u,.116,.306,b+.009,.13);
        m.box('stone:dbd9d2',-.098,u,.142,.081,b+.032,3.153);
        m.box('e6e6df',-.607,u,.009,.448,.396,3.478);
        m.box('stone:b2b5ad',-.606,u,-.021,.557,.469,.157);
        m.box(wall,-5.772,u,3.147,10.59,.24,.363);
        if(!i)continue;
        const [prev,b0]=piers[i-1];
        const left=axis(prev)+b0/2,right=u-b/2,width=right-left,mid=(left+right)/2;
        F.glazing(m,0,mid,.131,width,3.172,Math.max(2,Math.round(width/.784)),H,.78,'exposed');
        for(const edge of [left,right]){
          m.box('metal:657075',.118,edge,.128,.139,.034,3.19);
          m.box('metal:3e4b50',-.175,edge,.156,.151,.038,1.026);
        }
        m.box('metal:48585b',-.216,mid,.947,.044,width,.043);
        m.box('metal:869090',-.214,mid,1.165,.049,width,.052);
        m.box('metal:57656b',-.213,mid,.151,.026,.031,1.023);
        m.box(trim,.126,mid,.119,.097,width,.032);
      }
      const span=axis(17.336)-axis(-1.37)+.903;
      // Continuous pale bands read across the glazing and beneath the brick.
      m.box(stone,-.012,0,-.713,.368,span,.841);
      m.box('stone:f5f5ef',.18,0,-.711,.067,span,.754);
      m.box(trim,.185,0,.043,.117,span+.019,.078);
      m.box('metal:74817e',.159,0,-.727,.108,span,.022);
      m.box(stone,-.045,0,3.303,.377,span,.376);
      m.box('metal:97a29e',.101,0,3.678,.221,span+.04,.063);
      m.box('metal:707975',.094,0,3.301,.197,span,.027);
    },[pose(center,0,8.222)]);
    const lights={...s.exterior,light:.922};
    s.part(lights,m=>F.light(m,-2.59,0,3.323,.113,2.76),bays);
    s.part(s.exterior,m=>{
      m.box('c1c6c4',face(8.016)-5.98,8.461,7.895,11.896,18.88,.335,angle);
      m.box('dedfdb',face(8.016)-5.963,8.449,11.668,11.816,18.932,.318,angle);
      // Street-facing lights can be seen through both skins of the upper gallery.
      const a=-.095,x=-18.77,y=7.23;
      for(const i of [-1,0,1]){
        const u=i*4.261,Y=y-u*cos(a);
        // Coordinate frame from east8.py atrium(). Increasing u points south.
        const x0=x+u*sin(a)-.063;
        F.glazing(m,x0,Y,9.264,i?2.904:5.466,2.579,i?2:4,-H+a,1.247,'exposed');
        if(i){
          m.box(frame,x0,Y,9.217,.159,2.963,.094,a);
          m.box(frame,x0,Y,11.782,.164,2.97,.091,a);
        }
      }
      for(const side of [-1,1]){
        const u=side*2.788;
        m.box(frame,x+u*sin(a)-.092,y-u*cos(a),9.187,.315,.285,2.706,a);
      }
    });
    s.part(lights,m=>{
      for(let k=0;k<7;k++)F.light(m,-14.73,1.375+k*2.104,11.558,2.716,.133);
    });
  }
  function curtainWall(s,g){
    const strips=Array.from({length:6},(_,i)=>pose(-1.37+dy*(i+.5)));
    s.part(g,m=>{
      m.box('stone:e5e2d9',-.086,0,.029,.214,w,.342);
      m.box(skirt,-.192,0,.018,.054,w,.125);
      m.box('marble:e4e3df',-.096,0,.352,.367,w,.053);
      m.box('metal:e6e5dc',-.176,0,3.218,.134,w,.316);
      m.box(wall,-.139,-w*.5+.01,.274,.237,.754,3.138);
      F.glazing(m,0,0,.391,w-.733,2.954,3,H,.793,false);
      // The safety rail and window frame are separate, with a return at each pier.
      for(const side of [-1,1]){
        const y=side*(w/2-.456);
        m.rod(frame,[-.097,y,.927],[-.281,y,.927],.023,7);
        m.rod(frame,[-.279,y,.927],[-.279,y,1.024],.017,7);
      }
      m.rod(skirt,[-.279,-w/2+.382,1],[-.279,w/2-.382,1],.028,8);
      m.box(wood,-.274,0,1.015,.084,w-.742,.044);
      m.box('stone:afaeab',-.402,0,.001,.118,w-.002,.005);
    },strips);
    s.part(s.exterior,m=>{
      m.box(brick,.062,-w/2,.384,.298,.78,2.986);
      m.box(stone,.057,0,-.459,.28,w,.85);
      m.box('stone:f2f2ea',.185,0,-.361,.082,w,.706);
      m.box(stone,.038,0,3.301,.276,w,.116);
      m.box(trim,.201,0,.357,.082,w-.777,.051);
      m.box('metal:8b9998',.197,0,3.313,.039,w-.784,.046);
      m.box('metal:e9ece6',.093,-w*.5+.434,.357,.196,.105,2.993);
      m.box('brick:984637',.164,-w/2,.38,.108,.781,.097);
    },strips);
    s.part(g,m=>m.face('rainGlass:b5d8e7',0,0,.391,w-.733,2.954,H),strips.filter((_,i)=>i!==4));
    api.westReading.sash(s,g,strips[4],(w-.733)/3);
    s.part(s.exterior,m=>{
      m.box(brick,face(17.334)+.065,17.334,4.467,.333,.916,2.991,angle);
      for(const y of [-1.375,17.334]){
        m.box(stone,face(y)+.06,y,3.64,.311,.913,.839,angle);
      }
    });
    for(let i=0;i<51;i++){
      const y=-1.475+(i+.5)*.371;
      s.solid(face(y)-.147,y,.467,.379,z,3.53);
    }
  }
  // Wrap behind the existing photo wall using the same window sills on
  // both faces. The new floor stops where the old courtyard slab begins.
  function turn(s,g){
    s.platform(-10.747,-7.094,5.201,-4.285,z);
    s.platform(-10.747,-4.429,-7.295,-1.223,z);
    s.block(-10.99,-7.284,5.256,-7.009,z,3.62);
    s.block(-10.951,-7.22,-10.653,17.512,z,3.634);
    s.block(-7.536,-4.33,-7.169,-1.326,z,3.597);
    for(let k=0;k<13;k++){
      const x=4.79-k*.985;
      s.solid(x,-4.281-.016*x,1.022,.472,z,3.631);
    }
    // Return around the southwest column, then pass the classroom side lights.
    s.part(g,m=>{
      m.box(floor,-2.887,-5.554,3.849,15.892,3.063,.251);
      m.box('e4e4df',-2.846,-5.584,7.482,15.888,3.111,.43);
      m.box(wall,-2.866,-7.145,z,16.043,.23,3.408);
      m.box(skirt,-2.866,-7.027,z,16.001,.041,.115);
      m.box(trim,-2.871,-6.754,z,15.852,.125,.006);
      m.box('metal:acabab',-2.819,-6.908,7.399,15.864,.111,.155);
      // The elbow and the little return above the projecting brick pier.
      m.box(floor,-9.061,-2.704,z-.264,3.67,2.952,.264);
      m.box('e7e6e2',-9.059,-2.692,7.482,3.675,3.196,.429);
      m.box(brick,-7.341,-2.723,3.842,.294,3.186,4.061);
      m.box(wall,-7.51,-2.725,z,.052,3.108,3.449);
      m.box(skirt,-7.543,-2.677,z,.044,3.141,.127);
      m.box(trim,-7.584,-2.673,z,.126,3.128,.008);
      m.box(stone,-7.358,-4.093,z-.217,.544,.442,3.974);
      m.box(wall,-7.431,-1.34,z,.653,.501,3.498);
      m.box(skirt,-7.449,-1.334,z,.695,.566,.141);
      m.box(wall,-10.798,-4.114,z,.252,6.11,3.519);
      m.box(skirt,-10.664,-4.114,z,.055,6.11,.115);
      m.box('metal:59636a',5.129,-5.108,4.103,.354,1.371,.008);
      for(const y of [-4.501,-5.67])m.box('metal:6d7b7c',5.151,y,z,.353,.054,2.762);
      m.box('metal:6d7b7c',5.15,-5.088,z+2.688,.366,1.215,.073);
      for(let i=0;i<6;i++)F.light(m,3.52-i*2.37,-5.684,7.425,2.091,.133);
      F.light(m,-9.153,-3.657,7.424,.138,5.864);
      F.suspended(m,'westWay',-8.841,-1.112,z+2.553,1.549,.462,0,7.421);
      m.sign('backWay',-8.841,-1.079,z+2.567,1.539,.442,PI);
      m.sign('westWay',5.319,-5.087,z+2.82,1.118,.319,H);
      m.sign('backWay',4.977,-5.087,z+2.82,1.118,.319,-H);
    });
    // Close the corner revealed by the cut on the shadow side of the link.
    s.part(s.exterior,m=>{
      m.box(brick,-10.998,-2.717,3.856,.291,3.493,4.074);
      m.box('stone:c9c9c4',-9.315,-2.413,3.752,4.154,3.351,.13);
      m.box(stone,-9.204,-2.391,7.855,4.169,3.418,.167);
      m.box(brick,-11.169,-5.17,3.819,.343,4.328,4.134);
      m.box(brick,-3.055,-7.259,3.779,16.345,.175,4.15);
    });
  }
  function passage(s,g){
    // Narrow slabs describe the raked facade on the map without adding
    // a rectangular strip of walkable floor beyond the glass.
    const step=18.728/19;
    for(let k=0;k<19;k++){
      const y=-1.375+k*step;
      s.platform(-10.727,y-.002,face(y),y+step+.002,z);
    }
    s.block(-10.709,17.118,-5.553,17.543,z,3.579);
    s.block(-7.406,-1.703,-6.923,-1.091,z,3.579);
    s.part(g,m=>{
      const deck=(mat,h,depth)=>{
        const a=[-10.934,-1.384,h],b=[face(-1.384),-1.384,h];
        const d=[-10.934,17.402,h],e=[face(17.402),17.402,h];
        const up=p=>[p[0],p[1],h+depth];
        m.quad(mat,up(a),up(b),up(e),up(d));
        m.quad(mat,a,d,e,b);
        m.quad(mat,b,e,up(e),up(b));
      };
      deck(floor,3.813,.287);
      deck('e8e9e5',7.456,.483);
      // The opening towards the upper street lobby goes through the
      // original west facade. A sill and rail retain the separate floor.
      for(const [lo,hi] of [[-1.43,4.491],[8.294,17.44]]){
        m.box(wall,-10.795,(lo+hi)/2,z,.257,hi-lo,3.459);
        m.box(skirt,-10.662,(lo+hi)/2,z,.058,hi-lo,.127);
      }
      m.box(wall,-10.794,6.392,z,.256,3.815,.739);
      m.box(wood,-10.792,6.392,z+.724,.436,3.917,.087);
      m.box(trim,-10.793,6.392,z+2.771,.276,3.882,.729);
      F.glazing(m,-10.797,6.391,z+.795,3.81,2.007,4,-H,.443);
      m.box(wall,-8.148,17.277,z,5.638,.285,3.481);
      m.box(skirt,-8.198,17.103,z,5.501,.089,.176);
      m.box(wood,-8.339,17.066,z+1.287,3.814,.081,.128);
      m.box('panel:d0b589',-8.339,17.089,z+.164,3.812,.089,3.172);
      m.sign('westWay',-8.339,17.014,z+1.438,2.811,.812);
      m.box('stone:bec0ba',-10.413,8.046,z,.152,18.317,.006);
      for(let i=0;i<6;i++){
        const y=-1.37+(i+.5)*dy;
        F.light(m,-9.616,y,7.394,.162,2.781);
        F.light(m,face(y)-.796,y,7.394,.116,2.803,angle);
        const seam=face(y-dy*.5)-.17;
        m.box('cfcfc9',(-10.715+seam)/2,y-dy*.5,7.439,10.715+seam,.033,.053);
      }
    });
    curtainWall(s,g);
  }
  function build(s){
    const atlas=s.teachingAtlas;
    art.plaque(atlas,'westWay','西廊休读区','WEST GALLERY','W','276c71',312,88);
    art.plaque(atlas,'backWay','影像墙 ・ 楼梯','GALLERY  /  STAIRS','→','922832',312,88);
    const turnZone=s.rooms.westTurn=s.zone([-10.714,-7.104,5.134,-1.406],z,
      {atlas,light:.794,opening:[0,1,-4.22,1.074],span:[-4.378,6.66,z+.819,z+3.259]});
    const g=s.rooms.west=s.zone([-10.72,-1.414,-5.501,17.25],z,
      {atlas,light:.713,opening:[c,sin(angle),face(0)*c,1.312],span:[-1.482,17.241,z+.402,z+3.322]});
    turn(s,turnZone);
    passage(s,g);
    upperGlass(s);
    api.westReading.furnish(s,g,turnZone);
  }
  api.westGallery={cuts,build,cover:[
    [-11.143,-7.271,5.176,-4.198,7.937],[-11.197,-4.31,-7.12,-1.255,7.95],
    [-13.104,-1.476,face(0)+.193,17.543,11.939,0,0,-slope]
  ]};
})();
