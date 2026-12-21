"""OSM road context beyond clipping line. Gate apron dimensions are estimates."""
from gis.clean import *
from environment import Kit
from shapely.affinity import rotate
def add(data,mesh):
 campus=Polygon(data['boundary']);ring=campus.buffer(42).difference(campus.buffer(-.01))
 xml=ET.parse(ROOT/'campus.osm');n={i.get('id'):xy(float(i.get('lon')),float(i.get('lat'))) for i in xml.findall('node')}
 for i in xml.findall('way'):
  t=tags(i);h=t.get('highway')
  if not h or h in ('proposed','construction') or h.startswith('motorway'):continue
  l=LineString([n[j.get('ref')] for j in i.findall('nd')])
  if not l.intersects(ring):continue
  k=Kit();w=number(t.get('width')) or dict(footway=2,path=1.8,cycleway=3,primary=11,secondary=10,residential=6).get(h,5)
  k.fill('road:#606165' if w>=4 else 'road:#bdb8ac',l.buffer(w*.5).intersection(ring),.003 if w>=4 else .001)
  k.flush('edge'+i.get('id'),mesh)
 for x,y,ang,a,b in [(1302,635,-70,16,11)]:
  k=Kit()
  def loc(u,v):
   c=math.cos(math.radians(ang));s=math.sin(math.radians(ang));return x+u*c-v*s,y+u*s+v*c
  def rect(a,b):return Polygon([loc(u,v) for u,v in [(-a,-b),(a,-b),(a,b),(-a,b)]])
  k.fill('road:#b4afa5',rect(a,b),-.004)
  for j in range(-a+1,a,2):k.line('#99958e',loc(j,-b),loc(j,b),.025,.006,-.002)
  for j in range(-b+1,b,2):k.line('#99958e',loc(-a,j),loc(a,j),.025,.006,-.002)
  k.flush('apron'+str(x),mesh)
