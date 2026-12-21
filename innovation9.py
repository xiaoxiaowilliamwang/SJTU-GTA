"""SJTU Student Innovation Center. Sources, survey limits and units in INNOVATION9.md."""
from math import pi,cos,sin,atan2,hypot
from buildings import Frame
from hall8 import frame,volume
from shapely import Polygon
from shapely.geometry.polygon import orient
O=(-670.532,144.42); A=.356
C=cos(A);S=sin(A)
def uv(x,y,*_):
 x-=O[0];y-=O[1]
 return x*C+y*S,y*C-x*S
def xyz(x,y,z=0):
 return Frame(None,O,A).p(x,y,z)
WHITE='#eeeae3';GREY='#b8b4ab';BRICK='#a35038';STEEL='#423e40';LIGHT='#d9d6cd';ROOF='#635f64';RED='#8a2c30'
GLASS=['glass:#567079','glass:#6b7c82','glass:#425c65','glass:#52676d']
WING=[(62.05,-38),(84.8,-38),(84.8,-63.48),(103.8,-63.48),(103.8,-18.22),(62.05,-18.22)]
def attach(b):
 if b['id']=='w288169143':
  b['exteriorV5']=[xyz(x,y)[:2] for x,y in WING]
  b['walkDoor']=xyz(84.1,-47)[:2]
def pane(f,x,y,z,w,h,n,m=2,trim=LIGHT,bar=.069,kind=0):
 f.box(trim,x,y+.063,z,w,.133,h)
 for i in range(n):
  for j in range(m):
   f.panel(GLASS[(i+2*j)%4 if not kind else kind],x+(i-(n-1)*.5)*w/n,y-.014,z+h*j/m+bar*.5,w/n-bar,h/m-bar)
 f.box(trim,x,y-.041,z-.072,w+.104,.196,.078)
def bed(f,x,y,w,d,height=.64):
 f.box('road:#a5a198',x,y,.025,w,d,.159)
 f.box('leaf:#475738',x,y,.184,w-.18,d-.16,height)
 for i in range(int(w/1.1)):
  f.box('leaf:#515f3d',x-w/2+.68+i*1.1,y,.153,.99,d-.27,height+.08+.087*sin(i*3.1))
def canopy(f,x,y,z,w):
 f.box('#76787b',x,y-.91,z,w,1.95,.108)
 for j in range(4):
  f.box('glass:#779492',x+(j-1.5)*w/4,y-.925,z+.11,w/4-.055,1.84,.05)
def shell(f,pts,h):
 volume(f,pts,h,-.057,WHITE,ROOF)
 for p,q in zip(pts,pts[1:]+pts[:1]):
  dx=q[0]-p[0];dy=q[1]-p[1];w=hypot(dx,dy)
  a=frame(f,(p[0]+q[0])/2,(p[1]+q[1])/2,atan2(dy,dx))
  a.box(WHITE,0,.129,h-.031,w+.07,.272,.269)
  a.box(GREY,0,-.009,-.01,w,.082,.289)
  yield a,w
