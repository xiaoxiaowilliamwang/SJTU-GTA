"""Three cut granite masses, drawn from the lake's north side (see lake.md).
Profiles use centimetre-like drawing units. Sections taper and change relief at each course."""
from math import *
import shapely as S
from shapely.geometry.polygon import orient
from shapely.affinity import scale,translate
from buildings import Frame, Batch
from environment import Kit

SIGHT=(-434.,-234.)
FOUNTAIN=(-495.,-254.)
def sculpture(g):
 # North-side silhouettes in a shared local elevation. The circular cuts go through the stone.
 forms=[
 ([(0,15),(48,0),(104,0),(129,71),(139,80),(150,119),(147,138),(120,158),(141,161),(105,189),(76,216),(61,169),(45,140),(32,105)],
 [(28,114,9,6),(56,166,8,6),(135,85,9,6),(146,110,8,6),(118,158,7,5),(89,80,11,8),(94,99,12,8),(126,133,5,4)],[(40,.37),(87,.29),(118,.24),(148,.23)]),
 ([(139,4),(157,0),(233,0),(269,108),(244,126),(255,129),(206,175)],
 [(163,79,9,6),(174,107,9,6),(245,55,9,6),(244,126,6,4),(217,96,9,6)],[(41,-.32),(86,-.36),(117,-.4),(135,-.44)]),
 ([(270,0),(391,0),(352,63),(350,69),(317,115)],[(288,37,7,5),(347,67,7,4),(344,2,7,7)],[(2,-.81),(31,-.8),(57,-.77),(80,-.79)])]
 f=Frame(None,SIGHT,.115)
 for j,(outline,holes,levels) in enumerate(forms):
  P=S.Polygon(outline)
  for x,z,u,v in holes:P=P.difference(translate(scale(S.Point(0,0).buffer(1,quad_segs=10),u,v),x,z))
  cx=P.centroid.x
  def xyz(x,z,t):
   return f.p((198-x)*.027, t+.15*cos((x-cx)*.021)+.000014*z*z-.002*z,z*.027-.04)
  # Curved ridges wrap over both faces. Trim triangles to the outline and internal apertures.
  lo,_,hi,_=P.bounds
  def arc(z,k):
   return [(x,z+k*(x-cx)-.0027*(x-cx)**2) for x in [lo-3+(hi-lo+6)*i/20 for i in range(21)]]
  bands=[arc(-200,0)]
  for z,k in levels:bands.extend([arc(z-1.4,k),arc(z,k),arc(z+1.4,k)])
  bands.append(arc(300,0))
  for i,(a,b) in enumerate(zip(bands,bands[1:])):
   slab=P.intersection(S.Polygon(a+b[::-1]))
   def depth(x,z):
    u=(x-lo+3)/(hi-lo+6)*20;k=min(19,int(u));u-=k
    L,H=[q[k][1]*(1-u)+q[k+1][1]*u for q in [a,b]]
    v=max(0,min(1,(z-L)/max(.01,H-L)))
    r=[.35,.245,.233][i%3];R=[.245,.233,.35][i%3]
    return (r+(R-r)*v)*(1-.00089*z)
   for poly in S.get_parts(slab):
    if poly.area<.002:continue
    poly=S.segmentize(poly,12)
    for tri in S.get_parts(S.constrained_delaunay_triangles(poly)):
     if tri.area<.001:continue
     q=list(orient(tri,1).exterior.coords)[:3]
     for sign in (-1,1):
      g.add(('#e2dfd4','#aca89e','#c9c6bd')[i%3],[xyz(x,z,sign*depth(x,z)) for x,z in q],[(0,1,2) if sign==1 else (0,2,1)])
    for ring in [orient(poly,1).exterior,*orient(poly,1).interiors]:
     for u,v in zip(ring.coords,list(ring.coords)[1:]):
      if P.boundary.distance(S.Point((u[0]+v[0])/2,(u[1]+v[1])/2))>.001:continue
      g.add('#c6c3b9',[xyz(*q,t*depth(*q)) for q,t in [(u,1),(u,-1),(v,-1),(v,1)]],[(0,1,2,3)])

