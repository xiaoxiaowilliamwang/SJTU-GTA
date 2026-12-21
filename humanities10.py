"""Individual SJTU faculties and public buildings. Sources and limits in HUMANITIES10.md.
All dimensions in metres. Original GIS ids, façade work in individual building frames."""
from math import pi, sin, cos, hypot, atan2, tau
import academic12
from shapely import Polygon
from shapely.geometry.polygon import orient
from buildings import Frame,BOX,shell,tess
from hall8 import volume,frame,sector
from food8 import edge,face,glass,blade
LOC={
 43: ("w279494337",496.189,-135.439,.361),
 10: ('w279301644', 50.755, 307.296, 0.398) , # 逸夫科技楼
 19: ('w279306690', -155.741, -82.597, 0.318) , # 铁生馆
 28: ('w279313861', -680.887, -33.988, 0.381) , # 材料科学工程学院
 29: ('w279313861:1', -734.321, -77.302, 0.351) , # 材料科学工程学院
 30: ('w279313862', -519.588, 57.399, 0.36) , # 化学化工学院
 31: ('w279313871', 129.861, -91.096, 0.356) , # 蓁蓁楼
 35: ('w279488328', 471.523, -70.819, 0.34) , # 智能电网中心
 36: ('w279488990', -691.328, -175.054, 0.401) , # 跨文化交流中心
 38: ('w279491468', -621.358, -58.772, 0.354) , # 数学系
 39: ('w279491469', -572.224, -38.11, 0.348) , # 物理系
 41: ('w279493862', 502.749, 734.995, 0.346) , # 系统生物医学研究中心
 44: ('w279494341', 533.532, -153.596, 0.33) , # 文科图书馆
 45: ('w279494344', 483.591, -255.845, 0.318) , # 新能源实验室
 48: ('w279495024', -307.778, -513.781, 0.363) , # 上海交大-巴黎高科学院
 105: ('w283767929', 437.902, 10.886, 0.35) , # 媒体与设计学院
 110: ('w286444264', -438.293, 176.708, 0.36) , # 威达楼
 157: ('w295062872', -749.957, -301.483, 0.377) , # 致远游泳健身馆
 188: ('w297847540', 66.421, 330.594, 0.398) , # 逸夫楼圆厅
 194: ('w519940306', 463.445, -125.344, 0.418) , # 人文学院
 195: ('w519940307', 476.286, -172.853, 0.369) , # 外国语学院
 196: ('w519940308', 411.171, 72.28, 0.37) , # 凯原法学院圆楼
 197: ('w539381144', 1343.553, 402.305, 0.373) , # 龙宾楼
 198: ('w539393582', 795.318, 707.509, 0.348) , # 成建民楼
 249: ('w948917767', 1308.322, 497.303, 0.361) , # 文博楼
 274: ('w1491794235', 435.204, 109.934, 0.351) , # 凯原法学院方楼
 275: ('r16439960', -2.689, 18.709, 0.329) , # 致远书院
}
KEY={i:k[0] for i,k in LOC.items()}
INDEX={v:i for i,v in KEY.items()}
IDS=set(INDEX)
def local(i,b=None):
 _,x,y,a=LOC[i]
 return Frame(b,(x,y),a)
def turn(f,a=pi/2):return frame(f,0,0,a)
def at(i,x,y,z=0):return local(i).p(x,y,z)
def pair(i,eye,target,lens,title,key=None):
 return (key or KEY[i],KEY[i],title,tuple(round(v,3) for v in at(i,*eye)),tuple(round(v,3) for v in at(i,*target)),lens)
def build(b,d):
 i=INDEX[d['id']]
 globals()['site_'+str(i)](local(i,b),d)

W='#e7e5da';C='#cdc9c1';M='#9fa4a7';K='#414349';BG='#b48670'
IV='#f0eee6';R='#a44836';B='#954532';Q='#6e6a6b';Z='#bcb7ad'
G='glass:#456070';H='glass:#2e404b';L='glass:#587382'
P='road:#b8b0a6';T='road:#9a9391'
def step(f,x,y,w,n=3,depth=.36,h=.119):
 for k in range(n):
  s=(n-k)*depth
  f.box(P,x,y-s/2,h*k,w,s,h);f.box(C,x,y-s,h*(k+1)-.024,w,.052,.026)
def rail(f,x,y,z,w):
 for i in range(3):f.box(M,x,y,z+.34+i*.302,w,.058,.043)
 for i in range(round(w/.93)+1):f.box(M,x+w*(i/round(w/.93)-.5),y,z,.044,.052,.987)
def windows(f,x,y,z,w,h,n=3,r=2,c=W,m=G,s=.069):
 # Recessed panes on narrow reveals. Wide wall systems use explicit glazing grids.
 f.panel(c,x,y,z,w,h)
 for j in range(n):
  X=x+w*((j+.5)/n-.5)
  f.panel(m if (j+int(x))%4 else L,X,y-.024,z+s,w/n-s,h-2*s)
 for j in range(1,r):f.panel(c,x,y-.036,z+h*j/r-.025,w-.027,.061)
def row(f,x,y,z,n,width,w,h,cols=3,r=2,c=W,m=G,sill=False):
 for j in range(n):
  X=x+width*((j+.5)/n-.5)
  windows(f,X,y,z,w,h,cols,r,c,m)
  if sill:f.box(c,X,y-.092,z-.082,w+.154,.28,.093)
def brim(f,x,y,z,w,d,c=W,h=.3):
 for a in (-1,1):
  f.box(c,x+a*w/2,y,z,.23,d+.2,h)
  f.box(c,x,y+a*d/2,z,w+.2,.23,h)
def block(f,x,y,w,d,h,c,roof=Q,z=-.056,trim=W):
 f.box(c,x,y,z,w,d,h-z)
 f.box(roof,x,y,h,w,d,.052)
 brim(f,x,y,h-.073,w,d,trim,.295)
def stripe(f,x,y,z,w,h,c):
 f.box(c,x,y,z,w,.224,h)
def girder(f,c,x,y,z,u,v,w,h):
 a=atan2(v-z,u-x);t=sin(a)*h*.5;q=cos(a)*h*.5
 f.b.put(c,[f.p(k-l*t,y+b,j+l*q) for l in (-1,1) for k,b,j in ((x,-w/2,z),(u,-w/2,v),(u,w/2,v),(x,w/2,z))],BOX)
def rib(f,c,x,y,z,u,v,w,h):
 a=atan2(v-y,u-x)
 g=frame(f,(x+u)/2,(y+v)/2,a)
 g.box(c,0,0,z,hypot(x-u,y-v),w,h)
def surround(f,x,y,z,w,h,c,d=.34,t=.26):
 for a in (-1,1):f.box(c,x+a*(w-t)*.5,y,z,t,d,h)
 f.box(c,x,y,z+h-t,w,d,t)
def peak(f,x,y,z,w,d,h,c=Q):
 for a in (-1,1):
  face(f,c,(x-w/2,y,z+h),(x-w/2,y+a*d/2,z),(x+w/2,y+a*d/2,z),(x+w/2,y,z+h))
  face(f,c,(x+a*w/2,y-d/2,z),(x+a*w/2,y+d/2,z),(x+a*w/2,y,z+h))
def cornice(f,x,y,w,d,h,c=W):
 for z,t,b in [(h-.44,.32,.11),(h-.12,.56,.126),(h+.01,.72,.08)]:
  f.box(c,x,y,z,w+t,d+t,b)
def lintel(f,x,y,w,n=4,cols=6,m=Z,h=3.5,depth=2.5):
 base=n*.119
 step(f,x,y-depth,w,n)
 f.box(P,x,y-depth/2,-.028,w,depth,base+.03)
 glass(f,x,y-.091,base,w-.82,h-base,cols,2,True)
 f.box(m,x,y-depth/2,h,w+.34,depth,.293)
 f.box(K,x,y-depth,h-.075,w+.26,.096,.09)
def pv(f,x,y,z,w,d,n,r):
 f.box('#25303a',x,y,z,w,d,.106)
 for j in range(n):
  for k in range(r):
   f.box('#334560' if j%4 else '#384e64',x+w*((j+.5)/n-.5),y+d*((k+.5)/r-.5),z+.105,w/n-.057,d/r-.072,.047)
def unit(f,x,y,z,width=1.13):
 f.box('#c8c8bd',x,y,z,width,.46,.78)
 f.panel('#73797c',x,y-.245,z+.054,width-.153,.653)
 for k in range(6):f.panel('#b0afa9',x,y-.258,z+.105+.095*k,width-.12,.04)
def garden(f,x,y,w,d):
 f.box(P,x,y,-.024,w,d,.294)
 f.box('leaf:#4b6035',x,y,.268,w-.295,d-.295,.533)
def oldshell(f,d,h,c,roof=Q):
 p=orient(Polygon(d['points'],d.get('holes',[])),1)
 shell(f.b,p,c,h,-.055,roof)
 for q in [p.exterior,*p.interiors]:
  a=list(q.coords)
  for l,r in zip(a,a[1:]):
   g,w=edge(f.b,l,r)
   if w>=.5:stripe(g,0,0,h-.147,w+.085,.342,W)
def segments(f,d):
 p=orient(Polygon(d['points'],d.get('holes',[])),1)
 for q in [p.exterior,*p.interiors]:
  a=list(q.coords)
  for l,r in zip(a,a[1:]):yield edge(f.b,l,r)

def low_bush(f,x,y,z,r,tone,n=8):
 # Low rounded hedges, restricted to beds appearing in the reference images.
 points=[]
 for level,scale in enumerate([.78,1.0,.717]):
  for k in range(n):
   t=(k+level*.253)*tau/n
   q=scale*r*(1+.078*sin(k*2.325+x))
   points.append(f.p(x+q*cos(t),y+q*sin(t),z+r*(level*.441+.081*cos(t*3+x))))
 points.append(f.p(x,y,z+r*1.064))
 faces=[]
 for k in range(n):
  j=(k+1)%n
  for b in (0,n):faces.append((k+b,j+b,j+b+n,k+b+n))
  faces.append((2*n+k,2*n+j,3*n))
 f.b.put(tone,points,faces)
 # Short silhouette leaves keep low clipped shrubs distinct from stone edging.
 colors=('leaf:#875346','leaf:#552e34','leaf:#735146','leaf:#694139')
 for j in range(39):
  t=j*2.39996
  a=x+r*(.97-.011*j)*cos(t)
  b=y+r*(.97-.011*j)*sin(t)
  h=z+r*(.497+j*.016+.087*sin(3.14*j+2*x))
  c=colors[(j+int(13*x))%4]
  u=.049*cos(t+.534);v=.049*sin(t+.534)
  face(f,c,(a+v,b-u,h-.031),(a-v,b+u,h-.031),(a+u,b+v,h+.036))

def rotating(f,x,y,z,w,h):
 # Narrow steel frame with glazed drum at the centre of the main doors.
 r=w*.5
 for j in range(10):
  t=(j-4.5)*.268
  a=frame(f,x+r*sin(t),y-r*cos(t),t)
  a.panel(H,0,0,z+.047,w*.132,h-.069)
  a.box(K,w*.066,.002,z,.039,.047,h)
  a.panel('#9c3038',0,-.035,z+1.053,w*.134,.055)
 for y0,height,depth in [(z,.074,.076),(z+h-.16,.221,.152)]:
  sector(f,K,x,y,r-.059,r+depth,-pi+.151,-.151,y0,height,18)
 f.post(K,x,y,z+h-.112,.227,r+.141,20)

def site_19(f,d):
 # Tiesheng Hall. The notch divides the lower east wing from the gabled centre.
 block(f,-2.38,1.65,53.2,14.83,11.14,'#e6e4da')
 block(f,13.04,-8.88,22.31,6.85,7.88,W)
 for j in range(2):
  row(f,13.28,-12.342,1.02+j*3.46,5,21.33,3.13,2.29,3,2,W,G,True)
  for k in range(5):
   x=13.28+(k-2)*4.266
   surround(f,x,-12.62,.95+j*3.46,3.51,2.67,W,.62,.148)
 for j in range(3):
  row(f,-16.86,-5.808,.93+3.59*j,5,21.28,3.29,2.13,3,2,K,L,True)
  row(turn(f,pi),2.54,-9.123,.98+3.61*j,9,49.85,4.055,2.13)
  for a in (-1,1):row(turn(f,a*pi/2),a*1.65,-(24.28 if a==1 else 29.04),.94+3.61*j,3,13.38,3.066,2.17)
 row(f,13,-5.81,8.31,5,20.8,3.02,2.01)
 f.box(IV,-2.09,-6.56,-.055,8.16,2.06,11.52)
 glass(f,-1.83,-7.689,.331,4.29,9.76,4,6)
 for s in (-1,1):
  girder(f,IV,-2.15+3.69*s,-6.55,11.39,-2.15,15.86,.96,.63)
  f.box(W,-2.15+s*3.43,-6.55,11.32,.52,1.02,.47)
 f.box(IV,-8.66,-5.9,.019,5.38,.38,11.111)
 import hallletters12
 hallletters12.student(f)
 step(f,-1.86,-11.47,6.7)
 f.box(P,-1.86,-9.49,-.026,6.76,4,.386)
 for sign in (-1,1):
  x=-1.86+sign*3.22
  f.box('#76776b',x,-11.19,.316,.28,.28,3.66)
  girder(f,'#758281',x,-9.52,3.94,-1.86,4.76,4.26,.23)
  girder(f,'#48544d',x,-11.704,3.94,-1.86,4.76,.144,.26)
 glass(f,-1.84,-7.836,.36,4.51,3.49,4,2,True)
 f.box(P,-1.9,-14.12,-.028,12.2,5.1,.049)
 garden(f,-9.14,-7.83,6.38,2.08)
 for x in (-18.1,9.5):f.box('#76777a',x,2.77,11.158,6.716,3.29,.541)
 for y in (1.121,8.124):
  for t in [-1,1]:girder(f,IV,-2.15+3.69*t,y,11.39,-2.15,15.86,.608,.578)
 f.box(W,-2.15,.932,15.632,.497,15.23,.302)
 for x in (-5.746,1.431):f.box(W,x,.918,11.325,.419,15.188,.348)
 # A light-paved half-circle, open to Siyuan South Road. The GIS approach lane is retained.
 sector(f,'road:#c5b9a7',-6.628,-31.268,12.87,16.221,.028,pi-.017,.047,.026,34)
 for r in (12.831,16.236):sector(f,C,-6.628,-31.268,r-.091,r+.093,.029,pi-.034,.066,.089,38)
 _paving(f,-2.509,-15.82,4.426,6.626,.077,'road:#abb1ad',1.087,1.073)
 for j in range(22):
  t=-.08+(pi+.737)*j/21
  c=['leaf:#5c4037','leaf:#71483e','leaf:#72433b'][j%3]
  low_bush(f,-8.415+3.092*cos(t),-27.873+3.092*sin(t),-.017,.615+.052*cos(j*2.11),c)
 for j in range(11):
  t=j*tau/11
  low_bush(f,-3.093+.841*cos(t),-27.693+.841*sin(t),-.018,.647+.077*sin(t*4),'leaf:#7d4b41' if j%3 else 'leaf:#74403e')
 low_bush(f,-3.093,-27.693,-.012,.828,'leaf:#6a4039')

 _walk(f,[(12.475,-14.416),(17.546,-19.211),(22.603,-27.648)],1.048,.057,'road:#a69d8f')

 
