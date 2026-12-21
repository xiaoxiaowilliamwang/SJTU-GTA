"""Siyuan approach, local +y into campus. The sign face is from the supplied contemporary view.
Aerials fix the apron, not the lettering. All dimensions are visual estimates in metres."""
from math import pi,sin,cos,tau
from random import Random
import gateletters12
from buildings import Batch,Frame,glyph,tess
from environment import Kit
import shapely as S

O=(-360.988,-571.699)
A=.355
CX=-1.70
CY=106.98
SX=7.56
SY=93.11
WIDTH=6.32
def world(x,y,z=0):
 return Frame(None,O,A).p(x,y,z)

def tablet(b):
 # Rack has three staggered bands. Background remains visible between the white fins.
 f=Frame(b,world(CX,CY),A)
 white='#efefeb';lip='#cdccc6';wine='#742933'
 for x in (-3.125,3.125):
  f.box(white,x,0,.344,.07,.174,2.394)
 for z in (.344,2.661):f.box(white,0,0,z,6.22,.174,.084)
 for i in range(33):
  x=-3.013+i*.188
  f.box(lip,x,.036,.427,.023,.059,2.236)
 for x,z,w,h in [(0,.993,6.22,.058),(0,1.867,6.22,.059),(-2.243,1.926,1.751,.734),(-.386,1.045,3.932,.816),(2.01,.432,2.184,.557)]:
  f.box(white,x,-.002,z,w,.154,h)


 for x in (-2.98,-2.82,-2.68,-2.54,-2.40,1.73,1.94,2.15,2.36,2.57,2.78,2.99):
  f.box(white,x,-.006,1.052,.048,.145,.799)
 # A narrow, dark-red vertical motif at the left. No invented words on the small signboard.
 v=[f.p(x,-.087,z) for x,z in [(-2.57,1.968),(-2.294,2.611),(-2.209,2.611),(-2.163,1.968)]]
 b.put(wine,v,[(0,1,2,3)])
 for x in (-2.76,-2.60,-2.44):
  f.box(wine,x,-.06,1.056,.024,.083,.738)
 for t in [0,.046,.092]:
  P=[f.p(-1.78+(.257-t)*cos(a*pi/24),-.085,2.294+(.257-t)*sin(a*pi/24)) for a in range(48)]
  Q=[f.p(-1.78+(.239-t)*cos(a*pi/24),-.085,2.294+(.239-t)*sin(a*pi/24)) for a in range(48)]
  b.put('#9d6a62',P+Q,[(i,(i+1)%48,(i+1)%48+48,i+48) for i in range(48)])
 # The large calligraphy is legible from the road. Match the split in the English name.
 # Cut the English name out of the two horizontal enamel strips, with side returns.
 def stencil(x1,x2,z1,z2,words):
  mask=S.box(x1,z1,x2,z2);cuts=[]
  stepx=(x2-x1-.154)/len(words)
  for j,ch in enumerate(words):
   if ch==' ':continue
   for tri in glyph(ch):
    v=[(x1+.077+(j+.5+.984*u)*stepx,z1+(.024+.935*w)*(z2-z1)) for u,w in tri]
    cuts.append(S.Polygon(v))
  shape=mask.difference(S.union_all(cuts).buffer(.005,quad_segs=1)).simplify(.002)
  # Dark recessed fins seen through the narrow slots. Keep the cutout open at oblique angles.
  for i in range(49):
   x=x1+(i+.5)*(x2-x1)/49
   f.box('#675356' if i%2 else '#5b4949',x,.092,z1,(x2-x1)/49*.926,.018,z2-z1)
  for el in S.get_parts(shape):
   if el.area<.00001:continue
   for tri in tess(el):
    b.put(white,[f.p(x,-.082,z) for x,z in tri],[(0,1,2)])
    b.put(white,[f.p(x,-.052,z) for x,z in tri],[(2,1,0)])
   for edge in [el.exterior,*el.interiors]:
    for (x,z),(u,h) in zip(edge.coords,edge.coords[1:]):
     if (x-u)**2+(z-h)**2>1.e-7:
      b.put('#9a9288',[f.p(x,-.082,z),f.p(u,-.082,h),f.p(u,-.052,h),f.p(x,-.052,z)],[(0,1,2,3)])
 stencil(-1.369,3.104,1.92,2.669,'SHANGHAI JIAO')
 stencil(-3.095,.911,.428,.995,'TONG UNIVERSITY')
 gateletters12.welcome(f)
 for x in (-2.93,0,2.93):
  f.box('#7e7b74',x,.04,.04,.107,.115,.343)
  f.box('#8a8984',x,.16,.145,.313,.478,.079)

def transit(b):
 # Photo only resolves the green-and-white system sign, not a full timetable.
 f=Frame(b,world(SX,SY),A+.105)
 steel='#274738';light='#ebefeb'
 f.post(steel,0,0,.077,2.786,.047,14)
 f.box(steel,0,0,.698,.433,.104,1.296)
 f.panel('#98b4a1',0,-.057,.754,.366,1.179)
 f.panel(light,0,-.059,.781,.335,1.121)
 for z in (1.21,1.676,1.883):f.panel('#4b976c',0,-.062,z,.342,.036)
 for j in range(15):f.panel('#a2afa7',-.009,-.062,.838+j*.047,.272 if j%4 else .18,.006)
 f.box('#223f75',-.058,-.011,2.003,.679,.132,.214)
 f.box('#46617e',-.058,-.01,2.201,.694,.139,.023)
 f.box(steel,.088,0,2.246,.608,.119,.731)
 f.panel('#80b75d',.088,-.064,2.261,.578,.705)
 f.panel(light,.088,-.069,2.355,.578,.515)
 f.label('#2e4641','校园巴士',.089,-.075,2.561,.107,1.125)
 f.panel('#80b75d',.088,.063,2.277,.571,.679)
 f.panel(light,.088,.068,2.355,.571,.51)
