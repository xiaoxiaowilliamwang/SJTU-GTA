"""Secondary street viewpoints for entities without a directed comparison camera.
Pick a clear point on the public side of a visible wall. A generated viewpoint
is not a measured entrance or an extra surveyed feature. No changes to roads.
"""
from math import atan2,atan,sqrt,cos,sin,hypot,pi
from pathlib import Path
import json
import numpy as np
import shapely as sh
from shapely.geometry.polygon import orient
from scipy.spatial import cKDTree


# Curated inside-the-fence views and hand adjustments after on-screen inspection.
# [east, north, yaw, pitch, vertical FOV]. Heights come from the collision surface.
CURATED={
 'w279496279':[-275.730492, -424.917335, 2.535743, 0.328745, 1.164188], # 西10
 'w283748403':[292.629, -265.696, -0.660837, 0.61, 1.29], # 东1
 'w283749968':[169.622599, 21.898331, -0.029558, 0.33865, 1.29], # 东15
 'w288168324':[16.44836, 430.710945, -0.001362, 0.378865, 1.29], # 东24
 'w288169141':[-611.559803, 114.544874, -1.441644, 0.231, 1.075], # 学生创新中心B楼
 'w288169142':[-673.759563, 57.656984, 0.718505, 0.231, 1.075], # 学生创新中心A楼
 'w288250094':[-190.075066, -298.635779, -0.3896, 0.324724, 1.165669], # 西17
 'w295069281':[-125.897, 648.538, -0.005298, 0.456523, 1.29], # 东29
 'w295069285':[-196.124433, 706.148918, -0.640454, 0.350177, 1.29], # 东33
 'w304397428':[-181.620515, -334.634915, -0.452738, 0.338082, 1.165669], # 西15
 'w539393584':[930.0, 977.0, 1.867342, 0.118, 1.01], # 船模拖曳水池
 'w539787346':[-529.482235, 619.90301, -0.335223, 0.457776, 1.29], # 西60
 'east10-farm-film-n2':[935.131348, 1165.984381, -2.132272, 0.032941, 0.765042], # 东区农场 · 北侧拱棚2
 'north10-coffee':[79.194244, 671.883168, -0.271228, 0.182, 1.02], # 智慧能源实习工场西段（学院咖啡）
 'north10-oval':[204.866734, 875.615948, -2.927436, -0.008, 0.97], # 智慧能源创新学院田径场
 'w197995457':[-579.891127, -382.886082, -2.403462, -0.008, 0.97], # 胡法光体育场 · 田径场
 'w130800152':[-578.589724, -564.916051, -1.292472, -0.008, 0.97], # 胡法光体育场南侧网球场
 'w130800146':[-184.077286, 496.008069, 0.913025, -0.008, 0.97], # 三餐北侧网球场（西两片）
 'w130800150':[11.9985, 771.454647, -1.130192, -0.008, 0.97], # 北部篮球场（西）
 'w130800156':[96.904834, 808.966053, 0.83832, -0.008, 0.97], # 北部篮球场（东）
 'w130800164':[-65.563636, 561.510522, 2.414449, -0.017691, 1], # 东区网球场（东六片）
 'w130800170':[2.370713, 725.983806, 0.49729, -0.008, 0.97], # 北部双跨篷场
 'w154260410':[-66.622419, -240.43229, -2.32408, -0.008, 0.97], # 南区体育场
 'w154262304':[-212.771715, 115.910377, -0.133483, -0.008, 0.97], # 基建处南侧篮球场
 'w157184429':[-358.02191, 368.063722, 0.300217, -0.008, 0.97], # 武装部北侧篮球场
 'w157184430':[-137.248189, -41.323659, -1.085427, -0.008, 0.97], # 铁生馆北侧笼式足球场与网球场
 'w157184431':[23.482939, -125.653113, 2.340591, -0.008, 0.97], # 东区大转盘篮排球场
 'w279309912':[-596.605065, -297.105322, -2.371515, -0.008, 0.97], # 胡法光体育场北侧手球场
 'w283744499':[78.31811, -322.393164, 0.354611, -0.008, 0.97], # 棒球场
 'w295064667':[-641.786595, -327.939076, -1.696521, -0.008, 0.97], # 胡法光体育场北侧篮球场
 'w1415879421':[-195.22415, 87.002818, -1.327706, -0.008, 0.97], # 子衿街北侧足球场
 'w1554242876':[-659.599484, -254.681409, -2.335977, -0.008, 0.97], # 南洋足球公园
}

