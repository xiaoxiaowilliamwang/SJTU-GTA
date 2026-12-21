'use strict';
(() => {
  const api=window.SJTUInteriors;
  function backpack(m){
    const blue='fabric:324960',ink='fabric:233344';
    m.slab(ink,0,0,0,.296,.368,.097,.072);
    m.slab(blue,0,0,.039,.284,.351,.353,.072,0,.049,5);
    m.slab(ink,-.019,0,.36,.195,.301,.051,.024);
    m.slab('fabric:425e76',.121,0,.065,.13,.301,.211,.051);
    m.box('leather:cc8e52',.19,0,.178,.008,.092,.048);
    m.box('metal:dbbb7b',.192,.068,.238,.009,.029,.026);
    for(const k of [-1,1]){
      m.rod(ink,[-.11,k*.104,.041],[-.198,k*.104,.203],.018);
      m.rod(ink,[-.198,k*.104,.203],[-.093,k*.104,.367],.018);
      m.post(ink,-.045,k*.053,.391,.011,.072);
    }
    m.rod(ink,[-.045,.058,.461],[-.045,-.058,.461],.012);
  }
  api.seatEvent=function(s,seat,neighbor,key){
    const {world}=s.manager.state;
    const holder=api.people.person(s,{variant:2,color:'#bc704d'});
    api.people.sit(s,holder,neighbor,Infinity);
    const collected=world.progress.data.seats?.includes(key);
    // In the current three layouts the owner is seated immediately to
    // the right. Work in chair coordinates (+X right, +Y forward).
    const c=Math.cos(neighbor.yaw),u=Math.sin(neighbor.yaw);
    const gap=Math.hypot(seat.x-neighbor.x,seat.y-neighbor.y);
    const initial=[-gap+.065,.047,.469];
    const [dx,dy,z]=neighbor.desk;
    const final=[-.337,(dx-neighbor.x)*u+(dy-neighbor.y)*c,z-neighbor.z+.001];
    const place=([x,y,h])=>[neighbor.x+c*x+u*y,neighbor.y-u*x+c*y,neighbor.z+h];
    const bag=[...place(collected?final:initial),Math.PI/2-neighbor.yaw,1,true];
    const shade=bag.slice();
    const zone=seat.zone??s.rooms.room;
    s.part(zone,backpack,[bag],28).moving=true;
    s.part(zone,m=>m.contact(0,0,0,.518,.525,.67),[shade],12);
    if(collected)return;
    s.occupy(seat,'bag');
    seat.action.hands=true;
    let t=-1;
    const smooth=(a,b)=>{
      const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
      return f*f*(3-2*f);
    };
    seat.request={label:'请同学收走书包 · '+seat.id+' 座',run(){
      if(seat.owner!=='bag'||t>=0)return;
      if(s.handoff||world.progress.data.seats?.includes(key))return;
      seat.request=null;s.handoff=seat;t=0;
      api.people.reply(s,holder,'“不好意思，我放回自己桌上。”',undefined,true);
    }};
    s.update(dt=>{
      if(t<0)return;
      const previous=t;
      t=Math.min(1,t+dt/1.19);
      if(previous<.22&&t>=.22)s.manager.audio?.bag?.(false);
      if(previous<.80&&t>=.80){
        s.manager.audio?.bag?.(true);
        // Settle the seat, lobby count, quest and save together on contact.
        s.occupy(seat,null);
        if(world.progress.clearSeat(key))world.save();
      }
      const weight=smooth(0,.22)-smooth(.80,1);
      // Lift clear of the tabletop before carrying forward. Remove the
      // contact decal in mid-air, then put it on the new support plane.
      const x=initial[0]+(final[0]-initial[0])*smooth(.282,.765);
      const y=initial[1]+(final[1]-initial[1])*smooth(.422,.785);
      const h=initial[2]+(final[2]-initial[2]+.084)*smooth(.22,.504)-.084*smooth(.641,.8);
      [bag[0],bag[1],bag[2]]=place([x,y,h]);
      shade[5]=t<.229||t>.789;
      if(t>.789)[shade[0],shade[1],shade[2]]=place(final);
      holder.avatar.retrieve={target:[x+.021,y-.076,h+.475],weight};
      if(t===1){
        holder.avatar.retrieve=null;seat.action.hands=false;
        s.handoff=null;t=-1;
      }
    });
  };
})();
