"""The auditorium and circular bus stop. Local x runs NE, y NW.
Matching images and evidence limits are listed in CAMPUS8.md."""
from buildings import Frame,shell
from math import *
from shapely import Polygon,box
from shapely.geometry.polygon import orient
WHITE='ceramic:#e6e3de'; EDGE='#c9c8c3'; GLASS=['glass:#304555','glass:#364958','glass:#344453']; METAL='#333a42'
BASE=(-477.727,-554.423)
ANGLE=1.147
def hall(x,y,z=0):return Frame(None,BASE,ANGLE).p(x,y,z)
def volume(f,p,h,z=-.04,c=WHITE,roof='#817a7a'):
 shell(f.b,orient(Polygon([f.p(x,y)[:2] for x,y in p]),1),c,h,z,roof)
def frame(f,x,y,a):return Frame(f.b,f.p(x,y),f.a+a)
def windows(f,x,y,z,w,h,n,r=1,glass=GLASS,bar=.075):
 f.box(METAL,x,y+.055,z,w,.18,h)
 for j in range(r):
  for i in range(n):
   f.panel(glass[(i+j*2)%len(glass)],x+(i-(n-1)*.5)*w/n,y-.051,z+(j*h/r)+bar*.5,w/n-bar,h/r-bar)
 for j in range(r+1):f.box(METAL,x,y-.065,z+h*j/r,w,.063,bar)
 for i in range(n+1):f.box(METAL,x+(i-n/2)*w/n,y-.065,z,bar,.064,h)
