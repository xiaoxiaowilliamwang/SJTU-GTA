"""blender -b -t 8 -P blender_scene.py -- [base]"""
import os,sys,bpy,json,numpy as np,math
sys.path.insert(0,os.getcwd())
import generate as G
from cameras import shots
from mathutils import Vector
base='base' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC';sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.max_bounces=4;sc.cycles.use_denoising=False;sc.cycles.diffuse_bounces=2
sc.render.resolution_x=3840;sc.render.resolution_y=2160;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.13
world=bpy.data.worlds.new('闵行 · 晨光');sc.world=world;world.use_nodes=True
bg=world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.5,.71,1,1);bg.inputs[1].default_value=.57
sun=bpy.data.lights.new('East sun','SUN');sun.energy=4.2;sun.color=(1,.81,.59);sun.angle=.032
so=bpy.data.objects.new('Sun',sun);sc.collection.objects.link(so);so.rotation_euler=Vector((-.81,.45,-.64)).to_track_quat('-Z','Y').to_euler()
import daylight6
daylight6.daylight(sc)
def collection(name):
 c=bpy.data.collections.new(name);sc.collection.children.link(c);return c
import site8,site9,site10
groups10={n:collection('00 | V10 '+name) for n,name in site10.LABELS.items()}
v9group=collection('00 | V9 东大门、凯旋门、行政双楼、学生创新中心及五六七餐')
v8group=collection('00 | V8 菁菁堂、霍体、李图、东区教学楼及餐厅')
focus=collection('00 | 思源湖与思源门')
third_group=collection("00 | 三餐、文俊路与九曲桥")
third_keys=('third-street','third-waterfront','third-east','w279301641','w539852457','w539852458','w288168318','w288168319','w288168320')
main=collection('00 | 主图书馆与图书信息大楼')
arch=collection('01 | 建筑');land=collection('02 | 道路与水系');plant=collection('03 | 植被');prop=collection('04 | 设施');cams=collection('05 | 镜头')
def mat(key):
 if key in bpy.data.materials:return bpy.data.materials[key]
 m=bpy.data.materials.new(key);m.use_nodes=True
 *rgb,t=G.color(key);m.diffuse_color=tuple((x/255)**2.2 for x in rgb)+(1,)
 ns=m.node_tree.nodes;link=m.node_tree.links.new;p=ns.get('Principled BSDF')
 p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Roughness'].default_value={1:.16,3:.105,5:.63}.get(t,.79)
 if t in (1,3):
  p.inputs['Metallic'].default_value=.48 if t==1 else .26
 if t in (3,5,6,7,13):
  tex=ns.new('ShaderNodeTexCoord');tex.location=(-860,-100)
  noise=ns.new('ShaderNodeTexNoise');noise.location=(-620,-100);noise.inputs['Scale'].default_value={3:2,5:27,6:13,7:.37,13:41}[t];noise.inputs['Detail'].default_value=4
  bump=ns.new('ShaderNodeBump');bump.location=(-270,-100);bump.inputs['Strength'].default_value=.21;bump.inputs['Distance'].default_value={3:.075,5:.01,6:.004,7:.018,13:.0008}[t]
  link(tex.outputs['Object'],noise.inputs[0]);link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs['Normal'],p.inputs['Normal'])
  if t in (6,13):
   # Metric brickwork or stone courses, projected onto the vertical plane of each wall.
   geom=ns.new('ShaderNodeNewGeometry');geom.location=(-1700,560)
   tan=ns.new('ShaderNodeVectorMath');tan.operation='CROSS_PRODUCT';tan.location=(-1450,500)
   lk2=link;lk2(geom.outputs['True Normal'],tan.inputs[0]);tan.inputs[1].default_value=(0,0,1)
   dot=ns.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT';dot.location=(-1230,540)
   link(tan.outputs[0],dot.inputs[0]);link(geom.outputs['Position'],dot.inputs[1])
   split=ns.new('ShaderNodeSeparateXYZ');split.location=(-1230,250);link(geom.outputs[0],split.inputs[0])
   xy=ns.new('ShaderNodeCombineXYZ');xy.location=(-1000,520);link(dot.outputs['Value'],xy.inputs[0]);link(split.outputs[2],xy.inputs[1])
   brick=ns.new('ShaderNodeTexBrick');brick.location=(-800,620);link(xy.outputs[0],brick.inputs[0])
   red=rgb[0]>rgb[1]*1.22;brick.offset=.5 if red else 0;brick.offset_frequency=2
   for name,factor in [('Color1',1.09),('Color2',.86),('Mortar',1.32 if red else .7)]:brick.inputs[name].default_value=tuple(min(1,x*factor) for x in m.diffuse_color[:3])+(1,)
   for name,value in [('Scale',1.),('Mortar Size',.004),('Mortar Smooth',.001),('Brick Width',.24 if red else .92),('Row Height',.071 if red else .46)]:brick.inputs[name].default_value=value
   if t==13:
    brick.offset=0
    for name,val in [('Mortar Size',.0016),('Mortar Smooth',.0008),('Brick Width',.064),('Row Height',.212)]:brick.inputs[name].default_value=val
   link(brick.outputs['Color'],p.inputs['Base Color'])
   relief=ns.new('ShaderNodeBump');relief.location=(-300,410);relief.invert=True
   relief.inputs['Strength'].default_value=.33;relief.inputs['Distance'].default_value=.005
   link(brick.outputs['Fac'],relief.inputs['Height']);link(bump.outputs[0],relief.inputs['Normal']);link(relief.outputs[0],p.inputs['Normal'])
  if t==7 or t==5:
   mix=ns.new('ShaderNodeMixRGB');mix.location=(-330,280)
   for port,fac in [(1,.64 if t==7 else .8),(2,1.22)]:
    mix.inputs[port].default_value=tuple(x*fac for x in m.diffuse_color[:3])+(1,)
   link(noise.outputs['Fac'],mix.inputs[0]);link(mix.outputs[0],p.inputs['Base Color'])
 if t==4:
  p.inputs['Emission Color'].default_value=m.diffuse_color;p.inputs['Emission Strength'].default_value=.5
 daylight6.surface(m,key,t,p)
 return m
