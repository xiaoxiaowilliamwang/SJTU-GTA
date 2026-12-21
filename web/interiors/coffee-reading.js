// The café lends its own copies until the player leaves the shop. A book
// actually checked out at the library keeps its separate, saved bookmark.
'use strict';
(() => {
  const api=window.SJTUInteriors,{PI}=Math,H=PI/2;
  const titles=['lake','nightframe','brickwork'];
  function cover(m,id){
    const color=WorldConfig.library[id].color;
    m.box('paper:'+color,0,.015,0,.228,.045,.322);
    m.box('paper:efe1be',.006,.015,.006,.221,.036,.31);
    m.sign(id,0,-.009,0,.228,.322);
    m.contact(0,.014,.001,.312,.081,.56);
  }
  api.coffeeReading=(s,z,b)=>{
    const {manager,coffee}=s,catalog=WorldConfig.library;
    const shelf=coffee.books={poses:{},actions:{}};
    const ticket=shelf.ticket=()=>{
      const loan=(manager.progress||manager).library;
      return shelf.local||(loan?.borrowed?loan:null);
    };
    const reader=api.campusReader(s,z,ticket,true);
    shelf.close=reader.close;
    shelf.read={
      label(){
        const copy=ticket();
        if(!copy)return '';
        if(reader.pose[5])return '翻页 · '+(copy.page+1)+'/3';
        return (copy.borrowed?'续读':'翻开')+'《'+catalog[copy.id].title+'》';
      },
      run(){
        const t=ticket(),seat=s.seated;
        if(!t||!seat||seat.extra!==shelf.read||s.book.turning)return;
        const before=t.page;
        reader.show(seat);
        if(t.borrowed&&t.page!==before)manager.state.world?.save();
      }
    };
    const place=(id)=>{
      shelf.local=id?{id,page:0}:null;
      for(const name of titles)shelf.poses[name][5]=name!==id;
    };
    s.atlas.add('cafeShelf',391,183,(c,w,h)=>{
      const {text,background}=api.art;
      background(c,w,h,'1a4541');
      text(c,'课 间 书 架',w/2,49,42,'f7ca66',780,'center');
      text(c,'取一册到桌边读',w/2,107,29,'f4efdb',650,'center');
      text(c,'离店自动归架',w/2,153,24,'c6dec9',550,'center');
    });
    const high=b+1.025;
    s.part(z,m=>{
      m.box('oak:674128',0,.021,0,.642,.033,.316);
      m.sign('cafeShelf',0,0,.014,.604,.289);
    },[[-10.862,7.794,high,H]],18);
    for(const [i,id] of titles.entries()){
      api.bookArt.cover(s,id);
      const book=catalog[id],x=-10.868,y=5.262+i*.844;
      const pose=shelf.poses[id]=[x,y,high,H,1,true];
      s.part(z,m=>cover(m,id),[pose],17).moving=true;
      shelf.actions[id]=s.action({
        x,y,z:high+.153,r:1.96,facing:.49,focus:[x,y],hands:true,
        label:()=>(pose[5]?(shelf.local?'换读':'取阅'):'放回')+'《'+book.title+'》',
        extra:{label:'看简介',run(){manager.notify('《'+book.title+'》'+book.description,'coffeeRead')}},
        run(){
          const take=pose[5];
          place(take?id:null);
          const text=take?'已取《'+book.title+'》 · 坐下阅读，离店自动归架':
            ticket()?'已放回 · 可以续读主馆借来的书':'已放回课间书架';
          manager.notify(text,'coffeeRead');manager.audio?.page?.();
        }
      });
    }
    s.update(()=>{if(!s.inside&&shelf.local)place(null)});
  };
})();
