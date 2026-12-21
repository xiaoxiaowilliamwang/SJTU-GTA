"""Export the dining precinct, surrounding terrain and instances. Origin: third.O."""
import numpy as np, json
from pathlib import Path
from gltf import encode,scene
from third import O,A,local,Frame,Kit,S
objects,items=scene()
anchor=np.array([*O,0],dtype='<f4')
parts=[];inst=[]
keys=['w279301641','w539852457','w539852458','third-street','third-waterfront','third-east','w288168318','w288168319','w288168320']
for key in keys:
 v,fs=objects[key]
 parts.append((key,(v-anchor,fs)))
for key,obj,lod in items:
 poses=[]
 for x,y,z,r,s in obj.tolist():
  u,v=local((x,y))
  if -20<u<102 and -58<v<89:poses.append([x-O[0],y-O[1],z,r,s])
 if poses:inst.append((key,objects[key],poses))
g=Kit();f=Frame(None,O,A)
area=S.Polygon([f.p(x,y)[:2] for x,y in ((-67,-58),(102,-58),(102,90),(-67,90))])
g.fill('grass:#739151',area,-.05)
d=json.loads(Path('gis/campus.json').read_text())
for q in d['areas']:
 if q['id']=='w130800047':g.fill('water:#498788',S.Polygon(q['points']).intersection(area),-.015)
for q in d['roads']:
 if q['id']=='w130800017':g.fill('road:#595c60',S.LineString(q['points']).buffer(q['width']*.5).intersection(area),.024)
for m,v,fs in g.parts():
 parts.append((m,(np.array(v,'<f4')-anchor,{m:np.array(fs,'<i4')})))
encode(Path('SJTU-Third.glb'),parts,inst)
