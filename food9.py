"""Fifth, Sixth and Seventh dining halls. Source register in FOOD9.md."""
from math import pi,sin,cos,atan2,hypot
from buildings import Frame,shell,BOX
from shopletters12 import dining,sign as shop_sign
from shapely.geometry.polygon import orient
from shapely import Polygon,box
from shapely.affinity import affine_transform
from food8 import edge,face,glass,blade,IV,BLUE,BAND,DARK,WHITE
A=.366
RED='#93323e'; RUST='#b86649'; STEEL='#353e44'; SILVER='#9da7ab'
def sub(f,x,y,a=0):return Frame(f.b,f.p(x,y),f.a+a)
def prism(f,pts,z,h,m,roof='#737376'):
 shell(f.b,orient(Polygon([f.p(x,y)[:2] for x,y in pts]),1),m,h,z,roof)
def brace(f,m,x,u,y,z,v,d):
 t=atan2(v-z,u-x)
 f.b.put(m,[f.p(a+k*sin(t),y+j,b-k*cos(t)) for k in (-d*.5,d*.5) for a,b,j in ((x,z,-d/2),(u,v,-d/2),(u,v,d/2),(x,z,d/2))],BOX)
def stairs(f,x,y,n,w,rise,depth):
 for i in range(n):
  f.box('road:#b8b1a8',x,y-(n-i)*depth*.5,rise*i,w,(n-i)*depth,rise)
  f.box('#dbd5cb',x,y-(n-i)*depth,(i+1)*rise-.03,w,.06,.03)
