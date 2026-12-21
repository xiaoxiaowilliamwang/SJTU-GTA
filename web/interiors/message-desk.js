'use strict';
(() => {
  const api=window.SJTUInteriors;
  const $=id=>document.getElementById(id);
  const labels=['鹅黄','薄荷绿','珊瑚色','湖蓝','藤紫'];
  api.showBoardNotes=function(s,board,start,editing=false){
    const mgr=s.manager,dlg=$('messageDesk');
    if(mgr.scene!==s||dlg.open||!s.inside)return;
    const form=$('memoEdit'),read=$('memoRead'),field=$('memoText'),post=$('memoPost'),erase=$('memoErase');
    const mark=$('memoMark'),paint=$('memoCard'),count=$('memoCount'),palette=$('memoColors');
    const cfg=WorldConfig.boardNotes,controller=new AbortController();
    const on=(target,key,fn)=>target.addEventListener(key,fn,{signal:controller.signal});
    const mine=board.read(board.personal),total=board.cards.length;
    const clean=()=>field.value.replace(/\s+/gu,' ').trim();
    let selected=start,color=mine?.color??board.index,removing=false,composing=false;
    mgr.stop();
    $('messageTitle').textContent=board.name;
    $('memoIndex').textContent='主图书馆　/　读者留言　0'+(1+board.index);
    $('memoStorage').textContent=mgr.progress?'仅自己可见，随当前游戏存档保存在本机':'仅本次游览可见，返回主页后清空';
    field.value=mine?.text||'';
    function update(){
      const size=Array.from(clean()).length;
      count.textContent=size+' / '+cfg.limit;
      count.classList.toggle('full',size>cfg.limit);
      post.disabled=composing||!size||size>cfg.limit;
      removing=false;erase.textContent='取下';
    }
    function choose(id){
      color=id;
      Array.from(palette.children).forEach((node,i)=>{
        node.setAttribute('aria-pressed',i===id);
        node.textContent=i===id?'✓':'';
      });
      $('memoPaper').style.backgroundColor='#'+cfg.colors[id];
      update();
    }
    function compose(){
      read.hidden=true;form.hidden=false;
      erase.hidden=!mine;
      post.textContent=mine?'更新便签':'贴上墙';
      choose(color);field.focus();
    }
    function show(step=0){
      if(step)mgr.audio.page();
      do{selected=(selected+step+total)%total}while(step&&!board.read(selected));
      const note=board.read(selected);
      if(!note){compose();return}
      form.hidden=true;read.hidden=false;
      const card=board.cards[selected],id=note.book;
      api.drawLibraryNote(paint.getContext('2d'),paint.width,paint.height,note,card.seed,true);
      paint.setAttribute('aria-label',note.text);
      const pos=selected+1-(!mine&&selected>board.personal?1:0);
      $('memoPosition').textContent=(selected===board.personal?'我的便签':'同学留言')+'　'+pos+' / '+(total-!mine);
      mark.hidden=!id;
      mark.textContent=id?'标记《'+WorldConfig.library[id].title+'》':'';
      $('memoNew').textContent=mine?'修改我的便签':'写张便签';
    }
    function commit(value){
      if(s!==mgr.scene)return;
      board.post(value);
      mgr.audio.page();
      close();
      mgr.notify(value?'便签贴在第二排中间了':'已取下自己的便签');
    }
    on(mark,'click',()=>{
      const id=board.read(selected)?.book;
      if(!id)return;
      const slot=api.markLibraryBook(s,id);
      close();
      mgr.notify('《'+WorldConfig.library[id].title+'》在书墙转角，'+slot);
    });
    palette.replaceChildren();
    cfg.colors.forEach((hex,i)=>{
      const b=document.createElement('button');
      b.type='button';b.style.backgroundColor='#'+hex;
      b.setAttribute('aria-label',labels[i]);
      on(b,'click',()=>choose(i));palette.append(b);
    });
    on(field,'compositionstart',()=>{composing=true;update()});
    on(field,'compositionend',()=>{composing=false;update()});
    on(field,'input',update);
    on(form,'submit',e=>{e.preventDefault();if(!post.disabled)commit({text:clean(),color})});
    on(erase,'click',()=>{
      if(removing){commit(null);return}
      removing=true;erase.textContent='确认取下';
    });
    on($('memoNew'),'click',compose);
    on($('memoBack'),'click',()=>{show(selected===board.personal&&!mine?1:0);$('memoNext').focus()});
    on($('memoPrev'),'click',()=>show(-1));
    on($('memoNext'),'click',()=>show(1));
    on(dlg,'keydown',e=>{
      e.stopPropagation();
      if(composing||e.isComposing)return;
      if(!form.hidden){
        if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){
          e.preventDefault();form.requestSubmit();
        }
      }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();show(e.key==='ArrowLeft'?-1:1);
      }
    });
    // A native close event arrives a frame later. Discard text and
    // handlers immediately, even if the player reopens on the same frame.
    function close(){
      controller.abort();
      field.value='';
      paint.getContext('2d').clearRect(0,0,paint.width,paint.height);
      paint.removeAttribute('aria-label');
      if(dlg.open)dlg.close();
    }
    on($('memoClose'),'click',close);
    on(dlg,'cancel',e=>{e.preventDefault();if(!composing)close()});
    on(dlg,'close',()=>{if(!dlg.open)close()});
    dlg.showModal();
    if(editing)compose();
    else show();
  };
})();