def site_157(f,d):
 # Two storeys. Distinct sawtooth aluminium skins over a continuous glazed base.
 block(f,0,0,76.8,68.61,11.81,'#8a999c','#c9ced1')
 f.box('#f4f3e8',-11.1,-9.6,11.789,51,43.6,.58)
 for k in range(22):f.box(M,-11.1,-30.1+k*1.93,12.36,51,.082,.092)
 pv(f,-5.8,-14.1,12.377,59.37,31.9,24,2)
 pv(f,-24.2,17.21,11.922,21.13,29.91,2,12)
 for i in range(5):
  block(f,12.08+4.85*i,19.61,3.86,8.46,12.69,M,'#878e91',11.795)
  for j in range(6):f.box(W,12.08+4.85*i,16.24+1.31*j,12.737,3.71,.117,.085)
 for side in range(4):
  a=side*pi/2;g=turn(f,a)
  w=76.81 if side%2==0 else 68.62
  y=-34.35 if side%2==0 else -38.449
  count=[7,6,7,6][side];pitch=w/count
  glass(g,0,y,.08,w,11.65,count*6,6)
  for i in range(count):
   x=(i+.5-count*.5)*pitch
   z=13.88+.65*sin(i*1.53+side*.37)
   rise=1.46+.29*cos(i*1.33)
   t=(x,y-2.056,z+rise)
   A=(x-pitch*.5,y-.276,13.473+.44*sin((i-.7)*.74))
   B=(x+pitch*.5,y-.276,13.473+.44*sin((i+.3)*.74))
   p=(x,y-1.21,6.62+.66*sin(.94*i))
   a0=(A[0],y-.308,1.693);b0=(B[0],y-.308,1.693)
   parts=[(A,t,p,'#eceee9'),(t,B,p,'#d7dfe1'),(A,p,a0,'#ced6d8'),(p,B,b0,'#f3f4ef')]
   def delta(q,r,t):return tuple(a+(b-a)*t for a,b in zip(q,r))
   for l,r,b,c in parts:
    face(g,c,l,b,r)
    for j in range(1,5):
     f1,f2=j/5,j/5+.0058
     face(g,'#939eaa',delta(l,b,f1),delta(r,b,f1),delta(r,b,f2),delta(l,b,f2))
   # Folded cap and seams. Glazing remains visible in the triangular cutouts.
   for l,r in ((A,t),(t,B)):
    face(g,'#c4c9cb',l,r,(r[0],y+.49,11.841),(l[0],y+.49,11.841))
   g.box('#aab2b4',A[0],y-.304,1.4,.16,.242,A[2]-1.42)
  g.box('#c5ced1',w/2+.101,y-.186,.014,.5,.527,13.458)
  g.box('#cbd1d2',w/2-.019,y-.161,13.407,.723,.571,.311)
  g.box(C,0,y,.03,w,.32,.55)
  if side==0:
   lintel(g,26.384,y-.236,9.74,3,8,Z,4.16,3.41)
   _paving(g,26.378,y-5.735,11.341,9.188,.067,'road:#b3b3ae',1.433,1.592)
 # East walkway beside the pitch, and the yellow hatch at the south entrance.
 _paving(f,49.47,-.99,12.666,75.12,.059,'road:#adadaa',1.424,2.202)
 for y in (-39.926,38.879):
  if y>0:_mark(f,5.719,y,64.782,4.794,25)
  else:_mark(f,-4.212,y,45.389,4.612,17)
 for s in [-1,1]:
  rib(f,'road:#eace85',20.951,-45.102+2.891*s,.081,31.675,-45.102-2.891*s,.136,.013)
  f.box('road:#eace85',26.311,-45.102+2.891*s,.081,10.814,.144,.013)
  f.box('road:#eace85',26.311+5.374*s,-45.102,.081,.142,5.882,.013)

 
def site_197(f,d):
 # Long Bin. Large west/east brick ends and paired narrow central glazing strips.
 # Enclosed upper court, two long green-roofed strips and the two equipment decks.
 block(f,0,.7,76.35,66.87,8.573,'wall:#995041','#a95746')
 for t in (-1,1):
  block(f,0,.7+t*23.411,76.35,20.046,26.27,'wall:#995041','#b7b7b0',8.549)
  block(f,t*29.436,.7,17.479,26.843,26.27,'wall:#995041','#b7b7b0',8.549)
  g=turn(f,0 if t>0 else pi)
  for j in range(3):row(g,0,.716*t+13.321,10.339+j*4.785,9,40.529,3.215,3.415,3,2,K,G)
  g=turn(f,t*pi/2)
  for j in range(3):row(g,.713*t,20.636,10.339+j*4.785,6,25.036,3.152,3.315,3,2,K,G)
  f.box('leaf:#6a7549',0,.7+t*26.71,26.343,73.878,9.862,.198)
  f.box(W,0,.71+t*19.573,26.361,71.333,1.718,.179)
 for j in range(14):f.box('#be6d56',-18.878+j*2.873,.7,8.628,.116,24.629,.037)

 f.box('#cecbc3',0,-32.733,1.15,59.51,.78,5.61)
 f.box('wall:#743d33',0,-33.248,.932,58.83,.866,5.213)
 f.box(H,0,-33.267,6.145,58.83,.85,18.095)
 for i in range(11):
  x=(i-5)*5.312
  w=3.536 if abs(i-5)<4 else 2.348
  for j in range(4):
   z=6.51+j*4.61
   windows(f,x,-33.736,z,w,3.733,3 if w>3 else 2,2,'#374346',G)
   f.box('#5b645f',x,-33.758,z+3.732,w,.159,.765)
  if abs(i-5)>1:
   windows(f,x,-33.714,1.42,w,4.21,2,2,K,H)
  if i!=10:
   f.box('#994c3d',x+2.656,-33.721,6.15,1.73 if 1<i<8 else 2.58,1.078,18.68)
   f.box('#bc7865',x+2.656,-34.28,6.15,1.33,.054,18.68)
 for s in (-1,1):
  f.box('wall:#a1584b',s*33.617,-33.167,-.056,9.29,2.23,26.327)
  for z in (3.46,13.457,22.72,24.662):
   stripe(f,s*33.585,-34.313,z-(.098 if z!=24.662 else 0.),9.355,.487 if z!=24.662 else .626,C)
  g=turn(f,s*pi/2)
  for j in range(5):
   z=1.08+j*4.77
   row(g,.7,-38.245,z,12,63.8,3.14,3.325,3,2,K,H)
   for i in range(11):g.box('#b26550',.7+(i-5)*5.319,-38.338,z-.76,.52,.44,4.65)
  for z in (3.46,13.457,22.72,24.662):stripe(g,.7,-38.22,z,66.39,.22,C)
  f.box('wall:#844133',6.18*s,-33.95,.887,2.14,1.526,5.361)
  for k in range(4):
   f.box('#834035',s*(5.265+k*.217),-34.892+k*.038,1.318+k*.276,.128,.267,4.74-k*.276)
   f.box('#914538',s*(6.178+.112*k),-34.88+k*.038,1.312+k*.276,1.941-.224*k,.263,.112)
  f.box('wall:#7f3b32',9.811*s,-33.996,.916,4.793,1.217,5.171)
  for k in range(5):f.box(K,s*9.84,-34.654,4.536+k*.139,2.963,.069,.046)
  windows(f,9.84*s,-34.687,1.392,2.376,3.133,2,2,K,H)
  for z in (1.075,5.811):f.box(C,6.18*s,-34.035,z,2.302,1.694,.177)
 import hallletters12
 hallletters12.longbin(f)
 f.box(C,0,-33.544,5.968,58.183,2.315,.737)
 f.box(C,0,-33.456,24.573,59.013,2.478,.727)
 step(f,0,-34.51,20.7,8,.405,.115)
 f.box(P,0,-33.33,-.04,21.72,2.42,.966)
 glass(f,0,-32.961,.92,9.73,4.212,8,3,True)
 glass(f,0,-33.854,1.048,9.21,4.376,8,3,True)
 rotating(f,0,-33.925,.928,3.861,3.348)
 f.box(P,0,-35.014,.116,10.114,1.326,.816)
 for s in (-1,1):
  garden(f,s*24.42,-39.12,21.66,5.98)
  garden(f,s*24.42,-44.32,21.66,1.24)
 _paving(f,0,-44.429,22.09,13.639,.064,'road:#ada59b',1.913,1.707)
 for s in (-1,1):
  _walk(f,[(s*36.674,-40.749),(s*36.674,-48.841),(s*11.341,-48.914)],1.329,.063,'road:#b9ac9a')
  g=turn(f,s*pi/2)
  _paving(g,-.4,-43.731,69.046,10.488,.058,'road:#716f6b',7.425,5.137)
  _mark(g,-3.237,-46.244,51.128,4.621,20)
 _cross(f,-.943,-53.201,4.022,4.205)

 g=turn(f,pi)
 for j in range(5):
  row(g,.43,-34.171,1.24+j*4.656,15,72.51,3.221,3.346,3,2,K,G)
 for i in range(10):stripe(g,(i-4.5)*7.4,-34.218,1.18,.59,23.89,'#ae5947')
 for s in (-1,1):
  for k in range(5):
   x=29.42*s;y=-14.136+k*7.392
   f.box(C,x,y,26.362,13.609,6.593,.563)
   f.box('#c5c3b5',x,y,26.897,11.731,5.74,.265)
   if k in (0,4):
    for j in range(8):f.box(M,x,y-2.238+j*.639,27.149,11.446,.207,.153)

def site_196(f,d):
 # Original law school's circular lecture theatre and striking open roof truss.
 block(f,8.18,-9.848,62.88,6.81,13.098,'#963e34','#504651',trim='#634b48')
 block(f,-18.705,-.862,9.04,16.65,4.46,'#887973','#948985')
 step(f,-18.649,-10.46,9.7,3)
 g=turn(f,-pi/2)
 glass(g,.682,-23.31,.32,12.13,3.931,7,3,True)
 surround(g,.682,-23.65,.326,12.941,4.271,C,.932,.396)
 step(g,.682,-24.272,13.421)
 g.box(P,.682,-23.741,-.031,13.42,1.091,.389)
 for j in range(3):
  row(g,9.8,-23.332,.908+j*3.926,2,6.036,2.064,2.033,2,2,W,H)
 for j in range(3):
  row(f,16.41,-13.34,.948+j*3.92,12,45.8,1.972,2.136,2,2,W,H,True)
  row(turn(f,pi),-25.8,6.39,.948+j*3.92,7,26.2,1.972,2.136,2,2,W,H)
  for k in range(12):stripe(f,-6.58+3.822*k,-13.419,.16+j*3.92,.409,3.995,'#a55241')
 cy=6.414;cx=-1.286;r=14.404
 f.post('#8d483b',cx,cy,-.058,13.42,r,64)
 f.post('#8f8c87',cx,cy,13.348,.136,r-.143,64)
 f.post('#73838a',cx,cy,13.48,.121,r-2,64)
 for h,c,width in [(0,C,.416),(3.68,'#753f3d',.489),(4.19,C,.205),(12.98,C,.54),(13.446,W,.145)]:
  sector(f,c,cx,cy,r-.1,r+.13,0,tau,h,width,64)
 for j in range(40):
  a=j*tau/40
  g=frame(f,cx+r*sin(a),cy-r*cos(a),a)
  windows(g,0,-.042,4.59,1.365,7.948,2,4,'#754336',H)
  g.box('#a05746',.831,-.057,4.33,.322,.305,8.82)
  if j%4!=0:windows(g,0,-.056,.54,1.695,2.883,2,2,C,G)
  x=cx+(r-.56)*sin(a);y=cy-(r-.56)*cos(a)
  f.post(W,x,y,13.451,1.806,.097,6)
  g.box('#c9ced2',0,.853,15.221,.137,1.56,.157)
  if j%2==0:girder(frame(g,0,.45,0),C,-1.11,.01,13.557,1.11,15.129,.102,.077)
 for z in (13.609,15.096):sector(f,W,cx,cy,r-1.263,r-.35,0,tau,z,.197,64)
 f.box(G,-10.34,-6.57,4.4,8.476,9.24,9.08)
 glass(f,-10.34,-11.221,4.5,8.459,8.95,7,5)
 block(f,-8.67,-10.819,4.3,5.21,14.39,'#5e6264','#6c6762',3.53)
 glass(f,-8.67,-13.501,3.6,4.305,10.589,4,6)
 _paving(f,-28.918,4.21,11.259,34.838,.071,'road:#d3c9b5',2.741,2.918)
 _paving(f,-19.71,16.031,11.68,16.895,.074,'road:#d7cbb6',2.741,2.918)
 _walk(f,[(-23.943,-12.239),(-24.011,15.936),(-13.16,24.628)],1.79,.079,'road:#b7ac99')

 for k in range(6):f.box(T,-31.58+2.12*k,4.21,.026,.045,31.31,.009)
 
