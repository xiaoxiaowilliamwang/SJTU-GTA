"""Minhang commercial courts. Geometry measured in the local GIS frame.
Measured shop lettering is described in SHOPS12.md. No raster storefronts are embedded.
See DETAIL10.md for dated evidence and assumptions."""
from pathlib import Path
from math import *
import json
from buildings import Frame,shell
from shopletters12 import sign as shop_sign
from hall8 import frame,volume,sector
from gates9 import ball,trim
from food8 import edge,face,blade
from service10 import wall,band,panels
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
DB=json.load(open(Path(__file__).parent/'gis/campus.json'))['buildings']
def key(i):return DB[i]['id']
def data(d):return {key(i):v for i,v in d.items()}
STEEL='#363639';AL='#bfc0bd';BLACK='#24262a';WHITE='#f3f1e6';PINK='#db9f82';GL='glass:#37494f'
def origin(b,i,a=0):return Frame(b,DB[i]['position'][:2],a)
def shot(i,a,title,eye,target,lens=28,k=None):
 p=origin(None,i,a).p
 return (k or key(i),key(i),title,p(*eye),p(*target),lens)
def door(f,x,y,z,w=2.18,h=2.61,metal=STEEL,stripe=False):
 f.box(BLACK,x,y-.05,z,w+.112,.119,h+.087)
 for s in [-1,1]:
  f.panel(['glass:#26343b','glass:#30434c'][s>0],x+s*w/4,y-.114,z+.057,w*.5-.07,h-.13)
  for a in [0,.5]:f.box(metal,x+s*(a*(w-.07)+.018),y-.117,z,.04,.064,h)
  f.box(metal,x+s*.115,y-.205,z+.74,.03,.04,.71)
  for t in (.79,1.39):f.box(metal,x+s*.115,y-.154,z+t,.03,.118,.029)
 if stripe:f.panel('#b7372e',x,y-.156,z+1.095,w-.08,.08)
 f.box(AL,x,y-.124,z-.02,w+.1,.288,.027)
def rise(f,x,y,w,z,n=3,t=.35,d=.62,c='#ccc6bb'):
 for i in range(n):
  depth=d+t*(n-i-1);f.box(c,x,y-depth/2,z*i/n,w,depth,z/n)
  f.box('#918c85',x,y-depth-.004,z*(i+.77)/n,w,.016,.011)
def ac(f,x,y,z):
 f.box('#b9b9b6',x,y-.195,z,.92,.395,.625)
 f.panel('#898d8d',x-.083,y-.398,z+.045,.675,.528)
 for i in range(11):f.box(AL,x-.08,y-.413,z+.06+.046*i,.682,.044,.018)
 for s in [-.31,.31]:f.box(STEEL,x+s,y-.243,z-.042,.04,.48,.048)
def rail(f,x,y,z,L,h=.98,n=7,c=STEEL):
 for i in range(n+1):f.box(c,x+L*(i/n-.5),y,z,.043,.043,h)
 for t in (h*.25,h*.49,h*.72,h):f.box(c,x,y,z+t,L,.08 if t==h else .035,.064 if t==h else .025)
def awning(f,x,y,z,w,l=.87,h=.344,c='#963d44',scallop=False):
 face(f,c,(x-w/2,y,z+h),(x-w/2,y-l,z),(x+w/2,y-l,z),(x+w/2,y,z+h))
 for s in (-1,1):
  u=x+s*w/2
  if not scallop:face(f,c,(u,y,z+h),(u,y,z),(u,y-l,z))
  trim(f,STEEL,(u,y,z+h),(u,y-l,z),.018)
 f.box(c,x,y-l,z-.147,w,.027,.15)
 if scallop:
  n=round(w/.209)
  for i in range(n):
   u=x-w/2+i*w/n
   face(f,c,(u,y-l,z-.145),(u+w/n*.25,y-l,z-.178),(u+w/n*.75,y-l,z-.178),(u+w/n,y-l,z-.145))
def roof(f,x,y,z,w,d,col='#606163',edge='#aaa9a5',height=.21):
 f.box(col,x,y,z,w,d,.046)
 for i in [-1,1]:
  f.box(edge,x+i*(w/2-.065),y,z,.136,d,height)
  f.box(edge,x,y+i*(d/2-.065),z,w,.136,height)
def sign(f,x,y,z,w,h,s,front,back,scale=.72):
 f.box(back,x,y-.056,z,w,.113,h)
 sz=min(w/(len(s)*1.138),h*scale);f.label(front,s,x,y-.118,z+(h-sz)/2,sz)
def gear(f,x,y,r):
 for j in range(60):
  a=tau*j/60
  frame(f,x,y,a).box('#e3dfce',0,r+.038,.101,.097,.183,.006)
 sector(f,'#eee9d8',x,y,r-.14,r,0,tau,.101,.01,72)
def roundwindow(f,x,z):
 for i in range(24):
  a=tau*i/24;u=a+tau/24
  for r,c,y in [(.428,'#d1d5cb',-.077),(.401,'#97b4c0',-.079)]:
   face(f,c,(x,y,z),(x+r*cos(a),y,z+r*sin(a)),(x+r*cos(u),y,z+r*sin(u)))
 for i in range(7):f.panel('#dee4dd',x+(i-3)*.079,-.082,z-.137,.055,.109+(i*3%7)*.034)
