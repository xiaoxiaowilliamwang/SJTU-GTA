"""Hanze Lake student centre, exterior reconstruction from TJAD's plans, campus photographs and local ENU survey."""
from math import *
from buildings import Frame,BOX
from hall8 import frame,volume,sector
from food8 import face,edge
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from buildings import tess
ID='w1274401237'
IDS={ID}
NAMES={ID:'新学生服务中心'}
NOTES={ID:'沿涵泽湖扇形展开的四个玻璃端墙，楼后有折线长窗。参考同济设计图、基建处竣工照片与思源交境门廊。门旁蓝白波纹、斜柱接缝与白石圈依巡游视角推算。'}
LEVELS={ID:5}
O=(-69.56,203.419);A=1.94045
P=Frame(None,O,A).p
VIEWS=[(ID,ID,'新学服 · 涵泽湖',P(-.642,-130.974,1.83),P(5,-10,10.3),26),
 ('canopy10',ID,'新学服 · 雨篷',P(-.46,-32.7,1.68),P(-3,-11.53,4.67),22),
 ('wings10',ID,'新学服 · 临水侧',P(57.4,-38.87,1.72),P(3.16,-16.8,9.87),19),
 ('stair10',ID,'新学服 · 西立面',P(50.3,53.2,1.75),P(7.8,21.65,11.5),22)]