def site_274(f,d):
 # Two separate wings enclosing the north and east edges of the grass courtyard.
 block(f,-12.53,10.41,65.166,13.92,16.17,W)
 block(f,10.57,-7.716,36.616,31.29,16.17,'#995140')
 for g,x,y in [(f,-26.21,3.391),(turn(f,pi),12.52,-17.411)]:
  n=7 if g is f else 12;w=35 if n==7 else 59
  for j in range(4):
   g.panel(B,x,y,.418+3.921*j,w,3.677)
   row(g,x,y-.031,.951+3.921*j,n,w,3.56,2.495,3,2,W,G)
   rail(g,x,y-.502,.424+3.921*j,w)
   g.box(C,x,y-.173,.072+3.921*j,w,.888,.282)
  for i in range(n+1):g.box(W,x+w*(i/n-.5),y-.44,-.042,.375,.512,16.03)
 f.box(W,-41.466,10.41,-.059,7.073,14.221,16.327)
 glass(turn(f,-pi/2),-10.413,-45.094,1.01,7.96,13.99,7,7)
 for side in (-1,):
  g=turn(f,side*pi/2)
  for j in range(4):
   row(g,-7.72*side,-(28.921 if side==1 else 7.793),.86+3.71*j,5,28.36,3.42,2.235)
 # Looking toward the mixed-use media and Marxism building from the driveway.
 for j in range(4):
  row(f,10.56,-23.419,.861+3.776*j,8,34.44,2.87,2.26)
  stripe(f,10.56,-23.478,.684+3.776*j,36.64,.127,W)
 old=f;f=frame(f,5.559,-18.116,pi/2)
 f.box('#777f82',10.406,-23.385,-.056,30.43,.435,16.063)
 for j in range(4):
  y=-23.648;z=.238+3.82*j
  glass(f,10.406,y,z,30.481,3.92,12,2)
  f.box('#8b9fa5',10.406,y-.238,z+3.544,30.54,.192,.461)
 for j in range(13):f.box('#38515c',-4.824+j*2.54,-23.932,.175,.07,.23,15.75)
 for z in (7.285,15.207):
  f.box('#c3c8c7',10.406,-23.951,z,30.61,.412,.745)
 academic12.media(f)
 lintel(f,10.406,-24.282,7.54,6,5,K,4.45,2.29)
 surround(f,10.406,-26.571,.712,7.741,4.223,C,.971,.555)
 _paving(f,10.35,-36.561,9.329,21.898,.063,'road:#85857d',4.31,6.23)
 for side in (-1,1):
  f.box('#918278',10.39+side*9.831,-33.232,.037,9.573,2.21,.127)
  for n in range(14):
   for k in (-1,1):
    x=10.39+side*(5.411+n*.669)
    low_bush(f,x,-33.233+.497*k,.123,.634+.12*cos(n),'leaf:#623d39' if (n+k)%3 else 'leaf:#745843',6)
  f.box('road:#e5d392',10.39+side*4.471,-35.017,.074,.109,14.139,.014)
  rib(f,'road:#e5d392',10.391+side*4.467,-35.875,.078,10.391-side*4.467,-43.338,.116,.009)
 rotating(f,10.406,-24.626,.717,2.977,2.863)
 for t in (-1,1):
  blade(f,C,10.406+t*3.772,.412,-28.947,.206,-26.117,.986,.245)
  f.box('#782d36',10.406+2.414*t,-25.62,.709,1.655,1.644,.023)
 f=old
 for j in range(7):f.box(W,-30.48+5.08*j,11.11,16.23,2.927,3.438,.331)
 glass(turn(f,pi),-9.64,-17.44,.46,17.737,14.332,8,8)
 f.box('#96b7c2',12.08,12.496,16.255,19.57,6.142,.628)
 for k in range(13):f.box(W,3.173+k*1.489,12.49,16.882,.085,6.14,.103)
 
def site_105(f,d):
 # The new design school is arranged around a shaded entrance courtyard.
 clay='#9c4636'; dark='#793f33'
 block(f,-.76,-18.745,68.67,25.059,16.796,clay,'#c8bdb0',trim='#c0795c')
 block(f,-1.295,-2.57,64.42,8.84,16.843,clay,'#807369',trim=clay)
 block(f,-.558,23.271,65.511,8.833,16.88,clay,trim=clay)
 # Inward-looking windows keep the roof court readable from upper viewpoints.
 for j in range(4):
  row(f,-.558,18.786,.965+3.843*j,9,38.043,3.46,2.396,3,2,W,G)
  row(turn(f,pi),1.295,-1.939,.923+3.819*j,9,37.958,3.441,2.384,3,2,W,G)
  stripe(f,-.558,18.686,.563+3.843*j,38.114,.246,C)
 _paving(f,-.539,10.538,39.119,16.994,.057,'road:#b7ab99',2.97,3.32)
 for sign in [-1,1]:
  x=sign*26.189-.513
  block(f,x,10.719,13.038,17.41,16.879,clay,trim=clay)
  g=turn(f,sign*pi/2)
  for j in range(4):
   z=1.153+3.937*j
   y= -35.156 if sign==-1 else -33.637
   for k in range(5):
    u=(-18.835+4.52*(k-2))*sign
    g.box(dark,u,y,z-.141,2.769,.648,2.491)
    windows(g,u,y-.348,z,2.54,2.197,2,1,W,G)
  for y,w in [(32.854 if sign>0 else 33.31,16.76)]:
   for k in range(4):row(g,19.13*sign,-y,k*3.923+.76,4,w,2.191,2.56,2,1,K,G)
  for j in range(5):
   X=x+2.31*(j-2)
   f.box(dark,X,28.095,6.23,1.34,1.31,9.67)
   turn(f,pi).panel(H,-X,-28.813,6.389,.821,9.292)
  for z in (3.88,7.96,12.06):
   stripe(f,x,-31.36,z,16.48,.084,'#dfb291')
 for j in range(3):
  g=turn(f,pi)
  row(g,.56,-27.75,4.72+4.05*j,10,34.18,2.326,2.344,2,1,W,G)
  # L-shaped clerestories over the staggered, silver projecting frames.
  for i in range(7):
   x=-27.863+9.085*i
   z=4.603+j*4.025
   w=[3.917,1.631,4.543,2.965][(3*i+j)%4]
   if i in [1,5]:continue
   f.box('#844333',x,-31.425,z,w+.297,.598,2.111)
   windows(f,x,-31.761,z+.086,w,1.958,3 if w>2 else 2,1,W,L)
   f.box(C,x,-31.766,z+2.026,w+.221,.331,.062)
   if i>0 and i<6:
    u=x-w*.5-1.82
    f.box('#87483c',u,-31.453,z+1.535,3.459,.564,.588)
    windows(f,u,-31.761,z+1.568,3.323,.497,3,1,IV,H)
  for i in range(7):
   x=-29.441+i*9.442+(j%2)*.671
   if abs(x)<17.4 and i%2==0:windows(f,x,-31.696,z+.094,1.148,1.894,2,2,C,G)
 for x in (-20.621,19.4):
  glass(f,x,-31.813,.37,3.142,15.846,3,9)
  for side in (-1,1):f.box(W,x+side*1.714,-31.633,.194,.159,.989,16.643)
 for j in range(47):f.panel('#793b31',-.803,-31.323,.152+j*.344,68.431,.021)
 for k in range(3):
  for i in range(28):
   if (i+k)%2 and abs(i-13.5)>2 and abs(abs(i-13.5)-8.5)>1:
    f.panel('#a74e3d',-.536+(i-13.5)*2.395,-31.343,.331+k*.722,2.37,.694)
 for side in (-1,1):
  x=-.668+side*11.933
  windows(f,x,-31.457,3.051,13.319,.421,9,1,W,G)
  windows(f,-.637+side*4.314,-31.483,.286,1.993,3.211,2,1,W,G)
  f.box(IV,-.694+side*4.314,-31.606,.221,2.128,.421,.092)
 f.box('#613529',-.669,-31.393,.032,5.959,.297,3.583)
 glass(f,-.669,-31.569,.093,4.878,3.427,4,2,True)
 f.box(M,-.669,-32.276,3.541,6.251,2.131,.141)
 for v in (1,2):f.box(W,-.677,-33.211,3.479+.071*v,6.297,.191,.033)
 g=turn(f,pi)
 f.box('#954b37',-.61,29.517,4.293,32.619,4.003,12.291)
 glass(g,.61,-31.575,5.021,20.736,9.71,10,4)
 for k in range(6):g.box(clay,-10.44+4.455*k,-31.811,4.391,.489,.694,12.105)
 lintel(g,.59,-27.835,16.93,3,10,'#965742',4.08,4.326)
 for a in (-1,1):g.box(clay,.59+a*9.301,-29.825,-.05,1.611,4.097,4.563)
 # Vaulted roof over the central design hall.
 for k in range(8):
  x=-16.42+4.461*k
  for j in range(10):
   t=pi*j/10;u=pi*(j+1)/10
   x1=x+2.235*cos(t);z1=17.152+1.338*sin(t)
   x2=x+2.235*cos(u);z2=17.152+1.338*sin(u)
   face(f,'#4e4d57',(x1,-26.064,z1),(x1,-7.374,z1),(x2,-7.374,z2),(x2,-26.064,z2))
   for y in (-26.062,-7.372):
    face(f,'#48434b',(x1,y,z1),(x2,y,z2),(x2,y,16.809),(x1,y,16.809))
    girder(f,'#71727c',x1,y,z1,x2,z2,.096,.063)
  f.box('#858480',x,-7.092,16.947,4.391,1.651,.348)
 # West wing with its five angled bays. East wing has a closed brick flank.
 p=[(-56.784,15.72),(-56.76,-6.364)]
 for j in range(5):p.extend([(-53.79+j*4.241,-3.322),(-52.521+j*4.241,-6.34)])
 p.extend([(-33.23,-3.654),(-33.213,15.725)])
 volume(f,p,12.488,-.058,clay,'#a8aca9')
 for a,c in zip(p[1:11:2],p[2:12:2]):
  g,w=edge(f.b,f.p(*a),f.p(*c));glass(g,0,-.114,1.08,w-.25,10.533,3,4)
 block(f,45.55,3.493,28.46,20.345,14.012,clay,'#c1c2c0',trim=dark)
 for x,y,w in [(45.55,-6.741,27.78),(-45.6,15.814,20.167)]:
  g=turn(f,pi) if y>0 else f;u=-x if y>0 else x
  for j in range(3):row(g,u,-abs(y),2.124+3.812*j,6,w,2.851,.626,2,1,W,G)
 g=turn(f,-pi/2)
 for j in range(3):row(g,-4.92,-56.831,.748+j*3.572,4,19.633,2.214,1.963)
 lintel(g,.94,-56.941,6.184,2,4,K,3.273,1.894)
 for s in (-1,1):garden(g,.94+s*7.44,-59.476,6.881,.954)
 # Paving and low planting strips from the campus orthophoto and the southern panorama.
 _paving(f,-.758,-41.762,76.587,10.964,.067,'road:#c1b5a5',3.44,2.572)
 _paving(f,-.745,-33.947,7.811,5.252,.073,'road:#c8bdaa',1.97,1.773)
 for v in (-1,1):f.box('leaf:#718144',-.79+v*19.814,-34.306,.027,30.779,3.876,.143)
 _paving(f,-48.971,-25.329,25.894,43.182,.059,'road:#b9b2a4',3.415,3.39)
 _paving(f,-62.598,6.066,10.781,28.306,.071,'road:#bcb2a0',2.36,2.63)
 _paving(f,48.723,-23.575,29.891,34.124,.064,'road:#bcad9c',2.77,2.743)
 for x,y,r in [(-52.468,-34.666,6.848),(51.719,-30.054,3.318)]:
  f.post('leaf:#67754a',x,y,.052,.229,r,36)
  sector(f,'#916b53',x,y,r-.131,r+.227,0,tau,.036,.413,36)
  sector(f,C,x,y,r-.172,r+.311,0,tau,.443,.085,36)
 for k in range(13):
  if k not in (5,6,7):f.post(M,-12.509+k*2.038,-46.286,.047,.824,.066,8)
 _cross(f,-.556,-55.617,4.022,6.281)


def site_194(f,d):
 # Angled, red-brick classroom walls and recessed white structural strip.
 oldshell(f,d,16.229,'#944632','#676366')
 for g,w in segments(f,d):
  if w<4:continue
  for j in range(4):
   n=max(1,round(w/4.12))
   stripe(g,0,-.064,.129+3.989*j,w,.436,W)
   row(g,0,-.082,.975+3.89*j,n,w,min(3.114,w/n-.777),2.351,3,2,W,G)
  for k in range(n+1):
   g.box(C,w*(k/n-.5),-.112,.03,.213,.325,15.842)
  if w>14:stripe(g,0,-.077,15.728,w,.376,W)
 a=local(194,f.b);a=turn(a,-.057)
 block(a,5.52,-3.474,4.219,9.4,18.447,R)
 block(a,29.531,1.488,23.7,11.666,16.701,W,'#737579',15.4)
 for j in range(7):a.box(C,19.68+j*3.356,1.42,16.76,2.368,1.716,.337)
 a.box('#747079',-15.032,.222,16.287,32.993,6.326,.157)
 for j in range(19):a.box('#817e84',-30.554+j*1.695,.222,16.427,.079,6.309,.047)

 a.box(W,-21.95,-9.943,-.04,9.99,2.6,3.96)
 glass(a,-21.95,-11.296,.094,6.243,3.459,6,2,True)
 a.box('#902632',-21.95,-13.221,.154,1.78,3.912,.02)
 for x in (-26.94,-17.21):garden(a,x,-10.831,2.947,1.596)
 
def site_195(f,d):
 # Yang Yongman Building. Curved end, three levels of windows, taller brick crown.
 c='#834143';cx=-23.43;cy=-2.626;r=9.413
 block(f,6.35,.829,53.127,16.257,16.453,c)
 block(f,-15.825,3.991,8.266,18.483,18.119,c)
 for j in range(4):
  z=1.038+3.897*j
  row(f,6.737,-7.389,z,10,50.328,3.914,2.014,4,2,C,G,True)
  row(turn(f,pi),-8.736,-8.983,z,9,47.139,3.822,2.107,4,2,C,G)
  row(turn(f),.673,-32.963,z,3,14.5,3.602,2.111)
  for g,x,y,w in [(f,6.35,-7.377,53.174),(turn(f,pi),-6.35,-8.99,53.131)]:
   stripe(g,x,y,z-.993,w,.642,C)
 for x in (-2.234,12.53,24.628):block(f,x,1.76,5.43,11.21,18.172,c)
 # Rounded curtain wall faces the road intersection.
 f.post(c,cx,cy,-.057,12.775,r,72)
 for z in (0,3.65,7.42,11.52):
  sector(f,W,cx,cy,r-.11,r+.185,0,tau,z,.641,60)
  sector(f,C,cx,cy,r-.1,r+.296,0,tau,z+.636,.069,60)
 sector(f,W,cx,cy,r-.197,r+.351,0,tau,12.45,.374,60)
 for k in range(30):
  t=k*tau/30
  a=frame(f,cx+r*sin(t),cy-r*cos(t),t)
  for j in range(3):
   z=1.004+3.817*j
   if k%3==0:a.panel(W,0,-.018,z,1.973,2.173)
   else:windows(a,0,-.029,z,1.953,2.174,2,1,C,G)
 a=frame(f,-24.261,-3.213,-.81)
 block(a,0,0,12.961,4.641,18.36,'wall:#834143',Q,12.58)
 block(a,3.786,0,5.13,4.416,20.49,'wall:#834143',Q,12.58,trim=c)
 stripe(a,0,-2.357,14.714,12.993,.532,W)
 glass(a,.648,-2.456,12.611,4.152,5.338,4,5)
 import hallletters12
 hallletters12.yang(a)
 a.post('#6e6d6b',4.98,-2.096,20.569,2.113,.034,6)
 glass(turn(f,pi),15.704,-13.332,.231,6.783,3.494,6,2,True)
 _paving(f,4.449,-14.674,39.751,8.088,.056,'road:#776665',5.079,4.048)
 _mark(f,5.271,-14.038,38.78,5.812,15,.074,z=.065)
 for k in range(4):garden(f,-9.793+11*k,-10.409,9.217,1.032)
 _paving(f,-38.668,-1.429,7.634,20.916,.059,'road:#856f67',2.515,2.783)
 _mark(turn(f,-pi/2),1.42,-38.664,19.633,5.823,7,.081,z=.071)
 _cross(f,-48.018,-23.958,3.438,6.234)
 _cross(turn(f,-pi/2),16.583,-54.985,3.49,6.137)

 