def fifth(b,d):
 f=Frame(b,d['position'],A)
 p=d['points']
 # Upper slab overhangs the west arm. Keep the underlying entry route clear.
 poly=orient(Polygon(p),1)
 shell(b,poly,'#dfded8',12.68,-.055,'#68676b')
 for j,a in enumerate(p):
  r,L=edge(b,a,p[(j+1)%len(p)])
  r.box(WHITE,0,.01,12.66,L+.064,.31,.34)
  if j in (6,7):continue
  if j==8:
   glass(r,.15,-.084,.67,L-1.02,8.34,15,6)
   r.box(RED,0,-.48,8.94,L,1.15,.26)
   continue
  n=max(1,round(L/6.5))
  for i in range(n):
   u=((i+.5)/n-.5)*L
   w=L/n
   if j==9 and abs(u)<3.95:
    glass(r,u,-.16,.195,w-.34,3.31,5,2,True)
   else:
    glass(r,u,-.04,1.1,w*.58,2.2,max(2,round(w/1.52)),2)
   if j in (9,1,3,4,5):
    r.box('#d7d5d1',u,-.184,4.37,w-.106,.55,8.13)
    for z in (5.26,9.36):
     r.box(RED,u,-.51,z-.15,w*.87,.206,2.34)
     glass(r,u,-.635,z,w*.835,2.064,5,2)
   else:
    for z in (5.4,9.69):glass(r,u,-.06,z,w*.74,1.93,4,2)
  for z in (4.24,8.58):r.box(BAND,0,-.145,z,L,.32,.123)
 # South-facing cantilevered white frames and crimson window returns.
 g,L=edge(b,p[7],p[8])
 g.box('#737174',-1.1,-.093,.02,47.9,.23,8.52)
 for i in range(15):
  x=3.13*(i-7)-1.2
  for z in (.86,5.63):glass(g,x,-.237,z,1.5 if i%4 else .72,2.21,2,2)
 for c in (-18.58,-8.55,7.79,17.82):
  g.box(RED,c,-.68,7.92,9.91,1.73,4.82)
  g.box(WHITE,c,-1.26,7.96,9.97,.94,4.84)
  g.box(RED,c,-1.778,8.62,8.14,.13,2.92)
  glass(g,c,-1.865,8.76,7.94,2.66,5,2)
  g.box(SILVER,c-2.76,-2.04,8.29,1.64,.59,1.14)
  for k in range(11):g.box(STEEL,c-2.76,-2.343,8.34+.091*k,1.44,.071,.043)
 for s in (-1,1):
  x=14.42*s-.38
  g.box(WHITE,x,-.78,11.67,21.33,2.01,1.72)
  shop_sign(g,'THE FIFTH RESTAURANT','enamel:#292727','metal:#414143',x,-1.894,12.023,13.54,.876,.124)
 g.box(WHITE,-.38,-.82,8.52,8.48,2.34,7.02)
 g.box(RED,-.38,-2.02,9.1,6.98,.14,2.76)
 glass(g,-.38,-2.12,9.28,6.68,2.36,5,2)
 dining(g,'第五餐饮','#a23734',-.38,-2.096,12.52,1.268,1.66,.125)
 g.box('#989393',-.38,2.65,12.71,8.4,5.77,2.67)
 for s in (-1,1):
  for i in range(5):g.box('#d1ccbd',-.38+s*4.23,2.9,13.24+i*.344,.094,4.61,.185)
 for i in range(16):
  x=-23.8+i*3.12
  if abs(x)<4.36:continue
  g.box('#bbb4a8',x,5.39,12.69,2.75,2.5,1.06)
  g.post('#626262',x,5.39,13.747,.04,.773,10)
 # The corner sign in the university photographs faces the inside of the western recess.
 r,L=edge(b,p[6],p[7])
 r.box('#f5f1e9',0,2.7,12.68,L,5.4,2.31)
 r.box(RED,0,-.207,3.22,L,.51,11.75)
 glass(r,.26,-.517,3.48,6.88,10.43,4,9)
 r.box(IV,3.99,-.484,5.1,2.66,1.22,9.96)
 r.box(IV,-2.45,-.484,8.65,5.75,1.22,6.41)
 r.box(IV,0,-.48,13.93,L,1.23,1.146)
 r.box(IV,-4.25,-.36,-.017,2.16,1.43,6.13)
 dining(r,'第五餐饮','#ad3d42',4.03,-1.208,12.82,1.267,2.023,.129,vertical=True)
 r.box(STEEL,-.24,-.75,5.03,5.79,.65,1.72)
 for j in range(59):r.box('#242526',-.24+.096*(j-29),-1.088,5.08,.021,.032,1.59)
 shop_sign(r,'吉姆丽德',WHITE,'#706e68',-.29,-1.184,5.807,3.837,.609,.092)
 shop_sign(r,'GIMLID CAFE',WHITE,'#706e68',-.26,-1.161,5.244,3.383,.298,.072)
 glass(r,.32,-.24,1.36,7.03,3.45,6,2)
 glass(r,-.73,-.404,1.36,1.58,3.27,2,1,True)
 r.box('road:#c2b9ac',-.77,-1.21,-.03,2.39,2.49,1.39)
 for j in range(9):
  x=.643+j*.342
  r.box('road:#c5bbb1',x,-1.39,-.03,.346,1.93,1.24-j*.133)
  if j%2==0:r.post(RED,x,-2.343,1.16-j*.133,.98,.038)
 brace(r,RED,.402,3.54,-2.34,2.228,.984,.074)
 r.box(RED,-.78,-2.351,2.19,2.38,.089,.075)
 for s in (-1.93,-.79,.38):r.post(RED,s,-2.36,1.35,.873,.042)
 # A roofed, open-web, red steel bridge links both wings across the court.
 w=sub(f,-26.07,-3.32,-pi/2)
 for k in (-1,1):
  y=k*1.58
  for j in range(13):
   x=-10.2+1.7*j
   w.box(RED,x,y,5.06,.126,.141,3.52)
   if j<12:brace(w,RED,x,x+1.7,y,5.11 if j%2 else 8.53,8.53 if j%2 else 5.11,.168)
  for z in [5,5.25,8.57]:w.box(RED,0,y,z,20.66,.24,.23)
  for z in [5.47,5.69,5.91,6.13,6.35]:w.box(RED,0,y,z,20.4,.038,.046)
 w.box('#bcaaa3',0,0,5.11,20.5,3.03,.19)
 w.box('glass:#85a3a5',0,0,8.77,20.45,3.48,.108)
 for i in range(13):w.box('#576668',-10.2+i*1.7,0,8.858,.07,3.46,.062)
 for i in (-8,7):
  for j in (-1,1):w.box(IV,i,j*1.41,.03,.4,.413,5.08)
 f.box('road:#989591',-29.1,-3.41,-.056,34.54,21,.096)
 f.box('road:#b3aeaa',-36.31,-18.94,-.037,15.02,11.82,.081)
 # Lower roof toward water, separate from the three storey teaching-side arm.
 f.box(IV,-45.96,-7.9,-.057,7.39,29.5,4.07)
 f.box('#616061',-45.96,-7.9,4,7.42,29.52,.13)
 h=sub(f,-42.21,-7.96,pi/2)
 glass(h,0,-.061,.32,27.84,3.35,23,2)
 glass(sub(f,-45.96,-22.72),0,-.07,.23,6.88,3.47,5,2)

