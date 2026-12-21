// Physical stacks use the same two rows of book-spine art as the distant
// gallery. Retain every title and gap in the cheaper distant mesh.
'use strict';
(() => {
  const api=window.SJTUInteriors,{art:{text,background}}=api;
  const names=['光学','机械制图','电路','建筑','叶形','微积分','工程力学','校史','高等代数','测量','结构','水文','设计',
    '桥梁','声学','绘画','园林','航海','交通','几何','气象','通信','造船','材料','流体力学','植物志','概率论','建筑史'];
  const palette=['8f463a','e8debb','68978d','484751','c9d6d5','e7c48b','515f6c','e5e2c9','c4b087','e6cdb4',
    '39666e','b5bb97','506a86','b65445','f0eadd','396567','e4ebec','a99366','ddd8cb','3b4b5e','d0c2aa','ecd7ae'];
  const pale=new Set([1,4,5,7,8,9,11,14,16,18,20,21]);
  function random(seed){
    return ()=>((seed=seed*48271%2147483647)/2147483647);
  }
  const classes=['O43','TH','TM','TU','Q94','O17','TB','G64','O15','P2','TU','P33','J06','U44','O42','J2','TU','U6','U1','O18','P4','TN','U6','TB','O35','Q94','O21','TU'];
  const printed=[],groups=[];
  const W=900,H=101;
  for(let row=0;row<2;row++){
    const next=random(76131+row*157);
    let x=0;
    while(x<W-16){
      const group=[],title=groups.length,series=title%4===1;
      const n=series?3+Math.floor(next()*3):1;
      const base=18+Math.floor(next()*13);
      const h=series?96:77+Math.floor(next()*23);
      for(let i=0;i<n&&x<W-16;i++){
        const w=x+base>W-17?W-x:base;
        const tone=(title*9+3*row)%palette.length;
        const book={x,y:H*(row+1)-h,w,h,tone,id:printed.length,title,volume:series?i+1:0};
        printed.push(book);group.push(book);
        x+=w;
      }
      groups.push(group);
    }
  }
  function paint(a){
    a.add('spines',W,H*2,(c,w,h)=>{
      background(c,w,h,'4f392b');
      for(const {x,y,w,h,tone,id,volume,title:key} of printed){
        c.fillStyle='#'+palette[tone];c.fillRect(x+.5,y,w-1,h);
        c.fillStyle='rgba(255,255,236,.27)';c.fillRect(x+1,y,2,h);
        c.fillStyle='rgba(0,0,0,.36)';c.fillRect(x+w-3,y,2,h);
        const t=pale.has(tone)?'322e2b':'fbefd3';
        const title=names[key%names.length],centre=x+w*.5;
        const extra=h>86&&w>19;
        if(extra&&id%3===0){
          c.fillStyle='#'+t;c.fillRect(x+1,y+3,w-2,2);
          c.fillRect(x+1,y+h-28,w-2,1);
        }
        for(const [j,letter] of Array.from(title).entries())
          text(c,letter,centre,y+10+j*12,12,t,600,'center',w-4);
        const bottom=y+h-22;
        if(volume)text(c,'卷'+volume,centre,bottom-9,8,t,500,'center',w-4);
        c.fillStyle='#f3f0dd';c.fillRect(x+1,bottom,w-2,17);
        c.fillStyle=['#ac5244','#418378','#415772'][Math.floor(id/7)%3];
        c.fillRect(x+1,bottom+1,w-2,2);
        text(c,classes[key%classes.length],centre,bottom+7,6,'393739',700,'center',w-3);
        text(c,String(322+key),centre,bottom+13,5,'393739',500,'center',w-4);
        if(extra){
          c.fillStyle='#'+t;
          c.fillRect(x+2,bottom+18,w-4,1);
        }
      }
    });
  }
  function coverUV(atlas,item){
    const {x,y}=atlas.panels.get('spines'),{size}=atlas;
    return [x+item.x+.79,y+item.y+.51,x+item.x+item.w-.61,y+item.y+item.h-.54].map(v=>v/size);
  }
  function standing(m,item,x,y,z,w,h,lean,far){
    const tone=palette[item.tone],depth=.187+.012*(item.id%4);
    const p=(u,d,t)=>[x+u*w+.5*w+lean*t,y+d*depth,z+t*h];
    m.quad('spine:ffffff',p(-.49,0,0),p(.49,0,0),p(.49,0,1),p(-.49,0,1),coverUV(m.atlas,item));
    if(far)return;
    m.quad('paper:ecddbe',p(-.49,0,1),p(.49,0,1),p(.49,1,1),p(-.49,1,1));
    m.quad(tone,p(-.49,0,0),p(-.49,0,1),p(-.49,1,1),p(-.49,1,0));
    m.quad(tone,p(.49,0,1),p(.49,0,0),p(.49,1,0),p(.49,1,1));
    if(item.id%3===1){
      m.quad(tone,p(-.493,.014,1.002),p(-.417,.014,1.002),p(-.417,.991,1.002),p(-.493,.991,1.002));
      m.quad(tone,p(.418,.014,1.002),p(.493,.014,1.002),p(.493,.991,1.002),p(.418,.991,1.002));
    }
  }
  function row(m,seed,z,start,end,far){
    // Occasionally keep several volumes of a set together. A book
    // leaning on its neighbour has its own allowance in the gap.
    const next=random(seed*2311+214);
    let cursor=start,previous;
    while(cursor<end-.032){
      const i=Math.floor(next()*groups.length);
      const group=groups[i]===previous?groups[(i+1)%groups.length]:groups[i];
      previous=group;
      const item=group[0];
      const w=.022+.00152*(item.w-12);
      const height=(.151+.076*next())*item.h/88+.056,depth=.005+.047*next();
      if(cursor+w>end)break;
      for(let k=0;k<group.length&&cursor<=end-w;k++){
        const lean=k===0&&cursor>start+.035&&next()<.089?-.021-.028*next():0;
        cursor-=lean;
        if(cursor+w>end)return;
        standing(m,group[k],cursor,depth+.008*next(),z,w,height,lean,far);
        cursor+=w+.00085;
      }
    }
  }
  api.libraryBindings={paint,row};
})();
