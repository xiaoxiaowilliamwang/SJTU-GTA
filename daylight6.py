"""V6. Site-wide daylight and metric surface shaders for Cycles.
Standalone rigs, no linked libraries or HDRI dependencies. Inputs in metres.
"""
from math import sin,cos,pi,tau,radians,atan2,asin
from mathutils import Vector

def sun_direction(hour,day):
    # Approximate declination, local apparent time at SJTU, local ENU.
    lat=radians(31.027); lon=121.432
    b=tau*(day-81)/364
    eot=9.87*sin(2*b)-7.53*cos(b)-1.5*sin(b)
    t=radians(15*(hour-12+eot/60)+lon-120)
    dec=radians(23.44)*sin(tau*(day-80)/365.24)
    return Vector((-cos(dec)*sin(t),sin(dec)*cos(lat)-cos(dec)*cos(t)*sin(lat),
                   sin(dec)*sin(lat)+cos(dec)*cos(t)*cos(lat))).normalized()

class Graph:
 def __init__(self,t):
    self.t=t
 def socket(self,a,inp):
    if hasattr(a,'is_output'):self.t.links.new(a,inp)
    else:inp.default_value=a
 def make(self,kind,x,y,**args):
    a=self.t.nodes.new('ShaderNode'+kind);a.location=x,y
    for n,v in args.items():self.socket(v,a.inputs[n])
    return a
 def mix(self,t,a,b,x,y,mode='MIX'):
    n=self.make('MixRGB',x,y);n.blend_type=mode
    for i,v in enumerate([t,a,b]):self.socket(v,n.inputs[i])
    return n.outputs[0]
 def noise(self,v,s,x,y,d=3.0,rough=.6):
    n=self.make('TexNoise',x,y,Vector=v,Scale=s,Detail=d,Roughness=rough)
    return n.outputs[0]
 def ramp(self,value,x,y,a,b,c=0,d=1):
    n=self.make('MapRange',x,y)
    for i,v in enumerate([value,c,d,a,b]):self.socket(v,n.inputs[i])
    return n.outputs[0]
 def bump(self,y,v,strength,depth,normal=None):
    n=self.make('Bump',-445,y,Height=v,Strength=strength,Distance=depth)
    if normal is not None:self.socket(normal,n.inputs['Normal'])
    return n.outputs[0]
 def stretch(self,v,xyz,x,y):
    n=self.make('VectorMath',x,y);n.operation='MULTIPLY'
    self.socket(v,n.inputs[0]);self.socket(xyz,n.inputs[1])
    return n.outputs[0]

def daylight(s,hour=9.55,day=305):
    s['Approximate day of year']=day;s['Minhang CST']=hour
    sun=s.objects['Sun'];direction=sun_direction(hour,day)
    sun.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=4.75
    sun.data.color=(1,.875,.735);sun.data.angle=.041
    w=s.world;w.name='闵行 · 晨光'
    tree=w.node_tree;tree.nodes.clear();g=Graph(tree)
    sky=g.make('TexSky',-1060,490)
    sky.sky_type='MULTIPLE_SCATTERING';sky.sun_disc=False
    sky.sun_elevation=asin(direction.z);sky.sun_rotation=atan2(direction.x,direction.y)
    sky.altitude=5;sky.air_density=1.08;sky.ozone_density=1.14
    # Haze and fine patchy cloud cover. Use the same environment in the
    # camera and in reflections to keep the far side of the street coherent.
    v=g.make('TexCoord',-1840,-80).outputs['Normal']
    tex=g.stretch(v,(1.6,1,4.3),-1520,-160)
    cloud=g.noise(tex,2.86,-1280,-160,6,.625)
    fac=g.ramp(cloud,-980,-155,0,.56,.435,.685)
    skycol=g.mix(fac,sky.outputs[0],(.97,1.066,1.175,1),-635,245)
    bg=g.make('Background',-330,245,Color=skycol,Strength=.181)
    g.make('OutputWorld',0,245,Surface=bg.outputs[0])
    s.view_settings.exposure=-.14
    s.view_settings.look='AgX - Medium High Contrast'
    s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL';s.cycles.denoising_prefilter='ACCURATE'
    s.cycles.glossy_bounces=3;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=3
    s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.031;s.cycles.adaptive_min_samples=5
    s.cycles.samples=36;s.cycles.seed=317