def add(d):
 import library10
 areas={q['id']:q for q in d['areas']}
 for r in library10.EXTRA:
  k=r['id']
  if k in areas and r['category']=='运动场地':
   if areas[k].get('name') and areas[k]['name']!=r['name']:areas[k].setdefault('aliases',[]).append(areas[k]['name'])
   areas[k]['name']=r['name']
 index=d['buildings']+d['extra10']+[areas[r['id']]for r in library10.EXTRA if r['category']=='运动场地' and r['id'] in areas]
 defined=set(d['views8'])|set(d['views9'])|set(d['views10'])|{r['place'] for r in d['views10'].values() if r['group']!='运动场地'}|{r['place'] for r in d['views9'].values()}
 defined.update(('w279301641','w539852457','w539852458','w279301643','w1467754477','w279301638','w279302448','w279302446','w279309910','w279302450','w292024319'))
 obstacles=[];labels=[]
 def block(k,p,holes=None):
  if len(p)<3:return
  shape=sh.Polygon(p,holes or []).buffer(0)
  if not shape.is_empty:obstacles.append(shape);labels.append(k)
 for b in index[:len(d['buildings'])+len(d['extra10'])]:
  if b.get('collision')=='none':continue
  if 'courtFootprints' in b:
   for p in b['courtFootprints']:block(b['id'],p)
  else:block(b['id'],b.get('exteriorV5',b.get('exteriorV4',b['points'])),b.get('holes'))
 for p in d['site10Solids']+d['site9Solids']:block('',p)
 for b in d['areas']:
  if b['kind']=='water':block('water',b['points'],b.get('holes'))
 tree=sh.STRtree(obstacles)
 limits=sh.Polygon(d['boundary']).buffer(-.1)
 sh.prepare(limits)
 roads=cKDTree(np.asarray(d['navigation']['nodes']))
 objects=json.loads(Path('gis/instances.json').read_text())
 canopy=cKDTree(np.array([t[:2] for k,v in objects.items() if k.startswith(('tree','course_camphor')) for t in v]))
 d['streetViews10']={}
 for b in index:
  k=b['id']
  if k in defined:continue
  if k in CURATED:
   d['streetViews10'][k]=CURATED[k]
   continue
  if b.get('points') is None or len(b['points'])<3:continue
  poly=sh.Polygon(b['points']).buffer(0)
  if poly.is_empty:continue
  if poly.geom_type!='Polygon':poly=max(poly.geoms,key=lambda p:p.area)
  poly=orient(poly,1)
  low,bot,hi,top=poly.bounds
  pts=np.asarray(poly.simplify(.54,preserve_topology=True).exterior.coords)
  vv=np.diff(pts,axis=0);ll=np.linalg.norm(vv,axis=1)
  center=np.array(poly.centroid.coords[0])
  door=np.asarray((b.get('walkDoor') or b.get('entry') or center)[:2])
  h=b.get('meshHeight10',b.get('height')) or 3.1
  if b.get('kind') in ('pitch','track'):h=3.3
  aim=min(16,max(1.64,h*.384+.018*ll.max()))
  options=[]
  order=set(ll.argsort()[-8:])|set(np.linalg.norm(.5*(pts[1:]+pts[:-1])-door,axis=1).argsort()[:3])
  for i in sorted(order):
   if ll[i]<.7:continue
   u=vv[i]/ll[i];normal=np.array([u[1],-u[0]]);mid=.5*(pts[i]+pts[i+1])
   actual=mid+.5*normal
   if poly.contains(sh.Point(actual)):continue
   ideal=min(49.,max(8.2,ll[i]*.54,h*.93))
   for scale in (1,.65,1.36,.415):
    for side in (.26,-.39,0):
     eye=mid+ideal*scale*(normal+side*u)
     d0,rid=roads.query(eye)
     options.append((eye,actual,ll[i],ideal,abs(side-.02),d0))
     if d0<ideal*.365:options.append((roads.data[rid],actual,ll[i],ideal,abs(side-.02),0))
  if not options:continue
  eyes=np.asarray([a[0]for a in options]);centres=np.asarray([a[1] for a in options]);l=np.linalg.norm(eyes-centres,axis=1)
  score=np.zeros(len(l))
  ok=sh.contains_xy(limits,eyes[:,0],eyes[:,1])&(l>3)
  ok[tree.query(sh.points(eyes),predicate='dwithin',distance=.8)[0]]=False
  # Trunks near the camera and full crowns in the inner field lower the score.
  q=eyes[:,None,:]+(centres-eyes)[:,None,:]*np.linspace(0,.92,10)[None,:,None]
  dist=canopy.query(q)[0]
  score+=np.maximum(0,(np.array([4.5,4.,3.7,3.2,2.7,2.6,2.4,2.3,2.1,1.8])[None,:]-dist)).sum(1)*.186
  ok&=dist[:,0]>1.23
  rays=sh.linestrings(np.stack([eyes,centres],axis=1))
  hits=tree.query(rays,predicate='intersects')
  for j,o in zip(*hits):
   if labels[o]=='water':continue
   score[j]+=2.48 if labels[o]=='' else 14.2
  for j,(eye,wall,w,ideal,oblique,rdist) in enumerate(options):
   score[j]+=1.52*abs(l[j]/ideal-1)+.96*(1-w/ll.max())+abs(oblique-.28)*.54+min(rdist,65)*.018
   score[j]+=min(1.73,np.linalg.norm(wall-door)*.032)*(.92 if b.get('walkDoor') else .58)
  score[~ok]=1e4
  j=np.argmin(score)
  if score[j]>=1e4:continue
  eye,wall,w,ideal,oblique,rdist=options[j]
  goal=.89*wall+.11*center
  x,y=eye;a=atan2(goal[0]-x,goal[1]-y);pitch=atan2(aim-1.66,l[j])
  fov=min(1.29,max(.71,2*atan((h*.545+1.5)/l[j]),2*atan(w*.32/l[j])))
  d['streetViews10'][k]=[round(float(q),6) for q in (x,y,a,min(.61,pitch),fov)]
 print('Secondary street views',len(d['streetViews10']))