def site_43(f,d):
 # Local frame of the library court. Connecting passage with an open circular skylight.
 a=turn(local(194,f.b),-.057)
 block(a,30.381,-20.921,20.916,14.141,9.337,B)
 for s in (-1,1):
  g=turn(a,s*pi/2)
  for k in (0,1):row(g,-20.923*s,-40.922 if s==1 else 19.891,.764+4.278*k,3,13.231,2.934,2.743)
 for s in (1,-1):
  g=a if s==1 else turn(a,pi)
  for k in (0,1):row(g,30.381*s,-28.054 if s==1 else 13.804,.981+k*4.186,5,19.142,2.419,2.453)
 # Two inward-leaning covered links. Columns leave the gate open.
 passage=frame(a,-21.524,-22.943,.075)
 for side in (-1,1):
  passage.box(W,0,side*8.674,3.461,4.133,9.826,.399)
  passage.box(P,0,side*8.6,-.056,4.224,10.173,.151)
  for s in (-1,1):
   for k in range(2):passage.post(IV,s*1.906,side*(6.917+4.25*k),.057,3.475,.183,12)
   passage.box('#9e988a',s*1.78,side*8.491,.501,.419,4.28,.141)
   for k in (-1,1):passage.box('#ada79a',s*1.78,side*(8.49+1.735*k),.065,.329,.24,.451)
 sector(passage,W,0,0,2.627,5.836,0,tau,3.462,.429,56)
 sector(passage,'#8e8f93',0,0,2.671,5.758,0,tau,3.893,.043,56)
 sector(passage,C,0,0,2.569,2.758,0,tau,3.369,.657,56)
 passage.post(P,0,0,-.037,.137,5.862,48)
 for k in range(8):
  t=(k+.5)*pi/4
  passage.post(IV,4.942*cos(t),4.942*sin(t),.097,3.419,.219,12)
 a.box(P,-34.495,-22.965,-.046,18.133,17.28,.082)
 _walk(a,[(-43.221,-22.962),(-57.296,-22.881)],6.159,.064,'road:#bdafa1')
 _walk(a,[(-33.872,-22.55),(-34.991,-14.31),(-39.603,-8.177),(-42.431,-1.788),(-43.111,5.514),(-42.071,12.476),(-38.156,17.523)],4.764,.06,'road:#c1b3a2')
 _walk(a,[(37.993,8.352),(43.189,9.928),(47.581,4.151),(47.878,-14.893),(43.198,-25.853),(32.516,-29.761)],2.861,.06,'road:#b4a592')
 _walk(a,[(-1.092,-22.919),(6.015,-30.294),(15.872,-35.693)],1.913,.067,'road:#bcaa94')
 a.box(P,-1.11,-22.9,-.047,33.152,2.12,.093)
 for k in range(8):
  a.box(T,-15.112+k*4.229,-22.892,.046,1.347,1.333,.021)
 sector(a,'road:#d8c1a4',-1.035,-22.91,.007,5.523,0,tau,.047,.023,48)
 sector(a,T,-1.035,-22.91,4.93,5.125,0,tau,.069,.01,48)
 for j in range(5):
  y=-22.91+(j-2)*3.531
  if j==2:continue
  a.box('#685142',-42.561,y,.066,1.01,1.726,.584)
  a.box('leaf:#556132',-42.561,y,.65,.893,1.58,.147)
  for h in range(4):a.post('#962d4b',-42.561,y+(h-1.5)*.349,.777,.122,.131,6)
 g=frame(a,15.87,-23.012,-.213)
 g.box(W,0,0,3.456,4.004,36.74,.362)
 for side in (-1,1):
  for k in range(8):g.post(W,side*1.851,-15.91+k*4.43,.041,3.418,.17,10)
 
def site_44(f,d):
 # Compact eastern return, connected to the rounded west end by a low link.
 oldshell(f,d,15.726,'#9b513f')
 for g,w in segments(f,d):
  if w<2:continue
  for j in range(4):
   n=max(1,round(w/4.633))
   stripe(g,0,-.081,.458+j*3.773,w+.136,.391,C)
   row(g,0,-.053,1.134+j*3.773,n,w,min(3.417,w/n-.36),2.166,3,2,C,G)
  for k in range(n+1):g.box(W,w*(k/n-.5),-.079,.142,.228,.36,15.611)
 block(f,-2.739,-.81,17.548,9.899,16.533,Q,'#666163',15.65)
 f.box('#a29e99',-21.97,-.951,3.95,12.698,3.17,.321)
 for k in range(3):
  for a in (-1,1):f.post(Z,-17.361-4.847*k,-.951+a*1.392,-.049,4.021,.176)

def site_249(f,d):
 # Archive and museum. Open northern hemicycle drawn as an actual void in plan.
 red='#964b36'; ivory='#dcb588'
 p=[(-40.3,41.1),(-40.5,-13.52),(-33.1,-14.01),(-33.07,-18.987),(-40.5,-19.012),(-40.6,-43.25),(40.9,-43.25),(40.92,-20.85),(20.882,-19.354),(20.81,-9.817),(40.93,-10.724),(40.93,41.71),(33.247,46.53)]
 center=14.861;cy=43.367;r=6.056
 p.append((24.72,43.752))
 p.extend((center+r*cos(j*pi/22),cy-r*sin(j*pi/22)) for j in range(23))
 p.extend([(-22.67,41.638),(-31.018,43.82)])
 volume(f,p,23.293,4.631,red,'#c4bfb4')
 block(f,-2.24,-15.13,60.43,47.19,4.66,H,trim=C)
 block(f,-1.57,14.73,68.731,15.683,4.667,H,trim=C)
 for j in range(8):
  for s in (-1,1):
   f.post('#b99774',(j-3.5)*10.33,(-39.45 if s==-1 else 23.58),-.06,4.771,.459,12)
   f.post(Z,35.35*s,-36.87+j*8.73,-.056,4.763,.557,12)
 for k,(a,c) in enumerate(zip(p,p[1:]+p[:1])):
  g,w=edge(f.b,f.p(*a),f.p(*c))
  g.box('#c28662',0,-.002,23.235,w+.038,.118,.265)
  if k in range(13,35):
   windows(g,0,-.072,4.677,w-.017,18.466,1,5,ivory,'glass:#6b675d')
   g.box('#986649',-.5*w,-.121,4.619,.151,.356,18.69)
   for j in range(4):stripe(g,0,-.217,4.674+j*4.568,w+.067,.241,ivory)
  elif w>5.6:
   n=max(3,round(w/1.376))
   stripe(g,0,-.051,4.639,w,.524,ivory)
   for j in range(n):
    x=(j+.5-n/2)*w/n
    g.box('#a05a42' if j%3 else '#a35d48',x,-.074,5.092,.147,.195,17.999)
    for level in range(4):
     if (j+level)%7 in [0,4]:
      g.panel('#673b2e',x+.361,-.06,6.16+4.468*level,.302,1.28)
   for j in range(3):g.panel('#83452f',0,-.052,9.62+4.462*j,w,.073)
 for j in range(4):
  sector(f,'#985746',center,cy,6.08+j*3.789,9.788+j*3.789,pi,2*pi,23.303,.122,48)
  sector(f,'glass:#607785',center,cy,9.201+j*3.789,9.964+j*3.789,pi,2*pi,23.298,.187,48)
 g=turn(f,pi)
 glass(g,-6.899,-22.647,.136,28.78,4.452,15,2,True)
 glass(f,-2.24,-38.781,.231,58.09,4.183,28,2)
 for j in range(4):sector(f,'road:#bfa887',center,cy,16.993-j*2.66,17.314-j*2.66,pi,2*pi,.1,.067,42)
 plaza=[(-52.337,19.447),(39.882,20.356),(39.89,55.441),(27.133,54.317),(7.74,57.234),(1.179,66.962),(-19.876,84.319),(-37.92,90.453),(-52.17,90.989)]
 volume(f,plaza,.093,-.041,P,P)
 for a,c in zip(plaza[2:],plaza[3:]):rib(f,C,*a,.061,*c,.612,.137)
 for k in range(6):f.box(T,-1.078,33.186+3.813*k,.089,79.962,.139,.018)
 for s in (-1,1):
  f.box('#b0a49a',-5.2+19.54*s,-9.846,23.338,9.46,30.654,.132)
  for k in range(11):f.box(K,-5.21+19.54*s,-22.6+k*2.443,23.454,8.416,.186,.041)

 f.box('leaf:#596238',-10.124,-38.236,23.355,51.368,7.934,.129)
 f.box('leaf:#61663e',31.736,-31.564,23.349,13.837,21.191,.139)
 for j in range(4):
  x=-27.271+10.151*j
  for k in range(5):
   f.box('#e0dfda',x,-29.291+k*8.749,23.345,9.937,8.523,.139)
 for j in range(6):
  f.box(C,-33.326+5.845*j,17.384,23.367,4.294,6.631,.098)
  for k in (-1,1):f.post(M,-33.326+5.845*j,17.384+1.672*k,23.461,.033,1.414,12)
 for side in (-1,1):
  for z in (9.011,13.563,18.117):
   row(f,-9.27+side*9.728,-43.451,z,6,17.681,2.389,.375,2,1,K,H)

def site_41(f,d):
 # Bowed central section and rounded entrance drum of the systems biology institute.
 red='#98472e'
 oldshell(f,d,13.696,red,'#bebbb3')
 for g,w in segments(f,d):
  if w<3.8:continue
  n=max(1,round(w/4.858))
  for j in range(3):
   stripe(g,0,-.06,.487+j*4.239,w+.042,.382,W)
   row(g,0,-.105,1.303+4.182*j,n,w,min(3.841,w/n-.542),2.488,4,2,C,G)
  for k in range(n+1):g.box(W,w*(k/n-.5),-.126,.042,.313,.43,13.51)
 f.post('#bdc0bd',1.76,-1.26,11.2,4.489,15.327,48)
 f.post('#aac3cd',1.76,-1.26,15.688,.507,8.133,40)
 # Front pavilion follows the south-east arc of the irregular footprint.
 for k in range(20):
  t=.041+1.296*k/19
  g=frame(f,42.632*sin(t),-42.632*cos(t),t)
  g.box(red if 4<=k<=15 else C,0,1.264,-.043,2.942,3.195,9.024)
  g.box('#d5d1c7',0,1.786,8.966,2.913,3.474,4.899)
  windows(g,0,-.421,5.441,2.804,1.656,2,3,C,H)
  windows(g,0,-.024,9.724,2.727,2.618,2,2,C,G)
  if not (3<k<16): windows(g,0,-.414,.913,2.87,2.785,2,2,C,G)
  for z in (4.328,7.731):stripe(g,0,-.403,z,2.934,.221,W)
  stripe(g,0,-.053,12.822,2.917,.169,C)
  stripe(g,0,.041,13.771,2.908,.27,W)
 for x in (-9.95,11.49):f.box('#beaa95',x,8.548,13.727,6.122,26.423,.463)
 g=frame(f,42.683*sin(.721),-42.683*cos(.721),.721)
 g.box(red,-.094,.073,-.045,24.56,.853,4.566)
 g.box(C,-.094,-.421,4.327,24.67,.149,.222)
 glass(g,-3.806,-.533,.295,12.451,3.614,10,3,True)
 lintel(g,-3.806,-.71,8.49,3,6,M,3.837,4.507)
 for u in (-7.581,-.031):
  g.post(W,u,-1.418,.326,3.51,.213)
  girder(turn(g),W,-5.236,-u,.043,-3.831,5.897,.249,.251)
  girder(turn(g),W,-3.844,-u,5.851,-2.944,.043,.229,.276)
  girder(turn(g),M,-5.164,-u,4.231,-3.831,5.842,.154,.195)
 academic12.institute(g)
 g.box(P,-.3,-5.073,-.059,34.373,11.06,.11)
 for k in range(7):g.box(T,-.3,-.973-1.487*k,.05,34.369,.017,.009)
 for x in (-31.522,38.513):
  f.box(C,x,16.604,13.721,31.722,16.26,.352)
  for j in range(7):unit(f,x-12.78+4.021*j,12.276,14.063,2.844)
 
def site_198(f,d):
 # Cheng Jianmin. Projecting pairs of windows under white eyebrow returns.
 oldshell(f,d,15.391,'#a85438','#928f85')
 for g,w in segments(f,d):
  if w<3:continue
  if 14.7<w<14.8:
   academic12.pharmacy(g)
   continue
  n=max(1,round(w/6.38))
  if not(40<w<44):row(g,0,-.07,.911,n,w,w/n-.891,2.422,4,2)
  for l in range(3):
   z=4.913+l*3.512
   for i in range(n):
    x=w*((i+.5)/n-.5);q=min(4.83,w/n-.811)
    windows(g,x,-.071,z,q,2.19,4,2,C,G)
    g.box('#b0b0a9',x,-.265,z-.113,q+.21,.756,.172)
    g.box(IV,x,-.196,z+2.16,q+.346,.643,.186)
    g.box(IV,x+.146,-.23,z,.242,.648,2.22)
    if i%2==0:unit(g,x+q*.18,-.741,z-.521)
   if n>2:stripe(g,0,-.107,z+2.433,w,.039,C)
 g=frame(f,2.031,-12.282,0)
 glass(g,0,-.16,.115,38.303,3.277,20,3)
 g.box(C,0,-1.831,3.397,39.19,3.68,.268)
 for j in range(18):g.box(K,-18.764+j*2.21,-1.942,3.219,.117,3.738,.18)
 for j in range(3):g.post(M,-11.29+j*11.334,-3.317,.006,3.392,.197)

