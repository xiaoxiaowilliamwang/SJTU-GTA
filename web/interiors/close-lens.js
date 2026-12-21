// Focus on objects examined at arm's length. Only the scenery goes to the
// lower resolution target. Real projection depth controls its circle of
// confusion. The held item and hand retain the original MSAA target.
'use strict';
(() => {
  const api=window.SJTUInteriors;
  const vertex=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const fragment=`#version 300 es
    precision highp float;
    precision highp sampler2D;
    in vec2 uv;
    uniform sampler2D backdrop,depthMap;
    uniform vec4 lens; // near plane, inverse focal distance, pupil radius in screen heights, aspect
    uniform vec2 pixels;
    out vec4 color;
    void main(){
      float depth=texture(depthMap,uv).r;
      float inverseZ=(1.-depth)/lens.x;
      float radius=min(.019,lens.z*abs(inverseZ-lens.y));
      vec2 extent=vec2(radius/lens.w,radius);
      float level=clamp(log2(max(.85,radius*pixels.y*.41)),0.,2.);
      vec3 rgb=textureLod(backdrop,uv,level).rgb;
      vec3 total=rgb*rgb;
      // Equal area points around the aperture, in linear light. Keep
      // the kernel fixed so stationary text does not shimmer.
      vec2 d=vec2(.0,1.);
      for(int i=1;i<=16;i++){
        d=mat2(-.73736888,.67549029,-.67549029,-.73736888)*d;
        vec3 ray=textureLod(backdrop,uv+d*extent*sqrt(float(i)/16.),level).rgb;
        total+=ray*ray;
      }
      color=vec4(sqrt(total/17.),1.);
      gl_FragDepth=depth;
    }`;
  api.closeLens=function(g,compile,stats){
    const ready=compile(vertex,fragment);
    const fb=g.FRAMEBUFFER,T=g.TEXTURE_2D;
    let shader,frame;
    const info=stats.lens={active:false,bytes:0};
    function free(){
      if(!frame)return;
      g.deleteTexture(frame.color);g.deleteTexture(frame.depth);
      g.deleteFramebuffer(frame.fbo);frame=null;
      info.bytes=0;info.width=info.height=0;
    }
    function texture(w,h,depth){
      const tex=g.createTexture();
      g.bindTexture(T,tex);
      g.texParameteri(T,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
      g.texParameteri(T,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      g.texParameteri(T,g.TEXTURE_MAG_FILTER,depth?g.NEAREST:g.LINEAR);
      g.texParameteri(T,g.TEXTURE_MIN_FILTER,depth?g.NEAREST:g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(T,g.TEXTURE_MAX_LEVEL,depth?0:2);
      g.texStorage2D(T,depth?1:3,depth?g.DEPTH_COMPONENT24:g.RGBA8,w,h);
      g.framebufferTexture2D(fb,depth?g.DEPTH_ATTACHMENT:g.COLOR_ATTACHMENT0,T,tex,0);
      return tex;
    }
    function prepare(site,w,h,quality){
      info.active=false;
      const shot=site?.merch;
      if(!shot||!quality){free();return null}
      if(!shot.active||!shot.focus||w<8||h<8)return null;
      const scale=Math.min(1,(quality===2?1024:800)/Math.max(w,h),
        Math.sqrt((quality===2?590000:370000)/(w*h)));
      const size=Math.max(4,Math.round(w*scale)),height=Math.max(4,Math.round(h*scale));
      if(frame&&(size!==frame.size||height!==frame.height))free();
      if(!frame){
        shader??=ready();
        g.activeTexture(g.TEXTURE8);
        const fbo=g.createFramebuffer();g.bindFramebuffer(fb,fbo);
        const color=texture(size,height,false),depth=texture(size,height,true);
        frame={fbo,color,depth,size,height};
        const status=g.checkFramebufferStatus(fb);
        g.bindFramebuffer(fb,null);
        if(status!==g.FRAMEBUFFER_COMPLETE){free();return null}
        info.width=size;info.height=height;info.bytes=Math.ceil(size*height*9.25);
      }
      info.active=true;info.focus=shot.focus;
      return frame;
    }
    function resolve(w,h,fy,near){
      g.bindFramebuffer(fb,null);g.viewport(0,0,w,h);
      g.bindVertexArray(null);g.useProgram(shader.p);
      g.activeTexture(g.TEXTURE8);g.bindTexture(T,frame.color);g.generateMipmap(T);
      g.activeTexture(g.TEXTURE9);g.bindTexture(T,frame.depth);
      const u=shader.u;
      g.uniform1i(u.backdrop,8);g.uniform1i(u.depthMap,9);
      g.uniform4f(u.lens,near,1/info.focus,.0039/fy,w/h);
      g.uniform2f(u.pixels,frame.size,frame.height);
      g.depthMask(true);g.depthFunc(g.ALWAYS);
      g.drawArrays(g.TRIANGLES,0,3);
      g.depthFunc(g.LEQUAL);
    }
    return {prepare,resolve};
  };
})();
