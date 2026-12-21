"""Simplified top projections of model geometry, with holes. These are not surveying footprints.
Scan by area, skip narrow frame hardware and foliage. When a projection is negligible, retry
at grade for low objects and pitches, then use the compact convex envelope as a last resort.
"""
from pathlib import Path
import json,sys
from collections import Counter
import numpy as np
import shapely as sh
from pyproj import Transformer
import library10
dest=Path('gis/outlines10.json')
def make_model_projection(k,v,fs,category):
 fine=k in ('siyuan_square','zhiyuan10-sign','zhiyuan10-stone','hanze10-terrace')
 pieces=[]
 for mat,f in fs.items():
  if mat.startswith(('leaf:','water:','light:')):continue
  p=v[f];u=p[:,1]-p[:,0];a=p[:,2]-p[:,0]
  areas=np.abs(u[:,0]*a[:,1]-u[:,1]*a[:,0])
  ok=areas>(.001 if fine else .045)
  if np.any(ok):pieces.append(p[ok])
 if pieces:
  p=np.concatenate(pieces,axis=0)
  cap=p[p[:,:,2].mean(1)>1.91]
  for top,block in ((True,cap),(False,p)):
   if top and (k in library10.PARTS and k!='w292024319' or k=='north10-oval'):continue
   if not len(block):continue
   polys=sh.polygons(block[:,:,:2].astype(float))
   # Remove exact duplicates before clipping.
   poly=sh.union_all(polys,grid_size=.035)
   if poly.area<(.22 if fine else max(5,np.prod(np.ptp(v[:,:2],axis=0))*.072)):continue
   poly=poly.buffer(.135,quad_segs=1,join_style=2).buffer(-.135,quad_segs=1,join_style=2)
   poly=poly.simplify(.165,preserve_topology=True)
   keep=[x for x in sh.get_parts(poly) if x.geom_type=='Polygon' and x.area>min(1.35,poly.area*.032)]
   if not keep:continue
   s=sh.union_all(keep).buffer(0)
   if not s.is_empty and s.area>0:return s,'upper' if top else 'all'
 return sh.MultiPoint(v[:,:2]).convex_hull,'hull'
def process():
 data,m=library10.catalog()
 origin=json.loads(Path('gis/campus.json').read_text())['origin']
 tf=Transformer.from_crs(f'+proj=aeqd +lon_0={origin[0]} +lat_0={origin[1]} +ellps=WGS84 +units=m',4326,always_xy=True)
 out={};geo=[]
 for i,r in enumerate(data):
  k=r['id'];v,f=m[k]
  poly,kind=make_model_projection(k,v,f,r.get('category'))
  if poly.geom_type!='Polygon' and poly.geom_type!='MultiPolygon':
   poly=poly.buffer(.08);kind='hull'
  assert poly.area>0 and poly.is_valid,k
  def ring(ring):
   return np.asarray(ring.coords)[:-1].round(3).tolist()
  poly=sh.set_precision(poly,.005)
  loops=[ [ring(q.exterior)]+[ring(h) for h in q.interiors] for q in sh.get_parts(sh.orient_polygons(poly))]
  out[k]={'type':kind,'loops':loops}
  def ll(a):
   lon,lat=tf.transform(*np.asarray(a+[a[0]]).T)
   return np.column_stack((lon,lat)).round(9).tolist()
  rings=[[ll(loop) for loop in item] for item in loops]
  geom={'type':'MultiPolygon','coordinates':rings}
  shape=sh.from_geojson(json.dumps(geom))
  if not shape.is_valid:
   repaired=sh.orient_polygons(shape.buffer(0))
   assert abs(repaired.area-shape.area)<max(1e-13,shape.area*.0001),k
   geom={'type':'MultiPolygon','coordinates':[sh.geometry.mapping(q)['coordinates']for q in sh.get_parts(repaired)]}
  assert sh.from_geojson(json.dumps(geom)).is_valid,k
  geo.append(dict(type='Feature',id=k,properties={'id':k,'name':r['name'],'model':i+1,'model_top_m':r['meshHeight10'],'projection':kind,'module':r['module10']},geometry=geom))
  if i%30==0:print(i,k,len(loops),kind,flush=True)
 dest.write_text(json.dumps(out,separators=(',',':')))
 Path('gis/outlines10.geojson').write_text(json.dumps({'type':'FeatureCollection','features':geo,'attribution':'V10 approximate model projection · © OpenStreetMap contributors, ODbL 1.0'},ensure_ascii=False,separators=(',',':')))
 print('V10 model projections',len(out),Counter(v['type'] for v in out.values()))
if __name__=='__main__':process()
