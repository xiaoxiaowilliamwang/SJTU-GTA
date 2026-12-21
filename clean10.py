"""Resolve large coplanar upward faces where adjoining roofs, tracks and pavements overlap.
Flat geometry only. Clip laterally in ENU. Narrower painted shapes take precedence.
Retain faces which merely share an edge, holes, materials and world-space dimensions.
"""
import numpy as np, shapely as sh
from collections import defaultdict
import math
def parts(shape):
 if shape.geom_type=='Polygon':
  yield shape
 elif hasattr(shape,'geoms'):
  for piece in shape.geoms:yield from parts(piece)

def clean(objects):
 # Duplicate top faces make black streaks in path-traced views. Keep thin lines separate.
 info={}
 for k,(v,fs) in objects.items():
  if k.startswith(('tree','shrub','course_','bike','roadbike','ebike','fallen','car','lamp')):continue
  events=defaultdict(list);drop=defaultdict(set);extra=defaultdict(list)
  for m,f in fs.items():
   tri=v[f]
   areas=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])[:,2]
   g=(np.ptp(tri[:,:,2],axis=1)<1.e-6)&(areas>.04)&(tri[:,0,2]>=-.044)
   for j in np.where(g)[0]:
    events[tri[j,0,2]].append((m,j,tri[j,:,:2],areas[j]))
  for z,l in events.items():
   if len(l)<3:continue
   lim=.78 if z<2.35 else 8.
   polys=sh.polygons(np.asarray([r[2] for r in l]));a=sh.area(polys).sum()
   if a<lim:continue
   union=sh.union_all(polys);lost=a-union.area
   if lost<max(.0005*a,lim):continue
   # With integer input coordinates from float32, exact edge neighbours don't overlap.
   tree=sh.STRtree(polys)
   hits=tree.query(polys,predicate='intersects')
   keep=hits[0]<hits[1];left,right=hits[:,keep]
   conflicts=sh.area(sh.intersection(polys[left],polys[right]))>1.e-6
   if not conflicts.any():continue
   impacted=set(left[conflicts])|set(right[conflicts])
   groups=defaultdict(list)
   for i in sorted(impacted):groups[l[i][0]].append(i)
   # Restrict the union to the conflicting faces. This preserves untouched topology elsewhere.
   order=sorted(groups,key=lambda m:sum(l[i][3] for i in groups[m])/len(groups[m]))
   over=None;area=0;pending=[]
   for m in order:
    shape=sh.union_all(polys[groups[m]])
    clipped=shape if over is None else shape.difference(over)
    over=shape if over is None else sh.union(over,shape)
    for piece in parts(clipped):
     if piece.is_empty or piece.area<1.e-7:continue
     # Quantise newly split points to the same single precision as the Blender cache.
     for t in sh.constrained_delaunay_triangles(piece).geoms:
      p=np.asarray(t.exterior.coords,dtype='f')[:3]
      u,w=p[1]-p[0],p[2]-p[0];a2=u[0]*w[1]-w[0]*u[1]
      if abs(a2)<.0000001:continue
      area+=abs(float(a2))*.5
      pending.append((m,np.column_stack((p if a2>0 else p[::-1],np.full(3,z,'f')))))
   if abs(area-over.area)>.012+area*.00012:raise ValueError((k,z,area,over.area))
   for i in impacted:drop[l[i][0]].add(l[i][1])
   for m,t in pending:extra[m].append(t)
   info.setdefault(k,[]).append([round(float(z),5),round(float(lost),3)])
  if drop:
   new={};coords=[v];offset=len(v)
   for m,faces in fs.items():
    if m not in drop:new[m]=faces;continue
    kept=np.delete(faces,list(drop[m]),axis=0)
    if extra[m]:
     add=np.asarray(extra[m],'f').reshape(-1,3)
     kept=np.concatenate((kept,np.arange(offset,offset+len(add),dtype='<i4').reshape(-1,3)))
     coords.append(add);offset+=len(add)
    if len(kept):new[m]=kept
   objects[k]=(np.concatenate(coords),new)
 print('Cleaned coplanar faces:',len(info),'mesh groups')
 return info
