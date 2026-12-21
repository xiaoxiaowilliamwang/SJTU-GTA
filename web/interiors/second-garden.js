// Enclosed roof garden above the middle light well. The original tile
// still supplies the pitched roof and the two side wings.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI,sin,cos,min,max,hypot}=Math,H=PI/2;
  const charcoal='metal:323d40',cap='metal:696c66',bronze='metal:a7895d';
  const centreY=11.83,apex=3.047,span=1.915,openAngle=1.236,closedAngle=.146;
  const radius=span*sin(openAngle);
  // The tip of each rib describes an arc of constant length about the
  // hub. All triangles are computed in the parasol's own coordinates.
  function shade(m){
    const tip=apex-span*cos(openAngle),hub=[0,0,apex];
    for(let i=0;i<10;i++){
      const a=i*PI/5,d=a+PI/5;
      const p=(a,k=1,h=0)=>[radius*k*cos(a),radius*k*sin(a),apex+(tip-apex)*k+h];
      const u=p(a),v=p(d),w=p((a+d)/2,.932,-.061);
      const cover='fabric:'+(i%2?'eee8d6':'dfdfce');
      m.tri(cover,hub,u,w);m.tri(cover,hub,w,v);
      m.quad('fabric:cacabc',u,p(a,1,-.073),p((a+d)/2,.932,-.127),w);
      m.quad('fabric:cacabc',w,p((a+d)/2,.932,-.127),p(d,1,-.073),v);
      m.rod(cap,[0,0,apex-.037],p(a,1,-.033),.014,7);
      m.rod('metal:818984',[0,0,apex-.263],p(a,.51,-.037),.011,6);
      m.rod('fabric:faf7e8',hub,p(a,1,.002),.008,6);
    }
  }
  function fold(step,data,template){
    const angle=openAngle-(openAngle-closedAngle)*step;
    const sx=sin(angle)/sin(openAngle),sz=cos(angle)/cos(openAngle);
    // The skirt is a sewn strip below the rib end, not an extension of
    // the rib. Keep its drop when closing so it misses the bowls.
    const edge=apex-span*cos(openAngle);
    for(let i=0;i<data.length;i+=12){
      const v=template[i+2],extra=min(0,v-edge);
      data[i]=template[i]*sx;data[i+1]=template[i+1]*sx;
      data[i+2]=apex+(v-extra-apex)*sz+extra;
      const a=template[i+3]/sx,d=template[i+4]/sx,c=template[i+5]/(v<edge-.002?1:sz),n=hypot(a,d,c)||1;
      data[i+3]=a/n;data[i+4]=d/n;data[i+5]=c/n;
    }
  }
  function furled(m){
    shade(m);
    for(const data of m.faces)fold(1,data,data);
  }
  function parasol(s,z,b,x,index){
    const h=s.second.shades[index]={x,y:centreY,want:1,pos:1,radius,step:0};
    const part=s.part(z,shade,[[x,centreY,b,0]],59);
    let template;
    part.moving=true;
    part.shape={
      radius:3.8,amount:()=>h.step,build:furled,
      deform(step,data){
        template??=data.slice();
        fold(step,data,template);
      }
    };
    h.action=s.action({x,y:centreY,z:b+1.332,r:1.928,facing:.57,precise:true,priority:.27,hands:true,
      label:()=>h.want?'收起遮阳伞':'撑开遮阳伞',
      run(){h.want=1-h.want;s.manager.audio?.switch?.()}});
    s.update(dt=>{
      if(h.pos===h.want)return;
      const inc=s.manager.reducedMotion?1:dt*1.07;
      h.pos=h.want?min(1,h.pos+inc):max(0,h.pos-inc);
      h.step=1-h.pos*h.pos*(3-2*h.pos);
      const a=openAngle-(openAngle-closedAngle)*h.step;
      h.radius=span*sin(a);
      const off=(s.site.shelters.count+index)*4;
      s.shelters.shape[off]=b+apex;
      s.shelters.shape[off+2]=h.radius*.95;
      s.revision++;
    });
    // xy = pole position, z = current drip line, w = dry core on the
    // timber. Rain reaches a newly exposed board faster than it dries.
    const spans=s.deckSpans,at=index*4;
    spans.set([x,centreY,radius*.95,radius*.95],at);
    const glow=[x,centreY,b,0,1,true];
    const lamp=h.lamp={on:true,power:1,label:()=>lamp.on?'关掉伞下桌灯':'打开伞下桌灯',
      run(){lamp.on=!lamp.on;s.manager.audio?.switch?.()}};
    s.part(z,m=>{
      m.post(cap,0,0,.918,.058,.015,18,.081);
      m.post('glaze:a8a595',0,0,.933,.081,.065,18,.068);
      m.post(bronze,0,0,.998,.079,.012,18,.076);
      m.post(charcoal,0,0,1.01,.074,.019,18,.046);
      for(let j=0;j<4;j++){
        const a=j*H;
        m.box(charcoal,.079*cos(a),.079*sin(a),.93,.013,.008,.074,a);
        m.box('rubber:293232',.056*cos(a),.056*sin(a),.875,.032,.044,.027,a);
      }
    },[[x,centreY,b,0]],23);
    s.part(z,m=>m.post('lit:ffe3ad',0,0,.934,.082,.062,18,.069),[glow],28).moving=true;
    s.update(dt=>{
      if(lamp.power!==+lamp.on){
        const step=s.manager.reducedMotion?1:dt*6.5;
        lamp.power=lamp.on?min(1,lamp.power+step):max(0,lamp.power-step);
        s.deckLamps[index+1]=lamp.power;
        glow[5]=lamp.power>.37;
      }
      const edge=spans[at+2]=h.radius*.95;
      const before=spans[at+3];
      const rate=before>edge?3.76:.136;
      spans[at+3]=s.manager.state.rain?edge+(before-edge)*Math.exp(-dt*rate):edge;
    });
  }
  function pot(m){
    m.post('oak:74402d',0,0,0,.445,.239,20,.471);
    m.post('metal:4c4844',0,0,.042,.447,.038,20);
    m.post('metal:635347',0,0,.206,.473,.032,20);
    m.post('soil:422a20',0,0,.229,.425,.016,20);
    for(let j=0;j<31;j++){
      const a=2.397*j,x=.058*Math.sqrt(j)*cos(a),y=.058*Math.sqrt(j)*sin(a);
      F.leaf(m,[x,y,.237],a,.284,.084,.193+.147*cos(a*7),.166,j%3?'45692d':'6d883c');
      if(j%2)continue;
      const h=.561+.105*cos(j*2.7);
      m.rod('59774a',[x,y,.243],[x,y,h],.009,5);
      m.oval('leaf:'+(j%4?'cc624c':'e4ad47'),x,y,h,.064,.059,.061,0,6,4);
    }
    m.contact(0,0,.003,1.42,1.42,.47);
  }
  // A continuous reveal between the serving aisle and the light well.
  // Use the very same cut in the wall finishes on either side of the pane.
  const court={y:12.024,w:3.207,lo:1.094,hi:2.321,x:-7.047};
  api.secondCourtWall=(m,finish,x,y,z,w,d,h)=>{
    const {y:c,w:size,lo,hi}=court;
    const near=c-size/2,far=c+size/2,min=y-d/2,max=y+d/2;
    m.box(finish,x,y,z,w,d,lo);
    m.box(finish,x,y,z+hi,w,d,h-hi);
    m.box(finish,x,(min+near)*.5,z+lo,w,near-min,hi-lo);
    m.box(finish,x,(max+far)*.5,z+lo,w,max-far,hi-lo);
  };
  // A side-facing row. Three lights share the deep stone sill.
  api.secondCourtBay=b=>{
    const {x,y,w,lo,hi}=court;
    return [y,x,3.29,-1,w/2-.04,b+lo+.072,b+hi-.058,.14,b+lo,.909,w/6,0];
  };
  function skylight(s,z,b){
    const {x,y,w,lo,hi}=court;
    s.part(z,m=>{
      F.glazing(m,x,y,b+lo+.009,w-.021,hi-lo-.009,3,H,.318,'rainGlass:88a4aa');
      m.box('stone:d3c9b4',x,y,b+lo-.042,.428,w+.134,.052);
      m.box('metal:ada998',x+.211,y,b+lo-.063,.013,w+.118,.044);
      m.box('metal:c2bcb2',x,y,b+hi-.019,.274,w+.002,.025);
      for(const side of [-1,1]){
        m.box('stone:dbd4c4',x,y+side*w/2,b+lo,.268,.057,hi-lo);
        const u=y+side*.614;
        m.box(charcoal,x-.066,u,b+1.51,.046,.043,.087);
        m.rod(cap,[x-.082,u,b+1.532],[x-.123,u,b+1.532],.012,8);
        m.rod(cap,[x-.123,u,b+1.532],[x-.123,u+side*.125,b+1.533],.011,8);
      }
    });
  }
  // Ventilation louvres, sheet-metal flashing, drainage and the thin
  // recessed joints visible between the painted parapet panels.
  function parapets(m,b){
    const trim='metal:b5b4ad',light='metal:d2d3ce';
    for(const z of [.731,2.781,3.472]){
      m.box('b7b6ad',0,14.494,b+z,13.932,.009,.014);
      for(const d of [-1,1])m.box('b8b9b2',d*6.957,11.156,b+z,.01,6.644,.013);
    }
    for(const d of [-1,1]){
      const x=d*4.322;
      m.box('metal:888d89',x,14.486,b+1.626,.92,.037,.568);
      m.box('metal:69716e',x,14.46,b+1.657,.865,.025,.505);
      for(const v of [-1,1])m.box(trim,x+.441*v,14.453,b+1.637,.04,.067,.538);
      for(let i=0;i<12;i++){
        const z=b+1.663+.04*i;
        const bar=(side,t)=>[x+side*.426,14.453-t*.042,z+(1-t)*.044];
        m.quad('metal:c5c7c0',bar(-1,1),bar(1,1),bar(1,0),bar(-1,0));
      }
      m.box(light,x,14.44,b+2.154,.94,.121,.028);
      m.box(light,x,14.442,b+1.625,.92,.12,.021);
      const u=d*6.785;
      m.post('metal:afb3ae',u,14.366,b+.031,.048,3.359,11);
      m.rod(trim,[u,14.366,b+3.388],[u,14.514,b+3.494],.049,11);
      for(const h of [.174,1.298,2.819,3.355]){
        m.post('metal:979d99',u,14.366,b+h,.055,.036,11);
        m.box(trim,u,14.439,b+h,.034,.129,.032);
      }
      m.box('metal:a5a8a5',u,14.348,b+.003,.231,.208,.045);
      for(let j=-2;j<=2;j++)m.box(charcoal,u+j*.037,14.304,b+.048,.017,.071,.005);
      for(let i=0;i<4;i++){
        const j=d*(.592+1.845*i);
        m.box('metal:616765',j,14.611,b+3.579,.024,.342,.064);
      }
    }
  }
  function garden(s,z,b){
    skylight(s,z,b);
    const lamps=[[-6.79,9.037],[-1.789,14.374],[1.789,14.374],[6.79,9.037]];
    s.part(z,m=>{
      m.box('marble:a09a93',0,0,0,.214,.214,.112);
      m.post(charcoal,0,0,0,.044,1.943,12);
      m.post(cap,0,0,.119,.064,.034,12);
      for(const side of [-1,1]){
        m.box(charcoal,.076*side,0,1.261,.021,.104,1.38);
        m.box('lit:ffe9c7',.073*side,0,1.375,.024,.111,1.151);
      }
      m.box(charcoal,0,0,1.824,.117,.117,.79);
      m.box('lit:fff4d8',0,0,1.937,.126,.126,.54);
      m.box(charcoal,0,0,2.487,.149,.149,.048);
    },lamps.map(([x,y])=>[x,y,b]),40);
    for(const [x,y] of lamps){s.illuminate(x,y,b+2.201,5.016);s.solid(x,y,.219,.219,b,2.539)}
    for(const d of [-1,1])s.illuminate(4.156*d,7.986,b+2.625,4.754);
    s.part(z,pot,[[0,12.61,b],[-6.319,13.884,b],[6.319,13.884,b]],44);
    for(const [x,y] of [[0,12.61],[-6.319,13.884],[6.319,13.884]])s.solid(x,y,.91,.91,b,.613);
    s.part(z,m=>{
      parapets(m,b);
      m.box('deck:6f4e44',0,11.118,b-.183,14.22,6.947,.183);
      m.box('f6f3e9',0,14.611,b-.151,14.25,.231,3.736);
      m.box('metal:747875',0,14.611,b+3.578,14.437,.329,.059);
      m.box('b7b6b0',0,14.483,b+.164,14.031,.038,.028);
      for(const sign of [-1,1]){
        if(sign<0)api.secondCourtWall(m,'f5f1e4',-7.061,11.123,b,.204,7.041,3.568);
        else m.box('f5f1e4',7.061,11.123,b,.204,7.041,3.568);
        m.box('metal:777974',sign*7.061,11.123,b+3.566,.329,7.211,.062);
        m.box('stone:b3b2a9',sign*6.945,11.122,b,.051,6.931,.155);
        m.box('metal:575b56',sign*6.819,11.109,b,.199,6.889,.014);
        for(let i=0;i<56;i++)m.box('metal:222c2a',sign*6.818,7.82+.119*i,b+.014,.145,.026,.006);
      }
      for(const sign of [-1,1]){
        const x=sign*4.312;
        m.post(charcoal,x,centreY,b,.043,3.122,14);
        m.post(cap,x,centreY,b,.297,.059,20);
        m.post(bronze,x,centreY,b+3.126,.075,.094,12,.039);
        m.slab(cap,x,centreY,b+1.235,.11,.136,.248,.026);
        m.rod(bronze,[x,centreY-.059,b+1.394],[x+.113,centreY-.132,b+1.278],.018,9);
        m.post('rubber:353839',x+.113,centreY-.132,b+1.188,.032,.124,12);
      }
    });
    s.solid(0,14.57,14.256,.168,b,3.612);
    for(const d of [-1,1])s.solid(4.312*d,centreY,.13,.15,b,3.161);
    s.second.shades=[];
    // Keep dynamic rain volumes local to this visit. Leaving the building
    // releases the buffers and never changes the shared campus registry.
    const sh=s.site.shelters;
    s.shelters={count:sh.count+2,bounds:new Float32Array([...sh.bounds,-4.312,centreY,0,0,4.312,centreY,0,0]),
      shape:new Float32Array([...sh.shape,b+apex,0,radius*.95,0,b+apex,0,radius*.95,0])};
    s.deckSpans=new Float32Array(8);
    s.deckLamps=new Float32Array([b+.976,1,1,1]);
    z.tableLight=(x,y)=>{
      const i=x<0?0:1;
      const dx=x-s.second.shades[i].x,dy=y-centreY;
      return s.deckLamps[i+1]*max(0,1-.471*(dx*dx+dy*dy));
    };
    parasol(s,z,b,-4.312,0);parasol(s,z,b,4.312,1);
    s.openAir=p=>p.z>b-.27&&p.y>7.67&&p.y<14.584&&Math.abs(p.x)<7.062;
    s.patioCover=p=>s.openAir(p)?min(...s.second.shades.map(h=>hypot(h.x-p.x,h.y-p.y)-h.radius*.95)):Infinity;
    s.wetLevel=p=>p.z>b-.27&&p.y>1.01&&Math.abs(p.x)<12.77?b:0;
  }
  api.secondGarden=(s,b,top)=>{
    const z=s.rooms.deck=s.zone([-7.07,7.644,7.07,14.585],b,{height:3.636,indoor:0,light:.118});
    const span=1.212,y=7.639;
    s.platform(-7.075,7.648,7.075,14.587,b);
    for(const side of [-1,1])s.solid(side*4.137,y,5.854,.159,b,3.682);
    s.second.terrace=s.door(z,'绿园露台',[[-span,y,span-.004,0,H],[span,y,span-.004,PI,-H]],b,F.glassDoor);
    s.part(z,m=>{
      for(const sign of [-1,1]){
        F.glazing(m,sign*4.134,y,b,5.838,2.484,4,0,.439,'rainGlass:a8c7c8');
        m.box(charcoal,sign*4.134,y,b+.157,5.839,.13,.085);
      }
      m.box('f6efdf',0,y,b+2.482,14.228,.192,top-b-2.482+.912);
      m.box(cap,0,y,top+.912,14.273,.291,.061);
      m.box('metal:9a9990',0,y,b+.004,2.409,.292,.014);
      m.box('metal:333c36',0,y,b+2.403,2.377,.212,.121);
      m.box(charcoal,0,y,b+2.063,1.664,.241,.453);
      m.sign('secondDeck',0,y-.122,b+2.084,1.609,.411);
      m.sign('greenIn',0,y+.122,b+2.084,1.609,.411,PI);
      for(const sign of [-1,1])m.box('light:ffdfaa',sign*4.156,y+.169,b+2.626,3.64,.121,.069);
    });
    garden(s,z,b);
  };
})();
