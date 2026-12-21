// Two local boards, a shared atlas of individual slips. Words and
// sketches are original to the game. A named book is a real shelf link.
'use strict';
(() => {
  const api=window.SJTUInteriors,{text}=api.art;
  const {sin,cos,PI}=Math;
  const g=.541,H=PI/2,wall=4.863,personal=10;
  const themes=[
    ['读到这里','BETWEEN THE LINES',[
      ['终于在湖边等到书里那种雨了。','rainwalk'],
      ['别把好看的句子折起来，读给身边的人听吧。'],
      ['读慢一点，风会把下一页掀开。'],
      ['桥拱框住一整片云。','gate'],
      ['今天看懂了三行公式，值得庆祝。'],
      ['从红栏杆上看下来，原来我也在书里。','stacks'],
      ['谢谢刚才帮我捡起书签的同学。'],
      ['书页里夹着一片银杏，留在原处。'],
      ['晚上亮起的第一扇窗，拍到了！','nightframe'],
      ['一本书，两个下午，一杯凉掉的茶。'],
      null,
      ['上楼看看草地上的天窗。','skywell'],
      ['读到失去时间感，好久没有了。'],
      ['回去路上又想起第三页。'],
      ['一圈一圈读过去。','grain'],
      ['骑车穿过梧桐树下，风吹得好舒服。','riders'],
      ['靠窗那张桌，太阳会替我翻书。'],
      ['路画歪了，居然找到了新路。','sketchmap'],
      ['蓝色笔芯写空了，作业也写完了。'],
      ['下课铃响以后，走廊里是什么声音？','beats'],
      ['想把整座书墙画进速写本里。'],
      ['读完，再走一趟东中院，看墙上的红砖。','brickwork'],
      ['同一页，去年和今年读出了不同的意思。'],
      ['给小组作业取了个很长的名字。'],
      ['今天只读自己喜欢的。'],
      ['第三排的小黄椅，适合坐下发呆。'],
      ['大雨把我们都留在了图书馆。'],
      ['原来序言也这么有趣。']
    ]],
    ['给明天的我','A NOTE TO TOMORROW',[
      ['写完最后一页就去思源湖散步。'],
      ['不要忘了带伞，也不要忘了还书。'],
      ['记得看看校车窗外。'],
      ['早八之前去吃热乎乎的早饭。'],
      ['交完报告，去骑一次长长的下坡。'],
      ['希望明天的实验，误差再小一点。'],
      ['和室友一起去看球。'],
      ['答辩顺利！'],
      ['睡醒记下梦里的旋律。'],
      ['上次借的书，看完了要讲给爷爷听。'],
      null,
      ['先把最难的那句写出来。'],
      ['把琴练熟，去草坪吹风。'],
      ['午后去中庭看一会儿光影。'],
      ['第一张照片，留给开花的树。'],
      ['周五的约定，别迟到呀。'],
      ['记得给自己也点一份甜的。'],
      ['给毕业那年的我，多拍点合照吧。'],
      ['和同桌交换一首喜欢的歌。'],
      ['下次讨论，试着第一个开口。'],
      ['给自行车打气，也给自己打气。'],
      ['今天晚霞很好。明天再来。'],
      ['终于到周末，去老地方跑一圈。'],
      ['别一直盯着进度条，先去喝口水。'],
      ['记下桂花开了的日期。'],
      ['一起整理的笔记，记得发给大家。'],
      ['祝你做出满意的模型！'],
      ['明天，早点回去睡觉。']
    ]]
  ];
  const noise=i=>{const a=sin(i*45.775+4.05)*46438.409;return a-Math.floor(a)};
  function doodle(c,x,y,i){
    c.save();c.translate(x,y);c.strokeStyle='#395764';c.lineWidth=2.6;c.lineCap='round';
    c.beginPath();
    if(i%3===0){
      c.moveTo(-16,4);c.quadraticCurveTo(-14,-19,16,-6);
      c.quadraticCurveTo(4,11,-16,4);
      c.moveTo(-23,10);c.lineTo(6,-4);
    }else if(i%3===1){
      c.moveTo(-24,6);c.quadraticCurveTo(0,-19,23,6);
      c.moveTo(-19,6);c.quadraticCurveTo(0,-12,19,6);
      c.moveTo(-28,10);c.lineTo(-5,10);c.moveTo(5,10);c.lineTo(28,10);
    }else{
      c.arc(0,0,7,0,PI*2);
      for(let j=0;j<8;j++){c.rotate(PI/4);c.moveTo(11,0);c.lineTo(15,0)}
    }
    c.stroke();c.restore();
  }
  // Draw in the same coordinates for print and the large reading view.
  function write(c,w,h,n,i,large=false){
    c.save();c.scale(w/250,h/226);
    const color=WorldConfig.boardNotes.colors[n.color];
    c.fillStyle='#'+color;c.fillRect(-6,-6,263,239);
    c.fillStyle='#76623817';c.fillRect(-6,-6,263,32);
    const units=Array.from(n.text),long=units.length>24,rows=Math.ceil(units.length/(long?7:6));
    const step=Math.min(7,Math.ceil(units.length/rows));
    const spacing=long?34:39,sketch=rows<4&&i%5!==2;
    const y=(237-((rows-1)*spacing+(sketch?29:0)))/2;
    const size=long?27:31;
    c.font=(i%4===1?'600 ':'500 ')+size+'px "Kaiti SC","STKaiti","KaiTi","PingFang SC",serif';
    c.fillStyle=['#243c57','#303644','#412e3a','#285051'][i%4];
    c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<rows;j++){
      const line=units.slice(j*step,(j+1)*step).join('');
      c.save();c.translate(125,y+spacing*j);c.rotate((noise(i*5+j)-.5)*.032);
      c.fillText(line,0,0,216);c.restore();
    }
    if(sketch)doodle(c,125+(noise(i)-.5)*104,y+spacing*(rows-1)+36,i);
    if(!large){
      c.fillStyle='#4d402d19';c.beginPath();c.moveTo(0,221);c.lineTo(250,206);
      c.lineTo(250,226);c.lineTo(0,226);c.fill();
    }
    c.restore();
  }
  api.drawLibraryNote=write;
  const oak='oak:b8844f',edge='oak:d7a772',brass='metal:b08b47',iron='metal:32424a';
  function frame(m,y,index){
    const tone=index?'6f343a':'20514e';
    m.box('oak:775435',4.802,y,g+.914,.067,2.369,1.459);
    m.box('fabric:'+tone,wall-.024,y,g+.942,.048,2.304,1.397);
    for(const k of [-1,1]){
      m.box(oak,wall-.009,y+k*1.154,g+.902,.096,.051,1.498);
      m.box(edge,wall+.035,y+k*1.154,g+.902,.012,.046,1.498);
      m.box(brass,wall+.019,y+k*1.121,g+.961,.016,.008,1.368);
    }
    for(const z of [.902,2.346]){
      m.box(oak,wall-.006,y,g+z,.098,2.307,.054);
      m.box(edge,wall+.041,y,g+z,.009,2.307,.05);
    }
    for(const k of [-1,1]){
      for(const z of [.964,2.313])
        m.rod(brass,[wall+.042,y+k*1.154,g+z],[wall+.048,y+k*1.154,g+z],.009,8);
      m.box(brass,wall+.006,y+k*.896,g+2.178,.014,.334,.005);
      m.box(iron,4.907,y+k*.874,g+2.402,.268,.024,.029);
      m.box(iron,5.025,y+k*.874,g+2.424,.03,.029,.061);
    }
    // Hooded picture light and separate diffuser under the shade.
    m.box('metal:586566',5.023,y,g+2.466,.117,2.143,.047);
    m.box(brass,5.08,y,g+2.462,.006,2.137,.015);
    m.box('light:fff5df',5.019,y,g+2.46,.086,2.088,.008);
    m.sign('messageTitle'+index,wall+.006,y,g+2.037,1.332,.29,H);
    // Narrow return shelf, hinged supports, paper stock and two pencils.
    m.slab(oak,4.937,y,g+.881,.293,2.435,.047,.034);
    m.box(edge,5.079,y,g+.893,.012,2.361,.021);
    for(const k of [-1,1]){
      const j=y+k*.827;
      m.box(iron,4.807,j,g+.698,.071,.038,.207);
      m.rod(brass,[4.822,j,g+.703],[5.041,j,g+.889],.014,7);
      m.contact(4.948,j,g+.931,.259,.287,.65);
      m.slab('leather:764f37',4.948,j,g+.929,.209,.255,.013,.012);
      m.slab('paper:f6c47a',4.955,j,g+.94,.167,.181,.036,.007,-.072);
      m.slab(k<0?'paper:a9dcce':'paper:f4a598',4.949,j,g+.976,.165,.185,.012,.007,.034);
    }
    for(const k of [-1,1]){
      const x=4.978+k*.029,b=y+.317*k,dx=.01*k;
      m.contact(x,b,g+.931,.037,.237,.69);
      m.rod('paint:344358',[x-dx,b-.069,g+.94],[x+dx,b+.072,g+.94],.0068,6);
      m.rod(brass,[x+dx,b+.072,g+.94],[x+dx*1.12,b+.087,g+.94],.0078,7);
      m.rod('oak:d6af77',[x-dx,b-.069,g+.94],[x-dx*1.25,b-.087,g+.94],.0068,6,.001);
    }
  }
  function slip(m,{y,z,width:w,height:h,angle,texture,seed},far,mid){
    y-=mid;z-=g+1.52;
    const c=cos(angle),s=sin(angle);
    const f=(u,v,bump=0)=>[.009+bump,y+c*u-s*v,z+s*u+c*v];
    const [u,v,U,V]=m.atlas.uv(texture);
    const high=h/2,x=w/2;
    if(far){
      m.quad('print:ffffff',f(-x,-high),f(x,-high),f(x,high),f(-x,high),[u,v,U,V]);
      return;
    }
    const t=noise(seed+6),D=V-(V-v)*.29;
    m.face([.62,0,0,15],.003,y-.008,z-h*.737,w*1.42,h*1.261,H);
    m.quad('print:ffffff',f(-x,-h*.21),f(x,-h*.21),f(x,high),f(-x,high),[u,v,U,D]);
    // The adhesive strip stays flat. Two different corner heights make
    // the curl legible in profile and catch the lights at grazing angles.
    m.quad('print:ffffff',f(-x,-high+.005,.006+t*.021),f(x,-high+.005,.026-.019*t),
      f(x,-h*.21),f(-x,-h*.21),[u,D,U,V]);
    const pin=f(0,h*.427);
    if(seed%3){
      m.rod('metal:af9566',pin,[pin[0]+.007,...pin.slice(1)],.005,6);
      m.oval(seed%2?'a44c40':'f5eee6',pin[0]+.01,pin[1],pin[2],.006,.007,.007,0,7,4);
    }else{
      m.quad('paper:dfc9a8',f(-.036,high-.012,.003),f(.031,high-.015,.003),
        f(.03,high+.004,.003),f(-.038,high+.008,.003));
    }
  }
  function intersect(p,mid){
    if(p.x>wall+2.48||Math.abs(p.y-mid)>3.672)return;
    const dx=sin(p.yaw);
    if(dx>=-.12)return;
    const t=(wall-p.x)/dx,y=p.y+cos(p.yaw)*t;
    if(t<=0||t>2.48||Math.abs(y-mid)>1.235)return;
    return {x:wall,y,z:p.z+1.66+Math.tan(p.pitch||0)*t};
  }
  function target(board,p){
    const point=intersect(p,board.action.y);
    if(!point)return 0;
    const {y,z}=point;
    let best=0,distance=Infinity;
    for(const [i,r] of board.cards.entries()){
      const d=(y-r.y)**2+(z-r.z)**2;
      if(d<distance){best=i;distance=d}
    }
    return best;
  }
  api.libraryNotes=function(s,hall){
    const atlas=s.hallAtlas,zone={...hall,atlas};
    const bag=s.manager.progress||s.manager;
    const boards=s.messageBoards=[];
    s.rooms.messages=zone;
    themes.forEach(([name,sub,lines],index)=>{
      const y=2.662+index*2.596;
      const board={name,index,personal,cards:[],read:i=>board.cards[i].note,
        post(note){
          (bag.boardNotes??=[null,null])[index]=note;
          board.cards[personal].note=note;
          atlas.repaint(board.cards[personal].texture);
        }};
      boards.push(board);
      atlas.add('messageTitle'+index,488,108,(c,w,h)=>{
        api.art.background(c,w,h,index?'6f343a':'20514e');
        text(c,'0'+(index+1),39,54,46,'edcd88',600,'center');
        text(c,name,278,36,47,'fff7de',600,'center');
        text(c,sub,278,86,20,'f4e2bc',500,'center',382);
        c.fillStyle='#e5c684';c.fillRect(92,18,2,74);
      });
      lines.forEach((data,i)=>{
        const seed=i+index*lines.length,own=i===personal;
        const width=own?.244:.186+noise(seed+133)*.052;
        const height=width*.91;
        const card={texture:'memo'+seed,seed,width,height,angle:own?-.031:(noise(seed+77)-.5)*.28,
          y:y+(i%7-3)*.31+(noise(seed+51)-.5)*.044,
          z:g+1.901-.253*Math.floor(i/7)+(noise(seed+36)-.5)*.021,
          note:own?bag.boardNotes?.[index]||null:
            {text:data[0],book:data[1],color:Math.floor(noise(seed+93)*WorldConfig.boardNotes.colors.length)}};
        board.cards.push(card);
        atlas.add(card.texture,own?258:106,own?234:96,(c,w,h)=>{
          if(card.note)write(c,w,h,card.note,seed);
          else{
            api.art.background(c,w,h,'f9f3df');
            text(c,'＋',w/2,79,68,'9f4f3d',600,'center');
            text(c,'我的便签',w/2,163,38,'634c37',600,'center');
          }
        });
      });
      s.part(zone,m=>frame(m,y,index),null,39);
      for(const far of [false,true]){
        s.part(zone,m=>board.cards.forEach(c=>slip(m,c,far,y)),[[wall,y,g+1.52]],32).detail={distance:5.92,far};
      }
      s.solid(4.933,y,.311,2.424,g,.985);
      // Resolve the viewed slip at use time, including pitch, so opening
      // the close-up from either end of the board reads the right note.
      board.action=s.action({x:5.109,y,z:g+1.56,r:2.48,hit:p=>intersect(p,y),hands:true,
        label:()=>'翻看留言 · '+name,
        run(){api.showBoardNotes(s,board,target(board,s.viewer))},
        extra:{label:()=>board.read(personal)?'修改我的便签':'写张便签',
          run(){api.showBoardNotes(s,board,personal,true)}}});
    });
  };
})();
