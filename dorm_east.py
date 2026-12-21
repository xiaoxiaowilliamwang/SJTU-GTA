"""East residence halls 23, 25 and 27 across Wenjun Road.

OSM perimeter and original heights retained. West gable and balcony type
estimated from Siyuan's third dining hall scene. Other elevations are
typological extrapolations. The aerial campus map locates roof panel groups.
The parked vehicles and trees describe one capture, not a current inventory.
"""
from third import *
from buildings import shell
from shapely.geometry.polygon import orient

CREAM='#ecdeca'
SAND='#e3cbb6'
GREY='#9b9f9f'
PALE='#e6e9e2'
METAL='#abb5af'
WINDOW=('glass:#425257','glass:#545e5b','glass:#5e7075','glass:#62716e')

def _top(f,points,h):
 # Ridge through the short end of the slab. Cut faces at the ridge so the hips
 # cannot shortcut the stepped outline of the building.
 poly=S.Polygon(points)
 ridge=(points[2][1]+points[3][1])/2
 a,b,c,d=poly.bounds
 def high(y):return h+.22-.214*abs(y-ridge)
 def pt(x,y):return x,y,high(y)
 for low,hi in [(b-1,ridge),(ridge,d+1)]:
  shape=poly.intersection(S.box(a-1,low,c+1,hi))
  for t in tess(shape):
   skin(f,'#dbd9d3',*[pt(*p) for p in t])
  for p,q in zip(points,points[1:]+points[:1]):
   for line in S.get_parts(S.LineString([p,q]).intersection(S.box(a-1,low,c+1,hi))):
    if line.length<.05:continue
    x,y=line.coords[0];u,v=line.coords[-1]
    skin(f,PALE,(x,y,h-2.8),(u,v,h-2.8),pt(u,v),pt(x,y))
    beams(f,'#777f80',pt(x,y),pt(u,v),.085)
 beams(f,GREY,pt(a,ridge),pt(c,ridge),.09)
 # Two stepped arrays on the long south slope.
 for i in (5,7):
  x0,y0=points[i];x1,_=points[i+1]
  y0+=.65; w=x1-x0-1.13
  n=round(w/1.04);rows=max(1,int((ridge-y0-.5)/1.77))
  for j in range(rows):
   y=y0+j*1.77
   for k in range(n):
    x=x0+.56+k*w/n
    def pv(i,j):return (x+i,y+j,high(y+j)+.096)
    dx=w/n-.038
    skin(f,'glass:#475467',pv(0,0),pv(dx,0),pv(dx,1.71),pv(0,1.71))

