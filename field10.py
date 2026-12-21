"""West stadium, annexes of the lakeside teaching courts, and Wu Hall."""
from civic10 import row,block,runarc,coping
from street10 import *
from service10 import floor
from buildings import BOX
from math import *
T='wall:#af5b47';P='wall:#b86a56';R='#a35b4b';N='#302f30'
A={12:.10991,15:.12414,13:.11844,46:.35704}
IDX={key(i):i for i in A}
IDS=set(IDX)
NAMES=data({12:'下院东南附楼',15:'中院东南附楼',46:'胡法光体育场看台'})
LEVELS=data({12:2,15:2,13:5,46:3})
NOTES=data({12:'下院东侧错位双厅。按航拍重建浅色玻璃屋面、红砖外墙及朝连廊的梯段。',15:'中院东侧错位双厅，东翼深色屋面和侧立面玻璃光带与下院附楼不同。',13:'伍威权堂按思源交境重建斜升的钢窗、向外支起的气窗、圆柱门廊和铺砖。转角题字与外梯对照捐建照片。',46:'东向看台。按校园地图 122、1614 号实拍，以座椅排出 SJTU，补入两层看台、分区通道、挑棚和背面楼梯。'})
def F(i,b=None):return origin(b,i,A[i])
def diagonal(f,x,y,z,w=10.66,h=6.445,n=9,reverse=1):
 for j in range(n):
  a=x+w*((j+.5)/n-.5)
  inc=max(0,(j if reverse>0 else n-1-j)-2)*.236;v=z+inc
  f.box('#262426',a,y-.067,v,w/n+.029,.167,h-inc)
  for k in range(7):
   t=z+h-(k+1)*h/7;v1=max(v+.049,t+.049);d=t+h/7-v1-.034
   if d>.067:f.panel(['glass:#46535b','glass:#55626b','glass:#3b494b'][(j*3+k+j//4)%3],a,y-.162,v1,w/n-.083,d)
  f.box('#292929',a-w/n*.5,y-.16,v,.063,.114,h-inc)
  if j in (1,5,7):
   q=v+.694
   blade(f,'glass:#92acb3',a,w/n-.086,y-.492,q-.563,y-.157,q,.048)
   for s in [-1,1]:trim(f,'#272828',(a+s*(w/n-.075)/2,y-.483,q-.575),(a+s*(w/n-.075)/2,y-.18,q),.032)
def steps(f,x,y,n,w,d=.291,k=.172):
 for j in range(n):
  u=x+(j-(n-1)/2)*d
  f.box('#c87e62',u,y,.06,d+.001,w,.189+k*j)
  f.box('#e0bd9b',u-d*.44,y,.165+k*j,.035,w,.046)
  for s in [-1,1]:
   f.box(T,u,y+s*(w-.085)/2,.051,d,.16,1.23+k*j)
   f.box('#d5b8a7',u,y+s*(w-.085)/2,1.231+k*j,d,.192,.066)
 for s in [-1,1]:
  trim(f,'#4e3831',(x-d*n/2,y+s*(w-.065)/2,1.377),(x+d*n/2,y+s*(w-.065)/2,1.377+n*k),.046)
def wing(f,i):
 end=7.465 if i==12 else 7.887
 for j,(x,y,w,d) in enumerate([(-5.266,-5.313,14.45,13.451),(6.131,6.103,13.486,12.578)] if i==12 else [(-6.128,-5.425,14.313,13.662),(6.331,5.54,14.67,13.101)]):
  for k,(g,L) in enumerate(block(f,x,y,w,d,end,T,'#474850','#98614e')):
   if k in (0,2):
    if j==k//2:diagonal(g,.153,0,1.655,L-3.157,4.871,8,1-j*2)
    else:
     row(g,L-.995,1.298,3,2.071,1.755,'#483d37')
     row(g,L-.995,4.683,4,2.37,1.667,'#483d37')
   elif k==1:
    g.box(P,0,-.402,3.426,L+.112,1.041,.364)
    wall(g,0,0,.367,L-2.04,2.856,7,2)
    if j==1:door(g,0,-.177,.215,2,2.716)
    row(g,L-1,4.663,3,2.581,1.926)
   else:
    wall(g,0,0,1.12,L-2.711,5.64,7,5)
    g.box(T,0,-.114,3.84,L,.326,.549)
   g.box(P,0,-.054,end-.339,L+.156,.263,.443)
  if i==12:
   for v in range(7):
    for u in range(7):f.box(['glass:#8fa9a6','glass:#abbdb6','glass:#93a6a4'][(u+v*3+v//3)%3],x+(u-3)*(w-.4)/7,y+(v-3)*(d-.5)/7,end+.054,(w-.4)/7-.058,(d-.5)/7-.056,.067)
  else:
   for u in range(14):f.box('#63626a',x+(u-6.5)*.955,y,end+.046,.051,d-.158,.052)
 g=frame(f,-.51 if i==12 else -1.241,6.618,-pi/2)
 g.box(T,0,-1.384,3.522,9.78,2.882,.396)
 steps(g,-.968,-1.544,22,2.167)
 g.box(P,3.924,-2.68,3.836,2.642,.169,1.126)
 door(g,3.331,-.194,3.929,1.629,2.621)
def wu(b,d):
 from schools import school
 school(b,d)
 p=d['points'];f=F(13,b)
 # Retain the original underpass. The larger octagon was previously roofed at 5.26m.
 for pts,h in [(p[15:23],12.128),(p[23:30]+[p[22]],8.209)]:
  shell(b,orient(Polygon(pts),1),T,h,5.198,'#474954')
  coping(f,pts,h,'#ba8c76',.143,.234)
 for i in range(14,30):
  g,L=edge(b,p[i],p[i+1])
  H=12.128 if 15<=i<=21 else 8.209
  if i in [15,17,19,21,26,28]:
   g.box('#a35240',0,-.009,.026,L,.105,.396)
   for j in range(1,ceil(H/.329)):g.panel('#97503e',0,-.012,.329*j,L,.013)
  if i in [15,17,21,26,28]:
   diagonal(g,.014,-.018,1.681,L-2.309,6.61 if i in [15,17,21] else 4.937,9 if L>11 else 7,-1 if i in [15,28] else 1)
  if i in [18,20]:
   wall(g,0,-.063,4.027,1.19,6.711,1,6,BLACK)
  if i in [14,29]:
   g.box(P,0,-.13,4.214,L,.318,3.6)
   row(g,L,4.942,3,1.296,2.117,N)
 # Street-side raised lecture-room access. Return stairs are on opposite faces of the corner.
 g,L=edge(b,p[19],p[20])
 from campusletter12 import place
 place(g,'wufacade',-3.484,-.014,10.222,5.672,.992,'metal:#e6e2d8','#56433d',.089)
 wall(g,1.594,-.098,4.299,8.592,2.97,7,2,BLACK)
 g.box(T,1.697,-1.378,3.336,10.063,3.087,.708)
 g.box(T,1.704,-2.883,4.039,10.122,.269,.937)
 for x in (-2.913,5.997):g.box(T,x,-1.916,.045,.37,.386,3.306)
 steps(g,-5.808,-1.414,22,2.203,.284,.174)
 s,l=edge(b,p[17],p[18])
 steps(s,4.316,-1.299,22,2.079,.281,.173)
 s.box(T,6.619,-1.113,3.577,2.109,2.658,.443)
 # Entry at the junction of the two halls. Dark plaque and brick grid from the 3D walk.
 g,L=edge(b,p[24],p[25])
 g.box('#613f37',0,-.28,.109,L-.396,.734,3.712)
 wall(g,0,-.672,.194,L-.69,3.327,6,2,'#352c29')
 door(g,-.466,-.798,.186,3.349,2.698,'#473833')
 g.box('#78564a',0,-.677,2.932,L-.822,.479,.887)
 place(g,'wuinside',-.462,-.918,3.164,2.278,.465,'metal:#e1b591','#744637',.028)
 place(g,'wu-latin',1.389,-.918,2.996,1.349,.129,'metal:#dbbc98','#744637',.018)
 g.box(T,.033,-2.143,3.866,L+1.958,4.419,1.618)
 g.box('#c69f89',0,-2.16,3.802,L+1.956,4.434,.084)
 for u,v in [(-2.863,-3.236),(2.591,-.862)]:
  g.post(T,u,v,.039,3.862,.245,20)
  for j in range(17):
   a=tau*j/17
   g.post('#944635',u+.242*cos(a),v+.242*sin(a),.054,3.808,.011,4)
 g.box('road:#a75b47',.231,-4.283,.049,11.041,8.708,.115)
 for j in range(38):g.box('#d8bca2',.231,-.051-.227*j,.165,10.974,.009,.004)
 for j in range(49):g.box('#e2c7ae',.23+.225*(j-24),-4.284,.165,.008,8.689,.004)
 for j in range(2):
  x=-4.724+j*.541
  g.box(['#263e56','#2d2e2d'][j],x,-2.398,.18,.498,.49,.698)
  g.box('#39383a',x,-2.37,.847,.533,.62,.133)
  g.panel('#d3d4cb',x,-2.659,.449,.15,.198)
 g.box('grass:#627148',7.051,-4.477,.024,3.067,7.82,.104)
 for j in range(13):g.box('road:#837e75',8.318,-.832-.538*j,.106,.665,.479,.068)
def stadium(f):
 # The large roof faces east. Coordinates along the stand are north-positive.
 g=frame(f,0,-.315,pi/2)
 L=116.908;S='#c3c8c7';C='#828387';blue='#2672a8';green='#4e9a83';orange='#d95741'
 g.box('#a6a7a3',0,-.302,-.062,L,32.193,3.763)
 g.box('#e1e1d9',0,-16.464,2.785,L+.34,.481,.415)
 for j in range(20):
  x=(j-9.5)*5.716
  if j in [0,9,10,19]:door(g,x,-16.428,.066,3.201,2.373,AL)
  else:band(g,x,-16.47,1.428,3.798,.903)
  g.box(S,x-2.861,-16.471,.027,.393,.586,2.93)
 # Stepped concrete terrace built as one closed extruded profile.
 tiers=26
 def depth(j):return -15.912+j*.962+(1.47 if j>=9 else 0)
 def level(j):return 3.657+j*.376
 glyph=['001111100 000111111 111111111 110000011',
        '011000110 000000110 000111000 110000011',
        '110000000 000000110 000111000 110000011',
        '011111000 000000110 000111000 110000011',
        '000011110 000000110 000111000 110000011',
        '000000011 000000110 000111000 110000011',
        '110000110 011001110 000111000 011000110',
        '011111100 001111100 000111000 001111100']
 for j in range(tiers):
  y=depth(j);z=level(j);w=.951+(1.47 if j==8 else 0)
  g.box('#b1b7ba',0,y+w/2,3.554,L,w+.013,z-3.554)
  g.box('#868f91',0,y,z-.267,L,.059,.237)
  for k in range(12):
   x=(k-5.5)*9.661
   if j in [10,11,12,13,14] and k in (2,4,7,9):
    g.box('#42484a',x,y+.46,z,5.176,.91,.115)
    for s in (-1,1):g.box('#dadad6',x+s*2.567,y+.434,z,.213,1.039,1.065)
   else:
    # Side stripes and the large orange S J T U letters are made of individual seat pairs.
    for p in range(14):
     u=x+(p-6.5)*.592
     colour=green if k in (0,5,6,11) else orange if k in (1,10) else blue if k in (2,3,8,9) else green
     if 2<=k<=9:
      col=max(0,min(38,int((u+38.669)/77.339*39)))
      if glyph[7-min(7,j*8//26)][col]=='1':colour=orange
     if k in (2,4,7,9) and abs(u-x)<2.64 and 10<=j<=14:continue
     g.box(colour,u,y+.417,z+.053,.549,.446,.199)
     g.box(colour,u,y+.653,z+.091,.551,.117,.461)
   for a in [-4.522,4.522]:
    g.box('#c9cbcb',x+a,y+.184,z,.631,.38,.174)
 # Two small glazed control booths and the central level walk.
 for u in [-7.67,7.67]:
  g.box('#737a7d',u,9.774,12.47,12.258,3.533,2.7)
  wall(g,u,7.954,13.434,11.791,1.463,7,1,STEEL)
  g.box(S,u,9.57,15.113,12.694,4.012,.36)
 for y,h in [(-16.42,3.561),(-6.746,6.657)]:
  rail(g,0,y,h,L,.935,62,'#afbbbe')
 # Rear wing and roof trusses.
 g.box('#b8b5b0',0,13.66,3.614,L,4.611,9.688)
 r=frame(g,0,16.033,pi)
 for j in range(4):row(r,L-1.188,1.131+3.183*j,22,3.466,1.492,AL)
 for x in [-42,-19.52,19.52,42]:
  r.box(ICE10,x,-2.944,.008,4.006,6.116,11.689)
  for j in range(3):wall(r,x,-6.113,.962+3.736*j,3.573,1.974,3,1,AL)
  r.box('#66676a',x,-3.01,11.652,4.252,6.379,.304)
 for u in [-30.277,30.277]:
  r.post('#e7e7e0',u,-.999,-.031,13.167,3.54,24)
  r.post('#616367',u,-.999,13.118,.2,3.51,24)
 for j in range(21):
  x=(j-10)*5.84
  g.box('#dbdcda',x,13.776,12.838,.44,.77,6.621)
  blade(g,'#dedfdd',x,.399,-3.711,19.987,15.16,19.274,.458)
  trim(g,'#9caaad',(x,13.723,16.12),(x,3.01,19.526),.213,6)
  trim(g,'#8f999a',(x,14.266,14.479),(x,15.892,19.324),.134)
 blade(g,'#59595e',0,119.721,-4.02,20.322,16.094,19.615,.219)
 for y in [-4.041,16.142]:g.box('#b0babb',0,y,19.76-.035*(y+4),119.74,.35,.824)
 # Upper line seen against the sky from the track and against planting
 # in the 2026 sports day overview. It is silver, not dark blue enamel.
 from campusletter12 import place
 for u in (-15.036,-8.936,-2.938,3.102,8.947,15.091):
  for s in (-1,1):
   g.box('#7d8588',u+s*.441,-3.985,20.402,.073,.076,1.661)
   trim(g,'#8c9596',(u+s*.441,-3.94,21.915),(u+s*.441,-2.68,20.514),.028)
  for z in (21.488,22.029):g.box('#90989b',u,-4.074,z,1.24,.12,.069)
 place(g,'huf',0,-4.137,20.716,32.504,2.807,'metal:#c2ced6','#536278',.134)
ICE10='#dedfda'
def fieldparts(k,b):
 f=F(46,b)
 if k=='w197995457':
  # The old uniform inset incorrectly followed square corners of the OSM track outline.
  f.box('road:#aa4b43',76.496,-.92,-.022,96.08,140.907,.022)
  for s in (-1,1):
   u=76.556;v=-.825+44.989*s
   f.post('road:#ad4f43',u,v,-.024,.024,46.775,96)
   for x in (29.772,116.343):f.box('road:#aa4b43',x+3.12,v,-.02,11.97,46.02,.023)
   for i in range(9):
    r=36.956+1.186*i;a=(s-1)*pi*.5
    f.box('#dacebd',u+s*r,-.819,.013,.065,90.06,.008)
    sector(f,'#dfcec4',u,v,r-.033,r+.033,a,a+pi,.014,.007,54)
    f.box('#dfcec4',u+s*(r+.598),-40.761,.017,1.187,.078,.005)
   f.box('#dfcec4',u+s*41.69,57.616,.017,9.52,.087,.005)
  for x in (32.248,119.231):
   for y in (-57.311,57.387,0):
    f.box('#dbd6ce',x,y,.008,9.573,.085,.012)
  for x,y in [(25,-81),(25,85),(130,86),(130,-82)]:
   f.post('#b8b8b3',x,y,-.038,22.638,.17,10)
   g=frame(f,x,y,pi/2 if x<70 else -pi/2)
   g.box('#646967',0,0,22.057,4.03,.24,2.294)
   for i in range(6):
    for j in range(3):g.box('#e0dfd2',(i-2.5)*.641,-.204,22.166+j*.734,.564,.235,.536)
 if k=='w375966621':
  g=frame(f,76.736,-.909,0);w='#dad6c5'
  g.box('grass:#738e42',0,0,.014,69.011,105.923,.024)
  for j in range(13):
   g.box('grass:'+['#738f47','#82934e','#7d934b','#7f9250','#829351'][j%5],0,(j-6)*8.061,.037,68.982,8.062,.004)
  def lines(points):
   for a,c in zip(points,points[1:]):
    g1,l=edge(b,g.p(*a)[:2],g.p(*c)[:2]);g1.box(w,0,0,.042,l+.042,.104,.006)
  lines([(-34,-52.5),(34,-52.5),(34,52.5),(-34,52.5),(-34,-52.5)])
  lines([(-34,0),(34,0)]);sector(g,w,0,0,9.12,9.217,0,tau,.044,.005,63)
  for s in [-1,1]:
   for u,v in [(20.16,36),(9.16,47)]:lines([(-u,52.5*s),(-u,v*s),(u,v*s),(u,52.5*s)])
   sector(g,w,0,41.5*s,9.119,9.225,-pi/2*s-.916,-pi/2*s+.916,.042,.008,28)
   g.post(w,0,41.5*s,.046,.006,.168,12)
   for x in [-3.66,3.66]:
    g.post('#eeeeea',x,52.477*s,.006,2.51,.068,10)
    trim(g,w,(x,52.477*s,2.427),(x,54.611*s,.107),.047)
   g.box('#eeeeea',0,52.477*s,2.439,7.435,.124,.127)
   for j in range(17):trim(g,'#b5b5aa',((j-8)*.456,52.506*s,2.398),((j-8)*.456,54.611*s,.109),.008,4)
 if k=='w130800152':
  g=frame(f,26.218,-120.981,pi/2)
  g.box('road:#a54a44',0,0,.006,35.372,161.152,.013)
  for j in range(8):
   u=(j-3.5)*19.96
   g.box('road:#609582',0,u,.019,32.885,18.44,.013)
   g.box('road:#367eb0',0,u,.032,23.916,10.976,.008)
   for s in [-1,1]:
    for x in [-11.92,11.92,0]:g.box(WHITE,x,u,.04,.075,10.965,.009)
    for y in [4.118,5.455]:g.box(WHITE,0,u+s*y,.04,23.891,.067,.009)
    g.box(WHITE,s*6.397,u,.04,.071,8.262,.009)
    g.post('#6f7679',0,u+s*5.872,.04,1.14,.061,8)
   g.box(WHITE,0,u,.04,12.789,.063,.012)
   g.box('#555f5c',0,u,.068,.034,11.731,.866)
   g.box(WHITE,0,u,.935,.051,11.762,.072)
  for j in range(5):
   v=19.961*(j-2)*2
   for u in range(-4,5):g.post('#3c5751',u*4.158,v,.01,3.847,.057)
   for h in [.096,1.923,3.812]:g.box('#48625e',0,v,h,33.51,.061,.062)
  # White roof over the courts near the west end, checked against the voxel map.
  for j in range(2):
   y=50.021-j*19.981
   for u in [-16.39,16.39]:
    for s in [-1,1]:g.post('#c0c0ba',u,y+s*9.414,.028,7.707,.096)
   for i in range(12):
    t=pi*i/12;v=t+pi/12
    blade(g,'#e7e6e0',0,33.131,y-9.988*cos(t),7.569+2.93*sin(t),y-9.988*cos(v),7.569+2.93*sin(v),.159)
def build(b,d):
 i=IDX[d['id']]
 if i==13:wu(b,d)
 elif i==46:stadium(F(i,b))
 else:wing(F(i,b),i)
def wuentry():return edge(None,*DB[13]['points'][24:26])[0]
def adjust(poses):
 cleanup(poses,[(wuentry(),1,-5.26,19.82,12.834),(F(13),-17.381,-56.156,21.256,5.662),(F(46),-2.63,0,40.209,117.187)])
def obstacles():
 return [rectangle(F(46),-18.983,y,6.522,4.272) for y in [-42,-19.52,19.52,42]]+[rectangle(F(12),-2.066,6.74,2.635,9.684),rectangle(F(15),-2.79,6.74,2.635,9.684)]
def attach(d):
 for b in d['buildings']:
  if b['id']==key(13):b['aliases']=list(dict.fromkeys(b.get('aliases',[])+['伍威权堂','上院100','Albert Wu Hall']))
  if b['id']==key(46):
   b['aliases']=list(dict.fromkeys(b.get('aliases',[])+['胡法光','胡体','体育场']))
   b['walkDoor']=F(46).p(18.011,-2.917)[:2]
Q=wuentry().p
VIEWS=[shot(46,A[46],'胡法光体育场',(125.039,-1.762,1.644),(-3.452,-.497,10.612),33),
 shot(46,A[46],'胡法光 · 看台',(46.271,-45.704,1.69),(4.172,-6.156,10.102),21,'stand10'),
 shot(13,A[13],'伍威权堂',(-33.767,-75.314,1.679),(-17.087,-50.449,5.63),24),
 ('wuDoor',key(13),'伍威权堂 · 门廊',Q(4.432,-7.637,1.737),Q(-.051,-.734,2.17),22),
 ('wuGlass',key(13),'伍威权堂 · 钢窗',Q(.286,-10.476,1.713),Q(-9.477,-3.876,4.143),21),
 shot(12,A[12],'下院 · 双厅',(24.631,-17.301,1.675),(2.732,-.017,3.761),24),
 shot(15,A[15],'中院 · 双厅',(27.353,-15.996,1.681),(2.638,0,3.521),24)]
