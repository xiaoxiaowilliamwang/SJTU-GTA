// Oiled ash print, sledge chairs and the changing strip of belongings
// between four place settings in the first dining hall.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {sin,cos,PI,sqrt,abs,max}=Math;
  const steel='metal:9d9fa2',top=.784;
  function diningSet(m,v){
    const legs=v.leg||'metal:514f4b';
    m.slab('metal:747775',0,0,.68,1.687,.896,.071,.039);
    m.slab('oak:9c836c',0,0,.731,1.9,1.09,.049,.024);
    m.slab(v.table||'ash:c6b5a5',0,0,.775,1.902,1.095,.009,.024);
    for(const sign of [-1,1]){
      for(const y of [-.376,.376]){
        const x=.751*sign;
        m.rod(legs,[x,y,.021],[x-.138*sign,y*.91,.717],.031,8,.026);
        m.post('rubber:323637',x,y,.001,.034,.028,9);
        m.contact(x,y,.013,.247,.207,.64);
      }
      m.rod(legs,[sign*.617,-.4,.716],[sign*.617,.4,.716],.027,8);
    }
    m.contact(0,0,.011,2.985,1.87,.36);
  }
  function chair(m,tint){
    const p=(u,h,k)=>[u,-.223-.081*h+.91*u*u+k,.483+.381*h-.461*u*u*h];
    const edge=.233,depth=.0105;
    const mat='oak:c7a881';
    // The handhold is an actual rounded opening through the laminated shell.
    const span=[-edge,-.21,-.167,-.12,-.071,-.068,-.063,-.058,-.051,0,
                 .051,.058,.063,.068,.071,.12,.167,.21,edge];
    const cap=u=>sqrt(max(0,.020**2-max(0,abs(u)-.051)**2))/.381;
    function panel(a,b,lo,hi){
      const A=p(a,lo(a),depth),B=p(b,lo(b),depth),C=p(b,hi(b),depth),D=p(a,hi(a),depth);
      const E=p(a,lo(a),-depth),F=p(b,lo(b),-depth),G=p(b,hi(b),-depth),H=p(a,hi(a),-depth);
      m.quad(tint,B,A,D,C);m.quad(tint,E,F,G,H);
      m.quad(mat,A,B,F,E);m.quad(mat,D,H,G,C);
      if(a===-edge)m.quad(mat,A,E,H,D);
      if(b===edge)m.quad(mat,F,B,C,G);
    }
    const bottom=()=>0,upper=u=>abs(u)>.219?.978:1;
    for(let i=1;i<span.length;i++){
      const a=span[i-1],b=span[i];
      if(a>=-.071&&b<=.071){
        panel(a,b,bottom,u=>.742-cap(u));
        panel(a,b,u=>.742+cap(u),upper);
      }else panel(a,b,bottom,upper);
    }
    m.slab(mat,0,.017,.437,.466,.472,.022,.061);
    m.slab(tint,0,.019,.455,.467,.471,.019,.061);
    m.slab(tint,0,-.183,.471,.455,.09,.022,.027);
    for(const d of [-1,1]){
      const points=[[.209*d,.191,.021],[.196*d,-.19,.021],[.196*d,-.204,.046],
        [.17*d,-.206,.424],[.178*d,.178,.42],[.198*d,.214,.39],[.209*d,.191,.021]];
      for(let i=1;i<points.length;i++)m.rod(steel,points[i-1],points[i],.0098,8);
      m.rod(steel,[.171*d,-.206,.416],p(.184*d,0,-.019),.0095,8);
      m.rod(steel,p(.184*d,0,-.019),p(.184*d,.627,-.019),.0095,8);
      for(const h of [.12,.526])m.rod(steel,p(.184*d,h,-.013),p(.184*d,h,.013),.006);
      for(const j of [-1,1]){
        m.slab('rubber:393833',.202*d,j*.16,.001,.028,.061,.024,.007);
        m.contact(.202*d,j*.16,.012,.143,.149,.633);
      }
    }
    m.contact(0,0,.012,.894,1.062,.277);
  }
  function tabletop(s,z,tables,groups){
    const v=s.cafe.venue;
    s.part(z,m=>diningSet(m,v),tables,42);
    groups.forEach((chairs,i)=>s.part(z,m=>chair(m,v.chairs[i]),chairs,31));
    s.atlas.add('clearPlate',309,121,(c,w,h)=>{
      background(c,w,h,'b2332f');
      c.lineWidth=2;c.strokeStyle='#f0d0a3';c.strokeRect(6,6,w-12,h-12);
      text(c,'珍 惜 粮 食',w/2,46,39,'fffaf1',750,'center');
      text(c,'按需取餐   ·   餐后还盘',w/2,89,18,'f9ebbf',630,'center');
    });
    // Nothing here overlaps the 512 mm trays, including on a full table.
    const cards=[],tissues=[],bottles=[],phones=[];
    for(const [i,[x,y,h]] of tables.entries()){
      const base=h+top;
      if(i%3!==1)cards.push([x+.021,y+.018,base,.096*sin(i)]);
      if(i%3===1)tissues.push([x-.031,y+.013,base,-.078*cos(i)]);
      if([0,2,3,5,7,10].includes(i))bottles.push([x+.131,y+.248+.05*sin(i),base,i*.813]);
      if([0,3,5,8,10].includes(i))phones.push([x-.119,y-.23-.08*cos(i),base,.17*cos(2*i)]);
    }
    s.part(z,m=>{
      m.contact(0,0,0,.442,.205,.65);
      const uv=m.atlas.uv('clearPlate');
      for(const side of [-1,1]){
        const X=.126*side,Y=.049*side,K=.001*side;
        m.quad('print:ffffff',[X,Y,0],[-X,Y,0],[-X,0,.086],[X,0,.086],uv);
        m.quad('paper:efebd9',[-X,Y-K,0],[X,Y-K,0],[X,-K,.086],[-X,-K,.086]);
        m.contact(0,Y,-.001,.377,.031,.68);
      }
      m.box('paper:e7ddd0',0,0,0,.251,.097,.001);
    },cards,13);
    s.part(z,m=>{
      m.contact(0,0,-.001,.339,.248,.66);
      m.contact(0,0,0,.441,.304,.396);
      m.slab('525049',0,0,0,.202,.131,.092,.018);
      m.slab('oak:ccab7d',0,0,.087,.205,.134,.012,.017);
      m.slab('383630',0,0,.097,.151,.033,.004,.015);
      for(let j=0;j<10;j++){
        const p=(i,h,k)=>[-.063+.0126*i+.009*h*sin(i*.9),
          .006*sin(i*2.92)+h*.014*cos(i*1.2)+k,.1+h*(.054+.009*sin(i*3.47))];
        m.quad('paper:fffdf8',p(j,0,0),p(j+1,0,0),p(j+1,1,0),p(j,1,0));
        m.quad('paper:e2e1dd',p(j+1,0,.001),p(j,0,.001),p(j,1,.001),p(j+1,1,.001));
      }
    },tissues,17);
    s.part(z,m=>{
      m.contact(0,0,-.001,.14,.12,.68);
      m.contact(.012,.021,0,.179,.213,.33);
      m.post('99afb3',0,0,0,.032,.152,14);
      m.post('b7c7cc',0,0,.152,.032,.032,14,.014);
      for(let i=0;i<8;i++)m.post('cadae1',0,0,.016+i*.016,.033,.004,14,.032);
      m.post('d4e3d4',0,0,.062,.0335,.057,14);
      m.post('286560',0,0,.067,.034,.033,14);
      m.post('cf393a',0,0,.183,.016,.021,12);
      m.post('d25b56',0,0,.2,.0164,.004,12,.015);
    },bottles,12);
    s.part(z,m=>{
      m.contact(0,0,-.001,.146,.234,.53);
      m.slab('metal:8a8171',0,0,.0003,.077,.155,.009,.009);
      m.slab('141c22',0,0,.008,.076,.154,.002,.008);
      m.slab('213039',0,0,.01,.069,.141,.001,.006);
      m.slab('060c11',0,.062,.011,.023,.005,.001,.002);
    },phones,7);
  }
  api.diningTables=tabletop;
})();