WOOD={'#754733','#603b2b','#986e52','#9b7964','#916f5a','#a08069','#937461','#9c7d65','#6d4133','#8e5941','#926141'}
METAL={'#b8bdba','#d2d4cf','#969fa4','#747d81','#a8ada9','#525d61','#a7a7a1','#abb5af','#a9afac','#7da6a4','#79a7a4'}
STONE={'#e7e6e1','#e4e0d7','#e2daca','#efe6d7','#d2c9ba','#9a9a94','#b7ac9b','#c6c4b9','#8d877a','#c8bfab','#b5a798','#ae8d7e','#b8b5a9','#bcb7ae','#e3cbb6','#ecdeca','#b7ae9d'}
def fanstone(g,base,p):
    # Metric texture coordinates stay continuous across independently
    # centred meshes. RGB stores linear stone colour, alpha stores height.
    import bpy,numpy as np
    from gltf import FAN_ORIGIN,FAN_ANGLE,FAN_SIZE,fanstone_field
    field,height=fanstone_field()
    size=len(height)
    tex=bpy.data.images.new('东转 · 弧砌花岗石',width=size,height=size,alpha=True)
    tex.colorspace_settings.name='Non-Color'
    tex.alpha_mode='CHANNEL_PACKED'
    pixels=np.empty((size,size,4),dtype='f')
    pixels[:,:,:3]=np.minimum(1,field**2.2*base[:3])
    pixels[:,:,3]=height
    tex.pixels.foreach_set(pixels.ravel())
    tex.update()
    tex.pack()
    pos=g.make('NewGeometry',-2090,520).outputs['Position']
    offset=g.make('VectorMath',-1850,520)
    offset.operation='SUBTRACT'
    g.socket(pos,offset.inputs[0]);g.socket((*FAN_ORIGIN,0),offset.inputs[1])
    align=g.make('VectorRotate',-1620,520,Vector=offset.outputs[0])
    align.rotation_type='Z_AXIS'
    align.inputs['Angle'].default_value=-FAN_ANGLE
    uv=g.stretch(align.outputs[0],(1/FAN_SIZE[0],1/FAN_SIZE[1],1),-1390,520)
    tile=g.make('TexImage',-1150,560,Vector=uv)
    tile.image=tex
    tile.extension='REPEAT'
    distance=g.make('CameraData',-1510,-105).outputs['View Distance']
    fade=g.ramp(distance,-1130,-105,1,0,10,32)
    tone=g.mix(fade,tuple(v*.965 for v in base[:3])+(1,),tile.outputs['Color'],-785,645)
    grain=g.noise(pos,118,-1380,-410,2.3)
    relief=g.make('Bump',-745,240,Height=tile.outputs['Alpha'],Strength=fade,Distance=.0023)
    micro=g.make('Bump',-420,80,Height=grain,Strength=fade,Distance=.0006,Normal=relief.outputs[0])
    g.socket(tone,p.inputs['Base Color'])
    g.socket(micro.outputs[0],p.inputs['Normal'])
    g.socket(.77,p.inputs['Roughness'])

