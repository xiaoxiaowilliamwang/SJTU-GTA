// Playable central court, in the local coordinate frame from east8.py.
// The open modular sculpture faces east, towards the glazed east wall.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {sin,cos,PI}=Math,half=PI/2;
  const base=.061,stone='stone:dedace',trim='metal:43484a',edge='metal:827a70';
  // Morning and evening views of the same eight places, photographed
  // in this game by qa/interior_prints.py. No external images or requests.
  const printNames=['思源门','思源湖','主图书馆','燕云亭','菁菁堂','致远湖','百岁雄风','南区体育场'];
  function pictures(s){
    const sprite=document.getElementById?.('courtPrints');
    const panels=[];
    for(let i=0;i<16;i++){
      const key='memory'+i;
      panels.push(key);
      s.atlas.add(key,154,170,(ctx,w,h)=>{
        api.art.background(ctx,w,h,'f5eee1');
        if(sprite?.naturalWidth){
          ctx.drawImage(sprite,i%8*192,Math.floor(i/8)*192,192,192,4,4,146,141);
        }
        api.art.text(ctx,printNames[i>>1],6,157,14,'323333',650);
        api.art.text(ctx,i%2?'17:30':'08:00',148,157,13,'98322f',600,'right');
      });
    }
    // A cold network can deliver the sheet after the geometry was staged.
    if(sprite&&!sprite.complete)sprite.addEventListener('load',()=>{
      for(const key of panels)s.atlas.repaint(key);
    },{once:true});
  }
  function flipPanel(s,i,x,y,z){
    const pose=[x,y,z,0],name=printNames[i];
    const cell={i,pose,name,target:0,t:0};
    s.courtPrints[i]=cell;
    s.part(s.exterior,m=>{
      m.box('metal:e2bda0',0,0,.017,.021,.265,.262);
      for(const d of [-1,1]){
        m.sign('memory'+(i*2+Number(d<0)),d*.011,0,.021,.253,.253,d*half);
        m.face('glass:d5eaf1',d*.012,0,.02,.255,.255,d*half);
      }
    },[pose]);
    // A vertical pin keeps every corner inside the red module throughout
    // the turn. The two interaction points sit on the visible outer faces.
    for(const d of [-1,1]){
      const next=()=>((d<0)!==!!cell.target)?'晨景':'暮色';
      s.action({x:x+d*.194,y,z:z+.151,r:1.928,inspect:true,aimed:true,precise:true,facing:.43,
        enabled:()=>!s.turningPrint,
        label:()=>name+' · 翻至'+next(),run:()=>{
          if(s.turningPrint)return;
          s.turningPrint=cell;
          s.manager.notify('《交大映像》　'+name+' · '+next());
          cell.target=1-cell.target;
          s.manager.audio?.switch();
        }});
    }
  }
  function letters(s){
    pictures(s);
    s.courtPrints=[];
    const pins=[5,19,48,37,77,87,115,124];
    const fixed=[1,17,32,60,66,73,97,109,137],plaques=[];
    s.update(dt=>{
      for(const p of s.courtPrints){
        if(p.t===p.target)continue;
        const step=s.manager.reducedMotion?1:dt/.57;
        p.t=p.target?Math.min(1,p.t+step):Math.max(0,p.t-step);
        p.pose[3]=PI*p.t*p.t*(3-2*p.t);
        if(p.t===p.target)s.turningPrint=null;
      }
    });
    // Place reversible panels near eye height. Reserve the lowest row
    // for fixed prints near the rim so the case won't obscure the image.
    const shapes=[
      ['11111','10000','10000','11111','00001','00001','11111'],
      ['00111','00010','00010','00010','00010','10010','11110'],
      ['11111','00100','00100','00100','00100','00100','00100'],
      ['10001','10001','10001','10001','10001','10001','11111']
    ];
    const unit=.303,width=5*unit,gap=.132,x=5.64,y=8.751;
    const colors=['e62d39','ce1e28','c51a2c','ee3440','dd1d2f'];
    const poses=[[],[],[],[],[]],sheets=[];
    for(const [n,rows] of shapes.entries()){
      const v=y+(n-1.5)*(width+gap);
      s.solid(x,v,.385,width,base,2.181);
      for(const [i,row] of rows.entries())for(let j=0;j<row.length;j++)if(row[j]==='1'){
        const k=n*35+i*5+j,Z=base+.054+(6-i)*unit;
        const Y=v+(j-2)*unit;
        poses[(k*31+i*j)%5].push([x,Y,Z]);
        const id=pins.indexOf(k),still=fixed.indexOf(k);
        if(id>=0)flipPanel(s,id,x,Y,Z);
        else if(still>=0)plaques.push([Y,Z,still]);
        else if((k*7%13)<9)sheets.push([x+.115*cos(k*1.3),Y,Z]);
      }
    }
    const coat='bb2029';
    for(const [i,group] of poses.entries()){
      s.part(s.exterior,m=>{
        const tint=colors[i],w=unit-.005;
        for(const d of [-1,1]){
          m.box(tint,0,d*w*.474,0,.367,.016,w);
          m.box(tint,0,0,d<0?0:w-.015,.367,w-.029,.015);
          m.box(coat,.177,d*w*.438,.008,.021,.023,w-.014);
        }
        m.box('8d202b',-.17,0,0,.009,w,.023);
        m.box('metal:e04438',.184,0,.003,.007,w-.024,.011);
        m.box('metal:e04438',.184,0,w-.017,.007,w-.024,.011);
      },group);
    }
    s.part(s.exterior,m=>{
      m.box('d42b34',0,0,.01,.022,unit-.021,unit-.025);
      m.box('metal:f5ac91',.013,-.09,.029,.004,.014,.014);
    },sheets);
    s.part(s.exterior,m=>{
      for(let i=0;i<4;i++){
        const v=y+(i-1.5)*(width+gap);
        m.box(edge,x,v,base,.416,width+.013,.052);
        m.contact(x,v,base,.935,width*1.82,.72);
      }
      for(const {pose:[u,v,h]} of s.courtPrints){
        for(const t of [.009,.272])m.post('metal:615348',u,v,h+t,.008,.023,6);
        for(const d of [-1,1])m.box('metal:f1d79b',u+d*.19,v,h+.009,.013,.088,.013);
      }
      for(const [v,h,n] of plaques){
        const u=x+(h<1?(n%2?-.153:.153):.117*sin(n*2.32));
        m.box('metal:cab7a1',u,v,h+.013,.013,.276,.266);
        for(const d of [-1,1]){
          const index=(5+n*3+Number(d<0))%16;
          m.sign('memory'+index,u+d*.007,v,h+.017,.263,.26,d*half);
        }
      }
      m.contact(x,y,base,2.91,9,.319);
    });
  }
  // Keep the curved benches out of the indoor seat picker. The normal
  // of each group of eight boards also defines which side is accessible.
  function courtRest(s,x,y,r,first){
    const {state}=s.manager;
    for(let j=0;j<3;j++){
      const a=(first+j*4+1.5)*PI/16,dx=cos(a),dy=sin(a);
      const u=x+(r-.164)*dx,v=y+(r-.164)*dy;
      const n=(s.courtSeats?.length||0)+1;
      const seat=s.seat({
        court:true,id:'中庭 0'+n,x:u,y:v,z:base,room:'court',reach:1.545,
        yaw:half-a,pitch:n===2?.096:-.044,eye:1.199,label:'坐下休息',
        approach:p=>(p.x-u)*dx+(p.y-v)*dy>.267,
        rest(dt){
          if(state.world)state.world.stats.energy=Math.min(100,state.world.stats.energy+dt*.72);
        }
      });
      const photo={label:'拍下中庭',run:()=>state.album.take()};
      Object.defineProperty(seat,'extra',{get:()=>!s.ease&&state.album?.available()?photo:null});
      seat.action.enabled=(p=s.viewer)=>!seat.owner&&Math.abs(p.z-base)<.18&&seat.approach(p);
    }
  }
  // Two short tapered boards per stone segment. Cutting parallel to
  // each joint keeps the drainage gap the same width at both rims.
  function boards(m,x,y,r,a,i){
    for(const side of [-1,1]){
      const angle=a+side*PI/64,c=cos(angle),s=sin(angle),k=Math.tan(PI/64);
      const xy=(u,v,h)=>[x+u*c-v*s,y+u*s+v*c,base+h];
      const outline=(inset,h)=>{
        const near=r-.408+inset,far=r+.009-inset;
        const low=k*near-.004-inset,high=k*far-.004-inset;
        return [xy(near,-low,h),xy(far,-high,h),xy(far,high,h),xy(near,low,h)];
      };
      const bottom=outline(0,.427),lip=outline(0,.472),top=outline(.005,.477);
      const oak=['oak:b58050','oak:a46b40','oak:af7649','oak:ab7048','oak:ae774c'][(i*2+(side>0?1:0))%5];
      m.quad(oak,...top);
      for(let j=0;j<4;j++){
        const next=(j+1)%4;
        m.quad(oak,bottom[j],bottom[next],lip[next],lip[j]);
        m.quad(oak,lip[j],lip[next],top[next],top[j]);
      }
      m.quad('4a382a',...bottom.reverse());
      for(const d of [.063,.341]){
        const [u,v,z]=xy(r-d,0,.477);
        m.box('metal:594f47',u,v,base+.418,.072,k*(r-d)*2-.001,.009,angle);
        m.post('metal:756556',u,v,z,.007,.0018,7);
        m.box('493e35',u,v,z+.0018,.009,.0017,.0003,angle+i);
      }
    }
  }
  // Follow the actual leaders from foliage6.crown and environment.plant.
  // Keep the bark continuous above eye height. Each last ring converges
  // inside the existing trunk where the leaves and branches take over.
  function trunk(m,tree,scale){
    const plane=tree==='tree_plane_near',osmanthus=tree==='tree_osmanthus_0';
    const h=plane?13:10,tr=plane?.24:.205;
    const ground=.008/scale;
    // Height, centre x/y, radius, amount of root flare.
    const rings=osmanthus?[
      [ground,-.002,-.009,.177,.142],[.086,-.004,-.016,.175,.073],[.34,-.01,-.039,.168,.027],
      [.68,-.017,-.069,.161,0],[1.276,-.03,-.121,.137,0],
      [1.91,-.03,-.121,.119,0],[2.64,-.03,-.121,.098,0],[2.9,-.03,-.121,.064,0]
    ]:[
      [ground,0,0,tr*1.28,.289],[.083,0,0,tr*1.256,.217],[.266,0,0,tr*1.231,.096],
      [.756,0,0,tr*1.178,.022],[1.325,0,0,tr*1.102,0],
      [h*.226,-.026,.05,tr*1.053,0],[h*.31,.093,.081,tr*.967,0],
      [h*.418,.017,.26,tr*.826,0],[h*.517,.188,.1,tr*.683,0],[h*.562,.127,.072,tr*.385,0]
    ];
    const count=32,finish=plane?'bark:897760':'bark:715c48';
    const at=(i,j)=>{
      const a=2*PI*i/count,[z,x,y,b,f]=rings[j];
      const rib=Math.max(0,cos(5*a+sin(a*3)-z*.314))**3;
      const r=b+f*(.18+.69*rib+.09*cos(9*a))+.004*cos(12*a+z*2);
      return [x+r*cos(a),y+r*sin(a),z];
    };
    for(let i=0;i<count;i++)for(let j=1;j<rings.length;j++){
      m.quad(finish,at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),
        [i*1.442/count,rings[j][0]*scale,(i+1)*1.442/count,rings[j-1][0]*scale]);
    }
    m.contact(0,0,ground+.002,.829/scale,.773/scale,.758);
  }
  function leafFall(s,trees){
    const tones=['9e7336','adb056','755330'],poses=tones.map(()=>[]);
    for(const [x,y,r,tree,scale,first] of trees){
      s.part(s.exterior,m=>trunk(m,tree,scale),[[x,y,base+.43,y,scale]],26);
      for(let i=0;i<39;i++){
        const t=i*2.4+x;
        const outer=i<9;
        const d=outer?r+.123+.212*cos(t*3.71)**2:.264+(r-.806)*sin(t*3.28)**2;
        const h=outer?base+.001:base+.439;
        poses[i%3].push([x+d*cos(t),y+d*sin(t),h,t*2.4,.673+.31*sin(t)**2]);
      }
      if(first!=null){
        const t=(first-.87)*PI/16;
        poses[1].push([x+(r-.233)*cos(t),y+(r-.233)*sin(t),base+.419,t-.1,.834]);
      }
    }
    for(const [i,group] of poses.entries())s.part(s.exterior,m=>F.fallenLeaf(m,tones[i]),group,13);
  }
  function island(s,x,y,r,tree,scale,first){
    if(first!=null)courtRest(s,x,y,r,first);
    const shrubCount=Math.ceil(r*7);
    s.part(s.exterior,m=>{
      m.post('stone:b8b3aa',x,y,base,r-.076,.361,32);
      m.post(stone,x,y,base+.31,r,.108,32);
      m.post('soil:765c43',x,y,base+.415,r-.405,.023,32);
      m.contact(x,y,base+.439,r*1.61,r*1.61,.59);
      m.contact(x,y,base,3.49*r,3.49*r,.66);
      for(let i=0;i<32;i++){
        const a=PI*i/16;
        m.box('928a7f',x+(r-.19)*cos(a),y+(r-.19)*sin(a),base+.417,.368,.009,.003,a);
        if(first!=null&&(i-first+32)%32<12)boards(m,x,y,r,a,i);
      }
    });
    // A ring of smaller collision volumes preserves the curved paving edge.
    const n=Math.ceil(8*r),w=2*r*sin(PI/n);
    for(let i=0;i<n;i++){
      const a=i*2*PI/n;
      s.solid(x+(r-w*.57)*cos(a),y+(r-w*.57)*sin(a),w,w,base,.447);
    }
    s.solid(x,y,r*1.21,r*1.21,base,.45);
    s.plant(tree,x,y,base+.43,scale,y);
    for(let j=0;j<shrubCount;j++){
      const a=j*2*PI/shrubCount;
      // Prune the shrubs beside the seat, allowing a clear shoulder line.
      const delta=first==null?0:Math.cos(a-(first+5.5)*PI/16);
      const trim=Math.max(0,Math.min(1,(delta+.06)*2.77)),d=r-.774-.142*trim;
      s.plant('shrub',x+d*cos(a),y+d*sin(a),base+.42,(.507+.088*sin(j*8.13))*(1-.329*trim),a*7.11);
    }
  }
  function paving(s){
    s.wetLevel=p=>p.y>=-12&&p.y<38?base:0;
    s.part(s.exterior,m=>{
      m.box('paving:cdcac1',6.87,7.722,.032,24.3,20.819,.029);
      for(const x of [-3.589,16.632]){
        m.box('paving:aea79c',x,7.491,base,.356,20.241,.006);
        m.box(trim,x,7.491,base+.006,.057,20.23,.005);
      }
      for(const y of [1.1,15.812]){
        m.box('paving:bcbab0',6.821,y,base,.012+23.388,.298,.003);
        for(const d of [-1,1])m.box('stone:878b8c',6.821,y+d*.149,base+.001,23.4,.019,.004);
      }
      // Stainless drain with a side channel below the glass entrance.
      m.box(trim,11.8,-1.171,base,10.673,.094,.015);
      for(let i=-87;i<=87;i++)m.box('metal:a29f93',11.8+i*.061,-1.171,base+.014,.037,.086,.005);
      for(const [x,y] of [[-1.9,3.9],[15.16,13.66],[15.16,4.29]]){
        m.post('metal:696c69',x,y,base,.313,.009,28);
        m.post('metal:808381',x,y,base+.008,.279,.005,28);
        for(let i=-2;i<=2;i++)m.box('4a4f4b',x+i*.079,y,base+.012,.023,.347,.004);
      }
    });
    s.platform(-5.21,-2.69,18.99,18.07,base,false);
    for(const [x,y] of [[-3.414,2.11],[14.761,14.39]]){
      s.part(s.exterior,m=>{
        m.slab(trim,x,y,base,.224,1.349,1.817,.043);
        m.box('952630',x,y,1.878,.263,1.384,.068);
        m.sign('toClass',x-.115,y,1.36,1.258,.394,-half);
        m.sign('entry',x-.115,y,.911,1.258,.394,-half);
        m.sign('rest',x-.115,y,.462,1.258,.394,-half);
        m.sign('exit',x+.115,y,1.327,1.253,.393,half);
        m.sign('directory',x+.115,y,.137,.819,1.119,half);
        m.box('metal:9ca3a1',x,y,base,.244,1.373,.069);
        m.contact(x,y,base,1.15,2.471,.74);
      });
      s.solid(x,y,.245,1.376,base,1.886);
    }
  }
  // North gallery. Preserve the surveyed stagger in east8.py's wave().
  // The wall follows the slight angle of the northern wing. Build the cut,
  // the canopies and their weather footprint from the same dimensions.
  const lo=-4.96,hi=24.806,rise=3.98,slope=1.32/30.09,a=-Math.atan(slope);
  const rear=22.24-5.19*slope-.29,front=rear-1.96,R=4.19,reach=1.29;
  const arcs=[1,2,3,4].map(k=>({x:16.2-3.69*k,z:k*rise}));
  api.northGallery={
    cut:[lo,16.96,.055,hi,22.355,17.24],
    cover:[[lo,front,hi,24,rise*4+.056,slope],
           ...arcs.map(({x,z})=>[x,front+reach,0,0,z+.056,slope,R])]
  };
  function galleryDeck(m,xc,z){
    const rail='metal:363739',white='stone:fdfbf4',soffit='dbdcd7';
    const limit=Math.acos(reach/R),span=Math.sin(limit)*R,points=[];
    // Shared profile rings keep the mortar courses tangent to the curve.
    // End points are the exact intersection with the straight fascia.
    const add=(x,t)=>points.push((inset,h)=>{
      const turn=t===undefined?0:t;
      const X=x-inset*sin(turn);
      return [X,front+(t===undefined?inset:reach-(R-inset)*cos(turn))-slope*X,z+h];
    });
    add(lo-.06);
    for(let j=-12;j<=12;j++){
      const t=limit*j/12;
      add(xc+R*sin(t),t);
    }
    add(hi+.06);
    let length=0;
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],A=p(0,0),B=q(0,0),d=Math.hypot(B[0]-A[0],B[1]-A[1]);
      const strip=(color,v,h,V,H)=>m.quad(color,p(v,h),q(v,h),q(V,H),p(V,H),[length,H,length+d,h]);
      const back=(c,h)=>[c[0],22.41,z+h];
      // Continuous concrete slab with a drip groove below the nose.
      strip(white,0,-.371,0,.058);
      strip('bbb6ab',0,.058,.06,.081);
      strip('bond:be5f51',.06,.081,.06,.912);
      strip('stone:cdb8a9',.06,.912,.235,.912);
      strip('bond:9d463c',.235,.912,.235,.074);
      strip(white,.243,-.371,0,-.371);
      strip('b3b0a9',.243,-.278,.243,-.371);
      m.quad(soffit,p(.243,-.278),back(A,-.278),back(B,-.278),q(.243,-.278));
      m.quad('stone:b9b4ad',p(.235,.074),q(.235,.074),back(B,.074),back(A,.074));
      m.rod(rail,p(.133,1.131),q(.133,1.131),.028,7);
      const n=Math.ceil(d/1.38);
      if(i===1||i===points.length-1||i%3===2){
        const v=p(.133,0),w=q(.133,0);
        for(let j=0;j<n;j++){
          const x=v[0]+j/n*(w[0]-v[0]),y=v[1]+j/n*(w[1]-v[1]);
          m.box(rail,x,y,z+.91,.03,.029,.224,a);
        }
      }
      length+=d;
    }
    for(const p of [points[0],points.at(-1)]){
      const [x,y]=p(0,0),H=z>15?1.096:3.68;
      // Returns close both open ends where the gallery meets the side walls.
      m.box('brick:a44b3d',x,(22.446+y)*.5,z+.058,.24,22.446-y,H,a);
      m.box(white,x,(22.46+y)*.5,z-.37,.269,22.46-y,.436,a);
    }
    for(let i=0;i<=8;i++){
      const x=lo+i*(hi-lo)/8,dx=x-xc;
      const depth=1.992+Math.max(0,Math.sqrt(Math.max(0,R*R-dx*dx))-reach);
      m.box('e9e9e5',x,rear-slope*x-depth*.5,z-.493,.237,depth-.28,.228);
    }
  }
  function northGallery(s){
    const count=7,step=(hi-lo)/count,spacing=step/cos(a);
    for(const {x,z} of arcs)s.part(s.exterior,m=>galleryDeck(m,x,z));
    const bays=[],lamps=[];
    for(let j=0;j<count;j++){
      const x=lo+step*(j+.5),y=rear-slope*x;
      for(let i=0;i<4;i++)bays.push([x,y,i*rise,a]);
      lamps.push([x,y-1.16,rise-.28,a]);
      s.illuminate(x,y-1.16,rise-.461,6.29);
      s.solid(x,y-.109,step+.022,1.46,0,16.13);
    }
    // Recess the dark, full-height glazing behind a brick reveal.
    s.part(s.exterior,m=>{
      const w=spacing/2-.49;
      for(const side of [-1,1]){
        m.box('brick:a24d42',side*(.496+w/2),.235,.054,w+.024,.47,3.67);
        m.box('metal:353638',side*.462,.129,.132,.062,.118,2.652);
      }
      m.box('brick:964439',0,.229,2.812,.994,.451,.896);
      m.box('brick:a45145',0,.236,.049,1.01,.469,.208);
      m.box('222933',0,.236,.233,1.021,.081,2.593);
      m.box('33414a',0,.178,.291,.882,.094,1.934);
      m.box('404c54',0,.178,2.298,.882,.094,.438);
      for(const z of [.265,2.26,2.774])m.box(trim,0,.1,z,.912,.125,.063);
      m.box(trim,0,.112,.27,.039,.05,1.994);
      m.quad('glass:8094a2',[-.432,.08,.285],[.432,.08,.285],[.432,.08,2.762],[-.432,.08,2.762]);
      m.box('stone:91847e',0,-.038,.063,spacing,.082,.162);
      m.box('stone:928477',0,.036,.212,1.106,.234,.065);
      m.box('stone:847d74',0,.063,2.796,1.096,.163,.048);
    },bays);
    s.part(s.exterior,m=>{
      m.box('metal:726f66',0,0,-.036,.843,.195,.046);
      m.box('lit:fff0d9',0,0,-.044,.786,.13,.01);
    },lamps,40);
    s.part(s.exterior,m=>{
      m.box('paving:c1bdb5',(hi+lo)/2,20.39,.031,hi-lo,4.517,.03);
      const x=(hi+lo)/2,y=rear-slope*x;
      m.box('brick:af5446',x,y-.545,.054,spacing*count,.406,.347,a);
      m.box('stone:b39384',x,y-.545,.394,spacing*count,.426,.048,a);
      m.box('stone:98796d',x,y-.545,.058,spacing*count,.424,.107,a);
      for(const side of [lo,hi]){
        const top=rear-slope*side;
        m.box('brick:a24d42',side,top-.165,.028,.29,1.724,rise-.389,a);
      }
    });
    // The western end turns into a glazed landing at each storey.
    // Glazing sits proud of the old flat mullion textures on the end wall.
    s.part(s.exterior,m=>{
      for(let k=0;k<4;k++){
        const z=k*rise;
        const x=lo+.107,y=18.707,h=k?2.74:3.445,foot=k?.911:.133;
        m.box('394c58',x-.218,y,z+foot,.077,2.81,h);
        for(let i=0;i<3;i++){
          m.box(k===1?'879ca7':'657984',x-.173,y+(i-1)*.92,z+foot+.029,.043,.87,h-.043);
        }
        F.glazing(m,x-.042,y,z+foot,2.838,h,3,half,.846,'exposed');
        m.box('metal:283340',x-.034,y,z+foot-.041,.084,2.874,.086);
        if(k){
          m.box('brick:b95949',x-.055,y,z+.051,.236,2.899,.856);
          m.box('stone:b89985',x-.046,y,z+.891,.245,2.89,.052);
          m.rod(trim,[x+.033,y-1.376,z+1.128],[x+.033,y+1.389,z+1.128],.027,6);
          for(const Y of [y-1.348,y,y+1.348])m.box(trim,x+.033,Y,z+.922,.032,.036,.195);
        }
        m.box('stone:f6f4ed',x-.039,y,z+rise-.366,.397,2.948,.424);
      }
      m.box('brick:b95949',lo+.05,18.709,rise*4+.047,.273,2.888,.821);
      m.box('stone:cfb3a4',lo+.059,18.709,rise*4+.862,.28,2.904,.055);
      m.box('stone:dddcd2',lo+.051,18.731,.041,.346,2.904,.103);
      m.box('brick:9a4436',lo+.011,17.247,.036,.252,.159,rise*4+.889);
    });
    s.block(lo-.6,17.19,lo+.151,20.88,0,16.13);
    s.platform(lo,18,hi,22.39,base,false);
  }
  function westBridge(s){
    // The west link is rotated slightly away from the long axis of the
    // courtyard. Preserve the opening of the existing underpass.
    const slope=2.28/25.42,a=-Math.atan(slope);
    const x=y=>-7.47+(y+3.18)*slope+.179;
    s.part(s.exterior,m=>{
      // The two upper floors now belong to the glazed west passage.
      m.box('stone:ebebe6',x(8.017),8.017,3.38,.328,19.255,.438,a);
      m.box('metal:a39c93',x(8.017)+.179,7.996,3.445,.08,19.29,.046,a);
      for(const y of [-.49,2.74,9.167,12.331,15.38]){
        m.box('brick:a84738',x(y)+.021,y,.05,.386,.976,3.327,a);
      }
      for(const v of [3.32,8.911]){
        m.box('brick:9d4135',x(v)+.03,v,.04,.452,.36,3.341,a);
        m.box('stone:d1c8b8',x(v)+.035,v,.024,.551,.467,.379,a);
      }
      // Hanging signs are bilingual and readable from both ends of the arcade.
      const y=6.33;
      F.suspended(m,'entry',-8.63,y,2.684,2.243,.701,-half+a,3.737);
      m.sign('exit',-8.593,y,2.704,2.215,.686,half+a);
    });
    s.part({...s.exterior,light:.918},m=>{
      for(let j=0;j<4;j++){
        const u=-7.76-j*2.694,v=6.21+j*.249;
        F.light(m,u,v,3.661,2.67,.137,half+a);
      }
    });
  }
  function planting(s){
    // Lower planting below the line of sight of a seated window user.
    for(const [x,y,id,sc] of [[2.54,-20.68,'tree_camphor_near',.714],
        [-4.884,-29.159,'tree_plane_near',.631],[-9.1,-18.31,'tree_sakura_1',.766],
        [22.09,-20.68,'tree_ginkgo_0',.806],[20.611,-30.09,'tree_camphor_near',.685],
        [29.2,-25.84,'tree_osmanthus_0',.766]]){
      s.plant(id,x,y,.01,sc,y*.272);
    }
    for(const x of [6.77,16.673]){
      for(let k=0;k<21;k++){
        const y=-14.978-k*1.037;
        s.plant('shrub',x+.134*sin(k),y,.045,.633+.106*sin(k*1.733),1.062*k);
      }
    }
    s.part(s.exterior,m=>{
      for(const x of [7.49,15.95]){
        m.box('stone:a9a99d',x,-25.688,-.06,.89,23.95,.161);
        m.box('stone:b8b2a6',x+(x>11?1.6:-1.6),-25.688,-.064,.19,23.95,.31);
        m.box('stone:a6a79b',x+(x>11?.96:-.96),-25.688,.012,1.24,23.92,.097);
      }
      for(const [x,w] of [[6.437,3.052],[16.99,3.193]]){
        m.box('brick:994939',x,-13.632,0,w,.139,3.721);
        m.box('stone:dfd3c3',x,-13.673,3.579,w+.152,.283,.176);
      }
      for(const x of [7.95,15.483]){
        m.box('stone:ccc6b6',x,-20.219,3.648,.528,14.079,.231);
        m.box('metal:444d4f',x,-20.219,3.583,.394,14.057,.068);
      }
    });
    for(const x of [6.53,16.91])s.solid(x,-25.817,1.341,22.44,0,.38);
  }
  api.court=function(s){
    paving(s);letters(s);westBridge(s);northGallery(s);api.southWindows.build(s);
    for(const x of [8.04,11.8,15.66])s.illuminate(x,-2.166,3.108,5.54);
    for(const y of [6.523,9.017,11.222])s.illuminate(6.879,y,.537,3.55);
    s.illuminate(11.8,-.946,4.314,3.7);
    s.illuminate(-8.29,6.451,3.647,5.1);
    s.illuminate(-13.34,6.946,3.647,4.99);
    s.illuminate(-3.916,2.222,2.437,3.43);
    s.illuminate(14.226,14.39,2.416,3.43);
    const trees=[
      [1.52,9.139,2.102,'tree_plane_near',.416,13],
      [12.226,14.694,1.86,'tree_camphor_near',.572],
      [-1.223,1.116,1.597,'tree_osmanthus_0',.881,-1]
    ];
    for(const tree of trees)island(s,...tree);
    leafFall(s,trees);
    planting(s);api.eastPortico.build(s);
  };
})();
