"""Walkable exterior faces of the reconstructed buildings, derived from the same triangle set.
Horizontal risers are only included when wide enough to be steps. Ignore furniture and window sills.
The local road scene is generated last, so clip its infill trees against the actual entrance slabs as well.
"""
from pathlib import Path
from collections import defaultdict
import json, numpy as np, shapely as sh
dest=Path(__file__).parent/'build'/'ground10.json'
def make(objects):
 import site10
 rows=[]
 for k,(v,fs) in objects.items():
  # Public squares use explicit paving polygons. Exclude their seats and planting.
  if site10.EXTRA_IDS.get(k)=='east13':continue
  if k not in site10.IDS and k not in site10.EXTRA_IDS and k not in ('local10-bike-paths','w288169143','hanze10-terrace','zhiyuan10-decks','zhiyuan10-lawn','w154427164','w221476871'):continue
  groups=defaultdict(list)
  for mat,f in fs.items():
   if mat.startswith(('leaf:','glass:','light:','water:','grass:')):continue
   p=v[f];z=p[:,:,2]
   p=p[(np.ptp(z,axis=1)<.0001)&(z[:,0]>.002)&(z[:,0]<1.821)]
   if not len(p):continue
   a=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])[:,2]
   for tri in p[a>.089]:
    groups[round(float(tri[0,2]),3)].append(tri[:,:2])
  for h,t in groups.items():
   shape=sh.union_all(sh.polygons(np.asarray(t)),grid_size=.003)
   for poly in sh.get_parts(shape):
    if poly.geom_type!='Polygon' or poly.area<(.45 if h<.2 else .56):continue
    if h>.2:
     # Exclude narrow glazing bars, sills and small signs.
     if poly.area<.097*poly.length or poly.buffer(-.102).is_empty:continue
     if mat_like_furniture(poly,h):continue
    def ring(r):return np.round(np.asarray(r.coords)[:-1],3).tolist()
    p=poly.simplify(.005)
    rows.append([h,ring(p.exterior),[ring(r) for r in p.interiors],k])
 # Only lift the eye where lower treads provide an approach. This keeps windowsills
 # and isolated plant boxes from becoming phantom steps.
 rows.sort(key=lambda r:r[0])
 stepped=defaultdict(list)
 def connected(r):
  z,ring,holes,k=r
  shape=sh.Polygon(ring,holes)
  if z>.19 and not any(.016<z-l<.19 and sh.dwithin(shape,p,.127) for l,p in reversed(stepped[k])):return False
  stepped[k].append((z,shape));return True
 rows=[r for r in rows if connected(r)]
 dest.write_text(json.dumps(rows,separators=(',',':')))
 print('Exterior landing faces',len(rows))
def mat_like_furniture(poly,h):
 # A step or terrace has a substantial clear length. Do not promote the tops of short walls.
 return (h>.43 and poly.area<1.6 and poly.length<6.4) or (h>.83 and poly.area<3.2 and poly.length<10)
def records():return json.loads(dest.read_text())
def hard():
 from street10 import F,rectangle
 out=[sh.Polygon(q,holes) for z,q,holes,k in records() if z<.775]
 out.extend([sh.Polygon(rectangle(F(0),-5.89,-17.332,24.51,10.69)),sh.Polygon(rectangle(F(52),8.93,-.62,8.72,26.11))])
 return out
