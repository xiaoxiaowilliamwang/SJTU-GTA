'use strict';
(() => {
  const api=window.SJTUInteriors;
  api.maxLamps=24;
  api.interiorVS=`
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 norm;
    layout(location=2) in vec4 finish;
    layout(location=3) in vec4 pose;
    layout(location=4) in vec3 axis;
    layout(location=7) in vec2 st;
    layout(location=8) in vec4 support;
    layout(location=9) in vec4 tilt;
    uniform vec4 frameXY;
    out vec3 localPos, normal, tint;
    out vec2 surface;
    out vec2 uv;
    flat out int kind;
    void main(){
      mat2 turn=mat2(axis.xy,vec2(-axis.y,axis.x));
      mat2 back=mat2(frameXY.z,-frameXY.w,frameXY.w,frameXY.z);
      vec3 p=pos,n=norm;
      int surfaceType=int(finish.w+.5);
      uv=st;
      if(surfaceType==45){
        // The palm follows the package as a rigid body. Fold the distal
        // fingers around the free edge. The web stops below the thumb pad.
        float reach=-support.x-p.x;
        if(reach>0.){
          float a=min(1.386,reach/.043);
          float s=sin(a),c=cos(a);
          float d=.033-p.z,tail=max(0.,reach-1.386*.043);
          p.x=-support.x-d*s-tail*c;
          p.z=.033-d*c+tail*s;
          n.xz=mat2(c,-s,s,c)*n.xz;
        }
        if(pos.z>.008){
          p.x+=support.y*(pos.z-.008);
          n.z-=support.y*n.x;
        }
      }
      if(surfaceType==34)p.x*=axis.z;
      if(surfaceType==33||surfaceType==55){
        // Intersect the inner cup frustum with a horizontal free surface.
        // Once the low lip is reached it sets the draining plane. The far
        // edge eventually hits the base instead of the opposite wall.
        vec2 slope=tilt.xy;
        float c=slope.x,s=slope.y;
        float k=.0098/.0693,r=.0245-.004*k;
        float h=min(axis.z*c,.0733*c-.0343*s);
        float lo=-(r*c+k*h)/max(.002,c-k*s);
        float hi=min((r*c+k*h)/(c+k*s),(h-.004*c)/max(.00001,s));
        float x=mix(lo,max(lo,hi),st.x),z=(h-x*s)/c;
        float radius=r+k*z;
        p=vec3(x,(st.y*2.-1.)*sqrt(max(0.,radius*radius-x*x)),z);
        n=vec3(s,0.,c);uv=p.xy/radius;
        if(surfaceType==55){
          // Opaque foam reuses the same conic section as drinking water.
          // Its square drawing stays within the liquid as the level drops.
          uv=finish.xy+finish.z*vec2(st.x,.5-p.y/.0686);
          surfaceType=7;
        }
      }
      // Generic attribute 9 defaults to (0,0,0,1) for stationary pieces.
      if(tilt.xy!=vec2(0.)){
        mat2 roll=mat2(tilt.zw,vec2(-tilt.w,tilt.z));
        mat2 pitch=mat2(tilt.xy,vec2(-tilt.y,tilt.x));
        p.yz=roll*p.yz;n.yz=roll*n.yz;
        p.xz=pitch*p.xz;n.xz=pitch*n.xz;
      }
      vec3 world=pose.xyz+vec3(turn*p.xy,p.z)*pose.w;
      localPos=vec3(back*(world.xy-frameXY.xy),world.z);
      normal=vec3(back*turn*n.xy,n.z);
      tint=finish.rgb;
      kind=surfaceType==34?4:surfaceType;
      // Project in object space. A stable instance index offsets the cut
      // of wood and cloth even after culling, rotation or moving a desk.
      vec3 dN=abs(norm);
      surface=dN.z>.55?pos.xy:(dN.x>dN.y?pos.yz:pos.xz);
      if(kind==15&&finish.g!=0.){
        // Local bounds of the supporting page. Fade the small nib mark
        // sooner than the broad shadow as the pen lifts off the page.
        surface=support.xy+mat2(support.zw,vec2(-support.w,support.z))*pos.xy;
        tint.r*=1.-(finish.g<0.?smoothstep(.0,.007,axis.z):.58*smoothstep(.0,.019,axis.z));
      }
      if(kind==42)tint.r=axis.z; // Page angle at the spine.
      if(kind==35)tint.r=axis.z; // Power follows the laptop hinge.
      if(kind==29)uv.x=st.x-axis.z; // Pen time relative to this stroke.
      if(kind==48)uv.x+=fract(axis.z*.75265)*4.68;
      if(kind==57){
        float seed=fract(axis.z*.75487767)-.5;
        tint+=seed*vec3(.137,.131,.043);
      }
      if(kind==26)surface=st; // Cumulative metres along curved brickwork.
      if(kind==1||kind==4||kind==17||kind==30)surface+=fract(axis.z*vec2(.75487767,.56984029))*9.4;
      vec3 d=world-eye;
      float z=dot(d,frontV);
      gl_Position=vec4(dot(d,rightV)/proj.x,dot(d,upV)/proj.y,z-2.*nearClip,z);
    }`;
  api.interiorFS=`
    in vec3 localPos,normal,tint;
    in vec2 surface;
    in vec2 uv;
    flat in int kind;
    out vec4 color;
    uniform sampler2D artwork;
    uniform sampler2D reflected;
    uniform vec2 resolution;
    uniform int reflectionPass;
    uniform float reflectionPlane;
    uniform vec4 deckLamps,deckSpans[2];
    uniform vec4 pane; // local XY normal, signed offset and fade at the edges
    // Sample the actual atrium or hall using the campus reflection buffer.
    // Rough stone broadens the lobe more than the flat glass rooflights.
    vec3 reflectionAt(float spread,vec2 offset){
      vec2 t=gl_FragCoord.xy/resolution+offset;
      vec2 d=vec2(spread)*vec2(.72,1.);
      return .36*texture(reflected,t).rgb+
        .16*(texture(reflected,t+d).rgb+texture(reflected,t-d).rgb+
             texture(reflected,t+vec2(d.y,-d.x)).rgb+texture(reflected,t+vec2(-d.y,d.x)).rgb);
    }
    vec3 reflection(float spread){return reflectionAt(spread,vec2(0.));}
    uniform highp sampler2DShadow buildingShade;
    uniform highp sampler3D occupancy;
    uniform vec4 gridOrigin;
    uniform vec3 gridScale;
    uniform vec4 lamps[${api.maxLamps}];
    uniform int lampCount;
    uniform vec4 taskLight;
    // Chilled case half-width, strip centre Y, bottom shelf Z and pitch.
    uniform vec4 cooler;
    // Broad cones into the room sample density at each physical scale.
    float structureAO(vec3 p,vec3 n){
      vec3 uvw=(p-gridOrigin.xyz)*gridScale;
      vec3 dp=gridScale*gridOrigin.w;
      float near=textureLod(occupancy,uvw+n*dp*1.61,1.33).r;
      float mid=textureLod(occupancy,uvw+n*dp*3.24,2.48).r;
      float far=textureLod(occupancy,uvw+n*dp*7.7,3.65).r;
      float cover=textureLod(occupancy,uvw+(n*3.7+vec3(0,0,4.3))*dp,3.).r;
      return 1.-min(.53,.39*near+.32*mid+.27*far+.31*cover*max(n.z,0.));
    }
    vec3 spotlights(vec3 p,vec3 n){
      float glow=0.;
      for(int i=0;i<${api.maxLamps};++i){
        if(i>=lampCount)break;
        vec3 d=lamps[i].xyz-p;
        float q=dot(d,d)/(lamps[i].w*lamps[i].w);
        float a=max(1.-q,0.);
        glow+=a*a*(.17+.91*max(dot(n,normalize(d)),0.))/(1.+3.2*q);
      }
      return vec3(1.,.789,.533)*glow;
    }
    uniform vec2 shadowTexel;
    float shadeAt(vec3 pos,vec3 n) {
      vec3 q=(lightMatrix*vec4(pos+n*shadowTexel.y*.66,1.)).xyz*.5+.5;
      float rim=max(abs(q.x-.5),abs(q.y-.5));
      if(rim>.5||q.z<0.||q.z>1.)return 1.;
      q.z-=.000067+shadowTexel.y*(1.-abs(dot(n,sun)))*.00174;
      float a=texture(buildingShade,q);
      if(quality>0.){
        vec3 t=vec3(.72*shadowTexel.x,.72*shadowTexel.x,0.);
        a=(a+texture(buildingShade,q+t)+texture(buildingShade,q-t)
           +texture(buildingShade,q+vec3(t.x,-t.y,0.))+texture(buildingShade,q+vec3(-t.x,t.y,0.)))*.2;
      }
      return mix(a,1.,smoothstep(.41,.498,rim));
    }
    uniform vec4 frameXY;
    uniform vec4 room;
    uniform vec4 opening;
    uniform vec4 windowSize;
    // Optional rows of recessed panels, in the same local wall frame
    // as the main doorway. Each row packs centres, clear size and bars.
    uniform int bayRows;
    uniform vec4 bayData[15];
    uniform vec4 illumination;
    uniform float curtain;
    uniform float mediaOn;
    uniform vec4 projector;
    uniform vec4 boardLight;
    uniform vec4 lampGrid;   // first centre, pitch
    uniform vec4 lampBounds; // Last index and half extents. (r,0) is a disc.
    uniform float lampZ;
    // Daylight control at the row closest to the windows. Closing the
    // curtains or losing daylight returns the group to full output.
    float panelPower(vec2 xy){
      float depth=max(0.,opening.z-dot(xy,opening.xy));
      float gain=(1.-night)*(1.-rain*.68)*(1.-curtain);
      return 1.-.51*gain/(1.+.162*depth*depth);
    }
    // Integrate a compact neighbourhood. The smooth cutoff and derivative
    // both vanish where a cell leaves the 3 x 3 region on either axis.
    vec4 directPanels(vec3 p,vec3 n){
      vec2 grid=(p.xy-lampGrid.xy)/lampGrid.zw;
      vec2 near=round(grid);
      vec3 sum=vec3(0.);
      float diffuse=0.;
      float z=max(lampZ-p.z,0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 index=near+vec2(float(i),float(j));
        if(any(lessThan(index,vec2(0)))||any(greaterThan(index,lampBounds.xy)))continue;
        vec2 offset=index-grid;
        float fade=1.-smoothstep(.82,1.5,length(offset));
        vec3 d=vec3(offset*lampGrid.zw,z);
        float inv=inversesqrt(dot(d,d)+.65);
        float w=fade*panelPower(p.xy+d.xy)*z*inv*inv*inv;
        sum+=w*d*inv;
        diffuse+=w*max(dot(d*inv,n),0.);
      }
      float area=lampGrid.z*lampGrid.w;
      return vec4(normalize(sum+vec3(0.,0.,.002)),diffuse*(.176*area+.989));
    }
    float lampEdge(vec2 offset){
      if(lampBounds.w==0.)return length(offset)-lampBounds.z;
      vec2 d=abs(offset)-lampBounds.zw;
      return length(max(d,0.))+min(0.,max(d.x,d.y));
    }
    float lampImage(vec3 p,vec3 n,vec3 v,float spread){
      vec3 ray=reflect(-v,n);
      if(ray.z<.025||lampZ<=p.z)return 0.;
      vec2 q=p.xy+ray.xy*((lampZ-p.z)/ray.z);
      vec2 index=clamp(round((q-lampGrid.xy)/lampGrid.zw),vec2(0),lampBounds.xy);
      vec2 centre=lampGrid.xy+index*lampGrid.zw;
      float edge=lampEdge(q-centre);
      float footprint=1.-smoothstep(-spread,spread*1.35,edge);
      float glow=.103*exp(-4.82*max(edge,0.));
      return (.274*footprint+glow)*panelPower(centre);
    }
    float hash21(vec2 p) {
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      q+=dot(q,q.yzx+19.19);
      return fract((q.x+q.y)*q.z);
    }
    // Horizontal period in cells. Both sides of the seam select
    // the same knots, including when bark UVs are offset per tree.
    float barkNoise(vec2 p,float count){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      float a=mod(i.x,count),b=mod(i.x+1.,count);
      return mix(mix(hash21(vec2(a,i.y)),hash21(vec2(b,i.y)),f.x),
                 mix(hash21(vec2(a,i.y+1.)),hash21(vec2(b,i.y+1.)),f.x),f.y);
    }
    float fb(vec2 p) {
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
        mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
    }
    // Millimetre beads stick to exposed panes. A few larger drops slide
    // down independently and leave short, thinning trails.
    vec2 glassRain(vec2 st,float detail){
      vec2 q=st*29.;
      vec2 id=floor(q);
      float seed=hash21(id);
      vec2 d=fract(q)-.22-.56*vec2(seed,hash21(id+14.));
      float r=.045+.086*fract(seed*15.15);
      d.y*=.88;
      float a=length(d);
      float bead=(1.-smoothstep(r-.022,r+.02,a))*step(.42,seed);
      float light=dot(d/r,vec2(-.44,.88));
      float lane=floor(st.x*12.6);
      float t=hash21(vec2(lane,87.));
      float v=st.y*1.19+t*42.+tick*(.109+.127*t)+.019*sin(tick*2.3+t*26.);
      float dy=fract(v)-.11;
      float cx=fract(st.x*12.6)-.17-.66*hash21(vec2(lane,floor(v)));
      cx+=.022*sin(42.*st.y+t*17.)+.036*sin(st.y*16.+lane);
      vec2 b=vec2(cx,dy*5.7);
      float slide=1.-smoothstep(.052,.079,length(b));
      float trail=(1.-smoothstep(.009,.028,abs(cx)))*(1.-smoothstep(.016,.47,dy))*step(.0,dy);
      float opacity=(.23*bead+.35*slide+.104*trail)*detail;
      float sparkle=bead*(.09+.77*smoothstep(.18,.77,light))+slide*(.12+.79*smoothstep(.0,.048,b.y));
      return vec2(opacity,sparkle*detail);
    }
    // A short capillary wave spreads out from a drop on wet paving.
    vec2 ripple(vec2 p){
      vec2 cell=floor(p);
      float a=hash21(cell+12.3)+tick*1.31;
      vec2 d=fract(p)-.29-.42*vec2(hash21(cell+floor(a)),hash21(cell+11.8-floor(a)));
      float r=length(d),age=fract(a);
      float t=r-.237*age;
      return d/max(.0001,r)*sin(t*152.)*exp(-abs(t)*41.)*(1.-age)*smoothstep(.0,.15,age);
    }
    float edge(float x,float minX,float maxX,float feather) {
      return smoothstep(minX-feather,minX+feather,x)*(1.-smoothstep(maxX-feather,maxX+feather,x));
    }
    vec2 edgeLines(vec2 p,vec2 width) {
      vec2 f=max(fwidth(p),vec2(.0003));
      vec2 d=abs(fract(p+.5)-.5);
      return (1.-smoothstep(width-.55*f,width+.55*f,d))*clamp(width/f*2.,0.,1.);
    }
    vec2 recessedLight(vec3 p,vec3 l,vec2 d,float side){
      float glow=0.,beam=0.;
      vec2 along=vec2(-d.y,d.x);
      for(int i=0;i<5;i++){
        if(i>=bayRows)break;
        // Aperture is the intersection of the outer frame and the
        // inner reveal. Both ends have to clear the *same* window.
        vec4 row=bayData[3*i],pane=bayData[3*i+1],bars=bayData[3*i+2];
        // Negative pitch faces the opposite direction (terrace
        // glazing across from the dining room's south windows).
        float direction=sign(row.z);
        row.z=abs(row.z);
        // A negative count means the reveal follows the adjacent wall.
        // Rotate the frame a quarter turn, then solve in those axes.
        bool crossWall=row.w<0.;
        vec2 wall=crossWall?along:d;
        vec2 tangent=crossWall?-d:along;
        float u=crossWall?dot(tangent,p.xy):side;
        row.w=crossWall?-row.w-1.:row.w;
        float depth=row.y-direction*dot(wall,p.xy);
        if(depth<-.035)continue;
        float nearest=clamp(round((u-row.x)/row.z),0.,row.w);
        float lateral=max(0.,abs(u-(row.x+nearest*row.z))-pane.x);
        float lift=clamp(p.z,pane.y,pane.z)-p.z;
        float skyFactor=smoothstep(0.,.73,pane.z-pane.y);
        glow+=.634*skyFactor/(1.+.108*depth*depth+.317*lateral*lateral+.185*lift*lift);
        float normalLight=dot(wall,l.xy)*direction;
        if(normalLight<=.045||depth<=0.||pane.z<=pane.y)continue;
        vec2 ray=vec2(dot(tangent,l.xy),l.z)/normalLight;
        vec2 q=vec2(u,p.z)+ray*depth;
        float k=clamp(round((q.x-row.x)/row.z),0.,row.w);
        q.x-=row.x+row.z*k;
        vec2 inner=q-min(depth,pane.w)*ray;
        float pen=.007+.012*depth/normalLight;
        float openingX=1.-smoothstep(pane.x-pen,pane.x+pen,max(abs(inner.x),abs(q.x)));
        float openingZ=smoothstep(pane.y-pen,pane.y+pen,min(inner.y,q.y))*
                   (1.-smoothstep(pane.z-pen,pane.z+pen,max(inner.y,q.y)));
        float beamZ=bars.x+bars.y*clamp(round((q.y-bars.x)/bars.y),1.,3.);
        float clearY=smoothstep(.024-pen,.024+pen,abs(q.y-beamZ));
        float mullion=bars.w==0.?abs(abs(q.x)-bars.z):min(abs(q.x-bars.z),abs(q.x-bars.w));
        float clearX=smoothstep(.024-pen,.024+pen,mullion);
        beam=max(beam,openingX*openingZ*clearX*clearY);
      }
      return vec2(glow,beam);
    }
    // Project a ray up through the atrium roof in the building frame.
    // Both grids are real geometry: the thin glazing bars inside and
    // the broad structural beams on the exterior tile above them.
    float throughRoof(vec3 p,vec3 d){
      if(d.z<.15)return 0.;
      float travel=(opening.z-p.z)/d.z;
      vec2 q=p.xy+d.xy*travel;
      float pen=.019+.00465*travel;
      vec2 border=min(q-room.xy,room.zw-q)-.167;
      float clear=smoothstep(-pen,pen,min(border.x,border.y));
      float strut=abs(fract((q.x-windowSize.x)/windowSize.z+.5)-.5)*windowSize.z;
      vec2 top=q+d.xy*(.36/d.z);
      float beam=abs(fract((top.x-windowSize.y)/windowSize.w+.5)-.5)*windowSize.w;
      return clear*smoothstep(.069-pen,.069+pen,strut)*smoothstep(.128-pen,.128+pen,beam);
    }
    vec2 roofLight(vec3 p,vec3 l){
      vec2 r=(p.xy-(room.xy+room.zw)*.5)/max(1.,opening.z-p.z);
      // Projected solid angle falls with distance and obliquity. The
      // inner balconies shade the perimeter beds but leave a light path.
      vec2 e=min(p.xy-room.xy,room.zw-p.xy);
      float well=1./(1.+dot(r,r));
      float falloff=mix(.65,1.,smoothstep(.05,2.19,min(e.x,e.y)));
      return vec2(1.06*well*well*falloff,.724*throughRoof(p,l));
    }

    // A diffuse skylight term plus a narrower beam through the glazed bay.
    // Intersect the sun ray with the window in metres, including mullion shadows.
    vec2 daylight(vec3 p,vec3 l) {
      if(opening.w<-.5)return roofLight(p,l);
      // Some rooms only have a row of deep window openings. Don't
      // illuminate the solid wall between them as a continuous window.
      if(opening.w<.5 && bayRows<=0)return vec2(.12,0.);
      vec2 d=opening.xy;
      vec2 right=vec2(-d.y,d.x);
      if(opening.w<.5)return recessedLight(p,l,d,dot(p.xy,right));
      float wallDist=opening.z-dot(p.xy,d);
      float side=dot(p.xy,right);
      float along=clamp(side,windowSize.x,windowSize.y)-side;
      float rise=clamp(p.z,windowSize.z,windowSize.w)-p.z;
      float sky=1./(1.+.075*wallDist*wallDist+.27*along*along+.11*rise*rise);
      float ray=wallDist/max(dot(l.xy,d),.001);
      vec3 q=p+ray*l;
      float u=dot(q.xy,right), pen=.009+.009*max(ray,0.);
      float beam=edge(u,windowSize.x,windowSize.y,pen)*edge(q.z,windowSize.z,windowSize.w,pen);
      float bar=abs(fract((u-windowSize.x)/opening.w+.5)-.5)*opening.w;
      beam*=smoothstep(.028-pen,.028+pen,bar)*smoothstep(.033-pen,.033+pen,abs(q.z-windowSize.w+.54));
      beam*=step(0.,ray)*step(.045,dot(l.xy,d));
      float open=1.-curtain;
      float uncovered=edge(u,mix(windowSize.x,windowSize.y,curtain*.5),
         mix(windowSize.y,windowSize.x,curtain*.5),pen);
      beam*=mix(uncovered,1.,open*.08);
      if(bayRows>0){
        vec2 bays=recessedLight(p,l,d,side);
        sky=max(sky,bays.x);
        beam=max(beam,bays.y*open);
      }
      return vec2(sky*(.14+.86*open),beam);
    }
    // GGX microfacet term with Schlick Fresnel. Roughness is per surface.
    vec3 highlight(vec3 n,vec3 l,vec3 v,float rough,vec3 f0) {
      vec3 h=normalize(l+v);
      float nh=max(dot(n,h),.001), nl=max(dot(n,l),0.), nv=max(dot(n,v),.01);
      float a2=pow(rough,4.);
      float b=nh*nh*(a2-1.)+1.;
      float D=a2/max(3.14159*b*b,.0001);
      float k=(rough+1.)*(rough+1.)*.125;
      float G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);
      vec3 F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.);
      return min(vec3(1.4),D*G*F/(4.*nv+.02));
    }
    void main(){
      mat2 back=mat2(frameXY.z,-frameXY.w,frameXY.w,frameXY.z);
      vec3 e=vec3(back*(eye.xy-frameXY.xy),eye.z),l=vec3(back*sun.xy,sun.z);
      vec3 p=localPos, v=normalize(e-p), n=normalize(normal);
      if(reflectionPass==1){
        if(pane.w>0.?dot(p.xy,pane.xy)<pane.z+.171:p.z<reflectionPlane+.013)discard;
      }
      if(kind==29&&uv.x>0.)discard;
      if(dot(v,n)<0.)n=-n;
      vec3 base=tint;
      if(kind==33){
        float r=length(uv);
        float rim=smoothstep(.89,.996,r);
        vec2 wave=vec2(sin(9.*r-tick*6.1),cos(8.*r-tick*5.8));
        vec3 wn=normalize(n+vec3(.018*wave+.24*uv*rim,0.));
        vec3 spec=reflect(-v,wn);
        float band=exp(-95.*pow(abs(spec.x-.32+.36*spec.y),2.));
        float glint=smoothstep(.14,.85,spec.z)*(.4*band+.16*rim);
        float fresnel=pow(1.-max(.0,dot(v,wn)),4.);
        float light=.67+.19*illumination.z+.14*(1.-night);
        vec3 water=vec3(.48,.65,.688)+vec3(.86,.94,.97)*(glint+.28*fresnel);
        color=vec4(grade(water*light),.54+.18*rim+.21*fresnel);return;
      }
      if(kind==32){
        // Steam drifts as it rises from the surface. The two crossed sheets
        // are much fainter near the rim and vanish before the nozzle.
        float h=1.-uv.y,phase=tick*1.68+tint.r*6.;
        float plume=sin(h*8.-phase)*(.038+.071*h);
        float curl=fb(vec2(uv.x*3.42+phase*.1,5.*h-phase));
        float x=uv.x-.5-plume-.085*(curl-.5);
        float volume=(1.-smoothstep(.024,.132+.267*h,abs(x)))*curl;
        float fade=(1.-smoothstep(.213,1.,h))*smoothstep(.0,.13,h);
        color=vec4(vec3(.92,.951,1.)*(1.-night*.36),.24*volume*fade);
        return;
      }
      if(kind==27){
        // Channel lettering shares the existing atlas. Red carries
        // coverage, green distinguishes backlit faces from the metal return.
        vec2 mask=texture(artwork,uv).rg;
        vec3 painted=mix(base,vec3(1.,.988,.911),mask.g/max(mask.r,.001));
        color=vec4(grade(painted),mask.r);return;
      }
      if(kind==15){
        float a=1.-smoothstep(.075,1.,length((uv-.5)*2.));
        vec2 gap=abs(tint.gb)-abs(surface);
        float clip=tint.g==0.?1.:smoothstep(.0,.004,min(gap.x,gap.y));
        color=vec4(.024,.025,.033,clip*a*a*tint.r);return;
      }
      vec2 st=surface;
      float detail=1.-smoothstep(.004,.036,length(fwidth(st)));
      float grain=hash21(floor(st*650.))-.5;
      float large=fb(st*2.55)-.5;
      float rough=.75, metal=0., relief=.0;
      float ground=illumination.x,h=illumination.y;
      float z=p.z-ground;
      float lit=illumination.z, indoor=illumination.w;
      float alpha=1.;
      if(kind==1||kind==22||kind==41){
        float curl=fb(st*vec2(1.1,4.7))+.22*fb(st*6.);
        vec2 fibers=vec2(st.y*1.83,st.x*49.+curl*4.);
        float line=fb(fibers)+.36*fb(fibers*vec2(2.2,4.1))-.68;
        base*=1.+.065*large+.11*line+.045*detail*grain;
        relief=line*.0012;rough=.41+.08*line;
        if(kind==22){
          vec2 plank=st*vec2(.638,6.437);
          plank.x+=hash21(vec2(floor(plank.y),5.5));
          vec2 seams=edgeLines(plank,vec2(.001,.0085));
          float lip=max(seams.x,seams.y);
          base*=.97+.144*(hash21(floor(plank))-.5)-.226*lip;
          relief-=.00084*lip;rough=.31+.09*line+.22*lip;
        }
      }else if(kind==39){
        // Cross boards, laid in metres, with staggered ends. Filter both
        // axes independently before offsetting the longitudinal course.
        vec2 deck=st*vec2(7.407407,.31746);
        float row=floor(deck.x);
        vec2 fw=max(fwidth(deck),vec2(.0001));
        deck.y+=.827*hash21(vec2(row,6.72));
        vec2 local=fract(deck);
        vec2 board=floor(deck);
        vec2 dist=min(local,1.-local);
        vec2 joint=vec2(.0148,.00064);
        vec2 seams=(1.-smoothstep(joint-.79*fw,joint+.79*fw,dist))*clamp(joint/fw*1.81,0.,1.);
        float lip=max(seams.x,seams.y);
        float seed=hash21(board);
        vec2 knot=(local-.17-.659*vec2(seed,hash21(board+3.14)))*vec2(5.9,44.);
        float radius=length(knot)+.18*(fb(knot*2.1+seed)-.5);
        float knots=smoothstep(.616,.728,hash21(board+.12))*detail;
        float core=exp(-radius*radius*4.68)*knots;
        float rings=cos(35.*radius)*knots*(1.-smoothstep(.28,1.15,radius));
        vec2 px=fwidth(st);
        float fine=1.-smoothstep(.00068,.0033,max(px.x,px.y));
        float fibres=1.-smoothstep(.005,.018,px.x);
        float curl=fb(vec2(st.x*8.,st.y*.92))+.18*fb(st*6.4);
        vec2 cut=st*vec2(53.,2.12)+seed*17.6;
        cut.x+=2.39*curl-2.9*knot.x*core;
        float fibre=fb(cut)-.5;
        float vein=fb(cut*vec2(4.53,1.44))-.5;
        float weather=fb(st*vec2(1.57,.497))-.5;
        float stain=fb(st*vec2(14.,3.82))-.5;
        float mottle=.043*grain*fine+.127*vein*fine+.143*fibre*fibres+.099*large+.064*rings;
        vec2 hole=(vec2(abs(local.x-.5),dist.y)-vec2(.252,.0128))*vec2(.135,3.15);
        float screw=(1.-smoothstep(.002,.0057,length(hole)))*detail;
        base*=1.+.237*(seed-.5)+.208*weather+.16*stain+mottle;
        base=mix(base,vec3(.615,.535,.454),.194+.317*weather);
        base*=1.-.61*lip-.53*screw-.392*core;
        relief=.00059*fibre*fibres+.00021*vein*fine-.00197*lip-.0013*screw;
        rough=.448+.117*stain+.11*weather+.18*lip+.05*vein*fine;
      }else if(kind==38){
        float tuft=fb(st*vec2(27.,41.))-.5;
        float clump=fb(st*7.)-.5;
        float strands=fb(st*vec2(169.,332.))-.5;
        base*=1.+.27*large+.265*clump+.42*tuft+.32*strands*detail+.21*detail*grain;
        base+=vec3(.087,.036,-.04)*smoothstep(.12,.33,clump+large);
        rough=.98;relief=.0057*tuft+.00094*strands*detail;
      }else if(kind==57){
        // Radial veins, thinner branches and the curled, light rim of the pad.
        float r=length(uv);
        float a=atan(uv.y,uv.x+.00001)*2.38732;
        float stripe=abs(fract(a+.5)-.5)*r;
        float w=clamp(length(fwidth(uv)),.002,1.);
        float veins=(1.-smoothstep(.002,.009+w,stripe))*.013/(w+.013);
        float fine=cos((r+stripe*.31)*127.)*(1.-smoothstep(.011,.07,w));
        float rim=smoothstep(.92,.998,r);
        float wax=fb(st*18.)-.5;
        base*=.703+r*.316+.108*large+.116*wax+.028*fine+.033*grain;
        base+=vec3(.116,.117,.041)*(veins+.83*rim);
        relief=.00084*veins+.00014*fine+.00041*wax;
        rough=.486+.151*wax-.136*rain;
      }else if(kind==58){
        float blush=smoothstep(.171,1.,uv.x);
        float fibre=cos(uv.y*26.+uv.x*3.95)*detail;
        base=mix(vec3(1.,.874,.683),base,blush);
        base*=.737+.279*blush+.113*abs(uv.y)+.042*fibre;
        rough=.509;
        relief=.00024*fibre;
      }else if(kind==37){
        // Signed blade coordinates survive rotation, scaling and the low
        // polygon fallback. Filter the fine ribbing before it shimmers.
        float d=abs(uv.y),w=max(fwidth(uv.y),.001);
        float rib=1.-smoothstep(.012,.04+w,d);
        float stripes=.5+.5*cos((uv.x-.225*d)*105.);
        float side=1.-smoothstep(.64,1.,d);
        float open=smoothstep(-.13,.734,uv.x);
        base*=.49+.49*open+.058*side+.078*large;
        base+=vec3(.133,.129,.061)*rib/(1.+4.4*w);
        base+=vec3(.067,.049,.018)*(.563-side+stripes*detail)*open;
        rough=.663+.1*side-.095*open;
      }else if(kind==30){
        // Fine, longitudinal grain on the pale laminated tables.
        vec2 cut=vec2(st.x*1.43,st.y*106.);
        cut.y+=.71*fb(st*vec2(2.3,9.1));
        float strand=fb(cut)-.5;
        float line=fb(cut*vec2(4.,1.79))-.5;
        base*=1.+.067*strand+.052*detail*(line+grain)+.043*large;
        relief=.00024*strand;rough=.51+.072*line;
      }else if(kind==2){
        rough=.28+.1*large;metal=.78;base*=1.+grain*.09*detail;
      }else if(kind==3||kind==13||kind==18||kind==25){
        float pitch=kind==18?.6:kind==13?.88:.76;
        vec2 q=st/pitch;
        if(kind==18){q*=vec2(1.,2.);q.x+=mod(floor(q.y),2.)*.5;}
        vec2 seam=edgeLines(q,vec2(.0017/pitch));
        float grout=max(seam.x,seam.y);
        float chip=hash21(floor(st*160.))-.5;
        float stone=(fb(st*20.)-.5)*.09+.055*large+grain*.135*detail;
        if(kind==13)stone+=.26*chip*detail;
        if(kind==18)stone=fb(st*vec2(6.,130.))*.05-.02+.04*large;
        base*=1.+stone+.046*(hash21(floor(q))-.5)-grout*.24;
        rough=.35+.12*large+grout*.4;
        relief=.0014*stone-.0009*grout;
      }else if(kind==4||kind==17){
        float thread=sin(st.x*1250.)*sin(st.y*1220.)*.5;
        base*=1.+.09*detail*(thread+grain)+.061*large;
        rough=kind==4?.94:.49;
        relief=.00023*(grain+thread);
      }else if(kind==5||kind==16||kind==24||kind==53){
        vec3 r=reflect(-v,n);
        float f=pow(1.-max(.0,dot(n,v)),4.);
        float env=smoothstep(-.3,.5,r.z);
        float streak=fb(vec2(st.x*18.,st.y*2.));
        base=mix(vec3(.1,.2,.24),vec3(.72,.87,.96),.24+.7*env);
        base+=.10*streak+pow(max(dot(r,l),.0),48.)*.9;
        base*=1.-night*.67;
        if(opening.w<-.5&&n.z>.99&&kind==5){
          // The oculi share one reflection atlas. The roof has two grids
          // at different heights, also visible when looking into a well.
          float skyRay=throughRoof(p,r);
          float daylightGain=(1.-night)*(1.-.59*rain);
          vec3 reflected=base*vec3(.67,.77,.83);
          if(reflectionPass==2&&abs(p.z-reflectionPlane)<.119){
            reflected=reflection(.00053)*vec3(.96,1.025,1.08);
          }
          vec3 skylight=mix(vec3(.524,.715,.88),vec3(.91,.982,1.),r.z);
          reflected=mix(reflected,skylight,skyRay*daylightGain*.864);
          float coat=.667+.278*f+.238*daylightGain*skyRay;
          color=vec4(mix(reflected,vec3(.087,.411,.474),.072),min(coat,.968));return;
        }
        if(reflectionPass==2&&abs(p.z-reflectionPlane)<.119&&n.z>.99){
          color=vec4(mix(reflection(.00062),vec3(.31,.632,.69),.246),.54+.398*f);return;
        }
        float opacity=(.088+f*.42+streak*.035)*(kind==16?1.5:1.);
        if(kind==53&&dot(v,normal)>.0&&night<1.){
          // The planar target may be busy with the wet ground. Reuse the
          // campus building / tree height atlas in the same world frame.
          mat2 toWorld=transpose(back);
          vec3 ray=vec3(toWorld*r.xy,r.z);
          vec3 point=vec3(toWorld*(p.xy+n.xy*.61)+frameXY.xy,p.z);
          base=mix(campusGlass(point,ray,detail,large),base,.147);
        }
        if(reflectionPass==3&&kind!=16){
          float side=abs(dot(n.xy,pane.xy));
          float plane=abs(dot(p.xy,pane.xy)-pane.z);
          float weight=pane.w*smoothstep(.951,.998,side)*(1.-smoothstep(.44,.753,plane));
          if(weight>.001){
            vec2 jitter=vec2(streak-.5,large)*.00131;
            vec3 image=reflectionAt(.00085,jitter);
            base=mix(base,image*vec3(.919,.974,1.02),.94*weight);
            float coat=kind==5?.219:.416;
            opacity=mix(opacity,(coat+.51*f)*(1.-.26*night),weight);
          }
        }
        if(cooler.w>0.&&kind==5&&p.y>cooler.y-.32&&p.y<cooler.y-.098&&abs(p.x)<cooler.x){
          // Coating and condensation stay with the sliding leaf. Cooler
          // metal at the perimeter collects mist, leaving the centre clear.
          vec2 along=vec2(.805-abs(st.x),.846-abs(st.y-1.099));
          float rim=min(along.x,along.y);
          float haze=(1.-smoothstep(-.016,.153,rim+.084*large));
          float trace=0.;
          if(quality>.5&&detail>.01&&rim<.21){
            vec2 g=st*vec2(147.,106.);
            float a=hash21(floor(g));
            vec2 q=fract(g)-.22-.56*vec2(a,fract(a*123.));
            float rad=.078+.139*fract(a*56.);
            trace=(1.-smoothstep(rad-.05,rad+.04,length(q)))*step(.39,a)*detail;
            base+=.71*trace*clamp(.5+q.y*3.7,0.,1.);
          }
          float streak=lampImage(p,n,v,.077)*lit;
          float fog=haze*(.106+.059*large+.23*trace);
          base=mix(base,vec3(.811,.945,.960),haze*.46)+vec3(.58,.61,.59)*streak;
          opacity=min(.72,(.071+.311*f)+fog+.184*streak);
        }
        if(kind==53){
          // Solar-control coating on the south curtain wall. Exterior
          // daylight competes with transmitted room light. Fade into the
          // clear inner surface when the camera crosses the threshold.
          float depth=dot(e-p,normalize(normal));
          float daylight=(1.-night)*smoothstep(.0,1.34,depth)*(1.-.29*rain);
          float solar=daylight*(.57+.43*smoothstep(1.14,9.2,depth));
          base*=mix(vec3(1.),tint,solar);
          opacity=mix(opacity,.777+.144*f,solar);
        }
        if((kind==24||kind==53)&&rain>.5&&quality>0.&&detail>.001){
          vec2 beads=glassRain(st,detail);
          base=mix(base,vec3(.063,.117,.154)+vec3(.94,.98,1.)*beads.y,clamp(beads.x*3.42,0.,1.));
          opacity+=beads.x;
        }
        color=vec4(grade(base),opacity);return;
      }else if(kind==6||kind==20||kind==59){
        float power=kind==59?min(1.,night+amber*.32+rain*.233):kind==6?1.:lit;
        if(kind==20&&lampZ>0.){
          vec2 cell=round((p.xy-lampGrid.xy)/lampGrid.zw);
          vec2 offset=p.xy-lampGrid.xy-cell*lampGrid.zw;
          float edgeLight=smoothstep(-.005,.031,-lampEdge(offset));
          float diffuser=.006*grain+.014*detail*cos(825.*offset.x)*cos(825.*offset.y);
          power*=panelPower(p.xy-offset);
          vec3 on=base*(.914+.114*edgeLight+diffuser);
          vec3 off=base*((.226+.34*(1.-night))*(.89+.11*edgeLight)+diffuser);
          color=vec4(mix(off,on,power),1.);return;
        }
        color=vec4(mix(base*(.37+.18*(1.-night)),base*1.13,power),1.);return;
      }else if(kind==31){
        // A matte projection surface remains white when the lens is off.
        base=vec3(.89,.89,.87)+.015*detail*grain;
        rough=.89;
      }else if(kind==7||kind==8||kind==35||kind==40||kind==42){
        base=texture(artwork,uv).rgb;
        if(kind==8||kind==35){
          vec3 screen=mix(vec3(.028,.045,.056)+.04*max(n.z,0.),base,kind==35?tint.r:mediaOn);
          color=vec4(grade(screen),1.);return;
        }
        if(kind==42){
          // Ambient contact under the lifted page. Broaden the penumbra
          // with height and soften the boundary from the leading corner.
          float phase=3.14159265*tint.r;
          float a=phase+(.5-(st.y+.169)/.353)*.232*sin(phase);
          float lift=max(0.,sin(a));
          float edge=.288*cos(a)-.058*lift;
          float k=.016+.116*lift;
          float cover=smoothstep(-k,k,st.x-min(0.,edge))*(1.-smoothstep(-k,k,st.x-max(0.,edge)));
          cover*=smoothstep(.0,.083,abs(edge));
          float fold=lift*.93*exp(-22.*abs(st.x));
          base*=1.-.235*cover*(1.-.516*lift)*smoothstep(.0,.121,lift)-.123*fold;
        }
        rough=.64;
      }else if(kind==54){
        // Coated Oxford weave, slightly glossy when wet. Hide threads
        // before they beat against the subpixel size of the far canopy.
        vec2 cell=st*428.;
        float weave=sin(cell.x)*cos(cell.y);
        float close=1.-smoothstep(.11,1.62,length(fwidth(cell)));
        float yarn=.12*weave*close+.053*grain*detail;
        base*=1.+yarn+.113*large-.139*rain;
        rough=.712-.283*rain+.051*grain*detail;
        relief=.0034*yarn+.00081*large;
      }else if(kind==52){
        // Slightly battered beads of traffic paint on the approach.
        float wear=fb(st*37.)+.276*grain;
        float chips=smoothstep(.601,.761,wear+.37*large)*detail;
        base=mix(base,vec3(.344,.35,.373),.74*chips);
        base*=.98+.128*large+.16*grain*detail-.154*rain;
        rough=.846-.311*rain;
        relief=.0028*grain*detail-.0021*chips;
      }else if(kind==51){
        // Woven gingham and the raised diagonal seams of a padded cover.
        vec2 plaid=uv*26.5;
        vec2 fw=fwidth(plaid);
        vec2 block=abs(fract(plaid)-.5);
        vec2 bar=(1.-smoothstep(.204-fw*.38,.204+fw*.38,block));
        bar=mix(bar,vec2(.408),smoothstep(.12,.76,fw));
        vec2 seam=vec2(uv.x+uv.y,uv.x-uv.y)*8.;
        vec2 join=edgeLines(seam,vec2(.028));
        float line=max(join.x,join.y);
        base=mix(base,vec3(.924,.875,.73),.295*(bar.x+bar.y)+.29*bar.x*bar.y);
        base*=1.+.135*detail*grain-.23*line;
        rough=.751-.273*rain;
        relief=.00037*grain*detail-.0028*line;
      }else if(kind==50){
        // Painted sheet, moulded fairings and hard-shell helmets.
        base*=1.+.036*large+.028*grain*detail;
        rough=.242+.037*grain-.096*rain;
        metal=.11;
      }else if(kind==49){
        // Dappled loose earth. Rain darkens the packed grains first.
        float stone=fb(st*33.)-.5;
        float loam=fb(122.*st)-.5;
        float moss=smoothstep(.217,.427,stone+.43*large);
        base*=.879+.36*large+.5*stone+.506*loam+.23*grain*detail;
        base+=vec3(-.042,.033,.01)*moss;
        base*=1.-rain*(.125+.231*loam);
        relief=.0052*stone+.0031*loam+.00054*grain*detail;
        rough=.964-.14*rain;
      }else if(kind==48){
        // Bark is mapped in metres around the bole, so the long
        // fissures remain aligned across the flared base.
        vec2 cyl=vec2(uv.x/1.442,uv.y);
        vec2 ridge=cyl*vec2(75.,8.4);
        ridge.x+=.92*barkNoise(cyl*vec2(6.,6.1),6.)+.63*barkNoise(cyl*vec2(49.,34.),49.);
        float fibre=barkNoise(ridge,75.)-.5;
        float knot=barkNoise(cyl*vec2(11.,3.4),11.)-.5;
        float furrow=(barkNoise(3.2*ridge,240.)-.5)*detail;
        vec2 cell=ridge*vec2(43./75.,1.32)+.27*vec2(furrow,fibre);
        vec2 nearest=vec2(9.);
        float chip=.0;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec2 neighbour=vec2(i,j);
          vec2 id=floor(cell)+neighbour;
          id.x=mod(id.x,43.);
          vec2 seed=vec2(hash21(id),hash21(id+13.58));
          vec2 q=neighbour-fract(cell)+.143+.714*seed;
          float d=dot(q,q);
          if(d<nearest.x){nearest=vec2(d,nearest.x);chip=seed.x-.5;}
          else nearest.y=min(nearest.y,d);
        }
        float crack=sqrt(nearest.y)-sqrt(nearest.x);
        float bristle=(barkNoise(cyl*vec2(395.,106.),395.)-.5)*detail;
        float cut=1.-smoothstep(.012,.087+.073*(1.-detail),crack+.119*bristle);
        float pit=1.-smoothstep(.012,.117,abs(fibre+.196*knot+.27*furrow+.084));
        float lichen=smoothstep(.239,.398,knot-.34*fibre+.36*furrow);
        float crown=smoothstep(1.34,3.638,uv.y);
        base*=1.014+.212*knot+.266*fibre+.331*furrow-.145*pit+.211*grain*detail;
        base*=1.+.24*chip+.317*bristle-(.112+.193*detail)*cut;
        base=mix(base,vec3(.478,.524,.405),.437*lichen);
        base*=.68+.32*smoothstep(.0,.65,uv.y);
        base=mix(base,vec3(.283,.24,.205),crown*.86);
        base*=1.-.17*rain;
        rough=.869+.06*pit-.127*rain;
        relief=(.0043*fibre+.0024*furrow-.0014*pit+.00083*grain*detail+
          .00143*chip+.0017*bristle-.0028*cut)*(1.-.729*crown);
      }else if(kind==47){
        // A warm bulb shines through the pleats. Fade the narrow hoops
        // and bamboo seams below a pixel to keep the valance stable.
        vec2 wave=uv*vec2(16.,23.);
        vec2 footprint=fwidth(wave);
        vec2 seam=abs(fract(wave+.5)-.5);
        vec2 rib=(1.-smoothstep(vec2(.009),.039+.74*footprint,seam))*
                 (1.-smoothstep(vec2(.123),vec2(.52),footprint));
        float belly=sin(3.14159265*uv.y);
        float paper=1.-.39*rib.x-.18*rib.y+.066*grain*detail;
        float core=belly*(.62+.38*max(.0,dot(v,n)));
        vec3 shade=base*(.49+.29*core)+vec3(.174,.071,.013)*core*core;
        vec3 shine=vec3(1.,.12,.045)*(.66+.44*core)+vec3(.24,.445,.06)*core*core;
        color=vec4(grade(paper*mix(shade,shine,night)),1.);return;
      }else if(kind==46){
        // Wrinkled clear wrapping over a pressed seaweed sheet.
        float flake=fb(st*347.)-.51;
        float ridge=fb(st*vec2(154.,59.))-.49;
        float film=1.-smoothstep(.0,.083,abs(ridge));
        float seam=pow(clamp(abs(st.x)*17.,0.,1.),2.);
        base*=.93+.96*flake+.25*grain;
        base+=vec3(.136,.15,.16)*film*(.24+seam)*detail;
        rough=.275+.155*flake-.072*film;
        relief=(.00033*flake+.00024*film)*detail;
      }else if(kind==45){
        // Soft warm diffuse bounce across a joint. Keep fine pores
        // anchored to the hand instead of the aisle.
        base*=1.+detail*(.024*grain+.015*(fb(st*93.)-.5));
        rough=.633+.07*grain;
      }else if(kind==44){
        base=texture(artwork,uv).rgb;
        float film=fb(st*298.)-.5;
        float ink=dot(base,vec3(.2126,.7152,.0722));
        rough=.297+.062*ink+.043*film;
        relief=.0000064*film*detail;
        base*=1.+.017*grain*detail;
      }else if(kind==9||kind==26){
        vec2 brick=st/vec2(.23,.068);brick.x+=mod(floor(brick.y),2.)*.5;
        vec2 lines=edgeLines(brick,vec2(.008,.024));
        float mortar=max(lines.x,lines.y);
        base=mix(base*(.88+.22*hash21(floor(brick))+.13*grain*detail),vec3(.75,.63,.55),mortar*.52);
        relief=-.0028*mortar;rough=.82;
      }else if(kind==23||kind==36){
        if(kind==36)base=texture(artwork,uv).rgb;
        rough=.254;
        base+=.016*(fb(st*vec2(3.,31.))-.5);
      }else if(kind==10){
        base+=vec3(.054*fb(st*vec2(2.,17.))+.029*grain*detail);rough=.76;
      }else if(kind==43){
        // One joint network in metres. The darker cabochons occupy
        // the corners of the pale flags, without crossing grout lines.
        vec2 xy=st-vec2(0.,.433);
        vec2 q=vec2(xy.x+xy.y,xy.y-xy.x)/.827;
        vec2 a=abs(fract(q+.5)-.5);
        float square=max(a.x,a.y)-.1573;
        float tileSeed=hash21(floor(q));
        float gemSeed=hash21(floor(q+.5));
        float w=max(.0012,.55*max(fwidth(q.x),fwidth(q.y)));
        float inside=1.-smoothstep(-w,w,square);
        float joint=square<0.?-square:min(square,min(a.x,a.y));
        float grout=(1.-smoothstep(.0024-w,.0024+w,joint))*min(1.,.0028/w);
        float bevel=1.-smoothstep(.003,.011+w,joint);
        float chips=fb(st*43.)-.48;
        float t=fb(st*vec2(1.75,2.19)+tileSeed*8.);
        float vein=exp(-abs(t-.565)*78.);
        float wear=fb(st*.644+vec2(.27*large,0.));
        vec3 slab=base*(.948+tileSeed*.065+.044*large-.051*vein);
        vec3 dark=vec3(.223,.20,.201)*(.895+.239*gemSeed+.168*t);
        base=mix(slab,dark,inside);
        base*=1.+(.075*chips+.029*grain)*detail;
        base=mix(base,vec3(.41,.373,.326),.865*grout);
        rough=mix(.225,.193,inside)+.088*(wear-.44)+.053*chips+.378*grout;
        relief=-.00064*grout-.00028*bevel+.000039*detail*chips;
      }else if(kind==11){
        vec2 seam=edgeLines(st/1.05,vec2(.0011));
        float grout=max(seam.x,seam.y);
        float f=fb(st*vec2(1.18,2.73)+vec2(.34*fb(st*7.)));
        float vein=exp(-abs(f-.57)*133.);
        base*=.987+.036*(f-.42)-.052*vein+.034*grain*detail-.189*grout;
        rough=.241+.296*grout-.025*vein;
        relief=-.00037*grout;
      }else if(kind==21){
        vec2 hole=st*86.;
        // Keep the mean hole area when the spacing reaches Nyquist.
        // Specular relief drops out a little earlier than the colour.
        float footprint=max(length(dFdx(hole)),length(dFdy(hole)));
        float micro=1.-smoothstep(.168,.468,footprint);
        float r=.037+min(.141,footprint*.43);
        float dotMask=1.-smoothstep(.18-r,.18+r,length(fract(hole)-.5));
        base*=1.-mix(.081,dotMask*.77,micro);
        rough=.47;metal=.32;relief=-.0018*dotMask*micro*micro;
      }else if(kind==56){
        // Molded dishes have broad, clean reflections. Resolve fine wear
        // only at arm's length and keep the pattern off the moving highlights.
        vec2 surface=st*vec2(16.,145.);
        float worn=smoothstep(.61,.79,fb(surface))*detail;
        base*=.993+.014*large+.009*grain*detail+.019*worn;
        rough=.298+.066*worn+.014*detail*grain;
        relief=-.000016*worn;
      }else if(kind==28){
        // Thin sauce catches light in discontinuous highlights and softens
        // on the lower-resolution mip levels of the smaller ingredients.
        float film=fb(st*68.)-.53;
        base*=1.+detail*(film*.43+grain*.119);
        rough=.32+.12*film;relief=.00088*film*detail;
      }else if(kind==19){
        float flutes=edgeLines(st*vec2(52.,1.),vec2(.135,0.)).x;
        base*=1.-.28*flutes+.1*large;relief=-.0025*flutes;
      }else{
        base*=1.+detail*grain*.052+large*.027;
        rough=kind==12?.91:kind==14?.79:.69;
      }
      // Perturb the normal by the slope of the actual procedural relief field.
      vec3 dpdx=dFdx(p),dpdy=dFdy(p);
      vec3 r1=cross(dpdy,n),r2=cross(n,dpdx);
      float det=dot(dpdx,r1);
      vec3 bump=(dFdx(relief)*r1+dFdy(relief)*r2)*sign(det)/max(.000001,abs(det));
      n=normalize(n-clamp(bump,vec3(-.32),vec3(.32))*.64);
      vec2 gap=min(p.xy-room.xy,room.zw-p.xy);
      vec2 clear=max(gap,vec2(0.))+.55*abs(n.xy);
      float edgeDist=min(min(clear.x,clear.y),min(abs(z),abs(z-h))+.5*abs(n.z));
      float ao=mix(1.,.68+.32*smoothstep(-.01,.54,edgeDist),indoor);
      if(indoor>.1&&quality>0.)ao*=structureAO(p,n);
      vec2 sky=daylight(p,l);
      float sunIn=mix(max(0.,dot(n,l)),sky.y*max(0.,dot(n,l)),indoor)*(1.-night)*(1.-rain);
      if(sunIn>.001){
        vec3 worldN=vec3(transpose(back)*n.xy,n.z);
        sunIn*=shadeAt(vec3(transpose(back)*p.xy+frameXY.xy,p.z),worldN);
      }
      float day=1.-night*.92-rain*.19*(1.-night);
      vec3 warmth=mix(vec3(1.,.96,.88),vec3(1.18,.75,.45),amber);
      vec3 ambient=mix(vec3(.43,.49,.58),vec3(.17,.197,.225),indoor);
      ambient*=1.+.18*n.z;
      ambient+=indoor*sky.x*vec3(.43,.51,.63)*(.72-.34*dot(n.xy,opening.xy));
      // Bounce from the floor, with broad light pools under the ceiling groups.
      vec2 pattern=sin((p.xy-room.xy)*vec2(1.32,1.47));
      float pool=1.-.105*dot(pattern,pattern);
      vec3 lamp=normalize(vec3(pattern*.8,max(.45,h-z)));
      float ceiling=.23+.39*max(dot(n,lamp),.0)+.13*pool;
      // In a double-height glazed hall, the edge row dims under skylight.
      if(bayRows>0)ceiling*=1.-.367*sky.x*(1.-night)*(1.-rain*.68);
      if(lampZ>0.&&lit>.0){
        float energy=panelPower(p.xy);
        if(quality>.5){
          vec4 direct=directPanels(p,n);
          lamp=direct.xyz;
          float bounce=(.268+.035*max(n.z,0.)+.069*max(-n.z,0.))*(.83+.17*energy);
          float shelter=1.;
          if(quality>1.5&&n.z>.2&&z<1.1){
            // Two cones towards the actual luminaires soften shadows
            // beneath fixed rows. Rolling desks use their own contact pass.
            vec3 origin=(p-gridOrigin.xyz)*gridScale;
            vec3 ray=lamp*gridScale;
            float low=textureLod(occupancy,origin+.469*ray,1.18).r;
            float high=textureLod(occupancy,origin+.753*ray,1.83).r;
            shelter=1.-min(.66,.93*low+1.46*high);
          }
          ceiling=bounce+.813*direct.w*shelter;
          if(n.z<-.77&&p.z>lampZ-.1){
            vec2 centre=lampGrid.xy+lampGrid.zw*clamp(round((p.xy-lampGrid.xy)/lampGrid.zw),vec2(0),lampBounds.xy);
            ceiling+=energy*.211*exp(-6.7*max(0.,lampEdge(p.xy-centre)));
          }
        }else{
          lamp=normalize(vec3(sin((lampGrid.xy-p.xy)*6.283185/lampGrid.zw)*.517,max(.61,h-z)));
          ceiling=.285+energy*(.098+.367*max(dot(n,lamp),0.));
        }
      }
      if(opening.w<-.5){
        vec2 nearEdge=min(p.xy-room.xy,room.zw-p.xy);
        // The light comes from the nearest stretch of recessed cove
        // above the glazed gallery, not a fictitious low ceiling.
        vec2 dir=sign(p.xy-(room.xy+room.zw)*.5);
        float height=max(.16,h-z);
        vec2 delta=max(nearEdge-.136,vec2(0.))*dir;
        float west=1.-smoothstep(-.68,.68,nearEdge.x-nearEdge.y);
        lamp=normalize(vec3(west*delta.x,(1.-west)*delta.y,height));
        float lateral=mix(abs(delta.y),abs(delta.x),west);
        float bounce=.34+.103*max(0.,n.z);
        float shine=(.35+.65*max(0.,dot(lamp,n)))/(1.+.175*lateral*lateral);
        ceiling=(bounce+.594*shine)*(.31+.62*night+.11*rain);
        ambient+=vec3(.19,.213,.222)*sky.x*(.59+.41*n.z);
      }

      vec3 incident=ambient*day+night*vec3(.032,.042,.067)+lit*ceiling*vec3(1.02,.96,.865);
      incident+=sunIn*warmth*(1.02+.32*indoor);
      if(indoor<.2&&night+rain>.01)incident+=spotlights(p,n)*(night+.23*rain);
      if(kind==7&&indoor<.2)incident+=vec3(.21)*night;
      if(kind==57||kind==58){
        float through=max(-dot(n,l),0.)*(1.-night)*(1.-rain);
        incident+=vec3(.96,1.,.671)*(.256*through+.077*day);
      }
      if(kind==54){
        float diffuse=abs(dot(n,l))*.26+.109;
        incident+=vec3(.86,.946,1.)*diffuse*(1.-night)*(1.-.45*rain);
      }
      if((kind==40||kind==41)&&abs(n.z)<.6){
        // Shallow linear LEDs sit just behind the shelf nose. Evaluate
        // the distance below the next strip in the local rack frame.
        // An individual display cover is instanced from shelf height.
        float y=kind==40&&tint.r<.5?surface.y:mod(surface.y-.161,.401);
        float above=max(0.,.339-y);
        float lateral=1.-smoothstep(.292,.428,abs(surface.x));
        float strip=1./(1.+53.*above*above);
        float falloff=strip*(.81+.19*lateral);
        float shade=.74+.26*smoothstep(.0,.051,y);
        incident=incident*shade+lit*vec3(1.0,.743,.427)*(.063+.731*falloff);
      }
      if(cooler.w>.0&&abs(p.x)<cooler.x){
        float d=p.y-cooler.y;
        float line=p.z-cooler.z;
        if(d>-.08&&d<.578&&line>-.073&&line<cooler.w*6.){
          // Light emitted by each shelf nose falls on the drinks below.
          // The next tray occludes it on the far side of the baffle.
          float local=mod(line+.05,cooler.w)-.05;
          float rise=max(.015,cooler.w-.062-local);
          vec3 ray=normalize(vec3(.0,-d-.036,rise));
          float direct=.52+.48*max(dot(ray,n),.0);
          float energy=direct/(1.+22.*rise*rise+19.*d*d);
          float rim=1.-smoothstep(.0,.215,abs(mod(p.x+cooler.x*.25,cooler.x*.5)-cooler.x*.25));
          float front=1.-smoothstep(.044,.313,max(0.,d));
          float shadow=.75+.25*smoothstep(-.004,.034,local);
          float visibility=.57+.43*front;
          vec3 strip=vec3(.805,.942,1.)*(.28+energy*.916+rim*.26);
          incident=(incident*visibility+strip*lit)*shadow;
          ao=mix(ao,1.,.38*front);
        }
      }
      if(projector.w>.0){
        // Diffuse spill from the projection plane. Only the room which
        // owns the screen samples it, and only on the audience side.
        vec3 d=projector.xyz-p;
        if(d.x>.006){
          vec3 near=vec3(d.x,d.yz-clamp(d.yz,vec2(-1.42,-.784),vec2(1.42,.784)));
          float solid=1./(1.2+.77*dot(near,near));
          float facing=max(0.,dot(n,normalize(d)));
          float spill=solid*(.041+.46*facing)*smoothstep(.01,.53,d.x);
          incident+=vec3(.95,.966,1.)*spill*projector.w;
        }
      }
      if(boardLight.w>.0){
        vec3 t=boardLight.xyz-p;
        // Wall washer. A baffle keeps the near desks dark and a broad lens
        // compensates for the falloff toward the marker tray.
        float below=smoothstep(-.046,.078,t.z)*(1.-smoothstep(1.74,2.43,t.z));
        float split=smoothstep(.07,.456,abs(t.y));
        float spread=(1.-smoothstep(1.597,2.185,abs(t.y)))*
          (1.-.41*(1.-split)*exp(-2.92*max(0.,t.z)));
        float baffle=smoothstep(-.13,.04,t.x)*(1.-smoothstep(.381,.54,t.x));
        float scatter=(.68+.18*max(n.x,0.)+.06*max(n.z,0.))
          /(1.+.173*t.z*t.z+.074*t.y*t.y);
        incident+=vec3(1.,.962,.907)*spread*below*scatter*baffle*boardLight.w;
      }
      if(deckLamps.w>.5&&abs(p.z-deckLamps.x)<1.19){
        bool west=p.x<0.;
        vec2 lampBase=west?deckSpans[0].xy:deckSpans[1].xy;
        vec3 ray=vec3(lampBase,deckLamps.x)-p;
        float d2=dot(ray,ray);
        float falloff=1.-smoothstep(.17,2.013,d2);
        float shade=.37+.63*smoothstep(-.42,.051,ray.z);
        float power=(west?deckLamps.y:deckLamps.z)*shade*falloff;
        float angle=dot(n,ray)*inversesqrt(.011+d2);
        incident+=vec3(1.,.76,.462)*power*(.12+.791*max(.0,angle))/(.576+1.569*d2);
      }
      if(taskLight.w>0.){
        vec3 d=taskLight.xyz-p;
        float pool=max(0.,1.-dot(d,d)*.94);
        float cone=smoothstep(.35,.847,d.z/max(length(d),.001));
        incident+=vec3(1.,.816,.553)*max(dot(n,normalize(d)),0.)*pool*pool*cone*taskLight.w;
      }
      incident+=vec3(.033,.025,.016)*max(-n.z,.0)*(lit+day);
      vec3 f0=mix(vec3(.034),base*base*.53,metal);
      vec3 spec=highlight(n,l,v,rough,f0)*sunIn+highlight(n,lamp,v,rough,f0)*lit*.66;
      if(lampZ>0.&&lit>0.){
        spec*=.48+.52*panelPower(p.xy);
        if(quality>1.5&&rough<.58&&kind!=23&&kind!=36&&kind!=31){
          float image=lampImage(p,n,v,.08+1.22*rough*rough);
          spec+=vec3(1.,.965,.87)*lit*image*(.034+.14*metal+.094*max(n.z,0.));
        }
      }
      float fresnel=pow(1.-max(dot(n,v),0.),4.);
      spec+=vec3(.75,.84,.90)*(.023+.28*fresnel)*(1.-rough)*(sky.x*day+.4*lit);
      vec3 outLinear=base*base*incident*ao*(1.-.36*metal)+spec;
      if(kind==50){
        vec3 r=reflect(-v,n);
        vec3 probe=mix(vec3(.18,.167,.148),vec3(.55,.736,.86),smoothstep(-.17,.491,r.z));
        float band=smoothstep(.82,.951,r.z);
        outLinear+=probe*probe*(.068+.396*fresnel+.047*rain)*(1.-.81*night);
        outLinear+=vec3(.91,.919,.87)*band*(.051+.038*rain);
      }
      if(kind==31&&mediaOn>.0){
        // An ultra-short throw is slightly dimmer at the bottom corners.
        // Ceiling and window light raise the black level on the white wall.
        vec2 off=(p.yz-projector.yz)*vec2(.548,.974);
        float strength=.97-.058*dot(off,off)+.033*off.y;
        vec3 slide=texture(artwork,uv).rgb;
        vec3 image=slide*slide*vec3(1.02,1.026,1.043)*strength;
        outLinear=.23*outLinear+image*mediaOn*(.997+.006*detail*grain);
      }
      vec3 c=sqrt(max(outLinear,vec3(0)));
      if(kind==23||kind==36){
        float image=lampImage(p,n,v,.067);
        // Matte marker ink sits on the surface and breaks up the glare.
        float coat=kind==36?smoothstep(.23,.64,dot(base,vec3(.29,.59,.12))):1.;
        if(reflectionPass==4&&abs(p.x-pane.z)<.019){
          // A soft, low-contrast return from the same room, including the
          // open door and moving readers. Keep the pen layer on top.
          vec3 reflectedRoom=reflection(.0047);
          float shine=(.121+.18*fresnel)*pane.w*(.12+.88*coat);
          c=sqrt(mix(c*c,reflectedRoom*reflectedRoom,shine));
          image*=1.-.27*pane.w;
        }
        c+=vec3(1.,.972,.895)*lit*image*(.22+.78*coat);
      }
      if(reflectionPass==2&&kind==43&&abs(p.z-reflectionPlane)<.007&&n.z>.97){
        // Shallow polish. Dark tiles return the same light with less
        // diffuse competition. The grout cuts the reflection at corners.
        float coat=(.146+.544*fresnel)*max(0.,1.05-rough*1.65);
        vec3 shine=reflection(.0019+rough*.008);
        c=sqrt(mix(c*c,shine*shine,coat));
      }
      if(reflectionPass==2&&kind==11&&abs(p.z-reflectionPlane)<.014&&n.z>.97){
        float blend=(.115+.49*fresnel)*(1.-rough*.5);
        vec3 diffuse=reflection(.0024+rough*.006);
        c=mix(c,diffuse,blend)+.041*diffuse;
      }
      if(reflectionPass==2&&kind==22&&abs(p.z-reflectionPlane)<.014&&n.z>.97){
        // The timber finish is satin. Keep the board seams and broaden
        // highlights along the grain as the player leaves the atrium.
        vec2 d=vec2(.002*large,.001*grain+.0025*(rough-.3));
        vec3 image=reflectionAt(.0016+.009*rough,d);
        float coat=(.089+.344*fresnel)*(1.-rough)*smoothstep(18.,20.25,e.y);
        c=mix(c,image,coat)+.23*coat*image*image;
      }
      if(kind==39&&deckLamps.w>.5&&rain>.5&&n.z>.95){
        vec4 pole=p.x<0.?deckSpans[0]:deckSpans[1];
        float gap=length(p.xy-pole.xy);
        vec2 overhang=abs(p.xy-pole.xy)-vec2(.891,.482);
        float table=max(overhang.x,overhang.y);
        float water=smoothstep(-.19,.122,min(table,gap-pole.w)+large*.142);
        float exposed=smoothstep(-.034,.073,min(table,gap-pole.z));
        float pool=smoothstep(.36,.72,fb(st*vec2(1.72,.57))+.23*large+.028*grain);
        float varnish=water*(.62+.38*pool);
        // Darkening still works at low quality, where no planar pass runs.
        c*=1.-.236*varnish;
        if(reflectionPass==2&&abs(p.z-reflectionPlane)<.021){
          vec2 wave=ripple(st*2.763)*detail*exposed;
          vec2 scatter=vec2(grain*.0021+.0019*large,.013*large+.002*grain);
          vec3 wet=reflectionAt(mix(.008,.0028,pool),.022*wave+scatter*(1.-pool*.718));
          float coat=varnish*(.114+.329*fresnel+.097*pool)*(1.-smoothstep(.492,.625,rough));
          c=mix(c,wet,coat);
          c+=.143*max(.0,wave.y);
        }
      }
      if(kind==25&&rain>.5&&n.z>.95){
        float puddle=smoothstep(.452,.686,fb(st*.68)+large*.31+grain*.037);
        c*=.846-.14*puddle;
        if(reflectionPass==2&&abs(p.z-reflectionPlane)<.026){
          vec2 wave=ripple(st*1.92)*detail*puddle;
          vec2 offset=wave*.031+vec2(grain*.0011,large*.012+grain*.003)*(1.-puddle*.67);
          vec3 wet=reflectionAt(mix(.009,.002,puddle),offset);
          c=mix(c,wet,.091+.182*fresnel+puddle*(.244+.227*fresnel));
          c+=.271*max(wave.y,0.);
        }
      }
      vec3 over=max(c-.81,0.);
      c=min(c,vec3(.81))+.19*(1.-exp(-5.26*over));
      color=vec4(grade(c),alpha);
    }`;
})();
