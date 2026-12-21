"""Extract editable lake meshes with the lake stone as origin."""
import numpy as np,json
from pathlib import Path
from gltf import encode,scene
from environment import Kit
import shapely as S
from site7 import O
objects,items=scene()
origin=np.array([*O,0],dtype='<f4')
parts=[];inst=[]
bounds=S.box(-563,-421,-280,-110)
ids={'w279301638','w279302448','w279302446','w279309910','w292024319','w279302450','w279301645','n2835240260'}
for key,(v,fs) in objects.items():
 if key in ids or key.startswith(('siyuan_','siyuan-connectors')):
  parts.append((key,(v-origin,fs)))
for key,obj,lod in items:
 poses=[]
 for x,y,z,r,s in obj.tolist():
  if bounds.contains(S.Point(x,y)):poses.append([x-O[0],y-O[1],z,r,s])
 if poses:inst.append((key,objects[key],poses))
g=Kit();g.fill('grass:#739151',bounds,-.05)
d=json.loads(Path('gis/campus.json').read_text())
for a in d['areas']:
 if a['kind']=='water':
  g.fill('water:#498788',S.Polygon(a['points'],a.get('holes',[])).intersection(bounds),-.015)
for q in d['roads']:
 ln=S.LineString(q['points']).buffer(q['width']*.5).intersection(bounds)
 if ln.area>0:
  road=q['width']>=5
  g.fill('road:#595c60' if road else 'road:#c9c0ae',ln,.024 if road else .09 if q['tags'].get('bridge')=='yes' else .01)
for m,v,fs in g.parts():
 parts.append(('base '+m,(np.array(v,'<f4')-origin,{m:np.array(fs,'<i4')})))
encode(Path('SJTU-Siyuan-Lake.glb'),parts,inst)