def building(b,d):
 p=d['points'];h=d['height'];n=d['levels'];dh=(h-2.18)/n
 rng=Random(d['id'])
 f,_=edge(b,p[5],p[6])
 def loc(x,y):
  u=x-f.o[0];v=y-f.o[1]
  return u*f.c+v*f.s,v*f.c-u*f.s
 pts=[loc(*q) for q in p]
 # Independent west gable, with the apricot lower storeys and white upper wall.
 poly=orient(S.Polygon(p),1)
 shell(b,poly,PALE,h-2.8)
 _top(f,pts,h)
 for i,(a,c) in enumerate(zip(p,p[1:]+p[:1])):
  g,w=edge(b,a,c);B=g.box;P=g.panel
  P(SAND,w/2,-.011,.39,w,dh*2-.39)
  P(CREAM,w/2,-.012,dh*2,w,dh)
  P(GREY,w/2,-.015,0,w,.39)
  for j in range(1,5):
   P('#b7b5ac',w/2,-.018,j*dh,w,.019)
  if w<2.7:continue
  if i==2:
   # Stair windows are offset by half a storey in the gable towards Wenjun Rd.
   for k in range(1,n*2+1):
    x=w*(.385 if k%2==0 else .632)
    size=min(w*.204,1.79)
    z=.12+k*.5*dh
    P(GREY,x,-.022,z-.08,size+.18,1.66)
    P(rng.choice(WINDOW),x,-.046,z,size,1.49)
    B(SIL,x,-.072,z,.056,.066,1.49)
    B(GREY,x,-.093,z-.08,size+.21,.222,.091)
   continue
  entry=S.LineString([a,c]).distance(S.Point(d['entry']))<.02
  if entry:
   # Keep the mapped entrance and walk surface clear. Do not assume a sign.
   for j in range(4):
    depth=1.4-.35*j
    B('#a09f96',w/2,-depth/2,.12*j,2.87,depth,.12)
   grid(g,w/2,-.07,.48,2.34,2.18,4,(1.88,),door=True)
  if i in (5,7):
   # South balconies in a vertical concrete frame with solid apron and rail.
   bays=max(1,round(w/3.6))
   if entry and bays%2==0:bays+=1
   s=w/bays
   for k in range(bays+1): B(PALE,k*s,-.48,0,.198,1.05,dh*n+.04)
   for level in range(n):
    z=dh*level
    B(METAL,w/2,-.46,z+.02,w,1.21,.131)
    if level:
     B(CREAM,w/2,-.958,z+.15,w,.123,.72)
     B(METAL,w/2,-.958,z+1.031,w,.09,.044)
    for k in range(bays):
     if entry and level==0 and k==bays//2:continue
     x=(k+.5)*s
     P(rng.choice(WINDOW),x,-.049,z+.21,s-.70,2.22)
     for dx in (-.19,.19):P(SIL,x+s*dx,-.073,z+.21,.046,2.22)
     P(METAL,x,-.084,z+1.91,s-.7,.042)
     if level:
      for dx in (-.26,.26):P(METAL,x+s*dx,-1.03,z+.862,.04,.17)
   B(W,w/2,-.525,n*dh,w+.18,1.35,.19)
   continue
  if w<4.1:continue
  bays=max(1,round(w/3.45));s=w/bays
  for level in range(n):
   for k in range(bays):
    x=(k+.5)*s;z=level*dh+.805
    if entry and level==0 and abs(x-w/2)<2:continue
    width=min(s-.46,2.15)
    P('#81847f',x,-.035,z-.052,width+.16,1.777)
    P(rng.choice(WINDOW),x,-.062,z,width,1.65)
    P(METAL,x,-.096,z,.056,1.65)
    P(SIL,x,-.103,z+1.25,width,.036)
    if level and i==1:
     B(W,x,-.553,z-.85,s,1.18,.14)
     B(CREAM,x,-1.041,z-.719,s,.118,.77)
     B(METAL,x,-1.041,z+.174,s,.061,.046)
   if i==1 and level==0:
    for k in range(bays+1):B(W,s*k,-.99,.02,.216,.214,dh*n-.016)
  if i==1:B(W,w/2,-.55,dh*n,w,1.18,.15)

def _car(f,u,v,colour,roof):
 # A generic parked car silhouette, without guessed plates or brands.
 a=Frame(f.b,f.p(u,v),A-pi/2);B=a.box
 def ring(left,right,w,z):
  return [(left+.18,-w,z),(right-.18,-w,z),(right,-w+.26,z),(right,w-.26,z),(right-.18,w,z),(left+.18,w,z),(left,w-.26,z),(left,-w+.26,z)]
 sections=[ring(-2.19,2.18,.806,.27),ring(-2.24,2.25,.91,.58),ring(-2.13,2.14,.873,.81),ring(-1.91,1.47,.83,.96),ring(-1.36,.67,.685,roof)]
 for j,(p,q) in enumerate(zip(sections,sections[1:])):
  for k in range(8):
   skin(a,'glass:#243339' if j==3 else colour,p[k-1],p[k],q[k],q[k-1])
 B(colour,-.345,0,roof-.045,1.82,1.37,.076)
 B(colour,-.345,0,roof-.045,2.03,.892,.065)
 B(D,2.237,0,.365,.053,1.08,.224)
 for s in (-1,1):
  beams(a,D,(-.25,.83*s,.96),(-.25,.685*s,roof),.05)
  B('#b6483c',-2.181,.61*s,.653,.094,.396,.124)
  B('#e8e6d9',2.17,.61*s,.667,.092,.425,.112)
  B(colour,.84,.914*s,.924,.208,.22,.127)
  for x in (-1.443,1.447):
   g=Kit()
   for shade,y1,y2,r in [('#242828',.72,.938,.315),('#989d9e',.936,.944,.196),(D,.943,.952,.073)]:
    g.rod(shade,a.p(x,y1*s,.34),a.p(x,y2*s,.34),r,n=16,cap=True)
   for m,verts,faces in g.parts():f.b.put(m,verts,faces)

