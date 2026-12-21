// Geometry in metres, Z up. Each campus building has its own rotated floor plan.
'use strict';
window.SJTUInteriors = (() => {
  const sites = [], shelterLimit=16;
  function register(spec) {
    const [ox,oy,a] = spec.origin;
    const c = Math.cos(a), s = Math.sin(a);
    // Eaves can extend beyond a walkable floor. After roof height, allow a shear
    // in y, a circular canopy radius and a shear in x (skewed links).
    // A positive radius uses (x,y) as the centre. A negative one keeps
    // the near edge level and shears the far edge only. Mirror in weatherV.
    const cover=spec.cover||[];
    if(cover.length>shelterLimit)throw Error('Too many rain shelters for '+spec.id);
    const shelters={count:cover.length,bounds:new Float32Array(cover.flatMap(r=>r.slice(0,4))),
      shape:new Float32Array(cover.flatMap(r=>[r[4],r[5]||0,r[6]||0,r[7]||0]))};
    // Height of each landing transition in metres. Most buildings have
    // only two public storeys. The same boundaries govern routing and maps.
    const transitions=spec.transitions||[2.4];
    const level=z=>{
      let i=0;
      while(z>transitions[i])i++;
      return i+1;
    };
    const site = {...spec, c,s,shelters,level,transitions,
      world(x,y,z=0) {return {x:ox+c*x-s*y, y:oy+s*x+c*y, z}},
      local(x,y,z=0) {return {x:c*(x-ox)+s*(y-oy), y:c*(y-oy)-s*(x-ox), z}},
      // Positive in the open, negative under a roof. Start closing a
      // canopy before its leading edge reaches the glass or door frame.
      exposure(x,y,z=0) {
        const p=this.local(x,y);
        let distance=Infinity;
        for(const [u,v,U,V,h,skew=0,r=0,shear=0] of cover){
          if(z>=h)continue;
          const Y=p.y+skew*p.x,X=p.x+shear*p.y;
          distance=Math.min(distance,r>0?Math.hypot(X-u,Y-v)-r:Math.max(u-X,X-U,v-(r<0?p.y:Y),Y-V));
        }
        return distance;
      },
      yaw(angle) {return angle-a}
    };
    site.center = site.world(...spec.focus);
    sites.push(site);
    return site;
  }

  // Subtract a convex box by successively saving each outside fragment. The
  // remaining inside polygon is discarded. Vertices of a tile triangle share
  // the same packed material and normal, including those along fresh edges.
  function subtract(poly, bounds, kept) {
    for (let j=0; j<6; j++) {
      const k=j%3, edge=bounds[j], sign=j<3?1:-1;
      let a=poly.at(-1), da=(a[k]-edge)*sign;
      const inside=[], outside=[];
      for (const b of poly) {
        const db=(b[k]-edge)*sign;
        if ((da<0)!==(db<0)) {
          const t=da/(da-db), p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
          p[k]=edge;
          inside.push(p); outside.push(p);
        }
        (db<0?outside:inside).push(b);
        a=b; da=db;
      }
      if (outside.length>=3) kept.push(outside);
      if (inside.length<3) return;
      poly=inside;
    }
  }

  // Work only in the overlapping 56 m LOD cells. Keep the old skin for
  // competitive rooms and distant views. Original tile files stay untouched.
  function openings(prepared,upload) {
    const {bytes,cells}=prepared, result=[];
    const floats=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    const words=new Uint32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    for (const site of sites) {
      const {center, radius, cuts}=site;
      const source=[], trimmed=[];
      for (const cell of cells) {
        if ((cell.x-center.x)**2+(cell.y-center.y)**2>(cell.r+radius)**2) continue;
        const last=(cell.start+cell.count)*5;
        for(let i=cell.start*5;i<last;i+=15){
          const x=floats[i], y=floats[i+1], z=floats[i+2];
          const X=floats[i+5], Y=floats[i+6], Z=floats[i+7];
          const u=floats[i+10], v=floats[i+11], w=floats[i+12];
          if(Math.max(z,Z,w)<.012 || Math.min(z,Z,w)>site.height ||
             Math.max(x,X,u)<center.x-radius || Math.min(x,X,u)>center.x+radius ||
             Math.max(y,Y,v)<center.y-radius || Math.min(y,Y,v)>center.y+radius) continue;
          const a=site.local(x,y,z), b=site.local(X,Y,Z), c=site.local(u,v,w);
          const lx=Math.min(a.x,b.x,c.x), hx=Math.max(a.x,b.x,c.x);
          const ly=Math.min(a.y,b.y,c.y), hy=Math.max(a.y,b.y,c.y);
          // A sloping glass pane shares its plane with neither its beams
          // nor the projecting signs. A room may remove the pane intact.
          let fragments=site.replaceFace?.(a,b,c,words[i+4])?[]:null;
          if(!fragments)for (const cut of cuts) {
            if(hx<cut[0]||hy<cut[1]||Math.max(z,Z,w)<cut[2]||
               lx>cut[3]||ly>cut[4]||Math.min(z,Z,w)>cut[5]) continue;
            const polygons=fragments || [[[a.x,a.y,z],[b.x,b.y,Z],[c.x,c.y,w]]];
            fragments=[];
            for (const poly of polygons) subtract(poly,cut,fragments);
            if (!fragments.length) break;
          }
          if (!fragments) continue;
          for(let j=0;j<15;j++)source.push(words[i+j]);
          for(const poly of fragments) {
            for(let j=2;j<poly.length;j++){
              for(const p of [poly[0],poly[j-1],poly[j]]){
                const pt=site.world(...p);
                trimmed.push(pt.x,pt.y,pt.z,words[i+3],words[i+4]);
              }
            }
          }
          // Keep cell and LOD offsets stable. This triangle now has zero area.
          words.copyWithin(i+5,i,i+5); words.copyWithin(i+10,i,i+5);
        }
      }
      if (!source.length) continue;
      const out=new Float32Array(trimmed.length), packed=new Uint32Array(out.buffer);
      for(let i=0;i<out.length;i++)(i%5<3?out:packed)[i]=trimmed[i];
      result.push({site,closed:upload(new Uint8Array(new Uint32Array(source).buffer),false,true),
        open:out.length?upload(new Uint8Array(out.buffer),false,true):null});
    }
    return result;
  }
  // The nearby outward-facing wall with the best camera angle may borrow
  // the existing planar pass. The normal faces out. Fade at the ends of
  // the wall, the threshold and the edge of the field of view.
  function glazing(s,planes){
    const {site}=s,fade=t=>Math.max(0,Math.min(1,t));
    const surfaces=s.windowPlanes??=[];
    surfaces.push(...planes.map(([x,y,nx,ny,width,top,reach=26])=>{
      const r=Math.hypot(nx,ny);
      nx/=r;ny/=r;
      return {x,y,nx,ny,width,top,reach,d:nx*x+ny*y};
    }));
    s.glassMirror=(eye,dir)=>{
      const t=site.local(...eye);
      const x=site.c*dir[0]+site.s*dir[1],y=site.c*dir[1]-site.s*dir[0];
      let best,high=0,next=0;
      for(const wall of surfaces){
        const {nx,ny,top,reach,width,d}=wall;
        const depth=nx*t.x+ny*t.y-d,facing=-nx*x-ny*y;
        if(t.z>top+2||depth<.59||depth>=reach||facing<=.07)continue;
        const edge=width*.5-Math.abs((t.x-wall.x)*ny-(t.y-wall.y)*nx);
        const weight=fade((depth-.59)/1.34)*fade((reach-depth)/4.1)*
          fade((edge+3.25)/3.75)*fade((top+2-t.z)/3)*fade((facing-.07)/.42);
        const score=facing*weight;
        if(score>high){
          next=high;high=score;best=[nx,ny,d,weight];
        }else next=Math.max(next,score);
      }
      if(best&&next>0)best[3]*=fade((high-next)/.21);
      if(best?.[3]>.001)return best;
    };
  }
  // The classroom boards face local east. Only consider a board while
  // the eye is actually in its room and the glass crosses the view.
  function glassBoard(s,room,x,y,z,w,h){
    const boards=s.reflectors??=[];
    boards.push({room,x,y,z,w,h});
    if(s.boardMirror)return;
    const fade=t=>Math.max(0,Math.min(1,t)),{site}=s;
    s.boardMirror=(eye,dir,fx,fy)=>{
      const p=site.local(...eye);
      const dx=site.c*dir[0]+site.s*dir[1],dy=site.c*dir[1]-site.s*dir[0];
      if(dx>-.117)return;
      for(const {room,x,y,z,w,h} of boards){
        const [X,Y,U,V]=room.bounds;
        if(p.x<X||p.x>U||p.y<Y||p.y>V||p.z<room.floor||p.z>room.floor+room.height)continue;
        const d=p.x-x;
        if(d<.2)continue;
        const travel=d/-dx;
        const u=Math.abs(p.y+dy*travel-y)-w*.5;
        const v=Math.abs(p.z+dir[2]*travel-z-h*.5)-h*.5;
        const weight=fade((d-.2)/.55)*fade((-dx-.117)/.49)*
          fade(1-u/(travel*fx))*fade(1-v/(travel*fy));
        if(weight>.001)return [1,0,x,weight*(s.writing ? .45 : 1)];
      }
    };
  }
  return {sites,shelterLimit,register,openings,glazing,glassBoard};
})();
