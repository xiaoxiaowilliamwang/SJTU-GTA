// Accessories share the metre-space wheel and handlebar rig in cycles12.py.
// Each component is attached to a parked instance, with no new vehicles.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {PI,cos,sin,abs}=Math;
  const black='rubber:20242a',trim='metal:393e40',silver='metal:c5cbca',cream='enamel:f1e8d5';
  const red='enamel:ce2721',amber='enamel:ef931c',blue='enamel:1998cb';
  // The baked rig leans onto the stand, then raises its lowest point to
  // zero. Apply the same transform to the local vertices and normals.
  function lean(m,e){
    const t=e?.05:.064,c=cos(t),s=sin(t),lift=e?.007750104:.011037924;
    for(const f of m.faces)for(let i=0;i<f.length;i+=12){
      for(const j of [i+1,i+4]){
        const y=f[j],z=f[j+1];
        f[j]=c*y-s*z;f[j+1]=s*y+c*z+(j===i+1?lift:0);
      }
    }
    for(const cell of m.occluders){
      const y=cell[1],z=cell[2]+cell[5]*.5;
      cell[1]=c*y-s*z;cell[2]=s*y+c*z+lift-cell[5]*.5;
    }
  }
  // Revolve sections at different centres. Elliptical hoops follow the
  // taper of the saddle, body panels and open face helmet.
  function form(m,col,rows,n=14){
    function at(j,i){
      const [x,z,a,b,y=0]=rows[j],t=2*PI*i/n;
      return [x+cos(t)*a,y+sin(t)*b,z];
    }
    const last=rows.length-1;
    function normal(j,i){
      const a=at(Math.max(0,j-1),i),b=at(Math.min(last,j+1),i);
      const u=-rows[j][2]*sin(2*PI*i/n),v=rows[j][3]*cos(2*PI*i/n);
      const x=v*(b[2]-a[2]),y=-u*(b[2]-a[2]),z=u*(b[1]-a[1])-v*(b[0]-a[0]);
      const len=Math.hypot(x,y,z);
      return [x/len,y/len,z/len];
    }
    for(let i=0;i<n;i++){
      for(let j=1;j<=last;j++){
        const f=m.faces[0],begin=f.length;
        m.quad(col,at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i));
        const a=normal(j-1,i),b=normal(j-1,i+1),c=normal(j,i+1),d=normal(j,i);
        let k=begin+3;
        for(const [x,y,z]of [a,b,c,a,c,d]){
          f[k]=x;f[k+1]=y;f[k+2]=z;k+=12;
        }
      }
      m.tri(col,[rows[0][0],rows[0][4]||0,rows[0][1]],at(0,i+1),at(0,i));
      m.tri(col,[rows[last][0],rows[last][4]||0,rows[last][1]],at(last,i),at(last,i+1));
    }
  }
  function lamp(m){
    const axis=(col,x,r,h,r2=r)=>m.rod(col,[x,0,.939],[x+h,0,.939],r,20,r2);
    axis(black,.326,.089,.033);
    axis('enamel:364547',.358,.089,.071,.087);
    axis(silver,.428,.088,.024,.084);
    axis(black,.452,.083,.004);
    axis('metal:dee1ce',.456,.079,.007,.068);
    axis('metal:babbb3',.463,.067,.003);
    axis('enamel:f1eace',.466,.048,.004);
    for(const k of [-1,1]){
      m.rod(silver,[.378,k*.074,.939],[.363,k*.14,.941],.009,7);
      m.rod(black,[.338,k*.14,.941],[.377,k*.14,.941],.026,9,.029);
      m.rod(amber,[.375,k*.14,.941],[.401,k*.14,.941],.025,9,.019);
    }
  }
  function controls(m){
    m.slab(black,.312,0,.989,.112,.165,.062,.044);
    m.slab(silver,.312,0,1.042,.113,.167,.014,.045);
    m.slab('enamel:233337',.312,0,1.056,.105,.156,.009,.039);
    m.slab('enamel:5b6c6a',.313,0,1.065,.067,.093,.002,.017);
    for(const k of [-1,1]){
      m.box('metal:b5bfb7',.288,.056*k,1.065,.006,.011,.002);
      m.rod(trim,[.321,.144*k,1.021],[.321,.144*k,1.079],.023,9,.016);
      m.box('rubber:353637',.297,.197*k,1.021,.048,.043,.051,.621*k);
      m.box(k>0?red:'enamel:acaca3',.276,.191*k,1.049,.024,.017,.013,.621*k);
      for(let i=0;i<7;i++){
        const t=i/8+.085;
        const p=j=>[.319-.09*j,(.192+.12*j)*k,1.035+.024*j];
        m.rod(i===6?silver:'rubber:454746',p(t),p(t+.031),.0246,7);
      }
    }
  }
  function mirrors(m){
    for(const k of [-1,1]){
      const p=[.328,k*.212,1.156],q=[.305,k*.283,1.225];
      m.rod(silver,[.321,.144*k,1.056],p,.0084,7);
      m.rod(silver,p,q,.0084,7);
      m.rod(trim,[.318,k*.256,1.196],q,.012,8);
      const axis=(col,x,z,r,d,h)=>m.rod(col,[x,.291*k,z],[x-d,.291*k-k*.2*d,z+.4*d],r,20,h);
      axis(black,.334,1.239,.037,.021,.072);
      axis(trim,.313,1.2474,.074,.013,.073);
      axis(silver,.300,1.2526,.067,.004,.064);
      // Convex silvered face. A curved normal breaks up the broad sky highlight.
      const last=m.faces[0].length;
      axis('enamel:6a8187',.296,1.2542,.064,.003,.064);
      const f=m.faces[0];
      for(let j=last;j<f.length;j+=12)if(f[j+3]<-.8){
        const nx=-1+(f[j]-.293)*4.7,ny=-k*.2+(f[j+1]-.291*k)*4.7;
        const nz=.4+(f[j+2]-1.2554)*4.7,r=Math.hypot(nx,ny,nz);
        f[j+3]=nx/r;f[j+4]=ny/r;f[j+5]=nz/r;
      }
    }
  }
  function rear(m,e){
    const z=e?.537:.623;
    const x=e?-.763:-.756;
    const height=e?.59:.716;
    for(const k of [-1,1])m.rod(trim,[-.612,k*.087,height],[x,k*.041,z],.01,6);
    m.slab(black,x+.003,0,z-.033,.052,.159,.068,.017);
    m.slab(red,x-.025,0,z-.023,.017,.138,.049,.006);
    for(const k of [-1,1])m.box('enamel:f18b4a',x-.034,k*.055,z-.017,.004,.012,.034);
    if(e){
      // Generic blue panel with reflective blocks. No personal plate or ID.
      m.box(black,x-.007,0,z-.114,.017,.178,.085);
      m.box('metal:b4bdb6',x-.018,0,z-.112,.009,.175,.079);
      m.box('enamel:315b84',x-.028,0,z-.108,.013,.169,.071);
      m.box('e0d59d',x-.035,0,z-.06,.003,.146,.011);
      for(let i=-2;i<=2;i++)m.box(i===1?'5d8bba':'aac4d4',x-.035,i*.027,z-.095,.003,.013,.022);
      for(const k of [-1,1])m.rod(silver,[x-.034,k*.067,z-.043],[x-.039,k*.067,z-.043],.004,6);
    }
  }
  function electric(m){
    rear(m,true);lamp(m);controls(m);
    m.slab('leather:292729',-.531,0,.679,.352,.254,.033,.046);
    m.slab('leather:3e4145',-.532,0,.706,.342,.249,.009,.046);
    for(const k of [-1,1]){
      m.rod(silver,[-.362,k*.127,.61],[-.724,k*.127,.608],.011,7);
      m.rod(silver,[-.724,k*.127,.608],[-.713,k*.107,.71],.011,7);
    }
    m.rod(silver,[-.713,-.107,.71],[-.713,.107,.71],.011,7);
    m.slab('rubber:353c3e',.018,0,.267,.446,.283,.011,.042);
    for(let i=-4;i<=4;i++)m.box('rubber:222728',.004,i*.026,.278,.331,.012,.006);
    form(m,'leather:2c2e32',[[-.206,.746,.086,.083],[-.195,.793,.155,.124],
      [-.194,.836,.156,.127],[-.19,.861,.121,.106],[-.207,.871,.067,.068]]);
    m.rod(black,[-.462,-.108,.685],[-.462,.108,.685],.007);
    for(const k of [-1,1]){
      m.rod(silver,[-.238,k*.063,.665],[-.543,k*.086,.239],.016,9);
      m.rod(black,[-.238,k*.065,.658],[-.452,k*.077,.396],.027,9);
      m.rod(amber,[-.397,k*.078,.46],[-.426,k*.078,.426],.0272,9);
    }
    lean(m,true);
  }
  function panels(m,col){
    form(m,col,[[-.138,.28,.135,.119],[-.143,.33,.138,.121],[-.159,.369,.134,.117],
      [-.199,.494,.163,.108],[-.227,.58,.135,.099],[-.232,.626,.112,.09]]);
    // Overlapping front apron. Leave clearance for the pedals and basket.
    form(m,col,[[.143,.252,.099,.125],[.229,.387,.079,.13],[.314,.502,.097,.136],
      [.362,.58,.097,.108],[.374,.629,.081,.096],[.388,.68,.049,.068]]);
    for(const k of [-1,1]){
      m.rod(trim,[-.18,.107*k,.365],[-.218,.10*k,.481],.017,8);
      m.rod(silver,[-.18,.12*k,.371],[-.214,.112*k,.47],.006,6);
    }
    lean(m,true);
  }
  function shell(m,x,z,col,turn,scale=1){
    const start=m.faces.map(f=>f.length);
    const r=.118;
    form(m,'rubber:22252c',[[0,0,.129,.105],[0,.012,.137,.117],[0,.058,.13,.111]],22);
    form(m,col,[[0,.01,.135,.114],[0,.026,.143,.12],[.003,.091,.148,.122],
      [.001,.14,.135,.116],[.002,.172,.114,.097],[0,.197,.085,.066],
      [-.005,.21,.039,.034],[-.006,.212,.016,.012]],22);
    // A dark lining, visor, rubber edge and pivots.
    function at(i,upper,d=0){
      const a=(i/18-.5)*2.751;
      return [(.16+d)*cos(a),(.126+d)*sin(a),upper?.109+.024*cos(a):.042-.017*cos(a)];
    }
    for(let i=0;i<18;i++){
      const a=at(i,false),b=at(i+1,false),c=at(i+1,true),d=at(i,true);
      m.quad('enamel:293944',a,b,c,d);
      m.quad('glass:abcddf',at(i,false,.002),at(i+1,false,.002),at(i+1,true,.002),at(i,true,.002));
      for(const [p,q]of [[a,b],[c,d]])m.rod(black,p,q,.0036,4);
    }
    for(const k of [-1,1]){
      m.rod(black,[.021,r*k,.095],[.021,.132*k,.095],.02,12);
      m.rod(silver,[.021,.131*k,.095],[.021,.134*k,.095],.011,10);
      m.oval(black,-.008,k*.031,.205,.032,.006,.0063,0,12,4);
      m.oval(black,-.057,k*.024,.198,.011,.004,.005,0,8,4);
    }
    for(const [j,f] of m.faces.entries()){
      for(let i=start[j];i<f.length;i+=12){
        for(const u of [i,i+3]){
          const X=f[u],Y=f[u+1];
          f[u]=X*cos(turn)-Y*sin(turn)+(u===i?x:0);
          f[u+1]=X*sin(turn)+Y*cos(turn);
        }
        f[i]=x+(f[i]-x)*scale;f[i+1]*=scale;f[i+2]=z+f[i+2]*scale;
      }
    }
  }
  function helmet(m,col,front){
    // Basket opening narrows towards the base. Rear edge is kept clear
    // of the top-box rail and the leading edge of the saddle.
    if(front)shell(m,.61,.6544,col,1.394,.92);
    else shell(m,-.542,.7154,col,-2.174);
    lean(m,true);
  }
  function quilt(m,col){
    const edge='fabric:201f25';
    // Twin padded handlebar muffs, open towards the rider, with a
    // continuous diamond hem across the two draped knee panels.
    for(const k of [-1,1]){
      const cuff=(i,j)=>{
        const a=j*PI/8;
        const [x,y,z,w,d]=[
          [.047,.246,1.038,.082,.067],[.068,.246,1.038,.093,.075],
          [.144,.247,1.038,.086,.075],[.241,.255,1.046,.095,.064],
          [.316,.237,1.043,.104,.061],[.367,.211,1.035,.073,.048],
          [.39,.201,1.026,.029,.023]][i];
        return [x,k*(y+w*cos(a)),z+d*sin(a)];
      };
      for(let j=0;j<16;j++){
        for(let i=0;i<6;i++)m.quad(i===0?edge:col,cuff(i,j),cuff(i+1,j),cuff(i+1,j+1),cuff(i,j+1),
          [i*.059,j*.029,(i+1)*.059,(j+1)*.029]);
        for(const i of [0,6])m.tri(edge,[i?.389:.104,k*(i?.201:.246),i?1.026:1.041],cuff(i,j),cuff(i,j+1));
      }
      // The apron folds around the stem, leaving the headlight exposed.
      function at(i,j){
        const v=j/8;
        const [x,z,w,bend]=[
          [.284,1.045,.219,.055],[.272,.982,.264,.063],[.242,.928,.248,.086],
          [.231,.856,.258,.118],[.225,.726,.243,.136],[.196,.583,.221,.147],
          [.136,.476,.203,.159],[.082,.408,.195,.125],[.061,.355,.178,.093]
        ][i];
        const ripple=.01*cos(2.7*i+5*v)*v+.009*sin(v*16);
        return [x-bend*v*v+ripple,k*v*w,z-.039*v*v+.013*sin(5*v)];
      }
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        m.quad(col,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),[i*.096,j*.03,(i+1)*.096,(j+1)*.03]);
        if(j===7)m.rod(edge,at(i,8),at(i+1,8),.006,5);
        if(i===7)m.rod(edge,at(8,j),at(8,j+1),.006,5);
        if(i===0)m.rod(edge,at(0,j),at(0,j+1),.004,5);
      }
      m.rod(edge,[.277,.094*k,1.031],[.327,.113*k,1.024],.008,5);
    }
    lean(m,true);
  }
  function cycle(m){
    rear(m,false);
    // Bell and sprung thumb tab.
    m.rod(trim,[.327,.129,1.011],[.323,.129,1.064],.014,7);
    m.post(black,.322,.129,1.061,.036,.009,12);
    m.post(silver,.322,.129,1.07,.036,.016,12,.031);
    m.post(silver,.322,.129,1.086,.031,.008,12,.018);
    m.post(black,.322,.129,1.094,.005,.004,8);
    m.rod(trim,[.321,.129,1.058],[.268,.164,1.045],.005,7);
    m.slab(black,.262,.165,1.039,.023,.028,.011,.008);
    m.rod(silver,[.338,0,.98],[.36,0,1.01],.026,10);
    m.rod(trim,[.361,0,1.006],[.4,0,1.006],.033,12);
    m.rod(cream,[.398,0,1.006],[.406,0,1.006],.029,12);
    for(const k of [-1,1]){
      const p=t=>[.319-.09*t,(.192+.12*t)*k,1.035+.024*t];
      for(let i=0;i<3;i++)m.rod(i===2?silver:'rubber:414348',p(.18+i*.36),p(.22+i*.36),.024,9);
      m.rod(black,[.335,k*.198,1.023],[.288,k*.31,1.008],.006,7);
      m.rod(black,[.288,k*.31,1.008],[.272,k*.319,1.008],.0066,7);
      // Reflectors on the paired wheel spokes.
      for(const x of [-.543,.534]){
        const side=x<0?-1:1;
        m.box('metal:b9b1a5',x+.191*side,k*.013,.367,.032,.004,.081);
        m.box(amber,x+.191*side,k*.016,.367,.021,.004,.067);
      }
    }
    lean(m,false);
  }
  function shared(m){
    m.rod(blue,[-.207,0,.725],[-.207,0,.765],.033,10);
    // Powder blue upper basket rail and chain guard.
    for(const k of [-1,1]){
      m.rod(blue,[.433,k*.206,.918],[.765,k*.206,.918],.016,6);
      m.rod(blue,[.599+k*.166,-.206,.918],[.599+k*.166,.206,.918],.016,6);
    }
    m.slab(blue,-.289,-.079,.28,.577,.028,.083,.012);
    m.rod(blue,[-.035,-.069,.298],[-.035,-.094,.298],.082,14);
    lean(m,false);
  }
  api.forecourt=function(site,x0,y0,x1,y1){
    const trees=[],cycles=[];
    for(const {id,poses} of window.INSTANCES||[]){
      if(!['tree_mart10','bike','roadbike','ebike'].includes(id))continue;
      for(const [x,y,z,a,k]of poses){
        if(abs(x-site.origin[0])>16||abs(y-site.origin[1])>16)continue;
        const p=site.local(x,y,z);
        if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;
        const pose=[p.x,p.y,p.z,a-site.origin[2],k];
        if(id==='tree_mart10')trees.push(pose);
        else cycles.push({id,pose});
      }
    }
    return {trees,cycles};
  };
  function tyre(m){
    m.contact(0,-.048,0,2.14,.735,.417);
    for(const x of [-.543,.534]){
      m.contact(x,-.018,.0001,.797,.335,.52);
      m.contact(x,-.014,.0002,.413,.154,.758);
    }
    m.contact(-.47,-.203,.0002,.179,.142,.688);
  }
  api.parkedCycles=function(s,cycles,surface){
    if(!cycles.length)return;
    const anchors=cycles.map(({pose:[x,y,,a,k]})=>[x,y,surface,a,k]);
    s.part(s.exterior,tyre,anchors,23);
    const section=kind=>cycles.filter(q=>q.id===kind).map(q=>q.pose).sort((a,b)=>a[0]-b[0]);
    const electricBikes=section('ebike'),bikes=section('bike'),rental=section('roadbike');
    const painted=['enamel:254754','enamel:daaa37','enamel:af3d36','enamel:39646e',cream];
    const add=(builder,poses,range,part=builder.name)=>{
      if(poses.length)s.part(s.exterior,builder,poses,range).fitting=part;
    };
    add(electric,electricBikes,20);
    for(const [i,col] of ['quilt:93312e','quilt:302f54'].entries()){
      add(m=>quilt(m,col),electricBikes.filter((_,j)=>j===4+i*2),17,'apron');
    }
    add(cycle,bikes.concat(rental),13);
    add(shared,rental,21);
    add(m=>{mirrors(m);lean(m,true)},electricBikes.filter((_,i)=>i!==1&&i!==7),18,'mirrors');
    for(const [i,col]of painted.entries())add(m=>panels(m,col),
      electricBikes.filter((_,j)=>j%painted.length===i),25,'paint');
    add(m=>helmet(m,cream,false),electricBikes.filter((_,i)=>i===0||i===5),18,'seatHelmet');
    add(m=>helmet(m,'enamel:254677',false),electricBikes.filter((_,i)=>i===2||i===7),18,'seatHelmet');
    add(m=>helmet(m,cream,true),electricBikes.filter((_,i)=>i===3||i===6||i===8),16,'basketHelmet');
  };
})();