def sector(f,mat,x,y,r0,r1,start,end,z,height,n):
 # Independent caps on the plaza and drain. Facet shading must not blend
 # the thin outer rim into the paving, including in smooth importers.
 rings=[[f.p(x+r*cos(start+(end-start)*i/n),y+r*sin(start+(end-start)*i/n),z+height) for i in range(n)] for r in (r0,r1)]
 f.b.put(mat,rings[0]+rings[1],[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)])
 for r in (r0,r1):
  v=[f.p(x+r*cos(start+(end-start)*i/n),y+r*sin(start+(end-start)*i/n),z+h) for h in (0,height) for i in range(n)]
  f.b.put(mat,v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
def corner(f):
 # Paired screens with actual openings. The vertical grid wraps the two edges.
 for g in [frame(f,63.57,-38.3,0),frame(f,61.75,-36.49,-pi/2)]:
  g.box('#484746',0,.11,.56,3.63,.12,15.4)
  pane(g,0,-.06,.78,3.37,2.34,4,2,'#6f6c66')
  g.box(BRICK,0,-.01,.31,3.44,.19,.74)
  for i in range(19):g.box('#95472f',-1.732+i*.1925,-.136,3.18,.103,.086,12.8)
  for i in range(74):g.box('#9e4a31',0,-.146,3.213+.172*i,3.52,.06,.09)
  for z in (3.08,4.46,8.37,12.27,16.07):
   g.box(STEEL,0,-.132,z,3.66,.279,.155)
 f.box(STEEL,61.723,-38.35,.17,.296,.272,16.09)
def main(f):
 # Narrow four-storey wing. Dark spandrels and white vertical mullions.
 for g,w in shell(f,[(62.05,-38),(103.8,-38),(103.8,-18.22),(62.05,-18.22)],16.28):pass
 corner(f)
 for i in range(4):
  z=.65+i*3.92
  for k in range(6):
   x=67.27+3.76*k
   pane(f,x,-38.049,z+.225,3.27,2.7,4,2)
   if (k+i)%3:f.box(BRICK,x,-38.058,z+2.95,3.3,.145,.49)
   f.box(WHITE,x+1.88,-38.04,z-.12,.28,.218,3.93)
  f.box('#674541',76.33,-38.138,z+3.61,22.66,.25,.12)
  pane(frame(f,62.05,-28.11,-pi/2),1.6,-.043,z+.19,1.5,3.66,1,3)
  g=frame(f,82.925,-18.22,pi)
  for j in range(10):pane(g,(j-4.5)*3.995,-.037,z+.3,3.19,2.52,3,2)
 bed(f,74.92,-38.96,15.53,1.6,.564)
 bed(f,62.27,-39.17,4.7,1.29,.71)
 for k in range(3):
  f.box('road:#c6bcb2',66.05,-38.94+k*.34,.057+.133*k,2.32,1.98-.68*k,.133)
 # East hall insert spans from the tall wing to the low south annex.
 f.box(WHITE,94.3,-50.77,-.051,19.,25.5,9.59)
 f.box(ROOF,94.4,-50.74,9.541,18.36,24.97,.11)
 f.box('glass:#809790',86.24,-50.78,9.658,2.35,24.89,.069)
 for j in range(18):
  f.box('#a1a8aa',86.24,-62.93+j*1.43,9.725,2.37,.052,.039)
 f.box('#9c9b98',87.51,-50.78,9.655,.125,24.97,.135)
 for k in range(6):
  for j in range(2):pane(frame(f,103.8,-50.8,pi/2),(k-2.5)*3.88,-.047,.73+4.228*j,2.967,2.63,3)
 e=frame(f,84.8,-50.8,-pi/2)
 e.box('#dfdbd2',0,-.08,8.37,25.23,1.15,1.36)
 e.box('#a7a5a1',0,-.1,9.73,25.44,1.22,.116)
 from shopletters12 import sign
 sign(e,'学创红字','enamel:#873841','metal:#5e2b36',.409,-.803,8.448,10.558,1.084,.161)
 pane(e,0,-.594,4.543,25.12,3.89,18,4,'#373e41',.068,1)
 for x in (-5.55,5.55):
  # Fixed top lights above two pairs of glazed doors in each portal.
  pane(e,x,-.08,.612,10.58,2.584,4,1,'#ece7df',.112,2)
  pane(e,x,-.08,3.196,10.58,.956,4,1,'#ece7df',.112,2)
  e.box('#dcd8cf',x,-.146,3.162,10.6,.126,.103)
  for j in (-1,1):
   u=x+j*1.3225
   e.box('#d2cec7',u,-.124,.608,.081,.077,2.578)
   e.box('#d2cec7',x+j*2.645,-.124,.608,.081,.077,2.578)
   e.box('metal:#a2998a',x+j*.152,-.208,1.31,.052,.077,1.261)
 for x in (-11.194,11.194):e.box('#4e5050',x,-.96,.58,.324,2.13,4.02)
 e.box(WHITE,0,-.151,.59,.42,.302,3.85)
 e.box('#424549',0,-.97,4.403,22.78,2.21,.169)
 e.box('#65686a',0,-1.971,4.5,22.98,.208,.138)
 for j in range(4):
  d=1.85-.36*j
  e.box('road:#b8ada0',0,-d/2,.065+j*.137,23.14,d,.137)
  e.box('#d0c7bc',0,-d,.176+j*.137,23.18,.045,.026)
 # Low roof and equipment visible in the official oblique view.
 for x in (69.36,76.32,81.63,87.41):
  f.box('#9b9a94',x,-25.6,16.306,2.33,1.58,.832)
  f.box('#babcb6',x,-25.6,17.14,2.45,1.66,.058)
  for j in (-1,1):f.post('#525356',x+.53*j,-25.6,17.2,.025,.451,14)
 f.box(WHITE,96.3,-33.21,16.28,7.24,6.34,2.62)
 f.box(ROOF,96.3,-33.21,18.907,6.78,6.01,.039)
 import detail10
 detail10.takeaway(f)
 plaza(f)
def plaza(f):
 # Dark drain ring cut into a pale disk. The east edge cuts into the green apron.
 f.box('road:#54817b',70.4,-50.805,-.034,29.18,25.63,.099)
 for i in range(-4,5):
  f.box('road:#b7c5b0',74.32,-50.8+2.6*i,.066,17.66,.036,.003)
 for i in range(-2,3):
  f.box('road:#88a699',72.3+i*4.,-50.8,.066, .032,24.95,.003)
 sector(f,'road:#b8aaa2',55.46,-50.8,0.001,13.331,0,2*pi,-.04,.134,92)
 sector(f,'road:#625f5d',55.46,-50.8,3.316,3.57,0,2*pi,.094,.007,68)
 sector(f,'road:#91877e',55.46,-50.8,13.215,13.35,0,2*pi,.093,.018,92)
 for i in range(9):
  q=.64+.41*i
  f.box('road:#777374',55.46+2.5*cos(q),-50.8+2.5*sin(q),.095,.326,.37,.012)
 for i in range(6):
  f.box('road:#796f6c',62.35,-56.2+2.12*i,.095,.51,.51,.014)
 # Raised white characters on their independent red base, seen without the tour sticker.
 e=frame(f,69.55,-50.8,-pi/2)
 # CS album, p.15. The white letters and monogram stand on the base.
 # The front has two finer printed rows and a crossing ribbon at the left.
 from shopletters12 import sign
 e.box('#895651',0,0,.068,5.49,.655,.713)
 sign(e,'学创标','enamel:#ebe6dd','metal:#bab4ad',-2.029,-.18,.778,.811,.811,.357)
 sign(e,'学创白字','enamel:#eeeae3','metal:#b6afa7',.457,-.14,.777,3.938,.609,.273)
 sign(e,'学创题记','#e7dcd2',None,.814,-.334,.267,3.248,.161,0)
 sign(e,'学创外文','#e9d9d1',None,.818,-.334,.538,2.57,.109,0)
 sign(e,'学创波纹','#dfccc3',None,-1.701,-.334,.076,1.735,.698,0)
 # Existing public passage and flanking cycle parking towards Weiliu Rd.
 f.box('road:#636264',49.11,-13.4,-.044,12.38,51.3,.098)
 f.box('road:#686665',42.26,-32.45,-.037,5.74,20.34,.084)
 f.box('road:#746f70',43.1,-51.62,-.037,7.541,16.9,.095)
 f.box('road:#ae9e90',45.34,-43.35,.027,7.77,2.75,.038)
 for j in range(14):
  # Paving joints descend to the green playing surface on the east.
  q=-pi/2+pi*j/14
  g=frame(f,55.46,-50.8,q)
  g.box('road:#a69d97',8.38,0,.095,9.41,.029,.002)
 f.box('road:#526f63',46.58,1.47,-.05,11.98,25.67,.108)
 for x in (43.44,49.63):f.box('road:#dbd7c8',x,1.47,.058,.085,25.41,.007)
 for x,y in TREE:
  f.box('road:#968b83',x,y,.061,2.39,2.39,.065)
  f.post('#e2dfd6',x,y,.109,1.1,.308,13)
  if y<-31:
   for s in (-1,1):
    f.box('#7e634d',x,y+s*1.26,.392,2.86,.29,.112)
    f.box('#7e634d',x+s*1.26,y,.392,.29,2.25,.112)
    for v in (-1,1):f.box('#aba49b',x+v*1.263,y+s*1.26,.06,.39,.41,.39)
TREE=[(48.9,-42.2),(46.13,-34.52),(46.13,-26.8),(46.25,-17.1),(52.3,-4.2),(52.6,5.41),(52.7,13.9),(52.54,-60.51)]
def school(f,d,n):
 pts=list(orient(Polygon([uv(*p) for p in d['points']]),1).exterior.coords)[:-1]
 h=[12.39,12.42,12.37][n]
 for a,w in shell(f,pts,h):
  if w<5:continue
  # Dark checkerboard panels at the east end. Burnt-umber inset surrounds on the long walls.
  is_end=w<29
  if is_end:
   pane(a,w*.046,-.036,1.07,1.64,10.12,1,6,STEEL,.091,2)
   if uv(*a.o)[0]>33:
    for j in range(3):
     for k in (-1,1):
      x=k*w*.283;z=j*3.84+.409
      pane(a,x,-.058,z,w*.233,3.49,2,2)
      if (j+k//2)%2:a.box('#715142',x,-.138,z,w*.234,.151,3.55)
   continue
  count=max(2,round(w/5.57))
  bw=min(3.69,w/count-.62)
  for j in range(count):
   x=(j+.5-count/2)*w/count
   door=(j in ((2,5,9) if n==0 else (1,count//2,count-2))) and a.s<.8
   for k in range(3):
    z=.419+k*3.855
    pane(a,x,-.041,z,bw,2.735,4,2,LIGHT,.073)
    if (j+k)%2==0:a.box(BRICK,x,-.076,z+2.68,bw,.18,.837)
    if (j+k)%3:
     for s in (-1,1):a.box('#905139',x+s*(bw*.5-.036),-.109,z,.109,.173,3.467)
    if door and k==0:
     pane(a,x,-.161,.119,bw,2.81,4,1,LIGHT,.107,2)
     canopy(a,x,0,3.09,bw+.57)
   if not door and abs(a.a-A)<.16:
    bed(a,x,-1.63,w/count-.152,1.96,.547)
 if n==0:
  f.box(WHITE,-8.74,-1.8,h,5.73,17.85,1.69)
  f.box(ROOF,-8.74,-1.8,h+1.69,5.31,17.38,.048)
  f.box('#4b484d',22.06,-4.13,h,16.84,4.223,.84)
  for j in range(12):f.box('glass:#576b80',14.46+j*1.38,-4.13,h+.843,1.341,3.41,.074)
 if n==1:
  # Four visible drink coolers along the edge facing the circular forecourt.
  a=frame(f,40.51,-30.56,pi/2)
  a.box('#9c3744',0,.366,.04,3.64,.87,2.02)
  a.box('#b3353e',0,.264,2.067,3.78,1.18,.234)
  for i in range(4):
   x=(i-1.5)*.9
   a.box('#352c2f',x,-.079,.135,.852,.092,1.851)
   a.panel('glass:#b8ccca',x,-.135,.22,.777,1.64)
   for j in range(5):
    a.box('#dbdcda',x,-.161,.375+j*.29,.773,.033,.044)
    for k in range(4):a.box(('#933f35','#f2eee4','#718e70','#af6e41')[(j+k+i)%4],x-.249+k*.165,-.171,.399+j*.29,.117,.032,.184)
 if n:
  f.box('glass:#90a3ab',-26.2,-3.61-30.57*n,h,.137+2.97,13.97,.38)
  for j in range(8):
   f.box('#bfc5c4',-26.2,-9.75-30.57*n+j*1.741,h+.381,3.1,.046,.046)
  for j in range(3):
   f.box('#c3c2b8',-7+j*12.8,-3.56-30.65*n,h,2.02,1.811,1.124)
   f.post(STEEL,-7+j*12.8,-3.56-30.65*n,h+1.129,.043,.684,10)
 if n<2:
  y=-17-n*31.28
  f.box('road:#747071',5.24,y,-.036,76.76,13.48,.083)
  for s in (-1,1):
   f.box('road:#a59b92',5.24,y+s*3.31,.049,76.76,.114,.012)
def annex(f,d):
 pts=list(orient(Polygon([uv(*p) for p in d['points']]),1).exterior.coords)[:-1]
 for a,w in shell(f,pts,11.97):
  if w<20:continue
  for k in range(3):
   for j in range(8):
    pane(a,(j-3.5)*w/8,-.035,.7+k*3.77,3.77,2.61,4,2)
 for i in range(12):
  for j in range(4):
   x=83.178+1.834*i;y=-76.1+3.32*j
   f.box('#b2b1a9',x,y,11.972,1.812,3.076,.313)
   f.box('glass:#34415c',x,y,12.29,1.746,3,.048)
   f.box('#8194a4',x,y,12.337,1.741,.046,.006)
 f.box('grass:#61713e',71,-71.4,11.974,9.74,12.38,.13)
 for j in range(3):f.box('#a1998f',71,-75.5+4.15*j,12.105,9.72,.546,.017)
def west(f):
 # The old printing-house polygon covers the D workshop and Material G.
 for x,y,w,d,h in [(-91.13,-9.55,69.29,35.47,10.31),(-62.05,-39,10.46,23.683,10.32)]:
  for a,L in shell(f,[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)],h):
   if L<8:continue
   count=max(1,round(L/5.71))
   for i in range(count):
    for j in range(2):pane(a,(i-(count-1)/2)*L/count,-.041,.81+4.84*j,L/count-.77,2.89,3)
 f.box('#59565e',-96.13,-9.67,10.4,56.71,29.78,.326)
 for k in range(61):f.box('#68646b',-123.64+.919*k,-9.67,10.726,.056,29.74,.056)
 for k in range(5):f.box('#acaaac',-110.41+7.14*k,-25.35,10.31,2.14,1.51,1.178)
def build(b,d):
 f=Frame(b,O,A)
 if d['id']=='w286449957':west(f);return
 n=int(d['id'][-1])
 if n==3:main(f)
 elif n==4:annex(f,d)
 else:school(f,d,n)
def adjust(poses):
 for k,items in poses.items():
  if not k.startswith(('tree','shrub','bike','roadbike','ebike','lamp','bench','locker','vending','shelter')):continue
  def keep(pt):
   u,v=uv(*pt)
   return not(40.1<u<85 and -63.6<v<-10 or 40<u<56 and -10<=v<16)
  items[:]=[p for p in items if keep(p)]
 for i,(x,y) in enumerate(TREE):
  poses['tree_camphor_near' if 'tree_camphor_near' in poses else 'tree_camphor_1'].append((*xyz(x,y,.025),i*2.45,.971+.093*sin(i)))
 for i in range(20):
  if i in [2,6,12,18]:continue
  y=-8.9+i*1.01
  for k in (-1,1):
   poses[['ebike','roadbike','bike'][(i+k)%3]].append((*xyz(46.51+4.63*k,y,.064),A+.22*sin(i),.937))
