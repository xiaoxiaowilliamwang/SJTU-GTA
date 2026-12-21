"""Regenerate local campus data from the OSM XML map. Python >=3.10, shapely>=2, pyproj>=3."""
import sys,math,json,re,hashlib,urllib.request,xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
from pyproj import Proj
from shapely import Polygon,Point,LineString,make_valid,STRtree,union_all
from shapely.ops import nearest_points
from shapely.geometry.polygon import orient
ROOT=Path(__file__).resolve().parent
ORIGIN=[121.43,31.025]
projection=Proj(proj='aeqd',lon_0=ORIGIN[0],lat_0=ORIGIN[1],ellps='WGS84',units='m')
def xy(lon,lat): return [round(v,3) for v in projection(lon,lat)]
def lonlat(x,y): return [round(v,8) for v in projection(x,y,inverse=True)]
URL='https://api.openstreetmap.org/api/0.6/map?bbox=121.413,31.011,121.446,31.04'
def parts(g,typ):
 if g.is_empty:return
 if g.geom_type==typ:yield g
 elif hasattr(g,'geoms'):
  for a in g.geoms:yield from parts(a,typ)
def tags(i):return {j.get('k'):j.get('v') for j in i.findall('tag')}
def name(t):return t.get('name:zh') or t.get('name') or t.get('name:en') or ''
def pt(p):return [round(p.x,3),round(p.y,3)]
def coords(ring):return [[round(a,3),round(b,3)] for a,b in list(ring.coords)[:-1]]
def feature(id,t,p):
 p=orient(p,1)
 return dict(id=id,name=name(t),tags=t,points=coords(p.exterior),holes=[coords(i) for i in p.interiors])
def building_type(t):
 s=name(t);b=t['building']
 if b in ('apartments','dormitory') or '宿舍' in s:return 'dorm'
 if '图书' in s or t.get('amenity')=='library':return 'library'
 if '餐饮' in s or '食堂' in s or t.get('amenity')=='restaurant':return 'dining'
 if re.search('体育|游泳|球场|运动场',s) or b=='grandstand':return 'sport'
 if re.search('上院|中院|下院|陈瑞球|教学',s) or b=='school':return 'teaching'
 if re.search('实验|研究|学院|科学',s):return 'lab'
 if b=='university':return 'office'
 return 'other'
def number(s,d=0):
 try:return float(str(s).rstrip(' m'))
 except ValueError:return d
