// Two banks of reading tables around the main aisle. All seat ownership
// shares the same source as the downstairs map and the physical book bags.
'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F,art:{text,background,plaque},people:P}=api;
  const {sin,cos,PI}=Math,H=PI/2,f=5.16,ceiling=9.47;
  const walnut='oak:673421',edge='oak:4c241b',top='oak:904d32',brass='metal:ae8a52';
  const linen='fabric:46534c',iron='metal:413e37';

  // Keep the same anchors, boundaries and contact shadows at both levels.
  function versions(s,z,build,poses,range,distance){
    for(const far of [false,true])
      s.part(z,m=>build(m,far),poses,range).detail={distance,far};
  }
  function joinery(m,far){
    return far?(material,x,y,z,w,d,h)=>m.box(material,x,y,z,w,d,h):m.slab.bind(m);
  }
  function table(m,far=false){
    const rounded=joinery(m,far);
    rounded(edge,0,0,.688,3.726,1.561,.076,.062);
    rounded(top,0,0,.742,3.758,1.593,.051,.043,0,.009);
    m.box('oak:8b603a',0,0,.793,3.637,.223,.029);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        rounded(walnut,a*1.719,b*.646,.027,.12,.109,.686,.019);
        m.box(brass,a*1.719,b*.646,0,.118,.107,.054);
        m.contact(a*1.719,b*.646,0,.397,.397,.76);
      }
      m.box(edge,0,a*.69,.631,3.49,.051,.097);
      m.box(walnut,a*1.677,0,.247,.071,1.32,.08);
      m.box(walnut,a*1.713,0,.629,.062,1.29,.112);
    }
    m.box(walnut,0,.016,.244,3.38,.086,.129);
    m.contact(0,0,.009,5.337,2.864,.487);
    // Cable channels and double socket faceplates for each pair.
    for(const x of [-1.374,-.458,.458,1.374]){
      rounded(brass,x,0,.82,.22,.152,.024,.018);
      for(const k of [-1,1]){
        m.box('2f302d',x+.046*k,0,.844,.064,.106,.004);
        if(!far)for(const j of [-1,1])m.box('928679',x+.046*k+.012*j,.01,.848,.005,.018,.001);
      }
    }
  }
  function chair(m,far=false){
    const rounded=joinery(m,far);
    rounded(walnut,0,0,.35,.536,.492,.067,.071);
    rounded(linen,0,.006,.401,.502,.469,.065,.068,0,.017);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const x=a*.186,y=b*.168;
        m.rod(walnut,[x*1.148,y*1.179,.022],[x,y,.378],.034,far?4:6,.036);
        if(!far)m.post('rubber:342e29',x*1.148,y*1.179,.004,.034,.036,6);
        m.contact(x*1.148,y*1.179,.011,.193,.193,.67);
      }
      m.rod(walnut,[.223*a,-.183,.368],[.219*a,-.284,.939],.031,far?4:7);
      if(!far)m.rod('oak:79432c',[a*.198,-.187,.57],[a*.194,-.267,.897],.019,6);
    }
    rounded(walnut,0,-.218,.536,.449,.05,.055,.017);
    for(let i=-2;i<=2;i++){
      m.rod('oak:82452d',[.067*i,-.209,.574],[.067*i,-.265,.892],.018,far?3:6);
    }
    rounded(top,0,-.273,.868,.552,.087,.09,.036,0,.009);
    m.contact(0,0,.009,1.171,1.246,.55);
  }
  function lamp(m,far=false){
    const rounded=joinery(m,far);
    m.post(iron,0,0,0,.093,.022,far?6:12);
    m.post(brass,0,0,.019,.016,.458,far?4:8);
    if(!far)m.post('metal:c3a571',0,0,.404,.031,.057,9);
    m.rod(iron,[0,0,.448],[0,.115,.493],.016,far?4:7);
    rounded('metal:45645a',0,.112,.438,.367,.139,.082,.051,0,.014);
    rounded('ffebbd',0,.108,.434,.321,.101,.011,.028);
    m.contact(0,0,0,.307,.329,.691);
  }
  function shelvesArt(s){
    const a=s.atlas;
    plaque(a,'science','自然科学','NATURAL SCIENCES','N','5e4d3e',328,98);
    plaque(a,'design','工程与设计','ENGINEERING','T','5e4d3e',328,98);
    plaque(a,'libWay','下楼 · 借还书','EXIT   /   CIRCULATION','↓','225746',311,102);
    plaque(a,'libZoneN','北区 · 临窗','NORTH  /  01 – 24','N','366e65',291,102);
    plaque(a,'libZoneS','南区 · 花园侧','SOUTH  /  01 – 24','S','855935',291,102);
    api.libraryBindings.paint(a);
    api.study.paper(a);
  }
  function stack(m,far=false){
    m.box(edge,0,0,.07,1.49,.559,2.165);
    m.box(walnut,0,0,0,1.47,.656,.146);
    for(const x of [-.74,.74])m.box('oak:815135',x,0,.042,.061,.764,2.218);
    const [u,v,U,V]=m.atlas.uv('spines');
    for(let i=0;i<6;i++){
      const h=.143+i*.344;
      m.box('oak:976445',0,0,h,1.461,.792,.036);
      for(const k of [-1,1]){
        const a=(i%2===0)===(k===1);
        const offset=(a?0:.5)*(V-v);
        const scroll=(i*5+2*k+12)%6*.026;
        m.face('print:ffffff',0,k*.339,h+.038,1.426,.306,k<0?0:PI,[u+(U-u)*scroll,v+offset,U-(U-u)*(.137-scroll),(v+V)/2+offset]);
        for(let j=0;j<4;j++){
          const b=(j*5+i*7)%11;
          const x=(b-5)*.124,hb=.237+.028*cos(i*17+j);
          const cover=['bdc1ae','72432c','436772','394149'][j];
          if(far){
            // The coloured spines and white call labels remain visible.
            const face=k<0?0:PI;
            m.face(cover,x,k*.374,h+.041,.049,hb,face);
            m.face('e4ddd0',x,k*.38,h+.07,.047,.046,face);
            continue;
          }
          m.box(cover,x,k*.314,h+.041,.049,.123,hb);
          m.box('e4ddd0',x,k*.378,h+.07,.047,.008,.046);
          m.box('873b2a',x,k*.383,h+.093,.043,.005,.011);
        }
      }
    }
    m.box(walnut,0,0,2.207,1.548,.804,.103);
    m.box(edge,0,0,2.287,1.548,.817,.031);
    m.contact(0,0,.011,2.23,1.78,.751);
  }
  // Built as a reusable end panel. Local -Y points into the aisle.
  function bookend(m,label){
    m.box(walnut,0,0,.048,.814,.104,2.274);
    m.box(edge,0,0,0,.857,.122,.169);
    m.box('metal:987453',0,-.067,.138,.837,.016,.018);
    m.box(edge,0,0,2.246,.868,.152,.082);
    m.box('oak:784832',0,-.011,2.308,.886,.179,.034);
    for(const k of [-1,1]){
      m.box('oak:75412e',k*.374,-.059,.157,.063,.032,2.102);
      m.box(edge,k*.333,-.055,.168,.013,.013,2.081);
    }
    m.box(edge,0,-.055,1.59,.601,.034,.397);
    m.box(brass,0,-.074,1.612,.579,.024,.361);
    m.box('paper:e6dec7',0,-.086,1.629,.546,.012,.328);
    m.sign(label,0,-.094,1.698,.525,.187);
    for(const k of [-1,1])for(const h of [1.639,1.945])
      m.rod(brass,[.255*k,-.09,h],[.255*k,-.097,h],.009,6);
    m.contact(0,-.073,.005,1.194,.582,.64);
  }
  function coffer(m){
    // Suspended border, a shadow gap, warm cove, inset acoustic centre.
    m.box('efece5',0,0,.115,3.616,5.926,.166);
    m.box('perforated:eeeae0',0,0,.108,3.532,5.85,.024);
    for(const k of [-1,1]){
      m.box('e7e1d6',k*2.31,0,.0,.496,6.583,.267);
      m.box('e7e1d6',0,k*3.527,.0,5.105,.478,.267);
      m.box('b0a38f',k*2.051,0,.047,.065,6.581,.213);
      m.box('b0a38f',0,k*3.264,.047,4.102,.056,.213);
      m.box('light:fff1d3',k*1.917,0,.172,.221,6.37,.087);
      m.box('light:fff1d3',0,k*3.079,.172,3.629,.22,.087);
      for(const y of [-2.615,0,2.615]){
        m.post('metal:948674',k*2.308,y,-.019,.095,.023,12);
        m.post('light:fff5dc',k*2.308,y,-.024,.069,.009,12);
      }
      m.box('777268',0,k*3.524,-.004,1.486,.184,.013);
      for(let i=-2;i<=2;i++)m.box('dedad4',0,k*3.524+i*.042,-.012,1.49,.019,.018);
    }
  }
  function stacks(s,z){
    const stacks=[],ends=[[],[]],lights=[];
    for(const [x,count] of [[15.731,2],[42.298,4]]){
      for(let i=0;i<6;i++){
        const y=18.776+i*2.473;
        const dir=x<25?1:-1;
        for(let j=0;j<count;j++)stacks.push([x+1.55*j,y,f,i%2?PI:0]);
        const center=x+.775*(count-1),end=center+dir*(.775*count+.008);
        s.solid(center+.033*dir,y,1.55*count+.075,.826,f,2.34);
        ends[i%3?0:1].push([end,y,f,dir*H]);
      }
    }
    versions(s,z,stack,stacks,39,6.5);
    ['science','design'].forEach((name,i)=>s.part(z,m=>bookend(m,name),ends[i],39));
    for(const x of [26.979,32.1,37.215])for(const y of [21.169,28.717])lights.push([x,y,9.193]);
    s.part(z,coffer,lights,45);
    // Framed display at the head of each row and continuous ambient strips.
    s.part(z,m=>{
      for(const [name,y] of [['libZoneN',27.05],['libZoneS',20.16]]){
        F.suspended(m,name,25.441,y,f+2.723,2.741,.766,-H,ceiling);
        m.sign(name,25.481,y,f+2.74,2.741,.766,H);
      }
      F.suspended(m,'libWay',21.61,20.712,f+2.786,2.68,.724,PI,ceiling);
      m.sign('libZoneN',21.61,20.671,f+2.803,2.68,.724);
      for(const [x,w] of [[19.568,9.69],[44.47,9.378]]){
        for(const y of [17.32,24.77,32.51]){
          m.box('dedad2',x,y,9.198,w,.429,.273);
          m.box(brass,x,y,9.183,w,.106,.028);
        }
      }
      for(const x of [16.664,19.97,22.604,41.68,44.819,47.468]){
        m.box('e5dfd3',x,25.089,9.257,.434,16.243,.274);
        for(const y of [19.225,22.932,26.801,30.627])F.light(m,x,y,9.181,.211,2.653);
      }
    });
  }

  const passages={
    ...api.libraryGuides.pages,
    tree:[
      ['影子里的叶脉','试着在长廊边捡起一片落叶。','把它向着太阳举起，叶脉从中','央散开，像校园里的支路。'],
      ['一树两色','树冠的一侧向着湖面，另一侧','靠近砖墙。绕着树走一圈，叶','片的绿色也跟着变了。'],
      ['雨后的香气','雨停后等一会儿再走。叶尖的','水珠落在石板上，步道边的香','樟慢慢显出深色的树皮。']
    ],
    lake:[
      ['倒着的桥','坐到湖畔的台阶上。没有风的','时候，桥洞和倒影刚好拼在一','起，像纸上画的一只眼睛。'],
      ['风从哪里来','桥上有人走过，一圈水纹从桥','墩旁散开。把视线放远，水面','最先泛白的地方就是来风处。'],
      ['沿水辨路','在同一处岸边，换个方向看教','学楼。几棵树挡住了台阶，窗','框还映着水面上的亮点。']
    ],
    light:[
      ['开窗的尺度','坐在长桌边看向窗外。横梁把','天空分成细长的一条，阳光正','从两根立柱之间落到桌上。'],
      ['玻璃上的校园','走近天井，再慢慢退后。玻璃','先透出对面的树，然后映出自','己这一侧的屋檐。'],
      ['暮色的入口','傍晚的长廊像一张底片。白天','明亮的窗户暗了下来，墙边那','排阅读灯却亮了起来。']
    ]
  };
  // Both the library and café use a physical spreading book. The room
  // owns the copy and bookmark, along with the choice of seat controls.
  api.campusReader=function(s,z,volume,paperOnly=false){
    function spread(c,w,h){
      const ticket=volume(s.seated)||{id:'tree',page:0},i=ticket.page;
      const b=WorldConfig.library[ticket.id];
      const [title,...paragraph]=passages[ticket.id][i];
      background(c,w,h,'f9f2df');
      text(c,b.title,37,42,24,b.color,600);
      api.bookArt.illustrate(c,35,77,w*.5-74,h-172,ticket.id,i);
      text(c,'闵 行　·　随 手 记',34,h-51,22,'926d42');
      text(c,'0'+(i+1)+'   /   03',w*.5+33,51,24,b.color);
      text(c,title,w*.5+33,141,44,b.color,700,'left',w*.5-50);
      for(let j=0;j<paragraph.length;j++)text(c,paragraph[j],w*.5+34,247+j*56,31,'312a24',500,'left',w*.5-60);
      c.fillStyle='#baad91';c.fillRect(w*.5+33,195,w*.5-76,2);
      text(c,'校园札记     SJTU',w-47,h-53,21,b.color,500,'right');
      const gutter=c.createLinearGradient(w*.5-51,0,w*.5+51,0);
      for(const [u,a] of [[0,0],[.296,.043],[.465,.142],[.5,.362],[.536,.193],[.741,.069],[1,0]])
        gutter.addColorStop(u,'rgba(73,43,21,'+a+')');
      c.fillStyle=gutter;c.fillRect(w*.5-51,0,102,h);
      c.fillStyle='#b19b76';c.fillRect(w*.5-1,0,2,h);
    }
    if(paperOnly){
      // A smaller pair of page buffers fits the café's existing atlas.
      const render=(c,w,h)=>{c.save();c.scale(w/912,h/554);spread(c,912,554);c.restore()};
      for(const slot of ['pages','mediaSlide'])s.atlas.add(slot,820,498,render);
    }else s.atlas.add('pages',912,554,spread);
    const pose=[0,0,0,0,1,false];
    const held=()=>s.seated?.inHand;
    const book=s.book=api.paperBook(s,z,pose,held);
    function show(seat){
      const ticket=volume(seat);
      if(!ticket)return;
      const turn=pose[5];
      if(turn)ticket.page=(ticket.page+1)%3;
      else s.transition(.338);
      document.body.classList.add('readingBook');
      [pose[0],pose[1],pose[2]]=seat.desk;
      pose[3]=-seat.yaw;pose[5]=true;
      if(seat.beam)seat.beam[5]=true;
      book.show(seat,turn);
      s.manager.audio?.page?.();
      s.manager.orient(s.site.yaw(seat.yaw),held()?-.848:-.77);
      s.manager.notify('《'+WorldConfig.library[ticket.id].title+'》　'+(ticket.page+1)+' / 3');
    }
    function close(seat){
      pose[5]=false;
      book.close();
      delete seat.excerpt;
      if(seat.beam)seat.beam[5]=false;
      document.body.classList.remove('readingBook');
    }
    // Lean towards the actual pages. On a narrow screen favour the text
    // page. The reader can still rotate their view or hide the entire HUD.
    s.adjustView=camera=>{
      s.exhibit?.frame(camera);
      if(!pose[5]||!s.seated)return;
      const yaw=s.site.yaw(s.seated.yaw),ratio=innerWidth/innerHeight;
      const forward=held()?.137:.213,t=Math.max(0,Math.min(1,(1.05-ratio)*2.32)),right=t*.133;
      camera.x+=forward*sin(yaw)+right*cos(yaw);
      camera.y+=forward*cos(yaw)-right*sin(yaw);
      camera.z+=.032;
      camera.fov=2*Math.atan(Math.max(.372,(.818-.427*t)/ratio));
    };
    s.reader=pose;
    return {pose,spread,show,close};
  };
  function reader(s,z){
    const data=s.manager.progress||s.manager;
    const volume=seat=>seat?.excerpt||data.library||seat?.sample;
    const {pose,spread,show,close}=api.campusReader(s,z,volume);
    for(const seat of s.seats.filter(a=>a.zone===z||a.sample)){
      seat.extra={
        label(){
          const ticket=volume(seat);
          if(!ticket)return seat.beam[5]?'关闭阅读灯':'打开阅读灯';
          if(pose[5])return '翻页 · '+(ticket.page+1)+'/3';
          return (data.library?'翻开':'试读')+'《'+WorldConfig.library[ticket.id].title+'》';
        },
        run(){
          if(volume(seat)){show(seat);return}
          seat.beam[5]=!seat.beam[5];
          s.manager.audio?.switch();
          s.manager.orient(s.site.yaw(seat.yaw),-.36);
        }
      };
      seat.stand=()=>close(seat);
    }
    return spread;
  }
  // Window seats face the trees. The narrow cantilever desk keeps space
  // for the reader's knees and carries the same book and lamp as the tables.
  function windowChair(m){
    const cloth='fabric:224876',trim='fabric:15315c',blue='fabric:2c588a';
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        m.rod(walnut,[k*.341,j*.314,0],[k*.316,j*.282,.172],.03,8,.042);
        m.contact(k*.341,j*.314,.004,.263,.25,.693);
      }
      m.slab(cloth,k*.385,.018,.197,.161,.754,.482,.072,0,.038);
      m.slab(trim,k*.385,.016,.611,.163,.753,.016,.071);
      m.slab(blue,k*.385,.01,.622,.168,.755,.068,.076,0,.025);
      m.box('metal:574339',k*.434,.874,.035,.052,.048,.725);
      m.rod(brass,[k*.434,.874,.471],[k*.434,.53,.746],.016,7);
      m.box(iron,k*.434,.729,.006,.082,.369,.042);
      m.contact(k*.434,.741,.003,.278,.602,.57);
    }
    m.contact(0,0,.006,1.724,1.64,.672);
    m.slab(trim,0,0,.126,.882,.78,.191,.064,0,.015);
    m.slab(blue,0,.059,.286,.626,.633,.173,.06,0,.043);
    m.slab(trim,0,.059,.393,.628,.638,.01,.058);
    m.slab(cloth,0,-.323,.163,.863,.183,.818,.08,0,.056);
    m.slab(trim,0,-.323,.914,.868,.186,.011,.078);
    m.slab(blue,0,-.239,.439,.607,.176,.476,.085,0,.06);
    m.slab(edge,0,.677,.728,1.154,.569,.051,.04);
    m.slab('oak:ad734c',0,.676,.771,1.16,.573,.025,.041,0,.009);
  }
  function windowSeats(s,z,lamps,beams){
    const chairs=[],y=32.118;
    for(const [i,x] of [29.55,34.65].entries()){
      const seat=s.seat({id:'W0'+(i+1),x,y,z:f,yaw:0,pitch:-.056,zone:z,
        room:'window',panel:'libSeats',label:'临窗阅读',eye:1.236,desk:[x,y+.626,f+.796]});
      chairs.push([x,y,f]);
      s.solid(x,y,.922,.819,f,.98);
      s.solid(x,y+.677,1.16,.573,f,.796);
      const base=[x+.442,y+.826,f+.796,0];
      lamps.push(base);seat.beam=[...base,1,false];beams.push(seat.beam);
    }
    s.part(z,windowChair,chairs,38);
  }
  const coursework={N13:'fieldNote',S11:'archDraft'};
  function laptops(s,z,computers){
    const alloy='metal:aab1b6',trim='metal:4c535b';
    // The lid tips away from the hinge. Local origin is the book position.
    const lid=(x,h,d=0)=>[x,.082+.238*h+d,.017+h];
    const panel=(m,mat,w,a,b,d,uv)=>m.quad(mat,lid(-w,a,d),lid(w,a,d),lid(w,b,d),lid(-w,b,d),uv);
    const poses=computers.map(t=>[...t.desk,-t.yaw]);
    s.part(z,m=>{
      m.contact(0,-.016,.001,.612,.389,.68);
      m.slab(alloy,0,-.021,.003,.358,.228,.014,.012,0,.003);
      m.box(trim,0,-.006,.017,.326,.111,.001);
      m.box('metal:88939a',0,-.094,.017,.124,.062,.001);
      m.rod(trim,[-.144,.081,.017],[.144,.081,.017],.007,7);
      panel(m,'171d23',.178,0,.222,0);
      panel(m,'metal:637280',.178,0,.222,.008);
      panel(m,'metal:95abb3',.025,.095,.128,.0085);
      panel(m,'metal:414e56',.016,.101,.121,.0091);
      for(const k of [-.178,.178])m.quad(alloy,lid(k,0),lid(k,.222),lid(k,.222,.008),lid(k,0,.008));
      m.quad(alloy,lid(-.178,.222),lid(.178,.222),lid(.178,.222,.008),lid(-.178,.222,.008));
    },poses,26);
    s.part(z,m=>{
      for(let j=0;j<5;j++)for(let i=-6;i<=6;i++){
        if(!j&&Math.abs(i)<3&&i!==0)continue;
        const x=i*.0245,y=-.049+.0214*j;
        m.box('rubber:262931',x,y,.018,!j&&!i?.119:.0219,.0181,.0035);
        if(j)m.box('ced0c8',x-.004,y+.003,.0216,.004,.003,.0002);
      }
      m.box('metal:b4bec2',0,-.094,.018,.121,.059,.0005);
      m.box('lit:b9e5d3',.165,-.113,.017,.005,.003,.0008);
    },poses,4.45);
    for(const [i,seat] of computers.entries()){
      const page=coursework[seat.id];
      s.atlas.add(page,i?472:408,i?269:202,(c,w,h)=>{
        background(c,w,h,'e5e8eb');c.scale(w/408,h/220);
        c.fillStyle=i?'#326965':'#35496f';c.fillRect(0,0,408,22);
        text(c,i?'田野笔记   /   校园植物':'设计研究   /   校园空间',12,11,11);
        c.fillStyle='#9faab8';c.fillRect(0,22,62,198);
        for(let j=0;j<4;j++)api.bookArt.diagram(c,7,31+j*47,48,37,(i+j)%3);
        c.fillStyle='#ffffff';c.fillRect(76,37,320,166);
        text(c,i?'香樟的叶脉':'入口与光线',94,70,21,'263b50',700);
        api.bookArt.diagram(c,263,48,118,144,i?1:2);
        c.fillStyle='#8e9dad';
        for(let j=0;j<7;j++)c.fillRect(95,100+12*j,148-(j*37)%56,4);
        c.fillStyle='#872f26';c.fillRect(260-((6*37)%56)-12,169,2,10);
      });
      s.part(z,m=>panel(m,'display:ffffff',.17,.014,.212,-.001,m.atlas.uv(page)),[poses[i]],16);
    }
  }

  function tables(s,z){
    api.study.portfolios(s.atlas);
    const lamps=[],beams=[],legs=[],stacks=[],cups=[[],[]],notepads=[[],[],[]];
    const paperPoses=new Map(),computers=[];
    for(const [key,y]of [['south',21.65],['north',28.716]]){
      for(const [j,x] of [26.979,32.1,37.215].entries()){
        stacks.push([x,y,f]);
        s.solid(x,y,3.758,1.591,f,.796);
        for(const k of [-1,1]){
          const group=[];
          for(let i=0;i<4;i++){
            const u=x+.916*(i-1.5),v=y+k*1.118,dir=k<0?0:PI;
            const n=j*8+(k>0?4:0)+i+1;
            const id=(key==='south'?'S':'N')+String(n).padStart(2,'0');
            const seat=s.seat({id,x:u,y:v,z:f,yaw:dir,pitch:-.231,zone:z,room:key,group,
              panel:'libSeats',eye:1.209,desk:[u,y+k*.492,f+.796]});
            group.push(seat);
            if(coursework[id])computers.push(seat);
            legs.push([u,v,f,-dir+.009*((n%7)-3)]);
            s.solid(u,v,.524,.523,f,.941);
            const base=[u-k*.315,y+.21*k,f+.796,-dir];
            lamps.push(base);seat.beam=[...base,1,false];beams.push(seat.beam);
            const notebook=[...seat.desk,-dir+.026*sin(n),1,false];
            const kind=(n+(key==='north'?1:0))%3;
            paperPoses.set(seat,notebook);notepads[kind].push(notebook);
            if(!coursework[id])api.handwriting.attach(seat,z,notebook,kind);
            if([2,7,14,18,23].includes(n)){
              const side=id==='S02'&&s.manager.state.game==='world'?-k:k;
              cups[n%2].push([u+.347*side,y+.51*k,f+.793]);
            }
          }
        }
      }
    }
    laptops(s,z,computers);
    windowSeats(s,z,lamps,beams);
    versions(s,z,table,stacks,52,6.75);
    versions(s,z,chair,legs,35,6.15);
    versions(s,z,lamp,lamps,24,5.412);
    s.part(z,m=>{
      m.box('lit:fff5c6',0,.111,.426,.341,.109,.009);
      m.oval('lit:fff8d0',0,.094,.386,.039,.026,.061,0,7,3);
      m.slab('lit:ffdd9e',0,0,.021,.051,.03,.006,.007);
    },beams,14);
    api.study.pads.forEach((build,i)=>s.part(z,build,notepads[i],17));
    [api.study.flask,api.study.bottle].forEach((build,i)=>s.part(z,build,cups[i],18));
    s.update(()=>{
      const selected=s.seated;
      if(selected?.beam?.[5]){
        const [x,y,z]=selected.desk;
        s.taskLight=[x,y,z+.477,.814];
      }else s.taskLight=null;
      for(const [seat,pose] of paperPoses){
        const studying=!!seat.owner&&typeof seat.owner==='object';
        pose[5]=studying&&!seat.owner.laptop;
        if(seat.owner!=='player')seat.beam[5]=studying;
      }
    });
  }
  function students(s,entrances){
    const seat=id=>s.seats.find(t=>t.id===id);
    for(const id of ['S04','S06','S11','S16','S23','N01','N08','N13','N21','N22'])
      P.sit(s,P.person(s,{laptop:!!coursework[id]}),seat(id),Infinity);
    if(s.manager.state.game==='world'){
      api.seatEvent(s,seat('S01'),seat('S02'),'main-south');
      api.seatEvent(s,seat('N07'),seat('N06'),'main-north');
    }
    const arriving=P.person(s,{x:26,y:-5.73,z:g0,yaw:0,variant:3});
    const door=entrances[0];
    const path=[[26,.21],[26,3.611,door],[26,7.95],[27.764,8.34],[27.764,3.713],[21.08,3.736],
      [21.08,6],[21.08,11.2],[21.08,16.48],[21.08,19.445],[25.578,19.522]];
    const back=[[25.561,19.263],[21.967,19.167],[21.967,16.35],[21.967,11.311],[21.967,5.22],
      [21.967,3.611],[27.558,3.611],[27.562,7.859],[26,7.859],[26,3.53],[26,-.09,door],[26,-5.73]];
    function arrive(){
      P.route(arriving,path,()=>{
        const t=['S03','S09','S10'].map(seat).find(a=>!a.owner);
        if(!t){depart();return}
        P.route(arriving,[[t.x,19.522]],()=>{
          if(!P.sit(s,arriving,t,31))depart();
        });
      });
    }
    function depart(){P.route(arriving,back,()=>P.wait(arriving,17,arrive))}
    arriving.leave=()=>{
      if(P.rise(s,arriving,arriving.x,19.45))depart();
    };
    P.wait(arriving,5.43,arrive);
    const researcher=P.person(s,{x:40.424,y:26.33,z:f,yaw:H,variant:1});
    function findBook(){
      P.route(researcher,[[42.45,27.29],[46.824,27.351]],()=>{
        researcher.yaw=PI;P.wait(researcher,9.37,study);
      });
    }
    function study(){
      P.route(researcher,[[40.518,27.348],[40.166,26.391],[37.658,26.423]],()=>{
        if(!P.sit(s,researcher,seat('N19'),48))findBook();
      });
    }
    researcher.leave=()=>{if(P.rise(s,researcher,researcher.x,26.411))findBook()};
    P.wait(researcher,1.822,findBook);
  }
  const g0=.541;
  api.libraryStudy=function(s,z,entrances){
    shelvesArt(s);stacks(s,z);tables(s,z);
    const spread=reader(s,z);
    api.libraryMedia(s,z,f,passages,spread);
    students(s,entrances);
    versions(s,z,F.pot,[[15.483,32.166,f],[48.337,32.177,f],[19.151,17.592,f],[40.681,17.592,f]],34,8.425);
    for(const [x,y] of [[15.483,32.166],[48.337,32.177],[19.151,17.592],[40.681,17.592]])
      s.solid(x,y,.51,.51,f,1.278);
  };
})();
