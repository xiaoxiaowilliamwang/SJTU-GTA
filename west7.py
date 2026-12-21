"""West square: grey radial setts, white ripple inlays and waterside walk."""
from math import *
from random import Random
import shapely as S
from shapely.ops import substring
from site7 import xy,uv,F,curve
from environment import Kit
from buildings import Frame
import granite7
PALE='road:#dedcd5'
PAVERS=['road:#737374','road:#62656a','road:#696969','road:#7a7b7c','road:#85837f','road:#68696b']
def planting(g):
 rng=Random(721)
 # Low clipped shrub, two leafy tones among the yellow-green tips.
 def bush(x,y,h,r):
  q=xy(x,y)
  g.rod('#504637',(*q,.11),(*q,h+.05),.046,n=8)
  for i in range(930):
   a=tau*i*.61803;t=rng.uniform(-.6,1);b=sqrt(1-t*t)
   R=r*rng.uniform(.48,1.04);z=h+R*t
   if not i:g.rod("leaf:#5a692d",(*q,.122),(*q,.681),r*.53,r*.72,14,True)
   center=(q[0]+R*b*cos(a),q[1]+R*b*sin(a),z)
   for j in range(4):
    l=a+j*1.57;L=rng.uniform(.056,.119)
    def p(w,lgt,dh):
     return (center[0]+L*(lgt*cos(l)-w*sin(l)),center[1]+L*(lgt*sin(l)+w*cos(l)),z+dh*L)
    g.add(rng.choice(['leaf:#59652e','leaf:#6b7b39','leaf:#81903c','leaf:#96a34a','leaf:#adad57'][max(0,int(1+t)):]),[p(0,0,0),p(-.33,.56,.39),p(0,1,.5),p(.32,.55,.37)],[(0,1,2),(0,2,3)])
 bush(1.26,.32,.448,.536)
 # The flowering border appears in the spring views. No seasonal event props.
 for X,Y,R,n in [(0,0,1.92,325),(10.14,3.04,1.26,153)]:
  for i in range(n):
   a=tau*rng.random();r=R-rng.uniform(.02,.318 if n>200 else .225)
   u,v=X+r*cos(a),Y+r*sin(a)
   if not X and ((u-.89)/.922)**2+((v+.93)/.718)**2<.99:continue
   z=rng.uniform(.184,.282);x,y=xy(u,v)
   for j in range(4):
    b=a+1.57*j
    def leaf(f,t,h):return x+.127*(f*cos(b)-t*sin(b)),y+.127*(f*sin(b)+t*cos(b)),z+h
    g.add(rng.choice(['leaf:#304927','leaf:#47622c','leaf:#5e7038']),[leaf(0,0,-.088),leaf(.49,-.37,-.004),leaf(1,0,.014),leaf(.54,.34,-.01)],[(0,1,2,3)])
   for dx,dy in [(0,0),(.053*cos(a),.063*sin(a))]:
    X0=x+dx;Y0=y+dy;h=z+rng.uniform(.008,.053);col=rng.choice(['#ba1743','#dd2457','#f04d85','#d81854','#f180aa'])
    L=rng.uniform(.033,.055)
    for j in range(5):
     b=a+tau*j/5
     def petal(t,r,h0):return X0+L*r*cos(t),Y0+L*r*sin(t),h+h0*L
     g.add(col,[petal(b,0,0),petal(b-.69,.79,.27),petal(b,1,.55),petal(b+.69,.79,.43)],[(0,1,2,3)])
