// Markers on the classroom glass writing surfaces. Each board is a
// texture in the building atlas. The lectern and throw use the same UVs.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const H=Math.PI*.5,glass='aacdbf';
  class BoardInk {
    constructor(lines=[]){
      this.cfg=window.WorldConfig.whiteboard;
      this.lines=lines;
      this.past=[];
      this.future=[];
      this.updateCount();
    }
    updateCount(full=true){
      this.count=this.lines.reduce((sum,p)=>sum+p.length-1,0);
      this.full=this.count>=this.cfg.points||this.lines.length>=this.cfg.strokes;
      if(full){this.dirty=true;this.patch=null}
    }
    // The fitted curve only changes back to its previous midpoint. Include
    // both ends and the control point, plus the footprint of a round nib.
    mark(p){
      if(this.dirty&&!this.patch)return;
      const {width:w,height:h}=this.cfg,k=this.padding;
      const x=p%w,y=Math.floor(p/w);
      const a=this.patch??=[w,h,0,0];
      a[0]=Math.max(-2,Math.min(a[0],x-k));
      a[1]=Math.max(-2,Math.min(a[1],y-k));
      a[2]=Math.min(w+2,Math.max(a[2],x+k+1));
      a[3]=Math.min(h+2,Math.max(a[3],y+k+1));
      this.dirty=true;
    }
    adopt(lines,full=true){
      this.past.push(this.lines);
      if(this.past.length>64)this.past.shift();
      this.future.length=0;
      this.lines=lines;
      this.updateCount(full);
    }
    change(cmd){
      this.end();
      if(cmd==='clear'&&this.lines.length)this.adopt([]);
      else if(cmd==='undo'&&this.past.length){
        this.future.push(this.lines);this.lines=this.past.pop();
      }else if(cmd==='redo'&&this.future.length){
        this.past.push(this.lines);this.lines=this.future.pop();
      }
      this.updateCount();
    }
    begin(tool,point,straight=false){
      if(this.full)return false;
      this.path=[tool,point];
      this.straight=straight;
      const {colors,widths,eraser}=this.cfg;
      const diameter=tool===colors.length*widths.length?eraser:widths[tool%widths.length];
      this.padding=Math.ceil(diameter/2)+3;
      this.adopt([...this.lines,this.path],false);
      this.mark(point);
      return true;
    }
    move(p){
      const line=this.path;
      if(!line||p===line.at(-1))return;
      this.mark(p);this.mark(line.at(-1));
      if(line.length>=3)this.mark(line.at(-2));
      if(this.straight&&line.length===3)line[2]=p;
      else if(this.count<this.cfg.points){
        line.push(p);
        if(++this.count===this.cfg.points)this.full=true;
      }
    }
    end(){
      if(!this.path)return;
      // Canvas can change antialiasing on prior strokes when it batches
      // the next path. Stream small patches while dragging, then upload
      // just this board once on release to match a reload pixel for pixel.
      this.dirty=true;this.patch=null;this.path=null;
    }
    paint(ctx,w,h){
      const {widths,colors,eraser}=this.cfg;
      ctx.fillStyle='#'+glass;
      ctx.fillRect(-2,-2,w+4,h+4);
      ctx.lineCap='round';ctx.lineJoin='round';
      for(const line of this.lines){
        const i=line[0],color=colors[Math.floor(i/widths.length)];
        const pen=color?widths[i%widths.length]:eraser;
        ctx.lineWidth=pen;ctx.strokeStyle='#'+(color||glass);
        let x=line[1]%w+.5,y=Math.floor(line[1]/w)+.5;
        ctx.beginPath();ctx.moveTo(x,y);
        // Smooth a quick finger stroke while retaining its endpoints. A
        // tap and a stationary stylus still leave a round mark on the glass.
        for(let j=2;j<line.length;j++){
          const u=line[j]%w+.5,v=Math.floor(line[j]/w)+.5;
          if(j>2){
            const a=x-(line[j-2]%w+.5),b=y-(Math.floor(line[j-2]/w)+.5);
            // Keep corners in a diagram. Smooth small tremors in handwriting.
            const c=u-x,d=v-y;
            if(a*a+b*b>90&&c*c+d*d>90&&a*c+b*d<.72*Math.hypot(a,b)*Math.hypot(c,d))
              ctx.lineTo(x,y);
            else ctx.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5);
          }
          x=u;y=v;
        }
        ctx.lineTo(x+.001,y);ctx.stroke();
      }
      this.dirty=false;this.patch=null;
    }
  }
  api.BoardInk=BoardInk;
  function tools(m,x,Y,z,wing=false){
    const {colors}=window.WorldConfig.whiteboard;
    // Ink caps match the player's pens. A foam pad sits in the tray.
    for(const [i,color] of colors.entries()){
      const u=x+.028+i*.027,v=Y-.917+.018*i,h=z-.012;
      m.rod('e9e7de',[u,v,h],[u,v+.132,h],.0118,9);
      m.rod(color,[u,v-.007,h],[u,v+.036,h],.0131,10);
      m.rod(color,[u,v+.119,h],[u,v+.136,h],.0122,9);
      m.box(color,u,v+.018,h+.012,.012,.067,.004);
    }
    m.slab('rubber:263633',x+.053,Y-.626,z-.022,.095,.181,.032,.012,.032);
    m.slab('1b5654',x+.053,Y-.626,z+.01,.092,.178,.026,.013,.032);
    m.slab('6d9692',x+.053,Y-.626,z+.036,.078,.142,.007,.011,.032);
    if(wing)return; // Auxiliary screens sit over the outer glass panels.
    for(const [k,u] of [[0,2.371],[2,2.448],[1,-2.361]]){
      const h=z+1.522-.116*k;
      m.rod('metal:777a74',[x-.005,Y+u,h],[x+.014,Y+u,h],.021,14);
      m.rod(colors[k],[x+.009,Y+u,h],[x+.022,Y+u,h],.027,14);
      m.rod(colors[k],[x+.021,Y+u,h],[x+.026,Y+u,h],.023,14);
    }
  }
  // A hooded work light leaves the last row and the projection in shade.
  // Aim at the glass while the room lights are off to wake the sensor.
  function fixture(s,r,board){
    const {x,y,z,h}=board;
    const pin=r.boardLight=[x+.39,y,z+h+.011,0];
    const face=[...pin];face.length=3;
    s.part(r,m=>{
      // The clock is read through the gap from a seated height.
      for(const k of [-1,1]){
        for(const u of [.506,1.543]){
          m.box('metal:868c88',x+.128,y+k*u,z+h+.07,.47,.046,.041);
          m.box('metal:666f69',x+.365,y+k*u,z+h+.028,.051,.046,.06);
        }
        const v=y+1.081*k;
        m.slab('metal:c3c5be',pin[0],v,pin[2]+.007,.138,1.391,.051,.018);
        m.box('metal:747a75',pin[0]+.066,v,pin[2]-.014,.019,1.391,.038);
        m.box('dfdfd9',pin[0]-.01,v,pin[2]+.002,.091,1.353,.011);
      }
      m.oval('rubber:3a3e3d',pin[0]+.043,y+1.685,pin[2],.026,.027,.027,0,9,4);
    });
    s.part(r,m=>{
      for(const k of [-1,1])m.box('lit:fff8e9',-.01,1.081*k,0,.088,1.346,.008);
    },[face],19,()=>pin[3]>.05);
    let hold=0;
    s.update((dt,p)=>{
      const front=Math.abs(p.z-r.floor)<.42&&p.x>x&&p.x<x+1.172&&Math.abs(p.y-y)<1.8;
      if(front&&Math.sin(p.yaw)<-.43)hold=2.1;
      else hold=Math.max(0,hold-dt);
      const target=+(!r.light&&hold>0);
      const speed=s.manager.reducedMotion?1:dt*(target?5.28:2.55);
      pin[3]+=Math.min(speed,Math.max(-speed,target-pin[3]));
    });
    return ()=>{hold=2.1;pin[3]=+!r.light};
  }
  api.whiteboard=(s,r,board,save)=>{
    const {manager,teachingAtlas:atlas}=s;
    const wake=fixture(s,r,board);
    const {x,y,z,w,h,key='inkGlass'}=board;
    if(!board.room)api.glassBoard(s,r,x,y,z,5.861,h);
    const lines=save?.ink??(manager.progress?null:manager.glass?.[key]);
    const ink=new BoardInk(lines??[]);
    atlas.add(key,ink.cfg.width,ink.cfg.height,ink.paint.bind(ink));
    s.part(r,m=>{
      m.face('sketch:ffffff',x,y,z,w,h,H,atlas.uv(key));
      for(const side of [-1,1]){
        for(const top of [0,1]){
          const a=y+side*w*.5,b=z+top*h;
          m.box('658e7d',x+.001,a-side*.041,b-.002,.002,.084,.004);
          m.box('658e7d',x+.001,a,b-top*.082,.002,.004,.082);
        }
      }
    }).atlas=atlas;
    s.part(r,m=>tools(m,x,y,z+(board.room ? .034 : 0),!!board.room),null,11);
    function refresh(){
      if(ink.dirty)atlas.repaint(key,ink.patch);
    }
    const adjust=s.adjustView;
    let active=null;
    s.adjustView=camera=>{
      adjust?.(camera);
      if(!active)return;
      refresh();
      active.view(camera);
    };
    function finish(silent=false){
      if(!active)return;
      const was=active;
      active=null;s.writing=false;
      was.close();
      ink.end();refresh();
      if(!manager.progress)(manager.glass??={})[key]=ink.lines;
      if(!silent){
        manager.state.world?.save();
        s.transition(.219);
        if(ink.lines.length)manager.notify(board.hint||'板书留在后墙了　到讲台按 C 可放映');
      }
    }
    const dispose=s.dispose;
    s.dispose=()=>{finish(true);dispose?.()};
    // A shifted rear desk can block the centre of the glass. Hit the
    // part of the panel in front of the player from either side aisle.
    const hit=board.room?p=>{
      const forward=-Math.sin(p.yaw);
      if(forward<=.18||p.x<=x)return;
      const v=p.y+(p.x-x)*Math.cos(p.yaw)/forward;
      if(Math.abs(v-y)>w*.5+.13)return;
      return {x:x+.071,y:Math.max(y-w*.5,Math.min(v,y+w*.5))};
    }:null;
    s.action({x:x+.071,y,z:z+h*.424,hit,hands:true,aimed:true,facing:.42,r:1.673,priority:.21,
      label:'在玻璃板上写画',run(){
        if(active||!manager.tools)return;
        manager.stop();s.ease=null;wake();
        active=manager.tools.open(s,board,ink,finish);s.writing=true;
      }});
    return ink;
  };

  // Keep the glass full width. The central rectangle is shared with the
  // lectern. The lower 1-201 camera needs extra clearance for its housing.
  api.rearBoard=function(s,r,dx,number,save,deck){
    const key='ink'+number,y=-42.48,x=dx-3.735,h=number===201?1.545:1.716;
    const w=h*16/9,z=r.floor+.95;
    const board={x,y,z,w,h,key,room:'1-'+number,distance:number===201 ? .549 : .947};
    if(number===202)board.hint='板书留在后墙了　投影关闭时到讲台按 C 放映';
    api.glassBoard(s,r,x,y,z,7.395,1.821);
    s.part(r,m=>{
      const metal='metal:97aba6',paint='whiteboard:a6c9be',wing=(7.395-w)/2;
      for(const d of [-1,1]){
        m.face(paint,x,y+d*(w+wing)*.5,z,wing,1.821,H);
        m.box(metal,x+.002,y+d*(w*.5+.004),z,.005,.006,1.821);
        for(const height of [.073,1.752])
          m.rod('metal:c4cdc9',[x-.002,y+3.619*d,z+height],[x+.013,y+3.619*d,z+height],.016);
      }
      m.face(paint,x,y,z+h,w,1.821-h,H);
    });
    const ink=api.whiteboard(s,r,board,save);
    const panel={ink,source:save?.source||0};
    for(const [i,name]of [deck.name,key].entries()){
      const part=s.part(r,m=>deck.paint(m,name),null,56,()=>panel.source===i);
      if(i)part.atlas=s.teachingAtlas;
    }
    return panel;
  };
})();
