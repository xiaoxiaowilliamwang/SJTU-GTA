"""Lake rock and incised red lettering. Local X right, +Y recedes.
The lettering follows the close survey and frontal registration in GATELETTERS12.md.
"""
from math import *
from random import Random
import shapely as S
from shapely.geometry.polygon import orient
from buildings import Frame
from site7 import xy
import gateletters12
from environment import Kit

ROCK='#ad9180'
def inscription():
 return gateletters12.lake()
def build(mesh):
 g=Kit();f=Frame(None,xy(-.44,.44),-.899)
 # The working face leans back. The edge recedes to the left of the
 # strokes, with a high ridge beside 思 and a broken lower right flank.
 def relief(x,z):
  u=max(0,abs(x)-.255);v=max(0,z-1.862,.351-z)
  blend=min(1,(u+v)*6.)
  crest=.075*max(0,z-1.88)**2
  seam=.028*exp(-((x-.30-.21*(z-1.2))/.049)**2-((z-1.722)/.375)**2)
  ledge=-.032*exp(-((x-.475)/.11)**2-((z-1.396)/.163)**2)
  lip=.32*max(0,-.362-x+.081*(z-1.28))
  undulation=.006*sin(17*x+5*z)*sin(12*z-3*x)+.0028*cos(43*z+14*x)
  return blend*(crest+seam+ledge+lip+undulation)
 def pt(x,z,cut=0):
  return f.p(x,-.467+.069*z+.042*x+cut+relief(x,z),z)
 outline=[(-.81,.115),(-.776,.377),(-.75,.63),(-.66,1.01),(-.637,1.248),
          (-.59,1.38),(-.532,1.594),(-.46,1.86),(-.36,2.11),(-.28,2.36),
          (-.21,2.54),(-.127,2.531),(-.057,2.476),(.105,2.353),(.285,2.211),
          (.451,2.03),(.539,1.91),(.58,1.777),(.492,1.502),(.513,1.34),
          (.461,1.195),(.412,1.014),(.45,.738),(.474,.534),(.494,.422),
          (.474,.118),(.127,.082),(-.25,.095)]
 face=S.Polygon(outline);ink=inscription();assert face.contains(ink)
 def cap(poly,col,dep):
  for tri in S.get_parts(S.constrained_delaunay_triangles(poly)):
   if tri.area>1e-8:
    g.add(col,[pt(x,z,dep if not callable(dep) else dep(x,z))
     for x,z in list(orient(tri,1).exterior.coords)[:3]],[(0,1,2)])
 # Register the carved field independently of the sloping shoulders.
 # Leave the outside boundary unsplit so that every edge joins its return.
 plate=S.box(-.255,.351,.255,1.862)
 assert plate.contains(ink)
 cap(plate.difference(ink),ROCK,0)
 area=face.difference(plate)
 seed=Random(1281)
 samples=outline+list(plate.exterior.coords)
 for j in range(44):
  for k in range(22):
   x=(k+seed.uniform(.12,.89))*.065-.813
   z=(j+seed.uniform(.19,.88))*.056+.081
   if area.contains(S.Point(x,z)):samples.append((x,z))
 ts=S.get_parts(S.delaunay_triangles(S.MultiPoint(samples)))
 inside=ts[S.covers(area,ts)]
 for t in inside:
  g.add(ROCK,[pt(x,z) for x,z in list(orient(t,1).exterior.coords)[:3]],[(0,1,2)])
 cap(area.difference(S.union_all(inside)),ROCK,0)
 # The red inlay has an inclined cutting edge. Leave the tapered stroke
 # ends intact even when they narrow to less than twice the tool width.
 floor=ink.buffer(-.006,quad_segs=2,join_style='round').simplify(.0008)
 rim=ink.difference(floor)
 inner=set(map(tuple,S.get_coordinates(floor)))
 cap(floor,'enamel:#bc2119',.016)
 cap(rim,'enamel:#ae211b',lambda x,z:.016 if (x,z) in inner else 0.)
 rng=Random(821);u=rng.uniform
 layers=[[pt(x,z) for x,z in outline]]
 for i,(k,y) in enumerate([(1.055,.125),(1.11,.36),(.974,.78),(.815,.99),(.41,1.12)]):
  row=[]
  for j,(x,z) in enumerate(outline):
   dx=.147 if x>.35 and z>1.21 else .159 if x>.3 else -.112
   xx=x*k+dx*min(1,.56+i*.33)+u(-.04,.04)
   zz=.089+(z-.1)*(1.0 if i==0 else .99-.029*i)+u(-.039,.032)
   row.append(pt(xx,zz,y+u(-.034,.034)))
  layers.append(row)
 def split(p,q,r,n):
  if n==0:
   g.add(ROCK,[p,q,r],[(0,1,2)]);return
  center=tuple((a+b+c)/3+u(-.004,.004) for a,b,c in zip(p,q,r))
  for a,b in [(p,q),(q,r),(r,p)]:split(a,b,center,n-1)
 for i,(a,b) in enumerate(zip(layers,layers[1:])):
  for j in range(len(b)):
   split(a[j-1],a[j],b[j],2);split(a[j-1],b[j],b[j-1],2)
 for j in range(len(row)):split(row[j-1],row[j],pt(.03,.94,1.22),2)
 # Three low companion rocks. Their lower halves are buried in the bed.
 for xx,yy,l,w,h,t in [(.855,-.851,.85,.618,.394,-.28),(-1.17,-.78,.336,.23,.196,.35),(-1.49,-.42,.27,.29,.162,-.1)]:
  f=Frame(None,xy(xx,yy),t-1.19)
  for i in range(11):
   a=(i-1)*pi/18.04
   r=cos(a)**.91
   ring=[]
   for j in range(24):
    b=tau*j/24
    k=r*(1+.064*sin(3*b+.64)+.033*sin(7*b+a)+u(-.027,.027))
    ring.append(f.p(l*(k*cos(b)-.128*sin(a)),w*k*sin(b),.15+h*(sin(a)+.089*cos(b)*r+u(-.022,.022))))
   if i:
    for j in range(24):g.add('#a89381',[last[j-1],last[j],ring[j],ring[j-1]],[(0,1,2,3)])
   last=ring
  g.add('#a89381',ring,[(0,j,j+1) for j in range(1,23)])
 g.flush('siyuan_stone',mesh)
