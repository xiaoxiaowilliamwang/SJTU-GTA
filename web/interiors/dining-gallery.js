// The west stair occupies the neighbouring wing of the same campus mesh.
// One set of dimensions drives the risers, height field and both handrails.
'use strict';
(() => {
  const api=window.SJTUInteriors,F=api.fixtures;
  const {PI}=Math,H=PI/2;
  const ivory='f0eee5',sand='stone:d3c6ae',white='f2f0ea',steel='metal:b8c0be';
  const floor='marble:ece9df',rim='marble:79664f',accent='95362b';
  const left=-16.321,right=-12.053,X=(left+right)/2,W=right-left;
  const start=17.718,run=.312,count=14,rest=1.42;
  const mid=start-count*run,end=mid-rest-count*run;

  function stairs(s,b,f){
    const z=s.rooms.stair=s.zone([left,4.26,right,20.841],b,{height:9.101});
    const h=(f-b)/(count*2),width=W-.23;
    function level(x,y){
      const d=start-y;
      const n=d<=count*run?Math.max(0,d/run):count+Math.max(0,(mid-rest-y)/run);
      return b+Math.ceil(Math.min(28,n)-1e-8)*h;
    }
    s.platform(left,start-.008,-11.966,20.841,b);
    s.platform(left,end-.012,right+.021,start+.011,level);
    s.platform(left,4.26,-11.966,end+.014,f);
    s.solid(left,12.55,.221,16.734,b,9.014);
    s.solid(X,20.84,W,.201,b,9.014);
    s.solid(X,4.282,W,.211,b,9.014);
    // Return the east wall into the stairwell along the flights. The two
    // openings to the west gallery are on opposite ends and storeys.
    s.block(right-.121,7.45,right+.069,17.913,b,9.014);
    for(const side of [-1,1])s.solid(X+side*(width/2-.077),(start+end)/2,.096,start-end+.575,b,6.2);
    api.art.plaque(s.atlas,'hallUp','二楼餐区','UPPER DINING','2F',accent,456,136);
    api.art.plaque(s.atlas,'hallDown','一楼取餐','ORDER  /  EXIT','1F','226658',456,136);
    api.art.plaque(s.atlas,'stairOut','餐盘回收 · 出口','RETURN TRAYS  /  EXIT','→','226658',546,144);
    api.art.plaque(s.atlas,'stairIn','回廊餐区','GALLERY SEATING','←',accent,456,136);
    s.part(z,m=>{
      m.box(floor,X,(20.84+start)/2,b-.183,W,20.84-start,.183);
      m.box(floor,X,(4.251+end)/2,f-.179,W,end-4.251,.179);
      m.box(floor,X,mid-rest/2,b+count*h-.183,W,rest,.183);
      m.box(ivory,left,12.55,b,.22,16.754,9.079);
      m.box(ivory,right,12.609,b,.202,10.441,9.079);
      m.box(white,X,20.84,b,W,.202,9.077);
      m.box(white,X,4.282,f-.199,W,.211,4.598);
      m.box(white,X,12.558,9.116,W,16.69,.259);
      m.box(white,X,19.28,4.575,W,3.131,.206);
      m.box(white,X,17.75,4.575,W,.181,4.603);
      // Lines of indirect light over the two flights. A darker landing
      // strip and stair nosings remain legible when walking down.
      for(const y of [5.169,7.91,10.757,13.626,16.522,19.281]){
        const t=y>18?4.476:9.037;
        F.light(m,X,y,t,2.473,.442);
      }
      for(const [y,L,z] of [[4.389,end-4.389,f],[mid-rest,rest,b+count*h],[start,20.738-start,b]]){
        for(const side of [-1,1]){
          m.box(rim,X+side*(width/2-.057),y+L/2,z,.112,L,.006);
          if(side>0&&y!==mid-rest)continue;
          m.box(sand,X+side*width*.5,y+L/2,z,.059,L,.872);
          m.box(steel,X+side*width*.5,y+L/2,z+.867,.068,L,.036);
        }
      }
      for(const [y,z,side]of [[4.401,f,1],[20.725,b,-1]]){
        m.box(sand,X,y,z,width,.046,1.168);
        m.box(rim,X,y,z,width,.069,.136);
        m.box(accent,X,y,z+1.108,width,.065,.073);
        const sign=side>0?'stairIn':'stairOut';
        const w=side>0?2.353:2.846;
        m.box('metal:9c9889',X,y+side*.049,z+1.521,w+.055,.066,.758);
        m.sign(sign,X,y+side*.087,z+1.548,w,.704,side>0?PI:0);
      }
      for(const [y,z,name] of [[19.092,b,'hallUp'],[5.913,f,'hallDown']]){
        const high=z===b?3.031:3.202;
        const D=z===b?2.3:3.047;
        m.box('metal:b8b2a7',right+.016,y,z+high-.049,.298,D+.123,.103);
        for(const side of [-1,1])m.box('metal:aaa89d',right+.013,y+side*D/2,z,.283,.071,high);
        m.box('metal:938776',right+.123,y,z+high+.061,.134,2.208,.691);
        m.sign(name,right+.195,y,z+high+.084,2.164,.648,H);
        m.box('light:fff5da',right+.017,y,z+high-.06,.223,D-.247,.016);
      }
      for(const [y,i]of [[start,0],[mid-rest,count]]){
        for(let j=0;j<count;j++){
          const Y=y-j*run,Z=b+(i+j+1)*h;
          m.box('marble:dfdccf',X,Y-run/2,Z-.278,width+.015,run,.278);
          m.box('stone:bdb6a6',X,Y,Z-h,width,.009,h-.031);
          m.box('stone:81776b',X,Y-.061,Z-.029,width,.137,.028);
          for(const u of [.024,.048])m.box('rubber:524b46',X,Y-u,Z+.0003,width,.009,.003);
          for(const sign of [-1,1])m.box(rim,X+sign*(width/2-.054),Y-run/2,Z,.109,run,.006);
          m.contact(X,Y-.266,Z+.001,width*1.419,.17,.37);
        }
      }
    });
    s.part(z,m=>{
      const q=b+count*h;
      for(const side of [-1,1]){
        const x=X+side*(width/2-.077);
        for(const delta of [.626,.981]){
          const sections=[[start+.259,b],[start,b],[mid,q],[mid-rest,q],[end,f],[end-.29,f]];
          for(let i=0;i<sections.length;i++){
            const [y,v]=sections[i],p=[x,y,v+delta];
            if(i){
              const [Y,Z]=sections[i-1];
              m.rod(delta>.9?'oak:aa7144':steel,[x,Y,Z+delta],p,delta>.9?.041:.027,13);
            }
            m.oval(steel,...p,.042,.042,.042,0,10,4);
          }
        }
        for(let i=0;i<=count;i+=2)for(const [y,v] of [[start,b],[mid-rest,q]]){
          const Y=y-i*run,Z=v+i*h;
          m.post(steel,x,Y,Z-.051,.023,1.038,9);
          m.post('metal:818480',x,Y,Z+.004,.058,.033,12);
        }
      }
    });
    for(const y of [7.207,12.652,17.13])s.illuminate(X,y,level(X,y)+2.26,3.507);
  }

  function gallery(s,z,f,edge,back){
    const hi=4.269;
    s.platform(-12.061,back,12.061,24.72,f);
    s.block(-12.161,24.57,12.161,24.94,f,hi);
    s.block(-12.161,-.15,12.161,.077,f,hi);
    s.block(-edge-.08,back-.067,edge+.08,back+.093,f,1.143);
    for(const k of [-1,1]){
      const x=k*(12.061+edge)/2;
      s.platform(x-(12.061-edge)/2,0,x+(12.061-edge)/2,back+.014,f);
      s.solid(k*(edge+.023),back/2,.126,back+.1,f,1.131);
      for(const [y,Y]of k<0?[[-.076,4.391],[7.438,24.824]]:[[-.076,24.824]])
        s.solid(k*12.064,(y+Y)/2,.185,Y-y,f,hi);
      for(const u of [3.551,11.258]){
        for(const y of [back+.267,20.047])s.solid(k*u,y,.489,.493,f,hi);
      }
      if(k>0)s.solid(11.258,5.971,.479,.473,f,hi);
      else s.solid(-11.742,7.718,.479,.473,f,hi);
    }
    s.part(z,m=>{
      for(const k of [-1,1]){
        m.box(rim,k*(edge+.403),back/2,f,.139,back,.006);
        m.box('metal:a9a49b',k*(edge+.52),back/2,f,.019,back,.006);
        for(const u of [3.551,11.258])for(const y of [back+.267,20.047]){
          m.box('stone:bea98a',k*u,y,f,.497,.508,.931);
          m.box('metal:aaa595',k*u,y,f,.505,.516,.122);
          m.contact(k*u,y,f+.005,1.969,1.83,.574);
        }
        for(const [y,Y]of k<0?[[0,4.391],[7.438,24.61]]:[[0,24.61]]){
          const x=k*11.968;
          m.box(sand,x,(Y+y)/2,f,.055,Y-y,1.048);
          m.box('oak:a9885e',x,(Y+y)/2,f+1.019,.088,Y-y,.067);
          m.box(rim,x,(Y+y)/2,f,.099,Y-y,.146);
        }
        for(const Y of [15.18,18.716,23.792])m.box('marble:c2ac92',k*5.877,Y,f,10.742,.121,.006);
      }
      m.box(rim,0,back+.391,f,edge*2+.947,.136,.007);
      m.box('metal:a9a49b',0,back+.516,f,edge*2+.961,.015,.007);
      m.box(sand,0,24.534,f,24.02,.066,1.049);
      m.box(rim,0,24.498,f,24.02,.065,.146);
    });
  }
  // Each change goes through Scene.occupy, which repaints the atlas once.
  // Both physical displays and the floor plan use these same seat objects.
  function availability(s,z,b){
    const floor=s.cafe.upper, {text,background}=api.art;
    const decks=[s.seats.filter(t=>t.z===b),s.seats.filter(t=>t.z===floor)];
    for(const seat of s.seats)seat.panel='hallVacancies';
    const count=s.cafe.vacancies=()=>decks.map(row=>row.reduce((sum,t)=>sum+!t.owner,0));
    s.atlas.add('hallVacancies',508,144,(c,w,h)=>{
      background(c,w,h,'102c32');
      const open=count();
      text(c,'用餐空座',19,31,26,'ecfcfc',600);
      text(c,'西楼梯通往 2F',w-17,31,25,'f3dd9e',500,'right');
      c.fillStyle='#4b7071';c.fillRect(19,54,w-38,2);
      c.fillRect(w/2-1,68,2,64);
      for(const [i,seats] of decks.entries()){
        const x=20+249*i;
        text(c,(1+i)+'F',x,98,32,'cfdddd',600);
        text(c,open[i],x+141,98,55,open[i]?'9cf8c4':'ffd393',650,'right');
        text(c,'/ '+seats.length,x+210,107,29,'adc6c9',500,'right');
      }
    });
    s.part(z,m=>{
      for(const [x,y,top,roof]of [[-5.683,15.535,b+2.584,b+s.cafe.height],
        [-10.431,10.483,floor+2.573,9.142]]){
        const w=2.358,h=.669;
        m.box('metal:252a2d',x,y,top,w+.104,.119,h+.11);
        for(const k of [-1,1]){
          m.post('metal:848c8d',x+.915*k,y,top+h,.019,roof-top-h,8);
          m.box('metal:464946',x+.915*k,y,roof-.036,.156,.143,.036);
          m.sign('hallVacancies',x,y+k*.061,top+.055,w,h,k>0?PI:0,true);
        }
        m.box('lit:58d789',x+.999,y-.062,top+.02,.042,.006,.012);
      }
    });
    const pots=[];
    for(const k of [-1,1]){
      const x=k*11.36;
      for(const y of [1.101,13.595,19.532,23.792]){
        pots.push([x,y,floor,x-y,.82]);
        s.solid(x,y,.433,.431,floor,1.323);
      }
    }
    for(const far of [true,false])s.part(z,m=>F.pot(m,far),pots,23).detail={distance:5.716,far};
    s.part(z,m=>{
      for(const k of [-1,1]){
        for(const [tag,y,w,h]of [[k<0?'gate':'halls',16.959,4.983,1.73],
          [k<0?'tableInfo':'saveFood',10.405,3.188,1.591]]){
          const x=k*11.909,v=floor+1.461;
          m.box('oak:8c633b',x,y,v-.073,.094,w+.146,h+.146);
          m.box('metal:e3dbbd',x-k*.036,y,v-.043,.074,w+.086,h+.086);
          m.sign(tag,x-k*.076,y,v,w,h,-k*H);
          m.box('metal:383c37',x-k*.083,y,v+h+.136,.214,w+.191,.106);
          m.box('light:ffedcf',x-k*.136,y,v+h+.124,.088,w+.109,.023);
        }
        for(const y of [2.411,8.37,12.79]){
          m.box('metal:d6d4cc',k*11.908,y,floor+3.26,.122,2.913,.411);
          for(let i=0;i<6;i++)m.box('metal:898d88',k*11.834,y,floor+3.291+i*.054,.052,2.843,.022);
        }
      }
    });
  }
  api.diningAvailability=availability;
  api.diningGallery=(s,b,f,edge,back)=>{
    gallery(s,s.rooms.hall,f,edge,back);
    stairs(s,b,f);
  };
})();
