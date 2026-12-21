"""Nine-bend footbridge and terrace. Dimensions besides mapped centreline
are estimates from the third dining hall & pond scene at 3d.sjtu.cn."""
from third import Frame,Batch,S,Kit,O,A,local,world,tess,deer,skin
from math import sin,cos,pi,atan2,dist,ceil,tau
from random import Random

H=.41
CEDAR='#754733'; TRIM='#603b2b'; NET='#986e52'
PLANK=('#9b7964','#916f5a','#a08069','#937461','#9c7d65')
FRAME='#302e2c'; TAN='#bea78b'
def rail(f,a,b,posts=True):
 r,L=Frame(f.b,f.p(*a),A+atan2(b[1]-a[1],b[0]-a[0])),dist(a,b)
 n=round(max(1,L/1.6))
 for z,h,w in [(.14,.082,.075),(.611,.067,.069),(.884,.074,.085)]:
  r.box(CEDAR,L/2,0,H+z,L,w,h)
 r.box(TRIM,L/2,0,H-.2,L,.145,.193)
 for i in range(n+int(posts)):
  x=L*i/n
  r.box(CEDAR,x,0,H-.06,.13,.13,1.11)
  r.box(NET,x,0,H+.967,.143,.143,.025)
  if i%2==0:r.post('#a6a095',x,0,-.135,H-.065,.114,8)
 for i in range(n):
  for j in range(1,5):r.box(CEDAR,(i+j/5)*L/n,0,H+.214,.059,.05,.423)
