"""Public buildings on WENJUN Rd and at the southern edge. ENU metres.
Photo and survey records in DETAIL10.md; silhouettes and wing heights are estimates."""
from street10 import *
from service10 import floor
from buildings import BOX
from shopletters12 import sign as shop_sign
C='#d8d6ce';BR='#965044';ICE='#dfe1df';TAN='wall:#bc8055';M='#71615a';LIM='#d8cbc1'
A={2:.34842,8:.23584,25:.41094,26:.22676,27:.29041,47:.36239,49:.37909,155:.09623}
IDX={key(i):i for i in A}
IDS=set(IDX)
def F(i,b=None):return origin(b,i,A[i])
def row(f,L,z,n,w,h,tint=AL,sill=True,x=0,y=0,div=2):
 for j in range(n):
  u=x+(j+.5-n/2)*L/n
  f.box(tint,u,y-.04,z-.061,w+.163,.119,h+.116)
  f.panel('#414949',u,y-.111,z,w,h)
  for i in range(div):
   a=u+w*((i+.5)/div-.5)
   f.panel(['glass:#415661','glass:#354955','glass:#627582','glass:#475a62'][(i+j+j//3+round(z))%4],a,y-.116,z+.021,w/div-.063,h-.041)
   if i:f.box(tint,a-w/div/2,y-.134,z,.044,.05,h)
  f.box(tint,u,y-.126,z+h*.766,w,.047,.055)
  if sill:f.box('#b3aea7',u,y-.105,z-.108,w+.191,.271,.088)
def block(f,x,y,w,d,h,c,t='#68676a',edge='#c2bdb6'):
 f.box(c,x,y,-.048,w,d,h+.048)
 roof(f,x,y,h,w+.078,d+.072,t,edge)
 return [(frame(f,x,y-d/2,0),w),(frame(f,x+w/2,y,pi/2),d),(frame(f,x,y+d/2,pi),w),(frame(f,x-w/2,y,-pi/2),d)]
def arcframe(f,x,y,r,t):return frame(f,x+cos(t)*r,y+sin(t)*r,t+pi/2)
def coping(f,p,h,c=C,d=.2,k=.227):
 for i,a in enumerate(p):
  g,L=edge(f.b,a,p[(i+1)%len(p)])
  g.box(c,0,0,h-.052,L+.055,d,k)
def runarc(f,x,y,r,a,b,n):
 dt=(b-a)/n
 for i in range(n):
  q=a+(i+.5)*dt;g=arcframe(f,x,y,r*cos(dt*.5),q)
  yield g,abs(2*r*sin(dt*.5)),i
# Off-road pedestrian spur. The pale path in the campus oblique view
# crosses behind the west ward and turns into the court north of the bays.
_CLINIC_DOOR=(-9.472,2.117)
def connect_clinic(nodes,edges,nid):
 f=F(2)
 road={n for i,j,fw,bw,k in edges if k=='w541662122' and (fw|bw)&1 for n in (i,j)}
 if not road:return
 prev=min(road,key=lambda i:dist(nodes[i],f.p(-71.51,15.95)[:2]))
 path=[(-65.3,16.159),(-58.7,15.91),(-52.1,15.663),(-45.5,15.415),
       (-38.9,15.166),(-32.3,14.918),(-25.7,14.671),(-20.4,14.315),
       (-16.98,12.264),(-15.42,8.616),(-13.89,5.102),_CLINIC_DOOR]
 for x,y in path:
  cur=nid(list(f.p(x,y)[:2]))
  edges.append([prev,cur,1,1,'clinic-court-estimate'])
  prev=cur

def _clinic_entry(f):
 # West face of the connecting wing, between corners 17 and 18.
 # The orthophoto shows the stair apron on the east side of the yellow X.
 return frame(f,-1.746,2.365,-pi/2-.02546)

def clinic(f):
 p=DB[2]['points']
 shell(f.b,orient(Polygon(p),1),'wall:#dcddd9',8.467,-.049,'#56565a')
 coping(f,p,8.448,ICE)
 for i,a in enumerate(p):
  if i==17:continue
  g,L=edge(f.b,a,p[(i+1)%len(p)])
  if L<2.4:continue
  if i==16:
   n=17
   for j in range(2):
    band(g,-5.46,-.023,1.01+j*4,45,2.83)
    g.box('#e5e4de',-5.42,-.503,3.928+j*4,45.424,1.106,.209)
    for k in range(n):g.box(ICE,(-5.46+(k-8)*2.761),-.576,.316+j*4,.211,1.15,3.702)
   continue
  cut=(i==15 and 3.672) or 0
  for z in [1.187,5.247]:
   n=max(1,round(L/3.972));row(g,L,z,n,min(L/n*.51,2.587),1.798,ICE)
  g.box('#c1c3be',0,-.014,.03,L,.077,.474)
  for z in [3.95,7.982]:g.box('#c5cbcd',0,-.063,z,L+.036,.149,.124)
 # A short central storey over the rounded rear; it is separate from the bed wing.
 sector(f,'#d6d6d4',-19,-5.754,.01,9.48,pi,2*pi,8.46,2.623,24)
 for g,L,j in runarc(f,-19,-5.754,9.48,pi,2*pi,24):
  if j%2:wall(g,0,0,8.922,1.066,1.432,2,1,AL)
 sector(f,'#5c5c60',-19,-5.754,.02,9.305,pi,2*pi,11.084,.078,24)
 block(f,1.563,10.957,8.812,9.736,11.904,'#dedfdb')
 # Inner elevation. In the photo the white rounded stair drum is on the left.
 g=_clinic_entry(f)
 g.box(ICE,0,-.025,.01,22.023,.672,9.415)
 # Campus photo 254. The round white lower landing projects beyond
 # the taller stair tower. Its low stone skirting returns around the bend.
 g.post('wall:#dfdfdb',-13.372,-2.765,-.017,5.719,3.693,36)
 g.post('#949a99',-13.372,-2.765,-.01,.563,3.712,36)
 g.post('#bfbfb7',-13.372,-2.765,5.677,.069,3.75,36)
 for z in [1.677,3.491,5.329]:
  sector(g,'#b9bcba',-13.372,-2.765,3.66,3.724,-pi*1.11,.51,z,.029,38)
 for r,L,j in runarc(g,-13.372,-2.765,3.711,-pi-.375,.25,16):
  if j in [8,9,10]:
   row(r,L,1.716,1,.537,1.736,ICE,False,div=1)
   for a in (-.163,0,.163):r.box('#838580',a,-.196,1.697,.019,.023,1.794)
 # The upper white return is recessed behind the ground-floor drum.
 g.box('wall:#e3e5e0',-10.281,-.34,5.626,9.86,3.42,6.055)
 g.box('wall:#e3e5e0',-10.697,-2.468,5.626,9.028,.836,6.055)
 sector(g,'wall:#e3e5e0',-6.183,-2.05,.012,.836,-pi/2,0,5.626,6.055,10)
 for z in [6.684,7.628,8.55,9.511,10.433,11.366]:
  g.panel('#bec2c0',-10.697,-2.896,z,9.028,.028)
  sector(g,'#bec2c0',-6.183,-2.05,.829,.844,-pi/2,0,z,.028,10)
 for x in [-14.174,-12.852,-11.571]:row(g,1.192,5.914,1,.432,1.131,ICE,False,x,-2.901,1)
 g.box('#63737c',-.729,-1.468,.06,20.409,2.907,9.493)
 wall(g,-.729,-2.935,.336,20.409,9.296,15,7,'#385564',.078)
 # The recessed section between drum and projecting glass has narrow
 # vertical folds behind the rail. Its mullions align with the main bays.
 for j in range(29):g.panel('#536865',-9.442+.116*j,-2.983,.682,.053,2.703)
 for x in [-9.537,-8.242,-6.946,-5.661]:
  g.box('#283a42',x,-3.049,.356,.052,.085,9.127)
 for z in [3.534,4.711,5.954,7.194,8.473]:
  g.box('#283a42',-7.711,-3.045,z,4.048,.061,.047)
 g.box('#627884',-.177,-3.804,3.754,11.407,2.064,5.879)
 # Eight bays, five rows, the lowest spandrels are shorter. The lettering
 # is offset to the left, entirely within the second row from the top.
 rows=[3.837,4.722,5.942,7.219,8.494,9.792]
 g.panel('#29383f',-.179,-4.857,rows[0],11.429,rows[-1]-rows[0])
 for i in range(8):
  x=-.179+(i-3.5)*11.429/8
  for j,tint in enumerate(('#537076','#395365','#496371','#607d8b','#849eaa')):
   g.panel('glass:'+tint,x,-4.871,rows[j]+.025,11.429/8-.025,rows[j+1]-rows[j]-.051)
 for i in range(9):g.box('#3e4e53',-.179+(i-4)*11.429/8,-4.905,3.83,.056,.097,5.967)
 for z in rows:g.box('#3d525a',-.179,-4.915,z-.031,11.437,.064,.062)
 for s in [-1,1]:
  wall(frame(g,s*5.725-.177,-3.886,s*pi/2),0,0,3.802,1.926,5.989,2,5,'#395164')
  g.box('#a2acaa',s*5.586-.179,-4.696,.57,.185,.192,3.351)
 # Two pairs of stainless steel doors, divided by tinted fixed glazing.
 for x in [-2.982,2.574]:
  door(g,x,-3.042,.586,2.238,2.609,'metal:#aaaaa0')
  for dx in (-1.189,1.189):
   g.box('metal:#928e81',x+dx,-3.176,.578,.179,.143,2.873)
  for z,h in [(.609,.093),(1.73,.123),(3.153,.304)]:
   g.box('metal:#a5a094',x,-3.211,z,2.339,.061,h)
  if x<0:
   for s in (-1,1):
    g.panel('glass:#355a74',x+s*.557,-3.163,.712,1.002,.96)
    g.panel('glass:#355a74',x+s*.557,-3.163,1.874,1.002,1.026)
    g.box('metal:#949990',x+s*.154,-3.262,1.922,.046,.039,.271)
 g.box('#657375',.032,-4.111,3.545,12.513,2.608,.234)
 g.box('#b7b6b1',.032,-5.39,3.694,12.541,.087,.072)
 shop_sign(g,'校医院','metal:#cfaa70','metal:#6e5332',-2.091,-5.052,7.477,3.828,.794,.194)
 rise(g,.792,-3.017,10.764,.588,4,.323,2.725)
 # The side return meets the top landing just left of the first door.
 # End the railing short of the curved wall and keep the path clear.
 corners=[(-10.143,-6.099,.073),(-4.571,-6.099,.586),
          (-4.571,-4.813,.586),(-10.143,-4.813,.073)]
 g.b.put('#b1ada8',[g.p(x,y,z if upper else .048)
                      for upper in (False,True) for x,y,z in corners],BOX)
 for v in [-6.046,-4.848]:
  for j in range(6):g.post(AL,-10.09+j*1.0994,v,.082+j*.1008,.989,.032,8)
  for z in [.35,.646,1.018]:trim(g,AL,(-10.09,v,z+.082),(-4.593,v,z+.586),.029)
 g.box('road:#a9a69e',-7.072,-3.946,.058,4.996,1.813,.522)
 rail(g,-7.051,-4.213,.579,4.934,.982,5,AL)
 f.box('road:#aaa599',-14.85,3.845,.003,21.5,20.91,.057)
 f.box('road:#aaa599',-10.307,17.372,.003,12.414,6.144,.057)
 floor(f,[(-69.644,14.182),(-25.6,12.504),(-25.6,14.3),(-16.514,14.3),
          (-16.514,16.672),(-25.6,16.835),(-69.755,18.434)],
       .06,.004,'road:#9d9c95','road:#b6b4ae')
def palm(f,x,y,h):
 # Two palms visible to the right of the access stairs, fronds split into narrow leaflets.
 for i in range(11):f.post('#71614a' if i%2 else '#68533b',x,y,i*h/11,h/11+.027,.178+.012*(i%3),9)
 for i in range(17):
  g=frame(f,x,y,i*2.4);w=1.835+.26*(i%4);t=.674+.152*(i%7)
  def q(a):return (w*a,0,h+t*sin(a*2.47)-a*a*1.291+i%3*.079)
  for j in range(8):
   u,v=j/8,(j+1)/8
   trim(g,'#627137',q(u),q(v),.021,4)
   for s in [-1,1]:
    a,_,b=q(v);d=.373*(1-.44*u)
    face(g,'leaf:'+['#285229','#485f27','#485823'][i%3],q(u),q(v),(a+.161,d*s,b-.471),(a+.027,d*s,b-.49))
def oldcentre(f):
 r=24.856;z=12.02
 # Exterior loop, cut away on the southeast quadrant directly under the square skylight.
 p=[(r*cos(.21+j*4.28/48),r*sin(.21+j*4.28/48)) for j in range(49)]+[(-5.431,5.189)]
 volume(f,p,z,-.053,'#e3e3de','#65646a')
 for g,L,j in runarc(f,0,0,r,.21,4.49,48):
  for t in [1.004,5.552]:
   row(g,L,t,1,1.292 if j%4!=1 else .77,2.57,'#c9cecb',False,div=1)
  g.box('#cad0cf',0,-.016,.055,L,.056,.358)
  for h in (4.188,8.731,10.092,11.839):g.panel('#b8bfbf',0,-.021,h,L,.033)
  g.box('#bac1bf',-L/2,-.031,.025,.023,.047,11.992)
  g.box('#d0d3d0',0,-.013,11.98,L+.022,.222,.159)
 for x,y,w,d in [(-17.63,15.68,8.132,6.881),(10.82,19.852,12.521,6.185),(-14.491,-19.183,6.795,8.857)]:
  f.box('#d1d2d0',x,y,0,w,d,11.816)
  roof(f,x,y,11.827,w,d)
 # Main lobby and open stair. Human eye approaches from due south, towards +y.
 g=frame(f,8.937,5.074,0)
 g.box('#b67d48',-.301,.196,-.018,28.331,.741,9.267)
 wall(g,0,-.186,.166,26.978,3.516,16,2)
 for x in [-1.457,.715,2.884]:door(g,x,-.32,.178,2.097,3.441,'#66836c')
 g.box('#bb925d',.203,-.426,3.769,26.833,.473,.987)
 g.box('#923735',.243,-.695,3.819,6.161,.114,.819)
 shop_sign(g,'学生服务中心',WHITE,None,.243,-.767,4.127,3.997,.444,0)
 shop_sign(g,'Student Service Center',WHITE,None,.243,-.767,3.861,3.964,.211,0)
 band(g,.02,-.225,5.582,26.34,2.182)
 g.box('#858881',-.035,-1.313,4.682,27.951,2.437,.406)
 rail(g,0,-2.509,5.057,27.445,1.068,21,'#618669')
 left=frame(f,-5.31,-9.463,pi/2)
 left.box('#ba804e',0,.29,.025,28.731,.826,9.382)
 wall(left,0,-.137,.189,27.961,4.012,16,2)
 band(left,0,-.146,5.233,27.546,2.611)
 left.box('#80827b',0,-.921,4.661,27.649,1.862,.387)
 rail(left,0,-1.826,5.009,27.664,1.042,19,'#60836c')
 for j in range(29):
  t=-8.681+.386*j;h=.175+j*.167
  f.box('#b3afa5',-3.252,t,h-.288,2.694,.417,.456)
  if j%2==0:
   for x in [-4.524,-1.991]:f.post('#64916c',x,t,h+.085,1.031,.029)
 for x in [-4.524,-1.991]:
  for dz in [.543,.778,1.152]:trim(f,'#5f875c',(x,-8.79,.175+dz),(x,2.424,5.004+dz),.037)
 f.box('road:#8d8880',28.72,-10.724,.038,12.62,27.86,.047)
 for s in [-1,1]:
  r=frame(f,29.392,-11.755,.846*s)
  r.box('#d5c17f',0,0,.087,14.809,.154,.009)
 f.box('road:#b5ada0',9.177,-9.664,.008,29.346,27.96,.139)
 # Approximately rectangular frame intersecting the circular arc.
 f.box('glass:#9ab5b1',8.993,-9.281,9.321,28.61,28.441,.121)
 for j in range(16):
  f.box('#73847e',-5.292+1.901*j,-9.281,9.052,.141,28.512,.332)
  f.box('#7c8886',8.99,-23.416+1.894*j,9.132,28.542,.127,.232)
 for x in (-5.431,-.06,11.575,21.74):f.box('#b2b7b3',x,-9.371,8.701,.259,28.58,.487)
 sector(f,'#cbd1d0',0,0,24.231,24.946,5.83,2*pi+.21,8.786,3.19,36)
 for g,L,j in runarc(f,0,0,24.969,5.83,2*pi+.21,10):
  g.box('#b0b8b7',L/2,-.028,8.766,.025,.049,3.186)
  g.panel('#b1b9bb',0,-.033,10.217,L,.023)
  if j in [0,3,6,9]:
   g.box('#d7d9d7',0,.392,-.03,1.443 if j>1 else .532,.95,8.938)
   for h in range(1,6):g.panel('#b4b8b7',0,-.11,1.408*h,1.454 if j>1 else .543,.019)
 for a in [(-5.491,-23.572,0,28.87),(23.004,-23.537,pi/2,27.904)]:
  x,y,o,w=a;g=frame(f,x,y,o);g.box('#cad0cf',w/2,0,8.819,w,.289,3.111)
  for j in range(15):
   g.panel('#abb4b2',w*j/15,-.152,8.814,.021,3.129)
  g.panel('#a9b0ae',w/2,-.155,10.36,w,.021)
 for x,y in [(-5.551,-23.438),(4.756,-23.457),(23.141,-23.463),(23.225,4.13),(23.173,-14.927)]:f.post('#d7d7d2',x,y,.027,9.003,.364,16)
 # Marker 238. The white letters follow the curved fascia. A single flat
 # sign would intersect the last part of the arc and hide the final words.
 class Fascia:
  b=f.b
  def p(self,x,y,z):
   a=-.219+x/24.969
   return f.p((24.969-y)*cos(a),(24.969-y)*sin(a),z)
 g=Fascia()
 for name,col,x,z,w,h in [('学服月牙','#dc6d3d',-3.123,9.643,1.218,1.381),
  ('学生服务中心','#f6f4eb',.999,10.383,5.546,.821),
  ('Student Service Center','#f5f0e3',1.003,9.666,5.547,.412)]:
  shop_sign(g,name,'enamel:'+col,'metal:#767572',x,-.178,z,w,h,.245)
 for x,y,h in [(25.871,-4.812,2.966),(26.055,-1.988,3.441)]:palm(f,x,y,h)
 for j in range(4):
  f.box('#d5d5d3',-9.777+j*3.922,12.881,12.031,2.091,2.266,1.082);f.post('#606460',-9.777+j*3.922,12.881,13.117,.051,.734,12)
def gilded(f,R,z,h,c='#ad7230',tip=True,n=48):
 # Hipped pyramidal tile roof. Curved cross-section and raised corners are modelled separately.
 for k in range(4):
  g=frame(f,0,0,k*pi/2)
  def p(s,v):
   t=1-v
   return (s*R*t,-R*t,z+h*(.531*v+.469*v*v*v+.161*t**3*abs(s)**4))
  for j in range(n):
   u=-1+2*j/n;v=u+2/n
   for l in range(7):
    a,b=l/7,(l+1)/7
    q=[p(u,a),p(v,a),p(v,b)]
    if l!=6:q.append(p(u,b))
    face(g,c if j%3 else '#9e6125',*q)
    if j>0:
     x,y,b0=p(u,a);X,Y,b1=p(u,b)
     trim(g,'#ce9042',(x,y,b0+.027),(X,Y,b1+.026),.043 if tip else .024,5)
   q=p(u,0);d=p(v,0)
   trim(g,'#563929',q,d,.173 if tip else .079,6)
   if tip:g.post('#b07a39',*q,.112,.077,7)
  for j in range(12):trim(g,'#d0984b',p(-1,j/12),p(-1,(j+1)/12),.151 if tip else .071)
  x,y,t=p(-1,0)
  trim(g,c,(x+.47,y+.47,t-.065),(x-.216,y-.216,t+.445),.105)
  for j in range(-7,8):
   u=j*.112
   x,y,t=p(u,0);g.box('#513724',x,.968*y,t-.241,.184,.952,.211)
   g.box('#6b362a',x,.846*y,z-.539,.182,.463,.518)
 if tip:
  f.post('#855021',0,0,z+h-.15,.979,.248,18)
  for i in range(3):f.post('#d59845',0,0,z+h+.16*i,.14,.383-.046*i,16)
  ball(f,'#d99846',0,0,z+h+1.019,.437,.433,.633,14)
def liuyuan(f):
 for w,d,z,h in [(23.49,24.047,-.05,12.528),(19.923,20.362,12.462,3.937),(17.284,17.675,16.387,4.436)]:
  f.box('wall:#e4dfd4',0,0,z,w,d,h)
  f.box('#7c6252',0,0,z+h-.137,w+.82,d+.82,.17)
  if z<16:
   for j in range(4):
    l=.227*j+.326
    f.box(['#c7bfb3','#e3dace','#dcd9ce','#e7e2d8'][j],0,0,z+h-.496+.119*j,w+2*l,d+2*l,.126)
  for k in range(4):
   g=frame(f,0,0,k*pi/2)
   L=w if k%2==0 else d
   g=frame(g,0,-.5*(d if k%2==0 else w),0)
   if z<0:
    for j in range(3):
     v=.987+j*3.78
     n=11
     for t in range(n):
      x=(t-5)*L/n
      if k==0 and (abs(t-5)<2 or (j==0 and abs(t-5)==2)):continue
      row(g,2.09,v,1,1.687,2.388 if j else 2.08,'#827b6e',False,x,0,3)
      g.box('#ebe8de',x-L/n*.5,-.132,v-.38,.277,.382,3.578)
     g.box('#d8d4ca',0,-.031,v+2.406,L+.039,.119,.14)
    for s in (-1,1):
     g.box('wall:#d5d0c3',5.868*s,-.381,0,.539,.946,11.796)
    if k==0:
     wall(g,0,0,4.175,5.811,6.948,7,4,'#67635f')
     g.box('#ae9c88',0,-.348,7.735,5.813,.593,.216)
     g.box('#716050',0,-.264,.021,7.581,.53,4.124)
     for u in [-1.019,1.019]:door(g,u,-.59,.694,1.982,2.813,'#6e3730')
     sign(g,0,-.749,3.504,2.189,.738,'留园','#d5b267','#443324')
     rise(g,0,0,6.679,.719,5,.32,2.837,'#a7a398')
     for s in [-1,1]:
      for v in (-.962,-3.383):
       g.post('#7c3123',3.169*s,v,.701,3.711,.22,16)
       g.post('#98918a',3.169*s,v,.619,.366,.321,16)
     g.box('#5d3926',0,-2.214,4.256,7.941,4.21,.28)
     for j in range(30):
      x=(j-14.5)*.264
      blade(g,'#a36b30',x,.262,-4.388,4.6+.286*(abs(x)/3.9)**4,-.411,5.875,.095)
      trim(g,'#b17d36',(x,-4.388,4.65+.286*(abs(x)/3.9)**4),(x,-.411,5.964),.055)
     g.box('#70421f',0,-.406,5.852,8.159,.178,.251)
   elif z<16:
    for x in (-L*.314,0,L*.314):
     row(g,L*.29,z+.412,1,L*.162,2.082,'#827b6e',True,x,0,5)
    for x in [-L*.485,-L*.216,L*.216,L*.485]:g.box('#dcd8cf',x,-.12,z,.442,.362,3.665)
   else:
    row(g,L*.93,z+.464,8,L*.093,2.87,'#716c62',False,0,0,4)
    for j in range(9):g.box('#e0dbd2',L*.93*(j-4)/8,-.185,z,.381,.478,4.066)
    for s in (-1,1):
     x=s*L*.405
     for j in range(-1,2):
      for v in range(5):
       q=x+.38*j;t=z+.867+.423*v
       for u in (-1,1):
        trim(g,'#e1dcd2',(q,-.204,t),(q+u*.201,-.204,t+.21),.042)
        trim(g,'#e1dcd2',(q+u*.201,-.204,t+.21),(q,-.204,t+.433),.042)
   if z>0:
    g.box('#8f4934',0,-1.148,z+.333,L+1.99,.108,.067)
    for j in range(31):g.box('#793726',(j-15)*(L+1.93)/30,-1.141,z,.075,.095,.53)
    for j in range(7):g.box('#783121',(j-3)*(L+1.89)/6,-1.131,z,.157,.167,.816)
    g.box('#783121',0,-1.142,z+.574,L+2.111,.143,.09)
 gilded(f,10.444,20.847,5.916,n=56)
 f.box('road:#c4bbaf',0,-18.886,.02,7.389,13.512,.056)
 for s in (-1,1):
  for j in range(4):
   x=s*(3.86+4.313*j)
   f.box('wall:#d7cabc',x,-24.896,-.041,.573,.587,2.321)
   f.box('#96856a',x,-24.896,2.287,.669,.671,.121)
   if j<3:
    for k in range(18):f.box('#413b35',x+s*(.332+.208*k),-24.866,.134,.036,.053,1.743)
    for z in [.133,1.518,1.786]:f.box('#463f39',x+s*2.158,-24.87,z,4.324,.08,.079)
def wingroof(f,x,y,z,w,d,h,c='#a24939',hip=False):
 g=frame(f,x,y,0)
 a=w/2;b=d/2;m=a-min(b,a-.11) if hip else a
 for s in (-1,1):
  face(g,c,(-s*a,-s*b,z),(s*a,-s*b,z),(s*m,0,z+h),(-s*m,0,z+h))
  if hip:face(g,c,(s*a,-s*b,z),(s*a,s*b,z),(s*m,0,z+h))
  else:face(g,'#dfd8c9',(s*a,-s*b,z),(s*a,s*b,z),(s*a,0,z+h))
  g.box('#cac0b5',0,s*b,z-.177,w+.131,.139,.204)
  for j in range(round(w/.478)):
   t=(j+.5)/round(w/.478)-.5
   trim(g,'#8b453b' if c.startswith('#a') else '#494647',(w*t,s*b,z),(2*m*t,0,z+h),.035,4)
 g.box(c,0,0,z+h-.035,2*m+.185,.221,.098)
def academic(f):
 # West crescent opens to a circular forecourt. South wing is curved, not solid.
 x=-17.568;y=10.737
 a=pi-.091;b=tau+.108;R=34.4
 sector(f,'wall:#c4875b',x,y,13.16,R,a,b,-.056,9.122,52)
 sector(f,'#515159',x,y,13.186,R+.1,a,b,9.061,.104,52)
 for r in (13.145,34.441):sector(f,'#9f694c',x,y,r-.111,r+.119,a,b,9.143,.358,47)
 for g,L,j in runarc(f,x,y,R,a,b,27):
  for z in (1.359,5.398):row(g,L,z,1,L*.793,2.232,'#694939',True,0,-.108,3)
  g.box('#daa989',0,-.118,4.238,L+.065,.261,.279)
  g.box('#bd8461',0,-.168,8.606,L+.069,.247,.347)
 for q,L,j in runarc(f,x,y,13.077,a,b,15):
  g=frame(q,0,0,pi)
  wall(g,0,-.094,.316,L-.124,3.562,3,2)
  wall(g,0,-.087,4.87,L-.097,3.412,3,2)
  g.box('#cf9870',0,-.174,4.013,L+.02,.338,.814)
  if 6<=j<=8:door(g,0,-.246,.33,2.533,3.237,'#57392e')
  if j%2==0:g.box(TAN,L/2,-.232,.031,.499,.548,8.537)
 for s in (-1,1):
  g=frame(f,x+s*23.8,y,pi)
  g.box(TAN,0,.429,-.06,21.642,5.866,9.295)
  g.box('#595354',0,.493,9.251,21.052,6.026,.209)
  for z in (1.074,5.097):row(g,20.464,z,5,2.74,2.338,M,True,0,-2.553)
 # The circular canopy of the entrance floats above radial columns.
 for u,v,r,R1,z,h,c in [(.114,pi-.06,10.531,11.546,6.99,2.213,TAN),(.114,pi-.06,10.392,11.659,9.137,.131,'#764533'),(1.109,2.065,10.334,11.911,6.238,4.176,TAN),(1.098,2.071,10.178,12.067,10.331,.232,'#704433')]:
  sector(f,c,x,y,r,R1,u,v,z,h,39)
 for i in [0,1,2,3,6,7,8,9]:
  t=.124+(pi-.196)*i/9
  f.post(TAN,x+10.874*cos(t),y+10.874*sin(t),.028,7.119,.408,20)
  f.post('#8e5d42',x+10.874*cos(t),y+10.874*sin(t),.026,.47,.457,20)
 for j,ch in enumerate('学术活动中心'):
  g=arcframe(f,x,y,11.951,pi/2+(j-2.5)*.123)
  g.label('#34241c',ch,-.11,-.072,7.934,.974)
 g=frame(f,x,y-12.554,pi)
 rise(g,0,0,9.971,.368,3,.31,3.837)
 g.box('glass:#849393',0,-2.064,4.038,8.611,4.126,.123)
 g.box(TAN,0,-4.221,3.898,8.693,.417,.681)
 for s in [-1,1]:g.post(TAN,s*3.711,-4.116,.361,3.707,.227)
 f.post('road:#c7bdb2',x,y,.001,.118,13.11,56)
 f.box('road:#998f87',x,y+13.671,.008,9.571,12.081,.12)
 block(f,6.487,3.237,18.93,26.641,13.015,TAN)
 block(f,7.482,3.582,7.61,8.133,16.856,TAN)
 # East accommodation block with a large red roof and a lower solar wing.
 for xx,yy,w,d,h,n in [(23.424,9.56,31.268,19.74,14.986,4),(45.222,16.333,22.37,12.462,11.964,3),(28.253,-3.041,42.431,11.035,11.836,3)]:
  for t,(g,L) in enumerate(block(f,xx,yy,w,d,h,TAN)):
   for j in range(n):
    row(g,L-.63,h*j/n+.964,round(L/3.686),1.842,2.154,M,True)
    g.box('#c79a79',0,-.029,h*j/n+.092,L,.161,.194)
 wingroof(f,23.412,9.554,15.11,32.332,20.637,2.757)
 for j in range(16):blade(f,'glass:#445266',14.494+2.161*j,2.012,-7.178,12.114,-3.283,13.562,.122)
def dazhi(f):
 # Six storeys, a lower pitched rear range and a shallow angled end bay.
 for j,(g,L) in enumerate(block(f,-4.647,.03,35.241,29.48,19.637,'wall:#eddcca')):
  for k in range(6):
   z=3.218*k
   if j in [0,2]:
    for n in range(9):
     u=(n-4)*3.791
     row(g,3.34,z+.795,1,2.495,1.892,WHITE,True,u)
     g.box('#efdfd0',u,-.361,z+.25,3.41,.833,.777)
     g.box('#f7eee7',u,-.767,z+.991,3.548,.172,.1)
     for t in range(6):g.box('#dad1c7',u+(.329*t-.933),-.734,z+1.032,.022,.03,.431)
     g.box('#b9b3ac',u,-.734,z+1.449,2.079,.039,.039)
     if n in (0,3,5,8):ac(g,u+1.146,-.492,z+1.023)
    if k==0 and j==2:
     door(g,0,-.851,.142,2.637,2.803)
     g.box('#b7b1aa',0,-1.716,3.059,5.968,2.047,.216)
   else:row(g,L-2,z+1.123,4,1.46,1.453)
   g.box('#f6f0e3',0,-.022,z+2.963,L,.123,.143)
 wingroof(f,-4.72,-4.493,19.751,35.833,20.83,3.285,'#ad5047',True)
 wingroof(f,-4.72,10.121,19.74,35.784,10.621,2.239,'#ad5047',True)
 for x in [-13.252,3.94]:
  f.box('#ecd9c7',x,1.019,20.582,5.867,5.281,2.678)
  wingroof(f,x,1.013,23.248,6.216,5.681,.924,'#ae5b4b',True)
 p=[(12.884,-14.511),(22.202,-5.879),(22.202,11.919),(12.874,14.287)]
 volume(f,p,14.141,-.063,'#ecdbcd','#b2574b')
 for i in range(3):
  g,L=edge(f.b,f.p(*p[i])[:2],f.p(*p[i+1])[:2])
  for j in range(4):row(g,L,1.01+3.368*j,3,2.194,1.971)
def admin(f):
 p=DB[47]['points'];m='wall:#995140'
 shell(f.b,orient(Polygon(p),1),m,15.111,-.058,'#55555b');coping(f,p,15.108,'#b3a397',.244,.457)
 for i,a in enumerate(p):
  g,L=edge(f.b,a,p[(i+1)%len(p)])
  if L<4:continue
  for z in [1.169,4.883,8.557,12.162]:
   if i in (1,3,5,8):
    n=round(L/3.6)
    band(g,0,0,z,L-.739,1.91)
    for j in range(n-1):
     x=L*((j+1)/n-.5)
     g.box(m,x,-.142,z-.208,.927,.429,2.395)
   else:row(g,L,z,max(1,round(L/4.884)),1.532,1.959)
  for h in [3.929,7.598,11.341,14.78]:g.box('#b98873',0,-.091,h,L,.203,.143)
 g=frame(f,1.678,5.843,pi)
 g.box('#77635c',0,.011,.026,5.77,.662,15.14)
 wall(g,0,-.367,.247,5.457,14.771,5,8)
 door(g,0,-.528,.442,3.157,3.112,'#6c6661')
 g.box('#c1b6aa',0,-1.462,3.649,7.378,3.142,.478)
 rise(g,0,-.293,7.569,.483,3,.323,2.71)
 for j in range(5):
  f.box('#d7d0c6',-10.218+j*2.094,1.828,15.138,1.845,2.144,1.178)
  f.post('#736f6f',-10.218+j*2.094,1.828,16.289,.067,.714)
 f.box(m,.264,-1.213,15.134,7.072,8.59,2.442)
 roof(f,.222,-1.23,17.573,7.116,8.623)
def southgarden(f):
 # White walled waterside galleries on the north shore of Nansu Garden.
 for x,y,w,d,n in [(-18.162,-.787,32.748,10.885,3),(7.721,-3.02,12.862,8.196,2),(26.776,2.854,23.19,9.038,3)]:
  for k,(g,L) in enumerate(block(f,x,y,w,d,n*3.432,'wall:#e7e3da','#535254','#e9e4d8')):
   for t in range(n):
    z=t*3.422
    if k in (0,2):
     row(g,L-.5,z+.562,round(L/3.682),2.249,2.279,'#5b3932',True)
     g.box('#f0ece5',0,-.658,z+.012,L+.051,1.482,.247)
     rail(g,0,-1.293,z+.247,L-.227,.936,round(L/.516),'#74493e')
     for j in range(round(L/3.69)+1):g.box('#e0ddd1',((j/round(L/3.69))-.5)*(L-.22),-1.282,z,.288,.304,3.481)
    else:
     if t>0:row(g,L,z+1.715,1,1.41,1.012,'#58413c')
   g.box('#4c4946',0,-.816,n*3.43-.196,L+.283,1.68,.209)
  wingroof(f,x,y,n*3.43,w+.64,d+3.3,2.718,'#515052')
 for a,b in [(-2.011,1.656),(14.001,16.031)]:
  f.box('#ede8e1',(a+b)*.5,-.6,-.026,b-a,3.169,3.221)
  wingroof(f,(a+b)*.5,-.6,3.234,b-a+.36,4.814,.836,'#53504d')
 # Shallow arched footbridge, offset to follow the mapped path through the lawn.
 for j in range(18):
  v=1.23+13.698*j/18;w=1.23+13.698*(j+1)/18
  a=.118+1.165*sin(pi*j/18);b=.118+1.165*sin(pi*(j+1)/18)
  blade(f,'#cec2ae',0,3.345,v,a,w,b,.26)
  for s in [-1,1]:
   if j%2==0:
    f.box('#d8c9b3',s*1.572,v,a-.089,.196,.194,.989)
    f.post(LIM,s*1.572,v,a+.896,.124,.127,8)
   trim(f,'#cec2af',(s*1.572,v,a+.785),(s*1.572,w,b+.785),.083)
   blade(f,'#c4b39c',s*1.572,.148,v,a+.407,w,b+.407,.454)
def shelter(f):
 # This tiny former booth is unresolved in the more recent imagery.
 f.box('#716967',0,0,.012,2.89,6.351,.21)
 f.box('#bbb3a9',0,0,.223,2.678,6.211,2.629)
 for u in [-1,1]:
  g=frame(f,1.34*u,0,u*pi/2)
  wall(g,0,-.014,.995,5.784,1.627,5,1,STEEL)
  f.box('#6d6d6b',u*1.356,0,.922,.22,6.36,.091)
  f.box('#57575b',0,u*3.076,.096,2.796,.24,2.697)
  row(frame(f,0,u*3.211,(pi if u>0 else 0)),2.25,.806,1,1.983,1.811)
 f.box('#66676a',0,0,2.808,3.249,6.692,.256)
def build(b,d):
 i=IDX[d['id']]
 {2:clinic,8:oldcentre,25:liuyuan,26:academic,27:dazhi,47:admin,49:southgarden,155:shelter}[i](F(i,b))
NAMES=data({8:'学生服务中心（文俊路）',26:'学术活动中心',47:'行政C楼',49:'南苏园 · 临水楼群'})
NOTES=data({2:'门诊位于内院东侧，入口朝西。校图斜摄影可见台阶正对黄色禁停框，停车位沿南翼排开。白色圆角、蓝灰色挑窗、金色院名、并列门和侧面扶手依校图近照复原。',8:'圆楼东南开口、双层走廊、外露楼梯、金属格架采光顶，参考校图与方块交大。',25:'留园的方形攒尖顶、上翘屋面、金色宝顶、两层退台与入口小檐按交大照片估建。',26:'参考学术活动中心弧形砖墙、环廊、内院题字和东侧红色坡顶，内外弧半径按航拍估计。',27:'航拍中可见红色屋面、双屋顶间、高低错落的东端。沿街开窗为比例估算。',47:'行政C楼北翼，按校图调整红砖带窗和楼层，南翼与 48 号楼体相连。',49:'南苏园临水白墙、灰瓦、木栏、廊柱与弧形小桥，参考校图 211 号照片。',155:'原图爱心亭位置。当前航拍与校园地图未能验证存续，仅按旧轮廓估建低矮亭体，未加店招。'})
LEVELS=data({2:2,8:2,25:5,26:4,27:6,47:4,49:3,155:1})
VIEWS=[
 shot(8,A[8],'文俊路 · 老学服',(41.801,-14.851,1.677),(17.522,-10.543,5.79),23),
 shot(8,A[8],'老学服 · 天井',(18.783,-19.067,1.69),(1.34,.107,4.027),22,'canopy8'),
 shot(2,A[2],'校医院 · 门诊',(-25.203,8.166,1.713),(-6.257,5.636,5.224),19),
 shot(25,A[25],'留园 · 攒尖顶',(15.274,-44.016,1.751),(-.19,-6.888,11.05),20),
 shot(25,A[25],'留园 · 门廊',(-5.26,-22.772,1.712),(-.454,-12.138,4.275),20,'liu10'),
 shot(26,A[26],'学术活动中心',(-18.66,40.567,1.74),(-17.157,12.383,5.544),23),
 shot(26,A[26],'学术中心 · 环廊',(-21.349,16.077,1.698),(-15.971,.579,3.964),21,'ring10'),
 shot(27,A[27],'大智居',(28.036,-41.585,1.681),(-2.861,-10.59,9.568),23),
 shot(47,A[47],'行政C楼',(-22.216,28.003,1.70),(1.081,3.529,6.877),23),
 shot(49,A[49],'南苏园 · 水岸',(-11.416,30.143,1.693),(-1.087,3.625,4.315),20)]
def circle(f,x,y,r):
 return [f.p(x+r*cos(i*pi/10),y+r*sin(i*pi/10))[:2] for i in range(20)]
def obstacles():
 return [rectangle(F(25),s*10.33,-24.898,13.13,.41) for s in (-1,1)]+[circle(F(8),x,y,.443) for x,y in [(-5.551,-23.438),(4.756,-23.457),(23.141,-23.463),(23.225,4.13),(23.173,-14.927)]]+[circle(_clinic_entry(F(2)),-13.372,-2.765,3.747)]+[circle(F(26),-17.568+10.874*cos(.124+(pi-.196)*i/9),10.737+10.874*sin(.124+(pi-.196)*i/9),.448) for i in [0,1,2,3,6,7,8,9]]
def attach(d):
 for b in d['buildings']:
  i=IDX.get(b['id'])
  if i not in A:continue
  f=F(i)
  if i==8:
   p=[(24.856*cos(.21+j*4.28/48),24.856*sin(.21+j*4.28/48)) for j in range(49)]+[(-5.431,5.189)]
   b['courtFootprints']=[[f.p(x,y)[:2] for x,y in p],rectangle(f,-3.252,-3.186,2.584,10.921)]
   b['walkDoor']=f.p(9.371,3.462)[:2]
  if i==26:
   p=[f.p(-17.568+r*cos(pi-.091+(pi+.199)*j/52),10.737+r*sin(pi-.091+(pi+.199)*j/52))[:2] for r,jj in [(34.36,range(53)),(13.16,range(52,-1,-1))] for j in jj]
   b['courtFootprints']=[p,rectangle(f,30.298,6.637,50.664,30.468),rectangle(f,6.487,3.237,18.93,26.641)]+[rectangle(f,-17.568+s*23.8,10.3,21.642,5.866) for s in (-1,1)]
   b['walkDoor']=f.p(-17.568,.36)[:2]
  if i==2:b['walkDoor']=f.p(*_CLINIC_DOOR)[:2]
  if i==25:b['walkDoor']=f.p(0,-16.713)[:2]
  if i==47:b['walkDoor']=f.p(1.701,8.217)[:2]
def adjust(poses):
 cleanup(poses,[(F(8),9.12,-10.181,30.12,33.12),(F(26),-17.568,14.11,26.715,34.783),(F(25),0,-17.54,7.725,12.894),(F(2),-14.59,3.87,21.94,20.963),(F(49),0,7.818,3.657,14.77)])
