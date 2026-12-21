"""Build common geometry cache, tiled WebGL, and ray scene. Coordinates in metres."""
from pathlib import Path
import json,sys,math,pickle,base64
from collections import defaultdict
import numpy as np
root=Path('build');root.mkdir(exist_ok=True)
def dump(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False,default=lambda value:value.tolist())
def raw(i,m,v,f):
 if not len(f):return
 key=str(i)
 start=len(V[key]); V[key].extend(v)
 group=F[key][m]
 for face in f:
  for j in range(1,len(face)-1):group.append((int(face[0])+start,int(face[j])+start,int(face[j+1])+start))
def flush():
 result={}
 for k,v in V.items():
  vs=np.array(v,'<f4');assert np.isfinite(vs).all(),k
  result[k]=(vs,{m:np.array(f,'<i4') for m,f in F[k].items()})
 V.clear();F.clear();return result
V=defaultdict(list);F=defaultdict(lambda:defaultdict(list));ins=[]
def instance(id,parts,poses,lod=None):
 if len(poses)==0:return
 for m,v,f in parts:raw(id,m,v,f)
 if lod:
  for m,v,f in lod:raw(id+'_lod',m,v,f)
 ins.append((id,np.asarray(poses,'<f4'),bool(lod)))
raw.instance=instance
def base(d):
 from shapely import Polygon,constrained_delaunay_triangles
 for b in d['buildings']:
  h=b['height'];g=Polygon(b['points'],b.get('holes',[])).buffer(0)
  for t in constrained_delaunay_triangles(g).geoms:
   raw(b['id'],'#938f87',[(x,y,h) for x,y in t.exterior.coords[:3]],[(2,1,0)])
  for ring in [b['points']]+b.get('holes',[]):
   for a,c in zip(ring,ring[1:]+ring[:1]):raw(b['id'],'wall:#dbc7b3',[(*a,0),(*c,0),(*c,h),(*a,h)],[(0,1,2,3)])
def cache(kind):
 data=json.load(open('gis/campus.json'))
 import site10
 # Retain the original no-planting areas for the seeded environment pass.
 # This keeps cleared plots open and avoids moving unrelated trees and bikes.
 if kind in ('base','buildings'):data['buildings']=site10.active_buildings(data['buildings'])
 if kind in ('environment','buildings'):site10.roads(data)
 if kind=='base':base(data)
 else:__import__(kind).generate(data,raw)
 if kind=="buildings":
  for table in [V,F]:table.pop('w292024319',None)
  import lake,landmarks
  lake.generate(data,raw)
  landmarks.generate(data,raw)
  site10.extra(data,raw)
  import welcome11
  welcome11.make(raw)
 if kind=="environment":
  import street,approaches
  approaches.add(data,raw)
  street.generate(data,raw)
 objects=flush()
 if kind in ('buildings','environment'):
  import clean10
  (root/('unions-'+kind+'.json')).write_text(dump(clean10.clean(objects)))
 print(kind,len(objects),sum(len(f) for v,fs in objects.values() for f in fs.values()),'triangles',sum(len(a) for k,a,l in ins),'instances')
 if kind=='buildings':
  site10.size_register(objects)
  import ground10
  ground10.make(objects)
 pickle.dump((objects,ins),open(root/(kind+'.pkl'),'wb'),protocol=5)
def load(k):return pickle.load(open(root/(k+'.pkl'),'rb'))
types=['','glass','leaf','water','light','road','wall','grass','route','metal','enamel','autoglass','paint','ceramic','fanstone']
def color(mat):
 tp,_,code=mat.rpartition('#');tp=tp.rstrip(':')
 return [*bytes.fromhex(code),types.index(tp) if tp in types else 0]
def vertex(obj):
 v,fs=obj;out=np.zeros((sum(map(len,fs.values())),3,20),'u1');i=0
 for mat,f in fs.items():
  a=out[i:i+len(f)];i+=len(f);p=v[f]
  a[:,:,:12]=p.view('u1');a[:,:,16:20]=color(mat)
  n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-12)
  a[:,:,12:15]=(n*127).round().astype('i1')[:,None,:].view('u1')
 return out
def scene():
 o,_=load('buildings');e,items=load('environment');assert not set(o)&set(e),set(o)&set(e);o.update(e)
 return o,items
def export():
 o,items=scene()
 folder=Path('web/tiles');folder.mkdir(exist_ok=True)
 for p in folder.glob('*.js'):p.unlink()
 stream=open(root/'film.bin','wb')
 def write(k,a):
  url='tiles/'+k+'.js';b=base64.b64encode(a.tobytes()).decode()
  Path('web',url).write_text('window.tileData("'+url+'","'+b+'");')
  return dict(url=url,n=len(a)*3)
 def film(a,poses):
  np.array([len(a),len(poses)],'<i4').tofile(stream);a.tofile(stream);np.asarray(poses,'<f4').tofile(stream)
 I=[];T=[]
 for j,(k,poses,lod) in enumerate(items):
  a=vertex(o.pop(k));film(a,poses)
  I.append(dict(**write('a%d'%j,a),poses=poses.round(4).astype(float).round(4).tolist(),id=k,lod=write('l%d'%j,vertex(o.pop(k+'_lod'))) if lod else None))
 groups=defaultdict(list)
 for k,obj in o.items():
  a=vertex(obj);p=a[:,:,:12].view('<f4');idx=np.floor(p[:,:,:2].mean(1)/180).astype(int);keys=idx[:,0]*1000+idx[:,1]
  if len(a)==0:continue
  order=np.argsort(keys)
  for ids in np.split(order,np.flatnonzero(np.diff(keys[order]))+1):groups[int(keys[ids[0]])].append(a[ids])
 for j,(key,chunks) in enumerate(sorted(groups.items())):
  a=np.concatenate(chunks);p=a[:,:,:12].view('<f4');size=np.ptp(p,axis=1).max(1);c=(p.min((0,1))+p.max((0,1)))/2
  rad=np.linalg.norm(p-c,axis=2).max()
  a=a[np.argsort(-size)]
  film(a,[])
  T.append(dict(**write('t%d'%j,a),x=float(c[0]),y=float(c[1]),r=float(rad)+1,counts=[int((size>=v).sum()*3) for v in (4,1.2,.4)]))
 Path('gis/instances.json').write_text(dump({v['id']:v['poses'] for v in I}))
 print('Web tiles',len(T),'instances',len(I));Path('web/tiles.js').write_text('window.TILES='+dump(T)+';window.INSTANCES='+dump(I)+';')
if __name__=='__main__':
 for k in sys.argv[1:]:
  if k=='export':export()
  else:cache(k);ins.clear()