def mid(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def boards(f,aa,bb,cc,dd,rng,z=H):
 n=ceil((dist(aa,bb)+dist(cc,dd))/.28)
 for j in range(n):
  s,t=j/n,(j+.94)/n
  p=[(*mid(a,b,t0),z) for a,b,t0 in [(aa,bb,s),(cc,dd,s),(cc,dd,t),(aa,bb,t)]]
  if not S.Polygon(p).exterior.is_ccw:p.reverse()
  skin(f,rng.choice(PLANK),*p)
def bridge(f,data,rng):
 ways={r['id']:[local(p) for p in r['points']] for r in data['roads'] if r['id'] in ('w279307546','w1014047963')}
 pts=ways['w279307546']
 a,b=pts[-2:]
 shoulder=mid(a,b,(33-a[0])/(b[0]-a[0]))
 c=S.LineString(pts[:-1]+[shoulder])
 l,r=[list(c.offset_curve(t,join_style='mitre').coords) for t in (1,-1)]
 # Trim the two rails separately where the first run intersects the deck.
 for side in [l,r]:
  x,y=side[0];xx,yy=side[1]
  side[0]=mid(side[0],side[1],(-11-y)/(yy-y))
 for j,(a,b,c,d) in enumerate(zip(l,l[1:],r,r[1:])):
  boards(f,a,b,c,d,rng)
  skin(f,TRIM,(*c,H-.012),(*d,H-.012),(*b,H-.012),(*a,H-.012))
  rail(f,a,b)
  if j==len(l)-3:rail(f,c,mid(c,d,1-1.35/dist(c,d)))
  elif j==len(l)-2:rail(f,mid(c,d,1.35/dist(c,d)),d)
  else:rail(f,c,d)
 # The mapped centreline must pass through the actual gap, even at skew.
 c0=S.LineString(pts[:2]).intersection(S.LineString([(14,-11),(30,-11)])).x
 assert r[0][0]+.72 < c0 < l[0][0]-.72
 # Walkway joining Wenjun Road and the short branch off the south turn.
 for x,y in [(15.06,r[0][0]),(l[0][0],29.94)]:rail(f,(x,-11),(y,-11))
 rail(f,(15.06,-11),(15.06,-5))
 rail(f,(29.94,-11),(29.94,-10))
 rail(f,(29.94,-8),(29.94,-5))
 for y in [-10,-8]:rail(f,(30,y),(37,y))
 boards(f,(30,-10),(37,-10),(30,-8),(37,-8),rng)
 f.box(TRIM,33.5,-9,H-.22,7,2,.208)
 for p,q,l0,l1,z in [(shoulder,pts[-1],0,5,.05),(*ways['w1014047963'][:2],1,3,.094),((37,-9),(40,-9),0,3,.06)]:
  g=Frame(f.b,f.p(*p),A+atan2(q[1]-p[1],q[0]-p[0]))
  if l1==5:g.box('#b7ae9d',(l1+dist(p,q))/2,0,.011,dist(p,q)-l1,2,z-.011)
  for j in range(ceil(l1/.15)):
   n=ceil(l1/.15);x=j*l1/n;top=H+(z-H)*max(0,(x+l1/n-l0)/(l1-l0))
   g.box(rng.choice(PLANK),x+.5*l1/n,0,.018,l1/n-.004,2,top-.018)
 f.box(TRIM,22.5,-8,.16,15,6,.238)
 boards(f,(15,-11),(15,-5),(30,-11),(30,-5),rng)
 return l,r
def parasol(f,g,x,y,side,mark):
 # Cantilever parasols, round tables and metal-framed chairs.
 def rod(a,b,r=.018,c=FRAME):g.rod(c,f.p(*a),f.p(*b),r,n=5)
 bx=x+side*1.33
 f.box('#878482',bx,y,H,.4,.91,.074)
 rod((bx,y,H),(bx+side*.25,y,H+2.51),.068,NET)
 rod((bx+side*.25,y,H+2.51),(x,y,H+2.94),.064,NET)
 rod((x,y,H+2.94),(x,y,H+2.73),.034)
 f.box(FRAME,bx+side*.25,y,H+2.45,.157,.153,.151)
 z=H+2.713
 for i in range(8):
  ang=i*pi/4;co,si=cos(ang),sin(ang)
  def fabric(a,b,t=0):return (x+a*co-b*si,y+a*si+b*co,z-.394*b+t)
  v1,v2=fabric(-.577,1.396),fabric(.577,1.396)
  skin(f,('#172c88','#183398')[i%2],v1,(x,y,z),v2)
  rod((x,y,z+.009),v1,.012,'#122473')
  if i%2==0:
   for tr in mark:
    skin(f,'#faf9f4',*(fabric((16.36-u)*.0123,.775+v*.013,.011) for u,v in tr))
 f.post(FRAME,x,y,H,.056,.259,14)
 f.post(FRAME,x,y,H,.735,.041,8)
 f.post('#646568',x,y,H+.732,.043,.425,20)
 for i in [0,1,2]:
  ang=tau*i/3+x;co,si=cos(ang),sin(ang)
  def loc(u,v,h):return (x+co*u-si*(.754+v),y+si*u+co*(.754+v),H+h)
  s=Frame(f.b,f.p(*loc(0,0,0)),A+ang)
  s.box(TAN,0,0,H+.43,.423,.417,.048)
  s.box(TAN,0,.207,H+.617,.419,.036,.226)
  for m in (-1,1):
   for n in (-1,1):rod(loc(m*.235,n*.241,0),loc(m*.193,n*.157,.615))
   rod(loc(m*.193,-.168,.61),loc(m*.193,.212,.61))
   rod(loc(m*.193,.168,.61),loc(m*.184,.207,.731))
def terrace(f,g,rng,poses):
 stone='#b5a798';base='#ae8d7e'
 f.box(stone,21,-1,0,12,2,1.36)
 for i in range(7):
  z=H+.95*(i+1)/7
  f.box(stone,23.85,-5+(i+.5)*3/7,0,3.7,3/7-.003,z)
  f.box('#74675f',23.85,-5+i*3/7,z-.04,3.69,.015,.022)
  f.box(stone,27+(i+.5)*3/7,-1,0,3/7-.003,2,1.36-.93*(i+1)/7)
 f.box(stone,30.5,-1,0,1,2,.43)
 f.box(stone,31.42,-.649,0,.84,1.44,.429)
 for j in range(3):f.box(stone,31.99+j*.29,-.716,0,.291,1.43,.429-.128*(j+1))
 for left,right in [(14,22),(25.7,30)]:
  f.box(base,(left+right)*.5,-3.5,0,right-left,3,1.42)
  f.box('#556236',(left+right)*.5,-3.5,1.42,right-left-.22,2.73,.046)
  for x in (left+.06,right-.06):f.box(stone,x,-3.5,1.42,.12,3,.09)
  for y in (-2.06,-4.94):f.box(stone,(left+right)*.5,y,1.42,right-left, .12,.09)
  for i in range(round((right-left)*41)):
   x,y=rng.uniform(left+.18,right-.18),rng.uniform(-4.78,-2.22)
   for j in range(3):
    a=rng.random()*tau
    skin(f,rng.choice(('leaf:#647530','leaf:#92a149','leaf:#4f652e')),(x-.051,y,1.466),(x+.051,y,1.466),(x+.18*sin(a),y+.19*cos(a),1.59+rng.random()*.16))
   if left>24 and rng.random()<.24:
    f.post('#506233',x,y,1.49,.29,.012,4)
    g.rod(rng.choice(('#c62b23','#e6bc30','#ffdf68')),f.p(x,y,1.75),f.p(x,y,1.86),.037,.057,n=5,cap=True)
 poses['tree_camphor_1'].append((*world(18.12,-3.6),1.45,A+.6,.91))
 f.post('#e6dfcf',18.12,-3.6,1.455,1.15,.212,12)
 # The short screen between the landings has diagonal slats and a broad
 # dark cap. Keep open diamonds instead of painting lines on a full wall.
 f.box('#694334',33.14,-1.6,.04,4.265,.152,.345)
 for i in range(4):
  x=31.07+i*1.38
  f.box('#4e3528',x,-1.6,.044,.098,.172,1.884)
  if i==3:continue
  for h in (.351,1.788):f.box('#593728',x+.69,-1.6,h,1.38,.148,.102)
  for j in range(-7,8):
   v=j*.1725
   start,end=max(.031,.032-v),min(1.349,1.348-v)
   if start>=end:continue
   for side in (-1,1):
    left,right=[f.p(x+u,-1.6+side*.027,1.096+side*(u+v-.69)) for u in (start,end)]
    g.rod('#815041' if side==1 else '#633d31',left,right,.042,n=4,cap=True)
 f.box('#432e27',33.14,-1.6,1.828,4.322,.221,.106)
 # Short granite slabs with shadow joints facing the lower deck.
 for left,right,count in [(14,22,8),(25.7,30,5)]:
  for i in range(count):
   x=left+(i+.5)*(right-left)/count
   f.box(('#ae8f84','#aa8c81','#ae9088')[i%3],x,-5.025,H+.028,(right-left)/count-.012,.065,.966)
  f.box('#787569',(left+right)/2,-5.027,1.419,right-left+.013,.145,.091)
  f.box('#827263',(left+right)/2,-5.036,H+.017,right-left,.089,.079)
 mark=list(tess(S.Point(16.365,23.79).buffer(14.76).symmetric_difference(S.from_wkt(deer).buffer(0)).simplify(.29).buffer(0)))
 for x,y,i in [(16.7,-6.59,-1),(20.49,-6.55,1),(27.41,-6.5,1),(16.8,-9.56,-1),(25.26,-9.78,1),(28.48,-10.05,1)]:
  parasol(f,g,x,y,i,mark)
def bank(data,f,g,rng,poses):
 pond=next(d for d in data['areas'] if d['id']=='w130800047')
 outline=[local(p) for p in pond['points']]
 # The low wall on the west of the landing is visible above the water.
 for a,b in zip(outline,outline[1:]):
  if not (-20<=a[0]<=16 and -8<a[1]<3):continue
  L=dist(a,b);r=Frame(f.b,f.p(*a),A+atan2(b[1]-a[1],b[0]-a[0]))
  r.box('#8d877a',L/2,0,-.045,L,.414,.711)
  r.box('#c8bfab',L/2,0,.66,L,.463,.065)
  for j in range(3):
   n=ceil(L/.6)+j%2
   for i in range(n):
    r.box(rng.choice(('#9d978b','#b8b4a8','#a6a294')),L*(i+.5)/n,.202,.17+.163*j,L/n-.016,.044,.147)
  # Keep the lawn back from the edge of the masonry.
  skin(r,'leaf:#617548',(0,-2.58,.045),(L,-2.58,.045),(L,-.2,.664),(0,-.2,.664))
 # Eastern cove, framed between the granite planter and the return
 # walkway. Trim the edge to the established pond outline.
 cove=S.LineString(outline).intersection(S.box(30.06,-7.92,39.85,-.4))
 for piece in S.get_parts(cove):
  if piece.geom_type!='LineString':continue
  for a,b in zip(piece.coords,list(piece.coords)[1:]):
   L=dist(a,b)
   if L<.04:continue
   r=Frame(f.b,f.p(*a),A+atan2(b[1]-a[1],b[0]-a[0]))
   r.box('#595747',L/2,0,-.16,L+.041,.383,.464)
   r.box('#b7b1a4',L/2,0,.304,L+.035,.428,.091)
   r.box('#746f61',L/2,0,.061,L+.026,.421,.085)
 # Low barrier follows the strip below the footpath.
 edge=[(38.75,-14),(36.4,-21),(35.4,-26),(37.21,-39),(37.1,-45)]
 for a,b in zip(edge,edge[1:]):
  n=ceil(dist(a,b)/2.31)
  for i in range(n):
   x,y=mid(a,b,i/n)
   f.post(CEDAR,x,y,0,1.01,.073,8)
   for k in (.44,.92):
    for j in range(5):
     def link(l):
      u,v=mid(a,b,(i+l/5)/n)
      return f.p(u,v,k-.156*sin(pi*l/5))
     g.rod(FRAME,link(j),link(j+1),.012,n=4)
   poses['shrub'].append((*world(x+.65,y),.01,rng.random()*tau,.71))
 f.post(CEDAR,*edge[-1],0,1.01,.073,8)
 for x,y,size in [(38.88,-17,.83),(38.31,-24,.57),(37.72,-30,.71),(38.05,-37,.63),(38.43,-43,.78)]:
  poses['tree_plane_1'].append((*world(x,y),0,rng.random()*tau,size))
  f.post('#efeada',x,y,0,1.22,.25*size,9)
 for x,y in [(-5,-.94),(-1,-2.71),(3,-2.19),(6.77,-2.23),(10,-3.62),(12,-4.12),(31.33,-2.45),(34.8,-1.9),(36.5,-2.21)]:
  poses['shrub'].append((*world(x,y),.24,rng.random()*tau,1.19))
 # Bare branches in the planter on the right of the south entrance.
 def branch(a,b,r,h):
  g.rod('#63584e',f.p(*a),f.p(*b),r,r*.65,n=5)
  if h>0:
   for j in (-1,1):
    direction=rng.random()*tau
    t=(*[b[i]+.229*h*(cos(direction),sin(direction))[i] for i in (0,1)],b[2]+rng.uniform(.09,.26)*h)
    branch(b,t,r*.58,h-1)
 f.post('#ede9dc',28.25,-3.61,1.46,1.04,.092,8)
 branch((28.25,-3.61,2.49),(28.21,-3.56,3.24),.091,5)
def build(data,mesh,poses):
 b=Batch('third-waterfront',mesh)
 f=Frame(b,O,A);g=Kit();rng=Random(1904)
 for name,arr in poses.items():
  def replaced(p):
   x,y=local(p)
   if dist((x,y),(38,-3))<.7:return False
   return -12<x<40 and -7.7<y<0 or 14<x<40 and -49<y<0
  arr[:]=[p for p in arr if not replaced(p)]
 bridge(f,data,rng)
 terrace(f,g,rng,poses)
 bank(data,f,g,rng,poses)
 for m,v,fs in g.parts():b.put(m,v,fs)
 b.flush()
