// The first-floor pan-fried bun window, upstairs self-service bowls and
// a separate cooked-to-order stall share only payment and the tray.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures,D=api.secondFood;
  const {sin,cos,abs}=Math;
  const flint='stone:575852',metal='metal:a8b0ab',ink='metal:283538';
  const x=-10.938,y=15.229;
  const red='a83b26',green='146158';
  const sets=[
    ['生煎铺','PAN-FRIED BUNS','01',red,'bunPork','bunGreen'],
    ['大众自选','TWO SMALL BOWLS','02',green,'eggGreens','chickenGreens','chickenEgg'],
    ['绿园餐厅','GARDEN KITCHEN','03','3f5242','lotusDumplings','kimchiRice']
  ];
  function title(s,i){
    const {items}=WorldConfig;
    const [label,sub,num,color,...menu]=sets[i],key='flavour'+i;
    const {background,text}=api.art;
    s.atlas.add(key,858,196,(c,w,h)=>{
      background(c,w,h,color);c.fillStyle='#eaba64';c.fillRect(22,23,4,h-46);
      text(c,num,76,84,48,'f3cd8f',700,'center');
      text(c,label,137,76,56,'fff8e9',780,'left',244);
      text(c,sub,137,134,19,'fff2d2',580);
      c.fillStyle='#ffffff69';c.fillRect(406,30,2,h-60);
      for(const [j,id] of menu.entries()){
        const v=items[id],y=98+(j-(menu.length-1)/2)*(i===1?51:69);
        text(c,v.name,443,y,i===1?27:32,'fffbec',660);
        text(c,'¥'+v.price,w-53,y,32,'ffdb8b',820,'right');
      }
    });
    return key;
  }
  function display(s,at,key,read){
    const {background,text}=api.art;
    at.add(key,418,227,(c,w,h)=>{
      const [title,value,hint,tone]=read();
      background(c,w,h,'102b2c');
      c.fillStyle='#'+(tone||'28625a');c.fillRect(0,0,w,57);
      text(c,title,22,29,24,'f6f3dd',675,'left',w-44);
      text(c,value,w*.5,115,41,'ffe395',745,'center',w-36);
      text(c,hint,w*.5,192,23,'edeedf',610,'center',w-28);
    });
    return ()=>at.repaint(key);
  }
  function card(m,key){
    m.slab(ink,0,.087,0,.432,.211,.039,.016);
    m.post(metal,0,.089,.039,.023,.21,12);
    m.slab(ink,0,.022,.111,.604,.064,.369,.017);
    m.sign(key,0,-.014,.136,.559,.304,0,true);
    m.box('light:bcee97',.212,-.012,.45,.055,.012,.006);
    m.box('metal:595b5e',.012,.24,0,.21,.175,.051);
    m.box('glass:528380',0,.221,.048,.147,.106,.008);
  }
  function caseWork(s,z,h,i){
    const key=title(s,i);
    s.solid(-11.059,15.264,7.672,.969,h,1.092);
    s.part(z,m=>{
      m.box(i===0?'brick:a7442a':'ash:b68750',-11.056,y,h,7.712,.938,.979);
      m.slab(i===0?'marble:efe8cd':flint,-11.056,y,h+.964,7.745,1.018,.081,.026);
      m.box(ink,-11.056,y-.471,h+.021,7.716,.047,.133);
      m.box('light:f7dc9f',-11.056,y-.46,h+.921,7.704,.068,.031);
      m.box('metal:694c31',-11.056,y-.499,h+.867,7.704,.016,.027);
      for(let j=0;j<9;j++){
        const u=-14.49+j*.854;
        if(i===0)m.box('metal:e8d8af',u,y-.476,h+.471,.391,.024,.032);
        else m.box('oak:685742',u,y-.476,h+.156,.011,.027,.694);
      }
      m.box(ink,-11.046,y,h+2.072,7.81,1.082,.104);
      m.box('light:ffdaa1',-11.046,y-.302,h+2.041,7.424,.083,.032);
      m.box(i?'415749':'91352a',-11.046,y-.475,h+2.151,7.812,.151,i?.422:.631);
      m.sign(key,-11.046,y-.557,h+2.158,6.801,i?.405:.607);
      for(const sign of [-1,1])m.box(ink,-11.046+sign*3.763,y-.341,h+1.036,.069,.069,1.143);
      for(const a of [-13.478,-8.47]){
        const dir=a< -12?-1:1;
        F.glazing(m,a,y-.327,h+1.045,2.59,.924,2,0,.184,'glass:a8c9c7');
        m.box(metal,a,y-.331,h+1.965,2.571,.144,.127);
        m.box(metal,a,y+.233,h+1.704,2.541,.305,.052);
        for(let j=-2;j<=2;j++){
          const u=a+j*.471;
          if(i===0&&j===0)continue;
          m.post('glaze:e9d9b2',u,y+.211,h+1.753,.121,.125,14,.144);
          m.post(j%2?'b17430':'849943',u,y+.211,h+1.869,.133,.023,14);
        }
        if(i===0){
          panAt(m,a+.533*dir,y-.024,h+1.046);
          m.post('oak:c29558',a-.596*dir,y,h+1.046,.291,.267,30);
          for(let k=1;k<=3;k++)m.post('metal:c5a870',a-.596*dir,y,h+1.046+.081*k,.298,.009,29);
          m.post('oak:d5b47d',a-.596*dir,y,h+1.306,.29,.041,27);
          m.rod('oak:9e6a33',[a-.596*dir-.066,y,h+1.362],[a-.596*dir+.066,y,h+1.362],.022,8);
        }
      }
      m.box('panel:e7e7d9',-11.06,17.74,h+.78,7.58,.097,1.389);
      m.box(metal,-11.078,17.374,h,7.562,.735,.882);
      for(let j=-3;j<=3;j++){
        const q=-11.073+j*1.007;
        m.box('metal:737a79',q,16.991,h+.142,.953,.075,.631);
        m.box(metal,q,16.927,h+.63,.33,.054,.044);
        m.post('metal:616a6d',q,17.306,h+.873,.283,.199,18);
        m.post(metal,q,17.306,h+1.073,.305,.062,20,.074);
        m.post(ink,q,17.306,h+1.121,.046,.041,10);
      }
      m.box('metal:87918e',-11.069,17.191,h+1.874,6.731,1.102,.326);
      for(const a of [-12.992,-9.34])m.box('metal:97a29f',a,17.29,h+2.113,.993,.778,i?.437:1.872);
      m.box('rubber:26413e',x-.071,14.958,h+1.047,.731,.43,.014);
    });
    if(i===2){
      for(const [j,id] of sets[i].slice(4).entries()){
        s.part(z,m=>D.demo(m,id,true),[[-13.513+j*4.947,y,h+1.047,.153,1.43]],18);
      }
    }
    const at=s.addAtlas(512),cz={...z,atlas:at};
    s.part(cz,m=>card(m,'order'+i),[[x+.831,14.862,h+1.047,.03]],31);
    return read=>display(s,at,'order'+i,read);
  }
  function panAt(m,x,y,h){
    m.post('metal:393735',x,y,h,.271,.051,27,.313);
    m.post('metal:181b1d',x,y,h+.049,.277,.009,28);
    for(let i=0;i<23;i++){
      const r=.046*Math.sqrt(i),a=i*2.399;
      D.bun(m,x+r*cos(a),y+r*sin(a),h+.086,!!(i%2),true);
    }
  }
  function pickup(s,z,h,i){
    const {items}=WorldConfig;
    const q=s.second,menu=sets[i].slice(4);
    const t={item:menu[0],active:false,elapsed:0,waiting:false,line:[]};
    const green=i===2;
    if(green)q.green=t;else q.queue=t;
    const actual=()=>green?t.active:t.line[0]==='player';
    const refresh=caseWork(s,z,h,i)(()=>{
      const v=items[t.item];
      const head=green?'绿园 · 现做窗口':'生煎铺 · 等候 '+t.line.length+' 人';
      return [head,v.name,actual()?(t.elapsed>=2.92?'请取餐  ·  ¥'+v.price:'正在制作'):'¥'+v.price+'  ·  到窗口取餐',actual()?'967138':null];
    });
    const ring=()=>{refresh();s.manager.audio?.switch?.()};
    const arrivals={};
    for(const item of menu){
      const pose=[x-.071,14.968,h+1.063,0,1,false];
      s.part(z,m=>D.demo(m,item),[pose],22).moving=true;
      arrivals[item]=pose;
    }
    const clear=()=>{
      const j=t.line.indexOf('player');
      if(j>=0)t.line.splice(j,1);
      t.active=t.waiting=false;t.elapsed=0;
      for(const a of Object.values(arrivals))a[5]=false;
      refresh();
    };
    const ready=()=>actual()&&t.elapsed>=2.92;
    const atWindow=p=>p.y>13.416&&p.y<15.01&&abs(p.x-x)<1.311;
    const other=()=>menu.find(a=>a!==t.item);
    function select(){
      if(t.active&&actual()&&t.elapsed>0)return;
      t.item=other();ring();
      s.manager.notify(items[t.item].description,'secondOrder');
    }
    function cancel(){
      clear();s.manager.notify('订单已取消 · 未扣款','secondOrder');
    }
    const change={label:()=>('换成'+items[other()].name+q.price(other())),run:select};
    const stop={label:'取消订单',run:cancel};
    t.action=s.action({
      x,y:green?14.774:12.356,z:h+1.252,r:green?2.149:3.347,priority:2.37,facing:-1.01,hands:true,aimed:true,
      enabled:p=>abs(p.z-h)<.36&&abs(p.x-x)<1.401&&p.y<14.903&&
        (green?atWindow(p):p.y>9.028)&&(t.active||q.canOrder()),
      label(){
        const name=items[t.item].name+q.price(t.item);
        if(!t.active)return (green?'点餐 · ':'排队 · ')+name;
        if(!actual())return '取消排队 · 前面 '+t.line.indexOf('player')+' 人';
        if(!atWindow(s.viewer))return '取消排队 · 请向前走';
        if(!ready())return '取消制作 · '+items[t.item].name;
        return '取餐 · '+name;
      },
      get extra(){return t.active&&actual()&&t.elapsed>0?ready()?stop:null:change},
      run(){
        if(!q.ready())return;
        if(!t.active){
          if(!q.canOrder()||(green&&!atWindow(s.viewer)))return;
          t.active=true;t.waiting=!green;
          if(!green)t.line.push('player');
          ring();
          s.manager.notify(green?'正在制作 · 做好后按提示取餐':'已排队 · 空出来后请向前走','secondOrder');
        }else if(ready()&&atWindow(s.viewer)){
          if(q.pay(t.item))clear();
        }else cancel();
      }
    });
    t.refresh=refresh;
    s.update((dt,p)=>{
      if(!t.active)return;
      if(!s.inside||!s.manager.state.hp||s.seated||abs(p.z-h)>.49||abs(p.x-x)>1.871||p.y<(green?12.815:8.655)){
        clear();return;
      }
      if(!actual()||!atWindow(p)||ready())return;
      if(t.elapsed===0)s.manager.audio?.kitchen?.(green);
      t.elapsed+=dt;
      if(t.elapsed>1.765){
        const a=arrivals[t.item],r=Math.min(1,(t.elapsed-1.765)/1.155);
        a[5]=true;a[1]=15.455-.487*r*r*(3-2*r);
      }
      if(ready()){
        s.manager.audio?.tray?.();
        s.manager.notify(items[t.item].name+'已做好，请取餐','secondOrder');
        refresh();
      }
    });
    if(!green)s.part(z,m=>{
      for(let i=0;i<4;i++){
        const y=13.857-i*1.292;
        m.box('marking:b3613f',x,y+.224,h+.006,1.226,.041,.009);
        for(const d of [-1,1])m.oval('marking:9a7652',x+.173*d,y,h+.01,.058,.114,.004,-.09*d,12,4);
      }
      for(const d of [-1,1]){
        for(let i=0;i<4;i++){
          const a=9.246+i*1.373;
          m.post(ink,x+d*1.029,a,h,.158,.029,13);
          m.post(metal,x+d*1.029,a,h+.021,.033,.84,9);
          m.post(ink,x+d*1.029,a,h+.773,.063,.101,12);
        }
        m.box('fabric:8e4136',x+d*1.029,11.306,h+.765,.023,4.111,.061);
      }
    });
    if(!green)for(const d of [-1,1])s.solid(x+d*1.029,11.256,.153,4.227,h,.882);
  }
  api.secondCounter={pickup,title,display,card};
})();