def site_30(f,d):
 oldshell(f,d,20.719,'#dadad5')
 for g,w in segments(f,d):
  if w<8.381:continue
  n=max(2,round(w/7.395))
  if w<20:
   for i in range(3):g.panel(H,-1.954+i*1.937,-.064,18.298,.574,1.432)
   continue
  for j in range(5):
   z=j*3.83+1.24
   row(g,0,-.068,z,n,w,w/n-.853,2.08,5,2,C,G)
   stripe(g,0,-.227,z+2.105,w,.172,W)
   if j:
    for k in range(n):unit(g,w*((k+.5)/n-.5),-.437,z-.837)
  for k in range(n+1):g.box(W,w*(k/n-.5),-.324,-.056,.512,.787,20.671)
  for j in range(5):stripe(g,0,-.071,3.878+j*3.83,w,.126,C)
 block(f,28.616,15.43,16.446,13.612,22.138,W,Q,20.611)
 block(f,-21.69,-26.69,8.18,11.54,22.146,C,Q,20.51)
 g=frame(f,-17.447,-34.338,0)
 lintel(g,0,-.191,15.673,2,10,W,4.196,2.94)
 g.box(W,0,-3.108,4.181,17.14,.571,1.53)
 academic12.chemistry(g)
 for s in (-1,1):g.post(W,s*6.997,-2.851,.195,4.072,.17)
 _paving(f,-18.957,-37.435,28.376,5.982,.077,'road:#b6ab9b',1.751,1.539)
 _walk(f,[(-27.166,-45.161),(-25.662,-67.377),(-11.033,-68.357)],2.742,.062,'road:#b19d8b')
 _walk(f,[(-41.683,-35.206),(-36.915,-37.277),(-26.715,-37.397)],2.731,.052,'road:#bbaa97')
 sector(f,'road:#a48374',-.119,-68.236,8.741,9.141,.017,1.297,.063,.258,24)
 sector(f,'road:#b38c78',-.119,-68.236,8.47,9.253,.034,1.277,.316,.143,24)
 for j in range(11):
  x=-40.239+4.716*j
  f.box('#a9aaa5',x,-23.847,20.818,1.71,3.321,1.19)
  for n in (-1,1):f.post(W,x+.603*n,-23.983,21.973,.928,.146,7)
 f.box('#a1b8c2',9.53,21.187,20.827,72.332,6.996,1.004)
 for j in range(37):f.box(C,-26.209+1.961*j,21.178,21.801,.071,6.976,.08)

 
def site_38(f,d):
 # Campus aerial photography resolves two low blocks at the site marked 10 floors in OSM.
 block(f,-.97,9.871,23.72,31.492,15.872,'wall:#d4ccbf','#4e4d51')
 block(f,1.922,-22.996,29.783,12.404,12.091,'wall:#e5ddc6','#535254')
 block(f,-3.245,-10.829,5.91,12.51,7.656,W)
 block(f,8.28,-4.224,18.968,8.289,15.726,W,'#535254')
 for s in (-1,1):
  g=turn(f,s*pi/2)
  for i in range(4):
   row(g,s*10.672,-10.942 if s==1 else -12.897,.885+3.738*i,6,28.475,3.316,2.33)
  for i in range(3):row(g,-22.998*s,-16.924 if s==1 else -13.049,.832+3.78*i,3,11.713,3.263,2.217)
 for j in range(4):
  z=1.025+3.742*j
  row(f,-.909,-5.941,z,5,22.17,3.788,2.29,3,2,C,G,True)
  row(turn(f,pi),.922,-25.732,z,5,22.12,3.461,2.33)
  row(f,8.271,-8.453,z,4,17.23,3.299,2.288,3,2,C,G)
 for k in range(3):
  z=1.33+k*3.768
  row(f,1.857,-29.256,z,6,28.47,3.332,2.341,3,2,C,G,True)
  for i in range(5):f.box('#c9c7c0',-7.587+i*4.749,-29.353,z-.692,.312,.521,3.822)
  row(turn(f,pi),-1.849,16.708,z,6,28.17,3.329,2.32)
 glass(turn(f,-pi/2),-8.234,-13.012,.527,6.941,14.731,5,9)
 for j in range(5):stripe(turn(f,-pi/2),-8.234,-13.139,2.722+j*2.852,7.07,.31,'#5e6a6d')
 lintel(f,1.615,-29.731,6.87,3,4,Z,3.479,1.85)
 _paving(f,2.88,-32.341,18.87,6.827,.065)
 _walk(f,[(19.633,-27.715),(21.526,-10.084),(18.119,9.637)],4.6,.053,'road:#716d6d')

def site_39(f,d):
 # North tower plus a four-storey low striped south wing.
 block(f,-.064,16.361,46.478,17.877,44.82,'#e4e5e0')
 block(f,-24.697,10.232,26.214,17.04,33.19,'#dedfdc')
 block(f,-10.351,-4.866,4.756,13.85,10.247,W)
 block(f,11.99,-18.946,55.872,14.773,15.839,W)
 block(f,5.32,18.17,14.267,13.382,46.381,W,'#888983',44.819)
 for j in range(12):
  z=.867+j*3.643
  for g,x,y in [(f,-.12,7.357),(turn(f,pi),.102,-25.377)]:
   row(g,x,y,z,9,43.781,3.737,2.212,3,2,C,G)
   stripe(g,x,y-.143,z-.146,46.043,.174,W)
   for k in range(0,9,2):unit(g,-18.782+4.727*k,y-.521,z-.721)
  row(turn(f),16.39,-23.365,z,4,16.329,3.042,2.226)
 for j in range(9):
  row(f,-24.974,1.627,1.379+j*3.647,4,24.116,4.532,2.184)
  row(turn(f,-pi/2),-10.345,-37.977,1.277+j*3.644,4,15.74,2.994,2.261)
 for j in range(4):
  stripe(f,11.989,-26.431,.923+j*3.771,55.653,2.584,'#a94933')
  row(f,11.989,-26.576,1.177+j*3.771,11,53.572,3.886,2.041,4,1,W,H)
  row(turn(f,pi),-11.851,11.437,1.013+j*3.771,11,53.371,3.866,2.201,4,1)
 for j in range(10):f.box(W,-10.062+4.922*j,-26.646,-.045,.416,.745,15.81)
 lintel(f,-9.041,-26.713,5.841,3,4,C,3.47,1.68)
 # Light blue bridge between the laboratory block and the high wing.
 block(f,5.287,-2.084,26.153,19.046,11.715,'#bdbbbb','#7fb5c9',8.634)
 for j in range(12):f.box('#bfdae0',-7.436+j*2.268,-2.131,11.777,.096,18.902,.069)
 for j in range(4):f.box('#537886',5.287,-10.855+j*5.811,11.839,26.255,.092,.074)
 for x,z in [(-30.221,33.274),(-14.375,44.903),(13.119,44.903)]:
  for j in range(3):
   u=x+3.065*(j-1)
   f.box(W,u,14.614,z,2.679,4.914,1.083)
   f.post(M,u,14.614,z+1.082,.187,1.067,12)
 for j in range(10):
  x=-9.911+j*3.487
  f.box('#c4c2bd',x,-15.317,15.911,1.899,3.121,1.107)
  for s in [-1,1]:f.post(W,x+.503*s,-16.404,16.99,.918,.173,8)


def site_28(f,d):
 # The short remnant interlocks with the GIS outline of A's neighbouring drum.
 p=[(-13.17,6.24),(-13.17,-6.59),(-10.07,-7.16),(-6.6,-8.55),(-2.76,-11.25),(1.74,-13.1),(11.05,-13.13),(11.05,7.44),(-2.84,7.44)]
 volume(f,p,17.835,-.053,'wall:#d1d1c9','#8a8583')
 for i,(a,c) in enumerate(zip(p,p[1:]+p[:1])):
  g,w=edge(f.b,f.p(*a),f.p(*c))
  if w<4.434 or 0<i<5:continue
  n=max(1,round(w/4.313))
  for j in range(4):
   z=j*4.392
   row(g,0,-.098,z+.908,n,w,w/n-.56,2.664,3,3,C,G)
   stripe(g,0,-.207,z+.572,w,.318,W)
   stripe(g,0,-.164,z+3.54,w,.742,W)
  for k in range(n+1):g.box(W,w*(k/n-.5),-.219,.11,.47,.734,17.843)
 block(f,-.23,14.104,4.479,14.604,10.381,W,'#706e6e',4.361)
 for s in (-1,1):
  g=turn(f,s*pi/2)
  for j in range(2):
   row(g,14.119*s,-2.078 if s>0 else -2.54,4.784+j*2.735,4,13.632,3.038,1.976,3,2,M,G)
  for y in (8.446,19.863):f.box(C,-.23+s*1.88,y,-.038,.516,.764,4.428)
 _paving(f,11.746,13.623,19.013,11.789,.061,'road:#b8aa9a',2.464,2.367)
 _mark(f,22.268,14.235,11.489,5.122,4)

def site_29(f,d):
 # Isolated narrow sliver from a split OSM footprint corresponds to the link near A/B.
 f.box(C,.05,0,-.056,15.023,1.313,.157)
 for s in (-1,1):
  f.box(W,.047,.641*s,3.364,15.017,.218,.378)
  for x in (-6.388,0,6.389):f.post(Z,x,.551*s,.024,3.469,.109,8)
 f.box(M,0,0,3.609,15.043,1.503,.155)
 for i in range(15):f.box(C,i-7,0,3.774,.053,1.479,.049)
 
def site_31(f,d):
 oldshell(f,d,20.071,'#dbc49a','#7e7770')
 for g,w in segments(f,d):
  if w<3.4:continue
  n=max(1,round(w/4.865))
  for j in range(6):
   row(g,0,-.078,1.064+j*3.14,n,w,min(w/n-.344,4.128),1.856,4,2,W,L,True)
   for i in range(n):
    if j and (i+int(w)+2*j)%3!=2:unit(g,((i+.817)/n-.5)*w,-.417,.424+j*3.14,.919)
  for k in range(n+1):g.box('#dfceb1',w*(k/n-.5),-.147,.026,.229,.437,19.884)
  if w>17:stripe(g,0,-.081,19.59,w,.251,C)
 # Peach hipped roofs with small inset dormers on the outer slopes.
 for x,y,w,d in [(-14.783,19.14,27.108,18.142),(-10.591,-18.182,23.013,13.706),(16.569,-6.367,32.221,20.285)]:
  w+=.545;d+=.688
  z=20.212;u=z+3.238
  for t in [-1,1]:
   face(f,'#d68b70',(x-t*w/2,y-t*d/2,z),(x+t*w/2,y-t*d/2,z),(x+t*(w-d)/2,y,u),(x-t*(w-d)/2,y,u))
   face(f,'#e39f7b',(x+t*w/2,y-t*d/2,z),(x+t*w/2,y+t*d/2,z),(x+t*(w-d)/2,y,u))
   for v in (-1,1):girder(frame(f,x+t*w/2,y+v*d/2,atan2(-v,-t)),C,0,0,z,d*.7071,u,.153,.127)
   for i in range(2):
    k=x+(2*i-1)*w*.189
    a=frame(f,k,y-t*d*.361,0 if t==1 else pi)
    a.box('#e5a684',0,.616,z+.648,2.236,1.476,1.516)
    peak(a,0,.69,z+2.161,2.325,2.249,.453,'#c97d62')
    windows(a,0,-.154,z+1.118,1.499,.883,2,1,IV,H)
  f.box(C,x,y,u,w-d,.159,.138)

 g=turn(f,pi)
 lintel(g,12.437,11.077,7.964,2,6,M,3.44,2.419)
 g.box('#9da1a3',12.437,8.601,3.369,8.675,.388,.71)
 g.label('#705333','蓁蓁楼',12.422,10.999,5.973,.759,1.482)
 
def site_35(f,d):
 # The construction office describes a two-floor experimental hall to the west
 # and a five-floor office to the east, confirmed in the design school panorama.
 red='wall:#884839'
 block(f,-31.185,.104,74.028,39.728,12.173,red,'#58575a')
 block(f,36.982,.103,62.861,39.744,18.925,'wall:#854334','#4b4d4e')
 for side in (-1,1):
  g=f if side==1 else turn(f,pi)
  y=-19.844 if side==1 else -20.056
  for k in range(2):
   z=1.026+5.309*k
   row(g,-30.322*side,y,z,13,70.356,1.672,3.434,2,2,C,H)
   stripe(g,-31.29*side,y-.119,z-.306,73.995,.186,C)
  for k in range(7):
   x=(12.583+8.02*k)*side
   g.box(IV,x,y-.146,3.718,3.91,.255,14.369)
   for j in range(4):
    z=3.81+j*3.564
    for i in (-1,1):windows(g,x+i*1.03,y-.315,z+.476,1.459,2.214,2,2,C,G)
    g.box(C,x,y-.517,z-.023,4.073,.979,.166)
    rail(g,x,y-.971,z+.126,4.091)
    if (j+k)%3:unit(g,x+.577*(1 if j%2 else -1),y-.726,z+.153,1.074)
   g.box(C,x+2.62,y-.174,.065,.067,.174,17.899)
   windows(g,x,y-.045,.587,3.121,2.113,3,2,C,H)
  h=turn(f,side*pi/2)
  for j in range(5 if side>0 else 2):row(h,0,-68.478,1.018+j*(3.567 if side>0 else 5.255),7,37.42,3.02,2.29)
  if side==-1:
   for k in range(4):
    x=(5.488+k*14.377)
    g.box(W,x,y-.149,1.126,9.382,.417,8.296)
    for j in range(2):row(g,x,y-.381,1.761+4.045*j,3,8.97,1.478,2.664,2,2,C,G)
   for k in range(2):
    x=-25.527-21.657*k
    g.box(K,x,y-1.74,3.053,19.795,3.447,.117)
    for n in range(7):g.post(M,x-9.585+n*3.191,y-2.856,.055,3.018,.062,6)
 for x,y,w,d,j in [(-49.965,7.142,23.57,20.85,5),(-24.919,7.142,23.57,20.85,5),
                    (-55.636,-15.383,22.236,6.147,2),(-32.112,-13.279,16.418,10.09,3)]:
  for k in range(j):pv(f,x,y+d*((k+.5)/j-.5),12.28,w,d/j-.57,8,1)
 f.box('#88a6b8',37.766,.13,19.023,28.51,10.635,.981)
 for j in range(16):f.box(M,24.09+1.836*j,0,20.002,.081,10.548,.113)
 for y in (-3.121,-.43,2.116):f.box(W,37.766,y,20.02,28.549,.076,.09)
 pv(f,36.88,-13.28,19.086,51.247,6.451,16,3)
 lintel(f,-12.103,-20.313,8.015,3,6,K,4.173,3.229)
 f.box(red,-1.013,-22.533,.061,11.115,5.5,4.105)
 pv(f,-1.013,-22.533,4.214,11.07,5.467,4,2)
 _paving(f,-8.143,-23.817,23.436,7.44,.067,'road:#b6aea2')
 _paving(f,29.468,23.57,77.318,6.967,.064,'road:#b6aea2')

