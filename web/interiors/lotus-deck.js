// Waterfront tables share the frame of waterfront.py. The original
// cantilever arms and canopies stay in the outdoor mesh, including the
// wood deck and both openings in its railing.
'use strict';
(() => {
  const api=window.SJTUInteriors,{cos,sin,PI,hypot}=Math;
  const groups=[
    [16.7,-6.59,-1],[20.49,-6.55,1],[27.41,-6.5,1],
    [16.8,-9.56,-1],[25.26,-9.78,1],[28.48,-10.05,1]
  ];
  const h=.41,iron='metal:383430',trim='metal:757671',ash='oak:bb9069';
  const cover=groups.map(([u,v])=>[v,31-u,0,0,h+2.71,0,1.395]);
  const finish=new Set([0x686564,0x2c2e30,0x8ba7be]);
  function replace(a,b,c,tag){
    // Packed BGR palette of the six original outdoor sets. A post of
    // the brown deck railing shares the volume of the last armchair.
    if(!finish.has(tag)||a.x> -5.35||a.x< -11.25)return false;
    if(a.z<.396||a.z>1.265||b.z<.396||b.z>1.265||c.z<.396||c.z>1.265)return false;
    return groups.some(([u,v])=>[a,b,c].every(p=>(p.x-v)**2+(p.y+u-31)**2<1.043**2));
  }
  function seat(m){
    m.contact(0,0,0,.928,.846,.569);
    for(const i of [-1,1]){
      for(const j of [-1,1]){
        const x=i*.221,y=j*.235;
        m.rod(iron,[x,y,.015],[i*.201,j*.171,.584],.015,9);
        m.post('rubber:252323',x,y,.001,.019,.036,8);
        m.contact(x,y,.002,.125,.097,.684);
      }
      m.rod(iron,[i*.201,-.182,.584],[i*.201,.171,.584],.018,9);
      m.rod(iron,[i*.201,-.182,.564],[i*.195,-.217,.813],.017,9);
      m.rod(iron,[-.204,i*.169,.403],[.204,i*.169,.403],.016,9);
      m.slab('oak:977451',i*.206,-.015,.586,.051,.354,.025,.019);
      m.box(trim,.202*i,-.08,.597,.006,.008,.015);
    }
    m.rod(iron,[-.197,-.207,.803],[.197,-.207,.803],.014,9);
    for(let j=0;j<5;j++)m.slab(ash,0,.079*(j-2),.423,.397,.073,.046,.019);
    for(let j=0;j<3;j++)m.slab(ash,0,-.208,.638+j*.063,.391,.036,.058,.008);
    for(const side of [-1,1])for(let j=0;j<3;j++){
      const x=side*.171,z=.668+j*.062;
      m.rod(trim,[x,-.228,z],[x,-.187,z],.007,7);
    }
  }
  function table(m){
    m.contact(0,0,0,1.308,1.322,.614);
    m.post(iron,0,0,.004,.257,.031,25,.231);
    m.post('metal:434241',0,0,.035,.231,.025,25,.114);
    m.post(iron,0,0,.047,.051,.65,12,.046);
    m.post(trim,0,0,.611,.053,.047,12);
    m.post(iron,0,0,.669,.053,.063,14,.178);
    m.post('metal:505157',0,0,.727,.404,.017,30,.422);
    m.post('metal:797979',0,0,.744,.423,.024,30);
    m.post('melamine:757578',0,0,.768,.422,.008,30,.416);
    for(const j of [-1,1])for(const k of [-1,1]){
      m.rod(iron,[0,0,.503],[.196*j,.196*k,.736],.012,7);
    }
  }
  function pendant(m){
    m.post('metal:59595b',0,0,-.131,.017,.135,9);
    m.post('metal:705841',0,0,-.167,.073,.056,12,.041);
    m.post('lantern:ffe1a9',0,0,-.283,.047,.116,12,.067);
    m.post(iron,0,0,-.297,.051,.023,12);
    for(let i=0;i<4;i++){
      const x=cos(i*PI/2),y=sin(i*PI/2);
      m.rod(iron,[.052*x,.052*y,-.286],[.071*x,.071*y,-.159],.005,6);
    }
  }
  // Top centres of existing 130 mm posts from waterfront.bridge.
  // Fixtures are fictional, mounted clear of the 2 m walking surface.
  function beacons(s,lamps){
    const caps=[[-8,1.06],[-10,-4.25],[-11,10.104],[-14.761,10.606],
      [-19.439,8.52],[-23.921,10.161],[-28.499,8.964],[-33.313,10.935],
      [-38.103,8.534],[-42.825,10.89],[-47.295,6.747]];
    const lights=lamps.map(([x,y,z])=>[x,y,z-.184,4.368]);
    const posts=caps.map(([x,y])=>{
      const z=h+1.05;
      s.illuminate(x,y,z+.084,4.051);lights.push([x,y,z+.084,4.051]);
      return [x,y,z];
    });
    s.part(s.exterior,m=>{
      m.box('metal:453732',0,0,-.007,.142,.142,.032);
      m.box('metal:6b5446',0,0,.025,.124,.124,.017);
      m.box('lantern:ffda9e',0,0,.042,.106,.106,.083);
      for(const u of [-1,1])for(const v of [-1,1])
        m.box('metal:453732',.053*u,.053*v,.04,.011,.011,.087);
      m.box('metal:47372c',0,0,.124,.143,.143,.014);
      m.box('metal:786055',0,0,.138,.124,.124,.009);
      m.box('solarGlass:283745',0,0,.147,.106,.106,.003);
    },posts,72);
    // Campus wood and the live props are rendered by different passes.
    // Both use the same lamp positions. There are no road lights here.
    s.pierLights=new Float32Array(lights.flatMap(([x,y,z,r])=>{
      const p=s.site.world(x,y,z);
      return [p.x,p.y,z,r];
    }));
  }
  function deck(s){
    const chairs=[],tables=[],lamps=[],water=s.lotus.deck=[];
    const bounds={x:-10.753,y:1.002,X:-5,Y:15.738};
    s.platform(bounds.x,bounds.y,bounds.X,bounds.Y,h,false,true);
    // The bridge crosses x = -11 obliquely, so the ends of the two
    // railings sit 2.59 m apart. Leave the road-side spur open as well.
    const rail=(x,y,X,Y)=>s.partition(x,y,X,Y,h,.998,.069);
    rail(-11,1.06,-11,7.516);rail(-11,10.104,-11,15.94);
    rail(-11,15.94,-5,15.94);
    rail(-11,1.06,-10,1.06);rail(-8,1.06,-5,1.06);
    for(const [y,Y] of [[1,5.3],[9,17]])s.block(-5.093,y,-2,Y,h,1.097);
    // Count only public indoor seats on the room plan. Each outdoor chair
    // has a separate approach and return test against the deck and its rails.
    for(const [j,[u,v,side]] of groups.entries()){
      const x=j===5?-9.577:v,y=j===5?2.639:31-u,b=31-u-side*1.33;
      tables.push([x,y,h]);lamps.push([v,31-u,h+2.696]);
      s.illuminate(v,31-u,h+2.479,4.368);
      s.solid(x,y,.773,.773,h,.777);
      s.solid(v,b,.902,.389,h,.089);
      s.solid(v,b-side*.088,.141,.297,h,2.479);
      for(let i=0;i<3;i++){
        const a=i*2*PI/3+u,dx=cos(a),dy=sin(a);
        const X=x+dx*.802,Y=y+dy*.802,yaw=-PI/2-a;
        const id='水岸 '+String(water.length+1).padStart(2,'0');
        chairs.push([X,Y,h,-yaw]);s.solid(X,Y,.465,.465,h,.824);
        const t=s.seat({id,x:X,y:Y,z:h,yaw,pitch:-.157,eye:1.204,court:true,zone:s.exterior,
          table:j,room:'shore',reach:1.573,label:'坐到伞下',place:'捭阖塘 · 九曲桥',
          desk:[x+dx*.188,y+dy*.188,h+.777],
          approach:p=>p.x>bounds.x&&p.x<bounds.X&&p.y>bounds.y&&p.y<bounds.Y&&
            (p.x-X)*dx+(p.y-Y)*dy>-.212&&hypot(p.x-X,p.y-Y)<1.656,
          photo:{label:'拍下捭阖塘',run:()=>s.manager.state.album?.take()}
        });
        t.action.enabled=(p=s.viewer)=>!t.owner&&Math.abs(p.z-h)<.146&&t.approach(p);
        water.push(t);
      }
    }
    s.part(s.exterior,seat,chairs,60);
    s.part(s.exterior,table,tables,68);
    s.part(s.exterior,pendant,lamps,43);
    beacons(s,lamps);
  }
  // Assign the existing timbers a grain direction once, before upload.
  // World mesh alpha 64..254 encodes an unoriented horizontal axis, 255
  // is vertical. Restrict the packed colours to the waterfront map cells.
  const cedar=new Set([0x334775,0x2b3b60,0x526e98,0x64799b,0x5a6f91,0x6980a0,0x617493,0x657d9c]);
  function timber({bytes,cells}){
    const f=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    const m=new Uint32Array(f.buffer,f.byteOffset,f.length);
    for(const cell of cells){
      if((cell.x+107.84)**2+(cell.y-348.1)**2>(cell.r+36)**2)continue;
      const end=(cell.start+cell.count)*5;
      for(let i=cell.start*5;i<end;i+=15){
        if(!cedar.has(m[i+4])||f[i+2]>1.465||f[i+2]<.009||
            (f[i]+107.84)**2+(f[i+1]-348.1)**2>1296)continue;
        let a=0,b=0,w=-1,u=0,v=0,l=-1;
        const height=Math.max(f[i+2],f[i+7],f[i+12])-Math.min(f[i+2],f[i+7],f[i+12]);
        for(let j=0;j<3;j++){
          const s=i+j*5,t=i+(j+1)%3*5;
          const x=f[t]-f[s],y=f[t+1]-f[s+1],d=x*x+y*y;
          if(d>w){u=a;v=b;l=w;a=x;b=y;w=d}
          else if(d>l){u=x;v=y;l=d}
        }
        // On top faces ignore the diagonal, across both triangles.
        let axis=255;
        if(height*height<l||height<.028)
          axis=64+(Math.round(Math.atan2(v,u)*191/PI)+191)%191;
        for(let j=i+4;j<i+15;j+=5)m[j]|=axis<<24;
      }
    }
  }
  api.lotusDeck={cover,deck,replace,timber};
})();