def memorial(g,data,mesh):
 # The OSM point is west of both photographic estimates. Preserve the ID.
 from northsquare7 import BASIN,AXIS
 uid=next(p['id'] for p in data['pois'] if p['id']=='n2835240260')
 b=Batch(uid,mesh)
 # Local x along the longer N-S edges. Legend and gear face the east road.
 f=Frame(b,BASIN,pi/2+AXIS)
 gold='#d6b687';edge='#caa678';pale='#e8cca3'
 f.box('#908578',0,0,.028,9.12,7.32,.048)
 f.box('#343835',0,0,.076,8.97,7.17,.061)
 f.box('#595244',0,0,.136,8.9,7.1,.031)
 f.box('water:#393e35',0,0,.167,8.89,7.09,.014)
 for k in (-1,1):
  for i in range(1,4):
   f.box('#776c55',i*k*1.11,0,.179,.008,7.09,.002)
   if i<3:f.box('#776c55',0,i*k*1.18,.179,8.89,.008,.002)
  f.box('#393934',k*4.59,0,.067,.06,7.4,.011)
  f.box('#393934',0,k*3.69,.067,9.23,.06,.011)
 # Stepped seal pedestal with a recessed light marble panel each side.
 def square(r,z):return [f.p(i*r,j*r,z) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 def taper(m,z,r,h,t):
  b.put(m,square(r,z)+square(t,z+h),[(k,(k+1)%4,4+(k+1)%4,4+k) for k in range(4)]+[(4,5,6,7)])
 for z,w,h,c in [(.146,2.11,.298,edge),(.449,1.564,.259,gold),(.713,1.217,1.792,gold),(2.505,1.12,.086,edge)]:
  f.box(c,0,0,z,w,w,h)
 taper(pale,.444,1.055,.005,1.049)
 taper(pale,.708,.782,.005,.775)
 taper(edge,2.591,.56,.185,.792)
 f.box(gold,0,0,2.776,1.578,1.578,.163)
 for j in range(4):
  t=Frame(b,BASIN,f.a+j*pi/2)
  t.panel('#977a57',0,-.61,1.069,.746,1.268)
  if j: t.panel('#efe6d7',0,-.613,1.077,.731,1.247)
  for k in (-1,1):t.box(gold,k*.486,-.614,.715,.228,.056,1.786)
  # The toothed border is cut in plan. Pillar lettering is on the east face only.
  for k in range(-4,5):
   u=.174*k
   a=[(u-.086,-.789),(u-.043,-.833),(u+.043,-.833),(u+.086,-.789)]
   b.put(pale,[t.p(x,y,z) for z in (2.776,2.939) for x,y in a],
    [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6)])
 import gateletters12
 gateletters12.memorial(f)
 # The freestanding bronze crest is distinct from the bridge seal. Its
 # drawn elevation follows the visible silhouette in map photograph 1009.
 bronze='metal:#56493b';dark='metal:#41392f';worn='metal:#716653'
 def relief(outline,w,c=bronze,depth=0):
  poly=orient(S.Polygon(outline),1)
  assert poly.is_valid
  for tri in S.get_parts(S.constrained_delaunay_triangles(poly)):
   points=list(orient(tri,1).exterior.coords)[:3]
   for k in (1,-1):
    b.put(c,[f.p(x,depth+k*w,z) for x,z in points],[(0,2,1) if k==1 else (0,1,2)])
  for a,d in zip(poly.exterior.coords,list(poly.exterior.coords)[1:]):
   b.put(c,[f.p(x,depth+k*w,z) for (x,z),k in [(a,-1),(a,1),(d,1),(d,-1)]],[(0,1,2,3)])
 # About 19 tooth pitches per quadrant. Separate bright bevels carry
 # through the tooth tops rather than floating above a circular band.
 zc=3.402
 def circle(a,r,y):return f.p(r*cos(a),y,zc+r*sin(a))
 def loop(a,r):
  return [circle(a,v,y) for v,y in ((.706,-.072),(.714,-.082),(r-.007,-.082),
                                    (r,-.074),(r,.074),(r-.007,.082),(.714,.082),(.706,.072))]
 prev=None
 for i in range(-8,48):
  for off,r in [(-.5,.762),(-.36,.762),(-.162,.807),(-.11,.81),(.11,.81),(.162,.807),(.36,.762)]:
   a=(i+off)*tau/76
   row=loop(a,r)
   if prev:
    for k in range(8):
     m=(k+1)%8
     b.put((worn,bronze,worn,dark,worn,bronze,worn,dark)[k],[prev[k],prev[m],row[m],row[k]],[(0,1,2,3)])
   prev=row
 # The low base, tapered neck and overhanging ends of the casting.
 f.box(dark,.011,0,2.924,.574,.353,.045)
 f.box(bronze,.009,0,2.968,.466,.324,.074)
 relief([(-.223,3.041),(.24,3.041),(.174,3.119),(-.158,3.119)],.154,worn)
 f.box(bronze,.008,0,3.118,.336,.275,.077)
 relief([(-.158,3.194),(.174,3.194),(.313,3.33),(.289,3.37),(-.381,3.37),(-.374,3.29)],.141,dark)
 relief([(-.378,3.324),(.287,3.324),(.318,3.352),(.315,3.489),(.284,3.527),(-.372,3.527)],.177)
 relief([(-.479,3.344),(-.372,3.317),(-.372,3.49),(-.479,3.486)],.132)
 relief([(.302,3.341),(.571,3.412),(.582,3.435),(.579,3.458),(.304,3.476)],.067)
 # Four flat volumes, two upright ones with spine bands and a leaning
 # volume on the right. The long diagonal in front reaches the plinth.
 for j in range(4):
  z=3.527+.059*j
  f.box(bronze,-.174,0,z,.235,.258,.055)
  f.box(worn,-.174,0,z+.003,.239,.261,.0055)
  f.box(dark,-.174,0,z+.054,.239,.261,.005)
 relief([(-.319,3.71),(-.259,3.77),(-.117,3.77),(-.054,3.786),(-.101,3.877),
         (-.128,3.848),(-.191,3.83),(-.25,3.83),(-.319,3.764)],.136)
 for x,w,h in [(-.001,.11,.43),(.102,.095,.414)]:
  f.box(bronze,x,0,3.527,w,.265,h)
  for dz in (.055,.073,h-.077,h-.101,h-.125):
   f.box(worn,x,0,3.527+dz,w+.003,.275,.008)
 relief([(.148,3.849),(.245,3.882),(.367,3.548),(.265,3.517)],.133)
 for u in (.169,.198,.234,.798,.833):
  x=.148+.117*u;z=3.849-.332*u
  relief([(x,z),(x+.097,z+.033),(x+.1,z+.025),(x+.003,z-.008)],.139,worn)
 relief([(-.352,2.933),(-.302,2.933),(-.156,3.555),(-.202,3.552)],.018,bronze,-.193)
 # Two links face the viewer. The other two turn edge-on.
 for k in range(4):
  def link(t):
   return f.p(.589+.037*cos(t)*(1 if k%2 else .16),.038*cos(t)*(.17 if k%2 else 1),3.412-k*.086+.062*sin(t))
  for j in range(16):g.rod(dark,link(tau*j/16),link(tau*(j+1)/16),.012,n=7)
 b.flush()