def hallo(f):
 f.box('#e5bd7b',0,0,-.061,32.2,24.83,5.46)
 roof(f,0,0,5.4,32.24,24.86,'#50565f','#c4b087')
 for r,w in [(frame(f,0,12.415,pi),32.19),(frame(f,-16.1,0,-pi/2),24.78),(frame(f,16.1,0,pi/2),24.78)]:
  r.box('#c0a88d',0,-.018,-.03,w,.055,.76)
  for j in range(round(w/4)):band(r,(j+.5-round(w/4)/2)*w/round(w/4),0,1.12,2.79,1.86)
 f=frame(f,-8.75,-12.425,0)
 f.box('#c4ab8e',8.75,-.021,-.029,32.16,.079,.86)
 f.box('#efd092',8.75,-.117,3.904,32.55,.45,1.536)
 f.box('#ac8d61',8.75,-.156,3.851,32.6,.49,.065)
 f.box(AL,8.75,-.13,5.419,32.48,.431,.044)
 for x in (-4.91,4.89,9.71,14.56,19.39):
  f.box('#4a3930',x,-.049,.829,4.35,.139,2.96)
  for s in [-1,1]:
   f.panel('glass:#28343b',x+s*1.055,-.124,.949,2.015,2.728)
   roundwindow(frame(f,x+s*1.055,-.05,0),0,2.169)
  f.box('#8b8073',x,-.122,.812,4.38,.19,.128)
 for s in [-1,1]:
  x=2.257*s;f.box('#837965',x,-.047,1.16,1.02,.149,1.808)
  f.box('#b7afa2',x,-.114,1.187,.988,.046,1.757)
  f.panel('#a43628',x,-.145,1.237,.904,1.65)
  shop_sign(f,'哈乐餐厅','#ffedce',None,x,-.161,1.49,.31,1.228,0)
  for j in range(3):f.panel(['#b65746','#8f201c','#f6af60'][j],x+.19*j-.19,-.154,1.337,.147,.052)
  for u in [.55,1.29]:f.panel(GL,u*s,-.113,.32,.759,2.424)
 f.box('#26292a',0,-.029,.265,3.25,.123,2.57)
 door(f,0,-.049,.282,1.908,2.525,'#887763')
 for s in (-1,1):
  for x in (.464,1.393):f.box('#a0907d',x*s,-.139,.303,.036,.062,2.404)
  f.box('#bab2a3',s*.816,-.231,.757,.034,.048,1.25)
 f.box('#554741',0,-.103,2.854,3.23,.19,.885)
 f.box('#e2d3b9',0,-.146,2.895,3.166,.125,.793)
 # The small red disc is offset to the left of the English wordmark in marker 12.
 shop_sign(f,'Hallo House白边','#efe6d5',None,.563,-.236,3.093,1.926,.362,0)
 shop_sign(f,'Hallo House','#842726',None,.563,-.245,3.111,1.891,.326,0)
 for i in range(24):
  a=tau*i/24;t=tau*(i+1)/24
  face(f,'#b3322a',(-1.264,-.225,3.291),(-1.264+.222*cos(a),-.225,3.291+.222*sin(a)),(-1.264+.222*cos(t),-.225,3.291+.222*sin(t)))
 shop_sign(f,'可口可乐','#efe0c4',None,-1.263,-.235,3.213,.334,.122,0)
 for j in range(4):f.box('#e5ceb1',0,-.162,2.932+.216*j,3.17,.12,.012)
 f.label('#cab78a','简约中西式快餐',-5.286,-.149,3.285,.186,1.296)
 for i in (0,1):
  d=1.56-.311*i;z=.103+i*.118
  f.box('#ce835e',0,-d/2,z,4.847,d,.117)
  for s in (-1,1):
   sector(f,'#d98d62',s*2.421,-d/2,.001,d/2,(s-1)*pi/2-pi/2,(s-1)*pi/2+pi/2,z,.117,18)
  for j in range(-9,10):f.box('#b37356',j*.244,-d/2,z+.116,.009,d,.003)
 for x in (-7.37,24.68):
  f.post('#bfbdb2',x,-.24,.097,3.72,.096);f.post('#645b4b',x,-.24,.015,.24,.122)
 f.box('road:#8d8880',-2.74,-5.54,.032,18.08,11.01,.063)
 gear(f,-2.72,-6.487,1.48);gear(f,-8.963,-3.81,1.22)
 f.box('road:#918e88',11.19,-3.08,.034,12.4,6.064,.059)
 f.box('road:#918e88',17.346,-3.089,.032,10.007,6.141,.05)
 f.box('#bfc1b4',-10.468,-.721,.036,6.34,.104,.066)
 for r,R,z,c in [(9.051,10.158,.098,'#d5d0bf'),(9.101,10.095,.107,'#46658a')]:
  sector(f,c,-7.92,-11.2,r,R,.28,1.37,z,.008,42)
def westmart(f):
 f.box('#dcc693',0,0,-.044,10.68,25.02,5.35)
 roof(f,0,0,5.31,10.82,25.12,'#242937')
 g=frame(f,5.34,0,pi/2)
 # Paved shop edge and bicycle strip, not a lawn. Width limited by the service road.
 g.box('road:#99928a',.011,-4.59,.017,26.4,9.18,.058)
 g.box('road:#7c7e7c',.014,-7.202,.041,26.304,3.447,.037)
 g.box('#d3cec2',.014,-5.453,.075,26.372,.083,.009)
 for u in (-9.216,-3.716,2.844,8.994):
  g.box('#5d5545',u,-2.297,.075,1.047,1.188,.022)
  for t in (-1,1):
   g.box('#b0aa9c',u+t*.56,-2.297,.081,.076,1.299,.033)
   g.box('#aaa598',u,-2.297+t*.614,.08,1.183,.073,.031)
 # Marker 32. Repeated Sprite transfers along the narrow green valance.
 for i in range(7):
  for q in (-1,0,1):
   u=(i-3)*3.571+q*1.046
   shop_sign(g,'绿篷白标','#f3f1e3',None,u,-1.203,3.187,.229,.118,0)
   shop_sign(g,'绿篷柠檬','#d3ce60',None,u+.012,-1.203,3.299,.061,.048,0)
 for r,l in ((g,25),(frame(f,0,-12.51,0),10.69),(frame(f,0,12.51,pi),10.69)):
  r.box('wall:#b18376',0,-.016,0,l,.09,3.394)
  for i in range(round(l/3.58)):
   u=(i+.5-round(l/3.58)/2)*l/round(l/3.58)
   wall(r,u,-.076,.676,2.897,2.515,2,1)
   r.box('#256569',u,-.609,3.163,3.471,1.16,.209)
   r.box('#95a498',u,-.647,3.365,3.488,1.174,.055)
   for s in (-1,1):trim(r,STEEL,(u+s*1.4,-.08,2.925),(u+s*1.4,-1.089,3.184),.033)
  r.box('#e7dfa8',0,-.053,5.18,l,.129,.11)
 door(g,0,-.119,.085,2.887,3.09,'#756865',True)
 g.box('#dcd4c8',0,-.106,3.53,14.692,.22,1.583)
 g.panel('#027378',-.458,-.227,3.579,10.17,1.491)
 for i in (-1,1):g.panel('#b7363c',6.374*i,-.23,3.579,1.824,1.491)
 for i in range(4):
  if not i:shop_sign(g,'教育超市标','#77b595',None,-4.432,-.267,3.724,1.037,1.121,0)
  g.panel(('#329555','#49914a','#5eac6b','#137267')[i],4.213+.36*i,-.254,3.61+(i%3)*.475,.367,.471)
 shop_sign(g,'上海教育超市',WHITE,None,-.975,-.274,4.029,5.364,.831,0)
 shop_sign(g,'交大二店',WHITE,None,2.931,-.274,3.974,1.453,.327,0)
 shop_sign(g,'Shanghai School Supply Supermarket',WHITE,None,-.969,-.274,3.664,5.218,.231,0)
 shop_sign(g,'可口可乐','#f9ead6',None,-6.374,-.267,4.002,1.675,.602,0)
 shop_sign(g,'瓶影','#f9ead6',None,6.374,-.253,3.81,.322,1.084,0)
 for i in range(3):
  x=-9.21+.906*i
  g.box('#aa3533',x,-.487,.063,.901,.801,2.039)
  g.panel(GL,x,-.894,.292,.768,1.435)
  for j in range(4):g.box('#ddddd3',x,-.907,.441+j*.302,.736,.046,.032)
