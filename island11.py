"""East side of Siyuan Lake. Local ENU; distances approximate. See LAKE11.md."""
from math import atan2,sin,cos,pi,dist
from random import Random
import shapely as S
from buildings import Frame
# Along the promenade from the narrow channel northwards. Lengths approximate.
BAYS=(18.8,30.1,50.2,68.8,87.0)
def station(line,u):
 q=line.interpolate(u);a=line.interpolate(max(0,u-.2));b=line.interpolate(min(line.length,u+.2))
 return Frame(None,(q.x,q.y),atan2(b.y-a.y,b.x-a.x))

def verge(poses,east,w):
 # The mapped avenue had trunks on the actual walking surface. Adjust only
 # where a trunk conflicts. Keep the same population and size variation.
 path=east.offset_curve(-3.45,quad_segs=5)
 for k,arr in poses.items():
  if not k.startswith('tree_willow'):continue
  for j,p in enumerate(arr):
   xy=S.Point(p[:2])
   if east.distance(xy)>5 or path.distance(xy)>1.71:continue
   d=east.project(xy)
   f=station(east,d)
   pos=f.p(0,-1.19,.074)
   if w.distance(S.Point(pos[:2]))>.56 and path.distance(S.Point(pos[:2]))>1.65:
    arr[j]=(*pos,*p[3:])
 for u in BAYS:
  f=station(east,u)
  poses['bench'].append((*f.p(0,-1.52,.071),f.a+pi,1.0))

def east_walk(g,east,w,pave):
 # Timber hardstand extensions and drainage strips at the inner, landward edge.
 for u in BAYS:
  f=station(east,u)
  shape=S.Polygon([f.p(x,y)[:2] for x,y in ((-1.82,-2.28),(1.82,-2.28),(1.82,-.055),(-1.82,-.055))])
  pave('road:#98594d',shape.difference(w),.067)
  for i in range(1,20):
   x=-1.82+i*3.64/20
   g.line('#784d40',f.p(x,-2.2),f.p(x,-.137),.012,.004,.069)
 path=east.offset_curve(-3.45,quad_segs=5)
 # Transverse joints stop at the pale edge band.
 for j in range(1,int(path.length/.191)):
  f=station(path,.191*j)
  g.line('#85473d',f.p(0,-1.223),f.p(0,1.223),.011,.003,.059)
 
 for line in (path.offset_curve(-1.48),path.offset_curve(1.48)):
  for j in range(1,int(line.length/.51)):
   p=line.interpolate(.51*j)
   if any(abs(east.project(p)-u)<2.05 for u in BAYS):continue
   h=line.interpolate(.51*(j-1))
   g.line('#827467',h.coords[0],p.coords[0],.164,.032,.046)
   g.line('#b5a897',h.coords[0],p.coords[0],.027,.043,.057)
 # The near bank of the channel has an open view of the stone bridge,
 # not a continuous fence. The timber posts resume further north.
 last=None
 for j in range(5,46):
  u=east.length*j/45
  f=station(east,u)
  if not any(abs(u-r)<5.1 for r in BAYS):last=None;continue
  x,y,_=f.p(0,-.084)
  g.rod('#655244',(x,y,-.027),(x,y,1.015),.102,.093,12)
  for z,r,b,h in [(1.008,.097,.095,.035),(1.04,.093,.08,.041),(1.081,.08,.046,.031),(1.112,.046,.012,.011)]:
   g.rod('#756253',(x,y,z),(x,y,z+h),r,b,12)
  if last:
   for z in (.356,.658,.969):
    def c(t):return last[0]*(1-t)+t*x,last[1]*(1-t)+t*y,z-.106*4*t*(1-t)
    for m in range(6):g.rod('#554f4c',c(m/6),c((m+1)/6),.011,n=4)
  last=(x,y)

def heming(g,d,w,pave):
 a,b=next(r['points'][:2] for r in d['roads'] if r['id']=='w279303833')
 f=Frame(None,a,atan2(b[1]-a[1],b[0]-a[0]))
 # The map encodes the bridge as a narrow land neck between both shores.
 # Extend the water material just over those two small margins at its edges.
 rng=Random(161)
 for side in (-1,1):
  face=[f.p(x,side*y,.023) for x,y in [(6.99,1.04),(15.77,1.04),(15.77,1.81),(6.99,1.81)]]
  g.add('water:#498788',face,[(0,1,2,3) if side==1 else (3,2,1,0)])
  for dx in (6.85,9.74,12.71,15.68):
   g.box('#848379',f.p(dx,.93*side,.026),(.31,.29,.273),f.a)
  g.line('#908c81',f.p(5.905,side*1.083),f.p(17.074,side*1.083),.139,.113,.075)
  for i in range(12):
   x=5.905+i*.93075
   g.line(('#aca99e','#a49f93','#a7a59a')[i%3],f.p(x,side*1.049),f.p(x+.922,side*1.049),.178,.146,.191)
 # Recessed joints and crosswise stone slabs.
 g.box('#827f72',f.p(11.49,0,.06),(11.18,2.089,.136),f.a)
 for j in range(22):
  x=5.90+j*11.18/22
  g.box(rng.choice(('road:#aca99c','road:#aba79b','road:#b0ad9f')),f.p(x+.253,0,.134),(11.18/22-.009,1.951,.022),f.a)
 # Approach follows the mapped footpath. The final turning path is seen
 # from the landward opening and assembled from staggered flagstones.
 trail=S.LineString([f.p(6,0)[:2],a,(-394,-314),(-399,-313),(-403,-311)])
 shape=trail.buffer(1.07,cap_style=2,join_style=3).difference(w)
 pave('road:#827d68',shape,.083)
 for y in range(-317,-307):
  for j in range(2):
   for i in range(-405,-381):
    x=i+j*.38;v=y+j*.5
    if not shape.intersects(S.box(x,v,x+1,v+.5)):continue
    slab=S.box(x+.016,v+.011,x+.988,v+.486).intersection(shape)
    g.fill(rng.choice(('road:#b2a58f','road:#aba08d','road:#afa692','road:#aaa08a','road:#bab09e')),slab,.101)