def tilted_cells(f,x,y,z,u,v,w,n,r):
 # Sloping photovoltaic modules. Rows are distributed along the pitch.
 blade(f,'#2d343b',x,w+.156,y,z,u,v,.12)
 for i in range(n):
  p=x+w*((i+.5)/n-.5)
  for j in range(r):
   a=(j+.0175)/r;b=(j+.9825)/r
   blade(f,'#485975' if (i+2*j)%5 else '#44546b',p,w/n-.039,
         y+a*(u-y),z+.105+a*(v-z),y+b*(u-y),z+.105+b*(v-z),.061)
 for j in range(r+1):
  a=j/r
  f.box('#a7abb0',x,y+a*(u-y),z+.128+a*(v-z),w+.077,.031,.026)
 for i in range(n+1):
  blade(f,'#848e93',x+w*(i/n-.5),.032,y,z+.134,u,v+.134,.03)

def site_36(f,d):
 # Rishang Jiangcun. The waterside timber deck, two stepped low wings and
 # single high solar roof are separately legible on the campus orthophoto.
 tile='#54575a';wood='#5e4938';beam='#453e3a';ivory='#edece5'
 f.box(ivory,0,1.737,-.037,17.59,4.61,4.413)
 f.box('#877760',0,1.737,-.052,17.743,4.741,.263)
 for s in (-1,1):
  x=8.794*s
  face(f,ivory,(x,-.568,4.303),(x,3.31,5.954),(x,4.035,5.776),(x,4.035,4.291))
  for y,z,u,v in [(-.972,4.206,3.31,6.01),(3.31,6.01,4.573,5.654)]:
   blade(f,ivory,s*8.91,.521,y,z-.125,u,v-.125,.22)
   blade(f,tile,s*9.15,.098,y,z+.021,u,v+.021,.143)
  f.box(beam,s*8.841,-.562,.218,.107,.116,4.153)
  f.box(beam,s*8.827,3.942,.234,.084,.119,5.528)
 tilted_cells(f,0,-.975,4.192,3.312,5.982,18.028,15,3)
 blade(f,tile,0,18.341,3.304,6.018,4.601,5.656,.142)
 for j in range(6):
  windows(f,(j-2.5)*2.785,-.594,3.571,1.883,.577,3,1,beam,G,.064)
 rear=turn(f,pi)
 row(rear,-.368,-4.073,1.273,5,14.92,1.566,1.168,3,1,wood,L)
 f.box('#726860',0,4.074,.231,17.542,.115,.13)
 for s in (-1,1):
  x=s*5.734
  f.box(ivory,x,-2.231,-.053,5.918,3.612,2.958)
  f.box(beam,x,-4.044,.128,5.993,.121,.159)
  windows(f,x,-4.087,.917,3.066,1.664,2,1,wood,G,.094)
  # Square wooden fretwork is visible on the inner face in the project photos.
  for side in (-1,1):
   for h in (1.194,2.232):
    for w,off in ((.511,.615),(.471,1.173)):
     f.box(wood,x+off*side,-4.136,h,w,.035,.035)
    f.box(wood,x+.375*side,-4.137,h+(-.197 if h<1.7 else 0),.034,.034,.221)
    f.box(wood,x+.831*side,-4.137,h+(-.067 if h<1.7 else -.168),.031,.036,.231)
    f.box(wood,x+1.113*side,-4.138,h+(-.205 if h<1.7 else 0),.032,.034,.209)
  f.box(wood,x,-4.186,.858,3.204,.329,.109)
  for j in range(22):
   f.box(wood,x+(j-10.5)*.146,-4.165,2.614,.119,.214,.137)
  tilted_cells(f,x,-4.255,2.886,-.801,3.305,5.525,3,2)
  # Capped, stepped gables. Ridges run back from the courtyard.
  for X in (x-2.893,x+2.893):
   for y,depth,z in [(-3.681,1.358,3.491),(-1.781,2.444,3.624)]:
    f.box(ivory,X,y,.183,.254,depth,z-.183)
    f.box(ivory,X,y,z-.217,.394,depth+.044,.183)
    f.box(tile,X,y,z-.037,.357,depth+.04,.076)
    n=round(depth/.208)
    for j in range(n):
     Y=y+depth*((j+.5)/n-.5)
     for k in range(4):
      p=k*pi/4;q=p+pi/4
      face(f,'#6c6b69',(X-.214,Y+.082*cos(p),z+.039+.072*sin(p)),
           (X+.214,Y+.082*cos(p),z+.039+.072*sin(p)),
           (X+.214,Y+.082*cos(q),z+.039+.072*sin(q)),
           (X-.214,Y+.082*cos(q),z+.039+.072*sin(q)))
 f.box(W,0,-1.242,-.03,5.641,1.426,2.974)
 glass(f,0,-2.01,.14,5.284,2.724,6,2,True)
 f.box(wood,0,-3.049,2.914,5.543,2.37,.135)
 f.box(tile,0,-3.054,3.049,5.604,2.455,.093)
 for s in (-1,1):f.box(wood,s*2.546,-4.041,.126,.162,.162,2.827)
 # Recover the old pond edge. The pond itself is generated by the site layer.
 deck='road:#bca385'
 for x,y,w,d in [(0,-4.647,17.654,1.16),(0,-3.021,5.569,2.202),
                 (6.619,-7.58,7.431,4.686),(10.117,-.659,2.646,8.96)]:
  _paving(f,x,y,w,d,.135,deck,1.326,.265)
 f.box(beam,-2.712,-5.237,.02,11.248,.177,.152)
 f.box(ivory,-8.413,-7.58,.001,.139,4.829,.214)
 f.box(tile,-8.413,-7.58,.208,.182,4.883,.055)
 f.box(ivory,-2.777,-9.936,.001,11.428,.138,.223)
 f.box(tile,-2.777,-9.936,.217,11.477,.153,.054)
 f.box(beam,2.851,-7.612,.021,.119,4.932,.151)
 for j in range(7):
  y=-3.856+j*1.142
  f.box(beam,11.093,y,.122,.124,.097,3.152)
  f.box(beam,9.942,y,3.145,2.488,.112,.154)
 for x in (8.901,11.061):f.box(beam,x,-.434,3.286,.145,7.046,.127)
 f.box(ivory,9.282,-4.093,.124,3.897,.658,.427)
 f.box('leaf:#526b37',9.282,-4.093,.551,3.698,.498,.094)
 for j in range(12):
  X=7.593+j*.308
  for u in range(9):
   a=X+.194*sin(u*2.284);b=-4.093+.162*cos(u*2.284+j)
   c=.666+.176*abs(cos(j*.296+u*.453))
   face(f,('leaf:#80a041','leaf:#697735','leaf:#597332')[u%3],(a-.101,b,.613),(a+.101,b,.617),(a+.102,b+.097,c+.04),(a-.045,b+.061,c))
 _paving(f,10.092,6.136,2.061,4.855,.073,P)

def lattice(f,x,y,z,w,h,rise=0):
 # Approximate the irregular punched earthenware shade using open strips.
 # Clip analytically against the pitch. One continuous strip crosses many
 # modules, so the underlying glazing is visible at low triangle count.
 def clip(poly,a,t,sign=1):
  out=[]
  for j,p in enumerate(poly):
   q=poly[j-1]
   d=sign*(p[1]+p[0]*a-t);e=sign*(q[1]+q[0]*a-t)
   if (d>0)!=(e>0):
    u=e/(e-d)
    out.append((q[0]+u*(p[0]-q[0]),q[1]+u*(p[1]-q[1])))
   if d>0:out.append(p)
  return out
 shade='#f2f1ec'
 for k,a in enumerate((.863,-.743)):
  t=min(0,a*w)-.165;end=h+max(0,a*w+rise)
  idx=0
  while t<end:
   idx+=1
   t+=.227+.023*sin(idx*1.741)
   p=clip([(0,0),(w,0),(w,h+rise),(0,h)],a,t)
   p=clip(p,a,t+.099+.019*cos(idx*1.036+k*.41),-1) if p else []
   if len(p)>2 and abs(sum(p[j][0]*q[1]-p[j][1]*q[0] for j,q in enumerate(p[1:]+p[:1])))>.0018:
    face(f,shade if idx%4 else '#dadbdc',*[(x+u-w*.5,y-.034*k,z+v) for u,v in p])
 
def site_45(f,d):
 # Studio Archea specifies 20 m overall height, three storeys, central
 # operable skylight, an outer ceramic sunscreen and a glazed inner wall.
 color='#ececea';back='#75818a';trim='#c1c5c6'
 path=[(-13.72,-16.215),(13.814,-16.215),(13.814,13.61),(11.133,16.302),(-13.72,16.302)]
 high=[(-13.72,4.871),(13.814,4.871),*path[2:]]
 def inner(poly,peak=False):
  p=Polygon(poly).buffer(-.897,join_style=2)
  l=list(p.exterior.coords)[:-1]
  def height(y):return 14.886+(y-4.871)*.429 if peak else 10.018
  for a,b in zip(l,l[1:]+l[:1]):
   z=10.016 if peak else -.047
   face(f,back,(*a,z),(*b,z),(*b,height(b[1])),(*a,height(a[1])))
  face(f,'#c7c6bc',*[(x,y,height(y)) for x,y in l])
 inner(path);inner(high,True)
 for k,(a,b) in enumerate(zip(path,path[1:]+path[:1])):
  g,w=edge(f.b,f.p(*a,0),f.p(*b,0))
  for z,h in [(-.014,.213),(4.892,.164),(9.936,.306)]:
   g.box(color,0,.507,z,w+.017,1.014,h)
  for level,z in enumerate([.191,4.994]):
   glass(g,0,.87,z+.419,w-1.535,3.558,max(1,round(w/1.27)),2)
   h=4.73 if not level else 4.97
   breaks={(0,0):[(6.59,9.98,3)],(0,1):[(-11.513,-3.57,7)],
           (1,0):[(-1.98,4.38,5)],(1,1):[(7.12,11.844,4)],
           (3,1):[(-2.04,4.172,5)],(4,0):[(-1.212,3.123,0)],
           (4,1):[(7.677,13.132,4)]}.get((k,level),[])
   start=-w*.5
   for lo,hi,n in breaks+[(w*.5,w*.5,-1)]:
    lattice(g,(start+lo)*.5,-.025,z,lo-start,h)
    p=max(1,round((lo-start)/1.162))
    for j in range(p+1):g.box(color,start+(lo-start)*j/p,-.063,z,.054,.094,h)
    if n>0:
     s=(hi-lo)/n
     for j in range(n):
      q=frame(g,lo+s*(j+.5),-.081,-1.109)
      lattice(q,0,0,z,s-.049,h)
      for sign in [-1,1]:q.box(color,sign*(s*.5-.017),-.022,z,.046,.112,h)
      for t in [z,z+h-.055]:q.box(color,0,-.016,t,s,.101,.056)
    if n==0:
     mid=(lo+hi)*.5
     glass(g,mid,.672,.207,hi-lo,3.556,4,2,True)
     g.box(color,mid,.427,3.713,hi-lo,.901,h-3.505)
     for X in (lo,hi):g.box(color,X,.356,.146,.149,.969,4.604)
     g.box(P,mid,-.51,-.031,hi-lo+.636,2.923,.263)
     step(g,mid,-1.969,hi-lo+.636,2)
    start=hi
 for k,(a,b) in enumerate(zip(high,high[1:]+high[:1])):
  g,w=edge(f.b,f.p(*a,0),f.p(*b,0))
  z=10.184;h=4.816+(a[1]-4.871)*.429;slope=(b[1]-a[1])*.429
  if k==0:
   glass(g,0,.845,z+1.108,w-1.658,3.456,20,2)
   for j in range(20):g.box(trim,(j-9.5)*1.327,.409,z+.401,.089,.976,4.317)
   g.box(color,0,.284,z,w,.641,.427)
  else:
   def fixed(x,u):
    lo=z+h+slope*(x/w+.5);hi=z+h+slope*(u/w+.5)
    lattice(g,(x+u)*.5,-.031,z,u-x,lo-z,hi-lo)
    n=max(1,round((u-x)/1.162))
    for j in range(n+1):
     g.box(color,x+(u-x)*j/n,-.067,z,.061,.101,lo-z+(hi-lo)*j/n)
   if k==2:
    fixed(-w*.5,w*.5)
   else:
    # A row of open shutters above the floor line, below the high wedge.
    lo,hi={1:(.143,3.878),3:(4.589,10.048),4:(-4.853,-.926)}[k]
    n=4 if k==3 else 3
    fixed(-w*.5,lo);fixed(hi,.5*w)
    h0=h-4.688+slope*(lo/w+.5)
    lattice(g,(lo+hi)*.5,-.026,z+4.688,hi-lo,h0,(hi-lo)*slope/w)
    glass(g,(lo+hi)*.5,.824,z+.083,hi-lo,4.455,n,2)
    g.box(color,(lo+hi)*.5,.368,z+4.593,hi-lo,.987,.186)
    for j in range(n):
     a=(hi-lo)/n
     X=lo+a*(j+.5)
     q=frame(g,X,-.061,1.266)
     lattice(q,0,0,z,a-.031,4.591)
     for sign in (-1,1):q.box(color,sign*(a*.5-.03),-.024,z,.059,.104,4.607)
     for t in (z,z+4.559):q.box(color,0,.015,t,a,.124,.057)
     u=lo+j*a
     g.box(color,u,-.053,z+4.669,.056,.098,h-4.669+slope*(u/w+.5))
   girder(g,color,-w*.5,0,z+h,w*.5,z+h+slope,.178,.095)
 # Solar roof rises toward the canal. South-facing pitched plane, clipped
 # northeast corner and individual module bays.
 tilted_cells(f,-1.251,4.986,14.902,16.159,19.775,24.58,15,6)
 blade(f,trim,12.436,2.504,4.986,14.892,13.657,18.682,.16)
 face(f,trim,(11.193,13.589,18.694),(13.728,13.589,18.694),(11.193,16.242,19.826))
 f.box(M,-.082,-.051,9.988,9.897,8.133,.474)
 f.box(H,-.082,-.051,10.441,9.682,7.742,.118)
 for j in range(9):f.box(trim,-4.846+j*1.193,-.051,10.546,.073,7.861,.092)
 for j in range(5):f.box(trim,-.082,-3.882+j*1.912,10.577,9.568,.087,.093)
 for x in [-9.417,9.417]:
  f.box('#a2a5a1',x,-.198,10.018,4.707,7.492,.677)
  for j in range(5):f.box(trim,x,-3.018+1.37*j,10.683,4.543,1.291,.117)
 pv(f,0,-15.108,10.248,26.199,2.058,19,2)
 _paving(f,-21.516,-.963,15.885,5.984,.052,'road:#a69081')
 _paving(f,-15.327,10.992,3.36,18.145,.056,P)
 _paving(f,-15.327,-10.083,3.36,12.384,.056,P)