SIX=[(-13.66,1.9),(-10.76,1.9),(-10.76,-8.52),(-13.66,-8.52),(-13.66,-14.5),(-8.5,-14.5),(-8.5,-21.4),(11.42,-21.4),(11.42,28.75),(-9.27,28.75),(-9.27,7.4),(-13.66,7.4)]
def six_outline(d):
 f=Frame(None,d['position'],-.375)
 return [f.p(x,y)[:2] for x,y in SIX]
def sixth(b,d):
 f=Frame(b,d['position'],-.375)
 prism(f,SIX,-.055,8.37,RUST,'#8c8982')
 r=sub(f,-13.66,-3.31,-pi/2)
 for x in (-8.13,8.13):
  # projecting brick gables, full height return windows
  r.box(RUST,x,2.86,.018,5.86,5.91,10.43)
  for v in (-1,1):r.box(STEEL,x+v*2.91,-.13,.12,.122,.216,10.32)
  r.box(RUST,x,0,.035,5.89,.33,10.44)
  r.box(RUST,x,24.94,8.21,5.98,.21,2.22)
  for v in (-1,1):
   edgef=sub(r,x+v*2.95,2.92,v*pi/2)
   glass(edgef,0,-.185,.41,5.93,9.97,4,6)
   for k in range(5):edgef.box(STEEL,-2.956+k*1.482,-.27,.41,.09,.176,10.03)
   for k in range(7):edgef.box(STEEL,0,-.27,.41+1.66*k,5.94,.144,.068)
   y=3.14*v
   if v==1:
    for y0 in (-.18,25.05):face(r,RUST,(x-3.14,y0,10.38),(x,y0,11.52),(x+3.14,y0,10.38))
   face(r,'#7e484c',(x,-.22,11.48),(x+y,-.22,10.42),(x+y,24.9,10.42),(x,24.9,11.48))
   face(r,RUST,(x+y,.035,10.42),(x+y,24.87,10.42),(x+y,24.87,8.2),(x+y,.035,8.2))
   r.box('#724048',x+y,12.32,10.32,.111,25.35,.122)
  for i in range(-10,11):
   t=i*.284
   r.box('#965457',x+t,12.29,11.499-abs(t)*.336,.035,25,.029)
 # The foliage in the reference hides the continuation below 餐.
 for i,ch in enumerate('第六餐'):
  shop_sign(r,'六餐'+ch,'#f1d9a2','#855332',-10.066,-.284,8.61-i*1.362,.941,.996,.133)
 for x in (-5.73,5.73):
  glass(r,x,-.217,.89,.796,4.88,1,2)
 for v in (-1,1):
  g=sub(r,4.51*v,1.71,-pi/2*v)
  glass(g,0,-.078,.41,2.85,8.72,3,5)
  g.box(STEEL,0,-.24,9.1,2.87,.66,.104)
  for k in range(4):g.box(STEEL,k*.95-1.42,-.177,.42,.079,.222,8.72)
  for x0 in (1.22,3.86):blade(r,STEEL,x0*v,.042,-.64,4.211,2.73,6.24,.046)
 for v in (-1,1):
  x=4.23+v*.73
  blade(r,SILVER,x,.065,-3.96,.978,2.66,1.433,.067)
  for i in range(4):r.post(SILVER,x,-3.96+2.2*i,.15*i,.975,.032)
 blade(r,'road:#ccc1ab',4.23,1.51,-3.96,.031,2.66,.477,.071)
 glass(r,0,2.78,.45,10.29,7.77,8,4)
 glass(r,0,2.68,.48,6.21,3.09,6,1,True)
 for k in range(13):r.box(STEEL,.812*(k-6),1.09,4.032,.097,3.59,.182)
 r.box('glass:#8fa8a2',0,1.09,4.21,10.46,3.67,.087)
 r.box(STEEL,0,-.705,4.039,10.52,.144,.176)
 stairs(r,0,2.69,4,10.39,.119,1.18)
 r.box('road:#c8c1b8',-2.7,-4.13,-.055,39.35,8.61,.093)
 for j in range(21):r.box('road:#b5afa9',1.84*(j-11),-4.1,.039,.031,8.58,.006)
 for k in (-1,1):
  for j in range(6):
   a=4.52+3.36*j
   face(r,'glass:#8ca6ad',(0,a,9.53),(k*4.98,a,8.54),(k*4.98,a+3.36,8.54),(0,a+3.36,9.53))
   brace(r,STEEL,0,k*4.98,a,9.58,8.59,.126)
  for j in range(5):
   x=1.245*j*k
   r.box(STEEL,x,14.65,9.526-.199*abs(x),.076,20.26,.093)
 # lower service volumes and the solar rack at the north end
 for s in (-1,1):
  a=sub(f,0,28.76 if s==1 else -21.41,pi if s==1 else 0)
  for x in range(6):
   for z in (1.03,5.129):glass(a,x*3.13-7.64-s*1.19,-.124,z,2.34,2.01,2,2)
  a.box(BAND,-s*1.24,-.157,4.06,19.62,.29,.17)
 back=sub(f,-9.265,18.56,-pi/2)
 for j in range(6):
  for z in (1.12,5.09): glass(back,3.28*j-8.34,-.116,z,2.21,2,2,2)
 side=sub(f,11.43,3.6,pi/2)
 for j in range(14):
  for z in (1.11,5.16):glass(side,3.39*(j-6.5),-.074,z,2.31,2.03,2,2)
 for x,y,w,h in ((-1.64,20.2,15.1,16.72),(-2.45,-17.87,11.36,6.63)):
  f.box('#476885',x,y,8.361,w,h,.12)
 for i in range(6):
  for j in range(4):f.box('glass:#405368',-8.18+i*1.48,22+j*1.66,8.54,1.43,1.61,.086)
 for i in range(6):
  f.box('#a2a4a1',-8+i*2,17.74,8.49,1.55,1.82,.792)
  f.post('#666563',-8+i*2,17.74,9.28,.05,.62,10)
