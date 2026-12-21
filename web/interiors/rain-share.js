// Original long-handle rain gear in a two-row metal cabinet. Dimensions
// are in metres. The two meshes share the same slots at every distance.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text,background}=api.art;
  const {sin,cos,PI}=Math;
  const dark='metal:363c41',rim='metal:616971',silver='metal:c6cacc',black='rubber:21252a';
  const red='enamel:b12a3b';
  const sites={
    east:[14.72,-3.516,.12,-1,'东中院'],
    main:[30.115,1.052,.533,1,'主图书馆'],
    dining1:[-8.724,-1.89,.016,1,'一餐'],
    market:[5.328,-.466,.076,1,'教超二店']
  };
  const sign='shareRain',badge='rainMark';
  const slot=i=>[(i%6-2.5)*.12,Math.floor(i/6)*.144-.072];
  // Fill the deeper row first. The next handle is the closest to the aisle.
  const order=[8,11,6,9,7,10,1,5,3,0,4,2];

  function emblem(c,x,y,r,ink){
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle=c.strokeStyle='#'+ink;c.lineWidth=.106;c.lineCap='round';
    c.beginPath();c.moveTo(0,-.864);c.lineTo(0,.523);c.arc(-.18,.523,.18,0,PI);c.stroke();
    c.beginPath();c.arc(0,.098,.88,PI,2*PI);
    for(let k=0;k<3;k++)c.quadraticCurveTo(.88-(k+.5)*1.76/3,-.221,.88-(k+1)*1.76/3,.098);
    c.fill();c.restore();
  }
  function art(s,stock,atlas){
    atlas.add(sign,494,200,(c,w,h)=>{
      c.scale(w/389,h/157);w=389;h=157;
      background(c,w,h,'faf5e5');
      c.fillStyle='#972935';c.fillRect(0,0,w,74);
      emblem(c,39,37,32,'fff5e1');
      text(c,'爱心伞',84,38,42,'fff8e6',700);
      text(c,'借还点',369,39,26,'fff8e6',600,'right');
      text(c,sites[s.site.id][4],18,99,24,'283738',600);
      text(c,'免费借用 · 就近归还',18,132,20,'495b5e',500);
      const total=stock();
      text(c,'可借',249,118,23,'34454a');
      text(c,total+'',366,118,49,total?'225d51':'9f2337',750,'right');
    });
    atlas.add(badge,492,211,(c,w,h)=>{
      c.scale(w/314,h/135);w=314;h=135;
      background(c,w,h,'30363b');
      c.fillStyle='#ab293a';c.beginPath();c.arc(40,44,32,0,PI*2);c.fill();
      emblem(c,40,44,29,'f8f4e4');
      text(c,'校园互助',91,33,29,'fff8eb',700);
      text(c,'CAMPUS  •  MINHANG',92,63,13,'e5cdb5',500);
      text(c,'记得把伞带回来',10,109,30,'fff8e6',600);
    });
  }
  function cabinet(m){
    // Feet, water tray, double walls and removable twelve-cell divider.
    m.contact(0,0,0,1.379,.812,.691);
    m.contact(0,0,0,1.121,.571,.631);
    for(const x of [-.327,.327])for(const y of [-.139,.139]){
      m.post(black,x,y,.002,.024,.02,9);
      m.post(silver,x,y,.021,.013,.046,8);
      m.contact(x,y,.001,.14,.131,.875);
    }
    m.slab(dark,0,0,.055,.777,.37,.034,.018);
    m.slab(black,0,0,.088,.733,.327,.008,.01);
    for(const k of [-1,1]){
      m.box(dark,k*.379,0,.078,.015,.367,.538);
      m.box(dark,0,k*.177,.079,.748,.014,.537);
      m.slab(rim,k*.379,0,.609,.025,.376,.015,.006);
      m.slab(rim,0,k*.177,.609,.738,.021,.015,.005);
      for(let j=0;j<3;j++)m.slab(black,k*.387,.027,.151+j*.028,.003,.143,.011,.0014);
      for(const h of [.117,.554])for(const x of [-.339,.339])
        m.rod(silver,[x,k*.183,h],[x,k*.188,h],.006,7);
      m.sign(badge,0,-k*.185,.243,.588,.253,k===1?0:PI);
      m.box(rim,k*.252,.157,.148,.019,.023,.994);
    }
    for(let i=-3;i<=3;i++)m.box(rim,i*.12,0,.551,.007,.302,.031);
    for(const j of [-1,0,1])m.box(rim,0,j*.144,.559,.72,.008,.023);
    for(let i=0;i<12;i++){
      const [x,y]=slot(i);
      m.post(rim,x,y,.092,.033,.011,9);
      m.post(black,x,y,.101,.023,.004,9);
    }
    m.slab(dark,0,.157,1.124,.644,.04,.269,.014);
    for(const k of [-1,1])m.sign(sign,0,.157-.021*k,1.135,.617,.247,k===1?0:PI);
  }
  // Ferrule below, buckled sleeve above. The fabric is gathered around
  // eight ribs. Embossing, wear bands and a loop follow the black grip.
  function folded(m,far){
    m.post(black,0,0,0,.009,.133,8);
    m.post(silver,0,0,.095,.012,.061,8);
    if(far){
      m.post('canopy:b82736',0,0,.124,.018,.597,8,.042);
      m.post(black,0,0,.721,.023,.213,8);
      return;
    }
    const profile=[[.124,.013],[.196,.018],[.328,.024],[.505,.036],[.604,.045],[.634,.039],
      [.653,.039],[.697,.044],[.724,.042]];
    const n=24;
    function point(i,j){
      const [z,a]=profile[j];
      const wind=(i/n+.149*z)*2*PI;
      const r=a*(1-(i%3?.196:0));
      return [r*cos(wind),r*sin(wind),z+(j===8?.005*cos(3*i):0)];
    }
    for(let i=0;i<n;i++){
      for(let j=1;j<profile.length;j++)
        m.quad(i%3?'canopy:c82d3e':'canopy:9d2233',point(i,j-1),point(i+1,j-1),point(i+1,j),point(i,j));
      m.tri('fabric:761d2a',point(i,8),point(i+1,8),[0,0,.715]);
    }
    for(let i=0;i<8;i++){
      const t=i*PI/4+.655,x=.036*cos(t),y=.036*sin(t);
      m.post(black,x,y,.719,.004,.023,6);
    }
    m.post('fabric:9d2233',0,0,.63,.041,.032,20);
    for(const z of [.632,.657,.704])m.post('fabric:ec9f8f',0,0,z,z>.68?.044:.0416,.002,20);
    m.rod(silver,[0,-.039,.646],[0,-.044,.646],.007,8);
    m.post(black,0,0,.714,.012,.053,10);
    m.post(silver,0,0,.744,.019,.011,12);
    m.post(black,0,0,.754,.023,.016,14,.026);
    m.post(black,0,0,.77,.026,.091,14,.022);
    for(let j=0;j<5;j++)m.post('rubber:353941',0,0,.775+j*.016,.026-j*.00066,.004,14);
    m.post(black,0,0,.859,.022,.041,14,.03);
    m.post(black,0,0,.9,.03,.022,14,.027);
    m.post(black,0,0,.922,.027,.015,14,.013);
    m.post(red,0,0,.936,.01,.003,9);
    m.rod(rim,[0,-.023,.878],[0,-.028,.878],.009,8);
    const a=t=>[.022+.021*sin(PI*t),.009*cos(PI*t),.874-.127*sin(PI*t)];
    for(let i=1;i<=9;i++)m.rod(black,a((i-1)/9),a(i/9),.0024,4);
  }
  function start(s){
    const id=s.site.id,where=sites[id];
    if(!where)return;
    const [x,y,z,face,name]=where,heading=face===1?0:PI;
    const manager=s.manager,{initial,capacity}=window.WorldConfig.rainShare;
    const owner=()=>manager.state.world?.progress.data||manager;
    const count=()=>owner().rainShare?.stock[id]??initial[id];
    const loan=()=>owner().rainShare?.from;
    const cells=order.map((index,i)=>{
      const [u,v]=slot(index);
      return [x+face*u,y+face*v,z+.104,heading+cos(i*6.86)*.21,1,i<count()];
    });
    // Update only this small page on a transfer. All four primary
    // material sheets can keep their full-resolution artwork.
    const atlas=s.addAtlas(512);
    art(s,count,atlas);
    s.part({...s.exterior,atlas},cabinet,[[x,y,z,heading]],32);
    for(const far of [false,true]){
      const part=s.part(s.exterior,m=>folded(m,far),cells,32);
      part.detail={distance:8.5,far};part.moving=true;
    }
    s.solid(x,y,.774,.372,z,1.044);
    s.solid(x,y+.157*face,.644,.041,z+1.045,.35);
    let move;
    function label(){
      if(loan())return count()===capacity?'伞架已满 · 查看还伞点':'归还爱心伞';
      return count()?'借爱心伞 · 免费':'已借完 · 查看借伞点';
    }
    function sync(){
      for(let i=0;i<cells.length;i++){
        const p=cells[i];
        p[1]=y+face*slot(order[i])[1];
        p[2]=z+.104;p[5]=i<count();
      }
      atlas.repaint(sign);
      s.revision++;
    }
    function act(){
      if(move||manager.scene&&manager.scene!==s)return;
      const state=owner(),take=!loan(),n=count();
      if(take?!n:n===capacity){
        const stock=state.rainShare?.stock||initial;
        const list=Object.keys(sites).filter(key=>take?stock[key]:stock[key]<capacity);
        manager.notify((take?'可借伞 · ':'可还伞 · ')+list.map(k=>sites[k][4]).join('、'));
        return;
      }
      const pool=state.rainShare??={stock:{...initial},from:null};
      pool.from=take?id:null;
      pool.stock[id]+=take?-1:1;
      const guide=manager.state.world?.interactions;
      if(guide?.destination?.startsWith('rain-'))guide.arrived(guide.destination);
      const i=take?n-1:n,cell=cells[i];
      sync();
      if(!manager.reducedMotion){
        move={cell,i,t:0,take};
        cell[5]=true;
        animate(0);
      }
      manager.audio.switch?.();
      const msg=take?'已借爱心伞 · 雨天步行自动撑开':'已还到'+name+' · 谢谢你';
      manager.notify(msg,'borrow');
      if(manager.state.world?.save?.()===false)manager.notify('爱心伞状态暂未写入存档');
    }
    const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
    function animate(dt){
      if(!move)return;
      move.t+=dt/.79;
      if(move.t>=1){move=null;sync();return}
      const {take,t,cell,i}=move,u=take?t:1-t;
      const v=slot(order[i])[1];
      cell[2]=z+.104+.582*ease(u/.535)-.148*ease((u-.832)/.168);
      cell[1]=y+face*(v-(v+.355)*ease((u-.549)/.355));
    }
    const action=s.action({x,y:y-face*.197,z:z+.911,r:1.71,aimed:true,facing:.47,priority:.17,
      enabled:()=>!move&&!s.carrying&&(s.viewer.y-y)*face<-.186,
      label,run:act});
    s.umbrellaRack={atlas,cells,action,count,loan,sync,x,y,z,face,get moving(){return !!move}};
    s.update(animate);
  }
  // Constrain both ends of the shaft at each point of the wrist swing.
  // Near a wall, swing below horizontal so the tip can move down rather
  // than through the glass. Preserve the component along the window.
  function carryFolded(g,p,barrier){
    const t=g.carry,length=1.115;
    const X=barrier?.x||0,Y=barrier?.y||0;
    const nx=X*cos(p.yaw)-Y*sin(p.yaw),ny=X*sin(p.yaw)+Y*cos(p.yaw);
    const room=Math.max(.25,barrier?.distance??Infinity);
    const start=-1.097-(PI/2-1.097)*ease((2.68-room)/1.057);
    const u=start+(-3.684-start)*t,v=-.025+.604*t;
    g.right+=.091*t;
    const tight=ease((1.37-room)/1.03);
    g.ahead+=.308*t+.072*tight*(1-t);
    const hand=g.right*nx+g.ahead*ny;
    const palm=Math.max(0,hand+.192-room);
    g.right-=nx*palm;
    g.ahead-=ny*palm;
    const dx=sin(u)*cos(v),dy=sin(v);
    let limit=(room-hand+palm-.138)/length;
    if(room<1.61){
      // If the shaft hung straight down the ferrule would force the
      // wrist up into the shoulder. Rotate away from the wall instead.
      // Reserve the component along the glass when computing this arc.
      const along=dx*ny-dy*nx,arc=Math.min(2.33,(1.61-room)*1.89);
      limit=Math.min(limit,cos(arc)*Math.sqrt(Math.max(0,1-along*along)));
    }
    const tip=Math.max(0,dx*nx+dy*ny-limit);
    g.closedSide=u;g.closedForward=v;
    if(tip>0){
      const a=dx-nx*tip,b=dy-ny*tip;
      const down=Math.sqrt(Math.max(0,1-a*a-b*b));
      g.closedSide=-PI-Math.atan2(a,down);
      g.closedForward=Math.asin(b);
    }
    const drop=-cos(g.closedSide)*cos(g.closedForward);
    if(room<.68){
      const lean=Math.max(0,.365-room)*ease((-ny-.49)/.46);
      g.ahead+=lean;
      g.wall={x:nx,y:ny,distance:room,lean};
    }
    const lift=(.192-.189*tight)*ease(t/.56)*(1-ease((t-.69)/.31));
    g.height=Math.max(g.height+t*.153+lift,length*drop-1.371);
  }

  // Keep the loan in the player's save, but the pose only in the current
  // play session. This also runs between streamed buildings.
  const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
  api.rainWalk=function(manager,dt,allowed,collision){
    const {state,scene}=manager,p=state.player;
    const loan=(state.world?.progress.data||manager).rainShare?.from;
    if(!loan||!allowed||!state.hp||state.mode!=='walk'){
      if(manager.rainGear)delete manager.rainGear;
      return;
    }
    const g=manager.rainGear??={level:0,hold:0,step:0,x:p.x,y:p.y,tilt:0,open:false};
    const walk=Math.min(.6,Math.hypot(g.x-p.x,g.y-p.y));
    g.x=p.x;g.y=p.y;
    g.hold=Math.max(0,g.hold-dt);
    const terrace=scene?.openAir?.(scene.viewer);
    const reserved=g.hold>0||scene?.inside&&!terrace||scene?.seated&&!scene.seated.court||scene?.carrying||
      scene?.merch?.pending||scene?.merch?.active||scene?.umbrellaRack?.moving;
    const passage=scene?.underpass;
    const barrier=passage?.barrier?.(scene.viewer);
    const opening=barrier?.distance??Infinity;
    const sky=Math.min(terrace?scene.patioCover(scene.viewer):Infinity,scene?.site.exposure(p.x,p.y,p.z+1.83)??Infinity,.23+(opening-1.61)*.49);
    // Hysteresis prevents repeated opening and closing on an eave boundary.
    let outside=state.rain&&!reserved&&sky>(g.open?1.02:1.31);
    if(outside&&scene){
      const a=scene.site.local(p.x,p.y);
      outside=scene.walkable(a.x,a.y,p.z+1.47,g.open?.938:1.113);
    }
    if(outside&&collision&&!terrace)outside=collision.canopyClear(p.x,p.y,g.open?.98:1.12);
    g.open=!!outside;
    const wet=!reserved&&state.rain;
    const packed=wet&&(!!barrier||passage?.contains(scene.viewer));
    // Opening the canopy and carrying the folded shaft are different.
    // Leave wetness and rain audio tied to the actual amount of cover.
    const carry=packed&&!g.open&&g.level<.185;
    const turn=g.turn||0;
    g.turn=!wet||manager.reducedMotion?+!!carry:Math.max(0,Math.min(1,turn+dt*(carry?2.12:-2.55)));
    g.carry=ease(g.turn);
    const before=g.level,stow=reserved||sky<.23;
    if(manager.reducedMotion||stow)g.level=+g.open;
    else if(dt){
      // Bound the remaining extension by actual clearance, even at a sprint.
      g.level=g.open?(g.turn?0:Math.min(1,before+dt/.726)):
        Math.max(0,Math.min(before-dt/(barrier?.485:state.rain?.318:.519),(sky-.23)/.79));
      g.tilt+=(Math.min(1,walk/dt/2.4)-g.tilt)*(1-Math.exp(-dt*9));
      g.step=(g.step+walk*4.04)%(2*PI);
    }
    if(before<.72&&g.level>=.72)manager.audio.fabric?.(true);
    if(before>.66&&g.level<=.66)manager.audio.fabric?.(false);
    g.held=g.level>0||g.turn>0||!!packed;
    if(g.held){
      const still=manager.reducedMotion,t=state.elapsed||0,down=1-g.level;
      const sway=still?0:g.tilt*sin(g.step)*.012+.0033*sin(t*2.3);
      const lift=still?0:g.tilt*cos(2*g.step)*.007+.0045*cos(t*2.17);
      const lower=ease((down-.257)/.743);
      g.right=-.216+sway-.169*lower;
      g.ahead=.385-.311*lower;
      g.height=-.414+lift-.187*lower;
      g.closedSide=g.closedForward=undefined;
      g.wall=null;
      if(packed||g.turn)carryFolded(g,scene?.viewer??p,barrier);
      g.side=.174-sway*.44;g.forward=-.247-lift*.67;
      g.fold=ease(down/.838);
    }
  };
  api.umbrellaRack=start;
  api.rainStations=sites;
})();
