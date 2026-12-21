// Main Library west hall. A chamfered, two-storey book wall and a
// red-railed return from the upper stair. All heights are in local metres.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text}}=api;
  const {hypot,sin,cos}=Math,H=Math.PI/2,g=.541,f=5.16,ceiling=9.47;
  const oak='oak:b27943',rim='oak:ce985f',steel='metal:313c42',red='metal:b94c2b';
  const A=[4.786,9.358],B=[10.126,9.358],C=[B[0]+Math.SQRT2*.89,B[1]+Math.SQRT2*.89],D=[C[0],C[1]+8.01];
  // Offset both straight walls and intersect with the 45 degree return.
  const depth=1.946,d=depth*(Math.SQRT2-1);
  const front=[A[0],A[1]-depth],corner=[B[0]+d,B[1]-depth];
  const turn=[C[0]+depth,C[1]-d],bridge=[turn[0],14.476],join=[14.786,14.476];
  // Recessed windows in the existing lower stone panels and between
  // the library's terracotta fins. Keep the original exterior crossbars.
  const south=Array.from({length:5},(_,i)=>-20+(8.5+i)*42.8/13);
  const lights=[7.5,11.5,15.5];
  const groundEast=Array.from({length:2},(_,i)=>41.2+(i+.5)*44.8/13);
  // Upper bays stop at the existing terracotta blade. Its depth and
  // external louvres remain part of the original streamed building.
  const highEast=[[43.574,1.771,[43.302,44.869]],[48.387,.731,[47.855]]];
  function eastWall(s,hall,upper){
    const stone='marble:dccdb9',alloy='metal:374547',jamb='stone:c7bbac';
    api.glazing(s,[[45.417,-.251,0,-1,8.083,9.151,16]]);
    for(const [zone,openings,b,t,low,high,y] of [
      [hall,groundEast.map(x=>[x,.635,[x]]),g,4.979,.617,3.545,-.251],
      [upper,highEast,4.979,9.56,5.608,9.125,-.118]]){
      s.part(zone,m=>{
        const inner=1.705,depth=inner-y,center=(y+inner)/2;
        const fill=(a,b,z,h)=>m.box(stone,(a+b)*.5,.922,z,b-a,1.566,h);
        const left=41.294,right=49.364;
        fill(left,right,b,low-b);
        fill(left,right,high,t-high);
        let last=left;
        for(const [x,r,divisions] of openings){
          const w=r*2;
          fill(last,x-r,low,high-low);
          last=x+r;
          for(const k of [-1,1]){
            m.box(jamb,x+k*(r-.013),center,low-.01,.034,depth,high-low+.02);
            m.box('metal:988b79',x+k*(r+.006),inner,low-.026,.075,.036,high-low+.077);
            m.box(alloy,x+k*(r-.034),y,low,.047,.116,high-low);
          }
          m.box('stone:d3caba',x,center,high-.011,w,depth,.041);
          m.box('marble:b9aa98',x,center,low-.024,w+.092,depth+.068,.049);
          m.box('metal:9c8c77',x,inner+.023,low-.037,w+.11,.037,.049);
          m.face('rainGlass:c4e3ef',x,y,low,w,high-low);
          for(const u of divisions)m.box(alloy,u,y,low,.049,.101,high-low);
          for(const h of [low+.028,high-.026])m.box(alloy,x,y,h-.022,w,.098,.043);
          for(let j=1;j<=3;j++){
            const h=b===g?.54+j*.77:5.54+j*.915;
            m.box(alloy,x,y,h-.022,w,.11,.046);
            m.box('metal:939da1',x,y+.064,h-.011,w,.018,.011);
          }
          if(b===g){
            // Raised bench over the deep ground-floor reveal, with a
            // ventilation grille on the aisle side and a stone sill.
            m.box('stone:786d62',x,1.287,low+.007,w-.054,.863,.376);
            m.box('marble:cabb9f',x,1.271,low+.369,w-.04,.948,.062);
            m.box(alloy,x,1.721,low+.066,w-.149,.021,.241);
            for(let j=0;j<7;j++)m.box('metal:af9e81',x,1.739,low+.07+.036*j,w-.135,.02,.018);
          }
        }
        fill(last,right,low,high-low);
      });
    }
    s.part(upper,m=>{
      m.box(stone,41.162,1.509,g,.268,.391,4.118);
      m.box(stone,41.337,1.271,4.641,.215,.869,4.896);
      m.box('stone:c6bba7',45.242,1.713,4.467,7.681,.142,.835);
      m.box('light:fff3d5',45.243,1.753,4.448,7.621,.058,.024);
    });
  }
  api.librarySouthCuts=[
    ...groundEast.map(x=>[x-.635,-.318,.617,x+.635,1.44,3.545]),
    ...highEast.map(([x,r])=>[x-r,-.174,5.608,x+r,1.448,9.125]),
    ...south.map(x=>[x-.635,-.318,.617,x+.635,1.44,3.545]),
    ...lights.map(x=>[x-.86,-.17,5.608,x+.86,1.451,9.125])
  ];
  function southWall(s,hall,upper){
    const bays=new Float32Array([
      south[0],.251,42.8/13,4, .593,.66,3.509,.772, .54,.77,0,0,
      lights[0],.118,4,2, .818,5.65,9.094,.639, 5.54,.915,.644,0,
      groundEast[0],.251,44.8/13,1, .592,1.044,3.502,1.961, .54,.77,0,0,
      ...highEast.flatMap(([x,r,div])=>[x,.118,4,0, r-.052,5.65,9.094,1.827,
        5.54,.915,div[0]-x,(div[1]||div[0])-x])
    ]);
    hall.bays=upper.bays=bays;
    const sand='marble:e6d8bd',left=4.545,right=22.666,mullion='metal:364249';
    s.part(upper,m=>{
      m.box(sand,4.66,.851,g,.235,1.018,9.023);
      m.box(sand,22.803,1.027,g,.417,1.362,9.024);
      m.box('dbdad3',13.628,.846,ceiling,18.191,1.301,.179);
      m.box('stone:c4bda9',13.635,.516,4.411,18.251,.193,1.078);
      m.box('metal:927351',13.635,.608,4.426,18.251,.039,.051);
      m.box('light:fff1c8',13.635,.567,4.392,18.251,.051,.021);
      for(let j=0;j<6;j++){
        const x=south[0]+(j-.5)*42.8/13;
        m.box('stone:b7b29f',x,.53,g,.426,.196,3.872);
        m.box('marble:796757',x,.532,g,.447,.208,.192);
        m.box('metal:977651',x,.645,g+.164,.456,.022,.032);
        m.box('stone:e1daca',x,.533,g+3.712,.503,.261,.163);
      }
    });
    // The ground and clerestory align with two separate glazing planes.
    api.glazing(s,[[14.583,-.252,0,-1,14.52,9.147,17]]);
    for(const [zone,openings,b,t,low,high,r,y] of [
      [hall,south,g,4.83,.617,3.545,.635,-.251],
      [upper,lights,4.83,9.559,5.608,9.125,.86,-.118]]){
      s.part(zone,m=>{
        const wall=(a,end,z,h)=>m.box(sand,(a+end)*.5,.323,z,end-a,.396,h);
        const w=r*2;
        wall(left,right,b,low-b);
        wall(left,right,high,t-high);
        let last=left;
        for(const x of openings){
          wall(last,x-r,low,high-low);
          last=x+r;
          // Full-depth jambs run from the stone to the new glass. Align
          // both sets of cap strips with the retained outer opening.
          for(const k of [-1,1]){
            m.box('stone:c8bfab',x+k*(r+.016),-.051,low-.047,.084,.512,high-low+.103);
            m.box(mullion,x+k*(r-.019),y,low-.023,.053,.115,high-low+.047);
            m.box('metal:b2a999',x+k*(r+.031),.526,low-.041,.081,.037,high-low+.11);
          }
          for(const z of [low-.031,high-.012]){
            m.box(mullion,x,y,z,w,.088,.052);
            m.box('stone:bcb3a4',x,.064,z-.015,w+.147,.573,.05);
          }
          m.face('rainGlass:c4e3ef',x,y,low,w,high-low);
          const rows=b===g?[0]:[-.644,.644];
          for(const u of rows)m.box(mullion,x+u,y,low,.044,.129,high-low);
          for(let j=1;j<=3;j++){
            const h=b===g?.54+j*.77:5.54+j*.915;
            m.box(mullion,x,y,h-.019,w,.108,.042);
            m.box('metal:929ea1',x,y+.064,h-.011,w,.017,.011);
          }
          m.box('marble:cab89d',x,.244,low-.071,w+.209,.731,.083);
          m.box('metal:918067',x,.612,low-.063,w+.205,.018,.025);
        }
        wall(last,right,low,high-low);
      });
    }
  }
  function lighting(s,zone){
    const plaster='eee9df',trim='metal:aaa598';
    // The long grille continues around the west corner above a stone
    // plinth. Keep this register clear of the book-gallery railing.
    s.part(zone,m=>{
      m.box(plaster,4.799,3.979,4.126,.24,6.841,1.447);
      m.box(trim,4.907,3.979,4.192,.048,6.844,.029);
      m.box(steel,4.928,3.98,4.42,.046,6.788,.243);
      for(let i=0;i<6;i++)
        m.box('metal:8e9189',4.954,3.981,4.428+.041*i,.037,6.768,.017);
      for(let i=0;i<7;i++)m.box(trim,4.956,.61+i*1.125,4.407,.04,.021,.263);
      m.box('light:fff1d5',4.901,3.982,4.116,.036,6.769,.017);
      m.box('stone:c3bcaf',4.872,4.04,5.53,.233,6.878,.119);
      // Linked acoustic ceiling rafts with shadow gaps and recessed
      // strips along both edges of the open volume.
      for(let i=0;i<3;i++){
        const x=6.282+i*3.167;
        const last=i===2;
        const depth=last?15.432:8.243,mid=1.004+depth*.5;
        m.box('d4d3cc',x,mid,9.322,3.132,depth,.155);
        m.box('perforated:e8e7e0',x,mid,9.305,3.061,depth-.084,.024);
        for(const k of [-1,1]){
          m.box(trim,x+k*1.543,mid,9.251,.043,depth,.114);
          m.box('light:fff5dd',x+k*1.476,mid,9.285,.056,depth-.194,.035);
          m.box('e1dfd6',x+k*1.412,mid,9.233,.087,depth,.104);
        }
        for(let j=0;j<(last?10:5);j++)
          m.box('metal:c1bdb0',x,1.483+j*1.527,9.297,2.768,.021,.023);
      }
      m.box('e4e2d8',9.776,.779,9.223,9.977,.571,.261);
      m.box('e4e2d8',14.365,8.72,9.267,.678,15.481,.217);
      m.box('metal:aaa48d',14.051,8.72,9.246,.042,15.481,.028);
      m.box('light:fff1d0',14.518,8.72,9.258,.081,15.418,.025);
      // Continue the reveal along the return against the glass balustrade.
      m.box('e6e4dd',14.624,10.537,4.359,.076,7.799,.534);
      m.box(steel,14.576,10.537,4.417,.026,7.799,.169);
      for(let j=0;j<5;j++)m.box(trim,14.559,10.537,4.427+.035*j,.026,7.817,.011);
      m.box('metal:a49c88',14.564,10.537,4.348,.097,7.828,.024);
    });
    const lamps=[],vents=[];
    for(let i=0;i<3;i++)for(let j=0;j<(i===2?6:3);j++){
      const x=6.282+i*3.167,y=2.391+2.489*j;
      lamps.push([x,y,9.217]);
      if(j%2===0)vents.push([x+.741,y+.712,9.28,i%2*H]);
    }
    s.part(zone,m=>{
      m.post('metal:b3ae9f',0,0,.032,.176,.055,20);
      m.post('metal:454641',0,0,.023,.145,.032,20,.135);
      m.post('light:fff8e3',0,0,.019,.105,.029,20);
      m.post('light:fffdeb',0,0,.015,.081,.023,20);
    },lamps,41);
    s.part(zone,m=>{
      m.box(trim,0,0,.004,.493,.794,.024);
      m.box('535952',0,0,0,.454,.748,.013);
      for(let j=-4;j<=4;j++)
        m.box('metal:a9a69b',.05*j,0,-.012,.016,.737,.022);
      for(const k of [-1,1])m.box(trim,0,k*.369,-.013,.451,.018,.015);
    },vents,29);
  }
  function segment(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=hypot(dx,dy);
    const angle=Math.atan2(dy,dx);
    const at=(u,v=0)=>[a[0]+(dx*u-dy*v)/length,a[1]+(dy*u+dx*v)/length];
    return {at,length,angle};
  }
  function barrier(s,a,b,r,z,h){
    const {at,length}=segment(a,b),n=a[0]===b[0]||a[1]===b[1]?1:Math.ceil(length/.127);
    for(let i=0;i<n;i++){
      const [x,y]=at(length*i/n),[X,Y]=at(length*(i+1)/n);
      s.block(Math.min(x,X)-r,Math.min(y,Y)-r,Math.max(x,X)+r,Math.max(y,Y)+r,z,h);
    }
  }
  function guard(m,a,b,paint=red,top=f){
    const {length,angle,at}=segment(a,b),n=Math.ceil(length/1.16);
    const box=(tone,u,h,w,D,H)=>m.box(tone,...at(u),top+h,w,D,H,angle);
    for(let j=0;j<=n;j++)box(paint,length*j/n,0,.066,.077,1.122);
    for(const h of [.066,1.064])box(paint,length*.5,h,length,.073,.063);
    box('metal:943d26',length*.5,1.119,length+.019,.092,.026);
    for(let j=1;j<8;j++)box('metal:bc6140',length*.5,.117*j+.122,length,.019,.016);
    for(let i=1;i<=n;i++)box('metal:ad522d',length*(i-.5)/n,.112,.017,.025,.978);
  }
  function upper(s,zone){
    // The deck surface, railing and floor coverage share the same outline.
    s.platform(4.752,front[1],corner[0],16.86,f);
    const diagonal=segment(corner,turn);
    for(let i=0;i<25;i++){
      const [x,y]=diagonal.at(diagonal.length*i/25);
      s.platform(x,y,x+(turn[0]-corner[0])/25+.001,16.86,f);
    }
    s.platform(turn[0]-.01,bridge[1],14.785,16.86,f);
    const edge=[front,corner,turn,bridge,join];
    for(let i=1;i<edge.length;i++)barrier(s,edge[i-1],edge[i],.068,f,1.16);
    // The opposite edge of the light well and the northern return.
    s.block(14.693,6.677,14.825,14.49,f,1.157);
    s.block(4.59,16.663,14.774,16.967,f,4.365);
    s.part(zone,m=>{
      const ring=[...edge,[14.786,16.855],[4.717,16.855]];
      const pivot=[10.319,15.641];
      for(let j=0;j<ring.length;j++){
        const a=ring[j],b=ring[(j+1)%ring.length];
        m.tri('parquet:94572f',[...pivot,f],[...a,f],[...b,f]);
        m.tri(steel,[...pivot,f-.191],[...b,f-.191],[...a,f-.191]);
        m.quad(steel,[...a,f-.191],[...b,f-.191],[...b,f],[...a,f]);
      }
      for(let i=1;i<edge.length;i++){
        const a=edge[i-1],b=edge[i],{at,length,angle}=segment(a,b);
        guard(m,a,b);
        m.box(steel,...at(length/2,.086),f-.354,length+.052,.177,.268,angle);
        m.box('metal:59666b',...at(length/2,.065),f-.372,length+.063,.212,.032,angle);
        const backs=[A,B,C,[C[0],bridge[1]]];
        if(i>3){
          for(const y of [14.97,15.94,16.628])
            m.box(steel,13.094,y,f-.323,3.484,.148,.137);
          continue;
        }
        // Fan the joists around the bevel. Equal fractions of the outer
        // and inner edges meet, even where the lengths differ.
        const inner=segment(backs[i-1],backs[i]);
        const n=Math.ceil(length/1.271);
        for(let j=0;j<=n;j++){
          if(i>1&&j===0)continue;
          const a=at(length*j/n),b=inner.at(inner.length*j/n);
          const X=(a[0]+b[0])*.5,Y=(a[1]+b[1])*.5;
          const {angle:rot,length:len}=segment(a,b);
          m.box(steel,X,Y,f-.357,len,.116,.142,rot);
          m.box('metal:43545a',X,Y,f-.369,len,.16,.035,rot);
          if(j!==n){
            const x=at(length*(j+.5)/n),y=inner.at(inner.length*(j+.5)/n);
            const brace=segment(x,y);
            m.box('metal:757668',...brace.at(brace.length*.516),f-.244,1.274,.109,.068,brace.angle);
            m.box('light:ffeed6',...brace.at(brace.length*.516),f-.249,1.192,.065,.014,brace.angle);
          }
        }
      }
      m.box('e4e4de',9.702,16.801,f,10.094,.254,4.372);
      m.box(oak,9.702,16.783,f,10.092,.331,.157);
      m.box('e4e4de',9.722,17.796,4.773,10.062,2.027,.392);
      m.box('e5e2d9',9.678,10.071,ceiling,10.074,17.364,.174);
      m.box('e3e3dc',14.74,10.574,4.648,.18,7.865,.509);
      m.face('glass:bbdfdf',14.756,10.586,f+.016,7.821,1.13,H);
      for(const h of [.004,1.108])
        m.box('metal:a9b7b7',14.769,10.576,f+h,.099,7.82,.058);
      for(let j=0;j<=6;j++)m.post('metal:889a9a',14.764,6.724+j*1.285,f,.021,1.141,8);
    });
  }
  function rack(m,key,far){
    const w=.89,display=key>=6,top=key===4||key===5;
    // Reserve the back of each transition for the half-angle jamb.
    const start=[3,4,6].includes(key)?-.302:-.409;
    const end=[2,5,7].includes(key) ? .302 : .411;
    m.box('rack:885a34',0,.303,0,w,.08,4.175);
    m.box('oak:80512b',0,.168,0,w,.326,.127);
    m.box(oak,-.428,.159,.058,.034,.361,4.124);
    for(let j=0;j<=10;j++){
      const h=.119+j*.401;
      m.box(oak,0,.158,h,w,.379,.042);
      if(!far)m.box(rim,0,-.034,h,w,.017,.018);
      if(j===10)break;
      if(display&&j<6){
        m.box('rack:b3804e',0,.271,h+.042,.831,.028,.356);
        m.box('metal:9d734c',0,-.019,h+.376,.789,.025,.026);
        m.box('light:ffe3b4',0,-.021,h+.374,.761,.019,.006);
        if(j===5)continue;
        m.box('metal:9b7353',0,.141,h+.048,.194,.049,.205);
        m.box('glass:c7dfe2',0,.044,h+.042,.225,.173,.009);
        m.box('metal:ba944c',0,-.048,h+.043,.215,.017,.023);
        api.libraryBindings.row(m,86+j+key*8,h+.043,key===6?.239:-.406,key===6?.41:-.244,far);
      }else if(j===5&&!top){
        m.box('oak:9c6534',0,.037,h+.047,.798,.137,.331);
      }else{
        m.box('metal:a47a52',0,-.004,h+.392,.81,.023,.013);
        m.box('light:ffebc2',0,-.005,h+.387,.797,.012,.008);
        const n=key*11+j;
        api.libraryBindings.row(m,n,h+.043,start,end,far);
      }
    }
  }
  function shelves(s,zone){
    const rows=Array.from({length:8},()=>[]),labels=[];
    for(const [a,b,n] of [[A,B,6],[B,C,2],[C,D,9]]){
      const {at,length,angle}=segment(a,b);
      for(let i=0;i<n;i++)for(const z of [g,f]){
        if(z===f&&a===C&&i>=7)continue;
        const key=z===f?4+i%2:a===B?6+i:(i+Math.round(a[0]))%4;
        const p=at((i+.5)*length/n);
        rows[key].push([...p,z,angle]);
        if(z===g)labels.push([...p,angle]);
      }
    }
    // Fill the inaccessible backing, including the diagonal section.
    s.block(4.59,A[1]-.047,B[0],18.64,g,8.67);
    s.block(B[0]-.05,C[1],C[0]+.048,18.64,g,8.67);
    barrier(s,B,C,.055,g,8.67);
    s.atlas.add('wallPlaque',480,276,(c,w,h)=>{
      const sections=['水岸与桥','树木与园林','建筑与光影','理工与设计','人文与艺术','校园读本'];
      for(const [k,title] of sections.entries()){
        const x=k%2*240,y=Math.floor(k/2)*92;
        c.fillStyle=['#972938','#972938','#972938','#622b42','#352f54','#363950'][k];c.fillRect(x,y,240,92);
        c.strokeStyle='#c58961';c.lineWidth=1.6;c.strokeRect(x+7,y+7,226,78);
        text(c,title,x+120,y+34,26,'ffe9c4',600,'center');
        text(c,'思源书廊　/　0'+(k+1),x+120,y+66,14,'fce3ce',500,'center');
      }
    });
    s.part(zone,m=>{
      for(const [[x,y],a] of [[B,Math.PI/8],[C,3*Math.PI/8]])for(const z of [g,f]){
        m.box(oak,x-.165*sin(a),y+.165*cos(a),z+.061,.044,.377,4.115,a);
        m.box(rim,x+.026*sin(a),y-.026*cos(a),z+.102,.052,.019,4.037,a);
      }
      const [u,v,U,V]=m.atlas.uv('wallPlaque');
      const W=(U-u)/2,H=(V-v)/3;
      for(const [i,[x,y,a]] of labels.entries()){
        const k=[4,4,0,0,1,1,5,5,2,3,3,4,4,4,0,0,0][i];
        const top=v+Math.floor(k/2)*H,left=u+(k%2)*W;
        const inset=k===5?-.104:.041;
        if(k===5)m.box('oak:6d4328',x-.134*sin(a),y+.134*cos(a),g+2.174,.673,.052,.298,a);
        m.face('print:ffffff',x+inset*sin(a),y-inset*cos(a),g+2.198,k===5?.629:.698,.263,a,
          [left+.008*W,top+.016*H,left+.992*W,top+.984*H]);
      }
    });
    for(const [k,poses] of rows.entries())for(const far of [false,true]){
      const p=s.part(zone,m=>rack(m,k,far),poses,58);
      p.detail={distance:6.5,far};
    }
  }
  function showcase(m,id){
    // Front cover tipped backwards on the clear stand. The cover's
    // long edge, spine and paper block use the very same slope.
    const tone=WorldConfig.library[id].color;
    const p=(x,t,d=0)=>[x*.094,.056*t+d,.015+t*.254-.22*d];
    for(const k of [-1,1]){
      m.quad(k<0?tone:'paper:f8eec9',p(k,0),p(k,1),p(k,1,.033),p(k,0,.033));
      const z=k===1?1:0;
      m.quad('paper:e8e1ca',p(-1,z),p(-1,z,.033),p(1,z,.033),p(1,z));
    }
    m.quad(tone,p(1,0,.033),p(-1,0,.033),p(-1,1,.033),p(1,1,.033));
    m.quad('spine:000000',p(-1,0),p(1,0),p(1,1),p(-1,1),m.atlas.uv(id));
  }
  api.libraryDisplay=function(s,zone,bag,choose){
    const {at,angle}=segment(B,C);
    const books=WorldConfig.library,items=[];
    const marker=[0,0,0,angle,1,false];
    s.part(zone,m=>{
      m.box('lit:ffe087',0,-.061,0,.226,.008,.015);
      for(const k of [-1,1])m.box('lit:ffe087',.112*k,-.064,0,.008,.01,.043);
    },[marker],6);
    for(const [i,id] of Object.keys(api.libraryGuides.pages).entries()){
      const j=4-Math.floor(i/2),u=.445+.89*(i%2);
      const [x,y]=at(u),z=g+.161+j*.401;
      const pose=[x,y,z,angle,1,bag.library?.id!==id];
      s.part(zone,m=>showcase(m,id),[pose],35);
      const [X,Y]=at(u,-.126),b=books[id];
      const label=()=>bag.library?.borrowed?
        bag.library.id===id?'借阅中 · '+b.title:'查看《'+b.title+'》':
        (bag.library?.id===id?'放回':'拿起')+'《'+b.title+'》';
      const blurb=()=>s.manager.notify('《'+b.title+'》　'+b.description);
      const action=s.action({x:X,y:Y,z:z+.143,r:1.894,precise:true,aimed:true,
        facing:.604,hands:true,focus:at(u,.022),label,run(){
          if(bag.library?.borrowed){
            if(bag.library.id===id)s.manager.notify('读到第 '+(bag.library.page+1)+' 节 · 请在大厅自助机归还');
            else blurb();
            return;
          }
          choose(bag.library?.id===id?null:id);
        }});
      items.push({id,x,y,z,pose,action,pull:0,preview:{label:'读简介',run:blurb}});
    }
    s.displayBooks=items;
    // A fabric tab points to the exact slot recommended by the reader.
    const tab=[0,0,0,angle,1,false];
    s.part(zone,m=>{
      m.box('metal:c59b4c',0,-.034,-.007,.092,.093,.014);
      m.box('fabric:bf3423',0,-.079,-.116,.084,.012,.115);
      m.tri('fabric:bf3423',[-.042,-.082,-.151],[0,-.082,-.106],[-.042,-.082,-.099]);
      m.tri('fabric:bf3423',[.042,-.082,-.151],[.042,-.082,-.099],[0,-.082,-.106]);
      m.box('lit:fff6c9',0,-.087,-.058,.048,.006,.012);
    },[tab],19);
    s.roundsTab=tab;
    const [X,Y]=at(.89);
    s.update((dt,p)=>{
      const close=hypot(X-p.x,Y-p.y)<2.479&&p.z<1.52&&!s.seated;
      const focus=close&&s.current(p)?.action;
      marker[5]=tab[5]=false;
      for(const item of items){
        const {id,x,y,z,pose,action}=item;
        const held=id===bag.library?.id;
        action.extra=bag.library?.borrowed?null:item.preview;
        if(item.action===focus){
          marker[0]=x;marker[1]=y;marker[2]=z-.027;marker[5]=true;
        }
        // Lift the edge slightly out of its slot while the player looks
        // at it. The stand stays on the shelf when the book is removed.
        const target=action===focus ? .055 : 0;
        item.pull+=(target-item.pull)*Math.min(1,dt*13);
        if(id===s.guidePin?.book){
          if(held)s.guidePin=null;
          else{
            tab[0]=x+.157*cos(angle);tab[1]=y+.157*sin(angle);
            tab[2]=z;tab[5]=true;
          }
        }
        pose[0]=x+sin(angle)*item.pull;pose[1]=y-cos(angle)*item.pull;
        pose[2]=z+item.pull*.42;pose[5]=!held;
      }
    });
  };
  api.libraryWall=function(s,hall,stair){
    southWall(s,hall,stair);
    eastWall(s,hall,stair);
    lighting(s,stair);
    upper(s,stair);
    shelves(s,stair);
  };
})();