def site_48(f,d):
 # Historic ParisTech address, distinguish from current building on Weiliu Rd.
 oldshell(f,d,15.198,'wall:#995140','#55555b')
 for g,w in segments(f,d):
  if w<4.1:continue
  n=max(1,round(w/4.27))
  for j in range(4):
   z=1.027+j*3.651
   stripe(g,0,-.098,z-.075,w-.641,2.218,'#b3b1a7')
   row(g,0,-.241,z,n,w-.633,(w-.633)/n-.373,2.036,3,2,C,G,True)
   stripe(g,0,-.087,.392+j*3.651,w,.185,W)
 lintel(f,0,-12.92,5.867,2,4,M,3.119,1.812)

def site_10(f,d):
 # Yifu Technology Building as shown in the renovation inauguration photograph.
 oldshell(f,d,8.488,'#c9b394','#afaaa3')
 block(f,-8.26,-9.537,15.294,37.924,12.31,W)
 block(f,12.339,6.48,30.637,8.871,12.372,W)
 for g,w in segments(f,d):
  if w<4.3:continue
  n=max(1,round(w/4.224))
  for j in range(2):
   stripe(g,0,-.086,1.096+3.978*j,w-.591,2.256,K)
   row(g,0,-.207,1.162+3.978*j,n,w-.747,(w-.747)/n-.326,2.168,3,2,K,H)
  stripe(g,0,-.134,7.877,w+.024,.494,W)
 for g,x,y,w in [(f,-8.253,-28.562,14.395),(turn(f,-pi/2),8.832,-16.025,36.465),
                  (f,12.316,1.987,29.683),(turn(f,pi),-12.316,-10.987,29.683),
                  (turn(f,pi/2),6.361,-27.714,7.874)]:
  n=max(1,round(w/3.637))
  stripe(g,x,y,9.105,w,2.412,K)
  row(g,x,y-.155,9.19,n,w,w/n-.177,2.252,3,2,K,G)
  stripe(g,x,y-.019,11.595,w,.476,W)
 f.box('#abbac2',12.652,6.271,12.429,23.724,3.111,.392)
 for k in range(14):f.box(M,1.336+k*1.751,6.276,12.811,.073,3.114,.078)
 g=turn(f)
 g.box('#d3d1c6',31.426,-5.884,3.991,8.673,.792,3.203)
 row(g,31.426,-6.332,4.186,3,7.719,2.334,2.143,2,1,K,H)
 lintel(g,31.514,-5.686,7.413,2,6,C,3.74,2.625)
 f.box(P,12.26,22.112,-.06,24.758,17.171,.093)

def site_188(f,d):
 # Single storey circular annex is independent from the historic E-plan.
 f.post('#c5baa9',0,0,-.059,4.922,4.665,48)
 for j in range(24):
  t=j*pi/12
  a=frame(f,4.677*sin(t),-4.677*cos(t),t)
  windows(a,0,-.016,.324,1.224,3.602,1,2,C,G)
  a.box('#bcb4aa',-.603,-.069,.221,.051,.147,3.751)
 for h,c,r,t in [(0,C,4.79,.321),(3.929,'#d2baac',4.804,.944),(4.87,M,4.938,.172),(5.037,Q,4.741,.062)]:
  f.post(c,0,0,h,t,r,48)
 for j in range(12):
  t=j*pi/6
  f.post('#846454',4.81*sin(t),-4.81*cos(t),3.92,.979,.039,6)

def _panel_lines(f,x,y,z,w,h,n,v,color):
 for a in range(1,v):f.panel(color,x,y,z+h*a/v,w,.019)
 for a in range(1,n):f.panel(color,x+w*(a/n-.5),y-.003,z,.016,h)

def _walk(f,pts,w=2.476,top=.065,c=P):
 from shapely import LineString
 p=LineString(pts).buffer(w/2,quad_segs=4,cap_style='flat')
 volume(f,list(p.exterior.coords)[:-1],top,top-.169 if top>1 else -.046,c,c)

def _paving(f,x,y,w,d,top=.062,c=P,jw=3.162,jd=3.156):
 f.box(c,x,y,-.043,w,d,top+.043)
 n,m=max(1,round(w/jw)),max(1,round(d/jd))
 for i in range(1,n):f.box(T,x+w*(i/n-.5),y,top-.002,.023,d,.008)
 for i in range(1,m):f.box(T,x,y+d*(i/m-.5),top-.001,w,.024,.009)

def _mark(f,x,y,w,d,n,t=.092,c='road:#eee9d7',z=.081):
 for j in range(n+1):f.box(c,x+w*(j/n-.5),y,z,t,d,.011)
 f.box(c,x,y+d*.5,z,w,.093,.013)

def _cross(f,x,y,w=4.12,d=6.07,n=8,z=.091):
 for j in range(n):f.box('road:#f0ebdb',x,y+d*((j+.5)/n-.5),z,w,d*.514/n,.008)

def site_110(f,d):
 # The Minhang campus environment building and Weida Laboratory are now separate.
 old=f;f=frame(f,0,15.09,0)
 red='wall:#b45740';grout='#8a4335';ribc='#555762'
 # Three-storey podium under a set-back, horizontally striped upper volume.
 block(f,-4.877,16.907,65.159,51.132,12.457,red,'#797973',trim=ribc)
 a=turn(f,pi/2)
 a.box(red,16.908,-30.13,8.253,51.121,5.359,4.217)
 a.box(red,32.215,-30.176,-.058,20.508,5.291,8.637)
 a.box(red,.097,-30.183,-.061,17.512,5.317,5.973)
 a.box(H,7.396,-29.093,5.716,29.125,3.062,2.534)
 glass(a,7.479,-30.704,5.693,28.919,2.61,23,2)
 glass(a,15.398,-28.042,.288,13.235,7.995,10,5,True)
 a.box(K,15.396,-30.12,8.199,13.276,5.311,.113)
 a.box(P,15.397,-30.361,-.036,13.158,5.211,.398)
 step(a,15.399,-32.984,12.943,3)
 for x,y,z,w,h,n in [(16.901,-32.841,8.291,51.106,4.132,34),(.119,-32.876,.084,17.383,5.712,13),(32.164,-32.846,.082,20.356,8.288,11)]:
  _panel_lines(a,x,y,z,w,h,n,round(h/.458),grout)
 for z,x,w in [(5.044,.07,17.439),(5.044,32.215,20.495),(8.582,16.901,51.121),(11.973,16.901,51.121)]:
  stripe(a,x,-32.798,z,w,.189,ribc)
 for j in range(5):
  x=-5.261+2.672*j
  windows(a,x,-32.924,.386,1.203,3.806,1,3,K,G)
 for j in range(9):windows(a,-4.859+3.021*j,-32.911,8.842,1.24,2.554,1,3,K,L)
 # Stepped plinth and engraved stone visible on the east forecourt in Siyuan.
 a.box(P,1,-36.332,.037,13.85,2.417,.183)
 a.box('leaf:#637144',1,-36.332,.215,13.551,2.201,.168)
 academic12.aprons(a)
 academic12.mineral(a)
 for g,x,y,w,n in [(f,-2.349,-8.732,68.764,19),(turn(f,pi),2.349,-42.555,68.784,19),(turn(f,-pi/2),-16.901,-37.55,48.876,14)]:
  _panel_lines(g,x,y,.009,w,12.32,n*2,26,grout)
  for j in range(3):
   row(g,x,y-.046,1.023+j*3.992,n,w,1.426,2.421,1,3,K,G)
   stripe(g,x,y-.036,3.884+j*3.992,w,.212,ribc)
 g=f
 glass(g,-1.731,-8.927,.179,11.034,7.679,8,5,True)
 lintel(g,-1.71,-9.173,6.413,2,6,C,4.285,2.818)
 block(f,-2.349,16.907,65.229,48.133,38.143,'#d8d8d1','#c3c2bc',12.413)
 for g,x,y,w,n in [(f,-2.35,-7.259,65.24,16),(turn(f,pi),2.35,-41.064,65.24,16),
                   (a,16.901,-30.402,48.125,12),(turn(f,-pi/2),-16.901,-35.019,48.125,12)]:
  for j in range(7):
   z=12.976+j*3.547
   stripe(g,x,y,z-.116,w,1.923,K)
   row(g,x,y-.134,z,n,w,w/n-.123,1.72,3,1,K,H)
   stripe(g,x,y-.176,z+1.828,w+.081,.131,ribc)
   g.box(W,x,y-.09,z+1.967,w+.291,.646,1.45)
  g.box(W,x,y,37.892,w+.322,.725,.269)
 f.box('#7c94a1',-1.295,16.663,38.224,42.667,17.717,.31)
 for j in range(15):f.box(W,-22.412+j*3.018,16.663,38.529,.108,17.719,.084)
 for j in range(6):f.box(W,-1.295,8.034+j*3.415,38.557,42.669,.118,.106)
 for s in (-1,1):
  for j in range(4):
   f.box(C,-1.78+27.854*s,3.56+j*9.17,38.211,5.632,5.95,.921)
  for j in range(10):
   x=-25.034+j*4.953;y=16.512+s*16.836
   f.box(M,x,y,38.262,4.36,5.803,.242)
   for u in (-1,1):f.box(C,x+.935*u,y,38.501,1.572,4.671,.734)
 _paving(f,35.617,15.887,5.63,49.353,.061,'road:#ac9f96',1.462,1.612)
 f=frame(old,0,1.713,0)
 block(f,-3.027,-23.498,72.745,21.883,9.392,'#a6a39c','#545456')
 for g,x,y in [(f,-3.027,-34.518),(turn(f,pi),3.027,12.474)]:
  for j in range(2):
   row(g,x,y,.864+4.337*j,13,70.229,4.033,2.744,4,3,C,H)
   stripe(g,x,y-.066,.417+4.337*j,72.567,.224,C)
  for k in range(14):g.box(C,x+5.403*(k-6.5),y,.043,.33,.32,9.115)
 for k in range(7):f.box('#727b7c',-30.611+9.215*k,-23.478,9.474,1.048,19.374,.114)
 for side in (-1,1):
  for j in range(2):row(turn(f,side*pi/2),-23.413*side,-33.44 if side==1 else -39.451,1.026+4.155*j,5,20.114,2.54,2.613)
 lintel(f,-2.867,-34.695,7.678,2,6,Z,3.776,1.881)

def guang_base(d):
 f=local(275)
 channel=Polygon([f.p(x,y)[:2] for x,y in [(15.611,-8.778),(26.716,-8.778),(24.866,42.509),(14.842,42.509)]])
 return [orient(q,1) for q in Polygon(d['points'],d.get('holes',[])).difference(channel).geoms]

def site_275(f,d):
 # Guangbiao. The north block wraps a square court. Pale stone panels and high ribbon windows.
 stone='#d2d2cd'
 full=orient(Polygon(d['points'],d.get('holes',[])),1)
 shell(f.b,full,stone,10.972,3.622,'#73797a')
 # Throughway, including the visible soffit of the bridge over Wenjun Rd.
 for q in guang_base(d):shell(f.b,q,stone,3.622,-.053,stone)
 for t in tess(full):
  f.b.put(W,[(x,y,3.62) for x,y in t[::-1]],[(0,1,2)])

 for g,w in segments(f,d):
  if w<3.36:continue
  n=max(1,round(w/6.047))
  for j in range(4,11):
   g.panel('#afada8',0,-.016,.982*j,w,.023)
  for j in range(1,n*3):
   g.panel('#b5b4ae',w*(j/(3*n)-.5),-.025,3.622,.023,7.338)
  row(g,0,-.083,6.487,n,w,w/n-.851,1.176,4,1,K,H)
  if w>19:
   if not 24.6<w<26.4 and not 26.7<w<28.1 and not 40.5<w<41.9:
    row(g,0,-.09,1.335,n,w,w/n-2.02,1.291,3,1,K,G)
   rail(g,0,.186,11.171,w-.17)
 # Glazed double height hall and a screened stair under the overhang.
 a=frame(f,17.303,-3.303,.032)
 glass(a,0,-.227,3.885,29.35,6.113,16,5)
 a.box(W,0,-.268,3.576,32.042,.57,.419)
 glass(a,-8.679,-.403,.225,10.894,3.372,8,2,True)
 for x in [-13.57,-2.957,10.157,13.57]:a.box(stone,x,-.42,.014,.855,.748,3.756)
 _paving(a,-6.28,-7.06,23.569,14.051,.057,'road:#bbb4ac',1.12,1.043)
 for k in range(4):
  windows(a,-18.523+k*2.629,-.137,4.441,1.34,4.711,1,2,K,H)

 a=frame(f,16.941,-30.264,pi/2+.035)
 a.box(K,4.292,-.087,.02,10.271,.344,7.582)
 for j in range(34):a.box('#464844',-.53+.291*j,-.331,.033,.089,.26,7.566)
 g=frame(f,19.316,-24.451,.034)
 step(g,0,0,3.844,14,.323,.146)
 for s in (-1,1):
  for j in range(14):g.box(stone,1.97*s,-.162-.323*j,.036,.22,.323,(14-j)*.146+.373)
 g.box(P,0,.93,.013,4.077,2.159,2.034)
 for side in (-1,1):
  blade(g,W,side*1.975,.275,-4.589,.489,.014,2.527,.111)
  g.box(stone,1.942*side,.832,2.027,.226,1.746,.515)
 _paving(f,19.969,-33.376,4.887,23.273,.064,'road:#b7ad9f',1.086,1.386)
 _walk(f,[(21.96,-45.164),(21.101,-30.106),(20.345,-11.214)],.234,.126,C)
 f.box('#55585b',6.339,-30.245,11.042,16.97,21.17,.114)
 for x,y,w,b in [(-15.771,13.688,8.715,64.249),(11.714,1.013,45.66,4.868),(11.39,34.77,45.393,4.668),(31.058,17.687,7.945,30.358)]:
  f.box('leaf:#7c8f4d',x,y,11.068,w,b,.168)
 # Warm roof path with yellow-green sinuous planting visible in aerial imagery.
 _walk(f,[(-18.824,-43.213),(-18.813,37.03),(29.915,37.19),(33.262,26.166),(33.716,9.335),(24.531,.951),(-17.899,1.123)],1.951,11.314,'#916958')
 for x,y,w,n,theta in [(-14.731,17.546,26.755,4,pi/2),(31.365,17.834,22.224,3,pi/2),(10.732,34.865,25.845,3,0),(10.468,1.143,24.732,3,0)]:
  a=frame(f,x,y,theta)
  pts=[(w*(j/48-.5),1.171*sin(j*tau*n/48)) for j in range(49)]
  _walk(a,pts,1.065,11.355,'leaf:#b7b94a')
 f.box(P,8.85,18.3,-.029,18.46,25.26,.081)
 for j in range(6):f.box(T,8.855,8.12+j*4.076,.053,18.385,.151,.023)

