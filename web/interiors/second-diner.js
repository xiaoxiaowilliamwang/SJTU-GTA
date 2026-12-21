// The cook keeps two rows of bowls. The student takes from the back
// row so a player can finish selecting and pay at the same time.
'use strict';
(() => {
  const api=window.SJTUInteriors,P=api.people;
  const {PI,abs,hypot}=Math;
  api.buffetDiner=(s,n,first)=>{
    const {f,pick,returns}=s.second;
    const allowed=(x,y)=>y>4.788&&y<16.664&&abs(x)<14.61&&s.ground(x,y,f)?.z===f;
    api.marketRoute(s,f,null,allowed);
    const line=11.328;
    const places=[first,...s.seats.filter(a=>['D04','D05','D06'].includes(a.id))];
    s.second.buffetGuest=n;
    const until=(seconds,fn)=>P.wait(n,seconds,fn);
    const walk=(points,fn)=>P.route(n,points,fn);
    function seat(){
      const free=places.find(t=>!t.owner&&(abs(s.viewer.z-f)>1||hypot(t.x-s.viewer.x,line-s.viewer.y)>.73));
      if(!free){until(1.67,seat);return}
      n.finding=free;
      walk([[free.x,line]],()=>{
        n.finding=null;
        if(hypot(n.x-free.x,n.y-line)>.321||!P.sit(s,n,free,31.76))until(.741,seat);
      });
    }
    function pay(){
      n.yaw=-PI/2;n.paying=true;
      until(1.363,()=>{
        n.paying=false;n.paidCount++;
        walk([[-10.36,15.424],[-9.495,8.268],[-8.468,6.356],[7.779,6.356],[7.777,line]],seat);
      });
    }
    function choose(i){
      const rack=pick.actions[i];
      walk([[-11.908,rack.y+.363]],()=>{
        n.yaw=-PI/2;
        until(1.123,()=>{
          const refill=pick.refills[i];
          refill.at=s.time+9.72;refill.bowl[5]=false;
          n.bowls++;
          if(i===1)choose(2);
          else walk([[-11.898,15.436]],pay);
        });
      });
    }
    function collect(){
      n.yaw=-PI/2;n.meal=true;n.bowls=0;
      until(1.41,()=>choose(1));
    }
    function deposit(){
      const rack=returns[1];
      if(rack.belt.stack[5]){until(.335,deposit);return}
      n.yaw=0;n.meal=false;n.finished=false;n.trips++;
      rack.offer(true);
      until(1.343,()=>walk([[-1.78,5.173],[-8.315,5.256],[-10.614,7.967],[-11.886,9.453]],collect));
    }
    n.leave=()=>{
      if(![0,.622,-.622].some(dx=>P.rise(s,n,n.x+dx,line)))return;
      n.finished=true;
      walk([[7.779,line],[7.792,5.136],[1.392,5.136],[.254,6.089]],deposit);
    };
    // Leave enough time to see the customer picking out the second bowl
    // on the first visit. Once activated the circuit runs at normal time.
    Object.assign(n,{x:-11.908,y:11.48,z:f,yaw:-PI/2,bowls:1,trips:0,paidCount:0,meal:true});
    pick.refills[1].bowl[5]=false;
    let started=false;
    s.update((dt,p)=>{
      if(!started){
        if(!s.inside||abs(p.z-f)>.568)return;
        started=true;pick.refills[1].at=s.time+8.41;
        until(3.838,()=>choose(2));
      }
      for(const item of pick.refills){
        if(item.at&&item.at<s.time){item.at=0;item.bowl[5]=true}
      }
    });
  };
})();