def eastmart(f):
 pts=[(-7.09,9.79),(-7.09,-8.48),(7.93,-8.47),(8.05,3.82),(6.15,3.83),(5.79,7.29),(1.35,7.54),(1.43,9.64)]
 volume(f,pts,4.306,-.046,'#efd3b3','#6b6763')
 for u in [-3.41,3.476]:
  for v in [-4.34,2.902]:
   for i in range(4):
    g=frame(f,u,v,i*pi/2)
    face(g,'#c57166',(-2.073,-2.073,4.505),(2.073,-2.073,4.505),(1.706,-1.706,4.78),(-1.706,-1.706,4.78))
    g.box('#c3b398',0,-2.078,4.318,4.246,.134,.193)
   f.box('#994933',u,v,4.751,3.429,3.457,.055)
 g=frame(f,0,-8.484,0)
 g.box('road:#bfb5a8',.22,-3.542,.007,18.444,7.118,.048)
 g.box('road:#b8afa2',-.44,-7.47,.009,19.379,1.067,.046)
 g.box('#ada492',.211,-3.942,.053,18.436,.121,.016)
 for x in (-7.91,-4.13,-.34,3.437,7.22):g.box('#928779',x,-2.138,.053,.016,4.061,.005)
 for i in (0,1):
  x=1.243+i*.51
  g.post('#646667',x,-.73,.032,1.23,.034)
  g.box('#d4a347',x,-.709,1.322,.439,.463,.882)
  g.box('#997442',x,-.945,1.426,.297,.035,.664)
  g.box('#edbe5b',x,-.723,2.172,.474,.486,.093)
 g.box('#247b56',.658,-.626,.065,.54,.471,.887)
 g.box('#44885a',.658,-.626,.928,.596,.502,.087)
 for i in (0,1):
  g.post('#252c25',.658+(-.183+i*.366),-.772,.042,.072,.062)
 for x in (-4.05,-.112,3.812):
  # Marker 36 shows the white script on the right end panel of each awning.
  side=frame(g,x+1.63,-.549,pi/2)
  side.panel('#b84244',0,-.003,3.096,.938,.151)
  shop_sign(side,'红篷标','#f9ecdd',None,.074,-.012,3.124,.679,.186,0)
 g.box('#b5ab98',.38,-.033,.011,14.986,.087,.493)
 for x in [-4.05,-.112,3.812]:
  if x<1:
   door(g,x,0,.497,2.831,2.779,AL,True)
   rise(g,x,0,3.353,.478)
  else:
   g.box(AL,x,-.083,1.026,2.83,.173,2.3);g.panel('#9c3238',x,-.177,1.086,2.703,2.129)
   g.label('#f8d09b','教育超市',x,-.183,2.17,.342)
  awning(g,x,-.081,3.241,3.253,.936,.364,'#b34b48')
 g.box('#f2f0e4',.34,-.184,3.664,14.883,.381,1.81)
 for z,c in [(3.724,'#1a8354'),(5.365,'#e6b248')]:g.box(c,.34,-.384,z,14.882,.074,.089)
 # Marker 36. Keep the supplier emblem separate from the calligraphic title.
 for name,col,x,z,w,h in [('可口可乐','#a42f32',-6.073,4.178,1.942,.62),
  ('教育超市标','#63a531',-4.478,4.095,.807,1.012),('上海教育超市','#008455',-1.526,4.294,4.511,.839),
  ('交大闵行校区','#228555',1.909,4.597,1.927,.32),('NO.26','#228555',1.909,4.107,.914,.232),
  ('移动蓝','#1166af',3.761,4.092,1.03,.978),('中国移动','#125aa7',5.816,4.544,2.412,.495),
  ('China Mobile','#125aa7',5.821,4.147,2.418,.311)]:
  shop_sign(g,name,'enamel:'+col,'metal:#A6A79E',x,-.419,z,w,h,.054)
 shop_sign(g,'移动绿','enamel:#85bd36','metal:#a6a79e',3.762,-.426,4.392,.982,.366,.055)
 shop_sign(g,'Shanghai School Supply Supermarket','#19845e',None,-1.523,-.393,4.017,4.362,.183,0)
 for x in [-5.983,-2.874]:
  r=frame(f,7.986,x,pi/2)
  wall(r,0,0,.65,2.32,2.789,2,2,AL)
  for z in [.119,.816]:ac(r,-1.234,0,z)
 for r,l in [(frame(f,-7.09,.68,-pi/2),18.1),(frame(f,-2.854,9.722,pi),8.44)]:
  for j in range(round(l/3.637)):band(r,((j+.5)/round(l/3.637)-.5)*l,-.091,1.012,2.155,2.309)
def planter(f,x,y,z=.07):
 f.post('#353536',x,y,z,.442,.285,14)
 f.post('#464343',x,y,z+.418,.062,.332,14)
 f.post('#433023',x,y,z+.478,.015,.305,14)
 f.post('#5d4b34',x,y,z+.493,.285,.117,9)
 for i in range(13):
  a=i*2.4
  g=frame(f,x,y,a);h=z+.99+i%4*.101;v=.762-.06*(i%5)
  for s in (-1,1):
   face(g,['#374f17','#566829','#395023'][i%3],(0,0,z+.689),(v*.51,.089*s,h-.139),(v,0,h-.176),(v*.49,0,h-.115))
def bistro(f,x,y):
 f.box('#525050',x,y,.805,1.554,.807,.058)
 for s in (-1,1):
  for k in (-1,1):f.box(STEEL,x+s*.624,y+k*.33,.065,.052,.052,.754)
 for s in (-1,1):
  for k in (-1,1):
   u=x+s*.445;v=y+k*.84
   a=frame(f,u,v,(0 if k==1 else pi)+s*.061)
   a.box(STEEL,0,0,.501,.45,.428,.041)
   for j in (-1,1):
    for l in (-1,1):a.box(BLACK,j*.193,l*.195,.065,.028,.029,.456)
    a.box(BLACK,.213*j,.212,.462,.024,.028,.511)
   for i in range(5):a.box('#393c3a',0,.219,.632+i*.07,.455,.034,.058)
def shade(f,x,y):
 c='#5e2635';f.box('#776f67',x,y,.073,.696,.682,.158)
 f.post('#4d4a49',x,y,.231,2.717,.037)
 trim(f,BLACK,(x,y,2.9),(x+.387,y,2.867),.042)
 n=16
 for i in range(n):
  p=[]
  for j in [i,i+1]:
   a=tau*j/n
   for z,r in [(.82+.19*(j%2),.228),(1.532,.132),(2.456,.184),(2.741,.25),(2.908,.057)]:
    p.append((x+.468+(r+.045*(j%2))*cos(a),y+(r+.045*(j%2))*sin(a),z))
  for k in range(4):face(f,c if i%2 else '#723843',p[k],p[k+5],p[k+6],p[k+1])
 f.post('#592d34',x+.468,y,1.492,.071,.178,16)
