// One thermal printer at each register, one reusable receipt mesh per visit.
// Only a settled player transaction can invalidate the paper texture.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{background,text}}=api;
  const {PI,sin,cos,tan}=Math;
  function draw(c,w,h,r){
    background(c,w,h,'fffdf4');
    if(!r)return;
    const ink='14201e',grey='39423f',mid=w/2,end=w-21;
    const line=(y,width=2)=>{
      c.fillStyle='#'+ink;
      for(let x=20;x<end;x+=13)c.fillRect(x,y,8,width);
    };
    const item=(v,x,y,n=22,align='left',color=ink,weight=550,max=170)=>
      text(c,v,x,y,n,color,weight,align,max);
    item('上海教育超市',mid,46,35,'center',ink,750,310);
    item('交 大 二 店   /   购 物 小 票',mid,90,21,'center',grey,500,316);
    line(118);
    item('收银台 0'+(r.lane+1),20,146);
    item(r.clock,end,146,23,'right');
    for(const [t,x] of [['品名',20],['单价',191],['件',232],['小计',end]])
      item(t,x,191,19,x===20?'left':'right',grey);
    line(211);
    let qty=0,original=0;
    for(const [i,[id,n]] of Object.entries(r.items).entries()){
      const y=240+i*39,p=r.prices[id];
      item(WorldConfig.items[id].name,20,y,22,'left',ink,600,99);
      item(p.toFixed(2),191,y,22,'right');
      item(n,232,y,22,'right');
      item((p*n).toFixed(2),end,y,23,'right',ink,700);
      original+=Math.round(WorldConfig.items[id].price*100)*n;
      qty+=n;
    }
    if(Object.keys(r.items).length<=3){
      c.save();
      c.translate(mid,392);c.rotate(-.113);
      c.strokeStyle='#4e5956';c.lineWidth=3;c.strokeRect(-83,-29,166,58);
      c.lineWidth=1;c.strokeRect(-78,-24,156,48);
      item(r.demo?'体 验 完 成':'已 收 款',0,2,25,'center','46564d',700);
      c.restore();
    }
    line(463);
    item('共 '+qty+' 件',20,490);
    item('原价  '+(original/100).toFixed(2),end,490,21,'right');
    item(r.rate==='原价'?'无折扣':r.rate,20,528,20,'left',grey);
    item('已省  '+(original/100-r.total).toFixed(2),end,528,20,'right',grey);
    line(556,3);
    item(r.demo?'体验价':'实付',20,599,30,'left',ink,700);
    item('¥ '+r.total.toFixed(2),end,599,38,'right',ink,800,204);
    c.fillStyle='#'+ink;
    for(let i=0;i<65;i++)c.fillRect(48+i*4.1,648,1.9+1.04*sin(i*7.75),29);
    item('校 园 漫 游    ·    谢 谢 惠 顾',mid,704,17,'center',grey,600,316);
  }
  function slip(m){
    // The long edge occupies an existing horizontal strip of the atlas.
    const [u,v,U,V]=m.atlas.uv('receipt');
    const point=(x,t)=>[x,.009*sin(t*PI)-.019*t**6,.239*t];
    for(let i=0;i<16;i++){
      const f=i/16,g=(i+1)/16;
      m.quad('print:ffffff',point(.058,f),point(.058,g),point(-.058,g),point(-.058,f),
        [u+f*(U-u),v,u+g*(U-u),V]);
    }
  }
  api.marketPaper=function(s,zone,b,lanes){
    const {market:q,manager}=s;
    s.atlas.add('receipt',736,358,(c,w,h)=>{
      c.translate(w,0);c.rotate(PI/2);
      draw(c,h,w,q.receipt);
    });
    const x=lanes.map((l,i)=>l.x-(i?.366:.412)),y=1.722,z=b+.967;
    s.part(zone,m=>{
      for(const u of x){
        m.slab('rubber:243431',u,y,z,.179,.211,.119,.02);
        m.slab('metal:415352',u,y,z+.118,.174,.207,.032,.018);
        m.box('0e1618',u,y,z+.15,.15,.022,.002);
        m.box('metal:9ba9a9',u,y+.018,z+.15,.147,.009,.004);
        m.post('lit:91ebba',u+.058,y+.069,z+.15,.006,.002,9);
        m.box('192527',u,y+.106,z+.068,.125,.002,.014);
        m.box('72837d',u,y+.108,z+.07,.043,.003,.009);
      }
    });
    const sheet=[],hand=[];
    s.part(zone,slip,sheet,11).moving=true;
    s.part(zone,api.receiptHand,hand,3).moving=true;
    let raised=false,changed=0;
    function hold(on){
      if(raised===on)return;
      raised=on;changed=s.time;
      document.body.classList.toggle('checkingSlip',on);
      if(!on){hand.length=0;return}
      manager.orient(s.site.yaw(s.viewer.yaw),-.046);
      manager.audio?.page?.();
    }
    s.working=()=>raised||q.cooldown>0;
    s.adjustView=camera=>{
      sheet.length=0;hand.length=0;
      const r=q.receipt;
      if(!r)return;
      if(!raised){
        const feed=manager.reducedMotion?1:Math.min(1,(s.time-r.time)/.77);
        sheet.push([x[r.lane],y,z+.151-.239*(1-feed),PI]);
        return;
      }
      const yaw=camera.yaw+s.site.origin[2],ratio=innerWidth/innerHeight;
      const d=Math.max(.161,.072/ratio)/tan(camera.fov*.5);
      const h=manager.reducedMotion?0:Math.max(0,1-(s.time-changed)/.237)**2;
      const p=s.site.local(camera.x,camera.y,camera.z);
      const pose=[p.x+sin(yaw)*d,p.y+cos(yaw)*d,p.z+d*tan(camera.pitch)-.119-.253*h,-yaw];
      sheet.push(pose);hand.push(pose);
    };
    return {
      get held(){return raised},
      print(receipt){
        q.receipt=receipt;
        s.atlas.repaint('receipt');
      },
      toggle(){hold(!raised)},
      clear(){
        hold(false);
        q.receipt=null;sheet.length=0;
      },
      check(p){
        if(raised&&(Math.abs(p.pitch)>.54||s.current(p)?.action?.register!==q.receipt?.lane))hold(false);
      }
    };
  };
})();