def parse():
 path=ROOT/'campus.osm'
 if '--download' in sys.argv or not path.exists():
  raw=urllib.request.urlopen(URL,timeout=180).read()
  if ET.fromstring(raw).find("way[@id='288249651']") is None:raise ValueError('Boundary absent')
  path.write_bytes(raw)
 x=ET.parse(path)
 n={i.get('id'):xy(float(i.get('lon')),float(i.get('lat'))) for i in x.findall('node')}
 w={i.get('id'):[n[j.get('ref')] for j in i.findall('nd')] for i in x.findall('way')}
 campus=Polygon(w['288249651'])
 assert campus.is_valid
 areas=[];buildings=[];roads=[];pois=[];shapes=[];canals=[];ent=[]
 d=dict(origin=ORIGIN,projection=projection.srs,boundary=coords(campus.exterior),boundaryId='w288249651',areaM2=round(campus.area),buildings=buildings,areas=areas,roads=roads,pois=pois,
 source=dict(attribution='© OpenStreetMap contributors • ODbL 1.0',url=URL,license='https://www.openstreetmap.org/copyright',sha256=hashlib.sha256(path.read_bytes()).hexdigest(),additional='https://map.sjtu.edu.cn/ • individual gate locations'))
 for i in x.findall('node'):
  t=tags(i);j=i.get('id')
  if not t or not campus.buffer(5).covers(Point(n[j])):continue
  if 'entrance' in t and t.get('access')!='no' and t.get('level','0')=='0':ent.append(Point(n[j]))
  k='gate' if 'gate' in t.get('barrier','') else 'bus' if t.get('highway')=='bus_stop' else 'entrance' if 'entrance' in t else t.get('natural') or t.get('highway') or t.get('amenity') or 'other'
  if k!='other' or name(t):pois.append(dict(id='n'+j,points=[n[j]],kind=k,tags=t,name=name(t)))
 for j,s,a,b in [(300,'思源门',121.426219403588,31.0198434530599),(301,'北一门',121.420933842282,31.0301657666552),(302,'北三门',121.436206877338,31.0352696439572),(303,'西二门',121.42031908023,31.0248644333734),(297,'北二门',121.428653240155,31.0326130442),(100011,'游泳馆门',121.42141,31.02244)]:
  pois.append(dict(id='sjtu'+str(j),points=[xy(a,b)],kind='gate',name=s,tags={'source':'https://map.sjtu.edu.cn/','markerId':str(j)}))
 pois.append(dict(id='sjtu214',points=[xy(121.42527151114338,31.02112953836533)],kind='lawn',name='仰思坪',tags={'source':'https://map.sjtu.edu.cn/','markerId':'214'}))
 def area(id,t,g,k,extra=None):
  for idx,a in enumerate(parts(make_valid(g.intersection(campus)),'Polygon')):
   if a.area>0.5:areas.append(dict(**feature(id+(':'+str(idx) if idx else ''),t,a),kind=k,**(extra or {})))
 for i in x.findall('way'):
  t=tags(i);j=i.get('id');p=w[j];id='w'+j
  if len(p)<2 or not t:continue
  h=t.get('highway','')
  if h and h not in ('construction','proposed') and t.get('area')!='yes':
   width=number(t.get('width')) or {'footway':2,'cycleway':2.8,'pedestrian':4,'path':1.6,'motorway':9,'motorway_link':5,'secondary':10,'residential':6,'living_street':5}.get(h,6 if name(t) else 4)
   ok=h not in ('motorway','motorway_link','trunk','trunk_link') and t.get('access') not in ('no','private')
   walk=t.get('foot','yes' if ok and h!='cycleway' else 'no') not in ('no','private')
   bike=t.get('bicycle','yes' if ok and h not in ('footway','steps','pedestrian','path') else 'no') not in ('no','private','dismount')
   for idx,l in enumerate(parts(LineString(p).intersection(campus),'LineString')):
    if l.length<.05:continue
    roads.append(dict(id=id+(':'+str(idx) if idx else ''),points=[[round(a,3),round(b,3)] for a,b in l.coords],width=width,widthEstimated=not number(t.get('width')),kind=h,name=name(t),tags=t,walk=walk,bike=bike,length=round(l.length,3)))
  if t.get('waterway') in ('canal','river','stream'):canals.append((id,t,LineString(p)));continue
  if p[0]!=p[-1] or len(p)<4:continue
  g=make_valid(Polygon(p))
  if not g.intersects(campus):continue
  if 'building' in t and t['building']!='no' and campus.covers(g.representative_point()):
   if j=='279301643':g=g.difference(Polygon(w['1467754477']))
   shapes.append((id,t,g));continue
  k={'water':'water','wood':'wood','grassland':'grass'}.get(t.get('natural')) or {'meadow':'grass','grass':'grass','forest':'wood','orchard':'wood'}.get(t.get('landuse')) or {'pitch':'pitch','track':'track','garden':'grass','park':'grass'}.get(t.get('leisure')) or {'parking':'parking','bicycle_parking':'bike_parking'}.get(t.get('amenity'))
  if t.get('area')=='yes' and h:k='plaza'
  if k:area(id,t,g,k)
 for i in x.findall('relation'):
  t=tags(i)
  if 'building' not in t or t.get('type')!='multipolygon':continue
  def rings(role):return union_all([Polygon(w[a.get('ref')]) for a in i.findall('member') if a.get('role')==role and a.get('ref') in w])
  g=rings('outer').difference(rings('inner'))
  if not g.is_empty and campus.contains(g.representative_point()):shapes.append(('r'+i.get('id'),t,g))
 waters=union_all([Polygon(a['points'],a['holes']) for a in areas if a['kind']=='water'])
 for id,t,l in canals:
  width=number(t.get('width')) or 10
  g=l.buffer(width*.5,cap_style='flat').difference(waters)
  area(id,t,g,'water',dict(widthEstimated=True,centerline=[list(q) for q in l.coords]))
  waters=waters.union(g)
 lines=[LineString(r['points']) for r in roads if r['walk']]
 tree=STRtree(lines)
 # Competing parent/child footprints overlap geometrically. Preserve a mapping to the raw records.
 d['superseded']={'r20365216':['w1491794235','w519940308'],'w283144429':['w1416689899','w1416689900','w1416689901']}
 d['subtract']={'w279301644':['w297847540'],'w279313861':['w539787351','w539787352','w539787353'],'w279494337':['w519940306','w519940307'],'w283150440':['w539393582'],'w279301643':['w1467754477']}
 byid={ident:shape for ident,_,shape in shapes}
 solids=union_all([shape for ident,_,shape in shapes if ident!='r20365216'])
 for id,t,g in shapes:
  if id in d['superseded']:continue
  if id in d['subtract']:g=g.difference(union_all([byid[a] for a in d['subtract'][id]]))

  for idx,p in enumerate(sorted(parts(g,'Polygon'),key=lambda q:-q.area)):
   if p.area<1:continue
   b=feature(id+(':'+str(idx) if idx else ''),t,p)
   k=building_type(t)
   height=number(t.get('height'))
   levels=int(number(t.get('building:levels')))
   floor=3.15 if k=='dorm' else 4.2 if k in ('sport','library','dining') else 3.9
   estimated=not levels
   if id=='w279495023' and not levels:levels=5 # soai.sjtu.edu.cn indicates offices on floors 4, 5
   if id=='w1416689899':levels=13 # height of larger parent transferred to largest wing, unverified
   if not levels:levels=max(1,round(height/floor)) if height else (6 if id=='w279301643' else 1 if p.area<100 else {'dorm':6,'library':5,'teaching':5,'dining':3,'other':2,'sport':3,'lab':5}.get(k,4))
   def score(a):
    z=lines[tree.nearest(a)]
    ramp=LineString([a,nearest_points(z,a)[0]])
    return a.distance(z)+100*ramp.intersection(solids).length+50*waters.intersection(ramp).length
   ep=[a for a in ent if p.exterior.distance(a)<.05]
   if ep:entry=min(ep,key=score)
   else:
    edges=[LineString([a,z]) for a,z in zip(p.exterior.coords,list(p.exterior.coords)[1:])]
    opts=[e for e in edges if e.length>=4] or edges
    entry=min([e.interpolate(.5,normalized=True) for e in opts],key=score)
   c=pt(p.centroid);e=pt(entry)
   b.update(height=height or round(levels*floor,2),levels=levels,kind=k,entry=e,position=c+[0],lonlat=lonlat(*c),entryEstimated=not ep,levelsEstimated=estimated,heightEstimated=not height,footprintSource='OpenStreetMap',collision='none' if id=='w279309242' else 'exterior',roadPoint=pt(nearest_points(lines[tree.nearest(entry)],entry)[0]),confidence=dict(footprint='OSM',height='OSM' if height else 'inferred' if not estimated else 'low',entry='OSM entrance' if ep else 'low'))
   b['aliases']={'w279495023':['人工智能学院（闵行办公室）'],'r16439960':['光彪楼','致远学院'],'w279301643':['主图书馆','主馆'],'w1467754477':['图书信息楼塔楼']}.get(id,[])
   if id=='w279495023':b.update(levelsSource='https://soai.sjtu.edu.cn/',levelsNote='闵行办公室位于四、五楼，由此推定至少五层')
   buildings.append(b)
 return d
if __name__=='__main__':
 d=parse()
 (ROOT/'campus.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 for k in ('buildings','roads','areas','pois'):print(k,len(d[k]),Counter(a['kind'] for a in d[k]))
