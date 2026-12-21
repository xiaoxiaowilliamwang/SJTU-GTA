"""仰思坪 · 百岁雄风. Original mesh, estimated proportions, no scanned artwork.
Pose and span: https://news.sjtu.edu.cn/jdyw/20180404/8530.html
Frontal reference: 闫哲, 仰思坪, https://news.sina.com.cn/c/2021-08-05/doc-ikqciyzk9608926.shtml
"""
from math import *
from buildings import Batch,Frame
import shapely as S
from random import Random
def eagle(g,d,mesh):
 o=next(p['points'][0] for p in d['pois'] if p['id']=='n2835240281')
 b=Batch('siyuan_eagle',mesh);f=Frame(b,o,.107)
 for r,z,m in [(8.5,.023,'road:#97968a'),(8.14,.031,'road:#dbd8c8'),(7.54,.042,'road:#a7a79c'),(3.75,.05,'grass:#657344')]:
  g.fill(m,S.Point(*o).buffer(r,quad_segs=40),z)
 for row in range(4):
  r=4.05+row
  for j in range(30):
   a=tau*(j+.5*(row%2))/30;g.box('#cbc6b8',f.p(r*cos(a),r*sin(a),.05),(.53,.44,.017),a+.107)
 rng=Random(55)
 for q in [[(-423,-403),(-426,-397),(-433,-391),(-446,-389),(-452,-392),(-450,-406),(-445,-422),(-439,-430)], [(-419,-420),(-417,-428),(-414,-434)]]:
  line=S.LineString(q)
  for i in range(int(line.length/.55)):
   pt=line.interpolate(.55*i);g.rod('#d4cfc0',(pt.x,pt.y,.001),(pt.x,pt.y,.047),rng.uniform(.24,.32),n=7,cap=True)
 # The rose stone pedestal is much wider than the casting's ragged footing.
 for z,w,l,h,m in [(.04,3.55,2.96,.15,'#886d63'),(.19,3.23,2.66,2.73,'#ad7262'),
                   (2.92,3.21,2.64,.025,'#c28c77')]:
  f.box(m,0,0,z,w,l,h)
 for z in (.83,1.37,1.91,2.45):
  f.box('#8e5e50',0,0,z,3.234,2.664,.009)
 for x in (-1.02,1.02):
  f.box('#8e5e50',x,0,.19,.009,2.666,2.73)
 f.box('metal:#292a2b',0,-1.37,1.40,2.08,.105,1.065)
 f.box('metal:#4e4c47',0,-1.427,1.415,2.05,.019,1.035)
 f.label('metal:#e5ab5d','百岁雄风',-.16,-1.443,1.94,.285,1.23)
 f.label('metal:#b8af90','1896—1996',-.06,-1.443,1.565,.19,.79)
 for i,ch in enumerate('赵朴初题'):
  f.label('metal:#c89a5d',ch,.77,-1.443,2.18-.138*i,.121)

 bronze='metal:#4f5049'
 shade='metal:#343c39'
 rim='metal:#736d5d'
 green='metal:#4b5a52'
 black='metal:#232724'

 def loft(rings,m):
  """Join similarly wound cross sections, including the two end caps."""
  n=len(rings[0])
  faces=[(i+j,i+(j+1)%n,i+(j+1)%n+n,i+j+n)
         for i in range(0,n*(len(rings)-1),n) for j in range(n)]
  faces.extend((tuple(reversed(range(n))),tuple(range(n*(len(rings)-1),n*len(rings)))))
  b.put(m,[f.p(*v) for row in rings for v in row],faces)

 def body(rows,m=bronze,n=18,point=lambda x,y,z:(x,y,z)):
  loft([[point(x+r*cos(tau*i/n),y+t*sin(tau*i/n),z) for i in range(n)]
        for x,y,z,r,t in rows],m)

 def plume(start,end,width,depth,m,bow=0,swell=.04):
  # Each feather has a bowed shaft, a convex front ridge and a flatter back.
  x,y,z=start
  dx,dy,dz=(q-p for p,q in zip(start,end))
  length=hypot(dx,dz)
  u,v=-dz/length,dx/length
  rings=[]
  for t,w in ((0,.51),(.38,.94),(.73,1),(.93,.674),(1,.107)):
   arc=4*t*(1-t)
   ring=[]
   for a,h in ((-1,0),(-.48,.71),(0,1),(.59,.62),(1,0),(0,-.73)):
    off=width*w*a+bow*arc
    ring.append((x+t*dx+u*off,y+t*dy-swell*arc-h*w*depth,z+t*dz+v*off))
   rings.append(ring[::-1])
  loft(rings,m)

 # Rough outcrop and the paired, planted feet.
 shape=[rng.uniform(.88,1.09) for i in range(22)]
 loft([[(r*k*cos(tau*i/22),t*k*sin(tau*i/22),z+j*(k-1))
        for i,k in enumerate(shape)] for z,r,t,j in
       [(2.94,.936,.76,0),(3.13,.97,.71,.81),(3.41,.85,.66,.54),(3.62,.56,.42,.51)]],shade)
 for s in (-1,1):
  body([(s*.43,-.04,3.38,.344,.41),(s*.397,-.04,3.64,.32,.354),
        (s*.35,.04,4.01,.234,.24),(s*.331,.044,4.55,.277,.32),
        (s*.296,.01,4.98,.325,.397),(s*.25,0,5.41,.28,.34)],bronze,14)
  for j in (-1,0,1):
   x=s*(.443+j*.263)
   y=-.74+.139*j*j+.04*j
   body([(x,y+.046,3.23,.05,.048),(x,y,3.30,.098,.102),
         (x,y+.046,3.461,.122,.155),(x,y+.115,3.533,.13,.189),
         (s*(.41+j*.19),-.31,3.616,.129,.227),(s*(.41+j*.156),-.23,3.689,.08,.143)],bronze,10)
   body([(x,y+.055,3.132,.012,.01),(x,y-.032,3.187,.042,.055),
         (x,y-.069,3.266,.065,.072),(x,y-.039,3.351,.084,.074)],shade,9)
  # A fan of long tail feathers descends behind the legs.
  for j in range(5):
   plume((s*(.07+.082*j),.28,5.44),(s*(.11+.205*j),.851-.048*j,3.61+.058*j*j),
         .192,.12,(bronze,shade)[j%2],-.07*s,-.09)

 body([(0,.072,4.19,.208,.25),(0,.05,4.7,.49,.409),(0,0,5.02,.576,.51),
       (0,-.06,5.48,.584,.55),(0,-.146,5.97,.518,.525),(0,-.216,6.35,.555,.592),
       (0,-.268,6.57,.54,.554),(0,-.29,6.776,.446,.462),(0,-.32,6.886,.296,.305)],n=24)
 # Staggered breast and throat coverts wrap around the chest.
 for row,(z,r,cy,ry,drop) in enumerate([(5.71,.547,-.095,.54,.516),(6.11,.506,-.199,.54,.479),
                                      (6.49,.548,-.246,.566,.388),(6.74,.471,-.298,.463,.317)]):
  for j in range(-4,5):
   a=.293*(j+.43*(row%2))
   dz=.19*abs(a)+rng.uniform(-.056,.056)
   plume((.88*r*sin(a),cy-ry*cos(a)+.075,z+dz),
         ((r+.07)*sin(a),cy-(ry+.012)*cos(a)+(.11 if row<2 else .026),z-drop+dz-.13),
         .116,.038,rng.choice((bronze,bronze,'metal:#55594e')),swell=.042)

 # Tilted head turned towards the bird's left. Local -Y follows the bill.
 def head(x,y,z):
  return (.041+x*cos(.62)-y*sin(.62),-.394+x*sin(.62)+y*cos(.62),z-.058*x)
 body([(0,.08,6.664,.321,.305),(0,.03,6.88,.31,.314),(0,.019,7.085,.294,.316),
       (0,-.031,7.25,.286,.318),(0,-.035,7.348,.217,.231),
       (0,-.017,7.396,.113,.139),(0,-.009,7.401,.032,.045)],bronze,20,head)
 body([(0,-.568,6.985,.009,.009),(0,-.603,7.045,.042,.039),
       (0,-.585,7.14,.083,.093),(0,-.43,7.188,.124,.237),
       (0,-.388,7.283,.15,.211),(0,-.322,7.322,.11,.124)],rim,14,head)
 body([(0,-.307,7.031,.074,.062),(0,-.36,7.093,.11,.134),
       (0,-.353,7.15,.12,.197)],shade,12,head)
 for s in (-1,1):
  for x,y,z,r,h,m in [(.239,-.185,7.209,.091,.069,black),(.264,-.195,7.219,.058,.047,rim),
                      (.287,-.207,7.22,.036,.035,black),(.128,-.441,7.233,.027,.019,shade)]:
   body([(s*x,y,z+h*sin(a),r*cos(a),r*cos(a)) for a in (-1.48,-.72,0,.72,1.48)],m,10,head)
  plume(head(s*.268,.043,7.332),head(s*.146,-.364,7.227),.055,.06,bronze,swell=.016)
  for j in range(5):
   a=.66*j
   plume(head(s*.257*cos(a),.26*sin(a),7.277),head(s*.358*cos(a),.394*sin(a),6.82-.115*sin(a)),
         .126,.078,bronze,swell=0)

 # Raised elbow, shallow saddle, then widely separated, upswept primaries.
 # The continuous wing core keeps the silhouette solid at reduced LOD.
 for s in (-1,1):
  def p(x,y,z):return s*x,y,z
  sections=[(.234,.043,6.51,5.016,.326),(.724,.064,6.604,5.101,.312),
            (1.434,.119,6.894,5.367,.279),(2.102,.209,7.327,5.865,.232),
            (2.59,.267,7.736,6.35,.199),(2.99,.294,7.824,6.583,.165),
            (3.648,.283,8.025,6.886,.133),(4.13,.208,8.23,7.393,.096),
            (4.61,.107,8.487,8.192,.036)]
  loft([[p(x,y+d*w,top*(1-t)+bottom*t)
         for d,t in [(0,0),(-.7,.063),(-1,.22),(-.65,.571),(-.22,.911),
                     (0,1),(.38,.851),(.69,.549),(.92,.22),(.63,.056)]]
        for x,y,top,bottom,w in sections[::s]],shade)
  for j in range(19):
   t=j/18
   x=.596+2.948*t
   z=4.898+1.906*t-.193*sin(pi*t*2)+.039*cos(j*1.79)
   plunge=1.16-.411*t
   plume(p(x-.586*t+.17,.039+.15*t,z+plunge),p(x,-.043+.127*t,z),
         .135,.089,rng.choice((bronze,green,bronze)),s*.051)
  for j,(x,z) in enumerate([(3.79,6.924),(4.03,7.044),(4.293,7.233),(4.578,7.45),
                            (4.765,7.704),(4.931,7.983),(4.997,8.247),(4.955,8.512),(4.686,8.705)]):
   plume(p(2.46+.064*j,.17,7.594+.021*j),p(x,.151-.071*j,z),
         .206,.112,(green,bronze,bronze)[j%3],s*(-.087-.024*j),.119)
  # Three successively shorter overlapping tracts along the leading edge.
  for row,count in enumerate((19,16,13)):
   for j in range(count):
    t=(j+.48)/count
    x=.432+3.611*t
    z=6.525+1.62*t-.137*sin(t*pi*2.5)
    y=-.208+.395*t-.048*row
    l=(1.238-.36*row)*(1-.711*t*t)
    plume(p(x,y+.086,z-.103),p(x+.041+.493*t*t,y+.093,z-l+.074*sin(5*j)),
          .159+.012*row,.078,rng.choice((bronze,green,bronze,'metal:#5a6054')),s*.04,.116)
  for j in range(len(sections)-1):
   x,y,z,_,w=sections[j]
   X,Y,Z,_,W=sections[j+1]
   plume(p(x,y,z-.163),p(X+.185,Y,Z-.097),w*.74,w,bronze,.054*s,0)
 b.flush()
