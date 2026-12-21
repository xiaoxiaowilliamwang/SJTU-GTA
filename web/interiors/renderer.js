'use strict';
(() => {
  const api=window.SJTUInteriors;
  const identity=[[0,0,0,0]],dark=[0,0,0];
  api.createRenderer=function(g,base,compile,stats,skyline){
    let shader, active, volume, field, chunks=[], bytes=0;
    const textures=new Map();
    const B=g.ARRAY_BUFFER, T=g.TEXTURE_2D, usage=g.STATIC_DRAW;
    const limit=g.getParameter(g.MAX_3D_TEXTURE_SIZE);
    const lighting=compile(base+api.interiorVS,base+skyline+api.interiorFS);
    g.flush();
    const info=stats.interiors={site:null,bytes:0,calls:0,triangles:0,instances:0};
    function clear(){
      const buffers=new Set();
      for(const item of chunks){
        g.deleteVertexArray(item.vao);buffers.add(item.vbo);g.deleteBuffer(item.instances);
      }
      for(const buffer of buffers)g.deleteBuffer(buffer);
      for(const art of textures.values())g.deleteTexture(art.texture);
      textures.clear();
      if(volume)g.deleteTexture(volume);
      volume=null;field=null;
      chunks=[]; bytes=0; active=null;
      Object.assign(info,{site:null,bytes:0,calls:0,triangles:0,instances:0,visible:false,volume:null,voxelMs:0,uploadedPixels:0,atlasCount:0});
    }
    function upload(faces,transparent,part,shared){
      const vao=g.createVertexArray(),vbo=shared||g.createBuffer(),instances=g.createBuffer();
      g.bindVertexArray(vao);
      g.bindBuffer(B,vbo);
      if(!shared)g.bufferData(B,faces,part?.shape?g.DYNAMIC_DRAW:usage);
      for(const [i,k,offset] of [[0,3,0],[1,3,12],[2,4,24],[7,2,40]]){
        g.vertexAttribPointer(i,k,g.FLOAT,false,48,offset);g.enableVertexAttribArray(i);
      }
      g.bindBuffer(B,instances);
      const stride=7+(part?.contactFrame?4:0)+(part?.tiltable?4:0);
      const fields=[[3,4,0],[4,3,16]];
      if(part?.contactFrame)fields.push([8,4,28]);
      if(part?.tiltable)fields.push([9,4,(stride-4)*4]);
      for(const [i,k,offset] of fields){
        g.vertexAttribPointer(i,k,g.FLOAT,false,stride*4,offset);g.enableVertexAttribArray(i);
        g.vertexAttribDivisor(i,1);
      }
      g.bindVertexArray(null);
      let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
      for(let j=0;j<faces.length;j+=12){
        x=Math.min(x,faces[j]);y=Math.min(y,faces[j+1]);z=Math.min(z,faces[j+2]);
        X=Math.max(X,faces[j]);Y=Math.max(Y,faces[j+1]);Z=Math.max(Z,faces[j+2]);
      }
      const mid=[(x+X)*.5,(y+Y)*.5,(z+Z)*.5], radius=.5*Math.hypot(X-x,Y-y,Z-z);
      // Props turning out of the horizontal plane rotate around their
      // grip. Bound the entire arc, including a forearm past the camera.
      if(part?.shape?.radius)return {part,transparent,vao,vbo,instances,stride,count:faces.length/12,
        mid:[0,0,0],radius:part.shape.radius,capacity:0};
      if(part?.tiltable)return {part,transparent,vao,vbo,instances,stride,count:faces.length/12,
        mid:[0,0,0],radius:radius+Math.hypot(...mid),capacity:0};
      return {part,transparent,vao,vbo,instances,stride,count:faces.length/12,mid,radius,capacity:0};
    }
    // A linked program may still compile a different pipeline on first
    // use of each target (MSAA canvas vs single-sample mirror) and blend
    // state. Submit a clipped triangle of the real format during loading.
    // No synchronous GPU readback, scene data or retained scratch buffers.
    function warmup(shadow,mirror,grain){
      shader??=lighting();
      const {p,u}=shader,mesh=new api.Mesh(null);
      mesh.tri('lit:ffffff',[2,1,0],[3,1,0],[2,1,1]);
      const item=upload(new Float32Array(mesh.faces[0]));
      g.bindVertexArray(item.vao);g.bindBuffer(B,item.instances);
      g.bufferData(B,new Float32Array([0,0,0,1,1,0,0]),g.STREAM_DRAW);
      g.useProgram(p);
      g.uniform3f(u.frontV,0,1,0);g.uniform3f(u.rightV,1,0,0);g.uniform3f(u.upV,0,0,1);
      g.uniform2f(u.proj,1,1);g.uniform1f(u.nearClip,.12);
      g.uniform4f(u.frameXY,0,0,1,0);
      g.activeTexture(g.TEXTURE0);g.bindTexture(T,shadow);g.uniform1i(u.buildingShade,0);
      g.activeTexture(g.TEXTURE1);g.bindTexture(T,grain);
      g.uniform1i(u.artwork,1);g.uniform1i(u.reflected,1);g.uniform1i(u.skyline,1);
      const placeholder=g.createTexture();
      g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_3D,placeholder);
      g.texStorage3D(g.TEXTURE_3D,1,g.R8,1,1,1);g.uniform1i(u.occupancy,7);
      g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
      for(const target of mirror?[mirror,null]:[null]){
        g.bindFramebuffer(g.FRAMEBUFFER,target);
        g.drawArraysInstanced(g.TRIANGLES,0,3,1);
        g.enable(g.BLEND);g.depthMask(false);
        g.drawArraysInstanced(g.TRIANGLES,0,3,1);
        g.disable(g.BLEND);g.depthMask(true);
      }
      g.bindVertexArray(null);g.useProgram(null);
      g.deleteTexture(placeholder);g.deleteVertexArray(item.vao);
      g.deleteBuffer(item.vbo);g.deleteBuffer(item.instances);
    }
    function load(scene,quality){
      if(active===scene){
        if(scene&&quality>0&&!field.full)uploadField(scene,true);
        return;
      }
      clear();
      if(!scene)return;
      active=scene;
      shader??=lighting();
      uploadField(scene,quality>0);
      const vertices=new Map();
      for(const atlas of scene.atlases){
        textures.set(atlas,{texture:artwork(),resident:false});
        bytes+=atlas.size**2*4*4/3;
      }
      info.atlasCount=scene.atlases.length;
      for(const part of scene.parts){
        for(const [i,faces] of part.faces.entries())if(faces.length){
          // Moving vertices require a private VBO even when the first pose
          // reuses the same builder as a static part.
          const shared=part.shape?null:vertices.get(faces);
          const chunk=upload(faces,!!i,part,shared);
          if(!shared){
            bytes+=faces.byteLength;
            if(!part.shape)vertices.set(faces,chunk.vbo);
          }
          if(part.shape){
            chunk.morph={from:faces,to:part.shape.frames[i],data:faces.slice(),t:undefined};
          }
          chunks.push(chunk);
        }
        part.faces=null;
      }
      info.site=scene.site.id;
    }
    function artwork(){
      const art=g.createTexture();
      g.activeTexture(g.TEXTURE6);g.bindTexture(T,art);
      g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
      g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      // Grazing angles on desks and signs need finer text than a square
      // mip footprint. Keep standard trilinear filtering on unsupported GPUs.
      const aniso=g.getExtension('EXT_texture_filter_anisotropic');
      if(aniso)g.texParameterf(T,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4,g.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
      g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      return art;
    }
    // A streamed site remains closed until its geometry, light field and
    // visible poses are ready together. Synchronous saves may skip staging.
    function stage(scene,quality,until){
      if(performance.now()>=until)return false;
      shader??=lighting();
      if(quality<1)return true;
      scene.field??=api.occlusion(scene,limit);
      return scene.field.advance(until);
    }
    function uploadField(scene,full){
      const start=performance.now();
      field=full?(scene.field||api.occlusion(scene,limit)):
        {bytes:new Uint8Array(1),dims:[1,1,1],origin:[0,0,0,1],span:[1,1,1]};
      if(full){field.advance();scene.field=null}
      field.full=full;
      volume??=g.createTexture();
      const V=g.TEXTURE_3D;
      g.activeTexture(g.TEXTURE7);g.bindTexture(V,volume);
      g.texParameteri(V,g.TEXTURE_MAG_FILTER,g.LINEAR);
      g.texParameteri(V,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      for(const side of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(V,side,g.CLAMP_TO_EDGE);
      g.texImage3D(V,0,g.R8,...field.dims,0,g.RED,g.UNSIGNED_BYTE,field.bytes);
      g.generateMipmap(V);
      info.volume=field.dims;
      info.voxelMs=field.ms||0;
      info.fieldUploadMs=performance.now()-start;
      field.size=field.bytes.byteLength*8/7;
      field.bytes=null;field.advance=null;
    }
    // The VAO layout is shared by the camera and the campus shadow map.
    // Use the same record size even for attributes a shader does not read.
    function instance(item,v,index,p,pose,scale,c,s,i){
      const j=index*item.stride;
      v[j]=p.x;v[j+1]=p.y;v[j+2]=p.z;v[j+3]=scale;v[j+4]=c;v[j+5]=s;v[j+6]=pose.written??pose.lift??i;
      if(item.part.contactFrame)v.set(pose.surface,j+7);
      if(item.part.tiltable)v.set(pose.tilt,j+item.stride-4);
    }
    function prepare(scene,eye,visible,quality,show=true){
      load(scene,quality);
      if(!scene)return;
      info.visible=show;
      info.calls=info.triangles=info.instances=0;
      const {site}=scene;
      info.bytes=bytes+field.size;
      let pixels=0;
      for(const [atlas,art] of textures){
        if(art.resident&&!atlas.dirty.size)continue;
        g.activeTexture(g.TEXTURE6);g.bindTexture(T,art.texture);
        if(!art.resident){
          g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlas.canvas);
          art.resident=true;
          pixels+=atlas.size**2;
        }else{
          // Upload only the changed panels on this page, including bleed.
          for(const {x,y,damage:[l,t,r,b]} of atlas.dirty){
            g.pixelStorei(g.UNPACK_SKIP_PIXELS,x+l);g.pixelStorei(g.UNPACK_SKIP_ROWS,y+t);
            g.texSubImage2D(T,0,x+l,y+t,r-l,b-t,g.RGBA,g.UNSIGNED_BYTE,atlas.canvas);
            pixels+=(r-l)*(b-t);
          }
          g.pixelStorei(g.UNPACK_SKIP_PIXELS,0);g.pixelStorei(g.UNPACK_SKIP_ROWS,0);
        }
        g.generateMipmap(T);
        atlas.dirty.clear();
      }
      if(pixels)info.uploadedPixels=pixels;
      if(!show)return;
      for(const item of chunks){
        const {part,mid,radius}=item;
        item.used=0;
        if(item.morph)reshape(item);
        const poses=part.poses||identity;
        const reach=(part.range||120)*(quality===0?.73:1);
        if(poses.length>item.capacity){
          item.capacity=poses.length;
          item.values=new Float32Array(item.capacity*item.stride);
        }
        for(let i=0;i<poses.length;i++){
          const pose=poses[i];
          const [x,y,z,a=0,scale=1,shown=true]=pose;
          if(!shown||!scale)continue;
          const p=site.world(x,y,z);
          // Use the same unculled anchor for both meshes and for the shadow
          // decal. Bounding spheres can differ slightly between levels.
          if(part.detail){
            const limit=part.detail.distance*(quality===0?.61:1);
            const far=Math.hypot(p.x-eye[0],p.y-eye[1],p.z-eye[2])>=limit;
            if(part.detail.far!==far)continue;
          }
          const c=Math.cos(a+site.origin[2]),s=Math.sin(a+site.origin[2]);
          const X=p.x+(mid[0]*c-mid[1]*s)*scale,Y=p.y+(mid[0]*s+mid[1]*c)*scale,Z=p.z+mid[2]*scale;
          const dist=Math.hypot(X-eye[0],Y-eye[1],Z-eye[2])-radius*scale;
          if((part.range<80&&dist>reach)||!visible(X,Y,Z,radius*scale+.12))continue;
          if(part.test&&!part.test(scene.viewer,pose))continue;
          instance(item,item.values,item.used++,p,pose,scale,c,s,i);
        }
        if(item.used){
          g.bindBuffer(B,item.instances);
          g.bufferData(B,item.values,g.DYNAMIC_DRAW,0,item.used*item.stride);
        }
      }
    }
    // Deform only when a fold changes. Use the same vertices in
    // the camera, reflected and shadow passes, including on low quality.
    function reshape({vbo,morph,part}){
      const t=part.shape.amount();
      if(t===morph.t)return;
      const {from,to,data}=morph;
      if(part.shape.deform)part.shape.deform(t,data);
      else for(let j=0;j<data.length;j+=12){
        for(let k=j;k<j+6;k++)data[k]=from[k]+t*(to[k]-from[k]);
      }
      g.bindBuffer(B,vbo);g.bufferSubData(B,0,data);
      morph.t=t;
    }
    // The cached campus shadow pass also needs occluders behind the eye.
    // Draw their complete instance list, then restore the culled camera list.
    let casters=new Float32Array(0);
    function shadow(){
      if(!active||!info.visible)return;
      const {site}=active;
      for(const item of chunks){
        if(item.transparent||item.part.range<8||item.part.detail?.far===false)continue;
        const poses=item.part.poses||identity;
        if(!poses.length)continue;
        if(item.used===poses.length){
          g.bindVertexArray(item.vao);
          g.drawArraysInstanced(g.TRIANGLES,0,item.count,item.used);
          continue;
        }
        const size=poses.length*item.stride;
        if(casters.length<size)casters=new Float32Array(size);
        let count=0;
        for(let i=0;i<poses.length;i++){
          const pose=poses[i],[x,y,z,a=0,scale=1,shown=true]=pose;
          if(!shown||!scale)continue;
          const w=site.world(x,y,z),rot=a+site.origin[2];
          instance(item,casters,count++,w,pose,scale,Math.cos(rot),Math.sin(rot),i);
        }
        if(!count)continue;
        g.bindVertexArray(item.vao);g.bindBuffer(B,item.instances);
        g.bufferData(B,casters,g.DYNAMIC_DRAW,0,count*item.stride);
        g.drawArraysInstanced(g.TRIANGLES,0,item.count,count);
        if(item.used)g.bufferData(B,item.values,g.DYNAMIC_DRAW,0,item.used*item.stride);
      }
      g.bindVertexArray(null);
    }
    function draw(uniforms,pick=false,flip=false,layer=0){
      if(!active||!info.visible)return;
      const {site}=active;
      const u=shader.u;
      if(!pick){
        uniforms(shader,flip);
        g.uniform4f(u.frameXY,site.origin[0],site.origin[1],site.c,site.s);
        g.uniform1i(u.artwork,6);
        g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_3D,volume);
        g.uniform1i(u.occupancy,7);
        g.uniform4fv(u.gridOrigin,field.origin);
        g.uniform3fv(u.gridScale,field.span);
        if(active.deckLamps){
          g.uniform4fv(u.deckLamps,active.deckLamps);
          g.uniform4fv(u['deckSpans[0]']||u.deckSpans,active.deckSpans);
        }else g.uniform4f(u.deckLamps,0,0,0,0);
        const light=active.taskLight;
        if(light)g.uniform4fv(u.taskLight,light);else g.uniform4f(u.taskLight,0,0,0,0);
        const lights=active.spots;
        g.uniform1i(u.lampCount,Math.min(api.maxLamps,lights.length/4));
        if(lights.length)g.uniform4fv(u['lamps[0]']||u.lamps,lights.slice(0,4*api.maxLamps));
      }
      let last,page,ceiling=null,bays=null;
      for(let pass=0;pass<(pick?1:2);pass++){
        if(pass){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)}
        for(const chunk of chunks){
          if(!chunk.used||chunk.transparent!==!!pass)continue;
          if(layer&&!!chunk.part.inHand!==(layer===1))continue;
          const zone=chunk.part.zone;
          if(!pick&&page!==chunk.part.atlas){
            page=chunk.part.atlas;
            g.activeTexture(g.TEXTURE6);g.bindTexture(T,textures.get(page).texture);
          }
          if(!pick&&last!==zone){
            last=zone;
            if(bays!==zone.bays){
              bays=zone.bays;
              g.uniform1i(u.bayRows,bays?bays.length/12:0);
              if(bays)g.uniform4fv(u['bayData[0]']||u.bayData,bays);
            }
            if(ceiling!==zone.ceiling){
              ceiling=zone.ceiling;
              if(ceiling){
                g.uniform4fv(u.lampGrid,ceiling.grid);
                g.uniform4fv(u.lampBounds,ceiling.limits);
              }
              g.uniform1f(u.lampZ,ceiling?.z||0);
            }
            g.uniform4fv(u.room,zone.bounds);
            g.uniform4fv(u.opening,zone.opening);
            g.uniform4fv(u.windowSize,zone.span);
            g.uniform4f(u.illumination,zone.floor,zone.height,zone.light,zone.indoor);
            g.uniform1f(u.curtain,zone.curtain);
            g.uniform1f(u.mediaOn,zone.media);
            if(zone.cooler)g.uniform4fv(u.cooler,zone.cooler);
            else g.uniform4f(u.cooler,0,0,0,0);
            if(zone.boardLight)g.uniform4fv(u.boardLight,zone.boardLight);
            else g.uniform4f(u.boardLight,0,0,0,0);
            const source=zone.projector||dark;
            g.uniform4f(u.projector,source[0],source[1],source[2],zone.projector?zone.media:0);
          }
          g.bindVertexArray(chunk.vao);
          g.drawArraysInstanced(g.TRIANGLES,0,chunk.count,chunk.used);
          if(!pick&&!flip){info.calls++;info.instances+=chunk.used;info.triangles+=chunk.count/3*chunk.used}
        }
      }
      if(!pick){g.depthMask(true);g.disable(g.BLEND)}
      g.bindVertexArray(null);
    }
    return {prepare,draw,shadow,stage,warmup};
  };
})();