def rings(g,limits):
 rng=Random(1896)
 # One tessellation, cut at the join. No overlapping discs or buried faces.
 g.fill('road:#484a4b',limits,.081)
 def arc(x,y,r1,r2,n,col,domain):
  offset=rng.uniform(0,.12);zero=0 if col else .004
  for i in range(n):
   a,b=offset+tau*i/n+zero/r2,offset+tau*(i+1)/n-zero/r2
   def pt(r,t):return xy(x+r*cos(t),y+r*sin(t))
   U=r1+zero;V=r2-zero
   poly=S.Polygon([pt(U,a),pt(V,a),pt(V,b),pt(U,b)])
   m=col or rng.choice(PAVERS)
   if domain.contains(poly):
    g.add(m,[(*p,.089) for p in list(poly.exterior.coords)[:-1]],[(0,1,2,3)])
   elif domain.intersects(poly):g.fill(m,domain.intersection(poly),.089)
 bed=S.Point(xy(0,0))
 for x,y,r0,seq in [(0,0,1.943,[(2.195,1),(2.522,0),(2.766,1),(4.9,0)]),(5.02,-.09,.226,[(.744,0),(1.012,1),(1.842,0),(2.11,1),(2.951,0),(3.186,1),(5.05,0)])]:
  region=limits.intersection(bed.buffer(2.767,56)) if not x else limits.difference(bed.buffer(2.767,56))
  if not x:region=region.union(limits.intersection(S.Point(xy(0,0)).buffer(4.88,56)).difference(S.Point(xy(5.02,-.09)).buffer(5.02,60)))
  S.prepare(region)
  if x:g.rod(PALE,(*xy(x,y),.08),(*xy(x,y),.09),.229,n=30,cap=True)
  for r1,light in seq:
   steps=1 if light else round((r1-r0)/.158)
   for k in range(steps):
    u=r0+(r1-r0)*k/steps;v=r0+(r1-r0)*(k+1)/steps
    arc(x,y,u,v,max(18,round(tau*v/(.405 if light else .204))),PALE if light else None,region)
   r0=r1
 for i in range(28):
  for j in range(10):
   u=8.72+i*.235;v=-2.74+j*.348
   cell=S.Polygon([xy(u+x,v+y) for x,y in [(0,0),(.226,0),(.226,.339),(0,.339)]])
   g.fill(rng.choice(PAVERS),limits.intersection(cell).difference(S.Point(xy(5.02,-.09)).buffer(5.039,56)),.089)
 g.fill(PALE,limits.difference(limits.buffer(-.157)),.094)
 for X,Y,R in [(0,0,1.944),(10.14,3.04,1.253)]:
  g.rod('#857561',(*xy(X,Y),.055),(*xy(X,Y),.117),R,n=84,cap=True)
  g.rod('grass:#667440',(*xy(X,Y),.116),(*xy(X,Y),.134),R*.996,n=84,cap=True)
def railing(g,line):
 # Three chains clipped into round, tapered posts with a hemispherical cap.
 line=line.offset_curve(-.17);m=round(line.length/1.81);last=None
 for i in range(m+1):
  p=line.interpolate(i/m,normalized=True);x,y=p.x,p.y
  close=-9<uv((x,y))[0]<20
  for z,h,r,b,col in [(.07,.134,.106,.102,'#433938'),(.134,1.069,.065,.093,'#705955'),(1.069,1.089,.099,.099,'#443b3a')]:
   g.rod(col,(x,y,z),(x,y,h),r,b,12,True)
  for j in range(4):
   a=j*pi/8;b=a+pi/8
   g.rod('#796563',(x,y,1.089+.09*sin(a)),(x,y,1.089+.09*sin(b)),.097*cos(a),max(.004,.097*cos(b)),12)
  if last:
   for z in (.402,.713,1.031):
    def c(t):return last[0]*(1-t)+t*x,last[1]*(1-t)+t*y,z-.137*4*t*(1-t)
    n=9 if close else 5
    for j in range(n):g.rod('#403937',c(j/n),c((j+1)/n),.0105,n=4)
  last=x,y
