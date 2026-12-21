// Four refrigerated bays, two independent pairs of bypass doors.
// All positions are relative to the front of the case and the shop floor.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {sin,cos}=Math;
  const trim='metal:3d4643',pale='metal:a7b7b4',dark='metal:263636';
  const y=9.569,step=.288,bay=1.731;
  function frame(m){
    m.box('perforated:dbe5df',0,.822,.121,6.919,.186,2.218);
    m.box(dark,0,.383,0,6.991,.906,.222);
    m.box('perforated:87958f',0,-.08,.046,6.859,.026,.131);
    m.box(pale,0,-.084,.186,6.994,.036,.019);
    m.box('metal:c1c5bd',0,.362,1.995,6.994,.956,.367);
    m.box('15544f',0,-.111,2.013,6.942,.092,.339);
    for(const x of [-2.231,0,2.231])m.sign('juiceTag',x,-.162,2.041,1.681,.269,0,true);
    for(let i=-2;i<=2;i++){
      const x=bay*i;
      m.box(trim,x,.446,.2,.059,.621,1.795);
      for(const d of [-1,1]){
        m.box('lit:f1fffe',x+d*.032,.155,.258,.007,.031,1.704);
        m.box('metal:a2b2a7',x+d*.036,.681,.233,.012,.057,1.751);
      }
      if(Math.abs(i)===2||!i)m.box(dark,x,.038,.205,.026,.201,1.793);
    }
    for(const h of [.208,1.976]){
      m.box(trim,0,.022,h,6.943,.191,.016);
      for(const t of [-.018,.078]){
        m.box('metal:969e97',0,t,h<1?.223:1.969,6.929,.043,.008);
        m.box('rubber:151e1e',0,t,h<1?.227:1.965,6.925,.012,.005);
      }
    }
    m.contact(0,0,.01,8.482,2.026,.525);
  }
  function glass(m,side,back){
    // The rear slider uses an inset pull. A projecting handle there
    // would pass directly through the other pane halfway along the track.
    const u=-side*.781;
    m.face('glass:a5cfd2',0,0,.257,1.648,1.683);
    for(const k of [-1,1]){
      m.box(dark,k*.827,0,.233,.046,.053,1.731);
      m.box('metal:74817e',k*.84,-.027,.233,.012,.005,1.731);
      m.box('rubber:111b22',k*.804,-.002,.248,.008,.022,1.698);
    }
    for(const t of [.233,1.929])m.box(trim,0,0,t,1.61,.046,.035);
    if(back){
      m.slab(trim,u,-.008,.923,.064,.044,.437,.012);
      m.box('rubber:151c1c',u,-.031,.943,.046,.004,.397);
      m.box(pale,u-side*.019,-.035,.956,.012,.009,.371);
    }else{
      m.box(trim,u,-.007,.86,.063,.025,.587);
      m.post(trim,u,-.091,.842,.017,.623,12);
      for(const h of [.879,1.424]){
        m.rod(pale,[u,-.02,h],[u,-.09,h],.014,10);
        m.post(pale,u,-.091,h-.013,.018,.028,12);
      }
    }
  }
  function decks(m,id){
    // Mount the inventory card behind the moving glass on the shelf nose.
    m.slab(trim,0,.148,.873,.489,.031,.207,.009);
    m.sign('label'+id,0,.131,.881,.464,.19,0,true);
    for(let i=0;i<6;i++){
      const h=.235+i*step;
      m.box('dae3da',0,.429,h,1.657,.527,.045);
      m.box('metal:8b9997',0,.162,h+.003,1.66,.023,.049);
      m.box('metal:e1ecde',0,.146,h+.048,1.662,.022,.009);
      m.box(i===3?'e3a136':'metal:f4f0e9',0,.144,h-.013,1.658,.025,.064);
      for(const u of [-.577,-.274,.274,.577]){
        if(i===3&&Math.abs(u)<.3)continue;
        m.sign('chill'+id,u,.129,h-.005,.188,.048);
      }
      if(i===3)m.sign('grabChilled',0,.129,h-.005,.339,.048);
      for(const k of [-1,1])
        m.box(pale,k*.815,.421,h+.045,.012,.511,.049);
      const top=h+step;
      m.box(trim,0,.202,top-.018,1.623,.046,.018);
      m.box('lit:f2ffff',0,.196,top-.022,1.587,.032,.007);
    }
    for(const k of [-1,1]){
      m.box('metal:c3c7bd',k*.396,.417,1.144,.012,.478,.14);
      m.box('metal:e2b259',k*.396,.182,1.145,.016,.021,.14);
    }
  }
  function fill(s,z,b,j,id,x){
    const q=s.market,front=[[],[],[]],deep=[];
    // Leave headroom for the per-deck lighting. The six articles in
    // the centre run are live stock, in front of the refill trays.
    const size=[1.292,1.075,1.466,1.097][j];
    const pitch=.1275;
    for(const k of [0,5,1,4,2,3]){
      q.stock[id].push([x+(k-2.5)*pitch,y+.238,b+1.144,.029*sin(k*4.89),size]);
    }
    for(let r=0;r<6;r++)for(let row=0;row<4;row++){
      const count=r===3||j===0||j===2?12:16;
      const gap=r===3?pitch:1.558/count;
      for(let k=0;k<count;k++){
        const center=gap*(k-(count-1)*.5);
        const u=center+(r===3?.02*Math.sign(center):0);
        if(r===3&&Math.abs(u)<.39)continue;
        const hash=k*31+row*27+r*7+j*51;
        if((hash%43===1&&row===0)||(row>0&&hash%13===4))continue;
        const d=.24+row*.124+.005*sin(hash*1.373);
        const a=(j===0?.057:.139)*cos(hash*1.56);
        const scale=size*(r===3?1:.984+.021*sin(hash*.24));
        const at=[x+u+.0014*cos(hash*3.44),y+d,b+.28+r*step,a,scale];
        const run=Math.floor(k*3/count);
        const edition=r===3?0:(run+r+j+Math.floor(r/3))%3;
        (row?deep:front[edition]).push(at);
      }
    }
    front.forEach((poses,index)=>api.groceries.display(s,z,id,poses,16,false,index));
    api.groceries.reserve(s,z,id,deep);
  }
  api.marketChiller=function(s,z,b){
    const q=s.market;
    z.cooler=[bay*2,y+.196,b+.28,step];
    s.solid(0,10.033,6.917,1.003,b,2.311);
    s.part(z,frame,[[0,y,b]]);
    const bays=['milk','water','redbull','tea'],rails=[];
    for(const [j,id] of bays.entries()){
      const d=j<2?-1:1,x=(j-1.5)*bay,outer=j===0||j===3;
      const side=outer?-d:d;
      const door=[x,y+(outer?.078:-.018),b];
      // A pair shares a rail. Do not slide glass through the employee
      // while stock is being replaced. Remember a nearby customer's turn.
      const shutter={door,t:0,open:false,pending:false,
        get busy(){return q.clerk?.job===id&&q.clerk.phase==='waiting'},
        slide(){
          const other=rails[j^1];
          if(other.busy){shutter.pending=true;return}
          other.open=other.pending=false;
          shutter.open=true;shutter.pending=false;
        }
      };
      rails.push(shutter);
      q.pickups.push({id,x,y:y-.224,z:b+1.211,shutter});
      s.part(z,m=>glass(m,side,outer),[door],25).moving=true;
      s.part(z,m=>decks(m,id),[[x,y,b]]);
      fill(s,z,b,j,id,x);
      s.update((dt,p)=>{
        const near=Math.hypot(x-p.x,y-p.y)<=2.389;
        if(!near&&!shutter.busy)shutter.open=shutter.pending=false;
        else if(shutter.pending&&!rails[j^1].busy)shutter.slide();
        const open=shutter.open&&rails[j^1].t===0;
        shutter.t=Math.max(0,Math.min(1,shutter.t+(open?1:-1)*dt*2.544));
        door[0]=x+side*1.676*shutter.t*shutter.t*(3-2*shutter.t);
      });
    }
  };
})();
