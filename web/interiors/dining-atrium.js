// South hall of the first canteen. The grid, white forked columns and open
// galleries follow the June 2024 alumni photographs. Dimensions of the spans,
// circulation and service spaces are inferred from the cached campus shell.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI,cos,sin}=Math;
  const white='f2f1ea',steel='metal:bcc7ca',light='metal:eaece8',stone='marble:ece9df';
  const edge=8.958,back=13.985,top=9.986;
  const truss=8.738,span=2*edge/8,bay=back/6;
  const post=3.551,row=5.971;

  function facade(s,z){
    s.part(z,m=>{
      // Keep the exterior sign, original eave and projecting rain hood.
      // Aluminium pressure caps run through both storeys.
      m.face('solarGlass:9cacac',0,-.034,4.527,24.96,5.503);
      for(let i=0;i<=26;i++){
        const x=(i-13)*.96,w=i%4===1?.127:.062;
        m.box('metal:8e999c',x,-.051,4.51,w,.139,5.52);
        m.box(light,x,.056,4.51,w*.769,.109,5.52);
      }
      for(const h of [4.536,6.101,7.866,9.89]){
        m.box('metal:b7bfbf',0,-.038,h,24.993,.139,.065);
        m.box(light,0,.063,h,24.975,.082,.045);
      }
      for(const k of [-1,1]){
        const x=3.22*k;
        m.box(white,x,-.217,4.474,.477,.714,2.946);
        m.box(white,x,.123,4.481,.462,.157,5.531);
        for(const level of [6.01,7.792])
          m.box('metal:dfdfdb',.5*k*(edge+post),.184,level,edge-post,.165,.161);
        for(const X of [x,6.764*k,edge*k])
          m.rod(light,[X,.138,6.236],[X,1.102,8.756],.052,10);
      }
      m.box('e6e3dc',0,.208,9.634,24.242,.415,.402);
    });
  }

  function lamp(m){
    m.post('metal:757b7e',0,0,.114,.012,.587,8);
    m.post(steel,0,0,.122,.072,.137,12,.048);
    for(let i=0;i<4;i++)m.post('metal:969d99',0,0,.158+i*.023,.068,.009,12);
    m.post('metal:ebeae6',0,0,.026,.206,.124,22,.073);
    m.post(steel,0,0,.012,.207,.022,22);
    m.post('light:fff9df',0,0,0,.189,.016,22);
    m.oval('light:fff4d7',0,0,-.003,.115,.115,.027,0,12,5);
  }
  function roof(s,z){
    s.part(z,m=>{
      // Shallow ribbed roof decking and top chords of the space frame.
      m.box('dbd2be',0,back/2,top,edge*2+.35,back+.06,.131);
      for(let j=0;j<99;j++)m.box('c8bda9',0,.068+j*.1415,top-.042,edge*2,.027,.048);
      for(let i=0;i<=8;i++)m.box(light,-edge+i*span,back/2,top-.139,.092,back,.148);
      for(let i=0;i<=6;i++)m.box(light,0,i*bay,top-.143,edge*2,.097,.147);
      for(let j=0;j<6;j++)m.rod(light,[-edge,(j+.5)*bay,truss],[edge,(j+.5)*bay,truss],.039,9);
      for(let i=0;i<8;i++)m.rod(light,[(i-3.5)*span,0,truss],[(i-3.5)*span,back,truss],.041,9);
      m.box(white,0,.207,truss-.117,edge*2,.246,.275);
      for(const x of [-edge,edge])m.box(white,x,back/2,truss-.21,.393,back,.471);
    });
    const panels=[],pendants=[];
    for(let j=0;j<6;j++)for(let i=0;i<8;i++){
      panels.push([(i-3.5)*span,(j+.5)*bay,truss]);
      if(j%2===0&&i%2===0)pendants.push([(i-3)*span,(j+.5)*bay,truss-.67]);
    }
    s.part(z,m=>{
      m.oval('metal:d9dedc',0,0,0,.086,.086,.09,0,8,4);
      for(const i of [-1,1])for(const j of [-1,1]){
        const end=[span*.5*i,bay*.5*j,top-truss-.107];
        m.rod(light,[0,0,0],end,.035,8);
      }
    },panels,48);
    s.part(z,lamp,pendants,43);
    s.part(z,m=>{
      // Load is carried into four nodes of the space frame above the hall.
      m.post('f4f3ed',0,0,0,.327,7.348,32);
      m.post('marble:d5cbc1',0,0,.011,.333,.432,32);
      m.post('metal:a7aca6',0,0,.004,.341,.111,32);
      for(const h of [.424,2.417,4.742,6.583,7.292])
        m.post('metal:cbc9bf',0,0,h,.331,.015,32);
      m.post('eeeee9',0,0,7.294,.325,.086,32,.371);
      m.contact(0,0,.013,2.491,2.491,.63);
      m.contact(0,0,.015,1.211,1.211,.78);
    },[[-post,row,z.floor],[post,row,z.floor]]);
    s.part(z,m=>{
      for(const k of [-1,1])for(const i of [-1,1])for(const j of [-1,1]){
        const end=[k*(1.5+i)*span,(2.5+j)*bay,truss];
        m.rod('metal:ebece9',[k*post,row,z.floor+7.153],end,.075,10,.052);
      }
    });
  }

  function railing(m,x,y,width,count,z,angle=0){
    const c=cos(angle),d=sin(angle);
    const p=(u,v,h)=>[x+c*u-d*v,y+d*u+c*v,z+h];
    m.box('metal:b4b8b3',x,y,z,width,.097,.123,angle);
    m.box('metal:d2d6d2',x,y,z+1.013,width,.054,.04,angle);
    m.rod(steel,p(-width/2,0,1.121),p(width/2,0,1.121),.041,12);
    for(let i=0;i<=count;i++){
      const u=width*(i/count-.5);
      m.box('metal:b4bfbd',...p(u,0,.023),.043,.071,1.081,angle);
      m.box(steel,...p(u,0,.009),.147,.116,.057,angle);
      if(i===count)break;
      const middle=u+width/(2*count);
      m.face('glass:a9c4c0',...p(middle,0,.123),width/count-.034,.878,angle);
      for(const h of [.292,.886])m.box('metal:9ea29f',...p(u,0,h),.139,.084,.037,angle);
    }
  }

  function floorStructure(s,z,b,f){
    const T=b+s.cafe.height;
    s.part(z,m=>{
      m.box('eeeee9',0,(24.86+back)/2,T,24.38,24.86-back,.26);
      m.box(stone,0,(24.86+back)/2,f-.03,24.38,24.86-back,.03);
      m.box('edeae2',0,back+.104,T-.526,24.316,.494,.78);
      m.box(steel,0,back-.149,f-.157,24.316,.018,.059);
      for(const x of [-11.254,-3.546,3.546,11.254]){
        m.box('e9e8e4',x,(24.86+back)*.5,T-.388,.479,24.86-back,.414);
        m.rod('963a2a',[x+.48,back+.17,T-.231],[x+.48,21.023,T-.231],.061,10);
      }
      m.rod('963a2a',[-11.89,back-.213,T-.241],[11.89,back-.213,T-.241],.061,10);
      for(let i=-6;i<=6;i++)m.box('metal:8e4330',1.792*i,back-.166,T-.337,.037,.145,.192);
      for(const k of [-1,1]){
        const x=k*(edge+12.163)/2;
        m.box('f2f1ec',x,back/2,T,12.163-edge,back,.26);
        m.box(stone,x,back/2,f-.03,12.163-edge,back,.03);
        m.box('ebe8e0',k*(edge+.138),back/2,T-.449,.435,back,.704);
        m.box('metal:c3c9c8',k*(edge-.083),back/2,f-.173,.016,back,.079);
        for(const y of [1.13,row,10.816]){
          m.box(white,x,y,T-.359,12.163-edge,.374,.38);
          m.rod('963a2a',[k*(edge+.47),y+.291,T-.242],[k*11.88,y+.291,T-.242],.051,9);
        }
        for(const y of [2.226,4.389,7.628,10.031,12.296])F.light(m,x,y,T-.094,1.12,.43);
        m.box('f4f3eb',k*9.114,2.903,T-.179,1.566,.132,.194);
      }
      for(const x of [-9.474,-5.44,-1.62,1.62,5.44,9.474])for(let i=0;i<3;i++)
        F.light(m,x,14.866+2.636*i,T-.095,1.103,.393);
      m.box(white,0,20.136,T-.39,24.051,.438,.442);
      for(const x of [-6,0,6]){
        m.box('c7c7bf',x,20.136-.259,T-.367,2.661,.132,.252);
        for(let h=0;h<4;h++)m.box('596361',x,20.136-.337,T-.158-h*.052,2.583,.021,.021);
      }
    });
    s.part(z,m=>{
      railing(m,0,back+.021,edge*2,14,f);
      for(const k of [-1,1])railing(m,k*(edge+.023),back/2,back,11,f,PI/2);
    });
  }
  function upperShell(s,z,f){
    s.part(z,m=>{
      m.box('ede9df',0,24.695,f,24.27,.279,top-f);
      m.box('eeeae0',0,(24.76+back)/2,9.141,24.28,24.76-back,.219);
      m.box('f2efe7',0,back+.093,truss-.188,24.272,.468,1.491);
      for(const k of [-1,1]){
        const x=k*(edge+12.163)/2;
        m.box(white,x,back/2,9.144,12.163-edge,back,.211);
        m.box('f2efe7',k*(edge+.093),back/2,truss-.188,.442,back,1.481);
        for(const [y,Y] of k<0?[[-.076,4.391],[7.438,24.824]]:[[-.076,24.824]]){
          m.box('e8e3da',k*12.064,(y+Y)/2,f,.185,Y-y,top-f);
        }
        if(k<0)m.box('e8e3da',-12.064,5.914,f+3.2,.185,3.049,top-f-3.2);
        for(const u of [post,11.258]){
          m.box('f5f4ef',k*u,back+.267,f,.479,.489,4.302);
          m.box('f5f4ef',k*u,20.047,f,.479,.489,4.302);
        }
        m.box(white,k<0?-11.742:11.258,k<0?7.718:row,f,.468,.46,4.315);
        for(let j=0;j<6;j++)F.light(m,x,1.068+j*2.339,9.07,1.224,.477);
      }
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        F.light(m,(i-4)*2.709,15.333+j*2.392,9.062,1.129,.524);
      }
    });
  }
  api.diningAtrium=function(s,z,b){
    const f=s.cafe.upper=b+s.cafe.height+.274;
    facade(s,z);
    roof(s,z);
    floorStructure(s,z,b,f);
    upperShell(s,z,f);
    api.diningGallery(s,b,f,edge,back);
  };
})();