def garden(b):
 f=Frame(b,world(CX,0),A);rand=Random(6187);u=rand.uniform
 # Three sides of pale paving wrap the inset bed. The fourth faces the road.
 f.box('road:#c6c2b9',0,108.6,.011,15.42,36.94,.116)
 for j in range(30):
  f.box('#b2b1aa',0,90.16+j*1.242,.128,15.39,.014,.008)
 for j in range(13):f.box('#b3b1ab',(j-6)*1.186,108.61,.128,.016,36.91,.008)
 for s in (-1,1):
  f.box('#b0b0a7',s*7.676,108.655,.024,.131,36.92,.123)
  f.box('grass:#768949',s*11.46,97.45,-.048,7.488,14.87,.157)
  f.box('#868484',s*11.46,90.14,.009,7.488,.21,.109)
  f.box('#555a54',s*11.46,90.337,.098,7.488,.164,.022)
  for i in range(66):f.box('#878984',s*(7.786+i*.111),90.337,.119,.025,.161,.008)
 # A flower is represented by paired sloping leaf facets and a cup of folded petals.
 def blooms(x,y,z,size,cols):
  r=size*u(.74,1.21);h=z+u(-.027,.051);a=u(0,tau)
  def flower(r,z1,z2,col):
   v=[f.p(x,y,z1)]+[f.p(x+r*cos(a+k*tau/5),y+r*sin(a+k*tau/5),z2+u(-.026,.026)) for k in range(5)]
   b.put(col,v,[(0,j+1,(j+1)%5+1) for j in range(5)])
  flower(r*1.29,h+.009,h-.094,rand.choice(('#4d3824','#4f502a','#384522')))
  flower(r,h+.017,h-.037,rand.choice(cols))
  for t in range(3):
   x0,y0=x,y
   x+=.49*r*cos(a+t*2.094);y+=.49*r*sin(a+t*2.094)
   flower(r*.391,h+.045,h+.013,rand.choice(cols))
   if t==1 or (t==2 and size>.15):
    flower(r*.223,h+.044,h+.068,rand.choice(cols))
   x,y=x0,y0
 red=['#8b202a','#711f26','#93232e','#802533','#a3343d','#722026']
 pink=['#ba5262','#9d4149','#dc8486','#bf4a57','#d96a78','#b43643','#c9454f']
 f.box('#aea798',0,104.49,.131,13.43,5.21,.114)
 f.box('#813537',0,104.49,.245,13.3,5.09,.074)
 for i in range(97):
  for j in range(37):
   x=-6.6+.1375*i+u(-.047,.047);y=102.028+.137*j+u(-.044,.044)
   blooms(x,y,.425+.031*cos(.6*x)+u(-.027,.032),.141,pink)
 # Red side borders follow the turf, separate from the pink bed.
 for side in (-1,1):
  for j in range(55):
   y=90.39+j*.296
   x=side*(7.49+.39*sin((y-90.3)*.283))
   f.box('#969387',x,y,.118,1.154,.296,.111)
   f.box('#502a22',x,y,.219,1.044,.296,.116)
   for a in range(7):
    for v in (-.081,.068):blooms(x+.144*(a-3)+u(-.046,.046),y+v,.449,.159,red)
 # Mapped flagpole and its stepped plinth. No event banners.
 for h,w,d,k in [(.14,6.38,3.86,0),(.14,5.83,3.34,1),(.15,5.29,2.85,2)]:
  f.box('#a9a398' if k!=2 else '#c2bbae',-.447,126,.126+.14*k,w,d,h)
 for j in (-1,0,1):
  x=-.447+j*2.13;h=12.87 if j else 13.94
  f.post('#757571',x,127.05,.558,.32,.149)
  f.post('#adafaf',x,127.05,.651,h,.061,12)
def make(mesh):
 for ident,fn in [('siyuan-welcome',tablet),('siyuan-flowerbed',garden),('siyuan-stop',transit)]:
  b=Batch(ident,mesh);fn(b);b.flush()
def clear(poses):
 c=cos(A);s=sin(A)
 def keep(p):
  x=p[0]-O[0];y=p[1]-O[1];u=x*c+y*s;v=y*c-x*s
  if -45.2<u<17.7 and 89.28<v<151:return False
  if abs(u-CX)<9.4 and 126<v<138:return False
  return True
 for a in poses.values():a[:]=[p for p in a if keep(p)]
 # Aerial canopy outline along the back edge of the lawn and its western return.
 # Retain a broad opening on the paved axis. Positions within a canopy are inferred.
 anchors=[(-45,101),(-43,110),(-45,117),(-43,123),(-40,127),(-37,134),(-42,139),(-43,145),
 (-35,129),(-30,131),(-26,130),(-22,132),(-18,131),(-13,133),(-9,135),(-5,136),
 (-32,137),(-27,139),(-20,138),(-14,139),(-9,141),(-25,144),(-19,145),
 (-47,133),(-40,133),(-17,145),(-29,147),(3,135),(7,133),(11,132),(16,132),(7,140),(12,140),(8,144),(15,141)]
 for i,(x,y) in enumerate(anchors):
  key='tree_camphor_near' if i%4 else 'tree_plane_near'
  poses[key].append([*world(x,y,-.038),2.4*i%tau,(1.18 if i%4 else .91)+.125*cos(i*4.71)])
