// Capture the WebGL canvas immediately after rendering, before the browser
// presents it. No preserved drawing buffer, DOM overlay, camera or network.
'use strict';
(() => {
  const api=window.SJTUInteriors,limit=8;
  const $=id=>document.getElementById(id);
  let connection;
  function database(){
    return connection??=new Promise((resolve,reject)=>{
      const request=indexedDB.open('sjtu-minhang-photos',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('album');
      request.onsuccess=()=>{
        const db=request.result;
        db.onversionchange=()=>{db.close();connection=null};
        resolve(db);
      };
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error('Album unavailable'));
    });
  }
  async function storage(key,record){
    const db=await database();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('album',record?'readwrite':'readonly');
      const store=tx.objectStore('album');
      const op=record?store.put(record,key):store.get(key);
      tx.oncomplete=()=>resolve(op.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  api.createAlbum=(state,canvas,release,nearest)=>{
    const dialog=$('album'),film=$('negatives'),shutter=$('shutter'),pin=$('hangPrint');
    const discard=$('discardPrint'),save=$('exportPrint'),picture=$('albumPrint');
    let requested=false,album=null,index=0,confirm=false,loading=false;
    const sessions=new Map();
    const item=()=>album?.photos[index];
    const available=()=>!!album&&state.hp!==0&&!state.room?.active;
    function refresh(){
      for(const a of [state.interiors.scene,state.interiors.pending])a?.refreshExhibit?.();
    }
    function featured(){
      const p=album?.photos[album.hung];
      return p?.image?.naturalWidth?p:null;
    }
    function decode(a,p){
      if(!p||p.image)return;
      const img=p.image=new Image();
      img.onload=()=>{if(a===album&&p===featured())refresh()};
      img.src=p.src;
    }
    function selectMode(mode){
      requested=false;
      if(dialog.open)dialog.close();
      album=null;
      if(!['world','explore'].includes(mode))return;
      if(!sessions.has(mode)){
        const a={mode,photos:[],hung:-1,local:true};
        sessions.set(mode,a);
        a.ready=storage(mode).then(r=>{
          if(!r||!Array.isArray(r.photos))return;
          a.photos=r.photos.slice(0,limit).filter(p=>p&&typeof p.src==='string'&&
            p.src.startsWith('data:image/jpeg;base64,')&&p.src.length<4000000&&
            typeof p.place==='string'&&typeof p.time==='string');
          if(Number.isInteger(r.hung)&&a.photos[r.hung]){
            a.hung=r.hung;
            decode(a,a.photos[a.hung]);
          }
        }).catch(()=>{a.local=false});
      }
      album=sessions.get(mode);
    }
    function persist(){
      const a=album;
      const photos=a.photos.map(({src,place,time,rain})=>({src,place,time,rain}));
      storage(a.mode,{photos,hung:a.hung}).then(()=>{a.local=true}).catch(()=>{
        a.local=false;
        if(a===album)message();
      });
    }
    function message(){
      const p=item();
      $('albumState').textContent=confirm?'再按一次「确认删除」，这张照片将从相册和展墙移除。':
        !album.local?'浏览器无法保存，照片只在本次游戏有效。请下载留存。':
        p&&index===album.hung?'正在东中院二楼展出。':
        album.photos.length===limit?'相册已满。删除一张后可以继续拍照。':
        p?'选择一张照片在东中院二楼展出。':'';
    }
    function render(focus=false){
      const photos=album.photos,p=item();
      confirm=false;
      $('albumCount').textContent=photos.length+' / '+limit;
      $('albumEmpty').hidden=!!p;
      for(const el of [$('albumMat'),pin,save,discard])el.hidden=!p;
      film.replaceChildren(...photos.map((photo,i)=>{
        const btn=document.createElement('button'),img=new Image();
        btn.setAttribute('aria-label',photo.place+' '+photo.time+' 第 '+(photos.length-i)+' 张'+(i===album.hung?'，展出中':''));
        btn.setAttribute('aria-pressed',String(i===index));
        btn.classList.toggle('featured',i===album.hung);
        img.src=photo.src;img.alt='';btn.append(img);
        btn.onclick=()=>{index=i;render(true)};
        return btn;
      }));
      shutter.disabled=photos.length>=limit;
      if(p){
        picture.src=save.href=p.src;
        picture.alt=p.place+' '+p.time;
        save.download='闵行·'+p.place+'-'+p.time.replace(':','')+'-'+(photos.length-index)+'.jpg';
        $('albumPlace').textContent=p.place;
        $('albumTime').textContent=p.time+'　'+(p.rain?'雨':'晴');
        pin.textContent=index===album.hung?'撤下照片':'上墙展出';
        discard.textContent='删除';
      }
      message();
      if(focus)film.children[index]?.focus({preventScroll:true});
    }
    async function open(){
      if(!available())return;
      release();
      const a=album;
      await a.ready;
      if(a!==album)return;
      index=a.hung<0?0:a.hung;
      show();
    }
    function show(){
      render();
      if(!dialog.open)dialog.showModal();
      (item()?pin:shutter).focus({preventScroll:true});
    }
    function take(){
      if(!available()||loading||requested)return;
      if(dialog.open)dialog.close();
      release();
      requested=true;
    }
    // A bounded, aspect-preserving copy isolates this frame from the next.
    // Encode asynchronously so a high-DPI phone need not block the next draw.
    async function capture(){
      requested=false;
      if(!available())return;
      const a=album;
      if(a.photos.length>=limit){
        show();$('albumState').textContent='相册已满，未拍照。删除一张后可以继续拍照。';return;
      }
      loading=true;
      try{
        const photo=document.createElement('canvas');
        const scale=Math.min(1,1600/Math.max(canvas.width,canvas.height));
        photo.width=Math.max(1,Math.round(canvas.width*scale));
        photo.height=Math.max(1,Math.round(canvas.height*scale));
        photo.getContext('2d',{alpha:false}).drawImage(canvas,0,0,photo.width,photo.height);
        const s=state.interiors.scene;
        const place=s?.seated?.place||(s?.seated?.court?'东中院 · 中庭':s?.inside?s.site.title+' · '+(['','一','二','三','四','五'][s.site.level(s.viewer.z)]||s.site.level(s.viewer.z))+'楼':nearest());
        const p={place,time:state.time,rain:state.rain};
        const blob=await new Promise(resolve=>photo.toBlob(resolve,'image/jpeg',.9));
        p.src=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);reader.onerror=reject;
          reader.readAsDataURL(blob);
        });
        await a.ready;
        if(a!==album)return;
        if(a.photos.length>=limit){show();return}
        a.photos.unshift(p);if(a.hung>=0)a.hung++;
        persist();
        if(!document.querySelector('dialog[open]')&&available()){
          index=0;show();
        }
      }catch{
        state.interiors.notify('无法保存当前画面，请重试');
      }finally{loading=false}
    }
    pin.onclick=()=>{
      if(!item())return;
      album.hung=index===album.hung?-1:index;
      if(album.hung>=0)decode(album,item());
      persist();refresh();render();
    };
    discard.onclick=()=>{
      if(!item())return;
      if(!confirm){
        confirm=true;discard.textContent='确认删除';message();return;
      }
      album.photos.splice(index,1);
      if(index===album.hung)album.hung=-1;
      else if(index<album.hung)album.hung--;
      index=Math.max(0,Math.min(index,album.photos.length-1));
      persist();refresh();render();
      (item()?pin:shutter).focus({preventScroll:true});
    };
    dialog.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','KeyK'].includes(e.code))return;
      e.preventDefault();
      if(e.code==='KeyK'){if(!e.repeat&&!shutter.disabled)take();return}
      if(!item())return;
      index=(index+album.photos.length+(e.code==='ArrowLeft'?-1:1))%album.photos.length;
      render(true);
    };
    dialog.onclose=()=>{
      if(dialog.open)return;
      confirm=false;film.replaceChildren();picture.removeAttribute('src');save.removeAttribute('href');
    };
    for(const b of document.querySelectorAll('[data-album]'))b.onclick=()=>{
      if(!available()){state.interiors.notify('请先退出联机房间再打开相册');return}
      b.closest('dialog').close();open();
    };
    shutter.onclick=take;
    return {selectMode,open,available,featured,take,capture,get requested(){return requested}};
  };
})();