def build(k,obj):
 v,fs=obj;f=np.concatenate(list(fs.values())).astype('i');n=len(f)
 me=bpy.data.meshes.new(k);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(n*3);me.loops.foreach_set('vertex_index',f.ravel());me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(n,dtype='i')*3)
 for m in fs:me.materials.append(mat(m))
 me.polygons.foreach_set('material_index',np.repeat(np.arange(len(fs),dtype='i'),[len(a) for a in fs.values()]));me.update(calc_edges=True)
 if k in db or k in site9.IDS or k in site8.IDS or k in third_keys or k in ('main-library-plaza','w279301643','w1467754477','w279301638','w279302446','w279302448','w279309910','siyuan-connectors'):
  me.polygons.foreach_set('use_smooth',np.zeros(n,dtype=bool))
 if k=='third-street':
  me.polygons.foreach_set('use_smooth',np.repeat([m=='#b7ac9b' for m in fs],[len(a) for a in fs.values()]).astype(bool))
 if any(x in daylight6.WOOD for x in fs):daylight6.wood_axes(me,v,f)
 return me
def place(k,me,c,xyz=(0,0,0),rot=0,size=1):
 ob=bpy.data.objects.new(k,me);c.objects.link(ob);ob.location=xyz;ob.rotation_euler.z=rot;ob.scale=(size,)*3;return ob
data=json.load(open('gis/campus.json'));db={b['id']:b for b in data['buildings']}
import library10
augmented={r['id']:r for r in site10.RECORDS}
features10={r['id']:r for r in library10.EXTRA if r['id'] in ['housing10-bridge52','housing10-parking84','hanze10-terrace'] or library10.SOURCE.get(r['id']) in ('courts10','zhiyuan10')}
o,items=G.load('base') if base else G.scene()
for k,poses,lod in items:
 me=build(k,o.pop(k))
 if lod:o.pop(k+'_lod')
 for x,y,z,r,h in poses:place(k,me,plant if k.startswith(('tree','shrub','reeds')) else prop,(x,y,z),r,h)
