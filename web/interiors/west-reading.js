// Reading seats on the west return of the courtyard. The movable centre
// pane rides on the inner track. The rail always retains its collision.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,study}=api;
  const {sin,cos,PI}=Math,z=4.1,H=PI/2;
  const silver='metal:b8c0c2',ink='metal:39454b',wood='oak:c7804e',dye='fabric:265274';
  function sash(s,g,pose,w){
    const [x,y,base,a]=pose,c=cos(a),sn=sin(a);
    const ax=x-.432*c,ay=y-.432*sn;
    const vent=s.vent={x:ax,y:ay,z:base,target:0,t:0,open:0,air:0};
    const slider=[...pose],travel=w-.043;
    s.part(g,m=>{
      const pane='rainGlass:a6cddb';
      for(const d of [-1,1]){
        m.face(pane,0,d*w,.391,w,2.164,H);
        m.box(silver,-.066,0,d<0?1.153:2.536,.064,3*w,.057);
        m.box(ink,-.097,0,d<0?1.179:2.562,.034,3*w,.013);
        m.box(silver,-.112,d*1.291,1.194,.059,.11,.079);
      }
      m.face(pane,0,0,2.56,3*w,.783,H);
      m.face(pane,0,0,.392,w,.791,H);
      for(let k=-3;k<=3;k++){
        m.box('d9e6dd',-.018,k*.301,1.354,.009,.071,.022);
      }
    },[pose]);
    s.part(g,m=>{
      m.face('rainGlass:b8d8e8',-.112,0,1.18,w-.043,1.371,H);
      for(const d of [-1,1]){
        m.box(ink,-.108,d*(w-.05)*.5,1.179,.052,.059,1.373);
        m.box(ink,-.108,0,d<0?1.179:2.505,.057,w,.046);
        m.box(silver,-.143,d*(w-.05)*.5,1.194,.019,.021,1.316);
      }
      const u=-w/2+.034;
      m.box('metal:59606b',-.154,u,1.286,.039,.058,.452);
      for(const h of [1.352,1.678])m.rod(silver,[-.159,u,h],[-.239,u,h],.021,9);
      m.post('metal:e6c395',-.238,u,1.345,.024,.344,10);
      // An arrow engraved on the latch points along its track.
      for(const d of [-1,1])m.rod('eac986',[-.176,u-.019,1.711+d*.012],[-.176,u+.019,1.711],.0027,5);
    },[slider]);
    const knob=[0,0];
    const action=s.action({x:ax,y:ay,z:base+1.509,r:1.734,hands:true,aimed:true,facing:.44,
      focus:knob,priority:.247,label:()=>vent.target?'关上西廊窗':'推开西廊窗',run:()=>{
        vent.target=1-vent.target;
        s.manager.audio?.sash?.(vent.target);
      }});
    function place(){
      const d=vent.open*travel;
      slider[0]=x-d*sn;slider[1]=y+d*c;
      const u=d-w*.5+.034;
      knob[0]=x-.248*c-u*sn;knob[1]=y-.248*sn+u*c;
      action.x=ax-u*sn;action.y=ay+u*c;
    }
    place();
    s.update((dt,p)=>{
      if(vent.t!==vent.target){
        const step=s.manager.reducedMotion?1:dt/.664;
        vent.t=vent.target?Math.min(1,vent.t+step):Math.max(0,vent.t-step);
        vent.open=vent.t*vent.t*(3-2*vent.t);
        place();
      }
      // Only the occupied floor near the window mixes in the courtyard.
      const near=!!p&&Math.abs(p.z-base)<.92&&p.x<=x&&p.x>-10.79;
      const d=near?Math.hypot(p.x-ax,p.y-ay):Infinity;
      const range=Math.max(0,d-.526);
      vent.air=vent.open*Math.max(0,1-range/6)/(1+.798*range*range);
    });
  }
  // The glass front and the exposures share the courtyard's atlas.
  function prints(s,g){
    const xs=[3.262,.534,-2.194,-4.922,-7.65];
    s.part({...g,atlas:s.atlas},m=>{
      for(const [i,x] of xs.entries()){
        const left=(i*3+1)%8*2;
        m.slab('metal:b8ac9c',x,-6.969,z+.941,2.049,.077,1.186,.029);
        m.box('paper:f4f0e5',x,-6.914,z+.961,2.005,.052,1.145);
        for(const d of [-1,1]){
          const u=x+d*.467;
          m.box('504c45',u,-6.883,z+1.067,.869,.014,.936);
          m.sign('memory'+(left+Number(d>0)),u,-6.874,z+1.079,.848,.913,PI);
          m.face('glass:e7ebe4',u,-6.854,z+1.068,.866,.933,PI);
        }
        m.box(wood,x,-6.918,z+.817,2.118,.221,.079);
        m.box('metal:696d69',x,-6.756,z+2.51,1.564,.16,.083);
        for(const k of [-.659,.659])m.box(ink,x+k,-6.879,z+2.505,.037,.286,.087);
        m.box('light:fff4dd',x,-6.767,z+2.503,1.486,.081,.013);
      }
    },null,32);
    for(const x of xs)s.solid(x,-6.914,2.119,.21,z+.797,1.774);
    s.part(g,m=>{
      for(let j=0;j<13;j++){
        const x=4.976-j*1.139;
        m.box('stone:c5bcb1',x,-7.023,z+.067,.012,.022,3.271);
        m.box('stone:b3afa8',x,-5.768,7.468,.017,2.341,.022);
        m.box('stone:e6e4de',x,-6.813,7.272,.116,.441,.21);
      }
      m.box('panel:d4b898',-10.603,-4.471,z+.076,.088,4.793,3.243);
      m.box(wood,-10.502,-4.541,z+1.202,.143,4.8,.103);
      m.sign('westWay',-10.546,-5.484,z+1.463,2.111,.614,H);
    });
  }
  function cabinet(m){
    m.contact(0,0,0,1.001,1.586,.756);
    for(const d of [-1,1])for(const k of [-1,1])m.post(ink,d*.186,k*.47,0,.023,.126,6);
    m.box('oak:966545',-.192,0,.112,.081,1.084,.648);
    for(const d of [-1,1])m.box(wood,0,d*.519,.096,.478,.056,.673);
    for(const h of [.118,.413,.714])m.slab('oak:dbb384',0,0,h,.489,1.114,.056,.016);
    const shades=['994836','315463','dedbc9','616c54','543731','9d7b50'];
    for(let i=0;i<11;i++){
      const y=-.428+i*.056,h=.154+(i*3%5)*.015;
      m.box(shades[i%6],.038,y,.474,.236,.054,h);
      m.box('dbd5bd',.159,y,.508,.008,.035,.024);
    }
    for(const d of [-1,1]){
      m.slab(dye,.023,d*.224,.173,.354,.413,.202,.023);
      m.box('metal:baae9f',.201,d*.224,.245,.017,.13,.048);
      m.box('ece4d2',.212,d*.224,.254,.003,.106,.025);
    }
  }
  function teaTable(m){
    m.contact(0,0,0,1.246,1.32,.729);
    m.post(ink,0,0,.002,.228,.032,18);
    m.post(silver,0,0,.031,.041,.478,12);
    m.post('oak:bb955f',0,0,.466,.332,.073,22);
    m.post('marble:eeeae4',0,0,.517,.336,.031,22);
  }
  function furnish(s,g,corridor){
    prints(s,corridor);
    const L=api.lounge;
    const a=[-10.064,1.417,z],b=[-10.054,12.444,z];
    const chairs=[[-9.772,16.373,z,-.763],[-7.483,16.332,z,PI+.748]];
    const drinks=[[-9.64,14.225,z],[-8.704,16.183,z],[-9.725,3.422,z]];
    const seat=(x,y,yaw,n,rot=-.091)=>{
      const t=s.seat({id:'西廊 '+n,x,y,z,yaw,pitch:rot,eye:1.161,reach:2.1,room:'west',
        label:'坐下休息',message:'西廊　推开窗可以听见中庭的声音',
        rest(dt){
          const stats=s.manager.state.world?.stats;
          if(stats)stats.energy=Math.min(100,stats.energy+1.05*dt);
        }});
      return t;
    };
    const spots=s.westSeats=[];
    for(const [i,[x,y]] of [a,b].entries()){
      s.solid(x,y,.913,2.098,z,.88);
      s.part(g,m=>L.sofa(m,i===1),[[x,y,z]],53);
      for(const d of [-1,1])spots.push(seat(x+.088,y+.441*d,H,spots.length+1));
    }
    s.part(g,L.egg,chairs,45);
    for(const [x,y,,ang] of chairs){
      s.solid(x,y,.932,.954,z,.859);
      for(const t of [-.228,0,.228]){
        const back=-.396+.106*Math.abs(t);
        s.solid(x+back*cos(ang)-t*sin(ang),y+back*sin(ang)+t*cos(ang),.148,.226,z+.849,.289);
      }
      spots.push(seat(x,y,H-ang,spots.length+1,-.172));
    }
    s.part(g,teaTable,drinks,43);
    for(const [x,y] of drinks)s.solid(x,y,.67,.67,z,.543);
    const units=[[-10.269,9.739,z],[-10.262,-.342,z]];
    s.part(g,cabinet,units,41);
    for(const [x,y] of units)s.solid(x,y,.485,1.127,z,.791);
    s.part(g,study.mug,[[-8.78,16.271,z+.548,H],[-9.662,3.468,z+.548,-.42]],19);
    s.part({...g,atlas:s.atlas},study.notebook,[[-9.593,14.228,z+.548,.541]],22);
    const pots=[[-10.154,10.816,z],[-6.468,16.461,z,.71],[-10.111,-1.751,z,1.64],
      [-10.245,9.668,z+.77,.53,.478],[-10.254,-.277,z+.77,1,.432]];
    s.part(g,F.pot,pots,49);
    for(const [x,y] of pots.slice(0,3))s.solid(x,y,.523,.51,z,1.571);
    s.part(g,m=>{
      for(const [x,y] of [a,b]){
        m.box('panel:d5b992',-10.593,y,z+.102,.119,2.679,2.332);
        m.box('metal:b89a66',-10.513,y,z+2.388,.146,2.715,.093);
        m.box('light:fff2cd',-10.468,y,z+2.381,.067,2.643,.016);
        for(let k=0;k<4;k++)m.box('oak:b1916e',-10.521,y+(k-1.5)*.592,z+.106,.036,.018,2.274);
      }
      // A quiet line of coat hooks and a lower oak skirting by the street light.
      for(const y of [3.6,8.989,14.36]){
        m.box(wood,-10.612,y,z+1.643,.091,.923,.152);
        for(let j=-1;j<=1;j++){
          const v=y+j*.298;
          m.rod(silver,[-10.58,v,1.666+z],[-10.507,v,1.735+z],.016,7);
          m.post(silver,-10.509,v,1.722+z,.021,.038,8);
        }
      }
      m.box('panel:ba956c',-10.659,6.441,z+.103,.071,3.797,.61);
      for(let i=0;i<21;i++){
        const y=4.662+i*.176;
        m.box('oak:c49569',-10.607,y,z+.093,.054,.079,.615);
      }
    });
  }
  function students(s){
    const {person,sit,leaveDesk,takeDesk,route,wait}=api.people,t=s.westSeats;
    const visitor=person(s,{variant:4,lap:true,asked:-10,color:'#8b4a38',pace:1.197});
    const friend=person(s,{variant:0,lap:true,asked:-10,color:'#4b756a'});
    sit(s,friend,t[3],Infinity);
    sit(s,visitor,t[0],19);
    // Both students use the same supported laptop and key positions as the
    // companion downstairs. Close its lid before rising and keep it in hand.
    const zone={...s.rooms.west,atlas:s.atlas};
    const work=api.lounge.portable(s,zone,t[3]),pc=api.lounge.portable(s,zone,t[0]);
    friend.animate=()=>work.sync({person:friend,fold:0,rise:0});
    visitor.animate=()=>{
      const down=!!visitor.seat,move=visitor.deskMove,up=visitor.phase==='rising';
      const progress=move?Math.min(1,move.t/1.088):0;
      const rise=move?(up?progress:1-progress):Number(!down);
      const fold=!down||move?1:Math.min(1,Math.max(0,1-Math.min(visitor.timer,visitor.duration-visitor.timer)/1.214));
      pc.sync({person:visitor,phase:move?(up?'rise':'lower'):'',rise,fold,end:visitor.transfer,
        lap:down});
    };
    s.westReader=visitor;
    let atNorth=false;
    function settle(){
      const spot=t[atNorth?2:0];
      if(!takeDesk(s,visitor,spot,atNorth?47:41)){
        // Someone took the expected seat. No teleporting or displacing them.
        wait(visitor,3.904,returnToGlass);
      }
    }
    function returnToGlass(){
      const sign=atNorth?-1:1;
      const y=atNorth?11.044:2.972;
      route(visitor,[[-8.195,y],[-7.57+.46*(+atNorth),y+.422*sign]],()=>{
        wait(visitor,7.805,()=>{
          atNorth=!atNorth;
          route(visitor,[[-8.235,y],[-8.348,t[atNorth?2:0].y],[-9.061,t[atNorth?2:0].y]],settle);
        });
      });
    }
    visitor.leave=()=>{
      leaveDesk(s,visitor,{x:-9.049,y:visitor.seat.y,yaw:H},returnToGlass);
    };
  }
  api.westReading={furnish,students,sash};
})();