VIEWS=[
 pair(157,(53.21,-46.33,1.76),(24.31,-32.16,6.23),17,'致远游泳馆 · 折面'),
 pair(19,(-3.75,-34.65,1.74),(-1.91,-6.4,6.83),21,'铁生馆 · 三角窗'),
 pair(195,(-56.7,-24.91,1.71),(-20.44,-1.91,7.73),26,'外院 · 杨咏曼楼'),
 pair(194,(-43.65,-20.45,1.71),(-21.55,-17.66,2.65),21,'人文楼 · 庭院'),
 pair(43,(-48.7,-1.88,1.67),(-26.2,-1.92,1.94),18,'外院与人文楼 · 环廊'),
 pair(196,(-43.36,20.16,1.72),(-.94,6.35,6.75),19,'原法学楼 · 圆楼'),
 pair(274,(60,-10,1.70),(29,-7.71,6.949),21,'媒体与传播学院 · 东门'),
 pair(105,(-10.112,-60.545,1.71),(-2.924,-31.572,7.414),17,'设计大楼 · 陶板墙'),
 pair(197,(-5.84,-69.86,1.75),(-.11,-32.79,11.15),17,'龙宾楼 · 南门'),
 pair(275,(26.41,-40.771,1.711),(15.412,-9.409,4.673),20,'光彪楼 · 石阶'),
 pair(30,(-22,-63,1.72),(-17,-33,8.376),16,'化学化工学院 · 南门'),
 pair(110,(48.71,18.938,1.72),(32.75,19.886,4.06),19,'绿色环境楼 · 院名石'),
 pair(249,(-27.21,73.17,1.71),(1.89,39.47,9.867),19,'档案文博楼 · 北庭'),
 pair(41,(46.85,-52.413,1.732),(26.34,-30.517,6.13),20,'系统生物医学研究中心 · 门廊')
]

# Retain original identifiers and let the main scene index original names as aliases.
NAMES={KEY[i]:name for i,name in {
 28:'材料科学与工程学院附楼',29:'材料学院楼间通廊',30:'化学化工学院A楼',
 36:'日上江村（跨文化交流中心）',38:'化学化工学院D楼（霞光楼）',39:'化学化工学院C楼',
 41:'系统生物医学研究院',43:'人文楼与外院连廊',45:'中意绿色能源楼',
 48:'行政C楼南翼（原巴黎高科学院楼）',105:'设计大楼',110:'绿色环境楼（环境学院）、威达楼',
 195:'外国语学院（杨咏曼楼）',196:'原法学楼圆楼',197:'浦江国际学院（龙宾楼）',
 249:'档案文博楼',274:'媒体与传播学院、马克思主义学院（原法学楼）',275:'光彪楼'
}.items()}
LEVELS={KEY[i]:n for i,n in {
 10:3,19:3,28:4,29:1,30:5,31:6,35:5,36:1,38:4,39:12,41:3,43:2,44:4,
 45:3,48:4,105:4,110:10,157:2,188:1,194:4,195:4,196:3,197:5,198:4,249:5,274:4,275:3
}.items()}
NOTES={KEY[i]:s for i,s in {
 10:'校新闻改扩建启动照片可见横向窗带和东侧浅色雨篷，沿用改造前轮廓。',
 19:'校图照片中，铁生馆的三角形屋架、入口铭牌与东侧两层白窗框相邻。',
 28:'校图显示材料学院圆厅后方附楼以高架连廊通向北侧楼，门窗按相邻楼估算。',
 29:'材料院旧底图的狭长段按楼间通廊处理，尚缺这一小段的近照。',
 30:'校图近照可见浅色通长窗、窄山墙和入口红字，楼间铺地按航拍估算。',
 31:'校图照片可见暖黄色墙面与深窗，按底图保留楼身多处转折。',
 35:'基建处资料确认西侧两层实验区和东侧五层办公区，屋顶按航拍分组放置板阵。',
 36:'校图可辨日上江村的高低斜屋面、两翼和水池。白墙、灰瓦、太阳能板和木架参照参赛实景，校内样板房的局部可能有差异。',
 38:'校图标注化学化工学院D楼，按航拍将原十层体块改为前后两幢低楼。',
 39:'校图将原物理系位置标为化学化工学院C楼，南翼有红色窗间带，院内有蓝色顶棚。',
 41:'方块交大定位东南弧面，校图近照可见深红底座、白色窗带和斜撑雨篷。',
 43:'思源交境里可见白色环廊和敞开的圆形天井，走廊通向院内圆坪。',
 44:'按旧底图文科图书馆的东端轮廓及航拍估算立面，当前用途未核实。',
 45:'设计方明确三层、最高 20 米。按实景重绘陶质镂空遮阳片、内层玻璃、北高南低的光伏斜顶和中庭天窗。',
 48:'按校图航拍保留原巴黎高科学院旧址的折角平面、平屋顶及与行政楼相接的砖墙窗带。',
 105:'思源交境可见红陶板墙上的折尺形带窗，校图可见西翼折线和中庭拱顶。',
 110:'思源交境可见绿色环境楼东侧院名石和红色基座，校图另标南侧威达楼。',
 157:'基建处资料和校图照片可见白色折面铝板，下缘露出三角形玻璃窗。',
 188:'校新闻背景可见逸夫楼圆厅浅色环带和通高玻璃，沿用改造前位置。',
 194:'思源交境能看到人文楼向庭院收折的红砖立面和白色门廊。',
 195:'校图近照与思源交境显示杨咏曼楼西端为圆弧，白色横带绕过弧窗。',
 196:'原法学院圆形教室以红砖竖肋、弧形玻璃和顶部白色钢架为特征。',
 197:'思源交境和校图均可见龙宾楼南立面砖柱、石阶、浅色横檐与竖排题字。',
 198:'校图近照可见成建民楼突出的白色窗眉、圆形支柱和沿街长雨篷。',
 249:'校档案馆公布楼高为23.5米，方块交大可见北侧弧形退台与临水广场。',
 274:'思源交境可辨原法学楼玻璃入口上两块院名，方楼与圆楼之间留出庭院。',
 275:'校图实景可见石阶、窄窗、深色格栅和架空玻璃连桥，文俊路从楼下穿过。'
}.items()}
# No road is suppressed. In particular, the service street at Guangbiao can pass
# through the model and its collision footprints rather than being hidden.
SKIP_ROADS=set()
def _rect(f,x,y,u,v):
 return [f.p(a,b)[:2] for a,b in ((x,y),(u,y),(u,v),(x,v))]
def _disc(f,x,y,r,n=10):
 return [f.p(x+r*cos(t*tau/n),y+r*sin(t*tau/n))[:2] for t in range(n)]
def _links():
 a=turn(local(194),-.057)
 ring=frame(a,-21.524,-22.943,.075)
 east=frame(a,15.87,-23.012,-.213)
 return a,ring,east
def _footprints():
 a,ring,east=_links()
 m={28:[_rect(local(28),-13.17,-6.626,11.05,7.44),_rect(local(28),-4.423,-13.13,11.05,-6.344)],43:[_rect(a,19.921,-27.996,40.84,-13.846)],
    110:[_rect(local(110),-37.498,6.43,32.8,57.559),_rect(local(110),-39.399,-32.729,33.348,-10.842)],
    29:[_disc(local(29),x,s*.551,.118,8) for x in (-6.388,0,6.389) for s in (-1,1)],
    196:[_rect(local(196),-23.26,-13.253,39.62,-6.443),_rect(local(196),-23.225,-9.185,-14.185,7.463),_disc(local(196),-1.286,6.414,14.543,44)],
    195:[_rect(local(195),-20.213,-7.297,32.914,8.95),_rect(local(195),-19.958,-5.25,-11.693,13.235),_disc(local(195),-23.43,-2.626,9.562,40)],
    249:[_rect(local(249),-32.455,-38.721,27.976,8.466),_rect(local(249),-35.936,6.888,32.796,22.579)]}
 for side in (-1,1):
  for s in (-1,1):
   for k in range(2):m[43].append(_disc(ring,s*1.906,side*(6.917+4.25*k),.19))
   m[43].append(_rect(ring,s*1.775-.215,side*8.491-2.14,s*1.775+.215,side*8.491+2.14))
  for k in range(8):m[43].append(_disc(east,side*1.851,-15.91+k*4.43,.176))
  for j in range(8):
   m[249].append(_disc(local(249),(j-3.5)*10.33,-39.45 if side==-1 else 23.58,.461))
   m[249].append(_disc(local(249),35.35*side,-36.87+j*8.73,.56))
 for k in range(8):
  t=(k+.5)*pi/4
  m[43].append(_disc(ring,4.942*cos(t),4.942*sin(t),.219))
 return m
def obstacles():
 a=turn(frame(local(110),0,15.09,0),pi/2)
 return [_rect(a,-5.924,-37.996,7.924,-35.119)]

def attach(data):
 floors=_footprints()
 for d in data['buildings']:
  i=INDEX.get(d['id'])
  if i in floors:d['courtFootprints']=floors[i]
  if i==275:d['courtFootprints']=[list(p.exterior.coords)[:-1] for p in guang_base(d)]
  if i==36:d['walkDoor']=at(36,5.297,-5.637)[:2]
  if i==45:d['walkDoor']=at(45,-17.203,-.926)[:2]
  if i==110:d['walkDoor']=at(110,35.273,30.231)[:2]
  if i==157:d['walkDoor']=at(157,26.381,-39.842)[:2]
  if i==197:d['walkDoor']=at(197,.039,-38.188)[:2]
  if i==274:d['walkDoor']=at(274,33.474,-7.641)[:2]
  if i==105:d['walkDoor']=at(105,-.673,-33.564)[:2]
  if i==275:d['walkDoor']=at(275,9.262,-6.433)[:2]
  if i==30:d['walkDoor']=at(30,-17.471,-38.91)[:2]
  if i==19:d['walkDoor']=at(19,-1.839,-13.56)[:2]
  if i==43:d['walkDoor']=_links()[0].p(18.84,-20.914)[:2]
  if i==249:d['walkDoor']=at(249,4.647,25.339)[:2]
def adjust(poses):
 # Remove only instance origins landing in new walls or below covered ways.
 import shapely as sh
 import numpy as np
 a,ring,east=_links()
 footprints=[p for group in _footprints().values() for p in group]
 # Preserve the actual trees along Wenzhi Avenue, clear only the
 # automatically seeded crown at the line of the pharmacy end wall.
 footprints.extend([_rect(turn(local(198),-pi/2),-1.56,-37.15,4.887,-31.788),
                    _rect(local(36),-8.861,-5.252,11.451,4.543),
                    _rect(local(36),2.784,-9.949,10.341,-5.076),
                    _rect(local(45),-16.751,-16.703,14.321,16.833),
                    _rect(local(45),-29.57,-4.08,-16.68,2.097),
                    _rect(ring,-2.13,-13.64,2.13,13.64),_disc(ring,0,0,4.739,32),
                    _rect(east,-2.03,-18.381,2.03,18.381),
                    _rect(local(157),-39.77,-35.674,39.77,35.674),
                    _rect(local(197),-38.27,-34.82,38.27,34.139),
                    _rect(local(275),16.544,-29.327,21.412,-23.677)])
 p=sh.union_all([Polygon(x) for x in footprints])
 sh.prepare(p)
 for key,v in poses.items():
  if not len(v) or not key.startswith(('tree','lamp','planter','bike','shrub','bench','notice','fallen','sign','vending')):continue
  x,y=np.asarray([t[:2] for t in v]).T
  mask=sh.contains_xy(p,x,y)
  v[:]=[t for t,blocked in zip(v,mask) if not blocked]

# Only marker photographs with the actual façade in frame. Recent map entries
# 155, 156 and 171 depict buildings on other sites, outside these old plots.
EVIDENCE={KEY[i]:x for i,x in {
 19:[1601],28:[151],30:[157],31:[61],41:[534],157:[116,235,225],
 195:[163],197:[1617],198:[1621],274:[167],275:[1600]
}.items()}
LINKS={KEY[i]:url for i,url in {
 10:'https://news.sjtu.edu.cn/resource/upload/202411/20241125_220903_229.jpg',
 36:'https://news.sjtu.edu.cn/resource/capture/d27279166c8ca2a6/5d53b731776a398e13a770440afc7376.jpg',
 45:'https://news.sjtu.edu.cn/resource/capture/d27279166c8ca2a6/bcc836c05650eb425b0e4795111686b9.jpg',
 105:'https://designschool.sjtu.edu.cn/static/c624aab7fb459c0661fce9fc6eed3942-1747897189476.jpg',
 188:'https://news.sjtu.edu.cn/resource/upload/202411/20241125_220903_229.jpg',
 197:'https://gc.sjtu.edu.cn/wp-content/uploads/2025/11/longbin.jpg'
}.items()}
