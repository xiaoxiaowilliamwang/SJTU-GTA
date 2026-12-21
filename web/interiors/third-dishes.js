// Tableware for the two storeys. The in-glaze flower is drawn once, then
// mapped around the inside AND outside of a turned ceramic profile.
'use strict';
(() => {
  const api=window.SJTUInteriors,A=api.foodArt;
  const {sin,cos,PI}=Math;
  const cobalt='enamel:344a90',jade='enamel:48b1ca',white='enamel:fcfaf2';
  const styles={
    ivory:{base:'melamine:d2d6cc',face:'melamine:f7f7ed',well:'melamine:efeee6',
      rim:['','melamine:e1e3d9','melamine:f4f4e9','melamine:feffff','melamine:eeeee7']},
    lime:{base:'melamine:78a736',face:'melamine:abdc52',well:'melamine:abce49',
      rim:['','melamine:96c741','melamine:bbee5c','melamine:d8f99c','melamine:a4d34c']},
    fruit:{base:'melamine:d1d3bf',face:'melamine:f3eadc',plain:true,
      rim:['','melamine:babdb5','melamine:e9e4d8','melamine:fff8ee','melamine:e4d7b7']}
  };
  function motif(s){
    s.atlas.add('thirdRose',176,154,(c,w,h)=>{
      api.art.background(c,w,h,'324890');
      const oval=(x,y,a,b,angle,ink)=>{
        c.fillStyle='#'+ink;c.beginPath();c.ellipse(x,y,a,b,angle,0,2*PI);c.fill();
      };
      const blue='2a448a',paper='f5f7e9';
      oval(88,77,69,72,0,paper);
      for(let j=0;j<8;j++){
        const a=j*PI/4,t=cos(a),u=sin(a);
        oval(88+t*37,77+u*37,22,12.2,a,blue);
        oval(88+t*47,77+u*47,7,4.5,a,paper);
        oval(88+54*cos(a+.393),77+54*sin(a+.393),5,5,a,blue);
      }
      oval(88,77,14,14,0,blue);oval(88,77,7,7,0,paper);
      for(const x of [9,167]){
        for(let i=0;i<5;i++)oval(x,13+i*32,5.6,10,.547,paper);
      }
      for(const [x,y] of [[31,20],[145,20],[31,134],[145,134]]){
        oval(x,y,12,9,.346,paper);oval(x,y,6,5,.26,blue);
      }
    });
  }
  const menu={
    beefRiceNoodles:{tray:'ivory',vessel:'porcelain',bite:'slice',next:'strand',warm:true},
    tripeRiceNoodles:{tray:'ivory',vessel:'porcelain',bite:'tripe',next:'strand',warm:true},
    hawthorn:{tray:'fruit',vessel:'wrapper',fruit:true},
    orchard:{tray:'fruit',vessel:'wrapper',fruit:true},
    pilaf:{tray:'lime',vessel:'rim',bite:'lamb',next:'grain'},
    handPulled:{tray:'lime',vessel:'rim',bite:'slice',next:'strand',warm:true},
    beefBroth:{tray:'lime',vessel:'rim',bite:'braise',next:'strand',warm:true},
    sizzleRice:{tray:'lime',vessel:'iron',bite:'slice',next:'grain',warm:true}
  };
  const tray=(m,type,far=false)=>A.tray(m,far,false,false,styles[type]);
  const colour=type=>type==='lime'?'enamel:74b34c':'enamel:40332a';
  const sticks=(m,type)=>A.sticks(m,colour(type));
  function bowl(m,pattern,far=false){
    const ring=pattern?cobalt:jade,shade='enamel:d1d3cf',lining='enamel:f4f2e5';
    // Radius, elevation above the tray and material along the preceding edge.
    const section=far?[
      [.057,.026,shade],[.104,.082,white],[.126,.134,ring],[.128,.141,white],
      [.119,.145,ring],[.096,.096,pattern?cobalt:lining],[.041,.052,lining]
    ]:[
      [.052,.026,shade],[.056,.027,shade],[.056,.033,white],[.059,.038,ring],
      [.076,.046,white],[.093,.06,pattern?'tile':white],[.108,.085,white],
      [.112,.093,ring],[.114,.099,white],[.127,.132,pattern?'tile':white],
      [.128,.138,ring],[.128,.142,white],[.126,.145,white],[.123,.145,ring],
      [.122,.143,pattern?white:ring],[.121,.141,ring],[.119,.136,ring],
      [.107,.109,pattern?'tile':lining],[.106,.106,pattern?ring:lining],
      [.098,.089,lining],[.078,.066,lining],[.055,.052,lining],[.041,.05,lining]
    ];
    const n=far?18:56;
    const texture=pattern&&!far&&m.atlas.uv('thirdRose');
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,b=2*PI*(j+1)/n;
      const place=(k,t)=>[section[k][0]*cos(t)-.015,section[k][0]*sin(t),section[k][1]];
      let A=place(0,a),B=place(0,b);
      m.tri(shade,[-.015,0,.026],B,A);
      for(let k=1;k<section.length;k++){
        const C=place(k,b),D=place(k,a),mat=section[k][2];
        if(mat==='tile'){
          const [u,v,U,V]=texture,half=(u+U)*.5;
          m.quad('print:ffffff',A,B,C,D,[j%2?half:u,v,j%2?U:half,V]);
        }else m.quad(mat,A,B,C,D);
        A=D;B=C;
      }
      m.tri(lining,[-.015,0,.05],A,B);
    }
    m.contact(-.015,0,.025,.354,.372,.533);
    m.contact(-.015,0,.025,.246,.231,.66);
  }
  function iron(m,far=false){
    const n=far?14:34;
    m.post('oak:925427',-.015,0,.026,.144,.019,n,.142);
    m.post('oak:c2813f',-.015,0,.043,.142,.009,n,.138);
    m.post('metal:312727',-.015,0,.051,.115,.022,n,.128);
    for(const k of [-1,1]){
      const x=-.015+.132*k;
      m.slab('metal:37332e',x,0,.064,.033,.057,.017,.013);
      m.slab('metal:302c27',x,0,.081,.012,.039,.005,.006);
    }
    for(let j=0;j<n;j++){
      const pt=(i,r,h)=>[-.015+r*cos(i*2*PI/n),r*sin(i*2*PI/n),h];
      m.quad('metal:4d4743',pt(j,.127,.072),pt(j+1,.127,.072),pt(j+1,.132,.091),pt(j,.132,.091));
      m.quad('metal:534e4b',pt(j,.132,.091),pt(j+1,.132,.091),pt(j+1,.125,.091),pt(j,.125,.091));
      m.quad('metal:2b2929',pt(j,.125,.091),pt(j+1,.125,.091),pt(j+1,.12,.072),pt(j,.12,.072));
    }
    m.contact(-.015,0,.025,.42,.41,.734);
  }
  function wrapper(m){
    m.slab('paper:fff5e2',0,0,.027,.354,.206,.002,.013);
    for(let i=-1;i<=1;i+=2){
      m.box('paper:b13531',0,.089*i,.029,.354,.002,.001);
      m.box('paper:b13531',0,.081*i,.029,.354,.001,.001);
    }
    m.contact(0,0,.025,.421,.277,.479);
  }
  const vessels={porcelain:(m,far)=>bowl(m,true,far),rim:(m,far)=>bowl(m,false,far),iron,wrapper};
  const vapor=m=>{
    for(const a of [0,.43*PI]){
      m.face('steam:288188',-.042,.012,.119,.174,.282,a);
      m.face('steam:b58188',.018,-.013,.119,.124,.217,-a);
    }
  };
  api.thirdFood={motif,menu,styles,tray,vessels,sticks,colour,vapor};
})();