for k,obj in o.items():
 b=db.get(k);v,fs=obj;mid=v.mean(0);mid[2]=0
 ob=place((site10.NAMES.get(k,site9.NAMES.get(k,b['name']))+' · ' if b else site10.NAMES[k]+' · ' if k in site10.NAMES else '凯旋门 · ' if k=='n3268435577' else '')+k,build(k,(v-mid,fs)),groups10[site10.IDS[k]] if k in site10.IDS else groups10[site10.EXTRA_IDS[k]] if k in site10.EXTRA_IDS else v9group if k in site9.IDS else v8group if k in site8.IDS else third_group if k in third_keys else main if k in ("w279301643","w1467754477","main-library-plaza") else focus if k.startswith(('w279301638','w279302446','w279302448','w279309910','siyuan','sjtu300','w292024319','w279302450','w279301645','n2835240260')) else arch if b or 'gate' in k else land,mid)
 if k in ('siyuan-welcome','siyuan-stop','siyuan-flowerbed','sjtu300','siyuan-court'):
  ob.name={'siyuan-welcome':'上海交通大学欢迎您','siyuan-stop':'校园巴士站牌','siyuan-flowerbed':'花坛与旗台','sjtu300':'思源门','siyuan-court':'菁菁堂广场'}[k]+' · '+k
  ob['source_module']='siyuan' if k in ('sjtu300','siyuan-court') else 'welcome11'
 if b:
  for a in ('id','height','levels','entry','lonlat','kind','heightEstimated','entryEstimated'):ob[a]=b[a]
  ob['source_levels']=b['levels'];ob['source_height']=b['height']
  ob['height']=round(float(v[:,2].max()),3)
  if k in site10.IDS:
   ob['levels']=site10.LEVELS[k];ob['source_module']=site10.IDS[k];ob['detail_note']=site10.NOTES[k]
 if k in augmented or k in features10:
  item=augmented.get(k) or features10[k]
  src=library10.SOURCE[k]
  if k in augmented:ob['id']=k
  else:
   ob.name=item['name']+' · '+k
   for old in list(ob.users_collection):old.objects.unlink(ob)
   groups10[src].objects.link(ob)
  ob['source_module']=src;ob['detail_note']=item['note']
  ob['height']=round(float(v[:,2].max()),3);ob['heightEstimated']=True
  ob['levels']=item.get('levels') or 1
  ob['kind']=item.get('kind',item.get('category','building'))
  if item.get('walkDoor'):ob['entry']=item['walkDoor']
place('地表',build('Ground',(np.array([[-8000,-8000,-.05],[8000,-8000,-.05],[8000,8000,-.05],[-8000,8000,-.05]],'f'),{'grass:#779653':np.array([[0,1,2],[0,2,3]])})),land)
from welcome11 import world as axis11,CX,CY
shots=list(shots)+[('思源门花坛',axis11(9.145,85.94,1.73),axis11(CX+.52,CY,-1.06),39.),('上海交通大学欢迎您',axis11(CX,96.05,1.79),axis11(CX,CY,1.46),41.)]
for j,(name,eye,aim,lens) in enumerate(shots):
 cd=bpy.data.cameras.new(name);cd.lens=lens;cd.clip_end=10000;cd.clip_start=.1;cam=place('%02d '%j+name,cd,cams,eye);cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
 cd.dof.use_dof=True
 cd.dof.focus_distance=math.dist(eye,aim)
 cd.dof.aperture_fstop=6.3 if eye[2]<7 else 9
 cd.dof.aperture_blades=9
 if j==len(shots)-2:sc.camera=cam
if not base:
 import closeups12
 gallery=collection('00 | 校园近景')
 for j,(key,site,title,_,pose) in enumerate(closeups12.VIEWS,len(shots)):
  x,y,heading,elev,angle=pose
  eye=(x,y,closeups12.FLOORS[key]+1.66)
  look=Vector((math.sin(heading)*math.cos(elev),math.cos(heading)*math.cos(elev),math.sin(elev)))
  cd=bpy.data.cameras.new(title)
  cd.sensor_fit='VERTICAL'
  cd.sensor_height=24
  cd.lens=12/math.tan(angle*.5)
  cd.clip_start=.085
  cd.clip_end=10000
  cam=place(str(j)+' '+title,cd,gallery,eye)
  cam.rotation_euler=look.to_track_quat('-Z','Y').to_euler()
  cam['web_view']=key
  cam['building_ref']=site
sc['origin_wgs84']=data['origin'];sc['projection']='WGS84 local AEQD | X east Y north Z up';sc['credit']='© OpenStreetMap contributors | https://openstreetmap.org/copyright | ODbL 1.0'
for scr in bpy.data.screens:
 for area in scr.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.clip_end=10000;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('build/base.blend' if base else 'Minhang.blend'),compress=True)