def sector(f,m,x,y,r,R,t,u,z,h,segments):
 for i in range(segments):
  a=t+(u-t)*i/segments;d=a+(u-t)/segments
  p=[(x+s*cos(j),y+s*sin(j)) for j,s in ((a,r),(a,R),(d,R),(d,r))]
  f.b.put(m,[f.p(*v,w) for w in (z,z+h) for v in p],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def tower(f,x,y,r,h):
 n=56
 for i in range(n):
  a=tau*i/n;u=tau*(i+1)/n
  def p(a,z):return f.p(x+r*cos(a),y+r*sin(a),z)
  top=lambda a:h+r*.53*cos(a)
  f.b.put(WHITE,[p(a,0),p(u,0),p(u,top(u)),p(a,top(a)),f.p(x,y,h)],[(0,1,2,3),(4,3,2)])
 for j in range(1,int((h-r*.53)*2.4)):
  sector(f,'#c9c6c3',x,y,r-.036,r+.009,0,tau,j/2.4,.011,40)
def outline():
 return [(25.45,-19),(25.45,-3.5),(21,-3.5),(21,21),(11.4,30.6),(-1,22.7),(-23.5,22.7),(-23.5,2.4),(-31.1,2.4),(-31.1,-24.6),(-18.6,-24.6),(-18.6,-21.4),(-9,-21.4),(-9,-24.7),(14.3,-24.7),(18,-22.5),(18,-19)]
def build(b,d):
 f=Frame(b,BASE,ANGLE)
 # White upper frame, projection toward the glass facade and north-side entrance.
 f.box(WHITE,0,.7,-.06,41.8,40.4,17.48)
 f.box('#817d81',0,.7,17.42,40.96,39.48,.06)
 for i in range(-14,15):f.box('#999597',i*1.36,.7,17.476,.048,39.48,.033)
 for s in (-1,1):
  f.box('#dddad6',20.28*s,.7,17.45,.32,39.56,.24)
  f.box('#dddad6',0,.7+19.62*s,17.45,40.9,.32,.24)
 f.box(WHITE,-.08,-20.14,13.86,42.1,1.56,3.572)
 for x,w in [(-17.95,6),(17.2,7.7)]:f.box(WHITE,x,-20.11,-.04,w,1.62,14.04)
 f.box(WHITE,21.35,.11,13.86,1.98,41.94,3.585)
 for y,w in [(-16.03,9.75),(19.91,2.23)]:f.box(WHITE,21.35,y,-.01,1.98,w,13.97)
 north=frame(f,0,0,pi/2)
 for i in range(41):
  k=i*.411+.36
  if k>13.9:
   north.panel('#cac9c8',.11,-22.359,k,41.88,.014)
   f.panel('#cac9c8',0,-20.932,k,41.98,.014)
  else:
   f.panel('#cac9c8',17.2,-20.94,k,7.7,.014)
   north.panel('#cac9c8',-16.03,-22.36,k,9.7,.014)
 from campusletter12 import place
 place(f,'jing',19.246,-20.949,12.784,1.019,4.146,'enamel:#23292b','#151a1b',.085)
 # Dark projecting mirror wall with two short returns at the chamfer.
 volume(f,[(-9,-19.31),(-9,-24.68),(14.28,-24.68),(18,-22.5),(18,-19.31)],11.65,1.26,METAL,'#977c72')
 windows(f,2.64,-24.724,1.32,23.28,10.29,13,8)
 windows(frame(f,14.28,-24.68,.53),2.14,-.05,1.32,4.28,10.29,3,8)
 windows(north,-20.9,-18.03,1.32,3.2,10.29,2,8)
 windows(f,-3.8,-19.56,11.73,20,1.53,15)
 for x in (-13.7,-12.55,-11.4):
  for z in (2.32,6.34):windows(f,x,-19.56,z,.79,2.7,1,2)
 for z in (7.04,10.98):
  windows(north,-6.95,-20.965,z,7.93,2.13,6,2)
  windows(north,12.54,-20.965,z,9.56,2.13,7,2)
 # Rear fly tower, triangular frame and lower service wing in plan.
 volume(f,[(-23.1,-4.1),(-14.2,7.86),(3.6,17.3),(11.44,29.9),(-1.22,23.18),(-22.98,22.9)],14.84)
 volume(f,[(-21.2,-4.8),(-13.1,-4.8),(1.44,14.82),(-7.61,20.5),(-17.1,17.37),(-21.2,8.91)],20.3)
 f.box(WHITE,-25.57,-11.14,-.06,10.86,26.9,10.7)
 f.box('#a7897e',-25.57,-11.14,10.64,10.23,26.24,.05)
 side=frame(f,0,0,-pi/2)
 for j in range(3):
  windows(side,11.2,-31.058,1+j*3.22,23.6,1.61,18,2)
  windows(f,-25.75,-24.67,1+j*3.22,8.78,1.61,6,2)
 tower(f,-31,-18.82,2.47,11.24)
 # North ticket cylinder, sloping crest, two cashier openings and curved stair.
 cx,cy=25.42,7.46
 tower(f,cx,cy,3.2,13.56)
 for i in range(27):
  t=pi/2+i*.152
  sector(f,'#b7afa5',cx,cy,3.16,5.34,t,t+.154,-.026,4.72-i*.165,3)
  for r0,r1 in [(5.08,5.41)]:
   def lip(v,r,z):return f.p(cx+r*cos(t+.152*v),cy+r*sin(t+.152*v),4.4-(i+v-.5)*.165+z)
   f.b.put('#d8ccbf',[lip(u,r,z) for z in (0,1.08) for u,r in ((0,r0),(0,r1),(1,r1),(1,r0))],[(4,5,6,7),(1,2,6,5),(3,0,4,7)])
 sector(f,'#d2c6b8',cx,cy,3.11,5.39,-.76,1.68,4.65,1.0,22)
 for v in (-.84,.84):
  windows(north,cy+v,-28.66,1.04,.81,1.12,1,2)
 north.label(METAL,'售票处',cy,-28.773,2.46,.497)
 north.label(METAL,'Ticket Office',cy,-28.768,2.2,.191,.63)
 # Two door banks under a stone-clad corner canopy.
 f.box('#b9b2a5',23.05,-11.2,-.08,5.2,16.03,1.56)
 f.box(METAL,22.73,-11.2,1.48,5.47,15.6,3.59)
 windows(f,22.67,-19.039,1.48,5.65,3.62,4,2)
 f.box('#d4c6b6',25.5,-8.11,4.83,6.54,25.81,1.34)
 f.box('#d4c6b6',20.53,-18.7,4.832,3.40,4.64,1.336)
 for y in (-18.68,-12.7,-6.94,-3.53): f.box('#c3b7ac',25.61,y,1.38,.67,.66,3.55)
 for i in range(4):
  y=-16.8+2.54*i+(i//2)*.86
  windows(north,y,-25.535,1.49,2.48,2.96,2)
  for j in (-1,1):north.box('#a0a19c',y+j*.11,-25.72,2.28,.043,.103,.94)
  north.label('#e9e5d5',str(4-i),y,-25.65,4.47,.305)
 windows(north,-5.19,-25.535,1.51,2.92,3.15,2)
 for i in range(10):
  h=.048+(i+1)*.143
  f.box('road:#bfb7ab',29.3-i*.37,-12.53,-.031,.38,15.95,h+.031)
  f.box('#e0d8cc',29.484-i*.37,-12.53,h-.029,.04,15.98,.029)
  for y in (-4.41,-20.66):
   from buildings import BOX
   f.b.put('#d3c9bb',[f.p(29.3-i*.37+u,y+v,z-.143*u/.37 if z>0 else z) for z in (-.04,h+.36) for u,v in ((-.185,-.206),(.185,-.206),(.185,.206),(-.185,.206))],BOX)
  f.box('road:#bfb7ab',22.6,-22.61+i*.37,-.037,6.25,.38,h+.036)
 f.box('#bfb7ab',25.18,-19.61,-.04,1.19,1.67,1.5)
 # Paving, grass strip and grey square joints in the forecourt.
 # The open apron joins the paved court at Siyuan Gate.
 volume(f,[(-14,-38),(3,-55),(29,-76),(54,-51),(62,-25),(53,-7),(18,-31)],.042,-.051,'#a9a7a5','road:#bdbcb7')
 g=[(19,-22.4),(26,-37),(53,-13),(57,-5),(34,18),(22,18),(21,-17)]
 volume(f,g,.055,-.036,'#adaca7','road:#c4c2bd')
 volume(f,[(-19,-22),(-18,-37),(31,-37),(31,-22)],.051,-.04,'#adaca7','road:#bbb9b5')
 court=Polygon(g).union(box(-18,-37,31,-22))
 from shapely.geometry import LineString
 for i in range(-8,13):
  for A,B in [((i*4,-37),(i*4,20)),((-19,i*4),(58,i*4))]:
   import shapely as S
   for r in S.get_parts(court.intersection(LineString([A,B]))):
    if r.length<.1:continue
    x,y=r.coords[0];u,v=r.coords[-1]
    f.box('road:#a2a2a1',(x+u)/2,(y+v)/2,.0556,abs(u-x)+.072,abs(v-y)+.072,.003)
 f.box('grass:#50703a',2.5,-25.97,.051,24,2.48,.17)
 from landmarks import _trimmed
 for j in range(12):_trimmed(f,-7.92+j*1.91,-26.04,.19,.99,.85+(j%3)*.22)
 for j in range(6):_trimmed(f,-6.9+j*3.85,-25.56,.24,1.17,1.49+(j%2)*.31)
 for x,w in [(-6.32,19.84),(21.4,10.97)]:
  for y in [-36.14,-33.84]:f.box('road:#e1ddd2',x,y,.056,w,.082,.007)
  for s in [-1,1]:f.box('road:#e1ddd2',x+s*w*.5,-34.99,.056,.093,2.32,.007)
def station(b,d):
 # The low annulus has a central oculus, not a four-storey office.
 f=Frame(b,d['position'],.35)
 sector(f,'road:#aea69c',0,0,.03,13.25,0,tau,-.08,.166,72)
 for a,u,r in [(-2.78,-.67,10.65),(-.58,1.74,11.68),(1.76,3.45,11.68)]:
  sector(f,'#efeae2',0,0,3.24,r,a,u,3.92,.43,32)
  sector(f,'#454750',0,0,3.44,r-.37,a,u,4.35,.042,32)
  sector(f,'#e8e5dd',0,0,r-.26,r,a,u,4.32,.22,32)
  for i in range(8):
   q=a+(u-a)*i/7
   for radius in (3.73,r-.91):f.post('#e2ded6',radius*cos(q),radius*sin(q),.074,3.89,.157,10)
  sector(f,'#c3c1b8',0,0,4.7,5.25,a+.19,u-.19,.066,.42,19)
