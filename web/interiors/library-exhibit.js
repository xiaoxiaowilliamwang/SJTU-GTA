// Small permanent display inspired by the Minhang reading fair. The six
// campus views are original in-game shots made by qa/interior_exhibit.py.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const {PI,sin,cos,atan2,hypot}=Math;
  const g=.541,x=31.88,y=11.564,oak='oak:c99762',ink='metal:343b42';
  const captions=['致远湖双桥　/　暮色中的钟楼','熵减景观椅　/　东转小广场','思源门　/　东中院'];
  // Keep the order fixed to the pairs in qa/interior_exhibit.py, even if
  // the world catalog is extended. It is loaded after the scene modules.
  const volumes=['lake','tree','light'];
  const title=i=>WorldConfig.library[volumes[i]].title;
  api.exhibitImage=function(s,c,w,h){
    const index=s.exhibit?.index??-1;
    if(index<0)return false;
    const book=WorldConfig.library[volumes[index]],photo=s.exhibit.photo;
    background(c,w,h,book.color);
    if(photo?.naturalWidth===960){
      c.drawImage(photo,0,265*index,960,265,0,65,w,h-65);
      c.fillStyle='#fffcdb';c.fillRect(w/2-1,65,2,h-65);
    }else{
      api.bookArt.diagram(c,0,65,w,h-65,index);
    }
    text(c,'0'+(index+1),27,32,26,'ebd4aa');
    text(c,book.title,88,32,38,'fffbeb',600);
    text(c,captions[index],w-23,32,32,'ffffea',500,'right',476);
    return true;
  };
  // A dark modular cube balanced on a polished corner. Build an orthonormal
  // basis with a body diagonal upright, so lighting follows the individual faces.
  function sculpture(m){
    const top=.287,step=.201;
    m.contact(0,0,.015,2.094,2.044,.77);
    m.slab('leather:72232f',0,0,.013,1.089,.968,.115,.026);
    m.slab('marble:372f2b',0,0,.126,.986,.867,.114,.038);
    m.slab('metal:b4996b',0,0,.231,.756,.651,.018,.021);
    m.slab('marble:4b4440',0,0,.249,.777,.67,.069,.026);
    const v=(i,j,k)=>[(i-j)*.70710678*step,(i+j-2*k)*.40824829*step,top+(i+j+k+4.5)*.57735027*step];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const p=(u,vv,w)=>v(i+.476*u,j+.476*vv,k+.476*w);
      for(const d of [-1,1]){
        const mat=(i+2*j+3*k)%3?'metal:434b53':'metal:657077';
        m.quad(mat,p(-1,-1,d),p(1,-1,d),p(1,1,d),p(-1,1,d));
        m.quad(mat,p(d,-1,-1),p(d,1,-1),p(d,1,1),p(d,-1,1));
        m.quad(mat,p(-1,d,-1),p(1,d,-1),p(1,d,1),p(-1,d,1));
      }
      if(i===1&&j===0||k===1&&i===0){
        const bar=t=>i===1?p(1.01,.76,t):p(t,-.47,1.01);
        m.rod('metal:caba90',bar(-.71),bar(.67),.0038,5);
      }
    }
    for(const d of [-1,1])m.box('metal:b59e74',d*.117,-.439,.167,.196,.012,.029);
  }
  function stand(m){
    const maple='oak:e0c397';
    m.contact(0,0,.015,3.695,1.802,.55);
    for(const u of [-1.173,-.39,.39,1.173]){
      m.box(maple,u,0,.143,.059,.866,.628);
      m.box('metal:efe8db',u,0,.082,.083,.931,.062);
      for(const d of [-1,1]){
        m.rod(ink,[u-.04,d*.394,.052],[u+.04,d*.394,.052],.043,8);
        m.post(ink,u,d*.394,.059,.029,.045,6);
        m.contact(u,d*.394,.014,.217,.184,.607);
      }
    }
    m.box('oak:b08a5d',0,.125,.169,2.386,.043,.579);
    m.box(oak,0,0,.685,2.581,.853,.074);
    m.slab(maple,0,0,.747,2.651,1.027,.052,.024);
    m.slab('oak:efcc9a',0,0,.8,2.657,1.031,.012,.024);
    // Bindings and page blocks behind three tilted sample volumes.
    for(let j=0;j<18;j++){
      const u=(j-8.5)*.132,h=.032*(j%3+1);
      const tint=['794632','324b62','b2b9a3','35645d','854449','c5ac73'][j%6];
      m.box(tint,u,.328,.814,.129,.231,h);
      m.box('paper:dfd6c1',u,.324,.818,.124,.223,h-.007);
      m.box('metal:bda568',u,.209,.816,.061,.009,.008);
    }
    for(let j=0;j<3;j++){
      const u=(j-1)*.764;
      m.slab('leather:4f4032',u,-.09,.813,.556,.481,.027,.025);
      m.box('metal:7b553d',u,.061,.828,.276,.061,.113);
      const v=(side,t,depth)=>[u+.169*side,-.317+.428*t-depth*.283,.848+.128*t+depth];
      const face=(d,mat,uv)=>m.quad(mat,v(-1,0,d),v(1,0,d),v(1,1,d),v(-1,1,d),uv);
      for(const d of [-1,1]){
        m.quad(d<0?WorldConfig.library[volumes[j]].color:'paper:ede2cb',v(d,0,0),v(d,0,.038),v(d,1,.038),v(d,1,0));
        const t=d>0?1:0;
        m.quad('paper:f5ebd3',v(-1,t,0),v(1,t,0),v(1,t,.038),v(-1,t,.038));
      }
      face(.038,'print:ffffff',m.atlas.uv(volumes[j]));
      m.box(ink,u,-.406,.816,.237,.022,.014);
    }
    // Tripod on one side of the aisle. Keep the screen and clerk in view.
    const sx=-1.681;
    for(let j=0;j<3;j++){
      const a=2*PI*j/3;
      m.rod(ink,[sx,0,.5],[sx+.282*sin(a),.282*cos(a),.019],.017,7);
    }
    m.post(ink,sx,0,.384,.021,1.102,9);
    m.box(ink,sx,0,1.168,.716,.043,.211);
    m.sign('libLaunch',sx,-.024,1.179,.696,.192);
    m.contact(sx,0,.014,.874,.874,.59);
  }
  api.libraryExhibit=function(s,zone,bag,choose){
    const {manager}=s,photo=document.getElementById?.('exhibitPhotos');
    const show=s.exhibit={index:-1,photo};
    // Fit both ends of the physical screen while looking at a spread. The
    // nearer edge needs the wider angle when viewing from one side of the desk.
    show.frame=camera=>{
      if(show.index<0||s.seated||innerWidth>innerHeight*1.5)return;
      const p=s.viewer,dx=x-p.x,dy=18.411-p.y;
      const near=(2.86-hypot(dx,y-.465-p.y,p.z-g))/.89;
      if(near<=0||dy<5)return;
      const yaw=camera.yaw-s.site.yaw(atan2(dx,dy));
      const aim=(cos(yaw)*cos(camera.pitch-.061)-.828)/.166;
      if(aim<=0)return;
      const t=Math.min(1,near,aim),half=6.145;
      const span=half*dy/(dx*dx+dy*dy-half*Math.abs(dx));
      const fit=2*Math.atan(span*innerHeight/innerWidth);
      camera.fov+=Math.max(0,fit-camera.fov)*t*t*(3-2*t);
    };
    if(photo&&!photo.complete)photo.addEventListener('load',()=>s.atlas.repaint('libLandscape'),{once:true});
    s.part(zone,sculpture,[[25.853,14.504,g,-.393]],47);
    s.solid(25.853,14.504,1.205,1.097,g,1.346);
    s.part(zone,stand,[[x,y,g]],46);
    s.solid(x,y,2.657,1.031,g,.997);
    s.solid(x-1.681,y,.558,.53,g,1.377);
    const lamp=[x,y-.406,g+.832,0,1,false];
    s.part(zone,m=>m.box('lit:acd9c5',0,0,0,.226,.017,.004),[lamp],23).moving=true;
    const next=()=>show.index===2?'展览首页':title(show.index+1);
    const select={
      label:()=>{
        const key=volumes[show.index];
        if(bag.library?.borrowed)return '借阅记录';
        return bag.library?.id===key?'放回原书':'选借《'+title(show.index)+'》';
      },
      run(){
        if(show.index<0)return;
        if(bag.library?.borrowed){
          manager.notify('已借《'+WorldConfig.library[bag.library.id].title+'》　请先到自助机归还');
          return;
        }
        const key=volumes[show.index];
        choose(bag.library?.id===key?null:key);
      }
    };
    const action=s.action({x,y:y-.465,z:g+.906,r:1.963,facing:.36,inspect:true,
      label:()=>'展映 · '+next(),enabled:()=>s.viewer.y<y-.404,
      run(){
        show.index=show.index===2?-1:show.index+1;
        lamp[5]=show.index>=0;
        lamp[0]=x+(show.index-1)*.764;
        action.extra=lamp[5]?select:null;
        s.atlas.repaint('libLandscape');
        manager.audio?.switch();
        const dx=x-s.viewer.x,dy=18.411-s.viewer.y;
        s.transition(.327);
        manager.orient(s.site.yaw(atan2(dx,dy)),atan2(.525,hypot(dx,dy)));
      }});
  };
})();
