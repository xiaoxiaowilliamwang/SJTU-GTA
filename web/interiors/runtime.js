'use strict';
(() => {
  const api=window.SJTUInteriors;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const {hypot,sin,cos}=Math;
  // The same distance test handles collision queries and player slides.
  // Only a blocked step needs the shortest vector out of the obstacle.
  function distance(dx,dy,r,push){
    const d=hypot(dx,dy);
    // Adjacent faces often overlap at the end of a rail. Resolve the
    // deepest penetration, independent of which box was registered first.
    if(push&&r-d>push.depth){
      push.depth=r-d;
      const k=d>0?(r+.000001)/d-1:0;
      push.x=dx*k;push.y=dy*k;
    }
    return d;
  }
  function segmentDistance(x,y,hx,hy,length,angle,rad,push){
    const u=x-hx,v=y-hy,c=cos(angle),s=sin(angle),t=clamp(c*u+s*v,0,length);
    return distance(u-c*t,v-s*t,rad,push);
  }
  class Scene {
    constructor(site,manager,stream=false){
      this.jobs=[];
      this.builders=new Map();
      this.site=site;this.manager=manager;
      this.atlases=[];
      this.atlas=this.addAtlas(site.atlasSize);
      this.spots=[];
      this.parts=[];this.floors=[];this.walls=[];this.doors=[];this.hinges=[];this.actions=[];
      this.seats=[];this.people=[];this.plants=new Map();this.updates=[];this.viewer={};this.time=0;this.revision=0;this.inside=false;
      this.exterior=this.zone([-99,-99,99,99],0,{indoor:0,light:0});
      // The initial seat assignment and display configuration can invalidate
      // a panel several times. Paint only its settled state before upload.
      site.build(this);
      api.umbrellaRack(this);
      this.builders=null;
      for(const atlas of this.atlases){
        const paints=atlas.pending;
        atlas.pack();
        atlas.pending=null;
        for(const name of paints)this.jobs.push(()=>atlas.repaint(name));
      }
      if(!stream){
        const jobs=this.jobs;this.jobs=null;
        for(const run of jobs)run();
      }
    }
    // Build geometry in small batches as the player approaches. Keep the
    // original exterior and its collision until every mesh is available.
    assemble(budget=3.25){
      if(!this.jobs)return true;
      const until=performance.now()+budget;
      while(this.jobs.length){
        this.jobs.shift()();
        if(performance.now()>=until)return false;
      }
      if(this.manager.stage&&!this.manager.stage(this,until))return false;
      this.jobs=null;
      return true;
    }
    addAtlas(size){
      const atlas=new api.Atlas(size);
      atlas.pending=new Set();
      this.atlases.push(atlas);
      return atlas;
    }
    zone(bounds,floor=0,opts={}){
      return {bounds,floor,light:1,indoor:1,media:1,height:3.5,curtain:0,
        opening:[0,0,0,0],span:[0,1,0,1],...opts};
    }
    part(zone,build,poses=null,range=120,test=null){
      const part={zone,poses,range,test,atlas:zone.atlas||this.atlas};
      this.parts.push(part);
      // Builders only receive the local mesh. The same furniture builder
      // may be used in several rooms with different lights and poses.
      // A second instance can share the rest mesh, but still needs its
      // own end pose (e.g. independent parasols over adjacent tables).
      const endPose=source=>{
        if(!part.shape)return;
        if(source?.shape?.build===part.shape.build&&source.shape.frames){
          part.shape.frames=source.shape.frames;return;
        }
        const other=new api.Mesh(part.atlas);
        part.shape.build(other);
        part.shape.frames=other.faces.map((v,i)=>{
          if(v.length!==part.faces[i].length)throw Error('Incompatible vertex counts');
          return new Float32Array(v);
        });
      };
      const source=this.builders?.get(build);
      if(source&&source.atlas===part.atlas){
        this.jobs.push(()=>{
          part.faces=source.faces;part.occluders=source.occluders;
          endPose(source);
        });
        return part;
      }
      this.builders?.set(build,part);
      const create=()=>{
        const mesh=new api.Mesh(part.atlas);
        build(mesh);
        part.faces=mesh.faces.map(v=>new Float32Array(v));
        endPose();
        part.occluders=mesh.occluders;
      };
      if(this.jobs)this.jobs.push(create);else create();
      return part;
    }
    illuminate(x,y,z,radius){
      this.spots.push(x,y,z,radius);
    }
    // Reuse existing campus assets with exactly the same LOD and shadows.
    plant(id,x,y,z,scale=1,angle=0){
      const p=this.site.world(x,y,z),a=angle+this.site.origin[2];
      const cells=this.plants.get(id)||[];
      let cell=cells.find(t=>Math.abs(t.cx-p.x)<37&&Math.abs(t.cy-p.y)<37);
      if(!cell){cell={cx:p.x,cy:p.y,p:[]};cells.push(cell)}
      cell.p.push(p.x,p.y,z,scale,cos(a),sin(a));
      this.plants.set(id,cells);
      if(id.startsWith('tree_'))this.solid(x,y,.409*scale,.409*scale,z,3.48);
    }
    platform(x,y,X,Y,z,inside=true,passage=false){
      const slab={x,y,X,Y,z,inside,passage};
      if(typeof z==='function'&&inside){
        const a=z(x,y),b=z(X,Y),level=this.site.level;
        slab.stair={axis:Math.abs(z(X,y)-a)>Math.abs(z(x,Y)-a)?'x':'y',
          low:level(Math.min(a,b)),high:level(Math.max(a,b))};
      }
      this.floors.push(slab);
      return slab;
    }
    // A thin, non-axis-aligned wall. Keep the segment and its end caps
    // for sliding, and the same swept radius for pathfinding.
    partition(x,y,X,Y,z,height,r=.045){
      const w=this.block(Math.min(x,X)-r,Math.min(y,Y)-r,Math.max(x,X)+r,Math.max(y,Y)+r,z,height);
      const a=Math.atan2(Y-y,X-x),length=hypot(X-x,Y-y);
      const u=sin(a)*r,v=cos(a)*r;
      w.outline=[[x+u,y-v],[X+u,Y-v],[X-u,Y+v],[x-u,y+v]];
      w.contains=(px,py,pad=0,push=null)=>segmentDistance(px,py,x,y,length,a,r+pad,push)<r+pad;
      return w;
    }
    block(x,y,X,Y,z=0,height=3.55,enabled=null){
      const wall={x,y,X,Y,z,top:z+height,enabled};
      this.walls.push(wall);return wall;
    }
    solid(x,y,w,d,z=0,height=3.55,enabled=null){
      return this.block(x-w/2,y-d/2,x+w/2,y+d/2,z,height,enabled);
    }
    // Keep the part of the step parallel to a surface, even when it is
    // tiny. Work in the rotated floor plan and validate against the full
    // world again (stairs, people, cars) before committing the step.
    walkStep(player,x,y,floor){
      if(floor(x,y)>=0){player.x=x;player.y=y;return}
      const dx=x-player.x,dy=y-player.y;
      const q=this.site.local(x,y,player.z),push={};
      for(let i=0;i<3;i++){
        const h=this.ground(q.x,q.y,q.z)?.z??q.z;
        if(this.walkable(q.x,q.y,h,.25,null,push))break;
        if(!push.x&&!push.y)return;
        q.x+=push.x;q.y+=push.y;
        const w=this.site.world(q.x,q.y),a=w.x-player.x,b=w.y-player.y;
        if(a*dx+b*dy<=0)return;
        const scale=Math.min(1,hypot(dx,dy)/hypot(a,b));
        const tx=player.x+a*scale,ty=player.y+b*scale;
        if(floor(tx,ty)>=0){player.x=tx;player.y=ty;return}
        if(scale<1)Object.assign(q,this.site.local(tx,ty,q.z));
      }
      // Moving people and floor edges have no fixed surface normal.
      for(const a of [.354,-.354,.784,-.784,1.106,-1.106,1.368,-1.368]){
        const ca=cos(a),sa=sin(a);
        const tx=player.x+(dx*ca-dy*sa)*ca,ty=player.y+(dy*ca+dx*sa)*ca;
        if(floor(tx,ty)>=0){player.x=tx;player.y=ty;return}
      }
    }
    walkable(x,y,z,rad=.25,ignoreDoor=null,push=null,height=1.62){
      if(push)push.depth=0;
      for(const w of this.walls){
        if(z>=w.top-.04||z+height<=w.z||x<=w.x-rad||x>=w.X+rad||y<=w.y-rad||y>=w.Y+rad)continue;
        if(w.enabled&&!w.enabled())continue;
        if(w.contains?w.contains(x,y,rad,push):distance(x-clamp(x,w.x,w.X),y-clamp(y,w.y,w.Y),rad,push)<rad){
          if(!push)return false;
        }
      }
      for(const door of this.hinges){
        if(door===ignoreDoor||z<door.z-Math.min(height,1.5)||z>door.z+2.3)continue;
        for(const leaf of door.leaves){
          if(segmentDistance(x,y,leaf.x,leaf.y,leaf.length,leaf.pose[3],rad+.045,push)<rad+.045&&!push)return false;
        }
      }
      return !push?.depth;
    }
    // A short ground-level line for interactions and local combat. Sample
    // more finely than the diameter of the probe so a thin glass panel
    // cannot disappear between steps. The intact outdoor tile may still
    // say "wall" over a doorway which the active scene has opened.
    passage(a,b,collision,radius=.062){
      const dx=b.x-a.x,dy=b.y-a.y,z=a.z??0,dz=(b.z??z)-z;
      const n=Math.ceil(hypot(dx,dy)/.115);
      for(let i=1;i<n;i++){
        const t=i/n,x=a.x+dx*t,y=a.y+dy*t,h=z+dz*t;
        const q=this.site.local(x,y,h);
        if(!this.walkable(q.x,q.y,h,radius))return false;
        const level=this.ground(q.x,q.y,h);
        if(level?Math.abs(level.z-h)>1.7:collision.floor(x,y)<0)return false;
      }
      return true;
    }
    // A stair is a height field over its own footprint. Use the previous
    // height to disambiguate storeys instead of dropping to the street below.
    ground(x,y,z){
      let best=null;
      for(const f of this.floors){
        if(x<f.x||x>f.X||y<f.y||y>f.Y||f.contains&&!f.contains(x,y))continue;
        const h=typeof f.z==='function'?f.z(x,y):f.z;
        if(h<=z+.33&&(!best||h>best.z))best={z:h,inside:f.inside,passage:f.passage};
      }
      return best;
    }
    // Passages can swing away from an entrant. Cupboard doors use a fixed
    // opening direction but share the swept collision and anti-pinch checks.
    hinge(zone,name,leaves,z,build,fixed=false){
      const door={name,leaves:[],z,t:0,target:0,hold:0,fixed};
      this.hinges.push(door);
      for(const [x,y,length,angle,sweep] of leaves){
        const pose=[x,y,z,angle];
        const part=this.part(zone,m=>build(m,length),[pose],85);
        if(part)part.moving=true;
        door.leaves.push({x,y,length,angle,sweep,pose});
      }
      const {x,y,length,angle}=door.leaves[0];
      const f=door.leaves.length===2?1:.55;
      door.x=x+cos(angle)*length*f;door.y=y+sin(angle)*length*f;
      return door;
    }
    door(zone,name,leaves,z,build){
      const door=this.hinge(zone,name,leaves,z,build);
      this.doors.push(door);
      this.action({x:door.x,y:door.y,z:z+1.13,r:2.1,priority:.19,door,
        label:()=> (door.target?'关':'开')+'门 · '+name,
        run:()=>{door.hold=0;this.setDoor(door,!door.target)}});
      return door;
    }
    doorOccupants(door,p){
      const nearby=[p,...this.people];
      for(const a of this.manager.state.npcs||[]){
        if(!a.hp||a.dismissed||Math.abs(a.z-door.z)>1.6)continue;
        const q=this.site.local(a.x,a.y,a.z);
        if(hypot(q.x-door.x,q.y-door.y)<3.7)nearby.push(q);
      }
      return nearby;
    }
    setDoor(door,open,person=this.viewer){
      const target=+open;
      if(door.target===target)return;
      // Push away from the approaching user on a fresh opening. Keep that
      // hinge direction through reversals until the panel is fully latched.
      if(target&&door.t===0&&!door.fixed){
        for(const leaf of door.leaves){
          const side=(person.y-leaf.y)*cos(leaf.angle)-(person.x-leaf.x)*sin(leaf.angle);
          if(Math.abs(side)>.01)leaf.sweep=-Math.sign(side)*Math.abs(leaf.sweep);
        }
        // If somebody is waiting on the other side, a double-acting door
        // may safely pull instead of push. Keep a paired entrance in sync.
        const people=this.doorOccupants(door,this.viewer);
        if(!people.includes(person))people.push(person);
        const blocked=sign=>door.leaves.some(leaf=>people.some(p=>{
          if(Math.abs(p.z-door.z)>1.6||hypot(p.x-leaf.x,p.y-leaf.y)>leaf.length+.36)return false;
          for(let j=1;j<=14;j++){
            const a=leaf.angle+sign*leaf.sweep*j/14;
            if(segmentDistance(p.x,p.y,leaf.x,leaf.y,leaf.length,a)<.35)return true;
          }
          return false;
        }));
        if(blocked(1)&&!blocked(-1))for(const leaf of door.leaves)leaf.sweep*=-1;
      }
      door.target=target;
      door.blocked=false;
      this.manager.audio?.door(door,open);
    }
    advanceDoors(dt,p){
      for(const door of this.hinges){
        if(door.hold>0&&(door.hold-=dt)<=0)this.setDoor(door,false);
        if(door.t===door.target)continue;
        // Limit the outer tip's travel to less than a character radius.
        const travel=door.automatic?Math.min(.109,dt*(door.target?4.42:2.16)):Math.min(.075,dt*1.38);
        const next=clamp(door.target,door.t-travel,door.t+travel);
        const eased=next*next*(3-2*next);
        let blocked=false;
        const occupants=this.doorOccupants(door,p);
        for(const leaf of door.leaves){
          const a=leaf.angle+leaf.sweep*eased;
          for(const person of occupants){
            if(Math.abs(person.z-door.z)>1.6)continue;
            const d=segmentDistance(person.x,person.y,leaf.x,leaf.y,leaf.length,a);
            if(d<.342&&d<segmentDistance(person.x,person.y,leaf.x,leaf.y,leaf.length,leaf.pose[3])-.00001){
              blocked=true;break;
            }
          }
        }
        if(blocked){
          if(!door.target)this.setDoor(door,true);
          else if(!door.automatic&&!door.blocked&&hypot(p.x-door.x,p.y-door.y)<1.87){
            this.manager.notify?.('门扇被挡住了，后退一步即可继续开门');
          }
          door.blocked=true;
          continue;
        }
        door.blocked=false;door.t=next;
        if(next===door.target)this.revision++;
        for(const leaf of door.leaves)leaf.pose[3]=leaf.angle+leaf.sweep*eased;
      }
    }
    update(fn){this.updates.push(fn)}
    tick(dt,p){
      for(const fn of this.updates)fn(dt,p);
      if(this.seated){
        this.sitTime+=dt;
        this.seated.rest?.(dt,this.sitTime);
      }
    }
    // All occupants share this single transition, including bags and NPCs.
    occupy(seat,owner){
      if(seat.owner===owner||owner&&(seat.owner||seat.rolling))return false;
      seat.owner=owner;
      const mark=this.guidePin;
      if(owner&&(mark?.seat===seat.id||mark?.beside===seat.id)){
        const other=mark.seat===seat.id?mark.beside:mark.seat;
        this.guidePin=null;
        if(owner!=='player'){
          if(other!=null)this.guidePin={f:mark.f,seat:other};
          if(mark.partner==null||owner.avatar?.id!==mark.partner)this.manager.notify('标记的 '+seat.id+' 座已有人入座'+(other!=null?'，保留 '+other+' 座':''));
        }
      }
      if(seat.panel)this.atlas.repaint(seat.panel);
      return true;
    }
    seat(spec){
      const seat={owner:null,id:this.seats.length+1,...spec};
      if(spec.court)(this.courtSeats??=[]).push(seat);
      else this.seats.push(seat);
      seat.action=this.action({x:seat.x,y:seat.y,z:seat.z+.64,seat,r:seat.reach??1.82,facing:.4,
        enabled:()=>!seat.rolling&&(!seat.owner||!!seat.request),
        label:()=>seat.owner?seat.request?.label:(seat.label||'坐下自习')+' · '+seat.id+' 座',
        run:()=>seat.owner?seat.request?.run():this.sit(seat)});
      return seat;
    }
    transition(duration){
      if(!this.manager.reducedMotion)this.ease={from:this.manager.state.camera,start:this.time,duration};
    }
    easeView(camera){
      this.adjustView?.(camera);
      if(this.seated?.screenSpan&&!this.manager.state.lens){
        const span=this.seated.screenSpan();
        camera.fov=Math.max(camera.fov,Math.min(1.91,2*Math.atan(Math.tan(.5*span)*innerHeight/innerWidth)));
      }
      if(this.steps)camera.z+=this.steps;
      const blend=this.ease;
      if(!blend)return camera;
      let t=(this.time-blend.start)/blend.duration;
      const {from}=blend;
      if(t>=1||!from){this.ease=null;return camera}
      t=t*t*(3-2*t);
      for(const key of ['x','y','pitch','fov'])camera[key]=from[key]+t*(camera[key]-from[key]);
      const travel=this.seated?t*t:1-(1-t)*(1-t);
      camera.z=from.z+travel*(camera.z-from.z);
      const turn=from.yaw-camera.yaw;
      camera.yaw+=Math.atan2(sin(turn),cos(turn))*(1-t);
      return camera;
    }
    tableAction(best,p){
      const aimed=best?.action?.seat;
      if(!aimed?.group||aimed.owner){this.choice=null;return best}
      const available=aimed.group.filter(t=>!t.owner&&!t.rolling&&hypot(t.x-p.x,t.y-p.y)<2.53);
      if(available.length<2){this.choice=null;return best}
      if(this.choice&&(!available.includes(this.choice.seat)||hypot(this.choice.x-p.x,this.choice.y-p.y)>.319)){
        this.choice=null;
      }
      const marked=this.guidePin?.seat;
      const chair=this.choice?.seat||(marked&&available.find(t=>t.id===marked))||aimed;
      const action=chair.action;
      const next=available[(available.indexOf(chair)+1)%available.length];
      return {label:action.label(),run:action.run,action,extra:{
        label:'选择 '+next.id+' 座',run:()=>{this.choice={seat:next,x:p.x,y:p.y}}
      }};
    }
    sit(seat){
      const {state,orient,stop,notify}=this.manager;
      if(this.seated||seat.owner||Math.abs(this.viewer.z-seat.z)>.18)return;
      if(!this.occupy(seat,'player'))return;
      stop({keepLook:true});this.choice=null;this.transition(.297);
      this.standAt={...this.viewer};
      this.seated=seat;
      this.sitTime=0;
      this.eyeOffset=(seat.eye??1.21)-1.66;
      Object.assign(state.player,this.site.world(seat.x,seat.y,seat.z));
      orient(this.site.yaw(seat.yaw),seat.pitch??-.14);
      document.body.classList.add('seated');
      this.leaveAction={label:'起身 · '+seat.id+' 座',run:()=>this.stand()};
      seat.sit?.();
      if(seat.message)notify(seat.message,seat.classroom?'classroom':undefined);
    }
    exitPoint(seat){
      const {x,y,z}=seat;
      const candidates=[this.standAt];
      for(const r of [.7,1,1.32,1.65,2.05])for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        candidates.push({x:x+cos(a)*r,y:y+sin(a)*r,z});
      }
      for(const p of candidates){
        const g=p&&this.ground(p.x,p.y,z);
        // Returning to the approach must use the same radius as walking.
        // Requiring extra space here used to strand people behind a sofa.
        const original=p===this.standAt;
        if(!g||Math.abs(g.z-z)>.085||!this.walkable(p.x,p.y,z,original?.25:.278))continue;
        if(this.people.some(q=>Math.abs(q.z-z)<1&&api.people.distanceTo(q,p.x,p.y)<.58))continue;
        if(seat.court){
          // Do not cross the planter when a passer-by takes the original
          // standing spot. Outdoor actors use world rather than site axes.
          if(!seat.approach(p)||g.inside)continue;
          const a=this.site.world(p.x,p.y,z);
          if(this.manager.state.npcs?.some(q=>q.hp&&Math.abs(a.z-q.z)<1&&hypot(q.x-a.x,q.y-a.y)<.62))continue;
        }
        let visible=true;
        for(let k=1;k<10;k++)if(!this.walkable(x+(p.x-x)*k/10,y+(p.y-y)*k/10,z+1.05,.03)){
          visible=false;break;
        }
        if(visible&&(original||seat.court||api.exitAisle(this,p)))return {x:p.x,y:p.y,z:g.z};
      }
    }
    stand(leaving=false){
      const seat=this.seated;
      if(!seat)return;
      const {state,stop,notify,orient}=this.manager;
      if(!leaving){
        const p=this.exitPoint(seat);
        if(!p){notify('过道有人经过，请稍等');return}
        stop({keepLook:true});this.transition(.252);
        Object.assign(state.player,this.site.world(p.x,p.y,p.z));
        orient(this.site.yaw(this.standAt.yaw),-.11);
      }
      this.occupy(seat,null);
      this.seated=null;
      this.eyeOffset=0;
      this.standAt=null;
      document.body.classList.remove('seated');
      seat.stand?.(this.sitTime,leaving);
    }
    action(spec){this.actions.push(spec);return spec}
    current(p){
      if(this.merch?.active||this.merch?.pending)return this.merch.current();
      if(this.seated)return this.practice?.active?this.practice.primary():this.leaveAction;
      if(this.handoff)return;
      let best,score=Infinity;
      for(const a of this.actions){
        // A broad panel is selected where the eye ray meets it. Scoring
        // by its centre can pick the neighbouring panel at close range.
        const point=a.hit?a.hit(p):a;
        if(!point)continue;
        const dx=point.x-p.x,dy=point.y-p.y,d=hypot(dx,dy);
        const marked=a.seat&&a.seat.id===this.guidePin?.seat;
        const reach=marked&&a.seat.classroom?2.49:a.r||1.6;
        if(d>reach||Math.abs(a.z-p.z-1.04)>1.66||a.enabled&&!a.enabled(p))continue;
        // A recessed object can be seen behind the collision line. Aim
        // at its face, while testing arm reach against the shelf edge.
        const ax=a.focus?a.focus[0]-p.x:dx,ay=a.focus?a.focus[1]-p.y:dy;
        const range=a.focus?hypot(ax,ay):d;
        const facing=(ax*sin(p.yaw)+ay*cos(p.yaw))/(range||1);
        if(facing<(a.facing??(d<.73?-1:.06)))continue;
        const tilt=Math.atan2(a.z-p.z-1.66,range);
        const offset=Math.abs(tilt-p.pitch);
        if(a.precise&&offset>.49)continue;
        const gaze=a.precise?offset*2.42:a.seat?offset*1.18+(a.seat.owner?-.09:0):0;
        // Separate adjacent lectern keys by the sight line, even when
        // the player stands closer to the other end of the panel.
        // Individual titles are stacked above each other. Aiming at a
        // lower shelf must not select a closer book at shoulder height.
        const metric=a.focus?d*.157+Math.acos(Math.min(1,facing))*2+offset*2.18:
          d+(1-facing)*(a.aimed?3.4:1.14)+gaze-(a.priority||0)-(marked&&facing>.9?.76:0);
        if(metric>=score)continue;
        // Reject interactions through solid partitions. Furniture has low
        // collision volumes and doesn't obscure a standing person's hands.
        let visible=true;
        for(let t=.13;t<.93;t+=.11){
          const h=a.aimed?(p.z+1.61)*(1-t)+a.z*t:p.z+1.03;
          // Trace the ray itself. Adding a full standing height at eye
          // level would let a counter upstairs hide the one below it.
          if(!this.walkable(p.x+dx*t,p.y+dy*t,h,.025,a.door,null,.033)){
            visible=false;break;
          }
        }
        if(!visible)continue;
        score=metric;
        best={label:typeof a.label==='function'?a.label():a.label,run:a.run,action:a,extra:a.extra};
      }
      return this.tableAction(best,p);
    }
  }
  api.Scene=Scene;
  api.create=function({state,stop,hint,orient,collision,getPitch}){
    const {player}=state;
    const prompt=document.getElementById('interiorPrompt');
    const toast=document.getElementById('interiorToast');
    const extra=document.getElementById('interiorExtra');
    const practice=document.getElementById('interiorPractice');
    function secondary(aimed=current()){
      const scene=manager.scene;
      if(!scene||!state.hp||state.mode!=='walk')return;
      if(scene.seated)return scene.practice?.active?scene.practice.secondary():scene.seated.extra;
      return scene.secondary?.()??aimed?.extra;
    }
    let timer;
    function notify(message,group){
      if(state.world?.hud){state.world.hud.notify(message,group);return}
      if(document.getElementById('hud').hidden)return;
      toast.dataset.group=group||'';toast.textContent=message;toast.hidden=false;
      clearTimeout(timer);
      timer=setTimeout(()=>{toast.hidden=true},3200);
    }
    const manager={state,stop,orient,scene:null,pending:null,reducedMotion:matchMedia('(prefers-reduced-motion:reduce)').matches,current,update,reset,floor,notify,restore,savePose,
      get examining(){return state.hp&&manager.scene?.merch?.active?manager.scene.merch:null},
      putBack(){
        const view=manager.scene?.merch;
        if(!view?.active&&!view?.pending)return !!manager.scene?.market?.vending?.current?.cancel();
        view.cancel();return true;
      },
      get workbook(){return state.hp&&manager.scene?.seated?.room==='201'?manager.scene.practice:null},
      alternate(){
        if(manager.scene?.merch?.pending){manager.scene.merch.cancel();return true}
        const action=secondary();
        if(!action)return false;
        action.run();return true;
      },
      get progress(){return state.world?.progress.data},
      get inside(){return !!manager.scene?.inside},
      // The solo map also opens covered walkways and small portions of the
      // entrance pads. Only check the original tile on save or mode changes.
      get footOnly(){
        const s=manager.scene;
        return !!s&&state.mode==='walk'&&(s.inside||s.onPassage||!!s.seated||collision.floor(player.x,player.y)<0);
      },
      get carrying(){return !!manager.scene?.carrying},
      freeHands(){
        // Combat and reload always take precedence over a borrowed umbrella.
        if(!manager.rainGear)return;
        manager.rainGear.level=0;manager.rainGear.held=false;manager.rainGear.hold=1.59;
      },
      get handsBusy(){return !!(manager.seated||manager.carrying||manager.scene?.operating)},
      get seated(){return !!manager.scene?.seated},
      get eyeOffset(){return manager.scene?.eyeOffset||0},
      use(){
        const action=current();
        if(!action)return false;
        action.run();return true;
      }
    };
    manager.audio=api.acoustics(manager);
    function remember(){
      const s=manager.scene,progress=manager.progress;
      if(!s||!progress||!s.snapshot)return;
      progress.rooms??={};
      progress.rooms[s.site.id]=s.snapshot();
    }
    function savePose(pitch){
      remember();
      const s=manager.scene;
      const {x,y,z,yaw}=player;
      // Keep the site when the original campus has no safe landing here.
      if(!manager.footOnly)return {x,y,z,yaw,pitch};
      // Rejoin in the aisle, even if someone has taken this seat in the meantime.
      const p=s.seated?(s.exitPoint(s.seated)||s.standAt):actor(s);
      const ground=s.ground(p.x,p.y,p.z);
      return {...s.site.world(p.x,p.y,ground?.z??p.z),yaw,pitch,site:s.site.id};
    }
    function restore(pose){
      if(!pose.site||state.game!=='world'||state.mode!=='walk')return false;
      const site=api.sites.find(a=>a.id===pose.site);
      if(!site||hypot(pose.x-site.center.x,pose.y-site.center.y)>site.radius)return false;
      if(manager.scene?.site!==site){
        reset();
        manager.scene=new Scene(site,manager);
      }
      const s=manager.scene,origin=site.local(pose.x,pose.y,pose.z);
      const candidates=[origin];
      // A saved point can fall in the sweep of a newly closed door.
      for(const r of [.32,.6,1,1.47])for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        candidates.push({x:origin.x+cos(a)*r,y:origin.y+sin(a)*r});
      }
      for(const q of candidates){
        const g=s.ground(q.x,q.y,pose.z);
        if(!g||Math.abs(g.z-pose.z)>.34||!s.walkable(q.x,q.y,g.z,.25))continue;
        const landing=site.world(q.x,q.y,g.z);
        if(!g.inside&&!g.passage&&collision.floor(landing.x,landing.y)>=0)continue;
        if(s.people.some(a=>Math.abs(a.z-g.z)<1.5&&hypot(a.x-q.x,a.y-q.y)<.484))continue;
        Object.assign(player,landing);
        orient(pose.yaw,pose.pitch??-.09);update(0);
        return true;
      }
      return false;
    }
    function reset(){
      remember();
      manager.audio.hush();
      manager.scene?.stand(true);
      manager.scene?.dispose?.();
      clearTimeout(timer);toast.hidden=true;
      manager.scene=null;manager.pending=null;
      prompt.hidden=extra.hidden=practice.hidden=true;
      document.body.classList.remove('indoors','seated','operating','inspecting','shoppingAim','atStore','courtBench');
    }
    function actor(scene){
      const pos=scene.site.local(player.x,player.y,player.z);
      // A turn and an action can arrive between frames. Sample both axes
      // from the controls, before the renderer tilts a close-up camera.
      pos.yaw=player.yaw+scene.site.origin[2];pos.pitch=getPitch();
      return pos;
    }
    function current(){
      const scene=manager.scene;
      if(!scene||state.mode!=='walk'||!state.hp)return;
      return scene.current(actor(scene));
    }
    function floor(x,y,z){
      const s=manager.scene;
      if(!s||state.mode!=='walk')return;
      const q=s.site.local(x,y,z), ground=s.ground(q.x,q.y,z);
      if(!s.walkable(q.x,q.y,ground?.z??z))return -1;
      if(s.people.some(a=>{
        if(a.seat&&!a.transfer||Math.abs(a.z-z)>=1.33)return false;
        const d=api.people.distanceTo(a,q.x,q.y);
        return d<.438&&d<api.people.distanceTo(a,s.viewer.x,s.viewer.y)-.00001;
      }))return -1;
      if(ground)return s.inside&&z-ground.z>1.36?-1:ground.z;
      if(s.inside&&z>1.3)return -1;
    }
    function update(dt){
      const allowed=(state.game==='explore'&&!state.room.active)||state.game==='world';
      let scene=manager.scene;
      const distance=site=>hypot(player.x-site.center.x,player.y-site.center.y,player.z);
      if((scene||manager.pending)&&!allowed){reset();scene=null}
      if(scene&&distance(scene.site)>scene.site.radius+110){reset();scene=null}
      if(allowed&&!scene?.inside){
        let nearest=null,gap=scene?distance(scene.site)-scene.site.radius-7:80;
        for(const site of api.sites){
          if(scene?.site===site)continue;
          const d=distance(site)-site.radius;
          if(d<gap){nearest=site;gap=d}
        }
        if(nearest){
          if(manager.pending?.site!==nearest)manager.pending=new Scene(nearest,manager,true);
          else if(manager.pending.assemble()){
            const ready=manager.pending;
            if(scene)reset();
            manager.pending=null;scene=manager.scene=ready;
          }
        }else manager.pending=null;
      }
      if(!scene){
        const before=manager.rainGear;
        api.rainWalk(manager,dt,allowed,collision);
        if(manager.rainGear||before)manager.audio.update(dt,null,player);
        return;
      }
      const previous=scene.viewer,p=scene.viewer=actor(scene);
      if(scene.seated&&(!state.hp||state.mode!=='walk'||hypot(p.x-scene.seated.x,p.y-scene.seated.y)>.1))scene.stand(true);
      const wasInside=scene.inside;
      const surface=state.mode==='walk'&&scene.ground(p.x,p.y,p.z);
      scene.inside=!!surface?.inside;
      scene.onPassage=!!surface?.passage;
      if(wasInside&&!scene.inside)scene.guidePin=null;
      if(scene.inside&&!wasInside)state.world?.interactions?.entered(scene.site.id);
      // Smooth only tread-height changes. The actual foot position and
      // collision remain on the step, including when ascending at a run.
      const delta=previous.z-p.z;
      if((scene.inside||scene.onPassage)&&!scene.seated&&Math.abs(delta)<.28){
        const step=Math.abs(delta)>(scene.onPassage?.073:.087)?delta:0;
        scene.steps=clamp(((scene.steps||0)+step)*Math.exp(-dt*19),-.16,.16);
      }else scene.steps=0;
      document.body.classList.toggle('indoors',scene.inside);
      document.body.classList.toggle('atStore',!!scene.market&&scene.inside);
      api.rainWalk(manager,dt,allowed,collision);
      manager.audio.update(dt,scene,p);
      scene.time+=dt;
      if(dt){scene.advanceDoors(dt,p);scene.tick?.(dt,p)}
      const aimed=current(),hidden=document.getElementById('hud').hidden;
      const inspecting=!!(aimed?.action?.inspect||scene.turningPrint||scene.locker?.door.t);
      scene.operating=state.game==='world'&&state.mode==='walk'&&state.hp&&
        (inspecting||scene.umbrellaRack?.moving||scene.inside&&!!(scene.working?.()||scene.handoff||aimed?.action?.hands));
      document.body.classList.toggle('operating',!!scene.operating);
      document.body.classList.toggle('inspecting',inspecting);
      document.body.classList.toggle('courtBench',!!(scene.seated?.court||aimed?.action?.seat?.court));
      document.body.classList.toggle('shoppingAim',!!aimed?.action?.rack&&!hidden);
      const action=state.game==='explore'&&!hidden&&aimed;
      prompt.hidden=!action;
      const third=manager.examining||manager.workbook;
      practice.hidden=hidden||!third;
      if(!practice.hidden){
        const label=third.label();
        if(practice.lastElementChild.textContent!==label)practice.lastElementChild.textContent=label;
      }
      const alternate=!hidden&&secondary(aimed||null);
      extra.hidden=!alternate;
      if(alternate){
        const label=typeof alternate.label==='function'?alternate.label():alternate.label;
        if(extra.lastElementChild.textContent!==label)extra.lastElementChild.textContent=label;
      }
      if(document.getElementById('hud').hidden)toast.hidden=true;
      if(action&&prompt.lastElementChild.textContent!==action.label)prompt.lastElementChild.textContent=action.label;
    }
    prompt.onclick=()=>manager.use();
    extra.onclick=()=>manager.alternate();
    practice.onclick=()=>(manager.examining||manager.workbook)?.toggle();
    return manager;
  };
})();