def lawson(g,w):
 from shopletters12 import sign
 # The first section is a white-bordered, three-row blue checkerboard.
 # Silver breaks between the real panels are visible from the side walk.
 n=max(1,round(w/8))
 g.box('#eaecea',0,-.239,3.064,w,.216,1.074)
 for z in (3.11,4.00):g.box('enamel:#275aaf',0,-.354,z,w,.027,.079)
 cols=max(18,round(w/.266))
 colors=('#103369','#14358f','#0e4a9e','#1a2a6e','#15235b','#0d428e')
 for j in range(cols):
  x=(j+.5-cols/2)*w/cols
  for k in range(3):
   m=colors[(j*j+2*j+k*3+j//4+(j*k)%5)%len(colors)]
   g.panel(m,x,-.352,3.222+k*.245,w/cols,.245)
 for j in range(n):
  u=(j+.5-n/2)*w/n
  for t in (-1,1):
   g.box('metal:#bdc4cb',u+t*1.48,-.364,3.09,.016,.029,1.012)
  for title,x,z,span,h in [('LAWSON',-.185,3.374,2.51,.445),('罗森',1.252,3.395,.186,.409),('便利店',2.024,3.385,.586,.191)]:
   sign(g,title,'enamel:#f2f0e7','metal:#89949a',u+x,-.419,z,span,h,.079)


def magnolia(f):
 pts=[(-23.59,19.95),(-23.59,-9.49),(-16.84,-9.49),(-16.84,-20.05),(22.34,-20.05),(22.34,9.49),(27.61,9.49),(27.61,15.57),(4.69,15.57),(4.69,19.95)]
 import retail10
 volume(f,pts,9.648,4.235,'#bf7856','#5d5b5d')
 volume(f,pts[:5]+[(22.34,4.183),(16.82,4.183),(16.82,15.57)]+pts[8:],4.235,-.041,'#bb724f','#a9a89e')
 f.box('#6b6d6e',21.948,12.531,4.214,11.282,6.096,.075)
 retail10.shop(f,lawson)
 for i,p in enumerate(pts):
  g,l=edge(f.b,f.p(*p)[:2],f.p(*pts[(i+1)%len(pts)])[:2])
  g.box('#8e8682',0,0,9.591,l+.02,.182,.173)
  for j in range(5):g.panel('#995338',0,-.019,7.91+.339*j,l,.018)
  for j in range(1,round(l/1.3)):g.panel('#9e674f',j*1.3-l/2,-.023,7.646,.017,1.967)
  if i!=0:
   g.box('#cdc8bf',0,-.135,4.087,l,.31,.614)
   wall(g,0,-.02,4.787,l-.34,2.891,max(2,round(l/1.52)),3)
   if i in (5,6):continue
   if i==7:
    t=frame(f,10.742,15.558,pi)
    wall(t,0,0,.108,11.739,3.764,10,2)
    continue
   if i==4:
    r=frame(f,22.34,-13.81,pi/2)
    wall(r,0,0,.108,12.51,3.979,10,2)
    continue
   g.box('#4a494a',0,-.077,.003,l,.149,4.139)
   wall(g,0,-.169,.109,l-.275,3.436,max(2,round(l/1.43)),2)
   if i==3:
    for j in range(10):g.box('#d7d5ce',0,-.274,4.697+.286*j,l,.231,.12)
    for j in range(11):g.box('#434447',3.586*(j-5),-.514,.041,.179,.221,4.1)
   continue
  g.box(BLACK,0,-.154,.081,l,.329,4.355)
  g.box('#36363d',0,-.188,3.146,l,.462,1.319)
  g.box('#424047',0,-.184,4.422,l,.604,.208)
  wall(g,0,-.115,4.616,l-.257,3.036,25,3,BLACK,.14,True)
  g.box('#363639',0,-.175,7.632,l,.432,.115)
  for j in range(10):
   x=(j-4.5)*2.91
   wall(g,x,-.344,.078,2.572,3.118,3,1)
   if j in [1,3,5,7,9]:door(g,x,-.383,.089,1.805,2.838,STEEL,True)
   else:g.panel('#9b2c28',x,-.412,1.148,2.551,.077)
   g.box(STEEL,x-1.452,-.306,.072,.273,.486,3.184)
   awning(g,x,-.385,3.073,2.779,.915,.306,'#ad5154',True)
   shop_sign(g,'玉兰苑',WHITE,None,x+.496,-1.323,2.953,.541,.087,0)
  for j in range(29):g.box('#242427',.991*(j-14),-.417,3.172,.023,.025,1.279)
  for j,title in enumerate(['串府','饼家','餐堡','巴比']):
   u=-10.161+2.91*j
   shop_sign(g,title,'enamel:#f4f2ed','metal:#646369',u,-.524,3.577,1.148,.514,.11)
   g.box(['#ba3833','#a4b654','#e2b03d','#c8c7be'][j],u-1.021,-.451,3.663,.378,.068,.519)
   if j<3:
    shop_sign(g,title+'小牌','#362e2a',None,u-1.021,-.493,3.789,.229,.323,0)
    shop_sign(g,'交大后发',WHITE,None,u+.344,-.476,3.402,.626,.139,0)
   else:
    shop_sign(g,'圆盘','#e9e7e9','#88878c',u-1.021,-.514,3.705,.409,.41,.041)
    shop_sign(g,'巴比','#b3372f',None,u-1.021,-.526,3.856,.327,.104,0)
  g.box('road:#b4b2aa',0,-4.012,.022,29.36,8.022,.051)
  for j in range(24):
   u=j*1.2-13.94
   for k in range(6):
    g.box(['#a7a49f','#c0bfb8','#868584','#c6c2b9','#cac5bc'][(j*2+k+j//3)%5],u-k%2*.427,-1.48-k*1.097,.073,.79,.374,.005)
  for j in range(7):
   x=(j-3)*3.596
   bistro(g,x,-3.687);shade(g,x+.376,-5.4)
  for x,y in [(-12.79,-1.3),(-12.69,-3.28),(-12.647,-5.304),(-12.59,-6.95),(12.675,-1.886),(12.61,-4.323),(12.581,-6.58)]:planter(g,x,y)
  for j in range(8):
   v=frame(f,-14.64,10.65-1.842*j,-pi/2)
   v.box('#a5a39d',0,0,9.681,1.559,1.976,1.123);v.post(STEEL,0,0,10.785,.081,.605,12)
 f.box('road:#aaaca8',25.932,-6.071,.021,7.471,31.162,.051)
 for j in range(21):f.box('#93938f',25.932,-20.22+j*1.378,.072,7.522,.022,.007)
 for x,y,w,d in [(-10.53,1.77,1,30.847),(6.429,-7.36,1.306,16.9),(2.59,2.45,26.967,.942)]:
  f.box('#aaaba7',x,y,9.683,w,d,.596)
BED=[(-32.31,5.499,4.447,2.73),(-24.68,5.412,8.018,2.612),(-13.019,5.5,10.151,2.76),(.689,5.479,13.127,2.625),(14.907,5.39,8.717,2.9),(-32.52,-1.345,5.112,2.751),(-20.221,-1.287,13.64,2.663),(-5.187,-1.443,11.233,2.746),(12.241,-1.394,9.42,2.614)]
def zijin(f):
 # Offset western arms, glazed atrium and a transverse two-storey block to the east.
 B='#5a4740';K='#2f2927'
 for x1,x2,y1,y2,h in [(-38.82,-5.94,9.31,18.57,5.106),(4.118,12.12,9.31,18.57,5.48),(-38.848,12.09,-17.057,-5.081,5.39),(12.115,34.189,-17.053,18.57,9.528)]:
  w=x2-x1;d=y2-y1;x=x1+w/2;y=y1+d/2
  f.box('#d9d5cd',x,y,-.04,w,d,h+.04)
  roof(f,x,y,h,w+.26,d+.26,'#64636a','#ac8170')
  for g,L in [(frame(f,x,y1,0),w),(frame(f,x,y2,pi),w),(frame(f,x1,y,-pi/2),d),(frame(f,x2,y,pi/2),d)]:
   if h>6 and abs(g.a-f.a+pi/2)<.01:continue
   if (x2==12.09 or x2==12.12) and abs(g.a-f.a-pi/2)<.01:continue
   floors=1+(h>6)
   for j in range(floors):
    z=j*h/floors;ht=h/floors
    wall(g,0,0,z+.123,L-.23,ht-.689,round(L/1.598),1,K,.085)
    g.box(K,0,-.067,z+ht-1.487,L,.075,.064)
    g.box(B,0,-.074,z+ht-.639,L+.094,.221,.611)
    for p in range(round(L/1.917)):
     g.panel('#41312a',((p+1)/round(L/1.917)-.5)*L,-.19,z+ht-.606,.018,.563)
    if L>12:
     for k in range(round(L/12)):
      u=((k+.5)/round(L/12)-.5)*L
      if not j:
       door(g,u,-.123,.125,2.454,2.943,K)
       g.box('glass:#839296',u,-.886,3.309,3.48,1.87,.061)
       for s in [-1,1]:g.box(B,u+s*1.507,-.865,3.252,.11,1.876,.092)
      elif k%2==0:g.box(B,u,-.245,z+.258,3.679,.613,.116)
 # Recessed upper gallery facing the pedestrian street. The lower central passage stays open.
 f.box('#dad3c9',10.332,2.096,4.15,3.587,14.473,5.38)
 r=frame(f,8.54,2.11,-pi/2)
 wall(r,0,0,4.738,14.001,4.218,10,2,K)
 for dz in [4.141,8.841]:r.box(B,0,-.165,dz,14.398,.42,.658)
 for x in [-6.831,-4.351,4.121,6.773]:r.box('#d5d2ce',x,-.036,.046,.402,.448,4.161)
 r=frame(f,12.11,2.11,-pi/2)
 wall(r,0,0,.129,14.26,4.007,10,2,K);door(r,0,-.116,.125,2.73,3.21)
 f.box('road:#d8cfc0',-17.91,2.11,.023,61.04,14.461,.08)
 for j in range(55):
  x=-47.64+1.086*j
  f.box('#c1b8ab',x,2.1,.103,.015,14.2,.006)
  for k in range(3):
   f.box(['#c9c2b4','#ded7c9','#ded6ca'][(k+j)%3],x+.53,-4.842+((j*13+5*k)%25)*.546,.106,1.055,.516,.004)
 for y in (-3.452,.727,3.594,7.67):f.box('#9c958a',-17.82,y,.109,60.21,.29,.006)
 for x in [-39.581,-29.872,-18.874,-7.262,7.973]:f.box('#999487',x,2.102,.11,.329,14.265,.007)
 for j,(x,y,w,d) in enumerate(BED):
  f.box('#c5b8a5',x,y,.109,w,d,.147)
  f.box('grass:#788a45',x,y,.248,w-.295,d-.316,.077)
  if j%3!=0:
   f.box('leaf:#50652d',x,y,.302,w-.528,d-.532,.315)
   for k in range(int(w/.7)):
    ball(f,'leaf:#536a31',x-w/2+.65+k*(w-1.2)/(int(w/.7)-1),y,.608,.576,.923,.288,6)
  for s in ((-.262,.262) if w>8 else (0,)):
   u=x+s*w-.19
   sapling(f,u,y,j)
  u=x-w*.5+.447
  f.box(BLACK,u,y,.26,.231,.239,3.341)
  f.box('light:#f6efdc',u,y,1.596,.248,.244,1.92)
  for s in [-1,1]:
   for t in [-1,1]:f.box(BLACK,u+s*.122,y+t*.122,1.53,.032,.035,2.054)
 for i in range(5):
  x=-39.522;y=2.106+(i-2)*2.911
  for z,h,r in [(.107,.094,.221),(.184,.256,.142),(.421,.086,.268),(.502,.119,.377),(.606,.068,.426)]:f.post('#ccbca8',x,y,z,h,r,16)
  for j in range(7):ball(f,'leaf:#b22937',x+.19*cos(j*2.4),y+.19*sin(j*2.4),.728+.079*(j%2),.182,.153,.15,6)
 f.box(BLACK,-39.571,6.827,.119,.399,.396,.07)
 for j in range(6):f.post('#b22838' if j%2 else '#eeece4',-39.559,6.823,.185+j*.093,.094,.168-.018*j,10)
 for x,w,c in [(-23.623,12,'#a65458'),(-2.689,29.816,'#b6b9b9'),(20.463,15.929,'#5aafb9')]:
  blade(f,c,x,w,-23.409,2.821,-17.209,3.518,.113)
  for i in range(round(w/3.41)+1):f.post(STEEL,x-w/2+w*i/round(w/3.41),-23.277,.06,2.812,.049,8)
def firstlane(f,i):
 p=DB[i]['points']
 h={32:7.922,33:4.031,34:8.921}[i]
 c={32:'#dbd8ce',33:'#b4afa6',34:'#ece7da'}[i]
 shell(f.b,orient(Polygon(p),1),c,h,-.041,'#646569')
 for j,u in enumerate(p):
  g,L=edge(f.b,u,p[(j+1)%len(p)])
  g.box('#b8b7af',0,0,h-.052,L,.252,.36)
  if L<3.313:continue
  if i==32 and j==2:
   g.box('#78b3c4',0,-.432,3.56,L,.966,.296)
   for k in range(5):
    x=(k-2)*6.736
    wall(g,x,-.047,.185,6.311,3.342,5,2)
    if k%2:door(g,x,-.179,.192)
    g.box('#477a89',x,-.825,3.902,6.605,.097,.824)
  elif i==34 and j==8:
   g.box('road:#b7aea4',0,-2.321,.012,L+.39,4.64,.047)
   g.box('#c8c1b9',0,-4.59,.056,L+.41,.123,.026)
   for k in range(9):
    x=(k-4)*5.558
    wall(g,x,-.083,.286,5.32,3.318,5,2)
    if k in (1,6):door(g,x,-.193,.231)
  elif i==33:
   wall(g,0,0,.39,L-.41,2.962,round(L/1.404),2)
   if j==0:
    g.box('road:#b5afa1',0,-1.794,.009,L+.229,3.62,.061)
    door(g,0,-.148,.182)
    g.box('#cb8651',0,-.135,3.423,L+.132,.418,.528)
    from shopletters12 import sign
    for x in (-1.27,1.109):
     g.box('#29282b',x,-.447,3.429,.035,.294,.04)
     g.box('#29282b',x,-.534,3.429,.038,.038,.457)
    for z in (3.449,3.72,3.891):g.box('#29282b',-.081,-.534,z,2.453,.03,.023)
    sign(g,'洱源特产','enamel:#dfdfe6','metal:#29272a',-.096,-.676,3.434,2.452,.672,.158)
    awning(g,0,-.234,2.98,2.38,.91,.36,'#a59b99')
    for xx in [-3.251,2.903]:
     g.box('#714f3a',xx,-1.711,.091,1.983,.582,.689)
     g.box('leaf:#608037',xx,-1.711,.765,1.91,.559,.24)
     for n in range(10):trim(g,'#926947',(xx-.89+n*.166,-2.022,.147),(xx-.548+n*.166,-2.022,.613),.037,4)
  else:
   for k in range(round(L/4.3)):
    u=((k+.5)/round(L/4.3)-.5)*L
    band(g,u,.0,1.112,2.693,2.179)
  if i!=33 and L>5:
   g.box('#d8d4c9',0,-.097,4.091,L,.271,.288)
   for k in range(round(L/5.051)):band(g,((k+.5)/round(L/5.051)-.5)*L,0,5.117,L/round(L/5.051)*.867,2.126)
 if i==32:
  f.box('#9dc7d6',.801,-1.527,h+.167,36.201,12.882,.156)
  for j in range(22):f.box('#b1cfdb',.801+(j-10.5)*1.654,-1.527,h+.315,.073,12.774,.066)
 if i==34:
  for x,w,y,d in [(-19.92,18.72,3.35,17.24),(1.671,19.206,3.563,16.763),(18.54,7.945,-3.045,26.767)]:
   roof(f,x,y,h+.027,w,d,'#bebbbc' if x>0 else '#6d7176')
   for j in range(5):
    blade(f,'glass:#344463',x,w*.774,y+(j-2)*2.66-1.093,h+.29,y+(j-2)*2.66+1.093,h+.681,.099)
    for s in range(7):blade(f,AL,x+(s-3)*w*.107,.053,y+(j-2)*2.66-1.093,h+.343,y+(j-2)*2.66+1.093,h+.744,.055)
def bakery(f):
 # A low pavilion at the northwest end of the Fifth canteen. The covered landing faces the river.
 p=DB[106]['points']
 a,L=edge(f.b,p[10],p[11])
 g=frame(a,-1.03,-.091,0)
 g.box('#e3dfd8',0,-3.294,-.027,11.35,6.59,5.97)
 g.box('#8d8e90',0,-3.591,5.96,11.851,6.932,.178)
 g.box('#d4cec4',0,-8.455,1.201,11.29,4.151,.338)
 g.box('road:#776053',0,-8.455,1.531,11.293,4.151,.082)
 for s in (-1,1):
  q=frame(g,5.68*s,-3.55,s*pi/2)
  wall(q,0,0,1.595,6.227,3.866,5,1)
  g.box('#f2ede3',s*5.31,-8.496,-.027,.414,.419,1.43)
  rail(frame(g,s*5.599,-8.354,pi/2),0,0,1.531,4.311,1.144,5,'#433533')
 wall(g,0,-6.673,1.605,11.01,3.843,8,1)
 for s in (-1,1):
  door(g,s*3.345,-6.855,1.61,1.522,2.956,STEEL)
  g.box(STEEL,s*3.345,-7.461,4.702,2.147,1.248,.128)
  g.box(STEEL,s*4.782,-9.867,1.52,.141,.149,3.847)
 g.box('glass:#8ba7ab',0,-8.227,5.304,10.248,3.694,.058)
 for j in range(7):g.box(STEEL,(j-3)*1.59,-8.195,5.167,.097,3.503,.155)
 for v in [-6.944,-8.448,-9.908]:g.box(STEEL,0,v,5.176,9.718,.156,.142)
 g.box(AL,0,-7.101,4.108,3.176,.202,1.087)
 g.panel('#104391',0,-7.21,4.146,3.105,1.018)
 # Only the two trailing characters sit in round medallions in marker 20.
 shop_sign(g,'校园','enamel:#f9f6ee','metal:#2b375c',-.703,-7.282,4.617,1.017,.473,.082)
 for u,ch in ((.218,'饼'),(.829,'屋')):
  shop_sign(g,'圆盘','enamel:#eee9e0','metal:#2f395e',u,-7.292,4.445,.528,.475,.094)
  shop_sign(g,'饼屋'+ch,'#114290',None,u,-7.304,4.509,.349,.331,0)
 shop_sign(g,'Campus Bakery',WHITE,None,-.091,-7.249,4.236,1.458,.154,0)
 g.box('#a35e59',2.67,-1.834,6.06,4.189,2.831,3.419)
 g.box('#e0dcd6',2.714,-2.218,9.308,4.908,4.348,.392)
 for j in range(9):g.box('#786556',2.736,-3.735,6.236+.144*j,3.937,.076,.087)
 for u in [.498,4.668]:g.box('#e0ded5',u,-3.55,6.014,.364,.296,3.315)
 for j in range(9):
  g.box('#aaa496',0,-10.482-.301*j,-.021,5.082,.308,1.612-j*.17)
def woodcafe(f):
 # From map.sjtu.edu.cn/markerimages/13_zh.png. Timber box enclosing a charcoal sign.
 c='#ba8855';g=frame(f,5.029,-4.75,pi/2)
 for y,d,h in [(8.208,18.956,3.787),(-9.03,15.386,3.805)]:
  f.box('#56463d',0,y,-.076,10.023,d,h+.08)
  roof(f,0,y,h+.01,10.578,d+.288,'#494647','#6e655d')
  r=frame(f,-5.02,y,-pi/2)
  for j in range(5):band(r,(j-2)*d/5,0,.96,d/5*.689,1.974)
  r=frame(f,5.019,y,pi/2)
  wall(r,0,0,.698,d-.143,2.181,round(d/1.334),2)
  if y>0:
   door(r,4.97,-.193,.082,1.937)
   for j in range(5):r.box('#906a48',0,-.109,.079+.11*j,d,.109,.094)
 for j in [-1,1]:
  r=frame(f,0,-16.744 if j<0 else 17.701,0 if j<0 else pi)
  wall(r,0,0,.62,9.711,2.439,7,1)
  r.box('#7e7065',0,-.068,3.058,10.1,.216,.77)
  awning(r,0,-.1,2.644,9.739,1.146,.381,'#af2d32',True)
 from shopletters12 import sign
 # On both markers 13 and 38 the orange lip meets the fruit shop directly.
 # One uninterrupted dark recess spans the middle and right-hand glazing.
 for x,w,h in [(-8.317,7.254,4.421),(3.746,16.868,5.342)]:
  g.box(STEEL,x,-.182,2.956,w,.428,h-2.956)
  for j in range(4):g.panel('#574c43',x+w*(j-1.5)/4,-.413,3.186,.016,h-3.342)
  for s in (-1,1):
   xx=x+s*(w*.5-.212)
   g.box('#3b3937',xx,-.191,.039,.518,.502,3.151)
   g.box(c,xx,-.327,3.017,.422,.543,h-3.017)
   for j in range(ceil((h-3.171)/.147)):g.panel('#936a40',xx,-.604,3.065+.147*j,.421,.012)
  for j in range(4):g.box(['#c38f58','#be824e','#b37946','#be854f'][j],x,-.448,h-.494+.121*j,w,.375,.118)
  g.box('#b44b25',x,-.493,2.993,w,.169,.071)
  if x>0:
   g.box('#c45129',x,-.61,2.965,w,.355,.056)
   g.box('#7c4630',x,-.434,3.072,w,.066,.028)
   for u in (-1.577,2.566):
    for d in (-.516,.516):trim(g,STEEL,(u,-.41,4.164),(u+d,-.564,3.561),.012)
   sign(g,'TIMO COFFEE','enamel:#edece7','metal:#5b5a5a',2.052,-.594,3.121,5.673,.562,.212)
   door(g,0,-.172,.119,2.741,2.788,BLACK,True)
   for s in [-1,1]:g.box(STEEL,1.614*s,-.168,.112,.417,.39,2.89)
   for j in range(6):
    g.box('#282625',-3.59+j*2.87,-.526,4.724,.146,.197,.124)
    g.box('light:#f6e6c4',-3.59+j*2.87,-.533,4.716,.108,.143,.011)
   continue
  sign(g,'校园咖啡','enamel:#e5e6e4','metal:#222527',x+.188,-.564,3.188,4.264,.656,.179)
  awning(g,x,-.109,2.671,w-.927,1.413,.274,'#b5343a',True)
  g.box('#dadbcf',x,-1.532,2.652,w-.935,.033,.036)
  # The tiny script runs on the scalloped valance, below the white rail.
  sign(g,'咖啡红篷','#f0ddcb',None,x+.055,-1.562,2.538,4.352,.109,0)
  for j in range(6):g.box('#ad7c52',x,-.108,.033+.121*j,w-.515,.141,.105)
  for j in range(2):
   u=x+(j-.5)*2.691
   g.post('#52453c',u,-1.056,.064,.69,.052)
   g.post('#584c40',u,-1.056,.747,.06,.431,20)
   for s in [-1,1]:
    t=frame(g,u+.62*s,-1.015,-s*pi/2)
    t.post('#70513b',0,0,.495,.061,.239,10)
    for v in (-1,1):
     for w1 in (-1,1):t.box('#5f4835',v*.151,w1*.164,.04,.468*.06,.029,.472)
     trim(t,'#68543e',(v*.186,.137,.482),(v*.186,.297,.929),.016)
    t.box('#70513b',0,.268,.663,.365,.078,.247)
 g.box('road:#afa194',-.335,-1.624,.013,23.633,3.298,.062)
def sapling(f,x,y,k):
 # Narrow, staked young trees, not round solid crowns. Only used in the beds on the reference.
 from random import Random
 r=Random(int(1741+x*48+271*y));U=r.uniform
 t=U(3.51,4.66)
 f.post('#6e5235',x,y,.309,t-.414,.079,8)
 for j in range(3):
  a=j*tau/3
  trim(f,'#493c2d',(x+.79*cos(a),y+.79*sin(a),.312),(x,y,1.904),.039)
 for j in range(10):
  a=j*2.4+k;u=x+cos(a)*U(.45,1.067);v=y+sin(a)*U(.45,1.067)
  z=t-.698+.182*j
  trim(f,'#705c43',(x,y,1.853+.19*j),(u,v,z),.032,5)
  for l in range(3):
   hi=U(.18,.687);b=l*2.4+a;X=u+.363*cos(b);Y=v+.363*sin(b)
   trim(f,'#746247',(u,v,z-.1),(X,Y,z+hi),.013,4)
   for m in range(23):
    az=U(0,tau);d=U(.025,.496);xx=X+d*cos(az);yy=Y+d*sin(az);zz=z+hi+U(-.464,.412)
    c=cos(az)*.205;s=sin(az)*.205
    face(f,'leaf:'+r.choice(['#3b6126','#748635','#59702c','#749149','#8b9f51']),(xx-c,yy-s,zz-.062),(xx+.56*s,yy-.56*c,zz+.018),(xx+c,yy+s,zz+U(-.093,.153)),(xx-.57*s,yy+.57*c,zz+.058))
def rectangle(f,x,y,w,d):
 return [[round(v,4) for v in f.p(u,t)[:2]] for u,t in [(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]]
def cleanup(poses,clips):
 boxes=[]
 for f,x,y,w,d in clips:
  u,v,_=f.p(x,y);boxes.append((u,v,f.c,f.s,w/2,d/2))
 def hit(x,y):
  for u,v,c,s,w,d in boxes:
   if abs(x-u)+abs(y-v)>2*(w+d):continue
   if abs((x-u)*c+(y-v)*s)<w and abs((y-v)*c-(x-u)*s)<d:return True
  return False
 for k,v in poses.items():
  if k.startswith(('tree','lamp','planter','car','bench','shrub','bike','ebike','roadbike','notice','sign','fallen','vending','bollard','bush','cone','bin','hedge','flower','bus','rack')):
   v[:]=[p for p in v if not hit(*p[:2])]
A={0:.24416,52:.22661,17:.38907,20:.32303,18:.26388,32:-.54477,33:.91519,34:.29793,37:.3617,106:.366}
FUN={0:hallo,52:westmart,37:eastmart,17:magnolia,20:zijin,18:woodcafe,106:bakery}
IDX={key(i):i for i in A}
IDS=set(IDX)
LEVELS=data({0:1,52:1,37:1,18:1,17:2,20:2,32:2,33:1,34:2,106:3})
NAMES=data({20:'子衿街',18:'甜摩咖啡（TIMO）',37:'教育超市（东10）',52:'上海教育超市（交大二店）',32:'一餐北侧配楼'})
NOTES=data({0:'哈乐餐厅低矮的黄墙、红色竖牌、两级半圆砖踏步，门前蓝带和白色齿轮铺地。',17:'按校图实拍区分西侧红篷外摆与东北角罗森，窗格、折伞、桌椅和盆栽均为几何。',18:'校图点位在一餐西侧。照片从左至右是校园咖啡、TIMO COFFEE 和蔬果每日。两侧店面有木色招牌和红篷。',20:'按校图与方块交大修正开口及三翼高差，入口对照玻璃门厅、黑框方灯、长花坛和石花钵。',32:'一餐北侧斜置的浅蓝屋面。楼层、开口和后侧设备为估计。',33:'按洱源特产实拍补建挑篷、橙色檐带、黑框橱窗与木花箱，当前经营状态待核。',34:'参考清真餐厅的北侧横翼与东折翼，白色女儿墙和屋顶光伏阵列。窗带分格按比例估计。',37:'按东10照片的白底绿字、中国移动、三块红色雨篷与航拍屋顶四方块。',52:'根据交大二店实景，用棕色墙裙、青绿长牌和连续遮阳棚区分东区超市。',106:'在吉姆丽德、红色桁架之外，补入五餐北侧校园饼屋的蓝牌、通透雨篷与架高平台。店招对应校图拍摄时点。'})
def build(b,d):
 i=IDX[d['id']];f=origin(b,i,A[i])
 if i==106:
  import food9;food9.fifth(b,d)
 if i in FUN:FUN[i](f)
 else:firstlane(f,i)
def F(i):return origin(None,i,A[i])
def bakeframe():
 p=DB[106]['points']
 return frame(edge(None,p[10],p[11])[0],-1.03,-.091,0)
def obstacles():
 out=[rectangle(F(20),x,y,w,d) for x,y,w,d in BED]
 out.extend(rectangle(F(20),-39.522,2.106+(i-2)*2.911,.767,.761) for i in range(5))
 g=frame(F(17),-23.59,5.23,-pi/2)
 for j in range(7):
  x=(j-3)*3.596
  out.extend([rectangle(g,x,-3.687,1.675,2.239),rectangle(g,x+.376,-5.4,.729,.726)])
 out.append(rectangle(bakeframe(),0,-3.301,11.351,6.598))
 out.extend([rectangle(F(17),0,17.61,9.323,4.149),rectangle(F(17),17.016,9.57,.516,.516),rectangle(F(17),22.407,9.506,.452,.452)])
 out.extend(rectangle(F(52),7.637,u,1.068,1.062) for u in (-9.216,-3.716,2.844,8.994))
 return out
def adjust(poses):
 cleanup(poses,[(F(18),6.74,-3.29,4.25,27.41),(F(0),-7.412,-17.213,23.381,9.847),(F(17),-27.573,5.334,8.442,29.45),(F(17),24.981,4.91,5.391,30.23),(F(17),19.633,15.462,19.441,13.954),(F(20),-11.782,1.84,73,42.79),(F(37),.3,-10.312,16.2,4.425),(bakeframe(),0,-5.78,12.28,12.723),(F(52),9.551,0,9.091,27.34)])
 # Four visible trunks and rows of parked two-wheelers, marker 32. Parking count is illustrative.
 for i,u in enumerate((-9.216,-3.716,2.844,8.994)):
  poses.setdefault('tree_mart10',[]).append([*F(52).p(7.637,u,.058),i*1.366,1.02-.023*(i%2)])
 for i,x in enumerate([-10.84,-9.91,-8.97,-8.12,-7.331,-6.43,-5.448,-4.314,-3.512,-2.61,2.124,3.107,4.21,5.316,6.268,7.616,9.481,10.842]):
  poses[('ebike','bike','ebike','roadbike')[i%4]].append([*F(52).p(9.327+.143*sin(i*7),x,.061),A[52]+pi+.205*cos(i*1.93),.956+.077*sin(i)])
 for i,u in enumerate((-6.077,-5.141,-3.272,5.363)):
  poses[('roadbike','bike','ebike','ebike')[i]].append([*F(37).p(u,-11.349+.234*cos(i*4),.038),A[37]+.91+.327*cos(i*2),.97])
def attach(d):
 for b in d['buildings']:
  i=IDX.get(b['id'])
  if i==17:
   b['courtFootprints']=[rectangle(F(17),-3.36,-.29,40.52,39.374),rectangle(F(17),19.555,-5.28,5.57,29.542)]
   b['aliases']=list(dict.fromkeys(b.get('aliases',[])+['罗森','LAWSON','串府','饼家','餐堡','巴比','华联']))
  if i==20:
   b['courtFootprints']=[rectangle(F(i),*p) for p in [(-22.38,13.934,32.89,9.26),(8.13,13.934,8,9.26),(-13.37,-11.06,50.947,11.98),(23.152,.76,22.08,35.628)]]
   b['walkDoor']=F(i).p(10.71,2.236)[:2]
  if i in (52,37,17,18):b['walkDoor']=F(i).p(*{52:(6.21,0),37:(-.1,-10.24),17:(-24.741,3.791),18:(6.56,7.651)}[i])[:2]
  if i in (18,106,52,37,20):
   if i==18:b['aliases']=[s for s in b.get('aliases',[]) if s!='校园咖啡']
   b['aliases']=list(dict.fromkeys(b.get('aliases',[])+{18:['甜魔咖啡','校园甜摩咖啡','TIMO','校园咖啡（思源西路）'],106:['校园饼屋','校园咖啡'],52:['教育超市','交大二店'],37:['东10教育超市'],20:['子衿街学生活动中心','菜鸟']}[i]))
Q=bakeframe().p
VIEWS=[
 shot(18,A[18],'思源西路 · 甜摩咖啡',(12.723,-19.626,1.707),(5.136,-10.833,2.677),20),
 shot(0,A[0],'哈乐餐厅',(-11.754,-22.753,1.689),(-10.921,-12.411,1.721),20),
 shot(52,A[52],'西区 · 教育超市',(13.421,8.166,1.688),(5.354,1.353,2.643),20),
 shot(37,A[37],'东10 · 教育超市',(9.751,-18.472,1.672),(-.145,-8.523,2.48),24),
 shot(17,A[17],'玉兰苑 · 西廊',(-31.082,19.376,1.671),(-23.741,10.075,2.766),21),
 shot(17,A[17],'玉兰苑 · 罗森',(23.939,16.492,1.663),(20.863,9.182,2.053),24,'lawson10'),
 shot(20,A[20],'子衿街 · 西口',(-46.176,-.973,1.638),(-31.156,6.255,2.551),22),
 shot(20,A[20],'子衿街 · 内街',(-7.982,2.036,1.704),(9.084,2.164,3.314),23,'zijin10'),
 shot(34,A[34],'清真餐厅',(23.874,22.981,1.685),(5.113,13.056,3.445),22),
 ('bakery10',key(106),'五餐 · 校园饼屋',Q(1.974,-18.492,1.77),Q(-.086,-6.788,3.95),24)]
