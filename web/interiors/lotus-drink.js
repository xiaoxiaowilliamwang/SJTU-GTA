// The heading on the counter, foam in the cup and served item use the
// same recipe. The surface of the drink stays horizontal while the wrist tips.
'use strict';
(() => {
  const api=window.SJTUInteriors,{cos,sin,PI}=Math;
  const {background,text}=api.art;
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const pose=()=>[0,0,0,0,1,false];
  function surface(c,w,h,iced){
    background(c,w,h,iced?'ac713c':'a46539');
    c.save();c.translate(w*.5,h*.5);
    c.lineCap='round';c.lineJoin='round';
    for(let j=0;j<15;j++){
      const t=.55*j;
      c.strokeStyle='rgba(255,202,140,.28)';c.lineWidth=3+j*.2;
      c.beginPath();c.arc(0,0,73+j*3.5,t,t+.62);c.stroke();
    }
    if(iced){
      for(const [x,y,a] of [[-33,-52,.4],[29,-21,1.27],[48,43,.27],[-31,54,-.53],[-59,-1,.12]]){
        c.save();c.translate(x,y);c.rotate(a);
        c.fillStyle='rgba(219,209,183,.68)';c.strokeStyle='rgba(87,58,32,.64)';c.lineWidth=2;
        c.beginPath();c.roundRect(-28,-23,52,49,7);c.fill();c.stroke();
        c.beginPath();c.moveTo(-23,18);c.lineTo(-23,-16);c.lineTo(13,-16);
        c.lineWidth=4;c.strokeStyle='#fbf2d8';c.stroke();c.restore();
      }
    }else{
      c.fillStyle='#fff3db';
      for(let i=0;i<5;i++){
        const r=69-10*i;
        c.beginPath();c.moveTo(0,51-i*21);
        c.bezierCurveTo(-r*1.56,-21*i,-r*.8,-36-i*16,0,23-i*21);
        c.bezierCurveTo(r*.8,-36-i*16,r*1.56,-21*i,0,51-i*21);c.fill();
      }
      c.strokeStyle='#fff3db';c.lineWidth=6;c.beginPath();c.moveTo(0,63);c.lineTo(0,-57);c.stroke();
    }
    c.restore();
  }
  function artwork(a){
    a.add('cupPrint',192,192,(c,w,h)=>{
      background(c,w,h,'174666');c.strokeStyle='#f2eecc';
      for(let j=0;j<3;j++){
        c.lineWidth=6;c.beginPath();c.moveTo(28,42+j*19);c.lineTo(74,28+j*19);
        c.lineTo(131,47+j*19);c.lineTo(173,29+j*19);c.stroke();
      }
      text(c,'捭阖塘',96,134,42,'fffaec',700,'center');
    });
    for(const id of ['cocoHot','cocoIce'])a.add(id+'Top',224,224,(c,w,h)=>surface(c,w,h,id==='cocoIce'));
  }
  api.lotusDrink=(s,z,q)=>{
    const {manager}=s,{world}=manager.state;
    const rig=api.cupRig;
    artwork(s.atlas);
    const desk={z:s.lotus.lake,atDesk:true,first:pose(),paperCup:pose()};
    // Keep the cup and hand under the same light as the tabletop.
    const light={...z};
    const arm=rig.armature(s,light,desk),cup=desk.paperCup,steam=pose(),contact=pose(),layers={};
    const part=(build,poses,r=8)=>{
      const p=s.part(light,build,poses,r);
      p.moving=true;return p;
    };
    part(rig.cup,[q.cup],12);
    part(rig.vapor,[steam,q.steam],11);
    part(rig.contact,[contact,q.shade]);
    for(const id of q.list){
      const t=pose(),p=pose();
      t.tilt=cup.tilt;
      p.tilt=new Float32Array([1,0,1,0]);p[4]=q.cup[4];
      layers[id]=t;q.levels[id]=p;
      part(m=>rig.waterline(m,id+'Top'),[p,t]).tiltable=true;
    }
    function hide(){
      steam[5]=contact[5]=cup[5]=false;
      cup.tilt.set([1,0,1,0]);
      for(const layer of Object.values(layers))layer[5]=false;
      arm.hide();
    }
    function available(){
      if(!world)return q.sample;
      const {bag}=world.progress.data;
      return bag[q.last]?q.last:q.list.find(id=>bag[id]);
    }
    function sip(){
      const id=available();
      if(!id||!s.seated||q.sipping||!manager.state.hp)return;
      if(world){
        const n=world.progress.data.bag[id];
        world.consume(id);
        if((world.progress.data.bag[id]||0)!==n-1)return;
      }else q.sample=null;
      q.sipping={start:s.time,id};
      s.seated.extra=null;
      if(!manager.reducedMotion)manager.orient(s.site.yaw(s.seated.yaw),-.447);
      manager.audio?.drink?.();
      if(!world)manager.notify('湖畔小憩 · '+WorldConfig.items[id].name);
      world?.save();
    }
    const drink={label:()=>available()?'喝'+WorldConfig.items[available()].name:'',run:sip};
    const extra=seat=>q.sipping?null:available()?drink:
      seat.photo&&!s.ease&&manager.state.album?.available()?seat.photo:null;
    for(const seat of [...s.seats,...s.lotus.deck]){
      seat.sit=()=>{
        Object.assign(light,seat.court?s.exterior:z);
        desk.z=seat.z;seat.extra=extra(seat);
        document.body.classList.add('cafeSeat');
        const id=available();
        if(id)manager.notify(WorldConfig.items[id].name+'已放在桌上');
        else if(seat.window)manager.notify('捭阖塘 · 九曲桥');
      };
      seat.stand=()=>{
        document.body.classList.remove('cafeSeat');
        Object.assign(light,z);
        seat.extra=null;q.sipping=null;hide();
      };
    }
    s.working=()=>!!s.cupInHand||!!s.seated;
    s.update((dt,p)=>{
      const seat=s.seated;
      if(!seat)return;
      const t=q.sipping?s.time-q.sipping.start:0;
      if(q.sipping&&t>=1.72){q.sipping=null;hide();return}
      const id=q.sipping?.id||available();
      seat.extra=extra(seat);
      if(!id){hide();return}
      const [x,y,b]=seat.desk;
      const lift=manager.reducedMotion?0:smooth(t/.588)*(1-smooth((t-1.185)/.522));
      const tilt=smooth((t-.57)/.509)*(1-smooth((t-1.105)/.34))*1.332*lift;
      const u=sin(p.yaw),v=cos(p.yaw),reach=.066+.0733*sin(tilt)+.0353*cos(tilt);
      const side=.025+.144*sin(PI*lift),height=p.z+s.eyeOffset+1.546-.0733*cos(tilt)+.0353*sin(tilt);
      cup[0]=x+(p.x+u*reach+v*side-x)*lift;
      cup[1]=y+(p.y+v*reach-u*side-y)*lift;
      cup[2]=b+(height-b)*lift+.086*sin(PI*lift);
      cup[3]=PI/2-p.yaw;cup[5]=true;
      if(lift>0)arm.hand(p,cup[3],tilt);
      else {arm.hide();cup.tilt.set([1,0,1,0])}
      for(const a of Object.values(layers))a[5]=false;
      const cap=layers[id];cap.lift=.064;
      for(let i=0;i<4;i++)cap[i]=cup[i];
      cap[5]=t<1.053;
      steam[0]=cup[0];steam[1]=cup[1];steam[2]=cup[2]+.072;steam[4]=.64;
      steam[5]=id==='cocoHot'&&t<.487;
      contact[0]=x;contact[1]=y;contact[2]=b+.001;contact[5]=lift<.032;
    });
    q.table={desk,available,steam,contact,layers,sip};
  };
})();
