'use strict';
(() => {
  const api=window.SJTUInteriors,{fixtures:F}=api;
  const {PI,sin,cos}=Math,H=PI/2;
  const oak='oak:b67d43',trim='metal:3d4643';
  const green='176454';
  function gondola(m,wall=false){
    m.slab(trim,0,0,.018,1.112,3.772,.146,.069);
    m.box('perforated:aea89e',0,0,.146,.067,3.61,1.61);
    // Back-to-back centre aisles and single-faced wall racks share rails.
    // The outer black strip is below the stock, the wire guard above it.
    for(const k of [-1,1]){
      m.slab(oak,0,k*1.857,.063,1.102,.091,1.721,.028);
      m.box('metal:363a38',0,k*1.809,.093,1.137,.021,1.71);
      if(wall&&k>0)continue;
      for(const j of [-1,0,1])m.box('metal:646255',k*.049,j*1.764,.136,.064,.069,1.661);
      for(let i=0;i<5;i++){
        const h=.162+i*.321;
        m.box('metal:c0b7a1',k*.28,0,h,.559,3.671,.029);
        m.box('metal:313439',k*.559,0,h-.023,.035,3.663,.072);
        m.box('metal:5b5b57',k*.578,0,h+.037,.012,3.658,.012);
        m.box('metal:77756e',k*.58,0,h-.026,.013,3.648,.008);
        m.box('metal:373938',k*.546,0,h+.061,.008,3.592,.009);
        m.box('metal:353637',k*.546,0,h+.028,.008,3.592,.008);
      }
    }
    m.box(oak,0,0,1.768,1.14,3.817,.082);
    m.contact(0,0,.006,2.218,4.878,.577);
  }
  function wire(m){
    const steel='metal:303438';
    m.rod(steel,[-.018,0,.027],[0,0,.08],.004,6);
    m.rod(steel,[0,0,.08],[.018,0,.027],.004,6);
  }
  function shelfEnds(s,z,b,loc){
    const q=s.market;
    for(const [i,[x,id,label]]of loc.entries()){
      const y=4.286;
      s.part(z,m=>{
        m.box(oak,x,y+.179,b+.036,1.241,.47,1.839);
        for(let j=0;j<4;j++){
          const h=b+.211+j*.377;
          m.box('oak:d3a166',x,y-.219,h,1.194,.383,.059);
          m.box('f2e8cc',x,y-.401,h-.012,1.182,.03,.083);
          m.box('e3bc68',x,y-.422,h,.577,.013,.061);
        }
        for(const k of [-1,1])m.box(oak,x+k*.604,y-.221,b+.083,.05,.412,1.77);
        m.box('metal:536558',x,y-.239,b+1.749,1.322,.438,.529);
        m.sign(label,x,y-.467,b+1.791,1.28,.427);
        m.box('light:fffbda',x,y-.303,b+1.715,1.15,.15,.047);
        m.contact(x,y,b+.009,1.893,1.754,.576);
        if(id){
          m.box(green,x,y-.487,b+.819,.664,.046,.305);
          m.sign('label'+id,x,y-.514,b+.841,.611,.268);
          m.box('lit:ffd58d',x,y-.498,b+1.114,.641,.045,.021);
        }
      });
      if(id){
        // Six front facings and a second tier for the paid inventory.
        for(let j=0;j<q.capacity;j++)q.stock[id].push([x+(j%3-1)*.323,y-.268,b+1.024+Math.floor(j/3)*.377,(j%3-1)*.058,1.78]);
        q.pickups.push({id,x,y:y-.537,z:b+1.223});
      }
      s.solid(x,y,1.247,.831,b,2.279);
      FSign(s,z,label,x,5.027,b+2.565);
      if(id==='bread'||id==='rice'){
        const poses=[];
        for(let h=0;h<2;h++)for(let j=0;j<6;j++)poses.push([x-.485+j*.192,y-.203,b+.27+h*.377,.075*sin(j*2.39),1.249]);
        api.groceries.display(s,z,id,poses,8);
      }
    }
  }
  function FSign(s,z,id,x,y,Z){
    s.part(z,m=>{
      F.suspended(m,id,x,y,Z,1.699,.55,0,3.771);
      m.sign(id,x,y+.035,Z+.017,1.699,.55,PI);
    });
  }
  function stores(s,z,b,loc){
    const {stock,build}=api.marketPack;
    const shelves=[],edges=[],tags=[],wires=[],front=stock.map(()=>[]),rear=stock.map(()=>[]);
    const paper=[[19,20,16,19],[18,17,20,16],[16,20,18,17],[20,16,17,18],[17,18,19,20]];
    const clean=[[3,3,13,15],[13,15,15,3],[14,13,15,14],[3,15,13,14],[13,14,3,15]];
    const drinks=[[0,8,8,0],[7,9,9,7],[6,10,6,10],[8,7,9,0],[0,8,0,8]];
    const snack=[[11,12,4,2],[4,1,2,11],[1,5,11,12],[4,5,2,1],[11,2,4,12]];
    const baked=[[2,4,11,1],[1,2,1,5],[11,1,4,2],[5,4,1,11],[4,1,2,4]];
    const plan=[[paper,paper],[baked,snack],[drinks,baked],[clean,clean]];
    // Lay out each facing in shelf coordinates. Positive u follows the
    // label baseline and positive v points outwards into the walkway.
    function fill(layout,x,y,a,index,corner=0){
      const c=cos(a),d=sin(a);
      const pose=(u,v,h,angle=0,scale=1)=>[x+u*c+v*d,y+u*d-v*c,b+h,a+angle,scale];
      // The return wall screens the outer 64 cm of the two back corners.
      // Do not offer stock there: there is no clear reach from the aisle.
      const span=layout===drinks?22:19;
      const slots=span-(corner?4:0);
      const pitch=3.538/span;
      const inset=-corner*2*pitch;
      x+=inset*c;y+=inset*d;
      const register=s.market.aisle.face(x,y,a,b,pitch,slots);
      for(const [row,list] of layout.entries()){
        const h=.162+row*.321;
        for(let i=-4;i<=4;i++)wires.push(pose(i*.442-inset,.546,h));
        const offset=layout===drinks?index%2:0;
        const flip=index%2;
        const groups=[0,Math.floor(slots/4)+(row+index)%2,Math.floor(slots/2),
          slots-4-offset-(row+index)%2,slots];
        for(let j=0;j<4;j++){
          const start=groups[j],end=groups[j+1];
          const id=list[flip?3-j:j];
          const t=(start+end-slots)*.5*pitch;
          const stock=register(id,row,start,end);
          tags.push([id,...pose(t,.589,h-.017)]);
          for(let i=start;i<end;i++){
            const seed=(index*131+row*43+i*71)%157;
            const u=(i-(slots-1)*.5)*pitch;
            const phase=seed*1.5731;
            const angle=.051*sin(phase*2.763);
            const scale=.99+.016*cos(phase*3.241);
            const lip=layout===paper?.466:layout===drinks?.446:.425;
            // Occasional empty facings expose the next row and the pressed back.
            if(seed>5){
              const p=pose(u+.0021*sin(phase),lip+.012*cos(phase),h+.029,angle,scale);
              front[id].push(p);stock?.(p,i,false);
            }
            if(seed%7!==1){
              const p=pose(u-.004*cos(phase),layout===paper?.312:.216,h+.029,-angle,scale);
              rear[id].push(p);stock?.(p,i,true);
            }
          }
        }
      }
    }
    for(const [index,[x]]of loc.entries()){
      shelves.push([x,6.407,b]);
      s.solid(x,6.41,1.164,3.81,b,1.862);
      for(const k of [-1,1])fill(plan[index][k>0?1:0],x,6.407,k*H,index*2+(k<0?1:0));
    }
    for(const k of [-1,1]){
      for(const [x,y,a] of [[k*7.957,9.997,0],[k*11.807,5.571,-k*H]]){
        for(const d of [-1,1]){
          const m=x+d*1.919*cos(a),n=y+d*1.919*sin(a);
          edges.push([m,n,b,H+a]);
          fill(a?(k>0?clean:paper):drinks,m,n,a,7+edges.length,!a&&d===k?k:0);
        }
        s.solid(x,y,a?1.174:7.684,a?7.681:1.174,b,1.84);
      }
    }
    s.part(z,m=>gondola(m),shelves,42);
    s.part(z,m=>gondola(m,true),edges,42);
    s.part(z,wire,wires,5.2);
    s.part(z,m=>{
      for(const [i,x,y,h,a]of tags)m.sign('shelf'+i,x,y,h,.218,.058,a);
    });
    for(const [i,poses]of front.entries()){
      for(const far of [false,true]){
        s.part(z,m=>build(m,i,far),poses,24).detail={distance:4.651,far};
      }
      // The back row is seen only through gaps, so use the simpler pack.
      s.part(z,m=>build(m,i,true),rear[i],7.46);
    }
  }
  function papers(s,z,b){
    const x=-8.207,y=4.02;
    const pages=[[],[]],show=[[x,y-.023,b+.972,-.04],[x+.194,y-.078,b+.972,.026]];
    s.part(z,m=>{
      for(const d of [-1,1])for(let j=0;j<3;j++){
        m.box('paper:e2dcc9',x+d*.266,y-.017,b+.279+j*.375,.456,.214,.181);
        for(let k=0;k<9;k++)m.box('paper:b7b4a9',x+d*.266,y-.13,b+.291+j*.375+k*.019,.456,.011,.003);
      }
    });
    for(const [i,id]of ['paper','notes'].entries()){
      for(const k of [-1,1])pages[i].push([x+(i===1?.266:-.266),y-.042,b+1.346,k*.03]);
      s.part(z,m=>{
        m.box('paper:f1e9d8',0,0,0,.279,.033,.363);
        m.sign(id,0,-.019,0,.277,.362);
      },pages[i],14);
      show[i][5]=false;
      s.part(z,m=>{
        m.box('paper:e4e1ca',0,0,0,.535,.018,.689);
        m.sign(id,0,-.013,0,.533,.688);
      },[show[i]],6).moving=true;
    }
    let index=-1;
    for(const p of show){p[0]=x;p[1]=y-.312;p[2]=b+1.004}
    const preview=(n)=>{
      index=n;
      show.forEach((p,i)=>p[5]=i===index);
      s.manager.audio?.page?.();
    };
    s.action({hands:true,x,y:y-.344,z:b+1.46,r:1.895,
      label:()=>index<0?'翻看交大信纸':'放回样纸',
      run:()=>preview(index<0?0:-1),
      extra:{label:()=>index===1?'看交大信纸':'看物理实验记录纸',run:()=>preview(index===1?0:1)}});
    s.update((dt,p)=>{
      if(index>=0&&Math.hypot(p.x-x,p.y-y+.344)>2.233)preview(-1);
    });
  }
  // Household endcap. These bottles are distinct from food and drink.
  function household(s,z,b){
    const labels=[
      ['洗衣液','棉 花','89bfcc','184a69'],['洗手液','青 柠','b7c66a','2d5636'],
      ['沐浴露','桂 花','f1b45c','853918'],['洗发水','山 茶','ca776c','752f3e']
    ];
    for(const [i,[name,scent,tint,ink]]of labels.entries()){
      const tag='household'+i;
      s.atlas.add(tag,139,141,(c,w,h)=>{
        api.art.background(c,w,h,'fffbec');
        c.fillStyle='#'+tint;c.fillRect(-2,h-19,w+4,22);
        for(let k=0;k<5;k++){
          const a=k*2*PI/5;
          c.beginPath();c.ellipse(69+15*cos(a),35+15*sin(a),14,10,a,0,2*PI);c.fill();
        }
        c.fillStyle='#'+ink;c.beginPath();c.arc(69,35,7,0,2*PI);c.fill();
        api.art.text(c,name,69,83,31,ink,700,'center');
        api.art.text(c,scent,69,110,17,ink,600,'center');
      });
      const poses=[];
      for(let k=0;k<6;k++){
        const a=(k+1)*2.83+i*3.1;
        poses.push([7.726+.192*k,4.046+.027*cos(a),b+.27+.377*i,.099*sin(a),.969+.024*sin(2*a)]);
      }
      s.part(z,m=>{
        const base=i===0?.238:i===1?.166:.219;
        const w=i===0?.167:i===1?.144:.125;
        m.slab(i%2?'f8f5e9':tint,0,0,0,w,.129,base,.034,0,.016);
        m.box(tint,0,-.065,.031,w*.783,.004,.134);
        m.sign(tag,0,-.0675,.039,w*.747,.116);
        if(!i){
          m.post(ink,.024,0,base,.039,.049,12);
          m.post(tint,.024,0,base+.004,.041,.007,12);
        }else{
          m.post(ink,0,0,base,.029,.029,12);
          m.post('metal:a5b5ae',0,0,base+.028,.012,.027,9);
          m.slab(ink,-.022,0,base+.052,.089,.027,.019,.009);
          m.box(ink,-.062,0,base+.041,.013,.024,.014);
        }
      },poses,15);
    }
  }
  api.marketShelves=function(s,z,b){
    api.groceries.goods(s,z);
    s.market.pickups=[];
    s.market.aisle=api.marketAisles(s);
    const bays=[[-8.207,null,'supplies'],[-3.847,'bread','baker'],[3.847,'rice','snack'],[8.207,null,'daily']];
    shelfEnds(s,z,b,bays);stores(s,z,b,bays);papers(s,z,b);household(s,z,b);api.marketChiller(s,z,b);
  };
})();