STONE='#d7d5ce';WHITE='#e0ded9';CEMENT='#b8b5ae';GL=['glass:#3b5363','glass:#495c6b','glass:#4b6572','glass:#334956'];STEEL='#3f464c';AL='#99a3a7'
def wall(f,x,y,z,w,h,n=8,r=4,metal=STEEL,deep=.115,grid=False):
 f.panel('#232c31',x,y-.009,z,w,h)
 for i in range(n):
  u=x+w*((i+.5)/n-.5)
  for j in range(r):
   bot=z+h*j/r+.036
   f.panel(GL[(i*7+j//3+i//4)%4],u,y-.021,bot,w/n-.049,h/r-.067)
   if grid and j%3==1 and i%4==1:
    f.panel('glass:#6d818b',u,y-.025,bot+.115,w/n-.16,h/r-.199)
  if i:f.box(metal,u-w/n/2,y-deep/2-.026,z,.061,deep,h)
 for j in range(r+1):f.box(metal,x,y-deep/2-.013,z+h*j/r-.035,w,.068,.07)
def band(f,x,y,z,w,h):
 f.box('#878887',x,y-.012,z-.07,w+.16,.13,h+.14)
 f.panel('#232d34',x,y-.083,z,w,h)
 n=max(1,round(w/1.5))
 for i in range(n):f.panel(GL[(i//3)%4],x+(i+.5-n*.5)*w/n,y-.092,z+.035,w/n-.039,h-.078)
 f.box('#aaa8a2',x,y-.188,z+h+.07,w+.12,.386,.064)
 f.box('#bebbb4',x,y-.124,z-.076,w+.14,.244,.071)
def panels(f,w,z,h,y=0,unit=1.37):
 # Large staggered fibre cement panels. Neutral shades derived from the western facade.
 for j in range(1,ceil(h/.758)):
  f.panel('#aeaead',0,y-.006,z+j*.758,w,.017)
 for j in range(1,ceil(w/unit)):
  f.panel('#bbb9b6',j*unit-w*.5,y-.009,z,.012,h)
 for k in range(int(w*h/8)):
  j=(k*17+k//5)%int(w/unit);i=(k*19+k//3)%int(h/.758)
  f.panel(['#cbc9c4','#e0ddd8','#d0ceca'][k%3],(j+.5)*unit-w/2,y-.014,z+i*.758+.019,unit-.018,.73)
def floor(f,pts,h,z,c,top):
 volume(f,pts,h,z,c,top)
 for t in tess(Polygon(pts)):
  face(f,c,*[(x,y,z) for x,y in t[::-1]])
def ramp(f,x1,x2,y1,y2,a,b,c,d=.14):
 f.b.put(c,[f.p(x,y,z-t) for t in (d,0) for x,y,z in [(x1,y1,a),(x2,y1,b),(x2,y2,b),(x1,y2,a)]],BOX)
def back(f):
 # The continuous west bar is broken by an open passage on the central path.
 for x,w in [(-17.14,86.32),(45.78,31.84)]:
  f.box(CEMENT,x,16.53,-.04,w,9.14,4.56)
  wall(f,x,11.941,.09,w,4.35,round(w/1.75),2)
  wall(frame(f,x,21.1,pi),0,0,.16,w,4.26,round(w/2),2)
 f.box(STONE,.72,16.684,4.52,122.04,9.82,21.49)
 f.box('#8a8a82',.72,16.684,26.01,121.87,9.7,.095)
 for i in range(-7,8):
  if i!=3:f.box(CEMENT,i*8,20.36,.03,1.028,1.83,4.5)
 r=frame(f,.72,21.594,pi)
 panels(r,122,4.52,21.49,unit=1.88)
 for x,z,w,h in [(-50.4,20.76,8.4,1.27),(-42,16.44,2.85,2),(-33.12,12.51,11,1.39),(-8.73,20.68,13.99,1.24),(13.2,16.47,4.21,1.53),(38.67,20.667,30.4,1.23),(36.54,16.8,3,1.75),(42.36,17.46,9.73,.48),(47.86,12.3,5.11,1.51),(-44.56,7.1,8.93,1.51),(-24.54,7.06,24,1.48),(44.66,7.17,17.99,1.53)]:
  band(r,x,0,z,w,h)
 # Section of the ribbon that exposes the sloping staircase.
 pts=[(-38.98,20.48),(-33.45,20.48),(-22.6,16.12),(-17.24,16.12),(-6.32,11.88),(-1.03,11.88),(11.06,6.91),(23.52,6.91)]
 for (x,z),(u,t) in zip(pts,pts[1:]):
  ramp(r,x,u,-.201,0,z+2.29,t+2.29,'#858582',.11)
  ramp(r,x,u,-.159,0,z,t,'#9a9993',.079)
  face(r,'glass:#42515a',(x,-.081,z),(u,-.081,t),(u,-.081,t+2.226),(x,-.081,z+2.226))
  n=round((u-x)/1.38)
  for j in range(n):r.panel(STEEL,x+(u-x)*j/n,-.095,z+(t-z)*j/n,.062,2.19)
 for z in [5.03,9.86,14.21,18.69,22.99]:
  for x,w in [(-33.2,12.8),(-.9,17.86),(26.8,11.37)]:
   wall(f,x,11.75,z,w,2.52,round(w/1.55),2)
   f.box(WHITE,x,11.54,z-.22,w+.39,.47,.26)
 # Long louvred roof enclosure, open at its sides.
 f.box('#777773',0,16.74,26.08,103.4,6.08,3.22)
 for x in range(-68,69):
  f.box('#acaaa8',x*.759,16.74,26.08,.192,7.09,3.85)
 for y in [13.36,19.92]:
  for z in (27.13,28.4,29.56):f.box(STEEL,0,y,z,103.4,.055,.058)
 for x,s in [(-60.3,-1),(61.74,1)]:
  g=frame(f,x,16.68,s*pi/2)
  for z in (7.06,12,16.34,20.53):band(g,0,0,z,5.33,1.32)
def wing(f,a,b,depth,z,j):
 g,w=edge(f.b,f.p(*a),f.p(*b))
 h=26.02-.116*j
 fwd=z+.125
 # Ends look into the lake. Opaque long sides carry incised, interrupted windows.
 g.box(STONE,0,depth*.5,z,w,depth,h-z)
 g.box('#6d7673',0,depth*.5,h,w-.59,depth-.62,.044)
 g.box('grass:#879048',0,depth*.5-.32,h+.044,w-1.27,depth-2.05,.047)
 if j==3:
  g.box('#a7a7a0',0,depth*.5,h+.089,5.54,12.27,1.02)
  g.box('glass:#33414e',0,depth*.5,h+1.114,5.12,11.87,.089)
  for i in range(10):g.box(AL,0,depth*.5+(i-4.5)*1.22,h+1.206,5.19,.026,.048)
 else:
  for k in range(3):
   g.box('#d1d0c8',-2.42+2.48*k,depth-4,h+.066,1.98,1.79,1.057)
   g.post('#4f5959',-2.42+2.48*k,depth-4,h+1.123,.075,.701,14)
 for side in (-1,1):
  g.box(WHITE,side*(w-.44)*.5,depth*.5-.432,z,.441,depth+.86,h-z+.54)
  v=frame(g,w*side/2,depth/2,side*pi/2)
  panels(v,depth,z,h-z,0,1.89)
  for r in range(2 if j==3 else 4):
   t=z+1.267+4.585*r if j!=3 else z+2.392+5.102*r
   k=-.17+.146*((r+j+(side==1))%3)
   for l,u in [(-.442,k-.026),(k+.026,.406)]:
    band(v,depth*(l+u)*.5,0,t,depth*(u-l),1.36)
    from food8 import blade
    blade(v,'#a1a299',depth*(l+u)*.5,depth*(u-l)+.048,-.076,t+1.37,-.514,t+1.186,.041)
  for k in range(1,4):
   g.box('#b3aea9',side*(w*.5-.26),depth*.5,z+k*4.69,.24,depth,.086)
 wall(g,0,-.03,fwd,w-.89,h-fwd,10 if j!=3 else 11,12 if j!=3 else 9,'#89959b',.226,True)
 for i in range(11):
  x=(i/10-.5)*(w-.9)
  g.box(AL,x,-.284,fwd,.079,.354,h-fwd+.12)
 if j in (0,2):
  for s in (-1,1):
   for y in [2.36,10.9]:g.box(CEMENT,s*w*.32,y,.04,1.013,1.77,z-.023)
 return g
def glass_graphic(f):
 # The blue foil on both sides of the entrance was still visible in the
 # Minhang service centre walk-through. Broken at the actual black mullions.
 shades=('#325788','#5e9dcc','#cce6e9','#649abe','#91c6da','#98afcc','#374e7d')
 def arc(x,side,j):
  d=x*(1 if side==1 else .93)
  return .997+.273*cos(2.37*d-.476+j*.061)+.081*sin(3.41*d+j*.328)+.054*(j-3)*(.693+.29*cos(3*d))
 for s in (-1,1):
  # Several intertwining translucent strokes, not a photo billboard.
  for i in range(95):
   t=i*.0561
   x=-2.881+s*(2.816+t)
   if abs(x-(-11.085+1.641*round((x+11.085)/1.641)))<.063:continue
   for j,c in enumerate(shades):
    a=arc(t,s,j);b=arc(t+.0561,s,j)
    h=.023+(.019 if j in (1,4) else 0)+.009*cos(t*2+j)
    u=x+s*.0561;y=-12.034-j*.003
    points=[(x,y,a),(u,y,b),(u,y,b+h),(x,y,a+h)]
    face(f,c,*(points if s==1 else points[::-1]))
   if (i*79)%29<6:
    h=.016+.011*(i%4);z=arc(t,s,1)+.194*cos(i*51)-.12
    f.panel('#e2eff1',x,-12.061,z,h,h*.94)
def footing(f,x,y):
 from random import Random
 rnd=Random(352)
 # Reveals, two casting joints, bearing head and the narrow pocket of white pebbles.
 f.box('#a49e97',x+.51,y,4.027,1.83,3.16,.146)
 for z in (1.378,2.777):
  r=(z-.054)/4.085
  f.box('#948e89',x+.58*r,y,z,2*(.324+.468*r),2*(.982+.456*r),.017)
 for i in range(198):
  a=rnd.random()*tau;r=1.48*sqrt(rnd.random())
  u=r*cos(a);v=r*sin(a)
  if abs(u)<.338 and abs(v)<.977:continue
  f.post(rnd.choice(('#e9e1d6','#bdbbb7','#aaa8a4','#d3d0c8')),x+u,y+v,.121,.018+rnd.random()*.037,.044+rnd.random()*.05,6)
def canopy(f):
 # A single off-centre tapered concrete support over a small oval white stone bed.
 f.box(CEMENT,-2.88,-16.23,4.13,16.48,8.92,.832)
 f.box('#b4b3af',-2.88,-16.23,4.962,16.477,8.91,.087)
 x,y=-6.24,-18.44
 q=[(x+i*w+u,y+k*l,z) for z,w,l,u in [(.054,.322,.98,0),(4.139,.79,1.436,.58)] for i,k in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 f.b.put(CEMENT,[f.p(*v) for v in q],BOX)
 f.post('#efebe2',x,y,.069,.053,1.55,36)
 footing(f,x,y)
 glass_graphic(f)
 for i in range(7):
  for j in range(3):
   if (i,j)==(2,0):continue
   f.post('light:#ffeccc',-9.81+2.31*i,-19.77+2.67*j,4.091,.047,.09)
 wall(f,-2.88,-12,.14,16.41,4.673,10,2,STEEL,.192)
 for i in range(4):
  u=-4.93+i*1.37
  f.box('#24272b',u,-12.166,.095,1.372,.117,3.19)
  f.panel('glass:#58686c',u,-12.236,.15,1.28,3.051)
  for t in (-1,1):
   f.box('#232728',u+t*.611,-12.268,.117,.074,.106,3.096)
   f.box('#302e2b',u,-12.259,1.64+t*1.467,1.3,.069,.122)
  f.box('#35322e',u,-12.272,3.194,1.373,.091,.088)
  f.box('#ada897',u+(-.439 if i%2 else .439),-12.31,.932,.046,.06,.99)
 f.box(CEMENT,-2.88,-12.241,8.57,16.46,.909,.806)
 for i in range(10):
  f.box('leaf:#617144',-10.18+1.61*i,-12.34,9.337,1.58,.44,.386)
def stonehall(f):
 outer=[(32.4,-19.24),(50.52,-19.24),(72.2,-2.5),(59.88,19.78),(32.4,12.07)]
 floor(f,outer,12.02,-.054,STONE,'grass:#707a46')
 wall(f,40.25,-19.29,.16,15.5,9.67,11,4)
 f.box('#c3beb9',40.24,-20.2,3.657,15.47,2.145,.232)
 for i in range(4):
  g,w=edge(f.b,f.p(*outer[i+1]),f.p(*outer[(i+2)%5]))
  panels(g,w,.14,10.55,unit=2.14)
 for x,y in [(61,8),(56,6),(51,4)]:f.post(CEMENT,x,y,11.99,1.86,.65)
def build(b,d):
 f=Frame(b,O,A)
 back(f)
 # Axes and spans digitised on published floor plans (general arrangement, levels 1–5).
 west=wing(f,(-67.54,-18.7),(-49.07,-22.2),35.77,7.43,0)
 wing(f,(-27.41,-24.2),(-9.67,-21.5),36.54,7.13,1)
 east=wing(f,(2.064,-18.85),(19.78,-22.39),35.81,5.92,2)
 # The third fan end continues to grade. It shelters the right side of the lobby.
 east.box('#2e363b',0,1.31,.053,16.932,2.62,5.905)
 wall(east,0,-.036,.111,16.97,5.892,10,3,'#60656a',.173)
 for j in range(11):
  east.box('#6f7579',(j-5)*1.697,-.192,.087,.072,.263,5.899)
 stonehall(f)
 wing(f,(50.26,-20.83),(66.879,-11.372),33.28,12.01,3)
 # Ground floor follows the courtyard line. The upper bars overhang towards the east.
 for a,c in [((-63.12,-15.22),(-40.4,-20.468)),((-27.77,-17.55),(-11.01,-14.291)),((5.31,-14.61),(21.52,-17.45))]:
  g,w=edge(f.b,f.p(*a),f.p(*c));h=7.13 if a[0]<0 else 5.92
  g.box(STONE,0,14,-.062,w,28,h+.062)
  wall(g,0,-.059,.134,w-.24,h-.17,max(3,round(w/1.6)),3)
 for s in (-1,1):
  r=frame(f,-2.82+s*8.34,-.421,s*pi/2)
  wall(r,0,-.06,.1,23.24,4.52,13,2)
 f.box(CEMENT,-2.66,0,-.042,18.55,23.9,8.67)
 wall(f,-2.71,-11.997,4.72,18,3.89,11,2)
 f.box('#89994e',-2.67,0,8.633,18.3,23.86,.059)
 for x in (-54,-22,13,42):
  f.box(WHITE,x,11.75,.05,12.1,.12,25.18)
 canopy(f)
 # Terraces lead down to a paved forecourt, which ends at the water canopied path.
 volume(f,[(-68,-18),(-61,-36),(-49,-38),(-26,-38),(-10,-36),(-6,-32),(58,-32),(79,-14),(79,9),(65,26),(-66,26)],.061,-.065,'#afa498','road:#c9c4bc')
 for j in range(-21,20):
  f.box('road:#a29990',j*2.63,-24.12,.061,.019,13.62,.007)
 for j in range(9):f.box('road:#aba298',-1.73,-30.41+1.28*j,.061,111.22,.022,.008)
 for y in [-24.58,-20.69]:
  ramp(f,-54.97,-25.41,y-.16,y+.16,3.44,.093,CEMENT,.67)
 ramp(f,-54.97,-25.41,-24.45,-20.76,3.16,.066,'road:#928f87',.227)
 for i in range(3):
  f.box('grass:#50643c',-38.16+i*8.03,-32.3,.062,6.42,2.58,.188)
 for x in (-37.07,-28.64):
  f.box('road:#bfb29c',x,-47.7,.025,2.17,20.5,.079)
 f.post('road:#beafa0',-32.66,-58.46,.042,.079,5.1,38)
 sector(f,'road:#e2d5bb',-32.66,-58.46,4.52,4.83,0,tau,.117,.034,42)
 for i in range(4):f.box('road:#bfb7ac',28.45,-37.147-i*.773,.042,8.87-i*.453,.88,.133)
def court():
 return [[P(x,y)[:2] for x,y in shape] for shape in [
  [(-60.3,21.62),(-65,-14.99),(-40.4,-20.47),(-34,11.96),(-28,11.96),(-27.75,-17.55),(-11.93,-14.49),(-11.93,-11.95),(5.06,-11.95),(5.06,-14.6),(21.52,-17.45),(25.93,11.96),(25.93,21.62)],
  [(2.13,-18.82),(19.69,-22.31),(20.93,-14.21),(4.82,-12.86)],
  [(29.86,21.62),(29.86,12),(32.4,12.05),(32.4,-19.24),(50.52,-19.24),(72.2,-2.5),(61.78,21.62)],
  [(-6.62,-19.45),(-5.93,-19.45),(-5.93,-17.44),(-6.62,-17.44)]]]
def attach(data):
 d=next(i for i in data['buildings'] if i['id']==ID)
 d['courtFootprints']=court()
 d['walkDoor']=P(-2.85,-13.51)[:2]
def adjust(poses):
 for key,v in poses.items():
  if key.startswith(('tree','lamp','planter','car','bench','shrub','bike','notice','sign','fallen','vending')):
   def keep(t):
    dx=t[0]-O[0];dy=t[1]-O[1]
    x=dx*cos(A)+dy*sin(A);y=-dx*sin(A)+dy*cos(A)
    return not ((-68<x<76 and -32.5<y<22.13) or (-39.2<x< -26.02 and -64.7<y< -33.4) or (-10<x<8 and -37.6<y<-31.83))
   v[:]=[p for p in v if keep(p)]
