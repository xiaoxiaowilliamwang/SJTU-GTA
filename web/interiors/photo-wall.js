// Original photo exhibition. The small prints are pairs of in-engine views.
// The middle mount holds an actual frame chosen by the local player.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const z=4.1,mid=-8.907,H=Math.PI/2,wall=5.287;
  function mainPrint(ctx,w,h,album){
    background(ctx,w,h,'f5f2e9');
    const item=album?.featured();
    if(item){
      const image=item.image;
      const scale=Math.min((w-24)/image.width,(h-56)/image.height);
      const x=image.width*scale,y=image.height*scale;
      ctx.drawImage(image,(w-x)/2,(h-y-34)/2,x,y);
      text(ctx,item.place,12,h-22,22,'283135',650,'left',w-159);
      text(ctx,item.time+'    '+(item.rain?'雨':'晴'),w-14,h-22,19,'932437',600,'right');
      return;
    }
    // A small original elevation of the red-brick gallery and its stair.
    const red='912939',slate='485358';
    text(ctx,'光 阴 之 间',25,59,49,red,700);
    text(ctx,'MINHANG    /    CAMPUS  PHOTOGRAPHS',28,106,15,slate,600);
    ctx.fillStyle='#b04a41';
    ctx.fillRect(26,158,w-52,98);
    ctx.fillStyle='#832934';
    ctx.fillRect(226,130,87,126);
    for(let i=0;i<14;i++){
      for(let j=0;j<3;j++){
        const x=i*34+34,y=167+j*31;
        ctx.fillStyle='#f5f2e9';ctx.fillRect(x,y,25,19);
        ctx.fillStyle='#42545b';ctx.fillRect(x+2,y+2,9,15);ctx.fillRect(x+13,y+2,10,15);
      }
    }
    ctx.fillStyle='#f5f2e9';ctx.fillRect(215,149,109,107);
    ctx.fillStyle='#456d6c';ctx.fillRect(222,155,95,101);
    ctx.fillStyle='#f5f2e9';
    for(let i=0;i<8;i++)ctx.fillRect(229+i*11,155,2,101);
    for(let i=0;i<3;i++)ctx.fillRect(223,163+i*31,96,3);
    text(ctx,'闵行校园影展',26,h-27,21,'654438',650);
    text(ctx,'东中院   /   二层连廊',w-26,h-27,18,slate,500,'right');
  }
  function tiles(m){
    for(let i=0;i<16;i++){
      const y=mid+Math.floor(i/4)*.718+(i<8?-2.693:.551);
      const v=.425+(3-i%4)*.665;
      const k=(i*11+3)%5;
      m.box('metal:99978f',wall+.036,y,z+v,.072,.706,.653);
      m.box(i%3?'f0efea':'e1ded3',wall+.086+k*.007,y,z+v,.078,.698,.646);
      const inset=k===3?.07:.021;
      m.sign('memory'+i,wall+.128+k*.007,y,z+v+inset,.695-inset*2,.645-inset*2,H);
    }
  }
  // The player may lean toward a specific opening without walking through
  // the sill. Only the eye moves. Stepping or turning away releases the lens.
  function viewpoint(s,g){
    const {album}=s.manager.state;
    const views=[
      [12.462,-4.716,5.68,5.648,8.76,3.283,1.022],
      [16.948,-4.768,5.69,5.738,8.753,2.209,.667]
    ];
    const adjust=s.adjustView;
    let leaning=null;
    function leave(){
      if(!leaning)return;
      s.transition(.23);
      leaning=null;
    }
    s.adjustView=camera=>{
      adjust?.(camera);
      if(!leaning)return;
      const {eye,span}=leaning;
      Object.assign(camera,eye);
      if(!s.manager.state.lens){
        camera.fov=Math.min(1.088,2*Math.atan(Math.tan(span*.5)*innerHeight/innerWidth));
      }
    };
    s.update((dt,p)=>{
      if(!leaning)return;
      const {x,y,yaw}=leaning;
      if(!s.inside||!s.manager.state.hp||s.seated||Math.hypot(p.x-x,p.y-y)>.073||
        Math.cos(p.yaw-yaw)<.791||Math.abs(p.z-z)>.172)leave();
    });
    g.atlas.add('courtLens',222,57,(ctx,w,h)=>{
      background(ctx,w,h,'435759');
      ctx.strokeStyle='#fff';ctx.lineWidth=3.3;
      ctx.strokeRect(13,17,38,26);ctx.strokeRect(24,12,16,5);
      ctx.beginPath();ctx.arc(32,30,8,0,Math.PI*2);ctx.stroke();
      text(ctx,'中庭取景',69,30,31,'faf4e8',600);
    });
    for(const [x,y,h,u,v,w,span] of views){
      const yaw=Math.atan2(u-x,v-y),pitch=Math.atan2(w-h,Math.hypot(u-x,v-y));
      const k=x-.401,b=-4.07-(k+10.44)*.57/35.79;
      s.part(g,m=>{
        m.box('metal:cacdc4',k,b-.324,z+.488,.651,.025,.173,-.016);
        m.sign('courtLens',k,b-.339,z+.495,.625,.159,-.016);
      },null,13);
      const a=s.action({x:k,y:b-.334,z:z+1.486,hands:true,r:1.481,facing:.438,
        label:'拍摄中庭',run:()=>album.take(),extra:{
          label:()=>leaning?'离开取景位':'靠窗取景',
          run(){
            if(leaning){leave();return}
            s.transition(.328);
            s.manager.stop({keepLook:true});
            const portrait=Math.max(0,Math.min(1,(innerHeight/innerWidth-.78)*.86));
            s.manager.orient(s.site.yaw(yaw),pitch+portrait*.216);
            leaning={x:s.viewer.x,y:s.viewer.y,yaw,eye:s.site.world(x,y,h),span};
          }
        }});
      a.enabled=()=>!leaning||leaning.span===span;
    }
  }
  api.photoWall=(s,g)=>{
    const {atlas}=g,album=s.manager.state.album;
    const title='exposure';
    atlas.add(title,528,316,(c,w,h)=>mainPrint(c,w,h,album));
    s.refreshExhibit=()=>atlas.repaint(title);
    s.part({...g,atlas:s.atlas},tiles,null,31);
    s.part(g,m=>{
      const W=6.382;
      m.box('c6c2b8',wall+.017,mid,z+.393,.039,W,2.734);
      m.box('oak:d6c7ae',wall+.061,mid,z+.433,.084,3.151,2.644);
      m.box('metal:443e39',wall+.134,mid,z+.766,.117,3.071,1.859);
      m.box('f1eee5',wall+.182,mid,z+.782,.054,3.035,1.825);
      m.sign(title,wall+.213,mid,z+.812,2.973,1.779,H);
      for(const i of [-1,1]){
        m.box('metal:866754',wall+.103,mid,z+1.702+i*1.114,.029,2.901,.03);
        m.box('metal:645d53',wall+.101,mid+i*3.091,z+.404,.111,.031,2.69);
      }
      m.box('metal:747672',wall+.486,mid,z+3.371,.057,6.024,.067);
      for(let i=-2;i<=2;i++){
        const y=mid+i*1.194;
        m.post('metal:777a76',wall+.489,y,z+3.271,.033,.113,7);
        m.rod('metal:d8dbd4',[wall+.507,y,z+3.32],[wall+.443,y,z+3.145],.079,12,.089);
        m.rod('light:fff4da',[wall+.443,y,z+3.145],[wall+.441,y,z+3.137],.073,12);
      }
    });
    s.block(5.242,mid-3.212,wall+.21,mid+3.212,z+.27,2.817);
    s.action({x:wall+.212,y:mid,z:z+1.605,r:3.4,hands:true,facing:.52,label:'查看相册 · 更换展览照片',
      run:()=>album.open()});
    viewpoint(s,g);
  };
})();