def plaza(west,w,mesh):
 g=Kit()
 def path(q):return S.LineString([xy(*v) for v in q])
 def poly(q):return S.Polygon([xy(*v) for v in q])
 # Path approaches from the avenue and splits into the wharf and court.
 approach=path(curve([(-4,-18.26),(-4.27,-14),(-3.83,-10.65),(-2.49,-7.43),(-.75,-5.12),(.04,-3.24)]))
 g.fill(PALE,approach.buffer(1.295,cap_style='flat'),.053)
 g.fill('road:#aa9e90',approach.buffer(1.162,cap_style='flat'),.056)
 n=ceil(approach.length/.367)
 for i in range(n):
  p=approach.interpolate((i+.5)/n,normalized=True);q=approach.interpolate((i+1)/n,normalized=True)
  a=atan2(q.y-p.y,q.x-p.x)
  for j in range(5):
   h=(j-2)*.461
   r=approach.length/n*.476
   g.add(('road:#cac4b9','road:#bfbbae','road:#d2cbbf')[(i+j*2)%3],[(p.x+u*cos(a)-(h+v)*sin(a),p.y+u*sin(a)+(h+v)*cos(a),.062) for u,v in [(-r,-.223),(r,-.223),(r,.223),(-r,.223)]],[(0,1,2,3)])
 # Offset walk follows the water around the stone, then pulls inland by the tree.
 start=west.project(S.Point(xy(-8.7,-7)))
 bend=west.project(S.Point(xy(10,7.3)))
 end=west.project(S.Point(xy(29,6.4)))
 # The shore towards the museum narrows to a pale, grass-jointed walk.
 garden=substring(west,1.54,start+.44).offset_curve(-1.58)
 rng=Random(237)
 for i in range(int(garden.length/.576)):
  a=garden.interpolate(i*.576);b=garden.interpolate((i+1)*.576)
  t=atan2(b.y-a.y,b.x-a.x)
  for k in range(3):
   center=(a.x-(k-1)*.543*sin(t),a.y+(k-1)*.543*cos(t))
   verts=[]
   for j in range(7):
    angle=t+tau*(j+rng.uniform(-.18,.18))/7
    r=rng.uniform(.218,.309)
    verts.append((center[0]+r*cos(angle),center[1]+r*sin(angle)))
   g.fill(rng.choice(['road:#a7a6a1','road:#bbb8ad','road:#a7a79e']),S.Polygon(verts),.036)
   for j in range(7):
    g.add('#908e87',[(*verts[j-1],-.06),(*verts[j],-.06),(*verts[j],.036),(*verts[j-1],.036)],[(0,1,2,3)])
 near=substring(west,start,bend).offset_curve(-1.43)
 tail=substring(west,end,west.length).offset_curve(-5.1)
 A=S.LineString([*near.coords,xy(11.35,3.6),xy(14.33,-.3),xy(16.8,-.54),*tail.coords])
 tongue=poly([(-1,-2.43),(1.4,4.16),(6.2,6.25),(10.22,6.15),(14.61,5.7),(14.62,-1.8),(9.1,-1.62),(5.04,-2.4)])
 wharf=substring(west,west.project(S.Point(xy(2,6.8))),west.project(S.Point(xy(14.62,7.02)))).buffer(3.36,cap_style='flat',single_sided=False)
 walk=A.buffer(1.27,cap_style='flat').union(tongue).union(wharf).difference(w)
 g.fill(PALE,walk,.062);inner=walk.buffer(-.142)
 g.fill('road:#af5a4f',inner,.065)
 # Curb returns from the path top to the actual terrain.
 for strip in [walk,approach.buffer(1.295,cap_style='flat')]:
  for piece in S.get_parts(strip):
   if piece.geom_type=='Polygon':
    for a,b in zip(piece.exterior.coords,list(piece.exterior.coords)[1:]):
     g.add('#bdb6a9',[(*a,-.065),(*b,-.065),(*b,.061),(*a,.061)],[(0,1,2,3)])
 for i in range(-45,122):
  u=i*.166
  for seg in S.get_parts(path([(u,-11),(u,9)]).intersection(inner)):
   if seg.length>.04:g.line('#88473c',*list(seg.coords)[::len(seg.coords)-1],.009,.002,.067)
 # Other bays retain the original mapped anchors.
 bed=S.Point(xy(0,0))
 ripple=S.Point(xy(5.02,-.09))
 panel=S.union_all([bed.buffer(4.29,48),ripple.buffer(3.5,48),poly([(3.1,2.23),(5.94,3.22),(10.1,.48),(14.58,.21),(14.53,-1.945),(6.89,-2.94),(3.47,-3.41)])]).buffer(1.49).buffer(-1.49)
 panel=panel.difference(w)
 rings(g,panel);planting(g)
 # A granite edging connects the walking surface to the revetment.
 for part in S.get_parts(panel):
  for a,b in zip(part.exterior.coords,list(part.exterior.coords)[1:]):
   g.add('#c2b9ae',[(*a,-.05),(*b,-.05),(*b,.094),(*a,.094)],[(0,1,2,3)])
 for a,b in zip(west.coords,list(west.coords)[1:]):
  g.line('#bcb2a4',a,b,.34,.155,.011)
 railing(g,west)
 g.flush('siyuan_square',mesh)
 granite7.build(mesh)
