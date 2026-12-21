// The red trays and two-part dark reader are based on SJTU's 2012 photos.
// Shelf, overhead signs and the recipes are a game layout in metre units.
'use strict';
(() => {
  const api=window.SJTUInteriors,{foodArt:A,art:{text,background},fixtures:F}=api;
  const {PI,cos,sin}=Math;
  const silver='metal:c5cbc8',dark='metal:393f40',ash='ash:b98956',white='f0eee5';
  const gap=3.074,depth=24.059;
  function menus(s,q,price){
    const cards=[
      ['自选餐盘','米饭和热汤　沿餐台向右 →','9e3027'],
      ['一荤两素','红烧肉 / 青菜 / 玉米　'+price('meal'),'385f3b'],
      ['双荤加蛋','红烧肉 / 鸡肉 / 蛋　'+price('feast'),'995227'],
      ['配汤甜品','热汤 / 红豆粥 / 银耳羹 / 水果','33645e'],
      ['智盘结算','放下餐盘　识别后确认','264248']
    ];
    for(const [i,[name,sub,color]]of cards.entries()){
      s.atlas.add('bar'+i,483,136,(c,w,h)=>{
        background(c,w,h,'f7f2e5');
        c.fillStyle='#'+color;c.fillRect(0,0,105,h);
        text(c,'0'+(1+i),51,67,59,'fff8e3',600,'center');
        text(c,name,134,43,44,'2c3936',700);
        text(c,sub,135,102,24,color,550,'left',331);
      });
    }
    s.atlas.add('selfServe',1104,227,(c,w,h)=>{
      background(c,w,h,'96382a');
      c.fillStyle='#8c2c23';
      for(let i=0;i<31;i++){
        c.beginPath();c.arc(i*52,197+31*sin(i),72,0,PI*2);
        c.strokeStyle='#a54532';c.lineWidth=3;c.stroke();
      }
      c.strokeStyle='#e2bf85';c.lineWidth=2;c.strokeRect(17,16,w-34,h-32);
      text(c,'第一餐饮大楼',62,71,47,'f8e7cf',600);
      text(c,'闵 行 校 区    /    2 F',64,154,32,'efc997',550);
      c.fillStyle='#dca671';c.fillRect(410,42,2,143);
      text(c,'自 选 餐 厅',732,114,95,'fff6e5',650,'center');
    });
    s.atlas.add('bill',342,221,(c,w,h)=>{
      background(c,w,h,'0b1c20');
      const {item,onPad,read}=q;
      const color=onPad?(read?'74efb0':'ffc465'):'c4cecb';
      text(c,'2F   自选结算',18,31,25,'ecfffc',600);
      text(c,read?'已识别':onPad?'识别中':'等候区',w-16,31,25,color,600,'right');
      c.fillStyle='#467574';c.fillRect(16,57,w-32,2);
      if(read){
        text(c,item==='feast'?'双荤加蛋':'一荤两素',18,91,33,'fff8e6');
        text(c,'米饭  /  '+(q.sweet?A.sweets[q.flavor]:'热汤'),18,136,24,'c7e4dd',500);
        text(c,'请确认',18,188,24,'e8d3a0');
        text(c,price(item)||'取餐',w-18,177,54,color,700,'right');
      }else{
        text(c,onPad?'正在核对菜碟':'请将餐盘放到',w/2,109,33,'f0fff8',600,'center');
        text(c,onPad?'请稍候':'下方结算区',w/2,165,36,color,600,'center');
      }
    });
    s.atlas.add('pad',371,76,(c,w,h)=>{
      background(c,w,h,'202629');
      text(c,'等候区',69,26,22,'aab9bb',500,'center');
      text(c,'WAITING',69,54,12,'9aa9a9',500,'center');
      c.fillStyle='#d09b31';c.fillRect(138,0,2,h);
      text(c,'结 算 区',256,25,22,'fff2d8',500,'center');
      text(c,'PLACE TRAY HERE',256,51,12,'efd1ae',500,'center');
    });
  }
  function cabinets(s,z,f,counter){
    const poses=counter.slice(0,-1).map(x=>[x,depth,f]);
    const L=counter[0]-gap/2,R=counter[4]+gap/2;
    s.block(L,23.571,R,24.561,f,.964);
    s.part(z,m=>{
      m.box('metal:69716c',0,0,0,gap,.747,.157);
      m.box('stone:d2bc98',0,.006,.132,gap-.012,.768,.758);
      m.box(ash,0,-.375,.164,gap-.022,.042,.703);
      for(let i=-18;i<=18;i++)m.box('oak:b0875d',i*.082,-.412,.171,.061,.036,.689);
      m.box('metal:666965',0,-.434,.807,gap,.041,.066);
      m.box('stone:e8dfcc',0,-.018,.872,gap,.913,.077);
      m.box('metal:d3d9d4',0,-.445,.925,gap,.118,.028);
      m.box('light:ffedc1',0,-.46,.865,gap-.165,.082,.016);
      m.contact(0,-.353,.005,gap*1.701,1.23,.476);
      m.box(white,0,.411,1.01,gap-.011,.052,1.83);
      for(let i=0;i<8;i++)m.box('dbcbb0',0,.377,1.053+i*.217,gap,.011,.006);
      for(let i=-3;i<=3;i++)m.box('dbcbb0',i*.443,.379,1.051,.006,.011,1.734);
      m.box('oak:8d674c',0,.397,2.68,gap,.208,1.109);
      for(let i=-11;i<=11;i++)m.box('ash:c19b75',.131*i,.263,2.708,.109,.076,1.061);
      m.box('oak:ad815b',0,.058,2.582,gap,.841,.144);
      m.box('metal:4c4540',0,-.379,2.54,gap,.053,.173);
      m.box('light:fff6b6',0,-.307,2.563,gap-.186,.091,.03);
      for(const i of [-1,1]){
        m.box(silver,i*1.359,0,.945,.047,.663,.067);
        m.box(silver,i*1.359,.283,.948,.037,.043,.684);
        m.rod(silver,[i*1.359,.28,1.529],[i*1.359,-.237,1.431],.014,7);
      }
      m.box('glass:ddeae6',0,.085,1.509,2.768,.516,.012);
      m.box(silver,0,-.191,1.496,2.788,.03,.033);
      m.box('light:fff4d7',0,.314,1.475,2.731,.078,.067);
    },poses,37);
    s.part(z,m=>{
      for(const [i,x] of counter.slice(0,-1).entries()){
        m.box(dark,x,23.956,f+1.718,2.929,.321,.857);
        m.sign('bar'+i,x,23.791,f+1.741,2.873,.811,0,true);
        for(const k of [-1,1])m.box('metal:66706e',x+k*.834,24.254,f+1.817,.063,.537,.627);
      }
      const x=counter[2];
      m.box('oak:724431',x,24.212,f+2.767,4.873,.247,1.055);
      m.sign('selfServe',x,24.085,f+2.792,4.827,1.001);
      for(const end of [L-.165,R+.165]){
        m.box('oak:886846',end,24.194,f+.103,.321,.737,3.794);
        m.box(silver,end,24.194,f+.01,.338,.763,.164);
        m.box('oak:c9a273',end,23.809,f+.218,.221,.033,3.552);
      }
    });
    for(const x of [L-.165,R+.165])s.solid(x,24.194,.338,.771,f,3.896);
    // Tray rails hold a second stack, ready rice bowls and a serving pot.
    s.part(z,m=>{
      const x=counter[0],Y=23.997;
      for(const off of [-.689,.03]){
        for(let i=0;i<10;i++)
          m.slab(i%2?'a92521':'c82f2b',x+off+.0027*cos(i),Y,f+.953+i*.016,
            .509,.359,.017,.041,.013*sin(i),.003,2);
      }
      for(const off of [.681,1.083]){
        m.post(silver,x+off,Y,f+.954,.167,.256,18);
        m.post('metal:abb5b0',x+off,Y,f+1.198,.186,.041,18);
        m.post('9ba9a8',x+off,Y,f+1.232,.18,.037,18,.078);
        m.post(dark,x+off,Y,f+1.267,.034,.047,12);
        for(const k of [-1,1])m.box(dark,x+off+k*.174,Y,f+1.139,.049,.157,.038);
      }
    },null,19);
  }
  function reader(s,z,f,q,counter){
    const x=counter[4],u=q.pad[0],y=q.pad[1];
    s.part(z,m=>{
      m.slab('metal:313638',x-.279,y,f+.952,1.581,.641,.029,.045);
      m.slab('glaze:202629',x-.279,y,f+.978,1.568,.635,.011,.043);
      m.sheet('pad',x-.279,y,f+.9896,1.352,.351);
      for(const side of [-1,1]){
        m.box('b67b32',u+side*.311,y,f+.99,.006,.439,.002);
        m.box('b67b32',u,y+side*.219,f+.99,.629,.007,.002);
      }
      m.post(dark,x+.923,24.071,f+.952,.042,.211,10);
      m.slab(dark,x+.923,24.082,f+1.03,.535,.147,.362,.038);
      m.sign('bill',x+.923,24.005,f+1.059,.477,.307,0,true);
      m.box('lit:72f098',x+.909,24.002,f+1.046,.049,.009,.009);
      m.slab('metal:47575c',x+.918,23.792,f+.955,.269,.202,.041,.026);
      m.slab('glaze:235252',x+.918,23.792,f+.994,.248,.181,.006,.017);
      for(let i=0;i<3;i++)m.box('fffacd',x+.918,23.746+.035*i,f+1.001,.061+.032*i,.006,.001);
    },null,22);
    const leds=[-1,1].map(k=>[u+k*.337,y,f+.991,0,1,false]);
    s.part(z,m=>m.box('lit:68ffc9',0,0,0,.012,.464,.006),leds,16).moving=true;
    return leds;
  }
  function servings(s,z,f,counter){
    const groups=[],h=f+.924;
    function add(build,poses,range=14){
      const part=s.part(z,build,poses,range);part.moving=true;
      return part;
    }
    const first=[counter[0]+.03,23.997,f+1.112,0,1,true];
    add(A.redTray,[first],18);
    for(let i=1;i<3;i++){
      const plates=[];
      for(let j=0;j<2;j++)for(let k=-4;k<=4;k++){
        const x=counter[i]+.277*k+.107+.006*cos(k*21+i+j);
        plates.push([x,23.943+j*.317+.006*sin(k*13),h,.127*sin(k*17+i),1,true]);
      }
      for(const far of [false,true]){
        add(m=>{
          (i===1?A.greenPlate:A.amberPlate)(m,far);
          (i===1?A.meat:A.duo)(m,far);
        },plates,17).detail={distance:3.413,far};
      }
      if(i===2)add(A.egg,plates,11);
      groups.push(plates[4]);
    }
    const sides=[];
    for(const [i,name]of ['broth','dessert','snow','fruit'].entries()){
      const bowls=[];
      for(let k=-1;k<=1;k++)for(let j=0;j<3;j++){
        bowls.push([counter[3]+(i-1.5)*.645+k*.163-.074,23.973+j*.168,h,0,1,true]);
      }
      add(m=>A.cup(m,true),bowls,13);
      add(A[name],bowls,10);
      sides.push(bowls[3]);
    }
    return q=>{
      first[5]=!q.active;
      groups[0][5]=q.item!=='meal';groups[1][5]=q.item!=='feast';
      for(const [i,bowl] of sides.entries())bowl[5]=!q.active||(q.sweet?q.flavor+1:0)!==i;
    };
  }
  function collection(s,z,f,x){
    const y=24.032;
    s.solid(x,y,3.006,.956,f,.971);
    s.part(z,m=>{
      m.box(silver,x,y,f+.04,2.929,.885,.879);
      m.box('metal:687a75',x,y-.429,f+.037,2.844,.079,.16);
      m.box('metal:508273',x,y-.462,f+.246,2.813,.042,.541);
      m.sign('traylabel',x,y-.485,f+.302,1.591,.439);
      m.slab('metal:e2ebe9',x,y,f+.901,3.012,.951,.074,.077);
      m.slab(dark,x+.85,y,f+.975,.719,.531,.007,.133);
      for(const k of [-1,1]){
        m.box('metal:92a6a0',x+k*1.455,y,f+.98,.051,.784,.117);
        for(let i=0;i<6;i++)m.slab(k===1?'b42924':'metal:acbcc0',x-.426+k*.352,y,f+.98+i*.022,
          .512,.361,.022,.04,.015*cos(i),.003,2);
      }
      F.suspended(m,'returnTray',x,23.941,f+1.79,2.431,.766,0,9.139);
      m.contact(x,23.647,f+.006,4.462,1.448,.447);
    });
    const stacks=[[],[]];
    for(const [i,poses] of stacks.entries()){
      s.part(z,m=>m.slab(i?'b42924':'metal:acbcc0',0,0,0,.512,.361,.022,.04),poses,21).moving=true;
    }
    return red=>{
      const pile=stacks[+red];
      if(pile.length===10)pile.length=0;
      pile.push([x-.426+(red?.352:-.352),y,f+1.112+.022*pile.length]);
      s.manager.audio?.tray?.(x,y);
    };
  }
  api.diningBar=function(s,z,f,q,counter,price){
    menus(s,q,price);
    cabinets(s,z,f,counter);
    const leds=reader(s,z,f,q,counter);
    const samples=servings(s,z,f,counter);
    const deposit=collection(s,z,f,counter[5]);
    function stock(){
      for(const p of leds)p[5]=q.read;
      samples(q);
    }
    return {stock,deposit};
  };
})();
