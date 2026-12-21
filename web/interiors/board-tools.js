// Native modal input freezes the single-player simulation. Its transparent
// hit area is computed from the same metric plane used to aim the eye.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const {min,max,round,atan,atan2,cos,sin}=Math;
  api.boardTools=function(){
    const $=id=>document.getElementById(id);
    const dialog=$('boardDesk'),panel=$('inkPanel'),nib=$('inkNib'),note=$('inkNote');
    const tray=$('inkTray'),top=$('inkTop'),size=$('inkWidth'),rub=$('inkRub');
    const undo=$('inkUndo'),redo=$('inkRedo'),clear=$('inkClear');
    const colors=[...tray.querySelectorAll('[data-pen]')],sides=[...top.querySelectorAll('[data-side]')];
    const touch=matchMedia('(pointer:coarse)');
    function open(scene,board,ink,done){
      const {manager,site}=scene,state=manager.state,cfg=ink.cfg;
      const {colors:inks,widths,width:W,height:H}=cfg;
      const {x,y,z,w,h}=board;
      $('boardTitle').firstElementChild.textContent=board.room||'2-201';
      const start=performance.now(),from=state.camera;
      let pen=0,thick=1,erasing=false,side=0,warning=false,pointer=null;
      let left,upper,wide,tall,eye,ready=false,confirmTimer;
      const controller=new AbortController();
      const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
      const close=()=>{
        controller.abort();clearTimeout(confirmTimer);
        if(dialog.open)dialog.close();
        document.body.classList.remove('writingBoard');
        nib.hidden=true;
      };
      function position(){
        const vw=innerWidth,vh=innerHeight;
        if(vw*5>=vh*4)side=0;
        sides.forEach(a=>a.setAttribute('aria-pressed',side===+a.dataset.side));
        const a=top.getBoundingClientRect().bottom,b=tray.getBoundingClientRect().top;
        const scale=max(1,min((vw-min(54,vw*.064))/(w*(side?.55:1)),(b-a-min(38,vh*.042))/h));
        const d=board.distance??.972,dy=side*w*.225;
        wide=w*scale;tall=h*scale;
        left=(vw-wide)*.5-dy*scale;
        upper=(a+b-tall)*.5;
        Object.assign(panel.style,{left:left+'px',top:upper+'px',width:wide+'px',height:tall+'px'});
        eye={...site.world(x+d,y+dy,z+h*.5+((a+b-vh)*.5)/scale),
          yaw:site.yaw(-Math.PI*.5),pitch:0,fov:2*atan(vh/(2*d*scale))};
      }
      function view(camera){
        const t=manager.reducedMotion||!from?1:min(1,(performance.now()-start)/213);
        if(t===1){
          Object.assign(camera,eye);
          if(!ready){ready=true;dialog.classList.remove('isStarting')}
          return;
        }
        const k=t*t*(3-2*t);
        for(const key of ['x','y','z','pitch','fov'])camera[key]=from[key]+(eye[key]-from[key])*k;
        const a=eye.yaw-from.yaw;
        camera.yaw=from.yaw+atan2(sin(a),cos(a))*k;
      }
      function update(){
        undo.disabled=!ink.past.length;
        redo.disabled=!ink.future.length;
        clear.disabled=!ink.lines.length;
        clear.textContent=warning?'确认？':'清空';
        clear.setAttribute('aria-label',warning?'再次点击清空白板':'清空白板');
        const label=['细','中','粗'][thick];
        size.lastElementChild.textContent=label;
        size.title='笔触 · '+label+'，点击切换 (C)';
        size.setAttribute('aria-label',size.title);
        size.firstElementChild.style.width=size.firstElementChild.style.height=(4+4*thick)+'px';
        for(const [i,a] of colors.entries()){
          a.style.setProperty('--ink','#'+inks[i]);
          a.setAttribute('aria-pressed',!erasing&&i===pen);
        }
        rub.setAttribute('aria-pressed',erasing);
        note.textContent=ink.full?'板书已满，撤销或清空后再写':warning?'再按一次清空，撤销可恢复':
          touch.matches?'用手指写画，完成后可去讲台放映':'按住 Shift 画直线　·　Z 撤销　·　X 板擦';
        nib.hidden=true;
      }
      function stop(){
        ink.end();
        if(pointer!==null&&panel.hasPointerCapture(pointer))panel.releasePointerCapture(pointer);
        pointer=null;
      }
      function cancelWarning(){
        clearTimeout(confirmTimer);
        if(warning){warning=false;update()}
      }
      function select(p=pen,d=thick,erase=false){
        stop();cancelWarning();pen=p;thick=d;erasing=erase;update();
      }
      function history(cmd){
        stop();
        if(cmd==='clear'&&!warning){
          warning=true;update();
          confirmTimer=setTimeout(cancelWarning,3300);
        }else{
          cancelWarning();ink.change(cmd);update();
        }
      }
      const point=e=>{
        const u=max(0,min(1,(e.clientX-left)/wide)),v=max(0,min(1,(e.clientY-upper)/tall));
        return round(u*(W-2)+.5)+W*round(v*(H-2)+.5);
      };
      function cursor(e){
        if(e.pointerType==='touch'||!ready){nib.hidden=true;return}
        const r=max(2,(erasing?cfg.eraser:widths[thick])*wide/W);
        nib.hidden=false;
        Object.assign(nib.style,{left:(e.clientX-left)+'px',top:(e.clientY-upper)+'px',
          width:r+'px',height:r+'px',background:erasing?'#d5ecda65':'#'+inks[pen]});
      }
      on(panel,'pointerdown',e=>{
        if(!ready||pointer!==null||e.button!==0)return;
        e.preventDefault();cancelWarning();
        const tool=erasing?inks.length*widths.length:pen*widths.length+thick;
        if(!ink.begin(tool,point(e),e.shiftKey))return;
        manager.audio?.marker((e.clientX-left)/wide,erasing,true);
        pointer=e.pointerId;panel.setPointerCapture(pointer);
        update();cursor(e);
      });
      on(panel,'pointermove',e=>{
        if(pointer!==null&&e.pointerId!==pointer)return;
        cursor(e);
        if(pointer===null)return;
        for(const p of e.getCoalescedEvents?.()||[])ink.move(point(p));
        ink.move(point(e));
        manager.audio?.marker(max(0,min(1,(e.clientX-left)/wide)),erasing);
      });
      on(panel,'pointerleave',()=>{nib.hidden=true});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])on(panel,type,e=>{
        if(e.pointerId!==pointer)return;
        if(type==='pointerup')ink.move(point(e));
        stop();update();
      });
      colors.forEach((a,i)=>on(a,'click',()=>select(i)));
      sides.forEach(a=>on(a,'click',()=>{stop();side=+a.dataset.side;position()}));
      on(size,'click',()=>select(pen,(thick+1)%widths.length));
      on(rub,'click',()=>select(pen,thick,!erasing));
      for(const [el,cmd] of [[undo,'undo'],[redo,'redo'],[clear,'clear']])on(el,'click',()=>history(cmd));
      on($('inkDone'),'click',()=>done());
      on(dialog,'cancel',e=>{e.preventDefault();done()});
      on(dialog,'close',()=>{if(!dialog.open)done()});
      on(dialog,'keydown',e=>{
        const keys={KeyE:$('inkDone'),KeyC:size,KeyX:rub,KeyZ:e.shiftKey?redo:undo,KeyY:redo};
        const b=keys[e.code]||(/^Digit[1-4]$/.test(e.code)&&colors[+e.code.slice(5)-1]);
        if(!b||e.altKey||((e.metaKey||e.ctrlKey)&&b!==undo&&b!==redo))return;
        e.preventDefault();e.stopPropagation();
        if(!e.repeat)b.click();
      });
      on(window,'resize',()=>{stop();position()});
      // A portrait caption may wrap when the pen budget is reached.
      const observer=new ResizeObserver(position);
      observer.observe(top);observer.observe(tray);
      controller.signal.addEventListener('abort',()=>observer.disconnect());
      on(window,'blur',stop);
      on(dialog,'contextmenu',e=>e.preventDefault());
      document.body.classList.add('writingBoard');
      dialog.classList.add('isStarting');
      dialog.showModal();update();position();
      return {view,close};
    }
    return {open};
  };
})();