def site(data,mesh,poses):
 b=Batch('third-east',mesh);f=Frame(b,O,A);rng=Random(167)
 def retained(q):
  u,v=local(q)
  return not (52.3<u<59 and -20<v<90)
 for arr in poses.values():arr[:]=[q for q in arr if retained(q)]
 # The east kerb changes orientation slightly between the two side streets.
 def curb(v):return 52.015+.0076*v
 for lo,hi in [(-20,21.43),(25.8,55.1),(59.51,90)]:
  a=curb(lo);c=curb(hi)
  t,w=edge(b,world(a,lo),world(c,hi))
  t.box('road:#ac806b',w/2,-1.33,-.044,w,2.66,.166)
  t.box('#d59941',w/2,-.015,.025,w,.203,.127)
  for x in range(1,int(w)):
   t.box('#937468',x,-1.392,.121,.014,2.45,.004)
  for j in (.92,1.73):
   t.box('#937468',w/2,-j,.121,w,.019,.006)
 # West-facing double public notice cabinet. Contents unreadable in the tour.
 a=Frame(b,world(curb(40)+.52,40),A-pi/2)
 for x in (-3.62,0,3.62):
  a.box(D,x,0,.121,.118,.222,2.755)
 for x,col in [(-1.806,'#8eaca9'),(1.806,'#c4b3a8')]:
  a.box('#403c37',x,0,.529,3.577,.149,2.329)
  a.panel('light:#922b33',x,-.082,2.29,3.435,.393)
  a.panel(col,x,-.083,.64,3.333,1.42)
  for j in range(5):
   a.panel('#d8d7cd',x+(j-2)*.61,-.096,.758,.531,.973)
   for k in range(4):
    a.panel(col,x+(j-2)*.61,-.098,.902+.18*k,.404,.07)
  a.box(T,x,-.074,2.13,3.58,.39,.072)
  a.box(D,x,-.029,2.817,3.62,.303,.082)
 # Broadleaf trees with whitewashed bases under the crown. Keep side streets
 # and the bicycle paths at the ends of the halls unobstructed.
 for i,v in enumerate((-17,-9.8,-2.7,4.6,11.2,18.8,28.6,35.4,44.9,52.1,60.5,70.1,78,85.7)):
  u=curb(v)+1.52
  col='plane' if i%4 in (0,2) else 'camphor'
  scale=rng.uniform(.812,.914) if col=='plane' else rng.uniform(.925,1.116)
  poses['tree_'+col+'_'+str(i%2)].append((*world(u,v),.063,rng.random()*tau,scale))
  f.box('#6f5c48',u,v,.121,1.16,1.16,.018)
  f.post('#e5e2d6',u,v,.143,1.07,(.368 if col=='plane' else .308)*scale,12)
 for v in (-13,7.42,20.1,33.7,46.02,53.98,73.6):
  u=curb(v)+.438
  f.post(W,u,v,.126,3.71,.061)
  f.box(W,u-.191,v,3.72,.48,.156,.096)
  f.box('#edeadf',u-.314,v,3.69,.204,.148,.035)
 for j,v in enumerate((-6.6,-5.58,2.1,5.69,17,17.8,19.62,27.68,26.91,50.2,71.85)):
  poses['ebike' if j%3==0 else 'roadbike'].append((*world(curb(v)+1.16,v),.121,A+rng.uniform(-.404,.555),.96))
 for v,colour,height in [(31.8,'#e9e9e5',1.573),(37.48,'#3b4144',1.433),(42.6,'#343a3b',1.581),(69.92,'#adb3b6',1.422),(75.4,'#eaece8',1.5)]:
  _car(f,curb(v)-1.149,v,colour,height)
 b.flush()