def plant(f,x,y):
 f.post('#5b5651',x,y,.057,.408,.344,10)
 f.post('#a19688',x,y,.41,.084,.392,12)
 for j in range(18):
  a=2.4*j;z=.856+.049*(j%6);R=.37+.055*(j%5)
  m='leaf:'+['#446332','#657834','#80993a'][j%3]
  face(f,m,(x,y,.46),(x+R*cos(a)*.71-.124*sin(a),y+R*sin(a)*.71+.124*cos(a),z+.102),(x+R*cos(a),y+R*sin(a),z-.092),(x+R*cos(a)*.71+.124*sin(a),y+R*sin(a)*.71-.124*cos(a),z+.102))
def seventh(b,d):
 f=Frame(b,d['position'],A)
 p=d['points']
 # One-storey glass pavilion. Projecting eaves and inset dark metal mullions.
 for i,q in enumerate(p):
  r,L=edge(b,q,p[(i+1)%len(p)])
  n=round(L/4.81)
  r.box('#e4e3dc',0,.11,4.48,L+.36,3.98,.4)
  r.box('#8e908b',0,-1.86,4.413,L+.36,.15,.083)
  for j in range(n):
   x=L*((j+.5)/n-.5);w=L/n
   r.box(STEEL,x-w/2,-1.66,.038,.202,.22,4.47)
   # Open sightlines through the glazing. Reflecting transom and lower spandrel.
   r.box(STEEL,x,0,.052,w,.125,.125)
   r.box(STEEL,x,0,3.37,w,.116,.066)
   r.box('glass:#77918d',x,0,3.46,w,.058,.958)
   for k in range(4):r.box(STEEL,x+w*(k/4-.5),0,.094,.052,.112,4.37)
   if i in (6,7):
    for a in range(3):
     r.post('light:#fff9e3',x+(a-1)*1.25,-.98,4.448,.036,.074,10)
     r.box('#c9c7bb',x+(a-1)*1.32,-.975,4.467,.018,1.76,.017)
   if i==7 and j==n//2:
    for s in (-1,1):
     r.box(SILVER,x+s*.152,-.116,1,.04,.062,.98)
     r.box(STEEL,x+s*1.416,0,.045,.103,.212,3.44)
   else:
    r.box('glass:#526b6b',x,0,.176,w,.05,.381)
    r.box(STEEL,x,0,.554,w,.112,.055)
    r.box(STEEL,x,0,1.42,w,.077,.043)
  if i==6:
   for x in (-7,-5.62,-1.85,-.3,4.44,6.3):plant(r,x,-1.08)
  if i==7:
   for x in (-8.57,-7.05,-2.42,-1.02,9.42,11.09):plant(r,x,-1.26)
 prism(f,[(-24.05,-12.5),(-24,3.3),(-13.1,3.3),(-13.1,-6),(-9,-6),(-9,-12.5)],-.05,4.56,'#6a6c6a')
 shell(b,orient(Polygon(p),1),'#c8c9c4',5.04,4.43,'#83817d')
 for x,y in ((-3,1.54),(14,2)):
  f.box('#b7b4ae',x,y,4.874,18,18,.36)
 for j in range(8):
  x=-12+j*4.54
  f.box(STEEL,x,1.5,3.983,.261,20.14,.49)
  f.box('light:#f3ecdd',x,1.5,3.91,.095,19.84,.073)
 for i in range(7):
  for j in range(5):
   x=-8.66+i*4.48;y=-6.23+j*3.85
   f.box('#795b45',x,y,.813,1.35,.92,.081)
   for s in (-1,1):
    for t in (-1,1):
     f.box('#583e32',x+s*.53,y+t*.346,.068,.083,.083,.749)
     a=x+s*.353;c=y+t*.733
     f.box('#b59a74',a,c,.467,.46,.424,.058)
     f.box('#b59a74',a,c+t*.205,.69,.456,.05,.204)
     for k in (-1,1):
      f.box('#997f5f',a+k*.187,c+t*.181,.061,.046,.05,.794)
      f.box('#997f5f',a+k*.187,c-t*.181,.061,.046,.05,.428)
 prism(f,[(-34,-16),(-16,-20),(20,-20),(43,-6),(43,9),(21,17),(-16,15),(-34,2)],-.045,.064,'#999b98','road:#bdbeb8')
 for j in range(3):
  x,y=[(30.5,-5.8),(29.7,4.1),(41.3,-.5)][j]
  f.box('#937a68',x,y,.062,2.61,2.61,.181)
  f.box('#666040',x,y,.245,2.29,2.29,.023)
 for j in range(15):
  f.box('road:#abaaab',24.5,-7+j*1.364,.0635,17.7,.041,.004)
def build(b,d):{'w284800630':fifth,'w539393588':sixth,'w762198744':seventh}[d['id']](b,d)
def adjust(poses):
 for k,v in poses.items():
  if k.startswith(('vending','planter','bike','ebike','roadbike','shrub','bench','lamp','tree','sign')):
   def clear(x,y):
    if 606<x<632 and 744<y<756:return True
    if 938<x<946 and 679<y<711:return True
    if 600<x<633 and 40<y<63 and k.startswith('tree'):return True
    if 940<x<985 and 714<y<724 and k in ('planter','vending','shrub'):return True
    return False
   v[:]=[p for p in v if not clear(*p[:2])]