def surface(m,key,t,p):
    g=Graph(m.node_tree);base=tuple(m.diffuse_color)
    def color(scale,tint=(1,1,1)):
        return tuple(min(1,x*f*scale) for x,f in zip(base,tint))+(1,)
    def setin(k,a):g.socket(a,p.inputs[k])
    if t==14:
        return fanstone(g,base,p)
    if key in ('#39424a','#efe5ce','#a24b4a','#848f94','#dbe2dd'):
        setin('Coat Weight',.93)
        setin('Coat Roughness',.116)
        setin('Roughness',.295)
        setin('Metallic',.24)
        return
    if key=='#202326':
        setin('Specular IOR Level',.25)
        setin('Roughness',.65)
        return
    if key in ('#ad9180','#a89381'):
        pos=g.make('NewGeometry',-2120,790).outputs['Position']
        grain=g.noise(pos,84,-1940,350,3.1,.65)
        flake=g.noise(pos,14,-1940,650,5,.72)
        block=g.noise(pos,2.6,-1940,890,5,.64)
        crystal=g.mix(.42,grain,flake,-1580,370)
        band=g.mix(.36,crystal,block,-1220,635)
        fac=g.ramp(band,-890,460,0,1,.319,.667)
        setin('Base Color',g.mix(fac,color(.42,(1,.84,.69)),color(2.26,(1,1.01,1.05)),-480,580))
        setin('Normal',g.bump(-360,grain,.46,.012,g.bump(-100,flake,.46,.042)))
        setin('Roughness',.86)
        return
    # Enamel and satin-gold script have different highlights from dark
    # sidewalls. The auto glass is opaque smoke backed by a dark interior.
    if 9<=t<=13:
        metal,rough,coat,polish={
            9:(.76,.33,.12,.23), 10:(.16,.36,.42,.16),
            11:(.27,.14,.88,.059), 12:(.25,.29,.73,.12),
            13:(.02,.51,.12,.3)
        }[t]
        setin('Metallic',metal);setin('Roughness',rough)
        setin('Coat Weight',coat);setin('Coat Roughness',polish)
        if t!=13:return
    if t==4:return
    if t==0 and key not in METAL|WOOD|STONE:return
    pos=g.make('NewGeometry',-2120,800).outputs['Position']
    if t==1:
        # Layered, slightly rippled architectural glass with real environment
        # reflections. Preserve a dark interior backing where no survey exists.
        slow=g.noise(pos,.58,-1730,665,2,.45)
        weather=g.noise(g.stretch(pos,(1,1,.28),-2020,285),4,-1750,225,4)
        tone=g.ramp(slow,-1430,735,0,1,.27,.76)
        setin('Base Color',g.mix(tone,color(.45,(1.05,1,.91)),color(1.04,(.86,.96,1)),-585,762))
        setin('Metallic',.38);setin('IOR',1.6);setin('Roughness',g.ramp(weather,-941,377,.072,.218,.29,.74))
        setin('Coat Weight',.93);setin('Coat Roughness',.049);setin('Coat IOR',1.84)
        normal=g.bump(181,slow,.41,.053)
        setin('Coat Normal',normal);setin('Normal',normal)
    elif t==2:
        setin('Roughness',.53);setin('Specular IOR Level',.28)
        obj=g.make('ObjectInfo',-1460,784)
        variant=g.mix(obj.outputs['Random'],color(.76,(.99,.98,1.17)),color(1.12,(1.12,.97,.91)),-1060,808)
        setin('Base Color',variant)
        # Thin foliage transmits a little light on its back face.
        trans=g.make('BsdfTranslucent',75,-623,Color=variant)
        mix=g.make('MixShader',416,140);mix.inputs[0].default_value=.21
        g.socket(p.outputs[0],mix.inputs[1]);g.socket(trans.outputs[0],mix.inputs[2])
        out=next(x for x in m.node_tree.nodes if x.type=='OUTPUT_MATERIAL')
        out.location=(675,135);g.socket(mix.outputs[0],out.inputs[0])
    elif t==3:
        setin('Metallic',.29);setin('IOR',1.338);setin('Coat IOR',1.415)
        setin('Coat Weight',.87);setin('Coat Roughness',.055)
        flow=g.stretch(pos,(1,3.26,1),-1930,740)
        swell=g.noise(flow,.614,-1680,773,3,.49)
        small=g.noise(flow,3.5,-1610,389,2.8,.57)
        first=g.make('Bump',-976,723,Height=swell,Strength=.46,Distance=.076)
        norm=g.bump(307,small,.31,.022,first.outputs[0])
        setin('Normal',norm);setin('Coat Normal',norm)
        setin('Roughness',.088)
        setin('Base Color',g.mix(g.noise(pos,.135,-1420,1109,4),(.018,.047,.042,1),(.052,.112,.099,1),-600,1095))
    elif t in (5,7):
        broad=g.noise(pos,.142,-1970,1277,5.5,.644)
        middle=g.noise(pos,2.21,-1970,842,5,.66)
        micro=g.noise(pos,78 if t==5 else 31,-1970,382,3,.6)
        macro=g.mix(.32,broad,middle,-1510,1143)
        fac=g.ramp(macro,-1250,1067,0,1,.32,.66)
        a,b=(color(.54,(.87,.89,1)),color(1.20,(1.13,1,.89))) if t==7 else (color(.61,(.91,.95,1)),color(1.25,(1,.977,.927)))
        diff=g.mix(fac,a,b,-993,976)
        setin('Base Color',g.mix(.34,diff,micro,-584,1024,'OVERLAY'))
        setin('Roughness',g.ramp(middle,-891,512,.48,.96,.26,.71))
        setin('Normal',g.bump(389,micro,.38,.0034 if t==5 else .023))
    elif key=='#b7ac9b':
        n=g.noise(pos,77,-1416,780,2)
        f=g.ramp(n,-996,756,0,1,.31,.67)
        setin('Base Color',g.mix(f,color(.235),color(1.39),-722,770))
        setin('Normal',g.bump(363,n,.27,.004))
        setin('Roughness',.39)
    elif t==6 or key in STONE:
        slow=g.noise(pos,.68,-1890,1256,5,.63)
        v=g.stretch(pos,(3.2,3.2,.313),-2130,857)
        wash=g.noise(v,1.57,-1870,890,4.8,.64)
        fine=g.noise(pos,68,-1650,1650,3)
        fac=g.ramp(g.mix(.29,slow,wash,-1460,1174),-1160,1139,.61,1,.273,.61)
        basein=p.inputs['Base Color']
        src=basein.links[0].from_socket if basein.is_linked else base
        setin('Base Color',g.mix(1,src,fac,-718,1089,'MULTIPLY'))
        setin('Roughness',g.ramp(wash,-748,820,.54,.91,.29,.745))
        if t!=6:
            norm=g.bump(536,fine,.34,.0021)
            edge=g.make('Bevel',-236,270,Radius=.011,Normal=norm)
            edge.samples=3
            setin('Normal',edge.outputs[0])
    elif key in WOOD:
        # Choose the grain along each member's long edge by reading the
        # per-triangle attribute assigned in wood_axes() below.
        a=g.make('Attribute',-2010,491);a.attribute_name='Board'
        grain=g.stretch(a.outputs['Vector'],(.78,28,18),-1730,485)
        line=g.noise(grain,1.4,-1420,495,3.2,.63)
        stain=g.noise(pos,.83,-1520,924,4,.62)
        strength=g.ramp(g.mix(.34,line,stain,-1162,753),-965,779,0,1,.31,.725)
        setin('Base Color',g.mix(strength,color(.39,(.93,1,1.1)),color(1.31,(.95,1,1.04)),-683,812))
        setin('Roughness',g.ramp(line,-992,363,.43,.76,.26,.73))
        n=g.bump(270,line,.39,.0042)
        edge=g.make('Bevel',-202,138,Radius=.006,Normal=n);edge.samples=3
        setin('Normal',edge.outputs[0])
    elif key in METAL:
        setin('Metallic',.41)
        setin('Roughness',g.ramp(g.noise(pos,11,-1646,781,4),-953,590,.26,.55,.27,.7))
        edge=g.make('Bevel',-392,43,Radius=.0036);edge.samples=3
        setin('Normal',edge.outputs[0])

def wood_axes(me,vs,faces):
    import numpy as np
    # All quads are triangulated. The longest triangle edge is a diagonal,
    # so the second longest edge is the actual axis of the plank or post.
    t=vs[faces];edges=np.roll(t,-1,axis=1)-t
    u=edges[np.arange(len(t)),np.argsort(np.linalg.norm(edges,axis=2),axis=1)[:,1]]
    u/=np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-9)
    u*=np.where(u[np.arange(len(t)),np.argmax(np.abs(u),axis=1)]<0,-1,1)[:,None]
    v=np.cross(u,np.where((abs(u[:,2])>.74)[:,None],[1,0,0],[0,0,1]))
    v/=np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
    q=np.einsum('nij,nkj->nik',t,np.stack([u,v,np.cross(u,v)],axis=1))
    me.attributes.new('Board','FLOAT_VECTOR','CORNER').data.foreach_set('vector',np.ascontiguousarray(q,dtype='f').ravel())
